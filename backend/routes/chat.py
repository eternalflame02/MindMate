from fastapi import APIRouter, HTTPException, WebSocket, WebSocketDisconnect, Depends, Request
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field, validator
from typing import Optional, List, Dict
from datetime import datetime
import logging
import json
import asyncio
import uuid
from utils.response_formatter import ResponseFormatter
from utils.rate_limiter import RateLimiter

logger = logging.getLogger(__name__)

# Initialize router
router = APIRouter()

# Initialize utilities
response_formatter = ResponseFormatter()
rate_limiter = RateLimiter()

# -------------------------
# Pydantic Models
# -------------------------

class ChatRequest(BaseModel):
    """Chat request model"""
    message: str = Field(..., min_length=1, max_length=2000, description="User's message")
    user_id: Optional[str] = Field(None, description="Optional user identifier")
    conversation_id: Optional[str] = Field(None, description="Optional conversation identifier")
    
    @validator('message')
    def validate_message(cls, v):
        if not v.strip():
            raise ValueError('Message cannot be empty or only whitespace')
        return v.strip()

class ChatResponse(BaseModel):
    """Chat response model"""
    response: str = Field(..., description="MindMate's response")
    primary_emotion: str = Field(..., description="Primary detected emotion")
    secondary_emotion: str = Field(..., description="Secondary detected emotion")
    confidence_scores: Dict[str, float] = Field(..., description="Emotion confidence scores")
    conversation_id: str = Field(..., description="Conversation identifier")
    timestamp: datetime = Field(..., description="Response timestamp")
    crisis_detected: bool = Field(default=False, description="Whether crisis indicators were detected")
    processing_time: float = Field(..., description="Processing time in seconds")
    message_count: int = Field(..., description="Number of messages in conversation")

class EmotionRequest(BaseModel):
    """Emotion analysis request model"""
    text: str = Field(..., min_length=1, max_length=2000, description="Text to analyze")
    
    @validator('text')
    def validate_text(cls, v):
        if not v.strip():
            raise ValueError('Text cannot be empty or only whitespace')
        return v.strip()

class EmotionResponse(BaseModel):
    """Emotion analysis response model"""
    primary_emotion: str = Field(..., description="Primary detected emotion")
    secondary_emotion: str = Field(..., description="Secondary detected emotion")
    primary_confidence: float = Field(..., description="Primary emotion confidence")
    secondary_confidence: float = Field(..., description="Secondary emotion confidence")
    all_emotions: Dict[str, float] = Field(..., description="All emotion scores")
    top_emotions: Dict[str, float] = Field(..., description="Top 5 emotions")
    confidence: float = Field(..., description="Overall confidence")
    emotion_diversity: float = Field(..., description="Emotion diversity score")
    processing_time: float = Field(..., description="Processing time in seconds")

class ConversationAnalysisRequest(BaseModel):
    """Conversation analysis request model"""
    messages: List[str] = Field(..., min_items=1, max_items=50, description="List of messages to analyze")
    
    @validator('messages')
    def validate_messages(cls, v):
        if not v:
            raise ValueError('Messages list cannot be empty')
        return [msg.strip() for msg in v if msg.strip()]

class ConversationAnalysisResponse(BaseModel):
    """Conversation analysis response model"""
    overall_mood: str = Field(..., description="Overall conversation mood")
    overall_confidence: float = Field(..., description="Overall mood confidence")
    emotion_distribution: Dict[str, float] = Field(..., description="Emotion distribution")
    mood_progression: List[Dict] = Field(..., description="Mood progression through conversation")
    message_count: int = Field(..., description="Number of analyzed messages")

# -------------------------
# Dependency Functions
# -------------------------

async def get_emotion_detector(request: Request):
    """Get emotion detector from app state"""
    if not hasattr(request.app.state, 'emotion_detector') or request.app.state.emotion_detector is None:
        raise HTTPException(status_code=503, detail="Emotion detection service unavailable")
    return request.app.state.emotion_detector

async def get_chat_service(request: Request):
    """Get chat service from app state"""
    if not hasattr(request.app.state, 'chat_service') or request.app.state.chat_service is None:
        raise HTTPException(status_code=503, detail="Chat service unavailable")
    return request.app.state.chat_service

async def check_rate_limit(request: Request):
    """Check rate limiting"""
    client_ip = request.client.host
    if not await rate_limiter.is_allowed(client_ip):
        raise HTTPException(status_code=429, detail="Rate limit exceeded. Please try again later.")

# -------------------------
# Chat Endpoints
# -------------------------

