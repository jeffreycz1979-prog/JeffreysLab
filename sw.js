// Jeffrey's Lab - Service Worker
// 更新快取版本號時，舊快取會自動清除
const CACHE_NAME = 'jeffreyslab-v41';

// 預先快取的檔案清單（根目錄為 /JeffreysLab/）
const PRECACHE_URLS = [
  '/JeffreysLab/tools_new.html',
  '/JeffreysLab/tools_admin.html', 
  '/JeffreysLab/index.html',
  '/JeffreysLab/lab-memory.js',   // 共用：記住輸入內容、遊戲結束畫面

  // 課堂互動
  '/JeffreysLab/tool_package.html',   // 獎勵樂透、分數紀錄器、重組單字、重組句子
  '/JeffreysLab/treasure-battle.html',
  '/JeffreysLab/tooth-battle.html',
  '/JeffreysLab/boxing-battle.html',
  '/JeffreysLab/random_picker.html',
  '/JeffreysLab/lab-draw.js',     // 共用：抽學生視窗
  '/JeffreysLab/timer.html',
  '/JeffreysLab/bouncy_classroom.html',

  // 字彙練習
  '/JeffreysLab/flashcard_match.html',
  '/JeffreysLab/card-pics/decks.js?v=2',   // 閃示卡內建單元（?v= 要和 flashcard_match.html 一致）
  '/JeffreysLab/card-pics/list.js?v=2',   // 閃示卡內建圖庫清單，圖片用到才下載

  // 單字防禦戰
  '/JeffreysLab/word-defense.html',
  '/JeffreysLab/word-defense2.html',
  '/JeffreysLab/word-defense3.html',

  // 教學小遊戲
  '/JeffreysLab/lab-game.css',   // 共用：問答遊戲的外觀
  '/JeffreysLab/lab-game.js',    // 共用：問答遊戲的題庫、音效、結束畫面
  '/JeffreysLab/space-mission.html',
  '/JeffreysLab/spaceshuttle.html',
  '/JeffreysLab/jump.html',
  '/JeffreysLab/dragonslayer.html',
  '/JeffreysLab/bounceball.html',
  '/JeffreysLab/spaceshooter.html',
  '/JeffreysLab/hangman2.html',

  // AI 出題
  '/JeffreysLab/lab-sheet.css',   // 共用：出題列印的外觀
  '/JeffreysLab/lab-gate.js',     // 共用：AI 工具頁的授權關卡
  '/JeffreysLab/own-ai.js',       // 共用：用老師自己的 AI
  '/JeffreysLab/lab-sheet.js',    // 共用：單字解析、AI、考卷排版
  '/JeffreysLab/wordsearch.html',
  '/JeffreysLab/connect.html',
  '/JeffreysLab/sets.html',       // 我的題組：老師頁
  '/JeffreysLab/play.html',       // 我的題組：學生頁
  '/JeffreysLab/sets-game.css?v=4',
  '/JeffreysLab/sets-game.js?v=4',    // 我的題組：兩頁共用的遊戲、計分、排行榜
  '/JeffreysLab/grammar.html',
  '/JeffreysLab/quiz.html',
  '/JeffreysLab/crossword.html',

  // 視覺教學
  '/JeffreysLab/vision-detective.html',
  '/JeffreysLab/lab-pics.js',     // 共用：單字的圖片（跟閃示卡同一套圖庫）
];

// ── 安裝：預先快取所有工具 ──────────────────────────────
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('[SW] 預先快取工具檔案...');
      return cache.addAll(PRECACHE_URLS);
    }).then(() => {
      // 強制跳過等待，立即接管頁面
      return self.skipWaiting();
    })
  );
});

// ── 啟用：清除舊版快取 ────────────────────────────────────
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames
          .filter(name => name.startsWith('jeffreyslab-') && name !== CACHE_NAME)   // 同網域還有英文島、教務系統的快取，不能刪
          .map(name => {
            console.log('[SW] 清除舊快取:', name);
            return caches.delete(name);
          })
      );
    }).then(() => self.clients.claim())
  );
});

// ── 攔截請求：快取優先，失敗才連網 ──────────────────────
self.addEventListener('fetch', (event) => {
  // 只處理 GET 請求，跳過 API / GAS 請求
  if (event.request.method !== 'GET') return;
  if (event.request.url.includes('script.google.com')) return;
  if (event.request.url.includes('googleapis.com')) return;

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) {
        // 有快取：回傳快取，同時在背景更新
        const fetchUpdate = fetch(event.request).then((response) => {
          if (response && response.status === 200) {
            caches.open(CACHE_NAME).then(cache => cache.put(event.request, response.clone()));
          }
          return response;
        }).catch(() => {});
        return cached;
      }
      // 無快取：直接連網，成功後存入快取
      return fetch(event.request).then((response) => {
        if (!response || response.status !== 200 || response.type === 'opaque') {
          return response;
        }
        const responseClone = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(event.request, responseClone));
        return response;
      });
    })
  );
});
