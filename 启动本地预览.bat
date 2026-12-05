@echo off
chcp 65001 >nul
cd /d "%~dp0"
title 暖通空调与低压电控工程图典 (ELECTRO-HVAC ATLAS v2)

echo ============================================================
echo   暖通空调与低压电控工程图典 · 本地静态工作台
echo   Local Preview URL: http://127.0.0.1:5188
echo   关闭此黑色窗口即可停止本地预览服务
echo ============================================================
echo.

if not exist "dist\index.html" (
  echo [1/2] 首次运行正在构建静态站点 dist...
  call npm.cmd run build
)

start "" "http://127.0.0.1:5188"

where npm.cmd >nul 2>nul
if %errorlevel%==0 (
  call npm.cmd run preview -- --port 5188 --host 127.0.0.1
) else (
  python -m http.server 5188 --bind 127.0.0.1 --directory dist
)
pause
