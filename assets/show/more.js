// scenes of story problems and of English (registered with TrollShow.reg)
//
// story  {op, a, b, cmp, pic}: the story of the exercise card is ACTED OUT with its things (the emoji), and at the end it
//        turns into its exercise, written under the picture: a + b = ?  The choice of the operation is the whole lesson,
//        so the picture shows what happens (things join, things leave, two rows are compared, baskets, sharing in turns).
//        More than twenty things are drawn as packs of ten (a small card with the thing and ten dots) and single things.
//        No words and no final answer; null when the numbers are outside what the picture can hold.
// hear   {say, answer, html, fmt, steps}: English listening. Hear it again and see what it is: a speaker, the English
//        word written large, the picture of its meaning. The device reads the word twice (say).
(function (root) {
  'use strict';
  var T = root.TrollShow, K = T.K, C = K.C, n1 = K.n1;
  var TA = '#d9ecff', TB = '#ffe0ee', GREY = '#8a7fa3', SKIN = '#ffd7a6';
  var HAIR = [C.b, C.a, C.ok, C.g, '#8e5cff'];
  var EF = ' font-family="\'Segoe UI Emoji\',\'Apple Color Emoji\',\'Noto Color Emoji\',sans-serif"';

  // ---------- small drawings ----------
  // the thing of the story inside a cell of `cell` units (an emoji glyph is wider than its font size)
  function drawer(pic) {
    return function (x, y, cell) {
      var fs = Math.max(11, Math.min(26, Math.round(cell * 0.8)));
      return pic ? K.txt(x, y + 0.5, pic, fs, C.ink, { w: 400, more: EF }) : K.circle(x, y, n1(Math.min(13, cell * 0.4)), C.g, C.ink, 1.2);
    };
  }
  // a pack of ten: a small card with the thing and ten dots (two rows of five)
  var PW = 26, PH = 34;
  function pack(x, y, th, k) {
    k = k || 1;
    var o = K.rect(x - PW * k / 2, y - PH * k / 2, PW * k, PH * k, C.white, 6 * k, C.ink, 1.3) + th(x, y - 7 * k, 17 * k), i;
    for (i = 0; i < 10; i++) o += '<circle cx="' + n1(x + (-8.8 + (i % 5) * 4.4) * k) + '" cy="' + n1(y + (6.5 + Math.floor(i / 5) * 5) * k) + '" r="' + n1(1.7 * k) + '" fill="' + C.ink + '" opacity=".8"/>';
    return o;
  }
  function cross(x, y, r) { return K.line(x - r, y - r, x + r, y + r, C.b, 3) + K.line(x - r, y + r, x + r, y - r, C.b, 3); }
  // a number on a plate in the colour of its group
  function ntag(x, y, s, col, size) { return K.tag(x, y, s, col, size || 13); }
  // a troll: a round face with a tuft of hair
  function face(x, y, r, hair) {
    return '<path d="M' + n1(x - r * 0.85) + ',' + n1(y - r * 0.4) + ' Q' + n1(x - r * 1.05) + ',' + n1(y - r * 1.9) + ' ' + n1(x) + ',' + n1(y - r * 2.2) + ' Q' + n1(x + r * 1.05) + ',' + n1(y - r * 1.9) + ' ' + n1(x + r * 0.85) + ',' + n1(y - r * 0.4) + ' Z" fill="' + hair + '" stroke="' + C.ink + '" stroke-width="1.3" stroke-linejoin="round"/>' +
      K.circle(x, y, r, SKIN, C.ink, 1.5) +
      K.circle(x - r * 0.36, y - r * 0.12, n1(r * 0.15), C.ink, 'none', 0) + K.circle(x + r * 0.36, y - r * 0.12, n1(r * 0.15), C.ink, 'none', 0) +
      '<path d="M' + n1(x - r * 0.4) + ',' + n1(y + r * 0.3) + ' Q' + n1(x) + ',' + n1(y + r * 0.78) + ' ' + n1(x + r * 0.4) + ',' + n1(y + r * 0.3) + '" fill="none" stroke="' + C.ink + '" stroke-width="1.3" stroke-linecap="round"/>';
  }
  // a basket: a body and a handle; (x, y) is the top left corner of the body
  function basket(x, y, w, h, fill) {
    return '<path d="M' + n1(x + w * 0.22) + ',' + n1(y + 1) + ' Q' + n1(x + w / 2) + ',' + n1(y - 17) + ' ' + n1(x + w * 0.78) + ',' + n1(y + 1) + '" fill="none" stroke="' + C.ink + '" stroke-width="2.2" stroke-linecap="round"/>' +
      K.rect(x, y, w, h, fill || TA, 7, C.ink, 1.5);
  }
  function plate(x, y, w, h) { return K.rect(x, y, w, h, C.white, 9, C.ink, 1.5); }
  function frame(x, y, w, h, fill, dash) { return K.rect(x, y, w, h, fill, 12, C.ink, 1.5, dash ? ' stroke-dasharray="5 4"' : ''); }
  function goldFrame(x, y, w, h, rx) { return K.rect(x, y, w, h, 'none', rx || 12, C.g, 3.5, ' pathLength="1"'); }

  // ---------- where the things stand ----------
  // n things as rows: the packs of ten first (when o.packed), the single things under them.
  // o: per (single things in a row), pper (packs in a row), s (the cell of a single thing), pp (the step of a pack),
  //    gap5 (a small gap after the fifth of a row), extra (free places kept after the single things)
  function lay(n, o) {
    var tens = o.packed ? Math.floor(n / 10) : 0, ones = n - tens * 10, slots = ones + (o.extra || 0), P = [], O = [], y = 0, w = 0, i, c, k = o.k || 1, pp = (o.pp || 29) * k, pw = PW * k, ph = PH * k;
    for (i = 0; i < tens; i++) P.push({ x: (i % o.pper) * pp + pw / 2, y: Math.floor(i / o.pper) * (ph + 4) + ph / 2 });
    if (tens) { w = (Math.min(tens, o.pper) - 1) * pp + pw; y = Math.ceil(tens / o.pper) * (ph + 4); }
    for (i = 0; i < slots; i++) { c = i % o.per; O.push({ x: c * o.s + o.s / 2 + (o.gap5 && c >= 5 ? o.gap5 : 0), y: y + Math.floor(i / o.per) * o.s + o.s / 2 }); }
    if (slots) { c = Math.min(slots, o.per); w = Math.max(w, c * o.s + (o.gap5 && c > 5 ? o.gap5 : 0)); y += Math.ceil(slots / o.per) * o.s; } else if (tens) y -= 4;
    return { P: P, O: O, w: w, h: y, s: o.s, ones: ones };
  }
  function shift(L, dx, dy) { L.P.concat(L.O).forEach(function (q) { q.x = n1(q.x + dx); q.y = n1(q.y + dy); }); return L; }
  // n containers (baskets, plates of the trolls) in one or two rows, each holding `per` things.
  // head: the room over the body of a container (the handle of a basket, the face of a troll)
  function boxes(n, per, top, bot, head) {
    var rows = n <= 5 ? 1 : 2, cols = Math.ceil(n / rows), gap = 4, bw = Math.min(100, (308 - (cols - 1) * gap) / cols), band = (bot - top - (rows - 1) * 4) / rows;
    var iw = bw - 4, ih = band - head - 6, c, p = 0, cc = 1, order = [], k0 = Math.ceil(Math.sqrt(per));
    for (c = k0; c <= per; c++) order.push(c);
    for (c = k0 - 1; c >= 1; c--) order.push(c);
    order.forEach(function (c) { var q = Math.min(rows === 1 ? 30 : 22, iw / c, ih / Math.ceil(per / c)); if (q > p + 0.01) { p = q; cc = c; } });
    var rn = Math.ceil(per / cc), bh = Math.max(28, rn * p + 6), list = [], i, j;
    bw = Math.min(bw, Math.max(46, cc * p + 12));
    for (i = 0; i < n; i++) {
      var r = Math.floor(i / cols), inRow = Math.min(cols, n - r * cols), tw = inRow * bw + (inRow - 1) * gap;
      var x = 160 - tw / 2 + (i % cols) * (bw + gap), y = top + r * (band + 4) + (band - head - bh) / 2 + head, pts = [];
      for (j = 0; j < per; j++) pts.push({ x: n1(x + bw / 2 + (j % cc - (cc - 1) / 2) * p), y: n1(y + bh / 2 + (Math.floor(j / cc) - (rn - 1) / 2) * p) });
      list.push({ x: n1(x), y: n1(y), w: n1(bw), h: n1(bh), pts: pts });
    }
    return { list: list, p: p };
  }

  // ---------- the exercise under the picture: a + b = ? ----------
  function eq(S, a, sign, b) {
    var fs = 28, cw = fs * 0.6, gap = 10, y = 205, toks = [[String(a), C.a], [sign, C.ink], [String(b), C.b], ['=', C.ink]], w = 30, i, x;
    toks.forEach(function (k) { k[2] = k[0].length * cw; w += k[2] + gap; });
    x = 160 - w / 2;
    S.add('pop', K.rect(x - 14, y - 20, w + 28, 40, C.white, 16, C.ink, 1.5), 0.3);
    for (i = 0; i < 4; i++) { S.addAt(S.t + 0.2 + i * 0.3, 'pop', K.txt(x + toks[i][2] / 2, y + 1, toks[i][0], fs, toks[i][1]), 0.3); x += toks[i][2] + gap; }
    S.addAt(S.t + 1.4, 'pulse', K.ask(x + 15, y, 14), 0.35);
    S.tick(1.4).wait(1.6);
  }

  // ---------- there were a, b more were added ----------
  function plus(S, a, b, th) {
    var packed = a > 20 || b > 20, mt = Math.floor(Math.max(a, b) / 10), k = mt <= 3 ? 1.45 : mt <= 6 ? 1.25 : 1;
    var s = packed ? (k > 1.3 ? 22 : k > 1 ? 19 : 17) : Math.max(a, b) > 10 ? 23 : 25, o = { packed: packed, per: 5, pper: k > 1 ? 3 : 5, s: s, pp: 28, k: k };
    var Y = 24, Hh = 146, Wd = 146, XA = 8, XB = 166, LA = lay(a, o), LB = lay(b, o), t = S.t, d, i, gb = '', tj;
    shift(LA, XA + (Wd - LA.w) / 2, Y + 4 + (Hh - 4 - LA.h) / 2); shift(LB, XB + (Wd - LB.w) / 2, Y + 4 + (Hh - 4 - LB.h) / 2);
    var ga = [K.at(t, 'pop', frame(XA, Y, Wd, Hh, TA), 0.35)];
    d = 0; LA.P.map(function (q) { return pack(q.x, q.y, th, k); }).concat(LA.O.map(function (q) { return th(q.x, q.y, s); })).forEach(function (x, i, all) { d = Math.min(0.1, 0.9 / all.length); ga.push(K.at(t + 0.25 + i * d, 'pop', x, 0.3)); d = d * all.length; });
    ga.push(K.at(t + 0.3, 'pop', ntag(XA + Wd / 2, Y, a, C.a, 14), 0.3));
    S.mark(a, 'a').tick(0.2).wait(0.25 + d + 1.1);
    // the second group arrives from the side, already complete
    gb = frame(XB, Y, Wd, Hh, TB) + LB.P.map(function (q) { return pack(q.x, q.y, th, k); }).join('') + LB.O.map(function (q) { return th(q.x, q.y, s); }).join('') + ntag(XB + Wd / 2, Y, b, C.b, 14);
    var tb = S.t; S.mark(b, 'b').tick(0.7).wait(1.9);
    // the two come together: one big group
    tj = S.t;
    S.raw(K.travel(ga.join(''), [{ t: tj, d: 0.5, dx: 4 }]));
    S.raw(K.at(tb, 'from', K.travel(gb, [{ t: tj, d: 0.5, dx: -4 }]), 0.8, '--fx:90px;'));
    S.addAt(tj + 0.3, 'draw', goldFrame(4, 7, 312, 168, 16), 0.8);
    S.tick(0.5).wait(1.4);
    eq(S, a, '+', b);
    return S.done(0.8);
  }

  // ---------- there were a, b were taken ----------
  function takeAway(S, a, b, th) {
    var packed = a > 20, ta = packed ? Math.floor(a / 10) : 0, oa = a - ta * 10, tb = packed ? Math.floor(b / 10) : 0, ob = b - tb * 10, open = packed && ob > oa;
    var slots = oa + (open ? 10 : 0), s = packed ? Math.min(17, 252 / Math.max(1, slots, ob)) : 24;
    var o = { packed: packed, per: packed ? 30 : 10, pper: 9, s: s, pp: 27.5, gap5: packed ? 0 : 8 };
    var X = 8, Wd = 304, Y1 = 14, Y2 = 96, Hh = 72, CX = 56, i;
    o.extra = open ? 10 : 0;
    var LA = shift(lay(a, o), CX, 0), LB; o.extra = 0; LB = shift(lay(b, o), CX, 0);
    shift(LA, 0, Y1 + (Hh - LA.h) / 2); shift(LB, 0, Y2 + (Hh - LB.h) / 2);
    // the moments
    var nIn = LA.P.length + oa, st = Math.min(0.1, 0.9 / Math.max(1, nIn)), t0 = S.t + 0.25, tOpen = n1(t0 + nIn * st + 0.9), tZone = open ? n1(tOpen + 1.3) : tOpen;
    var nOut = tb + ob, cs = Math.min(0.12, 0.7 / Math.max(1, nOut)), tX = n1(tZone + 0.5), tGo = n1(tX + nOut * cs + 0.6);
    S.add('pop', frame(X, Y1, Wd, Hh, TA), 0.35).addAt(S.t + 0.3, 'pop', ntag(X + 22, Y1 + Hh / 2, a, C.a, 14), 0.3).mark(a, 'a').tick(0.2);
    S.addAt(tZone, 'fade', frame(X, Y2, Wd, Hh, TB, true), 0.4).addAt(tZone + 0.1, 'pop', ntag(X + 22, Y2 + Hh / 2, b, C.b, 14), 0.3);
    S.marks.push({ s: String(b), c: 'b', t: tZone }); S.ticks.push(tZone, tGo);
    // every thing: when it comes, and (for the ones that are taken) its cross and its way down
    var k = 0, x = 0;
    function one(q, inner, tIn, target, r) {
      if (target) { inner = K.travel(inner + K.at(tGo, 'fade', K.rect(q.x - r * 1.5, q.y - r * (r > 8 ? 2 : 1.5), r * 3, r * (r > 8 ? 4 : 3), TB, 5, 'none', 0, ' fill-opacity=".55"'), 0.8) + K.at(tX + x * cs, 'pop', cross(q.x, q.y, r), 0.25), [{ t: tGo, d: 0.8, dx: target.x - q.x, dy: target.y - q.y }]); x++; }
      S.addAt(tIn, 'pop', inner, 0.3);
    }
    var keepP = ta - (open ? 1 : 0) - tb;                      // packs that stay
    for (i = 0; i < ta; i++) {
      if (open && i === ta - 1) { S.addAt(t0 + k++ * st, 'pop', K.at(tOpen, 'out', pack(LA.P[i].x, LA.P[i].y, th), 0.4), 0.3); continue; }
      one(LA.P[i], pack(LA.P[i].x, LA.P[i].y, th), t0 + k++ * st, i >= keepP ? LB.P[i - keepP] : null, 9);
    }
    var keepO = slots - ob;                                    // single things that stay
    for (i = 0; i < slots; i++) one(LA.O[i], th(LA.O[i].x, LA.O[i].y, s), i < oa ? t0 + k++ * st : tOpen + 0.3 + (i - oa) * 0.06, i >= keepO ? LB.O[i - keepO] : null, Math.min(7, s * 0.36));
    if (open) S.ticks.push(n1(tOpen + 0.3));
    S.t = n1(tGo + 1.5);
    eq(S, a, '−', b);
    return S.done(0.8);
  }

  // ---------- one has a, the other has b: how many more ----------
  function compare(S, a, b, th) {
    if (a <= b) return null;
    var X0 = 48, YA = 44, YB = 112, i, t, bars = a > 20, u, p, half, xb, xa, by;
    S.add('pop', face(22, YA - 5, 9, C.a), 0.3).addAt(S.t + 0.15, 'pop', ntag(22, YA + 17, a, C.a, 12), 0.3).mark(a, 'a').tick(0.1);
    if (bars) { // long rows: every cell of the strip is ten things, the rest is the short end
      u = Math.min(5, 262 / a); half = 14;
      t = strip(S, X0, YA, a, u, half, TA, th, S.t + 0.2);
    } else {
      p = Math.min(24, 264 / a); half = Math.max(8, Math.min(11, p / 2));
      for (i = 0; i < a; i++) S.addAt(S.t + 0.2 + i * Math.min(0.1, 1 / a), 'pop', th(X0 + p / 2 + i * p, YA, p), 0.3);
      t = a * Math.min(0.1, 1 / a);
    }
    S.wait(0.2 + t + 0.9);
    S.add('pop', face(22, YB - 5, 9, C.b), 0.3).addAt(S.t + 0.15, 'pop', ntag(22, YB + 17, b, C.b, 12), 0.3).mark(b, 'b').tick(0.1);
    if (bars) t = strip(S, X0, YB, b, u, half, TB, th, S.t + 0.2);
    else { for (i = 0; i < b; i++) S.addAt(S.t + 0.2 + i * Math.min(0.1, 1 / a), 'pop', th(X0 + p / 2 + i * p, YB, p), 0.3); t = b * Math.min(0.1, 1 / a); }
    S.wait(0.2 + t + 0.9);
    // one against one, up to the end of the shorter row
    if (bars) {
      var tens = Math.floor(b / 10);
      for (i = 0; i < tens; i++) S.addAt(S.t + i * 0.1, 'draw', K.line(X0 + (i + 0.5) * 10 * u, YA + half + 2, X0 + (i + 0.5) * 10 * u, YB - half - 2, GREY, 1.6, ' pathLength="1"'), 0.35);
      S.wait(tens * 0.1 + 0.2);
      xb = X0 + b * u; xa = X0 + a * u;
      S.add('draw', K.line(xb, YB + half + 5, xb, YA - half - 5, C.b, 2.5, ' pathLength="1"'), 0.6).tick(0.5).wait(0.9);
      S.add('fade', K.rect(xb, YA - half, xa - xb, half * 2, C.g, 3, C.ink, 1.5, ' fill-opacity=".38"'), 0.4);
    } else {
      t = Math.min(0.14, 1.4 / b);
      for (i = 0; i < b; i++) { S.addAt(S.t + i * t, 'draw', K.line(X0 + p / 2 + i * p, YA + half + 2, X0 + p / 2 + i * p, YB - half - 2, GREY, 1.6, ' pathLength="1"'), 0.35); if (b <= 10) S.ticks.push(n1(S.t + i * t + 0.3)); }
      S.wait(b * t + 0.6);
      xb = X0 + b * p + 2; xa = X0 + a * p - 2;
    }
    // the part that has no partner
    by = YA + half + 6;
    var mid = Math.max(Math.min((xa + xb) / 2, 304), bars ? xb + 16 : X0 + (b - 0.5) * p + 15);
    S.add('draw', '<path pathLength="1" d="M' + n1(xb) + ',' + by + ' V' + (by + 7) + ' H' + n1(xa) + ' V' + by + '" fill="none" stroke="' + C.g + '" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>', 0.6);
    S.addAt(S.t + 0.4, 'pulse', K.ask(Math.min(mid, 304), by + 24, 12), 0.35).tick(0.4).wait(1.3);
    eq(S, a, '−', b);
    return S.done(0.8);
  }
  // a strip of n things: cells of ten (each with the thing in it) and the rest, 1 thing = u units long
  function strip(S, x, y, n, u, half, fill, th, t0) {
    var tens = Math.floor(n / 10), rest = n - tens * 10, i, j, st = Math.min(0.12, 0.9 / Math.max(1, tens + 1)), o;
    for (i = 0; i < tens; i++) S.addAt(t0 + i * st, 'pop', K.rect(x + i * 10 * u, y - half, 10 * u, half * 2, fill, 4, C.ink, 1.5) + th(x + (i + 0.5) * 10 * u, y, Math.min(22, 10 * u - 4)), 0.3);
    if (rest) {
      o = K.rect(x + tens * 10 * u, y - half, rest * u, half * 2, fill, Math.min(4, rest * u / 2), C.ink, 1.5);
      if (u >= 2.4) for (j = 1; j < rest; j++) o += K.line(x + (tens * 10 + j) * u, y - half + 3, x + (tens * 10 + j) * u, y + half - 3, C.ink, 0.6);
      S.addAt(t0 + tens * st, 'pop', o, 0.3);
    }
    return (tens + 1) * st;
  }

  // ---------- a baskets, b things in every basket ----------
  function times(S, a, b, th) {
    var B = boxes(a, b, 30, 178, 12), L = B.list, i, st = a > 5 ? 0.12 : 0.2, beat = a > 5 ? 0.4 : 0.6, f = L[0];
    S.add('pop', ntag(22, 14, a, C.a, 13) + basket(40, 8, 24, 13, TA), 0.3).mark(a, 'a');
    for (i = 0; i < a; i++) S.addAt(S.t + 0.15 + i * st, 'pop', basket(L[i].x, L[i].y, L[i].w, L[i].h, TA), 0.3);
    S.tick(0.15).wait(0.15 + a * st + 0.8);
    S.mark(b, 'b');
    for (i = 0; i < a; i++) {
      S.add('pop', L[i].pts.map(function (q) { return th(q.x, q.y, B.p); }).join(''), 0.35).tick();
      if (i === 0) S.addAt(S.t + 0.2, 'pop', ntag(f.x + f.w - 7, f.y - 3, b, C.b, 11), 0.3);
      S.wait(beat);
    }
    S.wait(0.7);
    eq(S, a, '×', b);
    return S.done(0.8);
  }

  // ---------- a things are shared between b trolls ----------
  function divide(S, a, b, th) {
    var q = a / b; if (b < 2 || q !== Math.floor(q) || q > 10) return null;
    var B = boxes(b, q, 34, 178, 20), L = B.list, i, j, r, HX = 150, HY = 16, m = Math.min(a, 7), f = L[0];
    // the heap
    S.add('pop', K.rect(HX - m * 5 - 8, HY - 11, m * 10 + 16, 22, C.white, 11, C.ink, 1.5) + ntag(HX - m * 5 - 26, HY, a, C.a, 13), 0.3).mark(a, 'a').tick();
    var dt = Math.min(0.25, 3.4 / a), tDeal = n1(S.t + 0.9 + 0.2 + b * 0.08 + 0.8), total = a * dt;
    for (i = 0; i < m; i++) S.addAt(S.t + 0.1 + i * 0.05, 'pop', K.at(tDeal + total * (m - i) / m - 0.1, 'out', th(HX - (m - 1) * 5 + i * 10, HY, 20), 0.2), 0.3);
    S.wait(0.9);
    // the trolls, each with a plate
    S.add('pop', ntag(268, HY, b, C.b, 13) + face(296, HY + 3, 7, HAIR[0]), 0.3).mark(b, 'b');
    for (i = 0; i < b; i++) S.addAt(S.t + 0.2 + i * 0.08, 'pop', plate(L[i].x, L[i].y, L[i].w, L[i].h) + face(L[i].x + L[i].w / 2, L[i].y - 5, 8, HAIR[i % HAIR.length]), 0.3);
    S.tick(0.2);
    // dealing in turns: one to every troll, then one more to every troll...
    for (r = 0; r < q; r++) for (j = 0; j < b; j++) {
      var p = L[j].pts[r], t = tDeal + (r * b + j) * dt;
      S.addAt(t, 'from', th(p.x, p.y, B.p), Math.max(0.3, Math.min(0.45, dt * 1.6)), '--fx:' + n1(HX - p.x) + 'px;--fy:' + n1(HY - p.y) + 'px;');
      if (a <= 12 || j === 0) S.ticks.push(n1(t + 0.3));
    }
    S.t = n1(tDeal + total + 0.6);
    // the share of one troll
    S.add('draw', goldFrame(f.x - 2, f.y - 2, f.w + 4, f.h + 4, 10), 0.7).addAt(S.t + 0.5, 'pulse', K.ask(f.x + f.w - 6, f.y - 5, 10), 0.35).tick(0.5).wait(1.1);
    eq(S, a, ':', b);
    return S.done(0.8);
  }

  T.reg('story', function (p) {
    var a = +p.a, b = +p.b, op = p.op, th = drawer(p.pic), S = new K.Scene();
    if (a !== Math.floor(a) || b !== Math.floor(b) || a < 1 || b < 1 || a > 100 || b > 99) return null;
    if (op === '+') return a > 99 || a + b > 198 ? null : plus(S, a, b, th);
    if (op === '−' || op === '-') return a > 99 || b > a ? null : p.cmp ? compare(S, a, b, th) : takeAway(S, a, b, th);
    if (op === '×') return a > 10 || b > 10 ? null : times(S, a, b, th);
    if (op === ':') return divide(S, a, b, th);
    return null;
  });

  // ---------- English: hear it again and see what it is ----------
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  var HEB = /[֐-׿יִ-ﭏ]/;
  // a picture given as svg markup, placed with its centre at (cx, cy) inside mw x mh
  function embed(html, cx, cy, mw, mh) {
    var m = /^\s*<svg\b([^>]*)>/.exec(String(html || '')); if (!m) return null;
    var att = m[1], vb = /viewBox="\s*[-\d.]+[ ,]+[-\d.]+[ ,]+([\d.]+)[ ,]+([\d.]+)\s*"/.exec(att), w = /\swidth="([\d.]+)"/.exec(att), h = /\sheight="([\d.]+)"/.exec(att);
    var iw = vb ? +vb[1] : w ? +w[1] : 0, ih = vb ? +vb[2] : h ? +h[1] : 0, k, ww, hh;
    if (!iw || !ih) return null;
    k = Math.min(mw / iw, mh / ih); ww = iw * k; hh = ih * k;
    if (vb) return { s: '<svg x="' + n1(cx - ww / 2) + '" y="' + n1(cy - hh / 2) + '" width="' + n1(ww) + '" height="' + n1(hh) + '"' + att.replace(/\s(width|height|x|y)="[^"]*"/g, '') + '>' + html.slice(m[0].length), w: ww, h: hh };
    return { s: '<g transform="translate(' + n1(cx - ww / 2) + ',' + n1(cy - hh / 2) + ') scale(' + Math.round(k * 1000) / 1000 + ')">' + html + '</g>', w: ww, h: hh };
  }
  // a picture written as text (an emoji, a digit, a row of emoji): the English letters of the step are left out
  function glyphs(text) {
    var s = String(text || '').replace(/[A-Za-z'’.,!?]/g, '').replace(/\s+/g, ' ').replace(/^ | $/g, '');
    if (!s || HEB.test(s)) return null;
    return s;
  }
  function bigText(s, cx, cy, mw, mh) {
    var parts = /‍/.test(s) ? [s] : (s.replace(/[️ ]/g, '').match(/[\uD800-\uDBFF][\uDC00-\uDFFF]|[\s\S]/g) || [s]);
    var digits = /^[\d ]+$/.test(s), per = digits ? parts.length : parts.length > 5 ? Math.ceil(parts.length / 2) : parts.length, rows = Math.ceil(parts.length / per);
    var fs = Math.floor(Math.min(digits ? 72 : 64, mw / (per * (digits ? 0.62 : 1.35)), mh / (rows * 1.3))), o = '', r;
    for (r = 0; r < rows; r++) o += K.txt(cx, cy + (r - (rows - 1) / 2) * fs * 1.3, parts.slice(r * per, (r + 1) * per).join(''), fs, C.ink, digits ? null : { w: 400, more: EF });
    return o;
  }
  function stepPic(st) { return st && st.m ? (st.m.t === 'html' && /^\s*<svg\b/.test(st.m.html || '') ? { html: st.m.html } : st.m.t === 'big' && glyphs(st.m.text) ? { text: glyphs(st.m.text) } : null) : null; }
  // the picture of what was heard
  function hearPic(p) {
    var st = p.steps || [], i, x;
    if (p.html && /^\s*<svg\b/.test(p.html)) return { html: p.html };
    if (p.answer === 'no') return stepPic(st[1]);             // the first step shows the picture of the card, the second one what was asked
    if (p.answer === 'yes') return stepPic(st[0]);
    for (i = 0; i < st.length; i++) if ((x = stepPic(st[i]))) return x;
    return null;
  }
  function speaker(x, y, k) {
    return '<g transform="translate(' + n1(x) + ',' + n1(y) + ') scale(' + k + ')"><path d="M-14,-6 H-6 L5,-15 V15 L-6,6 H-14 Z" fill="' + C.a + '" stroke="' + C.ink + '" stroke-width="2" stroke-linejoin="round"/></g>';
  }
  function waves(x, y, k, t, stay) {
    var w = ['M11,-7 Q16,0 11,7', 'M17,-12 Q25,0 17,12', 'M23,-17 Q34,0 23,17'], o = '';
    w.forEach(function (d, i) { o += K.at(t + i * 0.15, 'pop', '<g transform="translate(' + n1(x) + ',' + n1(y) + ') scale(' + k + ')"><path d="' + d + '" fill="none" stroke="' + C.b + '" stroke-width="2.6" stroke-linecap="round"/></g>', 0.25); });
    return stay ? o : K.at(t + 1.3, 'out', o, 0.3);
  }
  // the word on one or two lines, as large as fits into mw (0.7 of the size for a letter: room for a wide bold font)
  function word(text, cx, cy, mw, max) {
    var s = String(text), lines = [s], i, best = -1;
    if (s.length > 16) { for (i = 1; i < s.length - 1; i++) if (s.charAt(i) === ' ' && (best < 0 || Math.abs(i - s.length / 2) < Math.abs(best - s.length / 2))) best = i; if (best > 0) lines = [s.slice(0, best), s.slice(best + 1)]; }
    var len = Math.max(lines[0].length, lines[1] ? lines[1].length : 0), fs = Math.max(12, Math.floor(Math.min(max, mw / (len * 0.7)))), o = '';
    lines.forEach(function (l, i) { o += K.txt(cx, cy + (i - (lines.length - 1) / 2) * fs * 1.15, esc(l), fs, C.ink); });
    return { s: o, fs: fs, w: len * fs * 0.7, h: lines.length * fs * 1.15 };
  }
  T.reg('hear', function (p) {
    var say = String(p.say == null ? '' : p.say).replace(/\s+/g, ' ').replace(/^ | $/g, ''), S = new K.Scene();
    if (!say || HEB.test(say)) return null;
    var pic = hearPic(p), words = say.split(' ').length, talk = Math.min(3, 1.3 + words * 0.3), row = pic && say.length <= 8, W, P, sx, sy, sk, px, py, ex, ey, t1, t2;
    if (!pic) { sx = 150; sy = 62; sk = 2; W = word(say, 160, 150, 296, 52); }
    else if (row) { sx = 66; sy = 62; sk = 1.5; W = word(say, 76, 128, 134, 40); px = 246; py = 112; ex = 163; ey = 128; }
    else { sx = 30; sy = 38; sk = 1.3; W = word(say, 190, 38, 216, 32); px = 160; py = 152; ex = 160; ey = 86; }
    if (pic) {
      P = pic.html ? embed(pic.html, px, py, row ? 128 : 170, row ? 120 : 100) : { s: bigText(pic.text, px, py, row ? 128 : 220, row ? 120 : 100) };
      if (!P) pic = null;
    }
    S.add('pop', speaker(sx, sy, sk), 0.35).wait(0.5);
    t1 = S.t; S.say(say).tick().wait(0.2 + talk);
    if (pic) {
      S.add('pop', K.txt(ex, ey, '=', 30, C.ink), 0.3).wait(0.3);
      S.add('pop', P.s, 0.5).tick().wait(1.5);
    }
    t2 = S.t; S.say(say).wait(talk);
    S.raw(waves(sx, sy, sk, t1, false) + waves(sx, sy, sk, t2, true));
    S.addAt(t1 + 0.1, 'pop', K.at(t2, 'hop', W.s, 0.6, '--hy:-9px;'), 0.45);
    return S.done(0.6);
  });
})(typeof window !== 'undefined' ? window : this);
