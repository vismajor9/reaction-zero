import React from 'react';
import './RoundProgress.css';
export default function RoundProgress({
  round = 0,
  total = 5,
  records = [],
  falseStarts = 0,
}) {
  let best = null;
  if (Array.isArray(records) && records.length) {
    const valid = records.filter(
      (v) => typeof v === 'number' && Number.isFinite(v) && v >= 0,
    );
    if (valid.length) best = Math.min(...valid);
  }
  const isNext = (i) => round < total && i === round;
  const isBest = (i) =>
    typeof records[i] === 'number' &&
    Number.isFinite(records[i]) &&
    records[i] === best;
  return (
    <div className="round-progress">
      <div className="round-summary">
        <span className="round-label">
          측정 {round} / {total}
        </span>
        <span className="false-count">부정출발: {falseStarts}</span>
      </div>
      <div className="progress-track">
        <div
          className="progress-fill"
          style={{ width: `${(round / total) * 100}%` }}
        />
      </div>
      <div className="round-cards">
        {Array.from({ length: total }, (_, i) => (
          <div
            key={i}
            className={`round-card ${isNext(i) ? 'next' : ''} ${isBest(i) ? 'best' : ''}`}
          >
            <div className="round-number">{i + 1}</div>
            <div className="round-value">
              {typeof records[i] === 'number' && Number.isFinite(records[i]) ? (
                <>
                  <span className="value">{records[i].toFixed(1)}</span>
                  <span className="unit">ms</span>
                </>
              ) : (
                '—'
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
