const CACHE = 'ancient-ai-v3';

const STATIC = [
  '/',
  '/index.html',
  '/manifest.json',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
];

// Pre-load offline sample images so they work with no internet
const OFFLINE_SAMPLES = [
  '/offline-samples/sample1-rigveda-sanskrit.jpg',
  '/offline-samples/sample2-arthashastra-grantha.jpg',
  '/offline-samples/sample3-tamil-brahmi.jpg',
  '/offline-samples/sample4-ethiopic-geez.jpg',
  '/offline-samples/sample5-sanskrit-birch.jpg',
];

// Install — cache static assets + offline samples
self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c =>
      c.addAll([...STATIC, ...OFFLINE_SAMPLES])
        .catch(err => {
          // Still install even if some offline samples fail
          console.warn('[SW] Some offline samples failed to cache:', err);
          return c.addAll(STATIC);
        })
    )
  );
  self.skipWaiting();
});

// Activate — clean old caches
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(
        keys.filter(k => k !== CACHE).map(k => caches.delete(k))
      )
    )
  );
  self.clients.claim();
});

// Fetch — cache-first for offline samples, network-first for everything else
self.addEventListener('fetch', e => {
  const url = e.request.url;

  // Never cache API calls or POST requests
  if (
    url.includes('generativelanguage.googleapis.com') ||
    url.includes('anthropic.com') ||
    url.includes('openrouter.ai') ||
    e.request.method !== 'GET'
  ) return;

  // Cache-first for offline samples (they must work offline)
  if (url.includes('/offline-samples/')) {
    e.respondWith(
      caches.match(e.request).then(cached => {
        if (cached) return cached;
        return fetch(e.request).then(res => {
          if (res.status === 200) {
            caches.open(CACHE).then(c => c.put(e.request, res.clone()));
          }
          return res;
        });
      })
    );
    return;
  }

  // Network-first for everything else, fallback to cache
  e.respondWith(
    fetch(e.request)
      .then(res => {
        if (res.status === 200) {
          const clone = res.clone();
          caches.open(CACHE).then(c => c.put(e.request, clone));
        }
        return res;
      })
      .catch(() => caches.match(e.request).then(c => c || caches.match('/index.html')))
  );
});
