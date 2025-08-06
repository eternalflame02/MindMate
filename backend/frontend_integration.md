# Frontend API Integration Functions for MindMate React App

## Installation

Add these to your React project's `src/utils/api.js`:

```javascript
// src/utils/api.js
const API_BASE_URL =
  process.env.REACT_APP_API_URL || "http://localhost:8000/api/v1";

class MindMateAPI {
  constructor() {
    this.baseURL = API_BASE_URL;
    this.conversationId =
      localStorage.getItem("mindmate_conversation_id") || null;
  }

  async makeRequest(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const config = {
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || `HTTP ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error("API Request failed:", error);
      throw error;
    }
  }

  // Send a chat message
  async sendMessage(message, userId = null) {
    const response = await this.makeRequest("/chat", {
      method: "POST",
      body: JSON.stringify({
        message,
        user_id: userId,
        conversation_id: this.conversationId,
      }),
    });

    // Store conversation ID for future messages
    if (response.conversation_id) {
      this.conversationId = response.conversation_id;
      localStorage.setItem(
        "mindmate_conversation_id",
        response.conversation_id
      );
    }

    return response;
  }

  // Analyze emotions in text
  async analyzeEmotions(text) {
    return await this.makeRequest("/emotions", {
      method: "POST",
      body: JSON.stringify({ text }),
    });
  }

  // Analyze conversation mood
  async analyzeConversation(messages) {
    return await this.makeRequest("/analyze-conversation", {
      method: "POST",
      body: JSON.stringify({ messages }),
    });
  }

  // Get conversation summary
  async getConversationSummary(conversationId = null) {
    const id = conversationId || this.conversationId;
    if (!id) return null;

    return await this.makeRequest(`/conversation/${id}`);
  }

  // Health check
  async healthCheck() {
    return await this.makeRequest("/health");
  }

  // WebSocket connection for real-time chat
  connectWebSocket(onMessage, onError = null) {
    const wsUrl = this.baseURL.replace("http", "ws") + "/ws/chat";
    const ws = new WebSocket(wsUrl);

    ws.onopen = () => {
      console.log("🔌 WebSocket connected to MindMate");
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        onMessage(data);
      } catch (error) {
        console.error("Failed to parse WebSocket message:", error);
      }
    };

    ws.onerror = (error) => {
      console.error("WebSocket error:", error);
      if (onError) onError(error);
    };

    ws.onclose = () => {
      console.log("🔌 WebSocket disconnected");
    };

    return ws;
  }

  // Send message via WebSocket
  sendWebSocketMessage(ws, message, userId = null) {
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(
        JSON.stringify({
          message,
          user_id: userId,
          conversation_id: this.conversationId,
        })
      );
    }
  }

  // Clear conversation
  clearConversation() {
    this.conversationId = null;
    localStorage.removeItem("mindmate_conversation_id");
  }
}

// Export singleton instance
export const mindMateAPI = new MindMateAPI();
export default mindMateAPI;
```

## React Hook Usage

```javascript
// src/hooks/useMindMate.js
import { useState, useEffect, useCallback } from "react";
import { mindMateAPI } from "../utils/api";

export const useMindMate = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [conversation, setConversation] = useState([]);
  const [currentEmotion, setCurrentEmotion] = useState(null);

  const sendMessage = useCallback(async (message) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await mindMateAPI.sendMessage(message);

      // Add to conversation history
      setConversation((prev) => [
        ...prev,
        {
          id: Date.now(),
          type: "user",
          message: message,
          timestamp: new Date(),
        },
        {
          id: Date.now() + 1,
          type: "bot",
          message: response.response,
          emotion: response.primary_emotion,
          timestamp: new Date(),
        },
      ]);

      // Update current emotion
      setCurrentEmotion({
        primary: response.primary_emotion,
        secondary: response.secondary_emotion,
        confidence: response.confidence_scores,
      });

      return response;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const analyzeText = useCallback(async (text) => {
    try {
      const response = await mindMateAPI.analyzeEmotions(text);
      setCurrentEmotion({
        primary: response.primary_emotion,
        secondary: response.secondary_emotion,
        confidence: response.all_emotions,
      });
      return response;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  }, []);

  const clearConversation = useCallback(() => {
    setConversation([]);
    setCurrentEmotion(null);
    mindMateAPI.clearConversation();
  }, []);

  return {
    sendMessage,
    analyzeText,
    clearConversation,
    conversation,
    currentEmotion,
    isLoading,
    error,
  };
};
```

## Component Integration Example

```javascript
// src/components/ChatInterface/ChatInterface.jsx
import React, { useState } from "react";
import { useMindMate } from "../../hooks/useMindMate";

const ChatInterface = () => {
  const [inputMessage, setInputMessage] = useState("");
  const { sendMessage, conversation, currentEmotion, isLoading, error } =
    useMindMate();

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputMessage.trim() || isLoading) return;

    try {
      await sendMessage(inputMessage);
      setInputMessage("");
    } catch (err) {
      console.error("Failed to send message:", err);
    }
  };

  return (
    <div className="chat-interface">
      {/* Chat Messages */}
      <div className="chat-messages">
        {conversation.map((msg) => (
          <div key={msg.id} className={`message ${msg.type}`}>
            <div className="message-content">{msg.message}</div>
            {msg.emotion && (
              <div className="emotion-indicator">Detected: {msg.emotion}</div>
            )}
          </div>
        ))}
      </div>

      {/* Current Emotion Display */}
      {currentEmotion && (
        <div className="emotion-display">
          <span className="primary-emotion">{currentEmotion.primary}</span>
          {currentEmotion.secondary !== currentEmotion.primary && (
            <span className="secondary-emotion">
              {currentEmotion.secondary}
            </span>
          )}
        </div>
      )}

      {/* Input Form */}
      <form onSubmit={handleSendMessage} className="chat-input-form">
        <input
          type="text"
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          placeholder="Share what's on your mind..."
          disabled={isLoading}
          maxLength={2000}
        />
        <button type="submit" disabled={isLoading || !inputMessage.trim()}>
          {isLoading ? "Sending..." : "Send"}
        </button>
      </form>

      {/* Error Display */}
      {error && <div className="error-message">{error}</div>}
    </div>
  );
};

export default ChatInterface;
```

## Environment Variables

Add to your React `.env` file:

```env
REACT_APP_API_URL=http://localhost:8000/api/v1
REACT_APP_WS_URL=ws://localhost:8000/api/v1
```

## Error Handling

```javascript
// src/utils/errorHandler.js
export const handleAPIError = (error) => {
  if (error.message.includes("429")) {
    return "Too many requests. Please wait a moment before trying again.";
  }

  if (error.message.includes("503")) {
    return "MindMate is temporarily unavailable. Please try again in a few moments.";
  }

  if (error.message.includes("network")) {
    return "Network connection issue. Please check your internet connection.";
  }

  return "Something went wrong. Please try again.";
};
```

This integration provides:

1. ✅ Complete API client for all backend endpoints
2. ✅ React hooks for easy state management
3. ✅ WebSocket support for real-time chat
4. ✅ Error handling and loading states
5. ✅ Conversation persistence
6. ✅ Emotion detection integration
7. ✅ Rate limiting awareness
8. ✅ Component-ready examples
