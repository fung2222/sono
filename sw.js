/* SONO WORLD service worker — versioned cache, safe updates, offline fallback */
const VERSION = 'sono-world-v10';
const PRECACHE = [
  './', 'index.html', 'worlds.html', 'ambience.html', 'wallpapers.html', 'my-space.html', '404.html',
  'css/sono.css',
  'js/app.js', 'js/router.js', 'js/content.js', 'js/audio.js', 'js/home.js', 'js/worlds.js', 'js/ambience.js', 'js/wallpapers.js', 'js/my-space.js',
  'data/worlds.json', 'data/wallpapers.json', 'data/audio.json',
  'assets/audio/ocean-dream.opus', 'assets/audio/forest-sanctuary.opus',
  'assets/audio/aurora-night.opus', 'assets/audio/cosmic-silence.opus',
  'assets/audio/rainy-retreat.opus', 'assets/audio/dreamscape.opus',
  'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(VERSION).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('sono-world-') && k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (!url.pathname.startsWith(self.registration.scope.replace(self.location.origin, ''))) return;

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).then((res) => {
        const copy = res.clone();
        caches.open(VERSION).then((c) => c.put(req, copy)).catch(() => {});
        return res;
      }).catch(() =>
        caches.match(req).then((hit) => hit || caches.match(req, { ignoreSearch: true }).then((baseHit) => baseHit || caches.match('404.html').then((f) =>
          f ? new Response(f.body, { status: 404, statusText: 'Not Found', headers: f.headers }) : Response.error()
        ))
      ))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((hit) => hit || caches.match(req, { ignoreSearch: true })).then((hit) => {
      const net = fetch(req).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          caches.open(VERSION).then((c) => c.put(req, copy)).catch(() => {});
        }
        return res;
      }).catch(() => hit);
      return hit || net;
    })
  );
});
