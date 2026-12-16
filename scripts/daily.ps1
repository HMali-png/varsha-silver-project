param([ValidateSet('Start','Stop','Website','Admin','Settings','Help')]$Action)
$ErrorActionPreference='Stop'
Set-Location (Split-Path -Parent $PSScriptRoot)
[Console]::OutputEncoding=[Text.UTF8Encoding]::new($false)
$OutputEncoding=[Console]::OutputEncoding
$dir=Join-Path $env:LOCALAPPDATA 'VarshaSilver-Mobile'
$preview=Join-Path $env:LOCALAPPDATA 'VarshaSilver-Preview'
function Get-VarshaState($file){
  if(Test-Path -LiteralPath $file){
    $state=Get-Content -Raw -LiteralPath $file | ConvertFrom-Json
    if(!$state.stopped -and (Get-Process -Id $state.pid -ErrorAction SilentlyContinue).ProcessName -eq 'node'){return $state}
  }
}
function Open-VarshaPage($path){
  $qr=if($path -eq '/'){'Website-QR.png'}else{'Admin-QR.png'}
  if($tunnel){
    if(!$tunnel.ready){throw 'Google સુરક્ષા ચકાસાઈ નથી.'}
    if($tunnel.local){
      Start-Process -FilePath ('http://127.0.0.1:3451'+$path)
      return
    }
    $cfg=Import-Clixml "$preview\owner.xml"
    if($cfg.domain -notmatch '^[a-z0-9-]+\.ngrok-free\.(app|dev)$'){throw 'ખોટું સરનામું'}
    $origin='https://'+$cfg.domain
    Start-Process -FilePath (Join-Path $dir $qr)
  }elseif($state){
    $origin=$state.origin
    if($origin -notmatch '^http://127\.0\.0\.1:(3450|3452)$'){
      if($origin -notmatch '^https://[0-9.]+:3443$'){throw 'ખોટું સરનામું'}
      Start-Process -FilePath (Join-Path $dir $qr)
    }
  }else{throw 'પહેલાં 01 થી શરૂ કરો.'}
  Write-Output ($origin+$path)
  Start-Process -FilePath ($origin+$path)
}
try{
  if($Action -eq 'Help'){Start-Process notepad.exe -ArgumentList ('"'+$PSScriptRoot+'\daily-gu.txt"');exit 0}
  if(!(Get-Command node.exe -ErrorAction SilentlyContinue) -or [int](node -p "process.versions.node.split('.')[0]") -lt 24){throw 'Node.js 24 જોઈએ.'}
  $state=Get-VarshaState "$dir\running.json"
  $tunnel=Get-VarshaState "$preview\tunnel.running"
  if($Action -eq 'Stop'){
    if($state){node scripts/shop.mjs mobile stop; if($LASTEXITCODE){exit 1}}
    if($tunnel){node scripts/ngrok-private.mjs stop; if($LASTEXITCODE){exit 1}}
    Write-Output 'સર્વર બંધ છે.'
    exit 0
  }
  if($Action -eq 'Website'){Open-VarshaPage '/';exit 0}
  if($Action -eq 'Admin'){Open-VarshaPage '/admin';exit 0}
  if($Action -eq 'Settings'){
    Write-Output "1 ચાલુ દુકાનનું ઇમેઇલ અને પાસવર્ડ"
    Write-Output "2 દુકાન, ફોન, WhatsApp અને સામાજિક કડીઓ"
    Write-Output "3 ટેસ્ટ લૉગિન નવું બનાવો (પહેલાં 02)"
    Write-Output "4 ngrok અને વૈકલ્પિક Razorpay ટેસ્ટ"
    Write-Output "5 ઓર્ડર અને કુરિયર"
    switch(Read-Host 'નંબર'){
      '1'{Open-VarshaPage '/admin/account';exit 0}
      '2'{Open-VarshaPage '/admin/settings';exit 0}
      '5'{Open-VarshaPage '/admin/orders';exit 0}
      '3'{$mode='reset'}
      '4'{$mode='Setup'}
      default{exit 0}
    }
  }else{
    Write-Output "1 લેપટોપ પ્રેક્ટિસ"
    Write-Output "2 ફોન પ્રેક્ટિસ (ખાનગી Wi-Fi)"
    Write-Output "3 મૂળ દુકાન (માત્ર લેપટોપ)"
    Write-Output "4 ફોન ટેસ્ટ (ngrok, અલગ મંજૂરી જરૂરી)"
    Write-Output "5 લેપટોપ પર નમૂનાનો ઓર્ડર"
    $mode=@{'1'='laptop';'2'='practice';'3'='catalogue';'4'='Start';'5'='Local'}[(Read-Host 'નંબર')]
    if(!$mode){exit 0}
  }
  $lock=[Threading.Mutex]::new($false,'Local\VarshaSilverDaily')
  try{$held=$lock.WaitOne(0)}catch [Threading.AbandonedMutexException]{$held=$true}
  if(!$held -or $state -or $tunnel){throw 'પહેલેથી ચાલુ છે. 03 અથવા 04 ખોલો. બદલવા પહેલાં 02 દબાવો.'}
  if($mode -eq 'reset'){
    $email=(Read-Host 'ટેસ્ટ ઇમેઇલ').Trim().ToLowerInvariant()
    $first=Read-Host 'નવો ટેસ્ટ પાસવર્ડ (14 થી 128 અક્ષર)' -AsSecureString
    $again=Read-Host 'એ જ પાસવર્ડ ફરી લખો' -AsSecureString
    @{email=$email;password=[Net.NetworkCredential]::new('',$first).Password;repeat=[Net.NetworkCredential]::new('',$again).Password} | ConvertTo-Json -Compress | node scripts/shop.mjs mobile reset
    exit $LASTEXITCODE
  }
  if($mode -in 'Setup','Start','Local'){& "$PSScriptRoot\ngrok-private.ps1" $mode;exit $LASTEXITCODE}
  if(!(Test-Path 'node_modules\next\dist\bin\next')){throw 'Next.js મળ્યું નથી. ફાઇલો તપાસો.'}
  node scripts/shop.mjs mobile $mode
  exit $LASTEXITCODE
}catch{Write-Host ('ભૂલ – '+$_.Exception.Message);exit 1}
finally{if($held){$lock.ReleaseMutex()}}
