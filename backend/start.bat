@echo off
echo 🚀 Starting ProductShot Studio Backend...
echo ================================================

REM Check if virtual environment exists
if not exist "venv" (
    echo 📦 Creating virtual environment...
    python -m venv venv
    if errorlevel 1 (
        echo ❌ Failed to create virtual environment
        pause
        exit /b 1
    )
)

REM Activate virtual environment
echo 🔧 Activating virtual environment...
call venv\Scripts\activate.bat

REM Install dependencies if requirements.txt is newer than venv
if not exist "venv\Lib\site-packages\fastapi" (
    echo 📦 Installing dependencies...
    pip install -r requirements.txt
    if errorlevel 1 (
        echo ❌ Failed to install dependencies
        pause
        exit /b 1
    )
)

echo 🎯 Starting FastAPI server...
echo 📱 Frontend will be available at: http://localhost:5173
echo 🔧 API will be available at: http://localhost:8000
echo 📚 API docs will be available at: http://localhost:8000/docs
echo ================================================

python start.py
