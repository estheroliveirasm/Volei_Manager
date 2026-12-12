const $ = s => document.querySelector(s), LIST = "vm:list", CK = id => "vm:c:" + id;
const AVATARS = [["avatar-1", "Cabelos ondulados"], ["avatar-2", "Cabelos loiros"], ["avatar-3", "Cabelos cacheados"], ["avatar-4", "Cabelos lisos"]];
const POSN = ["Levantadora", "Oposta", "Ponteira", "Central", "Líbero"];
const SQUAD = [["Levantadora", 3], ["Oposta", 3], ["Ponteira", 5], ["Central", 5], ["Líbero", 2]];
const EXP = ["Ponteira", "Central", "Oposta", "Ponteira", "Central", "Levantadora", "Líbero"], SLOTN = ["P4", "P3", "P2", "P5", "P6", "P1", "Líbero"];
const W = { Levantadora: { lev: 3, tat: 2, con: 1, sak: 1 }, Oposta: { ata: 3, sak: 1, blo: 1, for: 1, imp: 1 }, Ponteira: { ata: 2, rec: 2, def: 1, sak: 1, imp: 1 }, Central: { blo: 3, ata: 2, imp: 1, agi: 1 }, Líbero: { rec: 3, def: 3, agi: 1, con: 1 } };
const AT = { ata: "Ataque", blo: "Bloqueio", sak: "Saque", rec: "Recepção", def: "Defesa", lev: "Levantamento", for: "Força", imp: "Impulsão", res: "Resistência", agi: "Agilidade", tat: "Inteligência tática", con: "Concentração", cns: "Consistência", pot: "Potencial" };
const GRP = [["Técnicos", "ata blo sak rec def lev"], ["Físicos", "for imp res agi"], ["Mentais", "tat con cns"], ["Especiais", "pot"]];
const STAFF = [["asst", "Treinadora assistente"], ["fis", "Preparadora física"], ["fisio", "Fisioterapeuta"], ["anal", "Analista de desempenho"], ["lev", "Treinadora de levantadoras"]];
const NAV = [["home", "Início"], ["lineup", "Escalação"], ["squad", "Elenco"], ["match", "Partida"], ["market", "Mercado"], ["table", "Tabela"], ["sels", "Seleções"], ["staff", "Comissão"], ["news", "Notícias"], ["offers", "Propostas"]];
const FIRST = "Ana Bia Carol Dani Fernanda Gabi Helena Isa Julia Karina Laura Mari Nathalia Paula Rafa Sara Tati Vivi Yasmin Lu".split(" ");
const LAST = "Silva Souza Costa Lima Rocha Alves Moreira Duarte Ribeiro Barros Teixeira Nunes Pires Campos Freitas Araújo Martins Dias Cardoso Lopes".split(" ");
let clubs = [], players = [], sels = [], C = null, view = "home", M = null, selSlot = null, selP = null, selAvatar = AVATARS[0][0], selClub = null, toastTimer;

const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const money = n => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 }).format(n);
const avatarSrc = a => `assets/avatars/${AVATARS.some(x => x[0] === a) ? a : AVATARS[0][0]}.jpg`;
const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
const initials = n => n.split(" ").map(x => x[0]).slice(0, 2).join("");
const shuffle = a => [...a].sort(() => Math.random() - .5), pl = id => C.squad.find(p => p.id === id);
const baseOf = c => c.sel ? c.rating : c.tier.endsWith("A") ? 72 : 64;
const asClub = s => ({ id: s.id, name: s.nome, city: "Seleção nacional", tier: "VNL", rating: s.rating, sel: s });
const findClub = id => clubs.find(k => k.id === id) || asClub(sels.find(x => x.id === id));
const selRoster = s => { const q = []; for (let i = 0; i < 8; i++) POSN.forEach(pos => { const n = s[pos]?.[i]; if (n && q.length < 18) q.push({ name: n, pos, real: true }) }); return q };
const repName = r => r < 20 ? "Iniciante" : r < 45 ? "Em ascensão" : r < 70 ? "Reconhecida" : "Elite";
function toast(m) { const t = $("#toast"); t.textContent = m; t.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => t.hidden = true, 2600) }
function news(t) { C.news.unshift(`${C.season} · rodada ${Math.min(C.round + 1, C.sched.length)}: ${t}`); C.news.length = Math.min(C.news.length, 40) }

