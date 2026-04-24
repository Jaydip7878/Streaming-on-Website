import { useState, useEffect } from "react";

export default function About() {
  const [windowWidth, setWindowWidth] = useState(typeof window !== "undefined" ? window.innerWidth : 1000);
  const isMobile = windowWidth <= 768;

  useEffect(() => {
    const handleResize = () => {
      setWindowWidth(window.innerWidth);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <div style={{ color: "#fff", maxWidth: "100%" }}>
      <h1>ℹ️ About Page</h1>
      <p>Learn more about this live stream chat application.</p>
      <div style={{
        background: "#222",
        padding: isMobile ? "15px" : "20px",
        borderRadius: "8px",
        marginTop: "20px"
      }}>
        <h2>How it Works:</h2>
        <ol style={{ paddingLeft: isMobile ? "20px" : "30px" }}>
          <li>Server broadcasts messages to all connected clients</li>
          <li>Client connects via WebSocket (Socket.IO)</li>
          <li>Messages sync in real-time across all devices</li>
          <li>Player persists across page navigation</li>
        </ol>
      </div>
      <div style={{
        background: "#1a3a1a",
        padding: isMobile ? "15px" : "20px",
        borderRadius: "8px",
        marginTop: "20px"
      }}>
        <h3>✅ Test:</h3>
        <p>Try navigating between pages - the floating player should stay visible!</p>
      </div>
    </div>
  );
}
