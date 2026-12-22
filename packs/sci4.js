// Science, grade 4. Built from the research of the Ministry's 2026-27 curriculum (docs/research/new/science-grade-4.md, local).
// Every house mixes a bank of questions (the arrays B below) with exercises made by code: tables with changing numbers, instruments, sorting, fair tests.
// The numbers of the tables are made up for practice; they are not measurements.
(function () {
  'use strict';
  var INK = '#3b2a55', RED = '#e11d48', BLUE = '#3aa0ff';
  function f1(x) { return Math.round(x * 10) / 10; }
  function S(w, h, body) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '">' + body + '</svg>'; }
  function txt(x, y, s, size, col) { return '<text x="' + f1(x) + '" y="' + f1(y) + '" font-size="' + (size || 16) + '" font-weight="700" font-family="sans-serif" text-anchor="middle" dominant-baseline="central" fill="' + (col || INK) + '">' + s + '</text>'; }
  function rect(x, y, w, h, fill, stroke, sw, rx) { return '<rect x="' + f1(x) + '" y="' + f1(y) + '" width="' + f1(w) + '" height="' + f1(h) + '" rx="' + (rx || 0) + '" fill="' + (fill || 'none') + '" stroke="' + (stroke || 'none') + '" stroke-width="' + (sw || 0) + '"/>'; }
  function line(x1, y1, x2, y2, col, w) { return '<line x1="' + f1(x1) + '" y1="' + f1(y1) + '" x2="' + f1(x2) + '" y2="' + f1(y2) + '" stroke="' + (col || INK) + '" stroke-width="' + (w || 2) + '" stroke-linecap="round"/>'; }
  function path(d, fill, stroke, w) { return '<path d="' + d + '" fill="' + (fill || 'none') + '" stroke="' + (stroke || INK) + '" stroke-width="' + (w || 3) + '" stroke-linejoin="round" stroke-linecap="round"/>'; }
  function plain(s) { return String(s).replace(/[\u0591-\u05C7]/g, ''); }
  function wrap(s, w, size) { // words into lines that fit a cell
    var out = [''], max = w / (size * 0.56);
    String(s).split(' ').forEach(function (x) { var c = out[out.length - 1]; if (c && plain(c + ' ' + x).length > max) out.push(x); else out[out.length - 1] = c ? c + ' ' + x : x; });
    return out;
  }
  // a table, right to left: the first row is the heading. W: widths of the columns, hi: cells to mark, as 'row,column'
  function T(rows, W, hi) {
    var size = 15, y = 1.5, tot = W.reduce(function (a, b) { return a + b; }, 0), body = '';
    rows.forEach(function (r, i) {
      var L = r.map(function (c, j) { return wrap(c, W[j] - 8, size); }), n = Math.max.apply(null, L.map(function (l) { return l.length; })), h = n * 18 + 8, x = tot + 1.5;
      r.forEach(function (c, j) {
        x -= W[j];
        body += rect(x, y, W[j], h, (hi || []).indexOf(i + ',' + j) >= 0 ? '#ffe08a' : i === 0 ? '#e9e1fb' : '#ffffff', INK, 1.5);
        L[j].forEach(function (s, k) { body += txt(x + W[j] / 2, y + h / 2 + (k - (L[j].length - 1) / 2) * 18, s, size); });
      });
      y += h;
    });
    return S(tot + 3, f1(y + 1.5), body);
  }
  function keyOf(o) { var s = o.text + '|' + (o.svg || '') + '|' + o.answer, h = 5381, i; for (i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; return h.toString(36); }
  function Q(r, K, o) { if (o.key == null) o.key = keyOf(o); return K.q(r, o); }
  function TF(r, K, o, yes) { o.key = keyOf(o); return K.tf(r, o, yes); }
  function nums(ans, cands) { // the answer and three wrong numbers: the typical mistakes first
    var out = [ans]; cands.concat([ans + 10, ans - 10, ans + 5, ans + 1, ans + 2]).forEach(function (c) { if (out.length < 4 && c >= 0 && c === Math.round(c) && out.indexOf(c) < 0) out.push(c); }); return out;
  }
  // a picture next to the question when its subject has one; never when it would give the answer away
  var PIC = [['עטלף', '🦇'], ['דולפין', '🐬'], ['פינגוין', '🐧'], ['צפרדע', '🐸'], ['ראשן', '🐸'], ['לויתן', '🐋'], ['כריש', '🦈'], ['לטאה', '🦎'], ['תנין', '🐊'], ['נחש', '🐍'], ['דבורים', '🐝'], ['ברוז', '🦆'], ['אריה', '🦁'], ['פרה', '🐄'], ['ינשוף', '🦉'], ['גמלים', '🐪'], ['חתול', '🐈'], ['פרפר', '🦋'], ['עכביש', '🕷️'], ['שבלול', '🐌'], ['חלזון', '🐌'], ['נמלה', '🐜'], ['רובוט', '🤖'], ['ענן', '☁️'], ['צב', '🐢'], ['אופנים', '🚲'], ['מטריה', '☂️'], ['אוטובוס', '🚌'], ['טלסקופ', '🔭'], ['קסדה', '🚴'], ['קסדת', '🚴'], ['תיק', '🎒'], ['קרח', '🧊'], ['גשם', '🌧️'], ['נר', '🕯️'], ['דלק', '⛽'], ['מפרשית', '⛵']];
  function picOf(t, a) {
    t = plain(t); a = plain(a || ''); var hit = PIC.filter(function (p) { return new RegExp('(^|[^א-ת])[והבלכמש]{0,2}' + p[0] + '(?![א-ת])').test(t); });
    return hit.length === 1 && a.indexOf(hit[0][0]) < 0 ? hit[0][1] : null;
  }
  // an item of a bank: [question, answer, [wrong answers], explanation, 1 when it is about the table]; a statement: [text, true / false, explanation]; steps in order: [question, [steps], explanation]
  function item(r, K, b, tab, tip, draw) {
    var o, ex;
    if (typeof b[1] === 'boolean') return TF(r, K, { text: b[0], pic: picOf(b[0]), tip: tip, ex: [{ say: b[2] }] }, b[1]);
    if (Array.isArray(b[1])) return Q(r, K, { fmt: 'order', text: b[0], parts: b[1], sep: ' ← ', answer: b[1].join(' ← '), tip: tip, ex: [{ say: b[2] }] });
    ex = [{ say: b[3] }]; if (b[4]) ex[0].svg = tab; else if (draw && draw(b)) ex[0].svg = draw(b);
    o = { text: b[0], answer: b[1], options: [b[1]].concat(b[2]), tip: tip, ex: ex };
    if (b[4]) o.svg = tab; else o.pic = picOf(b[0], b[1]);
    if (o.options.every(function (x) { return x.length === 1; })) { o.options.sort(); o.keep = true; } // the letters of a table stay in their order
    return Q(r, K, o);
  }
  // a house: the bank, and the exercises made by code in four draws out of ten
  function house(name, tip, bank, tab, gens, draw) {
    return { name: name, f: function (r, K) { return r() < 0.4 ? K.pick(r, gens)(r, K, tip) : item(r, K, K.pick(r, bank), tab, tip, draw); } };
  }
  // a fair test: two sides, three things that can differ. D: { sides, rows: [[name, value, other value], …] }
  function fair(D) {
    return function (r, K, tip) {
      var R = K.shuffle(r, D.rows), n = r() < 0.55 ? 1 : 2, ask = n === 1 && r() < 0.6, flip = r() < 0.5, W = [124, 88, 88], hi = [], svg, hs, rows;
      rows = [['', D.sides[0], D.sides[1]]].concat(K.shuffle(r, R.map(function (x, i) { var a = flip ? x[2] : x[1], b = flip ? x[1] : x[2]; return [x[0], a, i < n ? b : a, i < n]; })));
      rows.forEach(function (x, i) { if (i && x[3]) hi.push(i + ',1', i + ',2'); });
      rows = rows.map(function (x) { return x.slice(0, 3); });
      svg = T(rows, W); hs = T(rows, W, hi);
      if (ask) return Q(r, K, { text: 'בַּנִּסּוּי הַזֶּה, מָה מְשַׁנִּים?', svg: svg, answer: R[0][0], options: R.map(function (x) { return x[0]; }), tip: tip, ex: [{ say: 'מַשְׁוִים כָּל שׁוּרָה. רַק בְּשׁוּרָה אַחַת הָעֲרָכִים שׁוֹנִים.', svg: hs }, { say: 'מְשַׁנִּים רַק אֶת זֶה: ' + R[0][0] + '.' }] });
      return TF(r, K, { text: 'הַנִּסּוּי הוֹגֵן: מְשַׁנִּים רַק דָּבָר אֶחָד.', svg: svg, tip: tip, ex: [{ say: n === 1 ? 'רַק שׁוּרָה אַחַת שׁוֹנָה, לָכֵן הַנִּסּוּי הוֹגֵן.' : 'שְׁתֵּי שׁוּרוֹת שׁוֹנוֹת. כָּךְ לֹא יוֹדְעִים מָה הִשְׁפִּיעַ.', svg: hs }] }, n === 1);
    };
  }
  // sorting: L: [[word, picture, group], …], G: the groups, why: the sign of every group
  function sorting(q, L, G, why) {
    return function (r, K, tip) {
      var x = K.pick(r, L);
      return Q(r, K, { text: x[0] + ': ' + q, pic: x[1], answer: G[x[2]], options: K.opts(r, G[x[2]], G, 4), tip: tip, ex: [{ say: why[x[2]] }] });
    };
  }
  var LET = ['א', 'ב', 'ג', 'ד'], YES = 'כֵּן', NO = 'לֹא';

  // ---------- living things ----------
  function livingTable(r, K, tip) {
    var A = K.shuffle(r, ['נוֹשֵׁם', 'נִזּוֹן', 'גָּדֵל', 'מִתְרַבֶּה']), ok = K.ri(r, 0, 2), W = [110, 62, 62, 62], rows = [['הַמְּאַפְיֵן', 'א', 'ב', 'ג']], hi = [];
    var no = [0, 1, 2].map(function () { return K.sample(r, [0, 1, 2, 3], K.ri(r, 1, 3)); });
    A.forEach(function (a, i) { rows.push([a].concat([0, 1, 2].map(function (c) { return c !== ok && no[c].indexOf(i) >= 0 ? NO : YES; }))); hi.push((i + 1) + ',' + (ok + 1)); });
    return Q(r, K, { text: 'לְפִי הַטַּבְלָה, מִי יָכוֹל לִהְיוֹת יְצוּר חַי?', svg: T(rows, W), answer: LET[ok], options: ['א', 'ב', 'ג'], keep: true, tip: tip, ex: [{ say: 'מְחַפְּשִׂים עַמּוּדָה שֶׁכֻּלָּהּ "כֵּן".', svg: T(rows, W, hi) }, { say: 'לִיצוּר חַי יֵשׁ כָּל הַמְּאַפְיְנִים.' }] });
  }
  var aliveSort = sorting('מָה זֶה?', [['כֶּלֶב', '🐕', 0], ['עֵץ', '🌳', 0], ['פֶּרַח', '🌷', 0], ['נְמָלָה', '🐜', 0], ['דָּג', '🐟', 0], ['פִּטְרִיָּה', '🍄', 0], ['קַקְטוּס', '🌵', 0], ['צִפּוֹר', '🐦', 0],
    ['עָנָן', '☁️', 1], ['מְכוֹנִית', '🚗', 1], ['רוֹבּוֹט', '🤖', 1], ['סֶלַע', '⛰️', 1], ['כַּדּוּר', '⚽', 1], ['אֵשׁ', '🔥', 1], ['שֶׁמֶשׁ', '☀️', 1], ['בֻּבָּה', '🧸', 1]],
    ['יְצוּר חַי', 'לֹא יְצוּר חַי'], ['יֵשׁ כָּאן כָּל מְאַפְיְנֵי הַחַיִּים: נְשִׁימָה, הֲזָנָה, גְּדִילָה וּרְבִיָּה.', 'אֵין כָּאן כָּל מְאַפְיְנֵי הַחַיִּים, לָכֵן זֶה לֹא יְצוּר חַי.']);
  var spineSort = sorting('לְאֵיזוֹ קְבוּצָה?', [['כֶּלֶב', '🐕', 0], ['נָחָשׁ', '🐍', 0], ['דָּג', '🐟', 0], ['יוֹנָה', '🕊️', 0], ['צָב', '🐢', 0], ['צְפַרְדֵּעַ', '🐸', 0], ['עֲטַלֵּף', '🦇', 0], ['כָּרִישׁ', '🦈', 0],
    ['דְּבוֹרָה', '🐝', 1], ['פַּרְפַּר', '🦋', 1], ['שַׁבְּלוּל', '🐌', 1], ['תְּמָנוּן', '🐙', 1], ['עַכָּבִישׁ', '🕷️', 1], ['נְמָלָה', '🐜', 1], ['סַרְטָן', '🦀', 1]],
    ['בַּעֲלֵי חֻלְיוֹת', 'חַסְרֵי חֻלְיוֹת'], ['בְּתוֹךְ הַגּוּף יֵשׁ עַמּוּד שִׁדְרָה שֶׁבָּנוּי מֵחֻלְיוֹת.', 'בַּגּוּף אֵין עַמּוּד שִׁדְרָה.']);
  function insectTable(r, K, tip) {
    var ok = K.ri(r, 0, 3), sp = r() < 0.4, W = [100, 110, 86], rows = [['בַּעַל הַחַיִּים', 'עַמּוּד שִׁדְרָה', 'רַגְלַיִם']], i, v;
    var V = K.shuffle(r, sp ? [['אֵין', 6], ['אֵין', 8], ['אֵין', 0], ['אֵין', 10]] : [['אֵין', 8], ['יֵשׁ', 4], ['אֵין', 0], ['יֵשׁ', 2], ['אֵין', 10], ['יֵשׁ', 0]]);
    for (i = 0; i < 4; i++) { v = i === ok ? (sp ? K.pick(r, [['יֵשׁ', 4], ['יֵשׁ', 2], ['יֵשׁ', 0]]) : ['אֵין', 6]) : V[i]; rows.push([LET[i], v[0], v[1]]); }
    return Q(r, K, { text: sp ? 'לְפִי הַטַּבְלָה, מִי בַּעַל חֻלְיוֹת?' : 'לְפִי הַטַּבְלָה, מִי יָכוֹל לִהְיוֹת חֶרֶק?', svg: T(rows, W), answer: LET[ok], options: LET.slice(), keep: true, tip: tip,
      ex: [{ say: sp ? 'לְבַעַל חֻלְיוֹת יֵשׁ עַמּוּד שִׁדְרָה.' : 'לְחֶרֶק אֵין עַמּוּד שִׁדְרָה, וְיֵשׁ לוֹ 6 רַגְלַיִם.', svg: T(rows, W, [(ok + 1) + ',1'].concat(sp ? [] : [(ok + 1) + ',2'])) }] });
  }
  var CLS = ['יוֹנְקִים', 'עוֹפוֹת', 'זוֹחֲלִים', 'דּוּ־חַיִּים', 'דָּגִים'];
  var CLW = ['הַגּוּרִים יוֹנְקִים חָלָב. זֶה הַסִּימָן שֶׁל יוֹנְקִים.', 'יֵשׁ נוֹצוֹת וּמַקּוֹר. אֵלֶּה סִימָנִים שֶׁל עוֹפוֹת.', 'יֵשׁ קַשְׂקַשִּׂים, וְנוֹשְׁמִים בְּרֵאוֹת. אֵלֶּה סִימָנִים שֶׁל זוֹחֲלִים.', 'הַצְּעִירִים חַיִּים בַּמַּיִם, וְהַבּוֹגְרִים גַּם בַּיַּבָּשָׁה.', 'נוֹשְׁמִים בְּזִימִים כָּל הַחַיִּים. זֶה סִימָן שֶׁל דָּגִים.'];
  var classSort = sorting('לְאֵיזוֹ מַחְלָקָה?', [['כֶּלֶב', '🐕', 0], ['עֲטַלֵּף', '🦇', 0], ['דּוֹלְפִין', '🐬', 0], ['לִוְיָתָן', '🐋', 0], ['פָּרָה', '🐄', 0], ['אַרְיֵה', '🦁', 0], ['יוֹנָה', '🕊️', 1], ['פִּינְגְּוִין', '🐧', 1], ['תַּרְנְגֹלֶת', '🐔', 1], ['בַּרְוָז', '🦆', 1], ['יַנְשׁוּף', '🦉', 1],
    ['נָחָשׁ', '🐍', 2], ['צָב', '🐢', 2], ['לְטָאָה', '🦎', 2], ['תַּנִּין', '🐊', 2], ['צְפַרְדֵּעַ', '🐸', 3], ['כָּרִישׁ', '🦈', 4], ['דַּג זָהָב', '🐠', 4]], CLS, CLW);
  function classTable(r, K, tip) {
    var C = { 0: ['פַּרְוָה', 'רֵאוֹת', 'מֵינִיק גּוּרִים'], 1: ['נוֹצוֹת', 'רֵאוֹת', 'מֵטִיל בֵּיצִים'], 2: ['קַשְׂקַשִּׂים', 'רֵאוֹת', 'מֵטִיל בֵּיצִים'], 4: ['קַשְׂקַשִּׂים', 'זִימִים', 'מֵטִיל בֵּיצִים'] }, k = K.pick(r, [0, 1, 2, 4]), c = C[k], W = [130, 150];
    var rows = [['הַסִּימָן', 'מָה רָאִינוּ']].concat(K.shuffle(r, [['כְּסוּת הַגּוּף', c[0]], ['נְשִׁימָה', c[1]], ['צֶאֱצָאִים', c[2]]]));
    return Q(r, K, { text: 'לְאֵיזוֹ מַחְלָקָה מַתְאִימִים הַסִּימָנִים?', svg: T(rows, W), answer: CLS[k], options: [CLS[0], CLS[1], CLS[2], CLS[4]], tip: tip, ex: [{ say: 'בּוֹדְקִים אֶת כָּל הַסִּימָנִים יַחַד.', svg: T(rows, W, ['1,1', '2,1', '3,1']) }, { say: CLW[k] }] });
  }
  function bugTable(r, K, tip) {
    var N = K.pick(r, [20, 30, 40]), green = r() < 0.5, a = K.ri(r, 2, 6), b = N - K.ri(r, 3, 8), t = K.ri(r, 0, 2), w = K.ri(r, 0, 1), e = green ? [a, b] : [b, a], col = ['יָרֹק', 'חוּם'], W = [100, 98, 98];
    var rows = [['צֶבַע הַחֶרֶק', 'הִנִּיחוּ', 'נֶאֶכְלוּ'], ['יָרֹק', N, e[0]], ['חוּם', N, e[1]]], on = green ? 'הִנִּיחוּ חֲרָקִים עַל עָלִים יְרֻקִּים. ' : 'הִנִּיחוּ חֲרָקִים עַל אֲדָמָה חוּמָה. ';
    if (t === 0) return Q(r, K, { text: on + 'כַּמָּה חֲרָקִים בְּצֶבַע ' + col[w] + ' נֶאֶכְלוּ?', svg: T(rows, W), answer: e[w], options: nums(e[w], [e[1 - w], N, N - e[w]]), tip: tip, ex: [{ say: 'קוֹרְאִים בַּשּׁוּרָה "' + col[w] + '" אֶת הָעַמּוּדָה "נֶאֶכְלוּ".', svg: T(rows, W, [(w + 1) + ',2']) }] });
    if (t === 1) return Q(r, K, { text: on + 'כַּמָּה חֲרָקִים בְּצֶבַע ' + col[w] + ' שָׂרְדוּ?', svg: T(rows, W), answer: N - e[w], options: nums(N - e[w], [e[w], N, N - e[1 - w]]), tip: tip, ex: [{ say: 'הִנִּיחוּ ' + N + ', וְנֶאֶכְלוּ ' + e[w] + '.', svg: T(rows, W, [(w + 1) + ',1', (w + 1) + ',2']) }, { say: 'שָׂרְדוּ ' + (N - e[w]) + '.', big: N + ' − ' + e[w] + ' = ' + (N - e[w]), ltr: true }] });
    return Q(r, K, { text: on + 'אֵיזֶה צֶבַע הִסְתִּיר טוֹב יוֹתֵר?', svg: T(rows, W), answer: green ? col[0] : col[1], options: [col[0], col[1], 'אֵין הֶבְדֵּל'], keep: true, tip: tip, ex: [{ say: 'מִי שֶׁמֻּסְתָּר טוֹב, נֶאֱכָל פָּחוֹת.', svg: T(rows, W, [(green ? 1 : 2) + ',2']) }] });
  }
  function countTable(r, K, tip) {
    var A = K.pick(r, ['פַּרְפָּרִים בַּשָּׂדֶה', 'דְּבוֹרִים בַּמַּטָּע', 'צַבִּים בַּחוֹף', 'צִפּוֹרִים בַּיַּעַר']), Y = ['רִאשׁוֹנָה', 'שְׁנִיָּה', 'שְׁלִישִׁית', 'רְבִיעִית'], n = [], v = K.ri(r, 18, 30) * 10, i, t = K.ri(r, 0, 2), W = [120, 170], up = r() < 0.35;
    for (i = 0; i < 4; i++) { n.push(v); v -= K.ri(r, 2, 5) * 10; } if (up) n.reverse();
    var rows = [['הַשָּׁנָה', A]].concat(n.map(function (x, k) { return [Y[k], x]; })), d = Math.abs(n[0] - n[3]);
    if (t === 0) return Q(r, K, { text: 'בְּאֵיזוֹ שָׁנָה סָפְרוּ הֲכִי מְעַט?', svg: T(rows, W), answer: up ? Y[0] : Y[3], options: Y.slice(), keep: true, tip: tip, ex: [{ say: 'מְחַפְּשִׂים אֶת הַמִּסְפָּר הַקָּטָן בָּעַמּוּדָה: ' + Math.min(n[0], n[3]) + '.', svg: T(rows, W, [(up ? 1 : 4) + ',1']) }] });
    if (t === 1) return Q(r, K, { text: 'מָה קָרָה מִשָּׁנָה לְשָׁנָה?', svg: T(rows, W), answer: up ? 'הַמִּסְפָּר גָּדַל' : 'הַמִּסְפָּר קָטַן', options: ['הַמִּסְפָּר גָּדַל', 'הַמִּסְפָּר קָטַן', 'לֹא הָיָה שִׁנּוּי'], keep: true, tip: tip, ex: [{ say: 'קוֹרְאִים אֶת הָעַמּוּדָה מִלְמַעְלָה לְמַטָּה, וּמַשְׁוִים.', svg: T(rows, W, ['1,1', '2,1', '3,1', '4,1']) }] });
    return Q(r, K, { text: 'מָה הַהֶבְדֵּל בֵּין הַשָּׁנָה הָרִאשׁוֹנָה לָרְבִיעִית?', svg: T(rows, W), answer: d, options: nums(d, [n[0], n[3], d + 10]), tip: tip, ex: [{ say: 'מְחַסְּרִים אֶת הַמִּסְפָּר הַקָּטָן מֵהַגָּדוֹל.', svg: T(rows, W, ['1,1', '4,1']) }, { say: 'הַהֶבְדֵּל הוּא ' + d + '.', big: Math.max(n[0], n[3]) + ' − ' + Math.min(n[0], n[3]) + ' = ' + d, ltr: true }] });
  }

  // ---------- matter ----------
  function dissolve(r, K, tip) {
    var Y = [['מֶלַח', 'לֹא רוֹאִים גַּרְגִּירִים'], ['סֻכָּר', 'לֹא רוֹאִים גַּרְגִּירִים']], N = [['חוֹל', 'שָׁקַע לַתַּחְתִּית'], ['חָצָץ', 'שָׁקַע לַתַּחְתִּית'], ['אֹרֶז', 'שָׁקַע לַתַּחְתִּית'], ['חֲרוּזִים', 'שָׁקְעוּ לַתַּחְתִּית']], one = r() < 0.5, ok, rows, i, W = [110, 180];
    ok = K.pick(r, one ? N : Y); rows = K.shuffle(r, [ok].concat(one ? Y : K.sample(r, N, 2))); i = rows.indexOf(ok) + 1;
    rows = [['הַחֹמֶר', 'אַחֲרֵי עִרְבּוּב בַּמַּיִם']].concat(rows);
    return Q(r, K, { text: one ? 'אֵיזֶה חֹמֶר לֹא הִתְמוֹסֵס בַּמַּיִם?' : 'אֵיזֶה חֹמֶר הִתְמוֹסֵס בַּמַּיִם?', svg: T(rows, W), answer: ok[0], options: rows.slice(1).map(function (x) { return x[0]; }), tip: tip, ex: [{ say: one ? 'הַחֹמֶר נִשְׁאַר בַּתַּחְתִּית, לָכֵן הוּא לֹא הִתְמוֹסֵס.' : 'כְּשֶׁחֹמֶר מִתְמוֹסֵס הוּא מִתְפַּזֵּר בַּמַּיִם וְלֹא רוֹאִים אוֹתוֹ.', svg: T(rows, W, [i + ',1']) }] });
  }
  function solRole(r, K, tip) {
    var x = K.pick(r, ['מֶלַח', 'סֻכָּר', 'דְּבַשׁ']), t = K.ri(r, 0, 2), n = K.ri(r, 2, 5), a = t === 0 ? x : t === 1 ? 'מַיִם' : 'תְּמִסָּה';
    return Q(r, K, { text: 'עִרְבַּבְנוּ ' + n + ' כַּפִּיּוֹת ' + x + ' בְּמַיִם, וְהַכֹּל הִתְמוֹסֵס. ' + ['מִי הַמּוּמָס?', 'מִי הַמֵּמֵס?', 'אֵיךְ קוֹרְאִים לַתַּעֲרֹבֶת?'][t], answer: a, options: t === 2 ? ['תְּמִסָּה', 'אֵדִים', 'מִשְׁקָע'] : [x, 'מַיִם', 'כַּפִּית'], tip: tip, ex: [{ say: 'הַמּוּמָס (' + x + ') מִתְפַּזֵּר בְּתוֹךְ הַמֵּמֵס (מַיִם), וְיַחַד הֵם תְּמִסָּה.' }] });
  }
  function litres(r, K, tip) {
    var ALL = ['הַשְׁקָיָה', 'מִקְלַחַת', 'כְּבִיסָה', 'שְׁטִיפַת כֵּלִים', 'נִקָּיוֹן', 'בִּשּׁוּל'], U = K.sample(r, ALL, 4), S4 = K.sample(r, [10, 15, 20, 25, 30, 40, 50, 60], 4).sort(function (a, b) { return b - a; }), RK = U.slice().sort(function (a, b) { return ALL.indexOf(a) - ALL.indexOf(b); }), V = U.map(function (u) { return S4[RK.indexOf(u)]; }), t = K.ri(r, 0, 2), W = [150, 120], rows = [['הַשִּׁמּוּשׁ', 'לִיטְרִים בְּיוֹם']].concat(U.map(function (u, i) { return [u, V[i]]; })), m = V.indexOf(Math.max.apply(null, V)), l = V.indexOf(Math.min.apply(null, V)), s = V[m] + V[l], z = t ? l : m;
    if (t < 2) return Q(r, K, { text: t ? 'לְמָה צָרִיךְ הֲכִי מְעַט מַיִם?' : 'אֵיפֹה כְּדַאי לַחְסֹךְ קֹדֶם, לְפִי הַטַּבְלָה?', svg: T(rows, W), answer: U[z], options: U.slice(), tip: tip, ex: [{ say: (t ? 'הַמִּסְפָּר הַקָּטָן בַּטַּבְלָה הוּא ' : 'מַתְחִילִים בַּמָּקוֹם שֶׁבּוֹ הַכַּמּוּת הֲכִי גְּדוֹלָה: ') + V[z] + '.', svg: T(rows, W, [(z + 1) + ',1']) }] });
    return Q(r, K, { text: 'כַּמָּה לִיטְרִים בְּיַחַד: ' + U[m] + ' וְגַם ' + U[l] + '?', svg: T(rows, W), answer: s, options: nums(s, [V[m], V[m] - V[l], s + 10]), tip: tip, ex: [{ say: 'מוֹצְאִים אֶת שְׁתֵּי הַשּׁוּרוֹת וּמְחַבְּרִים.', svg: T(rows, W, [(m + 1) + ',1', (l + 1) + ',1']) }, { say: 'בְּיַחַד ' + s + ' לִיטְרִים.', big: V[m] + ' + ' + V[l] + ' = ' + s, ltr: true }] });
  }
  function shower(r, K, tip) {
    var p = K.pick(r, [8, 10, 12]), m = K.ri(r, 2, 6);
    return Q(r, K, { text: 'בְּכָל דַּקַּת מִקְלַחַת זוֹרְמִים ' + p + ' לִיטְרִים. קִצְּרוּ אֶת הַמִּקְלַחַת בְּ־' + m + ' דַּקּוֹת. כַּמָּה לִיטְרִים חָסְכוּ?', pic: '🚿', answer: p * m, options: nums(p * m, [p + m, p * (m - 1), p * (m + 1)]), tip: tip, ex: [{ say: 'בְּכָל דַּקָּה חוֹסְכִים ' + p + ' לִיטְרִים. כּוֹפְלִים בְּמִסְפַּר הַדַּקּוֹת.', big: p + ' × ' + m + ' = ' + p * m, ltr: true }] });
  }
  // a measuring cylinder of 100 millilitres: v of water, a line every 10, a number every 20; st: a stone in the water; mark: the level in red
  function cyl(x, v, st, mark) {
    var b = 150, k = 1.3, y = b - v * k, s = rect(x, y, 56, v * k, '#8ecbff'), i;
    if (st) s += path('M' + (x + 12) + ',' + (b - 2) + ' l4,-15 l14,-6 l10,8 l3,13 z', '#8a8199', INK, 2);
    s += path('M' + x + ',12 V' + b + ' H' + (x + 56) + ' V12', 'none', INK, 3);
    for (i = 10; i <= 100; i += 10) s += line(x + 56, b - i * k, x + 56 - (i % 20 ? 9 : 16), b - i * k, INK, 2) + (i % 20 ? '' : txt(x + 74, b - i * k, i, 14));
    return s + (mark ? line(x - 4, y, x + 60, y, RED, 3) : '');
  }
  function readCyl(r, K, tip) {
    var v = K.ri(r, 2, 10) * 10;
    return Q(r, K, { text: 'כַּמָּה מִילִילִיטְרִים שֶׁל מַיִם יֵשׁ בַּמְּשׂוּרָה?', svg: S(150, 158, cyl(34, v)), answer: v, options: nums(v, [v - 10, v + 10, v + 20]), tip: tip, ex: [{ say: 'מִסְתַּכְּלִים עַל הַקַּו שֶׁלְּיַד פְּנֵי הַמַּיִם. בֵּין קַו לְקַו יֵשׁ 10.', svg: S(150, 158, cyl(34, v, 0, 1)) }, { say: 'פְּנֵי הַמַּיִם בַּקַּו ' + v + '.' }] });
  }
  function stone(r, K, tip) {
    var a = K.ri(r, 3, 6) * 10, d = K.ri(r, 1, 4) * 10, t = a + d, ar = path('M172,80 H146 M154,72 L145,80 L154,88', 'none', INK, 3);
    return Q(r, K, { text: 'הִכְנַסְנוּ אֶבֶן לַמַּיִם. מָה נֶפַח הָאֶבֶן בְּמִילִילִיטְרִים?', svg: S(300, 158, cyl(186, a) + ar + cyl(34, t, 1)), answer: d, options: nums(d, [t, a, t + a]), tip: tip, ex: [{ say: 'לִפְנֵי: ' + a + '. אַחֲרֵי: ' + t + '. הָאֶבֶן תָּפְסָה מָקוֹם וְהַמַּיִם עָלוּ.', svg: S(300, 158, cyl(186, a, 0, 1) + ar + cyl(34, t, 1, 1)) }, { say: 'נֶפַח הָאֶבֶן הוּא הַהֶבְדֵּל: ' + d + '.', big: t + ' − ' + a + ' = ' + d, ltr: true }] });
  }
  function rods(r, K, tip) {
    var M = K.shuffle(r, [['עֵץ', 6], ['פְּלַסְטִיק', 9], ['בַּרְזֶל', 79], ['נְחֹשֶׁת', 90]]).slice(0, 3), k = K.ri(r, 1, 3), hv = r() < 0.6, W = [104, 90, 100], g = M.map(function (m) { return m[1]; }), z = g.indexOf(Math[hv ? 'max' : 'min'].apply(null, g));
    var rows = [['הַחֹמֶר', 'נֶפַח', 'מִשְׁקָל']].concat(M.map(function (m) { return [m[0], 10 * k, m[1] * k]; }));
    return Q(r, K, { text: 'לְכָל הַמּוֹטוֹת נֶפַח שָׁוֶה. אֵיזֶה מוֹט הֲכִי ' + (hv ? 'כָּבֵד' : 'קַל') + '?', svg: T(rows, W), answer: M[z][0], options: M.map(function (m) { return m[0]; }).concat(['כֻּלָּם שָׁוִים']), tip: tip, ex: [{ say: 'קוֹרְאִים אֶת עַמּוּדַת הַמִּשְׁקָל. הַמִּסְפָּר הֲכִי ' + (hv ? 'גָּדוֹל' : 'קָטָן') + ' הוּא ' + M[z][1] * k + '.', svg: T(rows, W, [(z + 1) + ',2']) }, { say: 'הַנֶּפַח שָׁוֶה, אֲבָל הַמִּשְׁקָל תָּלוּי גַּם בַּחֹמֶר.' }] });
  }
  var ST = ['מוּצָק', 'נוֹזֵל', 'גַּז'], STW = ['הַצּוּרָה קְבוּעָה, וְגַם הַנֶּפַח קָבוּעַ. זֶה מוּצָק.', 'הַנֶּפַח קָבוּעַ, וְהַצּוּרָה כְּצוּרַת הַכְּלִי. זֶה נוֹזֵל.', 'אֵין צוּרָה קְבוּעָה וְאֵין נֶפַח קָבוּעַ. זֶה גַּז.'];
  var stateSort = sorting('בְּאֵיזֶה מַצַּב צְבִירָה?', [['סֶלַע', '⛰️', 0], ['קֻבִּיַּת קֶרַח', '🧊', 0], ['מַפְתֵּחַ', '🔑', 0], ['נְיָר', '📄', 0], ['כַּפִּית', '🥄', 0], ['גַּרְגִּיר מֶלַח', '🧂', 0], ['חָלָב', '🥛', 1], ['מִיץ', '🧃', 1], ['דְּבַשׁ', '🍯', 1], ['מֵי הַיָּם', '🌊', 1], ['תֵּה', '🍵', 1],
    ['הָאֲוִיר בְּבָלוֹן', '🎈', 2], ['הָאֲוִיר בְּכַדּוּר', '⚽', 2], ['אֵדֵי מַיִם', '♨️', 2], ['הָאֲוִיר בְּצָמִיג', '🚲', 2]], ST, STW);
  function stateTable(r, K, tip) {
    var P = K.shuffle(r, [0, 1, 2]), F = [[YES, YES], [NO, YES], [NO, NO]], z = K.ri(r, 0, 2), k = P[z], W = [80, 108, 108], rows = [['הַחֹמֶר', 'צוּרָה קְבוּעָה', 'נֶפַח קָבוּעַ']].concat(P.map(function (p, i) { return [LET[i], F[p][0], F[p][1]]; })), hi = [(z + 1) + ',1', (z + 1) + ',2'], N = K.pick(r, [['עֵץ', 'מִיץ', 'אֲוִיר'], ['בַּרְזֶל', 'חָלָב', 'חַמְצָן'], ['זְכוּכִית', 'שֶׁמֶן', 'אֵדֵי מַיִם']])[k];
    if (r() < 0.4) return Q(r, K, { text: 'בְּאֵיזֶה מַצַּב צְבִירָה חֹמֶר ' + LET[z] + '?', svg: T(rows, W), answer: ST[k], options: ST.slice(), keep: true, tip: tip, ex: [{ say: STW[k], svg: T(rows, W, hi) }] });
    return Q(r, K, { text: 'אֵיזֶה חֹמֶר בַּטַּבְלָה יָכוֹל לִהְיוֹת ' + N + '?', svg: T(rows, W), answer: LET[z], options: ['א', 'ב', 'ג'], keep: true, tip: tip, ex: [{ say: STW[k], svg: T(rows, W, hi) }] });
  }
  // the three states of water and the four changes between them; hi: the change to mark
  function changes(hi) {
    var X = [250, 150, 50], s = '', N = ['קֶרַח', 'מַיִם', 'אֵדִים'], C = ['#bfe6ff', '#6fb8ff', '#efeaf8'];
    function arr(x1, x2, y, on) { var d = x2 > x1 ? -8 : 8; return path('M' + x1 + ',' + y + ' H' + x2 + ' M' + (x2 + d) + ',' + (y - 6) + ' L' + x2 + ',' + y + ' L' + (x2 + d) + ',' + (y + 6), 'none', on ? RED : INK, on ? 5 : 3); }
    s += arr(216, 184, 62, hi === 0) + arr(184, 216, 92, hi === 1) + arr(116, 84, 62, hi === 2) + arr(84, 116, 92, hi === 3);
    X.forEach(function (x, i) { s += rect(x - 33, 50, 66, 54, C[i], INK, 2.5, 12) + txt(x, 68, N[i], 16) + txt(x, 89, ST[i], 13); });
    s += txt(200, 26, 'הַתָּכָה', 15, hi === 0 ? RED : INK) + txt(200, 128, 'הִתְמַצְּקוּת', 15, hi === 1 ? RED : INK) + txt(100, 26, 'הִתְאַדּוּת', 15, hi === 2 ? RED : INK) + txt(100, 128, 'הִתְעַבּוּת', 15, hi === 3 ? RED : INK);
    return S(300, 146, s);
  }
  var CHG = ['הַתָּכָה', 'הִתְמַצְּקוּת', 'הִתְאַדּוּת', 'הִתְעַבּוּת'];
  function changeDraw(b) { var k = CHG.indexOf(b[1]); return k < 0 ? null : changes(k); }
  var changeQ = (function () {
    var L = [['קֻבִּיַּת קֶרַח נִשְׁאֲרָה מִחוּץ לַמַּקְפִּיא', 0], ['חֶמְאָה עַל מַחֲבַת חַמָּה', 0], ['שׁוֹקוֹלָד בַּשֶּׁמֶשׁ הָפַךְ לְנוֹזֵל', 0], ['שַׂמְנוּ מַיִם בַּמַּקְפִּיא', 1], ['שַׁעֲוָה חַמָּה הִתְקָרְרָה וְנַעֲשְׂתָה קָשָׁה', 1], ['הַשְּׁלוּלִית הִתְיַבְּשָׁה', 2], ['הַכְּבִיסָה הָרְטֻבָּה הִתְיַבְּשָׁה', 2], ['הָרִצְפָּה הָרְטֻבָּה הִתְיַבְּשָׁה', 2], ['טִפּוֹת עַל הַמַּרְאָה אַחֲרֵי מִקְלַחַת חַמָּה', 3], ['טִפּוֹת מִבַּחוּץ עַל בַּקְבּוּק קַר', 3], ['אֵדִים הָפְכוּ לְטִפּוֹת בֶּעָנָן', 3]];
    return function (r, K, tip) {
      var x = K.pick(r, L);
      return Q(r, K, { text: x[0] + '. אֵיזֶה תַּהֲלִיךְ זֶה?', answer: CHG[x[1]], options: CHG.slice(), tip: tip, ex: [{ say: ['מִמּוּצָק לְנוֹזֵל: הַתָּכָה.', 'מִנּוֹזֵל לְמוּצָק: הִתְמַצְּקוּת.', 'מִנּוֹזֵל לְגַז: הִתְאַדּוּת.', 'מִגַּז לְנוֹזֵל: הִתְעַבּוּת.'][x[1]], svg: changes(x[1]) }] });
    };
  })();
  function thermo(v, mark) { // 0-100 degrees, a line every 10, a number every 20
    var b = 128, k = 1.12, y = b - v * k, s = rect(60, 6, 22, 130, '#fff', INK, 3, 11), i;
    s += '<circle cx="71" cy="144" r="16" fill="' + RED + '" stroke="' + INK + '" stroke-width="3"/>' + rect(66, y, 10, b - y + 10, RED);
    for (i = 0; i <= 100; i += 10) s += line(85, b - i * k, i % 20 ? 92 : 98, b - i * k, INK, 2) + (i % 20 ? '' : txt(116, b - i * k, i, 14));
    return S(150, 164, s + (mark ? line(54, y, 98, y, BLUE, 4) : ''));
  }
  function readTherm(r, K, tip) {
    var v = K.ri(r, 1, 10) * 10;
    return Q(r, K, { text: 'כַּמָּה מַעֲלוֹת מַרְאֶה מַד־הַטֶּמְפֶּרָטוּרָה?', svg: thermo(v), answer: v, options: nums(v, [v - 10, v + 10, v + 20]), tip: tip, ex: [{ say: 'מִסְתַּכְּלִים עַל הַקָּצֶה שֶׁל הַצֶּבַע הָאָדֹם. בֵּין קַו לְקַו יֵשׁ 10.', svg: thermo(v, 1) }, { say: 'הַקָּצֶה בַּקַּו ' + v + '.' }] });
  }
  function waterAt(r, K, tip) {
    var k = K.ri(r, 0, 2), v = k === 0 ? K.ri(r, 1, 6) * 5 : k === 1 ? K.ri(r, 2, 18) * 5 : 100 + K.ri(r, 1, 6) * 5;
    return Q(r, K, { text: 'הַטֶּמְפֶּרָטוּרָה שֶׁל הַמַּיִם: ' + v + ' מַעֲלוֹת' + (k === 0 ? ' מִתַּחַת לְאֶפֶס' : '') + '. בְּאֵיזֶה מַצַּב צְבִירָה הֵם?', answer: ST[k], options: ST.slice(), keep: true, tip: tip, ex: [{ say: 'מַיִם קוֹפְאִים בְּ־0 מַעֲלוֹת וְרוֹתְחִים בְּ־100 מַעֲלוֹת.', svg: changes(-1) }, { say: ['מִתַּחַת לְ־0 הַמַּיִם הֵם קֶרַח: מוּצָק.', 'בֵּין 0 לְ־100 הַמַּיִם הֵם נוֹזֵל.', 'מֵעַל 100 הַמַּיִם הֵם אֵדִים: גַּז.'][k] }] });
  }

  // ---------- air ----------
  function weather(r, K, tip) {
    var D = ['רִאשׁוֹן', 'שֵׁנִי', 'שְׁלִישִׁי', 'רְבִיעִי'], A = K.sample(r, [9, 11, 12, 14, 15, 17, 18, 20], 4), G = K.sample(r, [0, 3, 5, 8, 12, 16, 20, 25], 4), t = K.ri(r, 0, 4), W = [90, 112, 94], c = t < 2 ? 1 : 2, V = c === 1 ? A : G, f = t === 0 || t === 2 ? 'max' : 'min', z = V.indexOf(Math[f].apply(null, V)), l, d;
    var rows = [['הַיּוֹם', 'טֶמְפֶּרָטוּרָה', 'גֶּשֶׁם']].concat(D.map(function (x, i) { return [x, A[i], G[i]]; }));
    if (t < 4) return Q(r, K, { text: ['אֵיזֶה יוֹם הָיָה הֲכִי חַם?', 'אֵיזֶה יוֹם הָיָה הֲכִי קַר?', 'בְּאֵיזֶה יוֹם יָרַד הֲכִי הַרְבֵּה גֶּשֶׁם?', 'בְּאֵיזֶה יוֹם יָרַד הֲכִי מְעַט גֶּשֶׁם?'][t], svg: T(rows, W), answer: D[z], options: D.slice(), keep: true, tip: tip, ex: [{ say: 'קוֹרְאִים אֶת הָעַמּוּדָה "' + rows[0][c] + '". הַמִּסְפָּר הֲכִי ' + (f === 'max' ? 'גָּדוֹל' : 'קָטָן') + ' הוּא ' + V[z] + '.', svg: T(rows, W, [(z + 1) + ',' + c]) }] });
    z = A.indexOf(Math.max.apply(null, A)); l = A.indexOf(Math.min.apply(null, A)); d = A[z] - A[l];
    return Q(r, K, { text: 'כַּמָּה מַעֲלוֹת הַהֶבְדֵּל בֵּין הַיּוֹם הֲכִי חַם לַיּוֹם הֲכִי קַר?', svg: T(rows, W), answer: d, options: nums(d, [A[z], A[l], d + 1, d + 2]), tip: tip, ex: [{ say: 'מוֹצְאִים אֶת הַמִּסְפָּר הַגָּדוֹל וְאֶת הַקָּטָן, וּמְחַסְּרִים.', svg: T(rows, W, [(z + 1) + ',1', (l + 1) + ',1']) }, { say: 'הַהֶבְדֵּל: ' + d + ' מַעֲלוֹת.', big: A[z] + ' − ' + A[l] + ' = ' + d, ltr: true }] });
  }
  function emit(r, K, tip) {
    var b = K.pick(r, [50, 80, 100]), m = K.ri(r, 4, 8), c = b * m, t = K.ri(r, 0, 2), n = K.ri(r, 2, 5), W = [130, 150], rows = [['הַדֶּרֶךְ', 'גְּרָמִים שֶׁל גַּז'], ['מְכוֹנִית', c], ['אוֹטוֹבּוּס', b], ['הֲלִיכָה', 0]], on = 'הַטַּבְלָה: כַּמָּה גַּז מְזַהֵם נִפְלָט לְכָל יֶלֶד. ';
    if (t === 0) return Q(r, K, { text: on + 'פִּי כַּמָּה יוֹתֵר בִּמְכוֹנִית?', svg: T(rows, W), answer: m, options: nums(m, [m - 1, m + 1, m + 2]), tip: tip, ex: [{ say: 'מְחַלְּקִים אֶת הַמְּכוֹנִית בָּאוֹטוֹבּוּס.', svg: T(rows, W, ['1,1', '2,1']) }, { say: 'בִּמְכוֹנִית פִּי ' + m + ' יוֹתֵר מֵאֲשֶׁר בָּאוֹטוֹבּוּס.', big: c + ' : ' + b + ' = ' + m, ltr: true }] });
    if (t === 1) return Q(r, K, { text: on + 'כַּמָּה גְּרָמִים חוֹסְכִים כְּשֶׁעוֹבְרִים לְאוֹטוֹבּוּס?', svg: T(rows, W), answer: c - b, options: nums(c - b, [c, b, c + b]), tip: tip, ex: [{ say: 'מְחַסְּרִים אֶת הָאוֹטוֹבּוּס מֵהַמְּכוֹנִית.', svg: T(rows, W, ['1,1', '2,1']) }, { say: 'חוֹסְכִים ' + (c - b) + ' גְּרָמִים.', big: c + ' − ' + b + ' = ' + (c - b), ltr: true }] });
    return Q(r, K, { text: on + 'כַּמָּה גְּרָמִים בְּ־' + n + ' נְסִיעוֹת בָּאוֹטוֹבּוּס?', svg: T(rows, W), answer: b * n, options: nums(b * n, [b + n, c, b * (n + 1)]), tip: tip, ex: [{ say: 'מוֹצְאִים אֶת הָאוֹטוֹבּוּס וְכוֹפְלִים בְּמִסְפַּר הַנְּסִיעוֹת.', svg: T(rows, W, ['2,1']) }, { say: 'בְּסַךְ הַכֹּל ' + b * n + ' גְּרָמִים.', big: b + ' × ' + n + ' = ' + b * n, ltr: true }] });
  }
  var cleanSort = sorting('טוֹב לָאֲוִיר אוֹ מְזַהֵם?', [['הֲלִיכָה בָּרֶגֶל', '🚶', 0], ['נְסִיעָה בְּאוֹפַנַּיִם', '🚲', 0], ['נְטִיעַת עֵץ', '🌱', 0], ['כִּבּוּי אוֹר מְיֻתָּר', '💡', 0], ['שַׁיִט בְּמִפְרָשִׂית', '⛵', 0], ['אֲרֻבָּה שֶׁל מִפְעָל', '🏭', 1], ['שְׂרֵפַת אַשְׁפָּה', '🔥', 1], ['מָנוֹעַ דּוֹלֵק בַּחֲנָיָה', '🚗', 1], ['מַשָּׂאִית יְשָׁנָה', '🚚', 1]],
    ['טוֹב לָאֲוִיר', 'מְזַהֵם'], ['זֶה לֹא מוֹסִיף עָשָׁן אוֹ גַּזִּים מְזַהֲמִים לָאֲוִיר.', 'הַשְּׂרֵפָה פּוֹלֶטֶת עָשָׁן וְגַזִּים מְזַהֲמִים.']);

  // ---------- technology ----------
  function bags(r, K, tip) {
    var ok = K.ri(r, 0, 2), lim = K.pick(r, [800, 1000, 1200]), o = K.shuffle(r, [0, 1, 2].filter(function (x) { return x !== ok; })), V = [], W = [80, 108, 108], t = r() < 0.5, rows;
    V[ok] = [YES, lim - K.ri(r, 1, 3) * 100]; V[o[0]] = [NO, lim - K.ri(r, 1, 4) * 100]; V[o[1]] = [YES, lim + K.ri(r, 1, 5) * 100];
    rows = [['הַתִּיק', 'עָמִיד לְמַיִם', t ? 'מִשְׁקָל בִּגְרָמִים' : 'מְחִיר בִּשְׁקָלִים']].concat(V.map(function (v, i) { return [LET[i], v[0], t ? v[1] : v[1] / 10]; }));
    return Q(r, K, { text: 'צָרִיךְ תִּיק עָמִיד לְמַיִם, ' + (t ? 'קַל מִ־' + lim + ' גְּרָם' : 'בְּפָחוֹת מִ־' + lim / 10 + ' שְׁקָלִים') + '. מָה בּוֹחֲרִים?', svg: T(rows, W), answer: LET[ok], options: ['א', 'ב', 'ג'], keep: true, tip: tip, ex: [{ say: 'בּוֹדְקִים אֶת שְׁתֵּי הַדְּרִישׁוֹת. רַק תִּיק ' + LET[ok] + ' עוֹנֶה עַל שְׁתֵּיהֶן.', svg: T(rows, W, [(ok + 1) + ',1', (ok + 1) + ',2']) }] });
  }
  var needQ = (function () {
    var L = [['לִרְאוֹת בַּחֹשֶׁךְ', 'פָּנָס', '🌃'], ['לֹא לְהִתְרַטֵּב בַּגֶּשֶׁם', 'מִטְרִיָּה', '🌧️'], ['לִשְׁמֹר עַל מָזוֹן קַר', 'מְקָרֵר', '🍓'], ['לִרְאוֹת כּוֹכָבִים רְחוֹקִים', 'טֶלֶסְקוֹפּ', '🌌'], ['לָדַעַת מָה הַשָּׁעָה', 'שָׁעוֹן', null], ['לַחְתֹּךְ נְיָר', 'מִסְפָּרַיִם', '📄'], ['לְהָגֵן עַל הָרֹאשׁ בִּרְכִיבָה', 'קַסְדָּה', '🚲'], ['לִמְדֹּד מִשְׁקָל', 'מֹאזְנַיִם', '🍎'], ['לַעֲבֹר מֵעַל נָהָר', 'גֶּשֶׁר', '🏞️']], A = L.map(function (y) { return y[1]; });
    return function (r, K, tip) { var x = K.pick(r, L); return Q(r, K, { text: 'הַצֹּרֶךְ: ' + x[0] + '. מָה הַפִּתְרוֹן?', pic: x[2], answer: x[1], options: K.opts(r, x[1], A, 4), tip: tip, ex: [{ say: 'הַמּוּצָר ' + x[1] + ' עוֹנֶה עַל הַצֹּרֶךְ: ' + x[0] + '.' }] }); };
  })();
  var partQ = (function () {
    var P = [['אוֹפַנַּיִם', '🚲', [['בְּלָמִים', 'לַעֲצֹר'], ['כִּידוֹן', 'לְכַוֵּן'], ['דַּוְשׁוֹת', 'לְסוֹבֵב אֶת הַשַּׁרְשֶׁרֶת'], ['פַּעֲמוֹן', 'לְהַזְהִיר']]], ['פָּנָס', '🔦', [['סוֹלְלָה', 'לָתֵת אֶנֶרְגְּיָה'], ['נוּרָה', 'לְהָאִיר'], ['מֶתֶג', 'לְהַדְלִיק וּלְכַבּוֹת']]], ['מִטְרִיָּה', '☂️', [['בַּד', 'לַעֲצֹר אֶת הַגֶּשֶׁם'], ['מוֹטוֹת דַּקִּים', 'לִמְתֹּחַ אֶת הַבַּד'], ['יָדִית', 'לְהַחְזִיק בַּיָּד']]],
      ['מְכוֹנִית', '🚗', [['מָנוֹעַ', 'לְהָנִיעַ'], ['הֶגֶה', 'לְכַוֵּן'], ['בְּלָמִים', 'לַעֲצֹר'], ['פָּנָסִים', 'לְהָאִיר']]], ['מַחְדֵּד', '✏️', [['לַהַב', 'לְקַלֵּף אֶת הָעֵץ'], ['קֻפְסָה', 'לֶאֱסֹף קְלִפּוֹת'], ['חוֹר', 'לְהַכְנִיס עִפָּרוֹן']]]];
    return function (r, K, tip) {
      var p = K.pick(r, P), x = K.pick(r, p[2]), j = r() < 0.5 ? 0 : 1, why = [{ say: 'הַתַּפְקִיד שֶׁל הָרְכִיב "' + x[0] + '" הוּא ' + x[1] + '.' }];
      return Q(r, K, { text: 'הַמּוּצָר: ' + p[0] + '. ' + (j ? 'מָה הַתַּפְקִיד שֶׁל הָרְכִיב "' + x[0] + '"?' : 'אֵיזֶה רְכִיב נָחוּץ כְּדֵי ' + x[1] + '?'), pic: p[1], answer: x[j], options: p[2].map(function (y) { return y[j]; }), tip: tip, ex: why });
    };
  })();
  function runs(r, K, tip) {
    var b = r() < 0.5, A = K.ri(r, 7, 9) * 10, B = A - K.ri(r, 2, 4) * 10, g = b ? [A, B] : [B, A], N = ['מְכוֹנִית א', 'מְכוֹנִית ב'], W = [130, 54, 54, 54], rows = [['הַמְּדִידָה', 1, 2, 3]], z = b ? 0 : 1;
    g.forEach(function (v, i) { rows.push([N[i], v + K.ri(r, 0, 2), v + K.ri(r, 0, 2), v - K.ri(r, 1, 2)]); });
    return Q(r, K, { text: 'הַטַּבְלָה: כַּמָּה רָחוֹק הִגִּיעוּ שְׁתֵּי מְכוֹנִיּוֹת צַעֲצוּעַ. מִי הִגִּיעָה רָחוֹק יוֹתֵר?', svg: T(rows, W), answer: N[z], options: N.concat(['אֵין הֶבְדֵּל']), keep: true, tip: tip, ex: [{ say: 'בְּכָל שָׁלוֹשׁ הַמְּדִידוֹת הַמִּסְפָּרִים בַּשּׁוּרָה הַזֹּאת גְּדוֹלִים יוֹתֵר.', svg: T(rows, W, [1, 2, 3].map(function (c) { return (z + 1) + ',' + c; })) }] });
  }

  // ---------- the body ----------
  function touch(r, K, tip) {
    var P = K.sample(r, ['רוֹן', 'לִיאָה', 'אָדָם', 'נֹעָה', 'תָּמָר', 'יוֹנָתָן'], 3), A = P.map(function () { return K.ri(r, 8, 10); }), G = K.sample(r, [1, 2, 3, 4, 5], 3), t = K.ri(r, 0, 2), z = K.ri(r, 0, 2), W = [84, 106, 106], rows = [['הַשֵּׁם', 'בְּיָד חֲשׂוּפָה', 'עִם כְּפָפָה']].concat(P.map(function (p, i) { return [p, A[i], G[i]]; })), d = A[z] - G[z], on = 'זִהוּ חֲפָצִים בְּמִשּׁוּשׁ. ', hi = [(z + 1) + ',2'];
    if (t === 0) return Q(r, K, { text: on + 'מָה הַתּוֹצָאָה שֶׁל ' + P[z] + ' עִם כְּפָפָה?', svg: T(rows, W), answer: G[z], options: nums(G[z], [A[z], G[(z + 1) % 3], G[(z + 2) % 3]]), tip: tip, ex: [{ say: 'קוֹרְאִים אֶת הַשּׁוּרָה שֶׁל ' + P[z] + ' בָּעַמּוּדָה "עִם כְּפָפָה".', svg: T(rows, W, hi) }] });
    if (t === 1) return Q(r, K, { text: on + 'מָה הַהֶבְדֵּל בֵּין שְׁתֵּי הַתּוֹצָאוֹת שֶׁל ' + P[z] + '?', svg: T(rows, W), answer: d, options: nums(d, [A[z], G[z], A[z] + G[z]]), tip: tip, ex: [{ say: 'מְחַסְּרִים אֶת הַתּוֹצָאָה עִם כְּפָפָה מֵהַתּוֹצָאָה בְּיָד חֲשׂוּפָה.', svg: T(rows, W, hi.concat([(z + 1) + ',1'])) }, { say: 'הַהֶבְדֵּל הוּא ' + d + '.', big: A[z] + ' − ' + G[z] + ' = ' + d, ltr: true }] });
    return Q(r, K, { text: on + 'מָה הַמַּסְקָנָה מֵהַטַּבְלָה?', svg: T(rows, W), answer: 'הַכְּפָפָה מַפְרִיעָה לַמִּשּׁוּשׁ', options: ['הַכְּפָפָה מַפְרִיעָה לַמִּשּׁוּשׁ', 'הַכְּפָפָה עוֹזֶרֶת לַמִּשּׁוּשׁ', 'הַכְּפָפָה לֹא מַשְׁפִּיעָה'], tip: tip, ex: [{ say: 'עִם כְּפָפָה הַתּוֹצָאוֹת נְמוּכוֹת יוֹתֵר, כִּי הָעוֹר מְכֻסֶּה.', svg: T(rows, W, ['1,2', '2,2', '3,2']) }] });
  }
  var skinQ = sorting('אֵיזֶה תַּפְקִיד שֶׁל הָעוֹר זֶה?', [['מַזִּיעִים בְּיוֹם חַם', '☀️', 1], ['מַזִּיעִים אַחֲרֵי רִיצָה', '🏃', 1], ['מַרְגִּישִׁים שֶׁהַכּוֹס חַמָּה', '☕', 2], ['מַרְגִּישִׁים דְּקִירָה שֶׁל קוֹץ', '🌵', 2], ['מַרְגִּישִׁים רוּחַ קָרָה', '🌬️', 2], ['חַיְדַּקִּים לֹא חוֹדְרִים לַגּוּף', '🦠', 0], ['לִכְלוּךְ נִשְׁאָר בַּחוּץ', '🧼', 0]],
    ['הֲגָנָה', 'קֵרוּר הַגּוּף', 'קְלִיטַת מֵידָע'], ['הָעוֹר מְכַסֶּה אֶת הַגּוּף וּמֵגֵן עָלָיו.', 'כְּשֶׁהַזֵּעָה מִתְאַדָּה, הִיא מְקָרֶרֶת אֶת הַגּוּף.', 'קוֹלְטָנִים בָּעוֹר קוֹלְטִים מַגָּע, חֹם וָקֹר.']);
  var JT = ['כַּדּוּרִי', 'צִירִי', 'תֶּפֶר'], JW = ['הַמִּפְרָק נָע לְכָל הַכִּוּוּנִים, כְּמוֹ כַּדּוּר בְּתוֹךְ שֶׁקַע.', 'הַמִּפְרָק מִתְכּוֹפֵף וּמִתְיַשֵּׁר, כְּמוֹ צִיר שֶׁל דֶּלֶת.', 'הָעֲצָמוֹת מְחֻבָּרוֹת חָזָק וְכִמְעַט לֹא זָזוֹת.'];
  var jointSort = sorting('אֵיזֶה סוּג מִפְרָק?', [['הַכָּתֵף', null, 0], ['בֵּין הַיָּרֵךְ לָאַגָּן', null, 0], ['הַמַּרְפֵּק', '💪', 1], ['הַבֶּרֶךְ', '🦵', 1], ['בֵּין עַצְמוֹת הַגֻּלְגֹּלֶת', '💀', 2]], JT, JW);
  function jointTable(r, K, tip) {
    var P = K.shuffle(r, [0, 1, 2]), F = [[YES, YES], [NO, YES], [NO, NO]], z = K.ri(r, 0, 2), k = P[z], W = [70, 114, 114], rows = [['הַמִּפְרָק', 'לְכָל הַכִּוּוּנִים', 'כִּפּוּף וְיִשּׁוּר']].concat(P.map(function (p, i) { return [LET[i], F[p][0], F[p][1]]; })), B = [['לַכָּתֵף', 'לַיָּרֵךְ'], ['לַבֶּרֶךְ', 'לַמַּרְפֵּק'], ['לַגֻּלְגֹּלֶת']][k];
    return Q(r, K, { text: 'הַטַּבְלָה: אֵיךְ כָּל מִפְרָק נָע. אֵיזֶה מַתְאִים ' + K.pick(r, B) + '?', svg: T(rows, W), answer: LET[z], options: ['א', 'ב', 'ג'], keep: true, tip: tip, ex: [{ say: JW[k], svg: T(rows, W, [(z + 1) + ',1', (z + 1) + ',2']) }] });
  }
  var boneQ = sorting('עַל מָה הֵן מְגִנּוֹת?', [['עַצְמוֹת הַגֻּלְגֹּלֶת', '💀', 0], ['הַצְּלָעוֹת', null, 1], ['חֻלְיוֹת הַגַּב', '🦴', 2]], ['הַמֹּחַ', 'הַלֵּב וְהָרֵאוֹת', 'חוּט הַשִּׁדְרָה'], ['עַצְמוֹת הַגֻּלְגֹּלֶת קָשׁוֹת, וְהֵן עוֹטְפוֹת אֶת הַמֹּחַ.', 'הַצְּלָעוֹת בּוֹנוֹת כְּלוּב סְבִיב הַלֵּב וְהָרֵאוֹת.', 'חוּט הַשִּׁדְרָה עוֹבֵר בְּתוֹךְ הַחֻלְיוֹת.']);
  var boneKind = sorting('אֵיזֶה סוּג?', [['עֶצֶם הַיָּרֵךְ', '🦴', 0], ['עֶצֶם הַזְּרוֹעַ', '🦴', 0], ['עַצְמוֹת הַגֻּלְגֹּלֶת', '💀', 1], ['עֶצֶם הַשִּׁכְמָה', null, 1], ['עַצְמוֹת שֹׁרֶשׁ כַּף הַיָּד', '✋', 2]], ['עֶצֶם אֲרֻכָּה', 'עֶצֶם שְׁטוּחָה', 'עֶצֶם קְטַנָּה'], ['עֶצֶם אֲרֻכָּה מַתְאִימָה לִתְנוּעָה גְּדוֹלָה.', 'עֶצֶם שְׁטוּחָה וּרְחָבָה מַתְאִימָה לַהֲגָנָה.', 'הַרְבֵּה עֲצָמוֹת קְטַנּוֹת מְאַפְשְׁרוֹת תְּנוּעוֹת עֲדִינוֹת.']);
  function pulse(r, K, tip) {
    var a = K.ri(r, 7, 9) * 10, b = a + K.ri(r, 4, 7) * 10, c = a + 10, A = K.pick(r, ['רִיצָה', 'קְפִיצוֹת', 'רִקּוּד', 'שְׂחִיָּה']), t = K.ri(r, 0, 2), W = [150, 130], rows = [['הַזְּמַן', 'פְּעִימוֹת בְּדַקָּה'], ['לִפְנֵי ' + A, a], ['אַחֲרֵי ' + A, b], ['אַחֲרֵי מְנוּחָה', c]];
    if (t === 0) return Q(r, K, { text: 'בְּכַמָּה פְּעִימוֹת עָלָה הַדֹּפֶק אַחֲרֵי ' + A + '?', svg: T(rows, W), answer: b - a, options: nums(b - a, [b, a, b - c]), tip: tip, ex: [{ say: 'מְחַסְּרִים אֶת הַדֹּפֶק שֶׁלְּפָנֵי מֵהַדֹּפֶק שֶׁאַחֲרֵי.', svg: T(rows, W, ['1,1', '2,1']) }, { say: 'הַדֹּפֶק עָלָה בְּ־' + (b - a) + '.', big: b + ' − ' + a + ' = ' + (b - a), ltr: true }] });
    if (t === 1) return Q(r, K, { text: 'בְּכַמָּה פְּעִימוֹת יָרַד הַדֹּפֶק בַּמְּנוּחָה?', svg: T(rows, W), answer: b - c, options: nums(b - c, [b - a, c, b]), tip: tip, ex: [{ say: 'מַשְׁוִים בֵּין "אַחֲרֵי ' + A + '" לְבֵין "אַחֲרֵי מְנוּחָה".', svg: T(rows, W, ['2,1', '3,1']) }, { say: 'הַדֹּפֶק יָרַד בְּ־' + (b - c) + '.', big: b + ' − ' + c + ' = ' + (b - c), ltr: true }] });
    return Q(r, K, { text: 'מָתַי הַלֵּב פָּעַם הֲכִי מַהֵר?', svg: T(rows, W), answer: rows[2][0], options: [rows[1][0], rows[2][0], rows[3][0]], keep: true, tip: tip, ex: [{ say: 'הַמִּסְפָּר הַגָּדוֹל הוּא ' + b + '. בְּמַאֲמָץ הַלֵּב פּוֹעֵם מַהֵר יוֹתֵר.', svg: T(rows, W, ['2,1']) }] });
  }
  // the arm: bones in white, the muscle in front (א) and the one behind (ב); mark: the one that contracts, in red
  function arm(bent, mark) {
    var d = bent ? 'M150,30 L150,108 L226,66' : 'M150,24 L150,92 L172,140', y = bent ? 66 : 56;
    return S(300, 164, path(d, 'none', INK, 44) + path(d, 'none', '#f2c9a5', 39) + path(d, 'none', '#fff', 8) +
      '<ellipse cx="163" cy="' + y + '" rx="' + (bent ? 11 : 6) + '" ry="' + (bent ? 20 : 27) + '" fill="' + (mark === 0 ? RED : '#e98a9b') + '" stroke="' + INK + '" stroke-width="2"/><ellipse cx="138" cy="' + y + '" rx="' + (bent ? 5 : 10) + '" ry="' + (bent ? 28 : 20) + '" fill="' + (mark === 1 ? RED : '#e98a9b') + '" stroke="' + INK + '" stroke-width="2"/>' +
      txt(206, 32, 'א', 22) + line(197, 36, 170, 52, INK, 2) + txt(94, 32, 'ב', 22) + line(103, 36, 132, 52, INK, 2));
  }
  function armQ(r, K, tip) {
    var bent = r() < 0.5, con = r() < 0.5, a = bent === con ? 0 : 1;
    return Q(r, K, { text: (bent ? 'מְכוֹפְפִים' : 'מְיַשְּׁרִים') + ' אֶת הַמַּרְפֵּק. אֵיזֶה שְׁרִיר ' + (con ? 'מִתְכַּוֵּץ' : 'נִרְפֶּה') + '?', svg: arm(bent), answer: LET[a], options: ['א', 'ב', 'שְׁנֵיהֶם'], keep: true, tip: tip, ex: [{ say: bent ? 'בְּכִפּוּף, הַשְּׁרִיר הַקִּדְמִי (א) מִתְכַּוֵּץ וּמוֹשֵׁךְ. הָאֲחוֹרִי (ב) נִרְפֶּה.' : 'בְּיִשּׁוּר, הַשְּׁרִיר הָאֲחוֹרִי (ב) מִתְכַּוֵּץ וּמוֹשֵׁךְ. הַקִּדְמִי (א) נִרְפֶּה.', svg: arm(bent, bent ? 0 : 1) }] });
  }
  var healthy = sorting('טוֹב לַגּוּף אוֹ לֹא?', [['לִשְׁתּוֹת מַיִם', '💧', 0], ['לָרוּץ בַּחוּץ', '🏃', 0], ['לִישֹׁן מַסְפִּיק', '😴', 0], ['לִרְכֹּב עִם קַסְדָּה', '🚴', 0], ['תִּיק עַל שְׁתֵּי הַכְּתֵפַיִם', '🎒', 0], ['לָשֶׁבֶת כָּל הַיּוֹם מוּל מָסָךְ', '📺', 1], ['תִּיק כָּבֵד עַל כָּתֵף אַחַת', '🎒', 1], ['לָשֶׁבֶת עִם גַּב כָּפוּף', '🪑', 1]], ['טוֹב לַגּוּף', 'לֹא טוֹב לַגּוּף'], ['זֶה שׁוֹמֵר עַל גּוּף בָּרִיא וְחָזָק.', 'זֶה מַעֲמִיס עַל הַגַּב אוֹ מַחֲלִישׁ אֶת הַשְּׁרִירִים.']);

  // ---------- the banks ----------
  var B = {};
  B.anim1 = [
    ['מִי מֵהֶם הוּא יְצוּר חַי?', 'שַׁבְּלוּל', ['עָנָן', 'נָהָר', 'מְכוֹנִית'], 'לַשַּׁבְּלוּל יֵשׁ כָּל מְאַפְיְנֵי הַחַיִּים. הָאֲחֵרִים רַק נָעִים.'],
    ['עָנָן נָע בַּשָּׁמַיִם, וְלָכֵן הוּא יְצוּר חַי.', false, 'תְּנוּעָה לְבַדָּהּ לֹא מַסְפִּיקָה. עָנָן לֹא נוֹשֵׁם, לֹא נִזּוֹן וְלֹא מִתְרַבֶּה.'],
    ['כָּל הַיְּצוּרִים הַחַיִּים נוֹשְׁמִים.', true, 'נְשִׁימָה הִיא אֶחָד מִמְּאַפְיְנֵי הַחַיִּים.'],
    ['אֵיזֶה מְאַפְיֵן חַיִּים רוֹאִים כְּשֶׁחֲתוּלָה מַמְלִיטָה גּוּרִים?', 'רְבִיָּה', ['הֲזָנָה', 'הַפְרָשָׁה', 'נְשִׁימָה'], 'בָּרְבִיָּה נוֹצָרִים צֶאֱצָאִים.'],
    ['אֵיזֶה מְאַפְיֵן חַיִּים רוֹאִים כְּשֶׁגּוּר הוֹפֵךְ לְכֶלֶב בּוֹגֵר?', 'גְּדִילָה', ['רְבִיָּה', 'הַפְרָשָׁה', 'תִּקְשֹׁרֶת'], 'הַגּוּר גָּדֵל וּמִשְׁתַּנֶּה עִם הַזְּמַן.'],
    ['אֵיזֶה מְאַפְיֵן חַיִּים רוֹאִים כְּשֶׁפָּרָה אוֹכֶלֶת עֵשֶׂב?', 'הֲזָנָה', ['רְבִיָּה', 'נְשִׁימָה', 'הַפְרָשָׁה'], 'הֲזָנָה הִיא קַבָּלַת מָזוֹן.'],
    ['אֵיזֶה מְאַפְיֵן חַיִּים רוֹאִים כְּשֶׁכֶּלֶב נוֹבֵחַ עַל זָר?', 'תִּקְשֹׁרֶת', ['רְבִיָּה', 'הֲזָנָה', 'גְּדִילָה'], 'הַכֶּלֶב קוֹלֵט מֵידָע מֵהַסְּבִיבָה וּמֵגִיב אֵלָיו.'],
    ['מָה מֵהַדְּבָרִים הָאֵלֶּה הוּא צֹרֶךְ קִיּוּם שֶׁל בַּעֲלֵי חַיִּים?', 'מַיִם', ['צַעֲצוּעַ', 'כְּלוּב', 'קוֹלָר'], 'בְּלִי מַיִם בַּעַל חַיִּים לֹא יָכוֹל לִחְיוֹת.'],
    ['מָה מֵהַדְּבָרִים הָאֵלֶּה אֵינוֹ צֹרֶךְ קִיּוּם שֶׁל חָתוּל?', 'צַעֲצוּעַ', ['אֲוִיר', 'מָזוֹן', 'מַיִם'], 'צַעֲצוּעַ גּוֹרֵם הֲנָאָה, אֲבָל אֶפְשָׁר לִחְיוֹת בִּלְעָדָיו.'],
    ['לְמָה זְקוּקִים כָּל בַּעֲלֵי הַחַיִּים כְּדֵי לִחְיוֹת?', 'מָזוֹן, מַיִם וַאֲוִיר', ['פַּרְוָה וּזְנַב', 'כְּנָפַיִם וּמַקּוֹר', 'בַּיִת וּמִטָּה'], 'אֵלֶּה צָרְכֵי קִיּוּם שֶׁל כָּל בַּעֲלֵי הַחַיִּים.'],
    ['לְדָגִים אֵין צֹרֶךְ בְּחַמְצָן, כִּי הֵם חַיִּים בַּמַּיִם.', false, 'דָּגִים קוֹלְטִים בַּזִּימִים חַמְצָן שֶׁמּוּמָס בַּמַּיִם.'],
    ['גַּם נְמָלָה צְרִיכָה מָזוֹן, מַיִם וַאֲוִיר.', true, 'צָרְכֵי הַקִּיּוּם מְשֻׁתָּפִים לִקְטַנִּים וְלִגְדוֹלִים.'],
    ['רוֹבּוֹט צַעֲצוּעַ הוֹלֵךְ וּמַשְׁמִיעַ קוֹלוֹת. הַאִם הוּא יְצוּר חַי?', 'לֹא, כִּי הוּא לֹא נוֹשֵׁם', ['כֵּן, כִּי הוּא הוֹלֵךְ', 'כֵּן, כִּי הוּא מַשְׁמִיעַ קוֹלוֹת'], 'יְצוּר חַי צָרִיךְ אֶת כְּלָל מְאַפְיְנֵי הַחַיִּים.'],
    ['כִּסֵּא עֵץ הוּא יְצוּר חַי, כִּי הָעֵץ בָּא מִצֶּמַח.', false, 'הָעֵץ בַּיַּעַר הָיָה חַי. הַכִּסֵּא לֹא נוֹשֵׁם וְלֹא גָּדֵל.'],
    ['עֵץ לִימוֹן הוּא יְצוּר חַי.', true, 'גַּם צְמָחִים נוֹשְׁמִים, גְּדֵלִים וּמִתְרַבִּים.'],
    ['בַּעַל חַיִּים מוֹצִיא מֵהַגּוּף חֳמָרִים שֶׁאֵין בָּהֶם צֹרֶךְ. אֵיךְ קוֹרְאִים לָזֶה?', 'הַפְרָשָׁה', ['הֲזָנָה', 'רְבִיָּה', 'תְּנוּעָה'], 'בַּהַפְרָשָׁה הַגּוּף נִפְטָר מֵחָמְרֵי פְּסֹלֶת.'],
    ['לְשֵׁם מָה לְטָאָה נִכְנֶסֶת לְצֵל בְּיוֹם חַם מְאוֹד?', 'כְּדֵי לֹא לְהִתְחַמֵּם מִדַּי', ['כְּדֵי לְהַשִּׂיג חַמְצָן', 'כְּדֵי לִגְדֹּל מַהֵר יוֹתֵר'], 'טֶמְפֶּרָטוּרָה מַתְאִימָה הִיא צֹרֶךְ קִיּוּם.'],
    ['צִפּוֹר בּוֹנָה קֵן בִּמְקוֹם מִסְתּוֹר. אֵיזֶה צֹרֶךְ קִיּוּם זֶה בְּעִקָּר?', 'הֲגָנָה', ['מַיִם', 'אֲוִיר'], 'הַמִּסְתּוֹר מֵגֵן עַל הַבֵּיצִים וְעַל הַגּוֹזָלִים.'],
    ['לְפִי הַטַּבְלָה, אֵיזוֹ תְּכוּנָה לֹא עוֹזֶרֶת לְהַבְחִין בֵּין יְצוּר חַי לִדְבַר שֶׁאֵינוֹ חַי?', 'נָע', ['נוֹשֵׁם', 'גָּדֵל וּמִתְפַּתֵּחַ', 'מִתְרַבֶּה'], 'בַּשּׁוּרָה "נָע" כָּתוּב "כֵּן" אֵצֶל כֻּלָּם, לָכֵן הִיא לֹא מַבְחִינָה.', 1],
    ['מָה הַמַּסְקָנָה מֵהַטַּבְלָה?', 'רַק הַכֶּלֶב הוּא יְצוּר חַי', ['כָּל מָה שֶׁנָּע הוּא חַי', 'הֶעָנָן חַי וְהַמְּכוֹנִית לֹא'], 'רַק לַכֶּלֶב יֵשׁ "כֵּן" בְּכָל הַשּׁוּרוֹת.', 1],
    ['אֵיזֶה מִשְׁפָּט מַתְאִים לְרִשּׁוּם שֶׁל תַּצְפִּית?', 'הַנְּמָלָה נָשְׂאָה גַּרְעִין אֶל הַקֵּן', ['הַנְּמָלָה חָרוּצָה וַחֲמוּדָה', 'הַנְּמָלָה שְׂמֵחָה הַיּוֹם'], 'בְּתַצְפִּית רוֹשְׁמִים מָה שֶׁרוֹאִים, לֹא דֵּעָה.'],
    ['אֵיזוֹ שְׁאֵלָה אֶפְשָׁר לִבְדֹּק בְּתַצְפִּית?', 'מָתַי הַחֲתוּלִים פְּעִילִים?', ['אֵיזֶה חָתוּל הֲכִי יָפֶה?', 'אֵיזֶה חָתוּל הֲכִי נֶחְמָד?'], 'שְׁאֵלָה מַדָּעִית בּוֹדְקִים בְּעֶזְרַת נְתוּנִים, וְלֹא לְפִי טַעַם אִישִׁי.'],
    ['יַלְדָּה רָאֲתָה חִלָּזוֹן אֶחָד אוֹכֵל חַסָּה וְאָמְרָה: "כֻּלָּם אוֹכְלִים רַק חַסָּה". מָה הַבְּעָיָה?', 'תַּצְפִּית אַחַת לֹא מַסְפִּיקָה', ['אָסוּר לְהִסְתַּכֵּל עַל חִלָּזוֹן', 'חַסָּה אֵינָהּ מָזוֹן'], 'צָרִיךְ לַחֲזֹר עַל הַתַּצְפִּית עִם הַרְבֵּה חֶלְזוֹנוֹת וּסוּגֵי מָזוֹן.'],
    ['נֵר בּוֹעֵר "אוֹכֵל" שַׁעֲוָה וְצָרִיךְ חַמְצָן, וְלָכֵן הוּא חַי.', false, 'הַנֵּר בּוֹעֵר, אֲבָל אֵין לוֹ אֶת כָּל מְאַפְיְנֵי הַחַיִּים.'],
    ['גַּם דָּג וְגַם עֵץ הֵם יְצוּרִים חַיִּים.', true, 'לִשְׁנֵיהֶם יֵשׁ מְאַפְיְנֵי חַיִּים, גַּם אִם הֵם שׁוֹנִים מְאוֹד.'],
    ['מַהוּ אֶחָד מִמְּאַפְיְנֵי הַחַיִּים?', 'רְבִיָּה', ['צֶבַע', 'מְחִיר', 'רַעַשׁ'], 'כָּל מִין שֶׁל יְצוּרִים חַיִּים מַעֲמִיד צֶאֱצָאִים.']];
  B.anim2 = [
    ['מָה יֵשׁ לְכָל בַּעֲלֵי הַחֻלְיוֹת?', 'עַמּוּד שִׁדְרָה', ['כְּנָפַיִם', 'פַּרְוָה', 'אַרְבַּע רַגְלַיִם'], 'עַמּוּד הַשִּׁדְרָה בָּנוּי מֵחֻלְיוֹת. לָכֵן קוֹרְאִים לָהֶם בַּעֲלֵי חֻלְיוֹת.'],
    ['מִי מֵהֶם הוּא חֲסַר חֻלְיוֹת?', 'תְּמָנוּן', ['נָחָשׁ', 'דָּג', 'צִפּוֹר'], 'לַתְּמָנוּן גּוּף רַךְ בְּלִי עֲצָמוֹת.'],
    ['מִי מֵהֶם הוּא בַּעַל חֻלְיוֹת?', 'נָחָשׁ', ['תּוֹלַעַת', 'שַׁבְּלוּל', 'פַּרְפַּר'], 'לַנָּחָשׁ עַמּוּד שִׁדְרָה אָרֹךְ עִם הַרְבֵּה מְאוֹד חֻלְיוֹת.'],
    ['נָחָשׁ הוּא חֲסַר חֻלְיוֹת, כִּי הוּא מִתְפַּתֵּל בְּקַלּוּת.', false, 'הוּא מִתְפַּתֵּל כִּי יֵשׁ לוֹ הַרְבֵּה חֻלְיוֹת קְטַנּוֹת.'],
    ['כַּמָּה רַגְלַיִם יֵשׁ לְחֶרֶק בּוֹגֵר?', '6', ['4', '8', '10'], 'לְחֶרֶק שְׁלוֹשָׁה זוּגוֹת רַגְלַיִם: 6 בְּסַךְ הַכֹּל.'],
    ['מֵאֵילוּ חֲלָקִים בָּנוּי גּוּף שֶׁל חֶרֶק?', 'רֹאשׁ, חָזֶה וּבֶטֶן', ['רֹאשׁ וְזָנָב', 'רֹאשׁ, צַוָּאר וּכְנָפַיִם', 'גּוּף אֶחָד בְּלִי חֲלָקִים'], 'שְׁלֹשֶׁת הַחֲלָקִים הֵם סִימָן הֶכֵּר שֶׁל חֲרָקִים.'],
    ['עַכָּבִישׁ הוּא חֶרֶק.', false, 'לָעַכָּבִישׁ 8 רַגְלַיִם, וּלְחֶרֶק 6.'],
    ['מִי מֵהֶם הוּא חֶרֶק?', 'דְּבוֹרָה', ['עַכָּבִישׁ', 'שַׁבְּלוּל', 'תּוֹלַעַת אֲדָמָה'], 'לַדְּבוֹרָה 6 רַגְלַיִם וּשְׁלֹשָׁה חֶלְקֵי גּוּף.'],
    ['מִי מֵהֶם הוּא רַכִּיכָה?', 'שַׁבְּלוּל', ['נְמָלָה', 'צְפַרְדֵּעַ', 'לְטָאָה'], 'לָרַכִּיכוֹת גּוּף רַךְ, וּלְרַבּוֹת מֵהֶן יֵשׁ קוֹנְכִיָּה.'],
    ['מָה מְאַפְיֵן רַכִּיכוֹת?', 'גּוּף רַךְ', ['שֵׁשׁ רַגְלַיִם', 'נוֹצוֹת', 'עַמּוּד שִׁדְרָה'], 'גּוּף הָרַכִּיכָה רַךְ, וּמִכָּאן הַשֵּׁם.'],
    ['הַקּוֹנְכִיָּה שֶׁל הַשַּׁבְּלוּל הִיא עַמּוּד הַשִּׁדְרָה שֶׁלּוֹ.', false, 'הַקּוֹנְכִיָּה מְגִנָּה מִבַּחוּץ. אֵין בָּהּ חֻלְיוֹת.'],
    ['פַּרְפַּר הוּא חֶרֶק.', true, 'לַפַּרְפַּר 6 רַגְלַיִם, רֹאשׁ, חָזֶה וּבֶטֶן.'],
    ['צִדְפָּה הִיא חַסְרַת חֻלְיוֹת.', true, 'הַצִּדְפָּה הִיא רַכִּיכָה עִם גּוּף רַךְ בֵּין שְׁתֵּי קְשָׂווֹת.'],
    ['צָב הוּא חֲסַר חֻלְיוֹת, כִּי יֵשׁ לוֹ שִׁרְיוֹן.', false, 'לַצָּב יֵשׁ גַּם שִׁרְיוֹן וְגַם עַמּוּד שִׁדְרָה.'],
    ['אֵיזוֹ קְבוּצָה כֻּלָּהּ בַּעֲלֵי חֻלְיוֹת?', 'דָּג, יוֹנָה, כֶּלֶב', ['דָּג, יוֹנָה, דְּבוֹרָה', 'שַׁבְּלוּל, כֶּלֶב, נָחָשׁ'], 'בּוֹדְקִים כָּל אֶחָד: הַאִם יֵשׁ עַמּוּד שִׁדְרָה?'],
    ['אֵיזוֹ קְבוּצָה כֻּלָּהּ חֲרָקִים?', 'נְמָלָה, חִפּוּשִׁית, זְבוּב', ['נְמָלָה, עַכָּבִישׁ, זְבוּב', 'פַּרְפַּר, שַׁבְּלוּל, חִפּוּשִׁית'], 'לְכָל אֶחָד מֵהֶם 6 רַגְלַיִם.'],
    ['מִי יוֹצֵא דֹּפֶן: דְּבוֹרָה, זְבוּב, עַכָּבִישׁ, נְמָלָה?', 'עַכָּבִישׁ', ['דְּבוֹרָה', 'זְבוּב', 'נְמָלָה'], 'לָעַכָּבִישׁ 8 רַגְלַיִם, וְהוּא אֵינוֹ חֶרֶק.'],
    ['רֹב מִינֵי בַּעֲלֵי הַחַיִּים בָּעוֹלָם הֵם חַסְרֵי חֻלְיוֹת.', true, 'רַק חֵלֶק קָטָן מֵהַמִּינִים הֵם בַּעֲלֵי חֻלְיוֹת. הַחֲרָקִים הֵם קְבוּצָה עֲנָקִית.'],
    ['אָדָם שַׁיָּךְ לְבַעֲלֵי הַחֻלְיוֹת.', true, 'גַּם לָנוּ יֵשׁ עַמּוּד שִׁדְרָה בַּגַּב.'],
    ['מִי מֵהֶם יָכוֹל לִהְיוֹת חֶרֶק?', 'א', ['ב', 'ג', 'ד'], 'חֶרֶק הוּא חֲסַר חֻלְיוֹת וְיֵשׁ לוֹ 6 רַגְלַיִם.', 1],
    ['מִי מֵהֶם הוּא בַּעַל חֻלְיוֹת?', 'ב', ['א', 'ג', 'ד'], 'רַק אֵצֶל ב\' כָּתוּב שֶׁיֵּשׁ עַמּוּד שִׁדְרָה.', 1],
    ['הַאִם בַּעַל חַיִּים ד\' הוּא בְּוַדַּאי נָחָשׁ, כִּי אֵין לוֹ רַגְלַיִם?', 'לֹא, כִּי אֵין לוֹ עַמּוּד שִׁדְרָה', ['כֵּן, כִּי לְנָחָשׁ אֵין רַגְלַיִם'], 'לְנָחָשׁ יֵשׁ עַמּוּד שִׁדְרָה. ד\' יָכוֹל לִהְיוֹת תּוֹלַעַת.', 1],
    ['לְפִי מָה כְּדַאי לְמַיֵּן בַּעֲלֵי חַיִּים לִקְבוּצוֹת מַדָּעִיּוֹת?', 'לְפִי מִבְנֵה הַגּוּף', ['לְפִי מִי יָפֶה יוֹתֵר', 'לְפִי הַשֵּׁם שֶׁלָּהֶם', 'לְפִי הַצֶּבַע בִּלְבַד'], 'מִבְנֵה הַגּוּף הוּא תְּכוּנָה שֶׁכָּל אֶחָד יָכוֹל לִבְדֹּק.'],
    ['לְחַיָּה קְטַנָּה יֵשׁ 6 רַגְלַיִם וְאֵין לָהּ כְּנָפַיִם. הַאִם נָכוֹן לוֹמַר שֶׁהִיא אֵינָהּ חֶרֶק?', 'לֹא, יֵשׁ חֲרָקִים בְּלִי כְּנָפַיִם', ['כֵּן, לְכָל חֶרֶק יֵשׁ כְּנָפַיִם'], 'גַּם לִנְמָלָה פּוֹעֶלֶת אֵין כְּנָפַיִם, וְהִיא חֶרֶק.'],
    ['מֶדוּזָה הִיא דָּג, כִּי הִיא חַיָּה בַּיָּם.', false, 'לַמֶּדוּזָה אֵין עַמּוּד שִׁדְרָה. הִיא חַסְרַת חֻלְיוֹת.']];
  B.anim3 = [
    ['לְאֵיזוֹ מַחְלָקָה שַׁיָּךְ הָעֲטַלֵּף?', 'יוֹנְקִים', ['עוֹפוֹת', 'חֲרָקִים', 'זוֹחֲלִים'], 'לָעֲטַלֵּף פַּרְוָה, וְהַגּוּרִים שֶׁלּוֹ יוֹנְקִים חָלָב.'],
    ['לְאֵיזוֹ מַחְלָקָה שַׁיָּךְ הַדּוֹלְפִין?', 'יוֹנְקִים', ['דָּגִים', 'דּוּ־חַיִּים', 'זוֹחֲלִים'], 'הַדּוֹלְפִין נוֹשֵׁם אֲוִיר בְּרֵאוֹת וּמֵינִיק אֶת הַגּוּרִים.'],
    ['לְאֵיזוֹ מַחְלָקָה שַׁיָּךְ הַפִּינְגְּוִין?', 'עוֹפוֹת', ['יוֹנְקִים', 'דָּגִים', 'דּוּ־חַיִּים'], 'לַפִּינְגְּוִין נוֹצוֹת וּמַקּוֹר, וְהוּא מֵטִיל בֵּיצִים. הוּא שׂוֹחֶה וְלֹא עָף.'],
    ['לְאֵיזוֹ מַחְלָקָה שַׁיֶּכֶת הַצְּפַרְדֵּעַ?', 'דּוּ־חַיִּים', ['זוֹחֲלִים', 'דָּגִים', 'יוֹנְקִים'], 'הָרֹאשָׁנִים חַיִּים בַּמַּיִם, וְהַבּוֹגֶרֶת יְכוֹלָה לִחְיוֹת גַּם בַּיַּבָּשָׁה.'],
    ['לְאֵיזוֹ מַחְלָקָה שַׁיָּךְ הַצָּב?', 'זוֹחֲלִים', ['דּוּ־חַיִּים', 'יוֹנְקִים', 'דָּגִים'], 'לַצָּב עוֹר עִם קַשְׂקַשִּׂים, וְהוּא נוֹשֵׁם בְּרֵאוֹת.'],
    ['לְאֵיזוֹ מַחְלָקָה שַׁיָּךְ הַלִּוְיָתָן?', 'יוֹנְקִים', ['דָּגִים', 'זוֹחֲלִים', 'דּוּ־חַיִּים'], 'הַלִּוְיָתָן חַי בַּיָּם, אֲבָל נוֹשֵׁם בְּרֵאוֹת וּמֵינִיק.'],
    ['לְאֵיזוֹ מַחְלָקָה שַׁיָּךְ הַכָּרִישׁ?', 'דָּגִים', ['יוֹנְקִים', 'זוֹחֲלִים', 'דּוּ־חַיִּים'], 'הַכָּרִישׁ נוֹשֵׁם בְּזִימִים כָּל חַיָּיו.'],
    ['לְאֵיזוֹ מַחְלָקָה שַׁיֶּכֶת הַלְּטָאָה?', 'זוֹחֲלִים', ['דּוּ־חַיִּים', 'חֲרָקִים', 'יוֹנְקִים'], 'גּוּפָהּ מְכֻסֶּה קַשְׂקַשִּׂים יְבֵשִׁים.'],
    ['לְאֵיזוֹ מַחְלָקָה שַׁיָּךְ הַיָּעֵן?', 'עוֹפוֹת', ['יוֹנְקִים', 'זוֹחֲלִים', 'דּוּ־חַיִּים'], 'לַיָּעֵן נוֹצוֹת וּמַקּוֹר, גַּם אִם הוּא לֹא עָף.'],
    ['לְאֵיזוֹ מַחְלָקָה שַׁיֶּכֶת הַסָּלָמַנְדְּרָה?', 'דּוּ־חַיִּים', ['זוֹחֲלִים', 'דָּגִים', 'יוֹנְקִים'], 'הָעוֹר שֶׁלָּהּ לַח וּבְלִי קַשְׂקַשִּׂים.'],
    ['לְאֵיזוֹ מַחְלָקָה שַׁיָּךְ הַתַּנִּין?', 'זוֹחֲלִים', ['דָּגִים', 'דּוּ־חַיִּים', 'יוֹנְקִים'], 'הַתַּנִּין מְכֻסֶּה קַשְׂקַשִּׂים וְנוֹשֵׁם בְּרֵאוֹת.'],
    ['כָּל מִי שֶׁעָף הוּא עוֹף.', false, 'גַּם עֲטַלֵּף וְגַם דְּבוֹרָה עָפִים, וְהֵם אֵינָם עוֹפוֹת.'],
    ['כָּל מִי שֶׁחַי בַּמַּיִם הוּא דָּג.', false, 'דּוֹלְפִין, צַב יָם וּתְמָנוּן חַיִּים בַּמַּיִם, וְאֵינָם דָּגִים.'],
    ['לְכָל הָעוֹפוֹת יֵשׁ נוֹצוֹת.', true, 'נוֹצוֹת הֵן הַסִּימָן הַבָּטוּחַ לְעוֹף שֶׁחַי הַיּוֹם.'],
    ['מָה הַסִּימָן הַבָּטוּחַ בְּיוֹתֵר לְכָךְ שֶׁבַּעַל חַיִּים הוּא יוֹנֵק?', 'הַגּוּרִים יוֹנְקִים חָלָב', ['הוּא חַי בַּיַּבָּשָׁה', 'יֵשׁ לוֹ אַרְבַּע רַגְלַיִם', 'הוּא גָּדוֹל'], 'כָּל הַיּוֹנְקִים מֵינִיקִים אֶת הַצֶּאֱצָאִים.'],
    ['בְּמָה נוֹשְׁמִים דָּגִים?', 'זִימִים', ['רֵאוֹת', 'סְנַפִּירִים', 'קַשְׂקַשִּׂים'], 'הַזִּימִים קוֹלְטִים חַמְצָן שֶׁמּוּמָס בַּמַּיִם.'],
    ['בְּמָה נוֹשְׁמִים זוֹחֲלִים?', 'רֵאוֹת', ['זִימִים', 'זָנָב', 'קַשְׂקַשִּׂים'], 'גַּם צַב יָם עוֹלֶה לִנְשֹׁם אֲוִיר.'],
    ['אֵיךְ נוֹשֵׁם רֹאשָׁן צָעִיר שֶׁל צְפַרְדֵּעַ?', 'בְּזִימִים', ['בְּרֵאוֹת', 'בְּנוֹצוֹת'], 'הָרֹאשָׁן חַי בַּמַּיִם. אַחַר כָּךְ מִתְפַּתְּחוֹת לוֹ רֵאוֹת.'],
    ['מָה סֵדֶר הַהִתְפַּתְּחוּת שֶׁל הַצְּפַרְדֵּעַ?', ['בֵּיצָה', 'רֹאשָׁן', 'צְפַרְדֵּעַ צְעִירָה', 'צְפַרְדֵּעַ בּוֹגֶרֶת'], 'מִן הַבֵּיצָה בּוֹקֵעַ רֹאשָׁן, וְהוּא מְשַׁנֶּה צוּרָה.'],
    ['מַהִי כְּסוּת הַגּוּף שֶׁל דֻּבִּים?', 'פַּרְוָה', ['נוֹצוֹת', 'קַשְׂקַשִּׂים', 'קוֹנְכִיָּה'], 'הַדֹּב הוּא יוֹנֵק, וְגוּפוֹ מְכֻסֶּה שְׂעָרוֹת.'],
    ['לְאֵיזוֹ מַחְלָקָה שַׁיָּךְ ג\'?', 'יוֹנְקִים', ['עוֹפוֹת', 'דָּגִים', 'זוֹחֲלִים'], 'פַּרְוָה וְחָלָב הֵם סִימָנִים שֶׁל יוֹנְקִים.', 1],
    ['לְאֵיזוֹ מַחְלָקָה שַׁיָּךְ ב\'?', 'דָּגִים', ['זוֹחֲלִים', 'יוֹנְקִים', 'עוֹפוֹת'], 'קַשְׂקַשִּׂים וְזִימִים יַחַד מַתְאִימִים לְדָגִים.', 1],
    ['לְבַעַל חַיִּים יֵשׁ קַשְׂקַשִּׂים. מָה עוֹד כְּדַאי לִבְדֹּק כְּדֵי לָדַעַת אִם הוּא דָּג אוֹ זוֹחֵל?', 'אֵיךְ הוּא נוֹשֵׁם', ['מָה הַצֶּבַע שֶׁלּוֹ', 'אִם הוּא יָפֶה'], 'דָּג נוֹשֵׁם בְּזִימִים, וְזוֹחֵל נוֹשֵׁם בְּרֵאוֹת.'],
    ['נֹעָה טוֹעֶנֶת שֶׁהַדּוֹלְפִין הוּא יוֹנֵק. אֵיזוֹ רְאָיָה תּוֹמֶכֶת בַּטַּעֲנָה?', 'הוּא מֵינִיק גּוּרִים', ['הוּא חַי בְּתוֹךְ הַיָּם', 'הוּא שׂוֹחֶה מַהֵר', 'הַצֶּבַע שֶׁלּוֹ אָפֹר'], 'רְאָיָה טוֹבָה קְשׁוּרָה לַמְּאַפְיְנִים שֶׁל הַקְּבוּצָה.'],
    ['נָחָשׁ הוּא הַזּוֹחֵל הַיָּחִיד, כִּי רַק הוּא זוֹחֵל עַל הַבֶּטֶן.', false, 'גַּם לְטָאָה, צָב וְתַנִּין הֵם זוֹחֲלִים.']];
  B.anim4 = [
    ['בְּמָה עוֹזֵר לַצּוּפִית מַקּוֹר דַּק וְאָרֹךְ?', 'לִשְׁתּוֹת צוּף', ['לִקְרֹעַ בָּשָׂר', 'לְפַצֵּחַ אֱגוֹזִים', 'לִשְׂחוֹת'], 'הַמִּבְנֶה הַדַּק מַתְאִים לְהַגָּעָה אֶל הַצּוּף שֶׁבְּעֹמֶק הַפֶּרַח.'],
    ['לְמָה מַתְאִימוֹת שִׁנַּיִם חַדּוֹת שֶׁל אַרְיֵה?', 'קְרִיעַת בָּשָׂר', ['לְעִיסַת עֵשֶׂב', 'מְצִיצַת צוּף', 'סִנּוּן מַיִם'], 'שִׁנַּיִם חַדּוֹת מַתְאִימוֹת לְטוֹרֵף.'],
    ['לְמָה מַתְאִימוֹת שִׁנַּיִם רְחָבוֹת וּשְׁטוּחוֹת שֶׁל פָּרָה?', 'טְחִינַת עֵשֶׂב', ['קְרִיעַת בָּשָׂר', 'תְּפִיסַת דָּגִים'], 'מִשְׁטָח רָחָב טוֹחֵן עָלִים וְעֵשֶׂב.'],
    ['לְמָה עוֹזְרִים הַקּוֹצִים שֶׁל הַדָּרְבָּן?', 'לַהֲגָנָה', ['לְהַשָּׂגַת מַיִם', 'לִנְשִׁימָה', 'לִתְעוּפָה'], 'הַקּוֹצִים הַחַדִּים מַרְתִּיעִים טוֹרְפִים.'],
    ['צְפַרְדְּעִים רְעִילוֹת בִּצְבָעִים עַזִּים: מָה הַצֶּבַע "אוֹמֵר" לַטּוֹרְפִים?', 'אֲנִי מְסֻכֶּנֶת', ['אֲנִי טְעִימָה', 'אֲנִי יְשֵׁנָה'], 'אֵלֶּה צִבְעֵי אַזְהָרָה, וְהֵם סוּג שֶׁל הֲגָנָה.'],
    ['לְמָה עוֹזֶרֶת פַּרְוָה עָבָה בִּסְבִיבָה קָרָה?', 'לִשְׁמֹר עַל חֹם', ['לִנְשֹׁם בַּמַּיִם', 'לִרְאוֹת בַּחֹשֶׁךְ'], 'הָאֲוִיר הַכָּלוּא בַּפַּרְוָה מְבוֹדֵד מִן הַקֹּר.'],
    ['לְמָה מַתְאִימִים קְרוּמֵי הַשְּׂחִיָּה בֵּין הָאֶצְבָּעוֹת שֶׁל הַבַּרְוָז?', 'לִשְׂחִיָּה', ['לְטִפּוּס', 'לַחֲפִירָה', 'לִתְעוּפָה'], 'הַקְּרוּמִים דּוֹחֲפִים הַרְבֵּה מַיִם, כְּמוֹ מָשׁוֹט.'],
    ['לְאֵיזוֹ סְבִיבָה מַתְאִים גּוּף חָלָק עִם סְנַפִּירִים?', 'מַיִם', ['מִדְבָּר', 'צַמְּרוֹת עֵצִים'], 'צוּרָה כָּזֹאת מַקֵּלָּה עַל הַשְּׂחִיָּה.'],
    ['צָב מַכְנִיס אֶת רֹאשׁוֹ לַשִּׁרְיוֹן כְּשֶׁמִּתְקָרְבִים אֵלָיו. מָה הַמַּטָּרָה?', 'הֲגָנָה', ['הַשָּׂגַת מָזוֹן', 'רְבִיָּה'], 'הַצָּב אִטִּי, וְהַשִּׁרְיוֹן הַקָּשֶׁה מֵגֵן עָלָיו.'],
    ['אִם חֲסִידָה תַּעֲבֹר לָגוּר בְּיַעַר, הַמַּקּוֹר הָאָרֹךְ שֶׁלָּהּ יִתְקַצֵּר כְּדֵי לְהַתְאִים.', false, 'מִבְנֵה הַגּוּף לֹא מִשְׁתַּנֶּה לְפִי הָרָצוֹן אוֹ הַצֹּרֶךְ שֶׁל הַחַיָּה.'],
    ['חֲפִירַת מְחִלָּה כְּדֵי לִבְרֹחַ מֵחֹם הַמִּדְבָּר הִיא הַתְאָמָה בְּ…', 'הִתְנַהֲגוּת', ['צֶבַע', 'מִבְנֵה הַשִּׁנַּיִם'], 'הַחַיָּה עוֹשָׂה פְּעֻלָּה. זוֹ הַתְאָמָה בְּהִתְנַהֲגוּת.'],
    ['כַּנְפֵי הַצִּפּוֹר הֵן הַתְאָמָה בְּ…', 'מִבְנֵה הַגּוּף', ['הִתְנַהֲגוּת', 'מֶזֶג אֲוִיר'], 'כְּנָפַיִם הֵן אֵיבָר, חֵלֶק מִמִּבְנֵה הַגּוּף.'],
    ['נְדִידַת צִפֳּרִים לְאֶרֶץ חַמָּה לִפְנֵי הַחֹרֶף הִיא הַתְאָמָה בְּהִתְנַהֲגוּת.', true, 'הַצִּפֳּרִים עוֹבְרוֹת לְמָקוֹם עִם מָזוֹן וְטֶמְפֶּרָטוּרָה מַתְאִימָה.'],
    ['לְמִי מַתְאִימוֹת רַגְלַיִם עִם טְפָרִים חַדִּים וּמַקּוֹר מְעֻקָּל וְחַד?', 'לְעוֹף דּוֹרֵס', ['לְבַרְוָז', 'לְצוּפִית'], 'הַטְּפָרִים תּוֹפְסִים אֶת הַטֶּרֶף וְהַמַּקּוֹר קוֹרֵעַ.'],
    ['חָגָב יָרֹק עַל עָלֶה יָרֹק: בְּמָה עוֹזֵר לוֹ הַצֶּבַע?', 'לְהַסְתִּיר אוֹתוֹ', ['לְחַמֵּם אוֹתוֹ', 'לְהַשִּׂיג חַמְצָן'], 'הַצֶּבַע דּוֹמֶה לַסְּבִיבָה, וְקָשֶׁה לִרְאוֹת אוֹתוֹ. זוֹ הַסְוָאָה.'],
    ['לַגְּמַלִּים יֵשׁ דַּבֶּשֶׁת מְלֵאָה בְּמַיִם.', false, 'בַּדַּבֶּשֶׁת יֵשׁ שֻׁמָּן, שֶׁהוּא מְקוֹר אֵנֶרְגְּיָה.'],
    ['לְמָה עוֹזְרוֹת עֵינַיִם גְּדוֹלוֹת לְיַנְשׁוּף?', 'לִרְאוֹת בַּלַּיְלָה', ['לִנְשֹׁם טוֹב יוֹתֵר', 'לִשְׁמֹר עַל חֹם'], 'הָעַיִן הַגְּדוֹלָה קוֹלֶטֶת יוֹתֵר אוֹר.'],
    ['דֻּבֵּי קֹטֶב חַיִּים בְּמָקוֹם קַר מְאוֹד. אֵיזוֹ תְּכוּנָה עוֹזֶרֶת לָהֶם?', 'פַּרְוָה עָבָה', ['עוֹר דַּק וְחָלָק', 'נוֹצוֹת אֲרֻכּוֹת'], 'הַפַּרְוָה וְהַשֻּׁמָּן מְבוֹדְדִים וְשׁוֹמְרִים עַל חֹם הַגּוּף.'],
    ['כָּל בַּעֲלֵי הַחַיִּים מַשִּׂיגִים מָזוֹן בְּאוֹתָהּ דֶּרֶךְ.', false, 'הַצֹּרֶךְ דּוֹמֶה, אֲבָל הַדְּרָכִים שׁוֹנוֹת.'],
    ['כַּמָּה חֲרָקִים חוּמִים נֶאֶכְלוּ?', '15', ['4', '20', '5'], 'קוֹרְאִים אֶת הַשּׁוּרָה "חוּם" בָּעַמּוּדָה "נֶאֶכְלוּ".', 1],
    ['מָה הַמַּסְקָנָה מֵהַנִּסּוּי?', 'עַל יָרֹק, הַיְּרֻקִּים שׂוֹרְדִים יוֹתֵר', ['הַחוּמִים תָּמִיד שׂוֹרְדִים יוֹתֵר', 'צֶבַע הַחֶרֶק לֹא מַשְׁפִּיעַ'], 'הַנִּסּוּי בָּדַק רַק עַל עָלִים יְרֻקִּים, וְשָׁם נֶאֶכְלוּ פָּחוֹת יְרֻקִּים.', 1],
    ['לָמָּה הִנִּיחוּ 20 חֲרָקִים מִכָּל צֶבַע?', 'כְּדֵי שֶׁהַהַשְׁוָאָה תִּהְיֶה הוֹגֶנֶת', ['כִּי 20 הוּא מִסְפָּר יָפֶה', 'כְּדֵי שֶׁהַצִּפֳּרִים יִשְׂבְּעוּ'], 'מְשַׁנִּים רַק דָּבָר אֶחָד, הַצֶּבַע. כָּל הַשְּׁאָר שָׁוֶה.', 1],
    ['מָה יִקְרֶה לְפִי הַהַשְׁעָרָה, אִם יָנִיחוּ אֶת הַחֲרָקִים עַל אֲדָמָה חוּמָה?', 'יֵאָכְלוּ יוֹתֵר חֲרָקִים יְרֻקִּים', ['יֵאָכְלוּ יוֹתֵר חֲרָקִים חוּמִים', 'לֹא יֵאָכֵל אַף חֶרֶק'], 'עַל אֲדָמָה חוּמָה הַחוּמִים הֵם הַמֻּסְוִים.', 1],
    ['לָחֲסִידָה יֵשׁ רַגְלַיִם אֲרֻכּוֹת. אֵיפֹה זֶה עוֹזֵר לָהּ?', 'בַּהֲלִיכָה בַּמַּיִם', ['בִּתְעוּפָה בַּחֹשֶׁךְ', 'בַּחֲפִירַת מְחִלּוֹת'], 'הָרַגְלַיִם הָאֲרֻכּוֹת מַשְׁאִירוֹת אֶת הַגּוּף מֵעַל הַמַּיִם.'],
    ['לְמָה עוֹזְרִים הַסְּנַפִּירִים לַדָּג?', 'לִתְנוּעָה בַּמַּיִם', ['לִנְשִׁימָה', 'לִלְעִיסַת מָזוֹן'], 'הַסְּנַפִּירִים דּוֹחֲפִים וּמְכַוְּנִים. הַנְּשִׁימָה הִיא בַּזִּימִים.'],
    ['כָּל חַיָּה מַתְאִימָה לְכָל סְבִיבָה.', false, 'דָּג לֹא יִשְׂרֹד בַּמִּדְבָּר, וְגָמָל לֹא יִחְיֶה בְּתוֹךְ הַיָּם.']];
  B.anim5 = [
    ['אֵיךְ דְּבוֹרִים עוֹזְרוֹת לַצְּמָחִים?', 'הֵן מַעֲבִירוֹת אֲבָקָה מִפֶּרַח לְפֶרַח', ['הֵן מַשְׁקוֹת אוֹתָם', 'הֵן מְגִנּוֹת עֲלֵיהֶם מֵהַשֶּׁמֶשׁ'], 'זוֹ הַאֲבָקָה. אַחֲרֶיהָ הַפֶּרַח יָכוֹל לְהָפֹךְ לִפְרִי.'],
    ['צִפּוֹר אָכְלָה פְּרִי, וְהַזְּרָעִים יָצְאוּ בַּלִּשְׁלֶשֶׁת בְּמָקוֹם אַחֵר. מָה קָרָה?', 'הֲפָצַת זְרָעִים', ['הַאֲבָקַת פְּרָחִים', 'הַתְפָּלַת מַיִם'], 'הַצֶּמַח הֶחָדָשׁ יָכוֹל לִגְדֹּל רָחוֹק מִצֶּמַח הָאֵם.'],
    ['אֵיזֶה מוּצָר בָּא מִדְּבוֹרִים?', 'דְּבַשׁ', ['חָלָב', 'צֶמֶר', 'בֵּיצִים לְמַאֲכָל'], 'הַדְּבוֹרִים מְכִינוֹת דְּבַשׁ מִצּוּף.'],
    ['אֵיזֶה חֹמֶר לִבְגָדִים בָּא מִכִּבְשָׂה?', 'צֶמֶר', ['כֻּתְנָה', 'פְּלַסְטִיק', 'מֶשִׁי'], 'הַצֶּמֶר נִגְזָז מֵהַכִּבְשָׂה. כֻּתְנָה בָּאָה מִצֶּמַח.'],
    ['כֶּלֶב שֶׁמְּאַתֵּר אֲנָשִׁים תַּחַת הֲרִיסוֹת: לְמָה הָאָדָם נֶעֱזָר בּוֹ?', 'עֲבוֹדָה', ['מָזוֹן', 'חֹמֶר לִלְבוּשׁ'], 'כֶּלֶב הַצָּלָה מְבַצֵּעַ עֲבוֹדָה חֲשׁוּבָה.'],
    ['מְגַדְּלִים אוֹגֵר בַּבַּיִת. לְאֵיזֶה תְּחוּם זֶה שַׁיָּךְ?', 'הֲנָאָה', ['מָזוֹן', 'חֳמָרִים', 'עֲבוֹדָה'], 'חַיּוֹת מַחְמָד מְגַדְּלִים לְשֵׁם הֲנָאָה וְחֶבְרָה.'],
    ['מָה עָלוּל לִקְרוֹת אִם יֵעָלְמוּ הַדְּבוֹרִים?', 'יִהְיוּ פָּחוֹת פֵּרוֹת', ['יֵרֵד פָּחוֹת גֶּשֶׁם', 'הַיָּם יִתְיַבֵּשׁ'], 'בְּלִי הַאֲבָקָה, צְמָחִים רַבִּים לֹא יַעֲשׂוּ פְּרִי.'],
    ['סְלִילַת כְּבִישׁ בְּתוֹךְ יַעַר עֲלוּלָה לִפְגֹּעַ בְּבַעֲלֵי הַחַיִּים.', true, 'הַכְּבִישׁ חוֹצֶה אֶת סְבִיבַת הַחַיִּים שֶׁלָּהֶם.'],
    ['מָהוּ צַיִד בִּלְתִּי מְבֻקָּר?', 'צַיִד בְּלִי הַגְבָּלָה', ['צִלּוּם שֶׁל חַיּוֹת', 'טִפּוּל בְּחַיּוֹת פְּצוּעוֹת'], 'כְּשֶׁצָּדִים יוֹתֵר מִדַּי, הַמִּין עָלוּל לְהֵעָלֵם.'],
    ['לָמָּה יֵשׁ חֹק שֶׁמַּגְבִּיל דַּיִג?', 'כְּדֵי שֶׁיִּשָּׁאֲרוּ דָּגִים בַּיָּם', ['כִּי כָּל הַדָּגִים מְסֻכָּנִים', 'כְּדֵי לְנַקּוֹת אֶת הַיָּם'], 'אִם דָּגִים מִתְרַבִּים, יִהְיוּ דָּגִים גַּם בֶּעָתִיד.'],
    ['שַׂקִּית פְּלַסְטִיק בַּיָּם מְסֻכֶּנֶת לְצַב יָם, כִּי…', 'הוּא עָלוּל לִבְלֹעַ אוֹתָהּ', ['הִיא מְחַמֶּמֶת אֶת הַמַּיִם', 'הִיא שׁוֹתָה אֶת הַמַּיִם'], 'בַּיָּם הַשַּׂקִּית נִרְאֵית כְּמוֹ מֶדוּזָה, שֶׁהִיא מָזוֹן לַצָּבִּים.'],
    ['אֵיזוֹ פְּעֻלָּה עוֹזֶרֶת לְחַיּוֹת הַבָּר?', 'לֶאֱסֹף אֶת הָאַשְׁפָּה בְּסוֹף הַטִּיּוּל', ['לָקַחַת הַבַּיְתָה גּוֹזָל בָּרִיא', 'לְהַשְׁאִיר שְׁאֵרִיּוֹת בַּשֶּׁטַח'], 'אַשְׁפָּה מְזַהֶמֶת אֶת סְבִיבַת הַחַיִּים.'],
    ['בִּשְׁמוּרַת טֶבַע מֻתָּר לִקְטֹף וְלָצוּד.', false, 'הַשְּׁמוּרָה מְגִנָּה עַל צְמָחִים וּבַעֲלֵי חַיִּים.'],
    ['אֵיךְ קוֹרְאִים לְמִגְוַן הַיְּצוּרִים הַחַיִּים בַּטֶּבַע?', 'מִגְוָן בִּיּוֹלוֹגִי', ['מַחְזוֹר הַמַּיִם', 'מַעֲרֶכֶת טֶכְנוֹלוֹגִית'], 'זֶה הַשֵּׁם לְכָל הַמִּינִים הַשּׁוֹנִים בַּטֶּבַע.'],
    ['לְמָה מְשַׁמֵּשׁ גֶּשֶׁר יָרֹק מֵעַל כְּבִישׁ מָהִיר?', 'לְמַעֲבַר חַיּוֹת', ['לַחֲנִיַּת מְכוֹנִיּוֹת', 'לְגִדּוּל יְרָקוֹת'], 'הַגֶּשֶׁר מְחַבֵּר אֶת סְבִיבַת הַחַיִּים מִשְּׁנֵי צִדֵּי הַכְּבִישׁ.'],
    ['חַיּוֹת בָּר הֵן בַּעֲלֵי חַיִּים שֶׁ…', 'חַיּוֹת בַּטֶּבַע', ['גָּרוֹת בָּרֶפֶת', 'גְּדֵלוֹת אֵצֶל אֲנָשִׁים'], 'חַיָּה מְבֻיֶּתֶת, כְּמוֹ פָּרָה, גְּדֵלָה אֵצֶל הָאָדָם.'],
    ['מִי מֵהֶם הוּא חַיַּת בָּר?', 'צְבִי', ['פָּרָה', 'כִּבְשָׂה', 'תַּרְנְגֹלֶת'], 'הַצְּבִי חַי בַּטֶּבַע. הָאֲחֵרוֹת מְבֻיָּתוֹת.'],
    ['קְנִיַּת מָזוֹן רַק בַּכַּמּוּת שֶׁצְּרִיכִים עוֹזֶרֶת גַּם לְבַעֲלֵי הַחַיִּים.', true, 'פָּחוֹת בִּזְבּוּז פֵּרוּשׁוֹ פָּחוֹת צַיִד, דַּיִג וּשְׂדוֹת חֲדָשִׁים.'],
    ['אֵיךְ חַקְלָאוּת יְכוֹלָה לִפְגֹּעַ בְּחַיּוֹת בָּר?', 'פָּחוֹת שֶׁטַח טִבְעִי לְחַיּוֹת', ['הִיא מוֹרִידָה יוֹתֵר גֶּשֶׁם', 'הִיא מַאֲרִיכָה אֶת הַיּוֹם'], 'הַחַיּוֹת מְאַבְּדוֹת מָקוֹם לָגוּר בּוֹ וּלְהַשִּׂיג מָזוֹן.'],
    ['בְּאֵיזוֹ שָׁנָה נִקְטְפוּ הֲכִי מְעַט תַּפּוּחִים?', 'שְׁלִישִׁית', ['רִאשׁוֹנָה', 'שְׁנִיָּה'], '200 הוּא הַמִּסְפָּר הַקָּטָן בָּעַמּוּדָה.', 1],
    ['אֵיזוֹ מַסְקָנָה מַתְאִימָה לַנְּתוּנִים?', 'פָּחוֹת דְּבוֹרִים, פָּחוֹת תַּפּוּחִים', ['פָּחוֹת דְּבוֹרִים, יוֹתֵר תַּפּוּחִים', 'אֵין קֶשֶׁר בֵּין הַשְּׁנַיִם'], 'שְׁנֵי הַנְּתוּנִים יוֹרְדִים יַחַד מִשָּׁנָה לְשָׁנָה.', 1],
    ['מָה עוֹד כְּדַאי לִבְדֹּק לִפְנֵי שֶׁקּוֹבְעִים שֶׁהַדְּבוֹרִים הֵן הַסִּבָּה?', 'אִם גַּם כַּמּוּת הַמַּיִם הִשְׁתַּנְּתָה', ['אֵיזֶה צֶבַע אוֹהֵב הַחַקְלַאי', 'אֵיךְ קוֹרְאִים לַמַּטָּע'], 'אוּלַי גַּם גּוֹרֵם אַחֵר הִשְׁפִּיעַ עַל הַיְּבוּל.', 1],
    ['בְּאֵיזֶה מִשְׁפָּט יֵשׁ טַעֲנָה וְגַם רְאָיָה?', 'דְּבוֹרִים חֲשׁוּבוֹת, כִּי הֵן מַאֲבִיקוֹת', ['דְּבוֹרִים הֵן חֲשׁוּבוֹת מְאוֹד מְאוֹד', 'דְּבוֹרִים הֵן חֲמוּדוֹת וִיפוֹת'], 'אַחֲרֵי הַמִּלָּה "כִּי" בָּאָה הָרְאָיָה.'],
    ['לָאָדָם אֵין צֹרֶךְ בְּבַעֲלֵי חַיִּים אֲחֵרִים.', false, 'אֲנַחְנוּ מְקַבְּלִים מֵהֶם מָזוֹן, חֳמָרִים, עֲבוֹדָה וַהֲנָאָה.'],
    ['גַּם בַּעֲלֵי חַיִּים קְטַנִּים, כְּמוֹ חֲרָקִים, חֲשׁוּבִים לַטֶּבַע.', true, 'הֵם מַאֲבִיקִים צְמָחִים וּמְשַׁמְּשִׁים מָזוֹן לְחַיּוֹת אֲחֵרוֹת.']];
  B.matter1 = [
    ['מָה מְכַסֶּה אֶת רֹב פְּנֵי כַּדּוּר הָאָרֶץ?', 'מַיִם', ['יַבָּשָׁה', 'יְעָרוֹת', 'עָרִים'], 'הַיַּמִּים וְהָאוֹקְיָנוֹסִים מְכַסִּים יוֹתֵר מֵחֲצִי.'],
    ['אֵיפֹה נִמְצָאִים רֹב הַמַּיִם בְּכַדּוּר הָאָרֶץ?', 'בַּיַּמִּים', ['בַּנְּהָרוֹת', 'בָּאֲגַמִּים', 'בָּעֲנָנִים'], 'כִּמְעַט כָּל הַמַּיִם הֵם מַיִם מְלוּחִים בַּיָּם.'],
    ['כַּמָּה מֵהַמַּיִם בְּכַדּוּר הָאָרֶץ רְאוּיִים וּזְמִינִים לִשְׁתִיָּה?', 'פָּחוֹת מֵאָחוּז אֶחָד', ['כְּמַעַט כֻּלָּם', 'בְּעֵרֶךְ חֲצִי', 'בְּעֵרֶךְ רֶבַע'], 'רֹב הַמַּיִם מְלוּחִים, וְחֵלֶק גָּדוֹל מֵהַמְּתוּקִים קָפוּא.'],
    ['יֵשׁ הַרְבֵּה מַיִם בַּיָּם, וְלָכֵן אַף פַּעַם לֹא יִהְיֶה מַחְסוֹר בְּמֵי שְׁתִיָּה.', false, 'מֵי הַיָּם מְלוּחִים. רַק חֵלֶק זָעִיר רָאוּי לִשְׁתִיָּה.'],
    ['אֵיךְ קוֹרְאִים לְכָל הַמַּיִם שֶׁל כַּדּוּר הָאָרֶץ?', 'הִידְרוֹסְפֵרָה', ['אַטְמוֹסְפֵרָה', 'טֶמְפֶּרָטוּרָה'], 'הִידְרוֹ פֵּרוּשׁוֹ מַיִם. הָאַטְמוֹסְפֵרָה הִיא הָאֲוִיר.'],
    ['אֵיזֶה גּוּף מַיִם הוּא הַגָּדוֹל בְּיוֹתֵר?', 'אוֹקְיָנוֹס', ['אֲגַם', 'נָהָר', 'שְׁלוּלִית'], 'הָאוֹקְיָנוֹסִים הֵם גּוּפֵי הַמַּיִם הַגְּדוֹלִים בָּעוֹלָם.'],
    ['בְּאֵיזֶה מָקוֹם הַמַּיִם קְפוּאִים רֹב הַשָּׁנָה?', 'קַרְחוֹן', ['אֲגַם הַכִּנֶּרֶת', 'הַיָּם הַתִּיכוֹן'], 'קַרְחוֹנִים הֵם מַיִם בְּמַצָּב מוּצָק.'],
    ['הַמַּיִם בַּכִּנֶּרֶת מְתוּקִים. מָה פֵּרוּשׁ "מְתוּקִים" כָּאן?', 'יֵשׁ בָּהֶם מְעַט מֶלַח', ['יֵשׁ בָּהֶם הַרְבֵּה סֻכָּר', 'הֵם תָּמִיד חַמִּים'], 'מַיִם מְתוּקִים הֵם מַיִם שֶׁאֵינָם מְלוּחִים.'],
    ['מָה הַצֶּבַע שֶׁל מַיִם נְקִיִּים בְּכוֹס?', 'אֵין צֶבַע', ['כָּחֹל', 'לָבָן', 'תְּכֵלֶת'], 'מַיִם הֵם נוֹזֵל שָׁקוּף וַחֲסַר צֶבַע.'],
    ['מַיִם נְקִיִּים הֵם לְבָנִים.', false, 'חָלָב הוּא לָבָן. מַיִם הֵם שְׁקוּפִים וְחַסְרֵי צֶבַע.'],
    ['עִרְבַּבְנוּ סֻכָּר בְּמַיִם. מִיהוּ הַמֵּמֵס?', 'הַמַּיִם', ['הַסֻּכָּר', 'הַכַּפִּית'], 'הַמֵּמֵס הוּא הַנּוֹזֵל שֶׁבּוֹ הַחֹמֶר מִתְפַּזֵּר.'],
    ['עִרְבַּבְנוּ מֶלַח בְּמַיִם. מִיהוּ הַמּוּמָס?', 'הַמֶּלַח', ['הַמַּיִם', 'הַכּוֹס'], 'הַמּוּמָס הוּא הַחֹמֶר שֶׁהִתְפַּזֵּר בַּנּוֹזֵל.'],
    ['אֵיךְ קוֹרְאִים לְתַעֲרֹבֶת אֲחִידָה שֶׁל מַיִם וּמֶלַח?', 'תְּמִסָּה', ['אֵדִים', 'קֶרַח', 'מִשְׁקָע'], 'בִּתְמִסָּה הַמּוּמָס מְפֻזָּר בְּכָל הַנּוֹזֵל.'],
    ['כְּשֶׁמְּעַרְבְּבִים סֻכָּר בְּמַיִם וְלֹא רוֹאִים אוֹתוֹ, הַסֻּכָּר נֶעְלָם.', false, 'הַסֻּכָּר עֲדַיִן בַּמַּיִם. אֶפְשָׁר לָדַעַת לְפִי הַטַּעַם.'],
    ['סֻכָּר שֶׁעָבַר לְתוֹךְ הַתֵּה: מָה קָרָה לוֹ?', 'הוּא הִתְמוֹסֵס', ['הוּא הֻתַּךְ', 'הוּא הִתְאַדָּה', 'הוּא קָפָא'], 'הִתְמוֹסְסוּת הִיא פִּזּוּר שֶׁל חֹמֶר בְּתוֹךְ נוֹזֵל.'],
    ['בַּטֶּבַע הַמַּיִם נִמְצָאִים בִּשְׁלוֹשָׁה מַצְּבֵי צְבִירָה.', true, 'מוּצָק (קֶרַח), נוֹזֵל (מַיִם) וְגַז (אֵדִים).'],
    ['אֵיזוֹ תְּכוּנָה שֶׁל הַמַּיִם מְאַפְשֶׁרֶת לָהֶם לַעֲבֹר בְּצִנּוֹר?', 'הֵם זוֹרְמִים', ['הֵם שְׁקוּפִים', 'הֵם חַסְרֵי רֵיחַ'], 'נוֹזֵל זוֹרֵם וּמְשַׁנֶּה אֶת צוּרָתוֹ.'],
    ['אֵיזֶה חֹמֶר לֹא הִתְמוֹסֵס בַּמַּיִם?', 'חוֹל', ['מֶלַח', 'סֻכָּר'], 'גַּרְגִּירֵי הַחוֹל נִשְׁאֲרוּ בַּתַּחְתִּית.', 1],
    ['מָה הַמַּסְקָנָה מֵהַנִּסּוּי?', 'מַיִם מְמִיסִים חֵלֶק מֵהַחֳמָרִים', ['מַיִם מְמִיסִים כָּל חֹמֶר', 'מַיִם לֹא מְמִיסִים שׁוּם חֹמֶר'], 'שְׁנַיִם הִתְמוֹסְסוּ, וְאֶחָד לֹא.', 1],
    ['מָה חָשׁוּב שֶׁיִּהְיֶה שָׁוֶה בִּשְׁלוֹשׁ הַכּוֹסוֹת?', 'כַּמּוּת הַמַּיִם', ['סוּג הַחֹמֶר', 'הַטַּעַם בַּסּוֹף'], 'מְשַׁנִּים רַק אֶת סוּג הַחֹמֶר. כָּל הַשְּׁאָר נִשְׁאָר קָבוּעַ.', 1],
    ['רוֹצִים לִבְדֹּק אִם סֻכָּר מִתְמוֹסֵס מַהֵר יוֹתֵר בְּמַיִם חַמִּים. מָה מְשַׁנִּים בֵּין הַכּוֹסוֹת?', 'רַק אֶת טֶמְפֶּרָטוּרַת הַמַּיִם', ['אֶת הַטֶּמְפֶּרָטוּרָה וְאֶת כַּמּוּת הַסֻּכָּר', 'אֶת הַטֶּמְפֶּרָטוּרָה וְאֶת גֹּדֶל הַכּוֹס'], 'אִם מְשַׁנִּים שְׁנֵי דְּבָרִים, לֹא יוֹדְעִים מָה הִשְׁפִּיעַ.'],
    ['אִם כָּל הַמַּיִם בָּעוֹלָם הֵם 100 כּוֹסוֹת, רַק חֵלֶק מִכּוֹס אַחַת רָאוּי לִשְׁתִיָּה. מָה לוֹמְדִים?', 'מֵי הַשְּׁתִיָּה מֻגְבָּלִים', ['יֵשׁ יוֹתֵר מִדַּי מֵי שְׁתִיָּה', 'אֵין מַיִם בַּיָּם'], 'זֶה דֶּגֶם שֶׁמַּרְאֶה כַּמָּה הַחֵלֶק קָטָן.'],
    ['אֶפְשָׁר לִרְאוֹת אֶת הַדְּגִיגִים בָּאַקְוַרְיוּם, כִּי הַמַּיִם…', 'שְׁקוּפִים', ['זוֹרְמִים', 'חַמִּים'], 'אוֹר עוֹבֵר דֶּרֶךְ חֹמֶר שָׁקוּף.'],
    ['גֶּשֶׁם, נָהָר, אֲגַם וְיָם הֵם חֵלֶק מֵהַהִידְרוֹסְפֵרָה.', true, 'הַהִידְרוֹסְפֵרָה כּוֹלֶלֶת אֶת כָּל הַמַּיִם בְּכַדּוּר הָאָרֶץ.'],
    ['מָה יִקְרֶה לְמֵי מֶלַח שֶׁנַּשְׁאִיר בְּצַלַּחַת בַּשֶּׁמֶשׁ עַד שֶׁתִּתְיַבֵּשׁ?', 'הַמֶּלַח יִשָּׁאֵר בַּצַּלַּחַת', ['גַּם הַמֶּלַח יֵעָלֵם', 'הַמֶּלַח יַהֲפֹךְ לְסֻכָּר'], 'רַק הַמַּיִם הִתְאַדּוּ. הַמֶּלַח הָיָה שָׁם כָּל הַזְּמַן.']];
  B.matter2 = [
    ['אֵיזֶה שִׁמּוּשׁ בְּמַיִם הוּא לְקִיּוּם הַחַיִּים?', 'שְׁתִיָּה', ['בְּרֵכַת שְׂחִיָּה', 'רְחִיצַת מְכוֹנִית'], 'בְּלִי שְׁתִיָּה אִי אֶפְשָׁר לִחְיוֹת.'],
    ['אֵיזוֹ תְּכוּנָה שֶׁל הַמַּיִם עוֹזֶרֶת לְהָכִין לִימוֹנָדָה מְתוּקָה?', 'הֵם מְמִיסִים חֳמָרִים', ['הֵם חַסְרֵי רֵיחַ', 'הֵם קוֹפְאִים'], 'הַסֻּכָּר מִתְפַּזֵּר בְּכָל הַמַּשְׁקֶה.'],
    ['לָמָּה מַיִם טוֹבִים לִשְׁטִיפַת לִכְלוּךְ מֵהַבֶּגֶד?', 'הֵם מְמִיסִים חֳמָרִים', ['הֵם שְׁקוּפִים מְאוֹד', 'הֵם כְּבֵדִים מְאוֹד'], 'הַלִּכְלוּךְ עוֹבֵר לַמַּיִם וְנִשְׁטָף אִתָּם.'],
    ['לְאֵיזֶה שִׁמּוּשׁ מַתְאִימִים מַיִם בְּמַצָּב מוּצָק?', 'קֵרוּר שֶׁל מַשְׁקֶה', ['הַשְׁקָיָה בְּטִפְטוּף', 'רְחִיצַת יָדַיִם'], 'קֻבִּיַּת קֶרַח מְקָרֶרֶת אֶת הַמַּשְׁקֶה.'],
    ['בְּאֵיזֶה מַצַּב צְבִירָה הַמַּיִם שֶׁיּוֹצְאִים כְּקִיטוֹר מִמַּגְהֵץ?', 'גַּז', ['מוּצָק', 'נוֹזֵל'], 'הַקִּיטוֹר הוּא אֵדֵי מַיִם חַמִּים, וְהוּא עוֹזֵר לְהַחֲלִיק קְמָטִים.'],
    ['מָה מְזַהֵם נַחַל?', 'מֵי שְׁפָכִים', ['גֶּשֶׁם נָקִי', 'דָּגִים קְטַנִּים'], 'שְׁפָכִים הֵם מַיִם מְשֻׁמָּשִׁים וּמְלֻכְלָכִים.'],
    ['מָה עוֹשִׂים בְּמִתְקַן הַתְפָּלָה?', 'מוֹצִיאִים מֶלַח מִמֵּי יָם', ['מוֹסִיפִים מֶלַח לְמֵי שְׁתִיָּה', 'מַקְפִּיאִים מַיִם'], 'אַחֲרֵי הַהַתְפָּלָה אֶפְשָׁר לִשְׁתּוֹת אֶת הַמַּיִם.'],
    ['מָה עוֹשִׂים בְּמִתְקַן טִהוּר שְׁפָכִים?', 'מְנַקִּים מַיִם מְשֻׁמָּשִׁים', ['מְמַלְּאִים בַּקְבּוּקִים בְּמֵי מַעְיָן', 'מַתְפִּילִים מֵי יָם'], 'אֶפְשָׁר לְהִשְׁתַּמֵּשׁ בַּמַּיִם הַמְּטֹהָרִים לְהַשְׁקָיָה.'],
    ['לְמָה מְשַׁמְּשִׁים בְּיִשְׂרָאֵל בְּעִקָּר מֵי שְׁפָכִים מְטֹהָרִים?', 'לְהַשְׁקָיַת שָׂדוֹת', ['לִשְׁתִיָּה בַּבַּיִת', 'לְבִשּׁוּל'], 'שִׁמּוּשׁ חוֹזֵר חוֹסֵךְ מֵי שְׁתִיָּה.'],
    ['אֵיזֶה פִּתְרוֹן הוּא הִתְנַהֲגוּתִי?', 'לִסְגֹּר בֶּרֶז בִּזְמַן הַצִּחְצוּחַ', ['לִבְנוֹת מִתְקַן הַתְפָּלָה', 'לְהַתְקִין חַסְכָם בַּבֶּרֶז'], 'פִּתְרוֹן הִתְנַהֲגוּתִי הוּא שִׁנּוּי בַּהֶרְגֵּל שֶׁלָּנוּ.'],
    ['אֵיזֶה פִּתְרוֹן הוּא טֶכְנוֹלוֹגִי?', 'חַסְכַם שֶׁמֻּתְקָן בַּבֶּרֶז', ['מִקְלַחַת קְצָרָה', 'סְגִירַת הַבֶּרֶז בַּזְּמַן'], 'הַחַסְכָם הוּא מוּצָר שֶׁאָדָם הִמְצִיא.'],
    ['אֵיזוֹ דֶּרֶךְ חוֹסֶכֶת מַיִם בִּשְׁטִיפַת מְכוֹנִית?', 'שִׁמּוּשׁ בִּדְלִי', ['צִנּוֹר פָּתוּחַ כָּל הַזְּמַן', 'שְׁטִיפָה בַּמַּמְטֵרָה'], 'בַּדְּלִי יֵשׁ כַּמּוּת קְבוּעָה וּקְטַנָּה.'],
    ['מַה יִּתְרוֹן הַטַּפְטָפוֹת בַּגִּנָּה?', 'הַמַּיִם מַגִּיעִים לְאַט יָשָׁר אֶל הַצֶּמַח', ['הֵן מַרְטִיבוֹת גַּם אֶת הַשְּׁבִיל', 'הֵן מְחַמְּמוֹת אֶת הַמַּיִם'], 'כָּךְ כִּמְעַט אֵין בִּזְבּוּז.'],
    ['אֶפְשָׁר לֶאֱסֹף אֶת הַמַּיִם שֶׁמְּטַפְטְפִים מֵהַמַּזְגָן וּלְהַשְׁקוֹת בָּהֶם עָצִיץ.', true, 'זֶה שִׁמּוּשׁ חוֹזֵר בְּמַיִם.'],
    ['זִהוּם שֶׁל מַיִם פּוֹגֵעַ רַק בִּבְנֵי אָדָם.', false, 'הוּא פּוֹגֵעַ גַּם בִּצְמָחִים וּבְבַעֲלֵי חַיִּים.'],
    ['לָמָּה אָסוּר לִשְׁפֹּךְ שֶׁמֶן מְנוֹעַ עַל הָאֲדָמָה?', 'הוּא מְזַהֵם אֶת מֵי הַתְּהוֹם', ['הוּא מְמִיס אֶת הָאֲדָמָה', 'הוּא מַקְפִּיא אֶת הַמַּיִם'], 'מֵי תְּהוֹם הֵם מַיִם שֶׁנִּמְצָאִים מִתַּחַת לַקַּרְקַע.'],
    ['מַהִי אֲגִירַת מַיִם?', 'אֲסִיפַת מַיִם לְשִׁמּוּשׁ', ['הוֹצָאַת מֶלַח מֵהַמַּיִם', 'הַרְתָּחַת מַיִם בְּסִיר'], 'אוֹגְרִים מֵי גֶּשֶׁם בַּחֹרֶף וּמִשְׁתַּמְּשִׁים בַּקַּיִץ.'],
    ['לְמָה הִשְׁתַּמְּשׁוּ בַּכַּמּוּת הַגְּדוֹלָה בְּיוֹתֵר שֶׁל מַיִם?', 'מִקְלַחַת', ['כְּבִיסָה', 'שְׁתִיָּה וּבִשּׁוּל', 'הוֹרָדַת מַיִם בָּאַסְלָה'], '50 הוּא הַמִּסְפָּר הַגָּדוֹל בַּטַּבְלָה.', 1],
    ['כַּמָּה לִיטְרִים שֶׁל מַיִם צָרְכוּ בְּיוֹם בְּסַךְ הַכֹּל?', '120', ['100', '110', '50'], '50 וְעוֹד 40 וְעוֹד 20 וְעוֹד 10 הֵם 120.', 1],
    ['אֵיפֹה כְּדַאי לְנַסּוֹת לַחְסֹךְ קֹדֶם, לְפִי הַטַּבְלָה?', 'בַּמִּקְלַחַת', ['בַּשְּׁתִיָּה', 'בַּכְּבִיסָה'], 'שָׁם הַכַּמּוּת גְּדוֹלָה. עַל שְׁתִיָּה לֹא מְוַתְּרִים.', 1],
    ['רוֹצִים לִבְדֹּק אִם חַסְכָם חוֹסֵךְ מַיִם. אֵיזוֹ הַשְׁוָאָה טוֹבָה יוֹתֵר?', 'אוֹתָהּ מִשְׁפָּחָה, עִם חַסְכָם וּבְלִי', ['מִשְׁפָּחָה גְּדוֹלָה מוּל מִשְׁפָּחָה קְטַנָּה'], 'כָּךְ מִשְׁתַּנֶּה רַק הַחַסְכָם.'],
    ['דָּנָה טוֹעֶנֶת: "כְּדַאי לְקַצֵּר מִקְלַחוֹת". אֵיזוֹ רְאָיָה מַתְאִימָה?', 'בְּכָל דַּקָּה זוֹרְמִים הַרְבֵּה מַיִם', ['מִקְלַחַת אֲרֻכָּה הִיא נְעִימָה', 'לְמַיִם נְקִיִּים אֵין צֶבַע'], 'הָרְאָיָה צְרִיכָה לְהַסְבִּיר אֵיךְ חוֹסְכִים.'],
    ['מַיִם נְחוּצִים גַּם לְחַקְלָאוּת וּלְתַעֲשִׂיָּה, לֹא רַק לַבַּיִת.', true, 'מַשְׁקִים בָּהֶם שָׂדוֹת וּמְיַצְּרִים מוּצָרִים.'],
    ['לְמִי שַׁיֶּכֶת הָאַחְרָיוּת לִשְׁמֹר עַל הַמַּיִם?', 'לְכֻלָּנוּ', ['רַק לַחַקְלָאִים', 'רַק לַיְּלָדִים'], 'כָּל אֶחָד מִשְׁתַּמֵּשׁ בְּמַיִם וְכָל אֶחָד יָכוֹל לַחְסֹךְ.'],
    ['מַיִם מְשֻׁמָּשִׁים שֶׁיּוֹצְאִים מֵהַבָּתִּים נִקְרָאִים שְׁפָכִים.', true, 'צָרִיךְ לְנַקּוֹת אוֹתָם כְּדֵי שֶׁלֹּא יְזַהֲמוּ אֶת הַסְּבִיבָה.']];
  B.matter3 = [
    ['מָה זֶה נֶפַח?', 'הַמָּקוֹם שֶׁהַגּוּף תּוֹפֵס', ['כַּמָּה הַגּוּף חַם', 'כַּמָּה הַגּוּף קָשֶׁה'], 'לְכָל גּוּף יֵשׁ נֶפַח, כִּי הוּא תּוֹפֵס מָקוֹם.'],
    ['בְּאֵיזֶה כְּלִי מוֹדְדִים נֶפַח שֶׁל נוֹזֵל?', 'מְשׂוּרָה', ['מֹאזְנַיִם', 'מַד־טֶמְפֶּרָטוּרָה', 'סַרְגֵּל'], 'עַל הַמְּשׂוּרָה מְסֻמָּנִים מִילִילִיטְרִים.'],
    ['בְּאֵיזֶה כְּלִי מוֹדְדִים מִשְׁקָל?', 'מֹאזְנַיִם', ['מְשׂוּרָה', 'מַזְרֵק', 'מַד־טֶמְפֶּרָטוּרָה'], 'מֹאזְנַיִם מַרְאִים גְּרָמִים אוֹ קִילוֹגְרָמִים.'],
    ['אֵיזוֹ יְחִידָה מַתְאִימָה לְנֶפַח?', 'לִיטֶר', ['גְּרָם', 'מַעֲלָה', 'מֶטֶר'], 'לִיטֶר וּמִילִילִיטֶר הֵם יְחִידוֹת שֶׁל נֶפַח.'],
    ['אֵיזוֹ יְחִידָה מַתְאִימָה לְמִשְׁקָל?', 'קִילוֹגְרָם', ['לִיטֶר', 'מִילִילִיטֶר', 'מַעֲלָה'], 'גְּרָם וְקִילוֹגְרָם הֵם יְחִידוֹת שֶׁל מִשְׁקָל.'],
    ['כַּמָּה מִילִילִיטְרִים יֵשׁ בְּלִיטֶר אֶחָד?', '1,000', ['10', '100', '10,000'], 'בְּלִיטֶר יֵשׁ אֶלֶף מִילִילִיטְרִים.'],
    ['כַּמָּה גְּרָמִים יֵשׁ בְּקִילוֹגְרָם אֶחָד?', '1,000', ['10', '100', '500'], 'קִילוֹ פֵּרוּשׁוֹ אֶלֶף.'],
    ['לְמָה מַתְאִים מַזְרֵק בְּלִי מַחַט?', 'לִמְדִידַת נֶפַח קָטָן', ['לִמְדִידַת מִשְׁקָל', 'לִמְדִידַת טֶמְפֶּרָטוּרָה'], 'עַל הַמַּזְרֵק מְסֻמָּנִים מִילִילִיטְרִים, כְּמוֹ בִּתְרוּפָה לִילָדִים.'],
    ['מָזַגְנוּ מַיִם מִכּוֹס רְחָבָה לְכוֹס צָרָה וּגְבוֹהָה. מָה קָרָה לְנֶפַח הַמַּיִם?', 'הוּא נִשְׁאָר שָׁוֶה', ['הוּא גָּדַל מְעַט', 'הוּא קָטַן מְעַט'], 'לֹא הוֹסַפְנוּ מַיִם וְלֹא הוֹצֵאנוּ. רַק הַצּוּרָה הִשְׁתַּנְּתָה.'],
    ['לַחְתֹּךְ תַּפּוּחַ לְאַרְבָּעָה חֲלָקִים: מָה קוֹרֶה לַמִּשְׁקָל שֶׁל כָּל הַחֲלָקִים יַחַד?', 'הוּא נִשְׁאָר אוֹתוֹ דָּבָר', ['הוּא גָּדֵל פִּי אַרְבָּעָה', 'הוּא קָטֵן פִּי אַרְבָּעָה'], 'לֹא הוֹסַפְנוּ חֹמֶר וְלֹא גָּרַעְנוּ חֹמֶר.'],
    ['גּוּף גָּדוֹל יוֹתֵר הוּא תָּמִיד כָּבֵד יוֹתֵר.', false, 'בָּלוֹן גָּדוֹל קַל יוֹתֵר מֵאֶבֶן קְטַנָּה.'],
    ['לְגַרְגֵּר חוֹל קָטָן אֵין נֶפַח.', false, 'לְכָל גּוּף יֵשׁ נֶפַח, גַּם אִם הוּא קָטָן מְאוֹד.'],
    ['גַּם לְנוֹזֵל יֵשׁ מִשְׁקָל.', true, 'אֶפְשָׁר לִשְׁקֹל כּוֹס רֵיקָה וְאַחַר כָּךְ כּוֹס מְלֵאָה.'],
    ['מָה שׁוֹקֵל בְּעֵרֶךְ קִילוֹגְרָם אֶחָד?', 'לִיטֶר מַיִם', ['עִפָּרוֹן', 'מְכוֹנִית', 'נוֹצָה'], 'לִיטֶר מַיִם שׁוֹקֵל בְּעֵרֶךְ קִילוֹגְרָם אֶחָד.'],
    ['לְאֵיזֶה כְּלִי נִכְנָסִים בְּעֵרֶךְ 200 מִילִילִיטֶר?', 'כּוֹס', ['אַמְבַּטְיָה', 'בְּרֵכָה', 'כַּפִּית'], 'כּוֹס רְגִילָה מְכִילָה בְּעֵרֶךְ 200 מִילִילִיטֶר.'],
    ['הִכְנַסְנוּ אֶבֶן לִמְשׂוּרָה עִם מַיִם, וְהַמַּיִם עָלוּ. לָמָּה?', 'הָאֶבֶן תּוֹפֶסֶת מָקוֹם', ['הָאֶבֶן הוֹסִיפָה מַיִם', 'הַמַּיִם הִתְחַמְּמוּ'], 'הָאֶבֶן דּוֹחָה מַיִם לְפִי הַנֶּפַח שֶׁלָּהּ.'],
    ['בִּמְשׂוּרָה הָיוּ 50 מִילִילִיטֶר. הִכְנַסְנוּ אֶבֶן, וְהַמַּיִם עָלוּ לְ־70. מָה נֶפַח הָאֶבֶן?', '20 מִילִילִיטֶר', ['70 מִילִילִיטֶר', '50 מִילִילִיטֶר', '120 מִילִילִיטֶר'], '70 פָּחוֹת 50 הֵם 20.'],
    ['אֵיזֶה מוֹט הֲכִי כָּבֵד?', 'בַּרְזֶל', ['עֵץ', 'פְּלַסְטִיק', 'כֻּלָּם שָׁוִים'], '79 גְּרָם הוּא הַמִּשְׁקָל הַגָּדוֹל בַּטַּבְלָה.', 1],
    ['מָה שָׁוֶה אֵצֶל שְׁלֹשֶׁת הַמּוֹטוֹת?', 'הַנֶּפַח', ['הַמִּשְׁקָל', 'הַחֹמֶר'], 'לְכֻלָּם נֶפַח שֶׁל 10 מִילִילִיטֶר.', 1],
    ['מָה הַמַּסְקָנָה מֵהַטַּבְלָה?', 'נֶפַח שָׁוֶה, מִשְׁקָל שׁוֹנֶה', ['נֶפַח שָׁוֶה, מִשְׁקָל שָׁוֶה', 'לְעֵץ אֵין מִשְׁקָל'], 'הַמִּשְׁקָל תָּלוּי גַּם בְּסוּג הַחֹמֶר.', 1],
    ['שָׁלוֹשׁ בָּנוֹת מָדְדוּ אוֹתָם מַיִם: 48, 50, 49 מִילִילִיטֶר. לָמָּה מָדְדוּ שָׁלוֹשׁ פְּעָמִים?', 'חֲזָרָה מַגְדִּילָה אֶת הַבִּטָּחוֹן בַּתּוֹצָאָה', ['כִּי הַמַּיִם מִשְׁתַּנִּים לְחֹמֶר אַחֵר', 'כְּדֵי לְבַזְבֵּז זְמַן'], 'תּוֹצָאוֹת קְרוֹבוֹת זוֹ לָזוֹ מַרְאוֹת שֶׁהַמְּדִידָה אֲמִינָה.'],
    ['אֵיךְ נֵדַע בְּוַדָּאוּת מָה כָּבֵד יוֹתֵר, סֵפֶר אוֹ קֻפְסָה?', 'נִשְׁקֹל בְּמֹאזְנַיִם', ['נִבְדֹּק מִי גָּדוֹל יוֹתֵר', 'נַחְלִיט לְפִי הַצֶּבַע'], 'כְּלִי מְדִידָה נוֹתֵן תּוֹצָאָה שֶׁלֹּא תְּלוּיָה בַּתְּחוּשָׁה.'],
    ['אֵיזֶה מַכְשִׁיר נָחוּץ כְּדֵי לִמְדֹּד 250 גְּרָם קֶמַח?', 'מֹאזְנַיִם', ['מְשׂוּרָה', 'מַד־טֶמְפֶּרָטוּרָה'], 'גְּרָם הוּא יְחִידַת מִשְׁקָל.'],
    ['גַּם לַאֲוִיר בְּתוֹךְ בָּלוֹן יֵשׁ נֶפַח.', true, 'הָאֲוִיר תּוֹפֵס אֶת כָּל הַמָּקוֹם בַּבָּלוֹן.'],
    ['מָעַכְנוּ כַּדּוּר פְּלַסְטֶלִינָה לְצוּרַת נָחָשׁ. הַמִּשְׁקָל נִשְׁאַר אוֹתוֹ דָּבָר.', true, 'בְּלִי לְהוֹסִיף וּבְלִי לִגְרֹעַ, הַמִּשְׁקָל לֹא מִשְׁתַּנֶּה.']];
  B.matter4 = [
    ['בְּאֵיזֶה מַצַּב צְבִירָה אֶבֶן?', 'מוּצָק', ['נוֹזֵל', 'גַּז'], 'לָאֶבֶן צוּרָה קְבוּעָה וְנֶפַח קָבוּעַ.'],
    ['בְּאֵיזֶה מַצַּב צְבִירָה שֶׁמֶן זַיִת בַּבַּקְבּוּק?', 'נוֹזֵל', ['מוּצָק', 'גַּז'], 'הַשֶּׁמֶן זוֹרֵם וּמְקַבֵּל אֶת צוּרַת הַבַּקְבּוּק.'],
    ['בְּאֵיזֶה מַצַּב צְבִירָה הָאֲוִיר בַּכַּדּוּר?', 'גַּז', ['מוּצָק', 'נוֹזֵל'], 'הָאֲוִיר מִתְפַּשֵּׁט וּמְמַלֵּא אֶת כָּל הַכַּדּוּר.'],
    ['בְּאֵיזֶה מַצַּב צְבִירָה חָלָב בְּכוֹס?', 'נוֹזֵל', ['מוּצָק', 'גַּז'], 'הֶחָלָב זוֹרֵם וּמְקַבֵּל אֶת צוּרַת הַכּוֹס.'],
    ['בְּאֵיזֶה מַצַּב צְבִירָה קֻבִּיַּת קֶרַח?', 'מוּצָק', ['נוֹזֵל', 'גַּז'], 'הַקֶּרַח שׁוֹמֵר עַל צוּרָתוֹ.'],
    ['בְּאֵיזֶה מַצַּב צְבִירָה קֶמַח?', 'מוּצָק', ['נוֹזֵל', 'גַּז'], 'כָּל גַּרְגֵּר קֶמַח הוּא מוּצָק קָטָן, גַּם אִם הַקֶּמַח נִשְׁפָּךְ.'],
    ['חוֹל הוּא נוֹזֵל, כִּי אֶפְשָׁר לִשְׁפֹּךְ אוֹתוֹ.', false, 'כָּל גַּרְגֵּר חוֹל שׁוֹמֵר עַל צוּרָתוֹ. חוֹל הוּא מוּצָק.'],
    ['צֶמֶר גֶּפֶן הוּא מוּצָק, גַּם אִם הוּא רַךְ.', true, 'מוּצָק לֹא חַיָּב לִהְיוֹת קָשֶׁה.'],
    ['מָה נָכוֹן לְגַבֵּי נוֹזֵל?', 'הַנֶּפַח קָבוּעַ, הַצּוּרָה מִשְׁתַּנָּה', ['הַנֶּפַח וְגַם הַצּוּרָה קְבוּעִים', 'הַנֶּפַח מִשְׁתַּנֶּה, הַצּוּרָה קְבוּעָה'], 'מוֹזְגִים מִכְּלִי לִכְלִי: הַצּוּרָה מִשְׁתַּנָּה, הַכַּמּוּת לֹא.'],
    ['מָה נָכוֹן לְגַבֵּי גַּז?', 'הוּא מִתְפַּשֵּׁט וּמְמַלֵּא אֶת כָּל הַכְּלִי', ['יֵשׁ לוֹ צוּרָה קְבוּעָה', 'הוּא נִשְׁאָר בְּתַחְתִּית הַכְּלִי'], 'לָכֵן רֵיחַ שֶׁל בֹּשֶׂם מַגִּיעַ לְכָל הַחֶדֶר.'],
    ['מָה נָכוֹן לְגַבֵּי מוּצָק?', 'הַצּוּרָה קְבוּעָה וְהַנֶּפַח קָבוּעַ', ['הוּא מִתְפַּשֵּׁט בְּכָל הַחֶדֶר', 'הוּא מְקַבֵּל אֶת צוּרַת הַכּוֹס'], 'עִפָּרוֹן נִשְׁאָר עִפָּרוֹן גַּם בְּכוֹס.'],
    ['לוֹחֲצִים עַל מַזְרֵק סָגוּר עִם אֲוִיר, וְהַבֻּכְנָה נִכְנֶסֶת קְצָת. מָה לוֹמְדִים?', 'אֶפְשָׁר לִדְחֹס גַּז', ['הָאֲוִיר הוּא מוּצָק', 'אֵין אֲוִיר בַּמַּזְרֵק'], 'בִּדְחִיסָה הַנֶּפַח שֶׁל הַגַּז קָטֵן.'],
    ['לוֹחֲצִים עַל מַזְרֵק סָגוּר עִם מַיִם, וְהַבֻּכְנָה כִּמְעַט לֹא זָזָה. לָמָּה?', 'קָשֶׁה לִדְחֹס נוֹזֵל', ['הַמַּיִם קָפְאוּ', 'הַמַּיִם הֵם גַּז'], 'לְנוֹזֵל נֶפַח קָבוּעַ.'],
    ['מַיִם וְקֶרַח הֵם שְׁנֵי חֳמָרִים שׁוֹנִים.', false, 'זֶה אוֹתוֹ חֹמֶר בִּשְׁנֵי מַצְּבֵי צְבִירָה.'],
    ['אֵיזוֹ קְבוּצָה כֻּלָּהּ מוּצָקִים?', 'סֻכָּר, מַסְמֵר, נְיָר', ['סֻכָּר, מִיץ, נְיָר', 'מַסְמֵר, שֶׁמֶן, אֶבֶן'], 'גַּם גַּרְגִּירֵי סֻכָּר הֵם מוּצָקִים.'],
    ['אֵיזוֹ קְבוּצָה כֻּלָּהּ נוֹזְלִים?', 'מִיץ, שֶׁמֶן, חֹמֶץ', ['מִיץ, קֶמַח, שֶׁמֶן', 'אֲוִיר, מַיִם, חָלָב'], 'כֻּלָּם זוֹרְמִים וּמְקַבְּלִים אֶת צוּרַת הַכְּלִי.'],
    ['מִי יוֹצֵא דֹּפֶן: אֲוִיר, חַמְצָן, אֵדֵי מַיִם, שֶׁמֶן?', 'שֶׁמֶן', ['אֲוִיר', 'חַמְצָן', 'אֵדֵי מַיִם'], 'הַשֶּׁמֶן הוּא נוֹזֵל. הַשְּׁאָר גַּזִּים.'],
    ['בְּאֵיזֶה מַצַּב צְבִירָה חֹמֶר ג\'?', 'גַּז', ['מוּצָק', 'נוֹזֵל'], 'אֵין לוֹ צוּרָה קְבוּעָה וְאֵין לוֹ נֶפַח קָבוּעַ.', 1],
    ['בְּאֵיזֶה מַצַּב צְבִירָה חֹמֶר ב\'?', 'נוֹזֵל', ['מוּצָק', 'גַּז'], 'הַנֶּפַח קָבוּעַ, אֲבָל הַצּוּרָה לֹא.', 1],
    ['אֵיזֶה חֹמֶר יָכוֹל לִהְיוֹת עֵץ?', 'א', ['ב', 'ג'], 'עֵץ הוּא מוּצָק: צוּרָה קְבוּעָה וְנֶפַח קָבוּעַ.', 1],
    ['שַׂמְנוּ קֻבִּיַּת עֵץ בְּכוֹס, וְאַחַר כָּךְ בְּקַעֲרָה. הִיא נִרְאֲתָה אוֹתוֹ דָּבָר. מָה הַמַּסְקָנָה?', 'לְמוּצָק יֵשׁ צוּרָה קְבוּעָה', ['לְמוּצָק צוּרָה כְּצוּרַת הַכְּלִי', 'לָעֵץ אֵין נֶפַח'], 'הַכְּלִי הִשְׁתַּנָּה, וְהַצּוּרָה נִשְׁאֲרָה.'],
    ['מַיָּה אוֹמֶרֶת: "דְּבַשׁ הוּא נוֹזֵל". אֵיזוֹ רְאָיָה תּוֹמֶכֶת?', 'צוּרָתוֹ כְּצוּרַת הַכְּלִי', ['יֵשׁ לוֹ טַעַם מָתוֹק', 'הַצֶּבַע שֶׁלּוֹ צָהֹב'], 'הַצֶּבַע וְהַטַּעַם לֹא קוֹבְעִים מַצַּב צְבִירָה.'],
    ['לְגַז יֵשׁ מִשְׁקָל.', true, 'כַּדּוּר מְנֻפָּח הֵיטֵב שׁוֹקֵל קְצָת יוֹתֵר מִכַּדּוּר רַךְ.'],
    ['כּוֹס שֶׁאֵין בָּהּ מַיִם הִיא רֵיקָה לְגַמְרֵי.', false, 'יֵשׁ בָּהּ אֲוִיר, וְהוּא חֹמֶר בְּמַצַּב גַּז.'],
    ['פּוֹתְחִים בַּקְבּוּק בֹּשֶׂם בַּפִּנָּה, וּמְרִיחִים אוֹתוֹ בְּכָל הַחֶדֶר. אֵיזוֹ תְּכוּנָה שֶׁל גַּז זוֹ?', 'הוּא מִתְפַּשֵּׁט', ['הוּא קָשֶׁה', 'צוּרָתוֹ קְבוּעָה'], 'הַגַּז מִתְפַּזֵּר וּמַגִּיעַ לְכָל מָקוֹם.']];
  B.matter5 = [
    ['אֵיךְ קוֹרְאִים לְמַעֲבָר מִמּוּצָק לְנוֹזֵל?', 'הַתָּכָה', ['הִתְמַצְּקוּת', 'הִתְאַדּוּת', 'הִתְעַבּוּת'], 'קֶרַח שֶׁמְּחַמְּמִים אוֹתוֹ הוֹפֵךְ לְמַיִם.'],
    ['אֵיךְ קוֹרְאִים לְמַעֲבָר מִנּוֹזֵל לְמוּצָק?', 'הִתְמַצְּקוּת', ['הַתָּכָה', 'הִתְאַדּוּת', 'הִתְעַבּוּת'], 'כְּשֶׁמְּקָרְרִים מַיִם הֵם הוֹפְכִים לְקֶרַח. זוֹ גַּם קְפִיאָה.'],
    ['אֵיךְ קוֹרְאִים לְמַעֲבָר מִנּוֹזֵל לְגַז?', 'הִתְאַדּוּת', ['הִתְעַבּוּת', 'הַתָּכָה', 'הִתְמַצְּקוּת'], 'הַמַּיִם הוֹפְכִים לְאֵדֵי מַיִם.'],
    ['אֵיךְ קוֹרְאִים לְמַעֲבָר מִגַּז לְנוֹזֵל?', 'הִתְעַבּוּת', ['הִתְאַדּוּת', 'הַתָּכָה', 'הִתְמַצְּקוּת'], 'אֵדֵי מַיִם שֶׁמִּתְקָרְרִים הוֹפְכִים לְטִפּוֹת.'],
    ['בְּאֵיזוֹ טֶמְפֶּרָטוּרָה רוֹתְחִים מַיִם בְּגֹבַהּ פְּנֵי הַיָּם?', '100 מַעֲלוֹת', ['0 מַעֲלוֹת', '50 מַעֲלוֹת', '37 מַעֲלוֹת'], 'זוֹ נְקֻדַּת הָרְתִיחָה שֶׁל הַמַּיִם.'],
    ['בְּאֵיזוֹ טֶמְפֶּרָטוּרָה קוֹפְאִים מַיִם?', '0 מַעֲלוֹת', ['100 מַעֲלוֹת', '10 מַעֲלוֹת', '20 מַעֲלוֹת'], 'זוֹ נְקֻדַּת הַקִּפָּאוֹן שֶׁל הַמַּיִם.'],
    ['מַיִם מִתְאַדִּים רַק כְּשֶׁהֵם רוֹתְחִים.', false, 'גַּם רִצְפָּה רְטֻבָּה מִתְיַבֶּשֶׁת בְּלִי שֶׁהַמַּיִם רוֹתְחִים.'],
    ['לְאָן נֶעֶלְמוּ הַמַּיִם מֵהַשְּׁלוּלִית בְּמִגְרָשׁ מְרֻצָּף?', 'הֵם הִתְאַדּוּ לָאֲוִיר', ['הֵם הִפְסִיקוּ לִהְיוֹת קַיָּמִים', 'הֵם הָפְכוּ לְאֶבֶן'], 'הַמַּיִם נִמְצָאִים בָּאֲוִיר כְּאֵדִים שֶׁלֹּא רוֹאִים.'],
    ['הוֹצֵאנוּ בַּקְבּוּק סָגוּר מֵהַמְּקָרֵר, וְהוֹפִיעוּ עָלָיו טִפּוֹת. מֵאַיִן הֵן בָּאוּ?', 'מֵאֵדֵי מַיִם שֶׁבָּאֲוִיר', ['מִתּוֹךְ הַבַּקְבּוּק', 'מֵהַזְּכוּכִית'], 'הָאֵדִים נָגְעוּ בַּדֹּפֶן הַקָּרָה וְהִתְעַבּוּ.'],
    ['קֶרַח שֶׁהָפַךְ לְמַיִם: הַאִם זֶה חֹמֶר חָדָשׁ?', 'לֹא, זֶה אוֹתוֹ חֹמֶר', ['כֵּן, נוֹצַר חֹמֶר חָדָשׁ'], 'אֶפְשָׁר לְהַקְפִּיא אוֹתוֹ וּלְקַבֵּל שׁוּב קֶרַח.'],
    ['אַרְטִיק בַּשֶּׁמֶשׁ הוֹפֵךְ לְנוֹזֵל. מָה קָרָה לוֹ בִּלְשׁוֹן הַמַּדָּע?', 'הַתָּכָה', ['הִתְמוֹסְסוּת', 'הִתְעַבּוּת'], 'הַתָּכָה הִיא מֵחֹם. הִתְמוֹסְסוּת הִיא פִּזּוּר בְּתוֹךְ נוֹזֵל.'],
    ['חֶמְאָה עַל מַחֲבַת חַמָּה הוֹפֶכֶת לְנוֹזֵל בִּגְלַל…', 'תּוֹסֶפֶת חֹם', ['גְּרִיעַת חֹם', 'תּוֹסֶפֶת מַיִם'], 'חִמּוּם יָכוֹל לְהַעֲבִיר חֹמֶר מִמּוּצָק לְנוֹזֵל.'],
    ['בְּמָה מוֹדְדִים טֶמְפֶּרָטוּרָה?', 'מַד־טֶמְפֶּרָטוּרָה', ['מְשׂוּרָה', 'מֹאזְנַיִם', 'מַד גֶּשֶׁם'], 'הַיְּחִידָה הִיא מַעֲלוֹת צֶלְזְיוּס.'],
    ['מָה הַסֵּדֶר בְּמַחְזוֹר הַמַּיִם, אִם מַתְחִילִים בַּיָּם?', ['מַיִם מִתְאַדִּים', 'הָאֵדִים מִתְקָרְרִים וּמִתְעַבִּים', 'נוֹצָרִים עֲנָנִים', 'יוֹרֵד גֶּשֶׁם'], 'אַחֲרֵי הַגֶּשֶׁם הַמַּיִם שׁוּב מִתְאַדִּים. לַמַּעְגָּל אֵין סוֹף.'],
    ['מִמָּה עָשׂוּי עָנָן?', 'טִפּוֹת מַיִם', ['עָשָׁן שָׁחֹר', 'צֶמֶר גֶּפֶן', 'אֲוִיר יָבֵשׁ'], 'אֵדֵי מַיִם הִתְקָרְרוּ וְהִתְעַבּוּ לְטִפּוֹת קְטַנּוֹת. בֶּעָנָן יֵשׁ גַּם גְּבִישֵׁי קֶרַח.'],
    ['גֶּשֶׁם יוֹרֵד רַק עַל הַיַּבָּשָׁה.', false, 'גֶּשֶׁם יוֹרֵד גַּם עַל הַיָּם.'],
    ['בְּמַחְזוֹר הַמַּיִם, הַמַּיִם מִתְאַדִּים רַק מֵהַיָּם.', false, 'מַיִם מִתְאַדִּים גַּם מִנְּהָרוֹת, מֵאֲדָמָה, מִצְּמָחִים וּמִבַּעֲלֵי חַיִּים.'],
    ['אֵיזֶה תַּהֲלִיךְ מְיַבֵּשׁ כְּבִיסָה עַל הַחֶבֶל?', 'הִתְאַדּוּת', ['הִתְעַבּוּת', 'הִתְמַצְּקוּת', 'הַתָּכָה'], 'הַמַּיִם עוֹבְרִים מֵהַבַּד לָאֲוִיר.'],
    ['אַחֲרֵי מִקְלַחַת חַמָּה יֵשׁ טִפּוֹת עַל הַמַּרְאָה הַקָּרָה. אֵיזֶה תַּהֲלִיךְ זֶה?', 'הִתְעַבּוּת', ['הִתְאַדּוּת', 'הַתָּכָה', 'הִתְמַצְּקוּת'], 'אֵדִים חַמִּים פָּגְשׁוּ מִשְׁטָח קַר.'],
    ['מָה הָיְתָה הַטֶּמְפֶּרָטוּרָה אַחֲרֵי 15 דַּקּוֹת?', '60 מַעֲלוֹת', ['15 מַעֲלוֹת', '20 מַעֲלוֹת', '100 מַעֲלוֹת'], 'מְחַפְּשִׂים 15 בְּעַמּוּדַת הַדַּקּוֹת וְקוֹרְאִים לְיָדוֹ.', 1],
    ['מָה קָרָה לַטֶּמְפֶּרָטוּרָה בֵּין דַּקָּה 25 לְדַקָּה 30?', 'הִיא נִשְׁאֲרָה שָׁוָה', ['הִיא עָלְתָה', 'הִיא יָרְדָה'], 'בִּזְמַן רְתִיחָה הַטֶּמְפֶּרָטוּרָה נִשְׁאֲרָה 100.', 1],
    ['בִּשְׁתֵּי צַלָּחוֹת שָׁווֹת יֵשׁ אוֹתָהּ כַּמּוּת מַיִם: אַחַת בַּשֶּׁמֶשׁ וְאַחַת בַּצֵּל. מָה בּוֹדְקִים?', 'אֵיךְ הַחֹם מַשְׁפִּיעַ', ['אֵיךְ גֹּדֶל הַצַּלַּחַת מַשְׁפִּיעַ', 'אֵיךְ כַּמּוּת הַמַּיִם מַשְׁפִּיעָה'], 'רַק הַמָּקוֹם שׁוֹנֶה. הַצַּלַּחַת וְהַכַּמּוּת שָׁווֹת.'],
    ['מָזַגְנוּ מַיִם לִשְׁתֵּי צַלָּחוֹת שָׁווֹת. בַּשֶּׁמֶשׁ נִשְׁאֲרוּ 20 מִילִילִיטֶר, וּבַצֵּל 60. מָה הַמַּסְקָנָה?', 'בַּשֶּׁמֶשׁ הַמַּיִם הִתְאַדּוּ מַהֵר יוֹתֵר', ['בַּצֵּל הַמַּיִם הִתְאַדּוּ מַהֵר יוֹתֵר', 'בַּצֵּל לֹא הָיְתָה הִתְאַדּוּת'], 'נִשְׁאֲרוּ פָּחוֹת מַיִם, כְּלוֹמַר הִתְאַדּוּ יוֹתֵר.'],
    ['אֵיזֶה מִשְׁפָּט הוּא הַשְׁעָרָה?', 'נִרְאֶה לִי שֶׁהַקֶּרַח יֻתַּךְ מַהֵר', ['הַקֶּרַח הֻתַּךְ אַחֲרֵי 12 דַּקּוֹת', 'מָדַדְנוּ בַּחֶדֶר 25 מַעֲלוֹת'], 'הַשְׁעָרָה הִיא תְּשׁוּבָה אֶפְשָׁרִית לִפְנֵי הַבְּדִיקָה.'],
    ['שַׁעֲוָה נוֹזֶלֶת שֶׁהִתְקָרְרָה וְנַעֲשְׂתָה קָשָׁה עָבְרָה…', 'הִתְמַצְּקוּת', ['הִתְאַדּוּת', 'הַתָּכָה'], 'גַּם חֳמָרִים אֲחֵרִים, לֹא רַק מַיִם, מְשַׁנִּים מַצַּב צְבִירָה.']];
  B.air1 = [
    ['בֵּין שְׁנֵי יְלָדִים בַּחֶדֶר אֵין שׁוּם דָּבָר.', false, 'יֵשׁ בֵּינֵיהֶם אֲוִיר. הוּא חֹמֶר שֶׁלֹּא רוֹאִים.'],
    ['הוֹפְכִים כּוֹס "רֵיקָה" וּמַכְנִיסִים יָשָׁר לְמַיִם. הַמַּיִם לֹא מְמַלְּאִים אוֹתָהּ. לָמָּה?', 'הָאֲוִיר תּוֹפֵס מָקוֹם', ['הַכּוֹס כְּבֵדָה מִדַּי', 'הַמַּיִם קַרִּים מִדַּי'], 'לָאֲוִיר יֵשׁ נֶפַח.'],
    ['שׁוֹקְלִים כַּדּוּר רַךְ, מְנַפְּחִים אוֹתוֹ חָזָק וְשׁוֹקְלִים שׁוּב. מָה יִקְרֶה?', 'הַמִּשְׁקָל יִגְדַּל מְעַט', ['הַמִּשְׁקָל יִקְטַן', 'הַמִּשְׁקָל יִהְיֶה אֶפֶס'], 'הוֹסַפְנוּ אֲוִיר, וְלָאֲוִיר יֵשׁ מִשְׁקָל.'],
    ['לָמָּה הָאֲוִיר הוּא חֹמֶר?', 'יֵשׁ לוֹ נֶפַח וּמִשְׁקָל', ['הוּא שָׁקוּף', 'הוּא נִמְצָא בַּחוּץ'], 'כָּל מָה שֶׁיֵּשׁ לוֹ נֶפַח וּמִשְׁקָל הוּא חֹמֶר.'],
    ['אֵיזֶה גַּז הוּא הֲכִי הַרְבֵּה בָּאֲוִיר?', 'חַנְקָן', ['חַמְצָן', 'פַּחְמָן דּוּ־חַמְצָנִי'], 'בְּעֵרֶךְ 78 מִתּוֹךְ 100 חֲלָקִים שֶׁל אֲוִיר יָבֵשׁ הֵם חַנְקָן.'],
    ['רֹב הָאֲוִיר הוּא חַמְצָן.', false, 'חַמְצָן הוּא בְּעֵרֶךְ חֲמִישִׁית. רֹב הָאֲוִיר הוּא חַנְקָן.'],
    ['אֵיזֶה גַּז מֵהָאֲוִיר אֲנַחְנוּ צְרִיכִים בִּנְשִׁימָה?', 'חַמְצָן', ['חַנְקָן', 'פַּחְמָן דּוּ־חַמְצָנִי'], 'הַגּוּף מִשְׁתַּמֵּשׁ בַּחַמְצָן כְּדֵי לִחְיוֹת.'],
    ['הָאֲוִיר הוּא…', 'תַּעֲרֹבֶת שֶׁל גַּזִּים', ['גַּז אֶחָד בִּלְבַד', 'נוֹזֵל שָׁקוּף'], 'יֵשׁ בּוֹ חַנְקָן, חַמְצָן, פַּחְמָן דּוּ־חַמְצָנִי, אֵדֵי מַיִם וְעוֹד.'],
    ['אֵיךְ קוֹרְאִים לְמַעֲטֶפֶת הָאֲוִיר שֶׁל כַּדּוּר הָאָרֶץ?', 'אַטְמוֹסְפֵרָה', ['הִידְרוֹסְפֵרָה', 'קַרְחוֹן'], 'הָאַטְמוֹסְפֵרָה עוֹטֶפֶת אֶת כָּל כַּדּוּר הָאָרֶץ.'],
    ['מְכַסִּים נֵר בּוֹעֵר בְּצִנְצֶנֶת. מָה יִקְרֶה?', 'הַנֵּר יִכְבֶּה אַחֲרֵי זְמַן קָצָר', ['הַנֵּר יִבְעַר חָזָק יוֹתֵר', 'הַנֵּר יִבְעַר לָעַד'], 'הַבְּעֵרָה צְרִיכָה חַמְצָן, וְאֵין כְּנִיסָה שֶׁל אֲוִיר חָדָשׁ.'],
    ['לְמָה נָחוּץ חַמְצָן לִמְדוּרָה?', 'לִבְעֵרָה', ['לְכִבּוּי', 'לְקֵרוּר'], 'בְּלִי חַמְצָן הָאֵשׁ נִכְבֵּית.'],
    ['לָמָּה שְׂמִיכַת צֶמֶר שׁוֹמֶרֶת עַל חֹם?', 'הָאֲוִיר הַכָּלוּא בָּהּ מְבוֹדֵד', ['הִיא מְיַצֶּרֶת חֹם בְּעַצְמָהּ', 'אֵין בָּהּ בִּכְלָל אֲוִיר'], 'חֹם עוֹבֵר לְאַט דֶּרֶךְ אֲוִיר כָּלוּא.'],
    ['מָה יֵשׁ בֵּין שְׁתֵּי הַזְּכוּכִיּוֹת בְּחַלּוֹן כָּפוּל?', 'אֲוִיר', ['מַיִם', 'דֶּבֶק'], 'הַשִּׁכְבָה מְאִטָּה אֶת מַעֲבַר הַחֹם.'],
    ['שַׂמְנוּ בָּלוֹן עַל פִּי בַּקְבּוּק וְחִמַּמְנוּ. הַבָּלוֹן הִתְנַפֵּחַ קְצָת. לָמָּה?', 'אֲוִיר חַם מִתְפַּשֵּׁט', ['נִכְנַס אֲוִיר מִבַּחוּץ', 'הַזְּכוּכִית הִתְכַּוְּצָה'], 'הָאֲוִיר הֶחָם תּוֹפֵס נֶפַח גָּדוֹל יוֹתֵר.'],
    ['לְמָה מְשַׁמֶּשֶׁת מַשְׁאֵבַת אוֹפַנַּיִם?', 'לִדְחֹס אֲוִיר', ['לְהוֹצִיא מַיִם', 'לְחַמֵּם אֶת הַגַּלְגַּל'], 'אֶפְשָׁר לִדְחֹס הַרְבֵּה אֲוִיר לְנֶפַח קָטָן.'],
    ['בְּאֵיזֶה מַכְשִׁיר מוֹדְדִים אֶת מְהִירוּת הָרוּחַ?', 'מַד רוּחַ', ['מַד גֶּשֶׁם', 'מַד־טֶמְפֶּרָטוּרָה'], 'רוּחַ הִיא אֲוִיר בִּתְנוּעָה.'],
    ['בְּאֵיזֶה מַכְשִׁיר מוֹדְדִים כַּמָּה גֶּשֶׁם יָרַד?', 'מַד גֶּשֶׁם', ['מַד רוּחַ', 'מֹאזְנַיִם'], 'הַגֶּשֶׁם נֶאֱסָף בַּכְּלִי, וְקוֹרְאִים אֶת הַגֹּבַהּ.'],
    ['רוּחַ הִיא אֲוִיר שֶׁנָּע.', true, 'אֲנַחְנוּ מַרְגִּישִׁים אֶת הָאֲוִיר כְּשֶׁהוּא נָע.'],
    ['בְּאֵיזֶה יוֹם יָרַד הֲכִי הַרְבֵּה גֶּשֶׁם?', 'שְׁלִישִׁי', ['רִאשׁוֹן', 'שֵׁנִי', 'רְבִיעִי'], '25 הוּא הַמִּסְפָּר הַגָּדוֹל בְּעַמּוּדַת הַגֶּשֶׁם.', 1],
    ['מָה רוֹאִים בַּטַּבְלָה?', 'בַּיּוֹם הֲכִי קַר יָרַד הֲכִי הַרְבֵּה גֶּשֶׁם', ['בַּיּוֹם הֲכִי חַם יָרַד הֲכִי הַרְבֵּה גֶּשֶׁם', 'בְּכָל יוֹם יָרַד גֶּשֶׁם'], 'בְּיוֹם שְׁלִישִׁי: 11 מַעֲלוֹת וְ־25 מִילִימֶטְרִים.', 1],
    ['הַאִם הַטַּבְלָה מַסְפִּיקָה כְּדֵי לָדַעַת מָה יִהְיֶה בְּעוֹד שָׁנָה?', 'לֹא, יֵשׁ מְעַט מִדַּי נְתוּנִים', ['כֵּן, מֶזֶג הָאֲוִיר לֹא מִשְׁתַּנֶּה'], 'מַסְקָנָה צְרִיכָה לְהַתְאִים לְכַמּוּת הַנְּתוּנִים.', 1],
    ['לָמָּה מוֹדְדִים אֶת הַטֶּמְפֶּרָטוּרָה בְּמַכְשִׁיר וְלֹא לְפִי הַתְּחוּשָׁה?', 'כָּל אֶחָד מַרְגִּישׁ אַחֶרֶת', ['הַמַּכְשִׁיר יָפֶה יוֹתֵר', 'לִבְנֵי אָדָם אֵין תְּחוּשָׁה'], 'הַמַּכְשִׁיר נוֹתֵן מִסְפָּר שֶׁכֻּלָּם יְכוֹלִים לְהַשְׁווֹת.'],
    ['מְכַסִּים שְׁנֵי נֵרוֹת זֵהִים: אֶחָד בְּצִנְצֶנֶת גְּדוֹלָה וְאֶחָד בִּקְטַנָּה. מָה הַהַשְׁעָרָה?', 'בַּגְּדוֹלָה הַנֵּר יִבְעַר יוֹתֵר זְמַן', ['בַּקְּטַנָּה הַנֵּר יִבְעַר יוֹתֵר זְמַן', 'שְׁנֵי הַנֵּרוֹת לֹא יִכְבּוּ'], 'בַּצִּנְצֶנֶת הַגְּדוֹלָה יֵשׁ יוֹתֵר חַמְצָן.'],
    ['בּוֹדְקִים כַּמָּה זְמַן בּוֹעֵר נֵר בְּצִנְצֶנֶת גְּדוֹלָה וּבִקְטַנָּה. מָה מְשַׁנִּים?', 'גֹּדֶל הַצִּנְצֶנֶת', ['סוּג הַנֵּר', 'גֹּדֶל הַנֵּר'], 'מְשַׁנִּים רַק גּוֹרֵם אֶחָד.'],
    ['לְכָל אֲוִיר יֵשׁ רֵיחַ.', false, 'אֲוִיר נָקִי הוּא חֲסַר רֵיחַ וַחֲסַר צֶבַע.'],
    ['מָה יֵשׁ בָּאֲוִיר שֶׁסְּבִיבֵנוּ?', 'תַּעֲרֹבֶת שֶׁל כַּמָּה גַּזִּים', ['רַק חַמְצָן וְלֹא שׁוּם גַּז אַחֵר', 'רַק אֵדֵי מַיִם'], 'בָּאֲוִיר יֵשׁ חַנְקָן, חַמְצָן, פַּחְמָן דּוּ־חַמְצָנִי וְעוֹד.']];
  B.air2 = [
    ['מָה נוֹצָר בִּשְׂרֵפַת בֶּנְזִין בַּמְּכוֹנִית?', 'גַּזִּים מְזַהֲמִים', ['חַמְצָן נָקִי', 'מַיִם בִּלְבַד'], 'הַגַּזִּים יוֹצְאִים מִן הַמַּפְלֵט אֶל הָאֲוִיר.'],
    ['מִי מֵאֵלֶּה הוּא חֹמֶר דֶּלֶק?', 'פֶּחָם', ['חוֹל', 'מַיִם', 'בַּרְזֶל'], 'שׂוֹרְפִים פֶּחָם כְּדֵי לְקַבֵּל חֹם.'],
    ['אֵיזוֹ תּוֹעֶלֶת יֵשׁ בִּשְׂרֵפַת חָמְרֵי דֶּלֶק?', 'הֲפָקַת חַשְׁמַל', ['נִקּוּי הָאֲוִיר', 'יְרִידַת גֶּשֶׁם'], 'מֵהַחֹם שֶׁל הַשְּׂרֵפָה מְפִיקִים חַשְׁמַל. יֵשׁ תּוֹעֶלֶת, וְיֵשׁ גַּם מְחִיר לַסְּבִיבָה.'],
    ['מַהוּ הַמְּחִיר הַסְּבִיבָתִי שֶׁל שְׂרֵפַת חָמְרֵי דֶּלֶק?', 'זִהוּם אֲוִיר', ['תּוֹסֶפֶת חַמְצָן', 'יוֹתֵר עֵצִים'], 'נִפְלָטִים פִּיחַ, אָבָק וְגַזִּים.'],
    ['אֵיזוֹ דֶּרֶךְ לְבֵית הַסֵּפֶר לֹא מְזַהֶמֶת אֶת הָאֲוִיר?', 'הֲלִיכָה בָּרֶגֶל', ['מְכוֹנִית פְּרָטִית', 'אוֹפְנוֹעַ'], 'בַּהֲלִיכָה לֹא שׂוֹרְפִים דֶּלֶק.'],
    ['לָמָּה אוֹטוֹבּוּס מָלֵא עָדִיף עַל 40 מְכוֹנִיּוֹת?', 'פָּחוֹת דֶּלֶק לְכָל נוֹסֵעַ', ['הוּא לֹא מְזַהֵם בִּכְלָל', 'הוּא קָטָן יוֹתֵר'], 'מָנוֹעַ אֶחָד בִּמְקוֹם 40 מְנוֹעִים.'],
    ['כִּבּוּי אוֹר בְּחֶדֶר רֵיק עוֹזֵר גַּם לָאֲוִיר.', true, 'חֵלֶק גָּדוֹל מֵהַחַשְׁמַל מוּפָק מִשְּׂרֵפַת דֶּלֶק.'],
    ['זִהוּם אֲוִיר עָלוּל לְהַזִּיק לִבְרִיאוּת.', true, 'הוּא עָלוּל לִפְגֹּעַ בִּנְשִׁימָה.'],
    ['אִם לֹא רוֹאִים עָשָׁן, הָאֲוִיר בְּוַדַּאי נָקִי.', false, 'יֵשׁ גַּזִּים מְזַהֲמִים שֶׁלֹּא רוֹאִים.'],
    ['אֵיזֶה גַּז שֶׁנִּפְלָט מִשְּׂרֵפַת דֶּלֶק גּוֹרֵם לְהִתְחַמְּמוּת?', 'פַּחְמָן דּוּ־חַמְצָנִי', ['חַמְצָן', 'חַנְקָן'], 'הוּא לוֹכֵד חֹם בָּאַטְמוֹסְפֵרָה.'],
    ['מָה קָרָה לַטֶּמְפֶּרָטוּרָה הַמְּמֻצַּעַת שֶׁל כַּדּוּר הָאָרֶץ בְּמֵאָה הַשָּׁנִים הָאַחֲרוֹנוֹת?', 'הִיא עָלְתָה', ['הִיא יָרְדָה', 'הִיא לֹא הִשְׁתַּנְּתָה'], 'מְדִידוֹת מִכָּל הָעוֹלָם מַרְאוֹת עֲלִיָּה.'],
    ['הִתְחַמְּמוּת כַּדּוּר הָאָרֶץ עֲלוּלָה לִגְרֹם לְ…', 'הַתָּכַת קַרְחוֹנִים', ['תּוֹסֶפֶת קַרְחוֹנִים', 'עֲלִיַּת כַּמּוּת הַחַמְצָן'], 'חֹם מֵתִיךְ קֶרַח.'],
    ['יוֹם קַר אֶחָד בַּחֹרֶף מוֹכִיחַ שֶׁאֵין הִתְחַמְּמוּת.', false, 'אַקְלִים בּוֹדְקִים לְפִי שָׁנִים רַבּוֹת, לֹא לְפִי יוֹם אֶחָד.'],
    ['מָה מֵנִיעַ מִפְרָשִׂית?', 'רוּחַ', ['בֶּנְזִין', 'חַשְׁמַל'], 'זֶה שִׁמּוּשׁ בָּאֲוִיר בְּלִי לִשְׂרֹף דֶּלֶק.'],
    ['לָמָּה כַּדּוּר פּוֹרֵחַ עוֹלֶה?', 'הָאֲוִיר הַחַם שֶׁבּוֹ קַל', ['אֵין בּוֹ בִּכְלָל אֲוִיר', 'הוּא מָלֵא בְּמַיִם'], 'אֲוִיר חַם מִתְפַּשֵּׁט, וְלָכֵן הוּא קַל יוֹתֵר.'],
    ['אֵיזוֹ פְּעֻלָּה מַקְטִינָה זִהוּם אֲוִיר?', 'נְסִיעָה בְּרַכֶּבֶת', ['הַשְׁאָרַת מָנוֹעַ דּוֹלֵק', 'שְׂרֵפַת אַשְׁפָּה בֶּחָצֵר'], 'רַכֶּבֶת מַסִּיעָה הַרְבֵּה אֲנָשִׁים יַחַד.'],
    ['שְׂרֵפַת פְּסֹלֶת בֶּחָצֵר הִיא דֶּרֶךְ טוֹבָה לִשְׁמֹר עַל הַסְּבִיבָה.', false, 'הַבְּעֵרָה פּוֹלֶטֶת עָשָׁן וַחֳמָרִים רְעִילִים.'],
    ['מָה נִשְׁאָר אַחֲרֵי שֶׁשָּׂרַפְנוּ עֵץ בִּמְדוּרָה?', 'אֵפֶר', ['קֶרַח', 'עֵץ חָדָשׁ'], 'הָעֵץ הָפַךְ לַחֳמָרִים אֲחֵרִים: אֵפֶר, גַּזִּים וְעָשָׁן.'],
    ['אֵיזוֹ דֶּרֶךְ פּוֹלֶטֶת הֲכִי הַרְבֵּה?', 'מְכוֹנִית פְּרָטִית', ['אוֹטוֹבּוּס', 'אוֹפַנַּיִם', 'הֲלִיכָה'], '600 הוּא הַמִּסְפָּר הַגָּדוֹל בַּטַּבְלָה.', 1],
    ['פִּי כַּמָּה פּוֹלֶטֶת הַמְּכוֹנִית יוֹתֵר מֵהָאוֹטוֹבּוּס?', 'פִּי 6', ['פִּי 2', 'פִּי 5', 'פִּי 500'], '600 לְחַלֵּק לְ־100 הֵם 6.', 1],
    ['אִם שְׁלוֹשָׁה יְלָדִים יִסְעוּ יַחַד בַּמְּכוֹנִית, מָה יִקְרֶה לַפְּלִיטָה לְכָל יֶלֶד?', 'תִּקְטַן', ['תִּגְדַּל', 'לֹא תִּשְׁתַּנֶּה'], 'אוֹתָהּ נְסִיעָה מִתְחַלֶּקֶת בֵּין יוֹתֵר יְלָדִים.', 1],
    ['אֵיזֶה מִשְׁפָּט נִשְׁעָן עַל עֻבְדָּה שֶׁאֶפְשָׁר לִבְדֹּק?', 'הֲלִיכָה טוֹבָה, כִּי אֵין בָּהּ עָשָׁן', ['הֲלִיכָה טוֹבָה, כִּי כָּכָה', 'הֲלִיכָה טוֹבָה, כִּי אֲנִי אוֹהֶבֶת'], 'אֶת הֶעָשָׁן אֶפְשָׁר לִבְדֹּק. "כָּכָה" וְ"אֲנִי אוֹהֶבֶת" אֵינָם רְאָיָה.'],
    ['אֵיזוֹ שְׁאֵלָה הִיא מַדָּעִית?', 'כַּמָּה פִּיחַ יֵשׁ לְיַד הַכְּבִישׁ?', ['אֵיזֶה רֶכֶב הוּא הֲכִי יָפֶה?', 'אֵיזֶה צֶבַע הֲכִי נֶחְמָד?'], 'אֶת כַּמּוּת הַפִּיחַ אֶפְשָׁר לִמְדֹּד.'],
    ['תָּלוּ כַּרְטִיס דָּבִיק לְיַד כְּבִישׁ, וְכַרְטִיס זֵהֶה בַּיַּעַר. מָה צָרִיךְ לִהְיוֹת שָׁוֶה?', 'הַזְּמַן שֶׁהֵם תְּלוּיִים', ['הַמָּקוֹם שֶׁבּוֹ תָּלוּ', 'כַּמּוּת הָאָבָק'], 'מַשְׁוִים בֵּין מְקוֹמוֹת, וְלָכֵן כָּל הַשְּׁאָר שָׁוֶה.'],
    ['אֲוִיר נָקִי חָשׁוּב לָאָדָם, לִצְמָחִים וּלְבַעֲלֵי חַיִּים.', true, 'כֻּלָּם נוֹשְׁמִים.']];
  B.tech1 = [
    ['בְּמָה עוֹסֶקֶת הַטֶּכְנוֹלוֹגְיָה?', 'בְּפִתְרוֹן בְּעָיוֹת וּצְרָכִים', ['רַק בְּבִנְיַת מַחְשְׁבִים', 'רַק בְּמַכְשִׁירֵי חַשְׁמַל'], 'גַּם כַּפִּית וְגַם קַסְדָּה הֵן פִּתְרוֹן טֶכְנוֹלוֹגִי.'],
    ['מַזְלֵג הוּא מוּצָר טֶכְנוֹלוֹגִי.', true, 'אָדָם תִּכְנֵן אוֹתוֹ כְּדֵי לַעֲנוֹת עַל צֹרֶךְ.'],
    ['רַק מַכְשִׁיר שֶׁיֵּשׁ בּוֹ חַשְׁמַל הוּא טֶכְנוֹלוֹגְיָה.', false, 'גַּם עִפָּרוֹן, רוֹכְסָן וּמִטְרִיָּה הֵם טֶכְנוֹלוֹגְיָה.'],
    ['מָה מֵאֵלֶּה מַעֲשֵׂה יְדֵי אָדָם?', 'גֶּשֶׁר', ['הַר', 'נַחַל', 'עָנָן'], 'הַגֶּשֶׁר נִבְנָה כְּדֵי לַעֲבֹר מִצַּד לְצַד.'],
    ['מָה מֵאֵלֶּה אֵינוֹ מַעֲשֵׂה יְדֵי אָדָם?', 'קוּרֵי עַכָּבִישׁ', ['סֻלַּם עֵץ', 'כּוֹס זְכוּכִית', 'חַלּוֹן'], 'אֶת הַקּוּרִים טוֹוֶה הָעַכָּבִישׁ.'],
    ['הַצֹּרֶךְ: לִשְׁמֹר עַל מָזוֹן קַר בַּטִּיּוּל. מָה הַפִּתְרוֹן הַמַּתְאִים?', 'צֵידָנִית', ['סַל קַשׁ', 'שַׂקִּית נְיָר'], 'הַצֵּידָנִית עֲשׂוּיָה מֵחֹמֶר מְבוֹדֵד.'],
    ['הַבְּעָיָה: מַיִם מְטַפְטְפִים עָלֵינוּ בַּגֶּשֶׁם. מָה הַפִּתְרוֹן?', 'מִטְרִיָּה', ['פַּנָּס', 'מְסַלְסֵל', 'מַאֲוְרֵר'], 'הַמִּטְרִיָּה עוֹצֶרֶת אֶת הַגֶּשֶׁם.'],
    ['לְבַקְבּוּק טִיּוּלִים: אֵיזוֹ דְּרִישָׁה הִיא הֶכְרֵחִית?', 'שֶׁלֹּא יִדְלֹף', ['שֶׁיִּהְיֶה בּוֹ צִיּוּר', 'שֶׁיִּהְיֶה סָגֹל'], 'בְּלִי זֶה הַמּוּצָר לֹא מְמַלֵּא אֶת תַּפְקִידוֹ.'],
    ['לְקַסְדַּת אוֹפַנַּיִם: אֵיזוֹ דְּרִישָׁה אֵינָהּ הֶכְרֵחִית?', 'שֶׁיִּהְיוּ עָלֶיהָ מַדְבֵּקוֹת', ['שֶׁתָּגֵן עַל הָרֹאשׁ', 'שֶׁתַּתְאִים לְגֹדֶל הָרֹאשׁ'], 'הַמַּדְבֵּקוֹת רְצוּיוֹת, אֲבָל הַהֲגָנָה הֶכְרֵחִית.'],
    ['מָה סֵדֶר הָעֲבוֹדָה בְּפִתְרוֹן בְּעָיָה?', ['מַגְדִּירִים אֶת הַבְּעָיָה', 'מַעֲלִים רַעְיוֹנוֹת', 'בּוֹחֲרִים פִּתְרוֹן', 'בּוֹנִים דֶּגֶם', 'בּוֹדְקִים וּמְשַׁפְּרִים'], 'אֶפְשָׁר גַּם לַחֲזֹר אֲחוֹרָה וּלְתַקֵּן.'],
    ['בָּנִינוּ דֶּגֶם, וְהוּא נִשְׁבַּר בַּבְּדִיקָה. מָה עוֹשִׂים?', 'מְבָרְרִים לָמָּה וּמְשַׁפְּרִים', ['מַפְסִיקִים', 'אוֹמְרִים שֶׁהוּא מַצְלִיחַ'], 'כִּשָּׁלוֹן בִּבְדִיקָה נוֹתֵן מֵידָע לְשִׁפּוּר.'],
    ['מֵאֵיזֶה חֹמֶר כְּדַאי לִבְנוֹת מְעִיל גֶּשֶׁם?', 'בַּד אָטוּם לְמַיִם', ['נְיָר', 'צֶמֶר גֶּפֶן'], 'תְּכוּנַת הַחֹמֶר צְרִיכָה לְהַתְאִים לַדְּרִישָׁה.'],
    ['מֵאֵיזֶה חֹמֶר כְּדַאי לְהָכִין יָדִית שֶׁל סִיר?', 'עֵץ', ['נְחֹשֶׁת', 'בַּרְזֶל'], 'עֵץ לֹא מוֹלִיךְ חֹם הֵיטֵב. כָּךְ לֹא נִכְוִים.'],
    ['לְאֵיזֶה צֹרֶךְ עוֹנֶה כִּסֵּא גַּלְגַּלִּים?', 'לָנוּעַ', ['לִשְׁמֹר מָזוֹן', 'לְהָאִיר'], 'הוּא עוֹזֵר לְמִי שֶׁמִּתְקַשֶּׁה לָלֶכֶת.'],
    ['לַבְּעָיָה אַחַת יֵשׁ תָּמִיד רַק פִּתְרוֹן אֶחָד.', false, 'אֶפְשָׁר לְהַגִּיעַ לְבֵית הַסֵּפֶר בְּאוֹפַנַּיִם, בְּאוֹטוֹבּוּס אוֹ בָּרֶגֶל.'],
    ['אֵיךְ הַטֶּלֶסְקוֹפּ עוֹזֵר לַמַּדָּע?', 'רוֹאִים בּוֹ כּוֹכָבִים רְחוֹקִים', ['הוּא מוֹדֵד מִשְׁקָל שֶׁל כּוֹכָבִים', 'הוּא מְחַמֵּם אֶת הַיָּרֵחַ'], 'טֶכְנוֹלוֹגְיָה עוֹזֶרֶת לַמַּדָּע, וְהַמַּדָּע עוֹזֵר לַטֶּכְנוֹלוֹגְיָה.'],
    ['מָה כְּדַאי לִשְׁקֹל כְּשֶׁבּוֹחֲרִים מוּצָר?', 'בְּטִיחוּת, מְחִיר וְנוֹחוּת', ['רַק אֶת הַצֶּבַע שֶׁל הַמּוּצָר', 'רַק מָה שֶׁיֵּשׁ לַחֲבֵרִים'], 'כַּמָּה שִׁקּוּלִים יַחַד עוֹזְרִים לְהַחְלִיט.'],
    ['חֹשֶׁךְ בַּחֶדֶר, וּמַדְלִיקִים מְנוֹרָה. מָה כָּאן הַבְּעָיָה?', 'הַבְּעָיָה הִיא הַחֹשֶׁךְ', ['הַבְּעָיָה הִיא הַמְּנוֹרָה'], 'פִּתְרוֹן הוּא מָה שֶׁהָאָדָם מְפַתֵּחַ כְּדֵי לַעֲנוֹת עַל צֹרֶךְ.'],
    ['דְּרִישָׁה הֶכְרֵחִית: עָמִיד לְמַיִם. אֵיזֶה תִּיק נִפְסָל?', 'ג', ['א', 'ב'], 'בְּתִיק ג\' כָּתוּב "לֹא".', 1],
    ['צָרִיךְ תִּיק עָמִיד לְמַיִם וְקַל מִקִּילוֹגְרָם אֶחָד. מָה בּוֹחֲרִים?', 'א', ['ב', 'ג'], 'תִּיק א\' עָמִיד לְמַיִם וְשׁוֹקֵל 900 גְּרָם.', 1],
    ['צָרִיךְ תִּיק עָמִיד לְמַיִם בְּעַד 100 שְׁקָלִים. מָה בּוֹחֲרִים?', 'ב', ['א', 'ג'], 'הַבְּחִירָה מִשְׁתַּנָּה לְפִי הַדְּרִישׁוֹת.', 1],
    ['בּוֹדְקִים אֵיזוֹ אֲרִיזָה מְגִנָּה עַל בֵּיצָה בִּנְפִילָה. מָה צָרִיךְ לִהְיוֹת שָׁוֶה?', 'גֹּבַהּ הַנְּפִילָה', ['סוּג הָאֲרִיזָה', 'כַּמָּה בֵּיצִים נִשְׁבְּרוּ'], 'מְשַׁנִּים רַק אֶת הָאֲרִיזָה, וְכָךְ הַבְּדִיקָה הוֹגֶנֶת.'],
    ['מַשְׁקֶה קַר אַחֲרֵי שָׁעָה: בְּבַקְבּוּק עָטוּף צֶמֶר 8 מַעֲלוֹת, בְּלִי צֶמֶר 17. מָה הַמַּסְקָנָה?', 'הַצֶּמֶר שׁוֹמֵר עַל הַקֹּר', ['הַצֶּמֶר מְחַמֵּם אֶת הַמַּשְׁקֶה', 'אֵין הֶבְדֵּל בֵּינֵיהֶם'], 'הַצֶּמֶר מְבוֹדֵד וּמֵאֵט כְּנִיסַת חֹם.'],
    ['לַטֶּכְנוֹלוֹגְיָה יֵשׁ רַק יִתְרוֹנוֹת.', false, 'מְכוֹנִית עוֹזֶרֶת לָנוּ לְהַגִּיעַ, אֲבָל גַּם מְזַהֶמֶת אֲוִיר.'],
    ['מָה בָּא רִאשׁוֹן בְּתַהֲלִיךְ שֶׁל פִּתְרוֹן טֶכְנוֹלוֹגִי?', 'זִהוּי הַצֹּרֶךְ', ['בְּנִיַּת הַמּוּצָר', 'בְּדִיקַת הַמּוּצָר'], 'קֹדֶם מְבִינִים מָה צְרִיכִים.']];
  B.tech2 = [
    ['מַהִי מַעֲרֶכֶת טֶכְנוֹלוֹגִית?', 'חֲלָקִים שֶׁפּוֹעֲלִים יַחַד', ['כָּל דָּבָר שֶׁיֵּשׁ בַּטֶּבַע', 'רְכִיב אֶחָד לְבַדּוֹ'], 'חָשׁוּב שֶׁיִּהְיֶה תֵּאוּם בֵּין הָרְכִיבִים.'],
    ['מָה מֵאֵלֶּה הוּא מַעֲרֶכֶת טֶכְנוֹלוֹגִית?', 'אוֹפַנַּיִם', ['אֶבֶן', 'עֵץ', 'עָנָן'], 'לָאוֹפַנַּיִם רְכִיבִים רַבִּים שֶׁפּוֹעֲלִים בְּתֵאוּם.'],
    ['מְהַדֵּק סִכּוֹת אֵינוֹ מַעֲרֶכֶת, כִּי אֵין בּוֹ חַשְׁמַל.', false, 'יֵשׁ בּוֹ יָדִית, קְפִיץ וְסִכּוֹת שֶׁפּוֹעֲלִים יַחַד.'],
    ['מָה הַמַּטָּרָה שֶׁל מְהַדֵּק סִכּוֹת?', 'לְחַבֵּר דַּפִּים', ['לְחַדֵּד עִפָּרוֹן', 'לַחְתֹּךְ נְיָר'], 'כָּל הָרְכִיבִים פּוֹעֲלִים לְמַעַן הַמַּטָּרָה הַזֹּאת.'],
    ['מָה תַּפְקִיד הַלַּהַב בִּמְחַדֵּד?', 'לְקַלֵּף אֶת הָעֵץ', ['לְהַחֲזִיק אֶת הַפְּסֹלֶת', 'לִמְחֹק'], 'הַלַּהַב הַחַד מְקַלֵּף שִׁכְבָה דַּקָּה.'],
    ['מָה תַּפְקִיד הַקֻּפְסָה שֶׁל הַמְּחַדֵּד?', 'לֶאֱסֹף אֶת הַקְּלִפּוֹת', ['לְקַלֵּף אֶת הָעֵץ', 'לְסוֹבֵב אֶת הָעִפָּרוֹן'], 'לְכָל רְכִיב תַּפְקִיד.'],
    ['מָה תַּפְקִיד הַבַּד בַּמִּטְרִיָּה?', 'לַעֲצֹר אֶת הַגֶּשֶׁם', ['לִפְתֹּחַ אֶת הַמִּטְרִיָּה', 'לְהַחֲזִיק בַּיָּד'], 'הַבַּד עָמִיד לְמַיִם.'],
    ['מָה תַּפְקִיד הַמּוֹטוֹת הַדַּקִּים בַּמִּטְרִיָּה?', 'לִמְתֹּחַ אֶת הַבַּד', ['לִסְפֹּג אֶת הַמַּיִם', 'לְצַלְצֵל בַּפַּעֲמוֹן'], 'בִּלְעֲדֵיהֶם הַבַּד יִפֹּל.'],
    ['מָה תַּפְקִיד הַבְּלָמִים בָּאוֹפַנַּיִם?', 'לְהָאֵט וְלַעֲצֹר', ['לְהַגְבִּיר מְהִירוּת', 'לְהָאִיר'], 'הַבְּלָמִים לוֹחֲצִים וּמְאִטִּים אֶת הַגַּלְגַּל.'],
    ['מָה תַּפְקִיד הַדַּוְשׁוֹת בָּאוֹפַנַּיִם?', 'לְסוֹבֵב אֶת הַשַּׁרְשֶׁרֶת', ['לְכַוֵּן יָמִינָה וּשְׂמֹאלָה', 'לַעֲצֹר אֶת הַגַּלְגַּל'], 'הָרַגְלַיִם מְסוֹבְבוֹת אֶת הַדַּוְשׁוֹת.'],
    ['מָה תַּפְקִיד הַכִּידוֹן בָּאוֹפַנַּיִם?', 'לְכַוֵּן אֶת הַנְּסִיעָה', ['לְסוֹבֵב אֶת הַשַּׁרְשֶׁרֶת', 'לְנַפֵּחַ צְמִיגִים'], 'מְסוֹבְבִים אֶת הַכִּידוֹן, וְהַגַּלְגַּל הַקִּדְמִי פּוֹנֶה.'],
    ['מָה הַסֵּדֶר כְּשֶׁמַּתְחִילִים לִרְכֹּב?', ['הָרֶגֶל לוֹחֶצֶת עַל הַדַּוְשָׁה', 'הַשַּׁרְשֶׁרֶת נָעָה', 'הַגַּלְגַּל הָאֲחוֹרִי מִסְתּוֹבֵב', 'הָאוֹפַנַּיִם מִתְקַדְּמִים'], 'כָּל רְכִיב מֵנִיעַ אֶת הַבָּא אַחֲרָיו.'],
    ['אִם רְכִיב חָשׁוּב אֶחָד נִשְׁבַּר, כָּל הַמַּעֲרֶכֶת עֲלוּלָה לְהַפְסִיק לִפְעֹל.', true, 'הָרְכִיבִים תְּלוּיִים זֶה בָּזֶה.'],
    ['אִם נָשִׂים אֶת כָּל חֶלְקֵי הָאוֹפַנַּיִם בַּעֲרֵמָה, יִהְיֶה אֶפְשָׁר לִרְכֹּב.', false, 'הָרְכִיבִים צְרִיכִים לִהְיוֹת מְחֻבָּרִים בְּסֵדֶר הַנָּכוֹן.'],
    ['בְּמָה דּוֹמָה מַעֲרֶכֶת טֶכְנוֹלוֹגִית לְמַעֲרֶכֶת בַּגּוּף?', 'בִּשְׁתֵּיהֶן חֲלָקִים פּוֹעֲלִים יַחַד', ['שְׁתֵּיהֶן מַעֲשֵׂה יְדֵי אָדָם', 'שְׁתֵּיהֶן חַיּוֹת'], 'הַהֶבְדֵּל: רַק אֶת הַטֶּכְנוֹלוֹגִית תִּכְנֵן הָאָדָם.'],
    ['מַעֲרֶכֶת הַשֶּׁלֶד וְהַשְּׁרִירִים הִיא מַעֲרֶכֶת טֶכְנוֹלוֹגִית.', false, 'זוֹ מַעֲרֶכֶת בַּגּוּף. הָאָדָם לֹא בָּנָה אוֹתָהּ.'],
    ['אֵיזֶה מוּצָר אֵינוֹ מַעֲרֶכֶת שֶׁל חֲלָקִים הַפּוֹעֲלִים יַחַד?', 'צַלַּחַת', ['מִסְפָּרַיִם', 'אוֹפַנַּיִם', 'מִטְרִיָּה'], 'הַצַּלַּחַת הִיא חֵלֶק אֶחָד, בְּלִי רְכִיבִים שֶׁנָּעִים בְּתֵאוּם.'],
    ['מָה תַּפְקִיד הַיָּדִית בִּמְעַבֵּד מָזוֹן יָדָנִי?', 'לְסוֹבֵב אֶת הַסַּכִּינִים', ['לְהַחֲזִיק אֶת הַמָּזוֹן קַר', 'לִשְׁקֹל אֶת הַמָּזוֹן'], 'הַיָּד מְסוֹבֶבֶת, וְהַסַּכִּינִים חוֹתְכִים.'],
    ['מָה תַּפְקִיד הַקְּפִיץ בִּמְהַדֵּק סִכּוֹת?', 'לִדְחֹף סִכּוֹת', ['לְחַתֵּךְ נְיָר', 'לְקַשֵּׁט'], 'כָּךְ תָּמִיד יֵשׁ סִכָּה מוּכָנָה.'],
    ['אֵיזֶה רְכִיב הֶכְרֵחִי כְּדֵי שֶׁהַגַּלְגַּל יִסְתּוֹבֵב?', 'שַׁרְשֶׁרֶת', ['פַּעֲמוֹן', 'בְּלָמִים'], 'רַק בְּלִי הַשַּׁרְשֶׁרֶת הַגַּלְגַּל לֹא הִסְתּוֹבֵב.', 1],
    ['אֵיזֶה רְכִיב קָשׁוּר לִבְטִיחוּת הָעֲצִירָה?', 'בְּלָמִים', ['שַׁרְשֶׁרֶת', 'פַּעֲמוֹן'], 'בִּלְעֲדֵיהֶם קָשֶׁה לַעֲצֹר.', 1],
    ['לָמָּה הֵסִירוּ בְּכָל פַּעַם רַק רְכִיב אֶחָד?', 'כְּדֵי לָדַעַת מָה הַתַּפְקִיד שֶׁלּוֹ', ['כִּי אֵין זְמַן', 'כִּי שְׁאָר הָרְכִיבִים לֹא חֲשׁוּבִים'], 'אִם מְסִירִים שְׁנַיִם, לֹא יוֹדְעִים מִי גָּרַם לַשִּׁנּוּי.', 1],
    ['מְכוֹנִית צַעֲצוּעַ לֹא נוֹסַעַת. מָה כְּדַאי לַעֲשׂוֹת קֹדֶם?', 'לִבְדֹּק כָּל רְכִיב', ['לְהַחְלִיף אֶת הַצֶּבַע', 'לִזְרֹק אוֹתָהּ'], 'בְּדִיקָה מְסֻדֶּרֶת מְגַלָּה אֵיפֹה הַתַּקָּלָה.'],
    ['מְכוֹנִית עִם גַּלְגַּלִּים גְּדוֹלִים נָסְעָה 90, 92, 91 סֶנְטִימֶטֶר, וְעִם קְטַנִּים 60, 61, 59. מָה הַמַּסְקָנָה?', 'הַגְּדוֹלִים הִגִּיעוּ רָחוֹק יוֹתֵר', ['הַקְּטַנִּים הִגִּיעוּ רָחוֹק יוֹתֵר', 'אֵין הֶבְדֵּל בֵּינֵיהֶם'], 'בְּכָל שָׁלוֹשׁ הַחֲזָרוֹת הַתּוֹצָאָה גְּדוֹלָה יוֹתֵר.'],
    ['מִסְפָּרַיִם: מָה מְחַבֵּר אֶת שְׁנֵי הַלְּהָבִים וּמְאַפְשֵׁר לָהֶם לָנוּעַ?', 'הַבֹּרֶג בָּאֶמְצַע', ['הַנְּיָר', 'הַצֶּבַע שֶׁל הַיָּדִית'], 'הַבֹּרֶג הוּא הַצִּיר שֶׁל הַמִּסְפָּרַיִם.']];
  B.body1 = [
    ['מָה הַסֵּדֶר מִן הַקָּטָן לַגָּדוֹל?', 'אֵיבָר, מַעֲרֶכֶת, גּוּף', ['גּוּף, אֵיבָר, מַעֲרֶכֶת', 'מַעֲרֶכֶת, אֵיבָר, גּוּף'], 'אֵיבָרִים בּוֹנִים מַעֲרֶכֶת, וּמַעֲרָכוֹת בּוֹנוֹת גּוּף.'],
    ['לְאֵיזוֹ מַעֲרֶכֶת שַׁיָּכוֹת הָעֲצָמוֹת?', 'מַעֲרֶכֶת הַשֶּׁלֶד', ['מַעֲרֶכֶת הַנְּשִׁימָה', 'מַעֲרֶכֶת הָעִכּוּל'], 'הָעֲצָמוֹת וְהַשְּׁרִירִים פּוֹעֲלִים יַחַד לִתְנוּעָה.'],
    ['לְאֵיזוֹ מַעֲרֶכֶת שַׁיָּכוֹת הָרֵאוֹת?', 'הַנְּשִׁימָה', ['הַשֶּׁלֶד וְהַשְּׁרִירִים', 'הָעִכּוּל'], 'הָרֵאוֹת קוֹלְטוֹת חַמְצָן מֵהָאֲוִיר.'],
    ['הָעוֹר הוּא אֵיבָר.', true, 'הָעוֹר הוּא אֵיבָר גָּדוֹל מְאוֹד שֶׁעוֹטֵף אֶת הַגּוּף.'],
    ['מָה תַּפְקִיד הַזֵּעָה?', 'לְקָרֵר אֶת הַגּוּף', ['לְחַמֵּם אֶת הַגּוּף', 'לַעֲזֹר לִנְשֹׁם'], 'כְּשֶׁהַזֵּעָה מִתְאַדָּה, הִיא לוֹקַחַת חֹם מֵהָעוֹר.'],
    ['הַזֵּעָה מְחַמֶּמֶת אֶת הַגּוּף, וְלָכֵן חַם לָנוּ כְּשֶׁמַּזִּיעִים.', false, 'קֹדֶם חַם לָנוּ, וְאָז הַזֵּעָה מְקָרֶרֶת.'],
    ['מֵאַיִן יוֹצֵאת הַזֵּעָה?', 'מִבַּלּוּטוֹת בָּעוֹר', ['מֵהָעֲצָמוֹת', 'מִתּוֹךְ הַשְּׁרִירִים'], 'בַּלּוּטוֹת הַזֵּעָה הֵן חֵלֶק מִמִּבְנֵה הָעוֹר.'],
    ['מָה בָּעוֹר קוֹלֵט מַגָּע וְטֶמְפֶּרָטוּרָה?', 'קוֹלְטָנֵי חִישָׁה', ['בַּלּוּטוֹת זֵעָה', 'גִּידִים'], 'הֵם קוֹלְטִים מֵידָע מֵהַסְּבִיבָה.'],
    ['אֵיךְ הָעוֹר מֵגֵן עַל הַגּוּף?', 'הוּא עוֹצֵר חַיְדַּקִּים', ['הוּא מֵזִיז אֶת הָעֲצָמוֹת', 'הוּא מְעַכֵּל מָזוֹן'], 'הָעוֹר הוּא מַעֲטֶה שָׁלֵם, וְחַיְדַּקִּים מִתְקַשִּׁים לַעֲבֹר דַּרְכּוֹ.'],
    ['לָמָּה חָשׁוּב לִשְׁטֹף פֶּצַע בְּמַיִם נְקִיִּים?', 'כְּדֵי לְהַרְחִיק חַיְדַּקִּים', ['כְּדֵי לְהוֹסִיף עוֹד זֵעָה', 'כְּדֵי לְחַזֵּק אֶת הָעֶצֶם'], 'בַּמָּקוֹם שֶׁהָעוֹר נִקְרַע הַהֲגָנָה נִפְגְּעָה.'],
    ['מַגָּע בְּכוֹס חַמָּה: אֵיזֶה תַּפְקִיד שֶׁל הָעוֹר עוֹזֵר לָנוּ לְהַרְחִיק אֶת הַיָּד?', 'קְלִיטַת מֵידָע', ['קֵרוּר הַגּוּף', 'תְּנוּעָה'], 'הָעוֹר חָשׁ אֶת הַחֹם וּמַזְהִיר אוֹתָנוּ.'],
    ['מָה עָלוּל לִקְרוֹת לָעוֹר בִּשְׁהִיָּה אֲרֻכָּה בַּשֶּׁמֶשׁ?', 'כְּוִיָּה', ['הִתְחַזְּקוּת', 'קִפָּאוֹן'], 'קְרִינַת הַשֶּׁמֶשׁ פּוֹגַעַת בָּעוֹר.'],
    ['אֵיךְ כְּדַאי לִשְׁמֹר עַל הָעוֹר בְּיוֹם קַיִץ?', 'כּוֹבַע, קְרֶם הֲגָנָה וְצֵל', ['שְׁהִיָּה בַּשֶּׁמֶשׁ בַּצָּהֳרַיִם', 'מְעִיל צֶמֶר'], 'מַגְבִּילִים אֶת הַחֲשִׂיפָה לַקְּרִינָה.'],
    ['בְּיוֹם מְעֻנָּן אִי אֶפְשָׁר לְהִשָּׂרֵף מֵהַשֶּׁמֶשׁ.', false, 'חֵלֶק מֵהַקְּרִינָה עוֹבֵר גַּם דֶּרֶךְ עֲנָנִים.'],
    ['בְּאֵילוּ שָׁעוֹת הַקְּרִינָה חֲזָקָה בְּיוֹתֵר בַּקַּיִץ?', 'בְּאֶמְצַע הַיּוֹם', ['מֻקְדָּם בַּבֹּקֶר', 'לִפְנוֹת עֶרֶב'], 'אָז הַשֶּׁמֶשׁ גְּבוֹהָה בַּשָּׁמַיִם.'],
    ['לָמָּה רוֹחֲצִים יָדַיִם בְּסַבּוֹן לִפְנֵי הָאֹכֶל?', 'כְּדֵי לְהָסִיר חַיְדַּקִּים מֵהָעוֹר', ['כְּדֵי לְקָרֵר אֶת הַיָּדַיִם', 'כְּדֵי לְהוֹסִיף קוֹלְטָנִים'], 'חַיְדַּקִּים קְטַנִּים מִכְּדֵי שֶׁנִּרְאֶה אוֹתָם.'],
    ['אֶפְשָׁר לְזַהוֹת מַפְתֵּחַ בַּתִּיק בְּלִי לְהִסְתַּכֵּל, בִּזְכוּת…', 'חוּשׁ הַמִּשּׁוּשׁ', ['חוּשׁ הַטַּעַם', 'חוּשׁ הָרֵיחַ'], 'קוֹלְטָנִים בָּעוֹר קוֹלְטִים צוּרָה וּמַגָּע.'],
    ['הָעוֹר דַּק כְּמוֹ נְיָר, וְאֵין בְּתוֹכוֹ כְּלוּם.', false, 'יֵשׁ בּוֹ בַּלּוּטוֹת זֵעָה וְקוֹלְטָנֵי חִישָׁה.'],
    ['כַּמָּה חֲפָצִים זִהֲתָה לִיאָה בִּכְפָפָה?', '4', ['9', '3', '2'], 'קוֹרְאִים אֶת הַשּׁוּרָה שֶׁל לִיאָה בָּעַמּוּדָה הָאַחֲרוֹנָה.', 1],
    ['מָה הַמַּסְקָנָה מֵהַנִּסּוּי?', 'הָעוֹר עוֹזֵר לִקְלֹט מֵידָע', ['הַכְּפָפָה מְשַׁפֶּרֶת אֶת הַמִּשּׁוּשׁ', 'הַחֲפָצִים הִשְׁתַּנּוּ'], 'כְּשֶׁהָעוֹר מְכֻסֶּה, זִהוּ פָּחוֹת חֲפָצִים.', 1],
    ['לָמָּה כִּסּוּ לַנִּבְדָּקִים אֶת הָעֵינַיִם?', 'כְּדֵי שֶׁיְּמַשְּׁשׁוּ בִּלְבַד', ['כְּדֵי שֶׁיָּנוּחוּ קְצָת', 'כְּדֵי שֶׁיַּזִּיעוּ יוֹתֵר'], 'כָּךְ הָרְאִיָּה לֹא מַשְׁפִּיעָה עַל הַתּוֹצָאָה.', 1],
    ['לָמָּה טוֹב שֶׁבָּדְקוּ שְׁלוֹשָׁה נִבְדָּקִים וְלֹא אֶחָד?', 'הַמַּסְקָנָה אֲמִינָה יוֹתֵר', ['הַבְּדִיקָה מְהִירָה יוֹתֵר', 'צָרִיךְ לִבְחֹר מְנַצֵּחַ'], 'אוּלַי יֶלֶד אֶחָד הוּא יוֹצֵא דֹּפֶן.', 1],
    ['מְרַטְּבִים יָד אַחַת וּמְנַפְנְפִים בִּשְׁתֵּי הַיָּדַיִם. הָרְטֻבָּה מַרְגִּישָׁה קְרִירָה יוֹתֵר. מָה זֶה מַסְבִּיר?', 'אֵיךְ הַזֵּעָה מְקָרֶרֶת', ['אֵיךְ שְׁרִיר מִתְכַּוֵּץ', 'אֵיךְ עֶצֶם גְּדֵלָה'], 'הִתְאַדּוּת הַמַּיִם מֵהָעוֹר מְקָרֶרֶת אוֹתוֹ.'],
    ['לְכָל מַעֲרֶכֶת בַּגּוּף יֵשׁ תַּפְקִיד.', true, 'הַמַּעֲרָכוֹת פּוֹעֲלוֹת יַחַד כְּדֵי שֶׁהַגּוּף יְתַפְקֵד.'],
    ['הָעוֹר שֶׁלָּנוּ קוֹלֵט גַּם…', 'קֹר וְחֹם', ['צְבָעִים', 'טְעָמִים'], 'צְבָעִים רוֹאִים בָּעֵינַיִם, וּטְעָמִים חָשִׁים בַּלָּשׁוֹן.']];
  B.body2 = [
    ['מָה מֵגֵן עַל הַמֹּחַ?', 'הַגֻּלְגֹּלֶת', ['הַצְּלָעוֹת', 'הַיָּרֵךְ', 'הַבֶּרֶךְ'], 'עַצְמוֹת הַגֻּלְגֹּלֶת שְׁטוּחוֹת וְקָשׁוֹת.'],
    ['מָה מֵגֵן עַל הַלֵּב וְעַל הָרֵאוֹת?', 'הַצְּלָעוֹת', ['הַגֻּלְגֹּלֶת', 'הַמַּרְפֵּק', 'הַקַּרְסֹל'], 'הַצְּלָעוֹת בּוֹנוֹת כְּלוּב סְבִיב הֶחָזֶה.'],
    ['מָה שְׁלוֹשֶׁת תַּפְקִידֵי הַשֶּׁלֶד?', 'תְּנוּעָה, יְצִיבָה וַהֲגָנָה', ['נְשִׁימָה, עִכּוּל וּשְׁמִיעָה', 'קֵרוּר, מִשּׁוּשׁ וְטַעַם'], 'הַשֶּׁלֶד נוֹתֵן צוּרָה, מֵגֵן וּמִשְׁתַּתֵּף בִּתְנוּעָה.'],
    ['אֵיזֶה סוּג הִיא עֶצֶם הַיָּרֵךְ?', 'אֲרֻכָּה', ['שְׁטוּחָה', 'קְטַנָּה'], 'הִיא הָעֶצֶם הָאֲרֻכָּה בְּיוֹתֵר בַּגּוּף.'],
    ['אֵיזֶה סוּג הֵן עַצְמוֹת הַגֻּלְגֹּלֶת?', 'שְׁטוּחוֹת', ['אֲרֻכּוֹת וּגְלִילִיּוֹת', 'קְטַנּוֹת כְּמוֹ בָּאֶצְבַּע'], 'עֶצֶם שְׁטוּחָה מַתְאִימָה לַהֲגָנָה.'],
    ['אֵיפֹה יֵשׁ הַרְבֵּה עֲצָמוֹת קְטַנּוֹת?', 'בְּכַף הַיָּד', ['בַּיָּרֵךְ', 'בַּזְּרוֹעַ'], 'הֵן מְאַפְשְׁרוֹת תְּנוּעוֹת עֲדִינוֹת וּמְגֻוָּנוֹת.'],
    ['מַהוּ מִפְרָק?', 'חִבּוּר בֵּין עֲצָמוֹת', ['שְׁרִיר גָּדוֹל וְחָזָק', 'עֶצֶם שֶׁנִּשְׁבְּרָה'], 'הַמִּפְרָק מְחַבֵּר עֶצֶם לְעֶצֶם.'],
    ['אֵיזֶה סוּג מִפְרָק יֵשׁ בַּכָּתֵף?', 'כַּדּוּרִי', ['צִירִי', 'תֶּפֶר'], 'אֶפְשָׁר לְסוֹבֵב אֶת הַזְּרוֹעַ לְכָל הַכִּוּוּנִים.'],
    ['אֵיזֶה סוּג מִפְרָק מְאַפְשֵׁר לְכוֹפֵף וּלְיַשֵּׁר אֶת הַמַּרְפֵּק?', 'צִירִי', ['כַּדּוּרִי', 'תֶּפֶר'], 'הוּא פּוֹעֵל כְּמוֹ צִיר שֶׁל דֶּלֶת.'],
    ['אֵיזֶה סוּג מִפְרָק מְחַבֵּר אֶת עַצְמוֹת הַגֻּלְגֹּלֶת?', 'תֶּפֶר', ['צִירִי', 'כַּדּוּרִי'], 'הָעֲצָמוֹת מְחֻבָּרוֹת חָזָק וְכִמְעַט לֹא זָזוֹת.'],
    ['אֵיזֶה סוּג מִפְרָק יֵשׁ בֵּין הַיָּרֵךְ לָאַגָּן?', 'כַּדּוּרִי', ['צִירִי', 'תֶּפֶר'], 'רֹאשׁ הָעֶצֶם עָגֹל וְיוֹשֵׁב בְּשֶׁקַע.'],
    ['הַבֶּרֶךְ מִתְכּוֹפֶפֶת וּמִתְיַשֶּׁרֶת. לְמָה דּוֹמֶה הַתְּנוּעָה?', 'לְצִיר שֶׁל דֶּלֶת', ['לְכַדּוּר בְּתוֹךְ שֶׁקַע', 'לִשְׁנֵי לוּחוֹת דְּבוּקִים'], 'זֶה מִפְרָק צִירִי.'],
    ['כָּל הַמִּפְרָקִים בַּגּוּף נָעִים.', false, 'הַתְּפָרִים בַּגֻּלְגֹּלֶת כִּמְעַט לֹא נָעִים, וְכָךְ הֵם מְגִנִּים.'],
    ['הָעֲצָמוֹת בַּגּוּף שֶׁל יֶלֶד הֵן חֹמֶר מֵת שֶׁלֹּא מִשְׁתַּנֶּה.', false, 'הָעֲצָמוֹת חַיּוֹת. הֵן גְּדֵלוֹת, וְגַם מִתְאַחוֹת אַחֲרֵי שֶׁבֶר.'],
    ['מָה הָיָה קוֹרֶה לַגּוּף בְּלִי שֶׁלֶד?', 'הוּא הָיָה רָפוּי', ['הוּא הָיָה גָּבוֹהַּ יוֹתֵר', 'הוּא הָיָה חָזָק יוֹתֵר'], 'הַשֶּׁלֶד תּוֹמֵךְ בַּגּוּף.'],
    ['עַמּוּד הַשִּׁדְרָה בָּנוּי מֵעֶצֶם אַחַת אֲרֻכָּה.', false, 'הוּא בָּנוּי מֵהַרְבֵּה חֻלְיוֹת, וְלָכֵן הַגַּב מִתְכּוֹפֵף.'],
    ['אֵיזוֹ עֶצֶם מַתְאִימָה לַהֲגָנָה עַל אֵיבָר פְּנִימִי?', 'שְׁטוּחָה וְקָשָׁה', ['קְטַנָּה וַעֲגֻלָּה', 'גְּמִישָׁה כְּמוֹ גּוּמִי'], 'הַמִּבְנֶה מַתְאִים לַתַּפְקִיד.'],
    ['לָמָּה קָשֶׁה לִכְתֹּב כְּשֶׁהָאֶצְבָּעוֹת מְקֻבָּעוֹת?', 'הַמִּפְרָקִים לֹא מִתְכּוֹפְפִים', ['אֵין עֲצָמוֹת בָּאֶצְבָּעוֹת', 'הָעוֹר בַּיָּד עָבֶה מִדַּי'], 'הַרְבֵּה מִפְרָקִים מְאַפְשְׁרִים תְּנוּעוֹת רַבּוֹת.'],
    ['אֵיזֶה מִפְרָק מַתְאִים לַכָּתֵף?', 'א', ['ב', 'ג'], 'הַכָּתֵף נָעָה לְכָל הַכִּוּוּנִים.', 1],
    ['אֵיזֶה מִפְרָק מַתְאִים לַגֻּלְגֹּלֶת?', 'ג', ['א', 'ב'], 'מִפְרַק תֶּפֶר כִּמְעַט לֹא נָע.', 1],
    ['אֵיזֶה מִפְרָק מַתְאִים לַבֶּרֶךְ?', 'ב', ['א', 'ג'], 'הַבֶּרֶךְ נָעָה בְּעִקָּר בְּכִוּוּן אֶחָד.', 1],
    ['קִבְּעוּ לִילָדִים אֶת הָאֲגוּדָל, וְלָקַח לָהֶם יוֹתֵר זְמַן לִרְכֹּס כַּפְתּוֹר. מָה הַמַּסְקָנָה?', 'הָאֲגוּדָל חָשׁוּב לִפְעֻלָּה עֲדִינָה', ['הָאֲגוּדָל לֹא נָחוּץ בִּכְלָל', 'הַכַּפְתּוֹר גָּדַל בִּזְמַן הַנִּסּוּי'], 'כְּשֶׁהָאֲגוּדָל לֹא זָז, הַפְּעֻלָּה נַעֲשֵׂית קָשָׁה.'],
    ['קִבְּעוּ לִילָדִים אֶת הָאֲגוּדָל וּמָדְדוּ זְמַן רְכִיסָה. לְמָה כְּדַאי לְהַשְׁווֹת?', 'לַזְּמַן שֶׁלָּהֶם בְּלִי קִבּוּעַ', ['לַזְּמַן שֶׁל הַמּוֹרָה בְּלִי קִבּוּעַ', 'לֹא צָרִיךְ לְהַשְׁווֹת'], 'בְּלִי הַשְׁוָאָה לֹא נֵדַע אִם הַקִּבּוּעַ הִשְׁפִּיעַ.'],
    ['אֵיךְ קוֹרְאִים לְכָל הָעֲצָמוֹת יַחַד?', 'שֶׁלֶד', ['מִפְרָק', 'שְׁרִיר', 'גִּיד'], 'הַשֶּׁלֶד בָּנוּי מֵעֲצָמוֹת שֶׁמְּחֻבָּרוֹת בְּמִפְרָקִים.'],
    ['צִלּוּם רֶנְטְגֶן עוֹזֵר לָרוֹפְאָה לִרְאוֹת…', 'אִם יֵשׁ שֶׁבֶר בָּעֶצֶם', ['מָה חָלַמְנוּ בַּלַּיְלָה', 'אִם אָנוּ שְׂמֵחִים'], 'זֶה פִּתְרוֹן טֶכְנוֹלוֹגִי שֶׁמַּרְאֶה עֲצָמוֹת בְּלִי לִפְתֹּחַ אֶת הַגּוּף.']];
  B.body3 = [
    ['מָה עוֹשֶׂה שְׁרִיר כְּשֶׁהוּא פּוֹעֵל?', 'מִתְכַּוֵּץ', ['מִתְאָרֵךְ וְדוֹחֵף', 'מִתְמוֹסֵס'], 'הַשְּׁרִיר מִתְקַצֵּר וּמוֹשֵׁךְ אֶת הָעֶצֶם.'],
    ['מָה מְחַבֵּר שְׁרִיר לְעֶצֶם?', 'גִּיד', ['מִפְרָק', 'עוֹר', 'צֶלַע'], 'הַשְּׁרִיר מוֹשֵׁךְ אֶת הַגִּיד, וְהַגִּיד מוֹשֵׁךְ אֶת הָעֶצֶם.'],
    ['הַשְּׁרִיר דּוֹחֵף אֶת הָעֶצֶם.', false, 'שְׁרִיר רַק מוֹשֵׁךְ. לָכֵן צָרִיךְ שְׁרִיר אַחֵר לַכִּוּוּן הַהָפוּךְ.'],
    ['מְכוֹפְפִים אֶת הַמַּרְפֵּק. מָה קוֹרֶה לַשְּׁרִיר בְּצַד הַקִּדְמִי שֶׁל הַזְּרוֹעַ?', 'הוּא מִתְכַּוֵּץ', ['הוּא נִרְפֶּה', 'הוּא נֶעְלָם'], 'הוּא מִתְקַצֵּר וּמַרְגִּישִׁים אוֹתוֹ מִתְקַשֶּׁה.'],
    ['מְכוֹפְפִים אֶת הַמַּרְפֵּק. מָה קוֹרֶה לַשְּׁרִיר בַּצַּד הָאֲחוֹרִי שֶׁל הַזְּרוֹעַ?', 'הוּא נִרְפֶּה', ['הוּא מִתְכַּוֵּץ חָזָק', 'הוּא הוֹפֵךְ לְעֶצֶם'], 'הַשְּׁנַיִם עוֹבְדִים כְּזוּג: אֶחָד מִתְכַּוֵּץ וְאֶחָד נִרְפֶּה.'],
    ['מָה קוֹרֶה כְּשֶׁמְּרִימִים אֶת הַיָּד?', ['הַשְּׁרִיר מִתְכַּוֵּץ', 'הַגִּיד נִמְשָׁךְ', 'הָעֶצֶם זָזָה'], 'הַתְּנוּעָה הִיא שִׁתּוּף פְּעֻלָּה שֶׁל שְׁרִיר, גִּיד וְעֶצֶם.'],
    ['הָעֲצָמוֹת זָזוֹת לְבַדָּן, בְּלִי שְׁרִירִים.', false, 'הַשְּׁרִירִים מוֹשְׁכִים אֶת הָעֲצָמוֹת.'],
    ['לָמָּה הַתְּנוּעָה חֲשׁוּבָה לְבַעֲלֵי חַיִּים?', 'לְהַשָּׂגַת מָזוֹן', ['לְשִׁנּוּי הַצֶּבַע', 'לַהֲפִיכָה לְצֶמַח'], 'בִּזְכוּת הַתְּנוּעָה הֵם מַגִּיעִים לְמָזוֹן וּבוֹרְחִים מִסַּכָּנָה.'],
    ['מָה עוֹזֵר לַשְּׁרִירִים לְהִתְחַזֵּק?', 'פְּעִילוּת גּוּפָנִית', ['יְשִׁיבָה אֲרֻכָּה מוּל מָסָךְ', 'שֵׁנָה כָּל הַיּוֹם'], 'שְׁרִיר שֶׁמִּשְׁתַּמְּשִׁים בּוֹ מִתְחַזֵּק.'],
    ['אַחֲרֵי פְּעִילוּת גּוּפָנִית הַגּוּף צָרִיךְ גַּם מְנוּחָה.', true, 'אִזּוּן בֵּין פְּעִילוּת לִמְנוּחָה שׁוֹמֵר עַל הַבְּרִיאוּת.'],
    ['אֵיךְ נָכוֹן לָשֵׂאת תִּיק גַּב?', 'עַל שְׁתֵּי הַכְּתֵפַיִם', ['עַל כָּתֵף אַחַת', 'בְּיָד אַחַת'], 'הַמִּשְׁקָל מִתְחַלֵּק שָׁוֶה עַל שְׁנֵי הַצְּדָדִים.'],
    ['אֵיפֹה כְּדַאי לָשִׂים סֵפֶר כָּבֵד בַּתִּיק?', 'קָרוֹב לַגַּב', ['בַּכִּיס הַחִיצוֹנִי', 'רָחוֹק מֵהַגַּב'], 'כָּךְ הַתִּיק לֹא מוֹשֵׁךְ אוֹתָנוּ לְאָחוֹר.'],
    ['אֵיךְ נָכוֹן לְהָרִים אַרְגָּז כָּבֵד מֵהָרִצְפָּה?', 'לְכוֹפֵף בִּרְכַּיִם וְלִשְׁמֹר עַל גַּב יָשָׁר', ['לְכוֹפֵף אֶת הַגַּב בְּרַגְלַיִם יְשָׁרוֹת', 'בְּיָד אַחַת מַהֵר'], 'שְׁרִירֵי הָרַגְלַיִם חֲזָקִים, וְהַגַּב מוּגָן.'],
    ['אֵיךְ נָכוֹן לָשֶׁבֶת לְיַד הַשֻּׁלְחָן?', 'גַּב זָקוּף וְכַפּוֹת רַגְלַיִם עַל הָרִצְפָּה', ['גַּב כָּפוּף וְרֹאשׁ עַל הַשֻּׁלְחָן', 'רַגְלַיִם בָּאֲוִיר'], 'יְצִיבָה נְכוֹנָה מַפְחִיתָה עֹמֶס מֵהַגַּב.'],
    ['יֶלֶד שׁוֹקֵל 30 קִילוֹגְרָם. אֵיזֶה תִּיק עָדִיף לוֹ?', 'תִּיק שֶׁל 3 קִילוֹגְרָם', ['תִּיק שֶׁל 9 קִילוֹגְרָם', 'תִּיק שֶׁל 12 קִילוֹגְרָם'], 'תִּיק קַל מַעֲמִיס פָּחוֹת עַל הַגַּב.'],
    ['לָמָּה חֲשׁוּבִים חִמּוּם וּמְתִיחוֹת לִפְנֵי סְפּוֹרְט?', 'הֵם מְכִינִים אֶת הַשְּׁרִירִים לַמַּאֲמָץ', ['הֵם מַאֲרִיכִים אֶת הָעֲצָמוֹת', 'הֵם מְבַטְּלִים זֵעָה'], 'מַתְחִילִים לְאַט וּמַגְבִּירִים בַּהַדְרָגָה.'],
    ['מַהוּ הַתַּפְקִיד שֶׁל קַסְדָּה בִּרְכִיבָה?', 'לְהָגֵן עַל הָרֹאשׁ', ['לְחַזֵּק אֶת הָרַגְלַיִם', 'לְהַגְבִּיר מְהִירוּת'], 'הַקַּסְדָּה מוֹסִיפָה הֲגָנָה עַל הַגֻּלְגֹּלֶת.'],
    ['גִּידִים מְחַבְּרִים שְׁרִירִים לָעֲצָמוֹת.', true, 'אֶפְשָׁר לָחוּשׁ גִּיד מֵאֲחוֹרֵי הַקַּרְסֹל.'],
    ['לַפָּנִים אֵין שְׁרִירִים.', false, 'חִיּוּךְ, מִצְמוּץ וּלְעִיסָה נַעֲשִׂים בְּעֶזְרַת שְׁרִירִים.'],
    ['בְּכַמָּה פְּעִימוֹת עָלָה הַדֹּפֶק אַחֲרֵי הָרִיצָה?', '60', ['140', '80', '50'], '140 פָּחוֹת 80 הֵם 60.', 1],
    ['מָה הַמַּסְקָנָה מֵהַמְּדִידוֹת?', 'בְּמַאֲמָץ הַלֵּב פּוֹעֵם מַהֵר יוֹתֵר', ['בְּמַאֲמָץ הַלֵּב פּוֹעֵם לְאַט יוֹתֵר', 'הַדֹּפֶק לֹא מִשְׁתַּנֶּה'], 'הַשְּׁרִירִים צְרִיכִים יוֹתֵר חַמְצָן בְּמַאֲמָץ.', 1],
    ['לָמָּה מָדְדוּ גַּם בִּמְנוּחָה לִפְנֵי הָרִיצָה?', 'כְּדֵי שֶׁאֶפְשָׁר יִהְיֶה לְהַשְׁווֹת', ['כְּדֵי לְהִתְעַיֵּף לִפְנֵי הָרִיצָה', 'כְּדֵי לִגְמֹר מַהֵר יוֹתֵר'], 'בְּלִי מְדִידָה רִאשׁוֹנָה לֹא נֵדַע מָה הִשְׁתַּנָּה.', 1],
    ['מִשְׁקְלֵי הַתִּיקִים בַּכִּתָּה: 3, 4, 4, 5 וְ־9 קִילוֹגְרָם. אֵיזֶה תִּיק כְּדַאי לִבְדֹּק קֹדֶם?', 'הַתִּיק שֶׁל 9 קִילוֹגְרָם', ['הַתִּיק שֶׁל 3 קִילוֹגְרָם', 'הַתִּיק שֶׁל 4 קִילוֹגְרָם'], 'הוּא כָּבֵד בְּהַרְבֵּה מֵהָאֲחֵרִים וַעֲלוּל לְהַעֲמִיס עַל הַגַּב.'],
    ['אֵיזוֹ שְׁאֵלָה אֶפְשָׁר לִבְדֹּק בִּמְדִידָה?', 'הַאִם הַדֹּפֶק עוֹלֶה אַחֲרֵי קְפִיצוֹת?', ['אֵיזֶה סְפּוֹרְט הֲכִי כֵּיפִי?', 'מִי הַסְּפּוֹרְטַאי הֲכִי נֶחְמָד?'], 'אֶת הַדֹּפֶק סוֹפְרִים. טַעַם אִישִׁי לֹא מוֹדְדִים.'],
    ['כַּמָּה שְׁרִירִים לְפָחוֹת צָרִיךְ כְּדֵי לְכוֹפֵף וְגַם לְיַשֵּׁר אֶת הַמַּרְפֵּק?', 'שְׁנַיִם', ['אֶחָד', 'אַף אֶחָד'], 'שְׁרִיר אֶחָד מוֹשֵׁךְ לְכִוּוּן אֶחָד בִּלְבַד.']];

  // ---------- the worlds ----------
  var CUPS = ['כּוֹס א', 'כּוֹס ב'];
  (window.TROLL_PACKS = window.TROLL_PACKS || []).push({
    sub: 'sci', grade: 4,
    tiles: [
      { id: 'sci4anim', world: 'שְׁמוּרַת הַחַיּוֹת', name: 'בַּעֲלֵי חַיִּים וְהַסְּבִיבָה', icon: '🐾', bld: 'pyramidMayan', hero: 'חַיְתּוֹנִי', levels: [
        house('מַה זֶּה יְצוּר חַי', 'יְצוּר חַי נוֹשֵׁם, נִזּוֹן, גָּדֵל וּמִתְרַבֶּה. בּוֹדְקִים אֶת כָּל הַמְּאַפְיְנִים.', B.anim1,
          T([['מָה בָּדְקוּ', 'כֶּלֶב', 'עָנָן', 'מְכוֹנִית'], ['נָע', YES, YES, YES], ['נוֹשֵׁם', YES, NO, NO], ['גָּדֵל', YES, NO, NO], ['מִתְרַבֶּה', YES, NO, NO]], [92, 62, 62, 80]), [livingTable, aliveSort]),
        house('עִם חֻלְיוֹת אוֹ בְּלִי', 'שׁוֹאֲלִים קֹדֶם: יֵשׁ עַמּוּד שִׁדְרָה? אַחַר כָּךְ סוֹפְרִים רַגְלַיִם.', B.anim2,
          T([['בַּעַל הַחַיִּים', 'עַמּוּד שִׁדְרָה', 'רַגְלַיִם'], ['א', 'אֵין', 6], ['ב', 'יֵשׁ', 4], ['ג', 'אֵין', 8], ['ד', 'אֵין', 0]], [100, 110, 86]), [insectTable, spineSort]),
        house('חָמֵשׁ מַחְלָקוֹת', 'בּוֹדְקִים סִימָנִים: כְּסוּת הַגּוּף, נְשִׁימָה, וְאֵיךְ מְגַדְּלִים צֶאֱצָאִים.', B.anim3,
          T([['', 'כְּסוּת הַגּוּף', 'נְשִׁימָה', 'צֶאֱצָאִים'], ['א', 'נוֹצוֹת', 'רֵאוֹת', 'מֵבִיא מָזוֹן'], ['ב', 'קַשְׂקַשִּׂים', 'זִימִים', 'לֹא מַאֲכִיל'], ['ג', 'פַּרְוָה', 'רֵאוֹת', 'מֵינִיק']], [32, 92, 76, 100]), [classTable, classSort]),
        house('מַתְאִימִים לַסְּבִיבָה', 'שׁוֹאֲלִים: בְּמָה הַתְּכוּנָה הַזֹּאת עוֹזֶרֶת לַחַיָּה לִחְיוֹת בַּסְּבִיבָה שֶׁלָּהּ?', B.anim4,
          T([['צֶבַע הַחֶרֶק', 'הִנִּיחוּ עַל עָלִים יְרֻקִּים', 'נֶאֶכְלוּ'], ['יָרֹק', 20, 4], ['חוּם', 20, 15]], [90, 124, 84]), [bugTable]),
        house('אֲנַחְנוּ וּבַעֲלֵי הַחַיִּים', 'חוֹשְׁבִים: מָה בַּעֲלֵי הַחַיִּים נוֹתְנִים לָנוּ, וּמָה עוֹזֵר אוֹ מַזִּיק לָהֶם.', B.anim5,
          T([['הַשָּׁנָה', 'דְּבוֹרִים בַּמַּטָּע', 'תַּפּוּחִים שֶׁנִּקְטְפוּ'], ['רִאשׁוֹנָה', 'הַרְבֵּה', 900], ['שְׁנִיָּה', 'מְעַט', 500], ['שְׁלִישִׁית', 'מְעַט מְאוֹד', 200]], [84, 106, 106]), [countTable])
      ] },
      { id: 'sci4matter', world: 'מַעְיַן הַחֳמָרִים', name: 'מַיִם, חֳמָרִים וּמַצְּבֵי צְבִירָה', icon: '💧', bld: 'castleSmall', hero: 'טִפְטוּפִי', levels: [
        house('מַיִם בְּכַדּוּר הָאָרֶץ', 'רֹב הַמַּיִם מְלוּחִים. חֹמֶר שֶׁמִּתְמוֹסֵס נִשְׁאָר בְּתוֹךְ הַמַּיִם.', B.matter1,
          T([['הַחֹמֶר', 'אַחֲרֵי עִרְבּוּב בַּמַּיִם'], ['מֶלַח', 'לֹא רוֹאִים גַּרְגִּירִים'], ['סֻכָּר', 'לֹא רוֹאִים גַּרְגִּירִים'], ['חוֹל', 'שָׁקַע לַתַּחְתִּית']], [90, 190]), [dissolve, solRole, fair({ sides: CUPS, rows: [['כַּמּוּת הַמַּיִם', 'חֲצִי כּוֹס', 'כּוֹס מְלֵאָה'], ['חֹם הַמַּיִם', 'קַרִּים', 'חַמִּים'], ['כַּפִּיּוֹת סֻכָּר', '1', '3']] })]),
        house('שׁוֹמְרִים עַל הַמַּיִם', 'חוֹשְׁבִים: אֵיפֹה מִתְבַּזְבְּזִים מַיִם, וּמָה מְזַהֵם אוֹתָם?', B.matter2,
          T([['הַשִּׁמּוּשׁ בַּבַּיִת', 'לִיטְרִים בְּיוֹם'], ['מִקְלַחַת', 50], ['הוֹרָדַת מַיִם בָּאַסְלָה', 40], ['כְּבִיסָה', 20], ['שְׁתִיָּה וּבִשּׁוּל', 10]], [180, 110]), [litres, shower]),
        house('נֶפַח וּמִשְׁקָל', 'נֶפַח הוּא הַמָּקוֹם שֶׁהַגּוּף תּוֹפֵס. מִשְׁקָל מוֹדְדִים בְּמֹאזְנַיִם.', B.matter3,
          T([['הַמּוֹט', 'נֶפַח בְּמִילִילִיטֶר', 'מִשְׁקָל בִּגְרָמִים'], ['עֵץ', 10, 6], ['פְּלַסְטִיק', 10, 9], ['בַּרְזֶל', 10, 79]], [90, 102, 102]), [readCyl, stone, rods]),
        house('מוּצָק, נוֹזֵל, גַּז', 'שׁוֹאֲלִים: הַצּוּרָה קְבוּעָה? הַנֶּפַח קָבוּעַ?', B.matter4,
          T([['הַחֹמֶר', 'צוּרָה קְבוּעָה', 'נֶפַח קָבוּעַ'], ['א', YES, YES], ['ב', NO, YES], ['ג', NO, NO]], [80, 108, 108]), [stateSort, stateTable]),
        house('חִמּוּם, קֵרוּר וּמַחְזוֹר הַמַּיִם', 'חִמּוּם: מוּצָק, נוֹזֵל, גַּז. קֵרוּר: אוֹתָהּ דֶּרֶךְ חֲזָרָה. זֶה תָּמִיד אוֹתוֹ חֹמֶר.', B.matter5,
          T([['דַּקּוֹת', 'מַעֲלוֹת', 'מָה רוֹאִים'], [0, 0, 'קֶרַח'], [5, 20, 'מַיִם'], [15, 60, 'מַיִם'], [25, 100, 'מַיִם רוֹתְחִים'], [30, 100, 'מַיִם רוֹתְחִים']], [76, 84, 130]), [changeQ, readTherm, waterAt, fair({ sides: ['צַלַּחַת א', 'צַלַּחַת ב'], rows: [['כַּמּוּת הַמַּיִם', 'מְעַט', 'הַרְבֵּה'], ['הַמָּקוֹם', 'שֶׁמֶשׁ', 'צֵל'], ['גֹּדֶל הַצַּלַּחַת', 'קְטַנָּה', 'גְּדוֹלָה']] })], changeDraw)
      ] },
      { id: 'sci4air', world: 'מִגְדַּל הָרוּחוֹת', name: 'אֲוִיר, מֶזֶג אֲוִיר וְאַקְלִים', icon: '💨', bld: 'tower', hero: 'רוּחִי', levels: [
        house('הָאֲוִיר הוּא חֹמֶר', 'לֹא רוֹאִים אֲוִיר, אֲבָל יֵשׁ לוֹ נֶפַח וְיֵשׁ לוֹ מִשְׁקָל.', B.air1,
          T([['הַיּוֹם', 'טֶמְפֶּרָטוּרָה', 'גֶּשֶׁם'], ['רִאשׁוֹן', 18, 0], ['שֵׁנִי', 14, 12], ['שְׁלִישִׁי', 11, 25], ['רְבִיעִי', 15, 3]], [90, 112, 94]), [weather, weather, fair({ sides: ['נֵר א', 'נֵר ב'], rows: [['גֹּדֶל הַצִּנְצֶנֶת', 'קְטַנָּה', 'גְּדוֹלָה'], ['גֹּדֶל הַנֵּר', 'קָטָן', 'גָּדוֹל'], ['סוּג הַנֵּר', 'לָבָן', 'צִבְעוֹנִי']] })]),
        house('אֲוִיר נָקִי וְאַקְלִים', 'שׁוֹאֲלִים: הַאִם שׂוֹרְפִים כָּאן דֶּלֶק? שְׂרֵפָה פּוֹלֶטֶת גַּזִּים.', B.air2,
          T([['הַדֶּרֶךְ', 'גְּרָמִים שֶׁל גַּז לְכָל יֶלֶד'], ['מְכוֹנִית פְּרָטִית', 600], ['אוֹטוֹבּוּס', 100], ['אוֹפַנַּיִם', 0], ['הֲלִיכָה', 0]], [130, 160]), [emit, emit, cleanSort])
      ] },
      { id: 'sci4tech', world: 'סַדְנַת הַהַמְצָאוֹת', name: 'טֶכְנוֹלוֹגְיָה וּפִתְרוֹן בְּעָיוֹת', icon: '🔧', bld: 'houseAlt2', hero: 'בִּרְגִּי', levels: [
        house('מִבְּעָיָה לְפִתְרוֹן', 'קֹדֶם מְבִינִים מָה צָרִיךְ, וְאַחַר כָּךְ בּוֹחֲרִים פִּתְרוֹן וּבוֹדְקִים אוֹתוֹ.', B.tech1,
          T([['הַתִּיק', 'עָמִיד לְמַיִם', 'מִשְׁקָל בִּגְרָמִים', 'מְחִיר בִּשְׁקָלִים'], ['א', YES, 900, 120], ['ב', YES, 1500, 90], ['ג', NO, 600, 70]], [56, 80, 80, 82]), [bags, needQ, fair({ sides: ['אֲרִיזָה א', 'אֲרִיזָה ב'], rows: [['חֹמֶר הָאֲרִיזָה', 'צֶמֶר גֶּפֶן', 'נְיָר'], ['גֹּבַהּ הַנְּפִילָה', 'מֶטֶר 1', '2 מֶטְרִים'], ['גֹּדֶל הַבֵּיצָה', 'קְטַנָּה', 'גְּדוֹלָה']] })]),
        house('מַעֲרֶכֶת טֶכְנוֹלוֹגִית', 'בְּמַעֲרֶכֶת לְכָל רְכִיב יֵשׁ תַּפְקִיד, וְכֻלָּם פּוֹעֲלִים יַחַד לְמַטָּרָה אַחַת.', B.tech2,
          T([['מָה הֵסִירוּ', 'מָה קָרָה לָאוֹפַנַּיִם'], ['פַּעֲמוֹן', 'נוֹסְעִים, אֵין צִלְצוּל'], ['שַׁרְשֶׁרֶת', 'הַגַּלְגַּל לֹא מִסְתּוֹבֵב'], ['בְּלָמִים', 'נוֹסְעִים, קָשֶׁה לַעֲצֹר']], [94, 200]), [partQ, partQ, runs])
      ] },
      { id: 'sci4body', world: 'מִבְצַר הַגּוּף', name: 'עוֹר, שֶׁלֶד וּשְׁרִירִים', icon: '🦴', bld: 'pyramid', hero: 'שִׁלְדִּי', levels: [
        house('הַגּוּף כְּמַעֲרֶכֶת, וְהָעוֹר', 'הָעוֹר מֵגֵן, מְקָרֵר אֶת הַגּוּף וְקוֹלֵט מֵידָע.', B.body1,
          T([['הַשֵּׁם', 'בְּיָד חֲשׂוּפָה', 'בִּכְפָפָה עָבָה'], ['רוֹן', 10, 3], ['לִיאָה', 9, 4], ['אָדָם', 10, 2]], [84, 106, 106]), [touch, touch, skinQ]),
        house('עֲצָמוֹת וּמִפְרָקִים', 'עֲצָמוֹת נוֹתְנוֹת צוּרָה וּמְגִנּוֹת. מִפְרָקִים מְאַפְשְׁרִים תְּנוּעָה.', B.body2,
          T([['הַמִּפְרָק', 'לְכָל הַכִּוּוּנִים', 'כִּפּוּף וְיִשּׁוּר'], ['א', YES, YES], ['ב', NO, YES], ['ג', NO, NO]], [70, 114, 114]), [jointTable, jointSort, boneQ, boneKind]),
        house('שְׁרִירִים וְגוּף בָּרִיא', 'שְׁרִיר מִתְכַּוֵּץ וּמוֹשֵׁךְ אֶת הָעֶצֶם. הוּא אַף פַּעַם לֹא דּוֹחֵף.', B.body3,
          T([['הַזְּמַן', 'פְּעִימוֹת לֵב בְּדַקָּה'], ['בִּמְנוּחָה', 80], ['אַחֲרֵי רִיצָה', 140], ['אַחֲרֵי 5 דַּקּוֹת מְנוּחָה', 90]], [170, 120]), [pulse, armQ, healthy])
      ] }
    ]
  });
})();
