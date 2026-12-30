// Offline support: caches the game so it opens without a connection.
const CACHE = 'aerostart-v10';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './copperhead.jpg', './flyover-hotel.jpg', './flyover-gas.jpg', './flyover-golf.jpg', './ardennes.jpg', './flyover-hospital.jpg', './flyover-cruise.jpg', './flyover-lobster.jpg', './flyover-burger.jpg', './flyover-lounge.jpg', './flyover-concert.jpg', './flyover-rental.jpg', './cities.js', './terms_01.html', './privacy_01.html'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; })
    .catch(() => caches.match(e.request).then(r => r || caches.match('./index.html'))));
});
