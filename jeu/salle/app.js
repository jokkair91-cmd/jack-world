// Menu, commandes, sons, sauvegarde et boucle de jeu.
{
  const $ = i => document.getElementById(i), CLE = 'jackjeux-2';
  let sauv = { voiture: 'panthera', circuit: 'ile', niveau: 'normal', son: true, rec: {} };
  try { Object.assign(sauv, JSON.parse(localStorage.getItem(CLE) || '{}')); } catch { }
  const garder = () => { try { localStorage.setItem(CLE, JSON.stringify(sauv)); } catch { } };
  const tps = t => `${Math.floor(t / 60)}:${(t % 60).toFixed(2).padStart(5, '0').replace('.', ',')}`;
  // ---- rendu
  const R = new THREE.WebGLRenderer({ canvas: $('vue'), antialias: true, powerPreference: 'high-performance' }), cam = new THREE.PerspectiveCamera(60, 1, 0.3, 1400);
  RENDU = R; R.outputEncoding = THREE.sRGBEncoding; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 0.95; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  let dpr = Math.min(devicePixelRatio || 1, 1.75);
  // téléphone tenu droit : la page est tournée d'un quart de tour, et le doigt avec
  let tourne = false; window.DOIGT = (x, y) => tourne ? [y, innerWidth - x] : [x, y];
  const taille = () => { tourne = matchMedia('(pointer:coarse)').matches && innerHeight > innerWidth; const w = tourne ? innerHeight : innerWidth, h = tourne ? innerWidth : innerHeight, st = document.body.style; document.body.classList.toggle('tourne', tourne); st.width = tourne ? w + 'px' : ''; st.height = tourne ? h + 'px' : ''; st.transform = tourne ? `translateX(${h}px) rotate(90deg)` : ''; R.setPixelRatio(dpr); R.setSize(w, h, false); cam.aspect = w / h; cam.clearViewOffset(); if (ecran === 'choix') { const p = w < 701 && h > w; cam.setViewOffset(w, h, p ? 0 : w * 0.25, p ? h * 0.33 : 0, w, h); } if (ecran === 'salle') window.SALLE.cadre(w, h); cam.updateProjectionMatrix(); };
  let ecran = 'accueil', course = null, pause = false, cmd = { dir: 0, gaz: 0, frein: 0, der: false }, coupe = null, garage = null, tactile = matchMedia('(pointer:coarse)').matches;
  const PIL = () => VOITURES.find(p => p.id === sauv.voiture) || VOITURES[0];

  // ---- sons
  let ac, moteur, mg, mf, maitre;
  const audio = () => { if (ac) { ac.resume?.(); return; } try { ac = new (window.AudioContext || webkitAudioContext)(); maitre = ac.createGain(); maitre.gain.value = sauv.son ? 0.5 : 0; maitre.connect(ac.destination); moteur = ac.createOscillator(); moteur.type = 'sawtooth'; mf = ac.createBiquadFilter(); mf.frequency.value = 420; mg = ac.createGain(); mg.gain.value = 0; moteur.connect(mf).connect(mg).connect(maitre); moteur.start(); } catch { ac = null; } };
  let cri; const crisser = v => { if (!ac) return; if (!cri) { const n = ac.sampleRate, b = ac.createBuffer(1, n, n), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = Math.random() * 2 - 1; const s = ac.createBufferSource(), f = ac.createBiquadFilter(); s.buffer = b; s.loop = true; f.type = 'bandpass'; f.frequency.value = 1500; f.Q.value = 7; cri = ac.createGain(); cri.gain.value = 0; s.connect(f).connect(cri).connect(maitre); s.start(); } cri.gain.setTargetAtTime(v, ac.currentTime, 0.05); };
  const note = (f, d, type = 'square', v = 0.12, f2 = f, q = 0) => { if (!ac) return; const t = ac.currentTime + q, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(g).connect(maitre); o.start(t); o.stop(t + d); };
  const SONS = { choc: () => note(150, 0.18, 'square', 0.14, 50), mur: () => note(110, 0.2, 'square', 0.18, 45), tour: () => [784, 988].forEach((f, i) => note(f, 0.16, 'square', 0.09, f, i * 0.12)), fin: () => [523, 659, 784, 1047].forEach((f, i) => note(f, 0.28, 'square', 0.1, f, i * 0.14)) };
  const iconeSon = () => $('b-son').innerHTML = `<svg viewBox="0 0 24 24"><path d="M3 9h4l6-5v16l-6-5H3z"/><path d="${sauv.son ? 'M16 8c2 2 2 6 0 8M19 5c4 4 4 10 0 14' : 'M16 9l6 6M22 9l-6 6'}" style="fill:none;stroke:#fff;stroke-width:2;stroke-linecap:round"/></svg>`;

  // ---- navigation
  const montrer = e => { ecran = e; for (const i of ['accueil', 'choix', 'hud', 'salle']) $(i).hidden = i !== e; $('pause').hidden = $('fin').hidden = true; pause = false; taille(); };
  const accueil = () => { quitter(); const r = Object.values(sauv.rec).length; if (r) $('rec-accueil').textContent = CIRCUITS.filter(c => sauv.rec[c.id]).map(c => `${c.nom} ${tps(sauv.rec[c.id].course)}`).slice(0, 1).map(x => 'Record : ' + x).join(''); montrer('accueil'); };
  const quitter = () => { if (course) { course.fermer(); course = null; } if (mg) mg.gain.setTargetAtTime(0, ac.currentTime, 0.02); crisser(0); };
  let annT; const annoncer = (t, d = 900) => { const a = $('annonce'); a.textContent = t; a.classList.remove('go'); void a.offsetWidth; a.classList.add('go'); clearTimeout(annT); annT = setTimeout(() => a.textContent = '', d); };
  const evt = (n, x) => { if (n === 'compte') { annoncer(x || 'Partez !', x ? 950 : 800); note(x ? 440 : 880, x ? 0.18 : 0.5, 'square', 0.12); return; } SONS[n]?.(); if (n === 'tour') annoncer(x === TOURS ? 'Dernier tour !' : 'Tour ' + x, 1300); if (n === 'fin') { annoncer(course.moi.rang === 1 ? 'Victoire !' : `${course.moi.rang}e place`, 2200); const k = course; setTimeout(() => k === course && resultats(), 2400); } };
  const lancer = () => { audio(); quitter(); const cid = coupe ? CIRCUITS[coupe.n].id : sauv.circuit; if (!CIRCUITS.find(c => c.id === cid).scene && !window.ARRET) { $('charge').hidden = false; setTimeout(() => { construire(CIRCUITS.find(c => c.id === cid)); $('charge').hidden = true; lancer(); }, 60); return; } const id = coupe ? CIRCUITS[coupe.n].id : sauv.circuit; course = new Course(CIRCUITS.find(c => c.id === id), PIL(), sauv.niveau, evt); fond = null; montrer('hud'); document.body.classList.toggle('tact', tactile); $('tactile').hidden = !tactile; course.animer(0, cam); };
  const demarrer = () => { couche(); coupe = sauv.circuit === 'coupe' ? { n: 0, pts: {} } : null; lancer(); };
  const POINTS = [10, 8, 6, 4, 2, 1];
  const resultats = () => {
    const k = course.moi, id = course.C.id, ord = [...course.karts].sort((a, b) => a.rang - b.rang), r = sauv.rec[id], mt = Math.min(...k.tours), neuf = !r || k.fin < r.course;
    sauv.rec[id] = { course: Math.min(k.fin, r?.course ?? 1e9), tour: Math.min(mt, r?.tour ?? 1e9) }; garder();
    let l = ord.map(o => ({ p: o.p, moi: o.moi, t: o.fin ? tps(o.fin) : 'en piste' })), dern = true;
    if (coupe) { ord.forEach((o, i) => coupe.pts[o.p.id] = (coupe.pts[o.p.id] || 0) + POINTS[i]); dern = coupe.n === 2; l = ord.map(o => ({ p: o.p, moi: o.moi, n: coupe.pts[o.p.id], t: coupe.pts[o.p.id] + ' pts' })).sort((a, b) => b.n - a.n || b.moi - a.moi); }
    $('r-titre').textContent = coupe ? (dern ? (l[0].moi ? 'Tu gagnes la coupe !' : `Coupe : ${l.findIndex(x => x.moi) + 1}e place`) : `Coupe, course ${coupe.n + 1} sur 3`) : k.rang === 1 ? 'Victoire !' : `${k.rang}e place`;
    $('r-temps').textContent = `Temps ${tps(k.fin)}${neuf ? ' (record)' : ''}, meilleur tour ${tps(mt)}`;
    $('classement').innerHTML = l.map((o, i) => `<li class="${o.moi ? 'moi' : ''}"><span>${i + 1}</span><img src="${VIG.portraits[o.p.id]}" alt=""><span>${o.p.nom}</span><span>${o.t}</span></li>`).join('');
    $('r-suite').textContent = coupe && !dern ? 'Course suivante' : coupe ? 'Rejouer la coupe' : 'Circuit suivant'; $('r-refaire').hidden = !!coupe; $('fin').hidden = false; $('r-suite').focus({ preventScroll: true });
  };
  $('r-suite').onclick = () => { if (coupe) { if (coupe.n < 2) { coupe.n++; lancer(); } else demarrer(); } else { sauv.circuit = CIRCUITS[(CIRCUITS.indexOf(course.C) + 1) % 3].id; garder(); dessinerChoix(); lancer(); } };
  $('r-refaire').onclick = lancer; $('p-refaire').onclick = lancer;
  const versChoix = () => { quitter(); dessinerChoix(); montrer('choix'); };
  $('r-quitter').onclick = $('p-quitter').onclick = $('carte-course').onclick = () => { audio(); versChoix(); }; $('retour').onclick = accueil; $('go').onclick = demarrer;
  const mettrePause = v => { if (ecran !== 'hud' || !$('fin').hidden || !course) return; pause = v; $('pause').hidden = !v; if (v) { if (mg) mg.gain.setTargetAtTime(0, ac.currentTime, 0.02); crisser(0); $('p-reprendre').focus({ preventScroll: true }); } };
  $('b-pause').onclick = () => mettrePause(true); $('p-reprendre').onclick = () => mettrePause(false); document.addEventListener('visibilitychange', () => document.hidden && mettrePause(true));
  $('b-son').onclick = () => { sauv.son = !sauv.son; garder(); iconeSon(); audio(); if (maitre) maitre.gain.value = sauv.son ? 0.5 : 0; $('b-son').blur(); };

  // ---- écran de choix
  const plan = (cv, C, px, marge) => { preparer(C); const g = cv.getContext('2d'); cv.width = cv.height = px; const [a, b, c, d] = C.boite, k = (px - 2 * marge) / Math.max(c - a, d - b), f = (x, z) => [px / 2 - (x - (a + c) / 2) * k, px / 2 - (z - (b + d) / 2) * k]; g.lineJoin = 'round'; g.beginPath(); C.S.forEach((s, i) => { const p = f(s.x, s.z); i ? g.lineTo(...p) : g.moveTo(...p); }); g.closePath(); return [g, f]; };
  const dessinerChoix = () => {
    const p = PIL(), sel = v => `aria-pressed="${v}"`;
    $('voitures').innerHTML = VOITURES.map(o => `<button class="op" data-p="${o.id}" ${sel(o === p)} aria-label="${o.nom}"><img src="${VIG.portraits[o.id]}" alt=""></button>`).join('');
    $('circuits').innerHTML = [...CIRCUITS, { id: 'coupe', nom: 'Coupe Jackworld', info: 'Les trois circuits à la suite' }].map(c => `<button class="op" data-c="${c.id}" ${sel(c.id === sauv.circuit)}><canvas></canvas><span><b>${c.nom}</b><small>${sauv.rec[c.id] ? 'Record ' + tps(sauv.rec[c.id].course) : c.info}</small></span></button>`).join('');
    $('circuits').querySelectorAll('canvas').forEach((cv, i) => { if (CIRCUITS[i]) { const [g] = plan(cv, CIRCUITS[i], 88, 10); g.lineWidth = 9; g.strokeStyle = '#1b2430'; g.stroke(); } else { cv.width = cv.height = 88; const g = cv.getContext('2d'); g.fillStyle = '#1b2430'; g.beginPath(); g.moveTo(22, 12); g.lineTo(66, 12); g.bezierCurveTo(66, 44, 58, 54, 44, 56); g.bezierCurveTo(30, 54, 22, 44, 22, 12); g.fill(); g.fillRect(40, 54, 8, 14); g.fillRect(26, 68, 36, 9); g.lineWidth = 6; g.strokeStyle = '#1b2430'; g.beginPath(); g.arc(22, 26, 11, 1.3, 5); g.stroke(); g.beginPath(); g.arc(66, 26, 11, -1.9, 1.9); g.stroke(); } });
    $('niveaux').innerHTML = [['facile', 'Facile'], ['normal', 'Normal'], ['difficile', 'Difficile']].map(([i, n]) => `<button class="op" data-n="${i}" ${sel(i === sauv.niveau)}>${n}</button>`).join('');
    $('f-nom').textContent = p.nom; $('f-de').textContent = p.de; $('stats').innerHTML = [['Vitesse', p.v], ['Accélération', p.a], ['Tenue de route', p.m], ['Freinage', p.f]].map(([n, v]) => `<div>${n}<i style="--w:${v * 20}%"></i></div>`).join('');
    if (garage?.id !== p.id) { if (garage) garage.g.parent.remove(garage.g); garage = { id: p.id, ...fabriquerVoiture(p) }; const C = CIRCUITS[0], [x, z] = C.pos(6, 0); garage.g.position.set(x, C.h(x, z) + 0.12, z); garage.g.scale.setScalar(1.15); garage.g.traverse(o => o.frustumCulled = false); C.scene.add(garage.g); }
  };
  $('panneau').addEventListener('click', e => { const b = e.target.closest('.op'); if (!b) return; const { p, c, n } = b.dataset; if (p) sauv.voiture = p; if (c) sauv.circuit = c; if (n) sauv.niveau = n; garder(); dessinerChoix(); $('panneau').querySelector(p ? `[data-p=${p}]` : c ? `[data-c=${c}]` : `[data-n=${n}]`).focus({ preventScroll: true }); });

  // ---- commandes
  const T = {}, JEU = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'];
  addEventListener('keydown', e => { if (ecran === 'hud' && !pause && $('fin').hidden) { if (JEU.includes(e.code)) e.preventDefault(); if (tactile && JEU.concat('KeyW').includes(e.code)) { tactile = false; document.body.classList.remove('tact'); $('tactile').hidden = true; } } if (!e.repeat && ['Escape', 'KeyP'].includes(e.code)) mettrePause(!pause); T[e.code] = 1; });
  addEventListener('keyup', e => T[e.code] = 0); addEventListener('blur', () => { for (const k in T) T[k] = 0; }); addEventListener('contextmenu', e => e.preventDefault());
  const tac = { dir: 0, der: 0, frein: 0 }, vol = $('volant'), rond = vol.querySelector('b'); let vid = null, vx = 0;
  vol.onpointerdown = e => { vid = e.pointerId; vx = DOIGT(e.clientX, e.clientY)[0]; try { vol.setPointerCapture(vid); } catch { } };
  vol.onpointermove = e => { if (e.pointerId !== vid) return; const X = DOIGT(e.clientX, e.clientY)[0]; let d = X - vx; if (Math.abs(d) > 52) { vx = X - Math.sign(d) * 52; d = Math.sign(d) * 52; } tac.dir = d / 52; rond.style.transform = `translateX(${d}px)`; };
  vol.onpointerup = vol.onpointercancel = e => { if (e.pointerId === vid) { vid = null; tac.dir = 0; rond.style.transform = ''; } };
  for (const [i, n] of [['t-der', 'der'], ['t-frein', 'frein']]) { const b = $(i); b.onpointerdown = () => { tac[n] = 1; b.classList.add('on'); }; b.onpointerup = b.onpointercancel = b.onpointerleave = () => { tac[n] = 0; b.classList.remove('on'); }; }
  let gp0 = [];
  const manette = () => { const g = [...(navigator.getGamepads?.() || [])].find(Boolean); if (!g) return null; const b = g.buttons.map(x => x.value > 0.4), f = i => b[i] && !gp0[i], ax = g.axes[0] || 0; const r = { dir: b[14] ? -1 : b[15] ? 1 : Math.abs(ax) > 0.15 ? ax : 0, gaz: b[0] || b[7], frein: b[1] || b[6], der: b[5] || b[4], start: f(9), ok: f(0), haut: f(12) || f(14), bas: f(13) || f(15), ret: f(1) }; gp0 = b; return r; };
  const lire = dt => {
    const m = manette();
    if (m) { if (m.start) mettrePause(!pause); const menu = ecran !== 'hud' || pause || !$('fin').hidden; if (menu) { const L = [...document.querySelectorAll('button')].filter(b => b.offsetParent && (!pause || b.closest('#pause')) && ($('fin').hidden || b.closest('#fin'))), i = L.indexOf(document.activeElement); if (m.bas) L[(i + 1) % L.length]?.focus(); if (m.haut) L[(i - 1 + L.length) % L.length]?.focus(); if (m.ok) (i < 0 ? L[0] : L[i])?.click(); if (m.ret && ecran === 'choix') accueil(); } }
    const k = (a, b) => T[a] || T[b] ? 1 : 0, dir = k('ArrowRight', 'KeyD') - k('ArrowLeft', 'KeyA');
    cmd.dir = dir || tac.dir || m?.dir || 0; cmd.frein = k('ArrowDown', 'KeyS') || tac.frein || (m?.frein ? 1 : 0); cmd.gaz = tactile ? (cmd.frein ? 0 : 1) : k('ArrowUp', 'KeyW') || (m?.gaz ? 1 : 0); cmd.der = !!(T.Space || tac.der || m?.der);
  };
  // ---- affichage de course
  let fond = null;
  const hud = () => {
    const k = course.moi; $('h-tour').textContent = `Tour ${borne(k.tour + 1, 1, TOURS)}/${TOURS}`; $('h-temps').textContent = tps(Math.max(0, k.fin || course.t)); const r = k.rang + (k.rang === 1 ? '<small>er</small>' : '<small>e</small>'); if ($('rang').dataset.r !== r) { $('rang').innerHTML = r; $('rang').dataset.r = r; }
    $('v-kmh').textContent = Math.round(Math.abs(k.v) * 4.6); $('v-rap').textContent = k.v < -0.5 ? 'R' : k.rap;
    const cv = $('carte'); if (!fond) { const [g, f] = plan(cv, course.C, 300, 26); g.lineWidth = 24; g.strokeStyle = 'rgba(20,30,45,.6)'; g.stroke(); g.lineWidth = 13; g.strokeStyle = '#fff'; g.stroke(); fond = { im: g.getImageData(0, 0, 300, 300), g, f }; }
    fond.g.putImageData(fond.im, 0, 0); for (const o of [...course.karts].sort((a, b) => a.moi - b.moi)) { const [x, y] = fond.f(o.x, o.z); fond.g.beginPath(); fond.g.arc(x, y, o.moi ? 17 : 11, 0, 7); fond.g.fillStyle = o.moi ? '#d93a1e' : '#1b2430'; fond.g.fill(); fond.g.lineWidth = 4; fond.g.strokeStyle = '#fff'; fond.g.stroke(); }
  };
  const PAS = 1 / 60; let der = 0, acc = 0, lent = 0, nim = 0;
  let ecr = ''; const verifier = () => { const k = innerWidth + 'x' + innerHeight; if (k !== ecr) { ecr = k; taille(); scrollTo(0, 0); } };
  // au lancement d'un jeu : plein écran et paysage verrouillé, là où le téléphone le permet
  const couche = async () => { if (!matchMedia('(pointer:coarse)').matches || !document.fullscreenEnabled) return; try { if (!document.fullscreenElement) await document.documentElement.requestFullscreen({ navigationUI: 'hide' }); await screen.orientation.lock('landscape'); } catch { } };
  const image = (dt) => {
    verifier();
    if (ecran === 'salle') { const s = window.SALLE.image(dt); if (s) R.render(s, cam); return; }
    lire(dt); let sc;
    if (ecran === 'hud' && course) {
      if (!pause) { acc = Math.min(acc + dt, PAS * 5); while (acc >= PAS) { course.simuler(PAS, cmd); acc -= PAS; } course.animer(dt, cam); hud(); if (mg && ac) { const r = course.moi.tr; moteur.frequency.setTargetAtTime(45 + r * 105, ac.currentTime, 0.04); mf.frequency.setTargetAtTime(260 + r * 700, ac.currentTime, 0.05); crisser(course.moi.glisse && course.moi.v > 12 ? 0.09 : 0); mg.gain.setTargetAtTime(course.fini ? 0.02 : 0.07, ac.currentTime, 0.1); } }
      sc = course.sc;
    } else {
      const C = CIRCUITS[0], t = performance.now() / 1000; sc = C.scene;
      if (ecran === 'choix' && garage) { const p = garage.g.position; garage.g.rotation.y = 0.5 + t * 0.5; garage.g.visible = true; sc.userData.soleil(p.x, p.y, p.z); const s = C.S[6], por = cam.aspect < 1, D = por ? 14.5 : 10.5; cam.position.set(p.x + s.tx * D, p.y + 1.9, p.z + s.tz * D); cam.lookAt(p.x, p.y + 0.7, p.z); cam.fov = por ? 58 : 40; }
      else { if (garage) garage.g.visible = false;  const a = 0.6 + Math.sin(t * 0.05) * 0.35; cam.position.set(95 + Math.cos(a) * -150, 58, 20 + Math.sin(a) * -190); cam.lookAt(95, 6, 40); cam.fov = 55; }
      cam.updateProjectionMatrix(); sc.userData.ciel.position.copy(cam.position); if (sc.userData.mer) sc.userData.mer.offset.set(t * 0.02 % 1, t * 0.013 % 1);
    }
    R.render(sc, cam);
  };
  const boucle = n => { requestAnimationFrame(boucle); const dt = Math.min(0.1, (n - der) / 1000 || 0); der = n; if (window.ARRET) return; image(dt); if ((ecran === 'hud' && !pause) || (ecran === 'salle' && window.SALLE.enJeu())) { nim++; if (dt > 0.026) lent++; if (nim > 120) { if (lent > 60) { if (dpr > 1) { dpr = Math.max(1, dpr * 0.8); taille(); } else if (R.shadowMap.enabled) { R.shadowMap.enabled = false; const sc = course ? course.sc : window.SALLE.scene(); sc.userData.lumiere.castShadow = false; sc.traverse(o => o.material && (o.material.needsUpdate = true)); } else if (dpr > 0.7) { dpr = 0.7; taille(); } } nim = lent = 0; } } };
  const VIG = { portraits: Object.fromEntries(VOITURES.map(v => [v.id, `img/${v.id}.png`])) };
  construire(CIRCUITS[0]); addEventListener('resize', taille); iconeSon(); accueil(); requestAnimationFrame(boucle);
  window.APP = { couche, R, cam, sauv, garder, note, audio, accueil, montrer, iconeSon, tps, ext: () => ac && { ac, maitre } };
  window.JJ = { R, cam, image, lancer, versChoix, resultats, get course() { return course; }, sauv, cmd };
}
