// 英文順起來．探索英文島 — 依班級進度自動開單元（各班級島共用，2026/12/24）
// 規則：上完一個單元的最後一堂課當天，自動開下一個單元。日期在 island-units.json（island-units.py 從 v2 產生）
//   有列在 island-units.json 的班（新升級的班）→ 照日期；沒列的班、沒登入的人 → 照各島原本的「開放」欄；老師帳號 → 全部開
// 各島 index.html 的 setWords() 會問 islandUnits.open(單元)：true 開、false 鎖、undefined 照原本。要載入在 cloud.js 之後
// 日期用伺服器時間（手機時間被改也不會提早開）；離線時用上次的資料
(() => {
  const URL_ = '/JeffreysLab/island-units.json', LS = 'island-units:' + APP_ID, T0 = Date.now();
  const key = (cls) => String(cls || '').trim().toUpperCase().split(/\s+/).pop().replace(/([A-Z])0+(?=\d)/g, '$1');   // 115-2 THP06、THP6 → THP6
  let data = null, offset = 0, sig = null, last = null;
  try { last = JSON.parse(localStorage.getItem(LS)); } catch (e) {}
  const me = () => (window.cloud && cloud.auth ? cloud.auth() : null);
  const today = () => new Date(Date.now() + offset).toLocaleDateString('sv-SE', { timeZone: 'Asia/Taipei' });
  // 目前的規則：null＝照原本；'all'＝全開；{單元: true/false}
  function rule() {
    const a = me();
    if (!a) return Date.now() - T0 < 4000 && last ? last.r : null;   // 剛打開、登入資料還沒讀到：先用上次的，畫面才不會閃
    if (a.cls === '老師') return 'all';
    if (!data) return last && last.c === key(a.cls) ? last.r : null;
    const c = (data.classes || {})[key(a.cls)]; if (!c) return null;
    const d = today(), r = {}; Object.keys(c.open).forEach((u, i) => (r[u] = i === 0 || c.open[u] <= d));   // 第一個單元一律開
    return r;
  }
  const open = (u) => { const r = rule(); return r === 'all' ? true : r ? !!r[u] : undefined; };
  // 規則變了（登入、換日、日期檔更新）→ 重新算開放單元；正在練習或開著視窗就等等再換
  function tick() {
    const r = rule(), s = JSON.stringify(r); if (s === sig || !st.allWords || !st.allWords.length) return;
    if (sig !== null && (document.querySelector('#modal.show,#spot.show,#onb.show') || !document.getElementById('v-home').classList.contains('active'))) return;
    const before = allUnits(), a = me(); sig = s;
    if (a) { last = { c: key(a.cls), r }; try { localStorage.setItem(LS, JSON.stringify(last)); } catch (e) {} } else if (Date.now() - T0 >= 4000) { try { localStorage.removeItem(LS); } catch (e) {} }
    setWords(st.allWords);
    if (JSON.stringify(before) === JSON.stringify(allUnits())) return;
    if (st.profile) renderHome();
    const seen = (st.meta.unitSeen || {})[key((a || {}).cls)], now = allUnits();   // 新單元開了 → 說一聲（第一次登入不算）
    if (a && r && r !== 'all') {
      const add = seen ? now.filter((u) => !seen.includes(u)) : [];
      st.meta.unitSeen = { [key(a.cls)]: now }; saveMeta();
      if (add.length) { toast(L(`🎉 新單元開放了：${add.join('、')}！`, `🎉 New unit open: ${add.join(', ')}!`)); if (typeof confetti === 'function') confetti(60); }
    }
  }
  async function load() {
    try {
      const res = await fetch(URL_, { cache: 'no-store' }); if (!res.ok) throw new Error(res.status);
      data = await res.json(); const d = Date.parse(res.headers.get('date') || ''); if (d) offset = d - Date.now();
      db.set('unitDates', data);
    } catch (e) { if (!data) data = (await db.get('unitDates')) || null; }
    tick();
  }
  window.islandUnits = { open, rule, key, load };
  addEventListener('island-ready', load);
  setInterval(tick, 2000);
  setInterval(load, 36e5);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) load(); });
})();
