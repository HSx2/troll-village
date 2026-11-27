// "Show me" (see core.js): the scenes of sharing with a remainder, division in chunks, fractions, the order of operations, primes and factors.
//
// Every scene is a pure function fn(p, K) -> S.done(). No words: numbers, signs and shapes only. No scene writes the answer of the
// exercise: it ends on the golden "?" (or, where the answer is one of several things in the picture, it marks none of them).
// A scene returns null when its picture would not read well; the game then opens the written explanation.
//
//   rem      34 : 4 with a remainder: rows of 4 are ringed one by one, the leftovers stay outside
//   remten   66 : 5: ten groups are taken at once (10 × 5), the rest is shared in groups
//   chunks   575 : 5: the bar is cut into easy pieces (500, 50, 25), each piece is divided, the parts are collected
//   fracof   a quarter of 24, three quarters of 12: the bar of the number cut into equal parts
//   fwholes  how many sixths are in 3 wholes         fmixed  7/4 is one whole and how many quarters
//   frows    several fractions as bars one under the other (which equals 1, which is the biggest)
//   fadd     3/6 + 1/6, 5/6 − 2/6, 1 − 1/3, 2/3 + □ = 1 on one bar
//   fsame    1/3 = □/9: the same bar cut into smaller parts
//   order    the order of operations: the part that goes first lights up and its value drops to the next line
//   undo     3 × □ − 4 = 23: back from the result, then hops of 3
//   dsum     the sum of the digits of each number          primes  each number is tried by 2, 3, 5 and 7
//   ftree    12 = 2 × 2 × □ as a factor tree
(function (root) {
  'use strict';
  var T = root.TrollShow; if (!T) return;
  var K = T.K, C = K.C, n1 = K.n1, fmt = K.fmt, Scene = K.Scene, at = K.at, txt = K.txt, line = K.line, circle = K.circle, rect = K.rect;
  var MUTE = '#8a7fa3', LIGHT = '#ffe08a', SKY = '#d6ebff', ROSE = '#ffd9e8';

  // ---------- small shapes ----------
  function whole(n) { return typeof n === 'number' && isFinite(n) && Math.floor(n) === n; }
  function path(d, col, sw) { return '<path pathLength="1" d="' + d + '" fill="none" stroke="' + (col || C.ink) + '" stroke-width="' + (sw || 3) + '" stroke-linecap="round" stroke-linejoin="round"/>'; }
  function ring(x, y, w, h, col, sw, rx) { return rect(x, y, w, h, 'none', rx == null ? 8 : rx, col || C.g, sw || 3, ' pathLength="1"'); }
  function cross(cx, cy, r, sw) { return line(cx - r, cy - r, cx + r, cy + r, C.b, sw || 3) + line(cx - r, cy + r, cx + r, cy - r, C.b, sw || 3); }
  // an arrow from (x1, y1) to (x2, y2) that bends `bend` to the left of its way
  function arrow(x1, y1, x2, y2, bend, col, sw) {
    var dx = x2 - x1, dy = y2 - y1, len = Math.sqrt(dx * dx + dy * dy) || 1, cx = (x1 + x2) / 2 + dy / len * bend, cy = (y1 + y2) / 2 - dx / len * bend;
    var tx = x2 - cx, ty = y2 - cy, tl = Math.sqrt(tx * tx + ty * ty) || 1, ux = tx / tl, uy = ty / tl, cs = Math.cos(0.5), sn = Math.sin(0.5), L = 8;
    var ax = x2 - L * (ux * cs - uy * sn), ay = y2 - L * (uy * cs + ux * sn), bx = x2 - L * (ux * cs + uy * sn), by = y2 - L * (uy * cs - ux * sn);
    return path('M' + n1(x1) + ',' + n1(y1) + ' Q' + n1(cx) + ',' + n1(cy) + ' ' + n1(x2) + ',' + n1(y2), col, sw) + path('M' + n1(ax) + ',' + n1(ay) + ' L' + n1(x2) + ',' + n1(y2) + ' L' + n1(bx) + ',' + n1(by), col, sw);
  }
  function fromBy(t, inner, d, dx, dy) { return at(t, 'from', inner, d, '--fx:' + n1(dx) + 'px;--fy:' + n1(dy) + 'px;'); }
  // a golden bracket under the picture with the "?" on it
  function under(S, x1, x2, y, r) {
    S.add('draw', path('M' + n1(x1) + ',' + n1(y) + ' v7 H' + n1(x2) + ' v-7', C.g, 3.5), 0.6);
    S.addAt(S.t + 0.4, 'pulse', K.ask((x1 + x2) / 2, y + 26, r || 15), 0.35);
  }
  // a number that changes: list of [moment, value or null (nothing), x, y]. The value `secret` (the answer) is never written.
  function live(S, list, secret, size, fill) {
    var k, e;
    for (k = 0; k < list.length; k++) {
      if (list[k][1] == null || String(list[k][1]) === String(secret)) continue;
      e = at(list[k][0], 'pop', K.tag(list[k][2], list[k][3], fmt(list[k][1]), fill || C.white, size || 16), 0.35);
      if (k + 1 < list.length) e = at(list[k + 1][0], 'out', e, 0.2);
      S.raw(e);
    }
  }
  // a fraction written one number above the other
  function fracTxt(x, y, n, d, fs, col) {
    var w = Math.max(String(n).length, String(d).length) * fs * 0.6 + 8;
    return txt(x, y - fs * 0.64, n, fs, col) + line(x - w / 2, y, x + w / 2, y, col || C.ink, 2.2) + txt(x, y + fs * 0.7, d, fs, col);
  }
  // a fraction bar: a white strip cut into d equal cells; cell(i) is the colour of one cell
  function strip(x, y, w, h, d) { var o = rect(x, y, w, h, C.white, 6, C.ink, 1.8), i; for (i = 1; i < d; i++) o += line(x + i * w / d, y, x + i * w / d, y + h, C.ink, 1.4); return o; }
  function cell(x, y, w, h, d, i, fill, more) { var cw = w / d; return rect(x + i * cw + 1.7, y + 1.7, cw - 3.4, h - 3.4, fill, 4, 'none', 0, more); }
  // the end of the fraction scenes: a bracket under some cells, and under it the fraction "? / d"
  function askOver(S, x1, x2, y, d) {
    var cx = Math.max(24, Math.min(296, (x1 + x2) / 2));
    S.add('draw', path('M' + n1(x1) + ',' + n1(y) + ' v7 H' + n1(x2) + ' v-7', C.g, 3.5), 0.6).wait(0.5);
    S.add('pulse', K.ask(cx, y + 28, 13), 0.35);
    S.addAt(S.t + 0.3, 'fade', line(cx - 15, y + 47, cx + 15, y + 47, C.ink, 2.4) + txt(cx, y + 63, d, 19, C.ink), 0.4);
  }

  // ---------- rem: sharing with a remainder (up to ten groups) ----------
  // The dots stand in rows of `size`, so every full row is one group. The rows are ringed one after the other.
  // want 'n' (how many whole times): the rows are counted 1, 2, 3 ... and the last one gets the "?"; the leftovers go pale.
  // want 'r' (the remainder): a number says how many dots are still outside (34, 30, 26 ...); the leftovers turn gold and get the "?".
  T.reg('rem', function (p) {
    var total = +p.total, size = +p.size, wantR = p.want === 'r';
    if (!whole(total) || !whole(size) || size < 2 || size > 10 || total < size) return null;
    var q = Math.floor(total / size), r = total % size, rows = q + (r ? 1 : 0);
    if (q > 10 || (wantR && !r)) return null;
    var pitch = Math.min(25, 200 / rows, 170 / size), W = size * pitch, x0 = 146 - W / 2, y0 = 115 - rows * pitch / 2, xN = x0 + W + 24, S = new Scene(), i, j, el, rad = n1(pitch * 0.36);
    var dt = Math.min(0.05, 0.9 / total), beat = Math.min(0.85, 5.6 / q), tRing = n1(S.t + total * dt + 1.1), tEnd = n1(tRing + q * beat + 0.3), lv = [], fs = Math.max(11, Math.min(16, Math.round(pitch * 0.8)));
    function cy(i) { return y0 + (i + 0.5) * pitch; }
    for (i = 0; i < rows; i++) for (j = 0; j < (i < q ? size : r); j++) {
      el = at(S.t + (i * size + j) * dt, 'pop', circle(x0 + (j + 0.5) * pitch, cy(i), rad, C.a, C.ink, 1.2), 0.25);
      if (i < q && wantR) el = at(tRing + i * beat + 0.35, 'dim', el, 0.4);
      if (i >= q && !wantR) el = at(tEnd, 'dim', el, 0.5);
      S.raw(el);
      if (i >= q && wantR) S.addAt(tEnd, 'fade', circle(x0 + (j + 0.5) * pitch, cy(i), rad, C.g, C.ink, 1.4), 0.5);
    }
    S.mark(fmt(total), 'a').tick(0.2);
    if (wantR) lv.push([S.t + total * dt + 0.3, total, xN + 14, cy(0) + 4]);
    S.t = tRing;
    for (i = 0; i < q; i++) {
      S.add('draw', ring(x0 - 2, y0 + i * pitch + 1, W + 4, pitch - 2, C.b, 2.6, Math.min(pitch / 2 - 1, 9)), Math.min(0.5, beat * 0.7));
      if (!i) S.mark(size, 'b');
      S.tick(Math.min(0.4, beat * 0.6));
      if (wantR) lv.push([S.t + beat * 0.6, total - (i + 1) * size, xN + 14, cy(0) + 4]);
      else if (i < q - 1) S.addAt(S.t + Math.min(0.35, beat * 0.5), 'pop', txt(xN, cy(i), i + 1, fs, C.ink), 0.25);
      S.wait(beat);
    }
    S.t = tEnd;
    if (wantR) {
      lv.push([tEnd, null]); live(S, lv, r, 17);
      S.add('draw', ring(x0 - 3, y0 + q * pitch, r * pitch + 6, pitch, C.g, 3.2, Math.min(pitch / 2, 10)), 0.5);
      S.addAt(S.t + 0.4, 'pulse', K.ask(x0 + r * pitch + 22, cy(q), Math.max(9, Math.min(13, n1(pitch / 2 + 2)))), 0.35);
    } else S.add('pulse', K.ask(xN, cy(q - 1), Math.max(8.5, Math.min(12, n1(pitch / 2 - 0.5)))), 0.35);
    return S.done(1.1);
  });

  // ---------- remten: a bigger number shared with a remainder: ten groups at once, then the rest ----------
  // The bar of the whole number loses the piece "10 × size"; the number above the rest says what is left. The rest is then
  // shown as dots, in columns of `size`, and shared as in "rem". At the end: 10 + "?" (the count), or the golden leftovers with the "?".
  T.reg('remten', function (p) {
    var c = +p.total, b = +p.size, wantR = p.want === 'r';
    if (!whole(c) || !whole(b) || b < 2 || b > 9 || c <= 10 * b || c > 999) return null;
    var rest = c - 10 * b, q2 = Math.floor(rest / b), r = rest % b, cols = q2 + (r ? 1 : 0);
    if (cols > 26 || (wantR && !r) || (!wantR && !q2)) return null;
    var S = new Scene(), BX = 20, BW = 280, BY = 30, BH = 28, wc = Math.max(130, Math.min(215, BW * 10 * b / c)), xc = BX + wc, TY = 13, i, j, el;
    var pt = Math.min(17, 100 / b, 296 / cols - 3), step = pt + 3, DW = cols * step - 3, dx0 = 160 - DW / 2, dy0 = 80, bot = dy0 + b * pt, rad = n1(pt * 0.38), lv = [];
    function colx(i) { return dx0 + i * step; }
    S.add('pop', rect(BX, BY, BW, BH, C.a, 8, C.ink, 1.8), 0.4).mark(fmt(c), 'a');
    lv.push([S.t + 0.2, c, 160, TY]);
    S.wait(1.4);
    S.add('fade', rect(BX, BY, wc, BH, SKY, 8, C.ink, 1.8) + rect(xc - 12, BY + 0.9, 12, BH - 1.8, SKY, 0, 'none', 0) + line(xc, BY, xc, BY + BH, C.ink, 1.8) + txt(BX + wc / 2, BY + BH / 2 + 0.5, '10 × ' + b, 16, C.ink), 0.5);
    S.mark(b, 'b').tick(0.2);
    lv.push([S.t + 0.4, rest, (xc + BX + BW) / 2, TY]);
    S.wait(1.7);
    // the rest, as dots
    S.add('draw', path('M' + n1(xc + 2) + ',' + (BY + BH + 3) + ' L' + n1(dx0 - 3) + ',' + (dy0 - 6), C.dim, 2.5) + path('M' + (BX + BW - 2) + ',' + (BY + BH + 3) + ' L' + n1(dx0 + DW + 3) + ',' + (dy0 - 6), C.dim, 2.5), 0.4);
    var dt = Math.min(0.05, 0.9 / rest), beat = Math.min(0.7, 5 / Math.max(q2, 1)), tDots = n1(S.t + 0.3), tRing = n1(tDots + rest * dt + 1.0), tEnd = n1(tRing + q2 * beat + 0.3);
    for (i = 0; i < cols; i++) for (j = 0; j < (i < q2 ? b : r); j++) {
      el = at(tDots + (i * b + j) * dt, 'pop', circle(colx(i) + pt / 2, dy0 + (j + 0.5) * pt, rad, C.a, C.ink, 1.1), 0.25);
      if (i < q2 && wantR) el = at(tRing + i * beat + 0.3, 'dim', el, 0.4);
      if (i >= q2 && !wantR) el = at(tEnd, 'dim', el, 0.5);
      S.raw(el);
      if (i >= q2 && wantR) S.addAt(tEnd, 'fade', circle(colx(i) + pt / 2, dy0 + (j + 0.5) * pt, rad, C.g, C.ink, 1.3), 0.5);
    }
    S.t = tRing;
    for (i = 0; i < q2; i++) {
      S.add('draw', ring(colx(i) - 1.5, dy0 - 1.5, pt + 3, b * pt + 3, C.b, 2.3, Math.min(pt / 2 + 1.5, 8)), Math.min(0.45, beat * 0.7));
      S.tick(Math.min(0.35, beat * 0.6));
      if (wantR) lv.push([S.t + beat * 0.6, rest - (i + 1) * b, (xc + BX + BW) / 2, TY]);
      else S.addAt(S.t + Math.min(0.3, beat * 0.5), 'pop', circle(colx(i) + pt / 2, bot + 9, Math.min(4.6, n1(pt / 2 - 0.4)), C.g, C.ink, 1.2), 0.25);
      S.wait(beat);
    }
    S.t = tEnd;
    lv.push([tEnd, wantR ? null : rest, (xc + BX + BW) / 2, TY]);
    live(S, lv, wantR ? r : 10 + q2, 16);
    if (wantR) {
      S.add('draw', ring(colx(q2) - 3, dy0 - 3, pt + 6, r * pt + 6, C.g, 3, Math.min(pt / 2 + 3, 9)), 0.5);
      S.addAt(S.t + 0.4, 'pulse', K.ask(colx(q2) + pt / 2, dy0 + r * pt + 20, 12), 0.35);
    } else {
      S.add('pop', K.tag(128, 212, 10, SKY, 16), 0.3).wait(0.6);
      S.add('pop', txt(160, 212, '+', 20, C.ink), 0.3).wait(0.5);
      S.add('pulse', K.ask(191, 212, 13), 0.35);
    }
    return S.done(1.1);
  });

  // ---------- chunks: 575 : 5 in easy pieces ----------
  // The bar of the number is cut, from the left, into the pieces that are easy to divide (500, 50, 25). The number above the
  // part that is still whole says what is left (575, 75, 25). Every piece is divided (an arrow ": 5") and its part is collected
  // below (100, 10, 5); the scene ends on the parts with "+" between them and the "?" for their sum.
  // A number that happens to be the answer itself is never written (what is left of 625 : 5 after 500 is 125).
  T.reg('chunks', function (p) {
    var c = +p.c, b = +p.b;
    if (!whole(c) || !whole(b) || b < 2 || b > 99 || c % b || c > 99999) return null;
    var q = c / b, s = String(q), parts = [], i;
    for (i = 0; i < s.length; i++) if (s.charAt(i) !== '0') parts.push(+s.charAt(i) * Math.pow(10, s.length - 1 - i));
    var n = parts.length; if (n < 2 || n > 3) return null;
    for (i = 0; i < n; i++) if (parts[i] * b === q) return null; // a piece that is as big as the answer (720 : 6 = 600 + 120): it cannot be written
    var S = new Scene(), BX = 16, BW = 288, BY = 46, BH = 32, MIN = n === 3 ? 66 : 84, sum = 0, xs = [BX], vals = parts.map(function (v) { return v * b; }), left = c, lv = [], TY = 21, QY = 148;
    vals.forEach(function (v) { sum += Math.sqrt(v); });
    vals.forEach(function (v, i) { xs.push(xs[i] + MIN + (BW - MIN * n) * Math.sqrt(v) / sum); });
    function mid(i) { return (xs[i] + xs[i + 1]) / 2; }
    S.add('pop', rect(BX, BY, BW, BH, C.a, 8, C.ink, 1.8), 0.4).mark(fmt(c), 'a');
    lv.push([S.t + 0.2, c, 160, TY]);
    S.wait(1.4);
    for (i = 0; i < n; i++) {
      left -= vals[i];
      S.add('fade', rect(xs[i], BY, xs[i + 1] - xs[i], BH, SKY, i === 0 || i === n - 1 ? 8 : 0, C.ink, 1.8) +
        (i === 0 ? rect(xs[1] - 10, BY + 0.9, 10, BH - 1.8, SKY, 0, 'none', 0) : rect(xs[i], BY + 0.9, 10, BH - 1.8, SKY, 0, 'none', 0)) +
        (i < n - 1 ? line(xs[i + 1], BY, xs[i + 1], BY + BH, C.ink, 1.8) : '') + (i ? line(xs[i], BY, xs[i], BY + BH, C.ink, 1.8) : '') +
        txt(mid(i), BY + BH / 2 + 0.5, fmt(vals[i]), 15, C.ink), 0.5);
      S.tick(0.2);
      lv.push([S.t + 0.4, left > 0 ? left : null, (xs[i + 1] + BX + BW) / 2, TY]);
      S.wait(1.3);
      S.add('draw', arrow(mid(i), BY + BH + 5, mid(i), QY - 17, 0, C.b, 2.6), 0.45);
      S.addAt(S.t + 0.2, 'pop', txt(mid(i) + 7, (BY + BH + QY - 12) / 2, ': ' + b, 14, C.b, { anchor: 'start' }), 0.3);
      if (!i) S.mark(b, 'b');
      S.wait(0.9);
      S.add('pop', K.tag(mid(i), QY, fmt(parts[i]), C.white, 16), 0.3).tick(0.1).wait(1.2);
    }
    live(S, lv, q, 16);
    for (i = 1; i < n; i++) S.add('pop', txt((mid(i - 1) + mid(i)) / 2, QY, '+', 18, C.ink), 0.3);
    S.wait(0.8);
    under(S, mid(0) - 24, mid(n - 1) + 24, QY + 18);
    return S.done(1.2);
  });

  // ---------- fracof: a part of a number ----------
  // The bar of the number is cut into `den` equal parts and the number above it becomes "24 : 4".
  // One part: it turns gold and gets the "?". Several parts: every part shows how much is in it, the parts that are taken turn
  // pink one by one with their running sum, and the "?" stands under all of them.
  T.reg('fracof', function (p) {
    var total = +p.total, den = +p.den, num = +p.num;
    if (!whole(total) || !whole(den) || !whole(num) || den < 2 || den > 12 || num < 1 || num > den || total < den || total % den || total > 99999) return null;
    var each = total / den, BX = 28, BW = 264, BY = 92, BH = 48, cw = BW / den, S = new Scene(), i, HY = 52, tw = String(fmt(total)).length * 18 * 0.62 + 12, hx = 142;
    var fs = cw >= 30 ? 17 : 14;
    if (num > 1 && String(each).length * fs * 0.62 > cw - 5) return null;
    S.add('pop', rect(BX, BY, BW, BH, C.a, 8, C.ink, 1.8) + K.tag(hx, HY, fmt(total), SKY, 18), 0.4).mark(fmt(total), 'a').wait(1.3);
    for (i = 1; i < den; i++) { S.add('fade', line(BX + i * cw, BY, BX + i * cw, BY + BH, C.ink, 2), 0.25).tick().wait(Math.min(0.32, 2 / den)); }
    S.wait(0.4).add('pop', txt(hx + tw / 2 + 8, HY + 0.5, ': ' + den, 20, C.ink, { anchor: 'start' }), 0.3).wait(1.2);
    if (num === 1) {
      S.add('fade', rect(BX + 1.6, BY + 1.6, cw - 3.2, BH - 3.2, C.g, 6, 'none', 0), 0.5).tick(0.2).wait(0.8);
      under(S, BX + 2, BX + cw - 2, BY + BH + 7);
      return S.done(1.2);
    }
    var tVals = S.t, tTake = n1(tVals + den * 0.1 + 1.3), beat = Math.min(0.9, 3.6 / num), tEnd = n1(tTake + num * beat + 0.4), lv = [];
    for (i = 0; i < num; i++) { S.addAt(tTake + i * beat, 'fade', rect(BX + i * cw + 1.6, BY + 1.6, cw - 3.2, BH - 3.2, C.b, 6, 'none', 0), 0.4); S.ticks.push(n1(tTake + i * beat + 0.2)); lv.push([tTake + i * beat + 0.3, each * (i + 1), BX + (i + 1) * cw / 2, BY + BH + 20]); }
    lv.push([tEnd - 0.1, null]);
    for (i = 0; i < den; i++) S.addAt(tVals + i * 0.1, 'pop', txt(BX + (i + 0.5) * cw, BY + BH / 2 + 0.5, each, fs, C.ink), 0.25);
    live(S, lv, each * num, 15);
    S.t = tEnd;
    under(S, BX + 2, BX + num * cw - 2, BY + BH + 7);
    return S.done(1.2);
  });

  // ---------- fwholes: how many sixths are in 3 wholes ----------
  // Every whole is one bar cut into `den` parts. The parts of the first bar are counted; the count goes on at the end of
  // every bar (6, 12 ...) and the last bar gets the "?".
  T.reg('fwholes', function (p) {
    var d = +p.den, w = +p.w;
    if (!whole(d) || !whole(w) || d < 2 || d > 10 || w < 2 || w > 4) return null;
    var S = new Scene(), BX = 46, BW = 196, BH = 32, sp = Math.min(54, 196 / w), cw = BW / d, i, j, dt;
    function y(i) { return 115 + (i - (w - 1) / 2) * sp - BH / 2; }
    for (i = 0; i < w; i++) S.addAt(S.t + i * 0.15, 'pop', strip(BX, y(i), BW, BH, d) + txt(22, y(i) + BH / 2, 1, 18, MUTE), 0.35);
    S.mark(w, 'a').wait(1.0 + w * 0.15);
    for (i = 0; i < w; i++) {
      dt = i ? Math.min(0.12, 0.7 / d) : Math.min(0.34, 2.2 / d);
      for (j = 0; j < d; j++) {
        S.addAt(S.t + j * dt, 'fade', cell(BX, y(i), BW, BH, d, j, C.a) + (i ? '' : txt(BX + (j + 0.5) * cw, y(i) + BH / 2 + 0.5, j + 1, cw >= 24 ? 15 : 12, C.ink)), 0.25);
        if (!i) S.ticks.push(n1(S.t + j * dt));
      }
      if (i) S.tick(0.2);
      S.wait(d * dt + 0.3);
      if (i < w - 1) S.add('pop', K.tag(BX + BW + 34, y(i) + BH / 2, (i + 1) * d, C.white, 16), 0.3);
      else S.add('pulse', K.ask(BX + BW + 34, y(i) + BH / 2, 13), 0.35);
      S.wait(1.0);
    }
    return S.done(0.9);
  });

  // ---------- fmixed: 7/4 is one whole and how many quarters more ----------
  // The parts are coloured one after the other. When the first bar is full it is a whole (a frame, and "1" under it);
  // the parts that went into the second bar get the "?".
  T.reg('fmixed', function (p) {
    var d = +p.d, k = +p.k;
    if (!whole(d) || !whole(k) || d < 2 || d > 10 || k < 1 || k >= d) return null;
    var S = new Scene(), X1 = 20, X2 = 172, BW = 128, BY = 84, BH = 44, cw = BW / d, j, dt = Math.min(0.36, 3.6 / (d + k));
    S.add('pop', fracTxt(160, 36, d + k, d, 19), 0.35).mark(d + k, 'a').wait(1.0);
    S.add('fade', strip(X1, BY, BW, BH, d) + strip(X2, BY, BW, BH, d), 0.4).wait(0.9);
    for (j = 0; j < d; j++) { S.add('fade', cell(X1, BY, BW, BH, d, j, C.a), 0.25).tick().wait(dt); }
    S.wait(0.3).add('draw', ring(X1 - 4, BY - 4, BW + 8, BH + 8, C.ok, 3.4, 9), 0.6);
    if (k !== 1) S.addAt(S.t + 0.4, 'pop', txt(X1 + BW / 2, BY + BH + 26, 1, 22, C.ok), 0.3);
    S.tick(0.4).wait(1.3);
    for (j = 0; j < k; j++) { S.add('fade', cell(X2, BY, BW, BH, d, j, C.b), 0.25).tick().wait(dt); }
    S.wait(0.6);
    under(S, X2 + 2, X2 + k * cw - 2, BY + BH + 7, 14);
    return S.done(1.1);
  });

  // ---------- frows: several fractions, one bar under the other ----------
  // p.rows: [[numerator, denominator], ...]. Every bar is the same whole; the coloured parts are what the fraction says.
  // p.one: the fractions may be bigger than 1 (a second bar holds what does not fit) and a dotted line shows where one whole ends.
  // No fraction is marked: the child compares the bars.
  T.reg('frows', function (p) {
    var rows = p.rows, one = !!p.one, R = rows && rows.length, i, j;
    if (!R || R < 2 || R > 4) return null;
    for (i = 0; i < R; i++) if (!whole(rows[i][0]) || !whole(rows[i][1]) || rows[i][1] < 2 || rows[i][1] > 12 || rows[i][0] < 0 || rows[i][0] > (one ? 2 : 1) * rows[i][1]) return null;
    var S = new Scene(), LX = 26, BX = 56, BW = one ? 118 : 246, GAP = 12, BH = 26, top = one ? 36 : 10, sp = Math.min(54, (220 - top) / R), base = top + ((220 - top) - R * sp) / 2;
    function y(i) { return base + (i + 0.5) * sp - BH / 2; }
    if (one) S.add('fade', path('M' + BX + ',28 v-7 H' + (BX + BW) + ' v7', C.ink, 2.4) + txt(BX + BW / 2, 10, 1, 16, C.ink), 0.4);
    for (i = 0; i < R; i++) {
      S.addAt(S.t + i * 0.15, 'pop', fracTxt(LX, y(i) + BH / 2, rows[i][0], rows[i][1], 15) + strip(BX, y(i), BW, BH, rows[i][1]) +
        (one && rows[i][0] > rows[i][1] ? strip(BX + BW + GAP, y(i), BW, BH, rows[i][1]) : ''), 0.35);
    }
    S.wait(1.1 + R * 0.15);
    for (i = 0; i < R; i++) {
      var n = rows[i][0], d = rows[i][1], dt = n ? Math.min(0.16, 1.0 / n) : 0;
      for (j = 0; j < n; j++) S.addAt(S.t + j * dt, 'fade', cell(BX + (j >= d ? BW + GAP : 0), y(i), BW, BH, d, j % d, C.a), 0.25);
      S.tick(0.1).wait(n * dt + 0.7);
    }
    if (one) S.add('fade', line(BX + BW + GAP / 2, y(0) - 5, BX + BW + GAP / 2, y(R - 1) + BH + 5, C.g, 3.5, ' stroke-dasharray="1 7"'), 0.8);
    return S.done(one ? 1.4 : 1.0);
  });

  // ---------- fadd: adding and taking away parts of the same whole ----------
  // op '+'   a/d + b/d: a parts are coloured blue, then b more in pink; the "?" counts all the coloured parts, out of d
  // op '−'   a/d − b/d: a parts are blue, b of them are crossed out; the "?" counts the blue parts that are left
  //          (p.whole: the exercise starts from 1: a full bar, which is then cut into d parts)
  // op 'miss' a/d + □ = 1: a parts are blue, the whole bar is 1; the empty parts get the "?"
  T.reg('fadd', function (p) {
    var d = +p.d, a = +p.a, b = +p.b, op = p.op, S = new Scene(), BX = 30, BW = 260, BY = 62, BH = 50, cw = BW / d, j, dt;
    if (!whole(d) || !whole(a) || d < 2 || d > 12 || a < 1 || a > d) return null;
    if (op === 'miss') { if (a >= d) return null; b = d - a; }
    else if (!whole(b) || b < 1 || (op === '+' ? a + b > d : op === '−' ? b >= a : true)) return null;
    function one() { S.add('draw', path('M' + BX + ',' + (BY - 8) + ' v-7 H' + (BX + BW) + ' v7', C.ink, 2.4), 0.5); S.addAt(S.t + 0.3, 'pop', txt(BX + BW / 2, BY - 30, 1, 20, C.ink), 0.3); }
    if (op === '−' && p.whole) {
      S.add('pop', rect(BX, BY, BW, BH, C.white, 6, C.ink, 1.8) + rect(BX + 1.7, BY + 1.7, BW - 3.4, BH - 3.4, C.a, 4, 'none', 0), 0.4).wait(0.5);
      one(); S.wait(1.3);
      S.add('fade', strip(BX, BY, BW, BH, d), 0.3);
      for (j = 0; j < d; j++) S.addAt(S.t + 0.1 + j * 0.12, 'pop', cell(BX, BY, BW, BH, d, j, C.a), 0.25);
      S.tick(0.2).wait(d * 0.12 + 1.1);
    } else {
      S.add('pop', strip(BX, BY, BW, BH, d), 0.4).wait(0.9);
      dt = Math.min(0.34, 1.8 / a);
      for (j = 0; j < a; j++) { S.add('fade', cell(BX, BY, BW, BH, d, j, C.a), 0.25).tick(); if (!j) S.mark(a, 'a'); S.wait(dt); }
      S.wait(0.9);
    }
    if (op === '+') {
      dt = Math.min(0.34, 1.8 / b);
      for (j = 0; j < b; j++) { S.add('fade', cell(BX, BY, BW, BH, d, a + j, C.b), 0.25).tick(); if (!j) S.mark(b, 'b'); S.wait(dt); }
      S.wait(0.9);
      askOver(S, BX + 2, BX + (a + b) * cw - 2, BY + BH + 7, d);
    } else if (op === '−') {
      dt = Math.min(0.5, 2.4 / b);
      for (j = 0; j < b; j++) {
        S.add('fade', cell(BX, BY, BW, BH, d, a - 1 - j, ROSE), 0.3).addAt(S.t + 0.1, 'pop', cross(BX + (a - 1 - j + 0.5) * cw, BY + BH / 2, Math.min(9, cw * 0.28), 3.2), 0.25).tick(0.1);
        if (!j && !p.whole) S.mark(b, 'b');
        S.wait(dt);
      }
      S.wait(0.9);
      askOver(S, BX + 2, BX + (a - b) * cw - 2, BY + BH + 7, d);
    } else {
      one(); S.wait(1.3);
      for (j = a; j < d; j++) S.addAt(S.t + (j - a) * 0.15, 'fade', cell(BX, BY, BW, BH, d, j, LIGHT), 0.4);
      S.tick(0.2).wait((d - a) * 0.15 + 0.8);
      askOver(S, BX + a * cw + 2, BX + BW - 2, BY + BH + 7, d);
    }
    return S.done(1.3);
  });

  // ---------- fsame: 1/3 = □/9, the same part of the same whole in smaller pieces ----------
  // The upper bar shows n/d. The lower bar is the same whole cut into D parts. Dotted lines drop from the coloured part,
  // and the small parts under it light up one after the other: their number is the "?".
  T.reg('fsame', function (p) {
    var n = +p.n, d = +p.d, D = +p.D;
    if (!whole(n) || !whole(d) || !whole(D) || d < 2 || n < 1 || n > d || D <= d || D % d || D > 20) return null;
    var S = new Scene(), BX = 72, BW = 228, Y1 = 30, Y2 = 140, BH = 40, k = D / d, cnt = n * k, j, dt = Math.min(0.34, 2.6 / cnt);
    S.add('pop', strip(BX, Y1, BW, BH, d) + fracTxt(36, Y1 + BH / 2, n, d, 18), 0.4).wait(0.8);
    for (j = 0; j < n; j++) { S.add('fade', cell(BX, Y1, BW, BH, d, j, C.a), 0.3).tick(); S.wait(0.35); }
    S.mark(n, 'a').wait(0.9);
    S.add('pop', strip(BX, Y2, BW, BH, D) + line(21, Y2 + BH / 2, 51, Y2 + BH / 2, C.ink, 2.2) + txt(36, Y2 + BH / 2 + 13, D, 18, C.ink), 0.4);
    S.addAt(S.t + 0.2, 'pulse', K.ask(36, Y2 + BH / 2 - 15, 11.5), 0.35).wait(1.2);
    for (j = 0; j <= n; j++) S.addAt(S.t + j * 0.18, 'fade', line(BX + j * BW / d, Y1 + BH + 5, BX + j * BW / d, Y2 - 5, C.a, 3, ' stroke-dasharray="1 7"'), 0.5);
    S.tick(0.3).wait(n * 0.18 + 1.1);
    for (j = 0; j < cnt; j++) { S.add('fade', cell(BX, Y2, BW, BH, D, j, C.g), 0.25).tick().wait(dt); }
    return S.done(1.3);
  });

  // ---------- order: the order of operations ----------
  // p.steps: the expression before every step, with [ ] around the part that is computed in that step, and at the end the last
  // operation that is left ("25 − 11"). The expression is written on the first line. The part that goes first lights up, an arrow
  // drops from it and its value is written under it; the rest of the line comes down as it is. The last line ends with "= ?".
  function toks(s) { return String(s).replace(/,/g, '').match(/\[|\]|\d+|[+−×:()]/g) || []; }
  function uw(t) { return /\d/.test(t) ? t.length * 0.6 : t === '(' || t === ')' ? 0.36 : 1.3; }
  T.reg('order', function (p) {
    var src = p.steps, n = src && src.length, L = [], i, j;
    if (!n || n < 2 || n > 4) return null;
    for (i = 0; i < n; i++) {
      if (/[^\d\s,+−×:()[\]]/.test(src[i])) return null;
      var raw = toks(src[i]), lo = raw.indexOf('['), hi = raw.indexOf(']');
      if (i < n - 1 ? (lo < 0 || hi !== lo + 4) : (lo >= 0 || hi >= 0)) return null;
      L.push({ t: raw.filter(function (x) { return x !== '[' && x !== ']'; }), lo: lo });
    }
    var U = 2.9, fs, x, t0 = L[0].t;
    for (j = 0; j < t0.length; j++) U += uw(t0[j]);
    fs = Math.min(27, 300 / U); if (fs < 13) return null;
    x = 160 - U * fs / 2; L[0].x = [];
    for (j = 0; j < t0.length; j++) { L[0].x.push(x + uw(t0[j]) * fs / 2); x += uw(t0[j]) * fs; }
    for (i = 0; i < n - 1; i++) { // the next line: the same places, the value under the middle of its part
      var t = L[i].t, xs = L[i].x, a = +t[L[i].lo], op = t[L[i].lo + 1], b = +t[L[i].lo + 2], v = op === '+' ? a + b : op === '−' ? a - b : op === '×' ? a * b : op === ':' ? a / b : NaN;
      if (!whole(v) || v < 0) return null;
      lo = L[i].lo; var par = t[lo - 1] === '(' && t[lo + 3] === ')', x1 = xs[lo] - uw(t[lo]) * fs / 2, x2 = xs[lo + 2] + uw(t[lo + 2]) * fs / 2, cut = par ? 1 : 0;
      L[i].x1 = x1; L[i].x2 = x2; L[i].v = v; L[i].vi = lo - cut; L[i].p1 = par ? xs[lo - 1] - 0.3 * fs : x1 - 4; L[i].p2 = par ? xs[lo + 3] + 0.3 * fs : x2 + 4;
      var nt = t.slice(0, lo - cut).concat([String(v)], t.slice(lo + 3 + cut)), nx = xs.slice(0, lo - cut).concat([(x1 + x2) / 2], xs.slice(lo + 3 + cut));
      if (nt.join(' ') !== L[i + 1].t.join(' ')) return null;
      L[i + 1].x = nx;
    }
    var S = new Scene(), sp = Math.min(66, 172 / (n - 1)), tt = S.t + 1.4, H = fs * 0.72;
    function y(i) { return 115 + (i - (n - 1) / 2) * sp; }
    for (i = 0; i < n - 1; i++) { L[i].tP = tt; L[i].tA = tt + 1.3; tt += 3.2; }
    for (i = 0; i < n - 1; i++) S.addAt(L[i].tP, 'fade', rect(L[i].p1, y(i) - H, L[i].p2 - L[i].p1, 2 * H, LIGHT, 8, 'none', 0), 0.5);
    for (j = 0; j < t0.length; j++) S.add('fade', txt(L[0].x[j], y(0), t0[j], n1(fs), C.ink), 0.5);
    for (i = 0; i < n - 1; i++) {
      var cx = (L[i].x1 + L[i].x2) / 2;
      S.ticks.push(n1(L[i].tP));
      S.addAt(L[i].tA, 'draw', arrow(cx, y(i) + H + 3, cx, y(i + 1) - H - 3, 0, MUTE, 2.6), 0.45);
      S.addAt(L[i].tA + 0.4, 'pop', txt(cx, y(i + 1), L[i].v, n1(fs), C.a), 0.35);
      S.ticks.push(n1(L[i].tA + 0.4));
      for (j = 0; j < L[i + 1].t.length; j++) if (j !== L[i].vi) S.addAt(L[i].tA + 1.0, 'fade', txt(L[i + 1].x[j], y(i + 1), L[i + 1].t[j], n1(fs), C.ink), 0.5);
    }
    // the numbers of the first step take colours on the card, when they are the first of their kind there
    var f = L[0], A = f.t[f.lo], B = f.t[f.lo + 2];
    if (A !== B && t0.indexOf(A) === f.lo && t0.indexOf(B) === f.lo + 2) S.marks.push({ s: fmt(+A), c: 'a', t: n1(f.tP) }, { s: fmt(+B), c: 'b', t: n1(f.tP) });
    S.t = n1(tt - 0.6);
    var last = L[n - 1], lx = last.x[last.x.length - 1] + uw(last.t[last.t.length - 1]) * fs / 2;
    S.add('fade', txt(lx + fs * 0.75, y(n - 1), '=', n1(fs), C.ink), 0.4);
    S.addAt(S.t + 0.4, 'pulse', K.ask(lx + fs * 2.05, y(n - 1), n1(Math.min(15, fs * 0.62))), 0.35);
    return S.done(1.5);
  });

  // ---------- undo: a × □ ± b = r, going back ----------
  // Above: the way of the exercise, □ → (× a) → an empty box → (± b) → r. A pink arrow goes back from r with the opposite
  // sign and the empty box fills; a second one goes back to □ with ": a". Below, the number line shows what ": a" means:
  // hops of a from 0 to the number in the box, a bead on every hop. The number of hops is the "?" in □.
  T.reg('undo', function (p) {
    var a = +p.a, b = +p.b, r = +p.r, plus = p.op === '+', inner = plus ? r - b : r + b, n = inner / a;
    if (!whole(a) || !whole(b) || !whole(r) || a < 2 || a > 99 || b < 1 || r < 0 || r > 999 || inner > 999 || !whole(n) || n < 1 || n > 12) return null;
    var S = new Scene(), CY = 40, X1 = 44, X2 = 160, X3 = 276, bw = 52, bh = 36, LY = CY + bh / 2 + 4, i;
    function box(x, col, sw) { return rect(x - bw / 2, CY - bh / 2, bw, bh, C.white, 10, col || C.ink, sw || 2); }
    S.add('fade', box(X1, C.g, 3) + box(X2) + box(X3) + txt(X3, CY + 0.5, fmt(r), 18, C.ink) +
      arrow(X1 + bw / 2 + 5, CY, X2 - bw / 2 - 6, CY, 0, C.ink, 2.4) + txt((X1 + X2) / 2, CY - 15, '× ' + a, 15, C.ink) +
      arrow(X2 + bw / 2 + 5, CY, X3 - bw / 2 - 6, CY, 0, C.ink, 2.4) + txt((X2 + X3) / 2, CY - 15, (plus ? '+ ' : '− ') + b, 15, C.ink), 0.5);
    S.wait(1.8);
    S.marks.push({ s: String(a), c: 'a', t: 0.5 }, { s: String(b), c: 'b', t: n1(S.t) });
    S.add('draw', arrow(X3 - 6, LY, X2 + 10, LY, 22, C.b, 3), 0.6);
    S.addAt(S.t + 0.35, 'pop', K.tag((X2 + X3) / 2, LY + 30, (plus ? '− ' : '+ ') + b, ROSE, 15), 0.3).tick(0.4).wait(1.3);
    S.add('pop', txt(X2, CY + 0.5, fmt(inner), 18, C.a), 0.35).tick(0.1).wait(1.5);
    S.add('draw', arrow(X2 - 10, LY, X1 + 6, LY, 22, C.b, 3), 0.6);
    S.addAt(S.t + 0.35, 'pop', K.tag((X1 + X2) / 2, LY + 30, ': ' + a, ROSE, 15), 0.3).tick(0.4).wait(1.5);
    // the number line
    var Y = 184, XL = 34, XR = 286, w = (XR - XL) / n, hh = Math.max(12, Math.min(26, w * 0.45)), beat = Math.min(0.55, 3.6 / n), legs = [], t0;
    function xs(i) { return XL + i * w; }
    S.add('fade', line(16, Y, 304, Y, C.ink, 3), 0.4).wait(0.3);
    for (i = 0; i <= n; i++) S.addAt(S.t + i * 0.05, 'pop', line(xs(i), Y - 5, xs(i), Y + 5, C.ink, 2.4), 0.25);
    S.add('pop', txt(xs(0), Y + 20, 0, 15, C.ink) + txt(xs(n), Y + 20, fmt(inner), 15, C.a), 0.3).wait(0.9);
    t0 = S.t + 0.3;
    for (i = 0; i < n; i++) legs.push({ t: t0 + i * beat, d: Math.min(0.55, beat * 0.9), dx: w, hop: hh + 4 });
    S.raw(at(S.t, 'pop', K.travel(circle(xs(0), Y - 10, 7.5, C.a, C.ink, 2), legs), 0.3));
    S.wait(0.3);
    for (i = 0; i < n; i++) {
      S.add('draw', K.arc(xs(i), xs(i + 1), Y, hh, C.b, 2.6), Math.min(0.55, beat * 0.9));
      if (!i) S.addAt(S.t + 0.3, 'pop', txt(xs(0) + w / 2, Y - hh - 23, '+' + a, 13, C.b), 0.3);
      S.tick(Math.min(0.55, beat * 0.9)).wait(beat);
    }
    S.wait(0.3);
    for (i = 0; i < n; i++) { S.addAt(S.t + i * 0.26, 'pop', circle(xs(i) + w / 2, Y - hh - 8, Math.min(5.5, w * 0.3), C.g, C.ink, 1.4), 0.25); S.ticks.push(n1(S.t + i * 0.26)); }
    S.wait(n * 0.26 + 0.4);
    S.add('pulse', K.ask(X1, CY, 13), 0.35);
    return S.done(1.2);
  });

  // ---------- dsum: the sum of the digits ----------
  // Every number stands on its own line; its digits walk out one by one into "3 + 6 + 9" and the sum is written at the end of the line.
  // For 6 the last digit of every number is ringed too (the number must also be even). No number is marked.
  T.reg('dsum', function (p) {
    var nums = p.nums, R = nums && nums.length, i, k;
    if (!R || R < 2 || R > 4) return null;
    for (i = 0; i < R; i++) if (!whole(nums[i]) || nums[i] < 10 || nums[i] > 9999) return null;
    var S = new Scene(), sp = Math.min(52, 208 / R), NX = 68, DP = 14, EX = 116, EP = 33, t;
    function y(i) { return 115 + (i - (R - 1) / 2) * sp; }
    nums.forEach(function (n, i) { var s = String(n); for (k = 0; k < s.length; k++) S.addAt(S.t + i * 0.12, 'pop', txt(NX - (s.length - 1 - k) * DP, y(i), s.charAt(k), 21, C.ink), 0.3); });
    S.wait(1.2 + R * 0.12);
    nums.forEach(function (n, i) {
      var s = String(n), sum = 0;
      t = S.t;
      for (k = 0; k < s.length; k++) {
        sum += +s.charAt(k);
        S.raw(fromBy(t, txt(EX + k * EP, y(i), s.charAt(k), 18, C.a), 0.5, NX - (s.length - 1 - k) * DP - (EX + k * EP), 0));
        if (k) S.addAt(t + 0.2, 'pop', txt(EX + (k - 0.5) * EP, y(i), '+', 15, MUTE), 0.25);
        S.ticks.push(n1(t + 0.4));
        t += 0.36;
      }
      S.t = n1(t + 0.4);
      S.add('pop', txt(246, y(i), '=', 17, C.ink) + K.tag(282, y(i), sum, LIGHT, 17), 0.3).wait(1.0);
    });
    if (+p.d === 6) { nums.forEach(function (n, i) { S.addAt(S.t + i * 0.2, 'pop', circle(NX, y(i), 11.5, 'none', C.b, 2.8), 0.3); }); S.tick(0.2).wait(R * 0.2 + 0.4); }
    return S.done(1.2);
  });

  // ---------- primes: which number is prime ----------
  // Every number is tried by 2, 3, 5 and 7, one after the other: a pink cross when it does not divide, a green tick when it does,
  // and then the pair that makes the number is written (3 × 21). A number below 121 that none of the four divides is prime.
  // No number is marked.
  T.reg('primes', function (p) {
    var nums = p.nums, R = nums && nums.length, i, k, D = [2, 3, 5, 7], XS = [102, 140, 178, 216];
    if (!R || R < 2 || R > 4) return null;
    for (i = 0; i < R; i++) if (!whole(nums[i]) || nums[i] < 8 || nums[i] > 120) return null;
    var S = new Scene(), top = 34, sp = Math.min(48, (224 - top) / R);
    function y(i) { return top + (i + 0.5) * sp; }
    nums.forEach(function (n, i) { S.addAt(S.t + i * 0.12, 'pop', txt(42, y(i), n, 23, C.ink), 0.3); });
    S.wait(0.9 + R * 0.12);
    for (k = 0; k < 4; k++) S.addAt(S.t + k * 0.12, 'pop', txt(XS[k], 18, ': ' + D[k], 15, MUTE), 0.3);
    S.wait(1.3);
    nums.forEach(function (n, i) {
      for (k = 0; k < 4; k++) {
        if (n % D[k]) { S.add('pop', cross(XS[k], y(i), 6, 3), 0.25).tick().wait(0.5); continue; }
        S.add('draw', path('M' + (XS[k] - 8) + ',' + n1(y(i) + 1) + ' l6,7 l11,-15', C.ok, 4), 0.35).tick(0.2).wait(0.7);
        S.add('pop', K.tag(276, y(i), D[k] + ' × ' + n / D[k], LIGHT, 15), 0.3).wait(0.6);
        break;
      }
      S.wait(0.4);
    });
    return S.done(1.2);
  });

  // ---------- ftree: 12 = 2 × 2 × □ as a factor tree ----------
  // The number splits into its first factor and what is left; what is left splits into the second factor and the "?".
  T.reg('ftree', function (p) {
    var n = +p.n, p0 = +p.p0, p1 = +p.p1, m = n / p0;
    if (!whole(n) || !whole(p0) || !whole(p1) || p0 < 2 || p1 < 2 || !whole(m) || !whole(m / p1) || m / p1 < 2 || n > 9999) return null;
    var S = new Scene();
    function leaf(x, y, v) { return circle(x, y, 18, SKY, C.ink, 2) + txt(x, y + 0.5, v, 19, C.ink); }
    S.add('pop', K.tag(118, 30, fmt(n), LIGHT, 20), 0.4).mark(fmt(n), 'a').wait(1.2);
    S.add('draw', path('M108,48 L70,82', C.ink, 2.6) + path('M128,48 L170,82', C.ink, 2.6), 0.5).wait(0.6);
    S.add('pop', leaf(60, 102, p0), 0.35).mark(p0, 'b').tick(0.1).wait(0.6);
    S.add('pop', txt(120, 102, '×', 20, MUTE), 0.3).wait(0.4);
    S.add('pop', K.tag(182, 102, fmt(m), C.white, 20), 0.35).tick(0.1).wait(1.6);
    S.add('draw', path('M172,120 L136,154', C.ink, 2.6) + path('M192,120 L236,154', C.ink, 2.6), 0.5).wait(0.6);
    S.add('pop', leaf(126, 174, p1), 0.35).tick(0.1).wait(0.6);
    S.add('pop', txt(186, 174, '×', 20, MUTE), 0.3).wait(0.5);
    S.add('pulse', K.ask(246, 174, 17), 0.35);
    return S.done(1.3);
  });

  // ---------- which scene plays for an exercise of grades 3 and 4 ----------
  T.ext(function (q, model, plain) {
    var k = q.ex.kind, f = q.fmt, t = plain(q.text || ''), m = model(q), mm, c, b, st = q.ex.steps;
    if (f === 'pairs' || f === 'order' || q.pack) return null;
    if (k === 'rem' || k === 'remsplit') {
      var wantR = /שארית/.test(t);
      if ((mm = /(\d+) : (\d+)/.exec(t))) { c = +mm[1]; b = +mm[2]; }
      else if ((mm = /נכנס (\d+) בתוך (\d+)/.exec(t))) { c = +mm[2]; b = +mm[1]; }
      else return null;
      return k === 'remsplit' && !(Math.floor(c / b) === 10 && !wantR) ? ['remten', { total: c, size: b, want: wantR ? 'r' : 'n' }] : ['rem', { total: c, size: b, want: wantR ? 'r' : 'n' }];
    }
    if (k === 'chunks') {
      if (!(mm = /^(\d+) : (\d+)/.exec(t))) return null;
      c = +mm[1]; b = +mm[2];
      return /^[1-9]0*$/.test(String(c / b)) ? ['fracof', { total: c, den: b, num: 1 }] : ['chunks', { c: c, b: b }];
    }
    if (k === 'bar') return (mm = model(q, 'bar')) && mm.total ? ['fracof', { total: mm.total, den: mm.den, num: mm.num || 1 }] : null;
    if (k === 'fb') {
      if (!m || !m.bars || !m.bars.length) return null;
      var d = m.bars[0].den;
      if ((mm = /יש ב.(\d+) שלמים/.exec(t))) return ['fwholes', { den: d, w: +mm[1] }];
      if ((mm = /בשבר (\d+)\/(\d+) יש שלם אחד/.exec(t))) return ['fmixed', { d: +mm[2], k: +mm[1] - +mm[2] }];
      if (/(שוו?ה ל|גדול מ|קטן מ).1\?/.test(t) && q.options) {
        var rows = q.options.map(function (o) { var x = /^(\d+)\/(\d+)$/.exec(String(o)); return x ? [+x[1], +x[2]] : null; });
        if (rows.indexOf(null) >= 0) return null;
        rows.sort(function (x, y) { return x[0] / x[1] - y[0] / y[1] || x[1] - y[1]; });
        return ['frows', { rows: [2, 0, 3, 1].filter(function (i) { return i < rows.length; }).map(function (i) { return rows[i]; }), one: true }]; // a fixed mixed order: the place of a row says nothing
      }
      if (/הכי (גדול|קטן)/.test(t)) return ['frows', { rows: m.bars.map(function (o) { return [o.num, o.den]; }), one: false }];
      if ((mm = /^(\d+)\/(\d+) ([+−]) (\d+)\/(\d+) = \?/.exec(t)) && mm[2] === mm[5]) return ['fadd', { d: +mm[2], a: +mm[1], b: +mm[4], op: mm[3] }];
      if ((mm = /^1 − (\d+)\/(\d+) = \?/.exec(t))) return ['fadd', { d: +mm[2], a: +mm[2], b: +mm[1], op: '−', whole: true }];
      if ((mm = /^(\d+)\/(\d+) = □\/(\d+)$/.exec(t))) return ['fsame', { n: +mm[1], d: +mm[2], D: +mm[3] }];
      if ((mm = /^(\d+)\/(\d+) \+ □ = 1$/.exec(t)) || (mm = /^□ \+ (\d+)\/(\d+) = 1$/.exec(t))) return ['fadd', { d: +mm[2], a: +mm[1], op: 'miss' }];
      return null;
    }
    if (k === 'expr') {
      var list = st.filter(function (s) { return s.m && s.m.t === 'expr'; }).map(function (s) { return s.m.s; });
      return list.length === st.length && list.length >= 2 ? ['order', { steps: list }] : null;
    }
    if (k === 'twostep') return (mm = /^(\d+) × □ ([+−]) (\d+) = (\d+)$/.exec(t)) ? ['undo', { a: +mm[1], op: mm[2], b: +mm[3], r: +mm[4] }] : null;
    if (k === 'digits') {
      if (!m || !m.s || !(mm = /מתחלק ב.(\d+)/.exec(t))) return null;
      var nums = String(m.s).split('<br>').map(function (l) { return +l.split(':')[0].replace(/,/g, ''); });
      return ['dsum', { nums: nums, d: +mm[1] }];
    }
    if (k === 'prime') return m && m.s ? ['primes', { nums: String(m.s).split(/\s+/).filter(Boolean).map(Number) }] : null;
    if (k === 'factor') return (mm = /^(\d+) = (\d+) × (\d+) × □$/.exec(t)) ? ['ftree', { n: +mm[1], p0: +mm[2], p1: +mm[3] }] : null;
    return null;
  });
})(typeof window !== 'undefined' ? window : this);
