/* Offline support for the GitHub Pages copy. FILES is filled in by tools/build_pages.py: path -> content hash.
   Each file is cached under path?v=hash, so an update downloads only what changed and an interrupted install resumes. */
const FILES = {
 "content/u11-15.js": "32a30a29a56e",
 "content/u16-20.js": "5fc00a8fb144",
 "content/u21-25.js": "e15a10c6fd04",
 "content/u26-30.js": "255890b46d84",
 "content/u31-40.js": "13d1752b59d4",
 "content/u41-50.js": "521bb6b5de81",
 "content/u51-60.js": "9ac237b566fe",
 "content/u61-70.js": "194ac4cb8f70",
 "content/u71-80.js": "aa3bf94e5adf",
 "content/u81-89.js": "04a56bdc9879",
 "data.js": "3b8337413b3b",
 "fonts/noto-sans-sc.woff2": "4007512cc3e8",
 "fonts/nunito-sans.woff2": "6fc13fe788a5",
 "hanzi-writer.min.js": "d0a0d05e0cea",
 "icons/apple-touch-icon.png": "cfef4d56c2e2",
 "icons/icon-192.png": "c727ec7bba2f",
 "icons/icon-512.png": "8a06ab4d326b",
 "icons/maskable-512.png": "5c3decbfb76c",
 "index.html": "1e7fb47822d9",
 "manifest.webmanifest": "984398162dfb",
 "pics.json": "363872ee64b0",
 "strokes-2.json": "ec3704603e9e",
 "strokes-3.json": "b3bdcab79c66",
 "strokes-4.json": "b8a71d9854c7",
 "strokes.json": "83cac3961516"
};
const CACHE = 'hanzi-companion';
const base = new URL('./', self.location).href;
const keyOf = p => base + p + '?v=' + FILES[p];

self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE);
  for (const p of Object.keys(FILES)) {
    if (await c.match(keyOf(p))) continue;
    const r = await fetch(keyOf(p), { cache: 'no-cache' });
    if (!r.ok) throw new Error('Could not download ' + p + ': ' + r.status);
    await c.put(keyOf(p), r);
  }
  await self.skipWaiting();
})()));

self.addEventListener('activate', e => e.waitUntil((async () => {
  const c = await caches.open(CACHE), keep = new Set(Object.keys(FILES).map(keyOf));
  for (const r of await c.keys()) if (!keep.has(r.url)) await c.delete(r);
  await self.clients.claim();
})()));

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || !u.href.startsWith(base)) return;
  const p = decodeURIComponent(u.href.slice(base.length).split(/[?#]/)[0]) || 'index.html';
  if (!Object.hasOwn(FILES, p)) return;
  e.respondWith(caches.open(CACHE).then(c => c.match(keyOf(p))).then(r => r || fetch(e.request)));
});
