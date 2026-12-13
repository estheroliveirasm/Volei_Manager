/* ---------- versão 10: prêmios individuais e sala de troféus ---------- */
NAV.splice(NAV.findIndex(n => n[0] === "cups") + 1, 0, ["trophy", "Troféus"]);
ICONS.trophy = ICONS.cups; ICONS.coach = ICONS.squad; ICONS.nat = ICONS.cups;
NAV.splice(NAV.findIndex(n => n[0] === "sels") + 1, 0, ["nat", "Minha seleção"]);
NAV.splice(1, 0, ["coach", "Treinadora"]);

/* nota de desempenho usada nos prêmios: pontos + bloqueios e aces valem dobrado + destaques de jogo */
const scoreOf = s => s.pts + 2 * s.blq + 2 * s.ace + 4 * (s.mvp || 0);
const statLine = b => `${b.pts} pontos, ${b.blq} bloqueios, ${b.ace} aces em ${b.j} jogos`;
/* a melhor atleta de cada adversário (as outras equipes não têm elenco detalhado, então o jogo gera os números) */
function starOf(team, str, key, games) {
  const r = rng([...(team + C.season + key + C.id)].reduce((t, ch) => (t * 31 + ch.charCodeAt(0)) | 0, 7));
  const name = fname(r), pos = ["Oposta", "Ponteira", "Ponteira", "Central"][r() * 4 | 0], ppg = 9 + (str - 55) * .12 + r() * 4.5;
  return { name, pos, team, me: false, j: games, pts: Math.round(ppg * games), blq: Math.round((.4 + r() * 1.4) * games), ace: Math.round((.2 + r() * .8) * games) };
}
function addAward(label, b) {
  const list = (C.awards ??= []);
  list.unshift({ season: C.season, label, name: b.name, team: b.team, line: statLine(b), me: b.me }); list.length = Math.min(list.length, 80);
  news(`${label}: ${b.name} (${b.team}).`);
  if (b.me) { C.rep = Math.min(100, C.rep + 1); C.conf = clamp(C.conf + 2, 0, 100); news(`${b.name} é do seu clube! Prêmio individual para a sua atleta.`) }
}
function giveCupMvp(key, k) {
  const label = key === "po" ? (C.club.sel ? "Melhor jogadora das Finais da VNL" : `Melhor jogadora dos playoffs da ${C.club.tier}`) : key === "copa" ? "Melhor jogadora da Copa Brasil" : "Melhor jogadora do Mundial de Clubes";
  const gm = n => k.log.filter(g => g.a === n || g.b === n).length, cand = [];
  Object.values(k.pst || {}).forEach(s => cand.push({ ...s, team: C.club.name, me: true }));
  k.teams.forEach(t => { const g = gm(t.n); if (!t.me && g) cand.push(starOf(t.n, t.s || 70, key, g)) });
  if (!cand.length) return;
  const b = cand.map(x => ({ x, sc: scoreOf(x) + (x.team === k.champ.n ? 12 : x.team === k.vice.n ? 5 : 0) })).sort((a, c) => c.sc - a.sc)[0].x;
  k.mvp = { name: b.name, team: b.team, me: b.me, line: statLine(b) }; addAward(label, b);
}
function leagueAward() {
  const c = C; c.awardSeason = c.season;
  const cand = c.squad.filter(p => p.st?.s === c.season && p.st.j).map(p => ({ name: p.name, team: c.club.name, me: true, j: p.st.j, pts: p.st.pts, blq: p.st.blq, ace: p.st.ace, mvp: p.st.mvp }));
  c.teams.forEach((t, i) => { if (!i) return; const g = c.results.filter(r => r.h === i || r.a === i).length; if (g) cand.push(starOf(t.name, t.str, "liga", g)) });
  if (!cand.length) return;
  addAward(`Melhor jogadora da ${c.club.sel ? "fase de classificação da VNL" : c.club.tier}`, cand.sort((a, b) => scoreOf(b) - scoreOf(a))[0]);
}
const cupExtra = k => `${k.mvp ? `<p>⭐ Melhor jogadora: <b>${esc(k.mvp.name)}</b> (${esc(k.mvp.team)}) · ${esc(k.mvp.line)}</p>` : ""}${k.prize ? `<p>💰 Bônus recebido: <b>${money(k.prize)}</b></p>` : ""}`;

