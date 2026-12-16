// src/App.jsx
import React, { useState, useCallback, useEffect } from "react";
import Leaderboard from "./components/Leaderboard";
import ResultPanel from "./components/ResultPanel";
import Header from "./components/Header";
import GameBoard from "./components/GameBoard";
import RoundProgress from "./components/RoundProgress";
import StatsPanel from "./components/StatsPanel";
import ProfileModal from "./components/ProfileModal";
import { useReactionGame } from "./hooks/useReactionGame";
import { usePlayerProfile } from "./hooks/usePlayerProfile";

export default function App() {
  const {
    profile,
    displayName,
    loading,
    error,
    guestMode,
    saveProfile,
    enterGuestMode,
  } = usePlayerProfile();

  const {
    gameState,
    round,
    records,
    falseStarts,
    average,
    best,
    worst,
    completed,
    start,
    handlePointerDown,
    reset,
  } = useReactionGame();

  const [currentTab, setCurrentTab] = useState("game");
  const [modalOpen, setModalOpen] = useState(false);

  const [personalBest, setPersonalBest] = useState(() => {
    try {
      const saved = localStorage.getItem("reactionZeroBest");
      return saved ? Number.parseFloat(saved) : null;
    } catch (e) {
      return null;
    }
  });
  const isMeasuring = gameState === "waiting" || gameState === "ready";
  const isFinished = gameState === "finished";
  useEffect(() => {
    if (!loading && !profile && !guestMode) setModalOpen(true);
  }, [profile, guestMode, loading]);
  const handleEditProfile = () => {
    setModalOpen(true);
  };
  const handleSave = (data) => {
    saveProfile(data);
    setModalOpen(false);
  };
  const handleClose = () => {
    if (!profile && !guestMode) enterGuestMode();
    setModalOpen(false);
  };
  const handleGuest = () => {
    enterGuestMode();
    setModalOpen(false);
  };
  const handleTabChange = (tab) => {
    if (!isMeasuring) setCurrentTab(tab);
  };
  useEffect(() => {
    if (completed && typeof average === "number" && average > 0) {
      if (personalBest === null || average < personalBest) {
        try {
          setPersonalBest(average);
          localStorage.setItem("reactionZeroBest", average);
        } catch (e) {}
      }
    }
  }, [completed, average, personalBest]);
  const handleGameStart = () => {
    start();
  };
  const handleReset = () => {
    reset();
  };
  const handleViewRanking = () => {
    setCurrentTab("ranking");
  };
  return (
    <div className="reaction-zero app">
      <div className="app-main">
        <Header
          profile={profile}
          displayName={displayName}
          guestMode={guestMode}
          currentTab={currentTab}
          onTabChange={handleTabChange}
          onEditProfile={handleEditProfile}
          disabled={isMeasuring}
        />
        <div className={`tab-${currentTab}`}>
          {currentTab === "game" && (
            <>
              {!isFinished && (
                <>
                  <GameBoard
                    state={gameState}
                    round={round}
                    records={records}
                    falseStarts={falseStarts}
                    average={average}
                    best={best}
                    worst={worst}
                    completed={completed}
                    personalBest={personalBest}
                    onStart={handleGameStart}
                    onInput={handlePointerDown}
                    onReset={handleReset}
                  />
                  <RoundProgress
                    round={round}
                    total={5}
                    records={records}
                    falseStarts={falseStarts}
                  />
                  <StatsPanel
                    average={average}
                    best={best}
                    worst={worst}
                    personalBest={personalBest}
                  />
                </>
              )}
              {isFinished && (
                <ResultPanel
                  records={records}
                  average={average}
                  best={best}
                  worst={worst}
                  falseStarts={falseStarts}
                  personalBest={personalBest}
                  profile={profile}
                  onReset={handleReset}
                  onViewRanking={handleViewRanking}
                  onEditProfile={handleEditProfile}
                />
              )}
            </>
          )}
          {currentTab === "ranking" && <Leaderboard preview={false} />}
        </div>
      </div>
      {modalOpen && (
        <ProfileModal
          initialProfile={profile}
          onSave={handleSave}
          onClose={handleClose}
          onGuest={handleGuest}
        />
      )}

      <div className="app-footer">
        <span>
          © 2026 REACTION ZERO.{" "}
          <a href="https://game-icons.net/" style={{ color: "inherit" }}>
            Game Icons
          </a>{" "}
          · Lorc, Delapouite ·{" "}
          <a
            href="https://creativecommons.org/licenses/by/3.0/"
            style={{ color: "inherit" }}
          >
            CC BY 3.0
          </a>
        </span>
      </div>
    </div>
  );
}
