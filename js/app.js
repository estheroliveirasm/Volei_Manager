const $ = s => document.querySelector(s), LIST = "vm:list", CK = id => "vm:c:" + id;
const AVATARS = [["avatar-1", "Cabelos ondulados"], ["avatar-2", "Cabelos loiros"], ["avatar-3", "Cabelos cacheados"], ["avatar-4", "Cabelos lisos"]];
const POSN = ["Levantadora", "Oposta", "Ponteira", "Central", "Líbero"];
const SQUAD = [["Levantadora", 3], ["Oposta", 3], ["Ponteira", 5], ["Central", 5], ["Líbero", 2]];
const EXP = ["Ponteira", "Central", "Oposta", "Ponteira", "Central", "Levantadora", "Líbero"], SLOTN = ["P4", "P3", "P2", "P5", "P6", "P1", "Líbero"];
const W = { Levantadora: { lev: 3, tat: 2, con: 1, sak: 1 }, Oposta: { ata: 3, sak: 1, blo: 1, for: 1, imp: 1 }, Ponteira: { ata: 2, rec: 2, def: 1, sak: 1, imp: 1 }, Central: { blo: 3, ata: 2, imp: 1, agi: 1 }, Líbero: { rec: 3, def: 3, agi: 1, con: 1 } };
const AT = { ata: "Ataque", blo: "Bloqueio", sak: "Saque", rec: "Recepção", def: "Defesa", lev: "Levantamento", for: "Força", imp: "Impulsão", res: "Resistência", agi: "Agilidade", tat: "Inteligência tática", con: "Concentração", cns: "Consistência", pot: "Potencial" };
const GRP = [["Técnicos", "ata blo sak rec def lev"], ["Físicos", "for imp res agi"], ["Mentais", "tat con cns"], ["Especiais", "pot"]];
const STAFF_FX = { asst: "+0,5 de força do time por nível (tática)", fis: "+0,3 de força por nível e menos cansaço nas partidas", fisio: "menos lesões e recuperação mais rápida", anal: "+0,7 de força por nível (estuda o adversário)", lev: "+0,3 de força por nível e levantadoras evoluem mais rápido", olh: "mais olheiros em missão e promessas melhores" };
const STAFF = [["asst", "Treinadora assistente"], ["fis", "Preparadora física"], ["fisio", "Fisioterapeuta"], ["anal", "Analista de desempenho"], ["lev", "Treinadora de levantadoras"], ["olh", "Chefe de olheiros"]];
const NAV = [["home", "Início"], ["lineup", "Escalação"], ["squad", "Elenco"], ["match", "Partida"], ["market", "Mercado"], ["youth", "Base"], ["fin", "Finanças"], ["table", "Tabela"], ["leagues", "Outras ligas"], ["sels", "Seleções"], ["staff", "Comissão"], ["news", "Notícias"], ["offers", "Propostas"]];
const FIRST = "Ana Bia Carol Dani Fernanda Gabi Helena Isa Julia Karina Laura Mari Nathalia Paula Rafa Sara Tati Vivi Yasmin Lu Alice Amanda Aline Bruna Camila Clara Débora Elisa Emily Flávia Giovana Heloísa Ingrid Jaqueline Jéssica Kamila Larissa Letícia Lívia Luana Manuela Marcela Melissa Milena Mirella Natália Nicole Olívia Patrícia Priscila Raquel Renata Sabrina Sofia Stella Taís Thaís Valentina Vanessa Vitória Yara Zoe Cecília Lorena Bianca Tainá Rebeca Luiza".split(" ");
const LAST = "Silva Souza Costa Lima Rocha Alves Moreira Duarte Ribeiro Barros Teixeira Nunes Pires Campos Freitas Araújo Martins Dias Cardoso Lopes Almeida Andrade Azevedo Batista Borges Braga Brito Caldeira Carvalho Castro Cavalcanti Coelho Correia Cunha Farias Fernandes Ferreira Figueiredo Fonseca Franco Garcia Gomes Gonçalves Guimarães Leal Macedo Machado Marques Melo Mendes Miranda Monteiro Moraes Moura Neves Oliveira Pacheco Peixoto Pereira Pinheiro Prado Queiroz Ramos Reis Rezende Sales Santana Santos Siqueira Tavares Torres Vasconcelos Vieira Xavier".split(" ");
const REG = [["Norte", 20000, 0], ["Centro-Oeste", 25000, 2], ["Nordeste", 30000, 4], ["Sul", 35000, 6], ["Sudeste", 45000, 8]];
const WEEKLY = [["w30", "Vença a partida por 3 sets a 0."], ["win", "Vença a partida."], ["gap", "Vença ao menos um set com 8 pontos ou mais de diferença."]];
const MONTHLY = [["m3", "Vença 3 das próximas 4 partidas."], ["sets", "Conquiste 10 sets ou mais nas próximas 4 partidas."]];
const MAX_SEASONS = 15, MAX_YOUTH = 12, STAFF_COST = 6000, XSC_COST = 60000, XSC_MAX = 6, XSC_UPKEEP = 3000, TRAIN_COST = 8000, YTRAIN_COST = 4000;
let clubs = [], players = [], sels = [], C = null, view = "home", M = null, selSlot = null, selP = null, selY = null, SKIP = false, sqF = { q: "", pos: "", role: "" }, selAvatar = AVATARS[0][0], selClub = null, toastTimer;

const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const money = n => new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 }).format(n);
const avatarSrc = a => `assets/avatars/${AVATARS.some(x => x[0] === a) ? a : AVATARS[0][0]}.jpg`;
const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 };
const initials = n => n.split(" ").map(x => x[0]).slice(0, 2).join("");
const shuffle = a => [...a].sort(() => Math.random() - .5), pl = (id, c = C) => c.squad.find(p => p.id === id);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// Superliga B tem elencos bem mais fracos que a A
const baseOf = c => c.sel ? c.rating : c.tier.endsWith("A") ? 72 : c.tier.endsWith("B") ? 54 : 44;
const isA = c => c.club.sel || c.club.tier.endsWith("A");
const asClub = s => ({ id: s.id, name: s.nome, city: "Seleção nacional", tier: "VNL", rating: s.rating, sel: s });
const findClub = id => clubs.find(k => k.id === id) || asClub(sels.find(x => x.id === id));
const selRoster = s => { const q = []; for (let i = 0; i < 8; i++) POSN.forEach(pos => { const n = s[pos]?.[i]; if (n && q.length < 18) q.push({ name: n, pos, real: true }) }); return q };
const repName = r => r < 20 ? "Iniciante" : r < 45 ? "Em ascensão" : r < 70 ? "Reconhecida" : "Elite";
function toast(m) { const t = $("#toast"); t.textContent = m; t.hidden = false; clearTimeout(toastTimer); toastTimer = setTimeout(() => t.hidden = true, 2800) }
function news(t) { C.news.unshift(`${C.season} · rodada ${Math.min(C.round + 1, C.sched.length)}: ${t}`); C.news.length = Math.min(C.news.length, 50) }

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
  if (o) { C = migrate(JSON.parse(localStorage.getItem(CK(o.dataset.open)))); view = "home"; M = null; render() }
  if (rn) { const x = l.find(i => i.id === rn.dataset.ren), n = prompt("Novo nome da carreira:", x.name); if (n?.trim()) { x.name = n.trim().slice(0, 40); localStorage.setItem(LIST, JSON.stringify(l)); const c = JSON.parse(localStorage.getItem(CK(x.id))); c.name = x.name; localStorage.setItem(CK(x.id), JSON.stringify(c)); renderCareers() } }
  if (d && confirm("Excluir esta carreira para sempre?")) { localStorage.removeItem(CK(d.dataset.del)); localStorage.setItem(LIST, JSON.stringify(l.filter(i => i.id !== d.dataset.del))); renderCareers() }
};

/* ---------- atletas (todas as atletas fictícias são criadas pelo jogo) ---------- */
function overall(p) { const w = W[p.pos], t = Object.values(w).reduce((a, b) => a + b); return Math.round(Object.entries(w).reduce((s, [k, v]) => s + p.at[k] * v, 0) / t) }
// garante espaço para evoluir: quanto mais jovem, mais acima da nota fica o potencial
const roomOf = (p, rnd) => { const a = p.age ?? 25; return Math.round(a < 22 ? 5 + rnd() * 10 : a < 26 ? 2 + rnd() * 6 : a < 30 ? rnd() * 3 : 0) };
function giveRoom(p, rnd) { p.at.pot = Math.min(95, Math.max(p.at.pot, p.ovr + roomOf(p, rnd))) }
// posições com poucos atributos pesados (líbero) variavam mais e dominavam o topo de potencial: o ruído é ajustado por posição
const NOISE = Object.fromEntries(Object.entries(W).map(([pos, w]) => { const t = Object.values(w).reduce((a, b) => a + b), s = Math.sqrt(Object.values(w).reduce((a, b) => a + b * b, 0)) / t; return [pos, 8.49 / s] }));
function mk(r, base, pos, name, age, real, extra = 0) {
  const at = {}, sh = (r() - .5) * 6; for (const k in AT) at[k] = clamp(Math.round(base + 1 + sh + (r() - .5) * (k === "pot" ? 18 : NOISE[pos]) + (W[pos][k] ? 7 : 0) + (k === "pot" ? extra : 0)), 30, 95);
  const p = { name, pos, age, real, at, inj: 0 }; p.ovr = overall(p); if (age != null || real) giveRoom(p, r); return p;
}
const price = p => Math.round((Math.pow(Math.max(p.ovr - 50, 1), 2) * 700 + 20000 + Math.max(0, p.at.pot - 70) * 2000 + (p.age && p.age < 22 ? 30000 : 0)) / 1000) * 1000;
const wageOf = p => Math.max(2000, Math.round(Math.pow(Math.max(p.ovr - 40, 0), 2) * 8 / 100) * 100);
const fname = r => FIRST[r() * FIRST.length | 0] + " " + LAST[r() * LAST.length | 0];
const nid = c => Math.max(0, ...c.squad.map(x => x.id), ...c.loans.map(l => l.p.id)) + 1;
const SQW = SQUAD.reduce((t, [, n]) => t + n, 0);
const randPos = r => { let x = r() * SQW; for (const [p, n] of SQUAD) { if (x < n) return p; x -= n } return "Ponteira" };
function newFict(r, base, pos, name) { pos = pos || randPos(r); const p = mk(r, base - 3, pos, name || fname(r), 17 + (r() * 5 | 0), false, 12); if (pos === "Líbero") p.at.pot = Math.max(p.ovr, p.at.pot - 3); p.club = "Livre"; return p }
function growY(p, amt) { for (const k in p.at) if (k !== "pot" && p.ovr < p.at.pot) p.at[k] = Math.min(95, p.at[k] + (Math.random() * (amt + 1) | 0)); p.ovr = overall(p) }
function newProspect(c, q) {
  const r = rng(Date.now() + (Math.random() * 1e6 | 0)), p = mk(r, baseOf(c.club) - 24, randPos(r), fname(r), 16 + (r() * 3 | 0), false);
  p.at.pot = Math.round(Math.min(95, baseOf(c.club) + 2 + q + r() * 12 - (p.pos === "Líbero" ? 3 : 0))); p.ovr = overall(p); p.id = c.yid++; return p;
}
function buildSquad(club) {
  const r = rng(Date.now()), base = baseOf(club), need = Object.fromEntries(SQUAD);
  const sq = club.sel ? selRoster(club.sel) : players.filter(p => p.club === club.id).map(p => ({ name: p.name, pos: p.pos, real: true }));
  sq.forEach(p => { if (p.pos) need[p.pos]-- });
  while (sq.length < 18) sq.push({ name: fname(r), pos: null, real: false });
  return sq.map((q, i) => {
    let prov = false; if (!q.pos) { q.pos = Object.keys(need).sort((a, b) => need[b] - need[a])[0]; need[q.pos]--; prov = true }
    const p = mk(r, base, q.pos, q.name, q.real ? null : 18 + (r() * 16 | 0), q.real); p.id = i; if (prov) p.prov = true;
    p.wage = wageOf(p); p.ctr = 1 + (r() * 3 | 0); return p;
  });
}
function genMarket(c) {
  const r = rng(Date.now()), base = baseOf(c.club), m = [];
  if (c.club.sel) return [];
  const own = new Set((c.squad || []).map(p => p.name)), pool = players.filter(p => !own.has(p.name) && p.club !== c.club.id && clubs.find(x => x.id === p.club)?.tier === c.club.tier);
  for (let i = 0; i < 8 && pool.length; i++) { const q = pool.splice(r() * pool.length | 0, 1)[0], p = mk(r, base, q.pos || randPos(r), q.name, null, true); p.club = clubs.find(x => x.id === q.club).name; if (!q.pos) p.prov = true; m.push(p) }
  for (let i = 0; i < 6; i++) m.push(newFict(r, base));
  return m.map(p => ({ p, price: price(p) }));
}
// jogadoras livres: ex-atletas do seu clube + fictícias criadas pelo jogo
function genFree(c, ex = []) {
  if (c.club.sel) return [];
  const r = rng(Date.now() + 7), l = ex.map(p => ({ p, bonus: Math.round(wageOf(p) * 8 / 1000) * 1000 }));
  for (let i = 0; i < 5; i++) { const p = newFict(r, baseOf(c.club), null); l.push({ p, bonus: Math.round(wageOf(p) * 8 / 1000) * 1000 }) }
  return l;
}

