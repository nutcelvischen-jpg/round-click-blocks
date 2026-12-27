// Keeps a copy of the page so it opens with no network.
// The page itself comes from the network when there is one, so a new version shows at once.
// The other files come from the saved copy and are refreshed for next time.
const CACHE = 'round-click-blocks-v3';
const FILES = ['./', 'index.html', 'three.min.js', 'OrbitControls.js', 'numbers.mp3', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];

self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));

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
  const saved = caches.open(CACHE).then(c => c.match(e.request, { ignoreSearch: true }));
  const slow = new Promise(r => setTimeout(r, 3000)).then(() => saved).then(hit => hit || fresh);
  e.respondWith(e.request.mode === 'navigate'
    ? Promise.race([fresh, slow]).catch(() => saved).then(r => r || Response.error())
    : saved.then(hit => hit || fresh));
  e.waitUntil(fresh.catch(() => {}));
});
