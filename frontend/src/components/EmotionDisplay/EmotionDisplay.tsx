import React, { useEffect, useState } from "react";
import "./EmotionDisplay.css";

interface EmotionDisplayProps {
  emotion: string;
}

const EmotionDisplay: React.FC<EmotionDisplayProps> = ({ emotion }) => {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    setIsVisible(true);
    const timer = setTimeout(() => {
      setIsVisible(false);
    }, 4000);

    return () => clearTimeout(timer);
  }, [emotion]);

  const getEmotionIcon = (emotion: string) => {
    switch (emotion.toLowerCase()) {
      case "happy":
        return "🌸"; // Blooming flower
      case "sad":
        return "🍃"; // Drooping leaf
      case "anxious":
        return "🌿"; // Trembling leaves
      case "calm":
        return "🌱"; // Peaceful sprout
      case "excited":
        return "🌻"; // Growing sunflower
      case "worried":
        return "🪴"; // Wilting plant
      default:
        return "🌿";
    }
  };

  const getEmotionDescription = (emotion: string) => {
    switch (emotion.toLowerCase()) {
      case "happy":
        return "Joy detected - like a flower in bloom";
      case "sad":
        return "Sadness sensed - like autumn leaves";
      case "anxious":
        return "Anxiety felt - like leaves in the wind";
      case "calm":
        return "Calmness observed - like still water";
      case "excited":
        return "Excitement found - like spring growth";
      case "worried":
        return "Worry noticed - needs gentle care";
      default:
        return "Emotion recognized";
    }
  };

  if (!isVisible) return null;

  return (
    <div className={`emotion-display ${isVisible ? "visible" : ""}`}>
      <div className="emotion-content glass-effect">
        <div className="emotion-icon">
          <span className="icon-main">{getEmotionIcon(emotion)}</span>
          <div className="icon-particles">
            <span className="particle"></span>
            <span className="particle"></span>
            <span className="particle"></span>
          </div>
        </div>
        <div className="emotion-text">
          <h4 className="emotion-name">{emotion}</h4>
          <p className="emotion-description">
            {getEmotionDescription(emotion)}
          </p>
        </div>
      </div>
    </div>
  );
};

export default EmotionDisplay;
