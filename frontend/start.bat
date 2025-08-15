@echo off
echo 🚀 Starting ProductShot Studio Frontend...
echo ================================================

REM Check if node_modules exists
if not exist "node_modules" (
    echo 📦 Installing dependencies...
    npm install
    if errorlevel 1 (
        echo ❌ Failed to install dependencies
        pause
        exit /b 1
    )
)

echo 🎯 Starting development server...
echo 📱 Frontend will be available at: http://localhost:5173
echo 🔧 Backend should be running at: http://localhost:8000
echo ================================================

npm run dev
