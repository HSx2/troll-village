// Science, grade 1. Built from the Ministry's 2026-27 content specification for grade 1 (docs/research/new/science-grade-1.md, local).
// A first grader barely reads in the first months: the questions are one short line, the picture carries the question, and most answers are pictures.
// Every house mixes a small bank with exercises made by code (scenes of the seasons, instruments, parts of a plant, stages of growth).
(function () {
  'use strict';
  var INK = '#3b2a55', RED = '#e11d48';
  function f1(x) { return Math.round(x * 10) / 10; }
  // ---- drawing kit: one light from the top left, rounded forms, a soft highlight ----
  var DEFS = '<defs>' +
    '<radialGradient id="s1sun" cx="38%" cy="34%" r="70%"><stop offset="0" stop-color="#fff7b0"/><stop offset=".55" stop-color="#ffd23f"/><stop offset="1" stop-color="#ff9f1c"/></radialGradient>' +
    '<linearGradient id="s1leaf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9be36b"/><stop offset="1" stop-color="#2f9e44"/></linearGradient>' +
    '<linearGradient id="s1dark" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5fc46a"/><stop offset="1" stop-color="#1f7a3a"/></linearGradient>' +
    '<linearGradient id="s1aut" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd166"/><stop offset="1" stop-color="#e8590c"/></linearGradient>' +
    '<linearGradient id="s1pink" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd6e7"/><stop offset="1" stop-color="#f783ac"/></linearGradient>' +
    '<linearGradient id="s1wood" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#b9803f"/><stop offset="1" stop-color="#7a4a1e"/></linearGradient>' +
    '<linearGradient id="s1cloud" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#cfd8e6"/></linearGradient>' +
    '<linearGradient id="s1storm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#aab4c4"/><stop offset="1" stop-color="#5c677a"/></linearGradient>' +
    '<linearGradient id="s1soil" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a66a3a"/><stop offset="1" stop-color="#6b3f1d"/></linearGradient>' +
    '<radialGradient id="s1red" cx="35%" cy="30%" r="75%"><stop offset="0" stop-color="#ff8f8f"/><stop offset="1" stop-color="#d7263d"/></radialGradient>' +
    '<linearGradient id="s1water" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8ed1ff"/><stop offset="1" stop-color="#3aa0ff"/></linearGradient>' +
    '<linearGradient id="s1pot" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#f4a261"/><stop offset="1" stop-color="#c8682a"/></linearGradient>' +
    '</defs>';
  function SV(vw, vh, w, body) { return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + vw + ' ' + vh + '" width="' + w + '" height="' + f1(w * vh / vw) + '">' + DEFS + body + '</svg>'; }
  function txt(x, y, s, size, col) { return '<text x="' + f1(x) + '" y="' + f1(y) + '" font-size="' + (size || 16) + '" font-weight="800" font-family="sans-serif" text-anchor="middle" dominant-baseline="central" fill="' + (col || INK) + '">' + s + '</text>'; }
  function rect(x, y, w, h, fill, rx, stroke, sw) { return '<rect x="' + f1(x) + '" y="' + f1(y) + '" width="' + f1(w) + '" height="' + f1(h) + '" rx="' + (rx || 0) + '" fill="' + fill + '"' + (stroke ? ' stroke="' + stroke + '" stroke-width="' + (sw || 2) + '"' : '') + '/>'; }
  function circ(x, y, r, fill, stroke, sw) { return '<circle cx="' + f1(x) + '" cy="' + f1(y) + '" r="' + f1(r) + '" fill="' + fill + '"' + (stroke ? ' stroke="' + stroke + '" stroke-width="' + (sw || 2) + '"' : '') + '/>'; }
  function ell(x, y, rx, ry, fill, rot) { return '<ellipse cx="' + f1(x) + '" cy="' + f1(y) + '" rx="' + f1(rx) + '" ry="' + f1(ry) + '" fill="' + fill + '"' + (rot ? ' transform="rotate(' + rot + ' ' + f1(x) + ' ' + f1(y) + ')"' : '') + '/>'; }
  function line(x1, y1, x2, y2, col, w) { return '<line x1="' + f1(x1) + '" y1="' + f1(y1) + '" x2="' + f1(x2) + '" y2="' + f1(y2) + '" stroke="' + col + '" stroke-width="' + (w || 2) + '" stroke-linecap="round"/>'; }
  function path(d, fill, stroke, w) { return '<path d="' + d + '" fill="' + (fill || 'none') + '"' + (stroke ? ' stroke="' + stroke + '" stroke-width="' + (w || 2) + '" stroke-linecap="round" stroke-linejoin="round"' : '') + '/>'; }
  function grp(x, y, s, body) { return '<g transform="translate(' + f1(x) + ' ' + f1(y) + ') scale(' + s + ')">' + body + '</g>'; }
  function shine(x, y, rx, ry) { return '<ellipse cx="' + f1(x) + '" cy="' + f1(y) + '" rx="' + f1(rx) + '" ry="' + f1(ry) + '" fill="#fff" opacity=".45"/>'; }
  function sun(x, y, r) {
    var s = '', k, a;
    for (k = 0; k < 10; k++) { a = k * Math.PI / 5; s += line(x + Math.cos(a) * r * 1.25, y + Math.sin(a) * r * 1.25, x + Math.cos(a) * r * 1.6, y + Math.sin(a) * r * 1.6, '#ffb703', Math.max(2, r / 5)); }
    return s + circ(x, y, r, 'url(#s1sun)') + shine(x - r * 0.3, y - r * 0.35, r * 0.3, r * 0.2);
  }
  function cloud(x, y, s, dark) {
    var f = dark ? 'url(#s1storm)' : 'url(#s1cloud)';
    return grp(x, y, s, ell(0, 8, 30, 11, dark ? '#4b5568' : '#b8c4d6') + circ(-16, 2, 12, f) + circ(0, -6, 16, f) + circ(17, 1, 13, f) + rect(-28, 0, 56, 14, f, 7) + (dark ? '' : shine(-4, -12, 8, 4)));
  }
  function drop(x, y, s) { return grp(x, y, s || 1, path('M0 -7 C4 -1 5 2 5 4 A5 5 0 0 1 -5 4 C-5 2 -4 -1 0 -7 Z', 'url(#s1water)') + ell(-1.6, 3, 1.2, 2, '#fff')); }
  function flake(x, y, r) { var s = '', k, a; for (k = 0; k < 3; k++) { a = k * Math.PI / 3; s += line(x - Math.cos(a) * r, y - Math.sin(a) * r, x + Math.cos(a) * r, y + Math.sin(a) * r, '#6fb7ff', 2); } return s; }
  function flower(x, y, s, col) {
    var p = '', k, a;
    for (k = 0; k < 5; k++) { a = k * Math.PI * 2 / 5 - Math.PI / 2; p += circ(Math.cos(a) * 6, Math.sin(a) * 6, 4.6, col); }
    return grp(x, y, s, p + circ(0, 0, 3.6, '#ffd23f') + circ(-1, -1, 1.2, '#fff'));
  }
  function leaf(x, y, rot, s, fill) { return '<g transform="translate(' + f1(x) + ' ' + f1(y) + ') rotate(' + rot + ') scale(' + (s || 1) + ')">' + path('M0 0 C8 -9 22 -8 28 0 C22 8 8 9 0 0 Z', fill || 'url(#s1leaf)') + line(2, 0, 24, 0, '#2b8a3e', 1) + '</g>'; }
  // a tree: 0 full and green, 1 autumn, 2 bare, 3 in blossom
  function tree(x, y, s, kind) {
    var b = rect(-5, -40, 10, 42, 'url(#s1wood)', 3) + path('M-1 -30 L-16 -50 M1 -34 L15 -54 M0 -40 L0 -64 M-9 -41 L-20 -44 M9 -45 L21 -46', '', '#8a5a2b', 3.5), k,
      C = [[-16, -52, 15], [14, -54, 16], [0, -68, 17], [-3, -50, 15]], fill = kind === 1 ? 'url(#s1aut)' : kind === 3 ? 'url(#s1pink)' : 'url(#s1dark)';
    if (kind === 2) return grp(x, y, s, ell(0, 3, 20, 4, 'rgba(0,0,0,.18)') + b);
    b = ell(0, 3, 24, 4.5, 'rgba(0,0,0,.18)') + b;
    if (kind === 1) { C = [[-15, -53, 11], [13, -55, 12], [0, -66, 12]]; }
    for (k = 0; k < C.length; k++) b += circ(C[k][0], C[k][1], C[k][2], fill);
    b += shine(-8, -70, 7, 4);
    if (kind === 3) for (k = 0; k < 6; k++) b += circ([-20, -8, 6, 18, -2, 10][k], [-50, -62, -74, -52, -46, -62][k], 2.6, '#fff');
    if (kind === 1) for (k = 0; k < 5; k++) b += ell([-26, 22, -12, 28, 8][k], [-30, -24, -12, -4, -2][k], 4, 2.4, ['#e8590c', '#ffb703', '#d9480f', '#ffb703', '#e8590c'][k], [30, -40, 60, 15, -25][k]);
    return grp(x, y, s, b);
  }
  // the four seasons as one scene each: 0 summer, 1 autumn, 2 winter, 3 spring
  var SEAS = ['קַיִץ', 'סְתָו', 'חֹרֶף', 'אָבִיב'];
  function scene(k, w) {
    var sky = ['#8fd3ff', '#cfe3f1', '#8794a8', '#bfe9ff'][k], ground = ['#f2d16b', '#c9a15a', '#7fae6a', '#7ed957'][k], b, i;
    b = '<clipPath id="s1c' + k + '"><rect x="2" y="2" width="146" height="106" rx="14"/></clipPath><g clip-path="url(#s1c' + k + ')">' + rect(0, 0, 150, 110, sky) + ell(75, 112, 110, 30, ground);
    if (k === 0) b += sun(112, 30, 17) + tree(46, 92, 0.95, 0) + ell(106, 101, 16, 3, 'rgba(0,0,0,.15)') + line(106, 70, 106, 100, '#7a4a1e', 2.5) + path('M84 76 A22 16 0 0 1 128 76 Z', '#ff6b6b') + path('M98 76 A8 16 0 0 1 106 60 A8 16 0 0 1 114 76 Z', '#fff') + circ(106, 59, 2, '#ffd23f') + rect(116, 96, 20, 5, '#4aa8ff', 2.5);
    if (k === 1) {
      b += cloud(104, 26, 0.75) + cloud(40, 18, 0.5) + tree(50, 92, 0.95, 1);
      b += path('M96 58 q10 -7 20 0 t18 0', '', '#fff', 2.5) + path('M92 70 q8 -6 16 0 t14 0', '', '#fff', 2.5);
      for (i = 0; i < 6; i++) b += ell([24, 70, 88, 104, 120, 36][i], [98, 100, 95, 101, 97, 103][i], 4.5, 2.6, ['#e8590c', '#ffb703', '#d9480f', '#ffb703', '#e8590c', '#ffd166'][i], [20, -30, 50, 10, -20, 70][i]);
    }
    if (k === 2) {
      b += cloud(42, 22, 0.85, true) + cloud(106, 26, 0.9, true) + tree(48, 92, 0.95, 2) + ell(104, 98, 22, 5, '#b9dcff') + ell(98, 97, 7, 1.6, '#fff');
      for (i = 0; i < 9; i++) b += line(22 + i * 14, 44 + (i % 3) * 9, 18 + i * 14, 56 + (i % 3) * 9, '#d7ecff', 2.4);
    }
    if (k === 3) {
      b += sun(118, 26, 12) + cloud(40, 22, 0.55) + tree(46, 92, 0.95, 3);
      for (i = 0; i < 5; i++) b += line([84, 98, 112, 126, 72][i], [92, 97, 90, 98, 100][i], [84, 98, 112, 126, 72][i], [100, 104, 99, 105, 106][i], '#2f9e44', 2) + flower([84, 98, 112, 126, 72][i], [90, 95, 88, 96, 98][i], 0.62, ['#ff6b6b', '#fff', '#b061ff', '#ff6b6b', '#ffd23f'][i]);
      b += grp(100, 56, 0.9, ell(-5, -2, 5, 6.5, '#ff9ecb', -25) + ell(5, -2, 5, 6.5, '#ffb703', 25) + rect(-1, -5, 2, 9, INK, 1));
    }
    return SV(150, 110, w || 150, b + '</g>' + rect(2, 2, 146, 106, 'none', 14, '#fff', 3));
  }
  // weather pictures: 0 sun, 1 clouds, 2 rain, 3 wind, 4 hail, 5 snow, 6 lightning
  var WEA = ['שֶׁמֶשׁ', 'עֲנָנִים', 'גֶּשֶׁם', 'רוּחַ', 'בָּרָד', 'שֶׁלֶג', 'בְּרָקִים'];
  function weather(k, w) {
    var b = rect(2, 2, 96, 76, ['#bfe9ff', '#dbe7f3', '#b7c3d4', '#d6eef8', '#b7c3d4', '#c7d6ea', '#7d8aa0'][k], 14), i;
    if (k === 0) b += sun(50, 40, 17);
    if (k === 1) b += cloud(38, 34, 0.9) + cloud(64, 50, 0.8);
    if (k === 2) { b += cloud(50, 28, 1.05, true); for (i = 0; i < 5; i++) b += drop(26 + i * 12, 56 + (i % 2) * 9, 0.75); }
    if (k === 3) b += path('M14 30 h44 a8 8 0 1 0 -8 -8', '', '#fff', 4) + path('M22 44 h54 a9 9 0 1 1 -9 9', '', '#fff', 4) + path('M14 58 h30', '', '#fff', 4) + ell(78, 30, 6, 3.4, '#e8590c', -30) + ell(56, 64, 5, 3, '#ffb703', 20);
    if (k === 4) { b += cloud(50, 28, 1.05, true); for (i = 0; i < 6; i++) b += circ(24 + i * 10.5, 55 + (i % 2) * 10, 4, '#fff', '#8fb6e0', 1.5); }
    if (k === 5) { b += cloud(50, 28, 1.05); for (i = 0; i < 5; i++) b += flake(26 + i * 12, 56 + (i % 2) * 10, 4.5); }
    if (k === 6) b += cloud(50, 28, 1.05, true) + path('M52 38 L40 56 L50 56 L44 72 L62 50 L52 50 L58 38 Z', '#ffd23f', '#ff9f1c', 1.5);
    return SV(100, 80, w || 100, b);
  }
  // instruments: a thermometer (v 0..10), a rain gauge (v 0..10), a flag in the wind (0 hangs, 1 half, 2 full), a weather vane
  function thermo(x, v) {
    var top = 20, bot = 96, yy = bot - (bot - top) * v / 10, b = rect(x - 9, 10, 18, 96, '#fff', 9, '#9aa7ba', 2.5) + circ(x, 108, 14, '#fff', '#9aa7ba', 2.5) + circ(x, 108, 10, 'url(#s1red)') + rect(x - 4, yy, 8, 108 - yy, '#e11d48', 4) + shine(x - 4, 104, 3, 2), i;
    for (i = 0; i <= 5; i++) b += line(x + 11, bot - (bot - top) * i / 5, x + 17, bot - (bot - top) * i / 5, '#6b7890', 2);
    return b;
  }
  function gauge(x, v) {
    var bot = 110, top = 30, yy = bot - (bot - top) * v / 10, b = path('M' + (x - 20) + ' 16 L' + (x - 8) + ' 30 L' + (x + 8) + ' 30 L' + (x + 20) + ' 16', '#e6f4ff', '#9aa7ba', 2.5) + rect(x - 13, 30, 26, 82, '#f4fbff', 4, '#9aa7ba', 2.5), i;
    if (v > 0) b += rect(x - 11.5, yy, 23, bot - yy + 0.5, 'url(#s1water)', 3);
    for (i = 1; i <= 4; i++) b += line(x + 4, bot - (bot - top) * i / 5, x + 12, bot - (bot - top) * i / 5, '#6b7890', 2);
    return b + rect(x - 20, 112, 40, 6, '#9aa7ba', 3);
  }
  function flag(x, lvl) {
    var b = ell(x, 114, 14, 3.5, 'rgba(0,0,0,.18)') + rect(x - 2.5, 18, 5, 96, 'url(#s1wood)', 2.5) + circ(x, 17, 4.5, '#ffd23f');
    if (lvl === 0) b += path('M' + (x + 2) + ' 24 L' + (x + 12) + ' 26 L' + (x + 10) + ' 62 L' + (x + 3) + ' 64 Z', '#ff6b6b');
    if (lvl === 1) b += path('M' + (x + 2) + ' 24 Q' + (x + 20) + ' 30 ' + (x + 30) + ' 46 L' + (x + 20) + ' 64 Q' + (x + 12) + ' 52 ' + (x + 2) + ' 50 Z', '#ff6b6b');
    if (lvl === 2) b += path('M' + (x + 2) + ' 24 Q' + (x + 18) + ' 16 ' + (x + 30) + ' 24 T' + (x + 54) + ' 24 L' + (x + 54) + ' 50 Q' + (x + 42) + ' 42 ' + (x + 30) + ' 50 T' + (x + 2) + ' 50 Z', '#ff6b6b') + path('M' + (x + 60) + ' 30 h10 M' + (x + 60) + ' 40 h14', '', '#9ad1ff', 3);
    return b;
  }
  function vane(x) {
    return ell(x, 114, 16, 3.5, 'rgba(0,0,0,.18)') + rect(x - 2.5, 40, 5, 74, 'url(#s1wood)', 2.5) + line(x - 22, 60, x + 22, 60, '#6b7890', 3) + line(x, 46, x, 74, '#6b7890', 3) +
      path('M' + (x - 30) + ' 30 L' + (x + 16) + ' 30', '', '#e11d48', 5) + path('M' + (x + 14) + ' 20 L' + (x + 32) + ' 30 L' + (x + 14) + ' 40 Z', '#e11d48') + path('M' + (x - 30) + ' 30 L' + (x - 40) + ' 20 L' + (x - 24) + ' 20 Z M' + (x - 30) + ' 30 L' + (x - 40) + ' 40 L' + (x - 24) + ' 40 Z', '#e11d48') + circ(x, 30, 5, '#ffd23f');
  }
  var TOOLS = ['מַדְחֹם', 'מַד גֶּשֶׁם', 'שַׁבְשֶׁבֶת'];
  function tool(k, w) { return SV(80, 124, w || 60, rect(2, 2, 76, 120, '#eef6ff', 12) + (k === 0 ? thermo(40, 6) : k === 1 ? gauge(40, 5) : vane(40))); }
  function two(a, b) { return SV(240, 150, 240, rect(2, 2, 236, 146, '#eef6ff', 14) + a + b + txt(64, 134, 'א', 20) + txt(176, 134, 'ב', 20)); }
  // a plant with its six parts; mark: 0 root, 1 stem, 2 leaf, 3 flower, 4 fruit, 5 seed
  var PARTS = ['שֹׁרֶשׁ', 'גִּבְעוֹל', 'עָלֶה', 'פֶּרַח', 'פְּרִי', 'זֶרַע'];
  function plant(mark, w, abc) {
    var M = [[92, 150], [100, 92], [64, 96], [100, 34], [137, 86], [182, 132]][mark], R = [20, 14, 20, 20, 16, 17][mark], b;
    b = rect(2, 2, 216, 176, '#dff3ff', 14) + '<clipPath id="s1p"><rect x="2" y="2" width="216" height="176" rx="14"/></clipPath><g clip-path="url(#s1p)">' + rect(0, 124, 220, 60, 'url(#s1soil)') + rect(0, 120, 220, 8, '#7ed957') + '</g>';
    b += path('M100 126 C96 138 86 142 76 152 M100 126 C104 140 112 146 122 154 M100 128 C99 142 101 154 98 166 M92 140 L82 138 M108 142 L118 138', '', '#f3d9b1', 3.5);
    b += path('M100 126 C98 96 102 70 100 44', '', '#2f9e44', 6) + path('M100 84 C114 80 124 78 132 72', '', '#2f9e44', 4);
    b += leaf(98, 100, 200, 1.25) + leaf(102, 110, -18, 1.1) + leaf(99, 66, 205, 0.9);
    b += flower(100, 34, 2.1, '#ff6b9d') + circ(137, 86, 13, 'url(#s1red)') + shine(132, 80, 4, 2.6) + path('M131 74 L137 77 L143 74 M137 77 L137 71', '', '#2f9e44', 2.5);
    b += circ(182, 132, 21, '#fff', '#9aa7ba', 2) + circ(182, 132, 15, '#ff8787') + circ(182, 132, 10, '#ffc9c9') + ell(177, 129, 2.2, 3.4, '#f8e3a1', -20) + ell(187, 129, 2.2, 3.4, '#f8e3a1', 20) + ell(182, 138, 2.2, 3.4, '#f8e3a1') + line(150, 92, 166, 116, '#9aa7ba', 2);
    if (mark != null && M) b += circ(M[0], M[1], R, 'none', RED, 4) + (mark === 5 ? '' : path('M' + (M[0] > 110 ? 208 : 22) + ' ' + f1(M[1]) + ' L' + f1(M[0] + (M[0] > 110 ? R + 4 : -R - 4)) + ' ' + f1(M[1]), '', RED, 4));
    if (abc) abc.forEach(function (k, i) {
      var P = [[90, 150], [100, 104], [70, 100], [100, 34], [137, 86], [182, 132]][k], B = [[40, 152], [140, 118], [34, 80], [152, 26], [172, 58], [198, 94]][k];
      b += line(B[0], B[1], P[0], P[1], RED, 3) + circ(P[0], P[1], 3.5, RED) + circ(B[0], B[1], 16, '#fff', RED, 3.5) + txt(B[0], B[1] + 1, ['א', 'ב', 'ג'][i], 21);
    });
    return SV(220, 180, w || 200, b);
  }
  // forms of plants: 0 tree, 1 shrub, 2 herb; v picks one of three looks
  var FORMS = ['עֵץ', 'שִׂיחַ', 'עֵשֶׂב'];
  function form(k, v, w) {
    var b = rect(2, 2, 126, 126, '#dff3ff', 14) + '<clipPath id="s1f"><rect x="2" y="2" width="126" height="126" rx="14"/></clipPath><g clip-path="url(#s1f)">' + ell(65, 128, 90, 22, '#7ed957') + '</g>', i, cols = ['url(#s1dark)', 'url(#s1leaf)', 'url(#s1dark)'], fl = ['#ff6b9d', '#ffd23f', '#b061ff'];
    b += grp(104, 110, 0.5, circ(0, -34, 6, '#ffd8a8') + rect(-5, -27, 10, 16, '#4aa8ff', 4) + rect(-5, -12, 4, 12, '#3b2a55', 2) + rect(1, -12, 4, 12, '#3b2a55', 2)); // a child, for the size
    if (k === 0) {
      b += ell(52, 112, 26, 5, 'rgba(0,0,0,.18)') + rect(46, 58, 12, 54, 'url(#s1wood)', 4);
      if (v === 1) b += circ(52, 40, 30, cols[1]) + shine(42, 24, 9, 5);
      else if (v === 2) b += path('M52 8 L84 62 L20 62 Z', cols[0]) + path('M52 26 L88 82 L16 82 Z', cols[0]) + shine(46, 30, 4, 7);
      else b += circ(34, 50, 20, cols[0]) + circ(70, 48, 21, cols[0]) + circ(52, 30, 23, cols[0]) + shine(44, 18, 9, 5);
    }
    if (k === 1) {
      b += ell(52, 112, 30, 5, 'rgba(0,0,0,.18)') + path('M52 112 L30 78 M52 112 L44 70 M52 112 L60 70 M52 112 L76 80 M52 112 L52 66', '', '#8a5a2b', 3.5);
      for (i = 0; i < 6; i++) b += circ([28, 42, 60, 78, 50, 66][i], [76, 64, 64, 78, 80, 84][i], 13, cols[v === 1 ? 1 : 0]);
      b += shine(40, 58, 7, 4);
      if (v > 0) for (i = 0; i < 5; i++) b += circ([30, 46, 62, 76, 54][i], [72, 60, 66, 76, 82][i], 3.4, fl[v]);
    }
    if (k === 2) {
      b += ell(52, 113, 26, 4, 'rgba(0,0,0,.15)');
      if (v === 0) for (i = 0; i < 9; i++) b += path('M' + (28 + i * 6) + ' 112 Q' + (26 + i * 6 + (i % 2 ? 5 : -5)) + ' 98 ' + (28 + i * 6 + (i % 2 ? 8 : -8)) + ' ' + (84 + (i % 3) * 4), '', '#2f9e44', 3.5);
      else for (i = 0; i < 3; i++) b += path('M' + (34 + i * 18) + ' 112 Q' + (32 + i * 18) + ' 100 ' + (34 + i * 18) + ' 86', '', '#2f9e44', 3.5) + leaf(34 + i * 18, 104, -30, 0.5) + leaf(34 + i * 18, 106, 210, 0.5) + flower(34 + i * 18, 84, 1.05, fl[v]);
    }
    return SV(130, 130, w || 130, b);
  }
  // from a seed to a plant: 0 seed, 1 sprout, 2 young plant, 3 flower, 4 fruit
  function stage(k, w) {
    var b = rect(2, 2, 96, 106, '#dff3ff', 14) + '<clipPath id="s1g"><rect x="2" y="2" width="96" height="106" rx="14"/></clipPath><g clip-path="url(#s1g)">' + rect(0, 74, 100, 40, 'url(#s1soil)') + rect(0, 71, 100, 6, '#7ed957') + '</g>';
    b += ell(50, 88, 9, 6.5, '#f8e3a1', -15) + ell(47.5, 86, 3, 1.8, '#fff', -15);
    if (k >= 1) b += path('M50 92 C49 97 52 100 50 104', '', '#f3d9b1', 2.5) + path('M50 84 C49 78 51 72 50 ' + [0, 66, 44, 34, 34][k], '', '#2f9e44', k > 1 ? 4.5 : 3.5);
    if (k === 1) b += leaf(50, 66, -40, 0.3) + leaf(50, 66, 220, 0.3);
    if (k >= 2) b += leaf(50, 66, -25, 0.6) + leaf(50, 60, 205, 0.6) + (k === 2 ? leaf(50, 52, -25, 0.55) + leaf(50, 48, 205, 0.55) + leaf(50, 44, -60, 0.35) + leaf(50, 44, 240, 0.35) : '');
    if (k >= 3) b += leaf(50, 48, -20, 0.5) + leaf(50, 44, 200, 0.5);
    if (k === 3) b += flower(50, 28, 1.5, '#ff6b9d');
    if (k === 4) b += path('M50 40 C58 38 62 36 66 34', '', '#2f9e44', 3) + circ(50, 28, 9, 'url(#s1red)') + shine(47, 24, 3, 2) + circ(68, 40, 8, 'url(#s1red)') + shine(65, 36, 2.6, 1.8);
    return SV(100, 110, w || 100, b);
  }
  // two pots, one of them watered. grown: the watered pot already shows a sprout
  function pots(wet, grown) {
    function pot(x, on) {
      var s = path('M' + (x - 24) + ' 82 L' + (x + 24) + ' 82 L' + (x + 17) + ' 118 L' + (x - 17) + ' 118 Z', 'url(#s1pot)') + rect(x - 27, 74, 54, 11, '#e08a4a', 5) + ell(x, 76, 22, 4, '#6b3f1d') + shine(x - 12, 96, 3, 9);
      if (grown && on) s += path('M' + x + ' 76 C' + (x - 1) + ' 66 ' + (x + 1) + ' 58 ' + x + ' 50', '', '#2f9e44', 4) + leaf(x, 56, -30, 0.55) + leaf(x, 56, 210, 0.55);
      if (!grown && on) s += grp(x + 6, 40, 1, path('M-22 -8 L4 -8 L4 14 L-22 14 Z', '#4aa8ff') + path('M4 -2 L22 -12 L24 -8 L4 8 Z', '#4aa8ff') + path('M-22 -4 C-34 -6 -34 12 -22 10', '', '#1976c8', 3) + shine(-14, -2, 3, 6)) + drop(x + 24, 46, 0.6) + drop(x + 18, 58, 0.6) + drop(x + 28, 62, 0.6);
      return s;
    }
    return SV(240, 150, 240, rect(2, 2, 236, 146, '#eef6ff', 14) + sun(120, 24, 11) + pot(64, wet === 0) + pot(176, wet === 1) + txt(64, 134, 'א', 20) + txt(176, 134, 'ב', 20));
  }
  // ---- exercises ----
  function EM(e) { return '<span class="em">' + e + '</span>'; }
  // a first grader looks before she reads: the emoji of a question is shown large, on a tile of its own, and so is the picture of an explanation
  function tile(e, w) { return SV(110, 84, w || 110, rect(3, 3, 104, 78, '#fff6dc', 16, '#ffe2a0', 3) + '<text x="55" y="45" font-size="54" text-anchor="middle" dominant-baseline="central" font-family="Segoe UI Emoji, Noto Color Emoji, Apple Color Emoji, sans-serif">' + e + '</text>'); }
  function big(o) {
    if (o.pic && !o.svg) { o.svg = tile(o.pic); delete o.pic; }
    (o.ex || []).forEach(function (x) { if (x.big && x.ltr) { x.svg = tile(x.big, 130); delete x.big; delete x.ltr; } });
    return o;
  }
  function Q(r, K, o) { if (o.key == null) o.key = o.text + '|' + (o.pic || '') + '|' + o.answer + '|' + (o.kk || ''); return K.q(r, big(o)); }
  function TF(r, K, o, yes) { o.key = 'tf|' + o.text; return K.tf(r, big(o), yes); }
  // answers that are pictures: items are [emoji, name]; the names are the options, the emoji is what the child sees
  function picQ(r, K, o, right, wrong, n) {
    var all = [right].concat(K.sample(r, wrong.filter(function (x) { return x[1] !== right[1]; }), (n || 4) - 1)), h = {};
    all.forEach(function (x) { h[x[1]] = EM(x[0]); });
    o.answer = right[1]; o.options = all.map(function (x) { return x[1]; }); o.optHtml = h;
    return Q(r, K, o);
  }
  function svgQ(r, K, o, names, draw, ans, others) { // answers that are drawings
    var all = [ans].concat(others), h = {};
    all.forEach(function (k) { h[names[k]] = draw(k); });
    o.answer = names[ans]; o.options = all.map(function (k) { return names[k]; }); o.optHtml = h;
    return Q(r, K, o);
  }
  function stmt(r, K, b, tip) { return TF(r, K, { text: b[0], pic: b[3] || null, tip: tip, ex: [{ say: b[2] }] }, b[1]); } // [statement, true / false, explanation, emoji]
  function house(name, tip, gens) { // gens: [weight, function] pairs
    var tot = gens.reduce(function (s, g) { return s + g[0]; }, 0);
    return { name: name, f: function (r, K) { var x = r() * tot, k = 0; while (k < gens.length - 1 && x >= gens[k][0]) { x -= gens[k][0]; k++; } return gens[k][1](r, K, tip); } };
  }
  function others(r, K, n, ans, k) { var a = [], i; for (i = 0; i < n; i++) if (i !== ans) a.push(i); return K.sample(r, a, k); }

  // ================= 1. the five senses =================
  var ORG = [['👁️', 'עַיִן'], ['👂', 'אֹזֶן'], ['👃', 'אַף'], ['👅', 'לָשׁוֹן'], ['✋', 'יָד']];
  var VERB = ['רוֹאִים', 'שׁוֹמְעִים', 'מְרִיחִים', 'טוֹעֲמִים', 'מְמַשְּׁשִׁים'], INORG = ['בָּעֵינַיִם', 'בָּאָזְנַיִם', 'בָּאַף', 'בַּלָּשׁוֹן', 'בַּיָּדַיִם'];
  var SNAME = ['רְאִיָּה', 'שְׁמִיעָה', 'רֵיחַ', 'טַעַם', 'מַגָּע'];
  var SEX = ['בָּעֵינַיִם רוֹאִים צְבָעִים וְצוּרוֹת.', 'בָּאָזְנַיִם שׁוֹמְעִים קוֹלוֹת.', 'בָּאַף מְרִיחִים רֵיחוֹת.', 'בַּלָּשׁוֹן טוֹעֲמִים טְעָמִים.', 'בָּעוֹר שֶׁל הַיָּדַיִם מַרְגִּישִׁים רַךְ, קָשֶׁה, חַם וְקַר.'];
  var SITEM = [ // [emoji, what happens, sense]
    ['🌈', 'הַקֶּשֶׁת צִבְעוֹנִית.', 0], ['🚦', 'הָרַמְזוֹר יָרֹק.', 0], ['⭐', 'הַכּוֹכָב מֵאִיר.', 0], ['🎈', 'הַבָּלוֹן אָדֹם.', 0], ['🖼️', 'הַצִּיּוּר יָפֶה.', 0],
    ['🔔', 'הַפַּעֲמוֹן מְצַלְצֵל.', 1], ['🥁', 'הַתֹּף רוֹעֵם.', 1], ['🐦', 'הַצִּפּוֹר מְצַיֶּצֶת.', 1], ['⏰', 'הַשָּׁעוֹן מְצַלְצֵל.', 1], ['🎺', 'הַחֲצוֹצְרָה מְנַגֶּנֶת.', 1],
    ['🌹', 'לַוֶּרֶד יֵשׁ רֵיחַ טוֹב.', 2], ['🧼', 'לַסַּבּוֹן יֵשׁ רֵיחַ נָעִים.', 2], ['🧦', 'לַגֶּרֶב יֵשׁ רֵיחַ רַע.', 2], ['🍞', 'לַלֶּחֶם יֵשׁ רֵיחַ טָרִי.', 2],
    ['🍋', 'הַלִּימוֹן חָמוּץ.', 3], ['🍫', 'הַשּׁוֹקוֹלָד מָתוֹק.', 3], ['🥨', 'הַבֵּיְגֶלֶה מָלוּחַ.', 3], ['🍉', 'הָאֲבַטִּיחַ מָתוֹק.', 3],
    ['🧸', 'הַדֻּבִּי רַךְ.', 4], ['🌵', 'הַקַּקְטוּס דּוֹקֵר.', 4], ['☕', 'הַכּוֹס חַמָּה.', 4], ['🍦', 'הַגְּלִידָה קָרָה.', 4], ['🐱', 'הַפַּרְוָה נְעִימָה.', 4]
  ];
  function senseItem(r, K, tip) { var it = K.pick(r, SITEM); return picQ(r, K, { text: it[1] + ' אֵיךְ יוֹדְעִים?', pic: it[0], tip: tip, ex: [{ say: SEX[it[2]], big: ORG[it[2]][0], ltr: true }] }, ORG[it[2]], ORG, 4); }
  function senseOrg(r, K, tip) { var k = K.ri(r, 0, 4); return picQ(r, K, { text: 'בַּמֶּה ' + VERB[k] + '?', tip: tip, ex: [{ say: SEX[k], big: ORG[k][0], ltr: true }] }, ORG[k], ORG, 4); }
  function senseVerb(r, K, tip) { var k = K.ri(r, 0, 4); return Q(r, K, { text: 'מָה עוֹשִׂים ' + INORG[k] + '?', pic: ORG[k][0], answer: VERB[k], options: [VERB[k]].concat(K.sample(r, VERB.filter(function (v, i) { return i !== k; }), 2)), tip: tip, ex: [{ say: SEX[k], big: ORG[k][0], ltr: true }] }); }
  var SAFE = [ // [emoji, what happens + question, sense]
    ['🚦', 'הָרַמְזוֹר אָדֹם. אֵיזֶה חוּשׁ אוֹמֵר לַעֲצֹר?', 0], ['🛑', 'יֵשׁ תַּמְרוּר עֲצֹר. אֵיזֶה חוּשׁ מְגַלֶּה?', 0], ['🌅', 'שְׁקִיעָה יָפָה. אֵיזֶה חוּשׁ נֶהֱנֶה?', 0], ['🕳️', 'יֵשׁ בּוֹר בַּדֶּרֶךְ. אֵיזֶה חוּשׁ מְגַלֶּה?', 0],
    ['🚑', 'אַמְבּוּלַנְס צוֹפֵר. אֵיזֶה חוּשׁ מְגַלֶּה?', 1], ['🎵', 'שִׁיר יָפֶה. אֵיזֶה חוּשׁ נֶהֱנֶה?', 1], ['🚗', 'מְכוֹנִית צוֹפֶרֶת מֵאָחוֹר. אֵיזֶה חוּשׁ מַזְהִיר?', 1], ['⏰', 'צִלְצוּל בַּבֹּקֶר. אֵיזֶה חוּשׁ מֵעִיר?', 1],
    ['🔥', 'רֵיחַ שֶׁל עָשָׁן. אֵיזֶה חוּשׁ מַזְהִיר?', 2], ['🌹', 'וֶרֶד רֵיחָנִי. אֵיזֶה חוּשׁ נֶהֱנֶה?', 2], ['🍕', 'רֵיחַ שֶׁל פִּיצָה. אֵיזֶה חוּשׁ מְגַלֶּה?', 2],
    ['🍉', 'אֲבַטִּיחַ מָתוֹק. אֵיזֶה חוּשׁ נֶהֱנֶה?', 3], ['🍲', 'הַמָּרָק מָלוּחַ מִדַּי. אֵיזֶה חוּשׁ מְגַלֶּה?', 3],
    ['☕', 'הַכּוֹס חַמָּה מְאוֹד. אֵיזֶה חוּשׁ מַזְהִיר?', 4], ['🌵', 'קוֹץ דּוֹקֵר. אֵיזֶה חוּשׁ מַזְהִיר?', 4], ['🐱', 'פַּרְוָה רַכָּה. אֵיזֶה חוּשׁ נֶהֱנֶה?', 4]
  ];
  function safeItem(r, K, tip) { var it = K.pick(r, SAFE); return picQ(r, K, { text: it[1], pic: it[0], tip: tip, ex: [{ say: SEX[it[2]], big: ORG[it[2]][0], ltr: true }] }, ORG[it[2]], it[2] === 3 ? ORG.filter(function (o, i) { return i !== 2; }) : it[2] === 2 ? ORG.filter(function (o, i) { return i !== 3; }) : ORG, 4); }
  function senseName(r, K, tip) { var k = K.ri(r, 0, 4); return Q(r, K, { text: 'אֵיזֶה חוּשׁ זֶה?', pic: ORG[k][0], answer: SNAME[k], options: [SNAME[k]].concat(K.sample(r, SNAME.filter(function (v, i) { return i !== k; }), 2)), tip: tip, ex: [{ say: SEX[k], big: ORG[k][0], ltr: true }] }); }
  var BOX = [['רַךְ', 4], ['חָלָק', 4], ['מְצַלְצֵל', 1], ['רוֹעֵשׁ', 1], ['רֵיחָנִי', 2]];
  function box(r, K, tip) { var b = K.pick(r, BOX); return picQ(r, K, { text: 'בְּלִי לִרְאוֹת: אֵיךְ נֵדַע שֶׁהוּא ' + b[0] + '?', pic: '🎁', tip: tip, ex: [{ say: 'כְּשֶׁלֹּא רוֹאִים, חוּשִׁים אֲחֵרִים עוֹזְרִים.' }, { say: SEX[b[1]], big: ORG[b[1]][0], ltr: true }] }, ORG[b[1]], ORG.slice(1), 3); }
  var STF = [
    ['בָּעֵינַיִם רוֹאִים.', true, SEX[0], '👁️'], ['בָּאָזְנַיִם שׁוֹמְעִים.', true, SEX[1], '👂'], ['בָּאַף מְרִיחִים.', true, SEX[2], '👃'], ['בַּלָּשׁוֹן טוֹעֲמִים.', true, SEX[3], '👅'],
    ['בָּאַף שׁוֹמְעִים.', false, SEX[2], '👃'], ['בָּעֵינַיִם טוֹעֲמִים.', false, SEX[0], '👁️'], ['בָּאָזְנַיִם מְרִיחִים.', false, SEX[1], '👂'], ['בַּלָּשׁוֹן רוֹאִים.', false, SEX[3], '👅'],
    ['יֵשׁ לָנוּ חֲמִשָּׁה חוּשִׁים.', true, 'רְאִיָּה, שְׁמִיעָה, רֵיחַ, טַעַם וּמַגָּע: חֲמִשָּׁה חוּשִׁים.', '🖐️'], ['הַחוּשִׁים עוֹזְרִים לָנוּ לְהִזָּהֵר.', true, 'רוֹאִים רַמְזוֹר אָדֹם, שׁוֹמְעִים צְפִירָה, וְנִזְהָרִים.', '🚦']
  ];
  var TOOL = [ // [emoji, name, what it is good for, the need, sense: 0 seeing, 1 hearing]
    ['🔍', 'מַגְדֶּלֶת', 'מַגְדֶּלֶת מַרְאָה דְּבָרִים קְטַנִּים גְּדוֹלִים יוֹתֵר.', 'רוֹצִים לִרְאוֹת נְמָלָה קְטַנָּה.', 0, '🐜'],
    ['👓', 'מִשְׁקָפַיִם', 'מִשְׁקָפַיִם עוֹזְרִים לִרְאוֹת בָּרוּר.', 'הָאוֹתִיּוֹת בַּסֵּפֶר לֹא בְּרוּרוֹת.', 0, '📖'],
    ['🔭', 'טֵלֵסְקוֹפּ', 'טֵלֵסְקוֹפּ מְקָרֵב דְּבָרִים רְחוֹקִים מְאוֹד.', 'רוֹצִים לִרְאוֹת כּוֹכָב רָחוֹק.', 0, '⭐'],
    ['🔦', 'פָּנָס', 'פָּנָס מֵאִיר, וְאָז אֶפְשָׁר לִרְאוֹת בַּחֹשֶׁךְ.', 'חֹשֶׁךְ. לֹא רוֹאִים אֶת הַדֶּרֶךְ.', 0, '🌙'],
    ['📢', 'מֶגָפוֹן', 'מֶגָפוֹן מַגְבִּיר אֶת הַקּוֹל.', 'רוֹצִים שֶׁכָּל הֶחָצֵר תִּשְׁמַע.', 1, '🏫'],
    ['🎧', 'אָזְנִיּוֹת', 'בְּאָזְנִיּוֹת שׁוֹמְעִים בְּלִי לְהַפְרִיעַ לַאֲחֵרִים.', 'רוֹצִים לִשְׁמֹעַ שִׁיר בְּלִי לְהַפְרִיעַ.', 1, '🎵'],
    ['📞', 'טֵלֵפוֹן', 'בַּטֵּלֵפוֹן שׁוֹמְעִים מִי שֶׁנִּמְצָא רָחוֹק.', 'רוֹצִים לִשְׁמֹעַ חָבֵר שֶׁגָּר רָחוֹק.', 1, '🏠']
  ];
  var JUNK = [['⚽', 'כַּדּוּר'], ['🥄', 'כַּפִּית'], ['🧦', 'גֶּרֶב'], ['🎒', 'תִּיק']];
  function toolNeed(r, K, tip) {
    var t = K.pick(r, TOOL), wrong = TOOL.filter(function (x) { return x[4] !== t[4]; }).concat(JUNK);
    return picQ(r, K, { text: t[3] + ' מָה יַעֲזֹר?', pic: t[5], tip: tip, ex: [{ say: t[2], big: t[0], ltr: true }] }, nm(t), wrong.map(nm), 4);
  }
  function toolSense(r, K, tip) { var t = K.pick(r, TOOL), a = ['לִרְאוֹת', 'לִשְׁמֹעַ'][t[4]]; return Q(r, K, { text: 'לְמָה עוֹזֵר הַכְּלִי?', pic: t[0], kk: t[1], answer: a, options: ['לִרְאוֹת', 'לִשְׁמֹעַ', 'לְהָרִיחַ'], tip: tip, ex: [{ say: t[2], big: t[0], ltr: true }] }); }
  var TTF = [
    ['מַגְדֶּלֶת עוֹזֶרֶת לִרְאוֹת דְּבָרִים קְטַנִּים.', true, TOOL[0][2], '🔍'], ['מַגְדֶּלֶת עוֹזֶרֶת לִשְׁמֹעַ.', false, TOOL[0][2], '🔍'],
    ['מִשְׁקָפַיִם עוֹזְרִים לִרְאוֹת טוֹב.', true, TOOL[1][2], '👓'], ['מִשְׁקָפַיִם עוֹזְרִים לְהָרִיחַ.', false, TOOL[1][2], '👓'],
    ['בְּטֵלֵסְקוֹפּ רוֹאִים כּוֹכָבִים רְחוֹקִים.', true, TOOL[2][2], '🔭'], ['פָּנָס עוֹזֵר לִרְאוֹת בַּחֹשֶׁךְ.', true, TOOL[3][2], '🔦'],
    ['מֶגָפוֹן עוֹשֶׂה אֶת הַקּוֹל חָזָק.', true, TOOL[4][2], '📢'], ['מֶגָפוֹן עוֹזֵר לִרְאוֹת רָחוֹק.', false, TOOL[4][2], '📢'],
    ['מַכְשִׁיר שְׁמִיעָה עוֹזֵר לִשְׁמֹעַ.', true, 'מִי שֶׁקָּשֶׁה לוֹ לִשְׁמֹעַ שָׂם מַכְשִׁיר שְׁמִיעָה בָּאֹזֶן.', '👂'], ['אֲנָשִׁים הִמְצִיאוּ אֶת הַמִּשְׁקָפַיִם.', true, 'מִשְׁקָפַיִם הֵם הַמְצָאָה שֶׁל בְּנֵי אָדָם.', '👓'],
    ['מַגְדֶּלֶת גְּדֵלָה עַל עֵץ.', false, 'מַגְדֶּלֶת הִיא הַמְצָאָה שֶׁל בְּנֵי אָדָם.', '🔍'], ['אָזְנִיּוֹת עוֹזְרוֹת לִטְעֹם.', false, TOOL[5][2], '🎧']
  ];
  function bankTF(B) { return function (r, K, tip) { return stmt(r, K, K.pick(r, B), tip); }; }

  // ================= 2. seasons and weather =================
  var SEX2 = ['בַּקַּיִץ חַם וְיָבֵשׁ, וְהַשֶּׁמֶשׁ חֲזָקָה.', 'בַּסְּתָו מִתְקָרֵר, יֵשׁ רוּחַ וְעָלִים נוֹשְׁרִים.', 'בַּחֹרֶף קַר וְיוֹרֵד גֶּשֶׁם.', 'בָּאָבִיב נָעִים, וְהַכֹּל פּוֹרֵחַ.'];
  function sceneOpts(r, K, o, ans, skip) {
    var oth = [0, 1, 2, 3].filter(function (k) { return k !== ans && (skip || []).indexOf(k) < 0; });
    o.ex = o.ex || [{ say: SEX2[ans], svg: scene(ans, 200) }];
    return svgQ(r, K, o, SEAS, function (k) { return scene(k, 120); }, ans, K.shuffle(r, oth));
  }
  var WHEN = [ // [emoji, question, season, seasons left out of the answers]
    ['🏖️', 'מָתַי הוֹלְכִים לַיָּם?', 0], ['☀️', 'מָתַי הֲכִי חַם?', 0], ['🍉', 'מָתַי אוֹכְלִים אֲבַטִּיחַ קַר?', 0], ['🎒', 'מָתַי הַחֹפֶשׁ הַגָּדוֹל?', 0], ['🕶️', 'מָתַי הַיָּמִים הֲכִי אֲרֻכִּים?', 0, [3]],
    ['🍂', 'מָתַי הֶעָלִים נוֹשְׁרִים?', 1], ['🌦️', 'מָתַי יוֹרֵד הַגֶּשֶׁם הָרִאשׁוֹן?', 1, [2]], ['🌬️', 'מָתַי מַתְחִיל לְהִתְקָרֵר?', 1, [2]],
    ['🧥', 'מָתַי לוֹבְשִׁים מְעִיל?', 2], ['☔', 'מָתַי יוֹרֵד הֲכִי הַרְבֵּה גֶּשֶׁם?', 2], ['👢', 'מָתַי נוֹעֲלִים מַגָּפַיִם?', 2], ['🧣', 'מָתַי הֲכִי קַר?', 2], ['🌙', 'מָתַי הַלֵּילוֹת הֲכִי אֲרֻכִּים?', 2, [1]],
    ['🌸', 'מָתַי הַכֹּל פּוֹרֵחַ?', 3], ['🦋', 'מָתַי יֵשׁ הֲמוֹן פַּרְפָּרִים?', 3, [0]], ['🐣', 'מָתַי הַצִּפּוֹרִים בּוֹנוֹת קֵן?', 3, [0]]
  ];
  function seasonWhen(r, K, tip) { var w = K.pick(r, WHEN); return sceneOpts(r, K, { text: w[1], pic: w[0], tip: tip }, w[2], w[3]); }
  function seasonName(r, K, tip) { var k = K.ri(r, 0, 3); return Q(r, K, { text: 'אֵיזוֹ עוֹנָה זֹאת?', svg: scene(k, 220), kk: 's' + k, answer: SEAS[k], options: SEAS.slice(), tip: tip, ex: [{ say: SEX2[k], svg: scene(k, 200) }] }); }
  function seasonNext(r, K, tip) {
    var k = K.ri(r, 0, 3), fw = r() < 0.5, a = (k + (fw ? 1 : 3)) % 4, ART = ['הַקַּיִץ', 'הַסְּתָו', 'הַחֹרֶף', 'הָאָבִיב'];
    return sceneOpts(r, K, { text: fw ? 'מָה בָּא אַחֲרֵי ' + ART[k] + '?' : 'מָה בָּא לִפְנֵי ' + ART[k] + '?', tip: tip, ex: [{ say: 'הָעוֹנוֹת חוֹזְרוֹת בְּסֵדֶר קָבוּעַ: סְתָו, חֹרֶף, אָבִיב, קַיִץ.' }, { say: (fw ? 'אַחֲרֵי ' : 'לִפְנֵי ') + ART[k] + ' בָּא ' + ART[a] + '.', svg: scene(a, 200) }] }, a);
  }
  var WEX = ['בְּיוֹם שֶׁמֶשׁ הַשָּׁמַיִם בְּהִירִים וְחַם.', 'עֲנָנִים מְכַסִּים אֶת הַשָּׁמַיִם.', 'גֶּשֶׁם הוּא טִפּוֹת מַיִם שֶׁיּוֹרְדוֹת מֵהֶעָנָן.', 'רוּחַ מְזִיזָה עָלִים וַעֲנָפִים.', 'בָּרָד הוּא כַּדּוּרִים קְטַנִּים שֶׁל קֶרַח.', 'שֶׁלֶג הוּא פְּתִיתִים לְבָנִים וְקָרִים.', 'בְּסוּפָה רוֹאִים בָּרָק וְשׁוֹמְעִים רַעַם.'];
  function weaName(r, K, tip) { var k = K.ri(r, 0, 6); return Q(r, K, { text: 'מָה רוֹאִים בַּצִּיּוּר?', svg: weather(k, 150), kk: 'w' + k, answer: WEA[k], options: [WEA[k]].concat(K.sample(r, [0, 1, 2, 3, 4, 5, 6].filter(function (i) { return i !== k && !(i === 1 && (k === 2 || k === 4 || k === 5 || k === 6)); }), 2).map(function (i) { return WEA[i]; })), tip: tip, ex: [{ say: WEX[k], svg: weather(k, 150) }] }); }
  function weaPick(r, K, tip) {
    var k = K.ri(r, 0, 6), ART = ['שֶׁמֶשׁ', 'עֲנָנִים', 'גֶּשֶׁם', 'רוּחַ', 'בָּרָד', 'שֶׁלֶג', 'בְּרָקִים'];
    return svgQ(r, K, { text: 'אֵיפֹה יֵשׁ ' + ART[k] + '?', tip: tip, ex: [{ say: WEX[k], svg: weather(k, 150) }] }, WEA, function (i) { return weather(i, 100); }, k, K.sample(r, [[1, 2, 3, 5], [0, 3], [0, 1, 3, 5, 6], [0, 1, 2, 5], [0, 1, 3, 5], [0, 1, 2, 3], [0, 1, 2, 3]][k], 2));
  }
  var WEAR = [['☂️', 'מִטְרִיָּה'], ['🧥', 'מְעִיל'], ['🧣', 'צָעִיף'], ['👢', 'מַגָּפַיִם'], ['🧢', 'כּוֹבַע'], ['🕶️', 'מִשְׁקְפֵי שֶׁמֶשׁ'], ['👕', 'חֻלְצָה קְצָרָה']];
  var TAKE = [ // [weather picture, question, the thing, wrong things, explanation]
    [2, 'יוֹרֵד גֶּשֶׁם. מָה לוֹקְחִים?', 0, [4, 5, 6], 'מִטְרִיָּה שׁוֹמֶרֶת שֶׁלֹּא נֵרָטֵב בַּגֶּשֶׁם.'], [2, 'יֵשׁ שְׁלוּלִיּוֹת. מָה נוֹעֲלִים?', 3, [4, 5, 6], 'בְּמַגָּפַיִם הָרַגְלַיִם נִשְׁאָרוֹת יְבֵשׁוֹת.'],
    [5, 'קַר מְאוֹד. מָה לוֹבְשִׁים?', 1, [5, 6], 'מְעִיל שׁוֹמֵר עַל חֹם הַגּוּף.'], [3, 'רוּחַ קָרָה. מָה שָׂמִים עַל הַצַּוָּאר?', 2, [4, 5, 6], 'צָעִיף מְחַמֵּם אֶת הַצַּוָּאר.'],
    [0, 'שֶׁמֶשׁ חֲזָקָה. מָה שָׂמִים עַל הָרֹאשׁ?', 4, [0, 1, 3], 'כּוֹבַע מֵגֵן עַל הָרֹאשׁ מֵהַשֶּׁמֶשׁ.'], [0, 'הַשֶּׁמֶשׁ מְסַנְוֶרֶת. מָה מַרְכִּיבִים?', 5, [0, 2, 3], 'מִשְׁקְפֵי שֶׁמֶשׁ מְגִנִּים עַל הָעֵינַיִם.'],
    [0, 'חַם מְאוֹד. מָה לוֹבְשִׁים?', 6, [1, 2, 3], 'בְּיוֹם חַם לוֹבְשִׁים בֶּגֶד קַל וְקָצָר.']
  ];
  function weaTake(r, K, tip) { var t = K.pick(r, TAKE); return picQ(r, K, { text: t[1], svg: weather(t[0], 130), kk: 't' + t[2], tip: tip, ex: [{ say: t[4], big: WEAR[t[2]][0], ltr: true }] }, WEAR[t[2]], t[3].map(function (i) { return WEAR[i]; }), 4); }
  var WTF = [
    ['גֶּשֶׁם יוֹרֵד מֵעֲנָנִים.', true, WEX[2], '🌧️'], ['בָּרָד הוּא כַּדּוּרִים שֶׁל קֶרַח.', true, WEX[4]], ['שֶׁלֶג הוּא חַם.', false, WEX[5], '❄️'], ['אַחֲרֵי גֶּשֶׁם יֵשׁ שְׁלוּלִיּוֹת.', true, 'מֵי הַגֶּשֶׁם נֶאֱסָפִים בִּשְׁלוּלִיּוֹת.', '🌧️'],
    ['רוּחַ מְזִיזָה אֶת הֶעָלִים.', true, WEX[3], '🍃'], ['קֹדֶם רוֹאִים בָּרָק, וְאַחַר כָּךְ שׁוֹמְעִים רַעַם.', true, 'הַבָּרָק מֵאִיר, וְהָרַעַם מַגִּיעַ אַחֲרָיו.', '⚡'], ['בְּיוֹם גָּשׁוּם אֵין עֲנָנִים.', false, 'הַגֶּשֶׁם יוֹרֵד מֵהָעֲנָנִים.', '🌧️'],
    ['קֶשֶׁת נִרְאֵית כְּשֶׁיֵּשׁ גַּם גֶּשֶׁם וְגַם שֶׁמֶשׁ.', true, 'אוֹר הַשֶּׁמֶשׁ עוֹבֵר בְּטִפּוֹת הַגֶּשֶׁם, וְרוֹאִים קֶשֶׁת.', '🌈'], ['שֶׁלֶג יוֹרֵד כְּשֶׁחַם מְאוֹד.', false, 'שֶׁלֶג יוֹרֵד רַק כְּשֶׁקַּר מְאוֹד.', '❄️']
  ];
  // instruments: two of a kind to compare
  function cmpThermo(r, K, tip) {
    var a = K.ri(r, 1, 9), b = K.ri(r, 1, 9), hot = r() < 0.5; if (a === b) b = a > 5 ? a - 3 : a + 3;
    var ans = (a > b) === hot ? 'א' : 'ב';
    return Q(r, K, { text: hot ? 'אֵיפֹה חַם יוֹתֵר?' : 'אֵיפֹה קַר יוֹתֵר?', svg: two(thermo(64, a), thermo(176, b)), kk: 'th' + a + '.' + b, answer: ans, options: ['א', 'ב'], keep: true, tip: tip,
      ex: [{ say: 'זֶה מַדְחֹם. כְּשֶׁחַם, הַקַּו הָאָדֹם עוֹלֶה.', svg: two(thermo(64, a), thermo(176, b)) }, { say: hot ? 'הַקַּו הַגָּבוֹהַּ יוֹתֵר: שָׁם חַם יוֹתֵר.' : 'הַקַּו הַנָּמוּךְ יוֹתֵר: שָׁם קַר יוֹתֵר.' }] });
  }
  function cmpRain(r, K, tip) {
    var a = K.ri(r, 0, 9), b = K.ri(r, 0, 9), more = r() < 0.6; if (a === b) b = a > 5 ? a - 3 : a + 3;
    var ans = (a > b) === more ? 'א' : 'ב';
    return Q(r, K, { text: more ? 'מָתַי יָרַד יוֹתֵר גֶּשֶׁם?' : 'מָתַי יָרַד פָּחוֹת גֶּשֶׁם?', svg: two(gauge(64, a), gauge(176, b)), kk: 'rg' + a + '.' + b, answer: ans, options: ['א', 'ב'], keep: true, tip: tip,
      ex: [{ say: 'זֶה מַד גֶּשֶׁם. הַגֶּשֶׁם נֶאֱסָף בַּכְּלִי.', svg: two(gauge(64, a), gauge(176, b)) }, { say: more ? 'יוֹתֵר מַיִם בַּכְּלִי: יָרַד יוֹתֵר גֶּשֶׁם.' : 'פָּחוֹת מַיִם בַּכְּלִי: יָרַד פָּחוֹת גֶּשֶׁם.' }] });
  }
  function cmpWind(r, K, tip) {
    var P = K.pick(r, [[0, 1], [0, 2], [1, 2], [1, 0], [2, 0], [2, 1]]), strong = r() < 0.6, ans = (P[0] > P[1]) === strong ? 'א' : 'ב', pic = two(flag(48, P[0]), flag(160, P[1]));
    return Q(r, K, { text: strong ? 'אֵיפֹה הָרוּחַ חֲזָקָה יוֹתֵר?' : 'אֵיפֹה הָרוּחַ חַלָּשָׁה יוֹתֵר?', svg: pic, kk: 'wd' + P.join('.'), answer: ans, options: ['א', 'ב'], keep: true, tip: tip,
      ex: [{ say: 'רוּחַ חֲזָקָה מוֹתַחַת אֶת הַדֶּגֶל. בְּלִי רוּחַ הַדֶּגֶל תָּלוּי לְמַטָּה.', svg: pic }] });
  }
  var TQ = [['בַּמֶּה מוֹדְדִים כַּמָּה חַם?', 0, 'מַדְחֹם מוֹדֵד כַּמָּה חַם וְכַמָּה קַר.'], ['בַּמֶּה מוֹדְדִים כַּמָּה גֶּשֶׁם יָרַד?', 1, 'מַד גֶּשֶׁם אוֹסֵף אֶת הַגֶּשֶׁם שֶׁיָּרַד.'], ['מָה מַרְאֶה מֵאֵיפֹה הָרוּחַ נוֹשֶׁבֶת?', 2, 'הַשַּׁבְשֶׁבֶת מִסְתּוֹבֶבֶת עִם הָרוּחַ, וּמַרְאָה אֶת הַכִּוּוּן שֶׁלָּהּ.'],
    ['מָה מוֹדֵד אִם קַר בַּחוּץ?', 0, 'מַדְחֹם מוֹדֵד כַּמָּה חַם וְכַמָּה קַר.'], ['מָה מִסְתּוֹבֵב כְּשֶׁיֵּשׁ רוּחַ?', 2, 'הַשַּׁבְשֶׁבֶת מִסְתּוֹבֶבֶת עִם הָרוּחַ.'], ['מָה מִתְמַלֵּא בְּמַיִם בְּיוֹם גָּשׁוּם?', 1, 'מַד גֶּשֶׁם אוֹסֵף אֶת הַגֶּשֶׁם שֶׁיָּרַד.']];
  function toolPick(r, K, tip) { var t = K.pick(r, TQ); return svgQ(r, K, { text: t[0], tip: tip, ex: [{ say: t[2], svg: tool(t[1], 90) }] }, TOOLS, function (k) { return tool(k, 60); }, t[1], [0, 1, 2].filter(function (k) { return k !== t[1]; })); }
  function toolName(r, K, tip) { var k = K.ri(r, 0, 2), W = ['כַּמָּה חַם', 'כַּמָּה גֶּשֶׁם יָרַד', 'אֶת כִּוּוּן הָרוּחַ']; return Q(r, K, { text: 'מָה מוֹדֵד הַמַּכְשִׁיר?', svg: tool(k, 80), kk: 'tn' + k, answer: W[k], options: W.slice(), tip: tip, ex: [{ say: TQ[k][2], svg: tool(k, 90) }] }); }
  var HOL = [ // [holiday, emoji, season, seasons left out, explanation]
    ['סֻכּוֹת', '🌴', 1, [0], 'סֻכּוֹת הוּא חַג הָאָסִיף, בַּסְּתָו.'], ['רֹאשׁ הַשָּׁנָה', '🍎', 1, [0], 'רֹאשׁ הַשָּׁנָה חָל בִּתְחִלַּת הַסְּתָו.'], ['חֲנֻכָּה', '🕎', 2, [1], 'חֲנֻכָּה חָל בַּחֹרֶף, כְּשֶׁהַלֵּילוֹת אֲרֻכִּים.'],
    ['ט"וּ בִּשְׁבָט', '🌳', 2, [3], 'ט"וּ בִּשְׁבָט חָל בַּחֹרֶף, כְּשֶׁהַשְּׁקֵדִיָּה פּוֹרַחַת.'], ['פֶּסַח', '🌷', 3, [], 'פֶּסַח הוּא חַג הָאָבִיב.'], ['ל"ג בָּעֹמֶר', '🔥', 3, [0], 'ל"ג בָּעֹמֶר חָל בָּאָבִיב.']
  ];
  function holSeason(r, K, tip) { var h = K.pick(r, HOL); return sceneOpts(r, K, { text: 'מָתַי חָל ' + h[0] + '?', pic: h[1], tip: tip, ex: [{ say: h[4], svg: scene(h[2], 200) }] }, h[2], h[3]); }
  var NICK = [['חַג הָאָבִיב', 'פֶּסַח', 'פֶּסַח חָל בָּאָבִיב, וְנִקְרָא גַּם חַג הָאָבִיב.'], ['חַג הָאָסִיף', 'סֻכּוֹת', 'בְּסֻכּוֹת אוֹסְפִים אֶת הַיְּבוּל מֵהַשָּׂדֶה.'], ['חַג הַקָּצִיר', 'שָׁבוּעוֹת', 'בְּשָׁבוּעוֹת קוֹצְרִים אֶת הַחִטָּה.'], ['חַג הָאִילָנוֹת', 'ט"וּ בִּשְׁבָט', 'בְּט"וּ בִּשְׁבָט נוֹטְעִים עֵצִים.']];
  function holNick(r, K, tip) { var n = K.pick(r, NICK); return Q(r, K, { text: 'אֵיזֶה חַג הוּא ' + n[0] + '?', answer: n[1], options: [n[1]].concat(K.sample(r, ['פֶּסַח', 'סֻכּוֹת', 'שָׁבוּעוֹת', 'ט"וּ בִּשְׁבָט', 'חֲנֻכָּה'].filter(function (x) { return x !== n[1]; }), 2)), tip: tip, ex: [{ say: n[2] }] }); }
  var DTF = [
    ['בַּקַּיִץ הַיּוֹם אָרֹךְ וְהַלַּיְלָה קָצָר.', true, 'בַּקַּיִץ הַשֶּׁמֶשׁ שׁוֹקַעַת מְאֻחָר, וְהַיּוֹם אָרֹךְ.', '☀️'], ['בַּחֹרֶף מַחְשִׁיךְ מֻקְדָּם.', true, 'בַּחֹרֶף הַיּוֹם קָצָר וְהַלַּיְלָה אָרֹךְ.', '🌙'], ['בַּחֹרֶף הַיּוֹם אָרֹךְ מְאוֹד.', false, 'בַּחֹרֶף הַיּוֹם קָצָר וְהַלַּיְלָה אָרֹךְ.', '🌙'],
    ['בַּקַּיִץ הַלַּיְלָה אָרֹךְ מֵהַיּוֹם.', false, 'בַּקַּיִץ הַיּוֹם אָרֹךְ וְהַלַּיְלָה קָצָר.', '☀️'], ['בַּקַּיִץ הָאֲדָמָה יְבֵשָׁה.', true, 'בַּקַּיִץ בְּיִשְׂרָאֵל כִּמְעַט לֹא יוֹרֵד גֶּשֶׁם.', '☀️'], ['בַּחֹרֶף יֵשׁ שְׁלוּלִיּוֹת.', true, 'בַּחֹרֶף יוֹרֵד גֶּשֶׁם, וְהָאֲדָמָה רְטֻבָּה.', '🌧️'],
    ['בַּקַּיִץ יוֹרֵד אֶצְלֵנוּ הַרְבֵּה גֶּשֶׁם.', false, 'בַּקַּיִץ בְּיִשְׂרָאֵל כִּמְעַט לֹא יוֹרֵד גֶּשֶׁם.', '☔'], ['הַגֶּשֶׁם הָרִאשׁוֹן נִקְרָא יוֹרֶה.', true, 'הַיּוֹרֶה יוֹרֵד בַּסְּתָו.', '🌦️'], ['בָּאָבִיב הַשָּׂדוֹת מְלֵאִים פְּרָחִים.', true, SEX2[3], '🌼'],
    ['הֶחָצָב מְבַשֵּׂר אֶת הַסְּתָו.', true, 'הֶחָצָב פּוֹרֵחַ בְּסוֹף הַקַּיִץ, וְאָז יוֹדְעִים שֶׁהַסְּתָו קָרוֹב.', '🌾'], ['הַשְּׁקֵדִיָּה פּוֹרַחַת בַּחֹרֶף.', true, 'הַשְּׁקֵדִיָּה פּוֹרַחַת בִּסְבִיבוֹת ט"וּ בִּשְׁבָט.', '🌸'], ['חֲנֻכָּה חָל בַּקַּיִץ.', false, HOL[2][4], '🕎'],
    ['פֶּסַח חָל בָּאָבִיב.', true, HOL[4][4], '🌷'], ['סֻכּוֹת חָל בַּסְּתָו.', true, HOL[0][4], '🌴'], ['ט"וּ בִּשְׁבָט חָל בַּקַּיִץ.', false, HOL[3][4], '🌳'], ['יֵשׁ אַרְבַּע עוֹנוֹת בַּשָּׁנָה.', true, 'קַיִץ, סְתָו, חֹרֶף וְאָבִיב: אַרְבַּע עוֹנוֹת.', '📅']
  ];

  // ================= 3. plants =================
  var PEX = ['הַשֹּׁרֶשׁ נִמְצָא בָּאֲדָמָה.', 'הַגִּבְעוֹל מַחֲזִיק אֶת הֶעָלִים וְאֶת הַפְּרָחִים.', 'הֶעָלֶה יָרֹק וְשָׁטוּחַ.', 'הַפֶּרַח צִבְעוֹנִי, בְּרֹאשׁ הַצֶּמַח.', 'הַפְּרִי גָּדֵל מֵהַפֶּרַח.', 'הַזְּרָעִים נִמְצָאִים בְּתוֹךְ הַפְּרִי.'];
  function partName(r, K, tip) { var k = K.ri(r, 0, 5); return Q(r, K, { text: 'אֵיזֶה חֵלֶק מְסֻמָּן?', svg: plant(k, 190), kk: 'p' + k, answer: PARTS[k], options: [PARTS[k]].concat(others(r, K, 6, k, 3).map(function (i) { return PARTS[i]; })), tip: tip, ex: [{ say: PEX[k], svg: plant(k, 200) }] }); }
  function partPick(r, K, tip) {
    var k = K.ri(r, 0, 5), ART = ['הַשֹּׁרֶשׁ', 'הַגִּבְעוֹל', 'הֶעָלֶה', 'הַפֶּרַח', 'הַפְּרִי', 'הַזֶּרַע'];
    var three = K.shuffle(r, [k].concat(others(r, K, 6, k, 2))), L3 = ['א', 'ב', 'ג'];
    return Q(r, K, { text: 'אֵיפֹה ' + ART[k] + '?', svg: plant(null, 200, three), kk: 'pp' + three.join(''), answer: L3[three.indexOf(k)], options: L3, keep: true, tip: tip, ex: [{ say: PEX[k], svg: plant(k, 200) }] });
  }
  var EAT = [ // [emoji, name with the article, part, explanation]
    ['🥕', 'בַּגֶּזֶר', 0, 'הַגֶּזֶר הוּא שֹׁרֶשׁ. הוּא גָּדֵל בְּתוֹךְ הָאֲדָמָה.'], ['🥬', 'בַּחַסָּה', 2, 'בַּחַסָּה אוֹכְלִים אֶת הֶעָלִים.'], ['🍅', 'בָּעַגְבָנִיָּה', 4, 'הָעַגְבָנִיָּה הִיא פְּרִי. יֵשׁ בָּהּ זְרָעִים.'],
    ['🥒', 'בַּמְּלָפְפוֹן', 4, 'הַמְּלָפְפוֹן הוּא פְּרִי. יֵשׁ בּוֹ זְרָעִים.'], ['🍎', 'בַּתַּפּוּחַ', 4, 'הַתַּפּוּחַ הוּא פְּרִי. בְּתוֹכוֹ יֵשׁ זְרָעִים.'], ['🌽', 'בַּתִּירָס', 5, 'גַּרְעִינֵי הַתִּירָס הֵם זְרָעִים.'],
    ['🥜', 'בַּבָּטְנִים', 5, 'הַבָּטְנִים הֵם זְרָעִים.'], ['🥦', 'בַּבְּרוֹקוֹלִי', 3, 'בַּבְּרוֹקוֹלִי אוֹכְלִים אֶת נִצָּנֵי הַפְּרָחִים.'], ['🍊', 'בַּתַּפּוּז', 4, 'הַתַּפּוּז הוּא פְּרִי. יֵשׁ בּוֹ זְרָעִים.']
  ];
  function partEat(r, K, tip) { var e = K.pick(r, EAT), W = ['שֹׁרֶשׁ', 'גִּבְעוֹל', 'עָלִים', 'פֶּרַח', 'פְּרִי', 'זְרָעִים']; return Q(r, K, { text: 'מָה אוֹכְלִים ' + e[1] + '?', pic: e[0], answer: W[e[2]], options: [W[e[2]]].concat(K.sample(r, (e[2] === 4 ? [0, 2, 3] : e[2] === 5 ? [0, 2, 3] : [0, 2, 3, 4, 5]).filter(function (i) { return i !== e[2]; }).map(function (i) { return W[i]; }), 2)), tip: tip, ex: [{ say: e[3], big: e[0], ltr: true }] }); }
  var PTF = [
    ['הַשֹּׁרֶשׁ גָּדֵל בְּתוֹךְ הָאֲדָמָה.', true, PEX[0], '🌱'], ['הַפֶּרַח גָּדֵל בְּתוֹךְ הָאֲדָמָה.', false, PEX[3], '🌷'], ['בְּתוֹךְ הַפְּרִי יֵשׁ זְרָעִים.', true, PEX[5], '🍎'], ['הֶעָלִים שֶׁל רֹב הַצְּמָחִים יְרֻקִּים.', true, PEX[2], '🍃'],
    ['מִזֶּרַע יָכוֹל לִגְדֹּל צֶמַח חָדָשׁ.', true, 'כְּשֶׁזֶּרַע נוֹבֵט, גָּדֵל מִמֶּנּוּ צֶמַח חָדָשׁ.', '🌱'], ['הַגִּבְעוֹל מַחֲזִיק אֶת הֶעָלִים.', true, PEX[1], '🌿'], ['הַשֹּׁרֶשׁ צוֹמֵחַ בְּרֹאשׁ הַצֶּמַח.', false, PEX[0], '🌱']
  ];
  var FEX = ['לָעֵץ יֵשׁ גֶּזַע אֶחָד, עָבֶה וְקָשֶׁה. הוּא גָּבוֹהַּ.', 'לַשִּׂיחַ יֵשׁ כַּמָּה עֲנָפִים קָשִׁים שֶׁיּוֹצְאִים מֵהָאֲדָמָה.', 'לָעֵשֶׂב יֵשׁ גִּבְעוֹל רַךְ וְיָרֹק. הוּא נָמוּךְ.'];
  function formName(r, K, tip) { var k = K.ri(r, 0, 2), v = K.ri(r, 0, 2); return Q(r, K, { text: 'מָה זֶה?', svg: form(k, v, 150), kk: 'f' + k + v, answer: FORMS[k], options: FORMS.slice(), keep: true, tip: tip, ex: [{ say: FEX[k], svg: form(k, v, 150) }] }); }
  var FQ = [['לְמִי יֵשׁ גֶּזַע עָבֶה?', 0], ['מִי הֲכִי גָּבוֹהַּ?', 0], ['עַל מִי אֶפְשָׁר לְטַפֵּס?', 0], ['לְמִי יֵשׁ גִּבְעוֹל רַךְ וְיָרֹק?', 2], ['מִי הֲכִי נָמוּךְ?', 2], ['לְמִי יֵשׁ כַּמָּה עֲנָפִים מֵהָאֲדָמָה?', 1], ['אֵיפֹה הָעֵץ?', 0], ['אֵיפֹה הַשִּׂיחַ?', 1], ['אֵיפֹה הָעֵשֶׂב?', 2]];
  function formPick(r, K, tip) { var q = K.pick(r, FQ), v = K.ri(r, 0, 2); return svgQ(r, K, { text: q[0], tip: tip, ex: [{ say: FEX[q[1]], svg: form(q[1], v, 150) }] }, FORMS, function (k) { return form(k, v, 100); }, q[1], [0, 1, 2].filter(function (k) { return k !== q[1]; })); }
  var KNOWN = [['🍋', 'עַל מָה גָּדֵל לִימוֹן?', 0], ['🍊', 'עַל מָה גָּדֵל תַּפּוּז?', 0], ['🍎', 'עַל מָה גָּדֵל תַּפּוּחַ?', 0], ['🌴', 'מָה הוּא דֶּקֶל?', 0], ['🌳', 'מָה הוּא אַלּוֹן?', 0], ['🌲', 'מָה הוּא בְּרוֹשׁ?', 0],
    ['🌹', 'עַל מָה גָּדֵל וֶרֶד?', 1], ['🌺', 'מָה הוּא הַרְדּוּף?', 1], ['🌿', 'מָה הוּא רוֹזְמָרִין?', 1],
    ['🍀', 'מָה הוּא תִּלְתָּן?', 2], ['🌱', 'מָה הוּא דֶּשֶׁא?', 2], ['🌷', 'מָה הִיא כַּלָּנִית?', 2], ['🌼', 'מָה הִיא חַרְצִית?', 2], ['🍃', 'מָה הִיא נַעֲנַע?', 2]];
  function formKnown(r, K, tip) { var p = K.pick(r, KNOWN); return Q(r, K, { text: p[1], pic: p[0], answer: FORMS[p[2]], options: FORMS.slice(), keep: true, tip: tip, ex: [{ say: FEX[p[2]], svg: form(p[2], 0, 150) }] }); }
  var STG = ['זֶרַע', 'נֶבֶט', 'צֶמַח צָעִיר', 'פְּרִיחָה', 'פְּרִי'];
  var GEX = ['הַכֹּל מַתְחִיל מִזֶּרַע בָּאֲדָמָה.', 'הַזֶּרַע נוֹבֵט: יוֹצְאִים שֹׁרֶשׁ וְנֶבֶט קָטָן.', 'הַצֶּמַח צוֹמֵחַ וּמְגַדֵּל עָלִים.', 'הַצֶּמַח פּוֹרֵחַ.', 'מֵהַפֶּרַח גָּדֵל פְּרִי, וּבוֹ זְרָעִים חֲדָשִׁים.'];
  function stageNext(r, K, tip) {
    var fw = r() < 0.6, k = fw ? K.ri(r, 0, 3) : K.ri(r, 1, 4), a = fw ? k + 1 : k - 1;
    return svgQ(r, K, { text: fw ? 'מָה יִקְרֶה אַחַר כָּךְ?' : 'מָה הָיָה קֹדֶם?', svg: stage(k, 120), kk: 'g' + k, tip: tip, ex: [{ say: GEX[k], svg: stage(k, 120) }, { say: GEX[a], svg: stage(a, 120) }] }, STG, function (i) { return stage(i, 90); }, a, K.sample(r, [0, 1, 2, 3, 4].filter(function (i) { return i !== a && i !== k; }), 2));
  }
  var SW = [['נְבִיטָה', 1, 'נְבִיטָה: מֵהַזֶּרַע יוֹצֵא נֶבֶט קָטָן.'], ['פְּרִיחָה', 3, 'פְּרִיחָה: הַצֶּמַח מְגַדֵּל פְּרָחִים.'], ['צְמִיחָה', 2, 'צְמִיחָה: הַצֶּמַח גָּדֵל וּמִתְאָרֵךְ.']];
  function stageWord(r, K, tip) { var w = K.pick(r, SW); return svgQ(r, K, { text: 'אֵיפֹה רוֹאִים ' + w[0] + '?', tip: tip, ex: [{ say: w[2], svg: stage(w[1], 120) }] }, STG, function (i) { return stage(i, 90); }, w[1], w[1] === 2 ? [0] : w[1] === 1 ? [0, 3] : [0, 1]); }
  var SEEDS = ['שְׁעוּעִית', 'חִטָּה', 'עֲדָשִׁים', 'חוּמוּס'];
  function potQ(r, K, tip) {
    var wet = K.ri(r, 0, 1), grown = r() < 0.5, s = K.pick(r, SEEDS), pic = pots(wet, grown);
    return Q(r, K, { text: grown ? 'זָרַעְנוּ ' + s + '. אֵיזֶה עָצִיץ קִבֵּל מַיִם?' : 'זָרַעְנוּ ' + s + '. אֵיפֹה הַזֶּרַע יִנְבֹּט?', svg: pic, kk: 'pt' + wet + grown + s, answer: ['א', 'ב'][wet], options: ['א', 'ב'], keep: true, tip: tip,
      ex: [{ say: 'זֶרַע צָרִיךְ מַיִם כְּדֵי לִנְבֹּט.', svg: pots(wet, false) }, { say: 'רַק בֶּעָצִיץ שֶׁקִּבֵּל מַיִם צָמַח נֶבֶט.', svg: pots(wet, true) }] });
  }
  var GTF = [
    ['זֶרַע צָרִיךְ מַיִם כְּדֵי לִנְבֹּט.', true, 'בְּלִי מַיִם הַזֶּרַע לֹא נוֹבֵט.', '💧'], ['זֶרַע יָבֵשׁ נוֹבֵט בְּלִי מַיִם.', false, 'בְּלִי מַיִם הַזֶּרַע לֹא נוֹבֵט.', '🌰'], ['בַּסְּתָו יֵשׁ עֵצִים שֶׁהֶעָלִים שֶׁלָּהֶם נוֹשְׁרִים.', true, 'נְשִׁירַת הֶעָלִים נִקְרֵאת שַׁלֶּכֶת.', '🍂'],
    ['שַׁלֶּכֶת הִיא נְשִׁירָה שֶׁל עָלִים.', true, 'בַּשַּׁלֶּכֶת הֶעָלִים מַצְהִיבִים וְנוֹשְׁרִים.', '🍂'], ['אַחֲרֵי הַגֶּשֶׁם הָרִאשׁוֹן נוֹבְטִים עֲשָׂבִים.', true, 'הַגֶּשֶׁם מַרְטִיב אֶת הַזְּרָעִים שֶׁבָּאֲדָמָה, וְהֵם נוֹבְטִים.', '🌱'],
    ['פֶּרַח שֶׁקָּמַל נִרְאֶה רַעֲנָן.', false, 'פֶּרַח שֶׁקָּמַל מִתְיַבֵּשׁ וְנוֹפֵל.', '🥀'], ['בְּלִי מַיִם הַצֶּמַח קָמֵל.', true, 'צֶמַח שֶׁלֹּא מְקַבֵּל מַיִם מִתְיַבֵּשׁ.', '🥀'], ['בָּאָבִיב הַרְבֵּה צְמָחִים פּוֹרְחִים.', true, SEX2[3], '🌸'],
    ['בַּקַּיִץ הַרְבֵּה עֲשָׂבִים מִתְיַבְּשִׁים.', true, 'בַּקַּיִץ חַם וְאֵין גֶּשֶׁם, וְהָעֲשָׂבִים מַצְהִיבִים.', '🌾'], ['מֵהַפֶּרַח גָּדֵל פְּרִי.', true, GEX[4], '🍎']
  ];

  // ================= 4. animals =================
  var COV = ['נוֹצוֹת', 'פַּרְוָה', 'קַשְׂקַשִּׂים', 'שִׁרְיוֹן'], CEX = ['גּוּף הָעוֹפוֹת מְכֻסֶּה נוֹצוֹת.', 'הַגּוּף מְכֻסֶּה פַּרְוָה שֶׁל שְׂעָרוֹת.', 'הַגּוּף מְכֻסֶּה קַשְׂקַשִּׂים קְטַנִּים.', 'שִׁרְיוֹן קָשֶׁה מֵגֵן עַל הַגּוּף.'];
  var AN = [ // [emoji, name, name with "to", cover, how it moves, legs]
    ['🦆', 'בַּרְוָז', 'לַבַּרְוָז', 0, 0, 2], ['🦉', 'יַנְשׁוּף', 'לַיַּנְשׁוּף', 0, 0, 2], ['🐓', 'תַּרְנְגוֹל', 'לַתַּרְנְגוֹל', 0, 3, 2], ['🦅', 'נֶשֶׁר', 'לַנֶּשֶׁר', 0, 0, 2], ['🐦', 'צִפּוֹר', 'לַצִּפּוֹר', 0, 0, 2], ['🦜', 'תֻּכִּי', 'לַתֻּכִּי', 0, 0, 2],
    ['🐱', 'חָתוּל', 'לֶחָתוּל', 1, 3, 4], ['🐶', 'כֶּלֶב', 'לַכֶּלֶב', 1, 3, 4], ['🐰', 'אַרְנָב', 'לָאַרְנָב', 1, 4, 4], ['🦊', 'שׁוּעָל', 'לַשּׁוּעָל', 1, 3, 4], ['🐻', 'דֹּב', 'לַדֹּב', 1, 3, 4], ['🐒', 'קוֹף', 'לַקּוֹף', 1, 3, -1],
    ['🐟', 'דָּג', 'לַדָּג', 2, 1, 0], ['🐍', 'נָחָשׁ', 'לַנָּחָשׁ', 2, 2, 0], ['🦎', 'לְטָאָה', 'לַלְּטָאָה', 2, 3, 4], ['🐊', 'תַּנִּין', 'לַתַּנִּין', 2, 3, 4],
    ['🐢', 'צָב', 'לַצָּב', 3, 3, 4]
  ];
  function nm(x) { return [x[0], x[1]]; }
  function covName(r, K, tip) { var a = K.pick(r, AN); return Q(r, K, { text: 'מָה מְכַסֶּה אֶת הַגּוּף?', pic: a[0], kk: a[1], answer: COV[a[3]], options: [COV[a[3]]].concat(K.sample(r, COV.filter(function (c, i) { return i !== a[3] && !(a[1] === 'צָב' && i === 2); }), 2)), tip: tip, ex: [{ say: CEX[a[3]], big: a[0], ltr: true }] }); }
  function covPick(r, K, tip) { var k = K.ri(r, 0, 3), a = K.pick(r, AN.filter(function (x) { return x[3] === k; })); return picQ(r, K, { text: 'לְמִי יֵשׁ ' + COV[k] + '?', kk: a[1], tip: tip, ex: [{ say: CEX[k], big: a[0], ltr: true }] }, nm(a), AN.filter(function (x) { return x[3] !== k && !(k === 2 && x[1] === 'צָב') && !(k === 3 && x[1] === 'תַּנִּין'); }).map(nm), 4); }
  var CTF = [['לְצִפּוֹרִים יֵשׁ נוֹצוֹת.', true, CEX[0], '🐦'], ['לְדָגִים יֵשׁ פַּרְוָה.', false, 'גּוּף הַדָּג מְכֻסֶּה קַשְׂקַשִּׂים.', '🐟'], ['לֶחָתוּל יֵשׁ נוֹצוֹת.', false, 'גּוּף הֶחָתוּל מְכֻסֶּה פַּרְוָה.', '🐱'], ['הַשִּׁרְיוֹן מֵגֵן עַל הַצָּב.', true, CEX[3], '🐢'], ['לַנָּחָשׁ יֵשׁ קַשְׂקַשִּׂים.', true, CEX[2], '🐍'], ['לַכֶּלֶב יֵשׁ פַּרְוָה.', true, CEX[1], '🐶']];
  var MOVE = ['עָף', 'שׂוֹחֶה', 'זוֹחֵל', 'הוֹלֵךְ', 'קוֹפֵץ'];
  var MV = [['🦅', 'נֶשֶׁר', 0, 'הַנֶּשֶׁר עָף בְּעֶזְרַת כְּנָפַיִם.'], ['🦋', 'פַּרְפַּר', 0, 'הַפַּרְפַּר עָף בְּעֶזְרַת כְּנָפַיִם.'], ['🐝', 'דְּבוֹרָה', 0, 'הַדְּבוֹרָה עָפָה בְּעֶזְרַת כְּנָפַיִם.'], ['🦇', 'עֲטַלֵּף', 0, 'הָעֲטַלֵּף עָף בְּעֶזְרַת כְּנָפַיִם.'],
    ['🐟', 'דָּג', 1, 'הַדָּג שׂוֹחֶה בְּעֶזְרַת סְנַפִּירִים.'], ['🐬', 'דּוֹלְפִין', 1, 'הַדּוֹלְפִין שׂוֹחֶה בְּעֶזְרַת סְנַפִּירִים.'], ['🦈', 'כָּרִישׁ', 1, 'הַכָּרִישׁ שׂוֹחֶה בְּעֶזְרַת סְנַפִּירִים.'],
    ['🐍', 'נָחָשׁ', 2, 'לַנָּחָשׁ אֵין רַגְלַיִם. הוּא זוֹחֵל עַל הַגָּחוֹן.'], ['🐌', 'שַׁבְּלוּל', 2, 'הַשַּׁבְּלוּל זוֹחֵל לְאַט.'], ['🐛', 'זַחַל', 2, 'הַזַּחַל זוֹחֵל עַל הֶעָלֶה.'],
    ['🐄', 'פָּרָה', 3, 'הַפָּרָה הוֹלֶכֶת עַל אַרְבַּע רַגְלַיִם.'], ['🐘', 'פִּיל', 3, 'הַפִּיל הוֹלֵךְ עַל אַרְבַּע רַגְלַיִם.'], ['🐢', 'צָב', 3, 'הַצָּב הוֹלֵךְ לְאַט עַל אַרְבַּע רַגְלַיִם.'],
    ['🐸', 'צְפַרְדֵּעַ', 4, 'הַצְּפַרְדֵּעַ קוֹפֶצֶת בְּרַגְלַיִם אֲחוֹרִיּוֹת חֲזָקוֹת.'], ['🦗', 'חָגָב', 4, 'הֶחָגָב קוֹפֵץ בְּרַגְלַיִם אֲחוֹרִיּוֹת אֲרֻכּוֹת.'], ['🦘', 'קֶנְגּוּרוּ', 4, 'הַקֶּנְגּוּרוּ קוֹפֵץ בְּרַגְלַיִם אֲחוֹרִיּוֹת חֲזָקוֹת.']];
  function movePick(r, K, tip) { var k = K.ri(r, 0, 4), a = K.pick(r, MV.filter(function (x) { return x[2] === k; })); return picQ(r, K, { text: 'מִי ' + MOVE[k] + '?', kk: a[1], tip: tip, ex: [{ say: a[3], big: a[0], ltr: true }] }, nm(a), MV.filter(function (x) { return x[2] !== k && !(k === 3 && x[2] !== 0 && x[2] !== 1) && !(k === 1 && (x[1] === 'צְפַרְדֵּעַ' || x[1] === 'צָב')) && !(k === 4 && x[2] === 3) && !(k === 2 && x[1] === 'צָב') && !(k === 0 && x[1] === 'חָגָב') && !(k === 4 && x[1] === 'דּוֹלְפִין'); }).map(nm), 4); }
  var ORGAN = [['כְּנָפַיִם', [['🦅', 'נֶשֶׁר'], ['🦋', 'פַּרְפַּר'], ['🦆', 'בַּרְוָז'], ['🦇', 'עֲטַלֵּף']], 'בְּעֶזְרַת כְּנָפַיִם עָפִים.'], ['סְנַפִּירִים', [['🐟', 'דָּג'], ['🐬', 'דּוֹלְפִין'], ['🦈', 'כָּרִישׁ']], 'בְּעֶזְרַת סְנַפִּירִים שׂוֹחִים.'],
    ['מַקּוֹר', [['🦆', 'בַּרְוָז'], ['🦉', 'יַנְשׁוּף'], ['🐓', 'תַּרְנְגוֹל'], ['🦜', 'תֻּכִּי']], 'לְכָל הָעוֹפוֹת יֵשׁ מַקּוֹר.'], ['מְחוֹשִׁים', [['🐌', 'שַׁבְּלוּל'], ['🐜', 'נְמָלָה'], ['🦋', 'פַּרְפַּר']], 'בַּמְּחוֹשִׁים מַרְגִּישִׁים וּמְרִיחִים אֶת הַסְּבִיבָה.'],
    ['חֵדֶק', [['🐘', 'פִּיל']], 'הַחֵדֶק שֶׁל הַפִּיל הוּא אַף אָרֹךְ.'], ['קַרְנַיִם', [['🐄', 'פָּרָה'], ['🐐', 'עֵז'], ['🦌', 'אַיָּל']], 'הַקַּרְנַיִם גְּדֵלוֹת עַל הָרֹאשׁ.']];
  var PLAIN = [['🐱', 'חָתוּל'], ['🐶', 'כֶּלֶב'], ['🐍', 'נָחָשׁ'], ['🐸', 'צְפַרְדֵּעַ'], ['🐰', 'אַרְנָב'], ['🐢', 'צָב'], ['🐻', 'דֹּב']];
  function organPick(r, K, tip) { var o = K.pick(r, ORGAN), a = K.pick(r, o[1]); return picQ(r, K, { text: 'לְמִי יֵשׁ ' + o[0] + '?', kk: a[1], tip: tip, ex: [{ say: o[2], big: a[0], ltr: true }] }, a, PLAIN.filter(function (x) { return !(x[1] === 'צָב' && (o[0] === 'מַקּוֹר' || o[0] === 'סְנַפִּירִים')); }), 4); }
  var LEGS = [['🐦', 'לַצִּפּוֹר', 2], ['🐓', 'לַתַּרְנְגוֹל', 2], ['🐶', 'לַכֶּלֶב', 4], ['🐱', 'לֶחָתוּל', 4], ['🐄', 'לַפָּרָה', 4], ['🐢', 'לַצָּב', 4], ['🐜', 'לַנְּמָלָה', 6], ['🐝', 'לַדְּבוֹרָה', 6], ['🦋', 'לַפַּרְפַּר', 6], ['🕷️', 'לָעַכָּבִישׁ', 8], ['🐍', 'לַנָּחָשׁ', 0], ['🐟', 'לַדָּג', 0]];
  var LEX = { 0: 'אֵין לוֹ רַגְלַיִם בִּכְלָל.', 2: 'לְכָל הָעוֹפוֹת יֵשׁ שְׁתֵּי רַגְלַיִם וּשְׁתֵּי כְּנָפַיִם.', 4: 'הוּא הוֹלֵךְ עַל אַרְבַּע רַגְלַיִם.', 6: 'לְכָל הַחֲרָקִים יֵשׁ שֵׁשׁ רַגְלַיִם.', 8: 'לְעַכָּבִישׁ יֵשׁ שְׁמוֹנֶה רַגְלַיִם.' };
  function legs(r, K, tip) { var a = K.pick(r, LEGS); return Q(r, K, { text: 'כַּמָּה רַגְלַיִם יֵשׁ ' + a[1] + '?', pic: a[0], answer: a[2], options: [0, 2, 4, 6, 8].filter(function (n) { return n === a[2] || Math.abs(n - a[2]) <= 4; }).slice(0, 4), keep: true, tip: tip, ex: [{ say: LEX[a[2]], big: a[0], ltr: true }] }); }
  var SLEEP = [['🦔', 'קִפּוֹד'], ['🐢', 'צָב'], ['🐍', 'נָחָשׁ'], ['🐻', 'דֹּב'], ['🦎', 'לְטָאָה']], AWAKE = [['🐱', 'חָתוּל'], ['🐶', 'כֶּלֶב'], ['🐄', 'פָּרָה'], ['🐓', 'תַּרְנְגוֹל'], ['🐑', 'כִּבְשָׂה'], ['🐎', 'סוּס']];
  function sleeper(r, K, tip) { var a = K.pick(r, SLEEP); return picQ(r, K, { text: 'מִי יָשֵׁן שְׁנַת חֹרֶף?', kk: a[1], tip: tip, ex: [{ say: 'בַּחֹרֶף קַר וְקָשֶׁה לִמְצֹא מָזוֹן. יֵשׁ חַיּוֹת שֶׁנִּכְנָסוֹת לְתַרְדֵּמָה.', big: a[0], ltr: true }] }, a, AWAKE, 4); }
  var ASEA = [ // [emoji, question, answer, wrong answers, explanation]
    ['🐦', 'הַחֲסִידוֹת עָפוֹת לְאֶרֶץ חַמָּה. אֵיךְ קוֹרְאִים לָזֶה?', 'נְדִידָה', ['תַּרְדֵּמָה', 'שַׁלֶּכֶת'], 'נְדִידָה: צִפּוֹרִים עָפוֹת רָחוֹק לְמָקוֹם חַם יוֹתֵר.'],
    ['🐻', 'הַדֹּב יָשֵׁן שֵׁנָה אֲרֻכָּה בַּחֹרֶף. אֵיךְ קוֹרְאִים לָזֶה?', 'תַּרְדֵּמָה', ['נְדִידָה', 'פְּרִיחָה'], 'תַּרְדֵּמָה: שֵׁנָה אֲרֻכָּה בָּעוֹנָה הַקָּרָה.'],
    ['🐌', 'מָתַי יוֹצְאִים הַשַּׁבְּלוּלִים?', 'אַחֲרֵי גֶּשֶׁם', ['בְּיוֹם חַם', 'בַּקַּיִץ'], 'הַשַּׁבְּלוּל צָרִיךְ לַחוּת. הוּא יוֹצֵא אַחֲרֵי הַגֶּשֶׁם.'],
    ['🐣', 'מָתַי בּוֹקְעִים הֲכִי הַרְבֵּה גּוֹזָלִים?', 'בָּאָבִיב', ['בַּחֹרֶף', 'בַּסְּתָו'], 'בָּאָבִיב נָעִים וְיֵשׁ הַרְבֵּה מָזוֹן לַגּוֹזָלִים.'],
    ['🦋', 'מָתַי רוֹאִים הֲכִי הַרְבֵּה פַּרְפָּרִים?', 'בָּאָבִיב', ['בַּחֹרֶף', 'בַּלַּיְלָה'], 'בָּאָבִיב יֵשׁ הַרְבֵּה פְּרָחִים, וְהַפַּרְפָּרִים בָּאִים אֲלֵיהֶם.'],
    ['🐦', 'הַנַּחְלִיאֵלִי מַגִּיעַ אֵלֵינוּ. אֵיזוֹ עוֹנָה מַתְחִילָה?', 'סְתָו', ['קַיִץ', 'אָבִיב'], 'הַנַּחְלִיאֵלִי מַגִּיעַ לְיִשְׂרָאֵל בַּסְּתָו, וּמְבַשֵּׂר שֶׁהַסְּתָו כָּאן.'],
    ['🐦', 'לָמָּה צִפּוֹרִים נוֹדְדוֹת?', 'לְחַפֵּשׂ חֹם וּמָזוֹן', ['כִּי מְשַׁעֲמֵם לָהֶן', 'כְּדֵי לִישֹׁן'], 'בַּמָּקוֹם הַקַּר קָשֶׁה לִמְצֹא מָזוֹן, וְהֵן עָפוֹת לְמָקוֹם חַם.'],
    ['🐜', 'מָה אוֹסְפוֹת הַנְּמָלִים בַּקַּיִץ?', 'זְרָעִים', ['מַיִם', 'עָלִים יְרֻקִּים'], 'נְמָלִים רַבּוֹת אוֹסְפוֹת זְרָעִים בַּקַּיִץ, וּמְאַחְסְנוֹת אוֹתָם בַּקֵּן.']
  ];
  function seaItem(r, K, tip) { var b = K.pick(r, ASEA); return Q(r, K, { text: b[1], pic: b[0], answer: b[2], options: [b[2]].concat(b[3]), tip: tip, ex: [{ say: b[4], big: b[0], ltr: true }] }); }
  var ATF = [
    ['חֲסִידוֹת הֵן צִפּוֹרִים נוֹדְדוֹת.', true, 'הַחֲסִידוֹת עוֹבְרוֹת בְּיִשְׂרָאֵל בַּסְּתָו וּבָאָבִיב.', '🐦'], ['בְּיָמִים קָרִים הַקִּפּוֹד מִסְתַּתֵּר וְיָשֵׁן.', true, 'כְּשֶׁקַּר מְאוֹד, הַקִּפּוֹד נִכְנָס לְתַרְדֵּמָה שֶׁל כַּמָּה יָמִים.', '🦔'], ['הֶחָתוּל יָשֵׁן כָּל הַחֹרֶף.', false, 'הֶחָתוּל עֵר גַּם בַּחֹרֶף.', '🐱'],
    ['הַשַּׁבְּלוּל אוֹהֵב יוֹם חַם וְיָבֵשׁ.', false, 'הַשַּׁבְּלוּל צָרִיךְ לַחוּת. בַּקַּיִץ הוּא מִסְתַּגֵּר בַּקּוֹנְכִיָּה.', '🐌'], ['בָּאָבִיב צִפּוֹרִים בּוֹנוֹת קֵן.', true, 'בָּאָבִיב הַצִּפּוֹרִים מְקַנְּנוֹת וּמְטִילוֹת בֵּיצִים.', '🐣'],
    ['צָב הַיַּבָּשָׁה מִסְתַּתֵּר בַּחֹרֶף.', true, 'בַּחֹרֶף הַצָּב מִתְחַפֵּר בָּאֲדָמָה וְיָשֵׁן.', '🐢'], ['כָּל הַצִּפּוֹרִים נוֹדְדוֹת.', false, 'יֵשׁ צִפּוֹרִים שֶׁנִּשְׁאָרוֹת כָּאן כָּל הַשָּׁנָה, כְּמוֹ הַדְּרוֹר.', '🐦'],
    ['בַּחֹרֶף רוֹאִים פָּחוֹת לְטָאוֹת.', true, 'בַּחֹרֶף קַר לַלְּטָאוֹת, וְהֵן מִסְתַּתְּרוֹת.', '🦎'], ['תַּרְדֵּמָה הִיא שֵׁנָה אֲרֻכָּה בַּחֹרֶף.', true, 'בַּתַּרְדֵּמָה הַחַיָּה כִּמְעַט לֹא זָזָה וְלֹא אוֹכֶלֶת.', '🦔'],
    ['נְדִידָה הִיא שֵׁנָה אֲרֻכָּה.', false, 'נְדִידָה הִיא מַסָּע לְמָקוֹם רָחוֹק.', '🐦'], ['בַּסְּתָו עֲגוּרִים מַגִּיעִים לְיִשְׂרָאֵל.', true, 'הָעֲגוּרִים מַגִּיעִים בַּסְּתָו, וְרַבִּים נִשְׁאָרִים כָּאן בַּחֹרֶף.', '🐦']
  ];

  // ================= 5. a healthy body =================
  var HYG = [ // [emoji, question, answer, wrong answers, explanation]
    ['🧼', 'מָה עוֹשִׂים לִפְנֵי הָאֹכֶל?', 'רוֹחֲצִים יָדַיִם', ['רָצִים', 'יְשֵׁנִים'], 'עַל הַיָּדַיִם יֵשׁ חַיְדַּקִּים. סַבּוֹן וּמַיִם מְנַקִּים אוֹתָם.'],
    ['🚽', 'מָה עוֹשִׂים אַחֲרֵי הַשֵּׁרוּתִים?', 'רוֹחֲצִים יָדַיִם', ['אוֹכְלִים', 'מְשַׂחֲקִים'], 'אַחֲרֵי הַשֵּׁרוּתִים רוֹחֲצִים יָדַיִם בְּסַבּוֹן.'],
    ['🍎', 'מָה עוֹשִׂים לִפְנֵי שֶׁאוֹכְלִים תַּפּוּחַ?', 'שׁוֹטְפִים אוֹתוֹ', ['מְקַלְּפִים נְיָר', 'מְחַמְּמִים אוֹתוֹ'], 'שׁוֹטְפִים פֵּרוֹת וִירָקוֹת, כְּדֵי לְהוֹרִיד לִכְלוּךְ וְחַיְדַּקִּים.'],
    ['🤧', 'אֵיךְ מִתְעַטְּשִׁים?', 'אֶל הַמַּרְפֵּק', ['אֶל חָבֵר', 'אֶל הָאֹכֶל'], 'מִתְעַטְּשִׁים אֶל הַמַּרְפֵּק, כְּדֵי לֹא לְהַדְבִּיק אֲחֵרִים.'],
    ['🦷', 'מָתַי מְצַחְצְחִים שִׁנַּיִם?', 'בַּבֹּקֶר וּבָעֶרֶב', ['פַּעַם בְּשָׁבוּעַ', 'רַק בְּשַׁבָּת'], 'מְצַחְצְחִים שִׁנַּיִם פַּעֲמַיִם בְּיוֹם: בַּבֹּקֶר וּבָעֶרֶב.'],
    ['🧼', 'בַּמֶּה רוֹחֲצִים יָדַיִם?', 'בְּמַיִם וּבְסַבּוֹן', ['רַק בְּמַגֶּבֶת', 'בְּמִיץ'], 'סַבּוֹן וּמַיִם מְסִירִים חַיְדַּקִּים מֵהַיָּדַיִם.'],
    ['🐶', 'לִטַּפְנוּ כֶּלֶב. מָה עוֹשִׂים עַכְשָׁו?', 'רוֹחֲצִים יָדַיִם', ['אוֹכְלִים מִיָּד', 'נוֹגְעִים בָּעֵינַיִם'], 'אַחֲרֵי שֶׁנּוֹגְעִים בְּבַעַל חַיִּים רוֹחֲצִים יָדַיִם.'],
    ['🤒', 'כְּשֶׁיֵּשׁ חֹם, אֵיפֹה נִשְׁאָרִים?', 'בַּבַּיִת', ['בַּכִּתָּה', 'בַּבְּרֵכָה'], 'כְּשֶׁחוֹלִים נָחִים בַּבַּיִת, וְכָךְ לֹא מַדְבִּיקִים חֲבֵרִים.'],
    ['💉', 'מָה עוֹזֵר לַגּוּף לְהִתְגּוֹנֵן מִמַּחֲלוֹת?', 'חִסּוּן', ['מַמְתָּק', 'טֵלֵוִיזְיָה'], 'חִסּוּן מְלַמֵּד אֶת הַגּוּף לְהִתְגּוֹנֵן מִפְּנֵי מַחֲלָה.'],
    ['🥪', 'הַכָּרִיךְ נָפַל עַל הָרִצְפָּה. מָה עוֹשִׂים?', 'לֹא אוֹכְלִים אוֹתוֹ', ['אוֹכְלִים מַהֵר', 'נוֹתְנִים לְחָבֵר'], 'עַל הָרִצְפָּה יֵשׁ לִכְלוּךְ וְחַיְדַּקִּים.']
  ];
  function bankQ(B) { return function (r, K, tip) { var b = K.pick(r, B); return Q(r, K, { text: b[1], pic: b[0], answer: b[2], options: [b[2]].concat(b[3]), tip: tip, ex: [{ say: b[4], big: b[0], ltr: true }] }); }; }
  var HTF = [
    ['חַיְדַּקִּים יְכוֹלִים לִגְרֹם לְמַחֲלוֹת.', true, 'יֵשׁ חַיְדַּקִּים שֶׁגּוֹרְמִים לְמַחֲלוֹת. לָכֵן שׁוֹמְרִים עַל נִקָּיוֹן.', '🦠'], ['אֶת הַחַיְדַּקִּים רוֹאִים בָּעֵינַיִם.', false, 'הַחַיְדַּקִּים קְטַנִּים מְאוֹד. אִי אֶפְשָׁר לִרְאוֹת אוֹתָם בְּלִי מִיקְרוֹסְקוֹפּ.', '🦠'],
    ['רוֹחֲצִים יָדַיִם לִפְנֵי הָאֹכֶל.', true, HYG[0][4], '🧼'], ['יָדַיִם מְלֻכְלָכוֹת טוֹבוֹת לָאֲכִילָה.', false, HYG[0][4], '🖐️'], ['מְצַחְצְחִים שִׁנַּיִם כָּל יוֹם.', true, HYG[4][4], '🦷'],
    ['שׁוֹטְפִים יְרָקוֹת לִפְנֵי שֶׁאוֹכְלִים.', true, HYG[2][4], '🥒'], ['מִתְקַלְּחִים כְּדֵי לִשְׁמֹר עַל גּוּף נָקִי.', true, 'מִקְלַחַת מְנַקָּה אֶת הָעוֹר מִזֵּעָה וּמִלִּכְלוּךְ.', '🚿'], ['מִתְעַטְּשִׁים עַל חֲבֵרִים.', false, HYG[3][4], '🤧'],
    ['חָלָב שׁוֹמְרִים בַּמְּקָרֵר.', true, 'בַּקֹּר הָאֹכֶל נִשְׁמָר טָרִי זְמַן רַב יוֹתֵר.', '🥛'], ['סַבּוֹן עוֹזֵר לְנַקּוֹת אֶת הַיָּדַיִם.', true, HYG[5][4], '🧼'], ['כְּשֶׁחוֹלִים הוֹלְכִים לְשַׂחֵק עִם חֲבֵרִים.', false, HYG[7][4], '🤒'],
    ['חִסּוּן שׁוֹמֵר עָלֵינוּ מִמַּחֲלוֹת.', true, HYG[8][4], '💉'], ['אֹכֶל עוֹטְפִים כְּדֵי לִשְׁמֹר עָלָיו.', true, 'עֲטִיפָה שׁוֹמֶרֶת עַל הָאֹכֶל מִלִּכְלוּךְ וּמֵחַיְדַּקִּים.', '🥪'], ['גּוֹזְרִים צִפָּרְנַיִם כְּדֵי שֶׁלֹּא יִצְטַבֵּר לִכְלוּךְ.', true, 'מִתַּחַת לְצִפָּרְנַיִם אֲרֻכּוֹת מִצְטַבֵּר לִכְלוּךְ.', '✂️']
  ];
  var GOOD = [['🍎', 'תַּפּוּחַ'], ['🥕', 'גֶּזֶר'], ['🥒', 'מְלָפְפוֹן'], ['🍌', 'בָּנָנָה'], ['🍅', 'עַגְבָנִיָּה'], ['🍊', 'תַּפּוּז'], ['🍇', 'עֲנָבִים'], ['🥚', 'בֵּיצָה'], ['🍉', 'אֲבַטִּיחַ']];
  var TREAT = [['🍬', 'סֻכָּרִיָּה'], ['🍭', 'סֻכָּרִיָּה עַל מַקֵּל'], ['🍩', 'סֻפְגָּנִיָּה'], ['🍟', 'צִ\'יפְּס'], ['🍫', 'שׁוֹקוֹלָד'], ['🍪', 'עוּגִיָּה'], ['🍰', 'עוּגָה'], ['🥤', 'מַשְׁקֶה מָתוֹק']];
  function foodGood(r, K, tip) { var g = K.pick(r, GOOD); return picQ(r, K, { text: 'מָה בָּרִיא יוֹתֵר?', kk: g[1], tip: tip, ex: [{ say: 'פֵּרוֹת וִירָקוֹת נוֹתְנִים לַגּוּף כֹּחַ וּבְרִיאוּת.', big: g[0], ltr: true }, { say: 'מַמְתַּקִּים אוֹכְלִים רַק לִפְעָמִים, וּמְעַט.' }] }, g, TREAT, r() < 0.5 ? 2 : 3); }
  function foodTreat(r, K, tip) { var t = K.pick(r, TREAT); return picQ(r, K, { text: 'מָה אוֹכְלִים רַק לִפְעָמִים?', kk: t[1], tip: tip, ex: [{ say: 'בְּמַמְתַּקִּים יֵשׁ הַרְבֵּה סֻכָּר. אוֹכְלִים אוֹתָם רַק לִפְעָמִים.', big: t[0], ltr: true }] }, t, GOOD, 3); }
  var FOOD = [
    ['💧', 'צְמֵאִים. מָה הֲכִי טוֹב לִשְׁתּוֹת?', 'מַיִם', ['מִיץ מָתוֹק', 'שׁוֹקוֹ'], 'מַיִם הֵם הַמַּשְׁקֶה הַטּוֹב בְּיוֹתֵר לַגּוּף.'],
    ['☀️', 'יוֹם חַם. מָה חָשׁוּב לַעֲשׂוֹת?', 'לִשְׁתּוֹת הַרְבֵּה מַיִם', ['לֹא לִשְׁתּוֹת', 'לֶאֱכֹל מַמְתָּק'], 'בְּיוֹם חַם מַזִּיעִים, וְהַגּוּף צָרִיךְ יוֹתֵר מַיִם.'],
    ['🥛', 'אֵיפֹה שׁוֹמְרִים חָלָב?', 'בַּמְּקָרֵר', ['בָּאָרוֹן', 'עַל הַשֻּׁלְחָן'], 'בַּקֹּר הֶחָלָב נִשְׁמָר טָרִי.'],
    ['🍳', 'אֵיזוֹ אֲרוּחָה אוֹכְלִים לִפְנֵי בֵּית הַסֵּפֶר?', 'אֲרוּחַת בֹּקֶר', ['אֲרוּחַת עֶרֶב', 'אֲרוּחַת צָהֳרַיִם'], 'אֲרוּחַת בֹּקֶר נוֹתֶנֶת כֹּחַ לִלְמֹד וּלְשַׂחֵק.'],
    ['🥗', 'מָה טוֹב שֶׁיִּהְיֶה בַּצַּלַּחַת?', 'אֹכֶל מִכָּל מִינֵי סוּגִים', ['רַק פַּסְטָה', 'רַק מַמְתַּקִּים'], 'הַגּוּף צָרִיךְ אֹכֶל מְגֻוָּן: יְרָקוֹת, פֵּרוֹת, לֶחֶם, חָלָב וְעוֹד.'],
    ['🍞', 'הַלֶּחֶם יָרֹק מֵעֹבֶשׁ. מָה עוֹשִׂים?', 'לֹא אוֹכְלִים אוֹתוֹ', ['אוֹכְלִים מַהֵר', 'שׁוֹטְפִים וְאוֹכְלִים'], 'אֹכֶל מְקֻלְקָל יָכוֹל לִגְרֹם לִכְאֵב בֶּטֶן.']
  ];
  var FTF = [['מַיִם טוֹבִים לַגּוּף.', true, FOOD[0][4], '💧'], ['טוֹב לֶאֱכֹל רַק מַמְתַּקִּים.', false, 'הַגּוּף צָרִיךְ אֹכֶל מְגֻוָּן. מַמְתַּקִּים רַק לִפְעָמִים.', '🍬'], ['יְרָקוֹת וּפֵרוֹת בְּרִיאִים לַגּוּף.', true, 'פֵּרוֹת וִירָקוֹת נוֹתְנִים לַגּוּף כֹּחַ וּבְרִיאוּת.', '🥕'],
    ['הַרְבֵּה סֻכָּר מַזִּיק לַשִּׁנַּיִם.', true, 'סֻכָּר גּוֹרֵם לְחוֹרִים בַּשִּׁנַּיִם.', '🦷'], ['בְּיוֹם חַם שׁוֹתִים פָּחוֹת מַיִם.', false, FOOD[1][4], '☀️'], ['טוֹב לֶאֱכֹל אֹכֶל טָרִי.', true, 'אֹכֶל טָרִי טָעִים וּבָרִיא יוֹתֵר.', '🥗']];
  var BODY = [
    ['☀️', 'שֶׁמֶשׁ חֲזָקָה. מָה שָׂמִים עַל הָרֹאשׁ?', 'כּוֹבַע', ['צָעִיף', 'כְּפָפוֹת'], 'כּוֹבַע מֵגֵן עַל הָרֹאשׁ וְעַל הַפָּנִים מֵהַשֶּׁמֶשׁ.'],
    ['🕶️', 'מָה מֵגֵן עַל הָעֵינַיִם מֵהַשֶּׁמֶשׁ?', 'מִשְׁקְפֵי שֶׁמֶשׁ', ['אָזְנִיּוֹת', 'צָעִיף'], 'מִשְׁקְפֵי שֶׁמֶשׁ מְגִנִּים עַל הָעֵינַיִם מֵאוֹר חָזָק.'],
    ['🧴', 'מָה מוֹרְחִים עַל הָעוֹר לִפְנֵי הַיָּם?', 'קְרֶם הֲגַנָּה', ['דְּבַשׁ', 'סַבּוֹן'], 'קְרֶם הֲגַנָּה שׁוֹמֵר עַל הָעוֹר מִקַּרְנֵי הַשֶּׁמֶשׁ.'],
    ['🔊', 'הַמּוּזִיקָה חֲזָקָה מְאוֹד. מָה עוֹשִׂים?', 'מַנְמִיכִים', ['מַגְבִּירִים', 'מִתְקָרְבִים'], 'רַעַשׁ חָזָק מַזִּיק לָאָזְנַיִם.'],
    ['📱', 'כַּמָּה זְמַן טוֹב לִהְיוֹת מוּל מָסָךְ?', 'מְעַט', ['כָּל הַיּוֹם', 'כָּל הַלַּיְלָה'], 'הַרְבֵּה זְמַן מוּל מָסָךְ מְעַיֵּף אֶת הָעֵינַיִם.'],
    ['🌙', 'מָתַי הַגּוּף נָח וְאוֹסֵף כֹּחַ?', 'בַּשֵּׁנָה', ['בַּרִיצָה', 'בַּמִּשְׂחָק'], 'בַּלַּיְלָה יְשֵׁנִים, וְהַגּוּף נָח וְגָדֵל.'],
    ['⚽', 'מָה מְחַזֵּק אֶת הַגּוּף?', 'מִשְׂחַק כַּדּוּר', ['יְשִׁיבָה מוּל מָסָךְ', 'מַמְתַּקִּים'], 'רִיצָה, קְפִיצָה וּמִשְׂחָק מְחַזְּקִים אֶת הַגּוּף.'],
    ['🌞', 'מָתַי הַשֶּׁמֶשׁ הֲכִי חֲזָקָה?', 'בַּצָּהֳרַיִם', ['בַּבֹּקֶר', 'בָּעֶרֶב'], 'בַּצָּהֳרַיִם הַשֶּׁמֶשׁ חֲזָקָה. טוֹב לְשַׂחֵק בַּצֵּל.'],
    ['🚲', 'מָה שָׂמִים עַל הָרֹאשׁ בָּאוֹפַנַּיִם?', 'קַסְדָּה', ['כֶּתֶר', 'צָעִיף'], 'קַסְדָּה מְגִנָּה עַל הָרֹאשׁ אִם נוֹפְלִים.'],
    ['😴', 'עֲיֵפִים בָּעֶרֶב. מָה עוֹשִׂים?', 'הוֹלְכִים לִישֹׁן', ['רוֹאִים עוֹד סֶרֶט', 'אוֹכְלִים מַמְתָּק'], 'יְלָדִים צְרִיכִים הַרְבֵּה שְׁעוֹת שֵׁנָה.']
  ];
  var ACT = [['⚽', 'כַּדּוּרֶגֶל'], ['🚲', 'אוֹפַנַּיִם'], ['🏊', 'שְׂחִיָּה'], ['🏀', 'כַּדּוּרְסַל'], ['🤸', 'הִתְעַמְּלוּת']], SIT = [['📺', 'טֵלֵוִיזְיָה'], ['📱', 'טֵלֵפוֹן'], ['🎮', 'מִשְׂחַק מַחְשֵׁב'], ['🛋️', 'סַפָּה']];
  function actPick(r, K, tip) { var a = K.pick(r, ACT); return picQ(r, K, { text: 'אֵיפֹה הַגּוּף זָז וּמִתְחַזֵּק?', kk: a[1], tip: tip, ex: [{ say: 'כְּשֶׁהַגּוּף זָז, הַלֵּב וְהַשְּׁרִירִים מִתְחַזְּקִים.', big: a[0], ltr: true }] }, a, SIT, 3); }
  var BTF = [['שֵׁנָה טוֹבָה חֲשׁוּבָה לַגּוּף.', true, BODY[5][4], '😴'], ['רַעַשׁ חָזָק טוֹב לָאָזְנַיִם.', false, BODY[3][4], '🔊'], ['כּוֹבַע מֵגֵן מֵהַשֶּׁמֶשׁ.', true, BODY[0][4], '🧢'], ['פְּעִילוּת גּוּפָנִית מְחַזֶּקֶת אֶת הַגּוּף.', true, BODY[6][4], '🤸'],
    ['טוֹב לְהִסְתַּכֵּל יָשָׁר עַל הַשֶּׁמֶשׁ.', false, 'אוֹר הַשֶּׁמֶשׁ חָזָק מְאוֹד וּמַזִּיק לָעֵינַיִם.', '☀️'], ['אַחֲרֵי מִשְׂחָק הַגּוּף צָרִיךְ מְנוּחָה.', true, 'מְנוּחָה מַחֲזִירָה לַגּוּף כֹּחַ.', '🛌'], ['בַּצָּהֳרַיִם טוֹב לְשַׂחֵק בַּצֵּל.', true, BODY[7][4], '⛱️'], ['קְרֶם הֲגַנָּה שׁוֹמֵר עַל הָעוֹר.', true, BODY[2][4], '🧴'], ['הַרְבֵּה שָׁעוֹת מוּל מָסָךְ טוֹבוֹת לָעֵינַיִם.', false, BODY[4][4], '📱'],
    ['קַסְדָּה מְגִנָּה עַל הָרֹאשׁ.', true, BODY[8][4], '🚲'], ['יְלָדִים צְרִיכִים לִישֹׁן הַרְבֵּה בַּלַּיְלָה.', true, BODY[9][4], '🌙'], ['בְּיוֹם שֶׁמֶשׁ שׁוֹתִים מַיִם וְחוֹבְשִׁים כּוֹבַע.', true, BODY[0][4], '🧢']];

  // ================= 6. technology, light and the environment =================
  var NAT = [['🌳', 'עֵץ'], ['🌸', 'פֶּרַח'], ['⛰️', 'הַר'], ['🌊', 'יָם'], ['☀️', 'שֶׁמֶשׁ'], ['⭐', 'כּוֹכָב'], ['🐚', 'צֶדֶף'], ['🐦', 'צִפּוֹר'], ['☁️', 'עָנָן'], ['🌵', 'קַקְטוּס'], ['🍄', 'פִּטְרִיָּה'], ['🐝', 'דְּבוֹרָה'], ['🌈', 'קֶשֶׁת'], ['🐢', 'צָב']];
  var MADE = [['🏠', 'בַּיִת'], ['🚗', 'מְכוֹנִית'], ['✏️', 'עִפָּרוֹן'], ['📱', 'טֵלֵפוֹן'], ['⚽', 'כַּדּוּר'], ['🔦', 'פָּנָס'], ['💡', 'נוּרָה'], ['🚲', 'אוֹפַנַּיִם'], ['👟', 'נַעַל'], ['📚', 'סְפָרִים'], ['☂️', 'מִטְרִיָּה'], ['✂️', 'מִסְפָּרַיִם'], ['🔔', 'פַּעֲמוֹן'], ['🕯️', 'נֵר']];
  var NM = ['טִבְעִי', 'מַעֲשֵׂה יְדֵי אָדָם'], NEX = ['דָּבָר טִבְעִי נִמְצָא בַּטֶּבַע. אַף אֶחָד לֹא בָּנָה אוֹתוֹ.', 'אֲנָשִׁים בָּנוּ אוֹתוֹ. הוּא מַעֲשֵׂה יְדֵי אָדָם.'];
  function natQ(r, K, tip) { var k = K.ri(r, 0, 1), it = K.pick(r, k ? MADE : NAT); return Q(r, K, { text: 'טִבְעִי אוֹ מַעֲשֵׂה יְדֵי אָדָם?', pic: it[0], kk: it[1], answer: NM[k], options: NM.slice(), keep: true, tip: tip, ex: [{ say: NEX[k], big: it[0], ltr: true }] }); }
  function natPick(r, K, tip) { var k = K.ri(r, 0, 1), it = K.pick(r, k ? MADE : NAT); return picQ(r, K, { text: k ? 'מָה בָּנוּ אֲנָשִׁים?' : 'מָה טִבְעִי?', kk: it[1], tip: tip, ex: [{ say: NEX[k], big: it[0], ltr: true }] }, it, k ? NAT : MADE, 4); }
  var PROB = [ // [the need, the thing, explanation]
    ['חֹשֶׁךְ. לֹא רוֹאִים כְּלוּם.', ['🔦', 'פָּנָס'], 'פָּנָס מֵאִיר בַּחֹשֶׁךְ.', '🌙'], ['קַר בַּחוּץ.', ['🧥', 'מְעִיל'], 'מְעִיל שׁוֹמֵר עַל חֹם הַגּוּף.', '❄️'], ['יוֹרֵד גֶּשֶׁם.', ['☂️', 'מִטְרִיָּה'], 'מִטְרִיָּה מְגִנָּה מֵהַגֶּשֶׁם.', '🌧️'],
    ['רוֹצִים לִגְזֹר נְיָר.', ['✂️', 'מִסְפָּרַיִם'], 'בְּמִסְפָּרַיִם גּוֹזְרִים.', '📄'], ['רוֹצִים לִכְתֹּב מִכְתָּב.', ['✏️', 'עִפָּרוֹן'], 'בְּעִפָּרוֹן כּוֹתְבִים.', '💌'], ['רוֹצִים לָדַעַת מָה הַשָּׁעָה.', ['⏰', 'שָׁעוֹן'], 'הַשָּׁעוֹן מַרְאֶה אֶת הַשָּׁעָה.', '🌅'],
    ['רוֹצִים לְדַבֵּר עִם סַבְתָּא רְחוֹקָה.', ['📞', 'טֵלֵפוֹן'], 'בַּטֵּלֵפוֹן מְדַבְּרִים עִם מִי שֶׁנִּמְצָא רָחוֹק.', '👵'], ['הַדֶּלֶת נְעוּלָה.', ['🔑', 'מַפְתֵּחַ'], 'מַפְתֵּחַ פּוֹתֵחַ מַנְעוּל.', '🚪'], ['רוֹצִים לִמְדֹּד אֹרֶךְ.', ['📏', 'סַרְגֵּל'], 'בְּסַרְגֵּל מוֹדְדִים אֹרֶךְ.', '📦'],
    ['צָרִיךְ לָשֵׂאת הַרְבֵּה סְפָרִים.', ['🎒', 'תִּיק'], 'בַּתִּיק נוֹשְׂאִים דְּבָרִים בְּקַלּוּת.', '📚'], ['צָרִיךְ לַעֲבֹר נָהָר.', ['🌉', 'גֶּשֶׁר'], 'עַל גֶּשֶׁר עוֹבְרִים מֵעַל הַמַּיִם.', '🏞️'], ['רוֹצִים לִנְסֹעַ רָחוֹק מְאוֹד.', ['✈️', 'מָטוֹס'], 'מָטוֹס טָס מַהֵר לְמָקוֹם רָחוֹק.', '🌍'],
    ['רוֹצִים לִזְכֹּר אֶת הַטִּיּוּל.', ['📷', 'מַצְלֵמָה'], 'בְּמַצְלֵמָה מְצַלְּמִים תְּמוּנוֹת.', '🏕️'], ['הַשֶּׁמֶשׁ מְסַנְוֶרֶת.', ['🕶️', 'מִשְׁקְפֵי שֶׁמֶשׁ'], 'מִשְׁקְפֵי שֶׁמֶשׁ מְגִנִּים עַל הָעֵינַיִם.', '☀️'], ['רוֹצִים לְהַגִּיעַ מַהֵר לַגַּן.', ['🚲', 'אוֹפַנַּיִם'], 'עַל אוֹפַנַּיִם נוֹסְעִים מַהֵר יוֹתֵר מֵאֲשֶׁר בָּרֶגֶל.', '🏫'],
    ['רוֹצִים לְטַאטֵא אֶת הַחֶדֶר.', ['🧹', 'מַטְאֲטֵא'], 'בְּמַטְאֲטֵא אוֹסְפִים לִכְלוּךְ מֵהָרִצְפָּה.', '🛏️']
  ];
  function probQ(r, K, tip) { var p = K.pick(r, PROB), far = ['מָטוֹס', 'אוֹפַנַּיִם', 'גֶּשֶׁר']; return picQ(r, K, { text: p[0] + ' מָה יַעֲזֹר?', pic: p[3], tip: tip, ex: [{ say: 'לְכָל צֹרֶךְ אֲנָשִׁים הִמְצִיאוּ פִּתְרוֹן.' }, { say: p[2], big: p[1][0], ltr: true }] }, p[1], PROB.map(function (x) { return x[1]; }).filter(function (x) { return !(far.indexOf(p[1][1]) >= 0 && far.indexOf(x[1]) >= 0) && !(p[1][1] === 'פָּנָס' && x[1] === 'מִשְׁקְפֵי שֶׁמֶשׁ') && !(p[1][1] === 'מְעִיל' && x[1] === 'מִטְרִיָּה') && !(p[1][1] === 'מִטְרִיָּה' && x[1] === 'מְעִיל') && !(p[1][1] === 'טֵלֵפוֹן' && x[1] === 'מָטוֹס') && !((p[1][1] === 'שָׁעוֹן' || p[1][1] === 'מַצְלֵמָה') && x[1] === 'טֵלֵפוֹן') && !(p[1][1] === 'מִשְׁקְפֵי שֶׁמֶשׁ' && x[1] === 'מִטְרִיָּה'); }), 4); }
  var USE = [['☂️', 'מִטְרִיָּה', 'לֹא לְהֵרָטֵב', ['לִרְאוֹת בַּחֹשֶׁךְ', 'לִכְתֹּב']], ['🔦', 'פָּנָס', 'לִרְאוֹת בַּחֹשֶׁךְ', ['לֹא לְהֵרָטֵב', 'לִגְזֹר']], ['🧥', 'מְעִיל', 'לְהִתְחַמֵּם', ['לִמְדֹּד', 'לְהָאִיר']], ['✂️', 'מִסְפָּרַיִם', 'לִגְזֹר', ['לְהַדְבִּיק', 'לִכְתֹּב']],
    ['🔑', 'מַפְתֵּחַ', 'לִפְתֹּחַ דֶּלֶת', ['לִגְזֹר', 'לְצַיֵּר']], ['📏', 'סַרְגֵּל', 'לִמְדֹּד', ['לִשְׁמֹעַ', 'לְהָאִיר']], ['⏰', 'שָׁעוֹן', 'לָדַעַת מָה הַשָּׁעָה', ['לְהִתְחַמֵּם', 'לִגְזֹר']], ['🌉', 'גֶּשֶׁר', 'לַעֲבֹר מֵעַל נָהָר', ['לָטוּס', 'לִשְׂחוֹת']]];
  function useQ(r, K, tip) { var u = K.pick(r, USE); return Q(r, K, { text: 'בִּשְׁבִיל מָה הִמְצִיאוּ אוֹתוֹ?', pic: u[0], kk: u[1], answer: u[2], options: [u[2]].concat(u[3]), tip: tip, ex: [{ say: 'אֲנָשִׁים מַמְצִיאִים דְּבָרִים כְּדֵי לִפְתֹּר בְּעָיוֹת.', big: u[0], ltr: true }] }); }
  var LNAT = [['☀️', 'שֶׁמֶשׁ'], ['⭐', 'כּוֹכָבִים'], ['⚡', 'בָּרָק']], LMADE = [['💡', 'נוּרָה'], ['🕯️', 'נֵר'], ['🔦', 'פָּנָס'], ['🚦', 'רַמְזוֹר'], ['🏮', 'פָּנָס נְיָר']], DARK = [['🧦', 'גֶּרֶב'], ['📚', 'סְפָרִים'], ['👟', 'נַעַל'], ['🌳', 'עֵץ'], ['⚽', 'כַּדּוּר'], ['🥄', 'כַּפִּית'], ['🎒', 'תִּיק']];
  function lightKind(r, K, tip) { var k = K.ri(r, 0, 1), it = K.pick(r, k ? LMADE : LNAT); return Q(r, K, { text: 'מְקוֹר הָאוֹר טִבְעִי אוֹ מַעֲשֵׂה יְדֵי אָדָם?', pic: it[0], kk: 'l' + it[1], answer: NM[k], options: NM.slice(), keep: true, tip: tip, ex: [{ say: k ? 'אֲנָשִׁים הִמְצִיאוּ אוֹתוֹ כְּדֵי לְהָאִיר.' : 'הָאוֹר הַזֶּה בָּא מֵהַטֶּבַע.', big: it[0], ltr: true }] }); }
  function lightPick(r, K, tip) { var it = K.pick(r, LNAT.concat(LMADE)); return picQ(r, K, { text: 'מָה מֵאִיר?', kk: 'm' + it[1], tip: tip, ex: [{ say: 'מְקוֹר אוֹר הוּא דָּבָר שֶׁמּוֹצִיא אוֹר בְּעַצְמוֹ.', big: it[0], ltr: true }] }, it, DARK, 4); }
  var LQ = [
    ['☀️', 'מָה מֵאִיר לָנוּ בַּיּוֹם?', 'הַשֶּׁמֶשׁ', ['הַנּוּרָה', 'הַנֵּר'], 'הַשֶּׁמֶשׁ הִיא מְקוֹר הָאוֹר וְהַחֹם שֶׁלָּנוּ בַּיּוֹם.'],
    ['🚑', 'לָמָּה לְאַמְבּוּלַנְס יֵשׁ צוֹפָר חָזָק?', 'כְּדֵי שֶׁיְּפַנּוּ לוֹ דֶּרֶךְ', ['כְּדֵי לְנַגֵּן', 'כְּדֵי לְהַפְחִיד'], 'הַצּוֹפָר מַזְהִיר: צָרִיךְ לְפַנּוֹת דֶּרֶךְ.'],
    ['🚦', 'מָה אוֹמֵר אוֹר אָדֹם בָּרַמְזוֹר?', 'לַעֲצֹר', ['לָלֶכֶת', 'לָרוּץ'], 'אוֹר אָדֹם: עוֹצְרִים. אוֹר יָרֹק: עוֹבְרִים.'],
    ['🔔', 'מָה אוֹמֵר הַצִּלְצוּל בְּבֵית הַסֵּפֶר?', 'הַשִּׁעוּר מַתְחִיל אוֹ נִגְמָר', ['יוֹרֵד גֶּשֶׁם', 'הִגִּיעַ הַלַּיְלָה'], 'הַצִּלְצוּל מַעֲבִיר לָנוּ הוֹדָעָה בְּקוֹל.'],
    ['🔥', 'מָה נוֹתֵן גַּם אוֹר וְגַם חֹם?', 'מְדוּרָה', ['מַרְאָה', 'קֶרַח'], 'הָאֵשׁ בַּמְּדוּרָה מְאִירָה וּמְחַמֶּמֶת.'],
    ['🌙', 'מָתַי צָרִיךְ פָּנָס?', 'בַּחֹשֶׁךְ', ['בַּצָּהֳרַיִם', 'בַּשֶּׁמֶשׁ'], 'בְּלִי אוֹר אִי אֶפְשָׁר לִרְאוֹת. בַּחֹשֶׁךְ מַדְלִיקִים פָּנָס.'],
    ['🕯️', 'מִי הִמְצִיא אֶת הַנֵּר?', 'בְּנֵי אָדָם', ['הַדְּבוֹרִים', 'הַשֶּׁמֶשׁ'], 'נֵר הוּא מְקוֹר אוֹר מַעֲשֵׂה יְדֵי אָדָם.']
  ];
  var LTF = [['בְּלִי אוֹר אִי אֶפְשָׁר לִרְאוֹת.', true, 'הָעֵינַיִם צְרִיכוֹת אוֹר כְּדֵי לִרְאוֹת.', '🔦'], ['הַשֶּׁמֶשׁ הִיא מְקוֹר אוֹר טִבְעִי.', true, 'אַף אֶחָד לֹא בָּנָה אֶת הַשֶּׁמֶשׁ. הִיא טִבְעִית.', '☀️'], ['נוּרָה הִיא מְקוֹר אוֹר טִבְעִי.', false, 'אֲנָשִׁים הִמְצִיאוּ אֶת הַנּוּרָה.', '💡'],
    ['הַשֶּׁמֶשׁ נוֹתֶנֶת גַּם חֹם.', true, 'הַשֶּׁמֶשׁ מְאִירָה וּמְחַמֶּמֶת.', '☀️'], ['גַּחְלִילִית מְאִירָה בַּחֹשֶׁךְ.', true, 'גַּחְלִילִית הִיא חֶרֶק שֶׁמּוֹצִיא אוֹר.', '✨'], ['בְּקוֹל אֶפְשָׁר לְהַעֲבִיר הוֹדָעָה.', true, 'צִלְצוּל, צְפִירָה וְדִבּוּר מַעֲבִירִים הוֹדָעוֹת.', '🔔'],
    ['רַעַשׁ חָזָק בַּלַּיְלָה מַפְרִיעַ לְבַעֲלֵי חַיִּים.', true, 'רַעַשׁ וְאוֹר חָזָק בַּלַּיְלָה מַפְרִיעִים לְבַעֲלֵי חַיִּים.', '🦉']];
  var ENV = [ // statements: [text, helps the environment, explanation, emoji]
    ['זוֹרְקִים אַשְׁפָּה לַפַּח.', true, 'כְּשֶׁזּוֹרְקִים לַפַּח, הַסְּבִיבָה נִשְׁאֶרֶת נְקִיָּה.', '🗑️'], ['שׁוֹתְלִים עֵץ בֶּחָצֵר.', true, 'עֵצִים נוֹתְנִים צֵל וּבַיִת לְצִפּוֹרִים.', '🌳'], ['סוֹגְרִים אֶת הַבֶּרֶז בִּזְמַן הַצִּחְצוּחַ.', true, 'כָּךְ חוֹסְכִים מַיִם.', '🚰'],
    ['מַשְׁקִים אֶת הַצְּמָחִים בַּגִּנָּה.', true, 'צְמָחִים צְרִיכִים מַיִם כְּדֵי לִחְיוֹת.', '🌱'], ['אוֹסְפִים זֶבֶל שֶׁמָּצָאנוּ בַּטִּיּוּל.', true, 'כָּךְ הַטֶּבַע נִשְׁאָר נָקִי.', '🧤'], ['מִסְתַּכְּלִים בַּקֵּן מֵרָחוֹק, בְּלִי לָגַעַת.', true, 'כָּךְ לֹא מַפְרִיעִים לַצִּפּוֹרִים.', '🐣'],
    ['מְכַבִּים אֶת הָאוֹר כְּשֶׁיּוֹצְאִים מֵהַחֶדֶר.', true, 'כָּךְ חוֹסְכִים חַשְׁמַל.', '💡'], ['שָׂמִים בַּקְבּוּקִים בְּפַח הַמִּחְזוּר.', true, 'מֵהַבַּקְבּוּקִים הַיְּשָׁנִים מְכִינִים דְּבָרִים חֲדָשִׁים.', '♻️'], ['שׁוֹמְרִים עַל שֶׁקֶט לְיַד בַּעֲלֵי חַיִּים.', true, 'רַעַשׁ מַפְחִיד בַּעֲלֵי חַיִּים.', '🦔'],
    ['זוֹרְקִים בַּקְבּוּק עַל הַחוֹל.', false, 'פְּסֹלֶת מְלַכְלֶכֶת אֶת הַחוֹף וּמְסַכֶּנֶת בַּעֲלֵי חַיִּים.', '🏖️'], ['קוֹטְפִים פִּרְחֵי בָּר מוּגָנִים.', false, 'פִּרְחֵי בָּר מוּגָנִים נִשְׁאָרִים בַּטֶּבַע, שֶׁכֻּלָּם יֵהָנוּ.', '🌷'], ['מַשְׁאִירִים בֶּרֶז פָּתוּחַ.', false, 'כָּךְ מְבַזְבְּזִים מַיִם.', '🚰'],
    ['נוֹגְעִים בְּבֵיצִים שֶׁבַּקֵּן.', false, 'כָּךְ מַפְרִיעִים לַצִּפּוֹר, וְהַבֵּיצִים עֲלוּלוֹת לְהִשָּׁבֵר.', '🐣'], ['דּוֹרְכִים עַל נְמָלִים בְּכַוָּנָה.', false, 'גַּם יְצוּרִים קְטַנִּים הֵם חֵלֶק מֵהַטֶּבַע. שׁוֹמְרִים עֲלֵיהֶם.', '🐜'], ['שׁוֹבְרִים עֲנָפִים שֶׁל עֵץ.', false, 'כָּךְ פּוֹגְעִים בָּעֵץ.', '🌳'],
    ['זוֹרְקִים עֲטִיפָה בֶּחָצֵר.', false, 'אַשְׁפָּה זוֹרְקִים רַק לַפַּח.', '🍬'], ['צוֹעֲקִים לְיַד קֵן שֶׁל צִפּוֹרִים.', false, 'רַעַשׁ מַפְחִיד אֶת הַצִּפּוֹרִים.', '🐦'], ['מַשְׁאִירִים שְׁקִיּוֹת בַּיַּעַר אַחֲרֵי פִּיקְנִיק.', false, 'בַּעֲלֵי חַיִּים עֲלוּלִים לֶאֱכֹל אֶת הַשְּׂקִיּוֹת וּלְהִפָּגַע.', '🌲'],
    ['מְטַפְּלִים יָפֶה בְּחַיַּת הַמַּחְמָד.', true, 'חַיַּת מַחְמָד צְרִיכָה מָזוֹן, מַיִם וְיַחַס טוֹב.', '🐶'], ['נוֹטְעִים פְּרָחִים בַּגִּנָּה.', true, 'פְּרָחִים מְיַפִּים אֶת הַסְּבִיבָה וּמוֹשְׁכִים פַּרְפָּרִים וּדְבוֹרִים.', '🌼'],
    ['מְצַיְּרִים עַל גֶּזַע שֶׁל עֵץ בְּסַכִּין.', false, 'חִתּוּךְ בַּגֶּזַע פּוֹגֵעַ בָּעֵץ.', '🌳'], ['מַשְׁאִירִים אוֹר דּוֹלֵק בְּחֶדֶר רֵיק.', false, 'כָּךְ מְבַזְבְּזִים חַשְׁמַל.', '💡'], ['הוֹלְכִים בַּשְּׁבִיל וְלֹא דּוֹרְכִים עַל הַפְּרָחִים.', true, 'כָּךְ הַצְּמָחִים לֹא נִפְגָּעִים.', '🌷']
  ];
  var EOPT = ['שׁוֹמֵר עַל הַסְּבִיבָה', 'פּוֹגֵעַ בַּסְּבִיבָה'];
  function envQ(r, K, tip) { var e = K.pick(r, ENV); return Q(r, K, { text: e[0] + ' שׁוֹמֵר אוֹ פּוֹגֵעַ?', pic: e[3], answer: EOPT[e[1] ? 0 : 1], options: EOPT.slice(), keep: true, tip: tip, ex: [{ say: e[2], big: e[3], ltr: true }] }); }
  var ENQ = [
    ['🗑️', 'לְאָן זוֹרְקִים קְלִפָּה שֶׁל בָּנָנָה?', 'לַפַּח', ['לָרִצְפָּה', 'לַדֶּשֶׁא'], 'אַשְׁפָּה זוֹרְקִים רַק לַפַּח.'],
    ['🏞️', 'הוֹסִיפוּ סַפְסָל בַּגִּנָּה. מִי עָשָׂה זֹאת?', 'בְּנֵי אָדָם', ['הָרוּחַ', 'הַצִּפּוֹרִים'], 'אֲנָשִׁים מְשַׁנִּים אֶת הַסְּבִיבָה: בּוֹנִים סַפְסָלִים, שְׁבִילִים וּפָנָסִים.'],
    ['🌳', 'מָה נוֹתֵן לָנוּ עֵץ בֶּחָצֵר?', 'צֵל', ['רַעַשׁ', 'אַשְׁפָּה'], 'עֵץ נוֹתֵן צֵל, וְגַם בַּיִת לְצִפּוֹרִים.'],
    ['🚰', 'אֵיךְ חוֹסְכִים מַיִם?', 'סוֹגְרִים אֶת הַבֶּרֶז', ['מַשְׁאִירִים בֶּרֶז פָּתוּחַ', 'שׁוֹפְכִים מַיִם'], 'סוֹגְרִים אֶת הַבֶּרֶז כְּשֶׁלֹּא צָרִיךְ מַיִם.']
  ];

  (window.TROLL_PACKS = window.TROLL_PACKS || []).push({
    sub: 'sci', grade: 1,
    tiles: [{
      id: 'sci1sense', world: 'מִגְדַּל הַחוּשִׁים', name: 'חֲמֵשֶׁת הַחוּשִׁים', icon: '👀', bld: 'tower', hero: 'חוּשִׁי',
      levels: [
        house('בַּמֶּה מַרְגִּישִׁים', 'בָּעֵינַיִם רוֹאִים, בָּאָזְנַיִם שׁוֹמְעִים, בָּאַף מְרִיחִים, בַּלָּשׁוֹן טוֹעֲמִים, וּבָעוֹר מַרְגִּישִׁים.', [[5, senseItem], [2, senseOrg], [2, senseVerb]]),
        house('הַחוּשִׁים עוֹזְרִים לָנוּ', 'הַחוּשִׁים מְסַפְּרִים לָנוּ מָה קוֹרֶה מִסָּבִיב, וְעוֹזְרִים לְהִזָּהֵר וְלֵהָנוֹת.', [[5, safeItem], [2, senseName], [1.5, box], [3, bankTF(STF)]]),
        house('כֵּלִים שֶׁעוֹזְרִים לַחוּשִׁים', 'אֲנָשִׁים הִמְצִיאוּ כֵּלִים שֶׁעוֹזְרִים לִרְאוֹת וְלִשְׁמֹעַ טוֹב יוֹתֵר.', [[4, toolNeed], [3, toolSense], [4, bankTF(TTF)]])
      ]
    }, {
      id: 'sci1season', world: 'גִּבְעַת הָעוֹנוֹת', name: 'עוֹנוֹת הַשָּׁנָה וּמֶזֶג הָאֲוִיר', icon: '🍂', bld: 'castleSmall', hero: 'גִּשְׁמִי',
      levels: [
        house('אַרְבַּע הָעוֹנוֹת', 'בַּשָּׁנָה אַרְבַּע עוֹנוֹת: סְתָו, חֹרֶף, אָבִיב וְקַיִץ.', [[6, seasonWhen], [2, seasonName], [3, seasonNext]]),
        house('מֶזֶג הָאֲוִיר', 'מִסְתַּכְּלִים בַּשָּׁמַיִם: שֶׁמֶשׁ, עֲנָנִים, גֶּשֶׁם אוֹ רוּחַ?', [[3, weaName], [3, weaPick], [3, weaTake], [3, bankTF(WTF)]]),
        house('מוֹדְדִים מֶזֶג אֲוִיר', 'מַדְחֹם מוֹדֵד חֹם, מַד גֶּשֶׁם מוֹדֵד גֶּשֶׁם, וְשַׁבְשֶׁבֶת מַרְאָה אֶת כִּוּוּן הָרוּחַ.', [[3, cmpThermo], [3, cmpRain], [2, cmpWind], [2, toolPick], [1, toolName]]),
        house('חַגִּים, יָמִים וְלֵילוֹת', 'לְכָל עוֹנָה יֵשׁ חַגִּים, וְאֹרֶךְ הַיּוֹם מִשְׁתַּנֶּה מֵעוֹנָה לְעוֹנָה.', [[3, holSeason], [2, holNick], [6, bankTF(DTF)]])
      ]
    }, {
      id: 'sci1plant', world: 'גַּן הַנְּבָטִים', name: 'צְמָחִים', icon: '🌱', bld: 'house1', hero: 'נִבְטִי',
      levels: [
        house('חֶלְקֵי הַצֶּמַח', 'לַצֶּמַח יֵשׁ שֹׁרֶשׁ, גִּבְעוֹל, עָלִים, פֶּרַח, פְּרִי וּזְרָעִים.', [[3, partName], [3, partPick], [3, partEat], [2, bankTF(PTF)]]),
        house('מִזֶּרַע לְצֶמַח', 'זֶרַע נוֹבֵט, הַצֶּמַח צוֹמֵחַ, פּוֹרֵחַ וְעוֹשֶׂה פְּרִי.', [[4, stageNext], [1.5, stageWord], [3, potQ], [4, bankTF(GTF)]]),
        house('עֵץ, שִׂיחַ, עֵשֶׂב', 'עֵץ גָּבוֹהַּ עִם גֶּזַע אֶחָד, שִׂיחַ עִם כַּמָּה עֲנָפִים, וְעֵשֶׂב נָמוּךְ וְרַךְ.', [[3, formName], [4, formPick], [4, formKnown]])
      ]
    }, {
      id: 'sci1anim', world: 'חֻרְשַׁת הַחַיּוֹת', name: 'בַּעֲלֵי חַיִּים', icon: '🦔', bld: 'pyramidMayan', hero: 'נוֹצִי',
      levels: [
        house('נוֹצוֹת, פַּרְוָה, קַשְׂקַשִּׂים', 'לְבַעֲלֵי חַיִּים יֵשׁ כְּסוּת גּוּף, כְּמוֹ נוֹצוֹת, פַּרְוָה, קַשְׂקַשִּׂים אוֹ שִׁרְיוֹן.', [[5, covName], [4, covPick], [2, bankTF(CTF)]]),
        house('אֵיךְ הֵם זָזִים', 'בַּעֲלֵי חַיִּים עָפִים, שׂוֹחִים, זוֹחֲלִים, הוֹלְכִים אוֹ קוֹפְצִים.', [[4, movePick], [3, organPick], [4, legs]]),
        house('חַיּוֹת וְעוֹנוֹת', 'בַּחֹרֶף יֵשׁ חַיּוֹת שֶׁיְּשֵׁנוֹת, וְיֵשׁ צִפּוֹרִים שֶׁנּוֹדְדוֹת לְמָקוֹם חַם.', [[3, sleeper], [4, seaItem], [5, bankTF(ATF)]])
      ]
    }, {
      id: 'sci1health', world: 'בֵּית הַבְּרִיאוּת', name: 'גּוּף בָּרִיא', icon: '🍎', bld: 'houseAlt1', hero: 'בְּרִיאִי',
      levels: [
        house('נִקָּיוֹן שׁוֹמֵר עָלֵינוּ', 'חַיְדַּקִּים יְכוֹלִים לִגְרֹם לְמַחֲלוֹת. נִקָּיוֹן שׁוֹמֵר עָלֵינוּ.', [[5, bankQ(HYG)], [6, bankTF(HTF)]]),
        house('אֹכֶל וּשְׁתִיָּה', 'הַגּוּף צָרִיךְ אֹכֶל מְגֻוָּן וְהַרְבֵּה מַיִם.', [[4, foodGood], [3, foodTreat], [3, bankQ(FOOD)], [3, bankTF(FTF)]]),
        house('שׁוֹמְרִים עַל הַגּוּף', 'תְּנוּעָה, שֵׁנָה וַהֲגַנָּה מֵהַשֶּׁמֶשׁ וּמֵרַעַשׁ שׁוֹמְרוֹת עַל הַגּוּף.', [[5, bankQ(BODY)], [2, actPick], [3, bankTF(BTF)]])
      ]
    }, {
      id: 'sci1tech', world: 'סַדְנַת הַהַמְצָאוֹת', name: 'טֶכְנוֹלוֹגְיָה וּסְבִיבָה', icon: '💡', bld: 'houseAlt2', hero: 'פָּנָסִי',
      levels: [
        house('טִבְעִי אוֹ מַעֲשֵׂה יְדֵי אָדָם', 'דָּבָר טִבְעִי נִמְצָא בַּטֶּבַע. דָּבָר מַעֲשֵׂה יְדֵי אָדָם בָּנוּ אֲנָשִׁים.', [[5, natQ], [4, natPick]]),
        house('בְּעָיָה וּפִתְרוֹן', 'כְּשֶׁיֵּשׁ בְּעָיָה, אֲנָשִׁים מַמְצִיאִים כְּלִי שֶׁפּוֹתֵר אוֹתָהּ.', [[6, probQ], [3, useQ]]),
        house('שׁוֹמְרִים עַל הַסְּבִיבָה', 'שׁוֹמְרִים עַל הַסְּבִיבָה: עַל הַנִּקָּיוֹן, עַל הַצְּמָחִים וְעַל בַּעֲלֵי הַחַיִּים.', [[8, envQ], [2, bankQ(ENQ)]]),
        house('אוֹר וְקוֹל', 'יֵשׁ מְקוֹרוֹת אוֹר טִבְעִיִּים, כְּמוֹ הַשֶּׁמֶשׁ, וְיֵשׁ שֶׁאֲנָשִׁים הִמְצִיאוּ, כְּמוֹ נוּרָה.', [[3, lightKind], [3, lightPick], [3, bankQ(LQ)], [3, bankTF(LTF)]])
      ]
    }]
  });
})();
