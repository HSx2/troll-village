// The 2D illustration kit of the English learning pages: food and drinks. Needs kit.js; every object is drawn by the rules written there.
EnKit.ext('food', function (T) {
  'use strict';
  var add = T.add, p = T.p, e = T.e, ci = T.ci, r = T.r, ln = T.ln, hl = T.hl, sd = T.sd, ey = T.ey, bl = T.bl, sm = T.sm, puff = T.puff, tone = T.tone, ol = T.ol, G = T.G, def = T.def, n1 = T.n1, g = T.g, wheel = T.wheel, face = T.face, leaf = T.leaf, tl = T.tl, C = T.C, COL = T.COL,
    INK = C.INK, DEEP = C.DEEP, RED = C.RED, ORG = C.ORG, YEL = C.YEL, GRN = C.GRN, DGR = C.DGR, BLU = C.BLU, SKY = C.SKY, PUR = C.PUR, PNK = C.PNK, BRN = C.BRN, DBR = C.DBR, TAN = C.TAN, CRM = C.CRM, WHT = C.WHT, GRY = C.GRY, DRK = C.DRK;
  add('apple', 'food', function () {
    return sd(50, 26) + p('M50,36 C32,24 14,38 17,60 C20,80 36,92 50,87 C64,92 80,80 83,60 C86,38 68,24 50,36 Z', RED) + ln('M50,37 q0,-10 6,-16', DBR, 3.4) + p('M56,24 C62,12 76,12 80,18 C74,28 62,28 56,24 Z', GRN, { w: 2 }) + hl(32, 50, 7, 12, 18, .5);
  });
  add('banana', 'food', function () {
    return sd(52, 30) + p('M14,42 C12,36 20,32 23,38 C30,62 54,72 82,62 C88,60 92,66 87,70 C58,94 22,82 14,42 Z', YEL) + p('M14,42 C12,36 20,32 23,38 L20,44 Z', DBR, { w: 1.8 }) + p('M82,62 C88,60 92,66 87,70 L82,67 Z', DBR, { w: 1.8 }) + ln('M24,54 C34,72 56,78 78,70', '#fff3b0', 3, .8);
  });
  add('orange', 'food', function () {
    return sd(50, 26) + ci(50, 60, 29, ORG) + p('M50,32 C56,20 70,20 74,26 C68,36 56,36 50,32 Z', GRN, { w: 2 }) + ci(50, 32.5, 2.6, DBR, { f: DGR, n: 1 }) + '<g fill="' + tone(ORG, -.2) + '" opacity=".6"><circle cx="60" cy="56" r="1.2"/><circle cx="66" cy="66" r="1.2"/><circle cx="56" cy="72" r="1.2"/><circle cx="46" cy="78" r="1.2"/><circle cx="68" cy="76" r="1.2"/></g>' + hl(36, 50, 7, 11, 24, .5);
  });
  add('carrot', 'food', function () {
    var L = { w: 2 };
    return sd(54, 16) + p('M46,34 C40,22 44,12 50,10 C52,18 52,28 52,36 Z', GRN, L) + p('M52,36 C54,22 62,14 68,16 C66,24 62,32 58,38 Z', GRN, L) + p('M40,38 C30,30 30,20 34,18 C40,24 44,30 48,36 Z', DGR, L) +
      p('M34,42 C34,30 70,30 70,42 C70,58 62,80 56,90 C55,93 51,93 50,90 C42,78 34,58 34,42 Z', ORG) + ln('M40,50 h9 M54,60 h9 M46,70 h8', tone(ORG, -.3), 2, .8) + hl(42, 50, 3.2, 10, 6, .45);
  });
  // a floret of broccoli lying on its side as on a plate (a standing one read as a tree): a thick pale stalk with a cut end that forks into branches, and a head of three clusters of many small buds, dotted
  add('broccoli', 'food', function () { var ST = '#b5e283', i, q, dots = '', lt = tone(DGR, .32), dk = tone(DGR, -.3);
    var A = [[26, 38, 8], [34, 28, 8], [22, 28, 7], [30, 46, 7], [38, 38, 8]], B = [[46, 20, 8], [56, 20, 8], [50, 30, 9], [42, 28, 7], [60, 29, 7], [51, 13, 7]], C = [[68, 30, 8], [76, 38, 8], [70, 46, 7], [64, 39, 8], [78, 29, 7]];
    var all = A.concat(B, C);
    for (i = 0; i < all.length; i++) { q = all[i]; dots += '<circle cx="' + n1(q[0] - 2.4) + '" cy="' + n1(q[1] - 2.6) + '" r="1.5" fill="' + lt + '"/><circle cx="' + n1(q[0] + 2.6) + '" cy="' + n1(q[1] - .6) + '" r="1.2" fill="' + lt + '"/><circle cx="' + n1(q[0] - .4) + '" cy="' + n1(q[1] + 3) + '" r="1.2" fill="' + dk + '" opacity=".55"/><circle cx="' + n1(q[0] + 3) + '" cy="' + n1(q[1] + 3.6) + '" r="1" fill="' + dk + '" opacity=".45"/>'; }
    var stalk = p('M43,52 L57,52 L59,86 L41,86 Z', ST) + p('M44,60 L26,46 L32,40 L48,52 Z', ST, { w: 2 }) + p('M56,60 L74,46 L68,40 L52,52 Z', ST, { w: 2 }) + p('M45,54 L46,34 L54,34 L55,54 Z', ST, { w: 2 }) + e(50, 86, 9, 3.6, tone(ST, .4), { w: 2 }) + ln('M47,62 V80 M53,58 V78', tone(ST, -.25), 1.6, .6);
    var head = puff(A, DGR) + puff(C, DGR) + puff(B, DGR) + ln('M40,22 C40,30 42,36 44,42 M61,22 C62,30 60,36 58,42', dk, 2, .55) + dots;
    return sd(52, 34) + '<g transform="translate(9 11) rotate(-58 50 58) translate(0 4)">' + stalk + head + '</g>'; });
  add('pizza', 'food', function () {
    var CH = '#ffcf52';
    return sd(50, 22) + p('M18,36 Q50,26 82,36 L53,89 Q50,93 47,89 Z', CH) + p('M12,32 Q50,12 88,32 Q90,39 83,41 Q50,29 17,41 Q10,39 12,32 Z', TAN) +
      ci(38, 47, 6.4, RED, { w: 2 }) + ci(61, 51, 6.4, RED, { w: 2 }) + ci(50, 69, 5.4, RED, { w: 2 }) + ln('M48,42 l5,3 M40,60 l4,-4 M57,64 l3,5', DGR, 2.6) + hl(34, 27, 9, 2.6, -14, .5);
  });
  add('bread', 'food', function () {
    return sd(50, 34) + p('M14,62 C10,42 26,34 50,34 C74,34 90,42 86,62 L86,80 Q86,88 78,88 L22,88 Q14,88 14,80 Z', TAN) + ln('M30,44 q6,6 4,16 M47,40 q6,7 4,18 M64,42 q6,6 4,16', '#fbe0a8', 4.4) + hl(28, 44, 8, 3.2, -24, .45);
  });
  add('cheese', 'food', function () {
    var C = '#ffd23f', H = { f: tone('#ffd23f', -.26), n: 1 };
    return sd(50, 36) + p('M12,58 L56,34 L88,52 L46,66 Z', '#ffe680') + p('M12,58 L46,66 L46,90 L12,84 Z', C) + p('M46,66 L88,52 L88,78 L46,90 Z', tone(C, -.1)) +
      e(26, 72, 5.6, 6.4, C, H) + e(38, 80, 3, 3.4, C, H) + e(62, 72, 5, 5.6, C, H) + e(78, 68, 3.6, 4.2, C, H) + e(52, 48, 6, 3.4, C, { f: tone(C, -.14), n: 1 }) + hl(34, 52, 9, 2.4, -28, .55);
  });
  add('egg', 'food', function () {
    return sd(50, 30) + p('M16,68 C10,54 24,44 38,48 C50,36 78,40 82,58 C92,66 84,84 66,84 C52,92 24,88 16,68 Z', WHT) + ci(52, 64, 13.5, '#ffb81c') + hl(47, 59, 4.4, 2.8, -24, .7) + hl(28, 60, 5, 2.4, -30, .9);
  });
  add('milk', 'food', function () {
    return sd(50, 22) + p('M30,40 L38,24 L62,24 L70,40 Z', '#e9eef8') + r(36, 16, 28, 9, 3, BLU) + r(30, 40, 40, 50, 5, WHT) + r(30, 56, 40, 20, 0, BLU, { f: BLU, n: 1 }) + ln('M30,56 h40 M30,76 h40', ol(BLU), 2) +
      p('M50,59 C45,65 44,68 44,70 A6,6 0 0 0 56,70 C56,68 55,65 50,59 Z', WHT, { f: '#fff', n: 1 }) + hl(36, 47, 2.4, 5, 0, .8);
  });
  add('icecream', 'food', function () {
    var C = '#ffb3cf';
    return sd(50, 14) + p('M34,56 L66,56 L52,90 Q50,93 48,90 Z', TAN) + ln('M39,62 l14,14 M46,58 l12,12 M61,62 l-14,14 M55,58 l-13,13', tone(TAN, -.3), 1.6, .7) +
      p('M28,52 C24,34 36,22 50,22 C64,22 76,34 72,52 C70,60 64,56 60,58 C56,64 50,58 46,60 C40,64 36,56 32,58 C29,58 28,55 28,52 Z', C) + ci(50, 19, 6, RED) + ln('M51,14 q4,-7 9,-6', DGR, 2) + hl(38, 34, 6, 9, 24, .55);
  });
  // ---- more objects are added below this line ----
  function stem(x, y, c) { return ln('M' + x + ',' + y + ' q0,-8 5,-13', c || DBR, 3.2); }
  function steam(x, y) { return ln('M' + x + ',' + y + ' q-5,-6 0,-11 q5,-6 0,-11 M' + (x + 12) + ',' + y + ' q-5,-6 0,-11 q5,-6 0,-11', '#fff', 3, .85); }
  function bowl(c, fill) { return sd(50, 32) + e(50, 58, 38, 9, fill, { w: 2.2 }) + p('M12,58 C12,82 30,90 50,90 C70,90 88,82 88,58 Q50,70 12,58 Z', c) + ln('M22,70 q10,10 22,12', '#fff', 3, .45); }
  function glass(c) { return sd(50, 20) + p('M30,24 L70,24 L64,90 L36,90 Z', WHT, { f: '#eaf6ff', op: .9 }) + p('M32.4,44 L67.6,44 L64,88 L36,88 Z', c, { n: 1 }) + e(50, 44, 17.6, 4, c, { f: tone(c, .3), n: 1 }) + p('M30,24 L70,24 L64,90 L36,90 Z', WHT, { f: 'none' }) + ln('M37,32 L40,80', '#fff', 3.4, .6); }
  add('pear', 'food', function () { var c = '#c3d94e'; return sd(50, 24) + p('M50,24 C40,24 40,36 38,44 C30,52 24,62 26,72 C28,86 40,90 50,90 C60,90 72,86 74,72 C76,62 70,52 62,44 C60,36 60,24 50,24 Z', c) + stem(50, 25) + T.leaf(55, 16, -20, 18) + hl(38, 62, 5, 11, 14, .45); });
  add('lemon', 'food', function () { var c = '#ffdf3a'; return sd(50, 30) + p('M10,60 C12,54 16,56 20,48 C30,30 70,30 80,48 C84,56 88,54 90,60 C88,66 84,64 80,72 C70,90 30,90 20,72 C16,64 12,66 10,60 Z', c) + T.leaf(52, 34, -30, 20) + '<g fill="' + tone(c, -.2) + '" opacity=".5"><circle cx="58" cy="58" r="1.2"/><circle cx="66" cy="68" r="1.2"/><circle cx="50" cy="74" r="1.2"/><circle cx="44" cy="62" r="1.2"/></g>' + hl(36, 50, 10, 4.4, -26, .55); });
  add('grapes', 'food', function () { var c = '#8e5cff', L = [[36, 40], [52, 38], [66, 42], [30, 54], [45, 53], [60, 55], [38, 67], [53, 68], [46, 81]], s = sd(50, 22) + stem(50, 30) + T.leaf(54, 24, 10, 22), i; for (i = 0; i < L.length; i++) s += ci(L[i][0], L[i][1], 9.4, c, { w: 2 }) + hl(L[i][0] - 3, L[i][1] - 3.4, 2.6, 1.6, -30, .6); return s; });
  add('strawberry', 'food', function () { return sd(50, 22) + p('M50,90 C30,80 14,58 20,40 C24,28 40,28 50,34 C60,28 76,28 80,40 C86,58 70,80 50,90 Z', RED) + '<g fill="#ffe680"><ellipse cx="36" cy="48" rx="1.8" ry="2.6"/><ellipse cx="50" cy="52" rx="1.8" ry="2.6"/><ellipse cx="64" cy="48" rx="1.8" ry="2.6"/><ellipse cx="42" cy="64" rx="1.8" ry="2.6"/><ellipse cx="58" cy="64" rx="1.8" ry="2.6"/><ellipse cx="50" cy="76" rx="1.8" ry="2.6"/></g>' + p('M50,36 L32,28 L42,26 L38,16 L48,22 L52,12 L56,22 L66,18 L60,28 L70,30 Z', GRN, { w: 2 }) + hl(30, 44, 4, 8, 20, .45); });
  add('watermelon', 'food', function () { return sd(50, 36) + p('M6,44 C6,96 94,96 94,44 Z', DGR) + p('M13,44 C14,86 86,86 87,44 Z', '#e9f7d0', { n: 1 }) + p('M18,44 C20,80 80,80 82,44 Z', '#ff5a6e', { n: 1 }) + p('M6,44 C6,96 94,96 94,44 Z', DGR, { f: 'none' }) + '<g fill="' + INK + '"><ellipse cx="34" cy="56" rx="2" ry="3"/><ellipse cx="50" cy="62" rx="2" ry="3"/><ellipse cx="66" cy="56" rx="2" ry="3"/><ellipse cx="42" cy="70" rx="2" ry="3"/><ellipse cx="58" cy="70" rx="2" ry="3"/></g>' + hl(30, 50, 8, 2.4, 0, .4); });
  add('cherry', 'food', function () { var c = '#d8263c'; return sd(50, 30) + ln('M34,62 C36,40 46,26 58,16 M68,60 C68,40 64,26 58,16', DGR, 3) + T.leaf(58, 17, 14, 24) + ci(32, 70, 18, c) + ci(68, 68, 18, c) + hl(25, 62, 4.4, 6, 24, .55) + hl(61, 60, 4.4, 6, 24, .55); });
  add('pineapple', 'food', function () { var c = '#f7b733'; def('ekpine', '<clipPath id="ekpine"><ellipse cx="50" cy="62" rx="24" ry="29"/></clipPath>'); return sd(50, 24) + T.leaf(50, 36, -90, 30, DGR) + T.leaf(46, 36, -122, 24) + T.leaf(54, 36, -58, 24) + T.leaf(42, 38, -150, 18, DGR) + T.leaf(58, 38, -30, 18, DGR) + e(50, 62, 24, 29, c) + '<g clip-path="url(#ekpine)" stroke="' + tone(c, -.32) + '" stroke-width="2" opacity=".8"><path d="M10,50 l50,50 M10,36 l64,64 M24,30 l60,60 M40,30 l50,50 M90,50 l-50,50 M90,36 l-64,64 M76,30 l-60,60 M60,30 l-50,50"/></g>' + hl(38, 46, 5, 10, 18, .4); });
  // a whole peach (its cleft, its red cheek) and a half in front that shows the stone: without the stone it read as an orange ball
  add('peach', 'food', function () { var c = '#ffa25e', F = '#ffd27a', K = '#9a5a2c';
    var s = sd(50, 34) + p('M42,32 C28,22 8,34 10,56 C12,78 30,88 42,86 C56,88 72,76 72,54 C72,34 54,24 42,32 Z', c) + '<ellipse cx="26" cy="62" rx="11" ry="14" fill="#ff5f5f" opacity=".38"/>';
    s += ln('M42,32 C35,48 36,70 42,86', tone(c, -.3), 2.4, .7) + stem(42, 31) + T.leaf(47, 24, -12, 22) + hl(54, 42, 5, 8, 24, .5);
    s += ci(70, 68, 21, c) + ci(70, 68, 17.5, F, { f: F, n: 1 }) + '<circle cx="70" cy="68" r="11.5" fill="#ff7f5f" opacity=".4"/>';
    return s + e(70, 68, 7.5, 9.5, K, { w: 1.8 }) + ln('M68,62 q3,6 0,12 M72.5,63.5 q-2,4.5 0,9', tone(K, -.3), 1.3); });
  add('tomato', 'food', function () { return sd(50, 28) + e(50, 62, 31, 27, RED) + p('M50,40 L36,34 L44,42 L34,48 L47,46 L50,56 L53,46 L66,48 L56,42 L64,34 Z', GRN, { w: 2 }) + ln('M50,40 v-7', DGR, 3.4) + hl(34, 54, 7, 10, 24, .5); });
  // a whole dark cucumber lying behind (a stalk end, pale stripes, bumps) and three cut slices in front that show the pale flesh and the ring of seeds: alone it read as a green pill
  add('cucumber', 'food', function () { var c = '#3c9a45', F = '#d9f2a4', lt = tone(c, .38), i, a;
    function slice(x, y) { var s = e(x, y + 3, 14.6, 11.6, tone(c, -.12), { w: 2 }) + e(x, y, 14.6, 11.6, c, { w: 2 }) + e(x, y, 12, 9.2, F, { f: F, n: 1 }) + e(x, y, 7.6, 5.8, F, { f: '#f1fccf', n: 1 }); for (i = 0; i < 6; i++) { a = i / 6 * 2 * Math.PI + .5; s += '<ellipse cx="' + n1(x + 5.2 * Math.cos(a)) + '" cy="' + n1(y + 3.9 * Math.sin(a)) + '" rx="2.2" ry="1.2" fill="#fdffec" stroke="#8fbf5a" stroke-width=".8" transform="rotate(' + n1(a * 180 / Math.PI) + ' ' + n1(x + 5.2 * Math.cos(a)) + ' ' + n1(y + 3.9 * Math.sin(a)) + ')"/>'; } return s + hl(x - 7, y - 5, 3.2, 1.4, -30, .6); }
    var body = p('M9,39 L4,40 L4,46 L9,47 Z', tone(c, -.3), { w: 2 }) + p('M8,43 C8,35 14,31 25,30 C42,28 62,28 78,30 C88,31 95,36 95,43 C95,50 88,55 78,56 C62,58 42,58 25,56 C14,55 8,51 8,43 Z', c) + ln('M17,38 Q50,33 87,38', lt, 1.8, .6) + ln('M15,48 Q50,53 88,48', lt, 1.8, .45) + '<g fill="' + lt + '" opacity=".85"><circle cx="22" cy="43" r="1.5"/><circle cx="34" cy="42" r="1.5"/><circle cx="46" cy="44" r="1.5"/><circle cx="58" cy="42" r="1.5"/><circle cx="70" cy="44" r="1.5"/><circle cx="82" cy="42" r="1.5"/><circle cx="40" cy="50" r="1.3"/><circle cx="64" cy="50" r="1.3"/></g>' + hl(42, 34.5, 20, 1.8, -1, .4);
    return sd(50, 42, 91, 4.4) + sd(52, 40, 59, 4) + '<g transform="translate(0 -1) rotate(-7 50 43)">' + body + '</g>' + slice(75, 74) + slice(26, 75) + slice(50, 77); });
  add('potato', 'food', function () { var c = '#c99a5e'; return sd(50, 32) + p('M14,62 C12,44 30,36 48,40 C62,34 86,42 88,60 C90,78 72,88 52,86 C34,90 16,80 14,62 Z', c) + '<g fill="' + tone(c, -.3) + '" opacity=".7"><ellipse cx="36" cy="58" rx="2.4" ry="1.6"/><ellipse cx="60" cy="52" rx="2.4" ry="1.6"/><ellipse cx="68" cy="70" rx="2.4" ry="1.6"/><ellipse cx="44" cy="74" rx="2.4" ry="1.6"/></g>' + hl(32, 50, 9, 3.6, -20, .45); });
  add('onion', 'food', function () { var c = '#d98ac0'; return sd(50, 28) + ln('M46,30 q-4,-12 -2,-18 M50,30 v-18 M54,30 q4,-12 2,-18', GRN, 3.4) + p('M50,28 C60,36 82,46 80,66 C78,84 62,90 50,90 C38,90 22,84 20,66 C18,46 40,36 50,28 Z', c) + ln('M50,32 C40,50 38,70 44,88 M50,32 C60,50 62,70 56,88', tone(c, -.3), 2, .6) + ln('M44,90 l-2,4 M50,90 v4 M56,90 l2,4', DBR, 2) + hl(34, 56, 5, 11, 16, .5); });
  add('corn', 'food', function () { var c = '#ffd23f'; def('ekcorn', '<clipPath id="ekcorn"><path d="M36,62 C34,36 42,12 50,12 C58,12 66,36 64,62 C62,78 38,78 36,62 Z"/></clipPath>'); return sd(50, 26) + p('M36,62 C34,36 42,12 50,12 C58,12 66,36 64,62 C62,78 38,78 36,62 Z', c) + '<g clip-path="url(#ekcorn)" stroke="' + tone(c, -.3) + '" stroke-width="1.8" opacity=".8"><path d="M43,10 v70 M50,10 v70 M57,10 v70 M30,24 h40 M30,33 h40 M30,42 h40 M30,51 h40 M30,60 h40"/></g>' + p('M50,90 C30,88 22,66 30,46 C34,60 42,70 50,74 Z', GRN) + p('M50,90 C70,88 78,66 70,46 C66,60 58,70 50,74 Z', DGR) + hl(44, 26, 3, 9, 6, .5); });
  // a bell pepper, not an apple: a tall blocky body of three lobes (three bumps above and below, two deep grooves), a green cap and a thick bent stalk; yellow, since the apple is the red one
  add('pepper', 'food', function () { var c = '#ffc21f', G = '#3f9e45';
    return sd(50, 28) + p('M25,42 C24,30 37,29 42,36 C46,30 54,30 58,36 C63,29 76,30 75,42 C79,60 75,78 67,88 C63,93 56,91 54,86 C52,91 48,91 46,86 C44,91 37,93 33,88 C25,78 21,60 25,42 Z', c)
      + ln('M42,38 C37,54 39,74 46,85 M58,38 C63,54 61,74 54,85', tone(c, -.32), 2.2, .65) + p('M38,37 C42,29 58,29 62,37 C58,42 54,38 50,42 C46,38 42,42 38,37 Z', G, { w: 2 })
      + p('M46,33 C45,22 50,15 59,11 L64,18 C57,21 54,27 55,33 Z', G, { w: 2 }) + hl(32, 54, 4, 12, 8, .55); });
  // a long head of lettuce (romaine): tall frilly leaves that stand side by side and wrap a pale heart, each with a white rib, on a white cut stalk
  add('lettuce', 'food', function () { var D = '#57b043', M = '#7fd055', L = '#b4ea78', W = '#f4fbe8';
    function leaf(rx, ry, col, rot, cyy) { var d = '', i, a, b, n = 16, cx = 50, cy = cyy || 50; for (i = 0; i <= n; i++) { a = i / n * 2 * Math.PI; b = (i - .5) / n * 2 * Math.PI; d += (i ? 'Q' + n1(cx + (rx + 3.2) * Math.cos(b)) + ',' + n1(cy + (ry + 3.2) * Math.sin(b)) + ' ' : 'M') + n1(cx + rx * Math.cos(a)) + ',' + n1(cy + ry * Math.sin(a)) + ' '; }
      return '<g transform="rotate(' + rot + ' 50 90)">' + p(d + 'Z', col) + ln('M50,' + (cy + ry - 2) + ' V' + (cy - ry + 8) + ' M50,' + (cy + 14) + ' l-6,-8 M50,' + (cy + 14) + ' l6,-8 M50,' + cy + ' l-6,-8 M50,' + cy + ' l6,-8 M50,' + (cy - 14) + ' l-5,-7 M50,' + (cy - 14) + ' l5,-7', W, 2, .9) + '</g>'; }
    return sd(50, 26) + leaf(13, 37, D, -24) + leaf(13, 37, D, 24) + leaf(14, 39, M, -11) + leaf(14, 39, M, 11) + leaf(12, 33, L, 0, 55) + e(50, 88, 10, 4.6, W, { w: 1.8 }) + hl(40, 30, 5, 2.4, -30, .4); });
  add('pumpkin', 'food', function () { var c = '#f58a1f'; return sd(50, 34) + e(28, 64, 18, 24, c) + e(72, 64, 18, 24, c) + e(40, 64, 16, 26, c) + e(60, 64, 16, 26, c) + e(50, 64, 12, 27, c) + p('M46,40 q-2,-12 6,-18 l6,4 q-5,5 -4,14 z', DGR, { w: 2 }) + hl(30, 50, 4.4, 9, 16, .45); });
  // a triangle half lying flat, seen from its cut side: the top slice goes back to a corner (crust on its two far edges), and the tall cut face shows the layers: bread, lettuce frill, tomato slices, cheese with a hanging corner, bread
  add('sandwich', 'food', function () { var B = '#f7e2b4', K = '#c98a45', CH = '#ffcf52', s = sd(50, 42);
    s += r(8, 72, 84, 14, 4, K) + r(11, 72, 78, 11, 2, B, { f: B, n: 1 }) + r(7, 67, 86, 6.5, 2, CH, { w: 2 }) + p('M52,72 L72,72 L62,81 Z', CH, { w: 2 });
    s += r(10, 60, 25, 8.5, 4, RED, { w: 2 }) + r(37.5, 60, 25, 8.5, 4, RED, { w: 2 }) + r(65, 60, 25, 8.5, 4, RED, { w: 2 });
    s += p('M4,54 L96,54 Q98,62 91,61 Q86,68 80,61 Q74,68 68,61 Q62,68 56,61 Q50,68 44,61 Q38,68 32,61 Q26,68 20,61 Q14,68 9,61 Q2,62 4,54 Z', GRN, { w: 2 }) + ln('M12,58 h10 M34,58 h12 M58,58 h10 M78,58 h9', tone(GRN, .4), 1.8, .7);
    s += p('M9,44 L21,22 Q22,20 25,20 L75,20 Q78,20 79,22 L91,44 Z', K) + p('M19,43 L27,25 L73,25 L81,43 Z', B, { f: B, n: 1 }) + r(8, 43, 84, 13, 4, K) + r(11, 46, 78, 10, 2, B, { f: B, n: 1 });
    return s + '<g fill="' + tone(K, .25) + '" opacity=".7"><circle cx="30" cy="51" r="1.2"/><circle cx="48" cy="50" r="1.2"/><circle cx="66" cy="52" r="1.2"/><circle cx="80" cy="50" r="1.2"/><circle cx="36" cy="78" r="1.2"/><circle cx="78" cy="78" r="1.2"/><circle cx="52" cy="34" r="1.2"/><circle cx="62" cy="29" r="1.2"/><circle cx="38" cy="30" r="1.2"/><circle cx="34" cy="38" r="1.2"/><circle cx="68" cy="38" r="1.2"/></g>' + hl(36, 28, 9, 2, 0, .5); });
  add('soup', 'food', function () { return steam(42, 44) + bowl('#3f8fe8', '#f7903c') + '<g fill="#ffd23f"><circle cx="38" cy="57" r="3"/><circle cx="56" cy="60" r="3"/></g><g fill="' + GRN + '"><circle cx="48" cy="55" r="2.2"/><circle cx="64" cy="56" r="2.2"/></g>' + tl('M66,56 L90,34', GRY, 3); });
  // rice, after the photograph Yaniv sent: a wide shallow wooden bowl and a pointed white heap of long thin grains; every grain is drawn, and grains stick out
  // of the edge of the heap, so that its outline is ragged like rice and not smooth like a lump
  add('rice', 'food', function () { var c = '#a85a2c', O = '#a9a294', gr = '', j, i, y, hw, n, x, k = 0, t;
    function grain(x, y, rot, sh) { return '<ellipse cx="' + n1(x) + '" cy="' + n1(y) + '" rx="4.2" ry="1.25" fill="' + (sh ? '#f1eee6' : '#ffffff') + '" stroke="' + O + '" stroke-width=".75" transform="rotate(' + rot + ' ' + n1(x) + ' ' + n1(y) + ')"/>'; }
    function half(y) { t = (y - 20) / 36; return 4 + 32 * Math.pow(t, .8); } // the heap: narrow at the top (y 20), wide at the rim (y 56)
    for (j = 0; j < 13; j++) { y = 21 + j * 2.9; hw = half(y); n = Math.max(1, Math.round(hw / 3.1)); for (i = 0; i < n; i++) { k++; x = 50 - hw + (i + .5) * 2 * hw / n + ((k * 5) % 3 - 1) * 1.1; gr += grain(x, y + ((k * 7) % 3 - 1) * .7, ((k * 37) % 13) * 14 - 84, (k * 11) % 5 === 0); } gr += grain(50 - hw - 1, y + 1, -34 + (j % 3) * 10) + grain(50 + hw + 1, y + 1, 34 - (j % 3) * 10); }
    var s = sd(50, 34, 86, 4) + p('M36,78 H64 L62,86 Q50,88 38,86 Z', tone(c, -.2)) + e(50, 56, 43, 8, c, { f: tone(c, -.34) }) + p('M17,58 C26,44 40,22 50,20 C60,22 74,44 83,58 Q50,66 17,58 Z', '#ffffff', { f: '#ffffff', n: 1 }) + gr;
    s += p('M7,56 C8,70 26,81 50,81 C74,81 92,70 93,56 Q50,69 7,56 Z', c) + ln('M13,65 Q50,79 87,65', tone(c, .5), 2.2, .55) + ln('M18,62 q5,8 15,12', '#fff', 2.6, .3);
    return s; });
  // a plate of spaghetti: a heap built of single yellow strands that loop over one another and trail onto the plate, red tomato sauce running down from the top with a basil leaf, a fork stuck in at the side
  add('pasta', 'food', function () { var c = '#ffd24a', dk = tone(c, -.42), SC = '#e2392f', s, L = [[50, 64, 29, 9, 0], [34, 60, 13, 7, -24], [66, 60, 13, 7, 24], [50, 57, 20, 8, 0], [40, 52, 12, 7, -28], [60, 52, 12, 7, 28], [50, 47, 13, 6.4, 0]];
    function loop(q) { var a = 'cx="' + q[0] + '" cy="' + q[1] + '" rx="' + q[2] + '" ry="' + q[3] + '" fill="none" transform="rotate(' + q[4] + ' ' + q[0] + ' ' + q[1] + ')"'; return '<ellipse ' + a + ' stroke="' + dk + '" stroke-width="5.2"/><ellipse ' + a + ' stroke="' + c + '" stroke-width="3.2"/>'; }
    function strand(d) { return ln(d, dk, 5.2) + ln(d, c, 3.2); }
    s = sd(50, 44) + e(50, 75, 46, 13, WHT) + e(50, 74, 35, 8.6, WHT, { f: '#e4e9f5', n: 1 }) + strand('M26,66 C16,68 14,76 24,78') + strand('M72,68 C84,68 86,76 76,79') + p('M22,66 C18,50 34,40 50,40 C66,40 82,50 78,66 C70,75 30,75 22,66 Z', tone(c, -.16));
    s += g(r(-2.2, -44, 4.4, 26, 2.2, GRY) + p('M-7,-14 C-7,-21 7,-21 7,-14 L7,2 L-7,2 Z', GRY) + ln('M-2.4,-11 V2 M2.4,-11 V2', ol(GRY), 1.6), 76, 52, 1, 32);
    L.forEach(function (q) { s += loop(q); });
    s += p('M31,50 C27,43 39,38 50,38 C61,38 73,43 69,50 C71,57 64,59 62,54 C61,64 54,64 54,56 C52,60 47,60 46,55 C45,63 38,63 38,55 C35,58 29,56 31,50 Z', SC, { w: 2 }) + '<g fill="' + tone(SC, -.3) + '" opacity=".7"><circle cx="42" cy="47" r="1.3"/><circle cx="58" cy="46" r="1.3"/><circle cx="57" cy="52" r="1.1"/><circle cx="37" cy="50" r="1.1"/></g>' + hl(41, 42.5, 4.4, 1.4, -14, .5) + T.leaf(49, 46, -20, 13) + T.leaf(50, 46, -75, 10);
    return s + hl(18, 71, 6, 1.8, -12, .8); });
  add('burger', 'food', function () { var B = '#e9a857'; return sd(50, 38) + r(12, 74, 76, 16, 8, B) + r(10, 62, 80, 13, 6, '#7a4a2a') + p('M8,62 L92,62 L84,70 L74,64 L62,72 L50,64 L38,72 L26,64 L16,70 Z', '#ffcf52', { w: 2 }) + p('M8,60 q8,-8 14,0 t14,0 t14,0 t14,0 t14,0 t14,0 L92,54 L8,54 Z', GRN, { w: 2 }) + p('M10,54 C10,22 90,22 90,54 Z', B) + '<g fill="#fff3d0"><ellipse cx="36" cy="38" rx="2.6" ry="1.5"/><ellipse cx="52" cy="32" rx="2.6" ry="1.5"/><ellipse cx="66" cy="40" rx="2.6" ry="1.5"/><ellipse cx="46" cy="44" rx="2.6" ry="1.5"/></g>' + hl(30, 38, 9, 3, -22, .45); });
  add('chicken', 'food', function () { var c = '#d98a3c'; return sd(46, 30) + '<g transform="rotate(-28 50 56)">' + r(58, 50, 30, 10, 4, WHT) + ci(88, 50, 6, WHT) + ci(88, 60, 6, WHT) + p('M10,56 C10,34 40,30 56,46 C64,52 64,60 56,66 C40,82 10,78 10,56 Z', c) + hl(28, 46, 10, 4, -10, .45) + '</g>'; });
  add('salad', 'food', function () { return bowl('#ffb14a', GRN) + puff([[32, 52, 10], [48, 46, 12], [66, 50, 11], [56, 54, 9], [40, 56, 8]], '#8fd65a') + ci(38, 48, 6, RED, { w: 1.8 }) + ci(62, 46, 6, RED, { w: 1.8 }) + ci(52, 54, 4.6, '#ffd23f', { w: 1.6 }); });
  // (every chip stands inside the box, a little fanned around its own foot; the box is one straight trapezoid in the middle)
  add('fries', 'food', function () { var c = '#ffd23f', i, x, s = sd(50, 26), top = [9, 2, 11, 4, 8, 13], ang = [-7, -4, -1, 1, 4, 7];
    for (i = 0; i < 6; i++) { x = 29 + i * 7; s += '<g transform="rotate(' + ang[i] + ' ' + (x + 3.5) + ' 62)">' + r(x, 12 + top[i], 7, 54, 2, c, { w: 2 }) + '</g>'; }
    return s + p('M24,50 Q50,57 76,50 L69,90 L31,90 Z', RED) + ci(50, 71, 8.5, YEL, { w: 2 }) + hl(33, 64, 2.6, 9, 8, .4); });
  add('water', 'food', function () { return glass('#6cc6ff'); });
  add('juice', 'food', function () { return tl('M56,84 L66,12', RED, 3) + glass('#ff9a2e') + p('M70,24 a11,11 0 0 1 -11,-11 l11,0 z', ORG, { w: 2 }); });
  add('tea', 'food', function () { var c = '#8fd0c4'; return steam(40, 34) + sd(50, 34) + e(50, 86, 38, 6.5, WHT) + p('M72,52 C92,50 92,74 70,72', c, { f: 'none', w: 5 }) + p('M24,44 L76,44 C76,70 68,84 50,84 C32,84 24,70 24,44 Z', c) + e(50, 44, 26, 6, '#b5651d', { w: 2.2 }) + hl(34, 58, 3.4, 9, 10, .5); });
  add('cake', 'food', function () { var F = '#ff9fcf'; return sd(50, 38) + r(14, 56, 72, 34, 6, '#f6d7a8') + r(14, 66, 72, 6, 0, '#e58aa6', { n: 1, f: '#ff8fb1' }) + p('M12,58 C12,44 88,44 88,58 q-6,10 -12,0 q-7,12 -13,0 q-6,10 -13,0 q-6,12 -13,0 q-6,10 -12,0 q-7,10 -13,0 Z', F) + r(47, 22, 6, 24, 2, SKY, { w: 1.8 }) + p('M50,10 q6,7 0,12 q-6,-5 0,-12 z', YEL, { w: 1.6 }) + ci(28, 46, 4.4, RED, { w: 1.6 }) + ci(72, 46, 4.4, RED, { w: 1.6 }) + hl(32, 51, 10, 2, 0, .5); });
  add('cookie', 'food', function () { var c = '#e0a45a'; return sd(50, 30) + ci(50, 60, 30, c) + '<g fill="#6e4526"><circle cx="38" cy="50" r="4.4"/><circle cx="58" cy="46" r="4"/><circle cx="64" cy="64" r="4.4"/><circle cx="44" cy="68" r="4"/><circle cx="52" cy="58" r="3"/><circle cx="34" cy="62" r="2.6"/></g>' + hl(36, 42, 8, 3, -30, .45); });
  add('candy', 'food', function () { var c = '#ff5fa2'; return sd(50, 36, 80, 4) + p('M30,58 L8,42 Q12,58 8,74 Z', YEL) + p('M70,58 L92,42 Q88,58 92,74 Z', YEL) + ci(50, 58, 22, c) + ln('M38,42 C48,48 48,68 38,74 M50,36 C60,46 60,70 50,80', '#fff', 4, .75) + hl(40, 46, 6, 3, -30, .5); });
  add('chocolate', 'food', function () { var c = '#7a4a2a'; return sd(50, 30) + '<g transform="rotate(-10 50 56)">' + r(24, 18, 52, 44, 4, c) + ln('M41.3,18 v44 M58.6,18 v44 M24,40 h52', tone(c, -.3), 2.2) + r(22, 52, 56, 38, 4, RED) + r(22, 60, 56, 10, 0, YEL, { n: 1 }) + hl(34, 26, 8, 2, 0, .35) + '</g>'; });
  // the doughnut lies on the ground with no plate, seen a little from above: a soft round ring (round at its rim too, not a cut cylinder); dough, icing and hole share one centre
  add('donut', 'food', function () { var F = '#ff8fc0', B = '#e9a857', cx = 50, cy = 50, d = '', i, a, b, n = 10, R = 25, D = 4.6;
    for (i = 0; i <= n; i++) { a = i / n * 2 * Math.PI; b = (i - .5) / n * 2 * Math.PI; d += (i ? 'Q' + n1(cx + (R + D) * Math.cos(b)) + ',' + n1(cy + (R + D) * Math.sin(b)) + ' ' : 'M') + n1(cx + (R - D * .4) * Math.cos(a)) + ',' + n1(cy + (R - D * .4) * Math.sin(a)) + ' '; }
    var k = [[-70, '#fff'], [-25, YEL], [20, SKY], [65, '#fff'], [115, YEL], [160, SKY], [205, '#fff'], [250, YEL]], sp = '';
    k.forEach(function (q, j) { var t = q[0] * Math.PI / 180, x = cx + 17 * Math.cos(t), y = cy + 17 * Math.sin(t), u = (q[0] + (j % 2 ? 50 : -40)) * Math.PI / 180; sp += '<path d="M' + n1(x - 2 * Math.cos(u)) + ',' + n1(y - 2 * Math.sin(u)) + ' L' + n1(x + 2 * Math.cos(u)) + ',' + n1(y + 2 * Math.sin(u)) + '" stroke="' + q[1] + '"/>'; });
    var top = p(d + 'Z', F, { w: 2 }) + ci(cx, cy, 9, tone(B, -.22), { w: 2 }) + p('M41.6,52 A8.6,8.6 0 0 0 58.4,52 A9.5,5 0 0 0 41.6,52 Z', '#fffdf8', { f: '#fffdf8', n: 1 }) + '<g stroke-width="3" stroke-linecap="round" fill="none">' + sp + '</g>';
    return sd(50, 36) + e(50, 61, 38, 29, B) + '<path d="M16,68 C22,90 78,90 84,68" fill="none" stroke="' + tone(B, -.2) + '" stroke-width="5" stroke-linecap="round" opacity=".45"/>' + '<g transform="translate(0 17) scale(1 .76)">' + top + '</g>' + hl(30, 44, 7, 2.6, -34, .45); });
  add('honey', 'food', function () { var c = '#ffb81c'; return sd(50, 26) + tl('M62,30 L80,8', TAN, 3.4) + e(82, 7, 5, 6.4, TAN, { w: 1.8 }) + r(26, 34, 48, 56, 12, c) + r(30, 24, 40, 12, 4, '#fff3d0') + r(34, 52, 32, 22, 5, WHT, { w: 2 }) + p('M50,56 l6,3.4 v7 l-6,3.4 l-6,-3.4 v-7 z', c, { w: 1.6 }) + hl(32, 46, 3, 9, 0, .5); });
  add('lollipop', 'food', function () { var c = '#ff5fa2'; return sd(50, 16) + r(47.4, 54, 5.2, 37, 2.4, WHT) + ci(50, 36, 25, c) + ln('M50,36 m0,-17 a17,17 0 1 1 -17,17 a11,11 0 1 1 11,11 a6,6 0 1 1 6,-6', '#fff', 4.4, .85) + hl(38, 22, 7, 3, -30, .5); });
});
