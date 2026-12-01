const cacheName = 'nur-translate-v1.0-layout';
const files = ['./index.html', './manifest.webmanifest', './sw.js',
  './icon-180.png', './icon-192.png', './icon-512.png', './background.mp3'];

self.addEventListener('install', event => event.waitUntil((async () => {
  const cache = await caches.open(cacheName);
  await cache.addAll(files.map(url => new Request(url, {cache: 'reload'})));
  await self.skipWaiting();
})()));

self.addEventListener('activate', event => event.waitUntil((async () => {
  for (const key of await caches.keys()) {
    if (key !== cacheName && key.startsWith('nur-translate-')) await caches.delete(key);
  }
  await self.clients.claim();
})()));

async function audioRange(response, header) {
  const bytes = await response.arrayBuffer();
  const size = bytes.byteLength;
  const match = /^bytes=(\d*)-(\d*)$/.exec(header);
  const start = match?.[1] ? Number(match[1]) : Math.max(0, size - Number(match?.[2]));
  const end = match?.[1] && match[2] ? Math.min(size - 1, Number(match[2])) : size - 1;
  if (!match || start > end || start >= size) {
    return new Response(null, {status: 416, headers: {'Content-Range': 'bytes */' + size}});
  }
  return new Response(bytes.slice(start, end + 1), {status: 206, headers: {
    'Content-Type': 'audio/mpeg',
    'Accept-Ranges': 'bytes',
    'Content-Length': String(end - start + 1),
    'Content-Range': 'bytes ' + start + '-' + end + '/' + size
  }});
}

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    if (request.mode === 'navigate' &&
        (url.pathname === new URL('./', self.registration.scope).pathname ||
         url.pathname === new URL('./index.html', self.registration.scope).pathname)) {
      return await cache.match('./index.html') || fetch(request);
    }
    const cached = await cache.match(request);
    const range = request.headers.get('range');
    if (cached && range && url.pathname.endsWith('/background.mp3')) return audioRange(cached, range);
    return cached || fetch(request);
  })());
});
