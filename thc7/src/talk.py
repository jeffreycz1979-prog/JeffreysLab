# Level 7 會話站（grammar.json 的 talk）：會話全部原創（人物 Leo、姊姊 Mia、家人、小狗 Cookie），文法點對齊單元
#   scene  情境 [中文, 英文]；lines [角色, 英文, 中文]；phrases 重點句 [英文, 中文, 什麼時候用]；build 句子重組
#   Q  會話題：會進「句型練習」和「挑戰」（每次挑戰至少 1 題）
#      R＝聽一句選回應（只在挑戰出）、F＝聽會話句填空、C＝選擇、O＝排句子。正確答案一律寫第一個
def T(scene, lines, phrases, build):
    return {'scene': scene, 'lines': [list(x) for x in lines], 'phrases': [list(x) for x in phrases], 'build': build}
def R(q, opts, tip): return {'type': 'reply', 'q': q, 'opts': opts, 'a': 0, 'tip': tip, 'talk': 1}
def F(say, gap, wrong, tip): return {'type': 'lfill', 'say': say, 'q': say.replace(gap, '___', 1), 'opts': [gap] + wrong, 'a': 0, 'tip': tip, 'talk': 1}
def C(q, opts, tip): return {'type': 'choice', 'q': q, 'opts': opts, 'a': 0, 'tip': tip, 'talk': 1}
def O(s, tip): return {'type': 'order', 'words': s.split(' '), 'tip': tip, 'talk': 1}

