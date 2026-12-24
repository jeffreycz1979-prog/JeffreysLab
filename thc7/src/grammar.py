# Level 7 grammar.json：文法點、發音規則對齊 Tree House 7；例句、例字、題目全部原創（Jeffrey 2026/12/24：不要用太多教材內容）
# cards＝文法小卡；questions＝choice 選擇／order 排句子；listening＝lfill／lpick／lorder＋發音聽辨（lpick，label 標成發音題）
# phonics＝發音小卡（Holiday 沒有發音）；talk／talkq＝會話站與會話題（talk.py）；lessons＝句型教學頁（lessons.py）
# 所有選擇題的正確答案寫在第一個（a=0），App 會打亂順序
import json, re, sys

def C(q, opts, tip):  return {'type': 'choice', 'q': q, 'opts': opts, 'a': 0, 'tip': tip}
def O(s, tip):        return {'type': 'order', 'words': s.split(' '), 'tip': tip}
def LF(say, gap, wrong, tip): return {'type': 'lfill', 'say': say, 'q': say.replace(gap, '___', 1), 'opts': [gap] + wrong, 'a': 0, 'tip': tip}
def LP(say, opts, tip):    return {'type': 'lpick', 'say': say, 'opts': [say] + opts, 'a': 0, 'tip': tip}
def LO(s, tip):       return {'type': 'lorder', 'words': s.split(' '), 'tip': tip}
PH_LABEL = ['🔤 發音：選出你聽到的字 Which word did you hear?', 'Phonics: which word did you hear?']
def PW(say, opts, tip):    return {'type': 'lpick', 'say': say, 'opts': [say] + opts, 'a': 0, 'tip': tip, 'label': PH_LABEL}
def PC(q, opts, tip):      return {'type': 'pword', 'q': q, 'opts': opts, 'a': 0, 'tip': tip}   # 發音規則題（不發音字母、同音不同拼法、字尾變化）
def S(name, ipa, rule, words, **k): return dict(name=name, ipa=ipa, rule=rule, words=words.split(), **k)   # no＝出「哪個字有這個音」時不能當錯的選項的音（說明見 U2）

G = {'_說明': 'Level 7（Tree House 7）：文法點、發音規則對齊課本，例句與題目原創。a＝正確選項位置（從 0 開始），App 會打亂選項順序。talkq＝會話題（句型練習、挑戰用）。',
     'cards': {}, 'everyday': {}, 'questions': {}, 'listening': {}, 'phonics': {}}

def unit(u, title, zh, rules, phrases, mistakes, qs, ls, ph=None, pws=(), extra=()):
    G['cards'][u] = {'title': title, 'zh': zh, 'rules': rules, 'phrases': [['常用', phrases]], 'mistakes': mistakes}
    G['questions'][u] = qs; G['listening'][u] = ls + list(pws)
    if ph: G['phonics'][u] = {'title': ph[0], 'sounds': ph[1], 'practice': ph[2].split(), 'extra': list(extra)}

