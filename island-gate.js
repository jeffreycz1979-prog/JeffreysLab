// 英文順起來．探索英文島 — 島的門禁與升級搬家（各班級島共用，2026/12/24；加 Level 7）
// 看「名冊的班級」決定學生是哪座島的，不看學號開頭：升級後學號不變、班級改了，就跟著換島
//   1. 走錯島（直接打開別座島的網址再登入）→ 擋住、帶回自己的島；錯島的進度不再備份
//   2. 升級：後台把班級改了 → 舊島先備份最後一次，再請他去新島
//   3. 第一次登入新島 → 從後台拿舊島的進度，搬可用積分、暱稱、造型、買過的東西（帳本 move:舊島，只搬一次）
// 老師帳號每座島都能進。班級還沒有對應的島（例：THC8 島還沒建好）→ 不擋，留在原本的島
// 新增一座島：HOMES 加一筆，並放進 archipelago.js 的 ISLANDS
// 要載入在 cloud.js 之前；cloud.js 會呼叫 enter()／bring()，msg.js 拉信時呼叫 cls()
(() => {
  const HOMES = [
    { id: 'thp5', lv: 5, icon: '🌳', name: ['綠野春天島', 'Spring Meadow Island'] },
    { id: 'thc6', lv: 6, icon: '🏰', name: ['秋楓城堡島', 'Maple Castle Island'] },
    { id: 'thc7', lv: 7, icon: '❄️', name: ['冰雪極光島', 'Aurora Snow Island'] },
    { id: 'vocab-thp11', lv: 11, icon: '🌋', name: ['火山椰林島', 'Volcano Palm Island'] },
    { id: 'ia-core', lv: 12, icon: '🚀', name: ['IA Core 課文導讀', 'IA Core Reading'] },
  ];
  const HERE = (location.pathname.split('/')[2] || '').toLowerCase();
  const here = HOMES.find((h) => h.id === HERE);
  const T = (zh, en) => (typeof L === 'function' ? L(zh, en) : zh);
  const C = () => window.cloud;
  // THP5、THP05 → 5；G2/THC6、THP6 → 6；IA1～IA6 → IA（12）；認不得 → 0
  function lvOf(cls) {
    const c = String(cls || '').trim().toUpperCase().split(/[\/\s]/).pop();
    if (/^IA\d$/.test(c)) return 12;
    const m = c.match(/^TH[A-Z]?0*(\d{1,2})$/); return m ? +m[1] : 0;
  }
  const homeOf = (cls) => { const lv = lvOf(cls); return (lv && HOMES.find((h) => h.lv === lv)) || null; };
  const wrong = (cls) => { const h = here && cls !== '老師' && homeOf(cls); return h && h.id !== HERE ? h : null; };

  // ── 畫面 ──
  function wall(h, grad, a) {
    let d = document.getElementById('gateWall'); if (d) d.remove();
    d = document.createElement('div'); d.id = 'gateWall'; d.setAttribute('role', 'dialog');
    d.style.cssText = 'position:fixed;inset:0;z-index:500;background:#0a0a14;color:#eef2e6;display:flex;align-items:center;justify-content:center;overflow-y:auto;padding:calc(20px + env(safe-area-inset-top,0px)) 22px calc(20px + env(safe-area-inset-bottom,0px))';
    const app = typeof isStandalone === 'function' && isStandalone(), nm = T(h.name[0], h.name[1]);
    d.innerHTML = `<div style="max-width:360px;width:100%;text-align:center"><div style="font-size:64px;line-height:1.1">${grad ? '🎓' : h.icon}</div>
      <h2 style="font-size:23px;margin:12px 0 8px;color:#CCFF00">${grad ? T('恭喜升級！', 'You moved up!') : T('你的島不是這一座喔', 'This is not your island')}</h2>
      <p style="font-size:16px;line-height:1.7;margin:0 0 6px">${grad ? T(`你的新島是 ${h.icon}「${nm}」。可用積分、角色造型和買過的東西，登入新島之後都會搬過去。`, `Your new island is ${h.icon} ${nm}. Your points, look and items will move with you.`)
        : T(`你的島是 ${h.icon}「${nm}」，在那裡練習才會算分數。`, `Yours is ${h.icon} ${nm}. Practice there to earn points.`)}</p>
      <button class="btn" data-gate="go" style="width:100%;margin-top:16px;min-height:54px;font-size:18px">⛵ ${T(`去${nm}`, `Go to ${nm}`)}</button>
      ${app ? `<p style="font-size:13px;line-height:1.6;color:#a9b2c4;margin:12px 0 0">${T('到了新的頁面，記得用「分享 → 加入主畫面」把你的島存起來，下次從那個圖示打開。', 'Then add your own island to the Home Screen and open it from there next time.')}</p>` : ''}
      <button data-gate="other" style="margin-top:14px;background:none;border:0;color:#a9b2c4;font:inherit;font-size:14px;text-decoration:underline;min-height:44px">${T('不是我，換別人登入', 'Not me — log in as someone else')}</button></div>`;
    d.addEventListener('click', (e) => {
      const b = e.target.closest('[data-gate]'); if (!b) return;
      if (b.dataset.gate === 'other') return d.remove();
      // 把登入帶過去（放在 # 後面，不會送到伺服器；對方島讀完馬上從網址拿掉）
      location.href = '/JeffreysLab/' + h.id + '/' + (a && a.token ? '#login=' + encodeURIComponent(JSON.stringify({ t: a.token, s: a.sid, n: a.nick, c: a.cls })) : '');
    });
    document.body.appendChild(d);
  }

  let busy = false;
  // 登入後、打開 App 時：這個學生該不該在這座島？true＝擋下來了，cloud.js 不要再往下做
  async function enter() {
    const a = C() && C().auth && C().auth(); if (!a || busy) return !!busy;
    const h = wrong(a.cls);
    if (!h) { await fresh(a); return false; }
    busy = true;
    try {
      // 升級的：這裡本來就是他的島（備份過），先把最後的進度存好；存不上去（沒網路）就下次再說
      const grad = h.lv > here.lv && a.syncedAt > 0 && !!st.profile;
      if (grad && !(await C().push(true))) return false;
      if (!C().auth()) return true;   // 備份時發現登入失效，已經被登出
      const keep = { token: a.token, sid: a.sid, nick: a.nick, cls: a.cls };
      if (!grad) { st.meta.strayed = a.sid; await saveMeta(); }
      const m = document.getElementById('modal'); if (m) m.classList.remove('show');
      await C().drop(); wall(h, grad, keep);
      return true;
    } finally { busy = false; }
  }
  // 以前走錯來過這座島、現在升級真的來了：手機上那份亂玩的進度收起來（另存 strayBak），從新的開始
  async function fresh(a) {
    if (!here || a.cls === '老師' || !st.meta.strayed) return;
    if (st.meta.strayed === a.sid && homeOf(a.cls)) {
      await db.set('strayBak', { t: Date.now(), profile: st.profile, prog: st.prog, meta: st.meta, ledger: st.ledger });
      st.prog = {}; st.ledger = { days: {}, bonus: [] }; st.profile = null; st.tampered = false; st.meta = { day: todayKey(), newToday: 0, lastActive: '', celebrated: '' };
      await db.del('profile'); await saveProg(); await saveLedger();
    } else delete st.meta.strayed;
    await saveMeta();
  }
  // 後台說班級是什麼（inbox 每次都會帶）：升級了手機也會知道，不用重新登入
  async function cls(c) {
    const a = C() && C().auth && C().auth(); if (!a || !c) return;
    if (a.cls !== c) { a.cls = c; await C().save(); }
    if (wrong(c)) await enter();
  }

  // ── 搬家：第一次登入新島 ──
  const isMove = (b) => b.k.startsWith('move:');
  async function bring() {
    const a = C() && C().auth && C().auth(); if (!a || !here || a.cls === '老師' || (homeOf(a.cls) || {}).id !== HERE) return false;
    const tag = a.sid + '|' + a.cls;
    if (st.ledger.bonus.some(isMove) || st.meta.mvChk === tag) return false;
    let old = null, from = null;
    for (const h of HOMES.filter((x) => x.lv < here.lv).sort((x, y) => y.lv - x.lv)) {   // 從最近的級數往回找
      const r = await C().api('pullProgress', { app: h.id }), d = r.data ? (typeof r.data === 'string' ? JSON.parse(r.data) : r.data) : null;
      if (d && d.app === h.id && d.ledger && d.profile) { old = d; from = h; break; }
    }
    if (C().auth() !== a) return false;
    if (!old) { st.meta.mvChk = tag; await saveMeta(); return false; }
    if (old.sig === 'TAMPERED') { toast(T('舊島的紀錄有異常，請跟 Jeffrey 老師說', 'Please tell Teacher Jeffrey about your old island')); return false; }
    // 可用積分＝舊島總積分 − 商店花費 − 兌換花費（用同一套算法）
    const keep = st.ledger; let pts = 0;
    try { st.ledger = { ...old.ledger, days: old.ledger.days || {}, bonus: old.ledger.bonus || [] }; pts = walletPts(); } finally { st.ledger = keep; }
    const t = Date.now(), have = {}; (st.ledger.shop || []).forEach((b) => { have[b.k] = (have[b.k] || 0) + 1; });
    const items = (old.ledger.shop || []).filter((b) => !String(b.k).startsWith('claw:')).filter((b) => !(have[b.k]-- > 0)).map((b) => ({ k: b.k, p: 0, t, mv: 1 }));   // 寵物買幾次＝幾級，照數量搬
    const isNew = !st.profile;
    if (isNew) { st.profile = { ...old.profile, createdAt: t }; await db.set('profile', st.profile); }
    else if (old.profile.look) { st.profile = { ...st.profile, look: { ...old.profile.look } }; await db.set('profile', st.profile); }
    st.ledger.bonus.push({ t, k: 'move:' + from.id, p: pts });
    if (items.length) st.ledger.shop = [...(st.ledger.shop || []), ...items];
    st.meta.mvChk = tag; await saveLedger(); await saveMeta();
    const o = document.getElementById('onb'); if (o) o.classList.remove('show');
    renderHeader(true); renderHome(); renderMe();
    await C().push(true);
    if (typeof confetti === 'function') confetti(90);
    toast(T(`🚚 從${from.name[0]}搬來 ${pts} 積分${items.length ? `和 ${items.length} 樣東西` : ''}！`, `🚚 Moved ${pts} points${items.length ? ` and ${items.length} items` : ''} from ${from.name[1]}!`));
    return true;
  }
  const movePts = () => st.ledger.bonus.filter(isMove).reduce((s, b) => s + b.p, 0);
  window.islandGate = { HOMES, lvOf, homeOf, enter, cls, bring, movePts };
})();
