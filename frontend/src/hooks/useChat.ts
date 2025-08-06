import { useState, useEffect, useCallback } from "react";
import { mindMateAPI } from "../utils/api";

export interface Message {
  id: string;
  text: string;
  sender: "user" | "bot";
  timestamp: Date;
  emotion?: string;
  emotions?: {
    primary: string;
    secondary: string;
    confidence: Record<string, number>;
  };
  crisisDetected?: boolean;
}

// Utility function to generate unique IDs
const generateId = (): string => {
  return Date.now().toString(36) + Math.random().toString(36).substring(2);
};

export const useChat = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: generateId(),
      text: "Hello! I'm MindMate, your mental wellness companion. How are you feeling today?",
      sender: "bot",
      timestamp: new Date(),
    },
  ]);

  const [isLoading, setIsLoading] = useState(false);
  const [currentEmotion, setCurrentEmotion] = useState<string | null>(null);

  // Debounced emotion analysis to avoid too many API calls
  const debouncedEmotionAnalysis = useCallback((text: string) => {
    const timeoutId = setTimeout(async () => {
      try {
        const analysis = await mindMateAPI.analyzeEmotions(text);
        setCurrentEmotion(analysis.primary_emotion);
      } catch (error) {
        console.error("Error analyzing emotion:", error);
      }
    }, 500);

    return () => clearTimeout(timeoutId);
  }, []);

  const sendUserMessage = useCallback(
    async (text: string) => {
      if (!text.trim()) return;

      const userMessage: Message = {
        id: generateId(),
        text: text.trim(),
        sender: "user",
        timestamp: new Date(),
      };

      // Add user message immediately
      setMessages((prev) => [...prev, userMessage]);
      setIsLoading(true);

      try {
        // Analyze emotion in the background
        debouncedEmotionAnalysis(text);

        // Get bot response
        const response = await mindMateAPI.sendMessage(text);

        const botMessage: Message = {
          id: generateId(),
          text: response.response,
          sender: "bot",
          timestamp: new Date(response.timestamp),
          emotion: response.primary_emotion,
          emotions: {
            primary: response.primary_emotion,
            secondary: response.secondary_emotion,
            confidence: response.confidence_scores,
          },
          crisisDetected: response.crisis_detected,
        };

        setMessages((prev) => [...prev, botMessage]);
      } catch (error) {
        console.error("Error sending message:", error);

        // Add error message
        const errorMessage: Message = {
          id: generateId(),
          text: "I apologize, but I'm having trouble connecting right now. Please try again in a moment.",
          sender: "bot",
          timestamp: new Date(),
        };

        setMessages((prev) => [...prev, errorMessage]);
      } finally {
        setIsLoading(false);
      }
    },
    [debouncedEmotionAnalysis]
  );

  const clearChat = useCallback(() => {
    setMessages([
      {
        id: generateId(),
        text: "Hello! I'm MindMate, your mental wellness companion. How are you feeling today?",
        sender: "bot",
        timestamp: new Date(),
      },
    ]);
    setCurrentEmotion(null);
    mindMateAPI.clearConversation();
  }, []);

  // Auto-scroll effect could be managed here if needed
  useEffect(() => {
    // Any side effects when messages change
  }, [messages]);

  return {
    messages,
    isLoading,
    currentEmotion,
    sendUserMessage,
    clearChat,
  };
};
