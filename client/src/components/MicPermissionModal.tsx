import React, { useEffect, useState } from "react";

export default function MicPermissionModal() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (navigator.permissions && navigator.permissions.query) {
        navigator.permissions.query({ name: "microphone" as PermissionName }).then(res => {
        if (res.state !== "granted") setShow(true);
        });
    } else {
        // Fallback for browsers not supporting permissions API fully
        setShow(true); 
    }
  }, []);

  if (!show) return null;

  return (
    <div style={{
      background: "rgba(0,0,0,0.6)",
      position: "fixed",
      top: 0, left: 0, right: 0, bottom: 0,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      zIndex: 9999
    }}>
      <div style={{
        background: "#1b1326",
        padding: 30,
        borderRadius: 18,
        maxWidth: 360,
        textAlign: "center"
      }}>
        <h2 style={{ marginTop: 0 }}>Please Enable Your Microphone</h2>
        <p>Saphira needs to hear you to give you a Sacred Rizz score.</p>
        <button 
            onClick={() => setShow(false)}
            style={{
                background: "#ff4ea3",
                border: "none",
                padding: "10px 20px",
                borderRadius: "8px",
                color: "white",
                cursor: "pointer",
                marginTop: "10px"
            }}
        >
            Okay
        </button>
      </div>
    </div>
  );
}