# ───────────────────────── U1 In the Emergency Room ─────────────────────────
unit('U1', 'enjoy / hate Ving · spend · be supposed to / get to',
 'enjoy／hate 後面接 V-ing；spend 花時間、花錢；be supposed to＝應該要；get to＝有機會可以',
 [['enjoy ＋ V-ing：喜歡做某件事', 'I enjoy riding my bike in the country.'],
  ['hate ＋ V-ing：討厭做某件事', 'Mia hated wearing a cast in the summer.'],
  ['spend ＋ 時間 ＋ V-ing：花時間做', 'Leo spent twenty minutes warming up.'],
  ['spend ＋ 錢 ＋ on ＋ 東西：花錢買', 'My dad spent $800 on a new helmet.'],
  ['be supposed to ＋ 原形動詞：應該要做', 'You are supposed to wear a helmet.'],
  ['get to ＋ 原形動詞：有機會可以做', 'Mia will get to go home tomorrow.']],
 "enjoy swimming　hate waiting　spend an hour reading　spend $50 on a drink　aren't supposed to run",
 [['I enjoy to swim.', 'I enjoy swimming.', 'enjoy 後面接 V-ing'],
  ['He spent an hour to warm up.', 'He spent an hour warming up.', 'spend ＋ 時間 ＋ V-ing'],
  ['You supposed to rest.', 'You are supposed to rest.', '不能少了 be 動詞'],
  ['She gets to goes home.', 'She gets to go home.', 'get to 後面用原形動詞']],
 [C('My grandpa enjoys ___ under the big tree.', ['resting', 'rest', 'rests'], 'enjoy ＋ V-ing'),
  C('Do you hate ___ at the hospital?', ['waiting', 'wait', 'waited'], 'hate ＋ V-ing'),
  C('Mia hated ___ a cast in the summer.', ['wearing', 'wear', 'wore'], 'hate（過去 hated）＋ V-ing'),
  C('My brother ___ riding his bike in the country.', ['enjoys', 'enjoy', 'enjoying'], 'My brother＝he → enjoys'),
  C('Leo spent twenty minutes ___ up.', ['warming', 'warm', 'to warm'], 'spend ＋ 時間 ＋ V-ing'),
  C('My dad spent $800 ___ a new helmet.', ['on', 'at', 'to'], 'spend ＋ 錢 ＋ on ＋ 東西'),
  C('How much ___ did you spend on the ticket? $200.', ['money', 'time', 'many'], '回答是錢 → How much money'),
  C('How much ___ do you spend reading? Thirty minutes.', ['time', 'money', 'long'], '回答是時間 → How much time'),
  C('You ___ supposed to wear a helmet.', ['are', 'is', 'do'], 'You → are supposed to'),
  C('We ___ supposed to go camping, but it rained.', ['were', 'are', 'did'], '本來要做、後來沒發生 → 過去式'),
  C("You aren't supposed to ___ in the hospital.", ['run', 'running', 'ran'], 'be supposed to ＋ 原形動詞'),
  C('Mia will get to ___ home tomorrow.', ['go', 'goes', 'going'], 'get to ＋ 原形動詞'),
  O('I enjoy riding my bike.', 'enjoy ＋ V-ing'),
  O('Leo spent twenty minutes warming up.', 'spend ＋ 時間 ＋ V-ing'),
  O("You aren't supposed to run here.", "be 動詞 ＋ not ＋ supposed to")],
 [LF('My dad spent $800 on a new helmet.', 'spent', ['spends', 'sent'], '聽清楚 spent（過去式）'),
  LF('We were supposed to go camping, but it rained.', 'were', ["weren't", 'are'], '聽清楚 were'),
  LP('Do you hate waiting at the hospital?', ['Do you hate walking at the hospital?', 'Did you hate waiting at the hospital?'], '聽清楚 Do 和 waiting'),
  LO('Mia will get to go home tomorrow.', 'will ＋ get to ＋ 原形動詞')],
 ('th · sh · ch/tch · wh · ph', [
  S('th', 'θ', '舌尖輕輕放在牙齒中間吹氣，喉嚨不震動', '[th]ink [th]umb ba[th]room bir[th]day mou[th] tee[th]'),
  S('th', 'ð', '舌尖一樣放在牙齒中間，但是喉嚨要震動', '[th]is [th]ey mo[th]er bro[th]er wea[th]er brea[th]e'),
  S('sh', 'ʃ', '像叫人安靜的「噓」', '[sh]oe [sh]ark wa[sh]ing sea[sh]ell di[sh] bru[sh]'),
  S('ch/tch', 'tʃ', '像「ㄑ」；字尾常寫成 tch', '[ch]air [ch]eese tea[ch]er ki[tch]en ca[tch] wa[tch]'),
  S('wh', 'hw', 'wh 開頭的字；現在很多美國人直接唸 [w]，兩種都對', '[wh]ale [wh]eel [wh]ite [wh]en [wh]isper [wh]istle'),
  S('ph', 'f', 'ph 兩個字母合起來唸 [f]', '[ph]one ele[ph]ant dol[ph]in al[ph]abet ne[ph]ew gra[ph]')],
  'thank three thin tooth that these father shop sheep fish wish cheap lunch match which white why wheat photo phone earth'),
 [PW('think', ['sink', 'thing'], 'th 要把舌尖放在牙齒中間'), PW('sheep', ['cheap', 'jeep'], 'sh＝噓；ch＝ㄑ'), PW('watch', ['wash', 'want'], '字尾 tch 唸 [tʃ]')],
 [PC('哪一個字的 th 喉嚨要震動？', ['mother', 'mouth', 'think'], 'mother 的 th 唸 [ð]'),
  PC('哪一個字有 [f] 的音？', ['phone', 'pond', 'white'], 'ph 唸 [f]')])

