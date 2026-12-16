# THC10 Unit 5 題庫（測試島用）：課本 Vocabulary C01＋Grammar C02（These and Those、Wish、Embedded Questions、Phrasal Verbs）
# 產生：python3 thc10.py ../thc10.csv
# 欄位：單字 | 類型 | 詞性 | 中文 | 英文定義（課本手寫的同義說明） | 例句 | 例句中文 | 關鍵字
# 類型：單字／片語／句子。遊戲的拼字題：片語、句子只拼「關鍵字」——關鍵字欄空白就自動挑最長的字；
#       文法句子手動指定關鍵字＝文法重點（例：These priests are richer than ____ priests. → those）
# 單元：U5（課本 Unit 5）＋ HOL（Holiday Unit：Earth Day，2026/12/16 加）；測試島九款遊戲不分單元，兩個單元的字一起出
import csv, sys

V = [
  # ── Verb Phrases ──
  ('read a magazine article', '片語', 'v.', '讀雜誌文章', '', 'I read a magazine article about Japan.', '我讀了一篇關於日本的雜誌文章。', ''),
  ('buy a travel guide', '片語', 'v.', '買旅遊指南', '', 'We bought a travel guide before the trip.', '我們在旅行前買了一本旅遊指南。', 'travel'),
  ('arrange a trip', '片語', 'v.', '安排旅行', 'plan a trip', 'Mom arranged a trip to Tainan.', '媽媽安排了一趟台南之旅。', ''),
  ('cancel a trip', '片語', 'v.', '取消旅行', '', 'We canceled the trip because of the typhoon.', '因為颱風，我們取消了旅行。', ''),
  ('go abroad', '片語', 'v.', '出國', 'travel to another country', 'My aunt goes abroad every summer.', '我阿姨每年夏天都出國。', ''),
  ('travel a long distance', '片語', 'v.', '長途旅行', 'travel far', 'Birds travel a long distance in winter.', '鳥在冬天會長途飛行。', ''),
  ('own a company', '片語', 'v.', '擁有一間公司', 'own a business', 'His father owns a company in Taipei.', '他爸爸在台北擁有一間公司。', ''),
  ('sell jewelry', '片語', 'v.', '賣珠寶', '', 'The woman sells jewelry at the night market.', '那位女士在夜市賣珠寶。', ''),
  ('bargain with a vendor', '片語', 'v.', '跟小販討價還價', '', 'Dad bargained with a vendor for a cheaper price.', '爸爸跟小販殺價想買便宜一點。', ''),
  ('pay in cash', '片語', 'v.', '付現金', '', 'Can I pay in cash?', '我可以付現金嗎？', ''),
  ('carry luggage', '片語', 'v.', '提行李', '', 'He helped me carry my luggage.', '他幫我提行李。', ''),
  ('stamp a passport', '片語', 'v.', '在護照上蓋章', '', 'The officer stamped my passport.', '海關人員在我的護照上蓋了章。', ''),
  ('send a postcard', '片語', 'v.', '寄明信片', 'mail a postcard', 'I sent a postcard to my grandma.', '我寄了一張明信片給奶奶。', ''),
  ('force (someone) to ...', '片語', 'v.', '強迫（某人）做…', 'make (someone) do something', 'The rain forced us to stay home.', '下雨讓我們不得不待在家。', ''),
  ('slow (someone) down', '片語', 'v.', '讓（某人）慢下來', '', 'The heavy bag slowed him down.', '那個很重的包包讓他走得很慢。', ''),
  ('see a funeral', '片語', 'v.', '看見葬禮', '', 'We saw a funeral near the temple.', '我們在廟附近看到一場葬禮。', ''),
  # ── Nouns ──
  ('a tour guide', '片語', 'n.', '導遊（人）', 'a person who shows visitors around', 'The tour guide told us a funny story.', '導遊跟我們說了一個好笑的故事。', 'tour'),
  ('priests', '單字', 'n.', '神父；祭司（複數）', '', 'The priests are walking to the church.', '神父們正走向教堂。', ''),
  ('an owner', '片語', 'n.', '擁有者；老闆', '', 'Is she the owner of the shop?', '她是這家店的老闆嗎？', ''),
  ('a modest judge', '片語', 'n.', '謙虛的法官', '', 'The modest judge never talks about himself.', '那位謙虛的法官從不談論自己。', 'judge'),
  # ── Adjectives ──
  ('on schedule', '片語', 'adj.', '準時；照預定時間', 'on time', 'The train left on schedule.', '火車準時開走了。', ''),
  ('homesick', '單字', 'adj.', '想家的', 'missing home', 'Kevin felt homesick on his first night at camp.', 'Kevin 營隊第一晚很想家。', ''),
  ('grateful', '單字', 'adj.', '感激的', 'thankful', 'I am grateful for your help.', '我很感謝你的幫忙。', ''),
  ('disappointed', '單字', 'adj.', '失望的', 'feeling let down', 'She was disappointed when the trip was canceled.', '旅行取消時她很失望。', ''),
  # ── 圖片標籤 ──
  ('magazines', '單字', 'n.', '雜誌（複數）', '', 'There are many magazines on the table.', '桌上有很多雜誌。', ''),
  ('articles', '單字', 'n.', '文章（複數）', '', 'I read two articles about space.', '我讀了兩篇關於太空的文章。', ''),
  ('luggage', '單字', 'n.', '行李（不可數）', '', 'How much luggage do you have?', '你有多少行李？', ''),
  ('passport', '單字', 'n.', '護照', '', "Don't forget your passport!", '別忘了你的護照！', ''),
  ('postcards', '單字', 'n.', '明信片（複數）', '', 'She bought three postcards in New York.', '她在紐約買了三張明信片。', ''),
  ('jewelry', '單字', 'n.', '珠寶（不可數）', '', 'This jewelry is very expensive.', '這些珠寶非常貴。', ''),
  ('tour', '單字', 'n.', '旅遊；參觀行程', '', 'We went on a tour of the old city.', '我們參加了老城區的導覽行程。', ''),
  ('a travel guide', '片語', 'n.', '旅遊指南（書）', 'a book about a place for travelers', 'The travel guide shows the best restaurants.', '這本旅遊指南列出最好的餐廳。', 'travel'),
]