/* ---------- salvamento (várias carreiras) ---------- */
const lst = () => { try { return JSON.parse(localStorage.getItem(LIST) || "[]") } catch { return [] } };
function save() {
  localStorage.setItem(CK(C.id), JSON.stringify(C));
  localStorage.setItem(LIST, JSON.stringify([{ id: C.id, name: C.name, club: C.club.name, season: C.season }, ...lst().filter(x => x.id !== C.id)]));
}
function renderCareers() {
  $("#careers").innerHTML = lst().map(x => `<div class="career-row"><div><b>${esc(x.name)}</b><small>${esc(x.club)} · ${x.season}</small></div><button class="primary-button" data-open="${x.id}">Continuar</button><button class="ghost-button" data-ren="${x.id}">Renomear</button><button class="ghost-button" data-del="${x.id}">Excluir</button></div>`).join("");
}
$("#careers").onclick = e => {
  const o = e.target.closest("[data-open]"), rn = e.target.closest("[data-ren]"), d = e.target.closest("[data-del]"), l = lst();
  if (o) { C = JSON.parse(localStorage.getItem(CK(o.dataset.open))); view = "home"; M = null; render() }
  if (rn) { const x = l.find(i => i.id === rn.dataset.ren), n = prompt("Novo nome da carreira:", x.name); if (n?.trim()) { x.name = n.trim().slice(0, 40); localStorage.setItem(LIST, JSON.stringify(l)); const c = JSON.parse(localStorage.getItem(CK(x.id))); c.name = x.name; localStorage.setItem(CK(x.id), JSON.stringify(c)); renderCareers() } }
  if (d && confirm("Excluir esta carreira para sempre?")) { localStorage.removeItem(CK(d.dataset.del)); localStorage.setItem(LIST, JSON.stringify(l.filter(i => i.id !== d.dataset.del))); renderCareers() }
};

/* ---------- atletas ---------- */
function overall(p) { const w = W[p.pos], t = Object.values(w).reduce((a, b) => a + b); return Math.round(Object.entries(w).reduce((s, [k, v]) => s + p.at[k] * v, 0) / t) }
function mk(r, base, pos, name, age, real, extra = 0) {
  const at = {}; for (const k in AT) at[k] = Math.max(30, Math.min(95, Math.round(base - 8 + r() * 18 + (W[pos][k] ? 7 : 0) + (k === "pot" ? extra : 0))));
  const p = { name, pos, age, real, at, inj: 0 }; p.ovr = overall(p); return p;
}
const price = p => Math.round((Math.pow(Math.max(p.ovr - 50, 1), 2) * 700 + 20000 + Math.max(0, p.at.pot - 70) * 2000 + (p.age && p.age < 22 ? 30000 : 0)) / 1000) * 1000;
const fname = r => FIRST[r() * FIRST.length | 0] + " " + LAST[r() * LAST.length | 0];
function newFict(r, base, pos, name) { pos = pos || POSN[r() * 5 | 0]; const p = mk(r, base - 3, pos, name || fname(r), 17 + (r() * 5 | 0), false, 12); p.club = "Livre"; return p }
function buildSquad(club) {
  const r = rng(Date.now()), base = baseOf(club), need = Object.fromEntries(SQUAD);
  const sq = club.sel ? selRoster(club.sel) : players.filter(p => p.club === club.id).map(p => ({ name: p.name, pos: p.pos, real: true }));
  sq.forEach(p => { if (p.pos) need[p.pos]-- });
  while (sq.length < 18) sq.push({ name: fname(r), pos: null, real: false });
  return sq.map((q, i) => {
    let prov = false; if (!q.pos) { q.pos = Object.keys(need).sort((a, b) => need[b] - need[a])[0]; need[q.pos]--; prov = true }
    const p = mk(r, base, q.pos, q.name, q.real ? null : 18 + (r() * 16 | 0), q.real); p.id = i; if (prov) p.prov = true; return p;
  });
}
function genMarket(c) {
  const r = rng(Date.now()), base = baseOf(c.club), m = [];
  if (c.club.sel) return [];
  const pool = players.filter(p => p.club !== c.club.id && clubs.find(x => x.id === p.club)?.tier === c.club.tier);
  for (let i = 0; i < 8 && pool.length; i++) { const q = pool.splice(r() * pool.length | 0, 1)[0], p = mk(r, base, q.pos || POSN[r() * 5 | 0], q.name, null, true); p.club = clubs.find(x => x.id === q.club).name; if (!q.pos) p.prov = true; m.push(p) }
  for (let i = 0; i < 6; i++) m.push(newFict(r, base));
  return m.map(p => ({ p, price: price(p) }));
}

