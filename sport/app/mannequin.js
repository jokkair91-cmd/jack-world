// JACK SPORT : le coach en dessin animé (3D façon cartoon) qui montre chaque exercice (Three.js).
// Le corps est un squelette d'articulations ; chaque exercice donne quelques poses (en degrés)
// que l'on enchaîne en douceur. Le mannequin est posé au sol tout seul (ou pendu à la barre).
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.min.js';

const D = Math.PI / 180;

const LOOKS = {
  garcon: { skin: 0xc68a66, top: 0x13254a, bottom: 0x0e1a33, shin: 'skin', sleeve: true, shoe: 0xf2f2f4, sole: 0x7cff00, hair: 0x231610,
    sh: 0.205, hip: 0.098, torso: 0.56, waist: 0.135, chestW: 0.215, chestD: 0.125, ua: 0.295, fa: 0.27, th: 0.45, sn: 0.44, armR: 0.052, legR: 0.078 },
  fille: { skin: 0xe2ae8c, top: 0x13254a, bottom: 0x0e1a33, shin: 'bottom', sleeve: false, shoe: 0xf7f7f9, sole: 0x7cff00, hair: 0x4a2412,
    sh: 0.175, hip: 0.108, torso: 0.52, waist: 0.112, chestW: 0.18, chestD: 0.115, ua: 0.28, fa: 0.25, th: 0.44, sn: 0.42, armR: 0.044, legR: 0.08, ponytail: true },
};

const DEF = { sh: 0, shA: 7, el: -8, hip: 0, hipA: 3, knee: 2 };
const SIDES = ['sh', 'shA', 'el', 'hip', 'hipA', 'knee', 'ank'];

/** Transforme une pose abrégée en pose complète (côtés gauche/droite, pied à plat par défaut). */
export function expand(p) {
  const o = { rx: p.rx || 0, ry: p.ry || 0, rz: p.rz || 0, lift: p.lift || 0, spine: p.spine || 0, spineY: p.spineY || 0, spineZ: p.spineZ || 0, head: p.head || 0 };
  for (const k of SIDES) {
    const K = k[0].toUpperCase() + k.slice(1);
    for (const s of ['l', 'r']) {
      const v = p[s + K] ?? p[k] ?? DEF[k];
      o[s + K] = v;
    }
  }
  for (const s of ['l', 'r']) if (o[s + 'Ank'] === undefined) o[s + 'Ank'] = -(o[s + 'Hip'] + o[s + 'Knee']);
  return o;
}

function lerpPose(a, b, t) {
  const o = {};
  for (const k in a) o[k] = a[k] + (b[k] - a[k]) * t;
  return o;
}

/** Pose à l'instant « phase » (0 → 1) d'un cycle de l'exercice. */
export function sample(anim, phase, frames) {
  const n = frames.length;
  phase = ((phase % 1) + 1) % 1; // jamais négatif (sinon pose vide et le coach disparaît)
  if (!Number.isFinite(phase)) phase = 0;
  if (n === 1) {
    const p = { ...frames[0] };
    p.spine += Math.sin(phase * Math.PI * 2) * 1.2; // respiration
    return p;
  }
  // tempo réaliste : certaines phases durent plus longtemps (on descend lentement, on remonte plus vite)
  let i, f;
  const w = anim.tempo;
  if (w && w.length === n) {
    const tot = w.reduce((a, x) => a + x, 0);
    let at = phase * tot;
    i = 0;
    while (i < n - 1 && at >= w[i]) { at -= w[i]; i++; }
    f = Math.min(1, at / w[i]);
  } else {
    const seg = phase * n;
    i = Math.floor(seg) % n;
    f = seg - Math.floor(seg);
  }
  const hold = anim.hold ?? 0.12;
  let e = Math.min(1, Math.max(0, (f - hold) / (1 - 2 * hold)));
  e = e < 0.5 ? 4 * e * e * e : 1 - Math.pow(-2 * e + 2, 3) / 2; // départ et arrivée en douceur, comme un vrai geste
  return lerpPose(frames[i], frames[(i + 1) % n], e);
}

// ---------- rendu dessin animé : couleurs en aplats, 3 tons d'ombre, contour noir ----------
const TONES = (() => {
  const v = [125, 200, 255];
  const data = new Uint8Array(v.length * 4);
  v.forEach((x, i) => data.set([x, x, x, 255], i * 4));
  const t = new THREE.DataTexture(data, v.length, 1, THREE.RGBAFormat);
  t.minFilter = t.magFilter = THREE.NearestFilter;
  t.generateMipmaps = false;
  t.needsUpdate = true;
  return t;
})();
const INK = new THREE.MeshBasicMaterial({ color: 0x050a12, side: THREE.BackSide });

function material(color, extra = {}) {
  const { emissive, emissiveIntensity } = extra;
  const m = new THREE.MeshToonMaterial({ color, gradientMap: TONES });
  if (emissive !== undefined) { m.emissive.setHex(emissive); m.emissiveIntensity = emissiveIntensity ?? 1; }
  return m;
}

/** Contour noir façon dessin animé (coque inversée un peu plus grosse). */
function outline(mesh, t = 0.0075) {
  const g = mesh.geometry;
  if (!g.boundingBox) g.computeBoundingBox();
  const s = new THREE.Vector3();
  g.boundingBox.getSize(s);
  const o = new THREE.Mesh(g, INK);
  o.scale.set(1 + 2 * t / (s.x * mesh.scale.x || 1), 1 + 2 * t / (s.y * mesh.scale.y || 1), 1 + 2 * t / (s.z * mesh.scale.z || 1));
  o.userData.ink = true;
  mesh.add(o);
  return mesh;
}

function limb(len, r, mat) {
  const m = new THREE.Mesh(new THREE.CapsuleGeometry(r, Math.max(0.001, len - r * 0.6), 6, 16), mat);
  m.position.y = -len / 2;
  m.castShadow = true;
  return outline(m);
}

function ellipsoid(sx, sy, sz, mat, ink = true) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(1, 28, 18), mat);
  m.scale.set(sx, sy, sz);
  m.castShadow = true;
  return ink ? outline(m) : m;
}

function piece(geo, mat, ink = true) {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = true;
  return ink ? outline(m, 0.005) : m;
}

const SKIN = { garcon: 0x8a5232, fille: 0x9a5e3a };

const FORMES = {}; let serie = null, rang = 0;
const garde = f => (...a) => { if (!serie) return f(...a); const k = rang++; return serie[k] ||= f(...a); };
// ---------- sculpture : chaque morceau du corps est une suite de tranches, lissées entre elles ----------
// Une tranche : [hauteur, demi-largeur, épaisseur devant, épaisseur derrière, décalage z, carrure (2 = rond, 3 = plus carré)]
function tranches(cles, n) {
  const out = [], K = cles.map(c => [c[0], c[1], c[2], c[3] ?? c[2], c[4] ?? 0, c[5] ?? 2]);
  for (let i = 0; i <= n; i++) {
    const u = i / n * (K.length - 1), k = Math.min(K.length - 2, Math.floor(u)), t = u - k;
    const p = [K[Math.max(0, k - 1)], K[k], K[k + 1], K[Math.min(K.length - 1, k + 2)]];
    out.push(p[0].map((_, j) => 0.5 * (2 * p[1][j] + (p[2][j] - p[0][j]) * t + (2 * p[0][j] - 5 * p[1][j] + 4 * p[2][j] - p[3][j]) * t * t + (3 * p[1][j] - p[0][j] - 3 * p[2][j] + p[3][j]) * t * t * t)));
  }
  return out;
}
/** Surface complète ; `bosse(angle, v)` ajoute du relief (pectoraux, mollets...). Angle 0 = devant, 90 = côté +x. */
function sculpte_(cles, { n = 18, seg = 28, bouts = [true, true], bosse = null } = {}) {
  let R = tranches(cles, n);
  const rond = (r, sens) => [0.35, 0.68, 0.9, 1].map(a => { const k = Math.sqrt(1 - a * a), h = Math.min(r[1], r[2], r[3]) * 0.75; return [r[0] + sens * h * a, r[1] * k, r[2] * k, r[3] * k, r[4], r[5]]; });
  const sens = Math.sign(R[n][0] - R[0][0]) || 1;
  const av = bouts[0] ? rond(R[0], -sens).reverse() : [], ap = bouts[1] ? rond(R[n], sens) : [];
  const v0 = av.length; R = [...av, ...R, ...ap];
  const pos = [], uv = [];
  R.forEach((r, i) => {
    const v = Math.max(0, Math.min(1, (i - v0) / n));
    for (let j = 0; j <= seg; j++) {
      const a = j / seg * Math.PI * 2, s = Math.sin(a), c = Math.cos(a), e = 2 / r[5];
      const b = bosse ? bosse(a > Math.PI ? a - 2 * Math.PI : a, v) : 0;
      pos.push(Math.sign(s) * Math.abs(s) ** e * r[1] + s * b, r[0], r[4] + Math.sign(c) * Math.abs(c) ** e * (c > 0 ? r[2] : r[3]) + c * b);
      uv.push(j / seg, v);
    }
  });
  const m = R.length, idx = [];
  for (let i = 0; i < m - 1; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b = a + seg + 1; sens > 0 ? idx.push(a, a + 1, b, a + 1, b + 1, b) : idx.push(a, b, a + 1, a + 1, b, b + 1); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  const N = g.attributes.normal; // couture invisible à l'arrière
  for (let i = 0; i < m; i++) { const a = i * (seg + 1), b = a + seg, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l); }
  g.userData = { m, seg, v0, n };
  return g;
}
/** Un morceau de cette surface (ex. : seulement le devant du bras, pour allumer le biceps). */
function morceau_(g, { a0 = 0, a1 = 360, v0 = -1, v1 = 2, gonfle = 0 }) {
  const { m, seg, v0: d, n } = g.userData, idx = [], P = g.attributes.position, N = g.attributes.normal, src = g.index.array, pos = new Float32Array(P.count * 3), uv = new Float32Array(P.count * 2);
  for (let i = 0; i < P.count; i++) {
    pos.set([P.getX(i) + N.getX(i) * gonfle, P.getY(i) + N.getY(i) * gonfle, P.getZ(i) + N.getZ(i) * gonfle], i * 3);
    const j = i % (seg + 1), v = (Math.floor(i / (seg + 1)) - d) / n; let a = j / seg * 360; if (a0 < 0 && a > 180) a -= 360;
    uv.set([(a - a0) / (a1 - a0), (v - v0) / (v1 - v0)], i * 2);
  }
  for (let i = 0; i < m - 1; i++) for (let j = 0; j < seg; j++) {
    let a = (j + 0.5) / seg * 360; if (a0 < 0 && a > 180) a -= 360;
    const v = (i + 0.5 - d) / n;
    if (a >= a0 && a < a1 && v >= v0 && v < v1) { const k = (i * seg + j) * 6; for (let q = 0; q < 6; q++) idx.push(src[k + q]); }
  }
  const o = new THREE.BufferGeometry();
  o.setAttribute('position', new THREE.BufferAttribute(pos, 3)); o.setAttribute('normal', N); o.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); o.setIndex(idx);
  return o;
}
function fusionne(l) {
  const pos = [], nor = [], idx = [];
  for (const g of l) { const o = pos.length / 3, i = g.index ? g.index.array : null; pos.push(...g.attributes.position.array); nor.push(...g.attributes.normal.array); if (i) for (const k of i) idx.push(k + o); else for (let k = 0; k < g.attributes.position.count; k++) idx.push(k + o); }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx);
  return g;
}
/** Trait noir d'épaisseur régulière, comme au feutre. */
function trait(g, t = 0.0055) {
  const P = g.attributes.position, N = g.attributes.normal, pos = new Float32Array(P.count * 3);
  for (let i = 0; i < P.count; i++) pos.set([P.getX(i) + N.getX(i) * t, P.getY(i) + N.getY(i) * t, P.getZ(i) + N.getZ(i) * t], i * 3);
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.BufferAttribute(pos, 3)); o.setIndex(g.index);
  const m = new THREE.Mesh(o, INK); m.userData.ink = true; return m;
}
const boule = (x, y, z, rx, ry = rx, rz = rx, s = 12) => { const g = new THREE.SphereGeometry(1, s, Math.round(s * 0.7)); g.scale(rx, ry, rz); g.translate(x, y, z); return g; };
const lisse = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** Une main : paume vers l'arrière (-z), doigts vers le bas. pli = 0 ouverte, 1 fermée. */
function mainGeo_(s, pli, e) {
  const l = [sculpte([[0.012, 0.024, 0.021], [-0.02, 0.031, 0.019, 0.02, 0, 2.4], [-0.052, 0.039, 0.016, 0.019, 0, 2.8], [-0.082, 0.037, 0.014, 0.015, 0, 3]], { n: 8, seg: 16 })];
  const doigt = (x, y, z, L, r, plis, tourne) => {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.set(0, 0, 0); if (tourne) g.rotation.set(tourne[0], tourne[1], tourne[2]);
    let p = g; const os = [];
    L.forEach((len, i) => { const q = new THREE.Group(); q.position.y = i ? -L[i - 1] : 0; q.rotation.x = plis[i]; p.add(q); p = q; const c = new THREE.CapsuleGeometry(r * (1 - i * 0.07), len, 4, 9); c.translate(0, -len / 2, 0); os.push([q, c]); });
    g.updateMatrixWorld(true);
    os.forEach(([q, c]) => l.push(c.applyMatrix4(q.matrixWorld)));
  };
  const c = 0.05 + pli * 1.36;
  [[-0.0285, 0.03], [-0.0095, 0.034], [0.0095, 0.032], [0.028, 0.026]].forEach(([x, len], i) => { const X = s * -x * -1; doigt(s * x, -0.084 + (i === 0 || i === 3 ? 0.006 : 0), 0.001, [len, len * 0.7, len * 0.5], 0.0098 - (i === 3 ? 0.0012 : 0), [c, c * 1.05, c * 0.6], [0, 0, (1 - pli) * X * 1.4]); });
  // le pouce, du côté du corps
  doigt(-s * 0.03, -0.026, -0.006 * pli - 0.002, [0.034, 0.024], 0.0115, [pli * 0.75, 0.04 + pli * 0.86], [pli * 0.6, 0, -s * (0.75 - pli * 0.5)]);
  const g = fusionne(l); g.scale(e, e, e); return g;
}

