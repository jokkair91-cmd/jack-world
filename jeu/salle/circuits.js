// Circuits : une boucle de points, un relief et un décor par circuit.
const DEMI = 9, MUR = 14.6; // demi-largeur de la route, position des bornes
const CIRCUITS = [
  { id: 'ile', nom: "Tour de l'île", info: 'Plage, palmiers, grandes courbes', relief: 5,
    pts: [[0, 0], [0, 110], [30, 190], [110, 215], [185, 180], [190, 105], [130, 60], [120, -5], [180, -60], [170, -140], [90, -170], [10, -140], [-5, -70]],
    ciel: ['#2f9fd8', '#c9eef5'], brume: '#c3ebf2', sol: '#58b558', sol2: '#f1dda0', bas: '#6cc566', route: '#646a76', lum: ['#ffffff', '#8fb27a', 0.72, '#fff0cf', 0.7] },
  { id: 'canyon', nom: 'Canyon rouge', info: 'Coucher de soleil, virages serrés', relief: 9,
    pts: [[0, 0], [0, 120], [-45, 195], [-135, 210], [-195, 155], [-160, 85], [-85, 65], [-75, 0], [-135, -45], [-215, -70], [-215, -150], [-130, -190], [-45, -165], [-5, -85]],
    ciel: ['#d9583a', '#ffd9a0'], brume: '#fbcb95', sol: '#dd9a5c', sol2: '#b85c34', bas: '#e4a86b', route: '#6e5d5a', lum: ['#ffe9d0', '#a8603a', 0.75, '#ffc98a', 0.65] },
  { id: 'ville', nom: 'Minuit en ville', info: 'Lumières, longues lignes droites', relief: 0,
    pts: [[0, 0], [0, 110], [5, 195], [65, 245], [135, 210], [145, 130], [205, 85], [285, 100], [345, 50], [335, -35], [255, -70], [160, -55], [100, -95], [95, -165], [45, -210], [0, -165], [-3, -80]],
    ciel: ['#0c1233', '#4a3f86'], brume: '#2c2a5c', sol: '#2c3150', sol2: '#2c3150', bas: '#3a4068', route: '#474c64', lum: ['#b9c4ff', '#5a4f8a', 0.85, '#cfd8ff', 0.5] },
];
function preparer(C) {
  if (C.S) return C;
  const courbe = new THREE.CatmullRomCurve3(C.pts.map(p => new THREE.Vector3(p[0], 0, p[1])), true, 'centripetal');
  courbe.arcLengthDivisions = 1200;
  const N = Math.round(courbe.getLength() / 2.5), P = courbe.getSpacedPoints(N).slice(0, N);
  C.N = N; C.pas = courbe.getLength() / N;
  C.h = (x, z) => C.relief * (Math.sin(x * 0.021 + 1) * Math.cos(z * 0.024) + 0.35 * Math.sin(x * 0.043 - z * 0.031));
  C.S = P.map((p, i) => { const a = P[(i + N - 1) % N], b = P[(i + 1) % N], l = Math.hypot(b.x - a.x, b.z - a.z), tx = (b.x - a.x) / l, tz = (b.z - a.z) / l; return { x: p.x, z: p.z, tx, tz, nx: -tz, nz: tx }; });
  C.S.forEach((s, i) => { const b = C.S[(i + 4) % N], a = C.S[(i + N - 4) % N]; let d = Math.atan2(b.tx, b.tz) - Math.atan2(a.tx, a.tz); d = Math.atan2(Math.sin(d), Math.cos(d)); s.c = -d / (8 * C.pas); }); // courbure, + = droite
  C.boite = P.reduce((b, p) => [Math.min(b[0], p.x), Math.min(b[1], p.z), Math.max(b[2], p.x), Math.max(b[3], p.z)], [1e9, 1e9, -1e9, -1e9]);
  C.pos = (i, d) => { const s = C.S[((Math.round(i) % N) + N) % N]; return [s.x + s.nx * d, s.z + s.nz * d]; };
  C.dist = (x, z) => { let m = 1e9; for (const s of C.S) { const a = s.x - x, b = s.z - z, q = a * a + b * b; if (q < m) m = q; } return Math.sqrt(m); };
  return C;
}


