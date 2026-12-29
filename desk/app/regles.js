/* Jack Desk : les feux de la semaine. Le même fichier sert à l'appli et au robot GitHub, pour que le feu affiché soit celui qui a été testé.
   Règle : on classe les actions par leur hausse sur 12 mois, sans compter le dernier mois. Les 20 plus fortes sont au vert, les 40 plus faibles au rouge.
   Essayé puis écarté le 24 déc. 2026 : bénéfice en hausse, prix par rapport au bénéfice, dette et moyenne de 200 jours. Leurs feux verts ne faisaient pas mieux que leurs feux rouges. */
(function (racine) {
  const J = 864e5, VERTS = 20, ROUGES = 40, AN = 252, MOIS = 21, TOUR = 4, PLACES = 10, FRAIS = 0.0025;
  const jours = D => { const t0 = Date.parse(D.debut); return D.jours.map(j => t0 + j * J); };
  const force = (p, i) => p[i - AN] && p[i - MOIS] && p[i] ? p[i - MOIS] / p[i - AN] - 1 : null;
  function feux(D, i, sauf) { // { sym: { feu, rang, force } }, avec seulement les prix connus au jour i
    const L = Object.keys(D.prix).filter(s => !sauf || !sauf.has(s)).map(s => [s, force(D.prix[s], i)]).filter(x => x[1] != null).sort((a, b) => b[1] - a[1]);
    return Object.fromEntries(L.map(([s, f], n) => [s, { feu: n < VERTS ? "vert" : n >= L.length - ROUGES ? "rouge" : "orange", rang: n + 1, sur: L.length, force: f }]));
  }
  const lundi = t => Math.floor((t / J + 3) / 7); // numéro de semaine, du lundi au dimanche
  const semaines = T => T.map((t, i) => i).filter(i => i === T.length - 1 || lundi(T[i + 1]) !== lundi(T[i])); // dernier jour de bourse de chaque semaine
  function derniereFinie(T, now) { // la semaine est finie le vendredi à 21 h UTC
    const W = semaines(T), fin = t => (lundi(t) * 7 - 3 + 4) * J + 21 * 36e5; while (W.length && fin(T[W.at(-1)]) > now) W.pop(); return W;
  }
  function test(D, monde) { // les 20 verts à parts égales, retriés toutes les 4 semaines, frais compris
    const T = jours(D), W = semaines(T).filter(i => i >= 260), S = Object.keys(D.prix), eur = (s, i) => D.prix[s][i] / (D.devise[s] === "USD" ? D.change[i] : 1), n = W.length - 1, an = (T[W[n]] - T[W[0]]) / J / 365.25;
    const bilan = c => { let h = 0, d = 0; for (const v of c) { h = Math.max(h, v); d = Math.min(d, v / h - 1); } return { an: (c.at(-1) / c[0]) ** (1 / an) - 1, chute: d }; }; let ordres = 0;
    const suit = (choix, frais) => { let c = 1, w = {}; const o = [1]; for (let k = 0; k < n; k++) { if (k % TOUR === 0) { const L = choix(W[k]), x = Object.fromEntries(L.map(s => [s, 1 / L.length])); let t = 0; for (const s of new Set([...Object.keys(w), ...L])) { t += Math.abs((x[s] || 0) - (w[s] || 0)); if (frais && !x[s] !== !w[s]) ordres++; } c *= 1 - t * frais; w = x; } let g = 0; const y = {}; for (const s in w) g += y[s] = w[s] * eur(s, W[k + 1]) / eur(s, W[k]); for (const s in y) y[s] /= g; w = y; c *= g; o.push(c); } return o; };
    const verts = suit(i => { const f = feux(D, i); return Object.keys(f).filter(s => f[s].feu === "vert"); }, FRAIS), o = ordres, rouges = suit(i => { const f = feux(D, i); return Object.keys(f).filter(s => f[s].feu === "rouge"); }, 0), tout = suit(i => S.filter(s => D.prix[s][i] != null), 0), m = W.map(i => monde[i] / monde[W[0]]);
    // Version « petite somme » : 1 000 €, 1 € par ordre, 10 actions au plus, achat au vert, vente seulement au rouge, un point toutes les 4 semaines
    const petit = sauf => { let cash = 1000, nb = 0; const pos = {}, o = [], vaut = i => { let v = cash; for (const s in pos) v += pos[s] * eur(s, i); return v; }; W.forEach((i, k) => { if (k % TOUR === 0) { const f = feux(D, i, sauf); for (const s in pos) if (f[s] && f[s].feu === "rouge") { cash += pos[s] * eur(s, i) - 1; delete pos[s]; nb++; } const L = Object.keys(f).filter(s => f[s].feu === "vert" && !pos[s]).sort((a, b) => f[a].rang - f[b].rang); while (Object.keys(pos).length < PLACES && L.length) { const m = Math.min(cash - 1, vaut(i) / PLACES); if (m < 20) break; const s = L.shift(); pos[s] = m / eur(s, i); cash -= m + 1; nb++; } } o.push(vaut(i)); }); return { ...bilan(o), ordresParMois: nb / (an * 12) }; };
    const stars = new Set([...S].filter(s => D.prix[s][W[0]]).sort((a, b) => eur(b, W[n]) / eur(b, W[0]) - eur(a, W[n]) / eur(a, W[0])).slice(0, 7)), sans = suit(i => { const f = feux(D, i, stars); return Object.keys(f).filter(s => f[s].feu === "vert"); }, FRAIS), toutSans = suit(i => S.filter(s => D.prix[s][i] != null && !stars.has(s)), 0);
    const bat = { vert: [0, 0], orange: [0, 0], rouge: [0, 0] }; for (let k = 0; k + 13 <= n; k++) { const f = feux(D, W[k]), r = monde[W[k + 13]] / monde[W[k]]; for (const s in f) { bat[f[s].feu][1]++; if (eur(s, W[k + 13]) / eur(s, W[k]) > r) bat[f[s].feu][0]++; } }
    const a = v => +v.toFixed(4); return { jours: W.map(i => T[i]), courbes: { verts: verts.map(a), monde: m.map(a), tout: tout.map(a) }, verts: bilan(verts), rouges: bilan(rouges), tout: bilan(tout), monde: bilan(m), sans: bilan(sans), toutSans: bilan(toutSans), stars: [...stars], petit: petit(), petitSans: petit(stars), bat: Object.fromEntries(Object.entries(bat).map(([k, x]) => [k, x[0] / x[1]])), ordresParMois: o / (an * 12) };
  }
  const api = { feux, jours, semaines, derniereFinie, test, VERTS, ROUGES, PLACES }; if (typeof module !== "undefined") module.exports = api; else racine.JB_REGLES = api;
})(typeof window !== "undefined" ? window : globalThis);
