import { useState, useEffect, useCallback, useRef } from "react";
import { mindMateAPI } from "../utils/api";

// TypeScript-style interfaces for better type safety
export interface ConversationMessage {
  id: number;
  type: "user" | "bot";
  message: string;
  timestamp: Date;
  emotion?: string;
  emotions?: {
    primary: string,
    secondary: string,
    confidence: Record<string, number>,
  };
  crisisDetected?: boolean;
}

export interface CurrentEmotion {
  primary: string;
  secondary: string;
  confidence: Record<string, number>;
  diversity?: number;
  timestamp: Date;
}

export interface ConversationMood {
  overallMood: string;
  confidence: number;
  distribution: Record<string, number>;
  progression: Array<{
    message_index: number,
    primary_emotion: string,
    confidence: number,
  }>;
  messageCount: number;
}

export const useMindMate = (options = {}) => {
  const {
    enableWebSocket = false,
    enableEmotionAnalysis = true,
    maxConversationLength = 50,
  } = options;

  // State management
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [conversation, setConversation] = useState([]);
  const [currentEmotion, setCurrentEmotion] = useState(null);
  const [conversationMood, setConversationMood] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState("disconnected");

  // Refs for WebSocket and cleanup
  const wsRef = useRef(null);
  const emotionTimeoutRef = useRef(null);

  // Initialize conversation from localStorage
  useEffect(() => {
    const savedConversation = localStorage.getItem("mindmate_conversation");
    if (savedConversation) {
      try {
        const parsed = JSON.parse(savedConversation);
        setConversation(parsed.slice(-maxConversationLength));
      } catch (error) {
        console.warn("Failed to load saved conversation:", error);
        localStorage.removeItem("mindmate_conversation");
      }
    }
  }, [maxConversationLength]);

  // Save conversation to localStorage
  useEffect(() => {
    if (conversation.length > 0) {
      localStorage.setItem(
        "mindmate_conversation",
        JSON.stringify(conversation)
      );
    }
  }, [conversation]);

  // WebSocket message handler
  const handleWebSocketMessage = useCallback(
    (data) => {
      setIsLoading(false);
      setError(null);

      // Add bot response to conversation
      const botMessage = {
        id: Date.now() + 1,
        type: "bot",
        message: data.response,
        emotion: data.emotions.primary,
        emotions: data.emotions,
        timestamp: new Date(data.timestamp),
        crisisDetected: data.crisisDetected,
      };

      setConversation((prev) => {
        const updated = [...prev, botMessage];
        return updated.slice(-maxConversationLength);
      });

      // Update current emotion
      if (enableEmotionAnalysis && data.emotions) {
        setCurrentEmotion({
          primary: data.emotions.primary,
          secondary: data.emotions.secondary,
          confidence: data.emotions.confidence,
          timestamp: new Date(),
        });
      }
    },
    [enableEmotionAnalysis, maxConversationLength]
  );

  // WebSocket error handler
  const handleWebSocketError = useCallback((error) => {
    console.error("WebSocket error:", error);
    setError(`Connection issue: ${error.message}`);
    setIsConnected(false);
    setConnectionStatus("error");
  }, []);

  // WebSocket close handler
  const handleWebSocketClose = useCallback((event) => {
    setIsConnected(false);
    setConnectionStatus(event.wasClean ? "disconnected" : "reconnecting");
  }, []);

  // Connect WebSocket
  const connectWebSocket = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.close();
    }

    setConnectionStatus("connecting");

    try {
      wsRef.current = mindMateAPI.connectWebSocket(
        handleWebSocketMessage,
        handleWebSocketError,
        handleWebSocketClose
      );

      if (wsRef.current) {
        wsRef.current.addEventListener("open", () => {
          setIsConnected(true);
          setConnectionStatus("connected");
          setError(null);
        });
      }
    } catch (error) {
      handleWebSocketError(error);
    }
  }, [handleWebSocketMessage, handleWebSocketError, handleWebSocketClose]);

  // Disconnect WebSocket
  const disconnectWebSocket = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.close(1000, "User disconnected");
      wsRef.current = null;
    }
    setIsConnected(false);
    setConnectionStatus("disconnected");
  }, []);

  // Send message (with fallback to REST if WebSocket fails)
  const sendMessage = useCallback(
    async (message, userId = null) => {
      if (!message || !message.trim()) {
        setError("Please enter a message to send.");
        return;
      }

      setIsLoading(true);
      setError(null);

      // Add user message to conversation immediately
      const userMessage = {
        id: Date.now(),
        type: "user",
        message: message.trim(),
        timestamp: new Date(),
      };

      setConversation((prev) => {
        const updated = [...prev, userMessage];
        return updated.slice(-maxConversationLength);
      });

      try {
        // Try WebSocket first if enabled and connected
        if (enableWebSocket && isConnected && wsRef.current) {
          try {
            mindMateAPI.sendWebSocketMessage(message, userId);
            return; // WebSocket will handle the response
          } catch (wsError) {
            console.warn(
              "WebSocket send failed, falling back to REST:",
              wsError
            );
          }
        }

        // Fallback to REST API
        const response = await mindMateAPI.sendMessage(message, userId);

        // Add bot response to conversation
        const botMessage = {
          id: Date.now() + 1,
          type: "bot",
          message: response.response,
          emotion: response.emotions.primary,
          emotions: response.emotions,
          timestamp: new Date(response.timestamp),
          crisisDetected: response.crisisDetected,
        };

        setConversation((prev) => {
          const updated = [...prev, botMessage];
          return updated.slice(-maxConversationLength);
        });

        // Update current emotion
        if (enableEmotionAnalysis && response.emotions) {
          setCurrentEmotion({
            primary: response.emotions.primary,
            secondary: response.emotions.secondary,
            confidence: response.emotions.confidence,
            timestamp: new Date(),
          });

          // Clear emotion after 10 seconds
          if (emotionTimeoutRef.current) {
            clearTimeout(emotionTimeoutRef.current);
          }
          emotionTimeoutRef.current = setTimeout(() => {
            setCurrentEmotion(null);
          }, 10000);
        }

        return response;
      } catch (err) {
        setError(err.message || "Failed to send message. Please try again.");
        console.error("Send message error:", err);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    [enableWebSocket, isConnected, enableEmotionAnalysis, maxConversationLength]
  );

  // Analyze emotions in text
  const analyzeText = useCallback(
    async (text) => {
      if (!enableEmotionAnalysis) {
        return null;
      }

      try {
        const response = await mindMateAPI.analyzeEmotions(text);

        setCurrentEmotion({
          primary: response.primary,
          secondary: response.secondary,
          confidence: response.confidence,
          diversity: response.diversity,
          timestamp: new Date(),
        });

        return response;
      } catch (err) {
        console.warn("Emotion analysis failed:", err);
        return null;
      }
    },
    [enableEmotionAnalysis]
  );

  // Analyze conversation mood
  const analyzeConversationMood = useCallback(async () => {
    const userMessages = conversation
      .filter((msg) => msg.type === "user")
      .map((msg) => msg.message);

    if (userMessages.length === 0) {
      return null;
    }

    try {
      const analysis = await mindMateAPI.analyzeConversation(userMessages);
      setConversationMood(analysis);
      return analysis;
    } catch (err) {
      console.warn("Conversation analysis failed:", err);
      return null;
    }
  }, [conversation]);

  // Clear conversation
  const clearConversation = useCallback(() => {
    setConversation([]);
    setCurrentEmotion(null);
    setConversationMood(null);
    setError(null);
    mindMateAPI.clearConversation();
    localStorage.removeItem("mindmate_conversation");
  }, []);

  // Check API health
  const checkHealth = useCallback(async () => {
    try {
      const health = await mindMateAPI.healthCheck();
      return health.status === "healthy";
    } catch (err) {
      return false;
    }
  }, []);

  // Initialize WebSocket if enabled
  useEffect(() => {
    if (enableWebSocket) {
      connectWebSocket();
    }

    return () => {
      if (wsRef.current) {
        wsRef.current.close();
      }
      if (emotionTimeoutRef.current) {
        clearTimeout(emotionTimeoutRef.current);
      }
    };
  }, [enableWebSocket, connectWebSocket]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (emotionTimeoutRef.current) {
        clearTimeout(emotionTimeoutRef.current);
      }
    };
  }, []);

  return {
    // State
    conversation,
    currentEmotion,
    conversationMood,
    isLoading,
    error,
    isConnected,
    connectionStatus,

    // Actions
    sendMessage,
    analyzeText,
    analyzeConversationMood,
    clearConversation,
    checkHealth,

    // WebSocket controls
    connectWebSocket,
    disconnectWebSocket,

    // Utilities
    conversationId: mindMateAPI.getConversationId(),
    messageCount: conversation.length,
    lastActivity:
      conversation.length > 0
        ? conversation[conversation.length - 1].timestamp
        : null,
  };
};

// Hook for emotion-only analysis (lighter weight)
export const useEmotionAnalysis = () => {
  const [currentEmotion, setCurrentEmotion] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const analyzeText = useCallback(async (text) => {
    if (!text || !text.trim()) {
      setCurrentEmotion(null);
      return null;
    }

    setIsAnalyzing(true);

    try {
      const response = await mindMateAPI.analyzeEmotions(text);

      const emotion = {
        primary: response.primary,
        secondary: response.secondary,
        confidence: response.confidence,
        diversity: response.diversity,
        timestamp: new Date(),
      };

      setCurrentEmotion(emotion);
      return emotion;
    } catch (error) {
      console.warn("Emotion analysis failed:", error);
      return null;
    } finally {
      setIsAnalyzing(false);
    }
  }, []);

  const clearEmotion = useCallback(() => {
    setCurrentEmotion(null);
  }, []);

  return {
    currentEmotion,
    isAnalyzing,
    analyzeText,
    clearEmotion,
  };
};

export default useMindMate;
