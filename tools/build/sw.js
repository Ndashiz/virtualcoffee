/* The café's files, kept on the visitor's side (fluidity, 2026-12-28). Written by
   tools/build/build.mjs; registered by index.html once the café is open, never in the repo's
   own copy. It answers for one kind of address only, those that carry the hash of what is in
   them (people.5f3a91c2.bin, three.min.js?v=5f3a91c2): such a file cannot go stale, so it is
   taken from here without asking. The page itself, the sound and everything else go to the
   network as if this did not exist: a new version of the site is seen at once.
   ?sw=non on the page takes it away. */
const CACHE = 'virtual-coffee', OURS = /\?v=[0-9a-f]{8}$|\/p\/[^/]+\.[0-9a-f]{8}\.bin$/;
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
  const q = e.request;
  if (q.method !== 'GET' || q.headers.has('range') || !q.url.startsWith(self.registration.scope) || !OURS.test(q.url)) return;
  e.respondWith((async () => {
    let c = null;
    try { c = await caches.open(CACHE); const r = await c.match(q.url); if (r) return r; } catch (_) { /* no room, or not allowed: the network */ }
    const r = await fetch(q);
    if (c && r.status === 200) c.put(q.url, r.clone()).catch(() => {});
    return r;
  })());
});
/* the page says what this version is made of: the rest goes, and what it has loaded comes in
   (from the browser's own cache, where it has just been put) */
self.addEventListener('message', (e) => {
  const m = e.data || {};
  if (!m.keep) return;
  e.waitUntil((async () => {
    const c = await caches.open(CACHE), keep = new Set(m.keep);
    for (const q of await c.keys()) if (!keep.has(q.url)) await c.delete(q);
    for (const u of m.have || []) if (OURS.test(u) && !(await c.match(u))) await c.add(u).catch(() => {});
  })());
});