@router.post("/chat", response_model=ChatResponse)
async def chat_endpoint(
    chat_request: ChatRequest,
    request: Request,
    emotion_detector=Depends(get_emotion_detector),
    chat_service=Depends(get_chat_service),
    _=Depends(check_rate_limit)
):
    """
    Main chat endpoint for MindMate conversations
    
    This endpoint:
    1. Analyzes the emotional content of the user's message
    2. Generates an empathetic, supportive response
    3. Maintains conversation context
    4. Detects crisis situations
    """
    try:
        logger.info(f"💬 Processing chat message: {chat_request.message[:50]}...")
        
        # Detect emotions in the user's message
        emotion_result = await emotion_detector.detect_emotions(chat_request.message)
        
        # Generate chat response
        chat_result = await chat_service.chat(
            user_input=chat_request.message,
            primary_emotion=emotion_result["primary_emotion"],
            secondary_emotion=emotion_result["secondary_emotion"],
            user_id=chat_request.user_id,
            conversation_id=chat_request.conversation_id
        )
        
        # Format response
        response = ChatResponse(
            response=chat_result["response"],
            primary_emotion=emotion_result["primary_emotion"],
            secondary_emotion=emotion_result["secondary_emotion"],
            confidence_scores=emotion_result["top_emotions"],
            conversation_id=chat_result["conversation_id"],
            timestamp=datetime.now(),
            crisis_detected=chat_result["crisis_detected"],
            processing_time=emotion_result["processing_time"] + chat_result["processing_time"],
            message_count=chat_result["message_count"]
        )
        
        logger.info(f"✅ Chat response generated successfully")
        return response
        
    except Exception as e:
        logger.error(f"❌ Chat endpoint error: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to process chat message")

@router.post("/emotions", response_model=EmotionResponse)
async def detect_emotions_endpoint(
    emotion_request: EmotionRequest,
    request: Request,
    emotion_detector=Depends(get_emotion_detector),
    _=Depends(check_rate_limit)
):
    """
    Emotion detection endpoint
    
    Analyzes the emotional content of text and returns detailed emotion analysis
    """
    try:
        logger.info(f"🎭 Processing emotion detection: {emotion_request.text[:50]}...")
        
        # Detect emotions
        result = await emotion_detector.detect_emotions(emotion_request.text)
        
        # Format response
        response = EmotionResponse(
            primary_emotion=result["primary_emotion"],
            secondary_emotion=result["secondary_emotion"],
            primary_confidence=result["primary_confidence"],
            secondary_confidence=result["secondary_confidence"],
            all_emotions=result["all_emotions"],
            top_emotions=result["top_emotions"],
            confidence=result["confidence"],
            emotion_diversity=result["emotion_diversity"],
            processing_time=result["processing_time"]
        )
        
        logger.info(f"✅ Emotion detection completed: {result['primary_emotion']}")
        return response
        
    except Exception as e:
        logger.error(f"❌ Emotion detection error: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to analyze emotions")

@router.post("/analyze-conversation", response_model=ConversationAnalysisResponse)
async def analyze_conversation_endpoint(
    analysis_request: ConversationAnalysisRequest,
    request: Request,
    emotion_detector=Depends(get_emotion_detector),
    _=Depends(check_rate_limit)
):
    """
    Conversation mood analysis endpoint
    
    Analyzes the overall mood and emotional progression of a conversation
    """
    try:
        logger.info(f"📊 Analyzing conversation with {len(analysis_request.messages)} messages...")
        
        # Analyze conversation mood
        result = await emotion_detector.analyze_conversation_mood(analysis_request.messages)
        
        # Format response
        response = ConversationAnalysisResponse(
            overall_mood=result["overall_mood"],
            overall_confidence=result["overall_confidence"],
            emotion_distribution=result["emotion_distribution"],
            mood_progression=result["mood_progression"],
            message_count=result["message_count"]
        )
        
        logger.info(f"✅ Conversation analysis completed: {result['overall_mood']}")
        return response
        
    except Exception as e:
        logger.error(f"❌ Conversation analysis error: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to analyze conversation")

# -------------------------
# Conversation Management
# -------------------------

@router.get("/conversation/{conversation_id}")
async def get_conversation_summary(
    conversation_id: str,
    request: Request,
    chat_service=Depends(get_chat_service)
):
    """Get conversation summary"""
    try:
        summary = await chat_service.get_conversation_summary(conversation_id)
        return summary
        
    except Exception as e:
        logger.error(f"❌ Error getting conversation summary: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to get conversation summary")

