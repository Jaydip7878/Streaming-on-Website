import { useState, useEffect, useRef } from "react";
import Draggable from "react-draggable";
import io from "socket.io-client";

const SOCKET_URL = import.meta.env.VITE_SERVER_URL || "http://192.168.1.52:5000";

export default function FloatingPlayer() {
  const [min, setMin] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);
  const [showUsernameDialog, setShowUsernameDialog] = useState(false);
  const [username, setUsername] = useState("");
  const [usernameSet, setUsernameSet] = useState(false);
  const [message, setMessage] = useState("");
  const [chat, setChat] = useState([]);
  const [viewerCount, setViewerCount] = useState(0);
  const [connected, setConnected] = useState(false);
  const [windowWidth, setWindowWidth] = useState(typeof window !== "undefined" ? window.innerWidth : 1000);
  const [windowHeight, setWindowHeight] = useState(typeof window !== "undefined" ? window.innerHeight : 1000);
  
  const socketRef = useRef(null);
  const chatContainerRef = useRef(null);
  
  const isMobile = windowWidth <= 768;
  const isSmallMobile = windowWidth <= 480;
  const isVerySmallMobile = windowWidth <= 360;

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      setWindowWidth(window.innerWidth);
      setWindowHeight(window.innerHeight);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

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
        console.log("✓ Connected to server");
      });

      socketRef.current.on("disconnect", () => {
        setConnected(false);
        console.log("✗ Disconnected from server");
      });

      socketRef.current.on("viewer_count", (count) => {
        setViewerCount(count);
      });

      socketRef.current.on("receive_message", (data) => {
        console.log("Message received:", data);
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
  }, []);

  // Auto scroll chat
  useEffect(() => {
    if (chatContainerRef.current) {
      setTimeout(() => {
        chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
      }, 0);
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

  const handleChatClick = () => {
    if (!usernameSet) {
      setShowUsernameDialog(true);
    } else {
      setChatOpen(!chatOpen);
    }
  };

  const handleSetUsername = (e) => {
    e.preventDefault();
    if (username.trim() && socketRef.current) {
      socketRef.current.emit("set_username", username.trim());
      setUsernameSet(true);
      setShowUsernameDialog(false);
      setChatOpen(false);  // Keep chat closed after username set
    }
  };

  const handleSendMessage = (e) => {
    e.preventDefault();
    if (!message.trim() || !socketRef.current || !usernameSet) return;
    console.log("Sending message:", message);
    socketRef.current.emit("send_message", { text: message });
    setMessage("");
  };

  // Calculate responsive dimensions
  const getPlayerDimensions = () => {
    if (isVerySmallMobile) {
      // Very small phones (320px - 360px)
      return {
        width: "100%",
        height: min ? "70px" : (chatOpen ? "calc(100vh - 20px)" : "150px"),
        position: "fixed",
        bottom: "0",
        left: "0",
        right: "0"
      };
    }
    
    if (isSmallMobile) {
      // Small phones (361px - 480px)
      return {
        width: "100%",
        height: min ? "80px" : (chatOpen ? "min(100vh - 60px, 80vh)" : "180px"),
        position: "fixed",
        bottom: "0",
        left: "0",
        right: "0"
      };
    }
    
    if (isMobile) {
      // Tablets/larger phones (481px - 768px)
      return {
        width: "100%",
        height: min ? "100px" : (chatOpen ? "min(100vh - 60px, 80vh)" : "300px"),
        position: "fixed",
        bottom: "0",
        left: "0",
        right: "0"
      };
    }
    
    // Desktop
    return {
      width: min ? "300px" : "700px",
      height: min ? "160px" : (chatOpen ? "calc(100vh - 40px)" : "400px"),
      position: "relative",
      bottom: "auto",
      left: "auto",
      right: "auto"
    };
  };

  const dimensions = getPlayerDimensions();

  const playerElement = (
    <div style={{
      position: dimensions.position,
      bottom: dimensions.bottom,
      left: dimensions.left,
      right: dimensions.right,
      zIndex: 9999,
      width: dimensions.width,
      height: dimensions.height,
      background: "#000",
      display: "flex",
      flexDirection: "column",
      borderRadius: isMobile ? 0 : "8px",
      boxShadow: isMobile ? "0 -2px 10px rgba(0,0,0,0.5)" : "0 2px 10px rgba(0,0,0,0.5)",
      touchAction: "auto",
      cursor: isMobile ? "default" : "move",
      transition: "height 0.3s ease",
      overflow: "hidden"
    }}>
      {/* Video Section */}
      <div style={{
        flex: isMobile && chatOpen ? "0 0 60px" : (isMobile ? 1 : 2),
        position: "relative",
        background: "#000",
        display: "flex",
        flexDirection: "column",
        minHeight: 0,
        overflow: "hidden"
      }}>
        {/* Header */}
        <div 
          className="draggable-handle"
          style={{
            height: isVerySmallMobile ? "26px" : "30px",
            background: "#222",
            borderBottom: "1px solid #333",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            paddingLeft: "8px",
            paddingRight: "8px",
            fontSize: isVerySmallMobile ? "10px" : "12px",
            color: "#999",
            cursor: !isMobile ? "move" : "default",
            userSelect: "none",
            flexShrink: 0
          }}
        >
          <span>📺 Live</span>
          <span style={{
            background: "#0a6624",
            padding: "2px 6px",
            borderRadius: "3px",
            fontSize: isVerySmallMobile ? "9px" : "11px",
            fontWeight: "bold"
          }}>
            🔴 {viewerCount}
          </span>
        </div>

        {/* Video Player */}
        <iframe
          src="https://www.youtube.com/embed/Nlw7H2tyzFI?si=wUlycWH6sfXRU9fR"
          width="100%"
          height="100%"
          allowFullScreen
          style={{ border: "none", flex: 1, minHeight: 0 }}
        />

        {/* Buttons Container */}
        <div style={{
          position: "absolute",
          bottom: "8px",
          right: "8px",
          display: "flex",
          gap: "6px",
          zIndex: 10000
        }}>
          <button 
            onClick={() => setMin(!min)} 
            style={{
              padding: isVerySmallMobile ? "5px 8px" : "8px 10px",
              background: "rgba(0,0,0,0.7)",
              color: "#fff",
              border: "1px solid #666",
              borderRadius: "4px",
              cursor: "pointer",
              fontSize: isVerySmallMobile ? "10px" : "12px",
              fontWeight: "bold",
              minHeight: "36px",
              minWidth: "40px"
            }}
          >
            {min ? "↑" : "−"}
          </button>

          <button 
            onClick={handleChatClick}
            style={{
              padding: isVerySmallMobile ? "5px 8px" : "8px 10px",
              background: chatOpen || showUsernameDialog ? "#1e90ff" : "rgba(0,0,0,0.7)",
              color: "#fff",
              border: "1px solid #666",
              borderRadius: "4px",
              cursor: "pointer",
              fontSize: isVerySmallMobile ? "10px" : "12px",
              fontWeight: "bold",
              minHeight: "36px",
              minWidth: "40px"
            }}
          >
            💬
          </button>
        </div>
      </div>

      {/* Username Dialog */}
      {showUsernameDialog && !usernameSet && (
        <div style={{
          position: "fixed",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          zIndex: 10001,
          background: "#111",
          padding: "12px",
          borderRadius: "6px",
          border: "1px solid #333",
          width: isMobile ? "min(90vw, 280px)" : "300px",
          boxShadow: "0 6px 18px rgba(0,0,0,0.8)"
        }}>
          <form onSubmit={handleSetUsername} style={{ display: "flex", gap: "6px", flexDirection: isMobile ? "column" : "row", alignItems: "stretch" }}>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter your name"
              style={{
                flex: 1,
                padding: "8px 6px",
                background: "#222",
                color: "#fff",
                border: "1px solid #444",
                borderRadius: "4px",
                fontSize: "14px",
                outline: "none",
                boxSizing: "border-box",
                pointerEvents: "auto",
                minHeight: "36px",
                width: "100%"
              }}
              autoFocus
            />
            <button
              type="submit"
              style={{
                padding: "8px 16px",
                background: "#1e90ff",
                color: "#fff",
                border: "none",
                borderRadius: "4px",
                cursor: "pointer",
                fontSize: "14px",
                fontWeight: "bold",
                minHeight: "36px",
                whiteSpace: "nowrap"
              }}
            >
              OK
            </button>
          </form>
        </div>
      )}

      {/* Chat Section */}
      {chatOpen && usernameSet && (
        <div style={{
          width: "100%",
          background: "#111",
          display: "flex",
          flexDirection: "column",
          borderTop: "1px solid #333",
          flex: 1,
          minHeight: 0,
          overflow: "hidden"
        }}>
          {/* Chat Header */}
          <div style={{
            padding: "6px 8px",
            background: "#222",
            borderBottom: "1px solid #333",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexShrink: 0,
            fontSize: isVerySmallMobile ? "10px" : "11px"
          }}>
            <span style={{ color: "#999" }}>💬</span>
            <span style={{ color: "#1e90ff", fontWeight: "bold", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "100px" }}>
              {username}
            </span>
          </div>

          {/* Messages */}
          <div
            ref={chatContainerRef}
            style={{
              flex: 1,
              overflowY: "auto",
              overflowX: "hidden",
              padding: "6px",
              display: "flex",
              flexDirection: "column",
              gap: "4px",
              minHeight: 0
            }}
          >
            {chat.map((msg, i) => (
              <div
                key={i}
                style={{
                  padding: "5px 6px",
                  background: msg.isSystem ? "rgba(102, 102, 102, 0.2)" : "#222",
                  borderRadius: "3px",
                  fontSize: isVerySmallMobile ? "10px" : "11px",
                  wordWrap: "break-word",
                  wordBreak: "break-word",
                  minHeight: "auto"
                }}
              >
                {msg.isSystem ? (
                  <span style={{ color: "#999", fontStyle: "italic" }}>{msg.text}</span>
                ) : (
                  <span>
                    <span style={{ color: "#1e90ff", fontWeight: "bold" }}>{msg.username}</span>
                    <span style={{ color: "#fff" }}>: {msg.text}</span>
                  </span>
                )}
              </div>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={handleSendMessage}
            style={{
              display: "flex",
              gap: "4px",
              padding: "4px",
              background: "#0a0a0a",
              borderTop: "1px solid #333",
              flexShrink: 0,
              minHeight: "40px"
            }}
          >
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleSendMessage(e);
                }
              }}
              placeholder="Msg"
              style={{
                flex: 1,
                padding: "6px",
                background: "#222",
                color: "#fff",
                border: "1px solid #555",
                borderRadius: "4px",
                fontSize: "11px",
                outline: "none",
                boxSizing: "border-box",
                pointerEvents: "auto",
                minHeight: "32px"
              }}
            />
            <button
              type="submit"
              style={{
                padding: "6px 10px",
                background: message.trim() ? "#1e90ff" : "#666",
                color: "#fff",
                border: "none",
                borderRadius: "4px",
                cursor: message.trim() ? "pointer" : "default",
                fontWeight: "bold",
                fontSize: "11px",
                pointerEvents: "auto",
                minHeight: "32px",
                minWidth: "44px"
              }}
            >
              ✓
            </button>
          </form>
        </div>
      )}
    </div>
  );

  if (isMobile) {
    return playerElement;
  }

  return (
    <Draggable handle=".draggable-handle" defaultPosition={{x: 0, y: 0}}>
      {playerElement}
    </Draggable>
  );
}
