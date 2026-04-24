import { useState, useRef, useEffect } from "react";

export default function ChatPanel({ socket, connected, chat, setChat }) {
  const [message, setMessage] = useState("");
  const [windowWidth, setWindowWidth] = useState(typeof window !== "undefined" ? window.innerWidth : 1000);
  const chatEndRef = useRef(null);
  const chatContainerRef = useRef(null);
  
  const isMobile = windowWidth <= 768;

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      setWindowWidth(window.innerWidth);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Auto scroll to bottom when new messages arrive (chat container only)
  useEffect(() => {
    if (chatContainerRef.current && chatEndRef.current) {
      // Scroll only the chat container, not the whole page
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [chat]);

  const sendMessage = (e) => {
    e?.preventDefault();
    if (!message.trim() || !socket) return;
    const msgData = { text: message, time: new Date().toLocaleTimeString() };
    socket.emit("send_message", msgData);
    setMessage("");
  };

  return (
    <div style={{ 
      color: "#fff",
      display: "flex",
      flexDirection: "column",
      height: "100%",
      fontSize: isMobile ? "13px" : "14px",
      pointerEvents: "auto",
      touchAction: "auto",
      WebkitUserSelect: "text",
      userSelect: "text"
    }}>
      {/* Status Indicator */}
      <div style={{
        padding: isMobile ? "6px" : "8px",
        fontSize: isMobile ? "11px" : "12px",
        background: connected ? "#0a6624" : "#662a0a",
        textAlign: "center",
        borderBottom: "1px solid #333",
        pointerEvents: "auto",
        minHeight: "32px",
        display: "flex",
        alignItems: "center",
        justifyContent: "center"
      }}>
        {connected ? "🟢 Connected" : "🔴 Disconnected"}
      </div>

      {/* Chat Messages */}
      <div 
        ref={chatContainerRef}
        style={{ 
          flex: 1,
          overflowY: "auto",
          overflowX: "hidden",
          padding: isMobile ? "8px 6px" : "10px 8px",
          display: "flex",
          flexDirection: "column",
          gap: "6px",
          pointerEvents: "auto",
          scrollBehavior: "smooth",
          WebkitOverflowScrolling: "touch"
        }}
      >
        {chat.length === 0 ? (
          <div style={{ color: "#999", fontSize: isMobile ? "11px" : "12px", marginTop: "20px" }}>
            No messages yet...
          </div>
        ) : (
          chat.map((msg, i) => (
            <div 
              key={`${i}-${msg.time}`}
              style={{
                padding: "6px 8px",
                background: "#222",
                borderRadius: "4px",
                wordWrap: "break-word",
                wordBreak: "break-word",
                fontSize: isMobile ? "12px" : "13px",
                pointerEvents: "auto",
                minHeight: "32px",
                display: "flex",
                alignItems: "flex-start",
                gap: "4px"
              }}
            >
              <span style={{ color: "#888", fontSize: isMobile ? "10px" : "11px", flexShrink: 0 }}>{msg.time}</span>
              <span style={{ color: "#fff", flex: 1 }}>{msg.text}</span>
            </div>
          ))
        )}
        {/* Invisible element to reference */}
        <div ref={chatEndRef} />
      </div>

      {/* Input Area */}
      <form 
        onSubmit={sendMessage}
        style={{
          display: "flex",
          gap: isMobile ? "4px" : "6px",
          padding: isMobile ? "6px" : "8px",
          borderTop: "1px solid #333",
          background: "#111",
          pointerEvents: "auto",
          touchAction: "auto",
          flexWrap: isMobile ? "wrap" : "nowrap",
          minHeight: "44px"
        }}
      >
        <input 
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Type message..."
          disabled={!connected}
          style={{
            flex: 1,
            padding: isMobile ? "8px 6px" : "10px 8px",
            background: "#222",
            color: "#fff",
            border: "1px solid #444",
            borderRadius: "4px",
            fontSize: isMobile ? "13px" : "14px",
            outline: "none",
            minHeight: "40px",
            WebkitAppearance: "none",
            boxSizing: "border-box",
            pointerEvents: "auto",
            touchAction: "auto",
            WebkitUserSelect: "text",
            userSelect: "text",
            width: isMobile ? "100%" : "auto"
          }}
        />
        <button 
          type="submit"
          disabled={!connected || !message.trim()}
          onClick={sendMessage}
          style={{
            padding: isMobile ? "8px 10px" : "10px 16px",
            background: connected ? "#1e90ff" : "#666",
            color: "#fff",
            border: "none",
            borderRadius: "4px",
            cursor: connected ? "pointer" : "default",
            fontWeight: "bold",
            fontSize: isMobile ? "12px" : "13px",
            minHeight: "40px",
            minWidth: isMobile ? "60px" : "70px",
            transition: "background 0.2s",
            pointerEvents: "auto",
            touchAction: "manipulation",
            whiteSpace: "nowrap"
          }}
        >
          {isMobile ? "Send" : "Send"}
        </button>
      </form>
    </div>
  );
}
