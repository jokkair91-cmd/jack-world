// Personnages articulés : chargement, matières, poses et cinématique inverse.
const PAL = {
  //        peau      peau2     crin      haut      bas       bande     cuir      metal     noir      blanc     rose      corne     bouche    accent
  malik:  ['#b07a3a','#dcb981','#4a2412','#7a1c1c','#5c1519','#c79a3c','#4a2f1e','#b8904a','#15100e','#f2ead8','#8a4a42','#e8dcc0','#5a1c1c','#8c1a1a'],
  bako:   ['#1d1c22','#2a2930','#111014','#2b2f45','#22252f','#7c1f33','#1d1a1a','#8a8f9a','#0a0a0c','#d8d8dc','#4a3338','#d8d0c0','#3a1416','#7c1f33'],
  moussa: ['#8d8078','#d9cbbc','#6f6259','#2f6a4c','#4c3d30','#b5432e','#5b3a22','#b9a067','#1c1614','#f4eee2','#c88a84','#efe6d2','#6a2a2a','#b5432e'],
  idriss: ['#3f8a3d','#b7cf7c','#2d6a33','#6b2f5c','#2f2440','#d9a93a','#3a2a24','#c9a34e','#1a1614','#f4eee2','#c76a6a','#e6dcc0','#6a2a2a','#1f5f6a'],
  marcel: ['#6d4527','#a67c52','#4a2d18','#3b4a5e','#33302e','#a8752e','#3c2719','#8d949c','#17110e','#f2ead8','#8a4a42','#e9c98a','#5a1c1c','#a8752e'],
  ines:   ['#b5aa9c','#d6cfc4','#a89c8e','#7a2f56','#2c2733','#e3b548','#3b2a26','#c0a050','#1c1614','#f4eee2','#d99a9c','#efe6d2','#6a2a2a','#e3b548'],
  oscar:  ['#2c2f3a','#e0b25a','#1c1e26','#5a6680','#3a4054','#c9cfdc','#4a3a2a','#a9b0bc','#111216','#eef0f4','#7a6a60','#e8d6a8','#3a2420','#c9cfdc'],
  gaspard:['#cfc6b6','#ece4d4','#5a5248','#6b7590','#4a5068','#d4b25a','#4a3a2a','#c9b27a','#16151a','#f4f0e8','#8a7a70','#e6c46a','#3a2a24','#d4b25a'],
  awa:    ['#e4e2e6','#f4f2f4','#cfd0da','#4c5a86','#38406a','#aeb8d8','#5a4030','#b0a890','#16151a','#f6f6f8','#e0a8b0','#efe6d2','#6a2a2a','#aeb8d8'],
  faucon: ['#6e7ea6','#e6e2da','#4a5680','#55607e','#3a405a','#e8e4da','#3a3040','#b8bcc8','#121318','#f2f2f4','#8a6a6a','#efe2c0','#5a2a2a','#e8e4da'],
  rodeur: ['#4d5a3c','#7c7b56','#33301f','#3a2c20','#3a2c20','#3a2c20','#4a3322','#77736a','#15130e','#ddd4bc','#6a3a34','#cfc09a','#4a1614','#7a2a1a'],
  colosse:['#5d5a55','#74706a','#3a3835','#4a4744','#4a4744','#4a4744','#3b332c','#6b6660','#1a1917','#ddd4bc','#5a4a44','#3f3a36','#2a1a18','#39c8f0'],
};
// [rugosité, métal, fourrure] par matière
const MATI = [[0.82,0,1],[0.82,0,1],[0.86,0,1],[0.9,0,0],[0.92,0,0],[0.78,0,0],[0.58,0,0],[0.34,0.85,0],[0.4,0,0],[0.5,0,0],[0.62,0,0],[0.42,0,0],[0.4,0,0],[0.75,0,0]];
// corps prêtés en attendant leurs vrais modèles 3D
const CORPS_DE = { oscar: 'bako', gaspard: 'marcel', awa: 'moussa', faucon: 'idriss' };
const CORPS = {}, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
async function chargerCorps(noms) {
  await Promise.all(noms.filter(n => !CORPS[n]).map(async n => {
    const tx = atob((await (await fetch(`persos/${CORPS_DE[n] || n}.json`)).json())[0]), oc = new Uint8Array(tx.length); for (let i = 0; i < tx.length; i++) oc[i] = tx.charCodeAt(i); const b = oc.buffer, dv = new DataView(b), lh = dv.getUint32(0, true), hd = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, lh))), o = 4 + lh, { nv, ni, lo, hi } = hd;
    const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), id = new Uint8Array(nv), ao = new Float32Array(nv), si = new Uint16Array(nv * 4), sw = new Float32Array(nv * 4);
    for (let i = 0; i < nv; i++) { const q = o + i * 16; for (let k = 0; k < 3; k++) { pos[i * 3 + k] = lo[k] + dv.getUint16(q + k * 2, true) / 65535 * (hi[k] - lo[k]); nor[i * 3 + k] = dv.getInt8(q + 6 + k) / 127; } ao[i] = dv.getUint8(q + 9) / 255; id[i] = dv.getUint8(q + 10); si[i * 4] = dv.getUint8(q + 11); si[i * 4 + 1] = dv.getUint8(q + 12); const w = dv.getUint8(q + 13) / 255; sw[i * 4] = w; sw[i * 4 + 1] = 1 - w; }
    const io = o + nv * 16, idx = nv < 65536 ? new Uint16Array(b.slice(io, io + ni * 2)) : new Uint32Array(b.slice(io, io + ni * 4));
    CORPS[n] = { ...hd, pos, nor, id, ao, si, sw, idx, geos: {} };
  }));
}
const matCorps = (() => { let m; return () => { if (m) return m; m = new THREE.MeshStandardMaterial({ vertexColors: true, skinning: true, roughness: 1, metalness: 1 });
  m.onBeforeCompile = s => {
    s.uniforms.uFlash = { value: 0 };
    s.vertexShader = 'attribute vec3 aM; varying vec3 vM; varying vec3 vB;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvM = aM; vB = position;');
    s.fragmentShader = `varying vec3 vM; varying vec3 vB;
float h3(vec3 p){ p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float n3(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.-2.*f); return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }\n` + s.fragmentShader
      .replace('#include <color_fragment>', `#include <color_fragment>
float poilN = n3(vB * vec3(210., 60., 210.)) * .6 + n3(vB * vec3(90., 30., 90.)) * .4; float tis = n3(vB * 420.) * .5 + n3(vB * 26.) * .5;
diffuseColor.rgb *= mix(.74 + tis * .52, .55 + poilN * .9, vM.z);
// Trois paliers de lumière pour un rendu encrage/manga plus lisible sur mobile.
float toonLight = dot(normalize(vNormal), normalize(vec3(-0.45, 0.8, 0.35)));
float toonBand = toonLight > 0.62 ? 1.08 : (toonLight > 0.08 ? 0.86 : 0.62);
diffuseColor.rgb *= toonBand;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(vM.x + (n3(vB * 60.) - .5) * .25, .05, 1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vM.y;')
      .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
{ float a = vM.z > .5 ? poilN : n3(vB * 150.) * (1. - vM.y * .8); vec3 dx = dFdx(vViewPosition), dy = dFdy(vViewPosition); float hx = dFdx(a), hy = dFdy(a); vec3 qa = cross(dy, normal), qb = cross(normal, dx); float dt = dot(dx, qa); vec3 g = sign(dt) * (hx * qa + hy * qb); normal = normalize(abs(dt) * normal + g * (vM.z > .5 ? .0045 : .0016)); }`)
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nfloat bord = pow(1. - clamp(dot(normalize(vViewPosition), normal), 0., 1.), 3.); totalEmissiveRadiance += diffuseColor.rgb * bord * mix(.12, .5, vM.z);');
  }; return m; }; })();
