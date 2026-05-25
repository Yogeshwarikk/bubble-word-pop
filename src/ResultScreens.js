import React from "react";
import { LEVELS } from "./gameData";

export const LevelCompleteScreen = ({ levelIdx, score, onNext, onHome, onReplay }) => {
  const levelData = LEVELS[levelIdx];
  const isLast = levelIdx >= LEVELS.length - 1;
  const stars = score > 500 ? 3 : score > 250 ? 2 : 1;

  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      background: levelData.bgGradient,
      padding: "2rem 1rem",
      textAlign: "center",
    }}>
      <div style={{ animation: "star-pop 0.6s ease", marginBottom: 16 }}>
        <div style={{ fontSize: "clamp(60px, 15vw, 100px)" }}>🎉</div>
      </div>

      <h2 style={{
        fontFamily: "var(--font-head)",
        fontSize: "clamp(28px, 8vw, 52px)",
        fontWeight: 700,
        color: levelData.accentColor,
        marginBottom: 8,
        animation: "fadeInUp 0.6s ease",
      }}>
        Level Complete!
      </h2>

      <p style={{ color: "#9999cc", fontSize: "clamp(14px, 3vw, 18px)", marginBottom: 24 }}>
        {levelData.title} — Amazing work! {levelData.emoji}
      </p>

      {/* Stars */}
      <div style={{ display: "flex", gap: 16, marginBottom: 28, fontSize: "clamp(32px, 10vw, 56px)" }}>
        {[1, 2, 3].map(s => (
          <span key={s} style={{
            opacity: s <= stars ? 1 : 0.2,
            animation: s <= stars ? `star-pop 0.4s ease ${s * 0.15}s both` : "none",
            filter: s <= stars ? "drop-shadow(0 0 10px #fbbf24)" : "none",
          }}>⭐</span>
        ))}
      </div>

      {/* Score card */}
      <div style={{
        background: "rgba(255,255,255,0.06)",
        border: `1.5px solid ${levelData.accentColor}44`,
        borderRadius: 20,
        padding: "20px 40px",
        marginBottom: 32,
        minWidth: 200,
      }}>
        <div style={{ fontSize: 14, color: "#9999cc", fontWeight: 700, letterSpacing: 2, marginBottom: 6 }}>
          SCORE
        </div>
        <div style={{
          fontFamily: "var(--font-head)",
          fontSize: "clamp(40px, 12vw, 64px)",
          fontWeight: 700,
          color: "#fbbf24",
          textShadow: "0 0 20px rgba(251,191,36,0.5)",
        }}>
          {score}
        </div>
      </div>

      {/* Buttons */}
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center" }}>
        <button onClick={onHome} style={{
          background: "rgba(255,255,255,0.08)",
          border: "1px solid rgba(255,255,255,0.2)",
          borderRadius: 50,
          padding: "12px 28px",
          color: "#fff",
          fontSize: 16,
          fontWeight: 700,
          fontFamily: "var(--font-body)",
          cursor: "pointer",
        }}>🏠 Home</button>

        <button onClick={onReplay} style={{
          background: "rgba(255,255,255,0.08)",
          border: `1px solid ${levelData.accentColor}55`,
          borderRadius: 50,
          padding: "12px 28px",
          color: levelData.accentColor,
          fontSize: 16,
          fontWeight: 700,
          fontFamily: "var(--font-body)",
          cursor: "pointer",
        }}>🔄 Replay</button>

        {!isLast && (
          <button onClick={onNext} style={{
            background: `linear-gradient(135deg, ${levelData.accentColor}, #a78bfa)`,
            border: "none",
            borderRadius: 50,
            padding: "14px 36px",
            color: "#fff",
            fontSize: 18,
            fontWeight: 800,
            fontFamily: "var(--font-head)",
            cursor: "pointer",
            boxShadow: `0 0 24px ${levelData.accentColor}55`,
          }}>
            Next Level →
          </button>
        )}

        {isLast && (
          <button onClick={onHome} style={{
            background: "linear-gradient(135deg, #fbbf24, #f472b6)",
            border: "none",
            borderRadius: 50,
            padding: "14px 36px",
            color: "#fff",
            fontSize: 18,
            fontWeight: 800,
            fontFamily: "var(--font-head)",
            cursor: "pointer",
            boxShadow: "0 0 24px rgba(251,191,36,0.4)",
          }}>
            👑 You're a Legend!
          </button>
        )}
      </div>
    </div>
  );
};

export const GameOverScreen = ({ score, levelIdx, onRetry, onHome }) => {
  const levelData = LEVELS[levelIdx];
  return (
    <div style={{
      minHeight: "100vh",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      background: "radial-gradient(ellipse at 50% 50%, #1f0010 0%, #0d0d1f 60%)",
      padding: "2rem 1rem",
      textAlign: "center",
    }}>
      <div style={{ fontSize: "clamp(60px, 15vw, 100px)", marginBottom: 16, animation: "fadeInUp 0.5s ease" }}>⏰</div>
      <h2 style={{
        fontFamily: "var(--font-head)",
        fontSize: "clamp(28px, 8vw, 52px)",
        fontWeight: 700,
        color: "#ef4444",
        marginBottom: 8,
      }}>Time's Up!</h2>
      <p style={{ color: "#9999cc", fontSize: 16, marginBottom: 24 }}>
        Don't worry — try again! 💪
      </p>
      <div style={{
        background: "rgba(239,68,68,0.1)",
        border: "1.5px solid rgba(239,68,68,0.3)",
        borderRadius: 20,
        padding: "20px 40px",
        marginBottom: 32,
      }}>
        <div style={{ fontSize: 12, color: "#9999cc", fontWeight: 700, letterSpacing: 2 }}>FINAL SCORE</div>
        <div style={{ fontFamily: "var(--font-head)", fontSize: "clamp(40px, 12vw, 64px)", fontWeight: 700, color: "#fbbf24" }}>{score}</div>
      </div>
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", justifyContent: "center" }}>
        <button onClick={onHome} style={{
          background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.2)",
          borderRadius: 50, padding: "12px 28px", color: "#fff", fontSize: 16,
          fontWeight: 700, fontFamily: "var(--font-body)", cursor: "pointer",
        }}>🏠 Home</button>
        <button onClick={onRetry} style={{
          background: "linear-gradient(135deg, #7c3aed, #a78bfa)", border: "none",
          borderRadius: 50, padding: "14px 36px", color: "#fff", fontSize: 18,
          fontWeight: 800, fontFamily: "var(--font-head)", cursor: "pointer",
          boxShadow: "0 0 24px rgba(167,139,250,0.4)",
        }}>🔄 Try Again</button>
      </div>
    </div>
  );
};
