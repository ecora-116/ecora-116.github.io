/* RAV · service worker
   - Primero pide lo más nuevo a internet (así las actualizaciones llegan solas).
   - Si no hay internet, usa lo último que guardó.
   - Nunca guarda las llamadas al servidor de puntos (Apps Script) ni nada de otros sitios. */
const VERSION = "rav-v2";
const BASICOS = ["./", "index.html", "ra.html", "styles.css", "app.js", "vistas.js", "extras.js", "soporte.js", "manifest.webmanifest",
  "img/logo.png", "img/icono.png", "img/pwa-192.png", "img/pwa-512.png", "fonts/MiLetra.ttf"];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(VERSION)
      .then((c) => Promise.allSettled(BASICOS.map((u) => c.add(u))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((ks) => Promise.all(ks.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin) return;   // solo nuestros archivos
  e.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) {
          const copia = res.clone();
          caches.open(VERSION).then((c) => c.put(req, copia));
        }
        return res;
      })
      .catch(() =>
        caches.match(req, { ignoreSearch: true }).then((r) => r || (req.mode === "navigate" ? caches.match("index.html") : Response.error()))
      )
  );
});
