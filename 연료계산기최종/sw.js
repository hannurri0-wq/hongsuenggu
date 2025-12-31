const CACHE_NAME = "fuel-app-v1";
const CORE = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icon.svg"
];

self.addEventListener("install", (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    try { await cache.addAll(CORE); } catch {}
    self.skipWaiting();
  })());
});

self.addEventListener("activate", (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.map(k => (k !== CACHE_NAME ? caches.delete(k) : null)));
    self.clients.claim();
  })());
});

self.addEventListener("fetch", (event) => {
  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(event.request, { ignoreSearch: true });
    if (cached) return cached;

    try {
      const res = await fetch(event.request);
      if (event.request.method === "GET" && new URL(event.request.url).origin === self.location.origin) {
        cache.put(event.request, res.clone()).catch(() => {});
      }
      return res;
    } catch {
      const fallback = await cache.match("./index.html", { ignoreSearch: true });
      return fallback || new Response("오프라인 상태입니다.", {
        headers: { "Content-Type": "text/plain; charset=utf-8" }
      });
    }
  })());
});
