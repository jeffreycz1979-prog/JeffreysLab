// 英文島：抓娃娃機（2026/12/23 學生許願）。五座島共用；index.html 要有 AV_CLAW（限定款清單）
// 規則：一次 40 積分、每週 5 次。先答 3 題英文 → 答對越多，爪子越有力、越穩 → 自己對準放爪。抓不抓得到只看答題和對準，沒有機率
//   一題都沒答對＝爪子沒力氣，什麼都夾不住；重量 1（30 分的東西）：要答對 1 題；重量 2（60 分、寵物、限定款）：要答對 2 題；重量 3（交通工具）：要 3 題全對
//   保底（Jeffrey 2026/12/23：這是秘密，畫面上不能提）：連續 3 次沒抓到，下一次只要答對至少 1 題，就一定夾得到最近的、沒上鎖的那個；
//   全錯，或硬要抓上鎖的，保底留到下一次。保底那台沒有交通工具
//   抓到有的寵物＝進化一級；其他重複的退 20 積分。飛龍、火箭不放進機台，留給存積分的人
// 紀錄都在 st.ledger.shop（跟積分一起簽章）：{k:'claw:play', p:40, t, lu 機台內容, q 答了幾題, ok 答對幾題, r 結果}；獎品 {k, p:0, c:1}
const ISLAND_CLAW = (() => {
  const COST = 40, WEEKLY = 5, PITY = 3, BACK = 20, QN = 3, RIDE_RATE = .15, NO = ['pet:oli', 'ride:dragon', 'ride:rocket', 'ride:boat'];
  const W = 360, H = 400, R = 23.5, X0 = 98, GAP = 47.5, FLOOR = 338, TOP = 74, CHUTE = 34, TOL = { 1: 15, 2: 12, 3: 8 }, SWAY = { 0: 18, 1: 15, 2: 9, 3: 5 }, SEC = 15;
  const G = '#1a3a1a', COL = ['#FF6B57', '#4ECDC4', '#FFB547', '#8A5CF0', '#6FB8FF', '#FF9AC1'];
  const TRY = new URLSearchParams(location.search).get('try') === 'claw';
  let root = null, g = null, raf = 0, trial = false, tlu = null;   // trial：老師試玩（?try=claw），不扣分、不記錄、拿不到獎品
  const save = () => (trial ? Promise.resolve() : saveLedger());
  const shop = () => st.ledger.shop || (st.ledger.shop = []);
  const plays = () => shop().filter((b) => b.k === 'claw:play');
  const weekN = () => plays().filter((b) => weekOf(keyOf(new Date(b.t))) === thisWeek()).length;
  const open_ = () => plays().find((b) => !b.r);                       // 付過錢、還沒放爪的那一次
  const misses = () => { let n = 0; for (const b of plays().filter((x) => x.r).reverse()) { if (b.r !== 'm') break; n++; } return n; };
  const pity = () => misses() >= PITY;
  const sfx = (n) => { try { if (typeof GameSfx !== 'undefined') GameSfx.play(n); } catch (e) {} };
  // 背景音樂（2026/12/26 改版）：90 年代 MIDI 遊樂場風，搖擺節奏＋「蹦恰蹦恰」；木琴 → 銅管 → 風琴輪流，中間穿插喇叭、滑哨、彈簧。原創旋律，32 小節循環
  const _ = null, SONG = {
    bpm: 172, key: 72, swing: .3, leadVol: .13, bassType: 'triangle', bassVol: .34, bassLen: 1.3, bass: '1...5...', comp: '..x...x.', compVol: .03, wood: 'x..x..x.',
    kick: 'x...x...', snare: '..x...x.', hat: 'x.xxx.xx',
    inst: [...Array(16).fill('xylo'), ...Array(8).fill('brass'), ...Array(8).fill('organ')],
    fx: { 29: 'honk', 30: 'honk', 61: 'boing', 93: 'honk', 94: 'honk', 122: 'up', 126: 'bell', 189: 'down', 200: 'pop', 201: 'pop', 204: 'pop', 205: 'pop', 216: 'pop', 217: 'pop', 220: 'honk', 221: 'honk', 252: 'up' },
    chords: [[0, 'M'], [0, 'M'], [5, 'M'], [0, 'M'], [2, 'M'], [7, 'M'], [0, 'M'], [7, 'M'], [0, 'M'], [0, 'M'], [5, 'M'], [0, 'M'], [2, 'M'], [7, 'M'], [0, 'M'], [0, 'M'],
      [-3, 'm'], [4, 'M'], [-3, 'm'], [4, 'M'], [5, 'M'], [0, 'M'], [2, 'M'], [7, 'M'], [5, 'M'], [5, 'M'], [0, 'M'], [0, 'M'], [2, 'M'], [7, 'M'], [0, 'M'], [7, 'M']],
    mel: [7, _, 6, 7, _, 4, 0, _,   4, _, 3, 4, _, 0, -5, _,   9, _, 8, 9, _, 5, 0, _,   7, _, 4, _, 0, _, _, _,
          6, _, 5, 6, _, 9, 6, _,   7, _, 6, 7, _, 11, 7, _,   12, _, 7, _, 4, _, 7, _,   5, 4, 2, _, -5, _, _, _,
          7, _, 6, 7, _, 4, 0, _,   4, _, 3, 4, _, 0, -5, _,   9, _, 8, 9, _, 5, 0, _,   7, _, 4, _, 0, _, _, _,
          6, _, 5, 6, _, 9, 6, _,   7, 9, 11, 12, 14, _, 11, _,   12, _, 11, 12, _, 7, _, 12,   12, _, _, _, _, _, _, _,
          9, _, _, 9, 12, _, 9, _,   8, _, _, 8, 11, _, 8, _,   9, 11, 12, 14, 16, _, 12, _,   16, _, 14, _, 11, _, 8, _,
          9, _, _, 9, 12, _, 9, _,   7, _, _, 7, 12, _, 7, _,   6, _, 9, _, 14, _, 12, _,   11, _, 11, 11, 11, _, _, _,
          17, _, 16, 17, _, 12, 9, _,   _, _, 9, 12, _, _, 9, 12,   16, _, 15, 16, _, 12, 7, _,   _, _, 7, 12, _, _, 7, 12,
          14, _, 13, 14, _, 9, 6, _,   7, 8, 9, 10, 11, _, 14, _,   12, _, 16, _, 12, _, 7, _,   11, _, 7, _, _, _, _, _] };
  let bgm = false, soft = false;
  const hasSfx = () => typeof GameSfx !== 'undefined' && GameSfx.music;
  const tune = () => { if (bgm || !hasSfx()) return; bgm = true; GameSfx.music(SONG); GameSfx.duck(soft); };
  const quiet = (d) => { soft = d; if (bgm) GameSfx.duck(d); };
  const hush = () => { if (bgm) { bgm = false; GameSfx.stopMusic(); } };
  const rnd = (n) => Math.floor(Math.random() * n);
  const weight = (k) => (k.startsWith('ride:') ? 3 : k.startsWith('pet:') || AV_CLAW.includes(k) || (k === XMAS_SALE.key ? XMAS_SALE.was : AV_PRICE[k]) >= PRICE_COOL ? 2 : 1);
  const done = (k) => (k.startsWith('pet:') ? petMax(k.slice(4)) >= PET_EVO.MAX : owns(k));
  const nameOf = (k) => { const v = k.slice(4); return k.startsWith('pet:') && petMax(v) > 0 && petMax(v) < PET_EVO.MAX ? petName(v, petMax(v) + 1) : avKeyName(k); };

  // ── 機台內容：先挑還沒有的；看得到才決定要不要投，抓完才換下一批（關掉重開不會變） ──
  function pool() { return Object.keys(AV_PRICE).filter((k) => /^(top|hat|deco|ear|acc|hold|pet|ride):/.test(k) && !NO.includes(k) && !soonOf(k)); }
  function fill(old) {
    const all = pool(), lu = old.filter((k) => all.includes(k) && !done(k) && !(pity() && weight(k) === 3)), has = (f) => lu.some(f);
    const add = (f) => { const c = all.filter((k) => !lu.includes(k) && f(k)); const n = c.filter((k) => !done(k)); const u = n.length ? n : c; if (u.length && lu.length < 6) lu.push(u[rnd(u.length)]); };
    if (!old.length && !pity() && Math.random() < RIDE_RATE) add((k) => weight(k) === 3);
    if (!has((k) => AV_CLAW.includes(k))) add((k) => AV_CLAW.includes(k) && !done(k));
    if (!has((k) => k.startsWith('pet:'))) add((k) => k.startsWith('pet:'));
    while (lu.length < 6) { const n = lu.length; add((k) => weight(k) === (lu.filter((x) => weight(x) === 1).length < 3 ? 1 : 2)); if (lu.length === n) add((k) => weight(k) < 3); if (lu.length === n) break; }
    for (let i = lu.length - 1; i > 0 && !old.length; i--) { const j = rnd(i + 1); [lu[i], lu[j]] = [lu[j], lu[i]]; }
    return lu;
  }
  function lineup() {
    if (trial) return tlu || (tlu = fill([]));
    const p = open_(); if (p) return p.lu;
    const old = (st.meta.claw || []).slice(), lu = fill(old);
    if (lu.join() !== old.join()) { st.meta.claw = lu; saveMeta(); }
    return lu;
  }
  const CROP = { top: '13 60 74 76', hold: '-7 38 56 92', hat: '6 -14 88 70', acc: '8 44 84 92' };   // 放大到物品本身
  function svgOf(k, size = 120) {
    const [t, v] = k.split(':');
    let s;
    if (t === 'pet') { const n = petMax(v); s = petThumb(n > 0 && n < PET_EVO.MAX ? v + '@' + (n + 1) : v); }
    else if (t === 'ride') s = rideThumb(v);
    else s = avatarSVG({ ...DEFAULT_LOOK, [t]: v }, '', 'head').replace(/viewBox="[^"]*"/, (m) => (CROP[t] ? `viewBox="${CROP[t]}"` : m));
    return s.replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" `);
  }
  const loadImg = (k) => new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgOf(k)); });

  // ── 畫面 ──
  const CSS = `.clw{position:fixed;inset:0;z-index:115;background:#0a0a14;color:#eef2e6;display:flex;flex-direction:column;align-items:center;overflow-y:auto;padding:0 14px calc(14px + env(safe-area-inset-bottom,0px));touch-action:manipulation;user-select:none;-webkit-user-select:none}
  .clw-h{position:sticky;top:0;z-index:3;background:#0a0a14;width:100%;max-width:420px;flex:none;display:flex;align-items:center;gap:8px;padding:calc(10px + env(safe-area-inset-top,0px)) 0 8px}.clw-h b{flex:1;font-size:19px;white-space:nowrap}.clw-h b small{display:block;font:700 10px Syne,sans-serif;color:#4ECDC4;letter-spacing:.08em}
  .clw-p{background:#171d2d;border:1px solid #262d40;border-radius:12px;padding:6px 10px;font-size:14px;font-weight:700;white-space:nowrap}
  .clw-x{flex:none;width:44px;height:44px;border-radius:14px;background:#171d2d;border:1px solid #262d40;color:#eef2e6;font-size:18px}
  .clw-m{width:100%;max-width:min(400px,max(230px,calc((100dvh - 250px) * .9)));background:#1a3a1a;border:4px solid #CCFF00;border-radius:26px 26px 16px 16px;padding:8px}
  .clw canvas{display:block;width:100%;height:auto;border-radius:14px;touch-action:none}
  .clw-b{width:100%;max-width:400px;margin-top:10px}.clw-b p{font-size:15px;line-height:1.55;margin:8px 0;color:#eef2e6}.clw-b p.s{font-size:13px;color:#a9b2c4}
  @media(max-width:430px){.clw-h{gap:6px}.clw-h b{font-size:17px;line-height:1.2;white-space:normal}.clw-h b small{display:none}.clw-p{padding:6px 8px;font-size:13px}}
  @media(max-width:360px){.clw-h{gap:4px}.clw-h b{font-size:15px}.clw-h .clw-x{width:40px}.clw-p{padding:5px 6px;font-size:12px}.clw-b{margin-top:6px}.clw-b p{font-size:14px;margin:6px 0}.clw-b p.s{font-size:12px}}
  .clw button.g{width:100%;min-height:54px;border-radius:18px;border:0;background:#CCFF00;color:#1a3a1a;font-size:19px;font-weight:800}.clw button.g:disabled{opacity:.45}
  .clw button.o{width:100%;min-height:48px;border-radius:16px;border:1.5px solid #3a4460;background:none;color:#eef2e6;font-size:16px;font-weight:700;margin-top:8px}
  .clw-k{display:grid;grid-template-columns:1fr 1.5fr 1fr;gap:10px}.clw-k button{min-height:72px;border-radius:20px;border:3px solid #1a3a1a;font-size:26px;font-weight:800;background:#4ECDC4;color:#06201e;touch-action:none}.clw-k .d{background:#FF6B57;color:#1b0703;font-size:21px}.clw-k button:active{transform:translateY(3px)}
  .clw-q{background:#171d2d;border:1px solid #262d40;border-radius:20px;padding:16px;text-align:center}.clw-q h4{margin:0 0 4px;font-size:14px;color:#4ECDC4}.clw-q .w{font-size:25px;font-weight:800;margin:8px 0 12px;line-height:1.35}
  .clw-q .o2{display:grid;gap:8px}.clw-q .o2 button{min-height:50px;border-radius:14px;border:1.5px solid #3a4460;background:#131826;color:#eef2e6;font-size:17px;font-weight:600;padding:8px 12px}.clw-q .o2 .ok{border-color:#4ECDC4;background:#12403c}.clw-q .o2 .bad{border-color:#FF6B57;background:#43201b}
  .clw-pw{display:flex;gap:6px;align-items:center;justify-content:center;font-size:14px;font-weight:700;margin-bottom:8px}.clw-pw i{width:34px;height:12px;border-radius:6px;background:#2b344b}.clw-pw i.y{background:#CCFF00}.clw-pw i.n{background:#FF6B57}
  .clw-r{text-align:center}.clw-r .im{width:170px;height:170px;margin:4px auto 8px;border-radius:28px;background:#C9EEEA;border:4px solid #CCFF00;padding:10px;animation:clwp .5s cubic-bezier(.2,1.6,.4,1)}.clw-r .im{overflow:hidden}.clw-r .im svg{width:100%;height:100%;overflow:hidden}.clw-r h3{display:block;text-align:center;margin:4px 0;font-size:23px;color:#eef2e6}
  @keyframes clwp{from{transform:scale(.4) rotate(-12deg)}}`;
  const $c = (s) => root.querySelector(s);
  function mount() {
    if (root) return;
    if (!document.getElementById('clwCss')) { const s = document.createElement('style'); s.id = 'clwCss'; s.textContent = CSS; document.head.appendChild(s); }
    root = document.createElement('div'); root.className = 'clw'; document.body.appendChild(root);
    root.addEventListener('click', onClick);
    const hold = (e, on) => { const b = e.target.closest('[data-mv]'); if (on && b && g) { e.preventDefault(); g.dir = +b.dataset.mv; } else if (!on && g) g.dir = 0; };
    root.addEventListener('pointerdown', (e) => hold(e, true)); ['pointerup', 'pointercancel', 'pointerleave'].forEach((n) => root.addEventListener(n, (e) => hold(e, false)));
    root.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  const KEYS = { ArrowLeft: -1, ArrowRight: 1 };
  addEventListener('keydown', (e) => { if (!g || g.ph !== 'aim') return; if (KEYS[e.key]) { g.dir = KEYS[e.key]; e.preventDefault(); } if (e.key === ' ' || e.key === 'ArrowDown') { e.preventDefault(); release(); } });
  addEventListener('keyup', (e) => { if (g && KEYS[e.key]) g.dir = 0; });
  const head = () => `<div class="clw-h"><b>${L('抓娃娃機', 'Claw machine')}<small>CLAW MACHINE</small></b>${trial ? `<span class="clw-p">🧪 ${L('試玩', 'Trial')}</span>` : `<span class="clw-p">💰 ${walletPts()}</span><span class="clw-p">${L(`本週剩 ${Math.max(0, WEEKLY - weekN())} 次`, `${Math.max(0, WEEKLY - weekN())} left`)}</span>`}${hasSfx() ? `<button class="clw-x" data-c="snd" aria-label="${L('聲音開關', 'Sound on/off')}">${GameSfx.icon()}</button>` : ''}<button class="clw-x" data-c="x" aria-label="${L('關閉', 'Close')}">✕</button></div>`;
  const power = (p) => `<div class="clw-pw">${L('爪子力氣', 'Grip')} ${[0, 1, 2].map((i) => `<i class="${i < (p.ok || 0) ? 'y' : i < (p.q || 0) ? 'n' : ''}"></i>`).join('')}</div>`;

  async function open(tr) {
    trial = tr === true || TRY; if (!st.profile && !trial) return; tlu = null; mount(); document.body.style.overflow = 'hidden'; if (!trial) tune();   // 試玩是自動打開的，要等第一次點擊才能出聲
    const p = !trial && open_(); if (p) return (p.q || 0) >= QN ? play(p) : quiz(p);
    home();
  }
  function close() { hush(); cancelAnimationFrame(raf); raf = 0; g = null; if (root) { root.remove(); root = null; } document.body.style.overflow = ''; if (!st.profile) return; port(); if (typeof renderHeader === 'function') renderHeader(); if (typeof renderIsland === 'function') renderIsland(); }
  async function stage(p) {   // 建立機台（畫布）；p 沒有＝展示用
    const lu = p ? p.lu : lineup(), imgs = await Promise.all(lu.map(loadImg)); if (!root) return null;
    g = { p, ph: 'show', t: 0, last: 0, cx: 180, v: 0, off: 0, ov: 0, y: TOP, dir: 0, open: 1, balls: lu.map((k, i) => ({ k, w: weight(k), img: imgs[i], x: X0 + i * GAP, y: FLOOR - R, c: COL[i % 6], vy: 0 })), left: SEC };
    return g;
  }
  async function home() {
    cancelAnimationFrame(raf); quiet(false);
    const left = WEEKLY - weekN(), w = walletPts(), why = trial ? '' : left <= 0 ? L('這週抓完了，下週一再來！', 'All done this week — back on Monday!') : w < COST ? L(`還差 ${COST - w} 積分`, `${COST - w} more points needed`) : '';
    root.innerHTML = head() + `<div class="clw-m"><canvas width="${W * 2}" height="${H * 2}"></canvas></div><div class="clw-b">
      <p>${L('先答 3 題英文，答對越多，爪子越有力、越穩。再自己對準放爪！', 'Answer 3 questions first. More right answers make a stronger, steadier claw. Then aim and drop!')}</p>
      <p class="s">${L('⚠️ 至少要答對 1 題，不然爪子沒力氣，一定抓不到！<br>球下面的 ● 是重量，也就是要答對幾題才夾得住。', '⚠️ Get at least 1 right, or the claw has no grip at all!<br>Dots show how many right answers each prize needs.')}</p>
      <button class="g" data-c="pay" ${why ? 'disabled' : ''}>${why ? why : trial ? L('試玩開始（不扣分、不拿獎品）', 'Free trial (no prizes)') : L(`投 ${COST} 積分，開始`, `Play for ${COST} points`)}</button></div>`;
    root.scrollTop = 0; if (await stage(null)) loop();
  }
  async function pay() {
    if (trial) return quiz({ k: 'claw:play', p: 0, t: Date.now(), lu: lineup().slice(), q: 0, ok: 0 });
    if (open_() || weekN() >= WEEKLY || walletPts() < COST) return home();
    const p = { k: 'claw:play', p: COST, t: Date.now(), lu: lineup().slice(), q: 0, ok: 0 };
    if (pity()) p.pity = 1;
    st.ledger.shop = [...shop(), p]; await saveLedger(); sfx('buy'); quiz(p);
  }
  // ── 答題：3 題選擇（英→中、中→英、聽音），不出長句 ──
  function quiz(p) {
    cancelAnimationFrame(raf); g = null; quiet(true);
    const ws = st.words.filter((w) => w.zh && w.word && w.word.split(/\s+/).length <= 4 && w.type !== '句子'), w = ws.find((x) => x.id === p.wid) || ws[rnd(ws.length)], type = ['en2zh', 'zh2en', 'listen'][(p.q || 0) % 3];
    const short = distract(w, 12).filter((x) => x.word.split(/\s+/).length <= 5).slice(0, 3), opts = shuffle([w, ...short]);
    root.innerHTML = head() + `<div class="clw-b">${power(p)}${p.ok ? '' : `<p style="text-align:center;color:#FFD84D;font-weight:700">${L('⚠️ 至少要答對 1 題，不然一定抓不到！', '⚠️ Get at least 1 right, or you can’t catch anything!')}</p>`}<div class="clw-q"><h4>${L(`第 ${p.q + 1} / ${QN} 題`, `Question ${p.q + 1} / ${QN}`)}</h4>
      <div class="w">${type === 'en2zh' ? esc(w.word) : type === 'zh2en' ? esc(meaning(w)) : `<button class="clw-x" style="width:72px;height:72px;font-size:32px;border-radius:50%;background:#CCFF00" data-c="say" aria-label="${L('再聽一次', 'Listen again')}">🔊</button>`}</div>
      <div class="o2">${opts.map((o) => `<button data-a="${esc(o.id)}">${esc(type === 'en2zh' ? meaning(o) : o.word)}</button>`).join('')}</div></div></div>`;
    if (p.wid !== w.id) { p.wid = w.id; save(); }   // 記住這一題：關掉重開不能換題
    root.scrollTop = 0; root._q = { p, w, busy: false }; if (type !== 'zh2en') speak(w.word);
  }
  async function answer(b) {
    const q = root._q; if (!q || q.busy) return; q.busy = true;
    const ok = b.dataset.a === q.w.id; q.p.q++; if (ok) q.p.ok++; delete q.p.wid;
    root.querySelectorAll('[data-a]').forEach((x) => { x.disabled = true; if (x.dataset.a === q.w.id) x.classList.add('ok'); }); if (!ok) b.classList.add('bad');
    const pw = $c('.clw-pw'); if (pw) pw.outerHTML = power(q.p);
    sfx(ok ? 'right' : 'wrong'); await save();                    // 每題都先存：關掉重開不能重答
    setTimeout(() => { if (root && root._q === q) (q.p.q >= QN ? play(q.p) : quiz(q.p)); }, ok ? 900 : 2200);
  }
  // ── 抓 ──
  const strong = (p) => p.ok || 0, locked = (b) => !!(g && g.p && b.w > strong(g.p));
  async function play(p) {
    root._q = null; cancelAnimationFrame(raf); quiet(false);
    root.innerHTML = head() + `<div class="clw-m"><canvas width="${W * 2}" height="${H * 2}"></canvas></div><div class="clw-b">${power(p)}<p class="s" style="text-align:center;margin:0 0 8px">${(p.ok || 0) >= QN ? L('全部都夾得動，對準再放！', 'You can lift anything — aim well!') : p.ok ? L('🔒 的太重，夾不動，換抓別的！', '🔒 is too heavy — go for another one!') : L('一題都沒答對，爪子沒力氣了…下次先複習再來！', 'No right answers, no grip… review first next time!')}</p>
      <div class="clw-k"><button data-mv="-1" aria-label="${L('左', 'Left')}">◀</button><button class="d" data-c="drop">${L('放爪！', 'Drop!')}</button><button data-mv="1" aria-label="${L('右', 'Right')}">▶</button></div></div>`;
    root.scrollTop = 0; if (!(await stage(p))) return; g.ph = 'aim'; g.cx = CHUTE + 30; loop();
  }
  async function release() {
    if (!g || g.ph !== 'aim') return;
    const p = g.p, x = g.cx + g.off, pw = strong(p); g.dir = 0; g.ph = 'down'; g.px = x; sfx('go');
    let b = g.balls.reduce((a, c) => (Math.abs(c.x - x) < Math.abs(a.x - x) ? c : a)); const d = Math.abs(b.x - x);
    g.res = d > TOL[b.w] ? 'miss' : b.w > pw ? 'slip' : 'win';
    if (p.pity && pw && g.res === 'miss') {   // 保底：沒對準也夾最近的、沒上鎖的
      const c = g.balls.filter((q) => q.w <= pw).sort((a, q) => Math.abs(a.x - x) - Math.abs(q.x - x))[0]; if (c) { b = c; g.px = c.x; g.res = 'win'; }
    }
    g.b = b; g.near = d <= TOL[b.w] + 8 && g.res === 'miss';
    // 結果在放爪這一刻就決定並存檔，動畫中關掉也不會重來
    p.r = g.res === 'win' ? b.k : 'm'; delete p.lu; if (trial) tlu = null; else { st.meta.claw = []; saveMeta(); }
    if (g.res === 'win') g.got = award(b.k);
    await save();
    if (!trial && g.got && g.got.lv > 1 && st.profile.look) { const v = b.k.slice(4); st.profile = { ...st.profile, look: { ...st.profile.look, petLv: { ...(st.profile.look.petLv || {}), [v]: g.got.lv } } }; await db.set('profile', st.profile); }
  }
  function award(k) {
    const nm = nameOf(k), art = svgOf(k, 150), t = Date.now(), v = k.slice(4);
    if (trial) return { nm, art, dup: true };
    if (done(k)) { shop().push({ k: 'claw:back', p: -BACK, t }); return { nm, art, dup: true }; }
    shop().push({ k, p: 0, t, c: 1 });
    return { nm, art, lv: k.startsWith('pet:') ? petMax(v) : 0 };
  }
  function result() {
    const r = g.res, o = g.got, b = g.b, g0 = g.p, left = WEEKLY - weekN(); cancelAnimationFrame(raf); raf = 0; g = null; quiet(true);
    if (r === 'win') { confetti(120); sfx('victory'); } else sfx('wrong');
    root.innerHTML = head() + `<div class="clw-b clw-r">${r === 'win'
      ? `<div class="im">${o.art}</div><h3>${o.lv > 1 ? L(`✨ 進化成 ${esc(o.nm)}！`, `✨ Evolved: ${esc(o.nm)}!`) : L(`抓到了：${esc(o.nm)}！`, `Got it: ${esc(o.nm)}!`)}</h3><p>${trial ? L('🧪 試玩模式，獎品不會真的留下來。', '🧪 Trial — the prize is not kept.') : o.dup ? L(`這個已經有了，退你 ${BACK} 積分。`, `You already own it — ${BACK} points back.`) : AV_CLAW.includes(b.k) ? L('🕹️ 這是抓娃娃機限定款，商店買不到！', '🕹️ Claw machine exclusive!') : o.lv > 1 ? L(`新能力 ${PET_EVO.ABIL[o.lv][0]}：${PET_EVO.abil(o.lv)}（Word Brawl）`, `New power ${PET_EVO.ABIL[o.lv][0]}: ${PET_EVO.abil(o.lv)} (Word Brawl)`) : L('已經放進你的角色衣櫃了。', 'Added to your wardrobe.')}</p>${o.dup ? '' : `<button class="g" data-c="wear" data-k="${b.k}">${L('馬上用', 'Use it now')}</button>`}`
      : `<div style="font-size:74px;margin:14px 0 4px">${r === 'slip' ? '😱' : '😮'}</div><h3>${r === 'slip' ? L('太重，滑掉了！', 'Too heavy — it slipped!') : L('沒夾到，差一點！', 'Missed it!')}</h3><p>${r === 'slip' ? !(g0 && g0.ok) ? L('一題都沒答對，爪子沒有力氣。先去複習單字再來！', 'No right answers means no grip. Review your words first!') : L(`這個要答對 ${b.w} 題才夾得住。先去複習單字，力氣就會變大。`, `This one needs ${b.w} right answers. Review your words to get stronger.`) : L('等爪子晃到正中間再放。答對越多題，爪子晃得越小。', 'Wait until the claw swings to the center. More right answers mean less swinging.')}</p>`}
      <button class="${r === 'win' ? 'o' : 'g'}" data-c="home">${trial ? L('再試一次', 'Try again') : left > 0 ? L(`再抓一次（本週剩 ${left} 次）`, `Play again (${left} left)`) : L('看看機台', 'Back to the machine')}</button><button class="o" data-c="x">${L('回島上', 'Back to island')}</button></div>`;
    root.scrollTop = 0;
  }
  function wear(k) { const [t, v] = k.split(':'); close(); st.avTab = t === 'pet' ? 'pet' : t === 'ride' ? 'ride' : t === 'top' ? 'clothes' : t === 'deco' ? 'hair' : t === 'ear' ? 'face' : 'acc'; openAvCreator(); if (t === 'pet') { st.avPet = v; ['pet2', 'pet3'].forEach((s) => { if (st.avDraft[s] === v) st.avDraft[s] = 'none'; }); st.avDraft.petLv = { ...(st.avDraft.petLv || {}), [v]: petMax(v) }; } st.avDraft[t] = v; renderAvCreator(); }
  function onClick(e) {
    tune();
    const a = e.target.closest('[data-a]'); if (a) return answer(a);
    const b = e.target.closest('[data-c]'); if (!b) return; const c = b.dataset.c;
    if (c === 'x') return close(); if (c === 'snd') return GameSfx.toggle(b); if (c === 'pay') { b.disabled = true; return pay(); } if (c === 'home') return home();
    if (c === 'drop') return release(); if (c === 'say') return root._q && speak(root._q.w.word); if (c === 'wear') return wear(b.dataset.k);
  }
  // ── 動畫 ──
  function loop() { cancelAnimationFrame(raf); if (g) g.last = performance.now(); const f = (now) => { if (!g || !root) return; const dt = Math.min(.04, (now - g.last) / 1000); g.last = now; step(dt); if (!g) return; draw(); raf = requestAnimationFrame(f); }; raf = requestAnimationFrame(f); }
  function step(dt) {
    g.t += dt; const p = g.p;
    if (g.ph === 'show') { g.off = Math.sin(g.t * 1.6) * 8; g.cx = 180 + Math.sin(g.t * .5) * 70; return; }
    if (g.ph === 'aim') {
      const tv = g.dir * 125, a = (tv - g.v) * 9; g.v += a * dt; g.cx = Math.max(CHUTE + 6, Math.min(W - 16, g.cx + g.v * dt)); if (g.cx <= CHUTE + 6 || g.cx >= W - 16) g.v = 0;
      g.ov += (-26 * (g.sw || 0) - 2.6 * g.ov - a * .11) * dt; g.sw = (g.sw || 0) + g.ov * dt;
      g.off = Math.max(-26, Math.min(26, g.sw + Math.sin(g.t * 3.4) * SWAY[strong(p)]));
      g.left -= dt; if (g.left <= 0) release(); return;
    }
    if (g.ph === 'down') { g.off += (g.px - g.cx - g.off) * Math.min(1, dt * 14); g.y += 290 * dt; if (g.y >= FLOOR - R * 2 - 6) { g.y = FLOOR - R * 2 - 6; g.ph = 'grab'; g.w = 0; sfx('bonk'); } return; }
    if (g.ph === 'grab') { g.w += dt; g.open = Math.max(g.res === 'miss' && !g.near ? 0 : .42, 1 - g.w * 2.6); if (g.near) g.b.x += Math.sign(g.b.x - g.px || 1) * 14 * dt; if (g.w > .55) { g.ph = 'up'; if (g.res !== 'miss') g.held = g.b; } return; }
    if (g.held) { g.held.x = g.cx + g.off; g.held.y = g.y + R + 8; }
    if (g.ph === 'up') { g.off *= 1 - dt * 1.5; g.y -= 170 * dt; if (g.held && g.res === 'slip' && g.y < 200) { g.b.fall = 1; g.held = null; g.open = .9; sfx('fall'); }
      if (g.b.fall) { g.b.vy += 900 * dt; g.b.y = Math.min(FLOOR - R, g.b.y + g.b.vy * dt); if (g.b.y >= FLOOR - R && !g.b.hit) { g.b.hit = 1; sfx('thud'); } }
      if (g.y <= TOP) { g.y = TOP; g.ph = g.res === 'win' ? 'carry' : 'wait'; g.w = 0; } return; }
    if (g.ph === 'carry') { g.cx -= 150 * dt; g.off = Math.sin(g.t * 6) * 3; if (g.cx <= CHUTE) { g.cx = CHUTE; g.ph = 'fall'; g.open = 1; g.held = null; g.b.vy = 0; } return; }
    if (g.ph === 'fall') { g.b.vy += 800 * dt; g.b.y += g.b.vy * dt; if (g.b.y > FLOOR + 50) { g.ph = 'wait'; g.w = .3; sfx('coin'); } return; }
    if (g.ph === 'wait') { g.w += dt; if (g.w > .8) result(); }
  }
  function draw() {
    const cv = $c('canvas'); if (!cv) return; const c = cv.getContext('2d'); c.setTransform(2, 0, 0, 2, 0, 0);
    const bg = c.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#BDEBE6'); bg.addColorStop(1, '#F4F1EB'); c.fillStyle = bg; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(255,255,255,.35)'; for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(i * 76 - 30, 46); c.lineTo(i * 76 + 4, 46); c.lineTo(i * 76 - 40, FLOOR); c.lineTo(i * 76 - 74, FLOOR); c.fill(); }
    c.fillStyle = G; c.fillRect(0, 0, W, 40); c.fillStyle = '#CCFF00'; c.font = '800 17px Syne, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('CLAW  MACHINE', W / 2, 21);
    for (let i = 0; i < 12; i++) { c.beginPath(); c.arc(15 + i * 30, 40, 3.6, 0, 7); c.fillStyle = (i + Math.floor(g.t * 3)) % 3 ? '#FFD84D' : '#fff'; c.fill(); c.strokeStyle = G; c.lineWidth = 1.2; c.stroke(); }
    c.fillStyle = '#5B6B7A'; c.fillRect(0, 50, W, 6);
    c.fillStyle = '#FF9AC1'; c.fillRect(0, FLOOR, W, H - FLOOR); c.fillStyle = '#F47FB0'; for (let i = 0; i < 9; i++) c.fillRect(70 + i * 36, FLOOR, 16, H - FLOOR); c.fillStyle = G; c.fillRect(0, FLOOR, W, 3);
    // 出口
    c.fillStyle = '#2E3350'; c.fillRect(6, FLOOR - 34, 56, H); c.fillStyle = '#12162a'; c.fillRect(11, FLOOR - 28, 46, H); c.fillStyle = '#CCFF00'; c.font = '800 12px sans-serif'; c.fillText('▼', CHUTE, FLOOR + 2); 
    g.balls.forEach((b) => { if (b !== g.held) ball(c, b); });
    g.balls.forEach((b, i) => { if (b === g.b && g.res === 'win' && g.ph !== 'down' && g.ph !== 'grab') return; const x = X0 + i * GAP; for (let k = 0; k < b.w; k++) { c.beginPath(); c.arc(x + (k - (b.w - 1) / 2) * 11, FLOOR + 17, 4.2, 0, 7); c.fillStyle = G; c.fill(); } if (AV_CLAW.includes(b.k)) { c.font = '800 11px "Noto Sans TC",sans-serif'; c.fillStyle = G; c.fillText(L('限定', 'ONLY'), x, FLOOR + 35); } });
    if (g.held) ball(c, g.held);
    if (g.ph === 'aim' || g.ph === 'show') {   // 爪子下面最近的獎品：顯示名字
      const x = g.cx + g.off, b = g.balls.reduce((a, q) => (Math.abs(q.x - x) < Math.abs(a.x - x) ? q : a));
      if (Math.abs(b.x - x) < GAP * .7) {
        const t = (b.nm || (b.nm = nameOf(b.k))) + (locked(b) ? L(` 🔒 要答對 ${b.w} 題`, ` 🔒 needs ${b.w} right`) : ''); c.font = '800 15px "Noto Sans TC",system-ui,sans-serif'; const w = c.measureText(t).width + 24, bx = Math.max(6, Math.min(W - 6 - w, b.x - w / 2)), by = FLOOR - R * 2 - 40;
        c.fillStyle = G; c.beginPath(); c.roundRect(bx, by, w, 28, 12); c.fill(); c.beginPath(); c.moveTo(b.x - 6, by + 27); c.lineTo(b.x, by + 35); c.lineTo(b.x + 6, by + 27); c.fill(); c.fillStyle = '#CCFF00'; c.fillText(t, bx + w / 2, by + 15);
      }
    }
    claw(c);
    if (g.ph === 'aim') { c.fillStyle = G; c.beginPath(); c.roundRect(W - 58, 62, 50, 26, 10); c.fill(); c.fillStyle = g.left < 6 ? '#FF9A8A' : '#CCFF00'; c.font = '800 15px Syne,sans-serif'; c.fillText(Math.ceil(g.left) + 's', W - 33, 76); }
  }
  function ball(c, b) {
    c.save(); c.translate(b.x, b.y); c.beginPath(); c.arc(0, 0, R, 0, 7); c.fillStyle = '#ffffff'; c.fill();
    c.save(); c.clip(); if (b.img) c.drawImage(b.img, -R + 3, -R + 1, R * 2 - 6, R * 2 - 6); c.globalAlpha = .9; c.fillStyle = b.c; c.fillRect(-R, R * .52, R * 2, R); c.restore();
    c.beginPath(); c.arc(0, 0, R, 0, 7); if (locked(b)) { c.fillStyle = 'rgba(70,78,92,.72)'; c.fill(); }
    c.strokeStyle = G; c.lineWidth = 2.6; c.stroke(); if (locked(b)) { c.font = '20px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('🔒', 0, 1); c.restore(); return; }
    c.beginPath(); c.arc(-2, -2, R - 6, 3.5, 4.4); c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 3; c.lineCap = 'round'; c.stroke(); c.restore();
  }
  function claw(c) {
    const x = g.cx + g.off, y = g.y, o = g.open; c.lineCap = 'round'; c.lineJoin = 'round';
    c.fillStyle = '#2E3350'; c.beginPath(); c.roundRect(g.cx - 17, 46, 34, 13, 5); c.fill();
    c.strokeStyle = G; c.lineWidth = 3; c.beginPath(); c.moveTo(g.cx, 58); c.lineTo(x, y - 12); c.stroke();
    const arm = (s) => { const a = 9 + o * 17; c.beginPath(); c.moveTo(x + s * 6, y); c.quadraticCurveTo(x + s * (a + 13), y + 10, x + s * (a + 8), y + 27); c.lineTo(x + s * (a - 3), y + 39); };
    [[8, G], [4, '#C9D3DE']].forEach(([w, col]) => { c.strokeStyle = col; c.lineWidth = w; [-1, 1].forEach((s) => { arm(s); c.stroke(); }); });
    c.beginPath(); c.arc(x, y - 3, 10, 0, 7); c.fillStyle = '#FF6B57'; c.fill(); c.strokeStyle = G; c.lineWidth = 2.6; c.stroke(); c.beginPath(); c.arc(x - 3, y - 6, 2.6, 0, 7); c.fillStyle = '#fff'; c.fill();
  }
  // ── 首頁入口：遊戲港口下面 ──
  function port() {
    const p = document.getElementById('islandPort'); if (!p || typeof st === 'undefined' || !st.profile) return;
    let b = document.getElementById('clawPort');
    if (!b) { b = document.createElement('button'); b.className = 'island-port'; b.id = 'clawPort'; b.addEventListener('click', (e) => { e.stopPropagation(); open(); }); p.after(b); }
    const l = Math.max(0, WEEKLY - weekN());
    b.innerHTML = TRY ? `<i>🕹️</i><span>${L('抓娃娃機（試玩）', 'Claw machine (trial)')}<small>${L('不扣分、不限次數', 'Free, unlimited')}</small></span>` : `<i>🕹️</i><span>${L('抓娃娃機', 'Claw machine')}<small>${open_() ? L('上次還沒抓完，繼續！', 'Finish your last game!') : L('答英文、練技巧，抓衣服、寵物、交通工具', 'Answer, aim and win outfits, pets and rides')}</small></span><b>${l} / ${WEEKLY}</b>`;
  }
  const boot = setInterval(() => { if (typeof st !== 'undefined' && st.ready && st.profile && document.getElementById('islandPort')) { clearInterval(boot); port(); } }, 700);
  if (TRY) { const t0 = setInterval(() => { if (typeof st !== 'undefined' && st.ready && st.words && st.words.length) { clearInterval(t0); open(true); } }, 400); }   // 試玩：不用先取名字
  return { open, close, port, _t: { state: () => g, step: (dt) => step(dt), release, misses, weekN, lineup, fill, weight, pool } };
})();
