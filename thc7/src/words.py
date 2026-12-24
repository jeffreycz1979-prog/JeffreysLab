# Level 7 島（Tree House 7）單字表：單字範圍對齊課本 U1–U6＋Holiday；英文定義、例句全部原創（Jeffrey 2026/12/24：不要用太多教材內容）
# 欄位：單字 | 詞性 | 中文 | 英文定義 | 例句 | 例句中文 | （可省略）關鍵字 | （可省略）備註
# 關鍵字：遊戲只拼這個字；6 個字以上的長句、長片語在挑戰與抽查也只填這個字（index.html 的 LONG_SENT）
import csv, sys

U = {}
U['U1'] = [
  ('It hurts.', '慣用語', '好痛。', 'what you say when a part of your body feels bad', "Don't touch my foot. It hurts!", '別碰我的腳。好痛！'),
  ('a cut on my thumb', 'n.', '在我的拇指上的割傷', 'an open place on the short, thick finger', 'I got a cut on my thumb when I opened the box.', '我開箱子時割傷了拇指。', 'thumb'),
  ('a summer camp', 'n.', '夏令營', 'a place where kids stay and play when school is out', 'We learned to swim at a summer camp.', '我們在夏令營學會游泳。', 'camp'),
  ('crash', 'v.', '衝撞', 'to hit something hard while moving', 'Slow down, or you will crash into the wall.', '慢一點，不然你會撞上牆。'),
  ('warm up', 'v.', '暖身動作', 'to get your body ready before sports', "Let's warm up before we run.", '我們跑步前先暖身吧。', 'warm'),
  ('wheelchair', 'n.', '輪椅', 'a seat that rolls, for people who cannot walk', 'The man in the wheelchair is very fast.', '坐輪椅的那個男人速度很快。'),
  ('a bruise on her knee', 'n.', '在她膝蓋上的瘀青', 'a dark mark on the middle of her leg', 'She fell down and got a bruise on her knee.', '她跌倒，膝蓋瘀青了。', 'bruise'),
  ('a town', 'n.', '城鎮', 'a place with houses and shops, smaller than Taipei', 'My aunt lives in a town by the sea.', '我阿姨住在海邊的小鎮。'),
  ('ambulance', 'n.', '救護車', 'a car that takes sick or hurt people to the hospital', 'Move over! An ambulance is coming.', '讓一讓！救護車來了。'),
  ('helmet', 'n.', '安全帽', 'a hard hat that keeps your head safe', 'Put on your helmet before you ride your bike.', '騎腳踏車前先戴上安全帽。'),
  ('the country', 'n.', '鄉村', 'a quiet place with farms and trees', 'The air is clean in the country.', '鄉下的空氣很乾淨。'),
  ('uncomfortable', 'adj.', '不舒適的', 'not feeling good on your body', 'These shoes are too small and uncomfortable.', '這雙鞋太小，穿起來不舒服。'),
  ('a broken arm', 'n.', '骨折的手臂', 'when the bone between your hand and shoulder is hurt', "He can't play baseball with a broken arm.", '他手臂骨折，不能打棒球。', 'broken'),
  ('cast', 'n.', '（固定骨折用的）石膏', 'a hard cover that helps a bone get better', 'My friends drew pictures on my cast.', '我朋友在我的石膏上畫圖。'),
  ('comfortable', 'adj.', '舒適的', 'soft and nice to sit on or wear', 'This sofa is so comfortable that I fell asleep.', '這張沙發好舒服，我都睡著了。'),
  ('excellent', 'adj.', '優秀的', 'very, very good', "You got 100! That's excellent!", '你考一百分！太優秀了！'),
  ('go on vacation', 'v.', '去度假', 'to travel and relax when you have no school or work', 'We go on vacation every summer.', '我們每年夏天都去度假。', 'vacation'),
  ('hurt my ankle', 'v.', '傷了我的腳踝', 'to do something bad to the place above my foot', 'I hurt my ankle when I jumped off the steps.', '我從台階跳下來時傷了腳踝。', 'ankle'),
  ('a bump on his head', 'n.', '在他頭上的腫塊', 'a round, raised place he gets after hitting a door', 'He got a bump on his head when he hit the door.', '他撞到門，頭上腫了一個包。', 'bump'),
  ('a city', 'n.', '城市', 'a very big place with many people and tall buildings', 'Taipei is a city with many tall buildings.', '台北是一座有很多高樓的城市。'),
  ('awful', 'adj.', '可怕的；極糟的', 'very, very bad', "The soup tastes awful. I can't eat it.", '這湯難喝極了。我喝不下去。'),
  ('bite my lip', 'v.', '咬著我的嘴唇', 'to close my teeth on a part of my mouth', 'I sometimes bite my lip when I eat too fast.', '我吃太快時，有時會咬到嘴唇。', 'lip'),
  ('rest', 'v.', '休息', 'to stop working and relax', 'You look tired. Sit down and rest.', '你看起來很累。坐下來休息。'),
  ('score a point', 'v.', '得一分', 'to get one more in a game', 'We need to score a point to win the game.', '我們需要得一分才能贏得比賽。', 'score'),
]
U['U2'] = [
  ('Keep your eye on the ball.', '慣用語', '密切注視球。', 'what a coach says when you should watch carefully', "Keep your eye on the ball. Don't look at me!", '眼睛看著球。別看我！', 'eye'),
  ('Me neither.', '慣用語', '我也不。', "what you say when you don't like or do it, just like your friend", '"I don\'t like onions." "Me neither."', '「我不喜歡洋蔥。」「我也不喜歡。」'),
  ('batter', 'n.', '打擊手', 'the person who tries to hit in baseball', 'The batter hit the ball over the wall.', '打擊手把球打到牆外。'),
  ('coach', 'n.', '教練', 'a person who teaches a team', 'Our coach is strict but kind.', '我們的教練很嚴格但人很好。'),
  ('pitcher', 'n.', '投手', 'the person who throws to the other team in baseball', 'The pitcher threw the ball very fast.', '投手球投得很快。'),
  ('teammate', 'n.', '隊友', 'a person who plays on the same side as you', 'I gave the ball to my teammate.', '我把球傳給我的隊友。'),
  ('base', 'n.', '（棒球）壘', 'one of the four places you run to in baseball', 'Run to first base now!', '現在快跑到一壘！'),
  ('duck down', 'v.', '突然低下身', 'to move your head and body low quickly', 'Duck down! The ball is coming!', '低下身！球來了！', 'duck'),
  ('empty', 'adj.', '空的', 'with nothing inside', 'My water bottle is empty.', '我的水壺是空的。'),
  ('glove', 'n.', '手套', 'something you wear on your hand to catch in baseball', 'I left my baseball glove on the bus.', '我把棒球手套忘在公車上了。'),
  ('sit on the bench', 'v.', '坐在長凳上', 'to wait on a long seat and not play', 'New players often sit on the bench first.', '新球員常常要先坐在長凳上。', 'bench'),
  ('stand close to', 'v.', '站得離…很近', 'to be on your feet very near something', "Don't stand close to the fire.", '不要站得離火很近。', 'close'),
  ('afraid of the ball', 'adj.', '怕球', 'scared that something round will hit you', "He is afraid of the ball, so he can't catch it.", '他怕球，所以接不到。', 'afraid'),
  ('forever', 'adv.', '永遠', 'for all time, with no end', 'We will be friends forever.', '我們會永遠當朋友。'),
  ('home plate', 'n.', '本壘', 'the place where you stand to hit in baseball', 'She ran back to home plate and scored.', '她跑回本壘得分。', 'plate'),
  ('move toward', 'v.', '往…移動', 'to go nearer to something', 'The dark clouds move toward the mountain.', '烏雲往山那邊移動。', 'toward'),
  ('player', 'n.', '球員', 'a person in a game or on a team', 'Every player on the team has a number.', '隊上每個球員都有號碼。'),
  ('swing a bat', 'v.', '揮（球）棒', 'to move a long stick to hit something in baseball', 'Mia can swing a bat really hard.', 'Mia 揮棒很用力。', 'swing'),
  ('Good job!', '慣用語', '做得好！', 'what you say when someone does well', 'Good job! You cleaned your room.', '做得好！你把房間整理好了。'),
  ('Me too.', '慣用語', '我也是。', 'what you say when you feel the same way', '"I love pizza!" "Me too."', '「我愛披薩！」「我也是。」'),
  ('fielder', 'n.', '外野手', 'a baseball player who catches far from the batter', 'The fielder jumped up and caught the ball.', '外野手跳起來接到球。'),
  ('join a team', 'v.', '加入一隊', 'to become one of the players in a group', 'I want to join a team at school.', '我想在學校加入球隊。', 'join'),
  ('nod your head', 'v.', '點點你的頭', 'to move your face up and down to say yes', 'Just nod your head if you understand.', '如果你懂了，點點頭就好。', 'nod'),
  ('step away from', 'v.', '從…走開', 'to move your feet so you are not near something', 'Please step away from the train door.', '請離開車門。', 'step'),
]
U['U3'] = [
  ('Give her another chance.', '慣用語', '給她另一次機會。', 'let the girl try one more time', 'She said sorry. Give her another chance.', '她道歉了。再給她一次機會吧。', 'chance'),
  ("Three strikes and you're out.", '慣用語', '三振出局。', 'a baseball rule: miss it 3 times and stop', "Remember the rule: Three strikes and you're out.", '記住規則：三振出局。', 'strikes'),
  ('a glad coach', 'n.', '開心的教練', 'a happy sports teacher', 'After we won, we had a glad coach.', '我們贏了之後，教練很開心。', 'glad'),
  ('pass the ball', 'v.', '傳球', 'to throw or kick it to a teammate', 'Quick! Pass the ball to Leo!', '快！把球傳給 Leo！', 'pass'),
  ('teach (someone) how to play', 'v.', '教（某人）怎麼玩', 'to show a person the way to do a game', 'My brother will teach me how to play chess.', '我哥哥會教我怎麼下西洋棋。', 'teach'),
  ('walk past the field', 'v.', '走過球場', 'to go by the place where people do sports', 'I walk past the field on my way to school.', '我上學途中會走過球場。', 'field'),
  ('buy a ticket', 'v.', '買票', 'to pay so you can go in or get on', 'You have to buy a ticket before you get on the train.', '上火車前你必須買票。', 'ticket'),
  ('decide to play badminton', 'v.', '決定打羽毛球', 'to choose a game with a net and a light, white thing', "When it's not windy, we decide to play badminton.", '沒風的時候，我們就決定打羽毛球。', 'badminton'),
  ('grow up', 'v.', '長大', 'to change from a child to an adult', 'I want to be a doctor when I grow up.', '我長大後想當醫生。', 'grow'),
  ('hit the shuttlecock back and forth', 'v.', '把羽毛球打來打去', 'what two people do in badminton', 'We hit the shuttlecock back and forth fifty times.', '我們把羽毛球來回打了五十下。', 'shuttlecock'),
  ('hit the tennis ball back', 'v.', '把網球打回來', 'to return a small yellow thing with a racket', 'I ran fast and hit the tennis ball back.', '我跑得很快，把網球打回去。', 'tennis'),
  ('shoot the basketball', 'v.', '投籃', 'to throw it up at the hoop', 'Bend your knees and shoot the basketball.', '彎曲膝蓋，然後投籃。', 'shoot'),
  ('a noisy crowd', 'n.', '喧鬧的人群', 'a lot of loud people in one place', "There was a noisy crowd, so I couldn't hear you.", '人群很吵，所以我聽不到你說話。', 'crowd'),
  ('hurt your chin', 'v.', '傷到你的下巴', 'to get a cut or bump under your mouth', "Be careful, or you'll hurt your chin.", '小心，不然你會傷到下巴。', 'chin'),
  ('near the basket', 'prep.', '靠近籃框', 'not far from the hoop', "It's easier to score near the basket.", '靠近籃框比較容易得分。', 'basket'),
  ('on the way to the game', 'prep.', '往球賽的路上', 'when you are going to watch or play sports', 'We ate sandwiches on the way to the game.', '我們在去比賽的路上吃了三明治。', 'way'),
  ('steal the ball', 'v.', '搶球／抄球', 'to quickly take it from the other team', 'Watch Mia! She can steal the ball in one second.', '看 Mia！她一秒就能把球抄走。', 'steal'),
  ('talk about soccer', 'v.', '談論足球', 'to say things about a game you play with your feet', 'My dad and my uncle always talk about soccer.', '我爸爸和叔叔總是在聊足球。', 'soccer'),
  ('His face turned red.', '慣用語', '他的臉變紅了。', 'what happened when he felt shy or angry', 'Everyone looked at Leo. His face turned red.', '大家都看著 Leo。他的臉變紅了。', 'red'),
  ('a talented player', 'n.', '有天份的球員', 'a person who is naturally very good at a game', 'Mia is a talented player. She learns very fast.', 'Mia 是個有天份的球員。她學得很快。', 'talented'),
  ('babysit', 'v.', '臨時代人看顧小孩', 'to take care of a child when the parents are out', 'My cousin will babysit us tonight.', '今晚我表姊會照顧我們。'),
  ('have a job', 'v.', '有工作', 'to work and get money', 'My parents both have a job.', '我爸媽都有工作。', 'job'),
  ('kick the soccer ball', 'v.', '踢足球', 'to hit it with your foot', 'Kick the soccer ball into the net!', '把足球踢進球網！', 'kick'),
  ('stick out my tongue', 'v.', '伸出我的舌頭', 'to open my mouth and show the pink part', 'The doctor asked me, so I had to stick out my tongue.', '醫生要求我，所以我得伸出舌頭。', 'tongue'),
]
U['U4'] = [
  ("Let's get out of here!", '慣用語', '我們離開這裡！', 'what you say when you want everyone to leave now', "It's too dark and scary. Let's get out of here!", '這裡又暗又可怕。我們離開這裡吧！', 'get'),
  ('a bunch of doughnuts', 'n.', '一堆甜甜圈', 'many round, sweet cakes with a hole', 'Dad came home with a bunch of doughnuts.', '爸爸帶了一堆甜甜圈回家。', 'doughnuts'),
  ('a family of humans', 'n.', '人類一家人', 'parents and children who are people', 'In the story, a family of humans lives with a bear.', '故事裡，人類一家人和一隻熊住在一起。', 'humans'),
  ('a family of mice', 'n.', '老鼠一家子', 'small gray animals, parents and babies', 'I found a family of mice under the old box.', '我在舊箱子下發現老鼠一家子。', 'mice'),
  ('a package of spaghetti', 'n.', '一包義大利麵條', 'a bag of long, thin noodles from Italy', 'We need a package of spaghetti for dinner.', '我們晚餐需要一包義大利麵條。', 'spaghetti'),
  ('finish', 'v.', '結束', 'to do the last part of something', 'You can play after you finish your homework.', '寫完功課就可以玩。'),
  ('a bottle of soy sauce', 'n.', '一瓶醬油', 'something dark and salty that you cook with', 'Can you buy a bottle of soy sauce for me?', '你可以幫我買一瓶醬油嗎？', 'sauce'),
  ('a carton of milk', 'n.', '一盒牛奶', 'a white drink in a paper box', 'Leo drinks a carton of milk every morning.', 'Leo 每天早上喝一盒牛奶。', 'carton'),
  ('enter', 'v.', '進入', 'to go into a place', 'Knock on the door before you enter.', '進來之前先敲門。'),
  ('have enough shelves', 'v.', '有足夠的架子', 'to own all the places you need to put books on', "We don't have enough shelves for all these books.", '我們的架子不夠放這麼多書。', 'shelves', '單數 shelf'),
  ('move out', 'v.', '搬出', 'to leave your home and live in another place', 'Our neighbors will move out next week.', '我們的鄰居下星期要搬走。', 'move'),
  ('worry about supper', 'v.', '擔心晚餐', 'to think too much about the evening meal', "Don't worry about supper. I'll order pizza.", '別擔心晚餐。我會訂披薩。', 'worry'),
  ('a can of soup', 'n.', '一罐湯', 'hot food you drink, in a metal thing', 'I ate a can of soup because I was sick.', '我生病了，所以喝了一罐湯。', 'soup'),
  ('begin', 'v.', '開始', 'to start', 'The movie will begin at seven.', '電影七點開始。'),
  ('exit', 'v.', '離開；走出去', 'to go out of a place', 'Please exit the bus by the back door.', '請從後門下公車。'),
  ('gather', 'v.', '聚集', 'to come together in one place', 'We gather at Grandma\'s house every Sunday.', '我們每個星期天都在奶奶家聚會。'),
  ('make sure', 'v.', '確認', 'to check that something is right', 'Make sure the door is locked.', '確認門鎖好了。', 'sure'),
  ('pour the water', 'v.', '倒水', 'to make a drink go from a bottle into a cup', 'Slowly pour the water into the cup.', '慢慢把水倒進杯子裡。', 'pour'),
  ('Cut it out!', '慣用語', '停止（做某事）！', 'what you say when you want someone to stop', "Cut it out! I'm trying to sleep.", '別鬧了！我想睡覺。'),
  ('What does that mean?', '慣用語', '那是什麼意思？', "what you ask when you don't understand", "I don't know this word. What does that mean?", '我不認識這個字。那是什麼意思？', 'mean'),
  ('a bag of flour', 'n.', '一袋麵粉', 'white powder you use to make bread', 'We used a bag of flour to make bread.', '我們用一袋麵粉做麵包。', 'flour'),
  ('a jar of jam', 'n.', '一瓶果醬', 'sweet fruit in a glass thing, for bread', 'There is a jar of jam next to the bread.', '麵包旁邊有一瓶果醬。', 'jam'),
  ('move in', 'v.', '搬進', 'to start living in a new home', 'A new family will move in next door.', '隔壁會有新的一家人搬進來。', 'move'),
  ('pack up the snacks', 'v.', '打包點心', 'to put small foods into a bag to take with you', "Let's pack up the snacks for the picnic.", '我們打包點心去野餐吧。', 'snacks'),
]
U['U5'] = [
  ('bend a stem in half', 'v.', '將莖對半折彎', 'to make the long part of a flower into two', "Don't bend a stem in half, or the flower will die.", '不要把莖對半折彎，不然花會死掉。', 'stem'),
  ('pick berries', 'v.', '摘莓果', 'to take small, sweet fruits off a plant', 'We pick berries on the farm every spring.', '我們每年春天都在農場摘莓果。', 'berries'),
  ('plant a seed', 'v.', '播種', 'to put something small in the ground so it can grow', 'First, plant a seed. Then, water it every day.', '先播種，然後每天澆水。', 'seed'),
  ('return', 'v.', '返回', 'to come or go back', 'The birds return to this tree every year.', '這些鳥每年都回到這棵樹。'),
  ('roof', 'n.', '屋頂', 'the top cover of a house', 'The ball is on the roof!', '球在屋頂上！'),
  ('run out of (something)', 'v.', '用完（某物）', 'to have no more left', 'We always run out of milk on Fridays.', '我們星期五總是把牛奶喝光。', 'run'),
  ('cause trouble', 'v.', '製造麻煩', 'to make problems for other people', 'Please be good and don\'t cause trouble.', '請乖乖的，不要製造麻煩。', 'trouble'),
  ('first floor', 'n.', '一樓', 'the part of a building you walk into from the street', 'The library is on the first floor.', '圖書館在一樓。', 'floor'),
  ('for a while', '時間片語', '一會兒', 'not a very long time', 'Sit here for a while and rest.', '在這裡坐一會兒休息一下。', 'while'),
  ('get bitten by a dog', 'v.', '被狗咬', 'when an animal that barks hurts you with its teeth', "Don't pull its tail, or you'll get bitten by a dog.", '別拉牠的尾巴，不然你會被狗咬。', 'bitten'),
  ('get scratched by a cat', 'v.', '被貓抓', 'when an animal that says meow hurts you with its nails', 'Be gentle, or you might get scratched by a cat.', '溫柔一點，不然你可能會被貓抓。', 'scratched'),
  ('get stung by a bee', 'v.', '被蜜蜂螫', 'when a yellow and black insect hurts you', 'Stay away from the flowers, or you may get stung by a bee.', '離花遠一點，不然你可能會被蜜蜂螫。', 'stung'),
  ('complain', 'v.', '抱怨', 'to say that you are not happy about something', 'My sister and I never complain about the food.', '我和姊姊從不抱怨食物。'),
  ('false', 'adj.', '不正確的', 'not right; wrong', '"Fish can fly" is false.', '「魚會飛」是不正確的。'),
  ('let go of', 'v.', '放開', 'to stop holding something', "Don't let go of my hand when we cross the street.", '過馬路時不要放開我的手。', 'let'),
  ('search for (something)', 'v.', '尋找（某物）', 'to look carefully to find it', 'We have to search for the lost key.', '我們得去找那把弄丟的鑰匙。', 'search'),
  ('slide down a branch', 'v.', '從樹枝滑下來', 'to move smoothly to the ground on a part of a tree', 'I saw a little monkey slide down a branch.', '我看到一隻小猴子從樹枝滑下來。', 'branch'),
  ('true', 'adj.', '確實的', 'right; not a lie', 'Is it true that you have six cats?', '你真的有六隻貓嗎？'),
  ('basement', 'n.', '地下室', 'the room under a house', 'We keep our old toys in the basement.', '我們把舊玩具放在地下室。'),
  ('check', 'v.', '檢查', 'to look at something to see if it is OK', 'Check your answers before you hand in the test.', '交考卷前檢查你的答案。'),
  ('fence', 'n.', '籬笆；圍欄', 'something made of wood around a yard', 'The dog jumped over the fence.', '那隻狗跳過籬笆。'),
  ('frown', 'v.', '皺眉', 'to make a sad or angry face', "Don't frown. Smile for the picture!", '別皺眉。拍照要笑一個！'),
  ('hang on to', 'v.', '緊握', 'to hold something and not drop it', "It's windy. Hang on to your hat!", '風很大。抓緊你的帽子！', 'hang'),
  ('waste time', 'v.', '浪費時間', 'to use minutes or hours in a bad way', "Don't waste time. The bus is coming!", '別浪費時間。公車要來了！', 'waste'),
]
U['U6'] = [
  ('a head of cabbage', 'n.', '一顆包心菜', 'a round, green vegetable with many leaves', 'Mom cut a head of cabbage for the soup.', '媽媽切了一顆包心菜煮湯。', 'cabbage'),
  ("It's getting late.", '慣用語', '時間漸漸晚了。', 'what you say when it is almost time to go home', "It's getting late. We should go home.", '時間晚了。我們該回家了。', 'late'),
  ('Of course not.', '慣用語', '當然不。', 'a strong way to say no', '"Did you eat my cake?" "Of course not."', '「你吃了我的蛋糕嗎？」「當然沒有。」', 'course'),
  ('cut through the garden', 'v.', '從花園抄近路', 'to go a short way between flowers and vegetables', 'If you cut through the garden, you will get there faster.', '如果從花園抄近路，你會更快到。', 'through'),
  ('real', 'adj.', '真的', 'not a toy or a copy', 'Is that a real diamond or a plastic one?', '那是真的鑽石還是塑膠的？'),
  ('take a trip', 'v.', '走一趟；旅行', 'to travel to a place', "Let's take a trip to Hualien.", '我們去花蓮旅行吧。', 'trip'),
  ('a bag of onions', 'n.', '一袋洋蔥', 'some round vegetables that make you cry', 'Grandpa carried a bag of onions to the kitchen.', '爺爺把一袋洋蔥搬到廚房。', 'onions'),
  ('a box of mushrooms', 'n.', '一盒蘑菇', 'some small foods that look like umbrellas', 'We put a box of mushrooms on the pizza.', '我們放了一盒蘑菇在披薩上。', 'mushrooms'),
  ('all kinds of vegetables', 'n.', '各種蔬菜', 'carrots, corn, cabbage and many more', 'You can buy all kinds of vegetables at the market.', '你可以在市場買到各種蔬菜。', 'vegetables'),
  ('an ear of corn', 'n.', '一穗玉米', 'a long, yellow vegetable that you hold and bite', 'I ate an ear of corn at the night market.', '我在夜市吃了一根玉米。', 'corn'),
  ('except for the broccoli', 'prep.', '除了綠花椰菜', 'all of it but not the green one like a small tree', 'Leo ate everything except for the broccoli.', '除了綠花椰菜，Leo 全都吃光了。', 'broccoli'),
  ('finally', 'adv.', '最後；終於', 'after a long time', 'We waited for an hour, and the bus finally came.', '我們等了一小時，公車終於來了。'),
  ('fake', 'adj.', '假的', 'made to look like something, but it is not', 'Those flowers are fake. They never die.', '那些花是假的。它們不會枯死。'),
  ('get in', 'v.', '上車（指小型車，如汽車、計程車）', 'to go into a car or a taxi', "Get in the car! We're late.", '上車！我們遲到了。', 'get'),
  ('get lost', 'v.', '迷路', "to not know where you are", 'Take a map so you don\'t get lost.', '帶著地圖才不會迷路。', 'lost'),
  ('lead', 'v.', '帶（路）', 'to go first and show the way', 'You know the way, so you can lead us.', '你認得路，所以你可以帶我們走。'),
  ('several potatoes', 'n.', '幾個馬鈴薯', 'more than two brown vegetables used to make fries', 'We need several potatoes to make the soup.', '我們需要幾個馬鈴薯來煮湯。', 'potatoes'),
  ('the edge of the stream', 'n.', '溪邊', 'the side of a very small river', 'We saw a frog at the edge of the stream.', '我們在溪邊看到一隻青蛙。', 'stream'),
  ("I don't care.", '慣用語', '我不在乎。', 'what you say when something is not important to you', "You can have the last cookie. I don't care.", '最後一塊餅乾給你。我不在乎。', 'care'),
  ('Whose is this?', '慣用語', '這是誰的？', 'what you ask when you find something', 'I found a red hat. Whose is this?', '我找到一頂紅帽子。這是誰的？', 'whose'),
  ('a bunch of carrots', 'n.', '一堆紅蘿蔔', 'some long, orange vegetables that rabbits like', 'The rabbit ate a bunch of carrots.', '那隻兔子吃了一堆紅蘿蔔。', 'carrots'),
  ('a couple of cucumbers', 'n.', '幾條黃瓜', 'two or three long, green vegetables', 'Cut a couple of cucumbers for the salad.', '切幾條黃瓜做沙拉。', 'cucumbers'),
  ('get out of', 'v.', '下車（指小型車，如汽車、計程車）', 'to leave a car or a taxi', 'Be careful when you get out of the taxi.', '下計程車時要小心。', 'out'),
  ('realize', 'v.', '了解；領悟', 'to suddenly know or understand something', "Sometimes I don't realize how late it is.", '有時候我沒發現已經這麼晚了。'),
]
U['HOL'] = [
  ('buy lots of food', 'v.', '買很多食物', 'to get many things to eat from the store', 'We buy lots of food before the holiday.', '我們在過節前買很多食物。', 'food'),
  ('clean the house', 'v.', '打掃房子', 'to wash and tidy your home', 'Everyone helps clean the house.', '大家都幫忙打掃房子。', 'clean'),
  ('decorate the living room', 'v.', '佈置客廳', 'to make the place with the sofa look pretty', 'We use red paper to decorate the living room.', '我們用紅紙佈置客廳。', 'decorate'),
  ('get some new clothes', 'v.', '買些新衣', 'to have shirts and pants you never wore before', 'I want to get some new clothes for the party.', '我想為派對買些新衣服。', 'clothes'),
  ('put up spring couplets', 'v.', '貼春聯', 'to stick red paper with lucky words by the door', 'Dad lets me put up spring couplets by the door.', '爸爸讓我在門邊貼春聯。', 'couplets'),
  ('receive red envelopes', 'v.', '收紅包', 'to get lucky money from older people', 'Children are happy to receive red envelopes.', '小朋友收紅包都很開心。', 'envelopes'),
  ('Chinese New Year', 'n.', '中國農曆新年', 'the biggest holiday in Taiwan, in January or February', 'My family eats together on Chinese New Year.', '我們家過年時會一起吃飯。', 'Chinese'),
  ('pray to my ancestors', 'v.', '祭拜我的祖先', 'to show respect to family who lived long ago', 'I pray to my ancestors with my grandparents.', '我和爺爺奶奶一起祭拜祖先。', 'ancestors'),
  ('set off firecrackers', 'v.', '放鞭炮', 'to make small, loud red things go bang', "Don't set off firecrackers near people.", '不要在人旁邊放鞭炮。', 'firecrackers'),
  ('stay up all night', 'v.', '通宵守歲', 'to not go to bed until morning', 'I tried to stay up all night, but I fell asleep.', '我想熬夜守歲，可是睡著了。', 'night'),
  ('visit relatives', 'v.', '拜訪親戚', 'to go and see aunts, uncles and cousins', 'We take a train to visit relatives in Tainan.', '我們搭火車去台南拜訪親戚。', 'relatives'),
  ('watch a dragon dance', 'v.', '看舞龍', 'to see people move a long, colorful animal to drums', 'We went to the temple to watch a dragon dance.', '我們去廟裡看舞龍。', 'dragon'),
]

