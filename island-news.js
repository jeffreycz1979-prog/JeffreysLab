// 英文島：新功能公告（五座島共用）。打開 App、人在首頁、沒有其他視窗時跳一次；按「知道了」或「去看看」就記在 st.meta.news，不再出現
// 加新公告：NEWS 最前面加一筆（id 不能重複）；一次只跳一則。on() 回傳 false 的島不顯示
(() => {
  const NEWS = [
    { id: 'claw', on: () => typeof ISLAND_CLAW !== 'undefined',
      title: ['抓娃娃機來了！', 'The claw machine is here!'],
      art: () => [['hold', 'teddy', '-7 38 56 92'], ['hold', 'lolly', '-7 38 56 92'], ['hat', 'propeller', '6 -14 88 70'], ['hat', 'capsule', '6 -14 88 70']].map(([k, v, b]) => `<div>${avatarSVG({ ...DEFAULT_LOOK, [k]: v }, '', 'head').replace(/viewBox="[^"]*"/, `viewBox="${b}"`).replace('<svg ', '<svg style="overflow:hidden" ')}</div>`).join(''),
      body: ['先答英文題，答對越多，爪子越有力，再自己對準去抓！上面這 4 樣是限定款，商店買不到。', 'Answer English questions to power up the claw, then aim and grab! These 4 prizes are claw-only.'],
      go: ['去抓！', 'Play'], act: () => ISLAND_CLAW.open() },
    { id: 'petevo', on: () => typeof PET_EVO !== 'undefined' && typeof petThumb === 'function',
      title: ['寵物可以進化了！', 'Pets can evolve!'],
      art: () => ['dog', 'dog@2', 'dog@3', 'dog@4'].map((k) => `<div>${petThumb(k)}</div>`).join('<i>›</i>'),
      body: ['同一隻寵物再買一次，就會變成全新的造型。每隻可以進化 3 次，在 Word Brawl 裡還會變強！', 'Buy the same pet again and it gets a brand-new look. Each pet can evolve 3 times — and gets stronger in Word Brawl!'],
      go: ['去看看', 'Show me'], act: () => { st.avTab = 'pet'; openAvCreator(); } },
  ];
  const CSS = `.nws{position:fixed;inset:0;z-index:120;background:rgba(0,0,0,.66);display:flex;align-items:center;justify-content:center;padding:20px}
  .nws-c{width:100%;max-width:380px;background:#F4F1EB;color:#1a3a1a;border-radius:26px;padding:22px 18px 18px;text-align:center;border:3px solid #CCFF00;animation:nwsin .35s cubic-bezier(.2,1.4,.5,1)}
  @keyframes nwsin{from{transform:scale(.85);opacity:0}}
  .nws-k{display:inline-block;background:#FF6B57;color:#fff;font-size:12px;font-weight:800;border-radius:10px;padding:2px 10px}
  .nws h3{display:block;text-align:center;margin:8px 0 12px;font-size:24px;color:#1a3a1a}
  .nws-a{display:flex;align-items:center;gap:3px}.nws-a div{flex:1;min-width:0;background:#C9EEEA;border-radius:14px;padding:6px 2px}.nws-a svg{width:100%;height:84px;display:block}.nws-a i{font-style:normal;font-weight:800}
  .nws p{font-size:16px;line-height:1.6;margin:14px 2px 16px;color:#1a3a1a}
  .nws-b{display:flex;gap:10px}.nws-b button{flex:1;min-height:48px;border-radius:16px;border:2px solid #1a3a1a;font-size:17px;font-weight:800;background:#fff;color:#1a3a1a}.nws-b .y{background:#CCFF00}
  @media (prefers-reduced-motion:reduce){.nws-c{animation:none}}`;
  const seen = (id) => !!(st.meta.news || {})[id];
  const busy = () => document.hidden || !document.getElementById('v-home').classList.contains('active')
    || document.querySelector('#modal.show,#onb.show,#lock.show,#spot.show,.nws,.clw,.wj.show,[role=dialog]') || st.walking;
  let n = 0;
  const timer = setInterval(() => {
    if (++n > 900) return clearInterval(timer);
    if (typeof st === 'undefined' || !st.ready || !st.profile || !st.meta || busy()) return;
    const it = NEWS.find((x) => x.on() && !seen(x.id));
    if (!it) return clearInterval(timer);
    if (n < 3) return;            // 剛打開先等一下，讓登入、還原先跑完
    clearInterval(timer); show(it);
  }, 1000);
  function show(it) {
    if (!document.getElementById('nwsCss')) { const s = document.createElement('style'); s.id = 'nwsCss'; s.textContent = CSS; document.head.appendChild(s); }
    const el = document.createElement('div'); el.className = 'nws'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
    el.innerHTML = `<div class="nws-c"><span class="nws-k">NEW</span><h3>${L(...it.title)}</h3><div class="nws-a">${it.art()}</div><p>${L(...it.body)}</p>
      <div class="nws-b"><button data-n="ok">${L('知道了', 'Got it')}</button><button class="y" data-n="go">${L(...it.go)}</button></div></div>`;
    document.body.appendChild(el);
    el.addEventListener('click', (e) => {
      e.stopPropagation(); const b = e.target.closest('[data-n]'); if (!b) return;   // 點旁邊不會關，要按按鈕才算看過
      st.meta.news = { ...(st.meta.news || {}), [it.id]: Date.now() }; saveMeta(); el.remove();
      if (b.dataset.n === 'go') it.act();
    });
  }
})();
