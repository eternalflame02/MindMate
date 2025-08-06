import React, { useState } from "react";
import styled from "styled-components";

interface ThemeToggleProps {
  onThemeChange: (isDark: boolean) => void;
}

const ThemeToggle: React.FC<ThemeToggleProps> = ({ onThemeChange }) => {
  const [isDarkMode, setIsDarkMode] = useState(false);

  const handleToggle = (e: React.ChangeEvent<HTMLInputElement>) => {
    const isChecked = e.target.checked;
    setIsDarkMode(isChecked);
    onThemeChange(isChecked);

    // Update theme immediately
    document.documentElement.setAttribute(
      "data-theme",
      isChecked ? "dark" : "light"
    );
  };

  return (
    <StyledWrapper>
      <div className="theme">
        <input
          className="input"
          type="checkbox"
          checked={isDarkMode}
          onChange={handleToggle}
          aria-label={`Switch to ${isDarkMode ? "light" : "dark"} mode`}
        />

        {/* Sun Icon */}
        <svg className="icon icon-sun" viewBox="0 0 24 24" fill="none">
          <circle cx="12" cy="12" r="5" />
          <line x1="12" y1="1" x2="12" y2="3" />
          <line x1="12" y1="21" x2="12" y2="23" />
          <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
          <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
          <line x1="1" y1="12" x2="3" y2="12" />
          <line x1="21" y1="12" x2="23" y2="12" />
          <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
          <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
        </svg>

        {/* Moon Icon */}
        <svg className="icon icon-moon" viewBox="0 0 24 24" fill="currentColor">
          <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
        </svg>
      </div>
    </StyledWrapper>
  );
};

const StyledWrapper = styled.div`
  position: fixed;
  top: 20px;
  right: 20px;
  z-index: 1000;

  .theme {
    --bg-color: rgba(255, 255, 255, 0.12);
    --main-color: rgba(134, 183, 134, 0.9); /* Sage green instead of black */
    --shadow-color: rgba(134, 183, 134, 0.6); /* Sage green shadow */

    position: relative;
    display: flex;
    justify-content: center;
    align-items: center;
    width: 50px; /* Slightly larger for better visibility */
    height: 50px;
    background-color: var(--bg-color);
    backdrop-filter: blur(20px); /* Glassmorphism effect */
    border-radius: 100%;
    border: 2px solid var(--main-color);
    box-shadow: 4px 4px 0 var(--shadow-color), 0 0 20px rgba(134, 183, 134, 0.2); /* Subtle glow */
    transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    cursor: pointer;
  }

  .theme:hover {
    transform: scale(1.05);
    box-shadow: 4px 4px 0 var(--shadow-color), 0 0 25px rgba(134, 183, 134, 0.3);
  }

  .input {
    cursor: pointer;
    position: absolute;
    width: 100%;
    height: 100%;
    z-index: 10;
    opacity: 0;
  }

  .icon {
    position: absolute;
    top: calc(50% - 13px);
    left: calc(50% - 13px);
    width: 26px;
    height: 26px;
    transition: all 0.3s ease;
  }

  .icon.icon-moon {
    fill: var(--main-color);
    transform: scale(0) rotate(180deg);
    opacity: 0;
  }

  .icon.icon-sun {
    stroke: var(--main-color);
    fill: none;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
    transform: scale(1) rotate(0deg);
    opacity: 1;
  }

  /* Dark mode - show moon */
  .input:checked ~ .icon.icon-sun {
    transform: scale(0) rotate(-180deg);
    opacity: 0;
  }

  .input:checked ~ .icon.icon-moon {
    transform: scale(1) rotate(0deg);
    opacity: 1;
  }

  .theme:active {
    box-shadow: 0px 0px 0 var(--shadow-color);
    transform: translate(3px, 3px);
  }

  /* Dark mode styling */
  [data-theme="dark"] & {
    .theme {
      --bg-color: rgba(40, 44, 52, 0.15);
      --main-color: rgba(134, 183, 134, 0.8);
      --shadow-color: rgba(134, 183, 134, 0.4);

      border-color: var(--main-color);
      box-shadow: 4px 4px 0 var(--shadow-color),
        0 0 20px rgba(134, 183, 134, 0.15);
    }

    .theme:hover {
      box-shadow: 4px 4px 0 var(--shadow-color),
        0 0 25px rgba(134, 183, 134, 0.25);
    }
  }

  /* Responsive design */
  @media (max-width: 768px) {
    top: 15px;
    right: 15px;

    .theme {
      width: 45px;
      height: 45px;
    }

    .icon {
      width: 22px;
      height: 22px;
      top: calc(50% - 11px);
      left: calc(50% - 11px);
    }
  }
`;

export default ThemeToggle;
