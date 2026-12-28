# 從 english-island/games/ 產生捷運解謎用的遊戲（games/*.js）。英文島改版後重跑：python3 src/build_games.py
# 改的地方：時間用 MQC（整款可以凍結暫停）、✕ 換成 ⏸、星星交給 MQ 累加、結束畫面用共用的、拿掉每週最佳與解鎖
import re, pathlib
HERE = pathlib.Path(__file__).resolve().parent.parent
SRC = HERE.parent / 'english-island' / 'games'
ARGS = 'Date, performance, requestAnimationFrame, cancelAnimationFrame, setTimeout, clearTimeout'
G = {
  'jump':    dict(v='WJ', a='wj', pts='toPts(game.maxH)', again='begin()', detail="`${game.maxH} m・掉下去 ${game.falls} 次`"),
  'blaster': dict(v='WB', a='wb', pts='toPts(game.score)', again='begin()', detail="`${game.score} 分・第 ${game.wave} 波・打下 ${game.kills} 隻`"),
  'run':     dict(v='WR', a='wr', pts='toPts(score())', again='start()', detail="`${score()} 分・跑了 ${Math.floor(game.dist)} m・單字門 ${game.gatesOk}/${game.gates}`"),
  'shoot':   dict(v='WS', a='ws', pts='toPts(game.score)', again='start()', detail="`${game.score} 分・投進 ${game.baskets} 球・最多連進 ${game.bestStreak}`"),
  'dino':    dict(v='WD', a='wd', pts='toPts(game.score)', again='start()', detail="`${game.victory ? '🏆 全破！' : ''}${game.score} 分・過了 ${game.clears} 關・答對 ${game.right} 題`"),
}
def build(name, c):
    s = (SRC / f'{name}.js').read_text(encoding='utf8')
    def sub(pat, rep, flags=0, n=1):
        nonlocal s
        s, k = re.subn(pat, lambda m: rep, s, flags=flags)
        assert k == n, f'{name}: {k} 處符合（應為 {n}）：{pat[:70]}'
    V = c['v']
    s = s[s.index(f'const {V} = (() => {{'):]
    sub(re.escape(f'const {V} = (() => {{'), f'const {V} = (({ARGS}) => {{')
    sub(r'\}\)\(\);\s*GAMES\.push\(\w+\);\s*$', f"}})(MQC.Date, MQC.performance, MQC.raf, MQC.caf, MQC.after, MQC.clear);\n")
    sub(r'const unlocked = \(\) => masteredCount\(\) >= NEED;', 'const unlocked = () => true;')
    sub(r'  const masteredUnits = .*\n', '', n=1 if name == 'jump' else 0)
    sub(r'  const card = \(\) => gameCard.*\n', '')
    sub(r'  const bestText = .*\n', '')
    # 開始畫面
    sub(r'    const best = gameWeekBestAll\(\), pb = .*\n', '')
    sub(r'      <p class="wj-small">\$\{.*?v\$\{VER\}</span></p>\n', '      <div class="wj-pts" style="font-size:18px;margin:6px 0">目前累積 ${Math.min(MQ.stars(ID), MQ.goal)} / ${MQ.goal} ⭐</div>\n'
        '      <p class="wj-small">🚶 走路、搭電扶梯和站在月台邊時，請先按 ⏸ 暫停</p>\n')
    if name == 'jump':
        sub(r'`每 \$\{M_PER_PT\} 公尺 1 分，最多 \$\{CAP\} 分`', '`每 ${M_PER_PT} 公尺 1 顆星，可以多局累加`')
        sub(r'        <div>📅 .*\n', '')
        sub(r"st\.set\.jumpCtl \|\| \(isTouch\(\) && 'DeviceOrientationEvent' in window \? 'tilt' : 'touch'\)", "st.set.jumpCtl || 'touch'")   # 車廂會晃
    else:
        sub('1 顆星，最多 \\$\\{CAP\\}；所有遊戲每週只算最高一局', '1 顆星，可以多局累加')
    sub(r"    if \(typeof renderQuiz === 'function'.*\n", '    MQ.closed();\n')
    # 結束：共用的成績畫面
    i = s.index('\n  function end() {'); j = s.index('\n  // ── ', i)
    extra = {'run': ' game.gate = null; showGate();', 'shoot': ' aim = null; showQ();', 'dino': ' showQ(); GameSfx.stopMusic();'}.get(name, '')
    s = s[:i] + f"""
  function end() {{
    cancelAnimationFrame(raf);
    if (!game || game.over) return; game.over = true; game.spell = null;{extra} pane('');
    GameSfx.play('end'); hud(0); draw();
    MQ.result(ID, {c['pts']}, {c['detail']});
  }}
""" + s[j:]
    # 暫停
    sub(r'data-%s="quit">✕</button>' % c['a'], 'data-%s="quit" aria-label="暫停">⏸</button>' % c['a'])
    sub(r"    if \(a === 'quit'\) \{\n.*?\n      close\(\);\n    \}", "    if (a === 'quit') { if (game && !game.over) MQ.pause(); else close(); }", re.S)
    if name == 'dino':
        sub(r'<small>Turn your phone sideways</small></div>', '<small>Turn your phone sideways</small><button class="btn" data-wd="leave" style="margin-top:18px">先離開</button></div>')
        sub(r"    if \(a === 'close'\) close\(\);", "    if (a === 'close') close();\n    if (a === 'leave') { if (game && !game.over) MQ.leave(); else close(); }")
    sub(r'return \{ id: ID, need: NEED, card, bestText, open, close, _t \};',
        f"return {{ id: ID, open, close, end, again: () => {c['again']}, get game() {{ return game; }}, get pts() {{ return game ? {c['pts']} : 0; }}, get playing() {{ return !!(root && root.classList.contains('show')); }}, _t }};")
    for bad in ('masteredCount', 'gameWeekBest', 'todayKey', 'saveLedger', 'afterPoints', 'points()', 'saveMeta', 'clockCheck', 'st.ledger', 'st.meta', '每週', 'confirm('):
        assert bad not in s, f'{name}: 還有 {bad}'
    (HERE / 'games' / f'{name}.js').write_text(f'// 由 src/build_games.py 從 english-island/games/{name}.js 產生，不要直接改這個檔\n' + s, encoding='utf8')
    print('ok', name, len(s))
for n, c in G.items(): build(n, c)
# 音效：多一個 hold()，暫停時音樂一起停
s = (SRC / 'sfx.js').read_text(encoding='utf8')
for a, b in (("if (document.hidden) ac.suspend()", "if (document.hidden || held) ac.suspend()"), ("  const MUS_VOL = 0.5;", "  const MUS_VOL = 0.5;\n  let held = false;\n  function hold(h) { held = h; if (ac && mus) (h ? ac.suspend() : ac.resume()).catch(() => {}); }"), ("return { play, on,", "return { hold, play, on,")):
    assert s.count(a) == 1, a; s = s.replace(a, b)
(HERE / 'games' / 'sfx.js').write_text(s, encoding='utf8')
