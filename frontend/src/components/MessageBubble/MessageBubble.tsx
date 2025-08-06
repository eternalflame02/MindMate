import React from "react";
import { Message } from "../ChatInterface/ChatInterface";
import "./MessageBubble.css";

interface MessageBubbleProps {
  message: Message;
}

const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const formatTime = (
    timestamp: Date | string | number | undefined
  ): string => {
    // Handle multiple timestamp formats with validation
    if (!timestamp)
      return new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });

    // If timestamp is already a Date object
    if (timestamp instanceof Date) {
      // Validate the date is valid
      if (isNaN(timestamp.getTime())) {
        return new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        });
      }
      return timestamp.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
    }

    // If timestamp is a string or number, convert to Date
    const date = new Date(timestamp);

    // Validate the date is valid
    if (isNaN(date.getTime())) {
      return new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
    }

    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  return (
    <div className={`message-bubble ${message.sender}`}>
      <div className={`bubble-content ${message.sender}-bubble glass-effect`}>
        <p className="message-text">{message.text}</p>
        <span className="message-time">{formatTime(message.timestamp)}</span>
      </div>
      {message.sender === "bot" && (
        <div className="bot-avatar">
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M12 2C13.1 2 14 2.9 14 4C14 5.1 13.1 6 12 6C10.9 6 10 5.1 10 4C10 2.9 10.9 2 12 2ZM21 9V7L15 1H5C3.89 1 3 1.89 3 3V9C3 11.2 4.8 13 7 13H8V21C8 21.6 8.4 22 9 22H15C15.6 22 16 21.6 16 21V13H17C19.2 13 21 11.2 21 9Z"
              fill="currentColor"
            />
          </svg>
        </div>
      )}
    </div>
  );
};

export default MessageBubble;