# ───────────────────────── U2 Let's Play Ball! ─────────────────────────
unit('U2', 'continue / practice Ving · be able to · who',
 'continue／practice 後面接 V-ing；be able to＝能夠；who 說明「哪一個人」',
 [['continue ＋ V-ing：繼續做', 'The boys continued playing in the rain.'],
  ['practice ＋ V-ing：練習做', 'Leo practices throwing the ball every day.'],
  ['be able to ＋ 原形動詞：能夠做（像 can）', 'I am able to swim across the pool.'],
  ['will be able to：將來能夠（can 沒辦法這樣用）', 'You will be able to play next week.'],
  ['人 ＋ who ＋ 動詞：說明是哪一個人', 'The girl who is wearing the big cap is my sister.'],
  ['who 把兩句話合成一句', 'I have a friend who plays tennis.']],
 "continue reading　practice speaking　will be able to go　the man who lives next door",
 [['He practices to swim.', 'He practices swimming.', 'practice 後面接 V-ing'],
  ['She will can play.', 'She will be able to play.', 'will 後面不能接 can'],
  ['I able to swim.', 'I am able to swim.', '不能少了 be 動詞'],
  ['The girl she is tall is Mia.', 'The girl who is tall is Mia.', '用 who，不要再說 she']],
 [C('The boys continued ___ in the rain.', ['playing', 'play', 'played'], 'continue ＋ V-ing'),
  C('Leo practices ___ the ball every day.', ['throwing', 'throw', 'threw'], 'practice ＋ V-ing'),
  C('Will you ___ reading after dinner?', ['continue', 'continues', 'continuing'], 'will ＋ 原形動詞'),
  C('I practice ___ English with my mom.', ['speaking', 'speak', 'speaks'], 'practice ＋ V-ing'),
  C('I am able ___ swim across the pool.', ['to', 'for', 'at'], 'be able to ＋ 原形動詞'),
  C("The baby isn't able to ___ yet.", ['walk', 'walks', 'walking'], 'be able to ＋ 原形動詞'),
  C('You will ___ able to play next week.', ['be', 'are', 'is'], 'will ＋ be able to'),
  C("They ___ able to catch the bus yesterday.", ["weren't", "aren't", "won't"], 'yesterday＝過去 → weren\'t'),
  C('The girl ___ is wearing the big cap is my sister.', ['who', 'where', 'she'], '說明「哪一個人」用 who'),
  C('I have a friend who ___ tennis.', ['plays', 'play', 'playing'], 'a friend＝一個人 → plays'),
  C('The man who ___ next door is a doctor.', ['lives', 'live', 'living'], 'The man＝一個人 → lives'),
  C('Which boy is Leo? The boy ___ is holding a bat.', ['who', 'he', 'which one'], '人 ＋ who ＋ 動詞'),
  O('I practice speaking English every day.', 'practice ＋ V-ing'),
  O('You will be able to play next week.', 'will be able to ＋ 原形動詞'),
  O('I have a friend who plays tennis.', '人 ＋ who ＋ 動詞')],
 [LF('The boys continued playing in the rain.', 'continued', ['continue', 'counted'], '聽清楚 continued（過去式）'),
  LF("The baby isn't able to walk yet.", "isn't", ['is', "wasn't"], "聽清楚 isn't（否定）"),
  LP('The man who lives next door is a doctor.', ['The man who lives next door is a driver.', 'The woman who lives next door is a doctor.'], '聽清楚 man 和 doctor'),
  LO('I am able to swim across the pool.', 'be able to ＋ 原形動詞')],
 ('n · -nk · -ng', [
  S('n', 'n', '舌尖頂住上面牙齒後面', '[n]ose [n]ight [n]umber rai[n] seve[n] lemo[n]'),
  S('-nk', 'ŋk', '先唸 [ŋ]（像「ㄥ」），再輕輕加一個 k', 'pi[nk] ba[nk] dri[nk] tha[nk] si[nk] mo[nk]ey'),
  S('-ng', 'ŋ', '像「ㄥ」，舌尖不用頂上去，最後沒有 g 的聲音', 'ri[ng] so[ng] ki[ng] lo[ng] stro[ng] swimmi[ng]', no=['-nk'])],
  'sun moon nine pen green thin think trunk junk tank skunk blink wink thing sing bring spring wing young morning strong'),
 [PW('thing', ['thin', 'think'], '-ng 唸 [ŋ]，後面沒有 k'), PW('sunk', ['sun', 'sung'], '-nk 最後有 k 的聲音'), PW('ran', ['rang', 'rank'], '字尾 n 舌尖要頂上去')],
 [PC('哪一個字最後有 k 的聲音？', ['bank', 'bang', 'ban'], '-nk 唸 [ŋk]')])