/* ---------- finanças ---------- */
const payroll = c => c.club.sel ? 0 : c.squad.reduce((s, p) => s + (p.wage ?? wageOf(p)), 0);
const youthCost = c => c.club.sel ? 0 : c.youth.length * 1500;
const staffCost = c => Object.values(c.staff).reduce((a, b) => a + b, 0) * STAFF_COST + (c.xscouts || 0) * XSC_UPKEEP;
const isC = c => !c.club.sel && c.club.tier.endsWith("C");
const income = c => (c.club.sel ? 150000 : (isA(c) ? 260000 : isC(c) ? 60000 : 90000) + c.rep * 1000) + c.mods.reduce((s, m) => s + m.inc, 0);
const winBonus = c => isA(c) ? 30000 : isC(c) ? 8000 : 15000;
const net = c => income(c) - payroll(c) - staffCost(c) - youthCost(c);
// cota de patrocínio e TV paga no início de cada temporada
const startCash = c => c.club.sel ? 200000 : Math.round(((isA(c) ? 300000 : isC(c) ? 60000 : 120000) + c.rep * 2000) / 1000) * 1000;
const scoutCap = c => 1 + c.staff.olh + (c.xscouts || 0);

/* ---------- temporada ---------- */
function schedule(n) {
  const t = [...Array(n).keys()]; if (n % 2) t.push(-1);
  const m = t.length, rs = [];
  for (let r = 0; r < m - 1; r++) { const rd = []; for (let i = 0; i < m / 2; i++) { const a = t[i], b = t[m - 1 - i]; if (a < 0 || b < 0) continue; rd.push(r % 2 ? [b, a] : [a, b]) } rs.push(rd); t.splice(1, 0, t.pop()) }
  return [...rs, ...rs.map(rd => rd.map(([a, b]) => [b, a]))];
}
const clubBase = x => x.nome ? x.rating + 9 : baseOf({ tier: x.tier }) + 5 + [...x.id].reduce((t, ch) => t + ch.charCodeAt(0), 0) % 9;
const teamStr = (c, x) => Math.min(96, clubBase(x) + (c.tgrow?.[x.id] || 0));
// a cada temporada os rivais contratam e melhoram; se você está muito acima da liga, eles reagem mais forte
function growTeams(c) {
  c.tgrow ??= {};
  const rivals = (c.teams || []).slice(1), mean = rivals.length ? rivals.reduce((t, x) => t + x.str, 0) / rivals.length : 0;
  const band = rivals.length ? Math.min(3, Math.max(0, S(c) - mean - 3) * .4) : 0;
  [...clubs, ...sels].forEach(x => { c.tgrow[x.id] = clamp((c.tgrow[x.id] || 0) + Math.random() * 3 - 1.4, -4, 14) });
  rivals.forEach(t => { c.tgrow[t.id] = Math.min(14, (c.tgrow[t.id] || 0) + band) });
}
function setupSeason(c) {
  const base = baseOf(c.club);
  c.teams = c.club.sel ? [c.club, ...sels.filter(x => x.id !== c.club.id).map(x => ({ ...asClub(x), str: teamStr(c, x) }))] : [c.club, ...clubs.filter(x => x.tier === c.club.tier && x.id !== c.club.id).map(x => ({ ...x, str: teamStr(c, x) }))];
  c.sched = schedule(c.teams.length); c.results = []; c.round = 0; c.market = genMarket(c); c.free = genFree(c, c.expired || []); c.expired = []; c.event = null; autoLineup(c);
  const mineS = S(c), rank = 1 + c.teams.slice(1).filter(t => t.str > mineS).length;
  c.goals = { pos: Math.min(c.teams.length, rank), cash: c.budget }; c.chal = newChal(c);
}
function newCareer(trainer, club, mode) {
  const id = "c" + Date.now(), c = { id, name: `${trainer.name} · ${club.name}`, trainer, club, mode, season: "2026/27", seasonNo: 1, squad: buildSquad(club), budget: 1200000, rep: 10, conf: 60, staff: { asst: 0, fis: 0, fisio: 0, anal: 0, lev: 0, olh: 0 }, formation: "5-1", tactic: "equilibrada", news: [], history: [], offers: [], promoted: false, relegated: false, loans: [], youth: [], scouts: [], xscouts: 0, awards: [], titles: [], potFix: 2, yid: 1000, mods: [], expired: [], fired: null, over: false };
  setupSeason(c); return c;
}
// compatibilidade com carreiras salvas em versões anteriores
function migrate(c) {
  c.seasonNo ??= Math.max(1, (c.history?.length || 0) + 1); c.conf ??= 60; c.loans ??= []; c.youth ??= []; c.scouts ??= []; c.yid ??= 1000; c.mods ??= []; c.expired ??= []; c.fired ??= null; c.over ??= false; c.staff.olh ??= 0; c.xscouts ??= 0; c.awards ??= []; c.titles ??= [];
  c.squad.forEach(p => { p.wage ??= wageOf(p); p.ctr ??= 1 + (p.id % 3) });
  if ((c.potFix || 0) < 2) { c.squad.forEach(p => { p.at.pot = Math.min(95, p.ovr + roomOf(p, Math.random)) }); c.youth.forEach(p => giveRoom(p, Math.random)); c.potFix = 2 }
  c.free ??= genFree(c); c.event ??= null;
  if (!c.goals) { const mineS = S(c), rank = 1 + c.teams.slice(1).filter(t => t.str > mineS).length; c.goals = { pos: Math.min(c.teams.length, rank), cash: c.budget } }
  c.chal ??= newChal(c); return c;
}
function autoLineup(c) {
  const used = new Set(), L = Array(7).fill(null);
  [5, 6, 2, 0, 3, 1, 4].forEach(i => { const best = c.squad.filter(p => !used.has(p.id) && !p.inj).sort((a, b) => (b.pos === EXP[i]) - (a.pos === EXP[i]) || b.ovr - a.ovr)[0] || c.squad.find(p => !used.has(p.id)); L[i] = best.id; used.add(best.id) });
  c.lineup = L;
}
const staffPower = c => c.staff.anal * .7 + c.staff.asst * .5 + c.staff.lev * .3 + c.staff.fis * .3;
const S = (c = C) => c.lineup.reduce((s, id, i) => { const p = pl(id, c); return s + p.ovr - (p.pos !== EXP[i] ? 5 : 0) - (p.inj ? 15 : 0) }, 0) / 7 + staffPower(c);
const str = i => i ? C.teams[i].str : S();
function sim(a, b, rnd = Math.random) {
  const sets = [], w = [0, 0];
  while (w[0] < 3 && w[1] < 3) { let x = 0, y = 0; const max = w[0] + w[1] === 4 ? 15 : 25; while (!(Math.max(x, y) >= max && Math.abs(x - y) >= 2)) rnd() < 1 / (1 + Math.exp(-(a - b) / 14)) ? x++ : y++; sets.push([x, y]); w[x > y ? 0 : 1]++ }
  return { sets, hs: w[0], as: w[1] };
}
function standings(teams = C.teams, results = C.results) {
  const t = teams.map((c, i) => ({ i, c, j: 0, v: 0, pts: 0, sp: 0, sc: 0 }));
  results.forEach(m => [[m.h, m.hs, m.as], [m.a, m.as, m.hs]].forEach(([i, f, c]) => { const x = t[i]; x.j++; x.sp += f; x.sc += c; if (f > c) { x.v++; x.pts += c < 2 ? 3 : 2 } else x.pts += f === 2 ? 1 : 0 }));
  return t.sort((a, b) => b.pts - a.pts || b.v - a.v || (b.sp - b.sc) - (a.sp - a.sc));
}
const mine = m => !m.h || !m.a;
const myPos = () => standings().findIndex(x => !x.i) + 1;

/* ---------- outras ligas (simuladas junto com a sua, sem ocupar o salvamento) ---------- */
const FOREIGN = {
  ita: ["Itália · Serie A1", "Prosecco DOC Imoco Conegliano;Savino Del Bene Scandicci;Numia Vero Volley Milano;Igor Gorgonzola Novara;Reale Mutua Fenera Chieri '76;Megabox Vallefoglia;ChorusLife Volley Bergamo;Laica UYBA Busto Arsizio;Il Bisonte Firenze;Granda Volley Cuneo;Omag-MT San Giovanni in Marignano;CBF Balducci HR Macerata;Banca Valsabbina Millenium Brescia;CDA Volley Talmassons FVG"],
  tur: ["Turquia · Sultanlar Ligi", "VakıfBank;Fenerbahçe;Eczacıbaşı;Galatasaray;Türk Hava Yolları;Zeren Spor;Beşiktaş;Kuzeyboru;Aras Kargo;Nilüfer Belediyespor;Göztepe;İlbank;Afyon Belediye Yüntaş;Manisa BBSK"]
};
let league = "ita";
const leagueList = () => [["sla", "Brasil · Superliga A"], ["slb", "Brasil · Superliga B"], ["slc", "Brasil · Superliga C"], ["ita", FOREIGN.ita[0]], ["tur", FOREIGN.tur[0]]].filter(([k]) => k !== (C.club.sel ? "vnl" : isA(C) ? "sla" : isC(C) ? "slc" : "slb"));
function leagueTable(key) {
  const teams = FOREIGN[key] ? FOREIGN[key][1].split(";").map((name, i) => ({ name, str: 82 - i * 1.3 }))
    : key === "vnl" ? sels.map(x => ({ name: x.nome, str: x.rating }))
    : clubs.filter(x => x.tier.endsWith(key.slice(-1).toUpperCase())).map(x => ({ name: x.name, str: ({ sla: 77, slb: 59, slc: 49 })[key] + [...x.id].reduce((t, ch) => t + ch.charCodeAt(0), 0) % 9 }));
  const sc = schedule(teams.length), rounds = Math.round(C.round / C.sched.length * sc.length);
  const rnd = rng([...(C.id + C.season + key)].reduce((t, ch) => (t * 31 + ch.charCodeAt(0)) | 0, 7));
  const res = sc.slice(0, rounds).flatMap(rd => rd.map(([h, a]) => ({ h, a, ...sim(teams[h].str, teams[a].str, rnd) })));
  return { rounds, total: sc.length, tb: standings(teams, res).map(x => ({ ...x, i: 1 })) };
}

