@echo off
echo 🚀 Starting Oil Change Shop Backend...
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js is not installed. Please install Node.js first.
    echo Download from: https://nodejs.org/
    pause
    exit /b 1
)

REM Check if package.json exists
if not exist package.json (
    echo 📦 Setting up backend...
    copy package-backend.json package.json
)

REM Install dependencies if node_modules doesn't exist
if not exist node_modules (
    echo 📥 Installing dependencies...
    npm install
)

REM Start the server
echo 🚀 Starting server...
echo 📊 Server will run on: http://localhost:5000
echo 👤 Default admin: username=admin, password=admin123
echo 👤 Default customer: username=customer, password=customer123
echo.
echo Press Ctrl+C to stop the server
echo.

node simple-backend.js

pause


