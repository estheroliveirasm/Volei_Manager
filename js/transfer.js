/* ---------- janela de transferências e estatísticas ---------- */
NAV.splice(NAV.findIndex(n => n[0] === "table"), 0, ["stats", "Estatísticas"]);

/* janela: aberta quase a temporada toda, fecha só nas últimas 6 rodadas */
const windowEnd = () => Math.max(4, C.sched.length - 6);
const windowOpen = () => C.round < windowEnd();
const windowText = () => windowOpen() ? `Janela aberta: fecha após a rodada ${windowEnd()}.` : "Janela fechada até a próxima temporada.";
const closed = () => toast("A janela de transferências está fechada.");
const [b0, f0, l0, s0] = [buy, signFree, loan, sell];
buy = (...a) => windowOpen() ? b0(...a) : closed();
signFree = (...a) => windowOpen() ? f0(...a) : closed();
loan = (...a) => windowOpen() ? l0(...a) : closed();
sell = (...a) => windowOpen() ? s0(...a) : closed();

/* os outros clubes também contratam durante a janela; quanto mais você disparar, mais eles reforçam o elenco */
function aiSign() {
  const c = C, rivals = c.teams.slice(1); if (!rivals.length) return; c.tgrow ??= {};
  const mean = rivals.reduce((t, x) => t + x.str, 0) / rivals.length, p = Math.min(.4, .06 + Math.max(0, S() - mean - 3) * .025);
  const top = [...rivals].sort((a, b) => b.str - a.str).slice(0, 3);
  rivals.forEach(t => {
    if (Math.random() >= p || t.str >= 96 || (t.sg || 0) >= 5) return;
    t.str += 1; t.sg = (t.sg || 0) + 1; c.tgrow[t.id] = (c.tgrow[t.id] || 0) + 1;
    if (top.includes(t) && Math.random() < .35) news(`${t.name} contratou reforços e ficou mais forte.`);
  });
}
const bidKey = () => `${C.season}-${C.club.id}`;
const bids = () => { if (C.bidsKey !== bidKey()) { C.bids = []; C.bidsKey = bidKey() } return C.bids };
function newBid() {
  const list = bids(), free = [...C.squad].filter(p => !list.some(b => b.pid === p.id)).sort((a, b) => b.ovr - a.ovr).slice(0, 8);
  if (C.club.sel || !free.length || list.length >= 3 || C.squad.length <= 9) return;
  const p = free[Math.random() * free.length | 0], others = clubs.filter(k => k.id !== C.club.id && k.tier !== "Superliga C"), from = others[Math.random() * others.length | 0];
  list.push({ pid: p.id, from: from.name, value: Math.round(price(p) * (1 + Math.random() * .4) / 1000) * 1000 });
  news(`${from.name} fez uma proposta por ${p.name}. Responda na aba Mercado.`);
}
const baseMarket = V.market;
V.market = () => {
  if (C.club.sel) return baseMarket();
  const rows = bids().filter(b => C.squad.some(p => p.id === b.pid)).map(b => { const p = pl(b.pid); return `<div class="offer"><div><b>${esc(p.name)}</b> (nota ${p.ovr})<small>${esc(b.from)} oferece ${money(b.value)}</small></div><button class="primary-button" data-bid="yes:${b.pid}">Vender</button><button class="ghost-button" data-bid="no:${b.pid}">Recusar</button></div>` }).join("");
  return `<div class="event${windowOpen() ? "" : " alert"}"><div><b>${windowText()}</b></div></div>${windowOpen() && rows ? `<h3>Propostas</h3>${rows}` : ""}${baseMarket()}`;
};
$("#dash").addEventListener("click", e => {
  const t = e.target.closest("[data-bid]"); if (!t) return;
  const [act, id] = t.dataset.bid.split(":"), b = bids().find(x => x.pid === +id), p = pl(+id);
  if (!b || !p || !windowOpen()) return;
  if (act === "yes") {
    if (C.squad.length <= 9) return toast("O elenco está pequeno demais para vender.");
    if (!confirm(`Vender ${p.name} para ${b.from} por ${money(b.value)}?`)) return;
    C.squad = C.squad.filter(x => x.id !== p.id); C.budget += b.value; autoLineup(C); news(`${p.name} foi vendida para ${b.from} por ${money(b.value)}.`);
  }
  C.bids = C.bids.filter(x => x !== b); save(); render();
});

