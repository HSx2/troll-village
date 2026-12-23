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
  var FILE = 'core';
  function add(name, group, draw, more) { var x = more || {}; x.draw = draw; x.group = group; x.file = FILE; O[name] = x; }
  // a few helpers shared by the files of the kit
  function g(markup, tx, ty, k, rot) { return '<g transform="translate(' + tx + ' ' + ty + ')' + (rot ? ' rotate(' + rot + ')' : '') + (k && k !== 1 ? ' scale(' + k + ')' : '') + '">' + markup + '</g>'; }
  function wheel(x, y, rad, c) { return ci(x, y, rad, DRK) + ci(x, y, n1(rad * .48), c || GRY, { w: 1.6 }) + '<circle cx="' + n1(x - rad * .3) + '" cy="' + n1(y - rad * .34) + '" r="' + n1(rad * .16) + '" fill="#fff" opacity=".5"/>'; }
  function face(x, y, k, mouth) { k = k || 1; return ey(x - 6 * k, y, 2.4 * k) + ey(x + 6 * k, y, 2.4 * k) + bl(x - 10 * k, y + 5.5 * k, 3.2 * k) + bl(x + 10 * k, y + 5.5 * k, 3.2 * k) + (mouth === 0 ? '' : sm(x, y + 6 * k, 3.6 * k)); }
  function tl(d, c, w) { return ln(d, ol(c), w + 3.4) + ln(d, c, w); } // a thick line with an outline: a tail, an arm, a neck
  function leaf(x, y, rot, len, c) { len = len || 20; return '<g transform="translate(' + x + ' ' + y + ') rotate(' + (rot || 0) + ')">' + p('M0,0 C' + n1(len * .3) + ',' + n1(-len * .5) + ' ' + n1(len * .8) + ',' + n1(-len * .4) + ' ' + len + ',0 C' + n1(len * .8) + ',' + n1(len * .4) + ' ' + n1(len * .3) + ',' + n1(len * .5) + ' 0,0 Z', c || GRN, { w: 2 }) + '</g>'; }
  // the names of the colours a coloured object can take ('balloon:red')
  var COL = { red: RED, blue: BLU, yellow: YEL, green: GRN, orange: ORG, purple: PUR, pink: PNK, black: '#3a3448', white: '#ffffff', brown: BRN, grey: GRY };
  var T = { add: add, p: p, e: e, ci: ci, r: r, ln: ln, hl: hl, sd: sd, ey: ey, bl: bl, sm: sm, puff: puff, tone: tone, ol: ol, G: G, def: def, n1: n1, g: g, wheel: wheel, face: face, leaf: leaf, tl: tl, COL: COL,
    C: { INK: INK, DEEP: DEEP, RED: RED, ORG: ORG, YEL: YEL, GRN: GRN, DGR: DGR, BLU: BLU, SKY: SKY, PUR: PUR, PNK: PNK, BRN: BRN, DBR: DBR, TAN: TAN, CRM: CRM, WHT: WHT, GRY: GRY, DRK: DRK } };
  var LOADED = {};
  function ext(file, f) { var was = FILE; FILE = file; LOADED[file] = 1; f(T); FILE = was; }
  // 'name' or 'name:argument' (a colour, a number, a pose) -> the markup of the object
  function draw(name) { var i = name.indexOf(':'), o = O[i < 0 ? name : name.slice(0, i)]; return o ? o.draw(i < 0 ? undefined : name.slice(i + 1)) : ''; }
  function meta(name) { var i = name.indexOf(':'); return O[i < 0 ? name : name.slice(0, i)]; }

  add('tree', 'plants', function () {
    return sd(50, 26) + p('M43,58 L57,58 L60,90 L40,90 Z', BRN) + puff([[34, 44, 17], [66, 44, 17], [50, 28, 19], [50, 50, 16]], GRN) + '<g fill="' + tone(GRN, .32) + '" opacity=".8"><circle cx="42" cy="24" r="6"/><circle cx="28" cy="40" r="4.6"/></g>' + ci(62, 38, 4.4, RED, { w: 1.6 }) + ci(40, 50, 4.4, RED, { w: 1.6 }) + ci(54, 20, 4, RED, { w: 1.6 });
  }, { hi: 9, air: 1, x0: 20, x1: 80, hide: [42, 58], w: 1.5 });
  // =====================================================================================================================
  // SMALL SIGNS (in a box of 24 x 24 around 0,0)
  // =====================================================================================================================
  function REL(x, y, k) { // k: 0 on, 1 under, 2 in, 3 next to, 4 over, 5 behind
    var ball = '<circle cx="' + x + '" cy="' + y + '" r="4.2" fill="#ffd23f" stroke="#c98a00" stroke-width="1.4"/>', box = k === 1 ? '<path d="M-8,3 v-8 h16 v8 M-9.6,-5 h19.2" fill="none" stroke="#1e6fe0" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>' : k === 3 ? '<rect x="-9" y="-3" width="11" height="11" rx="2" fill="#6aa8ee" stroke="#1e6fe0" stroke-width="1.6"/>' : k === 2 ? '<path d="M-7,-3 v10 h14 v-10" fill="#6aa8ee" stroke="#1e6fe0" stroke-width="1.8" stroke-linejoin="round"/>' : '<rect x="-6.4" y="' + (k === 4 ? 1 : -1) + '" width="12.8" height="' + (k === 4 ? 7.6 : 9.4) + '" rx="2" fill="#6aa8ee" stroke="#1e6fe0" stroke-width="1.6"/>';
    return '<circle r="12" fill="#fff" stroke="#c9c2d6" stroke-width="1.6"/>' + (k === 5 ? ball + box : k === 2 ? '<g>' + ball + '</g><path d="M-7,1 v6 h14 v-6 z" fill="#6aa8ee" stroke="#1e6fe0" stroke-width="1.8" stroke-linejoin="round"/>' : box + ball) + (k === 4 ? '<path d="M-5,-3.4 h10" stroke="#9fb0c8" stroke-width="1.4" stroke-dasharray="1.6 2.4" stroke-linecap="round"/>' : '');
  }
  var SIGN = {
    speaker: function () { return '<circle r="11" fill="#1e6fe0" stroke="#fff" stroke-width="2.2"/><path d="M-5.4,-2.6 h3.6 l4.6,-3.8 v12.8 l-4.6,-3.8 h-3.6 z" fill="#fff"/><path d="M4.6,-3.4 q3.4,3.4 0,6.8" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/>'; },
    heart: function () { return '<circle r="11" fill="#fff" stroke="#e8413c" stroke-width="2.2"/><path d="M0,6 C-9,0 -6,-7 0,-2.6 C6,-7 9,0 0,6 Z" fill="#e8413c"/>'; },
    no: function () { return '<circle r="11" fill="#fff" stroke="#8a84a0" stroke-width="2.2"/><path d="M-5,-5 L5,5 M5,-5 L-5,5" stroke="#8a84a0" stroke-width="3" stroke-linecap="round"/>'; },
    star: function () { return '<path d="M0,-12 l3.6,7.4 l8.1,1.1 l-5.9,5.7 l1.4,8.1 l-7.2,-3.9 l-7.2,3.9 l1.4,-8.1 l-5.9,-5.7 l8.1,-1.1 z" fill="#ffd23f" stroke="#c98a00" stroke-width="1.8" stroke-linejoin="round"/>'; },
    // the second speaker of a letter or a syllable: its SOUND (an orange button with a mouth that speaks)
    sound2: function () { return '<circle r="11" fill="#f07f2e" stroke="#fff" stroke-width="2.2"/><path d="M-6,-2 q6,-6 12,0 q-6,9 -12,0 z" fill="#fff"/><path d="M-3,1.2 q3,2.4 6,0" fill="none" stroke="#f07f2e" stroke-width="1.6" stroke-linecap="round"/>'; },
    // where a thing is, for picture tiles: a yellow ball and a blue box
    on: function () { return REL(0, -5.4, 0) ; }, under: function () { return REL(0, 7.6, 1); }, 'in': function () { return REL(0, 1, 2); }, next: function () { return REL(9, 3.4, 3); }, over: function () { return REL(0, -8.4, 4); }, behind: function () { return REL(4.6, -3.6, 5); },
    like: function () { return SIGN.heart(); }, dont: function () { return SIGN.no(); }, yes: function () { return SIGN.check(); },
    me: function () { return '<circle r="11" fill="#fff" stroke="#8e5cff" stroke-width="2.2"/><circle cy="-3.4" r="3.6" fill="#8e5cff"/><path d="M-6.4,7.4 q0,-7 6.4,-7 q6.4,0 6.4,7 z" fill="#8e5cff"/>'; },
    eye: function () { return '<circle r="11" fill="#fff" stroke="#1e6fe0" stroke-width="2.2"/><path d="M-8,0 q8,-8 16,0 q-8,8 -16,0 z" fill="#fff" stroke="#2e2350" stroke-width="1.6"/><circle r="3" fill="#2e2350"/>'; },
    hand: function () { return '<circle r="11" fill="#fff" stroke="#f07f2e" stroke-width="2.2"/><path d="M-5,6 v-7 q0,-2 2,-2 v-4 q0,-1.6 1.6,-1.6 q1.6,0 1.6,1.6 v-1 q0,-1.6 1.6,-1.6 q1.6,0 1.6,1.6 v2 q0,-1.4 1.4,-1.4 q1.4,0 1.4,1.4 v8 q0,4 -4,4 h-3 q-4,0 -4,0 z" fill="#ffd3ae" stroke="#b97a4a" stroke-width="1.2" stroke-linejoin="round"/>'; },
    check: function () { return '<circle r="9" fill="#3ec46d" stroke="#fff" stroke-width="2"/><path d="M-4,0 l3,3 l5,-6" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>'; }
  };

  // =====================================================================================================================
  // SCENES: a background for a page of W x H px. L: { hor: the y of the horizon, lane: the y the troll walks on, laneH }
  // Nothing of a scene that matters stands inside the zone of the objects; the far things sit on the horizon, at the edges.
  // =====================================================================================================================
  function lg(id, a, b) { DEFS[id] = '<linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + a + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient>'; return 'url(#' + id + ')'; }
  function cloud(x, y, k) { return '<g fill="#fff" opacity=".95" transform="translate(' + x + ' ' + y + ') scale(' + k + ')"><ellipse cx="0" cy="0" rx="30" ry="12"/><ellipse cx="-8" cy="-9" rx="16" ry="11"/><ellipse cx="12" cy="-6" rx="14" ry="9"/></g>'; }
  function use(name, x, base, size) { var k = size / 100; return '<g transform="translate(' + n1(x - 50 * k) + ' ' + n1(base - 92 * k) + ') scale(' + n1(k * 100) / 100 + ')">' + draw(name) + '</g>'; }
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
  // a plain place with a soft floor, in a colour: for letters, numbers, colours and shapes. o.c, o.c2: the wall; o.f: the floor
  SCN.plain = function (W, H, L, o) {
    o = o || {}; var hz = L.hor + 30, a = o.c || '#bfe6ff', b = o.c2 || '#e9f7ff', f = o.f || '#ffe9c4', s = '<rect width="' + W + '" height="' + H + '" fill="' + lg('ekpl' + a.slice(1), a, b) + '"/>', i;
    for (i = 0; i < 9; i++) s += '<circle cx="' + n1((i * 97 + 40) % W) + '" cy="' + n1(L.top + 10 + (i * 53) % Math.max(30, hz - L.top - 10)) + '" r="' + (5 + i % 3 * 3) + '" fill="#fff" opacity=".28"/>';
    return s + '<path d="M0,' + (hz + 10) + ' Q' + W / 2 + ',' + (hz - 12) + ' ' + W + ',' + (hz + 10) + ' V' + H + ' H0 Z" fill="' + lg('ekpf' + f.slice(1), f, tone(f, -.12)) + '"/>' + path(W, L, tone(f, .3), tone(f, -.04));
  };
  // a classroom: the green board on the wall, a floor of tiles
  SCN['class'] = function (W, H, L) {
    var s = SCN.room(W, H, L, { wall: '#d9f2e4', wall2: '#bfe6d2', nowin: 1, norug: 1 }), hz = L.hor + 26, bw = Math.min(190, W * .5), bh = Math.min(70, Math.max(26, (hz - L.top) * .5)), bx = W * .08, by = Math.max(L.top + 2, hz - bh - 22);
    return s + '<rect x="' + n1(bx) + '" y="' + n1(by) + '" width="' + n1(bw) + '" height="' + n1(bh) + '" rx="6" fill="#2f7a55" stroke="#c9793a" stroke-width="5"/><path d="M' + n1(bx + 14) + ',' + n1(by + bh * .4) + ' h' + n1(bw * .4) + ' M' + n1(bx + 14) + ',' + n1(by + bh * .66) + ' h' + n1(bw * .26) + '" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>';
  };
  // a kitchen: tiles on the wall
  SCN.kitchen = function (W, H, L) {
    var s = SCN.room(W, H, L, { wall: '#e4f3ff', wall2: '#cfe6fa', norug: 1 }), hz = L.hor + 26, x, y, j = 0;
    for (y = hz - 40; y < hz; y += 20, j++) for (x = (j % 2) * 20; x < W; x += 40) s += '<rect x="' + x + '" y="' + n1(y) + '" width="20" height="20" fill="#fff" opacity=".4"/>';
    return s;
  };
  // a street: houses on the horizon, a pavement, a road as the lane
  SCN.street = function (W, H, L) {
    var hz = L.hor, s = sky(W, H, L, '#7fd0ff', '#e6f7ff') + cloud(W * .3, hz * .46, .8) + cloud(W * .8, hz * .6, .6), i, x = -10, cols = ['#ffd9a0', '#ffb3a0', '#c7e3ff', '#d6f0b8', '#f3c8f0'];
    for (i = 0; x < W; i++) { var w = 52 + (i * 17) % 30, h = 44 + (i * 29) % 38, c = cols[i % 5]; s += '<rect x="' + x + '" y="' + n1(hz + 14 - h) + '" width="' + w + '" height="' + h + '" rx="3" fill="' + c + '" stroke="' + tone(c, -.3) + '" stroke-width="1.6"/><path d="M' + (x - 3) + ',' + n1(hz + 14 - h) + ' h' + (w + 6) + '" stroke="' + tone(c, -.36) + '" stroke-width="5" stroke-linecap="round"/><g fill="#fff" opacity=".85"><rect x="' + (x + 9) + '" y="' + n1(hz + 24 - h) + '" width="11" height="12" rx="2"/><rect x="' + (x + w - 20) + '" y="' + n1(hz + 24 - h) + '" width="11" height="12" rx="2"/></g>'; x += w + 5; }
    s += '<rect y="' + (hz + 14) + '" width="' + W + '" height="' + (H - hz) + '" fill="' + lg('ekpave', '#e9e4f2', '#cfc8de') + '"/>';
    for (x = 20; x < W; x += 70) s += '<path d="M' + x + ',' + (hz + 14) + ' l-26,' + (L.lane - hz) + '" stroke="#fff" stroke-width="2" opacity=".5"/>';
    return s + path(W, L, '#8a84a0', '#6e6888') + '<path d="M0,' + L.lane + ' H' + W + '" stroke="#fff" stroke-width="4" stroke-dasharray="18 16" opacity=".8"/>';
  };
  // a beach: the sea on the horizon, sand
  SCN.beach = function (W, H, L) {
    var hz = L.hor, s = sky(W, H, L, '#5cc3ff', '#d9f4ff') + '<circle cx="' + n1(W * .22) + '" cy="' + n1(hz * .5) + '" r="40" fill="#ffe27a" opacity=".4"/><circle cx="' + n1(W * .22) + '" cy="' + n1(hz * .5) + '" r="27" fill="#ffd23f"/>' + cloud(W * .7, hz * .5, .8);
    s += '<rect y="' + (hz - 6) + '" width="' + W + '" height="60" fill="' + lg('eksea', '#3fa9ea', '#7fd4f5') + '"/><path d="M0,' + (hz + 8) + ' h' + W * .3 + ' M' + W * .5 + ',' + (hz + 20) + ' h' + W * .34 + '" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>';
    return s + '<path d="M0,' + (hz + 38) + ' q' + W * .25 + ',-16 ' + W * .5 + ',0 t' + W * .5 + ',0 V' + H + ' H0 Z" fill="' + lg('eksand', '#ffe9ad', '#f3cd7c') + '"/>' + path(W, L, '#fff3cf', '#f0d591');
  };
  // snow: a white hill, flakes, fir trees on the horizon
  SCN.snow = function (W, H, L) {
    var hz = L.hor, s = sky(W, H, L, '#9fb9e6', '#e3ecfb'), i;
    for (i = 0; i < 26; i++) s += '<circle cx="' + n1((i * 53 + 17) % W) + '" cy="' + n1(L.top + (i * 97) % Math.max(40, L.z1 - L.top)) + '" r="' + (2 + i % 3) + '" fill="#fff" opacity=".9"/>';
    for (i = 0; i < 3; i++) { var x = W * [.1, .86, .68][i], k = [1, .9, .6][i]; s += '<g transform="translate(' + n1(x) + ' ' + (hz + 8) + ') scale(' + k + ')"><rect x="-4" y="-12" width="8" height="14" fill="#8a5a34"/><path d="M-22,-10 L0,-44 L22,-10 Z M-17,-30 L0,-60 L17,-30 Z" fill="#2f9a6a"/><path d="M-9,-44 L0,-60 L9,-44 q-9,6 -18,0 z" fill="#fff"/></g>'; }
    return s + '<path d="M0,' + (hz + 10) + ' Q' + W * .5 + ',' + (hz - 22) + ' ' + W + ',' + (hz + 8) + ' V' + H + ' H0 Z" fill="' + lg('eksnow', '#ffffff', '#d5e2f6') + '"/>' + path(W, L, '#f1f5fd', '#d5deef');
  };
  // under the sea: water, light from above, sand at the bottom, weeds
  SCN.sea = function (W, H, L) {
    var s = '<rect width="' + W + '" height="' + H + '" fill="' + lg('ekdeep', '#7fd4f5', '#2f86d6') + '"/>', i;
    for (i = 0; i < 4; i++) s += '<path d="M' + n1(W * (.1 + i * .27)) + ',0 l' + n1(W * .12) + ',0 l-' + n1(W * .2) + ',' + H + ' l-' + n1(W * .12) + ',0 z" fill="#fff" opacity=".1"/>';
    for (i = 0; i < 12; i++) s += '<circle cx="' + n1((i * 71 + 23) % W) + '" cy="' + n1(L.top + 20 + (i * 113) % Math.max(40, L.z1 - L.top)) + '" r="' + (3 + i % 3 * 2) + '" fill="none" stroke="#fff" stroke-width="1.8" opacity=".6"/>';
    s += '<path d="M0,' + (L.z1 + 6) + ' q' + W * .25 + ',-18 ' + W * .5 + ',0 t' + W * .5 + ',0 V' + H + ' H0 Z" fill="' + lg('eksand', '#ffe9ad', '#f3cd7c') + '"/>';
    for (i = 0; i < 4; i++) { var x = W * [.05, .95, .3, .72][i]; s += '<path d="M' + n1(x) + ',' + (L.lane + 6) + ' q-12,-22 0,-44 q12,-20 0,-42" fill="none" stroke="#2f9a6a" stroke-width="7" stroke-linecap="round" opacity="' + (i < 2 ? 1 : .5) + '"/>'; }
    return s + path(W, L, '#fff3cf', '#f0d591');
  };
  // the sky: clouds all over, far hills very low
  SCN.sky = function (W, H, L) {
    var s = sky(W, H, L, '#4fb4ff', '#d8f3ff') + cloud(W * .2, L.top + 50, 1) + cloud(W * .8, L.top + 110, .8) + cloud(W * .34, L.z1 - 30, 1.1) + cloud(W * .88, L.z1 - 70, .7) + cloud(W * .06, L.z1 - 110, .6);
    return s + '<path d="M0,' + (L.z1 + 20) + ' Q' + W * .3 + ',' + (L.z1 - 4) + ' ' + W * .6 + ',' + (L.z1 + 16) + ' T' + W + ',' + (L.z1 + 12) + ' V' + H + ' H0 Z" fill="' + lg('ekgrass', '#9ae56c', '#55ba4b') + '"/>' + path(W, L, '#f6dfa6', '#e6c27c');
  };
  // the night: a dark sky with stars, a dark meadow
  SCN.night = function (W, H, L) {
    var hz = L.hor, s = sky(W, H, L, '#2a2a6e', '#6a6fc4'), i;
    for (i = 0; i < 22; i++) s += '<circle cx="' + n1((i * 67 + 31) % W) + '" cy="' + n1(L.top + (i * 41) % Math.max(30, hz - L.top + 30)) + '" r="' + (1.2 + i % 3 * .8) + '" fill="#fff" opacity=".9"/>';
    s += '<circle cx="' + n1(W * .78) + '" cy="' + n1(hz * .55) + '" r="24" fill="#fff6c9"/><circle cx="' + n1(W * .78 + 10) + '" cy="' + n1(hz * .55 - 6) + '" r="21" fill="#3a3b86"/>';
    return s + '<path d="M0,' + (hz + 14) + ' Q' + W / 2 + ',' + (hz - 18) + ' ' + W + ',' + (hz + 14) + ' V' + H + ' H0 Z" fill="' + lg('eknight', '#4f9a6a', '#2f6e58') + '"/>' + path(W, L, '#c9b98e', '#a8966c');
  };
  // far things of the scenes (not objects to learn, so they are not in the object sheet's count of words)
  add('barn', 'scene', function () {
    return p('M14,52 L50,22 L86,52 V92 H14 Z', '#e8553f') + p('M8,54 L50,16 L92,54', WHT, { f: 'none', s: '#fff', w: 7 }) + ln('M8,54 L50,16 L92,54', '#c9c2d6', 1.2) + r(38, 60, 24, 32, 2, '#9c2f25') + ln('M38,60 L62,92 M62,60 L38,92', '#fff', 3) + ci(50, 40, 6.5, WHT, { w: 2 });
  });
  // a house is a home: a pitched roof of tiles seen from the side, a chimney with smoke, a door with a step and a path, a window with curtains and a flower box, a lawn with a fence and a bush
  add('house', 'scene', function () {
    var c = '#fff0d0', RF = '#e8553f', WD = '#8a5a34', GL = '#a6dcff', FR = '#4e6f9e', LW = '#7ed05f', s;
    s = sd(50, 47, 92, 4) + e(50, 87.4, 48, 8.4, LW, { w: 1.6 });
    s += ci(65, 8.8, 2.6, WHT, { w: 1.3, s: '#9fb0c8' }) + ci(69.4, 5, 3.4, WHT, { w: 1.3, s: '#9fb0c8' }) + ci(75.6, 4.4, 3.8, WHT, { w: 1.3, s: '#9fb0c8' }) + r(60, 14, 9, 16, 1, '#c96a4a', { w: 2 }) + r(58.6, 11.6, 11.8, 4, 1.4, '#b55a3e', { w: 1.6 });
    s += '<g transform="translate(52 0) skewY(-9.5)">' + r(0, 52, 36, 36, 1, tone(c, -.17)) + '<rect x="1" y="54.6" width="34" height="3.6" fill="' + DEEP + '" opacity=".16"/>' + r(8, 62, 20, 15, 1.6, WHT, { w: 1.4, s: ol(c) }) + r(9.8, 63.8, 16.4, 11.4, 1, GL, { w: 1, s: FR }) + p('M9.8,63.8 h6.4 q-.6,6.4 -6.4,8.4 z', PNK, { n: 1, f: PNK }) + p('M26.2,63.8 h-6.4 q.6,6.4 6.4,8.4 z', PNK, { n: 1, f: PNK }) + ln('M18,63.8 v11.4', '#ffffff', 1.2) + r(7, 77, 22, 4.2, 1.6, WD, { w: 1.3 }) + ci(11, 76.4, 1.9, RED, { w: .8 }) + ci(18, 76, 1.9, YEL, { w: .8 }) + ci(25, 76.4, 1.9, RED, { w: .8 }) + '</g>';
    s += p('M14,88 V52 L33,31 L52,52 V88 Z', c) + p('M33,29.6 L69,23.6 L91,48.6 L55,54.6 Z', RF) + ln('M38.8,36.2 q3.4,1.6 6,-1 q3.4,1.6 6,-1 q3.4,1.6 6,-1 q3.4,1.6 6,-1 q3.4,1.6 6,-1 q3.4,1.6 6,-1 M44.4,42.6 q3.4,1.6 6,-1 q3.4,1.6 6,-1 q3.4,1.6 6,-1 q3.4,1.6 6,-1 q3.4,1.6 6,-1 q3.4,1.6 6,-1 M50,48.8 q3.4,1.6 6,-1 q3.4,1.6 6,-1 q3.4,1.6 6,-1 q3.4,1.6 6,-1 q3.4,1.6 6,-1 q3.4,1.6 6,-1', tone(RF, -.32), 1.2, .7) + ln('M36,30.4 L66,25.4', tone(RF, .4), 1.4, .7);
    s += p('M10.6,55.4 L33,29.6 L55,54.6 L52.2,57.6 L33,35.6 L14,57.8 Z', tone(RF, -.16)) + '<path d="M15.2,56.4 L33,36.6 L50.8,56.4 V59 L33,39.6 L15.2,59 Z" fill="' + DEEP + '" opacity=".13"/>';
    s += ci(33, 47.4, 4.2, GL, { w: 1.5, s: FR }) + ln('M33,43.4 v8 M29,47.4 h8', '#ffffff', 1.1) + p('M26.4,88 V69 Q26.4,62.4 33,62.4 Q39.6,62.4 39.6,69 V88 Z', WD) + p('M29.4,71 V69.4 Q29.4,65.4 33,65.4 Q36.6,65.4 36.6,69.4 V71 Z', GL, { w: 1, s: tone(WD, -.4) }) + ln('M29.6,75 h6.8 M29.6,81 h6.8', tone(WD, -.3), 1, .6) + ci(37, 78, 1.1, YEL, { n: 1, f: YEL }) + r(23.6, 86.6, 18.8, 3.2, 1.2, '#d9d2e6', { w: 1.3 }) + p('M27,90 Q25.4,92.8 20,94.4 H44.6 Q44.4,92 40.4,90 Z', '#f1dca0', { w: 1.2 });
    s += p('M2.4,87 v-8.4 l1.5,-2 l1.5,2 v8.4 z', WHT, { w: 1.1 }) + p('M6.4,87.8 v-8.4 l1.5,-2 l1.5,2 v8.4 z', WHT, { w: 1.1 }) + p('M10.4,88.4 v-8.4 l1.5,-2 l1.5,2 v8.4 z', WHT, { w: 1.1 }) + ln('M3,82.4 L13,83.8', '#ffffff', 1.5);
    return s + ci(92.4, 81.4, 4.4, DGR, { w: 1.5 }) + ci(90.6, 80, 1, PNK, { n: 1, f: PNK }) + ci(94, 82.4, 1, PNK, { n: 1, f: PNK }) + hl(24, 62, 1.8, 9, 0, .5);
  }, { hi: 6, air: 1, x0: 6, x1: 94, hide: [14, 88], w: 1.6 });

  function obj(name) { return draw(name); }
  function scene(name, W, H, L, o) { return (SCN[name] || SCN.meadow)(W, H, L, o); }
  function nodes(svg) { return (svg.match(/<[a-zA-Z]/g) || []).length; }
  return { OBJ: O, obj: obj, meta: meta, use: use, scene: scene, SCN: SCN, SIGN: SIGN, defs: defs, tone: tone, nodes: nodes, INK: INK, ext: ext, T: T, LOADED: LOADED, COL: COL, FILES: ['animals', 'food', 'people', 'home', 'things', 'world'] };
})();
if (typeof module !== 'undefined') module.exports = EnKit;
