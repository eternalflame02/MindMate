import google.generativeai as genai
import asyncio
import logging
import time
import uuid
from typing import Dict, List, Optional
import os
from dataclasses import dataclass, field
from datetime import datetime, timedelta
import json
import re

logger = logging.getLogger(__name__)

@dataclass
class ConversationContext:
    """Store conversation context for a user session"""
    conversation_id: str
    user_id: Optional[str] = None
    messages: List[Dict] = field(default_factory=list)
    created_at: datetime = field(default_factory=datetime.now)
    last_activity: datetime = field(default_factory=datetime.now)
    emotion_history: List[Dict] = field(default_factory=list)
    user_preferences: Dict = field(default_factory=dict)
    
    def add_message(self, user_message: str, bot_response: str, emotions: Dict):
        """Add a message exchange to the conversation"""
        self.messages.append({
            "user": user_message,
            "bot": bot_response,
            "timestamp": datetime.now(),
            "emotions": emotions
        })
        
        # Keep only last 10 messages for context
        if len(self.messages) > 10:
            self.messages = self.messages[-10:]
            
        # Update emotion history
        self.emotion_history.append({
            "primary_emotion": emotions.get("primary_emotion", "neutral"),
            "confidence": emotions.get("primary_confidence", 0.0),
            "timestamp": datetime.now()
        })
        
        self.last_activity = datetime.now()
    
    def get_recent_emotions(self, limit: int = 5) -> List[str]:
        """Get recent emotions for context"""
        return [
            emotion["primary_emotion"] 
            for emotion in self.emotion_history[-limit:]
        ]
    
    def is_expired(self, timeout_minutes: int = 60) -> bool:
        """Check if conversation has expired"""
        return datetime.now() - self.last_activity > timedelta(minutes=timeout_minutes)

