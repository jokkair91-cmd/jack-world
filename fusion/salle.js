// JACK FUSION — la salle de montage : onglets des trois postes et écran de projection.
(function () {
  document.documentElement.classList.add('js');

  // Onglets Montage / Audio / Photo
  var onglets = Array.prototype.slice.call(document.querySelectorAll('.onglets [role=tab]'));
  function choisir(tab, focus) {
    onglets.forEach(function (t) {
      var actif = t === tab;
      t.setAttribute('aria-selected', actif ? 'true' : 'false');
      t.tabIndex = actif ? 0 : -1;
      var p = document.getElementById(t.getAttribute('aria-controls'));
      if (p) p.hidden = !actif;
    });
    if (focus) tab.focus();
  }
  onglets.forEach(function (t, i) {
    t.addEventListener('click', function () { choisir(t); });
    t.addEventListener('keydown', function (e) {
      var k = e.key, j = -1;
      if (k === 'ArrowRight' || k === 'ArrowDown') j = (i + 1) % onglets.length;
      else if (k === 'ArrowLeft' || k === 'ArrowUp') j = (i - 1 + onglets.length) % onglets.length;
      else if (k === 'Home') j = 0;
      else if (k === 'End') j = onglets.length - 1;
      if (j > -1) { e.preventDefault(); choisir(onglets[j], true); }
    });
  });

  // L'écran de projection s'allume quand on y arrive
  var ecran = document.querySelector('.ecran');
  if (!ecran) return;
  if (!('IntersectionObserver' in window)) { ecran.classList.add('allume'); return; }
  var io = new IntersectionObserver(function (entrees) {
    entrees.forEach(function (e) {
      if (e.isIntersecting) { ecran.classList.add('allume'); io.disconnect(); }
    });
  }, { threshold: 0.45 });
  io.observe(ecran);
})();
