// The 2D illustration kit of the English learning pages: the home: furniture, the kitchen, the bathroom, things. Needs kit.js; every object is drawn by the rules written there.
EnKit.ext('home', function (T) {
  'use strict';
  var add = T.add, p = T.p, e = T.e, ci = T.ci, r = T.r, ln = T.ln, hl = T.hl, sd = T.sd, ey = T.ey, bl = T.bl, sm = T.sm, puff = T.puff, tone = T.tone, ol = T.ol, G = T.G, def = T.def, n1 = T.n1, g = T.g, wheel = T.wheel, face = T.face, leaf = T.leaf, tl = T.tl, C = T.C, COL = T.COL,
    INK = C.INK, DEEP = C.DEEP, RED = C.RED, ORG = C.ORG, YEL = C.YEL, GRN = C.GRN, DGR = C.DGR, BLU = C.BLU, SKY = C.SKY, PUR = C.PUR, PNK = C.PNK, BRN = C.BRN, DBR = C.DBR, TAN = C.TAN, CRM = C.CRM, WHT = C.WHT, GRY = C.GRY, DRK = C.DRK;
  add('ball', 'room', function () {
    def('ekballc', '<clipPath id="ekballc"><circle cx="50" cy="62" r="28"/></clipPath>');
    def('ekshade', '<linearGradient id="ekshade" x1=".15" y1="0" x2=".85" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".38"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="' + DEEP + '" stop-opacity=".3"/></linearGradient>');
    var cols = [RED, WHT, BLU, YEL, WHT, GRN], w = '', i, a0, a1;
    for (i = 0; i < 6; i++) { a0 = (i * 60 - 100) * Math.PI / 180; a1 = (i * 60 - 40) * Math.PI / 180; w += '<path d="M42,50 L' + n1(42 + Math.cos(a0) * 70) + ',' + n1(50 + Math.sin(a0) * 70) + ' L' + n1(42 + Math.cos(a1) * 70) + ',' + n1(50 + Math.sin(a1) * 70) + ' Z" fill="' + cols[i] + '"/>'; }
    return sd(50, 24) + '<g clip-path="url(#ekballc)">' + w + '<circle cx="50" cy="62" r="28" fill="url(#ekshade)"/></g>' +
      '<circle cx="50" cy="62" r="28" fill="none" stroke="' + tone(BLU, -.5) + '" stroke-width="2.4"/>' + ci(42, 50, 4.4, WHT, { w: 1.8 }) + hl(36, 44, 7, 3.6, -30, .5);
  });
  add('book', 'room', function () {
    return sd(50, 28) + '<g transform="rotate(-8 50 60)">' + r(26, 30, 50, 60, 4, RED) + r(70, 33, 7, 54, 2, WHT, { w: 2 }) + ln('M72,40 v40 M74.5,40 v40', '#c9c2d6', 1) + r(26, 30, 9, 60, 3, tone(RED, -.2), { f: tone(RED, -.2) }) + r(41, 42, 22, 13, 3, '#fff3d0', { w: 1.8 }) + ln('M45,47 h14 M45,51 h9', tone(RED, -.2), 1.8) + p('M56,88 v8 l3,-3 l3,3 v-8 z', YEL, { w: 1.6 }) + '</g>' + hl(42, 36, 8, 2.2, -8, .4);
  });
  add('teddy', 'room', function () {
    var C = '#c98f52', L = '#f3d6a6';
    return sd(50, 26) + e(28, 62, 7.5, 11, C, { t: 'rotate(24 28 62)' }) + e(72, 62, 7.5, 11, C, { t: 'rotate(-24 72 62)' }) + e(50, 68, 21, 21, C) + e(50, 71, 12, 13, L, { f: L, n: 1 }) +
      e(33, 86, 10, 6.5, C) + e(67, 86, 10, 6.5, C) + e(31, 86, 5, 3.4, L, { f: L, n: 1 }) + e(69, 86, 5, 3.4, L, { f: L, n: 1 }) +
      ci(33, 23, 8.4, C) + ci(67, 23, 8.4, C) + ci(33, 23, 4, L, { f: L, n: 1 }) + ci(67, 23, 4, L, { f: L, n: 1 }) + ci(50, 37, 19, C) + e(50, 43, 9, 7, L, { f: L, n: 1 }) + e(50, 40, 3.6, 2.6, INK, { f: INK, n: 1 }) + ln('M50,42.5 v3 M46,46.5 q4,3.4 8,0', INK, 1.8) + ey(42, 34) + ey(58, 34) + p('M41,55 h18 l-4,6 h-10 z', RED, { w: 1.8 }) + hl(42, 25, 6, 2.6, -20, .4);
  });
  add('lamp', 'room', function () {
    return sd(50, 20) + '<circle cx="50" cy="38" r="34" fill="#fff3a0" opacity=".35"/>' + e(50, 88, 16, 4.6, PUR) + r(47.5, 52, 5, 36, 2, '#6a4fb0') + p('M32,22 L68,22 L80,56 Q50,62 20,56 Z', YEL) + ln('M26,50 q24,5 48,0', '#fff', 2.4, .6) + hl(40, 32, 4, 9, 18, .55) + ln('M60,58 v8', INK, 1.6) + ci(60, 68, 2, RED, { w: 1.2 });
  });
  add('clock', 'room', function () {
    return sd(50, 22) + ln('M34,84 l-5,7 M66,84 l5,7', DRK, 4) + ci(28, 30, 9, YEL) + ci(72, 30, 9, YEL) + r(47, 20, 6, 8, 2, DRK, { f: DRK, n: 1 }) + ci(50, 58, 29, RED) + ci(50, 58, 22, WHT, { w: 2 }) +
      ln('M50,40 v4 M50,72 v4 M32,58 h4 M64,58 h4', '#b9b2c8', 2.2) + ln('M50,58 V45', INK, 3.2) + ln('M50,58 L60,63', INK, 2.6) + ci(50, 58, 2.4, RED, { f: RED, n: 1 }) + hl(36, 40, 7, 3, -34, .55);
  });
  // (task "enteach": a thing with room under it is drawn in two parts. fore: what stands in front of a thing that is under it - the seat or
  // the top and the front legs. top: the line a thing rests on; gap [x0, x1, y0]: the room between the legs; x0, x1: its sides on the floor)
  function chairBack() { var C = '#d98f45', D = tone(C, -.22); return sd(50, 28) + r(31, 58, 6, 30, 3, D, { f: D }) + r(63, 58, 6, 30, 3, D, { f: D }) + r(25, 14, 7, 46, 3.4, C) + r(68, 14, 7, 46, 3.4, C) + r(28, 18, 44, 11, 4, C) + r(28, 34, 44, 9, 4, C); }
  function chairFore() { var C = '#d98f45'; return r(20, 52, 60, 11, 5, C) + r(22, 60, 7.5, 31, 3.4, C) + r(70.5, 60, 7.5, 31, 3.4, C) + hl(40, 55.5, 14, 1.8, 0, .5); }
  add('chair', 'room', function () { return chairBack() + chairFore(); }, { top: 52, hi: 14, x0: 21, x1: 79, gap: [30, 70, 63], fore: chairFore, w: 1.9 });
  function tableBack() { var C = '#e0994c', D = tone(C, -.24); return sd(50, 46, 92, 6) + r(22, 48, 6, 38, 3, D, { f: D }) + r(72, 48, 6, 38, 3, D, { f: D }); }
  function tableFore() { var C = '#e0994c', D = tone(C, -.24); return r(10, 46, 80, 9, 3, D, { f: tone(C, -.12) }) + r(9, 46, 8.5, 45, 4, C) + r(82.5, 46, 8.5, 45, 4, C) + r(2, 34, 96, 13, 6.5, C) + hl(40, 38.6, 30, 1.8, 0, .5); }
  add('table', 'room', function () { return tableBack() + tableFore(); }, { top: 34, hi: 34, air: 1, x0: 3, x1: 97, gap: [18, 82, 56], fore: tableFore, w: 2.1 });
  function boxBack() { var C = '#d9a066'; return sd(50, 38, 92, 5) + p('M16,50 L26,34 L74,34 L84,50 Z', tone(C, -.3), { f: tone(C, -.34) }) + p('M16,50 L26,34 L8,26 L2,42 Z', C) + p('M84,50 L74,34 L92,26 L98,42 Z', C); }
  function boxFront() { var C = '#d9a066'; return r(16, 50, 68, 40, 4, C) + r(44, 50, 12, 14, 0, '#f3d9a8', { f: '#f3d9a8', n: 1 }) + ln('M16,51 h68', ol(C), 2.4) + r(24, 68, 16, 12, 2, WHT, { f: '#fff', s: ol(C), w: 1.6 }) + ln('M27,72 h10 M27,76 h6', ol(C), 1.4) + hl(30, 56, 10, 1.8, 0, .45); }
  add('box', 'room', function () { return boxBack() + boxFront(); }, { back: boxBack, front: boxFront, iny: 62, hi: 28, air: 1, x0: 4, x1: 96, hide: [16, 84], side: -1, w: 1.45 });
  // (the bed stands on legs: there is room under it for "under the bed")
  function bedBack() { var C = '#d98f45'; return sd(50, 46, 92, 5) + r(4, 20, 9, 71, 4, C); }
  function bedFore() { var C = '#d98f45'; return r(88, 40, 8, 51, 4, C) + r(10, 47, 82, 18, 6, WHT) + e(26, 45, 13, 6.5, WHT) + p('M40,43 L92,43 L92,65 L40,65 Q36,54 40,43 Z', BLU) + ln('M46,49 h40', '#fff', 2.4, .5) + r(10, 63, 82, 6.5, 2, tone(C, -.15), { f: tone(C, -.15) }); }
  add('bed', 'room', function () { return bedBack() + bedFore(); }, { top: 43, hi: 20, onx: 64, x0: 4, x1: 96, gap: [15, 86, 70], fore: bedFore, w: 2.3 });
  add('shelf', 'room', function () { var C = '#e0994c'; return p('M16,62 L16,76 L28,62 Z', tone(C, -.2)) + p('M84,62 L84,76 L72,62 Z', tone(C, -.2)) + r(2, 54, 96, 9, 4.5, C) + hl(40, 57, 28, 1.5, 0, .5); }, { on: [50, 55], w: 1.5, wall: 1 });
  // ---- more objects are added below this line ----
  var WOOD = '#e0994c', MET = '#c3ccdb';
  add('sofa', 'home', function () { var c = '#5aa9e6'; return sd(50, 46, 92, 5) + r(12, 30, 76, 40, 12, c) + r(4, 48, 18, 38, 9, c) + r(78, 48, 18, 38, 9, c) + r(18, 58, 64, 22, 8, tone(c, .12)) + ln('M50,58 v22', ol(c), 2) + r(22, 78, 56, 8, 3, tone(c, -.2)) + r(14, 86, 7, 6, 2, DBR) + r(79, 86, 7, 6, 2, DBR) + hl(34, 38, 16, 2.4, 0, .4); }, { top: 58, hi: 30, x0: 4, x1: 96, hide: [4, 96], side: -1, w: 2 });
  add('door', 'home', function () { var c = '#c9793a'; return sd(50, 28) + r(20, 8, 60, 84, 4, '#fff3dc') + r(25, 12, 50, 80, 3, c) + r(31, 18, 38, 28, 3, tone(c, .14), { w: 2 }) + r(31, 52, 38, 32, 3, tone(c, .14), { w: 2 }) + ci(67, 50, 3.6, YEL, { w: 1.6 }) + hl(36, 22, 10, 1.8, 0, .4); });
  add('window', 'home', function () { return r(12, 16, 76, 64, 6, WHT) + r(18, 22, 64, 52, 3, SKY, { w: 2 }) + '<g fill="#fff" opacity=".9"><ellipse cx="36" cy="38" rx="10" ry="4.4"/><ellipse cx="42" cy="34" rx="6" ry="4"/></g>' + ln('M50,22 v52 M18,48 h64', '#fff', 5) + ln('M50,22 v52 M18,48 h64', '#c9c2d6', 1.2) + r(8, 78, 84, 8, 3, WHT) + p('M18,22 h-2 q-2,26 4,52 h6 q-8,-26 -4,-52 z', '#ff8fb1', { w: 1.8 }) + p('M82,22 h2 q2,26 -4,52 h-6 q8,-26 4,-52 z', '#ff8fb1', { w: 1.8 }); }, { wall: 1 });
  add('tv', 'home', function () { return sd(50, 34) + r(44, 76, 12, 10, 2, DRK) + r(28, 84, 44, 6, 3, DRK) + r(6, 22, 88, 56, 7, DRK) + r(12, 28, 76, 44, 3, '#6cc6ff', { w: 1.8 }) + p('M12,62 L34,44 L50,58 L62,48 L88,66 V72 H12 Z', GRN, { n: 1 }) + ci(72, 40, 6, YEL, { n: 1 }) + ln('M18,34 L34,34', '#fff', 3, .5); });
  add('wardrobe', 'home', function () { var c = '#d98f45'; return sd(50, 36) + r(18, 86, 8, 6, 2, DBR) + r(74, 86, 8, 6, 2, DBR) + r(12, 8, 76, 80, 6, c) + r(18, 14, 30, 68, 3, tone(c, .15), { w: 2 }) + r(52, 14, 30, 68, 3, tone(c, .15), { w: 2 }) + ci(44, 50, 2.6, YEL, { w: 1.4 }) + ci(56, 50, 2.6, YEL, { w: 1.4 }) + hl(28, 20, 7, 1.8, 0, .45); });
  add('rug', 'home', function () { var c = '#e0453f', s = '', i, v, F = '', A, B, m, k, X, Y;
    function qa(u, v) { var t = v * (.7 + .3 * v), a = 23 + 58 * u, b = 6 + 88 * u; return [n1(a + (b - a) * t), n1(27 + 57 * t)]; }
    function q(u, v) { return qa(u, v).join(','); }
    function bx(u, v) { return 'M' + q(u, v) + ' L' + q(1 - u, v) + ' L' + q(1 - u, 1 - v) + ' L' + q(u, 1 - v) + ' Z'; }
    var O = 'M' + q(0, 0) + ' L' + q(1, 0) + ' L' + q(1, .62) + ' L' + q(.78, 1) + ' L' + q(0, 1) + ' Z';
    def('ekrugc', '<clipPath id="ekrugc"><path d="' + O + '"/></clipPath>');
    for (i = 0; i < 9; i++) { v = .04 + i * .115; F += 'M' + q(0, v) + ' l-4.6,.9 ' + (v < .6 ? 'M' + q(1, v) + ' l4.6,.9 ' : ''); }
    for (i = 0; i < 3; i++) { v = .26 + i * .24; s += p('M' + q(v - .1, .5) + ' L' + q(v, .27) + ' L' + q(v + .1, .5) + ' L' + q(v, .75) + ' Z', YEL, { w: 1.6 }) + p('M' + q(v - .04, .5) + ' L' + q(v, .4) + ' L' + q(v + .04, .5) + ' L' + q(v, .61) + ' Z', BLU, { w: 1.2 }); }
    A = qa(1, .62); B = qa(.78, 1); m = qa(1, 1); k = Math.sqrt((B[0] - A[0]) * (B[0] - A[0]) + (B[1] - A[1]) * (B[1] - A[1])); X = (B[0] - A[0]) / k; Y = (B[1] - A[1]) / k; k = (m[0] - A[0]) * X + (m[1] - A[1]) * Y; X = n1(2 * (A[0] + k * X) - m[0]); Y = n1(2 * (A[1] + k * Y) - m[1] - 2);
    return '<path d="' + O + '" fill="' + DEEP + '" opacity=".18" transform="translate(0 3)"/>' + ln(F, '#d9a03a', 2.2) + p(O, c) + '<g clip-path="url(#ekrugc)">' + ln(bx(.05, .09), YEL, 2.6) + ln(bx(.11, .19), CRM, 1.4) + s + '<path d="M' + A + ' L' + B + ' L' + (X - 3) + ',' + (Y - 1) + ' Z" fill="' + DEEP + '" opacity=".25"/></g>' + p(O, c, { f: 'none' }) +
      ln('M' + n1(A[0] * .75 + X * .25) + ',' + n1(A[1] * .75 + Y * .25) + ' l-1.4,-4.4 M' + n1(A[0] * .45 + X * .55) + ',' + n1(A[1] * .45 + Y * .55) + ' l-1.4,-4.4 M' + n1(A[0] * .15 + X * .85) + ',' + n1(A[1] * .15 + Y * .85) + ' l-1.4,-4.4', '#d9a03a', 2.2) + p('M' + A + ' L' + B + ' L' + X + ',' + Y + ' Z', '#c9603a', { w: 2 });
  }, { on: [50, 64], w: 1.6 });
  add('mirror', 'home', function () { var c = '#e0a02e'; return sd(50, 22) + r(46, 70, 8, 16, 2, c) + e(50, 88, 18, 4.4, c) + e(50, 42, 30, 34, c) + e(50, 42, 23, 27, '#bfe6ff', { w: 2 }) + ln('M38,30 L52,22 M36,42 L58,28', '#fff', 4, .75); });
  add('picture', 'home', function () { var c = '#e0a02e'; return ln('M30,22 L50,8 L70,22', DRK, 1.8) + r(12, 22, 76, 58, 4, c) + r(19, 29, 62, 44, 2, SKY, { w: 2 }) + ci(64, 42, 6, YEL, { n: 1 }) + p('M19,66 L38,46 L52,60 L62,52 L81,68 V73 H19 Z', GRN, { n: 1 }) + hl(30, 26, 12, 1.4, 0, .5); }, { wall: 1 });
  add('cup', 'home', function (a) { var c = COL[a] || '#ff6f5c'; return sd(48, 26) + p('M70,46 C92,44 92,74 68,72', c, { f: 'none', w: 5.4 }) + p('M22,34 L74,34 C74,66 68,88 48,88 C28,88 22,66 22,34 Z', c) + e(48, 34, 26, 6, c, { f: tone(c, -.25), w: 2.2 }) + ci(48, 62, 8, WHT, { f: '#fff', n: 1, op: .85 }) + hl(32, 52, 3.4, 11, 8, .5); });
  add('plate', 'home', function () { return sd(50, 40) + e(50, 70, 44, 17, WHT) + e(50, 69, 30, 10.5, WHT, { f: '#e8ecf5', w: 1.8, s: '#b9c2d3' }) + ln('M14,66 q10,-10 26,-12', '#fff', 3, .9) + e(50, 70, 44, 17, BLU, { f: 'none', s: '#6aa8ee', w: 2.4 }); });
  add('spoon', 'home', function () { return sd(50, 26, 90, 3.4) + '<g transform="rotate(-36 50 54)">' + r(46.4, 40, 7.2, 52, 3.4, MET) + e(50, 26, 13, 18, MET) + hl(46, 20, 4, 8, 0, .7) + '</g>'; });
  add('fork', 'home', function () { return sd(50, 26, 90, 3.4) + '<g transform="rotate(-36 50 54)">' + r(46.4, 44, 7.2, 48, 3.4, MET) + p('M36,8 v24 C36,42 44,46 50,46 C56,46 64,42 64,32 V8 h-5 v22 h-5 V8 h-8 v22 h-5 V8 Z', MET) + '</g>'; });
  add('knife', 'home', function () { return sd(50, 26, 90, 3.4) + '<g transform="rotate(-36 50 54)">' + p('M44,6 C56,10 58,34 56,54 H44 Z', MET) + r(43, 54, 14, 38, 5, '#4a4260') + hl(48, 22, 2, 12, 0, .7) + '</g>'; });
  add('pot', 'home', function () { var c = '#e8553f'; return sd(50, 36) + r(2, 46, 16, 8, 4, DRK) + r(82, 46, 16, 8, 4, DRK) + r(14, 40, 72, 48, 8, c) + r(10, 32, 80, 11, 5, tone(c, -.14)) + r(42, 22, 16, 10, 4, DRK) + hl(26, 58, 3.4, 13, 0, .45); });
  add('pan', 'home', function () { return sd(44, 34, 84, 4) + r(66, 60, 32, 8, 4, DBR) + e(40, 64, 36, 13, DRK) + e(40, 62, 29, 9, DRK, { f: '#6a6480', w: 2 }) + e(40, 62, 13, 5, WHT, { w: 1.8 }) + e(42, 61.6, 5, 2.6, '#ffb81c', { w: 1.4 }); });
  add('bowl', 'home', function () { var c = '#3fbf9a'; return sd(50, 32) + e(50, 54, 38, 9, c, { f: tone(c, -.3), w: 2.2 }) + p('M12,54 C12,80 30,90 50,90 C70,90 88,80 88,54 Q50,66 12,54 Z', c) + ln('M22,68 q10,10 22,12', '#fff', 3, .45) + ln('M30,74 l4,3 M66,74 l-4,3 M50,78 v4', '#fff', 2.4, .6); }, { 'in': [50, 56], w: 1.3 });
  add('fridge', 'home', function () { var c = '#dfe7f2'; return sd(50, 30) + r(22, 6, 56, 84, 8, c) + ln('M22,36 h56', ol(c), 2.4) + r(28, 16, 5, 14, 2.4, GRY, { w: 1.6 }) + r(28, 44, 5, 22, 2.4, GRY, { w: 1.6 }) + r(58, 14, 10, 10, 2, YEL, { w: 1.6 }) + ci(62, 52, 5, RED, { w: 1.6 }) + hl(70, 60, 2, 22, 0, .6); });
  add('oven', 'home', function () { var c = '#dfe7f2'; return sd(50, 36) + r(14, 20, 72, 70, 6, c) + r(14, 20, 72, 16, 6, tone(c, -.14)) + ci(28, 28, 3.6, RED, { w: 1.6 }) + ci(42, 28, 3.6, DRK, { w: 1.6 }) + ci(58, 28, 3.6, DRK, { w: 1.6 }) + ci(72, 28, 3.6, DRK, { w: 1.6 }) + r(22, 44, 56, 36, 4, '#4a4260') + r(27, 49, 46, 26, 3, '#ffb14a', { w: 1.6 }) + r(28, 39, 44, 4, 2, GRY, { w: 1.4 }) + ln('M32,54 L46,54', '#fff', 3, .5); });
  add('kettle', 'home', function () { var c = '#3f8fe8'; return sd(50, 30) + p('M30,36 C24,16 76,16 70,36', DRK, { f: 'none', w: 5 }) + p('M24,62 L6,46 L12,42 L30,54 Z', c) + p('M26,40 L74,40 C84,56 84,78 78,88 L22,88 C16,78 16,56 26,40 Z', c) + r(30, 34, 40, 8, 4, tone(c, -.2)) + ci(50, 31, 4.4, DRK) + hl(34, 56, 3.4, 13, 10, .5); });
  add('bottle', 'home', function () { var c = '#6cd0a0'; return sd(50, 18) + r(42, 6, 16, 10, 3, BLU) + p('M43,16 L57,16 L58,30 C68,36 70,44 70,52 L70,84 Q70,90 64,90 L36,90 Q30,90 30,84 L30,52 C30,44 32,36 42,30 Z', c, { op: .92 }) + r(30, 54, 40, 20, 0, WHT, { w: 1.8 }) + ci(50, 64, 5, c, { w: 1.4 }) + hl(36, 44, 2.4, 6, 0, .6); });
  add('bath', 'home', function () { return sd(50, 46, 92, 4) + r(18, 80, 8, 12, 3, GRY) + r(74, 80, 8, 12, 3, GRY) + ln('M82,44 V22 q0,-8 -10,-8', GRY, 4.4) + p('M8,44 L92,44 C92,70 84,84 70,84 L30,84 C16,84 8,70 8,44 Z', WHT) + r(4, 38, 92, 9, 4.5, WHT) + '<g fill="#fff" stroke="#b9d9ee" stroke-width="1.6"><circle cx="30" cy="34" r="8"/><circle cx="44" cy="30" r="10"/><circle cx="58" cy="34" r="7"/></g>' + hl(24, 58, 4, 10, 16, .9); }, { 'in': [56, 50], w: 2 });
  add('toilet', 'home', function () { return sd(50, 28) + r(52, 10, 30, 44, 6, WHT) + r(56, 16, 10, 5, 2, GRY, { w: 1.4 }) + p('M26,58 L74,58 L68,90 L36,90 Z', WHT) + e(46, 56, 32, 11, WHT) + e(46, 55, 23, 6.5, '#bfe6ff', { w: 2 }) + hl(28, 70, 3, 8, 14, .9); });
  add('soap', 'home', function () { var c = '#ff9fcf'; return sd(46, 30) + r(16, 60, 60, 28, 12, c) + ln('M30,74 h30', tone(c, -.2), 3, .6) + '<g fill="#fff" stroke="#b9d9ee" stroke-width="1.6"><circle cx="66" cy="42" r="12"/><circle cx="82" cy="58" r="7"/><circle cx="48" cy="34" r="6"/><circle cx="80" cy="30" r="4.4"/></g>' + hl(30, 66, 9, 2.4, 0, .55) + hl(62, 37, 3.4, 2, -30, .9); });
  add('towel', 'home', function () { var c = '#35b6e0', D = tone(c, -.25), B = tone(c, -.16), F = 'M18,21 C18,14 23,11 29,11 H63 C69,11 74,14 74,21 C76.5,42 73,62 75.5,80 Q75.5,85 70,85.5 Q61,88 53,85.5 Q46,83.5 38,85.5 Q30,88 22,85.5 Q16.5,85 16.5,80 C19,62 15.5,42 18,21 Z', dots = '', i, j;
    function wv(y) { return 'M15,' + y + ' Q30,' + (y + 2.4) + ' 46,' + y + ' Q61,' + (y - 2.4) + ' 77,' + y; }
    def('ektowel', '<clipPath id="ektowel"><path d="' + F + '"/></clipPath>');
    for (j = 0; j < 4; j++) for (i = 0; i < 7; i++) dots += '<path d="M' + (21 + i * 8 + (j % 2) * 4) + ',' + (33 + j * 7) + ' q1.1,-2 2.2,0"/>';
    return sd(48, 30) + p('M60,15 H80 Q86,15 86,21 L87,56 Q87,61 82,61 H60 Z', B) + ln('M77,50 H84.6', '#fff', 3.4) + ln('M77,44.6 H84.6', YEL, 1.8) + r(3, 17.5, 94, 6, 3, GRY) + ci(6, 20.5, 5.5, GRY, { w: 2 }) + ci(94, 20.5, 5.5, GRY, { w: 2 }) + p(F, c) +
      '<g clip-path="url(#ektowel)"><g fill="none" stroke="#fff" stroke-width="1.1" stroke-linecap="round" opacity=".38">' + dots + '</g>' + ln('M38,30 C37,50 39,70 38,88', D, 2.4, .28) + ln('M66,30 C65,50 67,70 66,88', D, 2.4, .28) + ln('M26,30 C27,50 25,70 26,84 M53,30 C54,50 52,70 53,84', '#fff', 2.4, .3) +
      ln(wv(63), YEL, 2.4) + ln(wv(69.4), '#fff', 6) + ln(wv(75.8), YEL, 2.4) + ln(wv(81.6), D, 1.2, .6) + ln('M19,25 Q46,29 73,25', D, 2.4, .35) + '</g>' + p(F, c, { f: 'none' }) + hl(40, 15.4, 17, 1.8, 0, .55);
  });
  add('toothbrush', 'home', function () { var c = '#3fbf9a', s = '', i, x;
    for (i = 0; i < 5; i++) { x = n1(6.4 + i * 6.2); s += r(x, 30, 5.6, 26, 2.4, WHT, { w: 1.6, s: '#8a93b0' }) + p('M' + x + ',37 v-4.6 q0,-2.4 2.8,-2.4 q2.8,0 2.8,2.4 v4.6 z', SKY, { w: 1.6 }); }
    return sd(50, 30, 92, 3.4) + '<g transform="translate(0 6) rotate(24 50 50)">' + s +
      p('M8,53 H34 C40,53 42,55 48,55 C56,55 58,51.5 66,51.5 H92 Q98,51.5 98,58 Q98,64.5 92,64.5 H66 C58,64.5 56,61 48,61 C42,61 40,63 34,63 H8 Q3,63 3,58 Q3,53 8,53 Z', c) +
      r(66, 54.6, 24, 6.8, 3.4, WHT, { f: '#eafff6', s: tone(c, -.3), w: 1.4 }) + ln('M71,56.4 v3.2 M76,56.4 v3.2 M81,56.4 v3.2 M86,56.4 v3.2', tone(c, -.2), 1.6) + ln('M9,55.4 H32', '#fff', 1.6, .6) +
      p('M9,32 C3,32 3,23 9,23 H27 C32,23 33,19 30,16 C37,17 40,25 36,29 C35,31 33,32 31,32 Z', WHT, { w: 1.6 }) + ln('M10,27.5 H28 C32,27 34.5,24 33,20.5', RED, 2.6) + '</g>' +
      p('M0,-8 Q1,-1 8,0 Q1,1 0,8 Q-1,1 -8,0 Q-1,-1 0,-8 Z', YEL, { w: 1.4, t: 'translate(68 20)' }) + p('M0,-4 Q.6,-.6 4,0 Q.6,.6 0,4 Q-.6,.6 -4,0 Q-.6,-.6 0,-4 Z', YEL, { w: 1.2, t: 'translate(80 33)' });
  });
  add('sink', 'home', function () { return sd(50, 34) + r(42, 58, 16, 32, 4, WHT) + ln('M50,34 V18 q0,-8 -12,-8 v6', GRY, 5) + r(58, 26, 10, 6, 3, RED, { w: 1.6 }) + p('M10,34 L90,34 C90,54 78,62 50,62 C22,62 10,54 10,34 Z', WHT) + e(50, 36, 32, 6, '#bfe6ff', { w: 2 }) + p('M38,18 q-4,7 0,9 q4,-2 0,-9 z', SKY, { w: 1.2 }) + hl(22, 46, 4, 6, 30, .9); });
  add('comb', 'home', function () { var c = '#8e5cff', s = '', i;
    for (i = 0; i < 7; i++) s += r(n1(13 + i * 5.5), 42, 3.2, 28, 1.6, c, { w: 1.2 });
    for (i = 0; i < 12; i++) s += r(n1(51.6 + i * 3.1), 42, 1.7, 28, .85, c, { w: 1 });
    return sd(50, 36, 90, 3.4) + '<g transform="rotate(-12 50 54)">' + s + r(6.4, 40, 5, 31, 2.5, c, { w: 1.6 }) + r(88.6, 40, 5, 31, 2.5, c, { w: 1.6 }) + p('M5,48 V40 Q5,32 15,31 Q50,25.6 85,31 Q95,32 95,40 V48 Q50,45 5,48 Z', c) + hl(40, 33.6, 22, 1.7, -2, .55) + '</g>' +
      p('M0,-7 Q1,-1 7,0 Q1,1 0,7 Q-1,1 -7,0 Q-1,-1 0,-7 Z', YEL, { w: 1.4, t: 'translate(84 18)' }) + p('M0,-4 Q.6,-.6 4,0 Q.6,.6 0,4 Q-.6,.6 -4,0 Q-.6,-.6 0,-4 Z', YEL, { w: 1.2, t: 'translate(72 10)' });
  });
  add('key', 'home', function () { var c = '#ffc233'; return sd(50, 30, 88, 3.4) + '<g transform="rotate(-32 50 54)">' + p('M46,44 H54 V92 H46 Z M54,70 h12 v8 h-12 Z M54,82 h9 v7 h-9 Z', c) + ci(50, 28, 20, c) + ci(50, 24, 7, WHT, { f: '#fff7d6', w: 2 }) + hl(40, 18, 5, 2.4, -30, .6) + '</g>'; });
  add('phone', 'home', function () { return sd(50, 22) + r(27, 8, 46, 84, 9, DRK) + r(31, 16, 38, 62, 4, '#6cc6ff', { w: 1.6 }) + '<g>' + r(35, 22, 12, 12, 3, RED, { n: 1 }) + r(53, 22, 12, 12, 3, YEL, { n: 1 }) + r(35, 40, 12, 12, 3, GRN, { n: 1 }) + r(53, 40, 12, 12, 3, PUR, { n: 1 }) + r(35, 58, 12, 12, 3, WHT, { n: 1 }) + r(53, 58, 12, 12, 3, ORG, { n: 1 }) + '</g>' + ci(50, 85, 3.4, GRY, { w: 1.4 }); });
  add('computer', 'home', function () { return sd(50, 44, 92, 4) + r(14, 16, 72, 50, 6, DRK) + r(19, 21, 62, 40, 3, '#6cc6ff', { w: 1.6 }) + ln('M27,32 h22 M27,40 h34 M27,48 h16', '#fff', 3.4, .8) + p('M8,72 H92 L96,86 Q96,90 92,90 H8 Q4,90 4,86 Z', GRY) + ln('M16,78 h68 M14,84 h72', '#8a94a8', 2, .7); });
  add('candle', 'home', function () { var c = '#fff1d6'; return sd(50, 22) + '<circle cx="50" cy="24" r="20" fill="#fff3a0" opacity=".4"/>' + e(50, 88, 22, 5, YEL) + r(38, 40, 24, 48, 5, c) + p('M38,46 q5,10 9,2 q3,8 8,0 q3,6 7,-2 V42 H38 Z', WHT, { w: 1.6 }) + ln('M50,40 v-7', INK, 2) + p('M50,10 C58,20 58,30 50,34 C42,30 42,20 50,10 Z', ORG, { w: 2 }) + p('M50,20 C54,25 54,30 50,32 C46,30 46,25 50,20 Z', YEL, { n: 1 }); });
  add('basket', 'home', function () { var c = '#d9a05a'; return sd(50, 36) + p('M20,50 C20,14 80,14 80,50', c, { f: 'none', w: 6 }) + p('M12,48 H88 L80,88 Q79,91 75,91 H25 Q21,91 20,88 Z', c) + ln('M16,60 H84 M18,72 H82 M30,48 L33,90 M44,48 L45,90 M56,48 L55,90 M70,48 L67,90', tone(c, -.3), 2, .7) + r(8, 44, 84, 9, 4, tone(c, .15)); }, { 'in': [50, 54], w: 1.4 });
  add('broom', 'home', function () { var c = '#f2c14e'; return sd(40, 28) + '<g transform="rotate(24 50 50)">' + r(46.6, 2, 6.8, 54, 3, WOOD) + p('M30,58 H70 L78,92 H22 Z', c) + ln('M38,64 L34,90 M46,64 L44,90 M54,64 L56,90 M62,64 L66,90', tone(c, -.3), 2, .7) + r(30, 52, 40, 10, 3, RED) + '</g>'; });
  add('bucket', 'home', function () { var c = '#ff5a5a'; return sd(50, 30) + p('M22,36 C22,6 78,6 78,36', GRY, { f: 'none', w: 4.4 }) + p('M18,36 H82 L74,88 Q73,91 69,91 H31 Q27,91 26,88 Z', c) + e(50, 36, 32, 7, c, { f: tone(c, -.3), w: 2.2 }) + ln('M22,52 H78', tone(c, -.3), 2, .6) + hl(32, 62, 3.4, 13, -6, .5); }, { 'in': [50, 40], w: 1.3 });
  add('vase', 'home', function () { var c = '#5aa9e6'; return sd(50, 20) + ln('M46,34 C40,22 34,16 28,12 M50,34 V10 M54,34 C60,22 66,18 72,14', DGR, 3) + ci(28, 12, 7, PNK) + ci(50, 9, 7, YEL) + ci(72, 14, 7, RED) + p('M40,32 H60 C60,44 74,52 74,68 C74,84 62,90 50,90 C38,90 26,84 26,68 C26,52 40,44 40,32 Z', c) + ln('M28,62 q22,8 44,0', '#fff', 3, .7) + hl(36, 58, 3.4, 10, 14, .5); });
});
