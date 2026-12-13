// "Show me": after a wrong answer the way to solve the exercise is PLAYED as a short picture animation over the answers,
// with no words at all (numbers and signs only). The exercise itself stays on its card above, and its numbers take the
// colours of the picture. The animation never writes the final answer: it ends on a golden "?" that the child fills in.
//
// This file: the kit (timeline, shapes), the choice of a scene for an exercise (pick), and the scenes of the number line.
// Other scenes live in their own files (math.js, more.js) and register themselves with TrollShow.reg(name, fn).
//
// A scene is a PURE function of its parameters: fn(p, K) -> { html, ms, marks, ticks, say }.
//   html   one <svg viewBox="0 0 320 230"> whose parts carry class "xa x-<kind>" and the moment they play (--t, --d, seconds).
//          Everything is CSS: the final picture is simply the state when every animation has ended, so "reduced motion"
//          and the layout checks see the finished picture at once.
//   ms     how long the whole thing plays
//   marks  [{ s: '46', c: 'a' | 'b' | 'g', t }]: a number of the exercise card that takes a colour at moment t
//   ticks  [t, ...]: moments of a soft click (a hop lands, a row appears)
//   say    [{ t, text }]: English to be read out by the device (the English scenes)
(function (root) {
  'use strict';
  var W = 320, H = 230;
  var C = { ink: '#3b2a55', a: '#3aa0ff', b: '#ff5fa2', g: '#ffb300', ok: '#3ec46d', dim: '#cfc6e3', soft: '#efe8ff', paper: '#fffaf0', white: '#ffffff' };
  function n1(x) { return Math.round(x * 10) / 10; }
  function fmt(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }

  // ---------- the kit ----------
  // one part of the picture that plays `kind` at moment t for d seconds. Kinds (see the css below):
  //   pop   grows in            fade  appears            out   disappears          dim   goes pale
  //   draw  a line is drawn (the element inside must have pathLength="1")
  //   from  arrives from (--fx, --fy) away          go    leaves to (--tx, --ty) and stays there
  //   hop   a small jump up and down                pulse appears and then keeps breathing (the "?" of the end)
  //   glow  a ring of light that stays
  function at(t, kind, inner, d, more) {
    return '<g class="xa x-' + kind + '" style="--t:' + n1(t) + 's;--d:' + (d == null ? 0.4 : d) + 's;' + (more || '') + '">' + inner + '</g>';
  }
  function txt(x, y, s, size, fill, o) {
    o = o || {};
    return '<text x="' + n1(x) + '" y="' + n1(y) + '" font-size="' + (size || 16) + '" font-weight="' + (o.w || 800) + '" text-anchor="' + (o.anchor || 'middle') +
      '" dominant-baseline="central" fill="' + (fill || C.ink) + '"' + (o.more || '') + '>' + s + '</text>';
  }
  function line(x1, y1, x2, y2, col, sw, more) { return '<line x1="' + n1(x1) + '" y1="' + n1(y1) + '" x2="' + n1(x2) + '" y2="' + n1(y2) + '" stroke="' + (col || C.ink) + '" stroke-width="' + (sw || 3) + '" stroke-linecap="round"' + (more || '') + '/>'; }
  function circle(x, y, r, fill, stroke, sw) { return '<circle cx="' + n1(x) + '" cy="' + n1(y) + '" r="' + r + '" fill="' + (fill || C.a) + '" stroke="' + (stroke || C.ink) + '" stroke-width="' + (sw == null ? 1.5 : sw) + '"/>'; }
  function rect(x, y, w, h, fill, rx, stroke, sw, more) { return '<rect x="' + n1(x) + '" y="' + n1(y) + '" width="' + n1(w) + '" height="' + n1(h) + '" rx="' + (rx || 0) + '" fill="' + (fill || 'none') + '" stroke="' + (stroke || C.ink) + '" stroke-width="' + (sw == null ? 1.5 : sw) + '"' + (more || '') + '/>'; }
  // an arc over a line from x1 to x2 that rises h; drawn with kind "draw"
  function arc(x1, x2, y, h, col, sw, dash) {
    return '<path pathLength="1" d="M' + n1(x1) + ',' + n1(y) + ' Q' + n1((x1 + x2) / 2) + ',' + n1(y - 2 * h) + ' ' + n1(x2) + ',' + n1(y) + '" fill="none" stroke="' + (col || C.b) + '" stroke-width="' + (sw || 3) + '" stroke-linecap="round"' + (dash ? ' data-dash="1"' : '') + '/>';
  }
  // the golden "?" on which every scene ends
  function ask(x, y, r) { r = r || 13; return circle(x, y, r, C.g, C.ink, 2) + txt(x, y + 0.5, '?', Math.round(r * 1.35), C.ink); }
  // a number on a small rounded plate (used for running totals)
  function tag(x, y, s, fill, size) { size = size || 13; var w = String(s).length * size * 0.62 + 12; return rect(x - w / 2, y - size * 0.8, w, size * 1.6, fill || C.white, size * 0.8, C.ink, 1.5) + txt(x, y + 0.5, s, size, C.ink); }
  // base-ten blocks: a unit cube, a rod of ten (upright), a flat of a hundred
  function cube(x, y, s, fill) { return rect(x, y, s, s, fill || C.a, 2, C.ink, 1.2); }
  function rod(x, y, s, fill) { var o = rect(x, y, s, s * 10, fill || C.a, 2, C.ink, 1.2), i; for (i = 1; i < 10; i++) o += '<line x1="' + n1(x) + '" y1="' + n1(y + i * s) + '" x2="' + n1(x + s) + '" y2="' + n1(y + i * s) + '" stroke="' + C.ink + '" stroke-width="0.6" opacity=".55"/>'; return o; }
  function flat(x, y, s, fill) { var o = rect(x, y, s * 10, s * 10, fill || C.a, 2, C.ink, 1.2), i; for (i = 1; i < 10; i++) o += '<line x1="' + n1(x + i * s) + '" y1="' + n1(y) + '" x2="' + n1(x + i * s) + '" y2="' + n1(y + s * 10) + '" stroke="' + C.ink + '" stroke-width="0.5" opacity=".45"/><line x1="' + n1(x) + '" y1="' + n1(y + i * s) + '" x2="' + n1(x + s * 10) + '" y2="' + n1(y + i * s) + '" stroke="' + C.ink + '" stroke-width="0.5" opacity=".45"/>'; return o; }

  // The timeline of a scene: parts are added at the current moment, wait() moves the moment on.
  function Scene() { this.out = []; this.t = 0.3; this.marks = []; this.ticks = []; this.says = []; }
  Scene.prototype = {
    add: function (kind, inner, d, more) { this.out.push(at(this.t, kind, inner, d, more)); return this; },
    addAt: function (t, kind, inner, d, more) { this.out.push(at(t, kind, inner, d, more)); return this; },
    raw: function (s) { this.out.push(s); return this; },                       // a part that is there from the start
    wait: function (s) { this.t = n1(this.t + s); return this; },
    mark: function (s, c) { this.marks.push({ s: String(s), c: c, t: this.t }); return this; }, // a number of the exercise card takes colour c now
    tick: function (dt) { this.ticks.push(n1(this.t + (dt || 0))); return this; },
    say: function (text) { this.says.push({ t: this.t, text: String(text) }); return this; },
    done: function (hold) {
      return { html: '<svg class="xsvg" viewBox="0 0 ' + W + ' ' + H + '" direction="ltr" aria-hidden="true">' + this.out.join('') + '</svg>',
        ms: Math.round((this.t + (hold == null ? 0.6 : hold)) * 1000), marks: this.marks, ticks: this.ticks, say: this.says };
    }
  };
  // a thing that travels along several stops: wraps `inner` so that it goes by (dx, dy) at each given moment (with a small jump when hop is set)
  // The traveller of a scene (the one that hops along the number line or walks round a shape). It is the child's own troll, small, when the game
  // gave one (TrollShow.hero = function (h) -> the svg of a troll h high); otherwise a ball. The rule of the troll in the explanations (Yaniv, 2026-12-13):
  // it only takes the place of a traveller that the scene has anyway; it is never added to a picture, so it never draws the eye away from the numbers.
  function hero(x, y, r) { // (x, y): the point on the line under it; r: the radius of the ball
    var hh = r * 3.8, svg = root.TrollShow && root.TrollShow.hero ? root.TrollShow.hero(hh) : '';
    if (!svg) return circle(x, y - r - 1.5, r, C.a, C.ink, 2) + circle(x - r * 0.3, y - r * 1.3 - 1.5, r * 0.26, C.white, 'none', 0);
    return svg.replace('<svg ', '<svg x="' + n1(x - hh * 0.5) + '" y="' + n1(y - hh - 1.5) + '" width="' + n1(hh) + '" height="' + n1(hh) + '" ');
  }
  function travel(inner, legs) {
    legs.forEach(function (g) {
      if (g.hop) inner = at(g.t, 'hop', inner, g.d, '--hy:' + n1(-g.hop) + 'px;');
      inner = at(g.t, 'go', inner, g.d, '--tx:' + n1(g.dx) + 'px;--ty:' + n1(g.dy || 0) + 'px;');
    });
    return inner;
  }

  var CSS =
    '.xsvg{display:block;width:100%;height:100%;overflow:visible;font-family:inherit;direction:ltr}' +
    '.xsvg text{font-variant-numeric:tabular-nums}' +
    '.xa{animation-delay:calc(var(--t)*var(--k,1));animation-duration:calc(var(--d)*var(--k,1));animation-fill-mode:both;animation-timing-function:cubic-bezier(.3,1.3,.5,1);transform-box:fill-box;transform-origin:center}' +
    '.x-pop{animation-name:xpop}@keyframes xpop{from{opacity:0;transform:scale(.2)}to{opacity:1;transform:none}}' +
    '.x-fade{animation-name:xfade;animation-timing-function:ease}@keyframes xfade{from{opacity:0}to{opacity:1}}' +
    '.x-out{animation-name:xout;animation-timing-function:ease}@keyframes xout{to{opacity:0}}' +
    '.x-dim{animation-name:xdim;animation-timing-function:ease}@keyframes xdim{to{opacity:.32}}' +
    '.x-draw{animation-name:xfade0}.x-draw>*{stroke-dasharray:1;stroke-dashoffset:1;animation:xdraw calc(var(--d)*var(--k,1)) calc(var(--t)*var(--k,1)) both ease-in-out}@keyframes xdraw{to{stroke-dashoffset:0}}@keyframes xfade0{from{opacity:1}to{opacity:1}}' +
    '.x-from{animation-name:xfrom;animation-timing-function:cubic-bezier(.3,.8,.4,1)}@keyframes xfrom{from{opacity:0;transform:translate(var(--fx,0px),var(--fy,0px))}15%{opacity:1}to{opacity:1;transform:none}}' +
    '.x-go{animation-name:xgo;animation-timing-function:ease-in-out}@keyframes xgo{to{transform:translate(var(--tx,0px),var(--ty,0px))}}' +
    '.x-hop{animation-name:xhop;animation-timing-function:ease-in-out}@keyframes xhop{50%{transform:translateY(var(--hy,-24px))}}' +
    '.x-pulse{animation:xpop calc(var(--d)*var(--k,1)) calc(var(--t)*var(--k,1)) both cubic-bezier(.3,1.3,.5,1),xpulse 1.2s calc((var(--t) + var(--d))*var(--k,1)) infinite ease-in-out}@keyframes xpulse{50%{transform:scale(1.16)}}' +
    '.x-glow{animation-name:xfade}' +
    '@media (prefers-reduced-motion:reduce){.x-draw>*{animation-duration:.01ms!important;animation-delay:0s!important}}' +
    '.xstill .xa,.xstill .x-draw>*{animation-duration:.01ms!important;animation-delay:0s!important;animation-iteration-count:1!important}';

  var REG = {};
  function reg(name, fn) { REG[name] = fn; }
  var K = { W: W, H: H, C: C, n1: n1, fmt: fmt, at: at, txt: txt, line: line, circle: circle, rect: rect, arc: arc, ask: ask, tag: tag, cube: cube, rod: rod, flat: flat, Scene: Scene, travel: travel, hero: hero };

  // ---------- which scene plays for an exercise ----------
  // The explanation that the logic block has already built for the exercise (q.ex: its kind and the picture models of its
  // steps) says how the exercise is taught, so the scene is chosen from it and not from the text: every format of the
  // same exercise ("right or not?", < = >, a number line of answers) gets the same picture.
  function plain(t) { return String(t).replace(/[⁦⁩֑-ׇ,]/g, ''); }
  function model(q, t) { var st = q.ex.steps, i; for (i = st.length - 1; i >= 0; i--) if (st[i].m && (!t || st[i].m.t === t)) return st[i].m; return null; }
  // The scenes of grade 2 are chosen here (pick0). The files of the other grades add their own choosers with TrollShow.ext(fn):
  // fn(q, model, plain) returns [scene name, parameters] or null. They are asked only when pick0 has no scene for the exercise
  // (or its scene cannot draw these numbers), so nothing that grade 2 sees changes when a file of another grade is added.
  var EXT = [];
  function ext(fn) { EXT.push(fn); }
  function pickExt(q) { var i, p; if (!q || !q.ex || !q.ex.steps) return null; for (i = 0; i < EXT.length; i++) { try { p = EXT[i](q, model, plain); } catch (e) { p = null; } if (p && REG[p[0]]) return p; } return null; }
  // TrollShow.pre(fn): a chooser that is asked BEFORE 'hear' for a heard exercise of a pack, in every grade except grade 2 (whose scenes stay as they are)
  var PRE = [];
  function pre(fn) { PRE.push(fn); }
  function pickPre(q) { var i, p; for (i = 0; i < PRE.length; i++) { try { p = PRE[i](q, model, plain); } catch (e) { p = null; } if (p && REG[p[0]]) return p; } return null; }
  function pick(q) { return pick0(q) || pickExt(q); }
  function pick0(q) {
    if (!q || !q.ex || !q.ex.steps) return null;
    var k = q.ex.kind, m = model(q), f = q.fmt, t = plain(q.text || ''), c, mm;
    if (f === 'pairs' || f === 'order') return null;                     // no single mistake to show
    if (q.pack) {
      if (q.say && /^[a-z]+[1345]/.test(String(q.topic || '')) && (c = pickPre(q))) return c; // a heard exercise of grades 1, 3, 4, 5: the file of the subject may know a better scene than hearing it again
      return q.say ? ['hear', { say: q.say.text, answer: q.answer, html: q.optHtml && q.optHtml[q.answer] || '', fmt: f, steps: q.ex.steps }] : null;
    }
    if (f === 'word' && q.st) return ['story', { op: q.st.op, a: q.st.a, b: q.st.b, cmp: !!q.st.cmp, pic: q.pic || '' }];
    if (f === 'use' && q.pre && (mm = /^(\d+) ([+−]) (\d+) = (\d+)$/.exec(plain(q.pre))) && (c = /^(\d+) [+−] \d+ = \?$/.exec(t))) return ['use', { a0: +mm[1], op: mm[2], b: +mm[3], r0: +mm[4], a: +c[1] }];
    if (!m) return null;
    if (k === 'line' || k === 'chain') return m.pts ? ['hops', { pts: m.pts, ask: 'end', back: /^□ − /.test(t) }] : null;
    if (k === 'board') { c = m.cells; var ten = 0, i; for (i = 1; i < c.length && Math.abs(c[i] - c[i - 1]) === 10; i++) ten = i; return ['hops', { pts: ten && ten < c.length - 1 ? [c[0], c[ten], c[c.length - 1]] : [c[0], c[c.length - 1]], ask: 'end', back: /^□ − /.test(t) }]; }
    if (k === 'missline') return ['hops', { pts: m.pts, ask: 'dist' }];
    if (k === 'seq') return ['hops', { pts: m.pts, ask: 'mid', qi: m.q }];
    if (k === 'skip') return ['hops', { pts: m.pts, ask: 'count' }];
    if (k === 'pv') return ['pv', { a: m.a, b: m.b, op: m.op }];
    if (k === 'blocks') return (mm = model(q, 'ptab')) ? ['place', { n: mm.n }] : ['tens', { n: m.n }];
    if (k === 'arr') return ['arr', { r: m.r, c: m.c }];
    if (k === 'double') return ['double', { c: m.c }];
    if (k === 'shift' && m.k === 1 && m.n <= 10) return ['arr', { r: m.n, c: 10 }];
    if (k === 'share') return ['share', { total: m.total, size: m.size }];
    if (k === 'stack') return ['rank', { nums: m.nums, big: /הכי גדול/.test(t) }];
    if (k === 'parity') return ['parity', { nums: m.nums, even: !/אי-זוגי/.test(t) }];
    if (k === 'ptab') return ['ptab', { n: m.n, hi: m.hi }];
    if (k === 'bar') return m.total && m.den === 2 && m.num === 1 ? ['half', { n: m.total }] : !m.total && m.den === 2 && m.num === 2 ? ['twice', { n: m.each }] : null;
    return null;
  }
  function scene(q) {
    var p = pick0(q), out = null, second = false;
    for (;;) {
      if (p && REG[p[0]]) { try { out = REG[p[0]](p[1], K); } catch (e) { out = null; } }
      if (out || second) break;
      p = pickExt(q); second = true; if (!p) break;
    }
    if (out) out.name = p[0];
    return out || null;
  }

  // ---------- the number line: hops ----------
  // p.pts: the stops. p.ask says where the "?" is:
  //   'end'   on the last stop (46 + 16 = ?)                     'dist'  the whole way from the first stop to the last (6 + □ = 18)
  //   'mid'   on stop number p.qi of a series (54 → 49 → ? → 39)  'count' the number of hops (□ × 2 = 14, 70 : 10)
  // p.back: the exercise takes away and asks where it started (□ − 5 = 7): the way back is drawn first, dashed, then the hops forward.
  // The line is an "open number line": the stops are not to scale, a small hop still gets room for its label.
  reg('hops', function (p) {
    var pts = p.pts, n = pts.length - 1, S = new Scene(), i, asc = pts[n] >= pts[0], Y = 146;
    if (n < 1 || n > 12) return null;
    var raw = [], sum = 0;
    for (i = 0; i < n; i++) { raw.push(Math.sqrt(Math.abs(pts[i + 1] - pts[i])) || 1); sum += raw[i]; }
    var X0 = 36, X1 = 284, span = n === 1 ? 170 : X1 - X0, minW = Math.min(44, span / n * 0.8), xs = [n === 1 ? (asc ? 75 : 245) : asc ? X0 : X1];
    for (i = 0; i < n; i++) xs.push(xs[i] + (asc ? 1 : -1) * (minW + (span - minW * n) * raw[i] / sum));
    var many = n > 5, fs = many ? 12 : n > 3 ? 15 : 18, beat = many ? 0.5 : 0.95, ask = p.ask, known = ask !== 'end';
    // numbers of thousands and more (grades 3 and 4): the labels of two neighbouring stops get smaller until they do not touch
    for (i = 0; i < n; i++) {
      var la = fmt(pts[i]).length, lb = i + 1 === n && ask === 'end' ? 2 : fmt(pts[i + 1]).length, fit = Math.floor((Math.abs(xs[i + 1] - xs[i]) - 5) / ((la + lb) * 0.3));
      if (Math.max(la, lb) >= 5 && fit < fs) fs = Math.max(11, fit);
    }
    function lab(i, col) { return txt(xs[i], Y + 24, fmt(pts[i]), fs, col || C.ink); }
    function tick(i) { return line(xs[i], Y - 6, xs[i], Y + 6, C.ink, 2.5); }
    S.add('fade', line(14, Y, 306, Y, C.ink, 3) + '<path d="M300,' + (Y - 6) + ' L308,' + Y + ' L300,' + (Y + 6) + '" fill="none" stroke="' + C.ink + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M20,' + (Y - 6) + ' L12,' + Y + ' L20,' + (Y + 6) + '" fill="none" stroke="' + C.ink + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>', 0.4);
    S.wait(0.35);
    if (known) { // the stops that the exercise gives are on the line from the start
      for (i = 0; i <= n; i++) {
        var given = ask === 'mid' ? i !== p.qi : true;
        S.addAt(S.t + i * (many ? 0.06 : 0.12), 'pop', tick(i) + (given ? lab(i, i === 0 ? C.a : C.ink) : ''), 0.3);
      }
      S.mark(fmt(pts[0]), 'a'); if (ask !== 'mid') S.mark(fmt(pts[n]), 'g');
      S.wait(0.5 + n * (many ? 0.06 : 0.12));
    } else {
      S.add('pop', tick(0) + lab(0, C.a), 0.35).mark(fmt(pts[0]), 'a').wait(0.5);
    }
    if (p.back) { // the exercise as it is written: from the unknown start, back to what is left
      // the way back rises 58; when the label of a hop would stand on its label (one long hop: □ − 6 = 4) it rises higher, clear of the hops
      var bh = 58, bx = (xs[0] + xs[n]) / 2, bw = (fmt(Math.abs(pts[n] - pts[0])).length + 1) * 3.9;
      for (i = 0; i < n; i++) {
        var hw = Math.abs(xs[i + 1] - xs[i]), lw = (fmt(Math.abs(pts[i + 1] - pts[i])).length + 1) * (hw < 34 ? 3.3 : 4.8);
        if (Math.abs((xs[i] + xs[i + 1]) / 2 - bx) < bw + lw + 3 && Math.abs(Math.max(16, Math.min(52, hw * 0.45)) - 58) < 16) bh = 80;
      }
      S.add('draw', arc(xs[n], xs[0], Y, bh, C.dim, 3), 0.6);
      S.addAt(S.t + 0.3, 'pop', txt(bx, Y - bh - 12, '−' + fmt(Math.abs(pts[n] - pts[0])), 13, '#8a7fa3'), 0.3);
      S.addAt(S.t + 0.2, 'pop', tick(n) + ask1(xs[n], Y + 26), 0.3);
      S.wait(1.2);
    }
    function ask1(x, y) { return K.ask(x, y, 11); }
    // the traveller
    var legs = [], t0 = S.t + 0.3, hs = [];
    for (i = 0; i < n; i++) { var w = Math.abs(xs[i + 1] - xs[i]), hgt = Math.max(16, Math.min(52, w * 0.45)); hs.push(hgt); legs.push({ t: t0 + i * beat, d: Math.min(0.6, beat * 0.9), dx: xs[i + 1] - xs[i], hop: hgt + 4 }); }
    var ballAt = S.t; S.wait(0.3);
    for (i = 0; i < n; i++) {
      var d = pts[i + 1] - pts[i], w2 = Math.abs(xs[i + 1] - xs[i]), mx = (xs[i] + xs[i + 1]) / 2, one = ask === 'dist' && n === 1;
      S.add('draw', arc(xs[i], xs[i + 1], Y, hs[i], C.b, many ? 2.5 : 3), Math.min(0.6, beat * 0.9));
      if (one) S.addAt(S.t + 0.3, 'pulse', K.ask(mx, Y - hs[i] - 16, 13), 0.35);
      else if (ask !== 'count' || !many || i === 0) S.addAt(S.t + 0.25, 'pop', txt(mx, Y - hs[i] - (ask === 'count' && many ? 24 : 12), (d > 0 ? '+' : '−') + fmt(Math.abs(d)), w2 < 34 ? 11 : many ? 12 : 16, C.b), 0.3);
      if (i === 0 && ask === 'end') S.mark(fmt(Math.abs(pts[n] - pts[0])), 'b'); else if (ask === 'end') S.mark(fmt(Math.abs(d)), 'b');
      S.tick(Math.min(0.6, beat * 0.9));
      if (!known) { // the stop is written when the traveller lands on it; the last one is the question
        if (i < n - 1) S.addAt(S.t + 0.55, 'pop', tick(i + 1) + lab(i + 1), 0.3);
        else S.addAt(S.t + 0.55, 'pop', tick(n), 0.3).addAt(S.t + 0.7, 'pulse', ask1(xs[n], Y + 26), 0.35);
      }
      S.wait(beat);
    }
    S.out.push(at(ballAt, 'pop', travel(hero(xs[0], Y, 8.5), legs), 0.3));
    if (ask === 'mid') S.add('pulse', ask1(xs[p.qi], Y + 26), 0.35);
    if (ask === 'dist' && n > 1) { // the whole way: the hops together
      var by = Y + 44, bl = Math.min(xs[0], xs[n]), br = Math.max(xs[0], xs[n]);
      S.wait(0.2).add('draw', '<path pathLength="1" d="M' + n1(bl) + ',' + (by - 7) + ' V' + by + ' H' + n1(br) + ' V' + (by - 7) + '" fill="none" stroke="' + C.g + '" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>', 0.7);
      S.addAt(S.t + 0.5, 'pulse', K.ask((bl + br) / 2, by + 2, 14), 0.35).wait(0.6);
    }
    if (ask === 'count') { // counting the hops: a golden bead lands on every hop, one after the other
      S.wait(0.2);
      for (i = 0; i < n; i++) { S.addAt(S.t + i * 0.28, 'pop', circle((xs[i] + xs[i + 1]) / 2, Y - hs[i] - (many ? 9 : 28), 5.5, C.g, C.ink, 1.5), 0.25); S.ticks.push(n1(S.t + i * 0.28)); }
      S.wait(n * 0.28 + 0.2);
      S.add('pulse', circle(160 - 16, 34, 5.5, C.g, C.ink, 1.5) + txt(160 - 3, 34, '×', 14, C.ink) + K.ask(160 + 18, 34, 13), 0.35);
    }
    return S.done(0.8);
  });

  root.TrollShow = { reg: reg, ext: ext, pre: pre, pick: pick, scene: scene, K: K, css: CSS, names: function () { return Object.keys(REG); }, run: function (name, p) { return REG[name] ? REG[name](p, K) : null; } };
})(typeof window !== 'undefined' ? window : this);
