const CACHE_NAME = "rapidaid-v1";
const ASSETS_TO_CACHE = [
  "./",
  "./index.html",
  "./first-aid.html",
  "./finder.html",
  "./css/style.css",
  "./js/app.js",
  "./js/first-aid.js",
  "./js/finder.js",
  "./data/first-aid-data.json",
  "./data/resources-data.json",
  "./manifest.json"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_TO_CACHE))
  );
});

self.addEventListener("fetch", (event) => {
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      return cachedResponse || fetch(event.request);
    })
  );
});