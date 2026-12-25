const CACHE_NAME = 'shyama-admin-v1';
const OFFLINE_URL = '/offline';

// Admin PWA caches ONLY static shell/brand assets and the offline notice.
// It NEVER caches /api/* responses, customer info, appointments, or inventory state.
const STATIC_SHELL_ASSETS = [
  '/offline',
  '/brand/logo-placeholder.svg',
  '/brand/icon-192.png',
  '/brand/icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(STATIC_SHELL_ASSETS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith('shyama-admin-') && key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Strictly bypass all API traffic
  if (url.pathname.startsWith('/api/')) {
    return;
  }

  // Network-only for all operational admin routes; fall back to /offline when disconnected
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(async () => caches.match(OFFLINE_URL))
    );
    return;
  }

  if (
    url.pathname.startsWith('/_next/static/') ||
    url.pathname.startsWith('/brand/')
  ) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then((response) => {
            if (response.ok) {
              const copy = response.clone();
              void caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
            }
            return response;
          })
      )
    );
  }
});
