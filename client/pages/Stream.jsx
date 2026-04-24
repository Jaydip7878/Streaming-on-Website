import { useState, useEffect, useRef } from "react";
import io from "socket.io-client";

const SOCKET_URL = import.meta.env.VITE_SERVER_URL || "http://192.168.1.52:5000";

export default function Live() {
  const [username, setUsername] = useState("");
  const [usernameSet, setUsernameSet] = useState(false);
  const [message, setMessage] = useState("");
  const [chat, setChat] = useState([]);
  const [viewerCount, setViewerCount] = useState(0);
  const [connected, setConnected] = useState(false);
  const socketRef = useRef(null);
  const chatEndRef = useRef(null);
  const chatContainerRef = useRef(null);
  const isMobile = window.innerWidth <= 768;

  // Initialize socket
  useEffect(() => {
    if (!socketRef.current) {
      socketRef.current = io(SOCKET_URL, {
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionDelayMax: 5000,
        reconnectionAttempts: 5
      });

      socketRef.current.on("connect", () => {
        setConnected(true);
        console.log("Connected to server");
      });

      socketRef.current.on("disconnect", () => {
        setConnected(false);
        console.log("Disconnected from server");
      });

      socketRef.current.on("viewer_count", (count) => {
        setViewerCount(count);
      });

      socketRef.current.on("receive_message", (data) => {
        setChat((prev) => [...prev, data]);
      });

      socketRef.current.on("user_joined", (data) => {
        setChat((prev) => [...prev, {
          username: "System",
          text: data.message,
          time: new Date().toLocaleTimeString(),
          isSystem: true
        }]);
      });

      socketRef.current.on("user_left", (data) => {
        setChat((prev) => [...prev, {
          username: "System",
          text: data.message,
          time: new Date().toLocaleTimeString(),
          isSystem: true
        }]);
      });
    }

    return () => {
      // Keep socket alive on unmount
    };
  }, []);

  // Auto scroll chat
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [chat]);

  // Request viewer count periodically
  useEffect(() => {
    if (connected && socketRef.current) {
      socketRef.current.emit("ping");
      const interval = setInterval(() => {
        if (socketRef.current) socketRef.current.emit("ping");
      }, 2000);
      return () => clearInterval(interval);
    }
  }, [connected]);

  const handleSetUsername = (e) => {
    e.preventDefault();
    if (username.trim() && socketRef.current) {
      socketRef.current.emit("set_username", username.trim());
      setUsernameSet(true);
    }
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!message.trim() || !socketRef.current || !usernameSet) return;
    socketRef.current.emit("send_message", { text: message });
    setMessage("");
  };

  // Username dialog
  if (!usernameSet) {
    return (
      <div style={{
        height: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#0a0a0a",
        color: "#fff"
      }}>
        <div style={{
          background: "#111",
          padding: "40px",
          borderRadius: "8px",
          boxShadow: "0 4px 20px rgba(0,0,0,0.5)",
          maxWidth: "400px",
          width: "90%"
        }}>
          <h1 style={{ margin: "0 0 20px 0", fontSize: "24px" }}>📺 Live Stream</h1>
          <p style={{ color: "#999", marginBottom: "20px" }}>Enter your name to start chatting</p>
          <form onSubmit={handleSetUsername}>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your name..."
              style={{
                width: "100%",
                padding: "12px",
                background: "#222",
                color: "#fff",
                border: "1px solid #444",
                borderRadius: "4px",
                fontSize: "16px",
                boxSizing: "border-box",
                marginBottom: "15px"
              }}
              autoFocus
            />
            <button
              type="submit"
              style={{
                width: "100%",
                padding: "12px",
                background: "#1e90ff",
                color: "#fff",
                border: "none",
                borderRadius: "4px",
                fontSize: "16px",
                fontWeight: "bold",
                cursor: "pointer",
                transition: "background 0.2s"
              }}
              onMouseOver={(e) => e.target.style.background = "#1a7dd0"}
              onMouseOut={(e) => e.target.style.background = "#1e90ff"}
            >
              Join Stream
            </button>
          </form>
        </div>
      </div>
    );
  }

  // Main streaming page
  return (
    <div style={{
      height: "100vh",
      display: "flex",
      flexDirection: isMobile ? "column" : "row",
      background: "#0a0a0a",
      color: "#fff",
      gap: 0
    }}>
      {/* Video Player Section */}
      <div style={{
        flex: isMobile ? "0 0 50%" : 1,
        background: "#000",
        display: "flex",
        flexDirection: "column",
        minHeight: 0,
        borderBottom: isMobile ? "1px solid #333" : "1px solid #333"
      }}>
        {/* Video Player Header */}
        <div style={{
          background: "#111",
          padding: "12px 16px",
          borderBottom: "1px solid #333",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center"
        }}>
          <h2 style={{ margin: 0, fontSize: "16px" }}>🎬 Live Stream</h2>
          <div style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            background: "#222",
            padding: "6px 12px",
            borderRadius: "4px",
            fontSize: "14px"
          }}>
            🔴 <span style={{ fontWeight: "bold" }}>{viewerCount}</span> viewers
          </div>
        </div>

        {/* Video Player */}
        <div style={{
          flex: 1,
          background: "#000",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: 0
        }}>
          <iframe
            src="https://www.youtube.com/embed/YOUR_VIDEO_ID"
            width="100%"
            height="100%"
            allowFullScreen
            style={{ border: "none" }}
          />
        </div>

        {/* Stream Info */}
        <div style={{
          background: "#111",
          padding: "12px 16px",
          borderTop: "1px solid #333",
          fontSize: "13px",
          color: "#999"
        }}>
          <p style={{ margin: 0 }}>Watching as: <strong style={{ color: "#fff" }}>{username}</strong></p>
        </div>
      </div>

      {/* Chat Section */}
      <div style={{
        flex: isMobile ? "0 0 50%" : "0 0 350px",
        background: "#111",
        display: "flex",
        flexDirection: "column",
        minHeight: 0,
        borderLeft: isMobile ? "none" : "1px solid #333"
      }}>
        {/* Chat Header */}
        <div style={{
          padding: "12px 16px",
          background: "#0a0a0a",
          borderBottom: "1px solid #333",
          fontSize: "14px",
          fontWeight: "bold"
        }}>
          💬 Live Chat
        </div>

        {/* Connection Status */}
        <div style={{
          padding: "8px 16px",
          background: connected ? "rgba(10, 102, 36, 0.2)" : "rgba(102, 42, 10, 0.2)",
          fontSize: "12px",
          color: connected ? "#0a6624" : "#662a0a",
          borderBottom: "1px solid #333"
        }}>
          {connected ? "🟢 Connected" : "🔴 Disconnected"}
        </div>

        {/* Chat Messages */}
        <div
          ref={chatContainerRef}
          style={{
            flex: 1,
            overflowY: "auto",
            padding: "12px 8px",
            display: "flex",
            flexDirection: "column",
            gap: "8px",
            minHeight: 0
          }}
        >
          {chat.length === 0 ? (
            <div style={{ color: "#666", fontSize: "12px", textAlign: "center", marginTop: "20px" }}>
              No messages yet...
            </div>
          ) : (
            chat.map((msg, i) => (
              <div
                key={`${i}-${msg.time}`}
                style={{
                  padding: "8px 10px",
                  background: msg.isSystem ? "rgba(102, 102, 102, 0.2)" : "#222",
                  borderRadius: "4px",
                  fontSize: "12px",
                  wordWrap: "break-word"
                }}
              >
                {msg.isSystem ? (
                  <span style={{ color: "#999", fontStyle: "italic" }}>{msg.text}</span>
                ) : (
                  <>
                    <span style={{ color: "#1e90ff", fontWeight: "bold" }}>{msg.username}</span>
                    <span style={{ color: "#999" }}> · </span>
                    <span style={{ color: "#888", fontSize: "11px" }}>{msg.time}</span>
                    <div style={{ color: "#fff", marginTop: "4px" }}>{msg.text}</div>
                  </>
                )}
              </div>
            ))
          )}
          <div ref={chatEndRef} />
        </div>

        {/* Chat Input */}
        <form
          onSubmit={handleSendMessage}
          style={{
            display: "flex",
            gap: "6px",
            padding: "8px",
            background: "#0a0a0a",
            borderTop: "1px solid #333"
          }}
        >
          <input
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Send a message..."
            disabled={!connected}
            style={{
              flex: 1,
              padding: "8px 10px",
              background: "#222",
              color: "#fff",
              border: "1px solid #444",
              borderRadius: "4px",
              fontSize: "12px",
              outline: "none",
              WebkitAppearance: "none",
              boxSizing: "border-box"
            }}
          />
          <button
            type="submit"
            disabled={!connected || !message.trim()}
            style={{
              padding: "8px 14px",
              background: connected ? "#1e90ff" : "#666",
              color: "#fff",
              border: "none",
              borderRadius: "4px",
              cursor: connected ? "pointer" : "default",
              fontWeight: "bold",
              fontSize: "12px",
              transition: "background 0.2s"
            }}
            onMouseOver={(e) => {
              if (connected) e.target.style.background = "#1a7dd0";
            }}
            onMouseOut={(e) => {
              if (connected) e.target.style.background = "#1e90ff";
            }}
          >
            Send
          </button>
        </form>
      </div>
    </div>
  );
}
