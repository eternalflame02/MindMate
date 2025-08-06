import React, { useState, useRef, useEffect } from "react";
import MessageBubble from "../MessageBubble/MessageBubble";
import GlassButton from "../GlassButton/GlassButton";
import BackgroundSoundscapes from "../BackgroundSoundscapes/BackgroundSoundscapes";
import { useMindMate, ConversationMessage } from "../../hooks/useMindMate";
import "./ChatInterface.css";

export interface Message {
  id: string;
  text: string;
  sender: "user" | "bot";
  timestamp: Date | string | number;
  emotion?: string;
  emotions?: {
    primary: string;
    secondary: string;
    confidence: Record<string, number>;
  };
  crisisDetected?: boolean;
}

interface ChatInterfaceProps {
  onEmotionDetected?: (emotion: string, messageSnippet?: string) => void;
  enableWebSocket?: boolean;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({
  onEmotionDetected,
  enableWebSocket = false,
}) => {
  // Use the MindMate hook for backend integration
  const {
    conversation,
    currentEmotion,
    isLoading,
    error,
    sendMessage,
    clearConversation,
  } = useMindMate({
    enableWebSocket,
    enableEmotionAnalysis: true,
  });

  const [inputValue, setInputValue] = useState("");
  const [showSoundscapes, setShowSoundscapes] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Convert conversation from hook to the expected Message format
  const messages: Message[] = React.useMemo(() => {
    const defaultMessage: Message = {
      id: "welcome",
      text: "Hello! I'm MindMate, your mental wellness companion. How are you feeling today?",
      sender: "bot",
      timestamp: new Date(),
    };

    if (conversation.length === 0) {
      return [defaultMessage];
    }

    return conversation.map((msg: ConversationMessage) => ({
      id: msg.id.toString(),
      text: msg.message,
      sender: msg.type,
      timestamp: msg.timestamp,
      emotion: msg.emotion,
      emotions: msg.emotions,
      crisisDetected: msg.crisisDetected,
    }));
  }, [conversation]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Notify parent component of emotion detection with message snippet
  useEffect(() => {
    if (currentEmotion && onEmotionDetected && currentEmotion.primary) {
      // Get the latest user message as snippet
      const latestUserMessage = conversation
        .filter((msg: ConversationMessage) => msg.type === "user")
        .slice(-1)[0];

      const messageSnippet =
        latestUserMessage?.message || "Recent conversation";
      onEmotionDetected(currentEmotion.primary, messageSnippet);
    }
  }, [currentEmotion, onEmotionDetected, conversation]);

  // Handle error display
  useEffect(() => {
    if (error) {
      console.error("MindMate Error:", error);
      // Auto-hide error after 5 seconds
      const timer = setTimeout(() => {
        // Could implement error clearing in the hook if needed
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;

    const messageText = inputValue.trim();
    setInputValue("");

    try {
      await sendMessage(messageText);

      // Focus back to input for better UX
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    } catch (error) {
      console.error("Failed to send message:", error);
      // Error handling is managed by the hook
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleResetConversation = () => {
    if (
      window.confirm(
        "Are you sure you want to clear the entire conversation? This action cannot be undone."
      )
    ) {
      clearConversation();
      setInputValue("");
      // Focus input after reset
      setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
    }
  };

  return (
    <div className="chat-interface">
      <div className="chat-container glass-effect">
        <div className="messages-container">
          {messages.map((message) => (
            <MessageBubble key={message.id} message={message} />
          ))}
          {isLoading && (
            <div className="loading-indicator">
              <div className="typing-animation">
                <span></span>
                <span></span>
                <span></span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="input-container">
          <div className="input-controls">
            <button
              className="soundscapes-trigger"
              onClick={() => setShowSoundscapes(true)}
              title="Background Soundscapes"
            >
              🎵
            </button>
            <button
              className="reset-trigger"
              onClick={handleResetConversation}
              title="Clear Conversation"
              disabled={isLoading || messages.length <= 1}
            >
              🗑️
            </button>
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Share what's on your mind..."
              className="message-input glass-effect"
              disabled={isLoading}
            />
            <GlassButton
              onClick={handleSendMessage}
              disabled={!inputValue.trim() || isLoading}
              className="send-button"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M22 2L11 13"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M22 2L15 22L11 13L2 9L22 2Z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </GlassButton>
          </div>
        </div>
      </div>

      <BackgroundSoundscapes
        isVisible={showSoundscapes}
        onClose={() => setShowSoundscapes(false)}
      />
    </div>
  );
};

export default ChatInterface;
