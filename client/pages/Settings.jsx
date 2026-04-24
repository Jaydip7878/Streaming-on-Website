import { useState, useEffect } from "react";

export default function Settings() {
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
      <h1>⚙️ Settings Page</h1>
      <p>Configuration and preferences.</p>
      <div style={{
        background: "#222",
        padding: isMobile ? "15px" : "20px",
        borderRadius: "8px",
        marginTop: "20px"
      }}>
        <h2>Server Configuration:</h2>
        <div style={{ 
          background: "#111", 
          padding: isMobile ? "10px" : "12px", 
          borderRadius: "4px", 
          marginTop: "10px",
          wordBreak: "break-word",
          overflowX: "auto"
        }}>
          <p style={{ margin: "8px 0" }}><strong>Server URL:</strong> <span style={{ fontSize: isMobile ? "12px" : "14px", color: "#aaa" }}>{import.meta.env.VITE_SERVER_URL || "http://192.168.1.52:5000"}</span></p>
          <p style={{ margin: "8px 0" }}><strong>Socket Status:</strong> <span style={{ fontSize: isMobile ? "12px" : "14px", color: "#aaa" }}>Check console for connection logs</span></p>
        </div>
      </div>
      <div style={{
        background: "#222",
        padding: isMobile ? "15px" : "20px",
        borderRadius: "8px",
        marginTop: "20px"
      }}>
        <h2>Customize:</h2>
        <p>Edit the .env file in the client folder to change the server URL:</p>
        <code style={{
          background: "#111",
          padding: isMobile ? "10px 8px" : "12px 10px",
          display: "block",
          borderRadius: "4px",
          marginTop: "10px",
          fontSize: isMobile ? "12px" : "13px",
          overflowX: "auto",
          wordBreak: "break-word"
        }}>
          VITE_SERVER_URL=http://your-ip:5000
        </code>
      </div>
    </div>
  );
}