G = [
  # ── These and Those ──
  ('these', '單字', 'pron.', '這些（近的，複數）', 'this → these', 'These cookies are mine.', '這些餅乾是我的。', ''),
  ('those', '單字', 'pron.', '那些（遠的，複數）', 'that → those', 'Those plants are healthier.', '那些植物比較健康。', ''),
  ('These priests are richer than those priests.', '句子', '文法', '這些神父比那些神父有錢。', 'these and those', '', '', 'those'),
  ('Those clerks are lazier than these clerks.', '句子', '文法', '那些店員比這些店員懶惰。', 'these and those', '', '', 'these'),
  ('Those plants are healthier than these plants.', '句子', '文法', '那些植物比這些植物健康。', 'these and those', '', '', 'those'),
  # ── Wish ──
  ('wish', '單字', 'v.', '希望（不是事實的願望）', 'wish + past tense / past perfect tense', 'I wish I were taller.', '我希望我更高一點。', ''),
  ('The tour guide wishes he were a cook.', '句子', '文法', '導遊希望自己是廚師。', 'wish + past tense', '', '', 'were'),
  ('The woman in the wheelchair wishes that the nurse would slow down.', '句子', '文法', '坐輪椅的女士希望護士能慢一點。', 'wish + past tense', '', '', 'would'),
  ('Becky wishes she had brought her comic books.', '句子', '文法', 'Becky 希望她當時有帶漫畫書。', 'wish + past perfect tense', '', '', 'brought'),
  ("Who wishes that he hadn't eaten such a big lunch?", '句子', '文法', '誰希望他剛才沒吃那麼多午餐？', 'wish + past perfect tense', '', '', 'eaten'),
  # ── Embedded Questions ──
  ('Tim asked when Dad called.', '句子', '文法', 'Tim 問爸爸什麼時候打過電話。（間接問句）', 'indirect question', '', '', 'when'),
  ('Tim forgot when Dad called.', '句子', '文法', 'Tim 忘記爸爸什麼時候打過電話。（嵌入問句）', 'embedded question', '', '', 'forgot'),
  ('Do you know where my pencil is?', '句子', '文法', '你知道我的鉛筆在哪裡嗎？', 'embedded question in a question', '', '', 'where'),
  ('Does she remember why he canceled the trip?', '句子', '文法', '她記得他為什麼取消旅行嗎？', 'embedded question in a question', '', '', 'remember'),
  ('The happy kid is wondering where the restroom is.', '句子', '文法', '那個開心的小孩在想廁所在哪裡。', 'embedded question', '', '', 'wondering'),
  ('Susie wanted to know whether/if the woman is the owner.', '句子', '文法', 'Susie 想知道那位女士是不是老闆。', 'whether/if (or not)', '', '', 'whether'),
  ("The clerk can't remember whether/if he knows the priests.", '句子', '文法', '店員想不起來他認不認識那些神父。', 'whether/if (or not)', '', '', 'knows'),
  ('Could you tell me what time it is?', '句子', '文法', '你可以告訴我現在幾點嗎？', 'polite embedded question', '', '', 'what'),
  # ── Phrasal Verbs（up ↔ down 反義） ──
  ('come up', '片語', 'v.', '上來（↔ go down）', '', 'Come up to the second floor!', '上來二樓！', ''),
  ('go down', '片語', 'v.', '下去（↔ come up）', '', 'Go down the stairs slowly.', '慢慢走下樓梯。', ''),
  ('come down', '片語', 'v.', '下來（↔ go up）', '', 'Come down from the tree!', '從樹上下來！', ''),
  ('go up', '片語', 'v.', '上去（↔ come down）', '', 'Prices go up every year.', '價格每年都上漲。', ''),
  ('fall down', '片語', 'v.', '跌倒（↔ get up）', '', 'The boy fell down on the ice.', '男孩在冰上跌倒了。', ''),
  ('get up', '片語', 'v.', '起來；起床（↔ fall down）', '', 'I get up at seven.', '我七點起床。', ''),
  ('speed up', '片語', 'v.', '加速（↔ slow down）', 'move faster', 'The car sped up on the highway.', '車子在高速公路上加速。', ''),
  ('slow down', '片語', 'v.', '慢下來（↔ speed up）', 'move more slowly', 'Please slow down. I can\'t keep up.', '請慢一點，我跟不上。', ''),
  ('warm up', '片語', 'v.', '變暖；暖身（↔ cool down）', 'something gets warmer', 'Let\'s warm up before we run.', '跑步前我們先暖身。', ''),
  ('cool down', '片語', 'v.', '變涼；冷靜下來（↔ warm up）', 'something gets cooler', 'Wait for the soup to cool down.', '等湯涼一點。', ''),
]

