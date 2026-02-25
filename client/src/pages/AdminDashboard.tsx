import React, { useEffect, useState } from "react";
import { useUserStore } from "../store/userStore";
import { useLocation } from "wouter";

interface AdminStats {
  users: number;
  sessions: number;
  premium: number;
  timestamp: string;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const email = useUserStore(state => state.email);
  const [location, setLocation] = useLocation();

  // Mock ADMIN access for demonstration (since we can't easily set roles in UI yet)
  // In real app, we'd fetch current user's role.
  // We'll send userId=1 assuming it's the first user created who might have rights.
  
  const load = async () => {
    try {
      const res = await fetch("/api/admin/overview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: 1 }) // Assuming user 1 has ADMIN role
      });
      
      if (!res.ok) {
          const err = await res.json();
          throw new Error(err.error || "Failed to load");
      }
      
      setStats(await res.json());
    } catch (e: any) {
        setError(e.message);
    }
  };

  useEffect(() => { load() }, []);

  if (error) return <div style={{ padding: 20 }}>Error: {error} <br/>(Make sure User 1 has ADMIN role)</div>;
  if (!stats) return <div style={{ padding: 20 }}>Loading Admin Dashboard...</div>;

  return (
    <div style={{ padding: 20 }}>
      <h1>Admin Dashboard</h1>
      <p style={{ opacity: 0.7, marginBottom: 20 }}>Platform Overview</p>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: 20 }}>
          <div style={{ background: "#1b1326", padding: 20, borderRadius: 12 }}>
            <h3>Users</h3>
            <div style={{ fontSize: "2rem", color: "#8B0000" }}>{stats.users}</div>
          </div>
          <div style={{ background: "#1b1326", padding: 20, borderRadius: 12 }}>
            <h3>Sessions</h3>
            <div style={{ fontSize: "2rem", color: "#7f5cff" }}>{stats.sessions}</div>
          </div>
          <div style={{ background: "#1b1326", padding: 20, borderRadius: 12 }}>
            <h3>Premium Subs</h3>
            <div style={{ fontSize: "2rem", color: "#ffd700" }}>{stats.premium}</div>
          </div>
      </div>
    </div>
  );
}
