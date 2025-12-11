import React, { useState } from "react";
import { api } from "../api/apiClient";
import { useUserStore } from "../store/userStore";
import VapiPlaceholder from "../components/VapiPlaceholder";

export default function RizzScore() {
  const [result, setResult] = useState<number | null>(null);
  const email = useUserStore(state => state.email);

  const testScore = async () => {
    if (!email) {
      alert("Please login first (or use demo email)");
      return;
    }
    const res = await api.getMockScore(email);
    setResult(res.score);
  };

  return (
    <>
      <h1>Get Your Sacred Rizz Score</h1>
      <p>Tap the button to speak with Saphira.</p>

      <button
        onClick={testScore}
        style={{
          padding: "14px 28px",
          borderRadius: "12px",
          background: "#F04D98",
          border: "none",
          color: "white",
          cursor: "pointer",
          marginTop: "20px"
        }}
      >
        Generate Mock Score
      </button>

      {result !== null && (
        <h2 style={{ marginTop: "20px" }}>Your Score: {result}</h2>
      )}

      <VapiPlaceholder />
    </>
  );
}