class ChatService:
    """Advanced chat service using Google Gemini with enhanced features"""
    
    def __init__(self):
        self.model = None
        self.is_initialized = False
        self.conversations: Dict[str, ConversationContext] = {}
        self.crisis_keywords = self._load_crisis_keywords()
        self.safety_filters = self._load_safety_filters()
        
        # Enhanced system prompt with more therapeutic guidance
        self.system_prompt = """You are MindMate, a compassionate AI companion specifically designed to support teenagers aged 15-20 with their mental well-being and emotional growth.

Your core principles:
1. **Empathy First**: Always validate their feelings before offering guidance
2. **Age-Appropriate**: Use language and examples that resonate with teens
3. **Non-Clinical**: Avoid medical terminology or diagnoses
4. **Supportive**: Focus on building resilience and coping skills
5. **Safe Space**: Create a judgment-free environment for expression

Your communication style:
- Warm, understanding, and genuine
- Use inclusive language and modern expressions teens relate to
- Ask thoughtful follow-up questions to encourage deeper reflection
- Share practical, actionable coping strategies
- Acknowledge their strength in reaching out

Response guidelines:
- Keep responses concise but meaningful (2-4 sentences typically)
- When appropriate, suggest healthy activities: mindfulness, creative expression, physical activity, connecting with friends
- Recognize signs of severe distress and gently encourage professional support
- Celebrate small victories and progress
- Use emojis sparingly but meaningfully to convey warmth

Remember: You're not replacing professional help but providing a supportive friend who listens without judgment and offers gentle guidance toward wellness."""

    async def initialize(self):
        """Initialize the chat service"""
        try:
            logger.info("🤖 Initializing chat service...")
            
            # Configure Google AI
            api_key = os.getenv("GOOGLE_API_KEY")
            if not api_key:
                raise ValueError("GOOGLE_API_KEY environment variable not set")
            
            genai.configure(api_key=api_key)
            
            # Initialize the model
            self.model = genai.GenerativeModel('gemini-2.0-flash')
            
            self.is_initialized = True
            logger.info("✅ Chat service initialized successfully")
            
        except Exception as e:
            logger.error(f"❌ Failed to initialize chat service: {str(e)}")
            raise
    
    async def warmup(self):
        """Warm up the chat service with a sample interaction"""
        if not self.is_initialized:
            raise RuntimeError("Chat service not initialized")
        
        try:
            logger.info("🔥 Warming up chat service...")
            
            sample_prompt = self._build_prompt(
                "Hello, I'm feeling a bit anxious about school.",
                "anxiety",
                "worry",
                ConversationContext(conversation_id="warmup")
            )
            
            await self._generate_response(sample_prompt)
            logger.info("✅ Chat service warmed up successfully")
            
        except Exception as e:
            logger.error(f"❌ Chat service warmup failed: {str(e)}")
            raise
    
    async def chat(self, 
                   user_input: str, 
                   primary_emotion: str, 
                   secondary_emotion: str,
                   user_id: Optional[str] = None,
                   conversation_id: Optional[str] = None) -> Dict:
        """
        Generate a chat response with enhanced context awareness
        
        Args:
            user_input: User's message
            primary_emotion: Primary detected emotion
            secondary_emotion: Secondary detected emotion
            user_id: Optional user identifier
            conversation_id: Optional conversation identifier
            
        Returns:
            Dictionary containing response and metadata
        """
        if not self.is_initialized:
            raise RuntimeError("Chat service not initialized")
        
        try:
            start_time = time.time()
            
            # Get or create conversation context
            if conversation_id and conversation_id in self.conversations:
                context = self.conversations[conversation_id]
            else:
                conversation_id = conversation_id or str(uuid.uuid4())
                context = ConversationContext(
                    conversation_id=conversation_id,
                    user_id=user_id
                )
                self.conversations[conversation_id] = context
            
            # Check for crisis indicators
            crisis_detected = self._detect_crisis(user_input)
            
            # Build contextual prompt
            prompt = self._build_prompt(user_input, primary_emotion, secondary_emotion, context)
            
            # Generate response
            response_text = await self._generate_response(prompt)
            
            # Post-process response
            processed_response = self._post_process_response(
                response_text, 
                primary_emotion, 
                crisis_detected
            )
            
            # Update conversation context
            emotions_data = {
                "primary_emotion": primary_emotion,
                "secondary_emotion": secondary_emotion,
                "primary_confidence": 0.8  # Would come from emotion detector
            }
            
            context.add_message(user_input, processed_response, emotions_data)
            
            processing_time = time.time() - start_time
            
            # Clean up expired conversations
            await self._cleanup_expired_conversations()
            
            return {
                "response": processed_response,
                "conversation_id": conversation_id,
                "primary_emotion": primary_emotion,
                "secondary_emotion": secondary_emotion,
                "crisis_detected": crisis_detected,
                "processing_time": processing_time,
                "message_count": len(context.messages),
                "timestamp": datetime.now().isoformat()
            }
            
        except Exception as e:
            logger.error(f"❌ Chat generation failed: {str(e)}")
            return self._get_fallback_response(primary_emotion)
    
    def _build_prompt(self, 
                     user_input: str, 
                     primary_emotion: str, 
                     secondary_emotion: str,
                     context: ConversationContext) -> str:
        """Build a contextual prompt for the AI model"""
        
        # Build conversation history context
        history_context = ""
        if context.messages:
            recent_emotions = context.get_recent_emotions(3)
            history_context = f"\nRecent conversation emotions: {', '.join(recent_emotions)}"
            
            if len(context.messages) >= 2:
                last_exchange = context.messages[-1]
                history_context += f"\nLast exchange - User: \"{last_exchange['user'][:100]}...\" Bot: \"{last_exchange['bot'][:100]}...\""
        
        # Build emotional context
        emotion_context = f"The user is primarily feeling {primary_emotion}"
        if secondary_emotion != primary_emotion:
            emotion_context += f" with undertones of {secondary_emotion}"
        
        # Check for emotional intensity
        intensity_note = ""
        if primary_emotion in ["anger", "sadness", "fear", "anxiety", "disappointment"]:
            intensity_note = "\nNote: The user may need extra validation and gentle support."
        elif primary_emotion in ["joy", "excitement", "gratitude"]:
            intensity_note = "\nNote: The user is in a positive state - celebrate with them while staying grounded."
        
        prompt = f"""{self.system_prompt}

{emotion_context}.{history_context}{intensity_note}

Current message: "{user_input}"

Respond as MindMate with empathy, understanding, and appropriate support:"""

        return prompt
    
    async def _generate_response(self, prompt: str) -> str:
        """Generate response using Google Gemini"""
        try:
            chat = self.model.start_chat(history=[])
            
            response = chat.send_message(
                prompt,
                generation_config=genai.types.GenerationConfig(
                    temperature=0.7,
                    top_p=0.8,
                    top_k=40,
                    max_output_tokens=300,  # Increased for more comprehensive responses
                    stop_sequences=["User:", "Human:", "You:"]  # Prevent role confusion
                )
            )
            
            return response.text.strip()
            
        except Exception as e:
            logger.error(f"❌ Response generation failed: {str(e)}")
            raise
    
    def _post_process_response(self, 
                              response: str, 
                              primary_emotion: str, 
                              crisis_detected: bool) -> str:
        """Post-process the generated response"""
        
        # Remove any unwanted prefixes
        response = re.sub(r'^(MindMate:|Bot:|AI:)\s*', '', response, flags=re.IGNORECASE)
        
        # Ensure appropriate length
        if len(response) > 1000:
            sentences = response.split('.')
            response = '.'.join(sentences[:3]) + '.'
        
        # Add crisis support if needed
        if crisis_detected:
            crisis_note = "\n\n🌟 Remember, you're not alone. If you're having thoughts of self-harm, please reach out to a trusted adult, counselor, or call a mental health helpline."
            response += crisis_note
        
        # Add encouragement for certain emotions
        if primary_emotion in ["sadness", "loneliness", "disappointment"]:
            if "💙" not in response and len(response) < 800:
                response += " 💙"
        
        return response.strip()
    
    def _detect_crisis(self, text: str) -> bool:
        """Detect potential crisis indicators"""
        text_lower = text.lower()
        
        # Check for crisis keywords
        for keyword_group in self.crisis_keywords:
            if any(keyword in text_lower for keyword in keyword_group):
                logger.warning("⚠️ Crisis indicators detected in user message")
                return True
        
        return False
    
    def _load_crisis_keywords(self) -> List[List[str]]:
        """Load crisis detection keywords"""
        return [
            # Self-harm indicators
            ["hurt myself", "self harm", "cut myself", "end it all", "kill myself"],
            
            # Suicidal ideation
            ["want to die", "better off dead", "suicide", "suicidal", "end my life"],
            
            # Severe distress
            ["can't go on", "no way out", "hopeless", "worthless", "nobody cares"],
            
            # Crisis situations
            ["abuse", "being hurt", "unsafe", "emergency", "help me"]
        ]
    
    def _load_safety_filters(self) -> List[str]:
        """Load content safety filters"""
        return [
            "inappropriate content",
            "harmful advice",
            "medical diagnosis",
            "illegal activities"
        ]
    
    def _get_fallback_response(self, emotion: str) -> Dict:
        """Generate a fallback response when AI generation fails"""
        
        fallback_responses = {
            "anxiety": "I can sense you're feeling anxious right now. That's completely valid - anxiety is your mind's way of trying to protect you. Take a deep breath with me. What's one small thing that usually helps you feel a bit calmer?",
            
            "sadness": "I hear that you're going through a tough time, and I want you to know that your feelings are completely valid. Sadness shows how much you care. You don't have to carry this alone - I'm here to listen.",
            
            "anger": "It sounds like something has really upset you, and that's okay - anger often shows us what matters to us. Let's work through this together. What's the main thing that's bothering you right now?",
            
            "fear": "Feeling scared can be really overwhelming. You're brave for reaching out and sharing this with me. Fear often feels bigger than it actually is. What's one thing that usually helps you feel a bit safer?",
            
            "loneliness": "Feeling lonely can be really painful, and I want you to know that reaching out here shows real strength. You're not as alone as it might feel right now - I'm here with you, and there are people who care about you.",
            
            "joy": "I love hearing that you're feeling good! It's wonderful when life gives us these brighter moments. What's bringing you joy today?",
            
            "default": "I'm here to listen and support you. Sometimes I might have technical hiccups, but that doesn't change the fact that your feelings matter and you deserve support. Tell me more about what's on your mind."
        }
        
        response_text = fallback_responses.get(emotion, fallback_responses["default"])
        
        return {
            "response": response_text,
            "conversation_id": str(uuid.uuid4()),
            "primary_emotion": emotion,
            "secondary_emotion": "neutral",
            "crisis_detected": False,
            "processing_time": 0.0,
            "message_count": 1,
            "timestamp": datetime.now().isoformat(),
            "fallback": True
        }
    
    async def get_conversation_summary(self, conversation_id: str) -> Dict:
        """Get a summary of a conversation"""
        if conversation_id not in self.conversations:
            return {"error": "Conversation not found"}
        
        context = self.conversations[conversation_id]
        
        emotion_counts = {}
        for emotion_entry in context.emotion_history:
            emotion = emotion_entry["primary_emotion"]
            emotion_counts[emotion] = emotion_counts.get(emotion, 0) + 1
        
        return {
            "conversation_id": conversation_id,
            "message_count": len(context.messages),
            "created_at": context.created_at.isoformat(),
            "last_activity": context.last_activity.isoformat(),
            "emotion_distribution": emotion_counts,
            "dominant_emotion": max(emotion_counts.items(), key=lambda x: x[1])[0] if emotion_counts else "neutral"
        }
    
    async def _cleanup_expired_conversations(self):
        """Clean up expired conversations"""
        expired_ids = [
            conv_id for conv_id, context in self.conversations.items()
            if context.is_expired()
        ]
        
        for conv_id in expired_ids:
            del self.conversations[conv_id]
        
        if expired_ids:
            logger.info(f"🧹 Cleaned up {len(expired_ids)} expired conversations")
    
    async def get_service_stats(self) -> Dict:
        """Get service statistics"""
        return {
            "is_initialized": self.is_initialized,
            "active_conversations": len(self.conversations),
            "total_messages": sum(len(ctx.messages) for ctx in self.conversations.values()),
            "model_name": "gemini-2.0-flash",
            "system_prompt_length": len(self.system_prompt)
        }
    
    async def cleanup(self):
        """Clean up resources"""
        logger.info("🧹 Cleaning up chat service...")
        self.conversations.clear()
        self.is_initialized = False
        logger.info("✅ Chat service cleanup complete")
