// Service Worker for EVN Hotline PWA
const CACHE_PREFIX = 'evn-hotline-pwa-';
const CACHE_NAME = CACHE_PREFIX + 'v27';
const APP_SHELL = [
  './',
  './index.html',
  './manifest.json',
  './evn-logo.svg',
  './favicon.ico',
  './favicon-32.png',
  './apple-touch-icon.png',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith(CACHE_PREFIX) && k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;

  const hotline = ['/', '/index', '/index.html', '/hotline', '/estimate', '/hotline-estimate', '/hotline-estimate.html'].includes(url.pathname);
  const key = hotline ? './index.html' : e.request;
  const network = fetch(e.request);
  e.waitUntil(network.then((res) => {
    if (!res.ok || res.status === 206 || (hotline && !res.headers.get('content-type')?.includes('text/html'))) return;
    const copy = res.clone();
    return caches.open(CACHE_NAME).then(cache => cache.put(key, copy));
  }).catch(() => undefined));
  e.respondWith(network.catch(async () => {
    const cache = await caches.open(CACHE_NAME);
    return (await cache.match(key)) || Response.error();
  }));
});
