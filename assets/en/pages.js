// The English learning track: every page, in its fixed order, as DATA, and the rules of repetition. No DOM, no kit needed.
//   TrollEnPages.PAGES            the pages, from the first to the last; each { id, i, kind, frame, title, scene, items, rev, mix }
//   TrollEnPages.START[grade]     the index of the page a child of that grade begins with (earlier pages stay open)
//   TrollEnPages.spoken()         every text the track can say: { text } | { text, as: 'sound', ipa } | { text, as: 'letter' }
//   state (the optional field `en` of a save): { d: { pageId: times practised }, w: { key: box * 100000 + when }, n: pages practised }
// Kinds of a page: words, say, where, body (see page.js), tiles (letters, syllables, words to read), build (a sentence from tiles).
// The order of reading follows synthetic phonics: the SOUND of a letter first (s a t p, i n m d, g o c k, e u r h, b f l j, v w x, y z q),
// a consonant joined to a short vowel, then a last letter (ca + t = cat), later pairs of letters, the e at the end and pairs of vowels.
var TrollEnPages = (function () {
  'use strict';
  var H = { farm: 'חַיּוֹת בַּמֶּשֶׁק', pets: 'חַיּוֹת מַחְמָד', sent: 'מִשְׁפָּטִים', fruit: 'פֵּרוֹת', food: 'אֹכֶל', like: 'אֲנִי אוֹהֵב', family: 'מִשְׁפָּחָה', toys: 'צַעֲצוּעִים', colours: 'צְבָעִים',
    numbers: 'מִסְפָּרִים', howmany: 'כַּמָּה?', room: 'בַּחֶדֶר', where: 'אֵיפֹה?', build: 'בּוֹנִים מִשְׁפָּט', have: 'יֵשׁ לִי', face: 'הַפָּנִים', body: 'הַגּוּף', clothes: 'בְּגָדִים', wild: 'חַיּוֹת בַּר',
    size: 'גָּדוֹל וְקָטָן', veg: 'יְרָקוֹת', meals: 'אֲרוּחוֹת', drinks: 'שְׁתִיָּה וּמְתוּקִים', actions: 'פְּעֻלּוֹת', can: 'אֲנִי יָכוֹל', feelings: 'רְגָשׁוֹת', see: 'אֲנִי רוֹאֶה', school: 'בֵּית הַסֵּפֶר',
    transport: 'כְּלֵי תַּחְבּוּרָה', weather: 'מֶזֶג הָאֲוִיר', nature: 'טֶבַע', sky: 'שָׁמַיִם וּזְמַן', sea: 'בַּיָּם', birds: 'צִפּוֹרִים', bugs: 'חֲרָקִים', furniture: 'רָהִיטִים', kitchen: 'בַּמִּטְבָּח',
    bath: 'בָּאַמְבַּטְיָה', places: 'מְקוֹמוֹת', jobs: 'מִקְצוֹעוֹת', sports: 'סְפּוֹרְט', music: 'מוּזִיקָה', shapes: 'צוּרוֹת', tools: 'כְּלֵי עֲבוֹדָה', park: 'בַּגִּנָּה', animals: 'חַיּוֹת', home: 'בַּבַּיִת',
    letters: 'אוֹתִיּוֹת וּצְלִילִים', syl: 'צֵרוּפִים', words: 'מִלִּים קְצָרוֹת', names: 'שְׁמוֹת הָאוֹתִיּוֹת', match: 'גְּדוֹלָה וּקְטַנָּה', first: 'בְּאֵיזוֹ אוֹת?', mix: 'חֲזָרָה', riddle: 'חִידוֹת',
    two: 'שְׁתֵּי אוֹתִיּוֹת, צְלִיל אֶחָד', dbl: 'אוֹת כְּפוּלָה', magic: 'e הַקְּסוּמָה', sight: 'מִלִּים שֶׁמַּכִּירִים בְּמַבָּט', doing: 'מָה עוֹשִׂים?', small: 'חֲפָצִים קְטַנִּים', art: 'יְצִירָה',
    town: 'בָּעִיר', soft: 'c וְ־g רַכּוֹת', read: 'קוֹרְאִים מִלִּים', more: 'עוֹד מִלִּים' };
  function set(s) { var o = {}; s.split(' ').forEach(function (k) { o[k.replace(/_/g, ' ')] = 1; }); return o; }
  // ---------- the English of an object ----------
  var NAME = { icecream: 'ice cream', woolhat: 'hat', sunhat: 'sun hat', tshirt: 'T-shirt', trafficlight: 'traffic light', teddy: 'teddy bear', tv: 'TV', police: 'police officer', trousers: 'pants', snowflake: 'snow' };
  var NUM = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
  NUM[30] = 'thirty'; NUM[40] = 'forty'; NUM[50] = 'fifty'; NUM[60] = 'sixty'; NUM[70] = 'seventy'; NUM[80] = 'eighty'; NUM[90] = 'ninety'; NUM[100] = 'one hundred';
  var UNC = set('bread cheese milk water juice tea soup rice pasta salad honey chocolate corn lettuce broccoli grass rain wind lightning fire soap paper glue chicken pizza cake ice_cream snow jam ink candy');
  var PLW = set('grapes gloves boots shorts socks shoes sandals glasses sunglasses scissors pants fries blocks'), THE = set('sun moon earth');
  var IRR = { mouse: 'mice', sheep: 'sheep', fish: 'fish', knife: 'knives', leaf: 'leaves', wolf: 'wolves', scarf: 'scarves', tomato: 'tomatoes', potato: 'potatoes', foot: 'feet', deer: 'deer', hair: 'hair', tummy: 'tummies' };
  var FEM = set('teacher nurse queen mother sister grandmother girl doctor police pilot'); // (the doctor, the police officer and the pilot are women: Yaniv, 15.12.2026)
  var ING = { run: 'running', jump: 'jumping', walk: 'walking', sit: 'sitting', sleep: 'sleeping', eat: 'eating', drink: 'drinking', read: 'reading', write: 'writing', sing: 'singing', dance: 'dancing', swim: 'swimming', climb: 'climbing', clap: 'clapping', wave: 'waving', 'throw': 'throwing', kick: 'kicking', stand: 'standing' };
  var RELW = { on: 'on', under: 'under', 'in': 'in', next: 'next to', over: 'over', behind: 'behind' };
  function wd(o) { var i = o.indexOf(':'), b = i < 0 ? o : o.slice(0, i), a = i < 0 ? '' : o.slice(i + 1).replace(/-g$/, ''); return b === 'num' ? NUM[+a] : b === 'kid' || b === 'feel' || b === 'time' ? a : NAME[b] || b; }
  function pl(w) { return IRR[w] || (/(s|x|ch|sh)$/.test(w) ? w + 'es' : /[^aeiou]y$/.test(w) ? w.slice(0, -1) + 'ies' : w + 's'); }
  function art(w) { return PLW[w] || UNC[w] ? w : THE[w] ? 'the ' + w : (/^[aeiou]/i.test(w) ? 'an ' : 'a ') + w; }
  function many(w) { return UNC[w] || PLW[w] ? w : pl(w); }
  function plain(s) { return s.replace(/\*/g, ''); }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  // 'obj', 'obj=word', 'obj+' (big), 'obj-' (small), 'obj*3' (three of it)
  function tok(t) {
    var q = {}, m = /\*(\d+)$/.exec(t); if (m) { q.n = +m[1]; t = t.slice(0, m.index); }
    if (/\+$/.test(t)) { q.k = 1.22; t = t.slice(0, -1); } else if (/-$/.test(t)) { q.k = .62; t = t.slice(0, -1); }
    var i = t.indexOf('='); q.obj = i < 0 ? t : t.slice(0, i); q.word = i < 0 ? wd(q.obj) : t.slice(i + 1).replace(/_/g, ' '); q.key = q.word; return q;
  }
  // the picture of a sentence: 'obj', 'obj rel of', 'person thing'
  function spec(s) { var a = s.split(' '), q; if (a.length === 3) return { obj: tok(a[0]).obj, rel: a[1], of: tok(a[2]).obj, word: tok(a[0]).word, key: tok(a[0]).word }; if (a.length === 2) { q = tok(a[0]); q.hold = tok(a[1]).obj; return q; } return tok(s); }
  // ---------- the frames of the sentences ----------
  var F = {
    'this': function (t) { var q = tok(t), w = q.word; q.say = PLW[w] ? 'These are *' + w + '*.' : 'This is *' + art(w) + '*.'; return q; },
    like: function (t) { var neg = t.charAt(0) === '!', q = tok(neg ? t.slice(1) : t), w = many(q.word); q.mark = neg ? 'no' : 'like'; q.say = neg ? 'I don\'t like *' + w + '*.' : 'I like *' + w + '*.'; q.pt = [['me', 'I'], [neg ? 'dont' : 'like', neg ? 'don\'t like' : 'like'], [q.obj, w]]; return q; },
    have: function (t) { var q = tok(t), w = art(q.word); q.say = 'I have *' + w + '*.'; q.pt = [['me', 'I'], ['hand', 'have'], [q.obj, w]]; return q; },
    see: function (t) { var q = tok(t), w = art(q.word); q.say = 'I can see *' + w + '*.'; q.pt = [['me', 'I'], ['eye', 'can see'], [q.obj, w]]; return q; },
    can: function (t) { var q = tok(t); q.say = 'I can *' + q.word + '*.'; q.pt = [['me', 'I'], ['yes', 'can'], [q.obj, q.word]]; return q; },
    am: function (t) { var q = tok(t); q.say = 'I am *' + q.word + '*.'; q.pt = [['me', 'I am'], [q.obj, q.word]]; return q; },
    it: function (t) { var q = tok(t), c = q.obj.split(':')[1]; q.word = q.key = c; q.say = 'It is *' + c + '*.'; return q; },
    col: function (t) { var q = tok(t), c = q.obj.split(':')[1], w = q.word; q.key = c; q.say = 'The ' + w + ' is *' + c + '*.'; q.pt = [[q.obj, 'the ' + w], ['stroke:' + c, 'is ' + c]]; return q; },
    size: function (t) { var q = tok(t); q.say = 'The ' + q.word + ' is *' + (q.k > 1 ? 'big' : 'small') + '*.'; return q; },
    cnt: function (t) { var q = tok(t), w = q.word; q.key = NUM[q.n]; q.say = '*' + NUM[q.n] + '* ' + (q.n > 1 ? many(w) : w); return q; },
    there: function (t) { var q = tok(t), w = q.word; q.key = NUM[q.n]; q.say = q.n > 1 ? 'There are *' + NUM[q.n] + '* ' + many(w) + '.' : 'There is *one* ' + w + '.'; q.pt = [['num:' + q.n, q.n > 1 ? 'there are ' + NUM[q.n] : 'there is one'], [q.obj, q.n > 1 ? many(w) : w]]; return q; },
    where: function (t, i) { var a = t.split(' '), o = tok(a[0]), f = tok(a[2]), r = RELW[a[1]]; return { obj: o.obj, rel: a[1], of: f.obj, word: r, key: r, noun: o.word, say: 'The ' + o.word + ' is *' + r + '* the ' + f.word + '.', pre: i % 2 ? 'Where is the ' + o.word + '?' : undefined, pt: [[o.obj, 'the ' + o.word], [a[1], 'is ' + r], [f.obj, 'the ' + f.word]] }; },
    is: function (t) { var q = tok(t), he = FEM[q.obj] ? 'She' : 'He'; q.say = he + ' is *' + art(q.word) + '*.'; q.pt = [[FEM[q.obj] ? 'girl' : 'boy', he.toLowerCase() + ' is'], [q.obj, art(q.word)]]; return q; },
    has: function (t) { var a = t.split(' '), q = tok(a[0]), th = tok(a[1]), he = FEM[q.obj] ? 'She' : 'He'; q.hold = th.obj; q.noun = q.word; q.word = q.key = th.word; q.say = he + ' has *' + art(th.word) + '*.'; q.pt = [[q.obj, he.toLowerCase()], ['hand', 'has'], [th.obj, art(th.word)]]; return q; },
    ing: function (t) { var q = tok(t), g = /-g$/.test(q.obj), he = g ? 'She' : 'He'; q.say = he + ' is *' + ING[q.word] + '*.'; q.pt = [[g ? 'girl' : 'boy', he.toLowerCase() + ' is'], [q.obj, ING[q.word]]]; return q; },
    wx: function (t) { var q = tok(t); q.say = 'It is *' + q.word + '*.'; return q; },
    // 'picture|The sentence with the *word* of the page.'; a '!' in front: the grey cross on the picture
    x: function (t) { var neg = t.charAt(0) === '!', a = (neg ? t.slice(1) : t).split('|'), q = spec(a[0]); if (neg) q.mark = 'no'; q.say = a[1]; if (a[2] === '-') q.noAsk = 1; else if (a[2]) q.ask = a[2]; if (a[3]) q.alt = a[3].split(' '); return q; },
    // frames whose picture can change in the one thing the sentence is about (see options below)
    attr: function (t) { var q = tok(t), c = q.obj.split(':')[1]; q.say = 'a *' + (q.k > 1 ? 'big' : 'small') + ' ' + c + '* ' + q.word; return q; },
    there2: function (t) { var q = tok(t), c = q.obj.split(':')[1], w = q.word; q.key = NUM[q.n]; q.say = q.n > 1 ? 'There are *' + NUM[q.n] + '* ' + c + ' ' + many(w) + '.' : 'There is *one* ' + c + ' ' + w + '.'; return q; },
    see3: function (t) { var q = tok(t), w = q.word; q.key = NUM[q.n]; q.say = 'I can see *' + NUM[q.n] + '* ' + (q.n > 1 ? many(w) : w) + '.'; return q; },
    has2: function (t) { var a = t.split(' '), q = tok(a[0]), th = tok(a[1]), w = art(th.word).split(' '); q.hold = th.obj; q.noun = q.word; q.word = q.key = th.word; q.say = 'The ' + q.noun + ' has ' + (w.length > 1 ? w[0] + ' ' : '') + '*' + w[w.length - 1] + '*.'; return q; },
    // 'picture|What the riddle says.' The page says the answer, the practice asks the riddle
    rid: function (t) { var a = t.split('|'), q = tok(a[0]); q.say = 'It is *' + art(q.word) + '*.'; q.ask = a[1] + ' What is it?'; return q; }
  };
  // ---------- the sounds ----------
  var IPA = { a: 'æ', b: 'b', c: 'k', d: 'd', e: 'ɛ', f: 'f', g: 'ɡ', h: 'h', i: 'ɪ', j: 'dʒ', k: 'k', l: 'l', m: 'm', n: 'n', o: 'ɑ', p: 'p', q: 'kw', r: 'r', s: 's', t: 't', u: 'ʌ', v: 'v', w: 'w', x: 'ks', y: 'j', z: 'z',
    qu: 'kw', sh: 'ʃ', ch: 'tʃ', th: 'θ', ck: 'k', ng: 'ŋ', ll: 'l', ss: 's', gg: 'ɡ', ee: 'iː', ea: 'iː', ai: 'eɪ', oa: 'oʊ', ow: 'oʊ', oo: 'uː', ar: 'ɑr', or: 'ɔr', ou: 'aʊ', ir: 'ɜr', ur: 'ɜr' };
  // what the voice of the phone says for a sound until there is a recorded one (it cannot say a bare sound well)
  var TTS = { a: 'ah', e: 'eh', i: 'ih', o: 'aw', u: 'uh', s: 'sss', m: 'mmm', n: 'nnn', f: 'fff', l: 'lll', r: 'rrr', v: 'vvv', z: 'zzz', h: 'huh', b: 'buh', c: 'kuh', k: 'kuh', d: 'duh', g: 'guh', j: 'juh', p: 'puh', t: 'tuh', w: 'wuh', x: 'ks', y: 'yuh', q: 'kwuh',
    qu: 'kwuh', sh: 'shh', ch: 'chuh', th: 'thh', ck: 'kuh', ng: 'ing', ee: 'ee', ea: 'ee', ai: 'ay', oa: 'oh', ow: 'oh', oo: 'ooh', ar: 'are', or: 'or', ou: 'ow', ir: 'er', ur: 'er', ll: 'lll', ss: 'sss', gg: 'guh' };
  function snd(x, ipa) { return { text: x, as: 'sound', ipa: ipa || IPA[x], tts: ipa === 'aʊ' ? 'ow' : ipa === 's' ? 'sss' : ipa === 'dʒ' ? 'juh' : TTS[x] || x }; }
  function syl(t) { var s = '', i; for (i = 0; i < t.length; i++) { if (t.substr(i, 2) === 'qu') { s += 'kw'; i++; } else s += IPA[t.charAt(i)]; } return { text: t, as: 'sound', ipa: s, tts: t }; }
  function nm(L) { return { text: L, as: 'letter' }; }
  // the picture of a letter and of a short word (the word of the kit that is drawn for it)
  var LP = { s: 'sun', a: 'apple', t: 'tent', p: 'pig', i: 'igloo', n: 'nest', m: 'monkey', d: 'dog', g: 'goat', o: 'octopus', c: 'cat', k: 'king', e: 'egg', u: 'umbrella', r: 'rabbit', h: 'woolhat', b: 'ball', f: 'fish', l: 'lion', j: 'jam', v: 'van', w: 'web', x: 'box', y: 'yoyo', z: 'zebra', q: 'queen' };
  var CVO = { hat: 'woolhat', dad: 'father', sad: 'feel:sad', hot: 'feel:hot', red: 'stroke:red', ten: 'num:10', six: 'num:6', sit: 'kid:sit', run: 'kid:run', kid: 'kid:stand', cup: 'cup:blue' };

  // ---------- the pages are collected here ----------
  var PAGES = [], DICT = {}, CNT = {}, LAST = {}, FIRST = {}, SPAN0 = {}, SIG = {}, START = {}, IDX = {}, stage = 'a', since = 0, mixN = 0, SAYS = [], TILES = [], PLAIN = [['#bfe6ff', '#e9f7ff', '#ffe9c4'], ['#ffe0ef', '#fff3f8', '#d9f2e4'], ['#e4dcff', '#f5f1ff', '#ffe9c4'], ['#d9f2e4', '#f1fbf5', '#ffe0c4'], ['#fff0b8', '#fffbe6', '#d6ecff']];
  function list(s) { return /[;|]/.test(s) ? s.split(/\s*;\s*/) : s.split(' '); }
  function heard(q) { var a = [q.key, q.word, q.noun]; if (q.pic) a = a.concat(heard(q.pic)); return a.filter(function (k) { return k && k.charAt(0) !== '~'; }); }
  function sig(pg) { return pg.frame + ':' + pg.items.map(function (q) { return (q.obj || q.part || '') + '/' + (q.big || q.say || q.word); }).sort().join(','); }
  function pick(n, idx, avoid, gap) {
    var a = Object.keys(DICT).filter(function (k) { return !avoid[k] && LAST[k] <= idx - (gap == null ? 3 : gap); });
    a.sort(function (x, y) { return need(x) - need(y) || LAST[x] - LAST[y] || FIRST[x] - FIRST[y]; }); return a.slice(0, n);
  }
  // how often a word was met; a word that was met three times but only on pages close to each other still counts as wanting
  function need(k) { return CNT[k] >= 3 && LAST[k] - SPAN0[k] < 8 ? 2.5 : CNT[k]; }
  function seenOn(k, idx) { CNT[k] = (CNT[k] || 0) + 1; if (FIRST[k] == null) FIRST[k] = idx; if (SPAN0[k] == null) SPAN0[k] = idx; LAST[k] = idx; }
  function note(pg) {
    var idx = PAGES.length, own = {}, s; pg.i = idx; pg.stage = stage; if (pg.scene === 'plain' && !pg.sceneOpt) { s = PLAIN[idx % PLAIN.length]; pg.sceneOpt = { c: s[0], c2: s[1], f: s[2] }; }
    pg.items.forEach(function (q) { heard(q).forEach(function (k) { own[k] = 1; }); });
    if (pg.kind !== 'build' && idx >= 4) { pg.rev = pick(2, idx, own); pg.rev.forEach(function (k) { own[k] = 1; }); }
    Object.keys(own).forEach(function (k) { seenOn(k, idx); });
    pg.items.forEach(function (q) { if (q.obj && q.word === q.key && !q.rel && !q.n && !q.hold && !q.part && !q.big && !DICT[q.key]) DICT[q.key] = { obj: q.obj, word: q.word, key: q.key }; if (q.big && q.obj && q.word && q.word === q.key && !DICT[q.key]) DICT[q.key] = { obj: q.obj, word: q.word, key: q.key }; });
    if (SIG[s = sig(pg)]) throw new Error('two pages are the same: ' + pg.id + ' and ' + SIG[s]); SIG[s] = pg.id;
    if (IDX[pg.id] != null) throw new Error('two pages are called ' + pg.id); IDX[pg.id] = idx; PAGES.push(pg);
    if (pg.kind === 'say' && !pg.mix) pg.items.forEach(function (q) { SAYS.push({ q: q, n: 0, at: idx }); });
    if (pg.kind === 'tiles' && !pg.mix && !pg.noMix) pg.items.forEach(function (q) { TILES.push({ q: q, n: 0, at: idx }); });
    return pg;
  }
  function add(pg) { note(pg); if (++since >= 4) { since = 0; mix(); } }
  // a mixing page: after every four pages, from the pages before it. The words that were seen least come first.
  function mix() {
    var idx = PAGES.length, n = mixN++, cyc = stage === 'a' ? ['words', 'words', 'say'] : ['tiles', 'words', 'tiles', 'say'], type = cyc[n % cyc.length], items, pool, a, tries = 0, pg;
    function old(e) { return e.at <= idx - 3; }
    if (type === 'tiles' && TILES.filter(old).length < 8) type = 'words'; if (type === 'say' && SAYS.filter(old).length < 10) type = 'words';
    for (;;) {
      if (type === 'words') { items = pick(6 + tries, idx, {}).slice(tries, 6 + tries).map(function (k) { return { obj: DICT[k].obj, word: DICT[k].word, key: k }; }); pg = { id: 'mix' + (n + 1), kind: 'words', frame: 'w', mix: 1, title: H.mix, scene: 'plain', items: items }; }
      else {
        pool = (type === 'say' ? SAYS : TILES).filter(function (e) { return e.at <= idx - 3; }); pool.sort(function (x, y) { return x.n - y.n || x.at - y.at; }); a = []; var seen = {};
        pool.slice(tries).forEach(function (e) { var id = type === 'say' ? e.q.obj + e.q.key : e.q.big; if (a.length < (type === 'say' ? 5 : 6) && !seen[id]) { seen[id] = 1; a.push(e); } });
        items = a.map(function (e) { var c = {}, k; for (k in e.q) c[k] = e.q[k]; return c; });
        pg = type === 'say' ? { id: 'mix' + (n + 1), kind: 'say', frame: 'mixsay', mix: 1, title: H.mix, scene: 'plain', items: items } : { id: 'mix' + (n + 1), kind: 'tiles', frame: 'mixtiles', mix: 1, title: H.mix, scene: 'plain', items: items };
      }
      if (!SIG[sig(pg)] || ++tries > 8) break;
    }
    if (type !== 'words') a.forEach(function (e) { e.n++; });
    note(pg);
  }
  function W(id, title, scene, toks, o) { var pg = { id: id, kind: 'words', frame: 'w', title: title, scene: scene, items: list(toks).map(tok) }, k; for (k in o || {}) pg[k] = o[k]; add(pg); }
  function S(id, title, scene, frame, toks) { add({ id: id, kind: frame === 'where' ? 'where' : 'say', frame: frame, title: title, scene: scene, items: list(toks).map(function (t, i) { return mk(frame, t, id, i); }) }); }
  function mk(frame, t, id, i) { var q = F[frame](t, i || 0); q.fr = frame; q.t = t; q.pg = id; return q; } // an item knows its frame, its token and its page: the wrong pictures of its question are made from them
  function BODY(id, title, figure, toks) { add({ id: id, kind: 'body', frame: id, title: title, scene: 'plain', figure: figure, items: list(toks).map(function (t) { var a = t.split('|'), q = { part: a[0], word: a[0], key: a[0], say: a[1] }; if (a[2]) q.ask = a[2]; return q; }) }); }
  var VB = set("is are am can can't has have like don't see"), DT = set('a an the my one two three four five six seven eight nine ten'), PP = set('on under in next over behind');
  function words(s) { var w = plain(s).replace(/[.?!,]/g, '').split(' '); if (w[0] !== 'I') w[0] = w[0].toLowerCase(); return w; }
  // three or four tiles of a sentence for a child who reads a little: who | does | what | where
  function chunk3(w) {
    var out = [], cur = [], seenV = 0, i, t, prev;
    for (i = 0; i < w.length; i++) { t = w[i]; prev = cur[cur.length - 1]; if (cur.length && ((VB[t] && !VB[prev]) || (seenV && (PP[t] || DT[t]) && (VB[cur[0]] || PP[cur[0]]) && !DT[prev]))) { out.push(cur.join(' ')); cur = []; } if (VB[t]) seenV = 1; cur.push(t); }
    out.push(cur.join(' ')); while (out.length > 4) out.splice(out.length - 2, 2, out[out.length - 2] + ' ' + out[out.length - 1]); return out.length < 3 ? w.slice() : out;
  }
  function B(id, title, scene, frame, toks) {
    add({ id: id, kind: 'build', frame: 'b:' + frame, title: title, scene: scene, items: list(toks).map(function (t, i) { var q = F[frame](t, 0), w = words(q.say); return { say: plain(q.say), key: '~' + plain(q.say), pic: q, w: w, c3: chunk3(w), pt: q.pt }; }) });
  }
  // pages of tiles
  function TL(id, title, type, items, o) { var pg = { id: id, kind: 'tiles', frame: type, title: title, scene: 'plain', items: items }, k; for (k in o || {}) pg[k] = o[k]; add(pg); }
  function LT(id, letters) { TL(id, H.letters, 'let', letters.split('').map(function (l) { var w = wd(LP[l]); return { big: l.toUpperCase() + l, obj: LP[l], word: w, say: [snd(l), w], say2: [nm(l.toUpperCase())], ask: [snd(l)], eqv: IPA[l], key: '~' + l }; })); }
  function NM(id, letters) { TL(id, H.names, 'name', letters.split('').map(function (l) { var L = l.toUpperCase(); return { big: L + l, say: [nm(L)], ask: [nm(L)], key: '~^' + l }; })); }
  function SY(id, toks) { TL(id, H.syl, 'syl', toks.split(' ').map(function (t) { var a = t.split(':'), q = a[1] ? tok(a.slice(1).join(':')) : {}, s = syl(a[0]); return { big: a[0], obj: q.obj, word: q.word, say: q.obj ? [s, q.word] : [s], ask: [s], key: '~' + a[0] }; })); }
  function BW(id, ws) { TL(id, H.words, 'blend', ws.split(' ').map(function (w) { return { big: w, sub: w.slice(0, 2) + ' + ' + w.slice(2), obj: CVO[w] || w, word: w, say: [syl(w.slice(0, 2)), snd(w.slice(2)), w], ask: [w], key: w }; }), { hidePic: 1 }); }
  // words with a pair of letters: 'obj[=word]:pair[:its sound]'
  function PT(id, title, toks, sub) { TL(id, title, 'pat', toks.split(' ').map(function (t) { var a = t.split('/'), q = tok(a[0]), o = { big: q.word, obj: q.obj, word: q.word, say: [q.word], say2: [snd(a[1], a[2])], ask: [q.word], key: q.word }; if (sub) { o.sub = a[1]; delete o.say2; } else o.hi = a[1]; return o; }), { hidePic: 1 }); }
  function SW(id, ws) { TL(id, H.sight, 'sight', ws.split(' ').map(function (w) { return { big: w, say: [w], ask: [w], key: '~#' + w }; })); }
  function MT(id, letters) { TL(id, H.match, 'match', letters.split('').map(function (l) { var L = l.toUpperCase(); return { big: l, say: [nm(L)], ask: [nm(L)], askShow: { t: L }, key: '~=' + l }; }), { noMix: 1 }); }
  function FL(id, toks) { TL(id, H.first, 'first', toks.split(' ').map(function (t) { var a = t.split(':'), q = tok(a.slice(1).join(':')); return { big: a[0], say: [snd(a[0])], ask: [q.word], askShow: { obj: q.obj }, word: q.word, key: '~@' + a[0] }; }), { noMix: 1 }); }

  // =====================================================================================================================
  // A. LISTENING: words by topic and first sentences. A child of grade 1 or 2 begins here and sees no written word.
  // =====================================================================================================================
  START[1] = START[2] = 0;
  W('farm', H.farm, 'meadow', 'cow horse sheep pig hen=chicken duck', { sceneOpt: { build: 'barn', fence: 1 } });
  W('pets', H.pets, 'room', 'dog cat rabbit fish bird hamster');
  S('this1', H.sent, 'meadow', 'this', 'dog cat cow horse pig');
  W('fruit', H.fruit, 'picnic', 'apple banana orange pear grapes strawberry');
  W('food', H.food, 'picnic', 'bread cheese egg milk pizza cake');
  S('like1', H.like, 'picnic', 'like', 'apple banana pizza cake !cheese !egg');
  W('family', H.family, 'room', 'fam:mother=mother fam:father=father fam:sister=sister fam:brother=brother baby'); // (a word of the family is shown inside the whole family, next to 'me': see 'fam' in kit-people.js)
  W('toys', H.toys, 'room', 'ball teddy doll kite balloon:blue=balloon blocks');
  W('col1', H.colours, 'plain', 'stroke:red=red stroke:blue=blue stroke:yellow=yellow stroke:green=green stroke:orange=orange stroke:purple=purple');
  S('it1', H.colours, 'plain', 'it', 'car:red cup:blue cap:green crayon:yellow tshirt:purple');
  W('num1', H.numbers, 'plain', 'num:1 num:2 num:3 num:4 num:5');
  S('cnt1', H.howmany, 'picnic', 'cnt', 'apple*2 ball*3 dog*4 egg*5 cat*1');
  W('col2', H.colours, 'plain', 'stroke:pink=pink stroke:black=black stroke:white=white stroke:brown=brown stroke:grey=grey');
  W('room', H.room, 'room', 'bed chair table lamp box book');
  S('where1', H.where, 'room', 'where', 'book on table; cat under table; teddy on bed; ball under bed');
  S('where2', H.where, 'room', 'where', 'doll on chair; teddy under chair; cat in box; ball next box');
  B('bwhere1', H.build, 'room', 'where', 'cat on bed; ball in box; book on chair; teddy under table; doll next box');
  S('have1', H.have, 'room', 'have', 'ball kite doll teddy balloon:red=balloon');
  BODY('face', H.face, 'bigface', 'eye ear nose mouth hair');
  BODY('body', H.body, 'bodyfig', 'head arm hand leg foot tummy');
  W('clothes1', H.clothes, 'room', 'tshirt shorts dress shoes socks cap:blue=cap');
  W('clothes2', H.clothes, 'snow', 'woolhat scarf gloves boots coat umbrella');
  W('wild', H.wild, 'meadow', 'lion tiger monkey elephant giraffe zebra');
  S('size1', H.size, 'meadow', 'size', 'elephant+ bird- horse+ rabbit- lion+ hamster-');
  B('blike1', H.build, 'picnic', 'like', 'banana apple !egg cake !cheese');
  W('veg', H.veg, 'picnic', 'carrot tomato cucumber potato onion corn');
  W('meals', H.meals, 'kitchen', 'sandwich soup rice pasta salad chicken');
  S('like2', H.like, 'kitchen', 'like', 'carrot !onion soup !tomato pasta rice');
  W('drinks', H.drinks, 'kitchen', 'water juice tea icecream cookie chocolate');
  W('act1', H.actions, 'meadow', 'kid:run kid:jump kid:walk kid:sit-g kid:sleep kid:eat-g');
  W('act2', H.actions, 'meadow', 'kid:drink kid:read-g kid:write kid:sing-g kid:dance kid:swim-g');
  S('can1', H.can, 'meadow', 'can', 'kid:run-g kid:jump kid:swim kid:sing kid:dance-g kid:read');
  W('feel', H.feelings, 'plain', 'feel:happy feel:sad feel:angry feel:tired feel:scared feel:surprised');
  S('am1', H.feelings, 'plain', 'am', 'feel:happy feel:sad feel:tired feel:hot feel:cold');
  W('family2', H.family, 'room', 'grandmother grandfather girl boy baby');
  S('see1', H.see, 'meadow', 'see', 'lion monkey zebra giraffe elephant');
  B('bsee1', H.build, 'meadow', 'see', 'tiger dog lion cat monkey');
  W('school1', H.school, 'class', 'pencil pen book bag ruler eraser');
  W('school2', H.school, 'class', 'scissors notebook crayon:red=crayon glue desk board');
  W('num2', H.numbers, 'plain', 'num:6 num:7 num:8 num:9 num:10');
  S('cnt2', H.howmany, 'class', 'cnt', 'pencil*6 crayon:blue=crayon*7 book*8 ball*9 apple*10');
  W('num3', H.numbers, 'plain', 'num:11 num:12 num:13 num:14 num:15'); // (the numbers up to twenty: Yaniv, 15.12.2026)
  W('num4', H.numbers, 'plain', 'num:16 num:17 num:18 num:19 num:20');
  W('num5', H.numbers, 'plain', 'num:10 num:20 num:30 num:40 num:50'); // (the round numbers: ten and twenty come again, so that the row of tens is seen whole)
  W('num6', H.numbers, 'plain', 'num:60 num:70 num:80 num:90 num:100');
  W('trans1', H.transport, 'street', 'car:red=car bus train bike plane boat');
  W('trans2', H.transport, 'street', 'truck helicopter rocket tractor ambulance scooter');
  S('col3', H.colours, 'street', 'col', 'car:blue=car balloon:green=balloon cap:red=cap crayon:purple=crayon tshirt:yellow'); // (no cup here: the word 'cup' is first taught later, in the kitchen)
  W('weather', H.weather, 'sky', 'sun rain cloud snowflake wind rainbow');
  S('wx', H.weather, 'sky', 'wx', 'sun=sunny rain=rainy cloud=cloudy snowflake=snowy wind=windy');
  W('nature', H.nature, 'meadow', 'tree flower grass leaf mountain river');
  W('skytime', H.sky, 'night', 'moon star earth time:morning time:evening time:night');
  W('sea', H.sea, 'sea', 'whale dolphin shark octopus crab starfish');
  W('birds', H.birds, 'sky', 'owl parrot penguin eagle swan rooster');
  W('summer', H.sea, 'beach', 'sunhat sunglasses sandcastle shell boat fish');
  W('bugs', H.bugs, 'meadow', 'bee butterfly ant spider ladybug snail');
  S('where3', H.where, 'meadow', 'where', 'bird over tree; fox behind tree; butterfly over box; ball behind box');
  B('bwhere2', H.build, 'room', 'where', 'cat behind box; ball under bed; bird over table; dog next box; teddy in box');
  W('furn', H.furniture, 'room', 'sofa door window tv wardrobe mirror');
  W('kitchen', H.kitchen, 'kitchen', 'cup:blue=cup plate spoon fork knife pot');
  W('bath', H.bath, 'plain', 'bath toilet soap towel toothbrush sink');
  S('there1', H.howmany, 'kitchen', 'there', 'plate*3 spoon*2 cup:red=cup*4 fork*1 knife*5');
  W('places', H.places, 'street', 'house school shop hospital castle tent');
  W('jobs1', H.jobs, 'street', 'teacher doctor nurse farmer cook police');
  W('jobs2', H.jobs, 'street', 'firefighter pilot clown king queen');
  S('is1', H.jobs, 'street', 'is', 'doctor teacher farmer nurse cook queen');
  W('sports', H.sports, 'meadow', 'football basketball racket skateboard goal medal');
  W('music', H.music, 'room', 'drum guitar piano trumpet violin flute');
  W('shapes', H.shapes, 'plain', 'circle square triangle rectangle star heart');
  S('has1', H.have, 'meadow', 'has', 'girl kite; boy ball; sister doll; brother drum; mother book; father guitar');
  W('tools', H.tools, 'plain', 'hammer saw nail ladder spade rope');
  W('park', H.park, 'meadow', 'robot puzzle yoyo slide swing dice');
  W('fruit2', H.fruit, 'picnic', 'lemon watermelon cherry pineapple peach pumpkin');
  B('bhas1', H.build, 'meadow', 'has', 'boy kite; girl ball; brother guitar; sister book; mother doll');
  W('animals2', H.animals, 'meadow', 'donkey goat mouse frog turtle snake');
  W('wild2', H.wild, 'snow', 'bear panda fox wolf deer kangaroo');
  W('wild3', H.wild, 'meadow', 'hippo camel crocodile squirrel hedgehog bat');
  S('size2', H.size, 'meadow', 'size', 'bear+ mouse- hippo+ frog- camel+ snail-');

  // =====================================================================================================================
  // B. READING BEGINS: the sounds of the letters, a consonant with a short vowel, short words. A child of grade 3 begins here.
  // Left out on purpose: go, no, so (a long o as words), to, do (another sound), me, he, be, we, hi (long), ce, ci, ge, gi (soft c and g),
  // wa, wo (the a and the o change after w), yo, ze (long in the words a child meets). They come later as words seen at a glance.
  // =====================================================================================================================
  stage = 'b'; START[3] = PAGES.length;
  LT('let1', 'satp'); LT('let2', 'inmd');
  SY('sya', 'sa:feel:sad ta pa:pan ma:map na da:father=dad');
  W('food3', H.food, 'picnic', 'burger fries donut candy honey lollipop');
  SY('syi', 'si:kid:sit ti pi:pig mi:milk ni di');
  BW('bw1', 'sad pan map dad pin sit');
  S('like3', H.like, 'picnic', 'like', 'burger !fries donut !candy honey lollipop');
  LT('let3', 'gock');
  SY('syo', 'po:pot mo:mop co og:dog ot op:top');
  BW('bw2', 'cat cap can dog pot mop');
  W('clothes3', H.clothes, 'room', 'trousers skirt sweater shirt swimsuit sandals');
  LT('let4', 'eurh');
  SY('sye', 'pe:pen te:num:10 ne:net de:desk re:stroke:red=red');
  SY('syu', 'su:sun nu:nut cu:cup:blue=cup mu:mug ru:rug hu:hut');
  B('blike2', H.build, 'picnic', 'like', 'burger !candy donut !fries honey');
  BW('bw3', 'pen ten red net top'); // (no 'hen': the bird is taught as 'chicken', the far more common word (Yaniv, 15.12.2026))
  BW('bw4', 'sun cup rug run nut mug');
  W('small1', H.small, 'plain', 'net nut jam map web log');
  BW('bw5', 'hat hot hut pig kid');
  SY('cs', 'sa:sandwich se si:num:6 su:sun');
  SY('ct', 'ta te:tent ti tu');
  S('have2', H.have, 'room', 'have', 'skirt sweater shirt trousers sandals');
  SY('cp', 'pa:panda pe:pencil pi:pin po:pot pu');
  SY('cn', 'na ne:nest ni nu:nut');
  SY('cm', 'ma:map mi:mirror mo:monkey mu:mushroom');
  SY('cd', 'da:father=dad de:desk di du:duck');
  W('home3', H.home, 'room', 'key phone computer candle basket vase');
  SY('cg', 'ga gu ag:bag ig:pig og:log ug:mug');
  SY('cck', 'ca:cat co cu:cup:red=cup ke:kettle ki:king');
  SY('cr', 'ra:rabbit re:stroke:red=red ri:river ro:rock ru:kid:run');
  S('where4', H.where, 'room', 'where', 'key on table; basket under table; phone on bed; vase next bed');
  LT('let5', 'bflj');
  SY('cb', 'ba:bat bi:bin bo:box bu:bus');
  SY('cf', 'fa:fan fe fi:fish fo:fox fu');
  B('bwhere3', H.build, 'room', 'where', 'key under bed; phone on chair; basket on table; vase on table; candle next box');
  SY('cl', 'la:lamp le:lemon li lo:log lu');
  SY('chj', 'ha:woolhat ho:feel:hot hu:hut ja:jam je:jet ju:kid:jump');
  BW('bw6', 'bat bag bed bin bus bun');
  W('small2', H.small, 'plain', 'van jet pin bin mop zip');
  BW('bw7', 'fan log jam jet bug');
  LT('let6', 'vwx'); LT('let7', 'yzq'); // (four letters a page at most: on a small phone a capital stays 64 px high)
  SY('cvw', 'va:van ve wi:wig ye:stroke:yellow=yellow zi:zip');
  W('nature2', H.nature, 'meadow', 'bush rock sunflower palm pond island');
  SY('cqu', 'qu:queen qui qua que');
  SY('cx', 'ax ex ix:num:6 ox:fox ux');
  BW('bw8', 'van web wig six zip box');
  S('see2', H.see, 'meadow', 'see', 'rock bush pond island palm sunflower');
  NM('nm1', 'abcd'); NM('nm2', 'efgh');
  B('bsee2', H.build, 'meadow', 'see', 'bush rock pond island sunflower');
  NM('nm3', 'ijkl'); NM('nm4', 'mnop'); NM('nm5', 'qrst'); NM('nm6', 'uvw'); NM('nm7', 'xyz');
  W('small3', H.small, 'plain', 'fan can mug top wig hut');
  MT('mt1', 'bdpqg'); MT('mt2', 'mnuwv');
  BODY('face2', H.face, 'bigface', 'nose|This is my *nose*.; mouth|This is my *mouth*.; eye|This is my *eye*.; ear|This is my *ear*.; hair|This is my *hair*.');
  MT('mt3', 'ijltf'); MT('mt4', 'aeocs'); MT('mt5', 'hkrxyz');
  FL('fl1', 'b:ball c:cat d:dog f:fish g:goat');
  W('kitchen2', H.kitchen, 'kitchen', 'pan bowl bottle kettle fridge oven');
  FL('fl2', 'h:woolhat l:lion m:monkey p:pig s:sun');
  FL('fl3', 'r:rabbit t:tent n:nest k:king j:jam w:window');
  BODY('body3', H.body, 'bodyfig', 'arm|This is my *arm*.; leg|This is my *leg*.; head|This is my *head*.; hand|This is my *hand*.; foot|This is my *foot*.; tummy|This is my *tummy*.');

  // =====================================================================================================================
  // D. MORE READING AND LONGER SENTENCES: pairs of letters, the e at the end, pairs of vowels, he and she, what one is doing, riddles.
  // A child of grade 4 begins here, a child of grade 5 a little further on.
  // =====================================================================================================================
  stage = 'd'; START[4] = PAGES.length;
  PT('dbl', H.dbl, 'bell/ll doll/ll dress/ss grass/ss egg/gg');
  S('ing1', H.doing, 'meadow', 'ing', 'kid:run kid:jump-g kid:walk kid:sit-g kid:sleep kid:eat-g');
  PT('ck', H.two, 'duck/ck socks/ck clock/ck rock/ck truck/ck kid:kick/ck');
  W('art', H.art, 'class', 'paper paintbrush globe camera palette ink');
  PT('sh', H.two, 'sheep/sh shell/sh shop/sh fish/sh shirt/sh shoes/sh');
  S('ing2', H.doing, 'meadow', 'ing', 'kid:drink-g kid:read kid:write-g kid:sing kid:dance-g kid:swim');
  PT('ch', H.two, 'chick/ch chair/ch cheese/ch cherry/ch hen=chicken/ch bench/ch');
  B('bing1', H.build, 'meadow', 'ing', 'kid:run-g kid:read-g kid:sleep-g kid:eat kid:sing-g');
  PT('th', H.two, 'num:3/th bath/th toothbrush/th mother/th/ð father/th/ð brother/th/ð');
  SW('sw1', 'I a the is it in');
  S('attr1', H.sent, 'plain', 'attr', 'balloon:red+; balloon:blue-; car:green+; cup:yellow-; cap:red+');
  PT('ng', H.two, 'king/ng swing/ng kid:sing/ng kid:jump=jumping/ng kid:run=running/ng kid:read=reading/ng');
  START[5] = PAGES.length;
  SW('sw2', 'he she we me you my');
  S('can2', H.can, 'meadow', 'x', 'bird|A bird can *fly*.|It can *fly*.|fish horse; fish|A fish can *swim*.|It can *swim*.|monkey bird; frog|A frog can *jump*.|It can *jump*.|fish bird; horse|A horse can *run*.|It can *run*.|fish frog; monkey|A monkey can *climb*.|It can *climb*.|fish horse; !penguin|A penguin can\'t *fly*.|-');
  PT('mge1', H.magic, 'cake/a_e plane/a_e snake/a_e whale/a_e plate/a_e', 1);
  W('town2', H.town, 'beach', 'bench trafficlight fountain bridge castle tent');
  PT('mge2', H.magic, 'kite/i_e bike/i_e slide/i_e num:9/i_e num:5/i_e dice/i_e', 1);
  S('rid1', H.riddle, 'meadow', 'rid', 'cat|It is small. It says meow.; dog|It is a pet. It says woof.; cow|It is big. It gives milk.; duck|It is yellow. It can swim.; horse|It is big. It can run.');
  PT('mge3', H.magic, 'rope/o_e globe/o_e note/o_e phone/o_e flute/u_e', 1);
  SW('sw3', 'go no so to do are');
  S('where5', H.where, 'meadow', 'where', 'bird over house; cat behind house; dog behind tree; balloon:red=balloon over tree');
  PT('soft', H.soft, 'circle/c/s pencil/c/s rice/c/s dice/c/s giraffe/g/dʒ orange/g/dʒ');
  B('bwhere4', H.build, 'meadow', 'where', 'bird over tree; cat behind tree; dog behind box; mouse under table; ball over box');
  PT('ee', H.read, 'bee/ee tree/ee sheep/ee queen/ee stroke:green=green/ee num:3/ee');
  S('there2', H.howmany, 'plain', 'there2', 'balloon:red*3; car:blue*2; cap:green*4; cup:yellow*1; crayon:purple=crayon*5');
  PT('ea', H.read, 'tea/ea peach/ea leaf/ea kid:eat/ea kid:read/ea teacher/ea');
  SW('sw4', 'like have see can this and');
  W('food4', H.food, 'kitchen', 'broccoli pepper lettuce mushroom bun');
  PT('ai', H.read, 'rain/ai train/ai nail/ai snail/ai paint:blue=paint/ai');
  B('bcan', H.build, 'meadow', 'x', 'bird|A bird can fly.; fish|A fish can swim.; frog|A frog can jump.; horse|A horse can run.; monkey|A monkey can climb.');
  PT('oa', H.read, 'boat/oa goat/oa coat/oa soap/oa');
  PT('ow', H.read, 'bowl/ow window/ow stroke:yellow=yellow/ow rainbow/ow snowman/ow');
  S('rid2', H.riddle, 'meadow', 'rid', 'elephant|It is big and grey. It has a long nose.; giraffe|It is tall. It has a long neck.; monkey|It is brown. It can climb.; lion|It is big and yellow. It is the king.; zebra|It is black and white.');
  PT('oo', H.read, 'moon/oo spoon/oo broom/oo boots/oo school/oo igloo/oo');
  S('has2', H.have, 'street', 'has2', 'farmer tractor; doctor bag; teacher book; cook pot; pilot plane; clown balloon:red');
  PT('ar', H.read, 'car:red=car/ar star/ar shark/ar guitar/ar farmer/ar scarf/ar');
  SW('sw5', 'what where who here there they');
  PT('or', H.read, 'horse/or fork/or corn/or torch/or');
  B('bhas2', H.build, 'street', 'x', 'farmer tractor|The farmer has a tractor.; doctor bag|The doctor has a bag.; teacher book|The teacher has a book.; cook pot|The cook has a pot.; pilot plane|The pilot has a plane.');
  PT('ou', H.read, 'house/ou mouse/ou cloud/ou cow/ow/aʊ clown/ow/aʊ flower/ow/aʊ');
  S('rid3', H.riddle, 'picnic', 'rid', 'banana|It is yellow. You can eat it.; apple|It is red. It is a fruit.; carrot|It is orange. Rabbits like it.; milk|It is white. You can drink it.; icecream|It is cold and sweet.');
  PT('ir', H.read, 'bird/ir shirt/ir skirt/ir girl/ir nurse/ur turtle/ur');
  S('ing3', H.doing, 'meadow', 'x', 'kid:read-g|She is *reading* a book.|She is *reading*.; kid:eat|He is *eating* an apple.|He is *eating*.; kid:drink|He is *drinking* water.|He is *drinking*.; kid:write-g|She is *writing*.; kid:kick|He is *kicking* a ball.|He is *kicking*.; kid:climb|He is *climbing* a ladder.|He is *climbing*.');
  W('nature3', H.nature, 'meadow', 'jellyfish worm fire nest cactus lightning');
  B('bing2', H.build, 'meadow', 'x', 'kid:read-g|She is reading a book.; kid:eat|He is eating an apple.; kid:drink|He is drinking water.; kid:kick|He is kicking a ball.; kid:climb|He is climbing a ladder.');
  S('rid4', H.riddle, 'sky', 'rid', 'sun|It is big and yellow. It is in the sky.; moon|You can see it at night.; rain|It is water. It comes from the clouds.; tree|It is tall and green.; flower|It is small. It has many colours.');
  BODY('body2', H.body, 'bodyfig', 'hand|I have two *hands*.; leg|I have two *legs*.; arm|I have two *arms*.; foot|I have two *feet*.; head|I have one *head*.; tummy|I have one *tummy*.');
  W('home4', H.home, 'room', 'shelf picture comb glasses bucket broom');
  S('where6', H.where, 'room', 'where', 'cat on sofa; mouse behind sofa; dog under desk; bird over desk');
  W('more4', H.more, 'plain', 'oval diamond bell note wrench torch');
  B('battr', H.build, 'plain', 'x', 'balloon:red+|I have a big red balloon.; car:green-|I have a small green car.; cup:yellow+|This is a big yellow cup.; cap:red-|This is a small red cap.; balloon:blue+|I can see a big blue balloon.');
  S('rid5', H.riddle, 'street', 'rid', 'bus|It is big. It has many wheels.; plane|It can fly. It is not a bird.; boat|It is on the water.; bike|It has two wheels.; ball|It is round. You can kick it.');
  BODY('face3', H.face, 'bigface', 'eye|I have two *eyes*.; ear|I have two *ears*.; nose|I have one *nose*.; mouth|I have one *mouth*.; hair|I have brown *hair*.|I have *hair*.');
  S('this2', H.family, 'room', 'x', 'fam:mother=mother|This is my *mother*.; fam:father=father|This is my *father*.; fam:sister=sister|This is my *sister*.; fam:brother=brother|This is my *brother*.; fam:grandmother=grandmother|This is my *grandmother*.; fam:grandfather=grandfather|This is my *grandfather*.');
  S('is2', H.jobs, 'street', 'is', 'firefighter pilot clown king police');
  B('bthis', H.build, 'room', 'x', 'fam:mother=mother|This is my mother.; fam:father=father|This is my father.; fam:sister=sister|This is my sister.; fam:brother=brother|This is my brother.; fam:grandfather=grandfather|This is my grandfather.');
  S('wear', H.clothes, 'snow', 'x', 'woolhat|I am wearing a *hat*.; scarf|I am wearing a *scarf*.; coat|I am wearing a *coat*.; boots|I am wearing *boots*.; gloves|I am wearing *gloves*.; sweater|I am wearing a *sweater*.');
  S('see3', H.see, 'sky', 'see3', 'bird*2; cloud*3; plane*1; balloon:red*4; kite*5');
  S('day', H.sky, 'night', 'x', 'time:morning|Good *morning*!; time:noon|It is *noon*.; time:evening|Good *evening*!; time:night|Good *night*!; moon|I can see the *moon* at night.|I can see the *moon*.; sun|I can see the *sun* in the morning.|I can see the *sun*.');
  B('bsee3', H.build, 'sky', 'x', 'bird*2|I can see two birds.; cloud*3|I can see three clouds.; kite*5|I can see five kites.; balloon:red*4|I can see four balloons.; plane*1|I can see one plane.');
  S('rid6', H.riddle, 'street', 'rid', 'teacher|She works in a school.; doctor|He helps sick people.; farmer|He has cows and sheep.; cook|He makes food.; pilot|He flies a plane.');
  S('wx2', H.weather, 'sky', 'x', 'sun|Today it is *sunny*.; rain|Today it is *rainy*.; cloud|Today it is *cloudy*.; snowflake|Today it is *snowy*.; wind|Today it is *windy*.');
  B('bis', H.build, 'street', 'is', 'doctor teacher pilot nurse king queen');
  // the last pages: every word that was met fewer than three times comes back here
  (function () {
    var universe = function () { return Object.keys(DICT).filter(function (k) { return need(k) < 3; }); }, n = 0, a, idx;
    while (universe().length && n < 30) { idx = PAGES.length; a = pick(6, idx, {}, 3); if (a.length < 4) a = pick(6, idx, {}, 1); note({ id: 'rev' + (++n), kind: 'words', frame: 'w', mix: 1, title: H.mix, scene: 'plain', items: a.map(function (k) { return { obj: DICT[k].obj, word: DICT[k].word, key: k }; }) }); }
  })();

  // =====================================================================================================================
  // THE RULES OF REPETITION (a word in a box 0..5; it comes back after 1, 2, 4, 8, 16, 32 practised pages)
  // =====================================================================================================================
  var GAP = [1, 2, 4, 8, 16, 32], M = 100000;
  function fresh() { return { d: {}, w: {}, n: 0 }; } // (an optional field m: { word: the day it comes back * 10 + its step }, see missed below)
  function clean(raw) { // a field read from a save: only what is well formed is kept; anything else gives null (no field)
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null; var en = fresh(), k, v;
    if (raw.d && typeof raw.d === 'object') for (k in raw.d) { v = raw.d[k]; if (typeof v === 'number' && v > 0 && isFinite(v) && k.length < 24) en.d[k] = Math.min(999, Math.floor(v)); }
    if (raw.w && typeof raw.w === 'object') for (k in raw.w) { v = raw.w[k]; if (typeof v === 'number' && v >= 0 && v < 6 * M && k.length < 40) en.w[k] = Math.floor(v); }
    if (typeof raw.n === 'number' && raw.n >= 0 && isFinite(raw.n)) en.n = Math.floor(raw.n);
    if (raw.m && typeof raw.m === 'object' && !Array.isArray(raw.m)) for (k in raw.m) { v = raw.m[k]; if (typeof v === 'number' && v >= 0 && v < 1e7 && k.length < 40) (en.m = en.m || {})[k] = Math.floor(v); }
    return en;
  }
  function box(en, k) { var v = en.w[k]; return v == null ? -1 : Math.floor(v / M); }
  function when(en, k) { var v = en.w[k]; return v == null ? -1 : v % M; }
  // right at the first try: one box up. Wrong: two boxes down, so the word comes back soon.
  function answer(en, k, right, day) { var b = box(en, k); b = b < 0 ? (right ? 1 : 0) : right ? Math.min(5, b + 1) : Math.max(0, b - 2); en.w[k] = b * M + en.n % M; if (day != null) missed(en, k, right, day); }
  // REPETITION OVER DAYS: a word that was answered wrong comes back on a later DAY, whatever the boxes say: after 1, 3, 7, 14 and 30 days.
  // A wrong answer puts it back to tomorrow; a right first answer on a day it is due moves it one step on; after the last step it is let go.
  var DAYS = [1, 3, 7, 14, 30];
  function missed(en, k, right, day) {
    var v = en.m && en.m[k], st = v == null ? -1 : v % 10, due = v == null ? 0 : Math.floor(v / 10);
    if (!right) { (en.m = en.m || {})[k] = (day + DAYS[0]) * 10; return; }
    if (st < 0 || day < due) return;
    if (st + 1 >= DAYS.length) delete en.m[k]; else en.m[k] = (day + DAYS[st + 1]) * 10 + st + 1;
  }
  function dueDay(en, day) { var a = [], k; for (k in en.m || {}) if (Math.floor(en.m[k] / 10) <= day) a.push(k); a.sort(function (x, y) { return en.m[x] - en.m[y] || (x < y ? -1 : 1); }); return a; } // the words that come back today, the longest waiting first
  function due(en, k) { var b = box(en, k); return b >= 0 && en.n - when(en, k) >= GAP[b]; }
  function weak(en) { return function (x, y) { return box(en, x) - box(en, y) || when(en, x) - when(en, y) || (x < y ? -1 : 1); }; }
  function keys(pg) { var o = {}; pg.items.forEach(function (q) { heard(q).forEach(function (k) { o[k] = 1; }); }); return o; }
  // the one or two words of earlier pages a page opens its practice with: the due ones, the weakest first; else the planned ones
  function review(en, idx, max, day) {
    var pg = PAGES[idx], own = keys(pg), a = [], k; max = max || 2; if (pg.kind === 'build' || idx < 4) return [];
    if (day != null) { dueDay(en, day).forEach(function (k) { if (a.length < max && !own[k] && ((DICT[k] && FIRST[k] < idx) || (REF[k] && IDX[REF[k].pg] < idx))) a.push(k); }); if (a.length >= max) return a; var first = a; a = []; }
    for (k in en.w) if (DICT[k] && !own[k] && FIRST[k] < idx && due(en, k)) a.push(k);
    a.sort(weak(en)); if (first) a = first.concat(a.filter(function (k) { return first.indexOf(k) < 0; })); a = a.slice(0, max); (pg.rev || []).forEach(function (r) { if (a.length < max && a.indexOf(r) < 0) a.push(r); }); return a;
  }
  // a small page of three pictures for one word that comes back
  function reviewPage(key, idx) {
    var pool = Object.keys(DICT).filter(function (k) { return k !== key && FIRST[k] < idx && DICT[k].obj.split(':')[0] !== DICT[key].obj.split(':')[0]; }), h = 0, i, a = [key], s = PLAIN[idx % PLAIN.length];
    for (i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i) + idx) % 9973;
    while (a.length < 3 && pool.length) a.push(pool.splice((h = (h * 7 + 13) % 9973) % pool.length, 1)[0]);
    a = [a[h % 3]].concat(a.filter(function (k, j) { return j !== h % 3; })); // the place of the right one changes
    return { id: 'r:' + key, kind: 'words', scene: 'plain', sceneOpt: { c: s[0], c2: s[1], f: s[2] }, title: PAGES[idx].title, review: 1, target: a.indexOf(key), items: a.map(function (k) { return { obj: DICT[k].obj, word: DICT[k].word, key: k }; }) };
  }
  // the items of a mixing page of words for THIS child: the weakest words, then the ones not seen for the longest time
  function mixItems(en, idx) {
    var pg = PAGES[idx], a = [], k, out; if (!pg.mix || pg.kind !== 'words') return pg.items;
    for (k in en.w) if (DICT[k] && FIRST[k] < idx && box(en, k) < 4) a.push(k);
    a.sort(weak(en)); out = a.slice(0, pg.items.length).map(function (k) { return { obj: DICT[k].obj, word: DICT[k].word, key: k }; });
    pg.items.forEach(function (q) { if (out.length < pg.items.length && !out.some(function (o) { return o.key === q.key || o.obj === q.obj; })) out.push(q); }); return out;
  }

  // =====================================================================================================================
  // TEACHING (task "enteach"): a first meeting, then questions that only the word of the page can answer.
  //   options(q)  the pictures of the question of a sentence: the right one first, then two or three that differ from it in the
  //               word the page teaches and in nothing else where the kit can draw that (the same cat IN, NEXT TO, BEHIND the same
  //               box); otherwise sentences of the same page in the same frame. Every option is a whole item with its own sentence.
  //   leak(q)     the words of the question, other than the word it teaches, that only the right picture has: [] for a sound item.
  //   lesson(pg)  the first meeting of a page: [{ show: item, gl: { en, he } | null } | { pick: [item, item], ask: 0 | 1 }].
  //               A page about a word that is not a thing (under, big, three, red) shows ONE thing while only that word changes.
  //   gloss(q)    the short Hebrew of what cannot be seen in a picture: { en: 'under', he: '...' } or null (a thing needs none).
  // =====================================================================================================================
  var REL_OK = { table: 'on under next over', bed: 'on under next', chair: 'on under next', box: 'in next over', tree: 'behind over next', house: 'behind over next', sofa: 'on behind next', desk: 'on under over' };
  var FLY = set('bird butterfly balloon bee plane kite');
  var REL_HE = { on: 'עַל', under: 'מִתַּחַת', 'in': 'בְּתוֹךְ', next: 'לְיַד', over: 'מֵעַל', behind: 'מֵאֲחוֹרֵי' };
  var COL_HE = { red: 'אָדֹם', blue: 'כָּחֹל', yellow: 'צָהֹב', green: 'יָרֹק', orange: 'כָּתֹם', purple: 'סָגֹל', pink: 'וָרֹד', black: 'שָׁחֹר', white: 'לָבָן', brown: 'חוּם', grey: 'אָפֹר' };
  var FR_HE = { 'this': ['This is', 'זֶה / זֹאת'], like: ['I like', 'אֲנִי אוֹהֵב / אוֹהֶבֶת'], have: ['I have', 'יֵשׁ לִי'], see: ['I can see', 'אֲנִי רוֹאֶה / רוֹאָה'], see3: ['I can see', 'אֲנִי רוֹאֶה / רוֹאָה'], can: ['I can', 'אֲנִי יָכוֹל / יְכוֹלָה'], am: ['I am', 'אֲנִי'],
    there: ['There is / There are', 'יֵשׁ'], there2: ['There is / There are', 'יֵשׁ'], ing: ['…ing', 'עַכְשָׁו'], rid: ['What is it?', 'מָה זֶה?'], has2: ['has', 'יֵשׁ לוֹ / יֵשׁ לָהּ'] };
  var PG_HE = { this2: ['my', 'שֶׁלִּי'], wear: ['I am wearing', 'אֲנִי לוֹבֵשׁ / לוֹבֶשֶׁת'], wx2: ['Today', 'הַיּוֹם'], ing3: ['…ing', 'עַכְשָׁו'], can2: ['can', 'יָכוֹל'] };
  var CONTRAST = set('where size cnt there there2 see3 col it attr has2');
  var KNOWN = {}; (function () { var seen = {}; PAGES.forEach(function (pg) { if (pg.kind === 'where' && !pg.mix) pg.items.forEach(function (q) { seen[q.rel] = 1; }); var o = {}, k; for (k in seen) o[k] = 1; KNOWN[pg.id] = o; }); })(); // the words of place a child has met up to a page
  function home(q) { return PAGES[IDX[q.pg]]; }
  function colOf(t) { var m = /:([a-z]+)/.exec(t); return m ? m[1] : ''; }
  var STOP = set("the a an is are am it i this these there my you we they to of and at what where who how many"), LEM = {}; Object.keys(IRR).forEach(function (k) { LEM[IRR[k]] = k; });
  function lem(w) { return LEM[w] || w.replace(/ies$/, 'y').replace(/(ch|sh|ss|x)es$/, '$1').replace(/([^s])s$/, '$1'); }
  function content(s) { return String(s).toLowerCase().replace(/[.?!,*]/g, '').split(/\s+/).filter(function (w) { return w && !STOP[w]; }).map(lem); }
  function asked(q) { return q.ask || q.say || q.word; }            // what a question says
  function target(q) { var o = {}; (String(asked(q)).match(/\*[^*]+\*/g) || [asked(q)]).forEach(function (m) { content(m).forEach(function (w) { o[w] = 1; }); }); return o; }
  function rest(q) { var t = target(q); return content(asked(q)).filter(function (w) { return !t[w]; }); } // the words of the question that are not the word it teaches
  function sibs(q) { // the other sentences of its page; the ones that say the same around their own word come first
    var me = rest(q).join(' '), a = home(q).items.filter(function (x) { return x.t !== q.t && !x.noAsk; });
    return a.filter(function (x) { return rest(x).join(' ') === me; }).concat(a.filter(function (x) { return rest(x).join(' ') !== me; }));
  }
  function options(q) {
    var fr = q.fr, t = q.t, S = sibs(q), toks = [], out = [q], seen = {}, a, m, c, n, k;
    function base(x) { return x.replace(/\*\d+$/, '').replace(/[+-]$/, ''); }
    if (fr === 'where') {
      a = t.split(' '); var kn = KNOWN[q.pg] || {}, rels = (REL_OK[a[2]] || '').split(' ').filter(function (r) { return r && r !== a[1] && kn[r] && (r !== 'over' || FLY[a[0].split(':')[0]]) && (r !== 'behind' || a[0].split(':')[0] !== 'balloon'); }); // (only what flies is shown over a thing)
      rels.slice(0, 2).forEach(function (r) { toks.push(a[0] + ' ' + r + ' ' + a[2]); });
      if (toks.length < 2) S.forEach(function (x) { var o = x.t.split(' ')[0]; if (toks.length < 2 && o !== a[0]) toks.push(o + ' ' + a[1] + ' ' + a[2]); });
    } else if (fr === 'size') {
      toks.push(base(t) + (/\+$/.test(t) ? '-' : '+')); if (S[0]) toks.push(base(S[0].t) + t.slice(-1));
    } else if (fr === 'cnt' || fr === 'there' || fr === 'there2' || fr === 'see3') {
      n = +/\*(\d+)$/.exec(t)[1]; toks.push(base(t) + '*' + (n === 1 ? 3 : n - 1)); toks.push(base(t) + '*' + (n + 1 > 10 ? n - 2 : n + 1));
    } else if (fr === 'col' || fr === 'it') {
      c = colOf(t); S.forEach(function (x) { var c2 = colOf(x.t); if (toks.length < 2 && c2 && c2 !== c && !seen[c2]) { seen[c2] = 1; toks.push(t.replace(':' + c, ':' + c2)); } });
    } else if (fr === 'attr') {
      c = colOf(t); k = /\+$/.test(t) ? '-' : '+'; var c2 = ''; S.forEach(function (x) { if (!c2 && colOf(x.t) !== c) c2 = colOf(x.t); });
      toks = [base(t) + k, base(t).replace(':' + c, ':' + c2) + t.slice(-1), base(t).replace(':' + c, ':' + c2) + k];
    } else if (fr === 'has' || fr === 'has2') {
      a = t.split(' '); S.forEach(function (x) { var th = x.t.split(' ')[1]; if (toks.length < 2 && th !== a[1]) toks.push(a[0] + ' ' + th); });
    }
    if (q.alt) return out.concat(q.alt.map(function (o) { return home(q).items.filter(function (x) { return x.obj === o; })[0]; }).filter(Boolean));
    toks.forEach(function (x) { out.push(mk(fr, x, q.pg, 0)); });
    S.forEach(function (x) { if (out.length < 3) out.push(x); }); // a frame whose word is the thing itself: other things in the same sentence
    return out;
  }
  // The words of a question that give the answer away: a word that is not the word of the page and that no wrong picture has.
  function leak(q, opts) {
    opts = opts || options(q); var other = opts.slice(1).map(function (o) { var h = {}; content(o.say || o.word).forEach(function (w) { h[w] = 1; }); return h; });
    return rest(q).filter(function (w) { return !other.some(function (h) { return h[w]; }); });
  }
  // true when a wrong picture differs from the right one in the word of the page only
  function minimal(q, opts) { opts = opts || options(q); var me = rest(q).join(' '); return opts.slice(1).some(function (o) { return rest(o).join(' ') === me; }); }
  function tell(o) { // { en, he | null }: what a picture differs by, said and shown when it was the wrong one
    var en = o.word, he = null, m = /\*([^*]+)\*/.exec(o.say || ''), g = gloss(o), fr = o.fr;
    if (CONTRAST[fr] && fr !== 'has2' && m) en = m[1];
    if (fr === 'where') he = REL_HE[o.rel]; else if (fr === 'size') he = g.he; else if (fr === 'col' || fr === 'it') he = COL_HE[en] || null; else if (o.n && CONTRAST[fr]) he = String(o.n);
    return { en: en, he: he };
  }
  function gloss(q) {
    var fr = q.fr, g = null, w;
    if (fr === 'where') g = [RELW[q.rel], REL_HE[q.rel]];
    else if (fr === 'size' || fr === 'attr') g = q.k > 1 ? ['big', 'גָּדוֹל'] : ['small', 'קָטָן'];
    else if (fr === 'col' || fr === 'it') { w = colOf(q.t); g = [w, COL_HE[w]]; }
    else if (fr === 'cnt') g = [NUM[q.n], String(q.n)];
    else if (fr === 'like') g = q.mark === 'no' ? ["I don't like", 'אֲנִי לֹא אוֹהֵב / אוֹהֶבֶת'] : FR_HE.like;
    else if (fr === 'this') g = /^These/.test(q.say) ? ['These are', 'אֵלֶּה'] : FR_HE['this'];
    else if (fr === 'is') g = /^She/.test(q.say) ? ['She is', 'הִיא'] : ['He is', 'הוּא'];
    else if (fr === 'has') g = /^She/.test(q.say) ? ['She has', 'יֵשׁ לָהּ'] : ['He has', 'יֵשׁ לוֹ'];
    else if (fr === 'x' && q.pg === 'can2' && q.mark === 'no') g = ["can't", 'לֹא יָכוֹל'];
    else g = PG_HE[q.pg] || FR_HE[fr] || null;
    return g && g[1] ? { en: g[0], he: g[1] } : null;
  }
  // The things a page of a changing word is shown with: one thing, the word changes. [] when the page has nothing of that kind.
  function demo(pg) { // groups: inside a group only the word of the page changes
    var fr = pg.frame, it = pg.items, out = [], g = [], a, seen = {};
    function put(t) { if (!seen[t]) { seen[t] = 1; g.push(mk(fr, t, pg.id, 0)); } }
    function end() { if (g.length) out.push(g); g = []; }
    if (fr === 'where') {
      var rels = [], refs = [], obj = pg.scene === 'room' ? 'teddy' : it[0].t.split(' ')[0], fly = it.filter(function (q) { return q.rel === 'over'; })[0];
      it.forEach(function (q) { if (rels.indexOf(q.rel) < 0) rels.push(q.rel); if (refs.indexOf(q.of) < 0) refs.push(q.of); });
      while (rels.length) {
        var best = null, can = [];
        refs.forEach(function (f) { var c = rels.filter(function (r) { return (' ' + REL_OK[f] + ' ').indexOf(' ' + r + ' ') >= 0; }); if (c.length > can.length) { can = c; best = f; } });
        if (!best) break;
        rels = rels.filter(function (r) { return can.indexOf(r) < 0; });
        if (can.length === 1) { var extra = (REL_OK[best] || '').split(' ').filter(function (r) { return r !== can[0] && KNOWN[pg.id][r]; })[0]; if (extra) can = can.concat([extra]); } // one word alone: it is shown against another word of the same thing
        can.slice(0, 3).forEach(function (r) { put((fly && can.indexOf('over') >= 0 ? fly.t.split(' ')[0] : obj) + ' ' + r + ' ' + best); }); end(); seen = {};
      }
    } else if (fr === 'size') { a = it[0].t.replace(/[+-]$/, ''); put(a + '+'); put(a + '-'); end(); }
    else if (fr === 'attr') { a = it[0].t.replace(/[+-]$/, ''); var c = colOf(a), c2 = colOf(it[1].t) === c ? colOf(it[2].t) : colOf(it[1].t); put(a + '+'); put(a + '-'); end(); put(a.replace(':' + c, ':' + c2) + '+'); put(a + '+'); end(); }
    else if (fr === 'cnt' || fr === 'there' || fr === 'there2' || fr === 'see3') { a = it[0].t.replace(/\*\d+$/, ''); it.slice().sort(function (x, y) { return x.n - y.n; }).slice(0, 4).forEach(function (q) { put(a + '*' + q.n); }); end(); }
    else if (fr === 'col' || fr === 'it') { a = it[0].t; it.slice(0, 4).forEach(function (q) { put(a.replace(':' + colOf(a), ':' + colOf(q.t))); }); end(); }
    else if (fr === 'has2') { a = it[0].t.split(' ')[0]; it.slice(0, 3).forEach(function (q) { put(a + ' ' + q.t.split(' ')[1]); }); end(); }
    return out;
  }
  function lesson(pg) {
    if (pg.mix || (pg.kind !== 'words' && pg.kind !== 'say' && pg.kind !== 'where')) return [];
    var groups = CONTRAST[pg.frame] ? demo(pg) : [], st = [], by = {}, n = 0;
    if (!groups.length) pg.items.forEach(function (q) { var k = q.noAsk ? '-' : rest(q).join(' '); if (!by[k]) groups.push(by[k] = []); by[k].push(q); }); // sentences that say the same around their word are met together
    groups.forEach(function (g) {
      g.forEach(function (q, i) {
        st.push({ show: q, gl: gloss(q) });
        if (q.noAsk || g.length < 2) return;
        if (i % 2) st.push({ pick: [g[i - 1], q], ask: n++ % 2 ? 0 : 1 }); else if (i === g.length - 1) st.push({ pick: [g[i - 1], q], ask: 1 });
      });
    });
    return st;
  }
  // Every question of the track, for the check that only the word of a page answers it: { pg, q, opts }.
  function questions() {
    var out = [];
    PAGES.forEach(function (pg) {
      if (pg.kind === 'say' || pg.kind === 'where') pg.items.forEach(function (q) { if (!q.noAsk) out.push({ pg: pg.id, q: q, opts: options(q) }); });
      lesson(pg).forEach(function (s) { if (s.pick) out.push({ pg: pg.id, lesson: 1, q: s.pick[s.ask], opts: [s.pick[s.ask], s.pick[1 - s.ask]] }); });
    });
    return out;
  }
  var REF = {}; PAGES.forEach(function (pg) { if ((pg.kind === 'say' || pg.kind === 'where') && !pg.mix) pg.items.forEach(function (q) { if (!q.noAsk && !DICT[q.key] && !REF[q.key]) REF[q.key] = q; }); }); // the first sentence of a word that is not a thing
  // SAYING IT BACK: did one of the things the recogniser heard hold the word of the page? Lenient on purpose: the sentence is known, the
  // child is young and has an accent, and a wrong "no" costs more than a wrong "yes". { ok: the word was heard, all: every word was, n, of }
  function soundOf(w) { return w.replace(/th/g, 'd').replace(/w/g, 'v').replace(/ph/g, 'f').replace(/ck/g, 'k').replace(/ee|ea|ie|y$/g, 'i').replace(/oo|ou/g, 'u').replace(/[aeo]/g, 'a').replace(/(.)\1/g, '$1').replace(/[sz]$/, ''); }
  function near(a, b) {
    if (a === b || soundOf(a) === soundOf(b)) return true; if (Math.abs(a.length - b.length) > 1 || Math.min(a.length, b.length) < 4) return false;
    var i = 0, j = 0, d = 0; while (i < a.length && j < b.length) { if (a[i] === b[j]) { i++; j++; } else { if (++d > 1) return false; if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; } } } return d + (a.length - i) + (b.length - j) <= 1;
  }
  function raw(s) { return String(s).toLowerCase().replace(/[^a-z' ]/g, ' ').split(/\s+/).filter(Boolean).map(lem); }
  function said(q, heardList) {
    var tg = Object.keys(target(q)), all = content(plain(String(asked(q)))), best = { ok: false, all: false, n: 0, of: all.length };
    (heardList || []).forEach(function (h) {
      var w = raw(h), hit = function (x) { return w.some(function (y) { return near(x, y); }); }, n = all.filter(hit).length, ok = tg.length > 0 && tg.every(hit);
      if ((ok && !best.ok) || (ok === best.ok && n > best.n)) best = { ok: ok, all: n === all.length, n: n, of: all.length };
    });
    return best;
  }
  function done(en, id) { en.d[id] = Math.min(999, (en.d[id] || 0) + 1); en.n++; }
  // the page that is next for a child of a grade: the first one from the starting point that was not practised yet
  function next(en, grade) { var i = START[Math.max(1, Math.min(5, grade || 1))]; while (i < PAGES.length && en.d[PAGES[i].id]) i++; return i; }
  function open(en, grade, idx) { return idx <= next(en, grade); }
  function label(grade) { return grade >= 3; }
  // the tiles of a sentence by grade: pictures (1-2), three or four written tiles (3), every word (4-5)
  function chunks(q, grade) { return grade <= 2 && q.pt ? q.pt.map(function (a) { return { pic: a[0], t: a[1] }; }) : (grade >= 4 ? q.w : q.c3).map(function (t) { return { t: t }; }); }
  function spoken() {
    var out = [], seen = {};
    function put(x) { if (x == null) return; if (Array.isArray(x)) return x.forEach(put); var o = typeof x === 'string' ? { text: plain(x) } : x.as === 'sound' ? { text: x.text, as: 'sound', ipa: x.ipa } : { text: x.text, as: x.as }, id = (o.as || '') + '|' + o.text + '|' + (o.ipa || ''); if (!seen[id]) { seen[id] = 1; out.push(o); } }
    PAGES.forEach(function (pg) { lesson(pg).forEach(function (s) { if (s.show) { put(s.show.say); put(tell(s.show).en); } }); pg.items.forEach(function (q) { put(q.word); put(q.say); put(q.ask); put(q.pre); put(q.say2); if (q.fr) options(q).forEach(function (o) { put(tell(o).en); }); if (q.w) { put(q.w); put(q.c3); (q.pt || []).forEach(function (a) { put(a[1]); }); } }); });
    return out;
  }
  return { PAGES: PAGES, START: START, IDX: IDX, DICT: DICT, FIRST: FIRST, CNT: CNT, SPAN0: SPAN0, LAST: LAST, H: H, GAP: GAP, fresh: fresh, clean: clean, box: box, when: when, answer: answer, due: due, review: review, reviewPage: reviewPage,
    mixItems: mixItems, options: options, leak: leak, minimal: minimal, lesson: lesson, gloss: gloss, tell: tell, questions: questions, asked: asked, said: said, missed: missed, dueDay: dueDay, DAYS: DAYS, REF: REF, home: home, content: content, CONTRAST: CONTRAST, done: done, next: next, open: open, label: label, chunks: chunks, spoken: spoken, plain: plain, keys: keys, wd: wd };
})();
if (typeof module !== 'undefined') module.exports = TrollEnPages;
