import asyncio
import time
from typing import Dict, Optional
import logging
from collections import defaultdict, deque

logger = logging.getLogger(__name__)

class RateLimiter:
    """
    Rate limiter implementation for API endpoints
    
    Uses token bucket algorithm with sliding window for accurate rate limiting
    """
    
    def __init__(self, 
                 requests_per_minute: int = 60,
                 requests_per_hour: int = 1000,
                 burst_limit: int = 10):
        """
        Initialize rate limiter
        
        Args:
            requests_per_minute: Maximum requests per minute per IP
            requests_per_hour: Maximum requests per hour per IP
            burst_limit: Maximum burst requests allowed
        """
        self.requests_per_minute = requests_per_minute
        self.requests_per_hour = requests_per_hour
        self.burst_limit = burst_limit
        
        # Track requests by IP address
        self.minute_buckets: Dict[str, deque] = defaultdict(deque)
        self.hour_buckets: Dict[str, deque] = defaultdict(deque)
        self.burst_buckets: Dict[str, deque] = defaultdict(deque)
        
        # Track last cleanup time
        self.last_cleanup = time.time()
        self.cleanup_interval = 300  # Clean up every 5 minutes
        
    async def is_allowed(self, client_ip: str) -> bool:
        """
        Check if request is allowed for the given client IP
        
        Args:
            client_ip: Client IP address
            
        Returns:
            True if request is allowed, False otherwise
        """
        current_time = time.time()
        
        # Periodic cleanup of old entries
        if current_time - self.last_cleanup > self.cleanup_interval:
            await self._cleanup_old_entries()
            self.last_cleanup = current_time
        
        # Check burst limit (last 10 seconds)
        if not self._check_burst_limit(client_ip, current_time):
            logger.warning(f"🚫 Burst limit exceeded for IP: {client_ip}")
            return False
        
        # Check minute limit
        if not self._check_minute_limit(client_ip, current_time):
            logger.warning(f"🚫 Minute limit exceeded for IP: {client_ip}")
            return False
        
        # Check hour limit
        if not self._check_hour_limit(client_ip, current_time):
            logger.warning(f"🚫 Hour limit exceeded for IP: {client_ip}")
            return False
        
        # Record the request
        self._record_request(client_ip, current_time)
        
        return True
    
    def _check_burst_limit(self, client_ip: str, current_time: float) -> bool:
        """Check burst limit (requests in last 10 seconds)"""
        burst_window = 10  # 10 seconds
        cutoff_time = current_time - burst_window
        
        # Remove old entries
        burst_bucket = self.burst_buckets[client_ip]
        while burst_bucket and burst_bucket[0] < cutoff_time:
            burst_bucket.popleft()
        
        # Check if under limit
        return len(burst_bucket) < self.burst_limit
    
    def _check_minute_limit(self, client_ip: str, current_time: float) -> bool:
        """Check minute limit"""
        minute_window = 60  # 60 seconds
        cutoff_time = current_time - minute_window
        
        # Remove old entries
        minute_bucket = self.minute_buckets[client_ip]
        while minute_bucket and minute_bucket[0] < cutoff_time:
            minute_bucket.popleft()
        
        # Check if under limit
        return len(minute_bucket) < self.requests_per_minute
    
    def _check_hour_limit(self, client_ip: str, current_time: float) -> bool:
        """Check hour limit"""
        hour_window = 3600  # 3600 seconds (1 hour)
        cutoff_time = current_time - hour_window
        
        # Remove old entries
        hour_bucket = self.hour_buckets[client_ip]
        while hour_bucket and hour_bucket[0] < cutoff_time:
            hour_bucket.popleft()
        
        # Check if under limit
        return len(hour_bucket) < self.requests_per_hour
    
    def _record_request(self, client_ip: str, current_time: float):
        """Record a request for the given client IP"""
        self.burst_buckets[client_ip].append(current_time)
        self.minute_buckets[client_ip].append(current_time)
        self.hour_buckets[client_ip].append(current_time)
    
    async def _cleanup_old_entries(self):
        """Clean up old entries to prevent memory leaks"""
        current_time = time.time()
        
        # Clean up burst buckets (older than 1 minute)
        burst_cutoff = current_time - 60
        for ip in list(self.burst_buckets.keys()):
            bucket = self.burst_buckets[ip]
            while bucket and bucket[0] < burst_cutoff:
                bucket.popleft()
            if not bucket:
                del self.burst_buckets[ip]
        
        # Clean up minute buckets (older than 5 minutes)
        minute_cutoff = current_time - 300
        for ip in list(self.minute_buckets.keys()):
            bucket = self.minute_buckets[ip]
            while bucket and bucket[0] < minute_cutoff:
                bucket.popleft()
            if not bucket:
                del self.minute_buckets[ip]
        
        # Clean up hour buckets (older than 2 hours)
        hour_cutoff = current_time - 7200
        for ip in list(self.hour_buckets.keys()):
            bucket = self.hour_buckets[ip]
            while bucket and bucket[0] < hour_cutoff:
                bucket.popleft()
            if not bucket:
                del self.hour_buckets[ip]
        
        logger.debug("🧹 Rate limiter cleanup completed")
    
    def get_rate_limit_status(self, client_ip: str) -> Dict:
        """
        Get current rate limit status for a client IP
        
        Args:
            client_ip: Client IP address
            
        Returns:
            Dictionary with current usage and limits
        """
        current_time = time.time()
        
        # Count current usage
        burst_count = len([
            req for req in self.burst_buckets.get(client_ip, [])
            if req > current_time - 10
        ])
        
        minute_count = len([
            req for req in self.minute_buckets.get(client_ip, [])
            if req > current_time - 60
        ])
        
        hour_count = len([
            req for req in self.hour_buckets.get(client_ip, [])
            if req > current_time - 3600
        ])
        
        return {
            "burst": {
                "current": burst_count,
                "limit": self.burst_limit,
                "remaining": max(0, self.burst_limit - burst_count),
                "window_seconds": 10
            },
            "minute": {
                "current": minute_count,
                "limit": self.requests_per_minute,
                "remaining": max(0, self.requests_per_minute - minute_count),
                "window_seconds": 60
            },
            "hour": {
                "current": hour_count,
                "limit": self.requests_per_hour,
                "remaining": max(0, self.requests_per_hour - hour_count),
                "window_seconds": 3600
            }
        }
    
    def get_stats(self) -> Dict:
        """Get overall rate limiter statistics"""
        return {
            "total_tracked_ips": len(set(
                list(self.burst_buckets.keys()) +
                list(self.minute_buckets.keys()) +
                list(self.hour_buckets.keys())
            )),
            "burst_buckets": len(self.burst_buckets),
            "minute_buckets": len(self.minute_buckets),
            "hour_buckets": len(self.hour_buckets),
            "last_cleanup": self.last_cleanup,
            "limits": {
                "burst": self.burst_limit,
                "minute": self.requests_per_minute,
                "hour": self.requests_per_hour
            }
        }
    
    async def reset_client(self, client_ip: str):
        """Reset rate limits for a specific client (admin function)"""
        if client_ip in self.burst_buckets:
            del self.burst_buckets[client_ip]
        if client_ip in self.minute_buckets:
            del self.minute_buckets[client_ip]
        if client_ip in self.hour_buckets:
            del self.hour_buckets[client_ip]
        
        logger.info(f"🔄 Rate limits reset for IP: {client_ip}")

