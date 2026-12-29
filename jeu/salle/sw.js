// JACK JEUX : garde les jeux en mémoire pour qu'ils s'installent et s'ouvrent aussi sans connexion.
// Réseau d'abord : en ligne, on reçoit toujours la dernière version ; hors ligne, on reprend la dernière copie gardée.
const CACHE = 'jackworld-jeux-2026-12-30-dix-corps';
const DEPART = ['index.html', 'manifest.webmanifest', 'three.min.js', 'modeles.js', 'circuits.js', 'course.js', 'corps.js', 'monde.js', 'combat.js', 'foot.js', 'aventure.js', 'app.js', 'salles.js'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(DEPART)).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith('jackworld-jeux-') && key !== CACHE).map(key => caches.delete(key))
  )));
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  const req = event.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return;
  event.respondWith(fetch(req).then(response => {
    if (response.ok && (response.type === 'basic' || response.type === 'cors')) {
      const copie = response.clone();
      caches.open(CACHE).then(cache => cache.put(req, copie));
    }
    return response;
  }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || (req.mode === 'navigate' ? caches.match(DEPART[0]) : undefined))));
});
