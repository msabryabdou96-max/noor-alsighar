const CACHE_NAME = 'noor-alsighar-v5';
const APP_SHELL = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './garden.jpg',
  './night.jpg',
  './meadow.jpg',
  './desert.jpg',
  './window.jpg',
  './elephant.jpg',
  './fig.jpg',
  './horses.jpg',
  './kawthar.jpg',
  './pen.jpg',
  './stars.jpg',
  './sunrise.jpg',
  './time.jpg'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(APP_SHELL)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', event => {
  const url = event.request.url;
  if (url.includes('alquran.cloud') || url.includes('islamic.network')) {
    return; // Always stream Quran text & audio directly from network
  }
  event.respondWith(
    caches.match(event.request).then(cached => {
      const networkFetch = fetch(event.request)
        .then(res => {
          if (event.request.method === 'GET' && res && res.status === 200) {
            const clone = res.clone();
            caches.open(CACHE_NAME).then(c => c.put(event.request, clone)).catch(() => {});
          }
          return res;
        })
        .catch(() => cached);
      return /\/\d{3}_\d{3}\.jpe?g$/i.test(url) && cached ? cached : networkFetch;
    })
  );
});
