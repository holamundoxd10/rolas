// Cambia el número de versión cuando actualices la app para forzar la recarga
const V = "rolas-v1";
const SHELL = ["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-maskable-512.png"];

self.addEventListener("install", e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== V && k !== "rolas-fonts").map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET") return;
  const u = new URL(r.url);
  if (u.origin === location.origin) {
    // Con internet trae la versión nueva; sin internet usa la guardada
    e.respondWith(
      fetch(r).then(res => { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); return res; })
        .catch(() => caches.match(r, { ignoreSearch: true }).then(h => h || caches.match("index.html")))
    );
  } else if (/(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {
    // Guarda la tipografía la primera vez que hay internet
    e.respondWith(
      caches.open("rolas-fonts").then(c => c.match(r).then(h => {
        const f = fetch(r).then(res => { c.put(r, res.clone()); return res; }).catch(() => h);
        return h || f;
      }))
    );
  }
});
