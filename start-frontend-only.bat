@echo off
cd /d "%~dp0frontend"
set PORT=3001
set NODE_OPTIONS=--openssl-legacy-provider
echo Starting frontend...
npm start
pause
