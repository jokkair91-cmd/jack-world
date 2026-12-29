(() => {
  'use strict';
  // Musique de chaque site Jack World : démarre toute seule (ou au premier geste si le navigateur bloque),
  // et un petit bouton rond en bas à droite permet de la couper. Le choix est retenu sur tous les sites.
  if (window.self !== window.top || document.getElementById('jack-world-musique')) return;
  const script = document.currentScript;
  const base = new URL('.', script.src);
  const relative = decodeURIComponent(location.pathname.slice(base.pathname.length));
  const pistes = {
    'j-dj/': ['01', 'Minuit sur les platines'], 'studio/': ['02', 'Rouge studio'], 'radio/': ['03', 'Fréquence solaire'],
    'blabla/': ['04', 'Passeport'], 'batiment/': ['05', 'Chantier de nuit'], 'bours/': ['06', 'Première mise'],
    'desk/': ['07', 'Sous la glace'], 'sport/': ['08', 'Dernière série'], 'finance/': ['09', 'En équilibre'],
    'ia/': ['10', 'Mémoire vive'], 'fusion/': ['11', 'Chambre noire'], 'jeu/': ['12', 'Dernier tour'],
    'street/': ['13', 'Les toits de Kanzora'], 'prompt/': ['14', 'L’encre bleue']
  };
  const cle = Object.keys(pistes).find(k => relative.startsWith(k));
  if (!cle || /\/app\//.test(relative)) return;
  const [num, titre] = pistes[cle];
  const CLE = 'jackworld.musique';
  let coupee = false;
  try { coupee = localStorage.getItem(CLE) === 'off'; } catch {}

  const audio = new Audio(new URL('album/' + num + '.mp3', base).href);
  audio.loop = true; audio.volume = 0.45; audio.preload = 'auto';

  const host = document.createElement('div');
  host.id = 'jack-world-musique';
  host.style.cssText = 'position:fixed!important;right:14px!important;bottom:calc(14px + env(safe-area-inset-bottom))!important;z-index:2147482999!important;';
  const shadow = host.attachShadow({ mode: 'open' });
  shadow.innerHTML = `<style>
button{all:unset;box-sizing:border-box;width:46px;height:46px;border-radius:50%;display:grid;place-items:center;cursor:pointer;background:#0d0d12e6;color:#fff;border:1px solid #ffffff38;box-shadow:0 4px 14px #0007;font:20px/1 system-ui,sans-serif}
button:hover{border-color:#fff}button:focus-visible{outline:3px solid #ffbf47;outline-offset:2px}
button.off{opacity:.7}
.barres{display:flex;gap:3px;align-items:flex-end;height:18px}.barres i{width:4px;background:#fff;border-radius:2px;animation:b 1s ease-in-out infinite}
.barres i:nth-child(2){animation-delay:-.3s}.barres i:nth-child(3){animation-delay:-.6s}
@keyframes b{0%,100%{height:5px}50%{height:18px}}
@media (prefers-reduced-motion:reduce){.barres i{animation:none;height:12px}}
</style><button type="button"></button>`;
  const bouton = shadow.querySelector('button');

  const montre = () => {
    const joue = !audio.paused;
    bouton.classList.toggle('off', !joue);
    bouton.innerHTML = joue ? '<span class="barres" aria-hidden="true"><i></i><i></i><i></i></span>' : '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5 6 9H3v6h3l5 4z"/><path d="m16 9 5 6M21 9l-5 6"/></svg>';
    const t = joue ? 'Couper la musique (« ' + titre + ' »)' : 'Mettre la musique (« ' + titre + ' »)';
    bouton.setAttribute('aria-label', t); bouton.title = t;
  };
  const lance = () => audio.play().then(montre).catch(() => {});

  // Le navigateur bloque souvent le son avant le premier geste : on démarre alors au premier toucher ou clic.
  const premierGeste = e => {
    if (e.composedPath && e.composedPath().includes(host)) return; // le bouton gère lui-même
    enlever();
    if (!coupee && audio.paused) lance();
  };
  const evts = ['pointerdown', 'keydown', 'touchstart'];
  const enlever = () => evts.forEach(t => removeEventListener(t, premierGeste, true));

  bouton.addEventListener('click', () => {
    enlever();
    if (audio.paused) { coupee = false; lance(); } else { coupee = true; audio.pause(); montre(); }
    try { localStorage.setItem(CLE, coupee ? 'off' : 'on'); } catch {}
  });
  audio.addEventListener('pause', montre); audio.addEventListener('play', montre);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { if (!audio.paused) { audio.pause(); audio.dataset.reprendre = '1'; } }
    else if (audio.dataset.reprendre && !coupee) { delete audio.dataset.reprendre; lance(); }
  });

  // Une vidéo ou un autre son de la page démarre : la musique se met en pause (sans être coupée pour de bon).
  document.addEventListener('play', e => { if (e.target !== audio && !audio.paused) audio.pause(); }, true);
  const pret = () => {
    document.body.append(host); montre();
    if (coupee) return;
    audio.play().then(montre).catch(() => evts.forEach(t => addEventListener(t, premierGeste, true)));
  };
  if (document.body) pret(); else addEventListener('DOMContentLoaded', pret);
})();
