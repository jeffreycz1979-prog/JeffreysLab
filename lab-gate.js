// Jeffrey's Lab 共用：會用到 AI 的工具頁，要有專屬連結才能用
// 放在 <body> 後面第一行。驗證過的裝置 7 天內直接進去，同時在背景重新確認；停用或到期就會鎖起來
(() => {
  const API = 'https://script.google.com/macros/s/AKfycbyF9mEn3_pijcuQaZgGI1gug1Pxrrh3c7WhBHMHLvMdLk00dkpPfKc0bvsLUlDfRhF8/exec', DAYS = 7;
  const TK = 'newcore_tools_token', INFO = 'newcore_tools_info', PLAN = 'newcore_tools_plan', OK = 'newcore_tools_ok';
  const get = k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, put = (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} }, del = k => { try { localStorage.removeItem(k); } catch (e) {} };
  const en = get('jlab_lang') === 'en', L = (z, e) => en ? e : z;
  const url = new URL(location.href), link = url.searchParams.get('token'), token = link || get(TK), age = Date.now() - Number(get(OK) || 0);
  const fresh = !link && token && age >= 0 && age < DAYS * 864e5;
  let box;
  const tidy = () => { if (link) { const u = new URL(location.href); u.searchParams.delete('token'); history.replaceState(history.state, '', u); } };
  const back = on => { for (const e of document.body.children) if (e !== box && e.tagName !== 'SCRIPT') e.inert = on; };
  const why = m => !en ? m || '授權無效' : /到期|過期/.test(m) ? 'Your access has expired. Please contact Jeffrey to renew it.' : /無效/.test(m) ? 'This link isn’t valid. Please check that you opened the full link.' : 'This access isn’t active. Please contact Jeffrey.';

  function show(msg, kind) {
    if (!box) {
      const s = document.createElement('style');
      s.textContent = `#labGate{position:fixed;inset:0;z-index:9999;background:#2B63D9;display:grid;place-items:center;padding:20px;overflow:auto;font-family:'Noto Sans TC',sans-serif;color:#1B2340}
#labGate>div{background:#fff;border-radius:28px;padding:32px;max-width:440px;width:100%;text-align:center;box-shadow:0 10px 0 #173F94;display:grid;gap:16px;justify-items:center}
#labGate h2{margin:0;font-size:28px;line-height:1.3}#labGate p{margin:0;font-size:18px;line-height:1.6}#labGate .r{display:flex;flex-wrap:wrap;gap:10px;justify-content:center}
#labGate a,#labGate button{font:700 17px/1 'Noto Sans TC',sans-serif;display:inline-flex;align-items:center;min-height:50px;padding:0 22px;border:0;border-radius:14px;background:#FFC93C;color:#1B2340;text-decoration:none;cursor:pointer}#labGate .b{background:#CFDFFF}#labGate .l{min-height:44px;padding:0 16px;justify-self:end;background:#CFDFFF}`;
      document.head.append(s); box = document.createElement('div'); box.id = 'labGate'; document.body.prepend(box);
    }
    const d = document.createElement('div'), mk = (tag, o) => Object.assign(document.createElement(tag), o), r = mk('div', { className: 'r' });
    d.append(mk('button', { className: 'l', textContent: en ? '中文' : 'EN', onclick: () => { put('jlab_lang', en ? 'zh' : 'en'); location.reload(); } }), mk('h2', { textContent: document.title.split(/[|｜]/)[0].trim() || 'Jeffrey’s Lab' }), mk('p', { role: 'status', textContent: msg }));
    if (kind === 'net') r.append(mk('button', { textContent: L('重新整理', 'Reload'), onclick: () => location.reload() }));
    if (kind === 'no') r.append(mk('a', { href: 'index.html#apply', textContent: L('申請試用', 'Apply for a trial') }), mk('a', { className: 'b', href: 'https://line.me/ti/p/~@593fbons', target: '_blank', rel: 'noopener', textContent: 'LINE' }));
    if (kind) d.append(r); box.replaceChildren(d); document.documentElement.style.overflow = 'hidden'; back(true);
  }
  const open = () => { if (!box) return; box.remove(); box = null; document.documentElement.style.overflow = ''; back(false); };

  if (!token) show(L('這支工具需要授權才能使用。已經有專屬連結的話，請先點一次你的連結。', 'You need access to use this tool. If you already have a personal link, open it once first.'), 'no');
  else {
    if (!fresh) show(L('正在確認授權…', 'Checking your access…'));
    const cb = 'labGate_' + Date.now(), s = document.createElement('script'), fail = () => { if (!fresh) show(L('連不上驗證伺服器，請檢查網路後重新整理。', 'Can’t reach the server. Check your connection and reload.'), 'net'); }, late = setTimeout(fail, 20000);
    window[cb] = d => {
      clearTimeout(late); s.remove(); if (!d || typeof d.valid !== 'boolean') return fail(); tidy();
      if (d.valid) { put(TK, token); put(INFO, JSON.stringify({ name: d.name, plan: d.plan, expiry: d.expiry })); put(PLAN, d.plan || 'Free'); put(OK, Date.now()); return open(); }
      if (!link || link === get(TK)) { del(TK); del(INFO); del(PLAN); del(OK); } show(why(d.message || ''), 'no');
    };
    s.onerror = () => { clearTimeout(late); fail(); }; s.src = API + '?action=checkToolsToken&token=' + encodeURIComponent(token) + '&callback=' + cb; document.head.append(s);
  }
  addEventListener('DOMContentLoaded', () => { if (box) { back(true); box.querySelector('h2').textContent = document.title.split(/[|｜]/)[0].trim(); } });
})();
