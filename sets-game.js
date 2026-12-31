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
    zh: { match: '定義配對', cloze: '克漏字', spell: '解碼拼字', space: '太空任務', st: ['月球', '火星', '木星', '土星', '天王星', '海王星'], how: '點寫著答案的飛碟，發射！', ans: '答案是', hint: '提示一個字母（破 1 顆氣球）', lost: '氣球破光了，記住這個字，等一下會再來一次。', bal: n => `還有 ${n} 顆氣球`, fs: '全螢幕', who: '輸入名字，再開始', whoP: '英文名或暱稱', whoT: '排行榜會讓大家看到，請不要打全名。', go: '開始', pick: '選你們的組別', pickMe: '點自己的名字', best: n => `最高 ${n} 分`, noG: '還沒有組名，請老師先到「玩法設定」填寫。', noL: '還沒有名單，請老師先到「玩法設定」填寫。', rank: '排行榜', re: '更新', first: '第一個上榜的就是你！', pt: '分', acc: '正確率', spd: '時間', plus: n => `＋${n} 分`, clock: s => s < 60 ? `${s} 秒` : `${Math.floor(s / 60)} 分 ${s % 60} 秒`, retry: '再玩一次', nextT: '換下一組', nextP: '換人玩', stop: '結束這局', kept: n => `這次沒有超過最高分 ${n}，排行榜保留原來的成績。`, left: n => `還有 ${n} 題`, miss: n => `錯 ${n} 次`, send: '成績送出中…', sent: '成績已經送出。', fail: '成績還沒送出去，請檢查網路。', again: '再送一次' },
    en: { match: 'Matching', cloze: 'Fill in', spell: 'Decoder', space: 'Space Mission', st: ['Moon', 'Mars', 'Jupiter', 'Saturn', 'Uranus', 'Neptune'], how: 'Tap the saucer with the answer to fire!', ans: 'Answer:', hint: 'Show a letter (pops 1 balloon)', lost: 'No balloons left. Remember this word, because it will come back.', bal: n => n === 1 ? '1 balloon left' : `${n} balloons left`, fs: 'Full screen', who: 'Type your name to start', whoP: 'English name or nickname', whoT: 'Everyone can see the leaderboard, so don’t use your full name.', go: 'Start', pick: 'Choose your group', pickMe: 'Tap your name', best: n => `Best: ${n}`, noG: 'No groups yet. Your teacher can add them in Game settings.', noL: 'No class list yet. Your teacher can add it in Game settings.', rank: 'Leaderboard', re: 'Refresh', first: 'Be the first on the board!', pt: 'points', acc: 'Accuracy', spd: 'Time', plus: n => `+${n}`, clock: s => s < 60 ? `${s} sec` : `${Math.floor(s / 60)} min ${s % 60} sec`, retry: 'Play again', nextT: 'Next group', nextP: 'New player', stop: 'End this game', kept: n => `Your best is still ${n}, so the board stays the same.`, left: n => `${n} to go`, miss: n => n === 1 ? '1 mistake' : `${n} mistakes`, send: 'Sending your score…', sent: 'Your score was sent.', fail: 'Your score wasn’t sent. Please check your connection.', again: 'Send again' }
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
    G = null; const c = el('div', { className: 'card' }), m = S().mode, l = host.board(); P.replaceChildren(bar(t(game)), el('div', { className: 'lobby' }, c, rank()));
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
  const type = e => { if (game === 'space' && G && !G.r && /^[1-4]$/.test(e.key)) return P.querySelectorAll('.ufo')[e.key - 1]?.click(); if (game !== 'spell' || !G || G.r || e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA/.test(e.target.tagName)) return; const k = /^[a-z]$/i.test(e.key) ? e.key.toUpperCase() : (/^Key([A-Z])$/.exec(e.code) || [])[1]; if (k) { e.preventDefault(); guess(k); } };   // 開著注音也認得實體鍵盤
  addEventListener('keydown', type);

  // ── 太空任務：點寫著答案的飛碟發射。打錯或飛碟降落都算錯一次，先看答案，隔兩題再出現；全部打中才結束 ──
  const PLANET = [['#D5DCEC', '#B4BFD8'], ['#FF9A85', '#E27862'], ['#F2C79A', '#D99E68'], ['#FFD98A', '#E3B557'], ['#A8E6E0', '#7ECBC6'], ['#7FA6FF', '#5B82E0']];
  const ROCKET = '<svg viewBox="-55 -70 110 170" aria-hidden="true"><path class="fire" d="M-15 44Q-20 70 0 94Q20 70 15 44z" fill="#FFC93C"/><path d="M-20 8C-52 30-50 60-50 60Q-34 50-18 44zM20 8C52 30 50 60 50 60Q34 50 18 44z" fill="#FF7A66"/><path d="M0-66C-30-34-26 14-26 14Q-24 34-16 48H16Q24 34 26 14C30-34 0-66 0-66z" fill="#fff"/><path d="M0-66Q-17-48-23-26Q0-18 23-26Q17-48 0-66z" fill="#FF7A66"/><circle cy="2" r="14" fill="#1B2340"/><circle cy="2" r="10" fill="#7FC4FF"/></svg>';
  function space() {
    const w = G.cur[0], s = G.sp, g = G, done = G.ok.has(w), stage = Math.floor((G.ok.size - (done ? 1 : 0)) / 5), pl = PLANET[stage % 6];
    if (!s.opts) { const low = x => x.en.toLowerCase(), n = innerWidth < 700 ? 2 : 3, rest = Lab.shuffle(words.filter(x => low(x) !== low(w))).filter((x, i, a) => a.findIndex(y => low(y) === low(x)) === i).slice(0, n); s.opts = Lab.shuffle([w, ...rest]); s.col = Lab.shuffle(HUE); s.p = 0; s.T = (S().show === 3 ? 8 : 11) / (1 + Math.min(stage, 5) * .12); s.ph = Math.random() * 6; }
    const over = done || s.end, n = s.opts.length, sky = el('div', { className: 'sky' }), ask = el('div', { className: 'ask' + (done ? ' good' : s.end ? ' bad' : ''), role: 'status' }, ...(over ? [el('b', { textContent: (done ? '' : t('ans') + ' ') + w.en }), ' ', [w.zh, clue(w)].filter((x, i, a) => x && a.indexOf(x) === i).join('　')] : [clue(w)]));
    const pla = el('div', { className: 'pla' }); pla.innerHTML = `<svg viewBox="-60 -40 120 80" aria-hidden="true"><circle r="34" fill="${pl[0]}"/>${stage % 6 < 2 ? `<g fill="${pl[1]}"><circle cx="-12" cy="-14" r="7"/><circle cx="11" cy="-5" r="4.5"/><circle cx="-3" cy="10" r="9"/><circle cx="18" cy="14" r="6"/></g>` : `<g stroke="${pl[1]}" stroke-width="5"><path d="M-26-19h52M-33-3h66M-31 11h62"/></g>`}${stage % 6 === 3 ? '<ellipse rx="56" ry="13" transform="rotate(-14)" fill="none" stroke="#FFF0C4" stroke-width="4.5"/>' : ''}</svg>`; pla.append(el('span', { textContent: t('st')[stage % 6] }));
    const ship = el('div', { className: 'ship', style: `left:${s.x ?? 50}%` }), ray = el('i', { className: 'ray', hidden: true }); ship.innerHTML = ROCKET;
    const ufos = s.opts.map((o, i) => { const b = el('button', { type: 'button', className: 'ufo' + (over && o === w ? ' hit' : over ? ' off' : ''), disabled: over, onclick: () => shoot(o, i) }, el('span', { textContent: o.en })); b.style.cssText = `--c:${s.col[i]};--n:${Math.max(5, ...o.en.split(/[\s-]+/).map(x => x.length))};width:${94 / n}%`; if (over && o === s.hit) { b.classList.add('boom'); for (let k = 0; k < 12; k++) { const p = el('i', { className: 'bit' }); p.style.cssText = `--a:${k * 30}deg;--d:${50 + Math.random() * 60}px;background:${done ? HUE[k % 8] : '#8B95B5'}`; b.append(p); } } return b; });
    sky.append(pla, ask, ...ufos, ray, ship, ...(G.ok.size || G.miss || over ? [] : [el('p', { className: 'how', textContent: t('how') })])); P.replaceChildren(bar(headT(), btn('soft', 'stop', lobby)), sky);
    let H = 0, top = 0, last = performance.now(); const measure = () => { H = sky.clientHeight; top = ask.offsetTop + ask.offsetHeight + 12; };
    const put = now => { const sw = Math.sin(now / 900 + s.ph); ufos.forEach((b, i) => { const room = H - 118 - top - b.offsetHeight - 26; b.style.left = `calc(${3 + 94 / n * (i + .5)}% + ${n < 4 ? 0 : sw * 8}px)`; b.style.top = top + (i % 2) * 22 + Math.max(20, room) * s.p + sw * 3 + 'px'; }); };
    measure(); put(last); s.raf = requestAnimationFrame(function tick(now) { if (G !== g || G.sp !== s || dead || !sky.isConnected) return; const dt = Math.min(.05, (now - last) / 1000); last = now; if (sky.clientHeight !== H) measure(); if (!over && !s.busy && (s.p += dt / s.T) >= 1) { s.p = 1; return miss(null); } put(now); requestAnimationFrame(tick); });
    function shoot(o, i) {
      if (s.busy || over) return; s.busy = true; const b = ufos[i], x = b.offsetLeft; s.x = x / sky.clientWidth * 100; ship.style.left = s.x + '%';
      setTimeout(() => { if (G !== g || dead) return; const y = b.offsetTop + b.offsetHeight / 2; ray.hidden = false; ray.style.cssText = `left:${x}px;top:${y}px;height:${Math.max(0, H - 110 - y)}px`; setTimeout(() => { if (G !== g || dead) return; s.hit = o; o === w || o.en.toLowerCase() === w.en.toLowerCase() ? right(w, w.en, 1300) : miss(o); }, 130); }, 170);
    }
    function miss() { s.end = true; G.miss++; Lab.ding(false); setTimeout(() => Lab.speak(w.en), 250); G.pages.splice(Math.min(G.pages.length, G.p + 3), 0, [w]); board(); setTimeout(() => { if (G === g && !dead) { G.p++; deal(); } }, 2800); }
  }

  // ── 結算 ──
  function finish() { G.sec = Math.max(1, Math.round((Date.now() - G.t0) / 1000)); G.n = game === 'spell' ? words.reduce((n, w) => n + need(w).size, 0) : words.length; G.r = SetGame.score(G.n, G.miss, G.sec, game); const o = S().mode === 'solo' ? null : host.board().find(x => x.name === G.name); G.old = o && o.score >= G.r.score ? o.score : null; G.rid = Date.now().toString(36) + Math.random().toString(36).slice(2, 8); send(G); }
  async function send(g) {
    g.st = 'send'; if (G === g && P.querySelector('.pts')) result();
    try { await host.submit({ name: g.name, ok: g.n, miss: g.miss, sec: g.sec, rid: g.rid, game }); g.st = 'sent'; } catch (e) { g.st = 'fail'; g.why = e && e.show || ''; g.stop = !!(e && e.code) && !/BUSY|ERR/.test(e.code); }
    if (G === g && !dead && P.querySelector('.pts')) result();
  }
  function result() {
    const r = G.r, n = G.name, g = G, row = (a, b, c) => el('div', {}, el('span', { textContent: `${a}　${b}` }), el('b', { textContent: t('plus', c) })), note = [];
    if (G.st === 'fail') note.push(el('div', { className: 'warn', role: 'alert' }, G.why || t('fail'), ' ', ...(G.stop ? [] : [btn('soft', 'again', () => send(g))]))); else if (host.reload) note.push(el('p', { role: 'status', textContent: t(G.st) })); if (G.old !== null) note.push(el('p', { textContent: t('kept', G.old) }));
    P.replaceChildren(bar(t(game)), el('div', { className: 'lobby' }, el('div', { className: 'card' }, el('h2', { textContent: n }), el('div', { className: 'pts' }, String(r.score), el('small', { textContent: t('pt') })), el('div', { className: 'sum' }, row(t('acc'), r.acc + '%', r.a), row(t('spd'), t('clock', G.sec), r.b)), ...note, el('div', { className: 'row' }, btn('big', 'retry', () => start(n)), btn('soft', S().mode === 'team' ? 'nextT' : 'nextP', lobby))), rank(n)));
  }
  const size = () => { clearTimeout(rz); rz = setTimeout(lines, 200); }; addEventListener('resize', size); lobby();
  return { redraw() { G ? G.r && P.querySelector('.pts') ? result() : board() : lobby(); }, end() { dead = true; G = null; removeEventListener('resize', size); removeEventListener('keydown', type); if (document.fullscreenElement) document.exitFullscreen(); 'speechSynthesis' in window && speechSynthesis.cancel(); P.textContent = ''; } };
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
