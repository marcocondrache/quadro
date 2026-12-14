// Keeps the pages and their scripts on the device, so quadro opens at once and
// still opens when only Home Assistant can be reached, as on the home network
// without internet. The house itself is never cached: it comes over the websocket.

// The page registers this worker once per release, so each release gets a
// cache of its own and the last one's is dropped.
const release = new URL(self.location.href).searchParams.get("release") ?? "";
const cacheName = `quadro-${release}`;
const staticPrefix = "/_next/static/";

self.addEventListener("install", (event) => {
  event.waitUntil(cacheShell().then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(dropOtherReleases().then(() => self.clients.claim()));
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) {
    return;
  }

  // Scripts, styles and images are content-hashed: a cached copy is always right.
  if (url.pathname.startsWith(staticPrefix)) {
    event.respondWith(cacheFirst(event));
    return;
  }

  // Pages and what the router fetches for them change with every release.
  event.respondWith(networkFirst(event));
});

/**
 * The overview and everything it loads, which the page fetched before this
 * worker was there to see it.
 */
async function cacheShell() {
  const cache = await caches.open(cacheName);
  const response = await fetch("/", { cache: "no-cache" });
  if (!response.ok) {
    return;
  }

  // The flight data in the page quotes the same paths with escaped quotes.
  const html = await response.clone().text();
  const assets = new Set(html.match(/\/_next\/static\/[^"'\s)\\]+/g) ?? []);
  await cache.put("/", response);
  // One asset that fails is fetched again when the page asks for it.
  await Promise.all([...assets].map((asset) => cache.add(asset).catch(() => undefined)));
}

async function dropOtherReleases() {
  const names = await caches.keys();
  await Promise.all(names.filter((name) => name !== cacheName).map((name) => caches.delete(name)));
}

async function cacheFirst(event) {
  const cached = await caches.match(event.request);
  if (cached) {
    return cached;
  }

  const response = await fetch(event.request);
  keep(event, event.request.url, response);
  return response;
}

async function networkFirst(event) {
  const { request } = event;
  try {
    const response = await fetch(request);
    keep(event, stripSearch(request), response);
    return response;
  } catch (error) {
    // Kept without its query: the sign-in comes back with one, the router adds another.
    const cached = await caches.match(stripSearch(request));
    if (cached) {
      return cached;
    }
    throw error;
  }
}

/** Stores a copy of the response without holding it back from the page. */
function keep(event, key, response) {
  if (response.ok) {
    const copy = response.clone();
    event.waitUntil(caches.open(cacheName).then((cache) => cache.put(key, copy)));
  }
}

function stripSearch(request) {
  const url = new URL(request.url);
  url.search = "";
  return url.href;
}