# ───────────────────────── U3 Sports ─────────────────────────
unit('U3', 'How do you like…? · get better and better · can\'t wait to',
 'How do you like…?＝你覺得……怎麼樣？；get ＋ 比較級 and 比較級＝越來越……；can\'t wait to＝等不及要',
 [['How do／does ＋ 人 ＋ like ＋ 名詞／V-ing?：覺得怎麼樣？', 'How do you like your new school?'],
  ['回答：主詞 ＋ think(s) it\'s ＋ 形容詞', "I think it's fun."],
  ['get ＋ 比較級 ＋ and ＋ 比較級：越來越……', 'The wind is getting stronger and stronger.'],
  ['長的形容詞：get more and more ＋ 形容詞', 'The game got more and more exciting.'],
  ["can't wait to ＋ 原形動詞：等不及要做", "I can't wait to open my present."],
  ["過去：couldn't wait to", "Leo couldn't wait to eat the cake."]],
 "How do you like it?　colder and colder　bigger and bigger　more and more tired　can't wait to go",
 [['How do you like play tennis?', 'How do you like playing tennis?', 'like 後面的動作加 -ing'],
  ['It is getting cold and cold.', 'It is getting colder and colder.', '兩個都用比較級'],
  ['It is getting more and more cold.', 'It is getting colder and colder.', '短的形容詞加 -er，不用 more'],
  ["I can't wait to going.", "I can't wait to go.", 'to 後面用原形動詞']],
 [C('How do you like ___ tennis?', ['playing', 'play', 'plays'], 'like ＋ V-ing'),
  C('How ___ your sister like her new school?', ['does', 'do', 'is'], 'your sister＝she → does'),
  C('How did they like the movie? They thought it ___ funny.', ['was', 'is', 'are'], '問過去 → 答過去 was'),
  C('___ do you like your new bike? I think it\'s great!', ['How', 'What', 'Who'], '問「覺得怎麼樣」用 How'),
  C('The wind is getting stronger and ___.', ['stronger', 'strong', 'strongest'], '比較級 and 比較級'),
  C('My little brother is getting taller ___ taller.', ['and', 'than', 'or'], '比較級 and 比較級'),
  C('The game got more and more ___.', ['exciting', 'excitinger', 'excite'], '長的形容詞：more and more ＋ 原來的形容詞'),
  C("It's December. It's getting ___ and colder.", ['colder', 'cold', 'more cold'], 'cold → colder'),
  C('Leo was hungry, and he got ___ and angrier.', ['angrier', 'angry', 'more angry'], 'y 結尾：去 y 加 ier → angrier'),
  C("I can't wait to ___ my present.", ['open', 'opening', 'opened'], "can't wait to ＋ 原形動詞"),
  C("Leo ___ wait to eat the cake last night.", ["couldn't", "can't", "doesn't"], 'last night＝過去 → couldn\'t'),
  C("We can't ___ to see the sea!", ['wait', 'want', 'waiting'], "can't wait to＝等不及要"),
  O('How do you like your new school?', 'How do ＋ 主詞 ＋ like ＋ 名詞'),
  O('The wind is getting stronger and stronger.', 'get ＋ 比較級 and 比較級'),
  O("I can't wait to open my present.", "can't wait to ＋ 原形動詞")],
 [LF('My little brother is getting taller and taller.', 'taller', ['smaller', 'tall'], '聽清楚 taller'),
  LF("Leo couldn't wait to eat the cake.", "couldn't", ["can't", 'could'], "聽清楚 couldn't（過去）"),
  LP('How does she like her new school?', ['How did she like her new school?', 'How does she like her new skirt?'], '聽清楚 does 和 school'),
  LO('The game got more and more exciting.', 'more and more ＋ 長形容詞')],
 ('kn- · wr- · -mb · -dge', [
  S('kn-', 'n', 'kn 開頭：k 不發音，只唸 [n]', '[kn]ife [kn]ee [kn]ow [kn]ock [kn]ight [kn]ot'),
  S('wr-', 'r', 'wr 開頭：w 不發音，只唸 [r]', '[wr]ite [wr]ong [wr]ap [wr]ist [wr]eck [wr]eath'),
  S('-mb', 'm', 'mb 結尾：b 不發音，只唸 [m]', 'cli[mb] co[mb] thu[mb] la[mb] to[mb]'),
  S('-dge', 'dʒ', 'dge 結尾：唸 [dʒ]，像「ㄐ」', 'ju[dge] ba[dge] e[dge] fu[dge] le[dge]')],
  'knife knee kneel knock know knight write wrong wrap wrist climb comb thumb lamb crumb judge badge edge bridge fridge hedge'),
 [PW('badge', ['bad', 'bag'], '-dge 唸 [dʒ]'), PW('knee', ['key', 'me'], 'kn 的 k 不發音'), PW('wrap', ['lap', 'rip'], 'wr 的 w 不發音')],
 [PC('knife 裡面，哪一個字母不發音？', ['k', 'n', 'f'], 'kn 開頭：k 不發音'), PC('write 裡面，哪一個字母不發音？', ['w', 'r', 't'], 'wr 開頭：w 不發音'),
  PC('climb 裡面，哪一個字母不發音？', ['b', 'm', 'l'], 'mb 結尾：b 不發音'), PC('「寫字」是哪一個？（唸起來一樣）', ['write', 'right'], 'write＝寫；right＝對的、右邊'),
  PC('「武士」是哪一個？（唸起來一樣）', ['knight', 'night'], 'knight＝武士；night＝晚上'), PC('「知道」是哪一個？（唸起來一樣）', ['know', 'no'], 'know＝知道；no＝不')])

