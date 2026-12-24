/* Jack Bours : le bot (ancien Jack Desk). Argent fictif, aucun ordre réel.
   Règle : achat quand la clôture dépasse le plus haut des 20 derniers jours, vente quand elle passe sous le plus bas des 10 derniers.
   Une fois acheté, il ne touche plus à la quantité jusqu'à la vente : peu d'ordres, donc peu de frais. */
(function () {
  const J = 864e5, CLE = "jackbours-bot-v1", REGLE = { entree: 20, sortie: 10, vol: 30, cible: 0.4, frais: 0.0025, min: 10 };
  const NOMS = { BTC: "Bitcoin", ETH: "Ethereum", XRP: "XRP", BNB: "BNB", ADA: "Cardano", DOGE: "Dogecoin", LTC: "Litecoin", LINK: "Chainlink", BCH: "Bitcoin Cash", XLM: "Stellar", TRX: "Tron", DOT: "Polkadot" };

  /* ---------- moteur ---------- */
  // Signaux calculés sur les clôtures, uniquement avec le passé
  function signaux(p) {
    const n = p.length, on = Array(n).fill(0), hi = Array(n).fill(null), lo = Array(n).fill(null), part = Array(n).fill(0); let e = 0;
    for (let i = 0; i < n; i++) {
      if (p[i] == null) { e = 0; continue; }
      let h = -Infinity, l = Infinity, ok = i >= REGLE.entree;
      for (let j = i - REGLE.entree; ok && j < i; j++) { if (p[j] == null) { ok = false; break; } h = Math.max(h, p[j]); if (j >= i - REGLE.sortie) l = Math.min(l, p[j]); }
      if (ok) { hi[i] = h; lo[i] = l; if (p[i] > h) e = 1; else if (p[i] < l) e = 0; }
      on[i] = e;
      if (e && i >= REGLE.vol && p[i - REGLE.vol] != null) { // plus une crypto bouge, plus la part est petite
        let m = 0, s = 0; for (let j = i - REGLE.vol + 1; j <= i; j++) m += p[j] / p[j - 1] - 1; m /= REGLE.vol;
        for (let j = i - REGLE.vol + 1; j <= i; j++) s += (p[j] / p[j - 1] - 1 - m) ** 2;
        part[i] = Math.min(1, REGLE.cible / (Math.sqrt(s / (REGLE.vol - 1) * 365) || 1));
      }
    }
    return { on, hi, lo, part };
  }
  // Rejoue la règle du jour a au jour b
  function rejoue(P, G, a, b, cap, frais = REGLE.frais) {
    const C = Object.keys(P), pos = {}, px = {}, ordres = [], courbe = []; let cash = cap;
    const total = () => cash + Object.keys(pos).reduce((s, c) => s + pos[c].q * px[c], 0);
    for (let i = a; i <= b; i++) {
      for (const c of C) if (P[c][i] != null) px[c] = P[c][i];
      for (const c of Object.keys(pos)) if (P[c][i] != null && !G[c].on[i]) {
        const v = pos[c].q * px[c]; cash += v * (1 - frais);
        ordres.push({ i, c, type: "Vente", px: px[c], v, r: v * (1 - frais) / pos[c].mise - 1 }); delete pos[c];
      }
      const n = C.filter(c => P[c][i] != null).length || 1, t = total();
      for (const c of C) if (!pos[c] && P[c][i] != null && G[c].on[i] && (i === a || !G[c].on[i - 1])) {
        const v = Math.min(cash / (1 + frais), t * G[c].part[i] / n); if (!(v >= REGLE.min)) continue;
        cash -= v * (1 + frais); pos[c] = { q: v / px[c], mise: v * (1 + frais), px: px[c], i }; ordres.push({ i, c, type: "Achat", px: px[c], v });
      }
      courbe.push(total());
    }
    return { cash, pos, ordres, courbe, a, b, cap };
  }
  function bilan(c, fin) {
    const v = fin != null ? c.courbe.concat(fin) : c.courbe, der = v[v.length - 1], jours = c.b - c.a; let mx = c.cap, chute = 0;
    for (const x of v) { mx = Math.max(mx, x); chute = Math.min(chute, x / mx - 1); }
    const f = c.ordres.filter(o => o.r != null);
    return { der, gain: der / c.cap - 1, an: jours > 300 ? (der / c.cap) ** (365 / jours) - 1 : null, chute, finis: f.length, gagnants: f.length ? f.filter(o => o.r > 0).length / f.length : null };
  }
  window.JB_BOT = { signaux, rejoue, bilan, REGLE };
  if (typeof document === "undefined") return;

  /* ---------- données : historique dans l'appli, puis prix du jour chez Hyperliquid ---------- */
  let D = null, P, G, C, fin0, essais = null, direct = {}, connecte = false, attente = null, choisi = "BTC", nbOrdres = 6, minuteur = null, outils = null, charge = false;
  const jourDe = i => D.t0 + i * J, dernier = () => P.BTC.length - 1, idx = t => Math.round((t - D.t0) / J);
  let E = null; try { E = JSON.parse(localStorage.getItem(CLE)); } catch (e) { }
  function historique() {
    return attente || (attente = new Promise((ok, ko) => {
      const s = document.createElement("script"); s.src = "donnees-bot.js"; s.onerror = () => { attente = null; ko(); };
      s.onload = () => { D = window.JB_BOT_DONNEES; P = D.p; C = Object.keys(P); fin0 = dernier(); calcule(); ok(); }; document.head.appendChild(s);
    }));
  }
  function calcule() { G = Object.fromEntries(C.map(c => [c, signaux(P[c])])); }
  async function enDirect() {
    if (charge) return; charge = true;
    try {
      const now = Date.now(), rep = await Promise.allSettled(C.map(async c => {
        const r = await fetch("https://api.hyperliquid.xyz/info", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: "candleSnapshot", req: { coin: c, interval: "1d", startTime: jourDe(fin0) - 5 * J, endTime: now } }), signal: AbortSignal.timeout(12000) });
        if (!r.ok) throw 0; return [c, await r.json()];
      }));
      const bons = rep.filter(x => x.status === "fulfilled" && x.value[1].length).map(x => x.value);
      if (!bons.some(x => x[0] === "BTC")) throw 0;
      const n = Math.floor((now - D.t0) / J); for (const c of C) while (P[c].length < n) P[c].push(null);
      for (const [c, k] of bons) for (const b of k) { const i = idx(b.t); if (i >= n) direct[c] = +b.c; else if (i > fin0) P[c][i] = +b.c; }
      for (const c of C) for (let i = fin0 + 1; i < n; i++) if (P[c][i] == null && P[c][i + 1] != null) P[c][i] = P[c][i - 1];
      calcule(); connecte = true;
    } catch (e) { connecte = false; }
    charge = false;
  }
  function demarre(cap) {
    let debut = dernier();
    if (!E) try { const v = JSON.parse(localStorage.getItem("jackdesk2")); if (v && v.live) { debut = Math.min(debut, idx(v.live.S.fait)); cap = cap || v.cap; } } catch (e) { } // reprend un essai commencé dans Jack Desk
    E = { cap: cap || 1000, jour: jourDe(debut), debut: Date.now() }; outils.ecrire(CLE, E);
  }

  /* ---------- page ---------- */
  const nb = (x, d = 0) => (Math.abs(x) < .5 / 10 ** d ? 0 : x).toLocaleString("fr-FR", { minimumFractionDigits: d, maximumFractionDigits: d }), prix = x => x.toLocaleString("fr-FR", { maximumSignificantDigits: 5 }) + "\u00a0$";
  const pc = (x, d = 0) => x == null ? "–" : (Math.abs(x * 100) < .5 / 10 ** d ? "" : x > 0 ? "+" : "−") + nb(Math.abs(x * 100), d) + "\u00a0%", cl = x => x > 0 ? "hausse" : x < 0 ? "baisse" : "";
  const date = i => new Date(jourDe(i)).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  const valeur = s => s.cash + Object.keys(s.pos).reduce((t, c) => t + s.pos[c].q * (direct[c] || P[c][dernier()] || s.pos[c].px), 0);
  const liste = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " et " + a[a.length - 1];

  function etat(c) {
    const i = dernier(), g = G[c]; if (P[c][i] == null) return ["Pas de prix", "", ""];
    if (g.on[i]) return [g.on[i - 1] ? "Garde" : "Achète", "hausse", "Vend sous " + prix(g.lo[i])];
    return [g.on[i - 1] ? "Vend" : "Attend", g.on[i - 1] ? "baisse" : "", "Achète au-dessus de " + prix(g.hi[i])];
  }
  function courbe(cv, s1, s2, base) { // échelle log : +10 % a la même hauteur partout
    const dpr = devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight; if (!w) return; cv.width = w * dpr; cv.height = h * dpr;
    const g = cv.getContext("2d"), st = getComputedStyle(document.body), k = n => st.getPropertyValue(n).trim(); g.scale(dpr, dpr); g.font = "12px 'Plus Jakarta Sans', system-ui, sans-serif"; g.textBaseline = "middle";
    const v = s1.concat(s2).filter(x => x != null), R = 66; let hi = Math.log(Math.max(...v)), lo = Math.log(Math.min(...v)); const m = Math.max((hi - lo) * .06, .004); hi += m; lo -= m;
    const Y = x => 6 + (hi - Math.log(x)) / (hi - lo) * (h - 34), X = i => i / Math.max(1, s1.length - 1) * (w - R);
    g.fillStyle = k("--doux"); g.strokeStyle = k("--bord"); const reperes = (hi - lo) > 1 ? [.25, .5, 1, 2, 5, 10, 20].map(x => x * base.cap) : [Math.exp(hi - m), base.cap, Math.exp(lo + m)];
    let yp = -99; for (const r of reperes.filter(r => Math.log(r) <= hi && Math.log(r) >= lo).sort((a, b) => b - a)) { const y = Y(r); if (Math.abs(y - yp) < 14) continue; yp = y; g.beginPath(); g.moveTo(0, y); g.lineTo(w - R, y); g.stroke(); g.fillText(nb(r) + " $", w - R + 6, y); }
    g.textAlign = "center"; if (s1.length > 700) for (let a = new Date(jourDe(base.a)).getUTCFullYear() + 1; ; a += w < 600 ? 2 : 1) { const i = idx(Date.UTC(a, 0, 1)) - base.a; if (i >= s1.length) break; g.fillText(a, X(i), h - 10); }
    else { g.textAlign = "left"; g.fillText(date(base.a), 0, h - 10); g.textAlign = "right"; g.fillText("aujourd’hui", w - R, h - 10); }
    const trace = (s, c, l, d) => { g.strokeStyle = c; g.lineWidth = l; g.setLineDash(d); g.beginPath(); let on = 0; s.forEach((x, i) => { if (x == null) { on = 0; return; } on ? g.lineTo(X(i), Y(x)) : g.moveTo(X(i), Y(x)); on = 1; }); g.stroke(); g.setLineDash([]); };
    trace(s2, k("--doux"), 1.4, [5, 4]); trace(s1, k("--jaune"), 2.4, []);
  }
  function graphCrypto(cv) {
    const dpr = devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight; if (!w) return; cv.width = w * dpr; cv.height = h * dpr;
    const g = cv.getContext("2d"), st = getComputedStyle(document.body), k = n => st.getPropertyValue(n).trim(); g.scale(dpr, dpr); g.font = "12px 'Plus Jakarta Sans', system-ui, sans-serif"; g.textBaseline = "middle";
    const n = 120, a = dernier() - n + 1, s = f => Array.from({ length: n }, (_, i) => f[a + i]), p = s(P[choisi]), H = s(G[choisi].hi), L = s(G[choisi].lo), on = s(G[choisi].on), v = [...p, ...H, ...L].filter(x => x != null), mx = Math.max(...v), mn = Math.min(...v), R = 78;
    const X = i => i / (n - 1) * (w - R), Y = x => 8 + (mx - x) / (mx - mn || 1) * (h - 34);
    g.fillStyle = k("--vert-fond"); for (let i = 0, d = -1; i < n; i++) { if (on[i] && d < 0) d = i; if (d >= 0 && (!on[i] || i === n - 1)) { g.fillRect(X(d), 0, X(i) - X(d), h - 24); d = -1; } }
    g.fillStyle = k("--doux"); for (const y of [mx, (mx + mn) / 2, mn]) g.fillText(prix(y), w - R + 6, Y(y)); g.fillText(date(a), 0, h - 8); g.textAlign = "right"; g.fillText(date(dernier()), w - R, h - 8);
    const trace = (q, c, l, d) => { g.strokeStyle = c; g.lineWidth = l; g.setLineDash(d); g.beginPath(); let o = 0; q.forEach((x, i) => { if (x == null) { o = 0; return; } o ? g.lineTo(X(i), Y(x)) : g.moveTo(X(i), Y(x)); o = 1; }); g.stroke(); g.setLineDash([]); };
    trace(H, k("--vert"), 1.6, [5, 4]); trace(L, k("--rouge"), 1.6, [5, 4]); trace(p, k("--texte"), 2.2, []);
  }

  function dessine(vue) {
    const i = dernier(), etats = C.map(c => [c, ...etat(c)]), dit = e => etats.filter(x => x[1] === e).map(x => NOMS[x[0]]);
    const phrase = [dit("Achète").length && `il achète ${liste(dit("Achète"))}`, dit("Vend").length && `il vend ${liste(dit("Vend"))}`, dit("Garde").length && `il garde ${liste(dit("Garde"))}`].filter(Boolean);
    const cap = E ? E.cap : 1000, a0 = idx(Date.UTC(2018, 0, 1)), passe = rejoue(P, G, a0, i, 10000), bp = bilan(passe), btc = s => P.BTC.slice(s.a, s.b + 1).map(x => x / P.BTC[s.a] * s.cap);
    const neuf = connecte && i > fin0 ? rejoue(P, G, fin0 + 1, i, 10000) : null, bn = neuf && bilan(neuf), btcNeuf = neuf && P.BTC[i] / P.BTC[fin0 + 1] - 1;
    // essai en direct
    const a = E ? Math.min(idx(E.jour), i) : 0, S = E && rejoue(P, G, a, i, E.cap), v = E && valeur(S), bl = E && bilan(S, v), bb = E ? (direct.BTC || P.BTC[i]) / P.BTC[a] - 1 : 0, jours = E ? Math.floor((Date.now() - E.jour) / J) : 0;
    const cond = [
      ["90 jours d’essai en direct", jours >= 90, E ? `${Math.min(jours, 999)} sur 90` : "pas commencé"],
      ["20 trades terminés", E && bl.finis >= 20, E ? `${bl.finis} sur 20` : "pas commencé"],
      ["En gain, frais compris", E && jours >= 90 && bl.gain > 0, E ? pc(bl.gain, 1) : "pas commencé"],
      ["Mieux que Bitcoin acheté et gardé", E && jours >= 90 && bl.gain > bb, E ? `${pc(bl.gain, 1)} contre ${pc(bb, 1)}` : "pas commencé"],
      ["Chute moins forte que la pire du passé", E && jours >= 90 && bl.chute > bp.chute, E ? `${pc(bl.chute, 1)}, limite ${pc(bp.chute)}` : "pas commencé"]];
    const faits = cond.filter(c => c[1]).length;
    const ans = []; for (let y = 2018; idx(Date.UTC(y, 0, 1)) <= i; y++) { const d = Math.max(a0, idx(Date.UTC(y, 0, 1)) - 1), f = Math.min(i, idx(Date.UTC(y + 1, 0, 1)) - 1); ans.push([y, passe.courbe[f - a0] / passe.courbe[d - a0] - 1, P.BTC[f] / P.BTC[d] - 1]); }
    const ordres = E ? [...S.ordres].reverse() : [];
    vue.innerHTML = `
      <h1>Le bot</h1>
      ${outils.jack(`${connecte ? "Aujourd’hui" : "Au " + date(i)}, ${phrase.length ? phrase.join(", ") + (dit("Attend").length ? `, et il attend sur ${dit("Attend").length === 11 ? "les 11 autres" : dit("Attend").length + " cryptos"}` : "") : "il attend : rien ne monte assez fort pour acheter"}.<br><span class="doux">Il suit 12 cryptos avec de l’argent fictif et décide une fois par jour.${connecte ? "" : " Les prix du jour n’arrivent pas pour l’instant."}</span>`, "", dit("Achète").length || dit("Garde").length ? "hausse" : "reflechit")}
      <div class="bot-haut">
        <section class="carte"><h2>Ton essai en direct</h2>
          ${E ? `<div class="gros-chiffre ${cl(bl.gain)}">${nb(v, 2)} $</div>
          <div class="ligne-perf"><span class="${cl(bl.gain)}">${pc(bl.gain, 1)}</span> pour le bot, <span class="${cl(bb)}">${pc(bb, 1)}</span> pour Bitcoin acheté et gardé</div>
          <p class="doux">Départ ${nb(E.cap)} $ fictifs, le ${date(a)}. Reviens quand tu veux, les jours manqués sont rattrapés.</p>
          ${S.courbe.length > 2 ? `<canvas class="bot-courbe petite" id="b-live" role="img" aria-label="Valeur de l’essai comparée à Bitcoin"></canvas>` : ""}
          <h3>Ce qu’il possède</h3>
          <ul class="bot-pos">${Object.keys(S.pos).map(c => { const q = S.pos[c], x = direct[c] || P[c][i] || q.px, g = q.q * x / q.mise - 1; return `<li><b>${NOMS[c]}</b><span>${nb(q.q * x, 2)} $</span><span class="${cl(g)}">${pc(g, 1)}</span></li>`; }).join("")}<li><b>Pas investi</b><span>${nb(S.cash, 2)} $</span><span></span></li></ul>
          ${E.cap < 200 ? `<p class="bot-note">Avec moins de 200 $, presque aucun achat ne passe : chaque part fait moins de 10 $, le minimum sur beaucoup de plateformes.</p>` : ""}`
        : `<p>Donne-lui un capital fictif et regarde ce qu’il en fait, avec les vrais prix, à partir d’aujourd’hui.</p>`}
          <form id="b-form" class="bot-form"><label class="champ">Capital fictif en dollars<input id="b-cap" type="number" min="50" max="10000000" step="1" inputmode="numeric" value="${cap}"></label><button class="btn ${E ? "" : "principal"}" ${connecte ? "" : "disabled"}>${E ? "Recommencer l’essai" : "Démarrer l’essai"}</button></form>
        </section>
        <section class="carte"><h2>Prêt pour du vrai argent ?</h2>
          <div class="gros-chiffre">${faits} sur 5</div><p class="doux">Tant que tout n’est pas validé, le bot n’a pas encore fait ses preuves en direct.</p>
          <ul class="bot-cond">${cond.map(c => `<li class="${c[1] ? "oui" : ""}"><i aria-hidden="true"></i><span><b>${c[0]}</b><small>${c[2]}</small></span><span class="sr">${c[1] ? "validé" : "pas encore"}</span></li>`).join("")}</ul>
          <p class="bot-note">Même avec 5 sur 5, rien n’est garanti : sur le passé, environ une année sur cinq finit en perte. Le bot n’est relié à aucun compte et ne passe aucun vrai ordre.</p>
        </section>
      </div>
      <section class="carte"><h2>Ce qu’il décide pour chaque crypto</h2>
        <div class="bot-cryptos">${etats.map(([c, e, k, t]) => `<button type="button" data-c="${c}" class="${c === choisi ? "on" : ""}" aria-pressed="${c === choisi}"><b>${NOMS[c]}</b><span class="tag-statut ${k}">${e}</span><small>${P[c][i] == null ? "" : prix(direct[c] || P[c][i])}</small><small>${t}</small></button>`).join("")}</div>
        <h3 class="bot-titre">${NOMS[choisi]}, 120 derniers jours</h3><canvas class="bot-courbe" id="b-crypto" role="img" aria-label="Prix de ${NOMS[choisi]} avec les seuils d’achat et de vente"></canvas>
        <p class="bot-leg"><span><i class="px"></i>Prix</span><span><i class="ac"></i>Seuil d’achat</span><span><i class="ve"></i>Seuil de vente</span><span><i class="zo"></i>Période où il possède</span></p>
      </section>
      ${ordres.length ? `<section class="carte"><h2>Les ordres de ton essai</h2><div class="table-defil"><table class="bot-table"><thead><tr><th>Ordre</th><th>Prix</th><th>Montant</th><th>Résultat</th></tr></thead><tbody>${ordres.slice(0, nbOrdres).map(o => `<tr><td>${o.type} ${NOMS[o.c]}<small>${date(o.i)}</small></td><td>${prix(o.px)}</td><td>${nb(o.v)} $</td><td class="${cl(o.r || 0)}">${o.r == null ? "" : pc(o.r, 1)}</td></tr>`).join("")}</tbody></table></div>${ordres.length > nbOrdres ? `<button class="btn" id="b-plus">Voir plus</button>` : ""}</section>` : ""}
      <section class="carte"><h2>Ce qu’il aurait fait depuis 2018</h2>
        <div class="stats bot-stats"><div><small>Par an en moyenne</small><b>${pc(bp.an)}</b></div><div><small>Pire chute</small><b>${pc(bp.chute)}</b></div><div><small>Trades gagnants</small><b>${nb(bp.gagnants * 100)} %</b></div><div><small>Ordres par an</small><b>${nb(passe.ordres.length / (i - a0) * 365)}</b></div></div>
        <canvas class="bot-courbe" id="b-passe" role="img" aria-label="10 000 dollars placés en 2018, le bot comparé à Bitcoin"></canvas>
        <p class="bot-leg"><span><i class="bo"></i>Le bot</span><span><i class="bt"></i>Bitcoin acheté et gardé</span></p>
        ${bn ? `<p class="bot-neuf"><b>Le test qui compte : depuis le ${date(fin0 + 1)}</b>, sur des prix que le bot n’avait jamais vus, il fait <b class="${cl(bn.gain)}">${pc(bn.gain, 1)}</b> et Bitcoin <b class="${cl(btcNeuf)}">${pc(btcNeuf, 1)}</b>.</p>` : ""}
        <div class="table-defil"><table class="bot-table"><thead><tr><th>Année</th><th>Le bot</th><th>Bitcoin</th></tr></thead><tbody>${ans.map(([y, x, b]) => `<tr><td>${y}</td><td class="${cl(x)}">${pc(x)}</td><td class="${cl(b)}">${pc(b)}</td></tr>`).join("")}</tbody></table></div>
        <p class="doux petit">Frais de 0,25 % par ordre compris. Les 12 cryptos testées existent encore aujourd’hui, ce qui embellit le passé.</p>
      </section>
      <section class="carte"><h2>Comment il marche</h2>
        <ol class="bot-regles"><li>Une décision par jour, à la clôture : 1 h du matin en hiver, 2 h en été.</li><li>Il achète quand le prix dépasse son plus haut des 20 derniers jours.</li><li>Il vend quand le prix passe sous son plus bas des 10 derniers jours.</li><li>Il met au plus un douzième du capital sur chaque crypto, moins si elle bouge fort. Jamais de levier.</li><li>Entre l’achat et la vente, il ne touche à rien. L’ancienne version ajustait tous les jours : environ 1 500 ordres par an.</li></ol>
        <p>Il perd plus souvent qu’il ne gagne. Il compte sur quelques grosses hausses pour rattraper beaucoup de petites pertes.</p>
        <details class="calc"><summary>Les ${D.rang.length} stratégies comparées</summary><p class="doux petit">Classées sur 2018 à 2023, puis jugées sur 2024 à mai 2026, avec l’ancienne façon d’ajuster tous les jours. Être bien classé avant ne garantit rien ensuite.</p><div class="table-defil"><table class="bot-table"><thead><tr><th>Stratégie</th><th>Par an avant</th><th>Par an après</th><th>Pire chute après</th></tr></thead><tbody>${D.rang.map(r => `<tr><td>${r[0].replace(" | ", ", ").replace("L/S", "achat et vente")}</td><td>${pc(r[1] / 100)}</td><td>${pc(r[2] / 100)}</td><td>${pc(r[3] / 100)}</td></tr>`).join("")}</tbody></table></div></details>
      </section>
      <p class="avertissement">Argent fictif, vrais prix. Jack Bours sert à apprendre, ce n'est pas un conseil en investissement.</p>`;
    const q = s => vue.querySelector(s), traces = () => { graphCrypto(q("#b-crypto")); courbe(q("#b-passe"), passe.courbe, btc(passe), passe); if (q("#b-live")) courbe(q("#b-live"), S.courbe.concat(v), btc(S).concat(S.cap * (1 + bb)), S); };
    traces(); vue._traces = traces;
    vue.querySelectorAll("[data-c]").forEach(b => b.onclick = () => { choisi = b.dataset.c; const y = scrollY; dessine(vue); scrollTo(0, y); const n = vue.querySelector(`[data-c="${choisi}"]`); if (n) n.focus({ preventScroll: true }); });
    if (q("#b-plus")) q("#b-plus").onclick = () => { nbOrdres += 30; const y = scrollY; dessine(vue); scrollTo(0, y); };
    q("#b-form").onsubmit = e => { e.preventDefault(); const c = Math.round(Math.min(1e7, Math.max(50, +q("#b-cap").value || 1000))); if (E && !confirm("Recommencer l’essai à zéro avec " + nb(c) + " $ fictifs ? L’essai en cours sera effacé.")) return; demarre(c); dessine(vue); };
  }
  let redim; addEventListener("resize", () => { clearTimeout(redim); redim = setTimeout(() => { const v = document.querySelector(".vue-bot"); if (v && v._traces && v.querySelector("#b-passe")) v._traces(); }, 150); });

  window.JB_VUE_BOT = async function (vue, o) {
    outils = o; clearInterval(minuteur); const ici = () => vue.classList.contains("vue-bot"), occupe = () => vue.contains(document.activeElement) && document.activeElement.id === "b-cap";
    if (!D) vue.innerHTML = `<h1>Le bot</h1><p class="doux">Le bot charge les prix…</p>`; else dessine(vue);
    try { await historique(); } catch (e) { if (ici()) vue.innerHTML = `<h1>Le bot</h1><p>Les prix n’ont pas pu être chargés. Vérifie ta connexion, puis recharge la page.</p>`; return; }
    const suite = async () => { await enDirect(); if (!ici()) return clearInterval(minuteur); if (!occupe()) { const y = scrollY, d = vue.querySelector("details"), ouvert = d && d.open; dessine(vue); if (ouvert) vue.querySelector("details").open = true; scrollTo(0, y); } };
    if (ici()) dessine(vue); await suite(); clearInterval(minuteur); if (ici()) minuteur = setInterval(suite, 60000);
  };
})();