// contour noir façon manga : la même peau, gonflée et vue de dos
const matContour = (() => { let m; return () => { if (m) return m; m = new THREE.MeshBasicMaterial({ color: 0x120c0a, side: THREE.BackSide, skinning: true });
  m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = vec3(position) + normal * 0.012;'); }; return m; }; })();
const irisTex = {}, iris = c => irisTex[c] || (irisTex[c] = toile(128, 128, g => { g.fillStyle = '#b9aea2'; g.fillRect(0, 0, 128, 128); const q = g.createRadialGradient(64, 64, 8, 64, 64, 55); q.addColorStop(0, c); q.addColorStop(0.75, c); q.addColorStop(1, '#1a120c'); g.fillStyle = q; g.beginPath(); g.arc(64, 64, 53, 0, 7); g.fill(); g.strokeStyle = 'rgba(0,0,0,.25)'; for (let i = 0; i < 40; i++) { g.beginPath(); g.moveTo(64 + Math.cos(i * 0.157) * 20, 64 + Math.sin(i * 0.157) * 20); g.lineTo(64 + Math.cos(i * 0.157) * 43, 64 + Math.sin(i * 0.157) * 43); g.stroke(); } g.fillStyle = '#050404'; g.beginPath(); g.arc(64, 64, 24, 0, 7); g.fill(); }));
const oeilGeo = (() => { const g = new THREE.SphereGeometry(1, 18, 14), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) p.getZ(i) > 0 ? u.setXY(i, 0.5 + p.getX(i) * 0.5, 0.5 + p.getY(i) * 0.5) : u.setXY(i, 0.01, 0.01); return g; })();

const paupiere = new THREE.SphereGeometry(1.09, 18, 8, 0, 6.2832, 0, 1.4);
// ---- poses : tableaux de nombres, faciles à mélanger
const CH = { h: 3, hr: 3, cr: 3, te: 3, mg: 3, md: 3, eg: 3, ed: 3, pg: 3, pd: 3, fg: 2, fd: 2, kg: 3, kd: 3 }, OFF = {}; let NP = 0; for (const k in CH) { OFF[k] = NP; NP += CH[k]; }
const NEUTRE = { h: [0, 0, 0], hr: [0, 0, 0], cr: [0, 0, 0], te: [0, 0, 0], mg: [0.22, -0.92, 0.12], md: [-0.22, -0.92, 0.12], eg: [0.6, -0.2, -1], ed: [-0.6, -0.2, -1], pg: [0.13, 0, 0], pd: [-0.13, 0, 0], fg: [0, 0.12], fd: [0, -0.12], kg: [0.12, 0, 1], kd: [-0.12, 0, 1] };
const pose = (o, base) => { const a = base ? Float32Array.from(base) : new Float32Array(NP); for (const k in CH) { const v = o[k] || (base ? null : NEUTRE[k]); if (v) a.set(v, OFF[k]); } return a; };
const melange = (a, b, t, o = new Float32Array(NP)) => { for (let i = 0; i < NP; i++) o[i] = a[i] + (b[i] - a[i]) * t; return o; };
const doux = t => t * t * (3 - 2 * t);
const PC = [-1, 0, 1, 2, 3, 2, 5, 6, 2, 8, 9, 0, 11, 12, 0, 14, 15, 0, 17], _e = new THREE.Euler(0, 0, 0, 'YXZ'), _id = new THREE.Quaternion(), _m = new THREE.Matrix4();
const base3 = (d, pole, q) => { const h = V().crossVectors(d, pole).normalize(), z = V().crossVectors(h, d).normalize(); return q.setFromRotationMatrix(_m.makeBasis(h, d, z)); };

// Accessoires légers, attachés aux os existants. Aucun nouveau corps ni fichier
// .json n'est créé : ces éléments sont uniquement des géométries d'habillage.
const ACCMAT = {};
const accMat = (c, metal = 0) => ACCMAT[c + metal] || (ACCMAT[c + metal] = new THREE.MeshStandardMaterial({ color: lin(c), roughness: metal ? 0.28 : 0.7, metalness: metal, flatShading: true }));
const accBox = (g, s, c, p, r = [0, 0, 0], metal = 0) => { const m = new THREE.Mesh(new THREE.BoxGeometry(...s), accMat(c, metal)); m.position.set(...p); m.rotation.set(...r); g.add(m); return m; };
const accCyl = (g, r, h, c, p, rot = [0, 0, 0], metal = 0, seg = 8) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, seg), accMat(c, metal)); m.position.set(...p); m.rotation.set(...rot); g.add(m); return m; };
function accessoires(p, nom, profil = {}) {
  if (!['joueur', 'rodeur', 'colosse'].includes(nom)) return null; // accessoires des combattants retirés : trop grossiers, à refaire
  const detail = typeof JACK === 'undefined' ? 1 : JACK.detail, flottants = [], tresses = [], sourcils = [];
  const tete = new THREE.Group(), torse = new THREE.Group(), dos = new THREE.Group(); p.os[4].add(tete); p.os[2].add(torse); p.os[2].add(dos);
  const yeux = p.C.yeux || [];
  // Sourcils graphiques : un accent simple qui reste lisible sur petit écran.
  for (const y of yeux) sourcils.push(accBox(tete, [Math.max(0.06, y.r * 0.75), 0.045, 0.025], '#21151a', [y.c[0], y.c[1] + y.r * 0.72, y.c[2] + y.r * 0.82], [0, 0, y.c[0] > 0 ? -0.18 : 0.18]));
  if (nom === 'joueur') {
    const teintes = { lions: '#c9971c', pantheres: '#a3182c', souris: '#12703f', cameleons: '#5b2a86', castors: '#1c4fa0', lapins: '#b01c2e', dragons: '#c53b28', etoiles: '#146b9c', loutres: '#087f8c', forgerons: '#6f2835', tigres: '#ed8b22', ibis: '#b33b34', grues: '#2a6f97', renards: '#b84b28', buffles: '#4d5a48', hiboux: '#3e356b', requins: '#245b78', geckos: '#4f8a3c', masques: '#ba4a52', herons: '#4e6d8b', loups: '#46515f' };
    const maillot = profil.gardien ? '#23262d' : (teintes[profil.equipe] || '#2b89b4'); accBox(torse, [0.46, 0.42, 0.06], maillot, [0, -0.07, 0.2]);
    const oreilles = ['tigres', 'pantheres', 'renards', 'lions', 'hiboux'].includes(profil.equipe) ? '#c58b5d' : '#d5bda9';
    for (const x of [-0.16, 0.16]) { const oreille = new THREE.Mesh(new THREE.SphereGeometry(0.08, detail ? 8 : 5, detail ? 6 : 4), accMat(oreilles)); oreille.scale.set(0.8, 1.25, 0.45); oreille.position.set(x, 0.19, 0); tete.add(oreille); }
    const num = toile(96, 96, g => { g.clearRect(0, 0, 96, 96); g.fillStyle = '#fff'; g.font = 'bold 72px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(profil.numero || 10), 48, 50); });
    const badge = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.18), new THREE.MeshBasicMaterial({ map: num, transparent: true, depthWrite: false })); badge.position.set(0, -0.08, -0.24); torse.add(badge);
    // Petits crampons noirs attachés aux os des jambes : lisibles sans alourdir le modèle.
    for (const i of [13, 16]) if (p.os[i]) accBox(p.os[i], [0.16, 0.08, 0.24], '#111216', [0, -0.08, 0.08], [0.05, 0, 0]);
    if (profil.gardien) { for (const x of [-0.22, 0.22]) { const gant = new THREE.Mesh(new THREE.SphereGeometry(0.1, detail ? 8 : 5, detail ? 6 : 4), accMat('#f5e6bf')); gant.position.set(x, -0.25, 0.05); torse.add(gant); } }
  } else if (nom === 'moussa') {
    const bande = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.035, 6, 14), accMat('#2b89b4')); bande.rotation.x = Math.PI / 2; bande.position.set(0, 0.08, 0.02); tete.add(bande);
    for (const x of [-0.18, 0.18]) { const pan = accBox(tete, [0.12, 0.035, 0.3], '#2b89b4', [x, -0.03, -0.1], [0.2 * Math.sign(x), 0, 0.1 * Math.sign(x)]); flottants.push(pan); }
    const foulard = accBox(torse, [0.28, 0.06, 0.12], '#c43d2f', [0, 0.02, 0.22], [0.1, 0, 0]); flottants.push(foulard);
  } else if (nom === 'bako') {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.29, detail ? 10 : 6, detail ? 7 : 5), accMat('#09090d')); cap.scale.set(1, 1.12, 0.9); cap.position.set(0, 0.05, -0.02); tete.add(cap);
    accCyl(tete, 0.22, 0.06, '#161923', [0, -0.17, 0], [Math.PI / 2, 0, 0]);
    const fourreau = accBox(dos, [0.055, 0.62, 0.055], '#11131a', [0.18, 0.05, -0.28], [0.15, 0.35, -0.45], 1); accCyl(dos, 0.035, 0.22, '#d6b457', [0.18, 0.37, -0.28], [0, 0, 0], 1); flottants.push(fourreau);
  } else if (nom === 'malik') {
    const couronne = accCyl(tete, 0.22, 0.055, '#d4a83f', [0, 0.25, 0], [Math.PI / 2, 0, 0], 1, 10); for (const x of [-0.12, 0, 0.12]) accCyl(tete, 0.035, 0.13, '#f3d16a', [x, 0.34, 0], [0, 0, 0], 1, 6);
    const cape = accBox(torse, [0.58, 0.62, 0.025], '#d43b45', [0, -0.12, -0.28], [0.05, 0, 0]); flottants.push(cape);
    for (const x of [-0.28, 0.28]) { const ep = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), accMat('#e2b94d', 1)); ep.scale.set(1.3, 0.5, 0.8); ep.position.set(x, 0.05, 0); torse.add(ep); }
  } else if (nom === 'ines') {
    const bande = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.035, 6, 14), accMat('#d94b55')); bande.rotation.x = Math.PI / 2; bande.position.set(0, 0.12, 0.03); tete.add(bande);
    for (const x of [-0.16, 0.16]) { const t = accCyl(tete, 0.035, 0.3, '#ad6c55', [x, -0.15, -0.02], [0.1 * Math.sign(x), 0, 0], 0, 6); tresses.push(t); }
    const lance = accCyl(dos, 0.025, 1.15, '#8e633d', [0.23, 0.1, -0.25], [0.15, 0, 0.28], 0, 7); accCyl(dos, 0.07, 0.18, '#d2aa57', [0.23, 0.69, -0.25], [0, 0, 0], 1, 6); flottants.push(lance);
  } else if (nom === 'idriss') {
    const cm = accMat('#5d5878'); cm.side = THREE.DoubleSide; const cap = new THREE.Mesh(new THREE.SphereGeometry(0.31, detail ? 14 : 8, detail ? 8 : 5, Math.PI / 2 + 1.05, Math.PI * 2 - 2.1, 0, Math.PI * 0.62), cm); cap.scale.set(1.08, 1.12, 1.05); cap.position.set(0, 0.06, -0.04); tete.add(cap);
    const sac = accBox(torse, [0.2, 0.24, 0.08], '#6b4c37', [-0.27, -0.08, 0.14], [0.1, 0, -0.2]); flottants.push(sac);
    for (let i = 0; i < (detail ? 4 : 2); i++) { const perle = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 5), accMat('#d6b457', 1)); perle.position.set(0.27, -0.18 + i * 0.09, 0.18); torse.add(perle); }
  } else if (nom === 'marcel') {
    accBox(torse, [0.58, 0.5, 0.08], '#505b68', [0, -0.08, 0.18], [0, 0, 0], 1);
    const col = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.07, 6, 12), accMat('#d9d4c7')); col.rotation.x = Math.PI / 2; col.position.set(0, 0.2, 0); torse.add(col);
    const fleur = new THREE.Mesh(new THREE.CircleGeometry(0.09, 6), accMat('#fffaf0')); fleur.position.set(0, 0.02, 0.25); torse.add(fleur);
    const manche = accCyl(dos, 0.055, 0.42, '#5b3b27', [0.28, -0.02, -0.2], [0, 0, Math.PI / 2], 0, 8); const teteMar = new THREE.Mesh(new THREE.IcosahedronGeometry(0.16, 0), accMat('#aeb7c0', 1)); teteMar.position.set(0.5, -0.02, -0.2); dos.add(teteMar); flottants.push(manche);
  } else if (nom === 'rodeur') {
    const lueur = new THREE.MeshBasicMaterial({ color: '#ff315d', toneMapped: false }); for (const x of [-0.09, 0.09]) { const oeil = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 5), lueur); oeil.position.set(x, 0.02, 0.22); tete.add(oeil); }
    const encre = accBox(torse, [0.16, 0.34, 0.018], '#24102d', [0.12, -0.04, 0.2], [0.2, 0, 0.2]); flottants.push(encre);
  } else if (nom === 'colosse') {
    const fissure = new THREE.MeshBasicMaterial({ color: '#39c8f0', toneMapped: false }); for (const [x, y, z, rz] of [[-0.18, 0.05, 0.23, -0.4], [0.05, -0.08, 0.24, 0.25], [0.2, 0.12, 0.23, 0.55]]) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.3, 0.012), fissure); f.position.set(x, y, z); f.rotation.z = rz; torse.add(f); }
  }
  return { flottants, tresses, sourcils, tete, torse, dos };
}

