// Bump this version whenever the app shell or caching rules change so
// installed PWAs drop stale caches on activate.
const CACHE_NAME = 'studia-pwa-v4';
// The build injects hashed JS/CSS asset URLs at the __PRECACHE__ token
// (see the studia-precache-sw plugin in vite.config.js) so the very first
// visit leaves a fully offline-capable shell, not just HTML + icons.
const APP_SHELL = ['./', './index.html', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/icon.svg' , "./assets/index-DC1Dn25f.css", "./assets/index-CuoL9B20.js"];

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAME);
      // Cache each shell asset independently: one 404 must not abort the
      // whole install (cache.addAll is atomic), and failures are logged so
      // a broken offline shell is observable instead of silent.
      const results = await Promise.allSettled(APP_SHELL.map((url) => cache.add(url)));
      results.forEach((result, index) => {
        if (result.status === 'rejected') {
          console.error(`Studia SW: failed to cache app-shell asset ${APP_SHELL[index]}`, result.reason);
        }
      });
    })().catch((error) => {
      console.error('Studia SW: app-shell caching failed during install', error);
    })
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  // Manifest must be network-first or unhashed-shell updates lag a deploy
  // behind (and its URL is the one place browsers revalidate eagerly).
  if (url.pathname.endsWith('manifest.webmanifest')) {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res.ok) {
            const clone = res.clone();
            event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.put(request, clone)));
          }
          return res;
        })
        .catch(() => caches.match(request))
    );
    return;
  }

  // Navigation requests: network-first with offline index.html fallback.
  // Only successful responses may overwrite the offline shell.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((res) => {
          if (res.ok) {
            const clone = res.clone();
            event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.put('./index.html', clone)));
          }
          return res;
        })
        .catch(() => caches.match('./index.html'))
    );
    return;
  }

  // Static assets & fonts: cache-first with background refresh
  event.respondWith(
    caches.match(request).then((cached) => {
      const fetchPromise = fetch(request)
        .then((networkRes) => {
          if (networkRes && (networkRes.status === 200 || networkRes.type === 'opaque')) {
            const clone = networkRes.clone();
            event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.put(request, clone)));
          }
          return networkRes;
        })
        .catch(() => cached);

      return cached || fetchPromise;
    })
  );
});
