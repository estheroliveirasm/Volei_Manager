/* ---------- acabamento visual: ícones, escudos e selos de nota ---------- */
const ic = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const ICONS = { home: "M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10", lineup: "M4 4h16v16H4zM4 12h16M9 4v8", match: "M12 3a9 9 0 100 18 9 9 0 000-18zM12 3c0 5 3 8 9 9M3 12c5-1 9 2 10 9M6 6c5 1 9 5 9 14", squad: "M9 11a4 4 0 100-8 4 4 0 000 8zM2 21c0-8 14-8 14 0M16 4a4 4 0 010 7M18 14c3 1 4 3 4 7", table: "M4 6h16M4 12h16M4 18h16", cups: "M7 4h10v5a5 5 0 01-10 0zM7 6H3c0 4 2 5 4 5M17 6h4c0 4-2 5-4 5M12 14v5M8 21h8", news: "M4 4h16v16H4zM8 8h8M8 12h8M8 16h5", other: "M12 3l9 9-9 9-9-9z" };
const crest = name => {
  const hue = 260 + [...name].reduce((t, ch) => t + ch.charCodeAt(0), 0) % 110;
  return `<span class="crest" style="--h:${hue}" aria-hidden="true">${esc(name.split(/\s+/).filter(w => w.length > 2).slice(-2).map(w => w[0]).join("") || name.slice(0, 2))}</span>`;
};
const tone = v => v >= 78 ? "hi" : v >= 65 ? "mid" : "lo";
function decorate() {
  const root = $("#dash"), all = s => root.querySelectorAll(s);
  all(".nav").forEach(b => b.insertAdjacentHTML("afterbegin", ic(ICONS[b.dataset.view] || ICONS.other)));
  all(".dash-head").forEach(h => h.insertAdjacentHTML("afterbegin", crest(C.club.name)));
  all(".match-card .team > b, .score-line > span").forEach(e => e.insertAdjacentHTML("afterbegin", crest(e.textContent)));
  all(".table-wrap tbody tr").forEach(tr => {
    const cell = [...tr.cells].find(td => !/^\s*\d*\s*º?\s*$/.test(td.textContent));
    if (cell && !tr.dataset.p && tr.cells.length > 4 && !tr.querySelector("button")) cell.insertAdjacentHTML("afterbegin", crest(cell.textContent));
  });
  all(".bar").forEach(bar => { const n = bar.nextSibling; if (!n || isNaN(+n.textContent)) return; const b = document.createElement("span"); b.className = "rating " + tone(+n.textContent); b.textContent = n.textContent; n.remove(); bar.replaceWith(b) });
  all(".slot i, .bench button > b").forEach(e => e.classList.add("rating", tone(+e.textContent)));
}
const baseRender = render;
render = () => { baseRender(); if (C) decorate() };
