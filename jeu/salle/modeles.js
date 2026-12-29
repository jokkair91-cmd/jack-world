// Outils 3D, textures fabriquées par le code, et voitures.
const lin = c => new THREE.Color(c).convertSRGBToLinear();
const lisse = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const alea = g => () => { g |= 0; g = g + 0x6D2B79F5 | 0; let t = Math.imul(g ^ g >>> 15, 1 | g); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const GEO = {
  s: new THREE.SphereGeometry(1, 20, 14), b: new THREE.BoxGeometry(1, 1, 1), c: new THREE.CylinderGeometry(1, 1, 1, 24),
};
const plat = {}; for (const k in GEO) plat[k] = GEO[k].toNonIndexed();

// Une pièce : [forme, couleur, x,y,z, sx,sy,sz, rx,ry,rz], fusionnées en un maillage
function kit(pieces) {
  const P = [], N = [], C = [], m = new THREE.Matrix4(), nm = new THREE.Matrix3(), v = new THREE.Vector3(), q = new THREE.Quaternion(), e = new THREE.Euler();
  for (const [f, col, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0] of pieces) {
    const g = f.isBufferGeometry ? f : plat[f], p = g.attributes.position, n = g.attributes.normal, c = lin(col);
    m.compose(new THREE.Vector3(x, y, z), q.setFromEuler(e.set(rx, ry, rz)), new THREE.Vector3(sx, sy, sz)); nm.getNormalMatrix(m);
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m); P.push(v.x, v.y, v.z); v.fromBufferAttribute(n, i).applyMatrix3(nm).normalize(); N.push(v.x, v.y, v.z); C.push(c.r, c.g, c.b); }
  }
  return geo(P, N, null, C);
}
function geo(P, N, U, C, I) {
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  if (U) g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); if (C) g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); if (I) g.setIndex(I);
  if (N) g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); else g.computeVertexNormals(); return g;
}
function toile(w, h, f, couleur = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (couleur) t.encoding = THREE.sRGBEncoding; return t; }

// Bruit fractal 512x512 qui se répète sans raccord, base de toutes les matières
const BR = (() => {
  const n = 512, o = new Float32Array(n * n), R = alea(91); let amp = 1, tot = 0;
  for (let f = 4; f <= 256; f *= 2) {
    const gx = new Float32Array(f * f), gy = new Float32Array(f * f); for (let i = 0; i < gx.length; i++) { const a = R() * 6.2832; gx[i] = Math.cos(a); gy[i] = Math.sin(a); } const k = f / n;
    for (let y = 0; y < n; y++) { const fy = y * k, y0 = fy | 0, ty = fy - y0, sy = ty * ty * (3 - 2 * ty), a = (y0 % f) * f, b = ((y0 + 1) % f) * f; for (let x = 0; x < n; x++) { const fx = x * k; let x0 = fx | 0; const tx = fx - x0, sx = tx * tx * (3 - 2 * tx), x1 = (x0 + 1) % f; x0 %= f; const n0 = gx[a + x0] * tx + gy[a + x0] * ty, n1 = gx[a + x1] * (tx - 1) + gy[a + x1] * ty, n2 = gx[b + x0] * tx + gy[b + x0] * (ty - 1), n3 = gx[b + x1] * (tx - 1) + gy[b + x1] * (ty - 1), p = n0 + (n1 - n0) * sx, q = n2 + (n3 - n2) * sx; o[y * n + x] += (p + (q - p) * sy) * amp; } }
    tot += amp; amp *= 0.55;
  }
  for (let i = 0; i < o.length; i++) o[i] = Math.min(1, Math.max(0, o[i] / tot * 2.1 + 0.5)); return o;
})();
const bruit = (x, y) => { x = ((x % 512) + 512) % 512; y = ((y % 512) + 512) % 512; const a = x | 0, b = y | 0, u = x - a, v = y - b, c = (a + 1) & 511, d = ((b + 1) & 511) * 512, e = b * 512; const p = BR[e + a] + (BR[e + c] - BR[e + a]) * u, q = BR[d + a] + (BR[d + c] - BR[d + a]) * u; return p + (q - p) * v; };
const pixels = (g, w, h, f) => { const im = g.createImageData(w, h), d = im.data; for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) { const c = f(x, y); d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = c[3] === undefined ? 255 : c[3]; } g.putImageData(im, 0, 0); };
const relief = (f, force, n = 512) => toile(n, n, g => pixels(g, n, n, (x, y) => { const a = (f(x + 1, y) - f(x - 1, y)) * force, b = (f(x, y + 1) - f(x, y - 1)) * force, l = Math.hypot(a, b, 1); return [127 - a / l * 127, 127 + b / l * 127, 127 + 127 / l]; }), false);

