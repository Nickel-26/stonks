@echo off
echo Starting STONKS Backend and Frontend...
echo.

REM Get the directory where this batch file is located
set "SCRIPT_DIR=%~dp0"

REM Start backend in a new window
start "Backend Server" cmd /k "cd /d "%SCRIPT_DIR%backend" & npm run dev"

REM Wait 3 seconds
timeout /t 3 /nobreak > nul

REM Start frontend in a new window  
start "Frontend Server" cmd /k "cd /d "%SCRIPT_DIR%frontend" & set PORT=3001 & set NODE_OPTIONS=--openssl-legacy-provider & npm start"

echo.
echo Both servers are starting...
echo Backend will run on: http://localhost:5001
echo Frontend will run on: http://localhost:3001
echo.
pause
