/* Jack Desk : le labo. On choisit des marchés et des règles, le bot est rejoué tout de suite sur les vrais prix.
   Le passé est coupé en deux moitiés : un réglage qui ne marche que sur une moitié, c'est souvent de la chance. */
(function () {
  const K = window.JB_BOT, { X, charge, nb, pc, cl, jourLong, propre, avant } = K.k, J = 864e5, CLE = "jackdesk-labo-v1", CAP = 10000;
  const GROUPES = { crypto: "Cryptos", etf: "ETF", matieres: "Or et matières", actions: "Actions" };
  const regleDe = g => { const r = K.BOTS[g].regle; return { type: r.type, entree: r.entree || 55, sortie: r.sortie || 20, n: r.n || 200, vol: !!r.vol, frais: r.frais, frein: 0 }; };
  let outils, vue, page = false, tour = 0, table = null, message = "", M = { bots: [], essais: 0 };
  try { M = { ...M, ...(JSON.parse(localStorage.getItem(CLE)) || {}) }; } catch (e) { }
  let S = M.enCours || { g: "crypto", c: Object.keys(K.BOTS.crypto.noms), r: regleDe("crypto") };
  const garde = () => { M.enCours = S; outils.ecrire(CLE, M); };
  const euros = (g, v) => nb(v) + "\u00a0" + K.BOTS[g].devise;
  const regleMoteur = r => r.type === "moyenne" ? { type: "moyenne", n: r.n } : { type: "cassure", entree: r.entree, sortie: Math.min(r.sortie, r.entree), ...(r.vol ? { vol: 30, cible: .4 } : {}) };
  const phrase = r => r.type === "moyenne" ? `moyenne de ${r.n} jours, une fois par mois` : `plus haut de ${r.entree} jours, plus bas de ${Math.min(r.sortie, r.entree)} jours`;

  function prepare(s) {
    const x = X[s.g], P = Object.fromEntries(s.c.map(c => [c, x.P[c]])), G = Object.fromEntries(s.c.map(c => [c, K.signaux(x.P[c], regleMoteur(s.r), x.T)])), b = x.T.length - 1;
    const debut = Date.parse(K.BOTS[s.g].debut); let a = x.T.findIndex((t, i) => t >= debut && s.c.some(c => x.P[c][i] != null)); return { x, P, G, a, b, m: a + ((b - a) >> 1) };
  }
  function mesure(s, q, a, b) { const c = K.rejoue(q.P, q.G, a, b, CAP, s.r.frais, s.r.frein), g = K.garde(q.P, a, b, CAP); return { c, g, bot: K.bilan(c, null, q.x.T), ref: K.bilan({ ...c, courbe: g, ordres: [] }, null, q.x.T) }; }
  // L'essai part de la clôture du jour choisi et se recalcule à chaque visite, donc les jours manqués sont rattrapés
  function direct(b) { const q = prepare(b), a = avant(q.x, b.essai.jour), c = K.rejoue(q.P, q.G, a, q.b, b.essai.cap, b.r.frais, b.r.frein), g = K.garde(Object.fromEntries(Object.entries(q.P).filter(e => e[1][a] != null)), a, q.b, b.essai.cap); return { v: c.courbe.at(-1), gain: c.courbe.at(-1) / b.essai.cap - 1, ref: g.at(-1) / b.essai.cap - 1 }; }
  function serie() { // 24 réglages d'un coup, classés sur la première moitié seulement
    const L = []; for (const [e, s] of [[10, 5], [20, 10], [20, 20], [40, 20], [55, 20], [55, 55], [80, 40], [100, 50], [120, 60], [150, 75], [200, 50], [200, 100]]) L.push({ type: "cassure", entree: e, sortie: s });
    for (const n of [20, 40, 50, 60, 80, 100, 120, 150, 180, 200, 250, 300]) L.push({ type: "moyenne", n });
    return L.map(r => { const s = { ...S, r: { ...S.r, ...r } }, q = prepare(s), A = mesure(s, q, q.a, q.m), B = mesure(s, q, q.m, q.b); return { r: s.r, a: A.bot.an, b: B.bot.an, ra: A.ref.an, rb: B.ref.an }; }).sort((x, y) => y.a - x.a);
  }

  const glisse = (cle, nom, min, max, pas, v, texte) => `<label class="lab-regle"><span>${nom}</span><output>${texte}</output><input type="range" data-glisse="${cle}" min="${min}" max="${max}" step="${pas}" value="${v}"></label>`;
  const texteDe = (k, v) => k === "frais" ? nb(v * 100, 2) + "\u00a0%" : nb(v) + " jours";
  const seg = (nom, cle, L, v) => `<div class="bot-choix"><div class="segm" role="group" aria-label="${nom}">${L.map(([x, t]) => `<button type="button" data-seg="${cle}" data-v="${x}" class="${String(v) === String(x) ? "on" : ""}" aria-pressed="${String(v) === String(x)}">${t}</button>`).join("")}</div></div>`;

  function resultat() {
    if (!S.c.length) return `<section class="carte"><h2>Choisis au moins un marché</h2><p>Sans marché, ton bot n’a rien à acheter.</p></section>`;
    const q = prepare(S), T = mesure(S, q, q.a, q.b), A = mesure(S, q, q.a, q.m), B = mesure(S, q, q.m, q.b), ga = A.bot.an > A.ref.an, gb = B.bot.an > B.ref.an, dt = q.x.T, ans = (dt[q.b] - dt[q.a]) / J / 365.25, moins = T.bot.chute > T.ref.chute + .05;
    const v = !T.c.ordres.length ? ["", "Il n’achète jamais", "Ces règles ne se déclenchent pas sur ces marchés."] : ga && gb ? ["ok", "Prometteur", "Il bat « garder » sur les deux moitiés du passé. Mets-le à l’essai : seuls les prix à venir diront s’il tient."] : ga || gb ? ["", "Peut-être de la chance", `Il bat « garder » sur la ${ga ? "première" : "deuxième"} moitié du passé, mais pas sur l’autre.`] : ["ko", "Garder rapportait plus", `Sur les deux moitiés du passé, tout acheter et ne plus y toucher faisait mieux.${moins ? " Par contre, ton bot a chuté moins fort." : ""}`];
    vue._l = { q, T }; const l = (t, a, b, f = pc) => `<tr><td>${t}</td><td class="${f === pc ? cl(a) : ""}">${f(a)}</td><td>${f(b)}</td></tr>`;
    return `<section class="carte"><h2>Ce que ton bot aurait fait</h2><div class="at-verdict ${v[0]}"><b>${v[1]}</b><p>${v[2]}</p></div>
      <canvas class="bot-courbe" id="l-courbe" role="img" aria-label="Ton bot comparé à garder les mêmes marchés"></canvas><p class="bot-leg"><span><i class="bo"></i>Ton bot</span><span><i class="bt"></i>Tout garder</span></p>
      <div class="table-defil"><table class="bot-table bot-face"><thead><tr><th></th><th>Ton bot</th><th>Tout garder</th></tr></thead><tbody>${l("Par an", T.bot.an, T.ref.an)}${l(`Par an, ${new Date(dt[q.a]).getUTCFullYear()} à ${new Date(dt[q.m]).getUTCFullYear()}`, A.bot.an, A.ref.an)}${l(`Par an, ${new Date(dt[q.m]).getUTCFullYear()} à ${new Date(dt[q.b]).getUTCFullYear()}`, B.bot.an, B.ref.an)}${l(`${euros(S.g, CAP)} deviennent`, T.bot.der, T.ref.der, x => euros(S.g, x))}${l("Pire chute", T.bot.chute, T.ref.chute, x => pc(x))}${l("Ordres par an", T.c.ordres.length / ans, 0, x => nb(x))}</tbody></table></div>
      <form id="l-garde" class="bot-form"><label class="champ">Nom de ton bot<input id="l-nom" maxlength="30" value="Mon bot ${M.bots.length + 1}"></label><button class="btn principal">Garder ce bot</button></form>${message ? `<p class="bot-note" role="status">${propre(message)}</p>` : ""}
      <p class="doux petit">Frais compris. Tu as déjà essayé ${nb(M.essais)} réglage${M.essais > 1 ? "s" : ""} : plus tu en essaies, plus tu en trouves un bon par hasard. Les marchés proposés ont tous survécu jusqu’à aujourd’hui, ce qui embellit le passé.</p></section>`;
  }
  function serieHtml() {
    if (!table) return `<section class="carte"><h2>24 réglages d’un coup</h2><p>Le labo essaie 24 règles sur tes marchés, les classe sur la première moitié du passé, puis regarde ce qu’elles font sur la deuxième.</p><button type="button" class="btn" id="l-serie" ${S.c.length ? "" : "disabled"}>Lancer les 24 essais</button></section>`;
    const top = table.slice(0, 5).filter(t => t.b > t.rb).length;
    return `<section class="carte"><h2>24 réglages d’un coup</h2><p>${top ? `Sur les 5 meilleurs de la première moitié, ${top} ${top > 1 ? "battent" : "bat"} encore « garder » sur la deuxième.` : "Aucun des 5 meilleurs de la première moitié ne bat « garder » sur la deuxième. C’est le piège : le meilleur du passé n’est pas le meilleur d’après."}</p>
      <div class="table-defil"><table class="bot-table"><thead><tr><th>Règle</th><th>1re moitié, par an</th><th>2e moitié, par an</th></tr></thead><tbody><tr class="bot-actif"><td>Tout garder</td><td>${pc(table[0].ra)}</td><td>${pc(table[0].rb)}</td></tr>${table.map((t, i) => `<tr data-essaie="${i}"><td><button type="button">${phrase(t.r).replace(/^./, x => x.toUpperCase())}</button></td><td class="${cl(t.a)}">${pc(t.a)}</td><td class="${cl(t.b)}">${pc(t.b)}</td></tr>`).join("")}</tbody></table></div><p class="doux petit">Clique sur une ligne pour la charger dans le labo.</p></section>`;
  }
  function miens() {
    if (!M.bots.length) return ""; return `<section class="carte"><h2>Tes bots</h2><ul class="lab-miens">${M.bots.map((b, i) => { const e = b.essai && X[b.g] ? direct(b) : null; return `<li><span><b>${propre(b.nom)}</b><small>${GROUPES[b.g]}, ${b.c.length} marché${b.c.length > 1 ? "s" : ""}, ${phrase(b.r)}</small>${b.essai ? `<small>${e ? `Essai : <b class="${cl(e.gain)}">${euros(b.g, e.v)}, ${pc(e.gain, 1)}</b>. Tout garder : ${pc(e.ref, 1)}. ` : "Les prix arrivent… "}Depuis le ${jourLong(b.essai.jour)}, ${euros(b.g, b.essai.cap)} fictifs au départ.</small>` : ""}</span>
      ${b.essai ? "" : `<button type="button" class="btn at-mini" data-lance="${i}" ${X[b.g] ? "" : "disabled"}>Mettre à l’essai avec ${euros(b.g, 1000)}</button>`}<button type="button" class="btn at-mini" data-ouvre="${i}">Ouvrir</button><button type="button" class="btn at-mini" data-jette="${i}">Supprimer</button></li>`; }).join("")}</ul></section>`;
  }
  function dessine(foyer) {
    const B = K.BOTS[S.g], r = S.r, tous = Object.keys(B.noms), y = scrollY;
    vue.innerHTML = `<h1>Le labo</h1>${outils.jack("Ici tu fabriques ton bot. Change un réglage, le résultat se met à jour tout de suite.<br><span class=\"doux\">Tu peux tout essayer, c’est de l’argent fictif.</span>", "", "reflechit")}${miens()}
      <div class="lab"><section class="carte"><h2>1. Les marchés</h2>${seg("Famille de marchés", "g", Object.entries(GROUPES), S.g)}<div class="lab-puces" role="group" aria-label="Marchés suivis">${tous.map(c => `<button type="button" data-c="${c}" class="${S.c.includes(c) ? "on" : ""}" aria-pressed="${S.c.includes(c)}">${B.noms[c]}</button>`).join("")}</div>
        <h2>2. Quand il achète et vend</h2>${seg("Type de règle", "type", [["cassure", "Plus haut, plus bas"], ["moyenne", "Moyenne"]], r.type)}
        ${r.type === "cassure" ? `<p class="doux petit">Il achète quand le prix dépasse son plus haut récent, et vend quand il passe sous son plus bas récent. Une décision par jour.</p>${glisse("entree", "Achat : plus haut des", 5, 200, 5, r.entree, texteDe("entree", r.entree))}${glisse("sortie", "Vente : plus bas des", 5, 200, 5, Math.min(r.sortie, r.entree), texteDe("sortie", Math.min(r.sortie, r.entree)))}` : `<p class="doux petit">Il garde ce qui est au-dessus de sa moyenne, et vend le reste. Une décision par mois.</p>${glisse("n", "Moyenne des", 10, 300, 10, r.n, texteDe("n", r.n))}`}
        <h2>3. La prudence</h2>${r.type === "cassure" ? `<h3>Miser moins quand ça bouge fort</h3>${seg("Miser moins quand ça bouge fort", "vol", [["true", "Oui"], ["false", "Non"]], r.vol)}` : ""}<h3>Tout vendre après une chute de</h3>${seg("Frein de sécurité", "frein", [[0, "Jamais"], [.1, "10\u00a0%"], [.15, "15\u00a0%"], [.2, "20\u00a0%"], [.3, "30\u00a0%"]], r.frein)}${glisse("frais", "Frais par ordre", 0, .01, .0005, r.frais, texteDe("frais", r.frais))}
        <button type="button" class="btn" id="l-zero">Revenir aux réglages du ${B.nom}</button></section>
      <div>${resultat()}${serieHtml()}</div></div><p class="avertissement">Argent fictif, vrais prix. Un bon résultat sur le passé ne promet rien. Ce n’est pas un conseil en investissement.</p>`;
    vue._traces = () => { const c = vue.querySelector("#l-courbe"), L = vue._l; if (c && L && S.c.length) K.k.toileCourbe(c, L.T.c.courbe, L.T.g, L.q.a, CAP, { x: L.q.x, T: L.q.x.T, i: L.q.b, argent: v => euros(S.g, v) }); }; vue._traces();
    scrollTo(0, y); if (foyer) { const n = vue.querySelector(foyer); if (n) n.focus({ preventScroll: true }); }
  }
  function change(foyer) { table = null; message = ""; M.essais++; garde(); dessine(foyer); }
  function ecoute() {
    if (vue._labo) return; vue._labo = 1;
    vue.addEventListener("input", e => { const k = page && e.target.dataset.glisse; if (k) e.target.previousElementSibling.textContent = texteDe(k, +e.target.value); });
    vue.addEventListener("change", e => { const k = page && e.target.dataset.glisse; if (!k) return; S.r = { ...S.r, [k]: +e.target.value }; if (k === "entree") S.r.sortie = Math.min(S.r.sortie, S.r.entree); change(`[data-glisse="${k}"]`); });
    vue.addEventListener("submit", e => {
      if (!page || e.target.id !== "l-garde") return; e.preventDefault(); if (M.bots.length >= 12) { message = "Tu as déjà 12 bots. Supprimes-en un pour garder celui-ci."; return dessine(); }
      const nom = vue.querySelector("#l-nom").value.trim() || "Mon bot " + (M.bots.length + 1); M.bots.unshift({ nom, ...structuredClone(S) }); message = nom + " est gardé, tu le trouves en haut de la page."; garde(); dessine();
    });
    vue.addEventListener("click", async e => {
      if (!page) return; const ligne = e.target.closest("[data-essaie]"); if (ligne) { S = { ...S, r: { ...table[+ligne.dataset.essaie].r } }; message = ""; garde(); return dessine("#l-nom"); }
      const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
      if (d.seg === "g") { if (d.v !== S.g) await famille({ g: d.v, c: Object.keys(K.BOTS[d.v].noms), r: regleDe(d.v) }, true); }
      else if (d.seg) { S.r = { ...S.r, [d.seg]: d.seg === "vol" ? d.v === "true" : d.seg === "frein" ? +d.v : d.v }; change(`[data-seg="${d.seg}"][data-v="${d.v}"]`); }
      else if (d.c) { S.c = Object.keys(K.BOTS[S.g].noms).filter(c => c === d.c ? !S.c.includes(c) : S.c.includes(c)); change(`[data-c="${d.c}"]`); }
      else if (d.lance) { M.bots[+d.lance].essai = { cap: 1000, jour: X[M.bots[+d.lance].g].T.at(-1) }; garde(); dessine(); }
      else if (d.ouvre) { const { g, c, r } = structuredClone(M.bots[+d.ouvre]); await famille({ g, c, r }, false); }
      else if (d.jette) { if (confirm("Supprimer " + M.bots[+d.jette].nom + " ? Son essai sera effacé aussi.")) { M.bots.splice(+d.jette, 1); garde(); dessine(); } }
      else if (b.id === "l-zero") { S.r = regleDe(S.g); change("#l-zero"); }
      else if (b.id === "l-serie") { b.disabled = true; b.textContent = "Je teste…"; setTimeout(() => { if (!page) return; table = serie(); M.essais += 24; garde(); dessine(); }, 30); }
    });
    let t; addEventListener("resize", () => { clearTimeout(t); t = setTimeout(() => { if (page && vue._traces) vue._traces(); }, 150); });
  }
  async function famille(s, compte) {
    const moi = tour; try { await charge(s.g); if (s.g === "crypto") await K.k.enDirect(); } catch (e) { alert("Les prix n’ont pas pu être chargés. Vérifie ta connexion."); return; }
    if (moi !== tour) return; S = s; if (compte) change(`[data-seg="g"][data-v="${s.g}"]`); else { table = null; message = ""; garde(); dessine(); }
  }
  window.JB_LABO = {
    quitte() { page = false; tour++; },
    async vue(v, o) {
      vue = v; outils = o; page = true; const moi = ++tour; ecoute(); vue.innerHTML = `<h1>Le labo</h1><p class="doux">Les prix arrivent…</p>`;
      const G = [...new Set([S.g, ...M.bots.map(b => b.g)])]; try { await charge(S.g); } catch (e) { if (moi === tour) vue.innerHTML = `<h1>Le labo</h1><p>Les prix n’ont pas pu être chargés. Vérifie ta connexion, puis recharge la page.</p>`; return; }
      if (moi !== tour) return; dessine(); await Promise.allSettled(G.map(g => charge(g))); if (G.includes("crypto")) await K.k.enDirect(); if (moi === tour && !(document.activeElement && document.activeElement.tagName === "INPUT")) dessine();
    }
  };
})();
