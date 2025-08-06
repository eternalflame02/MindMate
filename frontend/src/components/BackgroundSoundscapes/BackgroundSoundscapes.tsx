import React, { useState, useRef, useEffect } from "react";
import "./BackgroundSoundscapes.css";

interface SoundscapeOption {
  id: string;
  name: string;
  icon: string;
  audioPath?: string; // Will be implemented later when audio assets are added
  description: string;
}

const soundscapeOptions: SoundscapeOption[] = [
  {
    id: "garden",
    name: "Garden Breeze",
    icon: "🌿",
    description: "Gentle wind through leaves with bird songs",
  },
  {
    id: "forest",
    name: "Forest Rain",
    icon: "🌧️",
    description: "Soft rainfall in a peaceful forest",
  },
  {
    id: "meditation",
    name: "Meditation Bells",
    icon: "🔔",
    description: "Tibetan singing bowls and chimes",
  },
  {
    id: "ocean",
    name: "Ocean Waves",
    icon: "🌊",
    description: "Gentle waves lapping the shore",
  },
  {
    id: "silence",
    name: "Pure Silence",
    icon: "🤫",
    description: "Complete tranquility",
  },
];

interface BackgroundSoundscapesProps {
  isVisible: boolean;
  onClose: () => void;
}

const BackgroundSoundscapes: React.FC<BackgroundSoundscapesProps> = ({
  isVisible,
  onClose,
}) => {
  const [selectedSoundscape, setSelectedSoundscape] =
    useState<string>("silence");
  const [volume, setVolume] = useState<number>(0.3);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const handleSoundscapeSelect = (soundscapeId: string) => {
    setSelectedSoundscape(soundscapeId);

    if (soundscapeId === "silence") {
      setIsPlaying(false);
      if (audioRef.current) {
        audioRef.current.pause();
      }
    } else {
      // TODO: Load and play audio file when assets are available
      setIsPlaying(true);
      console.log(`Would play: ${soundscapeId} soundscape`);
    }
  };

  const handleVolumeChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseFloat(event.target.value);
    setVolume(newVolume);

    if (audioRef.current) {
      audioRef.current.volume = newVolume;
    }
  };

  const togglePlayPause = () => {
    if (selectedSoundscape === "silence") return;

    setIsPlaying(!isPlaying);
    // TODO: Implement actual audio play/pause when assets are available
  };

  useEffect(() => {
    const currentAudio = audioRef.current;

    // Cleanup audio when component unmounts
    return () => {
      if (currentAudio) {
        currentAudio.pause();
      }
    };
  }, []);

  if (!isVisible) return null;

  return (
    <div className="soundscapes-overlay">
      <div className="soundscapes-panel">
        <div className="soundscapes-header">
          <h3>Ambient Soundscapes</h3>
          <button
            className="close-soundscapes"
            onClick={onClose}
            aria-label="Close soundscapes"
          >
            ✕
          </button>
        </div>

        <div className="soundscapes-content">
          <div className="soundscape-options">
            {soundscapeOptions.map((option) => (
              <button
                key={option.id}
                className={`soundscape-option ${
                  selectedSoundscape === option.id ? "selected" : ""
                }`}
                onClick={() => handleSoundscapeSelect(option.id)}
              >
                <span className="soundscape-icon">{option.icon}</span>
                <div className="soundscape-info">
                  <span className="soundscape-name">{option.name}</span>
                  <span className="soundscape-description">
                    {option.description}
                  </span>
                </div>
                {selectedSoundscape === option.id && isPlaying && (
                  <div className="playing-indicator">
                    <div className="wave"></div>
                    <div className="wave"></div>
                    <div className="wave"></div>
                  </div>
                )}
              </button>
            ))}
          </div>

          {selectedSoundscape !== "silence" && (
            <div className="audio-controls">
              <div className="volume-control">
                <span className="volume-icon">🔊</span>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={volume}
                  onChange={handleVolumeChange}
                  className="volume-slider"
                />
                <span className="volume-value">
                  {Math.round(volume * 100)}%
                </span>
              </div>

              <button className="play-pause-btn" onClick={togglePlayPause}>
                {isPlaying ? "⏸️" : "▶️"}
              </button>
            </div>
          )}

          <div className="soundscapes-note">
            <p>
              🎵 Audio files will be loaded when available. Currently showing UI
              preview.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BackgroundSoundscapes;