/* ---------- desafios semanais e mensais ---------- */
function newChal(c, keepM) {
  const a = isA(c), w = WEEKLY[Math.random() * WEEKLY.length | 0], m = MONTHLY[Math.random() * MONTHLY.length | 0];
  return { w: { id: w[0], txt: w[1], reward: a ? 30000 : 12000 }, m: keepM && c.chal?.m ? c.chal.m : { id: m[0], txt: m[1], reward: a ? 90000 : 40000, played: 0, wins: 0, sets: 0 } };
}
function resolveChal(my) {
  const c = C, f = my.h ? my.as : my.hs, g = my.h ? my.hs : my.as, won = f === 3, ms = my.sets.map(s => my.h ? [s[1], s[0]] : s);
  const okW = { w30: won && g === 0, win: won, gap: ms.some(([a, b]) => a - b >= 8) }[c.chal.w.id];
  if (okW) { c.budget += c.chal.w.reward; c.conf = clamp(c.conf + 2, 0, 100); news(`Desafio semanal cumprido: +${money(c.chal.w.reward)}.`) }
  const m = c.chal.m; m.played++; m.wins += won ? 1 : 0; m.sets += f;
  if (m.played >= 4) {
    if (m.id === "m3" ? m.wins >= 3 : m.sets >= 10) { c.budget += m.reward; c.conf = clamp(c.conf + 5, 0, 100); news(`Desafio mensal cumprido: +${money(m.reward)}.`) } else news("Desafio mensal não cumprido.");
    c.chal = newChal(c); return;
  }
  c.chal = newChal(c, true);
}

/* ---------- eventos inesperados ---------- */
function rollEvent() {
  const c = C, x = Math.random();
  if (c.event && c.round - c.event.round >= 2) { news(`A proposta do ${c.event.from} por ${money(c.event.value)} expirou.`); c.event = null }
  if (Math.random() > .15) return;
  if (x < .4 && !c.club.sel && false) {
    const p = c.squad[Math.random() * c.squad.length | 0], from = clubs.filter(k => k.id !== c.club.id)[Math.random() * (clubs.length - 1) | 0];
    c.event = { type: "bid", pid: p.id, from: from.name, value: Math.round(price(p) * (1.05 + Math.random() * .35) / 1000) * 1000, round: c.round };
    news(`${from.name} fez uma proposta de ${money(c.event.value)} por ${p.name}. Decida na tela Início.`);
  } else if (x < .65 && !c.club.sel && !c.mods.some(m => m.inc > 0)) {
    c.mods.push({ label: "Novo patrocinador", inc: isA(c) ? 40000 : 15000, left: 8 }); news("Novo patrocinador fechado: mais receita nas próximas 8 rodadas.");
  } else if (x < .85 && !c.club.sel && !c.mods.some(m => m.inc < 0)) {
    c.mods.push({ label: "Crise financeira", inc: isA(c) ? -60000 : -25000, left: 6 }); news("Crise financeira: um patrocinador rompeu o contrato. Receita menor por 6 rodadas.");
  } else { const p = c.squad[Math.random() * c.squad.length | 0], k = Object.keys(W[p.pos])[0]; p.at[k] = Math.min(95, p.at[k] + 2); p.ovr = overall(p); news(`${p.name} vive grande fase e evoluiu em ${AT[k].toLowerCase()}.`) }
}

/* ---------- diretoria e demissão ---------- */
function fire(reason) {
  const c = C, tb = standings(), pos = tb.findIndex(x => !x.i) + 1, last = c.history[c.history.length - 1];
  c.rep = Math.max(0, c.rep - 4);
  if (c.round >= c.sched.length && last?.season === c.season) last.note = "Demitida"; else c.history.push({ season: c.season, club: c.club.name, tier: c.club.tier, pos, pts: tb[pos - 1].pts, note: `Demitida na rodada ${c.round}` });
  c.fired = { reason, club: c.club.name }; c.over = c.seasonNo >= MAX_SEASONS; M = null;
  c.offers = c.over ? [] : shuffle(clubs.filter(x => x.id !== c.club.id && (!x.tier.endsWith("A") || c.rep >= 60))).slice(0, 3).map(x => x.id);
  news(`${c.club.name} demitiu ${c.trainer.name}. Motivo: ${reason}.`);
}
function finishRound(ur) {
  const c = C, out = c.sched[c.round].map(([h, a]) => ur && (!h || !a) ? { round: c.round, ...ur } : { round: c.round, h, a, ...sim(str(h), str(a)) });
  const my = out.find(mine), won = my && (my.h ? my.as : my.hs) === 3, before = c.conf;
  c.results.push(...out);
  const line = m => ({ home: c.teams[m.h].name, away: c.teams[m.a].name, hs: m.hs, as: m.as, sets: m.sets });
  c.last = my ? { ...line(my), won, round: c.round + 1, others: out.filter(m => m !== my).map(line) } : null;
  const bonus = won ? winBonus(c) : my ? winBonus(c) / 2 : 0, saldo = Math.max(0, net(c) + bonus); c.budget += saldo; if (my) c.lastSaldo = saldo;
  c.mods.forEach(m => m.left--); c.mods = c.mods.filter(m => m.left > 0);
  if (my) {
    const opp = my.h || my.a, d = S() - C.teams[opp].str;
    const rf = my.h ? my.as : my.hs, ra = my.h ? my.hs : my.as, rc = (c.rec ??= { j: 0, v: 0, d: 0, sp: 0, sc: 0 }); rc.j++; won ? rc.v++ : rc.d++; rc.sp += rf; rc.sc += ra;
    c.conf = clamp(c.conf + (won ? 3 + (d < -4 ? 2 : 0) : -1), 0, 100);
    news(`${won ? "Vitória" : "Derrota"} ${my.h ? `contra ${c.teams[my.h].name}` : `sobre ${c.teams[my.a].name}`}: ${my.hs} x ${my.as}.`);
    resolveChal(my);
  }
  if (c.budget < 0) { c.conf = clamp(c.conf - 1, 0, 100); news("Caixa negativo: a diretoria está preocupada com as contas.") }
  if (c.conf <= 35 && before > 35) news("A diretoria está insatisfeita com os resultados. Cuidado com a sua vaga!");
  // treino automático pela comissão técnica
  const lv = STAFF.filter(s => s[0] !== "olh").reduce((a, s) => a + c.staff[s[0]], 0), evo = [];
  c.squad.forEach(p => { if (p.inj) p.inj = Math.max(0, p.inj - 1 - (Math.random() < .25 * c.staff.fisio ? 1 : 0)); if (Math.random() < .05 + .03 * lv + (p.pos === "Levantadora" ? .04 * c.staff.lev : 0) + ((p.age ?? 25) < 24 ? .05 : 0)) { const ks = Object.keys(p.at), k = ks[Math.random() * ks.length | 0]; if (p.at[k] < 95) { p.at[k]++; const o = p.ovr; p.ovr = overall(p); if (p.ovr > o) evo.push(p.name) } } });
  if (evo.length) news(`Treino: ${evo.slice(0, 3).join(", ")} evoluíram.`);
  // categoria de base e olheiros
  c.youth.forEach(p => { if (p.ovr < p.at.pot && Math.random() < .3 + .05 * c.staff.fis) { const ks = Object.keys(p.at).filter(k => k !== "pot"), k = ks[Math.random() * ks.length | 0]; p.at[k] = Math.min(95, p.at[k] + 1); p.ovr = overall(p) } });
  c.scouts.forEach(s => s.left--);
  c.scouts.filter(s => s.left <= 0).forEach(s => {
    const n = 1 + (Math.random() < .5 ? 1 : 0) + (c.staff.olh >= 2 ? 1 : 0); let got = 0;
    for (let i = 0; i < n && c.youth.length < MAX_YOUTH; i++) { c.youth.push(newProspect(c, REG[s.reg][2] + c.staff.olh * 2)); got++ }
    news(got ? `Olheiros voltaram do ${REG[s.reg][0]} com ${got} promessa${got > 1 ? "s" : ""}. Veja a aba Base.` : `Olheiros voltaram do ${REG[s.reg][0]}, mas a base está cheia.`);
  });
  c.scouts = c.scouts.filter(s => s.left > 0);
  if (Math.random() < .12 - c.staff.fisio * .03) { const p = pl(c.lineup[Math.random() * 7 | 0]); p.inj = 2 + (Math.random() * 3 | 0); news(`Lesão: ${p.name} fora por ${p.inj} rodadas.`); autoLineup(c) }
  rollEvent();
  c.round++;
  if (c.round % 2 === 0 && !c.club.sel && c.round < c.sched.length) {
    c.market = genMarket(c); c.free = genFree(c, c.free.filter(l => l.p.ctr === 0).map(l => l.p)); news("O mercado foi atualizado com novas atletas.");
  }
  if (c.round >= c.sched.length) endSeason();
  else if (c.round >= 6 && (c.conf <= 15 || c.budget < -600000)) fire(c.budget < -600000 ? "crise financeira no clube" : "resultados abaixo do esperado");
  save(); toast(c.fired ? "Você foi demitida." : `Rodada encerrada. Saldo: ${money(saldo)}.`); render();
}
function endSeason() {
  const c = C, tb = standings(), pos = tb.findIndex(x => !x.i) + 1, half = pos <= tb.length / 2, d = pos === 1 ? 15 : pos <= 3 ? 8 : half ? 3 : -4;
  c.rep = Math.max(0, Math.min(100, c.rep + d)); c.history.push({ season: c.season, club: c.club.name, tier: c.club.tier, pos, pts: tb[pos - 1].pts });
  returnLoans(c);
  if (pos === 1) { news(`${c.club.name} terminou a fase de classificação em 1º.`); (c.titles ??= []).push(`${c.season}: Fase de classificação · ${c.club.tier}`) }
  c.promoted = pos <= 2 && !c.club.sel && !isA(c); c.relegated = !c.club.sel && !isC(c) && pos > tb.length - 2;
  if (c.relegated) news(`${c.club.name} foi rebaixado para a Superliga ${isA(c) ? "B" : "C"}.`);
  // premiação e metas da diretoria
  const k = isA(c) ? 1 : .4, prize = Math.round(750000 * k * (pos === 1 ? 1 : pos <= 3 ? .6 : half ? .3 : .15) / 1000) * 1000;
  c.budget += prize; news(`Premiação da temporada: ${money(prize)}.`);
  const posOk = pos <= c.goals.pos, cashOk = c.budget >= c.goals.cash;
  c.conf = clamp(c.conf + (posOk ? 10 + (pos === 1 ? 10 : 0) : -Math.min(12, (pos - c.goals.pos) * 2)) + (cashOk ? 0 : -3) - (c.relegated ? 15 : 0), 0, 100);
  if (posOk && cashOk) { const b = Math.round(300000 * k / 1000) * 1000; c.budget += b; news(`Metas da diretoria cumpridas: bônus de ${money(b)}.`) }
  else news(`Metas da diretoria não cumpridas${posOk ? "" : ` (meta: ${c.goals.pos}º lugar)`}${cashOk ? "" : " (caixa abaixo do esperado)"}.`);
  c.over = c.seasonNo >= MAX_SEASONS;
  news(`Temporada encerrada em ${pos}º lugar. Reputação ${d >= 0 ? "+" : ""}${d}.`);
  if (c.conf <= 15 && !c.relegated) return fire(c.relegated ? "rebaixamento" : "resultados abaixo do esperado");
  c.offers = c.over || c.club.sel ? [] : shuffle([...clubs.filter(x => x.id !== c.club.id && (c.rep >= 45 || !x.tier.endsWith("A")))]).slice(0, 3).map(x => x.id);
}
function nextSeason(id) {
  const c = C;
  if (c.over) return;
  growTeams(c);
  if (id) { c.club = findClub(id); c.squad = buildSquad(c.club); c.budget = 1200000; c.loans = []; c.youth = []; c.scouts = []; c.mods = []; c.expired = []; c.conf = 60; c.fired = null; news(`Você assumiu o ${c.club.name}.`) }
  else {
    const lv = "CBA".indexOf(c.club.tier.slice(-1)), step = c.promoted ? 1 : c.relegated ? -1 : 0;
    if (step && !c.club.sel) { c.club = { ...c.club, tier: "Superliga " + "CBA"[lv + step] }; news(`${c.club.name} agora disputa a ${c.club.tier}.`) }
    c.squad.forEach(p => { if (p.age != null) p.age++; for (const k in p.at) { const y = (p.age ?? 25) < 24, o = (p.age ?? 25) >= 31; p.at[k] = Math.max(30, Math.min(95, p.at[k] + (y ? Math.random() * 3 | 0 : o ? -(Math.random() * 2 | 0) : 0))) } p.ovr = overall(p) });
    // as emprestadas voltam no fim da temporada; salvamentos antigos ainda podem ter atletas fora
    c.loans.forEach(l => { l.p.ctr = Math.max(l.p.ctr ?? 1, 2); if (l.p.age != null) l.p.age++ }); returnLoans(c);
    // base: promessas evoluem; quem chega aos 20 anos sai
    c.youth.forEach(p => { p.age++; growY(p, 5) });
    c.youth = c.youth.filter(p => { if (p.age >= 20) { news(`${p.name} deixou a base ao completar ${p.age} anos.`); return false } return true });
    // contratos
    if (!c.club.sel) {
      c.squad.forEach(p => p.ctr--);
      const gone = c.squad.filter(p => p.ctr <= 0); c.squad = c.squad.filter(p => p.ctr > 0);
      gone.forEach(p => { news(`${p.name} terminou o contrato e saiu como jogadora livre.`); delete p.club; p.ctr = 0 });
      c.expired = gone;
      const r = rng(Date.now() + 3); while (c.squad.length < 16) { const need = SQUAD.map(([pos, n]) => [pos, n - c.squad.filter(x => x.pos === pos).length]).sort((a, b) => b[1] - a[1])[0][0], p = newFict(r, baseOf(c.club), need); delete p.club; p.id = nid(c); p.wage = wageOf(p); p.ctr = 2; c.squad.push(p); news(`${p.name} foi contratada pelo clube para completar o elenco.`) }
    }
    c.conf = Math.max(c.conf, 55);
  }
  const y = +c.season.slice(0, 4) + 1; c.season = y + "/" + String(y + 1).slice(2); c.seasonNo++; c.trainer.age = Math.min(90, (c.trainer.age || 30) + 1); c.offers = []; c.last = null; c.promoted = c.relegated = false; const sc = startCash(c); c.budget += sc; setupSeason(c); news(`Início de temporada: cota de patrocínio e TV de ${money(sc)}.`); save(); view = "home"; selP = null; selY = null; selSlot = null; render(); toast(`Nova temporada! Cota de patrocínio e TV: +${money(sc)}.`);
}

