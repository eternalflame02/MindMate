# MindMate

### Light Mode

![MindMate Light Mode](./public/ss1.png)
_Clean, serene interface with pearl white backgrounds and sage green accents_

### Dark Mode

![MindMate Dark Mode](./public/ss2.png)
_Elegant dark theme with enhanced readability and atmospheric ambience_-Powered Mental Wellness Companion

A comprehensive mental health chatbot with advanced emotion detection, therapeutic conversations, and a beautiful glassmorphism UI.

**Key UI Features:**

- 🌿 **Glassmorphism Design**: Transparent, frosted glass effects throughout
- 🎨 **Sage Green Theme**: Calming plant-inspired color palette
- 💭 **Real-time Emotion Detection**: Live emotion analysis in the sidebar
- 🎵 **Background Soundscapes**: Therapeutic audio environments
- 🌙 **Dual Theme Support**: Beautiful light and dark modes
- ✨ **Smooth Animations**: Gentle transitions and interactive feedback

## 🌟 Features

### Backend (FastAPI + AI)

- **Google Gemini 2.0 Flash**: Advanced therapeutic conversation generation
- **RoBERTa Emotion Detection**: Real-time emotion analysis with confidence scoring
- **WebSocket Support**: Real-time bidirectional communication
- **Rate Limiting**: Built-in protection against abuse
- **Health Monitoring**: Comprehensive system health checks
- **Crisis Detection**: Automatic identification of mental health crises
- **Docker Ready**: Containerized for easy deployment

### Frontend (React + TypeScript)

- **Glassmorphism UI**: Modern, elegant interface design
- **Particle System**: Dynamic visual effects that respond to emotions
- **God Rays & Ambience**: Immersive background effects
- **Emotion Sidebar**: Real-time emotion visualization
- **Background Soundscapes**: Therapeutic audio environments
- **TypeScript**: Full type safety for better development experience

## 🚀 Quick Start

### Prerequisites

**Backend:**

- Python 3.9+
- Google Gemini API key
- Virtual environment (recommended)

**Frontend:**

- Node.js 16+
- npm or yarn

### Setup Instructions

#### 1. Backend Setup

```bash
# Navigate to backend directory
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Configure environment variables
cp .env.example .env
```

Edit `.env` file with your configuration:

```env
# Google Gemini API Configuration
GOOGLE_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-2.0-flash-exp

# Server Configuration
HOST=0.0.0.0
PORT=8000
DEBUG=True

# CORS Configuration
ALLOWED_ORIGINS=["http://localhost:3000", "http://127.0.0.1:3000"]

# Rate Limiting
RATE_LIMIT_REQUESTS=100
RATE_LIMIT_WINDOW=3600

# Logging
LOG_LEVEL=INFO
```

#### 2. Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Create environment configuration
echo "REACT_APP_API_URL=http://localhost:8000/api/v1" > .env
```

#### 3. Running the Application

**Option A: Using VS Code Tasks (Recommended)**

1. Open the workspace in VS Code
2. Open Command Palette (`Ctrl+Shift+P`)
3. Run: `Tasks: Run Task`
4. Select: `Start Full MindMate Stack`

This will start both backend and frontend simultaneously.

**Option B: Manual Startup**

Terminal 1 - Backend:

```bash
cd backend
python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

Terminal 2 - Frontend:

```bash
cd frontend
npm start
```

#### 4. Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **API Documentation**: http://localhost:8000/docs
- **Health Check**: http://localhost:8000/api/v1/health

## 🔧 Configuration

### Backend Configuration

The backend can be configured via environment variables or the `.env` file:

| Variable              | Description                 | Default              |
| --------------------- | --------------------------- | -------------------- |
| `GOOGLE_API_KEY`      | Google Gemini API key       | Required             |
| `GEMINI_MODEL`        | Gemini model version        | gemini-2.0-flash-exp |
| `HOST`                | Server host                 | 0.0.0.0              |
| `PORT`                | Server port                 | 8000                 |
| `DEBUG`               | Enable debug mode           | False                |
| `LOG_LEVEL`           | Logging level               | INFO                 |
| `RATE_LIMIT_REQUESTS` | Requests per window         | 100                  |
| `RATE_LIMIT_WINDOW`   | Rate limit window (seconds) | 3600                 |

### Frontend Configuration

