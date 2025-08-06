import React from "react";
import "./ColorBlobs.css";

interface ColorBlobsProps {
  currentEmotion?: string;
}

const ColorBlobs: React.FC<ColorBlobsProps> = ({
  currentEmotion = "peaceful",
}) => {
  // Enhanced emotion-responsive color schemes with better visibility
  const getEmotionColors = (emotion: string) => {
    const colorSchemes: Record<string, string[]> = {
      happy: [
        "rgba(255, 248, 140, 0.25)",
        "rgba(255, 182, 193, 0.2)",
        "rgba(255, 218, 185, 0.18)",
      ],
      sad: [
        "rgba(173, 216, 230, 0.2)",
        "rgba(135, 206, 235, 0.18)",
        "rgba(176, 224, 230, 0.15)",
      ],
      angry: [
        "rgba(255, 160, 122, 0.22)",
        "rgba(255, 99, 71, 0.2)",
        "rgba(220, 20, 60, 0.15)",
      ],
      excited: [
        "rgba(255, 182, 193, 0.25)",
        "rgba(255, 140, 0, 0.2)",
        "rgba(255, 215, 0, 0.18)",
      ],
      calm: [
        "rgba(134, 183, 134, 0.2)",
        "rgba(152, 251, 152, 0.18)",
        "rgba(144, 238, 144, 0.15)",
      ],
      anxious: [
        "rgba(221, 160, 221, 0.2)",
        "rgba(218, 112, 214, 0.18)",
        "rgba(186, 85, 211, 0.15)",
      ],
      grateful: [
        "rgba(32, 178, 170, 0.2)",
        "rgba(72, 209, 204, 0.18)",
        "rgba(64, 224, 208, 0.15)",
      ],
      confident: [
        "rgba(255, 140, 0, 0.22)",
        "rgba(255, 215, 0, 0.2)",
        "rgba(255, 165, 0, 0.18)",
      ],
      overwhelmed: [
        "rgba(139, 0, 139, 0.18)",
        "rgba(153, 50, 204, 0.16)",
        "rgba(147, 112, 219, 0.14)",
      ],
      peaceful: [
        "rgba(135, 206, 235, 0.2)",
        "rgba(152, 251, 152, 0.18)",
        "rgba(176, 224, 230, 0.15)",
      ],
      frustrated: [
        "rgba(205, 92, 92, 0.2)",
        "rgba(240, 128, 128, 0.18)",
        "rgba(250, 128, 114, 0.16)",
      ],
      content: [
        "rgba(50, 205, 50, 0.2)",
        "rgba(144, 238, 144, 0.18)",
        "rgba(152, 251, 152, 0.15)",
      ],
      worried: [
        "rgba(147, 112, 219, 0.2)",
        "rgba(138, 43, 226, 0.18)",
        "rgba(148, 0, 211, 0.15)",
      ],
      hopeful: [
        "rgba(255, 182, 193, 0.22)",
        "rgba(255, 192, 203, 0.2)",
        "rgba(255, 228, 225, 0.15)",
      ],
      tired: [
        "rgba(112, 128, 144, 0.18)",
        "rgba(119, 136, 153, 0.16)",
        "rgba(105, 105, 105, 0.14)",
      ],
      energetic: [
        "rgba(255, 255, 0, 0.25)",
        "rgba(173, 255, 47, 0.2)",
        "rgba(0, 255, 127, 0.18)",
      ],
      nostalgic: [
        "rgba(222, 184, 135, 0.2)",
        "rgba(245, 222, 179, 0.18)",
        "rgba(255, 239, 213, 0.15)",
      ],
      curious: [
        "rgba(64, 224, 208, 0.2)",
        "rgba(72, 209, 204, 0.18)",
        "rgba(0, 206, 209, 0.15)",
      ],
      inspired: [
        "rgba(255, 20, 147, 0.2)",
        "rgba(255, 105, 180, 0.18)",
        "rgba(255, 182, 193, 0.15)",
      ],
      relaxed: [
        "rgba(0, 206, 209, 0.2)",
        "rgba(64, 224, 208, 0.18)",
        "rgba(72, 209, 204, 0.15)",
      ],
    };

    return colorSchemes[emotion.toLowerCase()] || colorSchemes.peaceful;
  };

  const colors = getEmotionColors(currentEmotion);

  return (
    <div className="color-blobs-container">
      <div
        className="color-blob blob-1"
        style={
          {
            "--blob-color-1": colors[0],
            "--blob-color-2": colors[1],
          } as React.CSSProperties
        }
      ></div>
      <div
        className="color-blob blob-2"
        style={
          {
            "--blob-color-1": colors[1],
            "--blob-color-2": colors[2],
          } as React.CSSProperties
        }
      ></div>
      <div
        className="color-blob blob-3"
        style={
          {
            "--blob-color-1": colors[2],
            "--blob-color-2": colors[0],
          } as React.CSSProperties
        }
      ></div>
      <div
        className="color-blob blob-4"
        style={
          {
            "--blob-color-1": colors[0],
            "--blob-color-2": colors[2],
          } as React.CSSProperties
        }
      ></div>
      <div
        className="color-blob blob-5"
        style={
          {
            "--blob-color-1": colors[1],
            "--blob-color-2": colors[0],
          } as React.CSSProperties
        }
      ></div>
    </div>
  );
};

export default ColorBlobs;