let RENDU = null; // moteur de rendu, fourni par app.js
const RVB = c => { const k = new THREE.Color(c); return [k.r * 255, k.g * 255, k.b * 255]; };
const ombreMat = new THREE.MeshBasicMaterial({ color: '#000', transparent: true, opacity: 0.25, depthWrite: false });
const REGL = { // ciel, soleil et matières de chaque circuit
  ile: { zen: '#2368b4', hor: '#c5dcec', nua: ['#ffffff', '#93a5b8'], couv: 0.5, sol: [0.55, 0.62, -0.45], teinte: '#fff0d6', force: 2.5, amb: 0.95, brume: '#c0d6e6', herbe: ['#46622a', '#6d8238'], terre: '#c9b384' },
  canyon: { zen: '#48628f', hor: '#f3c08c', nua: ['#ffdcb4', '#a87468'], couv: 0.56, sol: [-0.72, 0.34, 0.5], teinte: '#ffc487', force: 2.7, amb: 0.85, brume: '#e6b88e', herbe: ['#a8703f', '#bd8850'], terre: '#96512f' },
  ville: { zen: '#060a18', hor: '#33324f', nua: ['#3a3b56', '#12142a'], couv: 0.5, sol: [0.4, 0.7, 0.4], teinte: '#9db4ff', force: 0.5, amb: 1.25, brume: '#1d1e33', herbe: ['#2b2e33', '#383b40'], terre: '#303338' },
};
function cielTexture(C, E, R, reflet) {
  const zen = RVB(E.zen), hor = RVB(E.hor), n1 = RVB(E.nua[0]), n2 = RVB(E.nua[1]), s = new THREE.Vector3(...E.sol).normalize(), nuit = C.id === 'ville', ter = RVB(E.herbe[0]), W = 1536, H = 768;
  return toile(W, H, g => {
    pixels(g, W, H, (x, y) => {
      const el = (0.5 - (y + 0.5) / H) * Math.PI, az = ((x + 0.5) / W - 0.5) * 2 * Math.PI, ce = Math.cos(el), dx = ce * Math.cos(az), dy = Math.sin(el), dz = ce * Math.sin(az); // convention equirectangulaire de three
      if (dy < -0.02) { const k = lisse(-0.02, -0.25, dy); return hor.map((c, i) => c + (ter[i] * 0.7 - c) * k); }
      const h = Math.pow(1 - Math.max(0, dy), 3.2), so = Math.max(0, dx * s.x + dy * s.y + dz * s.z), halo = nuit ? 0 : Math.pow(so, 9) * 0.3 + Math.pow(so, 90) * 0.55; let c = zen.map((z, i) => z + (hor[i] - z) * h);
      const px = dx / (dy + 0.13) * 70, pz = dz / (dy + 0.13) * 70, d = bruit(px + 40, pz) * 0.62 + bruit(px * 2.9, pz * 2.9 + 90) * 0.28 + bruit(px * 7, pz * 7) * 0.1, a = lisse(E.couv, E.couv + 0.2, d) * lisse(0.015, 0.16, dy) * 0.93;
      if (a > 0) { const l = bruit(px + 40 + s.x * 9, pz + s.z * 9), k = Math.min(1, Math.max(0, 0.5 + (d - l) * 1.7 + (1 - d) * 0.5)); c = c.map((v, i) => v + (n2[i] + (n1[i] - n2[i]) * k - v) * a); }
      c = c.map((v, i) => v + (255 - v) * halo * (i ? i > 1 ? 0.62 : 0.88 : 1)); if (!nuit && so > 0.99965) return [255, 252, 240]; return c;
    });
    if (nuit) { for (let i = 0; i < 700; i++) { g.fillStyle = `rgba(220,228,255,${0.2 + R() * 0.6})`; g.fillRect(R() * W, Math.pow(R(), 0.8) * H * 0.42, 1.2, 1.2); } if (reflet) for (let i = 0; i < 260; i++) { g.fillStyle = R() > 0.3 ? 'rgba(255,205,130,.95)' : 'rgba(160,205,255,.9)'; g.fillRect(R() * W, H * (0.36 + R() * 0.13), 4 + R() * 12, 3 + R() * 7); } }
  });
}
const MATIERE = {};
const matiere = () => {
  if (MATIERE.sol) return MATIERE; const M = MATIERE;
  const q = alea(77); M.sol = toile(512, 512, g => pixels(g, 512, 512, (x, y) => { const b = bruit(x, y), f = bruit(x * 4 + 9, y * 4), k = 150 + (b - 0.5) * 34 + (f - 0.5) * 60 + (q() - 0.5) * 70; return [k, k, k * 0.96]; }));
  M.solN = relief((x, y) => bruit(x * 2, y * 2) + bruit(x * 5, y * 5) * 0.3, 2.6);
  M.asphN = relief((x, y) => bruit(x * 9, y * 9), 1.6);
  M.touffe = toile(256, 128, (g, W, H) => { const R = alea(4); g.lineCap = 'round'; for (let i = 0; i < 130; i++) { const x = 20 + R() * 216, l = 40 + R() * 80, d = (R() - 0.5) * 50, v = 130 + R() * 100, gr = g.createLinearGradient(0, H, 0, H - l); gr.addColorStop(0, `rgb(${v * 0.6},${v * 0.6},${v * 0.5})`); gr.addColorStop(1, `rgb(${v},${v},${v * 0.85})`); g.strokeStyle = gr; g.lineWidth = 2 + R() * 2.4; g.beginPath(); g.moveTo(x, H); g.quadraticCurveTo(x, H - l * 0.6, x + d, H - l); g.stroke(); } });
  M.feuilles = toile(256, 256, g => { const R = alea(8); for (let i = 0; i < 330; i++) { const a = R() * 6.28, r = Math.sqrt(R()) * 108, v = 0.45 + R() * 0.55; g.save(); g.translate(128 + Math.cos(a) * r, 128 + Math.sin(a) * r); g.rotate(R() * 6.28); g.fillStyle = `rgb(${88 * v},${120 * v},${46 * v})`; g.beginPath(); g.ellipse(0, 0, 13, 5.5, 0, 0, 7); g.fill(); g.restore(); } });
  M.palme = toile(128, 512, (g, W, H) => { const R = alea(3); for (let i = 0; i < 74; i++) { const y = H - 6 - i * 6.6, k = i / 74, l = 60 * Math.pow(Math.sin(Math.min(1, k * 1.05 + 0.16) * Math.PI), 0.55); for (const s of [-1, 1]) { const v = 0.6 + R() * 0.45; g.strokeStyle = `rgb(${92 * v},${122 * v},${48 * v})`; g.lineWidth = 5; g.beginPath(); g.moveTo(64, y); g.quadraticCurveTo(64 + s * l * 0.6, y - 12, 64 + s * l, y - 30 + R() * 14); g.stroke(); } } g.strokeStyle = '#8b8d4a'; g.lineWidth = 6; g.beginPath(); g.moveTo(64, H); g.lineTo(64, 14); g.stroke(); });
  M.ecorce = toile(128, 256, g => pixels(g, 128, 256, (x, y) => { const k = 0.55 + bruit(x * 4, y * 0.8) * 0.6 - (y % 32 < 4 ? 0.22 : 0); return [128 * k, 106 * k, 84 * k]; }));
  return M;
};
// géométries végétales : cartes à feuilles
function carte(P, N, U, I, c, ax, ay, n) { const b = P.length / 3; for (const [u, v] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) { P.push(c.x + ax.x * u + ay.x * v, c.y + ax.y * u + ay.y * v, c.z + ax.z * u + ay.z * v); N.push(n.x, n.y, n.z); U.push((u + 1) / 2, v); } I.push(b, b + 1, b + 2, b, b + 2, b + 3); }
const V3 = (x, y, z) => new THREE.Vector3(x, y, z);
function feuillage(boules, nb, taille, R) { const P = [], N = [], U = [], I = []; for (const [x, y, z, r] of boules) for (let i = 0; i < nb; i++) { const n = V3(R() - 0.5, R() * 0.9 - 0.3, R() - 0.5).normalize(), c = n.clone().multiplyScalar(r * (0.55 + R() * 0.45)).add(V3(x, y, z)), ax = V3(R() - 0.5, R() - 0.5, R() - 0.5).cross(n).normalize().multiplyScalar(taille * 0.5), ay = n.clone().lerp(V3(R() - 0.5, R() - 0.5, R() - 0.5), 0.45).cross(ax).normalize().multiplyScalar(taille); carte(P, N, U, I, c.clone().addScaledVector(ay, -0.5), ax, ay, n.clone().add(V3(0, 0.5, 0)).normalize()); } return geo(P, N, U, null, I); }
function palmes(R) { const P = [], N = [], U = [], I = []; for (let f = 0; f < 15; f++) { const a = f * 2.4, mo = 0.75 - (f / 15) * 1.0, L = 3.4 + R() * 0.7, s = V3(-Math.sin(a), 0, Math.cos(a)); let x = 0, y = 0, e = mo; for (let i = 0; i <= 6; i++) { const b = P.length / 3, w = 0.62; for (const k of [-1, 0, 1]) { P.push(0.95 + Math.cos(a) * x + s.x * k * w, 7.6 + y - Math.abs(k) * 0.24, Math.sin(a) * x + s.z * k * w); N.push(Math.cos(a) * 0.3, 0.9, Math.sin(a) * 0.3); U.push((k + 1) / 2, i / 6); } if (i < 6) { I.push(b, b + 1, b + 3, b + 1, b + 4, b + 3, b + 1, b + 2, b + 4, b + 2, b + 5, b + 4); x += Math.cos(e) * L / 6; y += Math.sin(e) * L / 6; e -= 0.34; } } } return geo(P, N, U, null, I); }
function tronc(h, r0, r1, courb) { const g = new THREE.CylinderGeometry(r1, r0, h, 9, 8, true), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = (p.getY(i) + h / 2) / h; p.setX(i, p.getX(i) + courb * k * k); } g.translate(0, h / 2, 0); g.computeVertexNormals(); return g; }
function rocher(gr) { const g = new THREE.IcosahedronGeometry(1, 3), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), k = 0.72 + bruit(x * 34 + gr * 60 + z * 21, y * 34 + z * 27 + 200) * 0.62; p.setXYZ(i, x * k * 1.25, Math.max(-0.4, y * k), z * k); } g.computeVertexNormals(); return g; }
function cactus() { const o = [], b = (x, y, z, r, h) => { const g = new THREE.CylinderGeometry(r, r * 0.92, h, 22, 6).toNonIndexed(), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const a = Math.atan2(p.getZ(i), p.getX(i)), k = 1 + 0.09 * Math.cos(a * 11); p.setX(i, p.getX(i) * k); p.setZ(i, p.getZ(i) * k); } g.computeVertexNormals(); o.push([g, '#56703f', x, y + h / 2, z], ['s', '#56703f', x, y + h, z, r * 1.02, r * 0.9, r * 1.02]); }; b(0, 0, 0, 0.42, 5); for (const [s, y, h] of [[1, 2.1, 1.9], [-1, 1.5, 1.6]]) { b(s * 1.15, y, 0, 0.27, h); o.push(['c', '#4e6739', s * 0.65, y, 0, 0.25, 1.1, 0.25, 0, 0, 1.571], ['s', '#4e6739', s * 1.15, y, 0, 0.27]); } return kit(o); }

