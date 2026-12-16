using namespace System.Security.Cryptography
using namespace System.Security.Cryptography.X509Certificates
param([ValidateSet('Configure','Check','Certificate','Show','Save','ReplacePractice','Renew','TestRenewal')][string]$Action,
      [string]$ComputerIP,[string]$PhoneIP)
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Security
$homeDir=Join-Path ([Environment]::GetFolderPath('LocalApplicationData')) 'VarshaSilver-Mobile'
$me=[Security.Principal.WindowsIdentity]::GetCurrent().User
$cfg=Join-Path $homeDir 'config.json'
$rootFile=Join-Path $homeDir 'issuer.dpapi'
$leafFile=Join-Path $homeDir 'server.dpapi'
$login=Join-Path $homeDir 'camera.dpapi'
function Save-ProtectedBytes([string]$Path,[byte[]]$Bytes) {
  $temp=$Path+'.'+[guid]::NewGuid().ToString('N')
  [IO.File]::WriteAllBytes($temp,[ProtectedData]::Protect($Bytes,$null,'CurrentUser'))
  if([IO.File]::Exists($Path)){[IO.File]::Replace($temp,$Path,$temp+'.old'); [IO.File]::Delete($temp+'.old')}
  else {[IO.File]::Move($temp,$Path)}
}
function Read-ProtectedBytes([string]$Path) {
  return ,([ProtectedData]::Unprotect([IO.File]::ReadAllBytes($Path),$null,'CurrentUser'))
}
function Read-Identity([string]$Path) {
  $payload=Read-ProtectedBytes $Path
  return [X509Certificate2]::new($payload,'',[X509KeyStorageFlags]::EphemeralKeySet -bor [X509KeyStorageFlags]::Exportable)
}
function Assert-PrivateWifi($settings) {
  $net=Get-NetConnectionProfile -InterfaceAlias Wi-Fi
  $ip=Get-NetIPAddress -InterfaceAlias Wi-Fi -AddressFamily IPv4
  if($net.NetworkCategory -ne 'Private'){throw 'PUBLIC_PROFILE'}
  if($net.InstanceID -ne $settings.network -or
     @($ip).Count -ne 1 -or $ip.IPAddress -ne $settings.hostIP -or $ip.PrefixLength -ne 24 -or
     !(Get-NetFirewallProfile -Name Private).Enabled){throw 'NETWORK'}
  $r=Get-NetFirewallRule -Name VarshaSilverCamera3443 -PolicyStore ActiveStore
  $addr=$r | Get-NetFirewallAddressFilter
  $port=$r | Get-NetFirewallPortFilter
  if($r.Enabled -ne 'True' -or $r.Profile -ne 'Private' -or $r.Direction -ne 'Inbound' -or $r.Action -ne 'Allow' -or
     $r.EdgeTraversalPolicy -ne 'Block' -or ($addr.RemoteAddress -join ',') -ne $settings.phone -or
     ($addr.LocalAddress -join ',') -ne $settings.hostIP -or $port.Protocol -ne 'TCP' -or
     ($port.LocalPort -join ',') -ne '3443' -or (($r|Get-NetFirewallInterfaceFilter).InterfaceAlias -join ',') -ne 'Wi-Fi' -or
     ($r|Get-NetFirewallApplicationFilter).Program -ne (Get-Command node.exe).Source){throw 'FIREWALL'}
}
function New-MobileCertificate($ca,$settings,$now) {
  $key=[RSA]::Create(2048)
  try {
    if($ca.NotAfter.ToUniversalTime() -lt $now.UtcDateTime.AddDays(91)){throw 'ROOT_EXPIRY'}
    $req=[CertificateRequest]::new('CN='+$settings.hostIP,$key,[HashAlgorithmName]::SHA256,[RSASignaturePadding]::Pkcs1)
    $san=[SubjectAlternativeNameBuilder]::new()
    $san.AddIpAddress([ipaddress]$settings.hostIP)
    $req.CertificateExtensions.Add($san.Build())
    $req.CertificateExtensions.Add([X509BasicConstraintsExtension]::new($false,$false,0,$true))
    $req.CertificateExtensions.Add([X509KeyUsageExtension]::new('DigitalSignature,KeyEncipherment',$true))
    $oids=[OidCollection]::new()
    [void]$oids.Add([Oid]::new('1.3.6.1.5.5.7.3.1'))
    $req.CertificateExtensions.Add([X509EnhancedKeyUsageExtension]::new($oids,$false))
    $issued=$req.Create($ca,$now.AddMinutes(-5),$now.AddDays(90),[guid]::NewGuid().ToByteArray())
    $leaf=[RSACertificateExtensions]::CopyWithPrivateKey($issued,$key)
    return $leaf
  } finally {
    if($issued){$issued.Dispose()}
    $key.Dispose()

  }
}
function Test-RenewalDue($leaf,$settings,$now) {
  return (!$leaf -or $leaf.NotAfter.ToUniversalTime() -lt $now.UtcDateTime.AddDays(30) -or
    $leaf.GetNameInfo([X509NameType]::SimpleName,$false) -ne $settings.hostIP)
}
if($Action -eq 'TestRenewal'){
  # Ephemeral test only. No key files, certificate store or network changes.
  $now=[DateTimeOffset]::UtcNow
  $settings=@{hostIP='127.0.0.1'}
  $key=[RSA]::Create(2048)
  try {
    $req=[CertificateRequest]::new('CN=Temporary test issuer',$key,[HashAlgorithmName]::SHA256,[RSASignaturePadding]::Pkcs1)
    $req.CertificateExtensions.Add([X509BasicConstraintsExtension]::new($true,$true,0,$true))
    $ca=$req.CreateSelfSigned($now.AddMinutes(-10),$now.AddYears(1))
    $first=New-MobileCertificate $ca $settings $now
    if(Test-RenewalDue $first $settings $now){throw 'EARLY'}
    $later=$now.AddDays(61)
    if(!(Test-RenewalDue $first $settings $later)){throw 'LATE'}
    $second=New-MobileCertificate $ca $settings $later
    if(!$second.HasPrivateKey -or $first.Thumbprint -eq $second.Thumbprint -or
       $second.NotAfter -le $first.NotAfter -or $second.Issuer -ne $first.Issuer -or
       (Test-RenewalDue $second $settings $later)){throw 'RENEWAL'}
    'RENEWAL_OK'
  } finally {
    foreach($item in @($first,$second,$ca,$key)){if($item){$item.Dispose()}}
  }
  return
}
if($Action -eq 'Configure'){
  if(Test-Path -LiteralPath $homeDir){throw 'EXISTS'}
  if($ComputerIP -notmatch '^(192\.168\.\d+|10\.\d+\.\d+|172\.(1[6-9]|2\d|3[01])\.\d+)\.\d+$' -or
     $ComputerIP -eq $PhoneIP -or ([ipaddress]$PhoneIP).AddressFamily -ne 'InterNetwork' -or
     ($ComputerIP -replace '\.\d+$','') -ne ($PhoneIP -replace '\.\d+$','')){throw 'NETWORK'}
  $settings=[ordered]@{network=(Get-NetConnectionProfile -InterfaceAlias Wi-Fi).InstanceID;hostIP=$ComputerIP;phone=$PhoneIP}
  Assert-PrivateWifi $settings
  $acl=[Security.AccessControl.DirectorySecurity]::new()
  $acl.SetAccessRuleProtection($true,$false)
  $acl.AddAccessRule([Security.AccessControl.FileSystemAccessRule]::new($me,'FullControl','ContainerInherit,ObjectInherit','None','Allow'))
  [void][IO.Directory]::CreateDirectory($homeDir,$acl)
  $key=[RSA]::Create(3072)
  try {
    $req=[CertificateRequest]::new('CN=Varsha Silver Private Mobile CA '+[guid]::NewGuid().ToString('N').Substring(0,8),$key,[HashAlgorithmName]::SHA256,[RSASignaturePadding]::Pkcs1)
    $req.CertificateExtensions.Add([X509BasicConstraintsExtension]::new($true,$true,0,$true))
    $req.CertificateExtensions.Add([X509KeyUsageExtension]::new('KeyCertSign,CrlSign',$true))
    $req.CertificateExtensions.Add([X509SubjectKeyIdentifierExtension]::new($req.PublicKey,$false))
    $now=[DateTimeOffset]::UtcNow
    $ca=$req.CreateSelfSigned($now.AddMinutes(-10),$now.AddYears(5))
    Save-ProtectedBytes $rootFile ($ca.Export('Pfx',''))
    $public=Join-Path $homeDir 'Varsha-Silver-CA.crt'
    [IO.File]::WriteAllBytes($public,$ca.RawData)
    $settings['fingerprint']=(Get-FileHash -LiteralPath $public -Algorithm SHA256).Hash
    [IO.File]::WriteAllText($cfg,($settings|ConvertTo-Json -Compress))
  } finally {
    if($ca){$ca.Dispose()}
    $key.Dispose()
  }
  return
}
if(!(Test-Path -LiteralPath $cfg)){throw 'MISSING'}
$acl=Get-Acl -LiteralPath $homeDir
if(!$acl.AreAccessRulesProtected -or ($acl.GetAccessRules($true,$true,[Security.Principal.SecurityIdentifier]) | Where-Object {$_.IdentityReference -ne $me})){throw 'ACL'}
if($Action -in 'Save','ReplacePractice'){
  if($Action -eq 'Save' -and (Test-Path -LiteralPath $login)){throw 'EXISTS'}
  $secret=[Console]::In.ReadToEnd()
  if($secret -notmatch '^[a-zA-Z0-9_-]{20}$'){throw 'LOGIN'}
  Save-ProtectedBytes $login ([Text.Encoding]::UTF8.GetBytes($secret))
  return
}
if($Action -eq 'Show'){
  [Text.Encoding]::UTF8.GetString((Read-ProtectedBytes $login))
  return
}
$settings=Get-Content -Raw -LiteralPath $cfg | ConvertFrom-Json
if($Action -eq 'Check'){ Assert-PrivateWifi $settings; return }
$now=[DateTimeOffset]::UtcNow
if(Test-Path -LiteralPath $leafFile){$leaf=Read-Identity $leafFile}
if($Action -eq 'Renew' -or (Test-RenewalDue $leaf $settings $now)){
  if($leaf){$leaf.Dispose()}
  $ca=Read-Identity $rootFile
  try {
    $leaf=New-MobileCertificate $ca $settings $now
    Save-ProtectedBytes $leafFile ($leaf.Export('Pfx',''))
  } finally { $ca.Dispose() }
}
try {
  $pass=[guid]::NewGuid().ToString('N')
  @{bundle=[Convert]::ToBase64String($leaf.Export('Pfx',$pass));pass=$pass;cert=[Convert]::ToBase64String($leaf.RawData)}|ConvertTo-Json -Compress
} finally {$leaf.Dispose()}