/* ---------- simular a temporada inteira ---------- */
function skipSeason() {
  const c = C; if (c.fired || c.round >= c.sched.length) return;
  const left = c.sched.length - c.round, b0 = c.budget;
  if (!confirm(`Simular as ${left} rodadas que faltam? Sua escalação atual é mantida (lesionadas são trocadas automaticamente). Você para no fim da fase de classificação, antes dos playoffs e torneios.`)) return;
  M = null; SKIP = true;
  try { let guard = 0; while (!C.fired && C.round < C.sched.length && guard++ < 200) finishRound(null) } finally { SKIP = false }
  view = "home"; save(); render(); scrollTo(0, 0);
  if (C.fired) return toast("Você foi demitida durante a simulação.");
  const d = C.budget - b0;
  popup("Temporada simulada", `<p>Fase de classificação encerrada em <b>${myPos()}º</b> lugar.</p><p>Caixa: <b>${money(C.budget)}</b> (${d >= 0 ? "+" : "-"}${money(Math.abs(d))} na simulação).</p><p class="note">Agora veja os Torneios (playoffs e Copa Brasil), a Sala de troféus e as Propostas.</p>`);
}

/* ---------- partida ao vivo ---------- */
const FM = { "5-1": 1, "6-0": .5, "4-2": 0 };
function startMatch() {
  const m = C.sched[C.round].find(mine); if (!m) return;
  M = { opp: m[0] || m[1], home: !m[0], sets: [], cur: [0, 0], w: [0, 0], subs: 0, to: 2, fat: 0, boost: 0, streak: 0, log: ["Bola rolando!"], done: false }; render();
}
function point() {
  if (!M || M.done) return;
  let su = S() + FM[C.formation] - M.fat + (M.boost > 0 ? 4 : 0); const so = C.teams[M.opp].str;
  if (C.tactic === "ofensiva") su += su > so ? 2 : -1; if (C.tactic === "defensiva") su += su > so ? -1 : 2;
  const u = Math.random() < 1 / (1 + Math.exp(-(su - so) / 14));
  M.cur[u ? 0 : 1]++; M.fat += .04 * (1 - .12 * C.staff.fis); if (M.boost > 0) M.boost--; M.streak = u ? 0 : M.streak + 1;
  if (M.streak === 3) M.log.unshift("O adversário fez 3 pontos seguidos. Peça tempo!");
  const [x, y] = M.cur, max = M.w[0] + M.w[1] === 4 ? 15 : 25;
  if (Math.max(x, y) >= max && Math.abs(x - y) >= 2) { M.sets.push(M.cur); M.w[x > y ? 0 : 1]++; M.log.unshift(`Fim do set ${M.sets.length}: ${x} x ${y}`); M.cur = [0, 0]; M.fat = 0; M.subs = 0; M.streak = 0; M.to = 2; if (M.w[0] === 3 || M.w[1] === 3) M.done = true }
}
function advance(mode) {
  const n = M.sets.length; if (mode === "set") while (!M.done && M.sets.length === n) point(); else if (mode === "end") while (!M.done) point(); else point();
  if (M.done) { const ur = M.home ? { h: 0, a: M.opp, hs: M.w[0], as: M.w[1], sets: M.sets } : { h: M.opp, a: 0, hs: M.w[1], as: M.w[0], sets: M.sets.map(s => [s[1], s[0]]) }; M = null; view = "home"; finishRound(ur); scrollTo(0, 0) } else render();
}

/* ---------- mercado, contratos, empréstimos e base ---------- */
function buy(i, f) {
  const c = C, l = c.market[i], offer = Math.round(l.price * f / 1000) * 1000;
  if (c.budget < offer) return toast("Caixa insuficiente.");
  if (Math.random() >= (f >= 1.15 ? .95 : f >= 1 ? .7 : .3)) { news(`${l.p.name} recusou a proposta de ${money(offer)}.`); save(); return toast("Proposta recusada."), render() }
  const p = { ...l.p, id: nid(c) }; delete p.club; p.wage = wageOf(p); p.ctr = 3; c.squad.push(p); c.market.splice(i, 1); c.budget -= offer;
  news(`Contratação: ${p.name} por ${money(offer)}.`); save(); toast(`${p.name} é sua nova atleta.`); render();
}
function signFree(i) {
  const c = C, l = c.free[i];
  if (c.budget < l.bonus) return toast("Caixa insuficiente.");
  const p = { ...l.p, id: nid(c) }; delete p.club; p.wage = wageOf(p); p.ctr = 2; c.squad.push(p); c.free.splice(i, 1); c.budget -= l.bonus;
  news(`Jogadora livre contratada: ${p.name} (luvas de ${money(l.bonus)}).`); save(); toast(`${p.name} assinou por 2 temporadas.`); render();
}
function renew(id) {
  const c = C, p = pl(id), nw = wageOf(p), cost = Math.round(nw * 12 / 1000) * 1000;
  if (p.ctr >= 3) return toast("O contrato já está no máximo (3 temporadas).");
  if (c.budget < cost) return toast("Caixa insuficiente para as luvas da renovação.");
  if (!confirm(`Renovar ${p.name} por 3 temporadas? Salário novo: ${money(nw)} por rodada. Luvas: ${money(cost)}.`)) return;
  p.ctr = 3; p.wage = nw; c.budget -= cost; news(`Renovação: ${p.name} até a temporada ${c.seasonNo + 2} do seu ciclo (luvas de ${money(cost)}).`); save(); toast("Contrato renovado."); render();
}
function loan(id) {
  const c = C, p = pl(id);
  if (p.age == null || p.age > 23) return toast("Só atletas jovens (até 23 anos) podem ser emprestadas.");
  if (c.squad.length <= 16) return toast("Mantenha ao menos 16 atletas no elenco.");
  const to = clubs.filter(k => k.tier.endsWith("B") && k.id !== c.club.id)[Math.random() * 10 | 0]?.name || "clube parceiro";
  if (!confirm(`Emprestar ${p.name} ao ${to} até o fim da temporada? Ela ganha minutos, volta ao seu elenco quando a temporada terminar (mais experiente) e o salário fica por conta do outro clube.`)) return;
  c.squad = c.squad.filter(x => x.id !== id); c.loans.push({ p, to }); selP = null; autoLineup(c); news(`Empréstimo: ${p.name} foi para o ${to}.`); save(); render();
}
function returnLoans(c) {
  c.loans.forEach(l => { growY(l.p, 4); l.p.wage = wageOf(l.p); c.squad.push({ ...l.p, id: nid(c) }); news(`${l.p.name} voltou do empréstimo no ${l.to} com nota ${l.p.ovr}.`) });
  c.loans = [];
}
function sell(id) {
  if (C.club.sel) return toast("Seleções não vendem atletas.");
  const c = C, p = pl(id); if (c.squad.length <= 16) return toast("Mantenha ao menos 16 atletas no elenco.");
  const v = Math.round(price(p) * .8 / 1000) * 1000; if (!confirm(`Vender ${p.name} por ${money(v)}?`)) return;
  c.squad = c.squad.filter(x => x.id !== id); c.budget += v; selP = null; autoLineup(c); news(`Venda: ${p.name} por ${money(v)}.`); save(); render();
}
function scout(reg) {
  const c = C, [n, cost] = REG[reg];
  if (c.scouts.length >= scoutCap(c)) return toast("Todos os olheiros estão em missão. Contrate olheiros extras ou mais níveis do chefe de olheiros.");
  if (c.youth.length + c.scouts.length >= MAX_YOUTH) return toast("A base está cheia. Promova, venda ou dispense alguém.");
  if (c.budget < cost) return toast("Caixa insuficiente.");
  c.budget -= cost; c.scouts.push({ reg, left: Math.max(1, 3 - c.staff.olh) }); news(`Olheiros enviados ao ${n} (${money(cost)}).`); save(); render();
}
function buyScout() {
  const c = C, n = c.xscouts || 0;
  if (n >= XSC_MAX) return toast(`Você já tem o máximo de ${XSC_MAX} olheiros extras.`);
  if (c.budget < XSC_COST) return toast("Caixa insuficiente.");
  if (!confirm(`Contratar um olheiro extra por ${money(XSC_COST)}? Ele custa ${money(XSC_UPKEEP)} por rodada e libera mais uma missão ao mesmo tempo.`)) return;
  c.budget -= XSC_COST; c.xscouts = n + 1; news(`Olheiro extra contratado (${money(XSC_COST)}). Agora são ${scoutCap(c)} missões simultâneas.`); save(); render();
}
function youthAct(kind, id) {
  const c = C, i = c.youth.findIndex(p => p.id === id), p = c.youth[i];
  if (kind === "prom") {
    c.youth.splice(i, 1); p.id = nid(c); p.wage = wageOf(p); p.ctr = 3; c.squad.push(p); news(`${p.name} foi promovida ao elenco principal.`); toast(`${p.name} foi promovida.`);
  } else if (kind === "ysell") {
    const v = Math.round(price(p) * .8 / 1000) * 1000; if (!confirm(`Vender a promessa ${p.name} por ${money(v)}?`)) return;
    c.youth.splice(i, 1); c.budget += v; news(`Venda da base: ${p.name} por ${money(v)}.`);
  } else { if (!confirm(`Dispensar ${p.name} da base?`)) return; c.youth.splice(i, 1); news(`${p.name} foi dispensada da base.`) }
  save(); render();
}

