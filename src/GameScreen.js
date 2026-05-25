import React, { useState, useEffect, useCallback, useRef } from "react";
import Bubble from "./Bubble";
import { LEVELS, BUBBLE_COLORS } from "./gameData";

const MAX_HINTS = 3;

function generateBubbles(word, levelData, areaW, areaH) {
  const allLetters = word.split("");
  const extras = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("")
    .filter(l => !allLetters.includes(l));
  const shuffledExtras = extras.sort(() => Math.random() - 0.5);
  const totalBubbles = Math.max(levelData.bubbleCount, allLetters.length + 6);
  const pool = [...allLetters];
  for (let i = pool.length; i < totalBubbles; i++) {
    pool.push(shuffledExtras[i % shuffledExtras.length]);
  }
  const shuffled = pool.sort(() => Math.random() - 0.5);

  const bubbles = [];
  const isMobile = areaW < 420;
  const size = isMobile ? 52 : areaW < 600 ? 60 : 70;
  const padding = size / 2 + 8;
  let attempts = 0;

  for (let i = 0; i < shuffled.length; i++) {
    let placed = false;
    while (!placed && attempts < 300) {
      attempts++;
      const x = padding + Math.random() * (areaW - size - padding * 2);
      const y = padding + Math.random() * (areaH - size - padding * 2);
      const overlap = bubbles.some(b =>
        Math.hypot(b.x - x, b.y - y) < size + 6
      );
      if (!overlap) {
        bubbles.push({
          id: `b-${i}-${Date.now()}`,
          letter: shuffled[i],
          x, y, size,
          colorIdx: Math.floor(Math.random() * BUBBLE_COLORS.length),
          floatDelay: Math.random() * 3,
          popped: false,
        });
        placed = true;
      }
    }
  }
  return bubbles;
}

