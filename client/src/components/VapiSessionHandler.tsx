import React, { useState, useEffect } from "react";

interface VapiSessionHandlerProps {
  email: string | null;
}

declare global {
  interface Window {
    vapiOnStart: () => void;
    vapiOnUserSpeech: (text: string) => void;
    vapiOnEnd: () => void;
  }
}

export default function VapiSessionHandler({ email }: VapiSessionHandlerProps) {
  const [sessionId, setSessionId] = useState<number | null>(null);
  const API_BASE = "/api"; // Use relative path via proxy

  useEffect(() => {
    // Called when Vapi session begins
    window.vapiOnStart = async () => {
      if (!email) return;
      console.log("Starting session for", email);
      const res = await fetch(`${API_BASE}/session/start`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email })
      });
      const data = await res.json();
      setSessionId(data.sessionId);
    };

    // Called when user speaks
    window.vapiOnUserSpeech = async (text: string) => {
      if (!sessionId) return;
      console.log("User speech:", text);
      await fetch(`${API_BASE}/session/utterance`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sessionId, text })
      });
      
      // Also trigger advanced event for testing Phase 4
      await fetch(`${API_BASE}/session/vapi-event`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ 
              sessionId, 
              event: { 
                  type: "user_speech", 
                  text,
                  audioFeatures: { loudness: -5, pitch: 200, tempo: 130, speakingRate: 1.0, confidence: 0.9 }
              } 
          })
      });
    };

    // Called when session ends
    window.vapiOnEnd = async () => {
      if (!sessionId || !email) return;
      console.log("Ending session");

      const res = await fetch(`${API_BASE}/session/end`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, sessionId })
      });

      const data = await res.json();
      alert(`Your Sacred Rizz Score: ${data.finalScore}`);
    };
  }, [email, sessionId]);

  return null;
}
