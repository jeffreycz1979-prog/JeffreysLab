// Jeffrey's Lab 共用：抽學生小視窗（計時器、課室安靜挑戰用）
// 名單和「隨機點名」同一份（localStorage 的 jlab_picker_v1），今天請假的也一樣會跳過。
// 用法：<script src="lab-draw.js"></script>，然後 LabDraw.open('zh') 或 LabDraw.open('en')
const LabDraw = (() => {
  const KEY = 'jlab_picker_v1', PAGE = 'https://jeffreycz1979-prog.github.io/JeffreysLab/random_picker.html';
  const T = {
    zh: { title: '抽學生', close: '關閉', draw: '抽一位', wait: '抽籤中…', ready: '準備好了', again: '重新開始抽', out: '大家都抽過了', left: (a, b) => `還有 ${a} 人沒抽到（共 ${b} 人）`,
      cls: '選擇班級', none: '還沒有名單，貼上來就能抽', tip: '一行一個，或用逗號分開。會記住，隨機點名也能用。', save: '用這份名單', list: '課堂名單', away: '今天沒有人可以抽', more: '到隨機點名管理名單和請假' },
    en: { title: 'Pick a student', close: 'Close', draw: 'Pick one', wait: 'Picking…', ready: 'Ready', again: 'Start over', out: 'Everyone has had a turn', left: (a, b) => `${a} of ${b} still to go`,
      cls: 'Choose a class', none: 'No class list yet. Paste one to start', tip: 'One per line, or separated by commas. It’s saved for Random Picker too.', save: 'Use this list', list: 'Class list', away: 'Nobody to pick today', more: 'Manage lists and absences in Random Picker' }
  };
  let box, lang = 'zh', cur = null, busy = false, won = '', timer;
  const used = {};                                   // 這次開頁抽過的人，依班級分開
  const t = (k, ...a) => typeof T[lang][k] === 'function' ? T[lang][k](...a) : T[lang][k];
  const today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } };
  const mk = (tag, o = {}, ...kids) => { const e = Object.assign(document.createElement(tag), o); e.append(...kids); return e; };

  function parse(raw) {                              // 和隨機點名同一套規則
    const lines = String(raw || '').split(/[\r\n]+/), out = [], seen = new Set();
    for (let s of lines) {
      s = s.replace(/^\s*\d+\s*[.、．)）]\s*(?=\S)/, '');
      if (s.includes('\t')) {
        const c = s.split('\t').map(x => x.trim()).filter(Boolean);
        if (lines.filter(x => x.trim()).length === 1) out.push(...c); else out.push(c.filter(x => !/^\d+$/.test(x)).join(' ') || c[0] || '');
      } else out.push(...s.split(/[,，、;；]/));
    }
    return out.map(x => x.trim()).filter(Boolean).map(n => { let k = n, i = 2; while (seen.has(k)) k = n + ' ' + i++; seen.add(k); return k; });
  }
  function store() {
    try { const o = JSON.parse(get(KEY)); if (o && Array.isArray(o.lists) && Array.isArray(o.panels)) return o; } catch (e) {}
    return { lists: [], panels: [], count: 1, snd: true };
  }
  const lists = () => store().lists.filter(l => parse(l.raw).length);
  function addList(raw) {
    const o = store(), l = { id: 'c' + Date.now().toString(36), name: t('list'), raw, away: [], day: today() };
    o.lists.push(l);
    try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {}
    cur = l.id;
  }
  const here = l => parse(l.raw).filter(n => !(l.day === today() && (l.away || []).includes(n)));

  function css() {
    document.head.append(mk('style', { textContent: `
#labDraw{border:0;padding:0;width:min(620px,calc(100vw - 24px));max-width:none;max-height:calc(100dvh - 24px);border-radius:28px;background:#fff;color:#1B2340;font:500 17px/1.5 'Noto Sans TC',sans-serif}
#labDraw::backdrop{background:#1B2340B3}
#labDraw button,#labDraw select,#labDraw textarea{font:inherit;color:inherit}
#labDraw button{cursor:pointer;border:0;border-radius:12px;min-height:46px;padding:0 18px;font-weight:700;background:#CFE0FF}
#labDraw button:disabled{opacity:.5;cursor:default}
#labDraw header{background:#1B2340;color:#fff;display:flex;align-items:center;justify-content:space-between;padding:12px 24px}
#labDraw h2{margin:0;font:400 26px/1.2 Huninn,Quicksand,'Noto Sans TC',sans-serif}
#labDraw header button{background:#34406B;color:#fff}
#labDraw .b{padding:20px 24px 24px;display:flex;flex-direction:column;gap:14px}
#labDraw select,#labDraw textarea{border:2px solid #A9C8FF;border-radius:12px;background:#fff;padding:8px 12px;min-height:48px;width:100%;box-sizing:border-box}
#labDraw textarea{height:180px;resize:vertical;line-height:1.7}
#labDraw .n{height:190px;border-radius:24px;background:#2459C9;color:#fff;display:grid;place-items:center;text-align:center;overflow:hidden;padding:0 16px;font:700 30px/1.15 Quicksand,Huninn,'Noto Sans TC',sans-serif;overflow-wrap:anywhere}
#labDraw .n.won{background:#FFC93C;color:#1B2340}
#labDraw .go{background:#FFC93C;box-shadow:0 5px 0 #D69A00;min-height:58px;font-size:21px;border-radius:16px}
#labDraw p{margin:0;font-size:16px}#labDraw a{color:#2459C9}` }));
  }
  function draw() {
    const all = lists();
    if (!all.some(l => l.id === cur)) cur = all[0] ? all[0].id : null;
    const body = mk('div', { className: 'b' });
    box.replaceChildren(mk('header', {}, mk('h2', { textContent: t('title') }), mk('button', { textContent: t('close'), onclick: () => box.close() })), body);
    if (!cur) {
      const ta = mk('textarea', { placeholder: 'Amy\nBen\nCindy', value: get('classroom_names') || get('jlab_field_timer_students') || '' });
      ta.setAttribute('aria-label', t('none'));
      body.append(mk('b', { textContent: t('none') }), ta, mk('p', { textContent: t('tip') }),
        mk('button', { className: 'go', textContent: t('save'), onclick: () => { if (parse(ta.value).length) { addList(ta.value); draw(); } else ta.focus(); } }));
      return;
    }
    const list = all.find(l => l.id === cur), names = here(list), gone = used[cur] = used[cur] || [], left = names.filter(n => !gone.includes(n));
    if (all.length > 1) {
      const sel = mk('select', { onchange: () => { cur = sel.value; won = ''; draw(); } }, ...all.map(l => mk('option', { value: l.id, textContent: l.name, selected: l.id === cur })));
      sel.setAttribute('aria-label', t('cls')); sel.disabled = busy; body.append(sel);
    }
    const show = mk('div', { className: 'n' + (won ? ' won' : ''), textContent: won || (!names.length ? t('away') : left.length ? t('ready') : t('out')) });
    show.setAttribute('aria-live', 'polite');
    if (won) show.style.fontSize = Math.max(30, Math.min(96, 560 / Math.max(3, [...won].reduce((s, c) => s + (c > '\u2e80' ? 1.05 : .62), 0)))) + 'px';
    const go = mk('button', { className: 'go', textContent: left.length ? t('draw') : t('again'), disabled: !names.length, onclick: () => {
      if (!left.length) { used[cur] = []; won = ''; return draw(); }
      const who = left[Math.floor(Math.random() * left.length)]; let i = 0;
      busy = true; go.disabled = true; go.textContent = t('wait'); show.className = 'n'; show.style.fontSize = '52px'; show.setAttribute('aria-live', 'off');
      const step = () => {
        if (!box.open) { busy = false; return; }
        if (i++ >= 18) { busy = false; won = who; gone.push(who); return draw(); }
        show.textContent = left[Math.floor(Math.random() * left.length)]; timer = setTimeout(step, 35 + i * i * .7);
      };
      step();
    } });
    body.append(show, go, mk('p', { textContent: names.length ? t('left', left.length, names.length) : '' }), mk('p', {}, mk('a', { href: PAGE, target: '_blank', rel: 'noopener', textContent: t('more') })));
  }
  return { open(l) {
    lang = l === 'en' ? 'en' : 'zh';
    if (!box) { css(); box = mk('dialog', { id: 'labDraw' }); document.body.append(box); }
    clearTimeout(timer); busy = false; won = ''; draw(); box.showModal();
  } };
})();
