// Science and technology, grade 5: the curriculum of the Ministry of Education (content specification of grade 5).
// Six worlds: metals and natural resources, rocks and soil, the solar system and space, the design process, breathing, food and digestion.
// Every house has a bank of questions and exercises made by code (tables with changing numbers, drawings, sorting, fair tests, charts).
// The numbers in the tables and in the charts are made up for practice; the facts in the banks follow the specification.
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
  // a picture for a question of a bank, by a word in it (the words are written without the dots)
  var PIC = [['שמש', '☀️'], ['ירח', '🌙'], ['טלסקופ', '🔭'], ['לוין', '🛰️'], ['חללית', '🚀'], ['סלע', '🪨'], ['קרקע', '🌱'], ['מחצבה', '⛏️'], ['מלח', '🧂'], ['נפט', '🛢️'], ['סיר', '🍲'], ['גשרים', '🌉'], ['מסמרים', '🔨'], ['פחיות', '🥫'], ['תכשיטים', '💍'],
    ['ראות', '🫁'], ['עשון', '🚭'], ['שפעת', '🤧'], ['משתעלים', '🤧'], ['לחם', '🍞'], ['יוגורט', '🥛'], ['מקרר', '🧊'], ['מפעל', '🏭'], ['אבטיפוס', '🛠️'], ['מטריה', '☂️'], ['טלפון', '📱'], ['שעון', '⏰'], ['מצלמות', '📷'], ['צלחת', '🍽️'], ['ידים', '🧼'], ['שנה', '📅'], ['יממה', '🌍']];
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
  // sorting: L: [[word, picture, group], …], G: the groups, why: the sign of every group
  function sorting(q, L, G, why) {
    return function (r, K, tip) {
      var x = K.pick(r, L);
      return Q(r, K, { text: x[0] + ': ' + q, pic: x[1], answer: G[x[2]], options: K.opts(r, G[x[2]], G, 4), tip: tip, ex: [{ say: why[x[2]] }] });
    };
  }
  var LET = ['א', 'ב', 'ג', 'ד'], YES = 'כֵּן', NO = 'לֹא';

  var LET5 = ['א', 'ב', 'ג', 'ד', 'ה'], PAL = ['#ff7a59', '#4aa8ff', '#3fbf9b', '#ffc83d', '#b061ff'], SKY = '#2b2350';
  function op(s, o) { return s.replace(/\/>$/, ' opacity="' + o + '"/>'); }
  function circ(x, y, R, fill, stroke, w) { return '<circle cx="' + f1(x) + '" cy="' + f1(y) + '" r="' + f1(R) + '" fill="' + (fill || 'none') + '" stroke="' + (stroke || 'none') + '" stroke-width="' + (w || 0) + '"/>'; }
  function ell(x, y, a, b, fill, stroke, w, rot) { return '<ellipse cx="' + f1(x) + '" cy="' + f1(y) + '" rx="' + f1(a) + '" ry="' + f1(b) + '" fill="' + (fill || 'none') + '" stroke="' + (stroke || 'none') + '" stroke-width="' + (w || 0) + '"' + (rot ? ' transform="rotate(' + rot + ' ' + f1(x) + ' ' + f1(y) + ')"' : '') + '/>'; }
  // a glossy ball: the colour, a shade on the far side, a shine near the light (top left)
  function ball(x, y, R, col, edge) {
    var a = R * 0.94, s = circ(x, y, R, col, edge || INK, 2);
    s += op('<path d="M' + f1(x + a * 0.87) + ',' + f1(y - a * 0.5) + ' A' + f1(a) + ',' + f1(a) + ' 0 0 1 ' + f1(x - a * 0.5) + ',' + f1(y + a * 0.87) + ' A' + f1(a * 1.5) + ',' + f1(a * 1.5) + ' 0 0 0 ' + f1(x + a * 0.87) + ',' + f1(y - a * 0.5) + ' z" fill="#1b1033"/>', 0.22);
    return s + op(ell(x - R * 0.36, y - R * 0.42, R * 0.3, R * 0.17, '#ffffff', 'none', 0, -35), 0.75);
  }
  function tag(x, y, s, on) { return circ(x, y, 15, on ? '#ffe08a' : '#ffffff', on ? RED : INK, on ? 3.5 : 2.5) + txt(x, y + 0.5, s, 20); }
  function lead(x1, y1, x2, y2) { return line(x1, y1, x2, y2, INK, 2) + circ(x2, y2, 3.2, INK); } // a line from a letter to its part, with a dot on the part
  function arrow(x1, y1, x2, y2, col, w) { // a straight arrow with a head at the second point
    var a = Math.atan2(y2 - y1, x2 - x1), h = 9;
    return path('M' + f1(x1) + ',' + f1(y1) + ' L' + f1(x2) + ',' + f1(y2) + ' M' + f1(x2 - h * Math.cos(a - 0.5)) + ',' + f1(y2 - h * Math.sin(a - 0.5)) + ' L' + f1(x2) + ',' + f1(y2) + ' L' + f1(x2 - h * Math.cos(a + 0.5)) + ',' + f1(y2 - h * Math.sin(a + 0.5)), 'none', col || INK, w || 3);
  }
  // a bar chart, right to left: L the names, V the values, hi the bar to mark
  function bars(L, V, hi) {
    var n = L.length, bw = n > 4 ? 38 : 46, gap = (272 - n * bw) / (n + 1), mx = Math.max.apply(null, V), base = 126, s = line(290, base, 10, base, INK, 3), i, x, h;
    for (i = 0; i < n; i++) {
      x = 286 - (i + 1) * (gap + bw); h = Math.max(3, V[i] / mx * 92);
      s += rect(x, base - h, bw, h, PAL[i % 5], hi === i ? RED : INK, hi === i ? 4.5 : 2.5, 6);
      if (h > 14) s += op(rect(x + 5, base - h + 5, bw * 0.2, h - 10, '#ffffff', 'none', 0, 3), 0.45);
      s += txt(x + bw / 2, base - h - 11, V[i], 15, hi === i ? RED : INK);
      wrap(L[i], bw + gap - 2, 13).slice(0, 2).forEach(function (t, k) { s += txt(x + bw / 2, base + 13 + k * 15, t, 13); });
    }
    return S(300, 160, s);
  }
  // a fair test with the words of grade 5: the factor that is changed, the factors that are kept, repeats
  function design(D) {
    return function (r, K, tip) {
      var R = K.shuffle(r, D.rows), t = K.ri(r, 0, 9), n = t < 7 ? 1 : 2, flip = r() < 0.5, W = [124, 88, 88], hi = [], keep = [], svg, hs, hk, rows;
      rows = [['', D.sides[0], D.sides[1]]].concat(K.shuffle(r, R.map(function (x, i) { var a = flip ? x[2] : x[1], b = flip ? x[1] : x[2]; return [x[0], a, i < n ? b : a, i < n]; })));
      rows.forEach(function (x, i) { if (i && x[3]) hi.push(i + ',1', i + ',2'); else if (i) keep.push(i + ',1', i + ',2'); });
      rows = rows.map(function (x) { return x.slice(0, 3); });
      svg = T(rows, W); hs = T(rows, W, hi); hk = T(rows, W, keep);
      if (t < 3) return Q(r, K, { text: 'מָה הַגּוֹרֵם שֶׁמְּשַׁנִּים בַּנִּסּוּי הַזֶּה?', svg: svg, answer: R[0][0], options: R.map(function (x) { return x[0]; }), tip: tip, ex: [{ say: 'מַשְׁוִים כָּל שׁוּרָה. רַק בְּשׁוּרָה אַחַת הָעֲרָכִים שׁוֹנִים.', svg: hs }, { say: 'מְשַׁנִּים רַק אֶת "' + R[0][0] + '". כָּל הַשְּׁאָר נִשְׁאָר קָבוּעַ.' }] });
      if (t < 5) return Q(r, K, { text: 'אֵיזֶה גּוֹרֵם נִשְׁאָר קָבוּעַ בַּנִּסּוּי הַזֶּה?', svg: svg, answer: R[1][0], options: [R[1][0], R[0][0], 'אַף גּוֹרֵם'], tip: tip, ex: [{ say: 'גּוֹרֵם קָבוּעַ: הָעֲרָכִים שֶׁלּוֹ שָׁוִים בִּשְׁנֵי הַצְּדָדִים.', svg: hk }, { say: 'הַגּוֹרֵם "' + R[1][0] + '" שָׁוֶה בִּשְׁנֵי הַצְּדָדִים, לָכֵן הוּא קָבוּעַ.' }] });
      return TF(r, K, { text: 'הַנִּסּוּי הוֹגֵן: מְשַׁנִּים רַק גּוֹרֵם אֶחָד.', svg: svg, tip: tip, ex: [{ say: n === 1 ? 'רַק שׁוּרָה אַחַת שׁוֹנָה, לָכֵן הַנִּסּוּי הוֹגֵן.' : 'שְׁתֵּי שׁוּרוֹת שׁוֹנוֹת. כָּךְ לֹא יוֹדְעִים מָה גָּרַם לַתּוֹצָאָה.', svg: hs }] }, n === 1);
    };
  }
  // four measurements of the same thing, one of them far from the others
  function oddOne(what, lo, hi, far) {
    return function (r, K, tip) {
      var b = K.ri(r, lo, hi), z = K.ri(r, 0, 3), V = [0, 1, 2, 3].map(function (i) { return i === z ? b + far + K.ri(r, 0, 4) : b + K.ri(r, -1, 1); }), W = [150, 110], rows = [['הַמְּדִידָה', what]].concat(V.map(function (v, i) { return [LET[i], v]; }));
      return Q(r, K, { text: 'מָדְדוּ אוֹתוֹ דָּבָר 4 פְּעָמִים. אֵיזוֹ מְדִידָה חֲרִיגָה, וּכְדַאי לִבְדֹּק אוֹתָהּ שׁוּב?', svg: T(rows, W), answer: LET[z], options: LET.slice(), keep: true, tip: tip, ex: [{ say: 'שָׁלוֹשׁ מְדִידוֹת קְרוֹבוֹת זוֹ לָזוֹ, וְאַחַת רְחוֹקָה מֵהֶן.', svg: T(rows, W, [(z + 1) + ',1']) }, { say: 'מְדִידָה ' + LET[z] + ' חֲרִיגָה. לָכֵן חוֹזְרִים עַל מְדִידוֹת: כָּךְ מְגַלִּים טָעוּת.' }] });
    };
  }
  // a chart of four things: the biggest, the smallest, a difference, a sum
  function chart(head, names, lo, hi, step, unit, most, least) {
    return function (r, K, tip) {
      var L = K.sample(r, names, 4), V = K.sample(r, (function () { var a = [], v; for (v = lo; v <= hi; v += step) a.push(v); return a; })(), 4), t = K.ri(r, 0, 3), mx = V.indexOf(Math.max.apply(null, V)), mn = V.indexOf(Math.min.apply(null, V)), i = K.ri(r, 0, 3), j = (i + K.ri(r, 1, 3)) % 4, d = Math.abs(V[i] - V[j]), s = V[i] + V[j];
      if (t === 0) return Q(r, K, { text: head + ' ' + most, svg: bars(L, V), answer: L[mx], options: L.slice(), tip: tip, ex: [{ say: 'מְחַפְּשִׂים אֶת הָעַמּוּדָה הַגְּבוֹהָה בְּיוֹתֵר: ' + V[mx] + '.', svg: bars(L, V, mx) }] });
      if (t === 1) return Q(r, K, { text: head + ' ' + least, svg: bars(L, V), answer: L[mn], options: L.slice(), tip: tip, ex: [{ say: 'מְחַפְּשִׂים אֶת הָעַמּוּדָה הַנְּמוּכָה בְּיוֹתֵר: ' + V[mn] + '.', svg: bars(L, V, mn) }] });
      if (t === 2) return Q(r, K, { text: head + ' מָה הַהֶבְדֵּל בֵּין ' + L[i] + ' לְבֵין ' + L[j] + ', ' + unit + '?', svg: bars(L, V), answer: d, options: nums(d, [s, V[i], V[j], d + step]), tip: tip, ex: [{ say: 'קוֹרְאִים אֶת שְׁנֵי הַמִּסְפָּרִים שֶׁמֵּעַל הָעַמּוּדוֹת, וּמְחַסְּרִים.', svg: bars(L, V, i) }, { say: 'הַהֶבְדֵּל הוּא ' + d + '.', big: Math.max(V[i], V[j]) + ' − ' + Math.min(V[i], V[j]) + ' = ' + d, ltr: true }] });
      return Q(r, K, { text: head + ' כַּמָּה בְּיַחַד: ' + L[i] + ' וְגַם ' + L[j] + ', ' + unit + '?', svg: bars(L, V), answer: s, options: nums(s, [d, V[i], s + step, s - step]), tip: tip, ex: [{ say: 'קוֹרְאִים אֶת שְׁנֵי הַמִּסְפָּרִים שֶׁמֵּעַל הָעַמּוּדוֹת, וּמְחַבְּרִים.', svg: bars(L, V, i) }, { say: 'בְּיַחַד: ' + s + '.', big: V[i] + ' + ' + V[j] + ' = ' + s, ltr: true }] });
    };
  }

  // ---------- metals and materials ----------
  // an electric circuit: a battery, a bulb and the thing that is tested. on: 1 the bulb shines, 0 it is dark, -1 not known yet
  function circuit(on, name) {
    var s = path('M52,84 V62 H141 M159,62 H248 V70 M248,104 V132 H52 V112', 'none', INK, 4), i, a;
    s += rect(34, 84, 36, 28, '#3fbf9b', INK, 3, 5) + rect(44, 78, 16, 7, '#ffc83d', INK, 2.5, 2) + op(rect(39, 88, 7, 20, '#ffffff', 'none', 0, 3), 0.5) + txt(52, 99, '+', 16, '#ffffff');
    if (on === 1) for (i = 0; i < 7; i++) { a = Math.PI * (1 + i / 6); s += line(150 + 27 * Math.cos(a), 34 + 27 * Math.sin(a), 150 + 36 * Math.cos(a), 34 + 36 * Math.sin(a), '#ffb300', 3.5); }
    s += rect(142, 52, 16, 12, '#a8a2b3', INK, 2.5, 2) + ball(150, 34, 20, on === 1 ? '#ffd84a' : on === 0 ? '#d9d3e6' : '#ffffff');
    if (on < 0) s += txt(150, 35, '?', 22);
    s += rect(206, 70, 84, 34, '#fff7e0', INK, 3, 8);
    wrap(name, 80, 13).slice(0, 2).forEach(function (t, k, A) { s += txt(248, 87 + (k - (A.length - 1) / 2) * 15, t, 13); });
    return S(300, 144, s);
  }
  var COND = [['מַסְמֵר מִבַּרְזֶל', 1], ['מַטְבֵּעַ', 1], ['כַּפִּית מִמַּתֶּכֶת', 1], ['מַפְתֵּחַ', 1], ['חוּט נְחֹשֶׁת', 1], ['נְיַר אֲלוּמִינְיוּם', 1], ['סִכָּה מִמַּתֶּכֶת', 1], ['גּוּמִיָּה', 0], ['קַשִּׁית מִפְּלַסְטִיק', 0], ['מַקֵּל מֵעֵץ', 0], ['כּוֹס מִזְּכוּכִית', 0], ['דַּף נְיָר', 0], ['חוּט צֶמֶר', 0], ['מַחַק', 0]];
  function circuitQ(r, K, tip) {
    var x = K.pick(r, COND), t = K.ri(r, 0, 2), why = x[1] ? 'הַחֵפֶץ עָשׂוּי מִמַּתֶּכֶת. מַתֶּכֶת מוֹלִיכָה חַשְׁמַל, וְהַמַּעְגָּל נִסְגָּר.' : 'הַחֵפֶץ לֹא עָשׂוּי מִמַּתֶּכֶת. הוּא מְבוֹדֵד, וְהַחַשְׁמַל לֹא עוֹבֵר בּוֹ.';
    if (t === 0) return Q(r, K, { text: 'חִבְּרוּ לַמַּעְגָּל ' + x[0] + '. הַאִם הַנּוּרָה תִּדְלֹק?', svg: circuit(-1, x[0]), answer: x[1] ? 'כֵּן, הִיא תִּדְלֹק' : 'לֹא, הִיא לֹא תִּדְלֹק', options: ['כֵּן, הִיא תִּדְלֹק', 'לֹא, הִיא לֹא תִּדְלֹק'], keep: true, tip: tip, ex: [{ say: why, svg: circuit(x[1], x[0]) }] });
    if (t === 1) return Q(r, K, { text: 'חִבְּרוּ חֵפֶץ לַמַּעְגָּל, וְהַנּוּרָה ' + (x[1] ? 'דּוֹלֶקֶת' : 'לֹא דּוֹלֶקֶת') + '. מָה מַסִּיקִים?', svg: circuit(x[1], 'חֵפֶץ'), answer: x[1] ? 'הַחֵפֶץ מוֹלִיךְ חַשְׁמַל' : 'הַחֵפֶץ מְבוֹדֵד חַשְׁמַל', options: ['הַחֵפֶץ מוֹלִיךְ חַשְׁמַל', 'הַחֵפֶץ מְבוֹדֵד חַשְׁמַל', x[1] ? 'הַחֵפֶץ עָשׂוּי מִגּוּמִי' : 'הַחֵפֶץ עָשׂוּי מִנְּחֹשֶׁת'], keep: true, tip: tip, ex: [{ say: x[1] ? 'הַנּוּרָה דּוֹלֶקֶת רַק כְּשֶׁחַשְׁמַל עוֹבֵר בְּכָל הַמַּעְגָּל, גַּם בַּחֵפֶץ.' : 'הַנּוּרָה לֹא דּוֹלֶקֶת, כִּי הַחַשְׁמַל לֹא עוֹבֵר בַּחֵפֶץ. הַחֵפֶץ מְבוֹדֵד.' }] });
    return TF(r, K, { text: 'חִבְּרוּ לַמַּעְגָּל ' + x[0] + ', וְהַנּוּרָה ' + (x[1] ? 'דּוֹלֶקֶת' : 'לֹא דּוֹלֶקֶת') + '. הַחֵפֶץ הַזֶּה מוֹלִיךְ חַשְׁמַל.', svg: circuit(x[1], x[0]), tip: tip, ex: [{ say: why }] }, !!x[1]);
  }
  function condTable(r, K, tip) {
    var one = r() < 0.5, A = K.sample(r, COND.filter(function (c) { return c[1] === (one ? 1 : 0); }), 1).concat(K.sample(r, COND.filter(function (c) { return c[1] === (one ? 0 : 1); }), 3)), P = K.shuffle(r, [0, 1, 2, 3]), z = P.indexOf(0), W = [80, 150], rows = [['הַחֵפֶץ', 'הַנּוּרָה דָּלְקָה?']].concat(P.map(function (p, i) { return [LET[i], A[p][1] ? YES : NO]; }));
    return Q(r, K, { text: 'בָּדְקוּ 4 חֲפָצִים בְּמַעְגָּל חַשְׁמַלִּי. אֵיזֶה חֵפֶץ ' + (one ? 'יָכוֹל לִהְיוֹת' : 'בֶּטַח לֹא') + ' עָשׂוּי מִמַּתֶּכֶת?', svg: T(rows, W), answer: LET[z], options: LET.slice(), keep: true, tip: tip, ex: [{ say: 'כָּל הַמַּתָּכוֹת מוֹלִיכוֹת חַשְׁמַל. כְּשֶׁמַּתֶּכֶת בַּמַּעְגָּל, הַנּוּרָה דּוֹלֶקֶת.', svg: T(rows, W, [(z + 1) + ',1']) }, { say: one ? 'רַק עִם חֵפֶץ ' + LET[z] + ' הַנּוּרָה דָּלְקָה.' : 'רַק עִם חֵפֶץ ' + LET[z] + ' הַנּוּרָה לֹא דָּלְקָה.' }] });
  }
  function heatTable(r, K, tip) {
    var M = K.shuffle(r, [['נְחֹשֶׁת', K.ri(r, 4, 6) * 5], ['אֲלוּמִינְיוּם', K.ri(r, 7, 9) * 5], ['בַּרְזֶל', K.ri(r, 12, 16) * 5], [K.pick(r, ['עֵץ', 'פְּלַסְטִיק']), 0]]), t = K.ri(r, 0, 2), W = [124, 150], g = M.map(function (m) { return m[1] || 999; }), z = g.indexOf(Math.min.apply(null, g)), n = g.indexOf(999);
    var rows = [['הַמּוֹט', 'שְׁנִיּוֹת עַד שֶׁהַחֶמְאָה נָמַסָּה']].concat(M.map(function (m) { return [m[0], m[1] || 'לֹא נָמַסָּה']; })), on = 'חִמְּמוּ קָצֶה שֶׁל מוֹט. בַּקָּצֶה הַשֵּׁנִי הָיְתָה חֶמְאָה. ';
    if (t === 0) return Q(r, K, { text: on + 'אֵיזֶה מוֹט הוֹלִיךְ חֹם הֲכִי מַהֵר?', svg: T(rows, W), answer: M[z][0], options: M.map(function (m) { return m[0]; }), tip: tip, ex: [{ say: 'מוֹלִיךְ טוֹב מַעֲבִיר חֹם מַהֵר, וְלָכֵן הַחֶמְאָה נָמַסָּה בְּפָחוֹת זְמַן.', svg: T(rows, W, [(z + 1) + ',1']) }, { say: 'הַמִּסְפָּר הַקָּטָן בְּיוֹתֵר הוּא ' + M[z][1] + ': ' + M[z][0] + '.' }] });
    if (t === 1) return Q(r, K, { text: on + 'אֵיזֶה מוֹט הוּא מְבוֹדֵד חֹם?', svg: T(rows, W), answer: M[n][0], options: M.map(function (m) { return m[0]; }), tip: tip, ex: [{ say: 'בַּמּוֹט הַזֶּה הַחֹם כִּמְעַט לֹא עָבַר, וְהַחֶמְאָה לֹא נָמַסָּה.', svg: T(rows, W, [(n + 1) + ',1']) }, { say: M[n][0] + ' הוּא לֹא מַתֶּכֶת. הוּא מְבוֹדֵד חֹם.' }] });
    return Q(r, K, { text: on + 'מָה הַמַּסְקָנָה מֵהַטַּבְלָה?', svg: T(rows, W), answer: 'מַתָּכוֹת מוֹלִיכוֹת חֹם', options: ['מַתָּכוֹת מוֹלִיכוֹת חֹם', 'מַתָּכוֹת מְבוֹדְדוֹת חֹם', 'כָּל הַחֳמָרִים מוֹלִיכִים חֹם'], tip: tip, ex: [{ say: 'בְּכָל מוֹטוֹת הַמַּתֶּכֶת הַחֶמְאָה נָמַסָּה. בַּמּוֹט שֶׁאֵינוֹ מַתֶּכֶת הִיא לֹא נָמַסָּה.', svg: T(rows, W, [(n + 1) + ',1']) }] });
  }
  var metalSort = sorting('מַתֶּכֶת אוֹ לֹא מַתֶּכֶת?', [['בַּרְזֶל', '🔩', 0], ['נְחֹשֶׁת', null, 0], ['זָהָב', '👑', 0], ['כֶּסֶף', '🥈', 0], ['אֲלוּמִינְיוּם', '🥫', 0], ['עוֹפֶרֶת', null, 0], ['בְּדִיל', null, 0], ['עֵץ', '🪵', 1], ['זְכוּכִית', '🥛', 1], ['פְּלַסְטִיק', '🧴', 1], ['גּוּמִי', null, 1], ['נְיָר', '📄', 1], ['צֶמֶר', '🧶', 1], ['חֶרֶס', '🏺', 1]],
    ['מַתֶּכֶת', 'לֹא מַתֶּכֶת'], ['זֹאת מַתֶּכֶת: הִיא מַבְרִיקָה, מוֹלִיכָה חֹם וְחַשְׁמַל, וְאֶפְשָׁר לְרַקֵּעַ אוֹתָהּ.', 'זֹאת לֹא מַתֶּכֶת: הַחֹמֶר הַזֶּה לֹא מוֹלִיךְ חַשְׁמַל וְאִי אֶפְשָׁר לְרַקֵּעַ אוֹתוֹ.']);
  // three metals with made-up letters, and a product that needs two properties
  function chooseMetal(r, K, tip) {
    var J = K.pick(r, [['שִׁלְדַּת אוֹפַנַּיִם', 'קַלָּה וְלֹא מַחְלִידָה', ['מִשְׁקָל', 'קַל', 'כָּבֵד'], ['מַחְלִידָה', NO, YES]], ['סִיר לְבִשּׁוּל', 'מוֹלִיכָה חֹם הֵיטֵב וְלֹא מַחְלִידָה', ['הוֹלָכַת חֹם', 'טוֹבָה', 'חַלָּשָׁה'], ['מַחְלִידָה', NO, YES]], ['חוּט חַשְׁמַל', 'מוֹלִיכָה חַשְׁמַל הֵיטֵב וְנִמְתַּחַת לְחוּט', ['הוֹלָכַת חַשְׁמַל', 'טוֹבָה', 'חַלָּשָׁה'], ['נִמְתַּחַת לְחוּט', YES, NO]],
      ['גֶּשֶׁר', 'חֲזָקָה וְזוֹלָה', ['חֹזֶק', 'חֲזָקָה', 'רַכָּה'], ['מְחִיר', 'זוֹל', 'יָקָר']], ['כֶּנֶף שֶׁל מָטוֹס', 'קַלָּה וַחֲזָקָה', ['מִשְׁקָל', 'קַל', 'כָּבֵד'], ['חֹזֶק', 'חֲזָקָה', 'רַכָּה']], ['תַּכְשִׁיט', 'מַבְרִיקָה וְלֹא מַחְלִידָה', ['בָּרָק', 'מַבְרִיקָה', 'עֲמוּמָה'], ['מַחְלִידָה', NO, YES]]]);
    var ok = K.ri(r, 0, 2), o = K.shuffle(r, [0, 1, 2].filter(function (x) { return x !== ok; })), V = [], W = [84, 106, 106], rows;
    V[ok] = [J[2][1], J[3][1]]; V[o[0]] = [J[2][2], J[3][1]]; V[o[1]] = [J[2][1], J[3][2]];
    rows = [['הַמַּתֶּכֶת', J[2][0], J[3][0]]].concat(V.map(function (v, i) { return [LET[i], v[0], v[1]]; }));
    return Q(r, K, { text: 'הַמּוּצָר: ' + J[0] + '. צָרִיךְ מַתֶּכֶת ' + J[1] + '. מָה בּוֹחֲרִים?', svg: T(rows, W), answer: LET[ok], options: ['א', 'ב', 'ג'], keep: true, tip: tip, ex: [{ say: 'בּוֹדְקִים אֶת שְׁתֵּי הַתְּכוּנוֹת. רַק מַתֶּכֶת ' + LET[ok] + ' מַתְאִימָה בִּשְׁתֵּיהֶן.', svg: T(rows, W, [(ok + 1) + ',1', (ok + 1) + ',2']) }, { say: 'בּוֹחֲרִים חֹמֶר לְפִי הַתְּכוּנוֹת שֶׁהַמּוּצָר צָרִיךְ.' }] });
  }
  var useSort = sorting('אֵיזוֹ תְּכוּנָה שֶׁל הַמַּתֶּכֶת חֲשׁוּבָה כָּאן?', [['סִיר לְבִשּׁוּל', '🍲', 0], ['מַחֲבַת', '🍳', 0], ['רַדְיָאטוֹר לְחִמּוּם', '♨️', 0], ['חוּט חַשְׁמַל', '🔌', 1], ['כֶּבֶל שֶׁל מַטְעֵן', '🔋', 1], ['קַו מֶתַח גָּבוֹהַּ', '⚡', 1], ['גֶּשֶׁר', '🌉', 2], ['שֶׁלֶד שֶׁל בִּנְיָן', '🏗️', 2], ['מַסְמֵר', '🔨', 2], ['פַּסֵּי רַכֶּבֶת', '🚆', 2], ['טַבַּעַת זָהָב', '💍', 3], ['מַרְאָה מְלֻטֶּשֶׁת', '🪞', 3], ['גָּבִיעַ', '🏆', 3]],
    ['הוֹלָכַת חֹם', 'הוֹלָכַת חַשְׁמַל', 'חֹזֶק וְקַשְׁיוּת', 'בָּרָק'], ['מַתֶּכֶת מוֹלִיכָה חֹם: הַחֹם עוֹבֵר דַּרְכָּהּ מַהֵר.', 'מַתֶּכֶת מוֹלִיכָה חַשְׁמַל: הַחַשְׁמַל זוֹרֵם דַּרְכָּהּ.', 'הַמַּתֶּכֶת חֲזָקָה וְקָשָׁה, וְהִיא נוֹשֵׂאת מִשְׁקָל גָּדוֹל בְּלִי לְהִשָּׁבֵר.', 'הַמַּתֶּכֶת מַבְרִיקָה: הִיא מַחֲזִירָה אוֹר.']);
  var workSort = sorting('אֵיזֶה עִבּוּד שֶׁל מַתֶּכֶת זֶה?', [['מַכִּים בְּפַטִּישׁ עַל לוּחַ עַד שֶׁהוּא דַּק', '🔨', 0], ['לוֹחֲצִים צוּרָה עַל נְיַר אֲלוּמִינְיוּם', null, 0], ['מְשַׁטְּחִים גּוּשׁ נְחֹשֶׁת לְמַגָּשׁ', null, 0], ['שׁוֹפְכִים מַתֶּכֶת נוֹזְלִית לְתַבְנִית', '🔥', 1], ['מַתֶּכֶת חַמָּה מִתְקָרֶרֶת בְּתוֹךְ תַּבְנִית', null, 1], ['מַקְדֵּחָה מוֹרִידָה שְׁבָבִים מֵהַמַּתֶּכֶת', '🌀', 2], ['מַחְדֵּד מוֹרִיד שְׁבָבִים מִמּוֹט בְּדִיל', null, 2], ['פְּצִירָה מְשַׁיֶּפֶת קָצֶה שֶׁל בֹּרֶג', null, 2]],
    ['רִקּוּעַ', 'יְצִיקָה', 'עִבּוּד שְׁבָבִי'], ['בְּרִקּוּעַ מַכִּים אוֹ לוֹחֲצִים, וְהַמַּתֶּכֶת מְשַׁנָּה צוּרָה בְּלִי לְהִשָּׁבֵר.', 'בִּיצִיקָה מַתִּיכִים אֶת הַמַּתֶּכֶת וְשׁוֹפְכִים אוֹתָהּ לְתַבְנִית.', 'בְּעִבּוּד שְׁבָבִי מוֹרִידִים חֲתִיכוֹת קְטַנּוֹת מֵהַמַּתֶּכֶת.']);
  var renewSort = sorting('מַשְׁאָב מִתְחַדֵּשׁ אוֹ מִתְכַּלֶּה?', [['אוֹר הַשֶּׁמֶשׁ', '☀️', 0], ['רוּחַ', '🌬️', 0], ['גַּלֵּי הַיָּם', '🌊', 0], ['פֶּחָם', null, 1], ['נֵפְט', '🛢️', 1], ['גַּז טִבְעִי', '🔥', 1], ['עַפְרוֹת בַּרְזֶל', '⛏️', 1], ['עַפְרוֹת נְחֹשֶׁת', '⛏️', 1], ['פוֹסְפָטִים', null, 1]],
    ['מִתְחַדֵּשׁ', 'מִתְכַּלֶּה'], ['הַמַּשְׁאָב הַזֶּה לֹא נִגְמָר כְּשֶׁמִּשְׁתַּמְּשִׁים בּוֹ. הוּא מִתְחַדֵּשׁ כָּל הַזְּמַן.', 'הַמַּשְׁאָב הַזֶּה נוֹצַר בְּמֶשֶׁךְ מִילְיוֹנֵי שָׁנִים. מָה שֶׁמּוֹצִיאִים לֹא חוֹזֵר.']);
  var sourceSort = sorting('מֵאֵיזֶה מַשְׁאַב טֶבַע זֶה מַגִּיעַ?', [['בַּקְבּוּק פְּלַסְטִיק', '🧴', 0], ['שַׂקִּית נַיְלוֹן', '🛍️', 0], ['דֶּלֶק לִמְכוֹנִית', '⛽', 0], ['מַסְמֵר בַּרְזֶל', '🔨', 1], ['חוּט נְחֹשֶׁת', '🔌', 1], ['פַּחִית אֲלוּמִינְיוּם', '🥫', 1], ['שֻׁלְחָן מֵעֵץ', '🪑', 2], ['דַּף נְיָר', '📄', 2], ['קַרְטוֹן', '📦', 2], ['מֶלַח בִּשּׁוּל', '🧂', 3]],
    ['נֵפְט', 'עַפְרוֹת מַתֶּכֶת', 'עֲצֵי יַעַר', 'מֵי יָם'], ['פְּלַסְטִיק וְדֶלֶק מְפִיקִים מִנֵּפְט גָּלְמִי.', 'מַתֶּכֶת מְפִיקִים מֵעַפְרָה שֶׁכּוֹרִים מֵהָאֲדָמָה.', 'עֵץ וּנְיָר מְקַבְּלִים מֵעֵצִים.', 'מְאַדִּים מֵי יָם, וְהַמֶּלַח נִשְׁאָר.']);
  var wasteBars = chart('כַּמָּה פְּסֹלֶת אָסְפָה הַכִּתָּה בְּשָׁבוּעַ?', ['נְיָר', 'פְּלַסְטִיק', 'מָזוֹן', 'מַתֶּכֶת', 'זְכוּכִית', 'קַרְטוֹן'], 2, 16, 1, 'בְּקִילוֹגְרָמִים', 'מֵאֵיזֶה סוּג הָיָה הֲכִי הַרְבֵּה?', 'מֵאֵיזֶה סוּג הָיָה הֲכִי מְעַט?');
  var wasteSort = sorting('אֵיזוֹ דֶּרֶךְ לְהַפְחִית פְּסֹלֶת זֹאת?', [['מְוַתְּרִים עַל כּוֹסוֹת חַד־פַּעֲמִיּוֹת', '🥤', 0], ['קוֹנִים רַק מָה שֶׁבֶּאֱמֶת צָרִיךְ', '🛒', 0], ['מְוַתְּרִים עַל קַשִּׁית', null, 0], ['בּוֹחֲרִים מוּצָר בְּלִי אֲרִיזָה', '🍎', 0], ['צִנְצֶנֶת רֵיקָה הוֹפֶכֶת לִכְלִי לְעֶפְרוֹנוֹת', '✏️', 1], ['בֶּגֶד קָטָן עוֹבֵר לְיֶלֶד צָעִיר יוֹתֵר', '👕', 1], ['קֻפְסַת נַעֲלַיִם מְשַׁמֶּשֶׁת לְאִחְסוּן', '📦', 1], ['מְתַקְּנִים צַעֲצוּעַ שָׁבוּר', '🧸', 1], ['פַּחִיּוֹת נִשְׁלָחוֹת לְהַתָּכָה', '🥫', 2], ['נְיָר יָשָׁן הוֹפֵךְ לִנְיָר חָדָשׁ', '📰', 2], ['זְכוּכִית מֻתֶּכֶת לְבַקְבּוּקִים חֲדָשִׁים', '🍾', 2], ['בַּקְבּוּקִים נֶאֱסָפִים לְמִפְעָל', '♻️', 2]],
    ['מְנִיעָה', 'שִׁמּוּשׁ חוֹזֵר', 'מִחְזוּר'], ['מְנִיעָה: הַפְּסֹלֶת בִּכְלָל לֹא נוֹצֶרֶת. זֹאת הַדֶּרֶךְ הַטּוֹבָה בְּיוֹתֵר.', 'שִׁמּוּשׁ חוֹזֵר: מִשְׁתַּמְּשִׁים שׁוּב בְּאוֹתוֹ חֵפֶץ, בְּלִי לְפָרֵק אוֹתוֹ.', 'מִחְזוּר: מְפָרְקִים אֶת הַחֹמֶר בְּמִפְעָל וּמְיַצְּרִים מִמֶּנּוּ מוּצָר חָדָשׁ.']);

  // ---------- rocks and soil ----------
  var ROCKS = [['גִּיר', 'בָּהִיר', 'צָפוּף', 'תּוֹסֵס'], ['בַּזֶּלֶת', 'שָׁחֹר־אָפֹר', 'צָפוּף, עִם חֲלָלִים', 'לֹא תּוֹסֵס'], ['גְּרָנִיט', 'מְנֻמָּר', 'גְּבִישִׁי', 'לֹא תּוֹסֵס'], ['כּוּרְכָּר', 'צְהַבְהַב', 'גַּרְגִּירִי', 'תּוֹסֵס']];
  function rockTable(r, K, tip) {
    var k = K.ri(r, 0, 3), c = ROCKS[k], W = [136, 150], rows = [['מָה בָּדְקוּ', 'מָה רָאוּ']].concat(K.shuffle(r, [['צֶבַע', c[1]], ['מִבְנֶה', c[2]], ['טִפַּת חֻמְצָה', c[3]]]));
    return Q(r, K, { text: 'בָּדְקוּ סֶלַע. לְאֵיזֶה סֶלַע מַתְאִימוֹת הַתּוֹצָאוֹת?', svg: T(rows, W), answer: c[0], options: ROCKS.map(function (x) { return x[0]; }), tip: tip, ex: [{ say: 'בּוֹדְקִים אֶת כָּל הַתְּכוּנוֹת יַחַד: צֶבַע, מִבְנֶה וּתְגוּבָה לְחֻמְצָה.', svg: T(rows, W, ['1,1', '2,1', '3,1']) }, { say: ['סֶלַע בָּהִיר וְצָפוּף שֶׁתּוֹסֵס בְּחֻמְצָה הוּא גִּיר.', 'סֶלַע כֵּהֶה וְצָפוּף שֶׁלֹּא תּוֹסֵס הוּא בַּזֶּלֶת.', 'סֶלַע מְנֻמָּר שֶׁרוֹאִים בּוֹ גְּבִישִׁים הוּא גְּרָנִיט.', 'סֶלַע צְהַבְהַב מִגַּרְגִּירֵי חוֹל שֶׁתּוֹסֵס בְּחֻמְצָה הוּא כּוּרְכָּר.'][k] }] });
  }
  function acidTable(r, K, tip) {
    var yes = r() < 0.5, nf = K.pick(r, [1, 2]), P = K.shuffle(r, yes ? [0, 1, 2] : [0, 3, nf]), want = yes ? 0 : nf, z = P.indexOf(want), W = [110, 150], rows = [['הַסֶּלַע', 'טִפַּת חֻמְצָה']].concat(P.map(function (p) { return [ROCKS[p][0], ROCKS[p][3]]; }));
    return Q(r, K, { text: 'טִפְטְפוּ חֻמְצָה עַל 3 סְלָעִים. אֵיזֶה סֶלַע ' + (yes ? 'מֵכִיל גִּיר?' : 'לֹא מֵכִיל גִּיר?'), svg: T(rows, W), answer: ROCKS[want][0], options: P.map(function (p) { return ROCKS[p][0]; }), tip: tip, ex: [{ say: 'סֶלַע שֶׁיֵּשׁ בּוֹ גִּיר תּוֹסֵס כְּשֶׁמְּטַפְטְפִים עָלָיו חֻמְצָה: עוֹלוֹת בּוּעוֹת.', svg: T(rows, W, [(z + 1) + ',1']) }] });
  }
  function scratch(r, K, tip) {
    var P = K.shuffle(r, ['א', 'ב', 'ג']), hard = r() < 0.5, sw = r() < 0.5, a = 'סֶלַע ' + P[0] + ' שׂוֹרֵט אֶת סֶלַע ' + P[1], b = 'סֶלַע ' + P[1] + ' שׂוֹרֵט אֶת סֶלַע ' + P[2], ans = hard ? P[0] : P[2];
    return Q(r, K, { text: (sw ? b + '. ' + a : a + '. ' + b) + '. אֵיזֶה סֶלַע הֲכִי ' + (hard ? 'קָשֶׁה?' : 'רַךְ?'), answer: ans, options: ['א', 'ב', 'ג'], keep: true, tip: tip, ex: [{ say: 'סֶלַע קָשֶׁה שׂוֹרֵט סֶלַע רַךְ מִמֶּנּוּ. מְסַדְּרִים לְפִי הַסֵּדֶר.', big: P[0] + '  ←  ' + P[1] + '  ←  ' + P[2] }, { say: 'מֵהַקָּשֶׁה לָרַךְ: ' + P[0] + ', ' + P[1] + ', ' + P[2] + '. לָכֵן הַתְּשׁוּבָה הִיא ' + ans + '.' }] });
  }
  var rockFair = design({ sides: ['סֶלַע א', 'סֶלַע ב'], rows: [['סוּג הַסֶּלַע', 'גִּיר', 'בַּזֶּלֶת'], ['הַנּוֹזֵל', 'חֹמֶץ', 'מַיִם'], ['מִסְפַּר הַטִּפּוֹת', '3', '10']] });
  // a funnel with soil over a measuring cylinder; v: millilitres that passed
  function funnel(x, v, sand, name, mark) {
    var b = 156, k = 0.86, y = b - v * k, s = '', i;
    s += path('M' + (x - 34) + ',10 H' + (x + 34) + ' L' + (x + 6) + ',46 V58 H' + (x - 6) + ' V46 z', sand ? '#f3d98f' : '#b9764f', INK, 3);
    for (i = 0; i < (sand ? 7 : 16); i++) { var yy = 15 + (i * 23 % 20), hw = 30 - (yy - 10) * 0.78; s += circ(x + ((i * 37 % 45) / 22 - 1) * hw, yy, sand ? 3 : 1.3, sand ? '#d9a441' : '#7d4a2c'); }
    s += rect(x - 21, y, 42, b - y, '#8ecbff') + path('M' + (x - 22) + ',62 V' + b + ' H' + (x + 22) + ' V62', 'none', INK, 3) + op(rect(x - 17, 68, 5, b - 74, '#ffffff', 'none', 0, 2), 0.55);
    for (i = 20; i <= 100; i += 20) s += line(x + 22, b - i * k, x + 12, b - i * k, INK, 2) + txt(x + 39, b - i * k, i, 13);
    return s + tag(x - 46, 24, name) + (mark ? line(x - 27, y, x + 25, y, RED, 3) : '');
  }
  function percol(r, K, tip) {
    var sandA = r() < 0.5, a = K.ri(r, 6, 9) * 10, c = K.ri(r, 1, 4) * 10, t = K.ri(r, 0, 3), v = sandA ? [a, c] : [c, a], z = K.ri(r, 0, 1), on = 'שָׁפְכוּ 100 מ"ל מַיִם עַל כָּל קַרְקַע. ';
    function pic(m) { return S(300, 164, funnel(222, v[0], sandA, 'א', m) + funnel(82, v[1], !sandA, 'ב', m)); }
    if (t === 0) return Q(r, K, { text: on + 'בְּאֵיזֶה מַשְׁפֵּךְ הַקַּרְקַע חוֹלִית?', svg: pic(), answer: sandA ? 'א' : 'ב', options: ['א', 'ב'], keep: true, tip: tip, ex: [{ say: 'בְּקַרְקַע חוֹלִית הַגַּרְגִּירִים גְּדוֹלִים, וְהַמַּיִם מְחַלְחֲלִים מַהֵר.', svg: pic(1) }, { say: 'בְּמַשְׁפֵּךְ ' + (sandA ? 'א' : 'ב') + ' עָבְרוּ יוֹתֵר מַיִם: ' + a + ' מ"ל.' }] });
    if (t === 1) return Q(r, K, { text: on + 'כַּמָּה מ"ל נִשְׁאֲרוּ בְּתוֹךְ הַקַּרְקַע בְּמַשְׁפֵּךְ ' + LET[z] + '?', svg: pic(), answer: 100 - v[z], options: nums(100 - v[z], [v[z], 100 - v[1 - z], 100]), tip: tip, ex: [{ say: 'קוֹרְאִים כַּמָּה מַיִם עָבְרוּ לַמְּשׂוּרָה: ' + v[z] + ' מ"ל.', svg: pic(1) }, { say: 'מָה שֶׁלֹּא עָבַר נִשְׁאַר בַּקַּרְקַע.', big: '100 − ' + v[z] + ' = ' + (100 - v[z]), ltr: true }] });
    if (t === 2) return Q(r, K, { text: on + 'בְּכַמָּה מ"ל עָבְרוּ יוֹתֵר מַיִם בַּקַּרְקַע הַחוֹלִית?', svg: pic(), answer: a - c, options: nums(a - c, [a, c, a + c]), tip: tip, ex: [{ say: 'קוֹרְאִים אֶת שְׁתֵּי הַמְּשׂוּרוֹת: ' + a + ' וְגַם ' + c + '.', svg: pic(1) }, { say: 'מְחַסְּרִים אֶת הַקָּטָן מֵהַגָּדוֹל.', big: a + ' − ' + c + ' = ' + (a - c), ltr: true }] });
    return Q(r, K, { text: on + 'אֵיזוֹ קַרְקַע מַחֲזִיקָה יוֹתֵר מַיִם?', svg: pic(), answer: sandA ? 'ב' : 'א', options: ['א', 'ב'], keep: true, tip: tip, ex: [{ say: 'בְּקַרְקַע חַרְסִיתִית הַגַּרְגִּירִים זְעִירִים. הַמַּיִם עוֹבְרִים לְאַט וְנִשְׁאָרִים בָּהּ.', svg: pic(1) }, { say: 'בְּמַשְׁפֵּךְ ' + (sandA ? 'ב' : 'א') + ' עָבְרוּ רַק ' + c + ' מ"ל. הַשְּׁאָר נִשְׁאַר בַּקַּרְקַע.' }] });
  }
  var soilFair = design({ sides: ['מַשְׁפֵּךְ א', 'מַשְׁפֵּךְ ב'], rows: [['סוּג הַקַּרְקַע', 'חוֹלִית', 'חַרְסִיתִית'], ['כַּמּוּת הַמַּיִם', '100 מ"ל', '200 מ"ל'], ['כַּמּוּת הַקַּרְקַע', 'כּוֹס אַחַת', '2 כּוֹסוֹת'], ['זְמַן הַהַמְתָּנָה', '5 דַּקּוֹת', '10 דַּקּוֹת']] });
  var soilSort = sorting('לְאֵיזוֹ קַרְקַע זֶה מַתְאִים?', [['גַּרְגִּירִים גְּדוֹלִים שֶׁרוֹאִים בָּעַיִן', '👀', 0], ['הַמַּיִם מְחַלְחֲלִים מַהֵר', '💧', 0], ['מִתְפּוֹרֶרֶת בֵּין הָאֶצְבָּעוֹת', '✋', 0], ['מִתְיַבֶּשֶׁת מַהֵר אַחֲרֵי גֶּשֶׁם', '☀️', 0], ['גַּרְגִּירִים זְעִירִים שֶׁלֹּא רוֹאִים', '🔍', 1], ['הַמַּיִם מְחַלְחֲלִים לְאַט', '💧', 1], ['כְּשֶׁהִיא רְטֻבָּה אֶפְשָׁר לָלוּשׁ אוֹתָהּ', '🏺', 1], ['שְׁלוּלִיּוֹת נִשְׁאָרוֹת עָלֶיהָ זְמַן רַב', '🌧️', 1]],
    ['קַרְקַע חוֹלִית', 'קַרְקַע חַרְסִיתִית'], ['בְּקַרְקַע חוֹלִית הַגַּרְגִּירִים גְּדוֹלִים, וּבֵינֵיהֶם רְוָחִים גְּדוֹלִים.', 'בְּקַרְקַע חַרְסִיתִית הַגַּרְגִּירִים זְעִירִים וּצְפוּפִים, וְהִיא עִסָּתִית.']);
  var quarrySort = sorting('מָה זֶה?', [['אֲבָק מְכַסֶּה אֶת הַצְּמָחִים שֶׁלְּיַד הַמַּחְצָבָה', '🌿', 0], ['רַעַשׁ שֶׁל פִּצּוּצִים וּמַשָּׂאִיּוֹת', '🚚', 0], ['בּוֹר גָּדוֹל נִשְׁאָר בָּהָר', '⛰️', 0], ['בֵּית הַגִּדּוּל שֶׁל הַצְּבָאִים נֶהֱרַס', '🦌', 0], ['שְׁפָכִים זוֹרְמִים אֶל הַקַּרְקַע', null, 0], ['שׁוֹתְלִים צְמָחִים בְּמַחְצָבָה יְשָׁנָה', '🌱', 1], ['מַכְרִיזִים עַל שְׁמוּרַת טֶבַע', '🏞️', 1], ['חוֹקְקִים חֹק נֶגֶד זִהוּם קַרְקַע', '📜', 1], ['כִּתָּה מְאַמֶּצֶת אֲתַר טֶבַע', '🧹', 1], ['מַרְטִיבִים דְּרָכִים כְּדֵי שֶׁלֹּא יַעֲלֶה אֲבָק', '🚿', 1]],
    ['פְּגִיעָה בַּסְּבִיבָה', 'פִּתְרוֹן שֶׁשּׁוֹמֵר עַל הַסְּבִיבָה'], ['זֶה מְחִיר סְבִיבָתִי: פְּעֻלַּת הָאָדָם פּוֹגַעַת בַּנּוֹף, בַּצְּמָחִים אוֹ בְּבַעֲלֵי הַחַיִּים.', 'זֶה פִּתְרוֹן: פְּעֻלָּה שֶׁמְּצַמְצֶמֶת אֶת הַנֶּזֶק אוֹ מְשַׁקֶּמֶת אֶת הַסְּבִיבָה.']);
  var stoneUse = sorting('בְּמָה מִשְׁתַּמְּשִׁים כָּאן?', [['מְגַדְּלִים חִטָּה בַּשָּׂדֶה', '🌾', 0], ['שׁוֹתְלִים עֵצִים בְּמַטָּע', '🌳', 0], ['מְיַצְּרִים לְבֵנִים מֵחֹמֶר', '🧱', 0], ['מְרַצְּפִים מִדְרָכָה', null, 1], ['בּוֹנִים קִיר מֵאֶבֶן', '🏠', 1], ['מַתְקִינִים מִשְׁטַח עֲבוֹדָה בַּמִּטְבָּח', '🍽️', 1], ['מְפַסְּלִים פֶּסֶל', '🗿', 1]],
    ['קַרְקַע', 'סֶלַע'], ['הַקַּרְקַע מְשַׁמֶּשֶׁת לְחַקְלָאוּת וּלְחָמְרֵי בְּנִיָּה.', 'סְלָעִים חוֹצְבִים, וּמִשְׁתַּמְּשִׁים בָּהֶם לִבְנִיָּה, לְרִצּוּף וּלְמִשְׁטָחִים.']);
  var dustBars = chart('כַּמָּה אֲבָק מָדְדוּ לְיַד הַמַּחְצָבָה?', ['יוֹם א', 'יוֹם ב', 'יוֹם ג', 'יוֹם ד', 'יוֹם ה'], 10, 90, 10, 'בִּיחִידוֹת', 'בְּאֵיזֶה יוֹם הָיָה הֲכִי הַרְבֵּה אֲבָק?', 'בְּאֵיזֶה יוֹם הָיָה הֲכִי מְעַט אֲבָק?');

  // ---------- astronomy ----------
  var PLN = ['כּוֹכַב חַמָּה', 'נֹגַהּ', 'כַּדּוּר הָאָרֶץ', 'מַאְדִּים', 'צֶדֶק', 'שַׁבְּתַאי', 'אוּרָנוּס', 'נֶפְּטוּן'], ORD = ['הָרִאשׁוֹן', 'הַשֵּׁנִי', 'הַשְּׁלִישִׁי', 'הָרְבִיעִי', 'הַחֲמִישִׁי', 'הַשִּׁשִּׁי', 'הַשְּׁבִיעִי', 'הַשְּׁמִינִי'];
  function stars(n) { var s = '', i; for (i = 0; i < n; i++) s += circ(8 + (i * 67) % 284, 6 + (i * 41) % 132, i % 3 ? 1 : 1.6, '#ffffff'); return s; }
  // the sun on the right and the eight planets in their order (sizes and distances are not to scale)
  function planets(mark) {
    var X = [236, 212, 186, 162, 128, 88, 52, 22], R = [4.5, 6.5, 7, 5.5, 16, 12.5, 9, 8.5], C = ['#b9b3c4', '#f2d38a', '#4aa8ff', '#e0623f', '#e8a96b', '#e6cf8f', '#8fe0e0', '#5b82ff'], s = rect(0, 0, 300, 146, SKY, 'none', 0, 14) + stars(22), i;
    s += circ(322, 78, 70, '#ffb300') + circ(322, 78, 62, '#ffd84a') + op(ell(280, 44, 14, 7, '#ffffff', 'none', 0, -50), 0.6);
    for (i = 0; i < 8; i++) {
      if (i === 5) s += ell(X[i], 78, 21, 5.5, 'none', '#f7e7b5', 3, -18);
      s += ball(X[i], 78, R[i], C[i], '#17102b');
      if (i === 2) s += circ(X[i] + 1.5, 76, 2.6, '#3fbf9b');
      if (i === 4) s += line(X[i] - 13, 73, X[i] + 13, 73, '#c9814a', 2.5) + line(X[i] - 14, 82, X[i] + 14, 82, '#c9814a', 2.5);
      if (i === 5) s += path('M' + (X[i] - 20) + ',84.5 Q' + X[i] + ',92 ' + (X[i] + 20) + ',71.5', 'none', '#f7e7b5', 3);
    }
    if (mark != null) s += arrow(X[mark], 22, X[mark], 78 - R[mark] - 7, '#ff5c7a', 4.5);
    return S(300, 146, s);
  }
  function planetQ(r, K, tip) {
    var k = K.ri(r, 0, 7), t = K.ri(r, 0, 2), near = [k - 2, k - 1, k + 1, k + 2, k + 3, k - 3].filter(function (x) { return x >= 0 && x < 8; }).slice(0, 3).map(function (x) { return PLN[x]; });
    if (t === 0) return Q(r, K, { text: 'אֵיזֶה כּוֹכַב לֶכֶת מְסֻמָּן בְּחֵץ? הַשֶּׁמֶשׁ מִיָּמִין.', svg: planets(k), answer: PLN[k], options: [PLN[k]].concat(near), tip: tip, ex: [{ say: 'סוֹפְרִים מֵהַשֶּׁמֶשׁ: כּוֹכַב חַמָּה, נֹגַהּ, כַּדּוּר הָאָרֶץ, מַאְדִּים, צֶדֶק, שַׁבְּתַאי, אוּרָנוּס, נֶפְּטוּן.', svg: planets(k) }, { say: 'הַחֵץ מַצְבִּיעַ עַל כּוֹכַב הַלֶּכֶת ' + ORD[k] + ' מֵהַשֶּׁמֶשׁ: ' + PLN[k] + '.' }] });
    if (t === 1) return Q(r, K, { text: 'כַּמָּה כּוֹכְבֵי לֶכֶת יֵשׁ בֵּין הַשֶּׁמֶשׁ לְבֵין ' + PLN[k] + '?', svg: planets(), answer: k, options: nums(k, [k + 1, k - 1, 7 - k, k + 2]), tip: tip, ex: [{ say: PLN[k] + ' הוּא כּוֹכַב הַלֶּכֶת ' + ORD[k] + ' מֵהַשֶּׁמֶשׁ.', svg: planets(k) }, { say: 'לְפָנָיו יֵשׁ ' + k + ' כּוֹכְבֵי לֶכֶת.' }] });
    return Q(r, K, { text: 'אֵיזֶה כּוֹכַב לֶכֶת הוּא ' + ORD[k] + ' מֵהַשֶּׁמֶשׁ?', svg: planets(), answer: PLN[k], options: [PLN[k]].concat(near), tip: tip, ex: [{ say: 'סוֹפְרִים מֵהַשֶּׁמֶשׁ, מִיָּמִין לִשְׂמֹאל.', svg: planets(k) }, { say: 'כּוֹכַב הַלֶּכֶת ' + ORD[k] + ' הוּא ' + PLN[k] + '.' }] });
  }
  // the time of one round about the sun: the inner planets in days, the outer ones in years of the earth (rounded)
  function yearTable(r, K, tip) {
    var inner = r() < 0.5, D = inner ? [[0, 88], [1, 225], [2, 365], [3, 687]] : [[4, 12], [5, 29], [6, 84], [7, 165]], A = K.shuffle(r, K.sample(r, D, 3)), t = K.ri(r, 0, 3), W = [150, 130], g = A.map(function (a) { return a[1]; }), mx = g.indexOf(Math.max.apply(null, g)), mn = g.indexOf(Math.min.apply(null, g)), z, n;
    var rows = [['כּוֹכַב הַלֶּכֶת', inner ? 'הַקָּפָה בְּיָמִים' : 'הַקָּפָה בִּשְׁנוֹת אֶרֶץ']].concat(A.map(function (a) { return [PLN[a[0]], a[1]]; })), on = 'הַטַּבְלָה: כַּמָּה זְמַן נִמְשֶׁכֶת הַקָּפָה סְבִיב הַשֶּׁמֶשׁ. ', names = A.map(function (a) { return PLN[a[0]]; });
    if (t === 0) return Q(r, K, { text: on + 'לְמִי הַשָּׁנָה הָאֲרֻכָּה בְּיוֹתֵר?', svg: T(rows, W), answer: names[mx], options: names, tip: tip, ex: [{ say: 'שָׁנָה שֶׁל כּוֹכַב לֶכֶת הִיא הַקָּפָה אַחַת סְבִיב הַשֶּׁמֶשׁ. מְחַפְּשִׂים אֶת הַמִּסְפָּר הַגָּדוֹל.', svg: T(rows, W, [(mx + 1) + ',1']) }] });
    if (t === 1) return Q(r, K, { text: on + 'מִי מֵהֶם הֲכִי קָרוֹב לַשֶּׁמֶשׁ?', svg: T(rows, W), answer: names[mn], options: names, tip: tip, ex: [{ say: 'כּוֹכַב לֶכֶת קָרוֹב לַשֶּׁמֶשׁ מַשְׁלִים הַקָּפָה בִּזְמַן קָצָר יוֹתֵר.', svg: T(rows, W, [(mn + 1) + ',1']) }] });
    if (t === 2) return Q(r, K, { text: on + 'מִי מֵהֶם הֲכִי רָחוֹק מֵהַשֶּׁמֶשׁ?', svg: T(rows, W), answer: names[mx], options: names, tip: tip, ex: [{ say: 'כּוֹכַב לֶכֶת רָחוֹק מֵהַשֶּׁמֶשׁ עוֹבֵר דֶּרֶךְ אֲרֻכָּה יוֹתֵר, וְהַהַקָּפָה שֶׁלּוֹ אֲרֻכָּה.', svg: T(rows, W, [(mx + 1) + ',1']) }] });
    if (inner) { z = K.ri(r, 0, 2); n = A[z][1] > 365 ? 'אֲרֻכָּה מִשָּׁנָה שֶׁלָּנוּ' : A[z][1] < 365 ? 'קְצָרָה מִשָּׁנָה שֶׁלָּנוּ' : 'שָׁוָה לְשָׁנָה שֶׁלָּנוּ';
      return Q(r, K, { text: on + 'הַשָּׁנָה שֶׁל ' + names[z] + ' הִיא:', svg: T(rows, W), answer: n, options: ['קְצָרָה מִשָּׁנָה שֶׁלָּנוּ', 'שָׁוָה לְשָׁנָה שֶׁלָּנוּ', 'אֲרֻכָּה מִשָּׁנָה שֶׁלָּנוּ'], keep: true, tip: tip, ex: [{ say: 'שָׁנָה בְּכַדּוּר הָאָרֶץ נִמְשֶׁכֶת 365 יָמִים. מַשְׁוִים אֵלֶיהָ.', svg: T(rows, W, [(z + 1) + ',1']) }] }); }
    z = K.ri(r, 0, 1); n = K.ri(r, 2, 4);
    return Q(r, K, { text: (z ? 'שַׁבְּתַאי מַקִּיף אֶת הַשֶּׁמֶשׁ בְּ־29' : 'צֶדֶק מַקִּיף אֶת הַשֶּׁמֶשׁ בְּ־12') + ' שְׁנוֹת אֶרֶץ, בְּעֵרֶךְ. כַּמָּה שְׁנוֹת אֶרֶץ הֵן ' + n + ' הַקָּפוֹת שֶׁלּוֹ?', answer: n * (z ? 29 : 12), options: nums(n * (z ? 29 : 12), [n + (z ? 29 : 12), (n + 1) * (z ? 29 : 12), (n - 1) * (z ? 29 : 12)]), tip: tip, ex: [{ say: 'כּוֹפְלִים אֶת זְמַן הַהַקָּפָה בְּמִסְפַּר הַהַקָּפוֹת.', big: (z ? 29 : 12) + ' × ' + n + ' = ' + n * (z ? 29 : 12), ltr: true }] });
  }
  // the earth and the light of the sun; lit: the side of the sun (1 right, 0 left); la: the letter on the right
  function earth(right, la, lb, mark) {
    var s = rect(0, 0, 300, 150, SKY, 'none', 0, 14) + stars(16), sx = right ? 318 : -18, i, d = right ? 1 : -1;
    s += circ(sx, 75, 64, '#ffb300') + circ(sx, 75, 56, '#ffd84a');
    for (i = -1; i <= 1; i++) s += arrow(sx - d * 76, 75 + i * 34, sx - d * 104, 75 + i * 34, '#ffd84a', 3.5);
    s += ball(150, 75, 44, '#4aa8ff', '#17102b') + path('M132,50 q14,-6 20,6 q-4,12 -16,8 z M160,80 q16,-2 14,14 q-10,8 -16,-2 z', '#3fbf9b', 'none', 0);
    s += op('<path d="M150,31 A44,44 0 0 ' + (right ? 0 : 1) + ' 150,119 z" fill="#0c0720"/>', 0.62);
    s += tag(183, 75, la, mark === la) + tag(117, 75, lb, mark === lb);
    return S(300, 150, s);
  }
  function dayNight(r, K, tip) {
    var right = r() < 0.5, sw = r() < 0.5, la = sw ? 'ב' : 'א', lb = sw ? 'א' : 'ב', day = right ? la : lb, night = right ? lb : la, t = K.ri(r, 0, 2);
    if (t === 0) return Q(r, K, { text: 'בְּאֵיזוֹ נְקֻדָּה עַל כַּדּוּר הָאָרֶץ יוֹם עַכְשָׁו?', svg: earth(right, la, lb), answer: day, options: ['א', 'ב'], keep: true, tip: tip, ex: [{ say: 'הַצַּד שֶׁפּוֹנֶה אֶל הַשֶּׁמֶשׁ מוּאָר, וּבוֹ יוֹם.', svg: earth(right, la, lb, day) }] });
    if (t === 1) return Q(r, K, { text: 'בְּאֵיזוֹ נְקֻדָּה עַל כַּדּוּר הָאָרֶץ לַיְלָה עַכְשָׁו?', svg: earth(right, la, lb), answer: night, options: ['א', 'ב'], keep: true, tip: tip, ex: [{ say: 'הַצַּד שֶׁאֵינוֹ פּוֹנֶה אֶל הַשֶּׁמֶשׁ חָשׁוּךְ, וּבוֹ לַיְלָה.', svg: earth(right, la, lb, night) }] });
    return Q(r, K, { text: 'בִּנְקֻדָּה ' + night + ' לַיְלָה עַכְשָׁו. מָה יִהְיֶה שָׁם בְּעוֹד 12 שָׁעוֹת?', svg: earth(right, la, lb), answer: 'יוֹם', options: ['יוֹם', 'לַיְלָה', 'אִי אֶפְשָׁר לָדַעַת'], keep: true, tip: tip, ex: [{ say: 'כַּדּוּר הָאָרֶץ מִסְתּוֹבֵב סְבִיב צִירוֹ פַּעַם בְּ־24 שָׁעוֹת.', svg: earth(right, la, lb, night) }, { say: 'בְּ־12 שָׁעוֹת הוּא מַשְׁלִים חֲצִי סִבּוּב, וְהַנְּקֻדָּה עוֹבֶרֶת לַצַּד הַמּוּאָר.' }] });
  }
  var cycleSort = sorting('כַּמָּה זְמַן זֶה נִמְשָׁךְ?', [['סִבּוּב אֶחָד שֶׁל כַּדּוּר הָאָרֶץ סְבִיב צִירוֹ', '🌍', 0], ['הַקָּפָה אַחַת שֶׁל הַיָּרֵחַ סְבִיב כַּדּוּר הָאָרֶץ', '🌙', 1], ['הַקָּפָה אַחַת שֶׁל כַּדּוּר הָאָרֶץ סְבִיב הַשֶּׁמֶשׁ', '☀️', 2], ['מִזְּרִיחָה אַחַת עַד הַזְּרִיחָה הַבָּאָה', '🌅', 0], ['מִיָּרֵחַ מָלֵא אֶחָד עַד הַיָּרֵחַ הַמָּלֵא הַבָּא', '🌕', 1], ['מֵאָבִיב אֶחָד עַד הָאָבִיב הַבָּא', '🌷', 2]],
    ['יְמָמָה', 'בְּעֵרֶךְ חֹדֶשׁ', 'שָׁנָה'], ['כַּדּוּר הָאָרֶץ מִסְתּוֹבֵב סְבִיב צִירוֹ פַּעַם בִּימָמָה: 24 שָׁעוֹת.', 'הַיָּרֵחַ מַקִּיף אֶת כַּדּוּר הָאָרֶץ בְּעֵרֶךְ פַּעַם בְּחֹדֶשׁ.', 'כַּדּוּר הָאָרֶץ מַקִּיף אֶת הַשֶּׁמֶשׁ פַּעַם בְּשָׁנָה: בְּעֵרֶךְ 365 יָמִים.']);
  function cycleCalc(r, K, tip) {
    var t = K.ri(r, 0, 3), n = K.ri(r, 2, 9), a;
    if (t === 0) { a = n * 24; return Q(r, K, { text: 'כַּדּוּר הָאָרֶץ הִסְתּוֹבֵב ' + n + ' פְּעָמִים סְבִיב צִירוֹ. כַּמָּה שָׁעוֹת עָבְרוּ?', pic: '🌍', answer: a, options: nums(a, [n, n + 24, a + 24, a - 24]), tip: tip, ex: [{ say: 'סִבּוּב אֶחָד סְבִיב הַצִּיר נִמְשָׁךְ יְמָמָה: 24 שָׁעוֹת.', big: n + ' × 24 = ' + a, ltr: true }] }); }
    if (t === 1) return Q(r, K, { text: 'כַּדּוּר הָאָרֶץ הִקִּיף אֶת הַשֶּׁמֶשׁ ' + n + ' פְּעָמִים. כַּמָּה זְמַן עָבַר?', pic: '☀️', answer: n + ' שָׁנִים', options: [n + ' שָׁנִים', n + ' חֳדָשִׁים', n + ' יְמָמוֹת', n + ' שָׁבוּעוֹת'], tip: tip, ex: [{ say: 'הַקָּפָה אַחַת שֶׁל כַּדּוּר הָאָרֶץ סְבִיב הַשֶּׁמֶשׁ נִמְשֶׁכֶת שָׁנָה.' }] });
    if (t === 2) return Q(r, K, { text: 'הַיָּרֵחַ הִקִּיף אֶת כַּדּוּר הָאָרֶץ ' + n + ' פְּעָמִים. כַּמָּה זְמַן עָבַר, בְּעֵרֶךְ?', pic: '🌙', answer: n + ' חֳדָשִׁים', options: [n + ' שָׁנִים', n + ' חֳדָשִׁים', n + ' יְמָמוֹת', n + ' שָׁבוּעוֹת'], tip: tip, ex: [{ say: 'הַקָּפָה אַחַת שֶׁל הַיָּרֵחַ סְבִיב כַּדּוּר הָאָרֶץ נִמְשֶׁכֶת בְּעֵרֶךְ חֹדֶשׁ.' }] });
    return Q(r, K, { text: 'כַּדּוּר הָאָרֶץ הִסְתּוֹבֵב ' + n + ' פְּעָמִים סְבִיב צִירוֹ. כַּמָּה זְמַן עָבַר?', pic: '🌍', answer: n + ' יְמָמוֹת', options: [n + ' שָׁנִים', n + ' חֳדָשִׁים', n + ' יְמָמוֹת', n + ' שָׁעוֹת'], tip: tip, ex: [{ say: 'סִבּוּב אֶחָד שֶׁל כַּדּוּר הָאָרֶץ סְבִיב צִירוֹ נִמְשָׁךְ יְמָמָה אַחַת.' }] });
  }
  var toolSort = sorting('אֵיזֶה אֶמְצָעִי מַתְאִים?', [['לִרְאוֹת כּוֹכָבִים רְחוֹקִים מְאוֹד', '✨', 0], ['לְצַלֵּם גָּלַקְסְיוֹת רְחוֹקוֹת', '🌌', 0], ['לְהִסְתַּכֵּל עַל הַטַּבָּעוֹת שֶׁל שַׁבְּתַאי', null, 0], ['לְצַלֵּם עֲנָנִים מִלְמַעְלָה לְתַחֲזִית', '🌦️', 1], ['לְהַעֲבִיר שִׁדּוּרֵי טֶלֶוִיזְיָה', '📺', 1], ['לַעֲזֹר לְנִוּוּט בַּטֵּלֵפוֹן', '🗺️', 1], ['לָגוּר בֶּחָלָל חֳדָשִׁים רַבִּים', '👩‍🚀', 2], ['לַעֲרֹךְ נִסּוּיִים בְּלִי כֹּחַ מְשִׁיכָה מֻרְגָּשׁ', '🧪', 2], ['לְהַעֲלוֹת לַוְיָן מֵהָאָרֶץ לֶחָלָל', '🔥', 3], ['לְהָרִים חֲלָלִית מֵעַל פְּנֵי הָאָרֶץ', '🔥', 3]],
    ['טֶלֶסְקוֹפּ', 'לַוְיָן', 'תַּחֲנַת חָלָל', 'טִיל שִׁגּוּר'], ['טֶלֶסְקוֹפּ אוֹסֵף אוֹר, וּמַרְאֶה גּוּפִים רְחוֹקִים גְּדוֹלִים וּבְרוּרִים.', 'לַוְיָן מַקִּיף אֶת כַּדּוּר הָאָרֶץ, מְצַלֵּם וּמַעֲבִיר מֵידָע.', 'בְּתַחֲנַת חָלָל אַסְטְרוֹנָאוּטִים גָּרִים וְעוֹרְכִים נִסּוּיִים.', 'טִיל שִׁגּוּר נוֹתֵן אֶת הַדְּחִיפָה הַחֲזָקָה שֶׁנְּחוּצָה כְּדֵי לְהַגִּיעַ לֶחָלָל.']);
  var EVT = [['הַלַּוְיָן הָרִאשׁוֹן בָּעוֹלָם', 1957], ['הָאָדָם הָרִאשׁוֹן בֶּחָלָל', 1961], ['הָאָדָם הָרִאשׁוֹן עַל הַיָּרֵחַ', 1969], ['הַלַּוְיָן הַיִּשְׂרְאֵלִי אֹפֶק 1', 1988], ['טֶלֶסְקוֹפּ הֶחָלָל הַאבֶּל', 1990], ['אִילָן רָמוֹן בֶּחָלָל', 2003], ['הַחֲלָלִית בְּרֵאשִׁית', 2019]];
  function spaceYears(r, K, tip) {
    var A = K.shuffle(r, K.sample(r, EVT, 4)), t = K.ri(r, 0, 2), W = [176, 80], g = A.map(function (a) { return a[1]; }), mn = g.indexOf(Math.min.apply(null, g)), mx = g.indexOf(Math.max.apply(null, g)), i = K.ri(r, 0, 3), j = (i + K.ri(r, 1, 3)) % 4, d = Math.abs(g[i] - g[j]);
    var rows = [['הָאֵרוּעַ', 'הַשָּׁנָה']].concat(A), names = A.map(function (a) { return a[0]; });
    if (t === 0) return Q(r, K, { text: 'לְפִי הַטַּבְלָה, מָה קָרָה רִאשׁוֹן?', svg: T(rows, W), answer: names[mn], options: names, tip: tip, ex: [{ say: 'מְחַפְּשִׂים אֶת הַשָּׁנָה הַמֻּקְדֶּמֶת בְּיוֹתֵר: ' + g[mn] + '.', svg: T(rows, W, [(mn + 1) + ',1']) }] });
    if (t === 1) return Q(r, K, { text: 'לְפִי הַטַּבְלָה, מָה קָרָה אַחֲרוֹן?', svg: T(rows, W), answer: names[mx], options: names, tip: tip, ex: [{ say: 'מְחַפְּשִׂים אֶת הַשָּׁנָה הַמְּאֻחֶרֶת בְּיוֹתֵר: ' + g[mx] + '.', svg: T(rows, W, [(mx + 1) + ',1']) }] });
    return Q(r, K, { text: 'כַּמָּה שָׁנִים עָבְרוּ בֵּין שְׁנֵי הָאֵרוּעִים הַמְּסֻמָּנִים?', svg: T(rows, W, [(i + 1) + ',1', (j + 1) + ',1']), answer: d, options: nums(d, [d + 10, d - 10, d + 2, d - 1]), tip: tip, ex: [{ say: 'מְחַסְּרִים אֶת הַשָּׁנָה הַמֻּקְדֶּמֶת מֵהַשָּׁנָה הַמְּאֻחֶרֶת.', big: Math.max(g[i], g[j]) + ' − ' + Math.min(g[i], g[j]) + ' = ' + d, ltr: true }] });
  }

  // ---------- technology ----------
  var STEPS = ['מְזַהִים צֹרֶךְ', 'מַגְדִּירִים דְּרִישׁוֹת', 'מַעֲלִים רַעְיוֹנוֹת', 'בּוֹחֲרִים פִּתְרוֹן', 'בּוֹנִים אַבְטִיפּוּס', 'בּוֹדְקִים וּמְשַׁפְּרִים'];
  function stepsQ(r, K, tip) {
    var t = K.ri(r, 0, 2), k, P, ex = [{ say: 'סֵדֶר הַתֶּכֶן: צֹרֶךְ, דְּרִישׁוֹת, רַעְיוֹנוֹת, בְּחִירָה, אַבְטִיפּוּס, בְּדִיקָה וְשִׁפּוּר.' }];
    if (t === 0) { P = K.sample(r, [0, 1, 2, 3, 4, 5], K.ri(r, 3, 4)).sort().map(function (i) { return STEPS[i]; }); return Q(r, K, { fmt: 'order', text: 'מָה הַסֵּדֶר שֶׁל שְׁלַבֵּי הַתֶּכֶן, מֵהָרִאשׁוֹן לָאַחֲרוֹן?', parts: P, sep: ' ← ', answer: P.join(' ← '), tip: tip, ex: ex }); }
    k = K.ri(r, 0, 4);
    if (t === 1) return Q(r, K, { text: 'בְּתַהֲלִיךְ הַתֶּכֶן, מָה הַשָּׁלָב שֶׁבָּא מִיָּד אַחֲרֵי "' + STEPS[k] + '"?', answer: STEPS[k + 1], options: K.opts(r, STEPS[k + 1], STEPS.filter(function (s, i) { return i !== k; }), 4), tip: tip, ex: ex });
    return Q(r, K, { text: 'בְּתַהֲלִיךְ הַתֶּכֶן, מָה הַשָּׁלָב שֶׁבָּא מִיָּד לִפְנֵי "' + STEPS[k + 1] + '"?', answer: STEPS[k], options: K.opts(r, STEPS[k], STEPS.filter(function (s, i) { return i !== k + 1; }), 4), tip: tip, ex: ex });
  }
  function protoTable(r, K, tip) {
    var J = K.pick(r, [['כּוֹבַע עִם פָּנָס לְטִיּוּל בִּמְעָרוֹת', 'מֵאִיר'], ['יַלְקוּט לְמַחְשֵׁב נִשָּׂא', 'מֵגֵן עַל הַמַּחְשֵׁב'], ['מִתְקָן לְהַאֲכָלַת צִפּוֹרִים', 'עָמִיד בַּגֶּשֶׁם'], ['קֻפְסַת אֹכֶל לְטִיּוּל', 'נִסְגֶּרֶת הֵיטֵב'], ['מַעֲמָד לְטֵלֵפוֹן', 'יַצִּיב']]);
    var ok = K.ri(r, 0, 2), o = K.shuffle(r, [0, 1, 2].filter(function (x) { return x !== ok; })), V = [], n = K.ri(r, 2, 3), W = [86, 104, 110], rows;
    V[ok] = [YES, n]; V[o[0]] = [NO, n + 1]; V[o[1]] = [YES, n - K.ri(r, 1, 2)];
    rows = [['אַבְטִיפּוּס', J[1], 'דְּרִישׁוֹת רְצוּיוֹת']].concat(V.map(function (v, i) { return [LET[i], v[0], v[1]]; }));
    return Q(r, K, { text: 'הַמּוּצָר: ' + J[0] + '. דְּרִישָׁה הֶכְרֵחִית: ' + J[1] + '. מָה בּוֹחֲרִים?', svg: T(rows, W), answer: LET[ok], options: ['א', 'ב', 'ג'], keep: true, tip: tip, ex: [{ say: 'קֹדֶם בּוֹדְקִים אֶת הַדְּרִישָׁה הַהֶכְרֵחִית. אַבְטִיפּוּס שֶׁלֹּא עוֹמֵד בָּהּ נִפְסָל.', svg: T(rows, W, [(o[0] + 1) + ',1']) }, { say: 'מִבֵּין הַנּוֹתָרִים, בּוֹחֲרִים אֶת מִי שֶׁעוֹנֶה עַל יוֹתֵר דְּרִישׁוֹת רְצוּיוֹת: ' + LET[ok] + '.', svg: T(rows, W, [(ok + 1) + ',1', (ok + 1) + ',2']) }] });
  }
  var mustSort = sorting('דְּרִישָׁה הֶכְרֵחִית אוֹ רְצוּיָה?', [['מִטְרִיָּה: לֹא מַעֲבִירָה מַיִם', '☂️', 0], ['קַסְדָּה: מְגִנָּה עַל הָרֹאשׁ', '⛑️', 0], ['בַּקְבּוּק: לֹא נוֹזֵל', '🧴', 0], ['כִּסֵּא: נוֹשֵׂא אֶת מִשְׁקַל הַיּוֹשֵׁב', '🪑', 0], ['פָּנָס: מֵאִיר בַּחֹשֶׁךְ', '🔦', 0], ['מִטְרִיָּה: בְּצֶבַע אָהוּב', '☂️', 1], ['קַסְדָּה: עִם מַדְבֵּקוֹת יָפוֹת', '⛑️', 1], ['בַּקְבּוּק: עִם צִיּוּר שֶׁל חַיָּה', '🧴', 1], ['כִּסֵּא: בְּצֶבַע שֶׁל הַחֶדֶר', '🪑', 1], ['פָּנָס: עִם רְצוּעָה לִתְלִיָּה', '🔦', 1]],
    ['הֶכְרֵחִית', 'רְצוּיָה'], ['בְּלִי הַדְּרִישָׁה הַזֹּאת הַמּוּצָר לֹא עוֹנֶה עַל הַצֹּרֶךְ. הִיא הֶכְרֵחִית.', 'הַמּוּצָר פּוֹעֵל גַּם בְּלִי זֶה. זֹאת דְּרִישָׁה רְצוּיָה: טוֹב שֶׁתִּהְיֶה.']);
  function prodTable(r, K, tip) {
    var P = K.pick(r, [['כִּסְאוֹת', 'נַגָּר'], ['נַעֲלַיִם', 'סַנְדְּלָר'], ['כַּדֵּי חֶרֶס', 'קַדָּר'], ['חֻלְצוֹת', 'חַיָּט']]), a = K.ri(r, 2, 5), m = K.pick(r, [10, 20, 50, 100]), b = a * m, n = K.ri(r, 2, 5), t = K.ri(r, 0, 2), W = [140, 140], rows = [['מִי מְיַצֵּר', P[0] + ' בְּיוֹם'], [P[1] + ' בְּיָדָיו', a], ['מִפְעָל', b]];
    if (t === 0) return Q(r, K, { text: 'פִּי כַּמָּה יוֹתֵר ' + P[0] + ' מְיַצֵּר הַמִּפְעָל בְּיוֹם?', svg: T(rows, W), answer: m, options: nums(m, [b - a, b, m + 10, m * 2]), tip: tip, ex: [{ say: 'מְחַלְּקִים אֶת הַמִּסְפָּר שֶׁל הַמִּפְעָל בַּמִּסְפָּר שֶׁל בַּעַל הַמְּלָאכָה.', svg: T(rows, W, ['1,1', '2,1']) }, { say: 'הַמִּפְעָל מְיַצֵּר פִּי ' + m + ' יוֹתֵר. יִצּוּר תַּעֲשִׂיָּתִי מָהִיר מְאוֹד.', big: b + ' : ' + a + ' = ' + m, ltr: true }] });
    if (t === 1) return Q(r, K, { text: 'כַּמָּה ' + P[0] + ' מְיַצֵּר ' + P[1] + ' בְּ־' + n + ' יָמִים?', svg: T(rows, W), answer: a * n, options: nums(a * n, [a + n, b, a * (n + 1), a * n + 1]), tip: tip, ex: [{ say: 'כּוֹפְלִים אֶת הַכַּמּוּת בְּיוֹם בְּמִסְפַּר הַיָּמִים.', svg: T(rows, W, ['1,1']) }, { say: 'בְּיִצּוּר יְדָנִי הַקֶּצֶב אִטִּי, וְהַכַּמּוּיוֹת קְטַנּוֹת.', big: a + ' × ' + n + ' = ' + a * n, ltr: true }] });
    return Q(r, K, { text: 'כַּמָּה יָמִים צָרִיךְ ' + P[1] + ' כְּדֵי לְיַצֵּר מָה שֶׁהַמִּפְעָל מְיַצֵּר בְּיוֹם אֶחָד?', svg: T(rows, W), answer: m, options: nums(m, [b, a, m + 10, m * 2]), tip: tip, ex: [{ say: 'מְחַלְּקִים אֶת הַכַּמּוּת שֶׁל הַמִּפְעָל בַּכַּמּוּת שֶׁל ' + P[1] + ' בְּיוֹם.', svg: T(rows, W, ['1,1', '2,1']) }, { say: 'צָרִיךְ ' + m + ' יָמִים.', big: b + ' : ' + a + ' = ' + m, ltr: true }] });
  }
  var makeSort = sorting('יִצּוּר יְדָנִי אוֹ תַּעֲשִׂיָּתִי?', [['כָּל מוּצָר קְצָת שׁוֹנֶה מֵהָאֲחֵרִים', '🏺', 0], ['אֻמָּן אֶחָד עוֹשֶׂה אֶת כָּל הַשְּׁלַבִּים', '🧑‍🎨', 0], ['קֶצֶב אִטִּי וְכַמּוּיוֹת קְטַנּוֹת', '🐢', 0], ['מוּצָר מְיֻחָד לְפִי הַזְמָנָה אִישִׁית', '🎁', 0], ['הַמּוּצָרִים נָעִים עַל סֶרֶט נָע', '🏭', 1], ['כָּל פּוֹעֵל עוֹשֶׂה פְּעֻלָּה אַחַת בְּתַחֲנָה', '🏭', 1], ['כָּל הַמּוּצָרִים אֲחִידִים', '📦', 1], ['קֶצֶב מָהִיר וְכַמּוּיוֹת גְּדוֹלוֹת', '⚡', 1]],
    ['יִצּוּר יְדָנִי', 'יִצּוּר תַּעֲשִׂיָּתִי'], ['בְּיִצּוּר יְדָנִי אֻמָּן עוֹבֵד לְפִי הַיֶּדַע וְהַנִּסָּיוֹן שֶׁלּוֹ, לְאַט וּבְכַמּוּיוֹת קְטַנּוֹת.', 'בְּיִצּוּר תַּעֲשִׂיָּתִי מְחַלְּקִים אֶת הָעֲבוֹדָה לְתַחֲנוֹת, וּמְיַצְּרִים מַהֵר מוּצָרִים אֲחִידִים.']);

  // ---------- breathing ----------
  // the airways. T: the letters of the windpipe, the bronchi, a lung, the diaphragm; mark: the part in red; ph: 1 breathing in, 2 breathing out
  function lungs(T4, mark, ph) {
    var k = ph === 2 ? 0.9 : 1, dy = ph === 1 ? 6 : ph === 2 ? -5 : 0, PINK = '#f7a8b8', s = '', g;
    function col(i, c) { return mark === i ? RED : c; }
    g = path('M140,62 C112,50 70,70 62,104 C56,128 66,146 92,144 C118,142 138,120 140,96 z', col(2, PINK), INK, 3) + path('M160,62 C188,50 230,70 238,104 C244,128 234,146 208,144 C182,142 162,120 160,96 z', col(2, PINK), INK, 3);
    g += op(ell(86, 92, 9, 20, '#ffffff', 'none', 0, 24), 0.5) + op(ell(190, 84, 8, 18, '#ffffff', 'none', 0, 30), 0.5);
    g += path('M150,66 L118,92 M150,66 L182,92 M118,92 L100,104 M118,92 L116,114 M182,92 L200,104 M182,92 L184,114', 'none', col(1, '#7a5aa8'), 6);
    s += '<g transform="translate(150 104) scale(' + k + ') translate(-150 -104)">' + g + '</g>';
    s += rect(142, 8, 16, 60, col(0, '#cfc3ee'), INK, 3, 6) + line(144, 22, 156, 22, INK, 2) + line(144, 34, 156, 34, INK, 2) + line(144, 46, 156, 46, INK, 2);
    s += path('M46,' + (163 + dy) + ' Q150,' + (143 + dy * 2.4) + ' 254,' + (163 + dy), 'none', INK, 11) + path('M46,' + (163 + dy) + ' Q150,' + (143 + dy * 2.4) + ' 254,' + (163 + dy), 'none', col(3, '#ff9f6b'), 6);
    if (ph) s += arrow(196, ph === 1 ? 10 : 44, 196, ph === 1 ? 44 : 10, BLUE, 5) + arrow(276, ph === 1 ? 132 : 160, 276, ph === 1 ? 160 : 132, RED, 5);
    if (T4) s += lead(118, 26, 150, 30) + tag(106, 24, T4[0], mark === 0) + lead(196, 50, 170, 82) + tag(204, 40, T4[1], mark === 1) + lead(36, 96, 78, 108) + tag(24, 94, T4[2], mark === 2) + lead(270, 126, 236, 158) + tag(276, 116, T4[3], mark === 3);
    return S(300, 176, s);
  }
  var LNG = ['קְנֵה הַנְּשִׁימָה', 'סִמְפּוֹנוֹת', 'רֵאָה', 'סַרְעֶפֶת'], LNW = ['קְנֵה הַנְּשִׁימָה הוּא צִנּוֹר שֶׁמַּעֲבִיר אֲוִיר מֵהָאַף וּמֵהַפֶּה אֶל הָרֵאוֹת.', 'הַקָּנֶה מִתְפַּצֵּל לִשְׁנֵי סִמְפּוֹנוֹת, אֶחָד לְכָל רֵאָה, וְהֵם מִתְפַּצְּלִים שׁוּב וָשׁוּב.', 'בָּרֵאוֹת הַחַמְצָן עוֹבֵר אֶל הַדָּם, וּפַחְמָן דּוּ־חַמְצָנִי יוֹצֵא מֵהַדָּם.', 'הַסַּרְעֶפֶת הִיא שְׁרִיר רָחָב מִתַּחַת לָרֵאוֹת. הַתְּנוּעָה שֶׁלָּהּ מַכְנִיסָה וּמוֹצִיאָה אֲוִיר.'];
  function lungQ(r, K, tip) {
    var P = K.shuffle(r, LET.slice()), k = K.ri(r, 0, 3);
    if (r() < 0.5) return Q(r, K, { text: 'אֵיזוֹ אוֹת מְסַמֶּנֶת אֶת הַחֵלֶק: ' + LNG[k] + '?', svg: lungs(P), answer: P[k], options: LET.slice(), keep: true, tip: tip, ex: [{ say: LNW[k], svg: lungs(P, k) }] });
    return Q(r, K, { text: 'אֵיזֶה חֵלֶק שֶׁל מַעֲרֶכֶת הַנְּשִׁימָה מְסֻמָּן בָּאוֹת ' + P[k] + '?', svg: lungs(P), answer: LNG[k], options: LNG.slice(), tip: tip, ex: [{ say: LNW[k], svg: lungs(P, k) }] });
  }
  function phaseQ(r, K, tip) {
    var inh = r() < 0.5, t = K.ri(r, 0, 2), why = inh ? 'בִּשְׁאִיפָה הַסַּרְעֶפֶת מִתְכַּוֶּצֶת וְיוֹרֶדֶת. בֵּית הֶחָזֶה גָּדֵל, וַאֲוִיר נִכְנָס לָרֵאוֹת.' : 'בִּנְשִׁיפָה הַסַּרְעֶפֶת נִרְפֵּית וְעוֹלָה. בֵּית הֶחָזֶה קָטֵן, וַאֲוִיר יוֹצֵא מֵהָרֵאוֹת.';
    if (t === 0) return Q(r, K, { text: 'הַחֵץ הַכָּחֹל מַרְאֶה אֶת כִּוּוּן הָאֲוִיר. אֵיזוֹ פְּעֻלָּה רוֹאִים?', svg: lungs(null, null, inh ? 1 : 2), answer: inh ? 'שְׁאִיפָה' : 'נְשִׁיפָה', options: ['שְׁאִיפָה', 'נְשִׁיפָה'], keep: true, tip: tip, ex: [{ say: why }] });
    if (t === 1) return Q(r, K, { text: (inh ? 'בִּשְׁאִיפָה' : 'בִּנְשִׁיפָה') + ', לְאָן נָעָה הַסַּרְעֶפֶת?', answer: inh ? 'לְמַטָּה' : 'לְמַעְלָה', options: ['לְמַטָּה', 'לְמַעְלָה', 'הִיא לֹא נָעָה'], keep: true, tip: tip, ex: [{ say: why, svg: lungs(null, 3, inh ? 1 : 2) }] });
    return Q(r, K, { text: (inh ? 'בִּשְׁאִיפָה' : 'בִּנְשִׁיפָה') + ', מָה קוֹרֶה לְבֵית הֶחָזֶה?', answer: inh ? 'הוּא מִתְרַחֵב' : 'הוּא מִצְטַמְצֵם', options: ['הוּא מִתְרַחֵב', 'הוּא מִצְטַמְצֵם', 'הוּא לֹא מִשְׁתַּנֶּה'], keep: true, tip: tip, ex: [{ say: why, svg: lungs(null, 2, inh ? 1 : 2) }] });
  }
  function rateBars(r, K, tip) {
    var a = K.ri(r, 18, 24), b = a + K.ri(r, 6, 10), c = b + K.ri(r, 10, 18), L = ['מְנוּחָה', 'הֲלִיכָה', 'רִיצָה'], V = [a, b, c], t = K.ri(r, 0, 3), on = 'הַתַּרְשִׁים: נְשִׁימוֹת בְּדַקָּה. ';
    if (t === 0) return Q(r, K, { text: on + 'בְּכַמָּה נְשִׁימוֹת עָלָה הַקֶּצֶב מִמְּנוּחָה לְרִיצָה?', svg: bars(L, V), answer: c - a, options: nums(c - a, [c, b - a, c - b, a]), tip: tip, ex: [{ say: 'קוֹרְאִים אֶת הַמִּסְפָּרִים שֶׁל מְנוּחָה וְשֶׁל רִיצָה, וּמְחַסְּרִים.', svg: bars(L, V, 2) }, { say: 'הַקֶּצֶב עָלָה בְּ־' + (c - a) + ' נְשִׁימוֹת בְּדַקָּה.', big: c + ' − ' + a + ' = ' + (c - a), ltr: true }] });
    if (t === 1) { t = r() < 0.5 ? 2 : 0; return Q(r, K, { text: on + 'מָתַי קֶצֶב הַנְּשִׁימָה הָיָה הֲכִי ' + (t ? 'גָּבוֹהַּ?' : 'נָמוּךְ?'), svg: bars(L, V), answer: L[t], options: L.slice(), keep: true, tip: tip, ex: [{ say: t ? 'הָעַמּוּדָה הַגְּבוֹהָה בְּיוֹתֵר הִיא שֶׁל רִיצָה. בְּמַאֲמָץ הַגּוּף צָרִיךְ יוֹתֵר חַמְצָן.' : 'הָעַמּוּדָה הַנְּמוּכָה בְּיוֹתֵר הִיא שֶׁל מְנוּחָה. בִּמְנוּחָה הַגּוּף צָרִיךְ פָּחוֹת חַמְצָן.', svg: bars(L, V, t) }] }); }
    if (t === 2) return Q(r, K, { text: on + 'מָה הַמַּסְקָנָה?', svg: bars(L, V), answer: 'בְּמַאֲמָץ נוֹשְׁמִים מַהֵר יוֹתֵר', options: ['בְּמַאֲמָץ נוֹשְׁמִים מַהֵר יוֹתֵר', 'בְּמַאֲמָץ נוֹשְׁמִים לְאַט יוֹתֵר', 'הַמַּאֲמָץ לֹא מַשְׁפִּיעַ'], tip: tip, ex: [{ say: 'כְּכָל שֶׁהַמַּאֲמָץ גָּדוֹל יוֹתֵר, הָעַמּוּדָה גְּבוֹהָה יוֹתֵר.', svg: bars(L, V, 2) }, { say: 'בְּמַאֲמָץ הַשְּׁרִירִים צְרִיכִים יוֹתֵר חַמְצָן, וְלָכֵן נוֹשְׁמִים מַהֵר יוֹתֵר.' }] });
    return Q(r, K, { text: on + 'כַּמָּה נְשִׁימוֹת נוֹשְׁמִים בְּ־2 דַּקּוֹת שֶׁל ' + L[t = K.ri(r, 0, 2)] + '?', svg: bars(L, V), answer: V[t] * 2, options: nums(V[t] * 2, [V[t], V[t] + 2, V[t] * 2 + 2, V[t] * 2 - 2]), tip: tip, ex: [{ say: 'קוֹרְאִים אֶת הַמִּסְפָּר שֶׁמֵּעַל הָעַמּוּדָה, וְכוֹפְלִים בְּ־2.', svg: bars(L, V, t) }, { say: 'בִּשְׁתֵּי דַּקּוֹת: ' + V[t] * 2 + ' נְשִׁימוֹת.', big: V[t] + ' × 2 = ' + V[t] * 2, ltr: true }] });
  }
  var breathOdd = oddOne('נְשִׁימוֹת בְּדַקָּה', 18, 24, 12);
  var breathFair = design({ sides: ['מְדִידָה א', 'מְדִידָה ב'], rows: [['הַפְּעִילוּת', 'מְנוּחָה', 'רִיצָה'], ['גִּיל הַנִּבְדָּק', 'בֶּן 10', 'בֶּן 40'], ['זְמַן הַסְּפִירָה', 'דַּקָּה', 'חֲצִי דַּקָּה'], ['שְׁעַת הַמְּדִידָה', 'בַּבֹּקֶר', 'בָּעֶרֶב']] });
  var airBars = chart('מַדַּד זִהוּם הָאֲוִיר בָּעִיר.', ['יוֹם א', 'יוֹם ב', 'יוֹם ג', 'יוֹם ד', 'יוֹם ה'], 20, 180, 20, 'בִּיחִידוֹת', 'בְּאֵיזֶה יוֹם הָאֲוִיר הָיָה הֲכִי מְזֹהָם?', 'בְּאֵיזֶה יוֹם הֲכִי כְּדַאי לָרוּץ בַּחוּץ?');
  var lungSort = sorting('שׁוֹמֵר עַל הָרֵאוֹת אוֹ פּוֹגֵעַ בָּהֶן?', [['לְהִתְרַחֵק מִמִּי שֶׁמְּעַשֵּׁן', '🚭', 0], ['לְאַוְרֵר אֶת הַחֶדֶר', '🪟', 0], ['לַעֲשׂוֹת פְּעִילוּת גּוּפָנִית', '🏃', 0], ['לְטַיֵּל בְּפַארְק עִם עֵצִים', '🌳', 0], ['לִשְׁטֹף יָדַיִם בְּעוֹנַת הַשַּׁפַּעַת', '🧼', 0], ['עִשּׁוּן סִיגַרְיוֹת', '🚬', 1], ['לָשֶׁבֶת לְיַד מְעַשְּׁנִים', '🚬', 1], ['לִנְשֹׁם עָשָׁן שֶׁל מְדוּרָה', '🔥', 1], ['לַעֲמֹד לְיַד צִנּוֹר פְּלִיטָה', '🚗', 1], ['לִנְשֹׁם אֲבָק שֶׁל מַחְצָבָה', '⛏️', 1]],
    ['שׁוֹמֵר עַל הָרֵאוֹת', 'פּוֹגֵעַ בָּרֵאוֹת'], ['כָּךְ נוֹשְׁמִים אֲוִיר נָקִי יוֹתֵר, וְהָרֵאוֹת נִשְׁאָרוֹת בְּרִיאוֹת.', 'עָשָׁן, אֲבָק וְגַזִּים מְזַהֲמִים פּוֹגְעִים בְּדַרְכֵי הַנְּשִׁימָה וּבָרֵאוֹת.']);

  // ---------- food ----------
  var NUT = ['פַּחְמֵימוֹת', 'חֶלְבּוֹנִים', 'שֻׁמָּנִים', 'וִיטָמִינִים וּמִינֵרָלִים'];
  var nutSort = sorting('בְּמָה הַמָּזוֹן הַזֶּה עָשִׁיר בִּמְיֻחָד?', [['לֶחֶם', '🍞', 0], ['אֹרֶז', '🍚', 0], ['פַּסְטָה', '🍝', 0], ['תַּפּוּחַ אֲדָמָה', '🥔', 0], ['חֲזֵה עוֹף', '🍗', 1], ['דָּג', '🐟', 1], ['בֵּיצָה', '🥚', 1], ['גְּבִינָה לְבָנָה', '🧀', 1], ['שֶׁמֶן זַיִת', '🫒', 2], ['חֶמְאָה', '🧈', 2], ['מַרְגָּרִינָה', null, 2], ['מְלָפְפוֹן', '🥒', 3], ['פִּלְפֵּל אָדֹם', '🫑', 3], ['תַּפּוּז', '🍊', 3], ['גֶּזֶר', '🥕', 3]],
    NUT, ['דְּגָנִים וְתַפּוּחֵי אֲדָמָה עֲשִׁירִים בְּפַחְמֵימוֹת, שֶׁנּוֹתְנוֹת לַגּוּף אֶנֶרְגְּיָה.', 'בָּשָׂר, דָּגִים, בֵּיצִים וּמוּצְרֵי חָלָב עֲשִׁירִים בְּחֶלְבּוֹנִים, שֶׁבּוֹנִים אֶת הַגּוּף.', 'שֶׁמֶן וְחֶמְאָה עֲשִׁירִים בְּשֻׁמָּנִים, שֶׁהֵם מָקוֹר לְאֶנֶרְגְּיָה.', 'יְרָקוֹת וּפֵרוֹת עֲשִׁירִים בְּוִיטָמִינִים וּבְמִינֵרָלִים, שֶׁשּׁוֹמְרִים עַל הַבְּרִיאוּת.']);
  function labelTable(r, K, tip) {
    var c = K.ri(r, 0, 2), t = K.ri(r, 0, 2), N = ['חֶלְבּוֹנִים', 'פַּחְמֵימוֹת', 'שֻׁמָּנִים'], V = [[1, 3, 5, 8, 12, 15, 20, 24], [2, 4, 9, 14, 21, 30, 45, 58], [0, 1, 3, 6, 10, 16]].map(function (p) { return K.sample(r, p, 3); }), W = [104, 62, 62, 62], g = V[c], mx = g.indexOf(Math.max.apply(null, g)), mn = g.indexOf(Math.min.apply(null, g)), z = K.ri(r, 0, 2), n = K.ri(r, 2, 4);
    var rows = [['גְּרָם בְּ־100 גְּרָם', 'א', 'ב', 'ג']].concat(N.map(function (x, i) { return [x, V[i][0], V[i][1], V[i][2]]; })), on = 'תָּוִיּוֹת שֶׁל 3 מוּצָרִים. ';
    if (t === 0) return Q(r, K, { text: on + 'בְּאֵיזֶה מוּצָר יֵשׁ הֲכִי הַרְבֵּה ' + N[c] + '?', svg: T(rows, W), answer: LET[mx], options: ['א', 'ב', 'ג'], keep: true, tip: tip, ex: [{ say: 'קוֹרְאִים אֶת הַשּׁוּרָה "' + N[c] + '", וּמְחַפְּשִׂים אֶת הַמִּסְפָּר הַגָּדוֹל.', svg: T(rows, W, [(c + 1) + ',' + (mx + 1)]) }] });
    if (t === 1) return Q(r, K, { text: on + 'בְּאֵיזֶה מוּצָר יֵשׁ הֲכִי מְעַט ' + N[c] + '?', svg: T(rows, W), answer: LET[mn], options: ['א', 'ב', 'ג'], keep: true, tip: tip, ex: [{ say: 'קוֹרְאִים אֶת הַשּׁוּרָה "' + N[c] + '", וּמְחַפְּשִׂים אֶת הַמִּסְפָּר הַקָּטָן.', svg: T(rows, W, [(c + 1) + ',' + (mn + 1)]) }] });
    return Q(r, K, { text: on + 'כַּמָּה גְּרָם ' + N[c] + ' יֵשׁ בְּ־' + n * 100 + ' גְּרָם שֶׁל מוּצָר ' + LET[z] + '?', svg: T(rows, W), answer: g[z] * n, options: nums(g[z] * n, [g[z], g[z] + n, g[z] * (n + 1), g[z] * n + 10]), tip: tip, ex: [{ say: 'בַּטַּבְלָה כָּתוּב כַּמָּה יֵשׁ בְּ־100 גְּרָם. כּוֹפְלִים בְּ־' + n + '.', svg: T(rows, W, [(c + 1) + ',' + (z + 1)]) }, { say: 'בְּסַךְ הַכֹּל ' + g[z] * n + ' גְּרָם.', big: g[z] + ' × ' + n + ' = ' + g[z] * n, ltr: true }] });
  }
  function foodTest(r, K, tip) {
    var st = r() < 0.5, Y = st ? ['לֶחֶם', 'תַּפּוּחַ אֲדָמָה', 'אֹרֶז מְבֻשָּׁל', 'פַּסְטָה'] : ['חֶמְאָה', 'שֶׁמֶן', 'טְחִינָה', 'אֱגוֹז טָחוּן'], N = st ? ['מְלָפְפוֹן', 'גְּבִינָה', 'חֶלְבּוֹן שֶׁל בֵּיצָה', 'חֲזֵה עוֹף'] : ['מְלָפְפוֹן', 'תַּפּוּחַ', 'מֵי בֶּרֶז', 'עַגְבָנִיָּה'];
    var one = r() < 0.5, A = K.shuffle(r, K.sample(r, one ? Y : N, 1).concat(K.sample(r, one ? N : Y, 2))), z = A.map(function (a) { return (one ? Y : N).indexOf(a) >= 0; }).indexOf(true), W = [130, 150], res = st ? ['כָּחֹל כֵּהֶה', 'נִשְׁאַר חוּם'] : ['כֶּתֶם שָׁקוּף', 'אֵין כֶּתֶם'];
    var rows = [['הַמָּזוֹן', st ? 'צֶבַע הַיּוֹד' : 'עַל הַנְּיָר']].concat(A.map(function (a) { return [a, Y.indexOf(a) >= 0 ? res[0] : res[1]]; }));
    return Q(r, K, { text: (st ? 'טִפְטְפוּ יוֹד עַל 3 מְזוֹנוֹת. ' : 'מָעֲכוּ 3 מְזוֹנוֹת עַל נְיָר. ') + (one ? 'בְּאֵיזֶה מָזוֹן יֵשׁ ' : 'בְּאֵיזֶה מָזוֹן אֵין ') + (st ? 'עֲמִילָן?' : 'שֻׁמָּן?'), svg: T(rows, W), answer: A[z], options: A.slice(), tip: tip, ex: [{ say: st ? 'יוֹד הוֹפֵךְ לְכָחֹל כֵּהֶה כְּשֶׁיֵּשׁ עֲמִילָן. עֲמִילָן הוּא סוּג שֶׁל פַּחְמֵימָה.' : 'שֻׁמָּן מַשְׁאִיר עַל הַנְּיָר כֶּתֶם שָׁקוּף שֶׁלֹּא מִתְיַבֵּשׁ.', svg: T(rows, W, [(z + 1) + ',1']) }] });
  }
  // the way of the food. T5: the letters of the mouth, the gullet, the stomach, the small and the large intestine; mark: the part in red
  function gut(T5, mark) {
    var s = '';
    function col(i, c) { return mark === i ? RED : c; }
    s += path('M150,26 V48', 'none', INK, 15) + path('M150,22 V50', 'none', col(1, '#f2a07b'), 9);
    s += ell(150, 16, 17, 10, col(0, '#ff8fa3'), INK, 3) + line(138, 16, 162, 16, INK, 2);
    s += path('M118,160 V104 Q118,92 130,92 H178 Q190,92 190,104 V160', 'none', INK, 21) + path('M118,160 V104 Q118,92 130,92 H178 Q190,92 190,104 V160', 'none', col(4, '#d98a5f'), 15);
    s += path('M150,46 C178,42 194,58 186,74 C178,88 152,88 144,76 C139,66 142,52 150,46 z', col(2, '#f58a8a'), INK, 3) + op(ell(160, 58, 9, 5, '#ffffff', 'none', 0, -20), 0.5);
    s += path('M150,84 V104 H142 Q134,104 134,111 Q134,118 142,118 H166 Q174,118 174,125 Q174,132 166,132 H142 Q134,132 134,139 Q134,146 142,146 H166 Q174,146 174,153', 'none', INK, 12) + path('M150,84 V104 H142 Q134,104 134,111 Q134,118 142,118 H166 Q174,118 174,125 Q174,132 166,132 H142 Q134,132 134,139 Q134,146 142,146 H166 Q174,146 174,153', 'none', col(3, '#ffd0b8'), 7);
    if (T5) s += lead(196, 16, 160, 16) + tag(208, 16, T5[0], mark === 0) + lead(104, 34, 150, 36) + tag(92, 34, T5[1], mark === 1) + lead(222, 62, 172, 64) + tag(234, 62, T5[2], mark === 2) + lead(238, 124, 170, 125) + tag(250, 124, T5[3], mark === 3) + lead(76, 122, 118, 124) + tag(64, 122, T5[4], mark === 4);
    return S(300, 168, s);
  }
  var GUT = ['פֶּה', 'וֵשֶׁט', 'קֵבָה', 'מְעִי דַּק', 'מְעִי גַּס'], GUW = ['בַּפֶּה הַשִּׁנַּיִם טוֹחֲנוֹת אֶת הַמָּזוֹן, וְהָרֹק מַרְטִיב אוֹתוֹ וּמַתְחִיל לְפָרֵק אוֹתוֹ.', 'הַוֵּשֶׁט הוּא צִנּוֹר שֶׁמַּעֲבִיר אֶת הַמָּזוֹן מֵהַפֶּה אֶל הַקֵּבָה.', 'הַקֵּבָה הִיא שַׂק שְׁרִירִי. הִיא מְעַרְבֶּבֶת אֶת הַמָּזוֹן עִם מִיצֵי עִכּוּל.', 'בַּמְּעִי הַדַּק מִסְתַּיֵּם הָעִכּוּל, וְרְכִיבֵי הַמָּזוֹן נִסְפָּגִים אֶל הַדָּם.', 'בַּמְּעִי הַגַּס נִסְפָּגִים מַיִם, וְהַפְּסֹלֶת מִתְגַּבֶּשֶׁת.'];
  function gutQ(r, K, tip) {
    var P = K.shuffle(r, LET5.slice()), k = K.ri(r, 0, 4), o;
    if (r() < 0.5) { o = K.shuffle(r, [0, 1, 2, 3, 4].filter(function (i) { return i !== k; })).slice(0, 3).concat([k]).map(function (i) { return P[i]; }).sort(); return Q(r, K, { text: 'אֵיזוֹ אוֹת מְסַמֶּנֶת אֶת הָאֵיבָר: ' + GUT[k] + '?', svg: gut(P), answer: P[k], options: o, keep: true, tip: tip, ex: [{ say: GUW[k], svg: gut(P, k) }] }); }
    return Q(r, K, { text: 'אֵיזֶה אֵיבָר שֶׁל מַעֲרֶכֶת הָעִכּוּל מְסֻמָּן בָּאוֹת ' + P[k] + '?', svg: gut(P), answer: GUT[k], options: K.opts(r, GUT[k], GUT, 4), tip: tip, ex: [{ say: GUW[k], svg: gut(P, k) }] });
  }
  var organSort = sorting('בְּאֵיזֶה אֵיבָר זֶה קוֹרֶה?', [['הַשִּׁנַּיִם טוֹחֲנוֹת אֶת הַמָּזוֹן', '🦷', 0], ['הָרֹק מַרְטִיב אֶת הַמָּזוֹן', '💧', 0], ['הַמָּזוֹן עוֹבֵר בְּצִנּוֹר אֶל הַקֵּבָה', null, 1], ['הַמָּזוֹן מִתְעַרְבֵּב בְּשַׂק שְׁרִירִי', null, 2], ['רְכִיבֵי הַמָּזוֹן נִסְפָּגִים אֶל הַדָּם', '🩸', 3], ['הָעִכּוּל מִסְתַּיֵּם', null, 3], ['מַיִם נִסְפָּגִים וְהַפְּסֹלֶת מִתְגַּבֶּשֶׁת', null, 4]],
    GUT, GUW);
  function gutOrder(r, K, tip) {
    var P = K.sample(r, [0, 1, 2, 3, 4], K.ri(r, 3, 4)).sort().map(function (i) { return GUT[i]; });
    return Q(r, K, { fmt: 'order', text: 'מָה הַסֵּדֶר שֶׁל הָאֵיבָרִים בַּדֶּרֶךְ שֶׁל הַמָּזוֹן בַּגּוּף?', parts: P, sep: ' ← ', answer: P.join(' ← '), tip: tip, ex: [{ say: 'הַדֶּרֶךְ שֶׁל הַמָּזוֹן: פֶּה, וֵשֶׁט, קֵבָה, מְעִי דַּק, מְעִי גַּס.', svg: gut(LET5) }] });
  }
  function menuTable(r, K, tip) {
    var C = ['אֹרֶז', 'פַּסְטָה', 'לֶחֶם מָלֵא', 'פִּתָּה', 'בֻּרְגּוּל'], P = ['עוֹף', 'דָּג', 'בֵּיצָה', 'גְּבִינָה', 'עֲדָשִׁים'], G = ['סָלָט', 'מְלָפְפוֹן', 'גֶּזֶר', 'עַגְבָנִיָּה', 'בְּרוֹקוֹלִי'], X = ['עוּגָה', 'שׁוֹקוֹלָד', 'חֲטִיף מָלוּחַ', 'סֻכָּרִיּוֹת', 'גְּלִידָה'];
    var ok = K.ri(r, 0, 2), o = K.shuffle(r, [0, 1, 2].filter(function (x) { return x !== ok; })), M = [], W = [70, 220], x2 = K.sample(r, X, 2), c2 = K.sample(r, C, 2), rows;
    M[ok] = K.shuffle(r, [K.pick(r, C), K.pick(r, P), K.pick(r, G)]); M[o[0]] = K.shuffle(r, [c2[0], c2[1], x2[0]]); M[o[1]] = K.shuffle(r, [K.pick(r, P), x2[1], K.pick(r, ['מַשְׁקֶה מָתוֹק', 'וָפְלִים'])]);
    rows = [['הָאֲרוּחָה', 'מָה בַּצַּלַּחַת']].concat(M.map(function (m, i) { return [LET[i], m.join(', ')]; }));
    return Q(r, K, { text: 'אֵיזוֹ אֲרוּחָה מְגֻוֶּנֶת וּמְאֻזֶּנֶת?', svg: T(rows, W), answer: LET[ok], options: ['א', 'ב', 'ג'], keep: true, tip: tip, ex: [{ say: 'מְחַפְּשִׂים צַלַּחַת שֶׁיֵּשׁ בָּהּ פַּחְמֵימוֹת, חֶלְבּוֹנִים וְגַם יָרָק.', svg: T(rows, W, [(ok + 1) + ',1']) }, { say: 'בַּאֲרוּחָה ' + LET[ok] + ' יֵשׁ מָזוֹן מִקְּבוּצוֹת שׁוֹנוֹת. בָּאֲחֵרוֹת חָסֵר יָרָק, וְיֵשׁ הַרְבֵּה סֻכָּר אוֹ מֶלַח.' }] });
  }
  function expiry(r, K, tip) {
    var F = K.pick(r, ['יוֹגוּרְט', 'חָלָב', 'גְּבִינָה', 'חֻמּוּס', 'לֶחֶם פָּרוּס']), d = K.ri(r, 5, 24), ok = r() < 0.5, e = ok ? d + K.ri(r, 1, 5) : d - K.ri(r, 1, 4), t = K.ri(r, 0, 1);
    if (t === 0 || !ok) return TF(r, K, { text: 'הַיּוֹם ' + d + ' בַּחֹדֶשׁ. עַל הָאֲרִיזָה שֶׁל ' + F + ' כָּתוּב: עַד ' + e + ' בְּאוֹתוֹ חֹדֶשׁ. הַמּוּצָר עֲדַיִן בְּתֹקֶף.', pic: '📅', tip: tip, ex: [{ say: ok ? 'הַתַּאֲרִיךְ שֶׁעַל הָאֲרִיזָה עוֹד לֹא הִגִּיעַ, לָכֵן הַמּוּצָר בְּתֹקֶף.' : 'הַתַּאֲרִיךְ שֶׁעַל הָאֲרִיזָה כְּבָר עָבַר. לֹא אוֹכְלִים מוּצָר שֶׁפָּג תָּקְפּוֹ.', big: e + (ok ? ' > ' : ' < ') + d, ltr: true }] }, ok);
    return Q(r, K, { text: 'הַיּוֹם ' + d + ' בַּחֹדֶשׁ. עַל הָאֲרִיזָה שֶׁל ' + F + ' כָּתוּב: עַד ' + e + ' בְּאוֹתוֹ חֹדֶשׁ. בְּעוֹד כַּמָּה יָמִים יָפוּג הַתֹּקֶף?', pic: '📅', answer: e - d, options: nums(e - d, [e, d, e - d + 1, e - d + 2]), tip: tip, ex: [{ say: 'מְחַסְּרִים אֶת הַתַּאֲרִיךְ שֶׁל הַיּוֹם מִתַּאֲרִיךְ הַתְּפוּגָה.', big: e + ' − ' + d + ' = ' + (e - d), ltr: true }] });
  }
  var keepSort = sorting('אֵיזוֹ שִׁיטָה לְשִׁמּוּר מָזוֹן זֹאת?', [['מוֹצִיאִים אֶת הַמַּיִם מֵהַמָּזוֹן', '☀️', 0], ['עֲנָבִים הוֹפְכִים לְצִמּוּקִים', '🍇', 0], ['תְּאֵנִים נִשְׁאָרוֹת בַּשֶּׁמֶשׁ עַד שֶׁהֵן יְבֵשׁוֹת', null, 0], ['שׁוֹמְרִים בְּקֹר שֶׁמִּתַּחַת לְאֶפֶס', '❄️', 1], ['אֲפוּנָה בְּשַׂקִּית בַּמַּקְפִּיא', '🫛', 1], ['מְכַסִּים דָּג בְּהַרְבֵּה מֶלַח', '🧂', 2], ['זֵיתִים בְּמֵי מֶלַח', '🫒', 2], ['מְחַמְּמִים חָלָב לִזְמַן קָצָר וּמְקָרְרִים מַהֵר', '🥛', 3], ['מִיץ שֶׁחֻמַּם כְּדֵי לְהַשְׁמִיד חַיְדַּקִּים', '🧃', 3]],
    ['יִבּוּשׁ', 'הַקְפָּאָה', 'הַמְלָחָה', 'פִּסְטוּר'], ['בְּיִבּוּשׁ מוֹצִיאִים מַיִם. בְּלִי מַיִם חַיְדַּקִּים כִּמְעַט לֹא מִתְרַבִּים.', 'בְּהַקְפָּאָה הַקֹּר עוֹצֵר אֶת הִתְרַבּוּת הַחַיְדַּקִּים.', 'בְּהַמְלָחָה הַמֶּלַח מוֹנֵעַ מֵחַיְדַּקִּים לְהִתְרַבּוֹת.', 'בְּפִסְטוּר מְחַמְּמִים לִזְמַן קָצָר. הַחֹם מַשְׁמִיד אֶת רֹב הַחַיְדַּקִּים.']);
  var lossBars = chart('כַּמָּה מָזוֹן נִזְרַק בַּבַּיִת בְּשָׁבוּעַ?', ['לֶחֶם', 'יְרָקוֹת', 'פֵּרוֹת', 'אֹרֶז', 'גְּבִינוֹת', 'עוּגוֹת'], 100, 900, 100, 'בִּגְרָמִים', 'מֵאֵיזֶה מָזוֹן נִזְרַק הֲכִי הַרְבֵּה?', 'מֵאֵיזֶה מָזוֹן נִזְרַק הֲכִי מְעַט?');
  var foodFair = design({ sides: ['פְּרוּסָה א', 'פְּרוּסָה ב'], rows: [['מְקוֹם הָאִחְסוּן', 'מְקָרֵר', 'אָרוֹן'], ['סוּג הַלֶּחֶם', 'לֶחֶם לָבָן', 'לֶחֶם מָלֵא'], ['הָאֲרִיזָה', 'שַׂקִּית סְגוּרָה', 'בְּלִי שַׂקִּית'], ['מִסְפַּר הַיָּמִים', '5 יָמִים', '10 יָמִים']] });

  // ---------- the banks ----------
  var B = {};
  B.metal1 = [
    ['מָה מְשֻׁתָּף לְכָל הַמַּתָּכוֹת?', 'הֵן מוֹלִיכוֹת חַשְׁמַל', ['הֵן נִמְשָׁכוֹת לְמַגְנֵט', 'הֵן מַחְלִידוֹת', 'הֵן קַלּוֹת'], 'כָּל הַמַּתָּכוֹת מוֹלִיכוֹת חַשְׁמַל. רַק חֵלֶק מֵהֶן נִמְשָׁכוֹת לְמַגְנֵט אוֹ מַחְלִידוֹת.'],
    ['כָּל הַמַּתָּכוֹת נִמְשָׁכוֹת לְמַגְנֵט.', false, 'בַּרְזֶל נִמְשָׁךְ לְמַגְנֵט. נְחֹשֶׁת, אֲלוּמִינְיוּם וְזָהָב לֹא נִמְשָׁכִים.'],
    ['אֵיזוֹ מַתֶּכֶת נוֹזְלִית בְּטֶמְפֶּרָטוּרַת הַחֶדֶר?', 'כַּסְפִּית', ['בַּרְזֶל', 'נְחֹשֶׁת', 'זָהָב'], 'כִּמְעַט כָּל הַמַּתָּכוֹת מוּצָקוֹת בְּטֶמְפֶּרָטוּרַת הַחֶדֶר. הַכַּסְפִּית יוֹצֵאת דֹּפֶן: הִיא נוֹזֵל.'],
    ['מָה פֵּרוּשׁ "רִקּוּעַ"?', 'שִׁטּוּחַ מַתֶּכֶת בְּמַכּוֹת אוֹ בִּלְחִיצָה', ['הַתָּכַת מַתֶּכֶת בְּאֵשׁ', 'צְבִיעַת מַתֶּכֶת', 'חִתּוּךְ מַתֶּכֶת בְּמַסּוֹר'], 'בְּרִקּוּעַ מַכִּים עַל הַמַּתֶּכֶת אוֹ לוֹחֲצִים עָלֶיהָ, וְהִיא מִשְׁתַּטַּחַת בְּלִי לְהִשָּׁבֵר.'],
    ['מַכִּים בְּפַטִּישׁ עַל חֲתִיכַת נְחֹשֶׁת. מָה יִקְרֶה?', 'הִיא תִּשְׁתַּטֵּחַ', ['הִיא תִּתְפּוֹרֵר', 'הִיא תִּשָּׁבֵר לִרְסִיסִים', 'הִיא תִּמַּס'], 'מַתָּכוֹת נִתָּנוֹת לְרִקּוּעַ: הֵן מְשַׁנּוֹת צוּרָה בְּלִי לְהִשָּׁבֵר.'],
    ['לָמָּה הַיָּדִית שֶׁל סִיר עֲשׂוּיָה לִפְעָמִים מִפְּלַסְטִיק?', 'כִּי פְּלַסְטִיק מְבוֹדֵד חֹם', ['כִּי פְּלַסְטִיק מוֹלִיךְ חֹם', 'כִּי פְּלַסְטִיק מַבְרִיק', 'כִּי פְּלַסְטִיק כָּבֵד'], 'הַסִּיר מִמַּתֶּכֶת מוֹלִיךְ חֹם. הַיָּדִית מְבוֹדֶדֶת, וְכָךְ לֹא נִכְוִים.'],
    ['כַּפִּית מִמַּתֶּכֶת בְּתֵה חַם מִתְחַמֶּמֶת מַהֵר.', true, 'מַתֶּכֶת מוֹלִיכָה חֹם: הַחֹם עוֹבֵר מֵהַתֵּה לְאֹרֶךְ הַכַּפִּית.'],
    ['מָה הַצֶּבַע שֶׁל נְחֹשֶׁת?', 'חוּם־אֲדַמְדַּם', ['אָפֹר־כֶּסֶף', 'צָהֹב', 'שָׁחֹר'], 'לְכָל מַתֶּכֶת תְּכוּנוֹת מְיֻחָדוֹת. הַנְּחֹשֶׁת חוּמָה־אֲדַמְדֶּמֶת.'],
    ['אֵיזוֹ מַתֶּכֶת מַחְלִידָה בְּקַלּוּת בַּאֲוִיר לַח?', 'בַּרְזֶל', ['זָהָב', 'אֲלוּמִינְיוּם', 'כֶּסֶף'], 'בַּרְזֶל מַחְלִיד כְּשֶׁהוּא בָּא בְּמַגָּע עִם מַיִם וְעִם אֲוִיר. זָהָב לֹא מַחְלִיד.'],
    ['מַתֶּכֶת הִיא חֹמֶר, וּמַסְמֵר הוּא גּוּף שֶׁעָשׂוּי מֵהַחֹמֶר הַזֶּה.', true, 'חֹמֶר הוּא מָה שֶׁמִּמֶּנּוּ עֲשׂוּיִים דְּבָרִים. גּוּף הוּא הַדָּבָר עַצְמוֹ.'],
    ['מָה מֵאֵלֶּה הוּא חֹמֶר וְלֹא גּוּף?', 'אֲלוּמִינְיוּם', ['פַּחִית', 'מַזְלֵג', 'מַפְתֵּחַ'], 'אֲלוּמִינְיוּם הוּא חֹמֶר. פַּחִית, מַזְלֵג וּמַפְתֵּחַ הֵם גּוּפִים שֶׁעֲשׂוּיִים מֵחֳמָרִים.'],
    ['לָמָּה מַתָּכוֹת מַבְרִיקוֹת?', 'הֵן מַחֲזִירוֹת אוֹר הֵיטֵב', ['הֵן מְיַצְּרוֹת אוֹר', 'הֵן רְטֻבּוֹת', 'הֵן חַמּוֹת'], 'מִשְׁטָח חָלָק שֶׁל מַתֶּכֶת מַחֲזִיר אֶת הָאוֹר שֶׁפּוֹגֵעַ בּוֹ, וְלָכֵן הוּא מַבְרִיק.'],
    ['אֵיךְ בּוֹדְקִים אִם חֵפֶץ מוֹלִיךְ חַשְׁמַל?', 'מְחַבְּרִים אוֹתוֹ לְמַעְגָּל עִם נוּרָה', ['שׁוֹקְלִים אוֹתוֹ', 'מַכְנִיסִים אוֹתוֹ לְמַיִם', 'מוֹדְדִים אֶת הָאֹרֶךְ שֶׁלּוֹ'], 'אִם הַנּוּרָה דּוֹלֶקֶת, חַשְׁמַל עוֹבֵר בַּחֵפֶץ: הוּא מוֹלִיךְ.'],
    ['חֵפֶץ מַבְרִיק הוּא תָּמִיד מַתֶּכֶת.', false, 'גַּם זְכוּכִית וּפְלַסְטִיק יְכוֹלִים לְהַבְרִיק. בּוֹדְקִים כַּמָּה תְּכוּנוֹת, לֹא רַק אַחַת.'],
    ['מָה זֶה מֶסֶג?', 'תַּעֲרֹבֶת שֶׁל מַתָּכוֹת', ['מַתֶּכֶת שֶׁהֶחְלִידָה', 'סוּג שֶׁל פְּלַסְטִיק', 'מַתֶּכֶת נוֹזְלִית'], 'מֶסֶג מְכִינִים מִמַּתָּכוֹת מֻתָּכוֹת שֶׁעֻרְבְּבוּ וְהִתְקָרְרוּ. כָּךְ מְקַבְּלִים תְּכוּנוֹת חֲדָשׁוֹת.'],
    ['אֵיזֶה מֵאֵלֶּה הוּא מֶסֶג?', 'אָרָד', ['זָהָב', 'נְחֹשֶׁת', 'בַּרְזֶל'], 'אָרָד (בְּרוֹנְזָה) הוּא מֶסֶג שֶׁל נְחֹשֶׁת וּבְדִיל.'],
    ['פְּלָדָה הִיא מֶסֶג שֶׁעִקָּרוֹ:', 'בַּרְזֶל', ['נְחֹשֶׁת', 'זָהָב', 'אֲלוּמִינְיוּם'], 'פְּלָדָה עֲשׂוּיָה בְּעִקָּר מִבַּרְזֶל, וְהִיא חֲזָקָה מִמֶּנּוּ.'],
    ['עוֹפֶרֶת הִיא מַתֶּכֶת:', 'כְּבֵדָה וְרַכָּה', ['קַלָּה וְקָשָׁה', 'שְׁקוּפָה', 'נוֹזְלִית'], 'לְכָל מַתֶּכֶת תְּכוּנוֹת מְיֻחָדוֹת. הָעוֹפֶרֶת כְּבֵדָה מְאוֹד וְרַכָּה.'],
    ['אֵיזוֹ מַתֶּכֶת קַלָּה, וְלָכֵן מַתְאִימָה לְפַחִיּוֹת שְׁתִיָּה?', 'אֲלוּמִינְיוּם', ['עוֹפֶרֶת', 'בַּרְזֶל', 'זָהָב'], 'אֲלוּמִינְיוּם קַל וְלֹא מַחְלִיד, וְקַל לְרַקֵּעַ אוֹתוֹ לְלוּחַ דַּק.'],
    ['לְפִי הַטַּבְלָה, מָה מַבְדִּיל בֵּין בַּרְזֶל לִנְחֹשֶׁת?', 'הַמְּשִׁיכָה לְמַגְנֵט', ['הוֹלָכַת חַשְׁמַל', 'הוֹלָכַת חֹם', 'אֵין הֶבְדֵּל'], 'שְׁתֵּיהֶן מוֹלִיכוֹת חֹם וְחַשְׁמַל. רַק הַבַּרְזֶל נִמְשָׁךְ לְמַגְנֵט.', 1],
    ['לְפִי הַטַּבְלָה, אֵיזֶה חֹמֶר אֵינוֹ מַתֶּכֶת?', 'עֵץ', ['בַּרְזֶל', 'נְחֹשֶׁת'], 'הָעֵץ לֹא מוֹלִיךְ חַשְׁמַל וְלֹא מוֹלִיךְ חֹם. מַתֶּכֶת מוֹלִיכָה אֶת שְׁנֵיהֶם.', 1],
    ['לְפִי הַטַּבְלָה, אֵיזוֹ תְּכוּנָה מְשֻׁתֶּפֶת לְבַרְזֶל וְלִנְחֹשֶׁת?', 'הוֹלָכַת חַשְׁמַל', ['מְשִׁיכָה לְמַגְנֵט', 'אֵין תְּכוּנָה מְשֻׁתֶּפֶת'], 'בַּשּׁוּרָה "מוֹלִיךְ חַשְׁמַל" כָּתוּב "כֵּן" גַּם בְּבַרְזֶל וְגַם בִּנְחֹשֶׁת.', 1]
  ];
  B.metal2 = [
    ['לָמָּה חוּטֵי חַשְׁמַל עֲשׂוּיִים מִנְּחֹשֶׁת?', 'הִיא מוֹלִיכָה חַשְׁמַל הֵיטֵב', ['הִיא מְבוֹדֶדֶת חַשְׁמַל', 'הִיא נִמְשֶׁכֶת לְמַגְנֵט', 'הִיא שְׁקוּפָה'], 'נְחֹשֶׁת מוֹלִיכָה חַשְׁמַל מְצֻיָּן, וְאֶפְשָׁר לִמְתֹּחַ אוֹתָהּ לְחוּטִים דַּקִּים.'],
    ['לָמָּה חוּט חַשְׁמַל עָטוּף בִּפְלַסְטִיק?', 'פְּלַסְטִיק מְבוֹדֵד חַשְׁמַל', ['פְּלַסְטִיק מוֹלִיךְ חַשְׁמַל', 'כְּדֵי שֶׁהַחוּט יַבְרִיק', 'כְּדֵי שֶׁהַחוּט יִהְיֶה כָּבֵד'], 'הַפְּלַסְטִיק לֹא מַעֲבִיר חַשְׁמַל, וְכָךְ בָּטוּחַ לָגַעַת בַּחוּט מִבַּחוּץ.'],
    ['לָמָּה סִיר עָשׂוּי מִמַּתֶּכֶת?', 'מַתֶּכֶת מוֹלִיכָה חֹם אֶל הַמָּזוֹן', ['מַתֶּכֶת מְבוֹדֶדֶת חֹם', 'מַתֶּכֶת נִמְסָה בְּקַלּוּת', 'מַתֶּכֶת שְׁקוּפָה'], 'הַחֹם עוֹבֵר מֵהָאֵשׁ דֶּרֶךְ הַמַּתֶּכֶת אֶל הַמָּזוֹן.'],
    ['לָמָּה גְּשָׁרִים בּוֹנִים מִפְּלָדָה?', 'הִיא חֲזָקָה וְקָשָׁה', ['הִיא רַכָּה', 'הִיא שְׁקוּפָה', 'הִיא קַלָּה כְּמוֹ נְיָר'], 'פְּלָדָה נוֹשֵׂאת מִשְׁקָל גָּדוֹל בְּלִי לְהִשָּׁבֵר.'],
    ['בְּאֵיזוֹ מַתֶּכֶת מִשְׁתַּמְּשִׁים לְהַלְחָמָה שֶׁל חוּטִים?', 'בְּדִיל', ['בַּרְזֶל', 'זָהָב', 'פְּלָדָה'], 'בְּדִיל נִתָּךְ בְּטֶמְפֶּרָטוּרָה נְמוּכָה, וְלָכֵן קַל לְחַבֵּר בְּעֶזְרָתוֹ חוּטִים.'],
    ['לָמָּה תַּכְשִׁיטִים עוֹשִׂים מִזָּהָב?', 'הוּא מַבְרִיק וְלֹא מַחְלִיד', ['הוּא זוֹל מְאוֹד', 'הוּא הַמַּתֶּכֶת הֲכִי קָשָׁה', 'הוּא נִמְשָׁךְ לְמַגְנֵט'], 'זָהָב שׁוֹמֵר עַל הַבָּרָק שֶׁלּוֹ שָׁנִים רַבּוֹת, וְקַל לְעַצֵּב אוֹתוֹ.'],
    ['מָה הַסֵּדֶר, מֵהָעַפְרָה וְעַד הַמּוּצָר?', ['כּוֹרִים עַפְרָה', 'מְפִיקִים מַתֶּכֶת בִּצְרִיפָה', 'מְעַבְּדִים אֶת הַמַּתֶּכֶת', 'מְקַבְּלִים מוּצָר'], 'קֹדֶם מוֹצִיאִים אֶת הָעַפְרָה מֵהָאֲדָמָה, אַחַר כָּךְ מְפִיקִים מִמֶּנָּה מַתֶּכֶת וּמְעַבְּדִים אוֹתָהּ.'],
    ['מָה זֹאת עַפְרָה?', 'סֶלַע שֶׁמְּפִיקִים מִמֶּנּוּ מַתֶּכֶת', ['מַתֶּכֶת שֶׁהֶחְלִידָה', 'כְּלִי לְרִקּוּעַ', 'סוּג שֶׁל פְּלַסְטִיק'], 'רֹב הַמַּתָּכוֹת נִמְצָאוֹת בַּטֶּבַע בְּתוֹךְ סְלָעִים שֶׁנִּקְרָאִים עֲפָרוֹת.'],
    ['מָה עוֹשִׂים בִּצְרִיפָה?', 'מְחַמְּמִים עַפְרָה וּמְפִיקִים מַתֶּכֶת', ['מְשַׁטְּחִים מַתֶּכֶת בְּפַטִּישׁ', 'חוֹפְרִים מִכְרֶה', 'צוֹבְעִים מַתֶּכֶת'], 'בִּצְרִיפָה מְחַמְּמִים אֶת הָעַפְרָה בְּחֹם גָּבוֹהַּ מְאוֹד, וְהַמַּתֶּכֶת נִפְרֶדֶת מֵהַסֶּלַע.'],
    ['בִּיצִיקָה שׁוֹפְכִים מַתֶּכֶת נוֹזְלִית לְתוֹךְ תַּבְנִית.', true, 'הַמַּתֶּכֶת מִתְקָרֶרֶת בַּתַּבְנִית, מִתְמַצֶּקֶת וּמְקַבֶּלֶת אֶת הַצּוּרָה שֶׁלָּהּ.'],
    ['מֵאֵיזוֹ מַתֶּכֶת כְּדַאי לַעֲשׂוֹת שִׁלְדָּה קַלָּה שֶׁל אוֹפַנַּיִם?', 'אֲלוּמִינְיוּם', ['עוֹפֶרֶת', 'זָהָב', 'כַּסְפִּית'], 'אֲלוּמִינְיוּם קַל וְלֹא מַחְלִיד. עוֹפֶרֶת כְּבֵדָה מְאוֹד.'],
    ['לָמָּה לֹא עוֹשִׂים סִיר מֵעֵץ?', 'עֵץ לֹא מוֹלִיךְ חֹם, וְהוּא נִשְׂרָף', ['עֵץ כָּבֵד מִדַּי', 'עֵץ מַבְרִיק מִדַּי', 'עֵץ מוֹלִיךְ חַשְׁמַל'], 'בּוֹחֲרִים חֹמֶר לְפִי הַתְּכוּנוֹת שֶׁלּוֹ. לְסִיר צָרִיךְ חֹמֶר שֶׁמּוֹלִיךְ חֹם וְלֹא נִשְׂרָף.'],
    ['אֶת אוֹתוֹ מוּצָר אֶפְשָׁר לַעֲשׂוֹת מֵחֳמָרִים שׁוֹנִים.', true, 'כַּפִּית יְכוֹלָה לִהְיוֹת מִמַּתֶּכֶת, מֵעֵץ אוֹ מִפְּלַסְטִיק. בּוֹחֲרִים לְפִי הַשִּׁמּוּשׁ.'],
    ['מָה מֵגֵן עַל שַׁעַר מִבַּרְזֶל מִפְּנֵי חֲלוּדָה?', 'צֶבַע שֶׁמְּכַסֶּה אוֹתוֹ', ['הַרְבֵּה מַיִם', 'אֲוִיר לַח', 'מֶלַח'], 'הַצֶּבַע מַפְרִיד בֵּין הַבַּרְזֶל לְבֵין הַמַּיִם וְהָאֲוִיר, וְכָךְ הוּא לֹא מַחְלִיד.'],
    ['לָמָּה מַסְמְרִים עוֹשִׂים מִפְּלָדָה וְלֹא מֵעוֹפֶרֶת?', 'פְּלָדָה קָשָׁה, עוֹפֶרֶת רַכָּה', ['פְּלָדָה רַכָּה, עוֹפֶרֶת קָשָׁה', 'עוֹפֶרֶת קַלָּה מִדַּי', 'עוֹפֶרֶת מַבְרִיקָה מִדַּי'], 'מַסְמֵר צָרִיךְ לַחְדֹּר לְעֵץ בְּלִי לְהִתְעַקֵּם, וְלָכֵן צָרִיךְ מַתֶּכֶת קָשָׁה.'],
    ['נְיַר אֲלוּמִינְיוּם דַּק מְאוֹד. אֵיזוֹ תְּכוּנָה אִפְשְׁרָה לְיַצֵּר אוֹתוֹ?', 'אֶפְשָׁר לְרַקֵּעַ מַתֶּכֶת', ['מַתֶּכֶת מוֹלִיכָה חַשְׁמַל', 'מַתֶּכֶת כְּבֵדָה', 'מַתֶּכֶת מַחְלִידָה'], 'בְּרִקּוּעַ מְשַׁטְּחִים אֶת הָאֲלוּמִינְיוּם עַד שֶׁהוּא דַּק כְּמוֹ נְיָר.'],
    ['אֵיזֶה מֶסֶג עָשׂוּי מִנְּחֹשֶׁת וּמֵאָבָץ?', 'פְּלִיז', ['פְּלָדָה', 'אָרָד'], 'פְּלִיז הוּא מֶסֶג צָהֹב שֶׁל נְחֹשֶׁת וְאָבָץ. מִמֶּנּוּ עוֹשִׂים לְמָשָׁל כְּלֵי נְגִינָה.'],
    ['טַעֲנָה: "נְחֹשֶׁת מַתְאִימָה לְחוּטֵי חַשְׁמַל". אֵיזוֹ רְאָיָה תּוֹמֶכֶת?', 'בַּנִּסּוּי הַנּוּרָה דָּלְקָה', ['הַנְּחֹשֶׁת יָפָה', 'כָּךְ כָּתוּב עַל הַקֻּפְסָה', 'הַנְּחֹשֶׁת כְּבֵדָה'], 'רְאָיָה הִיא תּוֹצָאָה שֶׁל בְּדִיקָה. הַנּוּרָה דָּלְקָה, וְלָכֵן הַנְּחֹשֶׁת מוֹלִיכָה חַשְׁמַל.']
  ];
  B.metal3 = [
    ['מָה זֶה מַשְׁאַב טֶבַע?', 'דָּבָר מֵהַטֶּבַע שֶׁהָאָדָם מְנַצֵּל', ['מוּצָר שֶׁנּוֹצַר בְּמִפְעָל', 'פְּסֹלֶת שֶׁל מִפְעָל', 'מַכְשִׁיר חַשְׁמַלִּי'], 'מַיִם, אֲוִיר, קַרְקַע, נֵפְט וּמַתָּכוֹת הֵם מַשְׁאַבֵּי טֶבַע שֶׁהָאָדָם מִשְׁתַּמֵּשׁ בָּהֶם.'],
    ['אֵיזֶה מַשְׁאָב הוּא מִתְכַּלֶּה?', 'נֵפְט', ['רוּחַ', 'אוֹר הַשֶּׁמֶשׁ', 'גַּלֵּי הַיָּם'], 'נֵפְט נוֹצַר בְּמֶשֶׁךְ מִילְיוֹנֵי שָׁנִים. מָה שֶׁשּׁוֹאֲבִים לֹא חוֹזֵר.'],
    ['אֵיזֶה מַשְׁאָב הוּא מִתְחַדֵּשׁ?', 'רוּחַ', ['פֶּחָם', 'נֵפְט', 'עַפְרוֹת מַתֶּכֶת'], 'הָרוּחַ לֹא נִגְמֶרֶת כְּשֶׁמִּשְׁתַּמְּשִׁים בָּהּ.'],
    ['יַעַר הוּא מַשְׁאָב שֶׁלֹּא יָכוֹל לְהִגָּמֵר אַף פַּעַם.', false, 'אִם כּוֹרְתִים עֵצִים מַהֵר מִכְּפִי שֶׁהֵם גְּדֵלִים, הַיַּעַר נֶעֱלָם.'],
    ['אִם יָדוּגוּ בַּיָּם יוֹתֵר מִדַּי דָּגִים, מָה עָלוּל לִקְרוֹת?', 'הַדָּגִים יֵעָלְמוּ', ['הַדָּגִים יִתְרַבּוּ מַהֵר', 'הַיָּם יִתְיַבֵּשׁ', 'לֹא יִקְרֶה דָּבָר'], 'גַּם מַשְׁאָב מִן הַחַי עָלוּל לְהִגָּמֵר, אִם מְנַצְּלִים אוֹתוֹ מַהֵר מִקֶּצֶב הַהִתְחַדְּשׁוּת.'],
    ['מִמָּה מְפִיקִים פְּלַסְטִיק?', 'מִנֵּפְט גָּלְמִי', ['מֵעֵצִים', 'מֵחוֹל', 'מִמֵּי יָם'], 'פְּלַסְטִיק הוּא חֹמֶר שֶׁהָאָדָם מְיַצֵּר מִנֵּפְט גָּלְמִי.'],
    ['אֵיךְ מְפִיקִים מֶלַח בִּשּׁוּל מִמֵּי יָם?', 'מְאַדִּים אֶת הַמַּיִם', ['מַקְפִּיאִים אֶת הַמַּיִם', 'מְסַנְּנִים בְּמִסְנֶנֶת', 'מוֹסִיפִים סֻכָּר'], 'כְּשֶׁהַמַּיִם מִתְאַדִּים, הַמֶּלַח נִשְׁאָר בַּבְּרֵכָה.'],
    ['אֵיזֶה מֶלַח מְפִיקִים בְּיָם הַמֶּלַח וּמִשְׁתַּמְּשִׁים בּוֹ לְדִשּׁוּן?', 'אַשְׁלָג', ['סֻכָּר', 'חוֹל', 'גִּיר'], 'אַשְׁלָג מְפִיקִים מִמֵּי יָם הַמֶּלַח. הוּא מְשַׁמֵּשׁ לְדִשּׁוּן בְּחַקְלָאוּת.'],
    ['לְמָה מְשַׁמְּשִׁים פוֹסְפָטִים שֶׁכּוֹרִים בַּנֶּגֶב?', 'לְיִצּוּר דְּשָׁנִים', ['לְיִצּוּר פְּלַסְטִיק', 'לְיִצּוּר חוּטֵי חַשְׁמַל', 'לְתִבּוּל מָזוֹן'], 'פוֹסְפָטִים הֵם מַשְׁאַב טֶבַע חָשׁוּב בְּיִשְׂרָאֵל. מְיַצְּרִים מֵהֶם דְּשָׁנִים לַחַקְלָאוּת.'],
    ['מֶלַח בִּשּׁוּל מִתְמוֹסֵס בְּמַיִם.', true, 'גַּרְגִּירֵי הַמֶּלַח נֶעֱלָמִים מֵהָעַיִן, אֲבָל הַמֶּלַח נִשְׁאָר בַּמַּיִם.'],
    ['מִסְתַּכְּלִים עַל מֶלַח בִּזְכוּכִית מַגְדֶּלֶת. מָה רוֹאִים?', 'גְּבִישִׁים קְטַנִּים', ['כַּדּוּרִים רַכִּים', 'נוֹזֵל', 'סִיבִים'], 'לְמֶלַח יֵשׁ גְּבִישִׁים. לְכָל סוּג מֶלַח צוּרַת גָּבִישׁ מִשֶּׁלּוֹ.'],
    ['אֵיזוֹ תְּכוּנָה שֶׁל פְּלַסְטִיק מַתְאִימָה לְקֻפְסַת אֹכֶל?', 'הוּא אָטוּם לְמַיִם', ['הוּא מוֹלִיךְ חַשְׁמַל', 'הוּא כָּבֵד', 'הוּא מַחְלִיד'], 'פְּלַסְטִיק לֹא מַעֲבִיר נוֹזְלִים, וְלָכֵן הַמָּזוֹן נִשְׁמָר בְּתוֹכוֹ.'],
    ['לְמָה מְשַׁמֵּשׁ מֶלַח, חוּץ מִתִּבּוּל?', 'לְשִׁמּוּר מָזוֹן', ['לְהוֹלָכַת חַשְׁמַל בַּקִּיר', 'לִבְנִיַּת גְּשָׁרִים', 'לְיִצּוּר נְיָר'], 'מֶלַח מוֹנֵעַ מֵחַיְדַּקִּים לְהִתְרַבּוֹת, וְלָכֵן מְשַׁמְּרִים בְּעֶזְרָתוֹ מָזוֹן.'],
    ['פֶּחָם, נֵפְט וְגַז טִבְעִי הֵם:', 'חָמְרֵי דֶּלֶק מִתְכַּלִּים', ['מַשְׁאַבִּים מִתְחַדְּשִׁים', 'סוּגֵי מֶלַח', 'מַתָּכוֹת'], 'אֶת חָמְרֵי הַדֶּלֶק שׂוֹרְפִים כְּדֵי לְקַבֵּל אֶנֶרְגְּיָה, וְהֵם הוֹלְכִים וּמִתְמַעֲטִים.'],
    ['לָמָּה כְּדַאי לְמַחְזֵר פַּחִיּוֹת?', 'כְּדֵי לִכְרוֹת פָּחוֹת עַפְרוֹת מַתֶּכֶת', ['כִּי פַּחִיּוֹת הֵן מַשְׁאָב מִתְחַדֵּשׁ', 'כִּי מַתֶּכֶת נִרְקֶבֶת מַהֵר', 'כְּדֵי שֶׁיִּהְיֶה יוֹתֵר אָבָק'], 'עַפְרוֹת מַתֶּכֶת הֵן מַשְׁאָב מִתְכַּלֶּה. בְּמִחְזוּר מִשְׁתַּמְּשִׁים שׁוּב בַּמַּתֶּכֶת שֶׁכְּבָר הוּפְקָה.'],
    ['אֵיזֶה מַשְׁאָב אֵינוֹ יְצוּר חַי?', 'עַפְרוֹת בַּרְזֶל', ['דָּגִים', 'עֲצֵי יַעַר'], 'עֲפָרוֹת הֵן סְלָעִים. דָּגִים וְעֵצִים הֵם יְצוּרִים חַיִּים.'],
    ['אֵיזוֹ תְּכוּנָה מְשֻׁתֶּפֶת לְסוּגֵי הַפְּלַסְטִיק?', 'הֵם מְבוֹדְדִים חַשְׁמַל', ['הֵם מוֹלִיכִים חַשְׁמַל', 'הֵם נִמְשָׁכִים לְמַגְנֵט', 'הֵם מַחְלִידִים'], 'פְּלַסְטִיק מְבוֹדֵד חַשְׁמַל וְחֹם, וְהוּא אָטוּם לְנוֹזְלִים.'],
    ['שֶׁמֶשׁ וְרוּחַ הֵן מַשְׁאַבִּים מִתְחַדְּשִׁים.', true, 'הַשֶּׁמֶשׁ מְאִירָה וְהָרוּחַ נוֹשֶׁבֶת שׁוּב וָשׁוּב. הַשִּׁמּוּשׁ בָּהֶן לֹא מְכַלֶּה אוֹתָן.']
  ];
  B.metal4 = [
    ['מָה הַסֵּדֶר, מֵהַדֶּרֶךְ הַטּוֹבָה בְּיוֹתֵר לְהַפְחִית פְּסֹלֶת?', ['מְנִיעָה', 'שִׁמּוּשׁ חוֹזֵר', 'מִחְזוּר'], 'הֲכִי טוֹב שֶׁלֹּא תִּוָּצֵר פְּסֹלֶת. אִם נוֹצְרָה, עָדִיף לְהִשְׁתַּמֵּשׁ שׁוּב, וְרַק אַחַר כָּךְ לְמַחְזֵר.'],
    ['לָמָּה שִׁמּוּשׁ חוֹזֵר עָדִיף עַל מִחְזוּר?', 'הוּא לֹא צָרִיךְ מִפְעָל וְאֶנֶרְגְּיָה', ['הוּא יוֹצֵר יוֹתֵר פְּסֹלֶת', 'הוּא יָקָר יוֹתֵר', 'אֵין הֶבְדֵּל בֵּינֵיהֶם'], 'בְּמִחְזוּר מְפָרְקִים וּמְיַצְּרִים מֵחָדָשׁ, וְזֶה דּוֹרֵשׁ אֶנֶרְגְּיָה. בְּשִׁמּוּשׁ חוֹזֵר פָּשׁוּט מִשְׁתַּמְּשִׁים שׁוּב.'],
    ['מָה הַבְּעָיָה בְּשַׂקִּית פְּלַסְטִיק שֶׁנִּזְרְקָה בַּטֶּבַע?', 'הִיא מִתְפָּרֶקֶת לְאַט מְאוֹד', ['הִיא מַחְלִידָה', 'הִיא נֶעֱלֶמֶת תּוֹךְ יוֹם', 'הִיא הוֹפֶכֶת לְמַיִם'], 'פְּלַסְטִיק נִשְׁאָר בַּסְּבִיבָה שָׁנִים רַבּוֹת מְאוֹד, וּפוֹגֵעַ בְּבַעֲלֵי חַיִּים.'],
    ['מָה הַמְּחִיר הַסְּבִיבָתִי שֶׁל הֲפָקַת אַשְׁלָג בְּיָם הַמֶּלַח?', 'מִפְלַס הַיָּם יוֹרֵד', ['הַיָּם נַעֲשֶׂה מָתוֹק', 'נוֹצָרִים יְעָרוֹת', 'הָאֲוִיר מִתְקָרֵר'], 'לַהֲפָקָה מְאַדִּים מֵי יָם בִּבְרֵכוֹת. זֶה אֶחָד הַגּוֹרְמִים לְהִתְיַבְּשׁוּת יָם הַמֶּלַח.'],
    ['מָה הַמְּחִיר הַסְּבִיבָתִי שֶׁל כְּרִיַּת עַפְרוֹת מַתֶּכֶת?', 'פְּגִיעָה בַּנּוֹף וּבְבָתֵּי גִּדּוּל', ['יוֹתֵר מֵי שְׁתִיָּה', 'אֲוִיר נָקִי יוֹתֵר', 'יוֹתֵר בַּעֲלֵי חַיִּים'], 'בִּכְרִיָּה חוֹפְרִים בּוֹרוֹת עֲנָקִיִּים, וְנִשְׁאֶרֶת פְּסֹלֶת רַבָּה.'],
    ['לְכָל שִׁמּוּשׁ בְּחֹמֶר יֵשׁ גַּם תּוֹעֶלֶת וְגַם מְחִיר סְבִיבָתִי.', true, 'הַחֳמָרִים מְשַׁפְּרִים אֶת חַיֵּינוּ, אֲבָל הַהֲפָקָה וְהַפְּסֹלֶת פּוֹגְעוֹת בַּסְּבִיבָה.'],
    ['מָה פֵּרוּשׁ "צַרְכָנוּת נְבוֹנָה"?', 'לִקְנוֹת רַק מָה שֶׁבֶּאֱמֶת צָרִיךְ', ['לִקְנוֹת כַּמָּה שֶׁיּוֹתֵר', 'לִקְנוֹת רַק דְּבָרִים יְקָרִים', 'לֹא לִקְנוֹת אַף פַּעַם'], 'מִי שֶׁקּוֹנֶה רַק מָה שֶׁצָּרִיךְ, מְנַצֵּל פָּחוֹת מַשְׁאַבִּים וְיוֹצֵר פָּחוֹת פְּסֹלֶת.'],
    ['מְתַכְנְנִים מְסִבַּת כִּתָּה עִם פָּחוֹת פְּסֹלֶת. מָה בּוֹחֲרִים?', 'כּוֹסוֹת רַב־פַּעֲמִיּוֹת', ['כּוֹסוֹת חַד־פַּעֲמִיּוֹת', 'צַלָּחוֹת מִקַּלְקַר', 'קַשִּׁיּוֹת לְכָל יֶלֶד'], 'כּוֹס רַב־פַּעֲמִית שׁוֹטְפִים וּמִשְׁתַּמְּשִׁים בָּהּ שׁוּב. כָּךְ לֹא נוֹצֶרֶת פְּסֹלֶת.'],
    ['מָה הַתּוֹעֶלֶת שֶׁל פְּלַסְטִיק?', 'הוּא קַל, עָמִיד וְזוֹל', ['הוּא מִתְפָּרֵק מַהֵר בַּטֶּבַע', 'הוּא מוֹלִיךְ חַשְׁמַל', 'הוּא מַשְׁאָב מִתְחַדֵּשׁ'], 'מִפְּלַסְטִיק מְיַצְּרִים אֲרִיזוֹת וְכֵלִים קַלִּים, עֲמִידִים וְזוֹלִים. הַמְּחִיר: פְּסֹלֶת שֶׁנִּשְׁאֶרֶת שָׁנִים רַבּוֹת.'],
    ['דֶּשֶׁן עוֹזֵר לִצְמָחִים לִגְדֹּל, וְלָכֵן כְּדַאי לְפַזֵּר כַּמָּה שֶׁיּוֹתֵר.', false, 'דֶּשֶׁן מְיֻתָּר מְחַלְחֵל וּמְזַהֵם קַרְקַע וּמֵי תְּהוֹם. מְדַשְּׁנִים בְּכַמּוּת מְבֻקֶּרֶת.'],
    ['מָה זֶה "שִׁקּוּם נוֹף"?', 'תִּקּוּן הַשֶּׁטַח אַחֲרֵי הַכְּרִיָּה', ['כְּרִיָּה שֶׁל עוֹד עֲפָרוֹת', 'בְּנִיַּת מִפְעָל חָדָשׁ', 'שְׂרֵפַת פְּסֹלֶת'], 'בְּשִׁקּוּם מְמַלְּאִים בּוֹרוֹת וְשׁוֹתְלִים צְמָחִים, כְּדֵי שֶׁהַטֶּבַע יַחֲזֹר לַמָּקוֹם.'],
    ['מָה קוֹרֶה לְפַחִית בְּמִחְזוּר?', 'מַתִּיכִים אוֹתָהּ וְיוֹצְקִים מֵחָדָשׁ', ['קוֹבְרִים אוֹתָהּ בָּאֲדָמָה', 'שׂוֹרְפִים אוֹתָהּ לְאֵפֶר', 'זוֹרְקִים אוֹתָהּ לַיָּם'], 'אֶת הַמַּתֶּכֶת אֶפְשָׁר לְהַתִּיךְ שׁוּב וָשׁוּב וּלְיַצֵּר מִמֶּנָּה מוּצָרִים חֲדָשִׁים.'],
    ['טַעֲנָה: "כְּדַאי לְהָבִיא בַּקְבּוּק רַב־פַּעֲמִי". אֵיזוֹ רְאָיָה תּוֹמֶכֶת?', 'הַפַּח בַּכִּתָּה מִתְמַלֵּא לְאַט יוֹתֵר', ['הַבַּקְבּוּק בְּצֶבַע יָפֶה', 'לְכָל הַחֲבֵרִים יֵשׁ כָּזֶה', 'הַמּוֹרָה אָמְרָה'], 'רְאָיָה הִיא עֻבְדָּה שֶׁאֶפְשָׁר לִבְדֹּק וְשֶׁקְּשׁוּרָה לַטַּעֲנָה.'],
    ['אֵיזוֹ שְׁאֵלָה הִיא שְׁאֵלָה מַדָּעִית?', 'אֵיזוֹ מַתֶּכֶת מוֹלִיכָה חֹם מַהֵר יוֹתֵר?', ['אֵיזוֹ מַתֶּכֶת הֲכִי יָפָה?', 'הַאִם יָפֶה לַעֲנֹד תַּכְשִׁיטִים?', 'אֵיזֶה צֶבַע הֲכִי נָעִים?'], 'שְׁאֵלָה מַדָּעִית אֶפְשָׁר לִבְדֹּק בְּנִסּוּי אוֹ בִּמְדִידָה.'],
    ['מָה עָדִיף לַסְּבִיבָה: לְתַקֵּן צַעֲצוּעַ שָׁבוּר אוֹ לִקְנוֹת חָדָשׁ?', 'לְתַקֵּן', ['לִקְנוֹת חָדָשׁ', 'אֵין הֶבְדֵּל'], 'תִּקּוּן הוּא שִׁמּוּשׁ חוֹזֵר: לֹא נוֹצֶרֶת פְּסֹלֶת וְלֹא צָרִיךְ חֳמָרִים חֲדָשִׁים.'],
    ['נֵפְט שֶׁנִּשְׁפַּךְ לַיָּם פּוֹגֵעַ בְּעוֹפוֹת יָם וּבְדָגִים.', true, 'כֶּתֶם נֵפְט מְכַסֶּה אֶת הַמַּיִם וְאֶת הַחוֹף, וּמְזַהֵם אֶת בֵּית הַגִּדּוּל.'],
    ['שַׂקִּית בַּד רַב־פַּעֲמִית בִּמְקוֹם שַׂקִּיּוֹת נַיְלוֹן: מָה הַתּוֹעֶלֶת לַסְּבִיבָה?', 'נוֹצֶרֶת פָּחוֹת פְּסֹלֶת פְּלַסְטִיק', ['הַקְּנִיּוֹת זוֹלוֹת יוֹתֵר', 'הַשַּׂקִּית קַלָּה יוֹתֵר', 'אֵין תּוֹעֶלֶת'], 'שַׂקִּית אַחַת מַחְלִיפָה מֵאוֹת שַׂקִּיּוֹת חַד־פַּעֲמִיּוֹת. זֹאת מְנִיעָה.']
  ];
  B.rock1 = [
    ['אֵיזֶה סֶלַע כֵּהֶה נוֹצַר מִלַּבָּה שֶׁהִתְקָרְרָה?', 'בַּזֶּלֶת', ['גִּיר', 'כּוּרְכָּר', 'אֶבֶן חוֹל'], 'בַּזֶּלֶת הִיא סֶלַע שָׁחֹר־אָפֹר שֶׁנּוֹצַר מֵהִתְקָרְרוּת לַבָּה שֶׁל הַר גַּעַשׁ.'],
    ['אֵיזֶה סֶלַע תּוֹסֵס כְּשֶׁמְּטַפְטְפִים עָלָיו חֻמְצָה?', 'גִּיר', ['בַּזֶּלֶת', 'גְּרָנִיט', 'צוֹר'], 'גִּיר מֵגִיב עִם חֻמְצָה, וְעוֹלוֹת בּוּעוֹת. כָּךְ מְזַהִים אוֹתוֹ.'],
    ['מָה רוֹאִים כְּשֶׁסֶּלַע תּוֹסֵס בְּחֻמְצָה?', 'בּוּעוֹת שֶׁל גַּז', ['הַסֶּלַע נִצְבָּע בְּכָחֹל', 'הַסֶּלַע נִדְלָק', 'הַסֶּלַע קוֹפֵא'], 'הַחֻמְצָה מְגִיבָה עִם הַגִּיר, וְנִפְלָט גַּז. לָכֵן עוֹלוֹת בּוּעוֹת.'],
    ['אֵיזֶה סֶלַע קָשֶׁה מְאוֹד שִׁמֵּשׁ בֶּעָבָר לַהֲכָנַת סַכִּינִים וְרָאשֵׁי חֵץ?', 'צוֹר', ['גִּיר', 'כּוּרְכָּר', 'חַרְסִית'], 'צוֹר קָשֶׁה מְאוֹד, וּכְשֶׁהוּא נִשְׁבָּר נוֹצָרִים קְצָווֹת חַדִּים.'],
    ['בְּאֵיזֶה סֶלַע רוֹאִים גַּרְגִּירֵי חוֹל שֶׁנִּדְבְּקוּ זֶה לָזֶה?', 'כּוּרְכָּר', ['בַּזֶּלֶת', 'גְּרָנִיט', 'צוֹר'], 'כּוּרְכָּר הוּא סֶלַע גַּרְגִּירִי שֶׁנָּפוֹץ לְאֹרֶךְ חוֹף הַיָּם בְּיִשְׂרָאֵל.'],
    ['בְּאֵיזֶה סֶלַע רוֹאִים גְּבִישִׁים בִּצְבָעִים שׁוֹנִים?', 'גְּרָנִיט', ['גִּיר', 'כּוּרְכָּר', 'בַּזֶּלֶת'], 'לַגְּרָנִיט מִבְנֶה גְּבִישִׁי, וְלָכֵן הוּא נִרְאֶה מְנֻמָּר.'],
    ['אֵיךְ בּוֹדְקִים אֵיזֶה סֶלַע קָשֶׁה יוֹתֵר?', 'מְנַסִּים לִשְׂרֹט אֶחָד בַּשֵּׁנִי', ['שׁוֹקְלִים אֶת שְׁנֵיהֶם', 'מַשְׁוִים אֶת הַצֶּבַע', 'מַרְטִיבִים אוֹתָם'], 'סֶלַע קָשֶׁה שׂוֹרֵט סֶלַע רַךְ מִמֶּנּוּ.'],
    ['כָּל הַסְּלָעִים תּוֹסְסִים בְּחֻמְצָה.', false, 'רַק סְלָעִים שֶׁיֵּשׁ בָּהֶם גִּיר תּוֹסְסִים. בַּזֶּלֶת, גְּרָנִיט וְצוֹר לֹא תּוֹסְסִים.'],
    ['לָמָּה מַרְכִּיבִים מִשְׁקְפֵי מָגֵן כְּשֶׁבּוֹדְקִים סֶלַע בְּחֻמְצָה?', 'כְּדֵי לְהָגֵן עַל הָעֵינַיִם', ['כְּדֵי לִרְאוֹת טוֹב יוֹתֵר', 'כְּדֵי שֶׁהַסֶּלַע לֹא יִתְלַכְלֵךְ', 'כִּי זֶה יָפֶה'], 'חֻמְצָה עֲלוּלָה לִפְגֹּעַ בָּעֵינַיִם וּבָעוֹר. עוֹבְדִים עִם מִשְׁקָפַיִם וְעִם כְּפָפוֹת.'],
    ['מָה זֹאת הַגֵּאוֹסְפֵרָה?', 'הַחֵלֶק הַמּוּצָק שֶׁל כַּדּוּר הָאָרֶץ', ['מַעֲטֵה הָאֲוִיר', 'כָּל הַמַּיִם בָּעוֹלָם', 'כָּל הַיְּצוּרִים הַחַיִּים'], 'הַגֵּאוֹסְפֵרָה כּוֹלֶלֶת אֶת הַסְּלָעִים וְאֶת הַקַּרְקַע.'],
    ['אֵיזוֹ תְּכוּנָה שֶׁל סֶלַע בּוֹדְקִים בִּזְכוּכִית מַגְדֶּלֶת?', 'הַמִּבְנֶה: גַּרְגִּירִי אוֹ גְּבִישִׁי', ['הַמִּשְׁקָל', 'הַטֶּמְפֶּרָטוּרָה', 'הַקּוֹל'], 'בְּהַגְדָּלָה רוֹאִים אִם הַסֶּלַע בָּנוּי מִגַּרְגִּירִים אוֹ מִגְּבִישִׁים.'],
    ['סֶלַע נִשְׂרָט בְּקַלּוּת בְּמַסְמֵר. מָה לוֹמְדִים מִזֶּה?', 'הַסֶּלַע רַךְ מֵהַמַּסְמֵר', ['הַסֶּלַע קָשֶׁה מֵהַמַּסְמֵר', 'הַסֶּלַע מֵכִיל גִּיר', 'הַסֶּלַע כָּבֵד'], 'הַחֹמֶר הַקָּשֶׁה שׂוֹרֵט אֶת הָרַךְ. הַמַּסְמֵר שָׂרַט, וְלָכֵן הַסֶּלַע רַךְ מִמֶּנּוּ.'],
    ['טַעֲנָה: "הַסֶּלַע הַזֶּה הוּא גִּיר". אֵיזוֹ רְאָיָה תּוֹמֶכֶת בָּהּ?', 'הוּא תּוֹסֵס בְּחֻמְצָה', ['הוּא כָּבֵד', 'מָצְאוּ אוֹתוֹ בֶּחָצֵר', 'הוּא נִרְאֶה יָשָׁן'], 'רְאָיָה טוֹבָה הִיא תְּכוּנָה שֶׁנִּבְדְּקָה וְשֶׁמְּאַפְיֶנֶת אֶת הַגִּיר.'],
    ['מָה מְשֻׁתָּף לְגִיר וּלְכוּרְכָּר?', 'שְׁנֵיהֶם תּוֹסְסִים בְּחֻמְצָה', ['שְׁנֵיהֶם שְׁחֹרִים', 'שְׁנֵיהֶם גְּבִישִׁיִּים', 'שְׁנֵיהֶם קָשִׁים מִצּוֹר'], 'בִּשְׁנֵיהֶם יֵשׁ גִּיר, וְלָכֵן שְׁנֵיהֶם תּוֹסְסִים.'],
    ['תַּצְפִּית עַל סֶלַע: מָה מֵאֵלֶּה הוּא נָתוּן וְלֹא דֵּעָה?', 'הַסֶּלַע אָפֹר וְיֵשׁ בּוֹ חֲלָלִים', ['הַסֶּלַע יָפֶה', 'הַסֶּלַע מְשַׁעֲמֵם', 'הַסֶּלַע הֲכִי טוֹב'], 'נָתוּן הוּא מָה שֶׁקּוֹלְטִים בַּחוּשִׁים אוֹ מוֹדְדִים. דֵּעָה הִיא מָה שֶׁחוֹשְׁבִים אוֹ מַרְגִּישִׁים.'],
    ['לְפִי הַטַּבְלָה, אֵיזֶה סֶלַע כֵּהֶה?', 'בַּזֶּלֶת', ['גִּיר', 'גְּרָנִיט', 'כּוּרְכָּר'], 'בַּשּׁוּרָה שֶׁל הַבַּזֶּלֶת כָּתוּב שֶׁהַצֶּבַע שָׁחֹר־אָפֹר.', 1],
    ['לְפִי הַטַּבְלָה, כַּמָּה סְלָעִים תּוֹסְסִים בְּחֻמְצָה?', 2, [1, 3, 4], 'גִּיר וְכוּרְכָּר תּוֹסְסִים. בַּזֶּלֶת וּגְרָנִיט לֹא.', 1],
    ['לְפִי הַטַּבְלָה, מָה מַבְדִּיל בֵּין גִּיר לְכוּרְכָּר?', 'הַמִּבְנֶה', ['הַתְּגוּבָה לְחֻמְצָה', 'אֵין הֶבְדֵּל'], 'שְׁנֵיהֶם תּוֹסְסִים. הַגִּיר צָפוּף, וְהַכּוּרְכָּר גַּרְגִּירִי.', 1]
  ];
  B.rock2 = [
    ['מֵאֵיפֹה מַגִּיעָה הַקַּרְקַע?', 'מִבְּלִיָּה שֶׁל סְלָעִים', ['מֵהָעֲנָנִים', 'מֵהַיָּם', 'מִמִּפְעָלִים'], 'סְלָעִים מִתְפּוֹרְרִים לְאַט בְּמֶשֶׁךְ שָׁנִים רַבּוֹת מְאוֹד, וְכָךְ נוֹצֶרֶת קַרְקַע.'],
    ['מָה זֹאת בְּלִיָּה?', 'הִתְפּוֹרְרוּת אִטִּית שֶׁל סְלָעִים', ['הִתְאַדּוּת שֶׁל מַיִם', 'צְמִיחָה שֶׁל צְמָחִים', 'הַתָּכָה שֶׁל מַתֶּכֶת'], 'מַיִם, רוּחַ, שִׁנּוּיֵי טֶמְפֶּרָטוּרָה וְשָׁרָשִׁים מְפוֹרְרִים אֶת הַסֶּלַע.'],
    ['מָה מֵאֵלֶּה הוּא מַרְכִּיב שֶׁל קַרְקַע?', 'אֲוִיר', ['פְּלַסְטִיק', 'זְכוּכִית', 'מַתֶּכֶת מְלֻטֶּשֶׁת'], 'בַּקַּרְקַע יֵשׁ גַּרְגִּירִים, שְׂרִידֵי צְמָחִים וּבַעֲלֵי חַיִּים, אֲוִיר וּמַיִם.'],
    ['בֵּין גַּרְגִּירֵי הַקַּרְקַע יֵשׁ רְוָחִים עִם אֲוִיר וּמַיִם.', true, 'בָּרְוָחִים הָאֵלֶּה שָׁרָשִׁים שֶׁל צְמָחִים מוֹצְאִים מַיִם וַאֲוִיר.'],
    ['שׁוֹפְכִים מַיִם עַל קַרְקַע יְבֵשָׁה, וְעוֹלוֹת בּוּעוֹת. מָה זֶה מַרְאֶה?', 'בַּקַּרְקַע יֵשׁ אֲוִיר', ['בַּקַּרְקַע יֵשׁ גִּיר', 'הַקַּרְקַע רוֹתַחַת', 'בַּקַּרְקַע יֵשׁ מַתֶּכֶת'], 'הַמַּיִם נִכְנָסִים לָרְוָחִים וְדוֹחֲקִים אֶת הָאֲוִיר הַחוּצָה.'],
    ['בְּאֵיזוֹ קַרְקַע הַגַּרְגִּירִים גְּדוֹלִים יוֹתֵר?', 'קַרְקַע חוֹלִית', ['קַרְקַע חַרְסִיתִית', 'אֵין הֶבְדֵּל'], 'גַּרְגִּירֵי חוֹל נִרְאִים בָּעַיִן. גַּרְגִּירֵי חַרְסִית זְעִירִים מְאוֹד.'],
    ['מָה פֵּרוּשׁ "חִלְחוּל"?', 'מַעֲבַר מַיִם דֶּרֶךְ הַקַּרְקַע', ['הִתְאַדּוּת מַיִם לָאֲוִיר', 'הִתְפּוֹרְרוּת סֶלַע', 'גְּדִילָה שֶׁל שֹׁרֶשׁ'], 'הַמַּיִם יוֹרְדִים בָּרְוָחִים שֶׁבֵּין הַגַּרְגִּירִים.'],
    ['לָמָּה מַיִם מְחַלְחֲלִים מַהֵר בְּקַרְקַע חוֹלִית?', 'הָרְוָחִים בֵּין הַגַּרְגִּירִים גְּדוֹלִים', ['הַחוֹל חַם יוֹתֵר', 'הַגַּרְגִּירִים זְעִירִים', 'הַחוֹל סוֹפֵג אֶת הַמַּיִם'], 'בֵּין גַּרְגִּירִים גְּדוֹלִים יֵשׁ רְוָחִים גְּדוֹלִים, וְהַמַּיִם עוֹבְרִים בָּהֶם בְּקַלּוּת.'],
    ['מֵאֵיזוֹ קַרְקַע אֶפְשָׁר לָלוּשׁ כַּדּוּר כְּשֶׁהִיא רְטֻבָּה?', 'קַרְקַע חַרְסִיתִית', ['קַרְקַע חוֹלִית', 'מִשְּׁתֵּיהֶן בְּאוֹתָהּ מִדָּה'], 'קַרְקַע חַרְסִיתִית רְטֻבָּה הִיא עִסָּתִית. חוֹל רָטֹב מִתְפּוֹרֵר.'],
    ['אַחֲרֵי גֶּשֶׁם נִשְׁאֲרָה שְׁלוּלִית זְמַן רַב. אֵיזוֹ קַרְקַע יֵשׁ שָׁם, כַּנִּרְאֶה?', 'חַרְסִיתִית', ['חוֹלִית', 'אִי אֶפְשָׁר לְשַׁעֵר'], 'בְּקַרְקַע חַרְסִיתִית הַמַּיִם מְחַלְחֲלִים לְאַט, וְלָכֵן הֵם נִשְׁאָרִים לְמַעְלָה.'],
    ['שְׂרִידִים שֶׁל צְמָחִים וּבַעֲלֵי חַיִּים בַּקַּרְקַע:', 'מַעֲשִׁירִים אֶת הַקַּרְקַע', ['הוֹפְכִים אוֹתָהּ לְסֶלַע', 'מְיַבְּשִׁים אוֹתָהּ', 'לֹא מַשְׁפִּיעִים עָלֶיהָ'], 'הַשְּׂרִידִים נִרְקָבִים, וְהַחֳמָרִים שֶׁלָּהֶם מְשַׁמְּשִׁים אֶת הַצְּמָחִים.'],
    ['קַרְקַע נוֹצֶרֶת בְּתוֹךְ כַּמָּה יָמִים.', false, 'יְצִירַת קַרְקַע הִיא תַּהֲלִיךְ אִטִּי מְאוֹד, שֶׁנִּמְשָׁךְ מֵאוֹת וְאַלְפֵי שָׁנִים.'],
    ['שֹׁרֶשׁ שֶׁל עֵץ גָּדֵל בְּתוֹךְ סֶדֶק בַּסֶּלַע. מָה יִקְרֶה עִם הַזְּמַן?', 'הַסֶּדֶק יִתְרַחֵב וְהַסֶּלַע יִתְפּוֹרֵר', ['הַסֶּלַע יִתְחַזֵּק', 'הַסֶּלַע יֵעָלֵם בְּיוֹם אֶחָד', 'לֹא יִקְרֶה דָּבָר'], 'גַּם צְמָחִים גּוֹרְמִים לִבְלִיָּה: הַשֹּׁרֶשׁ דּוֹחֵק אֶת הַסֶּלַע.'],
    ['חוֹקְרִים מָה מְחַלְחֵל מַהֵר יוֹתֵר: חוֹל אוֹ חַרְסִית. מָה מוֹדְדִים?', 'כַּמָּה מַיִם עָבְרוּ בְּאוֹתוֹ זְמַן', ['אֶת צֶבַע הַקַּרְקַע', 'אֶת מִשְׁקַל הַמַּשְׁפֵּךְ', 'אֶת גֹּבַהּ הַשֻּׁלְחָן'], 'מוֹדְדִים אֶת הַתּוֹצָאָה שֶׁעוֹנָה עַל שְׁאֵלַת הַחֵקֶר.'],
    ['הַשְׁעָרָה הִיא:', 'תְּשׁוּבָה מְשֹׁעֶרֶת שֶׁבּוֹדְקִים בְּנִסּוּי', ['מַסְקָנָה שֶׁל הַנִּסּוּי', 'טַבְלָה שֶׁל תּוֹצָאוֹת', 'מַכְשִׁיר מְדִידָה'], 'מַעֲלִים הַשְׁעָרָה לִפְנֵי הַנִּסּוּי, וְהַתּוֹצָאוֹת מְאַשְּׁרוֹת אוֹ מַפְרִיכוֹת אוֹתָהּ.'],
    ['אֵיזוֹ קַרְקַע מִתְנַקֶּזֶת מַהֵר אַחֲרֵי הַשְׁקָיָה?', 'קַרְקַע חוֹלִית', ['קַרְקַע חַרְסִיתִית', 'שְׁתֵּיהֶן בְּאוֹתוֹ קֶצֶב'], 'בְּקַרְקַע חוֹלִית הַמַּיִם יוֹרְדִים מַהֵר לָעֹמֶק, וְהִיא מִתְיַבֶּשֶׁת מַהֵר.'],
    ['לָמָּה חוֹזְרִים עַל נִסּוּי הַחִלְחוּל כַּמָּה פְּעָמִים?', 'כְּדֵי שֶׁהַתּוֹצָאָה תִּהְיֶה אֲמִינָה', ['כְּדֵי לְבַזְבֵּז מַיִם', 'כִּי זֶה מְשַׁעֲשֵׁעַ', 'כְּדֵי לְשַׁנּוֹת אֶת הַתּוֹצָאָה'], 'בִּמְדִידָה אַחַת יְכוֹלָה לִהְיוֹת טָעוּת. חֲזָרוֹת מַרְאוֹת אִם הַתּוֹצָאָה חוֹזֶרֶת עַל עַצְמָהּ.']
  ];
  B.rock3 = [
    ['לְמָה מְשַׁמֶּשֶׁת הַקַּרְקַע בְּחַקְלָאוּת?', 'לְגִדּוּל צְמָחִים', ['לְיִצּוּר חַשְׁמַל', 'לְרִצּוּף כְּבִישִׁים', 'לְטִהוּר אֲוִיר'], 'הַצְּמָחִים נֶאֱחָזִים בַּקַּרְקַע וּמְקַבְּלִים מִמֶּנָּה מַיִם וְחָמְרֵי הֲזָנָה.'],
    ['מָה זֹאת מַחְצָבָה?', 'מָקוֹם שֶׁחוֹצְבִים בּוֹ סְלָעִים', ['מָקוֹם שֶׁמְּגַדְּלִים בּוֹ יְרָקוֹת', 'מִפְעָל לִפְלַסְטִיק', 'שְׁמוּרַת טֶבַע'], 'בְּמַחְצָבָה מוֹצִיאִים אֶבֶן וְחָצָץ לִבְנִיָּה וְלִסְלִילַת כְּבִישִׁים.'],
    ['אֵיזֶה מִפְגָּע נוֹצָר לְיַד מַחְצָבָה?', 'אָבָק וְרַעַשׁ', ['הֲצָפָה שֶׁל יָם', 'קֹר חָזָק', 'חֹשֶׁךְ'], 'בַּחֲצִיבָה יֵשׁ פִּצּוּצִים וּמַשָּׂאִיּוֹת: רַעַשׁ, אָבָק וּפְגִיעָה בַּנּוֹף.'],
    ['מָה עוֹשִׂים בְּשִׁקּוּם שֶׁל מַחְצָבָה יְשָׁנָה?', 'מְכַסִּים בַּאֲדָמָה וְשׁוֹתְלִים צְמָחִים', ['חוֹצְבִים עוֹד יוֹתֵר', 'מְמַלְּאִים בְּאַשְׁפָּה', 'מַשְׁאִירִים בּוֹר פָּתוּחַ'], 'בְּשִׁקּוּם מַחְזִירִים לַמָּקוֹם קַרְקַע וּצְמָחִים, וְהַטֶּבַע חוֹזֵר אֵלָיו.'],
    ['מָה מְזַהֵם קַרְקַע?', 'שְׁפָכִים וְדִשּׁוּן מְיֻתָּר', ['גֶּשֶׁם', 'עָלִים שֶׁנָּשְׁרוּ', 'שָׁרָשִׁים שֶׁל עֵצִים'], 'שְׁפָכִים וְעֹדֶף דֶּשֶׁן מַכְנִיסִים לַקַּרְקַע חֳמָרִים מַזִּיקִים.'],
    ['לָמָּה מַכְרִיזִים עַל שְׁמוּרוֹת טֶבַע?', 'כְּדֵי לְהָגֵן עַל בָּתֵּי גִּדּוּל', ['כְּדֵי לִבְנוֹת בָּהֶן עָרִים', 'כְּדֵי לַחְצֹב בָּהֶן', 'כְּדֵי לִזְרֹק בָּהֶן פְּסֹלֶת'], 'בִּשְׁמוּרָה אָסוּר לִפְגֹּעַ בַּצְּמָחִים, בְּבַעֲלֵי הַחַיִּים וּבַדּוֹמֵם.'],
    ['בּוֹנִים שְׁכוּנָה עַל שֶׁטַח פָּתוּחַ. מָה הַמְּחִיר הַסְּבִיבָתִי?', 'צְמָחִים וּבַעֲלֵי חַיִּים מְאַבְּדִים בַּיִת', ['נוֹצֶרֶת קַרְקַע חֲדָשָׁה', 'הָאֲוִיר נַעֲשֶׂה נָקִי', 'אֵין שׁוּם מְחִיר'], 'הַשֶּׁטַח הַפָּתוּחַ הָיָה בֵּית גִּדּוּל. כְּשֶׁבּוֹנִים עָלָיו, הוּא נֶעֱלָם.'],
    ['אֶבֶן לְבִנְיָן הִיא תּוֹעֶלֶת, וְהַבּוֹר בָּהָר הוּא הַמְּחִיר הַסְּבִיבָתִי.', true, 'כְּמוֹ בְּכָל שִׁמּוּשׁ בְּמַשְׁאַבֵּי טֶבַע, שׁוֹקְלִים תּוֹעֶלֶת מוּל מְחִיר.'],
    ['מָה אֶפְשָׁר לַעֲשׂוֹת כְּדֵי לְהַפְחִית אָבָק בְּמַחְצָבָה?', 'לְהַרְטִיב אֶת הַדְּרָכִים', ['לַחְצֹב גַּם בַּלַּיְלָה', 'לְהוֹסִיף מַשָּׂאִיּוֹת', 'לִכְרֹת אֶת הָעֵצִים'], 'מַיִם מַדְבִּיקִים אֶת גַּרְגִּירֵי הָאָבָק לָאֲדָמָה, וְהֵם לֹא מִתְפַּזְּרִים בָּאֲוִיר.'],
    ['מִי אַחֲרַאי לִשְׁמֹר עַל הַסְּבִיבָה?', 'כָּל אֶחָד וְאַחַת מֵאִתָּנוּ', ['רַק הַמּוֹרִים', 'רַק הַמִּפְעָלִים', 'אַף אֶחָד'], 'חֻקִּים וּמִפְעָלִים חֲשׁוּבִים, אֲבָל גַּם לְכָל אֶחָד מֵאִתָּנוּ יֵשׁ אַחֲרָיוּת.'],
    ['מָה זֶה בּוֹלְעָן?', 'בּוֹר שֶׁנִּפְעָר פִּתְאוֹם בַּקַּרְקַע', ['סוּג שֶׁל סֶלַע', 'מְכוֹנַת חֲצִיבָה', 'בַּעַל חַיִּים'], 'לְיַד יָם הַמֶּלַח נִפְעָרִים בּוֹלְעָנִים: הַמִּפְלָס יוֹרֵד, וּמַיִם מְתוּקִים מְמִסִּים שִׁכְבַת מֶלַח בַּקַּרְקַע.'],
    ['הַצָּעָה: "לֶאֱסֹר כָּל חֲצִיבָה". מָה הַקֹּשִׁי בָּהּ?', 'לֹא יִהְיוּ חָמְרֵי בְּנִיָּה', ['יִהְיֶה יוֹתֵר אָבָק', 'הַנּוֹף יִפָּגַע', 'יִהְיֶה יוֹתֵר רַעַשׁ'], 'פִּתְרוֹן טוֹב מִתְחַשֵּׁב גַּם בַּצְּרָכִים שֶׁל הָאָדָם וְגַם בַּסְּבִיבָה.'],
    ['מָה פֵּרוּשׁ "לְאַמֵּץ אֲתַר טֶבַע"?', 'לְטַפֵּחַ וְלִשְׁמֹר עָלָיו לְאֹרֶךְ זְמַן', ['לִבְנוֹת עָלָיו בַּיִת', 'לָקַחַת מִמֶּנּוּ אֲבָנִים', 'לְגַדֵּר וְלֹא לְהִכָּנֵס'], 'כִּתָּה שֶׁמְּאַמֶּצֶת אֲתָר מְנַקָּה אוֹתוֹ, שׁוֹמֶרֶת עָלָיו וּמַסְבִּירָה לַאֲחֵרִים.'],
    ['לְאֵיזֶה שִׁמּוּשׁ מַתְאִים סֶלַע קָשֶׁה כְּמוֹ גְּרָנִיט?', 'מִשְׁטַח עֲבוֹדָה בַּמִּטְבָּח', ['עֲצִיץ לְפֶרַח', 'כָּרִית', 'חַלּוֹן'], 'סֶלַע קָשֶׁה לֹא נִשְׂרָט בְּקַלּוּת, וְלָכֵן הוּא מַתְאִים לְמִשְׁטָחִים.'],
    ['חֹק נֶגֶד זִהוּם קַרְקַע הוּא פִּתְרוֹן לִשְׁמִירָה עַל הַסְּבִיבָה.', true, 'חֻקִּים קוֹבְעִים מָה מֻתָּר וּמָה אָסוּר, וּמִי שֶׁמְּזַהֵם נֶעֱנָשׁ.'],
    ['מָה מֵאֵלֶּה מְסַמֵּן פְּגִיעָה בְּבֵית גִּדּוּל?', 'פָּחוֹת מִינִים שֶׁל צְמָחִים וְחַיּוֹת', ['יוֹתֵר פְּרָחִים', 'יוֹתֵר צִפּוֹרִים מְקַנְּנוֹת', 'מַיִם נְקִיִּים'], 'כְּשֶׁבֵּית גִּדּוּל נִפְגָּע, חֵלֶק מֵהַצְּמָחִים וּמִבַּעֲלֵי הַחַיִּים נֶעֱלָמִים מִמֶּנּוּ.']
  ];
  B.space1 = [
    ['מָה נִמְצָא בְּמֶרְכַּז מַעֲרֶכֶת הַשֶּׁמֶשׁ?', 'הַשֶּׁמֶשׁ', ['כַּדּוּר הָאָרֶץ', 'הַיָּרֵחַ', 'צֶדֶק'], 'הַשֶּׁמֶשׁ בַּמֶּרְכָּז, וְכָל כּוֹכְבֵי הַלֶּכֶת מַקִּיפִים אוֹתָהּ.'],
    ['מָה הִיא הַשֶּׁמֶשׁ?', 'כּוֹכָב שֶׁמֵּפִיק אוֹר וְחֹם', ['כּוֹכַב לֶכֶת', 'יָרֵחַ גָּדוֹל', 'לַוְיָן'], 'הַשֶּׁמֶשׁ הִיא כּוֹכָב: כַּדּוּר עֲנָק שֶׁל גַּז לוֹהֵט שֶׁמֵּפִיק אוֹר וְחֹם.'],
    ['כַּמָּה כּוֹכְבֵי לֶכֶת יֵשׁ בְּמַעֲרֶכֶת הַשֶּׁמֶשׁ?', 8, [7, 9, 12], 'שְׁמוֹנָה: כּוֹכַב חַמָּה, נֹגַהּ, כַּדּוּר הָאָרֶץ, מַאְדִּים, צֶדֶק, שַׁבְּתַאי, אוּרָנוּס וְנֶפְּטוּן.'],
    ['אֶת מִי מַקִּיף הַיָּרֵחַ?', 'אֶת כַּדּוּר הָאָרֶץ', ['אֶת הַשֶּׁמֶשׁ בִּלְבַד', 'אֶת מַאְדִּים', 'אֶת נֹגַהּ'], 'הַיָּרֵחַ מַקִּיף אֶת כַּדּוּר הָאָרֶץ, וְיַחַד אִתּוֹ הוּא מַקִּיף אֶת הַשֶּׁמֶשׁ.'],
    ['הַיָּרֵחַ מֵפִיק אוֹר בְּעַצְמוֹ.', false, 'הַיָּרֵחַ רַק מַחֲזִיר אֶת אוֹר הַשֶּׁמֶשׁ שֶׁפּוֹגֵעַ בּוֹ.'],
    ['כָּל כּוֹכְבֵי הַלֶּכֶת מַקִּיפִים אֶת הַשֶּׁמֶשׁ.', true, 'כָּל כּוֹכַב לֶכֶת נָע בְּמַסְלוּל מִשֶּׁלּוֹ סְבִיב הַשֶּׁמֶשׁ.'],
    ['הַשֶּׁמֶשׁ מַקִּיפָה אֶת כַּדּוּר הָאָרֶץ.', false, 'כַּדּוּר הָאָרֶץ הוּא שֶׁמַּקִּיף אֶת הַשֶּׁמֶשׁ. נִדְמֶה לָנוּ שֶׁהַשֶּׁמֶשׁ נָעָה, כִּי כַּדּוּר הָאָרֶץ מִסְתּוֹבֵב.'],
    ['מִי כּוֹכַב הַלֶּכֶת הַגָּדוֹל בְּיוֹתֵר בְּמַעֲרֶכֶת הַשֶּׁמֶשׁ?', 'צֶדֶק', ['שַׁבְּתַאי', 'כַּדּוּר הָאָרֶץ', 'נֶפְּטוּן'], 'צֶדֶק הוּא עֲנַק גַּז, וְהוּא הַגָּדוֹל מִכָּל כּוֹכְבֵי הַלֶּכֶת.'],
    ['מִי כּוֹכַב הַלֶּכֶת הַקָּרוֹב בְּיוֹתֵר לַשֶּׁמֶשׁ?', 'כּוֹכַב חַמָּה', ['נֹגַהּ', 'כַּדּוּר הָאָרֶץ', 'מַאְדִּים'], 'כּוֹכַב חַמָּה הוּא הָרִאשׁוֹן מֵהַשֶּׁמֶשׁ, וְהוּא גַּם הַקָּטָן בְּיוֹתֵר.'],
    ['מִי כּוֹכַב הַלֶּכֶת הָרָחוֹק בְּיוֹתֵר מֵהַשֶּׁמֶשׁ?', 'נֶפְּטוּן', ['אוּרָנוּס', 'שַׁבְּתַאי', 'צֶדֶק'], 'נֶפְּטוּן הוּא הַשְּׁמִינִי וְהָאַחֲרוֹן.'],
    ['אֵיזֶה כּוֹכַב לֶכֶת מְכֻנֶּה "הַכּוֹכָב הָאָדֹם"?', 'מַאְדִּים', ['נֹגַהּ', 'צֶדֶק', 'נֶפְּטוּן'], 'פְּנֵי הַשֶּׁטַח שֶׁל מַאְדִּים אֲדַמְדַּמִּים, וְגַם שְׁמוֹ מַזְכִּיר אֶת הַצֶּבַע.'],
    ['אֵיזֶה כּוֹכַב לֶכֶת יָדוּעַ בַּטַּבָּעוֹת הַגְּדוֹלוֹת שֶׁסְּבִיבוֹ?', 'שַׁבְּתַאי', ['מַאְדִּים', 'נֹגַהּ', 'כּוֹכַב חַמָּה'], 'אֶת הַטַּבָּעוֹת שֶׁל שַׁבְּתַאי רוֹאִים אֲפִלּוּ בְּטֶלֶסְקוֹפּ קָטָן.'],
    ['בְּאֵיזוֹ גָּלַקְסְיָה נִמְצֵאת מַעֲרֶכֶת הַשֶּׁמֶשׁ?', 'שְׁבִיל הֶחָלָב', ['אַנְדְּרוֹמֵדָה', 'הַדֻּבָּה הַגְּדוֹלָה', 'אוֹרְיוֹן'], 'מַעֲרֶכֶת הַשֶּׁמֶשׁ הִיא חֵלֶק קָטָן מֵהַגָּלַקְסְיָה שְׁבִיל הֶחָלָב.'],
    ['מָה זֹאת גָּלַקְסְיָה?', 'אֹסֶף עָצוּם שֶׁל כּוֹכָבִים', ['כּוֹכַב לֶכֶת גָּדוֹל', 'יָרֵחַ שֶׁל צֶדֶק', 'עָנָן שֶׁל גֶּשֶׁם'], 'בְּגָלַקְסְיָה יֵשׁ מִילְיַארְדֵי כּוֹכָבִים. הַשֶּׁמֶשׁ הִיא אֶחָד מֵהֶם.'],
    ['לָמָּה הַשֶּׁמֶשׁ נִרְאֵית לָנוּ גְּדוֹלָה מִשְּׁאָר הַכּוֹכָבִים?', 'הִיא קְרוֹבָה אֵלֵינוּ הַרְבֵּה יוֹתֵר', ['הִיא הַכּוֹכָב הַגָּדוֹל בַּיְּקוּם', 'הִיא זוֹרַחַת רַק בַּיּוֹם', 'הַשְּׁאָר הֵם כּוֹכְבֵי לֶכֶת'], 'יֵשׁ כּוֹכָבִים גְּדוֹלִים מֵהַשֶּׁמֶשׁ, אֲבָל הֵם רְחוֹקִים מְאוֹד, וְלָכֵן הֵם נִרְאִים כִּנְקֻדּוֹת.'],
    ['לָמָּה בּוֹנִים מוֹדֶל שֶׁל מַעֲרֶכֶת הַשֶּׁמֶשׁ?', 'כְּדֵי לְהָבִין מָה שֶׁאִי אֶפְשָׁר לִרְאוֹת', ['כִּי הַמּוֹדֶל זֵהֶה לַמְּצִיאוּת', 'כְּדֵי לִמְדֹּד חֹם', 'כְּדֵי לְקַשֵּׁט אֶת הַכִּתָּה'], 'מוֹדֶל עוֹזֵר לְתָאֵר וּלְהַסְבִּיר דָּבָר גָּדוֹל מְאוֹד אוֹ רָחוֹק מְאוֹד.'],
    ['בְּמוֹדֶל שֶׁל מַעֲרֶכֶת הַשֶּׁמֶשׁ הַגְּדָלִים וְהַמֶּרְחַקִּים תָּמִיד מְדֻיָּקִים.', false, 'מוֹדֶל מְפַשֵּׁט אֶת הַמְּצִיאוּת. הַמֶּרְחַקִּים הָאֲמִתִּיִּים עֲצוּמִים, וְאִי אֶפְשָׁר לְהַרְאוֹת אוֹתָם עַל שֻׁלְחָן.'],
    ['אֵיךְ נִקְרָא גּוּף טִבְעִי שֶׁמַּקִּיף כּוֹכַב לֶכֶת?', 'יָרֵחַ', ['שֶׁמֶשׁ', 'גָּלַקְסְיָה', 'כּוֹכַב שֶׁבֶת'], 'לְכַדּוּר הָאָרֶץ יֵשׁ יָרֵחַ אֶחָד. לְצֶדֶק וּלְשַׁבְּתַאי יֵשׁ יְרֵחִים רַבִּים.'],
    ['עַל אֵיזֶה כּוֹכַב לֶכֶת יָדוּעַ לָנוּ שֶׁיֵּשׁ חַיִּים?', 'כַּדּוּר הָאָרֶץ', ['מַאְדִּים', 'נֹגַהּ', 'צֶדֶק'], 'עַד הַיּוֹם לֹא נִמְצְאוּ חַיִּים בְּשׁוּם מָקוֹם אַחֵר.'],
    ['צֶדֶק מַקִּיף אֶת הַשֶּׁמֶשׁ בְּ־12 שְׁנוֹת אֶרֶץ, בְּעֵרֶךְ. יַלְדָּה בַּת 12: כַּמָּה הַקָּפוֹת שֶׁל צֶדֶק עָבְרוּ מֵאָז שֶׁנּוֹלְדָה?', 1, [12, 2, 24], 'שָׁנָה שֶׁל צֶדֶק נִמְשֶׁכֶת בְּעֵרֶךְ 12 שְׁנוֹת אֶרֶץ. בְּ־12 שָׁנִים צֶדֶק הִשְׁלִים הַקָּפָה אַחַת.'],
    ['מָה הַסֵּדֶר, מֵהַקָּרוֹב לַשֶּׁמֶשׁ אֶל הָרָחוֹק?', ['כּוֹכַב חַמָּה', 'נֹגַהּ', 'כַּדּוּר הָאָרֶץ', 'מַאְדִּים'], 'אַרְבַּעַת כּוֹכְבֵי הַלֶּכֶת הַקְּרוֹבִים לַשֶּׁמֶשׁ קְטַנִּים וְסַלְעִיִּים.'],
    ['מָה הַסֵּדֶר שֶׁל כּוֹכְבֵי הַלֶּכֶת הָעֲנָקִיִּים, מֵהַקָּרוֹב לַשֶּׁמֶשׁ אֶל הָרָחוֹק?', ['צֶדֶק', 'שַׁבְּתַאי', 'אוּרָנוּס', 'נֶפְּטוּן'], 'אַרְבַּעַת כּוֹכְבֵי הַלֶּכֶת הָרְחוֹקִים גְּדוֹלִים מְאוֹד.']
  ];
  B.space2 = [
    ['לָמָּה יֵשׁ יוֹם וְלַיְלָה?', 'כַּדּוּר הָאָרֶץ מִסְתּוֹבֵב סְבִיב צִירוֹ', ['הַשֶּׁמֶשׁ נִכְבֵּית בַּלַּיְלָה', 'הַיָּרֵחַ מַסְתִּיר אֶת הַשֶּׁמֶשׁ', 'הַשֶּׁמֶשׁ מַקִּיפָה אוֹתָנוּ'], 'בְּכָל רֶגַע חֲצִי מִכַּדּוּר הָאָרֶץ פּוֹנֶה אֶל הַשֶּׁמֶשׁ וּמוּאָר, וְהַחֲצִי הַשֵּׁנִי חָשׁוּךְ.'],
    ['כַּמָּה שָׁעוֹת יֵשׁ בִּימָמָה?', 24, [12, 30, 60], 'יְמָמָה הִיא סִבּוּב אֶחָד שֶׁל כַּדּוּר הָאָרֶץ סְבִיב צִירוֹ: 24 שָׁעוֹת.'],
    ['מָה זֹאת יְמָמָה?', 'יוֹם וְלַיְלָה יַחַד', ['רַק שְׁעוֹת הָאוֹר', 'רַק שְׁעוֹת הַחֹשֶׁךְ', 'שָׁבוּעַ שָׁלֵם'], 'יְמָמָה כּוֹלֶלֶת אֶת שְׁעוֹת הָאוֹר וְאֶת שְׁעוֹת הַחֹשֶׁךְ: 24 שָׁעוֹת.'],
    ['מָה זֹאת שָׁנָה?', 'הַקָּפָה שֶׁל כַּדּוּר הָאָרֶץ סְבִיב הַשֶּׁמֶשׁ', ['סִבּוּב שֶׁל כַּדּוּר הָאָרֶץ סְבִיב צִירוֹ', 'הַקָּפָה שֶׁל הַיָּרֵחַ', 'הַקָּפָה שֶׁל הַשֶּׁמֶשׁ'], 'בְּשָׁנָה אַחַת כַּדּוּר הָאָרֶץ מַשְׁלִים הַקָּפָה אַחַת סְבִיב הַשֶּׁמֶשׁ.'],
    ['כַּמָּה יָמִים, בְּעֵרֶךְ, נִמְשֶׁכֶת הַקָּפָה שֶׁל כַּדּוּר הָאָרֶץ סְבִיב הַשֶּׁמֶשׁ?', 365, [30, 24, 100], 'הַקָּפָה אַחַת נִמְשֶׁכֶת בְּעֵרֶךְ 365 יָמִים וָרֶבַע.'],
    ['לְפִי מָה נִקְבָּע חֹדֶשׁ בַּלּוּחַ הָעִבְרִי?', 'לְפִי הַיָּרֵחַ', ['לְפִי הַשֶּׁמֶשׁ', 'לְפִי הַכּוֹכָבִים', 'לְפִי הַגֶּשֶׁם'], 'חֹדֶשׁ עִבְרִי מַתְחִיל כְּשֶׁהַיָּרֵחַ מִתְחַדֵּשׁ.'],
    ['מָה רוֹאִים בַּשָּׁמַיִם בְּאֶמְצַע חֹדֶשׁ עִבְרִי?', 'יָרֵחַ מָלֵא', ['יָרֵחַ דַּק מְאוֹד', 'אֵין יָרֵחַ בִּכְלָל', 'שְׁנֵי יְרֵחִים'], 'בְּאֶמְצַע הַחֹדֶשׁ הָעִבְרִי הַיָּרֵחַ מָלֵא. לָכֵן בְּט"וּ בִּשְׁבָט וּבְפֶסַח הַיָּרֵחַ מָלֵא.'],
    ['כַּמָּה יָמִים יֵשׁ בְּחֹדֶשׁ עִבְרִי?', '29 אוֹ 30', ['28 אוֹ 31', '25 אוֹ 26', 'תָּמִיד 31'], 'מִיָּרֵחַ חָדָשׁ אֶחָד עַד הַיָּרֵחַ הֶחָדָשׁ הַבָּא עוֹבְרִים בְּעֵרֶךְ 29 יָמִים וָחֵצִי, וְלָכֵן הֶחֳדָשִׁים בְּנֵי 29 אוֹ 30 יָמִים.'],
    ['שָׁנָה שֶׁל 12 חָדְשֵׁי יָרֵחַ קְצָרָה מִשְּׁנַת שֶׁמֶשׁ. בְּכַמָּה יָמִים, בְּעֵרֶךְ?', 11, [1, 30, 100], '12 חָדְשֵׁי יָרֵחַ הֵם בְּעֵרֶךְ 354 יָמִים, וּשְׁנַת שֶׁמֶשׁ הִיא בְּעֵרֶךְ 365 יָמִים.'],
    ['לָמָּה מוֹסִיפִים לִפְעָמִים חֹדֶשׁ לַשָּׁנָה הָעִבְרִית?', 'כְּדֵי שֶׁהַחַגִּים יִשָּׁאֲרוּ בְּעוֹנָתָם', ['כְּדֵי שֶׁהַשָּׁנָה תִּהְיֶה קְצָרָה', 'כִּי הַיָּרֵחַ נֶעֱלָם', 'כְּדֵי שֶׁיִּהְיוּ יוֹתֵר חַגִּים'], 'בְּשָׁנָה מְעֻבֶּרֶת מוֹסִיפִים חֹדֶשׁ אֲדָר נוֹסָף. כָּךְ פֶּסַח נִשְׁאָר תָּמִיד בָּאָבִיב.'],
    ['כַּמָּה חֳדָשִׁים יֵשׁ בְּשָׁנָה עִבְרִית מְעֻבֶּרֶת?', 13, [12, 11, 14], 'בְּשָׁנָה מְעֻבֶּרֶת יֵשׁ שְׁנֵי חָדְשֵׁי אֲדָר: אֲדָר א וַאֲדָר ב.'],
    ['בַּלּוּחַ הַמֻּסְלְמִי הַחַגִּים נוֹדְדִים בֵּין עוֹנוֹת הַשָּׁנָה.', true, 'הַלּוּחַ הַמֻּסְלְמִי נִקְבָּע רַק לְפִי הַיָּרֵחַ, וְלֹא מוֹסִיפִים בּוֹ חֹדֶשׁ. לָכֵן כָּל חַג מַקְדִּים מִשָּׁנָה לְשָׁנָה.'],
    ['כְּשֶׁבְּיִשְׂרָאֵל צָהֳרַיִם, בְּכָל הָעוֹלָם צָהֳרַיִם.', false, 'בַּצַּד הַשֵּׁנִי שֶׁל כַּדּוּר הָאָרֶץ לַיְלָה בְּאוֹתוֹ זְמַן.'],
    ['הַשֶּׁמֶשׁ זוֹרַחַת בַּבֹּקֶר כִּי הִיא נָעָה סְבִיב כַּדּוּר הָאָרֶץ.', false, 'כַּדּוּר הָאָרֶץ מִסְתּוֹבֵב סְבִיב צִירוֹ, וְלָכֵן נִדְמֶה לָנוּ שֶׁהַשֶּׁמֶשׁ נָעָה בַּשָּׁמַיִם.'],
    ['כַּמָּה זְמַן נִמְשֶׁכֶת הַקָּפָה שֶׁל הַיָּרֵחַ סְבִיב כַּדּוּר הָאָרֶץ?', 'בְּעֵרֶךְ חֹדֶשׁ', ['יְמָמָה', 'שָׁבוּעַ', 'שָׁנָה'], 'מִכָּאן בָּא הַחֹדֶשׁ: הַזְּמַן שֶׁל הַקָּפַת יָרֵחַ אַחַת.'],
    ['לָמָּה הַיָּרֵחַ נִרְאֶה קְצָת אַחֵר בְּכָל לַיְלָה?', 'רוֹאִים חֵלֶק אַחֵר מִצִּדּוֹ הַמּוּאָר', ['הוּא גָּדֵל וְקָטֵן בֶּאֱמֶת', 'עֲנָנִים מְכַסִּים אוֹתוֹ', 'הוּא מִתְרַחֵק מֵאִתָּנוּ'], 'הַשֶּׁמֶשׁ מְאִירָה תָּמִיד חֲצִי מֵהַיָּרֵחַ. בִּזְמַן הַהַקָּפָה רוֹאִים מֵהָאָרֶץ חֵלֶק אַחֵר מֵהַחֲצִי הַזֶּה.'],
    ['כַּמָּה יָמִים יֵשׁ בְּשָׁנָה מְעֻבֶּרֶת בַּלּוּחַ הַכְּלָלִי?', 366, [365, 364, 360], 'פַּעַם בְּאַרְבַּע שָׁנִים מוֹסִיפִים יוֹם לְחֹדֶשׁ פֶבְּרוּאָר, בִּגְלַל רֶבַע הַיּוֹם שֶׁמִּצְטַבֵּר בְּכָל שָׁנָה.'],
    ['לְפִי הַטַּבְלָה, אֵיזֶה לוּחַ מִתְחַשֵּׁב גַּם בַּיָּרֵחַ וְגַם בַּשֶּׁמֶשׁ?', 'הַלּוּחַ הָעִבְרִי', ['הַלּוּחַ הַכְּלָלִי', 'הַלּוּחַ הַמֻּסְלְמִי'], 'בַּשּׁוּרָה שֶׁל הַלּוּחַ הָעִבְרִי כָּתוּב: הַיָּרֵחַ וְהַשֶּׁמֶשׁ.', 1],
    ['לְפִי הַטַּבְלָה, אֵיזֶה לוּחַ נִקְבָּע רַק לְפִי הַיָּרֵחַ?', 'הַלּוּחַ הַמֻּסְלְמִי', ['הַלּוּחַ הַכְּלָלִי', 'הַלּוּחַ הָעִבְרִי'], 'בַּשּׁוּרָה שֶׁל הַלּוּחַ הַמֻּסְלְמִי כָּתוּב רַק: הַיָּרֵחַ.', 1],
    ['לְפִי הַטַּבְלָה, בְּאֵיזֶה לוּחַ הַחֳדָשִׁים לֹא קְשׁוּרִים לַיָּרֵחַ?', 'הַלּוּחַ הַכְּלָלִי', ['הַלּוּחַ הָעִבְרִי', 'הַלּוּחַ הַמֻּסְלְמִי'], 'הַלּוּחַ הַכְּלָלִי נִקְבָּע לְפִי הַשֶּׁמֶשׁ בִּלְבַד.', 1]
  ];
  B.space3 = [
    ['לְמָה מְשַׁמֵּשׁ טֶלֶסְקוֹפּ?', 'לִצְפּוֹת בְּגוּפִים רְחוֹקִים', ['לִמְדֹּד טֶמְפֶּרָטוּרָה', 'לִרְאוֹת חַיְדַּקִּים', 'לְשַׁגֵּר לַוְיָנִים'], 'טֶלֶסְקוֹפּ אוֹסֵף אוֹר רַב, וְכָךְ רוֹאִים גּוּפִים רְחוֹקִים וַחֲלָשִׁים.'],
    ['לָמָּה מַצִּיבִים טֶלֶסְקוֹפּ בֶּחָלָל?', 'הָאֲוִיר לֹא מַפְרִיעַ לַתְּמוּנָה', ['שָׁם חַם יוֹתֵר', 'שָׁם יֵשׁ יוֹתֵר אֲוִיר', 'כִּי זֶה זוֹל יוֹתֵר'], 'הָאַטְמוֹסְפֵרָה מְטַשְׁטֶשֶׁת אֶת הָאוֹר. מֵעָלֶיהָ הַתְּמוּנָה חַדָּה יוֹתֵר.'],
    ['מָה זֶה לַוְיָן מְלָאכוּתִי?', 'מַכְשִׁיר שֶׁמַּקִּיף אֶת כַּדּוּר הָאָרֶץ', ['כּוֹכָב רָחוֹק', 'מָטוֹס מָהִיר', 'טֶלֶסְקוֹפּ עַל הַר'], 'בְּנֵי אָדָם בּוֹנִים לַוְיָנִים וּמְשַׁגְּרִים אוֹתָם לְמַסְלוּל סְבִיב כַּדּוּר הָאָרֶץ.'],
    ['הַיָּרֵחַ הוּא לַוְיָן טִבְעִי שֶׁל כַּדּוּר הָאָרֶץ.', true, 'לַוְיָן הוּא גּוּף שֶׁמַּקִּיף גּוּף אַחֵר. הַיָּרֵחַ טִבְעִי, וְהַלַּוְיָנִים שֶׁבָּנָה הָאָדָם מְלָאכוּתִיִּים.'],
    ['מָה מֵאֵלֶּה נַעֲשֶׂה בְּעֶזְרַת לַוְיָנִים?', 'תַּחֲזִית מֶזֶג אֲוִיר', ['אֲפִיַּת לֶחֶם', 'כְּרִיַּת פֶּחָם', 'הַדְפָּסַת סְפָרִים'], 'לַוְיָנִים מְצַלְּמִים עֲנָנִים מִלְמַעְלָה, וּמְשַׁמְּשִׁים גַּם לְתִקְשֹׁרֶת וּלְנִוּוּט.'],
    ['מָה זֹאת תַּחֲנַת הֶחָלָל הַבֵּין־לְאֻמִּית?', 'מַעְבָּדָה שֶׁמַּקִּיפָה אֶת כַּדּוּר הָאָרֶץ', ['בִּנְיָן עַל הַיָּרֵחַ', 'טֶלֶסְקוֹפּ עֲנָק עַל הַר', 'שְׂדֵה תְּעוּפָה'], 'בַּתַּחֲנָה גָּרִים אַסְטְרוֹנָאוּטִים מִמְּדִינוֹת שׁוֹנוֹת וְעוֹרְכִים נִסּוּיִים.'],
    ['מִי הָיָה הָאַסְטְרוֹנָאוּט הַיִּשְׂרְאֵלִי הָרִאשׁוֹן?', 'אִילָן רָמוֹן', ['נִיל אַרְמְסְטְרוֹנְג', 'יוּרִי גָּגָארִין', 'גָּלִילֵאוֹ גָּלִילֵי'], 'אִילָן רָמוֹן טָס לֶחָלָל בִּשְׁנַת 2003 בְּמַעְבֹּרֶת הֶחָלָל קוֹלוּמְבְּיָה.'],
    ['מָה הָיָה אֹפֶק 1?', 'הַלַּוְיָן הַיִּשְׂרְאֵלִי הָרִאשׁוֹן', ['טֶלֶסְקוֹפּ בַּנֶּגֶב', 'תַּחֲנַת חָלָל', 'חֲלָלִית לַמַּאְדִּים'], 'אֹפֶק 1 שֻׁגַּר בִּשְׁנַת 1988. כָּךְ הִצְטָרְפָה יִשְׂרָאֵל לַמְּדִינוֹת שֶׁמְּשַׁגְּרוֹת לַוְיָנִים.'],
    ['לְאָן שֻׁגְּרָה הַחֲלָלִית הַיִּשְׂרְאֵלִית בְּרֵאשִׁית?', 'אֶל הַיָּרֵחַ', ['אֶל מַאְדִּים', 'אֶל הַשֶּׁמֶשׁ', 'אֶל צֶדֶק'], 'בְּרֵאשִׁית שֻׁגְּרָה בִּשְׁנַת 2019 וְהִגִּיעָה אֶל הַיָּרֵחַ, אֲבָל הִתְרַסְּקָה בִּזְמַן הַנְּחִיתָה.'],
    ['בְּאֵיזוֹ שָׁנָה נָחֲתוּ בְּנֵי אָדָם עַל הַיָּרֵחַ בַּפַּעַם הָרִאשׁוֹנָה?', 1969, [1957, 1988, 2003], 'בִּשְׁנַת 1969 נִיל אַרְמְסְטְרוֹנְג הָיָה הָאָדָם הָרִאשׁוֹן שֶׁצָּעַד עַל הַיָּרֵחַ.'],
    ['מִי הָיָה הָאָדָם הָרִאשׁוֹן בֶּחָלָל?', 'יוּרִי גָּגָארִין', ['נִיל אַרְמְסְטְרוֹנְג', 'אִילָן רָמוֹן', 'גָּלִילֵאוֹ גָּלִילֵי'], 'יוּרִי גָּגָארִין הִקִּיף אֶת כַּדּוּר הָאָרֶץ בַּחֲלָלִית בִּשְׁנַת 1961.'],
    ['בִּשְׁבִיל מָה צָרִיךְ טִיל שִׁגּוּר?', 'כְּדֵי לְהִתְגַּבֵּר עַל כֹּחַ הַמְּשִׁיכָה', ['כְּדֵי לְצַלֵּם כּוֹכָבִים', 'כְּדֵי לְהָאִיר אֶת הַדֶּרֶךְ', 'כְּדֵי לְקָרֵר אֶת הַחֲלָלִית'], 'כַּדּוּר הָאָרֶץ מוֹשֵׁךְ אֵלָיו כָּל גּוּף. צָרִיךְ דְּחִיפָה חֲזָקָה מְאוֹד כְּדֵי לְהַגִּיעַ לֶחָלָל.'],
    ['מַעְבֹּרֶת חָלָל יְכוֹלָה לַחֲזֹר לְכַדּוּר הָאָרֶץ וְלָטוּס שׁוּב.', true, 'מַעְבֹּרֶת חָלָל נוֹחֶתֶת כְּמוֹ מָטוֹס, וְאֶפְשָׁר לְהִשְׁתַּמֵּשׁ בָּהּ לְטִיסוֹת רַבּוֹת.'],
    ['בֶּחָלָל יֵשׁ אֲוִיר לִנְשִׁימָה.', false, 'בֶּחָלָל אֵין אֲוִיר. לָכֵן אַסְטְרוֹנָאוּטִים לוֹבְשִׁים חֲלִיפַת חָלָל עִם אַסְפָּקַת חַמְצָן.'],
    ['מָה מְצַלֵּם לַוְיָן שֶׁל מֶזֶג אֲוִיר?', 'אֶת הָעֲנָנִים מִלְמַעְלָה', ['אֶת קַרְקָעִית הַיָּם', 'אֶת פְּנִים הָאֲדָמָה', 'אֶת הַכּוֹכָבִים הָרְחוֹקִים'], 'מֵהַתְּמוּנוֹת רוֹאִים לְאָן נָעִים הָעֲנָנִים, וְכָךְ מְכִינִים תַּחֲזִית.'],
    ['טֶלֶסְקוֹפּ הֶחָלָל הַאבֶּל מַקִּיף אֶת כַּדּוּר הָאָרֶץ.', true, 'הַאבֶּל שֻׁגַּר בִּשְׁנַת 1990, וּמְצַלֵּם אֶת הֶחָלָל מִמַּסְלוּל שֶׁמֵּעַל הָאַטְמוֹסְפֵרָה.'],
    ['מִי הָיָה מֵהָרִאשׁוֹנִים שֶׁצָּפוּ בַּשָּׁמַיִם בְּטֶלֶסְקוֹפּ?', 'גָּלִילֵאוֹ גָּלִילֵי', ['יוּרִי גָּגָארִין', 'אִילָן רָמוֹן', 'נִיל אַרְמְסְטְרוֹנְג'], 'לִפְנֵי כְּ־400 שָׁנָה גָּלִילֵאוֹ כִּוֵּן טֶלֶסְקוֹפּ אֶל הַשָּׁמַיִם, וְגִלָּה יְרֵחִים שֶׁמַּקִּיפִים אֶת צֶדֶק.'],
    ['מָה הַסֵּדֶר, מֵהָאֵרוּעַ הַמֻּקְדָּם אֶל הַמְּאֻחָר?', ['הַלַּוְיָן הָרִאשׁוֹן', 'הָאָדָם הָרִאשׁוֹן בֶּחָלָל', 'הָאָדָם הָרִאשׁוֹן עַל הַיָּרֵחַ'], 'הַלַּוְיָן הָרִאשׁוֹן שֻׁגַּר בְּ־1957, הָאָדָם הָרִאשׁוֹן טָס לֶחָלָל בְּ־1961, וְהַנְּחִיתָה עַל הַיָּרֵחַ הָיְתָה בְּ־1969.'],
    ['מָה מֵאֵלֶּה הוּא דֵּעָה וְלֹא עֻבְדָּה?', 'חֵקֶר הֶחָלָל הוּא הַדָּבָר הֲכִי מְעַנְיֵן', ['הַיָּרֵחַ מַקִּיף אֶת כַּדּוּר הָאָרֶץ', 'אֹפֶק 1 שֻׁגַּר בִּשְׁנַת 1988', 'בֶּחָלָל אֵין אֲוִיר'], 'דֵּעָה הִיא מָה שֶׁמִּישֶׁהוּ חוֹשֵׁב אוֹ מַרְגִּישׁ. עֻבְדָּה אֶפְשָׁר לִבְדֹּק.'],
    ['מָה זֹאת חֲלָלִית לֹא מְאֻיֶּשֶׁת?', 'חֲלָלִית בְּלִי בְּנֵי אָדָם', ['חֲלָלִית בְּלִי מָנוֹעַ', 'חֲלָלִית שֶׁלֹּא שֻׁגְּרָה', 'חֲלָלִית שֶׁל צַעֲצוּעַ'], 'חֲלָלִיּוֹת לֹא מְאֻיָּשׁוֹת נִשְׁלָחוֹת לִמְקוֹמוֹת רְחוֹקִים וּמְסֻכָּנִים, וּמְשַׁדְּרוֹת מֵידָע.']
  ];
  B.tech1 = [
    ['מָה הַשָּׁלָב הָרִאשׁוֹן בְּתַהֲלִיךְ הַתֶּכֶן?', 'מְזַהִים צֹרֶךְ אוֹ בְּעָיָה', ['בּוֹנִים אַבְטִיפּוּס', 'מְשַׁוְּקִים אֶת הַמּוּצָר', 'צוֹבְעִים אֶת הַמּוּצָר'], 'כָּל מוּצָר מַתְחִיל בְּצֹרֶךְ אוֹ בִּבְעָיָה שֶׁל בְּנֵי אָדָם.'],
    ['מָה זֶה אַבְטִיפּוּס?', 'דֶּגֶם רִאשׁוֹן שֶׁבּוֹנִים כְּדֵי לִבְדֹּק', ['הַמּוּצָר הַסּוֹפִי בַּחֲנוּת', 'פִּרְסֹמֶת לַמּוּצָר', 'רְשִׁימָה שֶׁל חֳמָרִים'], 'בּוֹנִים אַבְטִיפּוּס, בּוֹדְקִים אוֹתוֹ, וּמְשַׁפְּרִים לִפְנֵי שֶׁמְּיַצְּרִים הַרְבֵּה.'],
    ['מָה זֹאת דְּרִישָׁה הֶכְרֵחִית?', 'דְּרִישָׁה שֶׁהַמּוּצָר חַיָּב לַעֲמֹד בָּהּ', ['דְּרִישָׁה שֶׁנֶּחְמָד שֶׁתִּהְיֶה', 'הַמְּחִיר שֶׁל הַמּוּצָר', 'הַצֶּבַע שֶׁל הַמּוּצָר'], 'בְּלִי הַדְּרִישָׁה הַהֶכְרֵחִית הַמּוּצָר לֹא עוֹנֶה עַל הַצֹּרֶךְ.'],
    ['מָה זֶה אִילוּץ בְּתַהֲלִיךְ הַתֶּכֶן?', 'מִגְבָּלָה, כְּמוֹ תַּקְצִיב אוֹ זְמַן', ['רַעְיוֹן לְפִתְרוֹן', 'שֵׁם שֶׁל מוּצָר', 'סוּג שֶׁל אַבְטִיפּוּס'], 'אִילוּצִים הֵם מִגְבָּלוֹת שֶׁצָּרִיךְ לְהִתְחַשֵּׁב בָּהֶן: כֶּסֶף, זְמַן, חֳמָרִים וּבְטִיחוּת.'],
    ['לָמָּה מַעֲלִים כַּמָּה רַעְיוֹנוֹת לְפִתְרוֹן, וְלֹא רַק אֶחָד?', 'כְּדֵי לִבְחֹר אֶת הַמַּתְאִים בְּיוֹתֵר', ['כְּדֵי לְבַזְבֵּז זְמַן', 'כִּי חַיָּבִים לִבְנוֹת אֶת כֻּלָּם', 'כְּדֵי שֶׁהַמּוּצָר יִהְיֶה יָקָר'], 'מַשְׁוִים בֵּין הָרַעְיוֹנוֹת, וּבוֹחֲרִים אֶת מִי שֶׁעוֹנֶה הֲכִי טוֹב עַל הַדְּרִישׁוֹת.'],
    ['לָמָּה בּוֹדְקִים אֶת הָאַבְטִיפּוּס?', 'כְּדֵי לְגַלּוֹת מָה צָרִיךְ לְשַׁפֵּר', ['כְּדֵי לִמְכֹּר אוֹתוֹ', 'כְּדֵי לִצְבֹּעַ אוֹתוֹ', 'כְּדֵי לִזְרֹק אוֹתוֹ'], 'בַּבְּדִיקָה מְגַלִּים אִם הָאַבְטִיפּוּס עוֹמֵד בַּדְּרִישׁוֹת, וּמָה כְּדַאי לְתַקֵּן.'],
    ['אַחֲרֵי שֶׁבָּדְקוּ אֶת הָאַבְטִיפּוּס, אִי אֶפְשָׁר לְשַׁנּוֹת בּוֹ דָּבָר.', false, 'לְהֵפֶךְ: בּוֹדְקִים כְּדֵי לְשַׁפֵּר. לִפְעָמִים חוֹזְרִים לִשְׁלַבִּים קוֹדְמִים.'],
    ['לְאוֹתָהּ בְּעָיָה יְכוֹלִים לִהְיוֹת כַּמָּה פִּתְרוֹנוֹת טוֹבִים.', true, 'מְתַכְנְנִים שׁוֹנִים מַצִּיעִים פִּתְרוֹנוֹת שׁוֹנִים. בּוֹחֲרִים לְפִי הַדְּרִישׁוֹת וְהָאִילוּצִים.'],
    ['"הַמּוּצָר צָרִיךְ לַעֲלוֹת פָּחוֹת מֵ־20 שְׁקָלִים". מָה זֶה?', 'אִילוּץ שֶׁל תַּקְצִיב', ['רַעְיוֹן לְפִתְרוֹן', 'אַבְטִיפּוּס', 'שִׁוּוּק'], 'מְחִיר מֻגְבָּל הוּא אִילוּץ: הוּא מַגְבִּיל אֶת הַחֳמָרִים וְאֶת הַפִּתְרוֹנוֹת.'],
    ['"יֵשׁ לָנוּ רַק שָׁבוּעַ לִבְנוֹת אֶת הַמּוּצָר". מָה זֶה?', 'אִילוּץ שֶׁל זְמַן', ['דְּרִישָׁה רְצוּיָה', 'צֹרֶךְ', 'אַבְטִיפּוּס'], 'גַּם הַזְּמַן הוּא מִגְבָּלָה שֶׁצָּרִיךְ לְהִתְחַשֵּׁב בָּהּ.'],
    ['אֵיךְ בּוֹחֲרִים בֵּין כַּמָּה רַעְיוֹנוֹת?', 'בּוֹדְקִים מִי עוֹנֶה עַל הַדְּרִישׁוֹת', ['בּוֹחֲרִים אֶת הֲכִי צִבְעוֹנִי', 'בּוֹחֲרִים בְּלִי לִבְדֹּק', 'בּוֹחֲרִים תָּמִיד אֶת הָרִאשׁוֹן'], 'מַשְׁוִים כָּל רַעְיוֹן לַדְּרִישׁוֹת וְלָאִילוּצִים, וּמְנַמְּקִים אֶת הַבְּחִירָה.'],
    ['מָה עוֹשִׂים בִּשְׁלַב הַשִּׁוּוּק?', 'מַצִּיגִים אֶת הַמּוּצָר לַקּוֹנִים', ['מְזַהִים אֶת הַצֹּרֶךְ', 'בּוֹנִים אַבְטִיפּוּס', 'מַעֲלִים רַעְיוֹנוֹת'], 'בַּשִּׁוּוּק מְסַפְּרִים לָאֲנָשִׁים עַל הַמּוּצָר, כְּדֵי שֶׁיֵּדְעוּ עָלָיו וְיִרְצוּ בּוֹ.'],
    ['מָה מְכִינִים בְּדֶרֶךְ כְּלָל לִפְנֵי שֶׁבּוֹנִים אַבְטִיפּוּס?', 'שִׂרְטוּט שֶׁל הָרַעְיוֹן', ['פִּרְסֹמֶת בַּטֶּלֶוִיזְיָה', 'אֲרִיזָה לַמּוּצָר', 'חֲנוּת לַמּוּצָר'], 'שִׂרְטוּט מַרְאֶה אֶת הַצּוּרָה, אֶת הַמִּדּוֹת וְאֶת הַחֳמָרִים שֶׁל הַפִּתְרוֹן.'],
    ['הַצֹּרֶךְ: לְהָגֵן עַל הָרֹאשׁ בִּזְמַן רְכִיבָה. אֵיזֶה מוּצָר עוֹנֶה עָלָיו?', 'קַסְדָּה', ['פַּעֲמוֹן', 'מִשְׁקְפֵי שֶׁמֶשׁ', 'כְּפָפוֹת'], 'מוּצָר טוֹב עוֹנֶה עַל הַצֹּרֶךְ שֶׁלִּשְׁמוֹ תֻּכְנַן.'],
    ['מָה מֵאֵלֶּה הוּא צֹרֶךְ, וְלֹא מוּצָר?', 'לִשְׁמֹר עַל מַשְׁקֶה קַר בְּטִיּוּל', ['תֶּרְמוֹס', 'צֵידָנִית', 'מְקָרֵר'], 'הַצֹּרֶךְ הוּא מָה שֶׁרוֹצִים לְהַשִּׂיג. הַמּוּצָרִים הֵם פִּתְרוֹנוֹת שׁוֹנִים לְאוֹתוֹ צֹרֶךְ.'],
    ['טֶכְנוֹלוֹגְיָה הִיא רַק מַחְשְׁבִים וְטֵלֵפוֹנִים.', false, 'גַּם עִפָּרוֹן, כִּסֵּא וְגַלְגַּל הֵם מוּצָרִים טֶכְנוֹלוֹגִיִּים: הָאָדָם תִּכְנֵן אוֹתָם כְּדֵי לַעֲנוֹת עַל צֹרֶךְ.'],
    ['לָמָּה נוֹתְנִים לַאֲנָשִׁים לְנַסּוֹת אֶת הָאַבְטִיפּוּס?', 'כְּדֵי לְקַבֵּל מָשׁוֹב וּלְשַׁפֵּר', ['כְּדֵי שֶׁיִּשְׁבְּרוּ אוֹתוֹ', 'כְּדֵי לְהַסְתִּיר אֶת הָרַעְיוֹן', 'כִּי אֵין בְּרֵרָה'], 'הַמִּשְׁתַּמְּשִׁים מְגַלִּים בְּעָיוֹת שֶׁהַמְּתַכְנְנִים לֹא חָשְׁבוּ עֲלֵיהֶן.'],
    ['בָּדְקוּ אַבְטִיפּוּס שֶׁל מִטְרִיָּה פַּעַם אַחַת, וְהִיא לֹא נִרְטְבָה. מָה כְּדַאי לַעֲשׂוֹת?', 'לִבְדֹּק שׁוּב כַּמָּה פְּעָמִים', ['לְיַצֵּר מִיָּד אֶלֶף מִטְרִיּוֹת', 'לְהַפְסִיק לִבְדֹּק', 'לְהַחְלִיף אֶת הַצֶּבַע'], 'בְּדִיקָה אַחַת לֹא מַסְפִּיקָה. חוֹזְרִים עַל הַבְּדִיקָה כְּדֵי שֶׁהַתּוֹצָאָה תִּהְיֶה אֲמִינָה.']
  ];
  B.tech2 = [
    ['מָה הַיִּתְרוֹן שֶׁל יִצּוּר תַּעֲשִׂיָּתִי?', 'כַּמּוּיוֹת גְּדוֹלוֹת בִּזְמַן קָצָר', ['כָּל מוּצָר שׁוֹנֶה וּמְיֻחָד', 'קֶצֶב אִטִּי', 'כַּמּוּיוֹת קְטַנּוֹת'], 'בְּמִפְעָל מְיַצְּרִים מַהֵר הַרְבֵּה מוּצָרִים אֲחִידִים, וְלָכֵן הֵם גַּם זוֹלִים יוֹתֵר.'],
    ['מָה הַיִּתְרוֹן שֶׁל יִצּוּר יְדָנִי?', 'מוּצָר מְיֻחָד, לְפִי הַזְמָנָה אִישִׁית', ['כַּמּוּיוֹת עֲנָקִיּוֹת', 'מְהִירוּת גְּבוֹהָה', 'מוּצָרִים זֵהִים לְגַמְרֵי'], 'בַּעַל מְלָאכָה יָכוֹל לְהַתְאִים אֶת הַמּוּצָר לַקּוֹנֶה, אֲבָל הָעֲבוֹדָה אִטִּית.'],
    ['מָה עוֹשֶׂה סֶרֶט נָע בְּמִפְעָל?', 'מַעֲבִיר אֶת הַמּוּצָר מִתַּחֲנָה לְתַחֲנָה', ['צוֹבֵעַ אֶת הַמּוּצָר', 'מוֹכֵר אֶת הַמּוּצָר', 'מְתַכְנֵן אֶת הַמּוּצָר'], 'הַמּוּצָר נָע עַל הַסֶּרֶט, וּבְכָל תַּחֲנָה מוֹסִיפִים לוֹ חֵלֶק אוֹ פְּעֻלָּה.'],
    ['מָה פֵּרוּשׁ "הִתְמַחוּת" בְּקַו יִצּוּר?', 'כָּל עוֹבֵד עוֹשֶׂה פְּעֻלָּה אַחַת', ['כָּל עוֹבֵד עוֹשֶׂה אֶת כָּל הַמּוּצָר', 'אֵין עוֹבְדִים בַּמִּפְעָל', 'כָּל מוּצָר שׁוֹנֶה'], 'עוֹבֵד שֶׁחוֹזֵר עַל אוֹתָהּ פְּעֻלָּה עוֹשֶׂה אוֹתָהּ מַהֵר וְהֵיטֵב.'],
    ['מָה פֵּרוּשׁ "אֲחִידוּת" בְּיִצּוּר תַּעֲשִׂיָּתִי?', 'כָּל הַמּוּצָרִים זֵהִים זֶה לָזֶה', ['כָּל מוּצָר בְּצֶבַע אַחֵר', 'כָּל מוּצָר בְּגֹדֶל אַחֵר', 'מְיַצְּרִים מוּצָר אֶחָד בִּלְבַד'], 'הַמְּכוֹנוֹת חוֹזְרוֹת עַל אוֹתָהּ פְּעֻלָּה בְּדִיּוּק, וְלָכֵן הַמּוּצָרִים זֵהִים.'],
    ['מִי מֵכִין כַּדִּים מֵחֹמֶר בְּעֲבוֹדַת יָד?', 'קַדָּר', ['נַגָּר', 'סַנְדְּלָר', 'חַיָּט'], 'קַדָּר מְעַצֵּב כֵּלִים מֵחֹמֶר. נַגָּר עוֹבֵד בְּעֵץ, סַנְדְּלָר בְּנַעֲלַיִם וְחַיָּט בִּבְגָדִים.'],
    ['בְּיִצּוּר יְדָנִי כָּל הַמּוּצָרִים זֵהִים לְגַמְרֵי.', false, 'בַּעֲבוֹדַת יָד כָּל מוּצָר יוֹצֵא קְצָת שׁוֹנֶה. זֶה חֵלֶק מֵהַיִּחוּד שֶׁלּוֹ.'],
    ['מוּצָר מִמִּפְעָל זוֹל בְּדֶרֶךְ כְּלָל מִמּוּצָר דּוֹמֶה בַּעֲבוֹדַת יָד.', true, 'בְּמִפְעָל מְיַצְּרִים מַהֵר וְהַרְבֵּה, וְלָכֵן הָעֲלוּת שֶׁל כָּל מוּצָר קְטַנָּה יוֹתֵר.'],
    ['אֵיךְ הִשְׁפִּיעָה הַמְצָאַת נוּרַת הַחַשְׁמַל עַל הַחַיִּים?', 'אֶפְשָׁר לִפְעֹל גַּם בַּחֹשֶׁךְ', ['הַלֵּילוֹת הִתְקַצְּרוּ', 'הַשֶּׁמֶשׁ זוֹרַחַת מֻקְדָּם', 'אֲנָשִׁים הִפְסִיקוּ לִישֹׁן'], 'תְּאוּרָה חַשְׁמַלִּית אִפְשְׁרָה לִלְמֹד, לַעֲבֹד וּלְהִפָּגֵשׁ גַּם אַחֲרֵי הַשְּׁקִיעָה.'],
    ['מָה הַסֵּדֶר שֶׁל הִתְפַּתְּחוּת הַתְּאוּרָה, מֵהַקָּדוּם אֶל הֶחָדִישׁ?', ['מְדוּרָה', 'נֵר שֶׁמֶן', 'נוּרַת לַהַט', 'נוּרַת לֵד'], 'כָּל פִּתּוּחַ נָתַן יוֹתֵר אוֹר, בְּיֶתֶר בְּטִיחוּת וּבְפָחוֹת אֶנֶרְגְּיָה.'],
    ['מָה הַסֵּדֶר שֶׁל הִתְפַּתְּחוּת הַכְּתִיבָה, מֵהַקָּדוּם אֶל הֶחָדִישׁ?', ['חֶרֶט עַל לוּחַ חֹמֶר', 'נוֹצָה וּדְיוֹ', 'עֵט כַּדּוּרִי', 'מָסַךְ מַגָּע'], 'כְּלֵי הַכְּתִיבָה הִשְׁתַּנּוּ כְּדֵי שֶׁיִּהְיֶה קַל וּמָהִיר יוֹתֵר לִכְתֹּב.'],
    ['מָה הַסֵּדֶר שֶׁל הִתְפַּתְּחוּת הַטֵּלֵפוֹן, מֵהַיָּשָׁן אֶל הֶחָדָשׁ?', ['טֵלֵפוֹן עִם חוּגָה', 'טֵלֵפוֹן נַיָּד עִם מַקָּשִׁים', 'טֵלֵפוֹן חָכָם'], 'הַטֵּלֵפוֹן הִשְׁתַּחְרֵר מֵהַחוּט, וְאַחַר כָּךְ נוֹסְפוּ לוֹ מָסָךְ, מַצְלֵמָה וְאִינְטֶרְנֶט.'],
    ['מָה הַסֵּדֶר שֶׁל הִתְפַּתְּחוּת הַשָּׁעוֹן, מֵהַקָּדוּם אֶל הֶחָדִישׁ?', ['שְׁעוֹן שֶׁמֶשׁ', 'שְׁעוֹן מְטֻטֶּלֶת', 'שָׁעוֹן דִּיגִיטָלִי', 'שָׁעוֹן חָכָם'], 'הַשְּׁעוֹנִים נַעֲשׂוּ מְדֻיָּקִים יוֹתֵר, וּכְבָר לֹא תְּלוּיִים בְּאוֹר הַשֶּׁמֶשׁ.'],
    ['מָה הַסֵּדֶר שֶׁל הִתְפַּתְּחוּת הַתַּחְבּוּרָה, מֵהַקָּדוּם אֶל הֶחָדִישׁ?', ['הֲלִיכָה בָּרֶגֶל', 'עֲגָלָה עִם סוּס', 'רַכֶּבֶת קִיטוֹר', 'מְכוֹנִית חַשְׁמַלִּית'], 'כְּלֵי הַתַּחְבּוּרָה נַעֲשׂוּ מְהִירִים יוֹתֵר וּמַגִּיעִים רָחוֹק יוֹתֵר.'],
    ['מָה הַסֵּדֶר שֶׁל הִתְפַּתְּחוּת הַבִּשּׁוּל, מֵהַקָּדוּם אֶל הֶחָדִישׁ?', ['מְדוּרָה', 'תַּנּוּר אֶבֶן עִם עֵצִים', 'תַּנּוּר חַשְׁמַלִּי', 'מִיקְרוֹגַל'], 'כָּל פִּתּוּחַ הָפַךְ אֶת הַבִּשּׁוּל לְנוֹחַ, מָהִיר וּבָטוּחַ יוֹתֵר.'],
    ['מָה הִשְׁתַּנָּה בַּמַּצְלֵמוֹת עִם הַשָּׁנִים?', 'מִסֶּרֶט צִלּוּם לְצִלּוּם דִּיגִיטָלִי', ['מִצֶּבַע לְשָׁחֹר־לָבָן', 'מִקְּטַנּוֹת לַעֲנָקִיּוֹת', 'מִמְּהִירוֹת לְאִטִּיּוֹת'], 'פַּעַם צִלְּמוּ עַל סֶרֶט וְחִכּוּ לַפִּתּוּחַ. הַיּוֹם רוֹאִים אֶת הַתְּמוּנָה מִיָּד.'],
    ['לְכָל פִּתּוּחַ טֶכְנוֹלוֹגִי יֵשׁ רַק יִתְרוֹנוֹת.', false, 'לְמָשָׁל: מְכוֹנִית חוֹסֶכֶת זְמַן, אֲבָל גַּם מְזַהֶמֶת אֲוִיר. שׁוֹקְלִים תּוֹעֶלֶת מוּל מְחִיר.'],
    ['לָמָּה מוּצָרִים מִשְׁתַּנִּים וּמִשְׁתַּפְּרִים עִם הַשָּׁנִים?', 'הַצְּרָכִים מִשְׁתַּנִּים וְהַיֶּדַע גָּדֵל', ['כִּי הַמּוּצָרִים מִתְעַיְּפִים', 'כִּי אֵין חֳמָרִים', 'כִּי כָּךְ קוֹבֵעַ הַחֹק'], 'יֶדַע מַדָּעִי חָדָשׁ וּצְרָכִים חֲדָשִׁים מוֹבִילִים לְמוּצָרִים טוֹבִים יוֹתֵר.'],
    ['מָה חִסָּרוֹן אֶפְשָׁרִי שֶׁל הַטֵּלֵפוֹן הֶחָכָם?', 'יוֹשְׁבִים הַרְבֵּה מוּל מָסָךְ', ['אֶפְשָׁר לְדַבֵּר מִכָּל מָקוֹם', 'אֶפְשָׁר לְצַלֵּם', 'אֶפְשָׁר לְנַוֵּט'], 'לַטֵּלֵפוֹן הֶחָכָם יִתְרוֹנוֹת רַבִּים, אֲבָל שִׁמּוּשׁ מֻגְזָם בָּא עַל חֶשְׁבּוֹן תְּנוּעָה וּמִפְגָּשִׁים.']
  ];
  B.breath1 = [
    ['בִּשְׁבִיל מָה הַגּוּף צָרִיךְ חַמְצָן?', 'כְּדֵי לְהָפִיק אֶנֶרְגְּיָה מֵהַמָּזוֹן', ['כְּדֵי לְקָרֵר אֶת הָרֵאוֹת', 'כְּדֵי לְנַפֵּחַ אֶת הַגּוּף', 'כְּדֵי לְעַכֵּל מַיִם'], 'תָּאֵי הַגּוּף מְשַׁתַּמְּשִׁים בְּחַמְצָן כְּדֵי לְהָפִיק אֶנֶרְגְּיָה מֵרְכִיבֵי הַמָּזוֹן.'],
    ['מָה הַסֵּדֶר שֶׁל דֶּרֶךְ הָאֲוִיר בִּשְׁאִיפָה?', ['אַף', 'קְנֵה הַנְּשִׁימָה', 'סִמְפּוֹנוֹת', 'נַאדִּיּוֹת הָרֵאָה'], 'הָאֲוִיר נִכְנָס בָּאַף אוֹ בַּפֶּה, עוֹבֵר בַּקָּנֶה וּבַסִּמְפּוֹנוֹת, וּמַגִּיעַ לַנַּאדִּיּוֹת.'],
    ['מָה הֵן נַאדִּיּוֹת הָרֵאָה?', 'שַׂקִּיקִים זְעִירִים בִּקְצֵה הַסִּמְפּוֹנוֹת', ['שְׁרִירִים שֶׁל הֶחָזֶה', 'עֲצָמוֹת קְטַנּוֹת', 'צִנּוֹרוֹת שֶׁל מָזוֹן'], 'בַּנַּאדִּיּוֹת הַחַמְצָן עוֹבֵר מֵהָאֲוִיר אֶל הַדָּם, וּפַחְמָן דּוּ־חַמְצָנִי עוֹבֵר מֵהַדָּם אֶל הָאֲוִיר.'],
    ['לָמָּה עָדִיף לִנְשֹׁם דֶּרֶךְ הָאַף?', 'הָאַף מְסַנֵּן וּמְחַמֵּם אֶת הָאֲוִיר', ['בָּאַף יֵשׁ יוֹתֵר חַמְצָן', 'הָאַף קָרוֹב יוֹתֵר לָרֵאוֹת', 'הַפֶּה לֹא מְחֻבָּר לַקָּנֶה'], 'הַשְּׂעָרוֹת וְהָרִיר שֶׁבָּאַף לוֹכְדִים אָבָק, וְהָאֲוִיר מִתְחַמֵּם וּמִתְלַחְלֵחַ.'],
    ['אֵיזֶה גַּז הַגּוּף קוֹלֵט מֵהָאֲוִיר בִּנְשִׁימָה?', 'חַמְצָן', ['פַּחְמָן דּוּ־חַמְצָנִי', 'חַנְקָן', 'אֵדֵי מַיִם'], 'בָּרֵאוֹת הַחַמְצָן עוֹבֵר אֶל הַדָּם.'],
    ['אֵיזֶה גַּז הַגּוּף פּוֹלֵט בִּנְשִׁיפָה?', 'פַּחְמָן דּוּ־חַמְצָנִי', ['חַמְצָן בִּלְבַד', 'חַנְקָן בִּלְבַד', 'אֵין גַּזִּים בַּנְּשִׁיפָה'], 'פַּחְמָן דּוּ־חַמְצָנִי נוֹצָר בַּגּוּף, עוֹבֵר בַּדָּם אֶל הָרֵאוֹת וְיוֹצֵא בַּנְּשִׁיפָה.'],
    ['בָּאֲוִיר שֶׁנּוֹשְׁפִים אֵין חַמְצָן בִּכְלָל.', false, 'הַגּוּף קוֹלֵט רַק חֵלֶק מֵהַחַמְצָן. גַּם בָּאֲוִיר שֶׁנּוֹשְׁפִים נִשְׁאָר חַמְצָן.'],
    ['נוֹשְׁמִים גַּם בִּזְמַן שֶׁיְּשֵׁנִים.', true, 'הַנְּשִׁימָה נִמְשֶׁכֶת כָּל הַזְּמַן, גַּם בְּלִי שֶׁחוֹשְׁבִים עָלֶיהָ.'],
    ['כַּמָּה רֵאוֹת יֵשׁ לָאָדָם?', 2, [1, 3, 4], 'יֵשׁ שְׁתֵּי רֵאוֹת, יְמָנִית וּשְׂמָאלִית, וּלְכָל אַחַת סִמְפּוֹן מִשֶּׁלָּהּ.'],
    ['מָה מֵגֵן עַל הָרֵאוֹת?', 'הַצְּלָעוֹת', ['הַגֻּלְגֹּלֶת', 'עַצְמוֹת הָרֶגֶל', 'הַקֵּבָה'], 'הַצְּלָעוֹת יוֹצְרוֹת אֶת בֵּית הֶחָזֶה, שֶׁמֵּגֵן עַל הָרֵאוֹת וְעַל הַלֵּב.'],
    ['מָה הִיא הַסַּרְעֶפֶת?', 'שְׁרִיר שֶׁמִּתַּחַת לָרֵאוֹת', ['עֶצֶם בֶּחָזֶה', 'צִנּוֹר שֶׁל אֲוִיר', 'חֵלֶק שֶׁל הַלֵּב'], 'כְּשֶׁהַסַּרְעֶפֶת מִתְכַּוֶּצֶת וְיוֹרֶדֶת, אֲוִיר נִכְנָס לָרֵאוֹת.'],
    ['מִי מוֹבִיל אֶת הַחַמְצָן מֵהָרֵאוֹת אֶל כָּל חֶלְקֵי הַגּוּף?', 'הַדָּם', ['הָעֲצָמוֹת', 'קְנֵה הַנְּשִׁימָה', 'הָעוֹר'], 'הַלֵּב מַזְרִים אֶת הַדָּם, וְהַדָּם נוֹשֵׂא חַמְצָן לְכָל תָּאֵי הַגּוּף.'],
    ['הָרֵאוֹת הֵן שְׁרִירִים שֶׁמִּתְכַּוְּצִים בְּעַצְמָם.', false, 'הָרֵאוֹת אֵינָן שְׁרִירִים. הַסַּרְעֶפֶת וּשְׁרִירֵי הַצְּלָעוֹת הֵם שֶׁמַּגְדִּילִים וּמַקְטִינִים אֶת בֵּית הֶחָזֶה.'],
    ['מָה שׁוֹמֵר עַל קְנֵה הַנְּשִׁימָה פָּתוּחַ כָּל הַזְּמַן?', 'טַבָּעוֹת שֶׁל סְחוּס', ['עֲצָמוֹת קָשׁוֹת', 'הָאֲוִיר עַצְמוֹ', 'הַלָּשׁוֹן'], 'טַבְּעוֹת הַסְּחוּס מְחַזְּקוֹת אֶת הַקָּנֶה, וְהוּא לֹא נִסְגָּר.'],
    ['בְּמוֹדֶל שֶׁל בַּקְבּוּק וּבָלוֹן, אֶת מָה מְיַצֵּג הַבָּלוֹן שֶׁבְּתוֹךְ הַבַּקְבּוּק?', 'רֵאָה', ['סַרְעֶפֶת', 'קְנֵה הַנְּשִׁימָה', 'צְלָעוֹת'], 'הַבָּלוֹן מִתְמַלֵּא אֲוִיר וּמִתְרוֹקֵן, כְּמוֹ רֵאָה.'],
    ['בְּמוֹדֶל שֶׁל בַּקְבּוּק וּבָלוֹן, אֶת מָה מְיַצֵּג הַקְּרוּם שֶׁמּוֹשְׁכִים לְמַטָּה?', 'סַרְעֶפֶת', ['רֵאָה', 'אַף', 'לֵב'], 'כְּשֶׁמּוֹשְׁכִים אֶת הַקְּרוּם לְמַטָּה, הַבָּלוֹן מִתְמַלֵּא אֲוִיר. כָּךְ פּוֹעֶלֶת הַסַּרְעֶפֶת.'],
    ['מָה נִמְצָא בֵּין הָאַף לְבֵין הָרֵאוֹת בְּדֶרֶךְ הָאֲוִיר?', 'קְנֵה הַנְּשִׁימָה וְהַסִּמְפּוֹנוֹת', ['הַוֵּשֶׁט וְהַקֵּבָה', 'הַלֵּב', 'הַסַּרְעֶפֶת'], 'הָאֲוִיר עוֹבֵר מֵהָאַף אֶל הַקָּנֶה, מִשָּׁם לַסִּמְפּוֹנוֹת וּלְתוֹךְ הָרֵאוֹת.'],
    ['מָה קוֹרֶה לַסִּמְפּוֹנוֹת בְּתוֹךְ הָרֵאוֹת?', 'הֵם מִתְפַּצְּלִים שׁוּב וָשׁוּב', ['הֵם מִתְחַבְּרִים לַקֵּבָה', 'הֵם נֶעֱלָמִים', 'הֵם הוֹפְכִים לַעֲצָמוֹת'], 'הַסִּמְפּוֹנוֹת מִתְפַּצְּלִים כְּמוֹ עֲנָפִים שֶׁל עֵץ, עַד לַנַּאדִּיּוֹת הַזְּעִירוֹת.']
  ];
  B.breath2 = [
    ['מָה זֶה קֶצֶב נְשִׁימָה?', 'מִסְפַּר הַנְּשִׁימוֹת בְּדַקָּה', ['כַּמּוּת הָאֲוִיר בָּרֵאוֹת', 'מִסְפַּר פְּעִימוֹת הַלֵּב', 'הַזְּמַן שֶׁעוֹצְרִים נְשִׁימָה'], 'סוֹפְרִים כַּמָּה פְּעָמִים נוֹשְׁמִים בְּדַקָּה אַחַת.'],
    ['לָמָּה קֶצֶב הַנְּשִׁימָה עוֹלֶה בְּמַאֲמָץ?', 'הַשְּׁרִירִים צְרִיכִים יוֹתֵר חַמְצָן', ['הָרֵאוֹת מִתְכַּוְּצוֹת', 'יֵשׁ פָּחוֹת אֲוִיר בַּחוּץ', 'הַלֵּב נָח'], 'בְּמַאֲמָץ הַשְּׁרִירִים מְפִיקִים יוֹתֵר אֶנֶרְגְּיָה, וּלְשֵׁם כָּךְ הֵם צְרִיכִים יוֹתֵר חַמְצָן.'],
    ['אֵיךְ מוֹדְדִים קֶצֶב נְשִׁימָה?', 'סוֹפְרִים נְשִׁימוֹת בְּמֶשֶׁךְ דַּקָּה', ['שׁוֹקְלִים אֶת הַנִּבְדָּק', 'מוֹדְדִים חֹם', 'מוֹדְדִים גֹּבַהּ'], 'כָּל עֲלִיָּה וִירִידָה שֶׁל בֵּית הֶחָזֶה הִיא נְשִׁימָה אַחַת.'],
    ['סָפְרוּ 10 נְשִׁימוֹת בַּחֲצִי דַּקָּה. מָה קֶצֶב הַנְּשִׁימָה בְּדַקָּה?', 20, [10, 5, 30], 'בְּדַקָּה יֵשׁ שְׁנֵי חֲצָאֵי דַּקָּה, וְלָכֵן כּוֹפְלִים בְּ־2.'],
    ['סָפְרוּ 9 נְשִׁימוֹת בְּ־20 שְׁנִיּוֹת. מָה קֶצֶב הַנְּשִׁימָה בְּדַקָּה?', 27, [18, 9, 29], 'בְּדַקָּה יֵשׁ 3 פְּעָמִים 20 שְׁנִיּוֹת, וְלָכֵן כּוֹפְלִים בְּ־3.'],
    ['כַּמָּה דַּקּוֹת אַחֲרֵי רִיצָה, קֶצֶב הַנְּשִׁימָה חוֹזֵר לִהְיוֹת רָגִיל.', true, 'כְּשֶׁהַמַּאֲמָץ נִפְסָק, הַגּוּף צָרִיךְ פָּחוֹת חַמְצָן, וְהַקֶּצֶב יוֹרֵד בְּהַדְרָגָה.'],
    ['בְּמַאֲמָץ עוֹלֶה גַּם קֶצֶב הַלֵּב.', true, 'הַלֵּב פּוֹעֵם מַהֵר יוֹתֵר, כְּדֵי שֶׁהַדָּם יוֹבִיל יוֹתֵר חַמְצָן לַשְּׁרִירִים.'],
    ['לָמָּה מוֹדְדִים קֶצֶב נְשִׁימָה שֶׁל יְלָדִים רַבִּים, וְלֹא שֶׁל יֶלֶד אֶחָד?', 'כְּדֵי שֶׁהַמַּסְקָנָה תִּהְיֶה אֲמִינָה', ['כִּי זֶה מָהִיר יוֹתֵר', 'כְּדֵי שֶׁכֻּלָּם יִתְעַיְּפוּ', 'כִּי כָּךְ נָעִים יוֹתֵר'], 'אֲנָשִׁים שׁוֹנִים זֶה מִזֶּה. מִדְגָּם גָּדוֹל מְיַצֵּג טוֹב יוֹתֵר מִמִּקְרֶה אֶחָד.'],
    ['שְׁאֵלַת הַחֵקֶר: אֵיךְ מַשְׁפִּיעַ מַאֲמָץ עַל קֶצֶב הַנְּשִׁימָה? מָה הַגּוֹרֵם הַמַּשְׁפִּיעַ?', 'הַמַּאֲמָץ', ['קֶצֶב הַנְּשִׁימָה', 'גֹּבַהּ הַנִּבְדָּק', 'צֶבַע הַחֻלְצָה'], 'הַגּוֹרֵם הַמַּשְׁפִּיעַ הוּא מָה שֶׁמְּשַׁנִּים בַּנִּסּוּי. קֶצֶב הַנְּשִׁימָה הוּא מָה שֶׁמּוֹדְדִים.'],
    ['שְׁאֵלַת הַחֵקֶר: אֵיךְ מַשְׁפִּיעַ מַאֲמָץ עַל קֶצֶב הַנְּשִׁימָה? מָה מוֹדְדִים?', 'אֶת קֶצֶב הַנְּשִׁימָה', ['אֶת הַמַּאֲמָץ', 'אֶת מִשְׁקַל הַנִּבְדָּק', 'אֶת חֹם הַחֶדֶר'], 'מוֹדְדִים אֶת הַתּוֹצָאָה: כַּמָּה נְשִׁימוֹת בְּדַקָּה בְּכָל רָמָה שֶׁל מַאֲמָץ.'],
    ['מָה קוֹרֶה לְקֶצֶב הַנְּשִׁימָה בִּזְמַן שֵׁנָה?', 'הוּא יוֹרֵד', ['הוּא עוֹלֶה מְאוֹד', 'הַנְּשִׁימָה נִפְסֶקֶת', 'הוּא מֻכְפָּל'], 'בְּשֵׁנָה הַגּוּף נָח וְצָרִיךְ פָּחוֹת אֶנֶרְגְּיָה, וְלָכֵן נוֹשְׁמִים לְאַט יוֹתֵר.'],
    ['נוֹשְׁפִים עַל מַרְאָה קָרָה, וְהִיא מִתְכַּסָּה אֵדִים. מָה לוֹמְדִים מִזֶּה?', 'בָּאֲוִיר שֶׁנּוֹשְׁפִים יֵשׁ אֵדֵי מַיִם', ['בָּאֲוִיר שֶׁנּוֹשְׁפִים אֵין חַמְצָן', 'הַמַּרְאָה חַמָּה', 'הָרֵאוֹת יְבֵשׁוֹת'], 'אֵדֵי הַמַּיִם שֶׁבַּנְּשִׁיפָה מִתְעַבִּים עַל הַמַּרְאָה הַקָּרָה לְטִפּוֹת זְעִירוֹת.'],
    ['עַל הַר גָּבוֹהַּ מְאוֹד נוֹשְׁמִים מַהֵר יוֹתֵר. לָמָּה?', 'בָּאֲוִיר שָׁם יֵשׁ פָּחוֹת חַמְצָן', ['שָׁם חַם יוֹתֵר', 'שָׁם יֵשׁ יוֹתֵר חַמְצָן', 'שָׁם אֵין כֹּחַ מְשִׁיכָה'], 'בְּגֹבַהּ רַב הָאֲוִיר דָּלִיל. בְּכָל נְשִׁימָה נִכְנָס פָּחוֹת חַמְצָן, וְלָכֵן נוֹשְׁמִים מַהֵר יוֹתֵר.'],
    ['הַשְׁעָרָה: "בְּרִיצָה קֶצֶב הַנְּשִׁימָה עוֹלֶה". אֵיךְ בּוֹדְקִים אוֹתָהּ?', 'מוֹדְדִים לִפְנֵי רִיצָה וְאַחֲרֶיהָ', ['שׁוֹאֲלִים חָבֵר מָה דַּעְתּוֹ', 'מוֹדְדִים רַק בִּמְנוּחָה', 'מְנַחֲשִׁים'], 'מַשְׁוִים בֵּין מְדִידָה בִּמְנוּחָה לִמְדִידָה אַחֲרֵי מַאֲמָץ, אֵצֶל אוֹתָם נִבְדָּקִים.'],
    ['לְפִי הַטַּבְלָה, מֵאֵיזֶה גַּז יֵשׁ פָּחוֹת בָּאֲוִיר שֶׁנּוֹשְׁפִים?', 'חַמְצָן', ['פַּחְמָן דּוּ־חַמְצָנִי', 'חַנְקָן'], 'הַחַמְצָן יוֹרֵד מִ־21% לְ־16% בְּעֵרֶךְ, כִּי הַגּוּף קוֹלֵט חֵלֶק מִמֶּנּוּ.', 1],
    ['לְפִי הַטַּבְלָה, מֵאֵיזֶה גַּז יֵשׁ יוֹתֵר בָּאֲוִיר שֶׁנּוֹשְׁפִים?', 'פַּחְמָן דּוּ־חַמְצָנִי', ['חַמְצָן', 'חַנְקָן'], 'הַגּוּף מְיַצֵּר פַּחְמָן דּוּ־חַמְצָנִי וּפוֹלֵט אוֹתוֹ בַּנְּשִׁיפָה.', 1],
    ['לְפִי הַטַּבְלָה, אֵיזֶה גַּז לֹא מִשְׁתַּנֶּה בֵּין שְׁאִיפָה לִנְשִׁיפָה?', 'חַנְקָן', ['חַמְצָן', 'פַּחְמָן דּוּ־חַמְצָנִי'], 'הַגּוּף לֹא מִשְׁתַּמֵּשׁ בַּחַנְקָן שֶׁבָּאֲוִיר, וְלָכֵן הַכַּמּוּת שֶׁלּוֹ נִשְׁאֶרֶת.', 1],
    ['לְפִי הַטַּבְלָה, בְּכַמָּה אֲחוּזִים יוֹרֵד הַחַמְצָן בֵּין שְׁאִיפָה לִנְשִׁיפָה?', 5, [16, 21, 4], 'מְחַסְּרִים: 21 פָּחוֹת 16 הֵם 5.', 1]
  ];
  B.breath3 = [
    ['בְּמָה פּוֹגֵעַ עִשּׁוּן בְּעִקָּר?', 'בָּרֵאוֹת וּבְדַרְכֵי הַנְּשִׁימָה', ['בַּצִּפָּרְנַיִם', 'בַּשֵּׂעָר', 'בָּעֲצָמוֹת שֶׁל הָרֶגֶל'], 'הֶעָשָׁן מַכְנִיס לָרֵאוֹת חֳמָרִים מַזִּיקִים, וּפוֹגֵעַ גַּם בַּלֵּב וּבִכְלֵי הַדָּם.'],
    ['מָה זֶה עִשּׁוּן כָּפוּי?', 'נְשִׁימָה שֶׁל עָשָׁן שֶׁל מִישֶׁהוּ אַחֵר', ['עִשּׁוּן שֶׁל סִיגַרְיָה אַחַת', 'עִשּׁוּן בַּחוּץ', 'הַפְסָקַת עִשּׁוּן'], 'גַּם מִי שֶׁלֹּא מְעַשֵּׁן נִפְגָּע, אִם הוּא נוֹשֵׁם עָשָׁן שֶׁל אֲחֵרִים.'],
    ['מִי שֶׁיּוֹשֵׁב לְיַד מְעַשְּׁנִים וְלֹא מְעַשֵּׁן בְּעַצְמוֹ, לֹא נִפְגָּע.', false, 'הֶעָשָׁן מִתְפַּזֵּר בָּאֲוִיר, וְכָל מִי שֶׁנּוֹשֵׁם אוֹתוֹ נִפְגָּע.'],
    ['מָה קוֹרֶה בְּהֶתְקֵף שֶׁל אַסְתְּמָה?', 'דַּרְכֵי הַנְּשִׁימָה נַעֲשׂוֹת צָרוֹת', ['הָרֵאוֹת מִתְמַלְּאוֹת מַיִם', 'הַלֵּב מַפְסִיק לִפְעֹם', 'הַסַּרְעֶפֶת נֶעֱלֶמֶת'], 'כְּשֶׁהַסִּמְפּוֹנוֹת צָרִים, קָשֶׁה לְהַכְנִיס וּלְהוֹצִיא אֲוִיר.'],
    ['לְמָה מְשַׁמֵּשׁ מַשְׁאֵף?', 'לְהַכְנִיס תְּרוּפָה לְדַרְכֵי הַנְּשִׁימָה', ['לִמְדֹּד קֶצֶב נְשִׁימָה', 'לְהַאֲזִין לָרֵאוֹת', 'לְצַלֵּם אֶת הָרֵאוֹת'], 'הַתְּרוּפָה מַגִּיעָה יָשָׁר לַסִּמְפּוֹנוֹת וּמַרְחִיבָה אוֹתָם.'],
    ['מָה גּוֹרֵם לְשַׁפַּעַת?', 'נְגִיף', ['קֹר בִּלְבַד', 'אָבָק', 'מַאֲמָץ'], 'שַׁפַּעַת הִיא מַחֲלָה מִדַּבֶּקֶת שֶׁנִּגְרֶמֶת עַל יְדֵי נְגִיף.'],
    ['מָה זֹאת דַּלֶּקֶת רֵאוֹת?', 'מַחֲלָה שֶׁפּוֹגַעַת בָּרֵאוֹת', ['שֶׁבֶר בַּצְּלָעוֹת', 'כְּאֵב בַּגָּרוֹן בִּלְבַד', 'פְּצִיעָה בָּאַף'], 'בְּדַלֶּקֶת רֵאוֹת חַיְדַּקִּים אוֹ נְגִיפִים פּוֹגְעִים בָּרֵאוֹת, וְקָשֶׁה לִנְשֹׁם.'],
    ['לְמָה מְשַׁמֵּשׁ סְטֶתוֹסְקוֹפּ?', 'לְהַאֲזִין לָרֵאוֹת וְלַלֵּב', ['לְצַלֵּם אֶת הָרֵאוֹת', 'לִמְדֹּד חֹם', 'לְהַכְנִיס תְּרוּפָה'], 'הָרוֹפֵא שׁוֹמֵעַ בַּסְּטֶתוֹסְקוֹפּ אֶת קוֹלוֹת הַנְּשִׁימָה וְאֶת פְּעִימוֹת הַלֵּב.'],
    ['מָה מַרְאֶה צִלּוּם רֶנְטְגֶּן שֶׁל הֶחָזֶה?', 'תְּמוּנָה שֶׁל הָרֵאוֹת בְּתוֹךְ הַגּוּף', ['אֶת קֶצֶב הַנְּשִׁימָה', 'אֶת חֹם הַגּוּף', 'אֶת צֶבַע הָעוֹר'], 'צִלּוּם רֶנְטְגֶּן מְאַפְשֵׁר לָרוֹפֵא לִרְאוֹת אֶת הָרֵאוֹת וְאֶת הַצְּלָעוֹת בְּלִי נִתּוּחַ.'],
    ['אֵיךְ מַפְחִיתִים אֶת הַסִּכּוּי לְהִדָּבֵק בְּשַׁפַּעַת?', 'שׁוֹטְפִים יָדַיִם וּמִתְחַסְּנִים', ['יוֹשְׁבִים קָרוֹב לְחוֹלִים', 'סוֹגְרִים אֶת הַחַלּוֹנוֹת', 'מִשְׁתַּעֲלִים בְּלִי לְכַסּוֹת'], 'הַנְּגִיף עוֹבֵר בְּטִפּוֹת שֶׁל שִׁעוּל וּבְמַגָּע. שְׁטִיפַת יָדַיִם וְחִסּוּן מְגִנִּים.'],
    ['בְּיִשְׂרָאֵל הַחֹק אוֹסֵר לְעַשֵּׁן בִּמְקוֹמוֹת צִבּוּרִיִּים סְגוּרִים.', true, 'הַחֹק מֵגֵן עַל מִי שֶׁלֹּא מְעַשֵּׁן מִפְּנֵי עִשּׁוּן כָּפוּי.'],
    ['מָה מֵאֵלֶּה הוּא מָקוֹר שֶׁל זִהוּם אֲוִיר?', 'כְּלֵי רֶכֶב שֶׁשּׂוֹרְפִים דֶּלֶק', ['אוֹפַנַּיִם', 'עֵצִים', 'רוּחַ מֵהַיָּם'], 'שְׂרֵפַת דֶּלֶק בְּכְלֵי רֶכֶב וּבְמִפְעָלִים פּוֹלֶטֶת גַּזִּים וַחֶלְקִיקִים מְזַהֲמִים.'],
    ['מָה כְּדַאי לַעֲשׂוֹת בְּיוֹם שֶׁל זִהוּם אֲוִיר כָּבֵד אוֹ אֹבֶךְ?', 'לְהִמָּנַע מִמַּאֲמָץ בַּחוּץ', ['לָרוּץ בַּחוּץ שָׁעָה', 'לִנְשֹׁם עָמֹק לְיַד כְּבִישׁ', 'לִפְתֹּחַ אֶת כָּל הַחַלּוֹנוֹת'], 'בְּמַאֲמָץ נוֹשְׁמִים מַהֵר וְעָמֹק, וְאָז נִכְנָס לָרֵאוֹת יוֹתֵר אֲוִיר מְזֹהָם.'],
    ['פְּעִילוּת גּוּפָנִית קְבוּעָה מְחַזֶּקֶת אֶת שְׁרִירֵי הַנְּשִׁימָה.', true, 'מִי שֶׁמִּתְאַמֵּן בִּקְבִיעוּת נוֹשֵׁם בְּיֶתֶר קַלּוּת גַּם בִּזְמַן מַאֲמָץ.'],
    ['"סַבָּא שֶׁל חָבֵר עִשֵּׁן וְהָיָה בָּרִיא, אָז עִשּׁוּן לֹא מַזִּיק". מָה הַבְּעָיָה בַּטַּעֲנָה?', 'מִקְרֶה אֶחָד אֵינוֹ רְאָיָה מַסְפֶּקֶת', ['אֵין בָּהּ שׁוּם בְּעָיָה', 'הַסַּבָּא מְבֻגָּר מִדַּי', 'הִיא אֲרֻכָּה מִדַּי'], 'מַסְקָנָה מַדָּעִית נִשְׁעֶנֶת עַל מֶחְקָרִים שֶׁל אֲנָשִׁים רַבִּים, לֹא עַל סִפּוּר אֶחָד.'],
    ['טַעֲנָה: "עִשּׁוּן מַזִּיק לָרֵאוֹת". אֵיזוֹ רְאָיָה תּוֹמֶכֶת בָּהּ הֲכִי טוֹב?', 'מֶחְקָרִים עַל אַלְפֵי אֲנָשִׁים', ['סִפּוּר עַל שָׁכֵן אֶחָד', 'פִּרְסֹמֶת', 'דֵּעָה שֶׁל חָבֵר'], 'מֶחְקָר עַל מִדְגָּם גָּדוֹל וּמְיַצֵּג הוּא רְאָיָה חֲזָקָה.'],
    ['לָמָּה מִשְׁתַּעֲלִים?', 'כְּדֵי לְנַקּוֹת אֶת דַּרְכֵי הַנְּשִׁימָה', ['כְּדֵי לְהַכְנִיס חַמְצָן', 'כְּדֵי לְחַמֵּם אֶת הַגּוּף', 'כְּדֵי לְעַכֵּל מָזוֹן'], 'הַשִּׁעוּל דּוֹחֵף הַחוּצָה אָבָק, רִיר וְגוּפִים זָרִים.'],
    ['סִיגַרְיָה אֶלֶקְטְרוֹנִית בְּטוּחָה לְגַמְרֵי לָרֵאוֹת.', false, 'גַּם בְּסִיגַרְיָה אֶלֶקְטְרוֹנִית שׁוֹאֲפִים חֳמָרִים שֶׁמַּזִּיקִים לָרֵאוֹת.'],
    ['אֵיךְ עֵצִים בָּעִיר עוֹזְרִים לָאֲוִיר שֶׁאֲנַחְנוּ נוֹשְׁמִים?', 'הֵם פּוֹלְטִים חַמְצָן וְלוֹכְדִים אָבָק', ['הֵם פּוֹלְטִים עָשָׁן', 'הֵם מְחַמְּמִים אֶת הָאֲוִיר', 'הֵם לֹא מַשְׁפִּיעִים'], 'הֶעָלִים פּוֹלְטִים חַמְצָן, וְאָבָק נִלְכָּד עֲלֵיהֶם.']
  ];
  B.food1 = [
    ['אֵיזֶה רְכִיב מָזוֹן הוּא מָקוֹר זָמִין לְאֶנֶרְגְּיָה?', 'פַּחְמֵימוֹת', ['וִיטָמִינִים', 'מִינֵרָלִים', 'מַיִם'], 'פַּחְמֵימוֹת, כְּמוֹ עֲמִילָן וְסֻכָּר, נוֹתְנוֹת לַגּוּף אֶנֶרְגְּיָה.'],
    ['אֵיזֶה רְכִיב מָזוֹן חָשׁוּב בִּמְיֻחָד לִבְנִיַּת הַגּוּף וְלִגְדִילָה?', 'חֶלְבּוֹנִים', ['מַיִם', 'סֻכָּר', 'מֶלַח'], 'מֵחֶלְבּוֹנִים הַגּוּף בּוֹנֶה שְׁרִירִים וּרְקָמוֹת אֲחֵרוֹת.'],
    ['וִיטָמִינִים וּמִינֵרָלִים נְחוּצִים לַגּוּף:', 'בְּכַמּוּיוֹת קְטַנּוֹת', ['בְּכַמּוּיוֹת עֲנָקִיּוֹת', 'רַק לְמִי שֶׁחוֹלֶה', 'בִּכְלָל לֹא'], 'הַגּוּף צָרִיךְ מֵהֶם מְעַט, אֲבָל בִּלְעֲדֵיהֶם הוּא לֹא פּוֹעֵל כָּרָאוּי.'],
    ['אֵיזֶה מִינֵרָל חָשׁוּב לָעֲצָמוֹת וְלַשִּׁנַּיִם?', 'סִידָן', ['בַּרְזֶל', 'נְחֹשֶׁת', 'זָהָב'], 'סִידָן יֵשׁ הַרְבֵּה בְּמוּצְרֵי חָלָב, בִּטְחִינָה וּבִירָקוֹת יְרֻקִּים.'],
    ['אֵיזֶה מִינֵרָל חָשׁוּב לַדָּם?', 'בַּרְזֶל', ['סִידָן', 'עוֹפֶרֶת', 'בְּדִיל'], 'הַבַּרְזֶל עוֹזֵר לַדָּם לָשֵׂאת חַמְצָן. יֵשׁ בַּרְזֶל בְּבָשָׂר, בְּקִטְנִיּוֹת וּבִטְחִינָה.'],
    ['אֵיזֶה וִיטָמִין יֵשׁ הַרְבֵּה בְּתַפּוּזִים וּבְפִלְפֵּל אָדֹם?', 'וִיטָמִין C', ['וִיטָמִין D', 'וִיטָמִין K'], 'פֵּרוֹת הָדָר, פִּלְפֵּל וְעַגְבָנִיּוֹת עֲשִׁירִים בְּוִיטָמִין C.'],
    ['בִּמְלָפְפוֹן וּבַאֲבַטִּיחַ רֹב הַמִּשְׁקָל הוּא מַיִם.', true, 'בִּירָקוֹת וּבְפֵרוֹת יֵשׁ הַרְבֵּה מַיִם. גַּם רֹב הַגּוּף שֶׁלָּנוּ בָּנוּי מִמַּיִם.'],
    ['אֵיךְ בּוֹדְקִים כַּמָּה מַיִם יֵשׁ בְּמָזוֹן?', 'שׁוֹקְלִים לִפְנֵי יִבּוּשׁ וְאַחֲרָיו', ['מְטַפְטְפִים עָלָיו יוֹד', 'מוֹעֲכִים אוֹתוֹ עַל נְיָר', 'מוֹדְדִים אֶת הָאֹרֶךְ שֶׁלּוֹ'], 'בַּיִּבּוּשׁ הַמַּיִם מִתְאַדִּים. הַהֶבְדֵּל בַּמִּשְׁקָל הוּא כַּמּוּת הַמַּיִם שֶׁהָיְתָה בַּמָּזוֹן.'],
    ['פְּרוּסוֹת תַּפּוּחַ שָׁקְלוּ 100 גְּרָם. אַחֲרֵי יִבּוּשׁ הֵן שָׁקְלוּ 15 גְּרָם. כַּמָּה גְּרָם מַיִם הָיוּ בָּהֶן?', 85, [15, 115, 100], 'מְחַסְּרִים אֶת הַמִּשְׁקָל הַיָּבֵשׁ מֵהַמִּשְׁקָל הַהַתְחָלָתִי: 100 פָּחוֹת 15.'],
    ['טִפְטְפוּ יוֹד עַל מָזוֹן, וְהַיּוֹד הָפַךְ לְכָחֹל כֵּהֶה. מָה יֵשׁ בַּמָּזוֹן?', 'עֲמִילָן', ['שֻׁמָּן', 'חֶלְבּוֹן', 'מַיִם בִּלְבַד'], 'יוֹד מְשַׁנֶּה אֶת צִבְעוֹ לְכָחֹל כֵּהֶה, כִּמְעַט שָׁחֹר, כְּשֶׁיֵּשׁ עֲמִילָן.'],
    ['מָעֲכוּ מָזוֹן עַל נְיָר, וְנִשְׁאַר כֶּתֶם שָׁקוּף שֶׁלֹּא מִתְיַבֵּשׁ. מָה יֵשׁ בַּמָּזוֹן?', 'שֻׁמָּן', ['עֲמִילָן', 'מַיִם בִּלְבַד', 'וִיטָמִין'], 'כֶּתֶם שֶׁל מַיִם מִתְיַבֵּשׁ וְנֶעֱלָם. כֶּתֶם שֶׁל שֻׁמָּן נִשְׁאָר שָׁקוּף.'],
    ['שֻׁמָּנִים מְיֻתָּרִים לְגַמְרֵי, וְאָסוּר לֶאֱכֹל אוֹתָם.', false, 'הַגּוּף צָרִיךְ גַּם שֻׁמָּנִים, אֲבָל בְּכַמּוּת מַתְאִימָה. שֻׁמָּנִים הֵם מָקוֹר לְאֶנֶרְגְּיָה.'],
    ['בְּאֵילוּ מְזוֹנוֹת יֵשׁ הַרְבֵּה סִיבִים תְּזוּנָתִיִּים?', 'יְרָקוֹת, פֵּרוֹת וּדְגָנִים מְלֵאִים', ['סֻכָּרִיּוֹת', 'שֶׁמֶן וְחֶמְאָה', 'מַשְׁקָאוֹת מְתוּקִים'], 'סִיבִים תְּזוּנָתִיִּים מַגִּיעִים מִצְּמָחִים, וְהֵם עוֹזְרִים לִפְעֻלַּת הַמֵּעַיִם.'],
    ['מָה מֵאֵלֶּה אֵינוֹ רְכִיב שֶׁל מָזוֹן?', 'חַמְצָן', ['חֶלְבּוֹנִים', 'מִינֵרָלִים', 'מַיִם'], 'רְכִיבֵי הַמָּזוֹן הֵם פַּחְמֵימוֹת, שֻׁמָּנִים, חֶלְבּוֹנִים, מִינֵרָלִים, וִיטָמִינִים וּמַיִם. חַמְצָן מַגִּיעַ בַּנְּשִׁימָה.'],
    ['מָה כָּתוּב בְּתָוִית שֶׁל מוּצַר מָזוֹן?', 'הָרְכִיבִים וְהָעֲרָכִים הַתְּזוּנָתִיִּים', ['שְׁמוֹת הַקּוֹנִים', 'מֶזֶג הָאֲוִיר', 'מִי אָכַל אֶת הַמּוּצָר'], 'בַּתָּוִית רוֹאִים מִמָּה הַמּוּצָר עָשׂוּי, וְכַמָּה יֵשׁ בּוֹ מִכָּל רְכִיב.'],
    ['בִּרְשִׁימַת הָרְכִיבִים שֶׁעַל אֲרִיזָה, אֵיזֶה רְכִיב כָּתוּב רִאשׁוֹן?', 'הָרְכִיב שֶׁיֵּשׁ מִמֶּנּוּ הֲכִי הַרְבֵּה', ['הָרְכִיב הֲכִי בָּרִיא', 'הָרְכִיב הֲכִי יָקָר', 'הָרְכִיב שֶׁיֵּשׁ מִמֶּנּוּ הֲכִי מְעַט'], 'הָרְכִיבִים כְּתוּבִים מֵהַכַּמּוּת הַגְּדוֹלָה אֶל הַקְּטַנָּה.'],
    ['עַל מָה מַזְהִיר סִמּוּן אָדֹם עַל אֲרִיזָה שֶׁל מָזוֹן?', 'הַרְבֵּה סֻכָּר, מֶלַח אוֹ שֻׁמָּן רָווּי', ['הַמּוּצָר חָרִיף', 'הַמּוּצָר קָפוּא', 'הַמּוּצָר יָקָר'], 'הַסִּמּוּן הָאָדֹם עוֹזֵר לִבְחֹר: מוּצָר שֶׁמְּסֻמָּן בּוֹ כְּדַאי לֶאֱכֹל מְעַט.'],
    ['לְפִי הַטַּבְלָה, בְּאֵיזֶה מָזוֹן יֵשׁ הֲכִי הַרְבֵּה מַיִם?', 'מְלָפְפוֹן', ['לֶחֶם', 'גְּבִינָה'], 'בַּשּׁוּרָה "מַיִם" הַמִּסְפָּר הַגָּדוֹל בְּיוֹתֵר הוּא 95, שֶׁל הַמְּלָפְפוֹן.', 1],
    ['לְפִי הַטַּבְלָה, בְּאֵיזֶה מָזוֹן יֵשׁ הֲכִי הַרְבֵּה פַּחְמֵימוֹת?', 'לֶחֶם', ['גְּבִינָה', 'מְלָפְפוֹן'], 'בַּשּׁוּרָה "פַּחְמֵימוֹת" הַמִּסְפָּר הַגָּדוֹל בְּיוֹתֵר הוּא 48, שֶׁל הַלֶּחֶם.', 1],
    ['לְפִי הַטַּבְלָה, בְּאֵיזֶה מָזוֹן יֵשׁ הֲכִי הַרְבֵּה שֻׁמָּנִים?', 'גְּבִינָה', ['לֶחֶם', 'מְלָפְפוֹן'], 'בַּשּׁוּרָה "שֻׁמָּנִים" הַמִּסְפָּר הַגָּדוֹל בְּיוֹתֵר הוּא 5, שֶׁל הַגְּבִינָה.', 1],
    ['לְפִי הַטַּבְלָה, כַּמָּה גְּרָם מַיִם יֵשׁ בְּ־200 גְּרָם לֶחֶם?', 74, [37, 137, 200], 'בְּ־100 גְּרָם לֶחֶם יֵשׁ 37 גְּרָם מַיִם. בְּ־200 גְּרָם יֵשׁ פִּי 2: 74.', 1]
  ];
  B.food2 = [
    ['מָה זֶה עִכּוּל?', 'פֵּרוּק הַמָּזוֹן לְחֳמָרִים קְטַנִּים', ['בְּלִיעָה שֶׁל מָזוֹן', 'נְשִׁימָה עֲמֻקָּה', 'בִּשּׁוּל שֶׁל מָזוֹן'], 'בָּעִכּוּל הַמָּזוֹן מִתְפָּרֵק לְחֳמָרִים קְטַנִּים מְאוֹד, שֶׁיְּכוֹלִים לְהִסָּפֵג אֶל הַדָּם.'],
    ['אֵיפֹה מַתְחִיל הָעִכּוּל?', 'בַּפֶּה', ['בַּקֵּבָה', 'בַּמְּעִי הַדַּק', 'בַּוֵּשֶׁט'], 'כְּבָר בַּפֶּה הַשִּׁנַּיִם טוֹחֲנוֹת אֶת הַמָּזוֹן, וְהָרֹק מַתְחִיל לְפָרֵק אוֹתוֹ.'],
    ['הַמָּזוֹן מַגִּיעַ לַקֵּבָה רַק בִּגְלַל כֹּחַ הַמְּשִׁיכָה.', false, 'שְׁרִירֵי הַוֵּשֶׁט דּוֹחֲפִים אֶת הַמָּזוֹן. לָכֵן אֶפְשָׁר לִבְלֹעַ גַּם בִּשְׁכִיבָה.'],
    ['מָה תַּפְקִיד הַכָּבֵד בָּעִכּוּל?', 'הוּא מְיַצֵּר מָרָה שֶׁעוֹזֶרֶת לְפָרֵק שֻׁמָּן', ['הוּא טוֹחֵן אֶת הַמָּזוֹן', 'הוּא סוֹפֵג מַיִם', 'הוּא בּוֹלֵעַ אֶת הַמָּזוֹן'], 'הַכָּבֵד הוּא בַּלּוּטָה. הַמָּרָה שֶׁהוּא מְיַצֵּר מַגִּיעָה לַמְּעִי הַדַּק וְעוֹזֶרֶת בְּעִכּוּל שֻׁמָּנִים.'],
    ['מָה תַּפְקִיד הַלַּבְלָב בָּעִכּוּל?', 'הוּא מַפְרִישׁ מִיצֵי עִכּוּל לַמְּעִי הַדַּק', ['הוּא לוֹעֵס אֶת הַמָּזוֹן', 'הוּא מַעֲבִיר אֲוִיר', 'הוּא אוֹגֵר מָזוֹן'], 'הַלַּבְלָב הוּא בַּלּוּטָה. מִיצֵי הָעִכּוּל שֶׁלּוֹ מְפָרְקִים אֶת הַמָּזוֹן בַּמְּעִי הַדַּק.'],
    ['אֵיפֹה נִסְפָּגִים רֹב רְכִיבֵי הַמָּזוֹן אֶל הַדָּם?', 'בַּמְּעִי הַדַּק', ['בַּפֶּה', 'בַּוֵּשֶׁט', 'בַּמְּעִי הַגַּס'], 'דֹּפֶן הַמְּעִי הַדַּק סוֹפֶגֶת אֶת רְכִיבֵי הַמָּזוֹן הַמְּפֹרָקִים, וְהֵם עוֹבְרִים אֶל הַדָּם.'],
    ['מִי אָרֹךְ יוֹתֵר: הַמְּעִי הַדַּק אוֹ הַמְּעִי הַגַּס?', 'הַמְּעִי הַדַּק', ['הַמְּעִי הַגַּס', 'הֵם שָׁוִים בְּאָרְכָּם'], 'הַמְּעִי הַדַּק צַר, אֲבָל אָרֹךְ מְאוֹד: כַּמָּה מֶטְרִים. הַמְּעִי הַגַּס רָחָב וְקָצָר מִמֶּנּוּ.'],
    ['מָה נִסְפָּג בְּעִקָּר בַּמְּעִי הַגַּס?', 'מַיִם', ['חֶלְבּוֹנִים', 'שֻׁמָּנִים', 'חַמְצָן'], 'בַּמְּעִי הַגַּס נִסְפָּגִים מַיִם, וּמָה שֶׁנִּשְׁאָר הוֹפֵךְ לִפְסֹלֶת.'],
    ['הָעִכּוּל מִסְתַּיֵּם בַּקֵּבָה.', false, 'אַחֲרֵי הַקֵּבָה הַמָּזוֹן מַמְשִׁיךְ לַמְּעִי הַדַּק, וְשָׁם הָעִכּוּל מִסְתַּיֵּם.'],
    ['לָמָּה חָשׁוּב לִלְעֹס הֵיטֵב?', 'חֲתִיכוֹת קְטַנּוֹת מִתְעַכְּלוֹת בְּקַלּוּת', ['כְּדֵי שֶׁהַמָּזוֹן יִתְקָרֵר', 'כְּדֵי לֶאֱכֹל יוֹתֵר', 'כְּדֵי לְחַזֵּק אֶת הַלָּשׁוֹן'], 'בַּלְּעִיסָה הַמָּזוֹן נִטְחָן וּמִתְעַרְבֵּב בְּרֹק, וּמִיצֵי הָעִכּוּל פּוֹעֲלִים עָלָיו טוֹב יוֹתֵר.'],
    ['מָה יֵשׁ בַּקֵּבָה שֶׁעוֹזֵר לְפָרֵק אֶת הַמָּזוֹן?', 'מִיצֵי קֵבָה חֻמְצִיִּים', ['שִׁנַּיִם קְטַנּוֹת', 'אֲוִיר חַם', 'מָרָה בִּלְבַד'], 'הַקֵּבָה מְעַרְבֶּבֶת אֶת הַמָּזוֹן עִם מִיצֵי עִכּוּל חֻמְצִיִּים.'],
    ['מָה קוֹרֶה לְמָה שֶׁלֹּא הִתְעַכֵּל?', 'הוּא יוֹצֵא מֵהַגּוּף כְּצוֹאָה', ['הוּא חוֹזֵר לַקֵּבָה', 'הוּא עוֹבֵר לָרֵאוֹת', 'הוּא נִשְׁאָר בַּגּוּף'], 'הַפְּסֹלֶת עוֹבֶרֶת בַּמְּעִי הַגַּס וְיוֹצֵאת מֵהַגּוּף.'],
    ['מָה מֵאֵלֶּה הוּא בַּלּוּטָה שֶׁמִּשְׁתַּתֶּפֶת בָּעִכּוּל?', 'הַכָּבֵד', ['הָרֵאָה', 'הַלֵּב', 'הַסַּרְעֶפֶת'], 'בַּלּוּטוֹת הָרֹק, הַכָּבֵד וְהַלַּבְלָב מַפְרִישִׁים נוֹזְלִים שֶׁעוֹזְרִים לָעִכּוּל.'],
    ['מִי מַעֲבִיר אֶת רְכִיבֵי הַמָּזוֹן מֵהַמְּעִי אֶל כָּל חֶלְקֵי הַגּוּף?', 'הַדָּם', ['הָאֲוִיר', 'הָעֲצָמוֹת', 'הָרֹק'], 'רְכִיבֵי הַמָּזוֹן נִסְפָּגִים אֶל הַדָּם, וְהוּא מוֹבִיל אוֹתָם לְכָל תָּאֵי הַגּוּף.'],
    ['מָה הַסֵּדֶר שֶׁל מָה שֶׁקּוֹרֶה לַמָּזוֹן בַּגּוּף?', ['לְעִיסָה בַּפֶּה', 'בְּלִיעָה', 'עִרְבּוּב בַּקֵּבָה', 'סְפִיגָה בַּמְּעִי הַדַּק'], 'הַמָּזוֹן נִלְעָס, נִבְלָע, מִתְעַרְבֵּב בַּקֵּבָה, וְרַק בַּמְּעִי הַדַּק רְכִיבָיו נִסְפָּגִים אֶל הַדָּם.'],
    ['טְחִינַת הַמָּזוֹן בַּשִּׁנַּיִם הִיא:', 'פֵּרוּק מֵכָנִי', ['פֵּרוּק כִימִי', 'סְפִיגָה', 'הַפְרָשָׁה'], 'בְּפֵרוּק מֵכָנִי הַמָּזוֹן נֶחְתָּךְ וְנִטְחָן לַחֲתִיכוֹת קְטַנּוֹת, בְּלִי לְהִשְׁתַּנּוֹת לְחֹמֶר אַחֵר.'],
    ['הַפְּעֻלָּה שֶׁל מִיצֵי הָעִכּוּל עַל הַמָּזוֹן הִיא:', 'פֵּרוּק כִימִי', ['פֵּרוּק מֵכָנִי', 'לְעִיסָה', 'בְּלִיעָה'], 'מִיצֵי הָעִכּוּל מְפָרְקִים אֶת רְכִיבֵי הַמָּזוֹן לְחֳמָרִים אֲחֵרִים, קְטַנִּים יוֹתֵר.'],
    ['הָרֹק מַתְחִיל לְפָרֵק עֲמִילָן כְּבָר בַּפֶּה.', true, 'לָכֵן לֶחֶם שֶׁלּוֹעֲסִים זְמַן רַב מַתְחִיל לְהַרְגִּישׁ מָתוֹק.'],
    ['בְּמוֹדֶל, מוֹעֲכִים לֶחֶם עִם מִיץ לִימוֹן בְּתוֹךְ שַׂקִּית. אֵיזֶה אֵיבָר מְיַצֶּגֶת הַשַּׂקִּית?', 'קֵבָה', ['וֵשֶׁט', 'מְעִי גַּס', 'פֶּה'], 'הַקֵּבָה הִיא שַׂק שְׁרִירִי שֶׁמְּעַרְבֵּב אֶת הַמָּזוֹן עִם מִיצֵי עִכּוּל חֻמְצִיִּים.']
  ];
  B.food3 = [
    ['מָה זֶה תַּפְרִיט מְאֻזָּן?', 'מָזוֹן מְגֻוָּן מִכָּל הַקְּבוּצוֹת', ['רַק מָזוֹן שֶׁאוֹהֲבִים', 'רַק יְרָקוֹת', 'אֲרוּחָה אַחַת בְּיוֹם'], 'בְּתַפְרִיט מְאֻזָּן הַגּוּף מְקַבֵּל אֶת כָּל רְכִיבֵי הַמָּזוֹן, בַּכַּמּוּת הַמַּתְאִימָה.'],
    ['מָה הַמַּשְׁקֶה הַמֻּמְלָץ בְּיוֹתֵר לִשְׁתִיָּה בְּמֶשֶׁךְ הַיּוֹם?', 'מַיִם', ['מַשְׁקֶה מֻגָּז מָתוֹק', 'מִיץ מְמֻתָּק', 'מַשְׁקֵה אֶנֶרְגְּיָה'], 'הַגּוּף צָרִיךְ מַיִם. בְּמַשְׁקָאוֹת מְתוּקִים יֵשׁ הַרְבֵּה סֻכָּר.'],
    ['לָמָּה כְּדַאי לְהַמְעִיט בְּמַשְׁקָאוֹת מְתוּקִים?', 'יֵשׁ בָּהֶם הַרְבֵּה סֻכָּר', ['יֵשׁ בָּהֶם הַרְבֵּה חֶלְבּוֹן', 'הֵם קָרִים מִדַּי', 'אֵין בָּהֶם מַיִם'], 'עֹדֶף סֻכָּר פּוֹגֵעַ בַּשִּׁנַּיִם וּבַבְּרִיאוּת.'],
    ['מָה זֶה מָזוֹן מְעֻבָּד מְאוֹד?', 'מָזוֹן שֶׁשֻּׁנָּה מְאוֹד בְּמִפְעָל', ['מָזוֹן שֶׁנִּקְטַף הַיּוֹם', 'מָזוֹן שֶׁנִּשְׁטַף בְּמַיִם', 'מָזוֹן שֶׁגָּדֵל בַּגִּנָּה'], 'בְּמָזוֹן מְעֻבָּד מְאוֹד מוֹסִיפִים בְּדֶרֶךְ כְּלָל הַרְבֵּה מֶלַח, סֻכָּר אוֹ שֻׁמָּן.'],
    ['מָה מֵאֵלֶּה הוּא מָזוֹן שֶׁלֹּא עֻבַּד?', 'תַּפּוּחַ', ['חֲטִיף מָלוּחַ', 'נַקְנִיקִיָּה', 'סֻכָּרִיָּה'], 'תַּפּוּחַ מַגִּיעַ אֵלֵינוּ כְּמוֹ שֶׁגָּדַל עַל הָעֵץ.'],
    ['מָה עוֹשִׂים עִם יוֹגוּרְט שֶׁתַּאֲרִיךְ הַתְּפוּגָה שֶׁלּוֹ עָבַר?', 'לֹא אוֹכְלִים אוֹתוֹ', ['אוֹכְלִים מַהֵר', 'מוֹסִיפִים לוֹ סֻכָּר', 'מְחַמְּמִים וְאוֹכְלִים'], 'אַחֲרֵי הַתַּאֲרִיךְ הַמּוּצָר עָלוּל לְהִתְקַלְקֵל וְלִגְרֹם לְמַחֲלָה.'],
    ['מָה הַיִּתְרוֹן שֶׁל מָזוֹן מְקוֹמִי?', 'הוּא טָרִי, וּמוֹבִילִים אוֹתוֹ פָּחוֹת', ['הוּא תָּמִיד מָתוֹק יוֹתֵר', 'הוּא לֹא מִתְקַלְקֵל אַף פַּעַם', 'אֵין בּוֹ מַיִם'], 'מָזוֹן שֶׁגָּדֵל קָרוֹב מַגִּיעַ טָרִי, וְהַהוֹבָלָה הַקְּצָרָה מְזַהֶמֶת פָּחוֹת.'],
    ['מָה זֶה אָבְדַן מָזוֹן?', 'מָזוֹן טוֹב שֶׁנִּזְרָק', ['מָזוֹן שֶׁנֶּאֱכַל', 'מָזוֹן שֶׁנִּמְכַּר', 'מָזוֹן שֶׁבֻּשַּׁל'], 'כְּשֶׁזּוֹרְקִים מָזוֹן, מְבַזְבְּזִים גַּם אֶת הַמַּיִם, אֶת הַקַּרְקַע וְאֶת הָאֶנֶרְגְּיָה שֶׁהֻשְׁקְעוּ בּוֹ.'],
    ['אֵיךְ מְצַמְצְמִים אָבְדַן מָזוֹן בַּבַּיִת?', 'קוֹנִים לְפִי רְשִׁימָה', ['קוֹנִים כַּמָּה שֶׁיּוֹתֵר', 'זוֹרְקִים שְׁאֵרִיּוֹת', 'מְבַשְּׁלִים כַּמֻּיּוֹת עֲנָקִיּוֹת'], 'מִי שֶׁקּוֹנֶה רַק מָה שֶׁצָּרִיךְ וְשׁוֹמֵר שְׁאֵרִיּוֹת, זוֹרֵק פָּחוֹת מָזוֹן.'],
    ['מָה הַתּוֹעֶלֶת שֶׁל אֲרִיזַת מָזוֹן?', 'הִיא שׁוֹמֶרֶת עַל הַמָּזוֹן וּמוֹסֶרֶת מֵידָע', ['הִיא מוֹסִיפָה וִיטָמִינִים', 'הִיא מְבַשֶּׁלֶת אֶת הַמָּזוֹן', 'הִיא מַמְתִּיקָה אֶת הַמָּזוֹן'], 'הָאֲרִיזָה מְגִנָּה עַל הַמָּזוֹן, וְעָלֶיהָ כְּתוּבִים הָרְכִיבִים וְתַאֲרִיךְ הַתְּפוּגָה.'],
    ['מָה הַמְּחִיר הַסְּבִיבָתִי שֶׁל אֲרִיזוֹת מָזוֹן?', 'נוֹצֶרֶת הַרְבֵּה פְּסֹלֶת', ['הַמָּזוֹן מִתְקַלְקֵל מַהֵר', 'הַמָּזוֹן נַעֲשֶׂה יָקָר', 'אֵין שׁוּם מְחִיר'], 'רֹב הָאֲרִיזוֹת נִזְרָקוֹת אַחֲרֵי שִׁמּוּשׁ אֶחָד.'],
    ['מָה גּוֹרֵם לְמָזוֹן לְהִתְקַלְקֵל?', 'חַיְדַּקִּים וְעֹבֶשׁ', ['אוֹר הַיָּרֵחַ', 'הָאֲרִיזָה', 'הַקֹּר בַּמְּקָרֵר'], 'חַיְדַּקִּים וּפִטְרִיּוֹת מִתְרַבִּים עַל הַמָּזוֹן, בְּעִקָּר בְּחֹם וּבְלַחוּת.'],
    ['לָמָּה שׁוֹמְרִים מָזוֹן בַּמְּקָרֵר?', 'בְּקֹר חַיְדַּקִּים מִתְרַבִּים לְאַט', ['הַקֹּר מוֹסִיף וִיטָמִינִים', 'הַקֹּר מַמְתִּיק אֶת הַמָּזוֹן', 'בַּמְּקָרֵר אֵין אֲוִיר'], 'הַקֵּרוּר מֵאֵט אֶת הִתְרַבּוּת הַחַיְדַּקִּים, וְלָכֵן הַמָּזוֹן נִשְׁמָר זְמַן רַב יוֹתֵר.'],
    ['יֶלֶד שֶׁאוֹכֵל רַק פַּסְטָה בְּכָל הָאֲרוּחוֹת מְקַבֵּל אֶת כָּל רְכִיבֵי הַמָּזוֹן.', false, 'בְּפַסְטָה יֵשׁ בְּעִקָּר פַּחְמֵימוֹת. צָרִיךְ גַּם חֶלְבּוֹנִים, יְרָקוֹת וּפֵרוֹת.'],
    ['עַל חֲטִיף כָּתוּב "בָּרִיא וְטִבְעִי". אֵיךְ בּוֹדְקִים אִם זֶה נָכוֹן?', 'קוֹרְאִים אֶת הַתָּוִית הַתְּזוּנָתִית', ['מַאֲמִינִים לַפִּרְסֹמֶת', 'בּוֹדְקִים אֶת צֶבַע הָאֲרִיזָה', 'שׁוֹאֲלִים חָבֵר'], 'פִּרְסֹמֶת רוֹצָה לִמְכֹּר. בַּתָּוִית כְּתוּבִים הַנְּתוּנִים: כַּמָּה סֻכָּר, מֶלַח וְשֻׁמָּן יֵשׁ בַּמּוּצָר.'],
    ['מָה מֵאֵלֶּה הוּא דֵּעָה וְלֹא עֻבְדָּה?', 'שׁוֹקוֹלָד הוּא הַמַּאֲכָל הֲכִי טָעִים', ['בְּשׁוֹקוֹלָד יֵשׁ סֻכָּר', 'בְּלֶחֶם יֵשׁ פַּחְמֵימוֹת', 'בִּמְלָפְפוֹן יֵשׁ הַרְבֵּה מַיִם'], 'טַעַם הוּא עִנְיָן אִישִׁי. עֻבְדּוֹת אֶפְשָׁר לִבְדֹּק בִּמְדִידָה.'],
    ['לָמָּה שׁוֹטְפִים יָדַיִם לִפְנֵי הָאֹכֶל?', 'כְּדֵי לְהָסִיר חַיְדַּקִּים', ['כְּדֵי לְקָרֵר אֶת הַיָּדַיִם', 'כְּדֵי שֶׁהָאֹכֶל יִהְיֶה טָעִים', 'כְּדֵי לְהַרְטִיב אֶת הָאֹכֶל'], 'עַל הַיָּדַיִם יֵשׁ חַיְדַּקִּים שֶׁעֲלוּלִים לַעֲבֹר לַמָּזוֹן וְלִגְרֹם לְמַחֲלָה.'],
    ['בְּמוֹדֵל "הַצַּלַּחַת הַבְּרִיאָה", אֵיזֶה חֵלֶק מֵהַצַּלַּחַת מְמַלְּאִים בִּירָקוֹת וּבְפֵרוֹת?', 'חֲצִי', ['עֲשִׂירִית', 'כְּלוּם', 'אֶת כֻּלָּהּ'], 'בַּמּוֹדֵל חֲצִי מֵהַצַּלַּחַת הֵם יְרָקוֹת וּפֵרוֹת, וּבְעִקָּר יְרָקוֹת. הַשְּׁאָר מִתְחַלֵּק בֵּין דְּגָנִים לְבֵין מָזוֹן עֲשִׁיר בְּחֶלְבּוֹן.'],
    ['אֲרוּחַת בֹּקֶר נוֹתֶנֶת לַגּוּף אֶנֶרְגְּיָה לְהַתְחָלַת הַיּוֹם.', true, 'אַחֲרֵי לַיְלָה בְּלִי אֹכֶל, הַגּוּף וְהַמֹּחַ צְרִיכִים אֶנֶרְגְּיָה כְּדֵי לִלְמֹד וְלִפְעֹל.']
  ];

  // ---------- the tiles ----------
  (window.TROLL_PACKS = window.TROLL_PACKS || []).push({
    sub: 'sci', grade: 5,
    tiles: [
      { id: 'sci5metal', world: 'מִכְרֵה הַמַּתָּכוֹת', name: 'מַתָּכוֹת, חֳמָרִים וּמַשְׁאַבֵּי טֶבַע', icon: '⛏️', bld: 'towerSmall', hero: 'נְחֻשְׁתִּי', levels: [
        house('מָה מְיֻחָד בְּמַתָּכוֹת', 'מַתֶּכֶת מַבְרִיקָה, מוֹלִיכָה חֹם וְחַשְׁמַל, וְאֶפְשָׁר לְרַקֵּעַ אוֹתָהּ.', B.metal1,
          T([['הַתְּכוּנָה', 'בַּרְזֶל', 'נְחֹשֶׁת', 'עֵץ'], ['מוֹלִיךְ חַשְׁמַל', YES, YES, NO], ['מוֹלִיךְ חֹם', YES, YES, NO], ['נִמְשָׁךְ לְמַגְנֵט', YES, NO, NO]], [112, 62, 62, 62]), [circuitQ, condTable, heatTable, metalSort]),
        house('מַתֶּכֶת לְכָל מוּצָר', 'שׁוֹאֲלִים: אֵיזוֹ תְּכוּנָה הַמּוּצָר צָרִיךְ? לְפִיהָ בּוֹחֲרִים אֶת הַחֹמֶר.', B.metal2, null, [chooseMetal, useSort, workSort]),
        house('מַשְׁאַבֵּי טֶבַע', 'שׁוֹאֲלִים: מֵאֵיפֹה הַחֹמֶר מַגִּיעַ, וְהַאִם הוּא מִתְחַדֵּשׁ אוֹ נִגְמָר?', B.metal3, null, [renewSort, sourceSort]),
        house('פָּחוֹת פְּסֹלֶת', 'קֹדֶם מְנִיעָה, אַחַר כָּךְ שִׁמּוּשׁ חוֹזֵר, וְרַק בַּסּוֹף מִחְזוּר.', B.metal4, null, [wasteBars, wasteSort])
      ] },
      { id: 'sci5rock', world: 'הַר הַסְּלָעִים', name: 'סְלָעִים, קַרְקַע וְהַסְּבִיבָה', icon: '⛰️', bld: 'pyramid', hero: 'סַלְעִי', levels: [
        house('מְזַהִים סְלָעִים', 'בּוֹדְקִים צֶבַע, מִבְנֶה, קַשְׁיוּת וּתְגוּבָה לְחֻמְצָה.', B.rock1,
          T([['הַסֶּלַע', 'צֶבַע', 'מִבְנֶה', 'חֻמְצָה']].concat(ROCKS), [66, 78, 84, 72]), [rockTable, acidTable, scratch, rockFair]),
        house('מִסֶּלַע לְקַרְקַע', 'גַּרְגִּירִים גְּדוֹלִים: מַיִם עוֹבְרִים מַהֵר. גַּרְגִּירִים זְעִירִים: מַיִם נִשְׁאָרִים.', B.rock2, null, [percol, soilFair, soilSort]),
        house('הָאָדָם, הַסֶּלַע וְהַקַּרְקַע', 'לְכָל שִׁמּוּשׁ יֵשׁ תּוֹעֶלֶת וְיֵשׁ מְחִיר. מְחַפְּשִׂים פִּתְרוֹן שֶׁשּׁוֹמֵר עַל הַסְּבִיבָה.', B.rock3, null, [quarrySort, stoneUse, dustBars])
      ] },
      { id: 'sci5space', world: 'מִצְפֵּה הַכּוֹכָבִים', name: 'מַעֲרֶכֶת הַשֶּׁמֶשׁ וְחֵקֶר הֶחָלָל', icon: '🚀', bld: 'towerAlt', hero: 'כּוֹכָבִי', levels: [
        house('מַעֲרֶכֶת הַשֶּׁמֶשׁ', 'הַשֶּׁמֶשׁ בַּמֶּרְכָּז. שְׁמוֹנָה כּוֹכְבֵי לֶכֶת מַקִּיפִים אוֹתָהּ, כָּל אֶחָד בְּמַסְלוּל מִשֶּׁלּוֹ.', B.space1, null, [planetQ, yearTable]),
        house('יְמָמָה, חֹדֶשׁ וְשָׁנָה', 'יְמָמָה: סִבּוּב סְבִיב הַצִּיר. חֹדֶשׁ: הַקָּפַת הַיָּרֵחַ. שָׁנָה: הַקָּפָה סְבִיב הַשֶּׁמֶשׁ.', B.space2,
          T([['הַלּוּחַ', 'נִקְבָּע לְפִי', 'חֳדָשִׁים בְּשָׁנָה'], ['הַלּוּחַ הַכְּלָלִי', 'הַשֶּׁמֶשׁ', '12'], ['הַלּוּחַ הָעִבְרִי', 'הַיָּרֵחַ וְהַשֶּׁמֶשׁ', '12 אוֹ 13'], ['הַלּוּחַ הַמֻּסְלְמִי', 'הַיָּרֵחַ', '12']], [112, 100, 86]), [dayNight, cycleSort, cycleCalc]),
        house('חוֹקְרִים אֶת הֶחָלָל', 'טֶלֶסְקוֹפּ צוֹפֶה מֵרָחוֹק. לַוְיָן מַקִּיף. חֲלָלִית טָסָה אֶל הַיַּעַד.', B.space3, null, [toolSort, spaceYears])
      ] },
      { id: 'sci5tech', world: 'בֵּית הַמְּתַכְנְנִים', name: 'מְתַכְנְנִים, בּוֹנִים וּמְיַצְּרִים', icon: '🛠️', bld: 'houseAlt1', hero: 'שַׂרְטוּטִי', levels: [
        house('מִצֹּרֶךְ לְמוּצָר', 'צֹרֶךְ, דְּרִישׁוֹת, רַעְיוֹנוֹת, בְּחִירָה, אַבְטִיפּוּס, בְּדִיקָה וְשִׁפּוּר.', B.tech1, null, [stepsQ, protoTable, mustSort]),
        house('בַּיָּד אוֹ בְּמִפְעָל', 'יְדָנִי: לְאַט, מְעַט וּמְיֻחָד. תַּעֲשִׂיָּתִי: מַהֵר, הַרְבֵּה וְאָחִיד.', B.tech2, null, [prodTable, makeSort])
      ] },
      { id: 'sci5breath', world: 'מִגְדַּל הַנְּשִׁימָה', name: 'נְשִׁימָה וְרֵאוֹת בְּרִיאוֹת', icon: '🌬️', bld: 'castleSmallAlt', hero: 'נְשִׁימוֹן', levels: [
        house('הַדֶּרֶךְ שֶׁל הָאֲוִיר', 'אַף, קָנֶה, סִמְפּוֹנוֹת, רֵאוֹת. בָּרֵאוֹת הַחַמְצָן עוֹבֵר אֶל הַדָּם.', B.breath1, null, [lungQ, phaseQ]),
        house('קֶצֶב הַנְּשִׁימָה', 'בְּמַאֲמָץ הַגּוּף צָרִיךְ יוֹתֵר חַמְצָן, וְלָכֵן נוֹשְׁמִים מַהֵר יוֹתֵר.', B.breath2,
          T([['הַגַּז', 'בָּאֲוִיר שֶׁשּׁוֹאֲפִים', 'בָּאֲוִיר שֶׁנּוֹשְׁפִים'], ['חַמְצָן', '21%', 'בְּעֵרֶךְ 16%'], ['פַּחְמָן דּוּ־חַמְצָנִי', 'כִּמְעַט 0%', 'בְּעֵרֶךְ 4%'], ['חַנְקָן', '78%', '78%']], [96, 100, 104]), [rateBars, breathOdd, breathFair]),
        house('רֵאוֹת בְּרִיאוֹת', 'אֲוִיר נָקִי וּפְעִילוּת גּוּפָנִית שׁוֹמְרִים עַל הָרֵאוֹת. עָשָׁן פּוֹגֵעַ בָּהֶן.', B.breath3, null, [airBars, lungSort])
      ] },
      { id: 'sci5food', world: 'מִטְבַּח הָאֶנֶרְגְּיָה', name: 'מָזוֹן, עִכּוּל וּתְזוּנָה נְבוֹנָה', icon: '🍎', bld: 'house2', hero: 'תַּפּוּחִי', levels: [
        house('רְכִיבֵי הַמָּזוֹן', 'פַּחְמֵימוֹת וְשֻׁמָּנִים לְאֶנֶרְגְּיָה, חֶלְבּוֹנִים לִבְנִיָּה, וִיטָמִינִים וּמִינֵרָלִים לִבְרִיאוּת.', B.food1,
          T([['גְּרָם בְּ־100 גְּרָם', 'לֶחֶם', 'גְּבִינָה', 'מְלָפְפוֹן'], ['פַּחְמֵימוֹת', 48, 4, 3], ['חֶלְבּוֹנִים', 9, 9, 1], ['שֻׁמָּנִים', 2, 5, 0], ['מַיִם', 37, 80, 95]], [104, 58, 66, 72]), [nutSort, labelTable, foodTest]),
        house('מַסַּע הָעִכּוּל', 'פֶּה, וֵשֶׁט, קֵבָה, מְעִי דַּק, מְעִי גַּס. הַמָּזוֹן מִתְפָּרֵק וְנִסְפָּג אֶל הַדָּם.', B.food2, null, [gutQ, organSort, gutOrder]),
        house('תְּזוּנָה נְבוֹנָה', 'אוֹכְלִים מְגֻוָּן, קוֹרְאִים תָּוִיּוֹת, וְלֹא זוֹרְקִים מָזוֹן טוֹב.', B.food3, null, [menuTable, expiry, keepSort, lossBars, foodFair])
      ] }
    ]
  });
})();
