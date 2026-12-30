// Combat un contre un, vu de côté.
const GARDE = pose({ h: [0, -0.13, 0], hr: [0.08, 0.5, 0], cr: [0.12, 0.15, 0], te: [-0.1, -0.55, 0], mg: [0.05, 0.1, 0.62], md: [0.12, 0.02, 0.42], eg: [0.6, -1, -0.2], ed: [-0.6, -1, -0.2], pg: [0.16, 0, 0.3], pd: [-0.2, 0, -0.28], fg: [0, 0.3], fd: [0.15, -0.6] });
const G = o => pose(o, GARDE);
const P = {
  garde: GARDE, garde2: G({ h: [0, -0.17, 0.01], mg: [0.04, 0.08, 0.6], md: [0.12, -0.01, 0.4] }),
  bloc: G({ h: [0, -0.18, -0.06], cr: [0.25, 0.1, 0], te: [0.15, -0.5, 0], mg: [-0.12, 0.3, 0.42], md: [0.2, 0.3, 0.42], eg: [0.3, -1, 0.3], ed: [-0.3, -1, 0.3] }),
  bas: G({ h: [0, -0.5, -0.04], hr: [0.3, 0.4, 0], cr: [0.3, 0.1, 0], te: [-0.45, -0.45, 0], pg: [0.2, 0, 0.28], pd: [-0.24, 0, -0.26], fd: [0.7, -0.5] }),
  basBloc: G({ h: [0, -0.52, -0.08], hr: [0.3, 0.4, 0], cr: [0.4, 0.1, 0], te: [-0.3, -0.45, 0], mg: [-0.1, 0.22, 0.44], md: [0.2, 0.2, 0.42], pg: [0.2, 0, 0.28], pd: [-0.24, 0, -0.26], fd: [0.7, -0.5] }),
  saut: G({ h: [0, 0, 0], hr: [0.15, 0.4, 0], pg: [0.14, 0.42, 0.22], pd: [-0.14, 0.3, -0.12], fg: [0.3, 0.2], fd: [0.7, -0.2] }),
  jabA: G({ h: [0, -0.14, -0.03], cr: [0.08, 0.5, 0], mg: [0.2, 0, 0.3] }), jab: G({ h: [0, -0.13, 0.12], hr: [0.12, 0.15, 0], cr: [0.12, -0.35, 0], te: [-0.1, 0.15, 0], mg: [-0.1, 0.1, 0.99], pg: [0.14, 0, 0.42] }),
  dirA: G({ cr: [0.05, -0.35, 0], md: [-0.1, -0.05, 0.2] }), dir: G({ h: [0, -0.16, 0.16], hr: [0.15, 0.8, 0], cr: [0.12, 0.45, 0], te: [-0.1, -1.1, 0], md: [0.28, 0.1, 0.95], mg: [0.1, 0.05, 0.35], fd: [0.6, 0.3], pg: [0.16, 0, 0.42] }),
  upA: G({ h: [0, -0.4, 0.02], cr: [0.35, -0.3, 0], md: [-0.1, -0.6, 0.25] }), up: G({ h: [0, 0.02, 0.18], hr: [-0.1, 0.8, 0], cr: [-0.2, 0.4, 0], te: [-0.05, -1.0, 0], md: [0.3, 0.85, 0.5], mg: [0.2, -0.3, 0.3], fd: [0.8, 0.2], pg: [0.16, 0, 0.4] }),
  piedA: G({ h: [0, -0.06, 0.04], hr: [-0.05, 0.7, 0], pd: [-0.1, 0.55, 0.25], fd: [0.8, 0], md: [-0.1, -0.2, 0.3] }), pied: G({ h: [0, 0.0, 0.1], hr: [-0.32, 1.15, 0.1], cr: [-0.1, -0.2, 0], te: [0.3, -0.9, 0], pd: [0.02, 0.98, 1.08], kd: [-0.8, 0.5, 0.3], fd: [-0.9, 0.3], mg: [0.3, -0.1, 0.4], md: [-0.4, -0.5, -0.2], pg: [0.1, 0, 0.12], fg: [0, 1.0] }),
  balA: G({ h: [0, -0.55, -0.02], hr: [0.2, 0.3, 0], cr: [0.4, 0, 0], pd: [-0.3, 0.05, 0.1] }), bal: G({ h: [0, -0.6, -0.05], hr: [-0.05, 0.9, 0], cr: [0.3, -0.3, 0], te: [0, -0.6, 0], pd: [0.05, 0.02, 1.15], fd: [-0.5, 0.6], pg: [0.12, 0, 0.05], fg: [0.5, 0.6], mg: [0.4, -0.5, 0.1], md: [-0.4, -0.7, -0.3] }),
  basP: G({ h: [0, -0.46, 0.08], hr: [0.3, 0.1, 0], cr: [0.25, -0.3, 0], te: [-0.4, 0.1, 0], mg: [-0.08, 0.0, 0.99], pd: [-0.24, 0, -0.26], fd: [0.7, -0.5], pg: [0.2, 0, 0.34] }),
  airP: G({ hr: [0.3, 0.3, 0], md: [0.1, -0.45, 0.85], pg: [0.14, 0.45, 0.15], pd: [-0.14, 0.4, -0.15], fd: [0.8, 0] }), airK: G({ hr: [-0.15, 0.8, 0], pd: [0.0, 0.3, 0.95], pg: [0.12, 0.55, 0.1], fd: [-0.4, 0], md: [-0.4, -0.3, -0.3], mg: [0.2, 0, 0.4] }),
  mal: G({ h: [0, -0.1, -0.14], hr: [-0.2, 0.5, 0], cr: [-0.3, 0.2, 0.1], te: [-0.45, -0.3, 0.2], mg: [0.3, -0.2, 0.4], md: [-0.4, -0.3, 0.2] }), malBas: G({ h: [0, -0.24, -0.16], hr: [0.45, 0.4, 0], cr: [0.5, 0.1, 0], te: [0.3, -0.3, 0], mg: [0, -0.4, 0.4], md: [0.1, -0.4, 0.35] }),
  chute: G({ h: [0, -0.3, -0.3], hr: [-1.0, 0.2, 0], cr: [-0.1, 0, 0], te: [0.3, 0, 0], mg: [0.7, 0.2, 0.4], md: [-0.7, 0.2, 0.4], pg: [0.15, 0.6, 0.6], pd: [-0.15, 0.5, 0.65], fg: [-0.8, 0], fd: [-0.8, 0] }), sol: G({ h: [0, -0.88, -0.3], hr: [-1.5, 0, 0], cr: [0.05, 0, 0], te: [0.1, 0.3, 0], mg: [0.75, -0.35, -0.1], md: [-0.75, -0.3, -0.1], pg: [0.2, 0.02, 0.62], pd: [-0.2, 0.02, 0.6], fg: [-1.2, 0.3], fd: [-1.2, -0.3], kg: [0.3, 1, 0.2], kd: [-0.3, 1, 0.2] }),
  gagne: pose({ mg: [0.3, 0.92, 0.1], md: [-0.35, -0.5, 0.1], ed: [-1, 0, -0.4], te: [-0.25, 0, 0], cr: [-0.1, 0, 0] }), croise: pose({ mg: [-0.2, -0.32, 0.4], md: [0.2, -0.28, 0.42], eg: [1, -0.4, 0], ed: [-1, -0.4, 0], te: [-0.1, 0, 0], pg: [0.17, 0, 0.05], pd: [-0.17, 0, -0.05] }),
  charge: G({ h: [0, -0.3, -0.12], hr: [0.1, 0.9, 0], cr: [0.15, 0.4, 0], te: [-0.1, -1.0, 0], mg: [-0.4, -0.35, 0.1], md: [0.0, -0.45, 0.05] }), lance: G({ h: [0, -0.24, 0.16], hr: [0.15, 0.1, 0], cr: [0.15, 0.1, 0], te: [-0.15, 0, 0], mg: [-0.15, 0.05, 0.96], md: [0.15, 0.05, 0.96], pg: [0.18, 0, 0.45], pd: [-0.2, 0, -0.3] }),
  toupie: G({ h: [0, -0.1, 0], hr: [0.1, 0, 0], mg: [1, 0.1, 0], md: [-1, 0.1, 0], pg: [0.05, 0, 0], pd: [-0.95, 0.72, 0.1], kd: [-0.3, 0.4, 0.6] }), frappeA: G({ h: [0, 0.05, 0], cr: [-0.35, 0.1, 0], mg: [-0.1, 0.9, 0.1], md: [0.1, 0.9, 0.1], eg: [1, 0, 0.3], ed: [-1, 0, 0.3] }), frappe: G({ h: [0, -0.42, 0.1], hr: [0.6, 0, 0], cr: [0.6, 0, 0], te: [-0.4, 0, 0], mg: [-0.15, -0.55, 0.75], md: [0.15, -0.55, 0.75], pg: [0.25, 0, 0.3], pd: [-0.25, 0, -0.2] }),
  bond: G({ h: [0, -0.28, 0.2], hr: [0.75, 0.1, 0], cr: [0.2, 0, 0], te: [-0.8, 0, 0], mg: [-0.05, 0.3, 0.9], md: [0.05, 0.1, 0.9], pg: [0.12, 0.1, 0.2], pd: [-0.12, 0.35, -0.75], fd: [1.1, 0] }),
};
// frappes : k = poses clés, h = [début, fin, portée, bas, haut, dégâts, recul, étourdit], m = membre tracé
const COUPS = {
  p1: { d: 0.32, k: [[0, P.jabA], [0.08, P.jab], [0.16, P.jab], [0.32, GARDE]], h: [0.07, 0.15, 1.2, 0.9, 1.75, 5, 2.2, 0.26], m: 7, s: 'p2' },
  p2: { d: 0.36, k: [[0, P.dirA], [0.09, P.dir], [0.18, P.dir], [0.36, GARDE]], h: [0.08, 0.17, 1.3, 0.9, 1.75, 6, 2.6, 0.3], m: 10, s: 'p3' },
  p3: { d: 0.56, k: [[0, P.upA], [0.12, P.upA], [0.22, P.up], [0.34, P.up], [0.56, GARDE]], h: [0.17, 0.3, 1.15, 0.7, 2.2, 10, 3.5, 0.5, 1], m: 10 },
  k1: { d: 0.58, k: [[0, P.piedA], [0.15, P.piedA], [0.25, P.pied], [0.36, P.pied], [0.58, GARDE]], h: [0.2, 0.34, 1.6, 0.8, 1.9, 10, 4.2, 0.38], m: 16 },
  bp: { d: 0.32, k: [[0, P.bas], [0.09, P.basP], [0.17, P.basP], [0.32, P.bas]], h: [0.08, 0.16, 1.25, 0.4, 1.2, 4, 2, 0.24], m: 7, bas: 1 },
  bk: { d: 0.6, k: [[0, P.balA], [0.16, P.balA], [0.26, P.bal], [0.38, P.bal], [0.6, P.bas]], h: [0.21, 0.35, 1.6, 0, 0.5, 8, 2.5, 0.5, 1], m: 16, bas: 1 },
  ap: { d: 0.5, k: [[0, P.saut], [0.1, P.airP], [0.5, P.airP]], h: [0.08, 0.4, 1.15, -0.5, 1.6, 7, 3, 0.36], m: 10, air: 1 }, ak: { d: 0.55, k: [[0, P.saut], [0.12, P.airK], [0.55, P.airK]], h: [0.1, 0.45, 1.45, -0.6, 1.5, 9, 3.6, 0.4], m: 16, air: 1 },
};
const COMBATTANTS = [
  { id: 'malik', nom: 'Malik', de: 'Le lion. Roi, fort et lent', sp: 'Rugissement', v: 3.0, f: 1.18, col: '#ffb43a', st: [3, 5, 2, 5] },
  { id: 'bako', nom: 'Bako', de: 'La panthère. Assassin, frappe et disparaît', sp: "Bond d'ombre", v: 4.3, f: 1.0, col: '#ff3a5a', st: [5, 3, 4, 3] },
  { id: 'moussa', nom: 'Moussa', de: 'La souris. Petit, rapide, insaisissable', sp: 'Tornade', v: 4.7, f: 0.88, col: '#6affb0', st: [5, 2, 5, 2] },
  { id: 'idriss', nom: 'Idriss', de: 'Le caméléon. Attrape de loin', sp: 'Langue fouet', v: 3.7, f: 0.95, col: '#ff6ad0', st: [3, 3, 4, 3] },
  { id: 'marcel', nom: 'Marcel', de: 'Le castor. Bras droit du roi, un mur', sp: 'Coup de séisme', v: 2.8, f: 1.22, col: '#ffcf6a', st: [2, 5, 1, 5] },
  { id: 'ines', nom: 'Inès', de: 'La lapine. Des jambes redoutables', sp: 'Fusée', v: 4.4, f: 0.94, col: '#c08aff', st: [4, 3, 5, 2] },
  { id: 'oscar', nom: 'Oscar', de: 'Le canard. Le coup unique, sabre au fourreau', sp: 'Coup unique', v: 3.4, f: 1.14, col: '#c9cfdc', st: [3, 5, 2, 4] },
  { id: 'gaspard', nom: 'Gaspard', de: 'Le hibou. Sage, cercles de lumière', sp: 'Cercle de lumière', v: 3.0, f: 1.1, col: '#e6c46a', st: [2, 4, 3, 5] },
  { id: 'awa', nom: 'Awa', de: 'La loutre. Trident et tourbillon', sp: 'Tourbillon', v: 4.3, f: 0.96, col: '#aeb8d8', st: [4, 3, 5, 3] },
  { id: 'faucon', nom: 'Le faucon', de: 'Le rapace aux deux sabres. Rapide et précis', sp: 'Plongeon', v: 4.5, f: 0.94, col: '#e8e4da', st: [5, 3, 4, 2] },
];
const SPEC = {
  malik: { d: 0.95, k: [[0, P.charge], [0.32, P.charge], [0.42, P.lance], [0.68, P.lance], [0.95, GARDE]], tir: 0.42 },
  bako: { d: 0.75, k: [[0, P.charge], [0.2, P.charge], [0.27, P.bond], [0.52, P.bond], [0.75, GARDE]], h: [0.25, 0.52, 1.2, 0.3, 1.8, 17, 5, 0.6, 1], el: [0.24, 0.5, 15], m: 7 },
  moussa: { d: 1.05, k: [[0, P.charge], [0.18, P.toupie], [0.9, P.toupie], [1.05, GARDE]], h: [0.2, 0.88, 1.25, 0.3, 1.9, 7, 2.2, 0.3], multi: 0.24, el: [0.18, 0.88, 5], tour: [0.18, 0.9, 4], m: 16 },
  idriss: { d: 0.85, k: [[0, P.bas], [0.2, P.charge], [0.3, P.lance], [0.55, P.lance], [0.85, GARDE]], langue: [0.26, 0.55, 5.2] },
  marcel: { d: 1.0, k: [[0, P.frappeA], [0.32, P.frappeA], [0.42, P.frappe], [0.7, P.frappe], [1.0, GARDE]], h: [0.38, 0.5, 1.6, 0, 1.9, 15, 4.5, 0.6, 1], seisme: 0.42, m: 10 },
  ines: { d: 0.95, k: [[0, P.upA], [0.14, P.upA], [0.24, P.pied], [0.6, P.airK], [0.95, GARDE]], h: [0.18, 0.5, 1.45, 0, 2.6, 16, 3.5, 0.6, 1], monte: [0.18, 9.2], el: [0.16, 0.5, 3.6], m: 16 },
};
Object.assign(SPEC, {
  oscar: { d: 1.0, k: [[0, P.charge], [0.45, P.charge], [0.52, P.bond], [0.8, P.bond], [1.0, GARDE]], h: [0.5, 0.8, 1.3, 0.3, 1.9, 22, 6, 0.8, 1], el: [0.48, 0.75, 16], m: 7 },
  gaspard: { d: 0.95, k: [[0, P.charge], [0.32, P.charge], [0.42, P.lance], [0.7, P.lance], [0.95, GARDE]], tir: 0.42, tirV: 3.6, tirH: [0, 0, 0, 0.3, 1.9, 14, 3, 0.7, 1] },
  awa: { d: 0.9, k: [[0, P.charge], [0.25, P.charge], [0.33, P.frappe], [0.6, P.frappe], [0.9, GARDE]], tir: 0.34, tirT: 'vague', tirV: 7.5, tirH: [0, 0, 0, 0, 0.9, 12, 3, 0.6, 1] },
  faucon: { d: 1.05, k: [[0, P.upA], [0.12, P.saut], [0.42, P.airK], [1.05, P.airK]], h: [0.45, 1.0, 1.4, -0.6, 1.6, 16, 4, 0.6, 1], m: 16, monte: [0.1, 9.5], pique: [0.42, 9, 6], air: 1 },
});
// coup signature de chaque combattant : avant + pied
const SIG = {
  malik: { nom: 'Griffe royale', d: 0.7, k: [[0, P.frappeA], [0.25, P.frappeA], [0.34, P.frappe], [0.5, P.frappe], [0.7, GARDE]], h: [0.3, 0.46, 1.5, 0.4, 2.2, 12, 4, 0.55, 1], m: 7, el: [0.2, 0.34, 4] },
  bako: { nom: "Griffe d'ombre", d: 0.6, k: [[0, P.balA], [0.1, P.bal], [0.4, P.bal], [0.6, P.bas]], h: [0.12, 0.4, 1.6, 0, 0.6, 8, 2.5, 0.45, 1], m: 16, el: [0.08, 0.35, 8] },
  moussa: { nom: 'Faufilage', d: 0.55, k: [[0, P.bas], [0.08, P.basP], [0.4, P.basP], [0.55, P.bas]], h: [0.1, 0.38, 1.2, 0, 0.7, 6, 1.5, 0.4], m: 7, el: [0.05, 0.36, 9], inv: 0.3 },
  idriss: { nom: 'Chaîne-lame', d: 0.62, k: [[0, P.charge], [0.14, P.lance], [0.42, P.lance], [0.62, GARDE]], h: [0.16, 0.36, 2.6, 0.6, 1.7, 8, 3, 0.4], m: 7 },
  marcel: { nom: 'Marteau', d: 0.85, k: [[0, P.frappeA], [0.38, P.frappeA], [0.46, P.frappe], [0.65, P.frappe], [0.85, GARDE]], h: [0.42, 0.55, 1.6, 0, 1.9, 15, 5, 0.65, 1], m: 7 },
  ines: { nom: 'Coup de lapin', d: 0.7, k: [[0, P.upA], [0.12, P.airK], [0.6, P.airK]], h: [0.15, 0.55, 1.5, 0.2, 1.9, 6, 2.5, 0.35], m: 16, monte: [0.08, 5.5], multi: 0.18, air: 1 },
  oscar: { nom: 'Fourreau', d: 0.5, k: [[0, P.dirA], [0.1, P.dir], [0.3, P.dir], [0.5, GARDE]], h: [0.1, 0.24, 1.7, 0.8, 1.75, 9, 3.2, 0.38], m: 7, el: [0.04, 0.16, 6] },
  gaspard: { nom: "Battement d'ailes", d: 0.6, k: [[0, P.upA], [0.15, P.up], [0.4, P.up], [0.6, GARDE]], h: [0.16, 0.34, 1.4, 0.3, 2.2, 6, 7, 0.5, 1], m: 7 },
  awa: { nom: 'Coup de trident', d: 0.6, k: [[0, P.charge], [0.16, P.lance], [0.4, P.lance], [0.6, GARDE]], h: [0.18, 0.36, 2.3, 0.6, 1.7, 10, 3.5, 0.45], m: 7 },
  faucon: { nom: 'Serres', d: 0.62, k: [[0, P.upA], [0.12, P.up], [0.45, P.up], [0.62, GARDE]], h: [0.12, 0.34, 1.3, 0.6, 2.3, 9, 3, 0.5, 1], m: 16, monte: [0.06, 6] },
};
let ARENE = null;
function arene() {
  if (ARENE) return ARENE; const { sc, R } = decorBase('dojo', 9, 30, 330), M = matiere();
  const dal = texDalles().clone(); dal.needsUpdate = true; dal.repeat.set(9, 5); poserMesh(sc, new THREE.PlaneGeometry(40, 22).rotateX(-Math.PI / 2), matS({ map: dal, normalMap: M.asphN, normalScale: new THREE.Vector2(0.35, 0.35), roughness: 0.72 }), 0, 0, -3, 0, false);
  const terre = M.sol.clone(); terre.needsUpdate = true; terre.repeat.set(40, 40); poserMesh(sc, new THREE.PlaneGeometry(500, 500).rotateX(-Math.PI / 2), matS({ map: terre, color: lin('#a98b66') }), 0, -0.05, 0, 0, false);
  const bm = matS({ map: texBois(), roughness: 0.75 }), pm = matS({ map: texPierre() }), rm = matS({ color: lin('#7e2a1f'), map: texBois(), roughness: 0.6 }), tm = matS({ map: texChaume(), color: lin('#6b7480'), roughness: 0.8 });
  const cy = (r1, r2, h, m, x, y, z, rz = 0, rx = 0) => { const k = poserMesh(sc, new THREE.CylinderGeometry(r1, r2, h, 18), m, x, y, z); k.rotation.set(rx, 0, rz); return k; }, bo = (w, h, d, m, x, y, z, ry = 0) => poserMesh(sc, new THREE.BoxGeometry(w, h, d), m, x, y, z, ry);
  // grande porte
  for (const x of [-3.6, 3.6]) { cy(0.26, 0.32, 6.4, rm, x, 3.2, -7.6); cy(0.46, 0.5, 0.5, pm, x, 0.25, -7.6); } bo(10.4, 0.42, 0.55, rm, 0, 5.6, -7.6); bo(8.4, 0.3, 0.36, rm, 0, 4.7, -7.6); { const s = new THREE.Shape(); s.moveTo(-6, 0.45); s.quadraticCurveTo(0, -0.35, 6, 0.45); s.lineTo(5.8, 0.95); s.quadraticCurveTo(0, 0.2, -5.8, 0.95); poserMesh(sc, new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false, curveSegments: 20 }), tm, 0, 6.05, -8.1); }
  poserMesh(sc, new THREE.PlaneGeometry(4.6, 0.95), matS({ map: toile(1024, 212, g => { g.fillStyle = '#17110e'; g.fillRect(0, 0, 1024, 212); g.strokeStyle = '#b8904a'; g.lineWidth = 10; g.strokeRect(12, 12, 1000, 188); g.fillStyle = '#e7c98a'; g.font = '128px "Lilita One", Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('JACK STREET', 512, 114); }) }), 0, 5.12, -7.3);
  // murs, maisons, toits
  for (const s of [-1, 1]) { bo(9, 2.3, 0.7, pm, s * 9.2, 1.15, -8.2); bo(9.3, 0.25, 1.2, tm, s * 9.2, 2.42, -8.2); }
  const toit = (w, d, h, x, y, z, ry) => { const s = new THREE.Shape(); s.moveTo(-d / 2, 0); s.quadraticCurveTo(-d * 0.18, h * 0.35, 0, h); s.quadraticCurveTo(d * 0.18, h * 0.35, d / 2, 0); s.lineTo(d / 2, -0.18); s.lineTo(-d / 2, -0.18); const g = new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false, curveSegments: 10 }); g.translate(0, 0, -w / 2); g.rotateY(Math.PI / 2); const u = g.attributes.uv, p = g.attributes.position; for (let i = 0; i < u.count; i++) u.setXY(i, p.getX(i) / 4, p.getZ(i) / 3); poserMesh(sc, g, tm, x, y, z, ry); };
  const mur = matS({ map: toile(512, 256, g => { pixels(g, 512, 256, (x, y) => { const k = 0.8 + (bruit(x * 2, y * 2) - 0.5) * 0.35; return [214 * k, 194 * k, 160 * k]; }); g.fillStyle = '#4a2f1e'; for (const x of [0, 120, 250, 380, 496]) g.fillRect(x, 0, 16, 256); for (const y of [0, 120, 240]) g.fillRect(0, y, 512, 16); g.fillStyle = '#ffcf80'; for (const x of [30, 280, 410]) { g.fillRect(x, 30, 76, 76); } g.strokeStyle = '#4a2f1e'; g.lineWidth = 5; for (const x of [30, 280, 410]) { g.strokeRect(x, 30, 76, 76); g.beginPath(); g.moveTo(x + 38, 30); g.lineTo(x + 38, 106); g.moveTo(x, 68); g.lineTo(x + 76, 68); g.stroke(); } }) });
  for (const [x, z, w, h, r] of [[-15, -15, 9, 4.4, 0.25], [-6.5, -19, 8, 5.2, -0.05], [5, -20, 9, 4.6, 0.08], [14.5, -15.5, 9, 5, -0.3], [-24, -21, 10, 6, 0.4], [24, -22, 10, 6.4, -0.4], [0, -31, 12, 9, 0]]) { bo(w, h, 6, mur, x, h / 2, z, r); toit(w + 1.8, 8.2, 2.6, x, h, z, r); }
  // arbres et continents flottants
  const ec = matS({ map: M.ecorce }), fe = feuillage([[0, 4.2, 0, 2], [1.3, 5, 0.4, 1.5], [-1.2, 4.9, -0.4, 1.5]], 30, 1.5, R), l = [[-11.5, 0, -10.5, 0, 1.05], [12, 0, -10.8, 2, 1.1], [-19, 0, -12, 1, 1.4], [20, 0, -12.5, 4, 1.3], [9.5, 0, -14, 3, 1.2]]; semis(sc, tronc(3.9, 0.3, 0.18, 0.2), l, ec); semis(sc, fe, l, matFeuille(M.feuilles, '#ff9db4'), true, 0.3);
  for (const [x, y, z, k] of [[-95, 62, -190, 26], [70, 82, -230, 34], [150, 48, -180, 20], [-10, 105, -280, 22]]) { const g = new THREE.IcosahedronGeometry(1, 4), p = g.attributes.position, c = []; for (let i = 0; i < p.count; i++) { const px = p.getX(i), py = p.getY(i), pz = p.getZ(i), b = bruit(px * 40 + x, pz * 40 + z); if (py > 0) p.setY(i, py * 0.12 + b * 0.18); else p.setXYZ(i, px * (1 + py * 0.75), py * (0.7 + b * 0.9), pz * (1 + py * 0.75)); const q = lin(py > -0.05 ? '#6d8a4a' : '#8a6a5a'); c.push(q.r, q.g, q.b); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); const m = poserMesh(sc, g, matS({ vertexColors: true, flatShading: true }), x, y, z, 0, false); m.scale.setScalar(k); }
  // lanternes et bannières
  const lan = new THREE.MeshStandardMaterial({ color: lin('#c23a24'), emissive: lin('#ff7a2a'), emissiveIntensity: 1.1, roughness: 0.6 }); sc.userData.lan = []; for (const x of [-7.4, -2.2, 2.2, 7.4]) { const y = Math.abs(x) < 3 ? 4.05 : 3.4, z = Math.abs(x) < 3 ? -7.5 : -7.1; const m = poserMesh(sc, new THREE.SphereGeometry(0.34, 18, 14), lan, x, y, z); m.scale.y = 1.2; cy(0.14, 0.14, 0.08, bm, x, y + 0.42, z); cy(0.14, 0.14, 0.08, bm, x, y - 0.42, z); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: lueur(), color: '#ff8a3a', blending: THREE.AdditiveBlending, transparent: true, opacity: 0.5, depthWrite: false })); s.position.set(x, y, z + 0.4); s.scale.setScalar(2.4); sc.add(s); sc.userData.lan.push(s); if (Math.abs(x) > 3) { cy(0.07, 0.09, 4.2, bm, x + Math.sign(x) * 0.7, 2.1, z); bo(1, 0.08, 0.08, bm, x + Math.sign(x) * 0.3, 4.0, z); } }
  return ARENE = sc;
}
// arènes peintes (images JACK STREET) : le décor est une toile, les combattants restent en 3D
const ARENES = [
  { id: 'toits', l: '#9fb6ff', k: 0.85, h: ['#6f86c8', '#2a2440'] },
  { id: 'quais', l: '#ffb07a', k: 1.0, h: ['#d688b8', '#5a3a3a'] },
  { id: 'rokugan', l: '#fff1dc', k: 1.15, h: ['#b8d2ff', '#8a7a6a'] },
  { id: 'faille', l: '#c3a8ff', k: 0.9, h: ['#8a6aff', '#2a3a6a'] },
];
let AREP = null;
function areneP() {
  if (AREP) return AREP; const { sc } = decorBase('dojo', 9, 30, 330), L = sc.userData.lumiere, base = L.intensity;
  sc.userData.ciel.visible = false; sc.fog = null; sc.userData.lan = [];
  const sol = new THREE.Mesh(new THREE.PlaneGeometry(40, 22).rotateX(-Math.PI / 2), new THREE.ShadowMaterial({ opacity: 0.42 })); sol.position.z = -3; sol.receiveShadow = true; sc.add(sol);
  const hemi = new THREE.HemisphereLight(0xffffff, 0x444444, 0.55); sc.add(hemi);
  const ld = new THREE.TextureLoader(), tx = {}, ia = 1920 / 1080;
  const prendre = id => tx[id] || (tx[id] = ld.load(`arenes/${id}.webp`, t => { t.encoding = THREE.sRGBEncoding; t.needsUpdate = true; }));
  sc.userData.choisir = i => { const a = ARENES[i % ARENES.length]; sc.background = prendre(a.id); L.color.copy(lin(a.l)); L.intensity = base * a.k; hemi.color.copy(lin(a.h[0])); hemi.groundColor.copy(lin(a.h[1])); };
  sc.userData.cadrer = (cam, cx = 0) => { const t = sc.background; if (!t || !t.isTexture) return; const a = cam.aspect; let rx = a < ia ? a / ia : 1, ry = a < ia ? 1 : ia / a; rx *= 0.9; ry *= 0.9; t.repeat.set(rx, ry); t.offset.set((1 - rx) / 2 + Math.max(-1, Math.min(1, cx / 3.6)) * (1 - rx) * 0.3, (1 - ry) * 0.3); };
  sc.onBeforeRender = (r, s2, cam) => sc.userData.cadrer(cam, sc.userData.cx || 0);
  ARENES.forEach(a => prendre(a.id)); sc.userData.choisir(0); return AREP = sc;
}
class Combat {
  constructor(a, b, niv, app, o = {}) {
    this.app = app; this.sc = areneP(); this.sc.userData.choisir(Math.floor(Math.random() * ARENES.length)); this.grp = new THREE.Group(); this.sc.add(this.grp); this.niv = { facile: 0, normal: 1, difficile: 2 }[niv]; this.fx = new Effets(this.grp); this.manche = 1; this.sec = 0; this.lent = 0; this.o = o; this.ondes = [];
    this.f = [a, b].map((id, i) => { const c = COMBATTANTS.find(x => x.id === id), pal = i && a === b ? PAL[id].map((x, k) => k >= 3 && k <= 5 ? '#' + lin(x).offsetHSL(0.45, 0, 0).convertLinearToSRGB().getHexString() : x) : PAL[id], p = new Perso(id, pal), tr = new Trainee(this.grp, c.col); this.grp.add(p.g); return { c, p, tr, ia: i === 1, gagne: 0, cur: GARDE.slice(), F: i }; });
    this.commencer();
  }
  commencer() { this.f.forEach((f, i) => Object.assign(f, { x: i ? 1.9 : -1.9, y: 0, vx: 0, vy: 0, dir: i ? -1 : 1, pv: this.o.survie && i === 0 ? Math.max(1, this.o.surviePv || 100) : 100, pvA: 100, jauge: Math.max(35, this.manche > 1 ? f.jauge : 35), etat: 'libre', t: 0, ph: 0, combo: 0, comboT: 0, coup: null, bas: false, garde: false, yaw: i ? -1 : 1, seq: [], iaT: 0.4, iaC: { x: 0, y: 0 }, spin: 0 })); this.t = -2.2; this.chrono = 60; this.fin = 0; this.ondes.forEach(o => this.grp.remove(o.m)); this.ondes = []; this.app.annoncer(this.manche === 3 ? 'Manche décisive' : 'Manche ' + this.manche, 1200); this.dit = 0; }
  fermer() { this.sc.remove(this.grp); this.f.forEach(f => f.p.ms.skeleton.dispose()); }
  lancerCoup(f, n) { const s = n === 'sp' ? SPEC[f.c.id] : n === 'sig' ? SIG[f.c.id] : COUPS[n]; if (n === 'sig') { this.app.annoncer(s.nom, 600, 1); if (s.inv) f.inv = s.inv; } f.etat = 'coup'; f.nc = n; f.coup = s; f.t = 0; f.touches = 0; f.derT = -9; f.suite = null; if (n === 'sp') { f.jauge -= 35; this.app.son('charge'); this.app.annoncer(f.c.sp, 700, 1); this.fx.jet(1, f.x, 1.1, 0.2, f.c.col, 26, 2.4, 0.5, 0); } else this.app.son('air'); }
  blesser(f, cible, h, x, y) {
    const av = cible.x - f.x, dos = cible.etat === 'libre' && cible.garde && (h[3] < 0.3 && h[4] < 0.8 ? cible.bas : true) && !(f.y > 0.3 && cible.bas); if (cible.etat === 'ko' || cible.inv > 0) return false; const s = Math.sign(av) || f.dir;
    if (dos) { cible.pv = Math.max(1, cible.pv - h[5] * 0.12); cible.vx = s * h[6] * 0.9; cible.blocT = 0.22; cible.jauge = Math.min(100, cible.jauge + 4); f.vx = -s * 1.5; this.app.son('bloc'); this.fx.jet(1, x, y, 0.25, '#9ad8ff', 14, 3, 0.25, 4); return true; }
    const reduc = Math.pow(0.86, Math.max(0, cible.recu || 0)), dg = h[5] * f.c.f * reduc * (f.ia ? [0.6, 0.85, 1.05][this.niv] : 1) / (cible.c.st[3] * 0.045 + 0.86); cible.recu = cible.etat === 'touche' ? (cible.recu || 0) + 1 : 1; cible.pv -= dg; f.jauge = Math.min(100, f.jauge + h[5] * 1.5); cible.jauge = Math.min(100, cible.jauge + h[5] * 0.8); f.combo = cible.etat === 'touche' ? f.combo + 1 : 1; f.comboT = 1.2;
    cible.etat = 'touche'; cible.t = 0; cible.stun = h[7]; cible.malBas = h[4] < 1; cible.vx = s * h[6]; cible.projete = !!h[8] || cible.y > 0.1; if (cible.projete) { cible.vy = h[4] < 0.8 ? 2.6 : 4.4; cible.y += 0.02; }
    this.sec = Math.min(0.5, 0.1 + h[5] * 0.018); this.gel = h[5] > 9 ? 0.09 : 0.05; this.app.son(h[5] > 8 ? 'fort' : 'coup'); this.fx.jet(1, x, y, 0.25, f.c.col, 18 + h[5] * 2, 4.5, 0.35, 5); this.fx.jet(1, x, y, 0.3, '#fff3d0', 12, 3, 0.2, 0);
    if (cible.pv <= 0) { cible.pv = 0; cible.etat = 'ko'; cible.vy = 4.6; cible.y += 0.02; cible.vx = s * 4; this.lent = 1.1; this.app.son('ko'); this.finManche(f); } return true;
  }
  finManche(v) { if (this.fin) return; this.fin = 0.01; if (v) { v.gagne++; this.vainqueur = v; this.app.annoncer('K.O.', 1500); } else this.app.annoncer('Égalité', 1500); }
  ia(f, a, dt) {
    const n = this.niv, d = Math.abs(a.x - f.x), c = f.iaC; f.iaT -= dt; const menace = (a.etat === 'coup' && a.t < 0.3 && d < 2.1) || this.ondes.some(o => o.de === a && Math.abs(o.x - f.x) < 2.2);
    if (menace && !f.vu) { f.vu = 1; if (Math.random() < [0.18, 0.45, 0.72][n]) { c.garde = 0.35 + Math.random() * 0.2; c.y = a.nc === 'bk' || a.nc === 'bp' ? -1 : 0; if (Math.random() < 0.2 * n && f.y === 0) { c.y = 1; c.garde = 0; } } } if (!menace) f.vu = 0; c.garde = Math.max(0, (c.garde || 0) - dt);
    const r = { x: c.garde ? -f.dir : c.x, y: c.y, garde: c.garde > 0 }; if (f.iaT > 0) return r; f.iaT = [0.42, 0.26, 0.15][n] * (0.6 + Math.random() * 0.9); const q = Math.random(); c.y = 0;
    if (f.jauge >= 35 && q < [0.06, 0.14, 0.24][n] && (['malik', 'idriss', 'faucon'].includes(f.c.id) ? d > 1.6 && d < 5 : ['bako', 'oscar'].includes(f.c.id) ? d < 4 : d < 1.7)) r.c = 1;
    else if (d < 1.35) { if (q < 0.42) r.a = 1; else if (q < 0.6) r.b = 1; else if (q < 0.74) { c.y = -1; r.y = -1; r[q < 0.67 ? 'b' : 'a'] = 1; } else if (q < 0.9) { c.x = -f.dir; } else c.x = 0; }
    else if (d < 1.9) { if (q < 0.4) { r.b = 1; if (q < 0.22) r.x = f.dir; } else c.x = q < 0.8 ? f.dir : -f.dir; } else { c.x = q < 0.82 ? f.dir : 0; if (q > 0.9 && d < 4) c.y = 1; } if (a.etat === 'ko') { c.x = 0; r.a = r.b = r.c = 0; } return r;
  }
  simuler(dt, cmd) {
    if (this.gel > 0) { this.gel -= dt; return; } if (this.lent > 0) { this.lent -= dt; dt *= 0.3; } this.t += dt; const [A, B] = this.f; if (this.t > 0 && !this.dit) { this.dit = 1; this.app.annoncer('Combattez !', 700); this.app.son('gong'); }
    const actif = this.t > 0 && !this.fin; if (actif) { this.chrono -= dt; if (this.chrono <= 0) { this.chrono = 0; this.finManche(A.pv === B.pv ? null : A.pv > B.pv ? A : B); } }
    if (this.fin) { this.fin += dt; if (this.fin > 2.9) { if (A.gagne === 2 || B.gagne === 2) { if (!this.clos) { this.clos = 1; this.app.finCombat(A.gagne === 2, this); } } else { this.manche++; this.commencer(); return; } } }
    for (const f of this.f) {
      const a = f === A ? B : A, c = !actif ? { x: 0, y: 0 } : f.ia || this.o.demo ? this.ia(f, a, dt) : cmd; f.t += dt; f.ph += dt; f.inv = Math.max(0, (f.inv || 0) - dt); f.blocT = Math.max(0, (f.blocT || 0) - dt); f.comboT -= dt; if (f.comboT < 0) f.combo = 0; f.pvA += (f.pv - f.pvA) * Math.min(1, dt * 2.5);
      const cote = Math.sign(a.x - f.x) || f.dir; f.bas = false; f.garde = false;
      // manip quart de cercle : bas, bas-avant, avant + poing
      if (!f.ia && !this.o.demo) { const q = (c.y < -0.4 ? 'b' : '') + (c.x * f.dir > 0.4 ? 'a' : ''); if (q !== f.dq) { f.dq = q; f.seq.push([q, this.t]); if (f.seq.length > 5) f.seq.shift(); } }
      const manip = () => { const s = f.seq.filter(e => this.t - e[1] < 0.5).map(e => e[0]).join(','); return /b,(ba,)?a/.test(s); };
      if (f.etat === 'libre') {
        if (f.y === 0) f.dir = cote; const avant = c.x * f.dir;
        if (f.y === 0 && !(f.blocT > 0)) { f.bas = c.y < -0.4; f.garde = avant < -0.3 || !!c.garde; const w = f.bas ? 0 : c.x * f.c.v * (avant < 0 ? 0.72 : 1) * (c.garde ? 0 : 1); f.vx += (w - f.vx) * Math.min(1, dt * 16);
          if (c.c && f.jauge >= 35 || c.a && f.jauge >= 35 && manip()) this.lancerCoup(f, 'sp'); else if (c.a) this.lancerCoup(f, f.bas ? 'bp' : 'p1'); else if (c.b && !f.bas && c.x * f.dir > 0.5) this.lancerCoup(f, 'sig'); else if (c.b) this.lancerCoup(f, f.bas ? 'bk' : 'k1'); else if (c.y > 0.5) { f.vy = 7.4; f.y = 0.01; f.vx = c.x * f.c.v * 1.05; this.app.son('saut'); } }
        else if (f.y > 0 && !f.aAir) { if (c.a || c.b) { f.aAir = 1; this.lancerCoup(f, c.a ? 'ap' : 'ak'); } } else if (f.blocT > 0) f.garde = true;
      } else if (f.etat === 'coup') {
        const s = f.coup; if (f.y === 0) f.vx += (0 - f.vx) * Math.min(1, dt * 12); if (s.el && f.t > s.el[0] && f.t < s.el[1]) f.vx = f.dir * s.el[2]; if (s.monte && f.t > s.monte[0] && !f.monte) { f.monte = 1; f.vy = s.monte[1]; f.y = 0.02; } if (s.pique && f.t > s.pique[0] && !f.pq) { f.pq = 1; f.vx = f.dir * s.pique[1]; f.vy = -s.pique[2]; }
        if (c.a && s.s && f.touches && f.t > 0.08) f.suite = s.s; if (c.b && f.touches && f.nc[0] === 'p' && f.t > 0.08) f.suite = 'k1'; if (f.touches && c.c && f.jauge >= 35 && f.nc !== 'sp') f.suite = 'sp'; if (f.suite && f.t > s.h[1]) { this.lancerCoup(f, f.suite); continue; }
        const h = s.h; if (h && f.t > h[0] && f.t < h[1] && (s.multi ? f.t - f.derT > s.multi : !f.touches)) { const d = (a.x - f.x) * f.dir, ta = a.bas ? 1.05 : a.p.C.h * 0.93, y0 = f.y + h[3] * f.p.C.h / 1.8, y1 = f.y + h[4] * f.p.C.h / 1.8; if (d > -0.35 && d < h[2] * (0.72 + 0.28 * f.p.C.h / 1.8) + 0.18 && y1 > a.y && y0 < a.y + ta) { const m = f.p.ou(s.m); if (this.blesser(f, a, h, m.x, Math.max(0.3, m.y))) { f.touches = (f.touches || 0) + 1; f.derT = f.t; } } }
        if (s.tir && f.t > s.tir && !f.touches) { f.touches = 1; this.onde(f, s.tirT || 'onde', s.tirV || 6.5, s.tirH || [0, 0, 0, 0.3, 1.8, 16, 4.5, 0.55, 1]); } if (s.seisme && f.t > s.seisme && !f.sei) { f.sei = 1; this.sec = 0.5; this.app.son('fort'); this.onde(f, 'seisme', 8, [0, 0, 0, 0, 0.5, 11, 2.5, 0.5, 1]); this.fx.jet(0, f.x + f.dir, 0.2, 0, '#b99a78', 18, 3, 0.9, 1); }
        if (s.langue) { const [t0, t1, L] = s.langue, u = borne((f.t - t0) / (t1 - t0), 0, 1), l = Math.sin(u * Math.PI) * L; if (!f.lan) { f.lan = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 1, 10).rotateZ(Math.PI / 2).translate(0.5, 0, 0), new THREE.MeshPhysicalMaterial({ color: lin('#d0506e'), roughness: 0.25, clearcoat: 1 })); f.lanB = new THREE.Mesh(new THREE.SphereGeometry(0.11, 14, 10), f.lan.material); this.grp.add(f.lan, f.lanB); } f.langue = f.touches && f.lgM ? Math.min(l, Math.abs(a.x - f.x) - 0.15) : l; if (u <= 0) f.lgM = 0; if (u > 0 && u < 0.6 && !f.touches) { const d = (a.x - f.x) * f.dir; if (d > 0 && d < l + 0.4 && a.y < 1.3) { const s0 = this.blesser(f, a, [0, 0, 0, 0.6, 1.7, 13, 1, 0.75], a.x, 1.2); if (s0) { f.touches = 1; f.lgM = 1; if (a.etat === 'touche') a.tire = f; } } } }
        if (s.tour && f.t > s.tour[0] && f.t < s.tour[1]) f.spin = (f.t - s.tour[0]) / (s.tour[1] - s.tour[0]) * s.tour[2] * 6.2832; else f.spin = 0;
        if (f.t > s.d && (f.y === 0 || s.air)) { f.etat = 'libre'; f.t = 0; f.coup = null; f.monte = f.sei = f.pq = 0; f.langue = 0; f.spin = 0; }
      } else if (f.etat === 'touche') { f.spin = 0; f.langue = 0; if (f.tire) { const q = f.tire; f.vx = Math.sign(q.x - f.x) * (Math.abs(q.x - f.x) > 1.1 ? 12 : 0); if (f.t > 0.35) f.tire = null; } if (f.y === 0) f.vx *= 1 - Math.min(1, dt * 7); if (f.t > f.stun && f.y === 0) { if (f.projete) { f.etat = 'sol'; f.t = 0; f.projete = 0; this.fx.jet(0, f.x, 0.15, 0, '#b99a78', 10, 1.6, 0.8, 0); this.app.son('chute'); } else { f.etat = 'libre'; f.t = 0; f.recu = 0; } } }
      else if (f.etat === 'sol') { f.vx *= 1 - Math.min(1, dt * 8); f.inv = 0.4; if (f.t > 0.75) { f.etat = 'libre'; f.t = 0; f.recu = 0; f.inv = 0.35; } } else if (f.etat === 'ko' && f.y === 0) { if (!f.tombe) { f.tombe = 1; this.app.son('chute'); this.fx.jet(0, f.x, 0.15, 0, '#b99a78', 18, 2, 1, 0); } f.vx *= 1 - Math.min(1, dt * 6); }
      if (f.y > 0 || f.vy > 0) { f.vy -= 19 * dt; f.y += f.vy * dt; if (f.y <= 0) { f.y = 0; f.vy = 0; f.aAir = 0; if (f.etat === 'coup' && f.coup.air) { f.etat = 'libre'; f.t = 0; } this.fx.jet(0, f.x, 0.1, 0, '#b99a78', 4, 1, 0.5, 0); } }
      f.x = borne(f.x + f.vx * dt, -6.6, 6.6);
    }
    const d = B.x - A.x, md = 0.72; if (Math.abs(d) < md && Math.abs(A.y - B.y) < 1.3 && A.etat !== 'sol' && B.etat !== 'sol' && A.etat !== 'ko' && B.etat !== 'ko') { const e = (md - Math.abs(d)) / 2 * (Math.sign(d) || 1); A.x = borne(A.x - e, -6.6, 6.6); B.x = borne(B.x + e, -6.6, 6.6); }
    if (Math.abs(B.x - A.x) > 8.2) { const m = (A.x + B.x) / 2; for (const f of this.f) f.x = m + borne(f.x - m, -4.1, 4.1); }
    this.ondes = this.ondes.filter(o => { o.t += dt; o.x += o.v * o.dir * dt; const a = o.de === A ? B : A, h = o.h; if (Math.random() < 0.8) this.fx.jet(o.type === 'onde', o.x, o.type === 'onde' ? 1.1 : 0.2, 0, o.type === 'onde' ? o.de.c.col : o.type === 'vague' ? '#7ad0ff' : '#b99a78', 2, 1.4, 0.4, 0); if (Math.abs(a.x - o.x) < 0.55 && a.y < (o.type === 'onde' ? 1.35 : 0.4) && !(o.type === 'onde' && a.bas && false) && this.blesser(o.de, a, h, o.x, o.type === 'onde' ? 1.1 : 0.4)) o.t = 9; if (o.t > 1.5 || Math.abs(o.x) > 9) { this.grp.remove(o.m); return false; } return true; });
  }
  onde(f, type, v, h) { const m = new THREE.Group(), mat = c => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }); if (type === 'onde') { for (let i = 0; i < 3; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.34 + i * 0.13, 0.05, 8, 28), mat(i ? f.c.col : '#fff3d0')); t.rotation.y = Math.PI / 2; t.position.x = -i * 0.16 * f.dir; m.add(t); } const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: lueur(), color: f.c.col, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); s.scale.setScalar(2.2); m.add(s); this.app.son(f.c.id === 'malik' ? 'rugit' : 'charge'); } else if (type === 'vague') { for (let i = 0; i < 3; i++) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.45 - i * 0.1, 0.09, 8, 24, Math.PI), mat(i ? '#5ab8ff' : '#d8f4ff')); t.rotation.y = Math.PI / 2; t.position.x = -i * 0.22 * f.dir; t.scale.y = 1.3 - i * 0.2; m.add(t); } this.app.son('charge'); } else { for (let i = 0; i < 4; i++) { const r = new THREE.Mesh(rocher(i * 0.2), matS({ map: texPierre() })); r.scale.setScalar(0.2 + i * 0.05); r.position.set((i - 1.5) * 0.24, 0.05, (i % 2 - 0.5) * 0.4); r.castShadow = true; m.add(r); } } this.grp.add(m); this.ondes.push({ type, v, h, m, x: f.x + f.dir * 0.9, dir: f.dir, de: f, t: 0 }); }
  animer(dt, cam) {
    const T = performance.now() / 1000;
    for (const f of this.f) {
      let q; const a = this.f[1 - f.F], fini = this.fin > 1.2 && this.vainqueur === f && (f.gagne === 2 || this.fin > 1.2);
      if (f.etat === 'ko') q = f.y > 0.05 ? P.chute : P.sol; else if (f.etat === 'sol') q = f.t < 0.42 ? P.sol : P.bas; else if (f.etat === 'touche') q = f.projete && f.y > 0.05 ? P.chute : f.malBas ? P.malBas : P.mal; else if (f.etat === 'coup') q = cles(f.coup.k, f.t); else if (fini && f.y === 0) q = f.c.id === 'bako' || f.c.id === 'idriss' ? P.croise : P.gagne; else if (f.y > 0) q = P.saut;
      else if (f.garde && (f.blocT > 0 || (a.etat === 'coup' && Math.abs(a.x - f.x) < 2.6) || this.ondes.length)) q = f.bas ? P.basBloc : P.bloc; else if (f.bas) q = P.bas;
      else { const v = f.vx * f.dir; if (Math.abs(v) > 0.5) { const s = f.ph * (2.0 + Math.abs(v) * 0.5) * Math.sign(v) * 6.283 * 0.62, b = Math.sin(s), c = Math.cos(s); q = pose({ h: [0, -0.13 + Math.abs(c) * 0.03, 0], pg: [0.16, Math.max(0, c) * 0.15, 0.3 + b * 0.24], pd: [-0.2, Math.max(0, -c) * 0.15, -0.26 - b * 0.24], fg: [0, 0.3], fd: [0.15 + Math.max(0, -b) * 0.4, -0.5] }, GARDE); } else q = melange(P.garde, P.garde2, 0.5 + 0.5 * Math.sin(f.ph * 4.4)); }
      const k = 1 - Math.exp(-dt * (f.etat === 'coup' ? 38 : f.etat === 'ko' || f.etat === 'sol' ? 14 : 22)); melange(f.cur, q, k, f.cur); f.p.poser(f.cur, T * 2.2 + f.F * 2); f.p.expression(fini ? 'victoire' : (f.etat === 'ko' || f.etat === 'sol' ? 'defaite' : (f.etat === 'coup' || f.etat === 'touche' ? 'attaque' : 'neutre'))); f.yaw += ((fini ? 0.15 : f.dir) - f.yaw) * Math.min(1, dt * 12); f.p.g.position.set(f.x, f.y, 0); f.p.g.rotation.y = f.yaw * Math.PI / 2 + f.spin; f.p.g.updateMatrixWorld(true);
      const m = f.coup && f.coup.m, on = f.etat === 'coup' && m && f.t > f.coup.h[0] - 0.06 && f.t < f.coup.h[1] + 0.04; if (m) { const e = f.p.ou(m), c = f.p.ou(m - 1); f.tr.maj(e, c.lerp(e, 0.45), on); } else f.tr.maj(V(), V(), false);
      if (f.lan) { const v = f.langue > 0.05; f.lan.visible = f.lanB.visible = v; if (v) { const s = f.p.ou(4); f.lan.position.set(s.x + f.dir * 0.16, s.y + 0.06, 0); f.lan.scale.set(f.langue, 1, 1); f.lan.rotation.y = f.dir > 0 ? 0 : Math.PI; f.lanB.position.set(f.lan.position.x + f.dir * f.langue, f.lan.position.y, 0); } }
    }
    for (const o of this.ondes) { o.m.position.set(o.x, o.type === 'onde' ? 1.1 : 0.05, 0); if (o.type === 'onde') o.m.scale.setScalar(1 + Math.sin(T * 30) * 0.08); else if (o.type === 'vague') o.m.scale.y = 1 + Math.sin(T * 18) * 0.15; else o.m.position.y = Math.abs(Math.sin(o.t * 14)) * 0.3; } this.fx.maj(dt); this.sc.userData.lan.forEach((s, i) => s.material.opacity = 0.42 + 0.1 * Math.sin(T * 7 + i * 2) + 0.05 * Math.sin(T * 17 + i));
    const [A, B] = this.f, mx = (A.x + B.x) / 2, ec = Math.abs(A.x - B.x), por = cam.aspect < 1, D = Math.max(por ? 6.4 : 4.7, (ec + (por ? 1.6 : 3.4)) / (2 * Math.tan(cam.fov * Math.PI / 360) * cam.aspect)), my = Math.max(A.y, B.y) * 0.35; this.sec = Math.max(0, this.sec - dt); const s = this.sec * 0.22; this.cx = (this.cx ?? mx) + (mx - (this.cx ?? mx)) * Math.min(1, dt * 6); this.cd = (this.cd ?? D) + (D - (this.cd ?? D)) * Math.min(1, dt * 4); const intro = Math.max(0, -this.t - 0.6) / 1.6, z = this.fin > 1.3 && this.vainqueur ? Math.min(1, (this.fin - 1.3) * 1.5) : 0;
    cam.position.set(borne(this.cx, -3.6, 3.6) + intro * 2.4 + (Math.random() - 0.5) * s, 1.45 + my + intro * 0.7 + (Math.random() - 0.5) * s, this.cd * (1 - z * 0.3) + intro * 1.5); cam.lookAt(borne(this.cx, -3.6, 3.6) + (z ? (this.vainqueur.x - this.cx) * z * 0.8 : 0), 1.12 + my, 0); if (cam.fov !== 38) { cam.fov = 38; cam.updateProjectionMatrix(); } this.sc.userData.ciel.position.copy(cam.position); this.sc.userData.cx = this.cx; this.sc.userData.soleil(this.cx, 0, 0);
  }
}
