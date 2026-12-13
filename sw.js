const CACHE = 'arena-logika-v11';
const FILES = ['./', './index.html', './style.css', './app.js', './games.js', './themes.js', './manifest.json', './icon.svg', './icon-192.png', './icon-512.png', './apple-touch-icon.png', './favicon-32.png',
  './img/shikaku.png', './img/slitherlink.png', './img/kenken.png', './img/sokoban.png', './img/masyu.png', './img/kandang-dua.png', './img/mine.png', './img/lightup.png', './img/lightsout.png', './img/rushhour.png', './img/2048.png', './img/flow.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('arena-logika-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) { e.respondWith(caches.open(CACHE).then((c) => c.match(req).then((m) => m || fetch(req).then((r) => { c.put(req, r.clone()); return r; })))); return; }
  if (url.origin !== location.origin || !url.pathname.startsWith(new URL('./', self.registration.scope).pathname)) return;
  const page = req.mode === 'navigate';
  e.respondWith(fetch(page ? new Request(req, { cache: 'no-store' }) : req).then((r) => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(page ? './index.html' : req, copy)); } return r; })
    .catch(() => caches.match(page ? './index.html' : req).then((m) => m || caches.match('./index.html'))));
});
