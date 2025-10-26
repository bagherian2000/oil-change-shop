@echo off
echo 🚀 Starting Oil Change Shop Server...
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js first.
    echo Download from: https://nodejs.org/
    pause
    exit /b 1
)

REM Install dependencies if needed
if not exist node_modules (
    echo 📥 Installing dependencies...
    npm install
)

REM Start the server
echo 🚀 Starting server...
echo 📊 Server will run on: http://localhost:5000
echo 🔐 Authentication endpoints added:
echo    - POST /api/auth/register
echo    - POST /api/auth/login
echo    - GET  /api/auth/me
echo    - POST /api/auth/logout
echo.
echo Press Ctrl+C to stop the server
echo.

node server.js

pause