/* ---------- temporada ---------- */
function schedule(n) {
  const t = [...Array(n).keys()]; if (n % 2) t.push(-1);
  const m = t.length, rs = [];
  for (let r = 0; r < m - 1; r++) { const rd = []; for (let i = 0; i < m / 2; i++) { const a = t[i], b = t[m - 1 - i]; if (a < 0 || b < 0) continue; rd.push(r % 2 ? [b, a] : [a, b]) } rs.push(rd); t.splice(1, 0, t.pop()) }
  return [...rs, ...rs.map(rd => rd.map(([a, b]) => [b, a]))];
}
function setupSeason(c) {
  const base = baseOf(c.club);
  c.teams = c.club.sel ? [c.club, ...sels.filter(x => x.id !== c.club.id).map(x => ({ ...asClub(x), str: x.rating }))] : [c.club, ...clubs.filter(x => x.tier === c.club.tier && x.id !== c.club.id).map(x => ({ ...x, str: base - 4 + [...x.id].reduce((t, ch) => t + ch.charCodeAt(0), 0) % 9 }))];
  c.sched = schedule(c.teams.length); c.results = []; c.round = 0; c.market = genMarket(c); autoLineup(c);
}
function newCareer(trainer, club, mode) {
  const id = "c" + Date.now(), c = { id, name: `${trainer.name} · ${club.name}`, trainer, club, mode, season: "2026/27", squad: buildSquad(club), budget: 1200000, rep: 10, staff: { asst: 0, fis: 0, fisio: 0, anal: 0, lev: 0 }, formation: "5-1", tactic: "equilibrada", news: [], history: [], offers: [], promoted: false };
  setupSeason(c); return c;
}
function autoLineup(c) {
  const used = new Set(), L = Array(7).fill(null);
  [5, 6, 2, 0, 3, 1, 4].forEach(i => { const best = c.squad.filter(p => !used.has(p.id) && !p.inj).sort((a, b) => (b.pos === EXP[i]) - (a.pos === EXP[i]) || b.ovr - a.ovr)[0] || c.squad.find(p => !used.has(p.id)); L[i] = best.id; used.add(best.id) });
  c.lineup = L;
}
const S = () => C.lineup.reduce((s, id, i) => { const p = pl(id); return s + p.ovr - (p.pos !== EXP[i] ? 5 : 0) - (p.inj ? 15 : 0) }, 0) / 7 + C.staff.anal * .7;
const str = i => i ? C.teams[i].str : S();
function sim(a, b) {
  const sets = [], w = [0, 0];
  while (w[0] < 3 && w[1] < 3) { let x = 0, y = 0; const max = w[0] + w[1] === 4 ? 15 : 25; while (!(Math.max(x, y) >= max && Math.abs(x - y) >= 2)) Math.random() < 1 / (1 + Math.exp(-(a - b) / 14)) ? x++ : y++; sets.push([x, y]); w[x > y ? 0 : 1]++ }
  return { sets, hs: w[0], as: w[1] };
}
function standings() {
  const t = C.teams.map((c, i) => ({ i, c, j: 0, v: 0, pts: 0, sp: 0, sc: 0 }));
  C.results.forEach(m => [[m.h, m.hs, m.as], [m.a, m.as, m.hs]].forEach(([i, f, c]) => { const x = t[i]; x.j++; x.sp += f; x.sc += c; if (f > c) { x.v++; x.pts += c < 2 ? 3 : 2 } else x.pts += f === 2 ? 1 : 0 }));
  return t.sort((a, b) => b.pts - a.pts || b.v - a.v || (b.sp - b.sc) - (a.sp - a.sc));
}
const mine = m => !m.h || !m.a;
function finishRound(ur) {
  const c = C, out = c.sched[c.round].map(([h, a]) => ur && (!h || !a) ? { round: c.round, ...ur } : { round: c.round, h, a, ...sim(str(h), str(a)) });
  const my = out.find(mine), won = my && (my.h ? my.as : my.hs) === 3, lv = Object.values(c.staff).reduce((a, b) => a + b, 0);
  c.results.push(...out);
  const net = 150000 + (won ? 50000 : 0) - 108000 - lv * 10000; c.budget += net;
  if (my) news(`${won ? "Vitória" : "Derrota"} ${my.h ? `contra ${c.teams[my.h].name}` : `sobre ${c.teams[my.a].name}`}: ${my.hs} x ${my.as}.`);
  // treino automático pela comissão técnica
  const evo = []; c.squad.forEach(p => { if (p.inj) p.inj--; if (Math.random() < .05 + .03 * lv + ((p.age ?? 25) < 24 ? .05 : 0)) { const ks = Object.keys(p.at), k = ks[Math.random() * ks.length | 0]; if (p.at[k] < 95) { p.at[k]++; const o = p.ovr; p.ovr = overall(p); if (p.ovr > o) evo.push(p.name) } } });
  if (evo.length) news(`Treino: ${evo.slice(0, 3).join(", ")} evoluíram.`);
  if (Math.random() < .12 - c.staff.fisio * .03) { const p = pl(c.lineup[Math.random() * 7 | 0]); p.inj = 2 + (Math.random() * 3 | 0); news(`Lesão: ${p.name} fora por ${p.inj} rodadas.`); autoLineup(c) }
  c.round++; if (c.round >= c.sched.length) endSeason();
  save(); toast(`Rodada encerrada. Saldo: ${money(net)}.`); render();
}
function endSeason() {
  const c = C, tb = standings(), pos = tb.findIndex(x => !x.i) + 1, d = pos === 1 ? 15 : pos <= 3 ? 8 : pos <= tb.length / 2 ? 3 : -4;
  c.rep = Math.max(0, Math.min(100, c.rep + d)); c.history.push({ season: c.season, club: c.club.name, tier: c.club.tier, pos, pts: tb[pos - 1].pts });
  if (pos === 1) news(`Título! ${c.club.name} é campeão da ${c.club.tier}.`);
  c.promoted = pos <= 2 && c.club.tier.endsWith("B"); c.relegated = c.club.tier.endsWith("A") && pos > tb.length - 2;
  if (c.relegated) news(`${c.club.name} foi rebaixado para a Superliga B.`);
  c.offers = shuffle([...clubs.filter(x => x.id !== c.club.id && (c.rep >= 45 || x.tier.endsWith("B"))), ...(c.rep >= 70 ? sels.filter(x => x.id !== c.club.id).map(asClub) : [])]).slice(0, 3).map(x => x.id);
  news(`Temporada encerrada em ${pos}º lugar. Reputação ${d >= 0 ? "+" : ""}${d}.`);
}
function nextSeason(id) {
  const c = C;
  if (id) { c.club = findClub(id); c.squad = buildSquad(c.club); c.budget = 1200000; news(`Você assumiu o ${c.club.name}.`) }
  else { if (c.promoted) c.club = { ...c.club, tier: "Superliga A" }; if (c.relegated) c.club = { ...c.club, tier: "Superliga B" }; c.budget += 400000; c.squad.forEach(p => { if (p.age != null) p.age++; for (const k in p.at) { const y = (p.age ?? 25) < 24, o = (p.age ?? 25) >= 31; p.at[k] = Math.max(30, Math.min(95, p.at[k] + (y ? Math.random() * 3 | 0 : o ? -(Math.random() * 2 | 0) : 0))) } p.ovr = overall(p) }) }
  const y = +c.season.slice(0, 4) + 1; c.season = y + "/" + String(y + 1).slice(2); c.offers = []; c.promoted = c.relegated = false; setupSeason(c); save(); view = "home"; render();
}

