/* Jack Moteur — la base commune des jeux de Jack Jeux.
   1. La qualité : trois niveaux (Rapide, Équilibré, Beau), choisis tout seuls selon l'appareil,
      retenus d'une partie à l'autre, et baissés en pleine partie si ça rame.
   2. Le rendu : crée le moteur Three.js avec les bons réglages pour ce niveau.
   3. La boucle : temps de jeu stable, pause quand l'onglet est caché, ralenti (pour les KO, les buts…).
   À charger après three.min.js : <script src="../moteur/jack-moteur.js"></script> */
(() => {
  'use strict';
  const CLE = 'jackjeux.qualite';
  const tactile = matchMedia('(pointer:coarse)').matches;
  const ram = navigator.deviceMemory || 4, coeurs = navigator.hardwareConcurrency || 4;
  // ombres = taille de la carte d'ombres (0 = pas d'ombres), dpr = netteté maximum
  const NIVEAUX = {
    rapide:    { nom: 'Rapide',    dpr: 0.85, ombres: 0,    douces: false, aa: false, detail: 0 },
    equilibre: { nom: 'Équilibré', dpr: 1.25, ombres: 1024, douces: false, aa: false, detail: 1 },
    beau:      { nom: 'Beau',      dpr: 1.75, ombres: 2048, douces: true,  aa: true,  detail: 2 },
  };
  const ORDRE = ['rapide', 'equilibre', 'beau'];
  const auto = () => tactile ? (ram >= 6 && coeurs >= 8 ? 'equilibre' : 'rapide') : (ram >= 4 ? 'beau' : 'equilibre');
  let choix = 'auto'; try { choix = localStorage.getItem(CLE) || 'auto'; } catch {}
  let niveau = NIVEAUX[choix] ? choix : auto();
  let R = null, dpr = 1, abaisse = null;

  const Q = () => NIVEAUX[niveau];
  const dprMax = () => Math.min(devicePixelRatio || 1, Q().dpr);

  function creerRendu(canvas) {
    const q = Q();
    R = new THREE.WebGLRenderer({ canvas, antialias: q.aa, powerPreference: 'high-performance', stencil: false });
    R.outputEncoding = THREE.sRGBEncoding; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 0.95;
    R.shadowMap.enabled = q.ombres > 0; R.shadowMap.type = q.douces ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap;
    dpr = dprMax();
    return R;
  }
  // à appeler sur chaque lumière qui fait de l'ombre
  function ombre(lumiere, taille = 2048) {
    const q = Q(); lumiere.castShadow = q.ombres > 0;
    const t = Math.min(taille, q.ombres || 512); lumiere.shadow.mapSize.set(t, t);
    return lumiere;
  }
  // une scène déjà construite passe au niveau actuel (ombres coupées ou remises)
  function appliquer(scene) {
    if (!R || !scene) return; const q = Q(); R.shadowMap.enabled = q.ombres > 0; R.shadowMap.type = q.douces ? THREE.PCFSoftShadowMap : THREE.PCFShadowMap;
    scene.traverse(o => { if (o.isLight && o.shadow && o.userData.ombre !== false) { o.castShadow = q.ombres > 0; const t = q.ombres || 512; if (o.shadow.mapSize.x !== t) { o.shadow.mapSize.set(t, t); o.shadow.map?.dispose(); o.shadow.map = null; } } if (o.material) [].concat(o.material).forEach(m => m.needsUpdate = true); });
  }
  function regler(id, scene) {
    if (id !== 'auto' && !NIVEAUX[id]) return; choix = id; niveau = id === 'auto' ? auto() : id; try { localStorage.setItem(CLE, id); } catch {}
    dpr = dprMax(); appliquer(scene); window.dispatchEvent(new CustomEvent('jack-qualite', { detail: { niveau, choix } }));
  }

  // ---- surveillance : si le jeu rame pendant 2 secondes, on baisse la netteté, puis le niveau
  let n = 0, lent = 0;
  function mesurer(dt, scene, redimensionner) {
    n++; if (dt > 1 / 40) lent++;
    if (n < 120) return; const rame = lent > 50; n = lent = 0; if (!rame) return;
    if (dpr > 0.75) { dpr = Math.max(0.7, dpr * 0.82); redimensionner && redimensionner(); return; }
    const i = ORDRE.indexOf(niveau); if (i > 0) { niveau = ORDRE[i - 1]; abaisse = niveau; dpr = Math.min(dpr, Q().dpr); appliquer(scene); redimensionner && redimensionner(); window.dispatchEvent(new CustomEvent('jack-qualite', { detail: { niveau, choix, auto: true } })); }
  }

  // ---- temps : ralenti et arrêt sur image (impacts)
  let ralenti = 1, ralentiT = 0, gel = 0;
  function temps(dt) {
    if (gel > 0) { gel -= dt; return 0; }
    if (ralentiT > 0) { ralentiT -= dt; return dt * ralenti; }
    return dt;
  }
  const geler = s => { gel = Math.max(gel, s); };
  const ralentir = (facteur, duree) => { ralenti = facteur; ralentiT = duree; };

  // ---- vibration courte (téléphone)
  const vibrer = ms => { try { tactile && navigator.vibrate && navigator.vibrate(ms); } catch {} };

  window.JACK = {
    NIVEAUX, ORDRE, tactile,
    get niveau() { return niveau; }, get choix() { return choix; }, get detail() { return Q().detail; }, get dpr() { return dpr; },
    creerRendu, ombre, appliquer, regler, mesurer, temps, geler, ralentir, vibrer,
  };
})();
