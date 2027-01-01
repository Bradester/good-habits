const CACHE = 'good-habits-v9'; // raise this number with every release
const FILES = ['./', 'app.js', 'plan.js', 'store.js', 'streak.js', 'daily.js', 'quotes.js', 'figures.js', 'health.js', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png',
  'audio/bell-14min.m4a'];
self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil((async () => {
  const old = (await caches.keys()).filter(k => /^(bell-test|good-habits)-/.test(k) && k !== CACHE);
  await Promise.all(old.map(k => caches.delete(k)));
  await self.clients.claim();
  // The bell test page cannot reload itself, so replace it from here. Later versions do it themselves between sessions.
  if (old.some(k => k.startsWith('bell-test-'))) {
    const pages = await self.clients.matchAll({ type: 'window' });
    // Not awaited: the reload waits for this worker to finish activating.
    pages.forEach(p => p.navigate(p.url).catch(() => {}));
  }
})()));
self.addEventListener('fetch', e => {
  if (e.request.method === 'GET') e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