# ───────────────────────── U4 In the Pantry ─────────────────────────
unit('U4', 'think … should · where · already, just, soon, later',
 '(人) think(s) (人) should＝覺得誰應該……；where 說明「哪一個地方」；already 已經、just 剛剛、soon 很快、later 晚一點',
 [['主詞 ＋ think(s) ＋ 人 ＋ should ＋ 原形動詞', 'I think you should wear a coat.'],
  ['問句：What do you think ＋ 人 ＋ should do?', 'What do you think Leo should do?'],
  ['地方 ＋ where ＋ 主詞 ＋ 動詞', 'This is the shop where I bought my shoes.'],
  ['already／just：放在動詞前面，事情做了', 'Mom just baked a cake.'],
  ['soon：很快就會，常放句尾', 'The bus will come soon.'],
  ['later：晚一點再做，常放句尾', "I'm going to wash the dishes later."]],
 'I think we should go.　the room where I sleep　I already ate.　He just left.　See you later!',
 [['I think he should to rest.', 'I think he should rest.', 'should ＋ 原形動詞'],
  ['She think we should go.', 'She thinks we should go.', 'She → thinks'],
  ['This is the shop where sells shoes.', 'This is the shop where I bought my shoes.', 'where 後面要有主詞＋動詞'],
  ['The bus just will come.', 'The bus will come soon.', '還沒發生 → soon']],
 [C('I think you should ___ a coat.', ['wear', 'wears', 'wearing'], 'should ＋ 原形動詞'),
  C('Mia ___ we should go home.', ['thinks', 'think', 'thinking'], 'Mia＝she → thinks'),
  C('What do you think Leo ___ do?', ['should', 'is', 'does'], '問「應該做什麼」用 should'),
  C("You look sick. I think you ___ see a doctor.", ['should', "shouldn't", 'just'], '建議 → should'),
  C('This is the shop ___ I bought my shoes.', ['where', 'who', 'when'], '說明「哪一個地方」用 where'),
  C('Put the milk on the shelf where the eggs ___.', ['are', 'is', 'be'], 'the eggs＝它們 → are'),
  C('Let\'s sit under the tree ___ the cat is sleeping.', ['where', 'who', 'what'], '地方 ＋ where'),
  C('The boy ___ lives in this house is my friend.', ['who', 'where', 'what'], 'The boy 是人 → who；地方才用 where'),
  C('Do you want lunch? No, thanks. I ___ ate.', ['already', 'soon', 'later'], '已經吃過了 → already'),
  C('The floor is wet. Dad ___ mopped it.', ['just', 'soon', 'later'], '剛剛拖過 → just'),
  C('Get your bag! The bus will come ___.', ['soon', 'already', 'just'], '很快就會來 → soon'),
  C("I'm busy now. I'm going to call you ___.", ['later', 'already', 'just'], '晚一點再做 → later'),
  O('I think you should wear a coat.', '主詞 ＋ think ＋ 人 ＋ should ＋ 原形動詞'),
  O('This is the room where I sleep.', '地方 ＋ where ＋ 主詞 ＋ 動詞'),
  O('Mom just baked a cake.', 'just 放在動詞前面')],
 [LF('Dad just mopped the floor.', 'just', ['will', 'must'], '聽清楚 just（剛剛）'),
  LF('Mia thinks we should go home.', 'should', ['could', 'shouldn\'t'], '聽清楚 should'),
  LP('Put the milk on the shelf where the eggs are.', ['Put the milk in the box where the eggs are.', 'Put the meat on the shelf where the eggs are.'], '聽清楚 milk 和 shelf'),
  LO("I'm going to call you later.", 'later 放句尾')],
 ('s · -sion · -ssion · -sure · -ssure', [
  S('s', 's', '像「ㄙ」，喉嚨不震動', '[s]un [s]i[s]ter [s]and bu[s] hor[s]e ye[s]'),
  S('-sion', 'ʒən', '一個 s：唸 [ʒən]，喉嚨要震動', 'televi[si]on divi[si]on inva[si]on colli[si]on'),
  S('-ssion', 'ʃən', '兩個 s：唸 [ʃən]，像「噓」開頭', 'mi[ssi]on pa[ssi]on permi[ssi]on admi[ssi]on'),
  S('-sure', 'ʒɚ', '一個 s：唸 [ʒɚ]', 'mea[s]ure plea[s]ure lei[s]ure'),
  S('-ssure', 'ʃɚ', '兩個 s：唸 [ʃɚ]', 'pre[ss]ure')],
  'sea sock soup dress mouse television decision division invasion mission passion permission expression profession measure pleasure treasure pressure'),
 [PW('mission', ['missing', 'million'], '-ssion 唸 [ʃən]'), PW('pressure', ['pleasure', 'present'], '-ssure 唸 [ʃɚ]'), PW('division', ['decision', 'vision'], '聽清楚前面的 di-vi')],
 [PC('decide（決定）的名詞是哪一個？', ['decision', 'decidion', 'decission'], 'decide → decision [ʒən]'), PC('permit（允許）的名詞是哪一個？', ['permission', 'permision', 'permition'], 'permit → permission [ʃən]'),
  PC('divide（分開）的名詞是哪一個？', ['division', 'divission', 'dividion'], 'divide → division [ʒən]')])

