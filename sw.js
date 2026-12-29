const CACHE = 'bell-test-v1';
const FILES = ['./', 'app.js', 'manifest.webmanifest', 'icons/icon-180.png', 'icons/icon-192.png',
  'audio/bell-1min.m4a', 'audio/bell-14min.m4a'];
self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('bell-test-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method === 'GET') e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
});
