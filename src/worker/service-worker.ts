import { isKept, serveFile } from './kept-files';

declare const self: ServiceWorkerGlobalScope;

// Every site under the same github.io name shares one storage, so the cache carries the planner's name.
const CACHE = 'cyberpunk2077-build-planner-files';

// The rules above hold no state, so a new version of this file may take over open pages at once.
self.addEventListener('install', (event) => {
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
});

// The page itself is left to the network, so a release shows as it did without this file.
self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || !isKept(new URL(request.url), self.registration.scope)) return;
  event.respondWith(
    serveFile({
      request,
      openCache: () => caches.open(CACHE),
      fetchFile: (file) => fetch(file),
      later: (work) => {
        event.waitUntil(work);
      },
    }),
  );
});
