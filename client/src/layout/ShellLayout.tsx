import React from "react";
import { Link } from "wouter";
import { theme } from "../theme";

export default function ShellLayout({ children }: { children: React.ReactNode }) {
  return (
    <div style={{
      background: theme.colors.bg,
      color: theme.colors.text,
      minHeight: "100vh",
      display: "flex",
      flexDirection: "column",
      fontFamily: "Inter, sans-serif"
    }}>
      
      <nav style={{
        padding: "16px 24px",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        background: "#110B1A",
        borderBottom: "1px solid rgba(255,255,255,0.12)"
      }}>
        <div style={{ fontWeight: "600", letterSpacing: "0.1em", fontSize: "1.2rem" }}>
          Sacred Rizz
        </div>

        <div style={{ display:"flex", gap:"20px", fontSize: "0.9rem" }}>
          <Link href="/">
            <a style={{ textDecoration: "none", color: "inherit" }}>Home</a>
          </Link>
          <Link href="/score">
            <a style={{ textDecoration: "none", color: "inherit" }}>Get Your Rizz Score</a>
          </Link>
          <Link href="/profile">
            <a style={{ textDecoration: "none", color: "inherit" }}>Profile</a>
          </Link>
          <Link href="/achievements">
            <a style={{ textDecoration: "none", color: "inherit" }}>Achievements</a>
          </Link>
          <Link href="/premium">
            <a style={{ textDecoration: "none", color: "inherit" }}>Amara Collective</a>
          </Link>
        </div>
      </nav>

      <main style={{ padding:"28px", flex:1 }}>
        {children}
      </main>
    </div>
  );
}
