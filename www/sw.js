/* Offline cache for the web version. Bump VERSION when files change. */
const VERSION = 'invoice-maker-v6';
const FILES = ['./', 'index.html', 'privacy.html', 'css/app.css', 'css/templates.css', 'js/templates.js', 'js/i18n.js', 'js/i18n-bn.js', 'vendor/html2canvas.min.js', 'vendor/xlsx.mini.min.js', 'js/core.js', 'js/store.js', 'js/pdf.js', 'js/billing.js', 'js/app.js',
  'vendor/jspdf.umd.min.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(res => {
    if (res.ok && new URL(e.request.url).origin === location.origin) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(e.request, copy)); }
    return res;
  }).catch(() => caches.match('index.html'))));
});