/* ---------- partida ao vivo ---------- */
const FM = { "5-1": 1, "6-2": .5, "4-2": 0 };
function startMatch() {
  const m = C.sched[C.round].find(mine); if (!m) return;
  M = { opp: m[0] || m[1], home: !m[0], sets: [], cur: [0, 0], w: [0, 0], subs: 0, to: 2, fat: 0, boost: 0, streak: 0, log: ["Bola rolando!"], done: false }; render();
}
function point() {
  if (!M || M.done) return;
  let su = S() + FM[C.formation] - M.fat + (M.boost > 0 ? 4 : 0); const so = C.teams[M.opp].str;
  if (C.tactic === "ofensiva") su += su > so ? 2 : -1; if (C.tactic === "defensiva") su += su > so ? -1 : 2;
  const u = Math.random() < 1 / (1 + Math.exp(-(su - so) / 14));
  M.cur[u ? 0 : 1]++; M.fat += .04; if (M.boost > 0) M.boost--; M.streak = u ? 0 : M.streak + 1;
  if (M.streak === 3) M.log.unshift("O adversário fez 3 pontos seguidos. Peça tempo!");
  const [x, y] = M.cur, max = M.w[0] + M.w[1] === 4 ? 15 : 25;
  if (Math.max(x, y) >= max && Math.abs(x - y) >= 2) { M.sets.push(M.cur); M.w[x > y ? 0 : 1]++; M.log.unshift(`Fim do set ${M.sets.length}: ${x} x ${y}`); M.cur = [0, 0]; M.fat = 0; M.subs = 0; M.streak = 0; M.to = 2; if (M.w[0] === 3 || M.w[1] === 3) M.done = true }
}
function advance(mode) {
  const n = M.sets.length; if (mode === "set") while (!M.done && M.sets.length === n) point(); else if (mode === "end") while (!M.done) point(); else point();
  if (M.done) { const ur = M.home ? { h: 0, a: M.opp, hs: M.w[0], as: M.w[1], sets: M.sets } : { h: M.opp, a: 0, hs: M.w[1], as: M.w[0], sets: M.sets.map(s => [s[1], s[0]]) }; M = null; finishRound(ur) } else render();
}

/* ---------- mercado ---------- */
function buy(i, f) {
  const c = C, l = c.market[i], offer = Math.round(l.price * f / 1000) * 1000;
  if (c.squad.length >= 18) return toast("Elenco cheio (18 atletas). Venda alguém antes.");
  if (c.budget < offer) return toast("Caixa insuficiente.");
  if (Math.random() >= (f >= 1.15 ? .95 : f >= 1 ? .7 : .3)) { news(`${l.p.name} recusou a proposta de ${money(offer)}.`); save(); return toast("Proposta recusada."), render() }
  const p = { ...l.p, id: Math.max(...c.squad.map(x => x.id)) + 1 }; delete p.club; c.squad.push(p); c.market.splice(i, 1); c.budget -= offer;
  news(`Contratação: ${p.name} por ${money(offer)}.`); save(); toast(`${p.name} é sua nova atleta.`); render();
}
function sell(id) {
  if (C.club.sel) return toast("Seleções não vendem atletas.");
  const c = C, p = pl(id); if (c.squad.length <= 16) return toast("Mantenha ao menos 16 atletas no elenco.");
  const v = Math.round(price(p) * .8 / 1000) * 1000; if (!confirm(`Vender ${p.name} por ${money(v)}?`)) return;
  c.squad = c.squad.filter(x => x.id !== id); c.budget += v; selP = null; autoLineup(c); news(`Venda: ${p.name} por ${money(v)}.`); save(); render();
}
function createFict() {
  const n = $("#fName").value.trim(); if (n.length < 2) return toast("Digite o nome da atleta fictícia.");
  const p = newFict(rng(Date.now()), baseOf(C.club), $("#fPos").value, n); C.market.unshift({ p, price: price(p) }); save(); toast(`${n} foi criada no mercado.`); render();
}

