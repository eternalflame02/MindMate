import React, { useState, Suspense, lazy } from "react";
import "./styles/App.css";
import LoadingSpinner from "./components/LoadingSpinner/LoadingSpinner";
import ErrorBoundary from "./components/ErrorBoundary/ErrorBoundary";
import ThemeToggle from "./components/ThemeToggle/ThemeToggle";

// Lazy load components for better performance
const ChatInterface = lazy(
  () => import("./components/ChatInterface/ChatInterface")
);
const BackgroundElements = lazy(
  () => import("./components/BackgroundElements/BackgroundElements")
);
const LightRaySystem = lazy(() => import("./components/LightRaySystem"));
const ParticleSystem = lazy(() => import("./components/ParticleSystem"));
const ColorBlobs = lazy(() => import("./components/ColorBlobs/ColorBlobs"));
const EmotionSidebar = lazy(
  () => import("./components/EmotionSidebar/EmotionSidebar")
);

const App: React.FC = () => {
  const [currentEmotion, setCurrentEmotion] = useState("calm");
  const [emotionHistory, setEmotionHistory] = useState<
    Array<{
      emotion: string;
      timestamp: Date;
      confidence: number;
      messageSnippet?: string;
      conversationId?: string;
    }>
  >([
    {
      emotion: "happy",
      timestamp: new Date(Date.now() - 300000),
      confidence: 0.85,
      messageSnippet:
        "I'm feeling great today and ready to tackle new challenges!",
      conversationId: "conv_1",
    },
    {
      emotion: "excited",
      timestamp: new Date(Date.now() - 600000),
      confidence: 0.92,
      messageSnippet: "Just got some amazing news about my project approval",
      conversationId: "conv_2",
    },
    {
      emotion: "calm",
      timestamp: new Date(Date.now() - 900000),
      confidence: 0.78,
      messageSnippet: "Taking some time to meditate and breathe deeply",
      conversationId: "conv_3",
    },
    {
      emotion: "grateful",
      timestamp: new Date(Date.now() - 1200000),
      confidence: 0.88,
      messageSnippet: "Reflecting on all the positive things in my life",
      conversationId: "conv_4",
    },
  ]);
  const [sidebarVisible, setSidebarVisible] = useState(true);

  const handleThemeChange = (isDark: boolean) => {
    // Simple theme transition
    document.documentElement.style.transition = "all 0.5s ease-in-out";
    document.documentElement.setAttribute(
      "data-theme",
      isDark ? "dark" : "light"
    );

    setTimeout(() => {
      document.documentElement.style.transition = "";
    }, 500);
  };

  const handleEmotionDetected = (emotion: string, messageSnippet?: string) => {
    setCurrentEmotion(emotion);
    setEmotionHistory((prev) => [
      {
        emotion,
        timestamp: new Date(),
        confidence: Math.random() * 0.3 + 0.7,
        messageSnippet: messageSnippet || "Recent conversation",
        conversationId: `conv_${Date.now()}`,
      },
      ...prev.slice(0, 7),
    ]);
  };

  return (
    <div className="app">
      {/* Clean Theme Toggle */}
      <ThemeToggle onThemeChange={handleThemeChange} />

      {/* Simplified Main God Rays */}
      <div className="main-god-rays"></div>

      <ErrorBoundary
        fallback={<LoadingSpinner message="Restoring MindMate..." fullScreen />}
      >
        <Suspense
          fallback={
            <LoadingSpinner
              message="Loading background elements..."
              size="small"
            />
          }
        >
          {/* Moving color blobs with emotion-responsive colors */}
          <ColorBlobs currentEmotion={currentEmotion} />

          {/* God rays and lighting effects */}
          <LightRaySystem />

          {/* Floating leaf particles */}
          <ParticleSystem />

          {/* Animated background elements */}
          <BackgroundElements />
        </Suspense>

        <div
          className={`app-container ${sidebarVisible ? "with-sidebar" : ""}`}
        >
          <header className="app-header">
            <h1 className="app-title">MindMate</h1>
            <p className="app-subtitle">Your companion for mental wellness</p>
          </header>

          <Suspense
            fallback={<LoadingSpinner message="Preparing chat interface..." />}
          >
            <ChatInterface onEmotionDetected={handleEmotionDetected} />
          </Suspense>
        </div>

        {/* Enhanced emotion sidebar */}
        <Suspense
          fallback={
            <LoadingSpinner message="Loading insights..." size="small" />
          }
        >
          <EmotionSidebar
            currentEmotion={currentEmotion}
            emotionHistory={emotionHistory}
            isVisible={sidebarVisible}
          />
        </Suspense>

        {/* Sidebar toggle for mobile */}
        <button
          className="sidebar-toggle-mobile"
          onClick={() => setSidebarVisible(!sidebarVisible)}
          aria-label="Toggle emotion insights"
        >
          🧠
        </button>
      </ErrorBoundary>
    </div>
  );
};

export default App;
