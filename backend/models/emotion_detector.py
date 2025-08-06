from transformers import AutoTokenizer, AutoModelForSequenceClassification
import torch
import asyncio
import logging
from typing import Dict, Tuple, List
import time
from functools import lru_cache
import numpy as np

logger = logging.getLogger(__name__)

class EmotionDetector:
    """Advanced emotion detection service using RoBERTa-based model"""
    
    def __init__(self):
        self.tokenizer = None
        self.model = None
        self.device = None
        self.model_name = "SamLowe/roberta-base-go_emotions"
        self.is_initialized = False
        self.emotion_labels = None
        
    async def initialize(self):
        """Initialize the emotion detection model asynchronously"""
        try:
            logger.info("🔍 Loading emotion detection model...")
            
            # Determine device
            self.device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
            logger.info(f"Using device: {self.device}")
            
            # Load model and tokenizer in a thread pool to avoid blocking
            loop = asyncio.get_event_loop()
            
            # Load tokenizer
            self.tokenizer = await loop.run_in_executor(
                None, 
                AutoTokenizer.from_pretrained, 
                self.model_name
            )
            
            # Load model
            self.model = await loop.run_in_executor(
                None,
                AutoModelForSequenceClassification.from_pretrained,
                self.model_name
            )
            
            # Move model to device
            self.model.to(self.device)
            self.model.eval()  # Set to evaluation mode
            
            # Cache emotion labels
            self.emotion_labels = self.model.config.id2label
            
            self.is_initialized = True
            logger.info("✅ Emotion detection model loaded successfully")
            
        except Exception as e:
            logger.error(f"❌ Failed to initialize emotion detection model: {str(e)}")
            raise
    
    async def warmup(self):
        """Warm up the model with a sample prediction"""
        if not self.is_initialized:
            raise RuntimeError("Model not initialized")
            
        try:
            logger.info("🔥 Warming up emotion detection model...")
            sample_text = "I'm feeling great today and excited about the future!"
            await self.detect_emotions(sample_text)
            logger.info("✅ Model warmed up successfully")
            
        except Exception as e:
            logger.error(f"❌ Model warmup failed: {str(e)}")
            raise
    
    @lru_cache(maxsize=1000)
    def _cached_tokenize(self, text: str):
        """Cache tokenization for frequently used texts"""
        return self.tokenizer(
            text, 
            return_tensors="pt", 
            truncation=True, 
            max_length=512,
            padding=True
        )
    
    async def detect_emotions(self, text: str) -> Dict:
        """
        Detect emotions in the given text
        
        Args:
            text: Input text to analyze
            
        Returns:
            Dictionary containing emotion analysis results
        """
        if not self.is_initialized:
            raise RuntimeError("Emotion detector not initialized")
        
        if not text or not text.strip():
            return self._get_neutral_response()
        
        try:
            start_time = time.time()
            
            # Tokenize input
            inputs = self._cached_tokenize(text.strip())
            inputs = {k: v.to(self.device) for k, v in inputs.items()}
            
            # Run inference
            with torch.no_grad():
                outputs = self.model(**inputs)
                probabilities = torch.nn.functional.softmax(outputs.logits, dim=-1)
            
            # Convert to CPU and numpy for processing
            probs_cpu = probabilities.cpu().numpy()[0]
            
            # Create emotion scores dictionary
            emotions = {
                self.emotion_labels[idx]: float(score) 
                for idx, score in enumerate(probs_cpu)
            }
            
            # Sort emotions by confidence
            sorted_emotions = sorted(emotions.items(), key=lambda x: x[1], reverse=True)
            
            # Get top emotions
            primary_emotion = sorted_emotions[0]
            secondary_emotion = sorted_emotions[1] if len(sorted_emotions) > 1 else ("neutral", 0.0)
            
            # Calculate confidence metrics
            confidence = primary_emotion[1]
            emotion_diversity = self._calculate_emotion_diversity(probs_cpu)
            
            processing_time = time.time() - start_time
            
            logger.debug(f"Emotion detection completed in {processing_time:.3f}s")
            
            return {
                "primary_emotion": primary_emotion[0],
                "primary_confidence": primary_emotion[1],
                "secondary_emotion": secondary_emotion[0],
                "secondary_confidence": secondary_emotion[1],
                "all_emotions": emotions,
                "top_emotions": dict(sorted_emotions[:5]),
                "confidence": confidence,
                "emotion_diversity": emotion_diversity,
                "processing_time": processing_time,
                "text_length": len(text),
                "model_version": self.model_name
            }
            
        except Exception as e:
            logger.error(f"❌ Emotion detection failed: {str(e)}")
            return self._get_error_response(str(e))
    
    async def detect_top_two_emotions(self, text: str) -> Tuple[str, str]:
        """
        Simplified method to get top two emotions (for backward compatibility)
        
        Args:
            text: Input text to analyze
            
        Returns:
            Tuple of (primary_emotion, secondary_emotion)
        """
        result = await self.detect_emotions(text)
        return result["primary_emotion"], result["secondary_emotion"]
    
    async def analyze_conversation_mood(self, messages: List[str]) -> Dict:
        """
        Analyze the overall mood of a conversation
        
        Args:
            messages: List of message texts
            
        Returns:
            Dictionary containing conversation mood analysis
        """
        if not messages:
            return {"overall_mood": "neutral", "mood_progression": []}
        
        try:
            # Analyze each message
            message_emotions = []
            for message in messages:
                emotion_result = await self.detect_emotions(message)
                message_emotions.append(emotion_result)
            
            # Calculate overall mood
            emotion_counts = {}
            total_confidence = 0
            
            for result in message_emotions:
                primary = result["primary_emotion"]
                confidence = result["primary_confidence"]
                
                if primary not in emotion_counts:
                    emotion_counts[primary] = 0
                emotion_counts[primary] += confidence
                total_confidence += confidence
            
            # Normalize and find dominant mood
            if total_confidence > 0:
                normalized_emotions = {
                    emotion: count / total_confidence 
                    for emotion, count in emotion_counts.items()
                }
                overall_mood = max(normalized_emotions.items(), key=lambda x: x[1])
            else:
                overall_mood = ("neutral", 0.0)
            
            # Track mood progression
            mood_progression = [
                {
                    "message_index": i,
                    "primary_emotion": result["primary_emotion"],
                    "confidence": result["primary_confidence"]
                }
                for i, result in enumerate(message_emotions)
            ]
            
            return {
                "overall_mood": overall_mood[0],
                "overall_confidence": overall_mood[1],
                "emotion_distribution": normalized_emotions,
                "mood_progression": mood_progression,
                "message_count": len(messages),
                "analysis_timestamp": time.time()
            }
            
        except Exception as e:
            logger.error(f"❌ Conversation mood analysis failed: {str(e)}")
            return {"error": str(e), "overall_mood": "neutral"}
    
    def _calculate_emotion_diversity(self, probabilities: np.ndarray) -> float:
        """Calculate emotion diversity using entropy"""
        # Avoid log(0) by adding small epsilon
        epsilon = 1e-10
        probs_safe = probabilities + epsilon
        
        # Calculate entropy
        entropy = -np.sum(probs_safe * np.log(probs_safe))
        
        # Normalize to 0-1 range
        max_entropy = np.log(len(probabilities))
        normalized_entropy = entropy / max_entropy if max_entropy > 0 else 0
        
        return float(normalized_entropy)
    
    def _get_neutral_response(self) -> Dict:
        """Return neutral response for empty/invalid input"""
        return {
            "primary_emotion": "neutral",
            "primary_confidence": 1.0,
            "secondary_emotion": "neutral",
            "secondary_confidence": 0.0,
            "all_emotions": {"neutral": 1.0},
            "top_emotions": {"neutral": 1.0},
            "confidence": 1.0,
            "emotion_diversity": 0.0,
            "processing_time": 0.0,
            "text_length": 0,
            "model_version": self.model_name
        }
    
    def _get_error_response(self, error_message: str) -> Dict:
        """Return error response"""
        return {
            "primary_emotion": "neutral",
            "primary_confidence": 0.0,
            "secondary_emotion": "neutral",
            "secondary_confidence": 0.0,
            "all_emotions": {"neutral": 1.0},
            "top_emotions": {"neutral": 1.0},
            "confidence": 0.0,
            "emotion_diversity": 0.0,
            "processing_time": 0.0,
            "error": error_message,
            "model_version": self.model_name
        }
    
    async def get_model_info(self) -> Dict:
        """Get information about the loaded model"""
        return {
            "model_name": self.model_name,
            "is_initialized": self.is_initialized,
            "device": str(self.device) if self.device else None,
            "emotion_labels": list(self.emotion_labels.values()) if self.emotion_labels else None,
            "num_emotions": len(self.emotion_labels) if self.emotion_labels else 0,
            "cache_size": self._cached_tokenize.cache_info()._asdict() if hasattr(self._cached_tokenize, 'cache_info') else None
        }
    
    async def cleanup(self):
        """Clean up resources"""
        logger.info("🧹 Cleaning up emotion detection resources...")
        
        if self.model is not None:
            del self.model
            
        if self.tokenizer is not None:
            del self.tokenizer
            
        # Clear cache
        if hasattr(self._cached_tokenize, 'cache_clear'):
            self._cached_tokenize.cache_clear()
        
        # Clear GPU memory if using CUDA
        if self.device and "cuda" in str(self.device):
            torch.cuda.empty_cache()
        
        self.is_initialized = False
        logger.info("✅ Emotion detection cleanup complete")
