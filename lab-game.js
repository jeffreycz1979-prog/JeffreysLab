// Jeffrey's Lab 共用：問答遊戲（太空任務、文法鬥士、解碼拼字）；先載入 lab-sheet.js
// 題庫解析、題庫輸入框、出題順序、音效、結束畫面都在這裡。太空任務和文法鬥士共用同一份題庫
const LG = (() => {
  const { $, el, get, put, shuffle } = Lab, BKEY = 'jlab_bank_v1', SND = 'jlab_game_snd';
  const X = {
    zh: { bank: '題目', n: n => `${n} 題`, tip: '一行一題：句子（空格打 ___），正確答案，其他選項。也可以只貼單字，例如 apple 蘋果，會變成看中文選英文。', bad: a => `第 ${a.join('、')} 行看不懂，先跳過。`, few: '只貼單字的話，至少要兩個。', ask: '想練什麼？', askP: '例如：過去式、介系詞 in on at', lev: '難度', ai: '請 AI 出 10 題', busy: '出題中…', undo: '還原上一份', err: 'AI 沒有回應，請稍後再試。', okAI: n => `出好 ${n} 題，上課前先看一遍。`, gram: '帶入「文法改錯」的題目', rec: '最近用過', listen: '聽一聽，選對的字', hear: '再聽一次', snd1: '聲音：開', snd0: '聲音：關', full: '全螢幕', exit: '離開全螢幕', back: '回設定', miss: '要再練的題目（點一下聽發音）', none: '一題都沒錯，太厲害了！', again: '再玩一次', only: '只練這些題', team: i => `第 ${i} 隊`, ready: i => `換第 ${i} 隊`, go: '準備好了', rank: '比賽結果', next: '下一隊', need: '先輸入題目' },
    en: { bank: 'Questions', n: n => n === 1 ? '1 question' : `${n} questions`, tip: 'One per line: sentence with ___, correct answer, other choices. Or paste words like apple 蘋果 to practice meanings.', bad: a => `Line ${a.join(', ')} skipped: it could not be read.`, few: 'A word list needs at least two words.', ask: 'What to practice', askP: 'For example: past simple, in / on / at', lev: 'Level', ai: 'Write 10 with AI', busy: 'Writing…', undo: 'Undo', err: 'No answer from AI. Please try again later.', okAI: n => `${n} questions ready. Check them before class.`, gram: 'Use my Error Correction questions', rec: 'Recent', listen: 'Listen and choose the word', hear: 'Hear it again', snd1: 'Sound: on', snd0: 'Sound: off', full: 'Full screen', exit: 'Exit full screen', back: 'Settings', miss: 'Practice these (tap to hear)', none: 'Not a single mistake!', again: 'Play again', only: 'Practice these', team: i => `Team ${i}`, ready: i => `Team ${i}, you’re up`, go: 'Ready', rank: 'Results', next: 'Next team', need: 'Add some questions first' }
  };
  const t = (k, ...a) => { const v = X[Lab.lang][k]; return typeof v === 'function' ? v(...a) : v; };
  const SAMPLE = 'She ___ to school every day., goes, go, going\nWe ___ a movie last night., watched, watch, watching\nThe cat is ___ the table., under, between, among\nThere ___ three books on the desk., are, is, am\nMy bag is ___ than yours., heavier, heavy, heaviest\nLook! The baby ___ now., is sleeping, sleeps, slept\nI have ___ umbrella in my bag., an, a, two\nCan you ___ me your pen?, lend, lends, lending\nHe is good at ___ basketball., playing, play, plays\nThis is the boy ___ won the race., who, which, where';
  const GAP = /_{2,}|＿+|-{2,}|\.{3,}|…+/;

  // ── 題庫 ──
  function parse(raw) {
    const list = [], bad = [], ws = [];
    String(raw).split(/\r?\n/).forEach((line, i) => {
      const s = line.trim().replace(/^\d+\s*[.)、．）]\s*/, ''); if (!s) return;
      const m = s.match(GAP), fail = () => bad.push(i + 1);
      if (!m) { const w = Lab.words(s); if (!w.length || w.some(x => !x.zh && x.en.split(' ').length > 4)) fail(); else ws.push(...w.filter(x => !ws.some(y => y.k === x.k))); return; }
      let sen, rest;
      if (/[|｜]/.test(s)) { [sen, ...rest] = s.split(/\s*[|｜]\s*/); if (!GAP.test(sen)) return fail(); }
      else {                                          // 句子本身可以有逗號：先找空格後面的句號，再找逗號
        const at = m.index + m[0].length, tail = s.slice(at), e = tail.search(/[.?!。？！]["'”’]?\s*[,，]/), c = (e < 0 ? 0 : e) + tail.slice(e < 0 ? 0 : e).search(/[,，]/);
        if (!/[,，]/.test(tail)) return fail(); sen = s.slice(0, at + c); rest = s.slice(at + c + 1).split(/[,，]/);
      }
      rest = [...new Set(rest.map(x => x.trim()).filter(x => x && x !== '???'))]; if (rest.length < 2) return fail();
      list.push({ kind: 'gap', s: sen.trim().replace(GAP, '___'), c: rest[0], d: rest.slice(1) });
    });
    if (ws.length > 1) ws.forEach(w => list.push({ kind: w.zh ? 'word' : 'listen', s: w.zh, c: w.en, d: ws.filter(x => x !== w).map(x => x.en) }));
    return { list, bad, few: ws.length === 1 };
  }
  const choices = (q, n = 3) => shuffle([q.c, ...shuffle(q.d).slice(0, n - 1)]);
  const spoken = q => q.kind === 'gap' ? q.s.replace('___', q.c) : q.c;
  function show(q, done) {                            // 題目；done＝把答案填進去
    if (q.kind === 'gap') { const [a, b] = q.s.split('___'); return [a, el('u', { className: 'gap' + (done ? ' on' : ''), textContent: done ? q.c : '\u00a0' }), b]; }
    if (done) return [el('u', { className: 'gap on', textContent: q.c }), q.s ? '　' + q.s : '']; return [q.kind === 'word' ? q.s : t('listen')];
  }
  function feeder(list) {                             // 打亂出題；答錯的隔幾題再出現
    let pool = [], redo = [], n = 0, last = null;
    return { next() { n++; const r = redo.findIndex(x => x.at <= n && x.q !== last); if (r >= 0) return last = redo.splice(r, 1)[0].q; if (!pool.length) { pool = shuffle(list); if (pool.length > 1 && pool[0] === last) pool.push(pool.shift()); } return last = pool.shift(); }, wrong(q) { if (!redo.some(x => x.q === q)) redo.push({ q, at: n + 4 }); } };
  }

  // ── 題庫輸入框（太空任務、文法鬥士） ──
  let B = { raw: SAMPLE, prev: null, ask: '', level: 'A2', rec: [] };
  try { const o = JSON.parse(get(BKEY)); if (o && typeof o.raw === 'string') B = { ...B, ...o }; else { const old = ['fighter_data', 'cloze_runner_data', 'shooter_data', 'catcher_data'].map(get).find(x => x && parse(x).list.length); if (old) B.raw = old; } } catch (e) {}
  const keep = () => put(BKEY, JSON.stringify(B));
  function used() { if (B.raw === SAMPLE) return; B.rec = [B.raw, ...B.rec.filter(x => x !== B.raw)].slice(0, 5); keep(); }
  let busy = false, note = '';
  function fromGrammar() { try { return JSON.parse(get('jlab_grammar_v1')).items.map(q => { const m = String(q.s).match(/^([^\[]*)\[([^\]]+)\](.*)$/s); return m && q.c ? line(m[1] + '___' + m[3], q.c, [m[2], ...(q.d || [])]) : ''; }).filter(Boolean); } catch (e) { return []; } }
  const line = (s, c, d) => { const a = [s.trim(), c, ...new Set(d.filter(x => x && x !== c))]; return a.slice(1).some(x => /[,，]/.test(x)) || !/[.?!]["'”’]?$/.test(a[0]) ? a.join(' | ') : a.join(', '); };
  const askBank = n => `You are an experienced English teacher in Taiwan. Write ${n} different fill-in-the-blank questions for CEFR ${B.level} students.
What to practice: ${B.ask.trim() || 'mixed grammar that Chinese speakers often get wrong'}.
Rules: each sentence has exactly one blank written as ___ and is under 14 words. "c" is the only correct answer. "d" has 3 different choices of the same type that are clearly wrong in this sentence. The sentence must contain a clue that makes the answer certain. "full" is the whole sentence with the blank replaced by "c".
Format: {"items":[{"s":"She ___ to school every day.","c":"goes","d":["go","going","gone"],"full":"She goes to school every day."}]}`;
  const flat = x => String(x || '').replace(/[’‘]/g, "'").toLowerCase().replace(/[^a-z0-9']+/g, ' ').trim();
  const sift = (r, max) => (Array.isArray(r.items) ? r.items.filter(q => q && typeof q === 'object') : []).map(q => ({ s: String(q.s || '').replace(/_{2,}/g, '___'), c: String(q.c || '').trim(), d: (Array.isArray(q.d) ? q.d : []).map(x => String(x).trim()), full: q.full })).filter(q => q.s.split('___').length === 2 && q.c && q.d.some(x => x && x !== q.c) && (!q.full || flat(q.s.replace('___', q.c)) === flat(q.full))).slice(0, max);
  let own, putBank;                                   // 「用自己的 AI」只建一次，題庫框重畫時沿用
  function bankBox(box, change) {
    const redraw = () => bankBox(box, change), put2 = raw => { B.prev = B.raw; B.raw = raw; keep(); redraw(); change(); };
    putBank = put2;
    if (!own && typeof OwnAI === 'function') { own = el('div'); OwnAI(own, { unit: '題', busy: () => busy, ask: () => askBank(10), take(r) { const ok = sift(r, 20); if (!ok.length) return null; note = ''; putBank(ok.map(q => line(q.s, q.c, q.d)).join('\n')); used(); return { n: ok.length, miss: r.items.length - ok.length }; } }); }
    const cnt = el('span'), tip = el('p', { className: 'warn', hidden: true }), ta = el('textarea', { id: 'raw', spellcheck: false, value: B.raw, oninput: () => { B.raw = ta.value; keep(); state(); change(); } }); ta.setAttribute('aria-label', t('bank'));
    const state = () => { const p = parse(B.raw); cnt.textContent = t('n', p.list.length); const w = [p.bad.length ? t('bad', p.bad) : '', p.few ? t('few') : ''].filter(Boolean).join(' '); tip.hidden = !w; tip.textContent = w; };
    const ask = el('input', { type: 'text', value: B.ask, placeholder: t('askP'), maxLength: 120, oninput: e => { B.ask = e.target.value; keep(); } }); ask.setAttribute('aria-label', t('ask'));
    const lev = el('div', { className: 'seg' }); const levs = () => Lab.seg(lev, ['A1', 'A2', 'B1', 'B2'].map(v => [v, v]), B.level, v => { B.level = v; keep(); levs(); }); levs();
    const g = fromGrammar(), rec = el('div', { id: 'recent' }); if (B.rec.length) rec.append(t('rec'), ...B.rec.map(r => { const l = parse(r).list; return l.length ? el('button', { title: r, textContent: (l[0].kind === 'gap' ? l[0].s : l[0].c).slice(0, 18) + `… (${l.length})`, onclick: () => put2(r) }) : ''; }));
    box.replaceChildren(el('h2', {}, t('bank'), cnt), ta, el('p', { className: 'tip', style: 'margin:0', textContent: t('tip') }), tip,
      el('div', { className: 'aibox' }, el('label', {}, el('span', { className: 't', textContent: t('ask') }), ask), lev, el('button', { className: 'big', disabled: busy, textContent: t(busy ? 'busy' : 'ai'), onclick: write }), el('p', { className: 'tip', role: 'status', style: 'margin:0', textContent: note, hidden: !note })), ...(own ? [own] : []),
      el('div', { className: 'row' }, ...(B.prev ? [el('button', { className: 'soft', textContent: t('undo'), onclick: () => { const p = B.prev; B.prev = B.raw; B.raw = p; note = ''; keep(); redraw(); change(); } })] : []), ...(g.length ? [el('button', { className: 'soft', textContent: t('gram') + ` (${g.length})`, onclick: () => put2(g.join('\n')) })] : [])), rec);
    state();
    async function write() {
      busy = true; note = ''; redraw();
      try {
        const ok = sift(await Lab.ai(askBank(12)), 10);
        if (!ok.length) throw 0; note = t('okAI', ok.length); busy = false; put2(ok.map(q => line(q.s, q.c, q.d)).join('\n')); used(); return;
      } catch (e) { note = t('err'); }
      busy = false; redraw();
    }
  }

  // ── 聲音 ──
  let AC, snd = get(SND) !== '0';
  function tone(f, at, d, v = .13, type = 'triangle', to) { const o = AC.createOscillator(), g = AC.createGain(), n = AC.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, n); if (to) o.frequency.exponentialRampToValueAtTime(to, n + d); g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(.001, n + d); o.connect(g).connect(AC.destination); o.start(n); o.stop(n + d); }
  function hiss(d, v, f) { const b = AC.createBuffer(1, AC.sampleRate * d, AC.sampleRate), a = b.getChannelData(0); for (let i = 0; i < a.length; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / a.length); const s = AC.createBufferSource(), q = AC.createBiquadFilter(), g = AC.createGain(); q.type = 'lowpass'; q.frequency.value = f; g.gain.value = v; s.buffer = b; s.connect(q).connect(g).connect(AC.destination); s.start(); }
  const FX = { right: () => [660, 880, 1100].forEach((f, i) => tone(f, i * .07, .2)), wrong: () => { tone(220, 0, .3, .13, 'triangle', 110); }, shoot: () => tone(900, 0, .16, .07, 'square', 220), boom: () => hiss(.45, .4, 900), hit: () => { hiss(.16, .45, 1600); tone(160, 0, .16, .2, 'triangle', 60); }, pop: () => { hiss(.07, .5, 5000); tone(700, 0, .09, .15, 'triangle', 200); }, level: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * .1, .28)), heal: () => [784, 988, 1319].forEach((f, i) => tone(f, i * .09, .35, .09, 'sine')), win: () => [523, 523, 659, 784, 659, 784, 1047].forEach((f, i) => tone(f, i * .13, .32)), lose: () => [392, 349, 311, 262].forEach((f, i) => tone(f, i * .2, .4)), tick: () => tone(500, 0, .05, .06) };
  function fx(k) { if (!snd) return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); FX[k](); } catch (e) {} }
  const say = s => { if (snd) Lab.speak(s); };

  // ── 上方按鈕、蓋板、結束畫面 ──
  function head(redraw, back) {
    const f = () => { $('bSnd').textContent = t(snd ? 'snd1' : 'snd0'); $('bLang').textContent = Lab.lang === 'zh' ? 'EN' : '中文'; $('bFull').textContent = t(document.fullscreenElement ? 'exit' : 'full'); $('bBack').textContent = t('back'); };
    $('bSnd').onclick = () => { snd = !snd; put(SND, snd ? '1' : '0'); if (!snd && 'speechSynthesis' in window) speechSynthesis.cancel(); f(); }; $('bLang').onclick = () => { Lab.swap(); f(); redraw(); }; $('bFull').onclick = () => Lab.full(document.documentElement); $('bBack').onclick = back; document.addEventListener('fullscreenchange', f); f();
  }
  function sheet(...kids) { hide(); const s = el('div', { className: 'sheet2', id: 'sheet' }, el('div', {}, ...kids)); $('game').append(s); s.querySelector('.big')?.focus({ preventScroll: true }); return s; }
  const hide = () => $('sheet')?.remove();
  const missList = qs => qs.length ? [el('p', { textContent: t('miss') }), el('ul', { className: 'miss' }, ...qs.map(q => el('li', {}, el('button', { onclick: () => Lab.speak(spoken(q)) }, ...show(q, true)))))] : [el('p', { textContent: t('none') })];
  // 按鍵對應的英文字母；開著中文輸入法也認得
  const letter = e => e.ctrlKey || e.metaKey || e.altKey ? '' : /^[a-z]$/i.test(e.key) ? e.key.toUpperCase() : (/^Key([A-Z])$/.exec(e.code) || [])[1] || '';
  return { t, parse, choices, spoken, show, feeder, bankBox, used, fx, say, head, sheet, hide, missList, letter, get raw() { return B.raw; }, get snd() { return snd; } };
})();