# ───────────────────────── U5 Outside the House ─────────────────────────
unit('U5', 'already / yet · Tag Questions · not very',
 'already 已經（肯定句）、yet 還沒／了嗎（否定句、問句）；附加問句：……對吧？；not very＝不太……',
 [['Have／Has ＋ 主詞 ＋ 過去分詞 ＋ yet?：……了嗎？', 'Have you fed the fish yet?'],
  ['Yes, 主詞 ＋ have／has ＋ already ＋ 過去分詞', 'Yes, I have already fed them.'],
  ["No, 主詞 ＋ haven't／hasn't ＋ 過去分詞 ＋ yet", "No, I haven't fed them yet."],
  ['附加問句：前面肯定，後面否定', "Mia is your sister, isn't she?"],
  ['附加問句：前面否定，後面肯定', "You don't like onions, do you?"],
  ["not very ＋ 形容詞／副詞：不太……", "The water isn't very cold."]],
 "Have you eaten yet?　I've already seen it.　Not yet!　isn't it?　don't you?　not very far",
 [["I haven't already eaten.", "I haven't eaten yet.", '否定句用 yet'],
  ['Have you ate yet?', 'Have you eaten yet?', 'have 後面用過去分詞'],
  ["Leo is tall, is he?", "Leo is tall, isn't he?", '前面肯定，後面否定'],
  ["You can swim, don't you?", "You can swim, can't you?", '前面用 can，後面就用 can\'t']],
 [C('Have you fed the fish ___?', ['yet', 'soon', 'later'], '問「……了嗎」句尾用 yet'),
  C("I have ___ seen that movie. Let's watch another one.", ['already', 'yet', 'soon'], '肯定句「已經」用 already'),
  C("Leo hasn't finished his homework ___.", ['yet', 'already', 'just'], "hasn't … yet＝還沒"),
  C('Has Mia ___ the plants yet?', ['watered', 'water', 'waters'], 'has ＋ 過去分詞'),
  C("Mia is your sister, ___ she?", ["isn't", 'is', "doesn't"], '前面肯定 → 後面否定'),
  C("You don't like onions, ___ you?", ['do', "don't", 'are'], '前面否定 → 後面肯定'),
  C("They went home, ___ they?", ["didn't", 'did', "weren't"], 'went 是過去式 → didn\'t'),
  C("Leo can swim, ___ he?", ["can't", "doesn't", "isn't"], "can → can't"),
  C("It isn't raining, is it? ___ It's sunny.", ["No, it isn't.", 'Yes, it is.', "Yes, it isn't."], '沒有下雨就回答 No, it isn\'t.'),
  C("The water isn't ___ cold. Come in!", ['very', 'much', 'more'], 'not very ＋ 形容詞'),
  C("My brother doesn't run very ___.", ['quickly', 'quick', 'quicker'], '形容「怎麼跑」用副詞 quickly'),
  C("The test ___ very hard. I got 100!", ["wasn't", 'was', "didn't"], '不太難 → wasn\'t very hard'),
  O('Have you fed the fish yet?', 'Have ＋ 主詞 ＋ 過去分詞 ＋ yet?'),
  O("Mia is your sister, isn't she?", '前面肯定，後面否定'),
  O("The water isn't very cold.", 'not very ＋ 形容詞')],
 [LF("Leo hasn't finished his homework yet.", "hasn't", ['has', "wasn't"], "聽清楚 hasn't（還沒）"),
  LF("You don't like onions, do you?", 'do', ["don't", 'are'], '前面否定，後面肯定'),
  LP("I have already seen that movie.", ["I haven't seen that movie.", 'I have already seen that monkey.'], '聽清楚 already 和 movie'),
  LO('Has Mia watered the plants yet?', 'Has ＋ 主詞 ＋ 過去分詞 ＋ yet?')],
 ('t · -tion · -ture', [
  S('t', 't', '一般的 t，像「ㄊ」', '[t]en [t]iger [t]able ho[t]el ca[t] robo[t]'),
  S('-tion', 'ʃən', '字尾 tion 的 ti 唸 [ʃ]，像「噓」', 'vaca[ti]on direc[ti]on celebra[ti]on educa[ti]on collec[ti]on'),
  S('-ture', 'tʃɚ', '字尾 ture 的 t 唸 [tʃ]，像「ㄑ」', 'pic[t]ure cap[t]ure crea[t]ure pas[t]ure sculp[t]ure')],
  'top turtle tooth water butter station vacation attention invitation celebration direction question picture nature future capture temperature adventure'.replace(' question', '')),
 [PW('creature', ['creator', 'cream'], '-ture 唸 [tʃɚ]'), PW('direction', ['director', 'direct'], '-tion 唸 [ʃən]'), PW('capture', ['captain', 'caption'], '-ture 唸 [tʃɚ]')],
 [PC('invite（邀請）的名詞是哪一個？', ['invitation', 'invition', 'invitasion'], 'invite → invitation'), PC('celebrate（慶祝）的名詞是哪一個？', ['celebration', 'celebrasion', 'celebrature'], 'celebrate → celebration'),
  PC('哪一個字的 t 唸 [tʃ]，像「ㄑ」？', ['picture', 'station', 'tiger'], 'picture 的 t 唸 [tʃ]')])

