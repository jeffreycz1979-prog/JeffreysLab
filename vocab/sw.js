// 單字記憶庫 - Service Worker（scope：/JeffreysLab/vocab/）
// 改了 index.html 之後把版本號 +1，舊快取會自動清除
const CACHE_NAME = 'vocab-v11';

const PRECACHE_URLS = [
  '/JeffreysLab/vocab/',
  '/JeffreysLab/vocab/index.html',
  '/JeffreysLab/vocab/manifest.json',
  '/JeffreysLab/icons/icon-192.png',
  '/JeffreysLab/icons/icon-512.png',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS.map((u) => new Request(u, { cache: 'reload' })))   /* 不拿瀏覽器暫存的舊檔 */)
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((names) => Promise.all(
      names.filter((n) => n.startsWith('vocab-') && n !== CACHE_NAME)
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
  if (url.includes('docs.google.com') || url.includes('googleusercontent.com')) return;

  // 頁面：網路優先（3 秒沒回應或離線才用快取），推更新後重開一次就是新版
  if (req.mode === 'navigate') {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE_NAME);
      const net = fetch(url, { cache: 'no-cache' }).then((res) => {
        if (res.ok) cache.put('/JeffreysLab/vocab/index.html', res.clone());
        return res;
      });
      net.catch(() => {});
      const old = await cache.match('/JeffreysLab/vocab/index.html');
      if (!old) return net;
      const wait = new Promise((r) => setTimeout(() => r(old), 3000));
      return Promise.race([net.then((r) => (r.ok ? r : old)).catch(() => old), wait]);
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
