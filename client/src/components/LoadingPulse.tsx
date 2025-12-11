import React from "react";

export default function LoadingPulse() {
  return (
    <div style={{
      width: 60,
      height: 60,
      borderRadius: "50%",
      background: "radial-gradient(circle, #ff4ea3, #7f5cff)",
      animation: "pulse 1.6s infinite",
      margin: "20px auto"
    }}></div>
  );
}