let logoTex = null;
function logoMaillot() {
  return logoTex ||= canvasTex(512, 256, (x, w, h) => {
    x.clearRect(0, 0, w, h); x.textAlign = 'center'; x.fillStyle = '#fff';
    x.font = 'italic 900 150px "Segoe UI",Inter,Arial,sans-serif'; x.fillText('JACK', w / 2, 140);
    x.fillStyle = '#7cff00'; x.font = '800 62px "Segoe UI",Inter,Arial,sans-serif'; try { x.letterSpacing = '26px'; } catch { /* ancien navigateur */ } x.fillText('SPORT', w / 2 + 12, 218);
  });
}

const sculpte = garde(sculpte_), morceau = garde(morceau_);
const mainGeo = (...a) => { if (!serie) return mainGeo_(...a); const k = rang++, s = serie, q = rang; if (!s[k]) { serie = null; s[k] = mainGeo_(...a); serie = s; rang = q; } return s[k]; };
function buildBody(lookName) {
  serie = FORMES[lookName] ||= []; rang = 0;
  const L = LOOKS[lookName] || LOOKS.garcon, F = lookName === 'fille', T = L.torso, R = L.armR * (F ? 0.96 : 1.08), G = L.legR * (F ? 1 : 1.07);
  const M = {
    skin: material(SKIN[lookName] || L.skin), top: material(0x1b3a78), bottom: material(0x12203c), shoe: material(L.shoe),
    sole: material(L.sole), hair: material(0x17100d), white: material(0xffffff), dark: material(0x12141a),
    green: material(0x7cff00, { emissive: 0x7cff00, emissiveIntensity: 0.45 }), lip: material(F ? 0x7a3028 : 0x5a2a1c), iris: material(0x2a1608), bouche: material(0x3d1210),
  };
  const zones = { cuisses: [], fessiers: [], abdos: [], pectoraux: [], dos: [], epaules: [], biceps: [], triceps: [], avantbras: [], mollets: [] };
  const meshes = [], J = {};
  // ajoute un morceau : `zs` = muscles qu'il représente, il aura sa propre matière pour pouvoir s'allumer
  const pose = (parent, geo, mat, zs = null, encre = 0.0055) => {
    const m = new THREE.Mesh(geo, zs ? mat.clone() : mat);
    m.castShadow = true;
    if (zs) { meshes.push(m); zs.forEach(z => zones[z].push(m)); }
    parent.add(m);
    if (encre) parent.add(trait(geo, encre));
    return m;
  };
  // une forme coupée en plusieurs muscles, avec un seul contour
  const decoupe = (parent, geo, mat, parts, encre = 0.0055) => { parent.add(trait(geo, encre)); return parts.map(([zs, d]) => pose(parent, morceau(geo, d), mat, zs, 0)); };

  const root = new THREE.Group();
  root.rotation.order = 'YXZ';

  // bassin et fessiers
  const H = L.hip + 0.07, fesse = F ? 0.026 : 0.016;
  const bassin = sculpte([[0.1, L.waist * 0.98, L.waist * 0.74, L.waist * 0.72], [0.05, H * 0.93, 0.098, 0.1], [-0.01, H, 0.1, 0.112], [-0.07, H * 0.97, 0.094, 0.112], [-0.105, H * 0.8, 0.074, 0.088]], { n: 14, bosse: (a, v) => fesse * Math.max(0, -Math.cos(a)) * Math.abs(Math.sin(a * 1.0)) ** 0.7 * lisse(0.2, 0.6, v) * 1.6 });
  const [pelvis] = decoupe(root, bassin, M.bottom, [[['fessiers'], {}]]);

  // buste
  const spine = new THREE.Group();
  spine.position.y = 0.05;
  root.add(spine);
  const W = L.waist, C = L.chestW, P = L.chestD;
  const tors = sculpte([
    [-0.02, W * 1.12, W * 0.84, W * 0.8, 0, 2.2], [0.06, W * 1.02, W * 0.8, W * 0.74, 0, 2.2], [0.14, W * 1.03, W * 0.8, W * 0.76, 0, 2.2],
    [T * 0.46, C * 0.84, P * 0.88, P * 0.86, 0, 2.3], [T * 0.64, C * 0.97, P * 1.0, P * 0.98, 0, 2.4], [T * 0.78, C * 1.0, P * 0.96, P * 0.98, -0.004, 2.5],
    [T * 0.88, C * 0.98, P * 0.78, P * 0.86, -0.008, 2.3], [T * 0.945, C * 0.74, P * 0.6, P * 0.7, -0.012, 2.1], [T * 0.985, C * 0.42, P * 0.52, P * 0.6, -0.012, 2], [T * 1.015, 0.062, 0.056, 0.062, -0.012, 2],
  ], { n: 30, seg: 36, bouts: [true, false], bosse: (a, v) => {
    const av = Math.cos(a), d = Math.abs(a) / Math.PI * 180, haut = lisse(0.4, 0.56, v) * (1 - lisse(0.7, 0.86, v));
    if (av > 0) return F ? 0.03 * Math.exp(-(((d - 32) / 17) ** 2)) * Math.exp(-(((v - 0.55) / 0.13) ** 2)) : 0.017 * Math.exp(-(((d - 30) / 20) ** 2)) * haut; // poitrine
    return 0.012 * Math.exp(-(((d - 130) / 22) ** 2)) * haut - 0.008 * Math.exp(-(((d - 180) / 9) ** 2)) * lisse(0.1, 0.3, v); // grand dorsal et creux du dos
  } });
  const chest = new THREE.Group(), VC = 0.4;
  spine.add(trait(tors), chest);
  const abdo = pose(spine, morceau(tors, { v1: VC, a0: -90, a1: 90 }), M.top, ['abdos'], 0);
  pose(spine, morceau(tors, { v1: VC, a0: 90, a1: 270 }), M.top, ['dos'], 0);
  pose(chest, morceau(tors, { v0: VC, a0: -90, a1: 90 }), M.top, ['pectoraux'], 0);
  const haut = pose(chest, morceau(tors, { v0: VC, a0: 90, a1: 270 }), M.top, ['dos'], 0);
  const motif = o => { const m = new THREE.Mesh(morceau(tors, o), new THREE.MeshBasicMaterial({ map: logoMaillot(), transparent: true, depthWrite: false })); chest.add(m); };
  motif({ a0: -40, a1: 40, v0: 0.5, v1: F ? 0.7 : 0.72, gonfle: 0.0018 }); motif({ a0: 130, a1: 230, v0: 0.5, v1: 0.74, gonfle: 0.0018 });
  // bandes vertes sur les côtés du maillot, col
  for (const [a0, a1] of [[84, 96], [264, 276]]) spine.add(new THREE.Mesh(morceau(tors, { a0, a1, v0: 0, v1: 0.6, gonfle: 0.0012 }), M.green));
  const col = new THREE.TorusGeometry(0.063, 0.0075, 8, 30); col.scale(1, 0.96, 1); col.rotateX(Math.PI / 2 + 0.1); col.translate(0, T * 1.012, -0.013);
  pose(spine, col, M.green, null, 0.003);
  pose(spine, sculpte([[T * 0.94, 0.068, 0.056, 0.064, -0.012], [T + 0.005, 0.05, 0.046, 0.052, -0.008], [T + 0.05, 0.047, 0.044, 0.05, -0.002], [T + 0.09, 0.05, 0.046, 0.054, 0.002]], { n: 8, seg: 20, bouts: [false, false] }), M.skin, null, 0.004);

  // ---------- tête ----------
  const head = new THREE.Group();
  head.position.y = T + 0.05;
  spine.add(head);
  const face = new THREE.Group();
  face.scale.setScalar(F ? 1.14 : 1.15);
  head.add(face);
  const joue = F ? 0.93 : 1;
  const crane3 = pose(face, sculpte([
    [0.008, 0.03 * joue, 0.036, 0.03, 0.044, 2.3], [0.024, 0.052 * joue, 0.058, 0.046, 0.031, 2.4], [0.05, 0.069 * joue, 0.082, 0.064, 0.012, 2.3], [0.085, 0.08 * joue, 0.092, 0.086, 0.002, 2.2],
    [0.125, 0.0845, 0.093, 0.1, -0.004, 2.1], [0.165, 0.083, 0.09, 0.102, -0.008, 2.1], [0.2, 0.071, 0.072, 0.088, -0.01, 2], [0.224, 0.044, 0.042, 0.056, -0.012, 2],
  ], { n: 22, seg: 32, bosse: (a, v) => (Math.cos(a) > 0 ? -0.0055 * Math.exp(-(((Math.abs(a) - 0.42) / 0.2) ** 2)) * Math.exp(-(((v - 0.6) / 0.09) ** 2)) : 0) }), M.skin, []);
  const eyes = [];
  for (const s of [1, -1]) {
    pose(face, fusionne([boule(s * 0.086, 0.112, -0.004, 0.011, 0.024, 0.015, 12)]), M.skin, null, 0.003);
    const oeil = (geo, mat, x, y, z, sx, sy, sz) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.scale.set(sx, sy, sz); face.add(m); eyes.push(m); return m; };
    const S = new THREE.SphereGeometry(1, 18, 12), ey = 0.121;
    oeil(S, M.dark, s * 0.0335, ey + 0.0012, 0.0815, 0.0196, F ? 0.0146 : 0.0126, 0.006).rotation.z = s * 0.06; // le trait autour de l'œil
    oeil(S, M.white, s * 0.0335, ey, 0.083, 0.0176, F ? 0.0126 : 0.0106, 0.006).rotation.z = s * 0.06;
    oeil(S, M.iris, s * 0.0325, ey, 0.0868, 0.0086, 0.0096, 0.003);
    oeil(S, M.white, s * 0.0325 + 0.0026, ey + 0.003, 0.0895, 0.0021, 0.0021, 0.001);
    const sourcil = new THREE.CapsuleGeometry(F ? 0.0028 : 0.0044, 0.022, 4, 8); sourcil.scale(1, 1, 0.8); sourcil.rotateZ(Math.PI / 2 + s * (F ? -0.05 : 0.03)); sourcil.rotateY(s * 0.42); sourcil.translate(s * 0.035, F ? 0.1435 : 0.1405, 0.0815);
    pose(face, sourcil, M.hair, null, 0);
    if (F) { const cil = new THREE.CapsuleGeometry(0.0017, 0.009, 3, 6); cil.rotateZ(-s * 1.0); cil.translate(s * 0.051, 0.1275, 0.077); pose(face, cil, M.hair, null, 0); }
  }
  // nez, bouche
  pose(face, fusionne([boule(0, 0.0945, 0.0955, 0.0108, 0.0092, 0.0115), boule(0.0085, 0.0915, 0.0885, 0.0065, 0.0058, 0.007), boule(-0.0085, 0.0915, 0.0885, 0.0065, 0.0058, 0.007), boule(0, 0.109, 0.089, 0.0055, 0.016, 0.0065)]), M.skin, null, 0.0018);
  const levre = (y, h, k) => { const g = new THREE.TorusGeometry(0.03, h, 8, 22, 1.7); g.rotateZ(-Math.PI / 2 - 0.85); { const q = g.attributes.position; for (let i = 0; i < q.count; i++) q.setZ(i, q.getZ(i) * 0.8 + 0.0235 - q.getX(i) ** 2 * 9); } g.scale(F ? 0.95 : 1.05, 0.78 * k, 1); g.translate(0, y, 0.0735); return g; };
  pose(face, levre(0.0915, F ? 0.0044 : 0.0034, 1), M.lip, null, 0);
  pose(face, levre(0.0885, F ? 0.0048 : 0.0038, 1.2), M.lip, null, 0);
  const mouth = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10), M.bouche);
  mouth.position.set(0, 0.0665, 0.0945); mouth.scale.set(0.0145, 0.01, 0.005); mouth.visible = false;
  face.add(mouth);

  // ---------- cheveux ----------
  let pony = null, graine = F ? 7 : 3;
  const alea = () => { graine = (graine * 16807) % 2147483647; return graine / 2147483647; };
  const crane = (haut, k) => sculpte([[haut, 0.0865 * k, 0.06, 0.1, -0.012, 2.1], [0.155, 0.0885 * k, 0.082, 0.107, -0.01, 2.1], [0.192, 0.079 * k, 0.081, 0.097, -0.011, 2], F ? [0.236, 0.046 * k, 0.05, 0.062, -0.013, 2] : [0.222, 0.04 * k, 0.042, 0.056, -0.013, 2]], { n: 14, seg: 28 });
  if (F) {
    pose(face, crane(0.128, 1.01), M.hair, null, 0.005);
    pose(face, fusionne([boule(0, 0.176, 0.057, 0.066, 0.026, 0.026, 18)]), M.hair, null, 0.004); // naissance des cheveux
    pony = new THREE.Group();
    pony.position.set(0, 0.215, -0.06);
    face.add(pony);
    const ch = new THREE.TorusGeometry(0.03, 0.01, 8, 18); ch.rotateX(Math.PI / 2 - 0.5); pose(pony, ch, M.green, null, 0.004);
    const puff = [];
    for (let i = 0; i < 44; i++) { const a = i * 2.4, y = 1 - i / 43 * 1.7, r = Math.sqrt(Math.max(0, 1 - y * y)), q = 0.021 + alea() * 0.009; puff.push(boule(Math.cos(a) * r * 0.056, 0.066 + y * 0.05, -0.028 + Math.sin(a) * r * 0.056, q, q, q, 9)); }
    puff.push(boule(0, 0.064, -0.028, 0.056, 0.05, 0.056, 14));
    pose(pony, fusionne(puff), M.hair, null, 0.005);
    for (const s of [1, -1]) { const hoop = new THREE.TorusGeometry(0.013, 0.0026, 6, 18); hoop.rotateY(Math.PI / 2); hoop.translate(s * 0.09, 0.075, -0.002); pose(face, hoop, material(0xffc83d), null, 0.0015); }
  } else {
    // dégradé court sur les côtés, boucles serrées sur le dessus
    pose(face, crane(0.13, 1), material(0x35231b), null, 0.003);
    const bcl = [];
    for (let i = 0; i < 74; i++) {
      const a = i * 2.39996, t = Math.sqrt((i + 0.5) / 74), x = Math.cos(a) * t * 0.076, z = -0.012 + Math.sin(a) * t * 0.095, y = 0.229 - t * t * 0.05 + alea() * 0.012, q = 0.0155 + alea() * 0.007;
      bcl.push(boule(x, y, z, q, q, q, 9));
    }
    bcl.push(boule(0, 0.196, -0.012, 0.081, 0.056, 0.097, 20));
    pose(face, fusionne(bcl), M.hair, null, 0.005);
  }
  // casque audio
  const arc = new THREE.TorusGeometry(0.117, 0.0085, 8, 30, Math.PI); arc.scale(0.95, F ? 1.13 : 1.2, 1.5); arc.translate(0, 0.112, -0.012); pose(face, arc, M.dark, null, 0.004);
  for (const s of [1, -1]) {
    const cup = new THREE.CylinderGeometry(0.031, 0.034, 0.024, 22); cup.rotateZ(-s * Math.PI / 2); cup.translate(s * 0.104, 0.11, -0.006); pose(face, cup, M.dark, null, 0.004);
    const ring = new THREE.TorusGeometry(0.02, 0.004, 6, 22); ring.rotateY(Math.PI / 2); ring.translate(s * 0.117, 0.11, -0.006); pose(face, ring, M.green, null, 0);
  }

  // ---------- bras et jambes ----------
  const hands = [], mains = [], pieds = { l: [], r: [] }, genoux = { l: [], r: [] }, avantbras = [];
  for (const side of ['l', 'r']) {
    const s = side === 'l' ? 1 : -1;
    const sh = new THREE.Group();
    sh.position.set(s * L.sh, T - 0.07, 0);
    spine.add(sh);
    const a = L.ua;
    const brasG = sculpte([[0, R * 1.02, R * 1.05, R * 1.08], [-a * 0.25, R * 0.98, R * 1.06, R * 1.12], [-a * 0.48, R * 0.98, R * 1.2, R * 1.1], [-a * 0.72, R * 0.88, R * 1.0, R * 0.94], [-a, R * 0.8, R * 0.8, R * 0.8]], { n: 16, seg: 24 });
    decoupe(sh, brasG, M.skin, [[['biceps'], { a0: -90, a1: 90 }], [['triceps'], { a0: 90, a1: 270 }]]);
    // épaule et manche
    const m1 = F ? 0.075 : 0.15;
    const manche = sculpte([[R * 0.5, R * 0.86, R * 0.98], [R * 0.1, R * 1.16, R * 1.24], [-R * 0.7, R * 1.34, R * 1.36], [-m1, R * (F ? 1.16 : 1.36), R * (F ? 1.22 : 1.42)]], { n: 14, seg: 24, bouts: [true, false] });
    const [ep] = decoupe(sh, manche, M.top, [[['epaules'], {}]]);
    ep.material.side = THREE.DoubleSide;
    sh.add(new THREE.Mesh(morceau(manche, { v0: 0.86, gonfle: 0.0014 }), M.green));
    const el = new THREE.Group();
    el.position.y = -L.ua;
    sh.add(el);
    const f = L.fa;
    avantbras.push(...decoupe(el, sculpte([[0, R * 0.8, R * 0.8, R * 0.82], [-f * 0.2, R * 0.98, R * 0.92, R * 0.9], [-f * 0.42, R * 0.9, R * 0.84, R * 0.84], [-f * 0.75, R * 0.65, R * 0.58, R * 0.6], [-f, R * 0.58, R * 0.46, R * 0.46]], { n: 14, seg: 22 }), M.skin, [[['avantbras'], {}]]));
    if (side === 'l') {
      const mo = new THREE.CylinderGeometry(R * 0.68, R * 0.66, 0.02, 20); mo.scale(1, 1, 0.84); mo.translate(0, -f + 0.03, 0); pose(el, mo, M.dark, null, 0.004);
      const ec = new THREE.BoxGeometry(0.026, 0.026, 0.008); ec.translate(0, -f + 0.03, R * 0.6); pose(el, ec, M.green, null, 0.004);
    }
    const hand = new THREE.Group();
    hand.position.y = -L.fa;
    el.add(hand);
    const e = F ? 0.86 : 1;
    const ouverte = new THREE.Group(), poing = new THREE.Group();
    const pa = pose(ouverte, mainGeo(s, 0, e), M.skin, [], 0.004), pb = pose(poing, mainGeo(s, 1, e), M.skin, [], 0.004);
    poing.visible = false;
    hand.add(ouverte, poing);
    hands.push(pa); mains.push({ hand, ouverte, poing, pa, pb, s });

    // jambe
    const hp = new THREE.Group();
    hp.position.set(s * L.hip, -0.03, 0);
    root.add(hp);
    const t = L.th, cuisse = [[0.02, G * 1.12, G * 1.12, G * 1.2], [-t * 0.22, G * 1.1, G * 1.2, G * 1.14], [-t * 0.48, G * 1.0, G * 1.18, G * 1.02], [-t * 0.76, G * 0.8, G * 0.92, G * 0.82], [-t * 0.93, G * 0.72, G * 0.8, G * 0.72], [-t, G * 0.7, G * 0.76, G * 0.7]];
    decoupe(hp, sculpte(cuisse, { n: 18, seg: 26 }), F ? M.bottom : M.skin, [[['cuisses'], {}]]);
    if (!F) { // short
      const sg = sculpte([[0.05, G * 1.1, G * 1.12, G * 1.22], [-t * 0.12, G * 1.24, G * 1.28, G * 1.3], [-t * 0.4, G * 1.27, G * 1.38, G * 1.26], [-t * 0.62, G * 1.25, G * 1.38, G * 1.22]], { n: 14, seg: 28, bouts: [true, false], bosse: (x, v) => 0.0024 * Math.sin(x * 5 + v * 3) * v * v });
      const [sm] = decoupe(hp, sg, M.bottom, [[['cuisses', 'fessiers'], {}]]);
      sm.material.side = THREE.DoubleSide;
      const c = s > 0 ? 90 : 270; hp.add(new THREE.Mesh(morceau(sg, { a0: c - 9, a1: c + 9, v0: 0.1, gonfle: 0.0014 }), M.green));
    }
    const kn = new THREE.Group();
    kn.position.y = -L.th;
    hp.add(kn);
    const j = L.sn, mollet = sculpte([[0, G * 0.7, G * 0.76, G * 0.7], [-j * 0.12, G * 0.68, G * 0.68, G * 0.74], [-j * 0.3, G * 0.76, G * 0.6, G * 0.98, -0.004], [-j * 0.52, G * 0.64, G * 0.52, G * 0.8, -0.004], [-j * 0.8, G * 0.45, G * 0.44, G * 0.5], [-j, G * 0.44, G * 0.46, G * 0.5]], { n: 18, seg: 24 });
    genoux[side] = decoupe(kn, mollet, F ? M.bottom : M.skin, [[['mollets'], {}]]);
    if (F) { const c = s > 0 ? 90 : 270; kn.add(new THREE.Mesh(morceau(mollet, { a0: c - 11, a1: c + 11, v0: 0, v1: 0.9, gonfle: 0.0012 }), M.green)); }
    else pose(kn, sculpte([[-j + 0.085, G * 0.51, G * 0.52, G * 0.56], [-j + 0.01, G * 0.5, G * 0.52, G * 0.56]], { n: 4, seg: 20, bouts: [false, false] }), M.white, null, 0.004);
    const an = new THREE.Group();
    an.position.y = -L.sn;
    kn.add(an);
    // basket : tige, semelle épaisse, languette, bande
    const long = F ? 0.92 : 1, cou = z => z * long;
    const tige = sculpte([[cou(-0.052), 0.03, 0.05, 0.022, -0.012], [cou(-0.03), 0.04, 0.062, 0.03, -0.01], [cou(0.02), 0.043, 0.06, 0.03, -0.012], [cou(0.07), 0.046, 0.04, 0.03, -0.014], [cou(0.125), 0.049, 0.022, 0.03, -0.02], [cou(0.165), 0.042, 0.012, 0.026, -0.028]], { n: 18, seg: 24 }).clone();
    tige.rotateX(Math.PI / 2); tige.scale(1, -1, 1); // allongée vers l'avant, dessus vers le haut
    const ix = tige.index.array; for (let q = 0; q < ix.length; q += 3) { const w = ix[q]; ix[q] = ix[q + 1]; ix[q + 1] = w; } tige.computeVertexNormals();
    tige.translate(0, -0.024, 0);
    pieds[side].push(pose(an, tige, M.shoe, [], 0.0045));
    const sem = new THREE.Shape(); sem.moveTo(-0.034, -0.062 * long); sem.bezierCurveTo(-0.05, 0.02, -0.056, 0.1 * long, -0.046, 0.155 * long); sem.bezierCurveTo(-0.034, 0.21 * long, 0.034, 0.21 * long, 0.046, 0.155 * long); sem.bezierCurveTo(0.056, 0.1 * long, 0.05, 0.02, 0.034, -0.062 * long); sem.bezierCurveTo(0.02, -0.08, -0.02, -0.08, -0.034, -0.062 * long);
    const sg2 = new THREE.ExtrudeGeometry(sem, { depth: 0.018, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2, curveSegments: 10 }); sg2.rotateX(Math.PI / 2); sg2.translate(0, -0.06, 0);
    const semelle = piece(sg2, M.sole, false); an.add(semelle); meshes.push(semelle); pieds[side].push(semelle);
    const so = piece(sg2, INK, false); so.scale.set(1.07, 1.12, 1.035); so.position.set(0, 0.0085, -0.0022); so.castShadow = false; an.add(so);
    for (const k of [0.045, 0.068, 0.091]) { const la = new THREE.CapsuleGeometry(0.0032, 0.03, 3, 6); la.rotateZ(Math.PI / 2); la.translate(0, 0.036 - (k - 0.03) * 0.52, k * long); pose(an, la, M.dark, null, 0); }

    J[side + 'Sh'] = sh; J[side + 'El'] = el; J[side + 'Hand'] = hand;
    J[side + 'Hip'] = hp; J[side + 'Knee'] = kn; J[side + 'Ank'] = an;
  }

  serie = null;
  eyes.forEach(m => { m.userData.sy = m.scale.y; });
  return { root, spine, head, J, meshes, zones, hands, mains, pieds, genoux, avantbras, haut, crane: crane3, chest, abdo, pelvis, pony, mouth, eyes, chestBase: chest.scale.clone(), L };
}
/** Mains ouvertes ou fermées, et sens de la paume (dessous = biceps curl). */
function prise(b, { poing = false, dessous = false, libre = true }) {
  b.hands.length = 0;
  for (const m of b.mains) {
    m.ouverte.visible = !poing; m.poing.visible = poing; b.hands.push(poing ? m.pb : m.pa);
    m.repos = libre ? m.s * 1.25 : dessous ? Math.PI : 0;
    m.hand.rotation.set(0, m.repos, 0);
  }
}
const ARTIC = ['lHip', 'rHip', 'lKnee', 'rKnee', 'lSh', 'rSh', 'lEl', 'rEl', 'lHand', 'rHand', 'lAnk', 'rAnk'];
const etatCorps = b => ({ p: b.root.position.clone(), r: b.root.quaternion.clone(), a: ARTIC.map(k => b.J[k].quaternion.clone()) });
// Mélange entre deux rotations sans jamais changer de sens en cours de route (sinon un bras saute d'un coup)
function glisse(out, a, b, k, memo, cle) {
  const m = memo[cle];
  if (m) { if (a.dot(m.a) < 0) a.set(-a.x, -a.y, -a.z, -a.w); if (b.dot(m.b) < 0) b.set(-b.x, -b.y, -b.z, -b.w); }
  else if (a.dot(b) < 0) b.set(-b.x, -b.y, -b.z, -b.w);
  memo[cle] = { a: a.clone(), b: b.clone() };
  const d = Math.max(-1, Math.min(1, a.dot(b))), o = Math.acos(d), s = Math.sin(o), u = s < 1e-3 ? 1 - k : Math.sin((1 - k) * o) / s, v = s < 1e-3 ? k : Math.sin(k * o) / s;
  out.set(a.x * u + b.x * v, a.y * u + b.y * v, a.z * u + b.z * v, a.w * u + b.w * v).normalize();
}
function melangeCorps(b, x, y, k, memo = {}) {
  b.root.position.lerpVectors(x.p, y.p, k); glisse(b.root.quaternion, x.r, y.r, k, memo, 'r');
  ARTIC.forEach((n, i) => glisse(b.J[n].quaternion, x.a[i], y.a[i], k, memo, n));
  b.root.updateMatrixWorld(true);
}