# -------------------------
# WebSocket Support
# -------------------------

class ConnectionManager:
    """Manage WebSocket connections"""
    
    def __init__(self):
        self.active_connections: List[WebSocket] = []
        self.user_connections: Dict[str, WebSocket] = {}
    
    async def connect(self, websocket: WebSocket, user_id: Optional[str] = None):
        await websocket.accept()
        self.active_connections.append(websocket)
        if user_id:
            self.user_connections[user_id] = websocket
        logger.info(f"🔌 WebSocket connected. Active connections: {len(self.active_connections)}")
    
    def disconnect(self, websocket: WebSocket, user_id: Optional[str] = None):
        if websocket in self.active_connections:
            self.active_connections.remove(websocket)
        if user_id and user_id in self.user_connections:
            del self.user_connections[user_id]
        logger.info(f"🔌 WebSocket disconnected. Active connections: {len(self.active_connections)}")
    
    async def send_personal_message(self, message: str, websocket: WebSocket):
        await websocket.send_text(message)
    
    async def send_to_user(self, message: str, user_id: str):
        if user_id in self.user_connections:
            websocket = self.user_connections[user_id]
            await websocket.send_text(message)

# Initialize connection manager
manager = ConnectionManager()

@router.websocket("/ws/chat")
async def websocket_chat_endpoint(websocket: WebSocket):
    """
    WebSocket endpoint for real-time chat
    
    Provides real-time bidirectional communication for chat interactions
    """
    user_id = None
    try:
        await manager.connect(websocket, user_id)
        
        while True:
            # Receive message from client
            data = await websocket.receive_text()
            message_data = json.loads(data)
            
            # Extract message and user info
            user_message = message_data.get("message", "")
            user_id = message_data.get("user_id")
            conversation_id = message_data.get("conversation_id")
            
            if not user_message.strip():
                await websocket.send_text(json.dumps({
                    "error": "Empty message received"
                }))
                continue
            
            # Process message (similar to REST endpoint)
            try:
                # Get services from app state
                emotion_detector = websocket.app.state.emotion_detector
                chat_service = websocket.app.state.chat_service
                
                if not emotion_detector or not chat_service:
                    await websocket.send_text(json.dumps({
                        "error": "Services unavailable"
                    }))
                    continue
                
                # Detect emotions
                emotion_result = await emotion_detector.detect_emotions(user_message)
                
                # Generate response
                chat_result = await chat_service.chat(
                    user_input=user_message,
                    primary_emotion=emotion_result["primary_emotion"],
                    secondary_emotion=emotion_result["secondary_emotion"],
                    user_id=user_id,
                    conversation_id=conversation_id
                )
                
                # Send response
                response_data = {
                    "response": chat_result["response"],
                    "primary_emotion": emotion_result["primary_emotion"],
                    "secondary_emotion": emotion_result["secondary_emotion"],
                    "conversation_id": chat_result["conversation_id"],
                    "crisis_detected": chat_result["crisis_detected"],
                    "timestamp": datetime.now().isoformat()
                }
                
                await websocket.send_text(json.dumps(response_data))
                
            except Exception as e:
                logger.error(f"❌ WebSocket message processing error: {str(e)}")
                await websocket.send_text(json.dumps({
                    "error": "Failed to process message",
                    "fallback_response": "I'm experiencing some technical difficulties right now, but I'm here to listen. Could you try again?"
                }))
                
    except WebSocketDisconnect:
        manager.disconnect(websocket, user_id)
        logger.info(f"🔌 WebSocket disconnected for user: {user_id}")
    except Exception as e:
        logger.error(f"❌ WebSocket error: {str(e)}")
        manager.disconnect(websocket, user_id)

# -------------------------
# Service Information Endpoints
# -------------------------

@router.get("/service-info")
async def get_service_info(
    request: Request,
    emotion_detector=Depends(get_emotion_detector),
    chat_service=Depends(get_chat_service)
):
    """Get information about running services"""
    try:
        emotion_info = await emotion_detector.get_model_info()
        chat_info = await chat_service.get_service_stats()
        
        return {
            "emotion_detection": emotion_info,
            "chat_service": chat_info,
            "api_version": "1.0.0",
            "active_websockets": len(manager.active_connections)
        }
        
    except Exception as e:
        logger.error(f"❌ Service info error: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to get service information")

# -------------------------
# Health Check
# -------------------------

@router.get("/health")
async def health_check():
    """Simple health check for the chat router"""
    return {
        "status": "healthy",
        "service": "chat",
        "timestamp": datetime.now().isoformat()
    }
