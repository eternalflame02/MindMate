import React from "react";
import "./BackgroundElements.css";

const BackgroundElements: React.FC = () => {
  return (
    <div className="background-elements">
      {/* Floating particles */}
      <div className="particles-container">
        {Array.from({ length: 20 }, (_, i) => (
          <div
            key={i}
            className="particle"
            style={{
              left: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 10}s`,
              animationDuration: `${15 + Math.random() * 10}s`,
            }}
          />
        ))}
      </div>

      {/* Plant-themed decorative elements */}
      <div className="plant-elements">
        <div className="leaf leaf-1">
          <svg width="60" height="60" viewBox="0 0 100 100" fill="none">
            <path
              d="M20 80 Q50 20 80 80 Q50 60 20 80Z"
              fill="rgba(144, 198, 149, 0.1)"
            />
          </svg>
        </div>

        <div className="leaf leaf-2">
          <svg width="40" height="40" viewBox="0 0 100 100" fill="none">
            <path
              d="M10 90 Q50 10 90 90 Q50 70 10 90Z"
              fill="rgba(184, 212, 186, 0.1)"
            />
          </svg>
        </div>

        <div className="leaf leaf-3">
          <svg width="80" height="80" viewBox="0 0 100 100" fill="none">
            <path
              d="M15 85 Q50 15 85 85 Q50 65 15 85Z"
              fill="rgba(144, 198, 149, 0.08)"
            />
          </svg>
        </div>

        <div className="vine vine-1">
          <svg width="200" height="100" viewBox="0 0 200 100" fill="none">
            <path
              d="M0 50 Q50 10 100 50 Q150 90 200 50"
              stroke="rgba(144, 198, 149, 0.1)"
              strokeWidth="2"
              fill="none"
            />
          </svg>
        </div>

        <div className="vine vine-2">
          <svg width="150" height="80" viewBox="0 0 150 80" fill="none">
            <path
              d="M0 40 Q40 10 80 40 Q120 70 150 40"
              stroke="rgba(184, 212, 186, 0.1)"
              strokeWidth="1.5"
              fill="none"
            />
          </svg>
        </div>
      </div>

      {/* Gradient overlays */}
      <div className="gradient-overlay gradient-1"></div>
      <div className="gradient-overlay gradient-2"></div>
      <div className="gradient-overlay gradient-3"></div>
    </div>
  );
};

export default BackgroundElements;
