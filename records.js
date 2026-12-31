'use strict';

// Récords locales. Se expone como `Records` para no chocar con las variables de game.js.
const Records = (() => {
  const KEY = 'tetris.records';
  const MAX_ENTRIES = 5;
  const MAX_NAME = 12;

  // Copia en memoria: es la que se usa si localStorage no está disponible.
  let memory = sanitize(null);
  let useMemory = false;

  function count(value) {
    return Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
  }

  function cleanName(name) {
    return (typeof name === 'string' ? name.trim().slice(0, MAX_NAME) : '') || 'Jugador';
  }

  // Devuelve siempre una estructura válida, venga lo que venga.
  function sanitize(data) {
    const top = Array.isArray(data?.top) ? data.top : [];
    return {
      top: top
        .filter(e => count(e?.score) > 0)
        .map(e => ({ name: cleanName(e.name), score: count(e.score) }))
        .sort((a, b) => b.score - a.score)
        .slice(0, MAX_ENTRIES),
      bestCombo: count(data?.bestCombo),
      maxLines: count(data?.maxLines),
    };
  }

  function load() {
    if (!useMemory) {
      try {
        const raw = localStorage.getItem(KEY);
        try {
          memory = sanitize(JSON.parse(raw));
        } catch {
          memory = sanitize(null); // JSON corrupto
        }
      } catch {
        useMemory = true;
      }
    }
    return sanitize(memory);
  }

  function save(data) {
    memory = sanitize(data);
    try {
      localStorage.setItem(KEY, JSON.stringify(memory));
    } catch {
      useMemory = true;
    }
  }

  function reset() {
    save(null);
  }

  function qualifies(score) {
    const { top } = load();
    return score > 0 && (top.length < MAX_ENTRIES || score > top[MAX_ENTRIES - 1].score);
  }

  // Devuelve la posición de la nueva entrada, o -1 si no entra en el top.
  function addScore(name, score) {
    if (!qualifies(score)) return -1;
    const data = load();
    let rank = data.top.findIndex(e => score > e.score);
    if (rank === -1) rank = data.top.length;
    data.top.splice(rank, 0, { name: cleanName(name), score });
    save(data);
    return rank;
  }

  // Guarda el mejor combo y las líneas máximas en cuanto se superan.
  function saveProgress(combo, lines) {
    const data = load();
    if (combo <= data.bestCombo && lines <= data.maxLines) return;
    data.bestCombo = Math.max(data.bestCombo, combo);
    data.maxLines = Math.max(data.maxLines, lines);
    save(data);
  }

  function element(tag, className, text) {
    const el = document.createElement(tag);
    el.className = className;
    if (text !== undefined) el.textContent = text;
    return el;
  }

  function render(container, highlight = -1) {
    const { top, bestCombo, maxLines } = load();
    const list = element('ol', 'records-list');
    for (let i = 0; i < MAX_ENTRIES; i++) {
      const row = element('li', i === highlight ? 'highlight' : '');
      row.append(
        element('span', 'records-rank', `${i + 1}.`),
        element('span', 'records-name', top[i]?.name ?? '---'),
        element('span', 'records-score', top[i]?.score.toLocaleString() ?? '')
      );
      list.append(row);
    }
    container.replaceChildren(
      element('p', 'records-title', 'TOP 5'),
      list,
      element('p', 'records-stats', `Mejor combo: ${bestCombo} · Líneas máx.: ${maxLines}`)
    );
  }

  return { load, save, reset, render, qualifies, addScore, saveProgress };
})();
