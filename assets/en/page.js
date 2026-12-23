// A page of the English learning track, drawn from DATA. Needs EnKit (kit.js and the kit files the page names).
//   EnPage.art(pg, W, H, st) -> { svg, n }   the picture of a page of W x H px: the scene, the items, the marks of the state
//   EnPage.layout(W, H, o)   -> the numbers everything is placed from (see below)
//   EnPage.CSS               -> the styles of a page (the game and the gallery put them in once)
//   EnPage.render(pg, W, H, st) -> a whole static page as HTML (the gallery; the game builds its own page around art())
// Kinds of a page (pg.kind) and their items:
//   words  { obj, word }                              tiles  { big, sub?, obj?, c? }  (letters, syllables, words to read)
//   say    { obj, word, say, mark?, n?, k?, hold? }    where  { obj, rel, of, word, say }
//   body   { part, word } on pg.figure                build  { say, chunks, pic: an item of a say or a where page }
// st: { mode: 'learn' | 'practice', sel, heard: [i], found: i, label: true when written English is shown, cur: the sentence of a build page,
//       top: the height taken above the page by a bar that is drawn over it (56 in the gallery, 0 in the game) }
// Every item is a group <g class="enp-it" data-i="3"> and has a tap place <circle|rect class="enp-hit" data-i="3"> of at least 48 px.
var EnPage = (function () {
  'use strict';
  var K = typeof EnKit !== 'undefined' ? EnKit : require('./kit.js'), INK = '#2e2350', FONT = 'font-family="Rubik,Arial,sans-serif"';
  function n1(v) { return Math.round(v * 10) / 10; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  // The numbers of a page. Nothing of the lesson is ever placed outside [x0, x1] x [z0, zb]; the troll owns everything under z1.
  function layout(W, H, o) {
    o = o || {}; var land = H < 520, top = o.top == null ? 56 : o.top, L = { W: W, H: H, land: land, top: top, x0: 0, x1: W };
    L.ts = land ? 64 : H >= 760 ? 132 : 116;          // the height of the troll
    L.lane = land ? H - 12 : H - 86;                   // the y the troll walks on
    L.laneH = land ? 14 : 24;
    L.z0 = land ? top + 8 : top + 76;                  // under the bar of the question
    L.z1 = Math.round(L.lane - L.ts);                  // above the head of the troll
    L.zb = L.z1 - (land ? 6 : 26);                     // the ground of the front row: a name plate fits between it and the troll
    L.tagY = land ? top + 24 : top + 38;               // the middle of a sentence shown at the top
    if (land) { L.x1 = W - 190; L.z1 = H - 16; L.zb = L.z1 - 24; } // lying phone: the button and the troll stand to the right of the lesson
    if (o.build) { if (land) { L.x1 = Math.round(W * .42); L.z0 = top + 8; } else { L.z0 = top + 8; L.zb = L.z1 - 178; } } // a building page: the tiles take the lower part
    L.hor = Math.round(L.z0 + (L.zb - L.z0) * (land || o.build ? .3 : .17));
    return L;
  }
  // where the objects of a page of words stand: rows from the back to the front; a back row is a little smaller and higher
  function slots(n, L, rw) {
    var rows = rw ? rw : L.land ? (n > 3 && L.x1 - L.x0 < 520 ? [Math.ceil(n / 2), Math.floor(n / 2)] : [n]) : n <= 2 ? [n] : n === 3 ? [1, 2] : n === 4 ? [2, 2] : n === 5 ? [2, 3] : [3, 3];
    var R = rows.length, out = [], r, c, rh = (L.zb - L.z0) / R, cols = Math.max.apply(null, rows), wd = L.x1 - L.x0 - 16, size = Math.min(rh * .9, wd / cols, 176);
    for (r = 0; r < R; r++) for (c = 0; c < rows[r]; c++) {
      var k = 1 - (R - 1 - r) * .08, cw = wd / rows[r], shift = R > 1 && rows[r] === cols ? (r % 2 ? 6 : -6) : 0;
      out.push({ x: L.x0 + 8 + cw * (c + .5) + shift, y: Math.round(L.z0 + rh * (r + 1) - (R - 1 - r) * rh * .1 - (c % 2 ? 0 : 8)), s: size * k, row: r });
    }
    return out;
  }
  function sign(name, x, y, k) { return '<g transform="translate(' + n1(x) + ' ' + n1(y) + ') scale(' + (k || 1) + ')">' + K.SIGN[name]() + '</g>'; }
  function spot(x, y, s, c) { var e = '<ellipse cx="' + n1(x) + '" cy="' + n1(y - s * .03) + '" rx="' + n1(s * .5) + '" ry="' + n1(s * .16) + '" '; return e + 'fill="' + c + '" opacity=".5"/>' + e + 'fill="none" stroke="' + c + '" stroke-width="4"/>'; }
  function ring(x, y, r, c) { var e = '<circle cx="' + n1(x) + '" cy="' + n1(y) + '" r="' + n1(r) + '" '; return e + 'fill="' + c + '" opacity=".35"/>' + e + 'fill="none" stroke="' + c + '" stroke-width="5"/>'; }
  function waves(x, y) { return '<path class="enp-wv" d="M' + n1(x) + ',' + n1(y - 7) + ' q7,7 0,14 M' + n1(x + 8) + ',' + n1(y - 13) + ' q13,13 0,26" fill="none" stroke="#1e6fe0" stroke-width="3.4" stroke-linecap="round"/>'; }
  function tagW(text, fs) { return Math.max(60, text.replace(/\*/g, '').length * fs * .6 + 28); }
  // a label: dark, rounded, the words in white; *words* between stars are the ones the page teaches (yellow)
  function tag(text, x, y, L, fs) {
    fs = fs || 21; var w = tagW(text, fs), h = fs + 16, parts = text.split('*'), i, t = '';
    if (w > L.W - 12) { fs = Math.floor(fs * (L.W - 12) / w); w = tagW(text, fs); }
    x = Math.max(6 + w / 2, Math.min(L.W - 6 - w / 2, x));
    for (i = 0; i < parts.length; i++) t += i % 2 ? '<tspan fill="#ffd23f">' + esc(parts[i]) + '</tspan>' : esc(parts[i]);
    return '<g class="enp-tag"><rect x="' + n1(x - w / 2) + '" y="' + n1(y - h / 2 + 3) + '" width="' + n1(w) + '" height="' + h + '" rx="' + n1(h / 2.4) + '" fill="#1a1238" opacity=".25"/><rect x="' + n1(x - w / 2) + '" y="' + n1(y - h / 2) + '" width="' + n1(w) + '" height="' + h + '" rx="' + n1(h / 2.4) + '" fill="' + INK + '"/>' +
      '<text x="' + n1(x) + '" y="' + n1(y + fs * .35) + '" text-anchor="middle" font-size="' + fs + '" font-weight="700" fill="#fff" ' + FONT + ' xml:space="preserve">' + t + '</text></g>';
  }
  function it(i, markup, cls) { return '<g class="enp-it' + (cls ? ' ' + cls : '') + '" data-i="' + i + '">' + markup + '</g>'; }
  function hit(i, x, y, r, z) { return '<circle class="enp-hit" data-i="' + i + '"' + (z ? ' data-z="' + z + '"' : '') + ' cx="' + n1(x) + '" cy="' + n1(y) + '" r="' + n1(Math.max(24, r)) + '" fill="#fff" fill-opacity="0"/>'; }
  // one item of a page of words or sentences: the object, several of it (n), bigger or smaller (k), or a person holding a thing (hold)
  function drawItem(q, x, y, s) {
    var m = K.meta(q.obj) || {}, z = (m.zoom || (m.file === 'people' && q.obj.indexOf('feel') ? 1.18 : 1)) * (q.k || 1), i, out = '';
    if (q.n > 1) { var n = q.n, cols = n <= 3 ? n : Math.ceil(n / 2), rows = Math.ceil(n / cols), ss = Math.min(s * .98 / cols * 1.25, s * .62); for (i = 0; i < n; i++) { var rr = Math.floor(i / cols), inRow = rr === rows - 1 ? n - cols * (rows - 1) : cols; out += K.use(q.obj, x + ((i % cols) - (inRow - 1) / 2) * (s * .98 / cols), y - (rows - 1 - rr) * ss * .62, ss); } return out; }
    if (q.hold) return K.use(q.obj, x - s * .16, y, s * z) + K.use(q.hold, x + s * .3, y, s * .5);
    return K.use(q.obj, x, y, s * z);
  }
  var REL = { on: [50, 35], under: [50, 91], 'in': [50, 60], next: [124, 91] };
  // ---- where a thing stands by another (task "enteach"). f: the other thing { x, y: the middle of its foot, k: px for a unit of its box },
  // u: the unit of the picture. One size for a thing by a piece of furniture, whatever the place, so the pictures of one question differ
  // in the place only. -> { x, y: the foot of the thing, s, z: 'before' | 'mid' | 'after' (drawn before the furniture, between its back
  // and its fore part, after it), box: [x0, y0, x1, y1] of the thing, and the lines of the furniture that the place is measured by }
  function stand(q, f, u) {
    var m = K.meta(q.of) || {}, r = q.rel, k = f.k, X = function (v) { return f.x + (v - 50) * k; }, Y = function (v) { return f.y + (v - 92) * k; };
    var x0 = m.x0 == null ? 6 : m.x0, x1 = m.x1 == null ? 94 : m.x1, top = m.top == null ? 35 : m.top, hi = m.hi == null ? top : m.hi, gap = m.gap, side = m.side || 1, hide = m.hide || [x0, x1];
    var s = Math.min(u * .62, gap ? (90 - gap[2]) * k / .86 : 1e9), hw = s * .4, hh = s * .86, x = X(50), y = Y(91), z = 'after';
    if (r === 'on') { x = X(m.onx == null ? 50 : m.onx); y = Y(top + 1); }
    else if (r === 'under' && gap) { x = X((gap[0] + gap[1]) / 2); y = Y(90); z = 'mid'; }
    else if (r === 'in') { y = Y(m.iny || 70); z = 'mid'; }
    else if (r === 'next') x = side > 0 ? X(x1) + u * .14 + hw : X(x0) - u * .14 - hw;
    else if (r === 'behind') { x = side > 0 ? X(hide[0]) - hw * .25 : X(hide[1]) + hw * .25; y = Y(86); z = 'before'; } // more than half of it shows at the side, the rest is hidden
    else if (r === 'over') y = Y(hi) - u * .16;
    return { x: x, y: y, s: s, z: z, box: [x - hw, y - hh, x + hw, y], top: Y(top), hi: Y(hi), floor: Y(91), x0: X(x0), x1: X(x1), hide: [X(hide[0]), X(hide[1])], gap: gap ? [X(gap[0]), X(gap[1]), Y(gap[2])] : null, side: side, rel: r };
  }
  // the room a piece of furniture needs with a thing next to it and behind it: [left, right] from its middle, for the unit u
  function reach(of, u) {
    var m = K.meta(of) || {}, f = { x: 0, y: 0, k: u * (m.w || 1.5) / 100 }, a = stand({ of: of, rel: 'on' }, f, u), lo = a.x0, hi = a.x1;
    (m.mid ? [] : ['next']).concat(m.hide ? ['behind'] : []).forEach(function (r) { var b = stand({ of: of, rel: r }, f, u).box; lo = Math.min(lo, b[0]); hi = Math.max(hi, b[2]); });
    return [lo, hi];
  }
  function fgroup(f, inner) { return '<g transform="translate(' + n1(f.x - 50 * f.k) + ' ' + n1(f.y - 92 * f.k) + ') scale(' + n1(f.k * 100) / 100 + ')">' + inner + '</g>'; }
  function fore(q, f) { var ob = K.OBJ[q.of]; return q.rel === 'in' ? (ob.front ? fgroup(f, ob.front()) : '') : q.rel === 'under' && ob.fore ? fgroup(f, ob.fore()) : ''; } // the part of the furniture in front of the thing


  function art(pg, W, H, st) {
    st = st || {}; var L = layout(W, H, { top: st.top, build: pg.kind === 'build' }), practice = st.mode === 'practice', sel = st.sel, heard = st.heard || [], items = pg.items, n = items.length, i, q, P = [];
    var s = K.scene(pg.scene, W, H, L, pg.sceneOpt), body = '', marks = '', hits = '', hot = practice ? st.found : sel, hc = practice ? '#3ec46d' : '#ffd23f', label = st.label !== false;
    if (pg.kind === 'build') { var cur = items[st.cur || 0]; return { svg: wrap(W, H, s + single(cur.pic, L, st.done)), n: 1, L: L }; }
    if (pg.kind === 'tiles') return tiles(pg, W, H, L, st, s);
    if (pg.kind === 'where') {
      var w = whereLay(items, L), back = '', objs = '';
      Object.keys(w.F).forEach(function (f) { var a = w.F[f], ob = K.OBJ[f]; back += ob.back ? '<g transform="translate(' + n1(a.x - 50 * a.k) + ' ' + n1(a.y - 92 * a.k) + ') scale(' + n1(a.k * 100) / 100 + ')">' + ob.back() + ob.front() + '</g>' : K.use(f, a.x, a.y, a.k * 100); });
      for (i = 0; i < n; i++) { q = items[i]; P.push(w.P[i]); objs += it(i, relObj(q, w.P[i], w.F[q.of], i)); }
      // what stands behind a thing is drawn before it
      var beh = ''; for (i = 0; i < n; i++) if (w.P[i].z === 'before') beh += it(i, K.use(items[i].obj, w.P[i].x, w.P[i].y, w.P[i].s));
      body = beh + back + objs;
    } else if (pg.kind === 'body') {
      var m = K.meta(pg.figure), fh = L.zb + 20 - L.z0, fk = Math.min(fh / 96, (L.x1 - L.x0 - 150) / 70), fx = (L.x0 + L.x1) / 2, fy = L.zb + 20;
      body = '<g transform="translate(' + n1(fx - 50 * fk) + ' ' + n1(fy - 92 * fk) + ') scale(' + n1(fk * 100) / 100 + ')">' + K.obj(pg.figure) + '</g>';
      for (i = 0; i < n; i++) { var a2 = m.parts[items[i].part], px = fx + (a2[0] - 50) * fk, side = a2[0] < 50 || (a2[0] === 50 && i % 2 === 0) ? -1 : 1; P.push({ part: 1, cx: px, cy: fy + (a2[1] - 92) * fk, r: Math.max(16, a2[2] * fk), side: side, bx: side < 0 ? L.x0 + 30 : L.x1 - 30 }); }
      // the badges stand in two columns beside the figure, never on it; in each column they keep their order and a distance
      [-1, 1].forEach(function (sd) { var col = P.filter(function (p) { return p.side === sd; }).sort(function (a, b) { return a.cy - b.cy; }), j, lo = L.z0 + 26, hi = L.zb - 6; for (j = 0; j < col.length; j++) { col[j].by = Math.max(lo + j * 58, Math.min(hi - (col.length - 1 - j) * 58, col[j].cy)); if (j && col[j].by < col[j - 1].by + 58) col[j].by = col[j - 1].by + 58; } });
    } else {
      P = slots(n, L, pg.rows);
      for (i = 0; i < n; i++) { q = items[i]; P[i].gy = P[i].y; if ((K.meta(q.obj) || {}).float && !(q.n > 1)) P[i].y -= P[i].s * .12; }
      P.map(function (p, j) { return j; }).sort(function (a, b) { return P[a].y - P[b].y; }).forEach(function (j) { body += it(j, drawItem(items[j], P[j].x, P[j].y, P[j].s)); });
    }
    for (i = 0; i < n; i++) if (!P[i].part) { P[i].cx = P[i].x; P[i].cy = P[i].y - P[i].s * .46; P[i].r = P[i].s * .5; }
    if (hot != null && P[hot] && !P[hot].part) s += spot(P[hot].x, P[hot].gy || P[hot].y, P[hot].s, hc);
    s += body;
    if (hot != null && P[hot] && P[hot].part) s += ring(P[hot].cx, P[hot].cy, P[hot].r, hc);
    for (i = 0; i < n; i++) {
      var p = P[i]; q = items[i];
      if (p.part) {
        if (!practice) marks += '<path d="M' + n1(p.cx + p.side * p.r * .6) + ',' + n1(p.cy) + ' L' + n1(p.bx - p.side * 16) + ',' + n1(p.by) + '" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="' + n1(p.cx + p.side * p.r * .6) + '" cy="' + n1(p.cy) + '" r="3.6" fill="#fff"/>' + it(i, sign(heard.indexOf(i) >= 0 ? 'check' : 'speaker', p.bx, p.by, 1.5), 'enp-bd');
        hits += hit(i, p.cx, p.cy, p.r) + (practice ? '' : hit(i, p.bx, p.by, 24));
        if (!practice && i === sel && label) marks += tag(q.word, p.bx, p.by - 34, L, 20);
        if (practice && st.found === i) marks += sign('star', p.cx + p.r * .8, p.cy - p.r * .8, 1.5);
        continue;
      }
      var bx = Math.min(L.x1 - 16, Math.max(L.x0 + 16, p.x + p.s * .32)), by = Math.max(L.z0 + 14, p.y - p.s * .86);
      if (q.mark) marks += sign(q.mark === 'like' ? 'heart' : q.mark === 'yes' ? 'check' : 'no', Math.max(L.x0 + 16, p.x - p.s * .3), by, Math.max(1.1, p.s / 86));
      if (!practice) marks += it(i, sign(heard.indexOf(i) >= 0 ? 'check' : 'speaker', bx, by, Math.max(1, p.s / 92)), 'enp-bd');
      if (practice && st.found === i) marks += sign('star', bx, by, 1.6);
      hits += hit(i, p.cx, p.cy, p.r * .92);
    }
    if (!practice && sel != null && P[sel]) {
      q = items[sel]; var ps = P[sel];
      if (label && q.say && !ps.part) marks += tag(q.say, (L.x0 + L.x1) / 2, L.tagY, L, 21);
      if (!ps.part && (!q.say || !label)) { var ty = (ps.gy || ps.y) + 17, tw = label && !q.say ? tagW(q.word, 21) : 0, tx = Math.max(L.x0 + 6 + tw / 2, Math.min(L.x1 - 28 - tw / 2, ps.x)); marks += (label && !q.say ? tag(q.word, tx, ty, L) : '') + waves(tx + tw / 2 + 6, label && !q.say ? ty : ps.cy - ps.r * .5); }
    }
    return { svg: wrap(W, H, s + marks + hits), n: n, L: L, P: P };
  }
  function wrap(W, H, inner) { return '<svg class="enp-art" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" direction="ltr">' + inner + '</svg>'; }
  // a page of relations: the things (of) stand on the floor or hang on the wall, the objects take their places by them
  function whereLay(items, L) {
    var wd = L.x1 - L.x0, zh = L.zb - L.z0, u = L.u || Math.min(wd * .225, zh * .34), F = {}, floor = [], wall = [], P = [], i;
    items.forEach(function (q) { if (!F[q.of]) { F[q.of] = 1; ((K.meta(q.of) || {}).wall ? wall : floor).push(q.of); } });
    if (floor.length > 2) u = Math.min(u, wd * (floor.length > 3 ? .13 : .17));
    wall.forEach(function (f, j) { F[f] = { x: L.x0 + wd * (wall.length > 1 ? [.26, .74][j] : floor.length ? .27 : .5), y: L.land || zh < 230 ? L.z0 + zh * .46 : Math.max(L.z0 + u * 1.2, L.zb - 4 - u * 2.5), k: u * (K.meta(f).w || 1.5) / 100 }; });
    floor.forEach(function (f, j) { var xs = floor.length === 1 ? [wall.length ? .62 : .5] : floor.length === 2 ? [.27, .8] : floor.length === 3 ? [.18, .5, .83] : [.12, .37, .63, .88]; F[f] = { x: L.x0 + wd * xs[j], y: L.zb - 2, k: u * (K.meta(f).w || 1.5) / 100 }; });
    for (i = 0; i < items.length; i++) P.push(stand(items[i], F[items[i].of], u));
    return { F: F, P: P, u: u };
  }
  var CLIPN = 0;
  function relObj(q, p, fq, i) { return p.z === 'before' ? '' : mv(K.use(q.obj, p.x, p.y, p.s)) + (p.z === 'mid' ? fore(q, fq) : ''); }
  function mv(s) { return '<g class="enp-mv">' + s + '</g>'; } // the thing that changes its place from one picture of a lesson to the next
  // the picture of one sentence of a building page: one item of a say page or of a where page, big, in the middle
  function single(q, L, done) {
    var cx = (L.x0 + L.x1) / 2, zh = L.zb - L.z0, s = '';
    if (q.rel) { // the furniture stands at the same place in every picture: room is kept at the side where "next to" is
      var m = K.meta(q.of) || {}, u = L.u || Math.min((L.x1 - L.x0) * .225, zh * .34), a = { x: cx, y: L.zb - 2, k: u * (m.w || 1.5) / 100 }, p = stand(q, a, u);
      var rc = reach(q.of, u); a.x = cx - (rc[0] + rc[1]) / 2; p = stand(q, a, u);
      var ob = K.OBJ[q.of], thing = ob.back ? fgroup(a, ob.back() + ob.front()) : K.use(q.of, a.x, a.y, a.k * 100);
      s = (p.z === 'before' ? mv(K.use(q.obj, p.x, p.y, p.s)) : '') + thing + relObj(q, p, a, 0); single.at = [p.x, p.y]; single.geo = p;
    } else { single.at = null; single.geo = null; var sz = L.big ? Math.min(zh * (q.k < 1 ? 1.3 : q.k > 1 ? .78 : .92), (L.x1 - L.x0) * (q.n > 1 ? .94 : q.hold ? .8 : .7)) * (q.n > 3 ? 1.25 : 1) : Math.min(zh * .8, (L.x1 - L.x0) * .5, 170), y = L.zb - 4; s = spot(cx, y, sz, done ? '#3ec46d' : '#ffffff') + drawItem(q, cx, y, sz) + (q.mark ? sign(q.mark === 'like' ? 'heart' : q.mark === 'yes' ? 'check' : 'no', cx - sz * .5, y - sz * .8, 1.7) : ''); }
    return '<g class="enp-it enp-pic">' + s + '</g>';
  }
  // ---- task "enteach": one item alone on a card of its own (a picture of a lesson, an answer of a question). The card is drawn in a
  // box of 300 units across and scaled to w x h px, so a thing has the same place in every card of one size. -> { svg, at: [x, y] | null }
  var CARD = [['#fff6dc', '#ffe3b0'], ['#e6f6ff', '#cfeaff'], ['#eaf9ee', '#d2f0dc'], ['#f3ecff', '#e2d6ff']];
  function panel(q, w, h, o) {
    o = o || {}; var VW = 300, VH = Math.round(300 * h / w), c = CARD[(o.tone || 0) % CARD.length], fl = Math.round(VH * .7), L = { W: VW, H: VH, x0: 0, x1: VW, z0: 14, zb: VH - Math.max(14, VH * .1), land: false, big: 1 }; L.u = Math.min(VW * .34, (L.zb - L.z0) * .44);
    if (q.rel) { var fm = K.meta(q.of) || {}, fw = (fm.w || 1.5) / 100; var r1 = reach(q.of, 1); L.u = Math.min((VW - 20) / (r1[1] - r1[0]), (L.zb - L.z0 - 6) / ((92 - (fm.hi == null ? 10 : fm.hi)) * fw + (fm.air ? .72 : .12))); } // the furniture fills the card, with room for the thing beside it and over it
    var s = '<rect width="' + VW + '" height="' + VH + '" fill="' + c[0] + '"/><rect y="' + fl + '" width="' + VW + '" height="' + (VH - fl) + '" fill="' + c[1] + '"/>' + single(q, L, false).replace('fill="#ffffff" opacity=".5"', 'fill="#ffffff" opacity="0"').replace('stroke="#ffffff" stroke-width="4"', 'stroke="none"');
    return { svg: '<svg class="enl-pic" viewBox="0 0 ' + VW + ' ' + VH + '" width="' + Math.round(w) + '" height="' + Math.round(h) + '" direction="ltr" preserveAspectRatio="xMidYMid slice">' + s + '</svg>', at: single.at, geo: single.geo, vw: VW, vh: VH };
  }
  // the scene of a page with nothing on it: the lesson and the questions of pictures stand on it as cards
  function back(pg, W, H, st) { var L = layout(W, H, { top: (st || {}).top }); return wrap(W, H, K.scene(pg.scene, W, H, L, pg.sceneOpt)); }
  // ---- a page of tiles: letters (big 'Aa', a picture under them), syllables and words to read ----
  var TCOL = ['#e8413c', '#1e6fe0', '#2f9a4a', '#8e5cff', '#f07f2e', '#d81b72'];
  function tiles(pg, W, H, L, st, s) {
    var items = pg.items, n = items.length, practice = st.mode === 'practice', heard = st.heard || [], heard2 = st.heard2 || [], cols = L.land ? (n <= 4 ? n : 3) : 2, rows = Math.ceil(n / cols), gap = 8, x0 = L.x0 + 8, y0 = L.z0 - (L.land ? 0 : 6), wd = L.x1 - L.x0 - 16, ht = L.z1 - 6 - y0;
    var cw = (wd - gap * (cols - 1)) / cols, ch = Math.min((ht - gap * (rows - 1)) / rows, 190), i, hits = '', out = '';
    for (i = 0; i < n; i++) {
      var q = items[i], c = i % cols, r = Math.floor(i / cols), inRow = r === rows - 1 ? n - cols * (rows - 1) : cols, x = x0 + c * (cw + gap) + (cols - inRow) * (cw + gap) / 2, y = y0 + r * (ch + gap), col = TCOL[(q.c == null ? i : q.c) % TCOL.length];
      var on = practice ? st.found === i : st.sel === i, edge = on ? (practice ? '#3ec46d' : '#ffc233') : '#d9d3ea', t = '<rect x="' + n1(x + 2) + '" y="' + n1(y + 5) + '" width="' + n1(cw) + '" height="' + n1(ch) + '" rx="18" fill="#1a1238" opacity=".2"/><rect x="' + n1(x) + '" y="' + n1(y) + '" width="' + n1(cw) + '" height="' + n1(ch) + '" rx="18" fill="#fff" stroke="' + edge + '" stroke-width="' + (on ? 5 : 2.4) + '"/>';
      var letter = q.big.length === 2 && q.big[0].toLowerCase() === q.big[1] && q.big[0] !== q.big[1], pic = q.obj && !(practice && pg.hidePic), ps = Math.min(ch * (letter ? .4 : .42), cw * .36, 70);
      if (letter) { var fs = Math.min(92, ch * .63, cw * .56), base = y + (pic ? ch * .06 : (ch - fs * .72) / 2) + fs * .78; t += '<text x="' + n1(x + cw / 2) + '" y="' + n1(base) + '" text-anchor="middle" font-size="' + n1(fs) + '" font-weight="700" ' + FONT + '><tspan fill="' + INK + '">' + q.big[0] + '</tspan><tspan fill="' + col + '">' + q.big[1] + '</tspan></text>'; }
      var side = pic && !letter && cw > 140, tx = side ? x + cw * .37 : x + cw / 2;
      if (!letter) { var fs2 = Math.min(ch * (pic && !side ? .4 : .5), ((side ? cw * .6 : cw) - 20) / Math.max(2, q.big.length) / .6, 64), by2 = y + (pic && !side ? ch * .44 : ch * .5 + fs2 * .2) + (q.sub ? 8 : 0); t += '<text x="' + n1(tx) + '" y="' + n1(by2 + fs2 * .12) + '" text-anchor="middle" font-size="' + n1(fs2) + '" font-weight="700" fill="' + INK + '" ' + FONT + '>' + marked(q.big, q.hi, col) + '</text>' + (q.sub ? '<text x="' + n1(tx) + '" y="' + n1(y + 22) + '" text-anchor="middle" font-size="16" font-weight="700" fill="' + col + '" ' + FONT + '>' + esc(q.sub) + '</text>' : ''); }
      if (side) ps = Math.min(ch * .74, cw * .4, 84);
      if (pic) { var pxx = side ? x + cw * .76 : x + cw / 2 + (letter ? cw * .2 : 0), pyy = side ? y + ch / 2 + ps * .46 : y + ch - 9; t += K.use(q.obj, pxx, pyy, ps); if (!practice && q.say2) t += sign(heard2.indexOf(i) >= 0 ? 'check' : 'sound2', pxx + ps * .46, pyy - ps * .78, 1.05); hits += practice || !q.say2 ? '' : hit(i, pxx, pyy - ps * .45, ps * .56, 'b'); }
      else if (!practice && q.say2) { t += sign(heard2.indexOf(i) >= 0 ? 'check' : 'sound2', x + cw - 22, y + ch - 22, 1.2); hits += hit(i, x + cw - 22, y + ch - 22, 24, 'b'); }
      if (!practice) t += sign(heard.indexOf(i) >= 0 ? 'check' : 'speaker', x + 21, y + 21, 1.05);
      if (practice && st.found === i) t += sign('star', x + cw - 20, y + 20, 1.5);
      out += it(i, t); hits = '<rect class="enp-hit" data-i="' + i + '" x="' + n1(x) + '" y="' + n1(y) + '" width="' + n1(cw) + '" height="' + n1(ch) + '" rx="18" fill="#fff" fill-opacity="0"/>' + hits;
    }
    return { svg: wrap(W, H, s + out + hits), n: n, L: L };
  }
  // the letters of a tile that the page is about (hi: 'sh' in 'ship') are coloured
  function marked(t, hi, col) { var k = hi ? t.indexOf(hi) : -1; return k < 0 ? esc(t) : esc(t.slice(0, k)) + '<tspan fill="' + col + '">' + esc(hi) + '</tspan>' + esc(t.slice(k + hi.length)); }

  // ---- the static page of the gallery: the same picture with a simple frame around it ----
  function tilesHTML(q, st) { // the strip and the tiles of a building page, for a still picture: st.built tiles are already in the strip
    var ch = q.chunks, built = st.built || 0, order = q.order || ch.map(function (c, i) { return i; }), s = '<div class="enp-build" dir="ltr"><div class="enp-strip"><span class="enp-spk s">' + SPK + '</span>', i;
    for (i = 0; i < ch.length; i++) s += i < built ? '<b class="enp-w' + (ch[i].pic ? ' pic' : '') + '">' + tileIn(ch[i], i === 0) + '</b>' : '<i class="enp-gap' + (ch[i].pic ? ' pic' : '') + '"></i>';
    s += (ch[0].pic ? '' : '<b class="enp-dot">.</b>') + '</div><div class="enp-pool' + (ch[0].pic ? ' pic' : '') + '">';
    order.forEach(function (j) { if (j >= built) s += '<button class="enp-tile' + (ch[j].pic ? ' pic' : '') + '">' + tileIn(ch[j]) + '</button>'; });
    return s + '</div></div>';
  }
  function tileIn(c, first) { if (c.pic) return '<svg viewBox="-4 -2 108 104" width="58" height="58" direction="ltr">' + (K.SIGN[c.pic] ? '<g transform="translate(50 50) scale(3.6)">' + K.SIGN[c.pic]() + '</g>' : K.obj(c.pic)) + '</svg>'; var t = c.t; return esc(first ? t.charAt(0).toUpperCase() + t.slice(1) : t); }
  var SPK = '<svg viewBox="-15 -15 30 30" width="28" height="28"><path d="M-9,-4 h6 l7,-6 v20 l-7,-6 h-6 z" fill="#fff"/><path d="M7,-6 q6,6 0,12" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>';
  function render(pg, W, H, st) {
    st = st || {}; var a = art(pg, W, H, st), L = a.L, practice = st.mode === 'practice', pgN = st.page || [1, 5], dots = '', d, build = pg.kind === 'build';
    for (d = 1; d <= pgN[1]; d++) dots += '<i class="' + (d < pgN[0] ? 'd' : d === pgN[0] ? 'n' : '') + '"></i>';
    var home = '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M3,11 L12,3 L21,11 V20 Q21,21 20,21 H15 V14 H9 V21 H4 Q3,21 3,20 Z" fill="#2e2350"/></svg>';
    a.svg = a.svg.replace('>', '>' + K.defs());
    var html = '<div class="enp still' + (L.land ? ' land' : '') + (build ? ' bld' : '') + '" style="width:' + W + 'px;height:' + H + 'px" dir="rtl">' + a.svg;
    html += '<div class="enp-top"><span class="enp-pill enp-home">' + home + '</span><span class="enp-dots">' + dots + '</span><span class="enp-pill">' + pg.title + '</span></div>';
    if (practice && !build) { var q = pg.items[st.ask == null ? st.found || 0 : st.ask], show = q.askShow, txt = show ? '' : q.ask || q.say || q.word || q.big; if (pg.kind === 'tiles' && !show) st = Object.assign({}, st, { label: false }); html += '<div class="enp-ask" style="top:' + (L.top + 4) + 'px"><span class="enp-spk">' + SPK + '</span>' + (st.label === false && !show ? '' : '<span class="enp-q">' + (show ? (show.obj ? '<svg viewBox="-4 -2 108 104" width="52" height="52">' + K.obj(show.obj) + '</svg>' : '<b class="enp-big">' + esc(show.t) + '</b>') : esc(String(txt).replace(/\*/g, ''))) + '</span>') + '</div>'; }
    if (build) html += '<div class="enp-bwrap" style="' + (L.land ? 'left:' + (L.x1 + 8) + 'px;right:8px;top:' + (L.top + 6) + 'px' : 'left:0;right:0;top:' + (L.zb + 30) + 'px') + '">' + tilesHTML(pg.items[st.cur || 0], st) + '</div>';
    html += '<div class="enp-troll" style="height:' + L.ts + 'px;bottom:' + (H - L.lane - Math.round(L.ts * .05)) + 'px;left:' + n1(L.land ? W - 180 : (st.tx == null ? .2 : st.tx) * (W - L.ts)) + 'px">' + (st.troll || '') + '</div>';
    html += '<button class="enp-btn">' + (practice || build ? 'לַדַּף הַבָּא' : 'לְתַרְגֵּל') + '<svg viewBox="0 0 16 16" width="16" height="16"><path d="M12,2 L3,8 L12,14 Z" fill="#fff"/></svg></button></div>';
    return html;
  }
  var CSS = '.enp{position:relative;overflow:hidden;font-family:"Rubik","Varela Round",Arial,sans-serif;background:#8fd0ff;-webkit-user-select:none;user-select:none;touch-action:manipulation}.enp.still{border-radius:26px}.enp-art{position:absolute;inset:0;display:block;direction:ltr}' +
    '.enp-hit{cursor:pointer}.enp-it{transform-box:fill-box;transform-origin:50% 100%}.enp-it.no{animation:enpno .45s}.enp-it.yes{animation:enpyes .6s}.enp-it.pop{animation:enppop .35s}.enp-wv{animation:enpwv .9s ease-in-out infinite}' +
    '@keyframes enpno{20%{transform:translateX(-7px) rotate(-4deg)}50%{transform:translateX(7px) rotate(4deg)}80%{transform:translateX(-4px)}}@keyframes enpyes{30%{transform:translateY(-16px) scale(1.08)}60%{transform:translateY(0) scale(.97)}}@keyframes enppop{40%{transform:scale(1.09)}}@keyframes enpwv{50%{opacity:.35}}' +
    '.enp-top{position:absolute;top:10px;left:10px;right:10px;display:flex;justify-content:space-between;align-items:center}' +
    '.enp-pill{background:rgba(255,255,255,.96);border-radius:999px;padding:0 14px;height:38px;display:flex;align-items:center;font-weight:700;color:#2e2350;box-shadow:0 3px 0 rgba(46,35,80,.18);font-size:16px}.enp-home{width:44px;height:44px;padding:0;justify-content:center}' +
    '.enp-dots{display:flex;gap:6px;direction:ltr}.enp-dots i{width:11px;height:11px;border-radius:50%;background:rgba(255,255,255,.65);box-shadow:0 1px 0 rgba(46,35,80,.2)}.enp-dots i.d{background:#3ec46d}.enp-dots i.n{background:#ffcc3d;outline:3px solid #fff}' +
    '.enp-ask{position:absolute;left:12px;right:12px;margin:0 auto;width:-moz-fit-content;width:fit-content;min-width:64px;max-width:calc(100% - 24px);box-sizing:border-box;min-height:64px;background:rgba(255,255,255,.97);border-radius:22px;padding:6px 22px 6px 8px;display:flex;align-items:center;gap:12px;box-shadow:0 5px 0 rgba(46,35,80,.16);direction:ltr;border:0;font:inherit;cursor:pointer}.enp-ask.solo{padding:6px 8px}' +
    '.enp-spk{width:50px;height:50px;border-radius:50%;background:#1e6fe0;box-shadow:0 4px 0 #134c9e;display:flex;align-items:center;justify-content:center;flex:none}.enp-spk.s{width:48px;height:48px}.enp-q{font-size:22px;line-height:1.1;font-weight:700;color:#2e2350;display:flex;align-items:center}.enp-big{font-size:46px;line-height:1}' +
    '.enp-troll{position:absolute;pointer-events:none;will-change:transform}.enp-troll>svg,.enp-th>svg{height:100%;width:auto;display:block;overflow:visible}.enp-tf,.enp-th{height:100%}.enp-th.hop{animation:enphop .5s ease-in-out 2}@keyframes enphop{50%{transform:translateY(-14px)}}' +
    '.enp-troll.walk{animation:enpwalk var(--t,12s) linear infinite alternate}@keyframes enpwalk{to{transform:translateX(var(--d,200px))}}.enp-troll.walk .enp-tf{animation:enpflip calc(var(--t,12s)*2) steps(1) infinite}@keyframes enpflip{0%{transform:scaleX(1)}50%{transform:scaleX(-1)}}' +
    '.enp-arth{position:absolute;inset:0}.enp [hidden]{display:none!important}.enp-rw{position:absolute;left:50%;transform:translateX(-50%);bottom:80px;background:#fff;border-radius:999px;padding:4px 14px;font-weight:700;font-size:18px;color:#2e2350;display:flex;gap:6px;align-items:center;direction:ltr;box-shadow:0 3px 0 rgba(46,35,80,.18);animation:enppop .5s}.enp.land .enp-rw{left:auto;right:12px;transform:none;bottom:66px}' +
    '.enp-btn{position:absolute;left:50%;transform:translateX(-50%);bottom:12px;height:56px;padding:0 28px;border-radius:999px;border:0;font:inherit;font-size:21px;font-weight:700;color:#fff;background:#d81b72;box-shadow:0 5px 0 #a0124f;display:flex;align-items:center;gap:10px;white-space:nowrap;cursor:pointer}.enp-btn[hidden]{display:none}.enp-btn.go{animation:enppulse 1.2s ease-in-out infinite}@keyframes enppulse{50%{box-shadow:0 5px 0 #a0124f,0 0 0 8px rgba(216,27,114,.25)}}' +
    '.enp-bwrap{position:absolute;padding:0 8px;box-sizing:border-box}.enp-build{display:flex;flex-direction:column;gap:8px;direction:ltr}.enp-strip{min-height:56px;background:rgba(255,255,255,.96);border-radius:18px;box-shadow:0 4px 0 rgba(46,35,80,.16);display:flex;align-items:center;flex-wrap:wrap;gap:6px;padding:6px 8px;box-sizing:border-box;direction:ltr}' +
    '.enp-strip .enp-spk{border:0;cursor:pointer}.enp-w{font-size:20px;font-weight:700;color:#2e2350;background:#e9f7ee;border-radius:10px;padding:4px 7px;display:inline-flex;align-items:center;min-height:36px;box-sizing:border-box}.enp-gap{width:34px;height:36px;border-radius:10px;border:2.4px dashed #b9b2c8;box-sizing:border-box}.enp-dot{font-size:26px;font-weight:700;color:#2e2350}.enp-w.pic{padding:2px;min-height:52px}.enp-w.pic svg{width:48px;height:48px}.enp-gap.pic{width:52px;height:52px}' +
    '.enp-pool{display:flex;flex-wrap:wrap;justify-content:center;gap:8px;direction:ltr;min-height:116px;align-content:flex-start;background:rgba(236,231,250,.94);border-radius:18px;padding:6px 8px 10px;box-sizing:border-box;box-shadow:0 4px 0 rgba(46,35,80,.12)}.enp-pool.pic{min-height:92px}.enp-tile.pic{width:72px;height:72px;padding:0;border-radius:16px}.enp-tile{min-height:48px;min-width:48px;padding:0 13px;border-radius:14px;border:0;background:#fff;color:#2e2350;font:inherit;font-size:20px;font-weight:700;box-shadow:0 4px 0 #b9b2c8;display:inline-flex;align-items:center;justify-content:center;cursor:pointer}.enp-tile.no{animation:enpno .45s}.enp-tile[disabled]{visibility:hidden}' +
    '.enp.land .enp-btn{left:auto;right:12px;transform:none;bottom:10px;height:48px;font-size:18px;padding:0 20px}.enp.land .enp-ask{left:auto;right:8px;margin:0;max-width:176px;min-height:52px;padding:4px 12px 4px 4px}.enp.land .enp-spk{width:42px;height:42px}.enp.land .enp-strip .enp-spk{width:48px;height:48px}.enp.land .enp-q{font-size:17px}.enp.land .enp-top{right:auto;gap:10px}.enp.land .enp-pool{min-height:0}' +
    '.enl{position:absolute;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;direction:rtl}.enl-card{position:relative;border-radius:22px;overflow:hidden;background:#fff;box-shadow:0 6px 0 rgba(46,35,80,.2),0 0 0 4px #fff;flex:none;line-height:0}.enl-pic{display:block}' +
    '.enl-card.in .enp-pic{animation:enppop .4s}.enl-card.go .enp-mv{animation:enlmv .7s cubic-bezier(.3,1.3,.5,1)}@keyframes enlmv{from{transform:translate(var(--dx,0px),var(--dy,0px))}}' +
    '.enl-cap{display:flex;align-items:center;justify-content:center;gap:10px;max-width:100%;flex:none;direction:ltr}.enl-cap .enp-spk{border:0;cursor:pointer}.enl-txt{display:flex;flex-direction:column;align-items:center;gap:4px;min-width:0;background:rgba(255,255,255,.97);border-radius:18px;padding:6px 14px;box-shadow:0 4px 0 rgba(46,35,80,.16)}' +
    '.enl-say{font-size:20px;line-height:1.15;font-weight:700;color:#2e2350;direction:ltr;text-align:center}.enl-say b{color:#d81b72}.enl-gl{display:flex;align-items:center;gap:8px;font-size:22px;line-height:1.2;font-weight:700;color:#2e2350;direction:ltr;white-space:nowrap}.enl-gl b{color:#d81b72}.enl-gl i{font-style:normal;color:#8d84a6}.enl-gl span{direction:rtl}' +
    '.enl-mic{width:50px;height:50px;border-radius:50%;border:0;background:#fff;box-shadow:0 4px 0 #b9b2c8;display:flex;align-items:center;justify-content:center;flex:none;cursor:pointer;position:relative}.enl-mic.on{background:#ffcc3d;box-shadow:0 4px 0 #d9a016;animation:enppulse 1.2s ease-in-out infinite}.enl-mic.ask:after{content:"";position:absolute;right:-2px;top:-2px;width:16px;height:16px;border-radius:50%;background:#1e6fe0;border:2px solid #fff}' +
    '.enl-fb{position:absolute;left:50%;transform:translateX(-50%);max-width:calc(100% - 16px);background:#2e2350;color:#fff;border-radius:16px;padding:8px 14px;font-size:17px;line-height:1.25;font-weight:700;text-align:center;box-shadow:0 4px 0 rgba(26,18,56,.35);z-index:3;white-space:nowrap}.enl-fb.ok{background:#2f9a4a}.enl-fb bdi{color:#ffd23f}' +
    '.enl-grid{display:grid;gap:10px;justify-content:center;align-content:center}.enl-opt{position:relative;padding:0;border:0;border-radius:20px;overflow:hidden;background:#fff;box-shadow:0 5px 0 rgba(46,35,80,.22),0 0 0 4px #fff;cursor:pointer;line-height:0;font:inherit}.enl-opt.no{animation:enpno .45s}.enl-opt.was{box-shadow:0 2px 0 rgba(46,35,80,.2),0 0 0 4px #c9c2dc;transform:translateY(3px)}.enl-opt.was .enl-pic{opacity:.6}.enl-opt.yes{box-shadow:0 5px 0 #23803b,0 0 0 5px #3ec46d;animation:enpyes .6s}' +
    '.enl-chip{position:absolute;left:50%;bottom:6px;transform:translateX(-50%);background:#2e2350;color:#fff;border-radius:999px;padding:4px 12px;font-size:17px;line-height:1.3;font-weight:700;white-space:nowrap;display:flex;gap:6px;align-items:center;direction:ltr}.enl-chip.up{bottom:auto;top:6px}.enl-opt.yes .enl-chip{background:#2f9a4a}.enl-chip span{direction:rtl}.enl-chip svg{width:16px;height:16px}' +
    '.enl-skip{position:absolute;right:12px;bottom:16px;height:48px;padding:0 16px;border-radius:999px;border:0;background:rgba(255,255,255,.96);color:#2e2350;font:inherit;font-size:16px;font-weight:700;box-shadow:0 3px 0 rgba(46,35,80,.18);cursor:pointer}.enp.land .enl-skip{right:auto;left:12px;bottom:10px}' +
    '.enmicb{display:flex;gap:12px;justify-content:center;flex-wrap:wrap}.enmicb .btn{min-height:52px;font-size:18px;padding:8px 22px}.btn.enmicn{background:#fff;color:#5b4a3a;box-shadow:0 4px 0 rgba(0,0,0,.2);text-shadow:none}.enp-pill{cursor:default}' +
    '@media (prefers-reduced-motion:reduce){.enl-card .enp-pic,.enl-card .enp-mv,.enl-opt,.enl-mic,' +
    '@media (prefers-reduced-motion:reduce){.enp-it,.enp-tile,.enp-wv,.enp-btn,.enp-rw,.enp-troll,.enp-troll *{animation:none!important}}';
  return { art: art, panel: panel, back: back, render: render, layout: layout, slots: slots, CSS: CSS, SPK: SPK, tileIn: tileIn };
})();
if (typeof module !== 'undefined') module.exports = EnPage;
