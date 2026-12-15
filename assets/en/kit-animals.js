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
  // a folded wing of a bird, the tip to the right: c the long feathers, c2 the small ones
  function wing(x, y, k, rot, c, c2) {
    c2 = c2 || tone(c, .25);
    return g(p('M-3,2 C1,-10 19,-11 33,4 Q28,13 22,9 Q19,17 12,12 Q8,17 2,11 Q-4,8 -3,2 Z', c, { w: 2 }) + p('M-2,2 C2,-9 17,-10 26,-1 Q21,5 16,2 Q12,7 7,3 Q3,7 -2,2 Z', c2, { f: c2, n: 1 }), x, y, k, rot);
  }
  function mir(d) { return d.replace(/(-?[\d.]+),(-?[\d.]+)/g, function (m, x, y) { return n1(100 - x) + ',' + y; }); }
  // the water around a bird that swims: the far part, or (front) the near part
  function water(x, front) { var c = '#8fd4fa'; return front ? g(p('M-44,-2 Q-32,-7 -20,-3 Q-8,-7 4,-3 Q16,-7 28,-3 Q36,-5 42,-2 C45,7 -45,7 -44,-2 Z', c, { f: c, n: 1 }) + ln('M-40,-2 Q-32,-6 -20,-2 Q-8,-6 4,-2 Q16,-6 28,-2 Q34,-4 39,-3 M-24,3 h12 M2,4 h16', '#fff', 1.8, .9), x, 86) : e(x, 86.4, 43, 6.6, c, { f: c, s: '#4aa8e0', w: 2 }); }
  function leg(x, y, c, w) { return tl('M' + x + ',' + y + ' V87 l-7,2 M' + x + ',87 l-4,4 M' + x + ',87 l4,3', c, w || 2.4); }
  add('duck', 'animals', function () {
    var c = '#ffdc4e', s = water(54) + p('M16,40 C14,54 16,68 28,79 C36,86 50,87 60,87 C78,87 89,76 95,49 C88,57 80,59 73,56 C62,51 50,52 44,48 C41,44 41,40 41,36 Z', c);
    s += wing(47, 63, .98, -4, '#ffbf1f', YEL) + water(54, 1);
    s += ci(28, 36, 14, c) + p('M17,36 C9,34 1,37 1,42 C5,46 13,47 20,44 Z', ORG, { w: 2 }) + ln('M3,42 Q10,44 18,41', ol(ORG), 1.4);
    return s + ey(24, 33, 3) + bl(33, 42, 3.4) + hl(27, 26, 5, 2.2, -20, .55);
  });
  add('hen', 'animals', function () { // taught as 'chicken'
    var c = WHT, S = '#e4dcee', Y = '#f0a020', E = '#f6d2a2', s = sd(56, 30);
    s += p('M66,56 C67,41 76,29 88,27 Q92,32 88,36 Q95,39 91,44 Q96,49 90,53 Q92,59 84,61 Z', c);
    s += leg(48, 76, Y) + leg(61, 76, Y);
    s += p('M22,36 C18,50 22,68 38,76 C52,82 72,80 80,67 C85,59 84,51 78,48 C66,44 50,48 44,40 C42,36 41,32 40,28 Z', c);
    s += wing(47, 58, .95, 8, S, '#f7f3fb');
    s += p('M24,22 C21,15 27,13 30,18 C31,12 38,12 38,18 C42,16 44,21 41,25 Z', RED, { w: 2 }) + p('M22,29 L10,33 L22,36 Z', '#f7b21c', { w: 1.8 });
    s += ci(31, 30, 10.4, c) + p('M22,36 C20,41 22,46 25,46 C28,45 28,40 26,36 Z', RED, { w: 1.8 });
    s += e(13, 83, 7, 8.6, E) + hl(11, 79, 2.2, 3, -20, .7);
    return s + ey(27, 28, 2.7) + bl(34, 35, 3) + hl(30, 23, 4, 1.8, -20, .6);
  });
  add('bird', 'animals', function () {
    var c = '#4aa8f0', D = '#2f7fd0', O = '#ffb46a', F = '#c9793a', s = sd(50, 26);
    s += p('M68,58 L95,39 L97,47 L89,52 L97,57 L74,68 Z', D);
    s += leg(44, 77, F, 2) + leg(56, 77, F, 2);
    s += p('M18,42 C15,60 26,78 48,79 C64,80 78,70 80,57 C75,49 62,46 52,46 C47,46 45,41 44,36 Z', c);
    s += p('M20,50 C20,66 32,77 47,78 C39,71 34,61 33,50 Z', O, { f: O, n: 1 });
    s += wing(46, 56, .95, 2, D, '#6cbcf5') + ci(31, 38, 14, c);
    s += p('M19,36 L6,40 L19,44 Z', '#ffb21c', { w: 1.8 });
    return s + ey(27, 35, 2.9) + bl(35, 43, 3.2) + hl(29, 28, 5, 2.2, -20, .55);
  });
  add('fish', 'animals', function () {
    var C = '#ff8a3c', s = sd(50, 24, 92, 3.4);
    s += p('M70,52 L92,36 Q88,54 92,72 Z', '#ffb14a') + p('M40,36 Q52,22 62,36 Z', '#ffb14a') + p('M44,70 q8,10 16,0 z', '#ffb14a', { w: 2 });
    s += p('M10,54 C14,34 44,30 62,38 C72,43 76,50 76,54 C76,58 72,66 62,70 C44,78 14,74 10,54 Z', C) + ln('M46,37 q7,17 0,34 M58,40 q5,14 0,28', WHT, 3.6, .85);
    return s + '<circle cx="26" cy="49" r="5.4" fill="#fff" stroke="' + ol(C) + '" stroke-width="1.8"/>' + ey(25, 49.6, 2.6) + ln('M13,58 q4,3 8,1', ol(C), 1.8) + bl(31, 59, 3.4) + hl(34, 40, 9, 3, -8, .5);
  }, { float: 1 });
  T.quad = quad;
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
  // a path drawn around 0,0 and looking to the left -> made k times larger, turned by a degrees and moved to cx,cy (so that the light of the gradient stays where it is)
  function turn(d, cx, cy, a, k) { var co = Math.cos(a * Math.PI / 180) * (k || 1), si = Math.sin(a * Math.PI / 180) * (k || 1); return d.replace(/(-?[\d.]+),(-?[\d.]+)/g, function (m, x, y) { return n1(cx + x * co - y * si) + ',' + n1(cy + x * si + y * co); }); }
  // a wolf, the whole body from the side: it sits and howls at the moon, the long muzzle raised, the ears laid back, a bushy tail on the ground
  add('wolf', 'animals', function () { var c = '#8d93a8', W = '#eef0f6', D = tone(c, -.22), M = '#ffe27a', hx = 42, hy = 32, a = 46, k = 1.1;
    function h(d, col, o) { return p(turn(d, hx, hy, a, k), col, o); }
    function at(x, y) { var q = turn(x + ',' + y, hx, hy, a, k).split(','); return [+q[0], +q[1]]; }
    var tail = 'M72,80 C80,72 88,74 91,66 C93,59 98,60 98,68 C98,82 92,91 80,91 C72,91 69,84 72,80 Z', nz = at(-31, -.5), ex = at(-6, -3), bx = at(-1, 4);
    var s = sd(58, 36) + ci(27, 23, 19, M, { s: '#e0a92e', w: 2 }) + ci(18, 31, 3.4, M, { f: '#f5cf5c', n: 1 }) + ci(34, 36, 2.2, M, { f: '#f5cf5c', n: 1 }) + ci(15, 17, 2, M, { f: '#f5cf5c', n: 1 });
    s += p(tail, c, { n: 1 }) + p('M91,66 C93,59 98,60 98,68 C98,72 97.4,75 96,78 C95,73 92,70 91,66 Z', W, { f: W, n: 1 }) + ln(tail, ol(c), 2.4);
    s += r(44, 60, 7.5, 30, 3.6, c, { f: D }) + e(46, 89, 6.5, 3.4, c, { f: D, w: 2 });
    s += h('M-7,-10 C-8,-16 -8,-20 -7,-23 C-3,-20 0,-14 1,-8 Z', c, { f: D });
    s += p('M35,60 C30,52 30,42 34,36 L52,30 C56,38 58,44 60,47 C74,53 84,64 84,78 C84,86 78,90 70,90 L35,90 Z', c);
    s += p('M54,34 C57,41 59,45 61,48 C74,54 83,64 83.4,76 C78,67 68,60 58,56 C55,50 53,42 54,34 Z', D, { f: D, n: 1, op: .5 });
    s += p('M34.5,38 C32.4,46 32.8,54 36,61 L40.5,65 L40,59 L44.5,59 L42,53 L45.5,50.5 L42,46 L43,40 Z', W, { f: W, n: 1 });
    s += e(68, 78, 13, 11.5, c) + e(60, 89, 9.5, 3.6, c, { w: 2 });
    s += ln('M43,68 V86', ol(c), 2.4) + e(38, 89, 7, 3.6, c, { w: 2 });
    s += h('M-6,1 L-27,2 L-23,12 L-4,9 Z', '#b0304a', { f: '#b0304a', w: 2, s: ol(c) });
    s += h('M-3,3 L-24,11 C-26,13 -24,15 -21,14 L0,10 Z', W, { w: 2, s: ol(c) });
    s += ci(hx, hy, n1(11.5 * k), c) + h('M-4,-10.5 C-12,-9 -24,-5 -31,-2.4 C-33,-.4 -32,3 -29,3 L-4,5 Z', c);
    s += h('M-2,-10 C-3,-16 -3,-21 -2,-25 C4,-21 8,-13 9,-5 Z', c) + h('M1,-11 C0,-15 0,-18 0,-21 C3,-18 5.6,-13 6.4,-8.4 Z', D, { f: D, n: 1 });
    return s + ci(nz[0], nz[1], 3, INK, { f: INK, n: 1 }) + ey(ex[0], ex[1], 3) + bl(bx[0], bx[1], 3.4) + hl(60, 53, 8, 3, 30, .4); });
  add('lion', 'animals', function () { var c = '#f2b544', M = '#b5651d'; return sitter({ c: c, belly: '#ffe3a8', tail: tl('M70,86 C88,86 90,70 86,62', c, 3.2) + ci(86, 59, 5, M), ears: puff([[50, 14, 9], [34, 18, 9], [66, 18, 9], [24, 30, 9], [76, 30, 9], [22, 44, 9], [78, 44, 9], [30, 56, 9], [70, 56, 9], [50, 60, 9]], M) + ci(33, 22, 6, c) + ci(67, 22, 6, c), rx: 19, ry: 17.5, mz: '#fff1d0', nose: DBR }); });
  add('tiger', 'animals', function () { var c = '#f79a2e', K = '#3a3448', W = '#fff5e6'; return sitter({ c: c, belly: W, tail: tl('M70,86 C90,86 92,66 86,58', c, 3.8) + ln('M82,82 l5,3 M87,72 l6,0 M85,62 l5,-3', K, 2.4), ears: earsR(c, W, 22, 7.5), body: ln('M31,70 l7,2 M32,78 l6,1 M69,70 l-7,2 M68,78 l-6,1', K, 2.6), mask: ln('M44,21 l1.5,7 M50,20 v8 M56,21 l-1.5,7 M29,34 l7,2 M29,40 l6,0 M71,34 l-7,2 M71,40 l-6,0', K, 2.6), mz: W, nose: '#ff6f91' }); });
  // a hamster, the whole body: it walks on four short legs (one paw lifted) and turns its head to look at us; stuffed cheeks, tiny ears, a stub of a tail
  add('hamster', 'animals', function () { var c = '#f0a85a', W = '#fff5e6', P = '#ff9fbb', K = tone(c, -.2);
    var s = sd(54, 36) + e(48, 85, 5.5, 4, tone(P, -.15), { w: 1.6 }) + e(79, 84, 5.5, 4, tone(P, -.15), { w: 1.6 }) + ci(91, 60, 4.2, c);
    s += e(60, 62, 31, 21, c) + e(60, 72, 24, 9.5, W, { f: W, n: 1 }) + ln('M46,44 C58,39 72,40 82,47', K, 3, .5);
    s += e(68, 88, 6.5, 4, P, { w: 1.8 }) + e(40, 88, 6.5, 4, P, { w: 1.8, t: 'rotate(-14 40 88)' });
    s += ci(15, 35, 6.6, c) + ci(43, 33, 6.6, c) + ci(15, 35, 3.4, P, { f: P, n: 1 }) + ci(43, 33, 3.4, P, { f: P, n: 1 });
    s += e(29, 52, 21, 19, c) + p('M22,34 C25,42 33,42 36,34 Z', K, { f: K, n: 1 }) + e(18, 59, 9.5, 7.5, W, { f: W, n: 1 }) + e(40, 59, 9.5, 7.5, W, { f: W, n: 1 }) + e(29, 57, 8.5, 6.5, W, { f: W, n: 1 });
    s += ey(21.5, 47, 3.1) + ey(36.5, 47, 3.1) + p('M26,53 h6 l-3,3.6 z', '#ff6f91', { f: '#ff6f91', n: 1 }) + ln('M29,56.6 v1.8 M25,60 q2,2.2 4,-.6 q2,2.8 4,.6', INK, 1.5);
    return s + ln('M16,56 l-11,-3 M16,59 l-11,2 M42,56 l11,-3 M42,59 l11,2', ol(c), 1.2) + bl(14, 63, 3.2) + bl(44, 63, 3.2) + hl(22, 38, 6, 2.6, -18, .45); });
  // a mouse, the whole body from the side: it sits up and holds a piece of cheese; a pointed snout with whiskers and a pink nose, big thin round ears, a long thin pink tail that curls
  add('mouse', 'animals', function () { var c = '#b3aec6', W = '#f3f0f8', P = '#f590b0', E = '#ffbdd0', D = tone(c, -.2), Y = '#ffd23f', s = sd(52, 34);
    s += tl('M64,87 C80,92 97,87 95,73 C93,62 82,61 81,69 C80.6,75 86,77 89,73', P, 2.2);
    s += ci(29, 19, 10.5, c, { f: D }) + ci(29, 19, 6.4, E, { f: tone(E, -.15), n: 1 });
    s += p('M40,89 C29,76 32,58 44,53 C58,49 71,61 70,77 C69,86 62,90 54,90 Z', c) + p('M38.6,85 C33,75 34,64 40,58 C45,64 46,77 43,88 Z', W, { f: W, n: 1 });
    s += e(58, 79, 11, 10.5, c) + e(47, 89, 10, 3.2, P, { w: 1.8 });
    s += p('M53,37 C53,27 41,24 33,28 C25,32 15,40 9,46 C7.6,49 9.6,51.4 13,51.4 C22,53.4 35,53.4 43,51 C49,49 53,43 53,37 Z', c) + p('M12,50.4 C20,47.4 32,47.6 41,50.6 C33,52.6 21,52.6 13,51 Z', W, { f: W, n: 1 });
    s += ln('M18,46 l-9,-8 M18.6,48 l-12,7 M20,49 l-6,9', ol(c), 1.1) + ci(9, 47.6, 2.7, '#ff6f91', { w: 1.4 });
    s += ci(46, 21, 13.5, c) + ci(46, 21, 9, E, { f: E, n: 1 }) + hl(41, 15, 3.6, 1.8, -30, .6);
    s += p('M11,70 L30,56 L33,71 Z', Y, { w: 2 }) + '<g fill="' + tone(Y, -.28) + '"><circle cx="24" cy="65" r="2.2"/><circle cx="18" cy="68" r="1.3"/><circle cx="28.6" cy="61" r="1.2"/></g>';
    s += tl('M45,60 C41,65 36,66.4 31,65.4', c, 3.6) + ci(30, 65.4, 2.5, P, { w: 1.6 });
    return s + ey(30, 38, 3.2) + bl(37, 45.4, 3.2) + hl(36, 30, 5, 2, -24, .45); });
  // a squirrel, the whole body from the side: it sits up, a very big bushy tail curls up behind its back, and it holds an acorn in its paws
  add('squirrel', 'animals', function () { var c = '#cf6a2a', W = '#ffe9c8', D = tone(c, -.2), A = '#e9b04c', N = '#8a5226';
    var s = sd(54, 34) + p('M58,88 C74,92 91,88 94,74 C96,64 91,54 94,44 C96,36 98,28 96,20 C93,9 80,5 72,11 C62,18 61,32 65,46 C69,58 66,68 56,72 Z', c);
    s += p('M78,82 C87,76 87,62 84,50 C81,38 87,26 84,16 C76,14 70,22 71,34 C72,46 78,58 76,70 C75,76 72,80 78,82 Z', c, { f: tone(c, .3), n: 1, op: .6 });
    s += p('M38,88 C29,72 33,54 45,50 C59,47 70,60 68,77 C67,86 60,90 52,90 Z', c) + p('M37,84 C32,72 34,60 41,54 C46,60 47,76 43,86 Z', W, { f: W, n: 1 });
    s += e(57, 78, 11.5, 11, c) + e(46, 88.6, 11.5, 3.8, c, { w: 2 });
    s += e(36, 20, 3.6, 5.6, c, { f: D, t: 'rotate(-8 36 20)' }) + e(46, 20, 4.4, 6.8, c, { t: 'rotate(16 46 20)' }) + e(46.2, 20.6, 2, 4, '#ffb3c8', { f: '#ffb3c8', n: 1, t: 'rotate(16 46 20)' });
    s += e(37, 36, 15.5, 13.5, c, { t: 'rotate(-10 37 36)' }) + e(29, 41.6, 8.5, 6.2, W, { f: W, n: 1 }) + e(22, 38.6, 2.4, 2, INK, { f: INK, n: 1 }) + ln('M23,42.6 q3,3 6,1', INK, 1.6);
    s += e(21, 56, 6.2, 7.2, A) + p('M14.2,54 C13.8,46.6 28.2,46.6 27.8,54 C24,56 18,56 14.2,54 Z', N, { w: 2 }) + ln('M21,48.6 v-3', ol(N), 2.2);
    s += tl('M44,57 C38,62 32,63 27,61', c, 4.2) + ci(26.6, 61, 2.8, c, { w: 1.8 });
    return s + ey(33, 33.4, 3.1) + bl(37, 42.4, 3.4) + hl(34, 26, 6, 2.4, -18, .45) + hl(78, 15, 6, 2.6, -30, .35); });
  // a frog, the whole body from the side: it sits on a lily pad, the head raised; a big folded hind leg with a long webbed foot, front legs with toes, bulging eyes on top of the head, a wide mouth
  add('frog', 'animals', function () {
    var c = '#62c644', L = '#e2f7ac', D = tone(c, -.2), P = '#3fae7a', K = ol(c), s = p('M50,77 C76,77 97,80.4 97,85 L78,86 L94,89.4 C86,92 68,93 50,93 C24,93 3,89.6 3,85 C3,80.4 24,77 50,77 Z', P, { w: 2 }) + ln('M50,86.6 L24,82.6 M50,86.6 L18,90 M50,86.6 L70,82', tone(P, .35), 1.4, .7);
    s += ci(19, 34, 7.6, c, { f: D }) + ci(18, 33.4, 4.6, WHT, { w: 1.6, s: K }) + ey(17.4, 33.8, 2.5);
    s += tl('M19,62 C19,70 15,76 13,82', D, 4.4) + tl('M13,83.4 l-6.4,1 M13,83.4 l-3.4,4.4 M13,83.4 l3,4.6', D, 2);
    s += p('M9,50 C10,42 20,37 31,37 C50,38 70,50 80,66 C85,76 80,85 68,85 L36,85 C22,82 9,66 9,50 Z', c);
    s += p('M11,53.4 C20,58.6 32,58.6 41,51.6 C46,62 52,76 60,84 L37,84 C23,81 12,68 11,53.4 Z', L, { f: L, n: 1 });
    s += '<g fill="' + D + '" opacity=".55"><ellipse cx="50" cy="45" rx="3.4" ry="2.4"/><ellipse cx="60" cy="50" rx="2.6" ry="2"/><ellipse cx="43" cy="42" rx="2" ry="1.6"/></g>';
    s += p('M57,85.6 L43,79 L39,85.4 L43,91 Z', L, { w: 1.6, s: K }) + tl('M76,85.4 L57,85.6', c, 4.8) + tl('M57,85.6 L43,79.4 M57,85.6 L39.4,85.4 M57,85.6 L43.4,90.6', c, 2.2);
    s += p('M82,82 C68,87 50,77 50,64 C52,55 63,55 71,61 C80,67 86,75 82,82 Z', c) + '<g fill="' + D + '" opacity=".55"><ellipse cx="66" cy="66" rx="2.8" ry="2"/><ellipse cx="74" cy="74" rx="2.2" ry="1.7"/></g>';
    s += tl('M29,84 l-8,1.4 M29,84 l-4,5.6 M29,84 l4.6,5', c, 2.2) + tl('M35,60 C39,68 33,75 29.4,83', c, 5.4);
    s += ci(31, 33, 9.6, c) + ci(30, 32, 6.5, WHT, { w: 1.8, s: K }) + ey(29.2, 32.6, 3.6);
    return s + ln('M10.6,51.6 C20,57.4 32,57.4 41,50.4', INK, 2.2) + ci(13, 46, .9, K, { f: K, n: 1 }) + bl(40, 56, 3.6) + hl(46, 42.6, 7, 2.2, 24, .45) + hl(64, 59.6, 4.6, 1.8, 30, .4);
  });
  // a leg with a hoof, from the side, the animal looks to the left: x where it stands, y where it leaves the body, w half its width there; hind: the hock bends back; far: the darker leg of the other side
  function hleg(x, y, w, c, H, hind, far) {
    var m = n1(y + (85 - y) * .5), k = hind ? 3.4 : 0, a = n1(x + k - w * .6), b = n1(x + k + w * .66);
    return p('M' + n1(x + k - w * (hind ? 1.5 : 1)) + ',' + y + ' C' + n1(x + k - w) + ',' + n1(m - 6) + ' ' + a + ',' + n1(m - 3) + ' ' + a + ',' + m + ' L' + n1(x - w * .56) + ',86 h' + n1(w * 1.12) + ' L' + b + ',' + m + ' C' + b + ',' + n1(m - 3) + ' ' + n1(x + k + w * 1.2) + ',' + n1(m - 6) + ' ' + n1(x + k + w * (hind ? 1.3 : 1)) + ',' + y, c, { f: tone(c, far ? -.26 : -.08) }) +
      p('M' + n1(x - w * .7) + ',85 L' + n1(x - w * 1.05) + ',90.4 H' + n1(x + w * .8) + ' L' + n1(x + w * .7) + ',85 Z', H, { w: 1.8, f: far ? tone(H, -.2) : null });
  }
  // a horse-like animal from the side. o: on (marks on the body), neck, face (marks), ear (its length), mz (the muzzle), tail
  function equine(C, M, o) {
    o = o || {}; var L = o.mz || tone(C, .38), ear = o.ear || 13;
    return T.quad({ c: C, bx: 61, by: 58, bw: 26, bh: 15.5, lw: 6.6, hoof: M, on: o.on, tail: o.tail || p('M84,50 C96,48 99,66 93,84 C89,86 86,84 87,80 C89,70 86,62 81,57 Z', M),
      head: p('M35,64 C30,52 28,42 30,32 C36,22 48,24 50,32 C54,40 56,48 56,56 Z', C) + (o.neck || '') + p('M38,17 C48,15 55,23 53,31 C58,35 60,42 57,48 C60,52 59,58 56,60 L49,54 C50,46 47,38 43,32 C43,26 40,23 36,24 Z', M) +
        p('M31,23 L' + n1(30 - ear * .1) + ',' + n1(22 - ear) + ' L40,19 Z', C) + e(25, 34, 15.5, 11.5, C, { t: 'rotate(-28 25 34)' }) + (o.face || '') + e(13.5, 41, 8.4, 7.4, L, { t: 'rotate(-28 13.5 41)', w: 2.2 }) + e(10.5, 41.5, 1.4, 2, M, { f: M, n: 1 }) + ln('M12,46.5 q4,2.6 8,-.4', M, 1.8) + ey(28, 31.5, 3.2) + bl(23, 40, 3.4) + hl(22, 27, 5, 2.2, -28, .45) });
  }
  // a donkey, the whole body from the side: very long upright ears, a big head with a pale muzzle, a short stiff mane, a pale belly, a thin tail with a tuft
  add('donkey', 'animals', function () { var c = '#a59fb5', M = '#5a5468', W = '#f4f0f8', D = tone(c, -.2), s = sd(58, 34);
    s += tl('M85,50 C91,54 92,61 90,69', c, 2.4) + p('M90,66 C85,72 86,82 90,86 C95,82 95,72 90,66 Z', M, { w: 2 });
    s += hleg(48, 62, 4, c, M, 0, 1) + hleg(68, 60, 4, c, M, 1, 1);
    s += p('M39,26 C42,21 46,22 47.6,25.6 C51,25 53.4,28 53,31.6 C56.6,32 58.4,35.4 57.4,38.6 C60.6,40 61.6,43.6 60,46.4 C62.4,48 62.4,51 60,52 L52,52 C47,46 43,40 41,31 Z', M, { w: 2 });
    s += p('M34,24 C33,13 37,6 42,4 C46,10 44,19 40,26 Z', c, { f: D });
    s += p('M38,50 C48,44 72,44 82,48 C89,52 89,64 83,68 C72,73 50,73 42,69 C35,65 33,56 38,50 Z', c) + p('M43,67 C54,62 72,62 82,66.4 C72,71 52,71.4 43,67 Z', W, { f: W, n: 1 });
    s += hleg(40, 60, 4.6, c, M) + hleg(77, 57, 4.6, c, M, 1);
    s += p('M37,68 C31,60 27,50 27,40 L42,31 C44,41 49,47 56,50 C52,60 44,66 37,68 Z', c);
    s += p('M26,22 C35,19 44,25 43,35 C42,42 36,45 30,45 C26,51 19,56 12,55 C6,54 4,47 7,43 C11,36 17,26 26,22 Z', c);
    s += e(11.6, 48.4, 7.4, 6.4, W, { w: 2, s: ol(c), t: 'rotate(-32 11.6 48.4)' }) + e(8.4, 46.6, 1.3, 1.9, M, { f: M, n: 1, t: 'rotate(-20 8.4 46.6)' }) + ln('M9.6,52 q4,2.2 7.6,-1', M, 1.7);
    s += p('M27,24 C22,14 25,6 30,3 C36,8 37,16 36,23 Z', c) + p('M29.4,21 C26.6,14 28,9.6 30.4,7.4 C33,11 33.6,16 33,21 Z', '#f4a9c0', { f: '#f4a9c0', n: 1 });
    s += p('M30,23.4 C31,20 37,19.6 39,22.6 C37,25.6 33,26 30,23.4 Z', M, { w: 1.6 });
    return s + e(29, 33.4, 4.8, 5.2, W, { f: W, n: 1 }) + ey(29, 33.6, 3.2) + bl(24, 42, 3.4) + hl(20, 31, 4.6, 2, -52, .45) + hl(56, 49.6, 9, 2.4, -4, .4); });
  add('zebra', 'animals', function () { var K = '#3a3448'; return equine('#ffffff', K, { mz: '#55506a', on: ln('M46,46 q3,12 -1,23 M55,43.5 q4,14 0,29 M64,43 q4,15 0,31 M73,44 q4,14 0,28 M81,48 q2,10 -1,19', K, 3.6), neck: ln('M33,54 l14,-5 M31,45 l15,-6', K, 3.4), face: ln('M30,26 l5,5 M24,25 l3,6', K, 2.6) }); });
  function hornHead(c, o) { // the head of a goat or a deer, looking to the left
    return (o.horn || '') + e(12, 34, 7, 4, c, { t: 'rotate(-20 12 34)' }) + e(40, 32, 7, 4, c, { t: 'rotate(20 40 32)' }) + e(26, 42, 13.5, 13, c) + (o.beard || '') + e(22, 50, 8.5, 6.4, o.mz || tone(c, .5), { w: 2 }) + e(21, 47.6, 3, 2, o.nose || '#ff6f91', { f: o.nose || '#ff6f91', n: 1 }) + ey(20, 40, 2.7) + ey(32, 40, 2.7) + hl(21, 33, 5, 2.2, -20, .5);
  }
  // a goat, the whole body from the side: two horns curved back, a beard under the chin, a long face, a short tail turned up, slim legs with hooves, a bell on a collar
  add('goat', 'animals', function () { var c = '#f6f0e8', H = '#b9976a', F = '#6e5a4a', K = ol(c), s = sd(58, 32);
    s += p('M83,51 C83,42 87,37 92,38 C93,44 91,50 87,54 Z', c) + hleg(48, 62, 3.4, c, F, 0, 1) + hleg(69, 60, 3.4, c, F, 1, 1);
    s += p('M40,50 C50,45 72,45 82,48 C88,51 88,62 83,66 C72,70 50,70 43,67 C36,63 35,55 40,50 Z', c);
    s += hleg(41, 60, 3.8, c, F) + hleg(78, 57, 3.8, c, F, 1);
    s += p('M39,66 C34,58 31,48 31,38 L43,32 C45,42 49,47 55,50 C51,58 45,64 39,66 Z', c);
    s += tl('M32,45 L46.4,40.6', RED, 2.4) + ci(33.6, 50.4, 3.6, YEL, { w: 1.6 }) + ci(33.6, 51.6, .9, K, { f: K, n: 1 });
    s += p('M37,21 C38,12 44,7 51,8 C54,9 53,12 50,12.6 C46,14 44,18 43,24 Z', H, { f: tone(H, -.2) });
    s += p('M15,48 C12,56 14,63 18,66 C21,61 23,54 22,47 Z', c);
    s += p('M27,20 C35,18 43,23 42,32 C41,38 36,41 31,41 C28,46 22,50.4 16,49.6 C11,49 9,44 11,40.6 C14,33 19,23 27,20 Z', c);
    s += p('M29,21 C27,11 33,4 42,4 C45,5 45,8 42,8.6 C37,10 36,15 37,22 Z', H) + ln('M30.6,13.6 l5,2 M33.4,9 l4.4,3', tone(H, -.35), 1.3, .7);
    s += e(42.6, 30, 7.4, 3.6, c, { t: 'rotate(24 42.6 30)' }) + e(43, 30.4, 4.6, 1.7, PNK, { f: '#ffb3c8', n: 1, t: 'rotate(24 43 30.4)' });
    s += e(11.6, 42.4, 2.6, 2, PNK, { f: '#ff8fb1', n: 1, t: 'rotate(-30 11.6 42.4)' }) + ln('M13,47 q3.6,1.6 6.6,-1', K, 1.6);
    return s + ey(28, 30.4, 3) + bl(24, 38.6, 3.2) + hl(22, 27, 4, 1.8, -50, .5) + hl(56, 49.6, 9, 2.2, -4, .45); });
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
  // a kangaroo, the whole body from the side: it stands upright on a big hind leg with a long foot, small arms, long ears, a thick tail on the ground, and a joey looks out of the pouch
  add('kangaroo', 'animals', function () {
    var c = '#d08a4e', L = '#f6dcb4', D = tone(c, -.2), K = ol(c);
    var s = sd(60, 38) + p('M60,64 C76,68 84,82 96,84 C100,85 100,90 95,90.5 C82,92 66,90 56,84 Z', c);
    s += e(31, 9, 4, 10.5, c, { f: D, t: 'rotate(-12 31 9)' });
    s += p('M30,34 C34,28 46,28 52,36 C63,48 72,62 70,76 C68,86 58,88 50,86 C40,82 37,70 36,58 C35,50 30,42 30,34 Z', c);
    s += e(41, 10, 4.2, 11, c, { t: 'rotate(14 41 10)' }) + e(41.4, 11, 1.9, 7, '#ffb3c8', { f: '#ffb3c8', n: 1, t: 'rotate(14 41 10)' });
    s += e(31, 25, 12, 9.5, c, { t: 'rotate(-14 31 25)' }) + e(21, 29.6, 8, 5.8, L, { w: 2, s: K, t: 'rotate(-14 21 29.6)' }) + e(14.6, 29, 2.4, 1.9, INK, { f: INK, n: 1 }) + ln('M17,33.6 q3,2 6,.4', K, 1.6);
    s += e(36.4, 53, 1.8, 4.2, c, { w: 1.6, t: 'rotate(-10 36.4 53)' }) + e(42.4, 53, 1.8, 4.2, c, { w: 1.6, t: 'rotate(12 42.4 53)' }) + ci(39, 60, 6.4, c, { w: 2 }) + e(34.6, 62, 3.4, 2.6, L, { f: L, n: 1 }) + ci(32.6, 61, 1, INK, { f: INK, n: 1 }) + ey(38.6, 58.6, 1.7);
    s += p('M32,63 C36,67 46,67 51,62 C52,73 48,80 42,81 C36,80 32,73 32,63 Z', L, { w: 2, s: K });
    s += e(58, 72, 13, 14.5, c, { t: 'rotate(-18 58 72)' }) + p('M37,84.4 C32.6,84.4 32.6,91 37,91 L65,91 C70.6,91 70.6,82.6 65,82.6 Z', c, { w: 2.2 });
    s += tl('M45,39 C41,45 35,47 29,46', c, 3.8) + ci(28.6, 46, 2.6, c, { w: 1.8 });
    return s + ey(31, 22.6, 2.8) + bl(34, 30, 3.2) + hl(31, 17.6, 5, 2, -20, .45) + hl(54, 46, 6, 2.6, 40, .35);
  });
  add('crocodile', 'animals', function () {
    var c = '#58b85a', L = '#d6f0a8', D = tone(c, -.2);
    return sd(52, 44, 90, 4) + r(30, 74, 9, 13, 3, D, { f: D }) + r(62, 74, 9, 13, 3, D, { f: D }) + p('M40,56 l5,-8 l5,8 l5,-8 l5,8 l5,-8 l5,8 l5,-7 l5,8 Z', D, { w: 2 }) + p('M26,60 C40,52 66,54 80,62 C90,68 96,62 99,56 C98,74 88,82 74,82 L28,84 Z', c) +
      p('M34,82 L74,80 C70,86 50,88 34,86 Z', L, { f: L, n: 1 }) + ci(33, 55, 7, c) + p('M2,70 C4,60 22,58 36,60 L38,82 L8,82 C3,80 1,75 2,70 Z', c) + ln('M6,76 l3,-3.4 l3,3.4 l3,-3.4 l3,3.4 l3,-3.4 l3,3.4 l3,-3.4 l3,3.4', WHT, 2.2) + ci(8, 66, 1.3, D, { f: ol(c), n: 1 }) + ci(33, 54, 4, WHT, { w: 1.6 }) + ey(32.4, 54.6, 2.2) + r(36, 78, 10, 12, 3, c) + r(68, 78, 10, 12, 3, c) + hl(54, 62, 14, 2.4, 4, .4);
  });
  // a long body like a tube: a smooth line through the points P, wf(t) half its width at t = 0..1 -> { d: its outline, at(t): [x, y, the angle there] }
  function tube(P, wf) {
    var S = [], i, j, n = P.length, a, b, c, d, t, m, A = '', B = '';
    function cr(k) { return .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t); }
    for (i = 0; i < n - 1; i++) { a = P[i ? i - 1 : 0]; b = P[i]; c = P[i + 1]; d = P[i + 2 < n ? i + 2 : n - 1]; for (j = 0; j < 8; j++) { t = j / 8; S.push([cr(0), cr(1)]); } }
    S.push(P[n - 1]); m = S.length - 1;
    function at(t) { var k = Math.round(t * m), q = S[Math.min(m, k + 1)], o = S[Math.max(0, k - 1)]; return [S[k][0], S[k][1], Math.atan2(q[1] - o[1], q[0] - o[0])]; }
    for (i = 0; i <= m; i++) { a = at(i / m); b = wf(i / m); A += (i ? 'L' : 'M') + n1(a[0] + Math.sin(a[2]) * b) + ',' + n1(a[1] - Math.cos(a[2]) * b); B = 'L' + n1(a[0] - Math.sin(a[2]) * b) + ',' + n1(a[1] + Math.cos(a[2]) * b) + B; }
    return { d: A + B + 'Z', at: at };
  }
  // a snake: one long body that winds over the ground and narrows to the tail, the head raised, a row of diamonds along the back, a forked tongue
  add('snake', 'animals', function () {
    var c = '#6cc24a', Y = '#ffe066', i, q, k, s = sd(52, 42), m = '';
    var b = tube([[24, 22], [27, 34], [31, 46], [46, 53], [64, 51], [80, 51], [88, 59], [80, 68], [62, 69], [42, 68], [24, 70], [14, 78], [22, 86.6], [42, 87], [64, 86], [82, 86.6], [97, 84]], function (t) { return t < .1 ? 4.8 + t * 12 : Math.max(.5, 6 * Math.min(1, (1 - t) / .36)); });
    for (i = 0; i < 15; i++) { q = b.at(.1 + i * .056); k = Math.min(1, (1 - (.1 + i * .056)) / .36); m += g('<path d="M-3.6,0 L0,-2.6 L3.6,0 L0,2.6 Z"/>', n1(q[0]), n1(q[1]), n1(.4 + k * .6), Math.round(q[2] * 57.3)); }
    s += p(b.d, c) + '<g fill="' + Y + '" stroke="' + tone(c, -.3) + '" stroke-width="1">' + m + '</g>';
    s += ln('M10,24 l-5,1.6 l-3,-2.4 M5,25.6 l-2.4,3.4', RED, 1.7) + e(22, 20, 13, 9, c, { t: 'rotate(-8 22 20)' });
    return s + ey(19, 17.4, 3.1) + ci(11, 19.6, .8, ol(c), { f: ol(c), n: 1 }) + ln('M10.6,24.4 q5,3 10,.6', INK, 1.8) + bl(25, 24, 3.2) + hl(24, 13.6, 5, 2, -14, .5) + hl(60, 47.6, 9, 1.4, -4, .4);
  });
  // a turtle, the whole body from the side, walking: a high shell of plates with a rim, a wrinkled neck stretched out, four sturdy legs with claws, a small pointed tail
  add('turtle', 'animals', function () {
    var c = '#7bc96a', D = tone(c, -.34), K = ol(c), S = '#c47f38', P = '#eab45e', R = '#f6d68c', O = { w: 1.6, s: tone(S, -.3) }, s = sd(54, 38);
    s += p('M86,66 L98,75 L85,76 Z', c) + p('M43,72 L40,89 C40,91 42,91 44,91 L53,91 L56,72 Z', c, { f: D }) + p('M70,72 L77,88 C78,91 80,91 82,91 L88,91 C89,84 86,77 82,71 Z', c, { f: D });
    s += p('M34,71 C24,71 15,62 12,50 L25,45 C27,53 31,58 38,61 Z', c) + ln('M17.6,59 q3,-3.4 7.4,-3.6 M22,65 q3,-3.4 7.4,-3.6', K, 1.4, .6);
    s += e(14.6, 42, 11, 9.2, c, { t: 'rotate(-12 14.6 42)' });
    s += p('M25,70 C22,42 42,26 58,26 C76,26 92,44 89,70 Z', S);
    s += p('M48,32 L66,32 L73,46 L66,60 L48,60 L41,46 Z', P, O) + p('M31,60 C31,51 35,43 41,37.6 L44.4,36 L37,46 L43.6,60 Z', P, O) + p('M83,60 C83,51 79,43 73,37.6 L69.6,36 L77,46 L70.4,60 Z', P, O);
    s += p('M21,69 C21,65.4 24,64 28,64 Q57,67.6 86,64 C90,64 93,65.4 93,69 C93,73.6 90,75 86,75 Q57,78.6 28,75 C24,75 21,73.6 21,69 Z', R, { w: 2, s: tone(S, -.3) }) + ln('M36,66 v9.4 M50,67 v9.6 M64,67 v9.6 M78,66 v9.4', tone(S, -.3), 1.4, .7);
    s += p('M31,73 C28,78 23,82 21,87 C20,90.4 22,91 25,91 L36,91 C40,86 43,80 45,74 Z', c) + p('M64,74 C66,80 65,85 63,88 C62,90.6 64,91 66,91 L77,91 C81,86 82,79 80,73 Z', c);
    s += ln('M23.4,90.4 v-2.4 M27,90.6 v-2.4 M30.6,90.6 v-2.4 M65.4,90.4 v-2.4 M69,90.6 v-2.4 M72.6,90.6 v-2.4', WHT, 1.5) + ln('M31,80 q2,-2 4,0 M35,76 q2,-2 4,0 M69,80 q2,-2 4,0 M72,76 q2,-2 4,0', K, 1.2, .5);
    return s + ey(11.6, 40, 2.9) + ln('M5.6,45.6 q4,3.2 8.6,1.4', INK, 1.8) + bl(18, 46.6, 3.2) + hl(15, 35.6, 4.6, 1.8, -16, .5) + hl(42, 33, 7, 2.4, -32, .45);
  });
  add('rooster', 'animals', function () {
    var c = '#d9541e', H = '#ffb52e', W = '#9c3414', Y = '#f0a020', s = sd(54, 30);
    function tf(k, col) { return g(p('M0,0 C-4,-34 18,-57 31,-45 C39,-36 38,-10 33,6 C34,-14 31,-33 24,-35 C16,-35 14,-16 15,2 Z', col, { w: n1(2.4 / k) }), 62, 60, k); }
    s += tf(1, '#1f7f8a') + tf(.75, '#2f6fd0') + tf(.48, '#2a9a5a');
    s += leg(47, 74, Y, 2.6) + leg(59, 74, Y, 2.6) + tl('M59,82 l4.4,-1.6', Y, 1.6);
    s += p('M23,30 C19,44 21,62 33,72 C43,80 62,79 72,69 C78,61 77,51 68,48 C58,45 49,46 45,38 C43,32 43,26 41,21 Z', c);
    s += wing(45, 55, .92, 14, W, '#e87a2e');
    s += p('M22,26 C18,38 20,49 25,56 L29,50 L33,58 L37,51 L42,57 L46,48 C47,40 44,30 41,21 Z', H);
    s += p('M21,17 C16,7 22,2 27,9 C28,0 36,0 36,8 C40,2 46,6 43,13 C47,12 49,18 44,21 L24,22 Z', RED, { w: 2 });
    s += p('M23,25 L11,30 L23,28 Z', Y, { w: 1.8 }) + p('M23,19 L8,21 L23,25 Z', Y, { w: 1.8 });
    s += ci(32, 22, 10.4, H) + p('M23,28 C18,35 20,44 25,44 C30,42 30,34 28,28 Z', RED, { w: 2 });
    return s + ey(28, 20, 2.7) + bl(35, 26, 3) + hl(30, 15, 4, 1.8, -20, .5);
  });
  add('chick', 'animals', function () {
    var c = '#ffe066', s = sd(52, 32);
    s += p('M62,73 l4,5 l4,-6 l4,6 l4,-6 l4,6 l4,-6 l4,2 C91,86 84,91 76,91 C68,91 61,86 62,73 Z', CRM);
    s += leg(38, 80, ORG, 2) + leg(48, 81, ORG, 2);
    s += ci(44, 64, 19, c) + p('M44,62 C51,55 61,59 62,67 Q58,72 55,69 Q52,74 48,70 C45,68 44,66 44,62 Z', '#ffc933', { w: 2 });
    s += ln('M33,27 q-4,-8 1,-9 M36,26.6 q3,-7 7,-4', ol(c), 2.2) + ci(33, 41, 15, c) + p('M21,39 L9,43 L21,47 Z', ORG, { w: 1.8 });
    return s + ey(28, 38, 3) + bl(37, 47, 3.4) + hl(30, 31, 5, 2.2, -20, .6);
  });
  add('parrot', 'animals', function () {
    var c = RED, B = '#a9703f', F = '#8a8496', s = sd(40, 24);
    s += r(20.6, 66, 5.4, 24, 2, B) + e(23.4, 90, 12, 3.2, B, { w: 2 });
    s += p('M53,56 C57,70 65,84 76,93 C78,85 73,67 65,53 Z', BLU) + p('M48,58 C50,72 56,86 65,94 C68,87 64,71 58,55 Z', c);
    s += r(9, 64, 68, 6.4, 3.2, B) + e(45, 45, 16.5, 21.5, c, { t: 'rotate(-14 45 45)' });
    s += tl('M39,65 v3 M44,65 v3 M50,65 v3 M55,65 v3', F, 2.4);
    s += wing(45, 37, .96, 70, BLU, YEL) + p('M38,37 C40,30 50,29 54,35 C52,41 44,43 38,37 Z', c, { w: 2 });
    s += ci(37, 22, 12.6, c) + e(31, 22, 6.8, 6.2, WHT, { f: '#fff', n: 1 });
    s += p('M25,28 C21,29 18,32 19,36 C24,36 28,34 28,30 Z', DRK, { w: 1.8 }) + p('M27,13 C16,12 10,21 14,35 C16,30 20,28 27,28 Z', '#ffcf5a', { w: 2 });
    return s + ey(32, 21, 2.7) + hl(38, 13, 4.6, 2, -16, .5);
  });
  add('eagle', 'animals', function () { // a bald eagle
    var c = '#7a4a2a', R = '#8f97ab', L = '#a8703f', D = tone(c, -.3), wg = 'M41,44 C32,26 16,14 4,14 C2,22 5,27 9,29 C4,33 6,40 11,41 C7,46 10,52 16,52 C13,57 18,62 24,60 C23,65 29,68 34,64 C38,61 41,56 42,52 Z', cov = 'M41,45 C32,29 18,19 8,18 C10,24 16,28 22,30 C22,36 28,40 34,42 C36,46 39,48 41,49 Z', s = sd(50, 30);
    s += p('M24,91 C24,81 36,76 50,77 C64,76 76,81 76,91 Z', R);
    s += p(wg, c) + p(cov, L, { f: L, n: 1 }) + p(mir(wg), c) + p(mir(cov), L, { f: L, n: 1 });
    s += e(50, 56, 14.5, 19.5, c) + ln('M43,60 Q46,64 50,60 Q54,64 57,60', L, 1.8);
    s += e(43, 76.4, 5, 3.2, YEL, { w: 1.8 }) + e(57, 76.4, 5, 3.2, YEL, { w: 1.8 });
    s += p('M37,28 C36,40 39,48 42,50 L46,45 L50,52 L54,45 L58,50 C61,48 64,40 63,28 Z', WHT);
    s += ci(50, 25, 12.6, WHT) + p('M41,21 C31,19 25,25 28,37 C30,32 35,31 42,31 Z', YEL, { w: 2 });
    return s + ey(46.4, 23.6, 2.8) + ln('M41,18.6 L51,20.6', '#5a5468', 2.6) + bl(52, 31, 3);
  });
  add('owl', 'animals', function () {
    var c = '#a8703f', L = '#f6e3bd', D = tone(c, -.28), B = '#8a5a34', Y = '#ffd23f', wg = 'M27,43 C16,51 16,68 25,80 Q27,74 30,77 Q31,70 34,72 C38,61 36,49 27,43 Z', wl = 'M24,58 Q28,62 33,59 M24,67 Q28,71 33,68', s;
    s = p('M42,78 L41,90 Q45,95 50,90 Q55,95 59,90 L58,78 Z', c, { f: D });
    s += p('M5,80 C30,77 70,77 95,79 C98,81 98,85 95,86 C70,85 30,85 5,87 C1,86 1,81 5,80 Z', B) + leaf(83, 79, -38, 13);
    s += e(50, 57, 24, 25, c) + e(50, 62, 15.5, 18, L, { f: L, n: 1 });
    s += ln('M40,55 l3,3 l3,-3 M52,55 l3,3 l3,-3 M46,61 l3,3 l3,-3 M39,67 l3,3 l3,-3 M53,67 l3,3 l3,-3 M46,73 l3,3 l3,-3', c, 2);
    s += p(wg, c, { f: D }) + p(mir(wg), c, { f: D }) + ln(wl, c, 1.6) + ln(mir(wl), c, 1.6);
    s += tl('M36,79 v3 M40,79 v4 M44,79 v3 M56,79 v3 M60,79 v4 M64,79 v3', ORG, 2.8);
    s += p('M26,27 L20,4 L43,17 Z', c) + p('M74,27 L80,4 L57,17 Z', c);
    s += e(50, 33, 28, 20.5, c) + p('M36,18 Q50,24 64,18 L50,37 Z', D, { f: D, n: 1 });
    s += ci(37, 35, 13.4, L, { f: L, s: D, w: 2 }) + ci(63, 35, 13.4, L, { f: L, s: D, w: 2 });
    s += ci(38, 35, 8.6, Y, { w: 1.8 }) + ci(62, 35, 8.6, Y, { w: 1.8 }) + ey(38.6, 35, 5.2) + ey(61.4, 35, 5.2);
    s += p('M46,41 Q50,39 54,41 Q53,49 50,52 Q47,49 46,41 Z', ORG, { w: 1.8 });
    return s + bl(29, 44, 3.2) + bl(71, 44, 3.2) + hl(36, 19, 7, 2.6, -18, .4);
  });
  add('penguin', 'animals', function () {
    var c = '#2e3350', fl = 'M27,44 C13,50 7,62 9,72 C18,70 26,62 31,54 Z', s = e(50, 90, 38, 5.6, '#d6f1ff', { f: '#d6f1ff', s: '#8fc8ea', w: 2 });
    s += e(39, 87.6, 9.5, 4, ORG, { w: 2 }) + e(61, 87.6, 9.5, 4, ORG, { w: 2 });
    s += p(fl, c) + p(mir(fl), c);
    s += p('M50,8 C65,8 72,21 72,34 C78,46 80,60 78,72 C76,83 64,87 50,87 C36,87 24,83 22,72 C20,60 22,46 28,34 C28,21 35,8 50,8 Z', c);
    s += '<g fill="#fff"><circle cx="42" cy="32" r="10"/><circle cx="58" cy="32" r="10"/><ellipse cx="50" cy="62" rx="17" ry="21"/></g>';
    s += p('M44,38 Q50,35 56,38 Q55,45 50,47 Q45,45 44,38 Z', ORG, { w: 1.8 });
    return s + ey(42, 32, 3.2) + ey(58, 32, 3.2) + bl(37, 40, 3.2) + bl(63, 40, 3.2) + hl(40, 15, 7, 2.6, -22, .4);
  });
  add('swan', 'animals', function () {
    var W = WHT, d = 'M41,72 C19,64 45,45 36,28 C33,21 27,18 22,21', s = water(56);
    s += ln(d, ol(W), 12.6) + p('M28,78 C26,65 44,59 60,63 C74,65 86,61 97,53 C97,72 86,88 64,88 L42,88 C34,88 29,84 28,78 Z', W);
    s += p('M45,67 C46,49 62,38 82,37 Q79,44 86,45 Q80,50 88,52 Q81,57 88,60 Q80,64 83,68 C70,75 53,75 45,67 Z', W) + ln('M56,63 Q64,52 79,46 M59,69 Q68,60 82,56', GRY, 1.8);
    s += ln(d, '#ffffff', 8.2) + ci(23, 21, 7.6, W) + p('M17,18 C10,20 5,24 3,29 C9,30 14,28 18,25 Z', ORG, { w: 1.8 }) + e(17.6, 20.6, 2.1, 3.8, DRK, { f: DRK, n: 1, t: 'rotate(18 18 21)' });
    return s + water(56, 1) + ey(24.4, 19.6, 2.3) + bl(26, 25, 2.4);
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
  // a ladybug seen from above, on a leaf: round red wing covers with a line down the middle and the same spots on both sides, a black head with two white patches, feelers, six short legs
  add('ladybug', 'animals', function () {
    var K = '#3a3448', lg = 'M31,46 L20,39 L16,41 M24,60 L13,60 L10,64 M29,75 L20,81 L19,86', an = 'M45,24 C43,17 39,13 33,12', s = sd(50, 40);
    s += p('M3,90 C4,58 44,22 97,21 C92,62 60,94 3,90 Z', GRN) + ln('M7,87 C36,72 68,46 93,26 M30,74 l-3,-14 M50,60 l-3,-15 M70,44 l-2,-12 M36,70 l16,5 M58,54 l14,3', tone(GRN, -.25), 1.6, .7);
    s += sd(53, 29, 65, 25) + ln(lg + mir(lg), K, 2.8) + ln(an + mir(an), K, 2) + ci(33, 12, 2.3, K, { f: K, n: 1 }) + ci(67, 12, 2.3, K, { f: K, n: 1 });
    s += e(50, 27, 10.5, 8, K, { f: K }) + p('M30,44 C30,30 40,27 50,27 C60,27 70,30 70,44 Z', K, { f: K });
    s += p('M50,36 C68,36 79,49 79,62 C79,77 66,87 50,87 C34,87 21,77 21,62 C21,49 32,36 50,36 Z', RED) + ln('M50,36 V87', ol(RED), 2);
    s += '<g fill="' + K + '"><ellipse cx="50" cy="43.6" rx="4.6" ry="4"/><circle cx="36" cy="52" r="5.2"/><circle cx="64" cy="52" r="5.2"/><circle cx="31" cy="67" r="4.4"/><circle cx="69" cy="67" r="4.4"/><circle cx="41" cy="77" r="4"/><circle cx="59" cy="77" r="4"/></g>';
    return s + ci(41.6, 31, 4.6, WHT, { f: '#fff', n: 1 }) + ci(58.4, 31, 4.6, WHT, { f: '#fff', n: 1 }) + ey(42, 31.4, 2.5) + ey(58, 31.4, 2.5) + hl(35, 44, 7, 3, -38, .55) + hl(60, 41.6, 4, 1.8, 24, .35);
  });
  // a bug: a brown bug seen from above, as in the photo Yaniv sent (15.12.2026): a small head with feelers, a chest with shoulders, a wide flat oval back in bands, six bent legs
  add('bug', 'animals', function () {
    var c = '#b0502a', L = '#d98a3e', D = tone(c, -.32), H = tone(c, .3), g = '', i, y, w;
    // the legs: a thick thigh and a thin shin, three on each side
    g += tl('M38,37 L20,29 M62,37 L80,29 M34,52 L13,52 M66,52 L87,52 M36,68 L18,78 M64,68 L82,78', L, 2.6);
    g += tl('M20,29 L7,37 M80,29 L93,37 M13,52 L3,66 M87,52 L97,66 M18,78 L14,95 M82,78 L86,95', L, 1.6);
    g += ln('M45,10 C43,3 37,-2 30,-1 M55,10 C57,3 63,-2 70,-1', ol(L), 3.4) + ln('M45,10 C43,3 37,-2 30,-1 M55,10 C57,3 63,-2 70,-1', L, 1.8);
    // the back: a wide oval, then one ridge per band
    g += p('M50,41 C70,41 79,54 78,69 C77,84 65,95 50,97 C35,95 23,84 22,69 C21,54 30,41 50,41 Z', c);
    g += p('M36,62 C44,57 56,57 64,62 C67,74 61,87 50,91 C39,87 33,74 36,62 Z', D, { f: D, n: 1 }).replace('<path', '<path opacity=".5"');
    for (i = 0; i < 5; i++) { y = 53 + i * 8.6; w = [24, 27, 27, 24, 17][i];
      g += ln('M' + (50 - w) + ',' + (y + 2) + ' C' + (50 - w / 2) + ',' + (y - 4) + ' ' + (50 + w / 2) + ',' + (y - 4) + ' ' + (50 + w) + ',' + (y + 2), D, 2.2);
      g += ln('M' + (50 - w + 4) + ',' + (y + 3.6) + ' C' + (50 - w / 2) + ',' + (y - 1.6) + ' ' + (50 + w / 2) + ',' + (y - 1.6) + ' ' + (50 + w - 4) + ',' + (y + 3.6), H, 1.2, .55); }
    // the chest with two round shoulders, and the head
    g += p('M30,38 C28,28 38,25 50,25 C62,25 72,28 70,38 C68,46 60,47 50,47 C40,47 32,46 30,38 Z', tone(c, .06)) + ln('M50,27 L50,46', D, 1.4, .6) + ln('M36,34 C40,30 44,29 47,29', H, 1.6, .6);
    g += ci(50, 17, 11, tone(c, .12));
    g += '<g transform="rotate(148 50 17)">' + ci(44.6, 14.6, 4.4, WHT, { f: '#fff', n: 1 }) + ci(55.4, 14.6, 4.4, WHT, { f: '#fff', n: 1 }) + ey(44.8, 14.6, 2.6) + ey(55.2, 14.6, 2.6) + ln('M46,22 q4,3 8,0', '#fff', 1.7) + bl(40.6, 20, 2.4) + bl(59.4, 20, 2.4) + '</g>'; // (the head points to us, so the face is turned back upright)
    g += hl(64, 88, 8, 3, -42, .5);
    return '<ellipse cx="62" cy="44" rx="33" ry="27" fill="#2a2140" opacity=".13"/><g transform="translate(50 50) rotate(-148) scale(.88) translate(-50 -52)">' + g + '</g>';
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
