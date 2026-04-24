import { useState, useEffect } from "react";
import FloatingPlayer from "./FloatingPlayer.jsx";
import Home from "./pages/Home.jsx";
import About from "./pages/About.jsx";
import Settings from "./pages/Settings.jsx";

export default function App() {
  const [currentPage, setCurrentPage] = useState("home");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [windowWidth, setWindowWidth] = useState(typeof window !== "undefined" ? window.innerWidth : 1000);
  
  const isMobile = windowWidth <= 768;

  // Handle window resize
  useEffect(() => {
    const handleResize = () => {
      setWindowWidth(window.innerWidth);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const renderPage = () => {
    switch(currentPage) {
      case "home":
        return <Home />;
      case "about":
        return <About />;
      case "settings":
        return <Settings />;
      default:
        return <Home />;
    }
  };

  const NavLink = ({ name, label, icon }) => (
    <button
      onClick={() => {
        setCurrentPage(name);
        setMobileMenuOpen(false);
      }}
      style={{
        color: "#fff",
        padding: "10px 16px",
        background: currentPage === name ? "#1e90ff" : "#222",
        border: "none",
        borderRadius: "4px",
        cursor: "pointer",
        fontSize: isMobile ? "14px" : "14px",
        transition: "background 0.2s",
        width: isMobile ? "100%" : "auto",
        textAlign: "left"
      }}
      onMouseOver={(e) => {
        if (currentPage !== name && !isMobile) e.target.style.background = "#333";
      }}
      onMouseOut={(e) => {
        if (currentPage !== name && !isMobile) e.target.style.background = "#222";
      }}
    >
      {icon} {label}
    </button>
  );

  return (
    <div style={{ background: "#0a0a0a", minHeight: "100vh", color: "#fff", display: "flex", flexDirection: "column" }}>
      {/* Navigation Bar */}
      <nav style={{
        background: "#111",
        padding: isMobile ? "12px 15px" : "15px 20px",
        borderBottom: "1px solid #333",
        display: "flex",
        gap: "20px",
        alignItems: "center",
        justifyContent: "space-between",
        flexWrap: "wrap"
      }}>
        <h1 style={{ margin: 0, fontSize: isMobile ? "16px" : "18px", whiteSpace: "nowrap" }}>📺 Live Stream</h1>
        
        {/* Hamburger Menu Button (Mobile) */}
        {isMobile && (
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            style={{
              background: "none",
              border: "none",
              color: "#fff",
              fontSize: "24px",
              cursor: "pointer",
              padding: "4px 8px",
              display: "flex",
              alignItems: "center"
            }}
          >
            ☰
          </button>
        )}

        {/* Desktop Navigation */}
        {!isMobile && (
          <div style={{ display: "flex", gap: "12px" }}>
            <NavLink name="home" label="Home" icon="🏠" />
            <NavLink name="about" label="About" icon="ℹ️" />
            <NavLink name="settings" label="Settings" icon="⚙️" />
          </div>
        )}
      </nav>

      {/* Mobile Navigation Menu */}
      {isMobile && mobileMenuOpen && (
        <div style={{
          background: "#222",
          borderBottom: "1px solid #333",
          display: "flex",
          flexDirection: "column",
          gap: "8px",
          padding: "12px 15px"
        }}>
          <NavLink name="home" label="Home" icon="🏠" />
          <NavLink name="about" label="About" icon="ℹ️" />
          <NavLink name="settings" label="Settings" icon="⚙️" />
        </div>
      )}

      {/* Page Content */}
      <div style={{ 
        padding: isMobile ? "15px 12px" : "20px",
        flex: 1,
        maxWidth: "1200px",
        width: "100%",
        margin: "0 auto"
      }}>
        {renderPage()}
      </div>

      {/* Floating Player with Chat */}
      <FloatingPlayer />
    </div>
  );
}