/* ---------- telas ---------- */
const show = v => { $("#landing").hidden = v !== "landing"; $("#dash").hidden = v !== "dash"; $("#newCareerTop").hidden = v !== "dash" };
function render() {
  if (!C) { show("landing"); return renderCareers() }
  show("dash"); const c = C, end = c.round >= c.sched.length, pos = standings().findIndex(x => !x.i) + 1;
  $("#dash").innerHTML = `<div class="layout"><nav class="side" aria-label="Menu"><div class="side-id"><img src="${avatarSrc(c.trainer.avatar)}" alt=""><b>${esc(c.trainer.name)}</b><small>${repName(c.rep)}</small></div>${NAV.map(([k, l]) => `<button class="nav${view === k ? " on" : ""}" data-view="${k}">${l}</button>`).join("")}</nav>
  <div class="content"><div class="dash-head"><div class="dash-id"><h2>${esc(c.club.name)}</h2><p>${esc(c.club.tier)} · ${c.season} · ${end ? "temporada encerrada" : `rodada ${c.round + 1} de ${c.sched.length}`}</p></div>
  <div class="stats"><div class="stat"><small>Posição</small><strong>${pos}º</strong></div><div class="stat"><small>Reputação</small><strong>${c.rep}</strong></div><div class="stat"><small>Caixa</small><strong>${money(c.budget)}</strong></div></div></div>
  <section class="panel">${V[view]()}</section></div></div>`;
}
const res = m => { const T = C.teams, my = mine(m), won = my && (m.h ? m.as : m.hs) === 3; return `<div class="result ${my ? "mine " + (won ? "win" : "loss") : ""}"><span>${esc(T[m.h].name)} <b>${m.hs} x ${m.as}</b> ${esc(T[m.a].name)}</span><span>${m.sets.map(s => s.join("-")).join(" · ")}</span></div>` };
function courtHTML() {
  const sl = i => { const p = pl(C.lineup[i]); return `<button class="slot${selSlot === i ? " sel" : ""}${p.pos !== EXP[i] ? " warn" : ""}${i === 6 ? " lib" : ""}" data-slot="${i}"><small>${SLOTN[i]} · ${EXP[i]}</small><b>${esc(p.name)}</b><i>${p.ovr}${p.inj ? " · lesionada" : ""}</i></button>` };
  return `<div class="court-board"><div class="net">REDE</div><div class="grid6">${[0, 1, 2, 3, 4, 5].map(sl).join("")}</div>${sl(6)}</div>`;
}
const benchHTML = () => { const on = new Set(C.lineup); return `<div class="bench">${C.squad.filter(p => !on.has(p.id)).sort((a, b) => b.ovr - a.ovr).map(p => `<button data-put="${p.id}"><span>${esc(p.name)} · ${p.pos}${p.inj ? " (lesionada)" : ""}</span><b>${p.ovr}</b></button>`).join("")}</div>` };
const ctl = () => `<div class="controls"><select data-sel="formation" aria-label="Formação">${["5-1", "4-2", "6-2"].map(f => `<option${C.formation === f ? " selected" : ""}>${f}</option>`).join("")}</select><select data-sel="tactic" aria-label="Tática">${["ofensiva", "equilibrada", "defensiva"].map(f => `<option${C.tactic === f ? " selected" : ""}>${f}</option>`).join("")}</select><span class="note">Força do time: <b>${S().toFixed(1)}</b></span></div>`;
const table = tb => `<div class="table-wrap"><table><thead><tr><th>#</th><th>Clube</th><th class="n">J</th><th class="n">V</th><th class="n">Sets</th><th class="n">Pts</th></tr></thead><tbody>${tb.map((x, k) => `<tr class="${x.i ? "" : "me"}"><td>${k + 1}º</td><td>${esc(x.c.name)}</td><td class="n">${x.j}</td><td class="n">${x.v}</td><td class="n">${x.sp}-${x.sc}</td><td class="n"><b>${x.pts}</b></td></tr>`).join("")}</tbody></table></div>`;
const endBox = () => `<div class="banner"><h3>Temporada encerrada</h3><p>Veja as propostas recebidas e comece a próxima temporada.</p><button class="primary-button" data-view="offers">Ver propostas</button></div>`;
const V = {
  home() {
    const c = C; if (c.round >= c.sched.length) return endBox() + table(standings());
    const m = c.sched[c.round].find(mine), last = c.results.filter(mine).slice(-3);
    const card = m ? `<div class="team"><b>${esc(c.teams[m[0]].name)}</b><small>Força ${str(m[0]).toFixed(1)}</small></div><div class="vs">x</div><div class="team"><b>${esc(c.teams[m[1]].name)}</b><small>Força ${str(m[1]).toFixed(1)}</small></div><div class="match-foot"><button class="primary-button" data-view="match">Ir para a partida</button><button class="ghost-button" data-act="quick">Simular rodada</button></div>` : `<div class="team"><b>Rodada de folga</b></div><div class="match-foot"><button class="primary-button" data-act="quick">Avançar rodada</button></div>`;
    return `<div class="match-card">${card}</div>${last.length ? `<h3 style="margin-top:24px">Últimos resultados</h3>${last.map(res).join("")}` : ""}`;
  },
  lineup() { return `<h3>Escalação</h3><p class="note">Clique em uma posição e depois em uma atleta do banco (ou em outra posição para trocar). Borda vermelha indica atleta fora da posição natural (-5 de força).</p>${ctl()}${courtHTML()}<div class="controls"><button class="ghost-button" data-act="auto">Escalar automático</button></div>${benchHTML()}` },
  squad() {
    const rows = [...C.squad].sort((a, b) => POSN.indexOf(a.pos) - POSN.indexOf(b.pos) || b.ovr - a.ovr).map(p => `<tr data-p="${p.id}"><td>${esc(p.name)}${p.real ? "" : '<span class="tag">fictícia</span>'}${p.prov ? '<span class="tag">posição provisória</span>' : ""}${p.inj ? '<span class="tag">lesionada</span>' : ""}</td><td>${p.pos}</td><td class="n">${p.age ?? "—"}</td><td><span class="bar"><i style="width:${p.ovr}%"></i></span>${p.ovr}</td><td><button class="train-btn" data-sell="${p.id}">Vender</button></td></tr>`).join("");
    const p = selP != null && pl(selP), d = p ? `<div class="detail">${GRP.map(([t, ks]) => `<div><h4>${t}</h4>${ks.split(" ").map(k => `<p>${AT[k]}<b>${p.at[k]}</b></p>`).join("")}</div>`).join("")}</div>` : "";
    return `<p class="note">${C.squad.length} de 18 atletas. Clique em uma atleta para ver os atributos. Atributos e posições provisórias são estimativas do jogo.</p><div class="table-wrap"><table><thead><tr><th>Atleta</th><th>Posição</th><th class="n">Idade</th><th>Nota</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>${d}`;
  },
  match() {
    const c = C; if (c.round >= c.sched.length) return endBox();
    const m = c.sched[c.round].find(mine); if (!m) return `<div class="match-card"><div class="team"><b>Rodada de folga</b></div><div class="match-foot"><button class="primary-button" data-act="quick">Avançar rodada</button></div></div>`;
    if (!M) return `<h3>Próxima partida</h3><p class="note">${esc(c.teams[m[0]].name)} x ${esc(c.teams[m[1]].name)}. Ajuste a escalação antes de começar.</p>${ctl()}${courtHTML()}<div class="controls"><button class="primary-button" data-act="live">Iniciar partida</button><button class="ghost-button" data-act="quick">Simular rodada</button></div>`;
    const o = c.teams[M.opp];
    return `<div class="board"><div><small>${esc(c.club.name)}</small><b>${M.cur[0]}</b><small>sets ${M.w[0]}</small></div><span>x</span><div><small>${esc(o.name)}</small><b>${M.cur[1]}</b><small>sets ${M.w[1]}</small></div></div>${ctl()}
    <div class="controls"><button class="primary-button" data-act="pt">Próximo ponto</button><button class="ghost-button" data-act="set">Simular set</button><button class="ghost-button" data-act="end">Simular até o fim</button><button class="ghost-button" data-act="to"${M.to ? "" : " disabled"}>Pedir tempo (${M.to})</button></div>
    <p class="note">Substituições neste set: ${M.subs} de 6. Clique em uma posição e depois em uma atleta do banco.</p>${courtHTML()}${benchHTML()}<ul class="log">${M.log.slice(0, 6).map(l => `<li>${esc(l)}</li>`).join("")}</ul>`;
  },
  market() {
    if (C.club.sel) return '<p class="note">Seleções não negociam atletas. As convocações seguem a lista da VNL 2026.</p>';
    const c = C, L = c.market.map((l, i) => `<tr><td>${esc(l.p.name)}${l.p.real ? "" : '<span class="tag">fictícia</span>'}</td><td>${l.p.pos}</td><td class="n">${l.p.age ?? "—"}</td><td>${l.p.club ? esc(l.p.club) : ""}</td><td class="n">${l.p.ovr}/${l.p.at.pot}</td><td>${money(l.price)}</td><td>${[.85, 1, 1.15].map(f => `<button class="train-btn" data-buy="${i}:${f}">${Math.round(f * 100)}%</button>`).join(" ")}</td></tr>`).join("");
    return `<p class="note">Faça propostas em % do valor pedido. Ofertas mais altas têm mais chance de aceite. Elenco: ${c.squad.length} de 18. Vender atletas (aba Elenco) rende 80% do valor.</p>
    <div class="table-wrap"><table><thead><tr><th>Atleta</th><th>Posição</th><th class="n">Idade</th><th>Clube</th><th class="n">Nota/Pot.</th><th>Valor</th><th>Proposta</th></tr></thead><tbody>${L}</tbody></table></div>
    <h3 style="margin-top:24px">Criar atleta fictícia</h3><div class="controls"><input id="fName" placeholder="Nome" maxlength="30" style="min-height:40px;padding:6px 12px;border-radius:10px;border:1px solid var(--line);background:var(--surface);color:var(--text)"><select id="fPos">${POSN.map(p => `<option>${p}</option>`).join("")}</select><button class="primary-button" data-act="fict">Criar no mercado</button><button class="ghost-button" data-act="refresh">Atualizar mercado (${money(20000)})</button></div>`;
  },
  table() { return table(standings()) },
  sels() { return `<p class="note">Seleções com elencos da VNL 2026. A força é uma estimativa do jogo. Com reputação 70 ou mais você pode receber convites para dirigir uma seleção.</p><div class="table-wrap"><table><thead><tr><th>Seleção</th><th class="n">Força</th><th class="n">Atletas listadas</th></tr></thead><tbody>${[...sels].sort((a, b) => b.rating - a.rating).map(x => `<tr><td>${esc(x.nome)}</td><td class="n">${x.rating}</td><td class="n">${POSN.reduce((n, p) => n + (x[p]?.length || 0), 0)}</td></tr>`).join("")}</tbody></table></div>` },
  staff() {
    return `<p class="note">A comissão treina o elenco automaticamente a cada rodada. Cada nível custa ${money(10000)} por rodada.</p>${STAFF.map(([k, n]) => { const l = C.staff[k]; return `<div class="staff-row"><div><b>${n}</b><br><small>Nível ${l} de 3</small></div>${l < 3 ? `<button class="ghost-button" data-staff="${k}">${l ? "Melhorar" : "Contratar"} · ${money(100000 * (l + 1))}</button>` : "<span class='tag'>máximo</span>"}</div>` }).join("")}`;
  },
  news() { return C.news.length ? `<ul class="log">${C.news.map(n => `<li>${esc(n)}</li>`).join("")}</ul>` : `<p class="note">Sem notícias ainda. Jogue a primeira rodada.</p>` },
  offers() {
    const c = C; if (c.round < c.sched.length) return `<p class="note">As propostas de outros clubes chegam no fim da temporada, conforme sua reputação (${repName(c.rep)}). Clubes da Superliga A só procuram treinadoras com reputação 45 ou mais, e as seleções nacionais só convidam com 70 ou mais.</p>${c.history.length ? hist() : ""}`;
    return `<div class="banner"><h3>Propostas recebidas</h3><p>Reputação: ${c.rep} (${repName(c.rep)}).${c.promoted ? " Seu clube conquistou o acesso à Superliga A." : ""}${c.relegated ? " Seu clube foi rebaixado para a Superliga B." : ""}</p></div>${c.offers.map(id => { const x = findClub(id); return `<div class="offer"><div><b>${esc(x.name)}</b><small>${esc(x.tier)} · ${esc(x.city)}</small></div><button class="primary-button" data-offer="${id}">Aceitar</button></div>` }).join("")}<div class="offer"><div><b>Continuar no ${esc(c.club.name)}</b><small>${c.promoted ? "Disputa a Superliga A na próxima temporada" : c.relegated ? "Disputa a Superliga B na próxima temporada" : "Mantém o elenco atual"}</small></div><button class="ghost-button" data-offer="">Continuar</button></div>${hist()}`;
  }
};
const hist = () => `<h3 style="margin-top:24px">Histórico</h3>${C.history.map(h => `<div class="result"><span>${h.season} · ${esc(h.club)}</span><span>${h.pos}º lugar · ${h.pts} pts · ${esc(h.tier)}</span></div>`).join("") || ""}`;

