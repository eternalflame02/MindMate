import React from "react";
import "./LoadingSpinner.css";

interface LoadingSpinnerProps {
  message?: string;
  size?: "small" | "medium" | "large";
  fullScreen?: boolean;
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  message = "Loading...",
  size = "medium",
  fullScreen = false,
}) => {
  const containerClass = fullScreen
    ? "loading-container fullscreen"
    : "loading-container inline";

  return (
    <div className={containerClass}>
      <div className={`loading-content ${size}`}>
        <div className="zen-spinner">
          <div className="leaf leaf-1">🍃</div>
          <div className="leaf leaf-2">🌿</div>
          <div className="leaf leaf-3">🌱</div>
          <div className="leaf leaf-4">🍂</div>
        </div>
        <p className="loading-message">{message}</p>
      </div>
    </div>
  );
};

export default LoadingSpinner;
