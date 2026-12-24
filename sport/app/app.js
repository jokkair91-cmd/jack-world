// JACK SPORT : l'appli (écrans, séances guidées, alimentation, suivi).
import { Viewer } from './mannequin.js?v=30';
import { EXERCICES, EX, ZONES, PROGRAMMES, OBJECTIFS, ECHAUFFEMENT, progression, toursSemaine, NUTRITION, ACTIVITE, ALIMENTS_PROTEINES } from './data.js?v=30';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
// Icônes de l'appli (dessinées ici, une seule couleur : celle du texte)
const ICO = {
  maison: 'M3 11 12 4l9 7M6 9.5V20h12V9.5M10 20v-6h4v6', haltere: 'M4 9v6M7 6v12M17 6v12M20 9v6M7 12h10', agenda: 'M4 6h16v14H4zM4 10h16M8 3v5M16 3v5', repas: 'M7 3v8M4.5 3v5a2.5 2.5 0 0 0 5 0V3M7 11v10M17 3c-2 1.500-3 4-3 7h3v11',
  suivi: 'M4 20V4M4 20h16M8 16l4-5 3 3 5-7', flamme: 'M12 3c1 4 5 5.500 5 10.500A5 5 0 0 1 7 14c0-2 1-3 2-4 .5 1.500 1.500 2 2 2 1-3-1-5 1-9z', cible: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z', feuille: 'M5 19C4 10 10 5 20 4c0 10-5 16-13 14M5 20c2-5 5-8 9-10',
  jouer: 'M8 5v14l11-7z', pause: 'M8 5v14M16 5v14', suite: 'M6 5v14l9-7zM18 5v14', avant: 'M18 5v14l-9-7zM6 5v14', ok: 'M5 12.500 10 17l9-10', croix: 'M6 6l12 12M18 6 6 18', son: 'M4 10v4h4l5 4V6L8 10zM16.500 9a4 4 0 0 1 0 6M19 6.500a8 8 0 0 1 0 11', muet: 'M4 10v4h4l5 4V6L8 10zM17 10l4 4M21 10l-4 4', note: 'M9 18V5l10-2v12M9 18a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0zM19 15a2.500 2.500 0 1 1-5 0 2.500 2.500 0 0 1 5 0z',
  tirage: 'M20 11a8 8 0 1 0-2 6M20 5v6h-6', plus: 'M12 5v14M5 12h14', stop: 'M7 7h10v10H7z',
};
const ic = n => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICO[n]}"/></svg>`;
const lab = (el, i, t) => { el.innerHTML = ic(i) + `<span>${t}</span>`; };
$$('[data-ic]').forEach(e => e.insertAdjacentHTML('afterbegin', ic(e.dataset.ic)));
const LIEU = { maison: 'Maison', salle: 'Salle' };

// ---------- mémoire (dans le navigateur seulement) ----------
const KEY = 'jacksport.v1';
const defaults = () => ({ look: 'garcon', objectif: 'minceur', lieu: 'maison', historique: [], poids: [], progres: {}, semaine: {}, nutri: { age: 25, poids: 70, taille: 175, act: 1.375 }, voix: true, musique: true, but: 3, charges: {}, perso: [], mesure: { min: 20, zone: 'complet', niveau: 2, sans: false, velo: false, course: false }, encours: null });
const fusion = d => { const b = defaults(); return { ...b, ...d, nutri: { ...b.nutri, ...(d.nutri || {}) }, mesure: { ...b.mesure, ...(d.mesure || {}) }, perso: (Array.isArray(d.perso) ? d.perso : []).filter(x => x && x.s && Array.isArray(x.s.blocs) && x.s.blocs.every(k => EX[k.ex])) }; };
let S = (() => {
  try { const d = JSON.parse(localStorage.getItem(KEY) || '{}'); return fusion(d); }
  catch { return defaults(); }
})();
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
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); alerteSauvegarde(true); } catch { alerteSauvegarde(false); } };

