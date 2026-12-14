/* J-DJ — page « La cabine » : le crossfader du haut glisse de A vers B pendant que tu descends. */
(function () {
  var f = document.querySelector('.fader');
  if (!f) return;
  function maj() {
    var max = document.documentElement.scrollHeight - innerHeight;
    var p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
    f.style.setProperty('--p', (p * 100).toFixed(1) + '%');
  }
  addEventListener('scroll', maj, { passive: true });
  addEventListener('resize', maj);
  maj();
})();
