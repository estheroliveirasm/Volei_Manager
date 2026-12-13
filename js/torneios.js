/* ---------- Playoffs, Copa Brasil, Mundial de Clubes e VNL ---------- */
const CUP_NAMES = { copa: "Copa Brasil", po: "Playoffs", mun: "Mundial de Clubes", vnl: "VNL" };
NAV.splice(NAV.findIndex(n => n[0] === "table") + 1, 0, ["cups", "Torneios"]);
const cups = () => (C.cups ??= {});
// na VNL as diferenças entre seleções são comprimidas e cada jogo tem uma oscilação de forma: o favorito não ganha sempre
const flat = x => 79 + (x - 79) * .65, form = () => (Math.random() - .5) * 3;
const power = (t, q) => t.me ? S() + FM[C.formation] : t.vnl ? flat(vnlPower(q)) + form() : t.vnl === false ? flat(t.s) + form() : t.s;
const leagueEnded = () => C.round >= C.sched.length;
const tableTeams = () => standings().map(x => ({ n: x.c.name, s: x.i ? x.c.str : 0, me: !x.i }));
const brazil = () => clubs.filter(k => k.tier.endsWith("A") && k.id !== C.club.id).map(k => ({ n: k.name, s: 77 + [...k.id].reduce((t, ch) => t + ch.charCodeAt(0), 0) % 9 + (C.tgrow?.[k.id] || 0) })).sort((a, b) => b.s - a.s);
const champOfSeason = () => { const { po, copa } = cups(); return po?.champ?.me || copa?.champ?.me };
const munOk = () => !C.club.sel && C.club.tier.endsWith("A") && champOfSeason();

function createCup(key) {
  let teams;
  if (key === "po") teams = tableTeams().slice(0, 8);
  if (key === "copa") teams = (!C.club.sel && C.club.tier.endsWith("A") ? tableTeams() : brazil()).slice(0, 8);
  if (key === "mun") teams = [{ n: C.club.name, me: true }, { n: "Conegliano", s: 85 }, { n: "VakıfBank", s: 83 }, { n: "Scandicci", s: 82 }, { n: "Fenerbahçe", s: 81 }, { n: "Milano", s: 80 }, { n: "Eczacıbaşı", s: 80 }, { n: brazil()[0].n, s: 79 }];
  if (key === "mun") teams.forEach(t => { if (t.s) t.s += Math.min(6, Math.floor(C.seasonNo / 2)) });
  cups()[key] = { teams, alive: teams.map((_, i) => i), log: [], groups: key === "mun", best: key === "po" && !C.club.sel ? 2 : 1 };
}
function play(cup, a, b, phase, best = 1) {
  const w = [0, 0]; let g = 0;
  while (Math.max(...w) < best) {
    const A = cup.teams[a], B = cup.teams[b], r = sim(power(A, cup.week), power(B, cup.week)); w[r.hs > r.as ? 0 : 1]++; g++;
    if (A.me || B.me) addCupStats(cup, r.sets.reduce((t, s) => t + s[A.me ? 0 : 1], 0));
    cup.log.push({ phase: best > 1 ? `${phase}, jogo ${g}` : phase, a: A.n, b: B.n, hs: r.hs, as: r.as, sets: r.sets, me: !!(A.me || B.me || A.vnl || B.vnl) });
  }
  return w[0] > w[1] ? [a, b] : [b, a];
}
function stepCup(key) {
  const k = cups()[key]; if (!k || k.champ) return;
  if (k.groups) {
    const top = [[0, 3, 4, 7], [1, 2, 5, 6]].map((g, n) => {
      const res = schedule(4).slice(0, 3).flatMap(rd => rd.map(([h, a]) => { const [w] = play(k, g[h], g[a], `Grupo ${"AB"[n]}`), l = k.log.at(-1); return { h, a, hs: l.hs, as: l.as } }));
      return standings(g.map(i => k.teams[i]), res).slice(0, 2).map(x => g[x.i]);
    });
    k.alive = [top[0][0], top[1][0], top[0][1], top[1][1]]; k.groups = false; return;
  }
  const n = k.alive.length, phase = n === 8 ? "Quartas" : n === 4 ? "Semifinal" : "Final", win = [], lose = [];
  if (n === 2 && k.third) play(k, ...k.third, "3º lugar");
  for (let i = 0; i < n / 2; i++) { const [w, l] = play(k, k.alive[i], k.alive[n - 1 - i], phase, k.best); win.push(w); lose.push(l) }
  if (n === 4) k.third = lose;
  k.alive = win;
  if (win.length === 1) crown(key, k, k.teams[win[0]], k.teams[lose[0]]);
}
const cupPrize = key => ({ po: C.club.sel || isA(C) ? 400000 : 150000, copa: 250000, mun: 600000, vnl: 500000 })[key] || 0;
function crown(key, k, champ, vice) {
  k.champ = champ; k.vice = vice;
  const name = key === "po" ? (C.club.sel ? "Finais da VNL" : C.club.tier) : CUP_NAMES[key];
  news(`${champ.n} é campeão: ${name}.`);
  const prize = cupPrize(key);
  if (champ.me) {
    C.budget += prize; k.prize = prize; C.rep = Math.min(100, C.rep + 8); C.conf = clamp(C.conf + 10, 0, 100);
    (C.titles ??= []).push(`${C.season}: ${name}`);
    if (prize) news(`Bônus pelo título (${name}): ${money(prize)}.`);
  } else if (vice.me && prize) { k.prize = Math.round(prize * .35 / 1000) * 1000; C.budget += k.prize; news(`Bônus de vice-campeã (${name}): ${money(k.prize)}.`) }
  if (key !== "vnl") giveCupMvp(key, k);
  if (key === "po" && !C.club.sel && !isA(C)) C.promoted = !!(champ.me || vice.me);
}

