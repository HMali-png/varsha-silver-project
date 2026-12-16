@echo off
chcp 65001 >nul
cd /d "%~dp0"
powershell.exe -NoProfile -File scripts\ngrok-private.ps1 Local
pause
