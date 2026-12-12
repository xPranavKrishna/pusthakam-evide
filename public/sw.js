// Tiny offline helper. Change V when you want everyone to refresh the saved files.
const V = "library-v1";

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== V).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  const r = e.request;
  const u = new URL(r.url);
  if (r.method !== "GET" || u.origin !== location.origin) return; // Firebase has its own offline copy
  if (r.mode === "navigate") {
    // pages: internet first, saved copy when offline
    e.respondWith(
      fetch(r).then((res) => { const c = res.clone(); caches.open(V).then((x) => x.put(r, c)); return res; })
        .catch(() => caches.match(r, { ignoreSearch: true }).then((m) => m || caches.match("/"))),
    );
    return;
  }
  // files: saved copy first (they have fingerprints in the name)
  e.respondWith(
    caches.match(r).then((m) => m || fetch(r).then((res) => {
      if (res.ok) { const c = res.clone(); caches.open(V).then((x) => x.put(r, c)); }
      return res;
    })),
  );
});
