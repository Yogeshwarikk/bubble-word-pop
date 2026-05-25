import React, { useState } from "react";
import { BUBBLE_COLORS } from "./gameData";

const Bubble = ({ bubble, onClick, isTarget, isHinted }) => {
  const [hovered, setHovered] = useState(false);
  const color = BUBBLE_COLORS[bubble.colorIdx % BUBBLE_COLORS.length];
  const size = bubble.size || 70;
  const floatDelay = bubble.floatDelay || 0;

  const handleClick = () => {
    if (bubble.popped) return;
    onClick(bubble);
  };

  const highlighted = isHinted || isTarget;

  return (
    <div
      onClick={handleClick}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onTouchStart={() => setHovered(true)}
      onTouchEnd={() => setHovered(false)}
      style={{
        position: "absolute",
        left: bubble.x,
        top: bubble.y,
        width: size,
        height: size,
        cursor: bubble.popped ? "default" : "pointer",
        animation: bubble.popped
          ? "pop-burst 0.35s ease forwards"
          : `float ${3 + floatDelay}s ease-in-out infinite`,
        animationDelay: `${floatDelay}s`,
        transition: "transform 0.12s",
        transform: hovered && !bubble.popped ? "scale(1.15)" : "scale(1)",
        zIndex: hovered ? 20 : isHinted ? 15 : 1,
        userSelect: "none",
        WebkitTapHighlightColor: "transparent",
      }}
    >
      <svg width={size} height={size} viewBox="0 0 100 100">
        <defs>
          <radialGradient id={`grad-${bubble.id}`} cx="35%" cy="30%" r="65%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.4)" />
            <stop offset="40%" stopColor={color.fill} stopOpacity="0.9" />
            <stop offset="100%" stopColor={color.fill} stopOpacity="1" />
          </radialGradient>
          <filter id={`glow-${bubble.id}`}>
            <feGaussianBlur stdDeviation={isHinted ? "5" : "3"} result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Hint pulsing outer ring */}
        {isHinted && !bubble.popped && (
          <>
            <circle cx="50" cy="50" r="47"
              fill="none" stroke="#ffffff" strokeWidth="2.5"
              opacity="0.9"
              style={{ animation: "pulse-ring 0.8s ease-out infinite" }}
            />
            <circle cx="50" cy="50" r="47"
              fill="none" stroke={color.glow} strokeWidth="4"
              opacity="0.5"
              style={{ animation: "pulse-ring 0.8s ease-out infinite 0.2s" }}
            />
          </>
        )}

        {/* Normal target ring */}
        {isTarget && !isHinted && !bubble.popped && (
          <circle cx="50" cy="50" r="46"
            fill="none" stroke={color.glow} strokeWidth="2"
            opacity="0.5"
            style={{ animation: "pulse-ring 1.4s ease-out infinite" }}
          />
        )}

        {/* Main bubble body */}
        <circle
          cx="50" cy="50" r="44"
          fill={`url(#grad-${bubble.id})`}
          stroke={isHinted ? "#ffffff" : color.stroke}
          strokeWidth={isHinted ? "3" : isTarget ? "2.5" : "1.5"}
          filter={`url(#glow-${bubble.id})`}
        />

        {/* Shine */}
        <ellipse cx="36" cy="30" rx="12" ry="8" fill="rgba(255,255,255,0.45)" />
        <ellipse cx="28" cy="26" rx="5" ry="3" fill="rgba(255,255,255,0.65)" />

        {/* Letter */}
        {!bubble.popped && (
          <text
            x="50" y="60"
            textAnchor="middle"
            fontFamily="'Fredoka', sans-serif"
            fontWeight="700"
            fontSize={size < 60 ? "32" : "36"}
            fill={isHinted ? "#ffffff" : "white"}
          >
            {bubble.letter}
          </text>
        )}
      </svg>

      {/* Hint arrow bouncing down */}
      {isHinted && !bubble.popped && (
        <div style={{
          position: "absolute",
          top: -28,
          left: "50%",
          transform: "translateX(-50%)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 1,
          animation: "float 0.6s ease-in-out infinite",
          pointerEvents: "none",
        }}>
          <div style={{
            background: "#fbbf24",
            color: "#000",
            fontSize: 9,
            fontWeight: 900,
            padding: "2px 8px",
            borderRadius: 20,
            whiteSpace: "nowrap",
            fontFamily: "var(--font-body)",
            boxShadow: "0 0 12px #fbbf24",
            letterSpacing: 0.5,
          }}>
            💡 HERE!
          </div>
          <div style={{ color: "#fbbf24", fontSize: 10, lineHeight: 1 }}>▼</div>
        </div>
      )}
    </div>
  );
};

export default Bubble;
