@echo off
setlocal
python -I -B "%~dp0scripts\serve-ready.py"
if errorlevel 1 pause
