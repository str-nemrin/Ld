// Service worker: network first, so a new index.html always shows right after it is uploaded; the cache is only a fallback when offline.
const CACHE = "ld-npl-shell-v1";
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener("fetch", e => {
  const r = e.request;
  if (r.method !== "GET" || new URL(r.url).origin !== location.origin) return;   // never touch Firebase / other sites
  e.respondWith(fetch(r).then(res => { if (res && res.ok){ const c = res.clone(); caches.open(CACHE).then(ch => ch.put(r, c)); } return res; })
    .catch(() => caches.match(r).then(m => m || caches.match("./index.html") || caches.match("./"))));
});
