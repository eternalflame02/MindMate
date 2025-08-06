import React from "react";
import "./ParticleSystem.css";

const ParticleSystem: React.FC = () => {
  // STATIC particle generation - NO dynamic properties that change
  const particles = React.useMemo(() => {
    return Array.from({ length: 10 }, (_, index) => {
      const isCherry = Math.random() < 0.3; // 30% cherry blossoms
      return {
        id: `particle-${index}`, // Unique stable ID
        delay: Math.random() * 15, // Set once, never changes
        size: isCherry ? 0.6 + Math.random() * 0.3 : 0.8 + Math.random() * 0.4,
        opacity: isCherry
          ? 0.5 + Math.random() * 0.2
          : 0.4 + Math.random() * 0.3,
        leafType: isCherry ? "cherry" : Math.floor(Math.random() * 3) + 1,
      };
    });
  }, []); // Empty deps - generate once only, never re-calculate

  const LeafSVG: React.FC<{ type: number | string; className: string }> = ({
    type,
    className,
  }) => {
    const leafPaths = {
      1: "M12 2C8 2 5 5 4 9c-1 4 1 8 5 10 3 1 6 1 9-1 4-3 5-7 4-11C21 4 17 2 12 2zM10 12c0-2 1-3 2-3s2 1 2 3-1 3-2 3-2-1-2-3z", // Oak leaf
      2: "M12 2C9 2 6 4 5 7c-2 3-1 7 2 9 2 2 5 2 7 1 3-1 5-4 6-7 1-4 0-8-3-10C15 2 13 2 12 2zM9 14c1-1 2-2 3-2s2 1 3 2c1 1 0 3-1 3-1 1-2 0-3-1-1 1-2 2-3 1-1 0-1-2 1-3z", // Maple leaf
      3: "M12 2C10 2 7 3 6 6c-2 3-1 6 1 8 2 2 4 2 6 1 2 1 4 1 6-1 2-2 3-5 1-8C19 3 16 2 12 2zM8 11c1-1 2-1 3 0 1-1 2-1 3 0 1 1 1 2 0 3-1 1-2 1-3 0-1 1-2 1-3 0-1-1-1-2 0-3z", // Sage leaf
      cherry:
        "M12 2c-2 0-4 1-5 3-1 2-1 4 0 6 1 1 2 2 4 2h2c2 0 3-1 4-2 1-2 1-4 0-6-1-2-3-3-5-3zm-2 8c-1 0-2-1-2-2s1-2 2-2 2 1 2 2-1 2-2 2zm4 0c-1 0-2-1-2-2s1-2 2-2 2 1 2 2-1 2-2 2z", // Cherry blossom
    };

    const currentPath = leafPaths[type as keyof typeof leafPaths];

    return (
      <svg
        className={className}
        viewBox="0 0 24 24"
        fill="currentColor"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path d={currentPath} />
        {/* Add leaf veins for realism - different for cherry blossoms */}
        {type === "cherry" ? (
          <circle cx="10" cy="10" r="1" fill="currentColor" opacity="0.6" />
        ) : (
          <path
            d="M12 4v16M8 8l8 8M16 8l-8 8"
            stroke="currentColor"
            strokeWidth="0.5"
            fill="none"
            opacity="0.3"
          />
        )}
      </svg>
    );
  };

  return (
    <div className="particle-system">
      {particles.map((particle) => (
        <div
          key={particle.id}
          className={`floating-particle ${
            particle.leafType === "cherry"
              ? "cherry-particle"
              : "leaf-particle-container"
          }`}
          style={
            {
              "--delay": `${particle.delay}s`,
              "--size": particle.size,
              "--opacity": particle.opacity,
              animationDelay: `${particle.delay}s`,
              // NO dynamic duration - use CSS fixed values only
            } as React.CSSProperties
          }
        >
          <LeafSVG
            type={particle.leafType}
            className={`leaf-particle ${
              particle.leafType === "cherry" ? "cherry-blossom" : "sage-leaf"
            }`}
          />
        </div>
      ))}

      {/* Enhanced wind gust effect particles with mixed types */}
      <div className="wind-gust-particle wind-gust-1">
        <LeafSVG type={1} className="leaf-particle gust-leaf sage-leaf" />
      </div>
      <div className="wind-gust-particle wind-gust-2">
        <LeafSVG
          type="cherry"
          className="leaf-particle gust-leaf cherry-blossom"
        />
      </div>
      <div className="wind-gust-particle wind-gust-3">
        <LeafSVG type={3} className="leaf-particle gust-leaf sage-leaf" />
      </div>
      <div className="wind-gust-particle wind-gust-4">
        <LeafSVG
          type="cherry"
          className="leaf-particle gust-leaf cherry-blossom"
        />
      </div>
    </div>
  );
};

export default ParticleSystem;
