/* ---------- aviso de placar, cansaço, treino, início e notícias ---------- */
function popup(title, html) {
  if (SKIP) return;
  const d = $("#resultDialog");
  d.innerHTML = `<button class="icon-close" data-x aria-label="Fechar">×</button><h3>${title}</h3>${html}`;
  if (!d.open) d.showModal();
}
$("#resultDialog").addEventListener("click", e => { if (e.target.closest("[data-x]")) $("#resultDialog").close() });
window.addEventListener("error", e => popup("Ocorreu um erro", `<p>Tire um print desta mensagem:</p><p><code>${esc(e.message)} (linha ${e.lineno})</code></p>`));

const baseFinish = finishRound;
finishRound = ur => {
  const c = C, round = c.round;
  c.free ??= []; c.market ??= [];
  baseFinish(ur);
  save(); render();
  if (c.results.some(m => m.round === round && mine(m))) popup("Placar final", scoreHTML());
};

function trainOne(id) {
  const p = pl(id), cost = 8000, keys = Object.keys(W[p.pos]).filter(k => p.at[k] < 95);
  if (p.trained === `${C.season}-${C.round}`) return toast("Ela já treinou nesta rodada.");
  if (p.inj) return toast("Atleta lesionada não treina.");
  if (p.ovr >= p.at.pot || !keys.length) return toast("Ela já atingiu o potencial.");
  if (C.budget < cost) return toast("Caixa insuficiente.");
  const k = keys[Math.random() * keys.length | 0];
  C.budget -= cost; p.at[k] = Math.min(95, p.at[k] + 2); p.ovr = overall(p); p.trained = `${C.season}-${C.round}`;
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
V.news = () => C.news.length ? `<h3>Central de notícias</h3>${C.news.slice(0, 15).map(newsCard).join("")}` : `<p class="note">Sem notícias ainda. Jogue a primeira rodada.</p>`;

const baseHome = V.home;
V.home = () => {
  const c = C, hurt = c.lineup.map(id => pl(id)).filter(p => p.inj);
  const tile = (view, label, value) => `<button class="tile" data-view="${view}"><small>${label}</small><b>${value}</b></button>`;
  return `<div class="tiles">${tile("table", "Classificação", myPos() + "º")}${tile("lineup", "Força", S().toFixed(1))}${tile("squad", "Elenco", c.squad.length)}</div>
  ${hurt.length ? `<div class="event alert"><div><b>Titular lesionada: ${hurt.map(p => esc(p.name)).join(", ")}</b></div><button class="primary-button" data-view="lineup">Trocar</button></div>` : ""}${baseHome()}`;
};
