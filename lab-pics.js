// Jeffrey's Lab 共用：單字的圖片。跟閃示卡用同一套：自己的照片（IndexedDB jlab_cards）→ 自己選的表情符號 → 圖庫 card-pics/ → 內建圖示
// 先載入 card-pics/list.js、card-pics/decks.js。內建圖示表是從 flashcard_match.html 複製來的，那邊加了字，這裡也要加
const LabPics = (() => {
const E = {};
'apple🍎banana🍌orange🍊grape🍇lemon🍋strawberry🍓watermelon🍉peach🍑pear🍐cherry🍒pineapple🍍mango🥭kiwi🥝coconut🥥blueberry🫐tomato🍅potato🥔carrot🥕corn🌽onion🧅garlic🧄pepper🫑cucumber🥒broccoli🥦mushroom🍄vegetable🥦fruit🍎bread🍞cheese🧀egg🥚meat🥩chicken🍗beef🥩bacon🥓hamburger🍔burger🍔pizza🍕hot dog🌭sandwich🥪french fries🍟fries🍟salad🥗soup🍲noodle🍜rice🍚dumpling🥟sushi🍣spaghetti🍝pasta🍝cake🍰cookie🍪candy🍬chocolate🍫donut🍩ice cream🍦pie🥧honey🍯popcorn🍿milk🥛juice🧃tea🍵coffee☕water💧salt🧂butter🧈breakfast🍳lunch🍱dinner🍽️food🍱'
.concat('cat🐱dog🐶rabbit🐰mouse🐭rat🐀hamster🐹bear🐻panda🐼koala🐨tiger🐯lion🦁cow🐮pig🐷horse🐴sheep🐑goat🐐duck🦆hen🐔rooster🐓bird🐦parrot🦜penguin🐧owl🦉eagle🦅swan🦢turkey🦃frog🐸turtle🐢snake🐍lizard🦎crocodile🐊dinosaur🦕dragon🐉monkey🐵gorilla🦍elephant🐘giraffe🦒zebra🦓deer🦌kangaroo🦘camel🐫hippo🦛rhino🦏wolf🐺fox🦊raccoon🦝squirrel🐿️hedgehog🦔bat🦇fish🐟shark🦈whale🐳dolphin🐬octopus🐙crab🦀lobster🦞shrimp🦐snail🐌bee🐝butterfly🦋ant🐜spider🕷️ladybug🐞mosquito🦟worm🪱animal🐾pet🐶')
.concat('sun☀️moon🌙star⭐cloud☁️rain🌧️snow❄️wind🌬️storm⛈️rainbow🌈fire🔥tree🌳flower🌸rose🌹leaf🍃grass🌿mountain⛰️volcano🌋beach🏖️island🏝️sea🌊ocean🌊river🏞️lake🏞️desert🏜️forest🌲earth🌍world🌍weather🌤️sunny☀️cloudy☁️rainy🌧️snowy🌨️windy🌬️hot🥵cold🥶')
.concat('car🚗bus🚌taxi🚕truck🚚train🚆bike🚲bicycle🚲motorcycle🏍️scooter🛵plane✈️airplane✈️helicopter🚁boat⛵ship🚢rocket🚀ambulance🚑fire truck🚒police car🚓tractor🚜subway🚇mrt🚇traffic light🚦')
.concat('house🏠home🏠school🏫hospital🏥bank🏦hotel🏨store🏪shop🏪supermarket🛒restaurant🍽️library📚museum🏛️park🏞️zoo🦁farm🚜church⛪temple🛕castle🏰bridge🌉city🏙️factory🏭airport🛫post office🏣police station🚓bakery🥐movie theater🎬stadium🏟️tent⛺camp🏕️')
.concat('book📖pen🖊️pencil✏️ruler📏eraser🧽bag🎒backpack🎒scissors✂️glue🧴paper📄notebook📓dictionary📕map🗺️computer💻laptop💻phone📱telephone☎️camera📷television📺tv📺radio📻clock🕐watch⌚lamp💡light💡key🔑door🚪window🪟chair🪑bed🛏️sofa🛋️table🪑mirror🪞bathtub🛁toilet🚽shower🚿toothbrush🪥soap🧼umbrella☂️box📦gift🎁present🎁balloon🎈candle🕯️letter✉️mail✉️money💰coin🪙ticket🎫trophy🏆medal🏅flag🚩bell🔔battery🔋hammer🔨knife🔪fork🍴spoon🥄cup☕glass🥛baby bottle🍼bowl🥣plate🍽️basket🧺broom🧹robot🤖toy🧸doll🪆teddy bear🧸kite🪁puzzle🧩video game🎮')
.concat('shirt👔t-shirt👕pants👖jeans👖dress👗skirt👗coat🧥jacket🧥sweater🧶sock🧦shoe👟boot🥾hat👒cap🧢scarf🧣glove🧤glasses👓sunglasses🕶️ring💍crown👑swimsuit🩱')
.concat('eye👁️ear👂nose👃mouth👄tooth🦷teeth🦷tongue👅hand✋finger☝️arm💪leg🦵foot🦶feet🦶hair💇brain🧠heart❤️bone🦴face🙂baby👶boy👦girl👧man👨woman👩grandfather👴grandpa👴grandmother👵grandma👵father👨mother👩family👨‍👩‍👧friend🧑‍🤝‍🧑teacher🧑‍🏫student🧑‍🎓doctor🧑‍⚕️nurse👩‍⚕️police officer👮police👮firefighter🧑‍🚒farmer🧑‍🌾cook🧑‍🍳chef🧑‍🍳singer🧑‍🎤artist🧑‍🎨scientist🧑‍🔬astronaut🧑‍🚀pilot🧑‍✈️king🤴queen👸prince🤴princess👸ghost👻witch🧙‍♀️pirate🏴‍☠️clown🤡')
.concat('happy😊sad😢angry😠tired😫sleepy😴scared😨surprised😲sick🤒hungry🤤thirsty🥤bored😑worried😟excited🤩cry😭laugh😂love❤️think🤔sleep😴run🏃walk🚶jump🤸swim🏊dance💃sing🎤read📖write✍️draw🎨paint🎨eat🍽️drink🥤cook a meal🍳listen👂speak🗣️talk💬ride a bike🚴climb🧗fly🕊️drive🚗study📚play🎮shopping🛍️fishing🎣camping🏕️skiing⛷️surfing🏄')
.concat('ball⚽soccer⚽basketball🏀baseball⚾tennis🎾volleyball🏐football🏈badminton🏸table tennis🏓golf⛳boxing🥊music🎵guitar🎸piano🎹violin🎻drum🥁trumpet🎺movie🎬birthday🎂party🎉christmas🎄halloween🎃new year🎆red🔴orange color🟠yellow🟡green🟢blue🔵purple🟣brown🟤black⚫white⚪one1️⃣two2️⃣three3️⃣four4️⃣five5️⃣six6️⃣seven7️⃣eight8️⃣nine9️⃣ten🔟morning🌅night🌃medicine💊time⏰news📰recycle♻️trash🗑️garbage🗑️yes✅no❌')
.replace(/([a-z][a-z -]*)([^a-z]+)/g,(m,a,b)=>{E[a.trim()]=b});
const DECKS = (window.CARD_DECKS || []).map(d => { const ws = d.words.trim().split('\n').map(l => l.split('|')); ws.forEach(([en, , e]) => { const k = en.toLowerCase(); if (e && !Object.hasOwn(E, k)) E[k] = e; }); return { ...d, raw: ws.map(([en, zh]) => en + ' ' + (zh || '')).join('\n') }; });
const LIB = new Set(window.CARD_PICS || []), img = {}; let db = null, card = {};
try { card = JSON.parse(localStorage.getItem('jlab_cards_v1')) || {}; } catch (e) {}
const forms = k => [k, k.replace(/^(a|an|the) /, ''), k.replace(/ies$/, 'y'), k.replace(/es$/, ''), k.replace(/s$/, ''), k.replace(/-/g, ' ')];
const ready = new Promise(r => { try { const q = indexedDB.open('jlab_cards', 1); q.onupgradeneeded = () => q.result.createObjectStore('img'); q.onsuccess = () => { db = q.result; const c = db.transaction('img').objectStore('img').openCursor(); c.onsuccess = () => { const x = c.result; if (x) { img[x.key] = x.value; x.continue(); } else r(); }; c.onerror = () => r(); }; q.onerror = q.onblocked = () => r(); } catch (e) { r(); } });
const put = (k, v) => new Promise((ok, no) => { const x = db && db.transaction('img', 'readwrite'); const done = () => { if (v) img[k] = v; else delete img[k]; ok(); }; if (!x) return done(); if (v) x.objectStore('img').put(v, k); else x.objectStore('img').delete(k); x.oncomplete = done; x.onerror = x.onabort = no; });
// 回傳 { src } 或 { emoji }；沒有圖回傳 null
function of(en) {
  const k = en.toLowerCase(); if (img[k]) return { src: img[k], own: true }; const emo = card.emo || {}, own = card.own || {};
  if (!own[k]) { const x = forms(k).find(x => LIB.has(x)); if (x) return { src: 'card-pics/' + x.replace(/ /g, '-') + '.webp' }; }
  if (k in emo) return emo[k] ? { emoji: emo[k] } : null; const x = forms(k).find(x => Object.hasOwn(E, x)); return x ? { emoji: E[x] } : null;
}
function shrink(file, max = 640) {                               // 照片縮到 640px、白底，跟閃示卡一樣
  return new Promise((ok, no) => { const u = URL.createObjectURL(file), i = new Image(); i.onload = () => { const z = Math.min(1, max / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = Math.round(i.width * z); c.height = Math.round(i.height * z); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', .85)); }; i.onerror = no; i.src = u; });
}
return { ready, of, put, shrink, DECKS, sets: (card.sets || []).filter(s => s && s.raw) };
})();
