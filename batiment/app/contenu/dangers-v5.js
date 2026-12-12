/* =========================================================
   Jack Bâtiment — chasse aux dangers V5 (scènes ChatGPT)
   Remplace le dessin de chaque scène par l'image du pack
   et replace les zones à cliquer sur les nouveaux dessins.
   L'image (1672 × 941) est posée dans la scène 800 × 500 :
   largeur 800, hauteur 450, décalée de 25 en haut.
   ========================================================= */
(function () {
  "use strict";
  const D = window.DANGERS;
  if (!D || !D.scenes) return;
  const K = 800 / 1672, Y0 = 25;
  // [x, y, rayon] en pixels de l'image, dans l'ordre des dangers de contenu/dangers.js
  const ZONES = {
    facade: [[532, 251, 106], [722, 46, 68], [821, 517, 53], [517, 699, 106], [1163, 640, 150]],
    tranchee: [[638, 714, 129], [167, 456, 152], [866, 730, 76], [1011, 281, 91], [1406, 342, 114]],
    interieur: [[821, 669, 106], [350, 608, 190], [1246, 790, 129], [1026, 486, 129], [1459, 426, 167]],
  };
  D.scenes.forEach((s) => {
    const z = ZONES[s.id];
    if (!z || z.length !== s.dangers.length) return;
    s.dessin = () => `<rect width="800" height="500" fill="#11161b"/>
      <image href="images/v5/scenes/${s.id}.webp" x="0" y="${Y0}" width="800" height="450" preserveAspectRatio="xMidYMid slice"/>`;
    s.dangers.forEach((d, i) => {
      d.x = Math.round(z[i][0] * K); d.y = Math.round(Y0 + z[i][1] * K); d.r = Math.round(z[i][2] * K);
    });
  });
})();
