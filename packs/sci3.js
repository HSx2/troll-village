// Science, grade 3. Built from the research of the Ministry's 2026-27 content specification (docs/research/new/science-grade-3.md, local).
// Every house mixes a bank of questions (the arrays B below) with exercises made by code: drawings, tables with changing numbers, sorting, fair tests.
// The numbers of the tables are made up for practice; they are not measurements.
(function () {
  'use strict';
  var INK = '#3b2a55', RED = '#e11d48', BLUE = '#3aa0ff';
  function f1(x) { return Math.round(x * 10) / 10; }
  function S(w, h, body) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '">' + body + '</svg>'; }
  function txt(x, y, s, size, col) { return '<text x="' + f1(x) + '" y="' + f1(y) + '" font-size="' + (size || 16) + '" font-weight="700" font-family="sans-serif" text-anchor="middle" dominant-baseline="central" fill="' + (col || INK) + '">' + s + '</text>'; }
  function rect(x, y, w, h, fill, stroke, sw, rx) { return '<rect x="' + f1(x) + '" y="' + f1(y) + '" width="' + f1(w) + '" height="' + f1(h) + '" rx="' + (rx || 0) + '" fill="' + (fill || 'none') + '" stroke="' + (stroke || 'none') + '" stroke-width="' + (sw || 0) + '"/>'; }
  function line(x1, y1, x2, y2, col, w) { return '<line x1="' + f1(x1) + '" y1="' + f1(y1) + '" x2="' + f1(x2) + '" y2="' + f1(y2) + '" stroke="' + (col || INK) + '" stroke-width="' + (w || 2) + '" stroke-linecap="round"/>'; }
  function path(d, fill, stroke, w, more) { return '<path d="' + d + '" fill="' + (fill || 'none') + '" stroke="' + (stroke || INK) + '" stroke-width="' + (w == null ? 3 : w) + '" stroke-linejoin="round" stroke-linecap="round"' + (more || '') + '/>'; }
  function ell(x, y, rx, ry, fill, stroke, sw, more) { return '<ellipse cx="' + f1(x) + '" cy="' + f1(y) + '" rx="' + f1(rx) + '" ry="' + f1(ry) + '" fill="' + (fill || 'none') + '" stroke="' + (stroke || 'none') + '" stroke-width="' + (sw || 0) + '"' + (more || '') + '/>'; }
  function circ(x, y, r, fill, stroke, sw, more) { return ell(x, y, r, r, fill, stroke, sw, more); }
  function plain(s) { return String(s).replace(/[\u0591-\u05C7]/g, ''); }
  // the paints of the drawings: one light from the top left, a lighter top and a darker underside
  var DEFS = (function () {
    function lg(id, a, b) { return '<linearGradient id="s3' + id + '" x1="0" y1="0" x2="0.3" y2="1"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient>'; }
    function rg(id, a, b, c) { return '<radialGradient id="s3' + id + '" cx="0.38" cy="0.32" r="0.8"><stop offset="0" stop-color="' + a + '"/><stop offset="0.55" stop-color="' + b + '"/><stop offset="1" stop-color="' + c + '"/></radialGradient>'; }
    return '<defs>' + rg('yl', '#fffbd1', '#ffe066', '#ffb72b') + rg('gl', '#ffffff', '#e8f3fb', '#bcd6ea') + lg('bat', '#74dba0', '#1f9d63') + lg('cu', '#ffe3a1', '#dd8f24') + rg('red', '#ff9db0', '#ef3f63', '#b81239') +
      lg('wat', '#c9ebff', '#63b6ff') + lg('leaf', '#b3ec8d', '#37a545') + lg('soil', '#efdcc0', '#cfae84') + lg('pot', '#ffbe98', '#d9602f') + lg('wax', '#fffef6', '#ecdcae') + rg('fl', '#fffbc4', '#ffb52e', '#ff6427') +
      lg('gy', '#fafaff', '#a5a3b8') + rg('pk', '#ffe3f0', '#ff9ccb', '#f0559f') + rg('pu', '#f1e3ff', '#c198ff', '#8b55e6') + rg('wh', '#ffffff', '#f6f3ff', '#d9d3ee') + rg('or', '#ffe9c2', '#ffb347', '#f27d16') +
      '<radialGradient id="s3glow" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#fff27a" stop-opacity="0.95"/><stop offset="1" stop-color="#fff27a" stop-opacity="0"/></radialGradient></defs>';
  })();
  function SD(w, h, body) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '">' + DEFS + body + '</svg>'; }
  function U(id) { return 'url(#s3' + id + ')'; }
  function gloss(x, y, rx, ry, op) { return ell(x, y, rx, ry, '#ffffff', 'none', 0, ' opacity="' + (op || 0.6) + '"'); }
  function shade(x, y, rx) { return ell(x, y, rx, rx * 0.22, INK, 'none', 0, ' opacity="0.16"'); }
  function ring(x, y, rx, ry) { return ell(x, y, rx, ry, 'none', RED, 3.5, ' stroke-dasharray="7 5"'); }
  function arrow(x1, y1, x2, y2, col) { // an arrow that points at (x2, y2)
    var a = Math.atan2(y2 - y1, x2 - x1), h = 11;
    return path('M' + f1(x1) + ',' + f1(y1) + ' L' + f1(x2) + ',' + f1(y2) + ' M' + f1(x2 - h * Math.cos(a - 0.5)) + ',' + f1(y2 - h * Math.sin(a - 0.5)) + ' L' + f1(x2) + ',' + f1(y2) + ' L' + f1(x2 - h * Math.cos(a + 0.5)) + ',' + f1(y2 - h * Math.sin(a + 0.5)), 'none', col || RED, 4.5);
  }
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
    var out = [ans]; cands.concat([ans + 2, ans - 2, ans + 1, ans + 5, ans + 10]).forEach(function (c) { if (out.length < 4 && c >= 0 && c === Math.round(c) && out.indexOf(c) < 0) out.push(c); }); return out;
  }
  // a picture next to the question when its subject has one; never when it would give the answer away
  var PIC = [['מגנט', '🧲'], ['נר', '🕯️'], ['מדורה', '🔥'], ['סוללה', '🔋'], ['נורה', '💡'], ['פנס', '🔦'], ['שקע', '🔌'], ['תקע', '🔌'], ['סיר', '🍲'], ['מחבת', '🍳'], ['חלון', '🪟'], ['אופנים', '🚲'], ['אוטובוס', '🚌'], ['מכונית', '🚗'], ['עץ', '🌳'], ['זרע', '🌰'], ['פרח', '🌸'], ['דבורה', '🐝'], ['דבורים', '🐝'], ['צפור', '🐦'], ['צפורים', '🐦'], ['קקטוס', '🌵'], ['גזר', '🥕'], ['עגבניה', '🍅'], ['זיתים', '🫒'], ['ענבים', '🍇'], ['חטה', '🌾'], ['כתנה', '👕'], ['בקבוק', '🧴'], ['מטאטא', '🧹'], ['מטריה', '☂️'], ['טלפון', '📱'], ['מאורר', '🌀'], ['חממה', '🏡'], ['גשם', '🌧️'], ['שמש', '☀️'], ['מלח', '🧂'], ['תה', '🍵'], ['מסננת', '🥣'], ['מספרים', '✂️'], ['מפתח', '🔑'], ['כפית', '🥄'], ['מקרר', '🧊'], ['קומקום', '🫖'], ['פח', '🗑️']];
  function picOf(t, a) {
    t = plain(t); a = plain(a || ''); var hit = PIC.filter(function (p) { return new RegExp('(^|[^א-ת])[והבלכמש]{0,2}' + p[0] + '(?![א-ת])').test(t); });
    return hit.length === 1 && a.indexOf(hit[0][0]) < 0 ? hit[0][1] : null;
  }
  // an item of a bank: [question, answer, [wrong answers], explanation, 1 when it is about the table]; a statement: [text, true / false, explanation]; steps in order: [question, [steps], explanation]
  function item(r, K, b, tab, tip, draw) {
    var o, ex;
    if (typeof b[1] === 'boolean') { o = { text: b[0], tip: tip, ex: [{ say: b[2] }] }; if (/הַטַּבְלָה|הַצִּיּוּר/.test(b[0])) o.svg = tab; else o.pic = picOf(b[0]); return TF(r, K, o, b[1]); }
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
  // thinking like a scientist. A question that an experiment can answer, or not: L: [[question, 1 when scientific], …]
  function sciQ(L) {
    return function (r, K, tip) {
      var x = K.pick(r, L);
      return Q(r, K, { text: x[0] + ' הַאִם זוֹ שְׁאֵלָה מַדָּעִית?', answer: x[1] ? YES : NO, options: [YES, NO], keep: true, tip: tip, ex: [{ say: x[1] ? 'אֶפְשָׁר לִבְדֹּק אֶת זֶה בְּנִסּוּי אוֹ בְּתַצְפִּית, לָכֵן זוֹ שְׁאֵלָה מַדָּעִית.' : 'זוֹ שְׁאֵלָה שֶׁל טַעַם אוֹ שֶׁל דֵּעָה. נִסּוּי לֹא יָכוֹל לַעֲנוֹת עָלֶיהָ.' }] });
    };
  }
  // a guess before the test, what was seen, and what is learned from it: L: [[sentence, 0 guess / 1 result / 2 conclusion], …]
  var HRC = ['הַשְׁעָרָה', 'תּוֹצָאָה', 'מַסְקָנָה'], HRW = ['הַשְׁעָרָה אוֹמְרִים לִפְנֵי הַנִּסּוּי: מָה חוֹשְׁבִים שֶׁיִּקְרֶה.', 'תּוֹצָאָה הִיא מָה שֶׁרָאוּ אוֹ מָדְדוּ בַּנִּסּוּי.', 'מַסְקָנָה הִיא מָה שֶׁלּוֹמְדִים מֵהַתּוֹצָאוֹת.'];
  function thinkQ(L) {
    return function (r, K, tip) {
      var x = K.pick(r, L);
      return Q(r, K, { text: x[0] + ' מָה זֶה?', answer: HRC[x[1]], options: HRC.slice(), keep: true, tip: tip, ex: [{ say: HRW[x[1]] }] });
    };
  }
  var LET = ['א', 'ב', 'ג', 'ד'], YES = 'כֵּן', NO = 'לֹא', X3 = [245, 150, 55];

  // ---------- drawings ----------
  // three glasses after stirring. st: 0 the material dissolved, 1 it sank, 2 it floats
  function glasses(st, mark) {
    var s = '';
    X3.forEach(function (x, i) {
      var k, g = '';
      s += shade(x, 131, 30) + path('M' + (x - 25) + ',52 L' + (x - 21) + ',126 H' + (x + 21) + ' L' + (x + 25) + ',52 Z', U('wat'), 'none', 0, ' opacity="0.85"');
      if (st[i] === 1) for (k = 0; k < 9; k++) g += circ(x - 16 + (k % 5) * 8 + (k > 4 ? 4 : 0), k > 4 ? 114 : 121, 3.6, '#d9a441', INK, 1.2);
      if (st[i] === 2) for (k = 0; k < 5; k++) g += rect(x - 21 + k * 9, 47 + (k % 2) * 2, 7, 7, '#e9c58c', INK, 1.4, 2);
      s += g + path('M' + (x - 29) + ',26 L' + (x - 22) + ',128 H' + (x + 22) + ' L' + (x + 29) + ',26', 'rgba(255,255,255,0.25)', mark === i ? RED : INK, mark === i ? 4.5 : 3);
      s += path('M' + (x - 21) + ',36 L' + (x - 17) + ',104', 'none', '#ffffff', 4, ' opacity="0.7"') + txt(x, 148, LET[i], 17, mark === i ? RED : INK);
    });
    return SD(300, 160, s);
  }
  // an electric circuit: a battery, a bulb, a switch (sw: 1 closed, 0 open, null none), a place to test a thing (obj: [name, paint]) or a missing wire (gap)
  function wire(d) { return path(d, 'none', INK, 8) + path(d, 'none', '#f3a63b', 4); }
  function circuit(o) {
    var s = '', slot = o.obj || o.gap;
    s += wire('M140,62 H52 Q40,62 40,74 V' + (slot ? 84 : 128) + (slot ? '' : ' Q40,140 52,140 H112')) + (slot ? wire('M40,118 V128 Q40,140 52,140 H112') : '');
    s += wire('M198,140 H248 Q260,140 260,128 V' + (o.sw == null ? 74 : 118) + (o.sw == null ? ' Q260,62 248,62 H160' : '')) + (o.sw == null ? '' : wire('M260,84 V74 Q260,62 248,62 H160'));
    if (o.sw != null) {
      s += rect(246, 76, 28, 50, '#efeaf8', INK, 2.5, 8) + (o.sw ? line(260, 118, 260, 84, INK, 9) + line(260, 118, 260, 84, '#c9c7d6', 4.5) : line(260, 118, 236, 88, INK, 9) + line(260, 118, 236, 88, '#c9c7d6', 4.5));
      s += circ(260, 84, 5, U('gy'), INK, 2) + circ(260, 118, 5, U('gy'), INK, 2);
    }
    if (o.gap) s += circ(40, 84, 4.5, U('cu'), INK, 2) + circ(40, 118, 4.5, U('cu'), INK, 2);
    if (o.obj) s += rect(29, 86, 22, 30, o.obj[1], INK, 3, 6) + gloss(36, 93, 3, 5, 0.55) + rect(33, 80, 14, 8, U('gy'), INK, 2, 2) + rect(33, 114, 14, 8, U('gy'), INK, 2, 2) + txt(100, 101, o.obj[0], 15);
    if (!o.noBat) s += shade(152, 158, 44) + rect(112, 126, 78, 28, U('bat'), INK, 3, 7) + rect(190, 133, 8, 14, U('cu'), INK, 2.5, 2) + rect(119, 130, 62, 5, '#ffffff', 'none', 0, 3).replace('/>', ' opacity="0.4"/>') + txt(176, 141, '+', 19, '#ffffff') + txt(127, 140, '−', 19, '#ffffff');
    else s += circ(112, 140, 4.5, U('cu'), INK, 2) + circ(198, 140, 4.5, U('cu'), INK, 2);
    if (!o.noBulb) {
      if (o.lit) s += circ(150, 32, 31, U('glow')) + [[112, 16, 104, 11], [188, 16, 196, 11], [108, 40, 99, 42], [192, 40, 201, 42]].map(function (p) { return line(p[0], p[1], p[2], p[3], '#ffb72b', 3.5); }).join('');
      s += rect(141, 50, 18, 15, U('gy'), INK, 2.5, 3) + line(142, 56, 158, 56, INK, 1.5) + circ(150, 31, 21, U(o.lit ? 'yl' : 'gl'), INK, 3) + path('M143,48 q2,-17 7,-17 q5,0 7,17', 'none', o.lit ? '#f27d16' : INK, 2) + gloss(142, 23, 5, 8, 0.8);
    } else s += circ(140, 62, 4.5, U('cu'), INK, 2) + circ(160, 62, 4.5, U('cu'), INK, 2);
    if (o.mark === 'bat') s += ring(154, 140, 56, 23);
    if (o.mark === 'bulb') s += ring(150, 36, 33, 33);
    if (o.mark === 'sw') s += ring(260, 101, 24, 34);
    if (o.mark === 'wire') s += ring(86, 62, 36, 13);
    if (o.mark === 'slot') s += ring(40, 101, 22, 30);
    return SD(300, 172, s);
  }
  // three candles under jars. sz: the size of every jar (1-3), out: the candles that went out, mark: the jar to point at
  function jars(sz, out, mark) {
    var s = line(10, 132, 290, 132, INK, 3);
    X3.forEach(function (x, i) {
      var w = 34 + 14 * sz[i], h = 54 + 22 * sz[i], t = 132 - h;
      s += rect(x - 7, 98, 14, 34, U('wax'), INK, 2.5, 3) + line(x, 98, x, 92, INK, 2);
      s += out && out[i] ? path('M' + x + ',88 q-6,-6 0,-12 q6,-6 0,-12', 'none', '#9a96a8', 3) : path('M' + x + ',70 q10,12 0,22 q-10,-10 0,-22 Z', U('fl'), '#e8590c', 1.5);
      s += path('M' + (x - w / 2) + ',132 V' + (t + 12) + ' Q' + (x - w / 2) + ',' + t + ' ' + (x - w / 2 + 12) + ',' + t + ' H' + (x + w / 2 - 12) + ' Q' + (x + w / 2) + ',' + t + ' ' + (x + w / 2) + ',' + (t + 12) + ' V132', 'rgba(170,215,255,0.28)', mark === i ? RED : '#5f93bd', mark === i ? 4.5 : 3);
      s += path('M' + (x - w / 2 + 7) + ',' + (t + 16) + ' V' + (t + 16 + h * 0.4), 'none', '#ffffff', 4, ' opacity="0.75"') + txt(x, 149, LET[i], 17, mark === i ? RED : INK);
    });
    return SD(300, 162, s);
  }
  // a plant with its organs; mark: the organ a red arrow points at
  var ORG = ['שֹׁרֶשׁ', 'גִּבְעוֹל', 'עָלֶה', 'פֶּרַח', 'פְּרִי'];
  function plant(mark) {
    var s = path('M40,128 Q150,116 260,128 V172 H40 Z', U('soil'), 'none', 0), A = [[236, 158, 186, 150], [84, 58, 140, 62], [52, 66, 96, 88], [216, 18, 172, 28], [262, 42, 220, 60]];
    s += path('M150,126 C148,140 140,150 122,160 M150,128 C152,142 160,152 180,162 M150,128 V166 M146,138 L130,142 M154,140 L170,142', 'none', '#7a4a22', 4);
    s += path('M150,128 C147,104 153,74 150,46', 'none', INK, 9) + path('M150,128 C147,104 153,74 150,46', 'none', '#49b653', 5);
    s += path('M150,74 C164,70 178,68 192,66', 'none', INK, 6) + path('M150,74 C164,70 178,68 192,66', 'none', '#49b653', 3);
    s += path('M149,104 q-30,-30 -58,-10 q30,22 58,10 Z', U('leaf'), INK, 2.5) + path('M149,104 q-28,-10 -50,-9', 'none', '#2e8b3d', 1.5);
    s += path('M151,112 q32,-26 58,-4 q-32,18 -58,4 Z', U('leaf'), INK, 2.5) + path('M151,112 q28,-8 50,-4', 'none', '#2e8b3d', 1.5);
    s += [0, 1, 2, 3, 4].map(function (k) { var a = k * 1.2566 - 1.5708; return circ(150 + 13 * Math.cos(a), 32 + 13 * Math.sin(a), 9.5, U('pk'), INK, 2); }).join('') + circ(150, 32, 7.5, U('yl'), INK, 2);
    s += circ(203, 66, 12.5, U('red'), INK, 2.5) + gloss(198, 61, 3.5, 4.5, 0.7) + path('M196,55 q7,-7 14,0', 'none', '#2e8b3d', 3);
    if (mark != null) s += arrow(A[mark][0], A[mark][1], A[mark][2], A[mark][3]);
    return SD(300, 176, s);
  }
  // the life of a plant, from right to left and round again. hide: the step that is a question mark, hi: the step to mark
  var CYC = ['נְבִיטָה', 'צְמִיחָה', 'פְּרִיחָה', 'פֵּרוֹת', 'הֲפָצָה'];
  function cycle(hide, hi) {
    var X = [262, 206, 150, 94, 38], s = '';
    function pic(k, x) {
      if (k === 0) return ell(x - 4, 60, 9, 6.5, '#b9824a', INK, 2) + path('M' + (x + 2) + ',56 q8,-4 6,-14 M' + (x + 8) + ',42 q-8,-2 -9,5', 'none', '#49b653', 3);
      if (k === 1) return path('M' + x + ',66 V42', 'none', '#49b653', 4) + path('M' + x + ',56 q-14,-10 -18,2 q10,6 18,-2 Z M' + x + ',50 q14,-10 18,2 q-10,6 -18,-2 Z', U('leaf'), INK, 1.8);
      if (k === 2) return path('M' + x + ',68 V50', 'none', '#49b653', 4) + [0, 1, 2, 3, 4].map(function (j) { var a = j * 1.2566 - 1.5708; return circ(x + 9 * Math.cos(a), 44 + 9 * Math.sin(a), 6.5, U('pk'), INK, 1.6); }).join('') + circ(x, 44, 5, U('yl'), INK, 1.6);
      if (k === 3) return circ(x, 54, 13, U('red'), INK, 2.2) + gloss(x - 5, 49, 3.5, 4.5, 0.7) + path('M' + (x - 7) + ',42 q7,-7 14,0', 'none', '#2e8b3d', 3);
      return [[-12, 60], [2, 48], [13, 62]].map(function (p) { return ell(x + p[0], p[1], 3.5, 2.5, '#b9824a', INK, 1.4) + path('M' + (x + p[0]) + ',' + (p[1] - 2) + ' v-9 m0,0 l-5,-4 m5,4 l5,-4 m-5,4 v-5', 'none', '#8a8199', 1.6); }).join('');
    }
    X.forEach(function (x, k) {
      s += rect(x - 25, 30, 50, 44, hi === k ? '#ffe08a' : '#ffffff', hi === k ? RED : INK, hi === k ? 3.5 : 2.2, 10) + (hide === k ? txt(x, 53, '?', 28, RED) : pic(k, x)) + txt(x, 87, hide === k ? '?' : CYC[k], 13, hide === k ? RED : INK);
      if (k < 4) s += path('M' + (x - 28) + ',52 h-2 M' + (x - 26) + ',47 l-5,5 l5,5', 'none', INK, 2.5);
    });
    s += path('M38,98 V112 Q38,120 46,120 H254 Q262,120 262,112 V100 M256,106 L262,99 L268,106', 'none', '#8a8199', 2.8) + txt(150, 12, 'מַחֲזוֹר הַחַיִּים שֶׁל צֶמַח', 13, '#6b5a8a');
    return SD(300, 128, s);
  }
  // one flower from above. kind: 0 four petals like a cross, 1 like a butterfly, 2 six narrow petals; c: the paint
  function flower(kind, c) {
    var s = path('M75,70 C73,92 78,104 75,120', 'none', INK, 8) + path('M75,70 C73,92 78,104 75,120', 'none', '#49b653', 4.5) + path('M76,104 q22,-16 34,-4 q-18,12 -34,4 Z', U('leaf'), INK, 2), k, a;
    if (kind === 0) {
      for (k = 0; k < 4; k++) { a = k * 90 + 45; s += '<g transform="rotate(' + a + ' 75 52)">' + ell(75, 34, 4.5, 11, U('leaf'), INK, 1.6) + '</g>'; }
      for (k = 0; k < 4; k++) s += '<g transform="rotate(' + k * 90 + ' 75 52)">' + ell(75, 29, 12.5, 21, U(c), INK, 2.5) + '</g>';
      s += circ(75, 52, 7.5, U('yl'), INK, 2);
    } else if (kind === 1) {
      s += path('M75,60 C36,56 34,14 66,9 Q75,17 84,9 C116,14 114,56 75,60 Z', U(c), INK, 2.5) + path('M75,56 V24 M66,50 Q62,36 64,24 M84,50 Q88,36 86,24', 'none', INK, 1.3, ' opacity="0.35"');
      s += path('M67,64 Q64,90 75,95 Q86,90 83,64 Q75,70 67,64 Z', U('pu'), INK, 2.5) + path('M75,72 V91', 'none', INK, 1.3, ' opacity="0.4"');
      s += '<g transform="rotate(38 58 68)">' + ell(58, 68, 9, 16, U(c), INK, 2.5) + '</g><g transform="rotate(-38 92 68)">' + ell(92, 68, 9, 16, U(c), INK, 2.5) + '</g>';
    } else {
      for (k = 0; k < 6; k++) s += '<g transform="rotate(' + k * 60 + ' 75 52)">' + ell(75, 28, 7.5, 21, U(c), INK, 2.2) + '</g>';
      s += circ(75, 52, 7, U('yl'), INK, 2);
    }
    return SD(150, 124, s);
  }
  // two bins of thrown bottles, before and after; n: how many bottles in every bin (up to 15)
  function bins(n, names, mark) {
    var s = '';
    [222, 78].forEach(function (x, i) {
      var k, bx, by;
      s += shade(x, 136, 52) + rect(x - 56, 38, 112, 92, 'rgba(214,236,255,0.55)', mark === i ? RED : INK, mark === i ? 4.5 : 3, 12) + path('M' + (x - 46) + ',48 V118', 'none', '#ffffff', 5, ' opacity="0.8"');
      for (k = 0; k < n[i]; k++) {
        bx = x - 40 + (k % 5) * 20; by = 104 - Math.floor(k / 5) * 26;
        s += rect(bx - 6, by, 12, 20, U('wat'), INK, 1.6, 4) + rect(bx - 3, by - 6, 6, 7, U('red'), INK, 1.4, 2) + path('M' + (bx - 3) + ',' + (by + 4) + ' V' + (by + 14), 'none', '#ffffff', 2, ' opacity="0.8"');
      }
      s += txt(x, 22, names[i], 15, mark === i ? RED : INK);
    });
    return SD(300, 144, s);
  }
  // three cups, a piece of cloth over every cup, after a cup of water was poured on the cloth. lv: 0 no water went through, 1 a little, 2 a lot
  function cloths(lv, mark) {
    var s = '', C = ['pk', 'pu', 'or'], H = [0, 20, 58];
    X3.forEach(function (x, i) {
      var h = H[lv[i]], y = 126 - h, w = 21 + h * 4 / 74;
      s += shade(x, 131, 30);
      if (h) s += path('M' + f1(x - w) + ',' + y + ' L' + (x - 21) + ',126 H' + (x + 21) + ' L' + f1(x + w) + ',' + y + ' Z', U('wat'), 'none', 0, ' opacity="0.85"');
      s += path('M' + (x - 26) + ',44 L' + (x - 22) + ',128 H' + (x + 22) + ' L' + (x + 26) + ',44', 'rgba(255,255,255,0.25)', mark === i ? RED : INK, mark === i ? 4.5 : 3) + path('M' + (x - 19) + ',60 L' + (x - 17) + ',108', 'none', '#ffffff', 4, ' opacity="0.7"');
      s += path('M' + (x - 36) + ',36 Q' + x + ',50 ' + (x + 36) + ',36 L' + (x + 36) + ',28 Q' + x + ',40 ' + (x - 36) + ',28 Z', U(C[i]), INK, 2.5) + path('M' + (x - 30) + ',33 Q' + x + ',44 ' + (x + 30) + ',33', 'none', '#ffffff', 1.6, ' opacity="0.6"');
      s += txt(x, 148, 'בַּד ' + LET[i], 15, mark === i ? RED : INK);
    });
    return SD(300, 160, s);
  }
  // two sticky cards that stood in two streets; P: the places of the grains on every card
  function cards(P, names, mark) {
    var s = '';
    [222, 78].forEach(function (x, i) {
      s += shade(x, 134, 50) + rect(x - 56, 40, 112, 88, '#fffdf2', mark === i ? RED : INK, mark === i ? 4.5 : 3, 12) + path('M' + (x - 46) + ',50 H' + (x + 20), 'none', '#ffffff', 5) + rect(x - 50, 46, 100, 76, 'rgba(255,226,140,0.28)', 'none', 0, 9);
      P[i].forEach(function (c) { s += circ(x - 40 + (c % 5) * 20 + (c * 13) % 7 - 3, 60 + Math.floor(c / 5) * 24 + (c * 5) % 5 - 2, 3 + ((c * 7) % 4) * 0.7, '#3b3648', INK, 1); });
      s += txt(x, 20, names[i], 15, mark === i ? RED : INK);
    });
    return SD(300, 142, s);
  }
  // two flower pots and a ruler between them. h: the height of every plant in centimetres (0-14), dry: this plant wilted
  function pots(h, names, dry, mark) {
    var s = line(10, 150, 290, 150, INK, 3) + rect(139, 14, 22, 136, '#fff6cf', INK, 2.2, 4), k;
    for (k = 0; k <= 14; k += 2) s += line(139, 118 - k * 7, k % 4 ? 145 : 148, 118 - k * 7, INK, 1.8) + (k % 4 ? '' : txt(154.5, 118 - k * 7, k, 11));
    [222, 78].forEach(function (x, i) {
      var top = 118 - h[i] * 7, y, d = dry && dry[i], g = d ? '#b9a26a' : '#49b653';
      s += shade(x, 151, 30);
      s += path('M' + x + ',118 V' + top, 'none', INK, 7) + path('M' + x + ',118 V' + top, 'none', g, 4);
      for (y = 108, k = 0; y > top + 4; y -= 14, k++) s += path(d ? 'M' + x + ',' + y + (k % 2 ? ' q14,2 16,14 q-12,-2 -16,-14 Z' : ' q-14,2 -16,14 q12,-2 16,-14 Z') : 'M' + x + ',' + y + (k % 2 ? ' q16,-12 22,-1 q-12,7 -22,1 Z' : ' q-16,-12 -22,-1 q12,7 22,1 Z'), d ? '#d8c58c' : U('leaf'), INK, 1.8);
      s += path('M' + (x - 26) + ',118 H' + (x + 26) + ' L' + (x + 19) + ',150 H' + (x - 19) + ' Z', U('pot'), INK, 3) + rect(x - 29, 112, 58, 10, U('pot'), INK, 3, 4) + gloss(x - 14, 132, 3, 9, 0.4);
      if (mark === i) s += line(x, top, 150, top, RED, 2.5).replace('/>', ' stroke-dasharray="5 4"/>') + circ(x, top, 4, RED);
      s += txt(x, 165, names[i], 14, mark === i ? RED : INK);
    });
    return SD(300, 176, s);
  }

  // ---------- materials ----------
  function glassQ(r, K, tip) {
    var st = K.shuffle(r, [0, 1, 2]), t = K.ri(r, 0, 2), z = st.indexOf(t);
    return Q(r, K, { text: ['בְּאֵיזוֹ כּוֹס הַחֹמֶר הִתְמוֹסֵס בַּמַּיִם?', 'בְּאֵיזוֹ כּוֹס הַחֹמֶר שָׁקַע וְלֹא הִתְמוֹסֵס?', 'בְּאֵיזוֹ כּוֹס הַחֹמֶר צָף עַל הַמַּיִם?'][t], svg: glasses(st), answer: LET[z], options: ['א', 'ב', 'ג'], keep: true, tip: tip,
      ex: [{ say: ['חֹמֶר שֶׁהִתְמוֹסֵס מִתְפַּזֵּר בַּמַּיִם, וְלֹא רוֹאִים אוֹתוֹ.', 'רוֹאִים גַּרְגִּירִים בַּתַּחְתִּית. הַחֹמֶר שָׁקַע וְלֹא הִתְמוֹסֵס.', 'רוֹאִים חֲתִיכוֹת עַל פְּנֵי הַמַּיִם. הַחֹמֶר צָף.'][t], svg: glasses(st, z) }] });
  }
  function dissolveTab(r, K, tip) {
    var Y = [['מֶלַח', 'לֹא רוֹאִים גַּרְגִּירִים'], ['סֻכָּר', 'לֹא רוֹאִים גַּרְגִּירִים']], N = [['חוֹל', 'שָׁקַע לַתַּחְתִּית'], ['חָצָץ', 'שָׁקַע לַתַּחְתִּית'], ['אַבְקַת בַּרְזֶל', 'שָׁקְעָה לַתַּחְתִּית'], ['שֶׁמֶן', 'צָף עַל הַמַּיִם'], ['נְסֹרֶת', 'צָפָה עַל הַמַּיִם']], one = r() < 0.5, ok, rows, i, W = [116, 180];
    ok = K.pick(r, one ? N : Y); rows = K.shuffle(r, [ok].concat(one ? Y : K.sample(r, N, 2))); i = rows.indexOf(ok) + 1;
    rows = [['הַחֹמֶר', 'אַחֲרֵי עִרְבּוּב בַּמַּיִם']].concat(rows);
    return Q(r, K, { text: one ? 'אֵיזֶה חֹמֶר לֹא הִתְמוֹסֵס בַּמַּיִם?' : 'אֵיזֶה חֹמֶר הִתְמוֹסֵס בַּמַּיִם?', svg: T(rows, W), answer: ok[0], options: rows.slice(1).map(function (x) { return x[0]; }), tip: tip, ex: [{ say: one ? 'עֲדַיִן רוֹאִים אֶת הַחֹמֶר, לָכֵן הוּא לֹא הִתְמוֹסֵס.' : 'כְּשֶׁחֹמֶר מִתְמוֹסֵס הוּא מִתְפַּזֵּר בַּמַּיִם וְלֹא רוֹאִים אוֹתוֹ.', svg: T(rows, W, [i + ',1']) }] });
  }
  function solRole(r, K, tip) {
    var x = K.pick(r, ['מֶלַח', 'סֻכָּר']), t = K.ri(r, 0, 2), n = K.ri(r, 1, 4), a = t === 0 ? x : t === 1 ? 'מַיִם' : 'תְּמִסָּה';
    return Q(r, K, { text: 'עִרְבְּבוּ ' + (n === 1 ? 'כַּפִּית ' : n + ' כַּפִּיּוֹת ') + x + ' בְּמַיִם, וְהַכֹּל הִתְמוֹסֵס. ' + ['מִי הַמּוּמָס?', 'מִי הַמֵּמֵס?', 'אֵיךְ קוֹרְאִים לַתַּעֲרֹבֶת?'][t], answer: a, options: t === 2 ? ['תְּמִסָּה', 'אֵפֶר', 'מִשְׁקָע'] : [x, 'מַיִם', 'כַּפִּית'], tip: tip, ex: [{ say: 'הַמּוּמָס (' + x + ') מִתְפַּזֵּר בְּתוֹךְ הַמֵּמֵס (מַיִם), וְיַחַד הֵם תְּמִסָּה.' }] });
  }
  var MAG = ['נִמְשָׁךְ לְמַגְנֵט', 'לֹא נִמְשָׁךְ לְמַגְנֵט'];
  var magnetSort = sorting('מָה יִקְרֶה לְיַד מַגְנֵט?', [['מַסְמֵר בַּרְזֶל', '🔩', 0], ['אֲטָב מִבַּרְזֶל', '📎', 0], ['סִכָּה מִבַּרְזֶל', '📌', 0], ['בֹּרֶג בַּרְזֶל', '🔩', 0], ['אַבְקַת בַּרְזֶל', null, 0],
    ['עִפָּרוֹן מֵעֵץ', '✏️', 1], ['מַחַק גּוּמִי', null, 1], ['כּוֹס זְכוּכִית', '🥛', 1], ['כַּפִּית פְּלַסְטִיק', '🥄', 1], ['נְיַר אָלוּמִינְיוּם', null, 1], ['חוּט נְחֹשֶׁת', null, 1], ['טַבַּעַת זָהָב', '💍', 1], ['דַּף נְיָר', '📄', 1], ['פְּקָק שַׁעַם', null, 1]],
    MAG, ['מַגְנֵט מוֹשֵׁךְ גּוּפִים שֶׁעֲשׂוּיִים בַּרְזֶל.', 'מַגְנֵט לֹא מוֹשֵׁךְ אֶת הַחֹמֶר הַזֶּה. הוּא מוֹשֵׁךְ בַּרְזֶל.']);
  var heatSort = sorting('מוֹלִיךְ חֹם אוֹ מְבוֹדֵד חֹם?', [['כַּף מַתֶּכֶת', '🥄', 0], ['סִיר בַּרְזֶל', '🍲', 0], ['מַחֲבַת אָלוּמִינְיוּם', '🍳', 0], ['חוּט נְחֹשֶׁת', null, 0], ['כַּף עֵץ', '🥄', 1], ['יָדִית פְּלַסְטִיק', null, 1], ['כְּפָפַת בַּד עָבָה', '🧤', 1], ['תַּחְתִּית שַׁעַם', null, 1], ['כּוֹס קַלְקַר', null, 1]],
    ['מוֹלִיךְ חֹם', 'מְבוֹדֵד חֹם'], ['מַתָּכוֹת מוֹלִיכוֹת חֹם הֵיטֵב: הַחֹם עוֹבֵר בָּהֶן מַהֵר.', 'בַּחֹמֶר הַזֶּה הַחֹם עוֹבֵר לְאַט מְאוֹד. הוּא מְבוֹדֵד חֹם.']);
  var burnSort = sorting('בָּעִיר אוֹ לֹא בָּעִיר?', [['נְיָר', '📄', 0], ['עֵץ יָבֵשׁ', '🪵', 0], ['פֶּחָם', null, 0], ['נֵפְט', '🛢️', 0], ['שֶׁמֶן', null, 0], ['קַשׁ יָבֵשׁ', '🌾', 0], ['בַּד כֻּתְנָה', null, 0], ['אֶבֶן', '🪨', 1], ['חוֹל', null, 1], ['מַיִם', '💧', 1], ['זְכוּכִית', null, 1], ['לְבֵנָה', '🧱', 1]],
    ['חֹמֶר בָּעִיר', 'חֹמֶר לֹא בָּעִיר'], ['הַחֹמֶר הַזֶּה יָכוֹל לִבְעֹר, לָכֵן הוּא חֹמֶר בָּעִיר.', 'הַחֹמֶר הַזֶּה לֹא נִדְלָק וְלֹא בּוֹעֵר.']);
  function rodsTab(r, K, tip) {
    var M = [['נְחֹשֶׁת', 56], ['אָלוּמִינְיוּם', 50], ['בַּרְזֶל', 42]], I = [['זְכוּכִית', 26], ['עֵץ', 22], ['פְּלַסְטִיק', 23]], d = K.ri(r, 0, 4), one = r() < 0.5, t = K.ri(r, 0, 1), W = [110, 190];
    var R = K.shuffle(r, one ? K.sample(r, M, 1).concat(K.sample(r, I, 2)) : K.sample(r, M, 2).concat(K.sample(r, I, 1))), v = R.map(function (x) { return x[1] + d; }), z, rows = [['הַמּוֹט', 'מַעֲלוֹת בַּקָּצֶה אַחֲרֵי 2 דַּקּוֹת']].concat(R.map(function (x, i) { return [x[0], v[i]]; }));
    if (t === 0) { z = v.indexOf(Math.max.apply(null, v)); return Q(r, K, { text: 'טָבְלוּ מוֹטוֹת בְּמַיִם חַמִּים. אֵיזֶה מוֹט הוֹלִיךְ חֹם הֲכִי טוֹב?', svg: T(rows, W), answer: R[z][0], options: R.map(function (x) { return x[0]; }), tip: tip, ex: [{ say: 'מְחַפְּשִׂים אֶת הַמִּסְפָּר הַגָּדוֹל: ' + v[z] + ' מַעֲלוֹת.', svg: T(rows, W, [(z + 1) + ',1']) }, { say: 'הַקָּצֶה הִתְחַמֵּם הֲכִי הַרְבֵּה, כִּי הַחֹם עָבַר בַּמּוֹט מַהֵר.' }] }); }
    z = v.indexOf(Math.min.apply(null, v));
    return Q(r, K, { text: 'טָבְלוּ מוֹטוֹת בְּמַיִם חַמִּים. אֵיזֶה מוֹט מְבוֹדֵד חֹם הֲכִי טוֹב?', svg: T(rows, W), answer: R[z][0], options: R.map(function (x) { return x[0]; }), tip: tip, ex: [{ say: 'מְחַפְּשִׂים אֶת הַמִּסְפָּר הַקָּטָן: ' + v[z] + ' מַעֲלוֹת.', svg: T(rows, W, [(z + 1) + ',1']) }, { say: 'הַקָּצֶה כִּמְעַט לֹא הִתְחַמֵּם, כִּי הַחֹם עָבַר בַּמּוֹט לְאַט.' }] });
  }
  function magTab(r, K, tip) {
    var Fe = K.pick(r, [['מַסְמֵר', 'בַּרְזֶל'], ['אֲטָב', 'בַּרְזֶל'], ['בֹּרֶג', 'בַּרְזֶל']]), Me = K.pick(r, [['טַבַּעַת', 'זָהָב'], ['חוּט', 'נְחֹשֶׁת'], ['רְדִיד', 'אָלוּמִינְיוּם']]), O = K.sample(r, [['כַּפִּית', 'פְּלַסְטִיק'], ['קִסָּם', 'עֵץ'], ['גֻּלָּה', 'זְכוּכִית'], ['מַחַק', 'גּוּמִי']], 2), W = [92, 110, 100];
    var R = K.shuffle(r, [Fe, Me].concat(O)), rows = [['הַגּוּף', 'הַחֹמֶר', 'נִמְשָׁךְ לְמַגְנֵט']].concat(R.map(function (x) { return [x[0], x[1], x === Fe ? YES : NO]; })), t = K.ri(r, 0, 2), zf = R.indexOf(Fe) + 1, zm = R.indexOf(Me) + 1;
    if (t === 0) return Q(r, K, { text: 'לְפִי הַטַּבְלָה, אֵיזֶה חֹמֶר נִמְשָׁךְ לְמַגְנֵט?', svg: T(rows, W), answer: 'בַּרְזֶל', options: R.map(function (x) { return x[1]; }), tip: tip, ex: [{ say: 'מְחַפְּשִׂים אֶת הַשּׁוּרָה שֶׁכָּתוּב בָּהּ "כֵּן".', svg: T(rows, W, [zf + ',1', zf + ',2']) }] });
    return TF(r, K, { text: t === 1 ? 'לְפִי הַטַּבְלָה, כָּל הַמַּתָּכוֹת נִמְשָׁכוֹת לְמַגְנֵט.' : 'לְפִי הַטַּבְלָה, יֵשׁ מַתֶּכֶת שֶׁלֹּא נִמְשֶׁכֶת לְמַגְנֵט.', svg: T(rows, W), tip: tip, ex: [{ say: 'גַּם ' + Me[1] + ' הוּא מַתֶּכֶת, וְהוּא לֹא נִמְשַׁךְ לַמַּגְנֵט.', svg: T(rows, W, [zm + ',1', zm + ',2']) }, { say: 'מַגְנֵט מוֹשֵׁךְ בַּרְזֶל, וְלֹא כָּל מַתֶּכֶת.' }] }, t === 2);
  }
  var SEP = ['מַגְנֵט', 'מְסַנֶּנֶת', 'אִדּוּי הַמַּיִם'], SEPW = ['רַק אֶחָד מֵהַחֳמָרִים נִמְשָׁךְ לְמַגְנֵט, וְהַמַּגְנֵט אוֹסֵף אוֹתוֹ.', 'הַגַּרְגִּירִים הַקְּטַנִּים עוֹבְרִים בַּחוֹרִים, וְהַגְּדוֹלִים נִשְׁאָרִים בַּמְּסַנֶּנֶת.', 'הַמַּיִם מִתְאַדִּים, וְהַחֹמֶר שֶׁהָיָה מוּמָס נִשְׁאָר בַּכְּלִי.'];
  var MIX = [['חוֹל וְאַבְקַת בַּרְזֶל', 0], ['קֶמַח וְאַבְקַת בַּרְזֶל', 0], ['אֲטָבֵי בַּרְזֶל וְכַפְתּוֹרִים', 0], ['חָצָץ וְחוֹל', 1], ['אֹרֶז וְקֶמַח', 1], ['חֲרוּזִים גְּדוֹלִים וְחוֹל', 1], ['אֵיךְ נוֹצִיא אֶת הַמֶּלַח מִתּוֹךְ מֵי מֶלַח?', 2], ['אֵיךְ נוֹצִיא אֶת הַסֻּכָּר מִתּוֹךְ מֵי סֻכָּר?', 2]];
  function sepQ(r, K, tip) {
    var x = K.pick(r, MIX), P = ['מַגְנֵטִיּוּת', 'גֹּדֶל הַגַּרְגֵּר', 'מְסִיסוּת בְּמַיִם', 'צֶבַע'];
    if (x[1] < 2 && r() < 0.4) return Q(r, K, { text: 'לְפִי אֵיזוֹ תְּכוּנָה מַפְרִידִים ' + x[0] + '?', answer: P[x[1]], options: P.slice(), tip: tip, ex: [{ say: SEPW[x[1]] }] });
    return Q(r, K, { text: x[1] === 2 ? x[0] : 'אֵיךְ נַפְרִיד תַּעֲרֹבֶת שֶׁל ' + x[0] + '?', answer: SEP[x[1]], options: SEP.concat(['אִי אֶפְשָׁר לְהַפְרִיד']), keep: true, tip: tip, ex: [{ say: SEPW[x[1]] }] });
  }
  function sepTab(r, K, tip) {
    var V = { 'חוֹל': [NO, NO, 'קָטָן'], 'אַבְקַת בַּרְזֶל': [YES, NO, 'קָטָן'], 'מֶלַח': [NO, YES, 'קָטָן'], 'סֻכָּר': [NO, YES, 'קָטָן'], 'חָצָץ': [NO, NO, 'גָּדוֹל'], 'מַסְמְרֵי בַּרְזֶל': [YES, NO, 'גָּדוֹל'] };
    var p = K.pick(r, [['חוֹל', 'אַבְקַת בַּרְזֶל', 0], ['חוֹל', 'מֶלַח', 1], ['חוֹל', 'סֻכָּר', 1], ['חוֹל', 'חָצָץ', 2], ['אַבְקַת בַּרְזֶל', 'מַסְמְרֵי בַּרְזֶל', 2]]), ab = r() < 0.5 ? [p[0], p[1]] : [p[1], p[0]], H = ['נִמְשָׁךְ לְמַגְנֵט', 'מִתְמוֹסֵס בְּמַיִם', 'גֹּדֶל הַגַּרְגֵּר'], W = [84, 72, 72, 72], k = p[2], tool = ['מַגְנֵט', 'מַיִם וּנְיַר סִנּוּן', 'מְסַנֶּנֶת'];
    var rows = [['הַחֹמֶר'].concat(H)].concat(ab.map(function (m) { return [m].concat(V[m]); })), hi = ['1,' + (k + 1), '2,' + (k + 1)];
    if (r() < 0.5) return Q(r, K, { text: 'אֵיזוֹ תְּכוּנָה מַבְדִּילָה בֵּין שְׁנֵי הַחֳמָרִים?', svg: T(rows, W), answer: H[k], options: H.slice(), keep: true, tip: tip, ex: [{ say: 'מַשְׁוִים עַמּוּדָה אַחֲרֵי עַמּוּדָה. רַק בְּאַחַת הָעֲרָכִים שׁוֹנִים.', svg: T(rows, W, hi) }] });
    return Q(r, K, { text: 'בְּמָה נִשְׁתַּמֵּשׁ כְּדֵי לְהַפְרִיד בֵּין שְׁנֵי הַחֳמָרִים?', svg: T(rows, W), answer: tool[k], options: tool.slice(), keep: true, tip: tip, ex: [{ say: 'מוֹצְאִים אֶת הַתְּכוּנָה שֶׁשּׁוֹנָה: ' + H[k] + '.', svg: T(rows, W, hi) }, { say: 'מַפְרִידִים לְפִי הַתְּכוּנָה הַזֹּאת: ' + tool[k] + '.' }] });
  }
  var PROP = ['מוֹלִיךְ חֹם', 'מְבוֹדֵד חֹם', 'מוֹלִיךְ חַשְׁמַל', 'מְבוֹדֵד חַשְׁמַל', 'שָׁקוּף', 'נִמְשָׁךְ לְמַגְנֵט'];
  var propSort = sorting('אֵיזוֹ תְּכוּנָה חֲשׁוּבָה כָּאן?', [['תַּחְתִּית שֶׁל סִיר בִּשּׁוּל', '🍲', 0], ['מַחֲבַת לְטִגּוּן', '🍳', 0], ['יָדִית שֶׁל סִיר', null, 1], ['כְּפָפָה לַתַּנּוּר', '🧤', 1], ['תַּחְתִּית שַׁעַם לְסִיר חַם', null, 1], ['חוּט נְחֹשֶׁת בְּתוֹךְ כֶּבֶל', null, 2], ['הַפִּינִים שֶׁל תֶּקַע', '🔌', 2],
    ['צִפּוּי פְּלַסְטִיק שֶׁל כֶּבֶל', null, 3], ['יָדִית שֶׁל מַבְרֵג חַשְׁמַלָּאִים', '🪛', 3], ['זְכוּכִית שֶׁל חַלּוֹן', '🪟', 4], ['מִשְׁקְפֵי שְׁחִיָּה', '🥽', 4], ['דֶּלֶת מְקָרֵר שֶׁמַּצְמִידִים אֵלֶיהָ פֶּתֶק', null, 5]], PROP,
    ['הַחֹם צָרִיךְ לַעֲבֹר מַהֵר, לָכֵן בּוֹחֲרִים מַתֶּכֶת שֶׁמּוֹלִיכָה חֹם.', 'כָּאן לֹא רוֹצִים שֶׁהַחֹם יַעֲבֹר לַיָּד אוֹ לַשֻּׁלְחָן, לָכֵן בּוֹחֲרִים חֹמֶר מְבוֹדֵד.', 'הַחַשְׁמַל צָרִיךְ לַעֲבֹר, לָכֵן בּוֹחֲרִים מַתֶּכֶת.', 'כָּאן הַחַשְׁמַל לֹא צָרִיךְ לַעֲבֹר, כְּדֵי לְהָגֵן עָלֵינוּ.', 'צָרִיךְ לִרְאוֹת דֶּרֶךְ הַחֹמֶר, לָכֵן הוּא שָׁקוּף.', 'הַמַּגְנֵט נִצְמָד לְדֶלֶת שֶׁיֵּשׁ בָּהּ בַּרְזֶל.']);
  function coolTab(r, K, tip) {
    var M = K.sample(r, [['מַתֶּכֶת דַּקָּה', 21], ['זְכוּכִית', 17], ['פְּלַסְטִיק', 14], ['קַלְקַר עָבֶה', 8]], 3), d = K.ri(r, 0, 3), v = M.map(function (m) { return m[1] + d; }), W = [70, 120, 110], t = K.ri(r, 0, 2), z, k = K.ri(r, 0, 2);
    var rows = [['הַכּוֹס', 'הַחֹמֶר', 'מַעֲלוֹת אַחֲרֵי שָׁעָה']].concat(M.map(function (m, i) { return [LET[i], m[0], v[i]]; }));
    if (t < 2) { z = v.indexOf(Math[t ? 'max' : 'min'].apply(null, v)); return Q(r, K, { text: 'מָזְגוּ מִיץ קַר שֶׁל 5 מַעֲלוֹת. אֵיזוֹ כּוֹס שָׁמְרָה עַל הַקֹּר הֲכִי ' + (t ? 'פָּחוֹת טוֹב?' : 'טוֹב?'), svg: T(rows, W), answer: LET[z], options: ['א', 'ב', 'ג'], keep: true, tip: tip, ex: [{ say: 'מְחַפְּשִׂים אֶת הַמִּסְפָּר הֲכִי ' + (t ? 'גָּדוֹל' : 'קָטָן') + ': ' + v[z] + ' מַעֲלוֹת.', svg: T(rows, W, [(z + 1) + ',2']) }, { say: t ? 'כָּאן הַמִּיץ הִתְחַמֵּם הֲכִי הַרְבֵּה.' : 'כָּאן הַמִּיץ הִתְחַמֵּם הֲכִי מְעַט. הַחֹמֶר מְבוֹדֵד חֹם.' }] }); }
    return Q(r, K, { text: 'הַמִּיץ הָיָה בְּ־5 מַעֲלוֹת. בְּכַמָּה מַעֲלוֹת הוּא הִתְחַמֵּם בְּכוֹס ' + LET[k] + '?', svg: T(rows, W), answer: v[k] - 5, options: nums(v[k] - 5, [v[k], v[k] + 5, v[k] - 4]), tip: tip, ex: [{ say: 'בַּהַתְחָלָה 5 מַעֲלוֹת, וְאַחֲרֵי שָׁעָה ' + v[k] + '.', svg: T(rows, W, [(k + 1) + ',2']) }, { say: 'מְחַסְּרִים.', big: v[k] + ' − 5 = ' + (v[k] - 5), ltr: true }] });
  }

  // ---------- fire ----------
  function jarsQ(r, K, tip) {
    var sz = K.shuffle(r, [1, 2, 3]), first = r() < 0.5, z = sz.indexOf(first ? 1 : 3);
    return Q(r, K, { text: 'כִּסּוּ שְׁלוֹשָׁה נֵרוֹת בְּצִנְצָנוֹת. אֵיזֶה נֵר יִכְבֶּה ' + (first ? 'רִאשׁוֹן?' : 'אַחֲרוֹן?'), svg: jars(sz), answer: LET[z], options: ['א', 'ב', 'ג'], keep: true, tip: tip,
      ex: [{ say: first ? 'בַּצִּנְצֶנֶת הַקְּטַנָּה יֵשׁ הֲכִי מְעַט אֲוִיר, וּבוֹ מְעַט חַמְצָן.' : 'בַּצִּנְצֶנֶת הַגְּדוֹלָה יֵשׁ הֲכִי הַרְבֵּה אֲוִיר, וּבוֹ יוֹתֵר חַמְצָן.', svg: jars(sz, null, z) }, { say: first ? 'כְּשֶׁלֹּא נִשְׁאָר מַסְפִּיק חַמְצָן, הַנֵּר כָּבֶה. כָּאן זֶה קוֹרֶה קֹדֶם.' : 'הַנֵּר הַזֶּה בּוֹעֵר הֲכִי הַרְבֵּה זְמַן.', svg: jars(sz, sz.map(function (v) { return first ? v === 1 : v < 3; }), z) }] });
  }
  function jarTab(r, K, tip) {
    var a = K.ri(r, 6, 12), b = a + K.ri(r, 8, 14), c = b + K.ri(r, 10, 20), v = [a, b, c], N = ['קְטַנָּה', 'בֵּינוֹנִית', 'גְּדוֹלָה'], W = [130, 160], t = K.ri(r, 0, 2), k = K.ri(r, 0, 2);
    var rows = [['הַצִּנְצֶנֶת', 'שְׁנִיּוֹת עַד שֶׁהַנֵּר כָּבָה']].concat(N.map(function (n, i) { return [n, v[i]]; }));
    if (t === 0) return Q(r, K, { text: 'כַּמָּה שְׁנִיּוֹת בָּעַר הַנֵּר בַּצִּנְצֶנֶת הַ' + N[k] + '?', svg: T(rows, W), answer: v[k], options: nums(v[k], v.slice()), tip: tip, ex: [{ say: 'קוֹרְאִים בַּשּׁוּרָה "' + N[k] + '".', svg: T(rows, W, [(k + 1) + ',1']) }] });
    if (t === 1) return Q(r, K, { text: 'בְּכַמָּה שְׁנִיּוֹת בָּעַר הַנֵּר בַּגְּדוֹלָה יוֹתֵר מֵאֲשֶׁר בַּקְּטַנָּה?', svg: T(rows, W), answer: c - a, options: nums(c - a, [c, a, b - a, c - b]), tip: tip, ex: [{ say: 'מוֹצְאִים אֶת שְׁנֵי הַמִּסְפָּרִים וּמְחַסְּרִים.', svg: T(rows, W, ['1,1', '3,1']) }, { say: 'הַהֶבְדֵּל הוּא ' + (c - a) + ' שְׁנִיּוֹת.', big: c + ' − ' + a + ' = ' + (c - a), ltr: true }] });
    return Q(r, K, { text: 'מָה לוֹמְדִים מֵהַטַּבְלָה?', svg: T(rows, W), answer: 'יוֹתֵר אֲוִיר, בְּעֵרָה אֲרֻכָּה יוֹתֵר', options: ['יוֹתֵר אֲוִיר, בְּעֵרָה אֲרֻכָּה יוֹתֵר', 'יוֹתֵר אֲוִיר, בְּעֵרָה קְצָרָה יוֹתֵר', 'גֹּדֶל הַצִּנְצֶנֶת לֹא מַשְׁפִּיעַ'], keep: true, tip: tip, ex: [{ say: 'כְּכָל שֶׁהַצִּנְצֶנֶת גְּדוֹלָה יוֹתֵר, הַמִּסְפָּר גָּדֵל.', svg: T(rows, W, ['1,1', '2,1', '3,1']) }, { say: 'בְּצִנְצֶנֶת גְּדוֹלָה יֵשׁ יוֹתֵר חַמְצָן, וְהַנֵּר בּוֹעֵר יוֹתֵר זְמַן.' }] });
  }
  var missSort = sorting('מָה חָסֵר לַבְּעֵרָה?', [['כִּסּוּ נֵר בְּכוֹס וְהוּא כָּבָה', '🕯️', 0], ['כִּסּוּ מַחֲבַת בּוֹעֶרֶת בְּמִכְסֶה', '🍳', 0], ['כִּסּוּ גֶּחָלִים בְּחוֹל', null, 0], ['כָּל הָעֵצִים בַּמְּדוּרָה נִשְׂרְפוּ', '🔥', 1], ['הַשַּׁעֲוָה שֶׁל הַנֵּר נִגְמְרָה', '🕯️', 1], ['נִגְמַר הַגַּז בַּכִּירַיִם', null, 1], ['עֵצִים יְבֵשִׁים מֻנָּחִים, וְאֵין גַּפְרוּר', '🪵', 2], ['נֵר חָדָשׁ שֶׁעוֹד לֹא הִדְלִיקוּ', '🕯️', 2]],
    ['חַמְצָן', 'חֹמֶר בָּעִיר', 'חֹם שֶׁמַּצִּית'], ['הַכִּסּוּי לֹא נוֹתֵן לַאֲוִיר חָדָשׁ לְהִכָּנֵס, וְלֹא נִשְׁאָר מַסְפִּיק חַמְצָן.', 'לֹא נִשְׁאַר חֹמֶר שֶׁיָּכוֹל לִבְעֹר.', 'יֵשׁ חֹמֶר בָּעִיר וְיֵשׁ חַמְצָן, אֲבָל שׁוּם דָּבָר לֹא חִמֵּם וְהִצִּית.']);
  var prodSort = sorting('חֹמֶר אוֹ אֶנֶרְגְּיָה?', [['אֵפֶר', null, 0], ['פִּיחַ', null, 0], ['עָשָׁן', '💨', 0], ['גַּזִּים', null, 0], ['חֹם', '🌡️', 1], ['אוֹר', '✨', 1]], ['חֹמֶר שֶׁנּוֹצָר בַּבְּעֵרָה', 'אֶנֶרְגְּיָה מֵהַבְּעֵרָה'], ['בַּבְּעֵרָה נוֹצָרִים חֳמָרִים חֲדָשִׁים: גַּזִּים, פִּיחַ וְאֵפֶר.', 'בַּבְּעֵרָה מִשְׁתַּחְרֶרֶת אֶנֶרְגְּיָה: חֹם וְאוֹר.']);
  function ashTab(r, K, tip) {
    var w = K.ri(r, 3, 9) * 100, a = K.ri(r, 1, 4) * 10, W = [150, 130], t = K.ri(r, 0, 2), rows = [['מָה שָׁקְלוּ', 'מִשְׁקָל בִּגְרָמִים'], ['עֵצִים לִפְנֵי הַמְּדוּרָה', w], ['אֵפֶר אַחֲרֵי הַמְּדוּרָה', a]];
    if (t === 0) return Q(r, K, { text: 'כַּמָּה גְּרָמִים שֶׁל אֵפֶר נִשְׁאֲרוּ אַחֲרֵי הַמְּדוּרָה?', svg: T(rows, W), answer: a, options: nums(a, [w, w - a, a + 10]), tip: tip, ex: [{ say: 'קוֹרְאִים בַּשּׁוּרָה שֶׁל הָאֵפֶר.', svg: T(rows, W, ['2,1']) }] });
    if (t === 1) return Q(r, K, { text: 'בְּכַמָּה גְּרָמִים הָאֵפֶר קַל מֵהָעֵצִים?', svg: T(rows, W), answer: w - a, options: nums(w - a, [w, a, w + a, w - a - 10]), tip: tip, ex: [{ say: 'מְחַסְּרִים אֶת מִשְׁקַל הָאֵפֶר מִמִּשְׁקַל הָעֵצִים.', svg: T(rows, W, ['1,1', '2,1']) }, { say: 'הַהֶבְדֵּל הוּא ' + (w - a) + ' גְּרָמִים.', big: w + ' − ' + a + ' = ' + (w - a), ltr: true }] });
    return Q(r, K, { text: 'הָאֵפֶר קַל הַרְבֵּה יוֹתֵר מֵהָעֵצִים. לְאָן עָבַר רֹב הַחֹמֶר?', svg: T(rows, W), answer: 'לָאֲוִיר, כְּגַזִּים וְעָשָׁן', options: ['לָאֲוִיר, כְּגַזִּים וְעָשָׁן', 'לְתוֹךְ הָאֲדָמָה', 'הוּא נֶעֱלַם לְגַמְרֵי'], tip: tip, ex: [{ say: 'בַּבְּעֵרָה נוֹצָרִים גַּזִּים וְעָשָׁן, וְהֵם מִתְפַּזְּרִים בָּאֲוִיר.', svg: T(rows, W, ['1,1', '2,1']) }, { say: 'חֹמֶר לֹא נֶעֱלָם. הוּא מִשְׁתַּנֶּה לָחֳמָרִים אֲחֵרִים.' }] });
  }
  function cardsQ(r, K, tip) {
    var a = K.ri(r, 7, 13), b = K.ri(r, 1, 5), flip = r() < 0.5, n = flip ? [b, a] : [a, b], N = flip ? ['רְחוֹב שָׁקֵט', 'רְחוֹב רָאשִׁי'] : ['רְחוֹב רָאשִׁי', 'רְחוֹב שָׁקֵט'], NA = flip ? ['הָרְחוֹב הַשָּׁקֵט', 'הָרְחוֹב הָרָאשִׁי'] : ['הָרְחוֹב הָרָאשִׁי', 'הָרְחוֹב הַשָּׁקֵט'], all = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];
    var P = [K.sample(r, all, n[0]), K.sample(r, all, n[1])], svg = cards(P, N), t = K.ri(r, 0, 3), k = t === 1 ? 1 : 0, big = flip ? 1 : 0, pre = 'כַּרְטִיסִים דְּבִיקִים עָמְדוּ שָׁבוּעַ בִּשְׁנֵי רְחוֹבוֹת. ';
    if (t < 2) return Q(r, K, { text: pre + 'כַּמָּה גַּרְגִּירֵי פִּיחַ בַּכַּרְטִיס שֶׁל ' + NA[k] + '?', svg: svg, answer: n[k], options: nums(n[k], [n[1 - k], n[k] + 1, n[k] - 1]), tip: tip, ex: [{ say: 'סוֹפְרִים אֶת הַנְּקֻדּוֹת בַּכַּרְטִיס: ' + n[k] + '.', svg: cards(P, N, k) }] });
    if (t === 2) return Q(r, K, { text: pre + 'בְּאֵיזֶה רְחוֹב הָאֲוִיר מְזֹהָם יוֹתֵר?', svg: svg, answer: 'רְחוֹב רָאשִׁי', options: ['רְחוֹב רָאשִׁי', 'רְחוֹב שָׁקֵט', 'אֵין הֶבְדֵּל'], keep: true, tip: tip, ex: [{ say: 'בַּכַּרְטִיס שֶׁל הָרְחוֹב הָרָאשִׁי יֵשׁ יוֹתֵר פִּיחַ: ' + a + ' מוּל ' + b + '.', svg: cards(P, N, big) }, { say: 'בִּרְחוֹב רָאשִׁי נוֹסְעוֹת הַרְבֵּה מְכוֹנִיּוֹת, וְהֵן שׂוֹרְפוֹת דֶּלֶק.' }] });
    return Q(r, K, { text: pre + 'בְּכַמָּה גַּרְגִּירִים יֵשׁ יוֹתֵר בָּרְחוֹב הָרָאשִׁי?', svg: svg, answer: a - b, options: nums(a - b, [a, b, a + b]), tip: tip, ex: [{ say: 'סוֹפְרִים בְּכָל כַּרְטִיס: ' + a + ' וְ־' + b + '.', svg: cards(P, N, big) }, { say: 'מְחַסְּרִים.', big: a + ' − ' + b + ' = ' + (a - b), ltr: true }] });
  }
  function tripTab(r, K, tip) {
    var z0 = K.pick(r, ['אוֹפַנַּיִם', 'הֲלִיכָה']), R = K.shuffle(r, [['מְכוֹנִית לְכָל יֶלֶד', K.ri(r, 7, 10)], ['מְכוֹנִית אַחַת לְ־4 יְלָדִים', K.ri(r, 2, 3)], ['אוֹטוֹבּוּס', 1], [z0, 0]]), W = [176, 124], t = K.ri(r, 0, 2), v = R.map(function (x) { return x[1]; }), z;
    var rows = [['הַדֶּרֶךְ לְבֵית הַסֵּפֶר', 'לִיטְרֵי דֶּלֶק לְיֶלֶד בְּחֹדֶשׁ']].concat(R);
    if (t < 2) { z = v.indexOf(Math[t ? 'min' : 'max'].apply(null, v)); return Q(r, K, { text: t ? 'בְּאֵיזוֹ דֶּרֶךְ לֹא שׂוֹרְפִים דֶּלֶק בִּכְלָל?' : 'בְּאֵיזוֹ דֶּרֶךְ שׂוֹרְפִים הֲכִי הַרְבֵּה דֶּלֶק?', svg: T(rows, W), answer: R[z][0], options: R.map(function (x) { return x[0]; }), tip: tip, ex: [{ say: 'מְחַפְּשִׂים אֶת הַמִּסְפָּר ' + (t ? '0' : 'הַגָּדוֹל בְּיוֹתֵר: ' + v[z]) + '.', svg: T(rows, W, [(z + 1) + ',1']) }, { say: t ? 'בְּלִי מָנוֹעַ אֵין שְׂרֵפַת דֶּלֶק, וְהָאֲוִיר נִשְׁאָר נָקִי.' : 'כְּשֶׁכָּל יֶלֶד נוֹסֵעַ בִּמְכוֹנִית מִשֶּׁלּוֹ, שׂוֹרְפִים הֲכִי הַרְבֵּה דֶּלֶק.' }] }); }
    z = v.indexOf(Math.max.apply(null, v));
    return Q(r, K, { text: 'כַּמָּה לִיטְרִים חוֹסֵךְ יֶלֶד שֶׁעוֹבֵר מִמְּכוֹנִית מִשֶּׁלּוֹ לְאוֹטוֹבּוּס?', svg: T(rows, W), answer: v[z] - 1, options: nums(v[z] - 1, [v[z], v[z] + 1, 1]), tip: tip, ex: [{ say: 'מוֹצְאִים אֶת שְׁתֵּי הַשּׁוּרוֹת וּמְחַסְּרִים.', svg: T(rows, W, [(z + 1) + ',1', (R.map(function (x) { return x[0]; }).indexOf('אוֹטוֹבּוּס') + 1) + ',1']) }, { say: 'חוֹסְכִים ' + (v[z] - 1) + ' לִיטְרִים.', big: v[z] + ' − 1 = ' + (v[z] - 1), ltr: true }] });
  }
  var saveSort = sorting('חוֹסֵךְ דֶּלֶק אוֹ מְבַזְבֵּז דֶּלֶק?', [['הוֹלְכִים בָּרֶגֶל לְבֵית הַסֵּפֶר', '🚶', 0], ['נוֹסְעִים בְּאוֹפַנַּיִם לַחוּג', '🚲', 0], ['נוֹסְעִים יַחַד בְּאוֹטוֹבּוּס', '🚌', 0], ['מְכַבִּים אוֹר בְּחֶדֶר רֵיק', '💡', 0], ['כַּמָּה חֲבֵרִים נוֹסְעִים בִּמְכוֹנִית אַחַת', '🚗', 0],
    ['מַזְגָן דּוֹלֵק בְּבַיִת רֵיק', null, 1], ['נוֹסְעִים בִּמְכוֹנִית לְמֶרְחָק קָצָר מְאוֹד', '🚗', 1], ['טֵלֵוִיזְיָה דּוֹלֶקֶת כָּל הַלַּיְלָה', '📺', 1], ['מָנוֹעַ פּוֹעֵל בִּמְכוֹנִית חוֹנָה', '🚗', 1]],
    ['חוֹסֵךְ דֶּלֶק', 'מְבַזְבֵּז דֶּלֶק'], ['כָּךְ שׂוֹרְפִים פָּחוֹת דֶּלֶק, וְהָאֲוִיר נָקִי יוֹתֵר. גַּם חַשְׁמַל מְפִיקִים בִּשְׂרֵפַת דֶּלֶק.', 'כָּךְ שׂוֹרְפִים דֶּלֶק בְּלִי צֹרֶךְ. גַּם חַשְׁמַל מְפִיקִים בִּשְׂרֵפַת דֶּלֶק.']);

  // ---------- electricity ----------
  var PART = ['סוֹלְלָה', 'נוּרָה', 'מֶתֶג', 'חוּט חַשְׁמַל'], PARTW = ['הַסּוֹלְלָה הִיא מְקוֹר הַחַשְׁמַל שֶׁל הַמַּעְגָּל.', 'הַנּוּרָה מְאִירָה כְּשֶׁהַמַּעְגָּל סָגוּר.', 'הַמֶּתֶג פּוֹתֵחַ וְסוֹגֵר אֶת הַמַּעְגָּל.', 'חוּטֵי הַחַשְׁמַל מְחַבְּרִים בֵּין הָרְכִיבִים.'];
  function partMark(r, K, tip) {
    var k = K.ri(r, 0, 3), sw = r() < 0.5 ? 1 : 0, o = { sw: sw, lit: !!sw, mark: ['bat', 'bulb', 'sw', 'wire'][k] };
    return Q(r, K, { text: 'אֵיזֶה רְכִיב שֶׁל הַמַּעְגָּל מְסֻמָּן בְּעִגּוּל אָדֹם?', svg: circuit(o), answer: PART[k], options: PART.slice(), tip: tip, ex: [{ say: PARTW[k], svg: circuit(o) }] });
  }
  var roleSort = sorting('אֵיזֶה רְכִיב זֶה?', [['מְקוֹר הַחַשְׁמַל שֶׁל הַמַּעְגָּל', '🔋', 0], ['מֵאִיר כְּשֶׁהַמַּעְגָּל סָגוּר', null, 1], ['פּוֹתֵחַ וְסוֹגֵר אֶת הַמַּעְגָּל', null, 2], ['מְחַבֵּר בֵּין הָרְכִיבִים', null, 3], ['מְצַפְצֵף כְּשֶׁהַמַּעְגָּל סָגוּר', '🔔', 4], ['מִסְתּוֹבֵב כְּשֶׁהַמַּעְגָּל סָגוּר', null, 5]],
    PART.concat(['זַמְזָם', 'מָנוֹעַ חַשְׁמַלִּי']), PARTW.concat(['זַמְזָם מַשְׁמִיעַ קוֹל כְּשֶׁהַמַּעְגָּל סָגוּר.', 'מָנוֹעַ חַשְׁמַלִּי מִסְתּוֹבֵב כְּשֶׁהַמַּעְגָּל סָגוּר.']));
  function missQ(r, K, tip) {
    var k = K.ri(r, 0, 2), sw = r() < 0.5 ? 1 : null, o = { sw: sw, noBat: k === 0, noBulb: k === 1, gap: k === 2 }, a = [PART[0], PART[1], PART[3]][k];
    return Q(r, K, { text: 'מָה חָסֵר בַּמַּעְגָּל הַחַשְׁמַלִּי?', svg: circuit(o), answer: a, options: [PART[0], PART[1], PART[3], 'שׁוּם דָּבָר'], keep: true, tip: tip, ex: [{ say: 'עוֹבְרִים עִם הָאֶצְבַּע לְאֹרֶךְ הַמַּעְגָּל, וּמוֹצְאִים אֵיפֹה הוּא קָטוּעַ.', svg: circuit({ sw: sw, noBat: o.noBat, noBulb: o.noBulb, gap: o.gap, mark: ['bat', 'bulb', 'slot'][k] }) }, { say: 'כְּשֶׁמּוֹסִיפִים ' + a + ', הַמַּעְגָּל נִסְגָּר וְהַנּוּרָה דּוֹלֶקֶת.', svg: circuit({ sw: sw, lit: true }) }] });
  }
  function litQ(r, K, tip) {
    var sw = r() < 0.6 ? 1 : 0, gap = r() < 0.25, noBat = !gap && r() < 0.2, lit = !!sw && !gap && !noBat, o = { sw: sw, gap: gap, noBat: noBat }, why, m;
    why = noBat ? 'אֵין סוֹלְלָה, וְלָכֵן אֵין מְקוֹר חַשְׁמַל.' : gap ? 'חָסֵר חוּט, וְהַמַּעְגָּל קָטוּעַ.' : sw ? 'הַמֶּתֶג סָגוּר וְהַכֹּל מְחֻבָּר, לָכֵן הַמַּעְגָּל סָגוּר.' : 'הַמֶּתֶג מוּרָם, וְהַמַּעְגָּל פָּתוּחַ.';
    m = { sw: sw, gap: gap, noBat: noBat, lit: lit, mark: noBat ? 'bat' : gap ? 'slot' : 'sw' };
    if (r() < 0.5) return Q(r, K, { text: 'הַאִם הַנּוּרָה תִּדְלֹק?', svg: circuit(o), answer: lit ? YES : NO, options: [YES, NO], keep: true, tip: tip, ex: [{ say: why, svg: circuit(m) }, { say: lit ? 'בְּמַעְגָּל סָגוּר הַנּוּרָה דּוֹלֶקֶת.' : 'בְּמַעְגָּל פָּתוּחַ הַנּוּרָה לֹא דּוֹלֶקֶת.' }] });
    return Q(r, K, { text: 'הַמַּעְגָּל הַחַשְׁמַלִּי סָגוּר אוֹ פָּתוּחַ?', svg: circuit(o), answer: lit ? 'מַעְגָּל סָגוּר' : 'מַעְגָּל פָּתוּחַ', options: ['מַעְגָּל סָגוּר', 'מַעְגָּל פָּתוּחַ'], keep: true, tip: tip, ex: [{ say: why, svg: circuit(m) }] });
  }
  var signSort = sorting('הַמַּעְגָּל סָגוּר אוֹ פָּתוּחַ?', [['הַנּוּרָה דּוֹלֶקֶת', '💡', 0], ['הַזַּמְזָם מְצַפְצֵף', '🔔', 0], ['הַמָּנוֹעַ הַקָּטָן מִסְתּוֹבֵב', null, 0], ['הַמֶּתֶג מוּרָם וְהַנּוּרָה כְּבוּיָה', null, 1], ['חוּט הִתְנַתֵּק מֵהַסּוֹלְלָה', '🔋', 1], ['הַמָּנוֹעַ הַקָּטָן עָצַר', null, 1], ['הוֹצִיאוּ אֶת הַסּוֹלְלָה מֵהַפָּנָס', '🔦', 1]],
    ['מַעְגָּל סָגוּר', 'מַעְגָּל פָּתוּחַ'], ['כְּשֶׁמַּכְשִׁיר פּוֹעֵל, סִימָן שֶׁהַמַּעְגָּל סָגוּר.', 'הַמַּעְגָּל קָטוּעַ בְּמָקוֹם אֶחָד, וְלָכֵן הוּא פָּתוּחַ.']);
  var THING = [['מַסְמֵר', '#b9b7c9', 1, 'מַסְמֵר עָשׂוּי בַּרְזֶל, וּבַרְזֶל הוּא מַתֶּכֶת.'], ['מַפְתֵּחַ', '#e7c35a', 1, 'מַפְתֵּחַ עָשׂוּי מַתֶּכֶת.'], ['כַּפִּית מַתֶּכֶת', '#d5d4e2', 1, 'הַכַּפִּית הַזֹּאת עֲשׂוּיָה מַתֶּכֶת.'], ['אֲטָב', '#b9b7c9', 1, 'אֲטָב עָשׂוּי מַתֶּכֶת.'], ['מַטְבֵּעַ', '#e0a24a', 1, 'מַטְבֵּעַ עָשׂוּי מַתֶּכֶת.'],
    ['מַחַק', '#ff9ccb', 0, 'מַחַק עָשׂוּי גּוּמִי.'], ['קִסָּם', '#d9a441', 0, 'קִסָּם עָשׂוּי עֵץ.'], ['קַשִּׁית פְּלַסְטִיק', '#63b6ff', 0, 'הַקַּשִּׁית הַזֹּאת עֲשׂוּיָה פְּלַסְטִיק.'], ['גֻּלָּה', '#bfe6ff', 0, 'גֻּלָּה עֲשׂוּיָה זְכוּכִית.'], ['סֶרֶט בַּד', '#c198ff', 0, 'הַסֶּרֶט עָשׂוּי בַּד.'], ['כַּפְתּוֹר פְּלַסְטִיק', '#74dba0', 0, 'הַכַּפְתּוֹר הַזֶּה עָשׂוּי פְּלַסְטִיק.']];
  function condQ(r, K, tip) {
    var x = K.pick(r, THING), o = { sw: null, obj: [x[0], x[1]] };
    return Q(r, K, { text: 'חִבְּרוּ ' + x[0] + ' לַמַּעְגָּל. הַאִם הַנּוּרָה תִּדְלֹק?', svg: circuit(o), answer: x[2] ? YES : NO, options: [YES, NO], keep: true, tip: tip, ex: [{ say: x[3] + (x[2] ? ' מַתָּכוֹת מוֹלִיכוֹת חַשְׁמַל.' : ' הַחֹמֶר הַזֶּה מְבוֹדֵד חַשְׁמַל.'), svg: circuit({ sw: null, obj: o.obj, mark: 'slot' }) }, { say: x[2] ? 'הַחַשְׁמַל עוֹבֵר, הַמַּעְגָּל סָגוּר וְהַנּוּרָה דּוֹלֶקֶת.' : 'הַחַשְׁמַל לֹא עוֹבֵר, וְהַנּוּרָה לֹא דּוֹלֶקֶת.', svg: circuit({ sw: null, obj: o.obj, lit: !!x[2] }) }] });
  }
  var condSort = sorting('מוֹלִיךְ חַשְׁמַל אוֹ מְבוֹדֵד?', [['בַּרְזֶל', null, 0], ['נְחֹשֶׁת', null, 0], ['אָלוּמִינְיוּם', null, 0], ['זָהָב', '💍', 0], ['כֶּסֶף', null, 0], ['גּוּף הָאָדָם', '🧍', 0], ['פְּלַסְטִיק', null, 1], ['עֵץ יָבֵשׁ', '🪵', 1], ['גּוּמִי', null, 1], ['זְכוּכִית', null, 1]],
    ['מוֹלִיךְ חַשְׁמַל', 'מְבוֹדֵד חַשְׁמַל'], ['מַתָּכוֹת מוֹלִיכוֹת חַשְׁמַל. גַּם גּוּף הָאָדָם מוֹלִיךְ חַשְׁמַל.', 'בַּחֹמֶר הַזֶּה הַחַשְׁמַל לֹא עוֹבֵר. הוּא מְבוֹדֵד.']);
  function condTab(r, K, tip) {
    var R = K.sample(r, THING, 4), n = R.filter(function (x) { return x[2]; }).length, W = [120, 130], ins = r() < 0.5, a = ins ? 4 - n : n, hi = [];
    var rows = [['הַגּוּף שֶׁחִבְּרוּ', 'הַנּוּרָה']].concat(R.map(function (x, i) { if (!!x[2] !== ins) hi.push((i + 1) + ',1'); return [x[0], x[2] ? 'דָּלְקָה' : 'לֹא דָּלְקָה']; }));
    return Q(r, K, { text: 'לְפִי הַתּוֹצָאוֹת, כַּמָּה גּוּפִים ' + (ins ? 'מְבוֹדְדִים חַשְׁמַל?' : 'מוֹלִיכִים חַשְׁמַל?'), svg: T(rows, W), answer: a, options: a <= 2 ? [0, 1, 2, 3] : [1, 2, 3, 4], keep: true, tip: tip, ex: [{ say: ins ? 'סוֹפְרִים אֶת הַשּׁוּרוֹת שֶׁבָּהֶן הַנּוּרָה לֹא דָּלְקָה.' : 'סוֹפְרִים אֶת הַשּׁוּרוֹת שֶׁבָּהֶן הַנּוּרָה דָּלְקָה.', svg: T(rows, W, hi) }, { say: ins ? 'כְּשֶׁהַנּוּרָה לֹא דּוֹלֶקֶת, הַגּוּף מְבוֹדֵד חַשְׁמַל.' : 'כְּשֶׁהַנּוּרָה דּוֹלֶקֶת, הַגּוּף מוֹלִיךְ חַשְׁמַל.' }] });
  }
  var devSort = sorting('לְמָה מְשַׁמֵּשׁ כָּאן הַחַשְׁמַל?', [['מְנוֹרַת שֻׁלְחָן', '💡', 0], ['פָּנָס', '🔦', 0], ['פָּנָס רְחוֹב', null, 0], ['קוּמְקוּם חַשְׁמַלִּי', '🫖', 1], ['מַצְנֵם', '🍞', 1], ['מַגְהֵץ', null, 1], ['תַּנּוּר אֲפִיָּה', null, 1], ['מְאַוְרֵר', '🌀', 2], ['מְעַרְבֵּל מָזוֹן', null, 2], ['מַקְדֵּחָה', null, 2], ['רַכֶּבֶת צַעֲצוּעַ', '🚂', 2], ['רַדְיוֹ', '📻', 3], ['טֵלֵפוֹן', '📱', 3], ['פַּעֲמוֹן דֶּלֶת', '🔔', 3], ['רַמְקוֹל', '🔊', 3]],
    ['תְּאוּרָה', 'חִמּוּם', 'תְּנוּעָה', 'קוֹל וְתִקְשֹׁרֶת'], ['הַמַּכְשִׁיר הַזֶּה מֵאִיר.', 'הַמַּכְשִׁיר הַזֶּה מְחַמֵּם.', 'בַּמַּכְשִׁיר הַזֶּה יֵשׁ מָנוֹעַ שֶׁמֵּנִיעַ חֲלָקִים.', 'הַמַּכְשִׁיר הַזֶּה מַשְׁמִיעַ קוֹל אוֹ מַעֲבִיר מֵידָע.']);
  var safeSort = sorting('בָּטוּחַ אוֹ מְסֻכָּן?', [['מְנַתְּקִים מַכְשִׁיר בַּאֲחִיזָה בַּתֶּקַע עַצְמוֹ', '🔌', 0], ['נוֹגְעִים בְּמַכְשִׁיר רַק בְּיָדַיִם יְבֵשׁוֹת', null, 0], ['קוֹרְאִים לִמְבֻגָּר כְּשֶׁרוֹאִים חוּט קָרוּעַ', null, 0], ['בְּנִסּוּי בַּכִּתָּה מִשְׁתַּמְּשִׁים רַק בְּסוֹלְלוֹת', '🔋', 0],
    ['מַכְנִיסִים מַסְמֵר לַשֶּׁקַע', null, 1], ['נוֹגְעִים בְּמֶתֶג בְּיָדַיִם רְטֻבּוֹת', '💦', 1], ['מוֹשְׁכִים אֶת הַתֶּקַע בַּחוּט', null, 1], ['מְיַבְּשִׁים שֵׂעָר בְּתוֹךְ הָאַמְבַּטְיָה', '🛁', 1], ['מְעִיפִים עֲפִיפוֹן לְיַד חוּטֵי חַשְׁמַל', '🪁', 1], ['מַפְעִילִים מַכְשִׁיר שֶׁהַחוּט שֶׁלּוֹ קָרוּעַ', null, 1]],
    ['שִׁמּוּשׁ בָּטוּחַ', 'מְסֻכָּן'], ['כָּךְ שׁוֹמְרִים עַל כְּלָלֵי הַבְּטִיחוּת בְּחַשְׁמַל.', 'זֶה מְסֻכָּן: גּוּף הָאָדָם מוֹלִיךְ חַשְׁמַל, וְאֶפְשָׁר לְהִתְחַשְׁמֵל.']);
  var NEED = [['לִרְאוֹת בַּחֹשֶׁךְ', 'מְנוֹרָה'], ['לְדַבֵּר עִם מִי שֶׁרָחוֹק', 'טֵלֵפוֹן'], ['לִשְׁמֹר מָזוֹן קַר', 'מְקָרֵר'], ['לְהָזִיז אֲוִיר בְּיוֹם חַם', 'מְאַוְרֵר'], ['לְחַמֵּם מַיִם לְתֵה', 'קוּמְקוּם חַשְׁמַלִּי'], ['לְנַקּוֹת אָבָק מִשָּׁטִיחַ', 'שׁוֹאֵב אָבָק'], ['לִכְבֹּס בְּגָדִים', 'מְכוֹנַת כְּבִיסָה'], ['לְהַשְׁמִיעַ מוּזִיקָה חֲזָקָה בִּמְסִבָּה', 'רַמְקוֹל']];
  function needQ(r, K, tip) {
    var x = K.pick(r, NEED);
    return Q(r, K, { text: 'הַצֹּרֶךְ: ' + x[0] + '. אֵיזֶה מַכְשִׁיר חַשְׁמַלִּי הוּא פִּתְרוֹן?', answer: x[1], options: K.opts(r, x[1], NEED.map(function (n) { return n[1]; }), 4), tip: tip, ex: [{ say: 'מְחַפְּשִׂים מַכְשִׁיר שֶׁעוֹנֶה בְּדִיּוּק עַל הַצֹּרֶךְ: ' + x[1] + '.' }] });
  }

  // ---------- technology ----------
  var CMP = [
    ['כּוֹס זְכוּכִית', 'כּוֹס חַד־פַּעֲמִית', [['אֶפְשָׁר לְהִשְׁתַּמֵּשׁ בָּהּ שׁוּב וָשׁוּב', 'שִׁמּוּשׁ חוֹזֵר', 1, 0], ['יוֹצֶרֶת הַרְבֵּה פְּסֹלֶת', 'יוֹצֶרֶת פְּסֹלֶת', 0, 1], ['עֲלוּלָה לְהִשָּׁבֵר', 'עֲלוּלָה לְהִשָּׁבֵר', 1, 0]]],
    ['מַטְאֲטֵא', 'שׁוֹאֵב אָבָק', [['צָרִיךְ חַשְׁמַל', 'צָרִיךְ חַשְׁמַל', 0, 1], ['מְנַקֶּה מַהֵר', 'מְנַקֶּה מַהֵר', 0, 1], ['זוֹל וּפָשׁוּט', 'זוֹל וּפָשׁוּט', 1, 0]]],
    ['מַסְחֵטָה יָדָנִית', 'מַסְחֵטָה חַשְׁמַלִּית', [['צְרִיכָה חַשְׁמַל', 'צְרִיכָה חַשְׁמַל', 0, 1], ['סוֹחֶטֶת מַהֵר', 'סוֹחֶטֶת מַהֵר', 0, 1], ['זוֹלָה יוֹתֵר', 'זוֹלָה', 1, 0]]],
    ['אוֹפַנַּיִם', 'קוֹרְקִינֶט חַשְׁמַלִּי', [['צָרִיךְ לְהַטְעִין בְּחַשְׁמַל', 'צָרִיךְ הַטְעָנָה', 0, 1], ['נוֹסְעִים בְּכֹחַ הָרַגְלַיִם', 'כֹּחַ הָרַגְלַיִם', 1, 0], ['קַל לַעֲלוֹת בַּעֲלִיָּה', 'קַל בַּעֲלִיָּה', 0, 1]]]
  ];
  function cmpTab(r, K, tip) {
    var c = K.pick(r, CMP), k = K.ri(r, 0, 2), flip = r() < 0.5, A = flip ? [c[1], c[0]] : [c[0], c[1]], W = [116, 92, 92], row = c[2][k], a = row[2] ? c[0] : c[1];
    var rows = [['', A[0], A[1]]].concat(c[2].map(function (x) { var v = [x[2] ? YES : NO, x[3] ? YES : NO]; return [x[1], flip ? v[1] : v[0], flip ? v[0] : v[1]]; }));
    return Q(r, K, { text: 'לְפִי הַטַּבְלָה, עַל מִי נָכוֹן לוֹמַר: ' + row[0] + '?', svg: T(rows, W), answer: a, options: [A[0], A[1], 'עַל שְׁנֵיהֶם'], keep: true, tip: tip, ex: [{ say: 'מוֹצְאִים אֶת הַשּׁוּרָה, וּמְחַפְּשִׂים בָּהּ "כֵּן".', svg: T(rows, W, [(k + 1) + ',1', (k + 1) + ',2']) }, { say: 'לְכָל פִּתְרוֹן יֵשׁ יִתְרוֹנוֹת וְיֵשׁ חֶסְרוֹנוֹת.' }] });
  }
  function wasteTab(r, K, tip) {
    var U = ['בַּקְבּוּקֵי פְּלַסְטִיק', 'שַׂקִּיּוֹת', 'כּוֹסוֹת חַד־פַּעֲמִיּוֹת', 'דַּפֵּי נְיָר'], V = K.sample(r, [12, 15, 18, 20, 24, 25, 30, 35, 40], 4), W = [170, 120], t = K.ri(r, 0, 2), m = V.indexOf(Math.max.apply(null, V)), l = V.indexOf(Math.min.apply(null, V)), s = V[m] + V[l];
    var rows = [['הַפְּסֹלֶת בַּכִּתָּה בְּשָׁבוּעַ', 'כַּמָּה פְּרִיטִים']].concat(U.map(function (u, i) { return [u, V[i]]; }));
    if (t === 0) return Q(r, K, { text: 'מֵאֵיזֶה סוּג הָיְתָה הֲכִי הַרְבֵּה פְּסֹלֶת?', svg: T(rows, W), answer: U[m], options: U.slice(), tip: tip, ex: [{ say: 'מְחַפְּשִׂים אֶת הַמִּסְפָּר הַגָּדוֹל בְּיוֹתֵר: ' + V[m] + '.', svg: T(rows, W, [(m + 1) + ',1']) }] });
    if (t === 1) return Q(r, K, { text: 'כַּמָּה פְּרִיטִים בְּיַחַד: ' + U[m] + ' וְגַם ' + U[l] + '?', svg: T(rows, W), answer: s, options: nums(s, [V[m], V[m] - V[l], s + 10]), tip: tip, ex: [{ say: 'מוֹצְאִים אֶת שְׁתֵּי הַשּׁוּרוֹת וּמְחַבְּרִים.', svg: T(rows, W, [(m + 1) + ',1', (l + 1) + ',1']) }, { say: 'בְּיַחַד ' + s + ' פְּרִיטִים.', big: V[m] + ' + ' + V[l] + ' = ' + s, ltr: true }] });
    return Q(r, K, { text: 'כָּל הַיְּלָדִים הֵבִיאוּ בַּקְבּוּק רַב־פַּעֲמִי. אֵיזוֹ שׁוּרָה תִּקְטַן?', svg: T(rows, W), answer: U[0], options: U.slice(), tip: tip, ex: [{ say: 'בַּקְבּוּק רַב־פַּעֲמִי מְמַלְּאִים שׁוּב וָשׁוּב, וְלֹא זוֹרְקִים בַּקְבּוּקִים.', svg: T(rows, W, ['1,0', '1,1']) }] });
  }
  var wasteSort = sorting('מַקְטִין פְּסֹלֶת אוֹ מוֹסִיף פְּסֹלֶת?', [['בַּקְבּוּק רַב־פַּעֲמִי לְבֵית הַסֵּפֶר', null, 0], ['קֻפְסַת אֹכֶל בִּמְקוֹם שַׂקִּית', '🍱', 0], ['בַּקְבּוּקִים רֵיקִים לְפַח הַמִּחְזוּר', '♻️', 0], ['כְּתִיבָה עַל שְׁנֵי צִדֵּי הַדַּף', '📄', 0], ['תִּקּוּן צַעֲצוּעַ שֶׁנִּשְׁבַּר', '🧸', 0], ['סַל בַּד לַקְּנִיּוֹת', '🧺', 0],
    ['כּוֹס חַד־פַּעֲמִית בְּכָל שְׁתִיָּה', '🥤', 1], ['שַׂקִּית חֲדָשָׁה בְּכָל קְנִיָּה', '🛍️', 1], ['בַּקְבּוּק מַיִם חָדָשׁ בְּכָל יוֹם', null, 1], ['צַלָּחוֹת חַד־פַּעֲמִיּוֹת בְּכָל אֲרוּחָה', '🍽️', 1]],
    ['מַקְטִין אֶת הַפְּסֹלֶת', 'מוֹסִיף פְּסֹלֶת'], ['מִשְׁתַּמְּשִׁים שׁוּב בְּאוֹתוֹ מוּצָר אוֹ מְמַחְזְרִים, וְכָךְ יֵשׁ פָּחוֹת פְּסֹלֶת.', 'מוּצָר חַד־פַּעֲמִי נִזְרָק אַחֲרֵי שִׁמּוּשׁ אֶחָד, וְהַפְּסֹלֶת מִצְטַבֶּרֶת.']);
  function binsQ(r, K, tip) {
    var a = K.ri(r, 8, 15), b = K.ri(r, 1, 6), n = [a, b], N = ['לִפְנֵי', 'אַחֲרֵי'], t = K.ri(r, 0, 2), k = t === 1 ? 1 : 0, svg = bins(n, N), pre = 'פַּח הַבַּקְבּוּקִים לִפְנֵי שֶׁעָבְרוּ לְבַקְבּוּק רַב־פַּעֲמִי, וְאַחֲרֵי. ';
    if (t < 2) return Q(r, K, { text: pre + 'כַּמָּה בַּקְבּוּקִים יֵשׁ בַּפַּח שֶׁ' + N[k] + '?', svg: svg, answer: n[k], options: nums(n[k], [n[1 - k], n[k] + 1, n[k] - 1]), tip: tip, ex: [{ say: 'סוֹפְרִים אֶת הַבַּקְבּוּקִים בַּפַּח: ' + n[k] + '.', svg: bins(n, N, k) }] });
    return Q(r, K, { text: pre + 'בְּכַמָּה בַּקְבּוּקִים יֵשׁ פָּחוֹת בַּפַּח שֶׁאַחֲרֵי?', svg: svg, answer: a - b, options: nums(a - b, [a, b, a + b]), tip: tip, ex: [{ say: 'סוֹפְרִים בְּכָל פַּח: ' + a + ' וְ־' + b + '.', svg: bins(n, N, 1) }, { say: 'מְחַסְּרִים. בַּקְבּוּק רַב־פַּעֲמִי מַקְטִין אֶת הַפְּסֹלֶת.', big: a + ' − ' + b + ' = ' + (a - b), ltr: true }] });
  }
  function clothQ(r, K, tip) {
    var lv = K.shuffle(r, [0, 1, 2]), t = K.ri(r, 0, 2), want = t === 2 ? 2 : 0, a = lv.indexOf(want), pre = 'שָׁפְכוּ כּוֹס מַיִם עַל כָּל בַּד. ';
    return Q(r, K, { text: pre + ['מֵאֵיזֶה בַּד כְּדַאי לְהָכִין מְעִיל גֶּשֶׁם?', 'דֶּרֶךְ אֵיזֶה בַּד הַמַּיִם לֹא עָבְרוּ?', 'דֶּרֶךְ אֵיזֶה בַּד עָבְרוּ הֲכִי הַרְבֵּה מַיִם?'][t], svg: cloths(lv), answer: 'בַּד ' + LET[a], options: ['בַּד א', 'בַּד ב', 'בַּד ג'], keep: true, tip: tip,
      ex: [{ say: want ? 'מְחַפְּשִׂים אֶת הַכּוֹס שֶׁיֵּשׁ בָּהּ הֲכִי הַרְבֵּה מַיִם.' : 'מְחַפְּשִׂים אֶת הַכּוֹס שֶׁנִּשְׁאֲרָה רֵיקָה. הַמַּיִם לֹא עָבְרוּ דֶּרֶךְ הַבַּד שֶׁמֵּעָלֶיהָ.', svg: cloths(lv, a) }].concat(t === 0 ? [{ say: 'מְעִיל גֶּשֶׁם צָרִיךְ בַּד שֶׁמַּיִם לֹא עוֹבְרִים דַּרְכּוֹ.' }] : []) });
  }
  function bottles(r, K, tip) {
    var n = K.pick(r, [10, 20, 30]), d = K.ri(r, 2, 5);
    return Q(r, K, { text: 'בַּכִּתָּה ' + n + ' יְלָדִים. כָּל יֶלֶד זוֹרֵק בַּקְבּוּק אֶחָד בְּיוֹם. כַּמָּה בַּקְבּוּקִים נִזְרָקִים בְּ־' + d + ' יָמִים?', pic: '♻️', answer: n * d, options: nums(n * d, [n + d, n * (d - 1), n * (d + 1)]), tip: tip, ex: [{ say: 'בְּכָל יוֹם נִזְרָקִים ' + n + ' בַּקְבּוּקִים. כּוֹפְלִים בְּמִסְפַּר הַיָּמִים.', big: n + ' × ' + d + ' = ' + n * d, ltr: true }] });
  }

  // ---------- plants ----------
  function potsQ(r, K, tip) {
    var a = K.ri(r, 4, 7) * 2, b = K.ri(r, 1, 2) * 2, flip = r() < 0.5, h = flip ? [b, a] : [a, b], N = flip ? ['בְּלִי מַיִם', 'עִם מַיִם'] : ['עִם מַיִם', 'בְּלִי מַיִם'], dry = flip ? [1, 0] : [0, 1], svg = pots(h, N, dry), t = K.ri(r, 0, 3), k = t === 1 ? 1 : 0, wet = flip ? 1 : 0;
    var pre = 'שְׁנֵי צְמָחִים גָּדְלוּ שְׁבוּעַיִם, אֶחָד מֵהֶם בְּלִי מַיִם. ';
    if (t < 2) return Q(r, K, { text: pre + 'מָה גֹּבַהּ הַצֶּמַח שֶׁגָּדַל ' + N[k] + ', בְּסֶנְטִימֶטְרִים?', svg: svg, answer: h[k], options: nums(h[k], [h[1 - k], h[k] + 2, h[k] - 2]), tip: tip, ex: [{ say: 'מוֹתְחִים קַו מֵרֹאשׁ הַצֶּמַח אֶל הַסַּרְגֵּל. בֵּין קַו לְקַו יֵשׁ 2.', svg: pots(h, N, dry, k) }, { say: 'הַגֹּבַהּ הוּא ' + h[k] + ' סֶנְטִימֶטְרִים.' }] });
    if (t === 2) return Q(r, K, { text: pre + 'בְּכַמָּה סֶנְטִימֶטְרִים גָּבוֹהַּ יוֹתֵר הַצֶּמַח שֶׁקִּבֵּל מַיִם?', svg: svg, answer: a - b, options: nums(a - b, [a, b, a + b]), tip: tip, ex: [{ say: 'קוֹרְאִים אֶת שְׁנֵי הַגְּבָהִים: ' + a + ' וְ־' + b + '.', svg: pots(h, N, dry, wet) }, { say: 'מְחַסְּרִים.', big: a + ' − ' + b + ' = ' + (a - b), ltr: true }] });
    return Q(r, K, { text: pre + 'מָה לוֹמְדִים מֵהַנִּסּוּי?', svg: svg, answer: 'צֶמַח צָרִיךְ מַיִם כְּדֵי לִגְדֹּל', options: ['צֶמַח צָרִיךְ מַיִם כְּדֵי לִגְדֹּל', 'צֶמַח גָּדֵל טוֹב יוֹתֵר בְּלִי מַיִם', 'מַיִם לֹא מַשְׁפִּיעִים עַל צֶמַח'], tip: tip, ex: [{ say: 'הַצֶּמַח שֶׁקִּבֵּל מַיִם גָּבוֹהַּ וְיָרֹק. הַצֶּמַח בְּלִי מַיִם נָמוּךְ וְנָבוּל.', svg: pots(h, N, dry, wet) }] });
  }
  function lightTab(r, K, tip) {
    var a = K.ri(r, 8, 12), b = K.ri(r, 2, 5), flip = r() < 0.5, W = [90, 110, 100], t = K.ri(r, 0, 2), R = [['בָּאוֹר', 'יְרֻקִּים', a], ['בַּחֹשֶׁךְ', 'צְהַבְהַבִּים', b]], k = K.ri(r, 0, 1), rows;
    if (flip) R.reverse(); rows = [['הֶעָצִיץ', 'צֶבַע הֶעָלִים', 'מִסְפַּר הֶעָלִים']].concat(R);
    if (t === 0) return Q(r, K, { text: 'כַּמָּה עָלִים יֵשׁ לַצֶּמַח שֶׁגָּדַל ' + R[k][0] + '?', svg: T(rows, W), answer: R[k][2], options: nums(R[k][2], [R[1 - k][2], a + b, a - b]), tip: tip, ex: [{ say: 'קוֹרְאִים בַּשּׁוּרָה "' + R[k][0] + '" אֶת מִסְפַּר הֶעָלִים.', svg: T(rows, W, [(k + 1) + ',2']) }] });
    if (t === 1) return Q(r, K, { text: 'אֵיפֹה גָּדַל הַצֶּמַח שֶׁהֶעָלִים שֶׁלּוֹ יְרֻקִּים וְרַבִּים?', svg: T(rows, W), answer: 'בָּאוֹר', options: ['בָּאוֹר', 'בַּחֹשֶׁךְ', 'אֵין הֶבְדֵּל'], keep: true, tip: tip, ex: [{ say: 'בַּשּׁוּרָה "בָּאוֹר" הֶעָלִים יְרֻקִּים, וְיֵשׁ ' + a + ' עָלִים.', svg: T(rows, W, [(flip ? 2 : 1) + ',1', (flip ? 2 : 1) + ',2']) }, { say: 'צֶמַח צָרִיךְ אוֹר כְּדֵי לִגְדֹּל וּלְהִתְפַּתֵּחַ.' }] });
    return Q(r, K, { text: 'בְּכַמָּה עָלִים יֵשׁ יוֹתֵר לַצֶּמַח שֶׁגָּדַל בָּאוֹר?', svg: T(rows, W), answer: a - b, options: nums(a - b, [a, b, a + b]), tip: tip, ex: [{ say: 'קוֹרְאִים אֶת שְׁנֵי הַמִּסְפָּרִים וּמְחַסְּרִים.', svg: T(rows, W, ['1,2', '2,2']) }, { say: 'הַהֶבְדֵּל הוּא ' + (a - b) + ' עָלִים.', big: a + ' − ' + b + ' = ' + (a - b), ltr: true }] });
  }
  var plantNeed = sorting('צֹרֶךְ קִיּוּם שֶׁל צֶמַח, אוֹ לֹא?', [['מַיִם', '💧', 0], ['אוֹר', '☀️', 0], ['אֲוִיר', null, 0], ['קַרְקַע', null, 0], ['טֶמְפֶּרָטוּרָה מַתְאִימָה', '🌡️', 0], ['מוּזִיקָה', '🎵', 1], ['עָצִיץ צִבְעוֹנִי', null, 1], ['סֶרֶט קִשּׁוּט', '🎀', 1], ['שֶׁלֶט עִם שֵׁם', null, 1], ['לִטּוּף', null, 1]],
    ['צֹרֶךְ קִיּוּם שֶׁל צֶמַח', 'לֹא צֹרֶךְ קִיּוּם'], ['בְּלִי זֶה הַצֶּמַח לֹא יָכוֹל לִחְיוֹת וְלִגְדֹּל.', 'הַצֶּמַח יָכוֹל לִחְיוֹת וְלִגְדֹּל גַּם בְּלִי זֶה.']);
  var ROLE = ['קוֹלֵט מַיִם וְאוֹחֵז בַּקַּרְקַע', 'מוֹבִיל מַיִם וְנוֹשֵׂא עָלִים', 'קוֹלֵט אֶת אוֹר הַשֶּׁמֶשׁ', 'מְשַׁמֵּשׁ לִרְבִיָּה', 'שׁוֹמֵר עַל הַזְּרָעִים וּמֵפִיץ אוֹתָם'];
  function organMark(r, K, tip) {
    var k = K.ri(r, 0, 4), THE = ['הַשֹּׁרֶשׁ', 'הַגִּבְעוֹל', 'הֶעָלֶה', 'הַפֶּרַח', 'הַפְּרִי'];
    if (r() < 0.5) return Q(r, K, { text: 'עַל אֵיזֶה אֵיבָר שֶׁל הַצֶּמַח מַצְבִּיעַ הַחֵץ?', svg: plant(k), answer: ORG[k], options: K.opts(r, ORG[k], ORG, 4), tip: tip, ex: [{ say: 'הַחֵץ מַצְבִּיעַ עַל ' + THE[k] + '.', svg: plant(k) }, { say: THE[k] + ' ' + ROLE[k] + '.' }] });
    return Q(r, K, { text: 'מָה הַתַּפְקִיד שֶׁל הָאֵיבָר שֶׁהַחֵץ מַצְבִּיעַ עָלָיו?', svg: plant(k), answer: ROLE[k], options: K.opts(r, ROLE[k], ROLE, 4), tip: tip, ex: [{ say: 'הַחֵץ מַצְבִּיעַ עַל ' + THE[k] + '.', svg: plant(k) }, { say: THE[k] + ' ' + ROLE[k] + '.' }] });
  }
  var ORG6 = ORG.concat(['זֶרַע']), ORGW = ['הַשֹּׁרֶשׁ קוֹלֵט מַיִם וְאוֹחֵז אֶת הַצֶּמַח בַּקַּרְקַע.', 'הַגִּבְעוֹל מוֹבִיל מַיִם וְנוֹשֵׂא עָלִים, פְּרָחִים וּפֵרוֹת.', 'הֶעָלֶה קוֹלֵט אֶת אוֹר הַשֶּׁמֶשׁ.', 'הַפֶּרַח מְשַׁמֵּשׁ לִרְבִיָּה: מִמֶּנּוּ מִתְפַּתֵּחַ פְּרִי.', 'בְּתוֹךְ הַפְּרִי נִמְצָאִים הַזְּרָעִים.', 'מֵהַזֶּרַע נוֹבֵט צֶמַח חָדָשׁ.'];
  var organSort = sorting('אֵיזֶה אֵיבָר שֶׁל הַצֶּמַח?', [['קוֹלֵט מַיִם מֵהַקַּרְקַע', '💧', 0], ['אוֹחֵז אֶת הַצֶּמַח בַּקַּרְקַע', null, 0], ['מוֹבִיל מַיִם אֶל הֶעָלִים', null, 1], ['נוֹשֵׂא אֶת הֶעָלִים וְהַפְּרָחִים', null, 1], ['קוֹלֵט אֶת אוֹר הַשֶּׁמֶשׁ', '☀️', 2], ['מוֹשֵׁךְ דְּבוֹרִים בְּצֶבַע וּבְרֵיחַ', '🐝', 3], ['בְּתוֹכוֹ נִמְצָאִים הַזְּרָעִים', null, 4], ['מִמֶּנּוּ נוֹבֵט צֶמַח חָדָשׁ', '🌱', 5]], ORG6, ORGW);
  var eatSort = sorting('אֵיזֶה חֵלֶק שֶׁל הַצֶּמַח אוֹכְלִים?', [['גֶּזֶר', '🥕', 0], ['צְנוֹן', null, 0], ['סֶלֶק', null, 0], ['חַסָּה', '🥬', 2], ['כְּרוּב', '🥬', 2], ['פֶּטְרוֹזִילְיָה', '🌿', 2], ['כְּרוּבִית', null, 3], ['בְּרוֹקוֹלִי', '🥦', 3], ['עַגְבָנִיָּה', '🍅', 4], ['מְלָפְפוֹן', '🥒', 4], ['תַּפּוּחַ', '🍎', 4], ['אֲפוּנָה', '🫛', 5], ['חוּמוּס', null, 5], ['גַּרְעִינֵי חַמָּנִית', '🌻', 5]],
    ORG6, ['זֶה שֹׁרֶשׁ עָבֶה שֶׁגָּדֵל בְּתוֹךְ הָאֲדָמָה.', 'זֶה גִּבְעוֹל.', 'אוֹכְלִים אֶת הֶעָלִים שֶׁל הַצֶּמַח.', 'אוֹכְלִים אֶת הַפְּרָחִים הַצְּפוּפִים לִפְנֵי שֶׁנִּפְתְּחוּ.', 'זֶה פְּרִי: בְּתוֹכוֹ יֵשׁ זְרָעִים.', 'אוֹכְלִים אֶת הַזְּרָעִים שֶׁל הַצֶּמַח.']);
  function dyeTab(r, K, tip) {
    var c = K.pick(r, [['כָּחֹל', 'כְּחַלְחַל', 'כְּחֻלִּים'], ['אָדֹם', 'וְרַדְרַד', 'אֲדֻמִּים']]), W = [130, 160], t = K.ri(r, 0, 2), rows = [['הַזְּמַן', 'צֶבַע עֲלֵי הַכּוֹתֶרֶת'], ['בַּהַתְחָלָה', 'לְבָנִים'], ['אַחֲרֵי 3 שָׁעוֹת', 'קָצֶה ' + c[1]], ['אַחֲרֵי יוֹם', c[2]]], pre = 'שָׂמוּ פֶּרַח לָבָן בְּמַיִם בְּצֶבַע ' + c[0] + '. ';
    if (t === 0) return Q(r, K, { text: pre + 'מָה צֶבַע עֲלֵי הַכּוֹתֶרֶת אַחֲרֵי יוֹם?', svg: T(rows, W), answer: c[2], options: [c[2], 'לְבָנִים', 'יְרֻקִּים'], tip: tip, ex: [{ say: 'קוֹרְאִים בַּשּׁוּרָה "אַחֲרֵי יוֹם".', svg: T(rows, W, ['3,1']) }] });
    if (t === 1) return Q(r, K, { text: pre + 'דֶּרֶךְ אֵיזֶה אֵיבָר עָלוּ הַמַּיִם אֶל הַפֶּרַח?', svg: T(rows, W), answer: 'גִּבְעוֹל', options: ['גִּבְעוֹל', 'עָלֶה', 'פְּרִי', 'זֶרַע'], tip: tip, ex: [{ say: 'הַמַּיִם הַצְּבוּעִים עָלוּ בְּתוֹךְ הַגִּבְעוֹל עַד עֲלֵי הַכּוֹתֶרֶת.', svg: T(rows, W, ['2,1', '3,1']) }] });
    return Q(r, K, { text: pre + 'מָה לוֹמְדִים מֵהַנִּסּוּי?', svg: T(rows, W), answer: 'הַגִּבְעוֹל מוֹבִיל מַיִם', options: ['הַגִּבְעוֹל מוֹבִיל מַיִם', 'הַפֶּרַח לֹא צָרִיךְ מַיִם', 'הַצֶּבַע בָּא מֵהָאֲוִיר'], tip: tip, ex: [{ say: 'הַצֶּבַע הִגִּיעַ לַפֶּרַח עִם הַמַּיִם, וְהַמַּיִם עָבְרוּ בַּגִּבְעוֹל.', svg: T(rows, W, ['2,1', '3,1']) }] });
  }
  var CYF = ['נְבִיטָה', 'צְמִיחָה', 'פְּרִיחָה', 'הִתְפַּתְּחוּת פֵּרוֹת', 'הֲפָצַת זְרָעִים'];
  function cycleQ(r, K, tip) {
    var k = K.ri(r, 0, 4), n = (k + 1) % 5;
    if (r() < 0.5) return Q(r, K, { text: 'אֵיזֶה שָׁלָב חָסֵר בְּמַחֲזוֹר הַחַיִּים שֶׁל הַצֶּמַח?', svg: cycle(k), answer: CYF[k], options: K.opts(r, CYF[k], CYF, 4), tip: tip, ex: [{ say: 'הוֹלְכִים לְפִי הַחִצִּים, מִיָּמִין לִשְׂמֹאל.', svg: cycle(null, k) }, { say: 'הַשָּׁלָב הֶחָסֵר: ' + CYF[k] + '.' }] });
    return Q(r, K, { text: 'בְּמַחֲזוֹר הַחַיִּים שֶׁל צֶמַח, מָה בָּא מִיָּד אַחֲרֵי הַשָּׁלָב: ' + CYF[k] + '?', answer: CYF[n], options: K.opts(r, CYF[n], CYF.filter(function (x, i) { return i !== k; }), 4), tip: tip, ex: [{ say: 'אַחֲרֵי ' + CYF[k] + ' בָּא הַשָּׁלָב: ' + CYF[n] + '.', svg: cycle(null, n) }, { say: n === 0 ? 'מֵהַזְּרָעִים שֶׁהוּפְצוּ נוֹבְטִים צְמָחִים חֲדָשִׁים, וְהַכֹּל מַתְחִיל שׁוּב.' : 'כָּךְ הַצֶּמַח מִתְפַּתֵּחַ, שָׁלָב אַחֲרֵי שָׁלָב.' }] });
  }
  var dispSort = sorting('אֵיךְ הַזֶּרַע מוּפָץ?', [['זֶרַע קַל עִם צִיצִית שְׂעָרוֹת', '🌬️', 0], ['זֶרַע עִם כָּנָף דַּקָּה', '🌬️', 0], ['פְּרִי עִם קוֹצִים שֶׁנִּדְבָּקִים לְפַרְוָה', '🐕', 1], ['פְּרִי מָתוֹק שֶׁצִּפּוֹרִים אוֹכְלוֹת', '🐦', 1], ['בַּלּוּט שֶׁעוֹרְבָנִי טוֹמֵן בָּאֲדָמָה', '🐦', 1], ['אֱגוֹז קוֹקוּס שֶׁצָּף בַּיָּם', '🥥', 2], ['תַּרְמִיל יָבֵשׁ שֶׁנִּפְתָּח בְּבַת אַחַת', null, 3]],
    ['בָּרוּחַ', 'בְּעֶזְרַת בַּעֲלֵי חַיִּים', 'בַּמַּיִם', 'הַצֶּמַח זוֹרֵק אוֹתוֹ'], ['זֶרַע קַל עִם צִיצִית אוֹ כָּנָף נִשָּׂא בָּרוּחַ לְמֶרְחָק.', 'בַּעֲלֵי חַיִּים נוֹשְׂאִים אֶת הַזְּרָעִים לְמָקוֹם אַחֵר.', 'פְּרִי שֶׁצָּף נִסְחָף בַּמַּיִם לְמָקוֹם חָדָשׁ.', 'כְּשֶׁהַתַּרְמִיל נִפְתָּח בְּכֹחַ, הַזְּרָעִים עָפִים הַחוּצָה.']);
  function germTab(r, K, tip) {
    var a = K.ri(r, 7, 10), c = K.ri(r, 0, 1), R = K.shuffle(r, [['רָטֹב, בַּחֶדֶר', a, 0], ['יָבֵשׁ, בַּחֶדֶר', 0, 1], ['רָטֹב, בַּמְּקָרֵר', c, 2]]), W = [70, 130, 100], t = K.ri(r, 0, 2), k = K.ri(r, 0, 2), z;
    var rows = [['הַצַּלַּחַת', 'צֶמֶר הַגֶּפֶן', 'נָבְטוּ מִתּוֹךְ 10']].concat(R.map(function (x, i) { return [LET[i], x[0], x[1]]; }));
    if (t === 0) return Q(r, K, { text: 'כַּמָּה זְרָעִים לֹא נָבְטוּ בְּצַלַּחַת ' + LET[k] + '?', svg: T(rows, W), answer: 10 - R[k][1], options: nums(10 - R[k][1], [R[k][1], 10, 5]), tip: tip, ex: [{ say: 'הָיוּ 10 זְרָעִים, וְנָבְטוּ ' + R[k][1] + '.', svg: T(rows, W, [(k + 1) + ',2']) }, { say: 'מְחַסְּרִים.', big: '10 − ' + R[k][1] + ' = ' + (10 - R[k][1]), ltr: true }] });
    if (t === 1) { z = R.map(function (x) { return x[2]; }).indexOf(0); return Q(r, K, { text: 'בְּאֵיזוֹ צַלַּחַת נָבְטוּ הֲכִי הַרְבֵּה זְרָעִים?', svg: T(rows, W), answer: LET[z], options: ['א', 'ב', 'ג'], keep: true, tip: tip, ex: [{ say: 'מְחַפְּשִׂים אֶת הַמִּסְפָּר הַגָּדוֹל: ' + a + '.', svg: T(rows, W, [(z + 1) + ',2']) }, { say: 'שָׁם הָיוּ לַזְּרָעִים גַּם מַיִם וְגַם חֹם מַתְאִים.' }] }); }
    z = R.map(function (x) { return x[2]; }).indexOf(k = K.ri(r, 1, 2));
    return Q(r, K, { text: 'מָה הָיָה חָסֵר לַזְּרָעִים בְּצַלַּחַת ' + LET[z] + '?', svg: T(rows, W), answer: k === 1 ? 'מַיִם' : 'חֹם מַתְאִים', options: ['מַיִם', 'חֹם מַתְאִים', 'צֶמֶר גֶּפֶן'], keep: true, tip: tip, ex: [{ say: k === 1 ? 'צֶמֶר הַגֶּפֶן יָבֵשׁ. בְּלִי מַיִם זֶרַע לֹא נוֹבֵט.' : 'בַּמְּקָרֵר קַר מִדַּי. זֶרַע צָרִיךְ טֶמְפֶּרָטוּרָה מַתְאִימָה כְּדֵי לִנְבֹּט.', svg: T(rows, W, [(z + 1) + ',1', (z + 1) + ',2']) }] });
  }

  // ---------- the variety of plants ----------
  var FAM = ['מַצְלִיבִים', 'פַּרְפַּרְנִיִּים', 'מִשְׁפָּחָה אַחֶרֶת'];
  function flowerQ(r, K, tip) {
    var k = K.ri(r, 0, 2), c = K.pick(r, ['pk', 'pu', 'yl', 'wh']);
    return Q(r, K, { text: 'לְאֵיזוֹ מִשְׁפָּחָה מַתְאִים הַפֶּרַח שֶׁבַּצִּיּוּר?', svg: flower(k, c), answer: FAM[k], options: FAM.slice(), keep: true, tip: tip,
      ex: [{ say: ['לַפֶּרַח 4 עֲלֵי כּוֹתֶרֶת שֶׁמְּסֻדָּרִים כְּמוֹ צְלָב.', 'הַפֶּרַח דּוֹמֶה לְפַרְפַּר: עֲלֵה כּוֹתֶרֶת גָּדוֹל לְמַעְלָה, שְׁנַיִם בַּצְּדָדִים וְסִירָה לְמַטָּה.', 'לַפֶּרַח 6 עֲלֵי כּוֹתֶרֶת צָרִים. הוּא לֹא דּוֹמֶה לִצְלָב וְלֹא לְפַרְפַּר.'][k], svg: flower(k, c) }, { say: ['זֶה הַסִּימָן שֶׁל מִשְׁפַּחַת הַמַּצְלִיבִים.', 'זֶה הַסִּימָן שֶׁל מִשְׁפַּחַת הַפַּרְפַּרְנִיִּים.', 'לָכֵן הוּא שַׁיָּךְ לְמִשְׁפָּחָה אַחֶרֶת.'][k] }] });
  }
  var famSort = sorting('לְאֵיזוֹ מִשְׁפָּחָה?', [['חַרְדָּל', null, 0], ['צְנוֹן', null, 0], ['כְּרוּב', '🥬', 0], ['כְּרוּבִית', null, 0], ['בְּרוֹקוֹלִי', '🥦', 0], ['אֲפוּנָה', '🫛', 1], ['שְׁעוּעִית', '🫘', 1], ['פּוֹל', null, 1], ['חוּמוּס', null, 1], ['עֲדָשִׁים', null, 1], ['תֻּרְמוֹס', null, 1], ['תִּלְתָּן', '☘️', 1]],
    ['מַצְלִיבִים', 'פַּרְפַּרְנִיִּים'], ['לַפְּרָחִים שֶׁל הַצֶּמַח הַזֶּה 4 עֲלֵי כּוֹתֶרֶת כְּמוֹ צְלָב.', 'הַפְּרָחִים שֶׁל הַצֶּמַח הַזֶּה דּוֹמִים לְפַרְפַּר, וְהַפְּרִי הוּא תַּרְמִיל.']);
  var wildSort = sorting('צֶמַח בָּר אוֹ צֶמַח תַּרְבּוּת?', [['כַּלָּנִית בַּשָּׂדֶה', '🌺', 0], ['רַקֶּפֶת בֵּין הַסְּלָעִים', null, 0], ['חַרְצִית בְּצַד הַדֶּרֶךְ', '🌼', 0], ['חָצָב עַל הַגִּבְעָה', null, 0], ['סַבְיוֹן בִּשְׂדֵה בּוּר', null, 0], ['חִטָּה בִּשְׂדֵה הַחַקְלַאי', '🌾', 1], ['עַגְבָנִיָּה בַּחֲמָמָה', '🍅', 1], ['מְלָפְפוֹן בַּגִּנָּה', '🥒', 1], ['וֶרֶד בְּגִנַּת הַנּוֹי', '🌹', 1], ['עֵץ תַּפּוּחִים בַּמַּטָּע', '🍎', 1], ['תִּירָס בַּשָּׂדֶה', '🌽', 1]],
    ['צֶמַח בָּר', 'צֶמַח תַּרְבּוּת'], ['צֶמַח בָּר גָּדֵל בַּטֶּבַע בְּעַצְמוֹ, בְּלִי שֶׁאָדָם יְטַפֵּל בּוֹ.', 'צֶמַח תַּרְבּוּת הָאָדָם זוֹרֵעַ, מַשְׁקֶה וּמְגַדֵּל.']);
  function flowerTab(r, K, tip) {
    var P = K.shuffle(r, [0, 1, 2]), k = K.ri(r, 0, 1), z = P.indexOf(k), V = [[4, 'כְּמוֹ צְלָב'], [5, 'כְּמוֹ פַּרְפַּר'], [6, 'כְּמוֹ כּוֹכָב']], W = [70, 110, 120], rows = [['הַפֶּרַח', 'עֲלֵי כּוֹתֶרֶת', 'הַצּוּרָה']].concat(P.map(function (p, i) { return [LET[i], V[p][0], V[p][1]]; }));
    return Q(r, K, { text: 'אֵיזֶה פֶּרַח בַּטַּבְלָה יָכוֹל לִהְיוֹת מִמִּשְׁפַּחַת הַ' + FAM[k] + '?', svg: T(rows, W), answer: LET[z], options: ['א', 'ב', 'ג'], keep: true, tip: tip, ex: [{ say: k ? 'מְחַפְּשִׂים פֶּרַח שֶׁדּוֹמֶה לְפַרְפַּר.' : 'מְחַפְּשִׂים 4 עֲלֵי כּוֹתֶרֶת כְּמוֹ צְלָב.', svg: T(rows, W, [(z + 1) + ',1', (z + 1) + ',2']) }] });
  }
  var MADE = [['שֶׁמֶן זַיִת', 'זֵיתִים'], ['יַיִן', 'עֲנָבִים'], ['קֶמַח', 'חִטָּה'], ['חֻלְצַת כֻּתְנָה', 'צֶמַח הַכֻּתְנָה'], ['נְיָר', 'עֵצִים'], ['שֻׁלְחָן עֵץ', 'עֵצִים'], ['שׁוֹקוֹלָד', 'פּוֹלֵי קָקָאוֹ'], ['קֶטְשׁוֹפּ', 'עַגְבָנִיּוֹת'], ['טְחִינָה', 'שֻׁמְשׁוּם'], ['פּוֹפְּקוֹרְן', 'תִּירָס'], ['צִ׳יפְּס', 'תַּפּוּחֵי אֲדָמָה'], ['מִיץ תַּפּוּזִים', 'תַּפּוּזִים']];
  function madeQ(r, K, tip) {
    var x = K.pick(r, MADE), pool = MADE.map(function (m) { return m[1]; }).filter(function (v, i, A) { return A.indexOf(v) === i; });
    return Q(r, K, { text: 'מֵאֵיזֶה צֶמַח מְכִינִים ' + x[0] + '?', answer: x[1], options: K.opts(r, x[1], pool, 4), tip: tip, ex: [{ say: 'אֶת הַמּוּצָר הַזֶּה מְפִיקִים מִצֶּמַח: ' + x[1] + '.' }, { say: 'הָאָדָם מְעַבֵּד חֳמָרִים מִצְּמָחִים וּמֵכִין מֵהֶם מוּצָרִים.' }] });
  }
  var plantUse = sorting('לְמָה מְשַׁמֵּשׁ כָּאן הַצֶּמַח?', [['לֶחֶם מֵחִטָּה', '🍞', 0], ['סָלָט יְרָקוֹת', '🥗', 0], ['חֻלְצָה מִכֻּתְנָה', '👕', 1], ['גַּרְבֵּי כֻּתְנָה', '🧦', 1], ['שֻׁלְחָן מֵעֵץ', null, 2], ['כִּסֵּא מֵעֵץ', '🪑', 2], ['מִשְׁחָה מֵאָלוֹוֵרָה לִכְוִיָּה', null, 3], ['מַחְבֶּרֶת', '📓', 4], ['סֵפֶר', '📖', 4], ['זֵר פְּרָחִים', '💐', 5], ['עָצִיץ בַּסָּלוֹן', '🪴', 5]],
    ['מָזוֹן', 'לְבוּשׁ', 'רִהוּט', 'תְּרוּפוֹת', 'נְיָר', 'נוֹי'], ['אוֹכְלִים חֲלָקִים שֶׁל צְמָחִים.', 'מִסִּיבֵי צֶמַח הַכֻּתְנָה טוֹוִים חוּטִים וְאוֹרְגִים בַּד.', 'מֵעֵץ שֶׁל עֵצִים בּוֹנִים רָהִיטִים.', 'מֵחֵלֶק מֵהַצְּמָחִים מְכִינִים תְּרוּפוֹת.', 'נְיָר מְכִינִים מֵעֵץ שֶׁל עֵצִים.', 'צְמָחִים יָפִים מְקַשְּׁטִים אֶת הַבַּיִת וְהַגִּנָּה.']);
  var animalSort = sorting('מָה הַצֶּמַח נוֹתֵן כָּאן לְבַעַל הַחַיִּים?', [['צִפּוֹר בּוֹנָה קֵן בֵּין הָעֲנָפִים', '🐦', 1], ['זַחַל אוֹכֵל עָלֶה', '🐛', 0], ['דְּבוֹרָה אוֹסֶפֶת צוּף מִפֶּרַח', '🐝', 0], ['לְטָאָה מִתְחַבֵּאת מִתַּחַת לְשִׂיחַ', '🦎', 1], ['פָּרָה אוֹכֶלֶת עֵשֶׂב', '🐄', 0], ['קִפּוֹד יָשֵׁן בַּיּוֹם בְּתוֹךְ שִׂיחַ סָבוּךְ', '🦔', 1], ['עֵז אוֹכֶלֶת עָלִים מִשִּׂיחַ', '🐐', 0]],
    ['מָזוֹן', 'מִסְתּוֹר'], ['בַּעַל הַחַיִּים אוֹכֵל חֵלֶק שֶׁל הַצֶּמַח.', 'הַצֶּמַח מַסְתִּיר אֶת בַּעַל הַחַיִּים וּמֵגֵן עָלָיו.']);
  function yieldTab(r, K, tip) {
    var a = K.ri(r, 2, 4) * 10, b = a + K.ri(r, 2, 5) * 10, flip = r() < 0.5, R = [['שָׂדֶה פָּתוּחַ', a], ['חֲמָמָה', b]], W = [150, 150], t = K.ri(r, 0, 2), rows;
    if (flip) R.reverse(); rows = [['מְקוֹם הַגִּדּוּל', 'קִילוֹגְרָם עַגְבָנִיּוֹת']].concat(R);
    if (t === 0) return Q(r, K, { text: 'אֵיפֹה קָטְפוּ יוֹתֵר עַגְבָנִיּוֹת?', svg: T(rows, W), answer: 'חֲמָמָה', options: ['חֲמָמָה', 'שָׂדֶה פָּתוּחַ', 'אֵין הֶבְדֵּל'], keep: true, tip: tip, ex: [{ say: 'מַשְׁוִים אֶת שְׁנֵי הַמִּסְפָּרִים: ' + b + ' גָּדוֹל מִ־' + a + '.', svg: T(rows, W, [(flip ? 1 : 2) + ',1']) }, { say: 'בַּחֲמָמָה שׁוֹלְטִים בַּמַּיִם, בָּאוֹר וּבַטֶּמְפֶּרָטוּרָה, וְהַיְּבוּל גָּדֵל.' }] });
    if (t === 1) return Q(r, K, { text: 'בְּכַמָּה קִילוֹגְרָם קָטְפוּ יוֹתֵר בַּחֲמָמָה?', svg: T(rows, W), answer: b - a, options: nums(b - a, [a, b, a + b, b - a + 10]), tip: tip, ex: [{ say: 'מְחַסְּרִים אֶת הַמִּסְפָּר הַקָּטָן מֵהַגָּדוֹל.', svg: T(rows, W, ['1,1', '2,1']) }, { say: 'הַהֶבְדֵּל הוּא ' + (b - a) + ' קִילוֹגְרָם.', big: b + ' − ' + a + ' = ' + (b - a), ltr: true }] });
    return Q(r, K, { text: 'כַּמָּה קִילוֹגְרָם קָטְפוּ בְּיַחַד, בַּשָּׂדֶה וּבַחֲמָמָה?', svg: T(rows, W), answer: a + b, options: nums(a + b, [a, b, b - a, a + b + 10]), tip: tip, ex: [{ say: 'מְחַבְּרִים אֶת שְׁנֵי הַמִּסְפָּרִים.', svg: T(rows, W, ['1,1', '2,1']) }, { say: 'בְּיַחַד ' + (a + b) + ' קִילוֹגְרָם.', big: a + ' + ' + b + ' = ' + (a + b), ltr: true }] });
  }
  var impactSort = sorting('עוֹזֵר לַטֶּבַע אוֹ פּוֹגֵעַ בַּטֶּבַע?', [['שׁוֹתְלִים עֵצִים בַּשְּׁכוּנָה', '🌳', 0], ['מְטַפְּחִים גִּנָּה בְּבֵית הַסֵּפֶר', '🌷', 0], ['מַכְרִיזִים עַל שְׁמוּרַת טֶבַע', null, 0], ['אוֹסְפִים אַשְׁפָּה בְּטִיּוּל', '🗑️', 0], ['מְצַלְּמִים פֶּרַח בִּמְקוֹם לִקְטֹף אוֹתוֹ', '📷', 0], ['הוֹלְכִים רַק בַּשְּׁבִיל הַמְּסֻמָּן', '🥾', 0],
    ['קוֹטְפִים כַּלָּנִיּוֹת בַּשָּׂדֶה', '🌺', 1], ['כּוֹרְתִים יַעַר שָׁלֵם', '🪓', 1], ['מַשְׁאִירִים מְדוּרָה בּוֹעֶרֶת בַּחֹרְשָׁה', '🔥', 1], ['זוֹרְקִים שַׂקִּיּוֹת בַּחֹרְשָׁה', '🛍️', 1], ['שׁוֹפְכִים שֶׁמֶן מְלֻכְלָךְ לַנַּחַל', null, 1], ['דּוֹרְכִים עַל פְּרָחִים מִחוּץ לַשְּׁבִיל', null, 1]],
    ['עוֹזֵר לַטֶּבַע', 'פּוֹגֵעַ בַּטֶּבַע'], ['כָּךְ שׁוֹמְרִים עַל הַצְּמָחִים וְעַל בֵּית הַגִּדּוּל שֶׁלָּהֶם.', 'כָּךְ פּוֹגְעִים בַּצְּמָחִים וּבְבַעֲלֵי הַחַיִּים שֶׁחַיִּים בֵּינֵיהֶם.']);
  function countTab(r, K, tip) {
    var A = K.pick(r, ['רַקָּפוֹת עַל הַגִּבְעָה', 'כַּלָּנִיּוֹת בַּשָּׂדֶה', 'אִירוּסִים בַּשְּׁמוּרָה', 'נַרְקִיסִים בַּבִּצָּה']), Y = ['רִאשׁוֹנָה', 'שְׁנִיָּה', 'שְׁלִישִׁית', 'רְבִיעִית'], n = [], v = K.ri(r, 18, 30) * 10, i, t = K.ri(r, 0, 2), W = [120, 170], up = r() < 0.4;
    for (i = 0; i < 4; i++) { n.push(v); v -= K.ri(r, 2, 5) * 10; } if (up) n.reverse();
    var rows = [['הַשָּׁנָה', A]].concat(n.map(function (x, k) { return [Y[k], x]; })), d = Math.abs(n[0] - n[3]);
    if (t === 0) return Q(r, K, { text: 'בְּאֵיזוֹ שָׁנָה סָפְרוּ הֲכִי מְעַט פְּרָחִים?', svg: T(rows, W), answer: up ? Y[0] : Y[3], options: Y.slice(), keep: true, tip: tip, ex: [{ say: 'מְחַפְּשִׂים אֶת הַמִּסְפָּר הַקָּטָן בָּעַמּוּדָה: ' + Math.min(n[0], n[3]) + '.', svg: T(rows, W, [(up ? 1 : 4) + ',1']) }] });
    if (t === 1) return Q(r, K, { text: 'מָה קָרָה לְמִסְפַּר הַפְּרָחִים מִשָּׁנָה לְשָׁנָה?', svg: T(rows, W), answer: up ? 'הַמִּסְפָּר גָּדַל' : 'הַמִּסְפָּר קָטַן', options: ['הַמִּסְפָּר גָּדַל', 'הַמִּסְפָּר קָטַן', 'לֹא הָיָה שִׁנּוּי'], keep: true, tip: tip, ex: [{ say: 'קוֹרְאִים אֶת הָעַמּוּדָה מִלְמַעְלָה לְמַטָּה, וּמַשְׁוִים.', svg: T(rows, W, ['1,1', '2,1', '3,1', '4,1']) }, { say: up ? 'כְּשֶׁשּׁוֹמְרִים עַל הַמָּקוֹם וְלֹא קוֹטְפִים, יֵשׁ יוֹתֵר פְּרָחִים.' : 'כְּשֶׁקּוֹטְפִים, דּוֹרְכִים אוֹ בּוֹנִים, נִשְׁאָרִים פָּחוֹת פְּרָחִים.' }] });
    return Q(r, K, { text: 'מָה הַהֶבְדֵּל בֵּין הַשָּׁנָה הָרִאשׁוֹנָה לָרְבִיעִית?', svg: T(rows, W), answer: d, options: nums(d, [n[0], n[3], d + 10]), tip: tip, ex: [{ say: 'מְחַסְּרִים אֶת הַמִּסְפָּר הַקָּטָן מֵהַגָּדוֹל.', svg: T(rows, W, ['1,1', '4,1']) }, { say: 'הַהֶבְדֵּל הוּא ' + d + '.', big: Math.max(n[0], n[3]) + ' − ' + Math.min(n[0], n[3]) + ' = ' + d, ltr: true }] });
  }

  // ---------- the banks ----------
  var B = {};
  B.matter1 = [
    ['עִרְבְּבוּ סֻכָּר בְּכוֹס מַיִם, וְלֹא רוֹאִים אוֹתוֹ יוֹתֵר. מָה קָרָה לַסֻּכָּר?', 'הוּא הִתְמוֹסֵס בַּמַּיִם', ['הוּא נֶעֱלַם מֵהָעוֹלָם', 'הוּא הָפַךְ לְמַיִם', 'הוּא עָף לָאֲוִיר'], 'הַסֻּכָּר הִתְפַּזֵּר בַּמַּיִם. הוּא עֲדַיִן שָׁם: הַמַּיִם מְתוּקִים.'],
    ['אֵיךְ יוֹדְעִים שֶׁהַסֻּכָּר שֶׁהִתְמוֹסֵס עֲדַיִן נִמְצָא בַּכּוֹס?', 'הַמַּיִם מְתוּקִים', ['הַמַּיִם קַרִּים', 'הַמַּיִם שְׁקוּפִים', 'הַכּוֹס כְּבֵדָה מְאוֹד'], 'הַטַּעַם הַמָּתוֹק מַרְאֶה שֶׁהַסֻּכָּר לֹא נֶעֱלַם.'],
    ['חֹמֶר שֶׁהִתְמוֹסֵס בַּמַּיִם נֶעֱלַם מֵהָעוֹלָם.', false, 'הַחֹמֶר רַק הִתְפַּזֵּר בַּמַּיִם. אִם הַמַּיִם יִתְאַדּוּ, הוּא יִשָּׁאֵר בַּכְּלִי.'],
    ['מֶלַח מִתְמוֹסֵס בְּמַיִם.', true, 'גַּרְגִּירֵי הַמֶּלַח מִתְפַּזְּרִים בַּמַּיִם, וְלֹא רוֹאִים אוֹתָם.'],
    ['חוֹל מִתְמוֹסֵס בְּמַיִם.', false, 'הַחוֹל שׁוֹקֵעַ לַתַּחְתִּית, וְרוֹאִים אֶת הַגַּרְגִּירִים.'],
    ['שֶׁמֶן מִתְמוֹסֵס בְּמַיִם.', false, 'הַשֶּׁמֶן צָף עַל הַמַּיִם וְלֹא מִתְעָרֵב בָּהֶם.'],
    ['אֵיזֶה חֹמֶר מִתְמוֹסֵס בְּמַיִם?', 'מֶלַח', ['חוֹל', 'חָצָץ', 'אַבְקַת בַּרְזֶל'], 'מֶלַח מִתְפַּזֵּר בַּמַּיִם. הָאֲחֵרִים שׁוֹקְעִים.'],
    ['אֵיזֶה חֹמֶר לֹא מִתְמוֹסֵס בְּמַיִם?', 'חוֹל', ['מֶלַח', 'סֻכָּר', 'אַבְקַת מִיץ'], 'הַחוֹל שׁוֹקֵעַ וְנִשְׁאָר בַּתַּחְתִּית.'],
    ['מְכִינִים תֵּה מָתוֹק. מִי הַמֵּמֵס?', 'הַמַּיִם', ['הַסֻּכָּר', 'הַכַּפִּית', 'הַכּוֹס'], 'הַמֵּמֵס הוּא הַחֹמֶר שֶׁבְּתוֹכוֹ מִתְמוֹסְסִים. כָּאן אֵלֶּה הַמַּיִם.'],
    ['מְכִינִים מֵי מֶלַח. מִי הַמּוּמָס?', 'הַמֶּלַח', ['הַמַּיִם', 'הַכּוֹס', 'הָאֲוִיר'], 'הַמּוּמָס הוּא הַחֹמֶר שֶׁמִּתְמוֹסֵס. כָּאן זֶה הַמֶּלַח.'],
    ['אֵיךְ קוֹרְאִים לְמַיִם שֶׁהִתְמוֹסֵס בָּהֶם מֶלַח?', 'תְּמִסָּה', ['אֵפֶר', 'אַבְקָה', 'מִשְׁקָע'], 'מֵמֵס וּמוּמָס יַחַד הֵם תְּמִסָּה.'],
    ['בְּתוֹךְ תְּמִסָּה שֶׁל מֵי סֻכָּר רוֹאִים אֶת גַּרְגִּירֵי הַסֻּכָּר.', false, 'בִּתְמִסָּה לֹא רוֹאִים אֶת הַמּוּמָס. הוּא מְפֻזָּר בַּמַּיִם.'],
    ['רוֹצִים לִבְדֹּק אִם אַבְקָה מִתְמוֹסֶסֶת. מָה עוֹשִׂים?', 'מְעַרְבְּבִים בְּמַיִם וּמִסְתַּכְּלִים', ['טוֹעֲמִים אוֹתָהּ', 'מְרִיחִים אוֹתָהּ מִקָּרוֹב', 'מְנַחֲשִׁים'], 'בּוֹדְקִים בְּנִסּוּי. חֹמֶר לֹא מֻכָּר לֹא טוֹעֲמִים וְלֹא מְרִיחִים.'],
    ['מֻתָּר לִטְעֹם חֹמֶר לֹא מֻכָּר כְּדֵי לְזַהוֹת אוֹתוֹ.', false, 'זֶה מְסֻכָּן. בַּמַּעְבָּדָה לֹא טוֹעֲמִים חֳמָרִים.'],
    ['הוֹסִיפוּ חוֹל לְמַיִם וְעִרְבְּבוּ. אֵיפֹה יִהְיֶה הַחוֹל אַחֲרֵי דַּקָּה?', 'בְּתַחְתִּית הַכּוֹס', ['עַל פְּנֵי הַמַּיִם', 'מְפֻזָּר וְלֹא נִרְאֶה', 'בָּאֲוִיר'], 'חוֹל לֹא מִתְמוֹסֵס. הוּא שׁוֹקֵעַ לַתַּחְתִּית.'],
    ['לְפִי הַטַּבְלָה, אֵיזֶה חֹמֶר הִתְמוֹסֵס?', 'סֻכָּר', ['חוֹל', 'שֶׁמֶן'], 'רַק עַל הַסֻּכָּר כָּתוּב שֶׁלֹּא רוֹאִים גַּרְגִּירִים.', 1],
    ['לְפִי הַטַּבְלָה, אֵיזֶה חֹמֶר צָף?', 'שֶׁמֶן', ['חוֹל', 'סֻכָּר'], 'בַּשּׁוּרָה שֶׁל הַשֶּׁמֶן כָּתוּב: צָף עַל הַמַּיִם.', 1],
    ['לְפִי הַטַּבְלָה, כַּמָּה חֳמָרִים לֹא הִתְמוֹסְסוּ?', '2', ['1', '3', '0'], 'הַחוֹל שָׁקַע וְהַשֶּׁמֶן צָף. שְׁנֵיהֶם לֹא הִתְמוֹסְסוּ.', 1],
    ['לְחֹמֶר יֵשׁ תְּכוּנוֹת שֶׁאֶפְשָׁר לִבְדֹּק, כְּמוֹ מְסִיסוּת בְּמַיִם.', true, 'בּוֹדְקִים תְּכוּנוֹת, וּלְפִיהֶן מְזַהִים חֳמָרִים.'],
    ['שְׁתֵּי אֲבָקוֹת לְבָנוֹת נִרְאוֹת אוֹתוֹ דָּבָר. אֵיךְ נַבְדִּיל בֵּינֵיהֶן?', 'נִבְדֹּק תְּכוּנוֹת, כְּמוֹ מְסִיסוּת', ['נִסְתַּכֵּל רַק עַל הַצֶּבַע', 'נִטְעַם אוֹתָן', 'אִי אֶפְשָׁר לְהַבְדִּיל'], 'חֳמָרִים שֶׁנִּרְאִים דּוֹמִים יְכוֹלִים לִהְיוֹת שׁוֹנִים בַּתְּכוּנוֹת שֶׁלָּהֶם.'],
    ['מָה עוֹזֵר לְסֻכָּר לְהִתְמוֹסֵס מַהֵר יוֹתֵר?', 'עִרְבּוּב בְּכַפִּית', ['הַמְתָּנָה בְּלִי לָגַעַת', 'הוֹסָפַת חוֹל', 'כִּסּוּי הַכּוֹס'], 'כְּשֶׁמְּעַרְבְּבִים, הַסֻּכָּר מִתְפַּזֵּר בַּמַּיִם מַהֵר יוֹתֵר.'],
    ['מְסִיסוּת הִיא תְּכוּנָה שֶׁל חֹמֶר.', true, 'יֵשׁ חֳמָרִים שֶׁמִּתְמוֹסְסִים בְּמַיִם, וְיֵשׁ שֶׁלֹּא.']
  ];
  B.matter2 = [
    ['אֵיזֶה גּוּף מַגְנֵט יִמְשֹׁךְ?', 'מַסְמֵר בַּרְזֶל', ['גֻּלַּת זְכוּכִית', 'קִסָּם מֵעֵץ', 'כַּפִּית פְּלַסְטִיק'], 'מַגְנֵט מוֹשֵׁךְ גּוּפִים שֶׁעֲשׂוּיִים בַּרְזֶל.'],
    ['מַגְנֵט מוֹשֵׁךְ כָּל מַתֶּכֶת.', false, 'מַגְנֵט מוֹשֵׁךְ בַּרְזֶל וְעוֹד מְעַט מַתָּכוֹת, כְּמוֹ נִיקֶל. הוּא לֹא מוֹשֵׁךְ נְחֹשֶׁת, אָלוּמִינְיוּם אוֹ זָהָב.'],
    ['מַגְנֵט מוֹשֵׁךְ נְיַר אָלוּמִינְיוּם.', false, 'אָלוּמִינְיוּם הוּא מַתֶּכֶת, אֲבָל מַגְנֵט לֹא מוֹשֵׁךְ אוֹתוֹ.'],
    ['מַגְנֵט יָכוֹל לִמְשֹׁךְ אֲטָב מִבַּרְזֶל גַּם דֶּרֶךְ דַּף נְיָר.', true, 'הַמְּשִׁיכָה שֶׁל הַמַּגְנֵט עוֹבֶרֶת דֶּרֶךְ נְיָר דַּק.'],
    ['הִתְפַּזְּרוּ סִכּוֹת בַּרְזֶל עַל הָרִצְפָּה. בְּמָה כְּדַאי לֶאֱסֹף אוֹתָן?', 'בְּמַגְנֵט', ['בִּמְסַנֶּנֶת', 'בְּכַף עֵץ', 'בְּמַיִם'], 'הַמַּגְנֵט מוֹשֵׁךְ אֶת סִכּוֹת הַבַּרְזֶל, וְאֵין צֹרֶךְ לָגַעַת בָּהֶן.'],
    ['לָמָּה מַגְנֵט נִצְמָד לְדֶלֶת הַמְּקָרֵר?', 'כִּי יֵשׁ בַּדֶּלֶת בַּרְזֶל', ['כִּי הַדֶּלֶת קָרָה', 'כִּי הַדֶּלֶת לְבָנָה', 'כִּי יֵשׁ בָּהּ דֶּבֶק'], 'מַגְנֵט נִמְשָׁךְ לְבַרְזֶל, וּבַדֶּלֶת יֵשׁ בַּרְזֶל.'],
    ['עִרְבְּבוּ תֵּה חַם בְּכַף מַתֶּכֶת, וְהַכַּף הִתְחַמְּמָה. לָמָּה?', 'מַתֶּכֶת מוֹלִיכָה חֹם', ['מַתֶּכֶת מְבוֹדֶדֶת חֹם', 'הַכַּף נִמְשֶׁכֶת לְמַגְנֵט', 'הַכַּף הִתְמוֹסְסָה'], 'הַחֹם עוֹבֵר בַּמַּתֶּכֶת מֵהַתֵּה אֶל הַיָּד.'],
    ['אֵיזוֹ כַּף תִּשָּׁאֵר נְעִימָה לַאֲחִיזָה בְּתוֹךְ מָרָק חַם?', 'כַּף עֵץ', ['כַּף בַּרְזֶל', 'כַּף אָלוּמִינְיוּם', 'כַּף נְחֹשֶׁת'], 'עֵץ מְבוֹדֵד חֹם: הַחֹם עוֹבֵר בּוֹ לְאַט מְאוֹד.'],
    ['עֵץ מוֹלִיךְ חֹם טוֹב יוֹתֵר מִבַּרְזֶל.', false, 'בַּרְזֶל הוּא מַתֶּכֶת, וּמַתָּכוֹת מוֹלִיכוֹת חֹם הֵיטֵב. עֵץ מְבוֹדֵד.'],
    ['מַתָּכוֹת מוֹלִיכוֹת חֹם הֵיטֵב.', true, 'לָכֵן סִירִים וּמַחֲבַתּוֹת עֲשׂוּיִים מַתֶּכֶת.'],
    ['חֹמֶר שֶׁהַחֹם עוֹבֵר בּוֹ לְאַט מְאוֹד נִקְרָא:', 'מְבוֹדֵד חֹם', ['מוֹלִיךְ חֹם', 'מַגְנֵט', 'מוּמָס'], 'חֹמֶר מְבוֹדֵד לֹא נוֹתֵן לַחֹם לַעֲבֹר מַהֵר.'],
    ['אֵיזֶה חֹמֶר הוּא חֹמֶר בָּעִיר?', 'נְיָר', ['אֶבֶן', 'זְכוּכִית', 'חוֹל'], 'נְיָר יָכוֹל לְהִדָּלֵק וְלִבְעֹר.'],
    ['אֵיזֶה חֹמֶר לֹא בּוֹעֵר?', 'חוֹל', ['עֵץ יָבֵשׁ', 'נֵפְט', 'פֶּחָם'], 'חוֹל לֹא נִדְלָק. לָכֵן מְכַבִּים בּוֹ גֶּחָלִים.'],
    ['אֶת בְּדִיקַת הַבְּעִירוּת שֶׁל חֳמָרִים עוֹשָׂה רַק הַמּוֹרָה.', true, 'אֵשׁ מְסֻכֶּנֶת. יְלָדִים לֹא מַדְלִיקִים אֵשׁ בְּלִי מְבֻגָּר.'],
    ['לְפִי הַטַּבְלָה, כַּמָּה גּוּפִים נִמְשְׁכוּ לַמַּגְנֵט?', '2', ['1', '3', '4'], 'הַמַּסְמֵר וְהָאֲטָב נִמְשְׁכוּ. שְׁנֵיהֶם עֲשׂוּיִים בַּרְזֶל.', 1],
    ['לְפִי הַטַּבְלָה, מֵאֵיזֶה חֹמֶר עֲשׂוּיִים הַגּוּפִים שֶׁנִּמְשְׁכוּ?', 'בַּרְזֶל', ['נְחֹשֶׁת', 'פְּלַסְטִיק', 'זְכוּכִית'], 'בִּשְׁתֵּי הַשּׁוּרוֹת שֶׁכָּתוּב בָּהֶן "כֵּן", הַחֹמֶר הוּא בַּרְזֶל.', 1],
    ['לְפִי הַטַּבְלָה, הַמַּפְתֵּחַ עָשׂוּי מַתֶּכֶת וְנִמְשָׁךְ לַמַּגְנֵט.', false, 'הַמַּפְתֵּחַ עָשׂוּי נְחֹשֶׁת. נְחֹשֶׁת הִיא מַתֶּכֶת שֶׁלֹּא נִמְשֶׁכֶת לְמַגְנֵט.'],
    ['שְׁנֵי כַּדּוּרִים נִרְאִים זֵהִים. אֶחָד מִבַּרְזֶל וְאֶחָד מֵאָלוּמִינְיוּם. אֵיךְ נְזַהֶה?', 'נְקָרֵב מַגְנֵט', ['נִסְתַּכֵּל עַל הַצּוּרָה', 'נְגַלְגֵּל אוֹתָם', 'נִסְפֹּר אוֹתָם'], 'רַק הַכַּדּוּר מִבַּרְזֶל יִמָּשֵׁךְ לַמַּגְנֵט.'],
    ['מַגְנֵטִיּוּת, הוֹלָכַת חֹם וּבְעִירוּת הֵן תְּכוּנוֹת שֶׁל חֳמָרִים.', true, 'בּוֹדְקִים אֶת הַתְּכוּנוֹת, וְכָךְ מְזַהִים חֳמָרִים וּמְמַיְּנִים אוֹתָם.'],
    ['שָׂמוּ כַּף מַתֶּכֶת וְכַף פְּלַסְטִיק בְּמַיִם חַמִּים. אֵיזוֹ כַּף תִּתְחַמֵּם מַהֵר?', 'כַּף הַמַּתֶּכֶת', ['כַּף הַפְּלַסְטִיק', 'שְׁתֵּיהֶן יַחַד', 'אַף אַחַת'], 'מַתֶּכֶת מוֹלִיכָה חֹם הֵיטֵב, וּפְלַסְטִיק מְבוֹדֵד.'],
    ['מַגְנֵט מוֹשֵׁךְ גּוּמִיָּה.', false, 'גּוּמִי אֵינוֹ בַּרְזֶל, וְהַמַּגְנֵט לֹא מוֹשֵׁךְ אוֹתוֹ.']
  ];
  B.matter3 = [
    ['מָה זֹאת תַּעֲרֹבֶת?', 'שְׁנֵי חֳמָרִים אוֹ יוֹתֵר יַחַד', ['חֹמֶר אֶחָד נָקִי', 'מַיִם קַרִּים', 'כְּלִי לְמַעְבָּדָה'], 'תַּעֲרֹבֶת עֲשׂוּיָה מִכַּמָּה חֳמָרִים שֶׁעֻרְבְּבוּ.'],
    ['אֵיזוֹ מֵהֵן הִיא תַּעֲרֹבֶת?', 'חוֹל וְחָצָץ', ['מַסְמֵר בַּרְזֶל', 'כַּפִּית סֻכָּר', 'כּוֹס מַיִם נְקִיִּים'], 'בְּחוֹל וְחָצָץ יֵשׁ שְׁנֵי חֳמָרִים יַחַד.'],
    ['מֵי מֶלַח הֵם תַּעֲרֹבֶת שֶׁל מַיִם וּמֶלַח.', true, 'יֵשׁ בָּהֶם שְׁנֵי חֳמָרִים: מַיִם וּמֶלַח שֶׁהִתְמוֹסֵס.'],
    ['כְּדֵי לְהַפְרִיד תַּעֲרֹבֶת, מְחַפְּשִׂים תְּכוּנָה שֶׁהַחֳמָרִים שׁוֹנִים בָּהּ.', true, 'זֹאת הַתְּכוּנָה הַמַּבְדִּילָה. לְפִיהָ מַפְרִידִים.'],
    ['בְּמָה מַפְרִידִים אַבְקַת בַּרְזֶל מִקֶּמַח?', 'בְּמַגְנֵט', ['בִּמְסַנֶּנֶת', 'בְּכַף', 'בְּמִסְפָּרַיִם'], 'רַק אַבְקַת הַבַּרְזֶל נִמְשֶׁכֶת לַמַּגְנֵט.'],
    ['בְּמָה מַפְרִידִים חָצָץ מֵחוֹל?', 'בִּמְסַנֶּנֶת', ['בְּמַגְנֵט', 'בְּמַזְלֵג', 'בְּנֵר'], 'הַחוֹל עוֹבֵר בַּחוֹרִים, וְהֶחָצָץ הַגָּדוֹל נִשְׁאָר.'],
    ['מְסַנֶּנֶת מַפְרִידָה לְפִי:', 'גֹּדֶל הַגַּרְגֵּר', ['מַגְנֵטִיּוּת', 'צֶבַע', 'טַעַם'], 'גַּרְגִּירִים קְטַנִּים עוֹבְרִים בַּחוֹרִים, וּגְדוֹלִים לֹא.'],
    ['מוֹסִיפִים מַיִם לְקַלְקַר וְחוֹל. מָה קוֹרֶה?', 'הַקַּלְקַר צָף וְהַחוֹל שׁוֹקֵעַ', ['הַחוֹל צָף וְהַקַּלְקַר שׁוֹקֵעַ', 'שְׁנֵיהֶם מִתְמוֹסְסִים', 'שְׁנֵיהֶם צָפִים'], 'כָּךְ אֶפְשָׁר לֶאֱסֹף אֶת הַקַּלְקַר מִלְּמַעְלָה.'],
    ['מֵי מֶלַח נִשְׁאֲרוּ בְּצַלַּחַת בַּשֶּׁמֶשׁ כַּמָּה יָמִים. מָה נִשְׁאַר בַּצַּלַּחַת?', 'מֶלַח', ['מַיִם', 'שׁוּם דָּבָר', 'חוֹל'], 'הַמַּיִם הִתְאַדּוּ, וְהַמֶּלַח נִשְׁאַר.'],
    ['אֶפְשָׁר לְהַפְרִיד מֶלַח מִמֵּי מֶלַח בְּעֶזְרַת מְסַנֶּנֶת.', false, 'הַמֶּלַח הַמּוּמָס עוֹבֵר בַּחוֹרִים יַחַד עִם הַמַּיִם.'],
    ['אֶפְשָׁר לְהַפְרִיד חוֹל מֵחָצָץ בְּעֶזְרַת מַגְנֵט.', false, 'חוֹל וְחָצָץ לֹא נִמְשָׁכִים לְמַגְנֵט. מַפְרִידִים בִּמְסַנֶּנֶת.'],
    ['מַפְרִידִים חוֹל וּמֶלַח. מָה סֵדֶר הַשְּׁלַבִּים?', ['מוֹסִיפִים מַיִם', 'מְסַנְּנִים אֶת הַחוֹל', 'מְאַדִּים אֶת הַמַּיִם'], 'הַמֶּלַח מִתְמוֹסֵס, הַחוֹל נִשְׁאָר בַּסִּנּוּן, וּבַסּוֹף הַמַּיִם מִתְאַדִּים וְהַמֶּלַח נִשְׁאָר.'],
    ['לְפִי אֵיזוֹ תְּכוּנָה מַפְרִידִים חוֹל מִמֶּלַח?', 'מְסִיסוּת בְּמַיִם', ['מַגְנֵטִיּוּת', 'צוּרָה', 'רֵיחַ'], 'הַמֶּלַח מִתְמוֹסֵס בַּמַּיִם, וְהַחוֹל לֹא.'],
    ['בָּאֹרֶז יֵשׁ אֲבָנִים קְטַנּוֹת כֵּהוֹת. אֵיךְ מוֹצִיאִים אוֹתָן בַּבַּיִת?', 'בּוֹרְרִים בַּיָּד לְפִי צֶבַע', ['בְּמַגְנֵט', 'מוֹסִיפִים מֶלַח', 'מְחַמְּמִים'], 'הָאֲבָנִים שׁוֹנוֹת בַּצֶּבַע, וְלָכֵן קַל לִרְאוֹת וְלִבְרֹר אוֹתָן.'],
    ['לְפִי הַטַּבְלָה, בְּמָה מַפְרִידִים חָצָץ וְחוֹל?', 'מְסַנֶּנֶת', ['מַגְנֵט', 'מַיִם, סִנּוּן וְאִדּוּי'], 'קוֹרְאִים בַּשּׁוּרָה שֶׁל חָצָץ וְחוֹל.', 1],
    ['לְפִי הַטַּבְלָה, אֵיזוֹ תַּעֲרֹבֶת מַפְרִידִים בְּמַגְנֵט?', 'חוֹל וְאַבְקַת בַּרְזֶל', ['חָצָץ וְחוֹל', 'חוֹל וּמֶלַח'], 'רַק בַּתַּעֲרֹבֶת הַזֹּאת יֵשׁ חֹמֶר שֶׁנִּמְשָׁךְ לְמַגְנֵט.', 1],
    ['לְפִי הַטַּבְלָה, לְאֵיזוֹ תַּעֲרֹבֶת צָרִיךְ הֲכִי הַרְבֵּה שְׁלַבִּים?', 'חוֹל וּמֶלַח', ['חָצָץ וְחוֹל', 'חוֹל וְאַבְקַת בַּרְזֶל'], 'צָרִיךְ מַיִם, סִנּוּן וְגַם אִדּוּי.', 1],
    ['אַחֲרֵי שֶׁהִפְרִידוּ חוֹל וְאַבְקַת בַּרְזֶל בְּמַגְנֵט, שְׁנֵי הַחֳמָרִים נִשְׁאֲרוּ.', true, 'הַפְרָדָה לֹא מַעֲלִימָה חֳמָרִים. הִיא רַק מַפְרִידָה בֵּינֵיהֶם.'],
    ['מָה קוֹרֶה לַמַּיִם כְּשֶׁמֵּי מֶלַח מִתְיַבְּשִׁים בַּשֶּׁמֶשׁ?', 'הֵם מִתְאַדִּים לָאֲוִיר', ['הֵם הוֹפְכִים לְמֶלַח', 'הֵם שׁוֹקְעִים', 'הֵם נִשְׂרָפִים'], 'הַמַּיִם הוֹפְכִים לְאֵדִים, וְהַמֶּלַח נִשְׁאָר.'],
    ['בְּמָה מַפְרִידִים עֲלֵי תֵּה מֵהַתֵּה שֶׁבַּכּוֹס?', 'בִּמְסַנֶּנֶת', ['בְּמַגְנֵט', 'בְּכַף עֵץ', 'בְּנֵר'], 'הַתֵּה עוֹבֵר בַּחוֹרִים, וְהֶעָלִים נִשְׁאָרִים.'],
    ['יֵשׁ תַּעֲרֹבֶת שֶׁל אֲטָבֵי בַּרְזֶל וְחֲרוּזֵי פְּלַסְטִיק. מָה יֶאֱסֹף הַמַּגְנֵט?', 'רַק אֶת הָאֲטָבִים', ['רַק אֶת הַחֲרוּזִים', 'אֶת שְׁנֵיהֶם', 'שׁוּם דָּבָר'], 'רַק הָאֲטָבִים מִבַּרְזֶל נִמְשָׁכִים לַמַּגְנֵט.']
  ];
  B.matter4 = [
    ['לָמָּה סִיר בִּשּׁוּל עָשׂוּי מַתֶּכֶת?', 'מַתֶּכֶת מוֹלִיכָה חֹם אֶל הָאֹכֶל', ['מַתֶּכֶת שְׁקוּפָה', 'מַתֶּכֶת מִתְמוֹסֶסֶת', 'מַתֶּכֶת קַלָּה מֵאֲוִיר'], 'הַחֹם עוֹבֵר בַּמַּתֶּכֶת מֵהָאֵשׁ אֶל הָאֹכֶל.'],
    ['לָמָּה הַיָּדִיּוֹת שֶׁל סִיר עֲשׂוּיוֹת פְּלַסְטִיק?', 'פְּלַסְטִיק מְבוֹדֵד חֹם', ['פְּלַסְטִיק מוֹלִיךְ חֹם', 'פְּלַסְטִיק נִמְשָׁךְ לְמַגְנֵט', 'פְּלַסְטִיק שָׁקוּף'], 'הַחֹם כִּמְעַט לֹא עוֹבֵר לַיָּדִית, וְאֶפְשָׁר לֶאֱחֹז בָּהּ.'],
    ['לָמָּה חוּט חַשְׁמַל מְצֻפֶּה בִּפְלַסְטִיק?', 'פְּלַסְטִיק מְבוֹדֵד חַשְׁמַל', ['פְּלַסְטִיק מוֹלִיךְ חַשְׁמַל', 'כְּדֵי שֶׁיִּהְיֶה כָּבֵד', 'כְּדֵי שֶׁיִּתְמוֹסֵס'], 'הַצִּפּוּי מֵגֵן עָלֵינוּ מֵהַחַשְׁמַל שֶׁבַּחוּט.'],
    ['מֵאֵיזֶה חֹמֶר עָשׂוּי הַחֵלֶק הַפְּנִימִי שֶׁל חוּט חַשְׁמַל?', 'נְחֹשֶׁת', ['גּוּמִי', 'עֵץ', 'זְכוּכִית'], 'נְחֹשֶׁת הִיא מַתֶּכֶת שֶׁמּוֹלִיכָה חַשְׁמַל הֵיטֵב.'],
    ['לָמָּה חַלּוֹן עָשׂוּי זְכוּכִית?', 'זְכוּכִית שְׁקוּפָה, וְהָאוֹר עוֹבֵר', ['זְכוּכִית מוֹלִיכָה חַשְׁמַל', 'זְכוּכִית בּוֹעֶרֶת', 'זְכוּכִית רַכָּה'], 'דֶּרֶךְ זְכוּכִית שְׁקוּפָה רוֹאִים, וְהָאוֹר נִכְנָס.'],
    ['מֵאֵיזֶה חֹמֶר כְּדַאי לְהָכִין כְּפָפָה לְהוֹצָאַת תַּבְנִית חַמָּה?', 'בַּד עָבֶה', ['נְיַר אָלוּמִינְיוּם', 'רֶשֶׁת בַּרְזֶל', 'נַיְלוֹן דַּק'], 'בַּד עָבֶה מְבוֹדֵד חֹם וּמֵגֵן עַל הַיָּד.'],
    ['עַל מָה נָנִיחַ סִיר חַם כְּדֵי לִשְׁמֹר עַל הַשֻּׁלְחָן?', 'תַּחְתִּית מִשַּׁעַם', ['מַגָּשׁ מַתֶּכֶת דַּק', 'נְיַר אָלוּמִינְיוּם', 'מַטְבְּעוֹת'], 'שַׁעַם מְבוֹדֵד חֹם, וְהַחֹם לֹא מַגִּיעַ לַשֻּׁלְחָן.'],
    ['בּוֹחֲרִים חֹמֶר לְמוּצָר לְפִי הַתְּכוּנוֹת שֶׁל הַחֹמֶר.', true, 'כָּל חֹמֶר מַתְאִים לְתַפְקִיד אַחֵר.'],
    ['כְּדַאי לְהָכִין מַחֲבַת מִקַּלְקַר.', false, 'קַלְקַר מְבוֹדֵד חֹם וְגַם נָמֵס. מַחֲבַת צְרִיכָה לְהוֹלִיךְ חֹם.'],
    ['כְּדַאי לְהָכִין מִטְרִיָּה מִנְּיָר.', false, 'נְיָר נִרְטָב וְנִקְרָע. מִטְרִיָּה צְרִיכָה חֹמֶר שֶׁמַּיִם לֹא עוֹבְרִים דַּרְכּוֹ.'],
    ['אֵיזוֹ תְּכוּנָה שֶׁל סֻכָּר מְנַצְּלִים כְּשֶׁמְּכִינִים לִימוֹנָדָה?', 'מְסִיסוּת בְּמַיִם', ['מַגְנֵטִיּוּת', 'הוֹלָכַת חַשְׁמַל', 'בְּעִירוּת'], 'הַסֻּכָּר מִתְמוֹסֵס בַּמַּיִם וּמַמְתִּיק אֶת הַמַּשְׁקֶה.'],
    ['אֵיזוֹ תְּכוּנָה שֶׁל נֵפְט מְנַצְּלִים בְּתַנּוּר חִמּוּם?', 'בְּעִירוּת', ['מְסִיסוּת', 'מַגְנֵטִיּוּת', 'שְׁקִיפוּת'], 'הַנֵּפְט בּוֹעֵר, וּבַבְּעֵרָה מִשְׁתַּחְרֵר חֹם.'],
    ['אֵיזוֹ תְּכוּנָה מְנַצְּלִים כְּשֶׁמַּצְמִידִים פֶּתֶק לַמְּקָרֵר?', 'מַגְנֵטִיּוּת', ['מְסִיסוּת', 'בְּעִירוּת', 'הוֹלָכַת חֹם'], 'הַמַּגְנֵט נִצְמָד לַדֶּלֶת וּמַחְזִיק אֶת הַפֶּתֶק.'],
    ['רוֹצִים בַּקְבּוּק שֶׁיִּשְׁמֹר עַל מַשְׁקֶה קַר. אֵיזֶה חֹמֶר מַתְאִים לַדֹּפֶן?', 'חֹמֶר שֶׁמְּבוֹדֵד חֹם', ['חֹמֶר שֶׁמּוֹלִיךְ חֹם', 'חֹמֶר שֶׁמִּתְמוֹסֵס', 'חֹמֶר שֶׁבּוֹעֵר'], 'דֹּפֶן מְבוֹדֶדֶת לֹא נוֹתֶנֶת לַחֹם מִבַּחוּץ לְהִכָּנֵס.'],
    ['בְּמוּצָר אֶחָד יְכוֹלִים לִהְיוֹת כַּמָּה חֳמָרִים שׁוֹנִים.', true, 'בְּסִיר, לְמָשָׁל, יֵשׁ מַתֶּכֶת, פְּלַסְטִיק וּזְכוּכִית. לְכָל חֵלֶק תַּפְקִיד.'],
    ['לְפִי הַטַּבְלָה, אֵיזֶה חֵלֶק שֶׁל הַסִּיר מְבוֹדֵד חֹם?', 'הַיָּדִיּוֹת', ['גּוּף הַסִּיר', 'הַמִּכְסֶה'], 'בַּשּׁוּרָה שֶׁל הַיָּדִיּוֹת כָּתוּב: מְבוֹדֵד חֹם.', 1],
    ['לְפִי הַטַּבְלָה, לָמָּה הַמִּכְסֶה עָשׂוּי זְכוּכִית?', 'כְּדֵי לִרְאוֹת אֶת הָאֹכֶל', ['כְּדֵי לְהוֹלִיךְ חַשְׁמַל', 'כְּדֵי שֶׁיִּמָּשֵׁךְ לְמַגְנֵט'], 'זְכוּכִית שְׁקוּפָה, וְרוֹאִים דַּרְכָּהּ אֶת הָאֹכֶל.', 1],
    ['לְפִי הַטַּבְלָה, מֵאֵיזֶה חֹמֶר עָשׂוּי גּוּף הַסִּיר?', 'מַתֶּכֶת', ['פְּלַסְטִיק', 'זְכוּכִית'], 'קוֹרְאִים בַּשּׁוּרָה שֶׁל גּוּף הַסִּיר.', 1],
    ['מֵאֵיזֶה חֹמֶר כְּדַאי לְהָכִין מְעִיל גֶּשֶׁם?', 'נַיְלוֹן שֶׁמַּיִם לֹא עוֹבְרִים בּוֹ', ['צֶמֶר גֶּפֶן', 'נְיָר', 'בַּד רֶשֶׁת'], 'מְעִיל גֶּשֶׁם צָרִיךְ חֹמֶר שֶׁלֹּא נוֹתֵן לַמַּיִם לַעֲבֹר.'],
    ['לָמָּה כַּף לְבִשּׁוּל עֲשׂוּיָה לִפְעָמִים מֵעֵץ?', 'עֵץ לֹא מִתְחַמֵּם מַהֵר', ['עֵץ מוֹלִיךְ חַשְׁמַל', 'עֵץ שָׁקוּף', 'עֵץ נִמְשָׁךְ לְמַגְנֵט'], 'עֵץ מְבוֹדֵד חֹם, וְהַיָּד לֹא נִכְוֵית.'],
    ['לָמָּה מִסְגֶּרֶת שֶׁל אוֹפַנַּיִם עֲשׂוּיָה מַתֶּכֶת?', 'מַתֶּכֶת חֲזָקָה וְלֹא נִשְׁבֶּרֶת', ['מַתֶּכֶת שְׁקוּפָה', 'מַתֶּכֶת רַכָּה כְּמוֹ בַּד', 'מַתֶּכֶת מִתְמוֹסֶסֶת בְּגֶשֶׁם'], 'הַמִּסְגֶּרֶת צְרִיכָה לָשֵׂאת אֶת הָרוֹכֵב בְּלִי לְהִשָּׁבֵר.']
  ];
  B.fire1 = [
    ['מָה צָרִיךְ כְּדֵי שֶׁתִּהְיֶה בְּעֵרָה?', 'חֹמֶר בָּעִיר, חַמְצָן וְחֹם', ['מַיִם, חוֹל וְרוּחַ', 'רַק גַּפְרוּר', 'רַק עֵצִים'], 'שְׁלוֹשָׁה תְּנָאִים: חֹמֶר בָּעִיר, חַמְצָן, וְחֹם שֶׁמַּצִּית.'],
    ['אֵיזֶה גַּז שֶׁבָּאֲוִיר דָּרוּשׁ לַבְּעֵרָה?', 'חַמְצָן', ['אֵדֵי מַיִם', 'עָשָׁן', 'פִּיחַ'], 'בְּלִי חַמְצָן אֵשׁ לֹא יְכוֹלָה לִבְעֹר.'],
    ['נֵר יָכוֹל לִבְעֹר גַּם בְּלִי אֲוִיר.', false, 'בָּאֲוִיר יֵשׁ חַמְצָן. בְּלִי חַמְצָן הַנֵּר כָּבֶה.'],
    ['כִּסּוּ נֵר דּוֹלֵק בְּכוֹס זְכוּכִית. מָה יִקְרֶה?', 'הַנֵּר יִכְבֶּה אַחֲרֵי זְמַן קָצָר', ['הַנֵּר יִבְעַר חָזָק יוֹתֵר', 'הַכּוֹס תִּבְעַר', 'לֹא יִקְרֶה כְּלוּם'], 'בַּכּוֹס לֹא נִשְׁאָר מַסְפִּיק חַמְצָן, וְהַנֵּר כָּבֶה.'],
    ['לָמָּה נֵר בְּצִנְצֶנֶת גְּדוֹלָה בּוֹעֵר יוֹתֵר זְמַן?', 'יֵשׁ בָּהּ יוֹתֵר חַמְצָן', ['יֵשׁ בָּהּ יוֹתֵר חֹשֶׁךְ', 'הַזְּכוּכִית עָבָה יוֹתֵר', 'הַנֵּר גָּדוֹל יוֹתֵר'], 'בְּצִנְצֶנֶת גְּדוֹלָה יֵשׁ יוֹתֵר אֲוִיר, וּבוֹ יוֹתֵר חַמְצָן.'],
    ['אֵיךְ מְכַבִּים נֵר בְּלִי לִנְשֹׁף וּבְלִי מַיִם?', 'מְכַסִּים אוֹתוֹ בְּכוֹס', ['מוֹסִיפִים עוֹד נֵר', 'פּוֹתְחִים חַלּוֹן', 'מְקָרְבִים נְיָר'], 'הַכִּסּוּי עוֹצֵר אֶת הַחַמְצָן, וְהַנֵּר כָּבֶה.'],
    ['מָה הַחֹמֶר הַבָּעִיר בְּנֵר?', 'הַשַּׁעֲוָה', ['הַכּוֹס', 'הַלֶּהָבָה', 'הָאֲוִיר'], 'הַשַּׁעֲוָה הִיא הַחֹמֶר שֶׁבּוֹעֵר בַּנֵּר.'],
    ['מָה הַחֹמֶר הַבָּעִיר בִּמְדוּרָה?', 'הָעֵצִים', ['הָאֲבָנִים שֶׁמִּסָּבִיב', 'הָאֵפֶר', 'הֶעָשָׁן'], 'הָעֵצִים בּוֹעֲרִים. הָאֲבָנִים רַק תּוֹחֲמוֹת אֶת הַמְּדוּרָה.'],
    ['בִּמְדוּרָה נִגְמְרוּ הָעֵצִים. מָה יִקְרֶה לָאֵשׁ?', 'הִיא תִּכְבֶּה', ['הִיא תִּגְדַּל', 'הִיא תִּבְעַר לְעוֹלָם', 'הִיא תַּהֲפֹךְ לְמַיִם'], 'בְּלִי חֹמֶר בָּעִיר אֵין בְּעֵרָה.'],
    ['גַּפְרוּר דּוֹלֵק נוֹתֵן לָעֵצִים אֶת:', 'הַחֹם שֶׁמַּצִּית', ['הַחַמְצָן', 'הַמַּיִם', 'הָאֵפֶר'], 'כְּדֵי שֶׁחֹמֶר יִדָּלֵק, צָרִיךְ לְחַמֵּם אוֹתוֹ מַסְפִּיק.'],
    ['עֵצִים יְבֵשִׁים נִדְלָקִים בְּעַצְמָם, גַּם בְּלִי חֹם.', false, 'צָרִיךְ חֹם שֶׁמַּצִּית, לְמָשָׁל מִגַּפְרוּר.'],
    ['שׁוֹפְכִים חוֹל עַל גֶּחָלִים. לָמָּה הֵן כָּבוֹת?', 'הַחוֹל חוֹסֵם אֶת הַחַמְצָן', ['הַחוֹל בּוֹעֵר בִּמְקוֹמָן', 'הַחוֹל מוֹסִיף חֹם', 'הַחוֹל הוּא דֶּלֶק'], 'בְּלִי אֲוִיר חָדָשׁ אֵין חַמְצָן, וְהַבְּעֵרָה נִפְסֶקֶת.'],
    ['נוֹשְׁפִים בַּעֲדִינוּת עַל גֶּחָלִים וְהֵן מַאְדִּימוֹת. לָמָּה?', 'מַגִּיעַ אֲלֵיהֶן עוֹד חַמְצָן', ['מַגִּיעִים אֲלֵיהֶן מַיִם', 'הֵן מִתְקָרְרוֹת', 'הֵן נִהְיוֹת כְּבֵדוֹת'], 'אֲוִיר חָדָשׁ מֵבִיא חַמְצָן, וְהַבְּעֵרָה מִתְחַזֶּקֶת.'],
    ['לְפִי הַטַּבְלָה, כַּמָּה שְׁנִיּוֹת בָּעַר הַנֵּר בַּצִּנְצֶנֶת הַבֵּינוֹנִית?', '22', ['10', '40', '32'], 'קוֹרְאִים בַּשּׁוּרָה "בֵּינוֹנִית".', 1],
    ['לְפִי הַטַּבְלָה, בְּאֵיזוֹ צִנְצֶנֶת הַנֵּר כָּבָה רִאשׁוֹן?', 'קְטַנָּה', ['בֵּינוֹנִית', 'גְּדוֹלָה'], 'בַּקְּטַנָּה הַמִּסְפָּר הֲכִי קָטָן: 10 שְׁנִיּוֹת.', 1],
    ['לְפִי הַטַּבְלָה: כְּכָל שֶׁהַצִּנְצֶנֶת גְּדוֹלָה יוֹתֵר, הַנֵּר בּוֹעֵר יוֹתֵר זְמַן.', true, 'הַמִּסְפָּרִים גְּדֵלִים: 10, 22, 40.'],
    ['אֵשׁ הִיא מְסֻכֶּנֶת, וִילָדִים לֹא מַדְלִיקִים אוֹתָהּ בְּלִי מְבֻגָּר.', true, 'זֶה כְּלָל בְּטִיחוּת חָשׁוּב.'],
    ['סִיר עִם שֶׁמֶן נִדְלַק. מָה עוֹשֶׂה הַמְּבֻגָּר?', 'מְכַסֶּה אוֹתוֹ בְּמִכְסֶה', ['שׁוֹפֵךְ עָלָיו מַיִם', 'מְנוֹפֵף עָלָיו', 'מוֹסִיף שֶׁמֶן'], 'הַמִּכְסֶה חוֹסֵם אֶת הַחַמְצָן. עַל שֶׁמֶן בּוֹעֵר לֹא שׁוֹפְכִים מַיִם.'],
    ['כְּדֵי לְכַבּוֹת אֵשׁ, מַסְפִּיק לְהוֹצִיא אֶחָד מִשְּׁלוֹשֶׁת הַתְּנָאִים.', true, 'בְּלִי חֹמֶר בָּעִיר, בְּלִי חַמְצָן אוֹ בְּלִי חֹם, הָאֵשׁ כָּבָה.'],
    ['לָמָּה לֹא מַדְלִיקִים מְדוּרָה לְיַד עֲשָׂבִים יְבֵשִׁים?', 'הֵם חֹמֶר בָּעִיר וְהָאֵשׁ תִּתְפַּשֵּׁט', ['הֵם יְכַבּוּ אֶת הָאֵשׁ', 'הֵם רְטֻבִּים', 'הֵם לֹא בּוֹעֲרִים'], 'עֲשָׂבִים יְבֵשִׁים נִדְלָקִים בְּקַלּוּת.'],
    ['בְּחֶדֶר סָגוּר לְגַמְרֵי, בְּלִי אֲוִיר חָדָשׁ, אֵשׁ תִּבְעַר לְעוֹלָם.', false, 'לֹא יִשָּׁאֵר מַסְפִּיק חַמְצָן, וְהָאֵשׁ תִּכְבֶּה.']
  ];
  B.fire2 = [
    ['מָה נִשְׁאָר בַּמָּקוֹם אַחֲרֵי שֶׁמְּדוּרָה כָּבְתָה?', 'אֵפֶר', ['עֵצִים חֲדָשִׁים', 'מַיִם', 'שֶׁלֶג'], 'אֵפֶר הוּא חֹמֶר שֶׁנּוֹצָר בַּבְּעֵרָה.'],
    ['מָה מִשְׁתַּחְרֵר מֵאֵשׁ שֶׁל מְדוּרָה?', 'חֹם וְאוֹר', ['קֹר וְחֹשֶׁךְ', 'מַיִם וְקֶרַח', 'רוּחַ וְגֶשֶׁם'], 'בַּבְּעֵרָה מִשְׁתַּחְרֶרֶת אֶנֶרְגְּיָה: חֹם וְאוֹר.'],
    ['הָאֲבָקָה הַשְּׁחוֹרָה שֶׁמְּלַכְלֶכֶת סִיר מֵעַל מְדוּרָה נִקְרֵאת:', 'פִּיחַ', ['מֶלַח', 'קֶמַח', 'חוֹל'], 'פִּיחַ הוּא חֹמֶר שָׁחֹר שֶׁנּוֹצָר בַּבְּעֵרָה.'],
    ['עָשָׁן הוּא תַּעֲרֹבֶת שֶׁל גַּזִּים וְשֶׁל חֶלְקִיקִים קְטַנִּים.', true, 'בֶּעָשָׁן יֵשׁ גַּזִּים וְגַם חֶלְקִיקִים מוּצָקִים זְעִירִים, כְּמוֹ פִּיחַ.'],
    ['אַחֲרֵי בְּעֵרָה, הָעֵץ נִשְׁאָר בְּדִיּוּק כְּמוֹ שֶׁהָיָה.', false, 'בַּבְּעֵרָה הַחֹמֶר מִשְׁתַּנֶּה: נוֹצָרִים אֵפֶר, פִּיחַ וְגַזִּים.'],
    ['בְּעֵרָה הִיא שִׁנּוּי בַּחֹמֶר.', true, 'הַחֹמֶר הַבָּעִיר הוֹפֵךְ לָחֳמָרִים אֲחֵרִים.'],
    ['אֶפְשָׁר לְהַחְזִיר אֵפֶר לִהְיוֹת עֵץ.', false, 'הַשִּׁנּוּי בַּבְּעֵרָה אֵינוֹ הָפִיךְ. מֵאֵפֶר לֹא מְקַבְּלִים שׁוּב עֵץ.'],
    ['אֵיזֶה מֵהֵם הוּא חֹמֶר שֶׁנּוֹצָר בַּבְּעֵרָה?', 'אֵפֶר', ['חֹם', 'אוֹר', 'קוֹל'], 'אֵפֶר הוּא חֹמֶר. חֹם וְאוֹר הֵם אֶנֶרְגְּיָה.'],
    ['אֵיזֶה מֵהֵם הוּא אֶנֶרְגְּיָה שֶׁמִּשְׁתַּחְרֶרֶת בַּבְּעֵרָה?', 'חֹם', ['אֵפֶר', 'פִּיחַ', 'עָשָׁן'], 'חֹם הוּא אֶנֶרְגְּיָה. אֵפֶר, פִּיחַ וְעָשָׁן הֵם חֳמָרִים.'],
    ['לְמָה מְשַׁמֵּשׁ הַחֹם שֶׁל הַבְּעֵרָה?', 'לְבִשּׁוּל וּלְחִמּוּם', ['לְקֵרוּר מָזוֹן', 'לְהַקְפָּאַת מַיִם', 'לְיִבּוּשׁ הָאֲוִיר'], 'מִשְׁתַּמְּשִׁים בַּחֹם שֶׁל הָאֵשׁ כְּדֵי לְבַשֵּׁל וּלְהִתְחַמֵּם.'],
    ['לְמָה שִׁמֵּשׁ הָאוֹר שֶׁל נֵר לִפְנֵי שֶׁהָיָה חַשְׁמַל?', 'לִתְאוּרָה בַּלַּיְלָה', ['לְבִשּׁוּל אֲרוּחוֹת', 'לְקֵרוּר הַבַּיִת', 'לִכְבִיסָה'], 'בַּבְּעֵרָה מִשְׁתַּחְרֵר אוֹר, וּבוֹ הֵאִירוּ אֶת הַבַּיִת.'],
    ['הֶחְזִיקוּ צַלַּחַת לְבָנָה מֵעַל לֶהָבָה שֶׁל נֵר, וְנוֹצַר כֶּתֶם שָׁחֹר. מָה זֶה?', 'פִּיחַ', ['אֵפֶר', 'שַׁעֲוָה', 'מַיִם'], 'הַכֶּתֶם הַשָּׁחֹר הוּא פִּיחַ שֶׁנּוֹצָר בַּבְּעֵרָה.'],
    ['הַגַּזִּים שֶׁנּוֹצָרִים בַּבְּעֵרָה מִתְפַּזְּרִים בָּאֲוִיר.', true, 'לָכֵן לֹא רוֹאִים אֶת רֹב הַחֹמֶר שֶׁנִּשְׂרַף.'],
    ['עֵץ שֶׁנִּשְׂרַף נֶעֱלַם לְגַמְרֵי מֵהָעוֹלָם.', false, 'הוּא הָפַךְ לָחֳמָרִים אֲחֵרִים: אֵפֶר, פִּיחַ וְגַזִּים.'],
    ['לְפִי הַטַּבְלָה, כַּמָּה מֵהַדְּבָרִים הֵם חֳמָרִים?', '2', ['1', '3', '4'], 'אֵפֶר וְעָשָׁן הֵם חֳמָרִים. חֹם וְאוֹר הֵם אֶנֶרְגְּיָה.', 1],
    ['לְפִי הַטַּבְלָה, מָה הוּא הָאוֹר?', 'אֶנֶרְגְּיָה', ['חֹמֶר'], 'בַּשּׁוּרָה שֶׁל הָאוֹר כָּתוּב: אֶנֶרְגְּיָה.', 1],
    ['לְפִי הַטַּבְלָה, מָה הוּא הֶעָשָׁן?', 'חֹמֶר', ['אֶנֶרְגְּיָה'], 'בַּשּׁוּרָה שֶׁל הֶעָשָׁן כָּתוּב: חֹמֶר.', 1],
    ['לָמָּה לֹא מַדְלִיקִים מַנְגָּל בְּתוֹךְ חֶדֶר סָגוּר?', 'נוֹצָרִים עָשָׁן וְגַזִּים מְסֻכָּנִים', ['הַבָּשָׂר לֹא טָעִים בַּחֶדֶר', 'הָאֵשׁ קָרָה בַּחֶדֶר', 'אֵין מָקוֹם'], 'הַגַּזִּים וְהֶעָשָׁן מִצְטַבְּרִים בַּחֶדֶר, וְזֶה מְסֻכָּן לַנְּשִׁימָה.'],
    ['מָה רוֹאִים עוֹלֶה מֵעַל מְדוּרָה?', 'עָשָׁן', ['אֵפֶר כָּבֵד', 'מַיִם', 'אֲבָנִים'], 'הֶעָשָׁן עוֹלֶה וּמִתְפַּזֵּר בָּאֲוִיר.'],
    ['בַּבְּעֵרָה שֶׁל נֵר, הַנֵּר הוֹלֵךְ וְנַעֲשֶׂה קָצָר. לָמָּה?', 'הַשַּׁעֲוָה נִשְׂרֶפֶת', ['הַשַּׁעֲוָה קוֹפֵאת', 'הַשַּׁעֲוָה מִתְמוֹסֶסֶת בְּמַיִם', 'הַפְּתִיל גָּדֵל'], 'הַשַּׁעֲוָה הִיא הַחֹמֶר הַבָּעִיר, וְהִיא הוֹלֶכֶת וְנִגְמֶרֶת.']
  ];
  B.fire3 = [
    ['אֵיזֶה מֵהֵם הוּא חֹמֶר דֶּלֶק?', 'בֶּנְזִין', ['מַיִם', 'חוֹל', 'מֶלַח'], 'חֹמֶר דֶּלֶק הוּא חֹמֶר שֶׁשּׂוֹרְפִים כְּדֵי לְקַבֵּל אֶנֶרְגְּיָה.'],
    ['עֵץ, פֶּחָם, נֵפְט וְגַז בִּשּׁוּל הֵם חָמְרֵי דֶּלֶק.', true, 'כֻּלָּם בּוֹעֲרִים, וּמִשְׁתַּמְּשִׁים בַּחֹם שֶׁלָּהֶם.'],
    ['לְמָה מְשַׁמֵּשׁ גַּז הַבִּשּׁוּל בַּכִּירַיִם?', 'לְבִשּׁוּל מָזוֹן', ['לְקֵרוּר מָזוֹן', 'לִשְׁטִיפַת כֵּלִים', 'לְהַשְׁקָיָה'], 'הַגַּז בּוֹעֵר, וְהַחֹם מְבַשֵּׁל אֶת הָאֹכֶל.'],
    ['לְמָה מְשַׁמֵּשׁ הַדֶּלֶק בִּמְכוֹנִית?', 'לְהַפְעָלַת הַמָּנוֹעַ', ['לְנִקּוּי הַחַלּוֹנוֹת', 'לְנִפּוּחַ הַגַּלְגַּלִּים', 'לְקִשּׁוּט'], 'הַמָּנוֹעַ שׂוֹרֵף דֶּלֶק, וְכָךְ הַמְּכוֹנִית נוֹסַעַת.'],
    ['שְׂרֵפַת דֶּלֶק מְזַהֶמֶת אֶת הָאֲוִיר.', true, 'בַּבְּעֵרָה נִפְלָטִים גַּזִּים וּפִיחַ.'],
    ['מָה נִפְלָט מֵהַצִּנּוֹר הָאֲחוֹרִי שֶׁל מְכוֹנִית שֶׁשּׂוֹרֶפֶת דֶּלֶק?', 'גַּזִּים וּפִיחַ', ['מַיִם נְקִיִּים', 'חַמְצָן בִּלְבַד', 'אֲוִיר קַר וְנָקִי'], 'אֵלֶּה תּוֹצְרֵי הַבְּעֵרָה שֶׁל הַדֶּלֶק בַּמָּנוֹעַ.'],
    ['גַּזִּים שֶׁנִּפְלָטִים בִּשְׂרֵפַת דֶּלֶק גּוֹרְמִים לְכַדּוּר הָאָרֶץ:', 'לְהִתְחַמֵּם', ['לְהִתְקָרֵר', 'לְהִסְתּוֹבֵב מַהֵר', 'לִקְטֹן'], 'הַגַּזִּים מִצְטַבְּרִים בָּאֲוִיר, וְכַדּוּר הָאָרֶץ מִתְחַמֵּם.'],
    ['אֵיךְ כְּדַאי לְהַגִּיעַ לְבֵית סֵפֶר קָרוֹב, כְּדֵי לֹא לְזַהֵם?', 'בָּרֶגֶל אוֹ בְּאוֹפַנַּיִם', ['בִּמְכוֹנִית לְכָל יֶלֶד', 'בְּמוֹנִית', 'בְּאוֹפַנּוֹעַ'], 'בַּהֲלִיכָה וּבְאוֹפַנַּיִם לֹא שׂוֹרְפִים דֶּלֶק.'],
    ['אוֹטוֹבּוּס מָלֵא מְזַהֵם פָּחוֹת מֵהַרְבֵּה מְכוֹנִיּוֹת שֶׁבְּכָל אַחַת יֶלֶד אֶחָד.', true, 'מָנוֹעַ אֶחָד מַסִּיעַ הַרְבֵּה יְלָדִים, וְשׂוֹרְפִים פָּחוֹת דֶּלֶק לְכָל יֶלֶד.'],
    ['בְּרֹב תַּחֲנוֹת הַכֹּחַ שׂוֹרְפִים דֶּלֶק כְּדֵי לְהָפִיק חַשְׁמַל.', true, 'לָכֵן מִי שֶׁחוֹסֵךְ בְּחַשְׁמַל, חוֹסֵךְ גַּם בְּדֶלֶק.'],
    ['אֵיךְ חוֹסְכִים דֶּלֶק בַּבַּיִת?', 'מְכַבִּים אוֹר בְּחֶדֶר רֵיק', ['מַדְלִיקִים אֶת כָּל הָאוֹרוֹת', 'מַשְׁאִירִים מַזְגָן פּוֹעֵל', 'פּוֹתְחִים מְקָרֵר לִזְמַן רַב'], 'פָּחוֹת חַשְׁמַל פֵּרוּשׁוֹ פָּחוֹת דֶּלֶק שֶׁנִּשְׂרָף בְּתַחֲנַת הַכֹּחַ.'],
    ['בֶּעָבָר בִּשְּׁלוּ עַל מְדוּרָה שֶׁל עֵצִים. בְּמָה מְבַשְּׁלִים הַיּוֹם בְּרֹב הַבָּתִּים?', 'בְּכִירַיִם שֶׁל גַּז אוֹ חַשְׁמַל', ['בִּמְדוּרָה בַּסָּלוֹן', 'בְּנֵרוֹת', 'בְּפֶחָם בַּחֶדֶר'], 'הַכִּירַיִם נוֹחוֹת יוֹתֵר, וְיֵשׁ בָּהֶן פָּחוֹת עָשָׁן.'],
    ['מָה הַתּוֹעֶלֶת שֶׁל חָמְרֵי דֶּלֶק?', 'חֹם, תְּנוּעָה וְחַשְׁמַל', ['אֲוִיר נָקִי יוֹתֵר', 'יוֹתֵר מַיִם לִשְׁתִיָּה', 'פָּחוֹת רַעַשׁ'], 'בְּעֶזְרַת דֶּלֶק מְבַשְּׁלִים, מִתְחַמְּמִים, נוֹסְעִים וּמְפִיקִים חַשְׁמַל.'],
    ['מָה הַמְּחִיר הַסְּבִיבָתִי שֶׁל שְׂרֵפַת דֶּלֶק?', 'זִהוּם אֲוִיר וְהִתְחַמְּמוּת', ['יוֹתֵר גֶּשֶׁם', 'יוֹתֵר פְּרָחִים', 'אֲוִיר נָקִי'], 'בַּבְּעֵרָה נִפְלָטִים גַּזִּים וּפִיחַ שֶׁפּוֹגְעִים בַּסְּבִיבָה.'],
    ['דֶּלֶק שֶׁדּוֹלֵף לַיָּם אוֹ לָאֲדָמָה מְזַהֵם אֶת הַסְּבִיבָה.', true, 'הַדֶּלֶק פּוֹגֵעַ בַּצְּמָחִים וּבְבַעֲלֵי הַחַיִּים.'],
    ['לְפִי הַטַּבְלָה, אֵיפֹה הָאֲוִיר הֲכִי נָקִי?', 'שְׁבִיל בַּפַּארְק', ['רְחוֹב רָאשִׁי', 'רְחוֹב שָׁקֵט'], 'שָׁם נִדְבַּק הֲכִי מְעַט פִּיחַ: גַּרְגֵּר אֶחָד.', 1],
    ['לְפִי הַטַּבְלָה, כַּמָּה גַּרְגִּירֵי פִּיחַ נִדְבְּקוּ בָּרְחוֹב הָרָאשִׁי?', '14', ['3', '1', '17'], 'קוֹרְאִים בַּשּׁוּרָה "רְחוֹב רָאשִׁי".', 1],
    ['לְפִי הַטַּבְלָה, לָמָּה בָּרְחוֹב הָרָאשִׁי יֵשׁ הֲכִי הַרְבֵּה פִּיחַ?', 'נוֹסְעוֹת בּוֹ הַרְבֵּה מְכוֹנִיּוֹת', ['יֵשׁ בּוֹ הַרְבֵּה עֵצִים', 'הוּא קָרוֹב לַיָּם'], 'מְכוֹנִיּוֹת שׂוֹרְפוֹת דֶּלֶק וּפוֹלְטוֹת פִּיחַ.', 1],
    ['הֲכִי טוֹב לַסְּבִיבָה שֶׁכָּל אֶחָד יִסַּע לְבַד בִּמְכוֹנִית גְּדוֹלָה.', false, 'כָּךְ שׂוֹרְפִים הֲכִי הַרְבֵּה דֶּלֶק. עָדִיף לִנְסֹעַ יַחַד אוֹ לָלֶכֶת בָּרֶגֶל.'],
    ['מָה עוֹשִׂים עִם מְנוֹרָה בְּחֶדֶר שֶׁיָּצָאנוּ מִמֶּנּוּ?', 'מְכַבִּים אוֹתָהּ', ['מַשְׁאִירִים דּוֹלֶקֶת', 'מַדְלִיקִים עוֹד אַחַת', 'מְכַסִּים בְּבַד'], 'כָּךְ חוֹסְכִים חַשְׁמַל, וְגַם דֶּלֶק.'],
    ['כְּשֶׁחוֹסְכִים בְּחַשְׁמַל, שׂוֹרְפִים פָּחוֹת דֶּלֶק.', true, 'אֶת רֹב הַחַשְׁמַל מְפִיקִים בִּשְׂרֵפַת דֶּלֶק.']
  ];
  B.elec1 = [
    ['מָה הוּא מְקוֹר הַחַשְׁמַל בְּפָנָס?', 'סוֹלְלָה', ['נוּרָה', 'מֶתֶג', 'זְכוּכִית'], 'הַסּוֹלְלָה הִיא מְקוֹר הַחַשְׁמַל שֶׁל הַמַּעְגָּל.'],
    ['מָה הַתַּפְקִיד שֶׁל חוּטֵי הַחַשְׁמַל בַּמַּעְגָּל?', 'לְחַבֵּר בֵּין הָרְכִיבִים', ['לְהָאִיר', 'לְהָפִיק חַשְׁמַל', 'לְקַשֵּׁט'], 'דֶּרֶךְ הַחוּטִים הַחַשְׁמַל עוֹבֵר מֵרְכִיב לִרְכִיב.'],
    ['מָה הַתַּפְקִיד שֶׁל הַמֶּתֶג?', 'לִפְתֹּחַ וְלִסְגֹּר אֶת הַמַּעְגָּל', ['לְהָפִיק חַשְׁמַל', 'לְהָאִיר', 'לְחַמֵּם'], 'בְּעֶזְרַת הַמֶּתֶג מַדְלִיקִים וּמְכַבִּים.'],
    ['אֵיזֶה רְכִיב הוּא "הַמַּכְשִׁיר הַחַשְׁמַלִּי" בְּמַעְגָּל שֶׁל פָּנָס?', 'הַנּוּרָה', ['הַסּוֹלְלָה', 'הַחוּט', 'הַמֶּתֶג'], 'הַנּוּרָה הִיא הַמַּכְשִׁיר שֶׁפּוֹעֵל בְּעֶזְרַת הַחַשְׁמַל.'],
    ['בְּמַעְגָּל חַשְׁמַלִּי חַיֶּבֶת לִהְיוֹת נוּרָה. אִי אֶפְשָׁר לְחַבֵּר זַמְזָם בִּמְקוֹמָהּ.', false, 'אֶפְשָׁר לְחַבֵּר גַּם זַמְזָם אוֹ מָנוֹעַ. כֻּלָּם מַכְשִׁירִים חַשְׁמַלִּיִּים.'],
    ['בְּלִי מְקוֹר חַשְׁמַל, הַנּוּרָה לֹא תִּדְלֹק.', true, 'הַסּוֹלְלָה מְסַפֶּקֶת אֶת הַחַשְׁמַל לַמַּעְגָּל.'],
    ['אֵיזֶה מֵהֵם אֵינוֹ רְכִיב שֶׁל מַעְגָּל חַשְׁמַלִּי?', 'כּוֹס מַיִם', ['סוֹלְלָה', 'מֶתֶג', 'חוּט חַשְׁמַל'], 'בְּמַעְגָּל יֵשׁ מְקוֹר חַשְׁמַל, חוּטִים, מֶתֶג וּמַכְשִׁיר חַשְׁמַלִּי.'],
    ['בְּנִסּוּיִים בַּכִּתָּה מִשְׁתַּמְּשִׁים רַק בְּסוֹלְלוֹת, וְלֹא בַּשֶּׁקַע שֶׁבַּקִּיר.', true, 'הַחַשְׁמַל שֶׁבַּשֶּׁקַע חָזָק וּמְסֻכָּן. סוֹלְלוֹת קְטַנּוֹת בְּטוּחוֹת.'],
    ['הַנּוּרָה רְחוֹקָה מֵהַסּוֹלְלָה. כַּמָּה חוּטִים צָרִיךְ כְּדֵי לִסְגֹּר מַעְגָּל?', '2', ['1', '0', '10'], 'חוּט אֶחָד מֵהַסּוֹלְלָה לַנּוּרָה, וְחוּט שֵׁנִי בַּחֲזָרָה לַסּוֹלְלָה.'],
    ['מַעְגָּל חַשְׁמַלִּי דּוֹמֶה לְמַסְלוּל רִיצָה סָגוּר: יוֹצְאִים מֵהַסּוֹלְלָה וְחוֹזְרִים אֵלֶיהָ.', true, 'הַחַשְׁמַל עוֹבֵר בְּמַסְלוּל סָגוּר, מֵהַסּוֹלְלָה וּבַחֲזָרָה.'],
    ['לְמָה מְשַׁמֵּשׁ זַמְזָם בְּמַעְגָּל חַשְׁמַלִּי?', 'לְהַשְׁמִיעַ קוֹל', ['לְהָאִיר', 'לְהָפִיק חַשְׁמַל', 'לִסְגֹּר אֶת הַמַּעְגָּל'], 'הַזַּמְזָם מְצַפְצֵף כְּשֶׁהַמַּעְגָּל סָגוּר.'],
    ['לְפִי הַטַּבְלָה, מָה הַתַּפְקִיד שֶׁל הַסּוֹלְלָה?', 'מְקוֹר הַחַשְׁמַל', ['מְאִירָה', 'פּוֹתֵחַ וְסוֹגֵר'], 'קוֹרְאִים בַּשּׁוּרָה שֶׁל הַסּוֹלְלָה.', 1],
    ['לְפִי הַטַּבְלָה, אֵיזֶה רְכִיב פּוֹתֵחַ וְסוֹגֵר?', 'מֶתֶג', ['סוֹלְלָה', 'נוּרָה', 'חוּטִים'], 'בַּשּׁוּרָה שֶׁל הַמֶּתֶג כָּתוּב: פּוֹתֵחַ וְסוֹגֵר.', 1],
    ['לְפִי הַטַּבְלָה, כַּמָּה רְכִיבִים יֵשׁ בַּמַּעְגָּל?', '4', ['3', '5', '2'], 'סוֹלְלָה, חוּטִים, מֶתֶג וְנוּרָה.', 1],
    ['בּוֹנִים מַעְגָּל פָּשׁוּט. מָה סֵדֶר הַשְּׁלַבִּים?', ['מְחַבְּרִים חוּט לַסּוֹלְלָה', 'מְחַבְּרִים אֶת הַנּוּרָה', 'סוֹגְרִים אֶת הַמַּעְגָּל'], 'רַק כְּשֶׁהַכֹּל מְחֻבָּר בְּמַסְלוּל סָגוּר, הַנּוּרָה דּוֹלֶקֶת.'],
    ['בְּפָנָס יֵשׁ מַעְגָּל חַשְׁמַלִּי.', true, 'יֵשׁ בּוֹ סוֹלְלוֹת, נוּרָה, מֶתֶג וְחִבּוּרִים מִמַּתֶּכֶת.'],
    ['מָה יִקְרֶה לְצַעֲצוּעַ חַשְׁמַלִּי כְּשֶׁהַסּוֹלְלָה שֶׁלּוֹ תִּתְרוֹקֵן?', 'הוּא יַפְסִיק לִפְעֹל', ['הוּא יִפְעַל מַהֵר יוֹתֵר', 'הוּא יָאִיר חָזָק יוֹתֵר', 'לֹא יִקְרֶה כְּלוּם'], 'בְּלִי מְקוֹר חַשְׁמַל הַמַּעְגָּל לֹא פּוֹעֵל.'],
    ['לְסוֹלְלָה יֵשׁ שְׁנֵי קְצָווֹת, וּמְחַבְּרִים חוּט לְכָל אֶחָד מֵהֶם.', true, 'קָצֶה אֶחָד מְסֻמָּן בְּפְלוּס וְהַשֵּׁנִי בְּמִינוּס.'],
    ['אֵיזֶה רְכִיב מִסְתּוֹבֵב כְּשֶׁהַמַּעְגָּל סָגוּר?', 'מָנוֹעַ חַשְׁמַלִּי', ['נוּרָה', 'סוֹלְלָה', 'חוּט'], 'מָנוֹעַ חַשְׁמַלִּי מֵנִיעַ, לְמָשָׁל, כָּנָף שֶׁל מְאַוְרֵר קָטָן.']
  ];
  B.elec2 = [
    ['מָתַי הַנּוּרָה דּוֹלֶקֶת?', 'כְּשֶׁהַמַּעְגָּל סָגוּר', ['כְּשֶׁהַמַּעְגָּל פָּתוּחַ', 'כְּשֶׁאֵין סוֹלְלָה', 'כְּשֶׁחוּט מְנֻתָּק'], 'רַק בְּמַעְגָּל סָגוּר הַחַשְׁמַל עוֹבֵר בַּנּוּרָה.'],
    ['בְּמַעְגָּל פָּתוּחַ הַנּוּרָה דּוֹלֶקֶת.', false, 'בְּמַעְגָּל פָּתוּחַ הַמַּסְלוּל קָטוּעַ, וְהַחַשְׁמַל לֹא עוֹבֵר.'],
    ['לָחֲצוּ עַל הַמֶּתֶג וְהָאוֹר נִדְלַק. מָה עָשָׂה הַמֶּתֶג?', 'סָגַר אֶת הַמַּעְגָּל', ['פָּתַח אֶת הַמַּעְגָּל', 'הוֹסִיף סוֹלְלָה', 'חִמֵּם אֶת הַנּוּרָה'], 'כְּשֶׁהַמֶּתֶג סוֹגֵר אֶת הַמַּעְגָּל, הַחַשְׁמַל עוֹבֵר.'],
    ['לָחֲצוּ עַל הַמֶּתֶג וְהָאוֹר כָּבָה. מָה עָשָׂה הַמֶּתֶג?', 'פָּתַח אֶת הַמַּעְגָּל', ['סָגַר אֶת הַמַּעְגָּל', 'רוֹקֵן אֶת הַסּוֹלְלָה', 'שָׁבַר אֶת הַנּוּרָה'], 'כְּשֶׁהַמַּעְגָּל פָּתוּחַ, הַחַשְׁמַל לֹא עוֹבֵר.'],
    ['חוּט אֶחָד הִתְנַתֵּק מֵהַסּוֹלְלָה. מָה יִקְרֶה לַנּוּרָה?', 'הִיא תִּכְבֶּה', ['הִיא תָּאִיר חָזָק', 'הִיא תְּהַבְהֵב לְעוֹלָם', 'לֹא יִקְרֶה כְּלוּם'], 'הַמַּעְגָּל נִפְתַּח, וְהַחַשְׁמַל לֹא עוֹבֵר.'],
    ['אֵיךְ יוֹדְעִים שֶׁמַּעְגָּל חַשְׁמַלִּי סָגוּר?', 'הַנּוּרָה דּוֹלֶקֶת', ['הַסּוֹלְלָה נִרְאֵית גְּדוֹלָה', 'הַחוּטִים צִבְעוֹנִיִּים', 'הַמֶּתֶג חָדָשׁ'], 'מַכְשִׁיר שֶׁפּוֹעֵל הוּא סִימָן לְמַעְגָּל סָגוּר.'],
    ['זַמְזָם שֶׁמְּצַפְצֵף הוּא סִימָן שֶׁהַמַּעְגָּל סָגוּר.', true, 'הַזַּמְזָם פּוֹעֵל רַק כְּשֶׁהַחַשְׁמַל עוֹבֵר בּוֹ.'],
    ['כְּדֵי שֶׁהַנּוּרָה תִּדְלֹק, כָּל הָרְכִיבִים צְרִיכִים לִהְיוֹת מְחֻבָּרִים בְּמַסְלוּל סָגוּר.', true, 'זֶה עִקְרוֹן הַבְּנִיָּה שֶׁל מַעְגָּל חַשְׁמַלִּי.'],
    ['חִבְּרוּ לַנּוּרָה רַק חוּט אֶחָד מֵהַסּוֹלְלָה. הַאִם הִיא תִּדְלֹק?', 'לֹא', ['כֵּן'], 'צָרִיךְ מַסְלוּל סָגוּר: חוּט אֶל הַנּוּרָה וְחוּט בַּחֲזָרָה לַסּוֹלְלָה.'],
    ['הַפָּנָס לֹא נִדְלָק. מָה כְּדַאי לִבְדֹּק קֹדֶם?', 'אִם הַסּוֹלְלוֹת בַּמָּקוֹם', ['אֶת צֶבַע הַפָּנָס', 'אֶת הַמִּשְׁקָל שֶׁלּוֹ', 'אֶת הַשֵּׁם שֶׁלּוֹ'], 'בְּלִי סוֹלְלוֹת מְחֻבָּרוֹת אֵין מַעְגָּל סָגוּר.'],
    ['הַנּוּרָה נִשְׂרְפָה, וְהַחוּט הַדַּק שֶׁבְּתוֹכָהּ נִקְרַע. מָה קָרָה לַמַּעְגָּל?', 'הוּא נִפְתַּח', ['הוּא נִסְגַּר', 'הוּא הִתְחַזֵּק', 'לֹא הִשְׁתַּנָּה'], 'הַחוּט הַקָּרוּעַ קוֹטֵעַ אֶת הַמַּסְלוּל.'],
    ['מַעְגָּל סָגוּר הוּא מַעְגָּל שֶׁאֵין בּוֹ מֶתֶג.', false, 'מַעְגָּל סָגוּר הוּא מַעְגָּל שֶׁהַמַּסְלוּל שֶׁלּוֹ שָׁלֵם, עִם מֶתֶג אוֹ בְּלִי.'],
    ['לְפִי הַטַּבְלָה, מָה קוֹרֶה כְּשֶׁהַמֶּתֶג מוּרָם?', 'הַמַּעְגָּל פָּתוּחַ', ['הַמַּעְגָּל סָגוּר', 'הַנּוּרָה דּוֹלֶקֶת'], 'קוֹרְאִים בַּשּׁוּרָה "מוּרָם".', 1],
    ['לְפִי הַטַּבְלָה, מָתַי הַנּוּרָה דּוֹלֶקֶת?', 'כְּשֶׁהַמֶּתֶג לָחוּץ', ['כְּשֶׁהַמֶּתֶג מוּרָם', 'תָּמִיד'], 'כְּשֶׁהַמֶּתֶג לָחוּץ הַמַּעְגָּל סָגוּר.', 1],
    ['לְפִי הַטַּבְלָה, בְּמַעְגָּל פָּתוּחַ הַנּוּרָה כְּבוּיָה.', true, 'בַּשּׁוּרָה הַשְּׁנִיָּה: פָּתוּחַ, כְּבוּיָה.'],
    ['מָה עוֹשֶׂה הַמֶּתֶג שֶׁבַּקִּיר כְּשֶׁמְּכַבִּים אֶת הָאוֹר בַּחֶדֶר?', 'פּוֹתֵחַ אֶת הַמַּעְגָּל', ['שׂוֹרֵף אֶת הַנּוּרָה', 'מוֹצִיא אֶת הַחַשְׁמַל מֵהַבַּיִת', 'מְקָרֵר אֶת הַנּוּרָה'], 'גַּם בַּבַּיִת הַמֶּתֶג פּוֹתֵחַ וְסוֹגֵר מַעְגָּל חַשְׁמַלִּי.'],
    ['הַמָּנוֹעַ בְּמַעְגָּל מִסְתּוֹבֵב. מָה אֶפְשָׁר לוֹמַר עַל הַמַּעְגָּל?', 'הוּא סָגוּר', ['הוּא פָּתוּחַ', 'אֵין בּוֹ סוֹלְלָה', 'חוּט מְנֻתָּק'], 'מָנוֹעַ מִסְתּוֹבֵב רַק כְּשֶׁהַחַשְׁמַל עוֹבֵר בּוֹ.'],
    ['בְּמַעְגָּל שֶׁהַמֶּתֶג בּוֹ פָּתוּחַ, מָה צָרִיךְ לַעֲשׂוֹת כְּדֵי שֶׁהַנּוּרָה תִּדְלֹק?', 'לִסְגֹּר אֶת הַמֶּתֶג', ['לְהוֹצִיא אֶת הַסּוֹלְלָה', 'לְנַתֵּק חוּט', 'לְכַסּוֹת אֶת הַנּוּרָה'], 'כְּשֶׁהַמֶּתֶג נִסְגָּר, הַמַּסְלוּל שָׁלֵם וְהַחַשְׁמַל עוֹבֵר.'],
    ['אִם הוֹצִיאוּ אֶת הַסּוֹלְלָה, הַמַּעְגָּל פָּתוּחַ.', true, 'בְּלִי הַסּוֹלְלָה הַמַּסְלוּל קָטוּעַ, וְאֵין מְקוֹר חַשְׁמַל.']
  ];
  B.elec3 = [
    ['חֹמֶר שֶׁהַחַשְׁמַל עוֹבֵר בּוֹ נִקְרָא:', 'מוֹלִיךְ חַשְׁמַל', ['מְבוֹדֵד חַשְׁמַל', 'מְקוֹר חַשְׁמַל', 'מֶתֶג'], 'בְּחֹמֶר מוֹלִיךְ הַחַשְׁמַל יָכוֹל לַעֲבֹר.'],
    ['חֹמֶר שֶׁהַחַשְׁמַל לֹא עוֹבֵר בּוֹ נִקְרָא:', 'מְבוֹדֵד חַשְׁמַל', ['מוֹלִיךְ חַשְׁמַל', 'סוֹלְלָה', 'נוּרָה'], 'חֹמֶר מְבוֹדֵד עוֹצֵר אֶת הַחַשְׁמַל.'],
    ['מַתָּכוֹת מוֹלִיכוֹת חַשְׁמַל.', true, 'בַּרְזֶל, נְחֹשֶׁת וְאָלוּמִינְיוּם, לְמָשָׁל, מוֹלִיכִים חַשְׁמַל.'],
    ['פְּלַסְטִיק מוֹלִיךְ חַשְׁמַל.', false, 'פְּלַסְטִיק מְבוֹדֵד חַשְׁמַל. לָכֵן מְצַפִּים בּוֹ חוּטֵי חַשְׁמַל.'],
    ['עֵץ יָבֵשׁ מְבוֹדֵד חַשְׁמַל.', true, 'בְּעֵץ יָבֵשׁ הַחַשְׁמַל לֹא עוֹבֵר.'],
    ['גּוּף הָאָדָם מוֹלִיךְ חַשְׁמַל.', true, 'לָכֵן חַשְׁמַל חָזָק מְסֻכָּן לָנוּ, וְצָרִיךְ לְהִזָּהֵר.'],
    ['אֵיזֶה גּוּף יִסְגֹּר אֶת הַמַּעְגָּל וְיַדְלִיק אֶת הַנּוּרָה?', 'מַפְתֵּחַ מִמַּתֶּכֶת', ['סַרְגֵּל פְּלַסְטִיק', 'מַקֵּל עֵץ', 'גּוּמִיָּה'], 'מַתֶּכֶת מוֹלִיכָה חַשְׁמַל.'],
    ['אֵיזֶה גּוּף לֹא יַדְלִיק אֶת הַנּוּרָה כְּשֶׁיְּחַבְּרוּ אוֹתוֹ לַמַּעְגָּל?', 'מַחַק', ['מַסְמֵר בַּרְזֶל', 'מַטְבֵּעַ', 'כַּפִּית מַתֶּכֶת'], 'מַחַק עָשׂוּי גּוּמִי, וְגוּמִי מְבוֹדֵד חַשְׁמַל.'],
    ['אֵיךְ בּוֹדְקִים אִם חֹמֶר מוֹלִיךְ חַשְׁמַל?', 'מְחַבְּרִים לַמַּעְגָּל וּבוֹדְקִים נוּרָה', ['מְרִיחִים אוֹתוֹ', 'שׁוֹקְלִים אוֹתוֹ', 'צוֹבְעִים אוֹתוֹ'], 'אִם הַנּוּרָה דּוֹלֶקֶת, הַחֹמֶר מוֹלִיךְ חַשְׁמַל.'],
    ['חִבְּרוּ מַסְמֵר לַמַּעְגָּל וְהַנּוּרָה דָּלְקָה. מָה הַמַּסְקָנָה?', 'הַמַּסְמֵר מוֹלִיךְ חַשְׁמַל', ['הַמַּסְמֵר מְבוֹדֵד חַשְׁמַל', 'הַסּוֹלְלָה רֵיקָה', 'הַנּוּרָה שְׂרוּפָה'], 'הַנּוּרָה דָּלְקָה, לָכֵן הַחַשְׁמַל עָבַר בַּמַּסְמֵר.'],
    ['חִבְּרוּ קַשִּׁית פְּלַסְטִיק לַמַּעְגָּל וְהַנּוּרָה לֹא דָּלְקָה. מָה הַמַּסְקָנָה?', 'פְּלַסְטִיק מְבוֹדֵד חַשְׁמַל', ['פְּלַסְטִיק מוֹלִיךְ חַשְׁמַל', 'הַקַּשִּׁית עֲשׂוּיָה מַתֶּכֶת', 'אֵין מַסְקָנָה'], 'הַחַשְׁמַל לֹא עָבַר בַּקַּשִּׁית, וְלָכֵן הַנּוּרָה לֹא דָּלְקָה.'],
    ['לָמָּה הַיָּדִית שֶׁל מַבְרֵג חַשְׁמַלָּאִים עֲשׂוּיָה פְּלַסְטִיק אוֹ גּוּמִי?', 'כְּדֵי לְהָגֵן מֵהִתְחַשְׁמְלוּת', ['כְּדֵי שֶׁיִּהְיֶה יָפֶה', 'כְּדֵי שֶׁיּוֹלִיךְ חַשְׁמַל', 'כְּדֵי שֶׁיִּהְיֶה כָּבֵד'], 'הַחֹמֶר הַמְּבוֹדֵד לֹא נוֹתֵן לַחַשְׁמַל לְהַגִּיעַ לַיָּד.'],
    ['גַּם מֵי בֶּרֶז מוֹלִיכִים חַשְׁמַל.', true, 'לָכֵן לֹא נוֹגְעִים בְּמַכְשִׁירֵי חַשְׁמַל בְּיָדַיִם רְטֻבּוֹת.'],
    ['לָמָּה אָסוּר לָגַעַת בְּמַכְשִׁיר חַשְׁמַלִּי בְּיָדַיִם רְטֻבּוֹת?', 'מֵי בֶּרֶז וְגוּף הָאָדָם מוֹלִיכִים חַשְׁמַל', ['הַמַּכְשִׁיר יִתְלַכְלֵךְ', 'הַיָּדַיִם יִתְקָרְרוּ', 'הַמַּיִם יִתְאַדּוּ'], 'הַחַשְׁמַל יָכוֹל לַעֲבֹר דֶּרֶךְ הַמַּיִם אֶל הַגּוּף.'],
    ['לְפִי הַטַּבְלָה, כַּמָּה גּוּפִים הִדְלִיקוּ אֶת הַנּוּרָה?', '2', ['1', '3', '4'], 'הַמַּסְמֵר וְהַמַּטְבֵּעַ. בִּשְׁתֵּי הַשּׁוּרוֹת כָּתוּב: דָּלְקָה.', 1],
    ['לְפִי הַטַּבְלָה, אֵיזֶה חֹמֶר מְבוֹדֵד חַשְׁמַל?', 'עֵץ', ['בַּרְזֶל', 'מַתֶּכֶת'], 'כְּשֶׁחִבְּרוּ אֶת הַקִּסָּם מֵעֵץ, הַנּוּרָה לֹא דָּלְקָה.', 1],
    ['לְפִי הַטַּבְלָה, מָה מְשֻׁתָּף לַגּוּפִים שֶׁהִדְלִיקוּ אֶת הַנּוּרָה?', 'הֵם עֲשׂוּיִים מַתֶּכֶת', ['הֵם עֲשׂוּיִים עֵץ', 'הֵם רַכִּים'], 'בַּרְזֶל הוּא מַתֶּכֶת, וְגַם הַמַּטְבֵּעַ עָשׂוּי מַתֶּכֶת.', 1],
    ['בְּחוּט חַשְׁמַל יֵשׁ מוֹלִיךְ בִּפְנִים וּמְבוֹדֵד מִבַּחוּץ.', true, 'הַנְּחֹשֶׁת מוֹלִיכָה אֶת הַחַשְׁמַל, וְהַפְּלַסְטִיק מֵגֵן עָלֵינוּ.'],
    ['זְכוּכִית מוֹלִיכָה חַשְׁמַל כְּמוֹ בַּרְזֶל.', false, 'זְכוּכִית מְבוֹדֶדֶת חַשְׁמַל.'],
    ['מָה אֶפְשָׁר לְחַבֵּר בִּמְקוֹם חוּט חָסֵר, כְּדֵי שֶׁהַנּוּרָה תִּדְלֹק?', 'רְצוּעָה שֶׁל נְיַר אָלוּמִינְיוּם', ['חוּט צֶמֶר', 'קַשִּׁית שְׁתִיָּה', 'גּוּמִיָּה'], 'אָלוּמִינְיוּם הוּא מַתֶּכֶת, וְהוּא מוֹלִיךְ חַשְׁמַל.']
  ];
  B.elec4 = [
    ['אֵיזֶה מַכְשִׁיר מְשַׁמֵּשׁ לִתְאוּרָה?', 'מְנוֹרָה', ['מְאַוְרֵר', 'רַדְיוֹ', 'מַגְהֵץ'], 'מְנוֹרָה מְאִירָה בְּעֶזְרַת חַשְׁמַל.'],
    ['אֵיזֶה מַכְשִׁיר מְשַׁמֵּשׁ לְחִמּוּם?', 'קוּמְקוּם חַשְׁמַלִּי', ['מְאַוְרֵר', 'פָּנָס', 'רַמְקוֹל'], 'הַקּוּמְקוּם מְחַמֵּם מַיִם בְּעֶזְרַת חַשְׁמַל.'],
    ['בְּאֵיזֶה מַכְשִׁיר הַחַשְׁמַל מְסוֹבֵב חֵלֶק?', 'מְאַוְרֵר', ['מְנוֹרָה', 'מַצְנֵם', 'רַדְיוֹ'], 'בַּמְּאַוְרֵר יֵשׁ מָנוֹעַ חַשְׁמַלִּי שֶׁמְּסוֹבֵב אֶת הַכְּנָפַיִם.'],
    ['מָה הַיִּתְרוֹן שֶׁל מְאַוְרֵר חַשְׁמַלִּי עַל מְנִיפָה?', 'הוּא פּוֹעֵל בְּלִי לְהָנִיעַ אֶת הַיָּד', ['הוּא לֹא צָרִיךְ חַשְׁמַל', 'הוּא זוֹל יוֹתֵר', 'אֶפְשָׁר לְקַפֵּל אוֹתוֹ לַכִּיס'], 'הַחַשְׁמַל עוֹשֶׂה אֶת הָעֲבוֹדָה, וְזֶה נוֹחַ וּמָהִיר.'],
    ['מָה הַיִּתְרוֹן שֶׁל מְנִיפָה עַל מְאַוְרֵר חַשְׁמַלִּי?', 'הִיא פּוֹעֶלֶת בְּלִי חַשְׁמַל', ['הִיא חֲזָקָה יוֹתֵר', 'הִיא פּוֹעֶלֶת לְבַד', 'הִיא מְקָרֶרֶת חֶדֶר שָׁלֵם'], 'מְנִיפָה אֶפְשָׁר לָקַחַת לְכָל מָקוֹם, גַּם כְּשֶׁאֵין חַשְׁמַל.'],
    ['הַחַשְׁמַל נוֹחַ לְשִׁמּוּשׁ, מָהִיר, וְיֵשׁ לוֹ שִׁמּוּשִׁים רַבִּים.', true, 'אֵלֶּה הַיִּתְרוֹנוֹת שֶׁל הָאֶנֶרְגְּיָה הַחַשְׁמַלִּית.'],
    ['מָה הַסַּכָּנָה הָעִקָּרִית בְּשִׁמּוּשׁ לֹא נָכוֹן בְּחַשְׁמַל?', 'הִתְחַשְׁמְלוּת', ['הִצְטַנְּנוּת', 'הֲצָפָה', 'רַעַשׁ'], 'חַשְׁמַל שֶׁעוֹבֵר בַּגּוּף מְסֻכָּן מְאוֹד.'],
    ['מָה הַתַּפְקִיד שֶׁל מִמְסַר הַפַּחַת בְּלוּחַ הַחַשְׁמַל?', 'לְנַתֵּק חַשְׁמַל כְּשֶׁיֵּשׁ סַכָּנָה', ['לְהָאִיר אֶת הַבַּיִת', 'לִמְדֹּד זְמַן', 'לְחַמֵּם מַיִם'], 'מִמְסַר הַפַּחַת מְנַתֵּק אֶת הַחַשְׁמַל מַהֵר, וּמֵגֵן מֵהִתְחַשְׁמְלוּת.'],
    ['מֻתָּר לְהַכְנִיס חֵפֶץ מִמַּתֶּכֶת לַשֶּׁקַע.', false, 'מַתֶּכֶת מוֹלִיכָה חַשְׁמַל, וְאֶפְשָׁר לְהִתְחַשְׁמֵל.'],
    ['רָאִית חוּט חַשְׁמַל קָרוּעַ בַּבַּיִת. מָה עוֹשִׂים?', 'לֹא נוֹגְעִים, וְקוֹרְאִים לִמְבֻגָּר', ['מְתַקְּנִים לְבַד', 'מוֹשְׁכִים אוֹתוֹ', 'מַרְטִיבִים אוֹתוֹ'], 'חוּט קָרוּעַ מְסֻכָּן. רַק מְבֻגָּר יְטַפֵּל בּוֹ.'],
    ['אֵיךְ מוֹצִיאִים תֶּקַע מֵהַשֶּׁקַע?', 'אוֹחֲזִים בַּתֶּקַע וּמוֹשְׁכִים', ['מוֹשְׁכִים בַּחוּט', 'מוֹשְׁכִים בְּיָדַיִם רְטֻבּוֹת', 'מוֹשְׁכִים בְּמַזְלֵג'], 'מְשִׁיכָה בַּחוּט עֲלוּלָה לִקְרֹעַ אוֹתוֹ.'],
    ['מֶתֶג חַשְׁמַלִּי עָשׂוּי רַק מֵחֹמֶר אֶחָד.', false, 'יֵשׁ בּוֹ חֹמֶר מוֹלִיךְ שֶׁסּוֹגֵר אֶת הַמַּעְגָּל, וְחֹמֶר מְבוֹדֵד שֶׁנּוֹגְעִים בּוֹ.'],
    ['מֵאֵיזֶה חֹמֶר עָשׂוּי הַחֵלֶק שֶׁל הַמֶּתֶג שֶׁנּוֹגְעִים בּוֹ?', 'פְּלַסְטִיק, שֶׁמְּבוֹדֵד חַשְׁמַל', ['נְחֹשֶׁת, שֶׁמּוֹלִיכָה חַשְׁמַל', 'בַּרְזֶל', 'נְיַר אָלוּמִינְיוּם'], 'כָּךְ הַחַשְׁמַל לֹא מַגִּיעַ לָאֶצְבַּע.'],
    ['הַצֹּרֶךְ: לְהַעֲבִיר הוֹדָעָה לְמִי שֶׁרָחוֹק. אֵיזֶה מַכְשִׁיר הוּא פִּתְרוֹן?', 'טֵלֵפוֹן', ['מְאַוְרֵר', 'מַגְהֵץ', 'מְנוֹרָה'], 'טֵלֵפוֹן מַעֲבִיר קוֹל וּמֵידָע לְמֶרְחָק.'],
    ['לִפְנֵי שֶׁהָיָה חַשְׁמַל בַּבָּתִּים, בְּמָה הֵאִירוּ בַּלַּיְלָה?', 'בְּנֵרוֹת וּבִמְנוֹרוֹת שֶׁמֶן', ['בְּפָנָסִים עִם סוֹלְלוֹת', 'בְּטֵלֵוִיזְיָה', 'בִּמְקָרֵר'], 'הֵאִירוּ בְּאֵשׁ: נֵרוֹת וּמְנוֹרוֹת שֶׁמֶן.'],
    ['לְפִי הַטַּבְלָה, לְמָה מְשַׁמֵּשׁ הַחַשְׁמַל בַּמְּאַוְרֵר?', 'תְּנוּעָה', ['תְּאוּרָה', 'חִמּוּם', 'קוֹל'], 'קוֹרְאִים בַּשּׁוּרָה שֶׁל הַמְּאַוְרֵר.', 1],
    ['לְפִי הַטַּבְלָה, אֵיזֶה מַכְשִׁיר מְשַׁמֵּשׁ לְחִמּוּם?', 'קוּמְקוּם', ['מְנוֹרָה', 'מְאַוְרֵר', 'רַדְיוֹ'], 'בַּשּׁוּרָה שֶׁל הַקּוּמְקוּם כָּתוּב: חִמּוּם.', 1],
    ['לְפִי הַטַּבְלָה, כַּמָּה סוּגֵי שִׁמּוּשׁ בְּחַשְׁמַל יֵשׁ?', '4', ['2', '3', '5'], 'תְּאוּרָה, חִמּוּם, תְּנוּעָה וְקוֹל.', 1],
    ['לָמָּה לֹא מְחַבְּרִים הַרְבֵּה מַכְשִׁירִים לְשֶׁקַע אֶחָד?', 'הַחוּטִים עֲלוּלִים לְהִתְחַמֵּם', ['הַמַּכְשִׁירִים יִתְבַּיְּשׁוּ', 'הַשֶּׁקַע יִתְמַלֵּא מַיִם', 'הָאוֹר יִהְיֶה חָזָק מִדַּי'], 'עֹמֶס עַל שֶׁקַע אֶחָד מְחַמֵּם אֶת הַחוּטִים, וְזֶה מְסֻכָּן.'],
    ['מְכַבִּים מַכְשִׁירִים שֶׁלֹּא מִשְׁתַּמְּשִׁים בָּהֶם, כְּדֵי לַחְסֹךְ בְּחַשְׁמַל.', true, 'חִסָּכוֹן בְּחַשְׁמַל שׁוֹמֵר גַּם עַל הַסְּבִיבָה.']
  ];
  B.tech1 = [
    ['מָה זֶה פִּתְרוֹן טֶכְנוֹלוֹגִי?', 'מוּצָר שֶׁעוֹנֶה עַל צֹרֶךְ שֶׁל אֲנָשִׁים', ['צֶמַח שֶׁגָּדֵל בַּטֶּבַע', 'עָנָן בַּשָּׁמַיִם', 'אֶבֶן בַּשָּׂדֶה'], 'אֲנָשִׁים מְתַכְנְנִים וּבוֹנִים מוּצָרִים כְּדֵי לִפְתֹּר בְּעָיוֹת.'],
    ['לְאוֹתוֹ צֹרֶךְ יָכוֹל לִהְיוֹת יוֹתֵר מִפִּתְרוֹן אֶחָד.', true, 'לְמָשָׁל: אֶת הָרִצְפָּה מְנַקִּים בְּמַטְאֲטֵא אוֹ בְּשׁוֹאֵב אָבָק.'],
    ['מָה הַיִּתְרוֹן שֶׁל כּוֹס זְכוּכִית עַל כּוֹס חַד־פַּעֲמִית?', 'מִשְׁתַּמְּשִׁים בָּהּ שׁוּב וָשׁוּב', ['הִיא לֹא נִשְׁבֶּרֶת', 'הִיא קַלָּה יוֹתֵר', 'זוֹרְקִים אוֹתָהּ אַחֲרֵי שִׁמּוּשׁ'], 'כּוֹס רַב־פַּעֲמִית לֹא יוֹצֶרֶת פְּסֹלֶת.'],
    ['מָה הַחִסָּרוֹן שֶׁל כּוֹס חַד־פַּעֲמִית?', 'הִיא יוֹצֶרֶת פְּסֹלֶת', ['הִיא כְּבֵדָה', 'הִיא עֲלוּלָה לְהִשָּׁבֵר', 'צָרִיךְ לִשְׁטֹף אוֹתָהּ'], 'זוֹרְקִים אוֹתָהּ אַחֲרֵי שִׁמּוּשׁ אֶחָד.'],
    ['מָה הַחִסָּרוֹן שֶׁל שׁוֹאֵב אָבָק לְעֻמַּת מַטְאֲטֵא?', 'הוּא צָרִיךְ חַשְׁמַל', ['הוּא מְנַקֶּה לְאַט', 'הוּא לֹא אוֹסֵף אָבָק', 'הוּא עָשׂוּי קַשׁ'], 'בְּלִי חַשְׁמַל שׁוֹאֵב הָאָבָק לֹא פּוֹעֵל.'],
    ['מָה הַיִּתְרוֹן שֶׁל מַסְחֵטָה חַשְׁמַלִּית עַל מַסְחֵטָה יָדָנִית?', 'הִיא סוֹחֶטֶת מַהֵר וּבְקַלּוּת', ['הִיא זוֹלָה יוֹתֵר', 'הִיא פּוֹעֶלֶת בְּלִי חַשְׁמַל', 'הִיא קְטַנָּה יוֹתֵר'], 'הַמָּנוֹעַ עוֹשֶׂה אֶת הָעֲבוֹדָה בִּמְקוֹם הַיָּד.'],
    ['כְּשֶׁבּוֹחֲרִים בֵּין פִּתְרוֹנוֹת, עַל מָה חוֹשְׁבִים?', 'נוֹחוּת, מְחִיר וּסְבִיבָה', ['רַק עַל הַצֶּבַע', 'רַק עַל הַשֵּׁם', 'עַל שׁוּם דָּבָר'], 'מַשְׁוִים יִתְרוֹנוֹת וְחֶסְרוֹנוֹת לְפִי תַּבְחִינִים.'],
    ['הַצֹּרֶךְ: עַגְבָנִיּוֹת גַּם בַּחֹרֶף הַקַּר. אֵיזֶה פִּתְרוֹן מַתְאִים?', 'חֲמָמָה', ['מְקָרֵר', 'מִטְרִיָּה', 'מְאַוְרֵר'], 'בַּחֲמָמָה שׁוֹמְרִים עַל חֹם וְעַל תְּנָאִים מַתְאִימִים לַצְּמָחִים.'],
    ['מַפְתֵּחַ בַּרְזֶל נָפַל לְבוֹר צַר. בְּמָה נוֹצִיא אוֹתוֹ בְּלִי לְהַכְנִיס יָד?', 'בְּמַגְנֵט שֶׁקָּשׁוּר לְחוּט', ['בִּמְסַנֶּנֶת', 'בְּמַטְאֲטֵא', 'בְּכוֹס מַיִם'], 'הַמַּגְנֵט מוֹשֵׁךְ אֶת הַמַּפְתֵּחַ מֵהַבַּרְזֶל.'],
    ['הַצֹּרֶךְ: לִשְׁלֹחַ חֵפֶץ שָׁבִיר בַּדֹּאַר. מָה הַפִּתְרוֹן?', 'אֲרִיזָה רַכָּה שֶׁסּוֹפֶגֶת מַכּוֹת', ['שַׂקִּית נְיָר דַּקָּה', 'חוּט בִּלְבַד', 'בְּלִי אֲרִיזָה'], 'חֹמֶר רַךְ מֵגֵן עַל הַחֵפֶץ בִּזְמַן הַדֶּרֶךְ.'],
    ['אוֹפַנַּיִם וְקוֹרְקִינֶט חַשְׁמַלִּי עוֹנִים עַל אוֹתוֹ צֹרֶךְ: לְהַגִּיעַ מִמָּקוֹם לְמָקוֹם.', true, 'שְׁנֵיהֶם פִּתְרוֹנוֹת שׁוֹנִים לְאוֹתוֹ צֹרֶךְ.'],
    ['מְעִיל גֶּשֶׁם מִנַּיְלוֹן וּמְעִיל מִבַּד כֻּתְנָה. אֵיזֶה שׁוֹמֵר טוֹב יוֹתֵר מִגֶּשֶׁם?', 'הַמְּעִיל מִנַּיְלוֹן', ['הַמְּעִיל מִכֻּתְנָה', 'שְׁנֵיהֶם אוֹתוֹ דָּבָר', 'אַף אֶחָד'], 'דֶּרֶךְ נַיְלוֹן הַמַּיִם לֹא עוֹבְרִים. כֻּתְנָה נִרְטֶבֶת.'],
    ['הַפִּתְרוֹן הֶחָדָשׁ בְּיוֹתֵר הוּא תָּמִיד הַטּוֹב בְּיוֹתֵר.', false, 'לְכָל פִּתְרוֹן יִתְרוֹנוֹת וְחֶסְרוֹנוֹת. בּוֹחֲרִים לְפִי הַצֹּרֶךְ.'],
    ['לְפִי הַטַּבְלָה, מִי מֵהֶם צָרִיךְ חַשְׁמַל?', 'שׁוֹאֵב אָבָק', ['מַטְאֲטֵא', 'שְׁנֵיהֶם'], 'בַּשּׁוּרָה "צָרִיךְ חַשְׁמַל" כָּתוּב "כֵּן" רַק בַּשּׁוֹאֵב.', 1],
    ['לְפִי הַטַּבְלָה, מָה הַיִּתְרוֹן שֶׁל הַמַּטְאֲטֵא?', 'הוּא זוֹל וּפָשׁוּט', ['הוּא מְנַקֶּה מַהֵר', 'הוּא צָרִיךְ חַשְׁמַל'], 'בַּשּׁוּרָה "זוֹל וּפָשׁוּט" כָּתוּב "כֵּן" בַּמַּטְאֲטֵא.', 1],
    ['לְפִי הַטַּבְלָה, מָה הַיִּתְרוֹן שֶׁל שׁוֹאֵב הָאָבָק?', 'הוּא מְנַקֶּה מַהֵר', ['הוּא זוֹל וּפָשׁוּט', 'הוּא פּוֹעֵל בְּלִי חַשְׁמַל'], 'בַּשּׁוּרָה "מְנַקֶּה מַהֵר" כָּתוּב "כֵּן" בַּשּׁוֹאֵב.', 1],
    ['פּוֹתְרִים בְּעָיָה. מָה סֵדֶר הַשְּׁלַבִּים?', ['מְזַהִים צֹרֶךְ', 'מַעֲלִים רַעֲיוֹנוֹת', 'בּוֹחֲרִים פִּתְרוֹן', 'בּוֹנִים וּבוֹדְקִים'], 'קֹדֶם מְבִינִים מָה צָרִיךְ, וְרַק אַחַר כָּךְ בּוֹחֲרִים, בּוֹנִים וּבוֹדְקִים.'],
    ['אַחֲרֵי שֶׁבּוֹנִים דֶּגֶם שֶׁל מוּצָר, בּוֹדְקִים אִם הוּא עוֹנֶה עַל הַצֹּרֶךְ.', true, 'אִם הוּא לֹא עוֹבֵד טוֹב, מְשַׁפְּרִים אוֹתוֹ.'],
    ['מָה הַיִּתְרוֹן שֶׁל אוֹפַנַּיִם עַל קוֹרְקִינֶט חַשְׁמַלִּי?', 'אֵין צֹרֶךְ לְהַטְעִין אוֹתָם', ['הֵם נוֹסְעִים לְבַד', 'קַל יוֹתֵר בַּעֲלִיָּה', 'יֵשׁ לָהֶם מָנוֹעַ'], 'אוֹפַנַּיִם נוֹסְעִים בְּכֹחַ הָרַגְלַיִם, בְּלִי חַשְׁמַל.'],
    ['מְתַכְנְנִים אֲרִיזָה לְבֵיצָה. מָה בּוֹדְקִים בַּסּוֹף?', 'אִם הַבֵּיצָה נִשְׁאֲרָה שְׁלֵמָה', ['אִם הָאֲרִיזָה יָפָה', 'אִם הַבֵּיצָה טְעִימָה', 'כַּמָּה הָאֲרִיזָה גְּדוֹלָה'], 'בּוֹדְקִים אִם הַמּוּצָר עוֹנֶה עַל הַצֹּרֶךְ: לְהָגֵן עַל הַבֵּיצָה.']
  ];
  B.tech2 = [
    ['מָה הַבְּעָיָה בְּבַקְבּוּקֵי פְּלַסְטִיק חַד־פַּעֲמִיִּים?', 'הֵם הוֹפְכִים לְהַרְבֵּה פְּסֹלֶת', ['הֵם כְּבֵדִים מִדַּי', 'אִי אֶפְשָׁר לִשְׁתּוֹת מֵהֶם', 'הֵם מִתְמוֹסְסִים בְּמַיִם'], 'זוֹרְקִים אוֹתָם אַחֲרֵי שִׁמּוּשׁ אֶחָד, וְהַפְּסֹלֶת מִצְטַבֶּרֶת.'],
    ['מָה כְּדַאי לְהָבִיא לְבֵית הַסֵּפֶר כְּדֵי לְהַקְטִין פְּסֹלֶת?', 'בַּקְבּוּק רַב־פַּעֲמִי', ['בַּקְבּוּק חָדָשׁ בְּכָל יוֹם', 'כּוֹסוֹת חַד־פַּעֲמִיּוֹת', 'שַׂקִּיּוֹת נַיְלוֹן'], 'בַּקְבּוּק רַב־פַּעֲמִי מְמַלְּאִים שׁוּב וָשׁוּב.'],
    ['בַּקְבּוּק פְּלַסְטִיק שֶׁנִּזְרַק בַּטֶּבַע נֶעֱלָם תּוֹךְ שָׁבוּעַ.', false, 'פְּלַסְטִיק נִשְׁאָר בַּסְּבִיבָה שָׁנִים רַבּוֹת מְאוֹד.'],
    ['לְאָן זוֹרְקִים בַּקְבּוּק פְּלַסְטִיק רֵיק?', 'לְפַח הַמִּחְזוּר', ['לַנַּחַל', 'לַחֹרְשָׁה', 'לָרְחוֹב'], 'בְּמִחְזוּר מְכִינִים מֵהַפְּלַסְטִיק הַיָּשָׁן מוּצָרִים חֲדָשִׁים.'],
    ['מָה זֶה מִחְזוּר?', 'הֲכָנַת מוּצָר חָדָשׁ מֵחֹמֶר יָשָׁן', ['זְרִיקַת פְּסֹלֶת לַיָּם', 'שְׂרֵפַת פְּסֹלֶת', 'קְנִיַּת מוּצָר חָדָשׁ'], 'כָּךְ מִשְׁתַּמְּשִׁים שׁוּב בַּחֹמֶר, וְיֵשׁ פָּחוֹת פְּסֹלֶת.'],
    ['כְּדֵי לְיַצֵּר בַּקְבּוּקִים חֲדָשִׁים צָרִיךְ מַשְׁאַבֵּי טֶבַע.', true, 'פְּלַסְטִיק מְיַצְּרִים מִנֵּפְט, שֶׁהוּא מַשְׁאַב טֶבַע.'],
    ['לְמוּצָרִים טֶכְנוֹלוֹגִיִּים יֵשׁ רַק תּוֹעֶלֶת, וְאֵין לָהֶם מְחִיר סְבִיבָתִי.', false, 'הֵם מוֹעִילִים, אֲבָל הַיִּצּוּר וְהַפְּסֹלֶת שֶׁלָּהֶם פּוֹגְעִים בַּסְּבִיבָה.'],
    ['אֵיזֶה שִׁמּוּשׁ הוּא שִׁמּוּשׁ חוֹזֵר?', 'צִנְצֶנֶת רֵיקָה לְעֶפְרוֹנוֹת', ['זְרִיקַת צִנְצֶנֶת לַפַּח', 'קְנִיַּת צִנְצֶנֶת חֲדָשָׁה', 'שְׁבִירַת צִנְצֶנֶת'], 'מִשְׁתַּמְּשִׁים שׁוּב בְּאוֹתוֹ מוּצָר, לְתַפְקִיד חָדָשׁ.'],
    ['שַׂקִּית נַיְלוֹן בַּיָּם עֲלוּלָה לִפְגֹּעַ בְּבַעֲלֵי חַיִּים.', true, 'צַבֵּי יָם, לְמָשָׁל, עֲלוּלִים לִבְלֹעַ אוֹתָהּ.'],
    ['מָה עָדִיף לָקַחַת לַקְּנִיּוֹת?', 'סַל בַּד רַב־פַּעֲמִי', ['שַׂקִּית נַיְלוֹן חֲדָשָׁה', 'הַרְבֵּה שַׂקִּיּוֹת קְטַנּוֹת', 'קֻפְסַת קַרְטוֹן חֲדָשָׁה'], 'בְּסַל בַּד מִשְׁתַּמְּשִׁים שׁוּב וָשׁוּב, בְּלִי פְּסֹלֶת.'],
    ['מָה זֶה חֹמֶר מִתְכַּלֶּה?', 'מִתְפָּרֵק בַּטֶּבַע תּוֹךְ זְמַן קָצָר', ['לֹא מִתְפָּרֵק אַף פַּעַם', 'עָשׂוּי רַק מִזְּכוּכִית', 'בּוֹעֵר בְּעַצְמוֹ'], 'מְפַתְּחִים חֳמָרִים מִתְכַּלִּים כְּדֵי שֶׁתִּהְיֶה פָּחוֹת פְּסֹלֶת.'],
    ['פְּסֹלֶת פְּלַסְטִיק יְכוֹלָה לְזַהֵם קַרְקַע וּמַיִם.', true, 'הַפְּלַסְטִיק מִצְטַבֵּר בַּסְּבִיבָה וּפוֹגֵעַ בָּהּ.'],
    ['מָה עוֹשִׂים קֹדֶם: מְמַחְזְרִים אוֹ מַפְחִיתִים שִׁמּוּשׁ?', 'מַפְחִיתִים שִׁמּוּשׁ', ['מְמַחְזְרִים', 'זוֹרְקִים', 'שׂוֹרְפִים'], 'הֲכִי טוֹב לֹא לִיצֹר פְּסֹלֶת מֵהַהַתְחָלָה.'],
    ['לְפִי הַטַּבְלָה, כַּמָּה בַּקְבּוּקֵי פְּלַסְטִיק נִזְרְקוּ בְּשָׁבוּעַ?', '40', ['25', '30', '95'], 'קוֹרְאִים בַּשּׁוּרָה שֶׁל בַּקְבּוּקֵי הַפְּלַסְטִיק.', 1],
    ['לְפִי הַטַּבְלָה, מֵאֵיזֶה סוּג הָיְתָה הֲכִי מְעַט פְּסֹלֶת?', 'שַׂקִּיּוֹת', ['בַּקְבּוּקֵי פְּלַסְטִיק', 'דַּפֵּי נְיָר'], 'הַמִּסְפָּר הַקָּטָן בְּיוֹתֵר הוּא 25.', 1],
    ['לְפִי הַטַּבְלָה, כַּמָּה פְּרִיטִים בְּיַחַד: שַׂקִּיּוֹת וְדַפֵּי נְיָר?', '55', ['65', '70', '5'], 'מְחַבְּרִים: 25 וְעוֹד 30 הֵם 55.', 1],
    ['אֵיךְ הַכִּתָּה יְכוֹלָה לְהַקְטִין אֶת פְּסֹלֶת הַנְּיָר?', 'כּוֹתְבִים עַל שְׁנֵי צִדֵּי הַדַּף', ['כּוֹתְבִים רַק שׁוּרָה בְּכָל דַּף', 'זוֹרְקִים דַּפִּים רֵיקִים', 'מְקַמְּטִים דַּפִּים'], 'כָּךְ מִשְׁתַּמְּשִׁים בְּפָחוֹת דַּפִּים.'],
    ['צַעֲצוּעַ שֶׁנִּשְׁבַּר: מָה עָדִיף לַסְּבִיבָה?', 'לְתַקֵּן אוֹתוֹ', ['לִזְרֹק וְלִקְנוֹת חָדָשׁ', 'לִזְרֹק בַּחֹרְשָׁה', 'לִשְׁבֹּר אוֹתוֹ עוֹד'], 'תִּקּוּן חוֹסֵךְ פְּסֹלֶת וְחוֹסֵךְ מַשְׁאַבֵּי טֶבַע.'],
    ['בְּאֵיזֶה סֵדֶר עָדִיף לִפְעֹל?', ['מַפְחִיתִים שִׁמּוּשׁ', 'מִשְׁתַּמְּשִׁים שׁוּב', 'מְמַחְזְרִים'], 'קֹדֶם קוֹנִים פָּחוֹת, אַחַר כָּךְ מִשְׁתַּמְּשִׁים שׁוּב, וְרַק בַּסּוֹף מְמַחְזְרִים.'],
    ['כָּל אֶחָד יָכוֹל לַעֲזֹר לַסְּבִיבָה בִּפְעֻלּוֹת קְטַנּוֹת.', true, 'בַּקְבּוּק רַב־פַּעֲמִי, מִחְזוּר וְשִׁמּוּשׁ חוֹזֵר מַקְטִינִים אֶת הַפְּסֹלֶת.']
  ];
  B.plant1 = [
    ['מָה צֶמַח צָרִיךְ כְּדֵי לִגְדֹּל?', 'מַיִם, אוֹר, אֲוִיר וְקַרְקַע', ['רַק מַיִם', 'רַק אוֹר', 'מוּזִיקָה וְחֹשֶׁךְ'], 'אֵלֶּה צָרְכֵי הַקִּיּוּם שֶׁל צֶמַח, וְגַם טֶמְפֶּרָטוּרָה מַתְאִימָה.'],
    ['צֶמַח הוּא יְצוּר חַי.', true, 'צֶמַח נוֹשֵׁם, נִזּוֹן, גָּדֵל וּמִתְרַבֶּה, כְּמוֹ כָּל יְצוּר חַי.'],
    ['צְמָחִים לֹא נוֹשְׁמִים.', false, 'גַּם צְמָחִים נוֹשְׁמִים. נְשִׁימָה הִיא אֶחָד מִמְּאַפְיְנֵי הַחַיִּים.'],
    ['עָצִיץ עָמַד שָׁבוּעַ בְּאָרוֹן חָשׁוּךְ. אֵיךְ יֵרָאוּ הֶעָלִים?', 'צְהַבְהַבִּים וְחַלָּשִׁים', ['יְרֻקִּים וַחֲזָקִים', 'גְּדוֹלִים מְאוֹד', 'אֲדֻמִּים'], 'בְּלִי אוֹר הַצֶּמַח לֹא מִתְפַּתֵּחַ הֵיטֵב, וְהֶעָלִים מַצְהִיבִים.'],
    ['שָׁכְחוּ לְהַשְׁקוֹת עָצִיץ שְׁבוּעַיִם. מָה קָרָה לַצֶּמַח?', 'הוּא נָבַל', ['הוּא גָּדַל מַהֵר', 'הוּא פָּרַח', 'לֹא קָרָה כְּלוּם'], 'בְּלִי מַיִם הַצֶּמַח נוֹבֵל.'],
    ['צֶמַח יָכוֹל לִגְדֹּל בְּלִי אוֹר.', false, 'אוֹר הוּא צֹרֶךְ קִיּוּם שֶׁל צֶמַח.'],
    ['גַּם יוֹתֵר מִדַּי מַיִם יְכוֹלִים לְהַזִּיק לְצֶמַח.', true, 'כְּשֶׁהָאֲדָמָה מוּצֶפֶת כָּל הַזְּמַן, הַשָּׁרָשִׁים נִפְגָּעִים.'],
    ['אֵיזֶה מֵהֵם הוּא מְאַפְיֵן חַיִּים שֶׁל צֶמַח?', 'גְּדִילָה', ['נְסִיעָה', 'דִּבּוּר', 'כְּתִיבָה'], 'צֶמַח גָּדֵל וּמִתְפַּתֵּחַ, כְּמוֹ כָּל יְצוּר חַי.'],
    ['מֵאֵיפֹה הַצֶּמַח מְקַבֵּל מַיִם?', 'מֵהַקַּרְקַע, דֶּרֶךְ הַשָּׁרָשִׁים', ['מֵהָאֲוִיר, דֶּרֶךְ הַפְּרָחִים', 'מֵהַשֶּׁמֶשׁ', 'מֵהָעֲנָנִים, דֶּרֶךְ הַפְּרִי'], 'הַשָּׁרָשִׁים קוֹלְטִים מַיִם מֵהַקַּרְקַע.'],
    ['רוֹצִים לִבְדֹּק אִם צֶמַח צָרִיךְ אוֹר. מָה מְשַׁנִּים בֵּין שְׁנֵי הָעֲצִיצִים?', 'רַק אֶת הָאוֹר', ['אֶת הָאוֹר וְאֶת הַמַּיִם', 'אֶת הַכֹּל', 'שׁוּם דָּבָר'], 'בְּנִסּוּי הוֹגֵן מְשַׁנִּים רַק דָּבָר אֶחָד, וְכָל הַשְּׁאָר שָׁוֶה.'],
    ['בּוֹדְקִים אִם צֶמַח צָרִיךְ מַיִם. מָה צָרִיךְ לִהְיוֹת שָׁוֶה בִּשְׁנֵי הָעֲצִיצִים?', 'הָאוֹר, הַקַּרְקַע וְסוּג הַצֶּמַח', ['רַק הַצֶּבַע שֶׁל הֶעָצִיץ', 'כַּמּוּת הַמַּיִם', 'שׁוּם דָּבָר'], 'רַק כַּמּוּת הַמַּיִם שׁוֹנָה. כָּךְ יוֹדְעִים שֶׁהִיא זֹאת שֶׁהִשְׁפִּיעָה.'],
    ['לִפְנֵי הַנִּסּוּי אָמְרוּ: "נִרְאֶה לָנוּ שֶׁהַצֶּמַח בַּחֹשֶׁךְ יִגְדַּל פָּחוֹת טוֹב". מָה זֶה?', 'הַשְׁעָרָה', ['תּוֹצָאָה', 'מַסְקָנָה'], 'הַשְׁעָרָה הִיא מָה שֶׁחוֹשְׁבִים שֶׁיִּקְרֶה, לִפְנֵי שֶׁבּוֹדְקִים.'],
    ['בְּאֵיזֶה מָקוֹם בַּבַּיִת כְּדַאי לְהַעֲמִיד עָצִיץ?', 'לְיַד חַלּוֹן מוּאָר', ['בְּתוֹךְ אָרוֹן סָגוּר', 'מִתַּחַת לַמִּטָּה', 'בַּמְּקָרֵר'], 'לְיַד הַחַלּוֹן הַצֶּמַח מְקַבֵּל אוֹר.'],
    ['צֶמַח צָרִיךְ טֶמְפֶּרָטוּרָה מַתְאִימָה: לֹא קַר מִדַּי וְלֹא חַם מִדַּי.', true, 'בְּקֹר חָזָק אוֹ בְּחֹם חָזָק הַצֶּמַח נִפְגָּע.'],
    ['לְפִי הַטַּבְלָה, אֵיזֶה עָצִיץ קִבֵּל גַּם אוֹר וְגַם מַיִם?', 'א', ['ב', 'ג'], 'רַק בְּשׁוּרָה א כָּתוּב "כֵּן" פַּעֲמַיִם.', 1],
    ['לְפִי הַטַּבְלָה, מָה הָיָה חָסֵר לַצֶּמַח בְּעָצִיץ ב?', 'אוֹר', ['מַיִם', 'קַרְקַע'], 'בְּשׁוּרָה ב כָּתוּב "לֹא" בְּעַמּוּדַת הָאוֹר.', 1],
    ['לְפִי הַטַּבְלָה, מָה קָרָה לַצֶּמַח שֶׁלֹּא קִבֵּל מַיִם?', 'הוּא נָבַל', ['הוּא יָרֹק וְחָזָק', 'הוּא צְהַבְהַב וְחַלָּשׁ'], 'עָצִיץ ג לֹא קִבֵּל מַיִם, וְהַצֶּמַח נָבַל.', 1],
    ['לְפִי הַטַּבְלָה, מָה הַמַּסְקָנָה?', 'צֶמַח צָרִיךְ גַּם אוֹר וְגַם מַיִם', ['צֶמַח צָרִיךְ רַק אוֹר', 'צֶמַח צָרִיךְ רַק מַיִם'], 'רַק הַצֶּמַח שֶׁקִּבֵּל אֶת שְׁנֵיהֶם גָּדַל יָרֹק וְחָזָק.', 1],
    ['בַּנִּסּוּי כְּדַאי לְגַדֵּל כַּמָּה צְמָחִים בְּכָל קְבוּצָה, וְלֹא רַק אֶחָד.', true, 'כָּךְ הַתּוֹצָאוֹת אֲמִינוֹת יוֹתֵר: צֶמַח אֶחָד יָכוֹל לִנְבֹּל בְּמִקְרֶה.'],
    ['בַּנִּסּוּי רוֹשְׁמִים אֶת הַתּוֹצָאוֹת בְּטַבְלָה גַּם כְּשֶׁהֵן לֹא מָה שֶׁצִּפִּינוּ.', true, 'מְדַוְּחִים בְּיֹשֶׁר עַל מָה שֶׁרָאִינוּ וּמָדַדְנוּ.'],
    ['מָה הֲכִי דּוֹמֶה בֵּין צֶמַח לְבֵין חָתוּל?', 'שְׁנֵיהֶם גְּדֵלִים וּמִתְרַבִּים', ['שְׁנֵיהֶם הוֹלְכִים', 'שְׁנֵיהֶם מְיַלְּלִים', 'לִשְׁנֵיהֶם יֵשׁ פַּרְוָה'], 'לְכָל הַיְּצוּרִים הַחַיִּים מְאַפְיְנֵי חַיִּים מְשֻׁתָּפִים.']
  ];
  B.plant2 = [
    ['אֵיזֶה אֵיבָר שֶׁל הַצֶּמַח נִמְצָא בְּדֶרֶךְ כְּלָל בְּתוֹךְ הָאֲדָמָה?', 'שֹׁרֶשׁ', ['פֶּרַח', 'עָלֶה', 'פְּרִי'], 'הַשֹּׁרֶשׁ גָּדֵל בַּקַּרְקַע, קוֹלֵט מַיִם וְאוֹחֵז אֶת הַצֶּמַח.'],
    ['מָה שְׁנֵי הַתַּפְקִידִים שֶׁל הַשֹּׁרֶשׁ?', 'קְלִיטַת מַיִם וַאֲחִיזָה בַּקַּרְקַע', ['קְלִיטַת אוֹר וּפְרִיחָה', 'הֲפָצַת זְרָעִים', 'מְשִׁיכַת דְּבוֹרִים'], 'הַשֹּׁרֶשׁ קוֹלֵט מַיִם וּמַחֲזִיק אֶת הַצֶּמַח בִּמְקוֹמוֹ.'],
    ['מָה הַתַּפְקִיד שֶׁל הַגִּבְעוֹל?', 'לְהוֹבִיל מַיִם וְלָשֵׂאת עָלִים', ['לִקְלֹט מַיִם מֵהָאֲדָמָה', 'לִיצֹר זְרָעִים', 'לִמְשֹׁךְ חֲרָקִים'], 'הַגִּבְעוֹל מוֹבִיל, נוֹתֵן יַצִּיבוּת, וְנוֹשֵׂא עָלִים, פְּרָחִים וּפֵרוֹת.'],
    ['מָה הַתַּפְקִיד שֶׁל הֶעָלֶה?', 'לִקְלֹט אוֹר', ['לֶאֱחֹז בַּקַּרְקַע', 'לְהָפִיץ זְרָעִים', 'לִקְלֹט מַיִם מֵהָאֲדָמָה'], 'הֶעָלִים פְּרוּשִׂים אֶל הָאוֹר וְקוֹלְטִים אוֹתוֹ.'],
    ['מָה הַתַּפְקִיד שֶׁל הַפֶּרַח?', 'רְבִיָּה', ['אֲחִיזָה בַּקַּרְקַע', 'קְלִיטַת מַיִם', 'הוֹבָלַת מַיִם'], 'מֵהַפֶּרַח מִתְפַּתֵּחַ פְּרִי, וּבוֹ זְרָעִים.'],
    ['מָה יֵשׁ בְּתוֹךְ פְּרִי?', 'זְרָעִים', ['שָׁרָשִׁים', 'עָלִים', 'גִּבְעוֹלִים'], 'הַפְּרִי שׁוֹמֵר עַל הַזְּרָעִים וְעוֹזֵר לְהָפִיץ אוֹתָם.'],
    ['פֶּרַח וְצֶמַח הֵם אוֹתוֹ דָּבָר.', false, 'הַפֶּרַח הוּא רַק אֵיבָר אֶחָד שֶׁל הַצֶּמַח. לַצֶּמַח יֵשׁ גַּם שֹׁרֶשׁ, גִּבְעוֹל וְעָלִים.'],
    ['הַחֲלָקִים הַצִּבְעוֹנִיִּים שֶׁל הַפֶּרַח נִקְרָאִים:', 'עֲלֵי כּוֹתֶרֶת', ['עֲלֵי גָּבִיעַ', 'שָׁרָשִׁים', 'זְרָעִים'], 'עֲלֵי הַכּוֹתֶרֶת הַצִּבְעוֹנִיִּים מוֹשְׁכִים חֲרָקִים.'],
    ['הֶעָלִים הַיְּרֻקִּים הַקְּטַנִּים שֶׁעוֹטְפִים אֶת הַפֶּרַח מִלְּמַטָּה נִקְרָאִים:', 'עֲלֵי גָּבִיעַ', ['עֲלֵי כּוֹתֶרֶת', 'אַבְקָנִים', 'שָׁרָשִׁים'], 'עֲלֵי הַגָּבִיעַ מְגִנִּים עַל הַפֶּרַח לִפְנֵי שֶׁהוּא נִפְתָּח.'],
    ['אֵיזֶה חֵלֶק שֶׁל הַפֶּרַח נוֹשֵׂא אֶת הָאַבְקָה?', 'הָאַבְקָנִים', ['עֲלֵי הַגָּבִיעַ', 'הַשֹּׁרֶשׁ', 'הַגִּבְעוֹל'], 'בְּרָאשֵׁי הָאַבְקָנִים יֵשׁ אַבְקָה צְהֻבָּה.'],
    ['לְצֶמַח יֵשׁ שָׁרָשִׁים מְסֹעָפִים מְאוֹד. בְּמָה זֶה עוֹזֵר לוֹ?', 'לִקְלֹט יוֹתֵר מַיִם', ['לִקְלֹט יוֹתֵר אוֹר', 'לִפְרֹחַ בַּלַּיְלָה', 'לְהָפִיץ זְרָעִים'], 'שָׁרָשִׁים מְסֹעָפִים מַגִּיעִים לְיוֹתֵר קַרְקַע, וְקוֹלְטִים יוֹתֵר מַיִם.'],
    ['עָלִים רְחָבִים וּשְׁטוּחִים עוֹזְרִים לַצֶּמַח:', 'לִקְלֹט הַרְבֵּה אוֹר', ['לְהַעֲמִיק בָּאֲדָמָה', 'לָעוּף בָּרוּחַ', 'לִשְׁתּוֹת מַיִם מֵהָאֲדָמָה'], 'עָלֶה רָחָב פּוֹנֶה אֶל הָאוֹר בְּשֶׁטַח גָּדוֹל.'],
    ['הַמִּבְנֶה שֶׁל כָּל אֵיבָר בַּצֶּמַח מַתְאִים לַתַּפְקִיד שֶׁלּוֹ.', true, 'לְמָשָׁל: גִּבְעוֹל חָזָק נוֹשֵׂא אֶת הֶעָלִים אֶל הָאוֹר.'],
    ['הַצֶּמַח הוּא מַעֲרֶכֶת: כָּל הָאֵיבָרִים פּוֹעֲלִים יַחַד.', true, 'הַשֹּׁרֶשׁ קוֹלֵט מַיִם, הַגִּבְעוֹל מוֹבִיל אוֹתָם, וְהֶעָלִים קוֹלְטִים אוֹר.'],
    ['בְּאֵיזֶה סֵדֶר עוֹבְרִים הַמַּיִם בַּצֶּמַח?', ['קַרְקַע', 'שֹׁרֶשׁ', 'גִּבְעוֹל', 'עָלִים'], 'הַשֹּׁרֶשׁ קוֹלֵט מַיִם מֵהַקַּרְקַע, וְהַגִּבְעוֹל מוֹבִיל אוֹתָם אֶל הֶעָלִים.'],
    ['לְפִי הַטַּבְלָה, אֵיזֶה אֵיבָר קוֹלֵט אוֹר?', 'עָלֶה', ['שֹׁרֶשׁ', 'גִּבְעוֹל', 'פֶּרַח'], 'בַּשּׁוּרָה שֶׁל הֶעָלֶה כָּתוּב: קוֹלֵט אוֹר.', 1],
    ['לְפִי הַטַּבְלָה, מָה הַתַּפְקִיד שֶׁל הַפֶּרַח?', 'רְבִיָּה', ['קוֹלֵט אוֹר', 'מוֹבִיל מַיִם'], 'קוֹרְאִים בַּשּׁוּרָה שֶׁל הַפֶּרַח.', 1],
    ['לְפִי הַטַּבְלָה, אֵיזֶה אֵיבָר אוֹחֵז אֶת הַצֶּמַח בַּקַּרְקַע?', 'שֹׁרֶשׁ', ['גִּבְעוֹל', 'עָלֶה', 'פֶּרַח'], 'בַּשּׁוּרָה שֶׁל הַשֹּׁרֶשׁ כָּתוּב: אוֹחֵז בַּקַּרְקַע.', 1],
    ['לֹא עוֹקְרִים צְמָחִים מוּגָנִים כְּדֵי לִרְאוֹת אֶת הַשָּׁרָשִׁים שֶׁלָּהֶם.', true, 'בּוֹדְקִים שָׁרָשִׁים רַק בְּצֶמַח שֶׁמֻּתָּר לַעֲקֹר, כְּמוֹ עֵשֶׂב בַּר נָפוֹץ.'],
    ['גֶּזַע שֶׁל עֵץ הוּא גִּבְעוֹל עָבֶה וְחָזָק.', true, 'הַגֶּזַע נוֹשֵׂא אֶת הָעֲנָפִים וְהֶעָלִים, וּמוֹבִיל מַיִם.'],
    ['מָה מוֹשֵׁךְ דְּבוֹרִים אֶל הַפֶּרַח?', 'הַצֶּבַע וְהָרֵיחַ', ['הַשָּׁרָשִׁים', 'הַגִּבְעוֹל הַיָּרֹק', 'הָאֲדָמָה'], 'עֲלֵי הַכּוֹתֶרֶת הַצִּבְעוֹנִיִּים וְהָרֵיחַ מוֹשְׁכִים חֲרָקִים.']
  ];
  B.plant3 = [
    ['מָה קוֹרֶה בַּנְּבִיטָה?', 'מֵהַזֶּרַע יוֹצְאִים שֹׁרֶשׁ וְנֶבֶט', ['הַפֶּרַח נִפְתָּח', 'הַפְּרִי מַבְשִׁיל', 'הֶעָלִים נוֹשְׁרִים'], 'בַּנְּבִיטָה הַזֶּרַע מַתְחִיל לְהִתְפַּתֵּחַ לְצֶמַח חָדָשׁ.'],
    ['מָה צָרִיךְ זֶרַע כְּדֵי לִנְבֹּט?', 'מַיִם, אֲוִיר וְחֹם מַתְאִים', ['רַק חֹשֶׁךְ', 'רַק רוּחַ', 'דְּבוֹרִים'], 'בְּלִי מַיִם אוֹ בְּקֹר חָזָק הַזֶּרַע לֹא נוֹבֵט.'],
    ['זֶרַע יָבֵשׁ בְּשַׂקִּית נוֹבֵט בְּעַצְמוֹ.', false, 'בְּלִי מַיִם הַזֶּרַע לֹא נוֹבֵט.'],
    ['מֵאֵיזֶה אֵיבָר מִתְפַּתֵּחַ הַפְּרִי?', 'מֵהַפֶּרַח', ['מֵהַשֹּׁרֶשׁ', 'מֵהֶעָלֶה', 'מֵהַגִּבְעוֹל'], 'אַחֲרֵי הַפְּרִיחָה מִתְפַּתֵּחַ מֵהַפֶּרַח פְּרִי.'],
    ['לָמָּה חָשׁוּב שֶׁזְּרָעִים יוּפְצוּ רָחוֹק מֵצֶמַח הָאֵם?', 'כְּדֵי שֶׁיִּהְיוּ לָהֶם מָקוֹם, אוֹר וּמַיִם', ['כְּדֵי שֶׁיֵּלְכוּ לְאִבּוּד', 'כְּדֵי שֶׁלֹּא יִנְבְּטוּ', 'כִּי הֵם כְּבֵדִים'], 'צְמָחִים צְפוּפִים מִתְחָרִים עַל אוֹר, מַיִם וּמָקוֹם.'],
    ['לְזֶרַע שֶׁל סַבְיוֹן יֵשׁ צִיצִית שְׂעָרוֹת. אֵיךְ הוּא מוּפָץ?', 'בָּרוּחַ', ['בַּמַּיִם', 'בְּתוֹךְ הָאֲדָמָה', 'הוּא לֹא מוּפָץ'], 'הַצִּיצִית הַקַּלָּה נִשֵּׂאת בָּרוּחַ כְּמוֹ מַצְנֵחַ.'],
    ['פְּרִי קוֹצָנִי נִדְבַּק לְפַרְוָה שֶׁל כֶּלֶב. מָה קוֹרֶה לַזְּרָעִים?', 'הֵם מַגִּיעִים לְמָקוֹם חָדָשׁ', ['הֵם נִשְׂרָפִים', 'הֵם נֶעֱלָמִים', 'הֵם הוֹפְכִים לְעָלִים'], 'הַכֶּלֶב נוֹשֵׂא אֶת הַפְּרִי, וְהַזְּרָעִים נוֹפְלִים בְּמָקוֹם אַחֵר.'],
    ['צִפּוֹר אָכְלָה פְּרִי מָתוֹק. אֵיךְ זֶה עוֹזֵר לַצֶּמַח?', 'הַזְּרָעִים יוֹצְאִים בְּמָקוֹם אַחֵר', ['הַצֶּמַח נִהְיֶה גָּבוֹהַּ', 'הַפְּרִי חוֹזֵר לָעֵץ', 'זֶה לֹא עוֹזֵר'], 'הַזְּרָעִים עוֹבְרִים בְּגוּף הַצִּפּוֹר וְיוֹצְאִים בַּלִּשְׁלֶשֶׁת, רָחוֹק מֵהַצֶּמַח.'],
    ['מַחֲזוֹר הַחַיִּים שֶׁל צֶמַח מַתְחִיל בְּזֶרַע וּמַגִּיעַ שׁוּב לִזְרָעִים.', true, 'מֵהַזֶּרַע גָּדֵל צֶמַח שֶׁיּוֹצֵר זְרָעִים חֲדָשִׁים.'],
    ['מָה סֵדֶר הַשְּׁלַבִּים בְּחַיֵּי צֶמַח?', ['נְבִיטָה', 'צְמִיחָה', 'פְּרִיחָה', 'פֵּרוֹת'], 'קֹדֶם הַזֶּרַע נוֹבֵט, הַצֶּמַח צוֹמֵחַ, פּוֹרֵחַ, וְאַחַר כָּךְ מִתְפַּתְּחִים פֵּרוֹת.'],
    ['מָה בָּא קֹדֶם: פְּרִיחָה אוֹ פְּרִי?', 'פְּרִיחָה', ['פְּרִי', 'שְׁנֵיהֶם יַחַד'], 'הַפְּרִי מִתְפַּתֵּחַ מֵהַפֶּרַח, לָכֵן הַפְּרִיחָה בָּאָה קֹדֶם.'],
    ['אַחֲרֵי הַגְּשָׁמִים הָרִאשׁוֹנִים רוֹאִים בַּשָּׂדֶה הַרְבֵּה נְבָטִים. לָמָּה?', 'הַזְּרָעִים קִבְּלוּ מַיִם', ['הַזְּרָעִים קִבְּלוּ רוּחַ', 'נִהְיָה חֹשֶׁךְ', 'הַצִּפּוֹרִים חָזְרוּ'], 'הַגֶּשֶׁם מַרְטִיב אֶת הַזְּרָעִים שֶׁבָּאֲדָמָה, וְהֵם נוֹבְטִים.'],
    ['מָה יוֹצֵא רִאשׁוֹן מֵהַזֶּרַע בַּנְּבִיטָה?', 'שֹׁרֶשׁ קָטָן', ['פֶּרַח', 'פְּרִי', 'עֲנָפִים'], 'קֹדֶם יוֹצֵא שֹׁרֶשׁ שֶׁקּוֹלֵט מַיִם, וְאַחֲרָיו הַנֶּבֶט הַיָּרֹק.'],
    ['כָּל הַצְּמָחִים מְפִיצִים זְרָעִים בְּאוֹתָהּ דֶּרֶךְ.', false, 'יֵשׁ הֲפָצָה בָּרוּחַ, בַּמַּיִם וּבְעֶזְרַת בַּעֲלֵי חַיִּים.'],
    ['לְפִי הַצִּיּוּר, מָה בָּא אַחֲרֵי הַצְּמִיחָה?', 'פְּרִיחָה', ['נְבִיטָה', 'הֲפָצָה', 'פֵּרוֹת'], 'הוֹלְכִים לְפִי הַחִצִּים מִיָּמִין לִשְׂמֹאל: צְמִיחָה, וְאַחֲרֶיהָ פְּרִיחָה.', 1],
    ['לְפִי הַצִּיּוּר, מָה הַשָּׁלָב הָאַחֲרוֹן לִפְנֵי שֶׁהַכֹּל מַתְחִיל שׁוּב?', 'הֲפָצָה', ['פְּרִיחָה', 'צְמִיחָה', 'פֵּרוֹת'], 'אַחֲרֵי הֲפָצַת הַזְּרָעִים, זֶרַע נוֹבֵט וְהַמַּחֲזוֹר מַתְחִיל שׁוּב.', 1],
    ['לְפִי הַצִּיּוּר, כַּמָּה שְׁלַבִּים יֵשׁ בְּמַחֲזוֹר הַחַיִּים?', '5', ['3', '4', '6'], 'נְבִיטָה, צְמִיחָה, פְּרִיחָה, פֵּרוֹת וַהֲפָצָה.', 1],
    ['פְּרִי שֶׁל עֵץ הָאֶדֶר מִסְתּוֹבֵב בָּאֲוִיר כְּמוֹ מַסּוֹק קָטָן. מָה עוֹזֵר לוֹ?', 'כָּנָף דַּקָּה', ['קוֹצִים', 'צֶבַע אָדֹם', 'טַעַם מָתוֹק'], 'הַכָּנָף מְאִטָּה אֶת הַנְּפִילָה, וְהָרוּחַ נוֹשֵׂאת אֶת הַפְּרִי.'],
    ['שָׁתְלוּ זֶרַע עָמֹק מְאוֹד בְּאֲדָמָה יְבֵשָׁה, וְלֹא הִשְׁקוּ. הַאִם הוּא יִנְבֹּט?', 'לֹא', ['כֵּן'], 'זֶרַע צָרִיךְ מַיִם כְּדֵי לִנְבֹּט.'],
    ['מֵהַזֶּרַע שֶׁל עַגְבָנִיָּה יִגְדַּל צֶמַח שֶׁל עַגְבָנִיָּה.', true, 'מִכָּל זֶרַע גָּדֵל צֶמַח מֵאוֹתוֹ סוּג שֶׁל צֶמַח הָאֵם.'],
    ['מָה תַּפְקִיד הַזְּרָעִים?', 'רְבִיָּה וַהֲפָצָה שֶׁל הַצֶּמַח', ['קְלִיטַת אוֹר', 'הוֹבָלַת מַיִם', 'אֲחִיזָה בַּקַּרְקַע'], 'מֵהַזְּרָעִים גְּדֵלִים צְמָחִים חֲדָשִׁים, גַּם בִּמְקוֹמוֹת חֲדָשִׁים.']
  ];
  B.nature1 = [
    ['כַּמָּה עֲלֵי כּוֹתֶרֶת יֵשׁ לְפֶרַח מִמִּשְׁפַּחַת הַמַּצְלִיבִים?', '4', ['3', '5', '6'], 'אַרְבָּעָה עֲלֵי כּוֹתֶרֶת שֶׁמְּסֻדָּרִים כְּמוֹ צְלָב.'],
    ['לְמָה דּוֹמֶה פֶּרַח מִמִּשְׁפַּחַת הַפַּרְפַּרְנִיִּים?', 'לְפַרְפַּר', ['לִצְלָב', 'לְכוֹכָב', 'לְפַעֲמוֹן'], 'מִכָּאן הַשֵּׁם שֶׁל הַמִּשְׁפָּחָה.'],
    ['מָה הַפְּרִי שֶׁל צִמְחֵי מִשְׁפַּחַת הַפַּרְפַּרְנִיִּים, כְּמוֹ אֲפוּנָה וּשְׁעוּעִית?', 'תַּרְמִיל', ['תַּפּוּחַ', 'אֶשְׁכּוֹל', 'בַּלּוּט'], 'בְּתוֹךְ הַתַּרְמִיל מְסֻדָּרִים הַזְּרָעִים.'],
    ['לְפִי מָה מְמַיְּנִים צְמָחִים לְמִשְׁפָּחוֹת?', 'לְפִי מִבְנֵה הַפֶּרַח', ['לְפִי גֹּבַהּ הַצֶּמַח', 'לְפִי הַמָּקוֹם בַּגִּנָּה', 'לְפִי הַמְּחִיר'], 'לִצְמָחִים מֵאוֹתָהּ מִשְׁפָּחָה יֵשׁ פְּרָחִים בְּמִבְנֶה דּוֹמֶה.'],
    ['כָּל הַצְּמָחִים נִרְאִים אוֹתוֹ דָּבָר.', false, 'צְמָחִים שׁוֹנִים זֶה מִזֶּה בַּגֹּדֶל, בַּצּוּרָה, בֶּעָלִים וּבַפְּרָחִים.'],
    ['לְפֶרַח יֵשׁ 4 עֲלֵי כּוֹתֶרֶת כְּמוֹ צְלָב. לְאֵיזוֹ מִשְׁפָּחָה הוּא מַתְאִים?', 'מַצְלִיבִים', ['פַּרְפַּרְנִיִּים', 'לְאַף מִשְׁפָּחָה'], 'זֶה הַסִּימָן שֶׁל מִשְׁפַּחַת הַמַּצְלִיבִים.'],
    ['הַחַרְדָּל שַׁיָּךְ לְמִשְׁפַּחַת הַמַּצְלִיבִים. מָה נִרְאֶה בַּפֶּרַח שֶׁלּוֹ?', '4 עֲלֵי כּוֹתֶרֶת כְּמוֹ צְלָב', ['פֶּרַח דְּמוּי פַּרְפַּר', '6 עֲלֵי כּוֹתֶרֶת', 'פֶּרַח בְּלִי עֲלֵי כּוֹתֶרֶת'], 'לְכָל הַמַּצְלִיבִים 4 עֲלֵי כּוֹתֶרֶת כְּמוֹ צְלָב.'],
    ['אֲפוּנָה וּשְׁעוּעִית שַׁיָּכוֹת לְאוֹתָהּ מִשְׁפָּחָה.', true, 'שְׁתֵּיהֶן פַּרְפַּרְנִיּוֹת: פֶּרַח דְּמוּי פַּרְפַּר וּפְרִי שֶׁהוּא תַּרְמִיל.'],
    ['מָה הַהֶבְדֵּל בֵּין צֶמַח בָּר לְצֶמַח תַּרְבּוּת?', 'צֶמַח תַּרְבּוּת הָאָדָם מְגַדֵּל', ['צֶמַח בָּר גָּדֵל רַק בְּעָצִיץ', 'צֶמַח בָּר אֵינוֹ חַי', 'אֵין שׁוּם הֶבְדֵּל'], 'צֶמַח בָּר גָּדֵל בַּטֶּבַע בְּעַצְמוֹ.'],
    ['אֵיזֶה מֵהֵם הוּא צֶמַח תַּרְבּוּת?', 'חִטָּה', ['כַּלָּנִית בַּשָּׂדֶה', 'חָצָב', 'רַקֶּפֶת בַּסְּלָעִים'], 'אֶת הַחִטָּה זוֹרְעִים וּמְגַדְּלִים חַקְלָאִים.'],
    ['אֵיזֶה מֵהֵם הוּא צֶמַח בָּר?', 'חַרְצִית בְּצַד הַדֶּרֶךְ', ['מְלָפְפוֹן', 'תִּירָס', 'עַגְבָנִיָּה'], 'הַחַרְצִית גְּדֵלָה בְּעַצְמָהּ, בְּלִי שֶׁזָּרְעוּ אוֹתָהּ.'],
    ['גַּם לְצִמְחֵי בָּר וְגַם לְצִמְחֵי תַּרְבּוּת יֵשׁ שֹׁרֶשׁ, גִּבְעוֹל וְעָלִים.', true, 'זֶה הַדּוֹמֶה בֵּינֵיהֶם. הַשּׁוֹנֶה: מִי מְגַדֵּל אוֹתָם.'],
    ['צֶמַח תַּרְבּוּת מְקַבֵּל מֵהָאָדָם:', 'הַשְׁקָיָה וְטִפּוּל', ['שׁוּם דָּבָר', 'רַק שֵׁם', 'רַק צֵל'], 'הָאָדָם זוֹרֵעַ, מַשְׁקֶה, מְדַשֵּׁן וְקוֹטֵף.'],
    ['עֵץ, שִׂיחַ וְעֵשֶׂב שׁוֹנִים זֶה מִזֶּה:', 'בַּגֹּדֶל וּבַגִּבְעוֹל', ['בְּכָךְ שֶׁרַק עֵץ חַי', 'בְּכָךְ שֶׁרַק לְעֵשֶׂב יֵשׁ שֹׁרֶשׁ', 'הֵם לֹא שׁוֹנִים'], 'לְעֵץ יֵשׁ גֶּזַע עָבֶה אֶחָד, לְשִׂיחַ כַּמָּה גִּבְעוֹלִים מְעֻצִּים, וּלְעֵשֶׂב גִּבְעוֹל רַךְ.'],
    ['לְפִי הַטַּבְלָה, כַּמָּה עֲלֵי כּוֹתֶרֶת יֵשׁ לְפֶרַח שֶׁל פַּרְפַּרְנִיִּים?', '5', ['4', '6', '9'], 'קוֹרְאִים בַּשּׁוּרָה שֶׁל הַפַּרְפַּרְנִיִּים.', 1],
    ['לְפִי הַטַּבְלָה, לְאֵיזוֹ מִשְׁפָּחָה יֵשׁ פֶּרַח כְּמוֹ צְלָב?', 'מַצְלִיבִים', ['פַּרְפַּרְנִיִּים'], 'בַּשּׁוּרָה שֶׁל הַמַּצְלִיבִים כָּתוּב: כְּמוֹ צְלָב.', 1],
    ['לְפִי הַטַּבְלָה, בְּכַמָּה עֲלֵי כּוֹתֶרֶת יֵשׁ יוֹתֵר לַפַּרְפַּרְנִיִּים?', '1', ['4', '5', '9'], '5 פָּחוֹת 4 הֵם 1.', 1],
    ['מָצְאוּ פֶּרַח לֹא מֻכָּר. מָה בּוֹדְקִים כְּדֵי לָדַעַת לְאֵיזוֹ מִשְׁפָּחָה הוּא שַׁיָּךְ?', 'אֶת מִבְנֵה הַפֶּרַח', ['אֶת הַמְּחִיר שֶׁלּוֹ', 'אֶת הַשָּׁעָה', 'אֶת מֶזֶג הָאֲוִיר'], 'סוֹפְרִים עֲלֵי כּוֹתֶרֶת וּבוֹדְקִים אֵיךְ הֵם מְסֻדָּרִים.'],
    ['כְּרוּב וּכְרוּבִית שַׁיָּכִים לְמִשְׁפַּחַת הַמַּצְלִיבִים.', true, 'כְּשֶׁהֵם פּוֹרְחִים, לַפְּרָחִים 4 עֲלֵי כּוֹתֶרֶת כְּמוֹ צְלָב.'],
    ['מַגְדִּיר צְמָחִים עוֹזֵר לָנוּ:', 'לְזַהוֹת צֶמַח לְפִי סִימָנִים', ['לְהַשְׁקוֹת צְמָחִים', 'לִקְטֹף פְּרָחִים', 'לִצְבֹּעַ עָלִים'], 'בְּמַגְדִּיר בּוֹדְקִים סִימָן אַחֲרֵי סִימָן, עַד שֶׁמַּגִּיעִים לְשֵׁם הַצֶּמַח.']
  ];
  B.nature2 = [
    ['מָה צְמָחִים נוֹתְנִים לְבַעֲלֵי חַיִּים?', 'מָזוֹן וּמִסְתּוֹר', ['נַעֲלַיִם', 'חַשְׁמַל', 'סְפָרִים'], 'בַּעֲלֵי חַיִּים אוֹכְלִים צְמָחִים וּמִסְתַּתְּרִים בֵּינֵיהֶם.'],
    ['מֵאֵיזֶה צֶמַח מְפִיקִים שֶׁמֶן זַיִת?', 'מֵעֵץ הַזַּיִת', ['מֵהַגֶּפֶן', 'מֵהַחִטָּה', 'מֵהַכֻּתְנָה'], 'סוֹחֲטִים אֶת הַזֵּיתִים וּמְקַבְּלִים שֶׁמֶן.'],
    ['מֵאֵיזֶה צֶמַח מְכִינִים קֶמַח לְלֶחֶם?', 'חִטָּה', ['כֻּתְנָה', 'גֶּפֶן', 'זַיִת'], 'טוֹחֲנִים אֶת גַּרְגִּירֵי הַחִטָּה לְקֶמַח.'],
    ['מֵאֵיזֶה צֶמַח מְכִינִים בַּד לַחֻלְצוֹת?', 'כֻּתְנָה', ['חִטָּה', 'זַיִת', 'תַּפּוּחַ'], 'מֵהַסִּיבִים הַלְּבָנִים שֶׁל הַכֻּתְנָה טוֹוִים חוּטִים וְאוֹרְגִים בַּד.'],
    ['נְיָר מְכִינִים מֵעֵץ שֶׁל עֵצִים.', true, 'לָכֵן חִסָּכוֹן בִּנְיָר שׁוֹמֵר עַל עֵצִים.'],
    ['מְכִינִים שֶׁמֶן זַיִת. מָה סֵדֶר הַשְּׁלַבִּים?', ['מוֹסְקִים זֵיתִים', 'כּוֹתְשִׁים אוֹתָם', 'סוֹחֲטִים', 'אוֹסְפִים שֶׁמֶן'], 'קֹדֶם מוֹסְקִים, כּוֹתְשִׁים אֶת הַזֵּיתִים, סוֹחֲטִים, וְאוֹסְפִים אֶת הַשֶּׁמֶן.'],
    ['מְכִינִים לֶחֶם. מָה סֵדֶר הַשְּׁלַבִּים?', ['קוֹצְרִים חִטָּה', 'טוֹחֲנִים לְקֶמַח', 'לָשִׁים בָּצֵק', 'אוֹפִים'], 'מֵהַחִטָּה מְכִינִים קֶמַח, מֵהַקֶּמַח בָּצֵק, וְאֶת הַבָּצֵק אוֹפִים.'],
    ['מֵאֵיזֶה פְּרִי מְכִינִים יַיִן?', 'עֲנָבִים', ['זֵיתִים', 'תְּמָרִים', 'לִימוֹנִים'], 'סוֹחֲטִים אֶת הָעֲנָבִים, וּמֵהַמִּיץ מְכִינִים יַיִן.'],
    ['אֵיזֶה מֵהֵם לֹא מְכִינִים מִצֶּמַח?', 'מַסְמֵר בַּרְזֶל', ['נְיָר', 'חֻלְצַת כֻּתְנָה', 'שֶׁמֶן זַיִת'], 'בַּרְזֶל מְפִיקִים מִסְּלָעִים, לֹא מִצְּמָחִים.'],
    ['לָמָּה חָשׁוּב שֶׁיִּהְיוּ הַרְבֵּה סוּגִים שֶׁל צְמָחִים?', 'כָּל סוּג נוֹתֵן דְּבָרִים אֲחֵרִים', ['כְּדֵי שֶׁיִּהְיֶה צָפוּף', 'זֶה לֹא חָשׁוּב', 'כְּדֵי שֶׁיִּהְיוּ יוֹתֵר קוֹצִים'], 'צְמָחִים שׁוֹנִים נוֹתְנִים מָזוֹן, לְבוּשׁ, תְּרוּפוֹת, עֵץ וּמִסְתּוֹר.'],
    ['אִם הָיָה בָּעוֹלָם רַק סוּג אֶחָד שֶׁל צֶמַח, לְכָל בַּעֲלֵי הַחַיִּים הָיָה מָזוֹן.', false, 'בַּעֲלֵי חַיִּים שׁוֹנִים אוֹכְלִים צְמָחִים שׁוֹנִים.'],
    ['מָה הָאָדָם מְקַבֵּל מֵעֵצִים?', 'עֵץ לְרָהִיטִים, פֵּרוֹת וְצֵל', ['בַּרְזֶל וּזְכוּכִית', 'חַשְׁמַל וּמֶלַח', 'פְּלַסְטִיק'], 'עֵצִים נוֹתְנִים עֵץ, פֵּרוֹת, צֵל וְגַם נְיָר.'],
    ['חֲמָמָה עוֹזֶרֶת לַחַקְלַאי:', 'לִשְׁלֹט בַּחֹם, בַּמַּיִם וּבָאוֹר', ['לְהַרְחִיק אֶת הַשֶּׁמֶשׁ', 'לְגַדֵּל בְּלִי מַיִם', 'לְגַדֵּל בְּלִי קַרְקַע וְאוֹר'], 'בַּחֲמָמָה הַתְּנָאִים מְבֻקָּרִים, וְהַצְּמָחִים גְּדֵלִים הֵיטֵב.'],
    ['צְמָחִים חֲשׁוּבִים גַּם לְנוֹי: הֵם מְיַפִּים גִּנּוֹת וּבָתִּים.', true, 'זֶה אֶחָד הַשִּׁמּוּשִׁים שֶׁל הָאָדָם בִּצְמָחִים.'],
    ['מָה עוֹשֶׂה חַקְלַאי כְּדֵי לְהַגְדִּיל אֶת הַיְּבוּל?', 'מַשְׁקֶה, מְדַשֵּׁן וּמְטַפֵּל', ['מַפְסִיק לְהַשְׁקוֹת', 'מְכַסֶּה אֶת הַשָּׂדֶה בְּחֹשֶׁךְ', 'עוֹקֵר אֶת הַצְּמָחִים'], 'כְּשֶׁלַּצֶּמַח יֵשׁ כָּל צָרְכֵי הַקִּיּוּם, הוּא נוֹתֵן יוֹתֵר יְבוּל.'],
    ['לְפִי הַטַּבְלָה, מָה מְכִינִים מֵעֲנָבִים?', 'יַיִן', ['שֶׁמֶן', 'קֶמַח', 'בַּד'], 'קוֹרְאִים בַּשּׁוּרָה שֶׁל הָעֲנָבִים.', 1],
    ['לְפִי הַטַּבְלָה, מֵאֵיזֶה צֶמַח מְכִינִים בַּד?', 'כֻּתְנָה', ['זֵיתִים', 'עֲנָבִים', 'חִטָּה'], 'בַּשּׁוּרָה שֶׁל הַכֻּתְנָה כָּתוּב: בַּד.', 1],
    ['לְפִי הַטַּבְלָה, כַּמָּה מֵהַמּוּצָרִים הֵם מָזוֹן?', '3', ['1', '2', '4'], 'שֶׁמֶן, יַיִן וְקֶמַח. בַּד אֵינוֹ מָזוֹן.', 1],
    ['דְּבוֹרִים אוֹסְפוֹת מִפְּרָחִים:', 'צוּף וְאַבְקָה', ['עָלִים', 'שָׁרָשִׁים', 'אֲדָמָה'], 'הַפְּרָחִים הֵם מְקוֹר מָזוֹן לַדְּבוֹרִים.'],
    ['מֵחֵלֶק מֵהַצְּמָחִים מְפִיקִים תְּרוּפוֹת.', true, 'זֶה אֶחָד הַשִּׁמּוּשִׁים הַחֲשׁוּבִים שֶׁל הָאָדָם בִּצְמָחִים.'],
    ['אֵיזֶה בַּעַל חַיִּים מִסְתַּתֵּר בֵּין עֲנָפִים וּבוֹנֶה שָׁם קֵן?', 'צִפּוֹר', ['דָּג', 'צָב יָם', 'דּוֹלְפִין'], 'הָעֵץ נוֹתֵן לַצִּפּוֹר מִסְתּוֹר וּמָקוֹם לַקֵּן.']
  ];
  B.nature3 = [
    ['אֵיזוֹ פְּעֻלָּה שֶׁל אֲנָשִׁים עוֹזֶרֶת לַצְּמָחִים?', 'שְׁתִילַת עֵצִים', ['כְּרִיתַת יַעַר', 'קְטִיף פִּרְחֵי בָּר', 'הַשְׁלָכַת אַשְׁפָּה'], 'כְּשֶׁשּׁוֹתְלִים וּמְטַפְּחִים, יֵשׁ יוֹתֵר צְמָחִים.'],
    ['אֵיזוֹ פְּעֻלָּה שֶׁל אֲנָשִׁים פּוֹגַעַת בַּצְּמָחִים?', 'כְּרִיתַת יַעַר', ['טִפּוּחַ גִּנָּה', 'הֲקָמַת שְׁמוּרַת טֶבַע', 'הַשְׁקָיַת עֵצִים'], 'כְּשֶׁכּוֹרְתִים יַעַר, נֶעֱלָמִים עֵצִים וּבֵית הַגִּדּוּל שֶׁל בַּעֲלֵי חַיִּים.'],
    ['מֻתָּר לִקְטֹף כַּלָּנִיּוֹת בַּשָּׂדֶה.', false, 'הַכַּלָּנִית הִיא פֶּרַח בָּר מוּגָן. מִסְתַּכְּלִים וּמְצַלְּמִים, וְלֹא קוֹטְפִים.'],
    ['מָה עוֹשִׂים כְּשֶׁרוֹאִים רַקֶּפֶת יָפָה בַּטֶּבַע?', 'מִסְתַּכְּלִים וּמְצַלְּמִים', ['קוֹטְפִים לַבַּיִת', 'עוֹקְרִים עִם הַשֹּׁרֶשׁ', 'דּוֹרְכִים עָלֶיהָ'], 'הָרַקֶּפֶת הִיא פֶּרַח בָּר מוּגָן, וּמַשְׁאִירִים אוֹתָהּ בַּטֶּבַע.'],
    ['מָה זֹאת שְׁמוּרַת טֶבַע?', 'שֶׁטַח שֶׁשּׁוֹמְרִים בּוֹ עַל הַטֶּבַע', ['גִּנַּת שַׁעֲשׁוּעִים', 'חֲנוּת פְּרָחִים', 'שָׂדֶה שֶׁל חִטָּה'], 'בִּשְׁמוּרָה לֹא בּוֹנִים, לֹא קוֹטְפִים וְלֹא פּוֹגְעִים בַּצּוֹמֵחַ וּבַחַי.'],
    ['בְּנִיַּת שְׁכוּנָה חֲדָשָׁה בְּשֶׁטַח פָּתוּחַ:', 'מְצַמְצֶמֶת אֶת שֶׁטַח צִמְחֵי הַבָּר', ['מוֹסִיפָה פִּרְחֵי בָּר', 'לֹא מַשְׁפִּיעָה עַל הַטֶּבַע', 'מְגַדֶּלֶת יְעָרוֹת'], 'כְּשֶׁבּוֹנִים, נִשְׁאָר פָּחוֹת מָקוֹם לִצְמָחִים וּלְבַעֲלֵי חַיִּים.'],
    ['לָמָּה מְכַבִּים מְדוּרָה הֵיטֵב לִפְנֵי שֶׁעוֹזְבִים?', 'כְּדֵי לִמְנֹעַ שְׂרֵפָה', ['כְּדֵי לַחְסֹךְ עֵצִים', 'כְּדֵי שֶׁיִּהְיֶה חֹשֶׁךְ', 'כִּי כָּךְ יָפֶה'], 'שְׂרֵפָה שׂוֹרֶפֶת צְמָחִים וּפוֹגַעַת בְּבַעֲלֵי חַיִּים.'],
    ['כְּשֶׁקּוֹטְפִים יוֹתֵר מִדַּי פִּרְחֵי בָּר, בַּשָּׁנִים הַבָּאוֹת יִהְיוּ:', 'פָּחוֹת פְּרָחִים', ['יוֹתֵר פְּרָחִים', 'אוֹתוֹ מִסְפָּר', 'פְּרָחִים גְּדוֹלִים יוֹתֵר'], 'פֶּרַח שֶׁנִּקְטַף לֹא יוֹצֵר זְרָעִים, וְלֹא גְּדֵלִים מִמֶּנּוּ צְמָחִים חֲדָשִׁים.'],
    ['לְפֹעַל הָאָדָם יֵשׁ רַק הַשְׁפָּעוֹת רָעוֹת עַל הַטֶּבַע.', false, 'יֵשׁ גַּם הַשְׁפָּעוֹת טוֹבוֹת: שְׁתִילָה, טִפּוּחַ, שִׁקּוּם וּשְׁמוּרוֹת טֶבַע.'],
    ['מָה אֶפְשָׁר לַעֲשׂוֹת בְּבֵית הַסֵּפֶר לְמַעַן הַטֶּבַע?', 'לְטַפֵּחַ גִּנָּה וּלְאַמֵּץ אֲתַר', ['לִזְרֹק אַשְׁפָּה בֶּחָצֵר', 'לִקְטֹף אֶת פִּרְחֵי הַגִּנָּה', 'לִשְׁבֹּר עֲנָפִים'], 'כִּתָּה יְכוֹלָה לְטַפֵּחַ גִּנָּה אוֹ לִשְׁמֹר עַל מָקוֹם בַּסְּבִיבָה.'],
    ['כְּשֶׁסּוֹלְלִים כְּבִישׁ בְּתוֹךְ שֶׁטַח טִבְעִי, בַּעֲלֵי הַחַיִּים:', 'מְאַבְּדִים חֵלֶק מֵאֵזוֹר הַמִּחְיָה', ['מְקַבְּלִים יוֹתֵר מָזוֹן', 'לֹא מֻשְׁפָּעִים', 'מִתְרַבִּים יוֹתֵר'], 'הַכְּבִישׁ חוֹתֵךְ אֶת הַשֶּׁטַח, וְיֵשׁ פָּחוֹת מָקוֹם וּמִסְתּוֹר.'],
    ['מְטַיְּלִים בַּטֶּבַע. אֵיפֹה הוֹלְכִים?', 'בַּשְּׁבִיל הַמְּסֻמָּן', ['עַל הַפְּרָחִים', 'בְּתוֹךְ הַשִּׂיחִים', 'בְּכָל מָקוֹם'], 'כָּךְ לֹא דּוֹרְכִים עַל צְמָחִים וְלֹא מַפְרִיעִים לְבַעֲלֵי חַיִּים.'],
    ['מָה עוֹשִׂים עִם הָאַשְׁפָּה בְּסוֹף פִּיקְנִיק בַּחֹרְשָׁה?', 'אוֹסְפִים וְלוֹקְחִים לַפַּח', ['מַשְׁאִירִים מִתַּחַת לְעֵץ', 'קוֹבְרִים בָּאֲדָמָה', 'זוֹרְקִים לַנַּחַל'], 'אַשְׁפָּה מְזַהֶמֶת אֶת הַסְּבִיבָה וּפוֹגַעַת בְּבַעֲלֵי חַיִּים.'],
    ['שִׁקּוּם שֶׁל אֵזוֹר שֶׁנִּפְגַּע, כְּמוֹ שְׁתִילָה אַחֲרֵי שְׂרֵפָה, הוּא הַשְׁפָּעָה טוֹבָה שֶׁל הָאָדָם.', true, 'כָּךְ הַצּוֹמֵחַ חוֹזֵר, וְאִתּוֹ גַּם בַּעֲלֵי הַחַיִּים.'],
    ['כְּשֶׁנֶּעֱלָמִים צְמָחִים מֵאֵזוֹר, מָה קוֹרֶה לְבַעֲלֵי הַחַיִּים שֶׁחַיִּים בּוֹ?', 'חֲסֵרִים לָהֶם מָזוֹן וּמִסְתּוֹר', ['הֵם שְׂמֵחִים', 'לֹא קוֹרֶה כְּלוּם', 'הֵם גְּדֵלִים מַהֵר'], 'בַּעֲלֵי חַיִּים תְּלוּיִים בַּצְּמָחִים לְמָזוֹן וּלְמִסְתּוֹר.'],
    ['לְפִי הַטַּבְלָה, כַּמָּה רַקָּפוֹת הָיוּ לִפְנֵי סְלִילַת הַכְּבִישׁ?', '300', ['180', '90', '120'], 'קוֹרְאִים בַּשּׁוּרָה הָרִאשׁוֹנָה.', 1],
    ['לְפִי הַטַּבְלָה, מָה קָרָה לְמִסְפַּר הָרַקָּפוֹת אַחֲרֵי סְלִילַת הַכְּבִישׁ?', 'הוּא קָטַן', ['הוּא גָּדַל', 'הוּא לֹא הִשְׁתַּנָּה'], 'הַמִּסְפָּרִים יוֹרְדִים: 300, 180, 90.', 1],
    ['לְפִי הַטַּבְלָה, כַּמָּה רַקָּפוֹת נֶעֶלְמוּ בַּשָּׁנָה הָרִאשׁוֹנָה אַחֲרֵי הַסְּלִילָה?', '120', ['180', '90', '300'], '300 פָּחוֹת 180 הֵם 120.', 1],
    ['כְּלָלִים וְחֻקִּים, כְּמוֹ אִסּוּר קְטִיף, עוֹזְרִים לִשְׁמֹר עַל צִמְחֵי הַבָּר.', true, 'בִּזְכוּת הַחֹק, פִּרְחֵי בָּר מוּגָנִים חָזְרוּ לִפְרֹחַ בְּשֶׁפַע.'],
    ['רָאִיתֶם מִישֶׁהוּ קוֹטֵף פֶּרַח מוּגָן. מָה אֶפְשָׁר לוֹמַר לוֹ?', 'שֶׁזֶּה פֶּרַח מוּגָן וְאָסוּר לִקְטֹף', ['שֶׁיִּקְטֹף גַּם בִּשְׁבִילֵנוּ', 'שֶׁיַּעֲקֹר עִם הַשֹּׁרֶשׁ', 'שׁוּם דָּבָר'], 'הַסְבָּרָה הִיא דֶּרֶךְ לִשְׁמֹר עַל הַטֶּבַע.'],
    ['גִּנָּה צִבּוּרִית מְטֻפַּחַת מוֹסִיפָה צְמָחִים לָעִיר, וְגַם מָקוֹם לְצִפּוֹרִים וְלַחֲרָקִים.', true, 'טִפּוּחַ צִמְחִיָּה הוּא הַשְׁפָּעָה טוֹבָה שֶׁל הָאָדָם עַל הַסְּבִיבָה.']
  ];

  // ---------- the worlds ----------
  (window.TROLL_PACKS = window.TROLL_PACKS || []).push({
    sub: 'sci', grade: 3,
    tiles: [
      { id: 'sci3matter', world: 'מַעְבֶּדֶת הַחֳמָרִים', name: 'חֳמָרִים וּתְכוּנוֹתֵיהֶם', icon: '🧪', bld: 'castleSmallAlt', hero: 'מַגְנֵטִי', levels: [
        house('מִתְמוֹסֵס אוֹ לֹא', 'מְעַרְבְּבִים בְּמַיִם וּמִסְתַּכְּלִים: עֲדַיִן רוֹאִים אֶת הַחֹמֶר?', B.matter1,
          T([['הַחֹמֶר', 'אַחֲרֵי עִרְבּוּב בַּמַּיִם'], ['סֻכָּר', 'לֹא רוֹאִים גַּרְגִּירִים'], ['חוֹל', 'שָׁקַע לַתַּחְתִּית'], ['שֶׁמֶן', 'צָף עַל הַמַּיִם']], [100, 190]),
          [glassQ, dissolveTab, solRole, sciQ([['הַאִם מֶלַח מִתְמוֹסֵס מַהֵר יוֹתֵר בְּמַיִם חַמִּים?', 1], ['כַּמָּה כַּפִּיּוֹת סֻכָּר מִתְמוֹסְסוֹת בְּכוֹס מַיִם?', 1], ['הַאִם חוֹל מִתְמוֹסֵס בְּמַיִם?', 1], ['מָה טָעִים יוֹתֵר, תֵּה מָתוֹק אוֹ מִיץ?', 0], ['אֵיזֶה צֶבַע שֶׁל כּוֹס הֲכִי יָפֶה?', 0]])]),
        house('מַגְנֵט, חֹם וְאֵשׁ', 'בּוֹדְקִים תְּכוּנָה אַחַת בְּכָל פַּעַם: נִמְשָׁךְ לְמַגְנֵט? מוֹלִיךְ חֹם? בּוֹעֵר?', B.matter2,
          T([['הַגּוּף', 'הַחֹמֶר', 'נִמְשָׁךְ לְמַגְנֵט'], ['מַסְמֵר', 'בַּרְזֶל', YES], ['מַפְתֵּחַ', 'נְחֹשֶׁת', NO], ['קַשִּׁית', 'פְּלַסְטִיק', NO], ['אֲטָב', 'בַּרְזֶל', YES]], [92, 110, 100]),
          [magnetSort, heatSort, burnSort, rodsTab, magTab]),
        house('מַפְרִידִים תַּעֲרוֹבוֹת', 'מְחַפְּשִׂים תְּכוּנָה שֶׁשְּׁנֵי הַחֳמָרִים שׁוֹנִים בָּהּ, וּלְפִיהָ מַפְרִידִים.', B.matter3,
          T([['הַתַּעֲרֹבֶת', 'מַפְרִידִים בְּעֶזְרַת'], ['חוֹל וְאַבְקַת בַּרְזֶל', 'מַגְנֵט'], ['חָצָץ וְחוֹל', 'מְסַנֶּנֶת'], ['חוֹל וּמֶלַח', 'מַיִם, סִנּוּן וְאִדּוּי']], [150, 150]),
          [sepQ, sepTab, sepQ]),
        house('חֹמֶר מַתְאִים לְכָל מוּצָר', 'שׁוֹאֲלִים: מָה הַתַּפְקִיד שֶׁל הַחֵלֶק, וְאֵיזוֹ תְּכוּנָה שֶׁל חֹמֶר מַתְאִימָה לוֹ?', B.matter4,
          T([['הַחֵלֶק בַּסִּיר', 'הַחֹמֶר', 'הַתְּכוּנָה'], ['גּוּף הַסִּיר', 'מַתֶּכֶת', 'מוֹלִיךְ חֹם'], ['הַיָּדִיּוֹת', 'פְּלַסְטִיק', 'מְבוֹדֵד חֹם'], ['הַמִּכְסֶה', 'זְכוּכִית', 'שָׁקוּף']], [104, 90, 106]),
          [propSort, coolTab, fair({ sides: ['בַּקְבּוּק א', 'בַּקְבּוּק ב'], rows: [['חֹמֶר הַבַּקְבּוּק', 'מַתֶּכֶת', 'פְּלַסְטִיק'], ['כַּמּוּת הַמִּיץ', 'כּוֹס אַחַת', '2 כּוֹסוֹת'], ['הַמָּקוֹם', 'שֶׁמֶשׁ', 'צֵל']] })])
      ] },
      { id: 'sci3fire', world: 'מְדוּרַת הַגֶּחָלִים', name: 'בְּעֵרָה, דֶּלֶק וּסְבִיבָה', icon: '🔥', bld: 'pyramidMayan', hero: 'גַּחַלִי', levels: [
        house('מָה צָרִיךְ כְּדֵי לִבְעֹר', 'לִבְעֵרָה צָרִיךְ שְׁלוֹשָׁה דְּבָרִים: חֹמֶר בָּעִיר, חַמְצָן, וְחֹם שֶׁמַּצִּית.', B.fire1,
          T([['הַצִּנְצֶנֶת', 'שְׁנִיּוֹת עַד שֶׁהַנֵּר כָּבָה'], ['קְטַנָּה', 10], ['בֵּינוֹנִית', 22], ['גְּדוֹלָה', 40]], [130, 160]),
          [jarsQ, jarTab, missSort, fair({ sides: ['נֵר א', 'נֵר ב'], rows: [['גֹּדֶל הַצִּנְצֶנֶת', 'קְטַנָּה', 'גְּדוֹלָה'], ['גֹּדֶל הַנֵּר', 'קָטָן', 'גָּדוֹל'], ['צֶבַע הַנֵּר', 'לָבָן', 'אָדֹם']] })]),
        house('מָה נוֹצָר בַּבְּעֵרָה', 'בַּבְּעֵרָה נוֹצָרִים חֳמָרִים (אֵפֶר, פִּיחַ, גַּזִּים) וּמִשְׁתַּחְרֶרֶת אֶנֶרְגְּיָה (חֹם וְאוֹר).', B.fire2,
          T([['מָה נוֹצָר בַּבְּעֵרָה', 'חֹמֶר אוֹ אֶנֶרְגְּיָה'], ['אֵפֶר', 'חֹמֶר'], ['עָשָׁן', 'חֹמֶר'], ['חֹם', 'אֶנֶרְגְּיָה'], ['אוֹר', 'אֶנֶרְגְּיָה']], [150, 150]),
          [prodSort, ashTab, sciQ([['כַּמָּה זְמַן בּוֹעֵר נֵר מִתַּחַת לְכוֹס?', 1], ['הַאִם נֵר עָבֶה בּוֹעֵר יוֹתֵר זְמַן מִנֵּר דַּק?', 1], ['מָה נִשְׁאָר אַחֲרֵי שֶׁנְּיָר נִשְׂרָף?', 1], ['הַאִם מְדוּרָה יָפָה יוֹתֵר מִזִּקּוּקִים?', 0], ['לְמִי מַגִּיעַ לְהַדְלִיק אֶת הַנֵּר?', 0]]),
            thinkQ([['הַנֵּר שֶׁבַּכּוֹס הַקְּטַנָּה כָּבָה אַחֲרֵי 10 שְׁנִיּוֹת.', 1], ['אַחֲרֵי הַשְּׂרֵפָה נִשְׁאַר אֵפֶר אָפֹר בַּצַּלַּחַת.', 1], ['לִבְעֵרָה דָּרוּשׁ חַמְצָן.', 2], ['בַּבְּעֵרָה הַחֹמֶר מִשְׁתַּנֶּה לָחֳמָרִים אֲחֵרִים.', 2], ['נִרְאֶה לָנוּ שֶׁהַנֵּר בַּכּוֹס הַגְּדוֹלָה יִבְעַר יוֹתֵר זְמַן.', 0], ['נִרְאֶה לָנוּ שֶׁיִּשָּׁאֵר מְעַט אֵפֶר.', 0]])]),
        house('דֶּלֶק וּסְבִיבָה', 'דֶּלֶק נוֹתֵן חֹם, תְּנוּעָה וְחַשְׁמַל, אֲבָל הַשְּׂרֵפָה שֶׁלּוֹ מְזַהֶמֶת אֶת הָאֲוִיר.', B.fire3,
          T([['הָרְחוֹב', 'גַּרְגִּירֵי פִּיחַ בַּכַּרְטִיס'], ['רְחוֹב רָאשִׁי', 14], ['רְחוֹב שָׁקֵט', 3], ['שְׁבִיל בַּפַּארְק', 1]], [140, 160]),
          [cardsQ, tripTab, saveSort])
      ] },
      { id: 'sci3elec', world: 'תַּחֲנַת הַנִּיצוֹצוֹת', name: 'מַעְגָּל חַשְׁמַלִּי וּבְטִיחוּת', icon: '💡', bld: 'tower', hero: 'נִיצוֹצִי', levels: [
        house('רְכִיבֵי הַמַּעְגָּל', 'בְּמַעְגָּל חַשְׁמַלִּי יֵשׁ מְקוֹר חַשְׁמַל, חוּטִים, מֶתֶג וּמַכְשִׁיר חַשְׁמַלִּי.', B.elec1,
          T([['הָרְכִיב', 'הַתַּפְקִיד'], ['סוֹלְלָה', 'מְקוֹר הַחַשְׁמַל'], ['חוּטִים', 'מְחַבְּרִים בֵּין הָרְכִיבִים'], ['מֶתֶג', 'פּוֹתֵחַ וְסוֹגֵר'], ['נוּרָה', 'מְאִירָה']], [100, 200]),
          [partMark, roleSort, missQ]),
        house('סָגוּר אוֹ פָּתוּחַ', 'עוֹבְרִים עִם הָאֶצְבַּע לְאֹרֶךְ הַמַּעְגָּל. אִם הַמַּסְלוּל שָׁלֵם, הַמַּעְגָּל סָגוּר.', B.elec2,
          T([['הַמֶּתֶג', 'הַמַּעְגָּל', 'הַנּוּרָה'], ['לָחוּץ', 'סָגוּר', 'דּוֹלֶקֶת'], ['מוּרָם', 'פָּתוּחַ', 'כְּבוּיָה']], [100, 100, 100]),
          [litQ, litQ, signSort]),
        house('מוֹלִיךְ אוֹ מְבוֹדֵד', 'מְחַבְּרִים אֶת הַגּוּף לַמַּעְגָּל. הַנּוּרָה דּוֹלֶקֶת? הַחֹמֶר מוֹלִיךְ חַשְׁמַל.', B.elec3,
          T([['הַגּוּף שֶׁחִבְּרוּ', 'הַחֹמֶר', 'הַנּוּרָה'], ['מַסְמֵר', 'בַּרְזֶל', 'דָּלְקָה'], ['קִסָּם', 'עֵץ', 'לֹא דָּלְקָה'], ['מַטְבֵּעַ', 'מַתֶּכֶת', 'דָּלְקָה'], ['מַחַק', 'גּוּמִי', 'לֹא דָּלְקָה']], [110, 90, 100]),
          [condQ, condSort, condTab, thinkQ([['הַנּוּרָה דָּלְקָה כְּשֶׁחִבְּרוּ מַסְמֵר.', 1], ['הַנּוּרָה לֹא דָּלְקָה כְּשֶׁחִבְּרוּ מַחַק.', 1], ['בַּרְזֶל מוֹלִיךְ חַשְׁמַל.', 2], ['גּוּמִי מְבוֹדֵד חַשְׁמַל.', 2], ['נִרְאֶה לָנוּ שֶׁהַמַּטְבֵּעַ יַדְלִיק אֶת הַנּוּרָה.', 0], ['נִרְאֶה לָנוּ שֶׁהַקִּסָּם לֹא יַדְלִיק אֶת הַנּוּרָה.', 0]])]),
        house('חַשְׁמַל בַּבַּיִת וּבְטִיחוּת', 'חַשְׁמַל מוֹעִיל מְאוֹד, אֲבָל מְסֻכָּן. שׁוֹמְרִים עַל כְּלָלֵי הַבְּטִיחוּת.', B.elec4,
          T([['הַמַּכְשִׁיר', 'הַשִּׁמּוּשׁ בַּחַשְׁמַל'], ['מְנוֹרָה', 'תְּאוּרָה'], ['קוּמְקוּם', 'חִמּוּם'], ['מְאַוְרֵר', 'תְּנוּעָה'], ['רַדְיוֹ', 'קוֹל']], [130, 160]),
          [devSort, safeSort, needQ])
      ] },
      { id: 'sci3tech', world: 'סַדְנַת הַפִּתְרוֹנוֹת', name: 'טֶכְנוֹלוֹגְיָה, מוּצָרִים וּסְבִיבָה', icon: '🛠️', bld: 'houseAlt2', hero: 'פַּטִּישִׁי', levels: [
        house('פִּתְרוֹנוֹת שׁוֹנִים לְאוֹתוֹ צֹרֶךְ', 'לְכָל פִּתְרוֹן יֵשׁ יִתְרוֹנוֹת וְחֶסְרוֹנוֹת. מַשְׁוִים: נוֹחוּת, מְחִיר וּסְבִיבָה.', B.tech1,
          T([['', 'מַטְאֲטֵא', 'שׁוֹאֵב אָבָק'], ['צָרִיךְ חַשְׁמַל', NO, YES], ['מְנַקֶּה מַהֵר', NO, YES], ['זוֹל וּפָשׁוּט', YES, NO]], [116, 92, 92]),
          [cmpTab, clothQ, clothQ, fair({ sides: ['מְעִיל א', 'מְעִיל ב'], rows: [['חֹמֶר הַמְּעִיל', 'בַּד כֻּתְנָה', 'נַיְלוֹן'], ['כַּמּוּת הַמַּיִם', 'כּוֹס אַחַת', '2 כּוֹסוֹת'], ['זְמַן הַהַמְתָּנָה', 'דַּקָּה', '5 דַּקּוֹת']] })]),
        house('מוּצָרִים וּסְבִיבָה', 'שׁוֹאֲלִים: כַּמָּה פְּסֹלֶת נוֹצֶרֶת, וְאֵיךְ אֶפְשָׁר לְהַקְטִין אוֹתָהּ?', B.tech2,
          T([['הַפְּסֹלֶת בַּכִּתָּה בְּשָׁבוּעַ', 'כַּמָּה פְּרִיטִים'], ['בַּקְבּוּקֵי פְּלַסְטִיק', 40], ['שַׂקִּיּוֹת', 25], ['דַּפֵּי נְיָר', 30]], [170, 120]),
          [wasteTab, wasteSort, binsQ, binsQ, bottles])
      ] },
      { id: 'sci3plant', world: 'גַּן הַנְּבָטִים', name: 'הַצֶּמַח: צְרָכִים, אֵיבָרִים וּמַחֲזוֹר חַיִּים', icon: '🌱', bld: 'house1', hero: 'נִבְטִי', levels: [
        house('מָה צֶמַח צָרִיךְ', 'צֶמַח צָרִיךְ מַיִם, אוֹר, אֲוִיר, קַרְקַע וְטֶמְפֶּרָטוּרָה מַתְאִימָה.', B.plant1,
          T([['הֶעָצִיץ', 'אוֹר', 'מַיִם', 'הַצֶּמַח אַחֲרֵי שְׁבוּעַיִם'], ['א', YES, YES, 'יָרֹק וְחָזָק'], ['ב', NO, YES, 'צְהַבְהַב וְחַלָּשׁ'], ['ג', YES, NO, 'נָבוּל']], [66, 54, 54, 126]),
          [potsQ, lightTab, plantNeed, fair({ sides: ['עָצִיץ א', 'עָצִיץ ב'], rows: [['הָאוֹר', 'בָּאוֹר', 'בַּחֹשֶׁךְ'], ['כַּמּוּת הַמַּיִם', 'חֲצִי כּוֹס', 'כּוֹס מְלֵאָה'], ['סוּג הָאֲדָמָה', 'חוֹל', 'אַדְמַת גִּנָּה']] })]),
        house('אֵיבְרֵי הַצֶּמַח', 'לְכָל אֵיבָר תַּפְקִיד: שֹׁרֶשׁ קוֹלֵט מַיִם, גִּבְעוֹל מוֹבִיל, עָלֶה קוֹלֵט אוֹר, פֶּרַח לִרְבִיָּה.', B.plant2,
          T([['הָאֵיבָר', 'הַתַּפְקִיד'], ['שֹׁרֶשׁ', 'קוֹלֵט מַיִם וְאוֹחֵז בַּקַּרְקַע'], ['גִּבְעוֹל', 'מוֹבִיל מַיִם וְנוֹשֵׂא עָלִים'], ['עָלֶה', 'קוֹלֵט אוֹר'], ['פֶּרַח', 'רְבִיָּה']], [90, 210]),
          [organMark, organSort, eatSort, dyeTab]),
        house('מִזֶּרַע לְזֶרַע', 'נְבִיטָה, צְמִיחָה, פְּרִיחָה, פֵּרוֹת וַהֲפָצַת זְרָעִים. וְאָז הַכֹּל מַתְחִיל שׁוּב.', B.plant3,
          cycle(), [cycleQ, dispSort, germTab])
      ] },
      { id: 'sci3nature', world: 'שְׁמוּרַת הַפְּרָחִים', name: 'מִגְוַן הַצְּמָחִים וְהַסְּבִיבָה', icon: '🌼', bld: 'houseAlt1', hero: 'כַּלָּנִי', levels: [
        house('מִשְׁפָּחוֹת שֶׁל צְמָחִים', 'מִסְתַּכְּלִים עַל הַפֶּרַח: כַּמָּה עֲלֵי כּוֹתֶרֶת יֵשׁ, וְאֵיךְ הֵם מְסֻדָּרִים?', B.nature1,
          T([['הַמִּשְׁפָּחָה', 'עֲלֵי כּוֹתֶרֶת', 'צוּרַת הַפֶּרַח'], ['מַצְלִיבִים', '4', 'כְּמוֹ צְלָב'], ['פַּרְפַּרְנִיִּים', '5', 'כְּמוֹ פַּרְפַּר']], [110, 90, 100]),
          [flowerQ, flowerQ, famSort, wildSort, flowerTab]),
        house('צְמָחִים לְמַעַן כֻּלָּנוּ', 'צְמָחִים נוֹתְנִים מָזוֹן וּמִסְתּוֹר לְבַעֲלֵי חַיִּים, וְלָאָדָם גַּם לְבוּשׁ, תְּרוּפוֹת, עֵץ וּנְיָר.', B.nature2,
          T([['הַצֶּמַח', 'מָה מְכִינִים מִמֶּנּוּ'], ['זֵיתִים', 'שֶׁמֶן'], ['עֲנָבִים', 'יַיִן'], ['חִטָּה', 'קֶמַח'], ['כֻּתְנָה', 'בַּד']], [130, 160]),
          [madeQ, plantUse, animalSort, yieldTab]),
        house('שׁוֹמְרִים עַל הַטֶּבַע', 'שׁוֹאֲלִים: הַפְּעֻלָּה הַזֹּאת עוֹזֶרֶת לַצְּמָחִים וּלְבַעֲלֵי הַחַיִּים, אוֹ פּוֹגַעַת בָּהֶם?', B.nature3,
          T([['הַשָּׁנָה', 'רַקָּפוֹת עַל הַגִּבְעָה'], ['לִפְנֵי סְלִילַת הַכְּבִישׁ', 300], ['שָׁנָה אַחֲרֵי', 180], ['שְׁנָתַיִם אַחֲרֵי', 90]], [160, 140]),
          [impactSort, countTab, impactSort])
      ] }
    ]
  });
})();
