// MindMate API Client for React Frontend Integration
const API_BASE_URL =
  process.env.REACT_APP_API_URL || "http://localhost:8000/api/v1";

export interface ApiRequestOptions extends RequestInit {
  headers?: Record<string, string>;
}

export interface ChatResponse {
  response: string;
  primary_emotion: string;
  secondary_emotion: string;
  confidence_scores: Record<string, number>;
  conversation_id: string;
  timestamp: string;
  crisis_detected: boolean;
  processing_time: number;
  message_count: number;
}

export interface EmotionAnalysisResponse {
  primary_emotion: string;
  secondary_emotion: string;
  primary_confidence: number;
  secondary_confidence: number;
  all_emotions: Record<string, number>;
  top_emotions: Record<string, number>;
  confidence: number;
  emotion_diversity: number;
  processing_time: number;
}

export interface ConversationAnalysisResponse {
  overallMood: string;
  confidence: number;
  distribution: Record<string, number>;
  progression: Array<{
    message_index: number;
    primary_emotion: string;
    confidence: number;
  }>;
  messageCount: number;
  timestamp: string;
}

export interface HealthCheckResponse {
  status: string;
  timestamp: string;
  services: {
    emotion_detector: string;
    chat_service: string;
    database: string;
  };
  version: string;
  uptime: string;
}

class MindMateAPI {
  private baseURL: string = API_BASE_URL;
  private conversationId: string | null = null;
  private wsConnection: WebSocket | null = null;
  private wsReconnectAttempts: number = 0;
  private maxReconnectAttempts: number = 5;

  constructor() {
    this.conversationId =
      localStorage.getItem("mindmate_conversation_id") || null;
  }

