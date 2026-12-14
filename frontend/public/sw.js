/* Portfolio V2 Service Worker — Static & Offline CV Caching (Never Caches Admin/Contact APIs) */
const CACHE_NAME = "svs-portfolio-v2-static-1";
const PRECACHE_ASSETS = [
  "/",
  "/offline.html",
  "/manifest.webmanifest",
  "/favicon.png",
  "/cv.pdf",
  "/resume.pdf",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) =>
      cache.addAll(PRECACHE_ASSETS).catch(() => {})
    )
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});

function shouldBypassCache(url, request) {
  if (request.method !== "GET") return true;
  if (url.origin !== self.location.origin) return true;
  const p = url.pathname;
  // Strictly never cache sensitive contact, analytics, admin, or dynamic API responses
  if (
    p.startsWith("/api/") ||
    p.startsWith("/admin") ||
    p.startsWith("/analytics")
  ) {
    return true;
  }
  return false;
}

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (shouldBypassCache(url, event.request)) {
    return;
  }

  // Navigation requests: Network-first with offline.html fallback
  if (event.request.mode === "navigate") {
    event.respondWith(
      fetch(event.request)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(event.request, copy));
          }
          return res;
        })
        .catch(() =>
          caches.match(event.request).then((cached) => cached || caches.match("/offline.html"))
        )
    );
    return;
  }

  // Static assets & Offline CV PDFs: Stale-while-revalidate / Cache-first
  event.respondWith(
    caches.match(event.request).then((cached) => {
      const networkFetch = fetch(event.request)
        .then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(event.request, copy));
          }
          return res;
        })
        .catch(() => cached);
      return cached || networkFetch;
    })
  );
});