/* ---------- treino individual, da base e em grupo ---------- */
const tKey = () => `${C.season}-${C.round}`;
const canTrain = p => !p.inj && p.trained !== tKey() && p.ovr < p.at.pot && Object.keys(W[p.pos]).some(k => p.at[k] < 95);
// o treino foca nos atributos que mais pesam na posição; a base evolui mais rápido (+3) que o elenco (+2)
function applyTrain(p, gain = 2) {
  const w = W[p.pos], keys = Object.keys(w).filter(k => p.at[k] < 95), tot = keys.reduce((t, k) => t + w[k], 0);
  let r = Math.random() * tot, k = keys[0]; for (const x of keys) { if (r < w[x]) { k = x; break } r -= w[x] }
  p.at[k] = Math.min(95, p.at[k] + gain); p.ovr = overall(p); p.trained = tKey(); return k;
}
function trainYouth(id) {
  const c = C, p = c.youth.find(x => x.id === id); if (!p) return;
  if (p.trained === tKey()) return toast("Ela já treinou nesta rodada.");
  if (!canTrain(p)) return toast("Ela já atingiu o potencial.");
  if (c.budget < YTRAIN_COST) return toast("Caixa insuficiente.");
  const k = applyTrain(p, 3); c.budget -= YTRAIN_COST; save(); render(); toast(`${p.name} evoluiu em ${AT[k].toLowerCase()}.`);
}
function trainAll(kind) {
  const c = C, youth = kind === "youth", cost = youth ? YTRAIN_COST : TRAIN_COST;
  const pool = (youth ? c.youth : c.squad).filter(canTrain).sort((a, b) => (b.at.pot - b.ovr) - (a.at.pot - a.ovr));
  if (!pool.length) return toast(youth ? "Ninguém na base pode treinar agora." : "Ninguém pode treinar agora (já treinaram, estão lesionadas ou no potencial máximo).");
  const n = Math.min(pool.length, Math.floor(c.budget / cost)); if (!n) return toast("Caixa insuficiente.");
  if (!confirm(`Treinar ${n} atleta${n > 1 ? "s" : ""}${n < pool.length ? ` (o caixa só cobre ${n} de ${pool.length})` : ""} por ${money(n * cost)}?`)) return;
  const up = pool.slice(0, n).filter(p => { const o = p.ovr; applyTrain(p, youth ? 3 : 2); return p.ovr > o }).length;
  c.budget -= n * cost; news(`Treino ${youth ? "da base" : "coletivo"}: ${n} atleta${n > 1 ? "s" : ""} treinaram por ${money(n * cost)}, ${up} subiram de nota.`); save(); render(); toast(`${n} atleta${n > 1 ? "s" : ""} treinaram.`);
}

