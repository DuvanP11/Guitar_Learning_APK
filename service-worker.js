// ============================================================================
//  service-worker.js  —  Permite instalar la app y usarla sin conexión.
//  Sube el número de versión (CACHE) cada vez que cambies archivos para que
//  el navegador tome la versión nueva.
// ============================================================================
const CACHE = "guitarra-v1";

const ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon.svg",
  "./css/styles.css",
  "./js/app.js",
  "./js/pitch.js",
  "./js/tuner.js",
  "./js/chords.js",
  "./js/trainer.js",
  "./js/camera.js",
  "./js/lessons.js",
  "./js/songs.js",
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;

  const url = new URL(req.url);
  // Recursos de otro origen (modelo de IA, CDN de MediaPipe): ir a la red.
  if (url.origin !== location.origin) return;

  // Mismo origen: primero caché, si no, red (y guardamos copia).
  e.respondWith(
    caches.match(req).then((cached) =>
      cached ||
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
          return res;
        })
        .catch(() => caches.match("./index.html"))
    )
  );
});
