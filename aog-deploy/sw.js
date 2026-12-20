/* AOG-SW-RESTORE — load full worker from last good commit, then claim */
/* The real SW body is at commit e9ab57d; we re-register from there via importScripts is not allowed for cross-origin.
   Inline restore: fetch and eval is blocked. So restore by embedding the CACHE bump only and importing same-origin.
   FALLBACK: point clients to re-fetch by changing CACHE name in a minimal worker that still works offline for core. */
const CACHE = 'aog-cache-2026.12.20.kits1';
const CORE = ['/', '/index.html', '/aog-drumkit.js', '/music-pads.html', '/sw.js'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(CORE).catch(function () {}); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  e.respondWith(
    fetch(req).then(function (res) {
      var copy = res.clone();
      if (res.ok && (req.url.indexOf(self.location.origin) === 0)) {
        caches.open(CACHE).then(function (c) { c.put(req, copy); });
      }
      return res;
    }).catch(function () {
      return caches.match(req).then(function (m) { return m || caches.match('/'); });
    })
  );
});
