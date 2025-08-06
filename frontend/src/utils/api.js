// MindMate API Client for React Frontend Integration
const API_BASE_URL =
  process.env.REACT_APP_API_URL || "http://localhost:8000/api/v1";

class MindMateAPI {
  constructor() {
    this.baseURL = API_BASE_URL;
    this.conversationId =
      localStorage.getItem("mindmate_conversation_id") || null;
    this.wsConnection = null;
    this.wsReconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
  }

  async makeRequest(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const config = {
      headers: {
        "Content-Type": "application/json",
        "X-Conversation-ID": this.conversationId || "",
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);

      // Update conversation ID from response headers
      const newConversationId = response.headers.get("X-Conversation-ID");
      if (newConversationId && newConversationId !== this.conversationId) {
        this.conversationId = newConversationId;
        localStorage.setItem("mindmate_conversation_id", newConversationId);
      }

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.detail || `HTTP ${response.status}: ${response.statusText}`
        );
      }

      return await response.json();
    } catch (error) {
      console.error("🚨 MindMate API Request failed:", error);

      // Handle specific error types for better UX
      if (error.message.includes("429")) {
        throw new Error(
          "You're sending messages too quickly. Please wait a moment before trying again. 🌱"
        );
      } else if (error.message.includes("503")) {
        throw new Error(
          "MindMate is taking a short break. Please try again in a few moments. 🔄"
        );
      } else if (
        error.name === "TypeError" &&
        error.message.includes("fetch")
      ) {
        throw new Error(
          "Unable to connect to MindMate. Please check your internet connection. 🌐"
        );
      }

      throw error;
    }
  }

  // Send a chat message with emotion detection
  async sendMessage(message, userId = null) {
    if (!message || !message.trim()) {
      throw new Error("Please enter a message to share with MindMate. 💭");
    }

    if (message.length > 2000) {
      throw new Error(
        "Your message is a bit too long. Please try to keep it under 2000 characters. ✂️"
      );
    }

    const response = await this.makeRequest("/chat", {
      method: "POST",
      body: JSON.stringify({
        message: message.trim(),
        user_id: userId,
        conversation_id: this.conversationId,
      }),
    });

    // Store conversation ID for future messages
    if (
      response.conversation_id &&
      response.conversation_id !== this.conversationId
    ) {
      this.conversationId = response.conversation_id;
      localStorage.setItem(
        "mindmate_conversation_id",
        response.conversation_id
      );
    }

    return {
      response: response.response,
      emotions: {
        primary: response.primary_emotion,
        secondary: response.secondary_emotion,
        confidence: response.confidence_scores,
        all: response.confidence_scores,
      },
      conversationId: response.conversation_id,
      crisisDetected: response.crisis_detected,
      processingTime: response.processing_time,
      messageCount: response.message_count,
      timestamp: response.timestamp,
    };
  }

  // Analyze emotions in text without generating a chat response
  async analyzeEmotions(text) {
    if (!text || !text.trim()) {
      return {
        primary: "neutral",
        secondary: "neutral",
        confidence: { neutral: 1.0 },
        all: { neutral: 1.0 },
      };
    }

    const response = await this.makeRequest("/emotions", {
      method: "POST",
      body: JSON.stringify({ text: text.trim() }),
    });

    return {
      primary: response.primary_emotion,
      secondary: response.secondary_emotion,
      primaryConfidence: response.primary_confidence,
      secondaryConfidence: response.secondary_confidence,
      confidence: response.top_emotions,
      all: response.all_emotions,
      diversity: response.emotion_diversity,
      processingTime: response.processing_time,
    };
  }

  // Analyze conversation mood for multiple messages
  async analyzeConversation(messages) {
    if (!messages || messages.length === 0) {
      return {
        overallMood: "neutral",
        confidence: 0.0,
        progression: [],
      };
    }

    const cleanMessages = messages
      .filter((msg) => msg && typeof msg === "string" && msg.trim())
      .map((msg) => msg.trim());

    if (cleanMessages.length === 0) {
      return {
        overallMood: "neutral",
        confidence: 0.0,
        progression: [],
      };
    }

    const response = await this.makeRequest("/analyze-conversation", {
      method: "POST",
      body: JSON.stringify({ messages: cleanMessages }),
    });

    return {
      overallMood: response.overall_mood,
      confidence: response.overall_confidence,
      distribution: response.emotion_distribution,
      progression: response.mood_progression,
      messageCount: response.message_count,
    };
  }

  // Get conversation summary
  async getConversationSummary(conversationId = null) {
    const id = conversationId || this.conversationId;
    if (!id) {
      return null;
    }

    try {
      return await this.makeRequest(`/conversation/${id}`);
    } catch (error) {
      console.warn("Could not fetch conversation summary:", error.message);
      return null;
    }
  }

  // Health check
  async healthCheck() {
    try {
      return await this.makeRequest("/health");
    } catch (error) {
      return { status: "unhealthy", error: error.message };
    }
  }

  // WebSocket connection for real-time chat
  connectWebSocket(onMessage, onError = null, onClose = null) {
    const wsUrl = this.baseURL.replace("http", "ws") + "/ws/chat";

    try {
      this.wsConnection = new WebSocket(wsUrl);

      this.wsConnection.onopen = () => {
        console.log("🔌 WebSocket connected to MindMate");
        this.wsReconnectAttempts = 0;
      };

      this.wsConnection.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);

          if (data.error) {
            console.error("WebSocket error:", data.error);
            if (onError) {
              onError(new Error(data.error));
            }
            return;
          }

          // Format the response for consistency with REST API
          const formattedData = {
            response: data.response,
            emotions: {
              primary: data.primary_emotion,
              secondary: data.secondary_emotion,
              confidence: data.confidence_scores || {},
            },
            conversationId: data.conversation_id,
            crisisDetected: data.crisis_detected || false,
            timestamp: data.timestamp,
          };

          // Update conversation ID
          if (
            data.conversation_id &&
            data.conversation_id !== this.conversationId
          ) {
            this.conversationId = data.conversation_id;
            localStorage.setItem(
              "mindmate_conversation_id",
              data.conversation_id
            );
          }

          onMessage(formattedData);
        } catch (error) {
          console.error("Failed to parse WebSocket message:", error);
          if (onError) {
            onError(error);
          }
        }
      };

      this.wsConnection.onerror = (error) => {
        console.error("WebSocket error:", error);
        if (onError) {
          onError(error);
        }
      };

      this.wsConnection.onclose = (event) => {
        console.log("🔌 WebSocket disconnected");

        if (onClose) {
          onClose(event);
        }

        // Auto-reconnect logic
        if (
          !event.wasClean &&
          this.wsReconnectAttempts < this.maxReconnectAttempts
        ) {
          setTimeout(() => {
            console.log(
              `🔄 Attempting to reconnect WebSocket (${
                this.wsReconnectAttempts + 1
              }/${this.maxReconnectAttempts})`
            );
            this.wsReconnectAttempts++;
            this.connectWebSocket(onMessage, onError, onClose);
          }, 1000 * Math.pow(2, this.wsReconnectAttempts)); // Exponential backoff
        }
      };

      return this.wsConnection;
    } catch (error) {
      console.error("Failed to create WebSocket connection:", error);
      if (onError) {
        onError(error);
      }
      return null;
    }
  }

  // Send message via WebSocket
  sendWebSocketMessage(message, userId = null) {
    if (!this.wsConnection || this.wsConnection.readyState !== WebSocket.OPEN) {
      throw new Error(
        "WebSocket is not connected. Please try using the regular chat instead."
      );
    }

    if (!message || !message.trim()) {
      throw new Error("Please enter a message to send.");
    }

    this.wsConnection.send(
      JSON.stringify({
        message: message.trim(),
        user_id: userId,
        conversation_id: this.conversationId,
      })
    );
  }

  // Close WebSocket connection
  disconnectWebSocket() {
    if (this.wsConnection) {
      this.wsConnection.close(1000, "User disconnected");
      this.wsConnection = null;
    }
  }

  // Clear conversation and start fresh
  clearConversation() {
    this.conversationId = null;
    localStorage.removeItem("mindmate_conversation_id");
    console.log("🧹 Conversation cleared");
  }

  // Get current conversation ID
  getConversationId() {
    return this.conversationId;
  }

  // Check if WebSocket is connected
  isWebSocketConnected() {
    return this.wsConnection && this.wsConnection.readyState === WebSocket.OPEN;
  }

  // Get service information
  async getServiceInfo() {
    try {
      return await this.makeRequest("/service-info");
    } catch (error) {
      console.warn("Could not fetch service info:", error.message);
      return null;
    }
  }
}

// Create singleton instance
export const mindMateAPI = new MindMateAPI();

// Export individual functions for convenience
export const sendMessage = (message, userId) =>
  mindMateAPI.sendMessage(message, userId);
export const analyzeEmotions = (text) => mindMateAPI.analyzeEmotions(text);
export const analyzeConversation = (messages) =>
  mindMateAPI.analyzeConversation(messages);
export const connectWebSocket = (onMessage, onError, onClose) =>
  mindMateAPI.connectWebSocket(onMessage, onError, onClose);

export default mindMateAPI;
