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
  });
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
  // far things of the scenes (not objects to learn, so they are not in the object sheet's count of words)
  add('barn', 'scene', function () {
    return p('M14,52 L50,22 L86,52 V92 H14 Z', '#e8553f') + p('M8,54 L50,16 L92,54', WHT, { f: 'none', s: '#fff', w: 7 }) + ln('M8,54 L50,16 L92,54', '#c9c2d6', 1.2) + r(38, 60, 24, 32, 2, '#9c2f25') + ln('M38,60 L62,92 M62,60 L38,92', '#fff', 3) + ci(50, 40, 6.5, WHT, { w: 2 });
  });
  add('house', 'scene', function () {
    return r(18, 48, 64, 44, 3, '#fff0d0') + p('M10,50 L50,18 L90,50 Z', '#e8553f') + r(44, 64, 14, 28, 3, '#8a5a34') + ci(54.5, 79, 1.4, YEL, { f: YEL, n: 1 }) + r(24, 58, 14, 14, 2, SKY) + r(64, 58, 14, 14, 2, SKY) + ln('M31,58 v14 M24,65 h14 M71,58 v14 M64,65 h14', '#fff', 2) + r(62, 22, 9, 16, 1, '#c96a4a');
  });

  function obj(name) { return draw(name); }
  function scene(name, W, H, L, o) { return (SCN[name] || SCN.meadow)(W, H, L, o); }
  function nodes(svg) { return (svg.match(/<[a-zA-Z]/g) || []).length; }
  return { OBJ: O, obj: obj, meta: meta, use: use, scene: scene, SCN: SCN, SIGN: SIGN, defs: defs, tone: tone, nodes: nodes, INK: INK, ext: ext, T: T, LOADED: LOADED, COL: COL, FILES: ['animals', 'food', 'people', 'home', 'things', 'world'] };
})();
if (typeof module !== 'undefined') module.exports = EnKit;
