import React, { useState, useEffect } from "react";
import "./EmotionSidebar.css";

export interface EmotionHistoryEntry {
  emotion: string;
  timestamp: Date;
  confidence: number;
  messageSnippet?: string;
  conversationId?: string;
}

export interface EmotionSidebarProps {
  currentEmotion: string;
  emotionHistory: Array<EmotionHistoryEntry>;
  isVisible: boolean;
  onEmotionUpdate?: (entries: EmotionHistoryEntry[]) => void;
}

const EmotionSidebar: React.FC<EmotionSidebarProps> = ({
  currentEmotion,
  emotionHistory,
  isVisible,
  onEmotionUpdate,
}) => {
  const [isMinimized, setIsMinimized] = useState(false);
  const [wellnessTipIndex, setWellnessTipIndex] = useState(0);

  // Enhanced wellness tips array
  const wellnessTips = [
    {
      icon: "💚",
      title: "Deep Breathing",
      description:
        "Try the 4-7-8 technique: inhale for 4, hold for 7, exhale for 8.",
    },
    {
      icon: "🌱",
      title: "Mindful Moment",
      description:
        "Take 2 minutes to focus on your surroundings and breathe deeply.",
    },
    {
      icon: "🧘‍♀️",
      title: "Gentle Stretch",
      description:
        "Roll your shoulders and stretch your neck to release tension.",
    },
    {
      icon: "🌸",
      title: "Gratitude Practice",
      description:
        "Name three things you're grateful for today, no matter how small.",
    },
    {
      icon: "💧",
      title: "Hydration Check",
      description: "Drink a glass of water - staying hydrated helps your mood.",
    },
    {
      icon: "🌿",
      title: "Nature Connection",
      description: "Look outside or at a plant nearby to feel more grounded.",
    },
  ];

  // Rotate wellness tips every 45 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setWellnessTipIndex((prev) => (prev + 1) % wellnessTips.length);
    }, 45000);
    return () => clearInterval(interval);
  }, [wellnessTips.length]);

  // Save minimized state to localStorage
  useEffect(() => {
    const savedState = localStorage.getItem("mindmate_sidebar_minimized");
    if (savedState !== null) {
      setIsMinimized(JSON.parse(savedState));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(
      "mindmate_sidebar_minimized",
      JSON.stringify(isMinimized)
    );
  }, [isMinimized]);

  // Emotion icon mapping function - PLANT/NATURE EMOJIS
  const getEmotionIcon = (emotion: string): string => {
    const iconMap: Record<string, string> = {
      happy: "🌸", // cherry blossom
      joy: "🌻", // sunflower
      excited: "🌺", // hibiscus
      love: "🌹", // rose
      grateful: "💚", // green heart
      content: "🌿", // herb
      calm: "🕊️", // dove
      peaceful: "🌿", // herb
      relaxed: "🌊", // wave
      sad: "🍂", // fallen leaves
      sadness: "🍂", // fallen leaves
      melancholy: "🥀", // wilted flower
      lonely: "🍁", // maple leaf
      angry: "🌶️", // chili pepper
      anger: "🌶️", // chili pepper
      frustrated: "🔥", // fire
      annoyed: "🍁", // red maple leaf
      anxious: "🍃", // wind-blown leaves
      worried: "🌀", // cyclone
      nervous: "🍃🍃", // wind
      fear: "🌑", // new moon
      scared: "🕷️", // spider
      overwhelmed: "🌊", // wave
      tired: "🌙", // crescent moon
      sleepy: "💤", // sleeping
      energetic: "⚡", // lightning
      curious: "🦋", // butterfly
      inspired: "✨", // sparkles
      hopeful: "🌱", // seedling
      confident: "🌳", // tree
      nostalgic: "🌅", // sunrise
    };
    return iconMap[emotion.toLowerCase()] || "🌿";
  };

  return (
    <div
      className={`emotion-sidebar ${isVisible ? "visible" : "hidden"} ${
        isMinimized ? "minimized" : ""
      }`}
    >
      {/* Header */}
      <div className="emotion-sidebar-header">
        <div className="header-icon">🧠</div>
        <h3>Emotion Insights</h3>
        <button
          className="minimize-btn"
          onClick={() => setIsMinimized(!isMinimized)}
          aria-label={isMinimized ? "Expand sidebar" : "Minimize sidebar"}
        >
          {isMinimized ? "▲" : "▼"}
        </button>
      </div>

      {/* Collapsible Content */}
      <div className={`sidebar-content ${isMinimized ? "collapsed" : ""}`}>
        {/* Current Emotion Section */}
        <div className="current-emotion-section">
          <div className="section-title">Current Emotion</div>
          <div className="current-emotion-card">
            <div className="emotion-icon-large">
              {getEmotionIcon(currentEmotion)}
            </div>
            <div className="emotion-info">
              <div className="emotion-name">{currentEmotion}</div>
              <div className="emotion-subtitle">Detected just now</div>
            </div>
            <div className="emotion-pulse-indicator"></div>
          </div>
        </div>

        {/* Enhanced Wellness Tips */}
        <div className="wellness-tips-section">
          <div className="section-title">Wellness Tip</div>
          <div className="wellness-tip-card">
            <div className="tip-icon">
              {wellnessTips[wellnessTipIndex].icon}
            </div>
            <div className="tip-content">
              <div className="tip-title">
                {wellnessTips[wellnessTipIndex].title}
              </div>
              <div className="tip-description">
                {wellnessTips[wellnessTipIndex].description}
              </div>
            </div>
            <div className="tip-progress">
              <div className="progress-dots">
                {wellnessTips.map((tip, index) => (
                  <div
                    key={`tip-${tip.title}-${index}`}
                    className={`progress-dot ${
                      index === wellnessTipIndex ? "active" : ""
                    }`}
                  ></div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Toggle Button */}
      <div className="sidebar-toggle">
        <button
          className="toggle-btn"
          onClick={() => setIsMinimized(!isMinimized)}
          aria-label={isMinimized ? "Expand insights" : "Minimize insights"}
        >
          <span className={`toggle-icon ${isMinimized ? "minimized" : ""}`}>
            {isMinimized ? "▶" : "◀"}
          </span>
        </button>
      </div>
    </div>
  );
};

export default EmotionSidebar;
