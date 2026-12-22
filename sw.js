/* FITQUEST: funciona sin conexión. Sube el número de versión al cambiar archivos. */
const VERSION = "fitquest-v8";
const SHELL = ["./", "./index.html", "./manifest.webmanifest", "./icons/icon.svg", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/icon-maskable-512.png"];
self.addEventListener("install", e => { e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => {
  const req = e.request; if (req.method !== "GET") return;
  const url = new URL(req.url);
  // Datos de comida (Open Food Facts): siempre en línea, nunca se guardan.
  if (url.hostname.endsWith("openfoodfacts.org")) return;
  // Amigos online (Supabase): siempre en línea, nunca se guardan.
  if (url.hostname.endsWith("supabase.co")) return;
  // Páginas: red primero (para recibir actualizaciones) y, sin conexión, la copia guardada.
  if (req.mode === "navigate") { e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(VERSION).then(x => x.put("./index.html", c)); return r; }).catch(() => caches.match("./index.html"))); return; }
  // Resto (iconos, fuentes, lector de códigos): copia guardada y, si no hay, red y se guarda.
  e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(r => { if (r && (r.ok || r.type === "opaque")) { const c = r.clone(); caches.open(VERSION).then(x => x.put(req, c)); } return r; })));
});
