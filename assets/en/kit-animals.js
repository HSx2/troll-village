// The 2D illustration kit of the English learning pages: animals. Needs kit.js; every object is drawn by the rules written there.
EnKit.ext('animals', function (T) {
  'use strict';
  var add = T.add, p = T.p, e = T.e, ci = T.ci, r = T.r, ln = T.ln, hl = T.hl, sd = T.sd, ey = T.ey, bl = T.bl, sm = T.sm, puff = T.puff, tone = T.tone, ol = T.ol, G = T.G, def = T.def, n1 = T.n1, g = T.g, wheel = T.wheel, face = T.face, leaf = T.leaf, tl = T.tl, C = T.C, COL = T.COL,
    INK = C.INK, DEEP = C.DEEP, RED = C.RED, ORG = C.ORG, YEL = C.YEL, GRN = C.GRN, DGR = C.DGR, BLU = C.BLU, SKY = C.SKY, PUR = C.PUR, PNK = C.PNK, BRN = C.BRN, DBR = C.DBR, TAN = C.TAN, CRM = C.CRM, WHT = C.WHT, GRY = C.GRY, DRK = C.DRK;
  // four legs, seen from the side, the head to the left. q: c body, bx by bw bh, lw leg width, lc leg colour, hoof, + the parts as markup
  function quad(q) {
    var legY = q.by + q.bh * .5, lh = 91 - legY, lw = q.lw || 7, lc = q.lc || q.c, far = tone(lc, -.2), s = sd(q.bx - 2, q.bw + 6);
    function leg(x, c) { return r(n1(x - lw / 2), n1(legY), lw, n1(lh), lw / 2.2, c, { f: c === far ? far : null }) + (q.hoof ? r(n1(x - lw / 2), 86, lw, 5, 2, q.hoof, { f: q.hoof, s: ol(q.hoof), w: 1.6 }) : ''); }
    s += leg(q.bx - q.bw * .34, far) + leg(q.bx + q.bw * .4, far) + (q.tail || '');
    s += e(q.bx, q.by, q.bw, q.bh, q.c) + (q.on || '');
    s += leg(q.bx - q.bw * .66, lc) + leg(q.bx + q.bw * .7, lc);
    return s + hl(n1(q.bx - q.bw * .3), n1(q.by - q.bh * .5), n1(q.bw * .36), n1(q.bh * .22), -12, .4) + (q.head || '');
  }
  add('cow', 'animals', function () {
    var K = { f: DRK, n: 1 };
    return quad({ c: WHT, bx: 58, by: 58, bw: 28, bh: 19, lw: 7.5, hoof: DRK,
      tail: ln('M85,52 q9,4 6,20', ol(WHT), 3) + e(91, 74, 3.4, 4.6, DRK, { f: DRK, n: 1 }),
      on: e(66, 51, 10, 7.5, DRK, K) + e(47, 66, 6.5, 5, DRK, K) + e(78, 64, 4.5, 5, DRK, K) + e(62, 77, 7, 4.5, PNK, { w: 2 }),
      head: e(11, 37, 6.5, 4.2, WHT, { t: 'rotate(-28 11 37)' }) + e(41, 35, 6.5, 4.2, WHT, { t: 'rotate(28 41 35)' }) + p('M17,31 q-3,-9 3,-11 q3,5 2,11 z', CRM, { w: 2 }) + p('M35,30 q3,-9 -3,-11 q-3,5 -2,11 z', CRM, { w: 2 }) +
        e(26, 44, 15.5, 14.5, WHT) + p('M30,31 q11,1 11,13 q-8,3 -12,-4 z', DRK, K) + e(25, 55, 12.5, 8, PNK, { w: 2.2 }) + ci(20.5, 55, 1.5, DRK, K) + ci(29.5, 55, 1.5, DRK, K) + ey(19.5, 43) + ey(32.5, 43) + hl(20, 35, 5, 2.6, -20, .6) });
  });
  add('horse', 'animals', function () {
    var C = '#c98345', M = '#5e3a22', L = tone(C, .38);
    return quad({ c: C, bx: 61, by: 58, bw: 26, bh: 15.5, lw: 6.6, hoof: M,
      tail: p('M84,50 C96,48 99,66 93,84 C89,86 86,84 87,80 C89,70 86,62 81,57 Z', M),
      head: p('M35,64 C30,52 28,42 30,32 C36,22 48,24 50,32 C54,40 56,48 56,56 Z', C) +
        p('M38,17 C48,15 55,23 53,31 C58,35 60,42 57,48 C60,52 59,58 56,60 L49,54 C50,46 47,38 43,32 C43,26 40,23 36,24 Z', M) +
        p('M31,22 L31,9 L40,19 Z', C) + p('M33,19 L33,14 L36.5,18.5 Z', L, { f: tone(C, -.25), n: 1 }) +
        e(25, 34, 15.5, 11.5, C, { t: 'rotate(-28 25 34)' }) + e(13.5, 41, 8.4, 7.4, L, { t: 'rotate(-28 13.5 41)', w: 2.2 }) + e(10.5, 41.5, 1.4, 2, M, { f: M, n: 1 }) + ln('M12,46.5 q4,2.6 8,-.4', M, 1.8) +
        p('M27,17 C35,16 39,23 36,31 C32,29 28,24 27,17 Z', M, { w: 2 }) + ey(28, 31.5, 3.2) + bl(23, 40, 3.4) + hl(22, 27, 5, 2.2, -28, .45) });
  });
  add('sheep', 'animals', function () {
    var W = '#fff8ec', F = '#5d4c5a', s = sd(54, 32);
    s += r(40, 68, 6.5, 22, 3, F, { f: tone(F, -.25) }) + r(64, 68, 6.5, 22, 3, F, { f: tone(F, -.25) });
    s += puff([[40, 52, 13], [56, 46, 14], [72, 50, 13], [80, 62, 11], [66, 68, 13], [48, 68, 13], [36, 64, 10]], W, { s: '#a99aa8' });
    s += '<ellipse cx="60" cy="70" rx="24" ry="8" fill="#cbb9c6" opacity=".55"/>' + hl(50, 44, 9, 4.5, -14, .9);
    s += r(32, 70, 6.5, 21, 3, F) + r(74, 70, 6.5, 21, 3, F);
    s += e(12, 40, 6, 3.6, F, { t: 'rotate(-20 12 40)' }) + e(38, 38, 6, 3.6, F, { t: 'rotate(20 38 38)' }) + e(25, 46, 12.5, 13.5, F) + puff([[19, 33, 6], [27, 31, 6.5], [33, 35, 5]], W, { s: '#a99aa8' });
    return s + '<circle cx="20" cy="45" r="3.6" fill="#fff"/><circle cx="31" cy="45" r="3.6" fill="#fff"/>' + ey(20.5, 45.5, 2) + ey(31.5, 45.5, 2) + sm(25.5, 52.5, 3, '#fff');
  });
  add('pig', 'animals', function () {
    var C = '#ff9fbb', D = '#f0738f';
    return quad({ c: C, bx: 58, by: 60, bw: 27, bh: 19, lw: 7.5, hoof: D,
      tail: ln('M84,54 q9,-6 5,-12 q-6,-3 -6,4 q2,5 9,2', ol(C), 2.8),
      head: p('M14,34 L13,21 L25,30 Z', C) + p('M34,29 L45,20 L45,34 Z', C) + ci(28, 46, 17, C) + e(24, 52, 9.5, 7, D, { w: 2.2 }) + e(20.5, 52, 1.6, 2.4, ol(D), { f: ol(D), n: 1 }) + e(27.5, 52, 1.6, 2.4, ol(D), { f: ol(D), n: 1 }) + ey(19, 41) + ey(34, 41) + bl(39, 50, 4) + hl(20, 34, 5, 2.6, -24, .55) });
  });
  add('dog', 'animals', function () {
    var C = '#e9b267', D = '#9a5b2c';
    return quad({ c: C, bx: 60, by: 60, bw: 24, bh: 14, lw: 6.6,
      tail: p('M82,54 C92,48 94,36 90,32 C86,40 82,46 78,50 Z', C),
      on: r(36, 50, 7, 15, 3, RED, { t: 'rotate(18 40 57)', w: 2 }),
      head: ci(27, 40, 16.5, C) + p('M12,32 C4,36 4,52 9,57 C15,52 17,42 17,34 Z', D) + p('M40,30 C49,33 50,48 46,55 C40,50 37,42 37,34 Z', D) +
        e(23, 48, 10, 7.5, tone(C, .45), { w: 2 }) + e(22, 44.5, 4, 3, INK, { f: INK, n: 1 }) + p('M19,52 q4,7 8,0 z', '#ff6f91', { w: 1.6 }) + ey(19, 36.5) + ey(33, 36.5) + hl(20, 29, 5, 2.4, -22, .5) });
  });
  add('cat', 'animals', function () {
    var C = '#f8a640', D = '#d9782a', s = sd(52, 26);
    s += p('M70,84 C92,84 94,58 82,52 C78,50 76,56 80,60 C86,66 82,76 70,76 Z', C);
    s += p('M30,90 C24,70 30,52 50,52 C70,52 76,70 70,90 Z', C) + e(50, 78, 10, 12, WHT, { f: '#fff5e6', n: 1 });
    s += e(38, 89, 7, 4, C, { w: 2 }) + e(60, 89, 7, 4, C, { w: 2 });
    s += p('M27,28 L26,10 L42,20 Z', C) + p('M73,28 L74,10 L58,20 Z', C) + p('M30,22 L30,15 L37,20 Z', PNK, { f: PNK, n: 1 }) + p('M70,22 L70,15 L63,20 Z', PNK, { f: PNK, n: 1 });
    s += e(50, 37, 24, 20, C) + ln('M44,19 l1,7 M50,18 v8 M56,19 l-1,7', D, 2.6) + e(50, 45, 9, 6.5, WHT, { f: '#fff5e6', n: 1 }) + p('M47,41 h6 l-3,3.6 z', '#ff6f91', { w: 1.4 }) + ln('M50,45 v2.4 M45.5,48 q2.3,2.4 4.5,-.6 q2.2,3 4.5,.6', INK, 1.8);
    return s + ey(40, 35, 3) + ey(60, 35, 3) + ln('M31,43 l-9,-2 M31,47 l-9,2 M69,43 l9,-2 M69,47 l9,2', ol(C), 1.4) + bl(34, 43, 3.6) + bl(66, 43, 3.6) + hl(40, 24, 7, 3, -18, .5);
  });
  add('rabbit', 'animals', function () {
    var C = '#f3ece6', s = sd(52, 24);
    s += ci(74, 78, 7, WHT) + p('M30,90 C22,72 32,54 50,54 C68,54 78,72 70,90 Z', C) + e(38, 89, 8, 4.4, C, { w: 2 }) + e(62, 89, 8, 4.4, C, { w: 2 });
    s += e(40, 20, 6.5, 17, C, { t: 'rotate(-8 40 20)' }) + e(60, 20, 6.5, 17, C, { t: 'rotate(8 60 20)' }) + e(40, 21, 2.8, 11, PNK, { f: '#ffb3c8', n: 1, t: 'rotate(-8 40 21)' }) + e(60, 21, 2.8, 11, PNK, { f: '#ffb3c8', n: 1, t: 'rotate(8 60 21)' });
    s += e(50, 46, 20, 17, C) + ey(42, 44, 2.8) + ey(58, 44, 2.8) + p('M47.5,49 h5 l-2.5,3 z', '#ff6f91', { w: 1.2 }) + ln('M45.6,54.4 q2.2,2.2 4.4,-.8 q2.2,3 4.4,.8', INK, 1.7) + bl(37, 51, 3.6) + bl(63, 51, 3.6);
    return s + hl(43, 36, 6, 2.6, -18, .7);
  });
  // a bird: the body, a wing, the head, a beak, two legs. q: c, belly, beak, comb markup, big (0..1)
  function bird(q) {
    var s = sd(52, 22) + ln('M46,78 v11 m-4,1.5 h8 M58,78 v11 m-4,1.5 h8', q.leg || ORG, 2.6);
    s += (q.tail || p('M74,56 L92,46 L86,66 Z', q.c)) + p('M24,62 C24,44 44,38 60,42 C78,46 84,62 74,72 C62,84 28,82 24,62 Z', q.c);
    if (q.belly) s += e(44, 68, 14, 9, q.belly, { f: q.belly, n: 1 });
    s += p('M46,56 C58,50 72,56 72,64 C62,72 50,68 46,56 Z', q.wing || tone(q.c, -.14), { w: 2 }) + (q.comb || '');
    s += ci(32, 38, 14.5, q.c) + p(q.bk || 'M20,38 L5,42 L20,46 Z', q.beak || ORG, { w: 2 }) + ey(28, 35, 2.8) + bl(36, 43, 3.2) + hl(28, 28, 5, 2.4, -20, .55);
    return s + (q.more || '');
  }
  add('duck', 'animals', function () { return bird({ c: '#ffe066', wing: '#ffc933', bk: 'M22,38 C12,36 4,39 3,43 C8,47 16,47 22,45 Z' }); });
  add('hen', 'animals', function () { return bird({ c: WHT, wing: '#e9e2ee', leg: '#f0a020', beak: '#f7b21c', bk: 'M19,36 L8,40 L19,44 Z', comb: p('M24,26 C22,18 28,16 30,21 C31,14 38,14 38,21 C41,17 46,20 43,27 Z', RED, { w: 2 }), more: p('M22,46 q-1,8 4,8 q3,-3 1,-8 z', RED, { w: 1.8 }) }); });
  add('bird', 'animals', function () { return bird({ c: '#4aa8f0', belly: '#ffd98a', wing: '#2f7fd0', leg: '#c9793a', beak: '#ffb21c', tail: p('M74,58 L94,54 L92,64 L76,68 Z', '#2f7fd0') }); });
  add('fish', 'animals', function () {
    var C = '#ff8a3c', s = sd(50, 24, 92, 3.4);
    s += p('M70,52 L92,36 Q88,54 92,72 Z', '#ffb14a') + p('M40,36 Q52,22 62,36 Z', '#ffb14a') + p('M44,70 q8,10 16,0 z', '#ffb14a', { w: 2 });
    s += p('M10,54 C14,34 44,30 62,38 C72,43 76,50 76,54 C76,58 72,66 62,70 C44,78 14,74 10,54 Z', C) + ln('M46,37 q7,17 0,34 M58,40 q5,14 0,28', WHT, 3.6, .85);
    return s + '<circle cx="26" cy="49" r="5.4" fill="#fff" stroke="' + ol(C) + '" stroke-width="1.8"/>' + ey(25, 49.6, 2.6) + ln('M13,58 q4,3 8,1', ol(C), 1.8) + bl(31, 59, 3.4) + hl(34, 40, 9, 3, -8, .5);
  }, { float: 1 });
  T.quad = quad; T.bird = bird;
  // ---- more objects are added below this line ----
  // an animal that sits and looks at us. q: c, belly, ears, tail, body, mask, top (markup), rx ry (the head), mz mw mh (the muzzle), nose, foot, ex eyY (the eyes)
  function sitter(q) {
    var c = q.c, b = q.belly || tone(c, .5), mz = q.mz || b, s = sd(50, 26) + (q.tail || '');
    s += p('M30,90 C22,72 30,54 50,54 C70,54 78,72 70,90 Z', c) + e(50, 76, 11, 13, b, { f: b, n: 1 }) + (q.body || '');
    s += e(37, 89, 8, 4.4, q.foot || c, { w: 2 }) + e(63, 89, 8, 4.4, q.foot || c, { w: 2 });
    s += (q.ears || '') + e(50, 38, q.rx || 22, q.ry || 19, c) + (q.mask || '');
    s += e(50, 46, q.mw || 9, q.mh || 6.5, mz, { f: mz, n: 1 }) + p('M46.6,42 h6.8 l-3.4,4 z', q.nose || INK, { f: q.nose || INK, n: 1 }) + ln('M50,46 v2 M45.6,49 q2.2,2.4 4.4,-.6 q2.2,3 4.4,.6', INK, 1.7);
    var ex = q.ex || 10, eyY = q.eyY || 35;
    return s + (q.eyes || ey(50 - ex, eyY, 2.9) + ey(50 + ex, eyY, 2.9)) + bl(33, 44, 3.6) + bl(67, 44, 3.6) + hl(40, 25, 7, 3, -18, .45) + (q.top || '');
  }
  T.sitter = sitter;
  function earsR(c, inn, y, rad) { y = y || 22; rad = rad || 8; return ci(31, y, rad, c) + ci(69, y, rad, c) + (inn ? ci(31, y, rad * .5, inn, { f: inn, n: 1 }) + ci(69, y, rad * .5, inn, { f: inn, n: 1 }) : ''); }
  function earsP(c, inn) { return p('M28,30 L26,8 L44,20 Z', c) + p('M72,30 L74,8 L56,20 Z', c) + (inn ? p('M31,23 L30,14 L38,20 Z', inn, { f: inn, n: 1 }) + p('M69,23 L70,14 L62,20 Z', inn, { f: inn, n: 1 }) : ''); }
  add('monkey', 'animals', function () { var c = '#a8683a', L = '#f6d6a8'; return sitter({ c: c, belly: L, tail: tl('M70,84 C90,84 92,62 82,58 C76,56 74,64 80,66', c, 4), ears: ci(27, 38, 7.5, c) + ci(73, 38, 7.5, c) + ci(27, 38, 3.6, L, { f: L, n: 1 }) + ci(73, 38, 3.6, L, { f: L, n: 1 }), mask: p('M34,36 C34,26 46,26 50,32 C54,26 66,26 66,36 C70,48 60,54 50,54 C40,54 30,48 34,36 Z', L, { f: L, n: 1 }), mz: L, nose: DBR }); });
  add('bear', 'animals', function () { var c = '#8a5a34'; return sitter({ c: c, belly: '#d9b384', ears: earsR(c, '#d9b384'), mw: 10, mh: 7.5 }); });
  add('panda', 'animals', function () { var K = '#3a3448'; return sitter({ c: '#ffffff', belly: '#ffffff', foot: K, ears: earsR(K), body: e(29, 70, 6.5, 11, K, { t: 'rotate(18 29 70)' }) + e(71, 70, 6.5, 11, K, { t: 'rotate(-18 71 70)' }), mask: e(40, 36, 6.4, 7.6, K, { f: K, n: 1, t: 'rotate(18 40 36)' }) + e(60, 36, 6.4, 7.6, K, { f: K, n: 1, t: 'rotate(-18 60 36)' }), mz: '#ffffff', eyes: '<circle cx="40" cy="36" r="2.8" fill="#fff"/><circle cx="60" cy="36" r="2.8" fill="#fff"/><circle cx="40.4" cy="36.4" r="1.5" fill="#3b2a55"/><circle cx="60.4" cy="36.4" r="1.5" fill="#3b2a55"/>' }); });
  add('fox', 'animals', function () { var c = '#f07f2e', W = '#fff5e6'; return sitter({ c: c, belly: W, tail: p('M68,86 C94,88 98,62 86,50 C84,62 78,70 68,74 Z', c) + p('M86,50 C92,56 94,62 92,68 C88,62 86,58 86,50 Z', W, { f: W, n: 1 }), ears: earsP(c, DBR), mask: p('M29,40 C36,42 44,44 50,52 C56,44 64,42 71,40 C70,52 60,57 50,57 C40,57 30,52 29,40 Z', W, { f: W, n: 1 }), mz: W, foot: DBR }); });
  add('wolf', 'animals', function () { var c = '#8d93a8', W = '#eef0f6'; return sitter({ c: c, belly: W, tail: p('M68,86 C92,88 94,66 86,54 C84,64 78,72 68,74 Z', c), ears: earsP(c, '#5d6278'), mask: p('M31,42 C38,42 44,44 50,50 C56,44 62,42 69,42 C68,52 60,57 50,57 C40,57 32,52 31,42 Z', W, { f: W, n: 1 }), mz: W }); });
  add('lion', 'animals', function () { var c = '#f2b544', M = '#b5651d'; return sitter({ c: c, belly: '#ffe3a8', tail: tl('M70,86 C88,86 90,70 86,62', c, 3.2) + ci(86, 59, 5, M), ears: puff([[50, 14, 9], [34, 18, 9], [66, 18, 9], [24, 30, 9], [76, 30, 9], [22, 44, 9], [78, 44, 9], [30, 56, 9], [70, 56, 9], [50, 60, 9]], M) + ci(33, 22, 6, c) + ci(67, 22, 6, c), rx: 19, ry: 17.5, mz: '#fff1d0', nose: DBR }); });
  add('tiger', 'animals', function () { var c = '#f79a2e', K = '#3a3448', W = '#fff5e6'; return sitter({ c: c, belly: W, tail: tl('M70,86 C90,86 92,66 86,58', c, 3.8) + ln('M82,82 l5,3 M87,72 l6,0 M85,62 l5,-3', K, 2.4), ears: earsR(c, W, 22, 7.5), body: ln('M31,70 l7,2 M32,78 l6,1 M69,70 l-7,2 M68,78 l-6,1', K, 2.6), mask: ln('M44,21 l1.5,7 M50,20 v8 M56,21 l-1.5,7 M29,34 l7,2 M29,40 l6,0 M71,34 l-7,2 M71,40 l-6,0', K, 2.6), mz: W, nose: '#ff6f91' }); });
  // a hamster is not a small bear: one round body with no neck, cheeks stuffed wide, tiny ears, pink paws that hold a sunflower seed, two teeth
  add('hamster', 'animals', function () { var c = '#f0a85a', W = '#fff5e6', P = '#ff9fbb', S = '#4a4458';
    var s = sd(50, 30) + ci(30, 23, 7, c) + ci(70, 23, 7, c) + ci(30, 23, 3.6, P, { f: P, n: 1 }) + ci(70, 23, 3.6, P, { f: P, n: 1 });
    s += p('M50,15 C70,15 80,28 80,42 C96,50 94,90 50,90 C6,90 4,50 20,42 C20,28 30,15 50,15 Z', c);
    s += p('M50,36 C62,36 68,44 70,50 C84,52 86,70 74,76 C72,86 60,88 50,88 C40,88 28,86 26,76 C14,70 16,52 30,50 C32,44 38,36 50,36 Z', W, { f: W, n: 1 });
    s += ln('M17,62 q3,12 12,14 M83,62 q-3,12 -12,14', ol(c), 1.5, .55) + p('M43,16 C46,25 54,25 57,16 Z', tone(c, -.18), { f: tone(c, -.18), n: 1 });
    s += e(38, 89, 8, 4, P, { w: 1.8 }) + e(62, 89, 8, 4, P, { w: 1.8 }) + ey(39, 34, 3.2) + ey(61, 34, 3.2) + p('M47,42 h6 l-3,3.6 z', '#ff6f91', { f: '#ff6f91', n: 1 }) + ln('M50,45.6 v1.6', INK, 1.5);
    s += r(47.4, 47, 5.2, 4.4, 1, '#ffffff', { w: 1.2 }) + ln('M50,47 v4.4', ol('#ffffff'), .9) + ln('M33,46 l-13,-4 M33,49 l-13,1 M67,46 l13,-4 M67,49 l13,1', ol(c), 1.2) + bl(25, 58, 3.6) + bl(75, 58, 3.6);
    s += p('M50,54 C56,59 56,69 50,74 C44,69 44,59 50,54 Z', S, { w: 1.4 }) + ln('M50,58 v12', '#ffffff', 1.2, .7) + e(42, 66, 5, 4, P, { w: 1.6 }) + e(58, 66, 5, 4, P, { w: 1.6 });
    return s + hl(40, 23, 7, 3, -18, .45); });
  add('mouse', 'animals', function () { var c = '#b9b4c8'; return sitter({ c: c, belly: '#eeeaf4', tail: ln('M70,86 C92,88 94,70 86,66 C80,64 80,72 86,72', '#e58aa6', 3), ears: earsR(c, '#ffb3c8', 24, 12), mz: '#eeeaf4', nose: '#ff6f91', rx: 19, ry: 17 }) + ln('M40,47 l-12,-2 M40,49 l-12,2 M60,47 l12,-2 M60,49 l12,2', ol(c), 1.2); });
  add('squirrel', 'animals', function () { var c = '#c9702e', W = '#ffe6c4'; return sitter({ c: c, belly: W, tail: p('M66,88 C96,90 100,56 84,40 C72,30 62,40 70,48 C80,54 80,70 66,76 Z', c) + ln('M82,48 C88,58 88,70 80,80', tone(c, .3), 3, .7), ears: earsP(c, DBR), mz: W, nose: DBR, rx: 20, ry: 18 }); });
  add('frog', 'animals', function () {
    var c = '#5cc24a', L = '#c9f09a';
    return sd(50, 30) + e(24, 80, 12, 8, c, { t: 'rotate(-20 24 80)' }) + e(76, 80, 12, 8, c, { t: 'rotate(20 76 80)' }) + e(50, 72, 25, 18, c) + e(50, 77, 15, 11, L, { f: L, n: 1 }) + e(38, 89, 8, 4, c, { w: 2 }) + e(62, 89, 8, 4, c, { w: 2 }) +
      ci(34, 34, 10.5, c) + ci(66, 34, 10.5, c) + e(50, 50, 28, 18, c) + ci(34, 33, 6.4, WHT, { w: 1.8 }) + ci(66, 33, 6.4, WHT, { w: 1.8 }) + ey(35, 34, 3.2) + ey(65, 34, 3.2) + ln('M34,54 q16,11 32,0', INK, 2.4) + bl(30, 51, 3.6) + bl(70, 51, 3.6) + hl(44, 40, 8, 2.6, -8, .45);
  });
  // a horse-like animal from the side. o: on (marks on the body), neck, face (marks), ear (its length), mz (the muzzle), tail
  function equine(C, M, o) {
    o = o || {}; var L = o.mz || tone(C, .38), ear = o.ear || 13;
    return T.quad({ c: C, bx: 61, by: 58, bw: 26, bh: 15.5, lw: 6.6, hoof: M, on: o.on, tail: o.tail || p('M84,50 C96,48 99,66 93,84 C89,86 86,84 87,80 C89,70 86,62 81,57 Z', M),
      head: p('M35,64 C30,52 28,42 30,32 C36,22 48,24 50,32 C54,40 56,48 56,56 Z', C) + (o.neck || '') + p('M38,17 C48,15 55,23 53,31 C58,35 60,42 57,48 C60,52 59,58 56,60 L49,54 C50,46 47,38 43,32 C43,26 40,23 36,24 Z', M) +
        p('M31,23 L' + n1(30 - ear * .1) + ',' + n1(22 - ear) + ' L40,19 Z', C) + e(25, 34, 15.5, 11.5, C, { t: 'rotate(-28 25 34)' }) + (o.face || '') + e(13.5, 41, 8.4, 7.4, L, { t: 'rotate(-28 13.5 41)', w: 2.2 }) + e(10.5, 41.5, 1.4, 2, M, { f: M, n: 1 }) + ln('M12,46.5 q4,2.6 8,-.4', M, 1.8) + ey(28, 31.5, 3.2) + bl(23, 40, 3.4) + hl(22, 27, 5, 2.2, -28, .45) });
  }
  add('donkey', 'animals', function () { var M = '#5a5468'; return equine('#a59fb5', M, { ear: 21, mz: '#f1edf5', tail: ln('M85,52 q8,6 6,22', M, 3.4) + e(91, 77, 3.6, 5.4, M, { f: M, n: 1 }), on: e(60, 68, 16, 5, WHT, { f: '#e6e1ee', n: 1 }) }); });
  add('zebra', 'animals', function () { var K = '#3a3448'; return equine('#ffffff', K, { mz: '#55506a', on: ln('M46,46 q3,12 -1,23 M55,43.5 q4,14 0,29 M64,43 q4,15 0,31 M73,44 q4,14 0,28 M81,48 q2,10 -1,19', K, 3.6), neck: ln('M33,54 l14,-5 M31,45 l15,-6', K, 3.4), face: ln('M30,26 l5,5 M24,25 l3,6', K, 2.6) }); });
  function hornHead(c, o) { // the head of a goat or a deer, looking to the left
    return (o.horn || '') + e(12, 34, 7, 4, c, { t: 'rotate(-20 12 34)' }) + e(40, 32, 7, 4, c, { t: 'rotate(20 40 32)' }) + e(26, 42, 13.5, 13, c) + (o.beard || '') + e(22, 50, 8.5, 6.4, o.mz || tone(c, .5), { w: 2 }) + e(21, 47.6, 3, 2, o.nose || '#ff6f91', { f: o.nose || '#ff6f91', n: 1 }) + ey(20, 40, 2.7) + ey(32, 40, 2.7) + hl(21, 33, 5, 2.2, -20, .5);
  }
  add('goat', 'animals', function () { var c = '#f6f0e8', H = '#c9b48a'; return T.quad({ c: c, bx: 58, by: 58, bw: 25, bh: 16, lw: 6.4, hoof: DRK, tail: p('M82,50 q8,-8 10,-2 q-3,5 -9,6 z', c), head: hornHead(c, { horn: p('M20,31 C14,20 18,12 26,12 C22,18 24,24 26,31 Z', H) + p('M32,30 C32,20 38,14 45,16 C40,20 39,26 37,31 Z', H), beard: p('M19,53 q3,12 8,0 z', c) }) }); });
  add('deer', 'animals', function () { var c = '#c98a52', H = '#b98a5a', A = 'M22,30 C20,22 16,16 10,10 M18,20 l-7,2 M20,25 l3,-10 M34,30 C36,22 40,16 46,10 M38,20 l7,2 M36,25 l-3,-10'; return T.quad({ c: c, bx: 58, by: 57, bw: 24, bh: 14, lw: 5.2, hoof: DBR, tail: p('M81,50 q8,-7 9,-1 q-3,5 -8,5 z', WHT), on: '<g fill="#fff" opacity=".85"><circle cx="56" cy="50" r="2.4"/><circle cx="66" cy="54" r="2.4"/><circle cx="72" cy="48" r="2"/><circle cx="48" cy="55" r="2"/></g>', head: hornHead(c, { horn: ln(A, ol(H), 5.4) + ln(A, H, 2.4), nose: INK, mz: '#f6e0c4' }) }); });
  add('hippo', 'animals', function () { var c = '#a79ac4', L = tone(c, .3); return T.quad({ c: c, bx: 60, by: 60, bw: 28, bh: 19, lw: 9.5, tail: ln('M86,52 q7,3 6,12', ol(c), 3), head: ci(17, 32, 5, c) + ci(41, 30, 5, c) + e(28, 46, 18, 16, c) + e(20, 58, 17, 11.5, L) + e(13, 55, 1.8, 2.6, ol(c), { f: ol(c), n: 1 }) + e(24, 54, 1.8, 2.6, ol(c), { f: ol(c), n: 1 }) + r(12, 66, 4.4, 5, 1.4, WHT, { w: 1.4 }) + r(24, 66.6, 4.4, 5, 1.4, WHT, { w: 1.4 }) + ey(21, 40, 2.8) + ey(35, 39, 2.8) + bl(38, 50, 3.6) + hl(22, 33, 6, 2.4, -16, .45) }); });
  add('camel', 'animals', function () { var c = '#dba55c', L = tone(c, .4); return T.quad({ c: c, bx: 62, by: 58, bw: 25, bh: 13.5, lw: 5.6, hoof: DBR, tail: p('M50,50 C52,28 72,28 76,50 Z', c) + ln('M86,54 q6,5 4,16', ol(c), 3), head: p('M38,64 C28,54 26,38 27,26 L38,24 C40,38 46,48 54,54 Z', c) + e(37, 17, 3.6, 5, c, { t: 'rotate(20 37 17)' }) + e(25, 24, 12.5, 9, c, { t: 'rotate(-12 25 24)' }) + e(15, 27.5, 7, 6, L, { w: 2 }) + ln('M12,31 q3.4,2 7,-.4', DBR, 1.7) + ci(12.6, 26.6, 1.2, DBR, { f: DBR, n: 1 }) + ey(27, 21.5, 2.8) + hl(24, 17, 5, 2, -12, .45) }); });
  add('elephant', 'animals', function () { var c = '#9fb0c8', D = tone(c, -.14); return T.quad({ c: c, bx: 62, by: 55, bw: 27, bh: 22, lw: 10.5, tail: ln('M88,50 q7,6 5,20', ol(c), 3) + e(93, 72, 2.6, 4, D, { f: ol(c), n: 1 }), head: e(44, 40, 13, 18, D) + ci(27, 42, 18.5, c) + p('M13,50 C5,58 7,76 16,84 C20,87 24,83 21,79 C16,72 17,62 25,57 Z', c) + ln('M11,62 h7 M11.5,69 h7', ol(c), 1.6, .6) + p('M26,58 q-1,9 6,10 q1,-5 -1,-10 z', WHT, { w: 1.8 }) + ey(24, 39, 3.2) + bl(31, 48, 3.6) + hl(22, 29, 7, 3, -22, .45) }); });
  add('giraffe', 'animals', function () {
    var c = '#f8c84e', S = '#b5732a', sp = '<g fill="' + S + '" opacity=".9"><ellipse cx="54" cy="56" rx="4.4" ry="3.6"/><ellipse cx="66" cy="60" rx="4.4" ry="3.6"/><ellipse cx="76" cy="55" rx="3.6" ry="3"/><ellipse cx="60" cy="66" rx="3.4" ry="2.6"/></g>';
    return T.quad({ c: c, bx: 63, by: 60, bw: 21, bh: 12, lw: 5, hoof: S, tail: ln('M83,56 q6,6 4,18', ol(c), 2.6) + e(87, 76, 2.4, 4, S, { f: S, n: 1 }), on: sp,
      head: p('M44,64 L33,24 L44,20 L58,56 Z', c) + '<g fill="' + S + '" opacity=".9"><ellipse cx="42" cy="34" rx="3" ry="3.6"/><ellipse cx="46" cy="46" rx="3.4" ry="3.8"/><ellipse cx="49" cy="57" rx="3" ry="3"/></g>' + tl('M33,12 v-7 M41,11 v-7', c, 2) + ci(33, 4.6, 2.6, S, { w: 1.4 }) + ci(41, 3.6, 2.6, S, { w: 1.4 }) + e(45, 14, 5, 3, c, { t: 'rotate(24 45 14)' }) +
        e(32, 17, 12.5, 9, c, { t: 'rotate(-18 32 17)' }) + e(22, 21.5, 7.4, 6, tone(c, .45), { w: 2 }) + ci(19.6, 20.6, 1.1, S, { f: S, n: 1 }) + ln('M19,25 q3.4,2 7,-.2', S, 1.6) + ey(34, 14.5, 2.8) + bl(30, 21, 3) + hl(31, 10.6, 4.6, 1.8, -18, .5) });
  });
  add('kangaroo', 'animals', function () {
    var c = '#d08a4e', L = '#f6dcb4';
    return sd(54, 30) + p('M62,82 C84,86 96,80 98,70 C90,76 78,72 68,66 Z', c) + p('M38,88 C30,66 36,44 50,40 C66,40 76,58 72,78 C70,86 62,90 52,90 Z', c) + e(50, 70, 10, 13, L, { f: L, n: 1 }) + ln('M42,72 q8,-5 16,0', ol(c), 1.8) +
      e(56, 88, 16, 4.6, c, { w: 2.2 }) + p('M40,54 C32,56 28,62 30,66 L35,66 C36,62 40,60 44,60 Z', c, { w: 2 }) + e(38, 16, 4.4, 11, c, { t: 'rotate(-14 38 16)' }) + e(52, 15, 4.4, 11, c, { t: 'rotate(12 52 15)' }) + e(42, 32, 14, 12, c) + e(33, 37, 7.4, 5.6, L, { w: 2 }) + e(29, 35.4, 2.4, 1.8, INK, { f: INK, n: 1 }) + ey(42, 29, 2.8) + bl(46, 37, 3.2) + hl(40, 23, 5, 2, -16, .45);
  });
  add('crocodile', 'animals', function () {
    var c = '#58b85a', L = '#d6f0a8', D = tone(c, -.2);
    return sd(52, 44, 90, 4) + r(30, 74, 9, 13, 3, D, { f: D }) + r(62, 74, 9, 13, 3, D, { f: D }) + p('M40,56 l5,-8 l5,8 l5,-8 l5,8 l5,-8 l5,8 l5,-7 l5,8 Z', D, { w: 2 }) + p('M26,60 C40,52 66,54 80,62 C90,68 96,62 99,56 C98,74 88,82 74,82 L28,84 Z', c) +
      p('M34,82 L74,80 C70,86 50,88 34,86 Z', L, { f: L, n: 1 }) + ci(33, 55, 7, c) + p('M2,70 C4,60 22,58 36,60 L38,82 L8,82 C3,80 1,75 2,70 Z', c) + ln('M6,76 l3,-3.4 l3,3.4 l3,-3.4 l3,3.4 l3,-3.4 l3,3.4 l3,-3.4 l3,3.4', WHT, 2.2) + ci(8, 66, 1.3, D, { f: ol(c), n: 1 }) + ci(33, 54, 4, WHT, { w: 1.6 }) + ey(32.4, 54.6, 2.2) + r(36, 78, 10, 12, 3, c) + r(68, 78, 10, 12, 3, c) + hl(54, 62, 14, 2.4, 4, .4);
  });
  add('snake', 'animals', function () {
    var c = '#6cc24a', Y = '#ffe066';
    return sd(50, 34) + tl('M76,84 q14,-2 18,-12', c, 3.6) + e(50, 82, 31, 9.5, c) + e(50, 71, 23, 8.5, c) + e(50, 61.5, 16, 7.5, c) + '<g fill="' + Y + '"><path d="M30,82 l5,-4 l5,4 l-5,4 z M50,84 l5,-4 l5,4 l-5,4 z M68,82 l5,-4 l5,4 l-5,4 z M40,71 l4,-3 l4,3 l-4,3 z M56,71 l4,-3 l4,3 l-4,3 z"/></g>' +
      r(43, 36, 14, 26, 7, c) + ln('M50,42 l-3,9 l-4,-2 M50,42 l3,9 l4,-2', RED, 2) + e(50, 33, 15, 12, c) + ey(43, 31, 2.8) + ey(57, 31, 2.8) + sm(50, 37, 3.6) + bl(38, 37, 3) + bl(62, 37, 3) + hl(44, 25, 6, 2.4, -14, .45);
  });
  add('turtle', 'animals', function () {
    var c = '#7bc96a', S = '#3f9a5a';
    return sd(52, 34) + r(34, 76, 10, 14, 4, c) + r(64, 76, 10, 14, 4, c) + p('M84,74 l10,4 l-10,3 z', c, { w: 2 }) + ci(18, 62, 11.5, c) + p('M26,76 C26,40 82,40 82,76 Z', S) + ln('M40,74 L46,58 L62,58 L68,74 M46,58 L42,48 M62,58 L66,48 M30,66 L40,74 M78,66 L68,74', tone(S, .35), 2.4, .8) + r(22, 73, 64, 8, 4, tone(S, .3)) + ey(14, 59, 2.6) + sm(14, 65, 3) + bl(21, 66, 3) + hl(42, 50, 9, 3, -24, .4);
  });
  add('rooster', 'animals', function () { return T.bird({ c: '#e9682f', wing: '#b5471d', belly: '#f6a24a', leg: '#f0a020', beak: '#f7b21c', bk: 'M19,36 L7,40 L19,44 Z', tail: p('M70,58 C82,30 96,34 92,48 C98,46 100,56 92,62 C96,64 94,72 86,70 L74,68 Z', '#2f7a8a'), comb: p('M22,27 C18,16 26,12 29,19 C30,9 39,9 39,19 C43,13 49,18 44,28 Z', RED, { w: 2 }), more: p('M22,46 q-1,10 5,10 q3,-4 1,-10 z', RED, { w: 1.8 }) }); });
  add('chick', 'animals', function () { var c = '#ffe066'; return sd(52, 20) + ln('M46,80 v9 m-4,1.5 h8 M58,80 v9 m-4,1.5 h8', ORG, 2.6) + ci(54, 64, 21, c) + p('M56,62 C66,58 74,64 72,72 C64,74 58,70 56,62 Z', '#ffc933', { w: 2 }) + ci(38, 42, 15.5, c) + ln('M38,27 q-4,-7 1,-8 M40,27 q3,-6 6,-4', ol(c), 2.2) + p('M25,41 L14,45 L25,49 Z', ORG, { w: 2 }) + ey(34, 39, 2.9) + bl(42, 47, 3.4) + hl(34, 32, 5, 2.4, -20, .55); });
  add('parrot', 'animals', function () { return T.bird({ c: '#3fbf5a', wing: BLU, belly: YEL, leg: '#8a8496', beak: '#4a4260', bk: 'M22,34 C10,34 8,44 14,50 C16,46 20,44 22,44 Z', tail: p('M72,60 L96,70 L94,80 L72,70 Z', RED), comb: p('M26,26 C28,14 40,14 40,24 Z', YEL, { w: 2 }) }); });
  add('eagle', 'animals', function () { var c = '#7a4a2a'; return T.bird({ c: c, wing: '#55331c', leg: YEL, tail: p('M74,56 L94,52 L92,68 L76,68 Z', WHT), more: ci(32, 38, 14.5, WHT) + p('M21,36 C11,35 7,42 11,49 C13,45 18,44 21,44 Z', YEL, { w: 2 }) + ey(28, 35, 2.8) + ln('M23,31 l9,2', INK, 2) + hl(28, 28, 5, 2.4, -20, .7) }); });
  add('owl', 'animals', function () {
    var c = '#a8703f', L = '#f3dcb0';
    return sd(50, 24) + e(42, 90, 6, 3, ORG, { w: 1.8 }) + e(58, 90, 6, 3, ORG, { w: 1.8 }) + p('M28,30 L24,12 L40,22 Z', c) + p('M72,30 L76,12 L60,22 Z', c) + e(50, 56, 25, 33, c) + e(50, 66, 15, 19, L, { f: L, n: 1 }) + ln('M44,60 l3,3 l3,-3 l3,3 l3,-3 M44,70 l3,3 l3,-3 l3,3 l3,-3', tone(c, -.1), 1.8) +
      e(25, 60, 6.5, 17, tone(c, -.18), { t: 'rotate(8 25 60)' }) + e(75, 60, 6.5, 17, tone(c, -.18), { t: 'rotate(-8 75 60)' }) + ci(39, 40, 11, L, { w: 2 }) + ci(61, 40, 11, L, { w: 2 }) + ey(40, 40, 4.6) + ey(60, 40, 4.6) + p('M46,46 h8 l-4,7 z', ORG, { w: 1.8 }) + hl(40, 26, 6, 2.4, -16, .4);
  });
  add('penguin', 'animals', function () {
    var c = '#3b4466';
    return sd(50, 24) + e(40, 90, 8, 3.6, ORG, { w: 1.8 }) + e(60, 90, 8, 3.6, ORG, { w: 1.8 }) + e(23, 60, 6, 17, c, { t: 'rotate(14 23 60)' }) + e(77, 60, 6, 17, c, { t: 'rotate(-14 77 60)' }) + e(50, 54, 25, 35, c) + p('M34,42 C34,30 46,28 50,36 C54,28 66,30 66,42 C70,62 66,84 50,84 C34,84 30,62 34,42 Z', WHT, { f: '#fff', n: 1 }) +
      ey(42, 40, 3) + ey(58, 40, 3) + p('M44,47 h12 l-6,7 z', ORG, { w: 1.8 }) + bl(36, 48, 3.4) + bl(64, 48, 3.4) + hl(40, 26, 7, 2.6, -18, .4);
  });
  add('swan', 'animals', function () {
    var d = 'M42,70 C26,60 46,46 37,33 C33,26 27,26 24,30';
    return sd(58, 30) + p('M30,80 C28,62 50,56 70,60 C82,62 90,56 95,48 C98,70 84,86 64,86 L42,86 C34,86 30,84 30,80 Z', WHT) + ln('M52,70 q12,-8 26,-2 M56,77 q10,-5 20,-1', '#c9c2d6', 2, .9) + ln(d, ol(WHT), 13.4) + ln(d, '#ffffff', 8.6) + ci(25, 29, 8, WHT) + p('M19,27 L7,31 L19,34 Z', ORG, { w: 1.8 }) + e(19, 28, 2.4, 3, INK, { f: INK, n: 1 }) + ey(26, 27, 2.4) + hl(60, 64, 10, 2.6, -6, .6);
  });
  add('whale', 'animals', function () {
    var c = '#4a9de0', L = '#d9f0ff';
    return sd(50, 34, 92, 4) + ln('M34,30 C34,18 26,16 22,20 M36,30 C36,16 46,14 50,20', SKY, 3.4) + p('M6,60 C6,38 40,32 62,40 C76,45 84,50 88,42 L96,34 C99,50 94,62 86,66 C72,86 16,86 6,60 Z', c) + p('M10,66 C24,82 60,82 80,68 C60,74 30,74 10,66 Z', L, { f: L, n: 1 }) + p('M50,66 q8,12 18,6 q-6,-8 -18,-6 z', tone(c, -.14), { w: 2 }) + ey(24, 54, 3) + ln('M10,62 q8,6 18,3', ol(c), 2) + bl(30, 62, 3.6) + hl(36, 44, 12, 3.4, -8, .45);
  }, { float: 1 });
  add('dolphin', 'animals', function () {
    var c = '#6fb2e6', L = '#eaf6ff';
    return sd(50, 26, 92, 3.4) + p('M76,58 L96,44 Q92,60 98,72 Z', c) + p('M46,36 Q58,18 64,38 Z', c) + p('M4,58 C10,56 14,52 20,48 C34,34 62,36 76,54 C80,60 80,64 76,66 C60,78 30,74 18,64 C12,64 6,62 4,58 Z', c) + p('M18,64 C30,74 60,78 76,66 C60,68 36,68 18,64 Z', L, { f: L, n: 1 }) + p('M44,66 q4,12 14,8 q-4,-8 -14,-8 z', tone(c, -.14), { w: 2 }) + ey(27, 52, 2.8) + ln('M6,58.6 q8,2.4 15,0', ol(c), 1.8) + bl(32, 59, 3.2) + hl(44, 44, 11, 3, -6, .5);
  }, { float: 1 });
  add('shark', 'animals', function () {
    var c = '#8d9bb5', L = '#f1f5fb';
    return sd(50, 28, 92, 3.4) + p('M74,56 L96,36 Q90,56 96,76 Z', c) + p('M42,38 L56,14 Q60,30 62,40 Z', c) + p('M4,60 C12,40 44,34 66,42 C76,46 80,52 80,56 C80,60 76,66 66,70 C44,80 12,78 4,60 Z', c) + p('M6,62 C16,76 46,78 66,70 C48,70 24,68 6,62 Z', L, { f: L, n: 1 }) + p('M40,68 q4,14 14,10 q-4,-8 -14,-10 z', tone(c, -.14), { w: 2 }) +
      p('M10,62 q10,8 22,4 l-2,-3.4 l-2.6,2.8 l-2.4,-3.2 l-2.6,2.8 l-2.4,-3.2 l-2.6,2.6 l-2.4,-3.2 z', WHT, { w: 1.6 }) + ln('M44,50 v10 M49,50 v10 M54,51 v9', ol(c), 1.6, .6) + ey(24, 50, 2.8) + ln('M20,45 l8,2', INK, 2) + hl(40, 44, 11, 3, -6, .45);
  }, { float: 1 });
  add('octopus', 'animals', function () {
    var c = '#c77be0', D = ol(c), a = '', b = '', L = ['M32,58 C22,66 14,70 12,82 C12,88 20,88 20,82', 'M40,62 C36,74 28,80 30,90', 'M50,64 C50,76 46,82 50,90', 'M60,62 C64,74 72,80 70,90', 'M68,58 C78,66 86,70 88,82 C88,88 80,88 80,82'], i;
    for (i = 0; i < L.length; i++) { a += ln(L[i], D, 11.4); b += ln(L[i], c, 7); }
    return sd(50, 34) + a + b + e(50, 40, 25, 24, c) + ey(42, 42, 3.2) + ey(58, 42, 3.2) + sm(50, 49, 4) + bl(36, 49, 3.8) + bl(64, 49, 3.8) + '<g fill="#fff" opacity=".5"><circle cx="62" cy="26" r="2.4"/><circle cx="68" cy="34" r="1.8"/></g>' + hl(40, 26, 8, 4, -24, .5);
  });
  add('crab', 'animals', function () {
    var c = '#ee5a45';
    return sd(50, 34) + ln('M30,72 l-12,10 M32,78 l-9,10 M70,72 l12,10 M68,78 l9,10', ol(c), 4) + tl('M28,62 C16,58 14,48 18,42 M72,62 C84,58 86,48 82,42', c, 3.8) + p('M10,40 C8,28 22,24 26,34 L18,38 L24,44 C18,48 11,46 10,40 Z', c) + p('M90,40 C92,28 78,24 74,34 L82,38 L76,44 C82,48 89,46 90,40 Z', c) +
      ln('M42,52 v-10 M58,52 v-10', ol(c), 3) + ci(42, 40, 5, WHT, { w: 1.8 }) + ci(58, 40, 5, WHT, { w: 1.8 }) + ey(42, 40.6, 2.6) + ey(58, 40.6, 2.6) + e(50, 68, 25, 17, c) + sm(50, 70, 5) + bl(36, 70, 3.6) + bl(64, 70, 3.6) + hl(40, 58, 9, 3, -14, .45);
  });
  add('starfish', 'animals', function () {
    var c = '#ffab3d', d = '', i, a, b;
    for (i = 0; i < 5; i++) { a = (i * 72 - 90) * Math.PI / 180; b = (i * 72 - 54) * Math.PI / 180; d += (i ? 'L' : 'M') + n1(50 + Math.cos(a) * 40) + ',' + n1(56 + Math.sin(a) * 40) + ' L' + n1(50 + Math.cos(b) * 18) + ',' + n1(56 + Math.sin(b) * 18) + ' '; }
    return sd(50, 30) + '<path d="' + d + 'Z" fill="' + G(c) + '" stroke="' + ol(c) + '" stroke-width="9" stroke-linejoin="round"/><path d="' + d + 'Z" fill="' + G(c) + '"/>' + '<g fill="#fff" opacity=".6"><circle cx="50" cy="28" r="2"/><circle cx="24" cy="50" r="2"/><circle cx="76" cy="50" r="2"/><circle cx="34" cy="80" r="2"/><circle cx="66" cy="80" r="2"/></g>' + ey(44, 52, 2.8) + ey(56, 52, 2.8) + sm(50, 58, 3.6) + bl(39, 58, 3.2) + bl(61, 58, 3.2);
  });
  add('jellyfish', 'animals', function () {
    var c = '#ff9fcf', t = 'M30,50 q-6,10 0,20 q6,10 0,20 M42,52 q-5,10 0,19 q5,9 0,18 M58,52 q5,10 0,19 q-5,9 0,18 M70,50 q6,10 0,20 q-6,10 0,20';
    return ln(t, ol(c), 6.4) + ln(t, tone(c, .2), 3) + p('M20,50 C18,8 82,8 80,50 Q72,56 65,50 Q57,56 50,50 Q43,56 35,50 Q28,56 20,50 Z', c) + ey(42, 36, 3) + ey(58, 36, 3) + sm(50, 42, 3.6) + bl(36, 42, 3.6) + bl(64, 42, 3.6) + hl(38, 22, 8, 4, -24, .55);
  }, { float: 1 });
  add('bee', 'animals', function () {
    var K = '#3a3448';
    def('ekbee', '<clipPath id="ekbee"><ellipse cx="56" cy="58" rx="24" ry="18"/></clipPath>');
    return sd(52, 20, 92, 3) + e(48, 34, 11, 16, WHT, { t: 'rotate(-24 48 34)', f: '#eaf6ff', op: .9 }) + e(66, 34, 11, 16, WHT, { t: 'rotate(18 66 34)', f: '#eaf6ff', op: .9 }) + p('M80,58 l10,2 l-10,3 z', K, { w: 1.6 }) + e(56, 58, 24, 18, YEL) + '<g clip-path="url(#ekbee)" fill="' + K + '"><rect x="50" y="36" width="8" height="44"/><rect x="65" y="36" width="8" height="44"/></g>' + e(56, 58, 24, 18, YEL, { f: 'none' }) +
      ln('M22,44 q-4,-10 -10,-10 M30,42 q0,-10 6,-12', K, 2) + ci(12, 34, 2.2, K, { f: K, n: 1 }) + ci(36, 30, 2.2, K, { f: K, n: 1 }) + ci(28, 56, 14, YEL) + ey(23, 54, 2.8) + ey(33, 54, 2.8) + sm(28, 60, 3.2) + bl(20, 60, 3) + hl(24, 47, 5, 2, -20, .55);
  }, { float: 1 });
  add('butterfly', 'animals', function () {
    var a = '#ff7ab0', b = '#8e5cff';
    return sd(50, 22, 92, 3) + e(30, 38, 20, 22, a, { t: 'rotate(-18 30 38)' }) + e(70, 38, 20, 22, a, { t: 'rotate(18 70 38)' }) + e(34, 68, 14, 15, b, { t: 'rotate(18 34 68)' }) + e(66, 68, 14, 15, b, { t: 'rotate(-18 66 68)' }) + '<g fill="#fff" opacity=".8"><circle cx="28" cy="34" r="6"/><circle cx="72" cy="34" r="6"/><circle cx="34" cy="68" r="4"/><circle cx="66" cy="68" r="4"/></g><g fill="' + YEL + '"><circle cx="34" cy="46" r="3"/><circle cx="66" cy="46" r="3"/></g>' +
      ln('M46,26 q-4,-12 -11,-13 M54,26 q4,-12 11,-13', INK, 2) + r(45, 28, 10, 54, 5, '#5a4a7a') + ci(50, 28, 7.5, '#5a4a7a') + '<circle cx="47.4" cy="27" r="1.5" fill="#fff"/><circle cx="52.6" cy="27" r="1.5" fill="#fff"/>' + hl(24, 26, 6, 3, -30, .5);
  }, { float: 1 });
  add('ant', 'animals', function () {
    var c = '#8a3f2a';
    return sd(52, 36, 92, 3.4) + ln('M44,68 l-8,20 M52,68 l0,21 M60,68 l10,20 M40,64 l-14,14 M64,64 l16,12', ol(c), 3) + ln('M22,46 q-6,-14 -14,-12 M30,44 q2,-14 10,-14', ol(c), 2.2) + e(78, 62, 17, 13, c) + ci(54, 62, 11, c) + ci(28, 56, 15, c) + ey(22, 54, 2.8) + ey(33, 54, 2.8) + sm(27, 61, 3.4, '#fff') + hl(22, 46, 5, 2, -20, .4) + hl(72, 54, 6, 2.4, -16, .35);
  });
  add('spider', 'animals', function () {
    var c = '#5a4a8a', L = 'M34,54 C22,46 14,50 8,62 M32,62 C20,60 14,68 12,80 M36,70 C28,74 26,82 28,90 M66,54 C78,46 86,50 92,62 M68,62 C80,60 86,68 88,80 M64,70 C72,74 74,82 72,90';
    return sd(50, 36) + ln(L, ol(c), 5.4) + ln(L, c, 2.4) + ci(50, 60, 22, c) + ci(41, 56, 6.4, WHT, { w: 1.8 }) + ci(59, 56, 6.4, WHT, { w: 1.8 }) + ey(42, 57, 3.2) + ey(58, 57, 3.2) + sm(50, 68, 4, '#fff') + hl(42, 44, 7, 3, -20, .4);
  });
  add('ladybug', 'animals', function () {
    var K = '#3a3448';
    return sd(50, 32) + ln('M30,82 l-6,8 M50,86 v6 M70,82 l6,8', K, 3) + ln('M30,44 q-6,-12 -13,-10 M38,40 q0,-12 7,-13', K, 2.2) + ci(32, 56, 15, K, { f: K }) + p('M34,84 C24,50 46,30 66,34 C90,40 94,70 84,84 Z', RED) + ln('M40,44 C60,54 76,68 84,84', K, 2.6) + '<g fill="' + K + '"><circle cx="54" cy="46" r="5"/><circle cx="74" cy="54" r="5"/><circle cx="48" cy="66" r="5"/><circle cx="68" cy="74" r="4.4"/></g>' + '<circle cx="26" cy="54" r="3.6" fill="#fff"/><circle cx="36" cy="50" r="3.6" fill="#fff"/>' + ey(26.4, 54.4, 1.8) + ey(36.4, 50.4, 1.8) + hl(58, 40, 8, 3, 12, .45);
  });
  add('snail', 'animals', function () {
    var c = '#f4a04a', B = '#c9e39a';
    return sd(52, 36) + ln('M20,56 q-4,-14 -10,-16 M28,54 q2,-14 8,-16', ol(B), 3) + ci(10, 39, 3.4, B, { w: 1.8 }) + ci(36, 37, 3.4, B, { w: 1.8 }) + p('M10,70 C8,56 26,52 32,62 C40,76 60,80 92,82 C96,86 92,90 86,90 L24,90 C14,90 10,80 10,70 Z', B) + ci(60, 58, 25, c) + ln('M60,58 m0,-16 a16,16 0 1 1 -16,16 a10,10 0 1 1 10,10 a5,5 0 1 1 5,-5', tone(c, -.3), 3) + ey(18, 66, 2.6) + sm(19, 73, 3) + bl(26, 73, 3) + hl(50, 42, 8, 3.4, -30, .5);
  });
  add('worm', 'animals', function () {
    var c = '#ff9fbb', d = 'M22,62 C30,84 44,86 52,72 C58,60 70,60 78,82';
    return sd(52, 32) + ln(d, ol(c), 19) + ln(d, c, 14) + ln('M38,80 l4,-8 M50,74 l6,-6 M64,68 l8,2', tone(c, -.25), 1.8, .7) + ci(22, 56, 13.5, c) + ey(17, 53, 2.6) + ey(27, 53, 2.6) + sm(22, 60, 3.2) + bl(14, 60, 3) + bl(30, 60, 3) + hl(18, 47, 5, 2, -20, .5);
  });
  add('hedgehog', 'animals', function () {
    var S = '#8a5a34', c = '#f3d6a6', d = 'M30,80 L22,62 L32,64 L30,46 L41,54 L44,36 L53,48 L60,32 L66,48 L76,38 L77,54 L88,50 L84,66 L94,70 L86,82 Z';
    return sd(54, 34) + '<path d="' + d + '" fill="' + G(S) + '" stroke="' + ol(S) + '" stroke-width="2.4" stroke-linejoin="round"/>' + e(40, 89, 6.5, 3.6, c, { w: 2 }) + e(70, 89, 6.5, 3.6, c, { w: 2 }) + p('M6,74 C14,60 26,56 38,58 C46,62 48,78 42,86 L22,88 C14,88 8,82 6,74 Z', c) + ci(7, 74, 3.4, INK, { f: INK, n: 1 }) + ci(38, 60, 4.4, c, { w: 2 }) + ey(24, 70, 2.8) + ln('M12,80 q5,4 10,1', INK, 1.8) + bl(30, 78, 3.4) + hl(56, 50, 8, 2.4, -10, .3);
  });
  add('bat', 'animals', function () {
    var c = '#6a5a9a';
    return sd(50, 22, 92, 3) + p('M40,46 C24,30 8,34 2,46 Q10,44 14,54 Q22,48 26,60 Q34,54 40,64 Z', c) + p('M60,46 C76,30 92,34 98,46 Q90,44 86,54 Q78,48 74,60 Q66,54 60,64 Z', c) + p('M36,32 L34,14 L46,26 Z', c) + p('M64,32 L66,14 L54,26 Z', c) + e(50, 46, 16, 19, c) + ey(44, 42, 3) + ey(56, 42, 3) + ln('M45,51 q5,4 10,0', INK, 2) + p('M46,52 l2,4 l2,-4 z M50,52 l2,4 l2,-4 z', WHT, { f: '#fff', n: 1 }) + bl(38, 49, 3.2) + bl(62, 49, 3.2) + hl(44, 32, 5, 2, -20, .4);
  }, { float: 1 });
});
