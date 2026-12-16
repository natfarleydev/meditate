// CACHE and FILES are added to the top of this file by scripts/build-sw.ts.

addEventListener('install', (event) => {
  // 'reload' skips the browser's own cache, which could pair an old page with new files.
  const requests = FILES.map((file) => new Request(file, { cache: 'reload' }));
  event.waitUntil(caches.open(CACHE).then((cache) => cache.addAll(requests)));
});

addEventListener('fetch', (event) => {
  event.respondWith(respond(event.request));
});

async function respond(request) {
  const cache = await caches.open(CACHE);
  return (await cache.match(request)) ?? fetch(request);
}

addEventListener('activate', (event) => {
  event.waitUntil(deleteOldCaches());
});

async function deleteOldCaches() {
  const names = await caches.keys();
  await Promise.all(names.filter((name) => name !== CACHE).map((name) => caches.delete(name)));
}
