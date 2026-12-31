// Jeffrey's Lab 共用：我的題組的遊戲（登入 → 玩 → 計分 → 排行榜）
// 老師頁 sets.html 和學生頁 play.html 都用這支；先載入 lab-sheet.js
// SetGame(放在哪個元素, host)
//   host.set     { mode: team｜solo｜list, show: 1｜2｜3, items }
//   host.names() 組名或名單
//   host.board() 目前排行榜 [{ name, score, acc, sec, me }]
//   host.submit({ name, ok, miss, sec, rid, game }) 送出成績，回傳新的排行榜（可以是 Promise；失敗就丟錯誤）
//   host.reload  選填，重新抓排行榜
const SetGame = (P, host) => {
  const { el } = Lab, HUE = ['#FFC93C', '#FF9A85', '#8FE0AE', '#A9C8FF', '#D9C2FF', '#FFD9A0', '#B8F0E4', '#FFB3D1'], WHO = 'jlab_set_name';
  const X = {
    zh: { match: '定義配對', fs: '全螢幕', who: '輸入名字，再開始', whoP: '英文名或暱稱', whoT: '排行榜會讓大家看到，請不要打全名。', go: '開始', pick: '選你們的組別', pickMe: '點自己的名字', best: n => `最高 ${n} 分`, noG: '還沒有組名，請老師先到「玩法設定」填寫。', noL: '還沒有名單，請老師先到「玩法設定」填寫。', rank: '排行榜', re: '更新', first: '第一個上榜的就是你！', pt: '分', acc: '正確率', spd: '時間', plus: n => `＋${n} 分`, clock: s => s < 60 ? `${s} 秒` : `${Math.floor(s / 60)} 分 ${s % 60} 秒`, retry: '再玩一次', nextT: '換下一組', nextP: '換人玩', stop: '結束這局', kept: n => `這次沒有超過最高分 ${n}，排行榜保留原來的成績。`, left: n => `還有 ${n} 題`, miss: n => `錯 ${n} 次`, send: '成績送出中…', sent: '成績已經送出。', fail: '成績還沒送出去，請檢查網路。', again: '再送一次' },
    en: { match: 'Matching', fs: 'Full screen', who: 'Type your name to start', whoP: 'English name or nickname', whoT: 'Everyone can see the leaderboard, so don’t use your full name.', go: 'Start', pick: 'Choose your group', pickMe: 'Tap your name', best: n => `Best: ${n}`, noG: 'No groups yet. Your teacher can add them in Game settings.', noL: 'No class list yet. Your teacher can add it in Game settings.', rank: 'Leaderboard', re: 'Refresh', first: 'Be the first on the board!', pt: 'points', acc: 'Accuracy', spd: 'Time', plus: n => `+${n}`, clock: s => s < 60 ? `${s} sec` : `${Math.floor(s / 60)} min ${s % 60} sec`, retry: 'Play again', nextT: 'Next group', nextP: 'New player', stop: 'End this game', kept: n => `Your best is still ${n}, so the board stays the same.`, left: n => `${n} to go`, miss: n => n === 1 ? '1 mistake' : `${n} mistakes`, send: 'Sending your score…', sent: 'Your score was sent.', fail: 'Your score wasn’t sent. Please check your connection.', again: 'Send again' }
  };
  const t = (k, ...a) => { const v = X[Lab.lang][k]; return typeof v === 'function' ? v(...a) : v; }, S = () => host.set;
  let G = null, dead = false, rz;
  const words = SetGame.use(S()), clue = w => S().show === 3 ? w.zh || w.d : S().show === 2 ? [w.d, w.zh].filter(Boolean).join('　') : w.d || w.zh;
  const btn = (c, k, f) => el('button', { type: 'button', className: c, textContent: t(k), onclick: f }), bar = (h, ...b) => el('div', { className: 'bar' }, el('h2', { textContent: h }), ...b, btn('soft', 'fs', () => Lab.full(P)));

  function rank(me) {
    const l = host.board(), own = x => !!me && (S().mode === 'solo' ? x.me !== false && (x.name === me || x.name.replace(/ \d+$/, '') === me) : x.name === me), h = el('div', { className: 'row' }, el('h2', { textContent: t('rank') }), el('span', { className: 'sp' }));
    if (host.reload) h.append(el('button', { type: 'button', className: 'soft', textContent: t('re'), onclick: async e => { e.target.disabled = true; try { await host.reload(); } catch (x) {} if (!dead && box.isConnected) box.replaceWith(rank(me)); } }));
    const at = l.findIndex(own), rows = l.map((x, i) => [x, i]).filter(([, i]) => i < 12 || i === at), box = el('div', { className: 'card' }, h, l.length ? el('ol', { className: 'rank' }, ...rows.map(([x, i]) => el('li', { className: i === at ? 'me' : '' }, el('i', { textContent: i + 1 }), el('b', { textContent: x.name }), el('strong', { textContent: x.score }), el('small', { textContent: `${t('acc')} ${x.acc}%　${t('spd')} ${t('clock', x.sec)}` })))) : el('p', { textContent: t('first') }));
    return box;
  }
  function lobby() {
    G = null; const c = el('div', { className: 'card' }), m = S().mode, l = host.board(); P.replaceChildren(bar(t('match')), el('div', { className: 'lobby' }, c, rank()));
    if (m !== 'solo') { const g = host.names(); return c.append(el('h2', { textContent: t(m === 'list' ? 'pickMe' : 'pick') }), g.length ? el('div', { className: 'teams' }, ...g.map(n => { const o = m === 'team' && l.find(x => x.name === n), b = el('button', { type: 'button', textContent: n, onclick: () => start(n) }); if (o) b.append(el('small', { textContent: t('best', o.score) })); return b; })) : el('p', { textContent: t(m === 'list' ? 'noL' : 'noG') })); }
    const i = el('input', { type: 'text', id: 'who', maxLength: 16, value: Lab.get(WHO) || '', placeholder: t('whoP'), autocomplete: 'off' }); i.setAttribute('aria-label', t('whoP'));
    c.append(el('h2', { textContent: t('who') }), el('form', { className: 'login', onsubmit: e => { e.preventDefault(); const n = i.value.trim(); if (!n) return i.focus(); Lab.put(WHO, n); start(n); } }, i, el('p', { textContent: t('whoT') }), el('button', { className: 'big', textContent: t('go') })));
  }

  // ── 定義配對 ──
  function start(name) { const q = Lab.shuffle(words), pages = []; while (q.length) pages.push(q.splice(0, q.length === 7 ? 7 : 6)); G = { name, pages, p: 0, miss: 0, t0: Date.now(), ok: new Set(), sel: null }; deal(); }
  function deal() { G.cur = G.pages[G.p]; G.right = Lab.shuffle(G.cur); G.sel = null; board(); }
  const headT = () => G.name + '　' + t('left', words.length - G.ok.size) + (G.miss ? '　' + t('miss', G.miss) : '');
  function board() {
    const col = (side, arr) => el('div', { className: 'col ' + side }, ...arr.map(w => { const b = el('button', { type: 'button', textContent: side === 'l' ? w.en : clue(w), onclick: () => tap(side, w, b) }), i = G.cur.indexOf(w); b.dataset.i = i; if (G.ok.has(w)) { b.disabled = true; b.className = 'ok'; b.style.setProperty('--c', HUE[i % 8]); } return b; }));
    P.replaceChildren(bar(headT(), btn('soft', 'stop', lobby)), el('div', { id: 'match' }, col('l', G.cur), col('r', G.right), document.createElementNS('http://www.w3.org/2000/svg', 'svg'))); lines();
  }
  function tap(side, w, b) {
    if (!G.sel || G.sel.side === side) { P.querySelectorAll('#match .sel').forEach(x => x.classList.remove('sel')); G.sel = { side, w }; b.classList.add('sel'); return; }
    if (G.sel.w !== w) { G.miss++; Lab.ding(false); Lab.shake(b); P.querySelector('.bar h2').textContent = headT(); return; }
    G.ok.add(w); G.sel = null; Lab.ding(true); setTimeout(() => Lab.speak(w.en), 250); const g = G, all = G.ok.size === words.length; if (all) finish(); board();
    if (all || G.cur.every(x => G.ok.has(x))) setTimeout(() => { if (G !== g || dead) return; if (all) result(); else { G.p++; deal(); } }, 800);
  }
  function lines() {
    const box = P.querySelector('#match'); if (!box || !G) return; const o = box.getBoundingClientRect(), at = (c, i) => box.querySelector(`.${c} [data-i="${i}"]`).getBoundingClientRect(); let h = '';
    G.cur.forEach((w, i) => { if (!G.ok.has(w)) return; const a = at('l', i), b = at('r', i), x1 = a.right - o.left, y1 = a.top + a.height / 2 - o.top, x2 = b.left - o.left, y2 = b.top + b.height / 2 - o.top, m = (x1 + x2) / 2; h += `<path d="M${x1} ${y1}C${m} ${y1} ${m} ${y2} ${x2} ${y2}" fill="none" stroke="${HUE[i % 8]}" stroke-width="7" stroke-linecap="round"/>`; }); box.querySelector('svg').innerHTML = h;
  }

  // ── 結算 ──
  function finish() { G.sec = Math.max(1, Math.round((Date.now() - G.t0) / 1000)); G.r = SetGame.score(words.length, G.miss, G.sec); const o = S().mode === 'solo' ? null : host.board().find(x => x.name === G.name); G.old = o && o.score >= G.r.score ? o.score : null; G.rid = Date.now().toString(36) + Math.random().toString(36).slice(2, 8); send(G); }
  async function send(g) {
    g.st = 'send'; if (G === g && P.querySelector('.pts')) result();
    try { await host.submit({ name: g.name, ok: words.length, miss: g.miss, sec: g.sec, rid: g.rid, game: 'match' }); g.st = 'sent'; } catch (e) { g.st = 'fail'; g.why = e && e.show || ''; g.stop = !!(e && e.code) && !/BUSY|ERR/.test(e.code); }
    if (G === g && !dead && P.querySelector('.pts')) result();
  }
  function result() {
    const r = G.r, n = G.name, g = G, row = (a, b, c) => el('div', {}, el('span', { textContent: `${a}　${b}` }), el('b', { textContent: t('plus', c) })), note = [];
    if (G.st === 'fail') note.push(el('div', { className: 'warn', role: 'alert' }, G.why || t('fail'), ' ', ...(G.stop ? [] : [btn('soft', 'again', () => send(g))]))); else if (host.reload) note.push(el('p', { role: 'status', textContent: t(G.st) })); if (G.old !== null) note.push(el('p', { textContent: t('kept', G.old) }));
    P.replaceChildren(bar(t('match')), el('div', { className: 'lobby' }, el('div', { className: 'card' }, el('h2', { textContent: n }), el('div', { className: 'pts' }, String(r.score), el('small', { textContent: t('pt') })), el('div', { className: 'sum' }, row(t('acc'), r.acc + '%', r.a), row(t('spd'), t('clock', G.sec), r.b)), ...note, el('div', { className: 'row' }, btn('big', 'retry', () => start(n)), btn('soft', S().mode === 'team' ? 'nextT' : 'nextP', lobby))), rank(n)));
  }
  const size = () => { clearTimeout(rz); rz = setTimeout(lines, 200); }; addEventListener('resize', size); lobby();
  return { redraw() { G ? G.r && P.querySelector('.pts') ? result() : board() : lobby(); }, end() { dead = true; G = null; removeEventListener('resize', size); if (document.fullscreenElement) document.exitFullscreen(); 'speechSynthesis' in window && speechSynthesis.cancel(); P.textContent = ''; } };
};
SetGame.use = s => s.items.filter(w => w.t === 'word' && w.en && (w.d || w.zh));   // 定義配對能用的題目；不認得的題型直接跳過
// 正確率 700、速度 300：平均一題 3 秒內拿滿，20 秒以上 0 分。後台 題組後台.gs 的 QS_score_ 有同一條，要一起改
SetGame.score = (ok, miss, sec) => { const acc = ok / (ok + miss), sp = Math.min(1, Math.max(0, (20 - sec / ok) / 17)), a = Math.round(700 * acc), b = Math.round(300 * sp * acc); return { acc: Math.round(acc * 100), a, b, score: a + b }; };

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
