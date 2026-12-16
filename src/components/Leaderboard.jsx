import { getFirebaseApp } from "../services/firebase";
import React, { useState, useEffect, useCallback } from "react";
import "./Leaderboard.css";
import { getRankings, clearCache } from "../services/rankingQuery";

export default function Leaderboard({ preview = false }) {
  const hasFirebase = (() => {
    try {
      getFirebaseApp();
      return true;
    } catch (e) {
      return false;
    }
  })();
  const [currentTab, setCurrentTab] = useState("daily");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const [preparing, setPreparing] = useState(false);
  const load = useCallback(async () => {
    if (!hasFirebase) {
      setPreparing(true);
      return;
    }
    setLoading(true);
    setError(null);
    clearCache();
    try {
      const res = await getRankings({ period: currentTab, limit: 10 });
      setItems(res.items);
    } catch (e) {
      setError(e.message || "데이터 불러오기 실패");
    } finally {
      setLoading(false);
    }
  }, [currentTab]);

  useEffect(() => {
    load();
  }, [load]);

  const handleRefresh = () => {
    setRefreshing(true);
    load();
  };

  if (preparing)
    return <div className="leaderboard-empty">랭킹 준비 중...</div>;
  if (loading)
    return (
      <div className="leaderboard-loading">순위 정보를 불러오는 중...</div>
    );
  if (error)
    return (
      <div className="leaderboard-error">
        {error}
        <button className="leaderboard-retry" onClick={handleRefresh}>
          재시도
        </button>
      </div>
    );
  if (items.length === 0)
    return <div className="leaderboard-empty">기록이 없습니다.</div>;
  return (
    <section className="leaderboard">
      <div className="leaderboard-header">
        <h2 className="leaderboard-title">전국 랭킹</h2>
        <div className="leaderboard-tabs">
          <button
            data-tab="daily"
            className="leaderboard-tab active"
            onClick={() => setCurrentTab("daily")}
          >
            일간
          </button>
          <button
            data-tab="weekly"
            className="leaderboard-tab"
            onClick={() => setCurrentTab("weekly")}
          >
            주간
          </button>
          <button
            data-tab="allTime"
            className="leaderboard-tab"
            onClick={() => setCurrentTab("allTime")}
          >
            역대
          </button>
        </div>
        <button className="leaderboard-refresh" onClick={handleRefresh}>
          <svg viewBox="0 0 24 24">
            <circle
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="2"
              fill="none"
            />
            <line
              x1="12"
              y1="12"
              x2="18"
              y2="18"
              stroke="currentColor"
              strokeWidth="2"
            />
          </svg>
        </button>
      </div>
      <ul className="leaderboard-list">
        {items.map((item, idx) => (
          <li key={item.id} className="leaderboard-item">
            <span className="leaderboard-rank">{idx + 1}</span>
            <span className="leaderboard-record">
              {(item.sum / 50).toFixed(1)}ms
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
