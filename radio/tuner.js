/* Jack Radio — page « Le tuner » : aiguille du cadran, décor qui change, léger mouvement à la souris. */
(function () {
  var entete = document.querySelector('.entete');
  var decor = document.querySelectorAll('.decor img');
  var aiguille = document.querySelector('.aiguille');
  var lcdFreq = document.querySelector('.ecran-lcd b');
  var lcdNom = document.querySelector('.ecran-lcd small');
  var arrets = document.querySelectorAll('.echelle .arret');
  var MIN = 87.5, MAX = 108;
  function pos(f) { return ((f - MIN) / (MAX - MIN) * 100) + '%'; }
  arrets.forEach(function (a) { a.style.left = pos(parseFloat(a.dataset.freq)); });
  function regler(el) {
    var f = parseFloat(el.dataset.freq), d = el.dataset.decor;
    aiguille.style.left = pos(f);
    lcdFreq.textContent = f.toFixed(1);
    lcdNom.textContent = 'FM · ' + el.dataset.nom;
    decor.forEach(function (img) { img.classList.toggle('actif', img.dataset.decor === d); });
    arrets.forEach(function (a) { a.classList.toggle('actif', a.dataset.freq === el.dataset.freq); });
  }
  var zones = document.querySelectorAll('[data-freq][data-decor]');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) regler(e.target); });
    }, { rootMargin: '-45% 0px -45% 0px' });
    zones.forEach(function (z) { io.observe(z); });
  }
  regler(zones[0]);
  function surDefile() { entete.classList.toggle('plein', scrollY > 40); }
  addEventListener('scroll', surDefile, { passive: true }); surDefile();
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var racine = document.documentElement;
    addEventListener('pointermove', function (e) {
      racine.style.setProperty('--px', ((e.clientX / innerWidth - .5) * -18).toFixed(1) + 'px');
      racine.style.setProperty('--py', ((e.clientY / innerHeight - .5) * -12).toFixed(1) + 'px');
    }, { passive: true });
  }
})();