/* ---------- telas ---------- */
const show = v => { $("#landing").hidden = v !== "landing"; $("#dash").hidden = v !== "dash"; $("#newCareerTop").hidden = v !== "dash" };
function scoreHTML() {
  const my = C.results.filter(mine).pop(); if (!my) return "";
  const won = (my.h ? my.as : my.hs) === 3, side = i => `<span class="${i ? "" : "me"}">${esc(C.teams[i].name)}</span>`;
  const others = C.results.filter(m => m.round === my.round && m !== my);
  return `<section class="score ${won ? "win" : "loss"}" aria-label="Resultado da última partida"><h3>Última partida: ${won ? "vitória" : "derrota"} <small>rodada ${my.round + 1}</small></h3>
  <div class="score-line">${side(my.h)}<b>${my.hs} x ${my.as}</b>${side(my.a)}</div>
  <div class="score-sets">${my.sets.map((x, i) => `<div><small>${i + 1}º set</small><strong>${x[0]}-${x[1]}</strong></div>`).join("")}</div>
  ${C.lastSaldo != null ? `<p class="note">Saldo da rodada: <b>${money(C.lastSaldo)}</b></p>` : ""}
  ${others.length ? `<details><summary>Outros jogos da rodada</summary>${others.map(o => `<p>${esc(C.teams[o.h].name)} <b>${o.hs} x ${o.as}</b> ${esc(C.teams[o.a].name)}</p>`).join("")}</details>` : ""}</section>`;
}
function render() {
  if (!C) { show("landing"); return renderCareers() }
  show("dash"); const c = C;
  if (c.fired) { $("#dash").innerHTML = `<div class="content fired">${scoreHTML()}${firedHTML()}</div>`; return }
  const end = c.round >= c.sched.length, pos = myPos(), nav = NAV.filter(([k]) => !(c.club.sel && k === "youth") && !(k === "nat" && !c.nat));
  $("#dash").innerHTML = `<div class="layout"><nav class="side" aria-label="Menu"><div class="side-id"><img src="${avatarSrc(c.trainer.avatar)}" alt=""><b>${esc(c.trainer.name)}</b><small>${repName(c.rep)}</small></div>${nav.map(([k, l]) => `<button class="nav${view === k ? " on" : ""}" data-view="${k}">${l}</button>`).join("")}</nav>
  <div class="content"><div class="dash-head"><div class="dash-id"><h2>${esc(c.club.name)}</h2><p>${c.nat ? `Também técnica da seleção ${esc(findClub(c.nat.id).name)} · ` : ""}${esc(c.club.tier)} · ${c.season} · temporada ${c.seasonNo} de ${MAX_SEASONS} · ${end ? "temporada encerrada" : `rodada ${c.round + 1} de ${c.sched.length}`}</p></div>
  <div class="stats"><div class="stat"><small>Posição</small><strong>${pos}º</strong></div><div class="stat"><small>Reputação</small><strong>${c.rep}</strong></div><div class="stat${c.conf <= 35 ? " warn" : ""}"><small>Diretoria</small><strong>${c.conf}%</strong></div><div class="stat"><small>Caixa</small><strong>${money(c.budget)}</strong></div></div></div>
  ${view === "home" ? scoreHTML() : ""}<section class="panel">${V[view]()}</section></div></div>`;
  if (view === "squad") applySqF();
}
function firedHTML() {
  const c = C, f = c.fired;
  return `<div class="banner fired-banner"><h3>Você foi demitida</h3><p>${esc(f.club)} encerrou o seu contrato. Motivo: ${esc(f.reason)}. Reputação -4 (agora ${c.rep}, ${repName(c.rep)}).</p></div>
  ${c.over ? `<p class="note">Era a sua última temporada do ciclo de ${MAX_SEASONS}. A carreira termina aqui.</p><button class="primary-button" data-act="exit">Voltar ao início</button>` : `<h3>Propostas para recomeçar</h3><p class="note">Clubes menores se interessam por você. Com reputação 60 ou mais, clubes da Superliga A também ligam. Aceitar uma proposta inicia a próxima temporada no novo clube, com a diretoria em 60% de confiança.</p>${c.offers.map(id => { const x = findClub(id); return `<div class="offer"><div><b>${esc(x.name)}</b><small>${esc(x.tier)} · ${esc(x.city)}</small></div><button class="primary-button" data-offer="${id}">Aceitar</button></div>` }).join("")}<div class="offer"><div><b>Encerrar esta carreira</b><small>Volte ao início e comece uma nova.</small></div><button class="ghost-button" data-act="exit">Sair</button></div>`}${hist()}`;
}
const res = m => { const T = C.teams, my = mine(m), won = my && (m.h ? m.as : m.hs) === 3; return `<div class="result ${my ? "mine " + (won ? "win" : "loss") : ""}"><span>${esc(T[m.h].name)} <b>${m.hs} x ${m.as}</b> ${esc(T[m.a].name)}</span><span>${m.sets.map(s => s.join("-")).join(" · ")}</span></div>` };
const norm = s => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
function applySqF() {
  const rows = [...document.querySelectorAll("#dash tr[data-n]")]; if (!rows.length) return;
  const q = norm(sqF.q.trim()); let n = 0;
  rows.forEach(r => { const d = r.dataset, ok = (!q || d.n.includes(q)) && (!sqF.pos || d.pos === sqF.pos) && (!sqF.role || (sqF.role === "t" || sqF.role === "r" ? d.role === sqF.role : d[sqF.role] === "1")); r.hidden = !ok; if (ok) n++ });
  const el = $("#sqCount"); if (el) el.textContent = n === rows.length ? `${n} atletas` : `${n} de ${rows.length} atletas`;
}
const SIG = { Levantadora: "LEV", Oposta: "OPO", Ponteira: "PON", Central: "CEN", "Líbero": "LÍB" };
function courtHTML() {
  const sl = i => { const p = pl(C.lineup[i]), out = p.pos !== EXP[i]; return `<button class="slot${selSlot === i ? " sel" : ""}${out ? " warn" : ""}" data-slot="${i}" aria-pressed="${selSlot === i}"><i>${p.ovr}</i><b>${esc(p.name)}</b><small>${SLOTN[i]} ${EXP[i]}</small>${out ? `<em>é ${p.pos}</em>` : ""}${p.inj ? "<em>lesionada</em>" : ""}</button>` };
  return `<div class="court-wrap"><div class="court-board"><div class="net">Rede</div><div class="grid6">${[0, 1, 2].map(sl).join("")}</div><div class="grid6 back">${[3, 4, 5].map(sl).join("")}</div></div><div class="libero"><h4>Líbero</h4>${sl(6)}</div></div>`;
}
const benchHTML = () => { const on = new Set(C.lineup); return `<h4 class="bench-title">Banco de reservas</h4><div class="bench">${C.squad.filter(p => !on.has(p.id)).sort((a, b) => POSN.indexOf(a.pos) - POSN.indexOf(b.pos) || b.ovr - a.ovr).map(p => `<button data-put="${p.id}"><em>${SIG[p.pos]}</em><span>${esc(p.name)}${p.inj ? " (lesionada)" : ""}</span><b>${p.ovr}</b></button>`).join("")}</div>` };
const ctl = () => `<div class="controls"><select data-sel="formation" aria-label="Formação">${["5-1", "4-2", "6-0"].map(f => `<option${C.formation === f ? " selected" : ""}>${f}</option>`).join("")}</select><select data-sel="tactic" aria-label="Tática">${["ofensiva", "equilibrada", "defensiva"].map(f => `<option${C.tactic === f ? " selected" : ""}>${f}</option>`).join("")}</select><span class="note">Força do time: <b>${S().toFixed(1)}</b></span></div>`;
const table = tb => `<div class="table-wrap"><table><thead><tr><th>#</th><th>Clube</th><th class="n">J</th><th class="n">V</th><th class="n">Sets</th><th class="n">Pts</th></tr></thead><tbody>${tb.map((x, k) => `<tr class="${x.i ? "" : "me"}"><td>${k + 1}º</td><td>${esc(x.c.name)}</td><td class="n">${x.j}</td><td class="n">${x.v}</td><td class="n">${x.sp}-${x.sc}</td><td class="n"><b>${x.pts}</b></td></tr>`).join("")}</tbody></table></div>`;
const endBox = () => `<div class="banner"><h3>Temporada encerrada</h3><p>${C.over ? "Fim do ciclo de 15 temporadas. Veja o resumo da sua carreira." : "Veja as propostas recebidas e comece a próxima temporada."}</p><button class="primary-button" data-view="cups">Jogar playoffs e torneios</button> <button class="ghost-button" data-view="offers">${C.over ? "Ver resumo" : "Ver propostas"}</button></div>`;
const confBar = () => `<span class="bar wide${C.conf <= 35 ? " low" : ""}"><i style="width:${C.conf}%"></i></span><b>${C.conf}%</b>`;
const hist = () => C.history.length ? `<h3 style="margin-top:24px">Histórico</h3>${C.history.map(h => `<div class="result"><span>${h.season} · ${esc(h.club)}</span><span>${h.pos}º lugar · ${h.pts} pts · ${esc(h.tier)}${h.note ? ` · ${esc(h.note)}` : ""}</span></div>`).join("")}` : "";
const V = {
  home() {
    const c = C; if (c.round >= c.sched.length) return endBox() + table(standings());
    const m = c.sched[c.round].find(mine), last = c.results.filter(mine).slice(-3), w = c.chal.w, mo = c.chal.m;
    const card = m ? `<div class="team"><b>${esc(c.teams[m[0]].name)}</b><small>Força ${str(m[0]).toFixed(1)}</small></div><div class="vs">x</div><div class="team"><b>${esc(c.teams[m[1]].name)}</b><small>Força ${str(m[1]).toFixed(1)}</small></div><div class="match-foot"><button class="primary-button" data-view="match">Ir para a partida</button><button class="ghost-button" data-act="quick">Simular rodada</button><button class="ghost-button" data-act="skipseason">Simular temporada</button></div>` : `<div class="team"><b>Rodada de folga</b></div><div class="match-foot"><button class="primary-button" data-act="quick">Avançar rodada</button><button class="ghost-button" data-act="skipseason">Simular temporada</button></div>`;
    const ev = c.event ? (p => p ? `<div class="event"><div><b>Proposta fora de hora</b><small>${esc(c.event.from)} oferece ${money(c.event.value)} por ${esc(p.name)} (nota ${p.ovr}). A oferta vale por mais ${Math.max(0, 2 - (c.round - c.event.round))} rodada(s).</small></div><button class="primary-button" data-act="bid-yes">Aceitar</button><button class="ghost-button" data-act="bid-no">Recusar</button></div>` : "")(pl(c.event.pid)) : "";
    const alert = c.conf <= 35 ? `<div class="event alert"><div><b>Diretoria insatisfeita</b><small>Se a confiança chegar a 15% depois da rodada 6, você será demitida. Vença partidas e cuide do caixa.</small></div></div>` : "";
    const mods = c.mods.map(x => `<span class="tag ${x.inc < 0 ? "neg" : "pos"}">${esc(x.label)} (${x.left} rodadas)</span>`).join("");
    return `${alert}${ev}<div class="match-card">${card}</div>
    <div class="cards"><div class="card"><h4>Metas da diretoria</h4><p>Terminar entre os <b>${c.goals.pos}</b> primeiros <small>(agora ${myPos()}º)</small></p><p>Fechar a temporada com caixa acima de <b>${money(c.goals.cash)}</b> <small>(agora ${money(c.budget)})</small></p><p class="conf">Confiança ${confBar()}</p>${mods ? `<p>${mods}</p>` : ""}</div>
    <div class="card"><h4>Desafios</h4><p><span class="tag">semanal</span> ${w.txt} <b>${money(w.reward)}</b></p><p><span class="tag">mensal</span> ${mo.txt} <b>${money(mo.reward)}</b> <small>(${mo.played} de 4 jogadas${mo.id === "m3" ? `, ${mo.wins} vitórias` : `, ${mo.sets} sets`})</small></p></div></div>
    ${last.length ? `<h3 style="margin-top:24px">Últimos resultados</h3>${last.map(res).join("")}` : ""}`;
  },
  lineup() { return `<h3>Escalação</h3><p class="note">Clique em uma posição e depois em uma atleta do banco (ou em outra posição para trocar). Cartão amarelo indica atleta fora da posição natural (-5 de força).</p>${ctl()}${courtHTML()}<div class="controls"><button class="ghost-button" data-act="auto">Escalar automático</button></div>${benchHTML()}` },
  squad() {
    const sel = C.club.sel, on = new Map(C.lineup.map((id, i) => [id, i])), f = sqF;
    const PLUR = { Levantadora: "Levantadoras", Oposta: "Opostas", Ponteira: "Ponteiras", Central: "Centrais", "Líbero": "Líberos" };
    const opt = (v, l, cur) => `<option value="${v}"${cur === v ? " selected" : ""}>${l}</option>`;
    const roles = [["", "Todas"], ["t", "Titulares"], ["r", "Reservas"], ["young", "Jovens (até 23)"], ["inj", "Lesionadas"], ...(sel ? [] : [["exp", "Contrato vencendo"]])];
    const bar = `<div class="controls filters"><input type="search" data-sqf="q" placeholder="Buscar atleta" aria-label="Buscar atleta" value="${esc(f.q)}"><select data-sqf="pos" aria-label="Posição">${opt("", "Todas as posições", f.pos)}${POSN.map(x => opt(x, PLUR[x], f.pos)).join("")}</select><select data-sqf="role" aria-label="Situação">${roles.map(([v, l]) => opt(v, l, f.role)).join("")}</select><button class="ghost-button" data-sqclear>Limpar filtros</button><span class="note" id="sqCount"></span></div>`;
    const rows = [...C.squad].sort((a, b) => POSN.indexOf(a.pos) - POSN.indexOf(b.pos) || b.ovr - a.ovr).map(p => {
      const li = on.get(p.id), st = li != null;
      return `<tr data-p="${p.id}" class="${st ? "starter" : ""}" data-n="${esc(norm(p.name))}" data-pos="${p.pos}" data-role="${st ? "t" : "r"}" data-exp="${!sel && p.ctr <= 1 ? 1 : 0}" data-young="${p.age != null && p.age <= 23 ? 1 : 0}" data-inj="${p.inj ? 1 : 0}"><td>${esc(p.name)}${st ? `<span class="tag starter" title="Titular na posição ${SLOTN[li]}">Titular · ${SLOTN[li]}</span>` : ""}${p.inj ? '<span class="tag">lesionada</span>' : ""}</td><td>${p.pos}</td><td class="n">${p.age ?? "—"}</td><td><span class="bar"><i style="width:${p.ovr}%"></i></span>${p.ovr}</td><td class="n"><b>${p.at.pot}</b></td>${sel ? "" : `<td>${money(p.wage ?? wageOf(p))}</td><td>${p.ctr} temp.${p.ctr <= 1 ? '<span class="tag neg">vence</span>' : ""}</td>`}<td class="acts">${sel ? "" : `<button class="train-btn" data-renew="${p.id}"${p.ctr >= 3 ? " disabled" : ""}>Renovar</button>${p.age != null && p.age <= 23 ? `<button class="train-btn" data-loan="${p.id}">Emprestar</button>` : ""}`}<button class="train-btn" data-sell="${p.id}">Vender</button></td></tr>`;
    }).join("");
    const p = selP != null && pl(selP), d = p ? `<div class="detail">${GRP.map(([t, ks]) => `<div><h4>${t}</h4>${ks.split(" ").map(k => `<p>${AT[k]}<b>${p.at[k]}</b></p>`).join("")}</div>`).join("")}</div>` : "";
    return `${C.club.sel ? "" : `<div class="controls"><button class="primary-button" data-renewall>Renovar todos os contratos vencendo</button></div>`}<p class="note">${C.squad.length} atletas. Clique em uma atleta para ver os atributos; a marcação <span class="tag starter">Titular</span> mostra quem está na quadra. ${sel ? "" : `Salários são por rodada. Contratos que vencem ao fim da temporada deixam o clube se não forem renovados. Empréstimo só para atletas de até 23 anos.`} Treinar custa ${money(TRAIN_COST)} e gasta energia (1 vez por rodada). Atributos e algumas posições são estimativas do jogo.</p>${bar}<div class="table-wrap"><table class="wide"><thead><tr><th>Atleta</th><th>Posição</th><th class="n">Idade</th><th>Nota</th><th class="n">Potencial</th>${sel ? "" : "<th>Salário</th><th>Contrato</th>"}<th></th></tr></thead><tbody>${rows}</tbody></table></div>${d}`;
  },
  match() {
    const c = C; if (c.round >= c.sched.length) return endBox();
    const m = c.sched[c.round].find(mine); if (!m) return `<div class="match-card"><div class="team"><b>Rodada de folga</b></div><div class="match-foot"><button class="primary-button" data-act="quick">Avançar rodada</button><button class="ghost-button" data-act="skipseason">Simular temporada</button></div></div>`;
    if (!M) return `<h3>Próxima partida</h3><p class="note">${esc(c.teams[m[0]].name)} x ${esc(c.teams[m[1]].name)}. Ajuste a escalação antes de começar.</p>${ctl()}${courtHTML()}<div class="controls"><button class="primary-button" data-act="live">Iniciar partida</button><button class="ghost-button" data-act="quick">Simular rodada</button><button class="ghost-button" data-act="skipseason">Simular temporada</button></div>`;
    const o = c.teams[M.opp];
    return `<div class="board"><div><small>${esc(c.club.name)}</small><b>${M.cur[0]}</b><small>sets ${M.w[0]}</small></div><span>x</span><div><small>${esc(o.name)}</small><b>${M.cur[1]}</b><small>sets ${M.w[1]}</small></div></div>${ctl()}
    <div class="controls"><button class="primary-button" data-act="pt">Próximo ponto</button><button class="ghost-button" data-act="set">Simular set</button><button class="ghost-button" data-act="end">Simular até o fim</button><button class="ghost-button" data-act="to"${M.to ? "" : " disabled"}>Pedir tempo (${M.to})</button></div>
    <p class="note">Substituições neste set: ${M.subs} de 6. Clique em uma posição e depois em uma atleta do banco.</p>${courtHTML()}${benchHTML()}<ul class="log">${M.log.slice(0, 6).map(l => `<li>${esc(l)}</li>`).join("")}</ul>`;
  },
  market() {
    if (C.club.sel) return '<p class="note">Seleções não negociam atletas. As convocações seguem a lista da VNL 2026.</p>';
    const c = C, L = c.market.map((l, i) => `<tr><td>${esc(l.p.name)}</td><td>${l.p.pos}</td><td class="n">${l.p.age ?? "—"}</td><td>${l.p.club ? esc(l.p.club) : ""}</td><td class="n">${l.p.ovr}/${l.p.at.pot}</td><td>${money(l.price)}</td><td>${[.85, 1, 1.15].map(f => `<button class="train-btn" data-buy="${i}:${f}">${Math.round(f * 100)}%</button>`).join(" ")}</td></tr>`).join("");
    const F = c.free.map((l, i) => `<tr><td>${esc(l.p.name)}</td><td>${l.p.pos}</td><td class="n">${l.p.age ?? "—"}</td><td class="n">${l.p.ovr}/${l.p.at.pot}</td><td>${money(wageOf(l.p))}</td><td>${money(l.bonus)}</td><td><button class="train-btn" data-free="${i}">Contratar</button></td></tr>`).join("");
    const LN = c.loans.map(l => `<div class="staff-row"><div><b>${esc(l.p.name)}</b><br><small>${l.p.pos} · nota ${l.p.ovr} · emprestada ao ${esc(l.to)}. Volta no fim da temporada.</small></div></div>`).join("");
    return `<p class="note">O mercado se renova sozinho, de graça, a cada 2 rodadas. Faça propostas em % do valor pedido. Ofertas mais altas têm mais chance de aceite. Elenco: ${c.squad.length} de 18. Vender atletas (aba Elenco) rende 80% do valor.</p>
    <div class="table-wrap"><table><thead><tr><th>Atleta</th><th>Posição</th><th class="n">Idade</th><th>Clube</th><th class="n">Nota/Pot.</th><th>Valor</th><th>Proposta</th></tr></thead><tbody>${L}</tbody></table></div>
    <h3 style="margin-top:24px">Jogadoras livres</h3><p class="note">Sem custo de transferência: você paga apenas as luvas (8 salários) e assina por 2 temporadas. Atletas que saíram do seu clube por fim de contrato aparecem aqui.</p>
    <div class="table-wrap"><table><thead><tr><th>Atleta</th><th>Posição</th><th class="n">Idade</th><th class="n">Nota/Pot.</th><th>Salário</th><th>Luvas</th><th></th></tr></thead><tbody>${F}</tbody></table></div>
    <h3 style="margin-top:24px">Empréstimos</h3>${LN || '<p class="note">Nenhuma atleta emprestada. Na aba Elenco, use Emprestar em atletas de até 23 anos que jogam pouco.</p>'}`;
  },
  youth() {
    const c = C, busy = c.scouts.length, cap = scoutCap(c), xs = c.xscouts || 0;
    const sc = c.scouts.map(s => `<div class="staff-row"><div><b>Olheiros no ${REG[s.reg][0]}</b><br><small>Voltam em ${s.left} rodada${s.left > 1 ? "s" : ""}.</small></div></div>`).join("");
    const rows = c.youth.map(p => `<tr data-yrow="${p.id}"><td>${esc(p.name)}</td><td>${p.pos}</td><td class="n">${p.age}</td><td class="n">${p.ovr}/${p.at.pot}</td><td>${money(price(p) * .8 | 0)}</td><td class="acts"><button class="train-btn" data-ytrain="${p.id}"${canTrain(p) ? "" : " disabled"}>${p.trained === tKey() ? "Treinou" : p.ovr >= p.at.pot ? "No máximo" : "Treinar"}</button><button class="train-btn" data-yprom="${p.id}">Promover</button><button class="train-btn" data-ysell="${p.id}">Vender</button><button class="train-btn" data-ydrop="${p.id}">Dispensar</button></td></tr>`).join("");
    const y = selY != null && c.youth.find(x => x.id === selY), d = y ? `<div class="detail"><h4 style="grid-column:1/-1">${esc(y.name)}</h4>${GRP.map(([t, ks]) => `<div><h4>${t}</h4>${ks.split(" ").map(k => `<p>${AT[k]}<b>${y.at[k]}</b></p>`).join("")}</div>`).join("")}</div>` : "";
    const nTr = c.youth.filter(canTrain).length;
    return `<p class="note">Envie olheiros às regiões do país, treine as promessas na base e promova aos poucos para o elenco principal, ou venda os talentos formados. A base comporta ${MAX_YOUTH} atletas (${c.youth.length} agora) e custa ${money(1500)} por atleta a cada rodada. Aos 20 anos a promessa deixa a base. As promessas são criadas pelo jogo.</p>
    <h3>Olheiros (${busy} de ${cap} em missão)</h3><p class="note">Regiões que custam mais têm potencial médio maior. Cada nível do chefe de olheiros (aba Comissão) libera mais uma missão, encurta a viagem e melhora o potencial. Você também pode contratar olheiros extras (${xs} de ${XSC_MAX}).</p>
    <div class="controls">${REG.map(([n, cost], i) => `<button class="ghost-button" data-scout="${i}"${busy >= cap ? " disabled" : ""}>${n} · ${money(cost)}</button>`).join("")}<button class="primary-button" data-xscout${xs >= XSC_MAX ? " disabled" : ""}>Contratar olheiro extra · ${money(XSC_COST)}</button></div>${sc}
    <h3 style="margin-top:24px">Promessas</h3>${c.youth.length ? `<div class="controls"><button class="primary-button" data-trainall="youth"${nTr ? "" : " disabled"}>Treinar toda a base (${nTr} · ${money(nTr * YTRAIN_COST)})</button><span class="note">Treino da base: ${money(YTRAIN_COST)} por atleta, 1 vez por rodada. Clique em uma promessa para ver os atributos.</span></div><div class="table-wrap"><table class="wide"><thead><tr><th>Atleta</th><th>Posição</th><th class="n">Idade</th><th class="n">Nota/Pot.</th><th>Venda</th><th></th></tr></thead><tbody>${rows}</tbody></table></div>${d}` : '<p class="note">Nenhuma promessa ainda. Envie olheiros a uma região.</p>'}`;
  },
  fin() {
    const c = C, inc = income(c), pay = payroll(c), stf = staffCost(c), yc = youthCost(c), exp = c.squad.filter(p => p.ctr <= 1), sel = c.club.sel;
    const st = (l, v, cls = "") => `<div class="stat ${cls}"><small>${l}</small><strong>${v}</strong></div>`;
    return `<p class="note">Valores por rodada. Vitórias rendem bônus de ${money(winBonus(c))} e derrotas, metade disso de bilheteria. O saldo da rodada nunca fica negativo: a diretoria cobre o déficit operacional. No início de cada temporada você recebe uma cota de patrocínio e TV (${money(startCash(c))} agora) e títulos de torneio pagam bônus. A premiação de fim de temporada depende da colocação, e a diretoria paga um bônus se as duas metas forem cumpridas.</p>
    <div class="stats fin-stats">${st("Receita", money(inc))}${sel ? "" : st("Folha salarial", "-" + money(pay))}${st("Comissão técnica", "-" + money(stf))}${sel ? "" : st("Base", "-" + money(yc))}${st("Saldo", money(net(c)), net(c) < 0 ? "warn" : "")}</div>
    <h3 style="margin-top:24px">Metas da diretoria</h3>
    <div class="result"><span>Terminar entre os ${c.goals.pos} primeiros</span><span>agora ${myPos()}º</span></div>
    <div class="result"><span>Caixa ao fim da temporada acima de ${money(c.goals.cash)}</span><span>agora ${money(c.budget)}</span></div>
    <div class="result"><span>Confiança da diretoria</span><span class="conf">${confBar()}</span></div>
    <p class="note" style="margin-top:8px">Demissão: confiança de 15% ou menos depois da rodada 6, caixa abaixo de -${money(600000)}, ou fim de temporada ruim. Vitórias e desafios elevam a confiança, derrotas e caixa negativo reduzem.</p>
    ${c.mods.length ? `<h3 style="margin-top:24px">Receitas extras e crises</h3>${c.mods.map(x => `<div class="result"><span>${esc(x.label)}</span><span>${x.inc > 0 ? "+" : ""}${money(x.inc)} por rodada · ${x.left} rodadas</span></div>`).join("")}` : ""}
    ${sel ? "" : `<h3 style="margin-top:24px">Contratos que vencem esta temporada</h3>${exp.length ? exp.map(p => `<div class="result"><span>${esc(p.name)} · ${p.pos} · nota ${p.ovr}</span><span>${money(p.wage ?? wageOf(p))} por rodada · renovar custa ${money(Math.round(wageOf(p) * 12 / 1000) * 1000)}</span></div>`).join("") + '<p class="note" style="margin-top:8px">Renove na aba Elenco antes de aceitar a próxima temporada.</p>' : '<p class="note">Nenhum contrato vence agora.</p>'}`}`;
  },
  table() { return table(standings()) },
  leagues() {
    const list = leagueList(); if (!list.some(([k]) => k === league)) league = list[0][0];
    const l = leagueTable(league);
    return `<h3>Outras ligas</h3><div class="controls"><select data-league aria-label="Liga">${list.map(([k, n]) => `<option value="${k}"${k === league ? " selected" : ""}>${n}</option>`).join("")}</select></div><p class="note">${l.rounds ? `Rodada ${l.rounds} de ${l.total}.` : "A liga começa quando você jogar a primeira rodada."} Resultados simulados pelo jogo.</p>${table(l.tb)}`;
  },
  sels() { return `<p class="note">Seleções com elencos da VNL 2026. A força é uma estimativa do jogo. Com reputação 70 ou mais você pode receber convites para dirigir uma seleção.</p><div class="table-wrap"><table><thead><tr><th>Seleção</th><th class="n">Força</th><th class="n">Atletas listadas</th></tr></thead><tbody>${[...sels].sort((a, b) => b.rating - a.rating).map(x => `<tr><td>${esc(x.nome)}</td><td class="n">${x.rating}</td><td class="n">${POSN.reduce((n, p) => n + (x[p]?.length || 0), 0)}</td></tr>`).join("")}</tbody></table></div>` },
  staff() {
    return `<p class="note">A comissão treina o elenco automaticamente a cada rodada. Cada nível custa ${money(STAFF_COST)} por rodada. O chefe de olheiros libera missões e melhora as promessas da aba Base. Bônus atual da comissão no jogo: <b>+${staffPower(C).toFixed(1)}</b> de força do time.</p>${STAFF.filter(([k]) => !(C.club.sel && k === "olh")).map(([k, n]) => { const l = C.staff[k]; return `<div class="staff-row"><div><b>${n}</b><br><small>Nível ${l} de 3 · ${STAFF_FX[k]}</small></div>${l < 3 ? `<button class="ghost-button" data-staff="${k}">${l ? "Melhorar" : "Contratar"} · ${money(100000 * (l + 1))}</button>` : "<span class='tag'>máximo</span>"}</div>` }).join("")}`;
  },
  news() { return C.news.length ? `<ul class="log">${C.news.map(n => `<li>${esc(n)}</li>`).join("")}</ul>` : `<p class="note">Sem notícias ainda. Jogue a primeira rodada.</p>` },
  offers() {
    const c = C; if (c.round < c.sched.length) return `<p class="note">As propostas de outros clubes chegam no fim da temporada, conforme sua reputação (${repName(c.rep)}). Clubes da Superliga A só procuram treinadoras com reputação 45 ou mais, e as seleções nacionais só convidam com 70 ou mais.</p>${hist()}`;
    if (c.over) return `<div class="banner"><h3>Carreira concluída</h3><p>Você completou ${MAX_SEASONS} temporadas no comando. Reputação final: ${c.rep} (${repName(c.rep)}).</p><button class="primary-button" data-act="exit">Voltar ao início</button></div>${hist()}`;
    const exp = c.club.sel ? 0 : c.squad.filter(p => p.ctr <= 1).length;
    return `<div class="banner"><h3>Propostas recebidas</h3><p>Reputação: ${c.rep} (${repName(c.rep)}). Confiança da diretoria: ${c.conf}%.${c.promoted ? (cups().po?.champ ? " Seu clube conquistou o acesso." : " Seu clube briga pelo acesso: ele é decidido nos playoffs (aba Torneios).") : ""}${c.relegated ? " Seu clube foi rebaixado." : ""}${c.club.sel ? " Como técnica da seleção, você só deixa o cargo se for demitida." : ""}${exp ? ` ${exp} atleta${exp > 1 ? "s" : ""} com contrato vencendo: renove no Elenco antes de continuar.` : ""}</p></div>${c.offers.map(id => { const x = findClub(id); return `<div class="offer"><div><b>${esc(x.name)}</b><small>${esc(x.tier)} · ${esc(x.city)}</small></div><button class="primary-button" data-offer="${id}">Aceitar</button></div>` }).join("")}<div class="offer"><div><b>Continuar no ${esc(c.club.name)}</b><small>${c.promoted ? `Sobe para a Superliga ${"CBA"["CBA".indexOf(c.club.tier.slice(-1)) + 1]} se o acesso se confirmar nos playoffs` : c.relegated ? `Disputa a Superliga ${"CBA"["CBA".indexOf(c.club.tier.slice(-1)) - 1]} na próxima temporada` : "Mantém o elenco atual"}</small></div><button class="ghost-button" data-offer="">Continuar</button></div>${hist()}`;
  }
};

