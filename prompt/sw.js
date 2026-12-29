// L'appli a déménagé dans app/. Cet ancien service worker se retire pour laisser place au site.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil((async () => {
  const keys = await caches.keys(); await Promise.all(keys.filter(k => k.startsWith('jackworld-desk') || k.startsWith('jackworld-prompt')).map(k => caches.delete(k)));
  await self.registration.unregister();
  for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate(c.url);
})()));