function construire(C) {
  preparer(C); if (C.scene) return C.scene;
  const { N, S, h } = C, E = REGL[C.id], M = matiere(), sc = new THREE.Scene(), R = alea(C.id.length * 977 + 5), nuit = C.id === 'ville', ile = C.id === 'ile', can = C.id === 'canyon';
  sc.fog = new THREE.Fog(lin(E.brume), can ? 60 : 70, nuit ? 360 : 520);
  const ct = cielTexture(C, E, R, true), pm = new THREE.PMREMGenerator(RENDU); ct.mapping = THREE.EquirectangularReflectionMapping; sc.environment = pm.fromEquirectangular(ct).texture; pm.dispose();
  const dome = new THREE.SphereGeometry(900, 48, 24); { const p = dome.attributes.position, u = dome.attributes.uv; for (let i = 0; i < p.count; i++) { if (i % 49 === 48) { u.setX(i, 1.0); continue; } } dome.scale(-1, 1, 1); }
  let dt = ct.clone(); if (nuit) dt = cielTexture(C, E, R, false); dt.mapping = THREE.UVMapping; dt.needsUpdate = true; const ciel = new THREE.Mesh(dome, new THREE.ShaderMaterial({ depthWrite: false, uniforms: { t: { value: dt } }, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform sampler2D t;varying vec3 d;void main(){vec3 n=normalize(d);vec2 u=vec2(atan(n.z,n.x)*.15915494+.5,asin(clamp(n.y,-1.,1.))*.31830989+.5);gl_FragColor=vec4(sRGBToLinear(texture2D(t,u,-2.)).rgb,1.);\n#include <tonemapping_fragment>\n#include <encodings_fragment>\n}' })); ciel.renderOrder = -1; ciel.frustumCulled = false; sc.add(ciel); sc.userData.ciel = ciel;
  const L = new THREE.DirectionalLight(lin(E.teinte), E.force), dir = V3(...E.sol).normalize(); L.position.copy(dir).multiplyScalar(120); JACK.ombre(L, 2048); Object.assign(L.shadow.camera, { left: -46, right: 46, top: 46, bottom: -46, near: 1, far: 260 }); L.shadow.bias = -0.0006; L.shadow.normalBias = 0.05; sc.add(L, L.target);
  sc.userData.soleil = (x, y, z) => { const p = 92 / 2048 * 16; x = Math.round(x / p) * p; z = Math.round(z / p) * p; L.target.position.set(x, y, z); L.position.copy(dir).multiplyScalar(120).add(L.target.position); }; sc.userData.soleil(C.S[6].x, 0, C.S[6].z); sc.userData.lumiere = L;
  if (nuit) sc.add(new THREE.HemisphereLight(lin('#8f9ccc'), lin('#8a7350'), 1.15));
  const std = (o) => new THREE.MeshStandardMaterial({ roughness: 0.95, envMapIntensity: E.amb, ...o }), VC = std({ vertexColors: true }), ajoute = (g, m, om = false, rec = true) => { const k = new THREE.Mesh(g, m); k.castShadow = om; k.receiveShadow = rec; sc.add(k); return k; };

  // terrain
  const [x0, z0, x1, z1] = C.boite, MG = 230, n = 130, W = x1 - x0 + 2 * MG, H = z1 - z0 + 2 * MG;
  C.ty = (x, z, d = C.dist(x, z)) => {
    let y = h(x, z) - 0.6 * (1 - lisse(15, 22, d)); const b = bruit(x * 0.9 + 300, z * 0.9 + 300);
    if (ile) y += -lisse(38, 90, d) * (14 + h(x, z)) + lisse(22, 40, d) * (b - 0.5) * 5;
    if (can) { const r = lisse(28, 60, d + (b - 0.5) * 30); y += r * (17 + 26 * b) + lisse(75, 130, d) * 26 * bruit(x * 0.5, z * 0.5); if (r > 0.02) { const p = 5.5, q = y / p; y = (Math.floor(q) + lisse(0.35, 0.9, q - Math.floor(q))) * p * r + y * (1 - r); } }
    return y;
  };
  const tg = new THREE.PlaneGeometry(W, H, n, n); tg.rotateX(-Math.PI / 2); tg.translate((x0 + x1) / 2, 0, (z0 + z1) / 2);
  const tp = tg.attributes.position, tu = tg.attributes.uv, tc = [], h1 = lin(E.herbe[0]), h2 = lin(E.herbe[1]), te = lin(E.terre), sab = lin('#d8c79c'), stra = [lin('#a3542f'), lin('#c47a48'), lin('#8c4429'), lin('#d29a68')];
  for (let i = 0; i < tp.count; i++) { const x = tp.getX(i), z = tp.getZ(i), d = C.dist(x, z), y = C.ty(x, z, d); tp.setY(i, y); tu.setXY(i, x / 11, z / 11); }
  tg.computeVertexNormals(); const tn = tg.attributes.normal;
  for (let i = 0; i < tp.count; i++) { const x = tp.getX(i), z = tp.getZ(i), y = tp.getY(i), b = bruit(x * 1.6, z * 1.6), c = h1.clone().lerp(h2, b); if (ile) c.lerp(sab, 1 - lisse(-3.6, -1.2, y + (b - 0.5) * 2)); if (can) { const p = 1 - lisse(0.72, 0.93, tn.getY(i)); c.lerp(stra[((Math.floor(y / 2.75) % 4) + 4) % 4], p * 0.9).lerp(te, lisse(0.5, 0.8, b) * 0.4); } c.multiplyScalar(1.75); tc.push(c.r, c.g, c.b); }
  tg.setAttribute('color', new THREE.Float32BufferAttribute(tc, 3)); const solMat = std({ map: M.sol, normalMap: M.solN, vertexColors: true, roughness: 1 }); ajoute(tg, solMat);
  if (ile) { const wn = M.solN.clone(); wn.needsUpdate = true; wn.repeat.set(70, 70); const mer = ajoute(new THREE.PlaneGeometry(2600, 2600).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: lin('#0d5f73'), roughness: 0.12, metalness: 0.1, normalMap: wn, normalScale: new THREE.Vector2(0.35, 0.35), transparent: true, opacity: 0.9 })); mer.position.set((x0 + x1) / 2, -5.4, (z0 + z1) / 2); sc.userData.mer = wn; }

  // rubans qui suivent la piste ; cols : [écart, u, hauteur]
  const ruban = (cols, mat, dy, pv = 8, col = null, ou = null, om = false) => {
    const V = [], U = [], I = [], K = [], m = cols.length; for (let i = 0; i <= N; i++) { const s = S[i % N]; cols.forEach(([d, u, e = 0]) => { const x = s.x + s.nx * d, z = s.z + s.nz * d; V.push(x, h(x, z) + dy + e, z); U.push(u, i * C.pas / pv); if (col) { const c = col(i, d, x, z); K.push(c.r, c.g, c.b); } }); }
    for (let i = 0; i < N; i++) if (!ou || ou(i)) for (let j = 0; j < m - 1; j++) { const a = i * m + j; I.push(a, a + 1, a + m, a + 1, a + m + 1, a + m); } if (!I.length) return; mat.side = THREE.DoubleSide; const g = geo(V, null, U, col ? K : null, I); return ajoute(g, mat, om);
  };
  const bas = solMat.clone(); ruban([[-22, -2, -2.4], [-16, -1.45], [-12, -1.09], [-8, -0.73], [0, 0], [8, 0.73], [12, 1.09], [16, 1.45], [22, 2, -2.4]], bas, 0, 11, (i, d, x, z) => { const c = h1.clone().lerp(h2, bruit(x * 1.6, z * 1.6)); if (Math.abs(d) < 12.1) c.lerp(te, 0.45); return c.multiplyScalar(1.75); });
  const asph = toile(1024, 1024, (g, Wd, Hd) => {
    const q0 = alea(31), b0 = nuit ? 60 : can ? 84 : 78; pixels(g, 1024, 1024, (x, y) => { const f = q0(), b = bruit(x * 0.5, y * 0.5), u = Math.abs(x / 1024 - 0.5) * 2, tr = Math.exp(-Math.pow((u - 0.3) / 0.13, 2)) * 0.2; const k = (b0 + (f - 0.5) * 44 + (bruit(x * 3, y * 3) - 0.5) * 9 + (b - 0.5) * 13) * (1 - tr); return [k, k * (can ? 0.96 : 1), k * (can ? 0.92 : 1.02)]; });
    g.strokeStyle = 'rgba(18,18,20,.55)'; g.lineWidth = 3; const q = alea(12); for (let i = 0; i < 6; i++) { let x = q() * Wd, y = q() * Hd; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 9; k++) g.lineTo(x += (q() - 0.5) * 60, y += (q() - 0.3) * 50); g.stroke(); }
    g.fillStyle = 'rgba(235,235,228,.86)'; g.fillRect(44, 0, 11, Hd); g.fillRect(Wd - 55, 0, 11, Hd); for (let i = 0; i < 2; i++) g.fillRect(Wd / 2 - 5, i * Hd / 2, 10, Hd / 5); const p = g.getImageData(0, 0, Wd, Hd); for (let i = 0; i < 26000; i++) { const x = q() < 0.5 ? 44 + q() * 11 | 0 : Wd - 55 + q() * 11 | 0, j = ((q() * Hd | 0) * Wd + x) * 4; p.data[j] = p.data[j + 1] = p.data[j + 2] = b0 + 20; } g.putImageData(p, 0, 0);
  });
  const an = M.asphN.clone(); an.needsUpdate = true; an.repeat.set(9, 9); ruban([[-9.6, 0], [-5, 0.24], [0, 0.5], [5, 0.76], [9.6, 1]], std({ map: asph, normalMap: an, normalScale: new THREE.Vector2(0.3, 0.3), roughness: nuit ? 0.38 : 0.82, metalness: nuit ? 0.1 : 0 }), 0.1, 20);
  const rg = lin('#b3201a'), bl = lin('#e6e3da'), vib = i => { for (let j = -5; j <= 5; j++) if (Math.abs(S[(i + j + N) % N].c) > 0.0125) return true; };
  for (const s of [-1, 1]) for (const k of [0, 1]) ruban([[s * 9.3, 0, 0.0], [s * 9.7, 0.4, 0.07], [s * 10.7, 1, 0.03]], std({ color: k ? rg : bl, roughness: 0.6 }), 0.12, 8, null, i => vib(i) && i % 2 === k);
  // glissières de sécurité
  const acier = new THREE.MeshStandardMaterial({ color: lin('#9da3a8'), metalness: 0.75, roughness: 0.42, envMapIntensity: E.amb });
  for (const s of [-1, 1]) ruban([[s * 15.95, 0, 0.5], [s * 15.83, 0.2, 0.58], [s * 15.95, 0.5, 0.68], [s * 15.83, 0.8, 0.78], [s * 15.95, 1, 0.86]], acier, 0.1, 4, null, null, true);

  const auSol = (mesh, i, d, dy) => { const s = S[((i % N) + N) % N], x = s.x + s.nx * d, z = s.z + s.nz * d; mesh.position.set(x, h(x, z) + dy, z); mesh.rotation.y = Math.atan2(s.tx, s.tz); sc.add(mesh); return mesh; };
  const pente = i => { const a = S[((i - 2) % N + N) % N], b = S[(i + 2) % N]; return -Math.atan2(h(b.x, b.z) - h(a.x, a.z), 4 * C.pas); };
  const damier = new THREE.Mesh(new THREE.PlaneGeometry(18.4, 2.3).rotateX(-Math.PI / 2), std({ map: toile(512, 64, g => { for (let i = 0; i < 32; i++) for (let j = 0; j < 4; j++) { g.fillStyle = (i + j) % 2 ? '#1a1b1e' : '#dcdad2'; g.fillRect(i * 16, j * 16, 16, 16); } }) })); damier.receiveShadow = true; auSol(damier, 0, 0, 0.13).rotation.set(pente(0), damier.rotation.y, 0, 'YXZ');
  // portique en treillis
  const port = new THREE.Group(), T = []; for (const s of [-1, 1]) for (const a of [-0.35, 0.35]) for (const b of [-0.35, 0.35]) T.push(['c', '#b9bdc3', s * 12.2 + a, 4.2, b, 0.06, 9, 0.06]); for (const y of [7.6, 8.6]) for (const b of [-0.35, 0.35]) T.push(['c', '#b9bdc3', 0, y, b, 0.06, 25, 0.06, 0, 0, 1.571]); for (const s of [-1, 1]) for (let y = 0; y < 9; y += 0.9) T.push(['c', '#a5a9af', s * 12.2, y, 0.35, 0.035, 1.1, 0.035, 0, 0, y % 1.8 ? 0.7 : -0.7], ['c', '#a5a9af', s * 12.2, y, -0.35, 0.035, 1.1, 0.035, 0, 0, y % 1.8 ? 0.7 : -0.7]);
  const pt = new THREE.Mesh(kit(T), MATS.jante); pt.castShadow = true; port.add(pt); const panneau = (t, l, fond, enc) => toile(l, 128, (g, w) => { g.fillStyle = fond; g.fillRect(0, 0, w, 128); g.fillStyle = enc; g.font = 'italic 84px "Lilita One", Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(t, w / 2, 68, w - 40); });
  const ban = std({ map: panneau('JACK JEUX', 1024, '#a8261a', '#f5f3ee'), roughness: 0.7 }); if (nuit) { ban.emissive = new THREE.Color('#fff'); ban.emissiveMap = ban.map; ban.emissiveIntensity = 0.7; } for (const r of [0, Math.PI]) { const b = new THREE.Mesh(new THREE.PlaneGeometry(17, 2.1), ban); b.position.set(0, 8.1, r ? -0.42 : 0.42); b.rotation.y = r; b.castShadow = true; port.add(b); } auSol(port, 0, 0, 0);

  // décor instancié
  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), UP = V3(0, 1, 0);
  const semer = (g, liste, mat, om = true, teinte = 0) => { if (!liste.length) return; const m = new THREE.InstancedMesh(g, mat, liste.length); liste.forEach(([x, y, z, r, k, ky = k, kz = k], i) => { m.setMatrixAt(i, M4.compose(V3(x, y, z), Q.setFromAxisAngle(UP, r), V3(k, ky, kz))); if (teinte) { const v = 1 - teinte / 2 + bruit(x * 9, z * 9) * teinte; m.setColorAt(i, new THREE.Color(v * (0.92 + R() * 0.16), v, v * (0.9 + R() * 0.12))); } }); m.frustumCulled = false; m.castShadow = om; m.receiveShadow = true; if (mat.alphaTest && om) m.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: mat.map, alphaTest: mat.alphaTest, side: THREE.DoubleSide }); sc.add(m); return m; };
  const feuille = (map, col = '#ffffff') => { const m = std({ map, alphaTest: 0.4, side: THREE.DoubleSide, color: lin(col), roughness: 0.85, envMapIntensity: E.amb * 1.25 }); m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 geometryNormal = normal;'); }; return m; };
  const bord = (i, d) => { const s = S[i % N], x = s.x + s.nx * d, z = s.z + s.nz * d; return [x, h(x, z), z, Math.atan2(s.tx, s.tz), 1]; };
  const pot = []; for (let i = 0; i < N; i += 1) for (const s of [-1, 1]) if (i % 2 === 0) pot.push(bord(i, s * 16.05)); semer(kit([['b', '#7f858b', 0, 0.45, 0, 0.09, 0.95, 0.13]]), pot, MATS.detail);
  const chev = [[], []]; for (let i = 0; i < N; i += 4) if (Math.abs(S[i].c) > 0.017) { const c = -Math.sign(S[i].c), b = bord(i, c * 17); b[3] += Math.PI + c * 0.45; chev[c > 0 ? 1 : 0].push(b); }
  chev.forEach((l, k) => { const t = std({ side: THREE.DoubleSide, roughness: 0.6, map: toile(256, 128, g => { g.fillStyle = '#e9e7df'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#b3201a'; for (let i = 0; i < 3; i++) { const a = 22 + i * 78, s = k ? -1 : 1, X = u => s > 0 ? a + u : 256 - a - u; g.beginPath(); g.moveTo(X(0), 14); g.lineTo(X(26), 14); g.lineTo(X(60), 64); g.lineTo(X(26), 114); g.lineTo(X(0), 114); g.lineTo(X(34), 64); g.fill(); } }) }); if (nuit) { t.emissive = new THREE.Color('#fff'); t.emissiveMap = t.map; t.emissiveIntensity = 0.35; } semer(new THREE.PlaneGeometry(3.4, 1.5).translate(0, 1.95, 0), l, t); semer(kit([['c', '#6d7278', -1.3, 0.9, -0.05, 0.05, 2, 0.05], ['c', '#6d7278', 1.3, 0.9, -0.05, 0.05, 2, 0.05]]), l, MATS.detail); });
  // panneaux publicitaires maison
  ['JACK STREET', 'JACK RADIO', 'JACK22 STUDIO', 'JACK WORLD', 'JACK BLABLA'].forEach((t, j) => { const l = []; for (let k = 0; k < 4; k++) for (const s of [-1, 1]) { const i = (Math.round((k / 4 + j / 20) * N) + 6) % N; if (Math.abs(S[i].c) < 0.012) { const b = bord(i, s * 16.9); b[3] += -s * Math.PI / 2; l.push(b); } } const m = std({ map: panneau(t, 640, ['#14161a', '#e8e6df', '#a8261a', '#123a6b', '#e8e6df'][j], ['#f1efe8', '#a8261a', '#f1efe8', '#f1efe8', '#14161a'][j]), roughness: 0.6 }); if (nuit) { m.emissive = new THREE.Color('#fff'); m.emissiveMap = m.map; m.emissiveIntensity = 0.45; } semer(new THREE.PlaneGeometry(6.4, 1.28).translate(0, 1.35, 0), l, m); });
  const lieux = (nb, dmin, dmax, k0, k1, ok = () => true) => { const o = []; let e = 0; while (o.length < nb && e++ < nb * 40) { const x = x0 - 120 + R() * (x1 - x0 + 240), z = z0 - 120 + R() * (z1 - z0 + 240), d = C.dist(x, z); if (d < dmin || d > dmax || bruit(x * 1.1 + 77, z * 1.1) < 0.38) continue; const y = C.ty(x, z, d); if (ok(y)) o.push([x, y - 0.15, z, R() * 6.28, k0 + R() * (k1 - k0)]); } return o; };
  const touffes = (nb, col) => { const l = []; for (let i = 0; i < nb; i++) { const s = R() < 0.5 ? -1 : 1, d = 10.9 + Math.pow(R(), 1.3) * 10, j = R() * N, a = S[j | 0], b = S[(j + 1 | 0) % N], t = j % 1, x = a.x + (b.x - a.x) * t + a.nx * d * s, z = a.z + (b.z - a.z) * t + a.nz * d * s; if (d > 14 && d < 16.6 || C.dist(x, z) < 10.6) continue; l.push([x, (d > 17.5 ? Math.max(C.ty(x, z), h(x, z) - 0.4 * (d - 16)) : h(x, z)) - 0.04, z, R() * 6.28, 0.6 + R() * 0.75]); } const P = [], Nn = [], U = [], I = []; for (const a of [0, 1.05, 2.1]) carte(P, Nn, U, I, V3(0, 0, 0), V3(Math.cos(a) * 0.75, 0, Math.sin(a) * 0.75), V3(0, 0.44, 0), V3(0, 1, 0)); semer(geo(P, Nn, U, null, I), l, feuille(M.touffe, col), false, 0.7); };
  if (ile) {
    touffes(12000, '#7d9148'); const ec = std({ map: M.ecorce }), pl = lieux(150, 20, 62, 0.85, 1.4, y => y > -4.2); semer(tronc(7.7, 0.3, 0.17, 0.95), pl, ec); semer(palmes(R), pl, feuille(M.palme, '#eaffc4'), true, 0.4);
    const ar = lieux(150, 23, 60, 0.9, 1.7, y => y > -1.8); semer(tronc(3.6, 0.32, 0.2, 0.15), ar, ec); semer(feuillage([[0, 4.4, 0, 2.1], [1.2, 5.4, 0.5, 1.5], [-1.1, 5.2, -0.5, 1.5]], 26, 1.9, R), ar, feuille(M.feuilles, '#e6ffc8'), true, 0.5); semer(feuillage([[0, 0.5, 0, 0.95], [0.8, 0.35, 0.3, 0.7]], 20, 1.05, R), lieux(260, 18.5, 48, 0.7, 1.7, y => y > -2.6), feuille(M.feuilles, '#e9ffc0'), true, 0.6); semer(rocher(0.3), lieux(60, 24, 80, 0.5, 1.8, y => y > -6.5), std({ map: M.sol, normalMap: M.solN, color: lin('#a39c8f') }));
  }
  if (can) {
    touffes(3400, '#c79a5c'); const rm = std({ map: M.sol, normalMap: M.solN, color: lin('#d48453') }); semer(cactus(), lieux(120, 19, 40, 0.7, 1.35), std({ vertexColors: true, roughness: 0.7 }), true, 0.3); semer(rocher(0.2), lieux(170, 19, 62, 0.5, 2.6), rm, true, 0.3); semer(rocher(0.7), lieux(90, 26, 70, 1.5, 5), rm, true, 0.3); semer(feuillage([[0, 0.35, 0, 0.7]], 16, 0.8, R), lieux(200, 18.5, 40, 0.6, 1.3), feuille(M.feuilles, '#ffdf9a'), true, 0.5);
  }
  if (nuit) {
    const FA = [0, 1, 2].map(k => { const q = alea(50 + k), dessin = lum => (g, w, H2) => { const r = alea(70 + k); g.fillStyle = lum ? '#000' : ['#4a4c52', '#5b5148', '#3c424b'][k]; g.fillRect(0, 0, w, H2); const px = [32, 26, 21][k], py = 32; for (let y = 6; y < H2 - 8; y += py) for (let x = 5; x < w - 8; x += px) { const a = r(), b = r(), v = a > 0.66 ? (b > 0.35 ? `rgb(${255 * (0.55 + b * 0.45)},${206 * (0.55 + b * 0.4)},${140 * (0.5 + b * 0.4)})` : '#a9cdf0') : null; g.fillStyle = lum ? v || '#000' : v || '#12161d'; g.fillRect(x, y, px - 9, py - 12); if (lum && v) { g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x, y, px - 9, (py - 12) * r() * 0.7); } } }; return new THREE.MeshStandardMaterial({ map: toile(256, 512, dessin(false)), emissiveMap: toile(256, 512, dessin(true)), emissive: new THREE.Color('#fff'), emissiveIntensity: 1.0, roughness: 0.55, metalness: 0.15 }); });
    const pris = [], tous = lieux(420, 30, 175, 1, 1); FA.forEach((mat, k) => { const P = [], Nn = [], U = [], I = [], TP = []; for (const [x, , z] of tous.filter((_, i) => i % 3 === k)) { const w = 13 + R() * 9, d = 13 + R() * 9, D = C.dist(x, z), hh = 14 + R() * 26 + (D > 60 ? R() * R() * 70 : 0), r = Math.hypot(w, d) / 2; if (D < r + 19 || pris.some(p => Math.hypot(p[0] - x, p[1] - z) < p[2] + r - 3)) continue; pris.push([x, z, r]); const a = Math.round(R() * 4) * 0.785, ca = Math.cos(a), sa = Math.sin(a), pt2 = (u, v) => [x + u * ca - v * sa, z + u * sa + v * ca], q = [[-w / 2, -d / 2], [w / 2, -d / 2], [w / 2, d / 2], [-w / 2, d / 2]]; for (let f = 0; f < 4; f++) { const [ax, az] = pt2(...q[f]), [bx, bz] = pt2(...q[(f + 1) % 4]), l = f % 2 ? d : w, b = P.length / 3, nx = bz - az, nz = ax - bx, ln = Math.hypot(nx, nz), u = Math.round(l / 2.2) / [8, 10, 12][k], v = Math.round(hh / 3.3) / 16, o = (R() * 16 | 0) / 16; P.push(ax, -1, az, bx, -1, bz, bx, hh, bz, ax, hh, az); for (let i = 0; i < 4; i++) Nn.push(nx / ln, 0, nz / ln); U.push(0, o, u, o, u, o + v, 0, o + v); I.push(b, b + 2, b + 1, b, b + 3, b + 2); } TP.push(['b', '#2a2c31', x, hh + 0.2, z, w + 0.5, 0.8, d + 0.5, 0, -a], ['b', '#35383e', x + 2, hh + 1.6, z, 3.4, 2.4, 3, 0, -a]); } mat.side = THREE.DoubleSide; ajoute(geo(P, Nn, U, null, I), mat); ajoute(kit(TP), MATS.detail); });
    const la = []; for (let i = 4; i < N; i += 10) la.push([...bord(i, 17.4), 1]), la.push(bord(i + 5, -17.4)); la.forEach((b, i) => { b.length = 5; if (i % 2) b[3] += Math.PI; });
    semer(kit([['c', '#3c4046', 0, 4, 0, 0.09, 8, 0.09], ['c', '#3c4046', 1.6, 8.05, 0, 0.06, 3.4, 0.06, 0, 0, 1.45], ['b', '#2b2e33', 3.2, 8.22, 0, 1.1, 0.12, 0.42]]), la, MATS.detail); semer(new THREE.BoxGeometry(0.9, 0.05, 0.32).translate(3.2, 8.14, 0), la, new THREE.MeshBasicMaterial({ color: '#ffe2ad', toneMapped: false }), false);
    const hal = toile(128, 128, g => { const q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,205,130,1)'); q.addColorStop(0.4, 'rgba(255,190,110,.38)'); q.addColorStop(1, 'rgba(255,180,100,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); });
    const fl = semer(new THREE.PlaneGeometry(17, 21).rotateX(-Math.PI / 2).translate(8, 0.2, 0), la, new THREE.MeshBasicMaterial({ map: hal, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false }), false); fl.receiveShadow = false; const V = []; la.forEach(([x, y, z, r]) => V.push(x + Math.cos(r) * 3.2, y + 8.1, z - Math.sin(r) * 3.2)); const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); sc.add(new THREE.Points(pg, new THREE.PointsMaterial({ map: hal, size: 5, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })));
  }
  // Petits spectateurs stylisés au bord du circuit, très peu coûteux et animés
  // par la boucle de course (ils lèvent les bras et se balancent).
  const spectateurs = [], couleurs = ['#d43b45', '#d4a83f', '#2a6f97', '#4f8a3c', '#ba4a52'];
  for (let i = 0; i < 18; i++) { const k = Math.round(i / 18 * C.N), s = i % 2 ? 1 : -1, [x, z] = C.pos(k, s * 19.5), g = new THREE.Group(); g.position.set(x, C.h(x, z) + 0.1, z); g.rotation.y = Math.atan2(C.S[k].tx, C.S[k].tz) + (s > 0 ? Math.PI : 0); const corps = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.18, 0.5, 6), new THREE.MeshStandardMaterial({ color: lin(couleurs[i % couleurs.length]), roughness: 0.8 })); corps.position.y = 0.35; const tete = new THREE.Mesh(new THREE.SphereGeometry(0.15, 7, 5), new THREE.MeshStandardMaterial({ color: lin('#c58b5d'), roughness: 0.9 })); tete.position.y = 0.72; const bras = new THREE.Group(); bras.position.y = 0.53; const b1 = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.35, 5), corps.material); b1.position.x = -0.2; b1.rotation.z = -0.7; const b2 = b1.clone(); b2.position.x = 0.2; b2.rotation.z = 0.7; bras.add(b1, b2); g.add(corps, tete, bras); g.userData.base = g.position.y; g.userData.bras = bras; g.userData.phase = i * 0.7; sc.add(g); spectateurs.push(g); }
  sc.userData.spectateurs = spectateurs;
  return C.scene = sc;
}
