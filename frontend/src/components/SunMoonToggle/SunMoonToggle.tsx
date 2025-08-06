import React, { useState, useEffect } from "react";
import "./SunMoonToggle.css";

interface SunMoonToggleProps {
  onThemeChange: (isDark: boolean) => void;
}

const SunMoonToggle: React.FC<SunMoonToggleProps> = ({ onThemeChange }) => {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [animationPhase, setAnimationPhase] = useState<
    "idle" | "sunset" | "moonrise"
  >("idle");

  const toggleTheme = async () => {
    setIsTransitioning(true);

    if (!isDarkMode) {
      // Day to night: Sunset animation
      setAnimationPhase("sunset");
      await new Promise((resolve) => setTimeout(resolve, 1500)); // Sun falls down
      setIsDarkMode(true);
      onThemeChange(true);
      setAnimationPhase("moonrise");
      await new Promise((resolve) => setTimeout(resolve, 800)); // Moon rises up
    } else {
      // Night to day: Sunrise animation
      setAnimationPhase("sunset"); // Moon falls
      await new Promise((resolve) => setTimeout(resolve, 1200));
      setIsDarkMode(false);
      onThemeChange(false);
      setAnimationPhase("moonrise"); // Sun rises
      await new Promise((resolve) => setTimeout(resolve, 800));
    }

    setAnimationPhase("idle");
    setTimeout(() => setIsTransitioning(false), 400);
  };

  // Helper functions for animation classes
  const getSunAnimationClass = () => {
    if (animationPhase === "sunset" && !isDarkMode) return "falling";
    if (animationPhase === "moonrise" && !isDarkMode) return "rising";
    return "";
  };

  const getMoonAnimationClass = () => {
    if (animationPhase === "sunset" && isDarkMode) return "falling";
    if (animationPhase === "moonrise" && isDarkMode) return "rising";
    return "";
  };

  // Update god rays origin when component mounts
  useEffect(() => {
    document.documentElement.style.setProperty(
      "--god-rays-origin-x",
      `${window.innerWidth - 70}px`
    );
    document.documentElement.style.setProperty("--god-rays-origin-y", "70px");
  }, []);

  return (
    <div className="sun-moon-toggle-container">
      <button
        className={`theme-toggle-btn ${
          isDarkMode ? "dark-mode" : "light-mode"
        } ${isTransitioning ? "transitioning" : ""} ${animationPhase}`}
        onClick={toggleTheme}
        aria-label={`Switch to ${isDarkMode ? "light" : "dark"} mode`}
        disabled={isTransitioning}
      >
        {/* Animated Sun */}
        <div className={`sun-loader ${getSunAnimationClass()}`}>
          <div className="sun-core"></div>
          <div className="celestial-emoji">☀️</div>
        </div>

        {/* Animated Moon */}
        <div className={`moon-loader ${getMoonAnimationClass()}`}>
          <div className="moon-core"></div>
          <div className="celestial-emoji">🌙</div>
        </div>

        {/* Traditional Sun Rays */}
        <div className="sun-rays">
          {[...Array(8)].map((_, i) => (
            <div key={`sun-ray-${i + 1}`} className={`ray ray-${i + 1}`}></div>
          ))}
        </div>

        {/* Moon Craters */}
        <div className="moon-craters">
          <div className="crater crater-1"></div>
          <div className="crater crater-2"></div>
          <div className="crater crater-3"></div>
        </div>

        {/* God Rays */}
        <div className="god-rays-origin">
          {[...Array(8)].map((_, i) => (
            <div
              key={`god-ray-${i + 1}`}
              className={`ray-line ray-${i + 1}`}
            ></div>
          ))}
        </div>

        {/* Sunset/Sunrise Sky Gradient */}
        <div className="sky-gradient"></div>
      </button>
    </div>
  );
};

export default SunMoonToggle;
