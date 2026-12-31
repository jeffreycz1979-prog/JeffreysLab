// Jeffrey's Lab 共用：我的題組的遊戲（登入 → 玩 → 計分 → 排行榜）
// 老師頁 sets.html 和學生頁 play.html 都用這支；先載入 lab-sheet.js
// SetGame(放在哪個元素, host)
//   host.game    match 定義配對｜cloze 克漏字｜spell 解碼拼字｜space 太空任務
//   host.set     { mode: team｜solo｜list, show: 1｜2｜3, items }
//   host.names() 組名或名單
//   host.board() 目前排行榜 [{ name, score, acc, sec, me }]
//   host.submit({ name, ok, miss, sec, rid, game }) 送出成績，回傳新的排行榜（可以是 Promise；失敗就丟錯誤）
//   host.reload  選填，重新抓排行榜
const SetGame = (P, host) => {
  const { el } = Lab, HUE = ['#FFC93C', '#FF9A85', '#8FE0AE', '#A9C8FF', '#D9C2FF', '#FFD9A0', '#B8F0E4', '#FFB3D1'], WHO = 'jlab_set_name';
  const X = {
    zh: { match: '定義配對', cloze: '克漏字', spell: '解碼拼字', space: '太空任務', how: '點航道移動太空船，再點一次同一條就加速。電腦可以用左右鍵和上鍵。', ans: '答案是', hint: '提示一個字母（破 1 顆氣球）', lost: '氣球破光了，記住這個字，等一下會再來一次。', bal: n => `還有 ${n} 顆氣球`, fs: '全螢幕', who: '輸入名字，再開始', whoP: '英文名或暱稱', whoT: '排行榜會讓大家看到，請不要打全名。', go: '開始', pick: '選你們的組別', pickMe: '點自己的名字', best: n => `最高 ${n} 分`, noG: '還沒有組名，請老師先到「玩法設定」填寫。', noL: '還沒有名單，請老師先到「玩法設定」填寫。', rank: '排行榜', re: '更新', first: '第一個上榜的就是你！', pt: '分', acc: '正確率', spd: '時間', plus: n => `＋${n} 分`, clock: s => s < 60 ? `${s} 秒` : `${Math.floor(s / 60)} 分 ${s % 60} 秒`, retry: '再玩一次', nextT: '換下一組', nextP: '換人玩', stop: '結束這局', kept: n => `這次沒有超過最高分 ${n}，排行榜保留原來的成績。`, left: n => `還有 ${n} 題`, miss: n => `錯 ${n} 次`, send: '成績送出中…', sent: '成績已經送出。', fail: '成績還沒送出去，請檢查網路。', again: '再送一次' },
    en: { match: 'Matching', cloze: 'Fill in', spell: 'Decoder', space: 'Space Mission', how: 'Tap a lane to move. Tap the same lane again to speed up. Arrow keys work too.', ans: 'Answer:', hint: 'Show a letter (pops 1 balloon)', lost: 'No balloons left. Remember this word, because it will come back.', bal: n => n === 1 ? '1 balloon left' : `${n} balloons left`, fs: 'Full screen', who: 'Type your name to start', whoP: 'English name or nickname', whoT: 'Everyone can see the leaderboard, so don’t use your full name.', go: 'Start', pick: 'Choose your group', pickMe: 'Tap your name', best: n => `Best: ${n}`, noG: 'No groups yet. Your teacher can add them in Game settings.', noL: 'No class list yet. Your teacher can add it in Game settings.', rank: 'Leaderboard', re: 'Refresh', first: 'Be the first on the board!', pt: 'points', acc: 'Accuracy', spd: 'Time', plus: n => `+${n}`, clock: s => s < 60 ? `${s} sec` : `${Math.floor(s / 60)} min ${s % 60} sec`, retry: 'Play again', nextT: 'Next group', nextP: 'New player', stop: 'End this game', kept: n => `Your best is still ${n}, so the board stays the same.`, left: n => `${n} to go`, miss: n => n === 1 ? '1 mistake' : `${n} mistakes`, send: 'Sending your score…', sent: 'Your score was sent.', fail: 'Your score wasn’t sent. Please check your connection.', again: 'Send again' }
  };
  const t = (k, ...a) => { const v = X[Lab.lang][k]; return typeof v === 'function' ? v(...a) : v; }, S = () => host.set;
  let G = null, dead = false, rz;
  const game = SetGame.GAMES[host.game] ? host.game : 'match', words = SetGame.use(S(), game), clue = w => S().show === 3 ? w.zh || w.d : S().show === 2 ? [w.d, w.zh].filter(Boolean).join('　') : w.d || w.zh;
  const btn = (c, k, f) => el('button', { type: 'button', className: c, textContent: t(k), onclick: f }), bar = (h, ...b) => el('div', { className: 'bar' }, el('h2', { textContent: h }), ...b, btn('soft', 'fs', () => Lab.full(P)));

  function rank(me) {
    const l = host.board(), own = x => !!me && (S().mode === 'solo' ? x.me !== false && (x.name === me || x.name.replace(/ \d+$/, '') === me) : x.name === me), h = el('div', { className: 'row' }, el('h2', { textContent: t('rank') }), el('span', { className: 'sp' }));
    if (host.reload) h.append(el('button', { type: 'button', className: 'soft', textContent: t('re'), onclick: async e => { e.target.disabled = true; try { await host.reload(); } catch (x) {} if (!dead && box.isConnected) box.replaceWith(rank(me)); } }));
    const at = l.findIndex(own), rows = l.map((x, i) => [x, i]).filter(([, i]) => i < 12 || i === at), box = el('div', { className: 'card' }, h, l.length ? el('ol', { className: 'rank' }, ...rows.map(([x, i]) => el('li', { className: i === at ? 'me' : '' }, el('i', { textContent: i + 1 }), el('b', { textContent: x.name }), el('strong', { textContent: x.score }), el('small', { textContent: `${t('acc')} ${x.acc}%　${t('spd')} ${t('clock', x.sec)}` })))) : el('p', { textContent: t('first') }));
    return box;
  }
  function lobby() {
    G = null; P.classList.remove('dark'); const c = el('div', { className: 'card' }), m = S().mode, l = host.board(); P.replaceChildren(bar(t(game)), el('div', { className: 'lobby' }, c, rank()));
    if (m !== 'solo') { const g = host.names(); return c.append(el('h2', { textContent: t(m === 'list' ? 'pickMe' : 'pick') }), g.length ? el('div', { className: 'teams' }, ...g.map(n => { const o = m === 'team' && l.find(x => x.name === n), b = el('button', { type: 'button', textContent: n, onclick: () => start(n) }); if (o) b.append(el('small', { textContent: t('best', o.score) })); return b; })) : el('p', { textContent: t(m === 'list' ? 'noL' : 'noG') })); }
    const i = el('input', { type: 'text', id: 'who', maxLength: 16, value: Lab.get(WHO) || '', placeholder: t('whoP'), autocomplete: 'off' }); i.setAttribute('aria-label', t('whoP'));
    c.append(el('h2', { textContent: t('who') }), el('form', { className: 'login', onsubmit: e => { e.preventDefault(); const n = i.value.trim(); if (!n) return i.focus(); Lab.put(WHO, n); start(n); } }, i, el('p', { textContent: t('whoT') }), el('button', { className: 'big', textContent: t('go') })));
  }

  // ── 出題：一頁幾題，最後剩一題就併進前一頁 ──
  function start(name) { const q = Lab.shuffle(words), z = SetGame.GAMES[game].page, pages = []; while (q.length) pages.push(q.splice(0, z > 1 && q.length === z + 1 ? z + 1 : z)); G = { name, pages, p: 0, miss: 0, t0: Date.now(), ok: new Set(), sel: null }; deal(); }
  function deal() { G.cur = G.pages[G.p]; G.right = Lab.shuffle(G.cur); G.sel = null; G.sp = { got: new Set(), bad: new Set(), left: 6, end: false }; board(); }
  const headT = () => G.name + '　' + t('left', words.length - G.ok.size) + (G.miss ? '　' + t('miss', G.miss) : '');
  const board = () => game === 'spell' ? spell() : game === 'space' ? space() : game === 'cloze' ? fill() : match();
  const right = (w, say, ms) => { G.ok.add(w); G.sel = null; Lab.ding(true); setTimeout(() => Lab.speak(say), 250); const g = G, all = G.ok.size === words.length; if (all) finish(); board(); if (all || G.cur.every(x => G.ok.has(x))) setTimeout(() => { if (G !== g || dead) return; if (all) result(); else { G.p++; deal(); } }, ms); };
  const wrong = b => { G.miss++; Lab.ding(false); Lab.shake(b); P.querySelector('.bar h2').textContent = headT(); };
  const pick = (b, sel) => { P.querySelectorAll('.sel').forEach(x => x.classList.remove('sel')); G.sel = sel; b.classList.add('sel'); };

  // ── 定義配對 ──
  function match() {
    const col = (side, arr) => el('div', { className: 'col ' + side }, ...arr.map(w => { const b = el('button', { type: 'button', textContent: side === 'l' ? w.en : clue(w), onclick: () => tap(side, w, b) }), i = G.cur.indexOf(w); b.dataset.i = i; if (G.ok.has(w)) { b.disabled = true; b.className = 'ok'; b.style.setProperty('--c', HUE[i % 8]); } return b; }));
    P.replaceChildren(bar(headT(), btn('soft', 'stop', lobby)), el('div', { id: 'match' }, col('l', G.cur), col('r', G.right), document.createElementNS('http://www.w3.org/2000/svg', 'svg'))); lines();
  }
  function tap(side, w, b) { if (!G.sel || G.sel.side === side) pick(b, { side, w }); else if (G.sel.w === w) right(w, w.en, 800); else wrong(b); }
  function lines() {
    const box = P.querySelector('#match'); if (!box || !G) return; const o = box.getBoundingClientRect(), at = (c, i) => box.querySelector(`.${c} [data-i="${i}"]`).getBoundingClientRect(); let h = '';
    G.cur.forEach((w, i) => { if (!G.ok.has(w)) return; const a = at('l', i), b = at('r', i), x1 = a.right - o.left, y1 = a.top + a.height / 2 - o.top, x2 = b.left - o.left, y2 = b.top + b.height / 2 - o.top, m = (x1 + x2) / 2; h += `<path d="M${x1} ${y1}C${m} ${y1} ${m} ${y2} ${x2} ${y2}" fill="none" stroke="${HUE[i % 8]}" stroke-width="7" stroke-linecap="round"/>`; }); box.querySelector('svg').innerHTML = h;
  }

  // ── 克漏字：先點單字再點空格，或反過來 ──
  function fill() {
    const low = x => x.trim().toLowerCase(), ans = w => SetGame.gap(w)[1], say = w => SetGame.gap(w).join(''), check = (gap, w, b) => low(ans(gap)) === low(ans(w)) ? right(gap, say(gap), 1800) : wrong(b), used = G.cur.filter(w => G.ok.has(w)).map(w => low(ans(w)));
    const bank = el('div', { id: 'bank' }, ...G.right.map(w => { const b = el('button', { type: 'button', textContent: ans(w), onclick: () => G.sel && G.sel.gap ? check(G.sel.gap, w, b) : pick(b, { word: w }) }), i = used.indexOf(low(ans(w))); if (i >= 0) { used.splice(i, 1); b.disabled = true; b.className = 'used'; } return b; }));
    P.replaceChildren(bar(headT(), btn('soft', 'stop', lobby)), bank, el('ol', { id: 'lines' }, ...G.cur.map((w, i) => { const [a, x, z] = SetGame.gap(w), ok = G.ok.has(w), b = el('button', { type: 'button', className: 'gap' + (ok ? ' done' : ''), textContent: ok ? x : '\u00a0', onclick: () => ok ? Lab.speak(say(w)) : G.sel && G.sel.word ? check(w, G.sel.word, b) : pick(b, { gap: w }) }); if (!ok) b.setAttribute('aria-label', '___'); return el('li', { className: ok ? 'ok' : '' }, el('b', { textContent: i + 1 + '.' }), el('span', {}, a, b, z)); })));
  }

  // ── 解碼拼字：看提示猜字母，猜錯破一顆氣球；破光了先看答案，排到最後再來一次 ──
  const flat = c => c.normalize('NFD').replace(/[^A-Za-z]/g, '').toUpperCase().slice(0, 1), need = w => new Set([...w.en].map(flat).filter(Boolean)), POP = ['#FF9A85', '#FFC93C', '#8FE0AE', '#A9C8FF', '#D9C2FF', '#FFB3D1'];
  function spell() {
    const w = G.cur[0], s = G.sp, done = G.ok.has(w), open = done || s.end, zh = s.end || done ? [w.d, w.zh].filter(Boolean).join('　') : clue(w);
    const bal = el('div', { className: 'bals', role: 'img' }); bal.setAttribute('aria-label', t('bal', s.left)); bal.innerHTML = POP.map((c, i) => `<svg viewBox="0 0 40 62" class="${i < s.left ? '' : i === s.left && s.pop ? 'pop' : 'gone'}"><path d="M20 44v17" stroke="#fff" stroke-width="2"/><path d="M15 47l5-5 5 5z" fill="${c}"/><ellipse cx="20" cy="23" rx="17" ry="21" fill="${c}"/><ellipse cx="14" cy="15" rx="4" ry="6" fill="#fff" opacity=".6"/></svg>`).join(''); s.pop = false;
    const parts = w.en.split(/\s+/), long = Math.max(...parts.map(x => x.length)), word = el('div', { className: 'word' }, ...parts.map(p => el('div', {}, ...[...p].map(c => { const k = flat(c); return el('span', { className: !k ? 'sign' : s.got.has(k) || done ? 'on' : s.end ? 'late' : '', textContent: !k || open || s.got.has(k) ? c : '\u00a0' }); })))); word.style.setProperty('--n', long);
    const keys = el('div', { className: 'keys' }, ...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(k => el('button', { type: 'button', textContent: k, disabled: open || s.got.has(k) || s.bad.has(k), className: s.got.has(k) ? 'ok' : s.bad.has(k) ? 'no' : '', onclick: () => guess(k) })));
    P.replaceChildren(bar(headT(), btn('soft', 'stop', lobby)), el('div', { className: 'card spell' }, el('p', { className: 'clue', textContent: zh }), word, s.end ? el('p', { role: 'status', textContent: t('lost') }) : el('span')), bal, keys, el('div', { className: 'row', style: 'justify-content:center' }, el('button', { type: 'button', className: 'soft hint', textContent: t('hint'), disabled: open || s.left < 2, onclick: () => { const r = Lab.shuffle([...need(w)].filter(k => !s.got.has(k))); lose(); hit(r[0]); } })));
  }
  function lose() { G.miss++; G.sp.left--; G.sp.pop = true; Lab.ding(false); }
  function hit(k) { const w = G.cur[0]; G.sp.got.add(k); if ([...need(w)].every(x => G.sp.got.has(x))) return right(w, w.en, 1700); Lab.ding(true); board(); }
  function guess(k) {
    const w = G.cur[0], s = G.sp; if (s.end || G.ok.has(w) || s.got.has(k) || s.bad.has(k)) return; if (need(w).has(k)) return hit(k);
    s.bad.add(k); lose(); if (s.left) return board(); s.end = true; G.pages.push([w]); board(); setTimeout(() => Lab.speak(w.en), 250); const g = G; setTimeout(() => { if (G === g && !dead) { G.p++; deal(); } }, 3200);
  }
  const type = e => { if (game === 'space') return G && !G.r && !e.ctrlKey && !e.metaKey && !e.altKey ? steer(e) : undefined; if (game !== 'spell' || !G || G.r || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA/.test(e.target.tagName)) return; const k = /^[a-z]$/i.test(e.key) ? e.key.toUpperCase() : (/^Key([A-Z])$/.exec(e.code) || [])[1]; if (k) { e.preventDefault(); guess(k); } };   // 開著注音也認得實體鍵盤
  addEventListener('keydown', type);

  // ── 太空任務（選航道）：太空船左右移動，飛進答案正確的光環。飛錯算錯一次，先看答案，隔兩題再出現；全部答對才結束 ──
  // 畫法和 space-mission.html 的「選航道」一樣；速度用秒計算，跟螢幕更新率無關
  const PLANET = [['#D5DCEC', '#B4BFD8'], ['#FF9A85', '#E27862'], ['#F2C79A', '#D99E68'], ['#FFD98A', '#E3B557'], ['#A8E6E0', '#7ECBC6'], ['#7FA6FF', '#5B82E0']], INK = '#1B2340';
  const STARS = Array.from({ length: 90 }, () => [Math.random(), Math.random(), .4 + Math.random() * 1.6]), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  function pen(cx) {
    const F = (f, ...q) => { cx.fillStyle = f; cx.beginPath(); q.forEach((a, i) => a.length === 2 ? cx[i ? 'lineTo' : 'moveTo'](...a) : a.length === 4 ? cx.quadraticCurveTo(...a) : cx.bezierCurveTo(...a)); cx.closePath(); cx.fill(); };
    const O = (f, x, y, a, b = a) => { cx.fillStyle = f; cx.beginPath(); cx.ellipse(x, y, a, b, 0, 0, 7); cx.fill(); }, R = (f, x, y, w, h, r) => { cx.fillStyle = f; cx.beginPath(); cx.roundRect(x, y, w, h, r); cx.fill(); };
    const at = (x, y, k, f, rot = 0) => { cx.save(); cx.translate(x, y); cx.scale(k, k); cx.rotate(rot); f(); cx.restore(); };
    return { O, R, at,
      planet(i, x, y, r) { const c = PLANET[i]; O(c[0], x, y, r); cx.save(); cx.beginPath(); cx.arc(x, y, r, 0, 7); cx.clip(); if (i < 2) [[-.35, -.4, .2], [.3, -.15, .13], [-.1, .25, .26], [-.6, .1, .1], [.5, .4, .17]].forEach(q => O(c[1], x + q[0] * r, y + q[1] * r, q[2] * r)); else [-.62, -.2, .22, .6].forEach((q, k) => { cx.fillStyle = c[1]; cx.fillRect(x - r, y + q * r, r * 2, r * (k % 2 ? .1 : .18)); }); cx.restore(); if (i === 3) { cx.strokeStyle = '#FFF0C4'; cx.lineWidth = r * .13; cx.beginPath(); cx.ellipse(x, y, r * 1.65, r * .42, -.25, -.35, Math.PI + .35); cx.stroke(); } },
      rocket(big) { const f = (1 + Math.sin(performance.now() / 45) * .16) * (big ? 1.5 : 1); F('#FF7A66', [-15, 44], [-20, 70 * f, 0, 96 * f], [20, 70 * f, 15, 44]); F('#FFC93C', [-8, 44], [-10, 60 * f, 0, 74 * f], [10, 60 * f, 8, 44]); F('#FF7A66', [-20, 8], [-52, 30, -50, 60], [-34, 50, -18, 44]); F('#FF7A66', [20, 8], [52, 30, 50, 60], [34, 50, 18, 44]); F('#fff', [0, -66], [-30, -34, -26, 14], [-24, 34, -16, 48], [16, 48], [24, 34, 26, 14], [30, -34, 0, -66]); F('#FF7A66', [0, -66], [-17, -48, -23, -26], [0, -18, 23, -26], [17, -48, 0, -66]); O(INK, 0, 2, 14); O('#7FC4FF', 0, 2, 10); O('#fff', -4, -2, 3); },
      text(str, w, size) { const z = n => { cx.font = `700 ${n}px Quicksand,"Noto Sans TC",sans-serif`; return n; }, W = x => cx.measureText(x).width; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillStyle = INK; z(size); let L = [str]; const a = str.split(/(?<=[ -])/); if (W(str) > w && a.length > 1) { let best = 1e9; for (let i = 1; i < a.length; i++) { const q = [a.slice(0, i).join('').trim(), a.slice(i).join('')], m = Math.max(...q.map(W)); if (m < best) { best = m; L = q; } } } const m = Math.max(...L.map(W)); if (m > w) size = z(Math.max(11, size * w / m)); if (L.length > 1 && m <= w) size = z(size * .8); L.forEach((x, i) => cx.fillText(x, 0, (i - (L.length - 1) / 2) * size * 1.05 + size * .04)); } };
  }
  function space() {
    const w = G.cur[0], s = G.sp, g = G, done = G.ok.has(w), over = done || s.end, stage = Math.floor((G.ok.size - (done ? 1 : 0)) / 5);
    if (!s.opts) { const low = x => x.en.toLowerCase(), rest = Lab.shuffle(words.filter(x => low(x) !== low(w))).filter((x, i, a) => a.findIndex(y => low(y) === low(x)) === i).slice(0, 2); s.opts = Lab.shuffle([w, ...rest]); s.col = Lab.shuffle(HUE); s.p = 0; s.T = (S().show === 3 ? 8 : 10 + Math.min(4, clue(w).split(/\s+/).length * .22)) / (1 + Math.min(stage, 5) * .15); }
    const n = s.opts.length; G.lane = clamp(G.lane ?? 1, 0, n - 1); G.fx ||= []; G.scroll ||= 0;
    const cv = el('canvas'), ask = el('div', { className: 'ask' + (done ? ' good' : s.end ? ' bad' : ''), role: 'status' }, ...(over ? [el('b', { textContent: (done ? '' : t('ans') + ' ') + w.en }), ' ', [w.zh, clue(w)].filter((x, i, a) => x && a.indexOf(x) === i).join('　')] : [clue(w)])), sky = el('div', { className: 'sky' }, cv, ask, ...(G.ok.size || G.miss || over ? [] : [el('p', { className: 'how', textContent: t('how') })]));
    P.classList.add('dark'); P.replaceChildren(bar(headT(), btn('soft', 'stop', lobby)), sky);
    const cx = cv.getContext('2d'), D = pen(cx); let W = 0, H = 0, u = 1, top = 0, last = performance.now();
    const size = () => { const d = Math.min(2, devicePixelRatio || 1); W = sky.clientWidth; H = sky.clientHeight; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0); u = clamp(Math.min(W / 1150, H / 640), .58, 1.7); top = ask.offsetTop + ask.offsetHeight; };
    const X = i => W * (i + .5) / n, floor = () => H - 74 * u, bw = () => Math.min(300 * u, W / n * .9), bh = () => 92 * u, ring = i => { const k = s.p, far = W < 600 ? .82 : .56, z = far + (1 - far) * k * k, y0 = top + 84 * u; return { x: W / 2 + (X(i) - W / 2) * z, y: y0 + (floor() - 40 * u - y0) * Math.pow(k, 1.7), z }; };
    const pickLane = x => clamp(Math.floor(x / W * n), 0, n - 1), px = e => e.clientX - sky.getBoundingClientRect().left; let down = false;
    sky.onpointerdown = e => { down = true; const l = pickLane(px(e)); if (l === G.lane && !over) s.boost = true; G.lane = l; }; sky.onpointermove = e => { if (down && !s.boost) G.lane = pickLane(px(e)); }; sky.onpointerup = sky.onpointercancel = sky.onpointerleave = () => { down = false; };
    function arrive() {
      const o = s.opts[G.lane], ok = o === w, r = ring(G.lane); for (let i = 0; i < (ok ? 26 : 10); i++) { const a = Math.random() * 7, v = (90 + Math.random() * 330) * u; G.fx.push({ x: r.x, y: r.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: (4 + Math.random() * 8) * u, c: ok ? HUE[i % 5] : '#8B95B5', l: .9 }); }
      if (ok) return right(w, w.en, 1300); s.end = true; s.quake = calm ? 0 : .4; G.miss++; Lab.ding(false); setTimeout(() => Lab.speak(w.en), 250); G.pages.splice(Math.min(G.pages.length, G.p + 3), 0, [w]); board(); setTimeout(() => { if (G === g && !dead) { G.p++; deal(); } }, 2800);
    }
    function draw(dt) {
      cx.clearRect(0, 0, W, H); cx.save(); if (s.quake > 0) { s.quake -= dt; cx.translate(Math.sin(s.quake * 60) * 22 * s.quake, 0); }
      D.planet(stage % 6, W * .87, H * .62, Math.min(W, H) * .24); cx.fillStyle = '#fff'; STARS.forEach(([x, y, z]) => { cx.globalAlpha = .35 + z * .3; cx.fillRect(x * W, ((y + G.scroll * z) % 1) * H, z * 1.7 * Math.max(1, u), z * 1.7 * Math.max(1, u) + (s.boost && !calm ? 26 * z * u : 0)); }); cx.globalAlpha = 1;
      const w0 = bw(), h = bh(); s.opts.forEach((o, i) => { cx.fillStyle = i === G.lane ? '#34559C' : '#26335E'; const a = X(i), v = top + 52 * u, x0 = W / 2 + (a - W / 2) * (W < 600 ? .78 : .5); cx.beginPath(); cx.moveTo(x0 - w0 * .22, v); cx.lineTo(x0 + w0 * .22, v); cx.lineTo(a + w0 * .5, H); cx.lineTo(a - w0 * .5, H); cx.fill(); });
      s.opts.forEach((o, i) => { if (over && o !== w) return; const r = ring(i); D.at(r.x, r.y, r.z, () => { cx.strokeStyle = s.col[i]; cx.lineWidth = 11 * u; cx.beginPath(); cx.ellipse(0, 0, w0 * .5, 88 * u, 0, 0, 7); cx.stroke(); cx.strokeStyle = '#ffffff66'; cx.lineWidth = 3 * u; cx.beginPath(); cx.ellipse(0, 0, w0 * .45, 77 * u, 0, 0, 7); cx.stroke(); D.R(over ? '#8FE0AE' : s.col[i], -w0 * .46, -h / 2, w0 * .92, h, h * .3); D.text(o.en, w0 * .85, h * .56); }); });
      G.fx.forEach(q => { cx.globalAlpha = Math.min(1, q.l * 2); D.O(q.c, q.x, q.y, q.r); }); cx.globalAlpha = 1; D.at(G.sx * W, floor(), u * .95, () => D.rocket(s.boost), calm ? 0 : (G.tilt || 0) * 1.6); cx.restore();
    }
    size(); G.sx ??= X(G.lane) / W;
    requestAnimationFrame(function tick(now) {
      if (G !== g || G.sp !== s || dead || !cv.isConnected) return; const dt = clamp((now - last) / 1000, 0, .05); last = now; if (sky.clientWidth !== W || sky.clientHeight !== H) size();
      const v = 1700 * u * dt, dx = clamp(X(G.lane) - G.sx * W, -v, v); G.sx += dx / W; G.tilt = (G.tilt || 0) * .8 + clamp(dx / (v || 1), -1, 1) * .06; G.scroll += dt * (.05 + stage * .03 + (s.boost && !over ? 1 : 0)); G.fx = G.fx.filter(q => (q.l -= dt) > 0); G.fx.forEach(q => { q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 260 * u * dt; });
      draw(dt); if (!over && (s.p += s.boost ? dt * 2.2 : dt / s.T) >= 1) { s.p = 1; return arrive(); } requestAnimationFrame(tick);
    });
  }
  function steer(e) {                                 // 左右鍵移動、上鍵或空白鍵加速
    const s = G.sp, k = e.key, L = k === 'ArrowLeft' || e.code === 'KeyA', R = k === 'ArrowRight' || e.code === 'KeyD', up = k === 'ArrowUp' || k === ' ' || e.code === 'KeyW'; if (!s.opts || !L && !R && !up || k === ' ' && e.target.closest('button')) return; e.preventDefault(); if (e.repeat) return;
    if (up) { if (!s.end && !G.ok.has(G.cur[0])) s.boost = true; } else G.lane = clamp(G.lane + (L ? -1 : 1), 0, s.opts.length - 1);
  }

  // ── 結算 ──
  function finish() { G.sec = Math.max(1, Math.round((Date.now() - G.t0) / 1000)); G.n = game === 'spell' ? words.reduce((n, w) => n + need(w).size, 0) : words.length; G.r = SetGame.score(G.n, G.miss, G.sec, game); const o = S().mode === 'solo' ? null : host.board().find(x => x.name === G.name); G.old = o && o.score >= G.r.score ? o.score : null; G.rid = Date.now().toString(36) + Math.random().toString(36).slice(2, 8); send(G); }
  async function send(g) {
    g.st = 'send'; if (G === g && P.querySelector('.pts')) result();
    try { await host.submit({ name: g.name, ok: g.n, miss: g.miss, sec: g.sec, rid: g.rid, game }); g.st = 'sent'; } catch (e) { g.st = 'fail'; g.why = e && e.show || ''; g.stop = !!(e && e.code) && !/BUSY|ERR/.test(e.code); }
    if (G === g && !dead && P.querySelector('.pts')) result();
  }
  function result() {
    P.classList.remove('dark');
    const r = G.r, n = G.name, g = G, row = (a, b, c) => el('div', {}, el('span', { textContent: `${a}　${b}` }), el('b', { textContent: t('plus', c) })), note = [];
    if (G.st === 'fail') note.push(el('div', { className: 'warn', role: 'alert' }, G.why || t('fail'), ' ', ...(G.stop ? [] : [btn('soft', 'again', () => send(g))]))); else if (host.reload) note.push(el('p', { role: 'status', textContent: t(G.st) })); if (G.old !== null) note.push(el('p', { textContent: t('kept', G.old) }));
    P.replaceChildren(bar(t(game)), el('div', { className: 'lobby' }, el('div', { className: 'card' }, el('h2', { textContent: n }), el('div', { className: 'pts' }, String(r.score), el('small', { textContent: t('pt') })), el('div', { className: 'sum' }, row(t('acc'), r.acc + '%', r.a), row(t('spd'), t('clock', G.sec), r.b)), ...note, el('div', { className: 'row' }, btn('big', 'retry', () => start(n)), btn('soft', S().mode === 'team' ? 'nextT' : 'nextP', lobby))), rank(n)));
  }
  const size = () => { clearTimeout(rz); rz = setTimeout(lines, 200); }; addEventListener('resize', size); lobby();
  return { redraw() { G ? G.r && P.querySelector('.pts') ? result() : board() : lobby(); }, end() { dead = true; P.classList.remove('dark'); G = null; removeEventListener('resize', size); removeEventListener('keydown', type); if (document.fullscreenElement) document.exitFullscreen(); 'speechSynthesis' in window && speechSynthesis.cancel(); P.textContent = ''; } };
};
// 句子切成 前／答案／後；沒有框 [ ] 就找單字本身
SetGame.gap = w => { const s = String(w.s || '').replace(/[’‘]/g, "'").trim(), m = s.match(/^(.*?)\[([^\]]+)\](.*)$/s); if (m) return m.slice(1, 4); if (!w.en) return null; const e = w.en.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), n = s.match(new RegExp('^(.*?)(?<![A-Za-z])(' + e + '(?:s|es|d|ed|ing)?)(?![A-Za-z])(.*)$', 'is')); return n ? n.slice(1, 4) : null; };
const OwnKey = s => String(s || '').normalize('NFD').replace(/[^A-Za-z]/g, '').length;
// use 能用的題目（不認得的題型直接跳過）；page 一頁幾題；平均一題 full 秒內速度滿分、zero 秒以上 0 分（後台 QS_GAMES 也有一份）
SetGame.GAMES = { match: { use: w => w.en && (w.d || w.zh), page: 6, full: 3, zero: 20 }, cloze: { use: w => !!SetGame.gap(w), page: 5, full: 6, zero: 40 },
  space: { use: w => w.en && (w.d || w.zh), page: 1, full: 5, zero: 25 },
  spell: { use: w => OwnKey(w.en) > 1 && (w.d || w.zh), page: 1, full: 1.5, zero: 8 } };   // 解碼拼字用字母數算：平均一個字母幾秒
