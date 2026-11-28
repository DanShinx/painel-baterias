// Abre NA HORA com a copia guardada no aparelho e busca a versao nova em segundo plano
// (vale na proxima abertura). Sem copia guardada (primeira vez), usa a internet.
const CACHE = "baterias-v10";
const FILES = ["./", "./index.html", "./icon-180.png", "./manifest.webmanifest"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener("activate", e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const net = fetch(e.request, { cache: "no-store" })
    .then(r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return r; });
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => {
    if (hit) { e.waitUntil(net.catch(() => {})); return hit; }      // guardada: instantaneo
    return net.catch(() => caches.match("./index.html"));           // primeira vez: internet
  }));
});
