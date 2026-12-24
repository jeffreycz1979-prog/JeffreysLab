# Level 7 內容來源

- `words.py` → 產生 `../words.csv`（單字範圍對齊 Tree House 7：U1–U6 各 24 個、Holiday 12 個；例句原創）
- `grammar.py` → 產生 `../grammar.json`（文法小卡與題目、發音、句型教學頁 lessons.py、會話站 talk.py）

改內容時改這兩個檔，再執行：

```
python3 words.py ../words.csv
python3 grammar.py ../grammar.json
```

開放單元：`words.py` 的 `OPEN`（一單元一單元開，目前 U1）。

句型教學頁（圖解、公式、上色例句）：`lessons.py`，由 `grammar.py` 一起寫進 grammar.json 的 `lessons`。
