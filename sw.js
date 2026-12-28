const CACHE_NAME = "sovereign-holding-v0.12.2";
const ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./industries-catalog.js",
  "./recipes-catalog.js",
  "./lab-rd-engine.js",
  "./supply-chain-engine.js",
  "./virto-market-engine.js",
  "./hoppean-engine.js",
  "./population-economy.js",
  "./staff-engine.js"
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
  const req = event.request;
  const isHtmlOrScript =
    req.mode === "navigate" ||
    req.destination === "document" ||
    req.destination === "script" ||
    req.url.endsWith(".html") ||
    req.url.endsWith(".js");

  if (isHtmlOrScript) {
    event.respondWith(
      fetch(req)
        .then((res) => {
          if (req.method === "GET" && res.ok) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((c) => c.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req).then((c) => c || caches.match("./index.html")))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((cached) => cached || fetch(req))
  );
});
