from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.responses import JSONResponse
from routes.chat import router as chat_router
import os
import logging
from dotenv import load_dotenv
from contextlib import asynccontextmanager
from models.emotion_detector import EmotionDetector
from models.chat_models import ChatService

# Load environment variables
load_dotenv()

# Configure logging
logging.basicConfig(
    level=getattr(logging, os.getenv("LOG_LEVEL", "INFO")),
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s"
)
logger = logging.getLogger(__name__)

# Global services
emotion_detector = None
chat_service = None

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Manage application startup and shutdown"""
    global emotion_detector, chat_service
    
    # Startup
    logger.info("🚀 Starting MindMate API...")
    
    try:
        # Initialize services
        logger.info("🔍 Loading emotion detection model...")
        emotion_detector = EmotionDetector()
        await emotion_detector.initialize()
        
        logger.info("🤖 Initializing chat service...")
        chat_service = ChatService()
        await chat_service.initialize()
        
        # Store services in app state for access in routes
        app.state.emotion_detector = emotion_detector
        app.state.chat_service = chat_service
        
        logger.info("✅ MindMate API ready to help students!")
        
    except Exception as e:
        logger.error(f"❌ Failed to initialize services: {str(e)}")
        raise HTTPException(status_code=500, detail="Service initialization failed")
    
    yield
    
    # Shutdown
    logger.info("🔄 Shutting down MindMate API...")
    if emotion_detector:
        await emotion_detector.cleanup()
    if chat_service:
        await chat_service.cleanup()
    logger.info("👋 MindMate API shutdown complete")

# Create FastAPI application
app = FastAPI(
    title="MindMate API",
    description="Mental Health Chatbot Backend for Students aged 15-20",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan
)

# Security middleware
if os.getenv("ENVIRONMENT") == "production":
    app.add_middleware(
        TrustedHostMiddleware,
        allowed_hosts=os.getenv("ALLOWED_HOSTS", "localhost").split(",")
    )

# CORS configuration for React frontend
origins = [
    "http://localhost:3000",  # React dev server
    "http://localhost:3001",  # Alternative React port
    "https://mindmate.app",   # Production domain (example)
]

if os.getenv("ENVIRONMENT") == "development":
    origins.append("http://127.0.0.1:3000")

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
    expose_headers=["X-Conversation-ID", "X-Session-ID"]
)

# Include routers
app.include_router(chat_router, prefix="/api/v1", tags=["Chat"])

# Global exception handler
@app.exception_handler(Exception)
async def global_exception_handler(request, exc):
    logger.error(f"Global exception: {str(exc)}", exc_info=True)
    return JSONResponse(
        status_code=500,
        content={
            "error": "Internal server error",
            "message": "Something went wrong. Please try again later.",
            "type": "server_error"
        }
    )

# Root endpoint
@app.get("/", tags=["Health"])
async def root():
    """Welcome endpoint"""
    return {
        "message": "Welcome to MindMate API 🌱",
        "description": "Supporting mental wellness for students",
        "version": "1.0.0",
        "status": "healthy",
        "docs": "/docs"
    }

# Health check endpoint
@app.get("/health", tags=["Health"])
async def health_check():
    """Comprehensive health check"""
    try:
        # Check if services are available
        emotion_service_healthy = hasattr(app.state, 'emotion_detector') and app.state.emotion_detector is not None
        chat_service_healthy = hasattr(app.state, 'chat_service') and app.state.chat_service is not None
        
        # Check external dependencies
        google_api_configured = bool(os.getenv("GOOGLE_API_KEY"))
        
        overall_health = emotion_service_healthy and chat_service_healthy and google_api_configured
        
        return {
            "status": "healthy" if overall_health else "degraded",
            "timestamp": "2025-08-07T00:00:00Z",
            "services": {
                "emotion_detection": "healthy" if emotion_service_healthy else "unavailable",
                "chat_service": "healthy" if chat_service_healthy else "unavailable",
                "google_api": "configured" if google_api_configured else "not_configured"
            },
            "version": "1.0.0"
        }
        
    except Exception as e:
        logger.error(f"Health check failed: {str(e)}")
        return JSONResponse(
            status_code=503,
            content={
                "status": "unhealthy",
                "error": str(e),
                "timestamp": "2025-08-07T00:00:00Z"
            }
        )

# Model warm-up endpoint
@app.post("/warmup", tags=["Health"])
async def warmup_models():
    """Warm up AI models for faster response times"""
    try:
        if hasattr(app.state, 'emotion_detector') and app.state.emotion_detector:
            await app.state.emotion_detector.warmup()
        
        if hasattr(app.state, 'chat_service') and app.state.chat_service:
            await app.state.chat_service.warmup()
            
        return {"message": "Models warmed up successfully", "status": "ready"}
        
    except Exception as e:
        logger.error(f"Model warmup failed: {str(e)}")
        raise HTTPException(status_code=500, detail="Model warmup failed")

if __name__ == "__main__":
    import uvicorn
    
    port = int(os.getenv("PORT", 8000))
    host = os.getenv("HOST", "0.0.0.0")
    
    uvicorn.run(
        "main:app",
        host=host,
        port=port,
        reload=os.getenv("ENVIRONMENT") == "development",
        log_level=os.getenv("LOG_LEVEL", "info").lower()
    )
