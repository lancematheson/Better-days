// Better Days offline support: keeps the app files on the phone so it opens without internet.
const CACHE = 'dayscore-50c1d31559';
const OCR = 'dayscore-ocr-5.1.1'; // the bundled text reader's version; change it only if vendor/ocr is replaced
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
// cache: 'reload' skips the phone's 10-minute web cache so a new version never saves an old copy.
self.addEventListener('install', function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES.map(function (f) { return new Request(f, { cache: 'reload' }); })); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (keys) { return Promise.all(keys.filter(function (k) { return k !== CACHE && k !== OCR; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  // The app page itself: newest from GitHub when online (checked, not re-downloaded if unchanged); saved copy if
  // offline or GitHub doesn't answer within 4 seconds.
  if (e.request.mode === 'navigate') {
    e.respondWith(caches.match('index.html').then(function (hit) {
      const net = fetch(e.request, { cache: 'no-cache' }).then(function (res) { if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(function (c) { c.put('index.html', copy); }); } return res; });
      if (!hit) return net;
      return Promise.race([net.catch(function () { return hit; }), new Promise(function (r) { setTimeout(function () { r(hit); }, 4000); })]);
    }));
    return;
  }
  // The text reader (vendor/ocr, a fixed version) is kept in its own cache that app updates don't clear, and is never
  // re-downloaded once saved. Its English data is left out: the app keeps that in its own on-phone store.
  const path = new URL(e.request.url).pathname;
  if (path.indexOf('/vendor/ocr/') >= 0) {
    if (/eng-traineddata/.test(path)) return;
    e.respondWith(caches.open(OCR).then(function (c) { return c.match(e.request, { ignoreSearch: true }).then(function (hit) {
      return hit || fetch(e.request).then(function (res) { if (res && res.ok) c.put(e.request, res.clone()); return res; });
    }); }));
    return;
  }
  // Everything else (icons): saved copy first, refreshed in the background.
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(function (hit) {
    const net = fetch(e.request).then(function (res) { if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, copy); }); } return res; }).catch(function () { return hit; });
    return hit || net;
  }));
});
