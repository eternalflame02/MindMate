@echo off
REM MindMate Backend Startup Script for Windows

echo 🌱 Starting MindMate Backend...

REM Check if virtual environment exists
if not exist "venv" (
    echo 📦 Creating virtual environment...
    python -m venv venv
)

REM Activate virtual environment
echo 🔧 Activating virtual environment...
call venv\Scripts\activate.bat

REM Upgrade pip
echo ⬆️ Upgrading pip...
python -m pip install --upgrade pip

REM Install dependencies
echo 📚 Installing dependencies...
pip install -r requirements.txt

REM Check if .env file exists
if not exist ".env" (
    echo ⚠️ .env file not found. Copying from .env.example...
    copy .env.example .env
    echo 📝 Please edit .env file with your API keys and configuration.
)

REM Start the server
echo 🚀 Starting MindMate API server...
echo 📍 API will be available at: http://localhost:8000
echo 📖 API Documentation: http://localhost:8000/docs
echo 🔄 Alternative Docs: http://localhost:8000/redoc
echo.
echo Press Ctrl+C to stop the server
echo.

if "%1"=="--production" (
    echo 🏭 Starting in production mode...
    gunicorn main:app -w 4 -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:8000
) else (
    echo 🛠️ Starting in development mode...
    uvicorn main:app --host 0.0.0.0 --port 8000 --reload --log-level info
)

pause
