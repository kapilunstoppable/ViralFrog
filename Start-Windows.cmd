@echo off
cd /d "%~dp0"
where npm >nul 2>&1
if errorlevel 1 (
 echo Install Node.js 24 LTS from https://nodejs.org/ then reopen this file.
 pause
 exit /b 1
)
if not exist node_modules\express\package.json (
 call npm ci
 if errorlevel 1 goto failed
)
if not exist dist\index.html (
 call npm run build
 if errorlevel 1 goto failed
)
echo Open http://localhost:4000 and keep this window open.
start "" /b powershell -NoProfile -Command "Start-Sleep -Seconds 3; Start-Process 'http://localhost:4000'"
call npm start
:failed
pause
