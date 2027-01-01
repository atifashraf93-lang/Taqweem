/* Taqweem service worker: caches the app shell and fonts so it opens offline.
   Audio is streamed and never cached here; the sound of the daily duas is kept by hisaar.js in its own cache. */
var VERSION = 'taqweem-v50';
var SHELL = ['./', 'index.html', 'core.js', 'data.js', 'world.js', 'names.js', 'hadith.js', 'hadith2.js', 'hadith3.js', 'dars-data.js', 'kutub-data.js', 'kutub.js', 'kutub.css', 'back.js', 'bayan-data.js', 'bayan.js', 'bayan.css', 'hisaar.js', 'hisaar.css', 'naat.js', 'duas.js', 'books.js', 'remote.js', 'qdata.js', 'app.js', 'mosques-pk.js', 'seerat-data.js', 'seerat-detail.js', 'seerat-detail-a1.js', 'seerat-detail-a2.js', 'seerat-detail-s1.js', 'seerat-detail-s2.js', 'seerat-detail-h1.js', 'umrah-data.js', 'umrah.js', 'ramadan-data.js', 'ramadan.js', 'ramadan.css', 'banners.js', 'intro.js', 'daily.js', 'extras.js', 'plus.js', 'dars.js', 'seerat.js', 'extras.css', 'look.css', 'fonts/fonts.css', 'fonts/amiri-400-arabic.woff2', 'fonts/amiri-400-latin.woff2', 'fonts/amiri-700-arabic.woff2', 'fonts/amiri-700-latin.woff2', 'fonts/nastaliq-arabic.woff2', 'fonts/nastaliq-latin.woff2', 'manifest.webmanifest', 'icon.svg', 'img/quran.jpg', 'img/madina.jpg'];

self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== VERSION && k.indexOf('taqweem-dua') !== 0; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  var isFont = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (url.origin !== location.origin && !isFont) return;
  e.respondWith(
    caches.match(req).then(function (hit) {
      var net = fetch(req).then(function (res) {
        if (res && (res.ok || res.type === 'opaque')) {
          var copy = res.clone();
          caches.open(VERSION).then(function (c) { c.put(req, copy); });
        }
        return res;
      }).catch(function () { return hit; });
      return hit || net;
    })
  );
});
