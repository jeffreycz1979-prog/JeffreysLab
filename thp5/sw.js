// 英文島 THP5 班級版 - Service Worker（scope：/JeffreysLab/thp5/）
// 頁面與程式改成網路優先；改了檔案仍建議把版本號 +1，舊快取會自動清除
const CACHE_NAME = 'thp5-v73';

const PRECACHE_URLS = [
  '/JeffreysLab/thp5/',
  '/JeffreysLab/thp5/index.html',
  '/JeffreysLab/thp5/manifest.json',
  '/JeffreysLab/thp5/grammar.json',
  '/JeffreysLab/thp5/words.csv',
  '/JeffreysLab/thp5/island3d.js?v=4',
  '/JeffreysLab/island3d-hex.js?v=15',
  '/JeffreysLab/island-pets.js?v=4',
  '/JeffreysLab/island-news.js?v=4',
  '/JeffreysLab/island-gate.js?v=2',
  '/JeffreysLab/island-claw.js?v=8',
  '/JeffreysLab/thp5/games/sfx.js?v=1.6',
  '/JeffreysLab/thp5/games/jump.js?v=1.8',
  '/JeffreysLab/thp5/games/blaster.js?v=1.8',
  '/JeffreysLab/thp5/games/run.js?v=1.4',
  '/JeffreysLab/thp5/games/shoot.js?v=0.9.2',
  '/JeffreysLab/thp5/games/dino.js?v=0.8.3',
  '/JeffreysLab/thp5/games/horde.js?v=0.5.6',
  '/JeffreysLab/thp5/games/orbs.js?v=0.6',
  '/JeffreysLab/thp5/games/slice.js?v=0.3',
  '/JeffreysLab/thp5/games/beat.js?v=0.2',
  '/JeffreysLab/thp5/cloud.js?v=17',
  '/JeffreysLab/thp5/msg.js?v=12',
  '/JeffreysLab/thp5/grant.js?v=2',
  '/JeffreysLab/island-units.js?v=1',
  '/JeffreysLab/archipelago.js?v=8',
  '/JeffreysLab/icons/icon-192.png',
  '/JeffreysLab/icons/icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((names) => Promise.all(
      names.filter((n) => n.startsWith('thp5-') && n !== CACHE_NAME)
           .map((n) => caches.delete(n))
    )).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = req.url;

  // Gateway（TTS）與 Google Sheet CSV：不經 SW，由頁面自己處理快取
  if (url.includes('script.google.com')) return;
  if (url.includes('/island-units.json')) return;   // 單元開放日：一律抓最新的，離線由 island-units.js 用上次的
  if (url.includes('docs.google.com') || url.includes('googleusercontent.com')) return;

  // 自己的頁面與程式（HTML、JS、JSON）：網路優先，3 秒沒回應或離線才用快取 → 更新開一次就生效
  const own = url.includes('/JeffreysLab/thp5/') && (req.mode === 'navigate' || /\.(html|js|json|csv)(\?|$)/.test(url) || url.endsWith('/'));
  if (own) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      try {
        const res = await Promise.race([fetch(req, { cache: 'no-store' }), new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), 3000))]);
        if (res && res.status === 200) cache.put(req, res.clone());
        return res;
      } catch (e) {
        return (await cache.match(req)) || (await cache.match(req, { ignoreSearch: true })) || Response.error();
      }
    })());
    return;
  }

  // 其餘（圖示、Google Fonts）：快取優先，背景更新
  event.respondWith(
    caches.match(req).then((cached) => {
      const network = fetch(req).then((res) => {
        if (res && (res.status === 200 || res.type === 'opaque')) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((c) => c.put(req, copy));
        }
        return res;
      }).catch(() => cached);
      return cached || network;
    })
  );
});
