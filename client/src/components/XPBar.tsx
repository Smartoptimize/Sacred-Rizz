import React from "react";

interface XPBarProps {
  level: number;
  xp: number;
}

export default function XPBar({ level, xp }: XPBarProps) {
  const xpNeeded = level * 120;
  const pct = Math.min((xp / xpNeeded) * 100, 100);

  return (
    <div style={{
      background: "#1b1326",
      borderRadius: 12,
      padding: 6,
      boxShadow: "0 0 12px #ff4ea340",
      marginTop: "16px",
      marginBottom: "16px"
    }}>
      <div style={{
        height: 12,
        width: `${pct}%`,
        background: "linear-gradient(90deg, #ff4ea3, #7f5cff)",
        borderRadius: 12,
        transition: "0.4s"
      }}></div>

      <div style={{ marginTop: 6, fontSize: "0.8rem", color: "#d5cfee", textAlign: "right" }}>
        Level {level} — {xp}/{xpNeeded} XP
      </div>
    </div>
  );
}
