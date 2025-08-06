import React from "react";
import "./LightRaySystem.css";

const LightRaySystem: React.FC = () => {
  return (
    <div className="light-ray-system">
      {/* Main diagonal light rays */}
      <div className="light-ray primary-ray ray-1"></div>
      <div className="light-ray primary-ray ray-2"></div>
      <div className="light-ray primary-ray ray-3"></div>

      {/* Secondary subtle rays */}
      <div className="light-ray secondary-ray ray-4"></div>
      <div className="light-ray secondary-ray ray-5"></div>
      <div className="light-ray secondary-ray ray-6"></div>

      {/* Lens flare effects */}
      <div className="lens-flare flare-1"></div>
      <div className="lens-flare flare-2"></div>
      <div className="lens-flare flare-3"></div>

      {/* Light source indicator */}
      <div className="light-source"></div>

      {/* Ambient light overlay */}
      <div className="ambient-light"></div>
    </div>
  );
};

export default LightRaySystem;
