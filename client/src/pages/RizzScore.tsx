import React, { useState } from "react";
import { api } from "../api/apiClient";
import { useUserStore } from "../store/userStore";
import VapiPlaceholder from "../components/VapiPlaceholder";
import VapiSessionHandler from "../components/VapiSessionHandler";
import EmotionGraph from "../components/EmotionGraph";

export default function RizzScore() {
  const [result, setResult] = useState<number | null>(null);
  const email = useUserStore(state => state.email);

  // Mock data for graph visualization
  const mockGraphData = [
      { toneWarmth: 12, vocalConfidence: 10 },
      { toneWarmth: 14, vocalConfidence: 12 },
      { toneWarmth: 15, vocalConfidence: 15 },
      { toneWarmth: 18, vocalConfidence: 16 },
      { toneWarmth: 16, vocalConfidence: 18 },
  ];

  const testScore = async () => {
    if (!email) {
      alert("Please login first (or use demo email)");
      return;
    }
    const res = await api.getMockScore(email);
    setResult(res.score);
  };
  
  // Simulate Vapi Start (For testing without actual Vapi widget)
  const simulateSession = () => {
      if (window.vapiOnStart) window.vapiOnStart();
      setTimeout(() => {
          if (window.vapiOnUserSpeech) window.vapiOnUserSpeech("Hello Saphira, I want to know you.");
      }, 1000);
      setTimeout(() => {
          if (window.vapiOnUserSpeech) window.vapiOnUserSpeech("You are beautiful and I am confident.");
      }, 3000);
      setTimeout(() => {
          if (window.vapiOnEnd) window.vapiOnEnd();
      }, 5000);
  };

  return (
    <>
      <h1>Get Your Sacred Rizz Score</h1>
      <p>Tap the button to speak with Saphira.</p>

      <div style={{ display: "flex", gap: "10px", marginTop: "20px" }}>
        <button
            onClick={testScore}
            style={{
            padding: "14px 28px",
            borderRadius: "12px",
            background: "#F04D98",
            border: "none",
            color: "white",
            cursor: "pointer",
            }}
        >
            Generate Mock Score
        </button>
        
        <button
            onClick={simulateSession}
            style={{
            padding: "14px 28px",
            borderRadius: "12px",
            background: "#7f5cff",
            border: "none",
            color: "white",
            cursor: "pointer",
            }}
        >
            Simulate Voice Session
        </button>
      </div>

      {result !== null && (
        <h2 style={{ marginTop: "20px" }}>Your Score: {result}</h2>
      )}
      
      <EmotionGraph data={mockGraphData} />

      <VapiPlaceholder />
      
      <VapiSessionHandler email={email} />
      
      <div style={{ marginTop: "22px", opacity: 0.8 }}>
        <em>Saphira listens to your tone, confidence, and flirtation energy in real time.</em>
      </div>
    </>
  );
}
