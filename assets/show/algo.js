// "Show me" (see core.js): the scenes of written methods: the column, the area model, the grid, times ten, zeros, powers.
//
// Every scene is a pure function fn(p, K) -> S.done(). No words: digits, signs and shapes only.
// No scene writes the answer. The column never fills its result row (every box gets a small "?" when its column is done),
// the rectangles are labelled with small exercises (700 × 9) and never with their products.
// A scene that would have to write the answer (one of its helping numbers happens to be the answer) steps aside: null.
//
//   col      419 + 86, 475 − 95, 237,429 + 10,000   the column method, one column at a time, with carries and borrows
//   split5   6 × 8                                  the array is cut after 5 rows: two facts that the child knows
//   area     739 × 9                                the rectangle cut by place value
//   areadiv  96 : 6                                 the same rectangle read as division: the side is asked
//   grid     36 × 25                                the 2 × 2 grid of partial products
//   slide    35 × 100                               the digits slide left in the place-value table
//   zeros    600 × 3, 50 × 800, 210 : 3             the zeros step aside, the small fact stays, the zeros come back
//   cancel   270 : 30                               one zero is crossed out on each side
//   power    8², 5³                                 a square of dots; a chain of the same factor
(function (root) {
  'use strict';
  var T = root.TrollShow; if (!T) return;
  var K = T.K, C = K.C, n1 = K.n1, fmt = K.fmt, Scene = K.Scene, at = K.at, txt = K.txt, line = K.line, circle = K.circle, rect = K.rect;
  var MUTE = '#8a7fa3', LIGHT = '#ffe08a', SKY = '#d6ebff', PALE = '#eef7ff', LILAC = '#e7defc', VIO = '#a78bfa', VIOD = '#6d4fd6', GOLD = '#b87400';

  // ---------- small shapes ----------
  function whole(n) { return typeof n === 'number' && isFinite(n) && Math.floor(n) === n; }
  function rev(n) { return String(n).split('').reverse().map(Number); }
  function path(d, col, sw) { return '<path pathLength="1" d="' + d + '" fill="none" stroke="' + (col || C.ink) + '" stroke-width="' + (sw || 3) + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function goBy(t, inner, d, dx, dy) { return at(t, 'go', inner, d, '--tx:' + n1(dx) + 'px;--ty:' + n1(dy) + 'px;'); }
  function fromBy(t, inner, d, dx, dy) { return at(t, 'from', inner, d, '--fx:' + n1(dx) + 'px;--fy:' + n1(dy) + 'px;'); }
  // brackets along a side: above (opens down), on the left (opens right)
  function capTop(x1, x2, y, col, sw) { return path('M' + n1(x1) + ',' + n1(y) + ' v-5 H' + n1(x2) + ' v5', col, sw || 2.4); }
  function capLeft(x, y1, y2, col, sw) { return path('M' + n1(x) + ',' + n1(y1) + ' h-5 V' + n1(y2) + ' h5', col, sw || 2.4); }
  // an arrow from (x1, y1) to (x2, y2) that bends `bend` to the left of its way
  function arrow(x1, y1, x2, y2, bend, col, sw) {
    var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy) || 1, cx = (x1 + x2) / 2 + dy / len * bend, cy = (y1 + y2) / 2 - dx / len * bend;
    var tx = x2 - cx, ty = y2 - cy, tl = Math.sqrt(tx * tx + ty * ty) || 1, ux = tx / tl, uy = ty / tl, cs = Math.cos(0.5), sn = Math.sin(0.5), L = 8;
    var ax = x2 - L * (ux * cs - uy * sn), ay = y2 - L * (uy * cs + ux * sn), bx = x2 - L * (ux * cs + uy * sn), by = y2 - L * (uy * cs - ux * sn);
    return path('M' + n1(x1) + ',' + n1(y1) + ' Q' + n1(cx) + ',' + n1(cy) + ' ' + n1(x2) + ',' + n1(y2), col, sw) + path('M' + n1(ax) + ',' + n1(ay) + ' L' + n1(x2) + ',' + n1(y2) + ' L' + n1(bx) + ',' + n1(by), col, sw);
  }
  // the end of most scenes: a golden bracket under the picture with the "?" on it
  function under(S, x1, x2, y, r) {
    S.add('draw', path('M' + n1(x1) + ',' + n1(y) + ' v7 H' + n1(x2) + ' v-7', C.g, 3.5), 0.6);
    S.addAt(S.t + 0.4, 'pulse', K.ask((x1 + x2) / 2, y + 26, r || 14), 0.35);
  }
  // pieces written one after the other, centred on cx: [[what, colour], ...]. A sign takes the room of a sign with a space on each side.
  function cw(s, size) { s = String(s); return /^[+−×:<>=]$/.test(s) ? size * 1.15 : s.length * size * 0.64; }
  function row(cx, y, parts, size) {
    var w = 0, i, o = '', x, c;
    for (i = 0; i < parts.length; i++) w += cw(parts[i][0], size);
    x = cx - w / 2;
    for (i = 0; i < parts.length; i++) { c = cw(parts[i][0], size); o += txt(x + c / 2, y, String(parts[i][0]).replace('<', '&lt;').replace('>', '&gt;'), size, parts[i][1] || C.ink); x += c; }
    return { html: o, w: w };
  }
  function plate(cx, y, parts, size, fill) { var r = row(cx, y + 0.5, parts, size), w = r.w + 14, h = size * 1.7; return rect(cx - w / 2, y - h / 2, w, h, fill || C.white, n1(h / 2), C.ink, 1.5) + r.html; }
  function plus(x, y, r) { r = r || 9; return circle(x, y, r, C.white, C.ink, 1.5) + txt(x, y + 0.5, '+', Math.round(r * 1.6), C.ink); }
  // a scene that came out too long is built again at a quicker pace (u < 1 shortens every pause)
  function paced(build, max) { var u = 1, sc = build(1), i; for (i = 0; i < 4 && sc && sc.ms > max; i++) { u = u * max / sc.ms * 0.98; if (u < 0.5) return null; sc = build(u); } return sc; }
  // a scene never writes the answer (unless the exercise itself shows that number): if it would, it steps aside
  function clean(sc, secret, given) {
    if (!sc || secret == null) return sc;
    var re = /<text[^>]*>([^<]*)<\/text>/g, m, s = String(secret);
    if ((given || []).map(String).indexOf(s) >= 0) return sc;
    while ((m = re.exec(sc.html))) if (m[1].replace(/,/g, '') === s) return null;
    return sc;
  }

  // ---------- col: the column method ----------
  // The two numbers stand one above the other. A light walks over the columns from the units; a small plate above the lit
  // column says what is worked out there (6 + 9, then 1 + 4 + 8 with the carried one). When a column passes nine the plate says
  // so (6 + 9 > 9) and a golden 1 flies up to the next column. Minus: when the digit is too small (4 < 9) the neighbour is
  // crossed out and becomes one less, a "10" rolls over, and the digit becomes 14: the plate then says 14 − 9.
  // The result row stays empty: every box gets a "?" when its column is done. The child works out each column alone.
  T.reg('col', function (p) {
    var a = +p.a, b = +p.b, isPlus = p.op === '+', isMinus = p.op === '−' || p.op === '-';
    if ((!isPlus && !isMinus) || !whole(a) || !whole(b) || a < 1 || b < 1 || Math.max(a, b) < 10 || a > 999999 || b > 999999 || (isMinus && b > a)) return null;
    var A = rev(a), B = rev(b), n = Math.max(A.length, B.length), res = isPlus ? a + b : a - b, cols = Math.max(n, String(res).length);
    var colW = Math.min(46, 284 / (cols + 0.8)), fs = Math.min(30, Math.round(colW * 0.8)), xR = 160 + (cols + 0.8) * colW / 2;
    var YT = 17, YC = 46, YA = 75, YB = 109, YL = 128, YR = 149, BH = 30;
    function cx(i) { return xR - (i + 0.5) * colW; }
    function tagX(parts, i) { var w = row(0, 0, parts, 17).w + 14; return Math.max(w / 2 + 3, Math.min(317 - w / 2, cx(i))); }
    function build(u) {
      var S = new Scene(), back = [], i, j, k, lives = [], crossT = [], carry = 0, cur = A.slice(), tA, t0, tags, da, db, parts;
      function W(s) { S.wait(Math.max(0.1, s * u)); }
      function tagsOut(list, i, tEnd) { // the plate above column i: every new wording pops in where the old one goes out
        list.forEach(function (e, q) { S.raw(at(q + 1 < list.length ? list[q + 1][0] : tEnd, 'out', at(e[0], 'pop', plate(tagX(e[1], i), YT, e[1], 17), 0.3), 0.15)); });
      }
      function band(i, t0, tEnd) { var y = YA - fs * 0.66; back.push(at(tEnd, 'out', at(t0, 'fade', rect(cx(i) - colW / 2 + 2, y, colW - 4, YR + BH / 2 + 4 - y, LIGHT, 9, 'none', 0, ' opacity=".6"'), 0.3), 0.3)); }
      function solved(i) { S.add('pop', rect(cx(i) - colW / 2 + 3, YR - BH / 2, colW - 6, BH, LIGHT, 7, C.ink, 1.5) + txt(cx(i), YR + 0.5, '?', 17, C.ink), 0.3).tick(); }
      function setLive(i, t, v) { (lives[i] = lives[i] || []).push([t, v]); if (crossT[i] == null) crossT[i] = t; }
      tA = S.t; S.mark(fmt(a), 'a').tick(0.2); W(0.9);
      for (i = B.length - 1; i >= 0; i--) S.addAt(S.t + (B.length - 1 - i) * 0.06, 'pop', txt(cx(i), YB, B[i], fs, C.b), 0.3);
      S.add('pop', txt(xR - (cols + 0.4) * colW, YB, isPlus ? '+' : '−', Math.round(fs * 0.9), C.ink), 0.3);
      S.mark(fmt(b), 'b').tick(0.2); W(0.9);
      S.add('draw', path('M' + n1(xR - (cols + 0.8) * colW + 2) + ',' + YL + ' H' + n1(xR), C.ink, 3), 0.4);
      for (i = 0; i < cols; i++) S.addAt(S.t + 0.2, 'fade', rect(cx(i) - colW / 2 + 3, YR - BH / 2, colW - 6, BH, C.white, 7, C.dim, 1.5), 0.3);
      W(0.8);
      for (i = 0; i < n; i++) {
        da = i < A.length ? cur[i] : null; db = i < B.length ? B[i] : null; t0 = S.t; tags = [];
        if (isPlus) {
          var sum = (da || 0) + (db || 0) + carry;
          parts = [];
          if (carry) parts.push(['1', GOLD]);
          if (da != null) { if (parts.length) parts.push(['+']); parts.push([da, C.a]); }
          if (db != null) { if (parts.length) parts.push(['+']); parts.push([db, C.b]); }
          tags.push([t0, parts]); S.tick(); W(1.1);
          if (sum >= 10) {
            parts = parts.concat([['>'], ['9']]);
            tags.push([S.t, parts]); S.tick(); W(1.0);
            S.raw(fromBy(S.t, circle(cx(i + 1), YC, 9.5, C.g, C.ink, 1.5) + txt(cx(i + 1), YC + 0.5, '1', 13, C.ink), Math.max(0.4, 0.7 * u), tagX(parts, i) - cx(i + 1), YT - YC));
            S.tick(0.6 * u); W(1.1);
          }
          carry = sum >= 10 ? 1 : 0;
        } else {
          var now = function () { return db == null ? [[cur[i], C.a]] : [[cur[i], C.a], ['−'], [db, C.b]]; };
          tags.push([t0, now()]); S.tick(); W(1.1);
          if (db != null && cur[i] < db) {
            tags.push([S.t, [[cur[i], C.a], ['<'], [db, C.b]]]); S.tick(); W(1.0);
            j = i + 1; while (cur[j] === 0) j++;
            for (k = j; k > i; k--) { // column k gives one of its own: ten for column k - 1
              var d = Math.max(0.4, 0.7 * u);
              cur[k]--; setLive(k, S.t, cur[k]);
              S.raw(at(S.t + d, 'out', goBy(S.t, at(S.t, 'pop', circle(cx(k), YC, 11, C.g, C.ink, 1.5) + txt(cx(k), YC + 0.5, '10', 11, C.ink), 0.2), d, -colW, 0), 0.2));
              cur[k - 1] += 10; setLive(k - 1, S.t + d, cur[k - 1]); S.tick(d);
              W(k - 1 > i ? 1.0 : 0.9);
            }
            tags.push([S.t, now()]); S.tick(); W(1.0);
          }
        }
        solved(i); W(0.7);
        tagsOut(tags, i, S.t); band(i, t0, S.t);
      }
      if (isPlus && carry && cols > n) { solved(n); W(0.6); }
      // the first number: a digit that changed is crossed out, and what it is now stands above it
      for (i = 0; i < A.length; i++) {
        var el = at(tA + (A.length - 1 - i) * 0.06, 'pop', txt(cx(i), YA, A[i], fs, C.a), 0.3);
        if (crossT[i] != null) el += at(crossT[i], 'draw', line(cx(i) - fs * 0.3, YA + fs * 0.36, cx(i) + fs * 0.3, YA - fs * 0.36, C.b, 3, ' pathLength="1"'), 0.3);
        S.raw(el);
        (lives[i] || []).forEach(function (e, q, list) { var v = at(e[0], 'pop', txt(cx(i), YC, e[1], 16, C.a), 0.3); S.raw(q + 1 < list.length ? at(list[q + 1][0], 'out', v, 0.15) : v); });
      }
      var x1 = cx(cols - 1) - colW / 2 + 5, x2 = cx(0) + colW / 2 - 5;
      under(S, x1, x2, YR + BH / 2 + 5, 14);
      S.out = back.concat(S.out);
      return S.done(1.0);
    }
    return clean(paced(build, 17400), res, [a, b]);
  });

  // ---------- split5: a table fact as two easier facts ----------
  // r rows of c. The array is cut after its fifth row: 5 rows (a fact of the table of five) and the rest.
  // Each piece gets its own small exercise; the two are added. No product is written.
  T.reg('split5', function (p) {
    var r = +p.r, c = +p.c;
    if (!whole(r) || !whole(c) || r < 6 || r > 10 || c < 2 || c > 10) return null;
    var S = new Scene(), cell = Math.min(17, 150 / c, 160 / r), GAP = 14, w = c * cell, h = r * cell + GAP, rest = r - 5, i, j;
    var x0 = (320 - (26 + w + 124)) / 2 + 26, y0 = 32 + (190 - h) / 2, beat = 0.26, tRows = S.t, low = '', lowV = '';
    function dots(i, col) { var o = ''; for (j = 0; j < c; j++) o += circle(x0 + (j + 0.5) * cell, y0 + (i + 0.5) * cell, n1(cell * 0.4), col, C.ink, 1.2); return o; }
    for (i = 0; i < r; i++) {
      if (i < 5) S.addAt(tRows + i * beat, 'pop', dots(i, C.a), 0.25); else { low += at(tRows + i * beat, 'pop', dots(i, C.a), 0.25); lowV += dots(i, VIO); }
      S.ticks.push(n1(tRows + i * beat + 0.1));
    }
    S.wait(r * beat + 0.5);
    S.add('draw', capTop(x0 + 2, x0 + w - 2, y0 - 5, C.b, 2.6), 0.4).addAt(S.t + 0.2, 'pop', txt(x0 + w / 2, y0 - 21, c, 16, C.b), 0.3);
    S.mark(c, 'b').wait(0.9);
    var tSide = S.t; S.mark(r, 'a').wait(1.2);
    var tSplit = S.t;
    S.raw(at(tSplit, 'out', at(tSide, 'draw', capLeft(x0 - 5, y0 + 2, y0 + r * cell - 2, C.a, 2.6), 0.4), 0.3));
    S.raw(at(tSplit, 'out', at(tSide + 0.2, 'pop', txt(x0 - 22, y0 + r * cell / 2, r, 16, C.a), 0.3), 0.3));
    S.raw(goBy(tSplit, at(tSplit + 0.2, 'out', low, 0.4) + at(tSplit + 0.2, 'fade', lowV, 0.4), 0.7, 0, GAP));
    S.tick(0.6).wait(1.4);
    var yU = y0 + 2.5 * cell, yL = y0 + 5 * cell + GAP + rest * cell / 2, xT = x0 + w + 12 + 30;
    S.add('pop', capLeft(x0 - 5, y0 + 2, y0 + 5 * cell - 2, C.a, 2.6) + txt(x0 - 20, yU, 5, 16, C.a), 0.3);
    S.addAt(S.t + 0.4, 'pop', (rest > 1 ? capLeft(x0 - 5, y0 + 5 * cell + GAP + 2, y0 + h - 2, VIOD, 2.6) : '') + txt(x0 - 20, yL, rest, 16, VIOD), 0.3);
    S.tick().wait(1.5);
    S.add('pop', plate(xT, yU, [[5, C.a], ['×'], [c, C.b]], 15, SKY), 0.35).tick().wait(1.3);
    S.add('pop', plate(xT, yL, [[rest, VIOD], ['×'], [c, C.b]], 15, LILAC), 0.35).tick().wait(1.3);
    S.add('pop', txt(xT, (yU + yL) / 2, '+', 20, C.ink), 0.3).wait(0.9);
    var xb = xT + 30 + 6;
    S.add('draw', path('M' + n1(xb) + ',' + n1(yU - 10) + ' h6 V' + n1(yL + 10) + ' h-6', C.g, 3.5), 0.6);
    S.addAt(S.t + 0.4, 'pulse', K.ask(xb + 26, (yU + yL) / 2, 14), 0.35);
    return clean(S.done(1.0), r * c, [r, c]);
  });

  // ---------- area: a long number times one digit, cut by place value ----------
  // The number breaks into its hundreds, tens and units; each becomes one piece of the top side of a rectangle whose other
  // side is the second number. Every piece is a small exercise (700 × 9). The pieces are added: "+" between them, "?" under all.
  // The widths are not to scale: the units would be too thin to write in.
  T.reg('area', function (p) {
    var parts = (p.parts || []).map(Number), b = +p.b, n = parts.length, a = 0, i;
    if (n < 2 || n > 4 || !whole(b) || b < 2 || b > 99) return null;
    for (i = 0; i < n; i++) { if (!whole(parts[i]) || parts[i] < 1) return null; a += parts[i]; }
    if (a > 9999) return null;
    var WT = { 2: [0.58, 0.42], 3: [0.42, 0.32, 0.26], 4: [0.31, 0.26, 0.23, 0.2] }[n], X0 = 48, X1 = 310, Y0 = 86, Y1 = 162, ym = (Y0 + Y1) / 2, xs = [X0], S = new Scene(), fs = n === 4 ? 13 : 17, NX = (X0 + X1) / 2;
    for (i = 0; i < n; i++) xs.push(xs[i] + (X1 - X0) * WT[i]);
    function mid(i) { return (xs[i] + xs[i + 1]) / 2; }
    var tN = S.t; S.mark(fmt(a), 'a').tick(0.2).wait(1.2);
    var tP = S.t;
    S.raw(at(tP + 0.3, 'dim', at(tN, 'pop', txt(NX, 22, fmt(a), 28, C.a), 0.35), 0.4));
    for (i = 0; i < n; i++) S.raw(fromBy(tP + i * 0.3, txt(mid(i), 62, fmt(parts[i]), n === 4 ? 15 : 18, C.a) + capTop(xs[i] + 4, xs[i + 1] - 4, Y0 - 6, C.a, 2.4), 0.8, NX - mid(i), -40));
    S.tick(0.7).wait(n * 0.3 + 1.2);
    S.add('fade', rect(X0, Y0, X1 - X0, Y1 - Y0, C.white, 6, C.ink, 2), 0.4);
    S.addAt(S.t + 0.3, 'pop', capLeft(X0 - 6, Y0 + 4, Y1 - 4, C.b, 2.4) + txt(22, ym, b, 20, C.b), 0.3);
    S.mark(b, 'b').tick(0.3).wait(1.3);
    for (i = 0; i < n; i++) {
      S.add('fade', rect(xs[i], Y0, xs[i + 1] - xs[i], Y1 - Y0, i % 2 ? PALE : SKY, 6, C.ink, 2), 0.4);
      S.addAt(S.t + 0.2, 'pop', row(mid(i), ym, [[fmt(parts[i]), C.a], ['×'], [b, C.b]], fs).html, 0.35);
      S.tick(0.2).wait(1.3);
    }
    for (i = 1; i < n; i++) S.addAt(S.t + (i - 1) * 0.2, 'pop', plus(xs[i], ym, 9), 0.3);
    S.wait(n * 0.2 + 0.7);
    under(S, X0, X1, Y1 + 7, 14);
    return clean(S.done(1.0), a * b, [a, b]);
  });

  // ---------- areadiv: division by splitting the number, on the same rectangle ----------
  // The number is what is inside the rectangle, the divisor is its side, and the other side is asked. The inside is cut into
  // two pieces that are easy to divide (60 and 36); each piece gets its small exercise above it (60 : 6); the two are added.
  T.reg('areadiv', function (p) {
    var parts = (p.parts || []).map(Number), b = +p.b;
    if (parts.length !== 2 || !whole(b) || b < 2 || b > 99 || !whole(parts[0]) || !whole(parts[1]) || parts[0] < 1 || parts[1] < 1) return null;
    var c = parts[0] + parts[1];
    if (c > 9999 || c % b) return null;
    var S = new Scene(), X0 = 52, X1 = 306, Y0 = 98, Y1 = 192, ym = (Y0 + Y1) / 2, xm = X0 + (X1 - X0) * 0.56, xs = [X0, xm, X1], i, YE = 70;
    function mid(i) { return (xs[i] + xs[i + 1]) / 2; }
    var tN = S.t; S.add('fade', rect(X0, Y0, X1 - X0, Y1 - Y0, SKY, 6, C.ink, 2), 0.4);
    S.mark(fmt(c), 'a').tick(0.3).wait(1.2);
    S.add('pop', capLeft(X0 - 6, Y0 + 4, Y1 - 4, C.b, 2.4) + txt(24, ym, b, 20, C.b), 0.3).mark(b, 'b').tick(0.2).wait(1.3);
    var tS = S.t;
    S.raw(at(tS, 'out', at(tN + 0.2, 'pop', txt((X0 + X1) / 2, ym, fmt(c), 30, C.a), 0.35), 0.3));
    S.add('fade', rect(xm, Y0, X1 - xm, Y1 - Y0, PALE, 6, C.ink, 2), 0.4);
    for (i = 0; i < 2; i++) S.raw(fromBy(tS + 0.1, txt(mid(i), ym, fmt(parts[i]), 24, C.a), 0.7, (X0 + X1) / 2 - mid(i), 0));
    S.tick(0.6).wait(1.7);
    for (i = 0; i < 2; i++) {
      S.add('pop', capTop(xs[i] + 4, xs[i + 1] - 4, Y0 - 6, C.ink, 2.2) + plate(mid(i), YE, [[fmt(parts[i]), C.a], [':'], [b, C.b]], 15, C.white), 0.35);
      S.tick().wait(1.4);
    }
    S.add('pop', txt((mid(0) + mid(1)) / 2, YE, '+', 20, C.ink), 0.3).wait(0.9);
    S.add('draw', path('M' + X0 + ',50 v-7 H' + X1 + ' v7', C.g, 3.5), 0.6);
    S.addAt(S.t + 0.4, 'pulse', K.ask((X0 + X1) / 2, 22, 14), 0.35);
    return clean(S.done(1.0), c / b, [c, b]);
  });

  // ---------- grid: two digits times two digits ----------
  // Each number breaks into tens and units: one along the top, one down the side. The four cells are the four small exercises.
  T.reg('grid', function (p) {
    var A = (p.a || []).map(Number), B = (p.b || []).map(Number), i, j;
    if (A.length !== 2 || B.length !== 2) return null;
    for (i = 0; i < 2; i++) if (!whole(A[i]) || !whole(B[i]) || A[i] < 1 || B[i] < 1 || A[i] > 99 || B[i] > 99) return null;
    var a = A[0] + A[1], b = B[0] + B[1], S = new Scene(), X0 = 60, X1 = 308, Y0 = 44, Y1 = 166, xm = X0 + (X1 - X0) * 0.58, yk = Y0 + (Y1 - Y0) * 0.58;
    var xs = [X0, xm, X1], ys = [Y0, yk, Y1], NX = (X0 + X1) / 2, NY = (Y0 + Y1) / 2;
    function mx(i) { return (xs[i] + xs[i + 1]) / 2; }
    function my(j) { return (ys[j] + ys[j + 1]) / 2; }
    var tN = S.t; S.mark(fmt(a), 'a').tick(0.2).wait(1.1);
    S.raw(at(S.t, 'out', at(tN, 'pop', txt(NX, 17, a, 24, C.a), 0.35), 0.25));
    for (i = 0; i < 2; i++) S.raw(fromBy(S.t, txt(mx(i), 17, A[i], 19, C.a) + capTop(xs[i] + 4, xs[i + 1] - 4, Y0 - 6, C.a, 2.4), 0.7, NX - mx(i), 0));
    S.tick(0.6).wait(1.5);
    tN = S.t; S.mark(fmt(b), 'b').tick(0.2).wait(1.1);
    S.raw(at(S.t, 'out', at(tN, 'pop', txt(28, NY, b, 24, C.b), 0.35), 0.25));
    for (j = 0; j < 2; j++) S.raw(fromBy(S.t, txt(28, my(j), B[j], 19, C.b) + capLeft(X0 - 6, ys[j] + 4, ys[j + 1] - 4, C.b, 2.4), 0.7, 0, NY - my(j)));
    S.tick(0.6).wait(1.5);
    S.add('fade', rect(X0, Y0, X1 - X0, Y1 - Y0, C.white, 6, C.ink, 2) + line(xm, Y0, xm, Y1, C.ink, 2) + line(X0, yk, X1, yk, C.ink, 2), 0.4).wait(0.8);
    for (j = 0; j < 2; j++) for (i = 0; i < 2; i++) {
      S.add('fade', rect(xs[i], ys[j], xs[i + 1] - xs[i], ys[j + 1] - ys[j], (i + j) % 2 ? PALE : SKY, 6, C.ink, 2), 0.4);
      S.addAt(S.t + 0.2, 'pop', row(mx(i), my(j), [[A[i], C.a], ['×'], [B[j], C.b]], 16).html, 0.35);
      S.tick(0.2).wait(1.25);
    }
    S.add('pop', plus(xm, my(0), 9), 0.3).addAt(S.t + 0.2, 'pop', plus(xm, yk, 9), 0.3).addAt(S.t + 0.4, 'pop', plus(xm, my(1), 9), 0.3).wait(1.2);
    under(S, X0, X1, Y1 + 7, 14);
    return clean(S.done(1.0), a * b, [a, b]);
  });

  // ---------- slide: times 10, 100, 1000 in the place-value table ----------
  // The heads of the table are the places themselves (1, 10, 100, ...). Every "×10" moves all the digits one place to the left;
  // the places that are left empty are where the "?" stand at the end.
  T.reg('slide', function (p) {
    var n = +p.n, k = +p.k;
    if (!whole(n) || n < 1 || !whole(k) || k < 1 || k > 3) return null;
    var dg = String(n).split('').map(Number), L = dg.length, cols = L + k, i, h;
    if (cols > 6) return null;
    var colW = Math.min(50, 296 / cols), xR = 160 + cols * colW / 2, xL = xR - cols * colW, TOP = 94, HH = 26, CH = 60, YD = TOP + HH + CH / 2, S = new Scene(), tb, grp = '', legs = [];
    function cx(i) { return xR - (i + 0.5) * colW; } // i = 0: the units
    tb = rect(xL, TOP, cols * colW, HH + CH, C.white, 8, C.ink, 2) + rect(xL + 1.5, TOP + 1.5, cols * colW - 3, HH - 1.5, C.soft, 6, 'none', 0) + line(xL, TOP + HH, xR, TOP + HH, C.ink, 1.5);
    for (i = 1; i < cols; i++) tb += line(xR - i * colW, TOP, xR - i * colW, TOP + HH + CH, C.ink, 1.5);
    for (i = 0; i < cols; i++) { var hd = fmt(Math.pow(10, i)); tb += txt(cx(i), TOP + HH / 2 + 0.5, hd, hd.length > 5 ? 11 : hd.length > 3 ? 12 : 13, MUTE); }
    S.add('fade', tb, 0.5).wait(0.8);
    for (i = 0; i < L; i++) grp += at(S.t + i * 0.12, 'pop', txt(cx(L - 1 - i), YD, dg[i], 34, C.a), 0.3);
    S.mark(fmt(n), 'a').tick(0.2).wait(1.4);
    S.mark(fmt(Math.pow(10, k)), 'b');
    for (h = 1; h <= k; h++) {
      S.add('draw', arrow(cx(h - 1), TOP - 6, cx(h), TOP - 6, -20, C.b, 3), 0.5);
      S.addAt(S.t + 0.25, 'pop', row((cx(h - 1) + cx(h)) / 2, TOP - 34, [['×', C.b], ['10', C.b]], 15).html, 0.3);
      S.wait(0.7);
      legs.push({ t: S.t, d: 0.9, dx: -colW });
      S.tick(0.8);
      S.addAt(S.t + 0.8, 'fade', rect(cx(h - 1) - colW / 2 + 4, TOP + HH + 4, colW - 8, CH - 8, LIGHT, 8, C.g, 2, ' stroke-dasharray="5 4" opacity=".75"'), 0.3);
      S.wait(1.9);
    }
    S.raw(K.travel(grp, legs));
    for (h = 0; h < k; h++) S.addAt(S.t + h * 0.25, 'pulse', K.ask(cx(h), YD, 14), 0.35);
    S.tick().wait(k * 0.25);
    return clean(S.done(1.1), n * Math.pow(10, k), [n, Math.pow(10, k)]);
  });

  // ---------- zeros: 600 × 3, 50 × 800, 210 : 3 ----------
  // The exercise is written once more. Its end zeros are ringed and drop to the bottom row, where they wait.
  // What is left closes up into the small fact (6 × 3). Its answer is the "?", and the zeros stand right behind it: ? 0 0.
  T.reg('zeros', function (p) {
    var a = +p.a, b = +p.b, op = p.op === ':' ? ':' : p.op === '×' ? '×' : null, za = +p.za || 0, zb = +p.zb || 0, z = za + zb;
    if (!op || !whole(a) || !whole(b) || a < 1 || b < 1 || a > 99999 || b > 99999 || z < 1 || z > 4 || a % Math.pow(10, za) || b % Math.pow(10, zb) || (op === ':' && (zb || a % b))) return null;
    var ca = a / Math.pow(10, za), cb = b / Math.pow(10, zb), F = 32, D = F * 0.6, OPW = 36, Y1 = 46, Y2 = 180, FY = 62, S = new Scene(), its = [], i, m = 0, x, w1 = 0, w2 = 0;
    its.push({ s: String(ca), col: C.a }); for (i = 0; i < za; i++) its.push({ s: '0', col: C.a, zero: true });
    its.push({ s: op, col: C.ink });
    its.push({ s: String(cb), col: C.b }); for (i = 0; i < zb; i++) its.push({ s: '0', col: C.b, zero: true });
    its.forEach(function (o) { o.w = o.s === op ? OPW : o.s.length * D; w1 += o.w; if (!o.zero) w2 += o.w; });
    if (w1 > 300) return null;
    x = 160 - w1 / 2; its.forEach(function (o) { o.x1 = x + o.w / 2; x += o.w; });
    x = 160 - w2 / 2; its.forEach(function (o) { if (!o.zero) { o.x2 = x + o.w / 2; x += o.w; } });
    var bw = 36 + 8 + z * 23, bx = 160 - bw / 2, askX = bx + 18;
    var t0 = S.t; S.mark(fmt(a), 'a').mark(fmt(b), 'b').tick(0.2).wait(1.5);
    var tRing = S.t; S.tick(); if (za && zb) S.tick(0.3); S.wait(1.7);
    var tFly = S.t; S.tick(0.8).wait(0.9 + z * 0.2 + 1.2);
    var tClose = S.t; S.tick(0.5).wait(1.3);
    [0, 1].forEach(function (g) { // one golden ring around the end zeros of each number
      var zs = its.filter(function (o) { return o.zero && (o.col === C.a) === !g; });
      if (zs.length) S.raw(at(tFly, 'out', at(tRing + g * 0.3, 'pop', rect(zs[0].x1 - D / 2 - 3, Y1 - 21, zs.length * D + 6, 42, 'none', 11, C.g, 3.5), 0.3), 0.2));
    });
    its.forEach(function (o) {
      var el = at(t0, 'pop', txt(o.x1, Y1, o.s, F, o.col), 0.3);
      if (o.zero) {
        S.raw(goBy(tFly + m * 0.2, el, 0.9, bx + 44 + (m + 0.5) * 23 - o.x1, Y2 - Y1)); m++;
      } else S.raw(goBy(tClose, el, 0.6, o.x2 - o.x1, FY - Y1));
    });
    S.add('fade', rect(160 - w2 / 2 - 12, FY - 26, w2 + 24, 52, 'none', 16, C.ink, 2), 0.4).tick(0.2).wait(1.5);
    S.add('draw', arrow(160, FY + 32, askX, Y2 - 24, 0, MUTE, 3), 0.5).wait(0.6);
    S.add('pulse', K.ask(askX, Y2, 17), 0.35);
    return clean(S.done(1.1), op === '×' ? a * b : a / b, [a, b]);
  });

  // ---------- cancel: 270 : 30 ----------
  // Both numbers are divided by ten: one zero is crossed out on each side. What is left is the same question with small numbers.
  T.reg('cancel', function (p) {
    var a = +p.a, b = +p.b;
    if (!whole(a) || !whole(b) || a < 10 || b < 10 || a % 10 || b % 10 || a % b || a > 99990) return null;
    var ca = a / 10, cb = b / 10, F = 32, D = F * 0.6, OPW = 36, Y1 = 66, Y2 = 160, S = new Scene(), w1, w2, x, la = String(ca).length * D, lb = String(cb).length * D;
    w1 = la + D + OPW + lb + D; x = 160 - w1 / 2;
    var xa = x + la / 2, xza = x + la + D / 2, xo = x + la + D + OPW / 2, xb = xo + OPW / 2 + lb / 2, xzb = xb + lb / 2 + D / 2;
    w2 = la + OPW + lb + OPW + 34; x = 160 - w2 / 2;
    var xa2 = x + la / 2, xo2 = x + la + OPW / 2, xb2 = xo2 + OPW / 2 + lb / 2, xe = xb2 + lb / 2 + OPW / 2, xq = xe + OPW / 2 + 17;
    var t0 = S.t; S.mark(fmt(a), 'a').mark(fmt(b), 'b').tick(0.2).wait(1.5);
    S.raw(at(t0, 'pop', txt(xa, Y1, ca, F, C.a) + txt(xo, Y1, ':', F, C.ink) + txt(xb, Y1, cb, F, C.b), 0.3));
    [[xza, C.a, (xa - la / 2 + xza + D / 2) / 2], [xzb, C.b, (xb - lb / 2 + xzb + D / 2) / 2]].forEach(function (o) {
      S.raw(at(S.t, 'dim', at(t0, 'pop', txt(o[0], Y1, '0', F, o[1]), 0.3), 0.4));
      S.add('draw', line(o[0] - 9, Y1 + 13, o[0] + 9, Y1 - 13, C.b, 3.5, ' pathLength="1"'), 0.35);
      S.addAt(S.t + 0.2, 'pop', row(o[2], 26, [[':', MUTE], ['10', MUTE]], 15).html, 0.3);
      S.tick(0.2).wait(1.4);
    });
    S.wait(0.3);
    S.raw(fromBy(S.t, txt(xa2, Y2, ca, F, C.a), 0.8, xa - xa2, Y1 - Y2) + fromBy(S.t, txt(xo2, Y2, ':', F, C.ink), 0.8, xo - xo2, Y1 - Y2) + fromBy(S.t, txt(xb2, Y2, cb, F, C.b), 0.8, xb - xb2, Y1 - Y2));
    S.tick(0.7).wait(1.7);
    S.add('pop', txt(xe, Y2, '=', F, C.ink), 0.3).wait(0.6);
    S.add('pulse', K.ask(xq, Y2, 17), 0.35);
    return clean(S.done(1.1), a / b, [a, b]);
  });

  // ---------- power: 8², 5³ ----------
  // A square: a rows of a dots, and the small exercise a × a beside it.
  // A higher power: the base is written as many times as the exponent says (a small count stands above every copy), and a
  // row of hops below multiplies step by step: 5 → 25 → ?. The last stop is the "?".
  T.reg('power', function (p) {
    var a = +p.a, b = +p.b, i, j;
    if (!whole(a) || !whole(b) || a < 2 || a > 10 || b < 2 || b > 9 || Math.pow(a, b - 1) > 999) return null;
    var S = new Scene(), ans = Math.pow(a, b);
    if (b === 2) {
      var cell = Math.min(17, 160 / a), w = a * cell, x0 = (320 - (26 + w + 18 + 72)) / 2 + 26, y0 = 38 + (178 - w) / 2, beat = Math.min(0.3, 2.4 / a), xP = x0 + w + 18 + 36, ym = y0 + w / 2;
      for (i = 0; i < a; i++) {
        for (j = 0; j < a; j++) S.addAt(S.t + j * Math.min(0.04, 0.25 / a), 'pop', circle(x0 + (j + 0.5) * cell, y0 + (i + 0.5) * cell, n1(cell * 0.4), C.a, C.ink, 1.2), 0.25);
        S.tick(0.1).wait(beat);
      }
      S.wait(0.5);
      S.add('draw', capTop(x0 + 2, x0 + w - 2, y0 - 5, C.a, 2.6), 0.4).addAt(S.t + 0.2, 'pop', txt(x0 + w / 2, y0 - 21, a, 16, C.a), 0.3);
      S.mark(a, 'a').tick(0.2).wait(1.2);
      S.add('draw', capLeft(x0 - 5, y0 + 2, y0 + w - 2, C.a, 2.6), 0.4).addAt(S.t + 0.2, 'pop', txt(x0 - 22, ym, a, 16, C.a), 0.3);
      S.tick(0.2).wait(1.3);
      S.add('pop', plate(xP, ym - 32, [[a, C.a], ['×'], [a, C.a]], 16, SKY), 0.35).tick().wait(1.3);
      S.add('draw', arrow(xP, ym - 13, xP, ym + 8, 0, MUTE, 3), 0.4).wait(0.5);
      S.add('pulse', K.ask(xP, ym + 28, 15), 0.35);
      return clean(S.done(1.1), ans, [a]);
    }
    var pitch = Math.min(62, 290 / b), f1 = Math.max(15, Math.min(26, Math.round(pitch * (a === 10 ? 0.42 : 0.6)))), Y1 = 54, Y2 = 176, YA = Y2 - 18, hh = Math.min(22, pitch * 0.42);
    var dl = String(Math.pow(a, b - 1)).length, f2 = Math.max(11, Math.min(20, Math.floor((pitch - 6) / (dl * 0.66)))), beat2 = b > 6 ? 0.9 : 1.15, v = a;
    function X(i) { return 160 + (i - (b - 1) / 2) * pitch; }
    S.mark(a, 'a');
    for (i = 0; i < b; i++) {
      S.add('pop', (i ? txt(X(i) - pitch / 2, Y1, '×', Math.max(11, Math.round(f1 * 0.62)), C.ink) : '') + txt(X(i), Y1, a, f1, C.a) + txt(X(i), Y1 - f1 * 0.5 - 14, i + 1, 13, C.b), 0.3);
      S.tick().wait(b > 6 ? 0.4 : 0.55);
    }
    S.wait(0.8);
    S.raw(fromBy(S.t, txt(X(0), Y2, a, f2, C.ink), 0.7, 0, Y1 - Y2)); S.tick(0.6).wait(1.3);
    for (i = 1; i < b; i++) {
      S.raw(at(S.t + beat2 - 0.15, 'out', at(S.t, 'pop', circle(X(i), Y1, n1(Math.min(pitch * 0.46, f1 * 0.8)), 'none', C.g, 2.5), 0.25), 0.25));
      S.add('draw', K.arc(X(i - 1), X(i), YA, hh, C.b, 3), 0.5);
      S.addAt(S.t + 0.25, 'pop', row((X(i - 1) + X(i)) / 2, YA - hh - 12, [['×', C.b], [a, C.b]], pitch < 40 ? 11 : 14).html, 0.3);
      v *= a;
      if (i < b - 1) S.addAt(S.t + 0.5, 'pop', txt(X(i), Y2, fmt(v), f2, C.ink), 0.3);
      else S.addAt(S.t + 0.5, 'pulse', K.ask(X(i), Y2, n1(Math.min(14, pitch / 2 - 3))), 0.35);
      S.tick(0.5).wait(beat2);
    }
    return clean(S.done(1.1), ans, [a]);
  });

  // ---------- which scene plays ----------
  var SUP = { '²': 2, '³': 3, '⁴': 4, '⁵': 5, '⁶': 6, '⁷': 7, '⁸': 8, '⁹': 9 };
  function tz(n) { var m = /0*$/.exec(String(n)); return m ? m[0].length : 0; }
  T.ext(function (q, model, plain) {
    var k = q.ex.kind, f = q.fmt, t = plain(q.text || ''), m, mm, a, b, z;
    if (f === 'pairs' || f === 'order') return null;
    if (k === 'vert') { m = model(q, 'vert'); return m && !m.dp ? ['col', { a: m.a, b: m.b, op: m.op }] : null; }
    if (k === 'split') { m = model(q, 'arr'); return m && m.split === 5 ? ['split5', { r: m.r, c: m.c }] : null; }
    if (k === 'area') { m = model(q, 'area'); return m && !m.div ? ['area', { parts: m.parts, b: m.b }] : null; }
    if (k === 'splitdiv') { m = model(q, 'area'); return m && m.div ? ['areadiv', { parts: m.parts, b: m.b }] : null; }
    if (k === 'grid') { m = model(q, 'grid'); return m ? ['grid', { a: m.a, b: m.b }] : null; }
    if (k === 'shift') { m = model(q, 'shift'); return m ? ['slide', { n: m.n, k: m.k }] : null; }
    if (k === 'zeros') { // the numbers are read from the card: the models of the steps hold the answer
      m = model(q, 'shift'); mm = /^(\d+) ([×:]) (\d+)(?: |$)/.exec(t);
      if (!m || !mm) return null;
      a = +mm[1]; b = +mm[3]; z = m.k;
      if (mm[2] === ':') return ['zeros', { a: a, b: b, op: ':', za: z, zb: 0 }];
      return tz(a) + tz(b) === z ? ['zeros', { a: a, b: b, op: '×', za: tz(a), zb: tz(b) }] : null;
    }
    if (k === 'tens') { mm = /^(\d+) : (\d+)(?: |$)/.exec(t); return mm ? ['cancel', { a: +mm[1], b: +mm[2] }] : null; }
    if (k === 'power') { mm = /^(\d+)([²³⁴⁵⁶⁷⁸⁹])(?: |$)/.exec(t); return mm ? ['power', { a: +mm[1], b: SUP[mm[2]] }] : null; }
    return null;
  });
})(typeof window !== 'undefined' ? window : this);
