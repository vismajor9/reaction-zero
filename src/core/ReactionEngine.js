class ReactionEngine {
  constructor(onStateChange) {
    this._callback = typeof onStateChange === 'function' ? onStateChange : null;
    this._state = 'idle';
    this._records = [];
    this._falseStarts = 0;
    this._startTime = null;
    this._readyTime = null;
  }
  _setState(newState) {
    if (newState === this._state) return;
    this._state = newState;
    this._callback && this._callback(this._state, this._getSnapshot());
  }
  _getSnapshot() {
    const records = this._records.slice();
    const sum = records.reduce((a, b) => a + b, 0);
    return {
      records,
      falseStarts: this._falseStarts,
      average: records.length ? sum / records.length : null,
      best: records.length ? Math.min(...records) : null,
      worst: records.length ? Math.max(...records) : null,
      round: records.length,
      state: this._state,
    };
  }
  start(timestamp) {
    if (timestamp === undefined || !Number.isFinite(timestamp) || timestamp < 0)
      return;
    if (
      this._state === 'idle' ||
      this._state === 'result' ||
      this._state === 'falseStart' ||
      this._state === 'paused'
    ) {
      this._startTime = timestamp;
      this._readyTime = null;
      this._setState('waiting');
    }
  }
  signal(timestamp) {
    if (timestamp === undefined || !Number.isFinite(timestamp) || timestamp < 0)
      return;
    if (this._state === 'waiting' && timestamp >= this._startTime) {
      this._readyTime = timestamp;
      this._setState('ready');
    }
  }
  input(timestamp) {
    if (timestamp === undefined || !Number.isFinite(timestamp) || timestamp < 0)
      return;
    switch (this._state) {
      case 'ready': {
        if (timestamp < this._startTime) break;
        if (timestamp < this._readyTime) {
          this._falseStarts++;
          this._readyTime = null;
          this._setState('falseStart');
          break;
        }
        const reaction = timestamp - this._readyTime;
        if (reaction <= 0 || reaction > 10000) {
          this._readyTime = null;
          this._setState('idle');
          break;
        }
        this._records.push(reaction);
        this._readyTime = null;
        if (this._records.length === 5) {
          this._setState('finished');
        } else {
          this._setState('result');
        }
        break;
      }
      case 'waiting': {
        if (timestamp < this._startTime) break;
        this._falseStarts++;
        this._readyTime = null;
        this._setState('falseStart');
        break;
      }
      default:
        break;
    }
  }
  pause() {
    if (this._state === 'waiting' || this._state === 'ready') {
      this._startTime = null;
      this._readyTime = null;
      this._setState('paused');
    }
  }
  resume(timestamp) {
    if (timestamp === undefined || !Number.isFinite(timestamp) || timestamp < 0)
      return;
    if (this._state === 'paused') {
      this._startTime = timestamp;
      this._readyTime = null;
      this._setState('waiting');
    }
  }
  reset() {
    this._state = 'idle';
    this._records = [];
    this._falseStarts = 0;
    this._startTime = null;
    this._readyTime = null;
    this._callback && this._callback(this._state, this._getSnapshot());
  }
  get state() {
    return this._state;
  }
  get records() {
    return this._records.slice();
  }
  get falseStarts() {
    return this._falseStarts;
  }
  get average() {
    const r = this._records;
    return r.length ? r.reduce((a, b) => a + b, 0) / r.length : null;
  }
  get best() {
    return this._records.length ? Math.min(...this._records) : null;
  }
  get worst() {
    return this._records.length ? Math.max(...this._records) : null;
  }
  get completed() {
    return this._state === 'finished';
  }
}
export default ReactionEngine;
