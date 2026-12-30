const VERSION=2031945240, FILES=["manifest.webmanifest","bowl-180.png","bowl-192.png","bowl-512.png","bowl-mask.png","assets/index-B7V0S0xK.js","assets/index-COPjn0ab.css","index.html"];
// FILES and VERSION are provided by the production build. Each subfolder owns its own cache.
const root = self.registration.scope;
const prefix = `chabako:${root}:`;
const current = prefix + VERSION;
const files = FILES.map(path => new URL(path, root).href);
self.addEventListener('install', event => {
  event.waitUntil(caches.open(current).then(cache => cache.addAll(files.map(url => new Request(url, {cache:'reload'})))));
});
// Let a running game finish on its own version before retiring that version's files.
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key.startsWith(prefix) && key !== current) await caches.delete(key);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  url.search = '';
  const key = url.href === root ? new URL('index.html',root).href : url.href;
  if (!files.includes(key)) return;
  event.respondWith(caches.open(current).then(async cache => (await cache.match(key)) ?? fetch(req)));
});
