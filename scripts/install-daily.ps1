$ErrorActionPreference='Stop'
$target=Join-Path (Split-Path $PSScriptRoot -Parent) '..\VARSHA SILVER'
New-Item -ItemType Directory -Force "$target\REPORTS" | Out-Null
$names='01 - START VARSHA','02 - STOP VARSHA','03 - OPEN WEBSITE','04 - OPEN ADMIN','05 - SETTINGS','06 - HELP GUJARATI'
$actions='Start','Stop','Website','Admin','Settings','Help'
for($i=0;$i -lt 6;$i++){
  $body=@"
@echo off
chcp 65001 >nul
cd /d "%~dp0..\GOLD" || goto failed
powershell.exe -NoLogo -NoProfile -File "scripts\daily.ps1" $($actions[$i])
if errorlevel 1 goto failed
exit /b 0
:failed
echo ઉપરની ભૂલ જુઓ. 06 HELP GUJARATI વાંચો.
pause
exit /b 1
"@
  [IO.File]::WriteAllText("$target\$($names[$i]).cmd",$body.Replace("`r`n","`n").Replace("`n","`r`n"),[Text.UTF8Encoding]::new($false))
}