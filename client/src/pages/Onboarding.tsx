import React from "react";
import { useLocation } from "wouter";

export default function Onboarding() {
  const [location, setLocation] = useLocation();

  const start = () => setLocation("/score");

  return (
    <div style={{ textAlign: "center", padding: "40px 20px" }}>
      <h1 style={{ fontSize: "2.5rem", marginBottom: "1rem" }}>Welcome to Sacred Rizz</h1>
      <p style={{ fontSize: "1.2rem", opacity: 0.8, maxWidth: "500px", margin: "0 auto" }}>
        Your voice is the gateway. Your presence is the key.
      </p>

      <button
        onClick={start}
        style={{
          marginTop: 40,
          padding: "16px 32px",
          borderRadius: 12,
          background: "#ff4ea3",
          color: "#fff",
          border: "none",
          fontSize: "1.1rem",
          cursor: "pointer",
          boxShadow: "0 0 20px rgba(255, 78, 163, 0.4)"
        }}
      >
        Begin Your Initiation
      </button>
    </div>
  );
}
