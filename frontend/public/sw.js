const CACHE_NAME = 'shyama-customer-v18';
const OFFLINE_URL = '/offline';

const PUBLIC_SHELL_ASSETS = [
  '/',
  '/nail-studio',
  '/jewellery',
  '/pop-ups',
  '/gallery',
  '/offline',
  '/brand/shyama-logo-light.png',
  '/brand/customer/icon-192.png',
  '/brand/customer/icon-512.png',
  '/images/offers/jewellery-offer.jpg',
  '/images/offers/nail-studio-offer.jpg',
  '/images/offers/popup-offer.jpg',
  '/images/showcase/aura-hoops.jpg',
  '/images/showcase/kashi-chain.jpg',
  '/images/showcase/pearl-drops.jpg',
  '/images/showcase/russian-biab.jpg',
  '/images/showcase/gold-french-nails.jpg',
];

const BYPASS_PREFIXES = ['/api/', '/account', '/admin'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PUBLIC_SHELL_ASSETS))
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
            .filter((key) => key.startsWith('shyama-customer-') && key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    void self.skipWaiting();
  }
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Strictly bypass API calls, private customer routes, and Admin PWA paths
  if (BYPASS_PREFIXES.some((prefix) => url.pathname.startsWith(prefix))) {
    return;
  }

  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            void caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(async () => {
          const cached = await caches.match(request);
          return cached || (await caches.match(OFFLINE_URL));
        })
    );
    return;
  }

  if (
    url.pathname.startsWith('/_next/static/') ||
    url.pathname.startsWith('/brand/customer/') ||
    url.pathname.startsWith('/images/')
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
