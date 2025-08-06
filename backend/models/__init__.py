"""
MindMate Backend Models

This package contains the core AI models for emotion detection and chat generation.
"""

from .emotion_detector import EmotionDetector
from .chat_models import ChatService, ConversationContext

__all__ = [
    "EmotionDetector",
    "ChatService", 
    "ConversationContext"
]