// Voitures. v vitesse, a accélération, m tenue de route, f freinage (sur 5)
const VOITURES = [
  { id: 'panthera', nom: 'Panthera RS', de: 'Coupé sport équilibré', v: 3, a: 4, m: 4, f: 3, col: '#b01014', capot: 0.88, coffre: 0.97, toit: 1.3, cab: 0, aile: 1 },
  { id: 'taureau', nom: 'Taureau 68', de: 'Muscle car, gros moteur', v: 4, a: 5, m: 1, f: 2, col: '#d9770b', capot: 0.97, coffre: 0.99, toit: 1.37, cab: -0.25, aile: 0, bande: '#111216' },
  { id: 'mistral', nom: 'Mistral GT', de: 'Grande routière rapide', v: 5, a: 3, m: 3, f: 2, col: '#0d3f9c', capot: 0.87, coffre: 0.92, toit: 1.29, cab: -0.3, aile: 1 },
  { id: 'eclipse', nom: 'Éclipse X', de: 'Hypercar, basse et nerveuse', v: 5, a: 4, m: 3, f: 1, col: '#1a1c21', capot: 0.83, coffre: 0.95, toit: 1.17, cab: 0.3, aile: 2 },
  { id: 'kaiju', nom: 'Kaiju Turbo', de: 'Japonaise préparée', v: 3, a: 3, m: 5, f: 4, col: '#dfe3e8', capot: 0.89, coffre: 0.99, toit: 1.34, cab: -0.05, aile: 2, bande: '#b01014' },
  { id: 'rallye', nom: 'Rallye 91', de: 'Compacte, freine très tard', v: 2, a: 4, m: 5, f: 5, col: '#0b6b45', capot: 0.93, coffre: 1.12, toit: 1.45, cab: -0.2, aile: 1, bande: '#f3f3ee' },
];
// courbe lisse passant par des points [x, y]
const courbe = p => x => { let i = 0; while (i < p.length - 2 && x > p[i + 1][0]) i++; const t = Math.min(1, Math.max(0, (x - p[i][0]) / (p[i + 1][0] - p[i][0]))), h = p[i + 1][0] - p[i][0], m = j => j <= 0 || j >= p.length - 1 ? (p[Math.min(j + 1, p.length - 1)][1] - p[Math.max(j - 1, 0)][1]) / (p[Math.min(j + 1, p.length - 1)][0] - p[Math.max(j - 1, 0)][0]) : (p[j + 1][1] - p[j - 1][1]) / (p[j + 1][0] - p[j - 1][0]), a = m(i) * h, b = m(i + 1) * h, t2 = t * t, t3 = t2 * t; return p[i][1] * (2 * t3 - 3 * t2 + 1) + a * (t3 - 2 * t2 + t) + p[i + 1][1] * (3 * t2 - 2 * t3) + b * (t3 - t2); };
// peau tendue sur des anneaux de points ; garder(z, j, y) trie les triangles par matière
function peau(anneaux, tris) {
  const P = [], U = [], m = anneaux[0].length, n = anneaux.length, I = []; anneaux.forEach(a => a.forEach(([x, y, z, u, v]) => { P.push(x, y, z); U.push(u, v); }));
  for (let i = 0; i < n - 1; i++) for (let j = 0; j < m - 1; j++) { const a = i * m + j; I.push(a, a + 1, a + m, a + 1, a + m + 1, a + m); }
  const g = geo(P, null, U, null, I), out = tris ? {} : null; if (!tris) return g;
  for (let k = 0; k < I.length; k += 6) { const a = I[k], cl = tris(P[a * 3 + 2] / 2 + P[(a + m) * 3 + 2] / 2, a % m, (P[a * 3 + 1] + P[(a + m) * 3 + 1] + P[a * 3 + 4] + P[(a + m) * 3 + 4]) / 4); (out[cl] = out[cl] || []).push(...I.slice(k, k + 6)); }
  for (const k in out) { const h = g.clone(); h.setIndex(out[k]); out[k] = h; } return out;
}
const ROUES_Z = [1.38, -1.35], NC = 9, NT = 12;
function carrosserie(p) {
  const { capot: h, coffre: q, toit: t, cab: z0 } = p, U = z => (z + 2.36) / 4.72;
  const haut = courbe([[-2.28, q - 0.1], [-2.05, q], [-1.0, q + 0.02], [0.75, h + 0.05], [1.4, h - 0.02], [1.95, h - 0.13], [2.28, h - 0.27]]), large = courbe([[-2.28, 0.84], [-1.9, 0.93], [-1.35, 0.985], [0, 0.93], [1.38, 0.965], [1.9, 0.9], [2.28, 0.72]]);
  const zs = []; for (let z = -2.28; z <= 2.281; z += 0.08) if (!ROUES_Z.some(c => Math.abs(z - c) < 0.46)) zs.push(z); for (const c of ROUES_Z) { for (let a = -90; a <= 90; a += 9) zs.push(c + 0.4195 * Math.sin(a * Math.PI / 180)); zs.push(c - 0.423, c + 0.423, c - 0.45, c + 0.45); } zs.sort((a, b) => a - b);
  const anneau = z => {
    const tp = haut(z), w = large(z), R = []; let bas = 0.2 + 0.05 * lisse(1.6, 2.28, Math.abs(z)), flare = 0;
    for (const c of ROUES_Z) { const d = Math.abs(z - c); if (d <= 0.4197) bas = Math.max(bas, 0.37 + Math.sqrt(Math.max(0, 0.176 - d * d))); flare = Math.max(flare, 1 - lisse(0.3, 0.85, d)); }
    const ep = 0.13 - 0.085 * flare, ys = tp - ep; bas = Math.min(bas, ys - 0.02);
    for (let j = 0; j <= NC; j++) { const y = bas + (ys - bas) * j / NC, k = (y - 0.2) / (ys - 0.2), creux = 0.035 * Math.sin(Math.min(1, k * 1.5) * Math.PI) * (1 - flare); R.push([w * (0.945 + 0.055 * lisse(0, 0.75, k)) - creux + flare * 0.02, y, z, U(z), j / (NC + NT)]); }
    for (let j = 1; j <= NT; j++) { const a = j / NT * Math.PI / 2; R.push([w * Math.pow(Math.max(0, Math.cos(a)), 0.55), ys + ep * Math.pow(Math.sin(a), 0.85), z, U(z), (NC + j) / (NC + NT)]); }
    return [...R, ...R.slice(0, -1).reverse().map(([x, y, a, u, v]) => [-x, y, a, u, v])];
  };
  const bout = (z, s, k, dz) => anneau(z).map(([x, y, , u, v]) => { const yc = 0.46; return [x * k, yc + (y - yc) * k, z + s * dz, u + s * dz * 0.1, v]; });
  const corps = peau([...[[0.001, 0.09], [0.86, 0.085], [0.95, 0.06], [0.985, 0.03]].map(([k, d]) => bout(-2.28, -1, k, d)), ...zs.map(anneau), ...[[0.985, 0.03], [0.95, 0.06], [0.86, 0.085], [0.001, 0.09]].map(([k, d]) => bout(2.28, 1, k, d))]);
  // habitacle
  const za = -1.85 + z0 * 0.5, zf = 1.02 + z0, ht = courbe([[za, haut(za) - 0.03], [za + 0.45, haut(za) + (t - haut(za)) * 0.5], [-0.72 + z0, t - 0.03], [-0.3 + z0, t], [0.08 + z0, t - 0.035], [zf - 0.42, haut(zf) + (t - haut(zf)) * 0.52], [zf, haut(zf) - 0.03]]), B = [];
  for (let i = 0; i <= 44; i++) {
    const z = za + (zf - za) * i / 44, y1 = Math.max(ht(z), haut(z) - 0.03), y0 = haut(z) - 0.06, kk = (y1 - y0) / (t - y0), wb = 0.82 * (1 - 0.18 * lisse(-0.9, -1.9, z)), wh = wb - 0.23 * Math.min(1, kk), ep = Math.min(0.07, (y1 - y0) * 0.5), R = [];
    for (let j = 0; j <= NC; j++) { const f = j / NC; R.push([wb + (wh - wb) * f, y0 + (y1 - ep - y0) * f, z, U(z), f * 0.45]); }
    for (let j = 1; j <= NT; j++) { const a = j / NT * Math.PI / 2; R.push([wh * Math.pow(Math.max(0, Math.cos(a)), 0.42), y1 - ep + ep * Math.sin(a), z, U(z), (NC + j) / (NC + NT)]); }
    B.push([...R, ...R.slice(0, -1).reverse().map(([x, y, a, u, v]) => [-x, y, a, u, v])]);
  }
  const m = 2 * (NC + NT), cab = peau(B, (z, j, y) => { const k = Math.min(j, m - 1 - j); if (k >= NC - 1 && k <= NC + 2) return 'peint'; if (z > -0.78 + z0 && z < 0.14 + z0 && k > NC) return 'peint'; if (k < NC && Math.abs(z + 0.42 - z0) < 0.06) return 'noir'; if (k < NC && z < -1.05 + z0 * 0.6) return 'peint'; return 'verre'; });
  return { corps, cab, haut };
}
const peinture = p => toile(1024, 512, (g, W, H) => {
  const X = z => (z + 2.36) / 4.72 * W, Y = v => H - v * H, z0 = p.cab, L = (a, w = 3, c = 'rgba(0,0,0,.72)') => { g.strokeStyle = c; g.lineWidth = w; g.lineJoin = 'round'; g.beginPath(); a.forEach(([z, v], i) => i ? g.lineTo(X(z), Y(v)) : g.moveTo(X(z), Y(v))); g.stroke(); };
  g.fillStyle = p.col; g.fillRect(0, 0, W, H); if (p.bande) { g.fillStyle = p.bande; g.fillRect(X(-2.1), Y(0.95), X(2.15) - X(-2.1), H * 0.13); }
  g.fillStyle = '#0c0d0f'; g.fillRect(0, Y(0.035), W, H);
  const a = 0.62 + z0, b = -0.55 + z0; L([[a + 0.06, 0.47], [a, 0.3], [a - 0.05, 0.09], [b + 0.1, 0.09], [b - 0.05, 0.25], [b - 0.02, 0.47]]); // portière
  g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(X(b + 0.08), Y(0.345), 34, 9); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(X(b + 0.08), Y(0.35), 34, 3);
  L([[0.95 + z0 * 0.4, 0.99], [0.98 + z0 * 0.4, 0.6], [1.9, 0.62], [2.12, 0.99]]); L([[-1.75, 0.99], [-1.75, 0.6], [-2.2, 0.6]]); L([[1.95, 0.36], [1.92, 0.05]], 2); L([[-1.93, 0.4], [-1.92, 0.05]], 2);
});
const MATS = {
  verre: new THREE.MeshStandardMaterial({ color: lin('#0b0f13'), metalness: 0.55, roughness: 0.04, envMapIntensity: 1.1 }),
  noir: new THREE.MeshStandardMaterial({ color: lin('#121316'), roughness: 0.55, metalness: 0.1 }),
  gomme: new THREE.MeshStandardMaterial({ color: lin('#17181a'), roughness: 0.88 }),
  jante: new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.9, roughness: 0.26 }),
  detail: new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0.35, roughness: 0.35 }),
  phare: new THREE.MeshStandardMaterial({ color: lin('#dfe8f0'), emissive: lin('#fff4dc'), emissiveIntensity: 0.55, roughness: 0.05, metalness: 0.4 }),
  feu: new THREE.MeshStandardMaterial({ color: lin('#8a0808'), emissive: lin('#ff1a10'), emissiveIntensity: 0.35, roughness: 0.15 }),
  stop: new THREE.MeshBasicMaterial({ color: '#ff3a26', toneMapped: false }),
};
const pneuGeo = (() => { const r = [[0.29, -0.13], [0.36, -0.155], [0.42, -0.15], [0.447, -0.12], [0.45, 0], [0.447, 0.12], [0.42, 0.15], [0.36, 0.155], [0.29, 0.13]]; const g = new THREE.LatheGeometry(r.map(a => new THREE.Vector2(...a)), 36); g.rotateZ(Math.PI / 2); return g; })();
const janteGeo = (() => { const o = [['c', '#3b3d42', 0, 0, 0, 0.21, 0.12, 0.21, 0, 0, 1.571]]; const cer = new THREE.TorusGeometry(0.3, 0.022, 8, 36).toNonIndexed(); cer.rotateY(1.571); for (const s of [-0.135, 0.135]) o.push([cer, '#c4c9d1', s]); for (const s of [-1, 1]) { o.push(['c', '#aab0b9', s * 0.115, 0, 0, 0.055, 0.05, 0.055, 0, 0, 1.571]); for (let i = 0; i < 10; i++) { const a = (i >> 1) / 5 * 6.283 + (i & 1 ? 0.13 : -0.13); o.push(['b', '#b9bec7', s * 0.11, Math.cos(a) * 0.165, Math.sin(a) * 0.165, 0.035, 0.27, 0.034, a]); } } return kit(o); })();
const PEINT = {};
function fabriquerVoiture(p) {
  const M = PEINT[p.id] || (PEINT[p.id] = (() => { const { corps, cab, haut } = carrosserie(p); return { corps, cab, haut, mat: new THREE.MeshPhysicalMaterial({ map: peinture(p), metalness: 0.3, roughness: 0.4, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 0.8, side: THREE.DoubleSide }), det: null }; })());
  const g = new THREE.Group(), co = new THREE.Group(), { haut } = M, q = p.coffre, h = p.capot, z0 = p.cab, aj = (geom, mat, omb = true) => { const m = new THREE.Mesh(geom, mat); m.castShadow = omb; m.receiveShadow = true; co.add(m); return m; };
  aj(M.corps, M.mat); aj(M.cab.peint, M.mat); aj(M.cab.verre, MATS.verre); aj(M.cab.noir, MATS.noir, false);
  if (!M.det) {
    const D = [['b', '#0b0c0e', 0, 0.42, 0, 1.42, 0.42, 4.2], ['b', '#0b0c0e', 0, 0.2, 0, 1.7, 0.06, 4.3], ['b', '#08090a', 0, 0.36, 2.345, 1.02, 0.15, 0.05], ['b', '#1b1d21', 0, 0.36, 2.37, 1.0, 0.012, 0.02], ['b', '#1b1d21', 0, 0.33, 2.37, 1.0, 0.012, 0.02], ['b', '#1b1d21', 0, 0.39, 2.37, 1.0, 0.012, 0.02], ['b', '#0b0c0e', 0, 0.2, 2.14, 1.3, 0.03, 0.42],
      ['b', '#0b0c0e', 0, 0.3, -2.33, 1.35, 0.17, 0.1], ['b', '#e9e9e4', 0, 0.5, -2.375, 0.5, 0.115, 0.012]];
    for (const s of [-1, 1]) { for (const z of ROUES_Z) D.push(['c', '#050506', s * 0.7, 0.375, z, 0.405, 0.34, 0.405, 0, 0, 1.571]); for (const x of [0.5, 0.62]) D.push(['c', '#b4b8bf', s * x, 0.29, -2.38, 0.05, 0.14, 0.05, 1.571], ['c', '#050505', s * x, 0.29, -2.452, 0.04, 0.004, 0.04, 1.571]); D.push(['b', '#0b0c0e', s * 0.9, 0.2, 0.01, 0.12, 0.09, 1.72], ['b', '#0b0c0e', s * 0.86, haut(0.55 + z0) + 0.06, 0.5 + z0, 0.2, 0.03, 0.05]); for (const x of [-0.3, 0, 0.3]) if (s > 0) D.push(['b', '#0b0c0e', x, 0.25, -2.36, 0.025, 0.14, 0.12]); }
    if (p.aile === 2) D.push(['b', '#101114', 0, q + 0.24, -2.08, 1.74, 0.035, 0.34, 0.12], ['b', '#101114', -0.87, q + 0.24, -2.08, 0.025, 0.16, 0.38], ['b', '#101114', 0.87, q + 0.24, -2.08, 0.025, 0.16, 0.38], ['b', '#101114', -0.5, q + 0.1, -2.04, 0.035, 0.28, 0.16], ['b', '#101114', 0.5, q + 0.1, -2.04, 0.035, 0.28, 0.16]);
    M.det = kit(D); const mi = []; for (const s of [-1, 1]) mi.push(['s', p.col, s * 1.0, haut(0.55 + z0) + 0.1, 0.5 + z0, 0.13, 0.075, 0.085]); if (p.aile === 1) mi.push(['s', p.col, 0, q + 0.025, -2.14, 0.8, 0.05, 0.17, -0.22]); M.miroirs = kit(mi); M.matC = new THREE.MeshPhysicalMaterial({ vertexColors: true, metalness: 0.3, roughness: 0.4, clearcoat: 1, clearcoatRoughness: 0.05, envMapIntensity: 0.8 });
    M.phares = kit([-1, 1].map(s => ['s', '#fff', s * 0.56, haut(2.08) - 0.03, 2.08, 0.2, 0.035, 0.12, 0.36, s * 0.4, s * -0.16])); M.feux = kit([-1, 1].flatMap(s => [['b', '#fff', s * 0.52, q - 0.21, -2.35, 0.5, 0.075, 0.05, 0, s * 0.1]])); M.stops = kit([-1, 1].map(s => ['b', '#fff', s * 0.52, q - 0.21, -2.385, 0.46, 0.05, 0.02, 0, s * 0.1]));
  }
  aj(M.det, MATS.detail); aj(M.miroirs, M.matC); aj(M.phares, MATS.phare, false); aj(M.feux, MATS.feu, false); const stop = aj(M.stops, MATS.stop, false); stop.visible = false; g.add(co);
  // Pilote visible derrière le pare-brise : silhouette légère, avec casque et
  // petites oreilles différentes selon la voiture, sans ajouter de corps JSON.
  const pilote = new THREE.Group(), pcol = { panthera: '#b84b28', taureau: '#d4a83f', mistral: '#2a6f97', eclipse: '#ba4a52', kaiju: '#4f8a3c', rallye: '#d7e0e8' }[p.id] || '#c58b5d';
  const troncP = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.16, 0.42, 7), new THREE.MeshStandardMaterial({ color: lin(pcol), roughness: 0.7 })); troncP.position.set(0, 1.02, 0.52); pilote.add(troncP);
  const teteP = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), new THREE.MeshStandardMaterial({ color: lin('#c58b5d') })); teteP.position.set(0, 1.32, 0.52); pilote.add(teteP);
  const casque = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 5, 0, 6.283, 0, 1.8), new THREE.MeshStandardMaterial({ color: lin(p.col), metalness: 0.25, roughness: 0.4 })); casque.position.set(0, 1.37, 0.52); pilote.add(casque);
  for (const x of [-0.1, 0.1]) { const oreille = new THREE.Mesh(new THREE.ConeGeometry(0.045, 0.12, 5), new THREE.MeshStandardMaterial({ color: lin(pcol) })); oreille.position.set(x, 1.46, 0.52); pilote.add(oreille); }
  co.add(pilote);
  const roues = [[-0.79, 0.375, 1.38], [0.79, 0.375, 1.38], [-0.8, 0.375, -1.35], [0.8, 0.375, -1.35]].map(a => { const piv = new THREE.Group(), r = new THREE.Group(); r.scale.set(0.95, 0.83, 0.83); const n = new THREE.Mesh(pneuGeo, MATS.gomme); n.castShadow = true; r.add(n, new THREE.Mesh(janteGeo, MATS.jante)); piv.position.set(...a); piv.add(r); g.add(piv); return { piv, r }; });
  return { g, corps: co, stop, roues };
}