Configure via `.env` file in the frontend directory:

| Variable            | Description     | Default                      |
| ------------------- | --------------- | ---------------------------- |
| `REACT_APP_API_URL` | Backend API URL | http://localhost:8000/api/v1 |

## 🏗️ Architecture

### Backend Architecture

```
backend/
├── main.py                 # FastAPI application entry point
├── models/
│   ├── emotion_detector.py # RoBERTa emotion detection
│   └── chat_models.py      # Gemini chat service
├── routes/
│   ├── chat.py            # Chat and WebSocket endpoints
│   ├── emotions.py        # Emotion analysis endpoints
│   └── health.py          # Health monitoring
├── utils/
│   ├── rate_limiter.py    # Rate limiting utilities
│   └── logger.py          # Logging configuration
└── requirements.txt       # Python dependencies
```

### Frontend Architecture

```
frontend/src/
├── components/
│   ├── ChatInterface/     # Main chat component
│   ├── EmotionSidebar/    # Emotion visualization
│   ├── ParticleSystem/    # Dynamic particles
│   └── BackgroundSounds/  # Audio management
├── hooks/
│   └── useMindMate.ts     # Main backend integration hook
├── utils/
│   └── api.ts             # API client with WebSocket support
└── styles/                # Global styles and themes
```

## 🧪 API Endpoints

### Chat Endpoints

- `POST /api/v1/chat` - Send message and get response
- `WS /api/v1/chat/ws` - WebSocket connection for real-time chat

### Emotion Analysis

- `POST /api/v1/emotions/analyze` - Analyze text emotions
- `POST /api/v1/emotions/analyze-conversation` - Analyze conversation mood

### Health & Monitoring

- `GET /api/v1/health` - System health check
- `GET /api/v1/health/detailed` - Detailed health information

## 🐳 Docker Deployment

### Backend Docker

```bash
cd backend
docker build -t mindmate-backend .
docker run -p 8000:8000 --env-file .env mindmate-backend
```

### Full Stack with Docker Compose

```bash
# From root directory
docker-compose up --build
```

## 🧪 Testing the Integration

1. **Start both services** using the VS Code task or manually
2. **Open the frontend** at http://localhost:3000
3. **Test basic chat**: Send a message and verify you get a response
4. **Test emotion detection**: Watch the emotion sidebar for real-time updates
5. **Test error handling**: Stop the backend and verify graceful error handling
6. **Test WebSocket**: Enable WebSocket mode for real-time communication

### Example API Calls

```bash
# Test health endpoint
curl http://localhost:8000/api/v1/health

# Test chat endpoint
curl -X POST http://localhost:8000/api/v1/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "I feel really anxious today", "user_id": "test_user"}'

# Test emotion analysis
curl -X POST http://localhost:8000/api/v1/emotions/analyze \
  -H "Content-Type: application/json" \
  -d '{"text": "I am feeling very happy and excited about today!"}'
```

## 🔒 Security Features

- **Rate Limiting**: Prevents API abuse
- **CORS Protection**: Configured for frontend domain
- **Input Validation**: Pydantic models for request validation
- **Error Handling**: Graceful error responses without sensitive data
- **Health Monitoring**: Continuous service health checks

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Make your changes
4. Test thoroughly
5. Commit: `git commit -m 'Add amazing feature'`
6. Push: `git push origin feature/amazing-feature`
7. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Troubleshooting

### Common Issues

**Backend won't start:**

- Check if Python 3.9+ is installed
- Verify virtual environment is activated
- Ensure all dependencies are installed: `pip install -r requirements.txt`
- Check if port 8000 is available

**Frontend won't connect to backend:**

- Verify backend is running on http://localhost:8000
- Check REACT_APP_API_URL in frontend/.env
- Check browser console for CORS errors

**Emotion detection not working:**

- Verify HuggingFace transformers are installed
- Check if model downloads are completing
- Monitor backend logs for emotion detector errors

**WebSocket connection issues:**

- Ensure WebSocket support is enabled in your browser
- Check firewall settings
- Monitor browser console for WebSocket errors

### Getting Help

1. Check the logs in both backend and frontend
2. Test API endpoints directly with curl
3. Review the VS Code Problems panel for TypeScript errors
4. Check the browser console for frontend errors

---

**MindMate** - Your AI-powered mental wellness companion 🌱✨
