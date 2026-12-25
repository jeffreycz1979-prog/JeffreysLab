// 閃示卡內建單元。每行一個字：英文|中文|圖示|詞性（圖示、詞性可省略）
// 圖庫 card-pics/ 有同名圖片時會優先用圖片。新增單元：照格式加一段，id 不要重複、上線後不要改
window.CARD_DECKS = [
  { id: 'xmas', group: 'fest', zh: '聖誕節', en: 'Christmas', words: `
Santa Claus|聖誕老人|🎅
Christmas tree|聖誕樹|🎄
reindeer|馴鹿|🦌
present|禮物|🎁
snowman|雪人|⛄
stocking|聖誕襪|🧦
bell|鈴鐺|🔔
star|星星|⭐
candle|蠟燭|🕯️
gingerbread man|薑餅人|🍪
sleigh|雪橇|🛷
angel|天使|👼` },
  { id: 'cny', group: 'fest', zh: '農曆新年', en: 'Chinese New Year', words: `
red envelope|紅包|🧧
firecracker|鞭炮|🧨
spring couplets|春聯|📜
dragon dance|舞龍|🐲
lion dance|舞獅|🦁
lantern|燈籠|🏮
dumpling|餃子|🥟
rice cake|年糕|🍘
tangerine|橘子|🍊
new clothes|新衣服|👗
family dinner|年夜飯|🍲
clean the house|大掃除|🧹` },
  { id: 'easter', group: 'fest', zh: '復活節', en: 'Easter', words: `
Easter egg|復活節彩蛋|🥚
bunny|小兔子|🐰
basket|籃子|🧺
chick|小雞|🐥
flower|花|🌷
candy|糖果|🍬
butterfly|蝴蝶|🦋
lamb|小羊|🐑` },
  { id: 'earth', group: 'fest', zh: '地球日', en: 'Earth Day', words: `
Earth|地球|🌍
recycle|回收|♻️
plant a tree|種樹|🌱
trash can|垃圾桶|🗑️
clean air|乾淨的空氣|🌬️
save water|省水|💧
turn off the light|關燈|💡
ride a bike|騎腳踏車|🚲
animal|動物|🐾
sun|太陽|☀️` },
  { id: 'mom', group: 'fest', zh: '母親節', en: 'Mother’s Day', words: `
mom|媽媽|👩
card|卡片|💌
carnation|康乃馨|💐
cake|蛋糕|🍰
hug|擁抱|🤗
kiss|親吻|😘
love|愛|❤️
gift|禮物|🎁` },
  { id: 'boat', group: 'fest', zh: '端午節', en: 'Dragon Boat Festival', words: `
dragon boat|龍舟|🚣
rice dumpling|粽子|🫔
drum|鼓|🥁
paddle|槳|🛶
river|河|🏞️
sachet|香包|👝
stand an egg|立蛋|🥚
race|比賽|🏁` },
  { id: 'moon', group: 'fest', zh: '中秋節', en: 'Moon Festival', words: `
moon|月亮|🌕
mooncake|月餅|🥮
pomelo|柚子|🍈
barbecue|烤肉|🍖
lantern|燈籠|🏮
rabbit|兔子|🐰
family|家人|👨‍👩‍👧
tea|茶|🍵` },
  { id: 'hw', group: 'fest', zh: '萬聖節', en: 'Halloween', words: `
pumpkin|南瓜|🎃
ghost|鬼|👻
witch|女巫|🧙‍♀️
bat|蝙蝠|🦇
spider|蜘蛛|🕷️
skeleton|骷髏|💀
vampire|吸血鬼|🧛
zombie|殭屍|🧟
candy|糖果|🍬
black cat|黑貓|🐈‍⬛
costume|服裝；裝扮|👗
trick or treat|不給糖就搗蛋|🍭` },
  { id: 'thanks', group: 'fest', zh: '感恩節', en: 'Thanksgiving', words: `
turkey|火雞|🦃
pumpkin pie|南瓜派|🥧
corn|玉米|🌽
apple|蘋果|🍎
leaf|葉子|🍁
family|家人|👨‍👩‍👧
dinner|晚餐|🍽️
thank you|謝謝|🙏` },

  { id: 'animal', group: 'basic', zh: '動物', en: 'Animals', words: `
cat|貓|🐱
dog|狗|🐶
bird|鳥|🐦
fish|魚|🐟
rabbit|兔子|🐰
duck|鴨子|🦆
pig|豬|🐷
cow|牛|🐮
lion|獅子|🦁
tiger|老虎|🐯
monkey|猴子|🐵
elephant|大象|🐘` },
  { id: 'food', group: 'basic', zh: '食物', en: 'Food', words: `
apple|蘋果|🍎
banana|香蕉|🍌
bread|麵包|🍞
egg|蛋|🥚
rice|飯|🍚
noodles|麵|🍜
pizza|披薩|🍕
cake|蛋糕|🍰
ice cream|冰淇淋|🍦
milk|牛奶|🥛
juice|果汁|🧃
water|水|💧` },
  { id: 'color', group: 'basic', zh: '顏色', en: 'Colors', words: `
red|紅色|🔴
orange|橘色|🟠
yellow|黃色|🟡
green|綠色|🟢
blue|藍色|🔵
purple|紫色|🟣
brown|咖啡色|🟤
black|黑色|⚫
white|白色|⚪` },
  { id: 'body', group: 'basic', zh: '身體', en: 'My body', words: `
eye|眼睛|👁️
ear|耳朵|👂
nose|鼻子|👃
mouth|嘴巴|👄
tooth|牙齒|🦷
hand|手|✋
arm|手臂|💪
leg|腿|🦵
foot|腳|🦶
hair|頭髮|💇` },
  { id: 'feel', group: 'basic', zh: '心情', en: 'Feelings', words: `
happy|開心的|😊
sad|難過的|😢
angry|生氣的|😠
tired|累的|😫
sleepy|想睡的|😴
scared|害怕的|😨
surprised|驚訝的|😲
hungry|餓的|🤤
thirsty|口渴的|🥤
sick|生病的|🤒` },
  { id: 'school', group: 'basic', zh: '教室', en: 'Classroom', words: `
book|書|📖
pencil|鉛筆|✏️
pen|筆|🖊️
ruler|尺|📏
eraser|橡皮擦|🧽
scissors|剪刀|✂️
backpack|書包|🎒
chair|椅子|🪑
clock|時鐘|🕐
teacher|老師|🧑‍🏫` },
  { id: 'weather', group: 'basic', zh: '天氣', en: 'Weather', words: `
sunny|晴朗的|☀️
cloudy|多雲的|☁️
rainy|下雨的|🌧️
snowy|下雪的|🌨️
windy|有風的|🌬️
hot|熱的|🥵
cold|冷的|🥶
rainbow|彩虹|🌈` },
  { id: 'go', group: 'basic', zh: '交通工具', en: 'Transportation', words: `
car|汽車|🚗
bus|公車|🚌
bike|腳踏車|🚲
train|火車|🚆
plane|飛機|✈️
boat|船|⛵
taxi|計程車|🚕
truck|卡車|🚚
scooter|機車|🛵
rocket|火箭|🚀` },
  { id: 'action', group: 'basic', zh: '動作', en: 'Actions', words: `
run|跑|🏃
walk|走路|🚶
jump|跳|🤸
swim|游泳|🏊
dance|跳舞|💃
sing|唱歌|🎤
read|閱讀|📖
draw|畫畫|🎨
eat|吃|🍽️
sleep|睡覺|😴` },

  { id: 'ia2u1', group: 'IA2', zh: 'IA2 U1 Mount Everest', en: 'IA2 U1 Mount Everest', words: `
amateur|業餘的；業餘者||n.
assist|協助|🤝|v.
avalanche|雪崩|🏔️|n.
border|邊界|🚧|n.
climate|氣候|🌍|n.
come across|偶然遇到||phr.
effort|努力；嘗試|💪|n.
express|表達|🗣️|v.
frostbite|凍傷|🥶|n.
glacier|冰河|🧊|n.
head|前往|🧭|v.
increase|增加|📈|v.
lead|帶領||v.
out of|用完；缺少||phr.
oxygen|氧氣||n.
pass out|昏倒|😵|phr.
pile|一堆|📚|n.
professional|專業的；專業人士|🧑‍💼|adj.
region|地區|🗺️|n.
service|服務|🛎️|n.
stable|穩定的|⚖️|adj.
steep|陡峭的|⛰️|adj.
trail|山路；小徑|🥾|n.
willing|願意的|🙋|adj.` },
];