  async makeRequest(
    endpoint: string,
    options: ApiRequestOptions = {}
  ): Promise<any> {
    const url = `${this.baseURL}${endpoint}`;
    const config: ApiRequestOptions = {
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
    } catch (error: any) {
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

  async sendMessage(
    message: string,
    userId: string | null = null
  ): Promise<ChatResponse> {
    if (!message || !message.trim()) {
      throw new Error("Message cannot be empty");
    }

    const payload = {
      message: message.trim(),
      user_id: userId || this.getOrCreateUserId(),
      conversation_id: this.conversationId,
      analyze_emotions: true,
      include_metadata: true,
    };

    const response = await this.makeRequest("/chat", {
      method: "POST",
      body: JSON.stringify(payload),
    });

    // Update conversation ID if provided
    if (response.conversationId) {
      this.conversationId = response.conversationId;
      localStorage.setItem("mindmate_conversation_id", response.conversationId);
    }

    return response;
  }

  async analyzeEmotions(text: string): Promise<EmotionAnalysisResponse> {
    if (!text || !text.trim()) {
      throw new Error("Text cannot be empty for emotion analysis");
    }

    const payload = {
      text: text.trim(),
    };

    return await this.makeRequest("/emotions", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  async analyzeConversation(
    messages: string[]
  ): Promise<ConversationAnalysisResponse> {
    if (!messages || messages.length === 0) {
      throw new Error(
        "Messages array cannot be empty for conversation analysis"
      );
    }

    const payload = {
      messages: messages.filter((msg) => msg && msg.trim()),
    };

    return await this.makeRequest("/emotions/conversation", {
      method: "POST",
      body: JSON.stringify(payload),
    });
  }

  async healthCheck(): Promise<HealthCheckResponse> {
    return await this.makeRequest("/health");
  }

  // WebSocket Methods
  connectWebSocket(
    onMessage: (data: any) => void,
    onError: (error: Error) => void,
    onClose: (event: CloseEvent) => void
  ): WebSocket {
    const wsUrl = this.baseURL.replace(/^http/, "ws") + "/chat/ws";

    try {
      this.wsConnection = new WebSocket(wsUrl);
      this.wsReconnectAttempts = 0;

      this.wsConnection.onopen = () => {
        console.log("🔗 MindMate WebSocket connected");

        // Send authentication message
        this.sendWebSocketMessage("__AUTH__", this.getOrCreateUserId());
      };

      this.wsConnection.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);

          // Handle different message types
          if (data.type === "auth_success") {
            console.log("✅ WebSocket authenticated");
            return;
          }

          if (data.type === "chat_response") {
            onMessage(data.data);
          } else if (data.type === "error") {
            onError(new Error(data.message || "WebSocket error"));
          }
        } catch (error) {
          console.error("🚨 Failed to parse WebSocket message:", error);
          onError(error as Error);
        }
      };

      this.wsConnection.onerror = (event) => {
        console.error("🚨 WebSocket error:", event);
        onError(new Error("WebSocket connection error"));
      };

      this.wsConnection.onclose = (event) => {
        console.log("🔌 WebSocket disconnected:", event.code, event.reason);
        this.wsConnection = null;

        // Attempt to reconnect if not a clean close
        if (
          !event.wasClean &&
          this.wsReconnectAttempts < this.maxReconnectAttempts
        ) {
          this.wsReconnectAttempts++;
          console.log(
            `🔄 Attempting to reconnect (${this.wsReconnectAttempts}/${this.maxReconnectAttempts})...`
          );

          setTimeout(() => {
            this.connectWebSocket(onMessage, onError, onClose);
          }, Math.pow(2, this.wsReconnectAttempts) * 1000); // Exponential backoff
        }

        onClose(event);
      };

      return this.wsConnection;
    } catch (error) {
      console.error("🚨 Failed to create WebSocket connection:", error);
      onError(error as Error);
      throw error;
    }
  }

  sendWebSocketMessage(message: string, userId: string | null = null): void {
    if (!this.wsConnection || this.wsConnection.readyState !== WebSocket.OPEN) {
      throw new Error("WebSocket is not connected");
    }

    const payload = {
      type: "chat_message",
      data: {
        message: message.trim(),
        user_id: userId || this.getOrCreateUserId(),
        conversation_id: this.conversationId,
        analyze_emotions: true,
      },
    };

    this.wsConnection.send(JSON.stringify(payload));
  }

  disconnectWebSocket(): void {
    if (this.wsConnection) {
      this.wsConnection.close(1000, "Client disconnecting");
      this.wsConnection = null;
    }
  }

  isWebSocketConnected(): boolean {
    return (
      this.wsConnection !== null &&
      this.wsConnection.readyState === WebSocket.OPEN
    );
  }

  // Utility Methods
  getOrCreateUserId(): string {
    let userId = localStorage.getItem("mindmate_user_id");
    if (!userId) {
      userId =
        "user_" +
        Math.random().toString(36).substring(2, 11) +
        "_" +
        Date.now();
      localStorage.setItem("mindmate_user_id", userId);
    }
    return userId;
  }

  getConversationId(): string | null {
    return this.conversationId;
  }

  clearConversation(): void {
    this.conversationId = null;
    localStorage.removeItem("mindmate_conversation_id");
  }

  clearUserData(): void {
    localStorage.removeItem("mindmate_user_id");
    localStorage.removeItem("mindmate_conversation_id");
    localStorage.removeItem("mindmate_conversation");
    this.conversationId = null;
  }
}

// Create singleton instance
export const mindMateAPI = new MindMateAPI();

// Export individual functions for convenience
export const sendMessage = (message: string, userId?: string | null) =>
  mindMateAPI.sendMessage(message, userId);
export const analyzeEmotions = (text: string) =>
  mindMateAPI.analyzeEmotions(text);
export const analyzeConversation = (messages: string[]) =>
  mindMateAPI.analyzeConversation(messages);
export const connectWebSocket = (
  onMessage: (data: any) => void,
  onError: (error: Error) => void,
  onClose: (event: CloseEvent) => void
) => mindMateAPI.connectWebSocket(onMessage, onError, onClose);

export default mindMateAPI;
