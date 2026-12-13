@echo off
title VS Fitness Club - Local Server
color 0A
cls
echo =====================================================================
echo                VS FITNESS CLUB (NAGPUR) - 1-CLICK LAUNCHER
echo =====================================================================
echo.
echo [1/2] Checking if Python server is already running...

set "SERVER_PORT=8081"
set "PROJECT_DIR=%~dp0"
set "PROJECT_DIR=%PROJECT_DIR:~0,-1%"

netstat -ano | findstr /R /C:"[.:]%SERVER_PORT% .*LISTENING" >nul
if %errorlevel% equ 0 (
    echo       Server is already running on http://localhost:%SERVER_PORT%
) else (
    echo       Starting local web server on port %SERVER_PORT%...
    start /B python -m http.server %SERVER_PORT% --bind 127.0.0.1 --directory "%PROJECT_DIR%" <nul >nul 2>&1
    timeout /t 2 /nobreak >nul
)

echo.
echo [2/2] Launching VS Fitness Club website in your browser...
start "" http://localhost:%SERVER_PORT%

echo.
echo =====================================================================
echo   SUCCESS! Website is live at: http://localhost:%SERVER_PORT%
echo.
echo   TIPS:
echo   - Keep this window minimized while using the website.
echo   - To stop the website server, close this window or press Ctrl+C.
echo   - Admin login: admin@vsfitness.com / admin123
echo =====================================================================
echo.
pause
