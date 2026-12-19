// Registry loader for modular per-level files (levels/01.js ... levels/24.js)
// Each level file calls window.LSX_REGISTER_LEVEL({ id, chapter, par, difficulty, name, hint, map })
window.LSX_LEVELS = [];

window.LSX_REGISTER_LEVEL = function (def) {
  const rows = typeof def.map === 'string'
    ? def.map
        .trim()
        .split('\n')
        .map((r) => r.trim())
        .filter((r) => r.length > 0)
    : def.rows;

  window.LSX_LEVELS[def.id] = {
    id: def.id,
    chapter: def.chapter || Math.floor(def.id / 6) + 1,
    par: def.par,
    difficulty: def.difficulty || '',
    name: def.name,
    hint: def.hint,
    rows,
  };
};