SetGame.use = (s, game = 'match') => s.items.filter(w => w.t === 'word' && SetGame.GAMES[game].use(w));
// 正確率 700、速度 300。後台 題組後台.gs 的 QS_score_ 有同一條，要一起改
SetGame.score = (ok, miss, sec, game = 'match') => { const g = SetGame.GAMES[game], acc = ok / (ok + miss), sp = Math.min(1, Math.max(0, (g.zero - sec / ok) / (g.zero - g.full))), a = Math.round(700 * acc), b = Math.round(300 * sp * acc); return { acc: Math.round(acc * 100), a, b, score: a + b }; };

// 題組後台（老師要帶專屬碼，學生不用）
const SetAPI = {
  URL: 'https://script.google.com/macros/s/AKfycbx2fUycu46WAk1e0shm3zFSE5Igesg-5XedOus4nQe-Xs-HRAA2nYpgWQKYnDupUATtTA/exec',   // 後台程式：題組後台.gs
  async call(action, params = {}, token = '') {
    if (!this.URL) throw Object.assign(new Error('NOURL'), { show: Lab.lang === 'en' ? 'Sharing isn’t set up yet.' : '分享功能還沒設定好。' });
    const r = await fetch(this.URL, { method: 'POST', redirect: 'follow', body: JSON.stringify({ action, token, params }) }), d = await r.json();
    if (!d.ok) { const en = { AUTH: 'Your access isn’t valid. Please open your personal link again.', NOTFOUND: 'This set can’t be found. Please check the link.', CLOSED: 'Your teacher has closed this set.', NAME: 'That name isn’t on the list. Please reload.', NAMES: 'Add group names or a class list first.', FEW: 'You need at least two words to share.', BUSY: 'Too many players at once. Please try again.', BAD: 'This score couldn’t be saved.', BIG: 'This set is too long. Please split it in two.' }; throw Object.assign(new Error(d.code), { code: d.code, show: Lab.lang === 'en' ? en[d.code] || 'Something went wrong. Please try again.' : d.error }); }
    return d.data;
  },
  device() { let d = Lab.get('jlab_set_device'); if (!d) { d = Date.now().toString(36) + Math.random().toString(36).slice(2, 10); Lab.put('jlab_set_device', d); } return d; }
};
