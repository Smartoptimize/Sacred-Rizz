const API_BASE = "/api";

export const api = {
  login: (email: string) =>
    fetch(`${API_BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email })
    }).then(res => res.json()),

  getScores: (email: string) =>
    fetch(`${API_BASE}/scores/${email}`).then(res => res.json()),

  getMockScore: (email: string) =>
    fetch(`${API_BASE}/scores/mock`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email })
    }).then(res => res.json())
};