/* VNL: convocação, 3 semanas de 4 jogos, finais e prêmios */
const rate = (sel, name) => sel.rating - 8 + Math.floor(rng([...name].reduce((t, ch) => (t * 31 + ch.charCodeAt(0)) | 0, 1))() * 15);
const roster = sel => POSN.flatMap(pos => (sel[pos] || []).map(name => ({ name, pos, r: rate(sel, name) })));
function vnlPower() {
  // força = nota da seleção + (qualidade das convocadas em relação às melhores disponíveis) + bônus da comissão; elencos com mais nomes listados não ganham vantagem
  const v = cups().vnl, sel = sels.find(x => x.id === v.sel), ros = roster(sel).filter(p => !v.out.includes(p.name));
  const avg7 = a => a.map(p => p.r).sort((x, y) => y - x).slice(0, 7).reduce((t, x) => t + x, 0) / Math.max(1, Math.min(7, a.length));
  return sel.rating - 2 + (avg7(ros.filter(p => v.called.includes(p.name))) - avg7(ros)) + staffPower(C);
}
function startVnl(id) {
  const teams = sels.map(x => ({ n: x.nome, s: x.rating + Math.round(C.tgrow?.[x.id] || 0), id: x.id, me: false, vnl: x.id === id }));
  cups().vnl = { sel: id, teams, log: [], res: [], week: 0, out: [], called: roster(sels.find(x => x.id === id)).sort((a, b) => b.r - a.r).slice(0, 14).map(p => p.name) };
}
function stepVnl() {
  const v = cups().vnl;
  if (v.champ) return;
  if (v.week >= 3) {
    if (!v.alive) { v.alive = standings(v.teams, v.res).slice(0, 8).map(x => x.i); v.made = v.alive.includes(v.teams.findIndex(t => t.vnl)) }
    stepCup("vnl"); if (v.champ) awards(v); return;
  }
  const need = Math.min(12, roster(sels.find(x => x.id === v.sel)).length - v.out.length);
  if (v.called.length < need || v.called.length > 14) return toast(`Convoque de ${need} a 14 atletas.`);
  schedule(v.teams.length).slice(v.week * 4, v.week * 4 + 4).forEach(rd => rd.forEach(([h, a]) => {
    const r = sim(power(v.teams[h]), power(v.teams[a])); v.res.push({ h, a, hs: r.hs, as: r.as });
    if (v.teams[h].vnl || v.teams[a].vnl) v.log.push({ phase: `Semana ${v.week + 1}`, a: v.teams[h].n, b: v.teams[a].n, hs: r.hs, as: r.as, sets: r.sets, me: true });
  }));
  v.week++;
  if (v.week < 3 && Math.random() < .4) { const p = v.called[Math.random() * v.called.length | 0]; v.called = v.called.filter(x => x !== p); v.out.push(p); news(`VNL: ${p} se lesionou e saiu da lista.`) }
}
function awards(v) {
  const pool = [v.champ, v.vice].flatMap(t => roster(sels.find(x => x.id === t.id)).map(p => ({ ...p, team: t.n, score: p.r + Math.random() * 8 }))).sort((a, b) => b.score - a.score);
  v.awards = [["MVP", pool[0]], ...POSN.map(pos => [`Melhor ${pos.toLowerCase()}`, pool.find(p => p.pos === pos)])].filter(x => x[1]).map(([t, p]) => `${t}: ${p.name} (${p.team})`);
  if (v.champ.vnl || v.vice?.vnl) { const full = cupPrize("vnl"); v.prize = v.champ.vnl ? full : Math.round(full * .35 / 1000) * 1000; C.budget += v.prize; news(`VNL: bônus de ${money(v.prize)} pago pela federação.`) }
  natReview(v);
  if (v.champ.vnl) { C.rep = Math.min(100, C.rep + 8); (C.titles ??= []).push(`${C.season}: VNL`) }
}

