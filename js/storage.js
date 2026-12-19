// Persistent localStorage state for Lucky Sanchez: Christmas Special
window.LSX = window.LSX || {};

(function () {
  const KEY = 'lucky_sanchez_xmas_v2';

  function defaultState() {
    const navLang = (navigator.language || '').toLowerCase();
    return {
      lang: navLang.startsWith('de') ? 'de' : 'en',
      sound: false,
      snow: true,
      unlocked: { 0: true },
      stars: {},
      bestMoves: {},
    };
  }

  let cache = null;

  function load() {
    if (cache) return cache;
    const fb = defaultState();
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) {
        cache = fb;
        return cache;
      }
      const parsed = JSON.parse(raw);
      cache = {
        ...fb,
        ...parsed,
        unlocked: { 0: true, ...(parsed.unlocked || {}) },
        stars: { ...(parsed.stars || {}) },
        bestMoves: { ...(parsed.bestMoves || {}) },
      };
    } catch (_) {
      cache = fb;
    }
    return cache;
  }

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(load()));
    } catch (_) {}
  }

  function recordWin(levelId, moves, stars) {
    const s = load();
    if (levelId + 1 < window.LSX_LEVELS.length) {
      s.unlocked[levelId + 1] = true;
    }
    if (!s.stars[levelId] || stars > s.stars[levelId]) {
      s.stars[levelId] = stars;
    }
    if (s.bestMoves[levelId] == null || moves < s.bestMoves[levelId]) {
      s.bestMoves[levelId] = moves;
    }
    save();
  }

  function unlockAll() {
    const s = load();
    for (let i = 0; i < window.LSX_LEVELS.length; i++) s.unlocked[i] = true;
    save();
  }

  function reset() {
    const s = load();
    s.unlocked = { 0: true };
    s.stars = {};
    s.bestMoves = {};
    save();
  }

  window.LSX.storage = {
    get: load,
    set(patch) {
      Object.assign(load(), patch);
      save();
    },
    recordWin,
    unlockAll,
    reset,
  };
})();
