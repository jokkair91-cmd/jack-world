/* Jack Desk : les 11 outils du trader et le Bot Trader qui les enchaîne. Vrais prix, argent fictif, aucun ordre réel.
   Tout est calculé ici à partir des prix de clôture ; la presse, les résultats et les élus viennent du robot du soir (branche « prix »). */
(function () {
  const J = 864e5, F = 0.0025, CLE = "jackbours-atelier-v1", K = window.JB_BOT, { nb, pc, cl, jourLong, propre, toile } = K.k;

  /* ---------- le Bot Trader : règle et moteur (sans page, pour pouvoir le tester) ---------- */
  const REGLE = { jours: 20, gain: 3, max: 40, places: 8, parJour: 3, risque: .01, part: .15, mini: .02, maxi: .12, simu: .3, frais: F };
  const bas = (p, a, b) => { let m = Infinity; for (let i = Math.max(0, a); i <= b; i++) if (p[i] != null && p[i] < m) m = p[i]; return m; };
  const haut = (p, a, b) => { let m = -Infinity; for (let i = Math.max(0, a); i <= b; i++) { if (p[i] == null) return null; if (p[i] > m) m = p[i]; } return m; };
  const moyenne = (p, a, b) => { if (a < 0) return null; let s = 0; for (let i = a; i <= b; i++) { if (p[i] == null) return null; s += p[i]; } return s / (b - a + 1); };
  function hasard(g) { let x = g | 0 || 1; return () => { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; return (x >>> 0) / 4294967296; }; }
  // Gain moyen espéré, en nombre de fois le risque, en rejouant 200 fois les 250 derniers jours mélangés
  function espoir(p, i, r) {
    const al = hasard(i * 7919 + Math.round(p[i] * 100)), R = []; for (let j = Math.max(0, i - 250); j < i; j++) if (p[j] && p[j + 1]) R.push(p[j + 1] / p[j]); if (R.length < 200) return null;
    let e = 0; for (let n = 0; n < 200; n++) { let v = 1; for (let h = 0; h < REGLE.max; h++) { v *= R[al() * R.length | 0]; if (v <= 1 - r || v >= 1 + REGLE.gain * r) break; } e += (v - 1) / r; } return e / 200;
  }
  function trader(D, a, b, cap) {
    const S = Object.keys(D.prix), eur = (s, i) => D.prix[s][i] / (D.devise[s] === "USD" ? D.change[i] : 1), pos = {}, courbe = [], ordres = []; let cash = cap, jour = null;
    const vaut = i => { let v = cash; for (const s in pos) v += pos[s].q * eur(s, i); return v; };
    for (let i = a; i <= b; i++) {
      jour = { vues: 0, cassures: 0, tendance: 0, secours: 0, simu: 0, achats: [], ventes: [], refus: [] };
      for (const s in pos) {
        const x = pos[s], p = D.prix[s][i], pourquoi = p <= x.stop ? "vente de secours" : p >= x.obj ? "objectif atteint" : i - x.i >= REGLE.max ? "40 jours passés" : "";
        if (!pourquoi) continue; const net = x.q * eur(s, i) * (1 - F); cash += net; const o = { i, s, achat: 0, gain: net / x.cout - 1, eur: net - x.cout, pourquoi, px: p }; ordres.push(o); jour.ventes.push(o); delete pos[s];
      }
      const total = vaut(i), L = [];
      for (const s of S) {
        const P = D.prix[s], p = P[i]; if (p == null) continue; jour.vues++; if (pos[s]) continue;
        const h = haut(P, i - REGLE.jours, i - 1); if (h == null || h < 0 || p <= h) continue; jour.cassures++;
        const m = moyenne(P, i - 199, i); if (m == null || p < m) { jour.refus.push([s, "sous sa moyenne de 200 jours"]); continue; } jour.tendance++;
        const st = bas(P, i - REGLE.jours, i - 1), r = 1 - st / p; if (r < REGLE.mini || r > REGLE.maxi) { jour.refus.push([s, r > REGLE.maxi ? "la vente de secours serait trop loin" : "la vente de secours serait trop près"]); continue; } jour.secours++;
        const e = espoir(P, i, r); if (e == null || e <= REGLE.simu) { jour.refus.push([s, "pas assez de gain espéré en rejouant"]); continue; } jour.simu++;
        L.push({ s, p, st, r, e, elan: P[i - 60] ? p / P[i - 60] - 1 : 0 });
      }
      L.sort((x, y) => y.elan - x.elan);
      L.forEach((c, n) => {
        if (n >= REGLE.parJour) return jour.refus.push([c.s, "déjà 3 achats ce jour-là"]); if (Object.keys(pos).length >= REGLE.places) return jour.refus.push([c.s, "plus de place, 8 actions au maximum"]);
        const m = Math.min(total * REGLE.risque / c.r, total * REGLE.part, cash / (1 + F)); if (m < total * .01) return jour.refus.push([c.s, "plus assez d’argent de côté"]);
        cash -= m * (1 + F); pos[c.s] = { q: m / eur(c.s, i), stop: c.st, obj: c.p * (1 + REGLE.gain * c.r), px: c.p, i, cout: m * (1 + F), e: c.e, r: c.r }; const o = { i, s: c.s, achat: 1, px: c.p, eur: m }; ordres.push(o); jour.achats.push(o);
      });
      courbe.push(vaut(i));
    }
    return { courbe, pos, ordres, cash, jour, finis: ordres.filter(o => !o.achat) };
  }
  function resume(c, T, a, b) { let h = 0, chute = 0; for (const v of c) { h = Math.max(h, v); chute = Math.min(chute, v / h - 1); } const an = (T[b] - T[a]) / J / 365.25; return { gain: c.at(-1) / c[0] - 1, an: an > .05 ? (c.at(-1) / c[0]) ** (1 / an) - 1 : 0, chute }; }
  window.JB_TRADER = { trader, resume, espoir, REGLE };

  /* ---------- données et mémoire ---------- */
  const D = {}, lus = {}; let outils = null, tour = 0, M = [], parCle = {}, page = "", vueA = null;
  const VIDE = { cap: 1000, cash: 1000, marche: "scan|MC.PA", facon: "cassure", stop: "bas", gain: 2, risque: 1, pos: [], hist: [], alertes: [], bot: null, groupe: "Tout" };
  let A = { ...VIDE }; try { A = { ...VIDE, ...(JSON.parse(localStorage.getItem(CLE)) || {}) }; } catch (e) { }
  const garde = () => outils.ecrire(CLE, A);
  const lit = n => lus[n] || (lus[n] = (async () => { const f = async (u, o) => { const r = await fetch(u, o); if (!r.ok) throw 0; return r.json(); }; try { return await f(K.k.SOURCE + n + ".json", { signal: AbortSignal.timeout(20000) }); } catch (e) { return f("prix/" + n + ".json"); } })().then(d => D[n] = d).catch(e => { delete lus[n]; throw e; }));
  const fxA = t => { const T = D.T; let i = T.length - 1; while (i > 0 && T[i] > t) i--; return D.scan.change[i]; };
  async function charge() {
    await Promise.all([lit("scan"), ...["crypto", "etf", "matieres"].map(k => K.k.charge(k).catch(() => 0))]);
    const t0 = Date.parse(D.scan.debut); D.T = D.scan.jours.map(j => t0 + j * J); monte();
  }
  function monte() {
    M = []; const s = D.scan, met = (k, sym, nom, groupe, dev, P, T, direct) => { let i = P.length - 1; while (i > 0 && P[i] == null) i--; if (i > 220) M.push({ k: k + "|" + sym, sym, nom, groupe, dev, P, T, i, px: direct || P[i], entier: k !== "crypto" }); };
    for (const c in s.prix) met("scan", c, s.noms[c], s.pays[c] === "France" ? "Actions françaises" : s.pays[c] === "Europe" ? "Actions européennes" : "Actions américaines", s.devise[c] === "USD" ? "$" : "€", s.prix[c], D.T);
    for (const c in s.plus || {}) { const x = s.plus[c]; met("plus", c, x.nom, x.groupe, x.devise === "USD" ? "$" : "€", x.prix, D.T); }
    for (const [id, g] of [["etf", "ETF"], ["matieres", "Or et matières"], ["crypto", "Cryptos"]]) { const x = K.k.X[id], B = K.BOTS[id]; if (x) for (const c in B.noms) met(id, c, id === "etf" ? "ETF " + B.noms[c] : B.noms[c], g, B.devise, x.P[c], x.T, x.direct[c]); }
    parCle = Object.fromEntries(M.map(m => [m.k, m])); if (!parCle[A.marche]) A.marche = M[0].k;
  }
  const eur = (m, v) => m.dev === "$" ? v / D.scan.change.at(-1) : v, frais = m => m * F;
  const prix = (m, v) => (v >= 1000 ? nb(v) : v.toLocaleString("fr-FR", { minimumFractionDigits: v < 10 ? 0 : 2, maximumFractionDigits: v < 10 ? 4 : 2 })) + "\u00a0" + m.dev, euros = (v, d = 0) => nb(v, d) + "\u00a0€", quant = (m, q) => m.entier ? nb(q) : q.toLocaleString("fr-FR", { maximumSignificantDigits: 4 });
  const sur100 = x => (x > 0 && x < .005 ? "moins de 1" : Math.round(x * 100)) + "\u00a0sur\u00a0100";

  /* ---------- les quatre façons d'entrer ---------- */
  function rsi(P, i) { let h = 0, b = 0; for (let j = i - 13; j <= i; j++) { const d = P[j] - P[j - 1]; d > 0 ? h += d : b -= d; } return b ? 100 - 100 / (1 + h / b) : 100; }
  function agite(P, i) { const R = []; for (let j = i - 59; j <= i; j++) if (P[j] && P[j - 1]) R.push(Math.log(P[j] / P[j - 1])); const m = R.reduce((a, b) => a + b, 0) / R.length; return Math.sqrt(R.reduce((a, b) => a + (b - m) ** 2, 0) / R.length); }
  const FACONS = { cassure: ["Nouveau plus haut", "Le prix dépasse son plus haut des 20 derniers jours."], pause: ["Pause dans une hausse", "Ça monte depuis longtemps, et le prix est revenu se poser sur sa moyenne de 50 jours."], retour: ["Retour au-dessus", "Le prix repasse au-dessus de sa moyenne de 20 jours après être passé dessous."], rebond: ["Rebond", "Le prix a beaucoup baissé, et il commence à remonter."] };
  function facons(m) {
    if (m._f && m._f.px === m.px) return m._f; const { P, i, px } = m, m20 = moyenne(P, i - 19, i), m50 = moyenne(P, i - 49, i), m200 = moyenne(P, i - 199, i), large = Math.min(.06, Math.max(.02, 1.5 * agite(P, i)));
    const h20 = haut(P, i - 20, i - 1), h3 = haut(P, i - 3, i - 1); let sousMoy = false, tresBas = false; for (let j = i - 5; j < i; j++) { const q = moyenne(P, j - 19, j); if (q && P[j] < q) sousMoy = true; if (rsi(P, j) < 32) tresBas = true; }
    const f = (niveau, prepare, manque) => { const e = niveau ? px / niveau - 1 : -1, etat = !prepare || e < 0 ? "attends" : e <= large ? "maintenant" : "tard"; return { niveau, etat, ecart: e, manque: prepare ? "" : manque, limite: niveau * (1 + large) }; };
    return m._f = { px, m20, m50, m200, rsi: rsi(P, i), elan: px / P[i - 60] - 1, mois: px / P[i - 21] - 1, agite: agite(P, i),
      cassure: f(h20, true), pause: f(m50, m50 > m200 && px > m200, "Il faudrait d’abord une hausse installée : sa moyenne de 50 jours au-dessus de celle de 200 jours."), retour: f(m20, sousMoy, "Le prix n’est pas passé sous sa moyenne de 20 jours cette semaine, donc il n’y a pas de retour."), rebond: f(h3, tresBas, "Le prix n’a pas assez baissé ces derniers jours pour parler de rebond.") };
  }

  /* ---------- le plan : entrée, sortie, budget, risque ---------- */
  function plan(m) {
    const px = m.px, b20 = Math.min(bas(m.P, m.i - 19, m.i), px), stop = A.stop === "bas" ? (b20 < px * .995 ? b20 : px * .95) : px * (1 - A.stop / 100), r = 1 - stop / px, obj = px * (1 + A.gain * r);
    const total = valeur(), perteMax = total * A.risque / 100, e = eur(m, px); let q = Math.min(perteMax / (e * r), total * .2 / (e * (1 + F)), Math.max(0, A.cash) / (e * (1 + F))); q = m.entier ? Math.floor(q + 1e-9) : q;
    const cout = q * e; return { m, px, stop, r, obj, q, cout, frais: frais(cout), perte: cout * r, gain: cout * A.gain * r, perteMax, total, e, f: facons(m)[A.facon] };
  }
  const valeur = () => A.cash + A.pos.reduce((s, p) => s + (parCle[p.k] ? p.q * eur(parCle[p.k], parCle[p.k].px) : p.cout), 0);
  function regles(p) {
    const ouverts = A.pos.reduce((s, x) => { const m = parCle[x.k]; return s + (m ? Math.max(0, x.q * eur(m, m.px - x.stop)) : 0); }, 0), pertes = A.hist.slice(-3), stopOk = p.stop > 0 && p.stop < p.px;
    return [
      ["Une vente de secours est prévue", stopOk, `à ${prix(p.m, p.stop)}, soit ${pc(-p.r, 1)}`, "Il n’y a pas de vente de secours"],
      ["C’est le bon moment pour entrer", p.f.etat === "maintenant", p.f.etat === "tard" ? "trop tard, le prix est déjà loin" : p.f.etat === "attends" ? "pas encore, voir l’outil 3" : FACONS[A.facon][0].toLowerCase(), p.f.etat === "tard" ? "C’est trop tard pour entrer" : "Ce n’est pas encore le moment d’entrer"],
      ["Au moins une part entre dans ton budget", p.q > 0, p.q > 0 ? `${quant(p.m, p.q)} pour ${euros(p.cout, 2)}` : `une part coûte ${euros(p.e, 2)}`, "Une part coûte trop cher pour ton budget"],
      ["La perte prévue reste sous 2 % du capital", p.perte <= p.total * .02 + .01, `${euros(p.perte, 2)} sur ${euros(p.total)}`, "La perte prévue est trop grosse"],
      ["Pas plus de 20 % du capital au même endroit", p.cout <= p.total * .2 + .01, pc(p.cout / p.total).replace("+", ""), "Trop d’argent au même endroit"],
      ["Tu ne l’as pas déjà", !A.pos.some(x => x.k === p.m.k), A.pos.some(x => x.k === p.m.k) ? "déjà acheté" : "rien en cours dessus", "Tu l’as déjà"],
      ["Toutes les pertes possibles réunies restent sous 6 %", ouverts + p.perte <= p.total * .06 + .01, `${euros(ouverts + p.perte, 2)} au total`, "Tu risques déjà trop avec tes autres achats"],
      ["Pas trois pertes de suite", !(pertes.length === 3 && pertes.every(h => h.eur < 0) && Date.now() - pertes[2].fin < 3 * J), "sur tes trois dernières ventes", "Trois pertes de suite, pause de trois jours"]];
  }
  // Les ventes de secours et les objectifs se vérifient à chaque clôture, même si l'appli est restée fermée
  function suis() {
    let change = false;
    for (const p of [...A.pos]) { const m = parCle[p.k]; if (!m) continue; for (let i = 0; i <= m.i; i++) { if (m.T[i] <= p.t || m.P[i] == null) continue; const c = m.P[i]; if (c <= p.stop || c >= p.obj) { vend(p, m, c, m.T[i], c <= p.stop ? "vente de secours" : "objectif atteint"); change = true; break; } } }
    for (const a of A.alertes) { const m = parCle[a.k]; if (!m || a.ok) continue; let t = 0; for (let i = 0; i <= m.i && !t; i++) if (m.T[i] > a.t && m.P[i] != null && (a.sens > 0 ? m.P[i] >= a.prix : m.P[i] <= a.prix)) t = m.T[i]; if (!t && (a.sens > 0 ? m.px >= a.prix : m.px <= a.prix)) t = Date.now(); if (t) { a.ok = t; change = true; } }
    if (change) garde();
  }
  function vend(p, m, c, t, pourquoi) { const brut = p.q * c / (m.dev === "$" ? fxA(t) : 1), net = brut - frais(brut); A.cash += net; A.pos = A.pos.filter(x => x !== p); A.hist.push({ k: p.k, nom: p.nom, debut: p.t, fin: t, q: p.q, eur: net - p.cout, part: net / p.cout - 1, pourquoi }); }

  /* ---------- rejouer 10 000 fois ---------- */
  function rejoue(p, plat) {
    const { P, i } = p.m, R = []; for (let j = Math.max(1, i - 250); j <= i; j++) if (P[j] && P[j - 1]) R.push(Math.log(P[j] / P[j - 1])); if (plat) { const m = R.reduce((a, b) => a + b, 0) / R.length; for (let j = 0; j < R.length; j++) R[j] -= m; }
    const al = hasard(i * 31 + Math.round(p.px * 100) + (plat ? 7 : 3)), N = 10000, lo = Math.log(1 - p.r), hi = Math.log(1 + A.gain * p.r); let g = 0, s = 0, e = 0;
    for (let n = 0; n < N; n++) { let v = 0; for (let h = 0; h < 40; h++) { v += R[al() * R.length | 0]; if (v <= lo) { s++; break; } if (v >= hi) { g++; break; } } e += Math.exp(v) - 1; } return { obj: g / N, stop: s / N, rien: 1 - (g + s) / N, moy: e / N - 2 * F };
  }
  function histoire(p) { // la même règle, sur le vrai passé de ce marché
    const { P, i } = p.m, O = []; let d = -1, st, ob;
    for (let j = 221; j <= i; j++) { if (P[j] == null) continue; if (d >= 0) { if (P[j] <= st || P[j] >= ob || j - d >= 40) { O.push(P[j] / P[d] - 1 - 2 * F); d = -1; } continue; }
      const f = facons({ P, i: j, px: P[j] })[A.facon]; if (f.etat !== "maintenant") continue; const b = bas(P, j - 19, j), r = A.stop === "bas" ? Math.max(.005, 1 - b / P[j]) : A.stop / 100; d = j; st = P[j] * (1 - r); ob = P[j] * (1 + A.gain * r); }
    return { n: O.length, bons: O.filter(x => x > 0).length, moy: O.length ? O.reduce((a, b) => a + b, 0) / O.length : 0, depuis: p.m.T[221] };
  }

  /* ---------- morceaux de page ---------- */
  const T11 = [["chercheur", "Le chercheur", "Il fouille tous les marchés et sort ceux où il se passe quelque chose."], ["presse", "La presse", "Ce que disent les journaux français sur ton marché."], ["entrer", "Quand entrer", "Attendre, y aller, ou laisser tomber parce que c’est trop tard."], ["sortir", "Quand sortir", "Où couper si ça baisse, où prendre le gain si ça monte."], ["rejouer", "Rejouer 10 000 fois", "Tes chances d’atteindre l’objectif avant la vente de secours."], ["budget", "Combien mettre", "Le nombre de parts pour ne pas perdre plus que prévu."], ["risque", "Le gardien", "Il vérifie 8 règles, puis il valide ou il bloque."], ["ordre", "Acheter et suivre", "Tu achètes avec de l’argent fictif, l’appli surveille et vend."], ["alertes", "Les alertes", "Un prix à surveiller ? L’appli te le dit quand il est touché."], ["resultats", "Les résultats", "L’entreprise vend-elle plus ? Gagne-t-elle plus ?"], ["elus", "Les élus américains", "Ce que les députés américains achètent et vendent en bourse."]];
  const onglets = K.k.onglets, lien = s => "#/outils/" + s;
  const segm = (nom, champ, L) => `<div class="segm" role="group" aria-label="${nom}">${L.map(([v, t]) => `<button type="button" data-regle="${champ}" data-v="${v}" class="${String(A[champ]) === String(v) ? "on" : ""}" aria-pressed="${String(A[champ]) === String(v)}">${t}</button>`).join("")}</div>`;
  function choixMarche(filtre) {
    const G = {}; for (const m of M) if (!filtre || filtre(m)) (G[m.groupe] = G[m.groupe] || []).push(m); const m = parCle[A.marche];
    return `<div class="at-marche"><label class="champ">Ton marché<select data-marche>${Object.entries(G).map(([g, L]) => `<optgroup label="${g}">${L.sort((a, b) => a.nom.localeCompare(b.nom, "fr")).map(x => `<option value="${x.k}" ${x.k === A.marche ? "selected" : ""}>${propre(x.nom)}</option>`).join("")}</optgroup>`).join("")}</select></label><span class="at-prix"><b>${prix(m, m.px)}</b><small><span class="${cl(facons(m).mois)}">${pc(facons(m).mois, 1)}</span> en un mois</small></span></div>`;
  }
  const verdict = (cls, t, d) => `<div class="at-verdict ${cls}"><b>${t}</b><p>${d}</p></div>`;
  const ligne = (a, b, c = "") => `<tr><td>${a}</td><td class="${c}">${b}</td></tr>`, table = (h, L) => `<div class="table-defil"><table class="bot-table">${h ? `<thead><tr>${h.map(x => `<th>${x}</th>`).join("")}</tr></thead>` : ""}<tbody>${L.join("")}</tbody></table></div>`;
  function graph(cv, p, avecPlan) {
    const c = toile(cv); if (!c) return; const { g, w, h, k } = c, m = p.m, a = m.i - 119, s = m.P.slice(a, m.i + 1).concat([m.px]), R = 86, v = s.concat(avecPlan ? [p.stop, p.obj] : [p.f.niveau]).filter(Boolean), mx = Math.max(...v), mn = Math.min(...v), N = s.length, XX = i => i / (N - 1) * (w - R), Y = x => 10 + (mx - x) / (mx - mn || 1) * (h - 38);
    const trait = (y, coul, t) => { g.strokeStyle = g.fillStyle = k(coul); g.lineWidth = 1.6; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(0, Y(y)); g.lineTo(w - R, Y(y)); g.stroke(); g.setLineDash([]); g.fillText(t, w - R + 6, Y(y)); };
    if (avecPlan) { g.fillStyle = k("--vert-fond"); g.fillRect(0, Y(p.obj), w - R, Y(p.px) - Y(p.obj)); g.fillStyle = k("--rouge-fond"); g.fillRect(0, Y(p.px), w - R, Y(p.stop) - Y(p.px)); trait(p.obj, "--vert", prix(m, p.obj)); trait(p.stop, "--rouge", prix(m, p.stop)); } else trait(p.f.niveau, "--jaune", prix(m, p.f.niveau));
    c.trace(s, k("--texte"), 2.2, [], XX, Y); g.fillStyle = k("--doux"); g.fillText(jourLong(m.T[a]), 0, h - 9); g.textAlign = "right"; g.fillText("aujourd’hui", w - R, h - 9);
  }
  function deuxCourbes(cv, L, T, a) {
    const c = toile(cv); if (!c) return; const { g, w, h, k } = c, v = L.flatMap(l => l[0]), R = 74, hi = Math.max(...v) * 1.02, lo = Math.min(...v) * .98, N = L[0][0].length, XX = i => i / Math.max(1, N - 1) * (w - R), Y = x => 8 + (hi - x) / (hi - lo) * (h - 36);
    g.fillStyle = k("--doux"); g.strokeStyle = k("--bord"); for (const [n, y] of [hi / 1.02, L[0][0][0], lo / .98].entries()) { if (n === 2 && Math.abs(Y(y) - Y(L[0][0][0])) < 16 || n === 1 && Math.abs(Y(y) - Y(hi / 1.02)) < 16) continue; g.beginPath(); g.moveTo(0, Y(y)); g.lineTo(w - R, Y(y)); g.stroke(); g.fillText(euros(y), w - R + 6, Y(y)); }
    for (const [s, coul, l, d] of L) c.trace(s, k(coul), l, d, XX, Y); g.fillStyle = k("--doux"); g.fillText(jourLong(T[a]), 0, h - 9); g.textAlign = "right"; g.fillText(jourLong(T[a + N - 1]), w - R, h - 9);
  }

  /* ---------- les 11 pages ---------- */
  const PAGES = {
    chercheur() {
      const G = ["Tout", ...new Set(M.map(m => m.groupe))], L = []; for (const m of M) { if (A.groupe !== "Tout" && m.groupe !== A.groupe) continue; const f = facons(m); for (const id in FACONS) if (f[id].etat === "maintenant") L.push({ m, id, f }); } L.sort((a, b) => b.f.elan - a.f.elan);
      return `<label class="champ at-court">Où chercher<select data-groupe>${G.map(g => `<option ${g === A.groupe ? "selected" : ""}>${g}</option>`).join("")}</select></label>
        ${Object.entries(FACONS).map(([id, [t, d]]) => { const l = L.filter(x => x.id === id), tout = ouvert.has(id); return `<section class="carte"><h2>${t} <span class="at-compte">${l.length}</span></h2><p class="doux">${d}</p>${l.length ? `<ul class="at-liste">${l.slice(0, tout ? 200 : 6).map(({ m, f }) => `<li><button type="button" data-prends="${m.k}" data-facon="${id}"><b>${propre(m.nom)}</b><span>${prix(m, m.px)}</span><small>${m.groupe}</small><small class="${cl(f.elan)}">${pc(f.elan)} en 3 mois</small></button></li>`).join("")}</ul>${l.length > 6 ? `<button type="button" class="btn" data-ouvre="${id}">${tout ? "Réduire" : `Voir les ${l.length}`}</button>` : ""}` : `<p>Rien aujourd’hui.</p>`}</section>`; }).join("")}
        <p class="doux petit">Clique sur un marché pour le préparer. Une liste n’est pas un conseil : elle montre où regarder, pas quoi acheter. Prix de clôture, sauf les cryptos qui sont en direct.</p>`;
    },
    presse() {
      const m = parCle[A.marche], L = ((D.infos && D.infos.infos[m.sym]) || []).filter(a => /^https:\/\/news\.google\.com\//.test(a.l));
      return `${choixMarche()}<section class="carte"><h2>${propre(m.nom)} dans les journaux</h2>${L.length ? `<ul class="bot-presse">${L.map(a => `<li><a href="${propre(a.l)}" target="_blank" rel="noopener noreferrer">${propre(a.t)}</a><small>${propre(a.s)}, ${jourLong(a.d * 1000)}</small></li>`).join("")}</ul>` : `<p>Aucun article trouvé dans les journaux français ces 14 derniers jours.</p>`}
        <a class="btn" href="https://news.google.com/search?hl=fr&gl=FR&ceid=FR:fr&q=${encodeURIComponent(m.nom.replace(/\s*\(.*\)/, "") + " bourse")}" target="_blank" rel="noopener noreferrer">Chercher plus d’articles</a></section>
        <section class="carte"><h2>Ce que le prix en dit</h2><p>${pc(m.px / m.P[m.i - 5] - 1, 1)} en une semaine, ${pc(facons(m).mois, 1)} en un mois, ${pc(facons(m).elan, 1)} en trois mois. ${facons(m).agite > .025 ? "C’est un marché très nerveux." : facons(m).agite < .012 ? "C’est un marché plutôt calme." : "C’est un marché normalement agité."}</p><p class="doux petit">Quand une nouvelle est dans le journal, elle est souvent déjà dans le prix.</p></section>`;
    },
    entrer() {
      const m = parCle[A.marche], p = plan(m), f = p.f;
      return `${choixMarche()}<section class="carte"><h2>${FACONS[A.facon][0]}</h2><div class="bot-choix">${segm("Façon d’entrer", "facon", Object.entries(FACONS).map(([k, v]) => [k, v[0]]))}</div><p class="doux">${FACONS[A.facon][1]}</p>
        ${f.etat === "maintenant" ? verdict("ok", "C’est le moment", `Le prix vient de passer ${prix(m, f.niveau)}. L’entrée reste bonne jusqu’à ${prix(m, f.limite)}.`) : f.etat === "tard" ? verdict("ko", "Trop tard", `Le prix est ${pc(f.ecart, 1).slice(1)} au-dessus du bon niveau, ${prix(m, f.niveau)}. Au-delà de ${prix(m, f.limite)}, tu paies trop cher et la vente de secours est trop loin.`) : verdict("", "Attends", f.manque || `Il faut que le prix dépasse ${prix(m, f.niveau)}. Il lui manque ${pc(m.px && f.niveau / m.px - 1, 1).slice(1)}.`)}
        <canvas class="bot-courbe" data-graph="entree" role="img" aria-label="Prix sur 120 jours et niveau d’entrée"></canvas><p class="bot-leg"><span><i class="px"></i>prix</span><span><i class="mo"></i>niveau à passer</span></p>
        ${f.etat === "attends" && !f.manque ? `<button type="button" class="btn" data-alerte="${f.niveau}">Me prévenir à ${prix(m, f.niveau)}</button>` : ""}</section>`;
    },
    sortir() {
      const m = parCle[A.marche], p = plan(m);
      return `${choixMarche()}<section class="carte"><h2>Tes deux prix de sortie</h2><h3>Vente de secours, si ça baisse</h3><div class="bot-choix">${segm("Vente de secours", "stop", [["bas", "Plus bas de 20 jours"], [5, "−5 %"], [8, "−8 %"]])}</div><h3>Objectif, si ça monte</h3><div class="bot-choix">${segm("Objectif", "gain", [[1.5, "1,5 fois le risque"], [2, "2 fois"], [3, "3 fois"]])}</div>
        <canvas class="bot-courbe" data-graph="plan" role="img" aria-label="Prix, objectif et vente de secours"></canvas>
        ${table(["", "Prix", "Écart"], [`<tr><td>Objectif</td><td>${prix(m, p.obj)}</td><td class="hausse">${pc(A.gain * p.r, 1)}</td></tr>`, `<tr><td>Prix actuel</td><td>${prix(m, p.px)}</td><td></td></tr>`, `<tr><td>Vente de secours</td><td>${prix(m, p.stop)}</td><td class="baisse">${pc(-p.r, 1)}</td></tr>`])}
        <p class="bot-note">Avec ces réglages, il faut gagner au moins ${Math.ceil(100 / (1 + A.gain))} fois sur 100 pour ne pas perdre d’argent, avant les frais.</p><p class="doux petit">Si le prix chute d’un coup pendant la nuit, la vente se fait plus bas que prévu.</p></section>`;
    },
    rejouer() {
      const p = plan(parCle[A.marche]), a = rejoue(p, false), b = rejoue(p, true), h = histoire(p), barre = (t, x) => `<div class="at-barre"><b>${t}</b><div class="at-jauge" role="img" aria-label="Objectif ${sur100(x.obj)}, vente de secours ${sur100(x.stop)}"><i class="v" style="width:${x.obj * 100}%"></i><i class="n" style="width:${x.rien * 100}%"></i><i class="r" style="width:${x.stop * 100}%"></i></div><small><span class="hausse">Objectif : ${sur100(x.obj)}</span><span>Ni l’un ni l’autre : ${sur100(x.rien)}</span><span class="baisse">Secours : ${sur100(x.stop)}</span></small><p>En moyenne : <b class="${cl(x.moy)}">${pc(x.moy, 1)}</b> par essai, frais compris.</p></div>`;
      return `${choixMarche()}<section class="carte"><h2>10 000 suites possibles sur 40 jours</h2><p>L’appli mélange les vrais mouvements des 250 derniers jours et regarde ce qui arrive en premier.</p>${barre("Si ça continue comme cette année", a)}${barre("Si le marché ne monte plus et ne baisse pas", b)}
        <p class="bot-note">${a.moy > 0 && b.moy < 0 ? "Le gain vient surtout de la hausse de l’année passée. Si elle s’arrête, il disparaît." : a.moy <= 0 ? "Même en continuant comme cette année, ce plan ne gagne rien en moyenne." : "Le plan reste positif même sans la hausse de l’année. C’est rare, regarde aussi le vrai passé dessous."}</p></section>
        <section class="carte"><h2>Et dans le vrai passé ?</h2>${h.n ? `<p>Depuis ${jourLong(h.depuis)}, ce plan aurait acheté ${propre(p.m.nom)} ${h.n} fois : ${h.bons} en gain, ${h.n - h.bons} en perte, soit <b class="${cl(h.moy)}">${pc(h.moy, 1)}</b> en moyenne à chaque fois, frais compris.</p>${h.n < 20 ? `<p class="doux petit">Avec ${h.n} essais seulement, la chance compte beaucoup.</p>` : ""}` : `<p>Ce plan n’aurait jamais acheté ici, on ne peut rien en dire.</p>`}</section>`;
    },
    budget() {
      const m = parCle[A.marche], p = plan(m), limite = p.q * p.e >= p.total * .19 ? "la limite de 20 % du capital au même endroit" : "";
      return `${choixMarche()}<section class="carte"><h2>Ton budget</h2><form data-form="capital" class="bot-form"><label class="champ">Capital fictif en euros<input name="cap" type="number" min="50" max="10000000" step="1" inputmode="numeric" value="${A.cap}"></label><button class="btn">Changer</button></form><p class="doux petit">Changer le capital remet à zéro tes achats fictifs de l’outil 8.</p>
        <h3>Perte acceptée si ça tourne mal</h3><div class="bot-choix">${segm("Perte acceptée", "risque", [[.5, "0,5 %"], [1, "1 %"], [2, "2 %"]])}</div>
        ${p.q > 0 ? `<p class="at-gros">${quant(m, p.q)} ${m.entier ? (p.q > 1 ? "parts" : "part") : propre(m.nom)}</p>` : verdict("ko", "Ton budget est trop petit", `Une part coûte ${euros(p.e, 2)}. Avec ${euros(p.total)}, la règle permet ${euros(Math.min(p.perteMax / p.r, p.total * .2, A.cash), 2)} au maximum ici. Cherche un marché avec des parts moins chères, ou une crypto, qui s’achète par petits bouts.`)}
        ${table(null, [ligne("Capital aujourd’hui", euros(p.total, 2)), ligne("Perte maximum acceptée", euros(p.perteMax, 2)), ligne("Ça coûte", euros(p.cout, 2)), ligne("Frais", euros(p.frais, 2)), ligne("Si la vente de secours se déclenche", p.q > 0 ? "−" + euros(p.perte, 2) : "–", "baisse"), ligne("Si l’objectif est atteint", p.q > 0 ? "+" + euros(p.gain, 2) : "–", "hausse")])}${limite ? `<p class="bot-note">Le nombre est bloqué par ${limite}.</p>` : ""}</section>`;
    },
    risque() {
      const p = plan(parCle[A.marche]), R = regles(p), non = R.filter(r => !r[1]);
      return `${choixMarche()}<section class="carte"><h2>Le verdict</h2>${non.length ? verdict("ko", "Bloqué", `${non.length} ${non.length > 1 ? "règles ne passent" : "règle ne passe"} pas.`) : verdict("ok", "Validé", "Les 8 règles passent. Tu peux acheter à l’outil 8, toujours avec de l’argent fictif.")}
        <ul class="bot-cond">${R.map(([t, ok, d]) => `<li class="${ok ? "oui" : ""}"><i></i><span><b>${t}</b><small>${ok ? "Oui" : "Non"}, ${d}</small></span></li>`).join("")}</ul></section>`;
    },
    ordre() {
      const m = parCle[A.marche], p = plan(m), non = regles(p).filter(r => !r[1]), total = valeur();
      return `<section class="carte"><h2>Ton portefeuille fictif</h2><p class="at-gros ${cl(total - A.cap)}">${euros(total, 2)}</p><p class="doux">${pc(total / A.cap - 1, 1)} depuis le début, dont ${euros(A.cash, 2)} de côté.</p>
        ${A.pos.length ? table(["Quoi", "Vaut", "Gain", "Secours", "Objectif", ""], A.pos.map((x, n) => { const q = parCle[x.k]; if (!q) return ""; const v = x.q * eur(q, q.px); return `<tr><td>${propre(x.nom)}<small>${quant(q, x.q)}, acheté le ${jourLong(x.t)}</small></td><td>${euros(v, 2)}</td><td class="${cl(v - x.cout)}">${pc(v / x.cout - 1, 1)}</td><td>${prix(q, x.stop)}</td><td>${prix(q, x.obj)}</td><td><button type="button" class="btn at-mini" data-vends="${n}">Vendre</button></td></tr>`; })) : `<p>Tu n’as rien en ce moment.</p>`}</section>
        ${choixMarche()}<section class="carte"><h2>Acheter ${propre(m.nom)}</h2>${table(null, [ligne("Quantité", p.q > 0 ? quant(m, p.q) : "0"), ligne("Prix", prix(m, p.px)), ligne("Total avec les frais", euros(p.cout + p.frais, 2)), ligne("Vente de secours", prix(m, p.stop)), ligne("Objectif", prix(m, p.obj))])}
        ${non.length ? verdict("ko", "Le gardien bloque", `${non.map(r => r[3]).join(". ")}.`) + `<a class="btn" href="${lien("risque")}">Voir pourquoi</a>` : `<button type="button" class="btn principal" data-achete>Acheter avec de l’argent fictif</button>`}
        <p class="doux petit">L’appli vérifie la vente de secours et l’objectif sur chaque clôture, même les jours où tu ne l’ouvres pas.</p></section>
        ${A.hist.length ? `<section class="carte"><h2>Opérations terminées</h2>${table(["Quoi", "Pourquoi", "Résultat"], [...A.hist].reverse().slice(0, 30).map(h => `<tr><td>${propre(h.nom)}<small>${jourLong(h.debut)} au ${jourLong(h.fin)}</small></td><td>${h.pourquoi}</td><td class="${cl(h.eur)}">${h.eur > 0 ? "+" : "−"}${euros(Math.abs(h.eur), 2)}<small>${pc(h.part, 1)}</small></td></tr>`))}</section>` : ""}`;
    },
    alertes() {
      const m = parCle[A.marche];
      return `${choixMarche()}<section class="carte"><h2>Créer une alerte</h2><form data-form="alerte" class="bot-form"><label class="champ">Prix de ${propre(m.nom)}, en ${m.dev === "€" ? "euros" : "dollars"}<input name="prix" type="number" min="0" step="any" inputmode="decimal" value="${+(facons(m).cassure.niveau * (m.px > facons(m).cassure.niveau ? 1.05 : 1)).toPrecision(5)}"></label><button class="btn principal">Créer l’alerte</button></form><p class="doux petit">L’appli vérifie quand tu l’ouvres, elle n’envoie pas de notification sur ton téléphone.</p></section>
        <section class="carte"><h2>Tes alertes</h2>${A.alertes.length ? `<ul class="at-alertes">${A.alertes.map((a, n) => { const q = parCle[a.k]; return q ? `<li class="${a.ok ? "ok" : ""}"><span><b>${propre(q.nom)}</b><small>${a.sens > 0 ? "au-dessus de" : "en dessous de"} ${prix(q, a.prix)}. ${a.ok ? `Touchée le ${jourLong(a.ok)}` : `Encore ${pc(Math.abs(a.prix / q.px - 1), 1).replace("+", "")} de chemin`}</small></span><button type="button" class="btn at-mini" data-enleve="${n}">Enlever</button></li>` : ""; }).join("")}</ul>` : `<p>Aucune pour le moment.</p>`}</section>
        ${A.pos.length ? `<section class="carte"><h2>Tes achats, surveillés tout seuls</h2>${table(["Quoi", "Avant le secours", "Avant l’objectif"], A.pos.map(x => { const q = parCle[x.k]; return q ? `<tr><td>${propre(x.nom)}</td><td>${pc(x.stop / q.px - 1, 1)}</td><td>${pc(x.obj / q.px - 1, 1)}</td></tr>` : ""; }))}</section>` : ""}`;
    },
    resultats() {
      if (!A.marche.startsWith("scan|")) A.marche = "scan|MC.PA"; const m = parCle[A.marche], r = D.resultats && D.resultats.resultats[m.sym]; if (!D.resultats) return `${choixMarche()}<p>Les résultats n’ont pas pu être chargés.</p>`;
      const c = r ? compare(r) : null, dev = r && r.devise === "USD" ? "$" : r && r.devise === "EUR" ? "€" : r ? propre(r.devise || "") : "", gros = v => v == null ? "–" : (Math.abs(v) >= 1e9 ? nb(v / 1e9, 1) + " Md" : nb(v / 1e6) + " M") + "\u00a0" + dev, tab = (L, f) => table(["", "Ventes", "Bénéfice"], [...L].reverse().map(x => `<tr><td>${f(x)}</td><td>${gros(x.ventes)}</td><td class="${x.benef < 0 ? "baisse" : ""}">${gros(x.benef)}</td></tr>`));
      return `${choixMarche(x => x.k.startsWith("scan|"))}<section class="carte"><h2>Le bilan de ${propre(m.nom)}</h2>${c ? verdict(c.cls, c.titre, c.texte) : `<p>Pas assez de chiffres pour comparer.</p>`}</section>
        ${r && r.tri.length ? `<section class="carte"><h2>Par trimestre</h2>${tab(r.tri.slice(-6), x => "Fini le " + jourLong(Date.parse(x.d)))}</section>` : ""}${r && r.an.length ? `<section class="carte"><h2>Par année</h2>${tab(r.an.slice(-5), x => "Fini le " + jourLong(Date.parse(x.d)))}</section>` : ""}
        <p class="doux petit">Md veut dire milliards, M millions. Une entreprise publie ses chiffres quelques semaines après la fin de la période. De bons résultats ne font pas toujours monter le prix : tout dépend de ce que les gens attendaient. Beaucoup d’entreprises européennes ne donnent leurs chiffres complets qu’une fois par an.</p>`;
    },
    elus() {
      if (!D.elus) return `<p>Les déclarations n’ont pas pu être chargées.</p>`; const O = [...D.elus.operations].sort((a, b) => (b.date || "").localeCompare(a.date || "")), noms = [...new Set(O.map(o => o.elu))].sort((a, b) => a.localeCompare(b, "fr")), L = O.filter(o => !elu || o.elu === elu), n = ouvert.has("elus") ? L.length : 20;
      const par = {}; for (const o of O) if (o.sym && o.sens === "achat" && frais90(o)) (par[o.sym] = par[o.sym] || new Set()).add(o.elu); const top = Object.entries(par).filter(x => x[1].size > 1).sort((a, b) => b[1].size - a[1].size).slice(0, 6), somme = v => v >= 1e6 ? nb(v / 1e6, v % 1e6 > 1e5 ? 1 : 0) + " M" : nb(v);
      const nomDe = o => o.sym && D.scan.noms[o.sym] || o.actif.replace(/\s*-?\s*(Class [A-C]\s*)?(Common Stock|Ordinary Shares).*$/i, "").slice(0, 60);
      return `${top.length ? `<section class="carte"><h2>Achetées par plusieurs élus ces 4 derniers mois</h2><ul class="at-liste">${top.map(([s, e]) => { const k = "scan|" + s, d = `<b>${propre(nomDe(O.find(o => o.sym === s)))}</b><span>${e.size} élus</span>`; return `<li>${parCle[k] ? `<button type="button" data-prends="${k}" data-facon="${A.facon}">${d}</button>` : `<div>${d}</div>`}</li>`; }).join("")}</ul></section>` : ""}
        <section class="carte"><h2>Les dernières opérations</h2><label class="champ at-court">Élu<select data-elu><option value="">Tous</option>${noms.map(x => `<option ${x === elu ? "selected" : ""}>${propre(x)}</option>`).join("")}</select></label>
        <ul class="at-elus">${L.slice(0, n).map(o => `<li><span><b class="${o.sens === "achat" ? "hausse" : o.sens === "vente" ? "baisse" : ""}">${propre(o.sens.charAt(0).toUpperCase() + o.sens.slice(1))}</b> ${propre(nomDe(o))}${o.genre === "OP" ? " (option)" : ""}<small>${o.date ? `le ${jourLong(Date.parse(o.date))}, ` : ""}déclaré le ${jourLong(Date.parse(o.depot))}</small></span><span>${propre(o.elu)}<small>${o.de ? `${somme(o.de)}${o.a ? " à " + somme(o.a) : " et plus"}\u00a0$` : ""} ${/^https:\/\/disclosures-clerk\.house\.gov\//.test(o.u) ? `<a href="${propre(o.u)}" target="_blank" rel="noopener noreferrer">Document</a>` : ""}</small></span></li>`).join("")}</ul>
        ${L.length > 20 ? `<button type="button" class="btn" data-ouvre="elus">${ouvert.has("elus") ? "Réduire" : `Voir les ${L.length}`}</button>` : ""}</section>
        <p class="doux petit">Chambre des représentants seulement, pas le Sénat. Les élus ont jusqu’à 45 jours pour déclarer : quand tu lis ça, le prix a déjà bougé. Certains déclarent même avec des années de retard. Pour une grosse déclaration, seules ses 12 plus grandes opérations sont gardées. Les documents sont lus par un robot, le lien permet de vérifier.</p>`;
    }
  };
  const frais90 = o => o.date && Date.now() - Date.parse(o.date) < 120 * J; // certains élus déclarent avec des années de retard
  let elu = ""; const ouvert = new Set();
  function compare(r) {
    const L = r.tri, z = L.at(-1); let a, b, quoi; if (z) { b = z; a = L.find(x => Math.abs(Date.parse(z.d) - Date.parse(x.d) - 365 * J) < 25 * J); quoi = "le dernier trimestre, comparé au même un an avant"; } if (!a) { b = r.an.at(-1); a = r.an.at(-2); quoi = "la dernière année, comparée à celle d’avant"; } if (!a || !b || a.benef == null || b.benef == null) return null;
    const v = a.ventes && b.ventes ? b.ventes / a.ventes - 1 : null, g = a.benef > 0 && b.benef > 0 ? b.benef / a.benef - 1 : null, mieux = b.benef > a.benef, ventes = v == null ? "" : `Ventes ${pc(v, 1)}. `, ben = g != null ? `Bénéfice ${pc(g, 1)}. ` : b.benef < 0 ? "Elle perd de l’argent. " : "Elle regagne de l’argent. ";
    const cls = mieux && (v == null || v > 0) && b.benef > 0 ? "ok" : !mieux && (v == null || v < 0) ? "ko" : ""; return { cls, mieux, titre: cls === "ok" ? "Ça progresse" : cls === "ko" ? "Ça recule" : "C’est mitigé", texte: ventes + ben + "C’est " + quoi + "." };
  }

  /* ---------- pages d'ensemble ---------- */
  function carteOutils() { return `<ol class="at-outils">${T11.map(([s, t, d], n) => `<li><a href="${lien(s)}"><i>${n + 1}</i><span><b>${t}</b><small>${d}</small></span></a></li>`).join("")}</ol>`; }
  function dessineTous(vue) {
    vue.innerHTML = `${onglets("outils")}<h1>Les 11 outils</h1>${outils.jack("Suis-les dans l’ordre : tu trouves un marché, tu prépares ton plan, le gardien vérifie, et tu achètes avec de l’argent fictif.", "", "explique")}${carteOutils()}<p><a class="btn principal" href="${lien("chercheur")}">Commencer par le chercheur</a> <a class="btn" href="#/trader">Voir le bot les faire tout seul</a></p>`;
  }
  function dessineOutil(vue, s) {
    const n = T11.findIndex(t => t[0] === s), t = T11[n], av = T11[n - 1], ap = T11[n + 1], touchees = A.alertes.filter(a => a.ok).length;
    vue.innerHTML = `${onglets("outils")}<nav class="at-etapes" aria-label="Les 11 outils">${T11.map((x, k) => `<a href="${lien(x[0])}" ${k === n ? `class="on" aria-current="page"` : ""} title="${x[1]}" aria-label="${k + 1}, ${x[1]}${x[0] === "alertes" && touchees ? ", " + touchees + " touchées" : ""}">${k + 1}${x[0] === "alertes" && touchees ? "<em></em>" : ""}</a>`).join("")}</nav>
      <h1>${t[1]}</h1><p class="doux at-intro">${t[2]}</p>${PAGES[s]()}
      <nav class="at-suite" aria-label="Continuer">${av ? `<a class="btn" href="${lien(av[0])}">${n}. ${av[1]}</a>` : `<span></span>`}${ap ? `<a class="btn principal" href="${lien(ap[0])}">${n + 2}. ${ap[1]}</a>` : `<a class="btn principal" href="#/trader">Le Bot Trader</a>`}</nav>
      <p class="avertissement">Argent fictif, vrais prix. Aucun outil n’est relié à un compte. Ce n’est pas un conseil en investissement.</p>`;
    vue._traces = () => vue.querySelectorAll("[data-graph]").forEach(c => graph(c, plan(parCle[A.marche]), c.dataset.graph === "plan")); vue._traces();
  }

  const calc = {};
  function calculTrader() {
    const S = D.scan, b = D.T.length - 1, a = 260, cle = b + "|" + (A.bot ? A.bot.cap + "|" + A.bot.jour : ""); if (calc.cle === cle) return calc; Object.assign(calc, { cle, a, b });
    calc.passe = trader(S, a, b, 10000); calc.rp = resume(calc.passe.courbe, D.T, a, b); const C = Object.keys(S.prix).filter(s => S.prix[s][a] != null), e = (s, i) => S.prix[s][i] / (S.devise[s] === "USD" ? S.change[i] : 1); calc.tout = Array.from({ length: b - a + 1 }, (_, k) => C.reduce((x, s) => x + e(s, a + k) / e(s, a), 0) / C.length * 10000); calc.rt = resume(calc.tout, D.T, a, b);
    const E = K.k.X.etf; if (E) { const q = t => E.P["CW8.PA"][K.k.avant(E, t)], z = q(D.T[a]); calc.monde = D.T.slice(a).map(t => q(t) / z * 10000); calc.rm = resume(calc.monde, D.T, a, b); }
    if (A.bot) { let d = b; while (d > 0 && D.T[d] > A.bot.jour) d--; calc.d = d; calc.essai = trader(S, d, b, A.bot.cap); calc.re = resume(calc.essai.courbe, D.T, d, b); } else calc.essai = null; return calc;
  }
  function dessineTrader(vue) {
    const c = calculTrader(), s = D.scan, x = c.essai || c.passe, j = x.jour, nom = k => propre(s.noms[k]), noms = L => L.map(o => nom(o.s)).join(", "), P = Object.entries(x.pos), dev = k => ({ dev: s.devise[k] === "USD" ? "$" : "€" }), px = k => s.prix[k][c.b], h = c.passe.finis, bons = h.filter(o => o.gain > 0).length;
    const presse = P.map(([k]) => [k, (D.infos && D.infos.infos[k]) || []]).filter(y => y[1].length), recule = P.filter(([k]) => { const r = D.resultats && D.resultats.resultats[k], q = r && compare(r); return q && q.cls === "ko"; }), elus = P.map(([k]) => [k, new Set(((D.elus && D.elus.operations) || []).filter(o => o.sym === k && o.sens === "achat" && frais90(o)).map(o => o.elu)).size]).filter(y => y[1]), pres = P.filter(([k, y]) => px(k) / y.stop - 1 < .03);
    const pl = (n, t) => `${n} ${t}${n > 1 ? "s" : ""}`, etapes = [`${j.vues} actions regardées, ${pl(j.cassures, "nouveau plus haut").replace("nouveau plus hauts", "nouveaux plus hauts")}.`, presse.length ? `Des articles récents sur ${presse.map(y => nom(y[0])).join(", ")}.` : "Rien de récent sur ses actions.", `${j.tendance} dans une hausse installée, au-dessus de leur moyenne de 200 jours.`, `${j.secours} avec une vente de secours à bonne distance, entre 2 et 12 %.`, `${j.simu} ${j.simu > 1 ? "gagnent" : "gagne"} assez en moyenne quand il rejoue la suite.`, `1 % du capital risqué par achat, 15 % maximum par action.`, `${P.length} places prises sur ${REGLE.places}, 3 achats par jour au maximum.`, `${j.achats.length ? "Acheté : " + noms(j.achats) + ". " : "Aucun achat. "}${j.ventes.length ? "Vendu : " + noms(j.ventes) + "." : "Aucune vente."}`, pres.length ? `Proche de la vente de secours : ${pres.map(y => nom(y[0])).join(", ")}.` : "Aucune action proche de sa vente de secours.", recule.length ? `Résultats en recul chez ${recule.map(y => nom(y[0])).join(", ")}.` : "Pas de résultats en recul chez ses actions.", elus.length ? `Achetées aussi par des élus : ${elus.map(y => nom(y[0])).join(", ")}.` : "Aucun élu n’a déclaré d’achat sur ses actions."];
    vue.innerHTML = `${onglets("trader")}<h1>Bot Trader</h1>${outils.jack(`Il fait les 11 étapes tout seul, chaque soir, sur ${Object.keys(s.prix).length} actions françaises, européennes et américaines.<br><span class="doux">Sur le passé, il a fait ${pc(c.rp.an, 1)} par an. Garder toutes ces actions a fait ${pc(c.rt.an, 1)}${c.rm ? `, et un simple ETF Monde ${pc(c.rm.an, 1)}` : ""}.</span>`, "", "explique")}
      <section class="carte"><h2>${c.essai ? "Ton essai" : "Commence ton essai"}</h2>${c.essai ? `<p class="at-gros ${cl(c.re.gain)}">${euros(c.essai.courbe.at(-1), 2)}</p><p class="doux">${pc(c.re.gain, 1)} depuis le ${jourLong(A.bot.jour)}, avec ${euros(A.bot.cap)} au départ.</p>${c.essai.courbe.length > 2 ? `<canvas class="bot-courbe petite" data-tr="essai" role="img" aria-label="Valeur de l’essai"></canvas>` : ""}` : `<p>Donne-lui un capital fictif, il achète et vend tout seul à chaque clôture.</p>`}
        <form data-form="bot" class="bot-form"><label class="champ">Capital fictif en euros<input name="cap" type="number" min="50" max="10000000" step="1" inputmode="numeric" value="${A.bot ? A.bot.cap : 1000}"></label><button class="btn ${c.essai ? "" : "principal"}">${c.essai ? "Recommencer" : "Démarrer l’essai"}</button></form></section>
      <section class="carte"><h2>${c.essai ? "Ce qu’il a en ce moment" : "Ce qu’il aurait en ce moment"}</h2>${P.length ? table(["Quoi", "Acheté à", "Prix", "Gain", "Secours", "Objectif"], P.map(([k, y]) => `<tr><td>${nom(k)}<small>le ${jourLong(D.T[y.i])}</small></td><td>${prix(dev(k), y.px)}</td><td>${prix(dev(k), px(k))}</td><td class="${cl(px(k) / y.px - 1)}">${pc(px(k) / y.px - 1, 1)}</td><td>${prix(dev(k), y.stop)}</td><td>${prix(dev(k), y.obj)}</td></tr>`)) : `<p>Rien : aucune action n’a passé toutes ses étapes.</p>`}</section>
      <section class="carte"><h2>Sa journée du ${jourLong(D.T[c.b])}, étape par étape</h2><ol class="at-journal">${T11.map((t, n) => `<li><a href="${lien(t[0])}"><i>${n + 1}</i><span><b>${t[1]}</b><small>${etapes[n]}</small></span></a></li>`).join("")}</ol>
        ${j.refus.length ? `<details><summary>Pourquoi il a refusé ${j.refus.length} ${j.refus.length > 1 ? "actions" : "action"}</summary><ul>${j.refus.map(([k, r]) => `<li>${nom(k)} : ${r}</li>`).join("")}</ul></details>` : ""}<p class="doux petit">Pour décider, il se sert des prix (étapes 1 et 3 à 9). La presse, les résultats et les élus sont là pour toi : on n’a pas de quoi vérifier sur le passé qu’ils l’aideraient.</p></section>
      <section class="carte"><h2>Est-ce que ça marche ?</h2><canvas class="bot-courbe" data-tr="passe" role="img" aria-label="Le bot comparé à garder"></canvas><p class="bot-leg"><span><i class="mo at-plein"></i>Bot Trader</span><span><i class="px"></i>ETF Monde gardé</span><span><i class="at-gris"></i>les ${Object.keys(s.prix).length} actions gardées</span></p>
        ${table(["", "Par an", "Pire chute"], [["Bot Trader", c.rp], ["ETF Monde gardé", c.rm], ["Toutes les actions gardées", c.rt]].filter(y => y[1]).map(([t, r]) => `<tr><td>${t}</td><td class="${cl(r.an)}">${pc(r.an, 1)}</td><td>${pc(r.chute)}</td></tr>`))}
        <p>Depuis ${jourLong(D.T[c.a])} : ${h.length} opérations, ${bons} en gain et ${h.length - bons} en perte. ${c.rm && c.rp.an < c.rm.an ? "Pour gagner de l’argent, garder un ETF Monde a mieux marché, sans rien faire." : ""}</p>
        <p class="doux petit">18 réglages ont été essayés, aucun n’a battu « tout garder ». Celui-ci n’est pas le meilleur, c’est un des plus réguliers. Les ${Object.keys(s.prix).length} entreprises sont choisies aujourd’hui, en sachant qu’elles ont réussi, donc ce passé est embelli. Frais de 0,25 % par ordre. Il achète des bouts d’action quand une part est trop chère, ce que tous les courtiers ne permettent pas.</p></section>
      ${x.ordres.length ? `<section class="carte"><h2>${c.essai ? "Ses derniers ordres" : "Ses derniers ordres sur le passé"}</h2>${table(["Quoi", "Quand", "Résultat"], [...x.ordres].reverse().slice(0, 12).map(o => `<tr><td><b class="${o.achat ? "hausse" : "baisse"}">${o.achat ? "Acheté" : "Vendu"}</b> ${nom(o.s)}${o.achat ? "" : `<small>${o.pourquoi}</small>`}</td><td>${jourLong(D.T[o.i])}</td><td class="${o.achat ? "" : cl(o.gain)}">${o.achat ? euros(o.eur, 2) : pc(o.gain, 1)}</td></tr>`))}</section>` : ""}
      <p class="avertissement">Argent fictif, vrais prix. Ce bot n’est relié à aucun compte. Ce n’est pas un conseil en investissement.</p>`;
    vue._traces = () => { const q = vue.querySelector('[data-tr="passe"]'), e = vue.querySelector('[data-tr="essai"]'); if (q) deuxCourbes(q, [[c.passe.courbe, "--jaune", 2.4, []], [c.tout, "--doux", 1.4, [5, 4]], ...(c.monde ? [[c.monde, "--texte", 1.6, []]] : [])], D.T, c.a); if (e) deuxCourbes(e, [[c.essai.courbe, "--jaune", 2.4, []]], D.T, c.d); }; vue._traces();
  }

  /* ---------- branchements ---------- */
  function redessine(foyer) {
    const y = scrollY; if (page === "trader") dessineTrader(vueA); else if (page) dessineOutil(vueA, page); else dessineTous(vueA); scrollTo(0, y); if (foyer) { const n = vueA.querySelector(foyer); if (n) n.focus({ preventScroll: true }); }
  }
  function ecoute(vue) {
    if (vue._atelier) return; vue._atelier = 1; const actif = () => vue.classList.contains("vue-bot") && page !== null, borne = v => Math.round(Math.min(1e7, Math.max(50, +v || 1000)));
    vue.addEventListener("click", e => {
      const b = actif() && e.target.closest("button"); if (!b || !vue.contains(b)) return; const d = b.dataset;
      if (d.regle) { A[d.regle] = isNaN(d.v) ? d.v : +d.v; garde(); redessine(`[data-regle="${d.regle}"][data-v="${d.v}"]`); }
      else if (d.prends) { A.marche = d.prends; A.facon = d.facon; garde(); location.hash = lien("entrer"); }
      else if (d.ouvre) { ouvert.has(d.ouvre) ? ouvert.delete(d.ouvre) : ouvert.add(d.ouvre); redessine(`[data-ouvre="${d.ouvre}"]`); }
      else if (d.alerte) { const m = parCle[A.marche]; ajoute(m, +d.alerte); location.hash = lien("alertes"); }
      else if (d.enleve) { A.alertes.splice(+d.enleve, 1); garde(); redessine(); }
      else if (d.vends) { const p = A.pos[+d.vends], m = parCle[p.k]; if (confirm(`Vendre ${p.nom} au prix de ${prix(m, m.px)} ? C’est de l’argent fictif.`)) { vend(p, m, m.px, Date.now(), "vendu par toi"); garde(); redessine(); } }
      else if ("achete" in d) { const p = plan(parCle[A.marche]); if (regles(p).some(r => !r[1])) return redessine(); const cout = p.cout + p.frais; A.cash -= cout; A.pos.push({ k: p.m.k, nom: p.m.nom, q: p.q, px: p.px, stop: p.stop, obj: p.obj, cout, t: Math.max(p.m.T[p.m.i], 0) }); garde(); redessine(); }
    });
    vue.addEventListener("change", e => { if (!actif()) return; const s = e.target; if ("marche" in s.dataset) { A.marche = s.value; garde(); redessine("[data-marche]"); } else if ("groupe" in s.dataset) { A.groupe = s.value; garde(); redessine("[data-groupe]"); } else if ("elu" in s.dataset) { elu = s.value; ouvert.delete("elus"); redessine("[data-elu]"); } });
    vue.addEventListener("submit", e => {
      const f = actif() && e.target.dataset.form; if (!f) return; e.preventDefault(); const v = new FormData(e.target);
      if (f === "capital") { const c = borne(v.get("cap")); if ((A.pos.length || A.hist.length) && !confirm("Repartir avec " + euros(c) + " fictifs ? Tes achats et ton historique de l’outil 8 seront effacés.")) return; Object.assign(A, { cap: c, cash: c, pos: [], hist: [] }); }
      if (f === "alerte") { const p = +v.get("prix"); if (!(p > 0)) return; ajoute(parCle[A.marche], p); }
      if (f === "bot") { const c = borne(v.get("cap")); if (A.bot && !confirm("Recommencer l’essai du Bot Trader avec " + euros(c) + " fictifs ? L’essai en cours sera effacé.")) return; A.bot = { cap: c, jour: D.T.at(-1) }; }
      garde(); redessine();
    });
  }
  function ajoute(m, p) { A.alertes = A.alertes.filter(a => !(a.k === m.k && a.prix === p)); A.alertes.unshift({ k: m.k, prix: p, sens: p >= m.px ? 1 : -1, t: Date.now() }); A.alertes.length = Math.min(A.alertes.length, 30); garde(); }

  window.JB_ATELIER = {
    carteOutils, async donnees() { await Promise.all([M.length ? 0 : charge(), ...["infos", "resultats", "elus", "bulletin"].map(n => lit(n).catch(() => 0))]); await Promise.race([K.k.enDirect(), new Promise(r => setTimeout(r, 7000))]); monte(); return { D, M, parCle }; }, quitte() { page = null; tour++; }, 
    async vue(vue, o, quoi, s) {
      outils = o; vueA = vue; const moi = ++tour, ici = () => moi === tour && vue.classList.contains("vue-bot"); page = quoi === "trader" ? "trader" : PAGES[s] ? s : ""; ecoute(vue);
      if (!page) return dessineTous(vue); const titre = page === "trader" ? "Bot Trader" : T11.find(t => t[0] === page)[1];
      if (!D.scan || !M.length) { vue.innerHTML = `${onglets(quoi)}<h1>${titre}</h1><p class="doux">Les prix arrivent…</p>`; vue._traces = null; }
      try { await Promise.all([M.length ? 0 : charge(), ...(page === "trader" ? ["infos", "resultats", "elus"] : page === "presse" ? ["infos"] : page === "resultats" ? ["resultats"] : page === "elus" ? ["elus"] : []).map(n => lit(n).catch(() => 0))]); } catch (e) { if (ici()) vue.innerHTML = `${onglets(quoi)}<h1>${titre}</h1><p>Les prix n’ont pas pu être chargés. Vérifie ta connexion, puis recharge la page.</p>`; return; }
      if (!ici()) return; suis(); redessine(); if (page === "trader") return;
      await K.k.enDirect(); if (!ici() || (document.activeElement && /INPUT|SELECT/.test(document.activeElement.tagName))) return; monte(); suis(); redessine();
    }
  };
  addEventListener("resize", () => { clearTimeout(ecoute.t); ecoute.t = setTimeout(() => { if (page && vueA && vueA.classList.contains("vue-bot") && vueA._traces) vueA._traces(); }, 150); });
})();
