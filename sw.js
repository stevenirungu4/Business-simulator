const CACHE_NAME = "sovereign-holding-v0.8.0";
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./goods-catalog.js",
  "./industries-catalog.js",
  "./research-catalog.js",
  "./supply-chain-engine.js",
  "./population-economy.js",
  "./hoppean-engine.js",
  "./virto-market-engine.js"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener("fetch", (event) => {
  if (event.request.url.includes("script.google.com")) return;
  event.respondWith(
    caches.match(event.request).then((cached) => {
      return cached || fetch(event.request).then((res) => {
        if (event.request.method === "GET" && res.ok) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(event.request, copy));
        }
        return res;
      }).catch(() => caches.match("./index.html"));
    })
  );
});
