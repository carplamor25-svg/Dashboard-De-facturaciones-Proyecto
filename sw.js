const CACHE_VERSION = 'dashboard-public-v2';
const STATIC_ASSETS = [
  './',
  './index.html',
  './assets/tailwind.css',
  './assets/responsive.css',
  './assets/page-overrides.css',
  './assets/vendor-lucide.min.js',
  './assets/performance.js',
  './assets/public.js',
  './assets/app.js',
  './assets/bascont.js',
  './assets/correos.js',
  './assets/gestor.js',
  './assets/app-responsive.css',
  './assets/i18n-local.js',
  './assets/fonts/plus-jakarta-sans-latin.woff2',
  './assets/fonts/jetbrains-mono-latin.woff2',
  './assets/qr-telegram.png',
  './assets/qr-telegram.jpg',
  './manifest.webmanifest',
  './assets/pwa-icon-192.png',
  './assets/pwa-icon-512.png',
  './app/',
  './bascont/',
  './correos_cor/',
  './gestor/'
];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_VERSION).then(cache => cache.addAll(STATIC_ASSETS)));
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(key => key !== CACHE_VERSION).map(key => caches.delete(key)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  const requestUrl = new URL(event.request.url);
  if (event.request.method !== 'GET'
      || requestUrl.origin !== self.location.origin
      || requestUrl.pathname.includes('/api/')) {
    return;
  }

  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request)
        .then(response => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE_VERSION).then(cache => cache.put(event.request, copy));
          }
          return response;
        })
        .catch(async () => (await caches.match(event.request)) || caches.match('./index.html'))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request, { ignoreSearch: true }).then(cached => {
      if (cached) return cached;
      return fetch(event.request).then(response => {
        const copy = response.clone();
        caches.open(CACHE_VERSION).then(cache => cache.put(event.request, copy));
        return response;
      });
    })
  );
});
