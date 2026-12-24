/* Jack Bours : la logique de l'application (écrans, quiz, cartes, simulateur). */
(function () {
  const N = window.JB_NIVEAUX, MISSIONS = window.JB_MISSIONS, M = window.JB_MARCHE, G = window.JB_GRAPH;
  const CLE_P = "jackbours-progression-v1", CLE_S = "jackbours-simulateur-v1";
  const CAPITAL = 10000, FRAIS_TAUX = 0.001, FRAIS_MIN = 1, SPREAD = 0.0005, REUSSITE = 70;
  const INTERVALLES = [0, 0, 1, 3, 7, 15, 30]; // jours avant de revoir une carte, selon sa boîte (1 à 6)

  /* ---------- stockage ---------- */
  function lire(cle) { try { return JSON.parse(localStorage.getItem(cle)); } catch (e) { return null; } }
  // Prévient une seule fois si le navigateur refuse d'enregistrer (navigation privée, mémoire pleine).
  function alerteSauvegarde(ok) {
    try {
      var id = 'jack-alerte-sauvegarde', b = document.getElementById(id);
      if (ok) { if (b) b.remove(); return; }
      if (b || window.__jackAlerteFermee || !document.body) return;
      b = document.createElement('div'); b.id = id; b.setAttribute('role', 'alert');
      b.style.cssText = 'position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:2147483646;width:max-content;max-width:min(560px,calc(100% - 24px));background:#2a1416;color:#fff;border:1px solid #e5484d;border-radius:10px;padding:12px 44px 12px 14px;font:500 14px/1.45 system-ui,-apple-system,Segoe UI,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.5)';
      b.textContent = 'Ta progression n’a pas pu être enregistrée : ce navigateur refuse la sauvegarde (navigation privée ou mémoire pleine). Tu peux continuer, mais elle sera perdue en fermant la page.';
      var x = document.createElement('button'); x.type = 'button'; x.setAttribute('aria-label', 'Fermer'); x.textContent = '×';
      x.style.cssText = 'position:absolute;right:6px;top:6px;width:32px;height:32px;border:0;border-radius:6px;background:none;color:#fff;font-size:22px;line-height:1;cursor:pointer';
      x.onclick = function () { window.__jackAlerteFermee = true; b.remove(); };
      b.appendChild(x); document.body.appendChild(b);
    } catch (e) { /* rien de plus à faire */ }
  }
  function ecrire(cle, v) { try { localStorage.setItem(cle, JSON.stringify(v)); alerteSauvegarde(true); } catch (e) { alerteSauvegarde(false); } }
  function nouvelleProgression() { return { prenom: "", quiz: {}, tests: {}, lues: {}, cartes: {}, missions: {}, reglages: { voix: true, theme: "sombre", libre: false } }; }
  // Défi entre amis : un code = le même marché fictif pour tout le monde, 10 000 € chacun, DUREE_DEFI jours de bourse.
  const CLE_D = "jackbours-defi-v1", DUREE_DEFI = 40;
  function nouveauSimulateur(code) {
    const m = M.creer(code);
    const s = { m, cash: CAPITAL, positions: {}, ordres: [], histo: [], debut: m.jour, valeurs: [{ jour: m.jour, total: CAPITAL, indice: m.indice[m.indice.length - 1].c }], dividendes: 0, frais: 0, nextId: 1, selection: "ARA", vue: { n: 60, mm20: false, mm50: false, volume: true, marche: "tout" }, krach: null };
    s.ancre = { jour: m.jour, date: isoJour(jourOuvreReel(new Date())) };
    if (code) s.defi = { code: m.code, fin: m.jour + DUREE_DEFI };
    return s;
  }
  let P = Object.assign(nouvelleProgression(), lire(CLE_P) || {});
  P.reglages = Object.assign(nouvelleProgression().reglages, P.reglages || {});
  let S = lire(CLE_S);
  if (!S || !S.m || !S.m.indice) S = nouveauSimulateur();
  if (!S.ancre) S.ancre = { jour: S.m.jour, date: isoJour(jourOuvreReel(new Date())) }; // anciennes sauvegardes : on se cale sur aujourd'hui
  if (S.defi) S = nouveauSimulateur(); // sécurité : le simulateur normal n'est jamais un défi
  const sauverP = () => ecrire(CLE_P, P), sauverS = () => ecrire(S.defi ? CLE_D : CLE_S, S);
  if (M.completer(S.m)) sauverS(); // ancienne sauvegarde : on ajoute le groupe Jack World
  S.vue.marche = S.vue.marche || "tout";

  /* ---------- outils ---------- */
  const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const nb = (x, d = 2) => Number(x).toLocaleString("fr-FR", { minimumFractionDigits: d, maximumFractionDigits: d });
  const eur = (x, d = 2) => nb(x, d) + " €";
  const pct = (x, d = 2) => (x > 0 ? "+" : "") + nb(x, d) + " %";
  const signe = x => x > 0.0001 ? "hausse" : x < -0.0001 ? "baisse" : "";
  const r2 = x => Math.round(x * 100) / 100;
  function melanger(t) { t = t.slice(); for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; }
  /* Vraies dates : le jour où le simulateur démarre correspond à la date réelle de ce jour-là ;
     chaque « jour suivant » passe au jour de bourse suivant du vrai calendrier (Euronext Paris :
     fermé le week-end, le 1er janvier, le Vendredi saint, le lundi de Pâques, le 1er mai, les 25 et 26 décembre). */
  function paques(an) { const a = an % 19, b = Math.floor(an / 100), c = an % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mois = Math.floor((h + l - 7 * m + 114) / 31), jour = ((h + l - 7 * m + 114) % 31) + 1; return new Date(an, mois - 1, jour); }
  var feriesCache;
  function ferie(d) {
    const an = d.getFullYear(); if (!feriesCache) feriesCache = {};
    if (!feriesCache[an]) { const p = paques(an), vs = new Date(p), lp = new Date(p); vs.setDate(p.getDate() - 2); lp.setDate(p.getDate() + 1); feriesCache[an] = new Set(["0-1", "4-1", "11-25", "11-26", `${vs.getMonth()}-${vs.getDate()}`, `${lp.getMonth()}-${lp.getDate()}`]); }
    return feriesCache[an].has(`${d.getMonth()}-${d.getDate()}`);
  }
  function ouvre(d) { return d.getDay() !== 0 && d.getDay() !== 6 && !ferie(d); }
  function jourOuvreReel(d) { d = new Date(d.getFullYear(), d.getMonth(), d.getDate()); while (!ouvre(d)) d.setDate(d.getDate() - 1); return d; }
  function isoJour(d) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; }
  var datesCache = [], ancreCache = "";
  function dateJour(j, longue) {
    const ancre = S && S.ancre ? S.ancre : { jour: 0, date: isoJour(jourOuvreReel(new Date())) }, cle = ancre.jour + "|" + ancre.date;
    if (cle !== ancreCache) { datesCache = []; ancreCache = cle; }
    if (!datesCache[j]) {
      const [a, mo, jo] = ancre.date.split("-").map(Number), d = new Date(a, mo - 1, jo);
      let n = j - ancre.jour; const pas = n >= 0 ? 1 : -1;
      while (n !== 0) { d.setDate(d.getDate() + pas); if (ouvre(d)) n -= pas; }
      datesCache[j] = d;
    }
    const d = datesCache[j];
    return longue ? d.toLocaleDateString("fr-FR", { weekday: "short", day: "numeric", month: "long", year: "numeric" }) : d.toLocaleDateString("fr-FR", { day: "numeric", month: "short" });
  }
  function toast(html, type) {
    html = String(html).replace(/^\s*(?:\p{Extended_Pictographic}\uFE0F?\u200D?)+\s*/u, ""); // pas d'émoji en tête des notifications
    const t = document.createElement("div"); t.className = "toast " + (type || ""); t.innerHTML = html;
    $("#toasts").appendChild(t); setTimeout(() => t.classList.add("part"), 3800); setTimeout(() => t.remove(), 4300);
  }
  // Logo d'un actif : filiales Jack World (icônes des applis) ou badge de la jungle (entreprises, ETF, indices)
  // Icônes illustrées des leçons (ajoutées lot par lot) ; sinon l'emoji d'origine
  const ICONES_LECONS = new Set(["bourse","action","acheter","indices","risque","bougies","tendances","supports","volume","moyennes","ordres","stoploss","taille","diversif","ratio","resultats","per","dividende","etf","composes","biais","krachs","obligations","fiscalite","methode","jw-groupe","jw-croissance","jw-ensemble","crypto","crypto-securite","enveloppes","levier","decouvert","devises","matieres","immobilier","macro","vie-action","bitcoin","ethereum","familles-crypto","wallets","acheter-crypto","defi","nft","cycles-crypto","fisc-crypto","arnaques-crypto","indices-monde","carnet","indicateurs","styles","fonds","bilan","calendrier","secteurs","courtier","risque-avance"]);
  const iconeLecon = (l, cls = "ic-lecon") => ICONES_LECONS.has(l.id) ? `<img class="${cls}" src="images/lecons/${l.id}.webp" alt="">` : l.emoji;
  const sansEmoji = t => String(t).replace(/^\s*(?:\p{Extended_Pictographic}\uFE0F?\u200D?)+\s*/u, "");
  function iconeActif(a) { return a.img ? `images/jack/${a.img}.png` : `images/societes/${a.sym}.webp`; }
  function jack(html, classe, pose) {
    // Léon le caméléon : une pose selon la situation (vert si ça va bien, gêné si c'est raté)
    pose = pose || (classe === "ok" ? "hausse" : classe === "ko" ? "oups" : "");
    return `<div class="jack ${classe || ""}"><img src="images/jack/jack${pose ? "-" + pose : ""}.webp" alt="" class="jack-avatar"><div class="jack-bulle"><b>Léon</b><div>${html}</div></div></div>`; }

  /* ---------- voix ---------- */
  let voixFr = null;
  function chargerVoix() {
    if (!("speechSynthesis" in window)) return;
    const v = speechSynthesis.getVoices();
    voixFr = v.find(x => /^fr[-_]FR/i.test(x.lang) && /Google|Microsoft|Denise|Henri|Natural/i.test(x.name)) || v.find(x => /^fr/i.test(x.lang)) || null;
  }
  if ("speechSynthesis" in window) { chargerVoix(); speechSynthesis.onvoiceschanged = chargerVoix; }
  function parler(txt, force) {
    if (!("speechSynthesis" in window) || (!force && !P.reglages.voix)) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(txt.replace(/<[^>]+>/g, "")); u.lang = "fr-FR"; if (voixFr) u.voice = voixFr; u.rate = 1;
    speechSynthesis.speak(u);
  }
  const taire = () => { if ("speechSynthesis" in window) speechSynthesis.cancel(); };

  /* ---------- thème ---------- */
  function appliquerTheme() {
    const t = P.reglages.theme;
    const clair = t === "clair" || (t === "auto" && window.matchMedia && matchMedia("(prefers-color-scheme: light)").matches);
    document.documentElement.dataset.theme = clair ? "light" : "dark";
  }
  appliquerTheme();
  if (window.matchMedia) matchMedia("(prefers-color-scheme: light)").addEventListener("change", () => { appliquerTheme(); route(); });

  /* ---------- progression ---------- */
  const niveauIndex = id => N.findIndex(n => n.id === id);
  const trouverLecon = (nid, lid) => { const n = N.find(x => x.id === nid); return n ? { n, l: n.lecons.find(x => x.id === lid) } : {}; };
  const leconReussie = l => (P.quiz[l.id] || 0) >= REUSSITE;
  function niveauDebloque(i) { return P.reglages.libre || i === 0 || !!(N[i] && N[i].bonus) || (P.tests[N[i - 1].id] || 0) >= REUSSITE; }
  const NB_NIVEAUX = N.filter(n => !n.bonus).length;
  function avancementNiveau(n) { return Math.round(n.lecons.filter(leconReussie).length / n.lecons.length * 100); }
  function prochaineLecon() {
    for (let i = 0; i < N.length; i++) {
      if (N[i].bonus) continue;
      if (!niveauDebloque(i)) return null;
      const l = N[i].lecons.find(x => !leconReussie(x));
      if (l) return { n: N[i], l };
      if ((P.tests[N[i].id] || 0) < REUSSITE) return { n: N[i], test: true };
    }
    return null;
  }

  /* ---------- cartes mémoire ---------- */
  function toutesLesCartes() {
    const t = [];
    N.forEach(n => n.lecons.forEach(l => l.cartes.forEach((c, i) => t.push({ cle: l.id + "|" + i, r: c.r, v: c.v, lecon: l, niveau: n }))));
    return t;
  }
  function cartesActives() { return toutesLesCartes().filter(c => P.lues[c.lecon.id]); }
  function cartesDues() { const now = Date.now(); return cartesActives().filter(c => !P.cartes[c.cle] || P.cartes[c.cle].prochaine <= now); }

  /* ---------- missions ---------- */
  function reussirMission(id) {
    if (P.missions[id]) return;
    const m = MISSIONS.find(x => x.id === id); if (!m) return;
    P.missions[id] = Date.now(); sauverP();
    toast(`🏅 <b>Mission réussie :</b> ${esc(m.titre)}`, "or");
    parler("Bravo ! Mission réussie : " + m.titre);
  }
  function verifierMissions() {
    const secteurs = new Set(Object.keys(S.positions).filter(s => s !== "JB10").map(s => M.info(s).secteur));
    if (secteurs.size >= 3) reussirMission("diversifier");
    const jack = Object.keys(S.positions).map(M.info).filter(a => a.groupe === "jack");
    const jungle = Object.keys(S.positions).map(M.info).filter(a => a.groupe === "jungle" && !a.etf);
    if (jack.some(a => !a.div) && jack.some(a => a.div > 0)) reussirMission("croissance-rendement");
    if (jack.length >= 2 && jungle.length >= 2) reussirMission("jack-et-jungle");
    if (S.m.jour - S.debut >= 60) {
      const v = S.valeurs[S.valeurs.length - 1], v0 = S.valeurs[0];
      if (v.total / CAPITAL > v.indice / v0.indice) reussirMission("battre-indice");
    }
  }

  /* ---------- navigation ---------- */
  const NAV = [["accueil", "🏠", "Accueil"], ["apprendre", "📚", "Apprendre"], ["cartes", "🃏", "Réviser"], ["simulateur", "📈", "Simulateur"], ["bot", "🤖", "Les bots"], ["jackworld", "🌍", "Jack World"], ["glossaire", "🔎", "Glossaire"], ["reglages", "⚙️", "Réglages"]];
  function majNav(v) {
    const h = location.hash;
    const actif = ["lecon", "quiz", "test"].includes(v) ? (/\/jw(\/|$)/.test(h) ? "jackworld" : "apprendre") : v;
    $$(".nav a").forEach(a => a.classList.toggle("on", a.dataset.v === actif));
  }
  function route() {
    arreterAuto(); taire();
    const h = location.hash.replace(/^#\/?/, "").split("/").map(decodeURIComponent);
    const v = h[0] || "accueil";
    majNav(v);
    { const ind = S.m.indice, a = ind[ind.length - 1].c, b = (ind[ind.length - 2] || ind[ind.length - 1]).c;
      document.body.dataset.marche = a >= b ? "hausse" : "baisse"; } // Léon vert ou rouge selon le marché
    const vue = $("#vue");
    vue.className = "vue vue-" + v;
    { const e = v === "bot" ? "bot" : ""; if ((document.body.dataset.espace || "") !== e) { document.body.dataset.espace = e; const c = $("meta[name=theme-color]"); if (c) { c.dataset.base = c.dataset.base || c.content; c.content = e ? "#07141f" : c.dataset.base; } } } // l'espace des bots a sa couleur
    ({ accueil: vueAccueil, apprendre: vueApprendre, lecon: () => vueLecon(h[1], h[2]), quiz: () => vueQuiz("lecon", h[1], h[2]), test: () => vueQuiz("test", h[1]), cartes: vueCartes, glossaire: vueGlossaire, simulateur: vueSimulateur, bot: v => window.JB_VUE_BOT(v, { jack, ecrire }, h[1], h[2]), jackworld: vueJackWorld, reglages: vueReglages }[v] || vueAccueil)(vue);
    window.scrollTo(0, 0);
  }

  /* ================= ACCUEIL ================= */
  function totalPortefeuille() { return S.cash + Object.entries(S.positions).reduce((s, [sym, p]) => s + p.qte * M.prix(S.m, sym) - (p.dette || 0), 0); }
  /* Où on en est : de « ruiné » à « millionnaire ». */
  function statut(total) {
    const r = total / CAPITAL;
    return total < 100 ? ["Ruiné", "baisse"] : r < 0.25 ? ["Presque ruiné", "baisse"] : r < 0.999 ? ["En perte", "baisse"] : r <= 1.001 ? ["À l'équilibre", ""] :
      r < 2 ? ["En gain", "hausse"] : r < 10 ? ["Riche", "hausse"] : total < 1e6 ? ["Très riche", "hausse"] : ["Millionnaire", "hausse"];
  }
  const LEVIERS = [1, 2, 5, 10];
  function perfIndice() { const v0 = S.valeurs[0].indice, now = S.m.indice[S.m.indice.length - 1].c; return (now / v0 - 1) * 100; }

  function vueAccueil(vue) {
    const suite = prochaineLecon(), dues = cartesDues().length, total = totalPortefeuille(), perf = (total / CAPITAL - 1) * 100, pi = perfIndice();
    const astuces = []; N.forEach(n => n.lecons.forEach(l => { if (P.lues[l.id]) l.retenir.forEach(r => astuces.push(r)); }));
    const astuce = astuces.length ? astuces[Math.floor(Math.random() * astuces.length)] : "Ici, tout est fictif : l'argent, les entreprises et les prix. Tu peux te tromper autant que tu veux, c'est fait pour apprendre !";
    const nbM = Object.keys(P.missions).length;
    vue.innerHTML = `
      <section class="bienvenue">
        ${jack(`${P.prenom ? "Salut " + esc(P.prenom) + " !" : "Salut !"} ${suite ? "On continue ?" : "Tu as tout terminé, bravo !"}<br><span class="doux"><b>Astuce :</b> ${esc(astuce)}</span>`, "", document.body.dataset.marche)}
      </section>
      <div class="grille-accueil">
        <section class="carte">
          <h2>📚 Ma progression</h2>
          <div class="niveaux-mini">${N.map((n, i) => `
            <a class="niveau-mini ${niveauDebloque(i) ? "" : "verrou"}" href="#/apprendre">
              <span class="em"><img class="badge-niv ${niveauDebloque(i) ? "" : "ferme"}" src="images/niveaux/${n.id}.webp" alt=""></span>
              <span class="nom">${esc(n.nom)}<small>${esc(n.sousTitre)}</small></span>
              <span class="barre"><span style="width:${avancementNiveau(n)}%"></span></span>
              <span class="val">${(P.tests[n.id] || 0) >= REUSSITE ? `<i class="coche-mini" aria-label="validé"></i>` : avancementNiveau(n) + " %"}</span>
            </a>`).join("")}</div>
          ${suite ? `<a class="btn principal large" href="${suite.test ? "#/test/" + suite.n.id : "#/lecon/" + suite.n.id + "/" + suite.l.id}">▶ ${suite.test ? "Passer le test du niveau " + esc(suite.n.nom) : "Continuer : " + esc(suite.l.titre)}</a>` : ""}
        </section>
        <section class="carte">
          <h2>📈 Mon portefeuille fictif</h2>
          <div class="gros-chiffre ${signe(total - CAPITAL)}">${eur(total)}</div>
          <div class="statut-ligne"><span class="tag-statut ${statut(total)[1]}">${statut(total)[0]}</span></div>
          <div class="ligne-perf"><span class="${signe(perf)}">${pct(perf)}</span> pour moi · <span class="${signe(pi)}">${pct(pi)}</span> pour l'indice JUNGLE 10</div>
          <p class="doux">Départ : ${eur(CAPITAL, 0)} fictifs · ${Object.keys(S.positions).length} ligne(s) · ${dateJour(S.m.jour, true)}</p>
          <a class="btn principal large" href="#/simulateur">Ouvrir le simulateur</a>
        </section>
        <section class="carte">
          <h2>🃏 Cartes mémoire</h2>
          <div class="gros-chiffre">${dues}</div>
          <p class="doux">${cartesActives().length ? "carte(s) à réviser aujourd'hui sur " + cartesActives().length + " apprises." : "Les cartes apparaissent quand tu ouvres une leçon."}</p>
          <a class="btn ${dues ? "principal" : ""} large" href="#/cartes">${dues ? "Réviser maintenant" : "Voir les cartes"}</a>
        </section>
      </div>
      <a class="carte jw-banniere banniere-bots" href="#/bot">
        <img src="images/menu/bot.webp" alt="">
        <div><b>Les bots</b><small>Cryptos, ETF, or et actions : des bots sur de vrais marchés, avec de l'argent fictif, et 11 outils pour préparer tes propres achats.</small></div>
      </a>
      <a class="carte jw-banniere" href="#/jackworld">
        <img src="images/jack/jw.png" alt="">
        <div><b>Espace Jack World</b><small>NEW DUC, JACK22 Studio, J-DJ, Jack Radio, Jack Blabla, Jack Fusion, Jack Finance et Jack Bours en Bourse… pour de faux. Un cours, puis la pratique.</small></div>
        <span class="a-prix">${nb(S.m.indiceJack[S.m.indiceJack.length - 1].c)} pts<small class="${signe(M.variation(S.m, "IJW"))}">${pct(M.variation(S.m, "IJW"))}</small></span>
      </a>
      <section class="carte">
        <h2>🏅 Missions <span class="doux">${nbM} / ${MISSIONS.length}</span></h2>
        <div class="missions">${MISSIONS.map(m => `<div class="mission ${P.missions[m.id] ? "faite" : ""}"><span class="em"><img class="med-mission" src="images/missions/${m.id}.webp" alt="">${P.missions[m.id] ? `<i class="coche" aria-label="réussie"></i>` : ""}</span><div><b>${esc(m.titre)}</b><small>${esc(m.texte)}</small></div></div>`).join("")}</div>
      </section>
      <p class="avertissement">Tout est fictif : argent, entreprises et prix. Jack Bours sert à apprendre, ce n'est pas un conseil en investissement.</p>`;
  }

  /* ================= APPRENDRE ================= */
  function vueApprendre(vue) {
    vue.innerHTML = `<h1>📚 Apprendre</h1>
      <p class="doux">${NB_NIVEAUX} niveaux, plus un parcours bonus Jack World toujours ouvert. Pour débloquer le niveau suivant, réussis le test de passage (7/10). Chaque leçon a son quiz : 70 % pour la valider.</p>
      ${N.map((n, i) => {
        const ok = niveauDebloque(i), t = P.tests[n.id];
        return `<section class="niveau carte ${ok ? "" : "verrou"} ${n.bonus ? "bonus" : ""}">
          <div class="niveau-tete"><span class="em"><img class="badge-niv grand ${ok ? "" : "ferme"}" src="images/niveaux/${n.id}.webp" alt=""></span><div><h2>${n.bonus ? "Bonus" : "Niveau " + (i + 1)} · ${esc(n.nom)}</h2><p class="doux">${esc(n.sousTitre)}</p></div>
            <div class="niveau-test">${ok ? `<a class="btn ${avancementNiveau(n) === 100 && !(t >= REUSSITE) ? "principal" : ""}" href="#/test/${n.id}">🎓 Test de passage${t != null ? " · " + Math.round(t / 10) + "/10" : ""}</a>` : `<span class="doux">Réussis le test du niveau ${i} pour débloquer</span>`}</div></div>
          <div class="lecons">${n.lecons.map(l => {
            const s = P.quiz[l.id];
            return `<a class="lecon-tuile ${ok ? "" : "inactif"}" ${ok ? `href="#/lecon/${n.id}/${l.id}"` : ""}>
              <span class="em">${iconeLecon(l)}</span><b>${esc(l.titre)}</b>
              <small>${s != null ? (s >= REUSSITE ? `<i class="coche-mini"></i> ` : "À refaire · ") + "Quiz : " + s + " %" : P.lues[l.id] ? "Lue · quiz à faire" : "Nouvelle"}</small></a>`;
          }).join("")}</div></section>`;
      }).join("")}`;
  }

  function illustration(l) {
    if (l.id !== "bougies") return "";
    return `<figure class="illus"><svg viewBox="0 0 420 220" role="img" aria-label="Anatomie d'une bougie verte et d'une bougie rouge">
      <g font-size="12" fill="var(--texte)" font-family="Nunito, sans-serif">
        <line x1="110" y1="20" x2="110" y2="200" stroke="var(--vert)" stroke-width="3"/><rect x="90" y="60" width="40" height="100" rx="3" fill="var(--vert)"/>
        <text x="140" y="24">Plus haut</text><text x="140" y="64">Clôture</text><text x="140" y="160">Ouverture</text><text x="140" y="203">Plus bas</text>
        <text x="20" y="114" fill="var(--doux)">Corps</text><text x="62" y="40" fill="var(--doux)">Mèche</text>
        <line x1="320" y1="20" x2="320" y2="200" stroke="var(--rouge)" stroke-width="3"/><rect x="300" y="60" width="40" height="100" rx="3" fill="var(--rouge)"/>
        <text x="350" y="24">Plus haut</text><text x="350" y="64">Ouverture</text><text x="350" y="160">Clôture</text><text x="350" y="203">Plus bas</text>
      </g></svg><figcaption>Verte : le prix a monté (clôture au-dessus de l'ouverture). Rouge : il a baissé.</figcaption></figure>`;
  }

  function vueLecon(nid, lid, vue = $("#vue")) {
    const { n, l } = trouverLecon(nid, lid);
    if (!l || !niveauDebloque(niveauIndex(nid))) { location.hash = "#/apprendre"; return; }
    if (!P.lues[l.id]) { P.lues[l.id] = Date.now(); sauverP(); }
    const idx = n.lecons.indexOf(l), prec = n.lecons[idx - 1], suiv = n.lecons[idx + 1];
    const mission = l.mission && MISSIONS.find(m => m.id === l.mission);
    vue.innerHTML = `
      <nav class="fil"><a href="${n.bonus ? "#/jackworld" : "#/apprendre"}">${n.bonus ? "Espace Jack World" : "Apprendre"}</a> › ${esc(n.nom)} › ${esc(l.titre)}</nav>
      <article class="lecon carte">
        <h1><span class="em">${iconeLecon(l, "ic-lecon grand")}</span> ${esc(l.titre)}</h1>
        <div class="actions-voix"><button class="btn" id="ecouter">🔊 Léon m'explique</button><button class="btn discret" id="stop">⏹ Stop</button></div>
        ${l.texte.map(p => `<p>${esc(p)}</p>`).join("")}
        ${illustration(l)}
        <div class="retenir"><h3>📌 À retenir</h3><ul>${l.retenir.map(r => `<li>${esc(r)}</li>`).join("")}</ul></div>
        <h3>🃏 Cartes mémoire <small class="doux">(clique pour retourner)</small></h3>
        <div class="flips">${l.cartes.map(c => `<button class="flip"><span class="recto">${esc(c.r)}</span><span class="verso">${esc(c.v)}</span></button>`).join("")}</div>
        ${mission ? `<a class="mission-lien" href="#/simulateur"><img class="med-mission petit" src="images/missions/${mission.id}.webp" alt=""> <b>À essayer dans le simulateur :</b> ${esc(mission.texte)} ${P.missions[mission.id] ? `<i class="coche-mini"></i>` : "→"}</a>` : ""}
        <div class="bas-lecon">
          <a class="btn principal large" href="#/quiz/${n.id}/${l.id}">✏️ Faire le quiz (${l.quiz.length} questions)${P.quiz[l.id] != null ? " · meilleur : " + P.quiz[l.id] + " %" : ""}</a>
          <div class="prec-suiv">${prec ? `<a class="btn discret" href="#/lecon/${n.id}/${prec.id}">← ${esc(prec.titre)}</a>` : "<span></span>"}${suiv ? `<a class="btn discret" href="#/lecon/${n.id}/${suiv.id}">${esc(suiv.titre)} →</a>` : `<a class="btn discret" href="#/test/${n.id}">🎓 Test du niveau →</a>`}</div>
        </div>
      </article>`;
    $("#ecouter").onclick = () => parler(l.titre + ". " + l.texte.join(" ") + " À retenir : " + l.retenir.join(" "), true);
    $("#stop").onclick = taire;
    $$(".flip").forEach(b => b.onclick = () => b.classList.toggle("retournee"));
  }

  /* ================= QUIZ ET TESTS ================= */
  function preparer(q, l) { const ordre = melanger(q.c.map((_, i) => i)); return { q: q.q, c: ordre.map(i => q.c[i]), b: ordre.indexOf(q.b), p: q.p, l }; }
  function vueQuiz(mode, nid, lid, vue = $("#vue")) {
    let titre, questions, retour, cleScore;
    const ni = niveauIndex(nid), n = N[ni];
    if (!n || !niveauDebloque(ni)) { location.hash = "#/apprendre"; return; }
    if (mode === "lecon") {
      const l = n.lecons.find(x => x.id === lid); if (!l) { location.hash = "#/apprendre"; return; }
      titre = "Quiz · " + l.titre; questions = melanger(l.quiz).map(q => preparer(q, l)); retour = `#/lecon/${n.id}/${l.id}`; cleScore = l.id;
    } else {
      titre = "Test de passage · " + n.nom;
      const tout = []; n.lecons.forEach(l => l.quiz.forEach(q => tout.push(preparer(q, l))));
      questions = melanger(tout).slice(0, 10); retour = n.bonus ? "#/jackworld" : "#/apprendre"; cleScore = n.id;
    }
    let i = 0, bons = 0;
    function afficher() {
      const q = questions[i];
      vue.innerHTML = `<nav class="fil"><a href="${retour}">← Retour</a></nav>
        <section class="quiz carte">
          <div class="quiz-tete"><h1>${esc(titre)}</h1><span class="doux">Question ${i + 1} / ${questions.length} · ${bons} bonne(s)</span></div>
          <div class="barre quiz-barre"><span style="width:${i / questions.length * 100}%"></span></div>
          ${mode === "test" ? `<p class="doux petit">Leçon : ${esc(q.l.titre)}</p>` : ""}
          <h2 class="question">${esc(q.q)}</h2>
          <div class="choix">${q.c.map((c, k) => `<button class="choix-btn" data-k="${k}">${esc(c)}</button>`).join("")}</div>
          <div id="explication"></div>
        </section>`;
      $$(".choix-btn").forEach(b => b.onclick = () => repondre(+b.dataset.k));
    }
    function repondre(k) {
      const q = questions[i], ok = k === q.b;
      if (ok) bons++;
      $$(".choix-btn").forEach(b => { b.disabled = true; const kk = +b.dataset.k; if (kk === q.b) b.classList.add("bon"); else if (kk === k) b.classList.add("faux"); });
      $("#explication").innerHTML = jack(`${ok ? "Bonne réponse !" : "Pas tout à fait. La bonne réponse : <b>" + esc(q.c[q.b]) + "</b>."}<br>${esc(q.p)}`, ok ? "ok" : "ko") +
        `<button class="btn principal large" id="suivant">${i + 1 < questions.length ? "Question suivante →" : "Voir mon score"}</button>`;
      if (!ok) parler("La bonne réponse : " + q.c[q.b] + ". " + q.p);
      $("#suivant").onclick = () => { taire(); i++; i < questions.length ? afficher() : fin(); };
      $("#suivant").focus();
    }
    function fin() {
      const score = Math.round(bons / questions.length * 100), reussi = score >= REUSSITE;
      const cible = mode === "lecon" ? P.quiz : P.tests, avant = cible[cleScore];
      if (avant == null || score > avant) cible[cleScore] = score;
      sauverP();
      const NS = N[ni + 1] && !N[ni + 1].bonus ? N[ni + 1] : null;
      const debloque = mode === "test" && reussi && NS && !(avant >= REUSSITE);
      let suite = "";
      if (mode === "lecon") {
        const l = n.lecons.find(x => x.id === lid), idx = n.lecons.indexOf(l), suiv = n.lecons[idx + 1];
        suite = reussi ? (suiv ? `<a class="btn principal large" href="#/lecon/${n.id}/${suiv.id}">Leçon suivante : ${esc(suiv.titre)} →</a>` : `<a class="btn principal large" href="#/test/${n.id}">🎓 Passer le test du niveau</a>`) : `<a class="btn principal large" href="${retour}">Relire la leçon</a>`;
      } else {
        suite = reussi ? (NS ? `<a class="btn principal large" href="#/apprendre">Découvrir le niveau ${esc(NS.nom)}</a>` : n.bonus ? `<a class="btn principal large" href="#/jackworld">Retour à l'espace Jack World</a>` : `<a class="btn principal large" href="#/simulateur">Tout est validé ! Direction le simulateur</a>`) : `<a class="btn principal large" href="${n.bonus ? "#/jackworld" : "#/apprendre"}">Revoir les leçons</a>`;
      }
      const msg = reussi ? (debloque ? `🎉 Niveau ${esc(NS.nom)} débloqué !` : "Bravo, c'est validé !") : `Il faut ${REUSSITE} % pour valider. Relis la leçon et réessaie, tu vas y arriver.`;
      vue.innerHTML = `<section class="quiz carte fin-quiz">
        <div class="score ${reussi ? "hausse" : "baisse"}">${bons} / ${questions.length}</div>
        ${jack(msg, reussi ? "ok" : "ko", reussi ? "trophee" : "oups")}
        <div class="bas-lecon">${suite}<button class="btn" id="refaire">🔁 Recommencer</button></div></section>`;
      parler(reussi ? (debloque ? "Bravo ! Niveau " + NS.nom + " débloqué !" : "Bravo, c'est validé !") : "Il faut 70 pour cent pour valider. Tu vas y arriver.");
      $("#refaire").onclick = () => vueQuiz(mode, nid, lid, vue);
    }
    afficher();
  }

  /* ================= CARTES MÉMOIRE ================= */
  function vueCartes(vue, toutes) {
    const actives = cartesActives(), file = melanger(toutes ? actives : cartesDues());
    if (!actives.length) { vue.innerHTML = `<h1>🃏 Réviser</h1>${jack("Ouvre une première leçon : ses cartes mémoire arriveront ici automatiquement.", "", "lit")}<a class="btn principal" href="#/apprendre">Aller aux leçons</a>`; return; }
    if (!file.length) {
      const prochaine = Math.min(...actives.map(c => P.cartes[c.cle] ? P.cartes[c.cle].prochaine : Date.now()));
      vue.innerHTML = `<h1>🃏 Réviser</h1>${jack(`Rien à réviser pour l'instant, tout est frais dans ta tête ! Prochaine révision : <b>${new Date(prochaine).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" })}</b>.`)}
        ${boites(actives)}<button class="btn" id="toutes">Réviser quand même toutes les cartes (${actives.length})</button>`;
      $("#toutes").onclick = () => vueCartes(vue, true);
      return;
    }
    let i = 0, sues = 0;
    function afficher() {
      if (i >= file.length) { vue.innerHTML = `<h1>🃏 Réviser</h1>${jack(`Séance terminée : ${sues} / ${file.length} sues du premier coup. À demain !`, "ok", "trophee")}${boites(actives)}<a class="btn principal" href="#/accueil">Retour à l'accueil</a>`; return; }
      const c = file[i];
      vue.innerHTML = `<h1>🃏 Réviser <span class="doux">${i + 1} / ${file.length}</span></h1>
        <div class="grande-carte" id="gc"><div class="gc-niveau"><img class="mini-niv" src="images/niveaux/${c.niveau.id}.webp" alt=""> ${esc(c.lecon.titre)}</div><div class="gc-recto">${esc(c.r)}</div><div class="gc-verso" hidden>${esc(c.v)}</div></div>
        <div class="boutons-carte" id="bc"><button class="btn principal large" id="retourner">Retourner la carte</button></div>
        <p class="doux petit centre">Les cartes sues reviennent de plus en plus tard (1, 3, 7, 15, 30 jours). Les autres reviennent vite.</p>`;
      $("#retourner").onclick = () => {
        $(".gc-verso").hidden = false; $("#gc").classList.add("retournee");
        $("#bc").innerHTML = `<button class="btn ko large" id="non">🔁 À revoir</button><button class="btn ok large" id="oui">✅ Je savais</button>`;
        $("#oui").onclick = () => noter(c, true); $("#non").onclick = () => noter(c, false);
      };
    }
    function noter(c, su) {
      const e = P.cartes[c.cle] || { boite: 1 };
      e.boite = su ? Math.min(6, e.boite + 1) : 1;
      e.prochaine = Date.now() + INTERVALLES[e.boite] * 86400000 - 3600000;
      P.cartes[c.cle] = e; sauverP();
      if (su) sues++;
      i++; afficher();
    }
    afficher();
  }
  function boites(actives) {
    const b = [0, 0, 0, 0, 0, 0];
    actives.forEach(c => b[((P.cartes[c.cle] || {}).boite || 1) - 1]++);
    return `<div class="boites">${b.map((n, i) => `<div class="boite"><b>${n}</b><small>Boîte ${i + 1}</small></div>`).join("")}</div>`;
  }

  /* ================= GLOSSAIRE ================= */
  function vueGlossaire(vue) {
    const tout = toutesLesCartes().sort((a, b) => a.r.localeCompare(b.r, "fr"));
    vue.innerHTML = `<h1>🔎 Glossaire</h1><input class="recherche" id="rech" type="search" placeholder="Chercher un mot : PER, dividende, bougie…" autocomplete="off"><div class="glossaire" id="gl"></div>`;
    const remplir = q => {
      const norm = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
      const f = tout.filter(c => !q || norm(c.r + " " + c.v).includes(norm(q)));
      $("#gl").innerHTML = f.length ? f.map(c => `<div class="terme"><b>${esc(c.r)}</b><p>${esc(c.v)}</p><a href="#/lecon/${c.niveau.id}/${c.lecon.id}" class="doux petit"><img class="mini-niv" src="images/niveaux/${c.niveau.id}.webp" alt=""> ${esc(c.lecon.titre)}</a></div>`).join("") : `<p class="doux">Aucun mot trouvé.</p>`;
    };
    remplir(""); $("#rech").oninput = e => remplir(e.target.value);
  }

  /* ================= SIMULATEUR ================= */
  let auto = null, graph = null, courbe = null, sens = "achat";
  function arreterAuto() { if (auto) { clearInterval(auto); auto = null; } }
  const frais = montant => Math.max(FRAIS_MIN, montant * FRAIS_TAUX);

  function acheter(sym, qte, px, type, levier) {
    levier = levier > 1 ? levier : 1;
    const montant = qte * px, f = frais(montant), apport = montant / levier, emprunt = montant - apport;
    if (apport + f > S.cash + 1e-9) return false;
    S.cash -= apport + f; S.frais += f;
    const p = S.positions[sym] || { qte: 0, pru: 0 };
    if (emprunt > 0) p.dette = r2((p.dette || 0) + emprunt);
    p.pru = (p.pru * p.qte + montant + f) / (p.qte + qte); p.qte += qte; S.positions[sym] = p;
    S.histo.unshift({ jour: S.m.jour, sym, op: "achat", type, qte, prix: px, frais: f });
    reussirMission("premier-achat");
    if (sym === "JB10") reussirMission("acheter-etf");
    if (M.info(sym).groupe === "jack") reussirMission("action-jack");
    if (M.info(sym).groupe === "crypto") reussirMission("premiere-crypto");
    if (sym === "NDC") reussirMission("maison-mere");
    if (type === "limite") reussirMission("ordre-limite");
    return true;
  }
  function vendre(sym, qte, px, type) {
    const p = S.positions[sym]; qte = Math.min(qte, p ? p.qte : 0);
    if (!qte) return false;
    const montant = qte * px, f = frais(montant), res = montant - f - p.pru * qte, rembourse = p.dette ? p.dette * qte / p.qte : 0;
    S.cash += montant - f - rembourse; S.frais += f; p.qte -= qte; if (p.dette) p.dette = r2(p.dette - rembourse);
    if (p.qte <= 0) { delete S.positions[sym]; S.ordres = S.ordres.filter(o => !(o.sym === sym && o.sens === "vente")); }
    S.histo.unshift({ jour: S.m.jour, sym, op: "vente", type, qte, prix: px, frais: f, res });
    reussirMission("premiere-vente");
    if (res > 0) reussirMission("plus-value");
    if (type === "limite") reussirMission("ordre-limite");
    return true;
  }
  /* Effet de levier : si la valeur d'une position ne couvre plus l'argent emprunté (+ 5 % de marge),
     la banque la vend d'office et récupère son argent. Ce qui reste (souvent presque rien) revient en espèces. */
  function liquider() {
    Object.entries(S.positions).forEach(([sym, p]) => {
      if (!p.dette) return;
      const px = M.prix(S.m, sym), valeur = p.qte * px;
      if (valeur - p.dette > valeur * 0.05) return;
      const f = frais(valeur), reste = Math.max(0, valeur - p.dette - f);
      S.cash += reste; S.frais += Math.min(f, Math.max(0, valeur - p.dette));
      S.histo.unshift({ jour: S.m.jour, sym, op: "liquidation", type: "levier", qte: p.qte, prix: px, frais: f, res: reste - (p.qte * p.pru - p.dette) });
      delete S.positions[sym]; S.ordres = S.ordres.filter(o => !(o.sym === sym && o.sens === "vente"));
      toast(`Position ${esc(M.info(sym).nom)} liquidée : le levier a mangé ta mise. Il te reste ${eur(reste)} sur cette ligne.`, "rouge");
    });
  }
  function executerOrdres() {
    const garder = [];
    S.ordres.forEach(o => {
      const b = M.bougies(S.m, o.sym).slice(-1)[0], nom = M.info(o.sym).nom;
      let px = null;
      if (o.sens === "achat" && o.type === "limite") px = b.o <= o.prix ? b.o : b.l <= o.prix ? o.prix : null;
      if (o.sens === "vente" && o.type === "limite") px = b.o >= o.prix ? b.o : b.h >= o.prix ? o.prix : null;
      if (o.sens === "vente" && o.type === "stop") px = b.o <= o.prix ? b.o : b.l <= o.prix ? o.prix : null;
      if (px == null) { garder.push(o); return; }
      const ok = o.sens === "achat" ? acheter(o.sym, o.qte, px, o.type) : vendre(o.sym, o.qte, px, o.type);
      if (ok) toast(`${o.type === "stop" ? "🛑 Stop-loss déclenché" : "📝 Ordre limité exécuté"} : ${o.sens === "achat" ? "achat" : "vente"} de ${o.qte} ${esc(nom)} à ${eur(px)}${o.type === "stop" && px < o.prix ? " (le prix a ouvert sous votre seuil : c'est un gap)" : ""}`, o.type === "stop" ? "rouge" : "vert");
      else toast(`Ordre annulé sur ${esc(nom)} : ${o.sens === "achat" ? "pas assez d'espèces" : "plus d'actions à vendre"}.`);
    });
    // les ordres de vente d'une position vendue entre-temps ont déjà été retirés par vendre()
    S.ordres = garder.filter(o => o.sens === "achat" || S.positions[o.sym]);
  }
  function jourSuivant(nbJours, krach) {
    if (S.defi && S.m.jour >= S.defi.fin) { arreterAuto(); toast("🏁 Le défi est terminé : regarde ton résultat dans « Défi entre amis »."); majSim(); return; }
    if (S.defi) krach = false; // pas de krach à la demande pendant un défi : tout le monde a le même marché
    for (let k = 0; k < nbJours; k++) {
      if (S.defi && S.m.jour >= S.defi.fin) break;
      const evts = M.avancer(S.m, krach && k === 0);
      liquider();
      evts.forEach(e => {
        if (e.type === "dividende" && S.positions[e.sym]) {
          const montant = r2(S.positions[e.sym].qte * e.montant);
          S.cash += montant; S.dividendes += montant;
          S.histo.unshift({ jour: S.m.jour, sym: e.sym, op: "dividende", qte: S.positions[e.sym].qte, prix: e.montant, frais: 0, res: montant });
          toast(`💶 Dividende reçu : ${eur(montant)} de ${esc(M.info(e.sym).nom)}`, "vert");
          reussirMission("toucher-dividende");
        }
        if (e.type === "choc") { toast(esc(sansEmoji(e.texte)), "rouge"); if (Object.keys(S.positions).length) S.krach = { debut: S.m.jour }; }
        if (e.type === "finchoc" && S.krach) {
          if (totalPortefeuille() >= CAPITAL * 0.9) reussirMission("survivre-krach");
          S.krach = null;
        }
        if (e.type === "news" && (S.positions[e.sym] || (e.groupe && Object.keys(S.positions).some(s => M.info(s).groupe === "jack")))) toast(esc(sansEmoji(e.texte)), /^🔴/.test(e.texte) ? "rouge" : /^🟢/.test(e.texte) ? "vert" : "");
      });
      executerOrdres();
      S.valeurs.push({ jour: S.m.jour, total: totalPortefeuille(), indice: S.m.indice[S.m.indice.length - 1].c });
    }
    if (S.defi && S.m.jour >= S.defi.fin) {
      arreterAuto();
      const b = $("#bauto"); if (b) { b.textContent = "⏯ Lecture auto"; b.classList.remove("principal"); }
      toast(`🏁 Défi terminé ! Résultat : <b>${pct((totalPortefeuille() / CAPITAL - 1) * 100)}</b>`, "or");
      parler("Défi terminé. Compare ton résultat avec tes amis !");
    }
    verifierMissions(); sauverS(); majSim();
  }

  /* ---------- défi entre amis ---------- */
  function codeAleatoire() {
    const L = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // sans 0/O ni 1/I, pour ne pas se tromper en recopiant
    let c = ""; const t = new Uint32Array(6); (window.crypto || {}).getRandomValues ? crypto.getRandomValues(t) : t.forEach((_, i) => t[i] = Math.random() * 1e9);
    t.forEach(x => c += L[x % L.length]);
    return c;
  }
  const codePropre = c => String(c || "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 12);
  function lienApp() { return location.href.split("#")[0] + "#/simulateur"; }
  function entrerDefi(code) {
    code = codePropre(code);
    if (code.length < 4) { toast("Le code d'un défi a au moins 4 lettres ou chiffres."); return; }
    arreterAuto(); sauverS();
    let d = lire(CLE_D);
    if (!d || !d.defi || !d.m || d.defi.code !== code) {
      if (d && d.defi && d.m && d.m.jour < d.defi.fin && !confirm(`Tu as déjà un défi en cours (code ${d.defi.code}). Le remplacer par le défi ${code} ?`)) return;
      d = nouveauSimulateur(code);
    }
    S = d; sauverS();
    toast(`🏆 Défi <b>${esc(code)}</b> : 10 000 € fictifs, ${DUREE_DEFI} jours de bourse. Bonne chance !`, "or");
    vueSimulateur($("#vue"));
  }
  function quitterDefi() {
    arreterAuto(); sauverS();
    S = lire(CLE_S); if (!S || !S.m || !S.m.indice || S.defi) S = nouveauSimulateur();
    M.completer(S.m); S.vue.marche = S.vue.marche || "tout";
    vueSimulateur($("#vue"));
  }
  function copier(texte, ok) {
    const fini = () => toast(ok, "vert");
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(texte).then(fini, () => prompt("Copie ce message :", texte));
    else prompt("Copie ce message :", texte);
  }
  function majDefi() {
    const z = $("#defi"); if (!z) return;
    if (!S.defi) {
      const d = lire(CLE_D), enCours = d && d.defi && d.m ? d : null;
      z.innerHTML = `<p class="doux">Le même marché fictif pour tout le monde, 10 000 € chacun, ${DUREE_DEFI} jours de bourse : qui fera le mieux ? Crée un défi et envoie le code à tes amis.</p>
        <div class="boutons"><button class="btn principal" id="d-creer">🏆 Créer un défi</button>${enCours ? `<button class="btn" id="d-reprendre">↩ Reprendre mon défi ${esc(enCours.defi.code)} (jour ${Math.min(DUREE_DEFI, enCours.m.jour - enCours.debut)}/${DUREE_DEFI})</button>` : ""}</div>
        <label class="champ" style="margin-top:12px">J'ai reçu un code<span style="display:flex;gap:8px"><input id="d-code" maxlength="12" autocomplete="off" autocapitalize="characters" placeholder="Ex. K7PX2M" style="text-transform:uppercase;flex:1;min-width:0"><button class="btn" id="d-rejoindre">Rejoindre</button></span></label>`;
      $("#d-creer").onclick = () => entrerDefi(codeAleatoire());
      if ($("#d-reprendre")) $("#d-reprendre").onclick = () => entrerDefi(enCours.defi.code);
      $("#d-rejoindre").onclick = () => entrerDefi($("#d-code").value);
      $("#d-code").onkeydown = e => { if (e.key === "Enter") entrerDefi(e.target.value); };
      return;
    }
    const code = S.defi.code, fait = Math.min(DUREE_DEFI, S.m.jour - S.debut), fini = S.m.jour >= S.defi.fin;
    const perf = (totalPortefeuille() / CAPITAL - 1) * 100;
    const invitation = `🏆 Je te défie sur Jack Bours ! Même marché fictif, 10 000 € chacun, ${DUREE_DEFI} jours de bourse. Code du défi : ${code}\nOuvre le simulateur et entre le code : ${lienApp()}\n(Argent fictif, juste pour apprendre.)`;
    const resultat = `🏁 Défi Jack Bours ${code} terminé : j'ai fait ${pct(perf)} (${eur(totalPortefeuille())}). Et toi ? ${lienApp()}`;
    z.innerHTML = `<div class="defi-tete"><b>Défi ${esc(code)}</b> · jour ${fait} / ${DUREE_DEFI}</div>
      <div class="barre-defi" style="height:8px;border-radius:99px;background:var(--carte2);overflow:hidden;margin:8px 0"><i style="display:block;height:100%;width:${Math.round(fait / DUREE_DEFI * 100)}%;background:var(--jaune)"></i></div>
      <p>${fini ? "🏁 <b>Défi terminé.</b> Ton résultat final" : "Ta performance pour l'instant"} : <b class="${signe(perf)}">${pct(perf)}</b> (${eur(totalPortefeuille())})</p>
      <p class="doux petit">Pas de krach à la demande pendant un défi : tout le monde a exactement le même marché. Ton simulateur habituel t'attend, il n'est pas effacé.</p>
      <div class="boutons">${fini ? `<button class="btn principal" id="d-resultat">📋 Copier mon résultat</button>` : `<button class="btn principal" id="d-inviter">📋 Copier l'invitation</button>`}<button class="btn" id="d-quitter">↩ Revenir à mon simulateur</button></div>`;
    if ($("#d-inviter")) $("#d-inviter").onclick = () => copier(invitation, "Invitation copiée : colle-la dans un message à tes amis.");
    if ($("#d-resultat")) $("#d-resultat").onclick = () => copier(resultat, "Résultat copié : envoie-le à tes amis !");
    $("#d-quitter").onclick = quitterDefi;
  }

  function vueSimulateur(vue) {
    vue.innerHTML = `
      <div class="sim-barre carte">
        <div><div class="doux petit">${S.defi ? `🏆 Défi ${esc(S.defi.code)} · jour de bourse` : "Jour de bourse"}</div><b id="sb-date"></b></div>
        <div class="sim-temps">
          <button class="btn principal" id="b1">▶ Jour suivant</button>
          <button class="btn" id="b5">⏩ +5 jours</button>
          <button class="btn" id="bauto">⏯ Lecture auto</button>
        </div>
        <div class="sim-total"><div class="doux petit">Valeur totale</div><b id="sb-total"></b> <span id="sb-perf"></span></div>
      </div>
      <div class="sim-grille">
        <aside class="carte sim-liste"><h3>Le marché <small class="doux">(fictif)</small></h3>
          <div class="segm segm-marche" id="marches">${[["tout", "Tout"], ["jungle", "Jungle"], ["jack", "Jack"], ["crypto", "Crypto"]].map(([v, t]) => `<button data-m="${v}">${t}</button>`).join("")}</div>
          <div id="liste"></div></aside>
        <section class="carte sim-centre">
          <div id="entete"></div>
          <div class="outils-graph">
            <div class="segm" id="periodes">${[[30, "1 mois"], [60, "3 mois"], [120, "6 mois"], [9999, "Tout"]].map(([v, t]) => `<button data-n="${v}">${t}</button>`).join("")}</div>
            <label class="coche"><input type="checkbox" id="c-mm20"> <span class="pastille jaune"></span>MM20</label>
            <label class="coche"><input type="checkbox" id="c-mm50"> <span class="pastille violet"></span>MM50</label>
            <label class="coche"><input type="checkbox" id="c-vol"> Volume</label>
          </div>
          <div class="graph-zone"><canvas id="graph"></canvas><div class="bulle-graph" id="bulle" hidden></div></div>
          <div id="fiche"></div>
        </section>
        <aside class="carte sim-ticket" id="ticket"></aside>
      </div>
      <div class="sim-bas">
        <section class="carte"><h3>💼 Mon portefeuille</h3><div id="port"></div></section>
        <section class="carte"><h3>📊 Moi contre l'indice</h3><div class="courbe-zone"><canvas id="courbe"></canvas></div><div class="legende"><span><i style="background:var(--jaune)"></i>Mon portefeuille</span><span><i style="background:var(--bleu)"></i>Indice JUNGLE 10</span></div></section>
        <section class="carte"><h3>📝 Ordres en attente</h3><div id="ordres"></div></section>
        <section class="carte"><h3>📰 Actualités</h3><div id="news"></div></section>
        <section class="carte large-2"><h3>🧾 Historique</h3><div id="histo"></div></section>
        <section class="carte"><h3>🏆 Défi entre amis</h3><div id="defi"></div></section>
        <section class="carte"><h3>🧪 Entraînement</h3>
          ${S.defi ? `<p class="doux">Pendant un défi, pas de krach à la demande ni de remise à zéro : tout le monde joue le même marché.</p>` : `<p class="doux">Pour voir comment un portefeuille réagit à une crise, tu peux provoquer un krach (il dure quelques jours).</p>
          <button class="btn ko" id="bkrach">💥 Provoquer un krach</button>`}
          <p class="doux petit">Frais : 0,1 % par ordre (minimum 1 €). Écart achat/vente : 0,05 %. Dividendes tous les ${M.PERIODE_DIVIDENDE} jours de bourse.</p>
          ${S.defi ? "" : `<button class="btn discret" id="breset">↺ Recommencer avec ${eur(CAPITAL, 0)}</button>`}
        </section>
      </div>
      <p class="avertissement">Marché 100 % fictif : les entreprises et les prix sont inventés, l'argent aussi. Pour apprendre, pas pour conseiller.</p>`;
    graph = G.creerBougies($("#graph"), $("#bulle"));
    courbe = G.creerCourbes($("#courbe"));
    $("#b1").onclick = () => jourSuivant(1);
    $("#b5").onclick = () => jourSuivant(5);
    $("#bauto").onclick = () => {
      if (auto) { arreterAuto(); $("#bauto").textContent = "⏯ Lecture auto"; $("#bauto").classList.remove("principal"); }
      else { auto = setInterval(() => jourSuivant(1), 900); $("#bauto").textContent = "⏸ Pause"; $("#bauto").classList.add("principal"); }
    };
    if ($("#bkrach")) $("#bkrach").onclick = () => { if (S.m.choc) { toast("Un krach est déjà en cours !"); return; } jourSuivant(1, true); };
    if ($("#breset")) $("#breset").onclick = () => {
      if (!confirm("Recommencer le simulateur avec 10 000 € fictifs ? Le portefeuille, les ordres et l'historique seront effacés (pas tes missions ni tes leçons).")) return;
      arreterAuto(); S = nouveauSimulateur(); sauverS(); vueSimulateur(vue);
    };
    $$("#periodes button").forEach(b => b.onclick = () => { S.vue.n = +b.dataset.n; sauverS(); majGraph(); });
    $("#c-mm20").checked = S.vue.mm20; $("#c-mm50").checked = S.vue.mm50; $("#c-vol").checked = S.vue.volume;
    const coche = () => { S.vue.mm20 = $("#c-mm20").checked; S.vue.mm50 = $("#c-mm50").checked; S.vue.volume = $("#c-vol").checked; sauverS(); if (S.vue.mm20 && S.vue.mm50) reussirMission("voir-mm"); majGraph(); };
    ["#c-mm20", "#c-mm50", "#c-vol"].forEach(s => $(s).onchange = coche);
    $("#liste").onclick = e => { const r = e.target.closest("[data-sym]"); if (r) choisir(r.dataset.sym); };
    $$("#marches button").forEach(b => b.onclick = () => { S.vue.marche = b.dataset.m; sauverS(); majSim(); });
    $("#port").onclick = e => { const r = e.target.closest("[data-sym]"); if (r) { choisir(r.dataset.sym); $(".sim-centre").scrollIntoView({ behavior: "smooth" }); } };
    $("#ordres").onclick = e => {
      const b = e.target.closest("[data-annuler]"); if (!b) return;
      S.ordres = S.ordres.filter(o => o.id !== +b.dataset.annuler); sauverS(); majSim();
    };
    construireTicket();
    majSim();
  }
  function choisir(sym) { S.selection = sym; sauverS(); construireTicket(); majSim(); }

  function majSim() {
    if (!$("#liste")) return;
    const total = totalPortefeuille(), perf = (total / CAPITAL - 1) * 100;
    $("#sb-date").textContent = dateJour(S.m.jour, true);
    const st = statut(total);
    $("#sb-total").textContent = eur(total); $("#sb-total").className = signe(total - CAPITAL);
    $("#sb-perf").title = st[0];
    $("#sb-perf").innerHTML = `<span class="${signe(perf)}">${pct(perf)}</span> <span class="tag-statut ${st[1]}">${st[0]}</span>`;
    if (total < 100 && !Object.keys(S.positions).length && !S.defi && !S.ruineVu) { S.ruineVu = true; toast(`Tu es ruiné : il ne te reste que ${eur(total)}. Tu peux recommencer avec ${eur(CAPITAL, 0)} en bas de la page.`, "rouge"); }
    if (S.m.choc) $("#sb-date").innerHTML += ` <span class="tag rouge">💥 Krach en cours</span>`;
    majDefi();
    if (S.defi && S.m.jour >= S.defi.fin) ["#b1", "#b5", "#bauto"].forEach(s => { if ($(s)) $(s).disabled = true; });
    // liste des actifs
    $$("#marches button").forEach(b => b.classList.toggle("on", b.dataset.m === S.vue.marche));
    const ligne = a => {
      const sym = a.sym, v = M.variation(S.m, sym), pos = S.positions[sym], idx = M.estIndice(sym);
      return `<button class="actif ${S.selection === sym ? "on" : ""} ${idx ? "indice" : ""}" data-sym="${sym}">
        <span class="a-nom"><img class="a-ico" src="${iconeActif(a)}" alt=""><b>${esc(idx ? a.court : a.nom)}</b><small>${idx ? "" : sym + " · "}${esc(a.secteur)}${pos ? " · 💼 " + pos.qte : ""}</small></span>
        <canvas class="spark" data-spark="${sym}"></canvas>
        <span class="a-prix">${nb(M.prix(S.m, sym))}<small class="${signe(v)}">${pct(v)}</small></span></button>`;
    };
    const jungle = [M.INDICES.INDICE].concat(M.ACTIFS, [M.ETF]), jackL = [M.INDICES.IJW, M.HOLDING].concat(M.FILIALES);
    const voir = g => S.vue.marche === "tout" || S.vue.marche === g;
    $("#liste").innerHTML = (voir("jungle") ? (S.vue.marche === "tout" ? `<div class="liste-titre">🌴 Marché de la jungle</div>` : "") + jungle.map(ligne).join("") : "") +
      (voir("jack") ? `<div class="liste-titre">🌍 Groupe Jack World <small>cotation inventée</small></div>` + jackL.map(ligne).join("") : "") +
      (voir("crypto") ? `<div class="liste-titre">🪙 Cryptomonnaies <small>inventées, très volatiles</small></div>` + M.CRYPTO.map(ligne).join("") : "");
    $$("canvas[data-spark]").forEach(cv => {
      const sym = cv.dataset.spark, b = M.bougies(S.m, sym), vals = b.slice(-30).map(x => x.c);
      G.mini(cv, vals, vals[vals.length - 1] >= vals[0] ? getComputedStyle(document.documentElement).getPropertyValue("--vert") : getComputedStyle(document.documentElement).getPropertyValue("--rouge"));
    });
    majEntete(); majGraph(); majTicket(); majPortefeuille(); majOrdres(); majNews(); majHisto(); majCourbe();
  }
  function majEntete() {
    const sym = S.selection, idx = M.estIndice(sym), info = M.info(sym);
    const b = M.bougies(S.m, sym), der = b[b.length - 1], v = M.variation(S.m, sym);
    $("#entete").innerHTML = `<div class="entete-actif"><div><h2><img class="titre-ico" src="${iconeActif(info)}" alt="">${esc(info.nom)} <small class="doux">${idx ? "" : sym}</small></h2><span class="tag">${esc(info.secteur)}</span>${info.profil ? ` <span class="tag">${esc(info.profil)}</span>` : ""}${info.groupe === "jack" ? ` <span class="tag jw">🌍 Groupe Jack World</span>` : ""}</div>
      <div class="entete-prix"><b>${idx ? nb(der.c) + " pts" : eur(der.c)}</b><span class="${signe(v)}">${pct(v)} aujourd'hui</span></div></div>`;
    const per = idx ? null : M.per(S.m, sym), rdt = idx ? 0 : M.rendement(sym), pos = S.positions[sym];
    const b20 = b.slice(-20), haut20 = Math.max(...b20.map(x => x.h)), bas20 = Math.min(...b20.map(x => x.l));
    const v20 = (der.c / b[Math.max(0, b.length - 21)].c - 1) * 100;
    $("#fiche").innerHTML = `<p>${esc(info.desc)}</p>
      <div class="stats">
        <div><small>Sur 1 mois</small><b class="${signe(v20)}">${pct(v20)}</b></div>
        <div><small>Plus haut 1 mois</small><b>${nb(haut20)}</b></div>
        <div><small>Plus bas 1 mois</small><b>${nb(bas20)}</b></div>
        ${per ? `<div title="Prix ÷ bénéfice par action"><small>PER</small><b>${nb(per, 1)}</b></div>` : info.groupe === "crypto" ? `<div title="Une crypto n'a pas d'entreprise derrière"><small>PER</small><b>sans objet</b></div>` : !idx && !info.etf ? `<div title="Pas de bénéfice : le PER ne veut rien dire"><small>PER</small><b>aucun (pas de bénéfice)</b></div>` : ""}
        ${!idx && !info.etf && info.groupe !== "crypto" ? `<div title="Dividende annuel ÷ prix"><small>Rendement dividende</small><b>${rdt ? nb(rdt, 1) + " %" : "aucun"}</b></div>` : ""}
        ${pos ? `<div><small>Ma position</small><b>${pos.qte} × PRU ${nb(pos.pru)}</b></div>` : ""}
      </div>`;
  }
  function majGraph() {
    if (!graph) return;
    const sym = S.selection, data = M.bougies(S.m, sym);
    const lignes = [];
    const pos = S.positions[sym];
    if (pos) lignes.push({ prix: pos.pru, couleur: getComputedStyle(document.documentElement).getPropertyValue("--jaune"), texte: "Mon prix de revient " + nb(pos.pru) });
    S.ordres.filter(o => o.sym === sym).forEach(o => lignes.push({ prix: o.prix, couleur: getComputedStyle(document.documentElement).getPropertyValue(o.type === "stop" ? "--rouge" : o.sens === "achat" ? "--vert" : "--bleu"), texte: (o.type === "stop" ? "Stop-loss " : o.sens === "achat" ? "Achat limité " : "Vente limitée ") + nb(o.prix) }));
    graph.maj(data, { n: S.vue.n, mm20: S.vue.mm20, mm50: S.vue.mm50, volume: S.vue.volume, lignes, libelleJour: (i, l) => dateJour(i, l) });
    $$("#periodes button").forEach(b => b.classList.toggle("on", +b.dataset.n === S.vue.n));
  }

  function construireTicket() {
    const t = $("#ticket"); if (!t) return;
    const sym = S.selection;
    if (sym === "INDICE") {
      t.innerHTML = `<h3>🛒 Passer un ordre</h3>${jack("On ne peut pas acheter un indice directement. Pour avoir tout le JUNGLE 10 d'un coup, achète l'<b>ETF JB10</b> : il le copie.", "", "explique")}<button class="btn principal large" id="vers-etf">Voir l'ETF JB10</button>`;
      $("#vers-etf").onclick = () => choisir("JB10");
      return;
    }
    if (sym === "IJW") {
      t.innerHTML = `<h3>🛒 Passer un ordre</h3>${jack("L'indice JACK WORLD ne s'achète pas. Pour avoir un bout de tout le groupe d'un coup, achète la maison mère, <b>NEW DUC</b> : elle possède toutes les filiales.", "", "explique")}<button class="btn principal large" id="vers-ndc">Voir NEW DUC</button>`;
      $("#vers-ndc").onclick = () => choisir("NDC");
      return;
    }
    if (!S.positions[sym] && sens === "vente") sens = "achat";
    t.innerHTML = `<h3>🛒 Passer un ordre <small class="doux">${sym}</small></h3>
      <div class="onglets-sens"><button data-s="achat" class="${sens === "achat" ? "on achat" : ""}">Acheter</button><button data-s="vente" class="${sens === "vente" ? "on vente" : ""}" ${S.positions[sym] ? "" : `disabled title="Vous n’avez pas cette action"`}>Vendre</button></div>
      <label class="champ">Type d'ordre
        <select id="t-type"><option value="marche">Au marché (tout de suite)</option><option value="limite">À cours limité</option>${sens === "vente" ? `<option value="stop">Stop-loss</option>` : ""}</select></label>
      <label class="champ" id="t-levier-l" ${sens === "achat" && sym !== "JEUR" && sym !== "JUSD" ? "" : "hidden"}>Effet de levier
        <select id="t-levier">${LEVIERS.map(l => `<option value="${l}">${l === 1 ? "Sans levier (x1)" : "x" + l + (l >= 5 ? " (très risqué)" : "")}</option>`).join("")}</select></label>
      <label class="champ" id="t-prix-l" hidden><span id="t-prix-txt">Prix limite</span><input type="number" id="t-prix" step="0.01" min="0.01" inputmode="decimal"></label>
      <label class="champ">Quantité<span class="qte-ligne"><input type="number" id="t-qte" min="1" step="1" value="${sens === "vente" ? S.positions[sym].qte : 10}" inputmode="numeric"><button class="btn discret" id="t-max" type="button">Max</button></span></label>
      <div class="estim" id="t-estim"></div>
      <button class="btn large ${sens}" id="t-go">${sens === "achat" ? "Acheter" : "Vendre"}</button>
      <p class="aide" id="t-aide"></p>
      <details class="calc"><summary>Combien en acheter ? (règle du 1 %)</summary>
        <label class="champ">Risque accepté (% du portefeuille)<input type="number" id="k-risque" value="1" min="0.1" max="10" step="0.1"></label>
        <label class="champ">Mon stop-loss serait à (€)<input type="number" id="k-stop" step="0.01" min="0.01"></label>
        <div id="k-res" class="doux"></div></details>
      <div class="cash">Espèces disponibles : <b id="t-cash"></b></div>`;
    $$(".onglets-sens button").forEach(b => b.onclick = () => { if (b.disabled) return; sens = b.dataset.s; construireTicket(); majTicket(); });
    $("#t-type").onchange = majTicket; $("#t-qte").oninput = majTicket; $("#t-prix").oninput = majTicket; $("#t-levier").onchange = majTicket;
    $("#t-max").onclick = () => {
      const px = prixTicket();
      if (sens === "vente") $("#t-qte").value = S.positions[sym].qte;
      else { const L = levierTicket(); let q = Math.floor(S.cash / (px * (1 / L + FRAIS_TAUX))); while (q > 0 && q * px / L + frais(q * px) > S.cash) q--; $("#t-qte").value = Math.max(0, q); }
      majTicket();
    };
    const calc = () => {
      const px = M.prix(S.m, sym), risque = totalPortefeuille() * (+$("#k-risque").value || 1) / 100, stop = +$("#k-stop").value;
      if (!stop || stop >= px) { $("#k-res").innerHTML = `Mets un stop sous le cours actuel (${nb(px)} €). Exemple : ${nb(px * 0.93)} € (−7 %).`; return; }
      const q = Math.floor(risque / (px - stop));
      $("#k-res").innerHTML = `Tu risques ${eur(risque)} au maximum. Écart jusqu'au stop : ${eur(px - stop)} par action.<br>👉 <b>${q} action(s)</b> (${eur(q * px)}). <button class="btn discret" id="k-use" type="button">Utiliser</button>`;
      const u = $("#k-use"); if (u) u.onclick = () => { $("#t-qte").value = q; majTicket(); };
    };
    $("#k-risque").oninput = calc; $("#k-stop").oninput = calc; calc();
    $("#t-go").onclick = passerOrdre;
    majTicket();
  }
  function prixTicket() {
    const type = $("#t-type").value, px = M.prix(S.m, S.selection);
    if (type === "marche") return r2(px * (sens === "achat" ? 1 + SPREAD : 1 - SPREAD));
    return +$("#t-prix").value || px;
  }
  function levierTicket() { const e = $("#t-levier"), l = $("#t-levier-l"); return e && l && !l.hidden && $("#t-type") && $("#t-type").value === "marche" ? +e.value || 1 : 1; }
  function majTicket() {
    if (!$("#t-type") || M.estIndice(S.selection)) return;
    const type = $("#t-type").value, sym = S.selection, cours = M.prix(S.m, sym);
    const pl = $("#t-prix-l"); pl.hidden = type === "marche";
    const ll = $("#t-levier-l"); if (ll) { const ok = sens === "achat" && type === "marche" && sym !== "JEUR" && sym !== "JUSD"; ll.hidden = !ok; if (!ok) $("#t-levier").value = "1"; }
    $("#t-prix-txt").textContent = type === "stop" ? "Seuil de déclenchement (€)" : sens === "achat" ? "Prix maximum (€)" : "Prix minimum (€)";
    if (type !== "marche" && !$("#t-prix").value) $("#t-prix").value = (type === "stop" ? cours * 0.93 : sens === "achat" ? cours * 0.97 : cours * 1.05).toFixed(2);
    const qte = Math.max(0, Math.floor(+$("#t-qte").value || 0)), px = prixTicket(), montant = qte * px, f = qte ? frais(montant) : 0;
    $("#t-estim").innerHTML = `<div><span>Cours actuel</span><b>${eur(cours)}</b></div><div><span>${type === "marche" ? "Prix estimé" : "Prix visé"}</span><b>${eur(px)}</b></div><div><span>Montant</span><b>${eur(montant)}</b></div><div><span>Frais</span><b>${eur(f)}</b></div>${sens === "achat" && levierTicket() > 1 ? `<div><span>Emprunté (x${levierTicket()})</span><b>${eur(montant - montant / levierTicket())}</b></div>` : ""}<div class="total"><span>${sens === "achat" ? "Total à payer" : "Vous recevrez"}</span><b>${eur(sens === "achat" ? montant / levierTicket() + f : montant - f - (S.positions[sym] && S.positions[sym].dette ? S.positions[sym].dette * Math.min(qte, S.positions[sym].qte) / S.positions[sym].qte : 0))}</b></div>`;
    $("#t-aide").textContent = {
      marche: levierTicket() > 1 ? `Levier x${levierTicket()} : tu ne paies que ${nb(100 / levierTicket(), 0)} % du montant, le reste est emprunté. Gains et pertes sont multipliés par ${levierTicket()}. Si le prix baisse d'environ ${nb(95 / levierTicket(), 0)} %, la position est liquidée et ta mise est perdue.` : "Exécuté tout de suite au cours actuel, avec un petit écart de prix (0,05 %).",
      limite: sens === "achat" ? "L'ordre attend que le prix descende jusqu'à votre prix maximum. Il peut ne jamais être exécuté." : "L'ordre attend que le prix monte jusqu'à votre prix minimum : c'est une prise de profit.",
      stop: "Si le prix touche le seuil, vos actions sont vendues pour limiter la perte. En cas de gap, la vente se fait plus bas."
    }[type];
    $("#t-cash").textContent = eur(S.cash);
  }
  function passerOrdre() {
    const sym = S.selection, type = $("#t-type").value, qte = Math.floor(+$("#t-qte").value || 0), cours = M.prix(S.m, sym), nom = M.info(sym).nom;
    if (qte < 1) { toast("Indique une quantité d'au moins 1."); return; }
    const pos = S.positions[sym];
    if (sens === "vente" && (!pos || qte > pos.qte)) { toast(`Tu n'as que ${pos ? pos.qte : 0} action(s) ${esc(nom)}.`); return; }
    if (type === "marche") {
      const px = prixTicket();
      const L = sens === "achat" ? levierTicket() : 1;
      const ok = sens === "achat" ? acheter(sym, qte, px, "marche", L) : vendre(sym, qte, px, "marche");
      if (!ok) { toast("Pas assez d'espèces pour cet achat (frais compris). Essaie le bouton Max."); return; }
      toast(`${sens === "achat" ? "Achat" : "Vente"} de ${qte} ${esc(nom)} à ${eur(px)}${L > 1 ? ` avec un levier x${L}` : ""}`, "vert");
    } else {
      const lim = r2(+$("#t-prix").value);
      if (!(lim > 0)) { toast("Indique un prix."); return; }
      if (type === "stop") {
        if (lim >= cours) { toast("Le seuil d'un stop-loss doit être sous le cours actuel."); return; }
        S.ordres.push({ id: S.nextId++, sym, sens: "vente", type: "stop", prix: lim, qte, jour: S.m.jour });
        reussirMission("stop-loss");
        toast(`🛑 Stop-loss placé à ${eur(lim)} sur ${esc(nom)}.`);
      } else if (sens === "achat") {
        if (lim >= cours) {
          const px = r2(cours * (1 + SPREAD));
          if (!acheter(sym, qte, px, "limite")) { toast("Pas assez d'espèces."); return; }
          toast(`Ton prix maximum est au-dessus du cours : achat exécuté tout de suite à ${eur(px)}.`, "vert");
        } else {
          if (qte * lim + frais(qte * lim) > S.cash) { toast("Pas assez d'espèces pour cet ordre."); return; }
          S.ordres.push({ id: S.nextId++, sym, sens: "achat", type: "limite", prix: lim, qte, jour: S.m.jour });
          toast(`📝 Ordre d'achat limité à ${eur(lim)} enregistré. Il attend que le prix descende.`);
        }
      } else {
        if (lim <= cours) {
          const px = r2(cours * (1 - SPREAD)); vendre(sym, qte, px, "limite");
          toast(`Ton prix minimum est sous le cours : vente exécutée tout de suite à ${eur(px)}.`, "vert");
        } else {
          S.ordres.push({ id: S.nextId++, sym, sens: "vente", type: "limite", prix: lim, qte, jour: S.m.jour });
          toast(`📝 Ordre de vente limité à ${eur(lim)} enregistré (prise de profit).`);
        }
      }
    }
    S.valeurs[S.valeurs.length - 1].total = totalPortefeuille();
    verifierMissions(); sauverS(); construireTicket(); majSim();
  }

  function majPortefeuille() {
    const total = totalPortefeuille(), investi = total - S.cash, perf = (total / CAPITAL - 1) * 100, pi = perfIndice();
    const pos = Object.entries(S.positions);
    $("#port").innerHTML = `<div class="resume">
        <div><small>Valeur totale</small><b class="${signe(total - CAPITAL)}">${eur(total)}</b></div><div><small>Espèces</small><b>${eur(S.cash)}</b></div>
        <div><small>Investi</small><b>${eur(investi)}</b></div><div><small>Performance</small><b class="${signe(perf)}">${pct(perf)}</b></div>
        <div><small>Indice depuis le départ</small><b class="${signe(pi)}">${pct(pi)}</b></div><div><small>Dividendes · frais</small><b>${eur(S.dividendes)} · ${eur(S.frais)}</b></div></div>
      ${pos.length ? `<div class="table-defil"><table><thead><tr><th>Actif</th><th>Qté</th><th>PRU</th><th>Cours</th><th>Valeur</th><th>+/− latent</th><th>Poids</th></tr></thead><tbody>
        ${pos.map(([sym, p]) => { const c = M.prix(S.m, sym), val = p.qte * c - (p.dette || 0), lat = p.qte * c - p.qte * p.pru, latp = p.dette ? lat / (p.qte * p.pru - p.dette) * 100 : (c / p.pru - 1) * 100;
          return `<tr data-sym="${sym}" class="clic"><td><b>${sym}</b> <small class="doux">${esc(M.info(sym).nom)}</small></td><td>${p.qte}</td><td>${nb(p.pru)}</td><td>${nb(c)}</td><td>${eur(val)}${p.dette ? `<br><small class="doux">levier · ${eur(p.dette, 0)} emprunté</small>` : ""}</td><td class="${signe(lat)}">${eur(lat)}<br><small>${pct(latp)}</small></td><td>${nb(val / total * 100, 0)} %</td></tr>`; }).join("")}
      </tbody></table></div>` : `<p class="doux">Aucune action pour l'instant. Choisis une entreprise dans la liste et achète !</p>`}`;
  }
  function majOrdres() {
    $("#ordres").innerHTML = S.ordres.length ? `<div class="table-defil"><table><thead><tr><th>Actif</th><th>Ordre</th><th>Qté</th><th>Prix</th><th></th></tr></thead><tbody>
      ${S.ordres.map(o => `<tr><td><b>${o.sym}</b></td><td>${o.type === "stop" ? "🛑 Stop-loss" : o.sens === "achat" ? "Achat limité" : "Vente limitée"}</td><td>${o.qte}</td><td>${nb(o.prix)}</td><td><button class="btn discret petit" data-annuler="${o.id}">Annuler</button></td></tr>`).join("")}
      </tbody></table></div>` : `<p class="doux">Aucun ordre en attente. Les ordres limités et les stop-loss apparaissent ici.</p>`;
  }
  function majNews() {
    const n = S.m.news.slice(-12).reverse();
    $("#news").innerHTML = n.length ? `<ul class="news">${n.map(x => `<li class="${x.type} ${/^🟢/.test(x.texte) ? "pos" : /^(🔴|💥)/.test(x.texte) ? "neg" : ""}"><small class="doux">${dateJour(x.jour)}</small> ${esc(sansEmoji(x.texte))}</li>`).join("")}</ul>` : `<p class="doux">Pas d'actualité.</p>`;
  }
  function majHisto() {
    const h = S.histo.slice(0, 40);
    $("#histo").innerHTML = h.length ? `<div class="table-defil"><table><thead><tr><th>Date</th><th>Opération</th><th>Actif</th><th>Qté</th><th>Prix</th><th>Frais</th><th>Résultat</th></tr></thead><tbody>
      ${h.map(x => `<tr><td>${dateJour(x.jour)}</td><td>${x.op === "achat" ? "🟢 Achat" : x.op === "vente" ? "🔴 Vente" : x.op === "liquidation" ? "Liquidation (levier)" : "💶 Dividende"}${x.type && x.type !== "marche" && x.type !== "levier" ? ` <small class="doux">(${x.type === "stop" ? "stop-loss" : "limité"})</small>` : ""}</td><td>${x.sym}</td><td>${x.qte}</td><td>${nb(x.prix)}</td><td>${x.frais ? nb(x.frais) : "–"}</td><td class="${x.res != null ? signe(x.res) : ""}">${x.res != null ? eur(x.res) : "–"}</td></tr>`).join("")}
      </tbody></table></div>` : `<p class="doux">Aucune opération pour l'instant.</p>`;
  }
  function majCourbe() {
    if (!courbe) return;
    const v0 = S.valeurs[0];
    const cs = getComputedStyle(document.documentElement);
    courbe.maj([
      { nom: "Indice", couleur: cs.getPropertyValue("--bleu"), valeurs: S.valeurs.map(v => (v.indice / v0.indice - 1) * 100) },
      { nom: "Moi", couleur: cs.getPropertyValue("--jaune"), valeurs: S.valeurs.map(v => (v.total / CAPITAL - 1) * 100) }
    ], { suffixe: " %", zero: true });
  }
  let redim = null;
  window.addEventListener("resize", () => { clearTimeout(redim); redim = setTimeout(() => { if (graph && $("#graph")) { graph.redessiner(); courbe.redessiner(); } }, 150); });

  /* ================= ESPACE JACK WORLD ================= */
  function vueJackWorld(vue) {
    const nj = N.find(n => n.bonus), ni = N.indexOf(nj), t = P.tests[nj.id];
    const mJack = MISSIONS.filter(m => ["action-jack", "maison-mere", "croissance-rendement", "jack-et-jungle"].includes(m.id));
    const cs = getComputedStyle(document.documentElement);
    const carte = (a, grande) => {
      const v = M.variation(S.m, a.sym), v3 = M.variation(S.m, a.sym, 60), per = M.per(S.m, a.sym), pos = S.positions[a.sym];
      return `<article class="jw-ent ${grande ? "grande" : ""}">
        <div class="jw-ent-tete"><img src="images/jack/${a.img}.png" alt=""><div><b>${esc(a.nom)}</b><small>${a.sym} · ${esc(a.secteur)}</small></div><span class="tag">${esc(a.profil)}</span></div>
        <div class="jw-ent-prix"><b>${eur(M.prix(S.m, a.sym))}</b><span class="${signe(v)}">${pct(v)}</span></div>
        <canvas class="jw-spark" data-jwspark="${a.sym}"></canvas>
        <p class="doux petit">${esc(a.desc)}</p>
        <div class="stats">
          <div><small>Sur 3 mois</small><b class="${signe(v3)}">${pct(v3)}</b></div>
          <div><small>PER</small><b>${per ? nb(per, 1) : "aucun"}</b></div>
          <div><small>Dividende</small><b>${a.div ? nb(a.div * 100, 1) + " %" : "aucun"}</b></div>
          ${pos ? `<div><small>Ma position</small><b>${pos.qte} × ${nb(pos.pru)}</b></div>` : ""}
        </div>
        <button class="btn principal large" data-trader="${a.sym}">📈 Trader ${esc(a.nom)}</button>
      </article>`;
    };
    const ij = M.variation(S.m, "IJW", 60), ij10 = M.variation(S.m, "INDICE", 60);
    vue.innerHTML = `
      <section class="carte jw-hero">
        <img src="images/jack/jw.png" alt="" class="jw-logo">
        <div><h1>Espace Jack World</h1>
          <p>Le groupe <b>NEW DUC</b> et ses filiales ont leur propre Bourse… pour de faux. Apprends avec le cours, puis entraîne-toi à acheter et vendre leurs actions avec tes 10 000 € fictifs.</p>
          <p class="doux petit">Attention : aucune de ces entreprises n'est vraiment cotée : les prix, les PER et les dividendes sont inventés pour s'entraîner.</p></div>
        <div class="jw-temps"><div class="doux petit">${dateJour(S.m.jour, true)}</div><button class="btn" id="jw-1">▶ Jour suivant</button><a class="btn principal" href="#/simulateur" id="jw-sim">📈 Ouvrir le simulateur</a></div>
      </section>

      <section class="carte">
        <h2>📚 Le cours <span class="doux">${nj.lecons.filter(leconReussie).length} / ${nj.lecons.length} leçons</span></h2>
        <div class="lecons">${nj.lecons.map(l => { const s = P.quiz[l.id];
          return `<a class="lecon-tuile" href="#/lecon/${nj.id}/${l.id}"><span class="em">${iconeLecon(l)}</span><b>${esc(l.titre)}</b><small>${s != null ? (s >= REUSSITE ? `<i class="coche-mini"></i> ` : "À refaire · ") + "Quiz : " + s + " %" : P.lues[l.id] ? "Lue · quiz à faire" : "Nouvelle"}</small></a>`; }).join("")}
          <a class="lecon-tuile" href="#/test/${nj.id}"><span class="em"><img class="ic-lecon" src="images/niveaux/jw.webp" alt=""></span><b>Test Jack World</b><small>${t != null ? (t >= REUSSITE ? `<i class="coche-mini"></i> ` : "À refaire · ") + Math.round(t / 10) + "/10" : "10 questions"}</small></a>
        </div>
      </section>

      <section class="carte">
        <h2>📊 Le groupe contre le marché <span class="doux">sur 6 mois</span></h2>
        <p class="doux">L'indice JACK WORLD (moyenne des 7 filiales) comparé à l'indice JUNGLE 10. Sur 3 mois : <b class="${signe(ij)}">${pct(ij)}</b> pour Jack World, <b class="${signe(ij10)}">${pct(ij10)}</b> pour la jungle.</p>
        <div class="courbe-zone"><canvas id="jw-courbe"></canvas></div>
        <div class="legende"><span><i style="background:var(--violet)"></i>Indice JACK WORLD</span><span><i style="background:var(--bleu)"></i>Indice JUNGLE 10</span></div>
      </section>

      <h2 class="jw-titre">🏛️ La maison mère</h2>
      ${carte(M.HOLDING, true)}
      <h2 class="jw-titre">🧩 Les 7 filiales</h2>
      <div class="jw-grille">${M.FILIALES.map(a => carte(a)).join("")}</div>

      <section class="carte">
        <h2>🏅 Missions Jack World <span class="doux">${mJack.filter(m => P.missions[m.id]).length} / ${mJack.length}</span></h2>
        <div class="missions">${mJack.map(m => `<div class="mission ${P.missions[m.id] ? "faite" : ""}"><span class="em"><img class="med-mission" src="images/missions/${m.id}.webp" alt="">${P.missions[m.id] ? `<i class="coche" aria-label="réussie"></i>` : ""}</span><div><b>${esc(m.titre)}</b><small>${esc(m.texte)}</small></div></div>`).join("")}</div>
      </section>
      <p class="avertissement">Cotations inventées : NEW DUC et ses filiales ne sont pas en Bourse. Jack Bours sert à apprendre, ce n'est pas un conseil en investissement.</p>`;

    $$("canvas[data-jwspark]").forEach(cv => {
      const vals = M.bougies(S.m, cv.dataset.jwspark).slice(-60).map(x => x.c);
      G.mini(cv, vals, cs.getPropertyValue(vals[vals.length - 1] >= vals[0] ? "--vert" : "--rouge"));
    });
    const c = G.creerCourbes($("#jw-courbe")), n = 120;
    const serie = sym => { const b = M.bougies(S.m, sym).slice(-n), v0 = b[0].c; return b.map(x => (x.c / v0 - 1) * 100); };
    c.maj([{ nom: "JUNGLE 10", couleur: cs.getPropertyValue("--bleu"), valeurs: serie("INDICE") }, { nom: "JACK WORLD", couleur: cs.getPropertyValue("--violet"), valeurs: serie("IJW") }], { suffixe: " %", zero: true });
    $$("[data-trader]").forEach(b => b.onclick = () => { S.selection = b.dataset.trader; S.vue.marche = "jack"; sens = "achat"; sauverS(); location.hash = "#/simulateur"; });
    $("#jw-sim").onclick = () => { S.vue.marche = "jack"; if (M.info(S.selection).groupe !== "jack") S.selection = "NDC"; sauverS(); };
    $("#jw-1").onclick = () => { jourSuivant(1); const y = window.scrollY; vueJackWorld(vue); window.scrollTo(0, y); };
  }

  /* ================= RÉGLAGES ================= */
  function vueReglages(vue) {
    vue.innerHTML = `<h1>⚙️ Réglages</h1>
      <section class="carte reglages">
        <label class="champ">Mon prénom<input id="r-prenom" value="${esc(P.prenom)}" placeholder="Pour que Léon te salue" autocomplete="given-name"></label>
        <label class="champ">Thème<select id="r-theme"><option value="sombre">Sombre</option><option value="clair">Clair</option><option value="auto">Comme l'ordinateur</option></select></label>
        <label class="coche grande"><input type="checkbox" id="r-voix"> Léon lit les explications à voix haute après une erreur</label>
        <button class="btn" id="r-test">🔊 Tester la voix</button>
        <label class="coche grande"><input type="checkbox" id="r-libre"> Mode libre : tous les niveaux ouverts sans test</label>
      </section>
      <section class="carte reglages">
        <h2>💾 Sauvegarde</h2>
        <p class="doux">Tout est enregistré dans ce navigateur. Pour changer d'ordinateur, exporte puis importe le fichier.</p>
        <div class="boutons"><button class="btn" id="r-export">⬇ Exporter ma sauvegarde</button><label class="btn">⬆ Importer<input type="file" id="r-import" accept=".json,application/json" hidden></label></div>
      </section>
      <section class="carte reglages">
        <h2>🧹 Repartir de zéro</h2>
        <div class="boutons"><button class="btn ko" id="r-sim">Effacer le simulateur</button><button class="btn ko" id="r-prog">Effacer ma progression (leçons, cartes, missions)</button></div>
      </section>
      <section class="carte reglages"><h2>ℹ️ À propos</h2><p class="doux">Jack Bours apprend les bases de la Bourse avec un marché inventé et de l'argent fictif. Les règles fiscales sont simplifiées et peuvent changer. Rien ici n'est un conseil en investissement.</p>
        <p><a href="../index.html">Voir la page de présentation</a></p></section>`;
    $("#r-theme").value = P.reglages.theme; $("#r-voix").checked = P.reglages.voix; $("#r-libre").checked = P.reglages.libre;
    $("#r-prenom").oninput = e => { P.prenom = e.target.value.trim().slice(0, 30); sauverP(); };
    $("#r-theme").onchange = e => { P.reglages.theme = e.target.value; sauverP(); appliquerTheme(); };
    $("#r-voix").onchange = e => { P.reglages.voix = e.target.checked; sauverP(); };
    $("#r-libre").onchange = e => { P.reglages.libre = e.target.checked; sauverP(); };
    $("#r-test").onclick = () => parler("Salut " + (P.prenom || "") + " ! Moi c'est Léon. On apprend la Bourse ensemble, sans risquer un centime.", true);
    $("#r-export").onclick = () => {
      const blob = new Blob([JSON.stringify({ app: "jackbours", version: 1, progression: P, simulateur: S })], { type: "application/json" });
      const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "jackbours-sauvegarde-" + new Date().toISOString().slice(0, 10) + ".json"; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    };
    $("#r-import").onchange = e => {
      const f = e.target.files[0]; if (!f) return;
      const r = new FileReader();
      r.onload = () => {
        try {
          const d = JSON.parse(r.result);
          if (d.app !== "jackbours" || !d.progression || !d.simulateur || !d.simulateur.m) throw new Error();
          P = Object.assign(nouvelleProgression(), d.progression); S = d.simulateur; sauverP(); sauverS(); appliquerTheme();
          toast("Sauvegarde importée.", "vert"); route();
        } catch (err) { toast("Ce fichier n'est pas une sauvegarde Jack Bours."); }
      };
      r.readAsText(f);
    };
    $("#r-sim").onclick = () => { if (confirm("Effacer le simulateur et repartir avec 10 000 € fictifs ? (Ton défi entre amis, s'il y en a un, est gardé.)")) { S = nouveauSimulateur(); sauverS(); toast("Simulateur remis à zéro."); } };
    $("#r-prog").onclick = () => { if (confirm("Effacer toute ta progression (quiz, tests, cartes, missions) ? C'est définitif.")) { const reg = P.reglages, pre = P.prenom; P = nouvelleProgression(); P.reglages = reg; P.prenom = pre; sauverP(); toast("Progression effacée."); } };
  }

  /* ---------- démarrage ---------- */
  $("#nav").innerHTML = NAV.map(([v, e, t]) => `<a href="#/${v}" data-v="${v}"><img class="nav-ico" src="images/menu/${v}.webp" alt=""><span>${t}</span></a>`).join("");
  window.addEventListener("hashchange", route);
  route();

  /* Finition V5 : plus d'émojis en tête des titres, boutons et étiquettes (les icônes illustrées les remplacent).
     Ne touche qu'à l'affichage : les textes des cours, des actualités et des messages restent intacts. */
  const EMOJI_DEBUT = /^\s*(?:(?:\p{Extended_Pictographic}|\p{Regional_Indicator}{2})(?:\uFE0F|\u200D\p{Extended_Pictographic})*\s*)+/u;
  const A_NETTOYER = "h1, h2, h3, .btn, .liste-titre, .segm button, .niveau-test a, .sim-barre button";
  function nettoyerEmojis(racine) {
    racine.querySelectorAll(A_NETTOYER).forEach(el => {
      const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, { acceptNode: n => n.nodeValue.trim() ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP });
      const t = w.nextNode();
      if (t && EMOJI_DEBUT.test(t.nodeValue)) { const reste = t.nodeValue.replace(EMOJI_DEBUT, ""); if (reste.trim() || el.textContent.trim() !== t.nodeValue.trim()) t.nodeValue = reste; }
    });
  }
  let nettoyagePrevu = false;
  new MutationObserver(() => { if (!nettoyagePrevu) { nettoyagePrevu = true; requestAnimationFrame(() => { nettoyagePrevu = false; nettoyerEmojis(document.body); }); } })
    .observe(document.body, { childList: true, subtree: true });
  nettoyerEmojis(document.body);
})();