# ═══ THC10 Holiday Unit（Earth Day，Unit 6 之後、大考後上）2026/12/16 ═══
# 課本 Vocabulary C28＋Grammar C29（How can we ...? by Ving／so that）＋Conversation C30＋Reading C32（Earth Day）
# 在島上是另一座塔，單元代碼 HOL（島上代碼位置只放得下約 3 個字母）；ID 沿用 T10-U10-xxx 不改（學生進度靠 ID 對應），U5 的 ID 也不動
H = [
  # ── Verb Phrases ──
  ('conserve energy', '片語', 'v.', '節約能源', 'use less energy', 'Turn off the lights to conserve energy.', '關燈來節約能源。', 'conserve'),
  ('conserve water', '片語', 'v.', '節約用水', 'use less water', 'We can conserve water by taking short showers.', '我們可以洗快一點的澡來節約用水。', 'conserve'),
  ('reduce pollution', '片語', 'v.', '減少污染', 'decrease pollution', 'Riding a bike helps reduce pollution.', '騎腳踏車有助於減少污染。', 'pollution'),
  ('reduce waste', '片語', 'v.', '減少垃圾', 'make less trash', 'We can reduce waste by reusing paper.', '我們可以重複使用紙張來減少垃圾。', 'waste'),
  ('improve the environment around us', '片語', 'v.', '改善我們周遭的環境', 'make the place we live better', 'Planting trees can improve the environment around us.', '種樹可以改善我們周遭的環境。', 'environment'),
  ('improve our quality of life', '片語', 'v.', '提升我們的生活品質', 'make our lives better', 'Clean air can improve our quality of life.', '乾淨的空氣能提升我們的生活品質。', 'quality'),
  ('reuse paper', '片語', 'v.', '重複使用紙張', 'use paper again', 'I reuse paper to make gift boxes.', '我重複使用紙張來做禮物盒。', 'reuse'),
  ('eat with reusable chopsticks', '片語', 'v.', '用環保筷吃飯', '', 'I always eat with reusable chopsticks at school.', '我在學校都用環保筷吃飯。', 'reusable'),
  ('use recycling bins', '片語', 'v.', '使用資源回收桶', '', 'Please use recycling bins for cans and bottles.', '鋁罐和瓶子請丟資源回收桶。', 'recycling'),
  ('pick up litter', '片語', 'v.', '撿垃圾', 'collect trash', 'We picked up litter on the beach.', '我們在海邊撿垃圾。', 'litter'),
  ('ride electric scooters', '片語', 'v.', '騎電動機車', '', 'Many people in Taipei ride electric scooters.', '台北很多人騎電動機車。', 'electric'),
  ('create less noise', '片語', 'v.', '少製造噪音', 'make less noise', 'Please create less noise in the library.', '在圖書館請少製造噪音。', 'noise'),
  # ── 圖片標籤＋Extra Vocabulary ──
  ('waste', '單字', 'n.', '垃圾；廢棄物', 'trash', 'There is a lot of waste in the landfill.', '掩埋場裡有很多垃圾。', ''),
  ('pollution', '單字', 'n.', '污染', '', 'Air pollution can make people sick.', '空氣污染會讓人生病。', ''),
  ('recycle', '單字', 'v.', '回收', '', 'We recycle paper, glass, plastic and metal.', '我們回收紙、玻璃、塑膠和金屬。', ''),
  ('reusable', '單字', 'adj.', '可重複使用的', 'able to be used again', 'A canvas bag is reusable.', '帆布袋可以重複使用。', ''),
  ('disposable', '單字', 'adj.', '用完就丟的；拋棄式的', 'used one time and then thrown away', 'Paper plates and plastic cups are disposable.', '紙盤和塑膠杯是用完就丟的。', ''),
  ('an electric car', '片語', 'n.', '電動車', '', "An electric car doesn't use gas.", '電動車不用汽油。', 'electric'),
  ('clothesline', '單字', 'n.', '曬衣繩', '', 'Mom hangs the shirts on the clothesline.', '媽媽把襯衫掛在曬衣繩上。', ''),
  ('faucet', '單字', 'n.', '水龍頭', '', 'Turn off the faucet when you brush your teeth.', '刷牙時要關掉水龍頭。', ''),
  ('a canvas bag', '片語', 'n.', '帆布袋', '', 'I take a canvas bag to the supermarket.', '我帶帆布袋去超市。', 'canvas'),
  ('an air conditioner', '片語', 'n.', '冷氣機', '', 'Our air conditioner uses a lot of energy.', '我們家的冷氣很耗電。', 'conditioner'),
  # ── Conversation ──
  ('mess', '單字', 'n.', '一團亂；髒亂', '', 'Look at this mess!', '看看這一團亂！', ''),
  ('mad', '單字', 'adj.', '生氣的', 'angry', 'It makes me so mad when people litter.', '有人亂丟垃圾讓我很生氣。', ''),
  ('litter', '單字', 'v.', '亂丟垃圾', 'throw trash on the ground', "Please don't litter in the park.", '請不要在公園亂丟垃圾。', ''),
  ('litterbug', '單字', 'n.', '亂丟垃圾的人', 'a person who litters', 'The litterbug left a chips bag on the path.', '那個亂丟垃圾的人把洋芋片袋子丟在步道上。', ''),
  ('inconsiderate', '單字', 'adj.', '不替別人著想的', 'not thinking about other people', 'People who litter are inconsiderate.', '亂丟垃圾的人很不替別人著想。', ''),
  ('clean up this mess', '片語', 'v.', '把這團髒亂清乾淨', '', 'We can clean up this mess ourselves.', '我們可以自己把這團髒亂清乾淨。', 'clean'),
  # ── Reading：Earth Day ──
  ('Earth Day', '片語', 'n.', '地球日（每年 4 月 22 日）', '', 'Earth Day is celebrated on April 22.', '地球日在 4 月 22 日慶祝。', 'earth'),
  ('celebrate', '單字', 'v.', '慶祝', '', 'People in more than 175 countries celebrate Earth Day.', '超過 175 個國家的人慶祝地球日。', ''),
  ('planet', '單字', 'n.', '行星（指地球）', '', 'We should be grateful for the planet we live on.', '我們應該感謝我們住的這顆星球。', ''),
  ('environment', '單字', 'n.', '環境', '', 'We need to protect the environment.', '我們需要保護環境。', ''),
  ('protect', '單字', 'v.', '保護', 'keep safe', 'Senator Nelson wanted to protect the environment from pollution.', '尼爾森參議員想保護環境不受污染。', ''),
  ('senator', '單字', 'n.', '參議員', '', 'Earth Day was started by an American senator.', '地球日是一位美國參議員發起的。', ''),
  ('landfill', '單字', 'n.', '垃圾掩埋場', 'a place where garbage is dumped', 'The landfills were becoming full.', '垃圾掩埋場快要滿了。', ''),
  ('garbage', '單字', 'n.', '垃圾', 'trash', 'Almost all the garbage was dumped into landfills.', '幾乎所有垃圾都被倒進掩埋場。', ''),
  ('chemicals', '單字', 'n.', '化學物質（複數）', '', 'Chemicals from the landfills got into the water people drank.', '掩埋場的化學物質跑進人們喝的水裡。', ''),
  ('an oil spill', '片語', 'n.', '漏油事件', 'oil that spills into the ocean', 'The oil spill killed thousands of fish and birds.', '漏油事件害死了成千上萬的魚和鳥。', 'spill'),
  ('pollute', '單字', 'v.', '污染', 'make dirty', 'Companies were polluting the air, water and land.', '公司在污染空氣、水和土地。', ''),
  ('stricter laws', '片語', 'n.', '更嚴格的法律', '', 'People asked the government to make stricter laws.', '人們要求政府訂更嚴格的法律。', 'stricter'),
  ('reduce, reuse and recycle', '片語', 'v.', '減量、重複使用、回收（3R）', "the three R's", 'Almost everyone knows about reduce, reuse and recycle.', '幾乎每個人都知道減量、重複使用和回收。', 'reuse'),
  ('natural resources', '片語', 'n.', '自然資源', 'things from nature that people use', 'Coal, oil and gas are natural resources.', '煤、石油和天然氣都是自然資源。', 'resources'),
  ('nonrenewable', '單字', 'adj.', '不可再生的', 'one day we may run out of it', 'Coal, oil and gas are nonrenewable.', '煤、石油和天然氣是不可再生的。', ''),
  ('run out of', '片語', 'v.', '用完；耗盡', '', 'One day we may run out of oil.', '總有一天我們可能會把石油用光。', 'run'),
  # ── Grammar：How can we ...? by Ving ──
  ('How can we reduce waste? We can reduce waste by reusing paper.', '句子', '文法', '我們要怎麼減少垃圾？我們可以重複使用紙張來減少垃圾。', 'How can we (verb) (object)? by + V-ing', '', '', 'reusing'),
  ("He can conserve water by turning it off while he's brushing his teeth.", '句子', '文法', '他可以在刷牙時把水關掉來節約用水。', 'by + V-ing', '', '', 'turning'),
  ('We can conserve energy by drying clothes on a clothesline.', '句子', '文法', '我們可以把衣服晾在曬衣繩上來節約能源。', 'by + V-ing', '', '', 'drying'),
  ('We can reduce waste by eating with reusable chopsticks.', '句子', '文法', '我們可以用環保筷吃飯來減少垃圾。', 'by + V-ing', '', '', 'eating'),
  ('We can reduce pollution by riding electric scooters.', '句子', '文法', '我們可以騎電動機車來減少污染。', 'by + V-ing', '', '', 'riding'),
  # ── Grammar：so that ──
  ("Take your own bag so that you don't have to buy one.", '句子', '文法', '自己帶袋子，這樣你就不用買一個。', 'so that（不用加逗號）', '', '', 'that'),
  ("Take your own bag so you don't have to buy one.", '句子', '文法', '自己帶袋子，這樣你就不用買。', 'so that 可以簡寫成 so', '', '', 'so'),
  ("We should turn off lights when we aren't using them so that we can conserve energy.", '句子', '文法', '不用燈的時候應該關燈，這樣才能節約能源。', 'so that', '', '', 'that'),
  ('Tim brought an extra bag so that he can pick up litter.', '句子', '文法', 'Tim 多帶了一個袋子，這樣他就可以撿垃圾。', 'so that', '', '', 'extra'),
  ('We should create less noise so that we can improve the environment around us.', '句子', '文法', '我們應該少製造噪音，這樣才能改善周遭的環境。', 'so that', '', '', 'improve'),
  ("There isn't a recycling bin in the park, so people throw plastic bottles into the trash.", '句子', '文法', '公園裡沒有回收桶，所以大家把塑膠瓶丟進垃圾桶。', 'so（連接兩個句子，要加逗號）', '', '', 'so'),
]

def main(out):
  with open(out, 'w', newline='', encoding='utf-8') as f:
    wr = csv.writer(f)
    wr.writerow(['ID', '單字', '類型', '詞性', '音標', '中文', '英文定義', '例句', '例句中文', '教材', '單元', '課次', 'CEFR', '狀態', '備註', '開放', '關鍵字'])
    n = 0
    for part, rows in (('V', V), ('G', G)):
      for (w, t, pos, zh, d, ex, exzh, key) in rows:
        n += 1
        wr.writerow([f'T10-{n:03d}', w, t, pos, '', zh, d, ex, exzh, 'THC10', 'U5', '', '', '', '', '', key])
    for i, (w, t, pos, zh, d, ex, exzh, key) in enumerate(H, 1):
      n += 1
      wr.writerow([f'T10-U10-{i:03d}', w, t, pos, '', zh, d, ex, exzh, 'THC10', 'HOL', '', '', '', '', '', key])
  print(out, n, '筆')

if __name__ == '__main__':
  main(sys.argv[1] if len(sys.argv) > 1 else '../thc10.csv')
