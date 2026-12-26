// Keeps a copy of the page so it opens with no network.
// Each visit shows the saved copy at once and fetches a newer one for next time.
const CACHE = 'round-click-blocks-v1';
const FILES = ['./', 'index.html', 'three.min.js', 'OrbitControls.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));

// Other pages share this address, so clear only this page's own old copies.
self.addEventListener('activate', e => e.waitUntil(
  caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('round-click-blocks-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim())));

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  const fresh = fetch(e.request, { cache: 'no-cache' }).then(async r => {
    if (r.ok) { const copy = r.clone(); await caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return r;
  });
  e.respondWith(caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true })).then(hit => hit || fresh));
  e.waitUntil(fresh.catch(() => {}));
});
