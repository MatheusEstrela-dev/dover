@echo off
cd /d "%~dp0"
powershell -ExecutionPolicy Bypass -File rebuild-apk.ps1
pause