/* ---------- eventos do painel ---------- */
$("#dash").onclick = e => {
  const g = s => e.target.closest(s), v = g("[data-view]"), a = g("[data-act]")?.dataset.act, sl = g("[data-slot]"), put = g("[data-put]"), p = g("[data-p]"), sell_ = g("[data-sell]"), b = g("[data-buy]"), st = g("[data-staff]"), of = g("[data-offer]"), ren = g("[data-renew]"), ln = g("[data-loan]"), fr = g("[data-free]"), sc = g("[data-scout]"), yp = g("[data-yprom]"), ys = g("[data-ysell]"), yd = g("[data-ydrop]"), yt = g("[data-ytrain]"), ta = g("[data-trainall]"), xs = g("[data-xscout]"), yr = g("[data-yrow]"), sqc = g("[data-sqclear]");
  if (v) { view = v.dataset.view; render() }
  else if (sl) { const i = +sl.dataset.slot; if (selSlot != null && selSlot !== i) { [C.lineup[selSlot], C.lineup[i]] = [C.lineup[i], C.lineup[selSlot]]; selSlot = null } else selSlot = selSlot === i ? null : i; save(); render() }
  else if (put) { if (selSlot == null) return toast("Escolha primeiro uma posição na quadra."); if (M) { if (M.subs >= 6) return toast("Limite de 6 substituições neste set."); M.subs++; M.fat = Math.max(0, M.fat - 1); M.log.unshift("Substituição feita.") } C.lineup[selSlot] = +put.dataset.put; selSlot = null; save(); render() }
  else if (ren) renew(+ren.dataset.renew);
  else if (ln) loan(+ln.dataset.loan);
  else if (sell_) sell(+sell_.dataset.sell);
  else if (yp) youthAct("prom", +yp.dataset.yprom);
  else if (ys) youthAct("ysell", +ys.dataset.ysell);
  else if (yd) youthAct("ydrop", +yd.dataset.ydrop);
  else if (sc) scout(+sc.dataset.scout);
  else if (fr) signFree(+fr.dataset.free);
  else if (yt) trainYouth(+yt.dataset.ytrain);
  else if (ta) trainAll(ta.dataset.trainall);
  else if (xs) buyScout();
  else if (sqc) { sqF = { q: "", pos: "", role: "" }; render() }
  else if (p) { selP = +p.dataset.p; render() }
  else if (yr) { selY = +yr.dataset.yrow; render() }
  else if (b) { const [i, f] = b.dataset.buy.split(":"); buy(+i, +f) }
  else if (st) { const k = st.dataset.staff, cost = 100000 * (C.staff[k] + 1); if (C.budget < cost) return toast("Caixa insuficiente."); C.budget -= cost; C.staff[k]++; save(); render() }
  else if (of) { const exp = C.fired || C.club.sel ? 0 : C.squad.filter(x => x.ctr <= 1).length; if (!of.dataset.offer && exp && !confirm(`${exp} atleta(s) terminam o contrato e vão embora se você não renovar. Continuar mesmo assim?`)) return; nextSeason(of.dataset.offer || null) }
  else if (a === "exit") { C = null; M = null; render() }
  else if (a === "bid-yes" || a === "bid-no") {
    const ev = C.event, q = ev && pl(ev.pid); C.event = null;
    if (a === "bid-yes" && q) { if (C.squad.length <= 16) { C.event = ev; return toast("Mantenha ao menos 16 atletas no elenco.") } C.squad = C.squad.filter(x => x.id !== q.id); C.budget += ev.value; autoLineup(C); news(`Venda: ${q.name} para o ${ev.from} por ${money(ev.value)}.`); toast(`${q.name} foi vendida por ${money(ev.value)}.`) } else news("Você recusou a proposta.");
    save(); render();
  }
  else if (a === "auto") { autoLineup(C); save(); render() }
  else if (a === "close-score") { C.last = null; save(); render() }
  else if (a === "live") { C.last = null; startMatch() }
  else if (a === "skipseason") skipSeason();
  else if (a === "quick") { M = null; view = "home"; finishRound(null); scrollTo(0, 0) }
  else if (a === "pt") advance("pt"); else if (a === "set") advance("set"); else if (a === "end") advance("end");
  else if (a === "to" && M?.to) { M.to--; M.boost = 3; M.streak = 0; M.fat = Math.max(0, M.fat - 1); M.log.unshift("Tempo técnico: time volta mais focado."); render() }
};
$("#dash").onchange = e => { if ("league" in e.target.dataset) { league = e.target.value; return render() } const s = e.target.dataset.sel; if (s) { C[s] = e.target.value; save(); render() } };
$("#dash").addEventListener("input", e => { const k = e.target.dataset.sqf; if (k) { sqF[k] = e.target.value; applySqF() } });
$("#newCareerTop").onclick = () => { C = null; M = null; render() };

