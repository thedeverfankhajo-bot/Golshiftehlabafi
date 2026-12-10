"use strict";

const CACHE_PREFIX = "golshifteh-public-";
const CACHE_NAME = CACHE_PREFIX + "v4";
const SCOPE = self.registration.scope;
const SHELL = [
  "index.html",
  "styles.css",
  "config.js",
  "i18n.js",
  "app.js",
  "favicon.svg",
  "manifest.webmanifest",
  "icons/app-icon.svg",
  "offline.html"
].map(path => new URL(path, SCOPE).href);

self.addEventListener("install", event => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(SHELL.map(url => new Request(url, { cache: "reload" })));
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names
      .filter(name => name.startsWith(CACHE_PREFIX) && name !== CACHE_NAME)
      .map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

async function fetchNetworkFirst(request, fallbackUrl) {
  const cache = await caches.open(CACHE_NAME);
  try {
    const response = await fetch(request);
    if (response.ok && response.type === "basic") {
      await cache.put(request, response.clone());
    }
    return response;
  } catch {
    const cached = await cache.match(request);
    if (cached) return cached;
    if (fallbackUrl) {
      const fallback = await cache.match(fallbackUrl);
      if (fallback) return fallback;
    }
    throw new Error("Network unavailable and no cached response exists.");
  }
}

async function fetchShellResource(request) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(request);
  if (cached) {
    fetch(request).then(response => {
      if (response.ok && response.type === "basic") cache.put(request, response.clone());
    }).catch(() => {});
    return cached;
  }
  return fetchNetworkFirst(request, null);
}

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  const adminUrl = new URL("admin.html", SCOPE);
  if (url.pathname === adminUrl.pathname) {
    // Never cache the admin UI or its responses. The editor uses a private,
    // short-lived GitHub token in page memory.
    event.respondWith(fetch(request, { cache: "no-store" }));
    return;
  }

  const dataUrl = new URL("data/site.json", SCOPE);
  if (url.pathname === dataUrl.pathname) {
    event.respondWith(fetchNetworkFirst(request, null).catch(async () => {
      const cache = await caches.open(CACHE_NAME);
      const stale = await cache.match(request);
      if (stale) return stale;
      return new Response(JSON.stringify({
        schemaVersion: 1,
        profile: {},
        items: [],
        offline: true
      }), {
        status: 200,
        headers: {
          "Content-Type": "application/json; charset=utf-8",
          "Cache-Control": "no-store",
          "X-Offline-Fallback": "1"
        }
      });
    }));
    return;
  }

  if (request.mode === "navigate") {
    event.respondWith(fetchNetworkFirst(request, new URL("offline.html", SCOPE).href)
      .catch(() => caches.match(new URL("offline.html", SCOPE).href)));
    return;
  }

  const isShellResource = SHELL.includes(url.href);
  if (isShellResource) {
    event.respondWith(fetchShellResource(request).catch(() => Response.error()));
    return;
  }

  // Uploaded portfolio media and arbitrary external content are not cached.
  // This avoids silently filling visitors' storage with large media files.
});