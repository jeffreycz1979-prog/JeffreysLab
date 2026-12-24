#!/usr/bin/env python3
"""v2 班級分頁 → island-units.json（每班每單元的開放日）
規則（Jeffrey 2026/12/24）：上完一個單元的最後一堂課當天，開下一個單元；U1 從第一堂課開始。新升級的班級都用這套。

用法：python3 island-units.py <v2.json> [--check]
  v2.json＝{"分頁名": {"start": "2027-01-28", "values": [第1列, 第2列, 第3列, 第4列]}, …}
    values 照 Google Sheets 讀 A1:EZ4 的結果原樣放；start＝開課日（含年份，v2 只有月日）
  --check 只比對、不寫檔。只更新 v2.json 裡有的班，其他班保留。
v2 欄位：第 1 列單元「U1 (共6 Lessons)」（U＝單元、Ho＝Holiday；R 複習、Ac 活動不算單元）、第 2 列「01/28 (週四)」、第 4 列「L1 點名」
"""
import datetime, json, os, re, sys

HERE = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'island-units.json')

def key(tab):   # 115-2 THP06 → THP6；G2/THC7 → G2/THC7（跟 island-units.js 的 key 一樣）
    return re.sub(r'([A-Z])0+(?=\d)', r'\1', tab.strip().upper().split()[-1])

def dates(tab, start, values):
    head, day, tick = values[0], values[1], values[3]
    y, m0, d0 = map(int, start.split('-')); last_m, seen, prev = m0, [], None
    for i in range(5, len(day)):
        m = re.match(r'(\d{1,2})/(\d{1,2})', day[i] or '')
        if not m or not re.match(r'L\d+ 點名', tick[i] if i < len(tick) else ''): continue
        mo, dd = int(m[1]), int(m[2])
        if mo < last_m: y += 1
        last_m = mo; dt = datetime.date(y, mo, dd)
        if prev is None and dt != datetime.date(*map(int, start.split('-'))): sys.exit(f'{tab}：第一堂課 {dt} 和開課日 {start} 不同，請確認年份或 v2')
        if prev and dt <= prev: sys.exit(f'{tab}：日期沒有照順序（{prev} → {dt}），請看 v2')
        prev = dt
        u = re.match(r'(U\d+|Ho)', head[i] or '')
        if u: seen.append(('HOL' if u[1] == 'Ho' else u[1], dt))
    if not seen: sys.exit(f'{tab}：找不到單元')
    units = list(dict.fromkeys(u for u, _ in seen)); out = {units[0]: seen[0][1].isoformat()}
    for a, b in zip(units, units[1:]): out[b] = max(d for u, d in seen if u == a).isoformat()   # 前一單元最後一堂
    return {'tab': tab, 'start': start, 'open': out}

def main():
    src = json.load(open(sys.argv[1], encoding='utf-8')); old = json.load(open(HERE, encoding='utf-8')) if os.path.exists(HERE) else {'classes': {}}
    new = json.loads(json.dumps(old)); changed = False
    for tab, v in src.items():
        k, r = key(tab), dates(tab, v['start'], v['values'])
        if old['classes'].get(k) != r: changed = True; print('有變:', k, json.dumps(r['open']))
        else: print('沒變:', k)
        new['classes'][k] = r
    if changed and '--check' not in sys.argv:
        new['說明'] = '各班單元開放日，由 island-units.py 從 v2 產生，不要手改。沒列在這裡的班照各島原本的開放設定。'
        new['updated'] = datetime.date.today().isoformat()
        json.dump(new, open(HERE, 'w', encoding='utf-8'), ensure_ascii=False, indent=1); print('已寫入', HERE)
main()