# ───────────────────────── U6 In the Garden ─────────────────────────
unit('U6', 'have … before · Reflexive Pronouns · Ving is … than Ving',
 'have ＋ 過去分詞 … before＝以前做過；反身代名詞 myself…＝自己；V-ing is 比較級 than V-ing＝做這個比做那個……',
 [['Have you ＋ 過去分詞 … before?：以前……過嗎？', 'Have you ridden a horse before?'],
  ["haven't／have never ＋ 過去分詞 … before：以前沒有過", "I've never eaten snails before."],
  ['反身代名詞：主詞和受詞是同一個人', 'The cat is looking at itself in the mirror.'],
  ['強調「自己做的」', 'Leo made the sandwich himself.'],
  ['V-ing ＋ is ＋ 比較級 ＋ than ＋ V-ing', 'Walking is healthier than driving.'],
  ['長的形容詞用 more', 'Swimming is more fun than running.']],
 'Have you been there before?　by myself　help yourself　Reading is better than watching TV.',
 [['Have you went there before?', 'Have you been there before?', 'have ＋ 過去分詞（been）'],
  ['He made it hisself.', 'He made it himself.', '是 himself，不是 hisself'],
  ['They did it theirselves.', 'They did it themselves.', '是 themselves'],
  ['Swim is more fun than run.', 'Swimming is more fun than running.', '動作當主詞要加 -ing']],
 [C('Have you ___ a horse before?', ['ridden', 'rode', 'ride'], 'have ＋ 過去分詞：ride → ridden'),
  C("I've never ___ snails before.", ['eaten', 'ate', 'eat'], 'have ＋ 過去分詞：eat → eaten'),
  C('Has your dad ever been to Japan ___?', ['before', 'ago', 'later'], '以前……過 → before'),
  C('___ has seen this movie before? Mia has.', ['Who', 'Where', 'What'], '問「誰」用 Who'),
  C('The cat is looking at ___ in the mirror.', ['itself', 'himself', 'it'], 'The cat＝it → itself'),
  C('Leo made the sandwich ___.', ['himself', 'herself', 'hisself'], 'Leo＝he → himself'),
  C('We painted the room ___.', ['ourselves', 'themselves', 'ourself'], 'We → ourselves'),
  C('Mia cut ___ with the paper.', ['herself', 'himself', 'she'], 'Mia＝she → herself'),
  C('Leo and Mia, please help ___ to the cookies.', ['yourselves', 'yourself', 'themselves'], '你們兩個 → yourselves'),
  C('Walking is ___ than driving.', ['healthier', 'healthy', 'healthiest'], 'than 前面用比較級'),
  C('Swimming is more fun than ___.', ['running', 'run', 'runs'], 'V-ing … than V-ing'),
  C('___ comic books is more interesting than doing homework.', ['Reading', 'Read', 'Reads'], '動作當主詞要加 -ing'),
  O('Have you ridden a horse before?', 'Have you ＋ 過去分詞 … before?'),
  O('Leo made the sandwich himself.', '自己做的 → himself'),
  O('Walking is healthier than driving.', 'V-ing is ＋ 比較級 ＋ than ＋ V-ing')],
 [LF('We painted the room ourselves.', 'ourselves', ['themselves', 'our house'], '聽清楚 ourselves'),
  LF("I've never eaten snails before.", 'never', ['ever', 'already'], '聽清楚 never（從來沒有）'),
  LP('Swimming is more fun than running.', ['Singing is more fun than running.', 'Swimming is more fun than reading.'], '聽清楚 Swimming 和 running'),
  LO('Has your dad been to Japan before?', 'Has ＋ 主詞 ＋ been to ＋ 地方 ＋ before?')],
 ('ay · ey · oy · uy', [
  S('ay', 'e', 'ay 唸 [e]，像字母 A', 'pl[ay] d[ay] tod[ay] aw[ay] birthd[ay] cr[ay]on'),
  S('ey', 'i / ɪ', '字尾 ey 常唸 [i] 或輕輕的 [ɪ]（they、grey 例外，唸 [e]）', 'k[ey] mon[ey] monk[ey] hon[ey] donk[ey] turk[ey]'),
  S('oy', 'ɔɪ', '先「ㄛ」再滑到「一」', 'b[oy] t[oy] j[oy] ann[oy] cowb[oy]'),
  S('uy', 'aɪ', '像「愛」的音；只有 guy、buy 幾個字', 'g[uy] b[uy]')],
  'say way stay tray gray holiday Sunday key money honey valley hockey turkey boy toy joy enjoy soy buy guy'),
 [PW('boy', ['bay', 'buy'], 'oy 唸 [ɔɪ]'), PW('try', ['tray', 'tree'], '聽清楚 [aɪ]'), PW('money', ['many', 'monkey'], '字尾 ey 唸 [ɪ]')],
 [PC('哪一個字的 ey 唸 [e]，跟別人不一樣？', ['they', 'key', 'honey'], 'they 是例外，唸 [ðe]')])