/* tela */
const btn = (act, label, cls = "primary-button") => `<button class="${cls}" data-cup="${act}">${label}</button>`;
const games = k => k.log.filter(g => g.me || /Semi|Final|3º/.test(g.phase)).reverse().map(g => `<div class="result"><span><small>${g.phase}</small> ${esc(g.a)} <b>${g.hs} x ${g.as}</b> ${esc(g.b)}</span><span>${g.sets.map(x => x.join("-")).join(" / ")}</span></div>`).join("");
function cupCard(key, title, ready, why) {
  const k = cups()[key];
  const body = !k ? (ready ? btn("new:" + key, "Começar") : `<p class="note">${why}</p>`) : `${k.champ ? `<p><b>Campeão: ${esc(k.champ.n)}</b></p>` : btn("step:" + key, k.groups ? "Jogar fase de grupos" : `Jogar ${k.alive.length === 8 ? "quartas" : k.alive.length === 4 ? "semifinais" : "final"}`) + " " + btn("all:" + key, "Simular tudo", "ghost-button")}${cupExtra(k)}${games(k) || `<p class="note">${k.teams.map(t => esc(t.n)).join(", ")}</p>`}`;
  return `<div class="card cup"><h4>${title}</h4>${body}</div>`;
}
function vnlCard() {
  let v = cups().vnl; if (!v && C.nat && leagueEnded()) { startVnl(C.nat.id); v = cups().vnl }
  if (!leagueEnded()) return `<div class="card cup"><h4>VNL</h4><p class="note">A convocação abre quando a fase de classificação do clube terminar.</p></div>`;
  if (!v) {
    const inv = C.rep >= 80 ? sels.find(x => x.nome === "Brasil") : sels[[...(C.id + C.season)].reduce((n, ch) => n + ch.charCodeAt(0), 0) % sels.length];
    return `<div class="card cup"><h4>VNL</h4>${C.rep < 70 ? `<p class="note">Nenhuma seleção chamou você. Os convites chegam com reputação 70 ou mais (a sua é ${C.rep}).</p>` : `<p>📩 A seleção de <b>${esc(inv.nome)}</b> convidou você para a VNL.</p>${`<p class="note">Você continua no ${esc(C.club.name)} e a seleção disputa a VNL todo ano, junto com a sua carreira no clube. Você só deixa a seleção se a federação demitir você (campanhas ruins na VNL derrubam a confiança).</p>` + btn("natyes:" + inv.id, "Aceitar a seleção")}`}</div>`;
  }
  const tb = standings(v.teams, v.res).map(x => ({ ...x, c: { ...x.c, name: x.c.n }, i: x.c.vnl ? 0 : 1 }));
  const list = v.week < 3 ? `<p>Convocadas para a semana ${v.week + 1}: <b>${v.called.length}</b> (de 12 a 14)</p><div class="calls">${roster(sels.find(x => x.id === v.sel)).map(p => `<button class="train-btn${v.called.includes(p.name) ? " on" : ""}" aria-pressed="${v.called.includes(p.name)}" data-cup="call:${esc(p.name)}"${v.out.includes(p.name) ? " disabled" : ""}>${esc(p.name)} (${p.pos}, ${p.r})</button>`).join("")}</div>` : "";
  return `<div class="card cup"><h4>VNL${C.nat ? " · você é a técnica da seleção" : ""}</h4>${v.champ ? `<p><b>Campeã: ${esc(v.champ.n)}</b></p>${v.awards.map(a => `<p>${esc(a)}</p>`).join("")}` : list + btn("vnlstep", v.week < 3 ? `Jogar semana ${v.week + 1}` : "Jogar fase final")}${cupExtra(v)}${games(v)}${v.week ? table(tb) : ""}</div>`;
}
V.cups = () => {
  const sel = C.club.sel, half = C.round >= C.sched.length / 2;
  return `<h3>Torneios</h3>${C.titles?.length ? `<p><b>Seus títulos:</b> ${C.titles.map(esc).join("; ")}</p>` : ""}
  ${cupCard("po", sel ? "Finais da VNL" : "Playoffs da " + C.club.tier, leagueEnded(), "Os 8 primeiros se classificam ao fim da fase de classificação.")}
  ${sel ? "" : cupCard("copa", "Copa Brasil", half, "Começa na metade da temporada, com 8 clubes da Superliga A.") + cupCard("mun", "Mundial de Clubes", munOk(), "Vale vaga para quem vencer os playoffs da Superliga A ou a Copa Brasil.") + vnlCard()}`;
};
$("#dash").addEventListener("click", e => {
  const b = e.target.closest("[data-cup]"); if (!b) return;
  const [act, arg] = b.dataset.cup.split(":"), before = cups()[arg]?.log.length || 0;
  if (act === "natyes") { const x = sels.find(s => s.id === arg); if (x && confirm(`Aceitar também a seleção ${x.nome}? Você continua no ${C.club.name} e só deixa a seleção se for demitida.`)) { C.nat = { id: arg, conf: 60, since: C.season, log: [] }; startVnl(arg); news(`Você aceitou comandar a seleção ${x.nome}, além do ${C.club.name}.`) } save(); render(); return }
  if (act === "new") createCup(arg);
  else if (act === "step") stepCup(arg);
  else if (act === "all") while (!cups()[arg].champ) stepCup(arg);
  else if (act === "vnl") startVnl(arg);
  else if (act === "vnlstep") stepVnl();
  else if (act === "call") { const v = cups().vnl; v.called = v.called.includes(arg) ? v.called.filter(x => x !== arg) : [...v.called, arg] }
  save(); render();
  if (act === "step" || act === "all") { const k = cups()[arg], mineNew = k.log.slice(before).filter(g => g.me); popup(CUP_NAMES[arg], (k.champ ? `<p><b>Campeão: ${esc(k.champ.n)}</b></p>` + cupExtra(k) : "") + (games({ log: mineNew.length ? mineNew : k.log.slice(before) }))) }
});
function finishCups() {
  if (C.nat && !C.club.sel && leagueEnded()) { if (!cups().vnl) startVnl(C.nat.id); autoVnl() }
  for (const key of ["copa", "po", "mun"]) {
    if (C.club.sel && key !== "po") continue;
    if (!cups()[key] && (key !== "mun" || munOk())) createCup(key);
    while (cups()[key] && !cups()[key].champ) stepCup(key);
  }
}
const baseNext = nextSeason;
nextSeason = id => { if (C.over) return; if (!C.fired) finishCups(); C.cups = {}; baseNext(id) };