/* estatísticas dos jogos da liga */
const WEIGHT = { atk: { Oposta: 5, Ponteira: 4, Central: 2.5, Levantadora: .6 }, blq: { Central: 5, Oposta: 2, Ponteira: 1.5, Levantadora: 1 } };
const stat = p => { if (p.st?.s !== C.season) p.st = { s: C.season, j: 0, pts: 0, blq: 0, ace: 0, mvp: 0 }; return p.st };
function simStats(total) {
  const six = C.lineup.slice(0, 6).map(id => pl(id)), game = new Map(six.map(p => [p, { pts: 0, blq: 0, ace: 0 }]));
  for (let i = 0; i < total; i++) {
    if (Math.random() > .75) continue; // erro da adversária
    const x = Math.random(), type = x < .8 ? "atk" : x < .93 ? "blq" : "ace";
    const w = six.map(p => (type === "ace" ? 1 : WEIGHT[type][p.pos] || .5) * p.ovr ** 2);
    let r = Math.random() * w.reduce((a, b) => a + b, 0), k = 0;
    while (r > w[k]) r -= w[k++];
    const g = game.get(six[k]); g.pts++; if (type !== "atk") g[type]++;
  }
  return game;
}
/* estatísticas das atletas do seu clube dentro de um torneio (usadas no prêmio de melhor jogadora) */
function addCupStats(cup, total) {
  const st = (cup.pst ??= {});
  simStats(total).forEach((g, p) => { const s = (st[p.id] ??= { name: p.name, pos: p.pos, j: 0, pts: 0, blq: 0, ace: 0 }); s.j++; s.pts += g.pts; s.blq += g.blq; s.ace += g.ace });
}
function record(match) {
  const total = match.sets.reduce((t, s) => t + s[match.h ? 1 : 0], 0), game = simStats(total);
  C.lineup.forEach(id => stat(pl(id)).j++);
  game.forEach((g, p) => { const s = stat(p); s.pts += g.pts; s.blq += g.blq; s.ace += g.ace });
  const [best, g] = [...game].sort((a, b) => b[1].pts - a[1].pts)[0];
  stat(best).mvp++;
  C.mvp = { key: `${C.season}-${match.round}`, text: `${best.name}: ${g.pts} pontos, ${g.blq} bloqueios, ${g.ace} aces` };
}
const baseScore = scoreHTML;
scoreHTML = () => {
  const m = C.results.filter(mine).pop(), html = baseScore();
  return m && C.mvp?.key === `${C.season}-${m.round}` ? html.replace("</section>", `<p><b>Destaque:</b> ${esc(C.mvp.text)}</p></section>`) : html;
};
V.stats = () => {
  const list = C.squad.filter(p => p.st?.s === C.season).sort((a, b) => b.st.pts - a.st.pts);
  if (!list.length) return `<h3>Estatísticas</h3><p class="cost">Jogue uma partida da liga para ver os números.</p>`;
  return `<h3>Estatísticas da liga</h3><div class="table-wrap"><table><thead><tr><th>Atleta</th><th class="n">Jogos</th><th class="n">Pontos</th><th class="n">Média</th><th class="n">Bloqueios</th><th class="n">Aces</th><th class="n">Destaques</th></tr></thead><tbody>${list.map(p => `<tr><td>${esc(p.name)}</td><td class="n">${p.st.j}</td><td class="n"><b>${p.st.pts}</b></td><td class="n">${(p.st.pts / p.st.j).toFixed(1)}</td><td class="n">${p.st.blq}</td><td class="n">${p.st.ace}</td><td class="n">${p.st.mvp}</td></tr>`).join("")}</tbody></table></div>`;
};

const statsFinish = finishRound;
finishRound = ur => {
  const round = C.round;
  statsFinish(ur);
  const m = C.results.find(r => r.round === round && mine(r));
  if (m) record(m);
  if (leagueEnded() && C.awardSeason !== C.season) leagueAward();
  if (windowOpen()) aiSign();
  if (windowOpen() && Math.random() < .7) newBid();
  save(); render();
  if (m) popup("Placar final", scoreHTML());
};