/* sala de troféus */
V.trophy = () => {
  const c = C, groups = {}, all = c.awards || [], mineA = all.filter(a => a.me), others = all.filter(a => !a.me);
  (c.titles || []).forEach(t => { const i = t.indexOf(": "), season = t.slice(0, i); let n = t.slice(i + 2); if (/^(Superliga|Finais)/.test(n)) n = "Playoffs · " + n; (groups[n] ??= []).push(season) });
  const n = Object.values(groups).reduce((t, s) => t + s.length, 0);
  const cards = Object.entries(groups).sort((a, b) => b[1].length - a[1].length).map(([name, s]) => `<div class="card trophy"><span class="big" aria-hidden="true">${/^Fase/.test(name) ? "🥇" : "🏆"}</span><div><h4>${esc(name)}</h4><b class="count">${s.length}×</b><small>${s.map(esc).join(" · ")}</small></div></div>`).join("");
  const mine = mineA.map(a => `<div class="card trophy"><span class="big" aria-hidden="true">⭐</span><div><h4>${esc(a.label)}</h4><b class="count">${esc(a.name)}</b><small>${esc(a.season)} · ${esc(a.line)}</small></div></div>`).join("");
  const tile = (l, v) => `<div class="stat"><small>${l}</small><strong>${v}</strong></div>`;
  return `<h3>Sala de troféus</h3><div class="stats fin-stats">${tile("Títulos", n)}${tile("Prêmios individuais", mineA.length)}${tile("Temporadas", c.history.length)}</div>
  <h3 style="margin-top:24px">Títulos</h3>${cards ? `<div class="cards">${cards}</div>` : '<p class="note">A sala está vazia por enquanto. Termine a fase de classificação em 1º, vença os playoffs, a Copa Brasil, o Mundial ou a VNL para encher as prateleiras.</p>'}
  <h3 style="margin-top:24px">Prêmios individuais da sua equipe</h3><p class="note">Melhor jogadora da liga e dos torneios, escolhida pelas estatísticas (pontos, bloqueios e aces) e pela campanha do time.</p>${mine ? `<div class="cards">${mine}</div>` : '<p class="note">Nenhuma atleta sua foi eleita a melhor ainda. Escale bem suas estrelas e jogue muitas partidas para que as estatísticas pesem.</p>'}
  ${others.length ? `<h3 style="margin-top:24px">Melhores de outras equipes</h3>${others.slice(0, 12).map(a => `<div class="result"><span>${esc(a.label)}</span><span>${esc(a.name)} (${esc(a.team)}) · ${esc(a.season)}</span></div>`).join("")}` : ""}`;
};

/* aba da treinadora: perfil, campanha, comissão e histórico */
V.coach = () => {
  const c = C, t = c.trainer, r = c.rec || { j: 0, v: 0, d: 0, sp: 0, sc: 0 }, pct = r.j ? Math.round(r.v / r.j * 100) : 0;
  const titles = (c.titles || []).filter(x => !/Fase de classificação/.test(x)).length;
  const tile = (l, v, cls = "") => `<div class="stat ${cls}"><small>${l}</small><strong>${v}</strong></div>`;
  const fx = STAFF.filter(([k]) => k !== "olh" && c.staff[k]).map(([k, n]) => `<div class="result"><span>${n} · nível ${c.staff[k]}</span><span>${STAFF_FX[k]}</span></div>`).join("");
  return `<h3>Treinadora</h3>
  <div class="coach"><img src="${avatarSrc(t.avatar)}" alt=""><div><h4>${esc(t.name)}</h4><p>${t.age} anos · ${esc(t.nationality || "—")} · reputação ${c.rep} (${repName(c.rep)})</p>
  <p>Cargo atual: <b>${c.club.sel ? "técnica da seleção " : "técnica do "}${esc(c.club.name)}</b> · ${esc(c.club.tier)}${c.club.sel ? ". Você só deixa a seleção se for demitida." : ""}</p>${c.nat ? `<p>Também: <b>técnica da seleção ${esc(findClub(c.nat.id).name)}</b> · confiança da federação ${c.nat.conf}%</p>` : ""}</div></div>
  <div class="stats fin-stats">${tile("Reputação", c.rep)}${tile("Diretoria", c.conf + "%", c.conf <= 35 ? "warn" : "")}${tile("Temporada", `${c.seasonNo} de ${MAX_SEASONS}`)}${tile("Títulos", titles)}${tile("Prêmios", (c.awards || []).filter(a => a.me).length)}</div>
  <h3 style="margin-top:24px">Campanha nas ligas</h3>
  <div class="stats fin-stats">${tile("Jogos", r.j)}${tile("Vitórias", r.v)}${tile("Derrotas", r.d)}${tile("Aproveitamento", pct + "%")}${tile("Sets", `${r.sp}-${r.sc}`)}</div>
  <p class="note">A campanha conta as partidas de liga disputadas a partir desta versão.</p>
  <h3 style="margin-top:24px">Comissão técnica</h3>
  <p class="note">Bônus total no jogo: <b>+${staffPower(c).toFixed(1)}</b> de força do time. Melhore a comissão na aba Comissão.</p>${fx || '<p class="note">Nenhum profissional contratado ainda.</p>'}
  ${hist()}`;
};