# ───────────────────────── Holiday Chinese New Year ─────────────────────────
unit('HOL', 'to get ready for · be going to … during',
 'will … to get ready for＝要做……來準備；be going to … during＝在……期間打算做',
 [['What will ＋ 主詞 ＋ do to get ready for ＋ 節日?', 'What will you do to get ready for the party?'],
  ["主詞 ＋ will（'ll）＋ 原形動詞 ＋ to get ready for…", "We'll buy lots of food to get ready for the party."],
  ['What are you going to do during ＋ 節日／假期?', 'What are you going to do during the holiday?'],
  ['be going to ＋ 原形動詞：打算要做', "I'm going to visit my grandparents."],
  ['during ＋ 名詞：在……期間', 'We always play games during Chinese New Year.']],
 'get ready for school　during the holiday　Happy New Year!',
 [['We will cleaning the house.', 'We will clean the house.', 'will ＋ 原形動詞'],
  ["I'm going to visiting Grandma.", "I'm going to visit Grandma.", 'be going to ＋ 原形動詞'],
  ['What you are going to do?', 'What are you going to do?', '問句的 are 要放前面']],
 [C('What ___ you do to get ready for the party?', ['will', 'are', 'is'], 'What will ＋ 主詞 ＋ do'),
  C("We'll ___ lots of food to get ready for the party.", ['buy', 'buys', 'buying'], 'will ＋ 原形動詞'),
  C('Mom is cleaning the house to get ready ___ the holiday.', ['for', 'at', 'on'], 'get ready for ＋ 名詞'),
  C('What are you going to do ___ Chinese New Year?', ['during', 'between', 'under'], '在……期間 → during'),
  C("I'm going to ___ my grandparents.", ['visit', 'visits', 'visiting'], 'be going to ＋ 原形動詞'),
  C('Leo ___ going to stay up all night.', ['is', 'are', 'will'], 'Leo＝he → is going to'),
  C("They ___ going to set off firecrackers. It's too loud.", ["aren't", "isn't", "don't"], "They → aren't"),
  O('What will you do to get ready?', 'What will ＋ 主詞 ＋ do'),
  O("I'm going to visit my grandparents.", 'be going to ＋ 原形動詞'),
  O("We'll put up spring couplets.", 'will ＋ 原形動詞')],
 [LF('What are you going to do during the holiday?', 'during', ['after', 'before'], '聽清楚 during'),
  LF('Leo is going to stay up all night.', 'stay', ['say', 'stand'], '聽清楚 stay up'),
  LP("We'll buy lots of food.", ["We'll buy lots of fruit.", "We'll bring lots of food."], '聽清楚 buy 和 food'),
  LO("I'm going to watch a dragon dance.", 'be going to ＋ 原形動詞')])

# ── 檢查 ──
clean = lambda w: w.replace('[', '').replace(']', '')
for u in G['cards']:
    allq = G['questions'][u] + G['listening'][u] + G['phonics'].get(u, {}).get('extra', [])
    assert len({json.dumps(q) for q in allq}) == len(allq), u
    for q in allq:
        if 'opts' in q: assert len(set(q['opts'])) == len(q['opts']), (u, q)
        if q['type'] in ('choice', 'lfill'): assert q['q'].count('___') == 1, (u, q['q'])
        if q['type'] == 'lfill': assert q['q'].replace('___', q['opts'][0]) == q['say'], (u, q)
        if q['type'] in ('order', 'lorder'): assert 3 <= len(q['words']) <= 9, q
    if u in G['phonics']:
        for s in G['phonics'][u]['sounds']:
            for w in s['words']: assert '[' in w and ']' in w, w

from lessons import LESSONS
assert list(LESSONS) == list(G['cards'])
for u, ls in LESSONS.items():
    assert len(ls) >= 2, u
    for x in ls:
        for en, zh in x['eg']: assert '{' not in re.sub(r'\{[SBVTCNAPO]:[^{}]+\}', '', en), (u, en)
G['lessons'] = LESSONS
from talk import TALK, TALKQ
for u, t in TALK.items():
    for s in t['build']: assert any(re.sub(r'[.!?,]+$', '', s).lower() in l[1].lower() for l in t['lines']), (u, s)
G['talk'], G['talkq'] = TALK, TALKQ
# 和課本原文比對用：python3 grammar.py 不檢查，見《TH7英文島-教材文字稿》
json.dump(G, open(sys.argv[1], 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('ok', {u: (len(G['questions'][u]), len(G['listening'][u]), len(TALKQ[u])) for u in G['cards']})
