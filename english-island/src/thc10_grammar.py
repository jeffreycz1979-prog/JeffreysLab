# THC10 長句題（2026/12/23）：長句子不拼字，改成文法選擇填空（choice）與聽力填空／選句（lfill、lpick）
# 產生：python3 thc10_grammar.py ../thc10-grammar.json　（格式同 grammar.json；a＝正確選項位置，App 會打亂順序）
# 每筆：(句子挖空, 正確答案, 干擾1, 干擾2, 提示)
import json, sys
C = {
 'U5': [
  ('These priests are richer than ___ priests.', 'those', 'that', 'this', 'priests 是複數，用 those'),
  ('Those clerks are lazier than ___ clerks.', 'these', 'this', 'that', 'clerks 是複數，用 these'),
  ('___ plants are healthier than these plants.', 'Those', 'That', 'This', 'plants 是複數，用 Those'),
  ('The tour guide wishes he ___ a cook.', 'were', 'is', 'be', 'wish 後面跟現在事實相反 → were'),
  ('The woman in the wheelchair wishes that the nurse ___ slow down.', 'would', 'will', 'can', 'wish 希望別人改變 → would + 動詞原形'),
  ('Becky wishes she ___ her comic books.', 'had brought', 'has brought', 'brings', 'wish 跟過去事實相反 → had + p.p.'),
  ('Who wishes that he ___ such a big lunch?', "hadn't eaten", "hasn't eaten", "doesn't eat", "wish 跟過去事實相反 → hadn't + p.p."),
  ('Do you know where ___?', 'my pencil is', 'is my pencil', 'does my pencil', '嵌入問句用直述句語序：主詞 + 動詞'),
  ('Does she remember why ___ the trip?', 'he canceled', 'did he cancel', 'does he cancel', '嵌入問句用直述句語序，不加 did'),
  ('The happy kid is wondering where ___.', 'the restroom is', 'is the restroom', 'does the restroom', '嵌入問句用直述句語序：主詞 + 動詞'),
  ('Susie wanted to know ___ the woman is the owner.', 'whether', 'what', 'who', '「是不是」用 whether 或 if'),
  ("The clerk can't remember ___ he knows the priests.", 'whether', 'what', 'who', '「認不認識」用 whether 或 if'),
  ('Could you tell me what time ___?', 'it is', 'is it', 'does it', '嵌入問句用直述句語序：主詞 + 動詞'),
 ],
 'HOL': [
  ('How can we reduce waste? We can reduce waste by ___ paper.', 'reusing', 'reuse', 'reused', 'by + V-ing'),
  ("He can conserve water by ___ it off while he's brushing his teeth.", 'turning', 'turn', 'turns', 'by + V-ing'),
  ('We can conserve energy by ___ clothes on a clothesline.', 'drying', 'dry', 'dries', 'by + V-ing'),
  ('We can reduce waste by ___ with reusable chopsticks.', 'eating', 'eat', 'ate', 'by + V-ing'),
  ('We can reduce pollution by ___ electric scooters.', 'riding', 'ride', 'rode', 'by + V-ing'),
  ("Take your own bag ___ you don't have to buy one.", 'so that', 'in order to', 'by', 'so that + 完整句子（不用加逗號）'),
  ("Take your own bag ___ you don't have to buy one.", 'so', 'to', 'by', 'so that 可以簡寫成 so'),
  ("We should turn off lights when we aren't using them ___ we can conserve energy.", 'so that', 'in order to', 'by', 'so that + 完整句子'),
  ('Tim brought an extra bag ___ he can pick up litter.', 'so that', 'in order to', 'by', 'so that + 完整句子'),
  ('We should create less noise so that ___ the environment around us.', 'we can improve', 'can improve', 'improving', 'so that 後面要有主詞 + 動詞'),
  ("There isn't a recycling bin in the park, ___ people throw plastic bottles into the trash.", 'so', 'to', 'by', 'so 連接兩個句子，前面加逗號'),
 ],
}
F = {
 'U5': [
  ('These priests are ___ than those priests.', 'richer', 'kinder', 'busier', 'richer 比較有錢'),
  ('The woman in the ___ wishes that the nurse would slow down.', 'wheelchair', 'kitchen', 'waiting room', 'wheelchair 輪椅'),
  ('Becky wishes she had brought her ___.', 'comic books', 'cookbooks', 'notebooks', 'comic books 漫畫書'),
  ('Do you know where my ___ is?', 'pencil', 'parcel', 'pen', 'pencil 鉛筆'),
  ('Does she remember why he ___ the trip?', 'canceled', 'planned', 'changed', 'canceled 取消'),
  ('The happy kid is wondering where the ___ is.', 'restroom', 'restaurant', 'classroom', 'restroom 廁所'),
  ('Susie wanted to know whether the woman is the ___.', 'owner', 'author', 'actor', 'owner 老闆；擁有者'),
  ('Could you tell me what ___ it is?', 'time', 'day', 'color', 'what time 幾點'),
 ],
 'HOL': [
  ("He can conserve water by turning it off while he's ___.", 'brushing his teeth', 'brushing his hair', 'washing his feet', 'brush his teeth 刷牙'),
  ('We can conserve energy by ___ on a clothesline.', 'drying clothes', 'trying clothes', 'drawing clouds', 'dry clothes 晾衣服'),
  ('We can reduce waste by eating with ___ chopsticks.', 'reusable', 'disposable', 'beautiful', 'reusable 可重複使用的'),
  ('We can reduce pollution by riding electric ___.', 'scooters', 'trains', 'bikes', 'electric scooters 電動機車'),
  ("Take your own ___ so that you don't have to buy one.", 'bag', 'cup', 'bottle', 'bag 袋子'),
  ("We should turn off ___ when we aren't using them so that we can conserve energy.", 'lights', 'fans', 'faucets', 'lights 燈'),
  ('Tim brought an extra bag so that he can pick up ___.', 'litter', 'leaves', 'letters', 'litter 垃圾'),
  ('We should create less ___ so that we can improve the environment around us.', 'noise', 'waste', 'pollution', 'noise 噪音'),
  ("There isn't a recycling bin in the park, so people throw ___ into the trash.", 'plastic bottles', 'paper plates', 'glass bottles', 'plastic bottles 塑膠瓶'),
 ],
}
P = {
 'U5': [
  ('The tour guide wishes he were a cook.', 'The tour guide wishes she were a cook.', 'The tour guide wishes he had a book.', '注意聽 he were a cook'),
  ('Those clerks are lazier than these clerks.', 'These clerks are lazier than those clerks.', 'Those clerks are crazier than these clerks.', '注意聽 Those ... lazier ... these'),
 ],
 'HOL': [],
}
def main(out):
  choice = {u: [dict(type='choice', q=q, opts=[a, x, y], a=0, tip=t) for q, a, x, y, t in r] for u, r in C.items()}
  listen = {u: [dict(type='lfill', say=q.replace('___', a), q=q, opts=[a, x, y], a=0, tip=t) for q, a, x, y, t in F[u]]
             + [dict(type='lpick', say=a, opts=[a, x, y], a=0, tip=t) for a, x, y, t in P[u]] for u in F}
  json.dump({'_說明': 'THC10 長句題，由 src/thc10_grammar.py 產生', 'cards': {}, 'everyday': {}, 'questions': choice, 'listening': listen},
            open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
main(sys.argv[1])
