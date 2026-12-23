const CACHE_NAME = 'sportpulse-hub-v39';
const SHELL_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icons/icon-192.svg',
  './icons/icon-512.svg',
  './js/app.js',
  './js/core/config.js',
  './js/core/cache.js',
  './js/core/state.js',
  './js/core/utils.js',
  './js/core/motorsport-logos.js',
  './js/providers/api-sports.js',
  './js/providers/espn.js',
  './js/providers/openligadb.js',
  './js/providers/us-leagues.js',
  './js/providers/motorsport.js',
  './js/providers/openwec.js',
  './js/providers/circuits.js',
  './js/providers/entities.js',
  './js/providers/motorsport-cal.js',
  './js/providers/f1-history.js',
  './js/providers/motorsport-history.js',
  './js/providers/winter.js',
  './js/providers/extra-sports.js',
  './js/providers/thesportsdb.js',
  './js/providers/darts.js',
  './js/providers/rss.js',
  './js/providers/aggregator.js',
  './js/views/nav.js',
  './js/views/hub.js',
  './js/views/master-detail.js',
  './js/views/explorer.js',
  './js/views/autohub.js',
  './js/views/motorsport-tv.js',
  './js/views/winter.js',
  './js/views/calendar.js',
  './js/views/news.js',
  './js/views/settings.js',
  './js/views/modals.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    self.skipWaiting()
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin === self.location.origin) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req))
    );
  }
});
