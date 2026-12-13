/* Jack Radio : ambiance. La lumière prend la couleur du badge de la station choisie,
   le nom s'allume comme un néon, projecteurs et égaliseur pendant l'écoute. */
(function () {
  const section = document.querySelector('.wheel-section'), nom = document.getElementById('selectedName'), dispo = document.getElementById('availability');
  if (!section || !nom) return;
  const racine = document.documentElement, cache = {};
  const proj = document.createElement('div'); proj.className = 'projecteurs'; proj.setAttribute('aria-hidden', 'true'); proj.innerHTML = '<b></b><i></i><i></i><i></i>';
  section.prepend(proj);
  // Décor vivant : fumée, lumières qui scintillent, profondeur qui suit la souris (ou l'inclinaison du téléphone)
  function decorer(zone, toujours) {
    if (!zone) return;
    let calque = zone.querySelector(':scope > .projecteurs');
    if (!calque) { calque = document.createElement('div'); calque.className = 'projecteurs'; calque.setAttribute('aria-hidden', 'true'); zone.prepend(calque); }
    if (toujours) calque.classList.add('toujours');
    const f = document.createElement('span'); f.className = 'fumee'; calque.prepend(f);
    for (let i = 0; i < 14; i++) { const l = document.createElement('span'); l.className = 'lumiere'; l.style.left = (5 + Math.random() * 90) + '%'; l.style.top = (8 + Math.random() * 55) + '%'; l.style.animationDelay = (-Math.random() * 3) + 's'; l.style.scale = (.5 + Math.random() * .9).toFixed(2); calque.append(l); }
  }
  decorer(section, false);
  decorer(document.querySelector('.stage'), true);
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let att = 0;
    const bouge = (x, y) => { cancelAnimationFrame(att); att = requestAnimationFrame(() => { racine.style.setProperty('--px', (x * -18).toFixed(1) + 'px'); racine.style.setProperty('--py', (y * -12).toFixed(1) + 'px'); }); };
    addEventListener('pointermove', e => { if (e.pointerType === 'mouse') bouge(e.clientX / innerWidth - .5, e.clientY / innerHeight - .5); }, { passive: true });
    addEventListener('deviceorientation', e => { if (e.gamma != null) bouge(Math.max(-1, Math.min(1, e.gamma / 30)) / 2, Math.max(-1, Math.min(1, (e.beta - 45) / 30)) / 2); }, { passive: true });
  }
  if (dispo) { const eq = document.createElement('div'); eq.className = 'eq-direct'; eq.setAttribute('aria-hidden', 'true'); eq.innerHTML = '<i></i>'.repeat(7); dispo.before(eq); }
    function couleurDe(src, fin) {
    if (cache[src]) return fin(cache[src]);
    const img = new Image(); img.onload = () => {
      try {
        const c = document.createElement('canvas'); c.width = c.height = 24; const x = c.getContext('2d'); x.drawImage(img, 0, 0, 24, 24);
        const d = x.getImageData(0, 0, 24, 24).data; let r = 0, g = 0, b = 0, n = 0;
        for (let i = 0; i < d.length; i += 4) { const mx = Math.max(d[i], d[i + 1], d[i + 2]), mn = Math.min(d[i], d[i + 1], d[i + 2]); if (d[i + 3] < 200 || mx < 90 || mx - mn < 60) continue; r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; }
        if (!n) return; r /= n; g /= n; b /= n; const k = 255 / Math.max(r, g, b);
        cache[src] = `rgb(${Math.round(r * k)}, ${Math.round(g * k)}, ${Math.round(b * k)})`; fin(cache[src]);
      } catch (e) { /* image d'une autre origine : on garde le rose */ }
    }; img.src = src;
  }
  function majAmbiance() {
    const active = document.querySelector('.wheel-card.is-active .wheel-badge');
    if (active) couleurDe(active.getAttribute('src'), c => racine.style.setProperty('--ambiance', c));
    nom.classList.remove('allume'); void nom.offsetWidth; nom.classList.add('allume');
  }
  new MutationObserver(majAmbiance).observe(nom, { childList: true, characterData: true, subtree: true });
  majAmbiance();
})();
