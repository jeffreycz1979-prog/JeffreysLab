// Jeffrey's Lab 共用：用老師自己的 AI（複製指令 → 貼到 ChatGPT、Claude、Gemini → 把回答貼回來）
// OwnAI(放在哪個元素, { ask, take, snap, busy, unit })
//   ask()   回傳指令文字；不能出題時回傳 { msg }
//   take(o) 把 AI 回答（已解析）放進工具，回傳 { n: 放進幾個, miss: 幾個沒放 }；沒有可用的就回傳 null
//   snap()  回傳一個函式，呼叫它就會還原到現在（可省略）
// 智慧出題（quiz.html）有自己的一份，沒有用這支
const OwnAI = (box, o) => {
  const T = {
    zh: { title: '用自己的 AI', tip: '複製指令貼到 ChatGPT、Claude 或 Gemini，再把整段回答貼回來。', copy: '1. 複製指令', paste: '2. 貼上回答', put: '放進來', ph: '在這裡貼上 AI 的整段回答', undo: '還原', copied: '複製好了，貼到你的 AI 送出。', copyBad: '這個瀏覽器不能自動複製，請自己複製下面的文字。', isAsk: '這是指令，請先貼到你的 AI，再把它的回答貼回來。', bad: '看不懂這段回答。請把 AI 的回答整段複製，從第一個 { 到最後一個 }，或請它重新回答一次。', none: '這段回答和現在的內容對不起來，沒有放進去。', ok: (n, m, u) => `放好 ${n} ${u}，請看一下對不對。${m ? `另外 ${m} ${u}沒有放，因為不完整、重複或對不上。` : ''}`, back: '還原了。' },
    en: { title: 'Use your own AI', tip: 'Copy the prompt into ChatGPT, Claude or Gemini, then paste its whole reply back here.', copy: '1. Copy the prompt', paste: '2. Paste the reply', put: 'Add it', ph: 'Paste the whole reply from your AI here', undo: 'Undo', copied: 'Copied. Paste it into your AI and send.', copyBad: 'This browser can’t copy for you. Please copy the text below.', isAsk: 'This is the prompt. Paste it into your AI first, then paste the reply here.', bad: 'That reply can’t be read. Copy the whole reply, from the first { to the last }, or ask your AI to answer again.', none: 'That reply doesn’t match what’s here now, so nothing was added.', ok: (n, m) => `Added ${n}. Please check ${n === 1 ? 'it' : 'them'}.${m ? ` ${m} left out: incomplete, repeated or not matching.` : ''}`, back: 'Undone.' }
  };
  const en = () => document.documentElement.lang === 'en', t = k => T[en() ? 'en' : 'zh'][k], mk = (tag, p, ...kids) => { const e = Object.assign(document.createElement(tag), p); e.append(...kids); return e; };
  const TAIL = '\nReply with one code block that contains only valid JSON, using straight double quotes, and nothing else.';
  if (!document.getElementById('ownCss')) document.head.append(mk('style', { id: 'ownCss', textContent: '.own{border-top:3px dashed #A9C8FF;padding-top:14px;display:grid;gap:10px}.own b,.own p{margin:0}.own p{font-size:15px}.own .r{display:flex;flex-wrap:wrap;gap:10px}.own .r button{flex:1 1 130px;font-weight:700}.own .p:not([hidden]){display:grid;gap:8px}.own textarea{height:120px!important;font:15px/1.5 ui-monospace,Consolas,monospace!important}.own [role=status]:empty{display:none}' }));
  let last = '', back = null;
  const h = mk('b'), tip = mk('p'), msg = mk('p', { }), ta = mk('textarea', { spellcheck: false }), bC = mk('button', { type: 'button', className: 'soft' }), bP = mk('button', { type: 'button', className: 'soft' }), bT = mk('button', { type: 'button', className: 'soft' }), bU = mk('button', { type: 'button', className: 'soft', hidden: true }), pane = mk('div', { className: 'p', hidden: true }, ta, bT);
  msg.setAttribute('role', 'status'); box.classList.add('own'); box.replaceChildren(h, tip, mk('div', { className: 'r' }, bC, bP, bU), pane, msg);
  const draw = () => { h.textContent = t('title'); tip.textContent = t('tip'); bC.textContent = t('copy'); bP.textContent = t('paste'); bT.textContent = t('put'); bU.textContent = t('undo'); ta.placeholder = t('ph'); ta.setAttribute('aria-label', t('paste')); };
  const open = v => { pane.hidden = false; ta.value = v; ta.focus(); };

  function read(s) {                                 // 回答可能有開場白、代碼區塊、彎引號、多餘的逗號
    const m = s.match(/```(?:json)?\s*([\s\S]*?)```/i), a = (m ? m[1] : s).replace(/[\u00a0\u200b\ufeff]/g, ' '), fix = x => x.replace(/,\s*([}\]])/g, '$1'), i = a.indexOf('{'), j = a.lastIndexOf('}');
    if (i < 0 || j < i) return null; const b = a.slice(i, j + 1);
    for (const x of [b, fix(b), fix(b.replace(/[“”„]/g, '"'))]) try { return JSON.parse(x); } catch (e) {}
    return null;
  }
  bC.onclick = async () => {
    const a = o.ask(); if (typeof a !== 'string') { msg.textContent = a.msg; return; }
    last = a + TAIL; let ok = true;
    try { await navigator.clipboard.writeText(last); } catch (e) { const x = mk('textarea', { value: last, style: 'position:fixed;opacity:0' }); document.body.append(x); x.select(); ok = document.execCommand('copy'); x.remove(); }
    if (!ok) { open(last); ta.select(); } msg.textContent = t(ok ? 'copied' : 'copyBad');
  };
  bP.onclick = () => { if (pane.hidden) { open(''); msg.textContent = ''; } else pane.hidden = true; };
  const take = () => {
    const s = ta.value.trim(); if (!s || o.busy && o.busy()) return;
    if (s === last.trim() || s.endsWith(TAIL.trim())) { msg.textContent = t('isAsk'); return; }
    const d = read(s); if (!d) { msg.textContent = t('bad'); return; }
    const undo = o.snap && o.snap(), r = o.take(d); if (!r || !r.n) { msg.textContent = t('none'); return; }
    if (undo) { back = undo; bU.hidden = false; } ta.value = ''; pane.hidden = true; msg.textContent = t('ok')(r.n, r.miss || 0, o.unit || '個');
  };
  bT.onclick = take; ta.onpaste = () => setTimeout(take);
  bU.onclick = () => { back && back(); back = null; bU.hidden = true; msg.textContent = t('back'); };
  draw(); new MutationObserver(() => { draw(); msg.textContent = ''; }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
};
OwnAI.key = s => String(s || '').normalize('NFD').replace(/[^A-Za-z]/g, '').toUpperCase();   // 跟 Lab.words 的 k 一樣
OwnAI.list = r => Array.isArray(r) ? r : Array.isArray(r && r.items) ? r.items.filter(x => x && typeof x === 'object') : [];
