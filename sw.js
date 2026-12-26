/* Akıllı Kapıcı (telefon) — çevrimdışı çalışma.
   Uygulama dosyaları ilk açılışta telefona kaydedilir; sonraki açılışlarda internet gerekmez.
   Kayıtlar ve tahminler bu önbellekte DEĞİL, uygulamanın kendi deposunda durur; sürüm yenilenince silinmez. */
var ONBELLEK = "kapici-u1-050c0c5d-72fc2185de";
var DOSYALAR = ["./", "index.html", "motor.js", "manifest.json", "icon-180.png", "icon-192.png", "icon-512.png"];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(ONBELLEK).then(function (c) {
    return Promise.all(DOSYALAR.map(function (u) {
      return fetch(new Request(u, { cache: "reload" })).then(function (r) {
        if (!r.ok) throw new Error(u + " → " + r.status);
        return c.put(u, r);
      });
    }));
  }).then(function () { return self.skipWaiting(); }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k.indexOf("kapici-") === 0 && k !== ONBELLEK; })
                         .map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  e.respondWith(caches.open(ONBELLEK).then(function (c) {
    return c.match(req, { ignoreSearch: true }).then(function (hit) {
      if (hit) return hit;
      if (req.mode === "navigate") return c.match("./").then(function (idx) { return idx || fetch(req); });
      return fetch(req);
    });
  }));
});