// ---------- les mains accrochées pour de vrai ----------
const PAUME = new THREE.Vector3(0, -0.074, -0.024); // le creux du poing, là où passe la barre
const _t = new THREE.Vector3(), _u = new THREE.Vector3(), _v = new THREE.Vector3(), _w = new THREE.Vector3(), _m1 = new THREE.Matrix4(), _m2 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion();
const repere = (m, u, v) => m.makeBasis(u, v, _w.crossVectors(u, v).clone());
/** Plie l'épaule et le coude pour amener le poignet au point voulu ; le coude part vers `coude` (repère du buste). */
function bras(b, i, poignet, coude) {
  const c = i ? 'r' : 'l', sh = b.J[c + 'Sh'], el = b.J[c + 'El'], A = b.L.ua, B = b.L.fa;
  const t = b.spine.worldToLocal(_t.copy(poignet)).sub(sh.position), d = Math.max(0.06, Math.min(A + B - 0.003, t.length()));
  const e = Math.acos(Math.max(-1, Math.min(1, (A * A + B * B - d * d) / (2 * A * B)))) - Math.PI;
  const u0 = new THREE.Vector3(0, -A - B * Math.cos(e), -B * Math.sin(e)).normalize(), v0 = new THREE.Vector3(0, -1, 0);
  v0.addScaledVector(u0, -v0.dot(u0)); if (v0.lengthSq() < 1e-6) v0.set(0, 0, -1).addScaledVector(u0, u0.z); v0.normalize();
  const u = t.clone().normalize(), v = coude.clone(); v.addScaledVector(u, -v.dot(u)).normalize();
  sh.quaternion.setFromRotationMatrix(repere(_m1, u, v).multiply(repere(_m2, u0, v0).transpose()));
  el.rotation.x = e;
  sh.updateMatrixWorld(true);
}
/** Oriente la main : `axe` = la barre, `paume` = où regarde la paume, `doigts` = sens des doigts (sinon : dans l'axe de l'avant-bras). */
function orienteMain(b, i, axe, paume, doigts = null) {
  const c = i ? 'r' : 'l', el = b.J[c + 'El'], h = b.J[c + 'Hand'];
  const y = doigts ? doigts.clone().negate() : new THREE.Vector3(0, 1, 0).transformDirection(el.matrixWorld);
  y.addScaledVector(axe, -y.dot(axe)).normalize();
  const x = axe.clone(), z = new THREE.Vector3().crossVectors(x, y);
  if (z.dot(paume) > 0) { x.negate(); z.negate(); }
  const Q = new THREE.Quaternion().setFromRotationMatrix(_m1.makeBasis(x, y, z));
  h.quaternion.copy(el.getWorldQuaternion(_q).invert().multiply(Q));
  h.updateMatrixWorld(true);
  return Q;
}
/** Le poing serre une barre au point donné. */
function serre(b, i, point, axe, paume, coude) {
  const e = b.L.ponytail ? 0.86 : 1, w = b.J[(i ? 'r' : 'l') + 'Hand'].getWorldPosition(new THREE.Vector3());
  for (let k = 0; k < 4; k++) {
    bras(b, i, w, coude);
    const Q = orienteMain(b, i, axe, paume);
    w.copy(point).sub(_u.copy(PAUME).multiplyScalar(e).applyQuaternion(Q));
  }
  bras(b, i, w, coude); orienteMain(b, i, axe, paume);
}
const AX = new THREE.Vector3(1, 0, 0), AY = new THREE.Vector3(0, 1, 0), AZ = new THREE.Vector3(0, 0, 1), HAUT_TAPIS = 0.014;

