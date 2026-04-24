import { useState, useEffect } from "react";

export default function Home() {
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
    <div style={{ 
      color: "#fff",
      maxWidth: "100%"
    }}>
      <h1>🏠 Home Page</h1>
      <p>Welcome to the Live Stream Chat App!</p>
      <div style={{
        background: "#222",
        padding: isMobile ? "15px" : "20px",
        borderRadius: "8px",
        marginTop: "20px"
      }}>
        <h2>Features:</h2>
        <ul style={{ paddingLeft: isMobile ? "20px" : "30px" }}>
          <li>✅ Real-time chat with Socket.IO</li>
          <li>✅ Embedded YouTube player</li>
          <li>✅ Draggable player window (desktop)</li>
          <li>✅ Responsive mobile design</li>
          <li>✅ Persist across all pages</li>
        </ul>
      </div>
      <p style={{ marginTop: "20px", color: "#999" }}>
        👉 The floating player should stay visible when you navigate to other pages!
      </p>
    </div>
  );
}
