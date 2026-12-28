// 捷運解謎 - Service Worker（scope：/JeffreysLab/mrt-quest/）
// 網路優先，3 秒沒回應或沒訊號才用快取；改了檔案把版本號 +1
const CACHE_NAME = 'mrtquest-v7';
const B = '/JeffreysLab/', M = B + 'mrt-quest/';
const PRECACHE_URLS = [
  M, M + 'manifest.json', M + 'routes.json', M + 'puzzles.json', M + 'flash.json', M + 'words-a.csv', M + 'words-b.csv', M + 'words-e.csv',
  ...['sfx', 'jump', 'blaster', 'run', 'shoot', 'dino'].map((g) => M + `games/${g}.js?v=2`),
  B + 'thp5/words.csv', B + 'thc6/words.csv', B + 'thc7/words.csv', B + 'english-island/thc10.csv',
  B + 'icons/icon-192.png',
];
self.addEventListener('install', (e) => e.waitUntil(
  caches.open(CACHE_NAME).then((c) => c.addAll(PRECACHE_URLS.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(
  caches.keys().then((ns) => Promise.all(ns.filter((n) => n.startsWith('mrtquest-') && n !== CACHE_NAME).map((n) => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || !req.url.startsWith(self.location.origin + B)) return;
  if (req.url.includes('?t=') || req.url.includes('staff.html')) return;   // 對時、老師頁面不走快取
  const nav = req.mode === 'navigate';
  e.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME), hit = await cache.match(nav ? M : req);
    const net = fetch(req).then((r) => { if (r.ok) cache.put(nav ? M : req, r.clone()); return r; });
    if (!hit) return net;
    net.catch(() => {});
    return Promise.race([net.catch(() => hit), new Promise((ok) => setTimeout(() => ok(hit), 3000))]);
  })());
});
