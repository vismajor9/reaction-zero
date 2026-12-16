import React from 'react';
import './GameBoard.css';
export default function GameBoard({
  onStart,
  onInput,
  state,
  round,
  records,
  falseStarts,
  average,
  best,
  worst,
  completed,
  personalBest,
  onReset,
}) {
  const handlePointerDown = (e) => {
    if (state === 'waiting' || state === 'ready') {
      onInput(e);
    }
  };
  const formatValue = (value) => {
    if (value === null || !Number.isFinite(value)) return '—';
    return value.toFixed(1);
  };
  const getContent = () => {
    switch (state) {
      case 'idle':
        return (
          <>
            <div className="icon">
              <svg
                viewBox="0 0 24 24"
                width="48"
                height="48"
                aria-hidden="true"
              >
                <path
                  d="M6 2 L14 8 L8 16 H2 L6 10 Z"
                  fill="var(--color-primary)"
                />
              </svg>
            </div>
            <h2 className="title">반응속도 테스트</h2>
            <button type="button" className="btn" onClick={onStart}>
              시작하기
            </button>
          </>
        );
      case 'waiting':
        return (
          <>
            <div className="status waiting">초록색이 될 때까지 기다리세요</div>
          </>
        );
      case 'ready':
        return (
          <>
            <div className="status ready" data-tip="초록색 전환 즉시 클릭">
              지금!
            </div>
          </>
        );
      case 'falseStart':
        return (
          <>
            <div className="status false">너무 빨랐어요. 다시 도전</div>
            <button type="button" className="btn" onClick={onStart}>
              재도전
            </button>
          </>
        );
      case 'result':
        if (records.length === 0) return null;
        const last = records[records.length - 1];
        return (
          <>
            <div className="result">
              최근 기록: <span className="value">{formatValue(last)}</span>
              <span className="unit">ms</span>
            </div>
            <button type="button" className="btn" onClick={onStart}>
              다음 회차
            </button>
          </>
        );
      case 'finished':
        if (records.length < 5) return null;
        return (
          <>
            <div className="result">
              평균: <span className="value">{formatValue(average)}</span>
              <span className="unit">ms</span>
            </div>
            <div className="stats">
              최고: <span className="value">{formatValue(best)}</span>
              <span className="unit">ms</span> / 최저:{' '}
              <span className="value">{formatValue(worst)}</span>
              <span className="unit">ms</span>
            </div>
            <button type="button" className="btn" onClick={onReset}>
              처음으로
            </button>
          </>
        );
      case 'paused':
        return (
          <>
            <div className="status paused">일시정지됨. 이어서 하기</div>
            <button type="button" className="btn" onClick={onStart}>
              이어서 하기
            </button>
          </>
        );
      default:
        return null;
    }
  };
  return (
    <div
      className={`game-board ${state}`}
      onPointerDown={handlePointerDown}
      aria-label="반응속도 측정 화면"
    >
      {getContent()}
      {state === 'waiting' && <div className="progress">{round + 1} / 5</div>}
      {state === 'finished' && (
        <div className="personal-best">
          개인 최고 기록:{' '}
          {personalBest !== null ? (
            <>
              <span className="value">{formatValue(personalBest)}</span>
              <span className="unit">ms</span>
            </>
          ) : (
            '없음'
          )}
        </div>
      )}
    </div>
  );
}