function applyPose(b, q) {
  const J = b.J;
  b.root.rotation.set(q.rx * D, q.ry * D, q.rz * D);
  b.spine.rotation.set(q.spine * D, q.spineY * D, q.spineZ * D);
  b.head.rotation.x = q.head * D;
  J.lSh.rotation.set(q.lSh * D, 0, q.lShA * D);
  J.rSh.rotation.set(q.rSh * D, 0, -q.rShA * D);
  J.lEl.rotation.x = q.lEl * D;
  J.rEl.rotation.x = q.rEl * D;
  J.lHip.rotation.set(q.lHip * D, 0, q.lHipA * D);
  J.rHip.rotation.set(q.rHip * D, 0, -q.rHipA * D);
  J.lKnee.rotation.x = q.lKnee * D;
  J.rKnee.rotation.x = q.rKnee * D;
  J.lAnk.rotation.x = q.lAnk * D;
  J.rAnk.rotation.x = q.rAnk * D;
}

// ---------- accessoires ----------
const METAL = () => material(0x9aa0aa, { metalness: 0.85, roughness: 0.28 });
const PLATE_COLORS = [0x7cff00, 0x0e1a33, 0x00c8ff, 0x13254a];

function dumbbell(color = 0x1b1b20) {
  const g = new THREE.Group();
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.2, 10), METAL());
  bar.rotation.z = Math.PI / 2;
  g.add(bar);
  for (const s of [1, -1]) {
    const p = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.055, 18), material(color, { roughness: 0.45 }));
    p.rotation.z = Math.PI / 2;
    p.position.x = s * 0.09;
    p.castShadow = true;
    g.add(p);
  }
  return g;
}

function barbell() {
  const g = new THREE.Group();
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 1.9, 12), METAL());
  bar.rotation.z = Math.PI / 2;
  bar.castShadow = true;
  g.add(bar);
  for (const s of [1, -1]) {
    [[0.2, 0.05, 0], [0.16, 0.04, 1]].forEach(([r, w, c], i) => {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(r, r, w, 28), material(PLATE_COLORS[c], { roughness: 0.4 }));
      p.rotation.z = Math.PI / 2;
      p.position.x = s * (0.66 + i * 0.055);
      p.castShadow = true;
      g.add(p);
    });
  }
  return g;
}

function kettlebell() { // l'origine est le milieu de la poignée
  const g = new THREE.Group();
  const ball = piece(new THREE.SphereGeometry(0.098, 24, 18), material(0x7cff00));
  ball.position.y = -0.155;
  g.add(ball);
  const anse = new THREE.CatmullRomCurve3([[-0.052, -0.08], [-0.066, -0.035], [-0.05, -0.004], [0, 0], [0.05, -0.004], [0.066, -0.035], [0.052, -0.08]].map(([x, y]) => new THREE.Vector3(x, y, 0)));
  g.add(piece(new THREE.TubeGeometry(anse, 26, 0.0135, 10), material(0x23262e), false));
  return g;
}

function bench() {
  const g = new THREE.Group();
  const pad = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.07, 1.15), material(0x1d1d24, { roughness: 0.6 }));
  pad.position.y = -0.035;
  pad.castShadow = true;
  pad.receiveShadow = true;
  g.add(pad);
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.072, 1.152), material(0x7cff00, { emissive: 0x3a7a00, emissiveIntensity: 0.6 }));
  stripe.position.y = -0.035;
  g.add(stripe);
  g.userData.legs = [];
  for (const z of [-0.45, 0.45]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1, 0.06), METAL());
    leg.position.z = z;
    leg.castShadow = true;
    g.add(leg);
    g.userData.legs.push(leg);
  }
  return g;
}

function pullBar(H) {
  const g = new THREE.Group();
  const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 1.5, 12), METAL());
  bar.rotation.z = Math.PI / 2;
  bar.position.y = H;
  g.add(bar);
  for (const s of [1, -1]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.06, H + 0.1, 0.06), material(0x1d1d24));
    post.position.set(s * 0.75, (H + 0.1) / 2, 0);
    post.castShadow = true;
    g.add(post);
  }
  return g;
}

function mat() { // tapis rouge : on voit bien où sont les mains et les pieds
  const g = new THREE.Group();
  const m = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.012, 2.15), material(0xd91f2e));
  m.position.y = 0.006; m.receiveShadow = true;
  const bord = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.008, 2.18), material(0x7c0f19));
  bord.position.y = 0.004; bord.receiveShadow = true;
  g.add(m, bord);
  return g;
}

// ---------- la salle de sport autour du coach ----------
function canvasTex(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}
const glow = c => new THREE.MeshBasicMaterial({ color: c });

function signJackSport() {
  return canvasTex(1024, 320, (x, w, h) => {
    x.clearRect(0, 0, w, h);
    x.fillStyle = '#ffffff';
    x.font = 'italic 900 150px "Segoe UI", system-ui, sans-serif';
    x.shadowColor = '#00c8ff'; x.shadowBlur = 30;
    x.fillText('JACK', 40, 160);
    x.font = '600 70px "Segoe UI", system-ui, sans-serif';
    x.fillText('S P O R T', 60, 250);
    x.shadowBlur = 0;
    x.save(); x.translate(560, 70); x.transform(1, 0, -0.15, 1, 0, 0);
    x.fillStyle = '#7cff00'; x.fillRect(0, 0, 420, 130);
    x.fillStyle = '#04120a'; x.font = 'italic 900 92px "Segoe UI", system-ui, sans-serif';
    x.fillText("LET'S GO", 22, 100);
    x.restore();
  });
}

function floorTex() {
  const t = canvasTex(256, 256, (x, w, h) => {
    x.fillStyle = '#0c1628'; x.fillRect(0, 0, w, h);
    x.strokeStyle = '#18294a'; x.lineWidth = 6; x.strokeRect(0, 0, w, h);
    x.fillStyle = '#0e1a30'; for (let i = 0; i < 120; i++) x.fillRect(Math.random() * w, Math.random() * h, 3, 3);
  });
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(8, 8);
  return t;
}

function deco(geo, color, x, y, z, ink = true) {
  const m = piece(geo, material(color), ink);
  m.position.set(x, y, z);
  m.castShadow = false;
  return m;
}

function treadmill() {
  const g = new THREE.Group();
  g.add(deco(new THREE.BoxGeometry(0.85, 0.16, 2.0), 0x1b2a44, 0, 0.08, 0));
  const belt = deco(new THREE.BoxGeometry(0.62, 0.02, 1.86), 0x070b12, 0, 0.17, 0, false);
  g.add(belt);
  const marks = [];
  for (let i = 0; i < 8; i++) { const m = deco(new THREE.BoxGeometry(0.6, 0.006, 0.03), 0x22324e, 0, 0.183, 0, false); g.add(m); marks.push(m); }
  for (const s of [1, -1]) {
    g.add(deco(new THREE.BoxGeometry(0.06, 1.15, 0.06), 0x9aa0aa, s * 0.38, 0.72, 0.85));
    g.add(deco(new THREE.BoxGeometry(0.05, 0.05, 0.5), 0x9aa0aa, s * 0.38, 1.12, 0.62));
  }
  g.add(deco(new THREE.BoxGeometry(0.82, 0.28, 0.12), 0x13254a, 0, 1.3, 0.88));
  g.add(deco(new THREE.BoxGeometry(0.5, 0.16, 0.01), 0x7cff00, 0, 1.3, 0.82, false)).material = glow(0x7cff00);
  g.userData.marks = marks;
  return g;
}

function bike() {
  const g = new THREE.Group();
  g.add(deco(new THREE.BoxGeometry(0.5, 0.06, 0.12), 0x1b2a44, 0, 0.03, 0.45));
  g.add(deco(new THREE.BoxGeometry(0.5, 0.06, 0.12), 0x1b2a44, 0, 0.03, -0.45));
  const frame = deco(new THREE.BoxGeometry(0.08, 0.95, 0.08), 0x13254a, 0, 0.52, -0.12);
  frame.rotation.x = -0.35;
  g.add(frame);
  const post = deco(new THREE.BoxGeometry(0.07, 0.9, 0.07), 0x13254a, 0, 0.5, 0.42);
  post.rotation.x = 0.04;
  g.add(post);
  g.add(deco(new THREE.BoxGeometry(0.22, 0.06, 0.3), 0x0a0a0d, 0, 0.95, -0.25));
  g.add(deco(new THREE.BoxGeometry(0.5, 0.04, 0.06), 0x9aa0aa, 0, 1.03, 0.44));
  const wheel = deco(new THREE.CylinderGeometry(0.26, 0.26, 0.08, 28), 0x7cff00, 0, 0.36, 0.38);
  wheel.rotation.z = Math.PI / 2;
  g.add(wheel);
  const crank = new THREE.Group();
  crank.position.set(0, 0.42, 0.05);
  g.add(crank);
  for (const s of [1, -1]) {
    const arm = deco(new THREE.BoxGeometry(0.03, 0.34, 0.03), 0x9aa0aa, s * 0.12, 0, 0);
    crank.add(arm);
    crank.add(deco(new THREE.BoxGeometry(0.1, 0.03, 0.14), 0x0a0a0d, s * 0.17, s * 0.17, 0, false)); // pédale
  }
  g.userData.crank = crank;
  return g;
}

