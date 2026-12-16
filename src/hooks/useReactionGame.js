import { useState, useRef, useEffect } from 'react';
import ReactionEngine from '../core/ReactionEngine';
import ReactionTimer from '../core/ReactionTimer';
export function useReactionGame() {
  const engineRef = useRef(null);
  const timerRef = useRef(null);
  const mountedRef = useRef(false);
  const [snapshot, setSnapshot] = useState({
    state: 'idle',
    round: 0,
    records: [],
    falseStarts: 0,
    average: null,
    best: null,
    worst: null,
  });
  useEffect(() => {
    mountedRef.current = true;
    const engine = new ReactionEngine((state, data) => {
      if (!mountedRef.current) return;
      setSnapshot(data);
      if (state !== 'waiting' && state !== 'ready' && timerRef.current) {
        timerRef.current.cancel();
      }
    });
    const timer = new ReactionTimer();
    timer.onPageHidden(() => {
      if (mountedRef.current && engineRef.current) {
        engineRef.current.pause();
      }
    });
    engineRef.current = engine;
    timerRef.current = timer;
    return () => {
      mountedRef.current = false;
      if (timer) timer.destroy();
      engineRef.current = null;
      timerRef.current = null;
    };
  }, []);
  const start = () => {
    if (!mountedRef.current) return;
    const engine = engineRef.current;
    const timer = timerRef.current;
    if (!engine || !timer) return;
    if (document.hidden) return;
    if (
      engine.state !== 'idle' &&
      engine.state !== 'result' &&
      engine.state !== 'falseStart' &&
      engine.state !== 'paused'
    ) {
      return;
    }
    engine.start(performance.now());
    timer.start((ts) => {
      if (mountedRef.current && engineRef.current) {
        engineRef.current.signal(ts);
      }
    });
  };
  const handlePointerDown = (e) => {
    if (e.button !== 0) return;
    if (!e.isPrimary) return;
    if (!mountedRef.current) return;
    const timer = timerRef.current;
    if (!timer) return;
    const normalized = timer.normalizeTimestamp(e.timeStamp);
    if (normalized === null) return;
    const engine = engineRef.current;
    if (!engine) return;
    engine.input(normalized);
  };
  const reset = () => {
    if (!mountedRef.current) return;
    if (timerRef.current) timerRef.current.cancel();
    if (engineRef.current) engineRef.current.reset();
  };
  const {
    state: gameState,
    round,
    records,
    falseStarts,
    average,
    best,
    worst,
  } = snapshot;
  const completed = gameState === 'finished';
  return {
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
  };
}
