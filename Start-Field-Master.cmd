@echo off
setlocal
"%SystemRoot%\System32\WindowsPowerShell\v1.0\powershell.exe" -NoLogo -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\start-field.ps1" %*
set "field_exit=%errorlevel%"
if not "%field_exit%"=="0" if "%~1"=="" pause
exit /b %field_exit%