OPEN = {'U1'}   # 開放的單元：Level 7 起一單元一單元開（Jeffrey 2026/12/23），照 v2 單元開始日加進來；Holiday 看上課時間
HEAD = ['ID', '單字', '類型', '詞性', '音標', '中文', '英文定義', '例句', '例句中文', '教材', '單元', '課次', 'CEFR', '狀態', '備註', '開放', '關鍵字']

def kind(word, pos):
    if pos == '慣用語': return '句子'
    return '片語' if ' ' in word else '單字'

rows, n = [], 0
for u in ['U1', 'U2', 'U3', 'U4', 'U5', 'U6', 'HOL']:
    assert len(U[u]) == (12 if u == 'HOL' else 24), (u, len(U[u]))
    for t in U[u]:
        n += 1
        word, pos, zh, de, ex, exzh = t[:6]
        key, note = (t[6] if len(t) > 6 else ''), (t[7] if len(t) > 7 else '')
        assert not key or key.lower() in word.lower().replace('.', '').replace('?', '').split(), (word, key)
        assert len(word.split()) < 6 or key, word
        rows.append([f'D{n:04d}', word, kind(word, pos), pos, '', zh, de, ex, exzh, '七級', u, '', '', '', note, '' if u in OPEN else 'N', key])
for c in (1, 5, 8):
    v = [r[c] for r in rows]; d = {x for x in v if v.count(x) > 1}; assert not d, d

out = sys.argv[1]
with open(out, 'w', encoding='utf-8', newline='') as f:
    w = csv.writer(f, lineterminator='\n'); w.writerow(HEAD); w.writerows(rows)
print(len(rows), 'rows →', out)
