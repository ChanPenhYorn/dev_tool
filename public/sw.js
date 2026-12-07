// Service worker for offline use and the "Install app" option. Registered by
// src/components/ServiceWorker.tsx. It caches this site's own files only:
// pages, scripts, styles, fonts and icons. Tool input never reaches it,
// because the tools make no network requests with input. Cross-origin
// requests (ad frame, Cloudflare Web Analytics) are not touched.
//
// Strategy:
// - /_next/static/* is content-hashed and immutable: cache first.
// - Everything else (pages, RSC payloads, icons): network first, falling
//   back to the cached copy when offline, so a deploy is visible at once.
// Bump VERSION to drop every old cache on the next visit.
const VERSION = "v1";
const CACHE = `devpenh-${VERSION}`;

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const key of await caches.keys()) {
        if (key.startsWith("devpenh-") && key !== CACHE) {
          await caches.delete(key);
        }
      }
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.startsWith("/cdn-cgi/")) return;
  if (url.pathname === "/sw.js") return;
  // Health checks must reflect the live site, never a cached copy.
  if (url.pathname.startsWith("/api/")) return;

  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(cacheFirst(request));
  } else {
    event.respondWith(networkFirst(request));
  }
});

async function cacheFirst(request) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(request);
  if (hit) return hit;
  const response = await fetch(request);
  if (response.ok) cache.put(request, response.clone());
  return response;
}

async function networkFirst(request) {
  const cache = await caches.open(CACHE);
  try {
    const response = await fetch(request);
    if (response.ok && response.type === "basic") {
      cache.put(request, response.clone());
    }
    return response;
  } catch (error) {
    const hit = await cache.match(request);
    if (hit) return hit;
    throw error;
  }
}
