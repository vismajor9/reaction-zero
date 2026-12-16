class ReactionTimer {
  constructor() {
    this._signalCallback = null;
    this._pageHiddenCallback = null;
    this._timeoutId = null;
    this._rafId = null;
    this._running = false;
    this._generation = 0;
    this._destroyed = false;
    this._visibilityHandler = this._onVisibilityChange.bind(this);
    document.addEventListener('visibilitychange', this._visibilityHandler);
  }
  _onVisibilityChange() {
    if (document.hidden && this._running) {
      this.cancel();
      if (this._pageHiddenCallback) {
        this._pageHiddenCallback();
      }
    }
  }
  _randomDelay() {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    return 1500 + 3500 * (arr[0] / 0xffffffff);
  }
  start(callback) {
    if (this._destroyed || this._running || typeof callback !== 'function')
      return;
    if (document.hidden) return;
    this._signalCallback = callback;
    this._generation++;
    const gen = this._generation;
    this._running = true;
    const delay = this._randomDelay();
    this._timeoutId = setTimeout(() => {
      if (this._destroyed || !this._running || gen !== this._generation) {
        return;
      }
      this._timeoutId = null;
      this._rafId = requestAnimationFrame(() => {
        if (this._destroyed || !this._running || gen !== this._generation) {
          return;
        }
        this._rafId = null;
        this._signalCallback(performance.now());
      });
    }, delay);
  }
  cancel() {
    if (this._timeoutId !== null && typeof this._timeoutId === 'number') {
      clearTimeout(this._timeoutId);
      this._timeoutId = null;
    }
    if (this._rafId !== null && typeof this._rafId === 'number') {
      cancelAnimationFrame(this._rafId);
      this._rafId = null;
    }
    this._running = false;
    this._signalCallback = null;
  }
  onPageHidden(callback) {
    if (this._destroyed) return;
    this._pageHiddenCallback = typeof callback === 'function' ? callback : null;
  }
  normalizeTimestamp(timestamp) {
    if (
      typeof timestamp !== 'number' ||
      !Number.isFinite(timestamp) ||
      timestamp < 0
    )
      return null;
    let value = timestamp;
    if (timestamp > 1e10) {
      const origin = performance.timeOrigin;
      if (typeof origin !== 'number' || !Number.isFinite(origin)) return null;
      const adjusted = timestamp - origin;
      if (adjusted < 0 || !Number.isFinite(adjusted)) return null;
      value = adjusted;
    }
    const now = performance.now();
    if (value > now + 5) return null;
    return value;
  }
  destroy() {
    this.cancel();
    this._destroyed = true;
    this._signalCallback = null;
    this._pageHiddenCallback = null;
    document.removeEventListener('visibilitychange', this._visibilityHandler);
  }
  get isRunning() {
    return this._running && !this._destroyed;
  }
}
export default ReactionTimer;
