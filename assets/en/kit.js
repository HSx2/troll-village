// The 2D illustration kit of the English learning pages (examples; not yet part of the game).
// Pure string generation, no DOM. Every object is drawn in a box of 100 x 100 units and stands on the ground at y = 92.
// ONE style for everything: rounded forms, one light from the upper left (a gradient light -> own colour -> dark along that line),
// an outline in a dark tone of the object's own colour, one soft highlight, a contact shadow on the ground.
//   EnKit.obj(name)            -> SVG markup of an object (no <svg> around it)
//   EnKit.OBJ                  -> the table of the objects: { name: { draw, group, ... } }
//   EnKit.scene(name, W, H, L) -> the markup of a background for a page of W x H px (L: the layout numbers of the page, see page.js)
//   EnKit.defs()               -> the <defs> that everything drawn so far needs (gradients, clips); put once in the page
var EnKit = (function () {
  'use strict';
  var INK = '#3b2a55', DEEP = '#2a1c45';
  var RED = '#e8413c', ORG = '#ff9a2e', YEL = '#ffd23f', GRN = '#57c24f', DGR = '#2f9a4a', BLU = '#3f8fe8', SKY = '#8fd0ff', PUR = '#8e5cff', PNK = '#ff8fb1',
    BRN = '#a9703f', DBR = '#6e4526', TAN = '#e3a55a', CRM = '#fff1d6', WHT = '#ffffff', GRY = '#b9c2d3', DRK = '#4a4260';

  // ---------- colour ----------
  function hx(h) { h = h.replace('#', ''); var n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function mix(a, b, t) { var A = hx(a), B = hx(b), o = '#', i, v; for (i = 0; i < 3; i++) { v = Math.round(A[i] + (B[i] - A[i]) * t); o += (v < 16 ? '0' : '') + v.toString(16); } return o; }
  function tone(c, k) { return k >= 0 ? mix(c, '#ffffff', k) : mix(c, DEEP, -k); }
  function n1(v) { return Math.round(v * 10) / 10; }

  // ---------- defs: one gradient for a colour, shared by everything on the page ----------
  var DEFS = {};
  function G(c) {
    var id = 'ek' + c.slice(1);
    if (!DEFS[id]) DEFS[id] = '<linearGradient id="' + id + '" x1=".12" y1="0" x2=".88" y2="1"><stop offset="0" stop-color="' + tone(c, .3) + '"/><stop offset=".5" stop-color="' + c + '"/><stop offset="1" stop-color="' + tone(c, -.22) + '"/></linearGradient>';
    return 'url(#' + id + ')';
  }
  function def(id, markup) { DEFS[id] = markup; return id; }
  function defs() { var s = '', k; for (k in DEFS) s += DEFS[k]; return '<defs>' + s + '</defs>'; }
  function ol(c) { return tone(c, c === WHT || c === CRM ? -.48 : -.45); }

  // ---------- the primitives (o: f a flat fill in place of the gradient, s the colour of the outline, w its width, n no outline) ----------
  function st(c, o) { o = o || {}; return ' fill="' + (o.f || G(c)) + '"' + (o.n ? '' : ' stroke="' + (o.s || ol(c)) + '" stroke-width="' + (o.w || 2.4) + '" stroke-linejoin="round" stroke-linecap="round"') + (o.op ? ' opacity="' + o.op + '"' : '') + (o.t ? ' transform="' + o.t + '"' : ''); }
  function p(d, c, o) { return '<path d="' + d + '"' + st(c, o) + '/>'; }
  function e(cx, cy, rx, ry, c, o) { return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '"' + st(c, o) + '/>'; }
  function ci(cx, cy, r, c, o) { return '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '"' + st(c, o) + '/>'; }
  function r(x, y, w, h, rad, c, o) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + rad + '"' + st(c, o) + '/>'; }
  function ln(d, c, w, op) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + (w || 2.4) + '" stroke-linecap="round" stroke-linejoin="round"' + (op ? ' opacity="' + op + '"' : '') + '/>'; }
  function hl(cx, cy, rx, ry, rot, op) { return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="#fff" opacity="' + (op || .5) + '"' + (rot ? ' transform="rotate(' + rot + ' ' + cx + ' ' + cy + ')"' : '') + '/>'; }
  function sd(cx, rx, cy, ry) { return '<ellipse cx="' + cx + '" cy="' + (cy || 92) + '" rx="' + rx + '" ry="' + (ry || Math.max(3, rx * .16)) + '" fill="' + DEEP + '" opacity=".2"/>'; }
  function ey(x, y, rad) { rad = rad || 2.6; return '<circle cx="' + x + '" cy="' + y + '" r="' + rad + '" fill="' + INK + '"/><circle cx="' + n1(x - rad * .35) + '" cy="' + n1(y - rad * .4) + '" r="' + n1(rad * .36) + '" fill="#fff"/>'; }
  function bl(x, y, rad) { return '<ellipse cx="' + x + '" cy="' + y + '" rx="' + rad + '" ry="' + n1(rad * .7) + '" fill="#ff5d8f" opacity=".38"/>'; }
  function sm(x, y, w, c) { return ln('M' + (x - w) + ',' + y + ' q' + w + ',' + n1(w * .9) + ' ' + (2 * w) + ',0', c || INK, 2.2); }
  // a cloud of circles with ONE outline around all of them (the outlined circles first, the plain ones over them)
  function puff(list, c, o) { var a = '', b = '', i, q; for (i = 0; i < list.length; i++) { q = list[i]; a += '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="' + q[2] + '" fill="' + c + '" stroke="' + ((o && o.s) || ol(c)) + '" stroke-width="4.8"/>'; b += '<circle cx="' + q[0] + '" cy="' + q[1] + '" r="' + q[2] + '" fill="' + c + '"/>'; } return a + b; }

  var O = {};
  function add(name, group, draw, more) { var x = more || {}; x.draw = draw; x.group = group; O[name] = x; }

  // =====================================================================================================================
  // ANIMALS
  // =====================================================================================================================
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

  // =====================================================================================================================
  // FOOD
  // =====================================================================================================================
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
  add('broccoli', 'food', function () {
    return sd(50, 24) + p('M42,56 L58,56 L62,86 Q62,90 56,90 L44,90 Q38,90 38,86 Z', '#a8dd78') + p('M42,62 L30,52 L36,48 L46,58 Z', '#a8dd78', { w: 2 }) + p('M58,62 L70,52 L64,48 L54,58 Z', '#a8dd78', { w: 2 }) +
      puff([[32, 42, 12], [50, 34, 14], [68, 42, 12], [42, 50, 10], [59, 50, 10], [40, 30, 9], [60, 30, 9]], DGR) + '<g fill="' + tone(DGR, .3) + '" opacity=".75"><circle cx="44" cy="28" r="4"/><circle cx="30" cy="38" r="3.4"/><circle cx="58" cy="30" r="3"/></g>';
  });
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

  // =====================================================================================================================
  // PEOPLE (the family): one figure from parameters
  // =====================================================================================================================
  // q: H the height in units, skin, hair, kind (short | long | bun | pig | curly | side | baby), top, dress (1: a dress), legs, shoes, glasses, mo (a moustache)
  function person(q) {
    var H = q.H || 82, top = 92 - H, hr = q.hr || 15, hy = top + hr + 2, ty = hy + hr - 3, by = q.dress ? 92 - 16 : ty + (88 - ty) * .56, s = sd(50, 20), hw = q.dress ? 19 : 14.5, S = q.skin || '#ffd3ae', HC = q.hair || DBR, T = q.top || BLU, Lc = q.legs || '#4a5a8a';
    if (q.kind === 'long') s += p('M' + (50 - hr - 3) + ',' + hy + ' C' + (50 - hr - 6) + ',' + (hy + 26) + ' ' + (50 - hr) + ',' + (hy + 30) + ' 50,' + (hy + 30) + ' C' + (50 + hr) + ',' + (hy + 30) + ' ' + (50 + hr + 6) + ',' + (hy + 26) + ' ' + (50 + hr + 3) + ',' + hy + ' Z', HC);
    // legs and shoes
    s += r(40.5, n1(by - 3), 8, n1(90 - by), 3.6, q.dress || q.bare ? S : Lc) + r(51.5, n1(by - 3), 8, n1(90 - by), 3.6, q.dress || q.bare ? S : Lc);
    s += e(43, 89.5, 7, 3.6, q.shoes || DRK) + e(57, 89.5, 7, 3.6, q.shoes || DRK);
    // arms, then the body over the shoulders
    s += p('M' + (50 - 12) + ',' + (ty + 5) + ' C' + (50 - 20) + ',' + (ty + 8) + ' ' + (50 - 22) + ',' + (ty + 20) + ' ' + (50 - 20) + ',' + (ty + 26), T, { f: 'none', s: ol(T), w: 9.4 }) + ln('M' + (50 - 12) + ',' + (ty + 5) + ' C' + (50 - 20) + ',' + (ty + 8) + ' ' + (50 - 22) + ',' + (ty + 20) + ' ' + (50 - 20) + ',' + (ty + 26), T, 5.4);
    s += p('M' + (50 + 12) + ',' + (ty + 5) + ' C' + (50 + 20) + ',' + (ty + 8) + ' ' + (50 + 22) + ',' + (ty + 20) + ' ' + (50 + 20) + ',' + (ty + 26), T, { f: 'none', s: ol(T), w: 9.4 }) + ln('M' + (50 + 12) + ',' + (ty + 5) + ' C' + (50 + 20) + ',' + (ty + 8) + ' ' + (50 + 22) + ',' + (ty + 20) + ' ' + (50 + 20) + ',' + (ty + 26), tone(T, -.12), 5.4);
    s += ci(50 - 20, n1(ty + 28), 4, S, { w: 2 }) + ci(50 + 20, n1(ty + 28), 4, S, { w: 2 });
    s += p('M' + (50 - 12) + ',' + (ty + 2) + ' Q50,' + (ty - 3) + ' ' + (50 + 12) + ',' + (ty + 2) + ' L' + (50 + hw) + ',' + n1(by) + ' Q50,' + n1(by + 4) + ' ' + (50 - hw) + ',' + n1(by) + ' Z', T);
    if (q.deco) s += q.deco(ty, by);
    // the head
    s += ci(50 - hr + .5, hy + 2, 3.6, S, { w: 2 }) + ci(50 + hr - .5, hy + 2, 3.6, S, { w: 2 }) + ci(50, hy, hr, S);
    var cap = 'M' + (50 - hr - .6) + ',' + (hy + 1) + ' C' + (50 - hr - 2) + ',' + (hy - hr - 6) + ' ' + (50 + hr + 2) + ',' + (hy - hr - 6) + ' ' + (50 + hr + .6) + ',' + (hy + 1) + ' C' + (50 + hr - 5) + ',' + (hy - 9) + ' ' + (50 + 4) + ',' + (hy - 10) + ' ' + (50 - 2) + ',' + (hy - 8) + ' C' + (50 - 8) + ',' + (hy - 6) + ' ' + (50 - hr + 2) + ',' + (hy - 5) + ' ' + (50 - hr - .6) + ',' + (hy + 1) + ' Z';
    if (q.kind === 'bun') s += ci(50, hy - hr - 4, 7, HC);
    if (q.kind === 'pig') s += ci(50 - hr - 3, hy - 4, 6.4, HC) + ci(50 + hr + 3, hy - 4, 6.4, HC) + ci(50 - hr + 2, hy - 6, 2.2, RED, { f: RED, n: 1 }) + ci(50 + hr - 2, hy - 6, 2.2, RED, { f: RED, n: 1 });
    if (q.kind === 'curly') s += puff([[50 - 12, hy - 9, 7], [50 - 4, hy - 14, 7.6], [50 + 6, hy - 14, 7.6], [50 + 13, hy - 8, 7], [50 - 15, hy - 1, 5], [50 + 16, hy, 5]], HC);
    else if (q.kind === 'side') s += p('M' + (50 - hr - 1) + ',' + (hy + 3) + ' q-3,-12 5,-14 q-1,8 -1,14 z', HC, { w: 2 }) + p('M' + (50 + hr + 1) + ',' + (hy + 3) + ' q3,-12 -5,-14 q1,8 1,14 z', HC, { w: 2 });
    else if (q.kind === 'baby') s += ln('M50,' + (hy - hr) + ' q-6,-7 1,-9 q5,0 3,5', HC, 2.6);
    else s += p(cap, HC);
    s += ey(50 - 6, hy + 1, 2.4) + ey(50 + 6, hy + 1, 2.4) + bl(50 - 10, hy + 6.5, 3.2) + bl(50 + 10, hy + 6.5, 3.2) + (q.mo ? p('M' + (50 - 7) + ',' + (hy + 7) + ' q7,-4 14,0 q-7,4 -14,0 z', HC, { w: 1.4 }) : sm(50, hy + 7, 3.6));
    if (q.nose) s += ln('M50.6,' + (hy + 1.6) + ' q2.6,3 -.6,4.2', tone(S, -.34), 1.5);
    if (q.glasses) s += '<g fill="#fff" fill-opacity=".35" stroke="' + INK + '" stroke-width="1.8"><circle cx="44" cy="' + (hy + 1) + '" r="5"/><circle cx="56" cy="' + (hy + 1) + '" r="5"/></g>' + ln('M49,' + (hy + 1) + ' h2', INK, 1.8);
    return s + hl(50 - 6, hy - 8, 4, 2, -20, .4);
  }
  var FAM = {
    mother: { H: 80, kind: 'long', hair: '#7a3f22', top: '#ff7aa8', dress: 1, shoes: '#c93a6c' },
    father: { H: 86, kind: 'short', hair: '#3f2d24', top: '#3f8fe8', legs: '#3e4a78', mo: 0 },
    sister: { H: 62, kind: 'pig', hair: '#7a3f22', top: '#ffd23f', dress: 1, shoes: RED },
    brother: { H: 64, kind: 'short', hair: '#3f2d24', top: GRN, legs: '#3f8fe8', bare: 0, shoes: '#ffffff' },
    grandmother: { H: 76, kind: 'bun', hair: '#d9dbe6', top: PUR, dress: 1, glasses: 1, shoes: '#6a4fb0' },
    grandfather: { H: 80, kind: 'side', hair: '#d9dbe6', top: '#e9785c', legs: '#6e5a4a', glasses: 1, mo: 1 },
    girl: { H: 66, kind: 'long', hair: '#3f2d24', top: '#ff7aa8', dress: 1, shoes: PUR },
    boy: { H: 66, kind: 'curly', hair: '#a9703f', top: ORG, legs: '#3f8fe8' }
  };
  Object.keys(FAM).forEach(function (k) { add(k, 'family', function () { return person(FAM[k]); }); });
  add('baby', 'family', function () {
    var S = '#ffd3ae', C = '#8fd0ff', s = sd(50, 24);
    s += e(34, 86, 8, 5, S, { w: 2 }) + e(66, 86, 8, 5, S, { w: 2 }) + p('M30,84 C26,66 36,58 50,58 C64,58 74,66 70,84 Q50,94 30,84 Z', C) + ci(30, 72, 4.6, S, { w: 2 }) + ci(70, 72, 4.6, S, { w: 2 });
    s += ci(33.5, 44, 4, S, { w: 2 }) + ci(66.5, 44, 4, S, { w: 2 }) + ci(50, 42, 17.5, S) + ln('M50,25 q-7,-8 1,-10 q6,0 3,6', DBR, 2.8) + ey(43, 42, 2.6) + ey(57, 42, 2.6) + bl(38, 48.5, 3.6) + bl(62, 48.5, 3.6);
    return s + ci(50, 50.5, 4.4, YEL, { w: 1.8 }) + ci(50, 50.5, 1.6, WHT, { f: '#fff', n: 1 }) + hl(43, 32, 5, 2.4, -20, .45);
  });

  // =====================================================================================================================
  // THINGS OF THE ROOM
  // =====================================================================================================================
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
  add('chair', 'room', function () {
    var C = '#d98f45', D = tone(C, -.22);
    return sd(50, 28) + r(31, 58, 6, 30, 3, D, { f: D }) + r(63, 58, 6, 30, 3, D, { f: D }) + r(25, 14, 7, 46, 3.4, C) + r(68, 14, 7, 46, 3.4, C) + r(28, 18, 44, 11, 4, C) + r(28, 34, 44, 9, 4, C) + r(20, 52, 60, 11, 5, C) + r(22, 60, 7.5, 31, 3.4, C) + r(70.5, 60, 7.5, 31, 3.4, C) + hl(40, 55.5, 14, 1.8, 0, .5);
  }, { on: [50, 53], under: [50, 91], w: 1.5 });
  add('table', 'room', function () {
    var C = '#e0994c', D = tone(C, -.24);
    return sd(50, 46, 92, 6) + r(22, 48, 6, 38, 3, D, { f: D }) + r(72, 48, 6, 38, 3, D, { f: D }) + r(10, 46, 80, 9, 3, D, { f: tone(C, -.12) }) + r(9, 46, 8.5, 45, 4, C) + r(82.5, 46, 8.5, 45, 4, C) + r(2, 34, 96, 13, 6.5, C) + hl(40, 38.6, 30, 1.8, 0, .5);
  }, { on: [50, 35], under: [50, 91], next: [124, 91], w: 2.1 });
  function boxBack() { var C = '#d9a066'; return sd(50, 38, 92, 5) + p('M16,50 L26,34 L74,34 L84,50 Z', tone(C, -.3), { f: tone(C, -.34) }) + p('M16,50 L26,34 L8,26 L2,42 Z', C) + p('M84,50 L74,34 L92,26 L98,42 Z', C); }
  function boxFront() { var C = '#d9a066'; return r(16, 50, 68, 40, 4, C) + r(44, 50, 12, 14, 0, '#f3d9a8', { f: '#f3d9a8', n: 1 }) + ln('M16,51 h68', ol(C), 2.4) + r(24, 68, 16, 12, 2, WHT, { f: '#fff', s: ol(C), w: 1.6 }) + ln('M27,72 h10 M27,76 h6', ol(C), 1.4) + hl(30, 56, 10, 1.8, 0, .45); }
  add('box', 'room', function () { return boxBack() + boxFront(); }, { back: boxBack, front: boxFront, 'in': [50, 76], next: [-26, 91], on: null, w: 1.45 });
  add('bed', 'room', function () {
    var C = '#d98f45';
    return sd(50, 46, 92, 5) + r(4, 30, 9, 60, 4, C) + r(88, 52, 8, 38, 4, C) + r(10, 60, 82, 20, 6, WHT) + e(26, 58, 13, 6.5, WHT) + p('M40,56 L92,56 L92,80 L40,80 Q36,68 40,56 Z', BLU) + ln('M46,62 h40', '#fff', 2.4, .5) + r(10, 78, 82, 6, 2, tone(C, -.15), { f: tone(C, -.15) });
  }, { on: [62, 58], under: [50, 91], w: 2 });
  add('shelf', 'room', function () { var C = '#e0994c'; return p('M16,62 L16,76 L28,62 Z', tone(C, -.2)) + p('M84,62 L84,76 L72,62 Z', tone(C, -.2)) + r(2, 54, 96, 9, 4.5, C) + hl(40, 57, 28, 1.5, 0, .5); }, { on: [50, 55], w: 1.5, wall: 1 });

  // =====================================================================================================================
  // CLOTHES (winter and summer)
  // =====================================================================================================================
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

  // =====================================================================================================================
  // PLANTS, THINGS TO HAVE
  // =====================================================================================================================
  add('tree', 'plants', function () {
    return sd(50, 26) + p('M43,58 L57,58 L60,90 L40,90 Z', BRN) + puff([[34, 44, 17], [66, 44, 17], [50, 28, 19], [50, 50, 16]], GRN) + '<g fill="' + tone(GRN, .32) + '" opacity=".8"><circle cx="42" cy="24" r="6"/><circle cx="28" cy="40" r="4.6"/></g>' + ci(62, 38, 4.4, RED, { w: 1.6 }) + ci(40, 50, 4.4, RED, { w: 1.6 }) + ci(54, 20, 4, RED, { w: 1.6 });
  });
  add('flower', 'plants', function () {
    var s = sd(50, 16) + ln('M50,50 V90', DGR, 4.4) + p('M50,74 C36,74 30,64 30,60 C42,58 50,66 50,74 Z', GRN, { w: 2 }) + p('M50,80 C64,80 70,70 70,66 C58,64 50,72 50,80 Z', GRN, { w: 2 }), i, a;
    for (i = 0; i < 6; i++) { a = i * Math.PI / 3; s += ci(n1(50 + Math.cos(a) * 15), n1(34 + Math.sin(a) * 15), 10, PNK); }
    return s + ci(50, 34, 10, YEL) + hl(46, 30, 3.4, 2, -20, .7);
  });
  add('cactus', 'plants', function () {
    return sd(50, 22) + p('M30,62 C22,62 22,44 28,44 C34,44 34,54 40,56 L40,64 Z', GRN) + p('M70,54 C78,54 78,36 72,36 C66,36 66,46 60,48 L60,56 Z', GRN) + r(38, 16, 24, 62, 12, GRN) + ln('M46,26 v40 M54,26 v40', tone(GRN, -.25), 1.6, .7) + ci(50, 15, 5.4, PNK, { w: 1.8 }) + p('M30,70 L70,70 L66,90 L34,90 Z', '#e0794a') + r(27, 64, 46, 9, 4, '#e0794a') + hl(44, 30, 2.4, 9, 0, .45);
  });
  add('mushroom', 'plants', function () {
    return sd(50, 24) + p('M40,54 L60,54 L64,86 Q50,92 36,86 Z', CRM) + p('M10,56 C10,18 90,18 90,56 Q50,66 10,56 Z', RED) + ci(34, 36, 6, WHT, { f: '#fff', n: 1 }) + ci(56, 30, 7, WHT, { f: '#fff', n: 1 }) + ci(72, 46, 5, WHT, { f: '#fff', n: 1 }) + ci(48, 50, 4, WHT, { f: '#fff', n: 1 }) + ci(22, 50, 3.6, WHT, { f: '#fff', n: 1 }) + ey(45, 70, 2) + ey(55, 70, 2) + sm(50, 75, 3);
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

  // =====================================================================================================================
  // SMALL SIGNS (in a box of 24 x 24 around 0,0)
  // =====================================================================================================================
  var SIGN = {
    speaker: function () { return '<circle r="11" fill="#1e6fe0" stroke="#fff" stroke-width="2.2"/><path d="M-5.4,-2.6 h3.6 l4.6,-3.8 v12.8 l-4.6,-3.8 h-3.6 z" fill="#fff"/><path d="M4.6,-3.4 q3.4,3.4 0,6.8" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>'; },
    heart: function () { return '<circle r="11" fill="#fff" stroke="#e8413c" stroke-width="2.2"/><path d="M0,6 C-9,0 -6,-7 0,-2.6 C6,-7 9,0 0,6 Z" fill="#e8413c"/>'; },
    no: function () { return '<circle r="11" fill="#fff" stroke="#8a84a0" stroke-width="2.2"/><path d="M-5,-5 L5,5 M5,-5 L-5,5" stroke="#8a84a0" stroke-width="3" stroke-linecap="round"/>'; },
    star: function () { return '<path d="M0,-12 l3.6,7.4 l8.1,1.1 l-5.9,5.7 l1.4,8.1 l-7.2,-3.9 l-7.2,3.9 l1.4,-8.1 l-5.9,-5.7 l8.1,-1.1 z" fill="#ffd23f" stroke="#c98a00" stroke-width="1.8" stroke-linejoin="round"/>'; },
    check: function () { return '<circle r="9" fill="#3ec46d" stroke="#fff" stroke-width="2"/><path d="M-4,0 l3,3 l5,-6" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'; }
  };

  // =====================================================================================================================
  // SCENES: a background for a page of W x H px. L: { hor: the y of the horizon, lane: the y the troll walks on, laneH }
  // Nothing of a scene that matters stands inside the zone of the objects; the far things sit on the horizon, at the edges.
  // =====================================================================================================================
  function lg(id, a, b) { DEFS[id] = '<linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient>'; return 'url(#' + id + ')'; }
  function cloud(x, y, k) { return '<g fill="#fff" opacity=".95" transform="translate(' + x + ' ' + y + ') scale(' + k + ')"><ellipse cx="0" cy="0" rx="30" ry="12"/><ellipse cx="-8" cy="-9" rx="16" ry="11"/><ellipse cx="12" cy="-6" rx="14" ry="9"/></g>'; }
  function use(name, x, base, size) { var k = size / 100; return '<g transform="translate(' + n1(x - 50 * k) + ' ' + n1(base - 92 * k) + ') scale(' + n1(k * 100) / 100 + ')">' + O[name].draw() + '</g>'; }
  function tuft(x, y, c) { return '<path d="M' + x + ',' + y + ' q-3,-10 -7,-12 q6,2 7,8 q0,-10 2,-15 q2,6 1,15 q3,-8 8,-10 q-5,5 -6,14 z" fill="' + c + '"/>'; }
  function sky(W, H, L, top, bot) { return '<rect width="' + W + '" height="' + H + '" fill="' + lg('eksky' + top.slice(1), top, bot) + '"/>'; }
  function path(W, L, a, b) { var y = L.lane, h = L.laneH; return '<path d="M0,' + (y - h * .55) + ' Q' + W / 2 + ',' + (y - h * .9) + ' ' + W + ',' + (y - h * .55) + ' L' + W + ',' + (y + h * .5) + ' Q' + W / 2 + ',' + (y + h * .2) + ' 0,' + (y + h * .5) + ' Z" fill="' + lg('ekpath' + a.slice(1), a, b) + '"/>'; }
  var SCN = {};
  // a meadow: o.build 'barn' | 'house' | none, o.pond, o.fence
  SCN.meadow = function (W, H, L, o) {
    o = o || {}; var hz = L.hor, s = sky(W, H, L, '#69c4ff', '#d8f3ff');
    s += '<circle cx="' + n1(W * .72) + '" cy="' + n1(hz * .52) + '" r="42" fill="#ffe27a" opacity=".35"/><circle cx="' + n1(W * .72) + '" cy="' + n1(hz * .52) + '" r="28" fill="#ffd23f"/>' + cloud(W * .46, hz * .5, .8) + cloud(W * .93, hz * .44, .6);
    s += '<path d="M0,' + (hz + 6) + ' Q' + W * .25 + ',' + (hz - 46) + ' ' + W * .55 + ',' + (hz - 6) + ' Q' + W * .8 + ',' + (hz - 40) + ' ' + W + ',' + (hz - 8) + ' V' + H + ' H0 Z" fill="' + lg('ekhill', '#b9ee86', '#86d662') + '"/>';
    if (o.build === 'barn') s += use('barn', W * .18, hz + 4, Math.min(140, W * .36));
    if (o.build === 'house') s += use('house', W * .2, hz + 6, Math.min(140, W * .36));
    s += use('tree', W * .9, hz + 2, Math.min(96, W * .25));
    s += '<path d="M0,' + (hz + 18) + ' Q' + W / 2 + ',' + (hz - 8) + ' ' + W + ',' + (hz + 18) + ' V' + H + ' H0 Z" fill="' + lg('ekgrass', '#9ae56c', '#55ba4b') + '"/>';
    if (o.fence) { var fx, fy = hz + 16, f0 = o.build ? W * .36 : 0; s += '<g fill="#fff" stroke="#b9b2c8" stroke-width="1.6" stroke-linejoin="round"><rect x="' + n1(f0) + '" y="' + (fy - 19) + '" width="' + W + '" height="5" rx="2"/><rect x="' + n1(f0) + '" y="' + (fy - 9) + '" width="' + W + '" height="5" rx="2"/>'; for (fx = f0 + 8; fx < W; fx += 23) s += '<path d="M' + n1(fx) + ',' + fy + ' v-24 l5,-6 l5,6 v24 z"/>'; s += '</g>'; }
    s += path(W, L, '#f6dfa6', '#e6c27c');
    s += tuft(W * .08, L.lane - L.laneH * .7, '#3fa846') + tuft(W * .94, L.lane - L.laneH * .62, '#3fa846') + tuft(W * .5, L.lane + L.laneH * 1.15, '#3fa846') + tuft(W * .16, L.lane + L.laneH * 1.3, '#3fa846') + tuft(W * .82, L.lane + L.laneH * 1.2, '#3fa846');
    return s;
  };
  // a picnic in the meadow: a big checked blanket under the zone of the objects
  SCN.picnic = function (W, H, L) {
    var hz = L.hor, s = SCN.meadow(W, H, L, {}), x0 = W * .04, x1 = W * .96, y0 = L.z0 + (L.z1 - L.z0) * .22, y1 = L.z1 + 8, i, n = 8, w = (x1 - x0) / n;
    DEFS.ekblk = '<clipPath id="ekblk"><rect x="' + n1(x0) + '" y="' + n1(y0) + '" width="' + n1(x1 - x0) + '" height="' + n1(y1 - y0) + '" rx="22"/></clipPath>';
    function box(more) { return '<rect x="' + n1(x0) + '" y="' + n1(y0) + '" width="' + n1(x1 - x0) + '" height="' + n1(y1 - y0) + '" rx="22" ' + more + '/>'; }
    s += '<rect x="' + n1(x0 + 4) + '" y="' + n1(y0 + 7) + '" width="' + n1(x1 - x0) + '" height="' + n1(y1 - y0) + '" rx="22" fill="' + DEEP + '" opacity=".16"/>' + box('fill="#fffaf2"') + '<g clip-path="url(#ekblk)" fill="#ff6b6b" opacity=".34">';
    for (i = 0; i < n; i += 2) s += '<rect x="' + n1(x0 + i * w) + '" y="' + n1(y0) + '" width="' + n1(w) + '" height="' + n1(y1 - y0) + '"/>';
    for (i = 1; i * w < y1 - y0; i += 2) s += '<rect x="' + n1(x0) + '" y="' + n1(y0 + i * w) + '" width="' + n1(x1 - x0) + '" height="' + n1(w) + '"/>';
    return s + '</g>' + box('fill="none" stroke="#e86a6a" stroke-width="3"') + '<rect x="' + n1(x0 + 7) + '" y="' + n1(y0 + 7) + '" width="' + n1(x1 - x0 - 14) + '" height="' + n1(y1 - y0 - 14) + '" rx="16" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="6 7" opacity=".9"/>';
  };
  // a room: the wall, a window, the floor, a rug under the zone of the objects
  SCN.room = function (W, H, L, o) {
    o = o || {}; var hz = L.hor + 26, s = '<rect width="' + W + '" height="' + H + '" fill="' + lg('ekwall', o.wall || '#ffe9c4', o.wall2 || '#ffd89c') + '"/>', x, wx = W * .62, wy = Math.max(L.top + 4, hz * .28), ww = Math.min(120, W * .3), wh = Math.min(100, hz * .5);
    for (x = 30; x < W; x += 60) s += '<path d="M' + x + ',0 V' + hz + '" stroke="#fff" stroke-width="10" opacity=".22"/>';
    if (!o.nowin) s += '<rect x="' + n1(wx) + '" y="' + n1(wy) + '" width="' + ww + '" height="' + n1(wh) + '" rx="12" fill="#fff" stroke="#e2b877" stroke-width="3"/><rect x="' + n1(wx + 8) + '" y="' + n1(wy + 8) + '" width="' + (ww - 16) + '" height="' + n1(wh - 16) + '" rx="7" fill="' + lg('ekwsky', '#7fd0ff', '#dff5ff') + '"/><path d="M' + n1(wx + ww / 2) + ',' + n1(wy + 8) + ' v' + n1(wh - 16) + ' M' + n1(wx + 8) + ',' + n1(wy + wh / 2) + ' h' + (ww - 16) + '" stroke="#fff" stroke-width="6"/>' + cloud(wx + ww * .32, wy + wh * .36, .32);
    s += '<rect y="' + hz + '" width="' + W + '" height="' + (H - hz) + '" fill="' + lg('ekfloor', '#d79a5e', '#b5743c') + '"/><rect y="' + hz + '" width="' + W + '" height="9" fill="#fff3dc"/><rect y="' + (hz + 9) + '" width="' + W + '" height="4" fill="' + DEEP + '" opacity=".12"/>';
    for (x = -40; x < W; x += 90) s += '<path d="M' + x + ',' + (hz + 13) + ' l-30,' + (H - hz) + '" stroke="' + DEEP + '" stroke-width="2" opacity=".1"/>';
    if (!o.norug) s += '<ellipse cx="' + W / 2 + '" cy="' + n1(L.z1 - 2) + '" rx="' + n1(W * .46) + '" ry="' + n1(Math.min(46, (L.z1 - hz) * .34)) + '" fill="' + lg('ekrug', '#ff9dc6', '#e9609f') + '"/><ellipse cx="' + W / 2 + '" cy="' + n1(L.z1 - 2) + '" rx="' + n1(W * .4) + '" ry="' + n1(Math.min(46, (L.z1 - hz) * .34) * .74) + '" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="1 10" stroke-linecap="round" opacity=".85"/>';
    return s + path(W, L, '#f3c88e', '#e0ab6a');
  };
  // two seasons side by side: snow to the left, a beach to the right
  SCN.seasons = function (W, H, L) {
    var hz = L.hor, m = W / 2, s = '<rect width="' + m + '" height="' + H + '" fill="' + lg('ekwin', '#9fb9e6', '#e3ecfb') + '"/><rect x="' + m + '" width="' + m + '" height="' + H + '" fill="' + lg('eksum', '#5cc3ff', '#d9f4ff') + '"/>', i;
    s += '<circle cx="' + (W - 54) + '" cy="' + n1(hz * .5) + '" r="42" fill="#ffe27a" opacity=".4"/><circle cx="' + (W - 54) + '" cy="' + n1(hz * .5) + '" r="28" fill="#ffd23f"/>' + cloud(m * .5, hz * .52, .9);
    for (i = 0; i < 16; i++) s += '<circle cx="' + n1((i * 53 + 17) % m) + '" cy="' + n1(L.top + (i * 97) % Math.max(40, L.z1 - L.top)) + '" r="' + (2.2 + i % 3) + '" fill="#fff" opacity=".9"/>';
    s += '<path d="M0,' + (hz + 10) + ' Q' + m * .5 + ',' + (hz - 26) + ' ' + m + ',' + (hz + 8) + ' V' + H + ' H0 Z" fill="' + lg('eksnow', '#ffffff', '#d5e2f6') + '"/>';
    s += '<path d="M' + m + ',' + (hz - 4) + ' H' + W + ' V' + (hz + 40) + ' H' + m + ' Z" fill="' + lg('eksea', '#3fa9ea', '#7fd4f5') + '"/><path d="M' + m + ',' + (hz + 30) + ' q' + m * .25 + ',-14 ' + m * .5 + ',0 t' + m * .5 + ',0 V' + H + ' H' + m + ' Z" fill="' + lg('eksand', '#ffe9ad', '#f3cd7c') + '"/>';
    s += '<path d="M' + m + ',' + L.top + ' V' + (L.lane - L.laneH) + '" stroke="#fff" stroke-width="4" stroke-dasharray="2 12" stroke-linecap="round" opacity=".9"/>';
    return s + path(W, L, '#f1e6d2', '#dcc8a6');
  };
  // far things of the scenes (not objects to learn, so they are not in the object sheet's count of words)
  add('barn', 'scene', function () {
    return p('M14,52 L50,22 L86,52 V92 H14 Z', '#e8553f') + p('M8,54 L50,16 L92,54', WHT, { f: 'none', s: '#fff', w: 7 }) + ln('M8,54 L50,16 L92,54', '#c9c2d6', 1.2) + r(38, 60, 24, 32, 2, '#9c2f25') + ln('M38,60 L62,92 M62,60 L38,92', '#fff', 3) + ci(50, 40, 6.5, WHT, { w: 2 });
  });
  add('house', 'scene', function () {
    return r(18, 48, 64, 44, 3, '#fff0d0') + p('M10,50 L50,18 L90,50 Z', '#e8553f') + r(44, 64, 14, 28, 3, '#8a5a34') + ci(54.5, 79, 1.4, YEL, { f: YEL, n: 1 }) + r(24, 58, 14, 14, 2, SKY) + r(64, 58, 14, 14, 2, SKY) + ln('M31,58 v14 M24,65 h14 M71,58 v14 M64,65 h14', '#fff', 2) + r(62, 22, 9, 16, 1, '#c96a4a');
  });

  function obj(name) { return O[name] ? O[name].draw() : ''; }
  function scene(name, W, H, L, o) { return (SCN[name] || SCN.meadow)(W, H, L, o); }
  function nodes(svg) { return (svg.match(/<[a-zA-Z]/g) || []).length; }
  return { OBJ: O, obj: obj, use: use, scene: scene, SCN: SCN, SIGN: SIGN, defs: defs, tone: tone, nodes: nodes, person: person, FAM: FAM, INK: INK };
})();
if (typeof module !== 'undefined') module.exports = EnKit;
