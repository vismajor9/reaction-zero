import React from 'react';
import './StatsPanel.css';
const GraphIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
    <path
      d="M4 20 L12 12 L20 20"
      stroke="currentColor"
      strokeWidth="2"
      fill="none"
    />
    <circle cx="12" cy="12" r="2" fill="currentColor" />
  </svg>
);
const LightningIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
    <path d="M6 2 L14 8 L8 16 H2 L6 10 Z" fill="currentColor" />
  </svg>
);
const ClockIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
    <circle
      cx="12"
      cy="12"
      r="9"
      stroke="currentColor"
      strokeWidth="2"
      fill="none"
    />
    <path
      d="M12 8 V12 L14 14"
      stroke="currentColor"
      strokeWidth="2"
      fill="none"
    />
  </svg>
);
const TrophyIcon = () => (
  <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
    <path d="M12 2 L16 8 H20 L12 16 L4 8 H8 Z" fill="currentColor" />
  </svg>
);
export default function StatsPanel({ average, best, worst, personalBest }) {
  const fmt = (v) => (v !== null && Number.isFinite(v) ? v.toFixed(1) : '—');
  const icons = {
    average: <GraphIcon />,
    best: <LightningIcon />,
    worst: <ClockIcon />,
    personal: <TrophyIcon />,
  };
  return (
    <div className="stats-panel">
      <div className="stats-grid">
        <StatItem label="평균" value={fmt(average)} icon={icons.average} />
        <StatItem label="최고" value={fmt(best)} icon={icons.best} />
        <StatItem label="최저" value={fmt(worst)} icon={icons.worst} />
        <StatItem
          label="개인 최고 평균"
          value={fmt(personalBest)}
          icon={icons.personal}
          className={
            personalBest !== null && Number.isFinite(personalBest) ? 'best' : ''
          }
        />
      </div>
    </div>
  );
}
function StatItem({ label, value, icon, className = '' }) {
  const valid = value !== '—';
  return (
    <div className={`stat-item ${className}`}>
      <div className="stat-icon">{icon}</div>
      <div className="stat-label">{label}</div>
      <div className="stat-value">
        {valid ? (
          <>
            <span className="value">{value}</span>
            <span className="unit">ms</span>
          </>
        ) : (
          '—'
        )}
      </div>
    </div>
  );
}
