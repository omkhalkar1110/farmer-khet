// Service Worker for Khet-Seva AI - Rural Offline Agronomy Hub
const CACHE_NAME = 'khet-seva-agronomy-v1';

// Static assets pre-cached during Service Worker installation
const PRECACHE_ASSETS = [
  '/',
  '/index.html',
  '/manifest.json',
  '/robots.txt',
  '/sitemap.xml',
  '/icon.svg',
  '/icon-192.svg',
  '/icon-512.svg'
];

// Install Event: Pre-cache static shell & core assets
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[Khet-Seva ServiceWorker] Pre-caching offline app shell');
      return cache.addAll(PRECACHE_ASSETS);
    }).then(() => self.skipWaiting())
  );
});

// Activate Event: Cleanup legacy cache versions
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter((cache) => cache !== CACHE_NAME)
          .map((cache) => {
            console.log('[Khet-Seva ServiceWorker] Deleting old cache:', cache);
            return caches.delete(cache);
          })
      );
    }).then(() => self.clients.claim())
  );
});

// Fetch Event: Offline-first smart caching strategy
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Ignore non-GET requests or chrome-extension requests
  if (request.method !== 'GET' || !url.protocol.startsWith('http')) {
    return;
  }

  // Strategy 1: HTML Navigation Requests (Network First -> Cache Fallback -> App Shell)
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.status === 200) {
            const responseClone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, responseClone));
          }
          return response;
        })
        .catch(async () => {
          console.log('[Khet-Seva ServiceWorker] Network failed, rendering offline App Shell');
          const cache = await caches.open(CACHE_NAME);
          const cachedResponse = await cache.match(request) || await cache.match('/index.html') || await cache.match('/');
          return cachedResponse;
        })
    );
    return;
  }

  // Strategy 2: API Calls (/api/*) (Network First -> Offline JSON Fallback)
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.status === 200) {
            const responseClone = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, responseClone));
          }
          return response;
        })
        .catch(async () => {
          console.log('[Khet-Seva ServiceWorker] API request failed offline:', url.pathname);
          const cache = await caches.open(CACHE_NAME);
          const cachedResponse = await cache.match(request);
          if (cachedResponse) {
            return cachedResponse;
          }
          // Return graceful JSON offline fallback if no cached API response exists
          return new Response(
            JSON.stringify({
              offline: true,
              status: "offline_fallback",
              message: "Network unavailable. Serving Khet-Seva local agronomy offline calculations."
            }),
            {
              status: 200,
              headers: { 'Content-Type': 'application/json' }
            }
          );
        })
    );
    return;
  }

  // Strategy 3: Static Assets (JS, CSS, Images, Fonts) (Cache First -> Network Fallback)
  event.respondWith(
    caches.match(request).then((cachedResponse) => {
      if (cachedResponse) {
        // Fetch background update to keep cache fresh
        fetch(request)
          .then((networkResponse) => {
            if (networkResponse && networkResponse.status === 200) {
              caches.open(CACHE_NAME).then((cache) => cache.put(request, networkResponse));
            }
          })
          .catch(() => {/* Silent catch offline background sync */});
        return cachedResponse;
      }

      // Fetch from network and dynamically cache
      return fetch(request).then((networkResponse) => {
        if (!networkResponse || networkResponse.status !== 200 || networkResponse.type !== 'basic') {
          return networkResponse;
        }
        const responseToCache = networkResponse.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(request, responseToCache));
        return networkResponse;
      }).catch(() => {
        // Fallback for missing offline image/asset
        if (request.headers.get('accept')?.includes('image')) {
          return caches.match('/icon.svg');
        }
      });
    })
  );
});
