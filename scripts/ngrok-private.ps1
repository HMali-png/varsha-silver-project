param([ValidateSet('Setup','Start','Stop','Check','Local')][string]$Action='Check')
$ErrorActionPreference='Stop'
Set-Location (Split-Path -Parent $PSScriptRoot)
$dir=Join-Path $env:LOCALAPPDATA 'VarshaSilver-Preview'
$settings=Join-Path $dir 'owner.xml'
if($Action -eq 'Stop'){node scripts/ngrok-private.mjs stop; exit $LASTEXITCODE}
if($Action -ne 'Local'){
  $signature=Get-AuthenticodeSignature -FilePath .\data\ngrok.exe
  if($signature.Status -ne 'Valid' -or $signature.SignerCertificate.Subject -notmatch 'ngrok, Inc\.'){throw 'Verify the official signed ngrok Windows agent.'}
}
if($Action -eq 'Check'){node scripts/ngrok-private.mjs check; exit $LASTEXITCODE}
if($Action -in 'Setup','Local'){
  if(!(Test-Path -LiteralPath $dir)){
    $acl=[Security.AccessControl.DirectorySecurity]::new()
    $acl.SetAccessRuleProtection($true,$false)
    $acl.AddAccessRule([Security.AccessControl.FileSystemAccessRule]::new([Security.Principal.WindowsIdentity]::GetCurrent().User,'FullControl','ContainerInherit,ObjectInherit','None','Allow'))
    [void][IO.Directory]::CreateDirectory($dir,$acl)
  }
  if($Action -eq 'Local'){node scripts/ngrok-private.mjs local; exit $LASTEXITCODE}
  $domain=(Read-Host 'ngrok તરફથી મળેલું સરનામું (https વગર)').Trim().ToLowerInvariant()
  $email=(Read-Host 'માલિકનું Google ઇમેઇલ').Trim().ToLowerInvariant()
  if($domain -notmatch '^[a-z0-9-]+\.ngrok-free\.(app|dev)$' -or $email -notmatch '^[a-z0-9._+-]+@[a-z0-9.-]+\.[a-z]+$'){throw 'Check domain and email'}
  $token=Read-Host 'ngrok માંથી મળેલો Authtoken' -AsSecureString
  if($token.Length -lt 16){throw 'Invalid token'}
  $key=''
  $secret=$null
  if(Test-Path -LiteralPath $settings){
    $old=Import-Clixml -LiteralPath $settings
    $key=$old.key
    $secret=$old.secret
  }
  if((Read-Host 'Razorpay ટેસ્ટ માટે TEST લખો. છોડવા Enter દબાવો') -ceq 'TEST'){
    $key=Read-Host 'Razorpay test key ID'
    if($key -cnotmatch '^rzp_test_[a-zA-Z0-9]+$'){throw 'Test keys only'}
    $secret=Read-Host 'Razorpay TEST secret (hidden)' -AsSecureString
  }
  $temp=Join-Path $dir ([guid]::NewGuid().ToString()+'.xml')
  try{
    [pscustomobject]@{domain=$domain;email=$email;token=$token;key=$key;secret=$secret} | Export-Clixml -LiteralPath $temp
    $saved=Import-Clixml -LiteralPath $temp
    if($saved.domain -cne $domain -or $saved.email -cne $email -or $saved.key -cne $key -or
      [Net.NetworkCredential]::new('',$saved.token).Password -cne [Net.NetworkCredential]::new('',$token).Password -or
      ($secret -and [Net.NetworkCredential]::new('',$saved.secret).Password -cne [Net.NetworkCredential]::new('',$secret).Password)){throw 'ગોઠવણી સાચવી શકાઈ નથી.'}
    if(Test-Path -LiteralPath $settings){[IO.File]::Replace($temp,$settings,[NullString]::Value)}
    else{[IO.File]::Move($temp,$settings)}
  }finally{if(Test-Path -LiteralPath $temp){Remove-Item -LiteralPath $temp}}
  Write-Output 'આ Windows ખાતામાં સાચવ્યું. બહારની કડી બંધ છે.'
  exit
}
if(!(Test-Path -LiteralPath $settings)){throw 'પહેલાં 05 માં 4 પસંદ કરો'}
$cfg=Import-Clixml -LiteralPath $settings
Write-Output ('Owner only: '+$cfg.email+' / https://'+$cfg.domain)
if((Read-Host 'ફક્ત ટેસ્ટ માટે બહારની કડી ચાલુ કરવાની મંજૂરી આપવા લખો START TEST TUNNEL') -cne 'START TEST TUNNEL'){exit}
try{
  $env:VARSHA_PREVIEW_DOMAIN=$cfg.domain
  $env:VARSHA_PREVIEW_EMAIL=$cfg.email
  $env:NGROK_AUTHTOKEN=[Net.NetworkCredential]::new('owner',$cfg.token).Password
  $env:RAZORPAY_TEST_KEY_ID=$cfg.key
  if($cfg.secret){$env:RAZORPAY_TEST_KEY_SECRET=[Net.NetworkCredential]::new('test',$cfg.secret).Password}
  node scripts/ngrok-private.mjs approved
}finally{
  $env:NGROK_AUTHTOKEN=$null
  $env:RAZORPAY_TEST_KEY_SECRET=$null
}