TALK, TALKQ = {}, {}
TALK['U1'] = T(['Leo 的綠色石膏', "Leo's Green Cast"], [
  ('Doctor', 'Hi, Leo. What happened to your arm?', '嗨，Leo。你的手臂怎麼了？'),
  ('Leo', 'I was racing my sister, and my bike crashed into a trash can.', '我在跟姊姊比賽騎車，結果撞上垃圾桶。'),
  ('Doctor', 'Ouch! Does it hurt?', '好痛喔！會痛嗎？'),
  ('Leo', 'Yes, it hurts a lot. Is my arm broken?', '會，很痛。我的手臂斷了嗎？'),
  ('Doctor', "I'm afraid so. You need a cast. But you only have a small bump on your head. Good thing you wore your helmet!", '恐怕是的。你需要打石膏。不過你頭上只腫了一個小包。還好你有戴安全帽！'),
  ('Mia', 'Does he get to pick the color of his cast?', '他可以選石膏的顏色嗎？'),
  ('Doctor', 'Sure! We have blue, green, and pink.', '當然！我們有藍色、綠色和粉紅色。'),
  ('Leo', 'Green, please! Can I still go to summer camp next week?', '我要綠色！我下星期還能去夏令營嗎？'),
  ('Doctor', "Yes, but you aren't supposed to get the cast wet. No swimming!", '可以，但石膏不能弄濕。不准游泳喔！'),
  ('Leo', 'Oh, no! I enjoy swimming the most!', '噢，不！我最喜歡游泳了！'),
  ('Mia', "Don't worry. You can spend the whole week telling everyone about your crash!", '別擔心。你可以花一整個星期跟大家講你撞車的事！'),
], [
  ('What happened', '發生什麼事', '看到別人受傷或有狀況時問'),
  ("I'm afraid so.", '恐怕是的', '要說壞消息時，比較溫和的「是」'),
  ('Good thing', '還好……', '覺得幸運的時候用'),
  ("Don't worry.", '別擔心', '安慰別人'),
], ['Is my arm broken?', 'Does he get to pick the color?', 'We have blue, green, and pink.', 'I enjoy swimming the most!'])
TALKQ['U1'] = [
  R('What happened to your arm?', ['My bike crashed into a trash can.', 'I like the green one.', "I'll go next week."], 'What happened…? 問「發生什麼事」'),
  R('Is my arm broken?', ["I'm afraid so. You need a cast.", 'We have blue, green, and pink.', 'I enjoy swimming the most.'], "I'm afraid so.＝恐怕是的"),
  R('Can I still go to summer camp?', ["Yes, but don't get the cast wet.", 'My bike is over there.', 'It hurts a lot.'], 'Can I…? 用 Yes 或 No 回答'),
  F("You aren't supposed to get the cast wet.", 'supposed', ['surprised', 'suppose'], "aren't supposed to＝不應該"),
  F('I enjoy swimming the most!', 'swimming', ['swim', 'singing'], 'enjoy ＋ V-ing'),
  C('Does he get to ___ the color of his cast?', ['pick', 'picks', 'picking'], 'get to ＋ 原形動詞'),
  C('You can spend the whole week ___ your story.', ['telling', 'tell', 'to tell'], 'spend ＋ 時間 ＋ V-ing'),
  O('Does he get to pick the color?', 'Does ＋ 主詞 ＋ get to ＋ 原形動詞'),
]
TALK['U2'] = T(['戴大帽子的投手', 'The Pitcher in the Big Cap'], [
  ('Coach', 'Hi, Leo! Is your arm better?', '嗨，Leo！你的手臂好一點了嗎？'),
  ('Leo', 'Yes! The cast is off. Will I be able to play on Saturday?', '好了！石膏拆掉了。我星期六能上場嗎？'),
  ('Coach', "Maybe. Let's practice swinging the bat first.", '也許可以。我們先練習揮棒。'),
  ('Leo', 'Oh, no! I missed again.', '噢，不！我又沒打到。'),
  ('Coach', "Keep your eye on the ball, and don't step away from home plate.", '眼睛看著球，不要從本壘板走開。'),
  ('Leo', "Who is the girl who is wearing the big cap? I can't see her face.", '戴大帽子的那個女孩是誰？我看不到她的臉。'),
  ('Coach', "Don't you know? That's our best pitcher. She's your sister!", '你不知道嗎？那是我們最棒的投手。她是你姊姊！'),
  ('Mia', 'Hi, Leo! Are you afraid of the ball?', '嗨，Leo！你怕球嗎？'),
  ('Leo', "No way! Continue throwing, Mia. I'm ready!", '才不怕！Mia，繼續投。我準備好了！'),
  ('Mia', 'OK. Here it comes! Wow, you hit it!', '好。球來了！哇，你打到了！'),
  ('Coach', 'Good job, Leo! Now our team has a new batter.', '做得好，Leo！現在我們隊上有新的打擊手了。'),
], [
  ('Keep your eye on the ball', '眼睛看著球', '打球時提醒別人專心看球'),
  ('No way!', '才不會！', '很強烈地說「不」'),
  ("I'm ready!", '我準備好了！', '可以開始的時候說'),
  ('Here it comes!', '來了！', '東西正朝你過來的時候說'),
], ['Is your arm better?', 'Will I be able to play?', 'Are you afraid of the ball?', 'Now our team has a new batter.'])
TALKQ['U2'] = [
  R('Will I be able to play on Saturday?', ["Maybe. Let's practice first.", 'She is wearing a big cap.', 'The cast is green.'], 'Will I be able to…?＝我將能夠……嗎？'),
  R('Who is the girl who is wearing the big cap?', ["She's your sister!", 'It was last Saturday.', 'I missed the ball again.'], 'Who…? 問「誰」'),
  R('Are you afraid of the ball?', ["No way! I'm ready!", "It's on the bench.", 'She throws really hard.'], 'Are you…? 用 Yes／No 的意思回答'),
  F("Let's practice swinging the bat first.", 'swinging', ['swing', 'singing'], 'practice ＋ V-ing'),
  F('Will I be able to play on Saturday?', 'able', ['about', 'ready'], 'be able to＝能夠'),
  C('Who is the girl ___ is wearing the big cap?', ['who', 'where', 'what'], '說明「哪一個人」用 who'),
  C('I\'m ready! Please continue ___.', ['throwing', 'throw', 'threw'], 'continue ＋ V-ing'),
  O('Will I be able to play on Saturday?', 'Will ＋ 主詞 ＋ be able to ＋ 原形動詞'),
]
TALK['U3'] = T(['越來越厲害', 'Better and Better'], [
  ('Grandpa', 'Hi, Mia! How do you like playing basketball?', '嗨，Mia！妳覺得打籃球怎麼樣？'),
  ('Mia', "I think it's exciting! I'm getting better and better at shooting.", '我覺得很刺激！我投籃越來越厲害了。'),
  ('Grandpa', "That's great! How about you, Leo?", '太棒了！Leo，那你呢？'),
  ('Leo', "I think it's tiring. My ball never goes in the basket.", '我覺得很累。我的球從來沒進過籃框。'),
  ('Mia', "Don't give up, Leo. I can teach you how to play.", 'Leo，別放棄。我可以教你怎麼打。'),
  ('Leo', 'OK. What should I do first?', '好。我應該先做什麼？'),
  ('Mia', 'Stand near the basket. Bend your knees, look up, and shoot!', '站在籃框附近。彎膝蓋、往上看，然後投籃！'),
  ('Leo', 'It went in! Did you see that, Grandpa?', '進了！爺爺，你有看到嗎？'),
  ('Grandpa', 'I did! You two are getting stronger and stronger.', '看到了！你們兩個越來越強了。'),
  ('Leo', "I can't wait to play in a real game!", '我等不及要打真正的比賽了！'),
  ('Mia', 'Our next game is on Sunday. Will you come, Grandpa?', '我們下一場比賽在星期天。爺爺，你會來嗎？'),
  ('Grandpa', "Of course! I'll bring the snacks.", '當然！我會帶點心去。'),
], [
  ('How about you', '那你呢', '說完一個人，換問另一個人'),
  ("Don't give up", '別放棄', '鼓勵別人繼續試'),
  ('It went in!', '進了！', '球進籃框或球門時說'),
  ("I can't wait to", '我等不及要……', '非常期待一件事'),
], ['How do you like playing basketball?', 'I can teach you how to play.', 'What should I do first?', "I can't wait to play!"])
TALKQ['U3'] = [
  R('How do you like playing basketball?', ["I think it's exciting!", 'On Sunday morning.', 'It went in the basket.'], 'How do you like…? 問「你覺得……怎麼樣」'),
  R('What should I do first?', ['Stand near the basket.', "I think it's tiring.", 'Yes, I saw it.'], '問「先做什麼」→ 回答一個動作'),
  R('Will you come to our game?', ["Of course! I'll bring the snacks.", 'It was a great shot.', "I'm getting stronger."], 'Will you…? 用 Of course／Sorry 回答'),
  F("I'm getting better and better at shooting.", 'better and better', ['bigger and bigger', 'worse and worse'], '聽清楚 better and better（越來越好）'),
  F("I can't wait to play in a real game!", "can't wait", ["can't want", "won't wait"], "can't wait to＝等不及要"),
  C('You two are getting stronger and ___.', ['stronger', 'strong', 'strongest'], 'get ＋ 比較級 and 比較級'),
  C('How do you like ___ basketball?', ['playing', 'play', 'played'], 'like ＋ V-ing'),
  O("I can't wait to play in a real game!", "can't wait to ＋ 原形動詞"),
]
TALK['U4'] = T(['麵粉小偷', 'The Flour Thief'], [
  ('Dad', "Let's make pancakes! Mia, where's the bag of flour?", '我們來做鬆餅吧！Mia，那袋麵粉在哪裡？'),
  ('Mia', "It's in the pantry, on the shelf where the jam is.", '在儲藏室，放果醬的那個架子上。'),
  ('Leo', 'I just looked there. I only found a can of soup.', '我剛剛看過了。我只找到一罐湯。'),
  ('Dad', "That's strange. I bought a big bag yesterday.", '好奇怪。我昨天買了一大袋。'),
  ('Mia', 'Look! There is white powder on the floor.', '你們看！地上有白色的粉。'),
  ('Leo', 'I think we should follow it!', '我覺得我們應該跟著它走！'),
  ('Mia', 'It goes to the room where Cookie sleeps.', '它一直到 Cookie 睡覺的房間。'),
  ('Leo', 'Cookie! You look like a little snowman!', 'Cookie！你看起來像個小雪人！'),
  ('Dad', 'Bad dog! The bag is already empty.', '壞狗狗！袋子已經空了。'),
  ('Mia', 'Dad, I think you should go to the store.', '爸爸，我覺得你應該去一趟商店。'),
  ('Dad', "You're right. We can make pancakes later.", '妳說得對。我們可以晚點再做鬆餅。'),
  ('Leo', "Please come back soon. I'm hungry!", '請快點回來。我餓了！'),
], [
  ("That's strange.", '好奇怪', '事情和你想的不一樣時說'),
  ('I think we should', '我覺得我們應該……', '提出建議'),
  ('You look like', '你看起來像……', '說一個人像什麼'),
  ("You're right.", '你說得對', '同意別人'),
], ['I just looked there.', 'I think we should follow it!', 'The bag is already empty.', 'We can make pancakes later.'])
TALKQ['U4'] = [
  R("Where's the bag of flour?", ["It's on the shelf where the jam is.", 'I bought it yesterday.', 'It looks like a snowman.'], "Where's…? 問「在哪裡」"),
  R('I think you should go to the store.', ["You're right. I'll go now.", "It's a can of soup.", 'Cookie sleeps there.'], '別人提出建議 → 同意或不同意'),
  R('There is white powder on the floor.', ["That's strange. Let's follow it.", 'I like the red one.', "No, I'm not hungry."], '聽到奇怪的事 → That\'s strange.'),
  F('The bag is already empty.', 'already', ['almost', 'only'], 'already＝已經'),
  F('We can make pancakes later.', 'later', ['letter', 'soon'], 'later＝晚一點'),
  C('It goes to the room ___ Cookie sleeps.', ['where', 'who', 'what'], '說明「哪一個地方」用 where'),
  C('I think we should ___ it.', ['follow', 'follows', 'following'], 'should ＋ 原形動詞'),
  O("It's on the shelf where the jam is.", '地方 ＋ where ＋ 主詞 ＋ 動詞'),
]
TALK['U5'] = T(['Cookie 不見了', 'Where Is Cookie?'], [
  ('Leo', "Mia, Cookie isn't in his bed, is he?", 'Mia，Cookie 不在牠的床上，對吧？'),
  ('Mia', "No, he isn't. Have you checked the basement yet?", '對，不在。你檢查過地下室了嗎？'),
  ('Leo', "Yes, I've already checked it. I've searched for an hour!", '有，我已經檢查過了。我找了一個小時了！'),
  ('Mia', 'Look! There is a hole under the fence.', '你看！籬笆底下有一個洞。'),
  ('Leo', "It's not very big, but Cookie isn't very big, either.", '洞不太大，可是 Cookie 也不太大。'),
  ('Mia', 'Shh! Did you hear that? It came from the tree house.', '噓！你有聽到嗎？聲音是從樹屋傳來的。'),
  ('Leo', "Dogs can't climb trees, can they?", '狗不會爬樹，對吧？'),
  ('Mia', "No, they can't. But there he is! He ran up the slide!", '對，不會。可是牠就在那裡！牠從溜滑梯跑上去的！'),
  ('Leo', "Cookie! You haven't eaten dinner yet. Come down!", 'Cookie！你還沒吃晚餐。下來！'),
  ('Mia', "Here he comes. He isn't very good at hiding!", '牠來了。牠不太會躲！'),
], [
  ("isn't very big, either", '也不太大', '否定句的「也」用 either'),
  ('Did you hear that?', '你有聽到嗎？', '聽到奇怪的聲音時問'),
  ('there he is!', '他在那裡！', '找到人或動物時說'),
  ('Here he comes.', '他來了', '看到對方正走過來'),
], ['Have you checked the basement yet?', "Dogs can't climb trees, can they?", "You haven't eaten dinner yet.", "He isn't very good at hiding!"])
TALKQ['U5'] = [
  R('Have you checked the basement yet?', ["Yes, I've already checked it.", "It's under the fence.", 'He is hungry.'], 'Have you… yet? → Yes, I\'ve already…'),
  R("Dogs can't climb trees, can they?", ["No, they can't.", "Yes, it isn't.", 'In the tree house.'], '附加問句：不會就說 No, they can\'t.'),
  R("Where is Cookie?", ['He is in the tree house.', "He isn't very big.", "Yes, he has already eaten."], 'Where…? 問「在哪裡」'),
  F("You haven't eaten dinner yet.", 'yet', ['late', 'it'], "haven't … yet＝還沒"),
  F("I've already checked it.", 'already', ['always', 'really'], "I've already ＋ 過去分詞"),
  C("Cookie isn't in his bed, ___ he?", ['is', "isn't", 'does'], '前面否定 → 後面肯定'),
  C("The hole isn't ___ big, but he can get in.", ['very', 'much', 'many'], 'not very ＋ 形容詞＝不太……'),
  O('Have you checked the basement yet?', 'Have you ＋ 過去分詞 … yet?'),
]
TALK['U6'] = T(['溪邊的奇怪男人', 'The Strange Man by the Stream'], [
  ('Mrs. Lin', 'Hi, kids! Have you been to my garden before?', '嗨，孩子們！你們以前來過我的菜園嗎？'),
  ('Mia', "No, we haven't. Wow, you have all kinds of vegetables!", '沒有。哇，您有各種蔬菜耶！'),
  ('Leo', 'Did you grow them all by yourself?', '這些都是您自己種的嗎？'),
  ('Mrs. Lin', 'Yes, I did. Growing food is more fun than buying it.', '是啊。種食物比買食物更好玩。'),
  ('Leo', 'Look! Who is that man at the edge of the stream?', '你們看！溪邊那個男人是誰？'),
  ('Mrs. Lin', "Ha, ha! He's not real. He's a scarecrow. I made him myself.", '哈哈！他不是真的。他是稻草人。我自己做的。'),
  ('Mia', "He looks great! I've never made a scarecrow before.", '他看起來好棒！我以前從沒做過稻草人。'),
  ('Mrs. Lin', "It's easy. You two can make one yourselves.", '很簡單。你們兩個可以自己做一個。'),
  ('Leo', 'Yes! Making a scarecrow is cooler than doing homework!', '太好了！做稻草人比寫功課酷多了！'),
  ('Mia', "It's getting late, Leo. You have to do both!", 'Leo，時間晚了。兩件事你都要做！'),
], [
  ('all kinds of', '各種', '種類很多的時候用'),
  ('by yourself', '你自己一個人', '沒有別人幫忙'),
  ("He's not real.", '他不是真的', '說東西是假的'),
  ("It's getting late", '時間晚了', '提醒別人該走了'),
], ['Have you been to my garden before?', 'I made him myself.', 'You two can make one yourselves.', 'You have to do both!'])
TALKQ['U6'] = [
  R('Have you been to my garden before?', ["No, we haven't.", 'It is by the stream.', "I'll make it myself."], 'Have you…? → Yes, I have.／No, I haven\'t.'),
  R('Did you grow them all by yourself?', ['Yes, I did. It was fun.', 'Yes, they are vegetables.', "No, it's too late."], 'Did you…? → Yes, I did.'),
  R('Who is that man by the stream?', ["He's a scarecrow. He's not real.", 'I have never been there.', 'Growing food is fun.'], 'Who…? 問「誰」'),
  F('I made him myself.', 'myself', ['himself', 'my shelf'], 'I → myself'),
  F("I've never made a scarecrow before.", 'before', ['for', 'below'], 'never … before＝以前從來沒有'),
  C('Growing food is more fun than ___ it.', ['buying', 'buy', 'buys'], 'V-ing is … than V-ing'),
  C('You two can make one ___.', ['yourselves', 'yourself', 'themselves'], '你們兩個 → yourselves'),
  O('Have you been to my garden before?', 'Have you been to ＋ 地方 ＋ before?'),
]
TALK['HOL'] = T(['福到了！', 'Upside-Down Luck'], [
  ('Mia', 'What will we do to get ready for Chinese New Year?', '我們要做什麼來準備過年？'),
  ('Mom', "First, we'll clean the house. Then, we'll put up spring couplets.", '首先，我們要打掃房子。然後貼春聯。'),
  ('Leo', "I'll decorate the living room!", '我來佈置客廳！'),
  ('Mia', 'Leo! You put the word "luck" upside down!', 'Leo！你把「福」字貼反了！'),
  ('Leo', 'I did it on purpose. It means that luck is coming!', '我是故意的。那代表「福到了」！'),
  ('Mom', 'Good job! What are you going to do during Chinese New Year?', '做得好！你們過年期間要做什麼？'),
  ('Leo', "I'm going to stay up all night and receive red envelopes!", '我要通宵守歲，還要收紅包！'),
  ('Mia', "I'm going to visit relatives and watch a dragon dance.", '我要去拜訪親戚、看舞龍。'),
  ('Mom', 'And who is going to wash the dishes?', '那誰要洗碗？'),
  ('Leo', "Shh! I'm already asleep, Mom.", '噓！媽媽，我已經睡著了。'),
], [
  ('get ready for', '為……做準備', '事情開始之前要做的事'),
  ('upside down', '上下顛倒', '東西放反了'),
  ('on purpose', '故意', '不是不小心的'),
  ('be going to'.replace('be ', ''), '打算要', '說你的計畫'),
], ["We'll put up spring couplets.", "I'll decorate the living room!", 'I did it on purpose.', "I'm going to visit relatives."])
TALKQ['HOL'] = [
  R('What will we do to get ready for Chinese New Year?', ["We'll clean the house.", 'It was last week.', "I'm already asleep."], '問「要做什麼」→ We\'ll ＋ 動作'),
  R('What are you going to do during Chinese New Year?', ["I'm going to visit relatives.", 'The word is upside down.', 'Yes, I am.'], "going to 問 → I'm going to 答"),
  R('Who is going to wash the dishes?', ['Leo is.', "It's in the living room.", 'On Chinese New Year.'], 'Who…? 問「誰」'),
  F("I'm going to watch a dragon dance.", 'dragon', ['driver', 'dog'], '聽清楚 dragon'),
  F("Then, we'll put up spring couplets.", 'put up', ['pick up', 'put out'], 'put up＝貼上'),
  C("I'm going to ___ red envelopes.", ['receive', 'receives', 'receiving'], 'be going to ＋ 原形動詞'),
  O("I'm going to visit relatives.", 'be going to ＋ 原形動詞'),
]

# 檢查
for u, t in TALK.items():
    assert 8 <= len(t['lines']) <= 12, u
    allen = ' '.join(x[1] for x in t['lines'])
    for p in t['phrases']:
        assert p[0].lower() in allen.lower(), (u, p[0])
    for s in t['build']:
        assert 3 <= len(s.split()) <= 10, (u, s)
    assert len(set(x[1] for x in t['lines'])) == len(t['lines']), u
    for q in TALKQ[u]:
        if 'opts' in q: assert len(set(q['opts'])) == len(q['opts']) == 3, q
        if q['type'] in ('lfill', 'choice'): assert q['q'].count('___') == 1, q
