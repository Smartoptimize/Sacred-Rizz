import React, { useEffect, useState } from "react";

interface SessionData {
  id: number;
  score: number;
  transcript: { content: string } | null; // Based on RizzScore relation in schema
}

export default function SessionReplay() {
  const [sessions, setSessions] = useState<SessionData[]>([]);

  const load = async () => {
    // We don't have a direct /scores/recent endpoint yet, but partner API has one.
    // Or we can use the /scores/:email endpoint if we have user context.
    // For demo, let's assume we fetch from existing /api/scores/demo@sacredrizz.com
    try {
        const res = await fetch("/api/scores/demo@sacredrizz.com");
        const data = await res.json();
        // data.scores is the array
        if (data.scores) setSessions(data.scores);
    } catch (e) {
        console.error(e);
    }
  };

  useEffect(() => { load(); }, []);

  return (
    <div>
      <h1>Session Replay</h1>

      {sessions.map(s => (
        <div
          key={s.id}
          style={{
            padding: "12px",
            background: "#1b1326",
            marginBottom: 14,
            borderRadius: 12
          }}
        >
          <strong>Score: {s.score}</strong>
          {/* Transcript is a relation, might need include in backend route to fetch it.
              Assuming backend sends it or we update backend. 
              Currently /scores/:email includes { scores: true }, but Prisma doesn't include relations by default.
              We might need to update server/routes/scores.ts to include transcript.
           */}
          <pre style={{ whiteSpace: "pre-wrap", marginTop: 6, opacity: 0.7 }}>
            {s.transcript ? "Transcript available (click to view details)" : "No transcript saved"}
          </pre>
        </div>
      ))}
      
      {sessions.length === 0 && <p>No sessions recorded yet.</p>}
    </div>
  );
}