/* seleção ao mesmo tempo que o clube: a VNL é jogada todo ano; só sai se a federação demitir */
function natReview(v) {
  const n = C.nat; if (!n || n.id !== v.sel) return;
  const nome = sels.find(x => x.id === n.id).nome, res = v.champ.vnl ? "campeã" : v.vice?.vnl ? "vice-campeã" : v.made ? "eliminada nas finais" : "eliminada na fase de classificação";
  n.conf = clamp(n.conf + (v.champ.vnl ? 25 : v.vice?.vnl ? 15 : v.made ? 2 : (sels.find(x => x.id === n.id).rating >= 78 ? -22 : -10)), 0, 100); (n.log ??= []).unshift(`${C.season}: ${res}`);
  news(`VNL: ${nome} ${res}. Confiança da federação: ${n.conf}%.`);
  if (n.conf <= 15) { news(`A federação demitiu você da seleção ${nome}.`); C.rep = Math.max(0, C.rep - 4); (C.natHist ??= []).unshift(`${C.season}: demitida da seleção ${nome}`); C.nat = null }
}
function autoVnl() {
  const v = cups().vnl; let g = 0;
  while (v && !v.champ && g++ < 12) {
    const ros = roster(sels.find(x => x.id === v.sel)), need = Math.min(12, ros.length - v.out.length);
    if (v.called.length < need) ros.filter(p => !v.out.includes(p.name) && !v.called.includes(p.name)).sort((a, b) => b.r - a.r).slice(0, need - v.called.length).forEach(p => v.called.push(p.name));
    if (v.called.length > 14) v.called.length = 14;
    stepVnl();
  }
}
V.nat = () => {
  const n = C.nat; if (!n) return '<p class="note">Você não comanda nenhuma seleção agora. Convites chegam com reputação 70 ou mais, na aba Torneios, quando a fase de classificação do clube termina.</p>';
  const s = sels.find(x => x.id === n.id), v = cups().vnl, called = new Set(v?.called || []);
  const rows = roster(s).sort((a, b) => b.r - a.r).map(p => `<tr><td>${esc(p.name)}${called.has(p.name) ? '<span class="tag starter">convocada</span>' : ""}${v?.out.includes(p.name) ? '<span class="tag">lesionada</span>' : ""}</td><td>${p.pos}</td><td class="n">${p.r}</td></tr>`).join("");
  return `<h3>${esc(s.nome)}</h3><p class="note">Você comanda a seleção ao mesmo tempo que o ${esc(C.club.name)}. A VNL é disputada ao fim de cada fase de classificação do clube (aba Torneios). Você só deixa a seleção se a federação demitir você.</p>
  <div class="stats fin-stats"><div class="stat"><small>Força</small><strong>${s.rating}</strong></div><div class="stat${n.conf <= 35 ? " warn" : ""}"><small>Confiança da federação</small><strong>${n.conf}%</strong></div><div class="stat"><small>Desde</small><strong>${esc(n.since)}</strong></div></div>
  <h3 style="margin-top:24px">Campanhas na VNL</h3>${n.log?.length ? n.log.map(l => `<div class="result"><span>${esc(l)}</span></div>`).join("") : '<p class="note">Nenhuma VNL disputada ainda.</p>'}
  <h3 style="margin-top:24px">Elenco da seleção</h3><div class="table-wrap"><table><thead><tr><th>Atleta</th><th>Posição</th><th class="n">Nota</th></tr></thead><tbody>${rows}</tbody></table></div>`;
};
