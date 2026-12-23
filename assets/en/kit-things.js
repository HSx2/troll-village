// The 2D illustration kit of the English learning pages: clothes, school, toys, sports, music, shapes, tools. Needs kit.js; every object is drawn by the rules written there.
EnKit.ext('things', function (T) {
  'use strict';
  var add = T.add, p = T.p, e = T.e, ci = T.ci, r = T.r, ln = T.ln, hl = T.hl, sd = T.sd, ey = T.ey, bl = T.bl, sm = T.sm, puff = T.puff, tone = T.tone, ol = T.ol, G = T.G, def = T.def, n1 = T.n1, g = T.g, wheel = T.wheel, face = T.face, leaf = T.leaf, tl = T.tl, C = T.C, COL = T.COL,
    INK = C.INK, DEEP = C.DEEP, RED = C.RED, ORG = C.ORG, YEL = C.YEL, GRN = C.GRN, DGR = C.DGR, BLU = C.BLU, SKY = C.SKY, PUR = C.PUR, PNK = C.PNK, BRN = C.BRN, DBR = C.DBR, TAN = C.TAN, CRM = C.CRM, WHT = C.WHT, GRY = C.GRY, DRK = C.DRK;
  add('woolhat', 'winter', function () {
    return sd(50, 28) + ci(50, 24, 10, WHT) + p('M20,70 C18,30 82,30 80,70 Z', RED) + ln('M26,54 l8,-7 l8,7 l8,-7 l8,7 l8,-7 l8,7', '#fff', 3, .85) + r(14, 66, 72, 20, 9, WHT) + ln('M26,70 v12 M38,70 v12 M50,70 v12 M62,70 v12 M74,70 v12', '#c9c2d6', 1.8) + hl(34, 42, 6, 9, 24, .4);
  });
  add('scarf', 'winter', function () {
    var C = '#3f8fe8', D = tone(C, -.16);
    function end(x, rot, c) { return '<g transform="rotate(' + rot + ' ' + x + ' 44)">' + r(x - 9.5, 44, 19, 42, 4, c) + ln('M' + (x - 9.5) + ',66 h19 M' + (x - 9.5) + ',75 h19', '#fff', 3.6, .9) + ln('M' + (x - 6) + ',86 v6 M' + x + ',86 v6 M' + (x + 6) + ',86 v6', ol(C), 2.2) + '</g>'; }
    return sd(50, 30) + end(38, 14, D) + end(60, -10, C) + p('M16,36 C16,20 84,20 84,36 C84,54 16,54 16,36 Z', C) + e(50, 31, 19, 4.6, C, { f: tone(C, -.3), w: 2 }) +
      ln('M22,40 l7,9 M33,44 l6,8 M63,52 l6,-8 M73,49 l6,-9', '#fff', 3.6, .9) + r(41, 43, 18, 13, 5, C, { w: 2.2 }) + hl(30, 27, 8, 2.2, -16, .45);
  });
  add('gloves', 'winter', function () {
    function m(tx, rot, c) { return '<g transform="translate(' + tx + ' 58) rotate(' + rot + ')">' + p('M-13,14 L-13,-14 C-13,-30 11,-30 11,-12 C18,-20 26,-12 20,-4 L12,8 L12,14 Z', c) + r(-15, 12, 29, 12, 5, WHT) + ln('M-8,15 v6 M-1,15 v6 M6,15 v6', '#c9c2d6', 1.6) + hl(-5, -14, 4, 7, 16, .4) + '</g>'; }
    return sd(50, 32) + m(34, -12, PUR) + m(68, 10, PUR);
  });
  add('boots', 'winter', function () {
    function b(tx, c) { return '<g transform="translate(' + tx + ' 0)">' + p('M0,34 L20,34 L20,62 C34,64 42,72 42,82 L42,86 L0,86 Z', c) + r(-2, 84, 46, 7, 3, DRK) + r(-3, 26, 26, 12, 6, WHT) + hl(7, 52, 3, 9, 0, .4) + '</g>'; }
    return sd(50, 36) + b(40, tone(BRN, -.1)) + b(14, BRN);
  });
  add('coat', 'winter', function () {
    var C = '#3fae6c';
    return sd(50, 30) + p('M28,30 L10,64 L22,72 L32,54 Z', C) + p('M72,30 L90,64 L78,72 L68,54 Z', tone(C, -.1)) + p('M30,26 Q50,20 70,26 L76,86 Q50,92 24,86 Z', C) + p('M38,24 L50,40 L62,24 Q50,18 38,24 Z', tone(C, -.25), { f: tone(C, -.25) }) + ln('M50,40 V88', ol(C), 2) +
      ci(44, 52, 2.4, YEL, { w: 1.4 }) + ci(44, 64, 2.4, YEL, { w: 1.4 }) + ci(44, 76, 2.4, YEL, { w: 1.4 }) + r(56, 62, 12, 9, 2, C, { w: 1.8 }) + hl(36, 40, 3, 10, 6, .4);
  });
  add('umbrella', 'winter', function () {
    return sd(56, 20) + ln('M50,40 V80 q0,9 8,9 q7,0 7,-7', DBR, 4) + p('M8,46 C10,10 90,10 92,46 Q85,38 78,46 Q71,38 64,46 Q57,38 50,46 Q43,38 36,46 Q29,38 22,46 Q15,38 8,46 Z', RED) + ln('M50,19 C40,26 36,36 36,46 M50,19 C60,26 64,36 64,46 M50,19 C28,24 22,36 22,46 M50,19 C72,24 78,36 78,46', tone(RED, -.3), 1.8, .7) + r(48, 12, 4, 8, 2, DBR, { f: DBR, n: 1 }) + hl(32, 28, 8, 3.6, -34, .45);
  });
  add('sunhat', 'summer', function () {
    var C = '#f5d27a';
    return sd(50, 40) + e(50, 70, 44, 14, C) + p('M26,68 C24,30 76,30 74,68 Q50,76 26,68 Z', C) + p('M26.4,60 Q50,68 73.6,60 L74,68 Q50,76 26,68 Z', RED, { w: 2 }) + ln('M34,46 q16,-8 32,0', tone(C, -.25), 1.6, .7) + hl(38, 44, 6, 8, 24, .45);
  });
  add('sunglasses', 'summer', function () {
    var L = '#3b3550';
    return sd(50, 34, 82, 4) + ln('M8,50 L3,44 M92,50 L97,44', L, 3.4) + ln('M44,52 q6,-5 12,0', L, 4) + r(8, 44, 38, 30, 13, L) + r(54, 44, 38, 30, 13, L) + ln('M16,62 L28,50 M22,66 L30,58 M62,62 L74,50 M68,66 L76,58', '#fff', 3, .45);
  });
  add('tshirt', 'summer', function () {
    return sd(50, 28) + p('M34,24 Q50,34 66,24 L90,38 L80,54 L70,48 L70,86 Q50,90 30,86 L30,48 L20,54 L10,38 Z', ORG) + p('M34,24 Q50,34 66,24 Q50,42 34,24 Z', tone(ORG, -.28), { f: tone(ORG, -.28) }) + p('M50,56 l3,6 l6.5,.8 l-4.8,4.6 l1.2,6.6 l-5.9,-3.2 l-5.9,3.2 l1.2,-6.6 l-4.8,-4.6 l6.5,-.8 z', WHT, { f: '#fff', n: 1 }) + hl(36, 46, 3, 9, 6, .4);
  });
  add('shorts', 'summer', function () {
    return sd(50, 30) + p('M20,36 L80,36 L86,82 L56,86 L50,58 L44,86 L14,82 Z', BLU) + r(18, 30, 64, 10, 4, tone(BLU, -.2)) + ln('M50,40 V58', ol(BLU), 2) + ln('M18,76 l26,3 M56,79 l26,-3', '#fff', 2.6, .7) + hl(30, 52, 3, 9, 6, .4);
  });

  add('pencil', 'have', function () {
    return sd(50, 26, 90, 3.6) + '<g transform="rotate(-38 50 54)">' + r(20, 46, 50, 16, 2, YEL) + ln('M22,54 h46', tone(YEL, -.25), 1.6, .7) + r(12, 46, 9, 16, 4, PNK) + r(20, 46, 5, 16, 0, GRY, { w: 2 }) + p('M70,46 L88,54 L70,62 Z', '#f6d7a8') + p('M82,51.4 L88,54 L82,56.6 Z', INK, { f: INK, n: 1 }) + '</g>';
  });
  add('bag', 'have', function () {
    var C = '#ff6f5c';
    return sd(50, 28) + ln('M38,28 C38,10 62,10 62,28', DRK, 5) + r(20, 26, 60, 64, 16, C) + r(28, 54, 44, 28, 8, tone(C, -.14)) + ln('M28,62 h44', ol(C), 2) + r(46, 58, 8, 9, 2, YEL, { w: 1.6 }) + ln('M24,42 h52', ol(C), 2) + ci(50, 42, 3, YEL, { w: 1.4 }) + hl(32, 34, 8, 2.6, -10, .45);
  });
  add('kite', 'have', function () {
    return ln('M50,66 C44,74 58,78 52,90', DRK, 1.8) + p('M44,76 l8,-4 v8 z', YEL, { w: 1.4 }) + p('M56,84 l-8,-4 v8 z', PNK, { w: 1.4 }) + p('M50,8 L78,38 L50,68 L22,38 Z', BLU) + p('M50,8 L78,38 L50,38 Z', RED, { w: 2 }) + p('M50,38 L50,68 L22,38 Z', YEL, { w: 2 }) + ln('M50,8 V68 M22,38 H78', ol(BLU), 2) + hl(40, 26, 5, 2.4, -45, .5);
  }, { float: 1 });
  // a scarf as it is worn: a short striped roll where the neck is (its far side just showing behind), a knot, and two long striped ends
  // that hang from the knot, one in front of the other, with fringes
  add('scarf', 'winter', function () { var c = RED, o = ol(c), W = '#fff3e0', F = 'M26,14 C26,9 31,8 35,11 C44,17 56,17 65,11 C69,8 74,9 74,14 L74,24 C74,28 72,30 68,32 C57,37 43,37 32,32 C28,30 26,28 26,24 Z';
    def('ekscarf', '<clipPath id="ekscarf"><path d="' + F + '"/></clipPath>');
    function tail(x, y, w, h, rot, col, ys) { var x0 = x - w / 2, s = '<g transform="rotate(' + rot + ' ' + x + ' ' + y + ')">', k;
      for (k = -2; k <= 2; k++) s += ln('M' + n1(x + k * (w - 4) / 4) + ',' + (y + h - 2) + ' v9', o, 2.4);
      s += r(x0, y, w, h, 3, col); ys.forEach(function (d) { s += r(x0 + 1.2, y + d, w - 2.4, 5.5, 0, W, { f: W, n: 1 }); }); return s + '</g>'; }
    return sd(50, 26) + p('M27,15 C30,3 70,3 73,15 L70,21 H30 Z', c, { f: tone(c, -.3) }) + tail(49, 35, 19, 42, -19, tone(c, -.12), [14, 26]) + tail(43, 36, 21, 47, 3, c, [10, 22, 34])
      + p(F, c, { n: 1 }) + '<g clip-path="url(#ekscarf)">' + ln('M32,4 L28,40 M59.4,8 L60.6,40 M68,4 L72,38', W, 5.5) + '</g>' + p(F, c, { f: 'none' })
      + p('M35,29 C38,26 50,26 53,29 C55,33 53.6,39 51,42 C47,44 41,44 37,42 C34.4,39 33,33 35,29 Z', c, { w: 2.2 }) + ln('M39,31.6 q5,-2.6 10,0', tone(c, .45), 2, .7) + hl(46, 16.6, 5, 1.5, 6, .4); });
  add('woolhat', 'winter', function () { // a knitted hat: a ribbed dome, a folded cuff, a fluffy pompom
    var c = '#3f8fe8', K = tone(c, -.16);
    return sd(50, 32) + puff([[50, 16, 8], [42, 20, 6.5], [58, 20, 6.5], [50, 24, 7]], '#fff5e6', { s: '#b9aa98' }) + p('M18,70 C14,22 86,22 82,70 Z', c) + ln('M34,34 C30,46 28,56 28,66 M50,28 V66 M66,34 C70,46 72,56 72,66 M42,30 C40,44 39,56 39,66 M58,30 C60,44 61,56 61,66', K, 2.2, .7) +
      ln('M22,52 l7,-6 l7,6 l7,-6 l7,6 l7,-6 l7,6 l7,-6 l7,6', '#fff', 3.4, .95) + r(12, 64, 76, 24, 10, K) + ln('M22,68 v16 M32,68 v16 M42,68 v16 M52,68 v16 M62,68 v16 M72,68 v16 M80,69 v14', tone(c, -.36), 2, .75) + hl(30, 40, 5, 9, 24, .35) + hl(30, 70, 9, 2, 0, .35);
  });
  add('dress', 'clothes', function () { var c = '#ff7aa8'; return sd(50, 34) + p('M34,12 L42,12 Q50,22 58,12 L66,12 L64,38 L86,84 Q50,96 14,84 L36,38 Z', c) + r(34, 36, 32, 7, 2, WHT, { w: 1.8 }) + '<g fill="#fff" opacity=".8"><circle cx="34" cy="62" r="2.6"/><circle cx="50" cy="56" r="2.6"/><circle cx="66" cy="64" r="2.6"/><circle cx="42" cy="76" r="2.6"/><circle cx="60" cy="78" r="2.6"/></g>' + hl(40, 24, 2.4, 8, 6, .45); });
  add('trousers', 'clothes', function () { var c = '#4a6fb5'; return sd(50, 28) + p('M24,14 H76 L82,88 H56 L50,40 L44,88 H18 Z', c) + r(22, 10, 56, 10, 3, tone(c, -.2)) + ln('M50,20 V40', ol(c), 2) + r(46, 12, 8, 6, 1.6, YEL, { w: 1.4 }) + ln('M30,26 q6,4 10,0 M60,26 q6,4 10,0', tone(c, -.3), 1.8) + hl(30, 50, 2.6, 16, 3, .4); });
  add('skirt', 'clothes', function () { var c = '#8e5cff'; return sd(50, 36) + p('M30,30 H70 L90,84 Q50,96 10,84 Z', c) + ln('M40,36 L30,86 M50,36 V90 M60,36 L70,86', tone(c, -.28), 2, .7) + r(28, 22, 44, 11, 4, tone(c, -.2)) + ci(50, 27.5, 2.6, YEL, { w: 1.4 }) + hl(30, 56, 2.6, 13, 16, .4); });
  add('shoes', 'clothes', function () { function s1(tx, c) { return '<g transform="translate(' + tx + ' 0)">' + p('M2,62 C2,52 14,50 20,56 C26,64 36,64 46,70 C52,74 52,82 50,84 H2 Z', c) + r(0, 82, 52, 8, 4, WHT) + ln('M18,60 l8,-4 M24,66 l8,-4', '#fff', 2.6) + hl(10, 60, 4, 2, -10, .45) + '</g>'; } return sd(50, 42) + s1(40, tone(RED, -.14)) + s1(8, RED); });
  add('socks', 'clothes', function () { function s1(tx, c) { return '<g transform="translate(' + tx + ' 0)">' + p('M8,16 H30 V58 C40,62 48,70 46,80 C44,90 28,90 18,84 C8,78 8,70 8,62 Z', c) + r(6, 12, 26, 12, 4, WHT) + ln('M9,34 h20 M9,44 h20', '#fff', 3.4, .85) + p('M34,86 C42,86 47,82 46,76 C42,80 38,82 32,82 Z', WHT, { f: '#fff', n: 1, op: .7 }) + '</g>'; } return sd(52, 36) + s1(44, tone(GRN, -.12)) + s1(8, GRN); });
  add('sweater', 'clothes', function () { var c = '#ff9a2e'; return sd(50, 34) + p('M32,22 L8,56 L20,68 L32,52 Z', c) + p('M68,22 L92,56 L80,68 L68,52 Z', tone(c, -.1)) + p('M32,20 Q50,30 68,20 L72,82 Q50,90 28,82 Z', c) + p('M38,18 Q50,30 62,18 L58,15 Q50,22 42,15 Z', tone(c, -.2)) + ln('M30,50 l7,-6 l7,6 l6,-6 l6,6 l7,-6 l7,6', '#fff', 3.4, .9) + r(28, 76, 44, 9, 3, tone(c, -.2)) + hl(38, 36, 2.6, 9, 6, .4); });
  add('cap', 'clothes', function (a) { var c = COL[a] || '#3f8fe8'; return sd(50, 38) + p('M14,66 C14,26 86,26 86,66 Z', c) + p('M14,66 C2,66 -2,76 6,80 C30,84 60,78 86,66 Z', tone(c, -.18)) + ln('M50,30 V64 M30,38 C28,48 28,58 30,66 M70,38 C72,48 72,58 70,66', tone(c, -.3), 1.8, .6) + ci(50, 30, 4, c, { w: 1.8 }) + hl(32, 44, 5, 9, 26, .45); });
  add('shirt', 'clothes', function () { var c = '#7cc4f2'; return sd(50, 32) + p('M30,20 L8,36 L16,52 L28,46 L28,88 H72 L72,46 L84,52 L92,36 L70,20 Z', c) + p('M38,16 L50,30 L40,36 L30,22 Z', WHT, { w: 2 }) + p('M62,16 L50,30 L60,36 L70,22 Z', WHT, { w: 2 }) + ln('M50,30 V88', ol(c), 2) + '<g fill="#fff" stroke="' + ol(c) + '" stroke-width="1.2"><circle cx="50" cy="44" r="2.4"/><circle cx="50" cy="58" r="2.4"/><circle cx="50" cy="72" r="2.4"/></g>' + r(57, 50, 10, 9, 2, c, { w: 1.6 }) + hl(34, 50, 2.6, 12, 0, .45); });
  add('tshirt', 'summer', function (a) { var c = COL[a] || ORG; return sd(50, 28) + p('M34,24 Q50,34 66,24 L90,38 L80,54 L70,48 L70,86 Q50,90 30,86 L30,48 L20,54 L10,38 Z', c) + p('M34,24 Q50,34 66,24 Q50,42 34,24 Z', tone(c, -.28), { f: tone(c, -.28) }) + p('M50,56 l3,6 l6.5,.8 l-4.8,4.6 l1.2,6.6 l-5.9,-3.2 l-5.9,3.2 l1.2,-6.6 l-4.8,-4.6 l6.5,-.8 z', WHT, { f: '#fff', n: 1 }) + hl(36, 46, 3, 9, 6, .4); });
  // a one-piece swimsuit laid flat: two straps, a scooped neck, a waist, and the two openings for the legs (without them it read as a vase)
  add('swimsuit', 'summer', function () { var c = '#22b5c9', W = '#ffffff';
    var d = 'M33,10 L41,10 C41,26 59,26 59,10 L67,10 C66,24 72,30 72,40 C72,50 66,54 68,64 C69,70 73,74 74,80 C64,78 58,82 56,90 L44,90 C42,82 36,78 26,80 C27,74 31,70 32,64 C34,54 28,50 28,40 C28,30 34,24 33,10 Z';
    return sd(50, 26) + p(d, c) + ln('M30,46 C40,50 60,50 70,46', YEL, 3.6, .95) + ci(40, 36, 2.4, W, { f: W, n: 1 }) + ci(58, 34, 2.4, W, { f: W, n: 1 }) + ci(50, 40, 2.4, W, { f: W, n: 1 }) + ci(38, 60, 2.4, W, { f: W, n: 1 }) + ci(50, 66, 2.4, W, { f: W, n: 1 }) + ci(61, 58, 2.4, W, { f: W, n: 1 }) + ci(44, 76, 2.4, W, { f: W, n: 1 }) + ci(57, 76, 2.4, W, { f: W, n: 1 })
      + p('M50,24 l-7,-4 v8 z M50,24 l7,-4 v8 z', PNK, { w: 1.4 }) + ci(50, 24, 2, PNK, { w: 1.2 }) + hl(35, 30, 2.4, 7, 8, .45); });
  // a pair of children's sandals seen from the front corner and a little from above, so that one looks through the straps: a thick sole with its
  // footbed, a wide strap arching over the toes, a strap over the ankle with a buckle, and a closed piece round the heel
  add('sandals', 'summer', function () { var SO = '#f3c98d', SD = '#b97a40', L = 58, T = 7, PI = Math.PI, sc = 1.25, CX = .77, CY = .37, DX = .64, DY = -.47, ZY = -.82;
    function one(ox, oy, c) { var dk = tone(c, -.26), s, j, M = 22, a = [], b = [], q, i0 = 0, i1 = 0, N = 2 * M;
      function S(X, Y, Z) { return [n1(ox + sc * (X * CX + Y * DX)), n1(oy + sc * (X * CY + Y * DY + Z * ZY))]; }
      function edge(t, m) { var X = L / 2 + (L / 2 - m) * Math.cos(t); return [X, 11 + (8 + 3 * X / L - m) * Math.sin(t)]; }
      function poly(u, v) { return 'M' + u.concat(v.slice().reverse()).map(function (z) { return z[0] + ',' + z[1]; }).join(' L') + ' Z'; }
      function arch(x1, x2, ry, H, pw) { var u = [], v = [], m = 0, i, Y, Z, k = function (z) { return z[0] * CY - z[1] * CX; }; for (i = 0; i <= M; i++) { Y = 11 - ry * Math.cos(PI * i / M); Z = T + H * Math.pow(Math.sin(PI * i / M), pw); u.push(S(x1, Y, Z)); v.push(S(x2, Y, Z)); if (k(u[i]) > k(u[m])) m = i; }
        return { far: p(poly(u.slice(m), v.slice(m)), c, { f: dk }), near: p(poly(u.slice(0, m + 1), v.slice(0, m + 1)), c) }; }
      for (j = 0; j < N; j++) { q = edge(PI * j / M, 0); a.push(S(q[0], q[1], T)); b.push(S(q[0], q[1], 0)); if (a[j][0] < a[i0][0]) i0 = j; if (a[j][0] > a[i1][0]) i1 = j; }
      var ca = [], cb = [], sh = []; for (j = i0; ; j = (j + 1) % N) { ca.push(a[j]); cb.push(b[j]); if (j === i1) break; }
      for (j = 0; j < N; j++) { q = edge(PI * j / M, -2.5); sh.push(S(q[0] + 1, q[1] - 2, 0)); }
      s = p(poly(sh, []), DEEP, { f: DEEP, n: 1, op: .2 }) + p(poly(ca, cb), SD) + p(poly(a, []), SO);
      var w0 = [], w1 = [], m = 0, t, ank = arch(16, 22, 7.6, 18, .5), toe = arch(39, 50, 9, 12, .6);
      for (j = 0; j <= M; j++) { t = 1.95 + 2.38 * j / M; q = edge(t, 1.5); w0.push(S(q[0], q[1], T)); w1.push(S(q[0], q[1], T + 11 * (.75 + .25 * Math.sin(PI * j / M)))); if (w0[j][0] < w0[m][0]) m = j; }
      s += p(poly(w0.slice(0, m + 1), w1.slice(0, m + 1)), c, { f: dk }) + p(poly(w0.slice(m), w1.slice(m)), c) + ank.far + ank.near + toe.far + toe.near;
      q = S(19, 4.2, T + 12); return s + r(q[0] - 3.2, q[1] - 3, 6.4, 6, 1.4, YEL, { w: 1.4 }) + hl(ox + 44.6, oy + 3, 3.4, 1.4, 24, .4); }
    return one(24, 46, tone(BLU, -.1)) + one(5, 60, BLU); });
  add('glasses', 'clothes', function () { var c = '#e8413c'; return sd(50, 34, 80, 3.4) + ln('M8,50 L3,42 M92,50 L97,42', c, 3.4) + ln('M43,54 q7,-6 14,0', c, 4) + ci(27, 58, 17, c, { f: '#dff3ff', w: 4.4, s: c }) + ci(73, 58, 17, c, { f: '#dff3ff', w: 4.4, s: c }) + ln('M18,56 L28,46 M64,56 L74,46', '#fff', 3.4, .9); });
  // ---- school ----
  add('pen', 'school', function () { var c = '#3f8fe8'; return sd(50, 26, 90, 3.4) + '<g transform="rotate(-38 50 54)">' + r(18, 47, 54, 14, 5, c) + r(14, 47, 12, 14, 5, tone(c, -.25)) + p('M72,47 L86,52 L90,54 L86,56 L72,61 Z', GRY) + r(30, 42, 30, 5, 2, tone(c, -.25), { w: 1.6 }) + hl(46, 51, 16, 1.6, 0, .5) + '</g>'; });
  add('ruler', 'school', function () { var c = '#ffd23f', s = sd(50, 34, 88, 3.4) + '<g transform="rotate(-20 50 58)">' + r(6, 46, 88, 24, 4, c), i; for (i = 0; i < 10; i++) s += ln('M' + (14 + i * 8) + ',46 v' + (i % 2 ? 7 : 11), tone(c, -.45), 1.8); return s + hl(40, 64, 24, 1.6, 0, .5) + '</g>'; });
  add('eraser', 'school', function () { return sd(50, 30, 86, 4) + '<g transform="rotate(-14 50 62)">' + r(14, 46, 72, 32, 8, '#ff9fbb') + p('M54,46 H78 Q86,46 86,54 V70 Q86,78 78,78 H54 Z', '#6aa8ee') + r(40, 46, 16, 32, 0, WHT, { w: 2 }) + hl(28, 53, 9, 2, 0, .55) + '</g>'; });
  add('scissors', 'school', function () { var c = RED; return sd(50, 30, 90, 3.4) + p('M45,54 L27,2 L39,22 L57,47 Z', GRY, { w: 2 }) + ln('M29.4,7 L53,47', '#ffffff', 1.4, .7) + p('M55,54 L73,2 L61,22 L43,47 Z', MET2(), { w: 2 }) + ln('M70.6,7 L47,47', '#ffffff', 1.4, .7) + ci(50, 50, 4, DRK) + ci(32, 74, 14, c, { f: 'none', w: 7.4, s: ol(c) }) + ci(32, 74, 14, c, { f: 'none', w: 3.6, s: c }) + ci(68, 74, 14, c, { f: 'none', w: 7.4, s: ol(c) }) + ci(68, 74, 14, c, { f: 'none', w: 3.6, s: c }) + ln('M40,62 L47,54 M60,62 L53,54', ol(c), 7) + ln('M40,62 L47,54 M60,62 L53,54', c, 3.4); });
  function MET2() { return '#dfe7f2'; }
  add('notebook', 'school', function () { var c = '#3fbf9a', s = sd(50, 28) + r(22, 12, 60, 78, 5, c) + r(34, 26, 38, 18, 3, WHT, { w: 1.8 }) + ln('M40,33 h26 M40,38 h16', tone(c, -.3), 2), i; for (i = 0; i < 6; i++) s += ci(22, 22 + i * 12, 4, GRY, { f: 'none', w: 3, s: '#8a94a8' }); return s + hl(40, 18, 14, 1.6, 0, .4); });
  add('crayon', 'school', function (a) { var c = COL[a] || '#ff5fa2'; return sd(50, 26, 90, 3.4) + '<g transform="rotate(-38 50 54)">' + r(14, 44, 54, 20, 3, c) + r(24, 44, 30, 20, 0, WHT, { f: '#fff', n: 1, op: .35 }) + ln('M24,44 v20 M54,44 v20', ol(c), 1.6) + p('M68,46 L76,49 V59 L68,62 Z', c) + p('M76,49 L90,54 L76,59 Z', c) + hl(40, 48.4, 12, 1.6, 0, .55) + '</g>'; });
  add('glue', 'school', function () { return sd(50, 20) + p('M44,20 L50,4 L56,20 Z', ORG) + r(38, 20, 24, 10, 3, ORG) + r(30, 30, 40, 60, 8, WHT) + r(30, 46, 40, 24, 0, BLU, { n: 1 }) + ln('M30,46 h40 M30,70 h40', ol(BLU), 2) + p('M50,50 q-6,8 0,14 q6,-6 0,-14 z', WHT, { f: '#fff', n: 1 }) + hl(36, 38, 2.4, 5, 0, .8); });
  function deskFore() { var c = '#e0994c'; return r(12, 44, 7, 46, 3, GRY) + r(81, 44, 7, 46, 3, GRY) + r(16, 46, 68, 16, 3, tone(c, -.14)) + r(42, 52, 16, 4, 2, DRK, { n: 1 }) + r(4, 34, 92, 13, 5, c) + hl(34, 38.6, 26, 1.8, 0, .5); }
  add('desk', 'school', function () { return sd(50, 44, 92, 5) + deskFore(); }, { top: 34, hi: 34, air: 1, x0: 4, x1: 96, gap: [20, 80, 63], fore: deskFore, mid: 1, w: 1.9 });
  add('board', 'school', function () { var c = '#2f8a66'; return r(4, 14, 92, 62, 5, '#c98f52') + r(10, 20, 80, 50, 2, c, { w: 2 }) + '<text x="50" y="52" text-anchor="middle" font-family="Rubik,Arial,sans-serif" font-weight="700" font-size="22" fill="#fff" opacity=".95">ABC</text>' + r(26, 72, 22, 5, 2, WHT, { w: 1.4 }) + r(56, 72, 12, 5, 2, '#ffb3cf', { w: 1.4 }); }, { wall: 1 });
  add('paper', 'school', function () { return sd(50, 28) + '<g transform="rotate(-6 50 52)">' + p('M22,10 H64 L80,26 V90 H22 Z', WHT) + p('M64,10 V26 H80 Z', '#dfe7f2', { w: 2 }) + ln('M32,40 h38 M32,52 h38 M32,64 h38 M32,76 h22', '#9fb0c8', 2.6) + '</g>'; });
  add('paintbrush', 'school', function () { var c = '#e0994c'; return sd(50, 26, 90, 3.4) + '<g transform="rotate(-38 50 54)">' + r(10, 49, 50, 10, 5, c) + r(56, 46, 14, 16, 2, GRY) + p('M70,46 C82,44 92,50 94,54 C92,58 82,64 70,62 Z', BLU) + hl(30, 51.6, 14, 1.4, 0, .5) + '</g>'; });
  add('globe', 'school', function () { def('ekglobe', '<clipPath id="ekglobe"><circle cx="50" cy="42" r="28"/></clipPath>'); return sd(50, 22) + r(46.4, 70, 7.2, 14, 2, DBR) + e(50, 87, 20, 5, DBR) + ci(50, 42, 28, '#4aa8f0') + '<g clip-path="url(#ekglobe)" fill="' + GRN + '"><path d="M26,22 q12,-6 20,2 q2,10 -8,14 q-6,10 -14,2 z M56,30 q14,-6 22,6 q-2,12 -12,10 q-10,2 -10,-16 z M40,56 q10,-2 14,6 q-2,10 -10,12 q-8,-6 -4,-18 z"/></g>' + ci(50, 42, 28, BLU, { f: 'url(#ekshade2)' }) + p('M22,20 A36,36 0 0 0 30,72', YEL, { f: 'none', w: 3.4, s: '#c98a00' }) + hl(38, 26, 8, 4, -30, .5); });
  def('ekshade2', '<linearGradient id="ekshade2" x1=".15" y1="0" x2=".85" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".3"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="' + DEEP + '" stop-opacity=".3"/></linearGradient>');
  // ---- toys ----
  add('balloon', 'toys', function (a) { var c = COL[a] || RED; return ln('M50,66 q-6,8 0,14 q5,6 -2,12', DRK, 1.8) + p('M46,64 h8 l2,6 h-12 z', c, { w: 1.8 }) + e(50, 38, 26, 30, c) + hl(38, 24, 6, 9, 24, .55); }, { float: 1 });
  // A colour by itself: one stroke of a wide brush, nothing else. This is the picture of a colour the first time it is taught (Yaniv,
  // 15.12.2026); a thing in that colour comes on later pages.
  add('stroke', 'toys', function (a) { var c = COL[a] || BLU, lt = tone(c, a === 'black' ? .3 : a === 'white' ? -.08 : .22), dk = tone(c, a === 'white' ? -.2 : -.26), d = 'M17,60 C28,28 44,74 60,46 S80,34 84,46';
    // abstract: one soft wave of colour, no outline and no thing (an outline or a shape made it a sock, a plank...); a darker copy below gives it body
    return (a === 'white' ? ln(d, '#bdb7cd', 28.5) : '') + ln(d, dk, 25).replace('<path', '<path transform="translate(0 3)"') + ln(d, c, 25) + ln('M20,52 C30,30 44,62 58,40', lt, 3, .7); });
  add('paint', 'toys', function (a) { var c = COL[a] || BLU, can = a === 'white' || a === 'grey' ? '#5d6580' : '#dfe7f2'; // (white and grey paint would vanish on a light can: theirs is dark) an open can of paint: the paint runs down its side, a brush with a wet tip lies across it
    return sd(50, 30, 92, 4) + p('M22,44 C22,16 78,16 78,44', GRY, { f: 'none', w: 3 }) + r(22, 42, 56, 48, 7, can) + ln('M22,80 h56', ol(can), 1.6)
      + e(50, 42, 28, 7.5, c, { w: 2 }) + p('M24,44 L24,58 C24,65 33,65 33,58 L33,52 C33,48 40,48 40,52 L40,68 C40,75 49,75 49,68 L49,50 C49,47 55,47 55,50 L55,58 C55,64 63,64 63,58 L63,46 Z', c) + hl(28.5, 50, 1.6, 4, 0, .6)
      + '<g transform="rotate(-34 60 34)">' + r(58, 29, 36, 9, 4.5, '#e0994c') + r(46, 27, 13, 13, 2, GRY) + p('M46,27 C36,26 29,30 26,33.5 C29,37 36,41 46,40 Z', c) + hl(66, 31, 12, 1.4, 0, .5) + '</g>'; });
  add('doll', 'toys', function () { var S = '#ffd3ae', H = '#f2b544', c = '#b56fe0'; return sd(50, 22) + e(42, 89, 6, 3.4, RED, { w: 1.8 }) + e(58, 89, 6, 3.4, RED, { w: 1.8 }) + r(41, 72, 6, 16, 3, S, { w: 1.8 }) + r(53, 72, 6, 16, 3, S, { w: 1.8 }) + tl('M36,52 L24,66 M64,52 L76,66', S, 4) + p('M38,48 H62 L74,78 Q50,86 26,78 Z', c) + ci(27, 30, 9, H) + ci(73, 30, 9, H) + ci(50, 30, 19, S) + p('M30,30 C28,8 72,8 70,30 C62,20 38,20 30,30 Z', H) + p('M44,10 l6,5 l6,-5 l-2,9 h-8 z', RED, { w: 1.6 }) + T.face(50, 32, 1.05) + hl(42, 18, 5, 2, -20, .4); });
  add('blocks', 'toys', function () { function b(x, y, c, t) { return r(x, y, 30, 30, 4, c) + '<text x="' + (x + 15) + '" y="' + (y + 22) + '" text-anchor="middle" font-family="Rubik,Arial,sans-serif" font-weight="700" font-size="19" fill="#fff">' + t + '</text>'; } return sd(50, 38) + b(18, 60, RED, 'A') + b(52, 60, BLU, 'B') + b(35, 28, YEL, 'C') + hl(26, 64, 6, 1.6, 0, .5) + hl(43, 32, 6, 1.6, 0, .5); });
  add('robot', 'toys', function () { var c = '#9fb0c8'; return sd(50, 26) + ln('M50,14 V6', DRK, 3) + ci(50, 5, 4, RED, { w: 1.6 }) + r(14, 50, 10, 24, 5, c) + r(76, 50, 10, 24, 5, c) + r(34, 76, 12, 15, 4, tone(c, -.2)) + r(54, 76, 12, 15, 4, tone(c, -.2)) + r(24, 46, 52, 34, 8, c) + r(34, 56, 32, 14, 3, '#4a4260') + ci(42, 63, 3, YEL, { n: 1 }) + ci(50, 63, 3, GRN, { n: 1 }) + ci(58, 63, 3, RED, { n: 1 }) + r(28, 14, 44, 30, 8, c) + ci(40, 28, 6, WHT, { w: 1.8 }) + ci(60, 28, 6, WHT, { w: 1.8 }) + ey(40, 28.6, 2.8) + ey(60, 28.6, 2.8) + ln('M42,38 h16', INK, 2.4) + hl(36, 18, 8, 1.8, 0, .5); });
  add('puzzle', 'toys', function () { var c = '#3fbf9a'; return sd(50, 30) + p('M22,34 H40 C36,22 60,22 56,34 H78 V52 C90,48 90,72 78,68 V88 H22 V68 C34,72 34,48 22,52 Z', c) + hl(32, 40, 8, 2, 0, .5); });
  add('yoyo', 'toys', function () { var c = '#ff5fa2'; return ln('M50,34 V8', DRK, 1.8) + ci(50, 5, 4, YEL, { f: 'none', w: 2.4, s: '#c98a00' }) + sd(50, 26) + ci(50, 60, 28, c) + ci(50, 60, 17, YEL, { w: 2 }) + p('M50,48 l3.4,7 l7.6,1 l-5.6,5.2 l1.4,7.6 l-6.8,-3.6 l-6.8,3.6 l1.4,-7.6 l-5.6,-5.2 l7.6,-1 z', c, { w: 1.6 }) + hl(36, 42, 7, 3, -30, .5); });
  add('slide', 'toys', function () { return sd(50, 44, 92, 4) + ln('M20,90 V26 M36,90 V26 M20,40 h16 M20,54 h16 M20,68 h16 M20,82 h16', ol(BLU), 6.4) + ln('M20,90 V26 M36,90 V26 M20,40 h16 M20,54 h16 M20,68 h16 M20,82 h16', BLU, 3) + p('M36,24 C60,28 70,70 96,80 V90 C66,84 56,44 36,40 Z', YEL) + r(14, 18, 28, 9, 3, RED) + hl(60, 52, 10, 1.8, 48, .5); });
  add('swing', 'toys', function () { var c = '#e0994c'; return sd(50, 40, 92, 4) + tl('M16,90 L28,12 M84,90 L72,12', c, 4.4) + r(20, 8, 60, 8, 4, RED) + ln('M40,16 V62 M60,16 V62', DRK, 2.2) + r(34, 62, 32, 8, 3, BLU); });
  add('dice', 'toys', function () { return sd(50, 30) + r(22, 34, 56, 56, 12, WHT) + '<g fill="' + RED + '"><circle cx="36" cy="48" r="5"/><circle cx="64" cy="48" r="5"/><circle cx="50" cy="62" r="5"/><circle cx="36" cy="76" r="5"/><circle cx="64" cy="76" r="5"/></g>' + hl(34, 39, 8, 1.8, 0, .9); });
  // ---- sports and hobbies ----
  function sball(c, marks) { return sd(50, 24) + ci(50, 62, 28, c) + marks + hl(38, 46, 8, 4.4, -30, .5); }
  add('football', 'sports', function () { var K = '#3a3448'; return sball(WHT, p('M50,50 l11,8 l-4,13 h-14 l-4,-13 z', K, { f: K, n: 1 }) + ln('M50,50 V36 M61,58 l13,-5 M57,71 l8,11 M43,71 l-8,11 M39,58 l-13,-5', K, 2.4) + '<g fill="' + K + '"><path d="M42,35 q8,-3 16,0 l-8,4 z M76,50 q3,8 0,16 l-3,-11 z M24,50 q-3,8 0,16 l3,-11 z"/></g>'); });
  add('basketball', 'sports', function () { return sball('#f58a1f', ln('M22,62 H78 M50,34 V90 M30,42 C42,52 42,72 30,82 M70,42 C58,52 58,72 70,82', '#7a3a10', 2.4)); });
  add('racket', 'sports', function () { var c = '#3f8fe8'; return sd(50, 26, 90, 3.4) + '<g transform="rotate(28 50 50)">' + r(46, 56, 8, 36, 3, DRK) + p('M46,58 L40,46 H60 L54,58 Z', c, { w: 2 }) + e(50, 28, 21, 25, WHT, { f: '#f4f7fc', w: 5.4, s: ol(c) }) + e(50, 28, 21, 25, WHT, { f: 'none', w: 2.6, s: c }) + ln('M38,10 V46 M46,5 V51 M54,5 V51 M62,10 V46 M31,20 H69 M30,28 H70 M31,36 H69', '#b9c2d3', 1.2) + '</g>' + ci(80, 76, 9, '#d6f04a', { w: 2 }); });
  add('skateboard', 'sports', function () { return sd(50, 42, 90, 4) + T.wheel(26, 80, 8, ORG) + T.wheel(74, 80, 8, ORG) + p('M4,58 C8,70 14,70 22,70 H78 C86,70 92,70 96,58 C92,62 86,62 78,62 H22 C14,62 8,62 4,58 Z', GRN) + ln('M30,66 h40', YEL, 3, .9); });
  add('goal', 'sports', function () { var s = sd(50, 46, 92, 4) + '<g stroke="#b9c2d3" stroke-width="1.4">', i; for (i = 1; i < 9; i++) s += '<path d="M' + (10 + i * 8.9) + ',22 V88"/>'; for (i = 1; i < 7; i++) s += '<path d="M10,' + (22 + i * 9.4) + ' H90"/>'; return s + '</g>' + p('M10,90 V22 H90 V90', WHT, { f: 'none', w: 7.4, s: '#8a94a8' }) + p('M10,90 V22 H90 V90', WHT, { f: 'none', w: 4, s: '#fff' }); });
  add('medal', 'sports', function () { var c = '#ffc233'; return sd(50, 20) + p('M30,6 H46 L56,40 H42 Z', BLU) + p('M70,6 H54 L44,40 H58 Z', RED) + ci(50, 62, 25, c) + ci(50, 62, 17, c, { f: tone(c, .2), w: 2 }) + '<text x="50" y="70" text-anchor="middle" font-family="Rubik,Arial,sans-serif" font-weight="700" font-size="22" fill="#a86a00">1</text>' + hl(38, 46, 7, 3, -30, .6); });
  add('camera', 'sports', function () { var c = '#4a4260'; return sd(50, 36) + r(30, 28, 22, 12, 3, c) + r(10, 36, 80, 52, 9, c) + r(10, 46, 80, 8, 0, RED, { n: 1 }) + ci(50, 64, 19, GRY) + ci(50, 64, 12, '#3f8fe8', { w: 2 }) + hl(45, 59, 3.6, 2.4, -30, .8) + r(70, 40, 12, 7, 2, YEL, { w: 1.4 }); });
  add('palette', 'sports', function () { return sd(50, 36) + p('M50,24 C78,24 94,42 92,60 C90,78 70,76 64,70 C56,64 50,74 56,82 C60,90 46,92 34,88 C14,82 4,64 10,46 C16,32 30,24 50,24 Z', '#e9c08a') + ci(34, 46, 6.4, RED, { w: 1.6 }) + ci(52, 38, 6.4, YEL, { w: 1.6 }) + ci(72, 44, 6.4, BLU, { w: 1.6 }) + ci(26, 64, 6.4, GRN, { w: 1.6 }) + ci(38, 78, 5.4, PUR, { w: 1.6 }); });
  // ---- music ----
  add('drum', 'music', function () { var c = RED; return sd(50, 34) + tl('M30,30 L6,10 M70,30 L94,10', '#e0994c', 3.4) + ci(6, 10, 4, '#e0994c', { w: 1.6 }) + ci(94, 10, 4, '#e0994c', { w: 1.6 }) + p('M14,44 V78 C14,94 86,94 86,78 V44 Z', c) + ln('M22,54 L34,84 L46,56 L58,86 L70,56 L80,82', YEL, 2.6) + e(50, 78, 36, 9, YEL, { f: 'none', w: 3.4, s: '#ffc233' }) + e(50, 44, 36, 10, WHT, { f: '#fff7e6' }) + e(50, 44, 36, 10, YEL, { f: 'none', w: 3.4, s: '#ffc233' }); });
  add('guitar', 'music', function () { var c = '#e0994c'; return sd(50, 26, 90, 3.4) + '<g transform="rotate(32 50 52)">' + r(45, 4, 10, 50, 2, DBR) + r(42, 0, 16, 12, 3, DBR) + p('M50,40 C64,40 66,54 60,58 C72,62 76,92 50,92 C24,92 28,62 40,58 C34,54 36,40 50,40 Z', c) + ci(50, 64, 7.4, DBR, { f: '#4a2f1a' }) + r(42, 78, 16, 4, 1.6, DBR, { n: 1 }) + ln('M48,4 V80 M52,4 V80', '#fff3d0', 1, .9) + hl(40, 50, 3, 5, 0, .45) + '</g>'; });
  add('piano', 'music', function () { var s = sd(50, 46, 92, 4) + r(4, 30, 92, 58, 6, '#4a4260') + r(10, 46, 80, 36, 2, WHT), i; for (i = 1; i < 8; i++) s += ln('M' + (10 + i * 10) + ',46 V82', '#8a94a8', 1.4); for (i = 0; i < 7; i++) if (i !== 2 && i !== 6) s += r(16.5 + i * 10, 46, 7, 20, 1.6, DRK, { f: '#2e2350', n: 1 }); return s + ln('M12,37 h40', '#fff', 2.4, .3); });
  add('trumpet', 'music', function () { var c = '#ffc233'; return sd(50, 36, 90, 3.4) + r(40, 36, 6, 18, 2, c) + r(50, 36, 6, 18, 2, c) + r(60, 36, 6, 18, 2, c) + p('M4,54 h8 v-4 h60 C80,48 88,40 96,34 V84 C88,78 80,70 72,68 H12 v-4 H4 Z', c) + r(30, 66, 36, 10, 5, c, { f: 'none', w: 4 }) + hl(44, 55, 18, 1.8, 0, .6); });
  add('violin', 'music', function () { var c = '#c9702e'; return sd(50, 26, 90, 3.4) + '<g transform="rotate(32 50 52)">' + r(46.4, 2, 7.2, 44, 2, '#4a2f1a') + p('M50,36 C62,36 66,46 60,52 C58,56 58,60 60,64 C70,72 66,92 50,92 C34,92 30,72 40,64 C42,60 42,56 40,52 C34,46 38,36 50,36 Z', c) + ln('M43,60 q-3,6 0,12 M57,60 q3,6 0,12', '#4a2f1a', 1.8) + r(44, 76, 12, 3, 1, '#4a2f1a', { n: 1 }) + ln('M49,4 V78 M51,4 V78', '#fff3d0', .9, .9) + hl(42, 46, 2.6, 5, 0, .45) + '</g>' + tl('M10,84 L70,20', '#e0994c', 2); });
  add('flute', 'music', function () { var S = '#cfd8e6', s = '', i;
    function note(x, y, c, k) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')">' + ln('M3.4,-1 V-14 q5,1 6,7', ol(c), 2.2) + e(0, 0, 4, 3, c, { w: 1.4, t: 'rotate(-20)' }) + '</g>'; }
    for (i = 0; i < 7; i++) s += e(41 + i * 6.6 + (i > 3 ? 3 : 0), 48, 3, 2.5, YEL, { w: 1.3 });
    return sd(50, 38, 91, 3.2) + note(24, 34, PUR, 1) + note(42, 22, PNK, .9) + '<g transform="translate(60 20)">' + ln('M3,-1 V-13 L14,-16 V-4', ol(BLU), 2.2) + e(0, 0, 3.6, 2.7, BLU, { w: 1.4, t: 'rotate(-20)' }) + e(11, -3, 3.6, 2.7, BLU, { w: 1.4, t: 'rotate(-20 11 -3)' }) + '</g>' +
      '<g transform="rotate(-17 50 64)">' + r(5, 47, 91, 9.4, 4.7, S) + r(2.6, 46.2, 6.5, 11, 3, tone(S, -.2)) + ln('M12,49.6 H92', '#fff', 1.8, .75) + ln('M12,54.6 H92', tone(S, -.35), 1.2, .5) +
      r(31, 45.6, 4, 12.2, 1.6, YEL, { w: 1.4 }) + r(80, 45.6, 3.4, 12.2, 1.6, YEL, { w: 1.4 }) + e(20, 47.4, 6.4, 3.2, YEL, { w: 1.5 }) + e(20, 47.4, 3, 1.4, DRK, { f: '#4a4260', n: 1 }) +
      ln('M38,45.2 H74', tone(S, -.4), 1.4) + s + e(87.5, 47.6, 2.6, 2.2, YEL, { w: 1.3 }) + '</g>';
  });
  add('bell', 'music', function () { var c = '#ffc233'; return sd(50, 26) + ci(50, 14, 6, c, { f: 'none', w: 4 }) + p('M50,18 C68,18 72,36 72,52 C72,64 80,70 86,76 H14 C20,70 28,64 28,52 C28,36 32,18 50,18 Z', c) + r(10, 74, 80, 8, 4, tone(c, -.12)) + ci(50, 86, 6, tone(c, -.25)) + hl(38, 36, 4, 12, 14, .55); });
  add('note', 'music', function () { var c = '#8e5cff'; return sd(50, 30) + p('M40,18 L80,8 V24 L40,34 Z', c) + r(36, 18, 6.4, 56, 2, c) + r(74, 10, 6.4, 54, 2, c) + e(30, 76, 14, 10, c, { t: 'rotate(-20 30 76)' }) + e(68, 66, 14, 10, c, { t: 'rotate(-20 68 66)' }) + hl(24, 71, 5, 2, -20, .5) + hl(62, 61, 5, 2, -20, .5); });
  // ---- shapes ----
  function shp(name, c, body) { add(name, 'shapes', function () { return sd(50, 28) + body(c) + T.face(50, 56, 1.1); }); }
  shp('circle', '#ff7aa8', function (c) { return ci(50, 58, 30, c) + hl(36, 40, 8, 4, -30, .5); });
  shp('square', '#3f8fe8', function (c) { return r(22, 30, 56, 56, 7, c) + hl(34, 36, 9, 2, 0, .5); });
  shp('triangle', '#57c24f', function (c) { return p('M50,22 L86,86 H14 Z', c) + hl(44, 44, 3, 8, 28, .5); });
  shp('rectangle', '#ff9a2e', function (c) { return r(10, 38, 80, 44, 7, c) + hl(26, 43, 12, 2, 0, .5); });
  shp('oval', '#8e5cff', function (c) { return e(50, 60, 40, 26, c) + hl(30, 46, 10, 3.6, -24, .5); });
  shp('diamond', '#22b5c9', function (c) { return p('M50,18 L82,56 L50,92 L18,56 Z', c) + hl(40, 40, 3, 8, 40, .5); });
  add('star', 'shapes', function () { var c = '#ffd23f'; return sd(50, 28) + p('M50,14 L61,40 L89,43 L68,62 L74,90 L50,75 L26,90 L32,62 L11,43 L39,40 Z', c) + T.face(50, 54, 1) + hl(42, 30, 3, 6, 20, .6); });
  add('heart', 'shapes', function () { return sd(50, 22) + p('M50,88 C20,66 6,46 16,30 C26,16 44,20 50,34 C56,20 74,16 84,30 C94,46 80,66 50,88 Z', RED) + T.face(50, 48, 1.1) + hl(30, 32, 6, 9, 30, .5); });
  // ---- tools ----
  add('hammer', 'tools', function () { var S = '#a9b4c9', W = '#e0994c', D = tone(S, -.25);
    return sd(35, 34) + p('M9,73 H59 L66,79 H2 Z', tone(W, .25), { w: 2 }) + r(2, 79, 64, 11, 2.5, '#e8b676') + ln('M8,84 h20 M36,86 h22', '#b9824a', 1.4, .7) +
      r(16.1, 60, 3.8, 16, 1, S, { w: 1.6 }) + e(18, 60, 6, 2.2, S, { w: 1.6 }) + ln('M8,55 l-4,-3 M7,61 h-5 M28,56 l4,-3 M29,62 h5', '#ffa51f', 2.2) +
      '<g transform="translate(21 36) rotate(-82)">' + r(-4, 4, 8, 36, 2, W) + r(-5.6, 36, 11.2, 34, 5.6, RED) + ln('M-5.6,45 h11.2 M-5.6,51 h11.2 M-5.6,57 h11.2', tone(RED, -.35), 1.4) + ln('M-2.4,12 v20', '#fff', 1.6, .4) +
      '<g transform="scale(.88)">' + p('M7,-9.5 C19,-11 29,-3 33,15 L29.4,10 L26,15 C24,5 18,2 7,8 Z', S) + ln('M29.4,10 C27.6,2 23,-3 16,-4.4', ol(S), 1.7) + p('M-9,-6.5 H-18 V6.5 H-9 Z', D) + r(-10, -10, 20, 19, 3.4, S) + r(-25, -10.5, 8.5, 21, 3, S) + ln('M-5,-6 H5', '#fff', 2.4, .7) + ln('M-21,-6 V2', '#fff', 1.8, .6) + '</g></g>';
  });
  add('saw', 'tools', function () { var W = '#e0994c', S = '#dfe7f2', d = 'M36,37 L97,41 L97,49', x;
    for (x = 94; x > 37; x -= 3) d += ' L' + (x + 1.5) + ',' + n1(49.6 + (97 - x) * .245) + ' L' + x + ',' + n1(52.6 + (97 - x) * .245);
    return sd(68, 22) + p('M59,56 H81 L85,62 H55 Z', tone(W, .3), { w: 2 }) + '<g transform="rotate(13 50 50)">' + p(d + ' L36,66 Z', S, { w: 1.8 }) + ln('M46,41 L94,43.6', '#fff', 1.8, .9) + ln('M44,58 L92,47', tone(S, -.3), 1, .5) +
      p('M11,29 H27 L46,37 V64 L29,78 H13 Q5,78 5,70 V37 Q5,29 11,29 Z M14.6,41 V66 Q14.6,69 17.6,69 H23 Q26,69 26,66 V43 Q26,40 23,40 H17.6 Q14.6,40 14.6,41 Z', W) + ci(36, 44, 2.4, YEL, { w: 1.3 }) + ci(36, 58, 2.4, YEL, { w: 1.3 }) + ln('M9,36 V68', '#fff', 1.8, .4) + '</g>' +
      r(55, 62, 30, 28, 2.5, '#e8b676') + ln('M60,70 h14 M64,78 h16 M60,85 h10', '#b9824a', 1.4, .7) + '<g fill="#e8b676" stroke="#a9703f" stroke-width=".8"><circle cx="48" cy="88" r="1.6"/><circle cx="43" cy="84" r="1.3"/><circle cx="49" cy="80" r="1.2"/><circle cx="39" cy="89" r="1.4"/><circle cx="46" cy="74" r="1.1"/></g>';
  });
  add('nail', 'tools', function () { var S = '#b4bfd2', W = '#e0994c';
    return sd(44, 40) + p('M16,56 H62 L72,66 H6 Z', tone(W, .25), { w: 2 }) + r(6, 66, 66, 20, 2.5, '#e8b676') + ln('M12,73 h24 M30,80 h30', '#b9824a', 1.4, .7) + e(40, 61, 6, 2, DBR, { f: '#7a4a22', n: 1 }) +
      '<g transform="rotate(9 40 61)">' + r(36.6, 20, 6.8, 41, 1, S, { w: 1.8 }) + ln('M36.6,27 h6.8 M36.6,31 h6.8 M36.6,35 h6.8', ol(S), 1.2) + ln('M38.4,38 V58', '#fff', 1.4, .7) + p('M28,17 V20 A12,4.4 0 0 0 52,20 V17 Z', tone(S, -.15), { w: 1.8 }) + e(40, 17, 12, 4.4, S, { w: 1.8 }) + hl(36, 16, 5, 1.4, 0, .7) + '</g>' +
      '<g transform="rotate(-8 74 86)">' + p('M56,83 H88 L97,86 L88,89 H56 Z', S, { w: 1.6 }) + ln('M60,83.4 v5.2 M63.4,83.4 v5.2', ol(S), 1.1) + e(55, 86, 2.4, 6.4, S, { w: 1.6 }) + ln('M66,84.6 H88', '#fff', 1.1, .7) + '</g>';
  });
  add('ladder', 'tools', function () { var c = '#e0994c', s = sd(50, 30) + tl('M30,92 L36,6 M70,92 L64,6', c, 5), i; for (i = 0; i < 5; i++) s += tl('M' + n1(35 - i * 1.1) + ',' + (20 + i * 15) + ' H' + n1(65 + i * 1.1), c, 4); return s; });
  add('spade', 'tools', function () { return sd(50, 22) + '<g transform="rotate(14 50 50)">' + r(46, 16, 8, 46, 3, '#e0994c') + r(36, 6, 28, 12, 6, RED, { f: 'none', w: 5 }) + p('M32,56 H68 V74 C68,86 56,94 50,94 C44,94 32,86 32,74 Z', GRY) + hl(42, 66, 2.6, 9, 0, .7) + '</g>'; });
  add('wrench', 'tools', function () { return sd(50, 26, 90, 3.4) + '<g transform="rotate(34 50 52)">' + p('M36,6 V20 Q50,30 64,20 V6 C78,12 80,34 58,40 V78 C58,96 42,96 42,78 V40 C20,34 22,12 36,6 Z', GRY) + ci(50, 80, 4, DRK, { f: '#4a4260', n: 1 }) + hl(46, 52, 1.6, 16, 0, .8) + '</g>'; });
  add('rope', 'tools', function () { var c = '#dba660', D = tone(c, -.4), Q = [[9, 73, 28, 84, 66, 88, 74, 58], [74, 58, 80, 28, 36, 18, 30, 46], [30, 46, 25, 70, 64, 78, 91, 62]], m = [], M = [], k, i, t, u, a, L = 0, x, y, B = 'M9,73 C28,84 66,88 74,58 C80,28 36,18 30,46 C25,70 64,78 91,62';
    for (k = 0; k < 3; k++) for (i = 0; i <= 30; i++) { t = i / 30; u = 1 - t; a = Q[k]; x = a[0] * u * u * u + 3 * a[2] * u * u * t + 3 * a[4] * u * t * t + a[6] * t * t * t; y = a[1] * u * u * u + 3 * a[3] * u * u * t + 3 * a[5] * u * t * t + a[7] * t * t * t; if (m.length) { u = m[m.length - 1]; L += Math.sqrt((x - u[0]) * (x - u[0]) + (y - u[1]) * (y - u[1])); } m.push([n1(x), n1(y), k + t]); if (L >= 4.3) { L = 0; M.push(m.length - 1); } }
    function d(a, b) { return 'M' + m.filter(function (q) { return q[2] >= a && q[2] <= b; }).map(function (q) { return q[0] + ',' + q[1]; }).join(' L'); }
    function tw(a, b) { var q = '', j, i, dx, dy, k; for (j = 0; j < M.length; j++) { i = M[j]; if (m[i][2] < a || m[i][2] > b || i > m.length - 3) continue; dx = m[i + 2][0] - m[i - 2][0]; dy = m[i + 2][1] - m[i - 2][1]; k = Math.sqrt(dx * dx + dy * dy) || 1; dx /= k; dy /= k; q += 'M' + n1(m[i][0] - dy * 4 - dx * 2.4) + ',' + n1(m[i][1] + dx * 4 - dy * 2.4) + ' L' + n1(m[i][0] + dy * 4 + dx * 2.4) + ',' + n1(m[i][1] - dx * 4 + dy * 2.4); } return ln(q, D, 1.6, .85); }
    function end(x, y, rot) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + rot + ')">' + ln('M2,-3.4 l5.6,-2.4 M2,-1 l6.6,-.8 M2,1.4 l6.6,1 M2,3.6 l5.4,2.6', ol(c), 2) + ln('M0,-4.6 V4.6', ol(RED), 5.4) + ln('M0,-4.4 V4.4', RED, 3.2) + '</g>'; }
    return sd(50, 40, 90, 4) + ln(B, ol(c), 12.6) + ln(B, c, 9.4) + tw(.04, 3) + ln(d(2.36, 2.9), ol(c), 12.6) + ln(d(2.3, 3), c, 9.4) + tw(2.3, 3) + ln(d(.1, .5), '#fff', 1.5, .4) + end(8.4, 72.6, 210) + end(91.6, 61.6, -30);
  });
  add('torch', 'tools', function () { return '<path d="M62,40 L98,18 V82 L62,60 Z" fill="#fff3a0" opacity=".7"/>' + sd(40, 30, 78, 3.4) + r(6, 40, 44, 20, 6, RED) + p('M50,38 L66,30 V70 L50,62 Z', GRY) + r(22, 36, 12, 6, 2, DRK, { w: 1.6 }) + hl(24, 45, 12, 1.8, 0, .5); });
  // ---- a number as a card of dots ('num:3'), from 1 to 20, and the round numbers up to 100 as rods of ten. Up to ten: one or two rows of five. From eleven: smaller dots in rows of five, the first ten
  //      in a pale frame, so that a teen is seen as "ten and some more" ----
  add('num', 'numbers', function (a) {
    var n = Math.max(1, Math.min(100, +a || 1)), cs = [RED, ORG, YEL, GRN, BLU, PUR, PNK, '#22b5c9', '#f58a1f', '#8e5cff'], c = cs[(n - 1) % 10], s = sd(50, 30) + r(14, 10, 72, 80, 12, WHT) + r(14, 10, 72, 80, 12, c, { f: 'none', w: 3.4, s: c }), i, big = n > 10, rows = Math.ceil(n / 5);
    if (n > 20) { // a round number (30 ... 100): the number, and under it one rod of ten beads for every ten
      var t = Math.round(n / 10), k, x0, cc = cs[(t - 1) % 10], out = sd(50, 30) + r(14, 10, 72, 80, 12, WHT) + r(14, 10, 72, 80, 12, cc, { f: 'none', w: 3.4, s: cc });
      out += '<text x="50" y="42" text-anchor="middle" font-family="Rubik,Arial,sans-serif" font-weight="800" font-size="' + (n === 100 ? 27 : 32) + '" fill="' + tone(cc, -.2) + '">' + n + '</text>';
      for (k = 0; k < t; k++) { x0 = 50 + (k - (t - 1) / 2) * 6.2; out += r(x0 - 2.3, 50, 4.6, 33, 2, cc, { w: 1.1 }) + ln('M' + n1(x0 - 2.3) + ',53.3 h4.6 M' + n1(x0 - 2.3) + ',56.6 h4.6 M' + n1(x0 - 2.3) + ',59.9 h4.6 M' + n1(x0 - 2.3) + ',63.2 h4.6 M' + n1(x0 - 2.3) + ',66.5 h4.6 M' + n1(x0 - 2.3) + ',69.8 h4.6 M' + n1(x0 - 2.3) + ',73.1 h4.6 M' + n1(x0 - 2.3) + ',76.4 h4.6 M' + n1(x0 - 2.3) + ',79.7 h4.6', tone(cc, -.35), .8, .8); }
      return out; }
    s += '<text x="50" y="' + (big ? 44 : 56) + '" text-anchor="middle" font-family="Rubik,Arial,sans-serif" font-weight="800" font-size="' + (big ? 34 : n === 10 ? 40 : 46) + '" fill="' + tone(c, -.2) + '">' + n + '</text>';
    if (big) { s += r(22.4, 50.2, 55.2, 18.4, 5, tone(c, .78), { f: tone(c, .78), n: 1 }); for (i = 0; i < n; i++) s += ci(50 + ((i % 5) - (Math.min(n - Math.floor(i / 5) * 5, 5) - 1) / 2) * 10.4, 55 + Math.floor(i / 5) * 8.8, 3.3, c, { w: 1.2 }); return s; }
    for (i = 0; i < n; i++) s += ci(50 + ((i % 5) - (Math.min(n - Math.floor(i / 5) * 5, 5) - 1) / 2) * 12, rows === 2 ? 68 + Math.floor(i / 5) * 11 : 74, 4.4, c, { w: 1.4 });
    return s;
  });
  // ---- small things with short names, for the first words a child reads (net, map, jam ...) ----
  add('net', 'short', function () { var c = '#e0994c'; return sd(50, 30) + tl('M70,88 L40,44', c, 4.4) + e(34, 34, 24, 20, c, { f: '#eaf6ff', w: 3.4 }) + ln('M14,30 q20,14 40,2 M18,42 q16,8 32,-2 M26,18 q-2,18 6,34 M40,15 q0,20 2,38 M52,22 q2,14 -6,28', '#9fb0c8', 1.6); });
  add('nut', 'short', function () { var c = '#c98a4a'; return sd(50, 24) + p('M50,90 C28,84 22,60 28,44 H72 C78,60 72,84 50,90 Z', c) + p('M22,44 C22,26 78,26 78,44 Q50,52 22,44 Z', DBR) + r(47, 20, 6, 10, 2, DBR) + hl(38, 62, 4, 10, 14, .4) + ln('M30,38 q20,6 40,0', tone(DBR, .3), 1.6, .6); });
  add('jam', 'short', function () { var c = '#e8413c'; return sd(50, 26) + r(24, 34, 52, 56, 10, '#ffd9d6') + r(24, 50, 52, 40, 10, c) + r(22, 22, 56, 14, 4, WHT) + ln('M24,29 h52', RED, 3, .8) + r(34, 58, 32, 20, 3, WHT, { w: 1.6 }) + ci(50, 68, 5.4, RED, { w: 1.4 }) + p('M50,62 q4,-4 6,0', GRN, { w: 1.2 }) + hl(32, 62, 3, 14, 0, .5); });
  add('map', 'short', function () { var c = '#fff0c4'; return sd(50, 36) + p('M12,30 L36,22 L62,30 L88,22 V78 L62,86 L36,78 L12,86 Z', c) + ln('M36,22 V78 M62,30 V86', ol(c), 1.8) + p('M16,60 q10,-12 18,-2 l0,14 l-18,6 z', '#9ae56c', { n: 1 }) + p('M66,36 l18,-6 v20 q-10,6 -18,-4 z', '#7fd0ff', { n: 1 }) + ln('M22,40 q14,10 22,0 t22,16 t14,6', RED, 2.2) + p('M72,58 q-6,-10 0,-14 q6,4 0,14 z', RED, { w: 1.4 }); });
  add('web', 'short', function () { var s = ln('M50,10 V90 M10,50 H90 M22,22 L78,78 M78,22 L22,78', '#8a84a0', 2), i; for (i = 1; i <= 3; i++) { var a = 12 * i, b = a * .72; s += '<path d="M50,' + (50 - a) + ' Q' + (50 + b * .55) + ',' + (50 - b * .9) + ' ' + (50 + b) + ',' + (50 - b) + ' Q' + (50 + b * .9) + ',' + (50 - b * .55) + ' ' + (50 + a) + ',50 Q' + (50 + b * .9) + ',' + (50 + b * .55) + ' ' + (50 + b) + ',' + (50 + b) + ' Q' + (50 + b * .55) + ',' + (50 + b * .9) + ' 50,' + (50 + a) + ' Q' + (50 - b * .55) + ',' + (50 + b * .9) + ' ' + (50 - b) + ',' + (50 + b) + ' Q' + (50 - b * .9) + ',' + (50 + b * .55) + ' ' + (50 - a) + ',50 Q' + (50 - b * .9) + ',' + (50 - b * .55) + ' ' + (50 - b) + ',' + (50 - b) + ' Q' + (50 - b * .55) + ',' + (50 - b * .9) + ' 50,' + (50 - a) + ' Z" fill="none" stroke="#8a84a0" stroke-width="1.8"/>'; } return s + ci(64, 64, 5, DRK, { w: 1.4 }) + ln('M58,60 l-5,-4 M58,66 l-6,2 M70,60 l5,-4 M70,66 l6,2', DRK, 1.6); }, { float: 1 });
  add('log', 'short', function () { var c = '#b5743c'; return sd(50, 40, 92, 4) + r(12, 54, 70, 32, 14, c) + ln('M26,62 h30 M34,74 h36 M22,80 h14', tone(c, -.3), 1.8, .7) + e(80, 70, 11, 16, '#f3d9a8') + e(80, 70, 6, 9, '#f3d9a8', { w: 1.4 }) + e(80, 70, 2, 3, tone(c, -.2), { n: 1 }) + p('M30,54 q-2,-12 8,-14', GRN, { f: 'none', w: 3 }) + e(42, 38, 6, 3.6, GRN, { w: 1.4 }); });
  add('van', 'short', function () { var c = '#3fbf9a'; return sd(50, 44, 92, 4) + p('M8,40 Q8,32 16,32 H66 L88,52 Q92,54 92,60 V76 H8 Z', c) + p('M62,38 H68 L82,52 H62 Z', SKY, { w: 1.8 }) + r(16, 38, 18, 14, 3, SKY, { w: 1.8 }) + r(38, 38, 18, 14, 3, SKY, { w: 1.8 }) + ln('M8,62 h84', tone(c, -.3), 2) + T.wheel(28, 78, 10) + T.wheel(72, 78, 10) + r(86, 62, 6, 5, 2, YEL, { w: 1.2 }); });
  add('jet', 'short', function () { var c = '#e8ecf5'; return '<g transform="rotate(-18 50 50)">' + p('M36,44 L22,22 L34,22 L54,44 Z', BLU) + p('M40,58 L26,80 L38,80 L60,58 Z', BLU) + p('M14,40 L8,26 L18,26 L28,42 Z', RED) + p('M8,50 C8,42 24,42 40,42 H70 C84,42 96,48 96,51 C96,54 84,60 70,60 H40 C24,60 8,58 8,50 Z', c) + p('M70,45 q12,1 18,5 h-20 z', SKY, { w: 1.6 }) + ln('M20,56 h44', RED, 2.4) + '</g>' + ln('M6,82 h14 M4,72 h10', '#9fb0c8', 2.4); }, { float: 1 });
  add('pin', 'short', function () { var c = '#ff7aa8', S = '#c9d3e3';
    function pin(x, y, rot, len, col) { return '<g transform="translate(' + x + ' ' + y + ') rotate(' + rot + ')">' + e(0, 0, 2.2, .9, DRK, { f: tone(c, -.45), n: 1 }) + ln('M0,0 V' + (-len), ol(S), 3) + ln('M0,-1 V' + (-len), S, 1.4) + ci(0, -len, 4.6, col, { w: 1.6 }) + hl(-1.4, -len - 1.6, 1.4, 1, -30, .8) + '</g>'; }
    return sd(50, 34) + p('M16,72 C16,58 32,52 50,52 C68,52 84,58 84,72 C84,84 68,89 50,89 C32,89 16,84 16,72 Z', c) + ln('M50,60 C40,62 26,66 18,74 M50,60 C60,62 74,66 82,74 M50,60 C46,70 42,80 38,88 M50,60 C54,70 58,80 62,88', tone(c, -.3), 1.6, .7) + ci(50, 60, 3.4, YEL, { w: 1.5 }) + hl(32, 60, 7, 2.6, -18, .45) +
      pin(36, 62, -22, 38, RED) + pin(50, 56, 2, 40, BLU) + pin(64, 61, 24, 36, GRN) +
      '<g transform="rotate(-4 50 90)">' + p('M12,90 L62,88.6 V91.4 Z', S, { w: 1.4 }) + ci(65, 90, 4, YEL, { w: 1.5 }) + hl(63.8, 88.6, 1.2, .9, -30, .8) + '</g>';
  });
  add('bin', 'short', function () { var c = '#8a94a8'; return sd(50, 28) + p('M26,34 H74 L69,88 Q68,92 64,92 H36 Q32,92 31,88 Z', c) + r(20, 26, 60, 10, 4, tone(c, -.14)) + r(42, 18, 16, 9, 4, tone(c, -.14), { f: 'none', w: 3 }) + ln('M39,44 l2,38 M50,44 v38 M61,44 l-2,38', tone(c, -.36), 2.4); });
  add('mop', 'short', function () { var W = '#e0994c', Y = '#f4f6fa', s = '', i, x;
    for (i = 0; i < 9; i++) { x = 6 + ((i * 4) % 9) * 6; s += tl('M' + n1(27 + ((i * 4) % 9) * 1.5) + ',66 C' + n1(x + 8) + ',74 ' + n1(x + 1) + ',78 ' + x + ',87', i % 3 ? Y : '#dfe4ee', 3.4); }
    return e(34, 88, 32, 5, SKY, { f: '#bfe6ff', s: '#7fc0ee', w: 1.4 }) + ln('M14,88 h12 M44,90 h10', '#fff', 1.6, .9) + sd(77, 18) +
      ln('M61,57 C58,36 96,36 93,57', '#8a93b0', 2.4) + p('M60,57 L64,87 Q64.4,90 67.4,90 H86.6 Q89.6,90 90,87 L94,57 Z', BLU) + e(77, 57, 17, 4.6, BLU, { f: tone(BLU, .25) }) + e(77, 57.8, 14, 3.2, SKY, { f: '#bfe6ff', n: 1 }) + ln('M70,57.4 h8', '#fff', 1.4, .9) + hl(68, 72, 2.4, 9, 6, .4) +
      tl('M35,62 L70,7', W, 4.2) + s + p('M24,60 L44,64 L42,72 L21,67 Z', RED);
  });
  add('zip', 'short', function () { var c = '#8e5cff'; return sd(50, 20) + r(30, 8, 40, 82, 6, c) + ln('M50,10 V88', tone(c, -.4), 5) + ln('M50,12 V86', '#e8ecf5', 3, 1) + '<path d="M50,14 V86" stroke="#8a94a8" stroke-width="3" stroke-dasharray="1.6 3.4"/>' + r(44, 34, 12, 12, 3, GRY) + p('M46,46 h8 l2,18 q-6,5 -12,0 z', YEL) + ci(50, 58, 2.2, WHT, { n: 1 }); });
  add('fan', 'short', function () { var c = '#4fb0f0'; return sd(50, 26) + r(46, 62, 8, 22, 2, GRY) + e(50, 88, 22, 5, GRY) + ci(50, 40, 32, WHT, { f: '#f1f6fd', w: 2.4 }) + '<g>' + [0, 120, 240].map(function (a) { return '<g transform="rotate(' + a + ' 50 40)">' + p('M50,40 C40,30 40,14 52,12 C62,16 60,32 50,40 Z', c) + '</g>'; }).join('') + '</g>' + ci(50, 40, 5, DRK) + ln('M22,24 q-4,-6 0,-12 M80,22 q5,-6 2,-12', '#9fb0c8', 2); });
  add('can', 'short', function () { var S = '#cfd8e6', L = '#fff1d6', D = tone(S, -.35);
    function tom(x, y, k) { return '<g transform="translate(' + x + ' ' + y + ') scale(' + k + ')">' + e(0, 0, 9, 8, RED, { w: 1.6 }) + p('M0,-6 l-5,-2 l4,-.6 l1,-3.4 l1,3.4 l4,.6 Z', GRN, { w: 1.2 }) + hl(-3.6, -1, 1.8, 2.6, 20, .6) + '</g>'; }
    return sd(50, 28) + '<g transform="rotate(-24 66 24)">' + e(60, 14, 20, 7, S, { w: 2 }) + e(60, 14, 14, 4.4, S, { f: 'none', s: D, w: 1.2 }) + e(52, 13, 4.4, 2, S, { f: 'none', s: '#8a93b0', w: 1.8 }) + '</g>' +
      p('M26,30 V82 A24,7 0 0 0 74,82 V30 Z', S) + ln('M26,35 A24,7 0 0 0 74,35 M26,78 A24,7 0 0 0 74,78', D, 1.3, .7) + ln('M26,86 A24,6 0 0 0 74,86', D, 1.2, .5) +
      p('M26,40 A24,7 0 0 0 74,40 V70 A24,7 0 0 1 26,70 Z', L, { f: L, w: 1.6 }) + ln('M27.6,44.4 A24,7 0 0 0 72.4,44.4', GRN, 3) + ln('M27.6,66.8 A24,7 0 0 0 72.4,66.8', GRN, 3) + tom(46, 61, 1) + tom(60, 64, .7) + hl(32, 58, 2, 14, 0, .5) +
      e(50, 30, 24, 7, S) + e(50, 30.6, 20, 5, RED, { f: '#d6352f', s: tone(RED, -.4), w: 1.4 }) + hl(44, 29.4, 6, 1.2, 0, .45);
  });
  add('mug', 'short', function () { var c = '#ffb347'; return sd(46, 26) + p('M68,46 C92,44 92,76 66,74', c, { f: 'none', w: 6 }) + r(20, 32, 50, 56, 8, c) + e(45, 34, 25, 6, c, { f: '#6e4526', w: 2 }) + p('M36,58 q9,-10 18,0 q-9,10 -18,0 z', WHT, { n: 1 }) + hl(27, 54, 3, 16, 0, .5) + ln('M38,20 q-4,-6 0,-10 M50,22 q-4,-6 0,-12', '#b9c2d3', 2.4); });
  add('top', 'short', function () { var c = '#ff5a8a'; return sd(50, 16, 92, 3) + '<g transform="rotate(10 50 50)">' + r(47, 8, 6, 22, 3, YEL) + p('M18,38 Q50,22 82,38 Q76,60 50,90 Q24,60 18,38 Z', c) + p('M24,46 Q50,56 76,46', BLU, { f: 'none', w: 6 }) + p('M30,58 Q50,68 70,58', YEL, { f: 'none', w: 5 }) + hl(34, 38, 8, 3, -14, .5) + '</g>'; });
  add('wig', 'short', function () { var c = '#ff7a3c'; return sd(50, 28) + r(46, 70, 8, 16, 2, GRY) + e(50, 88, 20, 4.6, GRY) + e(50, 54, 13, 17, '#f3e6d6') + T.puff([[30, 40, 14], [70, 40, 14], [50, 26, 17], [24, 60, 11], [76, 60, 11], [38, 30, 13], [62, 30, 13]], c) + '<g fill="' + tone(c, .3) + '" opacity=".7"><circle cx="42" cy="22" r="5"/><circle cx="28" cy="36" r="3.6"/></g>'; });
  add('hut', 'short', function () { var c = '#e0b56a'; return sd(50, 38) + r(22, 50, 56, 40, 4, c) + ln('M32,52 v36 M44,52 v36 M68,52 v36', tone(c, -.26), 1.8, .7) + p('M8,54 L50,14 L92,54 Z', '#c98a3a') + ln('M26,44 l8,8 M40,32 l8,18 M60,32 l-8,18 M74,44 l-8,8', tone('#c98a3a', -.3), 2) + r(44, 62, 14, 28, 6, '#6e4526'); });
  // a bun: a whole round roll with sesame seeds, and behind it a roll cut open, so the white soft bread shows (Yaniv, 15.12.2026: the roll alone was not clear)
  add('bun', 'short', function () { var c = '#e0933c', W = '#fff1cf', s = '', i, q = [[30, 47, -30], [42, 43, 10], [54, 46, 40], [24, 56, -60], [37, 54, -10], [49, 55, 25], [60, 56, 60], [44, 62, 0], [31, 63, -25], [56, 64, 30]];
    for (i = 0; i < q.length; i++) s += '<ellipse cx="' + q[i][0] + '" cy="' + q[i][1] + '" rx="3" ry="1.5" transform="rotate(' + q[i][2] + ' ' + q[i][0] + ' ' + q[i][1] + ')"/>';
    return sd(52, 42) +
      '<g transform="translate(-6 -9) scale(1.06)">' + p('M52,50 C52,68 60,76 74,76 C88,76 96,68 96,50 Z', c) + e(74, 50, 22, 9.5, W, { s: tone(c, -.3) }) + '<g fill="' + tone(W, -.14) + '"><ellipse cx="66" cy="49" rx="2.6" ry="1.4"/><ellipse cx="76" cy="46" rx="2" ry="1.1"/><ellipse cx="82" cy="52" rx="2.8" ry="1.4"/><ellipse cx="72" cy="54" rx="2" ry="1.1"/><ellipse cx="88" cy="48" rx="1.8" ry="1"/></g></g>' +
      p('M8,64 C8,46 24,36 42,36 C60,36 76,46 76,64 C76,78 60,86 42,86 C24,86 8,78 8,64 Z', c) + ln('M13,72 C24,82 60,82 71,72', tone(c, .35), 3, .55) +
      '<g fill="' + W + '" stroke="' + tone(c, -.3) + '" stroke-width=".8">' + s + '</g>' + hl(26, 48, 9, 3.6, -30, .5);
  });
  add('ink', 'short', function () { var c = '#34406e'; return sd(46, 28) + p('M24,50 Q24,42 34,42 H58 Q68,42 68,50 V82 Q68,90 60,90 H32 Q24,90 24,82 Z', '#dfe7f2') + p('M26,62 H66 V82 Q66,88 60,88 H32 Q26,88 26,82 Z', c, { n: 1 }) + r(34, 30, 24, 13, 3, DRK) + r(32, 60, 28, 16, 2, WHT, { w: 1.4 }) + p('M46,64 q-5,6 0,9 q5,-3 0,-9 z', c, { n: 1 }) + p('M88,12 C72,22 64,40 62,56 L66,58 C74,46 86,32 88,12 Z', WHT, { w: 1.8 }) + ln('M64,57 L58,70', DRK, 2) + hl(30, 56, 2.4, 8, 0, .6); });
});
