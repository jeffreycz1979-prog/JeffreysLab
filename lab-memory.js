// Jeffrey's Lab 共用：記住輸入過的內容、最近用過的單字、遊戲結束畫面
// 資料只存在這台裝置的瀏覽器（localStorage），不會上傳。
//
// 用法一：只要記住欄位，在 </body> 前加一行，data-fields 填欄位的 id
//   <script src="lab-memory.js" data-fields="raw-input,diff-level"></script>
//   想跟別頁共用同一份內容，寫成「id=儲存名稱」，例如 names-area=classroom_names
// 用法二：遊戲另外呼叫 LabMemory.recent(...) 和 LabMemory.endScreen(...)
(function () {
  var RECENT_KEY = 'jlab_recent_words';
  var RECENT_MAX = 6;
  var page = location.pathname.split('/').pop().replace(/\.html$/, '') || 'index';

  function get(key) { try { return localStorage.getItem(key); } catch (e) { return null; } }
  function set(key, val) { try { localStorage.setItem(key, val); } catch (e) {} }

  // ── 1. 記住欄位 ─────────────────────────────
  function rememberField(id, key) {
    var el = document.getElementById(id);
    if (!el) return;
    key = key || 'jlab_field_' + page + '_' + id;
    var isCheck = el.type === 'checkbox';
    var read = function () { return isCheck ? (el.checked ? '1' : '0') : el.value; };
    var saved = get(key);
    if (saved !== null && saved !== read()) {
      if (isCheck) {
        el.checked = saved === '1';
      } else if (el.tagName === 'SELECT') {
        var ok = Array.prototype.some.call(el.options, function (o) { return o.value === saved; });
        if (ok) el.value = saved;
      } else {
        el.value = saved;
      }
      if (el.tagName === 'SELECT' || isCheck) el.dispatchEvent(new Event('change', { bubbles: true }));
    }
    var last = read();
    var save = function () {
      var now = read();
      if (now !== last) { last = now; set(key, now); }
    };
    el.addEventListener('input', save);
    el.addEventListener('change', save);
    window.addEventListener('pagehide', save);   // 按「清除」鈕清空的也要記到
  }

  // ── 2. 最近用過的單字（三款單字防禦戰共用）──────────
  function loadRecent() {
    try {
      var list = JSON.parse(get(RECENT_KEY));
      return Array.isArray(list) ? list.filter(function (x) { return typeof x === 'string'; }) : [];
    } catch (e) { return []; }
  }
  function tidy(text) {
    return text.split(',').map(function (s) { return s.trim(); }).filter(Boolean).join(', ');
  }

  function recent(fieldId) {
    var field = document.getElementById(fieldId);
    var box = document.createElement('div');
    box.className = 'lab-recent';
    field.insertAdjacentElement('afterend', box);

    function draw() {
      var list = loadRecent();
      box.textContent = '';
      box.style.display = list.length ? '' : 'none';
      if (!list.length) return;
      var head = document.createElement('div');
      head.className = 'lab-recent-head';
      head.textContent = '最近用過';
      var clear = document.createElement('button');
      clear.type = 'button';
      clear.className = 'lab-recent-clear';
      clear.textContent = '清除紀錄';
      clear.onclick = function () { set(RECENT_KEY, '[]'); draw(); };
      head.appendChild(clear);
      box.appendChild(head);
      var row = document.createElement('div');
      row.className = 'lab-recent-row';
      list.forEach(function (text) {
        var words = text.split(',').map(function (s) { return s.split(':')[0].trim(); });
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'lab-recent-item';
        b.title = text;
        b.textContent = words.slice(0, 2).join(', ') + (words.length > 2 ? '… ' : ' ') + '（' + words.length + '）';
        b.onclick = function () {
          field.value = text;
          field.dispatchEvent(new Event('input', { bubbles: true }));
        };
        row.appendChild(b);
      });
      box.appendChild(row);
    }
    draw();

    return {
      add: function (raw) {
        var text = tidy(raw);
        if (!text || text === tidy(field.defaultValue)) return;   // 內建範例不用記
        var list = loadRecent().filter(function (x) { return x.toUpperCase() !== text.toUpperCase(); });
        list.unshift(text);
        set(RECENT_KEY, JSON.stringify(list.slice(0, RECENT_MAX)));
        draw();
      }
    };
  }

  // ── 3. 遊戲結束畫面 ───────────────────────────
  function endScreen(opt) {
    var wrap = document.createElement('div');
    wrap.className = 'lab-end';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    var add = function (tag, cls, text) {
      var e = document.createElement(tag);
      e.className = cls;
      e.textContent = text;
      wrap.appendChild(e);
      return e;
    };
    add('div', 'lab-end-title', opt.title);
    add('div', 'lab-end-label', '得分 Score');
    add('div', 'lab-end-score', opt.score);
    var again = add('button', 'lab-end-again', '再玩一次 Play Again');
    var edit = add('button', 'lab-end-edit', '換單字 Change Words');
    [[again, opt.onAgain], [edit, opt.onEdit]].forEach(function (p) {
      p[0].type = 'button';
      p[0].disabled = true;
      p[0].onclick = function () { wrap.remove(); p[1](); };
    });
    document.body.appendChild(wrap);
    // 學生結束前還在狂點，稍等一下才能按，避免誤觸；用空白鍵玩的遊戲不自動選取按鈕，免得一按就重來
    setTimeout(function () { again.disabled = edit.disabled = false; if (!opt.spaceKeyGame) again.focus(); }, 700);
  }

  var css = document.createElement('style');
  css.textContent =
    // 小螢幕或橫放時，設定畫面可以往下捲
    '#setup,#setup-screen{overflow-y:auto;box-sizing:border-box;justify-content:safe center!important}' +
    '#setup>*,#setup-screen>*{flex-shrink:0}' +
    '.lab-recent{width:90%;max-width:480px;margin:0 auto 18px;text-align:left;box-sizing:border-box}' +
    '.lab-recent-head{display:flex;justify-content:space-between;align-items:center;font-size:14px;color:#b8bdd0;margin-bottom:6px}' +
    '.lab-recent-row{display:flex;flex-wrap:wrap;gap:8px;max-height:96px;overflow-y:auto}' +
    '.lab-recent button{box-shadow:none;width:auto;cursor:pointer;font-family:inherit}' +
    '.lab-recent .lab-recent-item{padding:9px 12px;font-size:14px;font-weight:600;background:#15172e;color:#fff;border:1px solid #4a5074;border-radius:8px}' +
    '.lab-recent .lab-recent-item:hover{border-color:#00f3ff}' +
    '.lab-recent .lab-recent-clear{padding:6px 0 6px 12px;font-size:13px;font-weight:400;background:none;color:#b8bdd0;border:0;text-decoration:underline}' +
    '.lab-end{position:fixed;inset:0;z-index:1000;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:20px;box-sizing:border-box;text-align:center;background:rgba(5,5,16,.93);color:#fff}' +
    '.lab-end-title{font-size:28px;font-weight:700;margin-bottom:22px}' +
    '.lab-end-label{font-size:16px;color:#b8bdd0}' +
    '.lab-end-score{font-size:72px;font-weight:800;line-height:1.1;color:#fc0;margin-bottom:30px}' +
    '.lab-end button{width:100%;max-width:320px;padding:16px;font-family:inherit;font-size:20px;font-weight:700;border-radius:10px;box-shadow:none;cursor:pointer;transition:opacity .2s}' +
    '.lab-end button:disabled{opacity:.35;cursor:default}' +
    '.lab-end .lab-end-again{background:#00f3ff;color:#000;border:2px solid #00f3ff;margin-bottom:12px}' +
    '.lab-end .lab-end-edit{background:transparent;color:#fff;border:2px solid #7a80a3}' +
    '.lab-end button:focus-visible,.lab-recent button:focus-visible{outline:3px solid #fff;outline-offset:3px}';
  document.head.appendChild(css);

  window.LabMemory = { field: rememberField, recent: recent, endScreen: endScreen };

  var me = document.currentScript;
  var fields = me && me.getAttribute('data-fields');
  if (fields) fields.split(',').forEach(function (f) {
    var p = f.trim().split('=');
    rememberField(p[0], p[1]);
  });
})();