/* ---------- eventos do painel ---------- */
$("#dash").onclick = e => {
  const g = s => e.target.closest(s), v = g("[data-view]"), a = g("[data-act]")?.dataset.act, sl = g("[data-slot]"), put = g("[data-put]"), p = g("[data-p]"), sell_ = g("[data-sell]"), b = g("[data-buy]"), st = g("[data-staff]"), of = g("[data-offer]");
  if (v) { view = v.dataset.view; render() }
  else if (sl) { const i = +sl.dataset.slot; if (selSlot != null && selSlot !== i) { [C.lineup[selSlot], C.lineup[i]] = [C.lineup[i], C.lineup[selSlot]]; selSlot = null } else selSlot = selSlot === i ? null : i; save(); render() }
  else if (put) { if (selSlot == null) return toast("Escolha primeiro uma posição na quadra."); if (M) { if (M.subs >= 6) return toast("Limite de 6 substituições neste set."); M.subs++; M.fat = Math.max(0, M.fat - 1); M.log.unshift("Substituição feita.") } C.lineup[selSlot] = +put.dataset.put; selSlot = null; save(); render() }
  else if (sell_) sell(+sell_.dataset.sell);
  else if (p) { selP = +p.dataset.p; render() }
  else if (b) { const [i, f] = b.dataset.buy.split(":"); buy(+i, +f) }
  else if (st) { const k = st.dataset.staff, cost = 100000 * (C.staff[k] + 1); if (C.budget < cost) return toast("Caixa insuficiente."); C.budget -= cost; C.staff[k]++; save(); render() }
  else if (of) nextSeason(of.dataset.offer || null);
  else if (a === "auto") { autoLineup(C); save(); render() }
  else if (a === "live") startMatch();
  else if (a === "quick") { M = null; finishRound(null) }
  else if (a === "fict") createFict();
  else if (a === "refresh") { if (C.budget < 20000) return toast("Caixa insuficiente."); C.budget -= 20000; C.market = genMarket(C); save(); render() }
  else if (a === "pt") advance("pt"); else if (a === "set") advance("set"); else if (a === "end") advance("end");
  else if (a === "to" && M?.to) { M.to--; M.boost = 3; M.streak = 0; M.fat = Math.max(0, M.fat - 1); M.log.unshift("Tempo técnico: time volta mais focado."); render() }
};
$("#dash").onchange = e => { const s = e.target.dataset.sel; if (s) { C[s] = e.target.value; save(); render() } };
$("#newCareerTop").onclick = () => { C = null; M = null; render() };

