#!/bin/bash

# MindMate Backend Startup Script

echo "🌱 Starting MindMate Backend..."

# Check if virtual environment exists
if [ ! -d "venv" ]; then
    echo "📦 Creating virtual environment..."
    python -m venv venv
fi

# Activate virtual environment
echo "🔧 Activating virtual environment..."
if [[ "$OSTYPE" == "msys" || "$OSTYPE" == "win32" ]]; then
    source venv/Scripts/activate
else
    source venv/bin/activate
fi

# Upgrade pip
echo "⬆️ Upgrading pip..."
python -m pip install --upgrade pip

# Install dependencies
echo "📚 Installing dependencies..."
pip install -r requirements.txt

# Check if .env file exists
if [ ! -f ".env" ]; then
    echo "⚠️ .env file not found. Copying from .env.example..."
    cp .env.example .env
    echo "📝 Please edit .env file with your API keys and configuration."
fi

# Run database migrations (if needed in future)
# echo "🗄️ Running database migrations..."
# alembic upgrade head

# Start the server
echo "🚀 Starting MindMate API server..."
echo "📍 API will be available at: http://localhost:8000"
echo "📖 API Documentation: http://localhost:8000/docs"
echo "🔄 Alternative Docs: http://localhost:8000/redoc"
echo ""
echo "Press Ctrl+C to stop the server"
echo ""

# Start with auto-reload for development
if [ "$1" == "--production" ]; then
    echo "🏭 Starting in production mode..."
    gunicorn main:app -w 4 -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:8000
else
    echo "🛠️ Starting in development mode..."
    uvicorn main:app --host 0.0.0.0 --port 8000 --reload --log-level info
fi
