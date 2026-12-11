@echo off
rem Double-click this file on Windows to run Veil at http://localhost:3000.
rem Uses your own internet connection, so sites see your own address.
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo Veil needs Node.js first ^(one free install^).
  echo Opening the download page...
  start "" "https://nodejs.org/en/download"
  echo.
  echo 1. Install Node.js ^(the LTS version^).
  echo 2. Double-click this file again.
  echo.
  pause
  exit /b 1
)

if not exist node_modules (
  echo First run: downloading what Veil needs ^(a minute or two^)...
  call npm install --no-audit --no-fund
  if errorlevel 1 (
    echo Install failed. Check your internet connection.
    pause
    exit /b 1
  )
)

echo Starting Veil...
echo Keep this window open while you browse. Close it to stop Veil.
start "" "http://localhost:3000"
call npm start
echo.
echo Veil stopped.
pause
