@echo off
cd /d "C:\Users\vasug\Documents\Paper simulator\mock-stocks-main\mock-stocks-main\frontend"
set PORT=3001
set NODE_OPTIONS=--openssl-legacy-provider
start "Frontend Dev Server" npm start
