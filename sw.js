const CACHE_NAME = 'casa-normandia-pwa-v3';

// Recursos esenciales para carga inmediata y modo offline
const PRECACHE_ASSETS = [
  './',
  './index.html',
  './index-en.html',
  './nilo.html',
  './concierge.html',
  './galeria.html',
  './politicas.html',
  './policies.html',
  './respuestas-rapidas.html',
  './manifest.json',
  './manifest-nilo.json',
  './manifest-respuestas.json',
  './favicon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-512-maskable.png',
  './icons/nilo-icon-192.png',
  './icons/nilo-icon-512.png',
  './icons/nilo-icon-512-maskable.png',
  './icons/ops-icon-192.png',
  './icons/ops-icon-512.png',
  './icons/ops-icon-512-maskable.png',
  './logo_casa_normandia.svg',
  './logo_granja_nilo.svg'
];

// 1. Instalación tolerante a fallos: si algún archivo puntual no existe, NO aborta el SW
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      await Promise.allSettled(
        PRECACHE_ASSETS.map((asset) =>
          cache.add(asset).catch((err) => {
            console.warn('[SW] No se pudo precachear:', asset, err);
          })
        )
      );
    }).then(() => self.skipWaiting())
  );
});

// 2. Activación: purga versiones antiguas del cache
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

// 3. Fetch: Stale-While-Revalidate seguro para recursos del mismo origen
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  if (url.origin !== location.origin) return;

  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const cachedResponse = await cache.match(event.request);

      const fetchPromise = fetch(event.request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200 && networkResponse.type === 'basic') {
            cache.put(event.request, networkResponse.clone());
          }
          return networkResponse;
        })
        .catch(() => cachedResponse);

      return cachedResponse || fetchPromise;
    })
  );
});
