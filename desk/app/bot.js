/* Jack Desk : les bots. Argent fictif, vrais prix, aucun ordre réel.
   Deux familles de règles : « cassure » (achat au-dessus du plus haut récent, vente sous le plus bas récent)
   et « moyenne » (une décision par mois : on garde ce qui est au-dessus de sa moyenne de 200 jours).
   Une fois acheté, un bot ne touche plus à la quantité jusqu'à la vente : peu d'ordres, donc peu de frais. */
(function () {
  const J = 864e5, CLE = "jackbours-bots-v2", MIN = 10;
  const BOTS = {
    crypto: {
      nom: "Bot Crypto", court: "Crypto", quoi: "12 cryptos", devise: "$", monnaie: "dollars", debut: "2018-01-01", vu: "2026-05-24", petit: 200, ref: "Bitcoin acheté et gardé", refCourt: "Bitcoin", seul: "BTC",
      regle: { type: "cassure", entree: 20, sortie: 10, vol: 30, cible: 0.4, frais: 0.0025 }, preuve: { jours: 90, trades: 20 }, fenetre: 120,
      noms: { BTC: "Bitcoin", ETH: "Ethereum", XRP: "XRP", BNB: "BNB", ADA: "Cardano", DOGE: "Dogecoin", LTC: "Litecoin", LINK: "Chainlink", BCH: "Bitcoin Cash", XLM: "Stellar", TRX: "Tron", DOT: "Polkadot" },
      explique: ["Une décision par jour, à la clôture : 1 h du matin en hiver, 2 h en été.", "Il achète quand le prix dépasse son plus haut des 20 derniers jours.", "Il vend quand le prix passe sous son plus bas des 10 derniers jours.", "Il met au plus un douzième du capital sur chaque crypto, moins si elle bouge fort. Jamais de levier."],
      fin: "Il perd plus souvent qu’il ne gagne. Il compte sur quelques grosses hausses pour rattraper beaucoup de petites pertes.", biais: "Les 12 cryptos testées existent encore aujourd’hui, ce qui embellit le passé."
    },
    etf: {
      nom: "Bot ETF", court: "ETF", quoi: "6 paniers d’actions (ETF)", devise: "€", monnaie: "euros", debut: "2014-06-02", vu: "2026-12-24", petit: 100, ref: "ces ETF achetés et gardés", refCourt: "Garder",
      regle: { type: "moyenne", n: 200, frais: 0.002 }, preuve: { jours: 365, trades: 4 }, fenetre: 400,
      noms: { "CW8.PA": "Monde", "ESE.PA": "S&P 500", "PUST.PA": "Nasdaq 100", "ETZ.PA": "Europe 600", "PAEEM.PA": "Pays émergents", "CACC.PA": "CAC 40" },
      dits: { "CW8.PA": "Plus de 1 000 grandes entreprises des pays riches, en un seul achat.", "ESE.PA": "500 grandes entreprises américaines.", "PUST.PA": "100 grandes entreprises cotées aux États-Unis, surtout dans la technologie.", "ETZ.PA": "600 entreprises européennes.", "PAEEM.PA": "De grandes entreprises de pays en développement, comme l’Inde ou Taïwan.", "CACC.PA": "40 grandes entreprises françaises." },
      explique: ["Un ETF, c’est un panier d’actions : tu en achètes une part et tu possèdes un petit bout de toutes les entreprises.", "Une décision par mois, le dernier jour de bourse.", "Il achète ou garde un ETF qui finit le mois au-dessus de sa moyenne des 200 derniers jours.", "Il vend celui qui finit le mois en dessous.", "Il met la même part sur chaque ETF."],
      fin: "Son but est d’éviter les gros krachs. En échange, il rate une partie des remontées.", biais: "Dividendes compris. Ces ETF sont en principe éligibles au PEA, à vérifier chez ton courtier.",
      essais: [["Acheter et garder", 14.3, 12.1], ["Moyenne 200 jours, une fois par mois (le bot)", 6.0, 8.2], ["Moyenne 200 jours, chaque jour", 4.2, 5.2], ["Cassure 100 et 50 jours", 4.4, 3.8], ["Cassure 55 et 20 jours", 1.9, 1.9]]
    },
    matieres: {
      nom: "Bot Or et matières", court: "Or et matières", quoi: "or, argent, pétrole et 3 autres", devise: "€", monnaie: "euros", debut: "2009-01-05", vu: "2026-12-24", petit: 100, ref: "ces matières achetées et gardées", refCourt: "Garder",
      regle: { type: "cassure", entree: 55, sortie: 20, frais: 0.0025 }, preuve: { jours: 180, trades: 10 }, fenetre: 200,
      noms: { "PHAU.MI": "Or", "PHAG.MI": "Argent", "PHPT.MI": "Platine", "COPA.MI": "Cuivre", "BRNT.MI": "Pétrole Brent", "AIGA.MI": "Agriculture" },
      explique: ["Une décision par jour de bourse, à la clôture.", "Il achète quand le prix dépasse son plus haut des 55 derniers jours.", "Il vend quand le prix passe sous son plus bas des 20 derniers jours.", "Il met la même part sur chaque matière."],
      fin: "Il perd plus souvent qu’il ne gagne et compte sur les longues hausses.", biais: "Prix des produits WisdomTree cotés à Milan, en euros. Ils ne vont pas dans un PEA.",
      essais: [["Acheter et garder", 4.0, 11.5], ["Cassure 55 et 20 jours (le bot)", 2.3, 6.5], ["Moyenne 200 jours, une fois par mois", 1.4, 10.0], ["Cassure 100 et 50 jours", 0.1, 6.7], ["Cassure 20 et 10 jours", 1.5, -0.8]]
    },
    actions: {
      nom: "Bot Actions", court: "Actions", quoi: "6 françaises et 6 américaines", devise: "€", monnaie: "euros", debut: "2009-01-05", vu: "2026-12-24", petit: 150, ref: "ces actions achetées et gardées", refCourt: "Garder",
      regle: { type: "moyenne", n: 200, frais: 0.0025 }, preuve: { jours: 365, trades: 8 }, fenetre: 400,
      noms: { "MC.PA": "LVMH", "AI.PA": "Air Liquide", "TTE.PA": "TotalEnergies", "SU.PA": "Schneider Electric", "BNP.PA": "BNP Paribas", "OR.PA": "L’Oréal", AAPL: "Apple", MSFT: "Microsoft", NVDA: "Nvidia", AMZN: "Amazon", GOOGL: "Alphabet (Google)", JNJ: "Johnson & Johnson" },
      explique: ["Une décision par mois, le dernier jour de bourse.", "Il achète ou garde une action qui finit le mois au-dessus de sa moyenne des 200 derniers jours.", "Il vend celle qui finit le mois en dessous.", "Il met la même part sur chaque action."],
      fin: "Son but est de sortir avant les longues baisses. En échange, il rate une partie des remontées.", biais: "Dividendes compris. Attention : ces entreprises sont choisies aujourd’hui, alors qu’on sait déjà qu’elles ont réussi. Le passé est donc très embelli, pour le bot comme pour « garder ».",
      essais: [["Acheter et garder", 26.8, 24.7], ["Moyenne 200 jours, une fois par mois (le bot)", 19.1, 15.6], ["Cassure 100 et 50 jours", 9.6, 5.9], ["Cassure 55 et 20 jours", 4.7, 4.9]]
    }
  };

  /* ---------- moteur ---------- */
  const mois = t => new Date(t).getUTCFullYear() * 12 + new Date(t).getUTCMonth();
  function jourSuivant(t) { do t += J; while ([0, 6].includes(new Date(t).getUTCDay())); return t; }
  // Signaux calculés sur les clôtures, uniquement avec le passé. T : la date de chaque clôture.
  function signaux(p, R, T) {
    const n = p.length, on = Array(n).fill(0), hi = Array(n).fill(null), lo = Array(n).fill(null), part = Array(n).fill(0); let e = 0;
    if (R.type === "moyenne") {
      let s = 0, k = 0;
      for (let i = 0; i < n; i++) {
        if (p[i] == null) { s = k = e = 0; continue; }
        s += p[i]; k++; if (k > R.n) { s -= p[i - R.n]; k = R.n; }
        if (k === R.n) { hi[i] = lo[i] = s / R.n; if (mois(T[i]) !== mois(i < n - 1 ? T[i + 1] : jourSuivant(T[i]))) e = p[i] > hi[i] ? 1 : 0; }
        on[i] = part[i] = e;
      }
      return { on, hi, lo, part };
    }
    for (let i = 0; i < n; i++) {
      if (p[i] == null) { e = 0; continue; }
      let h = -Infinity, l = Infinity, ok = i >= R.entree;
      for (let j = i - R.entree; ok && j < i; j++) { if (p[j] == null) { ok = false; break; } h = Math.max(h, p[j]); if (j >= i - R.sortie) l = Math.min(l, p[j]); }
      if (ok) { hi[i] = h; lo[i] = l; if (p[i] > h) e = 1; else if (p[i] < l) e = 0; }
      on[i] = e; part[i] = R.vol ? 0 : e;
      if (R.vol && e && i >= R.vol && p[i - R.vol] != null) { // plus une crypto bouge, plus la part est petite
        let m = 0, s = 0; for (let j = i - R.vol + 1; j <= i; j++) m += p[j] / p[j - 1] - 1; m /= R.vol;
        for (let j = i - R.vol + 1; j <= i; j++) s += (p[j] / p[j - 1] - 1 - m) ** 2;
        part[i] = Math.min(1, R.cible / (Math.sqrt(s / (R.vol - 1) * 365) || 1));
      }
    }
    return { on, hi, lo, part };
  }
  // Rejoue la règle du jour a au jour b. « frein » : si la valeur tombe de ce pourcentage sous son plus haut,
  // le bot vend tout, attend 21 jours, puis reprend normalement.
  const REPOS = 21;
  function rejoue(P, G, a, b, cap, frais, frein) {
    const C = Object.keys(G), pos = {}, px = {}, ordres = [], courbe = []; let cash = cap, sommet = cap, reprise = -1, arrets = 0;
    const total = () => cash + Object.keys(pos).reduce((s, c) => s + pos[c].q * px[c], 0);
    const vend = (c, i, type) => { const v = pos[c].q * px[c]; cash += v * (1 - frais); ordres.push({ i, c, type, px: px[c], v, r: v * (1 - frais) / pos[c].mise - 1 }); delete pos[c]; };
    for (let i = a; i <= b; i++) {
      for (const c of C) if (P[c][i] != null) px[c] = P[c][i];
      for (const c of Object.keys(pos)) if (P[c][i] != null && !G[c].on[i]) vend(c, i, "Vente");
      let t = total(), retour = false;
      if (frein) {
        if (i === reprise) { sommet = t; retour = true; }
        sommet = Math.max(sommet, t);
        if (i >= reprise && t <= sommet * (1 - frein)) { for (const c of Object.keys(pos)) vend(c, i, "Frein"); reprise = i + REPOS; arrets++; t = total(); }
      }
      if (i >= reprise) {
        const n = C.filter(c => P[c][i] != null).length || 1;
        for (const c of C) if (!pos[c] && P[c][i] != null && G[c].on[i] && (i === a || retour || !G[c].on[i - 1])) {
          const v = Math.min(cash / (1 + frais), t * G[c].part[i] / n); if (!(v >= MIN)) continue;
          cash -= v * (1 + frais); pos[c] = { q: v / px[c], mise: v * (1 + frais), px: px[c], i }; ordres.push({ i, c, type: "Achat", px: px[c], v });
        }
      }
      courbe.push(total());
    }
    return { cash, pos, ordres, courbe, a, b, cap, arrets, reprise: reprise > b ? reprise - b : 0 };
  }
  // La référence : tout acheter à parts égales au jour a (ou Bitcoin seul pour les cryptos), puis ne plus toucher
  function garde(P, a, b, cap, seul) {
    const C = seul ? [seul] : Object.keys(P).filter(c => P[c][a] != null), o = []; let der = {};
    for (let i = a; i <= b; i++) o.push(C.reduce((s, c) => s + cap / C.length * (der[c] = P[c][i] ?? der[c]) / P[c][a], 0));
    return o;
  }
  function bilan(c, fin, T) {
    const v = fin != null ? c.courbe.concat(fin) : c.courbe, der = v[v.length - 1], jours = Math.round((T[c.b] - T[c.a]) / J); let mx = c.cap, chute = 0;
    for (const x of v) { mx = Math.max(mx, x); chute = Math.min(chute, x / mx - 1); }
    const f = c.ordres.filter(o => o.r != null);
    return { der, gain: der / c.cap - 1, an: jours > 300 ? (der / c.cap) ** (365 / jours) - 1 : null, chute, finis: f.length, gagnants: f.length ? f.filter(o => o.r > 0).length / f.length : null };
  }
  /* Machine à remonter le temps : on découpe le passé en morceaux de 21 jours, on en tire au hasard pour fabriquer
     10 000 futurs, avec les mêmes jours pour le bot et pour « garder ». Même graine, donc mêmes chiffres à chaque fois. */
  function machine(bot, ref, parAn, ans, prudent, N = 10000) {
    const n = bot.length - 1, L = 21, total = Math.round(parAn * ans), cumul = c => { const o = new Float64Array(n + 1); for (let i = 1; i <= n; i++) o[i] = o[i - 1] + Math.log(c[i] / c[i - 1]); return o; };
    const a = cumul(bot), b = cumul(ref), frein = c => { const g = Math.exp(c[n] / n * parAn) - 1; return prudent && g > 0 ? Math.log(1 + g / 2) / parAn - c[n] / n : 0; }, fa = frein(a), fb = frein(b);
    let graine = 19; const hasard = () => { graine = graine + 0x6D2B79F5 | 0; let t = Math.imul(graine ^ graine >>> 15, 1 | graine); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const pas = []; for (let r = total; r > 0; r -= L) pas.push(Math.min(L, r));
    const xa = pas.map(() => new Float64Array(N)), fin = new Float64Array(N); let mieux = 0;
    for (let k = 0; k < N; k++) {
      let x = 0, y = 0;
      for (let j = 0; j < pas.length; j++) { const l = pas[j], s = Math.floor(hasard() * (n - l + 1)); x += a[s + l] - a[s] + fa * l; y += b[s + l] - b[s] + fb * l; xa[j][k] = x; }
      fin[k] = y; if (x > y) mieux++;
    }
    const q = (t, p) => Math.exp(t[Math.min(N - 1, Math.floor(p * N))]), resume = t => { let g = 0, p = 0; for (const v of t) { if (v > 0) g++; if (v < Math.log(.8)) p++; } return { gain: g / N, perte: p / N, bas: q(t, .05), milieu: q(t, .5), haut: q(t, .95) }; };
    xa.forEach(t => t.sort()); fin.sort(); let d = 0;
    return { bot: resume(xa[xa.length - 1]), garder: resume(fin), mieux: mieux / N, jours: pas.map(l => d += l), bandes: xa.map(t => [.05, .25, .5, .75, .95].map(p => q(t, p))) };
  }
  // Ce qui s'est vraiment passé : part des périodes de même durée finies en gain
  function vraies(c, parAn, ans) { const l = Math.round(parAn * ans); let g = 0, t = 0; for (let i = l; i < c.length; i++) { t++; if (c[i] > c[i - l]) g++; } return t ? g / t : null; }
  window.JB_BOT = { BOTS, signaux, rejoue, garde, bilan, machine, vraies };
  if (typeof document === "undefined") return;


  /* ---------- données : cryptos en direct chez Hyperliquid ; ETF, matières et actions par le robot du soir (branche « prix ») ---------- */
  const SOURCE = "https://raw.githubusercontent.com/jokkair91-cmd/jack-world/prix/", X = {}; // X[bot] = { T, P, C, G, direct, connecte }
  const CLE_R = "jackbours-bots-reglages"; let R0 = {}; try { R0 = JSON.parse(localStorage.getItem(CLE_R)) || {}; } catch (e) { }
  const reglages = { frein: R0.frein || {}, mise: R0.mise || {}, vu: R0.vu || 0 }, vuAvant = reglages.vu; let infos = null;
  const sauveReglages = () => outils.ecrire(CLE_R, reglages);
  let outils = null, minuteur = null, essais = {}, choisi = {}, nbOrdres = 6, crypto0 = 0, occupeCrypto = false;
  try {
    essais = JSON.parse(localStorage.getItem(CLE)) || {};
    if (!essais.crypto) { const v = JSON.parse(localStorage.getItem("jackbours-bot-v1")); if (v) essais.crypto = v; } // essai commencé quand il n'y avait qu'un bot
    if (!essais.crypto) { const v = JSON.parse(localStorage.getItem("jackdesk2")); if (v && v.live) essais.crypto = { cap: v.cap, jour: v.live.S.fait }; } // ou dans Jack Desk
  } catch (e) { }
  const dernier = x => x.T.length - 1;
  function avant(x, t) { let i = dernier(x); while (i > 0 && x.T[i] > t) i--; return i; } // dernière clôture à la date t
  function apres(x, t) { const i = x.T.findIndex(y => y >= t); return i < 0 ? dernier(x) : i; }
  function calcule(id) { const x = X[id]; x.C = Object.keys(BOTS[id].noms); x.G = Object.fromEntries(x.C.map(c => [c, signaux(x.P[c], BOTS[id].regle, x.T)])); }
  const attentes = {};
  function charge(id) { return attentes[id] || (attentes[id] = (id === "crypto" ? chargeCrypto() : chargePrix(id)).catch(e => { delete attentes[id]; throw e; })); }
  function chargeCrypto() {
    return new Promise((ok, ko) => {
      const s = document.createElement("script"); s.src = "donnees-bot.js"; s.onerror = ko;
      s.onload = () => { const D = window.JB_BOT_DONNEES; crypto0 = D.p.BTC.length - 1; X.crypto = { P: D.p, T: D.p.BTC.map((_, i) => D.t0 + i * J), t0: D.t0, rang: D.rang, direct: {}, connecte: false }; calcule("crypto"); ok(); };
      document.head.appendChild(s);
    });
  }
  async function chargePrix(id) {
    const lit = async (u, o) => { const r = await fetch(u, o); if (!r.ok) throw 0; return r.json(); };
    let d; try { d = await lit(SOURCE + id + ".json", { signal: AbortSignal.timeout(12000) }); } catch (e) { d = await lit("prix/" + id + ".json"); }
    const t0 = Date.parse(d.debut); X[id] = { P: d.prix, T: d.jours.map(j => t0 + j * J), direct: {} };
    X[id].connecte = Date.now() - X[id].T[X[id].T.length - 1] < 6 * J; calcule(id);
  }
  async function enDirect() {
    const x = X.crypto; if (occupeCrypto || !x) return; occupeCrypto = true;
    try {
      const now = Date.now(), t0 = x.t0, P = x.P, rep = await Promise.allSettled(x.C.map(async c => {
        const r = await fetch("https://api.hyperliquid.xyz/info", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ type: "candleSnapshot", req: { coin: c, interval: "1d", startTime: t0 + (crypto0 - 5) * J, endTime: now } }), signal: AbortSignal.timeout(12000) });
        if (!r.ok) throw 0; return [c, await r.json()];
      }));
      const bons = rep.filter(r => r.status === "fulfilled" && r.value[1].length).map(r => r.value);
      if (!bons.some(b => b[0] === "BTC")) throw 0;
      const n = Math.floor((now - t0) / J); for (const c of x.C) while (P[c].length < n) P[c].push(null);
      for (const [c, k] of bons) for (const b of k) { const i = Math.round((b.t - t0) / J); if (i >= n) x.direct[c] = +b.c; else if (i > crypto0) P[c][i] = +b.c; }
      for (const c of x.C) for (let i = crypto0 + 1; i < n; i++) if (P[c][i] == null && P[c][i + 1] != null) P[c][i] = P[c][i - 1];
      x.T = P.BTC.map((_, i) => t0 + i * J); calcule("crypto"); x.connecte = true;
    } catch (e) { x.connecte = false; }
    occupeCrypto = false;
  }

  /* ---------- outils d'affichage ---------- */
  const nb = (x, d = 0) => (Math.abs(x) < .5 / 10 ** d ? 0 : x).toLocaleString("fr-FR", { minimumFractionDigits: d, maximumFractionDigits: d });
  const pc = (x, d = 0) => x == null ? "–" : (Math.abs(x * 100) < .5 / 10 ** d ? "" : x > 0 ? "+" : "−") + nb(Math.abs(x * 100), d) + "\u00a0%", cl = x => x > 0 ? "hausse" : x < 0 ? "baisse" : "";
  const jourLong = t => new Date(t).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
  const liste = a => a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " et " + a[a.length - 1];
  const majuscule = s => s.charAt(0).toUpperCase() + s.slice(1);

  // Tout ce qu'il faut savoir sur un bot, calculé une fois par affichage
  function bilanBot(id) {
    const B = BOTS[id], x = X[id], { P, G, T, C } = x, i = dernier(x), prixDe = c => x.direct[c] || P[c][i];
    const prix = v => (v >= 1000 ? nb(v) : v.toLocaleString("fr-FR", { maximumSignificantDigits: 5 })) + "\u00a0" + B.devise, argent = (v, d = 0) => nb(v, d) + "\u00a0" + B.devise;
    const m = B.regle.type === "moyenne";
    const etats = C.map(c => {
      const g = G[c]; if (P[c][i] == null) return [c, "Pas de prix", "", ""];
      if (g.on[i]) return [c, g.on[i - 1] ? "Garde" : "Achète", "hausse", m ? "Vend si le mois finit sous " + prix(g.lo[i]) : "Vend sous " + prix(g.lo[i])];
      return [c, g.on[i - 1] ? "Vend" : "Attend", g.on[i - 1] ? "baisse" : "", m ? "Achète si le mois finit au-dessus de " + prix(g.hi[i]) : "Achète au-dessus de " + prix(g.hi[i])];
    });
    const dit = e => etats.filter(s => s[1] === e).map(s => B.noms[s[0]]), at = dit("Attend");
    const faits = [["Achète", "il achète"], ["Vend", "il vend"], ["Garde", "il garde"]].map(([e, v]) => dit(e).length && `${v} ${dit(e).length === C.length ? "tout" : liste(dit(e))}`).filter(Boolean);
    const phrase = !faits.length ? "il attend, rien ne remplit ses conditions d’achat" : faits.join(", ") + (at.length ? `, et il attend pour ${at.length > 3 ? "les " + at.length + " autres" : liste(at)}` : "");
    const a0 = apres(x, Date.parse(B.debut)), frein = reglages.frein[id] || 0, passe = rejoue(P, G, a0, i, 10000, B.regle.frais, frein), bp = bilan(passe, null, T), gp = garde(P, a0, i, 10000, B.seul), bg = bilan({ ...passe, courbe: gp, ordres: [] }, null, T);
    const iv = apres(x, Date.parse(B.vu)), neuf = T[iv] >= Date.parse(B.vu) && i - iv > 5 ? rejoue(P, G, iv, i, 10000, B.regle.frais, frein) : null, bn = neuf && bilan(neuf, null, T), gn = neuf && garde(P, iv, i, 1, B.seul).at(-1) - 1;
    // essai en direct
    const E = essais[id]; let S = null, v, bl, gl, courbeG, a;
    if (E) {
      a = avant(x, E.jour); S = rejoue(P, G, a, i, E.cap, B.regle.frais, frein);
      v = S.cash + Object.keys(S.pos).reduce((t, c) => t + S.pos[c].q * (prixDe(c) || S.pos[c].px), 0); bl = bilan(S, v, T); courbeG = garde(P, a, i, E.cap, B.seul);
      if (B.seul && x.direct[B.seul]) courbeG.push(E.cap * x.direct[B.seul] / P[B.seul][a]); else courbeG.push(courbeG.at(-1)); gl = courbeG.at(-1) / E.cap - 1;
    }
    const jours = E ? Math.max(0, Math.floor((Date.now() - T[a]) / J)) : 0, mur = E && jours >= B.preuve.jours, non = "pas commencé";
    const cond = [
      [`Mieux que garder sur le passé`, bp.an > bg.an, `${pc(bp.an)} par an contre ${pc(bg.an)}`],
      [`${B.preuve.jours} jours d’essai en direct`, mur, E ? `${jours} sur ${B.preuve.jours}` : non],
      [`${B.preuve.trades} opérations terminées`, E && bl.finis >= B.preuve.trades, E ? `${bl.finis} sur ${B.preuve.trades}` : non],
      ["En gain, frais compris", mur && bl.gain > 0, E ? pc(bl.gain, 1) : non],
      ["Mieux que garder en direct", mur && bl.gain > gl, E ? `${pc(bl.gain, 1)} contre ${pc(gl, 1)}` : non],
      ["Chute moins forte que la pire du passé", mur && bl.chute > bp.chute, E ? `${pc(bl.chute, 1)}, limite ${pc(bp.chute)}` : non]];
    return { id, B, x, P, G, T, C, i, frein, prix, argent, prixDe, etats, dit, phrase, a0, passe, bp, gp, bg, bn, gn, iv, E, S, v, bl, gl, courbeG, a, cond, score: cond.filter(c => c[1]).length };
  }

  const mc = {}; let mcAns = 1, mcPrudent = false;
  function futurs(r, ans, prudent) { // calculé une fois par jour de prix
    const cle = [r.id, r.i, ans, prudent, r.frein].join("|"); if (mc[cle]) return mc[cle];
    const parAn = (r.i - r.a0) / ((r.T[r.i] - r.T[r.a0]) / J / 365.25);
    return mc[cle] = Object.assign(machine(r.passe.courbe, r.gp, parAn, ans, prudent), { vrai: vraies(r.passe.courbe, parAn, ans) });
  }
  const sur100 = x => (x > .99 && x < 1 ? "plus de 99" : x > 0 && x < .005 ? "moins de 1" : Math.round(x * 100)) + "\u00a0sur\u00a0100";

  /* ---------- graphiques ---------- */
  function toile(cv) {
    const dpr = devicePixelRatio || 1, w = cv.clientWidth, h = cv.clientHeight; if (!w) return null; cv.width = w * dpr; cv.height = h * dpr;
    const g = cv.getContext("2d"), st = getComputedStyle(document.body); g.scale(dpr, dpr); g.font = "12px 'Plus Jakarta Sans', system-ui, sans-serif"; g.textBaseline = "middle";
    return { g, w, h, k: n => st.getPropertyValue(n).trim(), trace(s, c, l, d, XX, Y) { g.strokeStyle = c; g.lineWidth = l; g.setLineDash(d); g.beginPath(); let on = 0; s.forEach((v, i) => { if (v == null) { on = 0; return; } on ? g.lineTo(XX(i), Y(v)) : g.moveTo(XX(i), Y(v)); on = 1; }); g.stroke(); g.setLineDash([]); } };
  }
  function courbe(cv, s1, s2, a, cap, r) { // échelle log : +10 % a la même hauteur partout
    const c = toile(cv); if (!c) return; const { g, w, h, k } = c, v = s1.concat(s2).filter(x => x != null), R = 74; let hi = Math.log(Math.max(...v)), lo = Math.log(Math.min(...v)); const m = Math.max((hi - lo) * .06, .004); hi += m; lo -= m;
    const Y = x => 6 + (hi - Math.log(x)) / (hi - lo) * (h - 34), XX = i => i / Math.max(1, s1.length - 1) * (w - R);
    g.fillStyle = k("--doux"); g.strokeStyle = k("--bord"); const reperes = (hi - lo) > 1 ? [.25, .5, 1, 2, 5, 10, 20, 50, 100].map(x => x * cap) : [Math.exp(hi - m), cap, Math.exp(lo + m)];
    let yp = -99; for (const x of reperes.filter(x => Math.log(x) <= hi && Math.log(x) >= lo).sort((p, q) => q - p)) { const y = Y(x); if (Math.abs(y - yp) < 14) continue; yp = y; g.beginPath(); g.moveTo(0, y); g.lineTo(w - R, y); g.stroke(); g.fillText(r.argent(x), w - R + 6, y); }
    if (s1.length > 700) { g.textAlign = "center"; const y0 = new Date(r.T[a]).getUTCFullYear() + 1, y1 = new Date(r.T[r.i]).getUTCFullYear(), pas = Math.ceil((y1 - y0 + 1) / Math.max(2, Math.floor((w - R) / 62))); for (let y = y0; y <= y1; y += pas) g.fillText(y, XX(apres(r.x, Date.UTC(y, 0, 1)) - a), h - 10); }
    else { g.fillText(jourLong(r.T[a]), 0, h - 10); g.textAlign = "right"; g.fillText("aujourd’hui", w - R, h - 10); }
    c.trace(s2, k("--doux"), 1.4, [5, 4], XX, Y); c.trace(s1, k("--jaune"), 2.4, [], XX, Y);
  }
  function eventail(cv, m, cap, r) {
    const c = toile(cv); if (!c) return; const { g, w, h, k } = c, R = 74, B = [[1, 1, 1, 1, 1], ...m.bandes], D = [0, ...m.jours], n = D[D.length - 1]; let hi = Math.log(Math.max(...B.map(b => b[4]))), lo = Math.log(Math.min(...B.map(b => b[0]))); const e = (hi - lo) * .05; hi += e; lo -= e;
    const Y = x => 6 + (hi - Math.log(x)) / (hi - lo) * (h - 34), XX = i => D[i] / n * (w - R);
    const bande = (p, q, o) => { g.globalAlpha = o; g.fillStyle = k("--jaune"); g.beginPath(); B.forEach((b, i) => g[i ? "lineTo" : "moveTo"](XX(i), Y(b[q]))); for (let i = B.length - 1; i >= 0; i--) g.lineTo(XX(i), Y(B[i][p])); g.fill(); g.globalAlpha = 1; };
    bande(0, 4, .16); bande(1, 3, .26);
    c.trace(B.map(() => 1), k("--doux"), 1.2, [5, 4], XX, Y); c.trace(B.map(b => b[2]), k("--jaune"), 2.6, [], XX, Y);
    g.fillStyle = k("--doux"); let yp = []; for (const x of [B[B.length - 1][2], B[B.length - 1][4], B[B.length - 1][0], 1]) { const y = Y(x); if (yp.some(z => Math.abs(z - y) < 14)) continue; yp.push(y); g.fillText(r.argent(x * cap), w - R + 6, y); }
    g.fillText("aujourd’hui", 0, h - 10); g.textAlign = "right"; g.fillText("dans " + mcAns + (mcAns > 1 ? " ans" : " an"), w - R, h - 10);
  }
  function graphActif(cv, r, s0) {
    const c = toile(cv); if (!c) return; const { g, w, h, k } = c, n = r.B.fenetre, a = Math.max(0, r.i - n + 1), s = f => f.slice(a, r.i + 1), p = s(r.P[s0]), H = s(r.G[s0].hi), L = s(r.G[s0].lo), on = s(r.G[s0].on), v = [...p, ...H, ...L].filter(x => x != null), mx = Math.max(...v), mn = Math.min(...v), R = 82, N = p.length;
    const XX = i => i / (N - 1) * (w - R), Y = x => 8 + (mx - x) / (mx - mn || 1) * (h - 34);
    g.fillStyle = k("--vert-fond"); for (let i = 0, d = -1; i < N; i++) { if (on[i] && d < 0) d = i; if (d >= 0 && (!on[i] || i === N - 1)) { g.fillRect(XX(d), 0, XX(i) - XX(d), h - 24); d = -1; } }
    g.fillStyle = k("--doux"); for (const y of [mx, (mx + mn) / 2, mn]) g.fillText(r.prix(y), w - R + 6, Y(y)); g.fillText(jourLong(r.T[a]), 0, h - 8); g.textAlign = "right"; g.fillText(jourLong(r.T[r.i]), w - R, h - 8);
    if (r.B.regle.type === "moyenne") c.trace(H, k("--jaune"), 1.8, [5, 4], XX, Y); else { c.trace(H, k("--vert"), 1.6, [5, 4], XX, Y); c.trace(L, k("--rouge"), 1.6, [5, 4], XX, Y); }
    c.trace(p, k("--texte"), 2.2, [], XX, Y);
  }

  /* ---------- ce qui bouge, ce qui approche, combien acheter ---------- */
  const heureCloture = r => r.id === "crypto" ? J : J * .9; // la clôture arrive en fin de journée
  function mouvements(r, depuis) {
    const o = []; for (let i = r.i; i > 0 && r.T[i] >= depuis; i--) for (const c of r.C) { const g = r.G[c].on; if (g[i] !== g[i - 1] && r.P[c][i] != null) o.push({ t: r.T[i], nom: r.B.noms[c], id: r.id, bot: r.B.nom, achat: g[i] === 1, neuf: vuAvant && r.T[i] + heureCloture(r) > vuAvant }); }
    return o;
  }
  function bientot(r) {
    const moy = r.B.regle.type === "moyenne"; let fin = ""; if (moy) { let t = r.T[r.i], m = mois(t); while (mois(jourSuivant(t)) === m) t = jourSuivant(t); fin = jourLong(t); }
    return r.C.filter(c => r.P[c][r.i] != null && r.G[c].hi[r.i] != null).map(c => { const on = r.G[c].on[r.i], p = r.prixDe(c), s = on ? r.G[c].lo[r.i] : r.G[c].hi[r.i]; return { id: r.id, c, nom: r.B.noms[c], bot: r.B.nom, achat: !on, ecart: on ? s / p - 1 : s / p - 1, seuil: r.prix(s), fin, pres: Math.abs(s / p - 1), deja: on ? p < s : p > s }; }).filter(b => b.pres < .04 || (b.deja && b.pres < .15));
  }
  function panier(r, mise) { // ce que le bot aurait aujourd'hui, avec des parts entières (sauf cryptos)
    const f = r.B.regle.frais, n = r.C.filter(c => r.P[c][r.i] != null).length || 1;
    const l = r.C.filter(c => r.G[c].on[r.i] && r.G[c].part[r.i]).map(c => { const px = r.prixDe(c), cible = mise * r.G[c].part[r.i] / n, brut = cible / (px * (1 + f)), q = r.id === "crypto" ? (cible < MIN ? 0 : brut) : Math.floor(brut); return { c, px, cible, q, cout: q * px, min: r.id === "crypto" ? MIN / (r.G[c].part[r.i] / n) : px * (1 + f) / (r.G[c].part[r.i] / n) }; });
    const cout = l.reduce((s, x) => s + x.cout, 0), frais = cout * f; return { l, cout, frais, reste: mise - cout - frais, min: l.length ? Math.max(...l.map(x => x.min)) : 0 };
  }
  const propre = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  function presse(c, nom) {
    const l = ((infos && infos[c]) || []).filter(a => Date.now() / 1000 - a.d < 21 * 86400 && /^https:\/\/news\.google\.com\//.test(a.l));
    return l.length ? `<h3 class="bot-titre">Dans la presse : ${nom}</h3><ul class="bot-presse">${l.map(a => `<li><a href="${propre(a.l)}" target="_blank" rel="noopener noreferrer">${propre(a.t)}</a><small>${propre(a.s)}, ${jourLong(a.d * 1000)}</small></li>`).join("")}</ul><p class="doux petit">Pour comprendre ce qui se passe. Le bot, lui, ne regarde que les prix.</p>` : "";
  }

  const onglets = id => id === "trader" || id === "outils" ? "" : `<nav class="bot-onglets" aria-label="Les bots">${[["", "Tous les bots"], ...Object.keys(BOTS).map(k => [k, BOTS[k].court])].map(([k, t]) => `<a href="#/${k}" ${k === (id || "") ? `class="on" aria-current="page"` : ""}>${t}</a>`).join("")}</nav>`;
  window.JB_BOT.k = { toileCourbe: courbe, X, charge, enDirect, avant, nb, pc, cl, jourLong, propre, toile, SOURCE, onglets };

  /* ---------- page d'ensemble ---------- */
  const borne = v => Math.round(Math.min(1e7, Math.max(50, +v || 1000)));
  const garder = r => r.B.seul ? "Bitcoin gardé" : "Tout garder";
  function pointDuJour(prets) {
    if (!prets.length) return "";
    const mv = prets.flatMap(r => mouvements(r, Date.now() - 8 * J)).sort((a, b) => b.t - a.t), bi = prets.flatMap(bientot).sort((a, b) => (b.deja - a.deja) || a.pres - b.pres).slice(0, 6), manque = prets.filter(r => !r.E && r.x.connecte), neufs = mv.filter(m => m.neuf).length;
    return `<section class="carte"><h2>Le point du jour</h2>
      <div class="bot-jour"><div><h3>Ce qu’ils ont fait ces 7 derniers jours</h3>${neufs ? `<p class="bot-neufs">${neufs} ${neufs > 1 ? "nouveautés" : "nouveauté"} depuis ta dernière visite</p>` : ""}
        ${mv.length ? `<ul class="bot-fil">${mv.slice(0, 8).map(m => `<li><a href="#/${m.id}"><b class="${m.achat ? "hausse" : "baisse"}">${m.achat ? "Acheté" : "Vendu"}</b><span>${m.nom}<small>${m.bot}, ${jourLong(m.t)}</small></span>${m.neuf ? `<em>nouveau</em>` : ""}</a></li>`).join("")}</ul>${mv.length > 8 ? `<p class="doux petit">Et ${mv.length - 8} autres.</p>` : ""}` : `<p class="doux">Rien. Pas d’achat ni de vente, il n’y a rien à faire.</p>`}</div>
      <div><h3>À surveiller</h3>${bi.length ? `<ul class="bot-fil">${bi.map(b => `<li><a href="#/${b.id}" data-va="${b.c}"><b>${b.achat ? "Achat" : "Vente"}</b><span>${b.nom}<small>${b.fin ? `${b.deja ? "prévu" : "possible"}${b.deja ? "e" : ""}`.replace("prévue", b.achat ? "prévu" : "prévue") + ` le ${b.fin}, ${b.achat ? "au-dessus" : "au-dessous"} de ${b.seuil}` : `${b.achat ? "si le prix monte" : "si le prix baisse"} de ${pc(b.pres, 1).slice(1)}`}</small></span></a></li>`).join("")}</ul>` : `<p class="doux">Aucun marché n’est proche d’un achat ou d’une vente.</p>`}</div></div>
      ${manque.length ? `<form id="b-tous" class="bot-form"><label class="champ">Capital fictif pour chaque bot<input id="b-captous" type="number" min="50" max="10000000" step="1" inputmode="numeric" value="1000"></label><button class="btn principal">${manque.length === 4 ? "Démarrer les 4 essais" : manque.length > 1 ? `Démarrer les ${manque.length} essais qui manquent` : `Démarrer l’essai du ${manque[0].B.nom}`}</button></form>` : ""}
    </section>`;
  }
  /* Les quatre bots ensemble : 10 000 € fictifs partagés en quatre au début de la période, rejoués sur les vrais prix */
  let periode = 30; const PERIODES = [[7, "1S", "une semaine"], [30, "1M", "un mois"], [365, "1A", "un an"]], DEPART = 10000;
  function parBot(r, t0, t1) { // valeur du bot et de « garder », 1 au jour t0
    const v = [], g = [], b = Math.max(r.a0, avant(r.x, t0)) - r.a0; for (let t = t0; t <= t1; t += J) { const i = Math.max(r.a0, avant(r.x, t)) - r.a0; v.push(r.passe.courbe[i] / r.passe.courbe[b]); g.push(r.gp[i] / r.gp[b]); } return { v, g };
  }
  function ensemble(prets) {
    const t1 = Math.max(...prets.map(r => r.T[r.i])), t0 = t1 - periode * J, S = prets.map(r => parBot(r, t0, t1)), somme = k => S[0].v.map((_, i) => S.reduce((s, x) => s + DEPART / S.length * x[k][i], 0));
    return { t0, t1, S, vieux: prets.filter(r => t1 - r.T[r.i] > 6 * J), v: somme("v"), g: somme("g") };
  }
  const euros = (v, d = 0) => nb(v, d) + "\u00a0€";
  function aire(cv, s, s2, t0, t1) {
    const c = toile(cv); if (!c) return; const { g, w, h, k } = c, L = 66, B = 26, v = s.concat(s2); let hi = Math.max(...v), lo = Math.min(...v); const brut = Math.max(hi - lo, hi * .004) / 4, e = 10 ** Math.floor(Math.log10(brut)), pas = [1, 2, 2.5, 5, 10].find(x => x * e >= brut) * e; hi = Math.ceil(hi / pas) * pas; lo = Math.floor(lo / pas) * pas; if (hi === lo) hi += pas;
    const X0 = i => L + i / Math.max(1, s.length - 1) * (w - L - 8), Y = x => 10 + (hi - x) / (hi - lo) * (h - B - 14);
    g.strokeStyle = k("--bord"); g.fillStyle = k("--doux"); g.textAlign = "right"; for (let x = lo; x <= hi + pas / 9; x += pas) { const y = Math.round(Y(x)) + .5; g.beginPath(); g.moveTo(L, y); g.lineTo(w, y); g.stroke(); g.fillText(euros(x), L - 10, y); }
    g.textAlign = "left"; g.fillText(jourLong(t0), L, h - 8); g.textAlign = "right"; g.fillText(jourLong(t1), w - 2, h - 8);
    const d = g.createLinearGradient(0, Y(Math.max(...s)), 0, h - B); d.addColorStop(0, k("--jaune")); d.addColorStop(1, k("--jaune") + "18"); g.globalAlpha = .45; g.fillStyle = d; g.beginPath(); g.moveTo(X0(0), h - B - 4); s.forEach((x, i) => g.lineTo(X0(i), Y(x))); g.lineTo(X0(s.length - 1), h - B - 4); g.fill(); g.globalAlpha = 1;
    c.trace(s2, k("--doux"), 1.5, [5, 4], X0, Y); g.lineJoin = "round"; c.trace(s, k("--jaune"), 3, [], X0, Y); g.fillStyle = k("--texte"); g.beginPath(); g.arc(X0(s.length - 1), Y(s.at(-1)), 5.5, 0, 7); g.fill();
  }
  function mini(cv, s) {
    const c = toile(cv); if (!c) return; const { g, w, h, k } = c, hi = Math.max(...s), lo = Math.min(...s), plat = hi - lo < 1e-6, X0 = i => i / Math.max(1, s.length - 1) * w, Y = x => plat ? h / 2 : 5 + (hi - x) / (hi - lo) * (h - 16), col = k(plat || Math.abs(s.at(-1) - 1) < 5e-4 ? "--doux" : s.at(-1) > 1 ? "--vert" : "--rouge");
    const d = g.createLinearGradient(0, 0, 0, h); d.addColorStop(0, col); d.addColorStop(1, col + "00"); g.globalAlpha = .4; g.fillStyle = d; g.beginPath(); g.moveTo(0, h); s.forEach((x, i) => g.lineTo(X0(i), Y(x))); g.lineTo(w, h); g.fill(); g.globalAlpha = 1; g.lineJoin = "round"; c.trace(s, col, 2.6, [], X0, Y);
  }
  const ICONES = { crypto: '<circle cx="12" cy="12" r="9"/><path d="M9.500 7.500v9M9.500 7.500h3.300a2.200 2.200 0 0 1 0 4.500H9.500h3.800a2.250 2.250 0 0 1 0 4.500H9.500M11 5.800v1.700M11 16.500v1.700"/>', etf: '<path d="m12 3 9 4.700-9 4.700-9-4.700zM3 12.300l9 4.700 9-4.700M3 16.800l9 4.700 9-4.700"/>', matieres: '<path d="m9 5h6l1.700 5H7.300zM4 13.500h5.500L11 19H2.500zM14.500 13.500H20l1.500 5.500H13z"/>', actions: '<path d="M5 20v-6M10 20V9M15 20v-8M20 20V4"/>' };
  function dessineEnsemble(vue) {
    const ids = Object.keys(BOTS), R = ids.map(id => X[id] && bilanBot(id)), prets = R.filter(Boolean), mieux = prets.filter(r => r.cond[0][1]), moins = prets.filter(r => !r.cond[0][1]);
    const tout = prets.length === ids.length, z = tout ? ensemble(prets) : null, gain = z ? z.v.at(-1) / DEPART - 1 : 0, gainG = z ? z.g.at(-1) / DEPART - 1 : 0, nomP = PERIODES.find(p => p[0] === periode)[2], net = x => Math.abs(x) < 5e-4 ? 0 : x;
    const avis = !tout ? "Je regarde les prix, j’arrive." : !mieux.length ? "Sur le passé, aucun bot n’a rapporté plus que tout acheter et garder. Regarde aussi leurs pires chutes : c’est là qu’ils servent." : !moins.length ? "Sur le passé, les quatre bots ont rapporté plus que tout acheter et garder. Regarde aussi leurs pires chutes." : `Sur le passé, ${mieux.length > 1 ? liste(mieux.map(r => "le " + r.B.nom)) + " ont" : "seul le " + mieux[0].B.nom + " a"} rapporté plus que tout acheter et garder. Compare aussi les pires chutes.`;
    vue.innerHTML = `
      <div class="tb-titre"><h1>Tableau de bord</h1><span class="tb-puce"><svg viewBox="0 0 24 24" aria-hidden="true"><ellipse cx="13" cy="7" rx="7" ry="3"/><path d="M6 7v4c0 1.700 3.100 3 7 3s7-1.300 7-3V7M4 13.500V17c0 1.700 3.100 3 7 3 3 0 5.500-.800 6.500-2"/></svg>Argent fictif</span></div>
      <div class="tb-haut">
        <section class="carte tb-porte" aria-labelledby="tb-p"><div class="tb-ligne"><h2 id="tb-p">Portefeuille simulé</h2><div class="segm" role="group" aria-label="Période">${PERIODES.map(p => `<button type="button" data-p="${p[0]}" class="${p[0] === periode ? "on" : ""}" aria-pressed="${p[0] === periode}" aria-label="Sur ${p[2]}">${p[1]}</button>`).join("")}</div></div>
          ${z ? `<div class="tb-valeur"><b>${euros(z.v.at(-1))}</b><span class="tag-gain ${cl(net(gain))}">${pc(gain, 2)}</span></div>
          <canvas id="e-courbe" class="tb-courbe" role="img" aria-label="Les quatre bots sur ${nomP} : ${pc(gain, 2)}. Tout garder : ${pc(gainG, 2)}."></canvas>
          <p class="bot-leg"><span><i class="bo"></i>Les 4 bots</span><span><i class="bt"></i>Tout garder, ${pc(gainG, 2)}</span></p>
          <p class="bot-note">${euros(DEPART)} partagés en quatre il y a ${nomP}, rejoués sur les vrais prix, frais compris. Le change du dollar n’est pas compté.${z.vieux.length ? ` ${z.vieux.map(r => r.B.court + " : derniers prix du " + jourLong(r.T[r.i])).join(", ")}, compté sans changement depuis.` : ""}</p>` : `<p class="doux tb-attente">Les prix arrivent…</p>`}
        </section>
        <section class="tb-lynx"><div><h2>Le conseil de Victor</h2><p>${avis}</p><button type="button" class="tb-lien" id="tb-va">Comparer les bots <span aria-hidden="true">→</span></button></div><img src="images/lynx-${!z ? "reflechit" : gain > 0 && gain > gainG ? "content" : gain < 0 ? "reflechit" : "explique"}-buste.webp" alt=""></section>
      </div>
      <h2 class="tb-sous">Mes bots</h2>
      <div class="tb-bots">${ids.map((id, k) => { const B = BOTS[id], r = R[k], g = z ? net(z.S[prets.indexOf(r)].v.at(-1) - 1) : 0; return `<a class="carte tb-bot" href="#/${id}"><span class="tb-nom"><i aria-hidden="true"><svg viewBox="0 0 24 24">${ICONES[id]}</svg></i><b>${B.court}</b></span>
        ${z && z.vieux.includes(r) ? `<span class="doux tb-vieux">Prix du ${jourLong(r.T[r.i])}, les nouveaux n’arrivent pas pour l’instant.</span>` : z ? `<canvas data-mini="${prets.indexOf(r)}" aria-hidden="true"></canvas><span class="tb-gain ${cl(g)}">${pc(g, 2)}</span>` : `<span class="doux">Les prix arrivent…</span>`}
        ${r ? `<span class="tb-fait">${majuscule(r.phrase)}.</span><span class="bot-bas"><span>${r.E ? `Ton essai : <b class="${cl(r.bl.gain)}">${pc(r.bl.gain, 1)}</b>` : "Essai pas commencé"}</span></span>` : ""}</a>`; }).join("")}</div>
      ${pointDuJour(prets)}
      ${tout ? `<section class="carte" id="comparer"><h2>Bot ou garder ?</h2><p class="bot-note">« Garder », c’est tout acheter le premier jour et ne plus rien faire. C’est l’adversaire à battre : si un bot rapporte moins, il n’a d’intérêt que s’il chute beaucoup moins fort et que ça compte pour toi.</p>
        <div class="table-defil"><table class="bot-table tb-table"><thead><tr><th scope="col">Le bot</th><th scope="col">Par an</th><th scope="col">En gardant</th><th scope="col">Pire chute</th><th scope="col">En gardant</th><th scope="col">Finir un an en gain</th><th scope="col">En gardant</th><th scope="col">Preuves</th></tr></thead><tbody>${prets.map(r => { const f = futurs(r, 1, false); return `<tr><td><a href="#/${r.id}">${r.B.nom}</a><small>${majuscule(r.B.quoi)}</small></td><td><b class="${cl(r.bp.an)}">${pc(r.bp.an)}</b></td><td>${pc(r.bg.an)}</td><td><b>${pc(r.bp.chute)}</b></td><td>${pc(r.bg.chute)}</td><td><b>${sur100(f.bot.gain)}</b></td><td>${sur100(f.garder.gain)}</td><td>${r.score} sur ${r.cond.length}</td></tr>`; }).join("")}</tbody></table></div>
        <p class="doux petit">Pour les cryptos, « garder » veut dire garder du Bitcoin. Périodes : cryptos depuis 2018, ETF depuis 2014, matières et actions depuis 2009. Frais compris. « Finir un an en gain » vient de 10\u00a0000 années fabriquées avec des morceaux de ce passé. Rien ne dit que la suite lui ressemblera.</p></section>` : ""}
      <div class="tb-suite">
        <a class="carte bot-carte at-trader" href="#/trader"><span class="bot-carte-tete"><b>Bot Trader</b><small>112 actions, et les 11 outils enchaînés tout seul</small></span><span>Chaque soir il cherche, prépare, vérifie, achète et vend. Tu vois chaque étape.</span></a>
        <a class="carte bot-carte at-trader" href="#/analyste"><span class="bot-carte-tete"><b>L’analyste</b><small>Pour ce que tu as déjà</small></span><span>Racheter, garder ou vendre, et combien remettre. Avec le bulletin de la semaine sur 112 actions.</span></a>
        <a class="carte bot-carte at-trader" href="#/labo"><span class="bot-carte-tete"><b>Le labo</b><small>Fabrique ton propre bot</small></span><span>Choisis les marchés, change les règles et regarde tout de suite ce que ça donne. Tu peux garder tes bots et les mettre à l’essai.</span></a>
      </div>
      <section class="carte"><h2>Les 11 outils, pour le faire toi-même</h2>${window.JB_ATELIER.carteOutils()}</section>
      <p class="avertissement">Argent fictif, vrais prix. Aucun bot n’est relié à un compte. Jack Desk sert à tester, ce n'est pas un conseil en investissement.</p>`;
    vue._traces = () => { if (!z || !vue.querySelector("#e-courbe")) return; aire(vue.querySelector("#e-courbe"), z.v, z.g, z.t0, z.t1); vue.querySelectorAll("[data-mini]").forEach(c => mini(c, z.S[+c.dataset.mini].v)); };
    vue._traces(); document.fonts && document.fonts.ready.then(() => vue._traces && vue._traces());
    vue.querySelectorAll("[data-p]").forEach(b => b.onclick = () => { periode = +b.dataset.p; const y = scrollY; dessineEnsemble(vue); scrollTo(0, y); vue.querySelector(`[data-p="${periode}"]`).focus({ preventScroll: true }); });
    vue.querySelector("#tb-va").onclick = () => { const c = vue.querySelector("#comparer"); if (c) c.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" }); };
    if (tout) { reglages.vu = Date.now(); sauveReglages(); }
    vue.querySelectorAll("[data-va]").forEach(a => a.addEventListener("click", () => { choisi[a.getAttribute("href").split("/").pop()] = a.dataset.va; }));
    const f = vue.querySelector("#b-tous"); if (f) f.onsubmit = e => { e.preventDefault(); const c = borne(vue.querySelector("#b-captous").value); prets.filter(r => !r.E && r.x.connecte).forEach(r => { essais[r.id] = { cap: c, jour: r.T[r.i] }; }); outils.ecrire(CLE, essais); const y = scrollY; dessineEnsemble(vue); scrollTo(0, y); };
  }

  /* ---------- page d'un bot ---------- */
  function sectionPanier(r) {
    const { B, prix, argent, id } = r, mise = reglages.mise[id] || (r.E ? r.E.cap : 1000), p = panier(r, mise), entier = id !== "crypto", achete = p.l.some(x => x.q);
    return `<section class="carte"><h2>Combien ça ferait avec ton argent</h2>
      <form id="b-mise" class="bot-form"><label class="champ">Somme en ${B.monnaie}<input id="b-somme" type="number" min="50" max="10000000" step="1" inputmode="numeric" value="${mise}"></label><button class="btn">Calculer</button></form>
      ${!p.l.length ? `<p>Aujourd’hui, le bot ne possède rien : il garderait tes ${argent(mise)} de côté.</p>` : `<p>Voilà ce que le bot aurait aujourd’hui avec ${argent(mise)}${entier ? ", en achetant des parts entières" : ""}.</p>
      <div class="table-defil"><table class="bot-table"><thead><tr><th>Quoi</th><th>Prix</th><th>${entier ? "Parts" : "Quantité"}</th><th>Ça coûte</th></tr></thead><tbody>${p.l.map(x => `<tr><td>${B.noms[x.c]}</td><td>${prix(x.px)}</td><td>${entier ? nb(x.q) : x.q ? x.q.toLocaleString("fr-FR", { maximumSignificantDigits: 4 }) : "0"}</td><td>${x.q ? argent(x.cout, 2) : `<span class="doux">pas assez</span>`}</td></tr>`).join("")}
        <tr class="bot-total"><td>Total, avec ${argent(p.frais, 2)} de frais</td><td></td><td></td><td>${argent(p.cout + p.frais, 2)}</td></tr><tr><td>De côté</td><td></td><td></td><td>${argent(p.reste, 2)}</td></tr></tbody></table></div>
      ${p.l.some(x => !x.q) ? `<p class="bot-note">${achete ? "Une partie ne passe pas" : "Rien ne passe"} : il faudrait environ ${argent(Math.ceil(p.min / 50) * 50)} pour ${p.l.length > 1 ? "tout acheter" : "l’acheter"}${entier ? " en parts entières" : ""}.</p>` : ""}
      <p class="doux petit">Le bot a acheté à d’autres dates et à d’autres prix que ceux d’aujourd’hui. C’est un calcul, pas un conseil d’achat. Certains courtiers prennent aussi un minimum par ordre.</p>`}
    </section>`;
  }
  function sectionFrein(r) {
    const L = [0, .1, .15, .2].map(f => { const s = f === r.frein ? r.passe : rejoue(r.P, r.G, r.a0, r.i, 10000, r.B.regle.frais, f); return { f, s, b: bilan(s, null, r.T) }; }), nom = f => f ? pc(-f) : "Sans frein", base = L[0].b, bon = L.slice(1).filter(l => l.b.an >= base.an - .0005 && l.b.chute > base.chute + .005);
    return `<section class="carte"><h2>Le frein de sécurité</h2>
      <p>Si le bot perd trop depuis son plus haut, il vend tout et se repose 21 jours. ${bon.length ? `Sur le passé, le frein à ${liste(bon.map(l => nom(l.f)))} aurait un peu aidé ce bot.` : "Sur le passé, aucun réglage n’aurait aidé ce bot : il vend souvent au plus bas et rate la remontée."}</p>
      <div class="bot-choix"><div class="segm" role="group" aria-label="Frein de sécurité">${L.map(l => `<button type="button" data-securite="${l.f}" class="${l.f === r.frein ? "on" : ""}" aria-pressed="${l.f === r.frein}">${nom(l.f)}</button>`).join("")}</div></div>
      <div class="table-defil"><table class="bot-table bot-face"><thead><tr><th>Réglage</th><th>Par an</th><th>Pire chute</th><th>Arrêts</th></tr></thead><tbody>${L.map(l => `<tr class="${l.f === r.frein ? "bot-actif" : ""}"><td>${nom(l.f)}</td><td class="${cl(l.b.an)}">${pc(l.b.an, 1)}</td><td>${pc(l.b.chute)}</td><td>${l.s.arrets}</td></tr>`).join("")}</tbody></table></div>
      <p class="doux petit">Ton choix s’applique à ton essai et à tous les chiffres de cette page. La chute peut dépasser le réglage : le bot ne décide qu’une fois par jour, et plusieurs arrêts peuvent se suivre.</p></section>`;
  }
  function dessineBot(vue, id) {
    const r = bilanBot(id), { B, T, C, i, prix, argent, E, S, bl, bp, bg } = r, sel = choisi[id] || (choisi[id] = C[0]), moy = B.regle.type === "moyenne", ok = r.x.connecte, refCap = majuscule(B.ref), m = futurs(r, mcAns, mcPrudent), mise = E ? E.cap : 1000, duree = mcAns > 1 ? mcAns + " ans" : "1 an";
    const ans = []; for (let y = new Date(T[r.a0]).getUTCFullYear(); y <= new Date(T[i]).getUTCFullYear(); y++) { const d = Math.max(r.a0, avant(r.x, Date.UTC(y, 0, 1) - 1)), f = Math.max(d, avant(r.x, Date.UTC(y + 1, 0, 1) - 1)); if (f > d) ans.push([y, r.passe.courbe[f - r.a0] / r.passe.courbe[d - r.a0] - 1, r.gp[f - r.a0] / r.gp[d - r.a0] - 1]); }
    const ordres = E ? [...S.ordres].reverse() : [], quand = id === "crypto" && ok ? "Aujourd’hui" : "Au " + jourLong(T[i]);
    vue.innerHTML = `
      ${onglets(id)}
      <h1>${B.nom}</h1>
      ${outils.jack(`${quand}, ${r.phrase}.<br><span class="doux">Il suit ${B.quoi} avec de l’argent fictif et décide une fois par ${moy ? "mois" : "jour"}.${id === "crypto" ? "" : " Les prix arrivent chaque soir de semaine."}${ok ? "" : " Les derniers prix n’arrivent pas pour l’instant."}</span>`, "", r.dit("Achète").length || r.dit("Garde").length ? "hausse" : "reflechit")}
      <div class="bot-haut">
        <section class="carte"><h2>Ton essai en direct</h2>
          ${E ? `<div class="gros-chiffre ${cl(bl.gain)}">${argent(r.v, 2)}</div>
          <div class="ligne-perf"><span class="${cl(bl.gain)}">${pc(bl.gain, 1)}</span> pour le bot, <span class="${cl(r.gl)}">${pc(r.gl, 1)}</span> pour ${B.ref}</div>
          <p class="doux">Départ ${argent(E.cap)} fictifs, le ${jourLong(T[r.a])}. Reviens quand tu veux, les jours manqués sont rattrapés.</p>
          ${S.courbe.length > 2 ? `<canvas class="bot-courbe petite" id="b-live" role="img" aria-label="Valeur de l’essai comparée à : ${B.ref}"></canvas>` : ""}
          ${S.reprise ? `<p class="bot-neuf">Frein déclenché : le bot a tout vendu. Il reprend dans ${S.reprise} jour${S.reprise > 1 ? "s" : ""}${id === "crypto" ? "" : " de bourse"}.</p>` : ""}<h3>Ce qu’il possède</h3>
          <ul class="bot-pos">${Object.keys(S.pos).map(c => { const q = S.pos[c], x = r.prixDe(c) || q.px, g = q.q * x / q.mise - 1; return `<li><b>${B.noms[c]}</b><span>${argent(q.q * x, 2)}</span><span class="${cl(g)}">${pc(g, 1)}</span></li>`; }).join("")}<li><b>Pas investi</b><span>${argent(S.cash, 2)}</span><span></span></li></ul>
          ${E.cap < B.petit ? `<p class="bot-note">Avec moins de ${argent(B.petit)}, presque aucun achat ne passe : chaque part fait moins de 10 ${B.devise}.</p>` : ""}`
        : `<p>Donne-lui un capital fictif et regarde ce qu’il en fait, avec les vrais prix, à partir d’aujourd’hui.</p>`}
          <form id="b-form" class="bot-form"><label class="champ">Capital fictif en ${B.monnaie}<input id="b-cap" type="number" min="50" max="10000000" step="1" inputmode="numeric" value="${E ? E.cap : 1000}"></label><button class="btn ${E ? "" : "principal"}" ${ok ? "" : "disabled"}>${E ? "Recommencer l’essai" : "Démarrer l’essai"}</button></form>
          ${id === "crypto" ? "" : `<p class="bot-note">L’essai achète des morceaux de part. Beaucoup de courtiers ne vendent que des parts entières${id === "etf" ? `, et une part de l’ETF Monde coûte ${prix(r.prixDe("CW8.PA"))}` : ""}.</p>`}
        </section>
        <section class="carte"><h2>Prêt pour du vrai argent ?</h2>
          <div class="gros-chiffre">${r.score} sur ${r.cond.length}</div><p class="doux">${r.cond[0][1] ? "Tant que tout n’est pas validé, le bot n’a pas encore fait ses preuves en direct." : "Sur le passé, garder rapportait plus que ce bot. Tant que ça ne change pas, il ne sert qu’à limiter les chutes."}</p>
          <ul class="bot-cond">${r.cond.map(c => `<li class="${c[1] ? "oui" : ""}"><i aria-hidden="true"></i><span><b>${c[0]}</b><small>${c[2]}</small></span><span class="sr">${c[1] ? "validé" : "pas encore"}</span></li>`).join("")}</ul>
          <p class="bot-note">Même si tout est validé, rien n’est garanti et tu peux perdre de l’argent. Le bot n’est relié à aucun compte et ne passe aucun vrai ordre.</p>
        </section>
      </div>
      <section class="carte"><h2>Ce qu’il décide</h2>
        <div class="bot-cryptos">${r.etats.map(([c, e, k, t]) => `<button type="button" data-c="${c}" class="${c === sel ? "on" : ""}" aria-pressed="${c === sel}"><b>${B.noms[c]}</b><span class="tag-statut ${k}">${e}</span><small>${r.P[c][i] == null ? "" : prix(r.prixDe(c))}</small><small>${t}</small></button>`).join("")}</div>
        <h3 class="bot-titre">${B.noms[sel]}, ${B.fenetre} ${id === "crypto" ? "derniers jours" : "derniers jours de bourse"}</h3>${B.dits ? `<p class="doux">${B.dits[sel]}</p>` : ""}<canvas class="bot-courbe" id="b-crypto" role="img" aria-label="Prix de ${B.noms[sel]} avec les seuils du bot"></canvas>
        <p class="bot-leg"><span><i class="px"></i>Prix</span>${moy ? `<span><i class="mo"></i>Moyenne des 200 derniers jours</span>` : `<span><i class="ac"></i>Seuil d’achat</span><span><i class="ve"></i>Seuil de vente</span>`}<span><i class="zo"></i>Période où il possède</span></p>
        ${presse(sel, B.noms[sel])}
      </section>
      ${sectionPanier(r)}
      ${ordres.length ? `<section class="carte"><h2>Les ordres de ton essai</h2><div class="table-defil"><table class="bot-table"><thead><tr><th>Ordre</th><th>Prix</th><th>Montant</th><th>Résultat</th></tr></thead><tbody>${ordres.slice(0, nbOrdres).map(o => `<tr><td>${o.type} ${B.noms[o.c]}<small>${jourLong(T[o.i])}</small></td><td>${prix(o.px)}</td><td>${argent(o.v)}</td><td class="${cl(o.r || 0)}">${o.r == null ? "" : pc(o.r, 1)}</td></tr>`).join("")}</tbody></table></div>${ordres.length > nbOrdres ? `<button class="btn" id="b-plus">Voir plus</button>` : ""}</section>` : ""}
      <section class="carte"><h2>Ce qu’il aurait fait depuis ${new Date(T[r.a0]).getUTCFullYear()}</h2>
        <div class="table-defil"><table class="bot-table bot-face"><thead><tr><th></th><th>Le bot</th><th>${garder(r)}</th></tr></thead><tbody>
          <tr><td>Par an en moyenne</td><td class="${cl(bp.an)}">${pc(bp.an)}</td><td class="${cl(bg.an)}">${pc(bg.an)}</td></tr>
          <tr><td>${argent(10000)} deviennent</td><td>${argent(bp.der)}</td><td>${argent(bg.der)}</td></tr>
          <tr><td>Pire chute</td><td>${pc(bp.chute)}</td><td>${pc(bg.chute)}</td></tr>
          <tr><td>Ordres par an</td><td>${nb(r.passe.ordres.length / ((T[i] - T[r.a0]) / J) * 365)}</td><td>0</td></tr></tbody></table></div>
        <canvas class="bot-courbe" id="b-passe" role="img" aria-label="${argent(10000)} placés au départ, le bot comparé à : ${B.ref}"></canvas>
        <p class="bot-leg"><span><i class="bo"></i>Le bot</span><span><i class="bt"></i>${refCap}</span></p>
        ${r.bn ? `<p class="bot-neuf"><b>Le test qui compte : depuis le ${jourLong(T[r.iv])}</b>, sur des prix que le bot n’avait jamais vus, il fait <b class="${cl(r.bn.gain)}">${pc(r.bn.gain, 1)}</b> et ${B.seul ? "Bitcoin" : "garder"} <b class="${cl(r.gn)}">${pc(r.gn, 1)}</b>.</p>` : `<p class="bot-neuf"><b>Le vrai test commence maintenant.</b> Ses règles ont été choisies le ${jourLong(Date.parse(B.vu))} en regardant ce passé. Seuls les prix d’après diront s’il tient.</p>`}
        <div class="table-defil"><table class="bot-table"><thead><tr><th>Année</th><th>Le bot</th><th>${garder(r)}</th></tr></thead><tbody>${ans.map(([y, x, b]) => `<tr><td>${y}</td><td class="${cl(x)}">${pc(x)}</td><td class="${cl(b)}">${pc(b)}</td></tr>`).join("")}</tbody></table></div>
        <p class="doux petit">Frais de ${nb(B.regle.frais * 100, 2)}\u00a0% par ordre compris. ${B.biais}</p>
      </section>
      ${sectionFrein(r)}
      <section class="carte" id="b-machine"><h2>La machine à remonter le temps</h2>
        <p>Elle mélange les vrais jours du passé pour fabriquer 10\u00a0000 futurs possibles, avec ${argent(mise)} au départ. ${mcPrudent ? "Avec deux fois moins de gains qu’avant, le" : "Le"} bot finit en gain <b>${sur100(m.bot.gain)}</b> et fait mieux que garder <b>${sur100(m.mieux)}</b>.</p>
        <div class="bot-choix"><div class="segm" role="group" aria-label="Durée">${[1, 3, 5].map(a => `<button type="button" data-ans="${a}" class="${a === mcAns ? "on" : ""}" aria-pressed="${a === mcAns}">${a} ${a > 1 ? "ans" : "an"}</button>`).join("")}</div>
        <div class="segm" role="group" aria-label="Scénario"><button type="button" data-frein="0" class="${mcPrudent ? "" : "on"}" aria-pressed="${!mcPrudent}">Comme le passé</button><button type="button" data-frein="1" class="${mcPrudent ? "on" : ""}" aria-pressed="${mcPrudent}">Deux fois moins bon</button></div></div>
        <canvas class="bot-courbe" id="b-futurs" role="img" aria-label="Éventail des résultats possibles du bot sur ${duree}"></canvas>
        <p class="bot-leg"><span><i class="bo"></i>Résultat du milieu</span><span><i class="f1"></i>La moitié des futurs</span><span><i class="f2"></i>9 futurs sur 10</span><span><i class="bt"></i>Mise de départ</span></p>
        <div class="table-defil"><table class="bot-table bot-face"><thead><tr><th>Au bout de ${duree}</th><th>Le bot</th><th>${garder(r)}</th></tr></thead><tbody>
          <tr><td>Finir en gain</td><td>${sur100(m.bot.gain)}</td><td>${sur100(m.garder.gain)}</td></tr>
          <tr><td>Perdre plus de 20\u00a0%</td><td>${sur100(m.bot.perte)}</td><td>${sur100(m.garder.perte)}</td></tr>
          <tr><td>Une fois sur 20, il reste moins de</td><td>${argent(m.bot.bas * mise)}</td><td>${argent(m.garder.bas * mise)}</td></tr>
          <tr><td>Résultat du milieu</td><td>${argent(m.bot.milieu * mise)}</td><td>${argent(m.garder.milieu * mise)}</td></tr>
          <tr><td>Une fois sur 20, il y a plus de</td><td>${argent(m.bot.haut * mise)}</td><td>${argent(m.garder.haut * mise)}</td></tr></tbody></table></div>
        <p class="doux petit">${mcAns === 1 ? `Dans la réalité, ${sur100(m.vrai)} des années passées ont fini en gain pour ce bot. ` : `Sur ${duree}, elle est plutôt optimiste : mélanger les jours efface les longues crises, et le passé compte trop peu de périodes aussi longues pour vérifier. `}C’est une simulation, pas une prédiction : elle ne connaît que ce qui est déjà arrivé.${id === "actions" ? " Pour les actions, les chiffres sont trop beaux, car ces entreprises sont choisies en sachant qu’elles ont réussi." : ""}</p>
      </section>
      <section class="carte"><h2>Comment il marche</h2>
        <ol class="bot-regles">${B.explique.map(e => `<li>${e}</li>`).join("")}<li>Entre l’achat et la vente, il ne touche à rien.</li></ol><p>${B.fin}</p>
        ${B.essais ? `<details class="calc"><summary>Les règles comparées avant de choisir</summary><div class="table-defil"><table class="bot-table"><thead><tr><th>Règle</th><th>Par an avant 2020</th><th>Par an depuis 2020</th></tr></thead><tbody>${B.essais.map(e => `<tr><td>${e[0]}</td><td>${pc(e[1] / 100, 1)}</td><td>${pc(e[2] / 100, 1)}</td></tr>`).join("")}</tbody></table></div><p class="doux petit">Mesuré le 24 décembre 2026, frais compris.</p></details>`
        : `<details class="calc"><summary>Les ${r.x.rang.length} stratégies comparées</summary><p class="doux petit">Classées sur 2018 à 2023, puis jugées sur 2024 à mai 2026, avec l’ancienne façon d’ajuster tous les jours. Être bien classé avant ne garantit rien ensuite.</p><div class="table-defil"><table class="bot-table"><thead><tr><th>Stratégie</th><th>Par an avant</th><th>Par an après</th><th>Pire chute après</th></tr></thead><tbody>${r.x.rang.map(l => `<tr><td>${l[0].replace(" | ", ", ").replace("L/S", "achat et vente")}</td><td>${pc(l[1] / 100)}</td><td>${pc(l[2] / 100)}</td><td>${pc(l[3] / 100)}</td></tr>`).join("")}</tbody></table></div></details>`}
      </section>
      <p class="avertissement">Argent fictif, vrais prix. Jack Desk sert à tester, ce n'est pas un conseil en investissement.</p>`;
    const q = s => vue.querySelector(s), refaire = () => { const y = scrollY; dessineBot(vue, id); scrollTo(0, y); };
    vue._traces = () => { graphActif(q("#b-crypto"), r, sel); courbe(q("#b-passe"), r.passe.courbe, r.gp, r.a0, 10000, r); eventail(q("#b-futurs"), m, mise, r); if (q("#b-live")) courbe(q("#b-live"), S.courbe.concat(r.v), r.courbeG, r.a, E.cap, r); }; vue._traces();
    vue.querySelectorAll("[data-c]").forEach(b => b.onclick = () => { choisi[id] = b.dataset.c; refaire(); const n = vue.querySelector(`[data-c="${choisi[id]}"]`); if (n) n.focus({ preventScroll: true }); });
    q("#b-mise").onsubmit = e => { e.preventDefault(); reglages.mise[id] = borne(q("#b-somme").value); sauveReglages(); refaire(); };
    vue.querySelectorAll("[data-securite]").forEach(b => b.onclick = () => { reglages.frein[id] = +b.dataset.securite; sauveReglages(); refaire(); vue.querySelector(`[data-securite="${b.dataset.securite}"]`).focus({ preventScroll: true }); });
    vue.querySelectorAll("[data-ans],[data-frein]").forEach(b => b.onclick = () => { const s = b.dataset.ans ? `[data-ans="${b.dataset.ans}"]` : `[data-frein="${b.dataset.frein}"]`; if (b.dataset.ans) mcAns = +b.dataset.ans; else mcPrudent = b.dataset.frein === "1"; refaire(); vue.querySelector(s).focus({ preventScroll: true }); });
    if (q("#b-plus")) q("#b-plus").onclick = () => { nbOrdres += 30; refaire(); };
    q("#b-form").onsubmit = e => {
      e.preventDefault(); const c = borne(q("#b-cap").value);
      if (E && !confirm("Recommencer l’essai du " + B.nom + " avec " + argent(c) + " fictifs ? L’essai en cours sera effacé.")) return;
      essais[id] = { cap: c, jour: T[dernier(r.x)] }; outils.ecrire(CLE, essais); refaire();
    };
  }
  let redim; addEventListener("resize", () => { clearTimeout(redim); redim = setTimeout(() => { const v = document.querySelector(".vue-bot"); if (v && v._traces && v.querySelector("#b-passe, #e-courbe")) v._traces(); }, 150); });

  let tour = 0;
  window.JB_VUE_BOT = async function (vue, o, id, sous, extra) {
    outils = o; window.JB_LABO.quitte(); window.JB_ANALYSTE.quitte(); if (id === "labo" || id === "analyste") { clearInterval(minuteur); tour++; window.JB_ATELIER.quitte(); return (id === "labo" ? window.JB_LABO : window.JB_ANALYSTE).vue(vue, o, sous, extra); } if (id === "trader" || id === "outils") { clearInterval(minuteur); tour++; return window.JB_ATELIER.vue(vue, o, id, sous); } window.JB_ATELIER.quitte(); clearInterval(minuteur); nbOrdres = 6; const moi = ++tour, ici = () => moi === tour && vue.classList.contains("vue-bot"); if (!BOTS[id]) id = null;
    const dessine = () => {
      if (!ici() || (document.activeElement && document.activeElement.tagName === "INPUT" && vue.contains(document.activeElement))) return;
      const y = scrollY, d = vue.querySelector("details"), ouvert = d && d.open; id ? dessineBot(vue, id) : dessineEnsemble(vue); if (ouvert && vue.querySelector("details")) vue.querySelector("details").open = true; scrollTo(0, y);
    };
    if (!infos) fetch(SOURCE + "infos.json", { signal: AbortSignal.timeout(12000) }).then(r => r.ok ? r.json() : null).then(d => { if (d && d.infos) { infos = d.infos; if (id && X[id]) dessine(); } }).catch(() => { });
    if (id) {
      if (!X[id]) vue.innerHTML = `<h1>${BOTS[id].nom}</h1><p class="doux">Les prix arrivent…</p>`;
      try { await charge(id); } catch (e) { if (ici()) vue.innerHTML = `<h1>${BOTS[id].nom}</h1><p>Les prix n’ont pas pu être chargés. Vérifie ta connexion, puis recharge la page.</p><a class="btn" href="#/">Tous les bots</a>`; return; }
      dessine();
    } else { dessine(); await Promise.allSettled(Object.keys(BOTS).map(k => charge(k).then(dessine))); }
    if (id && id !== "crypto") return;
    const suite = async () => { await enDirect(); if (!ici()) return; dessine(); };
    await suite(); if (ici()) minuteur = setInterval(() => ici() ? suite() : clearInterval(minuteur), 60000);
  };
})();
