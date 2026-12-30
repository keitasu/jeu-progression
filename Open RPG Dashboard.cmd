@echo off
setlocal
set "APP_DIR=%~dp0app"

REM Check if Vite is already listening on 127.0.0.1:5173
powershell -NoProfile -Command "if ((Test-NetConnection -ComputerName 127.0.0.1 -Port 5173 -WarningAction SilentlyContinue).TcpTestSucceeded) { exit 0 } else { exit 1 }"
if %errorlevel%==0 (
  start "" "http://127.0.0.1:5173"
  exit /b 0
)

cd /d "%APP_DIR%"
if not exist "node_modules" (
  echo Installing RPG dashboard packages (first run only)...
  call npm install
  if errorlevel 1 (pause & exit /b 1)
)

start "" cmd /c "timeout /t 2 /nobreak >nul && start "" http://127.0.0.1:5173"
call npm run dev