/* ---------- nova carreira ---------- */
async function loadClubs() { try { const r = await fetch("data/clubs.json"); if (!r.ok) throw 0; clubs = await r.json(); players = await (await fetch("data/players.json")).json(); sels = await (await fetch("data/selecoes.json")).json(); return true } catch { return false } }
$("#trainerAge").innerHTML = Array.from({ length: 73 }, (_, i) => `<option${i + 18 === 30 ? " selected" : ""}>${i + 18}</option>`).join("");
const renderAvatars = () => $("#avatarPicker").innerHTML = AVATARS.map(([id, l]) => `<button type="button" class="avatar-option" role="radio" aria-checked="${id === selAvatar}" aria-label="${l}" data-avatar="${id}"><img src="${avatarSrc(id)}" alt=""></button>`).join("");
function renderClubs() {
  const custom = $("#careerMode").value === "custom";
  $("#customTeam").hidden = !custom; $("#clubList").hidden = $("#clubLabel").hidden = custom;
  if (custom) return;
  const free = $("#careerMode").value === "free", list = clubs.filter(c => free || c.tier.endsWith("B"));
  if (!list.some(c => c.id === selClub)) selClub = null;
  $("#clubList").innerHTML = (free ? "" : `<p class="note">Você começa em um clube pequeno da Superliga B. Clubes maiores fazem propostas conforme sua reputação. A carreira livre libera todos os clubes.</p>`) + list.map((c, i) => (i && list[i - 1].tier === c.tier ? "" : `<p class="note tier-h">${esc(c.tier)}</p>`) + `<button type="button" class="club-option" aria-pressed="${selClub === c.id}" data-club="${c.id}"><span class="club-emblem">${esc(initials(c.name))}</span><span class="club-info"><strong>${esc(c.name)}</strong><small>${esc(c.city)} · ${c.tier.endsWith("A") ? "elenco real" : "elenco criado pelo jogo"}</small></span></button>`).join("");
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
  const custom = $("#careerMode").value === "custom", team = $("#teamName").value.trim(), city = $("#teamCity").value.trim();
  if (custom && (team.length < 3 || clubs.some(x => x.name.toLowerCase() === team.toLowerCase()))) return $("#clubError").textContent = "Dê ao time um nome novo, com pelo menos 3 letras.";
  if (!custom && !selClub) return $("#clubError").textContent = "Selecione um clube para continuar.";
  const club = custom ? { id: "custom-" + Date.now(), name: team, city: city || "Brasil", tier: "Superliga C", custom: true } : clubs.find(c => c.id === selClub);
  C = newCareer({ name: $("#trainerName").value.trim(), age: Number($("#trainerAge").value), nationality: $("#trainerCountry").value, avatar: selAvatar }, club, $("#careerMode").value);
  save(); view = "home"; M = null; $("#careerDialog").close(); render(); scrollTo(0, 0);
};
loadClubs().then(() => render());
