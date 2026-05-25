import React from "react";
import { LEVELS } from "./gameData";

const HomeScreen = ({ onStart, highScores }) => {
  return (
    <div style={{
      minHeight: "100dvh",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      padding: "clamp(16px, 4vw, 40px) clamp(12px, 4vw, 24px)",
      background: "radial-gradient(ellipse at 50% 30%, #1a0a40 0%, #0d0d1f 60%)",
      position: "relative",
      overflow: "hidden",
    }}>
      {/* BG decorative bubbles */}
      {[...Array(7)].map((_, i) => (
        <div key={i} style={{
          position: "absolute",
          width: 30 + i * 18,
          height: 30 + i * 18,
          borderRadius: "50%",
          background: `rgba(167,139,250,${0.03 + i * 0.01})`,
          border: "1px solid rgba(167,139,250,0.07)",
          left: `${(i * 137) % 88}%`,
          top: `${(i * 97) % 83}%`,
          animation: `float ${4 + i}s ease-in-out infinite`,
          animationDelay: `${i * 0.5}s`,
          pointerEvents: "none",
        }} />
      ))}

      {/* Logo */}
      <div style={{ textAlign: "center", marginBottom: "clamp(20px, 5vw, 36px)", animation: "fadeInUp 0.55s ease" }}>
        <div style={{ fontSize: "clamp(44px, 14vw, 80px)", marginBottom: 6 }}>🫧</div>
        <h1 style={{
          fontFamily: "var(--font-head)",
          fontSize: "clamp(28px, 9vw, 64px)",
          fontWeight: 700,
          background: "linear-gradient(135deg, #a78bfa, #60e0b0, #f472b6)",
          backgroundClip: "text",
          WebkitBackgroundClip: "text",
          WebkitTextFillColor: "transparent",
          backgroundSize: "200% auto",
          animation: "shimmer 3s linear infinite",
          lineHeight: 1.1,
        }}>
          Bubble Word Pop
        </h1>
        <p style={{
          color: "#9999cc",
          fontSize: "clamp(12px, 3.5vw, 17px)",
          marginTop: 10,
          fontWeight: 600,
        }}>
          Find letters → Spell words → Pop bubbles! 🎯
        </p>
      </div>

      {/* Level grid */}
      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(clamp(110px, 28vw, 148px), 1fr))",
        gap: "clamp(8px, 2vw, 14px)",
        width: "100%",
        maxWidth: 580,
        marginBottom: "clamp(20px, 5vw, 32px)",
        animation: "fadeInUp 0.75s ease",
      }}>
        {LEVELS.map((lvl, i) => (
          <button
            key={i}
            onClick={() => onStart(i)}
            style={{
              background: "rgba(255,255,255,0.04)",
              border: `1.5px solid ${lvl.accentColor}2a`,
              borderRadius: 16,
              padding: "clamp(10px, 3vw, 16px) 8px",
              cursor: "pointer",
              color: "var(--text)",
              fontFamily: "var(--font-body)",
              transition: "all 0.2s",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 5,
              WebkitTapHighlightColor: "transparent",
            }}
            onMouseEnter={e => {
              e.currentTarget.style.background = `${lvl.accentColor}16`;
              e.currentTarget.style.borderColor = lvl.accentColor;
              e.currentTarget.style.transform = "translateY(-3px)";
            }}
            onMouseLeave={e => {
              e.currentTarget.style.background = "rgba(255,255,255,0.04)";
              e.currentTarget.style.borderColor = `${lvl.accentColor}2a`;
              e.currentTarget.style.transform = "translateY(0)";
            }}
          >
            <span style={{ fontSize: "clamp(22px, 6vw, 32px)" }}>{lvl.emoji}</span>
            <span style={{ fontSize: "clamp(10px, 2.8vw, 13px)", fontWeight: 800, color: lvl.accentColor }}>
              Level {lvl.level}
            </span>
            <span style={{ fontSize: "clamp(10px, 2.5vw, 12px)", fontWeight: 700, color: "#fff" }}>{lvl.title}</span>
            <span style={{ fontSize: "clamp(9px, 2.2vw, 11px)", color: "#9999cc", textAlign: "center", lineHeight: 1.3 }}>
              {lvl.description}
            </span>
            {highScores[i] > 0 && (
              <span style={{ fontSize: "clamp(9px, 2.5vw, 11px)", color: "#fbbf24", fontWeight: 700 }}>
                ⭐ {highScores[i]}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* CTA */}
      <button
        onClick={() => onStart(0)}
        style={{
          background: "linear-gradient(135deg, #7c3aed, #a78bfa)",
          border: "none", borderRadius: 50,
          padding: "clamp(12px, 3.5vw, 16px) clamp(32px, 10vw, 52px)",
          fontSize: "clamp(16px, 5vw, 22px)",
          fontWeight: 800, fontFamily: "var(--font-head)",
          color: "#fff", cursor: "pointer",
          boxShadow: "0 0 28px rgba(167,139,250,0.38)",
          animation: "wobble 2.2s ease-in-out infinite",
          WebkitTapHighlightColor: "transparent",
        }}
        onMouseEnter={e => { e.currentTarget.style.animationPlayState = "paused"; e.currentTarget.style.transform = "scale(1.06)"; }}
        onMouseLeave={e => { e.currentTarget.style.animationPlayState = "running"; e.currentTarget.style.transform = "scale(1)"; }}
      >
        🚀 Start Playing!
      </button>

      <p style={{ color: "#333355", fontSize: "clamp(10px, 2.5vw, 12px)", marginTop: 20, fontWeight: 600 }}>
        💡 3 hints per level · Find letters in order!
      </p>
    </div>
  );
};

export default HomeScreen;