// ---------- navigation ----------
const VIEWS = ['accueil', 'exercices', 'programmes', 'programme', 'nutrition', 'suivi'];
function go(name, push = true) {
  if (!VIEWS.includes(name)) name = 'accueil';
  for (const v of VIEWS) $('#v-' + v).hidden = v !== name;
  const tab = name === 'programme' ? 'programmes' : name;
  $$('[data-go]').forEach(b => b.tagName === 'BUTTON' && (b.dataset.go === tab ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')));
  if (name === 'suivi') renderSuivi();
  if (name === 'programmes') renderProgrammes();
  if (name === 'accueil') { renderToday(); renderHomeStats(); }
  if (push && location.hash !== '#' + name) history.pushState(null, '', '#' + name);
  window.scrollTo({ top: 0, behavior: 'instant' in window ? 'instant' : 'auto' });
}
document.addEventListener('click', e => {
  const b = e.target.closest('[data-go]');
  if (b) { e.preventDefault(); go(b.dataset.go); }
});
window.addEventListener('popstate', () => { const [v, id] = location.hash.slice(1).split('/'); if (v === 'programme' && id) openProgram(id, false); else go(v, false); });

// ---------- fille / garçon ----------
function setLook(look) {
  S.look = look;
  save();
  $$('[data-look]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.look === look)));
  [heroV, detailV, playerV].forEach(v => v && v.setLook(look));
  pickVoice();
  thumbCache.clear();
  refreshThumbs();
  renderNutri();
}
document.addEventListener('click', e => { const b = e.target.closest('[data-look]'); if (b) setLook(b.dataset.look); });

// ---------- vignettes 3D ----------
let thumbV = null;
const thumbCache = new Map();
const queue = [];
let busy = false;
function thumbPhase(ex) { const n = ex.anim.frames.length; return ex.anim.thumb ?? (ex.anim.cardio ? 0.2 : n > 1 ? 1 / n : 0); }
// Un dessin s'écrit « squat », « squat@0.25 » (une étape précise) ou « squat! » (affiche : sans les muscles en vert)
function wantThumb(cle, img) {
  const k = S.look + ':' + cle;
  if (thumbCache.has(k)) { img.src = thumbCache.get(k); img.classList.add('on'); return; }
  queue.push(cle);
  pump();
}
function pump() {
  if (busy || !queue.length) return;
  busy = true;
  const next = () => {
    const cle = queue.shift();
    if (!cle) { busy = false; return; }
    try {
      if (!thumbV) { const c = document.createElement('canvas'); thumbV = new Viewer(c, { thumb: true, width: 340, height: 340, look: S.look }); }
      if (thumbV.look !== S.look) thumbV.setLook(S.look);
      const k = S.look + ':' + cle, [, id, ph, sans] = /^([a-z-]+)(?:@([\d.]+))?(!)?$/.exec(cle), ex = EX[id];
      if (!thumbCache.has(k)) thumbCache.set(k, thumbV.dessin(ex, ph ? +ph : thumbPhase(ex), ex.cardio ? 68 : 52, !sans, !ph));
      $$(`img[data-thumb="${cle}"]`).forEach(i => { i.src = thumbCache.get(k); i.classList.add('on'); });
    } catch (err) { console.warn('vignette', cle, err); }
    setTimeout(next, 16);
  };
  next();
}
function refreshThumbs() { $$('img[data-thumb]').forEach(i => { i.classList.remove('on'); wantThumb(i.dataset.thumb, i); }); }
const thumbImg = id => `<img data-thumb="${id}" alt="" loading="lazy">`;
function hydrateThumbs(root) { $$('img[data-thumb]', root).forEach(i => wantThumb(i.dataset.thumb, i)); }

// La planche : le geste en 2 ou 3 images
function planche(e) {
  const n = e.anim.frames.length, ph = e.anim.cardio ? [0, 0.33, 0.66] : n === 1 ? [0] : n === 2 ? (e.reps2 ? [0, 0.5] : [0, 0.27, 0.5]) : Array.from({ length: Math.min(n, 4) }, (_, i) => i / n);
  return `<div class="planche n${ph.length}">${ph.map((p, i) => `<figure>${thumbImg(`${e.id}@${p}`)}${ph.length > 1 ? `<b>${i + 1}</b>` : ''}</figure>`).join('')}</div>`;
}
// L'affiche : le coach devant un disque vert
const AFFICHE = { 'salle-5j': 'squat-barre', 'minceur-maison': 'jumping-jacks', 'minceur-salle': 'kettlebell-swing', 'masse-salle': 'developpe-militaire', 'masse-maison': 'curl', fessiers: 'squat-sumo', abdos: 'russian-twist', 'tonus-salle': 'goblet-squat', debutant: 'montees-genoux' };
const affiche = id => `<span class="affiche" aria-hidden="true">${thumbImg(id + '!')}</span>`;

// ---------- petits morceaux ----------
const level = n => `<span class="lv" aria-label="Niveau ${n} sur 3">${[1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;
const zoneTags = zs => `<span class="tags">${zs.map(z => `<span class="tag">${ZONES[z].nom}</span>`).join('')}</span>`;
const duree = s => (s >= 120 ? `${Math.floor(s / 60)} min${s % 60 ? ` ${s % 60}` : ''}` : `${s} s`);
const mmss = s => (s >= 100 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : String(s));
function dose(b) { return b.sec ? duree(b.sec) : `${b.reps} rép.`; }

// ---------- ACCUEIL ----------
let heroV = null;
function renderHome() {
  $('#objs').innerHTML = Object.entries(OBJECTIFS).map(([id, o]) => `
    <button class="obj" data-obj="${id}" aria-pressed="${S.objectif === id}">
      ${ic(o.icone)}<span><b>${o.nom}</b><small>${o.texte}</small></span>
    </button>`).join('');
  $$('#lieux button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.lieu === S.lieu)));
  let reco = PROGRAMMES.filter(p => p.objectif === S.objectif && p.lieu === S.lieu);
  const autres = PROGRAMMES.filter(p => p.objectif === S.objectif && !reco.includes(p));
  if (!reco.length) reco = PROGRAMMES.filter(p => p.lieu === S.lieu).slice(0, 2);
  $('#reco').innerHTML = [...reco, ...autres].slice(0, 3).map(progCard).join('');
  hydrateThumbs($('#reco'));
}
$('#objs').addEventListener('click', e => { const b = e.target.closest('[data-obj]'); if (!b) return; S.objectif = b.dataset.obj; save(); renderHome(); renderToday(); heroCycle(true); });
$('#lieux').addEventListener('click', e => { const b = e.target.closest('[data-lieu]'); if (!b) return; S.lieu = b.dataset.lieu; save(); renderHome(); renderToday(); heroCycle(true); });

let heroI = 0, heroTimer = 0;
function heroCycle(reset) {
  if (!heroV) return;
  const list = EXERCICES.filter(e => e.lieu.includes(S.lieu) && (S.objectif !== 'masse' || e.type === 'reps'));
  if (reset) heroI = 0;
  const ex = list[heroI % list.length];
  heroI++;
  heroV.onCycle = null;
  heroV.setExercise(ex);
  $('#hero-name').textContent = ex.nom;
  clearTimeout(heroTimer);
  // il finit sa répétition avant de passer à autre chose
  heroTimer = setTimeout(() => { heroV.onCycle = () => heroCycle(false); }, 15000);
}

function renderHomeStats() {
  const st = statsData();
  $('#home-stats').innerHTML = statCards(st);
}
const statCards = st => [['Séances', st.n], ['Minutes', st.min], ['Calories', st.kcal], ['Semaines tenues', st.semaines]].map(([t, v]) => `<div class="stat"><small>${t}</small><b>${v}</b></div>`).join('');

// ---------- LA PROCHAINE SÉANCE ----------
// L'appli sait où tu en es : séance coupée à reprendre, sinon la suite de ton programme, sinon une proposition.
function prochaine() {
  const e = S.encours;
  if (e && Date.now() - e.t < 36 * 3600e3) { const p = e.perso || PROGRAMMES.find(x => x.id === e.prog); if (p && p.seances[e.sIdx]) return { reprise: e, p, i: e.sIdx, w: e.week }; }
  const suite = p => {
    const fait = S.progres[p.id] || {};
    for (let w = 1; w <= p.semaines; w++) for (let i = 0; i < p.seances.length; i++) if (!fait[`${w}-${i}`]) return { p, i, w };
    return null;
  };
  for (const h of S.historique.slice().reverse()) { const p = PROGRAMMES.find(x => x.id === h.prog); if (p) { const n = suite(p); if (n) return { ...n, suivi: true }; break; } }
  for (const p of [...PROGRAMMES.filter(x => x.objectif === S.objectif && x.lieu === S.lieu), ...PROGRAMMES.filter(x => x.lieu === S.lieu), ...PROGRAMMES]) { const n = suite(p); if (n) return n; }
  return { p: PROGRAMMES[0], i: 0, w: 1 };
}
const lundi = d => { const x = new Date(d); x.setHours(0, 0, 0, 0); x.setDate(x.getDate() - (x.getDay() + 6) % 7); return x; };
function renderToday() {
  const n = prochaine(), s = n.p.seances[n.i], blocs = s.blocs.map(b => progression(b, n.w, s));
  const l = lundi(new Date()), st = statsData();
  const jours = Array.from({ length: 7 }, (_, i) => { const d = new Date(l); d.setDate(d.getDate() + i); return { on: st.jours.has(dayKey(d)), auj: dayKey(d) === dayKey(new Date()), j: 'LMMJVSD'[i] }; });
  const reste = S.but - st.cetteSemaine;
  $('#today').innerHTML = `<div class="card today-s">${affiche(blocs.find(b => EX[b.ex].niveau > 1)?.ex || blocs[0].ex)}<div class="today-t">
      <p class="eyebrow">${n.reprise ? 'SÉANCE À REPRENDRE' : n.suivi ? 'TA PROCHAINE SÉANCE' : 'POUR COMMENCER'}</p>
      <h2>${esc(s.nom)}</h2>
      <p class="muted">${esc(n.p.nom)}${n.p.semaines > 1 ? ` · semaine ${n.w}, séance ${n.i + 1}` : ''} · ${n.reprise ? `arrêtée après ${Math.max(1, Math.round(n.reprise.elapsed / 60000))} min` : `environ ${Math.round(estimeMinutes(s, blocs, toursSemaine(s, n.w)))} min`}</p>
      <div class="today-ex">${blocs.slice(0, 5).map(b => `<button data-ex="${b.ex}" title="${esc(EX[b.ex].nom)}" aria-label="${esc(EX[b.ex].nom)}">${thumbImg(b.ex)}</button>`).join('')}</div>
      <div class="today-a"><button class="btn big" id="t-go">${ic('jouer')}<span>${n.reprise ? 'Reprendre' : 'Commencer'}</span></button><button class="ghost-btn" data-mesure>${ic('plus')}<span>Séance sur mesure</span></button>${n.reprise ? '<button class="link" id="t-oublie">Laisser tomber</button>' : n.p.perso ? '' : `<button class="link" data-prog="${n.p.id}">Voir le programme</button>`}</div>
    </div></div>
    <div class="card today-w">
      <h2>Cette semaine</h2>
      <p class="but"><b>${st.cetteSemaine}</b> / ${S.but} séances</p>
      <div class="week">${jours.map(x => `<span class="${x.on ? 'on' : ''} ${x.auj ? 'auj' : ''}">${x.on ? ic('ok') : ''}<small>${x.j}</small></span>`).join('')}</div>
      <p class="muted">${reste > 0 ? `Encore ${reste} pour tenir ta semaine.` : 'Semaine tenue. Le reste, c\'est du bonus.'}</p>
      <label class="but-c">Objectif par semaine <select id="t-but">${[1, 2, 3, 4, 5, 6].map(k => `<option ${k === S.but ? 'selected' : ''}>${k}</option>`).join('')}</select></label>
    </div>`;
  hydrateThumbs($('#today'));
  $('#t-go').onclick = () => startSession(n.p, n.i, n.w, n.reprise);
  if ($('#t-oublie')) $('#t-oublie').onclick = () => { S.encours = null; save(); renderToday(); };
  $('#t-but').onchange = e => { S.but = +e.target.value; save(); renderToday(); renderHomeStats(); };
}

// ---------- SÉANCE SUR MESURE ----------
const SM_ZONES = { complet: ['Tout le corps', null], haut: ['Haut du corps', ['pectoraux', 'dos', 'epaules', 'biceps', 'triceps']], bas: ['Jambes et fessiers', ['cuisses', 'fessiers', 'mollets']], abdos: ['Abdos', ['abdos']], cardio: ['Cardio', ['cardio']] };
const TOUR_COMPLET = ['cuisses', 'pectoraux', 'dos', 'abdos', 'epaules', 'fessiers', 'cardio'];
let sm = null; // la séance proposée
const melange = l => l.map(x => [Math.random(), x]).sort((x, y) => x[0] - y[0]).map(x => x[1]);
function smChoix(zones) {
  const m = S.mesure;
  return EXERCICES.filter(e => !e.cardio && e.lieu.includes(S.lieu) && e.niveau <= m.niveau && (!m.sans || /aucun|tapis|sans corde/i.test(e.materiel)) && (!zones || zones.includes(e.zones[0]) || (zones[0] === 'abdos' && e.zones.includes('abdos'))));
}
const smBloc = e => (e.type === 'temps' ? { ex: e.id, sec: 25 + S.mesure.niveau * 5 } : { ex: e.id, reps: e.niveau === 3 ? 6 : e.reps2 ? 16 : 8 + S.mesure.niveau * 2 });
function smTirage() {
  const m = S.mesure, [nom, zones] = SM_ZONES[m.zone], salle = S.lieu === 'salle' && !m.sans && m.zone !== 'cardio' && m.zone !== 'abdos';
  const velo = S.lieu === 'salle' && m.velo, course = S.lieu === 'salle' && m.course;
  const sec = Math.max(300, m.min * 60 - (velo ? 600 : 150) - (course ? 600 : 0));
  let n = m.min <= 10 ? 4 : m.min <= 20 ? 5 : m.min <= 30 ? 6 : 8;
  if (salle) n = Math.max(3, Math.min(8, Math.round(sec / 290)));
  const pris = [];
  const ajoute = l => { const e = melange(l).find(x => !pris.includes(x)); if (e) pris.push(e); };
  if (zones) for (let i = 0; i < n; i++) { const z = zones[i % zones.length]; ajoute(smChoix([z]).filter(x => !pris.includes(x)).length ? smChoix([z]) : smChoix(zones)); }
  else for (let i = 0; i < n; i++) ajoute(smChoix([TOUR_COMPLET[i % 7]]));
  if (pris.length < 3) for (let i = pris.length; i < Math.min(n, 4); i++) ajoute(smChoix(null));
  const blocs = pris.map(smBloc), t = b => b.sec || b.reps * 3;
  const s = { nom: `${nom}, ${m.min} min`, format: salle ? 'series' : 'circuit', repos: salle ? (m.min >= 45 ? 75 : 60) : 20, blocs };
  if (salle) { // assez de séries pour remplir le temps demandé, sans dépasser 5 par exercice
    const tot = Math.round(sec / (blocs.reduce((q, b) => q + t(b), 0) / blocs.length + s.repos));
    blocs.forEach((b, i) => { b.series = Math.max(1, Math.min(5, Math.floor(tot / blocs.length) + (i < tot % blocs.length ? 1 : 0))); });
  }
  else { s.reposTour = 45; s.tours = Math.max(1, Math.round(sec / (blocs.reduce((q, b) => q + t(b) + s.repos, 0) + s.reposTour))); }
  if (velo) s.avant = [{ ex: 'velo', sec: 600 }];
  if (course) s.apres = [{ ex: 'course', sec: 600 }];
  sm = s;
}
const smDlg = $('#sm');
function smRender() {
  const m = S.mesure, seg = (k, l, v) => `<div class="seg small" role="group">${l.map(([x, t]) => `<button type="button" data-sm="${k}" data-v="${x}" aria-pressed="${String(v) === String(x)}">${t}</button>`).join('')}</div>`;
  const min = Math.round(estimeMinutes(sm, sm.blocs, sm.tours || 1));
  $('#sm-in').innerHTML = `<h2 id="sm-t">Séance sur mesure</h2>
    <div class="sm-o"><b>Durée</b>${seg('min', [[10, '10 min'], [20, '20 min'], [30, '30 min'], [45, '45 min'], [60, '1 h']], m.min)}
    <b>Où</b>${seg('lieu', [['maison', 'Maison'], ['salle', 'Salle']], S.lieu)}
    <b>Quoi</b>${seg('zone', Object.entries(SM_ZONES).map(([k, z]) => [k, z[0]]), m.zone)}
    <b>Niveau</b>${seg('niveau', [[1, 'Facile'], [2, 'Normal'], [3, 'Dur']], m.niveau)}</div>
    <div class="sm-c"><label><input type="checkbox" data-smc="sans" ${m.sans ? 'checked' : ''}> Sans matériel</label>${S.lieu === 'salle' ? `<label><input type="checkbox" data-smc="velo" ${m.velo ? 'checked' : ''}> 10 min de vélo avant</label><label><input type="checkbox" data-smc="course" ${m.course ? 'checked' : ''}> 10 min de course après</label>` : ''}</div>
    <div class="sm-h"><h3>${sm.format === 'circuit' ? `Circuit, ${sm.tours} tour${sm.tours > 1 ? 's' : ''}` : `${sm.blocs.length} exercices`} · environ ${min} min</h3><button class="link" type="button" id="sm-re">${ic('tirage')}<span>Tout changer</span></button></div>
    <ul class="blocs">${m.velo && S.lieu === 'salle' ? `<li>${thumbImg('velo')}<button type="button" data-ex="velo">Vélo</button><span class="dose">10 min</span></li>` : ''}${sm.blocs.map((b, i) => `<li>${thumbImg(b.ex)}<button type="button" data-ex="${b.ex}">${esc(EX[b.ex].nom)}</button><span class="dose">${b.series ? `${b.series} × ` : ''}${dose(b)}</span><button type="button" class="rond" data-smx="${i}" aria-label="Changer ${esc(EX[b.ex].nom)}">${ic('tirage')}</button></li>`).join('')}${m.course && S.lieu === 'salle' ? `<li>${thumbImg('course')}<button type="button" data-ex="course">Course sur tapis</button><span class="dose">10 min</span></li>` : ''}</ul>
    <div class="today-a"><button class="btn big" type="button" id="sm-go">${ic('jouer')}<span>Commencer</span></button><button class="ghost-btn" type="button" id="sm-save">${ic('plus')}<span>Garder dans mes séances</span></button></div>`;
  hydrateThumbs($('#sm-in'));
}
function openMesure() { smTirage(); smRender(); if (!smDlg.open) smDlg.showModal(); smDlg.scrollTop = 0; }
const persoProg = (s, id = 'perso') => ({ id, nom: 'Séance sur mesure', perso: true, semaines: 1, seances: [s] });
document.addEventListener('click', e => { if (e.target.closest('[data-mesure]')) openMesure(); });
smDlg.addEventListener('click', e => {
  if (e.target === smDlg || e.target.closest('#sm-close')) return smDlg.close();
  const o = e.target.closest('[data-sm]'), x = e.target.closest('[data-smx]');
  if (o) { const v = o.dataset.v; if (o.dataset.sm === 'lieu') { S.lieu = v; renderHome(); } else S.mesure[o.dataset.sm] = /^\d+$/.test(v) ? +v : v; save(); smTirage(); smRender(); }
  else if (x) {
    const i = +x.dataset.smx, vieux = EX[sm.blocs[i].ex], libre = l => l.filter(k => !sm.blocs.some(b => b.ex === k.id));
    const l = libre(smChoix([vieux.zones[0]])), z = SM_ZONES[S.mesure.zone][1], l2 = l.length ? l : libre(smChoix(z));
    if (l2.length) { sm.blocs[i] = { ...smBloc(pick(l2)), ...(sm.blocs[i].series ? { series: sm.blocs[i].series } : {}) }; smRender(); }
  } else if (e.target.closest('#sm-re')) { smTirage(); smRender(); }
  else if (e.target.closest('#sm-go')) { smDlg.close(); startSession(persoProg(sm), 0, 1); }
  else if (e.target.closest('#sm-save')) { S.perso.push({ id: 'perso-' + Date.now(), s: sm }); save(); const b = $('#sm-save'); lab(b, 'ok', 'Gardée, dans Programmes'); b.disabled = true; renderProgrammes(); }
});
smDlg.addEventListener('change', e => { const k = e.target.dataset.smc; if (k) { S.mesure[k] = e.target.checked; save(); smTirage(); smRender(); } });

// ---------- EXERCICES ----------
const F = { lieu: 'tout', zone: null, q: '' };
function renderFilters() {
  $$('#f-lieu button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.f === F.lieu)));
  $('#f-zones').innerHTML = Object.entries(ZONES).map(([id, z]) => `<button class="chip" data-z="${id}" aria-pressed="${F.zone === id}">${z.nom}</button>`).join('');
}
function renderExercices() {
  const q = F.q.trim().toLowerCase();
  const list = EXERCICES.filter(e => (F.lieu === 'tout' || e.lieu.includes(F.lieu)) && (!F.zone || e.zones.includes(F.zone)) && (!q || e.nom.toLowerCase().includes(q)));
  $('#ex-grid').innerHTML = list.length ? list.map(e => `
    <button class="ex" data-ex="${e.id}">
      <span class="th">${thumbImg(e.id)}${level(e.niveau)}</span>
      <span class="in"><b>${esc(e.nom)}</b>${zoneTags(e.zones)}<small class="muted">${e.lieu.map(l => LIEU[l]).join(' · ')}</small></span>
    </button>`).join('') : '<p class="empty">Aucun exercice ne correspond. Essaie un autre filtre.</p>';
  hydrateThumbs($('#ex-grid'));
}
$('#f-lieu').addEventListener('click', e => { const b = e.target.closest('[data-f]'); if (!b) return; F.lieu = b.dataset.f; renderFilters(); renderExercices(); });
$('#f-zones').addEventListener('click', e => { const b = e.target.closest('[data-z]'); if (!b) return; F.zone = F.zone === b.dataset.z ? null : b.dataset.z; renderFilters(); renderExercices(); });
$('#f-q').addEventListener('input', e => { F.q = e.target.value; renderExercices(); });
document.addEventListener('click', e => { const b = e.target.closest('[data-ex]'); if (b) openExercise(b.dataset.ex); });

// ---------- LE COACH QUI PARLE : voix du navigateur + sous-titres à l'écran ----------
// Les phrases passent les unes après les autres (pas de coupure), avec une limite de temps :
// un chiffre du compte qui arrive trop tard est sauté, une explication trop longue n'est pas commencée.
const pick = a => a[Math.floor(Math.random() * a.length)];
const minus = s => (s ? s[0].toLowerCase() + s.slice(1) : '');
const est = t => 500 + String(t).length * 78; // durée parlée estimée (ms), un peu large pour ne jamais couper le décompte
let voice = null;
const VOIX_H = /henri|remy|rémy|paul|thomas|claude|jacques|daniel|antoine|mathieu|nicolas|guillaume|yves|jean|gérard|gerard|fabrice|alain|homme|male/i;
const VOIX_F = /denise|vivienne|eloise|éloise|julie|hortense|amelie|amélie|aurelie|aurélie|marie|audrey|celine|céline|charlotte|brigitte|josephine|coralie|femme|female/i;
function pickVoice() {
  if (!window.speechSynthesis) return;
  const want = S.look === 'fille' ? VOIX_F : VOIX_H;
  const score = v => (/^fr[-_]fr/i.test(v.lang) ? 3 : 1) + (/natural|online|neural|premium|enhanced|amélioré/i.test(v.name) ? 4 : 0) + (/google/i.test(v.name) ? 2 : 0) + (want.test(v.name) ? 3 : 0);
  voice = speechSynthesis.getVoices().filter(v => /^fr/i.test(v.lang)).sort((a, b) => score(b) - score(a))[0] || null;
}
if (window.speechSynthesis) { pickVoice(); speechSynthesis.onvoiceschanged = pickVoice; }

const Coach = (() => {
  let q = [], cur = null, timer = 0, fadeT = 0, gen = 0, lastCancel = 0;
  let T = { box: null, viewer: null, onEmpty: null };
  function show(it) {
    const b = T.box;
    if (!b) return;
    clearTimeout(fadeT);
    b.hidden = false;
    b.querySelector('p').textContent = it.text;
    b.dataset.kind = it.kind || '';
    b.classList.remove('fade', 'pop');
    void b.offsetWidth;
    b.classList.add('pop', 'talk');
  }
  function quiet() {
    if (T.viewer) T.viewer.talking = false;
    Music.duck(false);
    const b = T.box;
    if (!b) return;
    b.classList.remove('talk');
    clearTimeout(fadeT);
    fadeT = setTimeout(() => b.classList.add('fade'), 4000);
  }
  function done(it, g) {
    if (cur !== it || g !== gen) return;
    clearTimeout(timer);
    cur = null;
    quiet();
    next();
    if (!cur && !q.length && T.onEmpty) T.onEmpty();
  }
  function next() {
    if (cur) return;
    const wait = lastCancel + 140 - Date.now(); // laisser la voix se taire avant de reparler
    if (wait > 0) { clearTimeout(timer); timer = setTimeout(next, wait); return; }
    let it;
    while ((it = q.shift())) {
      const now = Date.now();
      if (it.ttl && now > it.ttl) continue;
      if (it.by && now + est(it.say || it.text) > it.by) continue;
      break;
    }
    if (!it) return;
    cur = it;
    const g = gen;
    show(it);
    if (it.onstart) it.onstart();
    if (T.viewer) T.viewer.talking = true;
    if (S.voix && window.speechSynthesis) {
      try {
        const u = new SpeechSynthesisUtterance(it.say || it.text);
        u.lang = voice ? voice.lang : 'fr-FR';
        if (voice) u.voice = voice;
        // ton de coach : plus rapide et plus énergique, les chiffres et les « allez » claquent
        const punchy = it.kind === 'count' || /!\s*$/.test(it.say || it.text);
        u.rate = it.kind === 'count' ? 1.18 : punchy ? 1.12 : 1.06;
        u.pitch = punchy ? 1.12 : 1.02;
        u.volume = 1;
        Music.duck(true);
        u.onend = u.onerror = () => done(it, g);
        it.u = u; // garder une référence, sinon Chrome peut perdre la fin de la phrase
        speechSynthesis.speak(u);
        timer = setTimeout(() => done(it, g), est(it.say || it.text) * 1.8 + 2500); // filet de sécurité
        return;
      } catch { /* pas de voix : les sous-titres suffisent */ }
    }
    timer = setTimeout(() => done(it, g), est(it.text));
  }
  return {
    attach(box, viewer, onEmpty = null) {
      if (T.box && T.box !== box) { this.stop(); T.box.hidden = true; }
      T = { box, viewer, onEmpty };
    },
    get box() { return T.box; },
    get busy() { return !!cur || q.length > 0; },
    say(text, o = {}) {
      if (!text) return;
      if (o.urgent) this.stop();
      const it = { text: String(text), say: o.say, kind: o.kind, onstart: o.onstart, ttl: o.ttl ? Date.now() + o.ttl : 0, by: o.by || 0 };
      if (o.front) q.unshift(it); else q.push(it);
      next();
    },
    stop() {
      gen++;
      q = [];
      clearTimeout(timer);
      const was = cur;
      cur = null;
      if (window.speechSynthesis && (speechSynthesis.speaking || speechSynthesis.pending)) {
        try { speechSynthesis.cancel(); } catch { /* rien */ }
        lastCancel = Date.now();
      }
      if (was) quiet();
    },
    hush() { this.stop(); if (T.box) T.box.hidden = true; },
  };
})();

// bips du décompte
let ac = null;
function unlockAudio() { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); } catch { ac = null; } }
function beep(f, d) {
  if (!ac) return;
  const o = ac.createOscillator(), g = ac.createGain();
  o.frequency.value = f; o.type = 'sine';
  g.gain.setValueAtTime(0.0001, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.18, ac.currentTime + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + d);
  o.connect(g).connect(ac.destination);
  o.start(); o.stop(ac.currentTime + d + 0.02);
}

// ---------- MUSIQUE DE SPORT : un morceau électro original, joué en direct par le navigateur ----------
// 126 BPM, grosse caisse, clap, charleston, basse et accords (la mineur : Am F C G).
// Elle baisse quand le coach parle et s'adoucit pendant les repos.
const Music = (() => {
  const BPM = 126, STEP = 60 / BPM / 4;
  const CHORDS = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]; // notes MIDI
  const BASS = [45, 41, 36, 43];
  const hz = n => 440 * Math.pow(2, (n - 69) / 12);
  let out = null, filt = null, noise = null, timer = 0, step = 0, nextT = 0, on = false, ducked = false, soft = false;
  function setup() {
    if (out || !ac) return !!out;
    out = ac.createGain(); out.gain.value = 0;
    filt = ac.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 18000;
    out.connect(filt).connect(ac.destination);
    noise = ac.createBuffer(1, ac.sampleRate * 0.5, ac.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return true;
  }
  function env(g, t, peak, dec) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + dec); }
  function kick(t) {
    const o = ac.createOscillator(), g = ac.createGain();
    o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.14);
    env(g, t, 0.95, 0.34); o.connect(g).connect(out); o.start(t); o.stop(t + 0.36);
  }
  function hiss(t, type, f, peak, dec) {
    const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noise; b.type = type; b.frequency.value = f;
    env(g, t, peak, dec); s.connect(b).connect(g).connect(out); s.start(t); s.stop(t + dec + 0.02);
  }
  function tone(t, n, type, peak, dec, cut) {
    const o = ac.createOscillator(), b = ac.createBiquadFilter(), g = ac.createGain();
    o.type = type; o.frequency.value = hz(n); b.type = 'lowpass'; b.frequency.value = cut;
    env(g, t, peak, dec); o.connect(b).connect(g).connect(out); o.start(t); o.stop(t + dec + 0.02);
  }
  function play(t, s) {
    const bar = Math.floor(s / 16) % 4, i = s % 16, ch = CHORDS[bar];
    if (i % 4 === 0) kick(t);
    if (i === 4 || i === 12) hiss(t, 'bandpass', 1700, 0.35, 0.16);
    if (i % 2 === 0) hiss(t, 'highpass', 8000, i % 4 === 2 ? 0.16 : 0.07, i % 4 === 2 ? 0.09 : 0.03);
    if (i % 4 === 2 || i === 15) tone(t, BASS[bar] + (i === 15 ? 12 : 0), 'sawtooth', 0.28, STEP * 1.8, 420);
    if (i === 0 || i === 6 || i === 10) ch.forEach(n => tone(t, n + 12, 'sawtooth', 0.06, STEP * 2.6, 2200));
    if (Math.floor(s / 64) % 2 === 1 && i % 2 === 1) tone(t, ch[(i >> 1) % 3] + 24, 'square', 0.035, STEP * 0.9, 3000); // arpège un tour sur deux
  }
  function sched() {
    while (nextT < ac.currentTime + 0.15) { play(nextT, step++); nextT += STEP; }
  }
  function level() {
    if (!out) return;
    const v = !on ? 0 : ducked ? 0.1 : soft ? 0.2 : 0.32;
    out.gain.cancelScheduledValues(ac.currentTime);
    out.gain.setTargetAtTime(v, ac.currentTime, ducked ? 0.08 : 0.35);
    filt.frequency.setTargetAtTime(soft ? 900 : 18000, ac.currentTime, 0.4);
  }
  return {
    start() {
      if (!S.musique || !setup()) return;
      if (!on) { on = true; step = 0; nextT = ac.currentTime + 0.08; clearInterval(timer); timer = setInterval(sched, 25); }
      level();
    },
    stop() { on = false; level(); clearInterval(timer); timer = 0; },
    duck(d) { ducked = d; level(); },
    rest(r) { soft = r; level(); },
  };
})();

// ---------- FICHE EXERCICE ----------
let detailV = null;
let sheetEx = null;
const dlg = $('#ex-dialog');
function openExercise(id) {
  const e = EX[id];
  if (!e) return;
  sheetEx = e;
  sheetCoachStop();
  $('#ex-txt').innerHTML = `
    <p class="eyebrow">${e.lieu.map(l => LIEU[l]).join(' · ')} · ${e.materiel === 'Aucun' ? 'Sans matériel' : esc(e.materiel)}</p>
    <h2 id="ex-title">${esc(e.nom)}</h2>
    <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap">${zoneTags(e.zones)} ${level(e.niveau)}</div>
    ${planche(e)}
    <h3>Comment faire</h3><ol>${e.etapes.map(s => `<li>${esc(s)}</li>`).join('')}</ol>
    <h3>Les bons réflexes</h3><ul class="ok">${e.conseils.map(s => `<li>${esc(s)}</li>`).join('')}</ul>
    <h3>À éviter</h3><ul class="ko">${e.erreurs.map(s => `<li>${esc(s)}</li>`).join('')}</ul>
    <h3>À ton niveau</h3>
    <div class="vari"><div><b style="color:var(--lime)">Plus facile</b>${esc(e.facile)}</div><div><b style="color:var(--lime)">Plus dur</b>${esc(e.dur)}</div></div>`;
  if (!dlg.open) dlg.showModal();
  hydrateThumbs($('#ex-txt'));
  if (!detailV) detailV = new Viewer($('#ex-canvas'), { look: S.look });
  detailV.speed = +$('#ex-speed').value;
  detailV.zoom = 1;
  detailV.setView('trois');
  detailV.setExercise(e, { rythme: 1.7 });
  detailV.resize();
  cadreFiche();
  detailV.start();
  $('.sheet-txt').scrollTop = 0;
  // le coach explique tout de suite comment faire (si la voix est activée)
  if (S.voix) setTimeout(() => { if (dlg.open && sheetEx === e && !(Coach.box === $('#ex-say') && Coach.busy)) $('#ex-coach').click(); }, 450);
}
function cadreFiche() { // le coach entier entre les boutons du haut et la barre du bas
  if (!detailV || !dlg.open) return;
  const R = s => $(s).getBoundingClientRect(), c = R('#ex-canvas');
  const h = R('.views').bottom + 6, b = Math.min(R('.speed').top, R('#ex-coach').top, $('#ex-say').hidden ? 1e9 : R('#ex-say').top) - 8, t = Math.max(80, b - h);
  detailV.cadre = [0.92, t / c.height * 0.95];
  detailV.decale = [0, ((c.top + c.height / 2) - (h + t / 2)) / c.height];
}
window.addEventListener('resize', cadreFiche);
new MutationObserver(() => requestAnimationFrame(cadreFiche)).observe($('#ex-say'), { attributes: true, attributeFilter: ['hidden'], childList: true, characterData: true, subtree: true }); // la bulle ne cache pas les pieds
// la molette au-dessus du coach fait défiler les explications
$('.sheet-3d').addEventListener('wheel', e => { if (!e.ctrlKey) $('#ex-txt').scrollTop += e.deltaY * (e.deltaMode ? 24 : 1); }, { passive: true });
$('#ex-close').addEventListener('click', () => dlg.close());
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
$('.views').addEventListener('click', e => { const b = e.target.closest('[data-view]'); if (b && detailV) detailV.setView(b.dataset.view); });
$('#ex-speed').addEventListener('input', e => { if (detailV) detailV.speed = +e.target.value; });

// « Le coach t'explique » : il montre le mouvement et lit chaque étape (l'étape lue s'allume)
function sheetCoachReset() {
  $$('#ex-txt li.now').forEach(l => l.classList.remove('now'));
  setTimeout(() => { if (!(Coach.box === $('#ex-say') && Coach.busy)) $('#ex-say').hidden = true; }, 4500);
  const b = $('#ex-coach');
  lab(b, 'son', 'Le coach t\'explique');
  b.setAttribute('aria-pressed', 'false');
}
function sheetCoachStop() {
  if (Coach.box === $('#ex-say')) Coach.hush();
  sheetCoachReset();
}
$('#ex-coach').addEventListener('click', () => {
  const e = sheetEx;
  if (!e || !detailV) return;
  if (Coach.box === $('#ex-say') && Coach.busy) return sheetCoachStop();
  Coach.attach($('#ex-say'), detailV, sheetCoachReset);
  const b = $('#ex-coach');
  lab(b, 'stop', 'Arrêter');
  b.setAttribute('aria-pressed', 'true');
  const lis = $$('#ex-txt ol li');
  const mark = i => () => {
    lis.forEach((l, j) => l.classList.toggle('now', j === i));
    if (lis[i]) lis[i].scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  };
  Coach.say(`${e.nom}. Regarde-moi bien, je te montre.`, { urgent: true });
  e.etapes.forEach((t, i) => Coach.say(`${i + 1}. ${t}`, { say: t, onstart: mark(i) }));
  Coach.say(`Les bons réflexes : ${e.conseils.join(' ')}`, { onstart: mark(-1) });
  Coach.say(`À éviter : ${e.erreurs.map(minus).join(' Et ')}`);
  Coach.say('À toi de jouer !');
});
dlg.addEventListener('close', sheetCoachStop);

// ---------- PROGRAMMES ----------
let pFiltre = 'tout';
function progDone(p) { const d = S.progres[p.id] || {}; return Object.keys(d).length; }
function progCard(p) {
  const o = OBJECTIFS[p.objectif];
  const total = p.semaines * p.seances.length;
  const pct = Math.round(progDone(p) / total * 100);
  return `<button class="prog" data-prog="${p.id}">${affiche(AFFICHE[p.id] || p.seances[0].blocs[0].ex)}<span class="prog-t">
    <span class="pill c">${ic(o.icone)}${o.nom}</span>
    <h3>${esc(p.nom)}</h3>
    <p>${esc(p.texte)}</p>
    <span class="meta"><span class="pill">${LIEU[p.lieu]}</span><span class="pill">${p.semaines} semaines</span><span class="pill">${p.parSemaine} séances / sem.</span>${level(p.niveau)}</span>
    <span class="bar" aria-label="Avancement ${pct} %"><i style="width:${pct}%"></i></span></span>
  </button>`;
}
function renderProgrammes() {
  $('#p-filtre').innerHTML = [['tout', 'Tous']].concat(Object.entries(OBJECTIFS).map(([k, o]) => [k, o.nom])).map(([k, n]) => `<button data-pf="${k}" aria-pressed="${pFiltre === k}">${n}</button>`).join('');
  $('#prog-grid').innerHTML = PROGRAMMES.filter(p => pFiltre === 'tout' || p.objectif === pFiltre).map(progCard).join('');
  hydrateThumbs($('#prog-grid'));
  $('#mes-seances').innerHTML = S.perso.length ? `<h2>Mes séances</h2><ul class="blocs card">${S.perso.map((x, i) => `<li><b>${esc(x.s.nom)}</b><small class="muted">${x.s.blocs.map(b => esc(EX[b.ex].nom)).join(', ')}</small><button class="btn" data-perso="${i}">${ic('jouer')}<span>Lancer</span></button><button class="rond" data-perso-x="${i}" aria-label="Supprimer cette séance">${ic('croix')}</button></li>`).join('')}</ul>` : '';
}
$('#mes-seances').addEventListener('click', e => {
  const l = e.target.closest('[data-perso]'), x = e.target.closest('[data-perso-x]');
  if (l) { const q = S.perso[+l.dataset.perso]; startSession(persoProg(q.s, q.id), 0, 1); }
  if (x && confirm('Supprimer cette séance ?')) { S.perso.splice(+x.dataset.persoX, 1); save(); renderProgrammes(); }
});
$('#p-filtre').addEventListener('click', e => { const b = e.target.closest('[data-pf]'); if (!b) return; pFiltre = b.dataset.pf; renderProgrammes(); });
document.addEventListener('click', e => { const b = e.target.closest('[data-prog]'); if (b) openProgram(b.dataset.prog); });

let curProg = null;
function openProgram(id, push = true) {
  const p = PROGRAMMES.find(x => x.id === id);
  if (!p) return;
  curProg = p;
  renderProgram();
  go('programme', false);
  if (push) history.pushState(null, '', '#programme/' + id);
}
function renderProgram() {
  const p = curProg, o = OBJECTIFS[p.objectif];
  const w = S.semaine[p.id] || 1;
  const done = S.progres[p.id] || {};
  $('#v-programme').innerHTML = `
    <button class="back" data-go="programmes">← Tous les programmes</button>
    <div class="prog-head">
      <div><span class="pill c">${ic(o.icone)}${o.nom}</span> <span class="pill">${LIEU[p.lieu]}</span>
        <h1 style="margin-top:8px">${esc(p.nom)}</h1><p>${esc(p.texte)}</p></div>
      <div><p class="mini" style="margin:0 0 8px">Semaine</p><div class="weeks" id="weeks">${Array.from({ length: p.semaines }, (_, i) => `<button data-w="${i + 1}" aria-pressed="${w === i + 1}">S${i + 1}</button>`).join('')}</div></div>
    </div>
    <div class="seances">${p.seances.map((s, i) => {
      const fait = done[`${w}-${i}`];
      const tours = toursSemaine(s, w);
      const blocs = s.blocs.map(b => progression(b, w, s));
      const minutes = Math.round(estimeMinutes(s, blocs, tours));
      return `<article class="card seance ${fait ? 'done' : ''}">
        <div class="seance-top"><div><p class="fmt">Séance ${i + 1} · ${s.format === 'circuit' ? `Circuit × ${tours} tours` : 'Séries'} · ~${minutes} min</p><h3>${esc(s.nom)}</h3></div>${fait ? `<span class="check">${ic('ok')}Faite</span>` : ''}</div>
        <ul class="blocs">${[...(s.avant || []), ...blocs, ...(s.apres || [])].map(b => `<li>${thumbImg(b.ex)}<button data-ex="${b.ex}">${esc(EX[b.ex].nom)}</button><span class="dose">${b.series ? `${b.series} × ` : ''}${dose(b)}</span></li>`).join('')}</ul>
        <button class="btn" data-start="${i}">${ic('jouer')}<span>Lancer la séance</span></button>
      </article>`;
    }).join('')}</div>
    <p class="note">${p.seances[0].avant ? 'Le vélo sert d\'échauffement.' : 'Chaque séance commence par 2 minutes d\'échauffement.'} Laisse au moins un jour de repos entre deux séances qui travaillent les mêmes muscles. Arrête-toi si tu as mal (une douleur, pas juste la fatigue).</p>`;
  hydrateThumbs($('#v-programme'));
}
function estimeMinutes(s, blocs, tours) {
  const t = b => b.sec || (b.reps * 3);
  let sec = s.avant ? 30 : 150;
  for (const b of [...(s.avant || []), ...(s.apres || [])]) sec += b.sec + 30;
  if (s.format === 'circuit') sec += tours * (blocs.reduce((a, b) => a + t(b) + s.repos, 0) + s.reposTour);
  else sec += blocs.reduce((a, b) => a + b.series * (t(b) + (b.repos ?? s.repos)), 0);
  return sec / 60;
}
$('#v-programme').addEventListener('click', e => {
  const w = e.target.closest('[data-w]');
  if (w) { S.semaine[curProg.id] = +w.dataset.w; save(); renderProgram(); return; }
  const st = e.target.closest('[data-start]');
  if (st) startSession(curProg, +st.dataset.start, S.semaine[curProg.id] || 1);
});

// ---------- LECTEUR DE SÉANCE : le coach fait chaque exercice avec toi et te guide à la voix ----------
let playerV = null;
const P = { steps: [], i: 0, left: 0, timer: 0, paused: false, start: 0, kcal: 0, stepStart: 0, cues: {}, explained: new Set() };
const BRAVO = ['Bien joué !', 'Super travail !', 'Excellent !', 'Bravo !', 'Très bien !', 'Parfait !'];
const COURAGE = ['Continue comme ça !', 'Tu gères !', 'Lâche rien !', 'Garde le rythme !', 'Allez, allez !', 'Tu fais ça très bien !'];
const PARTI = ["C'est parti !", 'Go !', 'Allez, on y va !'];
// la fête de fin : bras en l'air et petits sauts de joie
const FETE = { id: 'fete', nom: 'Bravo', zones: [], anim: { dur: 0.9, hold: 0.06, frames: [{ shA: 140, el: -28, hip: -16, knee: 28, head: -6 }, { shA: 166, el: -6, lift: 0.15, head: -12 }] } };
const doseText = (w, ex) => (w.sec ? (w.sec >= 120 ? `${Math.round(w.sec / 60)} minutes` : `${w.sec} secondes`) : `${w.reps} répétitions${ex.reps2 ? ', en alternant les côtés' : ''}`);
function cue(at, text, o = {}) { (P.cues[at] ||= []).push({ ...o, text }); }
function countdown() { for (const n of [3, 2, 1]) cue(n, String(n), { urgent: true, kind: 'count' }); }
function buildSteps(prog, sIdx, week) {
  const s = prog.seances[sIdx];
  const steps = [{ kind: 'rest', sec: 18, intro: true }]; // le coach se présente et explique le premier exercice
  const chauffe = s.avant || ECHAUFFEMENT;
  chauffe.forEach((b, i) => {
    steps.push({ kind: 'work', ...b, label: chauffe.length > 1 ? `Échauffement ${i + 1}/${chauffe.length}` : 'Échauffement' });
    steps.push({ kind: 'rest', sec: s.avant ? 60 : i === chauffe.length - 1 ? 20 : 8 });
  });
  const blocs = s.blocs.map(b => progression(b, week, s));
  if (s.format === 'circuit') {
    const tours = toursSemaine(s, week);
    for (let t = 1; t <= tours; t++) {
      blocs.forEach((b, j) => {
        steps.push({ kind: 'work', ...b, label: `Tour ${t}/${tours} · exercice ${j + 1}/${blocs.length}` });
        const last = j === blocs.length - 1;
        if (!(last && t === tours)) steps.push({ kind: 'rest', sec: last ? s.reposTour : s.repos });
      });
    }
  } else {
    blocs.forEach((b, j) => {
      for (let k = 1; k <= b.series; k++) {
        steps.push({ kind: 'work', ...b, label: `Exercice ${j + 1}/${blocs.length} · série ${k}/${b.series}` });
        if (!(j === blocs.length - 1 && k === b.series)) steps.push({ kind: 'rest', sec: b.repos ?? s.repos });
      }
    });
  }
  for (const b of s.apres || []) { steps.push({ kind: 'rest', sec: 60 }); steps.push({ kind: 'work', ...b, label: 'Cardio de fin' }); }
  // chaque repos sait quel exercice vient ensuite
  steps.forEach((st, i) => { if (st.kind === 'rest') st.next = steps.slice(i + 1).find(x => x.kind === 'work'); });
  return steps;
}

// L'écran reste allumé pendant la séance (téléphone posé par terre ou sur le tapis).
let veille = null;
async function gardeEcran(on) {
  try {
    if (on && navigator.wakeLock && !veille) { veille = await navigator.wakeLock.request('screen'); veille.addEventListener('release', () => { veille = null; }); }
    else if (!on && veille) { const v = veille; veille = null; await v.release(); }
  } catch { veille = null; }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden && !$('#player').hidden) gardeEcran(true); });

// ---------- CHARGES : le poids soulevé, noté exercice par exercice ----------
const pasCharge = e => (e.cardio || /traction/i.test(e.materiel) ? 0 : /barre/i.test(e.materiel) ? 2.5 : /kettlebell/i.test(e.materiel) ? 2 : /halt/i.test(e.materiel) ? 1 : 0);
const kgTxt = k => String(Math.round(k * 10) / 10).replace('.', ',');
const lastKg = id => { const c = S.charges[id]; return c && c.length ? c[c.length - 1].kg : 0; };
const recKg = id => Math.max(0, ...(S.charges[id] || []).map(x => x.kg));
function showCharge(ex) {
  const p = pasCharge(ex), box = $('#pl-charge');
  box.hidden = !p;
  if (!p) return;
  box.dataset.charge = ex.id;
  const v = P.kg[ex.id] ?? lastKg(ex.id), rec = recKg(ex.id);
  if (document.activeElement !== $('#pl-kg')) $('#pl-kg').value = v ? kgTxt(v) : '';
  $('#pl-kg-n').textContent = rec ? `Dernière fois ${kgTxt(lastKg(ex.id))} kg, record ${kgTxt(rec)} kg` : /barre/i.test(ex.materiel) ? 'Barre comprise (une barre olympique pèse 20 kg)' : /halt/i.test(ex.materiel) ? 'Poids d\'un haltère' : 'Poids soulevé';
}
function setKg(v) { const id = $('#pl-charge').dataset.charge; P.kg[id] = Math.max(0, Math.min(400, Math.round(v * 2) / 2)); }
$('#pl-charge').addEventListener('click', e => {
  const b = e.target.closest('[data-kg]');
  if (!b) return;
  const ex = EX[$('#pl-charge').dataset.charge], p = pasCharge(ex), v = P.kg[ex.id] ?? lastKg(ex.id);
  setKg(!v && +b.dataset.kg > 0 ? { 2.5: 20, 2: 8, 1: 5 }[p] : v + p * +b.dataset.kg);
  $('#pl-kg').value = P.kg[ex.id] ? kgTxt(P.kg[ex.id]) : '';
});
$('#pl-kg').addEventListener('input', e => setKg(parseFloat(e.target.value.replace(',', '.')) || 0));
$('#pl-kg').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); e.target.blur(); } });
function noteCharge(st) {
  const kg = P.kg[st.ex] ?? (pasCharge(EX[st.ex]) ? lastKg(st.ex) : 0);
  if (!kg || !st.reps) return;
  const l = (S.charges[st.ex] ||= []), avant = recKg(st.ex), j = dayKey(new Date()), der = l[l.length - 1];
  if (avant && kg > avant) P.records.add(st.ex);
  if (der && dayKey(der.d) === j) { if (kg >= der.kg) Object.assign(der, { kg, reps: st.reps }); }
  else l.push({ d: new Date().toISOString(), kg, reps: st.reps });
  if (l.length > 60) l.splice(0, l.length - 60);
}

function garder() { // retient où on en est, pour reprendre après une coupure
  S.encours = { prog: P.prog.id, perso: P.prog.perso ? P.prog : null, sIdx: P.sIdx, week: P.week, i: P.i, kcal: P.kcal, active: P.active, elapsed: Date.now() - P.start, t: Date.now() };
  save();
}

function startSession(prog, sIdx, week, reprise = null) {
  Object.assign(P, { prog, sIdx, week, steps: buildSteps(prog, sIdx, week), i: 0, paused: false, start: Date.now(), kcal: 0, active: 0, skipped: false, explained: new Set(), kg: {}, records: new Set() });
  if (reprise) {
    let i = Math.min(reprise.i, P.steps.length - 1);
    if (i > 0 && P.steps[i].kind === 'work') i--;
    Object.assign(P, { i, kcal: reprise.kcal || 0, active: reprise.active || 0, start: Date.now() - (reprise.elapsed || 0) });
  }
  gardeEcran(true);
  $('#pl-stop').hidden = true;
  $('#player').hidden = false;
  $('#player').classList.remove('done');
  $('#pl-end').hidden = true;
  lab($('#pl-pause'), 'pause', 'Pause');
  document.body.style.overflow = 'hidden';
  if (!playerV) {
    playerV = new Viewer($('#pl-canvas'), { look: S.look });
    playerV.onBeat = n => onBeat(n);
  }
  playerV.setLook(S.look);
  cadrePlayer();
  playerV.setView('trois');
  playerV.resize();
  setVoiceBtn();
  pickVoice();
  unlockAudio();
  setMusicBtn();
  Music.start();
  Coach.attach($('#pl-coach'), playerV);
  showStep();
}

// le coach occupe tout l'écran ; on le décale à côté des textes
function cadrePlayer() { // on mesure la place vraiment libre entre les textes, et la caméra cadre le coach dedans
  if (!playerV || $('#player').hidden) return;
  const R = s => $(s).getBoundingClientRect(), c = R('#pl-canvas'), haut = R('.pl-top').bottom + 4, cote = R('.pl-side').left > c.left + c.width * 0.3, fini = !$('#pl-end').hidden, f = fini && R('#pl-end');
  let g = c.left + 6, d = c.right - 6, h = haut, b = c.bottom - 8;
  if (fini) { if (f.left > c.left + c.width * 0.3) d = f.left; else b = f.top; }
  else if (cote) { d = R('.pl-side').left; b = c.bottom - (c.height < 560 ? 76 : 84); }
  else { h = parseFloat(getComputedStyle($('#pl-coach')).top) + 62; b = R('#pl-tete').top - 6; }
  const l = Math.max(80, d - g), t = Math.max(80, b - h);
  $('#player').style.setProperty('--bas', Math.round(c.bottom - b) + 'px'); // le fondu commence sous les pieds du coach
  playerV.cadre = [l / c.width * 0.95, t / c.height * 0.94];
  playerV.decale = [((c.left + c.width / 2) - (g + l / 2)) / c.width, ((c.top + c.height / 2) - (h + t / 2)) / c.height];
}
window.addEventListener('resize', cadrePlayer);
const anneau = f => { $('#pl-arc').style.strokeDashoffset = 100 - Math.max(0, Math.min(1, f)) * 100; };

function poids() { return (S.poids.length ? S.poids[S.poids.length - 1].kg : S.nutri.poids) || 70; }

function showStep() {
  clearInterval(P.timer);
  const st = P.steps[P.i];
  if (!st) return finish();
  P.stepStart = Date.now();
  garder();
  $('#pl-prev').disabled = P.i < 1;
  P.cues = {};
  $('#pl-bar').style.width = `${Math.round(P.i / P.steps.length * 100)}%`;
  const isRest = st.kind === 'rest';
  const ex = EX[isRest ? st.next.ex : st.ex];
  const prev = P.steps[P.i - 1];
  playerV.setPaused(false);
  playerV.speed = isRest ? 0.6 : 1; // pendant le repos, le coach montre le prochain exercice au ralenti
  Music.rest(isRest);
  // après l'effort, s'il y a le temps, il reprend son souffle avant de montrer la suite
  playerV.setExercise(ex, { souffler: isRest && !st.intro && st.sec >= 30 && prev?.kind === 'work', rythme: isRest ? 1.15 : 1.7 });
  playerV.start();
  $('#pl-phase').textContent = st.intro ? 'PRÊT ?' : isRest ? 'REPOS' : 'À TOI';
  $('#pl-phase').classList.toggle('rest', isRest);
  $('#pl-label').textContent = st.intro ? 'Premier exercice' : isRest ? 'Prochain exercice' : st.label;
  $('#pl-name').textContent = ex.nom;
  const tete = $('#pl-tete'); tete.classList.remove('entre'); void tete.offsetWidth; tete.classList.add('entre');
  $('#player').classList.toggle('repos', isRest);
  requestAnimationFrame(cadrePlayer); // le panneau change de hauteur selon l'exercice
  showCharge(ex);
  $('#pl-plus').hidden = !isRest;
  $('#pl-tips').innerHTML = (isRest ? ex.etapes.slice(0, 2) : ex.conseils).map(t => `<li>${esc(t)}</li>`).join('');
  $('#pl-count').textContent = isRest ? 'Regarde le coach : il te montre le mouvement.' : '';
  const nextWork = P.steps.slice(P.i + 1).find(x => x.kind === 'work');
  $('#pl-after').textContent = isRest ? `Au programme : ${doseText(st.next, ex)}` : nextWork ? `Ensuite : ${EX[nextWork.ex].nom}` : 'Dernier effort !';
  $('#pl-next').classList.remove('pulse');
  const dz = $('#pl-dose');
  dz.classList.toggle('rest', isRest);
  if (isRest) {
    P.left = st.sec;
    lab($('#pl-next'), 'suite', st.intro ? 'Je suis prêt' : 'Passer le repos');
    $('#pl-skip').hidden = true;
    scriptRest(st, ex, prev);
    tick(true);
  } else if (st.sec) {
    P.left = st.sec;
    lab($('#pl-next'), 'ok', 'Fini');
    $('#pl-skip').hidden = false;
    scriptTimed(st, ex);
    tick(true);
  } else {
    P.left = 0;
    dz.classList.remove('long'); dz.innerHTML = `0<small>sur ${st.reps}</small>`; anneau(0);
    lab($('#pl-next'), 'ok', 'Fait');
    $('#pl-skip').hidden = false;
    $('#pl-count').textContent = 'Suis le rythme du coach : il compte avec toi.';
    Coach.say(`${pick(['Go !', 'Allez !', "C'est parti !"])} ${st.reps} répétitions.`, { urgent: true });
  }
  if (!isRest) bigCount('GO !');
  if (P.left) P.timer = setInterval(() => { if (!P.paused) { P.left--; tick(); } }, 1000);
}

/** Repos : bravo, annonce du prochain exercice, puis explication du mouvement pendant que le coach le montre. */
function scriptRest(st, ex, prev) {
  const w = st.next;
  const by = Date.now() + (st.sec - 3.6) * 1000; // tout doit être dit avant le décompte
  const works = P.steps.filter(x => x.kind === 'work');
  if (st.intro) {
    Coach.say('Salut ! Je suis ton coach : je fais chaque exercice avec toi.', { urgent: true });
    Coach.say(`On commence par l'échauffement : ${minus(ex.nom)}, ${doseText(w, ex)}.`, { by });
  } else {
    const tour = /Tour (\d+)\/(\d+) · exercice 1\//.exec(w.label || '');
    const serie = /série (\d+)\/(\d+)/.exec(w.label || '');
    let t = prev && prev.kind === 'work' ? (P.skipped ? 'OK, on passe.' : pick(BRAVO)) : '';
    if (st.sec >= 15) t += ' Repos, respire.';
    if (tour && +tour[1] > 1) t += ` Tour ${tour[1]} sur ${tour[2]}${tour[1] === tour[2] ? ', le dernier !' : '.'}`;
    t += ` Ensuite : ${minus(ex.nom)}${serie && +serie[2] > 1 ? `, série ${serie[1]} sur ${serie[2]}` : ''}, ${doseText(w, ex)}.`;
    Coach.say(t.trim(), { urgent: true });
    if (w === works[works.length - 1]) Coach.say("C'est le dernier exercice, donne tout !", { by });
  }
  P.skipped = false;
  if (P.explained.has(ex.id)) {
    // déjà expliqué dans cette séance : juste un rappel
    if (ex.conseils[0]) Coach.say(`Rappel : ${minus(ex.conseils[0])}`, { by });
    if (ex.erreurs && ex.erreurs[0]) Coach.say(`Évite ça : ${minus(ex.erreurs[0])}`, { by });
  } else {
    ex.etapes.slice(0, 3).forEach((l, i) => Coach.say(l, { by, onstart: i ? null : () => P.explained.add(ex.id) }));
    if (ex.conseils[0]) Coach.say(ex.conseils[0], { by });
  }
  if (st.sec >= 20) cue(10, 'Prépare-toi, on reprend dans 10 secondes.', { front: true, ttl: 2500 });
  countdown();
}

/** Effort chronométré : consignes de placement, mi-parcours, encouragements, 10 dernières secondes, 3-2-1. */
function scriptTimed(st, ex) {
  const n = st.sec;
  Coach.say(`${pick(PARTI)} ${doseText(st, ex)}.`, { urgent: true });
  const plan = [
    [n - 4, ex.conseils[0]],
    n >= 20 && [10, 'Plus que 10 secondes, tiens bon !'],
    n >= 24 && [Math.round(n / 2), `La moitié ! ${pick(COURAGE)}`],
    n >= 40 && [Math.round(n * 0.75), ex.erreurs && ex.erreurs[0] && `Attention : ${minus(ex.erreurs[0])}`],
    n >= 30 && [Math.round(n / 2) - 5, ex.conseils[1]],
    n >= 50 && [Math.round(n / 4) + 7, pick(COURAGE)],
    ...(n >= 300 ? [2, 3, 4, 6, 7, 8].map(k => k * 60 < n - 30 && [k * 60, `Encore ${k} minutes. ${pick(COURAGE)}`]) : []),
  ].filter(x => x && x[1]).sort((a, b) => b[0] - a[0]);
  let last = Infinity;
  for (const [at, text] of plan) {
    if (at <= 4 || at >= n || last - at < 5) continue;
    cue(at, text);
    last = at;
  }
  countdown();
}

/** Répétitions : le coach compte à voix haute à chaque mouvement qu'il termine. */
function onBeat(n) {
  const st = P.steps[P.i];
  if (!st || st.kind !== 'work' || !st.reps || n > st.reps || !$('#pl-end').hidden) return;
  $('#pl-dose').innerHTML = `${n}<small>sur ${st.reps}</small>`; anneau(n / st.reps);
  let t = String(n);
  if (n === st.reps) t = `${n} ! Bravo !`;
  else if (n === st.reps - 1) t = `${n}, dernière !`;
  else if (n === st.reps - 2 && st.reps >= 6) t = `${n}, encore deux !`;
  else if (n === Math.round(st.reps / 2) && st.reps >= 8) t = `${n}, la moitié !`;
  Coach.say(t, { ttl: 2000, kind: 'count' });
  if (n === st.reps) {
    $('#pl-count').textContent = 'Le coach a fini. Termine tes répétitions, puis appuie sur « Fait ».';
    $('#pl-next').classList.add('pulse');
    Coach.say('Termine à ton rythme, puis appuie sur Fait.', { ttl: 4000 });
  } else {
    $('#pl-count').textContent = `Le coach compte avec toi : ${n} / ${st.reps}`;
  }
}

function tick(first) {
  const st = P.steps[P.i];
  $('#pl-dose').innerHTML = `${mmss(P.left)}<small>${P.left >= 100 ? 'minutes' : st.kind === 'rest' ? 'secondes' : P.left > 1 ? 'secondes' : 'seconde'}</small>`;
  $('#pl-dose').classList.toggle('long', P.left >= 100);
  P.total = first ? Math.max(P.left, P.total && first === 'plus' ? P.total : 0) : P.total;
  anneau(P.left / (P.total || 1));
  if (first) return;
  for (const c of P.cues[P.left] || []) Coach.say(c.text, { ...c, by: c.urgent ? 0 : Date.now() + (P.left - 3.5) * 1000 });
  if (P.left <= 3 && P.left > 0) { beep(660, 0.08); bigCount(P.left); }
  if (P.left <= 0) { beep(990, 0.22); nextStep(); }
}

let goT = 0;
function bigCount(v) {
  const g = $('#pl-go');
  g.textContent = v;
  g.classList.remove('show');
  void g.offsetWidth;
  g.classList.add('show');
  clearTimeout(goT);
  goT = setTimeout(() => g.classList.remove('show'), 950);
}

function confetti() {
  const box = document.createElement('div');
  box.className = 'confetti';
  box.setAttribute('aria-hidden', 'true');
  const C = ['#7cff00', '#b6ff70', '#ffffff'];
  for (let i = 0; i < 48; i++) {
    const c = document.createElement('i');
    c.style.cssText = `left:${Math.random() * 100}%;background:${C[i % C.length]};--dx:${Math.round((Math.random() - 0.5) * 180)}px;--r:${Math.round((Math.random() - 0.5) * 900)}deg;animation-duration:${(2.2 + Math.random() * 1.8).toFixed(2)}s;animation-delay:${(Math.random() * 0.7).toFixed(2)}s`;
    box.appendChild(c);
  }
  $('.pl-3d').appendChild(box);
  setTimeout(() => box.remove(), 5200);
}

function account() {
  const st = P.steps[P.i];
  if (!st) return;
  // on ne compte ni la pause, ni un téléphone oublié sur le banc
  const sec = Math.min((Date.now() - P.stepStart) / 1000, st.sec ? st.sec + 5 : 240);
  const met = st.kind === 'rest' ? 1.8 : EX[st.ex].met;
  P.kcal += met * 3.5 * poids() / 200 * (sec / 60);
  if (st.kind === 'work') P.active += sec;
}

function finPause() { if (P.paused) { const d = Date.now() - P.pauseAt; P.start += d; P.stepStart += d; P.paused = false; } }
function nextStep(skip) { finPause(); account(); clearInterval(P.timer); const st = P.steps[P.i]; if (!skip && st && st.kind === 'work') noteCharge(st); P.skipped = !!skip; P.i++; lab($('#pl-pause'), 'pause', 'Pause'); showStep(); }

function finish(partiel) {
  clearInterval(P.timer);
  $('#pl-bar').style.width = '100%';
  const min = Math.max(1, Math.round((Date.now() - P.start) / 60000));
  const kcal = Math.round(P.kcal);
  const s = P.prog.seances[P.sIdx];
  S.encours = null;
  const compte = P.active >= 60; // une séance passée en appuyant partout ne compte pas
  if (compte) S.historique.push({ date: new Date().toISOString(), prog: P.prog.id, nom: P.prog.nom, seance: s.nom, semaine: P.week, min, kcal });
  if (compte && !partiel && !P.prog.perso) {
    const f = S.progres[P.prog.id] = { ...(S.progres[P.prog.id] || {}), [`${P.week}-${P.sIdx}`]: true };
    // semaine finie : on passe tout seul à la suivante
    if (P.week < P.prog.semaines && P.prog.seances.every((_, i) => f[`${P.week}-${i}`])) S.semaine[P.prog.id] = P.week + 1;
  }
  save();
  gardeEcran(false);
  // le coach fait la fête avec toi
  playerV.setPaused(false);
  playerV.speed = 1;
  playerV.setExercise(FETE, { rythme: 1.7 });
  playerV.setView('face');
  $('#pl-phase').textContent = 'BRAVO !';
  $('#pl-phase').classList.remove('rest');
  $('#player').classList.add('done');
  $('#pl-go').classList.remove('show');
  confetti();
  Coach.say(`Et voilà, séance terminée ! ${min} minute${min > 1 ? 's' : ''} d'effort${kcal >= 5 ? `, environ ${kcal} calories` : ''}.`, { urgent: true });
  Coach.say(`${pick(['Je suis fier de toi.', 'Tu as tout donné, respect.', 'Quelle séance !'])} À la prochaine !`);
  $('#pl-end').innerHTML = `<div class="card">
    <p class="eyebrow">SÉANCE TERMINÉE</p><h2>Bravo, champion${S.look === 'fille' ? 'ne' : ''} !</h2>
    <p class="muted">${esc(s.nom)} · ${esc(P.prog.nom)}${P.prog.perso ? '' : ` · semaine ${P.week}`}</p>
    <div class="big-n"><div><b>${min}</b>minute${min > 1 ? 's' : ''}</div><div><b>${kcal}</b>kcal environ</div></div>
    ${P.records.size ? `<p class="rec">Nouveau record : ${[...P.records].map(i => `${esc(EX[i].nom)} ${kgTxt(recKg(i))} kg`).join(', ')}</p>` : ''}
    ${compte ? '' : '<p class="muted">Moins d\'une minute d\'effort : elle n\'est pas ajoutée à ton suivi.</p>'}
    <button class="btn big" id="pl-close">Terminer</button></div>`;
  $('#pl-end').hidden = false;
  cadrePlayer();
  $('#pl-close').focus();
}

function closePlayer() {
  clearInterval(P.timer);
  Coach.hush();
  Music.stop();
  $('#pl-go').classList.remove('show');
  $('#player').hidden = true;
  document.body.style.overflow = '';
  gardeEcran(false);
  if (curProg) renderProgram();
  renderToday();
  renderHomeStats();
  if (!$('#v-suivi').hidden) renderSuivi();
}

$('#pl-next').addEventListener('click', () => nextStep());
$('#pl-skip').addEventListener('click', () => nextStep(true));
$('#pl-pause').addEventListener('click', () => {
  if (!$('#pl-end').hidden) return;
  if (P.paused) finPause(); else { P.paused = true; P.pauseAt = Date.now(); }
  playerV.setPaused(P.paused);
  lab($('#pl-pause'), P.paused ? 'jouer' : 'pause', P.paused ? 'Reprendre' : 'Pause');
  Coach.say(P.paused ? 'Pause. Je t\'attends : reprends quand tu veux.' : "C'est reparti !", { urgent: true });
});
$('#pl-prev').addEventListener('click', () => { // revenir à l'exercice d'avant
  if (!$('#pl-end').hidden || P.i < 1) return;
  finPause(); clearInterval(P.timer);
  let i = P.i - 1;
  while (i > 0 && P.steps[i].kind !== 'work') i--;
  P.i = i > 0 && P.steps[i - 1].kind === 'rest' ? i - 1 : i;
  P.skipped = true;
  lab($('#pl-pause'), 'pause', 'Pause');
  showStep();
});
$('#pl-plus').addEventListener('click', () => { P.left += 15; tick('plus'); });
$('#pl-quit').addEventListener('click', () => {
  if (!$('#pl-end').hidden) return closePlayer();
  if (!P.paused) $('#pl-pause').click();
  $('#pl-stop').hidden = false;
  $('#st-non').focus();
});
$('#pl-stop').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  $('#pl-stop').hidden = true;
  if (b.id === 'st-non') $('#pl-pause').click();
  if (b.id === 'st-garde') { finPause(); garder(); closePlayer(); }
  if (b.id === 'st-fin') { finPause(); account(); finish(true); }
  if (b.id === 'st-jette') { S.encours = null; save(); closePlayer(); }
});
function setMusicBtn() { const b = $('#pl-music'); b.setAttribute('aria-pressed', String(S.musique)); lab(b, S.musique ? 'note' : 'muet', 'Musique'); }
$('#pl-music').addEventListener('click', () => {
  S.musique = !S.musique;
  save();
  setMusicBtn();
  if (S.musique) { unlockAudio(); Music.start(); } else Music.stop();
});
function setVoiceBtn() { const b = $('#pl-voice'); b.setAttribute('aria-pressed', String(S.voix)); lab(b, S.voix ? 'son' : 'muet', 'Voix'); }
$('#pl-voice').addEventListener('click', () => {
  S.voix = !S.voix;
  save();
  setVoiceBtn();
  if (!S.voix) { try { if (window.speechSynthesis) speechSynthesis.cancel(); } catch { /* rien */ } }
  else Coach.say('Voix activée.', { urgent: true });
});
$('#player').addEventListener('click', e => { if (e.target.id === 'pl-close') closePlayer(); });
document.addEventListener('keydown', e => {
  if ($('#player').hidden || e.target.closest('input,select,textarea')) return;
  if (!$('#pl-stop').hidden) { if (e.key === 'Escape') { e.preventDefault(); $('#st-non').click(); } return; }
  if (e.key === ' ') { e.preventDefault(); $('#pl-pause').click(); }
  if (e.key === 'Enter' && $('#pl-end').hidden && document.activeElement?.tagName !== 'BUTTON') { e.preventDefault(); nextStep(); }
  if (e.key === 'Escape') { e.preventDefault(); $('#pl-quit').click(); }
});

