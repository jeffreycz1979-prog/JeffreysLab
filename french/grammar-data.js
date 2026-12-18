// 法文小學堂 — grammar lessons (A1 → B1)
// Each lesson: id, lv, title, zh, learn (HTML), ex (examples [French, English]), qs (questions)
// Question types:
//   { t: 'mc', q: 'question with ___', o: ['option', ...], a: index of correct option, why: 'explanation' }
//   { t: 'type', q: 'question with ___', a: ['accepted answer', ...], why: 'explanation' }
const LESSONS = [

// ───────────────────────────── A1 ─────────────────────────────
{ id: 'articles', lv: 'A1', title: 'Nouns & articles', zh: '名詞的性別與冠詞',
  learn: `<p>Every French noun is <b class="m">masculine</b> or <b class="f">feminine</b>. Always learn a noun <b>with its article</b>.</p>
<table class="tbl"><tr><th></th><th>the</th><th>a / some</th></tr>
<tr><td class="m">masculine</td><td>le</td><td>un</td></tr>
<tr><td class="f">feminine</td><td>la</td><td>une</td></tr>
<tr><td>before a vowel / silent h</td><td>l'</td><td>un / une</td></tr>
<tr><td>plural</td><td>les</td><td>des</td></tr></table>
<p>The plural <b>-s</b> is usually silent, so you hear the plural in the article: <i>le chat / les chats</i>.</p>
<div class="tip">💡 Endings that are <b>usually feminine</b>: -tion, -té, -ette, -ure, -ie. <b>Usually masculine</b>: -ment, -age, -eau, -isme. (Exceptions exist: la plage, l'eau.)</div>`,
  ex: [['le livre, la table, l\'école', 'the book, the table, the school'], ['un chat et une souris', 'a cat and a mouse'], ['les enfants', 'the children'], ['des pommes', 'some apples']],
  qs: [
    { t: 'mc', q: '___ livre (book, masculine)', o: ['le', 'la', "l'"], a: 0, why: 'livre is masculine and starts with a consonant → le.' },
    { t: 'mc', q: '___ maison', o: ['le', 'la', "l'"], a: 1, why: 'maison is feminine → la.' },
    { t: 'mc', q: '___ école', o: ['le', 'la', "l'"], a: 2, why: 'école starts with a vowel → l\'.' },
    { t: 'mc', q: '___ enfants', o: ['le', 'les', 'des'], a: 1, why: '"the children" → les.' },
    { t: 'type', q: "J'ai ___ chat. (a)", a: ['un'], why: 'chat is masculine → un.' },
    { t: 'type', q: 'Elle a ___ voiture. (a)', a: ['une'], why: 'voiture is feminine → une.' },
    { t: 'type', q: 'Il y a ___ pommes sur la table. (some)', a: ['des'], why: 'Plural "some" → des.' },
    { t: 'mc', q: '___ eau est froide.', o: ['Le', 'La', "L'"], a: 2, why: 'eau starts with a vowel → l\' (it is feminine).' },
    { t: 'mc', q: 'Which ending is usually feminine?', o: ['-ment', '-tion', '-age'], a: 1, why: '-tion words are feminine: la nation, la question.' },
  ]},

{ id: 'negation', lv: 'A1', title: 'Saying no', zh: '否定句',
  learn: `<p>Put <b>ne</b> before the verb and <b>pas</b> after it. <b>ne → n'</b> before a vowel.</p>
<p><i>Je parle → Je <b>ne</b> parle <b>pas</b>. &nbsp; J'aime → Je <b>n'</b>aime <b>pas</b>.</i></p>
<p>After a negative, <b>un / une / des / du / de la</b> become <b>de</b> (d'):</p>
<p><i>J'ai un chat → Je n'ai pas <b>de</b> chat.</i></p>
<div class="tip">💡 Exception: with <b>être</b> the article stays: <i>Ce n'est pas <b>un</b> chat.</i></div>
<table class="tbl"><tr><th>Negative</th><th>Meaning</th></tr>
<tr><td>ne … jamais</td><td>never</td></tr><tr><td>ne … plus</td><td>not any more</td></tr>
<tr><td>ne … rien</td><td>nothing</td></tr><tr><td>ne … personne</td><td>nobody</td></tr></table>
<p>In speech, <i>ne</i> is often dropped: <i>Je sais pas.</i></p>`,
  ex: [['Je ne parle pas allemand.', "I don't speak German."], ["Je n'ai pas de voiture.", "I don't have a car."], ['Il ne boit jamais de café.', 'He never drinks coffee.'], ["Je n'habite plus ici.", "I don't live here any more."]],
  qs: [
    { t: 'mc', q: 'Il ___ aime pas le café.', o: ["n'", 'ne', 'pas'], a: 0, why: 'aime starts with a vowel → n\'.' },
    { t: 'type', q: 'Make it negative: Je parle anglais.', a: ['je ne parle pas anglais'], why: 'ne + verb + pas.' },
    { t: 'mc', q: "Je n'ai pas ___ voiture.", o: ['une', 'de', 'la'], a: 1, why: 'After pas, une → de.' },
    { t: 'mc', q: "Ce n'est pas ___ chat, c'est un chien.", o: ['un', 'de', "d'"], a: 0, why: 'With être the article does not change.' },
    { t: 'mc', q: 'I never drink coffee.', o: ['Je ne bois jamais de café.', 'Je ne bois pas jamais café.', 'Je bois ne jamais du café.'], a: 0, why: 'ne … jamais, and du → de after a negative.' },
    { t: 'mc', q: "I don't live here any more.", o: ["Je n'habite plus ici.", "Je n'habite pas plus ici.", 'Je ne plus habite ici.'], a: 0, why: 'ne … plus = not any more.' },
    { t: 'type', q: 'Make it negative: Nous avons des enfants.', a: ["nous n'avons pas d'enfants"], why: "des → d' before a vowel (enfants)." },
    { t: 'mc', q: 'Je ne vois ___. (I see nothing.)', o: ['rien', 'personne', 'jamais'], a: 0, why: 'ne … rien = nothing.' },
    { t: 'type', q: 'Make it negative: Elle mange de la viande.', a: ['elle ne mange pas de viande'], why: 'de la → de after a negative.' },
  ]},

{ id: 'adjectives', lv: 'A1', title: 'Adjectives', zh: '形容詞的性數配合與位置',
  learn: `<p>Adjectives <b>agree</b> with the noun: add <b>-e</b> for feminine (unless it already ends in -e), <b>-s</b> for plural.</p>
<p><i>un chat noir · une voiture noir<b>e</b> · des chats noir<b>s</b> · des voitures noir<b>es</b></i></p>
<table class="tbl"><tr><th>Pattern</th><th>Masc. → Fem.</th></tr>
<tr><td>-eux → -euse</td><td>heureux → heureuse</td></tr><tr><td>-if → -ive</td><td>sportif → sportive</td></tr>
<tr><td>-en / -on → -enne / -onne</td><td>italien → italienne, bon → bonne</td></tr>
<tr><td>irregular</td><td>blanc → blanche, beau → belle, vieux → vieille, nouveau → nouvelle</td></tr></table>
<p><b>Position:</b> most adjectives go <b>after</b> the noun: <i>une voiture rouge</i>. Short common ones go <b>before</b> — remember <b>BAGS</b>: <b>B</b>eauty (beau, joli), <b>A</b>ge (jeune, vieux, nouveau), <b>G</b>ood/bad (bon, mauvais), <b>S</b>ize (grand, petit).</p>
<div class="tip">💡 Before a masculine noun starting with a vowel: beau → <b>bel</b>, nouveau → <b>nouvel</b>, vieux → <b>vieil</b>: <i>un bel homme</i>.</div>`,
  ex: [['une petite maison blanche', 'a small white house'], ['des amis italiens', 'Italian friends'], ['une belle journée', 'a beautiful day'], ['un vieil ami', 'an old friend']],
  qs: [
    { t: 'type', q: 'une robe ___ (vert)', a: ['verte'], why: 'Feminine → add -e.' },
    { t: 'type', q: 'des chats ___ (noir)', a: ['noirs'], why: 'Masculine plural → add -s.' },
    { t: 'type', q: 'une fille ___ (heureux)', a: ['heureuse'], why: '-eux → -euse.' },
    { t: 'type', q: 'une femme ___ (sportif)', a: ['sportive'], why: '-if → -ive.' },
    { t: 'mc', q: 'a big house', o: ['une grande maison', 'une maison grande'], a: 0, why: 'grand is a BAGS (size) adjective → before the noun.' },
    { t: 'mc', q: 'a red car', o: ['une voiture rouge', 'une rouge voiture'], a: 0, why: 'Colours go after the noun.' },
    { t: 'mc', q: 'un ___ homme (handsome)', o: ['beau', 'bel', 'belle'], a: 1, why: 'homme starts with a silent h → bel.' },
    { t: 'type', q: 'une ___ amie (nouveau)', a: ['nouvelle'], why: 'nouveau → nouvelle (feminine).' },
    { t: 'mc', q: 'des fleurs ___ (white)', o: ['blanc', 'blancs', 'blanches'], a: 2, why: 'fleur is feminine plural → blanches.' },
  ]},

{ id: 'questions', lv: 'A1', title: 'Asking questions', zh: '問句',
  learn: `<p>Three ways to ask a yes/no question:</p>
<table class="tbl"><tr><td>Voice goes up ↗</td><td>Tu parles français ?</td></tr>
<tr><td>Est-ce que</td><td>Est-ce que tu parles français ?</td></tr>
<tr><td>Inversion (formal)</td><td>Parles-tu français ? &nbsp; Parle-<b>t</b>-il français ?</td></tr></table>
<table class="tbl"><tr><th>Word</th><th>Meaning</th></tr>
<tr><td>qui</td><td>who</td></tr><tr><td>que / qu'est-ce que</td><td>what</td></tr><tr><td>où</td><td>where</td></tr>
<tr><td>quand</td><td>when</td></tr><tr><td>comment</td><td>how</td></tr><tr><td>pourquoi → parce que</td><td>why → because</td></tr>
<tr><td>combien (de)</td><td>how much / how many</td></tr></table>
<p><b>Quel</b> (which / what) agrees with the noun: <b>quel</b> livre, <b>quelle</b> heure, <b>quels</b> films, <b>quelles</b> villes.</p>`,
  ex: [['Où est-ce que tu habites ?', 'Where do you live?'], ["Qu'est-ce que tu fais ?", 'What are you doing?'], ['Quelle heure est-il ?', 'What time is it?'], ['Combien de frères as-tu ?', 'How many brothers do you have?']],
  qs: [
    { t: 'mc', q: '___ tu habites ? — À Taipei.', o: ['Où', 'Quand', 'Qui'], a: 0, why: 'The answer is a place → où.' },
    { t: 'mc', q: '___ coûte ce livre ? — 10 euros.', o: ['Comment', 'Combien', 'Pourquoi'], a: 1, why: 'Asking a price → combien.' },
    { t: 'mc', q: '___ heure est-il ?', o: ['Quel', 'Quelle', 'Quels'], a: 1, why: 'heure is feminine singular → quelle.' },
    { t: 'mc', q: '___ films aimes-tu ?', o: ['Quel', 'Quelle', 'Quels', 'Quelles'], a: 2, why: 'films is masculine plural → quels.' },
    { t: 'mc', q: "___ est-ce que tu fais ce soir ?", o: ["Qu'", 'Que', 'Quoi'], a: 0, why: "que → qu' before est-ce que." },
    { t: 'type', q: 'Use est-ce que: Tu aimes le thé ?', a: ['est-ce que tu aimes le thé'], why: 'Just put est-ce que in front.' },
    { t: 'mc', q: 'Inversion of "Il parle français ?"', o: ['Parle-t-il français ?', 'Parle-il français ?', 'Il-parle français ?'], a: 0, why: 'Two vowels meet (parle + il) → add -t-.' },
    { t: 'mc', q: 'Pourquoi tu apprends le français ? — ___ j\'aime Paris.', o: ['Parce que', 'Pour', 'Comment'], a: 0, why: 'pourquoi → parce que (because).' },
  ]},

{ id: 'possessives', lv: 'A1', title: 'My, your, his…', zh: '所有格形容詞',
  learn: `<p>The possessive agrees with the <b>thing owned</b>, not the owner.</p>
<table class="tbl"><tr><th></th><th class="m">masc.</th><th class="f">fem.</th><th>plural</th></tr>
<tr><td>my</td><td>mon</td><td>ma</td><td>mes</td></tr><tr><td>your (tu)</td><td>ton</td><td>ta</td><td>tes</td></tr>
<tr><td>his / her</td><td>son</td><td>sa</td><td>ses</td></tr><tr><td>our</td><td colspan="2">notre</td><td>nos</td></tr>
<tr><td>your (vous)</td><td colspan="2">votre</td><td>vos</td></tr><tr><td>their</td><td colspan="2">leur</td><td>leurs</td></tr></table>
<div class="tip">💡 <b>sa mère</b> can mean <i>his</i> mother or <i>her</i> mother — it's feminine because <i>mère</i> is feminine.<br>Before a vowel, use <b>mon / ton / son</b> even for feminine nouns: <i>mon amie, son école</i>.</div>`,
  ex: [['ma mère et mon père', 'my mother and my father'], ['mon amie Léa', 'my friend Léa'], ['Paul et sa sœur', 'Paul and his sister'], ['leurs enfants', 'their children']],
  qs: [
    { t: 'mc', q: '___ mère (my)', o: ['mon', 'ma', 'mes'], a: 1, why: 'mère is feminine → ma.' },
    { t: 'mc', q: '___ parents (my)', o: ['mon', 'ma', 'mes'], a: 2, why: 'Plural → mes.' },
    { t: 'mc', q: '___ école (my)', o: ['mon', 'ma', 'mes'], a: 0, why: 'école is feminine but starts with a vowel → mon.' },
    { t: 'mc', q: 'Paul et ___ sœur (his)', o: ['son', 'sa', 'ses'], a: 1, why: 'sœur is feminine → sa, even though Paul is a man.' },
    { t: 'mc', q: 'Marie et ___ frère (her)', o: ['son', 'sa', 'ses'], a: 0, why: 'frère is masculine → son, even though Marie is a woman.' },
    { t: 'type', q: "C'est ___ maison. (our)", a: ['notre'], why: 'our + singular → notre.' },
    { t: 'type', q: 'Ce sont ___ livres. (your, vous)', a: ['vos'], why: 'your (vous) + plural → vos.' },
    { t: 'mc', q: 'Ils aiment ___ enfants. (their)', o: ['leur', 'leurs', 'ses'], a: 1, why: 'their + plural → leurs.' },
    { t: 'type', q: "C'est ___ chien ? (your, tu)", a: ['ton'], why: 'chien is masculine → ton.' },
  ]},

{ id: 'places', lv: 'A1', title: 'à, de, en: places', zh: '地點介系詞與縮寫',
  learn: `<p><b>à</b> = to / at / in (a city). <b>de</b> = from / of. They combine with <b>le</b> and <b>les</b>:</p>
<table class="tbl"><tr><td>à + le = <b>au</b></td><td>Je vais au cinéma.</td></tr><tr><td>à + les = <b>aux</b></td><td>Je parle aux enfants.</td></tr>
<tr><td>de + le = <b>du</b></td><td>Je viens du parc.</td></tr><tr><td>de + les = <b>des</b></td><td>la salle des profs</td></tr></table>
<p>à la, à l', de la, de l' don't change.</p>
<table class="tbl"><tr><th>Where</th><th>to / in</th><th>Example</th></tr>
<tr><td>city</td><td>à</td><td>à Paris, à Taipei</td></tr>
<tr><td>feminine country (most end in -e)</td><td>en</td><td>en France, en Italie</td></tr>
<tr><td>masculine country</td><td>au</td><td>au Japon, au Canada</td></tr>
<tr><td>plural country</td><td>aux</td><td>aux États-Unis</td></tr></table>
<p><b>chez</b> + person = at someone's place: <i>chez moi, chez le médecin</i>.</p>`,
  ex: [["J'habite à Taipei, à Taïwan.", 'I live in Taipei, in Taiwan.'], ['Elle va en France.', 'She is going to France.'], ['Je reviens du marché.', "I'm coming back from the market."], ['On dîne chez Paul.', "We're having dinner at Paul's."]],
  qs: [
    { t: 'mc', q: "J'habite ___ Taipei.", o: ['à', 'en', 'au'], a: 0, why: 'City → à.' },
    { t: 'mc', q: 'Je vais ___ cinéma.', o: ['à le', 'au', 'à la'], a: 1, why: 'à + le → au.' },
    { t: 'mc', q: 'Elle va ___ France.', o: ['à', 'au', 'en'], a: 2, why: 'France is feminine → en.' },
    { t: 'mc', q: 'Il travaille ___ Japon.', o: ['en', 'au', 'à'], a: 1, why: 'Japon is masculine → au.' },
    { t: 'mc', q: 'Nous allons ___ États-Unis.', o: ['aux', 'en', 'au'], a: 0, why: 'Plural country → aux.' },
    { t: 'type', q: 'Je parle ___ professeur. (à + le)', a: ['au'], why: 'à + le → au.' },
    { t: 'mc', q: 'Je viens ___ Canada.', o: ['de', 'du', 'des'], a: 1, why: 'de + le Canada → du.' },
    { t: 'mc', q: 'Je dîne ___ mes parents ce soir.', o: ['à', 'chez', 'en'], a: 1, why: "At someone's home → chez." },
    { t: 'type', q: 'Les enfants vont ___ toilettes. (à + les)', a: ['aux'], why: 'à + les → aux.' },
  ]},

{ id: 'partitive', lv: 'A1', title: 'Some: du, de la, des', zh: '部分冠詞',
  learn: `<p>For an unknown amount (<i>some</i> bread, <i>some</i> water), French uses the <b>partitive</b>. English often says nothing — French always needs it.</p>
<table class="tbl"><tr><td class="m">masculine</td><td>du pain</td></tr><tr><td class="f">feminine</td><td>de la soupe</td></tr>
<tr><td>vowel</td><td>de l'eau</td></tr><tr><td>plural</td><td>des pommes</td></tr></table>
<p>It becomes just <b>de</b>:</p>
<ul><li>after a negative: <i>Je ne bois pas <b>de</b> lait.</i></li><li>after quantities: <i>beaucoup <b>de</b>, un peu <b>de</b>, un kilo <b>de</b>, une bouteille <b>d'</b>eau</i></li></ul>
<div class="tip">💡 With <b>aimer, adorer, préférer, détester</b> use <b>le / la / les</b> (things in general): <i>J'aime <b>le</b> fromage. Je mange <b>du</b> fromage.</i></div>`,
  ex: [['Je mange du pain et de la confiture.', "I'm eating bread and jam."], ["Tu veux de l'eau ?", 'Do you want some water?'], ['Il y a beaucoup de gens.', 'There are lots of people.'], ["J'aime le café, mais je ne bois pas de café le soir.", "I like coffee, but I don't drink coffee in the evening."]],
  qs: [
    { t: 'mc', q: 'Je bois ___ eau.', o: ['du', 'de la', "de l'"], a: 2, why: 'eau starts with a vowel → de l\'.' },
    { t: 'mc', q: 'Tu veux ___ pain ?', o: ['du', 'de la', 'le'], a: 0, why: 'pain is masculine, some → du.' },
    { t: 'mc', q: 'Elle mange ___ soupe.', o: ['du', 'de la', 'des'], a: 1, why: 'soupe is feminine → de la.' },
    { t: 'mc', q: "J'aime ___ fromage.", o: ['du', 'le', 'de'], a: 1, why: 'After aimer → le (in general).' },
    { t: 'mc', q: 'Il ne boit pas ___ lait.', o: ['du', 'le', 'de'], a: 2, why: 'After a negative → de.' },
    { t: 'type', q: "J'achète un kilo ___ pommes.", a: ['de'], why: 'After a quantity → de.' },
    { t: 'mc', q: 'Il y a beaucoup ___ gens.', o: ['des', 'de', 'du'], a: 1, why: 'beaucoup + de.' },
    { t: 'type', q: 'Nous mangeons ___ riz. (some)', a: ['du'], why: 'riz is masculine → du.' },
  ]},

{ id: 'nearfuture', lv: 'A1', title: 'Going to, just did', zh: '近未來與剛剛',
  learn: `<p>Three handy structures — conjugate the first verb, keep the second as an infinitive:</p>
<table class="tbl"><tr><th>Structure</th><th>Meaning</th><th>Example</th></tr>
<tr><td>aller + inf.</td><td>going to</td><td>Je <b>vais</b> manger.</td></tr>
<tr><td>venir de + inf.</td><td>just did</td><td>Je <b>viens de</b> manger.</td></tr>
<tr><td>être en train de + inf.</td><td>in the middle of</td><td>Je <b>suis en train de</b> manger.</td></tr></table>
<p>Negative: ne…pas goes around the first verb: <i>Je <b>ne</b> vais <b>pas</b> sortir.</i></p>
<p>Quick review — aller: vais, vas, va, allons, allez, vont · venir: viens, viens, vient, venons, venez, viennent.</p>`,
  ex: [['Il va pleuvoir.', "It's going to rain."], ['Nous venons d\'arriver.', "We've just arrived."], ['Elle est en train de lire.', "She's reading right now."], ['Je ne vais pas travailler demain.', "I'm not going to work tomorrow."]],
  qs: [
    { t: 'type', q: 'Je ___ manger. (going to)', a: ['vais'], why: 'aller → je vais.' },
    { t: 'type', q: 'Nous ___ partir. (going to)', a: ['allons'], why: 'aller → nous allons.' },
    { t: 'mc', q: 'I just ate.', o: ['Je viens de manger.', 'Je vais manger.', 'Je suis manger.'], a: 0, why: 'venir de = just did.' },
    { t: 'type', q: 'Ils viennent ___ arriver.', a: ["d'"], why: "de → d' before a vowel." },
    { t: 'mc', q: "I'm not going to go out.", o: ['Je ne vais pas sortir.', 'Je vais ne pas sortir.', 'Je ne vais sortir pas.'], a: 0, why: 'ne…pas around aller.' },
    { t: 'mc', q: 'Elle est en train de ___.', o: ['lire', 'lit', 'lu'], a: 0, why: 'After de → infinitive.' },
    { t: 'type', q: 'Tu ___ voir ce film ? (going to)', a: ['vas'], why: 'aller → tu vas.' },
    { t: 'mc', q: 'Il va ___ demain.', o: ['pleut', 'pleuvoir', 'plu'], a: 1, why: 'aller + infinitive.' },
  ]},

// ───────────────────────────── A2 ─────────────────────────────
{ id: 'pc-avoir', lv: 'A2', title: 'Past tense with avoir', zh: '複合過去式（avoir）',
  learn: `<p>The <b>passé composé</b> = <b>avoir</b> (present) + <b>past participle</b>. It's used for finished actions.</p>
<p><i>J'<b>ai</b> mang<b>é</b>. = I ate / I have eaten.</i></p>
<table class="tbl"><tr><th>Verb</th><th>Participle</th></tr>
<tr><td>-er</td><td>-é (parlé)</td></tr><tr><td>-ir</td><td>-i (fini)</td></tr><tr><td>-re</td><td>-u (vendu)</td></tr></table>
<p>Irregular: être → été, avoir → eu, faire → fait, prendre → pris, mettre → mis, dire → dit, écrire → écrit, voir → vu, boire → bu, lire → lu, pouvoir → pu, vouloir → voulu.</p>
<p><b>Negative:</b> ne…pas goes around <i>avoir</i>: <i>Je <b>n'</b>ai <b>pas</b> mangé.</i><br>Short adverbs go between too: <i>J'ai <b>déjà</b> mangé. J'ai <b>bien</b> dormi.</i></p>`,
  ex: [["J'ai regardé un film hier.", 'I watched a film yesterday.'], ['Nous avons fini le travail.', 'We finished the work.'], ['Elle a pris le métro.', 'She took the metro.'], ["Je n'ai pas compris.", "I didn't understand."]],
  qs: [
    { t: 'type', q: "J'___ mangé une pomme.", a: ['ai'], why: 'avoir → j\'ai.' },
    { t: 'type', q: 'Nous avons ___ nos devoirs. (finir)', a: ['fini'], why: '-ir → -i.' },
    { t: 'type', q: 'Ils ont ___ la maison. (vendre)', a: ['vendu'], why: '-re → -u.' },
    { t: 'type', q: 'Tu as ___ les courses ? (faire)', a: ['fait'], why: 'faire → fait (irregular).' },
    { t: 'mc', q: "J'ai ___ un bon film hier.", o: ['vu', 'voir', 'vois'], a: 0, why: 'voir → vu.' },
    { t: 'mc', q: "I didn't eat.", o: ["Je n'ai mangé pas.", "Je n'ai pas mangé.", 'Je ne pas ai mangé.'], a: 1, why: 'ne…pas around the auxiliary.' },
    { t: 'type', q: 'Elle a ___ le bus. (prendre)', a: ['pris'], why: 'prendre → pris.' },
    { t: 'type', q: 'Vous avez ___ du vin ? (boire)', a: ['bu'], why: 'boire → bu.' },
    { t: 'mc', q: "J'ai ___ malade la semaine dernière. (be)", o: ['été', 'eu', 'étais'], a: 0, why: 'être → été (with avoir!).' },
  ]},

{ id: 'pc-etre', lv: 'A2', title: 'Past tense with être', zh: '複合過去式（être）',
  learn: `<p>About 16 verbs of <b>movement / change of state</b> use <b>être</b> instead of avoir:</p>
<p class="list">aller, venir, arriver, partir, entrer, sortir, monter, descendre, rester, tomber, retourner, rentrer, naître, mourir, devenir, revenir</p>
<p>All <b>reflexive verbs</b> use être too: <i>je <b>me suis</b> levé</i>.</p>
<p>With être, the participle <b>agrees</b> with the subject (like an adjective):</p>
<table class="tbl"><tr><td>il est allé</td><td>ils sont allé<b>s</b></td></tr><tr><td>elle est allé<b>e</b></td><td>elles sont allé<b>es</b></td></tr></table>
<div class="tip">🎧 allé / allée / allés / allées all sound the same — agreement only shows in writing.</div>`,
  ex: [['Elle est partie à huit heures.', 'She left at eight.'], ['Nous sommes restés à la maison.', 'We stayed at home.'], ['Ils sont arrivés hier.', 'They arrived yesterday.'], ['Je me suis couché tard.', 'I went to bed late.']],
  qs: [
    { t: 'mc', q: 'Elle ___ allée au marché.', o: ['est', 'a'], a: 0, why: 'aller uses être.' },
    { t: 'mc', q: 'Nous ___ mangé au restaurant.', o: ['avons', 'sommes'], a: 0, why: 'manger uses avoir.' },
    { t: 'type', q: 'Marie est ___ hier. (partir)', a: ['partie'], why: 'être + feminine subject → partie.' },
    { t: 'type', q: 'Ils sont ___ à midi. (arriver)', a: ['arrivés'], why: 'Masculine plural → arrivés.' },
    { t: 'type', q: 'Elles sont ___ avec nous. (venir)', a: ['venues'], why: 'venir → venu, + es for feminine plural.' },
    { t: 'mc', q: 'Je ___ levé tôt ce matin.', o: ['me suis', "m'ai", 'suis'], a: 0, why: 'Reflexive verbs use être: je me suis.' },
    { t: 'mc', q: 'Il ___ tombé dans la rue.', o: ['a', 'est'], a: 1, why: 'tomber uses être.' },
    { t: 'type', q: 'Nous sommes ___ à la maison. (rester — we = two men)', a: ['restés'], why: 'Masculine plural → restés.' },
    { t: 'mc', q: "Elle s'est ___ à 23 h.", o: ['couché', 'couchée', 'couchés'], a: 1, why: 'Reflexive → être → agrees: couchée.' },
  ]},

{ id: 'imparfait', lv: 'A2', title: 'Imparfait', zh: '未完成過去式',
  learn: `<p><b>How to form it:</b> take the <b>nous</b> present form, remove <b>-ons</b>, add the endings.</p>
<p><i>nous parl<s>ons</s> → parl-</i></p>
<table class="tbl"><tr><td>je parl<b>ais</b></td><td>nous parl<b>ions</b></td></tr><tr><td>tu parl<b>ais</b></td><td>vous parl<b>iez</b></td></tr><tr><td>il parl<b>ait</b></td><td>ils parl<b>aient</b></td></tr></table>
<p>Only exception: <b>être → ét-</b> (j'étais). Note: faire → faisais, finir → finissais.</p>
<p><b>When to use it</b> (vs passé composé):</p>
<table class="tbl"><tr><th>Imparfait</th><th>Passé composé</th></tr>
<tr><td>background, description</td><td>a specific event</td></tr><tr><td>habits (used to…)</td><td>something that happened once</td></tr>
<tr><td>an ongoing action…</td><td>…interrupted by an event</td></tr></table>
<p><i>Je <b>lisais</b> quand le téléphone <b>a sonné</b>.</i> — I was reading when the phone rang.</p>`,
  ex: [["Quand j'étais petit, j'habitais à Tainan.", 'When I was little, I lived in Tainan.'], ['Il faisait beau et les oiseaux chantaient.', 'The weather was nice and the birds were singing.'], ['Chaque été, nous allions à la mer.', 'Every summer, we used to go to the seaside.'], ['Je dormais quand tu as appelé.', 'I was sleeping when you called.']],
  qs: [
    { t: 'type', q: "Quand j'___ petit, j'habitais à Tainan. (être)", a: ['étais'], why: 'être → ét- + ais.' },
    { t: 'type', q: 'Nous ___ souvent au téléphone. (parler)', a: ['parlions'], why: 'parl- + ions.' },
    { t: 'type', q: 'Il ___ beau. (faire)', a: ['faisait'], why: 'nous faisons → fais- + ait.' },
    { t: 'type', q: 'Vous ___ un chien ? (avoir)', a: ['aviez'], why: 'nous avons → av- + iez.' },
    { t: 'type', q: 'Ils ___ toujours tard. (finir)', a: ['finissaient'], why: 'nous finissons → finiss- + aient.' },
    { t: 'mc', q: 'Je lisais quand le téléphone ___.', o: ['a sonné', 'sonnait'], a: 0, why: 'The interrupting event → passé composé.' },
    { t: 'mc', q: 'Every summer, we went to the beach.', o: ['Chaque été, nous allions à la plage.', 'Chaque été, nous sommes allés à la plage.'], a: 0, why: 'A habit → imparfait.' },
    { t: 'mc', q: 'Yesterday, I went to Paris.', o: ['Hier, je suis allé à Paris.', "Hier, j'allais à Paris."], a: 0, why: 'One finished event → passé composé.' },
    { t: 'mc', q: 'Il ___ quand je suis sorti.', o: ['pleuvait', 'a plu'], a: 0, why: 'Background (it was raining) → imparfait.' },
  ]},

{ id: 'pronouns', lv: 'A2', title: 'Object pronouns', zh: '受詞代名詞',
  learn: `<p>Pronouns replace a noun so you don't repeat it. They go <b>before the verb</b>.</p>
<table class="tbl"><tr><th>Direct (him / her / it / them)</th><th>Indirect (to him / to her / to them)</th></tr>
<tr><td>le, la, l', les</td><td>lui, leur</td></tr><tr><td colspan="2">me, te, nous, vous are both direct and indirect</td></tr></table>
<p>Use <b>indirect</b> when the verb takes <b>à + person</b>: parler à, téléphoner à, donner à, dire à, écrire à.</p>
<table class="tbl"><tr><td>Je vois <u>Marie</u>.</td><td>→ Je <b>la</b> vois.</td></tr><tr><td>Je parle <u>à Marie</u>.</td><td>→ Je <b>lui</b> parle.</td></tr>
<tr><td>Je vais acheter <u>le livre</u>.</td><td>→ Je vais <b>l'</b>acheter. (before the infinitive)</td></tr>
<tr><td>Je ne vois pas <u>Paul</u>.</td><td>→ Je ne <b>le</b> vois pas.</td></tr></table>
<div class="tip">💡 In the passé composé the pronoun goes before avoir, and a direct pronoun makes the participle agree: <i>Les clés ? Je les ai pris<b>es</b>.</i></div>`,
  ex: [['Tu connais Léa ? — Oui, je la connais.', 'Do you know Léa? — Yes, I know her.'], ['Je leur téléphone ce soir.', "I'm calling them tonight."], ['Je vais le faire.', "I'm going to do it."], ['Il ne nous écoute pas.', "He doesn't listen to us."]],
  qs: [
    { t: 'mc', q: 'Tu vois Marie ? — Oui, je ___ vois.', o: ['le', 'la', 'lui'], a: 1, why: 'Direct, feminine → la.' },
    { t: 'mc', q: 'Tu aimes ces films ? — Oui, je ___ aime.', o: ['les', 'leur', 'la'], a: 0, why: 'Direct, plural → les.' },
    { t: 'mc', q: 'Tu parles à Paul ? — Oui, je ___ parle.', o: ['le', 'lui', 'leur'], a: 1, why: 'parler à + one person → lui.' },
    { t: 'mc', q: 'Tu téléphones à tes parents ? — Oui, je ___ téléphone.', o: ['les', 'lui', 'leur'], a: 2, why: 'téléphoner à + plural → leur.' },
    { t: 'mc', q: "Le livre ? Je vais ___ acheter.", o: ['le', "l'", 'lui'], a: 1, why: 'Before the infinitive; le → l\' before a vowel.' },
    { t: 'mc', q: "I don't see him.", o: ['Je ne le vois pas.', 'Je ne vois le pas.', 'Je le ne vois pas.'], a: 0, why: 'ne + pronoun + verb + pas.' },
    { t: 'type', q: 'Il ___ donne un cadeau. (to her)', a: ['lui'], why: 'donner à + one person → lui.' },
    { t: 'mc', q: 'Tu as pris les clés ? — Oui, je ___ ai prises.', o: ['les', 'leur', 'lui'], a: 0, why: 'Direct plural → les (and prises agrees).' },
    { t: 'type', q: 'Elle ___ parle souvent. (to us)', a: ['nous'], why: 'nous = to us.' },
  ]},

{ id: 'y-en', lv: 'A2', title: 'y and en', zh: '代名詞 y 與 en',
  learn: `<p><b>y</b> replaces <b>à + place / thing</b> ("there", "about it"):</p>
<p><i>Tu vas à Paris ? — Oui, j'<b>y</b> vais. &nbsp; Tu penses à l'examen ? — Oui, j'<b>y</b> pense.</i></p>
<p><b>en</b> replaces <b>de + thing</b>, and any <b>du / de la / des</b> or <b>number / quantity</b> ("some", "of it", "of them"):</p>
<p><i>Tu veux du café ? — Oui, j'<b>en</b> veux. &nbsp; Tu as des frères ? — J'<b>en</b> ai deux.</i></p>
<p>Both go <b>before the verb</b>, like other pronouns. Fixed phrases: <i>On <b>y</b> va ! (Let's go!) &nbsp; Il y a… &nbsp; Je m'<b>en</b> vais. (I'm leaving.)</i></p>
<div class="tip">💡 Keep the number at the end with en: <i>J'en ai <b>trois</b>.</i></div>`,
  ex: [["J'y vais demain.", "I'm going there tomorrow."], ["J'en voudrais un kilo.", "I'd like a kilo of it."], ['Il en parle souvent.', 'He often talks about it.'], ['On y va !', "Let's go!"]],
  qs: [
    { t: 'mc', q: "Tu vas à Paris ? — Oui, j'___ vais.", o: ['y', 'en', 'le'], a: 0, why: 'à + place → y.' },
    { t: 'mc', q: "Tu veux du café ? — Oui, j'___ veux.", o: ['y', 'en', 'le'], a: 1, why: 'du + thing → en.' },
    { t: 'mc', q: "Tu as des frères ? — Oui, j'___ ai deux.", o: ['y', 'en', 'les'], a: 1, why: 'Quantity → en.' },
    { t: 'mc', q: "Tu penses à ton examen ? — Oui, j'___ pense.", o: ['y', 'en', 'lui'], a: 0, why: 'penser à + thing → y.' },
    { t: 'mc', q: 'Il revient de Lyon ? — Oui, il ___ revient.', o: ['y', 'en'], a: 1, why: 'de + place → en.' },
    { t: 'type', q: 'Vous habitez à Taipei ? — Oui, nous ___ habitons.', a: ['y'], why: 'à + place → y.' },
    { t: 'type', q: "Tu manges combien de pommes ? — J'___ mange trois.", a: ['en'], why: 'Quantity → en.' },
    { t: 'mc', q: "On ___ va ! (Let's go!)", o: ['y', 'en'], a: 0, why: 'Fixed phrase: on y va.' },
  ]},

{ id: 'compare', lv: 'A2', title: 'Comparing', zh: '比較級與最高級',
  learn: `<table class="tbl"><tr><td>plus … que</td><td>more … than</td></tr><tr><td>moins … que</td><td>less … than</td></tr><tr><td>aussi … que</td><td>as … as</td></tr>
<tr><td>plus de / moins de / autant de + noun</td><td>more / fewer / as many … (as)</td></tr></table>
<p><i>Paul est <b>plus</b> grand <b>que</b> Marc. J'ai <b>autant de</b> livres <b>que</b> toi.</i></p>
<p><b>Irregular:</b> bon → <b>meilleur</b> (adjective, better) · bien → <b>mieux</b> (adverb, better).</p>
<p><i>Ce café est meilleur. — Elle chante mieux que moi.</i></p>
<p><b>Superlative:</b> le / la / les + plus / moins + adjective: <i>la ville <b>la plus</b> belle</i>, <i>le <b>meilleur</b> restaurant</i>, <i>C'est elle qui chante <b>le mieux</b>.</i></p>`,
  ex: [['Le TGV est plus rapide que la voiture.', 'The TGV is faster than the car.'], ['Il fait moins froid aujourd\'hui.', "It's less cold today."], ["C'est le meilleur gâteau du monde !", "It's the best cake in the world!"], ['Tu parles mieux français que moi.', 'You speak French better than me.']],
  qs: [
    { t: 'mc', q: 'Paul est ___ grand que Marc. (taller)', o: ['plus', 'moins', 'aussi'], a: 0, why: 'more → plus.' },
    { t: 'mc', q: "Ce café est ___ que l'autre. (better)", o: ['meilleur', 'plus bon', 'mieux'], a: 0, why: 'Adjective bon → meilleur.' },
    { t: 'mc', q: 'Elle chante ___ que moi. (better)', o: ['meilleur', 'mieux', 'plus bien'], a: 1, why: 'Adverb bien → mieux.' },
    { t: 'type', q: 'Le thé est ___ cher que le café. (less)', a: ['moins'], why: 'less → moins.' },
    { t: 'mc', q: 'Il est ___ intelligent que sa sœur. (as)', o: ['aussi', 'autant', 'si'], a: 0, why: 'as + adjective → aussi.' },
    { t: 'mc', q: "C'est la ville ___ belle du monde.", o: ['la plus', 'plus', 'le plus'], a: 0, why: 'ville is feminine → la plus.' },
    { t: 'type', q: "C'est le ___ restaurant de la ville. (best)", a: ['meilleur'], why: 'le meilleur = the best.' },
    { t: 'mc', q: "J'ai ___ livres que toi. (as many)", o: ['autant de', 'aussi', 'autant'], a: 0, why: 'With a noun → autant de.' },
  ]},

// ───────────────────────────── B1 ─────────────────────────────
{ id: 'futur', lv: 'B1', title: 'Future tense', zh: '簡單未來式',
  learn: `<p>Take the <b>infinitive</b> (drop the final -e of -re verbs) and add: <b>-ai, -as, -a, -ons, -ez, -ont</b>.</p>
<table class="tbl"><tr><td>je parler<b>ai</b></td><td>nous parler<b>ons</b></td></tr><tr><td>tu parler<b>as</b></td><td>vous parler<b>ez</b></td></tr><tr><td>il parler<b>a</b></td><td>ils parler<b>ont</b></td></tr></table>
<p>prendre → je prendr<b>ai</b> · finir → je finir<b>ai</b></p>
<table class="tbl"><tr><th>Irregular stems</th><th></th></tr>
<tr><td>être → ser-</td><td>avoir → aur-</td></tr><tr><td>aller → ir-</td><td>faire → fer-</td></tr>
<tr><td>venir → viendr-</td><td>voir → verr-</td></tr><tr><td>pouvoir → pourr-</td><td>vouloir → voudr-</td></tr>
<tr><td>devoir → devr-</td><td>savoir → saur-</td></tr></table>
<div class="tip">💡 After <b>quand</b> (when) about the future, French uses the future too: <i>Quand tu <b>arriveras</b>, appelle-moi.</i> (English: "when you arrive").</div>`,
  ex: [['Demain, il fera beau.', 'Tomorrow the weather will be nice.'], ["J'irai en France l'année prochaine.", "I'll go to France next year."], ['Nous verrons.', "We'll see."], ['Tu seras content.', "You'll be happy."]],
  qs: [
    { t: 'type', q: 'Demain, je ___ au directeur. (parler)', a: ['parlerai'], why: 'parler + ai.' },
    { t: 'type', q: 'Nous ___ à six heures. (finir)', a: ['finirons'], why: 'finir + ons.' },
    { t: 'type', q: 'Ils ___ le train. (prendre)', a: ['prendront'], why: 'prendr- + ont.' },
    { t: 'type', q: 'Tu ___ content. (être)', a: ['seras'], why: 'être → ser- + as.' },
    { t: 'type', q: 'Elle ___ vingt ans en mai. (avoir)', a: ['aura'], why: 'avoir → aur- + a.' },
    { t: 'type', q: "J'___ en France l'année prochaine. (aller)", a: ['irai'], why: 'aller → ir- + ai.' },
    { t: 'type', q: 'Vous ___ attention ! (faire)', a: ['ferez'], why: 'faire → fer- + ez.' },
    { t: 'mc', q: 'Quand tu ___ à Paris, appelle-moi.', o: ['arrives', 'arriveras'], a: 1, why: 'Future meaning after quand → futur.' },
    { t: 'type', q: 'On ___ ! (voir)', a: ['verra'], why: 'voir → verr- + a.' },
  ]},

{ id: 'conditionnel', lv: 'B1', title: 'Would: conditional', zh: '條件式',
  learn: `<p><b>Future stem</b> + <b>imparfait endings</b>: -ais, -ais, -ait, -ions, -iez, -aient.</p>
<table class="tbl"><tr><td>je voudr<b>ais</b></td><td>nous voudr<b>ions</b></td></tr><tr><td>tu voudr<b>ais</b></td><td>vous voudr<b>iez</b></td></tr><tr><td>il voudr<b>ait</b></td><td>ils voudr<b>aient</b></td></tr></table>
<p><b>Uses:</b></p>
<ul><li>Politeness: <i>Je <b>voudrais</b> un café. <b>Pourriez</b>-vous m'aider ?</i></li>
<li>Advice: <i>Tu <b>devrais</b> dormir plus.</i></li>
<li>Hypothesis: <b>si + imparfait → conditionnel</b>: <i>Si j'<b>avais</b> le temps, je <b>voyagerais</b>.</i></li></ul>
<div class="warn">⚠️ Never put the conditional after <b>si</b>. And <i>si + présent → futur</i>: <i>Si tu viens, je <b>serai</b> content.</i></div>`,
  ex: [["J'aimerais visiter Paris.", "I'd like to visit Paris."], ['Pourriez-vous répéter, s\'il vous plaît ?', 'Could you repeat, please?'], ['Si j\'étais riche, j\'achèterais une maison.', "If I were rich, I'd buy a house."], ['À ta place, je partirais.', "If I were you, I'd leave."]],
  qs: [
    { t: 'type', q: "Je ___ un café, s'il vous plaît. (vouloir)", a: ['voudrais'], why: 'voudr- + ais.' },
    { t: 'type', q: "___-vous m'aider ? (pouvoir, polite)", a: ['pourriez'], why: 'pourr- + iez.' },
    { t: 'type', q: "Si j'avais de l'argent, j'___ une maison. (acheter)", a: ['achèterais'], why: 'achèter- + ais.' },
    { t: 'mc', q: 'Si je ___ riche, je voyagerais.', o: ['étais', 'serais', 'suis'], a: 0, why: 'si + imparfait.' },
    { t: 'type', q: 'Nous ___ venir avec vous. (aimer)', a: ['aimerions'], why: 'aimer + ions.' },
    { t: 'type', q: 'Tu ___ dormir plus. (devoir)', a: ['devrais'], why: 'devr- + ais.' },
    { t: 'type', q: 'Ils ___ contents. (être)', a: ['seraient'], why: 'ser- + aient.' },
    { t: 'mc', q: 'Si tu viens, je ___ content.', o: ['serai', 'serais'], a: 0, why: 'si + présent → futur.' },
  ]},

{ id: 'relatives', lv: 'B1', title: 'qui, que, où, dont', zh: '關係代名詞',
  learn: `<p>Relative pronouns join two sentences (like <i>who / which / that / where</i>).</p>
<table class="tbl"><tr><th>Pronoun</th><th>Replaces</th><th>Example</th></tr>
<tr><td>qui</td><td>the subject (next word is usually a verb)</td><td>Le garçon <b>qui</b> parle…</td></tr>
<tr><td>que / qu'</td><td>the object (next word is usually a subject)</td><td>Le livre <b>que</b> je lis…</td></tr>
<tr><td>où</td><td>a place or a time</td><td>La ville <b>où</b> j'habite… Le jour <b>où</b>…</td></tr>
<tr><td>dont</td><td>de + something</td><td>Le film <b>dont</b> je parle… (parler <u>de</u>)</td></tr></table>
<div class="tip">💡 Quick test: is the next word a verb? → <b>qui</b>. A subject (je, tu, Paul…)? → <b>que</b>. Does the verb need <b>de</b> (parler de, avoir besoin de)? → <b>dont</b>.</div>`,
  ex: [["J'ai un ami qui habite à Lyon.", 'I have a friend who lives in Lyon.'], ["C'est le film que j'ai vu hier.", "That's the film I saw yesterday."], ["Le restaurant où on a mangé était bon.", 'The restaurant where we ate was good.'], ["C'est le livre dont j'ai besoin.", "That's the book I need."]],
  qs: [
    { t: 'mc', q: 'Le garçon ___ parle est mon frère.', o: ['qui', 'que', 'dont'], a: 0, why: 'Next word is a verb → qui.' },
    { t: 'mc', q: 'Le livre ___ je lis est intéressant.', o: ['qui', 'que', 'où'], a: 1, why: 'Next word is a subject (je) → que.' },
    { t: 'mc', q: "La ville ___ j'habite est grande.", o: ['que', 'où', 'dont'], a: 1, why: 'A place → où.' },
    { t: 'mc', q: 'Le film ___ je parle est français.', o: ['que', 'dont', 'qui'], a: 1, why: 'parler de → dont.' },
    { t: 'mc', q: "C'est la fille ___ j'ai vue hier.", o: ['qui', 'que', 'où'], a: 1, why: "Subject j' follows → que." },
    { t: 'mc', q: 'Le jour ___ il est arrivé, il pleuvait.', o: ['que', 'où', 'quand'], a: 1, why: 'A time → où.' },
    { t: 'mc', q: "J'ai un ami ___ habite à Lyon.", o: ['qui', 'que', 'dont'], a: 0, why: 'Verb follows → qui.' },
    { t: 'mc', q: "C'est le livre ___ j'ai besoin.", o: ['que', 'dont', 'où'], a: 1, why: 'avoir besoin de → dont.' },
    { t: 'type', q: 'La femme ___ tu vois est ma mère.', a: ['que'], why: 'Subject tu follows → que.' },
  ]},

{ id: 'subjonctif', lv: 'B1', title: 'Subjunctive', zh: '虛擬式（現在式）',
  learn: `<p>Used after expressions of <b>necessity, wish, emotion, doubt</b> + <b>que</b>:</p>
<p class="list">il faut que · vouloir que · aimer que · être content que · avoir peur que · douter que · pour que · avant que · bien que</p>
<p><b>Form:</b> take the <b>ils</b> present form, remove <b>-ent</b>, add <b>-e, -es, -e, -ions, -iez, -ent</b>.</p>
<p><i>ils finiss<s>ent</s> → que je finiss<b>e</b>, que tu finiss<b>es</b></i></p>
<p><b>nous / vous</b> look like the imparfait: <i>que nous venions, que vous veniez</i> (but que je vienne).</p>
<table class="tbl"><tr><th>Irregular</th><th>que je…</th><th>que nous…</th></tr>
<tr><td>être</td><td>sois</td><td>soyons</td></tr><tr><td>avoir</td><td>aie</td><td>ayons</td></tr>
<tr><td>aller</td><td>aille</td><td>allions</td></tr><tr><td>faire</td><td>fasse</td><td>fassions</td></tr>
<tr><td>pouvoir</td><td>puisse</td><td>puissions</td></tr><tr><td>savoir</td><td>sache</td><td>sachions</td></tr></table>
<div class="warn">⚠️ <b>penser que, croire que, espérer que</b> (positive) take the normal indicative: <i>Je pense qu'il <b>a</b> raison.</i></div>`,
  ex: [['Il faut que tu viennes.', 'You have to come.'], ['Je veux que vous soyez heureux.', 'I want you to be happy.'], ['Bien qu\'il pleuve, on sort.', "Although it's raining, we're going out."], ['Je suis content que tu sois là.', "I'm glad you're here."]],
  qs: [
    { t: 'type', q: 'Il faut que tu ___ tes devoirs. (finir)', a: ['finisses'], why: 'ils finissent → finiss- + es.' },
    { t: 'type', q: 'Je veux que vous ___. (venir)', a: ['veniez'], why: 'nous/vous forms use the nous stem: ven- + iez.' },
    { t: 'type', q: 'Il faut que nous ___. (parler)', a: ['parlions'], why: 'parl- + ions.' },
    { t: 'type', q: 'Il faut que je ___ les courses. (faire)', a: ['fasse'], why: 'faire → fasse (irregular).' },
    { t: 'type', q: 'Je suis content que tu ___ là. (être)', a: ['sois'], why: 'être → sois.' },
    { t: 'mc', q: "Je pense qu'il ___ raison.", o: ['a', 'ait'], a: 0, why: 'penser que (positive) → indicative.' },
    { t: 'type', q: "Bien qu'il ___, on sort. (pleuvoir)", a: ['pleuve'], why: 'bien que + subjonctif → pleuve.' },
    { t: 'mc', q: "Je doute qu'il ___.", o: ['vient', 'vienne'], a: 1, why: 'Doubt → subjonctif.' },
    { t: 'type', q: "Il faut qu'elle ___ chez le médecin. (aller)", a: ['aille'], why: 'aller → aille.' },
  ]},
];
