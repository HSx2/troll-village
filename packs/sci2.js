// Science, grade 2. Built from the research of the Ministry's 2026-27 content specification (docs/research/new/science-grade-2.md, local).
// Every house mixes a bank of questions (the arrays B below) with exercises made by code: sorting by a picture, drawings to read, small tables.
// Grade 2 reads slowly: sentences are short, and a picture carries the question wherever it can. The numbers of the charts are made up for practice.
(function () {
  'use strict';
  var INK = '#3b2a55', RED = '#e11d48', GOLD = '#ffc83d', GUM = '#ff9db0';
  function f1(x) { return Math.round(x * 10) / 10; }
  function hash(s) { var h = 5381, i; for (i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; return h.toString(36); }
  // the ids of the gradients are written G_name; every drawing gets ids of its own (two drawings on one page never share a gradient)
  function S(w, h, body, tag) { var id = 'k' + hash(body) + (tag || '') + '_'; return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '">' + body.replace(/G_/g, id) + '</svg>'; }
  function lg(id, a, b, horiz) { return '<linearGradient id="G_' + id + '" x1="0" y1="0" x2="' + (horiz ? 1 : 0) + '" y2="' + (horiz ? 0 : 1) + '"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient>'; }
  function rg(id, a, b) { return '<radialGradient id="G_' + id + '" cx="0.35" cy="0.3" r="0.8"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></radialGradient>'; }
  function defs(s) { return '<defs>' + s + '</defs>'; }
  function U(id) { return 'url(#G_' + id + ')'; }
  function txt(x, y, s, size, col) { return '<text x="' + f1(x) + '" y="' + f1(y) + '" font-size="' + (size || 16) + '" font-weight="700" font-family="sans-serif" text-anchor="middle" dominant-baseline="central" fill="' + (col || INK) + '">' + s + '</text>'; }
  function emo(x, y, e, size) { return '<text x="' + f1(x) + '" y="' + f1(y) + '" font-size="' + (size || 28) + '" text-anchor="middle" dominant-baseline="central">' + e + '</text>'; }
  function rect(x, y, w, h, fill, stroke, sw, rx, op) { return '<rect x="' + f1(x) + '" y="' + f1(y) + '" width="' + f1(w) + '" height="' + f1(h) + '" rx="' + (rx || 0) + '" fill="' + (fill || 'none') + '" stroke="' + (stroke || 'none') + '" stroke-width="' + (sw || 0) + '"' + (op ? ' opacity="' + op + '"' : '') + '/>'; }
  function circ(x, y, r, fill, stroke, sw, op) { return '<circle cx="' + f1(x) + '" cy="' + f1(y) + '" r="' + f1(r) + '" fill="' + (fill || 'none') + '" stroke="' + (stroke || 'none') + '" stroke-width="' + (sw || 0) + '"' + (op ? ' opacity="' + op + '"' : '') + '/>'; }
  function ell(x, y, rx, ry, fill, op, rot) { return '<ellipse cx="' + f1(x) + '" cy="' + f1(y) + '" rx="' + f1(rx) + '" ry="' + f1(ry) + '" fill="' + fill + '"' + (op ? ' opacity="' + op + '"' : '') + (rot ? ' transform="rotate(' + rot + ' ' + f1(x) + ' ' + f1(y) + ')"' : '') + '/>'; }
  function line(x1, y1, x2, y2, col, w) { return '<line x1="' + f1(x1) + '" y1="' + f1(y1) + '" x2="' + f1(x2) + '" y2="' + f1(y2) + '" stroke="' + (col || INK) + '" stroke-width="' + (w || 2) + '" stroke-linecap="round"/>'; }
  function path(d, fill, stroke, w, op) { return '<path d="' + d + '" fill="' + (fill || 'none') + '" stroke="' + (stroke || 'none') + '" stroke-width="' + (w == null ? 3 : w) + '" stroke-linejoin="round" stroke-linecap="round"' + (op ? ' opacity="' + op + '"' : '') + '/>'; }
  function arrow(x1, y1, x2, y2, col) { // a short straight arrow
    var a = Math.atan2(y2 - y1, x2 - x1), c = col || INK;
    return line(x1, y1, x2, y2, c, 4) + path('M' + f1(x2 + 5 * Math.cos(a)) + ' ' + f1(y2 + 5 * Math.sin(a)) + ' L' + f1(x2 - 9 * Math.cos(a - 0.6)) + ' ' + f1(y2 - 9 * Math.sin(a - 0.6)) + ' L' + f1(x2 - 9 * Math.cos(a + 0.6)) + ' ' + f1(y2 - 9 * Math.sin(a + 0.6)) + ' Z', c, c, 2);
  }
  function ask(x, y) { return circ(x, y, 13, GOLD, INK, 2.5) + txt(x, y + 1, '?', 18); } // the place the question is about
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
      var L = r.map(function (c, j) { return wrap(c, W[j] - 8, size); }), n = Math.max.apply(null, L.map(function (l) { return l.length; })), h = n * 18 + 10, x = tot + 1.5;
      r.forEach(function (c, j) {
        x -= W[j];
        body += rect(x, y, W[j], h, (hi || []).indexOf(i + ',' + j) >= 0 ? '#ffe08a' : i === 0 ? '#e9e1fb' : '#ffffff', INK, 1.5);
        L[j].forEach(function (s, k) { body += txt(x + W[j] / 2, y + h / 2 + (k - (L[j].length - 1) / 2) * 18, s, size); });
      });
      y += h;
    });
    return S(tot + 3, f1(y + 1.5), body);
  }
  function Q(r, K, o) { if (o.key == null) o.key = hash(o.text + '|' + (o.svg || '') + '|' + o.answer + '|' + (o.pic || '')); return K.q(r, o); }
  function TF(r, K, o, yes) { o.key = hash(o.text + '|' + (o.svg || '') + '|' + (o.pic || '')); return K.tf(r, o, yes); }
  function EM(e) { return '<span class="em">' + e + '</span>'; }
  // an item of a bank: [question, answer, [wrong answers], explanation, picture or 1 when it is about the table of the house];
  // a statement: [text, true / false, explanation, picture]; steps in order: [question, [steps], explanation]
  function item(r, K, b, tip, tab) {
    var o;
    if (typeof b[1] === 'boolean') return TF(r, K, { text: b[0], pic: b[3] || undefined, tip: tip, ex: [{ say: b[2] }] }, b[1]);
    if (Array.isArray(b[1])) return Q(r, K, { fmt: 'order', text: b[0], parts: b[1], sep: ' ← ', answer: b[1].join(' ← '), tip: tip, ex: [{ say: b[2] }] });
    o = { text: b[0], answer: b[1], options: [b[1]].concat(b[2]), tip: tip, ex: [{ say: b[3] }] };
    if (b[4] === 1) { o.svg = tab; o.ex[0].svg = tab; } else if (b[4]) o.pic = b[4];
    if (typeof b[1] === 'number') { o.options.sort(function (x, y) { return x - y; }); o.keep = true; }
    return Q(r, K, o);
  }
  // a house: its bank, and the exercises made by code in about half of the draws
  function house(name, tip, bank, gens, tab) {
    return { name: name, f: function (r, K) { return r() < 0.55 ? K.pick(r, gens)(r, K, tip) : item(r, K, K.pick(r, bank), tip, tab); } };
  }
  // sorting: L: [[word, picture, group], …], G: the groups (they keep their places on the buttons), why: the sign of every group
  function sorting(q, L, G, why) {
    return function (r, K, tip) {
      var x = K.pick(r, L), o = { text: x[0] + ' ' + q, answer: G[x[2]], options: G.length > 4 ? K.opts(r, G[x[2]], G, 3) : G.slice(), keep: G.length <= 4, tip: tip, ex: [{ say: why[x[2]] }] };
      if (x[1]) o.pic = x[1];
      return Q(r, K, o);
    };
  }
  // one of the group g among two of the other groups; pictures on the buttons when every word has one
  function oneOf(q, L, g, why) {
    return function (r, K, tip) {
      var good = K.pick(r, L.filter(function (x) { return x[2] === g && x[1]; })), bad = K.sample(r, L.filter(function (x) { return x[2] !== g && x[1]; }), 2), all = [good].concat(bad), o;
      o = { text: q, answer: good[0], options: all.map(function (x) { return x[0]; }), optHtml: {}, tip: tip, ex: [{ say: why }, { say: 'הַתְּשׁוּבָה: ' + good[0] + '.', big: good[1], ltr: true }] };
      all.forEach(function (x) { o.optHtml[x[0]] = EM(x[1]); });
      return Q(r, K, o);
    };
  }
  // a scene and what it shows: L: [[sentence, answer, picture], …], pool: all the answers
  function scene(q, L, pool, why) {
    return function (r, K, tip) {
      var x = K.pick(r, L), o = { text: x[0] + ' ' + q, answer: x[1], options: K.opts(r, x[1], pool, 3), tip: tip, ex: [{ say: why[x[1]] || why }] };
      if (x[2]) o.pic = x[2];
      return Q(r, K, o);
    };
  }
  var YES = 'כֵּן', NO = 'לֹא';

  // ---------- drawings ----------
  // a chart of pictures: every picture is one that was counted
  function pictoSVG(rows, hi) {
    var b = '', y = 6;
    rows.forEach(function (x, i) {
      var k;
      b += rect(4, y, 242, 36, i === hi ? '#ffe08a' : i % 2 ? '#f4effc' : '#ffffff', '#d9cdf2', 1.5, 12);
      for (k = 0; k < x[1]; k++) b += emo(226 - k * 31, y + 19, x[0], 24);
      y += 40;
    });
    return S(250, y + 2, b);
  }
  function picto(title, kinds) { // kinds: [[picture, plural name], …]
    return function (r, K, tip) {
      var A = K.sample(r, kinds, 3), n = K.sample(r, [1, 2, 3, 4, 5, 6, 7], 3), rows = A.map(function (a, i) { return [a[0], n[i]]; }), t = K.ri(r, 0, 3), w = K.ri(r, 0, 2), v = (w + 1 + K.ri(r, 0, 1)) % 3, big, names = A.map(function (a) { return a[1]; }), ans, opts, d;
      if (t === 0) { opts = [n[w]]; [n[v], n[w] + 1, n[w] - 1, n[w] + 2].forEach(function (c) { if (opts.length < 3 && c > 0 && opts.indexOf(c) < 0) opts.push(c); }); opts.sort(function (x, y) { return x - y; });
        return Q(r, K, { text: title + ' כַּמָּה ' + names[w] + ' סָפְרוּ?', svg: pictoSVG(rows), answer: n[w], options: opts, keep: true, tip: tip, ex: [{ say: 'סוֹפְרִים אֶת הַצִּיּוּרִים בַּשּׁוּרָה: ' + n[w] + '.', svg: pictoSVG(rows, w) }] }); }
      if (t === 1 || t === 2) { big = t === 1; ans = n.indexOf(big ? Math.max.apply(null, n) : Math.min.apply(null, n));
        return Q(r, K, { text: title + (big ? ' מָה סָפְרוּ הֲכִי הַרְבֵּה?' : ' מָה סָפְרוּ הֲכִי מְעַט?'), svg: pictoSVG(rows), answer: names[ans], options: names, keep: true, tip: tip, ex: [{ say: big ? 'מְחַפְּשִׂים אֶת הַשּׁוּרָה הָאֲרֻכָּה בְּיוֹתֵר.' : 'מְחַפְּשִׂים אֶת הַשּׁוּרָה הַקְּצָרָה בְּיוֹתֵר.', svg: pictoSVG(rows, ans) }] }); }
      d = Math.abs(n[w] - n[v]); opts = [d]; [n[w] + n[v], Math.max(n[w], n[v]), d + 1, d + 2].forEach(function (c) { if (opts.length < 3 && c > 0 && opts.indexOf(c) < 0) opts.push(c); }); opts.sort(function (x, y) { return x - y; });
      return Q(r, K, { text: title + ' מָה הַהֶפְרֵשׁ בֵּין ' + names[w] + ' לְ' + names[v] + '?', svg: pictoSVG(rows), answer: d, options: opts, keep: true, tip: tip, ex: [{ say: 'סוֹפְרִים כָּל שׁוּרָה: ' + n[w] + ' וְ־' + n[v] + '.', svg: pictoSVG(rows) }, { say: 'הַהֶפְרֵשׁ הוּא ' + d + '.' }] });
    };
  }

  // things that float or sink: [key, name, the word "floats", the word "sinks", floats?]
  var FL = [['stone', 'אֶבֶן', 'צָפָה', 'שׁוֹקַעַת', 0], ['nail', 'מַסְמֵר', 'צָף', 'שׁוֹקֵעַ', 0], ['coin', 'מַטְבֵּעַ', 'צָף', 'שׁוֹקֵעַ', 0], ['key', 'מַפְתֵּחַ', 'צָף', 'שׁוֹקֵעַ', 0], ['marble', 'גֻּלַּת זְכוּכִית', 'צָפָה', 'שׁוֹקַעַת', 0], ['spoon', 'כַּף מִמַּתֶּכֶת', 'צָפָה', 'שׁוֹקַעַת', 0], ['clay', 'כַּדּוּר פְּלַסְטֶלִינָה', 'צָף', 'שׁוֹקֵעַ', 0],
    ['wood', 'קֻבִּיַּת עֵץ', 'צָפָה', 'שׁוֹקַעַת', 1], ['cork', 'פְּקָק שַׁעַם', 'צָף', 'שׁוֹקֵעַ', 1], ['candle', 'נֵר', 'צָף', 'שׁוֹקֵעַ', 1], ['apple', 'תַּפּוּחַ', 'צָף', 'שׁוֹקֵעַ', 1], ['ice', 'קֻבִּיַּת קֶרַח', 'צָפָה', 'שׁוֹקַעַת', 1], ['leaf', 'עָלֶה', 'צָף', 'שׁוֹקֵעַ', 1], ['stick', 'עָנָף', 'צָף', 'שׁוֹקֵעַ', 1]];
  var OBJDEFS = lg('st', '#cfd4dc', '#7d8593') + rg('gold', '#fff3b0', '#f5b301') + rg('mar', '#e8fbff', '#2a8ae6') + rg('clay', '#ffc2c2', '#e11d48') + lg('wd', '#e6b47c', '#a8703a') + lg('ice', '#f6fcff', '#aee0ff');
  function thing(k, x, y) {
    if (k === 'stone') return path('M' + (x - 15) + ' ' + (y + 6) + ' Q' + (x - 17) + ' ' + (y - 8) + ' ' + (x - 4) + ' ' + (y - 12) + ' Q' + (x + 10) + ' ' + (y - 14) + ' ' + (x + 15) + ' ' + (y - 2) + ' Q' + (x + 17) + ' ' + (y + 10) + ' ' + (x + 2) + ' ' + (y + 11) + ' Q' + (x - 10) + ' ' + (y + 12) + ' ' + (x - 15) + ' ' + (y + 6) + ' Z', U('st'), '#5f6775', 2) + ell(x - 4, y - 5, 5, 2.5, '#fff', 0.55, -20);
    if (k === 'nail') return line(x - 12, y + 8, x + 9, y - 6, '#8b95a3', 5) + line(x - 12, y + 8, x + 9, y - 6, '#dfe5ec', 1.5) + circ(x + 10, y - 7, 5, '#c9d1d9', '#5f6775', 2);
    if (k === 'coin') return circ(x, y, 12, U('gold'), '#c98a00', 2) + circ(x, y, 7.5, null, '#c98a00', 1.5) + ell(x - 4, y - 5, 3.5, 2, '#fff', 0.7, -30);
    if (k === 'marble') return circ(x, y, 11, U('mar'), '#1f6fc0', 2) + ell(x - 4, y - 4, 3.5, 2.2, '#fff', 0.85, -30);
    if (k === 'clay') return circ(x, y, 12, U('clay'), '#b3123a', 2) + ell(x - 4, y - 5, 3.5, 2, '#fff', 0.6, -30);
    if (k === 'wood') return rect(x - 14, y - 12, 28, 24, U('wd'), '#7a4b22', 2, 4) + path('M' + (x - 9) + ' ' + (y - 5) + ' Q' + x + ' ' + (y - 9) + ' ' + (x + 9) + ' ' + (y - 5) + ' M' + (x - 9) + ' ' + (y + 4) + ' Q' + x + ' ' + y + ' ' + (x + 9) + ' ' + (y + 4), null, '#8a5a2c', 1.5);
    if (k === 'cork') return path('M' + (x - 9) + ' ' + (y - 11) + ' H' + (x + 9) + ' L' + (x + 12) + ' ' + (y + 11) + ' H' + (x - 12) + ' Z', '#dcb98a', '#9a7447', 2) + circ(x - 3, y - 2, 1.4, '#9a7447') + circ(x + 4, y + 4, 1.4, '#9a7447') + circ(x + 2, y - 6, 1.2, '#9a7447');
    if (k === 'ice') return rect(x - 13, y - 13, 26, 26, U('ice'), '#7cc4ee', 2, 5) + line(x - 7, y - 7, x - 7, y + 3, '#fff', 3);
    if (k === 'stick') return rect(x - 18, y - 4, 36, 8, U('wd'), '#7a4b22', 2, 4) + line(x + 4, y - 4, x + 10, y - 11, '#7a4b22', 3);
    return emo(x, y, { key: '🔑', spoon: '🥄', candle: '🕯️', apple: '🍎', leaf: '🍂' }[k], 26);
  }
  // a tank of water. items: [[key, x, where]], where: 'air' (above, before the test), 'top' (floats), 'bot' (on the bottom)
  function tankSVG(items, tag) {
    var b = defs(lg('w', '#c8ecff', '#4aa8ff') + lg('gl', '#ffffff', '#e6f5ff', 1) + OBJDEFS);
    b += ell(120, 160, 98, 6, INK, 0.14) + rect(22, 40, 196, 118, U('gl'), '#9cc9e8', 3, 14);
    b += path('M25 76 Q58 68 92 76 T160 76 T215 76 V147 Q215 155 207 155 H33 Q25 155 25 147 Z', U('w'), null, 0, 0.92) + path('M25 76 Q58 68 92 76 T160 76 T215 76', null, '#ffffff', 3, 0.85) + rect(32, 48, 9, 54, '#ffffff', null, 0, 4.5, 0.55);
    items.forEach(function (it) {
      var y = it[2] === 'air' ? 20 : it[2] === 'top' ? 72 : 140;
      b += thing(it[0], it[1], y);
      if (it[2] === 'air') b += arrow(it[1], 38, it[1], 56, RED);
    });
    return S(240, 168, b, tag);
  }
  function floatOne(r, K, tip) {
    var x = K.pick(r, FL), f = x[4];
    return Q(r, K, { text: 'שָׂמִים ' + x[1] + ' בַּמַּיִם. מָה יִקְרֶה?', svg: tankSVG([[x[0], 120, 'air']]), answer: f ? x[2] : x[3], options: [x[2], x[3]], keep: true, tip: tip,
      ex: [{ say: 'בּוֹדְקִים בַּמַּיִם: ' + x[1] + ' ' + (f ? x[2] : x[3]) + '.', svg: tankSVG([[x[0], 120, f ? 'top' : 'bot']], 'x') }] });
  }
  function floatTwo(r, K, tip) {
    var a = K.pick(r, FL.filter(function (x) { return x[4]; })), b = K.pick(r, FL.filter(function (x) { return !x[4]; })), ask1 = r() < 0.5, flip = r() < 0.5, L = flip ? [b, a] : [a, b], good = ask1 ? a : b;
    return Q(r, K, { text: ask1 ? 'מָה יָצוּף עַל הַמַּיִם?' : 'מָה יִשְׁקַע בַּמַּיִם?', svg: tankSVG([[L[0][0], 80, 'air'], [L[1][0], 160, 'air']]), answer: good[1], options: [L[1][1], L[0][1]], keep: true, tip: tip,
      ex: [{ say: 'בּוֹדְקִים בַּמַּיִם. ' + a[1] + ' ' + a[2] + ', ' + b[1] + ' ' + b[3] + '.', svg: tankSVG([[L[0][0], 80, L[0][4] ? 'top' : 'bot'], [L[1][0], 160, L[1][4] ? 'top' : 'bot']], 'x') }] });
  }
  // a board in front of a thing: through a transparent board the whole thing is seen
  var PANES = [['זְכוּכִית', 1, '#bfe6ff', '#6fb7e6'], ['נַיְלוֹן שָׁקוּף', 1, '#e3f1f7', '#9db9c7'], ['פְּלַסְטִיק שָׁקוּף', 1, '#d8f5e6', '#7fc8a4'], ['עֵץ', 0, '#c98f55', '#7a4b22'], ['קַרְטוֹן', 0, '#d8b98f', '#9a7447'], ['בַּרְזֶל', 0, '#aab3bf', '#5f6775'], ['בַּד עָבֶה', 0, '#e0577a', '#a82a4f']];
  function paneSVG(m, e, tag) {
    var b = defs(lg('bd', m[2], m[3]) + lg('fl', '#f6e6c2', '#e6cf9c'));
    b += rect(2, 2, 236, 146, '#fff8e6', '#f0dfb6', 2, 16) + path('M2 116 H238 V132 Q238 148 222 148 H18 Q2 148 2 132 Z', U('fl'), null, 0) + ell(150, 122, 34, 6, INK, 0.12);
    b += emo(150, 84, e, 58);
    if (m[1]) b += rect(48, 24, 104, 100, m[2], m[3], 4, 8, 0.4) + rect(48, 24, 104, 100, null, m[3], 4, 8) + path('M62 48 L82 30 M62 66 L98 32', null, '#ffffff', 5, 0.8);
    else { b += rect(48, 24, 104, 100, U('bd'), m[3], 4, 8);
      if (m[0] === 'עֵץ') b += path('M58 46 Q100 38 142 46 M58 72 Q100 64 142 72 M58 98 Q100 90 142 98', null, '#8a5a2c', 2, 0.7);
      else if (m[0] === 'בַּרְזֶל') b += circ(58, 34, 3, '#5f6775') + circ(142, 34, 3, '#5f6775') + circ(58, 114, 3, '#5f6775') + circ(142, 114, 3, '#5f6775') + path('M62 50 L80 32', null, '#ffffff', 5, 0.5);
      else if (m[0] === 'בַּד עָבֶה') b += path('M66 24 V124 M84 24 V124 M102 24 V124 M120 24 V124 M138 24 V124', null, '#ffffff', 2, 0.35);
      else b += path('M48 58 H152 M48 92 H152', null, '#9a7447', 1.5, 0.6); }
    b += rect(60, 122, 12, 8, m[3], null, 0, 3) + rect(128, 122, 12, 8, m[3], null, 0, 3);
    return S(240, 150, b, tag);
  }
  function paneRead(r, K, tip) {
    var m = K.pick(r, PANES), e = K.pick(r, ['🌷', '🐱', '⚽']);
    return Q(r, K, { text: 'לוּחַ מֵחֹמֶר אַחֵר עוֹמֵד לִפְנֵי הַצִּיּוּר. הַלּוּחַ שָׁקוּף אוֹ אָטוּם?', svg: paneSVG(m, e), answer: m[1] ? 'שָׁקוּף' : 'אָטוּם', options: ['שָׁקוּף', 'אָטוּם'], keep: true, tip: tip,
      ex: [{ say: m[1] ? 'רוֹאִים אֶת כָּל הַצִּיּוּר דֶּרֶךְ הַלּוּחַ. הַלּוּחַ שָׁקוּף.' : 'הַלּוּחַ מַסְתִּיר חֵלֶק מֵהַצִּיּוּר. הַלּוּחַ אָטוּם.', svg: paneSVG(m, e, 'x') }] });
  }
  function paneWhich(r, K, tip) {
    var clear = r() < 0.6, good = K.pick(r, PANES.filter(function (m) { return !!m[1] === clear; })), bad = K.sample(r, PANES.filter(function (m) { return !!m[1] !== clear; }), 2);
    return Q(r, K, { text: clear ? 'דֶּרֶךְ אֵיזֶה חֹמֶר רוֹאִים?' : 'דֶּרֶךְ אֵיזֶה חֹמֶר לֹא רוֹאִים?', answer: good[0], options: [good[0], bad[0][0], bad[1][0]], tip: tip, pic: '👀',
      ex: [{ say: clear ? 'דֶּרֶךְ חֹמֶר שָׁקוּף רוֹאִים. ' + good[0] + ': חֹמֶר שָׁקוּף.' : 'דֶּרֶךְ חֹמֶר אָטוּם לֹא רוֹאִים. ' + good[0] + ': חֹמֶר אָטוּם.', svg: paneSVG(good, '🌷', 'x') }] });
  }

  // the same material in two vessels: a liquid takes the shape of the vessel
  function vesselSVG(liquid, col, tag) {
    var b = defs(lg('gl', '#ffffff', '#e6f5ff', 1) + lg('c', col[0], col[1]));
    b += ell(57, 124, 34, 5, INK, 0.13) + ell(178, 124, 54, 5, INK, 0.13);
    if (liquid) b += path('M33 60 H81 L78 117 Q78 119 76 119 H38 Q36 119 36 117 Z', U('c'), null, 0) + path('M33 60 H81', null, '#ffffff', 3, 0.7) + path('M136 90 H220 Q212 118 178 118 Q144 118 136 90 Z', U('c'), null, 0) + path('M136 90 H220', null, '#ffffff', 3, 0.7);
    else b += rect(42, 88, 30, 30, U('c'), col[1], 2, 5) + line(48, 94, 48, 106, '#fff', 3) + rect(163, 88, 30, 30, U('c'), col[1], 2, 5) + line(169, 94, 169, 106, '#fff', 3);
    b += path('M30 26 L36 118 Q36 122 40 122 H74 Q78 122 78 118 L84 26', U('gl'), '#8cc0e2', 3, 0.5) + path('M30 26 L36 118 Q36 122 40 122 H74 Q78 122 78 118 L84 26', null, '#8cc0e2', 3) + line(38, 34, 41, 80, '#fff', 4);
    b += path('M128 70 Q132 122 178 122 Q224 122 228 70', U('gl'), '#8cc0e2', 3, 0.5) + path('M128 70 Q132 122 178 122 Q224 122 228 70', null, '#8cc0e2', 3);
    return S(250, 132, b, tag);
  }
  var COLS = [['#bfe6ff', '#4aa8ff'], ['#ffd9a0', '#ff9a3d'], ['#fff3a6', '#f5c400'], ['#e7c9ff', '#b061ff'], ['#c9f2c0', '#45b86b']];
  function vessels(r, K, tip) {
    var liquid = r() < 0.5, col = K.pick(r, COLS), s = vesselSVG(liquid, col);
    return Q(r, K, { text: 'אוֹתוֹ חֹמֶר בִּשְׁנֵי כֵּלִים. הוּא מוּצָק אוֹ נוֹזֵל?', svg: s, answer: liquid ? 'נוֹזֵל' : 'מוּצָק', options: ['מוּצָק', 'נוֹזֵל'], keep: true, tip: tip,
      ex: [{ say: liquid ? 'בְּכָל כְּלִי הַצּוּרָה אַחֶרֶת. נוֹזֵל מְקַבֵּל אֶת צוּרַת הַכְּלִי.' : 'בִּשְׁנֵי הַכֵּלִים אוֹתָהּ צוּרָה. לְמוּצָק יֵשׁ צוּרָה מִשֶּׁלּוֹ.', svg: vesselSVG(liquid, col, 'x') }] });
  }
  // heating and cooling: a solid on one side, the same material as a liquid on the other
  var STUFF = [['ice', 'קֶרַח', 'מַיִם', '#9bd4ff'], ['choc', 'שׁוֹקוֹלָד קָשֶׁה', 'שׁוֹקוֹלָד נוֹזְלִי', '#7b4a2b'], ['wax', 'שַׁעֲוָה קָשָׁה', 'שַׁעֲוָה נוֹזְלִית', '#ffd08a'], ['pop', 'שַׁלְגּוֹן', 'מִיץ', '#ff9a3d'], ['butter', 'חֶמְאָה קָשָׁה', 'חֶמְאָה נוֹזְלִית', '#ffe066']];
  function solidPic(k, x, y) {
    if (k === 'ice') return rect(x - 22, y - 22, 44, 44, U('ice'), '#7cc4ee', 2.5, 8) + line(x - 12, y - 12, x - 12, y + 4, '#fff', 4);
    if (k === 'choc') return rect(x - 27, y - 19, 54, 38, U('ch'), '#4e2c16', 2.5, 5) + path('M' + (x - 9) + ' ' + (y - 19) + ' V' + (y + 19) + ' M' + (x + 9) + ' ' + (y - 19) + ' V' + (y + 19) + ' M' + (x - 27) + ' ' + y + ' H' + (x + 27), null, '#4e2c16', 2) + line(x - 21, y - 13, x - 14, y - 13, '#c08a5c', 3);
    if (k === 'wax') return line(x, y - 26, x, y - 34, INK, 2) + rect(x - 12, y - 26, 24, 50, U('wx'), '#d9a04a', 2.5, 5) + line(x - 6, y - 18, x - 6, y + 10, '#fff', 3);
    if (k === 'pop') return rect(x - 3.5, y + 16, 7, 20, '#e0ab72', '#a8703a', 1.5, 3) + rect(x - 16, y - 28, 32, 48, U('pp'), '#d96a10', 2.5, 13) + line(x - 8, y - 18, x - 8, y + 2, '#fff', 4);
    return rect(x - 26, y - 14, 52, 30, U('bt'), '#d9a800', 2.5, 5) + line(x - 19, y - 7, x - 6, y - 7, '#fff', 3);
  }
  function liquidPic(k, x, y, col) {
    if (k === 'pop') return path('M' + (x - 17) + ' ' + (y - 24) + ' L' + (x - 13) + ' ' + (y + 22) + ' Q' + (x - 13) + ' ' + (y + 26) + ' ' + (x - 9) + ' ' + (y + 26) + ' H' + (x + 9) + ' Q' + (x + 13) + ' ' + (y + 26) + ' ' + (x + 13) + ' ' + (y + 22) + ' L' + (x + 17) + ' ' + (y - 24), '#f2faff', '#8cc0e2', 3) + path('M' + (x - 15) + ' ' + (y - 8) + ' H' + (x + 15) + ' L' + (x + 12) + ' ' + (y + 22) + ' H' + (x - 12) + ' Z', col, null, 0);
    return path('M' + (x - 30) + ' ' + (y + 12) + ' Q' + (x - 34) + ' ' + (y + 2) + ' ' + (x - 14) + ' ' + (y + 2) + ' Q' + (x - 4) + ' ' + (y - 6) + ' ' + (x + 10) + ' ' + (y + 1) + ' Q' + (x + 34) + ' ' + (y - 2) + ' ' + (x + 31) + ' ' + (y + 12) + ' Q' + (x + 28) + ' ' + (y + 22) + ' ' + x + ' ' + (y + 21) + ' Q' + (x - 26) + ' ' + (y + 22) + ' ' + (x - 30) + ' ' + (y + 12) + ' Z', col, INK, 0) + ell(x - 10, y + 8, 8, 2.5, '#fff', 0.5);
  }
  function changeSVG(k, col, heat, hideEnd, hideWay, tag) {
    var b = defs(lg('ice', '#f6fcff', '#aee0ff') + lg('ch', '#9a6238', '#6a3d1f') + lg('wx', '#fff0d0', '#ffc878') + lg('pp', '#ffc27a', '#ff8a1f') + lg('bt', '#fff3a6', '#f5c400'));
    b += rect(2, 2, 246, 116, '#fff8e6', '#f0dfb6', 2, 16);
    b += heat ? solidPic(k, 52, 62) : liquidPic(k, 52, 62, col);
    b += hideEnd ? ask(198, 62) : heat ? liquidPic(k, 198, 62, col) : solidPic(k, 198, 62);
    b += arrow(98, 66, 146, 66, INK) + (hideWay ? ask(124, 36) : emo(124, 36, heat ? '🔥' : '❄️', 26));
    return S(250, 120, b, tag);
  }
  function changeEnd(r, K, tip) {
    var x = K.pick(r, STUFF), heat = r() < 0.5;
    return Q(r, K, { text: (heat ? 'מְחַמְּמִים ' + x[1] : 'מְקָרְרִים ' + x[2]) + '. מָה יִהְיֶה בַּסּוֹף?', svg: changeSVG(x[0], x[3], heat, true, false), answer: heat ? x[2] : x[1], options: [x[1], x[2]], keep: true, tip: tip,
      ex: [{ say: heat ? 'חִמּוּם הוֹפֵךְ מוּצָק לְנוֹזֵל.' : 'קֵרוּר הוֹפֵךְ נוֹזֵל לְמוּצָק.', svg: changeSVG(x[0], x[3], heat, false, false, 'x') }] });
  }
  function changeWay(r, K, tip) {
    var x = K.pick(r, STUFF), heat = r() < 0.5;
    return Q(r, K, { text: 'בַּהַתְחָלָה: ' + (heat ? x[1] : x[2]) + '. בַּסּוֹף: ' + (heat ? x[2] : x[1]) + '. מָה עָשׂוּ?', svg: changeSVG(x[0], x[3], heat, false, true), answer: heat ? 'חִמְּמוּ' : 'קֵרְרוּ', options: ['חִמְּמוּ', 'קֵרְרוּ'], keep: true, tip: tip,
      ex: [{ say: heat ? 'מוּצָק נַעֲשָׂה נוֹזֵל. זֶה קוֹרֶה בְּחִמּוּם.' : 'נוֹזֵל נַעֲשָׂה מוּצָק. זֶה קוֹרֶה בְּקֵרוּר.', svg: changeSVG(x[0], x[3], heat, false, false, 'x') }] });
  }

  // two plants that are the same, and one thing that differs: light or water
  function potSVG(cx, kind) {
    var b = '';
    if (kind === 'ok') b += path('M' + cx + ' 112 Q' + (cx - 3) + ' 84 ' + cx + ' 56', null, '#2f9e4f', 5) + ell(cx - 13, 92, 13, 6, U('lf'), 0, 25) + ell(cx + 13, 82, 13, 6, U('lf'), 0, -25) + ell(cx - 12, 70, 12, 5.5, U('lf'), 0, 25) + ell(cx + 10, 60, 11, 5, U('lf'), 0, -30) + ell(cx, 52, 6, 9, U('lf'));
    else if (kind === 'pale') b += path('M' + cx + ' 112 Q' + (cx - 6) + ' 84 ' + (cx + 12) + ' 52', null, '#d9d489', 3.5) + ell(cx - 9, 94, 9, 3.5, '#e8e4a2', 0, 20) + ell(cx + 9, 80, 9, 3.5, '#e8e4a2', 0, -30) + ell(cx - 4, 68, 8, 3, '#e8e4a2', 0, 25) + ell(cx + 15, 50, 5, 7, '#e8e4a2', 0, 30);
    else b += path('M' + cx + ' 112 Q' + (cx - 4) + ' 62 ' + (cx + 18) + ' 74 Q' + (cx + 24) + ' 78 ' + (cx + 22) + ' 90', null, '#9a8a4a', 4.5) + ell(cx + 22, 97, 5, 10, '#b08a4a', 0, 8) + ell(cx - 9, 98, 4.5, 11, '#b08a4a', 0, 18) + ell(cx + 9, 92, 4, 10, '#c29a55', 0, -14) + ell(cx - 12, 80, 4, 9, '#c29a55', 0, 30);
    b += ell(cx, 148, 26, 4, INK, 0.15) + path('M' + (cx - 22) + ' 112 H' + (cx + 22) + ' L' + (cx + 16) + ' 146 H' + (cx - 16) + ' Z', U('pt'), '#a8522a', 2.5) + rect(cx - 25, 106, 50, 10, U('pt'), '#a8522a', 2.5, 5) + line(cx - 14, 120, cx - 11, 138, '#fff', 3);
    return b;
  }
  function signPic(x, light, on) {
    var b = light ? circ(x, 26, 10, on ? GOLD : '#b9b4c6', on ? '#f5a300' : '#8f89a3', 2) + path('M' + x + ' 9 V13 M' + x + ' 39 V43 M' + (x - 17) + ' 26 H' + (x - 13) + ' M' + (x + 13) + ' 26 H' + (x + 17) + ' M' + (x - 12) + ' 14 L' + (x - 9.5) + ' 16.5 M' + (x + 12) + ' 14 L' + (x + 9.5) + ' 16.5 M' + (x - 12) + ' 38 L' + (x - 9.5) + ' 35.5 M' + (x + 12) + ' 38 L' + (x + 9.5) + ' 35.5', null, on ? '#f5a300' : '#8f89a3', 2.5)
      : path('M' + x + ' 11 Q' + (x + 12) + ' 27 ' + (x + 12) + ' 31 A12 12 0 0 1 ' + (x - 12) + ' 31 Q' + (x - 12) + ' 27 ' + x + ' 11 Z', on ? '#4aa8ff' : '#b9b4c6', on ? '#1f6fc0' : '#8f89a3', 2);
    return b + (on ? '' : path('M' + (x - 15) + ' 11 L' + (x + 15) + ' 41 M' + (x + 15) + ' 11 L' + (x - 15) + ' 41', null, RED, 4));
  }
  function potsSVG(light, flip, tag) {
    var b = defs(lg('lf', '#7ddc8c', '#2f9e4f') + lg('pt', '#f0a070', '#c96a3a')), okx = flip ? 186 : 64, badx = flip ? 64 : 186;
    b += rect(4, 4, 118, 150, flip && light ? '#6b6482' : '#fff8d6', '#e9dca6', 2, 14) + rect(128, 4, 118, 150, !flip && light ? '#6b6482' : '#fff8d6', '#e9dca6', 2, 14);
    b += signPic(okx, light, true) + signPic(badx, light, false) + potSVG(okx, 'ok') + potSVG(badx, light ? 'pale' : 'dry');
    return S(250, 158, b, tag);
  }
  function pots(r, K, tip) {
    var light = r() < 0.5, flip = r() < 0.5, t = K.ri(r, 0, 2), s = potsSVG(light, flip), ex = [{ say: light ? 'צֶמַח אֶחָד קִבֵּל אוֹר, וְהַשֵּׁנִי הָיָה בַּחֹשֶׁךְ. בְּלִי אוֹר הַצֶּמַח חִוֵּר וְחַלָּשׁ.' : 'צֶמַח אֶחָד קִבֵּל מַיִם, וְהַשֵּׁנִי לֹא. בְּלִי מַיִם הַצֶּמַח נוֹבֵל.', svg: potsSVG(light, flip, 'x') }];
    if (t === 0) return Q(r, K, { text: 'שְׁנֵי צְמָחִים זֵהִים. מָה חָסֵר לַצֶּמַח הַחַלָּשׁ?', svg: s, answer: light ? 'אוֹר' : 'מַיִם', options: ['אוֹר', 'מַיִם', 'קַרְקַע'], keep: true, tip: tip, ex: ex });
    if (t === 1) return Q(r, K, { text: 'שְׁנֵי צְמָחִים זֵהִים. אֵיזֶה צֶמַח גָּדֵל טוֹב יוֹתֵר?', svg: s, answer: flip ? 'הַיְּמָנִי' : 'הַשְּׂמָאלִי', options: ['הַיְּמָנִי', 'הַשְּׂמָאלִי'], keep: true, tip: tip, ex: ex });
    return Q(r, K, { text: 'מָה לוֹמְדִים מֵהַנִּסּוּי הַזֶּה?', svg: s, answer: light ? 'צֶמַח צָרִיךְ אוֹר' : 'צֶמַח צָרִיךְ מַיִם', options: ['צֶמַח צָרִיךְ אוֹר', 'צֶמַח צָרִיךְ מַיִם', 'צֶמַח צָרִיךְ רַעַשׁ'], keep: true, tip: tip, ex: ex });
  }

  // a bottle and the sign on it
  function signSVG(k, cx, cy, s) { // 0 a skull, 1 a flame, 2 an exclamation mark; s: half of the diagonal of the diamond
    var u = s / 21, b = path('M' + cx + ' ' + f1(cy - s) + ' L' + f1(cx + s) + ' ' + cy + ' L' + cx + ' ' + f1(cy + s) + ' L' + f1(cx - s) + ' ' + cy + ' Z', '#ffffff', RED, f1(3.5 * u));
    function X(v) { return f1(cx + v * u); } function Y(v) { return f1(cy + v * u); }
    if (k === 0) return b + circ(cx, Y(-3), 7.5 * u, INK) + rect(X(-4.5), Y(2), 9 * u, 5 * u, INK, null, 0, f1(1.5 * u)) + circ(X(-3), Y(-3.5), 2 * u, '#fff') + circ(X(3), Y(-3.5), 2 * u, '#fff') + line(X(-8), Y(8), X(8), Y(13), INK, 2.6 * u) + line(X(8), Y(8), X(-8), Y(13), INK, 2.6 * u);
    if (k === 1) return b + path('M' + X(0) + ' ' + Y(-13) + ' Q' + X(8) + ' ' + Y(-5) + ' ' + X(6) + ' ' + Y(3) + ' Q' + X(10) + ' ' + Y(1) + ' ' + X(9) + ' ' + Y(-3) + ' Q' + X(15) + ' ' + Y(7) + ' ' + X(8) + ' ' + Y(13) + ' H' + X(-8) + ' Q' + X(-13) + ' ' + Y(6) + ' ' + X(-6) + ' ' + Y(-3) + ' Q' + X(-5) + ' ' + Y(3) + ' ' + X(-2) + ' ' + Y(3) + ' Q' + X(-4) + ' ' + Y(-5) + ' ' + X(0) + ' ' + Y(-13) + ' Z', INK, INK, 1);
    return b + rect(X(-2.6), Y(-12), 5.2 * u, 16 * u, INK, null, 0, f1(2.6 * u)) + circ(cx, Y(10), 3.3 * u, INK);
  }
  var BOT = [['#ffe066', '#f5b301'], ['#9fe0ff', '#3aa0ff'], ['#c8f2b8', '#45b86b'], ['#ffc2d6', '#f0527f']];
  function bottleSVG(sign, col, tag) { // sign: 0-2 a warning, or a picture of food
    var b = defs(lg('bo', col[0], col[1], 1));
    b += ell(60, 144, 34, 5, INK, 0.14) + rect(43, 14, 34, 18, col[1], INK, 2.5, 5) + path('M40 32 H80 V46 Q94 52 94 68 V130 Q94 142 82 142 H38 Q26 142 26 130 V68 Q26 52 40 46 Z', U('bo'), INK, 2.5) + rect(33, 64, 7, 60, '#ffffff', null, 0, 3.5, 0.45);
    b += rect(36, 70, 48, 56, '#ffffff', INK, 2, 8);
    b += typeof sign === 'number' ? signSVG(sign, 60, 98, 21) : emo(60, 99, sign, 30);
    return S(120, 150, b, tag);
  }
  function bottleTF(r, K, tip) {
    var bad = r() < 0.6, sign = bad ? K.ri(r, 0, 2) : K.pick(r, ['🍊', '🥛', '💧', '🍎']), col = K.pick(r, BOT);
    return TF(r, K, { text: 'מֻתָּר לִפְתֹּחַ אֶת הַבַּקְבּוּק הַזֶּה לְבַד.', svg: bottleSVG(sign, col), tip: tip, ex: [{ say: bad ? 'יֵשׁ עָלָיו סֵמֶל אַזְהָרָה. לֹא נוֹגְעִים, וְקוֹרְאִים לִמְבֻגָּר.' : 'אֵין עָלָיו סֵמֶל אַזְהָרָה, וְיֵשׁ עָלָיו צִיּוּר שֶׁל מָזוֹן אוֹ שֶׁל מַשְׁקֶה.', svg: bottleSVG(sign, col, 'x') }] }, !bad);
  }
  var SIGN = ['רַעַל', 'נִדְלָק בְּקַלּוּת', 'זְהִירוּת'];
  function signMean(r, K, tip) {
    var k = K.ri(r, 0, 2), col = K.pick(r, BOT);
    return Q(r, K, { text: 'מָה אוֹמֵר הַסֵּמֶל שֶׁעַל הַבַּקְבּוּק?', svg: bottleSVG(k, col), answer: SIGN[k], options: SIGN.slice(), keep: true, tip: tip,
      ex: [{ say: ['גֻּלְגֹּלֶת אוֹמֶרֶת: רַעַל. אָסוּר לִטְעֹם וְאָסוּר לָגַעַת.', 'לֶהָבָה אוֹמֶרֶת: הַחֹמֶר נִדְלָק בְּקַלּוּת. מַרְחִיקִים מֵאֵשׁ.', 'סִימַן קְרִיאָה אוֹמֵר: זְהִירוּת, הַחֹמֶר יָכוֹל לְהַזִּיק.'][k], svg: bottleSVG(k, col, 'x') }] });
  }

  // teeth: 0 incisors, 1 canines, 2 molars
  var TN = ['חוֹתְכוֹת', 'נִיבִים', 'טוֹחֲנוֹת'], TONE = ['חוֹתֶכֶת', 'נִיב', 'טוֹחֶנֶת'], TJOB = ['לַחְתֹּךְ', 'לִקְרֹעַ', 'לִטְחֹן'], TCNT = [4, 2, 4];
  var TWHY = ['לַחוֹתְכוֹת קָצֶה יָשָׁר וְחַד. הֵן חוֹתְכוֹת אֶת הָאֹכֶל.', 'לַנִּיבִים קָצֶה מְחֻדָּד. הֵם קוֹרְעִים אֶת הָאֹכֶל.', 'לַטּוֹחֲנוֹת מִשְׁטָח רָחָב. הֵן טוֹחֲנוֹת אֶת הָאֹכֶל.'];
  function topTooth(k, hi) {
    var f = hi ? U('hi') : U('tw'), s = hi ? '#e08a00' : '#93a1b5', w = hi ? 3 : 2;
    if (k === 0) return rect(-9.5, -7.5, 19, 15, f, s, w, 5);
    if (k === 1) return path('M-8.5 0 Q-8.5 -8 0 -10.5 Q8.5 -8 8.5 0 Q8.5 8 0 10.5 Q-8.5 8 -8.5 0 Z', f, s, w) + circ(0, 0, 2, s);
    return rect(-12.5, -12.5, 25, 25, f, s, w, 8) + path('M-5 0 H5 M0 -5 V5', null, s, 2);
  }
  function jawSVG(up, hi, tag) { // a child's jaw from above: ten milk teeth
    var b = defs(lg('tw', '#ffffff', '#dde6f0') + lg('hi', '#fff3b0', '#ffc83d')), cx = 120, cy = up ? 134 : 16, sg = up ? -1 : 1, d = '', i, th, x, y, k, a;
    for (i = 0; i <= 24; i++) { th = (8 + i * 164 / 24) * Math.PI / 180; d += (i ? ' L' : 'M') + f1(cx + 86 * Math.cos(th)) + ' ' + f1(cy + sg * 100 * Math.sin(th)); }
    b += path(d, null, '#f47c95', 46) + path(d, null, GUM, 40) + path(d, null, '#ffc0cd', 4, 0.6);
    for (i = 0; i < 10; i++) {
      k = i < 2 || i > 7 ? 2 : i === 2 || i === 7 ? 1 : 0;
      th = [14, 31, 47, 60, 77, 103, 120, 133, 149, 166][i] * Math.PI / 180; x = cx + 86 * Math.cos(th); y = cy + sg * 100 * Math.sin(th);
      a = Math.atan2(sg * 100 * Math.cos(th), -86 * Math.sin(th)) * 180 / Math.PI;
      b += '<g transform="translate(' + f1(x) + ' ' + f1(y) + ') rotate(' + f1(a) + ')">' + topTooth(k, k === hi) + '</g>';
    }
    b += txt(cx, up ? 100 : 50, up ? 'לֶסֶת עֶלְיוֹנָה' : 'לֶסֶת תַּחְתּוֹנָה', 15, '#8a7aa8');
    return S(240, 150, b, tag);
  }
  function jawName(r, K, tip) {
    var up = r() < 0.5, k = K.ri(r, 0, 2);
    return Q(r, K, { text: 'אֵילוּ שִׁנַּיִם צְבוּעוֹת בְּצָהֹב?', svg: jawSVG(up, k), answer: TN[k], options: TN.slice(), keep: true, tip: tip, ex: [{ say: TWHY[k], svg: jawSVG(up, k, 'x') }] });
  }
  function jawCount(r, K, tip) {
    var up = r() < 0.5, k = K.ri(r, 0, 2);
    return Q(r, K, { text: 'כַּמָּה ' + TN[k] + ' יֵשׁ בַּלֶּסֶת הַזֹּאת?', svg: jawSVG(up, -1), answer: TCNT[k], options: [2, 4, 6, 10], keep: true, tip: tip, ex: [{ say: 'צָבַעְנוּ אֶת הַ' + TN[k] + ' בְּצָהֹב. סוֹפְרִים: ' + TCNT[k] + '.', svg: jawSVG(up, k, 'x') }] });
  }
  function sideSVG(k, tag) { // one tooth from the side: the crown above the gum, the root inside it
    var b = defs(lg('tw', '#ffffff', '#dde6f0') + lg('rt', '#fff1cf', '#ecd29c')), c, rt;
    if (k === 0) { c = 'M29 14 H61 Q64 44 56 58 H34 Q26 44 29 14 Z'; rt = 'M35 56 Q37 88 45 100 Q53 88 55 56 Z'; }
    else if (k === 1) { c = 'M45 6 L60 34 Q62 50 56 58 H34 Q28 50 30 34 Z'; rt = 'M35 56 Q36 92 45 106 Q54 92 55 56 Z'; }
    else { c = 'M19 30 Q24 14 31 25 Q38 14 45 25 Q52 14 59 25 Q66 14 71 30 Q74 50 66 58 H24 Q16 50 19 30 Z'; rt = 'M25 56 Q25 86 32 100 Q38 86 41 64 Q45 58 49 64 Q52 86 58 100 Q65 86 65 56 Z'; }
    b += path(rt, U('rt'), '#c9b48a', 2.5) + rect(4, 60, 82, 48, GUM, '#f47c95', 2, 12, 0.6) + path(c, U('tw'), '#93a1b5', 2.5) + ell(k === 2 ? 30 : 38, 34, 3, 8, '#ffffff', 0.9, 8);
    return S(90, 112, b, tag);
  }
  function toothName(r, K, tip) {
    var k = K.ri(r, 0, 2), job = r() < 0.5;
    return Q(r, K, { text: job ? 'מָה הַתַּפְקִיד שֶׁל הַשֵּׁן הַזֹּאת?' : 'אֵיזוֹ שֵׁן זֹאת?', svg: sideSVG(k), answer: job ? TJOB[k] : TONE[k], options: job ? TJOB.slice() : TONE.slice(), keep: true, tip: tip, ex: [{ say: TWHY[k], svg: sideSVG(k, 'x') }] });
  }
  function toothPick(r, K, tip) {
    var k = K.ri(r, 0, 2), o = { text: 'אֵיזוֹ שֵׁן מַתְאִימָה ' + TJOB[k] + ' אֶת הָאֹכֶל?', answer: TONE[k], options: TONE.slice(), keep: true, optHtml: {}, tip: tip, ex: [{ say: TWHY[k], svg: sideSVG(k, 'x') }] };
    TONE.forEach(function (n, i) { o.optHtml[n] = sideSVG(i, 'o'); });
    return Q(r, K, o);
  }
  // a tooth cut in two. hi: 0 the crown, 1 the root, 2 the hard coat, 3 the pulp
  var PART = ['כּוֹתֶרֶת', 'שֹׁרֶשׁ', 'צִפּוּי קָשֶׁה', 'מוֹךְ הַשֵּׁן'], PJOB = ['לִנְגֹּס וְלִלְעֹס', 'לְהַחֲזִיק אֶת הַשֵּׁן', 'לְהָגֵן עַל הַשֵּׁן', 'לְהָזִין אֶת הַשֵּׁן וּלְהַרְגִּישׁ'];
  var PWHY = ['הַכּוֹתֶרֶת הִיא הַחֵלֶק שֶׁרוֹאִים בַּפֶּה. בָּהּ נוֹגְסִים וְלוֹעֲסִים.', 'הַשֹּׁרֶשׁ נִמְצָא בְּתוֹךְ הַלֶּסֶת, מִתַּחַת לַחֲנִיכַיִם, וּמַחֲזִיק אֶת הַשֵּׁן.', 'הַצִּפּוּי הַקָּשֶׁה עוֹטֵף אֶת הַכּוֹתֶרֶת וּמֵגֵן עָלֶיהָ.', 'בְּמוֹךְ הַשֵּׁן יֵשׁ כְּלֵי דָּם וַעֲצַבִּים.'];
  function cutSVG(hi, tag) {
    var b = defs(lg('en', '#ffffff', '#e3ebf4') + lg('dn', '#fff1cf', '#f3d99a'));
    b += rect(6, 100, 208, 64, '#ffe9d6', '#f3cfb0', 2, 12) + path('M82 86 Q80 130 92 158 Q102 134 108 104 Q120 92 132 104 Q138 134 148 158 Q160 130 158 86 Z', U('dn'), hi === 1 ? RED : '#d9b978', hi === 1 ? 4 : 2.5);
    b += path('M6 96 Q44 78 80 88 L84 118 Q46 108 6 122 Z', GUM, '#f47c95', 2) + path('M214 96 Q190 78 160 88 L156 118 Q190 108 214 122 Z', GUM, '#f47c95', 2);
    b += path('M72 46 Q80 14 96 30 Q108 12 120 28 Q132 12 144 30 Q160 14 168 46 Q172 76 160 88 H80 Q68 76 72 46 Z', U('en'), hi === 2 ? RED : '#93a1b5', hi === 2 ? 5 : 2.5);
    b += path('M83 51 Q89 32 98 43 Q109 29 120 41 Q131 29 142 43 Q151 32 157 51 Q159 74 153 88 H87 Q81 74 83 51 Z', U('dn'), '#e3c88c', 1.5);
    b += path('M100 60 Q120 48 140 60 Q144 78 138 94 Q144 124 148 146 Q140 126 132 102 Q120 90 108 102 Q100 126 92 146 Q96 124 102 94 Q96 78 100 60 Z', '#ff8fa6', hi === 3 ? RED : '#e0577a', hi === 3 ? 4 : 2) + path('M114 62 Q110 92 98 138', null, '#e11d48', 1.6) + path('M126 62 Q130 92 142 138', null, '#3a6fe0', 1.6);
    if (hi === 0) b += path('M186 20 H194 V86 H186', null, RED, 3.5) + ask(222, 53);
    else if (hi === 1) b += path('M186 94 H194 V158 H186', null, RED, 3.5) + ask(222, 126);
    else if (hi === 2) b += line(208, 32, 170, 38, RED, 3.5) + ask(222, 30);
    else b += line(208, 74, 132, 74, RED, 3.5) + ask(222, 74);
    return S(240, 170, b, tag);
  }
  function cutName(r, K, tip) {
    var k = K.ri(r, 0, 3), job = r() < 0.4;
    return Q(r, K, { text: job ? 'מָה הַתַּפְקִיד שֶׁל הַחֵלֶק הַמְּסֻמָּן?' : 'אֵיזֶה חֵלֶק שֶׁל הַשֵּׁן מְסֻמָּן?', svg: cutSVG(k), answer: job ? PJOB[k] : PART[k], options: job ? PJOB.slice() : PART.slice(), keep: true, tip: tip, ex: [{ say: PWHY[k], svg: cutSVG(k, 'x') }] });
  }
  function cutPick(r, K, tip) {
    var k = K.ri(r, 0, 3);
    return Q(r, K, { text: 'אֵיזֶה חֵלֶק שֶׁל הַשֵּׁן עוֹזֵר ' + PJOB[k] + '?', answer: PART[k], options: PART.slice(), keep: true, tip: tip, ex: [{ say: PWHY[k], svg: cutSVG(k, 'x') }] });
  }
  // a week of brushing: one day with both, one day with none
  function brushing(r, K, tip) {
    var D = ['רִאשׁוֹן', 'שֵׁנִי', 'שְׁלִישִׁי', 'רְבִיעִי'], V = K.shuffle(r, [[1, 1], [0, 0], [1, 0], [0, 1]]), W = [96, 74, 74], rows = [['הַיּוֹם', 'בֹּקֶר', 'עֶרֶב']], t = K.ri(r, 0, 2), both, none;
    V.forEach(function (v, i) { rows.push([D[i], v[0] ? YES : NO, v[1] ? YES : NO]); if (v[0] && v[1]) both = i; if (!v[0] && !v[1]) none = i; });
    if (t === 0) return Q(r, K, { text: 'בְּאֵיזֶה יוֹם צִחְצְחוּ שִׁנַּיִם גַּם בַּבֹּקֶר וְגַם בָּעֶרֶב?', svg: T(rows, W), answer: D[both], options: D.slice(), keep: true, tip: tip, ex: [{ say: 'מְחַפְּשִׂים שׁוּרָה שֶׁיֵּשׁ בָּהּ פַּעֲמַיִם "כֵּן".', svg: T(rows, W, [(both + 1) + ',1', (both + 1) + ',2']) }] });
    if (t === 1) return Q(r, K, { text: 'בְּאֵיזֶה יוֹם לֹא צִחְצְחוּ שִׁנַּיִם בִּכְלָל?', svg: T(rows, W), answer: D[none], options: D.slice(), keep: true, tip: tip, ex: [{ say: 'מְחַפְּשִׂים שׁוּרָה שֶׁיֵּשׁ בָּהּ פַּעֲמַיִם "לֹא".', svg: T(rows, W, [(none + 1) + ',1', (none + 1) + ',2']) }] });
    return Q(r, K, { text: 'בְּאֵיזֶה יוֹם שָׁמְרוּ עַל הַשִּׁנַּיִם הֲכִי טוֹב?', svg: T(rows, W), answer: D[both], options: D.slice(), keep: true, tip: tip, ex: [{ say: 'הֲכִי טוֹב לְצַחְצֵחַ פַּעֲמַיִם בְּיוֹם: בַּבֹּקֶר וּבָעֶרֶב.', svg: T(rows, W, [(both + 1) + ',1', (both + 1) + ',2']) }] });
  }
  // ---------- lists for sorting ----------
  var ALIVE = [['חָתוּל:', '🐈', 0], ['עֵץ:', '🌳', 0], ['פֶּרַח:', '🌷', 0], ['נְמָלָה:', '🐜', 0], ['דָּג:', '🐟', 0], ['פִּטְרִיָּה:', '🍄', 0], ['צִפּוֹר:', '🐦', 0], ['חִלָּזוֹן:', '🐌', 0], ['פַּרְפַּר:', '🦋', 0], ['קַקְטוּס:', '🌵', 0], ['נֶבֶט:', '🌱', 0], ['דְּבוֹרָה:', '🐝', 0],
    ['אֶבֶן:', '', 1], ['טִפַּת מַיִם:', '💧', 1], ['שֶׁמֶשׁ:', '☀️', 1], ['עָנָן:', '☁️', 1], ['מְכוֹנִית:', '🚗', 1], ['כַּדּוּר:', '⚽', 1], ['דֻּבִּי צַעֲצוּעַ:', '🧸', 1], ['רוֹבּוֹט:', '🤖', 1], ['אוֹפַנַּיִם:', '🚲', 1], ['סֵפֶר:', '📕', 1], ['בַּיִת:', '🏠', 1], ['חוֹל:', '', 1]];
  var aliveSort = sorting('חַי אוֹ דּוֹמֵם?', ALIVE, ['חַי', 'דּוֹמֵם'], ['זֶה יְצוּר חַי: הוּא נוֹשֵׁם, נִזּוֹן, גָּדֵל וּמִתְרַבֶּה.', 'זֶה דּוֹמֵם: הוּא לֹא נוֹשֵׁם, לֹא נִזּוֹן, לֹא גָּדֵל וְלֹא מִתְרַבֶּה.']);
  var aliveOne = oneOf('מִי כָּאן יְצוּר חַי?', ALIVE, 0, 'מְחַפְּשִׂים מִי נוֹשֵׁם, נִזּוֹן, גָּדֵל וּמִתְרַבֶּה.');
  var deadOne = oneOf('מָה כָּאן דּוֹמֵם?', ALIVE, 1, 'מְחַפְּשִׂים מָה לֹא נוֹשֵׁם, לֹא נִזּוֹן וְלֹא גָּדֵל.');
  var envSort = sorting('סְבִיבָה טִבְעִית אוֹ מְלָאכוּתִית?', [['חֹרֶשׁ:', '🌳', 0], ['נַחַל:', '', 0], ['חוֹף יָם:', '🏖️', 0], ['יָם:', '🌊', 0], ['מִדְבָּר:', '🏜️', 0], ['מְעָרָה:', '', 0], ['שְׁלוּלִית חֹרֶף:', '', 0], ['הַר:', '⛰️', 0],
    ['אַקְוַרְיוּם:', '🐠', 1], ['גִּנָּה:', '🌻', 1], ['חֲמָמָה:', '', 1], ['שָׂדֶה חַקְלָאִי:', '🌾', 1], ['פַּרְדֵּס:', '🍊', 1], ['בְּרֵכַת דָּגִים:', '', 1], ['רֶפֶת:', '🐄', 1], ['לוּל:', '🐔', 1], ['גַּן חַיּוֹת:', '', 1], ['עָצִיץ:', '', 1]],
    ['טִבְעִית', 'מְלָאכוּתִית'], ['זֹאת סְבִיבָה טִבְעִית: הִיא נוֹצְרָה בַּטֶּבַע, בְּלִי הָאָדָם.', 'זֹאת סְבִיבָה מְלָאכוּתִית: הָאָדָם בָּנָה אוֹתָהּ וּמְטַפֵּל בָּהּ.']);
  var yardPicto = picto('יְלָדִים סָפְרוּ בַּעֲלֵי חַיִּים בֶּחָצֵר.', [['🐜', 'נְמָלִים'], ['🐦', 'צִפּוֹרִים'], ['🦋', 'פַּרְפָּרִים'], ['🐌', 'חֶלְזוֹנוֹת'], ['🐝', 'דְּבוֹרִים'], ['🐞', 'חִפּוּשִׁיּוֹת'], ['🐈', 'חֲתוּלִים']]);
  var DAYN = [['פַּרְפָּרִים:', '🦋', 0], ['עֵיטִים:', '🦅', 0], ['סְנָאִים:', '🐿️', 0], ['תַּרְנְגוֹלִים:', '🐓', 0], ['דְּרוֹרִים:', '🐦', 0], ['יַנְשׁוּפִים:', '🦉', 1], ['עֲטַלֵּפִים:', '🦇', 1], ['קִפּוֹדִים:', '🦔', 1], ['עָשִׁים:', '', 1], ['דָּרְבָּנִים:', '', 1]];
  var dayNight = sorting('פְּעִילֵי יוֹם אוֹ פְּעִילֵי לַיְלָה?', DAYN, ['פְּעִילֵי יוֹם', 'פְּעִילֵי לַיְלָה'], ['הֵם עֵרִים בַּיּוֹם וִישֵׁנִים בַּלַּיְלָה.', 'הֵם יְשֵׁנִים בַּיּוֹם וְיוֹצְאִים בַּלַּיְלָה.']);
  var nightOne = oneOf('מִי פָּעִיל בַּלַּיְלָה?', [['יַנְשׁוּף', '🦉', 1], ['עֲטַלֵּף', '🦇', 1], ['קִפּוֹד', '🦔', 1], ['פַּרְפַּר', '🦋', 0], ['עַיִט', '🦅', 0], ['סְנָאִי', '🐿️', 0], ['תַּרְנְגוֹל', '🐓', 0], ['דְּבוֹרָה', '🐝', 0]], 1, 'פְּעִילֵי לַיְלָה יְשֵׁנִים בַּיּוֹם וְיוֹצְאִים לְחַפֵּשׂ מָזוֹן בַּלַּיְלָה.');
  var WATER = [['דָּגִים:', '🐟', 0], ['דּוֹלְפִינִים:', '🐬', 0], ['תְּמָנוּנִים:', '🐙', 0], ['לִוְיְתָנִים:', '🐋', 0], ['כְּרִישִׁים:', '🦈', 0], ['גְּמַלִּים:', '🐪', 1], ['חֲתוּלִים:', '🐈', 1], ['אֲרָיוֹת:', '🦁', 1], ['קִפּוֹדִים:', '🦔', 1], ['סוּסִים:', '🐴', 1], ['פִּילִים:', '🐘', 1]];
  var waterLand = sorting('אֵיפֹה הֵם חַיִּים?', WATER, ['בַּמַּיִם', 'בַּיַּבָּשָׁה'], ['הֵם חַיִּים בַּמַּיִם וְשׂוֹחִים בָּהֶם.', 'הֵם חַיִּים בַּיַּבָּשָׁה וְהוֹלְכִים עָלֶיהָ.']);
  var DIET = [['פָּרוֹת:', '🐄', 0], ['כְּבָשִׂים:', '🐑', 0], ['אַרְנָבִים:', '🐇', 0], ['גִּ׳ירָפוֹת:', '🦒', 0], ['פִּילִים:', '🐘', 0], ['סוּסִים:', '🐴', 0], ['זֶבְּרוֹת:', '🦓', 0],
    ['אֲרָיוֹת:', '🦁', 1], ['נְמֵרִים:', '🐯', 1], ['כְּרִישִׁים:', '🦈', 1], ['עֵיטִים:', '🦅', 1], ['תַּנִּינִים:', '🐊', 1], ['זְאֵבִים:', '🐺', 1], ['יַנְשׁוּפִים:', '🦉', 1],
    ['דֻּבִּים חוּמִים:', '🐻', 2], ['חֲזִירִים:', '🐷', 2], ['תַּרְנְגוֹלוֹת:', '🐔', 2], ['עַכְבָּרִים:', '🐭', 2], ['עוֹרְבִים:', '', 2], ['בְּנֵי אָדָם:', '', 2]];
  var diet = sorting('מָה הֵם אוֹכְלִים?', DIET, ['צְמָחִים', 'בָּשָׂר', 'גַּם וְגַם'], ['הֵם אוֹכְלֵי צְמָחִים: עֵשֶׂב, עָלִים וּפֵרוֹת.', 'הֵם אוֹכְלֵי בָּשָׂר: הֵם צָדִים בַּעֲלֵי חַיִּים אֲחֵרִים.', 'הֵם אוֹכְלֵי כֹּל: גַּם צְמָחִים וְגַם בָּשָׂר.']);
  var farm = scene('אֵיפֹה מְגַדְּלִים אוֹתָם?', [['פָּרוֹת.', 'בָּרֶפֶת', '🐄'], ['תַּרְנְגוֹלוֹת.', 'בַּלּוּל', '🐔'], ['דְּבוֹרִים.', 'בַּכַּוֶּרֶת', '🐝'], ['דָּגִים.', 'בִּבְרֵכַת דָּגִים', '🐟'], ['עַגְבָנִיּוֹת.', 'בַּחֲמָמָה', '🍅'], ['תַּפּוּזִים.', 'בַּפַּרְדֵּס', '🍊'], ['תַּפּוּחִים.', 'בַּמַּטָּע', '🍎'], ['חִטָּה.', 'בַּשָּׂדֶה', '🌾']],
    ['בָּרֶפֶת', 'בַּלּוּל', 'בַּכַּוֶּרֶת', 'בִּבְרֵכַת דָּגִים', 'בַּחֲמָמָה', 'בַּפַּרְדֵּס', 'בַּמַּטָּע', 'בַּשָּׂדֶה'], 'הָאָדָם בּוֹנֶה סְבִיבָה מְלָאכוּתִית לְכָל גִּדּוּל, וְדוֹאֵג בָּהּ לַמַּיִם, לַמָּזוֹן וְלַמַּחֲסֶה.');
  var nature = sorting('שׁוֹמֵר עַל הַטֶּבַע אוֹ מַזִּיק לוֹ?', [['לִקְטֹף פִּרְחֵי בָּר:', '', 1], ['לְהַשְׁאִיר אַשְׁפָּה בַּיַּעַר:', '', 1], ['לְהַבְהִיל צִפּוֹר בַּקֵּן:', '', 1], ['לִשְׁבֹּר עֲנָפִים:', '', 1], ['לִרְדֹּף אַחֲרֵי חָתוּל:', '', 1], ['לָקַחַת צָב מֵהַשָּׂדֶה הַבַּיְתָה:', '', 1],
    ['לֶאֱסֹף אַשְׁפָּה לַפַּח:', '', 0], ['לְהַשְׁקוֹת עֵץ צָעִיר:', '', 0], ['לָשִׂים מַיִם לַצִּפּוֹרִים:', '', 0], ['לְהִסְתַּכֵּל עַל פֶּרַח בְּלִי לִקְטֹף:', '', 0], ['לְהַחְזִיר אֶבֶן לַמָּקוֹם:', '', 0], ['לִשְׁתֹּל שָׁתִיל:', '', 0]],
    ['שׁוֹמֵר', 'מַזִּיק'], ['כָּךְ שׁוֹמְרִים עַל הַצְּמָחִים וְעַל בַּעֲלֵי הַחַיִּים.', 'זֶה פּוֹגֵעַ בַּצְּמָחִים אוֹ בְּבַעֲלֵי הַחַיִּים. לֹא עוֹשִׂים אֶת זֶה.']);
  var LIFE = ['נְשִׁימָה', 'הֲזָנָה', 'גְּדִילָה', 'רְבִיָּה', 'תְּנוּעָה', 'הַפְרָשָׁה', 'תִּקְשֹׁרֶת'];
  var lifeSign = scene('אֵיזֶה מְאַפְיֵן חַיִּים זֶה?', [['הַלִּוְיָתָן לוֹקֵחַ אֲוִיר מֵעַל הַמַּיִם.', 'נְשִׁימָה', '🐋'], ['הַכֶּלֶב מִתְנַשֵּׁף אַחֲרֵי רִיצָה.', 'נְשִׁימָה', '🐕'], ['הַגּוּר יוֹנֵק חָלָב.', 'הֲזָנָה', '🐕'], ['הַפָּרָה אוֹכֶלֶת עֵשֶׂב.', 'הֲזָנָה', '🐄'], ['הַזַּחַל מְכַרְסֵם עָלֶה.', 'הֲזָנָה', '🐛'],
    ['הָאֶפְרוֹחַ נַעֲשָׂה תַּרְנְגֹלֶת.', 'גְּדִילָה', '🐥'], ['הַנֶּבֶט נַעֲשָׂה עֵץ גָּבוֹהַּ.', 'גְּדִילָה', '🌱'], ['הַתִּינוֹק נַעֲשָׂה יֶלֶד.', 'גְּדִילָה', '👶'], ['הַחֲתוּלָה מַמְלִיטָה גּוּרִים.', 'רְבִיָּה', '🐈'], ['הַצִּפּוֹר מְטִילָה בֵּיצִים.', 'רְבִיָּה', '🐦'], ['הַפֶּרַח עוֹשֶׂה זְרָעִים.', 'רְבִיָּה', '🌻'],
    ['הַצְּפַרְדֵּעַ קוֹפֶצֶת.', 'תְּנוּעָה', '🐸'], ['הַדָּג שׂוֹחֶה.', 'תְּנוּעָה', '🐟'], ['הַחַמָּנִית פּוֹנָה אֶל הַשֶּׁמֶשׁ.', 'תְּנוּעָה', '🌻'], ['הַכֶּלֶב עוֹשֶׂה פִּיפִּי.', 'הַפְרָשָׁה', '🐕'], ['הַפָּרָה עוֹשָׂה צְרָכִים.', 'הַפְרָשָׁה', '🐄'],
    ['הַכֶּלֶב נוֹבֵחַ לְכֶלֶב אַחֵר.', 'תִּקְשֹׁרֶת', '🐕'], ['הַצִּפּוֹר שָׁרָה לְצִפּוֹר אַחֶרֶת.', 'תִּקְשֹׁרֶת', '🐦'], ['הַגּוּר מְיַלֵּל לְאִמּוֹ.', 'תִּקְשֹׁרֶת', '🐈']], LIFE,
    { 'נְשִׁימָה': 'נְשִׁימָה: הַיְּצוּר מַכְנִיס אֲוִיר לַגּוּף.', 'הֲזָנָה': 'הֲזָנָה: הַיְּצוּר אוֹכֵל כְּדֵי לִחְיוֹת וְלִגְדֹּל.', 'גְּדִילָה': 'גְּדִילָה: הַיְּצוּר גָּדֵל וּמִשְׁתַּנֶּה.', 'רְבִיָּה': 'רְבִיָּה: הַיְּצוּר מֵבִיא צֶאֱצָאִים.', 'תְּנוּעָה': 'תְּנוּעָה: הַיְּצוּר זָז.', 'הַפְרָשָׁה': 'הַפְרָשָׁה: הַגּוּף מוֹצִיא פְּסֹלֶת.', 'תִּקְשֹׁרֶת': 'תִּקְשֹׁרֶת: הַיְּצוּר מַעֲבִיר מֵידָע לִיצוּר אַחֵר.' });
  var YOUNG = ['גּוּר', 'אֶפְרוֹחַ', 'עֵגֶל', 'טָלֶה', 'גְּדִי', 'סְיָח', 'רֹאשָׁן', 'זַחַל'];
  var young = scene('אֵיךְ קוֹרְאִים לַצֶּאֱצָא?', [['כַּלְבָּה.', 'גּוּר', '🐕'], ['תַּרְנְגֹלֶת.', 'אֶפְרוֹחַ', '🐔'], ['פָּרָה.', 'עֵגֶל', '🐄'], ['כִּבְשָׂה.', 'טָלֶה', '🐑'], ['עֵז.', 'גְּדִי', '🐐'], ['סוּסָה.', 'סְיָח', '🐴'], ['צְפַרְדֵּעַ.', 'רֹאשָׁן', '🐸'], ['פַּרְפַּר.', 'זַחַל', '🦋']], YOUNG, 'לְכָל בַּעַל חַיִּים יֵשׁ צֶאֱצָא שֶׁגָּדֵל וְנַעֲשֶׂה דּוֹמֶה לְהוֹרָיו.');
  var born = sorting('אֵיךְ הוּא בָּא לָעוֹלָם?', [['הַצֶּאֱצָא שֶׁל תַּרְנְגֹלֶת:', '🐔', 0], ['הַצֶּאֱצָא שֶׁל צָב:', '🐢', 0], ['הַצֶּאֱצָא שֶׁל דַּג זָהָב:', '🐠', 0], ['הַצֶּאֱצָא שֶׁל צְפַרְדֵּעַ:', '🐸', 0], ['הַצֶּאֱצָא שֶׁל פַּרְפַּר:', '🦋', 0], ['הַצֶּאֱצָא שֶׁל תַּנִּין:', '🐊', 0], ['הַצֶּאֱצָא שֶׁל פִּינְגְּוִין:', '🐧', 0], ['הַצֶּאֱצָא שֶׁל יוֹנָה:', '🕊️', 0],
    ['הַצֶּאֱצָא שֶׁל כֶּלֶב:', '🐕', 1], ['הַצֶּאֱצָא שֶׁל חָתוּל:', '🐈', 1], ['הַצֶּאֱצָא שֶׁל פָּרָה:', '🐄', 1], ['הַצֶּאֱצָא שֶׁל דּוֹלְפִין:', '🐬', 1], ['הַצֶּאֱצָא שֶׁל עֲטַלֵּף:', '🦇', 1], ['הַצֶּאֱצָא שֶׁל פִּיל:', '🐘', 1], ['הַצֶּאֱצָא שֶׁל סוּס:', '🐴', 1]],
    ['בּוֹקֵעַ מִבֵּיצָה', 'נוֹלָד מֵאִמּוֹ'], ['הָאֵם מְטִילָה בֵּיצָה, וְהַצֶּאֱצָא בּוֹקֵעַ מִמֶּנָּה.', 'הַצֶּאֱצָא גָּדֵל בְּבֶטֶן הָאֵם, וְנוֹלָד.']);
  var comm = sorting('בְּאֵיזוֹ דֶּרֶךְ עוֹבֵר הַמֵּידָע?', [['הַכֶּלֶב מְכַשְׁכֵּשׁ בַּזָּנָב.', '🐕', 3], ['הַדְּבוֹרָה רוֹקֶדֶת וּמַרְאָה אֵיפֹה הַפְּרָחִים.', '🐝', 3], ['הַגּוֹרִילָה מַכָּה עַל הֶחָזֶה.', '🦍', 3], ['הֶחָתוּל מְקַשֵּׁת אֶת הַגַּב.', '🐈', 3],
    ['הַצִּפּוֹר שָׁרָה.', '🐦', 0], ['הַתַּרְנְגוֹל קוֹרֵא בַּבֹּקֶר.', '🐓', 0], ['הַזְּאֵב מְיַלֵּל.', '🐺', 0], ['הַצְּפַרְדֵּעַ מְקַרְקֶרֶת.', '🐸', 0],
    ['הַנְּמָלִים הוֹלְכוֹת בִּשְׁבִיל שֶׁל רֵיחַ.', '🐜', 2], ['הַכֶּלֶב מְסַמֵּן עֵץ בְּשֶׁתֶן.', '🐕', 2], ['הֶחָתוּל מִתְחַכֵּךְ בְּרָהִיט וּמַשְׁאִיר עָלָיו רֵיחַ.', '🐈', 2],
    ['לַטַּוָּס זָנָב בִּצְבָעִים בּוֹלְטִים.', '🦚', 1], ['לַצִּרְעָה פַּסִּים בְּצָהֹב וּבְשָׁחֹר.', '', 1], ['לְפָרַת מֹשֶׁה רַבֵּנוּ גַּב אָדֹם בּוֹלֵט.', '🐞', 1]],
    ['קוֹל', 'צֶבַע', 'רֵיחַ', 'תְּנוּעַת גּוּף'], ['זֶה קוֹל. בַּעֲלֵי חַיִּים אֲחֵרִים שׁוֹמְעִים אוֹתוֹ.', 'זֶה צֶבַע. בַּעֲלֵי חַיִּים אֲחֵרִים רוֹאִים אוֹתוֹ.', 'זֶה רֵיחַ. בַּעֲלֵי חַיִּים אֲחֵרִים מְרִיחִים אוֹתוֹ.', 'זֹאת תְּנוּעַת גּוּף. בַּעֲלֵי חַיִּים אֲחֵרִים רוֹאִים אוֹתָהּ.']);
  var WHY = ['לְהַזְהִיר מִסַּכָּנָה', 'לִמְצֹא מָזוֹן', 'לִמְצֹא בֶּן זוּג', 'לִשְׁמֹר עַל הַמָּקוֹם'];
  var commWhy = scene('בִּשְׁבִיל מָה?', [['צִפּוֹר רוֹאָה חָתוּל וְצוֹוַחַת בְּקוֹל.', WHY[0], '🐦'], ['סוּרִיקָטָה שׁוֹמֶרֶת רוֹאָה עַיִט וְקוֹרֵאת.', WHY[0], ''], ['דְּבוֹרָה רוֹקֶדֶת לִפְנֵי הַדְּבוֹרִים בַּכַּוֶּרֶת.', WHY[1], '🐝'], ['נְמָלָה מַשְׁאִירָה שְׁבִיל רֵיחַ אֶל פֵּרוּר.', WHY[1], '🐜'],
    ['צְפַרְדֵּעַ זָכָר מְקַרְקֵר בָּאָבִיב.', WHY[2], '🐸'], ['טַוָּס פּוֹרֵשׂ זָנָב מוּל טַוָּסָה.', WHY[2], '🦚'], ['כֶּלֶב נוֹבֵחַ עַל כֶּלֶב זָר שֶׁנִּכְנָס לֶחָצֵר שֶׁלּוֹ.', WHY[3], '🐕'], ['חָתוּל מַשְׁאִיר רֵיחַ בֶּחָצֵר שֶׁלּוֹ.', WHY[3], '🐈']], WHY,
    'תִּקְשֹׁרֶת עוֹזֶרֶת לְבַעֲלֵי חַיִּים: לְהִזָּהֵר מִסַּכָּנָה, לִמְצֹא מָזוֹן, לִמְצֹא בֶּן זוּג וְלִשְׁמֹר עַל הַמָּקוֹם שֶׁלָּהֶם.');
  var NEED = ['מַיִם', 'מָזוֹן', 'אֲוִיר', 'הֲגָנָה', 'חֹם מַתְאִים'];
  var needs = scene('אֵיזֶה צֹרֶךְ זֶה?', [['הַחִלָּזוֹן נִכְנָס לַקּוֹנְכִיָּה שֶׁלּוֹ.', 'הֲגָנָה', '🐌'], ['הַצָּב נִכְנָס לַשִּׁרְיוֹן.', 'הֲגָנָה', '🐢'], ['הַקִּפּוֹד מִתְכַּדֵּר לְכַדּוּר שֶׁל קוֹצִים.', 'הֲגָנָה', '🦔'], ['הָאַרְנָב בּוֹרֵחַ לַמְּחִלָּה.', 'הֲגָנָה', '🐇'],
    ['הַלְּטָאָה שׁוֹכֶבֶת עַל סֶלַע בַּשֶּׁמֶשׁ.', 'חֹם מַתְאִים', '🦎'], ['הַכֶּלֶב שׁוֹכֵב בַּצֵּל בְּיוֹם חַם.', 'חֹם מַתְאִים', '🐕'], ['הַפִּיל הוֹלֵךְ רָחוֹק אֶל הַנָּהָר לִשְׁתּוֹת.', 'מַיִם', '🐘'], ['הַגָּמָל שׁוֹתֶה הַרְבֵּה בְּבַת אַחַת.', 'מַיִם', '🐪'],
    ['הָאַרְיֵה צָד זֶבְּרָה.', 'מָזוֹן', '🦁'], ['הַסְּנָאִי אוֹסֵף אֱגוֹזִים.', 'מָזוֹן', '🐿️'], ['הַדְּבוֹרָה עָפָה מִפֶּרַח לְפֶרַח.', 'מָזוֹן', '🐝'], ['הַדּוֹלְפִין עוֹלֶה מֵעַל הַמַּיִם לִנְשֹׁם.', 'אֲוִיר', '🐬'], ['הַלִּוְיָתָן עוֹלֶה אֶל פְּנֵי הַיָּם לִנְשֹׁם.', 'אֲוִיר', '🐋']], NEED,
    { 'מַיִם': 'כָּל יְצוּר חַי צָרִיךְ מַיִם.', 'מָזוֹן': 'כָּל יְצוּר חַי צָרִיךְ מָזוֹן.', 'אֲוִיר': 'בַּעֲלֵי חַיִּים צְרִיכִים אֲוִיר כְּדֵי לִנְשֹׁם.', 'הֲגָנָה': 'בַּעֲלֵי חַיִּים צְרִיכִים הֲגָנָה מִטּוֹרְפִים וּמִמֶּזֶג הָאֲוִיר.', 'חֹם מַתְאִים': 'בַּעֲלֵי חַיִּים צְרִיכִים חֹם מַתְאִים: לֹא חַם מִדַּי וְלֹא קַר מִדַּי.' });
  var MAT = ['עֵץ', 'זְכוּכִית', 'מַתֶּכֶת', 'צֶמֶר', 'נְיָר', 'גּוּמִי', 'פְּלַסְטִיק', 'כֻּתְנָה'];
  var madeOf = scene('מִמָּה זֶה עָשׂוּי בְּדֶרֶךְ כְּלָל?', [['שֻׁלְחָן.', 'עֵץ', ''], ['חַלּוֹן.', 'זְכוּכִית', ''], ['מַפְתֵּחַ.', 'מַתֶּכֶת', '🔑'], ['סְוֶדֶר חַם.', 'צֶמֶר', ''], ['מַחְבֶּרֶת.', 'נְיָר', '📓'], ['צְמִיג.', 'גּוּמִי', ''], ['סִיר.', 'מַתֶּכֶת', ''], ['בַּקְבּוּק מַיִם קַל.', 'פְּלַסְטִיק', ''], ['עִפָּרוֹן.', 'עֵץ', '✏️'],
    ['צִנְצֶנֶת.', 'זְכוּכִית', ''], ['מַסְמֵר.', 'מַתֶּכֶת', ''], ['חֻלְצַת טְרִיקוֹ.', 'כֻּתְנָה', '👕'], ['עִתּוֹן.', 'נְיָר', '📰'], ['מַגָּפֵי גֶּשֶׁם.', 'גּוּמִי', ''], ['דֶּלֶת.', 'עֵץ', '🚪'], ['מַזְלֵג.', 'מַתֶּכֶת', '🍴'], ['כּוֹבַע חֹרֶף.', 'צֶמֶר', '']], MAT,
    'שׁוֹאֲלִים: מִמָּה הַגּוּף עָשׂוּי? בּוֹדְקִים אֶת הַחֹמֶר: קָשֶׁה אוֹ רַךְ, שָׁקוּף אוֹ אָטוּם.');
  var source = sorting('מֵאֵיפֹה הַחֹמֶר?', [['צֶמֶר:', '', 0], ['עֵץ:', '', 0], ['חָלָב:', '', 0], ['כֻּתְנָה:', '', 0], ['עוֹר לְנַעֲלַיִם:', '', 0], ['דְּבַשׁ:', '', 0], ['בֵּיצָה:', '', 0], ['בַּרְזֶל:', '', 1], ['זְכוּכִית:', '', 1], ['אֶבֶן:', '', 1], ['חוֹל:', '', 1], ['מֶלַח:', '', 1], ['זָהָב:', '', 1]],
    ['מִיצוּר חַי', 'מֵהַדּוֹמֵם'], ['הַחֹמֶר הַזֶּה בָּא מִצֶּמַח אוֹ מִבַּעַל חַיִּים.', 'הַחֹמֶר הַזֶּה בָּא מֵהָאֲדָמָה וּמֵהַסְּלָעִים, לֹא מִיצוּר חַי.']);
  var hard = sorting('קָשֶׁה אוֹ רַךְ?', [['אֶבֶן:', '', 0], ['מַפְתֵּחַ:', '🔑', 0], ['פַּטִּישׁ:', '🔨', 0], ['מַטְבֵּעַ:', '', 0], ['עֶצֶם:', '🦴', 0], ['לְבֵנָה:', '🧱', 0], ['כָּרִית:', '', 1], ['סְפוֹג:', '🧽', 1], ['צֶמֶר גֶּפֶן:', '', 1], ['דֻּבִּי צַעֲצוּעַ:', '🧸', 1], ['פְּלַסְטֶלִינָה:', '', 1], ['בָּצֵק:', '', 1], ['גֶּרֶב:', '🧦', 1]],
    ['קָשֶׁה', 'רַךְ'], ['לוֹחֲצִים בָּאֶצְבַּע, וְהַצּוּרָה לֹא מִשְׁתַּנָּה. זֶה קָשֶׁה.', 'לוֹחֲצִים בָּאֶצְבַּע, וְהַצּוּרָה מִשְׁתַּנָּה. זֶה רַךְ.']);
  var SENSE = ['בָּעֵינַיִם', 'בָּאַף', 'בַּלָּשׁוֹן', 'בַּיָּדַיִם', 'בָּאָזְנַיִם'];
  var sense = scene('בְּמָה בּוֹדְקִים?', [['עַגְבָנִיָּה אֲדֻמָּה אוֹ יְרֻקָּה?', SENSE[0], '🍅'], ['כּוֹס שְׁקוּפָה אוֹ אֲטוּמָה?', SENSE[0], ''], ['לַפֶּרַח יֵשׁ רֵיחַ?', SENSE[1], '🌹'], ['לַסַּבּוֹן יֵשׁ רֵיחַ?', SENSE[1], ''], ['הַלִּימוֹן חָמוּץ?', SENSE[2], '🍋'], ['הַמָּרָק מָלוּחַ?', SENSE[2], '🥣'],
    ['הַנְּיָר חָלָק אוֹ מְחֻסְפָּס?', SENSE[3], ''], ['הָאֶבֶן קָשָׁה אוֹ רַכָּה?', SENSE[3], ''], ['הַכָּרִית רַכָּה?', SENSE[3], ''], ['לַפַּעֲמוֹן יֵשׁ צְלִיל?', SENSE[4], '🔔'], ['הַתֹּף רוֹעֵשׁ?', SENSE[4], '🥁']], SENSE,
    'אֶת תְּכוּנוֹת הַחֹמֶר בּוֹדְקִים בַּחוּשִׁים: רְאִיָּה, רֵיחַ, טַעַם, מִשּׁוּשׁ וּשְׁמִיעָה. טוֹעֲמִים רַק מָזוֹן!');
  var FIT = [['חַלּוֹן מִזְּכוּכִית', true, 'זְכוּכִית שְׁקוּפָה. רוֹאִים דַּרְכָּהּ הַחוּצָה.'], ['חַלּוֹן מֵעֵץ', false, 'עֵץ אָטוּם. לֹא רוֹאִים דַּרְכּוֹ.'], ['מִטְרִיָּה מִנְּיָר', false, 'נְיָר נִרְטָב וְנִקְרָע בַּגֶּשֶׁם.'], ['מִטְרִיָּה מִנַּיְלוֹן', true, 'נַיְלוֹן לֹא מַעֲבִיר מַיִם.'], ['כָּרִית מֵאֶבֶן', false, 'אֶבֶן קָשָׁה. לֹא נָעִים לִישֹׁן עָלֶיהָ.'], ['כָּרִית מִצֶּמֶר גֶּפֶן', true, 'צֶמֶר גֶּפֶן רַךְ וְנָעִים.'],
    ['סִיר מִשּׁוֹקוֹלָד', false, 'שׁוֹקוֹלָד נָמֵס בַּחֹם.'], ['סִיר מִמַּתֶּכֶת', true, 'מַתֶּכֶת קָשָׁה, וְהִיא לֹא נְמַסָּה עַל הָאֵשׁ בַּמִּטְבָּח.'], ['סִירָה מֵעֵץ', true, 'עֵץ צָף עַל הַמַּיִם.'], ['סִירָה מִגּוּשׁ אֶבֶן', false, 'גּוּשׁ אֶבֶן שׁוֹקֵעַ בַּמַּיִם.'], ['פַּטִּישׁ מִבַּרְזֶל', true, 'בַּרְזֶל קָשֶׁה וְחָזָק.'], ['פַּטִּישׁ מִסְּפוֹג', false, 'סְפוֹג רַךְ. אִי אֶפְשָׁר לְהַכּוֹת בּוֹ.'],
    ['מַגֶּבֶת מִבַּד', true, 'בַּד סוֹפֵג מַיִם.'], ['מַגֶּבֶת מִנַּיְלוֹן', false, 'נַיְלוֹן לֹא סוֹפֵג מַיִם.'], ['מַגָּפַיִם מִגּוּמִי', true, 'גּוּמִי לֹא מַעֲבִיר מַיִם.'], ['מַגָּפַיִם מִקַּרְטוֹן', false, 'קַרְטוֹן נִרְטָב וּמִתְפָּרֵק.'], ['קִיר מֵאֶבֶן', true, 'אֶבֶן קָשָׁה וַחֲזָקָה.'], ['קִיר מִפְּלַסְטֶלִינָה', false, 'פְּלַסְטֶלִינָה רַכָּה. הַקִּיר לֹא יַעֲמֹד.']];
  function fit(r, K, tip) { var x = K.pick(r, FIT); return TF(r, K, { text: x[0] + ': הַחֹמֶר מַתְאִים לַמּוּצָר.', tip: tip, ex: [{ say: x[2] }, { say: x[1] ? 'לָכֵן הַחֹמֶר מַתְאִים.' : 'לָכֵן הַחֹמֶר לֹא מַתְאִים.' }] }, x[1]); }
  var danger = sorting('מְסֻכָּן אוֹ לֹא מְסֻכָּן?', [['אֲקוֹנוֹמִיקָה:', '', 0], ['תַּרְסִיס נֶגֶד יַתּוּשִׁים:', '', 0], ['כַּדּוּרֵי תְּרוּפָה:', '💊', 0], ['סִירוֹפּ נֶגֶד שִׁעוּל:', '', 0], ['נוֹזֵל לְנִקּוּי אַסְלָה:', '', 0], ['רַעַל נֶגֶד עַכְבָּרִים:', '', 0], ['נוֹזֵל לְנִקּוּי תַּנּוּר:', '', 0],
    ['מַיִם:', '💧', 1], ['חָלָב:', '🥛', 1], ['מִיץ תַּפּוּזִים:', '🍊', 1], ['לֶחֶם:', '🍞', 1], ['תַּפּוּחַ:', '🍎', 1], ['גְּבִינָה:', '🧀', 1], ['מְלָפְפוֹן:', '🥒', 1]],
    ['מְסֻכָּן', 'לֹא מְסֻכָּן'], ['זֶה חֹמֶר מְסֻכָּן. רַק מְבֻגָּר מִשְׁתַּמֵּשׁ בּוֹ אוֹ נוֹתֵן אוֹתוֹ.', 'זֶה מָזוֹן אוֹ מַשְׁקֶה. הוּא לֹא חֹמֶר מְסֻכָּן.']);
  var KIND = ['חֹמֶר נִקּוּי', 'חֹמֶר הַדְבָּרָה', 'תְּרוּפָה'];
  var dangerKind = scene('אֵיזֶה סוּג שֶׁל חֹמֶר מְסֻכָּן?', [['אֲקוֹנוֹמִיקָה.', KIND[0], ''], ['נוֹזֵל לְנִקּוּי אַסְלָה.', KIND[0], ''], ['נוֹזֵל לְנִקּוּי תַּנּוּר.', KIND[0], ''], ['תַּרְסִיס נֶגֶד יַתּוּשִׁים.', KIND[1], ''], ['רַעַל נֶגֶד עַכְבָּרִים.', KIND[1], ''], ['אֲבָקָה נֶגֶד נְמָלִים.', KIND[1], ''], ['סִירוֹפּ נֶגֶד שִׁעוּל.', KIND[2], ''], ['כַּדּוּרִים נֶגֶד כְּאֵב רֹאשׁ.', KIND[2], '💊'], ['טִפּוֹת לָאָזְנַיִם.', KIND[2], '']], KIND,
    'יֵשׁ שְׁלוֹשָׁה סוּגִים: חָמְרֵי נִקּוּי מְנַקִּים, חָמְרֵי הַדְבָּרָה נֶגֶד מַזִּיקִים, וּתְרוּפוֹת נֶגֶד מַחֲלוֹת.');
  var state = sorting('מוּצָק אוֹ נוֹזֵל?', [['קֶרַח:', '', 0], ['בַּרְזֶל:', '', 0], ['עֵץ:', '', 0], ['אֶבֶן:', '', 0], ['שׁוֹקוֹלָד קָשֶׁה:', '🍫', 0], ['נֵר:', '🕯️', 0], ['מַפְתֵּחַ:', '🔑', 0], ['קֻבִּיַּת סֻכָּר:', '', 0],
    ['מַיִם:', '💧', 1], ['שֶׁמֶן:', '', 1], ['חָלָב:', '🥛', 1], ['מִיץ:', '', 1], ['חֹמֶץ:', '', 1], ['סַבּוֹן נוֹזְלִי:', '', 1], ['תֵּה:', '🍵', 1]],
    ['מוּצָק', 'נוֹזֵל'], ['לְמוּצָק יֵשׁ צוּרָה מִשֶּׁלּוֹ, וְאִי אֶפְשָׁר לִשְׁפֹּךְ אוֹתוֹ.', 'נוֹזֵל נִשְׁפָּךְ וּמְקַבֵּל אֶת צוּרַת הַכְּלִי.']);
  // technology: a need and the product that answers it. The last field keeps two answers to one need apart
  var TECH = [['לְהַגִּיעַ מַהֵר לְמָקוֹם רָחוֹק', 'מְכוֹנִית', '🚗', 'go'], ['לֹא לְהֵרָטֵב בַּגֶּשֶׁם', 'מִטְרִיָּה', '☂️', 'rain'], ['לִרְאוֹת בַּחֹשֶׁךְ', 'פַּנָּס', '🔦', 'see'], ['לְדַבֵּר עִם מִישֶׁהוּ רָחוֹק', 'טֵלֵפוֹן', '📱', 'talk'], ['לָדַעַת מָה הַשָּׁעָה', 'שָׁעוֹן', '⏰', 'time'],
    ['לִרְאוֹת כְּתָב קָטָן מְאוֹד', 'זְכוּכִית מַגְדֶּלֶת', '🔍', 'see'], ['לִכְתֹּב וְלִזְכֹּר מֵידָע', 'עִפָּרוֹן', '✏️', 'write'], ['לְהִתְחַמֵּם בַּחֹרֶף', 'מְעִיל', '🧥', 'warm'], ['לִפְתֹּחַ דֶּלֶת נְעוּלָה', 'מַפְתֵּחַ', '🔑', 'key'], ['לַחְתֹּךְ נְיָר', 'מִסְפָּרַיִם', '✂️', 'cut'],
    ['לַעֲבֹר נָהָר', 'סִירָה', '⛵', 'go'], ['לְהָאִיר אֶת הַחֶדֶר', 'נוּרָה', '💡', 'see'], ['לְהִתְרַחֵץ בַּבַּיִת', 'מִקְלַחַת', '🚿', 'wash'], ['לִשְׁמֹעַ מוּזִיקָה בְּשֶׁקֶט', 'אָזְנִיּוֹת', '🎧', 'hear']];
  function techNeed(r, K, tip) {
    var x = K.pick(r, TECH), bad = K.sample(r, TECH.filter(function (y) { return y[3] !== x[3]; }), 2), all = [x].concat(bad), o = { text: 'מָה עוֹזֵר ' + x[0] + '?', answer: x[1], options: all.map(function (y) { return y[1]; }), optHtml: {}, tip: tip, ex: [{ say: 'הַצֹּרֶךְ: ' + x[0] + '.' }, { say: 'הַפִּתְרוֹן: ' + x[1] + '.', big: x[2], ltr: true }] };
    all.forEach(function (y) { o.optHtml[y[1]] = EM(y[2]); });
    return Q(r, K, o);
  }
  function techWhy(r, K, tip) {
    var x = K.pick(r, TECH), bad = K.sample(r, TECH.filter(function (y) { return y[3] !== x[3]; }), 2);
    return Q(r, K, { text: x[1] + ': בִּשְׁבִיל מָה הִמְצִיאוּ אֶת הַמּוּצָר הַזֶּה?', pic: x[2], answer: x[0], options: [x[0], bad[0][0], bad[1][0]], tip: tip, ex: [{ say: 'כָּל מוּצָר עוֹנֶה עַל צֹרֶךְ.' }, { say: 'בְּעֶזְרַת הַמּוּצָר הַזֶּה אֶפְשָׁר ' + x[0] + '.' }] });
  }
  var made = sorting('מֵהַטֶּבַע אוֹ מַעֲשֵׂה יְדֵי אָדָם?', [['סֶלַע:', '', 0], ['עֵץ בַּיַּעַר:', '🌳', 0], ['נָהָר:', '', 0], ['עָנָן:', '☁️', 0], ['פֶּרַח בַּר:', '🌷', 0], ['צֶדֶף:', '🐚', 0], ['כִּסֵּא:', '', 1], ['מְכוֹנִית:', '🚗', 1], ['גֶּשֶׁר:', '🌉', 1], ['סֵפֶר:', '📕', 1], ['נַעַל:', '👟', 1], ['בִּנְיָן:', '🏢', 1], ['מַחְשֵׁב:', '💻', 1]],
    ['מֵהַטֶּבַע', 'מַעֲשֵׂה יְדֵי אָדָם'], ['זֶה נוֹצַר בַּטֶּבַע. הָאָדָם לֹא עָשָׂה אוֹתוֹ.', 'הָאָדָם תִּכְנֵן וְעָשָׂה אֶת זֶה כְּדֵי לַעֲנוֹת עַל צֹרֶךְ.']);
  var PROD = [['כּוֹס לְתִינוֹק:', 'מִפְּלַסְטִיק', ['מִזְּכוּכִית', 'מִנְּיָר'], 'פְּלַסְטִיק לֹא נִשְׁבָּר בְּקַלּוּת.'], ['כַּף לְעִרְבּוּב בְּסִיר חַם:', 'מֵעֵץ', ['מִשּׁוֹקוֹלָד', 'מִנְּיָר'], 'עֵץ לֹא נָמֵס, וְהוּא לֹא מִתְחַמֵּם מַהֵר.'], ['סֻלָּם:', 'מִמַּתֶּכֶת', ['מִקַּרְטוֹן', 'מִסְּפוֹג'], 'מַתֶּכֶת חֲזָקָה וְלֹא מִתְקַפֶּלֶת.'],
    ['תִּיק לְבֵית הַסֵּפֶר:', 'מִבַּד חָזָק', ['מִנְּיָר', 'מִזְּכוּכִית'], 'בַּד חָזָק לֹא נִקְרָע, וְהוּא קַל.'], ['מְעִיל לְיוֹם גֶּשֶׁם:', 'מִבַּד שֶׁלֹּא נִרְטָב', ['מִנְּיָר', 'מִצֶּמֶר גֶּפֶן'], 'הַבַּד לֹא מַעֲבִיר מַיִם, וְהַגּוּף נִשְׁאָר יָבֵשׁ.'], ['חַלּוֹן לַכִּתָּה:', 'מִזְּכוּכִית', ['מֵעֵץ', 'מִבַּרְזֶל'], 'זְכוּכִית שְׁקוּפָה, וְאוֹר נִכְנָס דַּרְכָּהּ.'],
    ['כַּדּוּר לְמִשְׂחָק בַּחֶדֶר:', 'מִסְּפוֹג רַךְ', ['מֵאֶבֶן', 'מִזְּכוּכִית'], 'סְפוֹג רַךְ לֹא שׁוֹבֵר דְּבָרִים וְלֹא מַכְאִיב.'], ['מִסְגֶּרֶת לִתְמוּנָה:', 'מֵעֵץ', ['מִקֶּרַח', 'מִבָּצֵק'], 'עֵץ קָשֶׁה וְשׁוֹמֵר עַל הַצּוּרָה שֶׁלּוֹ.'], ['סִירַת צַעֲצוּעַ לָאַמְבַּטְיָה:', 'מִפְּלַסְטִיק', ['מִנְּיָר', 'מֵאֶבֶן'], 'פְּלַסְטִיק צָף וְלֹא נֶהֱרָס בַּמַּיִם.'],
    ['כְּפָפוֹת לְשֶׁלֶג:', 'מִצֶּמֶר', ['מִנְּיָר', 'מִמַּתֶּכֶת'], 'צֶמֶר רַךְ וְשׁוֹמֵר עַל הַחֹם.']];
  function product(r, K, tip) { var x = K.pick(r, PROD); return Q(r, K, { text: x[0] + ' מֵאֵיזֶה חֹמֶר כְּדַאי?', answer: x[1], options: [x[1]].concat(x[2]), tip: tip, ex: [{ say: x[3] }] }); }
  var buried = sorting('חֹדֶשׁ בָּאֲדָמָה. מָה קָרָה?', [['קְלִפַּת בָּנָנָה:', '🍌', 0], ['לִבַּת תַּפּוּחַ:', '🍎', 0], ['קְלִפַּת מְלָפְפוֹן:', '🥒', 0], ['עָלֶה:', '🍂', 0], ['פְּרוּסַת לֶחֶם:', '🍞', 0],
    ['שַׂקִּית פְּלַסְטִיק:', '', 1], ['פַּחִית שְׁתִיָּה:', '', 1], ['בַּקְבּוּק זְכוּכִית:', '', 1], ['כַּפִּית פְּלַסְטִיק:', '', 1], ['צַעֲצוּעַ מִפְּלַסְטִיק:', '', 1]],
    ['זֶה הִתְחִיל לְהִתְפָּרֵק', 'זֶה לֹא הִשְׁתַּנָּה'], ['חֹמֶר שֶׁבָּא מִצֶּמַח מִתְפָּרֵק בָּאֲדָמָה מַהֵר.', 'פְּלַסְטִיק, מַתֶּכֶת וּזְכוּכִית נִשְׁאָרִים בָּאֲדָמָה שָׁנִים רַבּוֹת.']);
  var bins = sorting('לְאֵיזֶה פַּח מִחְזוּר?', [['עִתּוֹן יָשָׁן:', '📰', 0], ['מַחְבֶּרֶת יְשָׁנָה:', '📓', 0], ['דַּף צִיּוּר:', '', 0], ['בַּקְבּוּק רֵיק שֶׁל שַׁמְפּוֹ:', '', 1], ['קֻפְסַת שִׁמּוּרִים רֵיקָה:', '🥫', 1], ['שַׂקִּית רֵיקָה שֶׁל חֲטִיף:', '', 1], ['קַרְטוֹן רֵיק שֶׁל חָלָב:', '', 1], ['צִנְצֶנֶת רֵיקָה שֶׁל רִבָּה:', '', 2], ['בַּקְבּוּק זְכוּכִית רֵיק שֶׁל שֶׁמֶן:', '', 2]],
    ['כָּחֹל', 'כָּתֹם', 'סָגֹל'], ['לַפַּח הַכָּחֹל זוֹרְקִים נְיָר.', 'לַפַּח הַכָּתֹם זוֹרְקִים אֲרִיזוֹת.', 'לַפַּח הַסָּגֹל זוֹרְקִים זְכוּכִית.']);
  var green = sorting('עוֹזֵר לַסְּבִיבָה אוֹ מַזִּיק לָהּ?', [['לָלֶכֶת בָּרֶגֶל לְבֵית הַסֵּפֶר:', '', 0], ['לִנְסֹעַ בְּאוֹטוֹבּוּס בִּמְקוֹם בִּמְכוֹנִית:', '🚌', 0], ['לִרְכֹּב עַל אוֹפַנַּיִם:', '🚲', 0], ['לְהָבִיא בַּקְבּוּק רַב־פַּעֲמִי:', '', 0], ['לְצַיֵּר עַל שְׁנֵי צִדֵּי הַדַּף:', '', 0], ['לְכַבּוֹת אוֹר כְּשֶׁיּוֹצְאִים:', '💡', 0], ['לְמַחְזֵר בַּקְבּוּקִים:', '', 0],
    ['לִזְרֹק אַשְׁפָּה בַּפַּארְק:', '', 1], ['לְהִשְׁתַּמֵּשׁ בְּכוֹסוֹת חַד־פַּעֲמִיּוֹת:', '', 1], ['לְהַשְׁאִיר בֶּרֶז פָּתוּחַ:', '', 1], ['לִנְסֹעַ בִּמְכוֹנִית לְמָקוֹם קָרוֹב:', '🚗', 1], ['לִזְרֹק לַפַּח צַעֲצוּעַ טוֹב:', '', 1]],
    ['עוֹזֵר', 'מַזִּיק'], ['כָּךְ יֵשׁ פָּחוֹת פְּסֹלֶת וּפָחוֹת זִהוּם.', 'כָּךְ יֵשׁ יוֹתֵר פְּסֹלֶת אוֹ יוֹתֵר זִהוּם.']);
  var trashPicto = picto('יְלָדִים סָפְרוּ פְּסֹלֶת בֶּחָצֵר.', [['🥤', 'כּוֹסוֹת'], ['🛍️', 'שַׂקִּיּוֹת'], ['🍾', 'בַּקְבּוּקִים'], ['📰', 'עִתּוֹנִים'], ['🥫', 'פַּחִיּוֹת']]);
  var food = sorting('טוֹב לַשִּׁנַּיִם אוֹ מַזִּיק לָהֶן?', [['סֻכָּרִיָּה:', '🍬', 1], ['סֻכָּרִיָּה עַל מַקֵּל:', '🍭', 1], ['שׁוֹקוֹלָד:', '🍫', 1], ['מַשְׁקֶה מָתוֹק:', '🥤', 1], ['עוּגָה:', '🍰', 1], ['עוּגִיָּה:', '🍪', 1], ['גְּלִידָה:', '🍦', 1],
    ['מַיִם:', '💧', 0], ['מְלָפְפוֹן:', '🥒', 0], ['גֶּזֶר:', '🥕', 0], ['גְּבִינָה:', '🧀', 0], ['חָלָב:', '🥛', 0], ['בֵּיצָה:', '🥚', 0], ['אֱגוֹזִים:', '🥜', 0]],
    ['טוֹב', 'מַזִּיק'], ['זֶה לֹא מָזוֹן מָתוֹק וְדָבִיק. הוּא טוֹב לַשִּׁנַּיִם.', 'יֵשׁ כָּאן הַרְבֵּה סֻכָּר. הַחַיְדַּקִּים בַּפֶּה אוֹהֲבִים סֻכָּר.']);

  // ---------- banks ----------
  var B = {
    home1: [
      ['בַּסְּבִיבָה יֵשׁ מַרְכִּיבִים חַיִּים וְגַם מַרְכִּיבִים דּוֹמְמִים.', true, 'נָכוֹן. צְמָחִים וּבַעֲלֵי חַיִּים חַיִּים. קַרְקַע, מַיִם וַאֲוִיר דּוֹמְמִים.'],
      ['עֵץ הוּא יְצוּר חַי.', true, 'נָכוֹן. הָעֵץ גָּדֵל, נִזּוֹן וּמִתְרַבֶּה.', '🌳'],
      ['מְכוֹנִית זָזָה, לָכֵן הִיא יְצוּר חַי.', false, 'לֹא. הַמְּכוֹנִית לֹא גְּדֵלָה, לֹא אוֹכֶלֶת וְלֹא מִתְרַבָּה.', '🚗'],
      ['הַשֶּׁמֶשׁ הִיא מַרְכִּיב דּוֹמֵם בַּסְּבִיבָה.', true, 'נָכוֹן. הַשֶּׁמֶשׁ נוֹתֶנֶת אוֹר וְחֹם, אֲבָל הִיא לֹא יְצוּר חַי.', '☀️'],
      ['פֶּרַח לֹא הוֹלֵךְ, לָכֵן הוּא דּוֹמֵם.', false, 'לֹא. הַפֶּרַח חַי: הוּא גָּדֵל, שׁוֹתֶה מַיִם וְעוֹשֶׂה זְרָעִים.', '🌷'],
      ['מָה מֵאֵלֶּה מַרְכִּיב דּוֹמֵם בַּסְּבִיבָה?', 'קַרְקַע', ['שִׂיחַ', 'חִפּוּשִׁית'], 'קַרְקַע לֹא נוֹשֶׁמֶת וְלֹא גְּדֵלָה. הִיא דּוֹמֶמֶת.'],
      ['מָה מֵאֵלֶּה מַרְכִּיב חַי בַּסְּבִיבָה?', 'עֵשֶׂב', ['אֲוִיר', 'סֶלַע'], 'עֵשֶׂב הוּא צֶמַח. צֶמַח הוּא יְצוּר חַי.'],
      ['גַּם הָאָדָם הוּא מַרְכִּיב חַי בַּסְּבִיבָה.', true, 'נָכוֹן. הָאָדָם הוּא יְצוּר חַי.'],
      ['רוֹבּוֹט מְדַבֵּר וְזָז. הוּא יְצוּר חַי?', 'לֹא, הוּא דּוֹמֵם', ['כֵּן, הוּא חַי'], 'רוֹבּוֹט לֹא נוֹשֵׁם, לֹא גָּדֵל וְלֹא מִתְרַבֶּה.', '🤖'],
      ['מָה נָכוֹן לְכָל יְצוּר חַי?', 'הוּא גָּדֵל', ['הוּא עָשׂוּי מִבַּרְזֶל', 'הוּא לֹא צָרִיךְ מָזוֹן'], 'כָּל יְצוּר חַי גָּדֵל, נִזּוֹן, נוֹשֵׁם וּמִתְרַבֶּה.'],
      ['מַיִם הֵם מַרְכִּיב חַי בַּסְּבִיבָה.', false, 'לֹא. מַיִם הֵם דּוֹמְמִים, אֲבָל כָּל יְצוּר חַי צָרִיךְ אוֹתָם.', '💧'],
      ['מֵאֵיזֶה מַרְכִּיב דּוֹמֵם צְמָחִים מְקַבְּלִים אוֹר?', 'מֵהַשֶּׁמֶשׁ', ['מֵהָאֶבֶן', 'מֵהַחוֹל'], 'הַשֶּׁמֶשׁ הִיא מַרְכִּיב דּוֹמֵם שֶׁנּוֹתֵן אוֹר וְחֹם.', '☀️']
    ],
    home2: [
      ['מָה הַסְּבִיבָה נוֹתֶנֶת לְבַעֲלֵי הַחַיִּים?', 'מַיִם, מָזוֹן וּמַחֲסֶה', ['רַק צַעֲצוּעִים', 'שׁוּם דָּבָר'], 'הַסְּבִיבָה נוֹתֶנֶת מַיִם, מָזוֹן, אֲוִיר וּמַחֲסֶה.'],
      ['מִי בָּנָה אֶת הָאַקְוַרְיוּם?', 'הָאָדָם', ['הַדָּגִים', 'הַגֶּשֶׁם'], 'אַקְוַרְיוּם הוּא סְבִיבָה מְלָאכוּתִית. הָאָדָם בָּנָה אוֹתוֹ.', '🐠'],
      ['בְּאַקְוַרְיוּם, מִי נוֹתֵן לַדָּגִים מָזוֹן?', 'הָאָדָם', ['הַנַּחַל', 'אַף אֶחָד'], 'בִּסְבִיבָה מְלָאכוּתִית הָאָדָם דּוֹאֵג לַצְּרָכִים שֶׁל בַּעֲלֵי הַחַיִּים.', '🐠'],
      ['בְּנַחַל, מֵאֵיפֹה יֵשׁ לַדָּגִים מָזוֹן?', 'הֵם מוֹצְאִים אוֹתוֹ בְּעַצְמָם', ['הָאָדָם מַאֲכִיל אוֹתָם', 'אֵין לָהֶם מָזוֹן'], 'בִּסְבִיבָה טִבְעִית בַּעֲלֵי הַחַיִּים מוֹצְאִים מָזוֹן בְּעַצְמָם.'],
      ['חֹרֶשׁ הוּא סְבִיבָה שֶׁהָאָדָם בָּנָה.', false, 'לֹא. חֹרֶשׁ הוּא סְבִיבָה טִבְעִית.', '🌳'],
      ['גַּם בַּגִּנָּה יֵשׁ מַרְכִּיבִים חַיִּים וּמַרְכִּיבִים דּוֹמְמִים.', true, 'נָכוֹן. צְמָחִים וַחֲרָקִים חַיִּים. קַרְקַע וּמַיִם דּוֹמְמִים.'],
      ['מִי יָכוֹל לָגוּר מִתַּחַת לְאֶבֶן בֶּחָצֵר?', 'חִפּוּשִׁית', ['דּוֹלְפִין', 'גָּמָל'], 'מִתַּחַת לָאֶבֶן חָשׁוּךְ וְלַח. חֲרָקִים קְטַנִּים מוֹצְאִים שָׁם מַחֲסֶה.', '🐞'],
      ['לָמָּה חֲרָקִים מִתְחַבְּאִים מִתַּחַת לְאֶבֶן?', 'יֵשׁ שָׁם מַחֲסֶה', ['יֵשׁ שָׁם הַרְבֵּה אוֹר', 'יֵשׁ שָׁם רַעַשׁ'], 'הָאֶבֶן מְגִנָּה עֲלֵיהֶם מִשֶּׁמֶשׁ וּמִטּוֹרְפִים.'],
      ['אֵיפֹה חַי גָּמָל?', 'בַּמִּדְבָּר', ['בַּיָּם', 'בָּאַקְוַרְיוּם'], 'הַגָּמָל מַתְאִים לַחַיִּים בַּמִּדְבָּר הַיָּבֵשׁ.', '🐪'],
      ['חֲמָמָה הִיא סְבִיבָה מְלָאכוּתִית לְגִדּוּל צְמָחִים.', true, 'נָכוֹן. הָאָדָם בָּנָה אוֹתָהּ כְּדֵי לִשְׁמֹר עַל הַצְּמָחִים.'],
      ['אֵיזֶה מַרְכִּיב דּוֹמֵם יֵשׁ גַּם בַּנַּחַל וְגַם בָּאַקְוַרְיוּם?', 'מַיִם', ['דָּגִים', 'צְמָחִים'], 'מַיִם הֵם מַרְכִּיב דּוֹמֵם. דָּגִים וּצְמָחִים הֵם מַרְכִּיבִים חַיִּים.'],
      ['מָה הַדָּג מְקַבֵּל מֵהַסְּבִיבָה שֶׁלּוֹ?', 'מַיִם וּמָזוֹן', ['נַעֲלַיִם', 'סְפָרִים'], 'הַסְּבִיבָה נוֹתֶנֶת לְכָל יְצוּר חַי אֶת מָה שֶׁהוּא צָרִיךְ.', '🐟'],
      ['בִּסְבִיבָה טִבְעִית אֵין אַף יְצוּר חַי.', false, 'לֹא. בִּסְבִיבָה טִבְעִית חַיִּים הַרְבֵּה צְמָחִים וּבַעֲלֵי חַיִּים.']
    ],
    home3: [
      ['יַנְשׁוּף צָד בַּלַּיְלָה. הוּא פְּעִיל לַיְלָה.', true, 'נָכוֹן. הַיַּנְשׁוּף יָשֵׁן בַּיּוֹם וְצָד בַּלַּיְלָה.', '🦉'],
      ['עֲטַלֵּף יָשֵׁן בַּיּוֹם וְעָף בַּלַּיְלָה.', true, 'נָכוֹן. הָעֲטַלֵּף הוּא פְּעִיל לַיְלָה.', '🦇'],
      ['צְפַרְדֵּעַ חַיָּה גַּם בַּמַּיִם וְגַם בַּיַּבָּשָׁה.', true, 'נָכוֹן. הִיא שׂוֹחָה בַּמַּיִם וְקוֹפֶצֶת בַּיַּבָּשָׁה.', '🐸'],
      ['הַחֲסִידָה עָפָה בַּסְּתָו לְאֶרֶץ חַמָּה. אֵיזוֹ צִפּוֹר הִיא?', 'צִפּוֹר נוֹדֶדֶת', ['צִפּוֹר יַצִּיבָה', 'צִפּוֹר לַיְלָה'], 'צִפּוֹר נוֹדֶדֶת עוֹבֶרֶת בְּכָל שָׁנָה לְאֶרֶץ אַחֶרֶת.'],
      ['הַדְּרוֹר נִשְׁאָר כָּאן כָּל הַשָּׁנָה. אֵיזוֹ צִפּוֹר הוּא?', 'צִפּוֹר יַצִּיבָה', ['צִפּוֹר נוֹדֶדֶת', 'צִפּוֹר מַיִם'], 'צִפּוֹר יַצִּיבָה נִשְׁאֶרֶת בְּאוֹתוֹ מָקוֹם כָּל הַשָּׁנָה.', '🐦'],
      ['לָמָּה צִפּוֹרִים נוֹדְדוֹת?', 'לִמְצֹא מָזוֹן וְחֹם', ['כִּי מְשַׁעֲמֵם לָהֶן', 'כְּדֵי לִישֹׁן'], 'בַּחֹרֶף קַר וְיֵשׁ פָּחוֹת מָזוֹן. הֵן עָפוֹת לְמָקוֹם חַם.'],
      ['עֲגוּרִים רַבִּים עוֹבְרִים בְּיִשְׂרָאֵל בַּסְּתָו. הֵם צִפּוֹרִים נוֹדְדוֹת.', true, 'נָכוֹן. הֵם עָפִים מֵאֶרֶץ קָרָה לְאֶרֶץ חַמָּה.'],
      ['מָה אוֹכֵל בַּעַל חַיִּים שֶׁהוּא אוֹכֵל כֹּל?', 'גַּם צְמָחִים וְגַם בָּשָׂר', ['רַק עֵשֶׂב', 'רַק בָּשָׂר'], 'אוֹכֵל כֹּל אוֹכֵל גַּם צְמָחִים וְגַם בַּעֲלֵי חַיִּים.'],
      ['לַיַּנְשׁוּף יֵשׁ עֵינַיִם גְּדוֹלוֹת. בְּמָה זֶה עוֹזֵר לוֹ?', 'לִרְאוֹת בַּחֹשֶׁךְ', ['לִשְׂחוֹת', 'לֶאֱכֹל עֵשֶׂב'], 'עֵינַיִם גְּדוֹלוֹת קוֹלְטוֹת הַרְבֵּה אוֹר. זֶה מַתְאִים לְפָעִיל לַיְלָה.', '🦉'],
      ['לַדָּג יֵשׁ סְנַפִּירִים. בְּמָה הֵם עוֹזְרִים לוֹ?', 'לִשְׂחוֹת בַּמַּיִם', ['לָעוּף', 'לְטַפֵּס עַל עֵץ'], 'הַסְּנַפִּירִים מַתְאִימִים לַחַיִּים בַּמַּיִם.', '🐟'],
      ['כָּל בַּעֲלֵי הַחַיִּים חַיִּים בְּאוֹתָהּ דֶּרֶךְ.', false, 'לֹא. יֵשׁ מִגְוָן: כָּל בַּעַל חַיִּים חַי בַּדֶּרֶךְ שֶׁמַּתְאִימָה לוֹ.'],
      ['לָאַרְיֵה יֵשׁ שִׁנַּיִם חַדּוֹת. לְמָה הֵן מַתְאִימוֹת?', 'לֶאֱכֹל בָּשָׂר', ['לֶאֱכֹל עֵשֶׂב', 'לִשְׁתּוֹת מַיִם'], 'שִׁנַּיִם חַדּוֹת קוֹרְעוֹת בָּשָׂר. הָאַרְיֵה הוּא אוֹכֵל בָּשָׂר.', '🦁']
    ],
    home4: [
      ['מָה הַסֵּדֶר שֶׁל הָעֲבוֹדָה בַּשָּׂדֶה?', ['חוֹרְשִׁים', 'זוֹרְעִים', 'מַשְׁקִים', 'קוֹצְרִים'], 'קֹדֶם חוֹרְשִׁים אֶת הָאֲדָמָה, אַחַר כָּךְ זוֹרְעִים, מַשְׁקִים וּבַסּוֹף קוֹצְרִים.'],
      ['מָה נוֹתֵן הַחַקְלַאי לַפָּרוֹת בָּרֶפֶת?', 'מָזוֹן, מַיִם וּמַחֲסֶה', ['רַק צֶבַע', 'רַק מוּזִיקָה'], 'בָּרֶפֶת הָאָדָם דּוֹאֵג לְכָל הַצְּרָכִים שֶׁל הַפָּרוֹת.', '🐄'],
      ['רוֹאִים פֶּרַח בַּר יָפֶה בַּשָּׂדֶה. מָה עוֹשִׂים?', 'מִסְתַּכְּלִים וְלֹא קוֹטְפִים', ['קוֹטְפִים זֵר גָּדוֹל', 'דּוֹרְכִים עָלָיו'], 'פִּרְחֵי בָּר נִשְׁאָרִים בַּטֶּבַע, וְכָךְ יִהְיוּ פְּרָחִים גַּם בַּשָּׁנָה הַבָּאָה.', '🌺'],
      ['הֵרַמְנוּ אֶבֶן וְרָאִינוּ חֲרָקִים. מָה עוֹשִׂים בַּסּוֹף?', 'מַחְזִירִים אֶת הָאֶבֶן בַּעֲדִינוּת', ['לוֹקְחִים אֶת הָאֶבֶן', 'זוֹרְקִים אֶת הָאֶבֶן'], 'הָאֶבֶן הִיא הַמַּחֲסֶה שֶׁלָּהֶם. מַחְזִירִים אוֹתָהּ לַמָּקוֹם.'],
      ['מֻתָּר לְהַכְאִיב לְבַעֲלֵי חַיִּים.', false, 'לֹא. בַּעֲלֵי חַיִּים מַרְגִּישִׁים כְּאֵב. שׁוֹמְרִים עֲלֵיהֶם.'],
      ['חֲמָמָה שׁוֹמֶרֶת עַל הַצְּמָחִים מִקֹּר וּמֵרוּחַ.', true, 'נָכוֹן. בַּחֲמָמָה חַם וְנָעִים לַצְּמָחִים.'],
      ['מָה מְקַבְּלִים מִדְּבוֹרִים?', 'דְּבַשׁ', ['חָלָב', 'צֶמֶר'], 'הַדְּבוֹרִים מְכִינוֹת דְּבַשׁ בַּכַּוֶּרֶת.', '🐝'],
      ['מָה מְקַבְּלִים מִכְּבָשִׂים?', 'צֶמֶר', ['דְּבַשׁ', 'בֵּיצִים'], 'גּוֹזְזִים אֶת הַצֶּמֶר שֶׁל הַכְּבָשִׂים וְעוֹשִׂים מִמֶּנּוּ בְּגָדִים.', '🐑'],
      ['מָה מְקַבְּלִים מִתַּרְנְגוֹלוֹת?', 'בֵּיצִים', ['צֶמֶר', 'דְּבַשׁ'], 'הַתַּרְנְגוֹלוֹת בַּלּוּל מְטִילוֹת בֵּיצִים.', '🐔'],
      ['אֵיךְ עוֹזְרִים לְצִפּוֹרִים בֶּחָצֵר בַּקַּיִץ?', 'שָׂמִים קְעָרָה עִם מַיִם', ['מַרְעִישִׁים לְיָדָן', 'סוֹגְרִים אוֹתָן בְּקֻפְסָה'], 'בַּקַּיִץ חַם וְיָבֵשׁ. הַצִּפּוֹרִים צְרִיכוֹת מַיִם.', '🐦'],
      ['בְּלִי מַיִם הַצְּמָחִים בַּשָּׂדֶה מִתְיַבְּשִׁים.', true, 'נָכוֹן. לָכֵן הַחַקְלַאי מַשְׁקֶה אוֹתָם.'],
      ['מָה אֲנַחְנוּ מְקַבְּלִים מִצְּמָחִים וּמִבַּעֲלֵי חַיִּים?', 'מָזוֹן, לְבוּשׁ וּתְרוּפוֹת', ['רַק רַעַשׁ', 'שׁוּם דָּבָר'], 'הַמִּגְוָן בַּטֶּבַע חָשׁוּב לָאָדָם: מִמֶּנּוּ מָזוֹן, לְבוּשׁ, תְּרוּפוֹת וְגַם יֹפִי.']
    ],
    life1: [
      ['כָּל יְצוּר חַי נוֹשֵׁם.', true, 'נָכוֹן. נְשִׁימָה הִיא מְאַפְיֵן שֶׁל כָּל יְצוּר חַי.'],
      ['רַק בַּעֲלֵי חַיִּים גְּדֵלִים. צְמָחִים לֹא גְּדֵלִים.', false, 'לֹא. גַּם צְמָחִים גְּדֵלִים. הֵם יְצוּרִים חַיִּים.', '🌱'],
      ['יְצוּרִים חַיִּים מְבִיאִים צֶאֱצָאִים. אֵיךְ קוֹרְאִים לָזֶה?', 'רְבִיָּה', ['הֲזָנָה', 'תְּנוּעָה'], 'רְבִיָּה: יְצוּרִים חַיִּים מְבִיאִים צֶאֱצָאִים שֶׁדּוֹמִים לָהֶם.'],
      ['יְצוּרִים חַיִּים אוֹכְלִים. אֵיךְ קוֹרְאִים לָזֶה?', 'הֲזָנָה', ['רְבִיָּה', 'נְשִׁימָה'], 'הֲזָנָה: יְצוּרִים חַיִּים צְרִיכִים מָזוֹן כְּדֵי לִחְיוֹת וְלִגְדֹּל.'],
      ['יְצוּרִים חַיִּים מוֹצִיאִים פְּסֹלֶת מֵהַגּוּף. אֵיךְ קוֹרְאִים לָזֶה?', 'הַפְרָשָׁה', ['גְּדִילָה', 'תִּקְשֹׁרֶת'], 'הַפְרָשָׁה: הַגּוּף מוֹצִיא אֶת מָה שֶׁהוּא לֹא צָרִיךְ.'],
      ['יְצוּרִים חַיִּים מַעֲבִירִים מֵידָע זֶה לָזֶה. אֵיךְ קוֹרְאִים לָזֶה?', 'תִּקְשֹׁרֶת', ['הֲזָנָה', 'הַפְרָשָׁה'], 'תִּקְשֹׁרֶת: הַעֲבָרַת מֵידָע בֵּין יְצוּרִים חַיִּים.'],
      ['אֶבֶן שֶׁמִּתְגַּלְגֶּלֶת בָּהָר הִיא יְצוּר חַי.', false, 'לֹא. הִיא זָזָה, אֲבָל הִיא לֹא נוֹשֶׁמֶת, לֹא אוֹכֶלֶת וְלֹא גְּדֵלָה.'],
      ['צֶמַח לֹא הוֹלֵךְ, אֲבָל הוּא פּוֹנֶה אֶל הָאוֹר. גַּם זֹאת תְּנוּעָה.', true, 'נָכוֹן. גַּם לִצְמָחִים יֵשׁ תְּנוּעָה, אֲבָל הִיא אִטִּית.', '🌻'],
      ['מָה מְשֻׁתָּף לְחָתוּל, לְעֵץ וּלְדָג?', 'כֻּלָּם יְצוּרִים חַיִּים', ['כֻּלָּם שׂוֹחִים', 'כֻּלָּם דּוֹמְמִים'], 'לְכֻלָּם יֵשׁ מְאַפְיְנֵי חַיִּים: הֵם נוֹשְׁמִים, נִזּוֹנִים, גְּדֵלִים וּמִתְרַבִּים.'],
      ['אֵיךְ בּוֹדְקִים אִם מַשֶּׁהוּ הוּא יְצוּר חַי?', 'בּוֹדְקִים מְאַפְיְנֵי חַיִּים', ['בּוֹדְקִים אֶת הַצֶּבַע', 'בּוֹדְקִים אֶת הַמְּחִיר'], 'שׁוֹאֲלִים: הוּא נוֹשֵׁם? נִזּוֹן? גָּדֵל? מִתְרַבֶּה?'],
      ['בְּתַצְפִּית עַל נְמָלִים, מָה חָשׁוּב?', 'לֹא לִפְגֹּעַ בָּהֶן', ['לָקַחַת אוֹתָן הַבַּיְתָה', 'לִשְׁפֹּךְ עֲלֵיהֶן מַיִם'], 'בְּתַצְפִּית מִסְתַּכְּלִים וְלֹא פּוֹגְעִים בְּבַעֲלֵי הַחַיִּים.', '🐜'],
      ['פִּטְרִיָּה גְּדֵלָה וּמִתְרַבָּה. הִיא יְצוּר חַי.', true, 'נָכוֹן. יֵשׁ לָהּ מְאַפְיְנֵי חַיִּים.', '🍄'],
      ['לְמִי יֵשׁ מְאַפְיְנֵי חַיִּים?', 'לִצְמָחִים וּלְבַעֲלֵי חַיִּים', ['רַק לְבַעֲלֵי חַיִּים', 'רַק לִבְנֵי אָדָם'], 'מְאַפְיְנֵי הַחַיִּים מְשֻׁתָּפִים לְכָל הַיְּצוּרִים הַחַיִּים.']
    ],
    life2: [
      ['מָה הַסֵּדֶר בְּחַיֵּי הַפַּרְפַּר?', ['בֵּיצָה', 'זַחַל', 'גֹּלֶם', 'פַּרְפַּר'], 'מֵהַבֵּיצָה בּוֹקֵעַ זַחַל. הַזַּחַל נַעֲשֶׂה גֹּלֶם, וּמֵהַגֹּלֶם יוֹצֵא פַּרְפַּר.'],
      ['מָה הַסֵּדֶר בְּחַיֵּי הַצְּפַרְדֵּעַ?', ['בֵּיצָה', 'רֹאשָׁן', 'צְפַרְדֵּעַ'], 'מֵהַבֵּיצָה בּוֹקֵעַ רֹאשָׁן. הָרֹאשָׁן גָּדֵל וְנַעֲשֶׂה צְפַרְדֵּעַ.'],
      ['מָה הַסֵּדֶר בְּחַיֵּי הַתַּרְנְגֹלֶת?', ['בֵּיצָה', 'אֶפְרוֹחַ', 'תַּרְנְגֹלֶת'], 'מֵהַבֵּיצָה בּוֹקֵעַ אֶפְרוֹחַ. הָאֶפְרוֹחַ גָּדֵל וְנַעֲשֶׂה תַּרְנְגֹלֶת.'],
      ['מָה הַסֵּדֶר בְּחַיֵּי הַצֶּמַח?', ['זֶרַע', 'נֶבֶט', 'צֶמַח', 'פֶּרַח', 'פְּרִי'], 'מֵהַזֶּרַע צוֹמֵחַ נֶבֶט. הַנֶּבֶט גָּדֵל לְצֶמַח, פּוֹרֵחַ וְעוֹשֶׂה פְּרִי.'],
      ['מָה הַסֵּדֶר בְּחַיֵּי הָאָדָם?', ['תִּינוֹק', 'יֶלֶד', 'נַעַר', 'מְבֻגָּר'], 'הָאָדָם נוֹלָד תִּינוֹק, גָּדֵל לְיֶלֶד, לְנַעַר וְלִמְבֻגָּר.'],
      ['מָה בּוֹקֵעַ מֵהַבֵּיצָה שֶׁל פַּרְפַּר?', 'זַחַל', ['פַּרְפַּר קָטָן', 'רֹאשָׁן'], 'מֵהַבֵּיצָה בּוֹקֵעַ זַחַל, וְרַק אַחַר כָּךְ הוּא נַעֲשֶׂה פַּרְפַּר.', '🦋'],
      ['לְמִי יֵשׁ זָנָב וְאֵין רַגְלַיִם, וְהוּא חַי בַּמַּיִם?', 'לְרֹאשָׁן', ['לְאֶפְרוֹחַ', 'לְזַחַל'], 'רֹאשָׁן הוּא צְפַרְדֵּעַ צְעִירָה. יֵשׁ לוֹ זָנָב וְהוּא שׂוֹחֶה.'],
      ['מָה קוֹרֶה לְרֹאשָׁן כְּשֶׁהוּא גָּדֵל?', 'צוֹמְחוֹת לוֹ רַגְלַיִם', ['צוֹמְחוֹת לוֹ כְּנָפַיִם', 'הוּא נַעֲשֶׂה דָּג'], 'לָרֹאשָׁן צוֹמְחוֹת רַגְלַיִם, הַזָּנָב נֶעֱלָם, וְהוּא נַעֲשֶׂה צְפַרְדֵּעַ.', '🐸'],
      ['מָה יוֹצֵא מִתּוֹךְ הַגֹּלֶם?', 'פַּרְפַּר', ['זַחַל', 'בֵּיצָה'], 'בְּתוֹךְ הַגֹּלֶם הַזַּחַל מִשְׁתַּנֶּה, וְיוֹצֵא מִמֶּנּוּ פַּרְפַּר.'],
      ['מָה צוֹמֵחַ מִזֶּרַע?', 'נֶבֶט', ['אֶבֶן', 'אֶפְרוֹחַ'], 'מֵהַזֶּרַע צוֹמֵחַ נֶבֶט קָטָן, וְהוּא גָּדֵל לְצֶמַח.', '🌱'],
      ['אֶפְרוֹחַ שֶׁגָּדֵל נַעֲשֶׂה דּוֹמֶה לְהוֹרָיו.', true, 'נָכוֹן. צֶאֱצָאִים גְּדֵלִים וְנַעֲשִׂים דּוֹמִים לְהוֹרֵיהֶם.', '🐥'],
      ['זַחַל וּפַרְפַּר הֵם אוֹתוֹ בַּעַל חַיִּים בְּגִיל שׁוֹנֶה.', true, 'נָכוֹן. הַזַּחַל מִשְׁתַּנֶּה וְנַעֲשֶׂה פַּרְפַּר.', '🐛'],
      ['יְצוּרִים חַיִּים נִשְׁאָרִים תָּמִיד בְּאוֹתוֹ גֹּדֶל.', false, 'לֹא. כָּל יְצוּר חַי גָּדֵל וּמִתְפַּתֵּחַ.']
    ],
    life3: [
      ['בַּעֲלֵי חַיִּים מְדַבְּרִים בְּמִלִּים כְּמוֹ בְּנֵי אָדָם.', false, 'לֹא. הֵם מַעֲבִירִים מֵידָע בְּקוֹלוֹת, בִּצְבָעִים, בְּרֵיחוֹת וּבִתְנוּעוֹת גּוּף.'],
      ['כֶּלֶב מְכַשְׁכֵּשׁ בַּזָּנָב. בְּדֶרֶךְ כְּלָל הוּא…', 'שָׂמֵחַ', ['יָשֵׁן', 'חוֹלֶה'], 'כִּשְׁכּוּשׁ בַּזָּנָב הוּא תְּנוּעַת גּוּף שֶׁמַּרְאָה שִׂמְחָה.', '🐕'],
      ['חָתוּל חוֹשֵׂף שִׁנַּיִם וּמְסַמֵּר שֵׂעָר. מָה הוּא אוֹמֵר?', 'אַל תִּתְקָרְבוּ', ['בּוֹאוּ לְשַׂחֵק', 'אֲנִי עָיֵף'], 'כָּךְ הֶחָתוּל מַזְהִיר וּמֵגֵן עַל עַצְמוֹ.', '🐈'],
      ['לָמָּה תִּקְשֹׁרֶת חֲשׁוּבָה לְבַעֲלֵי חַיִּים?', 'הִיא עוֹזֶרֶת לָהֶם לִחְיוֹת', ['הִיא רַק מִשְׂחָק', 'הִיא לֹא חֲשׁוּבָה'], 'בְּעֶזְרַת תִּקְשֹׁרֶת הֵם נִזְהָרִים מִסַּכָּנָה וּמוֹצְאִים מָזוֹן.'],
      ['בְּאֵיזֶה חוּשׁ קוֹלְטִים שִׁירָה שֶׁל צִפּוֹר?', 'שְׁמִיעָה', ['רֵיחַ', 'טַעַם'], 'קוֹלוֹת קוֹלְטִים בְּחוּשׁ הַשְּׁמִיעָה.', '🐦'],
      ['בְּאֵיזֶה חוּשׁ הַנְּמָלָה מוֹצֵאת אֶת הַשְּׁבִיל?', 'רֵיחַ', ['רְאִיָּה', 'שְׁמִיעָה'], 'הַנְּמָלִים מַשְׁאִירוֹת שְׁבִיל שֶׁל רֵיחַ, וְהוֹלְכוֹת אַחֲרָיו.', '🐜'],
      ['הַצְּבָעִים הַבּוֹלְטִים שֶׁל הַצִּרְעָה אוֹמְרִים: זְהִירוּת, אֲנִי עוֹקֶצֶת.', true, 'נָכוֹן. צֶבַע בּוֹלֵט מַזְהִיר בַּעֲלֵי חַיִּים אֲחֵרִים.'],
      ['גּוּר בּוֹכֶה וְקוֹרֵא לְאִמּוֹ. גַּם זֹאת תִּקְשֹׁרֶת.', true, 'נָכוֹן. הַגּוּר מַעֲבִיר מֵידָע בְּקוֹל: אֲנִי צָרִיךְ אוֹתָךְ.'],
      ['תִּקְשֹׁרֶת הִיא אֶחָד מִמְּאַפְיְנֵי הַחַיִּים.', true, 'נָכוֹן. כָּל הַיְּצוּרִים הַחַיִּים מְתַקְשְׁרִים עִם הַסְּבִיבָה.'],
      ['דְּבוֹרָה מָצְאָה פְּרָחִים. אֵיךְ הִיא מְסַפֶּרֶת לַדְּבוֹרִים בַּכַּוֶּרֶת?', 'בְּרִקּוּד', ['בְּמִכְתָּב', 'בְּשִׁיר'], 'הַדְּבוֹרָה רוֹקֶדֶת, וְהָרִקּוּד מַרְאֶה אֵיפֹה הַפְּרָחִים.', '🐝'],
      ['בְּאֵילוּ דְּרָכִים בַּעֲלֵי חַיִּים מַעֲבִירִים מֵידָע?', 'קוֹל, צֶבַע, רֵיחַ וּתְנוּעָה', ['רַק בְּמִלִּים', 'רַק בִּכְתָב'], 'יֵשׁ אַרְבַּע דְּרָכִים: קוֹלוֹת, צְבָעִים, רֵיחוֹת וּתְנוּעוֹת גּוּף.'],
      ['צִפּוֹר שֶׁרוֹאָה סַכָּנָה צוֹוַחַת. מָה עוֹשׂוֹת הַצִּפּוֹרִים הָאֲחֵרוֹת?', 'בּוֹרְחוֹת', ['בָּאוֹת לֶאֱכֹל', 'הוֹלְכוֹת לִישֹׁן'], 'הַצְּוָחָה הִיא אַזְהָרָה. הַצִּפּוֹרִים שׁוֹמְעוֹת וּבוֹרְחוֹת.']
    ],
    life4: [
      ['מָה כָּל יְצוּר חַי צָרִיךְ כְּדֵי לִחְיוֹת?', 'מַיִם', ['טֵלֵפוֹן', 'נַעֲלַיִם'], 'בְּלִי מַיִם אַף יְצוּר חַי לֹא יָכוֹל לִחְיוֹת.', '💧'],
      ['צֶמַח יָכוֹל לִגְדֹּל הֵיטֵב בְּלִי אוֹר.', false, 'לֹא. צֶמַח צָרִיךְ אוֹר כְּדֵי לִגְדֹּל.', '🌱'],
      ['מָה צֶמַח מְקַבֵּל מֵהַקַּרְקַע?', 'מַיִם', ['אוֹר', 'רוּחַ'], 'הַשָּׁרָשִׁים שֶׁל הַצֶּמַח שׁוֹתִים מַיִם מֵהַקַּרְקַע.'],
      ['לָמָּה צִפּוֹר בּוֹנָה קֵן?', 'כְּדֵי לְגַדֵּל בּוֹ גּוֹזָלִים', ['כְּדֵי לִשְׂחוֹת בּוֹ', 'כְּדֵי לֶאֱכֹל אוֹתוֹ'], 'הַקֵּן נוֹתֵן לַגּוֹזָלִים הֲגָנָה וְחֹם.', '🐦'],
      ['בְּלִי אֲוִיר בַּעֲלֵי חַיִּים לֹא יְכוֹלִים לִחְיוֹת.', true, 'נָכוֹן. הֵם צְרִיכִים אֲוִיר כְּדֵי לִנְשֹׁם.'],
      ['דָּג צָרִיךְ מַיִם גַּם כְּדֵי לִנְשֹׁם.', true, 'נָכוֹן. הַדָּג נוֹשֵׁם בַּמַּיִם בְּעֶזְרַת זִימִים.', '🐟'],
      ['מְגַדְּלִים חִלָּזוֹן בַּכִּתָּה. מָה שָׂמִים לוֹ?', 'עָלִים וּמְעַט מַיִם', ['סֻכָּרִיּוֹת', 'חוֹל יָבֵשׁ בִּלְבַד'], 'מְכִינִים לוֹ סְבִיבָה עִם מָזוֹן, לַחוּת וּמַחֲסֶה.', '🐌'],
      ['חָתוּל מְסַמֵּר שֵׂעָר מוּל כֶּלֶב. בִּשְׁבִיל מָה?', 'הֲגָנָה', ['מָזוֹן', 'מַיִם'], 'כָּךְ הֶחָתוּל נִרְאֶה גָּדוֹל יוֹתֵר, וּמֵגֵן עַל עַצְמוֹ.', '🐈'],
      ['בַּחֹרֶף הַקַּר צִפּוֹר מְנַפַּחַת נוֹצוֹת. בִּשְׁבִיל מָה?', 'כְּדֵי לִשְׁמֹר עַל חֹם', ['כְּדֵי לִשְׁתּוֹת', 'כְּדֵי לִמְצֹא מָזוֹן'], 'הַנּוֹצוֹת הַמְּנֻפָּחוֹת שׁוֹמְרוֹת עַל חֹם הַגּוּף.', '🐦'],
      ['שְׁנֵי צְמָחִים זֵהִים: אֶחָד בָּאוֹר וְאֶחָד בָּאָרוֹן. מָה בּוֹדְקִים?', 'אִם צֶמַח צָרִיךְ אוֹר', ['אִם צֶמַח צָרִיךְ מַיִם', 'אִם צֶמַח אוֹהֵב רַעַשׁ'], 'מְשַׁנִּים רַק אֶת הָאוֹר, וְכָךְ בּוֹדְקִים אִם הָאוֹר חָשׁוּב.'],
      ['בְּנִסּוּי עַל אוֹר מַשְׁקִים אֶת שְׁנֵי הַצְּמָחִים בְּאוֹתָהּ כַּמּוּת מַיִם.', true, 'נָכוֹן. מְשַׁנִּים רַק דָּבָר אֶחָד: אֶת הָאוֹר.'],
      ['תְּנוּעָה עוֹזֶרֶת לְבַעֲלֵי חַיִּים לְהַשִּׂיג מָזוֹן.', true, 'נָכוֹן. הֵם זָזִים כְּדֵי לִמְצֹא מָזוֹן, מַיִם וּמַחֲסֶה.'],
      ['מָה צֶמַח צָרִיךְ כְּדֵי לִגְדֹּל?', 'מַיִם, אוֹר, אֲוִיר וְקַרְקַע', ['רַק קַרְקַע', 'רַק צֶבַע יָרֹק'], 'צֶמַח צָרִיךְ מַיִם, אוֹר, אֲוִיר, קַרְקַע וְחֹם מַתְאִים.', '🌱']
    ],
    mat1: [
      ['שֻׁלְחָן עָשׂוּי מֵעֵץ. מָה כָּאן הַחֹמֶר?', 'עֵץ', ['שֻׁלְחָן'], 'הַשֻּׁלְחָן הוּא הַגּוּף. הָעֵץ הוּא הַחֹמֶר שֶׁמִּמֶּנּוּ הוּא עָשׂוּי.'],
      ['כּוֹס עֲשׂוּיָה מִזְּכוּכִית. מָה כָּאן הַגּוּף?', 'כּוֹס', ['זְכוּכִית'], 'הַכּוֹס הִיא הַגּוּף. הַזְּכוּכִית הִיא הַחֹמֶר.'],
      ['מֵאֵיזֶה בַּעַל חַיִּים מְקַבְּלִים צֶמֶר?', 'מִכִּבְשָׂה', ['מִתַּרְנְגֹלֶת', 'מִדָּג'], 'צֶמֶר הוּא חֹמֶר שֶׁבָּא מִיצוּר חַי: מֵהַכִּבְשָׂה.', '🧶'],
      ['מִמָּה עוֹשִׂים נְיָר?', 'מֵעֵצִים', ['מֵאֲבָנִים', 'מִמַּיִם'], 'נְיָר עוֹשִׂים מֵעֵץ. לָכֵן חָשׁוּב לֹא לְבַזְבֵּז נְיָר.', '📄'],
      ['מִמָּה עוֹשִׂים זְכוּכִית?', 'מֵחוֹל', ['מֵעֵץ', 'מִצֶּמֶר'], 'זְכוּכִית עוֹשִׂים מֵחוֹל שֶׁמְּחַמְּמִים בְּחֹם גָּבוֹהַּ מְאוֹד.'],
      ['מֵעֵץ עוֹשִׂים גַּם שֻׁלְחָן וְגַם עִפָּרוֹן. מֵאוֹתוֹ חֹמֶר עוֹשִׂים גּוּפִים שׁוֹנִים.', true, 'נָכוֹן. הַחֹמֶר אוֹתוֹ חֹמֶר, וְהַגּוּפִים שׁוֹנִים.'],
      ['כַּדּוּר מִגּוּמִי וְכַדּוּר מִזְּכוּכִית עֲשׂוּיִים מֵאוֹתוֹ חֹמֶר.', false, 'לֹא. הַצּוּרָה דּוֹמָה, אֲבָל הַחֳמָרִים שׁוֹנִים.'],
      ['גַּם הַגּוּף שֶׁל יְצוּרִים חַיִּים עָשׂוּי מֵחֳמָרִים.', true, 'נָכוֹן. כָּל גּוּף, חַי אוֹ דּוֹמֵם, עָשׂוּי מֵחֳמָרִים.'],
      ['מֵאֵיפֹה מְקַבְּלִים כֻּתְנָה לְחֻלְצוֹת?', 'מִצֶּמַח', ['מִסֶּלַע', 'מִדָּג'], 'כֻּתְנָה גְּדֵלָה עַל צֶמַח הַכֻּתְנָה.', '👕'],
      ['מָה מֵאֵלֶּה הוּא חֹמֶר וְלֹא גּוּף?', 'בַּרְזֶל', ['פַּטִּישׁ', 'מַסְמֵר'], 'פַּטִּישׁ וּמַסְמֵר הֵם גּוּפִים. בַּרְזֶל הוּא הַחֹמֶר שֶׁלָּהֶם.'],
      ['מָה מֵאֵלֶּה הוּא גּוּף?', 'כַּפִּית', ['מַתֶּכֶת', 'פְּלַסְטִיק'], 'כַּפִּית הִיא גּוּף. מַתֶּכֶת וּפְלַסְטִיק הֵם חֳמָרִים.', '🥄']
    ],
    mat2: [
      ['מֻתָּר לִטְעֹם חֹמֶר שֶׁלֹּא מַכִּירִים כְּדֵי לִבְדֹּק אוֹתוֹ.', false, 'לֹא! טוֹעֲמִים רַק מָזוֹן שֶׁמְּבֻגָּר נָתַן. חֹמֶר לֹא מֻכָּר יָכוֹל לִהְיוֹת מְסֻכָּן.'],
      ['דֶּרֶךְ חֹמֶר שָׁקוּף…', 'רוֹאִים', ['לֹא רוֹאִים', 'שׁוֹמְעִים'], 'חֹמֶר שָׁקוּף מַעֲבִיר אוֹר, וְלָכֵן רוֹאִים דַּרְכּוֹ.'],
      ['אֵיךְ קוֹרְאִים לְחֹמֶר שֶׁלֹּא רוֹאִים דַּרְכּוֹ?', 'אָטוּם', ['שָׁקוּף', 'רַךְ'], 'חֹמֶר אָטוּם לֹא מַעֲבִיר אוֹר, וְלֹא רוֹאִים דַּרְכּוֹ.'],
      ['אֶבֶן וּבַרְזֶל הֵם חֳמָרִים…', 'קָשִׁים', ['רַכִּים', 'שְׁקוּפִים'], 'לוֹחֲצִים עֲלֵיהֶם, וְהַצּוּרָה שֶׁלָּהֶם לֹא מִשְׁתַּנָּה.'],
      ['שְׁנֵי מוֹטוֹת נִרְאִים דּוֹמִים. אֵיךְ בּוֹדְקִים אִם הֵם מֵאוֹתוֹ חֹמֶר?', 'בּוֹדְקִים תְּכוּנוֹת', ['מְנַחֲשִׁים', 'סוֹפְרִים אוֹתָם'], 'בּוֹדְקִים: צֶבַע, קָשֶׁה אוֹ רַךְ, צָף אוֹ שׁוֹקֵעַ, שָׁקוּף אוֹ אָטוּם.'],
      ['רוֹצִים לִבְדֹּק אִם חֹמֶר צָף. מָה צָרִיךְ?', 'קְעָרָה עִם מַיִם', ['פַּנָּס', 'מִסְפָּרַיִם'], 'שָׂמִים אֶת הַחֹמֶר בַּמַּיִם וְרוֹאִים: צָף אוֹ שׁוֹקֵעַ.'],
      ['מְמַיְּנִים חֲפָצִים לְפִי צֶבַע. אֵיזֶה חוּשׁ עוֹזֵר?', 'רְאִיָּה', ['טַעַם', 'שְׁמִיעָה'], 'אֶת הַצֶּבַע רוֹאִים בָּעֵינַיִם.'],
      ['לְכָל חֹמֶר יֵשׁ תְּכוּנוֹת מִשֶּׁלּוֹ.', true, 'נָכוֹן. לְפִי הַתְּכוּנוֹת מְזַהִים אֶת הַחֹמֶר.'],
      ['בּוֹדְקִים חֹמֶר בְּתֵבָה סְגוּרָה, בְּלִי לִרְאוֹת. אֵיזֶה חוּשׁ עוֹזֵר?', 'מִשּׁוּשׁ', ['רְאִיָּה', 'טַעַם'], 'נוֹגְעִים בַּיָּדַיִם וּמַרְגִּישִׁים: קָשֶׁה אוֹ רַךְ, חָלָק אוֹ מְחֻסְפָּס.']
    ],
    mat3: [
      ['בּוֹנִים בַּיִת מֵאֶבֶן, כִּי הִיא…', 'קָשָׁה', ['שְׁקוּפָה', 'רַכָּה'], 'אֶבֶן קָשָׁה וַחֲזָקָה, וְלָכֵן הַבַּיִת עוֹמֵד.'],
      ['עוֹשִׂים חַלּוֹן מִזְּכוּכִית, כִּי הִיא…', 'שְׁקוּפָה', ['רַכָּה', 'צָפָה'], 'דֶּרֶךְ זְכוּכִית שְׁקוּפָה רוֹאִים, וְאוֹר נִכְנָס לַחֶדֶר.'],
      ['עוֹשִׂים גַּלְשָׁן מֵחֹמֶר שֶׁ…', 'צָף', ['שׁוֹקֵעַ', 'נָמֵס'], 'הַגַּלְשָׁן צָרִיךְ לָצוּף עַל הַמַּיִם.'],
      ['מְמַלְּאִים כָּרִית בְּחֹמֶר…', 'רַךְ', ['קָשֶׁה', 'שָׁקוּף'], 'עַל חֹמֶר רַךְ נָעִים לְהַנִּיחַ אֶת הָרֹאשׁ.'],
      ['בֹּשֶׂם עוֹשִׂים מֵחֹמֶר שֶׁיֵּשׁ לוֹ…', 'רֵיחַ נָעִים', ['טַעַם חָמוּץ', 'צֶבַע שָׁחֹר'], 'מִשְׁתַּמְּשִׁים בְּבֹשֶׂם בִּגְלַל הָרֵיחַ שֶׁלּוֹ.'],
      ['מְעִיל גֶּשֶׁם עוֹשִׂים מֵחֹמֶר שֶׁ…', 'לֹא מַעֲבִיר מַיִם', ['סוֹפֵג מַיִם', 'נָמֵס בַּמַּיִם'], 'כָּךְ הַגֶּשֶׁם לֹא מַגִּיעַ אֶל הַגּוּף.', '☔'],
      ['מֵאֵיזֶה חֹמֶר כְּדַאי לְהָכִין צַעֲצוּעַ לָאַמְבַּטְיָה?', 'פְּלַסְטִיק', ['נְיָר', 'בַּרְזֶל'], 'פְּלַסְטִיק צָף וְלֹא נֶהֱרָס בַּמַּיִם.', '🛁'],
      ['מֵאֵיזֶה חֹמֶר כְּדַאי לְהָכִין מִטְרִיָּה?', 'בַּד שֶׁלֹּא מַעֲבִיר מַיִם', ['נְיָר דַּק', 'צֶמֶר גֶּפֶן'], 'הַמִּטְרִיָּה צְרִיכָה לַעֲצֹר אֶת הַגֶּשֶׁם.', '☂️'],
      ['פַּעַם הֶעֱבִירוּ גִּזְעֵי עֵצִים עַל הַנָּהָר. לָמָּה זֶה אֶפְשָׁרִי?', 'כִּי עֵץ צָף', ['כִּי עֵץ שָׁקוּף', 'כִּי עֵץ מָתוֹק'], 'עֵץ צָף עַל הַמַּיִם, וְהַנָּהָר סוֹחֵב אוֹתוֹ.'],
      ['כּוֹס מִזְּכוּכִית וְכוֹס מִפְּלַסְטִיק. אֵיזוֹ נִשְׁבֶּרֶת בְּקַלּוּת?', 'הַכּוֹס מִזְּכוּכִית', ['הַכּוֹס מִפְּלַסְטִיק'], 'זְכוּכִית נִשְׁבֶּרֶת כְּשֶׁהִיא נוֹפֶלֶת. פְּלַסְטִיק בְּדֶרֶךְ כְּלָל לֹא.'],
      ['בּוֹחֲרִים חֹמֶר לְמוּצָר לְפִי הַתְּכוּנוֹת שֶׁל הַחֹמֶר.', true, 'נָכוֹן. חוֹשְׁבִים מָה הַמּוּצָר צָרִיךְ לַעֲשׂוֹת, וּבוֹחֲרִים חֹמֶר מַתְאִים.'],
      ['שְׁתֵּי מִטְרִיּוֹת: מִבַּד וּמִנְּיָר. אֵיךְ בּוֹדְקִים אֵיזוֹ טוֹבָה יוֹתֵר?', 'שׁוֹפְכִים מַיִם עַל שְׁתֵּיהֶן', ['מְנַחֲשִׁים', 'בּוֹחֲרִים לְפִי הַצֶּבַע'], 'בּוֹדְקִים וּמַשְׁוִים, וְאָז יֵשׁ רְאָיָה.']
    ],
    mat4: [
      ['תְּרוּפָה לוֹקְחִים רַק מִמְּבֻגָּר.', true, 'נָכוֹן. רַק מְבֻגָּר יוֹדֵעַ אֵיזוֹ תְּרוּפָה לָתֵת וְכַמָּה.', '💊'],
      ['מָצָאנוּ כַּדּוּר צִבְעוֹנִי עַל הָרִצְפָּה. מָה עוֹשִׂים?', 'נוֹתְנִים לִמְבֻגָּר', ['טוֹעֲמִים אוֹתוֹ', 'נוֹתְנִים לְאָח קָטָן'], 'זֹאת יְכוֹלָה לִהְיוֹת תְּרוּפָה. תְּרוּפָה הִיא לֹא סֻכָּרִיָּה.', '💊'],
      ['מֻתָּר לְהָרִיחַ בַּקְבּוּק שֶׁל חֹמֶר נִקּוּי.', false, 'לֹא. גַּם הָרֵיחַ שֶׁל חֹמֶר מְסֻכָּן יָכוֹל לְהַזִּיק.'],
      ['אֵיפֹה שׁוֹמְרִים חָמְרֵי נִקּוּי?', 'בְּמָקוֹם גָּבוֹהַּ וְסָגוּר', ['לְיַד הַמִּיץ', 'עַל הָרִצְפָּה'], 'כָּךְ יְלָדִים קְטַנִּים לֹא מַגִּיעִים אֲלֵיהֶם.'],
      ['מֻתָּר לִשְׁפֹּךְ חֹמֶר נִקּוּי לְבַקְבּוּק שֶׁל מִיץ.', false, 'לֹא. מִישֶׁהוּ יָכוֹל לַחְשֹׁב שֶׁזֶּה מִיץ וְלִשְׁתּוֹת.'],
      ['אֵיךְ יוֹדְעִים שֶׁבַּבַּקְבּוּק יֵשׁ חֹמֶר מְסֻכָּן?', 'לְפִי הַסֵּמֶל וְהַכָּתוּב', ['לְפִי הַצֶּבַע הַיָּפֶה', 'לְפִי הַטַּעַם'], 'עַל הָאֲרִיזָה יֵשׁ סֵמֶל אַזְהָרָה וּמִלִּים שֶׁמַּזְהִירוֹת.'],
      ['חֹמֶר נִקּוּי נִשְׁפַּךְ עַל הַיָּד. מָה עוֹשִׂים?', 'שׁוֹטְפִים בְּמַיִם וְקוֹרְאִים לִמְבֻגָּר', ['מְנַגְּבִים בַּחֻלְצָה', 'לֹא עוֹשִׂים כְּלוּם'], 'שׁוֹטְפִים מִיָּד בְּהַרְבֵּה מַיִם, וּמְסַפְּרִים לִמְבֻגָּר.'],
      ['תַּרְסִיס נֶגֶד יַתּוּשִׁים הוּא חֹמֶר הַדְבָּרָה.', true, 'נָכוֹן. חֹמֶר הַדְבָּרָה פּוֹגֵעַ בְּמַזִּיקִים, וְהוּא מְסֻכָּן גַּם לָנוּ.'],
      ['גַּם תְּרוּפָה יְכוֹלָה לְהַזִּיק, אִם לוֹקְחִים אוֹתָהּ בְּלִי צֹרֶךְ.', true, 'נָכוֹן. תְּרוּפָה עוֹזֶרֶת רַק כְּשֶׁלּוֹקְחִים אוֹתָהּ נָכוֹן.'],
      ['עַל בַּקְבּוּק יֵשׁ סֵמֶל אַזְהָרָה. מָה עוֹשִׂים?', 'לֹא נוֹגְעִים וְקוֹרְאִים לִמְבֻגָּר', ['פּוֹתְחִים וּמְרִיחִים', 'טוֹעֲמִים קְצָת'], 'סֵמֶל אַזְהָרָה אוֹמֵר: הַחֹמֶר מְסֻכָּן. רַק מְבֻגָּר מְטַפֵּל בּוֹ.']
    ],
    mat5: [
      ['אֵיךְ מְכִינִים שַׁלְגּוֹן מִמִּיץ?', 'מְקָרְרִים בַּמַּקְפִּיא', ['מְחַמְּמִים בְּסִיר', 'מְעַרְבְּבִים מַהֵר'], 'בְּקֵרוּר הַמִּיץ הַנּוֹזְלִי קוֹפֵא וְנַעֲשֶׂה מוּצָק.'],
      ['רוֹצִים לְצַפּוֹת תּוּתִים בְּשׁוֹקוֹלָד. מָה עוֹשִׂים לַשּׁוֹקוֹלָד?', 'מְחַמְּמִים עַד שֶׁהוּא נָמֵס', ['מְקָרְרִים בַּמַּקְפִּיא', 'שׁוֹטְפִים בְּמַיִם'], 'שׁוֹקוֹלָד שֶׁנָּמֵס הוּא נוֹזֵל, וְאֶפְשָׁר לִטְבֹּל בּוֹ תּוּתִים.', '🍓'],
      ['קֶרַח וּמַיִם הֵם אוֹתוֹ חֹמֶר.', true, 'נָכוֹן. קֶרַח הוּא מַיִם בְּמַצָּב מוּצָק.'],
      ['שַׁעֲוָה נוֹזְלִית מִתְקָרֶרֶת. מָה יִקְרֶה לָהּ?', 'הִיא תַּחֲזֹר לִהְיוֹת מוּצָקָה', ['הִיא תֵּעָלֵם', 'הִיא תַּהֲפֹךְ לְמַיִם'], 'בְּקֵרוּר נוֹזֵל חוֹזֵר לִהְיוֹת מוּצָק.', '🕯️'],
      ['שׁוֹפְכִים מִיץ מִכּוֹס לִקְעָרָה. מָה מִשְׁתַּנֶּה?', 'הַצּוּרָה שֶׁל הַמִּיץ', ['הַטַּעַם שֶׁל הַמִּיץ', 'הַצֶּבַע שֶׁל הַמִּיץ'], 'נוֹזֵל מְקַבֵּל אֶת צוּרַת הַכְּלִי שֶׁהוּא נִמְצָא בּוֹ.'],
      ['מַעֲבִירִים אֶבֶן מִכּוֹס לִקְעָרָה. הַצּוּרָה שֶׁל הָאֶבֶן מִשְׁתַּנָּה.', false, 'לֹא. לְמוּצָק יֵשׁ צוּרָה מִשֶּׁלּוֹ, וְהִיא לֹא מִשְׁתַּנָּה בִּכְלִי אַחֵר.'],
      ['מָה גּוֹרֵם לְקֶרַח לַהֲפֹךְ לְמַיִם?', 'חִמּוּם', ['קֵרוּר', 'עִרְבּוּב'], 'בְּחִמּוּם מוּצָק נָמֵס וְנַעֲשֶׂה נוֹזֵל.'],
      ['מָה גּוֹרֵם לְמַיִם לַהֲפֹךְ לְקֶרַח?', 'קֵרוּר', ['חִמּוּם', 'רוּחַ'], 'בְּקֵרוּר נוֹזֵל קוֹפֵא וְנַעֲשֶׂה מוּצָק.'],
      ['מָה קוֹרֶה לְחֶמְאָה עַל מַחֲבַת חַמָּה?', 'הִיא נְמַסָּה', ['הִיא קוֹפֵאת', 'הִיא מִתְקַשָּׁה'], 'הַחֹם הוֹפֵךְ אֶת הַחֶמְאָה הַמּוּצָקָה לְנוֹזֵל.'],
      ['נוֹזֵל אֶפְשָׁר לִשְׁפֹּךְ מִכְּלִי לִכְלִי.', true, 'נָכוֹן. נוֹזֵל זוֹרֵם וְנִשְׁפָּךְ.'],
      ['שָׁכַחְנוּ שַׁלְגּוֹן עַל הַשֻּׁלְחָן בְּיוֹם חַם. מָה נִמְצָא אַחֲרֵי שָׁעָה?', 'שְׁלוּלִית שֶׁל מִיץ', ['שַׁלְגּוֹן גָּדוֹל יוֹתֵר', 'שַׁלְגּוֹן קָשֶׁה יוֹתֵר'], 'בַּחֹם הַשַּׁלְגּוֹן הַמּוּצָק נָמֵס וְנַעֲשֶׂה נוֹזֵל.']
    ],
    tech1: [
      ['גָּדֵר סְבִיב הֶחָצֵר נוֹתֶנֶת…', 'הֲגָנָה', ['מָזוֹן', 'אוֹר'], 'גָּדֵר הִיא פִּתְרוֹן לַצֹּרֶךְ בַּהֲגָנָה.'],
      ['מָה צִנּוֹרוֹת מְבִיאִים אֶל הַבַּיִת?', 'מַיִם', ['חוֹל', 'סְפָרִים'], 'צִנּוֹרוֹת הֵם פִּתְרוֹן לַצֹּרֶךְ בְּמַיִם זְמִינִים בַּבַּיִת.', '🚰'],
      ['לְאָדָם קָשֶׁה לִשְׁמֹעַ. מָה יַעֲזֹר לוֹ?', 'מַכְשִׁיר שְׁמִיעָה', ['מִשְׁקָפַיִם', 'מִטְרִיָּה'], 'מַכְשִׁיר שְׁמִיעָה מַגְבִּיר אֶת הַקּוֹל.'],
      ['לְאָדָם קָשֶׁה לָלֶכֶת. מָה יַעֲזֹר לוֹ?', 'כִּסֵּא גַּלְגַּלִּים', ['מִשְׁקָפַיִם', 'שָׁעוֹן'], 'כִּסֵּא גַּלְגַּלִּים עוֹזֵר לָנוּעַ מִמָּקוֹם לְמָקוֹם.'],
      ['לְאָדָם קָשֶׁה לִרְאוֹת מֵרָחוֹק. מָה יַעֲזֹר לוֹ?', 'מִשְׁקָפַיִם', ['אָזְנִיּוֹת', 'מַפְתֵּחַ'], 'מִשְׁקָפַיִם עוֹזְרִים לִרְאוֹת בְּרוּר.', '👓'],
      ['אָדָם לֹא שׁוֹמֵעַ אֶת פַּעֲמוֹן הַדֶּלֶת. אֵיזֶה פִּתְרוֹן מַתְאִים?', 'נוּרָה שֶׁמְּהַבְהֶבֶת', ['פַּעֲמוֹן שָׁקֵט יוֹתֵר', 'דֶּלֶת כְּבֵדָה'], 'אֶת הָאוֹר הוּא יִרְאֶה, גַּם אִם אֶת הַצִּלְצוּל לֹא יִשְׁמַע.'],
      ['קֹדֶם יֵשׁ צֹרֶךְ, וְאַחַר כָּךְ מַמְצִיאִים לוֹ פִּתְרוֹן.', true, 'נָכוֹן. כָּל מוּצָר הִתְחִיל מִצֹּרֶךְ אוֹ מִבְּעָיָה.'],
      ['מְכוֹנִית, אוֹטוֹבּוּס וְרַכֶּבֶת עוֹנִים עַל אוֹתוֹ צֹרֶךְ. מָה הַצֹּרֶךְ?', 'לְהַגִּיעַ מִמָּקוֹם לְמָקוֹם', ['לִרְאוֹת בַּחֹשֶׁךְ', 'לִשְׁמֹר עַל חֹם'], 'כְּלֵי תַּחְבּוּרָה עוֹזְרִים לְהַגִּיעַ מַהֵר וּבְקַלּוּת.', '🚌'],
      ['בְּמָה עוֹזֵר מַזְגָּן בַּקַּיִץ?', 'לְקָרֵר אֶת הַחֶדֶר', ['לְהָאִיר אֶת הַחֶדֶר', 'לְנַקּוֹת אֶת הַחֶדֶר'], 'הַמַּזְגָּן הוּא פִּתְרוֹן לַצֹּרֶךְ בְּחֹם מַתְאִים.'],
      ['חַקְלָאוּת הִיא פִּתְרוֹן לַצֹּרֶךְ בְּ…', 'מָזוֹן', ['מִשְׂחָקִים', 'תַּחְבּוּרָה'], 'בַּשָּׂדֶה וּבַמַּטָּע מְגַדְּלִים מָזוֹן לִבְנֵי הָאָדָם.', '🌾'],
      ['עֵץ שֶׁגָּדֵל בַּיַּעַר הוּא מוּצָר שֶׁהָאָדָם הִמְצִיא.', false, 'לֹא. הָעֵץ גָּדֵל בַּטֶּבַע. שֻׁלְחָן מֵעֵץ הוּא מוּצָר שֶׁהָאָדָם עָשָׂה.', '🌳'],
      ['טֶכְנוֹלוֹגְיָה מַגְבִּירָה אֶת הַיְּכֹלֶת שֶׁל הָאָדָם.', true, 'נָכוֹן. בְּעֶזְרַת מוּצָרִים אֲנַחְנוּ רוֹאִים רָחוֹק, נוֹסְעִים מַהֵר וּמְרִימִים דְּבָרִים כְּבֵדִים.']
    ],
    tech2: [
      ['לָמָּה הַגַּלְגַּל עָגֹל?', 'כְּדֵי שֶׁיִּתְגַּלְגֵּל', ['כְּדֵי שֶׁיִּהְיֶה יָפֶה', 'כְּדֵי שֶׁיַּעֲמֹד בַּמָּקוֹם'], 'צוּרָה עֲגֻלָּה מִתְגַּלְגֶּלֶת בְּקַלּוּת.', '🚲'],
      ['מָה מַתְאִים לַאֲכִילַת מָרָק?', 'כַּף', ['מַזְלֵג', 'סַכִּין'], 'לַכַּף יֵשׁ שֶׁקַע שֶׁמַּחֲזִיק נוֹזֵל.', '🥣'],
      ['לָמָּה לַסִּיר יֵשׁ יָדִיּוֹת?', 'כְּדֵי לְהָרִים אוֹתוֹ בְּלִי לְהִכָּווֹת', ['כְּדֵי שֶׁיִּהְיֶה כָּבֵד', 'רַק לְקִשּׁוּט'], 'הַיָּדִיּוֹת רְחוֹקוֹת מֵהַחֹם, וְאֶפְשָׁר לֶאֱחֹז בָּהֶן.'],
      ['לָמָּה לְבַקְבּוּק יֵשׁ פְּקָק?', 'כְּדֵי שֶׁהַמַּיִם לֹא יִשָּׁפְכוּ', ['כְּדֵי שֶׁיִּהְיֶה גָּבוֹהַּ', 'כְּדֵי שֶׁיָּצוּף'], 'הַפְּקָק סוֹגֵר אֶת הַפֶּתַח שֶׁל הַבַּקְבּוּק.'],
      ['לָמָּה לְכִסֵּא יֵשׁ מִשְׁעֶנֶת?', 'כְּדֵי לָשֶׁבֶת בְּנוֹחוּת', ['כְּדֵי שֶׁיִּסַּע', 'כְּדֵי שֶׁיָּאִיר'], 'הַמִּשְׁעֶנֶת תּוֹמֶכֶת בַּגַּב.'],
      ['לָמָּה לְמִסְפָּרַיִם שֶׁל יְלָדִים יֵשׁ קָצֶה עָגֹל?', 'כְּדֵי לֹא לְהִפָּצַע', ['כְּדֵי לַחְתֹּךְ מַהֵר', 'כְּדֵי שֶׁיִּהְיוּ כְּבֵדִים'], 'מוּצָר טוֹב הוּא גַּם מוּצָר בָּטוּחַ.', '✂️'],
      ['חַלּוֹן וְקִיר: דֶּרֶךְ מָה רוֹאִים הַחוּצָה?', 'דֶּרֶךְ הַחַלּוֹן', ['דֶּרֶךְ הַקִּיר'], 'הַחַלּוֹן עָשׂוּי מִזְּכוּכִית שְׁקוּפָה. הַקִּיר אָטוּם.'],
      ['הַקִּיר אָטוּם וְהַחַלּוֹן שָׁקוּף. שְׁנֵיהֶם מְגִנִּים מֵרוּחַ וּמִגֶּשֶׁם.', true, 'נָכוֹן. שְׁנֵיהֶם מְגִנִּים, אֲבָל רַק דֶּרֶךְ הַחַלּוֹן רוֹאִים.'],
      ['מָה הַסֵּדֶר כְּשֶׁמְּכִינִים מוּצָר?', ['מְזַהִים צֹרֶךְ', 'מַעֲלִים רַעְיוֹנוֹת', 'בּוֹחֲרִים רַעְיוֹן', 'בּוֹנִים', 'בּוֹדְקִים'], 'קֹדֶם מְבִינִים מָה צָרִיךְ. אַחַר כָּךְ חוֹשְׁבִים, בּוֹחֲרִים, בּוֹנִים וּבוֹדְקִים.'],
      ['רוֹצִים לְהָכִין מַעֲמָד לְסֵפֶר. מָה עוֹשִׂים קֹדֶם?', 'חוֹשְׁבִים מָה הוּא צָרִיךְ לַעֲשׂוֹת', ['צוֹבְעִים אוֹתוֹ', 'מְקַשְּׁטִים אוֹתוֹ'], 'קֹדֶם מַגְדִּירִים אֶת הַצֹּרֶךְ: הַמַּעֲמָד צָרִיךְ לְהַחֲזִיק סֵפֶר פָּתוּחַ.', '📖'],
      ['בָּנִינוּ מַעֲמָד לְסֵפֶר, וְהוּא נוֹפֵל. מָה עוֹשִׂים?', 'בּוֹדְקִים וּמְשַׁפְּרִים', ['מְוַתְּרִים', 'זוֹרְקִים אֶת הַסֵּפֶר'], 'בּוֹדְקִים מָה לֹא עָבַד, וּמְתַקְּנִים. כָּךְ מְשַׁפְּרִים מוּצָר.'],
      ['מֵחֵמָר רָטֹב אֶפְשָׁר לְהָכִין כְּלִי, כִּי אֶפְשָׁר לָתֵת לוֹ צוּרָה.', true, 'נָכוֹן. חֵמָר רָטֹב רַךְ, וּכְשֶׁהוּא מִתְיַבֵּשׁ הוּא קָשֶׁה.'],
      ['בְּמָה עוֹזְרִים כְּלֵי כְּתִיבָה, כְּמוֹ עִפָּרוֹן?', 'לִשְׁמֹר מֵידָע', ['לְבַשֵּׁל', 'לִנְסֹעַ'], 'כּוֹתְבִים כְּדֵי לִזְכֹּר וּכְדֵי לְהַעֲבִיר מֵידָע.', '✏️'],
      ['לְמִי מַתְאִים כִּסֵּא נָמוּךְ וְקָטָן?', 'לְיֶלֶד קָטָן', ['לְאָדָם גָּבוֹהַּ', 'לְפִיל'], 'הַגֹּדֶל שֶׁל הַמּוּצָר מַתְאִים לְמִי שֶׁמִּשְׁתַּמֵּשׁ בּוֹ.'],
      ['מַגָּפַיִם לַגֶּשֶׁם הֵם גְּבוֹהִים. לָמָּה?', 'כְּדֵי שֶׁמַּיִם לֹא יִכָּנְסוּ', ['כְּדֵי לָרוּץ מַהֵר', 'כְּדֵי שֶׁיִּהְיֶה קַר'], 'הַצּוּרָה הַגְּבוֹהָה שׁוֹמֶרֶת שֶׁהָרֶגֶל תִּשָּׁאֵר יְבֵשָׁה.'],
      ['לָמָּה לְמַטְאֲטֵא יֵשׁ מַקֵּל אָרֹךְ?', 'כְּדֵי לֹא לְהִתְכּוֹפֵף', ['כְּדֵי שֶׁיָּעוּף', 'כְּדֵי שֶׁיִּהְיֶה כָּבֵד'], 'הַמַּקֵּל הָאָרֹךְ מַגִּיעַ לָרִצְפָּה כְּשֶׁעוֹמְדִים.']
    ],
    tech3: [
      ['כֵּלִים חַד־פַּעֲמִיִּים נוֹחִים, אֲבָל הֵם יוֹצְרִים הַרְבֵּה…', 'פְּסֹלֶת', ['מַיִם', 'פְּרָחִים'], 'מִשְׁתַּמְּשִׁים בָּהֶם פַּעַם אַחַת וְזוֹרְקִים. כָּךְ מִצְטַבֶּרֶת פְּסֹלֶת.'],
      ['מְכוֹנִית עוֹזֶרֶת לְהַגִּיעַ מַהֵר. מָה הַנֶּזֶק שֶׁלָּהּ?', 'הִיא מְזַהֶמֶת אֶת הָאֲוִיר', ['הִיא מַרְטִיבָה אֶת הַכְּבִישׁ', 'אֵין לָהּ נֶזֶק'], 'לְמוּצָרִים יֵשׁ תּוֹעֶלֶת, וְלִפְעָמִים גַּם נֶזֶק.', '🚗'],
      ['אֵיךְ מַפְחִיתִים פְּסֹלֶת בִּמְסִבַּת כִּתָּה?', 'מְבִיאִים כֵּלִים רַב־פַּעֲמִיִּים', ['קוֹנִים עוֹד שַׂקִּיּוֹת', 'זוֹרְקִים הַכֹּל לֶחָצֵר'], 'כֵּלִים רַב־פַּעֲמִיִּים שׁוֹטְפִים, וּמִשְׁתַּמְּשִׁים בָּהֶם שׁוּב.'],
      ['מָה זֶה מִחְזוּר?', 'עוֹשִׂים מִפְּסֹלֶת מוּצָר חָדָשׁ', ['זוֹרְקִים פְּסֹלֶת לַיָּם', 'קוֹבְרִים פְּסֹלֶת בַּחוֹל'], 'בְּמִחְזוּר מִשְׁתַּמְּשִׁים שׁוּב בַּחֹמֶר, וְכָךְ יֵשׁ פָּחוֹת פְּסֹלֶת.', '♻️'],
      ['שַׂקִּית פְּלַסְטִיק מִתְפָּרֶקֶת בָּאֲדָמָה בְּתוֹךְ שְׁבוּעַיִם.', false, 'לֹא. פְּלַסְטִיק נִשְׁאָר בָּאֲדָמָה שָׁנִים רַבּוֹת מְאוֹד.'],
      ['קְלִפּוֹת שֶׁל פֵּרוֹת מִתְפָּרְקוֹת בָּאֲדָמָה.', true, 'נָכוֹן. חֹמֶר שֶׁבָּא מִצֶּמַח מִתְפָּרֵק בָּאֲדָמָה.', '🍌'],
      ['לְכָל מוּצָר יֵשׁ רַק תּוֹעֶלֶת, וְאֵין לוֹ שׁוּם נֶזֶק.', false, 'לֹא. לְמוּצָרִים רַבִּים יֵשׁ גַּם נֶזֶק, כְּמוֹ פְּסֹלֶת וְזִהוּם אֲוִיר.'],
      ['מָה עָדִיף לַסְּבִיבָה?', 'בַּקְבּוּק רַב־פַּעֲמִי', ['בַּקְבּוּק חָדָשׁ בְּכָל יוֹם'], 'בְּבַקְבּוּק רַב־פַּעֲמִי מִשְׁתַּמְּשִׁים שׁוּב וָשׁוּב, וְאֵין פְּסֹלֶת.'],
      ['רָאִינוּ אַשְׁפָּה בַּחֲצַר בֵּית הַסֵּפֶר. מָה עוֹשִׂים?', 'אוֹסְפִים אוֹתָהּ לַפַּח', ['מוֹסִיפִים עוֹד', 'מִתְעַלְּמִים'], 'כֻּלָּנוּ אַחְרָאִים לִשְׁמֹר עַל הַסְּבִיבָה נְקִיָּה.'],
      ['שִׁמּוּשׁ חוֹזֵר בְּשַׂקִּית מַקְטִין אֶת כַּמּוּת הַפְּסֹלֶת.', true, 'נָכוֹן. כָּל שִׁמּוּשׁ חוֹזֵר חוֹסֵךְ שַׂקִּית חֲדָשָׁה.'],
      ['אֵיךְ מַגִּיעִים לְבֵית הַסֵּפֶר בְּלִי לְזַהֵם אֶת הָאֲוִיר?', 'בָּרֶגֶל אוֹ בְּאוֹפַנַּיִם', ['בִּמְכוֹנִית פְּרָטִית', 'בְּמַשָּׂאִית'], 'הֲלִיכָה וּרְכִיבָה עַל אוֹפַנַּיִם לֹא פּוֹלְטוֹת עָשָׁן.', '🚲']
    ],
    teeth1: [
      ['נוֹגְסִים בְּתַפּוּחַ. אֵילוּ שִׁנַּיִם חוֹתְכוֹת חֲתִיכָה?', 'הַחוֹתְכוֹת', ['הַטּוֹחֲנוֹת', 'הַנִּיבִים'], TWHY[0], '🍎'],
      ['לוֹעֲסִים לֶחֶם עַד שֶׁהוּא רַךְ. אֵילוּ שִׁנַּיִם טוֹחֲנוֹת אוֹתוֹ?', 'הַטּוֹחֲנוֹת', ['הַחוֹתְכוֹת', 'הַנִּיבִים'], TWHY[2], '🍞'],
      ['קוֹרְעִים חֲתִיכָה שֶׁל בָּשָׂר. אֵילוּ שִׁנַּיִם עוֹזְרוֹת בְּעִקָּר?', 'הַנִּיבִים', ['הַטּוֹחֲנוֹת', 'הַחוֹתְכוֹת'], TWHY[1], '🍗'],
      ['אֵיפֹה נִמְצָאוֹת הַחוֹתְכוֹת?', 'בְּקִדְמַת הַפֶּה', ['בַּחֵלֶק הָאֲחוֹרִי שֶׁל הַפֶּה', 'מִתַּחַת לַלָּשׁוֹן'], 'הַחוֹתְכוֹת מִלְּפָנִים. רוֹאִים אוֹתָן כְּשֶׁמְּחַיְּכִים.', '😁'],
      ['אֵיפֹה נִמְצָאוֹת הַטּוֹחֲנוֹת?', 'בַּחֵלֶק הָאֲחוֹרִי שֶׁל הַפֶּה', ['בְּקִדְמַת הַפֶּה', 'עַל הַלָּשׁוֹן'], 'הַטּוֹחֲנוֹת מֵאָחוֹר. שָׁם לוֹעֲסִים אֶת הָאֹכֶל.'],
      ['לְאֵיזוֹ שֵׁן יֵשׁ קָצֶה מְחֻדָּד?', 'לַנִּיב', ['לַטּוֹחֶנֶת', 'לַחוֹתֶכֶת'], TWHY[1]],
      ['לְאֵיזוֹ שֵׁן יֵשׁ מִשְׁטָח רָחָב עִם בְּלִיטוֹת?', 'לַטּוֹחֶנֶת', ['לַנִּיב', 'לַחוֹתֶכֶת'], TWHY[2]],
      ['הַשִּׁנַּיִם עוֹזְרוֹת לָנוּ גַּם לְדַבֵּר בְּרוּר.', true, 'נָכוֹן. בְּלִי שִׁנַּיִם קָשֶׁה לוֹמַר חֵלֶק מֵהַצְּלִילִים.'],
      ['כָּל הַשִּׁנַּיִם בַּפֶּה הֵן בְּאוֹתָהּ צוּרָה.', false, 'לֹא. יֵשׁ חוֹתְכוֹת, נִיבִים וְטוֹחֲנוֹת, וּלְכָל סוּג צוּרָה אַחֶרֶת.'],
      ['הַצּוּרָה שֶׁל כָּל שֵׁן מַתְאִימָה לַתַּפְקִיד שֶׁלָּהּ.', true, 'נָכוֹן. קָצֶה חַד חוֹתֵךְ, קָצֶה מְחֻדָּד קוֹרֵעַ, וּמִשְׁטָח רָחָב טוֹחֵן.'],
      ['בְּמָה מִסְתַּכְּלִים עַל הַשִּׁנַּיִם שֶׁלָּנוּ בְּתַצְפִּית?', 'בְּמַרְאָה קְטַנָּה', ['בְּמִשְׁקֶפֶת', 'בְּמַדְחֹם'], 'בְּמַרְאָה רוֹאִים אֶת הַשִּׁנַּיִם וּמַשְׁוִים בֵּינֵיהֶן.'],
      ['לָמָּה לוֹעֲסִים אֶת הָאֹכֶל הֵיטֵב?', 'כְּדֵי שֶׁיִּהְיֶה קַל לִבְלֹעַ', ['כְּדֵי שֶׁיִּהְיֶה קַר', 'כְּדֵי שֶׁיִּהְיֶה מָתוֹק'], 'הַשִּׁנַּיִם מְפָרְקוֹת אֶת הָאֹכֶל לַחֲתִיכוֹת קְטַנּוֹת.']
    ],
    teeth2: [
      ['אֵיזֶה חֵלֶק שֶׁל הַשֵּׁן רוֹאִים כְּשֶׁמְּחַיְּכִים?', 'כּוֹתֶרֶת', ['שֹׁרֶשׁ', 'מוֹךְ הַשֵּׁן'], PWHY[0], '😁'],
      ['אֵיזֶה חֵלֶק מַחֲזִיק אֶת הַשֵּׁן בַּמָּקוֹם?', 'שֹׁרֶשׁ', ['כּוֹתֶרֶת', 'צִפּוּי קָשֶׁה'], PWHY[1]],
      ['מָה מֵגֵן עַל הַשֵּׁן מִבַּחוּץ?', 'צִפּוּי קָשֶׁה', ['מוֹךְ הַשֵּׁן', 'שֹׁרֶשׁ'], PWHY[2]],
      ['אֵיפֹה יֵשׁ בַּשֵּׁן כְּלֵי דָּם וַעֲצַבִּים?', 'בְּמוֹךְ הַשֵּׁן', ['בַּצִּפּוּי הַקָּשֶׁה', 'מִחוּץ לַשֵּׁן'], PWHY[3]],
      ['לָמָּה חוֹר עָמֹק בַּשֵּׁן כּוֹאֵב?', 'כִּי הוּא מַגִּיעַ לָעֲצַבִּים', ['כִּי הַשֵּׁן קָרָה', 'כִּי הַשֵּׁן צוֹמַחַת'], 'בְּמוֹךְ הַשֵּׁן יֵשׁ עֲצַבִּים, וְהֵם מַרְגִּישִׁים כְּאֵב.'],
      ['כַּמָּה שִׁנֵּי חָלָב יֵשׁ לְיֶלֶד קָטָן?', 20, [10, 32, 50], 'לְיֶלֶד קָטָן יֵשׁ 20 שִׁנֵּי חָלָב: 10 לְמַעְלָה וְ־10 לְמַטָּה.'],
      ['כַּמָּה שִׁנַּיִם קְבוּעוֹת יֵשׁ לִמְבֻגָּר?', 32, [20, 12, 100], 'לִמְבֻגָּר יֵשׁ עַד 32 שִׁנַּיִם קְבוּעוֹת.'],
      ['מָה צוֹמֵחַ בִּמְקוֹם שֵׁן חָלָב שֶׁנָּשְׁרָה?', 'שֵׁן קְבוּעָה', ['שֵׁן חָלָב חֲדָשָׁה', 'שׁוּם דָּבָר'], 'שִׁנֵּי הֶחָלָב נוֹשְׁרוֹת, וּבִמְקוֹמָן צוֹמְחוֹת שִׁנַּיִם קְבוּעוֹת.'],
      ['שֵׁן קְבוּעָה שֶׁנָּשְׁרָה צוֹמַחַת שׁוּב.', false, 'לֹא. שֵׁן קְבוּעָה לֹא צוֹמַחַת שׁוּב. לָכֵן שׁוֹמְרִים עָלֶיהָ.'],
      ['שִׁנֵּי הֶחָלָב מַתְחִילוֹת לִנְשֹׁר בְּעֵרֶךְ בְּגִיל שֵׁשׁ.', true, 'נָכוֹן. בְּעֵרֶךְ בְּגִיל שֵׁשׁ הַשִּׁנַּיִם מַתְחִילוֹת לְהִתְחַלֵּף.'],
      ['הַצִּפּוּי שֶׁל הַשֵּׁן הוּא הַחֹמֶר הֲכִי קָשֶׁה בַּגּוּף.', true, 'נָכוֹן. הוּא מֵגֵן עַל הַשֵּׁן בִּזְמַן הַלְּעִיסָה.'],
      ['אֶת שֹׁרֶשׁ הַשֵּׁן רוֹאִים כְּשֶׁפּוֹתְחִים אֶת הַפֶּה.', false, 'לֹא. הַשֹּׁרֶשׁ מֻסְתָּר בְּתוֹךְ הַלֶּסֶת, מִתַּחַת לַחֲנִיכַיִם.'],
      ['בּוֹנִים דֶּגֶם שֶׁל שֵׁן מִפְּלַסְטֶלִינָה. בִּשְׁבִיל מָה?', 'כְּדֵי לְהָבִין אֵיךְ הַשֵּׁן בְּנוּיָה', ['כְּדֵי לֶאֱכֹל אוֹתוֹ', 'כְּדֵי לְצַחְצֵחַ אוֹתוֹ'], 'דֶּגֶם מַרְאֶה אֶת הַחֲלָקִים שֶׁל הַשֵּׁן, גַּם אֶת אֵלֶּה שֶׁלֹּא רוֹאִים בַּפֶּה.'],
      ['הַכּוֹתֶרֶת שֶׁל הַשֵּׁן נִמְצֵאת מֵעַל הַחֲנִיכַיִם.', true, 'נָכוֹן. אֶת הַכּוֹתֶרֶת רוֹאִים, וְהַשֹּׁרֶשׁ מֻסְתָּר מִתַּחַת לַחֲנִיכַיִם.'],
      ['כַּמָּה שִׁנֵּי חָלָב יֵשׁ בְּכָל לֶסֶת?', 10, [5, 20, 32], 'יֵשׁ 20 שִׁנֵּי חָלָב: 10 בַּלֶּסֶת הָעֶלְיוֹנָה וְ־10 בַּלֶּסֶת הַתַּחְתּוֹנָה.'],
      ['לְיֶלֶד בֶּן שֶׁבַע יֵשׁ שֵׁן שֶׁמִּתְנַדְנֶדֶת. מָה קוֹרֶה?', 'שֵׁן חָלָב עוֹמֶדֶת לִנְשֹׁר', ['הַשֵּׁן צוֹמַחַת עַכְשָׁו', 'הַשֵּׁן נַעֲשֵׂית רַכָּה'], 'מִתַּחַת לְשֵׁן הֶחָלָב צוֹמַחַת שֵׁן קְבוּעָה, וְהִיא דּוֹחֶפֶת אוֹתָהּ הַחוּצָה.'],
      ['שִׁנֵּי חָלָב נוֹשְׁרוֹת, לָכֵן לֹא צָרִיךְ לְצַחְצֵחַ אוֹתָן.', false, 'לֹא. גַּם שִׁנֵּי חָלָב צְרִיכוֹת לִהְיוֹת בְּרִיאוֹת. מְצַחְצְחִים אוֹתָן.']
    ],
    teeth3: [
      ['מָה גּוֹרֵם לְחוֹרִים בַּשִּׁנַּיִם?', 'חַיְדַּקִּים', ['מַיִם', 'מְלָפְפוֹנִים'], 'חַיְדַּקִּים בַּפֶּה פּוֹגְעִים בַּצִּפּוּי שֶׁל הַשֵּׁן וְעוֹשִׂים בּוֹ חוֹרִים.'],
      ['אֵיךְ קוֹרְאִים לַמַּחֲלָה שֶׁעוֹשָׂה חוֹרִים בַּשִּׁנַּיִם?', 'עַשֶּׁשֶׁת', ['שַׁפַּעַת', 'נַזֶּלֶת'], 'עַשֶּׁשֶׁת הִיא מַחֲלָה שֶׁל הַשִּׁנַּיִם. חַיְדַּקִּים גּוֹרְמִים לָהּ.'],
      ['מָה הַחַיְדַּקִּים בַּפֶּה אוֹהֲבִים בִּמְיֻחָד?', 'סֻכָּר', ['מַיִם', 'מִשְׁחַת שִׁנַּיִם'], 'כְּשֶׁיֵּשׁ סֻכָּר עַל הַשִּׁנַּיִם, הַחַיְדַּקִּים מִתְרַבִּים.', '🍬'],
      ['כַּמָּה פְּעָמִים בְּיוֹם מְצַחְצְחִים שִׁנַּיִם?', 'פַּעֲמַיִם: בֹּקֶר וְעֶרֶב', ['פַּעַם בְּשָׁבוּעַ', 'רַק לִפְנֵי מְסִבָּה'], 'מְצַחְצְחִים בַּבֹּקֶר, וְשׁוּב בָּעֶרֶב לִפְנֵי הַשֵּׁנָה.'],
      ['מָתַי חָשׁוּב בִּמְיֻחָד לְצַחְצֵחַ שִׁנַּיִם?', 'לִפְנֵי הַשֵּׁנָה', ['לִפְנֵי אֲרוּחַת הָעֶרֶב', 'בְּאֶמְצַע הַשִּׁעוּר'], 'בַּלַּיְלָה שְׁאֵרִיּוֹת שֶׁל מָזוֹן נִשְׁאָרוֹת זְמַן רַב עַל הַשִּׁנַּיִם.'],
      ['אָכַלְנוּ מַמְתָּק בְּיוֹם הֻלֶּדֶת. מָה כְּדַאי לַעֲשׂוֹת אַחַר כָּךְ?', 'לִשְׁטֹף אֶת הַפֶּה בְּמַיִם', ['לֶאֱכֹל עוֹד מַמְתָּק', 'לִשְׁתּוֹת מַשְׁקֶה מָתוֹק'], 'הַמַּיִם שׁוֹטְפִים חֵלֶק מֵהַסֻּכָּר. בָּעֶרֶב מְצַחְצְחִים הֵיטֵב.', '🍰'],
      ['גַּם כְּשֶׁלֹּא כּוֹאֵב, הוֹלְכִים לִבְדִיקָה אֵצֶל רוֹפֵא שִׁנַּיִם.', true, 'נָכוֹן. הָרוֹפֵא מוֹצֵא בְּעָיוֹת קְטַנּוֹת לִפְנֵי שֶׁהֵן כּוֹאֲבוֹת.'],
      ['מְצַחְצְחִים רַק אֶת הַשִּׁנַּיִם הַקִּדְמִיּוֹת.', false, 'לֹא. מְצַחְצְחִים אֶת כָּל הַשִּׁנַּיִם, מִכָּל הַצְּדָדִים.'],
      ['שְׁאֵרִיּוֹת שֶׁל מָזוֹן עַל הַשִּׁנַּיִם הֵן מָזוֹן לַחַיְדַּקִּים.', true, 'נָכוֹן. לָכֵן מְנַקִּים אוֹתָן בְּצִחְצוּחַ.'],
      ['בְּמָה מְצַחְצְחִים שִׁנַּיִם?', 'בְּמִבְרֶשֶׁת וּבְמִשְׁחַת שִׁנַּיִם', ['בִּסְפוֹג וּבְסַבּוֹן', 'רַק בְּאֶצְבַּע'], 'הַמִּבְרֶשֶׁת מְנַקָּה, וְהַמִּשְׁחָה עוֹזֶרֶת לִשְׁמֹר עַל הַשִּׁנַּיִם.'],
      ['שָׂמוּ קְלִפּוֹת שֶׁל בֵּיצָה בְּכֵלִים. בְּאֵיזֶה כְּלִי הַקְּלִפָּה לֹא נִפְגְּעָה?', 'מַיִם', ['חֹמֶץ', 'מַשְׁקֶה מָתוֹק כֵּהֶה'], 'בַּמַּיִם הַקְּלִפָּה לֹא הִשְׁתַּנְּתָה.', 1],
      ['לְפִי הַטַּבְלָה, מָה קָרָה לַקְּלִפָּה בַּחֹמֶץ?', 'הִתְרַכְּכָה', ['לֹא הִשְׁתַּנְּתָה', 'גָּדְלָה'], 'הַחֹמֶץ הַחָמוּץ פָּגַע בַּקְּלִפָּה, וְהִיא הִתְרַכְּכָה.', 1],
      ['קְלִפָּה שֶׁל בֵּיצָה דּוֹמָה לְשֵׁן. מָה לוֹמְדִים מֵהַנִּסּוּי?', 'מַשְׁקֶה חָמוּץ וּמָתוֹק פּוֹגֵעַ בַּשֵּׁן', ['מַיִם פּוֹגְעִים בַּשֵּׁן', 'בֵּיצִים פּוֹגְעוֹת בַּשֵּׁן'], 'מָה שֶׁפּוֹגֵעַ בַּקְּלִפָּה יָכוֹל לִפְגֹּעַ גַּם בַּצִּפּוּי שֶׁל הַשֵּׁן.', 1],
      ['לָמָּה שָׂמוּ קְלִפָּה גַּם בְּמַיִם?', 'כְּדֵי לְהַשְׁווֹת', ['כְּדֵי לִשְׁתּוֹת', 'בְּלִי סִבָּה'], 'מַשְׁוִים לַמַּיִם, וְכָךְ יוֹדְעִים מָה גָּרַם לַשִּׁנּוּי.', 1]
    ]
  };
  var EGG = T([['הַכְּלִי', 'הַקְּלִפָּה אַחֲרֵי כַּמָּה יָמִים'], ['מַיִם', 'לֹא הִשְׁתַּנְּתָה'], ['חֹמֶץ', 'הִתְרַכְּכָה'], ['מַשְׁקֶה מָתוֹק כֵּהֶה', 'נִצְבְּעָה וְנִפְגְּעָה']], [130, 150]);

  (window.TROLL_PACKS = window.TROLL_PACKS || []).push({
    sub: 'sci', grade: 2,
    tiles: [
      { id: 'sci2home', world: 'חֻרְשַׁת הַחַיּוֹת', name: 'סְבִיבוֹת חַיִּים וּבַעֲלֵי חַיִּים', icon: '🌳', bld: 'house1', hero: 'חֻרְשִׁי', levels: [
        house('חַי אוֹ דּוֹמֵם', 'יְצוּר חַי נוֹשֵׁם, נִזּוֹן, גָּדֵל וּמִתְרַבֶּה. דּוֹמֵם לֹא.', B.home1, [aliveSort, aliveSort, aliveOne, deadOne]),
        house('טִבְעִית אוֹ מְלָאכוּתִית', 'סְבִיבָה טִבְעִית נוֹצְרָה בַּטֶּבַע. סְבִיבָה מְלָאכוּתִית בָּנָה הָאָדָם.', B.home2, [envSort, envSort, yardPicto]),
        house('אֵיךְ הֵם חַיִּים', 'שׁוֹאֲלִים: מָתַי הוּא פָּעִיל? אֵיפֹה הוּא חַי? מָה הוּא אוֹכֵל?', B.home3, [dayNight, nightOne, waterLand, diet, diet]),
        house('שׁוֹמְרִים עַל הַטֶּבַע', 'הָאָדָם מְגַדֵּל צְמָחִים וּבַעֲלֵי חַיִּים, וְהוּא אַחְרַאי לִשְׁמֹר עֲלֵיהֶם.', B.home4, [farm, nature, nature])
      ] },
      { id: 'sci2life', world: 'גִּבְעַת הַחַיִּים', name: 'מְאַפְיְנֵי חַיִּים וְצָרְכֵי קִיּוּם', icon: '🐣', bld: 'houseAlt1', hero: 'נִבְטִי', levels: [
        house('מְאַפְיְנֵי הַחַיִּים', 'לְכָל יְצוּר חַי: נְשִׁימָה, הֲזָנָה, גְּדִילָה, רְבִיָּה, תְּנוּעָה, הַפְרָשָׁה וְתִקְשֹׁרֶת.', B.life1, [lifeSign]),
        house('גְּדֵלִים וּמִשְׁתַּנִּים', 'כָּל יְצוּר חַי נוֹלָד קָטָן, גָּדֵל וּמִתְפַּתֵּחַ.', B.life2, [young, born, born]),
        house('תִּקְשֹׁרֶת בֵּין בַּעֲלֵי חַיִּים', 'בַּעֲלֵי חַיִּים מַעֲבִירִים מֵידָע בְּקוֹלוֹת, בִּצְבָעִים, בְּרֵיחוֹת וּבִתְנוּעוֹת גּוּף.', B.life3, [comm, comm, commWhy]),
        house('צָרְכֵי קִיּוּם', 'כְּדֵי לִחְיוֹת צָרִיךְ מַיִם, מָזוֹן, אֲוִיר, חֹם מַתְאִים וַהֲגָנָה. צֶמַח צָרִיךְ גַּם אוֹר.', B.life4, [needs, needs, pots])
      ] },
      { id: 'sci2mat', world: 'מַחְסַן הַחֳמָרִים', name: 'חֳמָרִים וְהַתְּכוּנוֹת שֶׁלָּהֶם', icon: '🧱', bld: 'castleSmallAlt', hero: 'גּוּשִׁי', levels: [
        house('מִמָּה זֶה עָשׂוּי', 'גּוּף עָשׂוּי מֵחֹמֶר. שׁוֹאֲלִים: מִמָּה הוּא עָשׂוּי?', B.mat1, [madeOf, madeOf, source]),
        house('תְּכוּנוֹת שֶׁל חֳמָרִים', 'בּוֹדְקִים חֹמֶר בַּחוּשִׁים: צֶבַע, רֵיחַ, קָשֶׁה אוֹ רַךְ, שָׁקוּף אוֹ אָטוּם, צָף אוֹ שׁוֹקֵעַ.', B.mat2, [floatOne, floatTwo, paneRead, paneWhich, hard, sense]),
        house('חֳמָרִים מְסֻכָּנִים', 'רוֹאִים סֵמֶל אַזְהָרָה? לֹא נוֹגְעִים, לֹא מְרִיחִים, לֹא טוֹעֲמִים. קוֹרְאִים לִמְבֻגָּר.', B.mat4, [bottleTF, bottleTF, signMean, danger, dangerKind]),
        house('חֹמֶר מַתְאִים לַשִּׁמּוּשׁ', 'בּוֹחֲרִים חֹמֶר לְפִי הַתְּכוּנוֹת שֶׁלּוֹ: שָׁקוּף לְחַלּוֹן, קָשֶׁה לִבְנִיָּה, צָף לְסִירָה.', B.mat3, [fit]),
        house('מוּצָק וְנוֹזֵל', 'לְמוּצָק יֵשׁ צוּרָה מִשֶּׁלּוֹ. נוֹזֵל נִשְׁפָּךְ וּמְקַבֵּל אֶת צוּרַת הַכְּלִי.', B.mat5, [state, vessels, changeEnd, changeWay])
      ] },
      { id: 'sci2tech', world: 'סַדְנַת הַפִּתְרוֹנוֹת', name: 'טֶכְנוֹלוֹגְיָה וּמוּצָרִים', icon: '💡', bld: 'towerSmall', hero: 'גַּלְגַּלִּי', levels: [
        house('צֹרֶךְ וּפִתְרוֹן', 'טֶכְנוֹלוֹגְיָה הִיא פִּתְרוֹן שֶׁהָאָדָם הִמְצִיא לְצֹרֶךְ אוֹ לִבְעָיָה.', B.tech1, [techNeed, techWhy, made]),
        house('מוּצָר מַתְאִים', 'בְּמוּצָר טוֹב גַּם הַצּוּרָה וְגַם הַחֹמֶר מַתְאִימִים לַשִּׁמּוּשׁ.', B.tech2, [product]),
        house('טֶכְנוֹלוֹגְיָה וְהַסְּבִיבָה', 'לְמוּצָרִים יֵשׁ תּוֹעֶלֶת, וְלִפְעָמִים גַּם נֶזֶק לַסְּבִיבָה. אֶפְשָׁר לְהַקְטִין אֶת הַנֶּזֶק.', B.tech3, [buried, bins, green, trashPicto])
      ] },
      { id: 'sci2teeth', world: 'מִגְדַּל הַשִּׁנַּיִם', name: 'שִׁנַּיִם בְּרִיאוֹת', icon: '🦷', bld: 'tower', hero: 'צַחְצוּחִי', levels: [
        house('סוּגֵי הַשִּׁנַּיִם', 'חוֹתְכוֹת חוֹתְכוֹת, נִיבִים קוֹרְעִים, טוֹחֲנוֹת טוֹחֲנוֹת.', B.teeth1, [jawName, jawCount, toothName, toothPick]),
        house('מָה יֵשׁ בַּשֵּׁן', 'אֶת הַכּוֹתֶרֶת רוֹאִים בַּפֶּה. הַשֹּׁרֶשׁ מַחֲזִיק אֶת הַשֵּׁן בְּתוֹךְ הַלֶּסֶת.', B.teeth2, [cutName, cutName, cutPick]),
        house('שׁוֹמְרִים עַל הַשִּׁנַּיִם', 'חַיְדַּקִּים וְסֻכָּר פּוֹגְעִים בַּשִּׁנַּיִם. מְצַחְצְחִים בַּבֹּקֶר וּבָעֶרֶב.', B.teeth3, [food, food, brushing], EGG)
      ] }
    ]
  });
})();
