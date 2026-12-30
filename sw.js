/* SONO WORLD service worker — versioned cache, prompt updates, offline fallback */
const VERSION = 'sono-world-v33';
const PRECACHE = [
  './', 'index.html', 'worlds.html', 'ambience.html', 'wallpapers.html', 'my-space.html', '404.html',
  'css/sono.css',
  'js/app.js', 'js/router.js', 'js/content.js', 'js/audio.js', 'js/home.js', 'js/worlds.js', 'js/ambience.js', 'js/wallpapers.js', 'js/my-space.js',
  'data/worlds.json', 'data/scenes.json', 'data/wallpapers.json', 'data/audio.json',
  'assets/audio/ocean-dream.opus', 'assets/audio/forest-sanctuary.opus',
  'assets/audio/aurora-night.opus', 'assets/audio/cosmic-silence.opus',
  'assets/audio/rainy-retreat.opus', 'assets/audio/dreamscape.opus',
  'manifest.webmanifest', 'assets/sono-icon.svg', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png', 'apple-touch-icon.png', 'favicon-32x32.png', 'favicon-16x16.png'
];
const CODE_FILE = /\.(?:html|js|css|json|webmanifest)$/i;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(VERSION).then((cache) => Promise.all(PRECACHE.map((url) =>
      fetch(new Request(url, { cache: 'reload' }))
        .then((res) => (res && res.ok ? cache.put(url, res) : null))
        .catch(() => null)
    ))).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('sono-world-') && k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

function cacheMatch(cache, req) {
  return cache.match(req).then((hit) => hit || cache.match(req, { ignoreSearch: true }));
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (!url.pathname.startsWith(self.registration.scope.replace(self.location.origin, ''))) return;

  const cachePromise = caches.open(VERSION);

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req, { cache: 'no-cache' }).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          event.waitUntil(cachePromise.then((cache) => cache.put(req, copy)).catch(() => {}));
        }
        return res;
      }).catch(() =>
        cachePromise.then((cache) => cacheMatch(cache, req).then((hit) =>
          hit || cache.match('404.html').then((f) =>
            f ? new Response(f.body, { status: 404, statusText: 'Not Found', headers: f.headers }) : Response.error()
          )
        ))
      )
    );
    return;
  }

  /* Code and data: network-first so a deploy is visible on the very next load; cache is the offline fallback. */
  if (CODE_FILE.test(url.pathname)) {
    event.respondWith(
      fetch(req, { cache: 'no-cache' }).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          event.waitUntil(cachePromise.then((cache) => cache.put(req, copy)).catch(() => {}));
        }
        return res;
      }).catch(() => cachePromise.then((cache) => cacheMatch(cache, req)).then((hit) => hit || Response.error()))
    );
    return;
  }

  /* Media (wallpapers, audio, icons): cache-first for speed, with a background refresh. */
  event.respondWith(
    cachePromise.then((cache) => cacheMatch(cache, req).then((hit) => {
      const network = fetch(req).then((res) => {
        if (res && res.ok) {
          const copy = res.clone();
          event.waitUntil(cache.put(req, copy).catch(() => {}));
        }
        return res;
      }).catch(() => hit || Response.error());
      return hit || network;
    }))
  );
});
