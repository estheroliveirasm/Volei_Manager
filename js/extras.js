/* ---------- aviso de placar, cansaço, treino, início e notícias ---------- */
<<<<<<< HEAD
=======
const en = p => p.en ?? 100;
>>>>>>> d9ef5eae2d9b80b9f246d3ad94b8471fc000f852
function popup(title, html) {
  const d = $("#resultDialog");
  d.innerHTML = `<button class="icon-close" data-x aria-label="Fechar">×</button><h3>${title}</h3>${html}`;
  if (!d.open) d.showModal();
}
$("#resultDialog").addEventListener("click", e => { if (e.target.closest("[data-x]")) $("#resultDialog").close() });
window.addEventListener("error", e => popup("Ocorreu um erro", `<p>Tire um print desta mensagem:</p><p><code>${esc(e.message)} (linha ${e.lineno})</code></p>`));

const baseFinish = finishRound;
finishRound = ur => {
<<<<<<< HEAD
  const c = C, round = c.round;
  c.free ??= []; c.market ??= [];
  baseFinish(ur);
=======
  const c = C, playing = new Set(c.lineup), round = c.round;
  c.free ??= []; c.market ??= [];
  baseFinish(ur);
  c.squad.forEach(p => {
    p.en = clamp(en(p) + (playing.has(p.id) ? -(14 - Math.round((p.at.res || 60) / 20)) : 22), 0, 100);
    if (playing.has(p.id) && p.en < 30 && !p.inj && Math.random() < .25) { p.inj = 2; news(`${p.name} se lesionou por excesso de cansaço.`) }
  });
>>>>>>> d9ef5eae2d9b80b9f246d3ad94b8471fc000f852
  save(); render();
  if (c.results.some(m => m.round === round && mine(m))) popup("Placar final", scoreHTML());
};

function trainOne(id) {
  const p = pl(id), cost = 8000, keys = Object.keys(W[p.pos]).filter(k => p.at[k] < 95);
  if (p.trained === `${C.season}-${C.round}`) return toast("Ela já treinou nesta rodada.");
<<<<<<< HEAD
  if (p.inj) return toast("Atleta lesionada não treina.");
  if (p.ovr >= p.at.pot || !keys.length) return toast("Ela já atingiu o potencial.");
  if (C.budget < cost) return toast("Caixa insuficiente.");
  const k = keys[Math.random() * keys.length | 0];
  C.budget -= cost; p.at[k] = Math.min(95, p.at[k] + 2); p.ovr = overall(p); p.trained = `${C.season}-${C.round}`;
=======
  if (en(p) < 25 || p.inj) return toast("Ela precisa descansar antes de treinar.");
  if (p.ovr >= p.at.pot || !keys.length) return toast("Ela já atingiu o potencial.");
  if (C.budget < cost) return toast("Caixa insuficiente.");
  const k = keys[Math.random() * keys.length | 0];
  C.budget -= cost; p.at[k] = Math.min(95, p.at[k] + 2); p.ovr = overall(p); p.en = en(p) - 12; p.trained = `${C.season}-${C.round}`;
>>>>>>> d9ef5eae2d9b80b9f246d3ad94b8471fc000f852
  save(); render(); toast(`${p.name} evoluiu em ${AT[k].toLowerCase()}.`);
}
$("#dash").addEventListener("click", e => {
  const t = e.target.closest("[data-train1]");
  if (t) { e.stopPropagation(); trainOne(+t.dataset.train1) }
  else if (e.target.closest(".nav")) scrollTo(0, 0);
});

const NEWS = [[/Vitória|campeão|Título/i, "🏆", "Resultado", "good"], [/Derrota|demitiu|rebaixad/i, "📉", "Resultado", "bad"], [/lesion/i, "🩹", "Departamento médico", "bad"], [/proposta|mercado|contrat|vend|emprest/i, "💼", "Mercado", ""], [/Treino|evolu|fase/i, "📈", "Treino", "good"], [/Caixa|patroc|financ|diretoria/i, "💰", "Clube", ""]];
const newsCard = n => {
  const [head, ...rest] = n.split(": "), [, icon, tag, cls] = NEWS.find(x => x[0].test(n)) || [0, "📰", "Geral", ""];
  return `<article class="news ${cls}"><span class="ico" aria-hidden="true">${icon}</span><div><small>${tag} · ${esc(head)}</small><p>${esc(rest.join(": "))}</p></div></article>`;
};
<<<<<<< HEAD
V.news = () => C.news.length ? `<h3>Central de notícias</h3>${C.news.slice(0, 15).map(newsCard).join("")}` : `<p class="note">Sem notícias ainda. Jogue a primeira rodada.</p>`;

const baseHome = V.home;
V.home = () => {
  const c = C, hurt = c.lineup.map(id => pl(id)).filter(p => p.inj);
  const tile = (view, label, value) => `<button class="tile" data-view="${view}"><small>${label}</small><b>${value}</b></button>`;
  return `<div class="tiles">${tile("table", "Classificação", myPos() + "º")}${tile("lineup", "Força", S().toFixed(1))}${tile("squad", "Elenco", c.squad.length)}</div>
  ${hurt.length ? `<div class="event alert"><div><b>Titular lesionada: ${hurt.map(p => esc(p.name)).join(", ")}</b></div><button class="primary-button" data-view="lineup">Trocar</button></div>` : ""}${baseHome()}`;
=======
V.news = () => C.news.length ? `<h3>Central de notícias</h3>${C.news.map(newsCard).join("")}` : `<p class="note">Sem notícias ainda. Jogue a primeira rodada.</p>`;

const baseHome = V.home;
V.home = () => {
  const c = C, tired = c.lineup.map(id => pl(id)).filter(p => en(p) < 60 || p.inj);
  const avg = Math.round(c.lineup.reduce((a, id) => a + en(pl(id)), 0) / 7);
  const tile = (view, label, value, hint) => `<button class="tile" data-view="${view}"><small>${label}</small><b>${value}</b><span>${hint}</span></button>`;
  return `<div class="tiles">${tile("table", "Classificação", myPos() + "º", "ver tabela")}${tile("lineup", "Força do time", S().toFixed(1), "escalação")}${tile("lineup", "Energia das titulares", avg + "%", tired.length ? tired.length + " para trocar" : "time descansado")}${tile("squad", "Elenco", c.squad.length, "potencial e treino")}</div>
  ${tired.length ? `<div class="event alert"><div><b>Titulares cansadas ou lesionadas</b><small>${tired.map(p => `${esc(p.name)} (${en(p)}%)`).join(", ")}</small></div><button class="primary-button" data-view="lineup">Trocar</button></div>` : ""}
  ${baseHome()}${c.news.length ? `<h3 class="sec">Últimas notícias</h3>${c.news.slice(0, 3).map(newsCard).join("")}` : ""}`;
>>>>>>> d9ef5eae2d9b80b9f246d3ad94b8471fc000f852
};
