// "Show me" (see core.js): the scenes of numbers and counting: neighbours, the ten frame, coins, rounding, big numbers in the place table, comparing.
//
// Every scene is a pure function fn(p, K) -> S.done(). No words: numbers, signs and shapes only. No scene writes the answer
// (a number that is written in the exercise itself may stand in the picture). A scene returns null when it cannot draw the
// numbers well; the game then opens the written explanation.
//
//   near     12 → ? → 14                  one hop of 1 after the other on the number line (the scene "hops" of core.js)
//   where    which of four is the biggest the four numbers stand on the number line, a wedge shows where numbers grow
//   frame    7 + 5, 13 − 8, 4 + □ = 10     the ten frame: discs fill the frame first, a number above every frame counts with them
//   coins    60 + 30, 90 − 20             coins of 10 counted by tens
//   round    6,479 to the nearest hundred  the two round numbers, the middle, the number on its place, the two distances
//   expand   9,000 + 500 + 40 + 3         every part written in the place table, zeros and all
//   bigtab   the tens digit of 7,281      the digits walk into the place table from the right
//   bigrank  the biggest of four (4-6 digits)  place after place from the left, until a place where the digits differ
//   sides    2,172 − 215 ◯ 2,272 − 315    two ways drawn one under the other: forward the first number, on (or back) the second
//   balance  1,205 + 274 = 1,204 + □      the same two ways; both must end at the same place
(function (root) {
  'use strict';
  var T = root.TrollShow;
  if (!T) return;
  var K = T.K, C = K.C, n1 = K.n1, fmt = K.fmt, Scene = K.Scene, at = K.at, txt = K.txt, line = K.line, circle = K.circle, rect = K.rect;
  var MUTE = '#8a7fa3', LIGHT = '#ffe08a', SKY = '#d6ebff', ROSE = '#ffd9e8';

  // ---------- small shapes ----------
  function whole(n) { return typeof n === 'number' && isFinite(n) && Math.floor(n) === n; }
  function digits(n) { return String(n).split('').map(Number); }
  function path(d, col, sw, more) { return '<path pathLength="1" d="' + d + '" fill="none" stroke="' + (col || C.ink) + '" stroke-width="' + (sw || 3) + '" stroke-linecap="round" stroke-linejoin="round"' + (more || '') + '/>'; }
  function cross(cx, cy, r, sw) { return line(cx - r, cy - r, cx + r, cy + r, C.b, sw || 3) + line(cx - r, cy + r, cx + r, cy - r, C.b, sw || 3); }
  function fromBy(t, inner, d, dx, dy) { return at(t, 'from', inner, d, '--fx:' + n1(dx) + 'px;--fy:' + n1(dy) + 'px;'); }
  function tagW(s, size) { return String(s).length * size * 0.62 + 12; }
  // the end of most scenes: a golden bracket under the picture with the "?" on it
  function under(S, x1, x2, y) {
    S.add('draw', path('M' + n1(x1) + ',' + n1(y) + ' v7 H' + n1(x2) + ' v-7', C.g, 3.5), 0.6);
    S.addAt(S.t + 0.4, 'pulse', K.ask((x1 + x2) / 2, y + 26, 15), 0.35);
  }
  // A number that follows the picture: list = [[moment, value], ...]. Every new value pops in where the old one goes out
  // (value null: the number goes away). The value `hide` (the answer) is never written: the golden "?" stands there instead
  // (not before the moment askT). Returns true when the "?" was put.
  function live(S, x, y, list, hide, size, askT) {
    var k, seq = [], e, asked = false;
    for (k = 0; k < list.length; k++) if (!seq.length || list[k][1] !== seq[seq.length - 1][1]) seq.push(list[k]);
    for (k = 0; k < seq.length; k++) {
      if (seq[k][1] == null) continue;
      if (hide != null && seq[k][1] === hide) { S.addAt(Math.max(seq[k][0], k ? 0 : askT || 0), 'pulse', K.ask(x, y, 14), 0.35); asked = true; break; }
      e = at(seq[k][0], 'pop', K.tag(x, y, fmt(seq[k][1]), C.white, size || 16), 0.35);
      if (k + 1 < seq.length) e = at(seq[k + 1][0], 'out', e, 0.2);
      S.raw(e);
    }
    return asked;
  }

  // ---------- near: the number before, after, between ----------
  // p.pts: three numbers that follow each other, p.qi: which of them is asked. Hops of 1 on the number line; when the first
  // number is the one that is asked, the way goes back from the last (12, 11, ?).
  T.reg('near', function (p) {
    var pts = p.pts, qi = +p.qi, sc;
    if (!pts || pts.length !== 3 || !(qi >= 0 && qi <= 2)) return null;
    sc = T.run('hops', qi === 1 ? { pts: pts, ask: 'mid', qi: 1 } : { pts: qi === 0 ? pts.slice().reverse() : pts, ask: 'end' });
    if (sc) sc.marks = sc.marks.filter(function (m) { return m.c === 'a'; }); // the sizes of the hops are not numbers of the card
    return sc;
  });

  // ---------- where: which of the numbers is the biggest / the smallest ----------
  // The line runs from 0 to 20 (or to 100) to scale. Every number lands on its place; a wedge under the line grows the way
  // the numbers grow, and the "?" stands at its thick end (the biggest) or at its thin end (the smallest). No number is marked.
  T.reg('where', function (p) {
    var src = p.nums, big = !!p.big, i;
    if (!src || src.length < 2 || src.length > 4) return null;
    for (i = 0; i < src.length; i++) if (!whole(src[i]) || src[i] < 0 || src[i] > 100) return null;
    var nums = src.slice().sort(function (a, b) { return a - b; }), N = nums.length, S = new Scene(), Y = 146, TY = 52, GAP = 46;
    // up to 20 the line is 0-20; above that it is the piece of the line between the round tens around the numbers
    var lo = nums[N - 1] <= 20 ? 0 : Math.floor(nums[0] / 10) * 10, hi = nums[N - 1] <= 20 ? 20 : Math.max(lo + 10, Math.ceil(nums[N - 1] / 10) * 10), span = hi - lo, unit = span <= 30 ? 1 : 10;
    function X(v) { return 30 + (v - lo) / span * 260; }
    var pos = nums.map(X), o = '', v;
    for (i = 1; i < N; i++) pos[i] = Math.max(pos[i], pos[i - 1] + GAP);
    pos[N - 1] = Math.min(pos[N - 1], 294);
    for (i = N - 2; i >= 0; i--) pos[i] = Math.min(pos[i], pos[i + 1] - GAP);
    if (pos[0] < 26) { pos[0] = 26; for (i = 1; i < N; i++) pos[i] = Math.max(pos[i], pos[i - 1] + GAP); }
    o = line(18, Y, 302, Y, C.ink, 3);
    for (v = lo; v <= hi; v += unit) {
      var major = unit === 1 ? v % 10 === 0 : v === lo || v === hi || v % 50 === 0;
      o += line(X(v), Y - (major ? 8 : 4), X(v), Y + (major ? 8 : 4), C.ink, major ? 2.5 : 1.5);
      if (major) o += txt(X(v), Y + 22, v, 13, MUTE, { w: 700 });
    }
    S.add('fade', o, 0.5).wait(0.9);
    [2, 0, 3, 1].filter(function (i) { return i < N; }).forEach(function (i) {
      var x = X(nums[i]);
      S.raw(fromBy(S.t, circle(x, Y, 6.5, C.a, C.ink, 2), 0.5, 0, -60));
      S.addAt(S.t + 0.35, 'draw', path('M' + n1(x) + ',' + (Y - 8) + ' L' + n1(pos[i]) + ',' + (TY + 15), C.a, 2), 0.35);
      S.addAt(S.t + 0.6, 'pop', K.tag(pos[i], TY, nums[i], SKY, 18), 0.3);
      S.tick(0.5).wait(1.1);
    });
    S.wait(0.3).add('fade', '<path d="M46,196 L274,187 L274,205 Z" fill="' + C.dim + '" stroke="' + C.ink + '" stroke-width="1.5" stroke-linejoin="round"/>', 0.7).wait(1.1);
    S.add('pulse', K.ask(big ? 297 : 23, 196, 13), 0.35);
    return S.done(1.1);
  });

  // ---------- frame: adding and taking away in the ten frame ----------
  // One frame up to 10, two frames up to 20. Plus: the first number in blue, then the second comes disc by disc in pink and
  // fills the first frame before it goes on to the second. Minus: the discs are crossed out from the end, the second frame first.
  // Above every frame a number says how many discs are in it right now.
  // p.op '?' is "how many are missing to 10" (p.form 'add': 4 + □ = 10) or "how many were taken from 10" (p.form 'sub': 10 − □ = 8).
  T.reg('frame', function (p) {
    var a = +p.a, b = +p.b, op = p.op, miss = op === '?', plus = op === '+', minus = op === '−' || op === '-';
    if (!whole(a) || !whole(b) || a < 0 || b < 0) return null;
    if (miss ? !(a >= 1 && a <= 9) : !(plus || minus) || a < 1 || a > 20 || b > 10 || (plus ? a + b > 20 : b > a)) return null;
    var total = miss ? 10 : plus ? a + b : a, two = total > 10, cell = two ? 27 : 42, fx = two ? [16, 169] : [55], y0 = two ? 92 : 78, r = n1(cell * 0.37);
    var S = new Scene(), i, j, el, TY = y0 - 24, BY = y0 + 2 * cell + 9;
    function sx(i) { return fx[Math.floor(i / 10)] + ((i % 10) % 5 + 0.5) * cell; }
    function sy(i) { return y0 + (Math.floor((i % 10) / 5) + 0.5) * cell; }
    function board(x) { var o = rect(x, y0, 5 * cell, 2 * cell, C.white, 8, C.ink, 2), k; for (k = 1; k < 5; k++) o += line(x + k * cell, y0 + 2, x + k * cell, y0 + 2 * cell - 2, C.dim, 1.5); return o + line(x + 2, y0 + cell, x + 5 * cell - 2, y0 + cell, C.dim, 1.5); }
    function disc(i, col) { return circle(sx(i), sy(i), r, col, C.ink, 1.5); }
    function tx(f) { return fx[f] + 2.5 * cell; }
    S.add('fade', fx.map(board).join(''), 0.4).wait(0.6);
    var tA = S.t, t1 = [], t2 = [], tX = {}, n0 = miss && p.form === 'sub' ? 10 : a, beat, tTag = tA + n0 * 0.07 + 0.35;

    if (miss) {
      var gone = 10 - a, bx = fx[0], iconX = 137, IY = BY + 24;
      beat = gone <= 3 ? 0.8 : 0.6;
      if (p.form === 'sub') { // 10 − □ = a: the frame is full, discs are crossed out until a are left
        for (j = 0; j < gone; j++) tX[9 - j] = tTag + 1.3 + j * beat;
        for (i = 0; i < 10; i++) { el = at(tA + i * 0.07, 'pop', disc(i, C.a), 0.3); S.raw(tX[i] != null ? at(tX[i] + 0.1, 'dim', el, 0.3) : el); }
        S.mark(10, 'a').tick(0.3);
        for (i = 9; i >= a; i--) { S.addAt(tX[i], 'pop', cross(sx(i), sy(i), r * 0.62, 3), 0.25); S.ticks.push(n1(tX[i])); }
        S.t = n1(tTag + 1.3 + gone * beat + 0.3);
        live(S, tx(0), TY, [[tTag, 10], [S.t, a]], null, 17);
        S.mark(a, 'g').wait(1.0);
        S.add('pulse', circle(iconX, IY, 9, C.a, C.ink, 1.5) + cross(iconX, IY, 5.5, 2.6) + txt(160, IY, '×', 15, C.ink) + K.ask(185, IY, 13), 0.35);
      } else { // a + □ = 10: the empty places of the frame are counted
        for (i = 0; i < a; i++) S.addAt(tA + i * 0.07, 'pop', disc(i, C.a), 0.3);
        S.mark(a, 'a').tick(0.3);
        S.addAt(tTag, 'pop', K.tag(bx + cell, TY, a, C.white, 17), 0.35);
        S.t = n1(tTag + 1.2);
        S.add('draw', rect(bx - 4, y0 - 4, 5 * cell + 8, 2 * cell + 8, 'none', 11, C.g, 3.5, ' pathLength="1"'), 0.8);
        S.addAt(S.t + 0.5, 'pop', K.tag(bx + 4 * cell, TY, 10, LIGHT, 17), 0.35);
        S.mark(10, 'g').wait(1.6);
        for (i = a; i < 10; i++) { S.add('pop', circle(sx(i), sy(i), r, LIGHT, C.g, 2.5), 0.3); S.tick(0.1).wait(beat); }
        S.wait(0.4).add('pulse', circle(iconX, IY, 9, LIGHT, C.g, 2.5) + txt(160, IY, '×', 15, C.ink) + K.ask(185, IY, 13), 0.35);
      }
      return S.done(1.1);
    }

    var answer = plus ? a + b : a - b, hide = b === 0 ? null : answer;
    beat = b <= 3 ? 0.9 : b <= 6 ? 0.75 : 0.65;
    if (a) t1.push([tTag, Math.min(a, 10)]);
    if (a > 10) t2.push([tTag + 0.15, a - 10]);
    S.mark(a, 'a').tick(0.3);
    S.t = n1(tTag + 1.3);
    if (plus) {
      for (i = 0; i < a; i++) S.addAt(tA + i * 0.07, 'pop', disc(i, C.a), 0.3);
      if (b) S.mark(b, 'b');
      for (j = 0; j < b; j++) {
        i = a + j;
        S.raw(fromBy(S.t, disc(i, C.b), 0.45, 0, -52));
        (i < 10 ? t1 : t2).push([S.t + 0.4, i < 10 ? i + 1 : i - 9]);
        S.tick(0.4).wait(beat);
        if (i === 9 && j < b - 1) { // the first frame is full: a ten
          S.add('draw', rect(fx[0] - 4, y0 - 4, 5 * cell + 8, 2 * cell + 8, 'none', 11, C.g, 3.5, ' pathLength="1"'), 0.7);
          S.tick(0.4).wait(1.4);
        }
      }
    } else {
      var tt = S.t;
      for (j = 0; j < b; j++) {
        i = a - 1 - j; tX[i] = tt; tt += beat;
        if (i === 10 && j < b - 1) tt += 1.1; // the second frame is empty: a ten is left
      }
      for (i = 0; i < a; i++) { el = at(tA + i * 0.07, 'pop', disc(i, C.a), 0.3); S.raw(tX[i] != null ? at(tX[i] + 0.1, 'dim', el, 0.3) : el); }
      if (b) S.mark(b, 'b');
      for (i = a - 1; i >= a - b; i--) {
        S.addAt(tX[i], 'pop', cross(sx(i), sy(i), r * 0.62, two ? 2.6 : 3), 0.25); S.ticks.push(n1(tX[i]));
        (i < 10 ? t1 : t2).push([tX[i] + 0.25, i < 10 ? i : i - 10 || null]);
      }
      S.t = n1(tt);
    }
    // a number that would be the answer itself is not written: the "?" takes its place. Two numbers (10 and 4): the "?" is under both
    var asked = live(S, tx(0), TY, t1, hide, 17, S.t);
    if (two) asked = live(S, tx(1), TY, t2, hide, 17, S.t) || asked;
    if (asked) return S.done(1.4);
    if (two && answer > 10) S.add('pop', txt(160, TY, '+', 20, C.ink), 0.3);
    S.wait(b ? 0.6 : 0.2);
    under(S, fx[0], fx[fx.length - 1] + 5 * cell, BY);
    return S.done(1.1);
  });

  // ---------- coins: whole tens as coins of 10 ----------
  // The coins of the first number come one by one and the number above counts them by tens; then the coins of the second
  // number come and the count goes on (plus), or coins are crossed out from the end and the count goes down by tens (minus).
  // The last count is the "?".
  T.reg('coins', function (p) {
    var a = +p.a, b = +p.b, plus = p.op === '+', minus = p.op === '−' || p.op === '-';
    if (!(plus || minus) || !whole(a) || !whole(b) || a % 10 || b % 10 || a < 10 || b < 0 || a > 100 || (plus ? a + b > 100 : b > a)) return null;
    var x = a / 10, y = b / 10, answer = plus ? a + b : a - b, hide = b === 0 ? null : answer, bare = answer === 10 && a !== 10 && b !== 10;
    var S = new Scene(), P = 46, rows = Math.ceil((plus ? x + y : x) / 5), Y0 = rows === 1 ? 118 : 96, i, j, el, list = [], tX = {};
    function cx(i) { return 45 + (i % 5 + 0.5) * P; }
    function cy(i) { return Y0 + Math.floor(i / 5) * P; }
    function coin(i, pink) { // a coin with 10 on it (when 10 is itself the answer: ten small squares instead of the number)
      var o = circle(cx(i), cy(i), 19.5, pink ? ROSE : SKY, C.ink, 1.8) + circle(cx(i), cy(i), 15.5, 'none', pink ? C.b : C.a, 1.6), k;
      if (!bare) return o + txt(cx(i), cy(i) + 0.5, '10', 15, C.ink);
      for (k = 0; k < 10; k++) o += rect(cx(i) - 11.5 + (k % 5) * 4.8, cy(i) - 4.6 + Math.floor(k / 5) * 4.8, 3.8, 3.8, pink ? C.b : C.a, 0.8, C.ink, 0.6);
      return o;
    }
    var tA = S.t, bA = x > 6 ? 0.34 : 0.42, tB = tA + x * bA + 1.3, beat = y <= 3 ? 0.95 : 0.75, tt = tB;
    // plus: the count goes up with the coins (10, 20, 30 ...). Minus: counting up would pass the answer, so the first number is written when all its coins are there
    for (i = 0; i < x; i++) { if (plus || i === x - 1) list.push([tA + i * bA + 0.2, plus ? (i + 1) * 10 : a]); S.ticks.push(n1(tA + i * bA + 0.15)); }
    S.mark(a, 'a');
    if (plus) {
      for (i = 0; i < x; i++) S.addAt(tA + i * bA, 'pop', coin(i, false), 0.3);
      for (j = 0; j < y; j++) { S.raw(fromBy(tt, coin(x + j, true), 0.45, 0, -50)); list.push([tt + 0.4, a + (j + 1) * 10]); S.ticks.push(n1(tt + 0.4)); tt += beat; }
    } else {
      for (j = 0; j < y; j++) { tX[x - 1 - j] = tt; list.push([tt + 0.25, a - (j + 1) * 10]); S.ticks.push(n1(tt)); tt += beat; }
      for (i = 0; i < x; i++) { el = at(tA + i * bA, 'pop', coin(i, false), 0.3); S.raw(tX[i] != null ? at(tX[i] + 0.1, 'dim', el, 0.3) : el); }
      for (i = x - 1; i >= x - y; i--) S.addAt(tX[i], 'pop', cross(cx(i), cy(i), 11, 3.4), 0.25);
    }
    S.t = n1(tB); if (b) S.mark(b, 'b');
    S.t = n1(tt);
    if (live(S, 160, Y0 - 50, list, hide, 18, S.t)) return S.done(1.4);
    S.wait(0.4);
    under(S, 45, 275, Y0 + (rows - 1) * P + 28);
    return S.done(1.1);
  });

  // ---------- round: to the nearest ten / hundred ----------
  // The line from the round number below to the round number above, its middle marked. The number lands on its place and the
  // two ways are measured: to the left end and to the right end. Both ends are written; the "?" stands in the middle, under them.
  T.reg('round', function (p) {
    var lo = +p.lo, hi = +p.hi, n = +p.n;
    if (!whole(lo) || !whole(hi) || !whole(n) || lo < 0 || hi > 999999 || !(lo < n && n < hi) || (hi - lo) % 2 || n * 2 === lo + hi) return null;
    var S = new Scene(), Y = 92, X0 = 40, X1 = 280, mid = (lo + hi) / 2, wide = fmt(hi).length > 5, fs = wide ? 14 : 16, o, k;
    function X(v) { return X0 + (v - lo) / (hi - lo) * (X1 - X0); }
    var xn = X(n), tgx = Math.max(38, Math.min(282, xn)), BY = 142;
    o = line(18, Y, 302, Y, C.ink, 3);
    for (k = 0; k <= 10; k++) o += line(X0 + k * 24, Y - (k % 10 ? 4 : 9), X0 + k * 24, Y + (k % 10 ? 4 : 9), C.ink, k % 10 ? 1.5 : 3);
    S.add('fade', o, 0.5).wait(0.6);
    S.add('pop', txt(X0, Y + 24, fmt(lo), fs, C.ink), 0.3).addAt(S.t + 0.25, 'pop', txt(X1, Y + 24, fmt(hi), fs, C.ink), 0.3).wait(1.2);
    S.add('pop', line(160, Y - 11, 160, Y + 11, MUTE, 3) + txt(160, Y + 24, fmt(mid), fs - 3, MUTE, { w: 700 }), 0.3).tick(0.1).wait(1.2);
    S.raw(fromBy(S.t, circle(xn, Y, 7, C.a, C.ink, 2), 0.5, 0, -50));
    S.addAt(S.t + 0.3, 'draw', path('M' + n1(xn) + ',' + (Y - 9) + ' L' + n1(tgx) + ',' + 51, C.a, 2), 0.3);
    S.addAt(S.t + 0.5, 'pop', K.tag(tgx, 36, fmt(n), SKY, 18), 0.3);
    S.mark(fmt(n), 'a').tick(0.45).wait(1.6);
    S.add('draw', path('M' + n1(xn - 1.5) + ',' + (BY - 7) + ' v7 H' + X0 + ' v-7', C.a, 3.5), 0.8);
    S.addAt(S.t + 0.6, 'pop', txt((X0 + xn) / 2, BY + 17, n - lo, 17, C.a), 0.3);
    S.tick(0.6).wait(1.7);
    S.add('draw', path('M' + n1(xn + 1.5) + ',' + (BY - 7) + ' v7 H' + X1 + ' v-7', C.b, 3.5), 0.8);
    S.addAt(S.t + 0.6, 'pop', txt((xn + X1) / 2, BY + 17, hi - n, 17, C.b), 0.3);
    S.tick(0.6).wait(1.7);
    S.add('pulse', K.ask(160, 203, 15), 0.35);
    return S.done(1.1);
  });

  // ---------- a place-value table for big numbers: the heads are 1, 10, 100, 1,000 ... ----------
  // L columns, the leftmost is the highest place. The heads of the thousands are pink, the heads of the units blue.
  function bigTable(L, top, headH, bodyH) {
    var colW = Math.min(60, 312 / L), left = (320 - L * colW) / 2, fs = L === 6 ? 11 : L === 5 ? 12 : 13, k, o;
    o = rect(left, top, L * colW, headH + bodyH, C.white, 4, C.ink, 2);
    for (k = 0; k < L; k++) o += rect(left + k * colW + 1, top + 1, colW - 2, headH - 1, L - 1 - k >= 3 ? ROSE : SKY, 0, 'none', 0) + txt(left + (k + 0.5) * colW, top + headH / 2 + 0.5, fmt(Math.pow(10, L - 1 - k)), fs, C.ink);
    o += line(left, top + headH, left + L * colW, top + headH, C.ink, 2);
    for (k = 1; k < L; k++) o += line(left + k * colW, top, left + k * colW, top + headH + bodyH, C.ink, L - k === 3 ? 2.5 : 1.3);
    return { html: o, left: left, colW: colW, cx: function (k) { return left + (k + 0.5) * colW; } };
  }

  // ---------- expand: 9,000 + 500 + 40 + 3: every part in its own row of the table ----------
  // The first digit of a part falls into its column and its zeros fill the columns after it. A column that got only zeros
  // (7,000 + 700 + 3) is plain to see. Under the rows a line and the "?": the columns are read from the left.
  T.reg('expand', function (p) {
    var n = +p.n;
    if (!whole(n) || n < 1000 || n > 999999) return null;
    var dg = digits(n), L = dg.length, rowsK = [], k, i;
    for (k = 0; k < L; k++) if (dg[k]) rowsK.push(k);
    var R = rowsK.length, S = new Scene(), TOP = 8, HH = 26, rowH = Math.min(30, 128 / R), fs = Math.min(25, Math.round(rowH - 3)), body = R * rowH + 8, tb = bigTable(L, TOP, HH, body + 38);
    var cols = [C.a, C.b, C.ok, C.a, C.b, C.ok], SY = TOP + HH + body, right = tb.left + L * tb.colW;
    S.add('fade', tb.html, 0.5).wait(1.0);
    rowsK.forEach(function (k, ri) {
      var y = TOP + HH + 4 + (ri + 0.5) * rowH;
      S.add('pop', txt(tb.cx(k), y, dg[k], fs, cols[ri]), 0.3);
      for (i = k + 1; i < L; i++) S.addAt(S.t + 0.25 + (i - k) * 0.14, 'pop', txt(tb.cx(i), y, 0, fs, C.dim), 0.25);
      if (ri < 2) S.mark(fmt(dg[k] * Math.pow(10, L - 1 - k)), ri ? 'b' : 'a');
      S.tick(0.15).wait(1.25);
    });
    S.add('draw', path('M' + n1(tb.left) + ',' + n1(SY) + ' H' + n1(right), C.ink, 3.5), 0.5).wait(0.7);
    S.add('fade', rect(tb.left + 2, SY + 2, L * tb.colW - 4, 34, LIGHT, 3, 'none', 0, ' opacity=".7"'), 0.4);
    S.add('pulse', K.ask(160, SY + 19, 14), 0.35);
    return S.done(1.1);
  });

  // ---------- bigtab: which digit is the thousands digit (numbers of 4 to 6 digits) ----------
  // The number stands above the table. Its digits walk into the columns one by one, from the units leftwards. Then the head
  // of the place that is asked lights up, its column is ringed and the "?" stands under it.
  T.reg('bigtab', function (p) {
    var n = +p.n, hi = +p.hi;
    if (!whole(n) || n < 1000 || n > 999999 || !whole(hi) || hi < 0) return null;
    var dg = digits(n), L = dg.length, kh = L - 1 - hi, S = new Scene(), k;
    if (hi >= L) return null;
    var TOP = 62, HH = 28, CH = 76, tb = bigTable(L, TOP, HH, CH), NY = 30, NP = 25, GAP = 9, base = 160 - ((L - 1) * NP + GAP) / 2, cellY = TOP + HH + CH / 2, fs = tb.colW < 55 ? 36 : 40;
    function nx(k) { return base + k * NP + (k >= L - 3 ? GAP : 0); }
    var tNum = S.t, tTab = tNum + 1.1, tGo = tTab + 1.1, beat = 0.85, tAsk = tGo + L * beat + 0.5, o = '';
    for (k = 0; k < L; k++) S.raw(at(tGo + (L - 1 - k) * beat, 'dim', at(tNum, 'pop', txt(nx(k), NY, dg[k], 34, C.ink), 0.35), 0.4));
    S.addAt(tNum, 'pop', txt(nx(L - 4) + (NP + GAP) / 2, NY + 3, ',', 34, C.ink), 0.35);
    S.mark(fmt(n), 'a');
    S.addAt(tTab, 'fade', tb.html, 0.5);
    for (k = L - 1; k >= 0; k--) { S.raw(fromBy(tGo + (L - 1 - k) * beat, txt(tb.cx(k), cellY, dg[k], fs, C.ink), 0.65, nx(k) - tb.cx(k), NY - cellY)); S.ticks.push(n1(tGo + (L - 1 - k) * beat + 0.6)); }
    S.t = n1(tAsk);
    o = rect(tb.left + kh * tb.colW + 1, TOP + 1, tb.colW - 2, HH - 1, LIGHT, 0, 'none', 0) + txt(tb.cx(kh), TOP + HH / 2 + 0.5, fmt(Math.pow(10, hi)), L === 6 ? 11 : L === 5 ? 12 : 13, C.ink);
    S.add('fade', o, 0.5).tick(0.2).wait(1.0);
    S.add('draw', rect(tb.left + kh * tb.colW + 3, TOP + 3, tb.colW - 6, HH + CH - 6, 'none', 6, C.g, 4.5, ' pathLength="1"'), 0.8).wait(0.9);
    S.add('pulse', K.ask(tb.cx(kh), TOP + HH + CH + 22, 14), 0.35);
    return S.done(1.2);
  });

  // ---------- bigrank: the biggest / the smallest of numbers of 4 to 6 digits ----------
  // The numbers stand one under the other, digit under digit. A light goes over the columns from the left. Where all the
  // numbers that are still in the race have the same digit, "=" is written under the column and the light moves on; a number
  // that falls out of the race goes pale. The light stops, golden, on the first column that decides: the "?" stands under it.
  T.reg('bigrank', function (p) {
    var src = p.nums, big = !!p.big, i, k;
    if (!src || src.length < 2 || src.length > 4) return null;
    for (i = 0; i < src.length; i++) if (!whole(src[i]) || src[i] < 1000 || src[i] > 999999 || String(src[i]).length !== String(src[0]).length) return null;
    var sorted = src.slice().sort(function (a, b) { return a - b; });
    for (i = 1; i < sorted.length; i++) if (sorted[i] === sorted[i - 1]) return null;
    var nums = [2, 0, 3, 1].filter(function (i) { return i < sorted.length; }).map(function (i) { return sorted[i]; }), R = nums.length, L = String(nums[0]).length;
    var S = new Scene(), DP = 31, GAP = 10, x0 = 160 - ((L - 1) * DP + GAP) / 2, RP = 41, Y0 = 90 - (R - 1) * RP / 2, EY = Y0 + (R - 1) * RP + 40, FS = 32;
    function dx(k) { return x0 + k * DP + (k >= L - 3 ? GAP : 0); }
    function yc(i) { return Y0 + i * RP; }
    function dig(i, k) { return +String(nums[i]).charAt(k); }
    // the race, column by column: what happens when
    var race = [], tDim = {}, steps = [], t = S.t + R * 0.15 + 1.2, best, win, fin = -1;
    for (i = 0; i < R; i++) race.push(i);
    for (k = 0; k < L && fin < 0; k++) {
      best = null; race.forEach(function (i) { var d = dig(i, k); if (best === null || (big ? d > best : d < best)) best = d; });
      win = race.filter(function (i) { return dig(i, k) === best; });
      var st = { k: k, rows: race.slice(), t: t, eq: null };
      t += 1.3;
      if (win.length === 1 && k < L) { fin = k; steps.push(st); break; }
      if (win.length < race.length) { race.forEach(function (i) { if (win.indexOf(i) < 0) tDim[i] = t; }); t += 1.3; race = win; }
      st.eq = t; st.left = race.slice(); t += 0.9;
      steps.push(st);
    }
    if (fin < 0) return null;
    function row(i, inner) { return tDim[i] != null ? at(tDim[i], 'dim', inner, 0.5) : inner; }
    // the lights stand behind the digits
    steps.forEach(function (st) {
      st.rows.forEach(function (i) {
        var cell = rect(dx(st.k) - 13.5, yc(i) - 18.5, 27, 37, LIGHT, 8, st.eq == null ? C.g : 'none', st.eq == null ? 2.5 : 0), e = at(st.t, 'fade', cell, 0.4);
        S.raw(row(i, st.eq != null ? at(st.eq + 0.3, 'out', e, 0.4) : e));
      });
    });
    for (i = 0; i < R; i++) {
      var o = '';
      for (k = 0; k < L; k++) o += txt(dx(k), yc(i), dig(i, k), FS, C.ink);
      S.raw(row(i, at(S.t + i * 0.15, 'pop', o, 0.3)));
    }
    steps.forEach(function (st) {
      S.ticks.push(n1(st.t));
      if (st.eq != null) S.addAt(st.eq, 'pop', txt(dx(st.k), EY, '=', 24, MUTE), 0.3);
    });
    S.t = n1(t);
    S.add('pulse', K.ask(dx(fin), EY, 13), 0.35);
    return S.done(1.2);
  });

  // ---------- two ways, one under the other (sides, balance) ----------
  // A way: forward the first number (blue), then on (plus) or back (minus) the second number (pink).
  // The ways are not to scale: a number that is bigger than its partner in the other row gets a way that is clearly longer.
  var WX = 24, WB = 140, WP = 60, WD = 26;
  function wayLen(a, a2, b, b2) {
    var match = a !== a2 && Math.abs(a - a2) === Math.abs(b - b2), dp = match ? WD : 34;
    return [[WB + (a > a2 ? WD : 0), WP + (b > b2 ? dp : 0)], [WB + (a2 > a ? WD : 0), WP + (b2 > b ? dp : 0)]];
  }
  function head(x, y, dir, col) { return '<path d="M' + n1(x - dir * 9) + ',' + (y - 7) + ' L' + n1(x) + ',' + y + ' L' + n1(x - dir * 9) + ',' + (y + 7) + '" fill="none" stroke="' + col + '" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>'; }
  // draws row i (0 top, 1 bottom); returns the x where the way ends. b null: the second number is the one that is asked. ax: where the first number is written
  function way(S, i, B, P, plus, a, b, ax) {
    var yb = i ? 142 : 50, yp = yb + 22, xe = WX + B, xp = plus ? xe + P : xe - P, dir = plus ? 1 : -1;
    S.add('draw', path('M' + WX + ',' + yb + ' H' + n1(xe - 3), C.a, 7), 0.9);
    S.addAt(S.t + 0.8, 'pop', head(xe, yb, 1, C.a), 0.25);
    S.addAt(S.t + 0.3, 'pop', txt(ax || WX + B / 2, yb - 17, fmt(a), 16, C.a), 0.3);
    S.mark(fmt(a), 'a').tick(0.8).wait(1.5);
    S.add('draw', path('M' + n1(xe) + ',' + (yb + 6) + ' V' + yp + ' H' + n1(xp - dir * 3), C.b, 7), 0.9);
    S.addAt(S.t + 0.8, 'pop', head(xp, yp, dir, C.b), 0.25);
    if (b != null) { S.addAt(S.t + 0.3, 'pop', txt((xe + xp) / 2, yp + 18, fmt(b), 16, C.b), 0.3); S.mark(fmt(b), 'b'); }
    S.tick(0.9).wait(1.6);
    return xp;
  }
  function delta(d) { return d === 0 ? '=' : (d > 0 ? '+' : '−') + fmt(Math.abs(d)); }
  function start(S) { S.add('fade', line(WX, 34, WX, 178, C.dim, 2.5, ' stroke-dasharray="2 6"'), 0.4).wait(0.5); }
  function goal(S, x) { S.add('fade', line(x, 45, x, 173, C.g, 3, ' stroke-dasharray="5 7"'), 0.8); }
  function ways(p, bal) {
    var a = +p.a, b = +p.b, a2 = +p.a2, b2 = +p.b2, plus = p.op === '+', minus = p.op === '−' || p.op === '-', v = [a, b, a2, b2], i;
    if (!(plus || minus)) return null;
    for (i = 0; i < 4; i++) if (!whole(v[i]) || v[i] < 1 || v[i] > 99999) return null;
    if ((minus && (b >= a || b2 >= a2)) || b > 9999 || b2 > 9999) return null;
    if (bal && (a === a2 || (plus ? a + b !== a2 + b2 : a - b !== a2 - b2))) return null;
    var S = new Scene(), len = wayLen(a, a2, b, b2), x1, x2, da = a2 - a, db = b2 - b, small = Math.abs(da) <= 1000, ay = 125, by = 183, tw, lx, aw = fmt(a2).length * 9.8, ax;
    start(S);
    x1 = way(S, 0, len[0][0], len[0][1], plus, a, b);
    ax = WX + len[1][0] / 2;
    if (Math.abs(x1 - ax) < aw / 2 + 7) ax = x1 + 9 + aw / 2; // the golden line comes down here: the number stands beside it
    if (bal) { goal(S, x1); S.tick(0.3).wait(1.5); }
    // the bottom row; next to its numbers a small plate says how each differs from the number above it
    x2 = plus ? WX + len[1][0] + len[1][1] : WX + len[1][0] - len[1][1];
    lx = (WX + len[1][0] + x2) / 2;
    if (da !== 0 && (bal || small)) { // (no plate when the numbers are the same: a "=" here could be taken for the answer)
      tw = tagW(delta(da), 12);
      S.addAt(S.t + 1.1, 'pop', K.tag(ax + aw / 2 + 7 + tw / 2, ay, delta(da), LIGHT, 12), 0.3);
    }
    way(S, 1, len[1][0], len[1][1], plus, a2, bal ? null : b2, ax);
    if (bal) {
      tw = tagW(delta(db), 12);
      S.add('pop', K.tag(lx - 12 - 7 - tw / 2, by + 4, delta(db), LIGHT, 12), 0.3).tick().wait(1.2);
      S.add('pulse', K.ask(lx, by + 4, 12), 0.35);
      return S.done(1.2);
    }
    if (small && da !== 0 && Math.abs(da) === Math.abs(db)) {
      tw = tagW(delta(db), 12);
      S.add('pop', K.tag(lx - fmt(b2).length * 4.9 - 7 - tw / 2, by, delta(db), LIGHT, 12), 0.3).tick().wait(1.2);
    }
    goal(S, x1); S.tick(0.3).wait(1.3);
    S.add('pulse', K.ask(160, 212, 13), 0.35);
    return S.done(1.2);
  }
  // sides: a + b ◯ a2 + b2 (or minus): which way ends further? the golden line falls from the end of the upper way
  T.reg('sides', function (p) { return ways(p, false); });
  // balance: a + b = a2 + □: both ways end at the golden line, so the pink way of the lower row must make up the difference
  T.reg('balance', function (p) { return ways(p, true); });

  // ---------- which scene plays for an exercise of grades 1, 3 and 4 ----------
  T.ext(function (q, model, plain) {
    var k = q.ex.kind, f = q.fmt, t = plain(q.text || ''), m = model(q), mm, c, i;
    if (f === 'pairs' || f === 'order' || q.pack) return null;
    if (k === 'near' && m && m.pts) {
      if (m.q == null) return ['where', { nums: m.pts, big: /הכי גדול/.test(t) }];
      c = t.split(' → '); i = c.indexOf('?');
      return c.length === 3 && i >= 0 ? ['near', { pts: [m.pts[m.q] - i, m.pts[m.q] - i + 1, m.pts[m.q] - i + 2], qi: i }] : null;
    }
    if (k === 'frame' && m && m.t === 'frame') return ['frame', { a: m.a, b: m.b, op: m.op, form: /^10 − □/.test(t) ? 'sub' : 'add' }];
    if (k === 'coins' && m && m.t === 'coins') return ['coins', { a: m.a, b: m.b, op: m.op }];
    if (k === 'round' && m && m.t === 'rline') return ['round', { lo: m.lo, hi: m.hi, n: m.n }];
    if (k === 'blocks' && (mm = model(q, 'ptab')) && mm.n > 999) return ['expand', { n: mm.n }];
    if (k === 'ptab' && m && m.t === 'ptab' && m.n > 999) return ['bigtab', { n: m.n, hi: m.hi }];
    if (k === 'stack' && m && m.nums) return ['bigrank', { nums: m.nums, big: /הכי גדול/.test(t) }];
    if (k === 'bysteps' && (c = /^(\d+) \+ (\d+)/.exec(t))) { i = Math.floor(+c[2] / 100) * 100; return ['hops', { pts: i && i < +c[2] ? [+c[1], +c[1] + i, +c[1] + +c[2]] : [+c[1], +c[1] + +c[2]], ask: 'end' }]; }
    if (k === 'compare' && (c = /^(\d+) ([+−]) (\d+) ◯ (\d+) [+−] (\d+)$/.exec(t))) return ['sides', { a: +c[1], op: c[2], b: +c[3], a2: +c[4], b2: +c[5] }];
    if (k === 'balance' && (c = /^(\d+) ([+−]) (\d+) = (\d+) ([+−]) □$/.exec(t)) && c[2] === c[5]) return ['balance', { a: +c[1], op: c[2], b: +c[3], a2: +c[4], b2: c[2] === '+' ? +c[1] + +c[3] - +c[4] : +c[3] + +c[4] - +c[1] }];
    return null;
  });
})(typeof window !== 'undefined' ? window : this);
