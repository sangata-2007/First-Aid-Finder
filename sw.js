const CACHE_NAME = "rapidaid-v3";
const ASSETS_TO_CACHE = [
  "./", "./index.html", "./first-aid.html", "./finder.html", "./css/style.css",
  "./js/app.js", "./js/first-aid.js", "./js/finder.js",
  "./data/first-aid-data.json", "./data/resources-data.json",
  "./manifest.json", "./icon-192.png", "./icon-512.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(ASSETS_TO_CACHE)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  if (event.request.method !== "GET") return;
  // ignoreSearch lets first-aid.html?topic=cpr match the cached page offline
  event.respondWith(caches.match(event.request, { ignoreSearch: true }).then((hit) => hit || fetch(event.request)));
});
