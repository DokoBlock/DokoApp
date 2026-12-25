/* Service Worker: hält die App für den Offline-Start auf dem Gerät vor.
   Bei jeder neuen Version VERSION hochzählen, dann holen sich die Geräte die neuen Dateien. */
const VERSION = '1.32';
const CACHE = 'doko-' + VERSION;
const FILES = [
  './', 'index.html', 'css/app.css', 'js/app.js', 'js/cloud.js', 'js/firebase-config.js', 'manifest.webmanifest',
  'vendor/firebase/firebase-app.js', 'vendor/firebase/firebase-auth.js', 'vendor/firebase/firebase-firestore-lite.js',
  'icons/icon.svg', 'img/logo-rund.webp', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png',
  'fonts/barlow-latin-400-normal.woff2', 'fonts/barlow-latin-500-normal.woff2',
  'fonts/barlow-latin-600-normal.woff2', 'fonts/barlow-latin-700-normal.woff2',
  'fonts/barlow-condensed-latin-500-normal.woff2', 'fonts/barlow-condensed-latin-600-normal.woff2',
  'fonts/barlow-condensed-latin-700-normal.woff2'
];

self.addEventListener('install', e => {
  // cache: 'reload' holt jede Datei frisch vom Server, nicht aus dem Zwischenspeicher des Browsers
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(keys => Promise.all(keys.filter(k => k.startsWith('doko-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  if (req.mode === 'navigate') {
    // Seite: erst Netz (für Updates), ohne Netz aus dem Speicher
    e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put('index.html', c)); return r; })
      .catch(() => caches.match('index.html')));
    return;
  }
  // Dateien: aus dem Speicher, sonst Netz
  e.respondWith(caches.match(req).then(hit => hit || fetch(req)));
});