const GameScreen = ({ levelIdx, onLevelComplete, onGameOver, onBack, score, setScore }) => {
  const levelData = LEVELS[levelIdx];
  const areaRef = useRef(null);
  const [areaSize, setAreaSize] = useState({ w: 360, h: 340 });
  const [wordList] = useState(() => [...levelData.words].sort(() => Math.random() - 0.5));
  const [wordIdx, setWordIdx] = useState(0);
  const [bubbles, setBubbles] = useState([]);
  const [found, setFound] = useState([]);
  const [timeLeft, setTimeLeft] = useState(levelData.timeLimit);
  const [wordScore, setWordScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [flashMsg, setFlashMsg] = useState(null);
  const [wordsCompleted, setWordsCompleted] = useState(0);
  const [hintsLeft, setHintsLeft] = useState(MAX_HINTS);
  const [hintActive, setHintActive] = useState(false);
  const [hintedBubbleId, setHintedBubbleId] = useState(null);

  const currentWord = wordList[wordIdx] || "";
  const nextLetter = currentWord[found.length] || "";

  // Measure arena
  useEffect(() => {
    const measure = () => {
      if (areaRef.current) {
        const { width, height } = areaRef.current.getBoundingClientRect();
        setAreaSize({ w: Math.max(width, 280), h: Math.max(height, 260) });
      }
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (areaRef.current) ro.observe(areaRef.current);
    return () => ro.disconnect();
  }, []);

  // Init bubbles when word/area ready
  useEffect(() => {
    if (currentWord && areaSize.w > 100) {
      setBubbles(generateBubbles(currentWord, levelData, areaSize.w, areaSize.h));
      setFound([]);
      setHintActive(false);
      setHintedBubbleId(null);
    }
  }, [wordIdx, areaSize.w, areaSize.h]);

  // Keep a ref to score to avoid stale closure in timer
  const scoreRef = React.useRef(score);
  useEffect(() => { scoreRef.current = score; }, [score]);

  // Timer
  useEffect(() => {
    if (timeLeft <= 0) { onGameOver(scoreRef.current); return; }
    const t = setTimeout(() => setTimeLeft(p => p - 1), 1000);
    return () => clearTimeout(t);
  }, [timeLeft]);

  // Auto-clear hint after 2.5s
  useEffect(() => {
    if (!hintActive) return;
    const t = setTimeout(() => {
      setHintActive(false);
      setHintedBubbleId(null);
    }, 2500);
    return () => clearTimeout(t);
  }, [hintActive]);

  const showFlash = (msg, color) => {
    setFlashMsg({ msg, color });
    setTimeout(() => setFlashMsg(null), 900);
  };

  const handleHint = () => {
    if (hintsLeft <= 0 || hintActive) return;
    // Find a bubble with the next letter
    const targets = bubbles.filter(b => !b.popped && b.letter === nextLetter);
    if (targets.length === 0) return;
    const pick = targets[Math.floor(Math.random() * targets.length)];
    setHintedBubbleId(pick.id);
    setHintActive(true);
    setHintsLeft(p => p - 1);
  };

  const handleBubbleClick = useCallback((bubble) => {
    if (bubble.letter !== nextLetter) {
      setCombo(0);
      showFlash("Wrong! 😅", "#ef4444");
      return;
    }

    // Clear hint if used
    if (hintActive && bubble.id === hintedBubbleId) {
      setHintActive(false);
      setHintedBubbleId(null);
    }

    const newFound = [...found, bubble.letter];
    setFound(newFound);
    setBubbles(prev => prev.map(b => b.id === bubble.id ? { ...b, popped: true } : b));

    const pts = 10 + combo * 5;
    setWordScore(p => p + pts);
    setCombo(p => p + 1);

    if (newFound.length === currentWord.length) {
      const bonus = Math.round(timeLeft * 2);
      const total = wordScore + pts + bonus;
      setScore(p => p + total);
      setWordsCompleted(p => p + 1);
      showFlash(`🎉 +${total} pts!`, "#60e0b0");
      setTimeout(() => {
        const nextIdx = wordIdx + 1;
        if (nextIdx >= wordList.length) {
          onLevelComplete(score + total);
        } else {
          setWordIdx(nextIdx);
          setWordScore(0);
          setCombo(0);
        }
      }, 1000);
    } else {
      showFlash(`+${pts} ✓`, levelData.accentColor);
    }
  }, [nextLetter, found, currentWord, wordIdx, combo, wordScore, timeLeft, score, hintActive, hintedBubbleId]);

  const timerPct = (timeLeft / levelData.timeLimit) * 100;
  const timerColor = timerPct > 50 ? "#60e0b0" : timerPct > 25 ? "#fbbf24" : "#ef4444";

  return (
    <div style={{
      minHeight: "100dvh",
      display: "flex",
      flexDirection: "column",
      background: levelData.bgGradient,
      padding: "8px 10px",
      gap: 8,
      maxWidth: 700,
      margin: "0 auto",
      width: "100%",
    }}>

      {/* ── Top bar ── */}
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <button onClick={onBack} style={{
          background: "rgba(255,255,255,0.08)",
          border: "1px solid rgba(255,255,255,0.14)",
          borderRadius: 10, color: "#fff",
          padding: "7px 12px", cursor: "pointer",
          fontFamily: "var(--font-body)", fontSize: 13, fontWeight: 700,
          flexShrink: 0,
        }}>← Back</button>

        <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 6 }}>
          <span style={{
            fontFamily: "var(--font-head)", fontWeight: 700,
            fontSize: "clamp(14px, 4vw, 20px)", color: levelData.accentColor,
          }}>
            {levelData.emoji} Lv {levelData.level} · {levelData.title}
          </span>
        </div>

        {/* Score + Combo pill */}
        <div style={{
          display: "flex", gap: 10,
          background: "rgba(255,255,255,0.07)",
          border: `1px solid ${levelData.accentColor}33`,
          borderRadius: 12, padding: "5px 12px",
          flexShrink: 0,
        }}>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: "clamp(14px, 4vw, 20px)", fontWeight: 800, fontFamily: "var(--font-head)", color: "#fbbf24", lineHeight: 1 }}>{score}</div>
            <div style={{ fontSize: 9, color: "#9999cc", fontWeight: 700 }}>PTS</div>
          </div>
          <div style={{ textAlign: "center" }}>
            <div style={{ fontSize: "clamp(14px, 4vw, 20px)", fontWeight: 800, fontFamily: "var(--font-head)", color: "#f472b6", lineHeight: 1 }}>{combo}x</div>
            <div style={{ fontSize: 9, color: "#9999cc", fontWeight: 700 }}>COMBO</div>
          </div>
        </div>
      </div>

      {/* ── Timer bar ── */}
      <div style={{ height: 5, background: "rgba(255,255,255,0.1)", borderRadius: 3, overflow: "hidden" }}>
        <div style={{
          height: "100%", width: `${timerPct}%`,
          background: timerColor, borderRadius: 3,
          transition: "width 1s linear, background 0.5s",
          boxShadow: `0 0 8px ${timerColor}`,
        }} />
      </div>

      {/* ── Word display card ── */}
      <div style={{
        background: "rgba(0,0,0,0.25)",
        borderRadius: 16,
        border: `1px solid ${levelData.accentColor}22`,
        padding: "10px 12px",
      }}>
        {/* word progress label */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
          <span style={{ fontSize: 10, color: "#9999cc", fontWeight: 700, letterSpacing: 1.5 }}>
            WORD {wordsCompleted + 1} / {wordList.length}
          </span>
          <span style={{
            fontSize: 12, color: timerColor, fontFamily: "var(--font-head)", fontWeight: 700,
            textShadow: `0 0 10px ${timerColor}`,
          }}>
            {timeLeft}s
          </span>
        </div>

        {/* Letter boxes */}
        <div style={{ display: "flex", justifyContent: "center", gap: "clamp(3px, 1.5vw, 10px)", flexWrap: "wrap", marginBottom: 8 }}>
          {currentWord.split("").map((letter, i) => {
            const isFound = i < found.length;
            return (
              <div key={i} style={{
                width: "clamp(32px, 9vw, 50px)",
                height: "clamp(32px, 9vw, 50px)",
                border: `2px solid ${isFound ? levelData.accentColor : "#ffffff1a"}`,
                borderRadius: 10,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontFamily: "var(--font-head)",
                fontSize: "clamp(16px, 5vw, 26px)",
                fontWeight: 700,
                color: isFound ? levelData.accentColor : "#333355",
                background: isFound ? `${levelData.accentColor}1a` : "transparent",
                transition: "all 0.25s",
                boxShadow: isFound ? `0 0 10px ${levelData.accentColor}55` : "none",
              }}>
                {isFound ? letter : "·"}
              </div>
            );
          })}
        </div>

        {/* Bottom row: hint button */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span style={{ fontSize: "clamp(11px, 3vw, 14px)", color: "#9999cc", fontWeight: 600 }}>
            🫧 Pop the right bubble!
          </span>

          {/* Hint button */}
          <button
            onClick={handleHint}
            disabled={hintsLeft <= 0 || hintActive}
            style={{
              display: "flex", alignItems: "center", gap: 5,
              background: hintsLeft > 0 && !hintActive ? "#fbbf2422" : "rgba(255,255,255,0.04)",
              border: `1.5px solid ${hintsLeft > 0 && !hintActive ? "#fbbf24" : "#ffffff11"}`,
              borderRadius: 20,
              padding: "5px 14px",
              color: hintsLeft > 0 && !hintActive ? "#fbbf24" : "#444466",
              fontFamily: "var(--font-body)",
              fontSize: "clamp(11px, 3vw, 13px)",
              fontWeight: 800,
              cursor: hintsLeft > 0 && !hintActive ? "pointer" : "not-allowed",
              transition: "all 0.2s",
              boxShadow: hintsLeft > 0 && !hintActive ? "0 0 10px #fbbf2433" : "none",
              flexShrink: 0,
            }}
          >
            💡 Hint
            <span style={{
              background: hintsLeft > 0 ? "#fbbf24" : "#333",
              color: hintsLeft > 0 ? "#000" : "#666",
              borderRadius: "50%",
              width: 18, height: 18,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 11, fontWeight: 900,
            }}>
              {hintsLeft}
            </span>
          </button>
        </div>

        {/* Hint active message */}
        {hintActive && (
          <div style={{
            marginTop: 6, fontSize: 11, color: "#fbbf24",
            fontWeight: 700, textAlign: "center",
            animation: "fadeInUp 0.3s ease",
          }}>
            ✨ Find the glowing bubble — pop it!
          </div>
        )}
      </div>

      {/* ── Flash message ── */}
      {flashMsg && (
        <div style={{
          position: "fixed", top: "42%", left: "50%",
          transform: "translate(-50%, -50%)",
          background: flashMsg.color + "1a",
          border: `2px solid ${flashMsg.color}`,
          color: flashMsg.color,
          padding: "10px 24px",
          borderRadius: 50,
          fontFamily: "var(--font-head)",
          fontSize: "clamp(16px, 5vw, 26px)",
          fontWeight: 700, zIndex: 200,
          animation: "star-pop 0.4s ease",
          pointerEvents: "none",
          whiteSpace: "nowrap",
          boxShadow: `0 0 28px ${flashMsg.color}44`,
        }}>
          {flashMsg.msg}
        </div>
      )}

      {/* ── Bubble arena ── */}
      <div
        ref={areaRef}
        style={{
          flex: 1,
          position: "relative",
          minHeight: "clamp(220px, 42vh, 440px)",
          background: "rgba(0,0,0,0.18)",
          borderRadius: 20,
          border: `1px solid ${levelData.accentColor}1a`,
          overflow: "hidden",
          touchAction: "none",
        }}
      >
        {bubbles.map(bubble => (
          <Bubble
            key={bubble.id}
            bubble={bubble}
            onClick={handleBubbleClick}
            isTarget={false}
            isHinted={!bubble.popped && bubble.id === hintedBubbleId && hintActive}
          />
        ))}
      </div>
    </div>
  );
};

export default GameScreen;
