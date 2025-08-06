# MindMate Backend API

A comprehensive FastAPI backend for the MindMate mental health chatbot, designed to support teenagers aged 15-20 with empathetic AI conversations and real-time emotion detection.

## 🌟 Features

### Core Functionality

- **🎭 Real-time Emotion Detection**: Advanced RoBERTa-based emotion analysis
- **🤖 Empathetic Chat Responses**: Google Gemini-powered therapeutic conversations
- **💬 WebSocket Support**: Real-time bidirectional communication
- **📊 Conversation Analytics**: Mood tracking and emotional insights
- **🔒 Safety First**: Crisis detection and content filtering
- **⚡ High Performance**: Async implementation with caching

### API Features

- **🚀 FastAPI Framework**: Automatic OpenAPI documentation
- **🛡️ Rate Limiting**: Intelligent request throttling
- **🔄 CORS Support**: React frontend integration
- **📝 Request Validation**: Pydantic model validation
- **🏥 Health Monitoring**: Comprehensive health checks
- **🐳 Docker Ready**: Container deployment support

## 🚀 Quick Start

### Prerequisites

- Python 3.11+
- Google AI Studio API Key ([Get one here](https://aistudio.google.com/))

### Installation

#### Option 1: Automated Setup (Recommended)

**Windows:**

```bash
# Clone and navigate to backend
cd backend

# Run the startup script
start.bat
```

**Linux/macOS:**

```bash
# Clone and navigate to backend
cd backend

# Make script executable and run
chmod +x start.sh
./start.sh
```

#### Option 2: Manual Setup

```bash
# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Linux/macOS:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Copy environment file
cp .env.example .env

# Edit .env with your API keys
# Set GOOGLE_API_KEY=your_actual_api_key

# Start the server
uvicorn main:app --reload
```

### 🔑 Environment Configuration

Edit `.env` file with your configuration:

```env
# Required: Google AI API Key
GOOGLE_API_KEY=your_google_api_key_here

# Server Configuration
ENVIRONMENT=development
HOST=0.0.0.0
PORT=8000

# CORS for React frontend
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001

# Rate Limiting
RATE_LIMIT_REQUESTS_PER_MINUTE=60
RATE_LIMIT_REQUESTS_PER_HOUR=1000
```

## 📚 API Documentation

Once running, access the interactive documentation:

- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc
- **OpenAPI JSON**: http://localhost:8000/openapi.json

### Core Endpoints

#### Chat Endpoints

```http
POST /api/v1/chat
Content-Type: application/json

{
  "message": "I'm feeling anxious about my exams",
  "user_id": "optional_user_id",
  "conversation_id": "optional_conversation_id"
}
```

#### Emotion Detection

```http
POST /api/v1/emotions
Content-Type: application/json

{
  "text": "I'm really excited about this new opportunity!"
}
```

#### WebSocket Chat

```javascript
const ws = new WebSocket("ws://localhost:8000/api/v1/ws/chat");
ws.send(
  JSON.stringify({
    message: "Hello MindMate!",
    user_id: "user123",
  })
);
```

## 🏗️ Architecture

```
backend/
├── main.py                 # FastAPI application & startup
├── models/                 # AI Models & Business Logic
│   ├── emotion_detector.py # RoBERTa emotion detection
│   └── chat_models.py      # Gemini chat service
├── routes/                 # API Route Handlers
│   └── chat.py            # Chat & emotion endpoints
├── utils/                  # Utility Functions
│   ├── response_formatter.py # Response formatting
│   └── rate_limiter.py    # Rate limiting logic
├── requirements.txt        # Python dependencies
├── Dockerfile             # Container deployment
├── docker-compose.yml     # Multi-service deployment
└── start.sh/.bat          # Startup scripts
```

### Key Components

#### 🎭 Emotion Detection Service

- **Model**: `SamLowe/roberta-base-go_emotions`
- **Features**: Top-2 emotion detection, confidence scores, diversity metrics
- **Performance**: GPU acceleration, model caching, async processing

#### 🤖 Chat Service

- **Model**: Google Gemini 2.0 Flash
- **Features**: Conversation context, crisis detection, therapeutic responses
- **Safety**: Content filtering, harmful content detection

#### 🔄 Real-time Communication

- **WebSocket**: Bidirectional chat communication
- **Session Management**: Conversation persistence, user tracking
- **Rate Limiting**: Anti-abuse protection

## 🧪 Testing

```bash
# Install test dependencies
pip install pytest pytest-asyncio httpx

# Run tests
pytest tests/ -v

# Run with coverage
pytest tests/ --cov=. --cov-report=html
```

## 🐳 Docker Deployment

### Single Container

```bash
# Build image
docker build -t mindmate-backend .

# Run container
docker run -p 8000:8000 --env-file .env mindmate-backend
```

### Full Stack with Docker Compose

```bash
# Start all services (backend + Redis + frontend)
docker-compose up -d

# View logs
docker-compose logs -f mindmate-backend

# Stop services
docker-compose down
```

## 🌐 Frontend Integration

### React API Client

```javascript
import { mindMateAPI } from "./utils/api";

// Send a chat message
const response = await mindMateAPI.sendMessage("I'm feeling stressed");

// Analyze emotions
const emotions = await mindMateAPI.analyzeEmotions("I'm so happy today!");

// WebSocket connection
const ws = mindMateAPI.connectWebSocket((message) => {
  console.log("Received:", message);
});
```

### React Hook

```javascript
import { useMindMate } from "./hooks/useMindMate";

function ChatComponent() {
  const { sendMessage, conversation, currentEmotion, isLoading } =
    useMindMate();

  const handleSend = async (message) => {
    await sendMessage(message);
  };

  // ... render component
}
```

See `frontend_integration.md` for complete integration guide.

## 🛡️ Security Features

- **Rate Limiting**: Prevents API abuse
- **Input Validation**: Pydantic model validation
- **Crisis Detection**: Identifies harmful content
- **CORS Protection**: Controlled origin access
- **Content Sanitization**: Input cleaning and filtering
- **Error Handling**: Secure error responses

## 📊 Monitoring & Logging

### Health Checks

```bash
# Basic health check
curl http://localhost:8000/health

# Detailed service status
curl http://localhost:8000/api/v1/service-info
```

### Logging

```python
# Structured logging with different levels
logger.info("💬 Processing chat message")
logger.warning("⚠️ Crisis indicators detected")
logger.error("❌ Service initialization failed")
```

## 🚀 Production Deployment

### Environment Variables

```env
ENVIRONMENT=production
DEBUG=False
GOOGLE_API_KEY=prod_api_key
ALLOWED_HOSTS=yourdomain.com
SENTRY_DSN=your_sentry_dsn
```

### Gunicorn Production Server

```bash
# Install production server
pip install gunicorn

# Start with multiple workers
gunicorn main:app -w 4 -k uvicorn.workers.UvicornWorker --bind 0.0.0.0:8000
```

### Reverse Proxy (Nginx)

```nginx
server {
    listen 80;
    server_name api.mindmate.app;

    location / {
        proxy_pass http://localhost:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }

    location /api/v1/ws/ {
        proxy_pass http://localhost:8000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- **Documentation**: Check `/docs` endpoint when running
- **Issues**: Create GitHub issues for bugs
- **Discussions**: Use GitHub Discussions for questions

## 🙏 Acknowledgments

- **Hugging Face**: RoBERTa emotion detection model
- **Google AI**: Gemini language model
- **FastAPI**: Modern Python web framework
- **Mental Health Community**: Inspiration and guidance

---

**MindMate Backend** - Empowering mental wellness through technology 🌱💙
