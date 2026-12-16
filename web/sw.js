// CACHE and FILES are added to the top of this file by scripts/build-sw.mts.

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
  const cached = await cache.match(request);
  if (!cached) return fetch(request);
  const range = request.headers.get('range')?.match(/^bytes=(\d+)-(\d*)$/);
  return range ? part(cached, range) : cached;
}

async function part(response, [, first, last]) {
  const body = await response.blob();
  const start = Number(first);
  const end = last ? Math.min(Number(last), body.size - 1) : body.size - 1;
  return new Response(body.slice(start, end + 1, body.type), {
    status: 206,
    headers: { 'Content-Range': `bytes ${start}-${end}/${body.size}` },
  });
}

addEventListener('activate', (event) => {
  event.waitUntil(deleteOldCaches());
});

// GitHub Pages serves every site of one account from the same address, so they share this storage.
async function deleteOldCaches() {
  const names = await caches.keys();
  const old = names.filter((name) => name.startsWith('meditate-') && name !== CACHE);
  await Promise.all(old.map((name) => caches.delete(name)));
}
