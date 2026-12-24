/* Jack Desk : l'analyste. Il réunit les faits sur une action ou un ETF, calcule les parts possibles avec une somme,
   vérifie le panier et prépare la liste à recopier chez son courtier. Il ne dit pas quoi acheter et ne passe aucun ordre. */
(function () {
  const K = window.JB_BOT, { nb, pc, cl, jourLong, propre, toile, avant, X } = K.k, J = 864e5, CLE = "jackdesk-analyste-v1", MONDE = "etf|CW8.PA";
  const FINANCE = new Set(["CS.PA", "BNP.PA", "ACA.PA", "GLE.PA", "INGA.AS", "ALV.DE", "SAN.MC", "UCG.MI", "JPM", "BAC", "GS", "ADYEN.AS", "V", "MA", "PYPL", "COIN"]); // dette et marge ne s'y lisent pas comme ailleurs
  let A = { somme: 500, frais: 1, panier: [], suivis: [], tri: "nom", groupe: "Tout", budget: false }; try { A = { ...A, ...(JSON.parse(localStorage.getItem(CLE)) || {}) }; } catch (e) { }
  let outils, vue, page = null, tour = 0, B = null, fiches = {}, series = {}, tout = false, message = "";
  const garde = () => outils.ecrire(CLE, A), borne = v => Math.round(Math.min(1e7, Math.max(10, +v || 500)));
  const euros = (v, d = 0) => nb(v, d) + "\u00a0€", fx = () => B.D.scan.change.at(-1), eur = m => m.dev === "$" ? m.px / fx() : m.px;
  const prix = m => nb(m.px, 2) + "\u00a0" + m.dev, lien = m => "#/analyste/" + encodeURIComponent(m.sym), pct = (x, d = 0) => pc(x, d).replace("+", "");

  /* ---------- les faits ---------- */
  function serie(m) { // valeur d'une part en euros, sur le calendrier commun depuis juillet 2021
    if (series[m.k]) return series[m.k]; const D = B.D, T = D.T; return series[m.k] = T.map((t, i) => { const p = m.T === T ? m.P[i] : m.P[avant({ T: m.T }, t)]; return p == null ? null : m.dev === "$" ? p / D.scan.change[i] : p; });
  }
  function passe(s) { let a = 0; while (s[a] == null) a++; let h = 0, chute = 0; for (let i = a; i < s.length; i++) { h = Math.max(h, s[i]); chute = Math.min(chute, s[i] / h - 1); } const an = (B.D.T.at(-1) - B.D.T[a]) / J / 365.25; return { a, chute, an: (s.at(-1) / s[a]) ** (1 / an) - 1 }; }
  function fiche(m) {
    if (fiches[m.k]) return fiches[m.k]; const s = serie(m), p = passe(s), n = s.length - 1, f = { m, s, ...p, un: s[n - 255] ? s[n] / s[n - 255] - 1 : null, haut: s[n] / Math.max(...s.slice(-255).filter(Boolean)) - 1 };
    let k = 0, x = 0; for (let i = m.i - 199; i <= m.i; i++) if (m.P[i] != null) { x += m.P[i]; k++; } f.m200 = x / k;
    const r = m.k.startsWith("scan|") && B.D.resultats && B.D.resultats.resultats[m.sym]; f.r = r || null;
    if (r) {
      const q = r.tri.slice(-4), suivis = q.length === 4 && q.every(t => t.benef != null) && Date.parse(q[3].d) - Date.parse(q[0].d) < 290 * J, der = r.an.at(-1), av = r.an.at(-2), c = r.devise === "USD" ? 1 / fx() : r.devise === "EUR" ? 1 : null;
      f.benef = suivis ? q.reduce((t, y) => t + y.benef, 0) : der ? der.benef : null; f.quand = suivis ? "ces 4 derniers trimestres" : der ? "en " + der.d.slice(0, 4) : "";
      if (c && r.titres) { f.valeur = r.titres * eur(m); if (f.benef > 0) f.per = f.valeur / (f.benef * c); if (der && der.div) { f.div = Math.abs(der.div) * c / f.valeur; f.partDiv = der.benef > 0 ? Math.abs(der.div) / der.benef : null; } }
      if (der && av) { f.der = der; f.av = av; if (av.ventes && der.ventes) f.ventes = der.ventes / av.ventes - 1; if (av.benef > 0 && der.benef > 0) f.hausse = der.benef / av.benef - 1; }
      if (der && der.ventes && der.benef != null) f.marge = der.benef / der.ventes; if (der && der.dette != null && der.benef > 0) f.dette = Math.max(0, der.dette - (der.caisse || 0)) / der.benef;
    }
    return fiches[m.k] = f;
  }
  let med = null; const mediane = () => { if (med) return med; const L = B.M.filter(m => m.k.startsWith("scan|")).map(m => fiche(m).per).filter(Boolean).sort((a, b) => a - b); return med = { v: L[L.length >> 1], n: L.length }; };
  function points(f) { // [bon | mal | neutre, titre, explication]
    const o = [], m = f.m, fin = FINANCE.has(m.sym), monde = passe(serie(B.parCle[MONDE])), an = f.der && f.der.d.slice(0, 4);
    if (m.groupe === "ETF") o.push(["bon", "Ton argent est réparti", K.BOTS.etf.dits[m.sym] + " Si une seule va mal, ça se voit à peine."]);
    if (m.groupe === "Or et matières") o.push(["neutre", "Ça ne rapporte rien en soi", "Pas de bénéfice, pas de dividende : tu gagnes seulement si le prix monte."]);
    if (f.ventes != null) o.push([f.ventes > .02 ? "bon" : f.ventes < -.02 ? "mal" : "neutre", f.ventes > .02 ? "Elle vend plus" : f.ventes < -.02 ? "Elle vend moins" : "Ses ventes ne bougent pas", `${pc(f.ventes, 1)} de ventes en ${an}, par rapport à l’année d’avant.`]);
    if (f.der && f.av && f.der.benef != null && f.av.benef != null) { const p = f.der.benef < 0, u = f.der.benef > f.av.benef * (f.av.benef > 0 ? 1.02 : 1), d = f.der.benef < f.av.benef * (f.av.benef > 0 ? .98 : 1); o.push([p ? "mal" : u ? "bon" : d ? "mal" : "neutre", p ? "Elle perd de l’argent" : f.av.benef < 0 ? "Elle regagne de l’argent" : u ? "Elle gagne plus" : d ? "Elle gagne moins" : "Son bénéfice ne bouge pas", f.hausse != null ? `${pc(f.hausse, 1)} de bénéfice en ${an}.` : `Sur l’année ${an}.`]); }
    if (f.marge != null && !fin && f.marge > 0) o.push([f.marge > .15 ? "bon" : f.marge < .04 ? "mal" : "neutre", f.marge > .15 ? "Elle garde une grosse part de ses ventes" : f.marge < .04 ? "Elle garde très peu de ses ventes" : "Ce qu’elle garde de ses ventes est normal", `Sur 100 € vendus, il lui reste ${nb(f.marge * 100, f.marge < .1 ? 1 : 0)} € de bénéfice.`]);
    if (f.per) { const q = mediane(), r = f.per / q.v; o.push([r > 1.5 ? "mal" : r < .75 ? "bon" : "neutre", r > 1.5 ? "Elle est chère" : r < .75 ? "Elle n’est pas chère" : "Son prix est dans la moyenne", `Tu paies ${nb(f.per)} € pour 1 € de bénéfice par an. Au milieu des ${q.n} entreprises suivies, c’est ${nb(q.v)} €. ${r > 1.5 ? "Les gens attendent beaucoup d’elle : si elle déçoit, ça peut tomber vite." : r < .75 ? "Souvent, c’est que les gens ont des doutes. Cherche pourquoi." : ""}`]); }
    if (f.dette != null && !fin) o.push([f.dette > 6 ? "mal" : f.dette < 1 ? "bon" : "neutre", f.dette > 6 ? "Elle a beaucoup de dettes" : f.dette < 1 ? "Elle a peu de dettes" : "Sa dette reste raisonnable", f.dette < .1 ? "Elle a assez d’argent en caisse pour presque tout rembourser." : `Il lui faudrait ${nb(f.dette, 1)} ${f.dette >= 2 ? "années" : "année"} de bénéfice pour tout rembourser.`]);
    if (f.div) o.push([f.partDiv > 1 ? "mal" : "neutre", f.partDiv > 1 ? "Elle verse plus qu’elle ne gagne" : "Elle verse de l’argent chaque année", f.div < .001 ? "Presque rien : moins de 10 centimes par an pour 100 € d’actions." : `Environ ${nb(f.div * 100, 1)} € par an pour 100 € d’actions, si elle verse autant qu’en ${an}.`]);
    o.push([m.P[m.i] > f.m200 ? "bon" : "mal", m.P[m.i] > f.m200 ? "Le prix est dans une hausse" : "Le prix est dans une baisse", `Il est ${pct(Math.abs(m.P[m.i] / f.m200 - 1), 1)} ${m.P[m.i] > f.m200 ? "au-dessus" : "en dessous"} de sa moyenne de 200 jours, et ${f.haut > -.005 ? "au plus haut depuis un an" : pct(-f.haut) + " sous son plus haut d’un an"}.`]);
    if (m.k !== MONDE) o.push([f.an > monde.an ? "bon" : "mal", f.an > monde.an ? "Elle a battu l’ETF Monde" : "L’ETF Monde a fait mieux", `${pc(f.an, 1)} par an depuis juillet 2021, contre ${pc(monde.an, 1)} pour l’ETF Monde. ${f.an > monde.an ? "Ça ne dit pas que ça va continuer." : ""}`]);
    o.push([f.chute < -.45 ? "mal" : f.chute > -.25 ? "bon" : "neutre", f.chute < -.45 ? "Elle a déjà beaucoup chuté" : f.chute > -.25 ? "Elle a peu chuté" : "Elle chute parfois fort", `Au pire moment depuis 2021, elle a perdu ${pct(-f.chute)}.`]);
    return m.k.startsWith("scan|") ? o : o.map(([a, b, c]) => [a, b.replace(/^Elle/, "Il"), c.replace(/, elle a/, ", il a")]);
  }

  /* ---------- le panier ---------- */
  const lignes = L => L.map((x, i) => ({ ...x, i, m: B.parCle[x.k] })).filter(x => x.m && x.q > 0), cout = L => L.reduce((t, x) => t + x.q * eur(x.m), 0);
  function correl(a, b) { const x = [], y = []; for (let i = a.length - 250; i < a.length; i++) if (a[i - 1] && b[i - 1]) { x.push(Math.log(a[i] / a[i - 1])); y.push(Math.log(b[i] / b[i - 1])); } const M = v => v.reduce((p, q) => p + q, 0) / v.length, mx = M(x), my = M(y); let s = 0, u = 0, v = 0; x.forEach((z, i) => { s += (z - mx) * (y[i] - my); u += (z - mx) ** 2; v += (y[i] - my) ** 2; }); return s / Math.sqrt(u * v); }
  function revue(L) {
    const total = cout(L), ent = L.filter(x => x.m.k.startsWith("scan|")), large = L.filter(x => ["CW8.PA", "ESE.PA", "ETZ.PA", "PAEEM.PA", "PUST.PA", "CACC.PA"].includes(x.m.sym)), partL = cout(large) / total, o = [], gros = [...ent].sort((a, b) => b.q * eur(b.m) - a.q * eur(a.m))[0], pg = gros ? gros.q * eur(gros.m) / total : 0;
    o.push([total + L.length * A.frais <= A.somme + .01, "Ça rentre dans ta somme", `${euros(total + L.length * A.frais, 2)} avec les frais, sur ${euros(A.somme)}`]);
    o.push([pg <= .25, "Pas trop sur une seule entreprise", gros ? `${propre(gros.m.nom)} pèse ${pct(pg)} du panier${pg > .25 ? ", si elle tombe ton panier le sent" : ""}` : "aucune entreprise seule"]);
    o.push([partL > .5 || ent.length >= 8, "Assez de choses différentes", partL > .5 ? "plus de la moitié est dans des ETF" : `${ent.length} entreprise${ent.length > 1 ? "s" : ""}${ent.length < 8 ? ", c’est peu" : ""}`]);
    if (ent.length > 1) { const g = {}; ent.forEach(x => g[x.m.groupe] = (g[x.m.groupe] || 0) + x.q * eur(x.m)); const [n, v] = Object.entries(g).sort((a, b) => b[1] - a[1])[0]; o.push([v / total <= .7, "Pas tout dans le même pays", `${n} : ${pct(v / total)} du panier`]); }
    if (L.length > 1) { let s = 0, n = 0; for (let i = 0; i < L.length; i++) for (let j = 0; j < i; j++) { s += correl(serie(L[i].m), serie(L[j].m)); n++; } s /= n; o.push([s < .5, "Ça ne bouge pas tout en même temps", s < .5 ? "quand l’un baisse, les autres ne suivent pas toujours" : "tes lignes montent et baissent souvent ensemble"]); }
    o.push([L.length * A.frais / total <= .01, "Les frais restent petits", `${euros(L.length * A.frais, 2)}, soit ${pct(L.length * A.frais / total, 1)} du panier`]); return o;
  }
  const ensemble = L => { const S = L.map(x => ({ q: x.q, s: serie(x.m) })), n = B.D.T.length, o = Array(n).fill(null); for (let i = 0; i < n; i++) if (S.every(x => x.s[i] != null)) o[i] = S.reduce((t, x) => t + x.q * x.s[i], 0); return o; };

  /* ---------- affichage ---------- */
  function graph(cv, a, b) { // deux courbes ramenées à 100 € au départ
    const c = toile(cv); if (!c) return; const { g, w, h, k } = c, T = B.D.T; let d = 0; while (a[d] == null || b[d] == null) d++; const s = [b, a].map(z => z.slice(d).map(v => v / z[d] * 100)), V = s.flat(), hi = Math.max(...V) * 1.03, lo = Math.min(...V) * .97, R = 62, N = s[0].length, XX = i => i / (N - 1) * (w - R), Y = v => 8 + (hi - v) / (hi - lo) * (h - 36);
    g.fillStyle = k("--doux"); g.strokeStyle = k("--bord"); let yp = []; for (const v of [100, hi / 1.03, lo / .97]) { if (yp.some(z => Math.abs(z - Y(v)) < 16)) continue; yp.push(Y(v)); g.beginPath(); g.moveTo(0, Y(v)); g.lineTo(w - R, Y(v)); g.stroke(); g.fillText(euros(v), w - R + 6, Y(v)); }
    c.trace(s[0], k("--doux"), 1.4, [5, 4], XX, Y); c.trace(s[1], k("--jaune"), 2.4, [], XX, Y); g.fillStyle = k("--doux"); g.fillText(jourLong(T[d]), 0, h - 9); g.textAlign = "right"; g.fillText(jourLong(T.at(-1)), w - R, h - 9);
  }
  const TRIS = { nom: ["Par nom", (a, b) => a.m.nom.localeCompare(b.m.nom, "fr")], per: ["Moins chère pour ce qu’elle gagne", (a, b) => (a.per || 1e9) - (b.per || 1e9)], hausse: ["Bénéfice qui monte le plus", (a, b) => (b.hausse ?? -9) - (a.hausse ?? -9)], div: ["Verse le plus chaque année", (a, b) => (b.div || 0) - (a.div || 0)], chute: ["A le moins chuté", (a, b) => b.chute - a.chute], un: ["Plus forte hausse sur un an", (a, b) => (b.un ?? -9) - (a.un ?? -9)] };
  function onglets(on) { const n = lignes(A.panier).length; return `<nav class="bot-onglets" aria-label="L’analyste">${[["", "Chercher"], ["panier", "Ton panier" + (n ? " (" + n + ")" : "")], ["suivi", "Suivi"]].map(([k, t]) => `<a href="#/analyste${k && "/" + k}" ${k === on ? `class="on" aria-current="page"` : ""}>${t}</a>`).join("")}</nav>`; }
  const somme = () => `<form data-an="somme" class="bot-form"><label class="champ">Ta somme en euros<input name="somme" type="number" min="10" max="10000000" step="1" inputmode="numeric" value="${A.somme}"></label><label class="champ">Frais de ton courtier par achat, en euros<input name="frais" type="number" min="0" max="100" step="any" inputmode="decimal" value="${A.frais}"></label><button class="btn">Valider</button></form>`;
  const pied = `<p class="avertissement">L’analyste donne des faits, pas un conseil en investissement. Le passé ne dit pas l’avenir, et tu peux perdre de l’argent. Il n’est relié à aucun compte.</p>`;
  function dessineListe() {
    const G = ["Tout", "ETF", "Actions françaises", "Actions européennes", "Actions américaines", "Or et matières"], L = B.M.filter(m => m.groupe !== "Cryptos" && (A.groupe === "Tout" || m.groupe === A.groupe) && (!A.budget || eur(m) + A.frais <= A.somme)).map(fiche).sort(TRIS[A.tri][1]), n = tout ? L.length : 15;
    vue.innerHTML = `${onglets("")}<h1>L’analyste</h1>${outils.jack("Donne-moi ta somme, choisis une action, et je te sors tout ce que je sais dessus : le bon et le mauvais.<br><span class=\"doux\">Je ne te dis pas quoi acheter. La décision, c’est toi.</span>", "", "reflechit")}
      <section class="carte">${somme()}</section>
      <section class="carte"><h2>Chercher</h2><div class="an-filtres"><label class="champ">Quoi<select data-an="groupe">${G.map(g => `<option ${g === A.groupe ? "selected" : ""}>${g}</option>`).join("")}</select></label><label class="champ">Classer<select data-an="tri">${Object.entries(TRIS).map(([k, t]) => `<option value="${k}" ${k === A.tri ? "selected" : ""}>${t[0]}</option>`).join("")}</select></label><label class="an-coche"><input type="checkbox" data-an="budget" ${A.budget ? "checked" : ""}>Seulement si une part rentre dans ma somme</label></div>
        ${L.length ? `<div class="table-defil"><table class="bot-table an-liste tri-${A.tri}"><thead><tr><th>Quoi</th><th>Une part</th><th>Sur un an</th><th>Pire chute</th><th>Prix pour 1 € de bénéfice</th><th>Verse par an</th></tr></thead><tbody>${L.slice(0, n).map(f => `<tr><td><a href="${lien(f.m)}">${propre(f.m.nom)}</a><small>${f.m.groupe}</small></td><td>${euros(eur(f.m), 2)}</td><td class="${cl(f.un)}">${pc(f.un)}</td><td>${pc(f.chute)}</td><td>${f.per ? nb(f.per) + "\u00a0€" : "–"}</td><td>${f.div ? pct(f.div, 1) : "–"}</td></tr>`).join("")}</tbody></table></div>${L.length > 15 ? `<button type="button" class="btn" data-an="tout">${tout ? "Réduire" : `Voir les ${L.length}`}</button>` : ""}` : `<p>Rien ne rentre dans cette somme ici. Certains courtiers vendent des morceaux de part.</p>`}
        <p class="doux petit">Prix convertis en euros. Pire chute depuis juillet 2021. Une action « pas chère » l’est souvent pour une raison.</p></section>${pied}`;
  }
  function dessineFiche(m) {
    const f = fiche(m), P = points(f), bon = P.filter(p => p[0] === "bon"), mal = P.filter(p => p[0] === "mal"), neutre = P.filter(p => p[0] === "neutre"), e = eur(m), q = Math.max(0, Math.floor((A.somme - A.frais) / e)), c = q * e, dedans = A.panier.find(x => x.k === m.k);
    const presse = ((B.D.infos && B.D.infos.infos[m.sym]) || []).filter(a => /^https:\/\/news\.google\.com\//.test(a.l)), el = ((B.D.elus && B.D.elus.operations) || []).filter(o => o.sym === m.sym && o.date && Date.now() - Date.parse(o.date) < 120 * J), nE = s => new Set(el.filter(o => o.sens === s).map(o => o.elu)).size;
    const col = (t, L, k) => L.length ? `<div><h3>${t}</h3><ul class="an-points ${k}">${L.map(p => `<li><b>${p[1]}</b><small>${p[2]}</small></li>`).join("")}</ul></div>` : "";
    const compte = m.k.startsWith("scan|") ? (m.groupe === "Actions américaines" ? "Action américaine : elle va dans un compte-titres, pas dans un PEA." : "Action européenne : en principe elle peut aller dans un PEA, à vérifier chez ton courtier.") : m.groupe === "ETF" ? "En principe cet ETF peut aller dans un PEA, à vérifier chez ton courtier." : "Ça va dans un compte-titres, pas dans un PEA.";
    vue.innerHTML = `${onglets("")}<p class="an-retour"><a href="#/analyste">Toutes les actions</a></p><div class="an-tete"><h1>${propre(m.nom)}</h1><span class="at-prix"><b>${prix(m)}</b><small>${m.dev === "$" ? euros(e, 2) + ", " : ""}au ${jourLong(m.T[m.i])}</small></span></div>
      <section class="carte"><h2>Mon analyse : ${bon.length} point${bon.length > 1 ? "s" : ""} fort${bon.length > 1 ? "s" : ""}, ${mal.length} à surveiller</h2><div class="an-colonnes">${col("Points forts", bon, "bon")}${col("À surveiller", mal, "mal")}${col("À savoir", neutre, "")}</div></section>
      <section class="carte"><h2>100 € placés en juillet 2021</h2><canvas class="bot-courbe" id="an-courbe" role="img" aria-label="${propre(m.nom)} comparé à l’ETF Monde"></canvas><p class="bot-leg"><span><i class="bo"></i>${propre(m.nom)}</span>${m.k === MONDE ? "" : `<span><i class="bt"></i>ETF Monde</span>`}</p><p class="doux petit">En euros, dividendes compris, sans frais.</p></section>
      <section class="carte"><h2>Avec ta somme</h2>${somme()}${q ? `<p class="at-gros">${nb(q)} part${q > 1 ? "s" : ""}</p><p>Ça coûte ${euros(c + A.frais, 2)} avec les frais, et il te reste ${euros(A.somme - c - A.frais, 2)}.</p><p>Si sa pire chute depuis 2021 revenait, tu perdrais environ <b class="baisse">${euros(-c * f.chute)}</b> avant que ça remonte, si ça remonte.</p>` : `<div class="at-verdict ko"><b>Pas assez pour une part</b><p>Une part coûte ${euros(e, 2)}. Certains courtiers vendent des morceaux de part.</p></div>`}
        <p class="doux">${compte}${m.dev === "$" ? " Le dollar joue aussi : s’il baisse, tu perds un peu même si l’action ne bouge pas." : ""}</p>
        ${q || dedans ? `<form data-an="ajoute" class="bot-form"><label class="champ">Nombre de parts<input name="q" type="number" min="1" max="1000000" step="1" inputmode="numeric" value="${dedans ? dedans.q : q}"></label><button class="btn principal">${dedans ? "Changer dans mon panier" : "Mettre dans mon panier"}</button></form>` : ""}${message ? `<p class="bot-note" role="status">${message} <a href="#/analyste/panier">Voir mon panier</a></p>` : ""}</section>
      ${presse.length ? `<section class="carte"><h2>Dans la presse</h2><ul class="bot-presse">${presse.map(a => `<li><a href="${propre(a.l)}" target="_blank" rel="noopener noreferrer">${propre(a.t)}</a><small>${propre(a.s)}, ${jourLong(a.d * 1000)}</small></li>`).join("")}</ul></section>` : ""}
      ${el.length ? `<p class="doux">Ces 4 derniers mois, ${nE("achat")} élu${nE("achat") > 1 ? "s" : ""} américain${nE("achat") > 1 ? "s" : ""} en ${nE("achat") > 1 ? "ont" : "a"} acheté et ${nE("vente")} en ${nE("vente") > 1 ? "ont" : "a"} vendu.</p>` : ""}
      <section class="carte"><h2>Ce que je ne sais pas</h2><p>${f.r ? "Je ne connais pas les prévisions de l’entreprise, ses procès, ses concurrents, ni ce qu’elle annoncera demain." : "Je ne sais pas ce que le marché fera demain, et personne ne le sait."} ${f.r ? `Ses chiffres datent de ${f.quand.replace(/^en /, "l’année ").replace("ces 4", "ses 4")}.` : ""}</p></section>${pied}`;
    vue._traces = () => graph(vue.querySelector("#an-courbe"), f.s, serie(B.parCle[MONDE])); vue._traces();
  }
  function dessinePanier() {
    const L = lignes(A.panier), total = cout(L); if (!L.length) { vue.innerHTML = `${onglets("panier")}<h1>Ton panier</h1><section class="carte"><p>Il est vide. Cherche une action ou un ETF, regarde l’analyse, puis mets des parts dedans.</p><a class="btn principal" href="#/analyste">Chercher</a></section>${pied}`; vue._traces = null; return; }
    const R = revue(L), s = ensemble(L), p = passe(s), w = passe(serie(B.parCle[MONDE])), ok = R.filter(r => r[0]).length;
    vue.innerHTML = `${onglets("panier")}<h1>Ton panier</h1><section class="carte"><div class="table-defil"><table class="bot-table an-panier"><thead><tr><th>Quoi</th><th>Parts</th><th>Ça coûte</th><th>Poids</th><th></th></tr></thead><tbody>${L.map(x => `<tr><td><a href="${lien(x.m)}">${propre(x.m.nom)}</a></td><td><input type="number" min="0" max="1000000" step="1" inputmode="numeric" data-an="parts" data-i="${x.i}" value="${x.q}" aria-label="Parts de ${propre(x.m.nom)}"></td><td>${euros(x.q * eur(x.m), 2)}</td><td>${pct(x.q * eur(x.m) / total)}</td><td><button type="button" class="btn at-mini" data-an="ote" data-i="${x.i}">Enlever</button></td></tr>`).join("")}<tr class="bot-total"><td>Total avec les frais</td><td></td><td>${euros(total + L.length * A.frais, 2)}</td><td></td><td></td></tr></tbody></table></div></section>
      <section class="carte"><h2>Mon avis sur l’équilibre : ${ok} sur ${R.length}</h2><ul class="bot-cond">${R.map(([o, t, d]) => `<li class="${o ? "oui" : ""}"><i aria-hidden="true"></i><span><b>${t}</b><small>${o ? "Oui" : "Non"}, ${d}</small></span></li>`).join("")}</ul></section>
      <section class="carte"><h2>S’il existait depuis 2021</h2><canvas class="bot-courbe" id="an-courbe" role="img" aria-label="Ton panier comparé à l’ETF Monde"></canvas><p class="bot-leg"><span><i class="bo"></i>Ton panier</span><span><i class="bt"></i>ETF Monde</span></p><div class="table-defil"><table class="bot-table bot-face"><thead><tr><th></th><th>Ton panier</th><th>ETF Monde</th></tr></thead><tbody><tr><td>Par an</td><td class="${cl(p.an)}">${pc(p.an, 1)}</td><td class="${cl(w.an)}">${pc(w.an, 1)}</td></tr><tr><td>Pire chute</td><td>${pc(p.chute)}</td><td>${pc(w.chute)}</td></tr><tr><td>Cette chute sur ton panier</td><td class="baisse">−${euros(-total * p.chute)}</td><td class="baisse">−${euros(-total * w.chute)}</td></tr></tbody></table></div><p class="doux petit">Attention, c’est trop beau : tu choisis ces actions aujourd’hui, en sachant déjà lesquelles ont bien marché.</p></section>
      <section class="carte"><h2>Pour acheter en vrai</h2><p>Jack Desk ne peut pas acheter à ta place. Voilà ta liste, à recopier chez ton courtier.</p><div class="table-defil"><table class="bot-table"><thead><tr><th>Nom</th><th>Code</th><th>Parts</th><th>Dernier prix</th></tr></thead><tbody>${L.map(x => `<tr><td>${propre(x.m.nom)}</td><td>${propre(x.m.sym.split(".")[0])}</td><td>${nb(x.q)}</td><td>${prix(x.m)}</td></tr>`).join("")}</tbody></table></div>
        <ol class="bot-regles"><li>Cherche l’action par son nom ou son code, et vérifie que c’est la bonne.</li><li>Choisis un ordre « à cours limité » : tu fixes le prix maximum que tu acceptes.</li><li>Relis le nombre de parts et les frais avant de valider.</li><li>N’y mets que de l’argent dont tu n’as pas besoin avant plusieurs années.</li></ol>
        <p><button type="button" class="btn" data-an="copie">Copier la liste</button> <button type="button" class="btn principal" data-an="suit">Suivre ce panier</button></p>${message ? `<p class="bot-note" role="status">${message}</p>` : ""}</section>${pied}`;
    vue._traces = () => graph(vue.querySelector("#an-courbe"), s, serie(B.parCle[MONDE])); vue._traces();
  }
  function dessineSuivi() {
    const T = B.D.T, mo = serie(B.parCle[MONDE]);
    vue.innerHTML = `${onglets("suivi")}<h1>Suivi</h1>${A.suivis.length ? A.suivis.map((z, i) => { const L = lignes(z.l), dep = z.l.reduce((t, x) => t + x.q * x.px, 0) + z.frais, v = cout(L), d = avant({ T }, z.jour), g = v / dep - 1, gm = mo.at(-1) / mo[d] - 1; return `<section class="carte"><h2>Panier du ${jourLong(z.jour)}</h2><p class="at-gros ${cl(g)}">${euros(v, 2)}</p><p>${pc(g, 1)} avec les frais, pour ${euros(dep, 2)} au départ. L’ETF Monde a fait ${pc(gm, 1)} pendant ce temps.</p><div class="table-defil"><table class="bot-table"><thead><tr><th>Quoi</th><th>Parts</th><th>Vaut</th><th>Gain</th></tr></thead><tbody>${L.map(x => `<tr><td><a href="${lien(x.m)}">${propre(x.m.nom)}</a></td><td>${nb(x.q)}</td><td>${euros(x.q * eur(x.m), 2)}</td><td class="${cl(eur(x.m) / x.px - 1)}">${pc(eur(x.m) / x.px - 1, 1)}</td></tr>`).join("")}</tbody></table></div><button type="button" class="btn at-mini" data-an="jette" data-i="${i}">Arrêter le suivi</button></section>`; }).join("") : `<section class="carte"><p>Rien à suivre pour l’instant. Prépare un panier, puis appuie sur « Suivre ce panier » : tu verras s’il fait mieux que l’ETF Monde, que tu l’aies acheté en vrai ou non.</p><a class="btn" href="#/analyste/panier">Voir mon panier</a></section>`}${pied}`; vue._traces = null;
  }
  function dessine(foyer) { const y = scrollY; vue._traces = null; page === "" ? dessineListe() : page === "panier" ? dessinePanier() : page === "suivi" ? dessineSuivi() : dessineFiche(page); scrollTo(0, y); if (foyer) { const n = vue.querySelector(foyer); if (n) n.focus({ preventScroll: true }); } }
  function ecoute() {
    if (vue._analyste) return; vue._analyste = 1; const actif = e => page !== null && B && e.target.dataset && e.target.dataset.an;
    vue.addEventListener("submit", e => {
      const k = actif(e); if (!k) return; e.preventDefault(); const v = new FormData(e.target); message = "";
      if (k === "somme") { A.somme = borne(v.get("somme")); A.frais = Math.min(100, Math.max(0, +v.get("frais") || 0)); }
      if (k === "ajoute") { const q = Math.min(1e6, Math.max(1, Math.round(+v.get("q") || 1))), x = A.panier.find(x => x.k === page.k); x ? x.q = q : A.panier.push({ k: page.k, q }); message = "C’est dans ton panier."; }
      garde(); dessine();
    });
    vue.addEventListener("change", e => {
      const k = actif(e); if (k === "groupe" || k === "tri") { A[k] = e.target.value; tout = false; } else if (k === "budget") A.budget = e.target.checked; else if (k === "parts") { const x = A.panier[+e.target.dataset.i], q = Math.min(1e6, Math.max(0, Math.round(+e.target.value || 0))); q ? x.q = q : A.panier.splice(+e.target.dataset.i, 1); message = ""; } else return;
      garde(); dessine(k === "parts" ? `[data-an="parts"][data-i="${e.target.dataset.i}"]` : `[data-an="${k}"]`);
    });
    vue.addEventListener("click", e => {
      const b = page !== null && B && e.target.closest("button[data-an]"); if (!b) return; const k = b.dataset.an, i = +b.dataset.i;
      if (k === "tout") { tout = !tout; return dessine('[data-an="tout"]'); }
      if (k === "ote") { A.panier.splice(i, 1); message = ""; } else if (k === "jette") { if (!confirm("Arrêter de suivre ce panier ?")) return; A.suivis.splice(i, 1); }
      else if (k === "suit") { const L = lignes(A.panier); if (A.suivis.length >= 10) message = "Tu suis déjà 10 paniers. Arrêtes-en un d’abord."; else { A.suivis.unshift({ jour: B.D.T.at(-1), frais: L.length * A.frais, l: L.map(x => ({ k: x.k, q: x.q, px: eur(x.m) })) }); message = `Panier suivi. <a href="#/analyste/suivi">Voir le suivi</a>`; } }
      else if (k === "copie") { const t = lignes(A.panier).map(x => `${x.m.nom} (${x.m.sym.split(".")[0]}) : ${x.q} part${x.q > 1 ? "s" : ""}, dernier prix ${prix(x.m)}`).join("\n"); Promise.resolve().then(() => navigator.clipboard.writeText(t)).then(() => { message = "Liste copiée."; }, () => { message = "La copie n’a pas marché, sélectionne la liste à la main."; }).then(() => { if (page === "panier") dessine('[data-an="copie"]'); }); return; } else return;
      garde(); dessine();
    });
    let t; addEventListener("resize", () => { clearTimeout(t); t = setTimeout(() => { if (page !== null && vue._traces) vue._traces(); }, 150); });
  }
  window.JB_ANALYSTE = {
    quitte() { page = null; tour++; },
    async vue(v, o, quoi) {
      vue = v; outils = o; page = null; message = ""; const moi = ++tour; ecoute(); if (!B) vue.innerHTML = `<h1>L’analyste</h1><p class="doux">Je rassemble les chiffres…</p>`;
      try { B = await window.JB_ATELIER.donnees(); if (!B.parCle[MONDE]) throw 0; } catch (e) { B = null; if (moi === tour) vue.innerHTML = `<h1>L’analyste</h1><p>Les chiffres n’ont pas pu être chargés. Vérifie ta connexion, puis recharge la page.</p>`; return; }
      if (moi !== tour) return; page = quoi === "panier" || quoi === "suivi" ? quoi : (quoi && B.M.find(m => m.sym === quoi && m.groupe !== "Cryptos")) || ""; dessine();
    }
  };
})();
