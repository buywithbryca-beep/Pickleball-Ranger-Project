const CACHE = "sam-card-static-__BUILD_ID__";
const STATIC = [
  /* BUILD_ASSETS */ "/card",
  "/media/card-foundation.png",
  "/media/sam-card-portrait.webp",
  "/media/sam-vcard.jpg",
  "/fonts/gfs-didot.otf",
  "/fonts/lato-regular.ttf",
  "/card-icon-192.png",
  "/card-icon-512.png",
];
self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(STATIC)));
  self.skipWaiting();
});
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter(
              (key) => key.startsWith("sam-card-static-") && key !== CACHE,
            )
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});
self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (
    request.method !== "GET" ||
    request.headers.has("Authorization") ||
    url.origin !== self.location.origin
  )
    return;
  const isCard = url.pathname === "/card" || url.pathname === "/card/";
  if (!isCard && !STATIC.includes(url.pathname)) return;
  const cacheKey = isCard ? "/card" : request;
  const network = fetch(request);
  event.waitUntil(
    network
      .then(async (response) => {
        const policy = response.headers.get("Cache-Control") || "";
        if (
          response.ok &&
          response.type === "basic" &&
          !/private|no-store/i.test(policy)
        ) {
          await (await caches.open(CACHE)).put(cacheKey, response.clone());
        }
      })
      .catch(() => {}),
  );
  event.respondWith(
    network.catch(
      async () => (await caches.match(cacheKey)) || Response.error(),
    ),
  );
});
