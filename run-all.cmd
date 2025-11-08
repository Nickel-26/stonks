@echo off
setlocal enableextensions
rem Auto-start backend (port 5001) and frontend (port 3001) in separate windows

set "ROOT=%~dp0"

echo.
echo ==== Mock Stocks: starting backend ====
start "mock-stocks-backend" cmd /k "cd /d "%ROOT%backend" && npm install && npm start"

rem Give the backend a moment to initialize
timeout /t 3 /nobreak >nul

echo.
echo ==== Mock Stocks: starting frontend ====
rem Use legacy OpenSSL provider for Node 17+ / 22 webpack hashing compatibility
start "mock-stocks-frontend" cmd /k "cd /d "%ROOT%frontend" && npm install && set NODE_OPTIONS=--openssl-legacy-provider && npm start"

echo.
echo Launched backend (http://localhost:5001) and frontend (http://localhost:3001).
echo Close these windows to stop the servers.
exit /b 0
