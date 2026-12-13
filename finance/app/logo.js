// Logo Jack Finance : emblème JF (J émeraude, F bleu roi, anneau d'or), image 3D.
function logoSvg(p = 'l', anime = false) {
  return `<img class="logo-jf ${anime ? 'logo-anime' : ''}" src="images/logo/embleme.webp" alt="Jack Finance" width="512" height="512">`;
}
