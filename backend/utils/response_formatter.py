from typing import Dict, Any, Optional, List
import json
import logging
from datetime import datetime

logger = logging.getLogger(__name__)

class ResponseFormatter:
    """Utility class for formatting API responses consistently"""
    
    def __init__(self):
        self.default_headers = {
            "Content-Type": "application/json",
            "Cache-Control": "no-cache",
            "X-API-Version": "1.0.0"
        }
    
    def format_success_response(self, 
                               data: Any, 
                               message: Optional[str] = None,
                               metadata: Optional[Dict] = None) -> Dict:
        """Format a successful API response"""
        response = {
            "success": True,
            "data": data,
            "timestamp": datetime.now().isoformat()
        }
        
        if message:
            response["message"] = message
            
        if metadata:
            response["metadata"] = metadata
            
        return response
    
    def format_error_response(self, 
                             error_message: str,
                             error_code: Optional[str] = None,
                             details: Optional[Dict] = None) -> Dict:
        """Format an error API response"""
        response = {
            "success": False,
            "error": {
                "message": error_message,
                "timestamp": datetime.now().isoformat()
            }
        }
        
        if error_code:
            response["error"]["code"] = error_code
            
        if details:
            response["error"]["details"] = details
            
        return response
    
    def format_chat_response(self, 
                            chat_data: Dict,
                            emotion_data: Dict,
                            conversation_id: str) -> Dict:
        """Format a chat response with enhanced metadata"""
        return {
            "response": chat_data.get("response", ""),
            "conversation": {
                "id": conversation_id,
                "message_count": chat_data.get("message_count", 1),
                "created_at": chat_data.get("timestamp", datetime.now().isoformat())
            },
            "emotions": {
                "primary": {
                    "emotion": emotion_data.get("primary_emotion", "neutral"),
                    "confidence": emotion_data.get("primary_confidence", 0.0)
                },
                "secondary": {
                    "emotion": emotion_data.get("secondary_emotion", "neutral"),
                    "confidence": emotion_data.get("secondary_confidence", 0.0)
                },
                "all_detected": emotion_data.get("top_emotions", {}),
                "diversity_score": emotion_data.get("emotion_diversity", 0.0)
            },
            "safety": {
                "crisis_detected": chat_data.get("crisis_detected", False),
                "content_filtered": False  # Would be implemented with content filtering
            },
            "performance": {
                "processing_time": emotion_data.get("processing_time", 0.0) + chat_data.get("processing_time", 0.0),
                "model_versions": {
                    "emotion": emotion_data.get("model_version", "unknown"),
                    "chat": "gemini-2.0-flash"
                }
            },
            "timestamp": datetime.now().isoformat()
        }
    
    def format_emotion_response(self, emotion_data: Dict) -> Dict:
        """Format an emotion detection response"""
        return {
            "primary_emotion": {
                "name": emotion_data.get("primary_emotion", "neutral"),
                "confidence": emotion_data.get("primary_confidence", 0.0)
            },
            "secondary_emotion": {
                "name": emotion_data.get("secondary_emotion", "neutral"),
                "confidence": emotion_data.get("secondary_confidence", 0.0)
            },
            "emotion_spectrum": emotion_data.get("all_emotions", {}),
            "top_emotions": emotion_data.get("top_emotions", {}),
            "analysis": {
                "confidence_score": emotion_data.get("confidence", 0.0),
                "diversity_score": emotion_data.get("emotion_diversity", 0.0),
                "text_length": emotion_data.get("text_length", 0),
                "processing_time": emotion_data.get("processing_time", 0.0)
            },
            "metadata": {
                "model_version": emotion_data.get("model_version", "unknown"),
                "timestamp": datetime.now().isoformat()
            }
        }
    
    def format_conversation_analysis(self, analysis_data: Dict) -> Dict:
        """Format conversation analysis response"""
        return {
            "overall_mood": {
                "dominant_emotion": analysis_data.get("overall_mood", "neutral"),
                "confidence": analysis_data.get("overall_confidence", 0.0)
            },
            "emotion_distribution": analysis_data.get("emotion_distribution", {}),
            "conversation_flow": {
                "message_count": analysis_data.get("message_count", 0),
                "mood_progression": analysis_data.get("mood_progression", [])
            },
            "insights": {
                "emotional_stability": self._calculate_emotional_stability(analysis_data),
                "positive_ratio": self._calculate_positive_ratio(analysis_data),
                "support_indicators": self._identify_support_needs(analysis_data)
            },
            "timestamp": datetime.now().isoformat()
        }
    
    def _calculate_emotional_stability(self, analysis_data: Dict) -> float:
        """Calculate emotional stability based on mood changes"""
        mood_progression = analysis_data.get("mood_progression", [])
        
        if len(mood_progression) < 2:
            return 1.0  # Single message is considered stable
        
        # Count emotion changes
        changes = 0
        for i in range(1, len(mood_progression)):
            if mood_progression[i]["primary_emotion"] != mood_progression[i-1]["primary_emotion"]:
                changes += 1
        
        # Calculate stability (fewer changes = more stable)
        stability = 1.0 - (changes / (len(mood_progression) - 1))
        return round(stability, 3)
    
    def _calculate_positive_ratio(self, analysis_data: Dict) -> float:
        """Calculate ratio of positive emotions"""
        emotion_distribution = analysis_data.get("emotion_distribution", {})
        
        positive_emotions = ["joy", "love", "gratitude", "excitement", "pride", "optimism"]
        
        total_positive = sum(
            emotion_distribution.get(emotion, 0) 
            for emotion in positive_emotions
        )
        
        total_emotions = sum(emotion_distribution.values())
        
        if total_emotions == 0:
            return 0.0
        
        ratio = total_positive / total_emotions
        return round(ratio, 3)
    
    def _identify_support_needs(self, analysis_data: Dict) -> List[str]:
        """Identify potential support needs based on conversation analysis"""
        emotion_distribution = analysis_data.get("emotion_distribution", {})
        support_indicators = []
        
        # Check for high levels of concerning emotions
        concerning_emotions = {
            "sadness": 0.3,
            "anger": 0.25,
            "fear": 0.25,
            "anxiety": 0.3,
            "loneliness": 0.2,
            "disappointment": 0.3
        }
        
        for emotion, threshold in concerning_emotions.items():
            if emotion_distribution.get(emotion, 0) > threshold:
                support_indicators.append(f"elevated_{emotion}")
        
        # Check for emotional instability
        stability = self._calculate_emotional_stability(analysis_data)
        if stability < 0.5:
            support_indicators.append("emotional_instability")
        
        # Check for low positive emotions
        positive_ratio = self._calculate_positive_ratio(analysis_data)
        if positive_ratio < 0.2:
            support_indicators.append("low_positive_emotions")
        
        return support_indicators
    
    def format_websocket_message(self, 
                                 message_type: str,
                                 data: Dict,
                                 error: Optional[str] = None) -> str:
        """Format WebSocket messages"""
        message = {
            "type": message_type,
            "timestamp": datetime.now().isoformat()
        }
        
        if error:
            message["error"] = error
        else:
            message["data"] = data
        
        try:
            return json.dumps(message)
        except Exception as e:
            logger.error(f"Failed to serialize WebSocket message: {str(e)}")
            return json.dumps({
                "type": "error",
                "error": "Message serialization failed",
                "timestamp": datetime.now().isoformat()
            })
    
    def sanitize_user_input(self, text: str, max_length: int = 2000) -> str:
        """Sanitize user input for safety"""
        if not text:
            return ""
        
        # Strip whitespace
        text = text.strip()
        
        # Limit length
        if len(text) > max_length:
            text = text[:max_length]
        
        # Remove potentially harmful characters (basic sanitization)
        # In production, you might want more sophisticated filtering
        harmful_chars = ['<', '>', '"', "'", '&']
        for char in harmful_chars:
            text = text.replace(char, '')
        
        return text
    
    def format_service_status(self, services_status: Dict) -> Dict:
        """Format service status information"""
        return {
            "services": services_status,
            "overall_health": all(
                status.get("status") == "healthy" 
                for status in services_status.values()
            ),
            "timestamp": datetime.now().isoformat(),
            "api_version": "1.0.0"
        }
