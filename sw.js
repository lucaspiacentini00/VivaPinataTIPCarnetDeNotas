const CACHE_NAME = 'pinata-paradise-v13';
const APP_SHELL = ['./','./index.html','./styles.css','./data.js','./app.js','./manifest.webmanifest','./assets/icon.svg','./assets/icon-192.png','./assets/icon-512.png','./assets/garden-hero.webp'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)));
  self.skipWaiting();
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(key => key !== CACHE_NAME).map(key => caches.delete(key)))));
  self.clients.claim();
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;
  const requestUrl = new URL(event.request.url);
  const isPinataIllustration = requestUrl.hostname === 'pinataisland.info' && event.request.destination === 'image';
  event.respondWith(caches.match(event.request).then(cached => cached || fetch(event.request).then(response => {
    // Cache the remote PiñataIsland illustrations after the first successful online load.
    // Opaque cross-origin image responses can be stored and replayed by CacheStorage.
    if (isPinataIllustration && (response.ok || response.type === 'opaque')) {
      const copy = response.clone();
      caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
    } else if (response && response.status === 200 && requestUrl.origin === self.location.origin) {
      const copy = response.clone();
      caches.open(CACHE_NAME).then(cache => cache.put(event.request, copy));
    }
    return response;
  }).catch(() => {
    if (event.request.mode === 'navigate') return caches.match('./index.html');
    return Response.error();
  })));
});
