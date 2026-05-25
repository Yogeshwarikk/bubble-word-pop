import React, { useState, useCallback, useEffect } from "react";
import HomeScreen from "./HomeScreen";
import GameScreen from "./GameScreen";
import { LevelCompleteScreen, GameOverScreen } from "./ResultScreens";
import { GAME_STATES } from "./gameData";

function App() {
  const [gameState, setGameState] = useState(GAME_STATES.HOME);
  const [levelIdx, setLevelIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [highScores, setHighScores] = useState(() => {
    try {
      const saved = localStorage.getItem("bubble-word-pop-highscores");
      return saved ? JSON.parse(saved) : {};
    } catch { return {}; }
  });

  // Persist high scores to localStorage
  useEffect(() => {
    try {
      localStorage.setItem("bubble-word-pop-highscores", JSON.stringify(highScores));
    } catch {}
  }, [highScores]);

  const handleStart = useCallback((idx) => {
    setLevelIdx(idx);
    setScore(0);
    setGameState(GAME_STATES.PLAYING);
  }, []);

  const handleLevelComplete = useCallback((finalScore) => {
    setScore(finalScore);
    setHighScores(prev => ({
      ...prev,
      [levelIdx]: Math.max(prev[levelIdx] || 0, finalScore),
    }));
    setGameState(GAME_STATES.LEVEL_COMPLETE);
  }, [levelIdx]);

  const handleGameOver = useCallback((finalScore) => {
    setScore(finalScore);
    setGameState(GAME_STATES.GAME_OVER);
  }, []);

  const handleNextLevel = useCallback(() => {
    const next = levelIdx + 1;
    setLevelIdx(next);
    setScore(0);
    setGameState(GAME_STATES.PLAYING);
  }, [levelIdx]);

  const handleHome = useCallback(() => {
    setGameState(GAME_STATES.HOME);
    setScore(0);
  }, []);

  const handleReplay = useCallback(() => {
    setScore(0);
    setGameState(GAME_STATES.PLAYING);
  }, []);

  if (gameState === GAME_STATES.HOME) {
    return <HomeScreen onStart={handleStart} highScores={highScores} />;
  }
  if (gameState === GAME_STATES.PLAYING) {
    return (
      <GameScreen
        levelIdx={levelIdx}
        onLevelComplete={handleLevelComplete}
        onGameOver={handleGameOver}
        onBack={handleHome}
        score={score}
        setScore={setScore}
      />
    );
  }
  if (gameState === GAME_STATES.LEVEL_COMPLETE) {
    return (
      <LevelCompleteScreen
        levelIdx={levelIdx}
        score={score}
        onNext={handleNextLevel}
        onHome={handleHome}
        onReplay={handleReplay}
      />
    );
  }
  if (gameState === GAME_STATES.GAME_OVER) {
    return (
      <GameOverScreen
        score={score}
        levelIdx={levelIdx}
        onRetry={handleReplay}
        onHome={handleHome}
      />
    );
  }
  return null;
}

export default App;
