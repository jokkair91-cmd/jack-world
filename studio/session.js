/* JACK22 Studio — page « La session » : le voyant ON AIR s'allume quand la piste voix est à l'écran. */
(function () {
  var voyant = document.querySelector('.onair');
  var voix = document.querySelector('[data-onair]');
  if (!voyant || !voix || !('IntersectionObserver' in window)) return;
  new IntersectionObserver(function (es) {
    es.forEach(function (e) { voyant.classList.toggle('allume', e.isIntersecting); });
  }, { rootMargin: '-15% 0px -15% 0px' }).observe(voix);
})();