function squatRack() {
  const g = new THREE.Group();
  for (const x of [-0.65, 0.65]) for (const z of [-0.35, 0.35]) g.add(deco(new THREE.BoxGeometry(0.08, 2.3, 0.08), 0x1b2a44, x, 1.15, z));
  g.add(deco(new THREE.BoxGeometry(1.4, 0.08, 0.08), 0x7cff00, 0, 2.26, 0.35));
  g.add(deco(new THREE.BoxGeometry(1.4, 0.08, 0.08), 0x1b2a44, 0, 2.26, -0.35));
  const bb = barbell();
  bb.position.set(0, 1.35, 0.35);
  g.add(bb);
  return g;
}

function dumbbellRack() {
  const g = new THREE.Group();
  for (const [y, z] of [[0.45, 0.1], [0.8, -0.1]]) {
    g.add(deco(new THREE.BoxGeometry(2, 0.05, 0.3), 0x1b2a44, 0, y, z));
    for (let i = 0; i < 6; i++) {
      const d = dumbbell(i % 2 ? 0x13254a : 0x1b1b20);
      d.position.set(-0.8 + i * 0.32, y + 0.07, z);
      d.rotation.y = Math.PI / 2;
      g.add(d);
    }
  }
  for (const x of [-0.95, 0.95]) g.add(deco(new THREE.BoxGeometry(0.06, 0.85, 0.5), 0x13254a, x, 0.42, 0));
  return g;
}

function buildGym(withPeople) {
  const g = new THREE.Group();
  const R = 8, H = 4.2;
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(R * 2, R * 2), new THREE.MeshToonMaterial({ map: floorTex(), gradientMap: TONES }));
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  g.add(floor);
  // zone du coach
  const zone = new THREE.Mesh(new THREE.CircleGeometry(1.55, 64), material(0x0f2242));
  zone.rotation.x = -Math.PI / 2; zone.position.y = 0.002; zone.receiveShadow = true;
  g.add(zone);
  const ring = new THREE.Mesh(new THREE.RingGeometry(1.55, 1.61, 96), glow(0x7cff00));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.004;
  g.add(ring);
  // murs (une seule face, tournée vers l'intérieur : quand la caméra passe derrière, le mur s'efface)
  const wallMat = new THREE.MeshBasicMaterial({ map: canvasTex(8, 256, (x, w, h) => { const d = x.createLinearGradient(0, 0, 0, h); d.addColorStop(0, '#081226'); d.addColorStop(0.55, '#10264a'); d.addColorStop(1, '#1b3d70'); x.fillStyle = d; x.fillRect(0, 0, w, h); }) });
  [[0, -R, 0], [-R, 0, Math.PI / 2], [R, 0, -Math.PI / 2], [0, R, Math.PI]].forEach(([x, z, ry], i) => {
    const w = new THREE.Mesh(new THREE.PlaneGeometry(R * 2, H), wallMat);
    w.position.set(x, H / 2, z); w.rotation.y = ry;
    g.add(w);
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(R * 2, 0.06), glow(0x7cff00));
    strip.position.set(x * 0.998, 3.8, z * 0.998); strip.rotation.y = ry;
    g.add(strip);
    const base = new THREE.Mesh(new THREE.PlaneGeometry(R * 2, 0.05), glow(0x2b4a78));
    base.position.set(x * 0.998, 0.14, z * 0.998); base.rotation.y = ry;
    g.add(base);
  });
  // miroirs et enseigne au fond
  for (const x of [-3.6, -1.2, 1.2, 3.6]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2.25, 2.1), new THREE.MeshToonMaterial({ color: 0x5e8fbf, gradientMap: TONES, emissive: 0x16324f }));
    m.position.set(x, 1.45, -R + 0.02);
    g.add(m);
    const shine = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 2.1), new THREE.MeshBasicMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.25 }));
    shine.position.set(x - 0.5, 1.45, -R + 0.03); shine.rotation.z = 0.35;
    g.add(shine);
  }
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 1.44), new THREE.MeshBasicMaterial({ map: signJackSport(), transparent: true }));
  sign.position.set(0, 3.15, -R + 0.04);
  g.add(sign);
  // fenêtres lumineuses à droite, affiche à gauche
  for (const z of [-4.5, -1.5, 1.5, 4.5]) {
    const win = new THREE.Mesh(new THREE.PlaneGeometry(2, 1.8), new THREE.MeshBasicMaterial({ color: 0x1d4a7a }));
    win.position.set(R - 0.02, 2.1, z); win.rotation.y = -Math.PI / 2;
    g.add(win);
  }
  const poster = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1), new THREE.MeshBasicMaterial({ map: signJackSport(), transparent: true }));
  poster.position.set(-R + 0.03, 2.6, -1); poster.rotation.y = Math.PI / 2;
  g.add(poster);

  // le matériel
  const rack = squatRack(); rack.position.set(-3.4, 0, -6.9); g.add(rack);
  const dRack = dumbbellRack(); dRack.position.set(2.6, 0, -7.4); g.add(dRack);
  for (let i = 0; i < 5; i++) { const k = kettlebell(); k.position.set(5.2 + i * 0.32, 0.253, -6.6); g.add(k); }
  const bn = bench(); bn.position.set(5.6, 0.45, 2.8); bn.userData.legs.forEach(l => { l.scale.y = 0.38; l.position.y = -0.07 - 0.19; }); g.add(bn);
  for (const [x, z, c] of [[-6.6, 4.8, 0x7cff00], [-6.1, 5.3, 0x00c8ff], [-6.9, 5.6, 0x13254a]]) g.add(deco(new THREE.SphereGeometry(0.18, 20, 14), c, x, 0.18, z));
  const tm = treadmill(); tm.position.set(-5.1, 0, -2.2); tm.rotation.y = Math.PI / 2; g.add(tm);
  const bk = bike(); bk.position.set(5.2, 0, -2.4); bk.rotation.y = -Math.PI / 2; g.add(bk);

  // deux sportifs qui s'entraînent derrière le coach : ça vit !
  const people = [];
  if (withPeople) {
    const runner = buildBody('fille');
    runner.root.rotation.order = 'YXZ';
    tm.add(runner.root);
    const rider = buildBody('garcon');
    bk.add(rider.root);
    people.push({ b: runner, kind: 'run' }, { b: rider, kind: 'bike' });
  }

  const box = new THREE.Box3();
  function update(now) {
    const s = now / 1000;
    tm.userData.marks.forEach((m, i) => { m.position.z = 0.9 - ((i / 8 + s * 0.45) % 1) * 1.8; });
    bk.userData.crank.rotation.x = s * 5.2;
    for (const p of people) {
      if (p.kind === 'run') {
        const ph = s * 9;
        const a = Math.sin(ph), c = Math.cos(ph);
        const q = expand({
          spine: 12, head: -8,
          lHip: -38 * a, rHip: 38 * a, lKnee: 18 + 72 * Math.max(0, c) + 12 * Math.max(0, a), rKnee: 18 + 72 * Math.max(0, -c) + 12 * Math.max(0, -a),
          lSh: 42 * a, rSh: -42 * a, lEl: -88, rEl: -88, shA: 8,
        });
        applyPose(p.b, q);
        p.b.root.position.set(0, 0, 0);
        p.b.root.updateMatrixWorld(true);
        box.setFromObject(p.b.root);
        p.b.root.position.y = 0.18 - box.min.y + Math.abs(a) * 0.05;
      } else {
        const q = poseVelo(s * 5.2, p.b.L);
        applyPose(p.b, q);
        p.b.root.position.set(0, SELLE.y, SELLE.z);
      }
    }
  }
  return { group: g, update };
}

// ---------- cardio : course sur le tapis et vélo, avec les pieds vraiment posés sur les pédales ----------
const TAPIS_H = 0.18, SELLE = { y: 1.06, z: -0.27 }, PEDALE = { y: 0.42, z: 0.05, r: 0.17 };
function poseCourse(ph) {
  const a = Math.sin(ph), c = Math.cos(ph);
  return { ...expand({
    spine: 12, head: -8, shA: 8, lEl: -88, rEl: -88, lSh: 42 * a, rSh: -42 * a,
    lHip: -38 * a, rHip: 38 * a, lKnee: 18 + 72 * Math.max(0, c) + 12 * Math.max(0, a), rKnee: 18 + 72 * Math.max(0, -c) + 12 * Math.max(0, -a),
  }), lift: TAPIS_H + Math.abs(a) * 0.05 };
}
function poseVelo(ph, L) {
  const jambe = k => {
    const ty = PEDALE.y + k * PEDALE.r * Math.cos(ph) + 0.09 - SELLE.y, tz = PEDALE.z + k * PEDALE.r * Math.sin(ph) - 0.07 - SELLE.z;
    const d = Math.min(L.th + L.sn - 0.004, Math.hypot(ty, tz)), ac = v => Math.acos(Math.max(-1, Math.min(1, v))) / D;
    const hip = Math.atan2(-tz, -ty) / D - ac((L.th * L.th + d * d - L.sn * L.sn) / (2 * L.th * d));
    return { hip, knee: 180 - ac((L.th * L.th + L.sn * L.sn - d * d) / (2 * L.th * L.sn)) };
  };
  const l = jambe(1), r = jambe(-1);
  // les mains sur le guidon
  const dos = 40, by = 1.07 - SELLE.y - L.torso * Math.cos(dos * D), bz = 0.42 - SELLE.z - L.torso * Math.sin(dos * D);
  const bd = Math.min(L.ua + L.fa - 0.01, Math.hypot(by, bz)), acos = v => Math.acos(Math.max(-1, Math.min(1, v))) / D;
  const sh = Math.atan2(-bz, -by) / D + acos((L.ua * L.ua + bd * bd - L.fa * L.fa) / (2 * L.ua * bd)) - dos, el = acos((L.ua * L.ua + L.fa * L.fa - bd * bd) / (2 * L.ua * L.fa)) - 180;
  return expand({ spine: dos, head: -30, sh, el, shA: 4, lHip: l.hip, lKnee: l.knee, rHip: r.hip, rKnee: r.knee, lAnk: 6 - l.hip - l.knee, rAnk: 6 - r.hip - r.knee });
}

// ---------- passer d'un exercice à l'autre comme une vraie personne ----------
// Il se relève, repose son matériel, souffle, prend le suivant, puis se met en place.
const ETAPES = {
  debout: expand({ shA: 9, el: -14 }),
  relache: expand({ shA: 17, el: -26, sh: -6, head: 7, spine: 3 }),
  souffle: expand({ hip: -46, knee: 34, spine: 44, sh: -52, shA: 10, el: -16, head: -14 }),
  souffle2: expand({ hip: -42, knee: 30, spine: 38, sh: -48, shA: 10, el: -18, head: -20 }),
  ramasse: expand({ hip: -88, knee: 96, spine: 48, sh: -62, shA: 6, el: -6, head: -20 }),
  accroupi: expand({ hip: -118, knee: 130, spine: 60, sh: -92, shA: 8, el: -6, head: -24 }),
  quatre: expand({ rx: 76, sh: -76, shA: 6, el: 0, hip: -76, knee: 90, ank: 60, head: -14 }),
  assis: expand({ rx: -24, hip: -82, knee: 106, ank: 0, spine: 30, sh: 26, shA: 14, el: -8, head: -8 }),
};
const MOBILE_PROPS = ['halteres', 'barre', 'kettlebell', 'barre-dos', 'barre-hanches'];
const famille = q => (q.rx > 42 ? 'ventre' : q.rx < -42 ? 'dos' : 'debout');
function chemin(de, vers, avant, apres, souffler) {
  const E = ETAPES, l = [], a = famille(de), b = famille(vers), porte = p => (p || []).some(x => MOBILE_PROPS.includes(x)), fixe = p => (p || []).some(x => !MOBILE_PROPS.includes(x) && x !== 'tapis');
  const sol = f => (f === 'ventre' ? [E.quatre, E.accroupi] : f === 'dos' ? [E.assis, E.accroupi] : []);
  // déjà au sol dans la même position, sans matériel à changer : pas besoin de se relever
  if (a === b && a !== 'debout' && !souffler && !porte(avant) && !porte(apres) && !fixe(avant) && !fixe(apres)) return { l: [a === 'ventre' ? E.quatre : E.assis], change: 0 };
  l.push(...sol(a));
  let change = -1;
  if (porte(avant)) { l.push(E.ramasse); change = l.length - 1; }
  l.push(E.debout);
  if (souffler) l.push(E.souffle, E.souffle2, E.souffle, E.debout);
  else if (a !== 'debout' || fixe(avant) || b !== 'debout') l.push(E.relache);
  if (porte(apres) && !(b === 'dos')) { l.push(E.ramasse); change = l.length - 1; if (b === 'debout') l.push(E.debout); }
  else if (change < 0 || fixe(apres)) change = l.length - 1;
  l.push(...sol(b).reverse());
  return { l, change };
}
/** Une suite de positions reliées en un seul mouvement souple (il ne s'arrête pas net à chaque étape). */
class Transition {
  constructor(de, vers, etapes, change, rythme) {
    this.p = [de, ...etapes, vers]; this.t = [0]; this.rythme = rythme; this.s = 0;
    for (let i = 1; i < this.p.length; i++) {
      let d = 0; for (const k of ['rx', 'spine', 'lHip', 'rHip', 'lKnee', 'rKnee', 'lSh', 'rSh', 'lEl', 'rEl']) d = Math.max(d, Math.abs(this.p[i][k] - this.p[i - 1][k]));
      const calme = this.p[i] === ETAPES.souffle2 || this.p[i - 1] === ETAPES.souffle2 ? 0.55 : 0;
      this.t.push(this.t[i - 1] + 0.3 + d / 190 + calme);
    }
    this.fin = this.t[this.t.length - 1]; this.tChange = this.t[change + 1]; this.change = false;
  }
  pose() {
    const { p, t, s } = this; let i = 0;
    while (i < p.length - 2 && s >= t[i + 1]) i++;
    const h = t[i + 1] - t[i], u = Math.min(1, Math.max(0, (s - t[i]) / h)), u2 = u * u, u3 = u2 * u, o = {};
    for (const k in p[0]) {
      const pente = j => { if (j <= 0 || j >= p.length - 1) return 0; const a = p[j][k] - p[j - 1][k], b = p[j + 1][k] - p[j][k]; return a * b <= 0 ? 0 : 2 * a * b / (a * (t[j + 1] - t[j]) + b * (t[j] - t[j - 1])); };
      o[k] = (2 * u3 - 3 * u2 + 1) * p[i][k] + (u3 - 2 * u2 + u) * h * pente(i) + (3 * u2 - 2 * u3) * p[i + 1][k] + (u3 - u2) * h * pente(i + 1);
    }
    this.debut = lisse(0, this.t[1], s); this.place = lisse(this.t[p.length - 2], this.fin, s);
    return o;
  }
}