class ConversationRateLimiter:
    """
    Specialized rate limiter for conversation endpoints
    
    Implements more lenient limits for chat interactions while preventing abuse
    """
    
    def __init__(self, 
                 messages_per_minute: int = 30,
                 messages_per_hour: int = 200,
                 max_message_length: int = 2000):
        """
        Initialize conversation rate limiter
        
        Args:
            messages_per_minute: Max messages per minute per user
            messages_per_hour: Max messages per hour per user
            max_message_length: Maximum message length
        """
        self.messages_per_minute = messages_per_minute
        self.messages_per_hour = messages_per_hour
        self.max_message_length = max_message_length
        
        # Track conversation-specific metrics
        self.message_buckets: Dict[str, deque] = defaultdict(deque)
        self.user_conversations: Dict[str, set] = defaultdict(set)
        
    async def is_message_allowed(self, 
                                user_id: str, 
                                message: str,
                                conversation_id: str) -> tuple:
        """
        Check if a chat message is allowed
        
        Args:
            user_id: User identifier
            message: Message content
            conversation_id: Conversation identifier
            
        Returns:
            Tuple of (is_allowed, error_reason)
        """
        current_time = time.time()
        
        # Check message length
        if len(message) > self.max_message_length:
            return False, f"Message too long (max {self.max_message_length} characters)"
        
        # Check for empty messages
        if not message.strip():
            return False, "Empty message not allowed"
        
        # Check minute limit
        minute_cutoff = current_time - 60
        message_bucket = self.message_buckets[user_id]
        
        # Clean old entries
        while message_bucket and message_bucket[0] < minute_cutoff:
            message_bucket.popleft()
        
        if len(message_bucket) >= self.messages_per_minute:
            return False, "Too many messages per minute"
        
        # Check hour limit
        hour_cutoff = current_time - 3600
        hour_messages = sum(1 for timestamp in message_bucket if timestamp > hour_cutoff)
        
        if hour_messages >= self.messages_per_hour:
            return False, "Too many messages per hour"
        
        # Record the message
        message_bucket.append(current_time)
        self.user_conversations[user_id].add(conversation_id)
        
        return True, None
    
    def get_user_stats(self, user_id: str) -> Dict:
        """Get conversation statistics for a user"""
        current_time = time.time()
        message_bucket = self.message_buckets.get(user_id, deque())
        
        minute_count = sum(1 for timestamp in message_bucket if timestamp > current_time - 60)
        hour_count = sum(1 for timestamp in message_bucket if timestamp > current_time - 3600)
        
        return {
            "messages_last_minute": minute_count,
            "messages_last_hour": hour_count,
            "active_conversations": len(self.user_conversations.get(user_id, set())),
            "limits": {
                "minute": self.messages_per_minute,
                "hour": self.messages_per_hour,
                "message_length": self.max_message_length
            }
        }
