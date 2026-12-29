// Course de voitures : règles et physique (simuler) séparées de l'affichage (animer).
const TOURS = 3, NIVEAUX = { facile: 0.88, normal: 0.95, difficile: 1.0 };
const RAPPORTS = [0, 11, 19, 28, 38, 48]; // vitesses de passage
const borne = (x, a, b) => x < a ? a : x > b ? b : x, ecart = a => Math.atan2(Math.sin(a), Math.cos(a));
const ADH = 1.62; // adhérence de base en virage

class Course {
  constructor(C, joueur, niveau, evt = () => { }) {
    this.C = preparer(C); this.sc = construire(C); this.evt = evt; this.niv = NIVEAUX[niveau] || 0.95; this.t = -3.6; this.fini = false; this.grp = new THREE.Group(); this.sc.add(this.grp);
    const autres = VOITURES.filter(p => p.id !== joueur.id).sort(() => Math.random() - 0.5), ordre = [...autres, joueur]; // le joueur part dernier
    this.autos = this.karts = ordre.map((p, r) => {
      const i = C.N - 4 - r * 3, d = r % 2 ? 3.6 : -3.6, [x, z] = C.pos(i, d), s = C.S[i], a = Math.atan2(s.tx, s.tz), vis = fabriquerVoiture(p);
      const om = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 5.4), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: OMBRE })); om.geometry.rotateX(-Math.PI / 2);
      vis.g.scale.setScalar(1.15); om.scale.setScalar(1.15); vis.g.rotation.order = 'YXZ'; this.grp.add(vis.g, om);
      return { p, moi: p === joueur, x, z, a, m: a, v: 0, i, d, tour: -1, prog: i - C.N, rang: r + 1, dir: 0, ligne: d, ligneT: 0, tours: [], debut: 0, fin: 0, vis, om, roule: 0, rap: 1, tr: 0.15, glisse: false, frein: 0 };
    });
    this.moi = this.autos[5]; this.part = [];
    this.np = 260; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.np * 3).fill(-999), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(this.np * 3), 3));
    this.pts = new THREE.Points(g, new THREE.PointsMaterial({ size: 1.5, vertexColors: true, transparent: true, opacity: 0.4, depthWrite: false, map: toile(32, 32, c => { const q = c.createRadialGradient(16, 16, 2, 16, 16, 15); q.addColorStop(0, '#fff'); q.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = q; c.fillRect(0, 0, 32, 32); }) })); this.pts.frustumCulled = false; this.grp.add(this.pts); this.pi = 0;
    // traces de pneus : anneau de petits rectangles
    this.nt = 500; this.tr = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.34, 1).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#0c0d10', transparent: true, opacity: 0.4, depthWrite: false }), this.nt); this.tr.frustumCulled = false; this.ti = 0; const zero = new THREE.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < this.nt; i++) this.tr.setMatrixAt(i, zero); this.grp.add(this.tr);
    this.camA = this.moi.a; this.secousse = 0;
    if (C.id === 'ville') { this.phare = new THREE.SpotLight('#ffe9c8', 16, 90, 0.55, 0.8, 1.2); this.grp.add(this.phare, this.phare.target); } // phares du joueur
  }
  fermer() { this.sc.remove(this.grp); }
  poussiere(x, y, z, col, vx, vy, vz, vie) { const j = this.pi++ % this.np, c = lin(col); this.part[j] = { x, y, z, vx, vy, vz, vie }; this.pts.geometry.attributes.color.setXYZ(j, c.r, c.g, c.b); }
  adherence(k) { return ADH * (0.86 + k.p.m * 0.045); }
  robot(k, dt) {
    const C = this.C, N = C.N, man = this.adherence(k); k.ligneT -= dt;
    if (k.ligneT < 0) { k.ligneT = 1.5 + Math.random() * 2.5; const c = C.S[(k.i + 14) % N].c; k.ligne = borne(borne(c * 240, -5, 5) + (Math.random() - 0.5) * 4, -6.6, 6.6); }
    let l = k.ligne, bouchon = false;
    for (const o of this.autos) if (o !== k) { const dx = o.x - k.x, dz = o.z - k.z, f = dx * Math.sin(k.a) + dz * Math.cos(k.a); if (f > 0 && f < 15 && Math.abs(o.d - k.d) < 2.8 && o.v < k.v + 1) { l = o.d > 0 ? o.d - 4.4 : o.d + 4.4; bouchon = f < 6.5; } }
    let vl = 99; for (let j = 2; j < 4 + k.v * 0.42; j += 2) { const c = Math.abs(C.S[(k.i + j) % N].c); vl = Math.min(vl, 0.95 * man / (c + 0.005 * man) + j * 0.5); }
    vl *= this.niv; const [tx, tz] = C.pos(k.i + 4 + Math.round(k.v * 0.16), l), e = -ecart(Math.atan2(tx - k.x, tz - k.z) - k.a);
    return { dir: borne(e * 3.4, -1, 1), gaz: k.v > vl || bouchon ? 0 : 1, frein: k.v > vl + 2 ? 1 : 0, der: false };
  }
  simuler(dt, cmd) {
    const C = this.C, avant = this.t; this.t += dt;
    if (avant < 0) { for (const s of [-3, -2, -1]) if (avant < s && this.t >= s) this.evt('compte', -s); if (this.t >= 0) this.evt('compte', 0); }
    for (const k of this.autos) {
      const c = (k.moi && !k.fin) ? cmd : this.robot(k, dt), S = k.p, hors = Math.abs(k.d) > DEMI + 0.6;
      let vm = 46 + S.v * 1.7; const ac = 15 + S.a * 2.6;
      if (!k.moi || k.fin) vm *= this.niv * (1 + borne((this.moi.prog - k.prog) / 1200, -0.04, 0.05));
      for (const o of this.autos) if (o !== k) { const dx = o.x - k.x, dz = o.z - k.z, f = dx * Math.sin(k.a) + dz * Math.cos(k.a); if (f > 4 && f < 22 && Math.abs(o.d - k.d) < 2) { vm *= 1.05; break; } } // aspiration
      if (hors) vm *= 0.5;
      k.dir += (c.dir - k.dir) * Math.min(1, dt * 8); k.frein = c.frein;
      if (this.t >= 0) {
        if (c.frein) k.v -= (k.v > 0 ? 27 + S.f * 4.5 : 13) * (hors ? 0.6 : 1) * dt; else if (k.v < vm) k.v = Math.min(vm, k.v + ac * c.gaz * (1 - 0.8 * Math.max(0, k.v) / vm) * dt);
        if (k.v > vm) k.v += (vm - k.v) * Math.min(1, dt * (hors ? 1.8 : 0.8)); if (!c.gaz && !c.frein) k.v -= k.v * 0.28 * dt; k.v = Math.max(-9, k.v);
      }
      const glisse = c.der && k.v > 12; if (glisse) k.v -= (7 + 5 * Math.abs(k.dir)) * dt;
      const man = this.adherence(k), rot = k.dir * man * borne(k.v / 13, -1, 1) * (1 - 0.3 * borne(k.v / 60, 0, 1)) * (glisse ? 1.5 : 1) * (hors ? 0.8 : 1);
      k.a -= rot * dt; k.m += ecart(k.a - k.m) * Math.min(1, dt * (glisse ? 2.4 : hors ? 4.5 : 9)); const der = Math.abs(ecart(k.a - k.m)); if (der > 0.2) k.v -= der * 9 * dt; k.glisse = glisse && Math.abs(k.dir) > 0.15 || der > 0.2 || (c.frein && k.v > 26);
      k.x += Math.sin(k.m) * k.v * dt; k.z += Math.cos(k.m) * k.v * dt;
      this.caler(k);
      if (Math.abs(k.d) > MUR) { const s = C.S[k.i], g = Math.sign(k.d), e = g * MUR - k.d; k.x += s.nx * e; k.z += s.nz * e; k.d = g * MUR; const ta = Math.atan2(s.tx, s.tz), q = ecart(k.m - ta), vn = -Math.sin(q) * g * k.v; if (vn > 0) { if (vn > 5) { k.v *= 1 - borne(vn / 50, 0.12, 0.6); if (k.moi) { this.secousse = 0.3; this.evt('mur'); } } if (Math.abs(q) < 1.6) { k.m = ta + q * 0.3; k.a += ecart(ta - k.a) * 0.15; } } }
      const v = Math.max(0, k.v); let r = 1; while (r < 6 && v > RAPPORTS[r]) r++; k.rap = r; const b0 = RAPPORTS[r - 1], b1 = RAPPORTS[r] || 58; k.tr = this.t < 0 ? (c.gaz ? 0.7 + 0.1 * Math.sin(this.t * 30) : 0.15) : borne((r === 1 ? 0.15 : 0.45) + (r === 1 ? 0.85 : 0.55) * (v - b0) / (b1 - b0), 0.15, 1.05);
    }
    // contacts : chaque voiture vaut deux cercles
    for (let i = 0; i < 6; i++) for (let j = 0; j < i; j++) { const a = this.autos[i], b = this.autos[j]; if ((a.x - b.x) ** 2 + (a.z - b.z) ** 2 > 36) continue; for (const u of [-1.35, 1.35]) for (const w of [-1.35, 1.35]) { const dx = a.x + Math.sin(a.a) * u - b.x - Math.sin(b.a) * w, dz = a.z + Math.cos(a.a) * u - b.z - Math.cos(b.a) * w, q = Math.hypot(dx, dz); if (q < 2.3 && q > 0.01) { const e = (2.3 - q) / q * 0.5; a.x += dx * e; a.z += dz * e; b.x -= dx * e; b.z -= dz * e; const der = u > 0 && w < 0 ? [a, b] : u < 0 && w > 0 ? [b, a] : null; if (der && der[0].v > der[1].v) { const m = (der[0].v + der[1].v) / 2; der[0].v += (m - der[0].v) * 0.5; der[1].v += (m - der[1].v) * 0.5; } if ((a.moi || b.moi) && !this.tape) { this.tape = 0.6; this.evt('choc'); } } } }
    this.tape = Math.max(0, (this.tape || 0) - dt);
    [...this.autos].sort((a, b) => (a.fin || 1e9) - (b.fin || 1e9) || b.prog - a.prog).forEach((k, i) => k.rang = i + 1);
  }
  caler(k) {
    const { S, N } = this.C; let m = 1e9, b = k.i;
    for (let j = -8; j <= 8; j++) { const i = (k.i + j + N) % N, s = S[i], q = (s.x - k.x) ** 2 + (s.z - k.z) ** 2; if (q < m) { m = q; b = i; } }
    if (k.i > N * 0.8 && b < N * 0.2) { k.tour++; const t = this.t; if (k.tour > 0 && !k.fin && k.tours.length < k.tour) { k.tours.push(t - k.debut); if (k.moi && k.tour < TOURS) this.evt('tour', k.tour + 1); } if (k.tours.length === k.tour) k.debut = k.tour ? t : 0; if (k.tour >= TOURS && !k.fin) { k.fin = t; if (k.moi) { this.fini = true; this.evt('fin'); } } }
    else if (k.i < N * 0.2 && b > N * 0.8) k.tour--;
    k.i = b; const s = S[b], rx = k.x - s.x, rz = k.z - s.z; k.d = rx * s.nx + rz * s.nz; k.prog = k.tour * N + b + (rx * s.tx + rz * s.tz) / this.C.pas;
  }
  animer(dt, cam) {
    const h = this.C.h, T = performance.now() / 1000, M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
    for (const k of this.autos) {
      const g = k.vis.g, y = h(k.x, k.z) + 0.12, fx = Math.sin(k.a), fz = Math.cos(k.a);
      const pente = Math.atan2(h(k.x + fx * 2, k.z + fz * 2) - h(k.x - fx * 2, k.z - fz * 2), 4), dev = Math.atan2(h(k.x - fz * 1.5, k.z + fx * 1.5) - h(k.x + fz * 1.5, k.z - fx * 1.5), 3);
      g.position.set(k.x, y, k.z); g.rotation.set(-pente, k.a, -dev);
      const roulis = -k.dir * 0.055 * borne(k.v / 35, 0, 1), plonge = k.frein && k.v > 3 ? 0.03 : 0, co = k.vis.corps; co.rotation.z += (roulis - co.rotation.z) * Math.min(1, dt * 8); co.rotation.x += (plonge - co.rotation.x) * Math.min(1, dt * 8); k.vis.stop.visible = !!k.frein;
      k.om.position.set(k.x, y + 0.03, k.z); k.om.rotation.set(-pente, k.a, -dev, 'YXZ');
      k.roule += k.v * dt / 0.43; k.vis.roues.forEach((r, i) => { r.r.rotation.x = k.roule; if (i < 2) r.piv.rotation.y = -k.dir * 0.42; });
      if (dt > 0) for (const s of [-1, 1]) {
        const px = k.x - fx * 1.5 - fz * s, pz = k.z - fz * 1.5 + fx * s, jet = (c, n) => Math.random() < n && this.poussiere(px, y + 0.3, pz, c, (Math.random() - 0.5) * 3, 1 + Math.random(), (Math.random() - 0.5) * 3, 0.7);
        if (Math.abs(k.d) > DEMI + 0.6) { if (k.v > 10) jet(this.C.id === 'canyon' ? '#c98e5c' : '#8c7f62', 0.5); }
        else if (k.glisse) { jet('#f2f2f2', 0.45); const L = Math.max(0.6, k.v * dt * 1.15); M.compose(new THREE.Vector3(px, y + 0.02, pz), Q.setFromEuler(E.set(-pente, k.m, -dev, 'YXZ')), new THREE.Vector3(1, 1, L)); this.tr.setMatrixAt(this.ti++ % this.nt, M); this.tr.instanceMatrix.needsUpdate = true; }
      }
    }
    // Animation légère des spectateurs : balancement et bras levés, sans boucle coûteuse.
    this.sc.userData.spectateurs?.forEach((g, i) => {
      const t = T + (g.userData.phase || i);
      g.rotation.z = Math.sin(t * 2) * 0.035;
      g.position.y = g.userData.base + Math.abs(Math.sin(t * 3)) * 0.03;
      if (g.userData.bras) g.userData.bras.rotation.z = Math.sin(t * 3) * 0.15;
    });
    const pa = this.pts.geometry.attributes.position; for (let j = 0; j < this.np; j++) { const p = this.part[j]; if (!p) continue; p.vie -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.vie <= 0) { pa.setXYZ(j, 0, -999, 0); this.part[j] = null; } else pa.setXYZ(j, p.x, p.y, p.z); } pa.needsUpdate = true; this.pts.geometry.attributes.color.needsUpdate = true;
    // caméra
    const k = this.moi, por = cam.aspect < 1; this.camA += ecart(k.m - this.camA) * Math.min(1, dt * (k.fin ? 1 : 6)); this.secousse = Math.max(0, this.secousse - dt);
    const ang = k.fin ? this.camA + 2.5 + Math.sin(T * 0.3) * 0.5 : this.camA, D = por ? 8.8 : 7.0, H = por ? 3.5 : 2.35, cx = k.x - Math.sin(ang) * D, cz = k.z - Math.cos(ang) * D, y = h(k.x, k.z), tr = this.secousse * 0.5 + Math.max(0, k.v - 44) * 0.002;
    cam.position.set(cx + (Math.random() - 0.5) * tr, Math.max(y, h(cx, cz)) + H + (Math.random() - 0.5) * tr, cz); const l = k.fin ? 0 : 7; cam.lookAt(k.x + Math.sin(ang) * l, h(k.x + Math.sin(ang) * l, k.z + Math.cos(ang) * l) + 1.3, k.z + Math.cos(ang) * l);
    const f = (por ? 68 : 54) + Math.max(0, k.v) * 0.24; if (Math.abs(cam.fov - f) > 0.05) { cam.fov = f; cam.updateProjectionMatrix(); }
    this.sc.userData.ciel.position.copy(cam.position); this.sc.userData.soleil(k.x + Math.sin(ang) * 26, y, k.z + Math.cos(ang) * 26); if (this.sc.userData.mer) this.sc.userData.mer.offset.set(T * 0.02 % 1, T * 0.013 % 1);
    if (this.phare) { this.phare.position.set(k.x, y + 1.1, k.z); this.phare.target.position.set(k.x + Math.sin(k.a) * 22, y - 0.6, k.z + Math.cos(k.a) * 22); }
  }
}
const OMBRE = toile(64, 128, (g) => { g.filter = 'blur(6px)'; g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(10, 12, 44, 104); });