// ---------- la scène ----------
const tmpBox = new THREE.Box3();
const bodyBox = new THREE.Box3();
const vA = new THREE.Vector3();
const vB = new THREE.Vector3();

export class Viewer {
  constructor(canvas, opts = {}) {
    this.canvas = canvas;
    this.opts = opts;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: !!opts.thumb });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, opts.thumb ? 1.5 : 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.NoToneMapping; // couleurs franches de dessin animé

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(32, 1, 0.05, 60);

    this.scene.add(new THREE.HemisphereLight(0xffffff, 0x2a4060, 1.6));
    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(2.4, 5, 3.4);
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    Object.assign(key.shadow.camera, { left: -2.5, right: 2.5, top: 3, bottom: -2, near: 0.5, far: 14 });
    key.shadow.bias = -0.0004;
    this.scene.add(key);
    const rim = new THREE.DirectionalLight(0x00c8ff, 2.6);
    rim.position.set(-3, 2.6, -3.2);
    this.scene.add(rim);
    const fill = new THREE.DirectionalLight(0x7cff00, 0.45);
    fill.position.set(-3.2, 1.2, 2.2);
    this.scene.add(fill);

    // la salle de sport (avec deux sportifs qui s'entraînent au fond)
    this.gym = buildGym(true);
    this.scene.add(this.gym.group);
    this.scene.fog = new THREE.Fog(0x061020, 10, 22);

    this.look = opts.look || 'garcon';
    this.body = null;
    this.ex = null;
    this.frames = null;
    this.props = new THREE.Group();
    this.scene.add(this.props);
    this.speed = 1;
    this.yaw = opts.yaw ?? 32;
    this.pitch = opts.pitch ?? 9;
    this.zoom = 1;
    this.target = new THREE.Vector3(0, 0.85, 0);
    this.dist = 4.2;
    this.smooth = false;
    this.cycles = 0;
    this.lastPhase = 0;
    this.onCycle = null;
    this.onBeat = null; // à chaque répétition terminée (2 par cycle pour les exercices en alternance)
    this.beats = 0;
    this.talking = false; // le coach parle : bouche et tête bougent
    this.talkAmt = 0;
    this.blend = null;
    this.lastQ = null;
    this.tp = 0;
    this.paused = false;
    this.running = false;

    this.setLook(this.look);
    if (!opts.thumb) {
      this.bindDrag();
      this.ro = new ResizeObserver(() => this.resize());
      this.ro.observe(canvas);
      this.io = new IntersectionObserver(([e]) => { this.visible = e.isIntersecting; if (this.visible) this.start(); });
      this.io.observe(canvas);
    }
    this.resize();
  }

  resize() {
    const w = this.canvas.clientWidth || this.opts.width || 300;
    const h = this.canvas.clientHeight || this.opts.height || 300;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  bindDrag() {
    const c = this.canvas;
    let drag = null;
    c.style.touchAction = 'pan-y';
    c.addEventListener('pointerdown', e => { drag = { x: e.clientX, y: e.clientY, yaw: this.yaw, pitch: this.pitch, id: e.pointerId }; c.setPointerCapture(e.pointerId); this.userTurned = true; });
    c.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.id) return;
      this.yaw = drag.yaw - (e.clientX - drag.x) * 0.45;
      this.pitch = Math.max(-5, Math.min(60, drag.pitch + (e.clientY - drag.y) * 0.3));
    });
    const end = () => { drag = null; };
    c.addEventListener('pointerup', end);
    c.addEventListener('pointercancel', end);
    c.addEventListener('wheel', e => { if (!e.ctrlKey) return; e.preventDefault(); // la molette seule fait défiler la page
      this.zoom = Math.max(0.55, Math.min(1.3, this.zoom * (e.deltaY > 0 ? 1.08 : 0.93))); }, { passive: false });
  }

  setView(name) {
    const v = { face: [0, 8], profil: [90, 6], dos: [180, 10], trois: [32, 9], dessus: [32, 48] }[name];
    if (v) { this.yaw = v[0]; this.pitch = v[1]; }
  }

  setLook(look) {
    this.look = LOOKS[look] ? look : 'garcon';
    if (this.body) this.scene.remove(this.body.root);
    this.body = buildBody(this.look);
    this.scene.add(this.body.root);
    this.seq = null;
    if (this.ex) this.setExercise(this.ex);
  }

  /** rythme : vitesse de la mise en place ; souffler : il reprend son souffle avant de continuer. */
  setExercise(ex, { rythme = 1, souffler = false } = {}) {
    const from = !this.opts.thumb && this.ex && this.lastQ && Object.values(this.lastQ).every(Number.isFinite) ? this.lastQ : null;
    const meme = this.ex === ex, avant = this.seq && !this.seq.change ? this.avantProps : this.ex?.anim.props;
    this.cycles = 0;
    this.beats = 0;
    this.tp = 0;
    this.lastPhase = 0;
    if (meme && this.seq) { this.seq.rythme = Math.max(this.seq.rythme, 1.5); return; } // il est déjà en train de se placer : il se dépêche
    this.ex = ex;
    this.frames = ex.anim.frames.map(expand);
    this.blend = null;
    this.seq = null;
    if (from && !meme) {
      const c = ex.anim.cardio, vers = c === 'course' ? poseCourse(0) : c === 'velo' ? poseVelo(0, this.body.L) : sample(ex.anim, 0, this.frames);
      const { l, change } = chemin(from, vers, avant, ex.anim.props, souffler);
      this.avantProps = avant;
      this.depart = etatCorps(this.body);
      this.seq = new Transition(from, vers, l, change, rythme);
      return; // le matériel et les muscles changent pendant le mouvement
    }
    this.buildProps();
    this.highlight(ex.zones || []);
    this.blend = from ? { from, t0: performance.now() } : null;
    if (!from) this.smooth = false;
  }

  highlight(zs) {
    this.hl = [];
    for (const m of this.body.meshes) { m.material.emissive.setHex(0x000000); m.material.emissiveIntensity = 0; }
    const set = new Set();
    for (const z of zs) {
      if (z === 'cardio') { ['cuisses', 'mollets', 'fessiers'].forEach(k => this.body.zones[k].forEach(m => set.add(m))); continue; }
      (this.body.zones[z] || []).forEach(m => set.add(m));
    }
    for (const m of set) { m.material.emissive.setHex(0x5cff00); this.hl.push(m); }
  }

  buildProps() {
    this.props.clear();
    for (const b of [this.body]) for (const k of ['lHand', 'rHand']) b.J[k].children.filter(c => c.userData.prop).forEach(c => b.J[k].remove(c));
    this.body.spine.children.filter(c => c.userData.prop).forEach(c => this.body.spine.remove(c));
    this.body.root.children.filter(c => c.userData.prop).forEach(c => this.body.root.remove(c));
    this.live = {};
    const props = this.ex.anim.props || [];
    const b = this.body;
    const tient = props.some(x => ['halteres', 'barre', 'kettlebell', 'barre-dos', 'barre-hanches', 'barre-traction', 'velo'].includes(x));
    prise(b, { poing: tient || this.ex.anim.cardio === 'course' || this.ex.id === 'corde', dessous: this.ex.id === 'curl', libre: !tient && !['pont-fessier', 'releves-jambes', 'superman', 'pompes', 'pompes-genoux', 'gainage', 'mountain-climbers', 'donkey-kick', 'burpees'].includes(this.ex.id) });
    this.sol = props.includes('tapis') ? HAUT_TAPIS : 0.002;
    if (props.includes('halteres')) {
      for (const k of ['lHand', 'rHand']) { const d = dumbbell(); d.position.copy(PAUME).multiplyScalar(b.L.ponytail ? 0.86 : 1); d.userData.prop = true; b.J[k].add(d); }
    }
    if (props.includes('barre')) { this.live.bar = barbell(); this.props.add(this.live.bar); }
    if (props.includes('kettlebell')) { this.live.kb = kettlebell(); this.props.add(this.live.kb); }
    if (props.includes('barre-dos')) {
      const bb = barbell();
      bb.position.set(0, b.L.torso - 0.03, -0.11);
      bb.userData.prop = true;
      b.spine.add(bb);
    }
    if (props.includes('barre-hanches')) {
      const bb = barbell();
      bb.position.set(0, 0.0, 0.16);
      bb.userData.prop = true;
      b.root.add(bb);
    }
    if (props.includes('barre-traction')) this.props.add(pullBar(this.ex.anim.H || 2.32));
    if (props.includes('tapis-course')) { this.live.tm = treadmill(); this.props.add(this.live.tm); }
    if (props.includes('velo')) { this.live.bk = bike(); this.props.add(this.live.bk); }
    // pose de départ : sert à placer le banc et le tapis
    const S = this.seq; this.seq = null; this.ancre = null; this.pose(0); this.seq = S;
    if (props.includes('banc')) {
      tmpBox.makeEmpty();
      tmpBox.expandByObject(b.chest, true).expandByObject(b.abdo, true).expandByObject(b.pelvis, true);
      const top = tmpBox.min.y;
      const bn = bench();
      bn.position.set(0, top, (tmpBox.min.z + tmpBox.max.z) / 2 - 0.05);
      bn.userData.legs.forEach(l => { l.scale.y = top - 0.07; l.position.y = -0.07 - (top - 0.07) / 2; });
      this.props.add(bn);
    }
    this.mesure();
    if (props.includes('tapis')) {
      const t = mat();
      t.position.x = (bodyBox.min.x + bodyBox.max.x) / 2;
      t.position.z = this.ex.id === 'burpees' ? -0.32 : (bodyBox.min.z + bodyBox.max.z) / 2;
      this.props.add(t);
    }
  }

  /** Place le corps à la phase donnée (0 → 1) et met à jour accessoires et cadrage. */
  pose(phase) {
    const b = this.body, anim = this.ex.anim, cardio = anim.cardio, tour = phase * Math.PI * 2, seq = this.seq;
    let q = cardio === 'course' ? poseCourse(tour) : cardio === 'velo' ? poseVelo(tour, b.L) : sample(anim, phase, this.frames);
    if (seq) q = seq.pose();
    else if (!cardio && !this.opts.thumb && this.frames.length > 1 && !this.live?.bar && !(anim.props || []).includes('barre-dos')) {
      // un corps n'est jamais parfaitement symétrique : le bras droit suit avec un tout petit retard
      const d = sample(anim, phase - 0.012, this.frames);
      q = { ...q }; for (const k of ['rSh', 'rEl', 'rShA']) q[k] = d[k];
    }
    if (this.blend) {
      const k = Math.min(1, (performance.now() - this.blend.t0) / 650);
      if (k >= 1) this.blend = null;
      else q = lerpPose(this.blend.from, q, k * k * (3 - 2 * k));
    }
    this.lastQ = q;
    applyPose(b, q);
    b.mains.forEach(o => o.hand.rotation.set(0, o.repos, 0));
    // 1. simplement posé au sol
    b.root.position.set(0, 1.3, 0);
    b.root.position.y += (this.sol ?? 0.002) + (q.lift || 0) - this.bas(b.meshes);
    b.root.updateMatrixWorld(true);
    // 2. ses vrais appuis : mains, pieds, genoux, barre, selle...
    if (!seq) this.installe(q);
    else {
      if (seq.place > 0) { const libre = etatCorps(b); this.installe(q); melangeCorps(b, libre, etatCorps(b), seq.place, seq.m2 ||= {}); }
      if (seq.debut < 1) melangeCorps(b, this.depart, etatCorps(b), seq.debut, seq.m1 ||= {}); // il quitte sa position en douceur
      if (seq.place < 1) this.suitMains();
    }
    bodyBox.makeEmpty();
    for (const o of b.meshes) if (o.parent.visible) { tmpBox.setFromObject(o, true); bodyBox.union(tmpBox); }
    if (b.pony) b.pony.rotation.x = 0.45 + Math.sin(phase * Math.PI * 4) * 0.12 - (q.spine + q.rx) * D * 0.6;
    if (this.live.bk) this.live.bk.userData.crank.rotation.x = tour;
    if (this.live.tm) this.live.tm.userData.marks.forEach((o, i) => { o.position.z = 0.9 - ((i / 8 + (performance.now() / 1000) * 1.1) % 1) * 1.8; });
    return q;
  }

  /** Point le plus bas d'une liste de morceaux du corps. */
  bas(l) {
    this.body.root.updateMatrixWorld(true);
    let y = Infinity;
    for (const o of l) if (o.parent.visible) { tmpBox.setFromObject(o, true); y = Math.min(y, tmpBox.min.y); }
    return y;
  }

  /** Équilibre : tourne le corps jusqu'à ce que les deux appuis (bas du corps, haut du corps) touchent le sol ensemble. */
  equilibre(A, zA, B, zB) {
    const b = this.body, v = new THREE.Vector3(), Z = n => b.J[n].getWorldPosition(v).z;
    for (let i = 0; i < 5; i++) {
      const a = this.bas(A), h = this.bas(B);
      b.root.position.y += this.sol - a;
      const dz = Z(zB) - Z(zA);
      b.root.rotation.x += Math.sign(dz) * Math.atan2(h - a, Math.abs(dz));
    }
    b.root.position.y += this.sol - this.bas(A);
    b.root.updateMatrixWorld(true);
  }

  /** Tourne une articulation jusqu'à ce que le morceau voulu touche juste le sol. */
  ajuste(joint, l, max = 0.9) {
    const x0 = joint.rotation.x, f = () => this.bas(l) - this.sol;
    for (let i = 0; i < 9; i++) {
      const y = f(); if (Math.abs(y) < 0.0015) break;
      joint.rotation.x += 0.02; const p = (f() - y) / 0.02; joint.rotation.x -= 0.02;
      if (Math.abs(p) < 0.01) break;
      joint.rotation.x = Math.max(x0 - max, Math.min(x0 + max, joint.rotation.x - Math.max(-0.2, Math.min(0.2, y / p))));
    }
    this.body.root.updateMatrixWorld(true);
  }

  installe(q) {
    const b = this.body, id = this.ex.id, anim = this.ex.anim, V = (x, y, z) => new THREE.Vector3(x, y, z), R = b.root;
    const pied = c => b.pieds[c], genou = c => b.genoux[c];
    if (anim.mode === 'hang') { let top = -Infinity; for (const h of b.hands) { tmpBox.setFromObject(h, true); top = Math.max(top, tmpBox.max.y); } R.position.y += (anim.H || 2.32) + 0.02 - top; }
    else if (anim.cardio === 'velo') R.position.set(0, SELLE.y, SELLE.z);
    else if (['gainage', 'mountain-climbers', 'donkey-kick'].includes(id)) {
      // le tronc ne bouge pas : il est réglé une fois pour toutes sur ses appuis
      if (!this.ancre?.tronc) {
        const ref = expand(id === 'mountain-climbers' ? { rx: 78, hip: -23, sh: -78, shA: 6, el: -16 } : anim.frames[0]);
        applyPose(b, ref); R.position.set(0, 1.3, 0);
        if (id === 'gainage') { const av = b.avantbras; this.equilibre([...pied('l'), ...pied('r')], 'lAnk', av, 'lEl'); }
        else {
          b.mains.forEach(o => o.hand.rotation.set((-90 - ref.rx - ref.lSh) * D, 0, 0));
          this.equilibre(id === 'donkey-kick' ? [...genou('l'), ...pied('l')] : [...pied('l'), ...pied('r')], id === 'donkey-kick' ? 'lKnee' : 'lAnk', b.hands, 'lHand');
        }
        (this.ancre ||= {}).tronc = { p: R.position.clone(), r: R.rotation.x };
        applyPose(b, q);
      }
      R.position.copy(this.ancre.tronc.p); R.rotation.x = this.ancre.tronc.r;
      R.updateMatrixWorld(true);
      if (id === 'donkey-kick') { this.ajuste(b.J.lAnk, pied('l')); if (q.rHip < -70) this.ajuste(b.J.rAnk, pied('r')); }
      if (id === 'mountain-climbers') for (const c of ['l', 'r']) { // la jambe qui passe se plie assez pour ne pas racler le tapis
        const h = b.J[c + 'Hip'], g = b.J[c + 'Knee'];
        if (q[c + 'Hip'] > -30) { this.ajuste(h, pied(c), 0.3); continue; }
        for (let i = 0; i < 16 && this.bas(pied(c)) < this.sol + 0.01; i++) g.rotation.x = Math.min(2.5, g.rotation.x + 0.07);
        for (let i = 0; i < 8 && this.bas(genou(c)) < this.sol + 0.01; i++) h.rotation.x -= 0.05;
      }
    } else if (id === 'pompes' || id === 'pompes-genoux') {
      const A = id === 'pompes' ? [...pied('l'), ...pied('r')] : [...genou('l'), ...genou('r')], n = id === 'pompes' ? 'lAnk' : 'lKnee';
      b.mains.forEach((o, i) => o.hand.rotation.set((-90 - q.rx - q.spine - (i ? q.rSh + q.rEl : q.lSh + q.lEl)) * D, 0, 0));
      this.equilibre(A, n, b.hands, 'lHand');
    } else if (id === 'crunch' || id === 'russian-twist') { // les pieds à plat
      for (const c of ['l', 'r']) { const x = b.J[c + 'Hip'].rotation.x; for (let i = 0; i < 2; i++) { this.ajuste(b.J[c + 'Hip'], pied(c), 0.5); b.J[c + 'Ank'].rotation.x = -(R.rotation.x + b.J[c + 'Hip'].rotation.x + b.J[c + 'Knee'].rotation.x); } this.ajuste(b.J[c + 'Hip'], pied(c), 0.5); }
    } else if (id === 'pont-fessier' || id === 'hip-thrust') this.equilibre([...pied('l'), ...pied('r')], 'lAnk', [b.haut], 'lSh');
    if (['pont-fessier', 'hip-thrust', 'releves-jambes'].includes(id) || (id === 'crunch' && q.spine < 3)) this.ajuste(b.head, [b.crane], 0.6); // la nuque posée
    else if (id === 'burpees') this.burpee(q);
    R.updateMatrixWorld(true);
    this.contacts(q);
  }

  /** Burpees : les mains se plantent sur le tapis, puis ce sont les pieds qui partent derrière. */
  burpee(q) {
    const b = this.body, R = b.root, V = () => new THREE.Vector3(), k = lisse(30, 58, q.rx + q.spine) * lisse(-40, -62, q.lSh) * (q.lift ? 0 : 1);
    this.plante = k;
    if (k <= 0) return;
    const A = [...b.pieds.l, ...b.pieds.r], plat = 1 - lisse(12, 60, q.rx), portee = (b.L.ua + b.L.fa) * 0.985 + this.sol + 0.02;
    const r0 = R.rotation.x;
    for (let i = 0; i < 7; i++) {
      R.position.y += this.sol - this.bas(A); R.updateMatrixWorld(true);
      const s = b.J.lSh.getWorldPosition(V()), p = b.J.lAnk.getWorldPosition(V()), trop = s.y - portee, d = trop / Math.max(0.35, s.z - p.z);
      if (Math.abs(trop) < 0.004 || (trop < 0 && q.rx < 40)) break;
      R.rotation.x += Math.max(-0.3, Math.min(0.3, d)) * k;
      for (const c of ['lAnk', 'rAnk']) b.J[c].rotation.x -= Math.max(-0.3, Math.min(0.3, d)) * k * plat;
    }
    R.position.y += this.sol - this.bas(A); R.updateMatrixWorld(true);
    R.position.z += (0.36 - b.J.lSh.getWorldPosition(V()).z) * k;
    return r0;
  }

  /** Pendant un déplacement, la barre ou le kettlebell reste dans ses mains. */
  suitMains() {
    if (!this.live.bar && !this.live.kb) return;
    const b = this.body, V = () => new THREE.Vector3(), p = b.J.lHand.getWorldPosition(V()).add(b.J.rHand.getWorldPosition(V())).multiplyScalar(0.5);
    const f = V().set(0, -1, 0).transformDirection(b.J.lEl.matrixWorld).add(V().set(0, -1, 0).transformDirection(b.J.rEl.matrixWorld)); f.x = 0; f.normalize();
    p.addScaledVector(f, 0.076); p.x = 0;
    (this.live.bar || this.live.kb).position.copy(p);
  }

  /** Mains et pieds à leur place exacte : sur la barre, sur la poignée ou à plat sur le sol. */
  contacts(q) {
    const b = this.body, id = this.ex.id, props = this.ex.anim.props || [], V = (x, y, z) => new THREE.Vector3(x, y, z), S = [1, -1];
    const poignets = [b.J.lHand, b.J.rHand].map(h => h.getWorldPosition(V()));
    const milieu = poignets[0].clone().add(poignets[1]).multiplyScalar(0.5);
    const avant = AZ.clone().transformDirection(b.spine.matrixWorld);
    if (this.live.bar) {
      // la barre prolonge les avant-bras
      const f = V(0, -1, 0).transformDirection(b.J.lEl.matrixWorld).add(V(0, -1, 0).transformDirection(b.J.rEl.matrixWorld)); f.x = 0; f.normalize();
      const p = milieu.clone().addScaledVector(f, 0.076); p.x = 0;
      const couche = id === 'developpe-couche', large = couche ? 0.36 : id === 'rowing-barre' ? 0.29 : 0.25;
      if (!couche) p.z = Math.max(p.z, b.root.position.z + 0.1);
      this.live.bar.position.copy(p);
      S.forEach((s, i) => serre(b, i, V(s * large, p.y, p.z), AX, couche ? AZ : V(0, 0, -1), couche ? V(s * 1, -0.5, -0.5) : V(s * 0.5, -0.2, -1)));
    } else if (props.includes('barre-dos')) {
      S.forEach((s, i) => serre(b, i, b.spine.localToWorld(V(s * 0.37, b.L.torso - 0.03, -0.11)), AX, avant, V(s * 0.5, -1, -0.55)));
    } else if (props.includes('barre-hanches')) {
      const n = AZ.clone().transformDirection(b.root.matrixWorld).negate();
      S.forEach((s, i) => serre(b, i, b.root.localToWorld(V(s * 0.3, 0, 0.16)), AX, n, V(s * 1, -0.2, -0.5)));
    } else if (props.includes('barre-traction')) {
      const H = this.ex.anim.H || 2.32;
      b.root.position.z -= milieu.z - 0.02; b.root.updateMatrixWorld(true);
      // les bras portent tout le poids : le corps descend ou monte pour que les mains arrivent juste à la barre
      for (let k = 0; k < 3; k++) { const e = b.J.lSh.getWorldPosition(V()), dx = 0.34 - Math.abs(e.x), r = b.L.ua + b.L.fa - 0.006, h = Math.sqrt(r * r - dx * dx - e.z * e.z), mq = H - 0.07 - e.y - h; if (mq <= 0) break; b.root.position.y += mq; b.root.updateMatrixWorld(true); }
      S.forEach((s, i) => serre(b, i, V(s * 0.34, H, 0), AX, AZ, V(s * 1, -0.6, 0.1)));
    } else if (this.live.kb) {
      const kb = this.live.kb;
      if (id === 'goblet-squat') { // tenu contre la poitrine, une main de chaque côté de la poignée
        const p = b.spine.localToWorld(V(0, b.L.torso * 0.72, b.L.chestD + 0.12));
        kb.position.copy(p); kb.rotation.set(0, 0, 0);
        S.forEach((s, i) => serre(b, i, V(s * 0.062, p.y - 0.034, p.z), AY, V(-s, 0, 0), V(s * 0.55, -1, 0.1)));
      } else { // balancé : le kettlebell prolonge les bras
        const f = V(0, 0, 0); S.forEach((s, i) => f.add(poignets[i]).sub(b.J[(i ? 'r' : 'l') + 'Sh'].getWorldPosition(V()))); f.x = 0; f.normalize();
        const p = milieu.clone().addScaledVector(f, 0.05); p.x = 0;
        kb.position.copy(p); kb.rotation.set(Math.atan2(-f.z, -f.y), 0, 0);
        const n = V(0, f.z, -f.y).multiplyScalar(-1); if (n.z > 0 || (Math.abs(n.z) < 0.05 && n.y > 0)) n.negate();
        S.forEach((s, i) => serre(b, i, V(s * 0.03, p.y, p.z), AX, n, V(s * 0.8, -0.3, -0.6)));
      }
    } else if (id === 'crunch') { // le bout des doigts aux tempes
      S.forEach((s, i) => { bras(b, i, b.head.localToWorld(V(s * 0.205, 0.075, 0.075)), V(s * 1, -0.25, 0.35)); const t = b.head.localToWorld(V(s * 0.12, 0.17, 0.0)); orienteMain(b, i, AZ.clone().transformDirection(b.head.matrixWorld), V(-s, 0, 0).transformDirection(b.head.matrixWorld), t.sub(b.J[(i ? 'r' : 'l') + 'Hand'].getWorldPosition(V())).normalize()); });
    } else if (id === 'russian-twist' || id === 'squat-sumo') { // mains jointes devant la poitrine
      const c = b.spine.localToWorld(V(0, b.L.torso * 0.62, 0.33));
      const lat = AX.clone().transformDirection(b.spine.matrixWorld);
      S.forEach((s, i) => { bras(b, i, c.clone().addScaledVector(lat, s * 0.024), V(s * 1, -0.7, 0)); orienteMain(b, i, AY.clone().transformDirection(b.spine.matrixWorld), lat.clone().multiplyScalar(-s), avant); });
    } else this.auSol(q, poignets);
  }

  /** Pompes, gainage, burpees... : les paumes restent plantées au même endroit pendant tout le mouvement. */
  auSol(q, poignets) {
    const b = this.body, id = this.ex.id, V = (x, y, z) => new THREE.Vector3(x, y, z), S = [1, -1];
    const e = b.L.ponytail ? 0.86 : 1, y = this.sol + 0.0205 * e, main = i => b.J[(i ? 'r' : 'l') + 'Hand'];
    if (['pont-fessier', 'releves-jambes'].includes(id)) { // mains à plat le long du corps
      S.forEach((s, i) => { const w = b.J[(i ? 'r' : 'l') + 'Sh'].getWorldPosition(V()); bras(b, i, V(s * 0.31, y, w.z + 0.47), V(s * 1, 0, 0.12)); orienteMain(b, i, AX, V(0, -1, 0), V(s * 0.1, 0, 1).normalize()); });
      return;
    }
    if (id === 'gainage') { S.forEach((s, i) => { for (let k = 0; k < 2; k++) { orienteMain(b, i, AX, V(0, -1, 0), V(0, 0, 1)); this.ajuste(b.J[(i ? 'r' : 'l') + 'El'], [b.hands[i]], 0.4); } }); return; }
    if (!['pompes', 'pompes-genoux', 'mountain-climbers', 'donkey-kick', 'burpees'].includes(id)) return;
    const burpee = id === 'burpees', pompe = id.startsWith('pompes'), k = burpee ? this.plante : 1;
    if (k < 0.01) return;
    this.ancre ||= {};
    if (pompe) { // les pieds (ou les genoux) ne glissent pas
      const z = b.J['l' + (id === 'pompes' ? 'Ank' : 'Knee')].getWorldPosition(V()).z;
      this.ancre.pied ??= z;
      b.root.position.z += this.ancre.pied - z; b.root.updateMatrixWorld(true);
      poignets.forEach(p => { p.z += this.ancre.pied - z; });
    }
    if (!burpee) this.ancre.mains ??= b.J.lSh.getWorldPosition(V()).z + (pompe ? -0.03 : 0.02);
    const large = pompe ? 0.31 : 0.215;
    S.forEach((s, i) => {
      const but = V(s * large, y, burpee ? 0.38 : this.ancre.mains), h = main(i);
      bras(b, i, poignets[i].clone().lerp(but, k), pompe ? V(s * 0.9, -1, -0.35) : V(s * 0.3, -0.3, -1));
      const libre = h.quaternion.clone();
      orienteMain(b, i, AX, V(0, -1, 0), V(s * 0.12, 0, 1).normalize());
      if (k < 1) { const sol = h.quaternion.clone(); h.quaternion.copy(libre).slerp(sol, k); }
      h.updateMatrixWorld(true);
    });
  }

  frame(now) {
    if (!this.ex) return;
    const dt = Math.min(0.1, Math.max(0, (now - (this.avantT || now)) / 1000));
    this.avantT = now;
    if (this.seq && !this.paused) {
      const s = this.seq;
      s.s += dt * s.rythme;
      if (!s.change && s.s >= s.tChange) { // c'est là qu'il pose ou prend le matériel
        s.change = true; this.seq = null; const q = this.lastQ, pos = etatCorps(this.body);
        this.buildProps(); this.highlight(this.ex.zones || []);
        this.seq = s; this.lastQ = q; melangeCorps(this.body, pos, pos, 1);
      }
      if (s.s >= s.fin) { if (!s.change) { this.seq = null; this.buildProps(); this.highlight(this.ex.zones || []); } this.seq = null; this.tp = 0; }
    } else if (!this.paused) {
      // chaque répétition est un peu différente, et il ralentit doucement avec la fatigue
      const n = Math.floor(this.tp), rep = this.ex.type === 'reps', vie = rep ? 1 + 0.055 * Math.sin(n * 12.9 + 1) - Math.min(0.14, n * 0.011) : 1 + 0.03 * Math.sin(n * 7.7);
      this.tp += dt * this.speed * vie / (this.ex.anim.dur || 2);
    }
    const phase = this.tp % 1;
    if (!this.paused && phase < this.lastPhase) { this.cycles++; this.onCycle && this.onCycle(this.cycles); }
    const beat = Math.floor(this.tp * (this.ex.reps2 ? 2 : 1));
    if (!this.paused && beat > this.beats) { this.beats = beat; this.onBeat && this.onBeat(beat); }
    this.lastPhase = phase;
    this.pose(phase);
    this.alive(now);
    this.gym.update(now);
    const pulse = 0.22 + 0.2 * Math.sin(now / 260);
    for (const m of this.hl) m.material.emissiveIntensity = pulse;
    this.place(this.smooth ? 0.06 : 1);
    this.smooth = true;
    if (this.opts.spin && !this.userTurned) this.yaw += 0.08;
    this.renderer.render(this.scene, this.camera);
  }

  /** Petits gestes de vie : il respire, et quand il parle sa bouche s'ouvre et sa tête accompagne la phrase. */
  alive(now) {
    const b = this.body;
    const s = now / 1000;
    this.talkAmt += ((this.talking ? 1 : 0) - this.talkAmt) * 0.18;
    b.spine.rotation.x += Math.sin(s * 1.9) * 0.006;
    const q = this.lastQ;
    // respiration : la poitrine se gonfle et se dégonfle
    const br = Math.sin(s * 1.7);
    b.chest.scale.set(1, 1, 1 + 0.008 * (1 + br));
    // clignement des yeux, toutes les 2 à 5 secondes
    if (!this.blinkAt || s > this.blinkAt + 0.2) this.blinkAt = s + 2 + Math.random() * 3;
    const bl = s >= this.blinkAt && s < this.blinkAt + 0.14 ? 0.08 : 1;
    for (const m of b.eyes) m.scale.y = m.userData.sy * bl;
    if (q) {
      // le corps cherche son équilibre (debout) : léger balancement
      if (!q.rx && !this.ex.anim.cardio && this.ex.anim.mode !== 'hang') {
        b.root.rotation.z += Math.sin(s * 0.9) * 0.012;
        b.root.rotation.y += Math.sin(s * 0.53) * 0.035;
      }
      // la tête suit le mouvement avec un petit retard (pas comme un robot)
      this.headLag = this.headLag === undefined ? q.spine : this.headLag + (q.spine - this.headLag) * 0.1;
      b.head.rotation.x += (this.headLag - q.spine) * 0.4 * D;
      // effort : les épaules se serrent un peu sur la phase difficile
      const effort = Math.min(1, Math.abs(q.spine - this.headLag) / 12);
      b.head.rotation.x -= effort * 0.05;
    }
    if (b.mouth) {
      const open = this.talkAmt * Math.abs(Math.sin(s * 15.5)) * (0.55 + 0.45 * Math.sin(s * 5.3));
      b.mouth.visible = open > 0.06;
      b.mouth.scale.y = 0.003 + 0.011 * open;
    }
    b.head.rotation.x += this.talkAmt * Math.sin(s * 4.6) * 0.045;
    b.head.rotation.z = this.talkAmt * Math.sin(s * 2.7) * 0.05;
    // il te regarde quand il parle ou quand il change d'exercice
    let y = ((this.yaw + 180) % 360 + 360) % 360 - 180;
    const toi = q && Math.abs(q.rx) < 25 && q.spine < 30 && Math.abs(y) < 110 ? Math.max(this.talkAmt * 0.8, this.seq ? 1 : 0) : 0;
    y = Math.max(-48, Math.min(48, y * 0.75)) * toi;
    this.regard = (this.regard || 0) + (y - (this.regard || 0)) * 0.07;
    b.head.rotation.y = this.regard * D;
  }

  /** Volume balayé par le coach pendant tout l'exercice : c'est lui qu'on cadre, pour ne jamais couper la tête ni les pieds. */
  mesure() {
    const S = this.seq, q = this.lastQ, B = new THREE.Box3(); this.seq = null;
    const n = this.ex.anim.frames.length > 1 || this.ex.anim.cardio ? 10 : 1;
    const f = this.opts.thumb && this.phaseSeule !== undefined ? [this.phaseSeule] : Array.from({ length: n }, (_, i) => i / n);
    for (const ph of f) { this.pose(ph); B.union(bodyBox); }
    this.pose(0); B.max.y += 0.1; // les cheveux
    const m = new THREE.Box3(); this.props.updateMatrixWorld(true); m.setFromObject(this.props);
    if (!m.isEmpty()) { m.min.x = Math.max(m.min.x, -0.62); m.max.x = Math.min(m.max.x, 0.62); m.max.y = Math.min(m.max.y, 2.45); B.union(m); }
    this.volume = B; this.seq = S; this.lastQ = q;
  }

  place(k) {
    const B = tmpBox.copy(this.volume && !this.seq ? this.volume : bodyBox);
    if (this.seq) { B.max.y = Math.max(B.max.y, 1.85); if (this.volume) B.union(this.volume); }
    const c = B.getCenter(new THREE.Vector3());
    if (!Number.isFinite(c.x + c.y + c.z)) return; // image ratée : on garde le cadrage
    // distance juste suffisante pour que les 8 coins du volume tiennent dans la partie libre de l'écran
    const [lw, lh] = this.cadre || [0.86, 0.84], tv = Math.tan(this.camera.fov * D / 2), th = tv * this.camera.aspect, Y = this.yaw * D, P = this.pitch * D;
    let dist = 1.6;
    for (let i = 0; i < 8; i++) {
      const x = (i & 1 ? B.max.x : B.min.x) - c.x, y = (i & 2 ? B.max.y : B.min.y) - c.y, z = (i & 4 ? B.max.z : B.min.z) - c.z;
      const droite = x * Math.cos(Y) - z * Math.sin(Y), av = x * Math.sin(Y) + z * Math.cos(Y), prof = av * Math.cos(P) + y * Math.sin(P), haut = y * Math.cos(P) - av * Math.sin(P);
      dist = Math.max(dist, prof + Math.abs(droite) / (th * lw), prof + Math.abs(haut) / (tv * lh));
    }
    if (!Number.isFinite(this.dist) || !Number.isFinite(this.target.x + this.target.y + this.target.z)) { this.dist = dist; this.target.copy(c); }
    this.target.lerp(c, k);
    this.dist += (dist * this.zoom - this.dist) * k;
    const y = this.yaw * D, p = this.pitch * D;
    this.camera.position.set(
      this.target.x + Math.sin(y) * Math.cos(p) * this.dist,
      this.target.y + Math.sin(p) * this.dist,
      this.target.z + Math.cos(y) * Math.cos(p) * this.dist,
    );
    this.camera.lookAt(this.target);
    // séance plein écran : le coach est décalé pour ne pas passer sous les textes
    const cv = this.canvas, d = this.decale;
    if (d) this.camera.setViewOffset(cv.clientWidth, cv.clientHeight, d[0] * cv.clientWidth, d[1] * cv.clientHeight, cv.clientWidth, cv.clientHeight);
    else if (this.camera.view) this.camera.clearViewOffset();
  }

  start() {
    if (this.running) return;
    this.running = true;
    const loop = now => {
      if (!this.running) return;
      if (this.opts.thumb || this.visible === false || document.hidden || !this.canvas.isConnected) { this.running = false; return; }
      this.frame(now);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  setPaused(p) {
    if (p === this.paused) return;
    this.paused = p;
  }

  /** Dessin 2D d'une étape : le coach seul, détouré, sans la salle. */
  dessin(ex, phase, yaw = 62, muscles = true, seule = false) {
    this.phaseSeule = seule ? phase : undefined;
    const g = this.gym.group.visible, f = this.scene.fog, y = this.yaw, p = this.pitch, z = this.zoom;
    this.gym.group.visible = false; this.scene.fog = null; this.yaw = yaw; this.pitch = 5; this.zoom = 1; this.cadre = [0.94, 0.94];
    this.setExercise(ex);
    this.pose(phase);
    for (const m of this.hl) m.material.emissiveIntensity = muscles ? 0.42 : 0;
    // sur une affiche verte, le matériel vert passe en blanc pour rester visible
    const verts = [];
    if (!muscles) for (const o of [this.props, ...this.body.spine.children, ...this.body.root.children]) if (o === this.props || o.userData.prop) o.traverse(x => { if (x.material?.color?.getHex() === 0x7cff00) { x.material.color.setHex(0xffffff); verts.push(x.material); } });
    this.place(1);
    this.renderer.render(this.scene, this.camera);
    const url = this.canvas.toDataURL('image/png');
    verts.forEach(x => x.color.setHex(0x7cff00));
    Object.assign(this, { yaw: y, pitch: p, zoom: z }); this.gym.group.visible = g; this.scene.fog = f;
    return url;
  }

  /** Image fixe d'un exercice (vignettes de la liste). */
  snapshot(ex, phase) {
    this.setExercise(ex);
    this.pose(phase);
    for (const m of this.hl) m.material.emissiveIntensity = 0.38;
    this.gym.update(1200);
    this.place(1);
    this.renderer.render(this.scene, this.camera);
    return this.canvas.toDataURL('image/png');
  }
}

document.addEventListener('visibilitychange', () => { if (!document.hidden) window.dispatchEvent(new Event('jacksport-wake')); });