class Perso {
  constructor(nom, pal = PAL[nom], echelle = 1, profil = {}) {
    const C = CORPS[nom], cle = pal.join(); this.C = C; this.nom = nom; let g = C.geos[cle];
    if (!g) { g = C.geos[cle] = new THREE.BufferGeometry(); const n = C.nv, col = new Float32Array(n * 3), am = new Float32Array(n * 3), pc = pal.map(lin); for (let i = 0; i < n; i++) { const c = pc[C.id[i]], a = 0.25 + 0.75 * C.ao[i], m = MATI[C.id[i]]; col[i * 3] = c.r * a; col[i * 3 + 1] = c.g * a; col[i * 3 + 2] = c.b * a; am.set(nom === 'joueur' || nom === 'colosse' ? [nom === 'joueur' && C.id[i] < 1 ? 0.55 : m[0], nom === 'colosse' ? 0 : m[1], nom === 'joueur' && C.id[i] === 2 ? 1 : 0] : m, i * 3); }
      g.setAttribute('position', new THREE.BufferAttribute(C.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(C.nor, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('aM', new THREE.BufferAttribute(am, 3)); g.setAttribute('skinIndex', new THREE.BufferAttribute(C.si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(C.sw, 4)); g.setIndex(new THREE.BufferAttribute(C.idx, 1)); }
    this.g = new THREE.Group(); this.J = C.J.map(j => V(...j)); this.os = C.J.map(j => { const b = new THREE.Bone(); b.position.set(...j); this.g.add(b); return b; });
    const inv = C.J.map(j => new THREE.Matrix4().makeTranslation(-j[0], -j[1], -j[2])), ms = this.ms = new THREE.SkinnedMesh(g, matCorps()); this.g.add(ms); ms.bind(new THREE.Skeleton(this.os, inv), new THREE.Matrix4()); ms.castShadow = ms.receiveShadow = true; ms.frustumCulled = false; { const ct = this.ct = new THREE.SkinnedMesh(g, matContour()); ct.bind(ms.skeleton, new THREE.Matrix4()); ct.frustumCulled = false; this.g.add(ct); }
    this.yeux = []; for (const y of C.yeux) { const o = new THREE.Mesh(oeilGeo, new THREE.MeshPhysicalMaterial({ map: iris(y.iris), roughness: 0.1, clearcoat: 1, emissive: lin(y.iris), emissiveIntensity: y.lueur ? 1.6 : 0.05 })); o.position.set(...y.c).sub(this.J[4]); o.scale.setScalar(y.r); o.userData.baseScale = y.r; o.rotation.y = y.a; this.os[4].add(o); this.yeux.push(o); const lid = new THREE.Mesh(paupiere, new THREE.MeshStandardMaterial({ color: lin(pal[nom === 'joueur' ? 0 : 8]), roughness: 0.75 })); lid.rotation.set(nom === 'ines' || nom === 'moussa' || nom === 'joueur' ? -0.25 : 0.06, 0, Math.sign(y.c[0]) * (nom === 'joueur' || nom === 'ines' ? 0 : -0.26), 'ZXY'); o.add(lid); }
    this.g.scale.setScalar(echelle); this.e = echelle; const J = this.J, d = (a, b) => J[a].distanceTo(J[b]); this.lb = [d(5, 6), d(6, 7)]; this.lj = [d(11, 12), d(12, 13)]; this.Lb = this.lb[0] + this.lb[1]; this.Lj = this.lj[0] + this.lj[1]; this.cheville = J[13].y;
    this.rb = {}; for (const [a, b, pole] of [[5, 6, [0, 0, -1]], [6, 7, [0, 0, -1]], [8, 9, [0, 0, -1]], [9, 10, [0, 0, -1]], [11, 12, [0, 0, 1]], [12, 13, [0, 0, 1]], [14, 15, [0, 0, 1]], [15, 16, [0, 0, 1]]]) this.rb[a] = base3(J[b].clone().sub(J[a]).normalize(), V(...pole), new THREE.Quaternion()).invert();
    this.pose = pose({}); this.t = Math.random() * 9; this.acc = accessoires(this, nom, profil);
  }
  vec(a, k, v) { return v.set(a[OFF[k]], a[OFF[k] + 1], a[OFF[k] + 2]); }
  expression(etat = 'neutre') {
    const presets = { attaque: [0.28, 1.04], touche: [-0.22, 0.82], victoire: [0.12, 1.08], defaite: [-0.34, 0.76], neutre: [0, 1] };
    const [inclinaison, ouverture] = presets[etat] || presets.neutre;
    this.acc?.sourcils.forEach((b, i) => { b.rotation.x = inclinaison; b.rotation.z = (i ? -1 : 1) * Math.abs(b.rotation.z || 0.18); });
    this.yeux?.forEach(o => { const s = o.userData.baseScale || 1; o.scale.set(s, s * ouverture, s); });
  }
  eul(a, k, q) { const o = OFF[k]; return q.setFromEuler(_e.set(a[o], a[o + 1], a[o + 2], 'YXZ')); }
  // applique une pose ; ondes = balancement de la queue
  poser(a, onde = 0) {
    const { J, os } = this, Q = os.map(b => b.quaternion), P = os.map(b => b.position), t = V(), rel = (p, c) => P[c].copy(J[c]).sub(J[p]).applyQuaternion(Q[p]).add(P[p]), cr = new THREE.Quaternion(), te = new THREE.Quaternion();
    this.pose = a; P[0].copy(J[0]).addScaledVector(this.vec(a, 'h', t), this.Lj); this.eul(a, 'hr', Q[0]); this.eul(a, 'cr', cr); this.eul(a, 'te', te);
    rel(0, 1); Q[1].copy(_id).slerp(cr, 0.45).premultiply(Q[0]); rel(1, 2); Q[2].multiplyQuaternions(Q[0], cr); rel(2, 3); Q[3].copy(_id).slerp(te, 0.45).premultiply(Q[2]); rel(3, 4); Q[4].multiplyQuaternions(Q[2], te);
    const membre = (i, cible, pole, l) => { const S = P[i], d = t.copy(cible).sub(S), L = Math.min(d.length(), (l[0] + l[1]) * 0.997); d.normalize(); const A = (L * L + l[0] * l[0] - l[1] * l[1]) / (2 * L), H = Math.sqrt(Math.max(0, l[0] * l[0] - A * A)), n = pole.clone().addScaledVector(d, -pole.dot(d)); if (n.lengthSq() < 1e-6) n.set(0, 0, i > 10 ? 1 : -1); n.normalize(); const dir = d.clone(), E = S.clone().addScaledVector(dir, A).addScaledVector(n, H), F = S.clone().addScaledVector(dir, L); base3(E.clone().sub(S).normalize(), n, Q[i]).multiply(this.rb[i]); P[i + 1].copy(E); base3(F.clone().sub(E).normalize(), n, Q[i + 1]).multiply(this.rb[i + 1]); P[i + 2].copy(F); };
    for (const [i, m, e] of [[5, 'mg', 'eg'], [8, 'md', 'ed']]) { rel(2, i); const c = this.vec(a, m, V()).multiplyScalar(this.Lb).applyQuaternion(Q[2]).add(P[i]), p = this.vec(a, e, V()).applyQuaternion(Q[2]); membre(i, c, p, this.lb); Q[i + 2].copy(Q[i + 1]); }
    for (const [i, m, e, f] of [[11, 'pg', 'kg', 'fg'], [14, 'pd', 'kd', 'fd']]) { rel(0, i); const c = this.vec(a, m, V()).multiplyScalar(this.Lj); c.y += this.cheville; membre(i, c, this.vec(a, e, V()), this.lj); Q[i + 2].setFromEuler(_e.set(a[OFF[f]], a[OFF[f] + 1], 0, 'YXZ')); }
    rel(0, 17); Q[17].setFromEuler(_e.set(Math.sin(onde * 0.7) * 0.12, Math.sin(onde) * 0.28, 0)).premultiply(Q[0]); rel(17, 18); Q[18].setFromEuler(_e.set(Math.sin(onde * 0.7 - 0.8) * 0.2, Math.sin(onde - 0.9) * 0.45, 0)).premultiply(Q[17]);
    if (this.acc) { this.acc.flottants.forEach((g, i) => { g.rotation.x += Math.sin(onde * 1.8 + i) * 0.008; g.rotation.z += Math.sin(onde * 1.3 + i * 0.7) * 0.012; }); this.acc.tresses.forEach((g, i) => { g.rotation.z = Math.sin(onde * 1.7 + i) * 0.08; }); }
  }
  // position monde d'un os
  ou(i, v = V()) { return this.g.localToWorld(v.copy(this.os[i].position)); }
}
// ---- marche et course, p = phase (0..1), v = 0 marche … 1 sprint
function foulee(p, v, o = {}) {
  const a = p * 6.2832, S = Math.sin(a), C = Math.cos(a), pas = 0.34 + v * 0.38, lev = 0.1 + v * 0.42, jam = (s, c) => { const z = s * pas, y = c > 0 ? c * lev * (0.55 + 0.45 * (s < 0 ? 1.25 : 0.8)) : 0; return [z - 0.04 - v * 0.06, y, c > 0 ? (s < 0 ? 0.9 : -0.3) * v + 0.25 : -0.25 * s]; };
  const g = jam(S, C), d = jam(-S, -C), pen = o.pen ?? (0.06 + v * 0.28), b = 0.35 + v * 0.45;
  return pose({ h: [0, -0.035 - v * 0.07 + Math.abs(C) * (0.02 + v * 0.05), 0], hr: [pen, S * 0.12, C * 0.03], cr: [pen * 0.25, -S * (0.2 + v * 0.25), 0], te: [-pen * 0.9, S * 0.12, 0],
    mg: [0.18, -0.78 + v * 0.3 + Math.max(0, -S) * v * 0.25, -S * b * 0.7 + v * 0.12], md: [-0.18, -0.78 + v * 0.3 + Math.max(0, S) * v * 0.25, S * b * 0.7 + v * 0.12], eg: [0.5, -0.2, -1], ed: [-0.5, -0.2, -1],
    pg: [0.09, g[1], g[0]], pd: [-0.09, d[1], d[0]], fg: [g[2], 0.05], fd: [d[2], -0.05] });
}