// ---------- ALIMENTATION ----------
let nTab = null;
function calc(n, sexe, obj) {
  const bmr = 10 * n.poids + 6.25 * n.taille - 5 * n.age + (sexe === 'fille' ? -161 : 5);
  const tdee = bmr * n.act;
  let k = tdee;
  const notes = [];
  const jeune = n.age < 18;
  if (obj === 'minceur') {
    if (jeune) { notes.push('Moins de 18 ans : pas de régime. Ton corps grandit encore : mange à ta faim, équilibré, et bouge. Si ton poids t\'inquiète, parles-en à un médecin.'); }
    else {
      k = tdee * 0.82;
      const plancher = sexe === 'fille' ? 1300 : 1600;
      if (k < plancher) { k = plancher; notes.push('On ne descend pas plus bas : manger moins que ça est mauvais pour la santé et fait perdre du muscle.'); }
    }
  } else if (obj === 'masse') k = tdee * 1.12;
  else if (obj === 'tonus' && !jeune) k = tdee * 0.95;
  k = Math.round(k / 10) * 10;
  const prot = Math.round(n.poids * (obj === 'masse' || obj === 'minceur' ? 1.8 : 1.5));
  const lip = Math.round(k * 0.28 / 9);
  const glu = Math.max(0, Math.round((k - prot * 4 - lip * 9) / 4));
  const eau = (n.poids * 0.035 + 0.5).toFixed(1).replace('.', ',');
  return { tdee: Math.round(tdee / 10) * 10, k, prot, lip, glu, eau, notes };
}
function renderNutri() {
  const n = S.nutri;
  $$('#n-sexe [data-look]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.look === S.look)));
  const r = calc(n, S.look, nTab || S.objectif);
  const tot = r.prot * 4 + r.lip * 9 + r.glu * 4 || 1;
  const o = OBJECTIFS[nTab || S.objectif];
  $('#n-result').innerHTML = `
    <h2>Ce dont tu as besoin chaque jour</h2>
    <div class="kcal">
      <div class="kbox"><small>Pour garder ton poids</small><b>${r.tdee}</b> kcal</div>
      <div class="kbox main"><small>Objectif ${o.nom.toLowerCase()}</small><b>${r.k}</b> kcal</div>
      <div class="kbox"><small>Eau</small><b>${r.eau}</b> litres</div>
    </div>
    <div class="macro" aria-hidden="true"><i style="width:${r.prot * 4 / tot * 100}%;background:var(--lime)"></i><i style="width:${r.glu * 4 / tot * 100}%;background:#dfe6ee"></i><i style="width:${r.lip * 9 / tot * 100}%;background:#5d7089"></i></div>
    <div class="mleg"><span style="--c:var(--lime)">Protéines <b>${r.prot} g</b></span><span style="--c:#dfe6ee">Glucides <b>${r.glu} g</b></span><span style="--c:#5d7089">Lipides <b>${r.lip} g</b></span></div>
    ${r.notes.map(t => `<p class="warn">${esc(t)}</p>`).join('')}
    <p class="muted" style="font-size:14px">C'est une estimation (formule de Mifflin-St Jeor). Suis ton poids 2 à 3 semaines et ajuste de 100 à 200 kcal si besoin.</p>`;
  const t = nTab || S.objectif;
  $('#n-tabs').innerHTML = Object.entries(OBJECTIFS).map(([k, ob]) => `<button role="tab" data-nt="${k}" aria-selected="${t === k}">${ob.nom}</button>`).join('');
  const N = NUTRITION[t];
  $('#n-conseils').innerHTML = `<div class="cons">
    <div class="card"><h2>${esc(N.titre)}</h2><ul>${N.regles.map(x => `<li>${esc(x)}</li>`).join('')}</ul></div>
    <div class="card"><h2>Idées de repas</h2><div class="meals">${Object.entries(N.repas).map(([m, l]) => `<div class="meal"><b>${m}</b>${l.map(x => `<p>${esc(x)}</p>`).join('')}</div>`).join('')}</div></div>
  </div>`;
}
function initNutri() {
  $('#n-act').innerHTML = ACTIVITE.map(a => `<option value="${a.v}">${a.nom}</option>`).join('');
  $('#n-obj').innerHTML = Object.entries(OBJECTIFS).map(([k, o]) => `<option value="${k}">${o.nom}</option>`).join('');
  const n = S.nutri;
  $('#n-age').value = n.age; $('#n-poids').value = n.poids; $('#n-taille').value = n.taille; $('#n-act').value = String(n.act); $('#n-obj').value = S.objectif;
  $('#calc').addEventListener('input', () => {
    const num = (id, min, max, d) => { const v = parseFloat($(id).value); return Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : d; };
    S.nutri = { age: num('#n-age', 14, 90, 25), poids: num('#n-poids', 35, 200, 70), taille: num('#n-taille', 130, 220, 175), act: +$('#n-act').value };
    nTab = $('#n-obj').value;
    save();
    renderNutri();
  });
  $('#calc').addEventListener('submit', e => e.preventDefault());
  $('#n-tabs').addEventListener('click', e => { const b = e.target.closest('[data-nt]'); if (!b) return; nTab = b.dataset.nt; $('#n-obj').value = nTab; renderNutri(); });
  $('#prot').innerHTML = ALIMENTS_PROTEINES.map(([a, g]) => `<div><span>${esc(a)}</span><b>${g} g</b></div>`).join('');
}

// ---------- SUIVI ----------
const dayKey = d => { const x = new Date(d); return `${x.getFullYear()}-${x.getMonth() + 1}-${x.getDate()}`; };
function statsData() {
  const h = S.historique;
  const jours = new Set(h.map(x => dayKey(x.date)));
  let serie = 0;
  const d = new Date();
  if (!jours.has(dayKey(d))) d.setDate(d.getDate() - 1);
  while (jours.has(dayKey(d))) { serie++; d.setDate(d.getDate() - 1); }
  const sem = {};
  for (const x of h) { const k = +lundi(x.date); (sem[k] ||= { n: 0, min: 0 }).n++; sem[k].min += x.min; }
  const l0 = lundi(new Date()), cetteSemaine = (sem[+l0] || { n: 0 }).n;
  let semaines = cetteSemaine >= S.but ? 1 : 0;
  for (const c = new Date(l0); ;) { c.setDate(c.getDate() - 7); if ((sem[+c] || { n: 0 }).n >= S.but) semaines++; else break; }
  return { sem, cetteSemaine, semaines, n: h.length, min: h.reduce((a, x) => a + x.min, 0), kcal: h.reduce((a, x) => a + x.kcal, 0), serie, jours };
}
function renderSuivi() {
  const st = statsData();
  $('#stats').innerHTML = statCards(st);
  renderSemaines(st);
  renderCharges();
  const J = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];
  $('#days').innerHTML = Array.from({ length: 14 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - 13 + i);
    const on = st.jours.has(dayKey(d));
    return `<div class="day ${on ? 'on' : ''} ${i === 13 ? 'today' : ''}" title="${d.toLocaleDateString('fr-FR')}">${J[d.getDay()]}${d.getDate()}</div>`;
  }).join('');
  $('#histo').innerHTML = S.historique.length ? S.historique.slice().reverse().slice(0, 40).map(x => `<li><span><b>${esc(x.seance)}</b><br><small>${esc(x.nom)} · ${new Date(x.date).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })}</small></span><span>${x.min} min<br><small>${x.kcal} kcal</small></span></li>`).join('') : '<li><span class="muted">Pas encore de séance. Lance-toi depuis un programme !</span></li>';
  renderChart();
}
function renderSemaines(st) {
  const l = lundi(new Date()), t = Array.from({ length: 8 }, (_, i) => { const d = new Date(l); d.setDate(d.getDate() - 7 * (7 - i)); return { d, ...(st.sem[+d] || { n: 0, min: 0 }) }; });
  const mx = Math.max(S.but, ...t.map(x => x.n));
  $('#semaines').innerHTML = `<div class="barres" style="--but:${S.but / mx}">${t.map((x, i) => `<div class="${x.n >= S.but ? 'ok' : ''}" title="${x.n} séance${x.n > 1 ? 's' : ''}, ${x.min} min"><b>${x.n || ''}</b><i style="height:${x.n / mx * 100}%"></i><small>${i === 7 ? 'Cette sem.' : x.d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'numeric' })}</small></div>`).join('')}</div><p class="muted">Le trait, c'est ton objectif : ${S.but} séance${S.but > 1 ? 's' : ''} par semaine.</p>`;
}
function renderCharges() {
  const l = Object.entries(S.charges).filter(([id, c]) => EX[id] && c.length).sort((x, y) => y[1][y[1].length - 1].d.localeCompare(x[1][x[1].length - 1].d));
  $('#charges').innerHTML = l.length ? l.map(([id, c]) => {
    const k = c.slice(-12).map(x => x.kg), lo = Math.min(...k), hi = Math.max(...k), der = c[c.length - 1], up = der.kg - c[0].kg;
    const pts = k.map((v, i) => `${(k.length > 1 ? i / (k.length - 1) : 1) * 76 + 2},${hi > lo ? 22 - (v - lo) / (hi - lo) * 18 : 13}`);
    return `<li><button data-ex="${id}">${esc(EX[id].nom)}</button><svg viewBox="0 0 80 26" aria-hidden="true"><polyline points="${pts.join(' ')}"/><circle cx="${pts[pts.length - 1].split(',')[0]}" cy="${pts[pts.length - 1].split(',')[1]}" r="2.500"/></svg><span><b>${kgTxt(der.kg)} kg</b><small>record ${kgTxt(recKg(id))}${up > 0 ? `, +${kgTxt(up)} depuis le début` : ''}</small></span></li>`;
  }).join('') : '<li class="vide">Pendant une séance avec barre ou haltères, note ton poids : ta progression s\'affiche ici.</li>';
}
// Copie de sauvegarde : pour passer du téléphone au PC sans rien perdre
$('#sv-out').addEventListener('click', () => {
  const u = URL.createObjectURL(new Blob([JSON.stringify({ appli: 'jack-sport', date: new Date().toISOString(), donnees: S })], { type: 'application/json' }));
  const l = document.createElement('a'); l.href = u; l.download = `jack-sport-${new Date().toISOString().slice(0, 10)}.json`; l.click(); setTimeout(() => URL.revokeObjectURL(u), 2000);
});
$('#sv-in').addEventListener('change', async e => {
  const f = e.target.files[0]; e.target.value = '';
  if (!f) return;
  try {
    const d = JSON.parse(await f.text());
    if (d.appli !== 'jack-sport' || !d.donnees || !Array.isArray(d.donnees.historique)) throw 0;
    if (!confirm(`Remplacer ce qu'il y a ici par cette copie (${d.donnees.historique.length} séances) ?`)) return;
    S = fusion(d.donnees); save(); location.reload();
  } catch { alert('Ce fichier n\'est pas une copie de JACK SPORT.'); }
});
function renderChart() {
  const pts = S.poids.slice(-20);
  if (pts.length < 2) { $('#poids-chart').innerHTML = `<p class="muted">${pts.length ? `Dernier poids : ${pts[0].kg} kg. ` : ''}Note ton poids une fois par semaine, à la même heure, pour voir ta courbe.</p>`; return; }
  const W = 520, H = 200, pad = 30;
  const ks = pts.map(p => p.kg);
  const lo = Math.min(...ks) - 1, hi = Math.max(...ks) + 1;
  const x = i => pad + i * (W - pad * 2) / (pts.length - 1);
  const y = v => H - pad - (v - lo) / (hi - lo) * (H - pad * 2);
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.kg).toFixed(1)}`).join(' ');
  $('#poids-chart').innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Courbe de poids, de ${ks[0]} à ${ks[ks.length - 1]} kilos">
    <line x1="${pad}" x2="${W - pad}" y1="${H - pad}" y2="${H - pad}" stroke="#1d3350"/>
    <text x="${pad}" y="16" fill="#9aa8bb" font-size="12">${hi.toFixed(1)} kg</text><text x="${pad}" y="${H - 8}" fill="#9aa8bb" font-size="12">${lo.toFixed(1)} kg</text>
    <path d="${d}" fill="none" stroke="#7cff00" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    ${pts.map((p, i) => `<circle cx="${x(i)}" cy="${y(p.kg)}" r="4" fill="#040912" stroke="#7cff00" stroke-width="2"><title>${new Date(p.date).toLocaleDateString('fr-FR')} : ${p.kg} kg</title></circle>`).join('')}
    <text x="${x(pts.length - 1)}" y="${y(ks[ks.length - 1]) - 10}" fill="#fff" font-size="13" font-weight="700" text-anchor="end">${ks[ks.length - 1]} kg</text>
  </svg>`;
}
$('#poids-form').addEventListener('submit', e => {
  e.preventDefault();
  const kg = parseFloat($('#poids-in').value);
  if (!(kg >= 30 && kg <= 250)) return;
  S.poids.push({ date: new Date().toISOString(), kg: Math.round(kg * 10) / 10 });
  S.nutri.poids = kg;
  save();
  $('#poids-in').value = '';
  renderChart();
});

// ---------- démarrage ----------
function boot() {
  $$('[data-look]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.look === S.look)));
  // déjà des séances : la prochaine passe avant la présentation
  if (S.historique.length || S.encours) $('#v-accueil').prepend($('#today'));
  renderHome();
  renderToday();
  renderFilters();
  renderExercices();
  renderProgrammes();
  initNutri();
  renderNutri();
  try {
    heroV = new Viewer($('#hero-canvas'), { look: S.look, spin: true });
    heroV.cadre = [0.9, 0.74];
    heroCycle(true);
    heroV.start();
  } catch (err) {
    console.error(err);
    $('.hero-3d').insertAdjacentHTML('beforeend', '<p class="warn" style="position:absolute;inset:auto 16px 60px">La 3D ne marche pas sur ce navigateur. Essaie avec Edge ou Chrome à jour.</p>');
  }
  const h = location.hash.slice(1);
  if (h.startsWith('programme/')) openProgram(h.split('/')[1], false);
  else go(h || 'accueil', false);
  window.addEventListener('jacksport-wake', () => [heroV, detailV, playerV].forEach(v => v && v.start()));
}
boot();
