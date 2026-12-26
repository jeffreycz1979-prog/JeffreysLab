// Jeffrey's Lab 共用：出題列印類工具（定義配對／克漏字、文法改錯、填字遊戲）
// 單字解析、AI 呼叫（走 Gateway）、「最近用過」、考卷排版、語言、發音都在這裡
const Lab = (() => {
  const URL_ = 'https://script.google.com/macros/s/AKfycbz0O6eB9fVC3Xp7g0Kt4U-32Inmf9ieDYJygEf3jW78xaWx10glPscEefEQwgB0jCioug/exec', TOKEN = 'MYVIEWBOARDgoogleAPI', RECENT = 'jlab_recent_words';
  const $ = i => document.getElementById(i);
  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, put = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} };
  const el = (tag, o = {}, ...kids) => { const e = document.createElement(tag); for (const k in o) k in e ? e[k] = o[k] : e.setAttribute(k, o[k]); e.append(...kids); return e; };
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const X = { zh: { recent: '最近用過', print: '列印', lay1: '一張一份', lay2: '一張兩份', key: '多印一頁答案', ttl: '考卷標題', ans: '答案' }, en: { recent: 'Recent', print: 'Print', lay1: 'One per page', lay2: 'Two per page', key: 'Add an answer page', ttl: 'Worksheet title', ans: 'Answer Key' } };
  let lang = get('jlab_lang') === 'en' ? 'en' : 'zh';

  // apple、apple 蘋果、apple:蘋果、1. apple (n.) 蘋果 都可以
  function words(raw, max = 40) {
    const out = [], has = new Set();
    String(raw).split(/[\r\n]+|[,，、;；]+(?=\s*(?:\d+\s*[.)．）]\s*)?[A-Za-z"'(（])/).forEach(s => {
      s = s.replace(/^\s*\d+\s*[.)．）]\s*/, '').replace(/\t/g, ' ').trim(); if (!s) return;
      let en = s, zh = ''; const m = s.match(/^([^:：=]+)[:：=]\s*(.+)$/), c = s.search(/[\u3400-\u9fff]/);
      if (m) { en = m[1]; zh = m[2]; } else if (c >= 0) { en = s.slice(0, c); zh = s.slice(c); }
      en = en.replace(/[(（][^)）]*[)）]?/g, ' ').replace(/\s(n|v|vt|vi|adj|adv|prep|conj|pron|phr)\.\s*$/i, '').replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim();
      const k = en.normalize('NFD').replace(/[^A-Za-z]/g, '').toUpperCase(); if (k.length < 2 || has.has(k)) return;
      if (k.length > 2 && en === en.toUpperCase()) en = en.toLowerCase();
      has.add(k); out.push({ en, zh: zh.trim(), k });
    });
    return out.slice(0, max);
  }
  async function gw(action, params) {               // 呼叫中台；照片和 PDF 只有 generate_text 收得到（放在 audioData）
    const r = await fetch(URL_, { method: 'POST', redirect: 'follow', body: JSON.stringify({ auth: TOKEN, action, toolsToken: get('newcore_tools_token') || '', tool: location.pathname.split('/').pop(), params: { ...params, useFreeKey: String(get('newcore_tools_plan') || '').toLowerCase() !== 'pro' } }) });   // toolsToken：老師的專屬碼，給中台查方案和算次數
    const g = await r.json(); if (!g.ok) throw new Error(g.error || 'Gateway'); return g;
  }
  const json = s => JSON.parse(s.slice(s.indexOf('{'), s.lastIndexOf('}') + 1));
  const ai = async prompt => json((await gw('lab_tool', { customPrompt: prompt + '\nReturn JSON only. No markdown.', model: 'gemini-2.5-flash' })).text);  // 回傳解析好的 JSON；失敗會丟錯誤
  const recents = () => { try { const a = JSON.parse(get(RECENT)); return Array.isArray(a) ? a.filter(x => typeof x === 'string') : []; } catch (e) { return []; } };
  function remember(list) {
    if (!list.length) return; const s = list.map(w => w.en + (w.zh ? ':' + w.zh.replace(/[,，]/g, '、') : '')).join(', ');
    put(RECENT, JSON.stringify([s, ...recents().filter(x => x.toUpperCase() !== s.toUpperCase())].slice(0, 6)));
  }
  function recent(box, use) {
    const a = recents(); box.textContent = ''; if (!a.length) return;
    box.append(X[lang].recent, ...a.map(s => { const l = words(s); return el('button', { title: s, textContent: l.slice(0, 2).map(w => w.en).join(', ') + (l.length > 2 ? `… (${l.length})` : ''), onclick: () => use(l.map(w => w.en + (w.zh ? ' ' + w.zh : '')).join('\n')) }); }));
  }
  function seg(box, list, val, set) { box.replaceChildren(...list.map(([v, s]) => { const b = el('button', { type: 'button', textContent: s, onclick: () => set(v) }); b.setAttribute('aria-pressed', v === val); return b; })); }

  // ── 考卷 ──
  const top = (title, tag) => el('div', { className: 'ptop' }, el('b', { textContent: title + (tag ? '  ' + tag : '') }), el('span', {}, 'Name ', el('i')), el('span', {}, 'Score ', el('i', { className: 's' })));
  function fit(c) {                                  // 內容太多就縮小，不讓它跑出紙張
    let k = 1.3; const set = () => c.style.setProperty('--k', k), over = () => c.scrollHeight > c.clientHeight + 1 || [...c.querySelectorAll('.pbody')].some(e => e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1);
    set(); while (k > .4 && over()) { k -= .04; set(); } return k;
  }
  function paper(S, make, key) {                     // make(第幾份) 回傳一份考卷的內容；key() 回傳答案
    const P = $('paper'), two = S.lay === 2, fits = []; P.textContent = '';
    const page = kids => { P.append(el('div', { className: 'sheet' }, ...kids)); kids.forEach(k => fits.push(fit(k))); };
    page((two ? [0, 1] : [0]).map(i => el('div', { className: 'copy' + (two ? ' half' : '') }, ...make(i))));
    if (S.key) page([el('div', { className: 'copy key' }, el('div', { className: 'ptop' }, el('b', { textContent: S.title + '  Answer Key' })), ...key())]);
    return Math.min(...fits);
  }
  function printBar(box, S, redo, extra = []) {      // 列印頁上方的設定
    const x = X[lang], s = el('div', { className: 'seg' }); seg(s, [[1, x.lay1], [2, x.lay2]], S.lay, v => { S.lay = v; redo(true); });
    const ti = el('input', { type: 'text', value: S.title, maxLength: 50, oninput: e => { S.title = e.target.value; redo(); } }); ti.setAttribute('aria-label', x.ttl);
    box.replaceChildren(ti, s, ...extra, check(x.key, S.key, v => { S.key = v; redo(); }), el('button', { className: 'big', textContent: x.print, onclick: () => window.print() }));
  }
  const check = (label, on, set) => el('label', { className: 'chk' }, el('input', { type: 'checkbox', checked: on, onchange: e => set(e.target.checked) }), label);

  function speak(txt, rate = .9) { if (!('speechSynthesis' in window)) return; speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(txt); u.lang = 'en-US'; u.rate = rate; speechSynthesis.speak(u); }
  let AC; function ding(ok) { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); (ok ? [660, 880] : [200]).forEach((f, i) => { const o = AC.createOscillator(), g = AC.createGain(), n = AC.currentTime + i * .09; o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.13, n); g.gain.exponentialRampToValueAtTime(.001, n + .22); o.connect(g).connect(AC.destination); o.start(n); o.stop(n + .22); }); } catch (e) {} }
  const shake = e => { e.classList.remove('shake'); void e.offsetWidth; e.classList.add('shake'); };
  const full = e => document.fullscreenElement ? document.exitFullscreen() : e.requestFullscreen?.().catch(() => {});
  return { $, el, get, put, shuffle, words, gw, json, ai, remember, recent, seg, top, paper, printBar, check, speak, ding, shake, full, get lang() { return lang; }, swap() { lang = lang === 'zh' ? 'en' : 'zh'; put('jlab_lang', lang); } };
})();
