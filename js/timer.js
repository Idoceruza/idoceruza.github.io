/* Dependency-free core; classic script also works when opened via file://. */
(function (root) {
  'use strict';
  class PencilTimer {
    constructor(duration, now = Date.now) { this.now = now; this.reset(duration); }
    reset(duration = this.duration) { this.duration = duration; this.remaining = duration; this.deadline = null; this.state = 'ready'; }
    start() { if (this.state !== 'ready' && this.state !== 'paused') return; this.deadline = this.now() + this.remaining; this.state = 'running'; }
    tick() { if (this.state === 'running') { this.remaining = Math.max(0, this.deadline - this.now()); if (!this.remaining) { this.state = 'finished'; this.deadline = null; } } return this.remaining; }
    pause() { this.tick(); if (this.state === 'running') { this.state = 'paused'; this.deadline = null; } }
  }
  function distribute(total, counts) {
    const sum = counts.reduce((a, b) => a + b, 0);
    if (!sum) return [total, 0, 0];
    const exact = counts.map(n => total * n / sum), result = exact.map(Math.floor);
    const order = exact.map((n, i) => ({ i, fraction: n - result[i] })).sort((a, b) => b.fraction - a.fraction);
    for (let n = total - result.reduce((a, b) => a + b, 0), i = 0; i < n; i++) result[order[i].i]++;
    return result;
  }
  function autoCounts(total) {
    if (!Number.isInteger(total) || total < 3 || total > 60) throw new RangeError('Automatikus módban 3–60 ceruza szükséges.');
    const counts = distribute(total, [67, 22, 11]);
    for (let i = 0; i < 3; i++) if (!counts[i]) {
      const donor = counts.indexOf(Math.max(...counts)); counts[donor]--; counts[i]++;
    }
    return counts;
  }
  function customCounts(total, brown, red) {
    if (![total, brown, red].every(Number.isInteger) || total < 1 || total > 60 || brown < 0 || red < 0 || brown + red > total) throw new RangeError('Érvénytelen színelosztás.');
    return [total - brown - red, brown, red];
  }
  function settings(durationMs, total, mode, brown = 0, red = 0) {
    if (!Number.isInteger(durationMs) || durationMs < 1000 || durationMs > 432000000) throw new RangeError('A teljes idő 1 másodperc–7200 perc lehet.');
    if (!['auto', 'custom'].includes(mode)) throw new RangeError('Érvénytelen elosztási mód.');
    return { durationMs, mode, counts: mode === 'auto' ? autoCounts(total) : customCounts(total, brown, red) };
  }
  function migrateSettings(saved) {
    try {
      if (!saved || !Array.isArray(saved.counts) || saved.counts.length !== 3 || !saved.counts.every(n => Number.isInteger(n) && n >= 0)) return null;
      const total = saved.counts.reduce((a,b) => a+b, 0);
      if ('durationMs' in saved) return settings(saved.durationMs, total, saved.mode, saved.counts[1], saved.counts[2]);
      if (!Number.isInteger(saved.seconds) || saved.seconds < 1 || saved.seconds > 7200) return null;
      return settings(total * saved.seconds * 1000, total, 'custom', saved.counts[1], saved.counts[2]);
    } catch { return null; }
  }
  // Compare elapsed time to each exact proportional boundary. No rounded unit time.
  function removedPencils(durationMs, total, remainingMs) {
    let removed = 0;
    while (removed < total && remainingMs <= durationMs - durationMs * (removed + 1) / total) removed++;
    return removed;
  }
  const api = { PencilTimer, distribute, autoCounts, customCounts, settings, migrateSettings, removedPencils };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.TimePencil = api;
})(typeof window !== 'undefined' ? window : globalThis);