/* ---------- nova carreira ---------- */
async function loadClubs() { try { const r = await fetch("data/clubs.json"); if (!r.ok) throw 0; clubs = await r.json(); players = await (await fetch("data/players.json")).json(); sels = await (await fetch("data/selecoes.json")).json(); return true } catch { return false } }
const renderAvatars = () => $("#avatarPicker").innerHTML = AVATARS.map(([id, l]) => `<button type="button" class="avatar-option" role="radio" aria-checked="${id === selAvatar}" aria-label="${l}" data-avatar="${id}"><img src="${avatarSrc(id)}" alt=""></button>`).join("");
function renderClubs() {
  const free = $("#careerMode").value === "free", list = clubs.filter(c => free || c.tier.endsWith("B"));
  if (!list.some(c => c.id === selClub)) selClub = null;
  $("#clubList").innerHTML = (free ? "" : `<p class="note">Você começa em um clube pequeno da Superliga B. Clubes maiores fazem propostas conforme sua reputação. A carreira livre libera todos os clubes.</p>`) + list.map((c, i) => (i && list[i - 1].tier === c.tier ? "" : `<p class="note tier-h">${esc(c.tier)}</p>`) + `<button type="button" class="club-option" aria-pressed="${selClub === c.id}" data-club="${c.id}"><span class="club-emblem" style="background:#f2d6c3">${esc(initials(c.name))}</span><span class="club-info"><strong>${esc(c.name)}</strong><small>${esc(c.city)} · ${c.tier.endsWith("A") ? "elenco real" : "elenco fictício"}</small></span></button>`).join("");
}
const setStep = n => { $("#trainerStep").hidden = n !== 1; $("#clubStep").hidden = n !== 2; $("#stepIndicator").textContent = `Etapa ${n} de 2` };
$("#startCareer").onclick = () => { $("#trainerError").textContent = $("#clubError").textContent = ""; setStep(1); renderAvatars(); $("#careerDialog").showModal() };
$("#closeDialog").onclick = () => $("#careerDialog").close();
$("#avatarPicker").onclick = e => { const b = e.target.closest("[data-avatar]"); if (b) { selAvatar = b.dataset.avatar; renderAvatars() } };
$("#clubList").onclick = e => { const b = e.target.closest("[data-club]"); if (b) { selClub = b.dataset.club; $("#clubError").textContent = ""; renderClubs() } };
$("#careerMode").onchange = renderClubs;
$("#backToTrainer").onclick = () => setStep(1);
$("#toClubStep").onclick = async () => {
  const name = $("#trainerName").value.trim(), age = Number($("#trainerAge").value);
  if (name.length < 2) return $("#trainerError").textContent = "Digite um nome com pelo menos 2 caracteres.";
  if (!Number.isInteger(age) || age < 18 || age > 90) return $("#trainerError").textContent = "Informe uma idade entre 18 e 90 anos.";
  if (!clubs.length && !await loadClubs()) return $("#trainerError").textContent = "Não foi possível carregar os clubes. Abra o projeto pelo Live Server.";
  setStep(2); renderClubs();
};
$("#createCareer").onclick = () => {
  if (!selClub) return $("#clubError").textContent = "Selecione um clube para continuar.";
  C = newCareer({ name: $("#trainerName").value.trim(), age: Number($("#trainerAge").value), nationality: $("#trainerCountry").value, avatar: selAvatar }, clubs.find(c => c.id === selClub), $("#careerMode").value);
  save(); view = "home"; M = null; $("#careerDialog").close(); render(); scrollTo(0, 0);
};
loadClubs().then(() => render());
