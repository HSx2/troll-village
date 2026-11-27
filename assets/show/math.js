// scenes of arithmetic: blocks, arrays, sharing, place value (registered with TrollShow.reg)
//
// Every scene here is a pure function fn(p, K) -> S.done() (see core.js). No words: numbers, signs and shapes only.
// No scene writes the answer: each ends on the golden "?" (or, where the answer is one of the things in the picture, marks nothing).
// A scene returns null when its picture would not fit; the game then falls back to the written explanation.
(function (root) {
  'use strict';
  var T = root.TrollShow;
  if (!T) return;
  var K = T.K, C = K.C, n1 = K.n1, fmt = K.fmt, Scene = K.Scene, at = K.at, txt = K.txt, line = K.line, circle = K.circle, rect = K.rect;
  var MUTE = '#8a7fa3', LIGHT = '#ffe08a', SKY = '#d6ebff', ROSE = '#ffd9e8';

  // ---------- small shapes ----------
  function whole(n) { return typeof n === 'number' && isFinite(n) && Math.floor(n) === n; }
  function digits(n) { return String(n).split('').map(Number); }
  // a stroke that can be "drawn" (kind draw)
  function path(d, col, sw) { return '<path pathLength="1" d="' + d + '" fill="none" stroke="' + (col || C.ink) + '" stroke-width="' + (sw || 3) + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function ring(x, y, w, h, col, sw, rx) { return rect(x, y, w, h, 'none', rx == null ? 8 : rx, col || C.g, sw || 3, ' pathLength="1"'); }
  function cross(cx, cy, r, sw) { return line(cx - r, cy - r, cx + r, cy + r, C.b, sw || 3) + line(cx - r, cy + r, cx + r, cy - r, C.b, sw || 3); }
  function mat(x, y, w, h) { return rect(x, y, w, h, C.soft, 12, C.dim, 1.5); }
  function thin(x1, y1, x2, y2, op) { return '<line x1="' + n1(x1) + '" y1="' + n1(y1) + '" x2="' + n1(x2) + '" y2="' + n1(y2) + '" stroke="' + C.ink + '" stroke-width="0.6" opacity="' + (op || 0.5) + '"/>'; }
  // a rod of ten lying down
  function hrod(x, y, s, fill) { var o = rect(x, y, s * 10, s, fill || C.a, 2, C.ink, 1.2), i; for (i = 1; i < 10; i++) o += thin(x + i * s, y, x + i * s, y + s, 0.55); return o; }
  // small blocks of any size: a flat (sz x sz), an upright rod (w x h), used where the true scale would be too small to see
  function miniFlat(x, y, sz, fill) { var o = rect(x, y, sz, sz, fill || C.a, 2, C.ink, 1.2), i, k = sz >= 40 ? 10 : 5; for (i = 1; i < k; i++) o += thin(x + i * sz / k, y, x + i * sz / k, y + sz, 0.4) + thin(x, y + i * sz / k, x + sz, y + i * sz / k, 0.4); return o; }
  function miniRod(x, y, w, h, fill) { var o = rect(x, y, w, h, fill || C.a, 1.5, C.ink, 1.2), i, k = h >= 30 ? 10 : 5; for (i = 1; i < k; i++) o += thin(x, y + i * h / k, x + w, y + i * h / k, 0.55); return o; }
  // the picture of a place (2 hundreds, 1 tens, 0 units), centred on (cx, cy), about `sz` high: the heads of a place-value table
  function placeIcon(pl, cx, cy, sz, fill) {
    if (pl === 2) return miniFlat(cx - sz / 2, cy - sz / 2, sz, fill);
    if (pl === 1) return miniRod(cx - sz * 0.13, cy - sz / 2, sz * 0.26, sz, fill);
    return rect(cx - sz * 0.2, cy - sz * 0.2, sz * 0.4, sz * 0.4, fill || C.a, 2, C.ink, 1.2);
  }
  // a curved arrow from (x1, y1) to (x2, y2) that bends `bend` to the left of its way
  function arrow(x1, y1, x2, y2, bend, col, sw) {
    var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy) || 1, cx = (x1 + x2) / 2 + dy / len * bend, cy = (y1 + y2) / 2 - dx / len * bend;
    var tx = x2 - cx, ty = y2 - cy, tl = Math.sqrt(tx * tx + ty * ty) || 1, ux = tx / tl, uy = ty / tl, cs = Math.cos(0.5), sn = Math.sin(0.5), L = 9;
    var ax = x2 - L * (ux * cs - uy * sn), ay = y2 - L * (uy * cs + ux * sn), bx = x2 - L * (ux * cs + uy * sn), by = y2 - L * (uy * cs - ux * sn);
    return path('M' + n1(x1) + ',' + n1(y1) + ' Q' + n1(cx) + ',' + n1(cy) + ' ' + n1(x2) + ',' + n1(y2), col, sw) + path('M' + n1(ax) + ',' + n1(ay) + ' L' + n1(x2) + ',' + n1(y2) + ' L' + n1(bx) + ',' + n1(by), col, sw);
  }
  function goBy(t, inner, d, dx, dy) { return at(t, 'go', inner, d, '--tx:' + n1(dx) + 'px;--ty:' + n1(dy) + 'px;'); }
  function fromBy(t, inner, d, dx, dy) { return at(t, 'from', inner, d, '--fx:' + n1(dx) + 'px;--fy:' + n1(dy) + 'px;'); }
  // the end of most scenes: a golden bracket under the picture with the "?" on it
  function under(S, x1, x2, y) {
    S.add('draw', path('M' + n1(x1) + ',' + n1(y) + ' v7 H' + n1(x2) + ' v-7', C.g, 3.5), 0.6);
    S.addAt(S.t + 0.4, 'pulse', K.ask((x1 + x2) / 2, y + 26, 15), 0.35);
  }

  // ---------- pv: two-digit plus / minus two-digit with rods of ten and unit cubes ----------
  // The left mat holds the tens, the right mat the units. Plus: the units come together, ten of them are ringed and become
  // one new rod that walks over to the tens. Minus: when the cubes are too few a rod walks over and breaks into ten cubes,
  // then what is taken away is crossed out and goes pale.
  // Above every mat a number says what is on it right now (30 -> 40 -> 50, 9 -> 11 -> 1); it changes with the picture.
  // The total is never written, and a number that would itself be the answer is not written either: the one before it stays, pale.
  // The pace is slow on purpose: one step, a pause, the next step.
  T.reg('pv', function (p) {
    var a = +p.a, b = +p.b, plus = p.op === '+', minus = p.op === '−' || p.op === '-';
    if (!plus && !minus) return null;
    if (!whole(a) || !whole(b) || a < 1 || a > 99 || b < 1 || b > 99 || (plus ? a + b > 109 : b > a)) return null;
    var ta = Math.floor(a / 10), ua = a % 10, tb = Math.floor(b / 10), ub = b % 10, S = new Scene(), i, j, el, answer = plus ? a + b : a - b;
    var Y0 = 50, X1 = 205, X2 = 263, TY = 17, tens = [], units = [];
    function rx(i) { return 15 + i * 13.6; }
    function cy(j) { return Y0 + 92.2 - j * 10.5; }
    // the number above a mat: every new value pops in where the old one goes out
    function live(x, list) {
      var k, cur = null, seq = [], e;
      for (k = 0; k < list.length; k++) if (list[k][1] !== cur) { seq.push(list[k]); cur = list[k][1]; }
      for (k = 0; k < seq.length; k++) {
        if (seq[k][1] === answer) break; // never the answer itself
        e = at(seq[k][0], 'pop', K.tag(x, TY, fmt(seq[k][1]), C.white, 16), 0.35);
        if (k + 1 < seq.length) e = seq[k + 1][1] === answer ? at(seq[k + 1][0], 'dim', e, 0.4) : at(seq[k + 1][0], 'out', e, 0.2);
        S.raw(e);
      }
    }
    S.add('fade', mat(8, 32, 146, 136) + mat(166, 32, 146, 136), 0.4).wait(0.4);
    var tA = S.t, tB, tMove, tRing, tSwap, tGo, tEnd;
    S.mark(fmt(a), 'a').tick(0.3);
    tens.push([tA + 0.7, ta * 10]); units.push([tA + 0.9, ua]);
    if (plus) {
      var carry = ua + ub >= 10, k = ua > 0 ? (carry ? 10 - ua : ub) : 0;
      tB = tA + 2.1; tMove = tB + 2.1; tRing = tMove + (k ? 1.9 : 0); tSwap = tRing + 1.5; tGo = tSwap + 1.1; tEnd = carry ? tGo + 2.3 : tRing + 0.3;
      for (i = 0; i < ta; i++) S.addAt(tA + i * 0.09, 'pop', K.rod(rx(i), Y0, 10, C.a), 0.35);
      for (j = 0; j < ua; j++) { el = at(tA + 0.25 + j * 0.07, 'pop', K.cube(X1, cy(j), 10, C.a), 0.35); S.raw(carry ? at(tSwap, 'out', el, 0.4) : el); }
      for (i = 0; i < tb; i++) S.addAt(tB + i * 0.09, 'pop', K.rod(rx(ta + i), Y0, 10, C.b), 0.35);
      for (j = 0; j < ub; j++) {
        el = at(tB + 0.25 + j * 0.07, 'pop', K.cube(X2, cy(j), 10, C.b), 0.35);
        if (j >= ub - k) { // this cube joins the first pile
          var m = j - (ub - k);
          el = goBy(tMove + m * 0.1, el, 0.9, X1 - X2, cy(ua + m) - cy(j));
          if (carry) el = at(tSwap, 'out', el, 0.4);
        }
        S.raw(el);
      }
      tens.push([tB + 0.7, (ta + tb) * 10]); units.push([tB + 0.9, ua + ub]);
      S.t = tB; S.mark(fmt(b), 'b').tick(0.3);
      if (k) { S.t = tMove; S.tick(0.8); }
      if (carry) {
        S.raw(at(tGo, 'out', at(tRing, 'draw', ring(X1 - 5, cy(9) - 5, 20, 114.5, C.g, 3.5, 7), 0.9), 0.3));
        S.raw(goBy(tGo, at(tSwap, 'pop', K.rod(X1, Y0, 10, C.g), 0.45), 1.2, rx(ta + tb) - X1, 0));
        units.push([tGo + 0.3, ua + ub - 10]); tens.push([tGo + 1.2, (ta + tb + 1) * 10]);
        S.t = tSwap; S.tick(); S.t = tGo; S.tick(1.2);
      }
    } else {
      var borrow = ua < ub, tHi = tA + 2.1, tX, tR, T2 = borrow ? ta - 1 : ta, x, dc = ub ? Math.min(0.22, 1.3 / ub) : 0, dr = tb ? Math.min(0.35, 1.6 / tb) : 0;
      tGo = tHi + 1.3; tSwap = tGo + 1.5; tX = borrow ? tSwap + 1.7 : tA + 2.1; tR = tX + (ub ? ub * dc + 1.2 : 0); tEnd = tR + (tb ? tb * dr + 1.0 : 0);
      for (i = 0; i < ta; i++) {
        el = at(tA + i * 0.09, 'pop', K.rod(rx(i), Y0, 10, C.a), 0.35);
        if (borrow && i === ta - 1) el = at(tSwap, 'out', goBy(tGo, el, 1.2, X2 - rx(i), 0), 0.4); // the rod that is broken into ten cubes
        else if (i >= T2 - tb) el = at(tR + (T2 - 1 - i) * dr, 'dim', el, 0.4);
        S.raw(el);
      }
      for (j = 0; j < ua; j++) { el = at(tA + 0.25 + j * 0.07, 'pop', K.cube(X1, cy(j), 10, C.a), 0.35); if (!borrow && j >= ua - ub) el = at(tX + (ua - 1 - j) * dc, 'dim', el, 0.3); S.raw(el); }
      if (borrow) {
        S.raw(at(tGo, 'out', at(tHi, 'draw', ring(rx(ta - 1) - 4, Y0 - 4, 18, 108, C.g, 3.5, 7), 0.8), 0.3));
        for (j = 0; j < 10; j++) { el = at(tSwap + j * 0.04, 'pop', K.cube(X2, cy(j), 10, C.a), 0.35); if (j >= 10 - ub) el = at(tX + (9 - j) * dc, 'dim', el, 0.3); S.raw(el); }
        tens.push([tGo + 0.3, (ta - 1) * 10]); units.push([tSwap + 0.4, ua + 10]);
        S.t = tGo; S.tick(1.2); S.t = tSwap; S.tick(0.3);
      }
      // what is taken away: pink crosses, from the top of the pile and from the last rods
      x = borrow ? X2 : X1;
      for (j = 0; j < ub; j++) { S.addAt(tX + j * dc, 'pop', cross(x + 5, cy((borrow ? 9 : ua - 1) - j) + 5, 3.6, 2.4), 0.25); S.ticks.push(n1(tX + j * dc)); }
      for (i = 0; i < tb; i++) { S.addAt(tR + i * dr, 'pop', cross(rx(T2 - 1 - i) + 5, Y0 + 50, 4.8, 3.2), 0.25); S.ticks.push(n1(tR + i * dr)); }
      if (ub) units.push([tX + ub * dc + 0.2, (borrow ? ua + 10 : ua) - ub]);
      if (tb) tens.push([tR + tb * dr + 0.1, (T2 - tb) * 10]);
      S.t = tX; S.mark(fmt(b), 'b');
    }
    live(81, tens); live(239, units);
    S.t = n1(tEnd);
    under(S, 10, 310, 174);
    return S.done(1.1);
  });

  // ---------- arr: multiplication as r rows of c ----------
  // The rows come one after the other and the count goes on at the end of each row (c, 2c, 3c ...); the last row gets the "?".
  // A row of ten is a rod of ten lying down.
  T.reg('arr', function (p) {
    var r = +p.r, c = +p.c;
    if (!whole(r) || !whole(c) || r < 1 || r > 10 || c < 1 || c > 10) return null;
    var S = new Scene(), tenRow = c === 10, rowH = Math.min(tenRow ? 30 : 34, 180 / r), cell = tenRow ? Math.min(19.6, rowH - 4) : Math.min(rowH, 196 / c);
    if (!tenRow) rowH = Math.min(rowH, cell + 6);
    var w = c * cell, h = r * rowH, x0 = (320 - (w + 88)) / 2 + 38, y0 = 32 + (186 - h) / 2, xN = x0 + w + 26, fs = Math.max(12, Math.min(17, Math.round(rowH * 0.8)));
    var beat = Math.min(0.75, 4.6 / r), i, j, yc;
    function row(i) {
      yc = y0 + (i + 0.5) * rowH;
      if (tenRow) S.raw(fromBy(S.t, hrod(x0, yc - cell / 2, cell, C.a), Math.min(0.4, beat * 0.8), -26, 0));
      else for (j = 0; j < c; j++) S.addAt(S.t + j * Math.min(0.05, 0.3 / c), 'pop', circle(x0 + (j + 0.5) * cell, yc, n1(cell * 0.4), C.a, C.ink, 1.3), 0.25);
      S.tick(0.15);
      if (i < r - 1) S.addAt(S.t + Math.min(0.3, beat * 0.5), 'pop', txt(xN, yc, (i + 1) * c, fs, C.ink), 0.25);
    }
    row(0); S.wait(Math.max(beat, 0.6));
    S.add('draw', path('M' + n1(x0 + 2) + ',' + n1(y0 - 5) + ' v-5 H' + n1(x0 + w - 2) + ' v5', C.b, 2.6), 0.4);
    if (r > 1) S.addAt(S.t + 0.2, 'pop', txt(x0 + w / 2, y0 - 21, c, 16, C.b), 0.3); // one row of c: the number of the row would be the answer itself
    S.mark(c, 'b').wait(0.7);
    for (i = 1; i < r; i++) { row(i); S.wait(beat); }
    S.add('draw', path('M' + n1(x0 - 5) + ',' + n1(y0 + 2) + ' h-5 V' + n1(y0 + h - 2) + ' h5', C.a, 2.6), 0.4);
    if (c > 1) S.addAt(S.t + 0.2, 'pop', txt(x0 - 22, y0 + h / 2, r, 16, C.a), 0.3);
    S.mark(r, 'a').wait(0.7);
    S.add('pulse', K.ask(xN, y0 + (r - 0.5) * rowH, Math.max(8.5, Math.min(13, n1(rowH / 2 - 0.5)))), 0.35);
    return S.done(0.9);
  });

  // ---------- double: 4 x c as double the double ----------
  T.reg('double', function (p) {
    var c = +p.c;
    if (!whole(c) || c < 1 || c > 12) return null;
    var S = new Scene(), pitch = Math.min(22, 200 / c), w = c * pitch, left = (320 - (w + 54)) / 2, tx = left + w + 32, Y = 42, DY = 84, j, k, block = '';
    function dots(y) { var o = '', j; for (j = 0; j < c; j++) o += circle(left + (j + 0.5) * pitch, y, n1(pitch * 0.39), C.a, C.ink, 1.3); return o; }
    for (k = 0; k < 2; k++) {
      for (j = 0; j < c; j++) S.addAt(S.t + j * Math.min(0.05, 0.3 / c), 'pop', circle(left + (j + 0.5) * pitch, Y + k * pitch, n1(pitch * 0.39), C.a, C.ink, 1.3), 0.25);
      if (!k) S.mark(c, 'b');
      S.tick(0.15).wait(0.6);
    }
    S.wait(0.2).add('pop', K.tag(tx, Y + pitch / 2, 2 * c, C.white, 15), 0.3).wait(1.0);
    block = dots(Y + DY) + dots(Y + DY + pitch);
    S.raw(fromBy(S.t, block, 0.8, 0, -DY)); S.tick(0.8).mark(4, 'a').wait(1.2);
    S.add('pop', K.tag(tx, Y + DY + pitch / 2, 2 * c, C.white, 15), 0.3).wait(0.8);
    S.add('pop', txt(tx, Y + pitch / 2 + DY / 2, '+', 20, C.ink), 0.3).wait(0.7);
    S.add('draw', path('M' + n1(tx - 22) + ',' + n1(Y + DY + pitch / 2 + 25) + ' H' + n1(tx + 22), C.ink, 3), 0.4);
    S.addAt(S.t + 0.3, 'pulse', K.ask(tx, Y + DY + pitch / 2 + 49, 14), 0.35);
    return S.done(1.0);
  });

  // ---------- share: division as making groups ----------
  // The dots stand so that every group is one piece: pairs stand one above the other, fours are small squares, the rest are rows.
  T.reg('share', function (p) {
    var total = +p.total, size = +p.size;
    if (!whole(total) || !whole(size) || size < 1 || size > 10 || total < size || total % size) return null;
    var groups = total / size, gw, gh, G;
    if (size === 2) { gw = 1; gh = 2; G = groups > 6 ? 5 : groups; }
    else if (size === 4) { gw = 2; gh = 2; G = Math.min(groups, 5); }
    else { gw = size; gh = 1; G = size <= 5 ? Math.min(groups, 2) : 1; }
    var rows = Math.ceil(groups / G), gap = rows > 6 ? 7 : 13;
    G = Math.ceil(groups / rows); // the rows are filled evenly (6 groups: 3 and 3, not 5 and 1)
    var pitch = Math.min(26, (296 - (G - 1) * gap - 8) / (G * gw), (164 - (rows - 1) * gap - 8) / (rows * gh));
    if (pitch < 9) return null;
    var W = G * gw * pitch + (G - 1) * gap, H = rows * gh * pitch + (rows - 1) * gap, left = (320 - W) / 2, top = 12 + (164 - H) / 2;
    var S = new Scene(), dots = [], g, i, j, gx, gy;
    function org(g) { gx = left + (g % G) * (gw * pitch + gap); gy = top + Math.floor(g / G) * (gh * pitch + gap); }
    for (g = 0; g < groups; g++) { org(g); for (i = 0; i < gh; i++) for (j = 0; j < gw; j++) dots.push([gx + (j + 0.5) * pitch, gy + (i + 0.5) * pitch]); }
    dots.sort(function (a, b) { return a[1] - b[1] || a[0] - b[0]; });
    var dt = Math.min(0.06, 0.9 / total), beat = Math.min(0.7, 3.8 / groups);
    dots.forEach(function (d, i) { S.addAt(S.t + i * dt, 'pop', circle(d[0], d[1], n1(pitch * 0.38), C.a, C.ink, 1.3), 0.25); });
    S.mark(fmt(total), 'a').tick(0.2).wait(total * dt + 0.8);
    for (g = 0; g < groups; g++) {
      org(g);
      S.add('draw', ring(gx - 3.5, gy - 3.5, gw * pitch + 7, gh * pitch + 7, C.b, 2.8, Math.min(pitch / 2 + 3.5, 14)), Math.min(0.5, beat * 0.8));
      if (!g) S.mark(size, 'b');
      S.tick(Math.min(0.4, beat * 0.6)).wait(beat);
    }
    S.wait(0.2).add('pulse', rect(120, 196, 26, 18, 'none', 9, C.b, 2.8) + circle(128.5, 205, 2.6, C.a, C.ink, 1) + circle(137.5, 205, 2.6, C.a, C.ink, 1) + txt(160, 205, '×', 15, C.ink) + K.ask(185, 205, 13), 0.35);
    return S.done(1.0);
  });

  // ---------- tens: how many whole tens are in n ----------
  T.reg('tens', function (p) {
    var n = +p.n;
    if (!whole(n) || n < 10) return null;
    var R = Math.floor(n / 10), u = n % 10, S = new Scene(), i, j, Y0 = 46;
    if (R > 12) return null;
    var w = R * 15 - 5 + (u ? 26 : 0), left = (320 - w) / 2, beat = R > 8 ? 0.32 : 0.45;
    function rx(i) { return left + i * 15; }
    for (i = 0; i < R; i++) S.addAt(S.t + i * 0.07, 'pop', K.rod(rx(i), Y0, 10, C.a), 0.3);
    var tDim = S.t + R * 0.07 + 1.1;
    for (j = 0; j < u; j++) S.raw(at(tDim, 'dim', at(S.t + R * 0.07 + j * 0.05, 'pop', K.cube(rx(R) + 11, Y0 + 90 - j * 10.6, 10, C.a), 0.3), 0.5));
    S.mark(fmt(n), 'a').tick(0.2);
    S.t = n1(tDim + (u ? 0.9 : 0));
    for (i = 0; i < R; i++) { S.raw(fromBy(S.t, circle(rx(i) + 5, Y0 - 13, 6, C.g, C.ink, 1.5), Math.min(0.3, beat * 0.8), 0, -18)); S.tick(0.2).wait(beat); }
    S.wait(0.3).add('pulse', miniRod(130, 181, 9, 40, C.a) + circle(134.5, 172, 4.5, C.g, C.ink, 1.3) + txt(158, 203, '×', 15, C.ink) + K.ask(184, 203, 13), 0.35);
    return S.done(1.0);
  });

  // ---------- a place-value table whose heads are pictures of the blocks ----------
  // L columns (the leftmost is the highest place); returns the geometry and the html of the empty table
  function ptable(L, colW, top, headH, cellH, cols) {
    var left = (320 - L * colW) / 2, o, k;
    o = rect(left, top, L * colW, headH + cellH, C.white, 12, C.ink, 2) +
      '<path d="M' + n1(left + 1) + ',' + n1(top + headH) + ' v-' + n1(headH - 12) + ' a11,11 0 0 1 11,-11 h' + n1(L * colW - 24) + ' a11,11 0 0 1 11,11 v' + n1(headH - 12) + ' z" fill="' + C.soft + '"/>' +
      line(left, top + headH, left + L * colW, top + headH, C.ink, 2);
    for (k = 1; k < L; k++) o += line(left + k * colW, top, left + k * colW, top + headH + cellH, C.ink, 2);
    return { left: left, html: o, cx: function (k) { return left + (k + 0.5) * colW; }, headY: top + headH / 2, cellY: top + headH + cellH / 2,
      icon: function (k, sz) { return placeIcon(L - 1 - k, left + (k + 0.5) * colW, top + headH / 2, sz, cols ? cols[k] : C.a); } };
  }

  // ---------- place: 900 + 30 + 7: the blocks of every place, then every digit drops into its column ----------
  T.reg('place', function (p) {
    var n = +p.n;
    if (!whole(n) || n < 10 || n > 999) return null;
    var dg = digits(n), L = dg.length, S = new Scene(), cols = L === 3 ? [C.a, C.b, C.ok] : [C.a, C.b], colW = L === 3 ? 98 : 124, BOT = 100, k, i;
    var tb = ptable(L, colW, 110, 30, 72, cols), tTable;
    function blocks(k) { // the blocks of column k, standing on the line BOT
      var pl = L - 1 - k, d = dg[k], cx = tb.cx(k), col = cols[k], o = [], s, w, c, rws;
      if (pl === 2) { s = 52; w = s + (d - 1) * 5; for (i = 0; i < d; i++) o.push(miniFlat(cx - w / 2 + i * 5, BOT - s - (d - 1 - i) * 5, s, col)); }
      else if (pl === 1) { s = L === 3 ? 5.2 : 9; c = L === 3 ? 9 : 12.6; w = (d - 1) * c + s; for (i = 0; i < d; i++) o.push(K.rod(cx - w / 2 + i * c, BOT - s * 10, s, col)); }
      else { s = L === 3 ? 9 : 12; c = s + 3; rws = Math.ceil(d / 3); w = Math.min(d, 3) * c - 3; for (i = 0; i < d; i++) o.push(K.cube(cx - w / 2 + (i % 3) * c, BOT - rws * c + 3 + Math.floor(i / 3) * c, s, col)); }
      return o;
    }
    for (k = 0; k < L; k++) {
      if (!dg[k]) continue;
      blocks(k).forEach(function (b, i) { S.addAt(S.t + i * 0.06, 'pop', b, 0.3); });
      if (k < 2 || L === 2) S.mark(fmt(dg[k] * Math.pow(10, L - 1 - k)), k ? 'b' : 'a');
      S.tick(0.2).wait(0.95);
    }
    tTable = S.t;
    S.add('fade', tb.html, 0.5);
    for (k = 0; k < L; k++) S.add('fade', tb.icon(k, 23), 0.5);
    S.wait(0.8);
    for (k = 0; k < L; k++) { S.raw(fromBy(S.t, txt(tb.cx(k), tb.cellY, dg[k], 42, cols[k]), 0.5, 0, -64)); S.tick(0.45).wait(0.7); }
    S.add('glow', rect(tb.left - 2, 138, L * colW + 4, 76, 'none', 13, C.g, 9, ' opacity=".35"') + rect(tb.left - 2, 138, L * colW + 4, 76, 'none', 13, C.g, 3.5), 0.6);
    return S.done(1.0);
  });

  // ---------- rank: which of four numbers is the biggest / the smallest ----------
  // The numbers stand one under the other in a fixed mixed order. The leftmost digits light up and each is shown as blocks,
  // so their sizes can be compared by eye; when the leaders tie, their next digit is shown too. No number is marked.
  T.reg('rank', function (p) {
    var src = p.nums, big = !!p.big, i, k;
    if (!src || src.length < 2 || src.length > 4) return null;
    for (i = 0; i < src.length; i++) if (!whole(src[i]) || src[i] < 0 || src[i] > 999) return null;
    var nums = [2, 0, 3, 1].filter(function (i) { return i < src.length; }).map(function (i) { return src[i]; }), R = nums.length;
    var L = String(Math.max.apply(null, nums)).length, cols = [C.a, C.b, C.ok];
    function dig(i, lvl) { var s = String(nums[i]), j = lvl - (L - s.length); return j < 0 ? 0 : +s.charAt(j); }
    function has(i, lvl) { return lvl >= L - String(nums[i]).length; }
    // which rows show which level: all show the first; the leaders that tie show the next
    var shown = [[]], tied = [], best, lvl = 0;
    for (i = 0; i < R; i++) { shown[0].push(i); tied.push(i); }
    while (true) {
      best = null; tied.forEach(function (i) { var d = dig(i, lvl); if (best === null || (big ? d > best : d < best)) best = d; });
      tied = tied.filter(function (i) { return dig(i, lvl) === best; });
      if (tied.length < 2 || lvl + 1 >= L) break;
      lvl++; shown.push(tied.slice());
    }
    var FS = 26, DP = 17, DX = 20, BX = DX + (L - 1) * DP + 18, avail = 312 - BX, bh, rw, rp, cs, cp, us = L === 3 ? [2.2, 2, 1.8, 1.6, 1.4, 1.2] : [4], ui, fits = false;
    function size(u) { bh = L === 3 ? 10 * u : 42; rw = L === 3 ? 4 : 8; rp = rw + (L === 3 ? 1.6 : 3.5); cp = L === 3 ? 5.4 : bh / 5; cs = cp - (L === 3 ? 0.8 : 1); }
    function wOf(pl, d) { return !d ? 0 : pl === 2 ? d * (bh + 2) : pl === 1 ? d * rp : (d > 5 ? 2 : 1) * (cs + 1.6); }
    function rowW(i) { var w = 0, v; for (v = 0; v < shown.length; v++) if (shown[v].indexOf(i) >= 0 && dig(i, v)) w += wOf(L - 1 - v, dig(i, v)) + 7; return w; }
    for (ui = 0; ui < us.length && !fits; ui++) { size(us[ui]); fits = true; for (i = 0; i < R; i++) if (rowW(i) > avail) fits = false; }
    if (!fits) return null;
    var S = new Scene(), RP = Math.min(54, 216 / R);
    function yc(i) { return 115 + (i - (R - 1) / 2) * RP; }
    function dx(lvl) { return DX + lvl * DP; }
    function blocks(pl, d, x, y, col) {
      var o = [], j;
      for (j = 0; j < d; j++) o.push(pl === 2 ? miniFlat(x + j * (bh + 2), y - bh / 2, bh, col) : pl === 1 ? miniRod(x + j * rp, y - bh / 2, rw, bh, col) :
        rect(x + Math.floor(j / 5) * (cs + 1.6), y + cp * 2.5 - cs - (j % 5) * cp, cs, cs, col, 1.5, C.ink, 1));
      return o;
    }
    // the lights stand behind the digits, so they are put in first with the moments they will play at
    var tNum = S.t, tLight = [], t = tNum + R * 0.15 + 1.0, v, xs = [], steps = 0, rb;
    for (v = 0; v < shown.length; v++) steps += shown[v].length;
    rb = n1(Math.min(0.6, 4.4 / steps));
    for (v = 0; v < shown.length; v++) { tLight.push(t); t += 0.7 + shown[v].length * rb + 0.3; }
    for (v = 0; v < shown.length; v++) {
      if (!v) S.addAt(tLight[0], 'fade', rect(dx(0) - 9, yc(0) - 19, 18, yc(R - 1) - yc(0) + 38, LIGHT, 7, 'none', 0), 0.4);
      else shown[v].forEach(function (i) { S.addAt(tLight[v], 'fade', rect(dx(v) - 9, yc(i) - 19, 18, 38, LIGHT, 7, 'none', 0), 0.4); });
    }
    for (i = 0; i < R; i++) {
      xs.push(BX);
      for (k = 0; k < L; k++) if (has(i, k)) S.addAt(tNum + i * 0.15, 'pop', txt(dx(k), yc(i), dig(i, k), FS, C.ink), 0.3);
    }
    for (v = 0; v < shown.length; v++) {
      S.t = n1(tLight[v]);
      shown[v].forEach(function (i) { if (has(i, v)) S.add('fade', txt(dx(v), yc(i), dig(i, v), FS, cols[v]), 0.4); });
      S.wait(0.7);
      shown[v].forEach(function (i) {
        var d = dig(i, v), pl = L - 1 - v;
        blocks(pl, d, xs[i], yc(i), cols[v]).forEach(function (b, j) { S.addAt(S.t + j * 0.04, 'pop', b, 0.25); });
        if (d) xs[i] += wOf(pl, d) + 7;
        S.tick(0.1).wait(rb);
      });
    }
    return S.done(1.0);
  });

  // ---------- parity: which number is even / odd ----------
  // Under every number its units digit stands as dots, two by two. The pairs are tied one after the other; a dot with no partner gets a pink ring.
  T.reg('parity', function (p) {
    var nums = p.nums, i;
    if (!nums || nums.length < 2 || nums.length > 4) return null;
    for (i = 0; i < nums.length; i++) if (!whole(nums[i]) || nums[i] < 0 || nums[i] > 99999) return null;
    var S = new Scene(), N = nums.length, PW = 304 / N, tDots = S.t + N * 0.12 + 0.7;
    function cx(i) { return 8 + PW * (i + 0.5); }
    function py(k) { return 78 + k * 29; }
    nums.forEach(function (n, i) {
      var s = String(n), len = s.length, fs = len <= 2 ? 28 : len === 3 ? 24 : len === 4 ? 19 : 15, d = n % 10, j;
      S.addAt(S.t + i * 0.12, 'pop', mat(cx(i) - 33, 8, 66, 214) +
        txt(cx(i), 36, (len > 1 ? fmt(Math.floor(n / 10)).replace(/,/g, '') : '') + '<tspan fill="' + C.a + '">' + d + '</tspan>', fs, C.ink) +
        line(cx(i) - 22, 56, cx(i) + 22, 56, C.dim, 2), 0.35);
      for (j = 0; j < d; j++) S.addAt(tDots + i * 0.1 + j * 0.04, 'pop', circle(cx(i) + (j % 2 ? 13 : -13), py(Math.floor(j / 2)), 9, C.a, C.ink, 1.4), 0.25);
      if (!d) S.addAt(tDots + i * 0.1, 'fade', rect(cx(i) - 25, py(0) - 12, 50, 24, 'none', 12, C.dim, 2, ' stroke-dasharray="4 4"'), 0.4);
    });
    S.t = n1(tDots + 1.1);
    nums.forEach(function (n, i) {
      var d = n % 10, pairs = Math.floor(d / 2), k;
      for (k = 0; k < pairs; k++) { S.add('draw', ring(cx(i) - 25.5, py(k) - 12.5, 51, 25, C.ink, 2.4, 12.5), 0.22); S.tick(0.1).wait(0.27); }
      if (d % 2) { S.add('pop', circle(cx(i) - 13, py(pairs), 13, 'none', C.b, 3.4), 0.3); S.tick(0.1).wait(0.42); }
      S.wait(0.2);
    });
    return S.done(0.9);
  });

  // ---------- ptab: which digit is the units / tens / hundreds digit ----------
  T.reg('ptab', function (p) {
    var n = +p.n, hi = +p.hi;
    if (!whole(n) || n < 0 || n > 999 || !whole(hi) || hi < 0) return null;
    var dg = digits(n), L = dg.length, S = new Scene(), k, kh = L - 1 - hi;
    if (hi >= L) return null;
    var colW = L === 3 ? 90 : L === 2 ? 104 : 116, TOP = 68, HH = 46, CH = 92, tb = ptable(L, colW, TOP, HH, CH), NY = 34, NP = 27;
    function nx(k) { return 160 + (k - (L - 1) / 2) * NP; }
    var tNum = S.t, tTab = tNum + 1.0, tGo = tTab + 0.9, tAsk = tGo + L * 0.75 + 0.2;
    for (k = 0; k < L; k++) S.raw(at(tGo + k * 0.75, 'dim', at(tNum, 'pop', txt(nx(k), NY, dg[k], 42, C.ink), 0.35), 0.4));
    S.mark(fmt(n), 'a');
    S.addAt(tTab, 'fade', tb.html, 0.5);
    for (k = 0; k < L; k++) {
      if (k === kh) S.raw(at(tAsk, 'out', at(tTab, 'fade', tb.icon(k, 30), 0.5), 0.1)).addAt(tAsk, 'pulse', tb.icon(k, 30), 0.35);
      else S.addAt(tTab, 'fade', tb.icon(k, 30), 0.5);
    }
    for (k = 0; k < L; k++) { S.raw(fromBy(tGo + k * 0.75, txt(tb.cx(k), tb.cellY, dg[k], 46, C.ink), 0.6, nx(k) - tb.cx(k), NY - tb.cellY)); S.ticks.push(n1(tGo + k * 0.75 + 0.55)); }
    S.t = n1(tAsk);
    S.add('draw', ring(tb.left + kh * colW + 4, TOP + 4, colW - 8, HH + CH - 8, C.g, 5, 9), 0.7);
    S.tick(0.3);
    return S.done(1.3);
  });

  // ---------- half: half of n ----------
  // Up to 20: the dots are dealt one here, one there, onto two trays. More: a bar is cut in the middle into two equal bars.
  T.reg('half', function (p) {
    var n = +p.n;
    if (!whole(n) || n < 2 || n % 2 || n > 999999) return null;
    var S = new Scene(), h = n / 2, i;
    if (n <= 20) {
      var per = n <= 10 ? n : h, p0 = Math.min(24, 280 / per), r0 = Math.min(8.5, p0 * 0.39), rows0 = n <= 10 ? 1 : 2, gper = h <= 5 ? h : Math.ceil(h / 2), grows = h <= 5 ? 1 : 2;
      var dt = Math.min(0.24, 3.4 / n), tDots = S.t + 0.5, tTray = tDots + 1.2, tDeal = tTray + 0.9, tEnd = tDeal + n * dt + 0.7;
      S.add('pop', K.tag(160, 20, fmt(n), SKY, 15), 0.3).mark(fmt(n), 'a');
      S.addAt(tTray, 'fade', mat(18, 108, 128, 62) + mat(174, 108, 128, 62) + line(160, 104, 160, 174, C.dim, 3, ' stroke-dasharray="1 7"'), 0.5);
      for (i = 0; i < n; i++) {
        var x0 = 160 + ((i % per) - (per - 1) / 2) * p0, y0 = rows0 === 1 ? 62 : 52 + Math.floor(i / per) * 22, side = i % 2, slot = Math.floor(i / 2);
        var x1 = (side ? 238 : 82) + ((slot % gper) - (gper - 1) / 2) * 22, y1 = grows === 1 ? 139 : 128 + Math.floor(slot / gper) * 22;
        S.raw(goBy(tDeal + i * dt, at(tDots + i * Math.min(0.05, 0.5 / n), 'pop', circle(x0, y0, n1(r0), C.a, C.ink, 1.4), 0.25), Math.min(0.5, dt * 2.4), x1 - x0, y1 - y0));
        if (n <= 10 || side) S.ticks.push(n1(tDeal + i * dt + 0.3));
      }
      S.t = n1(tEnd - 0.3); // the whole and its two parts
      S.add('draw', path('M150,33 L92,102', C.dim, 3) + path('M170,33 L228,102', C.dim, 3), 0.5);
      S.t = n1(tEnd + 0.3);
      S.add('pulse', K.ask(82, 198, 14), 0.35).addAt(S.t + 0.2, 'fade', txt(160, 198, '=', 20, MUTE), 0.4);
      return S.done(1.0);
    }
    var BY = 40, BH = 36, DY = 84;
    S.add('pop', rect(40, BY, 240, BH, C.a, 8, C.ink, 1.8) + K.tag(160, BY - 22, fmt(n), SKY, 15), 0.4).mark(fmt(n), 'a').wait(1.2);
    S.add('fade', line(160, BY - 8, 160, BY + BH + 8, C.ink, 3, ' stroke-dasharray="1 7"'), 0.4).tick().wait(0.9);
    S.raw(fromBy(S.t, rect(26, BY + DY, 120, BH, C.a, 8, C.ink, 1.8), 0.9, 14, -DY));
    S.raw(fromBy(S.t, rect(174, BY + DY, 120, BH, C.a, 8, C.ink, 1.8), 0.9, -14, -DY));
    S.tick(0.8).wait(1.4);
    S.add('fade', txt(160, BY + DY + BH / 2, '=', 20, MUTE), 0.4).wait(0.6);
    S.add('pulse', K.ask(86, BY + DY + BH / 2, 14), 0.35);
    return S.done(1.0);
  });

  // ---------- twice: twice n ----------
  T.reg('twice', function (p) {
    var n = +p.n;
    if (!whole(n) || n < 1 || n > 999999) return null;
    var S = new Scene(), few = n <= 10, pitch = few ? Math.min(24, 190 / n) : 0, W = few ? n * pitch : 170, left = (320 - (W + (few ? 100 : 60))) / 2, X = left + (few ? 40 : 0);
    var Y = 70, DY = 70, bx = X + W + 12, mid = Y + DY / 2;
    function one(y) {
      var o = '', j;
      if (!few) return rect(X, y - 18, W, 36, C.a, 8, C.ink, 1.8) + K.tag(X + W / 2, y, fmt(n), C.white, 15);
      for (j = 0; j < n; j++) o += circle(X + (j + 0.5) * pitch, y, n1(pitch * 0.39), C.a, C.ink, 1.4);
      return o + K.tag(left + 15, y, fmt(n), SKY, 15);
    }
    S.add('pop', one(Y), 0.4).mark(fmt(n), 'a').tick(0.2).wait(1.3);
    S.raw(fromBy(S.t, one(Y + DY), 0.8, 0, -DY)); S.tick(0.7).wait(1.2);
    S.add('pop', txt(few ? left + 15 : X + W / 2, mid, '+', 20, C.ink), 0.3).wait(0.8);
    S.add('draw', path('M' + n1(bx) + ',' + (Y - 20) + ' h8 V' + (Y + DY + 20) + ' h-8', C.g, 3.5), 0.6);
    S.addAt(S.t + 0.4, 'pulse', K.ask(bx + 31, mid, 15), 0.35);
    return S.done(1.1);
  });

  // ---------- use: leaning on a solved exercise ----------
  // Two written lines, the solved one above the new one. The first numbers light up with the step between them (+1),
  // then the same step is drawn from the known result to the "?".
  T.reg('use', function (p) {
    var a0 = +p.a0, b = +p.b, r0 = +p.r0, a = +p.a, op = p.op, d = a - a0, i, v = [a0, b, r0, a];
    for (i = 0; i < 4; i++) if (!whole(v[i]) || v[i] < 0 || v[i] > 9999) return null;
    if (!d || (op !== '+' && op !== '−')) return null;
    var S = new Scene(), wide = Math.max(a0, b, r0, a) > 999, fs = wide ? 20 : Math.max(a0, b, r0, a) > 99 ? 23 : 27;
    var XA = 62, XO = 109, XB = 152, XE = 196, XR = 242, Y1 = 46, Y2 = 172, step = (d > 0 ? '+' : '−') + fmt(Math.abs(d)), pw = wide ? 60 : 54;
    var tL1 = S.t, tL2 = tL1 + 1.3, tLit = tL2 + 1.0, tA1 = tLit + 0.8, tA2 = tA1 + 1.3, tAsk = tA2 + 1.0;
    function plate(x, y, col) { return rect(x - pw / 2, y - 19, pw, 38, col, 11, 'none', 0); }
    S.addAt(tLit, 'fade', plate(XA, Y1, SKY) + plate(XA, Y2, SKY), 0.4);
    S.addAt(tA2, 'fade', plate(XR, Y1, LIGHT), 0.4);
    S.addAt(tL1, 'fade', txt(XA, Y1, fmt(a0), fs) + txt(XO, Y1, op, fs) + txt(XB, Y1, fmt(b), fs, C.b) + txt(XE, Y1, '=', fs) + txt(XR, Y1, fmt(r0), fs), 0.5);
    S.addAt(tL1 + 0.5, 'draw', path('M' + (XR + 39) + ',' + (Y1 + 1) + ' l7,8 l13,-17', C.ok, 4.5), 0.4);
    S.addAt(tL2, 'fade', txt(XA, Y2, fmt(a), fs) + txt(XO, Y2, op, fs) + txt(XB, Y2, fmt(b), fs, C.b) + txt(XE, Y2, '=', fs), 0.5);
    S.t = n1(tLit); S.mark(fmt(a), 'a').mark(fmt(b), 'b');
    function leap(x, t) {
      S.addAt(t, 'draw', arrow(x, Y1 + 24, x, Y2 - 26, -12, C.b, 3.2), 0.6);
      S.addAt(t + 0.4, 'pop', K.tag(x - 5, (Y1 + Y2) / 2 - 1, step, ROSE, 15), 0.3);
      S.ticks.push(n1(t + 0.4));
    }
    leap(XA, tA1); leap(XR, tA2);
    S.t = n1(tAsk);
    S.add('pulse', K.ask(XR, Y2, 16), 0.35);
    return S.done(1.1);
  });
})(typeof window !== 'undefined' ? window : this);
