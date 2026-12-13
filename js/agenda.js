/* ---------- calendário e treino ---------- */
NAV.splice(NAV.findIndex(n => n[0] === "match") + 1, 0, ["cal", "Calendário"], ["train", "Treino"]);
let calMonth = null;
/* um jogo por semana, aos sábados; treinos terça e quinta */
const gameDate = i => new Date(+C.season.slice(0, 4), 9, 17 + 7 * i);
V.cal = () => {
  const last = gameDate(C.sched.length - 1), next = gameDate(Math.min(C.round, C.sched.length - 1));
  const m = calMonth ?? new Date(next.getFullYear(), next.getMonth(), 1), y = m.getFullYear(), mo = m.getMonth();
  let cells = "<span></span>".repeat(m.getDay());
  for (let d = 1; d <= new Date(y, mo + 1, 0).getDate(); d++) {
    const date = new Date(y, mo, d), i = Math.round((date - gameDate(0)) / 864e5) / 7, wd = date.getDay();
    let body = "", cls = "";
    if (Number.isInteger(i) && i >= 0 && i < C.sched.length) {
      const g = C.sched[i].map(([h, a]) => ({ h, a })).find(mine);
      if (g) {
        const res = C.results.find(r => r.round === i && mine(r)), opp = C.teams[g.h || g.a].name;
        cls = res ? ((res.h ? res.as : res.hs) === 3 ? "win" : "loss") : "game";
        body = `<b>${esc(opp)}</b><em>${res ? `${res.h ? res.as : res.hs} x ${res.h ? res.hs : res.as}` : g.h ? "fora" : "casa"}</em>`;
      }
    } else if ((wd === 2 || wd === 4) && date >= gameDate(-1) && date <= last) body = "<em>treino</em>";
    cells += `<div class="${cls}"><small>${d}</small>${body}</div>`;
  }
  const title = m.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
  return `<h3>Calendário</h3><div class="controls"><button class="ghost-button" data-month="-1" aria-label="Mês anterior">‹</button><b class="month">${title}</b><button class="ghost-button" data-month="1" aria-label="Próximo mês">›</button></div>
  <div class="cal">${["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"].map(d => `<strong>${d}</strong>`).join("")}${cells}</div>`;
};
V.train = () => `<h3>Treino</h3><p class="cost">${money(TRAIN_COST)} por treino · 1 por atleta a cada rodada</p><div class="controls"><button class="primary-button" data-trainall="squad"${C.squad.some(canTrain) ? "" : " disabled"}>Treinar todas (${C.squad.filter(canTrain).length} · ${money(C.squad.filter(canTrain).length * TRAIN_COST)})</button><span class="note">Treina primeiro quem tem mais espaço para crescer até o potencial.</span></div><div class="table-wrap"><table><thead><tr><th>Atleta</th><th>Posição</th><th class="n">Nota</th><th class="n">Potencial</th><th></th></tr></thead><tbody>${[...C.squad].sort((a, b) => (b.at.pot - b.ovr) - (a.at.pot - a.ovr)).map(p => {
  const done = p.trained === `${C.season}-${C.round}`, max = p.ovr >= p.at.pot;
  return `<tr><td>${esc(p.name)}</td><td>${p.pos}</td><td class="n">${p.ovr}</td><td class="n">${p.at.pot}</td><td><button class="train-btn" data-train1="${p.id}"${done || max || p.inj ? " disabled" : ""}>${max ? "No máximo" : done ? "Treinou" : p.inj ? "Lesionada" : "Treinar"}</button></td></tr>`;
}).join("")}</tbody></table></div>`;

function renewAll() {
  const list = C.squad.filter(p => p.ctr <= 1).sort((a, b) => b.ovr - a.ovr);
  const costOf = p => Math.round(wageOf(p) * 12 / 1000) * 1000;
  if (!list.length) return toast("Nenhum contrato vencendo.");
  const total = list.reduce((t, p) => t + costOf(p), 0);
  if (C.budget < total) return toast(`Caixa insuficiente: renovar todas custa ${money(total)}.`);
  if (!confirm(`Renovar ${list.length} contratos por 3 temporadas? Luvas: ${money(total)}.`)) return;
  list.forEach(p => { p.ctr = 3; p.wage = wageOf(p) }); C.budget -= total;
  news(`Renovação: ${list.length} contratos renovados (${money(total)}).`); save(); render(); toast("Contratos renovados.");
}
$("#dash").addEventListener("click", e => {
  const m = e.target.closest("[data-month]");
  if (m) { const g = gameDate(Math.min(C.round, C.sched.length - 1)), base = calMonth ?? new Date(g.getFullYear(), g.getMonth(), 1); calMonth = new Date(base.getFullYear(), base.getMonth() + +m.dataset.month, 1); render() }
  else if (e.target.closest("[data-renewall]")) renewAll();
  else if (e.target.closest(".nav")) calMonth = null;
});
