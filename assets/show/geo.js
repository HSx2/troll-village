// "Show me" (see core.js and film.js): the scenes and the scene chooser of geometry, grades 1-4 (the packs geo1.js … geo4.js).
//
// Every exercise of geometry gets one of three things (the chooser is at the end of the file):
//   1. a scene of this file, where motion teaches:
//        gclock  the hands of a clock: reading (the long hand counts the minutes from 12, the short hand shows between which hours),
//                the clock to look for, moving on by hours and half hours, counting the hours between two times
//        gruler  a ruler: the gaps under the thing are counted one by one, from its first end to its last
//        gwalk   a walk around a polygon or along a broken line: every side that was walked joins a sum
//        grows   the squares of a rectangle, row after row
//        gfold   a shape is folded on a line: one side turns over onto the other
//        gmark   the shapes of the picture (or of all the answers): a dot lands on every vertex, or a finger follows every outline
//   2. the film (film.js) with the pictures of the explanation, edited: a picture that IS the answer is left out, a number that is
//      the answer becomes a golden "?", the result of the last calculation stays open
//   3. ['skip', {}]: the window of steps with its sentences, where no honest picture without words exists (see SKIP in tests/show-geo.test.js)
// A scene never writes the answer and never marks one of the answers.
(function () {
  'use strict';
  var T = window.TrollShow; if (!T) return;
  var K = T.K, C = K.C, n1 = K.n1, RAD = Math.PI / 180;
  // two more kinds of motion (see the kinds in core.js): turn - around the origin of the group by --a; flip - over the y axis of the group
  var ORG = 'transform-box:view-box;transform-origin:0 0;';
  T.css += '.x-turn{animation-name:xturn;animation-timing-function:ease-in-out}@keyframes xturn{to{transform:rotate(var(--a,90deg))}}' +
    '.x-flip{animation-name:xflip;animation-timing-function:ease-in-out}@keyframes xflip{to{transform:scaleX(-1)}}';

  // ---------- reading the pictures of the packs ----------
  function plain(t) { return String(t == null ? '' : t).replace(/[⁦⁩֑-ׇ]/g, '').replace(/״/g, '"').replace(/׳/g, "'"); }
  function parts(inner) { // the top-level elements of the inside of an svg, as strings
    var re = /<(\/?)([a-zA-Z][\w:-]*)((?:"[^"]*"|'[^']*'|[^>"'])*?)(\/?)>/g, m, depth = 0, start = 0, out = [];
    while ((m = re.exec(inner))) {
      if (m[1]) { depth--; if (depth === 0) out.push(inner.slice(start, re.lastIndex)); }
      else { if (depth === 0) start = m.index; if (m[4]) { if (depth === 0) out.push(inner.slice(start, re.lastIndex)); } else depth++; }
    }
    return out;
  }
  function open(svg) {
    var m = /^\s*<svg([^>]*)>([\s\S]*)<\/svg>\s*$/.exec(svg || ''); if (!m) return null;
    var vb = /viewBox="([\d.\s-]+)"/.exec(m[1]), b = vb ? vb[1].trim().split(/\s+/).map(Number) : [0, 0, 300, 170];
    if (b.length !== 4 || !(b[2] > 0) || !(b[3] > 0)) return null;
    return { box: b, items: parts(m[2]), head: m[1], inner: m[2] };
  }
  function tagOf(s) { return (/^<([a-zA-Z]+)/.exec(s) || [])[1] || ''; }
  function attr(s, name) { var m = new RegExp('(?:^|[\\s<])' + name + '="([^"]*)"').exec(s.slice(0, s.indexOf('>') + 1)); return m ? m[1] : null; }
  function num(s, name) { var v = attr(s, name); return v == null ? NaN : +v; }
  function ptsOf(s) { var a = (attr(s, 'points') || '').trim().split(/[\s,]+/).map(Number), o = [], i; for (i = 0; i + 1 < a.length; i += 2) if (isFinite(a[i]) && isFinite(a[i + 1])) o.push([a[i], a[i + 1]]); return o; }
  function texts(svg) { // [{ s, x, y, size }] of every text of a picture
    var re = /<text\b([^>]*)>([^<]*)<\/text>/g, m, out = [];
    while ((m = re.exec(svg || ''))) out.push({ s: m[2].trim(), x: +(/(?:^|\s)x="([^"]*)"/.exec(m[1]) || [])[1], y: +(/(?:^|\s)y="([^"]*)"/.exec(m[1]) || [])[1], size: +(/font-size="([^"]*)"/.exec(m[1]) || [])[1] || 14 });
    return out;
  }
  // the function of a transform="translate(..) rotate(..) scale(..)" attribute
  function xf(tr) {
    var re = /(translate|rotate|scale|matrix)\(([^)]*)\)/g, m, fs = [];
    while ((m = re.exec(tr || ''))) (function (k, a) {
      if (k === 'translate') fs.push(function (p) { return [p[0] + a[0], p[1] + (a[1] || 0)]; });
      else if (k === 'rotate') fs.push(function (p) { var c = Math.cos(a[0] * RAD), s = Math.sin(a[0] * RAD); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c]; });
      else if (k === 'scale') fs.push(function (p) { return [p[0] * a[0], p[1] * (a[1] == null ? a[0] : a[1])]; });
      else fs.push(function (p) { return [a[0] * p[0] + a[2] * p[1] + a[4], a[1] * p[0] + a[3] * p[1] + a[5]]; });
    })(m[1], m[2].trim().split(/[\s,]+/).map(Number));
    return function (p) { var i; for (i = fs.length - 1; i >= 0; i--) p = fs[i](p); return p; };
  }
  function dist(a, b) { return Math.sqrt((a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1])); }
  function nested(o, x, y, w, h, body) { return '<svg x="' + n1(x) + '" y="' + n1(y) + '" width="' + n1(w) + '" height="' + n1(h) + '" viewBox="' + o.box.join(' ') + '" direction="rtl" font-family="inherit">' + body + '</svg>'; }

  // ---------- gmark: every shape is checked ----------
  // p.pics [svg, ...] (the picture of the question, or the pictures of all the answers, none of them marked)
  // p.mode 'v' a dot lands on every vertex of every polygon · 's' on the middle of every side · 'trace' the outline of every shape is followed
  //        'corner' the corner of a page is put on every angle (every vertex of a polygon, or the vertex of two arms)
  T.reg('gmark', function (p) {
    var pics = (p.pics || []).map(open), n = pics.length, i; if (!n || n > 4) return null;
    for (i = 0; i < n; i++) if (!pics[i]) return null;
    var S = new K.Scene(), cols = n === 1 ? 1 : 2, rows = Math.ceil(n / cols), cw = 304 / cols, ch = 188 / rows, marks = 0, t = 1, out = [];
    pics.forEach(function (o, k) {
      var sc = Math.min((cw - 10) / o.box[2], (ch - 8) / o.box[3]), w = o.box[2] * sc, h = o.box[3] * sc, x0 = 8 + (k % cols) * cw + (cw - w) / 2 + (n === 3 && k === 2 ? cw / 2 : 0), y0 = 6 + Math.floor(k / cols) * ch + (ch - h) / 2, over = '', shapes = 0;
      function trace(s, k, pre, post) { // the outline of one shape is followed (k: the scale of the group it stands in)
        var tg = tagOf(s), geo = '', m, re = /\s(points|d|cx|cy|r|rx|ry|x|y|width|height)="([^"]*)"/g;
        if (tg === 'g' && !pre) {
          var kk = 1, sr = /scale\(([\d.]+)/g, tr = attr(s, 'transform') || ''; while ((m = sr.exec(tr))) kk *= +m[1];
          parts(s.slice(s.indexOf('>') + 1, s.lastIndexOf('</g>'))).forEach(function (c) { trace(c, kk || 1, '<g transform="' + tr + '">', '</g>'); }); return;
        }
        if (!/^(polygon|polyline|path|circle|ellipse|rect)$/.test(tg) || shapes >= 3 || /stroke="none"/.test(s)) return;
        while ((m = re.exec(s.slice(0, s.indexOf('>') + 1)))) geo += ' ' + m[1] + '="' + m[2] + '"';
        over += (pre || '') + K.at(t, 'draw', '<' + tg + geo + ' pathLength="1" fill="none" stroke="' + C.b + '" stroke-width="' + (Math.round(5.5 / sc / k * 100) / 100) + '" stroke-linecap="round" stroke-linejoin="round"/>', n === 1 ? 2.6 : 1.5) + (post || '');
        S.ticks.push(n1(t)); t += n === 1 ? 3 : 1.8; shapes++; marks++;
      }
      var arms = [];
      function paper(V, A, B, big) { // the corner of a page on the corner V, one edge of the page along the side V-A, the page on the side of B
        var la = dist(V, A), lb = dist(V, B); if (la < 2 || lb < 2 || marks > 20) return;
        var a = [(A[0] - V[0]) / la, (A[1] - V[1]) / la], nn = [-a[1], a[0]], z = big ? Math.max(9, Math.min(16, Math.min(la, lb) * 0.45)) : Math.max(5, Math.min(11, Math.min(la, lb) * 0.28));
        if (nn[0] * (B[0] - V[0]) + nn[1] * (B[1] - V[1]) < 0) nn = [a[1], -a[0]];
        var Q = [V, [V[0] + a[0] * z, V[1] + a[1] * z], [V[0] + (a[0] + nn[0]) * z, V[1] + (a[1] + nn[1]) * z], [V[0] + nn[0] * z, V[1] + nn[1] * z]];
        over += K.at(t, 'pop', '<polygon points="' + Q.map(function (c) { return n1(c[0]) + ',' + n1(c[1]); }).join(' ') + '" fill="#fff3c4" fill-opacity="0.88" stroke="#c9a227" stroke-width="' + n1(1.8 / sc) + '" stroke-linejoin="round"/>', 0.35);
        S.ticks.push(n1(t)); t += big ? 0.9 : 0.42; marks++;
      }
      o.items.forEach(function (s) {
        var tg = tagOf(s), P, j;
        if (p.mode === 'trace') { trace(s, 1); return; }
        if (p.mode === 'corner') {
          if (tg === 'line') { arms.push(s); return; }
          if (tg !== 'polygon' || /stroke="none"/.test(s)) return;
          P = ptsOf(s); if (P.length < 3 || P.length > 6) return;
          for (j = 0; j < P.length; j++) paper(P[j], P[(j + P.length - 1) % P.length], P[(j + 1) % P.length]);
          t += 0.3; return;
        }
        if (tg === 'polygon') P = ptsOf(s);
        else if (tg === 'rect' && num(s, 'width') > 0) P = [[num(s, 'x'), num(s, 'y')], [num(s, 'x') + num(s, 'width'), num(s, 'y')], [num(s, 'x') + num(s, 'width'), num(s, 'y') + num(s, 'height')], [num(s, 'x'), num(s, 'y') + num(s, 'height')]];
        else return;
        if (P.length < 3 || P.length > 12 || marks > 44 || /stroke="none"/.test(s)) return;
        for (j = 0; j < P.length; j++) {
          var q = p.mode === 's' ? [(P[j][0] + P[(j + 1) % P.length][0]) / 2, (P[j][1] + P[(j + 1) % P.length][1]) / 2] : P[j];
          over += K.at(t, 'pop', '<circle cx="' + n1(q[0]) + '" cy="' + n1(q[1]) + '" r="' + n1(5.5 / sc) + '" fill="' + C.g + '" stroke="' + C.ink + '" stroke-width="' + n1(1.6 / sc) + '"/>', 0.25);
          S.ticks.push(n1(t)); t += n > 1 ? 0.34 : 0.45; marks++;
        }
        t += 0.4;
      });
      if (arms.length === 2 && Math.abs(num(arms[0], 'x1') - num(arms[1], 'x1')) + Math.abs(num(arms[0], 'y1') - num(arms[1], 'y1')) < 0.5) { paper([num(arms[0], 'x1'), num(arms[0], 'y1')], [num(arms[0], 'x2'), num(arms[0], 'y2')], [num(arms[1], 'x2'), num(arms[1], 'y2')], true); t += 0.3; } // an angle: two arms from one vertex
      out.push(nested(o, x0, y0, w, h, o.items.join('') + over));
      t += 0.3;
    });
    if (!marks) return null;
    S.add('fade', out.join(''), 0.4);
    S.t = n1(t);
    S.add('pulse', K.ask(160, 212, 13), 0.5);
    return S.done(0.9);
  });

  // ---------- gclock: the hands ----------
  // p.mode 'read'  what is the time (p.h, p.m): the long hand counts the minutes from 12, the short hand shows between which numbers it stands
  //        'find'  which clock shows p.h:p.m: the number of the hour lights up, the long hand goes to its place, the short hand is a dashed hint
  //        'move'  from p.h:p.m the clock moves on (p.dir 1) or back (-1) by p.steps [60, 60, 30] minutes: the numbers of the dial are hidden,
  //                the hands turn step by step and the "?" stands where the short hand arrived
  //        'count' how many hours from p.h to p.h2: the short hand hops from number to number, a bead on every hop
  T.reg('gclock', function (p) {
    var h = +p.h, m = +p.m || 0, mode = p.mode, S = new K.Scene(), i;
    if (!(h >= 0 && h <= 24) || !(m >= 0 && m < 60) || h !== Math.floor(h)) return null;
    h = h % 12;
    var five = mode === 'read' && m % 30 !== 0, out = mode === 'move' || mode === 'count';
    var cx = 160, cy = out ? 106 : five ? 100 : 98, R = out ? 64 : five ? 68 : 82, fs = R > 75 ? 16 : 14;
    function pol(a, r) { return [cx + Math.sin(a * RAD) * r, cy - Math.cos(a * RAD) * r]; }
    function numeral(k, col) { var q = pol(k * 30, R - (R > 75 ? 17 : 14)); return K.txt(q[0], q[1] + 0.5, k, fs, col || C.ink); }
    function turn(inner, legs) { legs.forEach(function (g) { inner = K.at(g.t, 'turn', inner, g.d, '--a:' + n1(g.a) + 'deg;' + ORG); }); return inner; }
    function hand(len, w, col, ang, legs, dash) {
      return '<g transform="translate(' + cx + ',' + cy + ')">' + turn('<g transform="rotate(' + n1(ang) + ')">' + K.line(0, dash ? 0 : 7, 0, -len, col, w, dash ? ' stroke-dasharray="6 6"' : '') + '</g>', legs || []) + '</g>';
    }
    function arcPath(a0, a1, r, col, sw) { // along the rim, clockwise when a1 > a0
      var A = pol(a0, r), B = pol(a1, r), big = Math.abs(a1 - a0) > 180 ? 1 : 0;
      return '<path pathLength="1" d="M' + n1(A[0]) + ',' + n1(A[1]) + ' A' + r + ',' + r + ' 0 ' + big + ' ' + (a1 > a0 ? 1 : 0) + ' ' + n1(B[0]) + ',' + n1(B[1]) + '" fill="none" stroke="' + col + '" stroke-width="' + (sw || 4) + '" stroke-linecap="round"/>';
    }
    function hop(a0, a1, r) { // a hop outside the rim from one hour to the next
      var A = pol(a0, r), B = pol(a1, r), M = pol((a0 + a1) / 2, r + 20);
      return '<path pathLength="1" d="M' + n1(A[0]) + ',' + n1(A[1]) + ' Q' + n1(M[0]) + ',' + n1(M[1]) + ' ' + n1(B[0]) + ',' + n1(B[1]) + '" fill="none" stroke="' + C.b + '" stroke-width="3" stroke-linecap="round"/>';
    }
    var face = K.circle(cx, cy, R, C.white, C.ink, 3.5), ha = h * 30 + m / 2, ma = m * 6, HL = R * 0.45, ML = R * 0.66, shown = {};
    for (i = 0; i < 12; i++) { var a = pol(i * 30, R - 1), b = pol(i * 30, R - (mode === 'move' ? 9 : 5)); face += K.line(a[0], a[1], b[0], b[1], C.ink, mode === 'move' ? 2.5 : 1.5); }
    if (mode === 'move') { shown[h || 12] = C.a; shown[12] = shown[12] || C.ink; } else for (i = 1; i <= 12; i++) shown[i] = C.ink;
    S.add('fade', face, 0.4);

    if (mode === 'read') {
      for (i in shown) S.out.push(K.at(S.t, 'fade', numeral(+i, shown[i]), 0.4));
      S.wait(0.5);
      S.add('pop', hand(ML, 4.5, C.a, ma) + hand(HL, 7, C.b, ha) + K.circle(cx, cy, 4.5, C.ink, C.ink, 0), 0.4).wait(1);
      // the long hand: from 12 to where it stands
      if (m === 0) S.add('pop', K.circle(pol(0, R - 17)[0], pol(0, R - 17)[1], 13, 'none', C.a, 3), 0.4).tick().wait(1);
      else {
        S.add('draw', arcPath(0, ma, R + 5, C.a, 4.5), Math.max(0.6, m / 30)).wait(0.2);
        if (five) {
          var f5 = Math.floor(m / 5), gap = Math.min(0.42, 3 / Math.max(1, f5));
          for (i = 1; i <= f5; i++) { // 5, 10, 15, … the last one is the answer when the hand stands on it
            var q5 = pol(i * 30, R + 19);
            if (i === f5 && m % 5 === 0) S.add('pop', K.ask(q5[0], q5[1], 9), 0.3); else S.add('pop', K.txt(q5[0], q5[1], i * 5, 12, C.a), 0.25);
            S.tick().wait(gap);
          }
          if (m % 5) { for (i = f5 * 5 + 1; i <= m; i++) { var d = pol(i * 6, R + 5); S.add('pop', K.circle(d[0], d[1], 2.6, C.g, C.ink, 1), 0.2).wait(0.22); } var qe = pol(ma + (f5 === 0 ? 14 : 4), R + 19); S.add('pop', K.ask(qe[0], qe[1], 9), 0.3); }
          S.wait(0.5);
        } else S.wait(Math.max(0.6, m / 30) + 0.3);
      }
      // the short hand: where it points
      var tip = pol(ha, R - 3), from = pol(ha, HL);
      if (m > 0) { var w0 = pol(h * 30, R - 3), w1 = pol(h * 30 + 30, R - 3); S.add('fade', '<path d="M' + cx + ',' + cy + ' L' + n1(w0[0]) + ',' + n1(w0[1]) + ' A' + (R - 3) + ',' + (R - 3) + ' 0 0 1 ' + n1(w1[0]) + ',' + n1(w1[1]) + ' Z" fill="' + C.b + '" opacity="0.22"/>', 0.6); }
      S.add('draw', '<path pathLength="1" d="M' + n1(from[0]) + ',' + n1(from[1]) + ' L' + n1(tip[0]) + ',' + n1(tip[1]) + '" fill="none" stroke="' + C.b + '" stroke-width="3" stroke-linecap="round" data-dash="1"/>', 0.7).tick().wait(1.3);
      S.add('pulse', K.ask(cx, 214, 12), 0.5);
      return S.done(0.9);
    }

    if (mode === 'find') {
      for (i in shown) if (+i !== (h || 12)) S.out.push(K.at(S.t, 'fade', numeral(+i, shown[i]), 0.4));
      var hq = pol(h * 30, R - 17);
      S.add('fade', numeral(h || 12), 0.4).wait(0.7);
      S.add('pop', K.circle(hq[0], hq[1], 13, C.g, C.ink, 2) + numeral(h || 12), 0.4).mark(h || 12, 'g').tick().wait(1.1);
      S.add('fade', hand(ML, 4.5, C.a, ma) + K.circle(cx, cy, 4.5, C.ink, C.ink, 0), 0.5);
      if (m % 5 === 0) { var mq = pol(ma, R - 17); S.addAt(S.t + 0.4, 'pop', K.circle(mq[0], mq[1], 13, 'none', C.a, 3), 0.4); }
      S.tick().wait(1.4);
      S.add('fade', hand(R - 30, 5, C.b, ha, [], true), 0.6).tick().wait(1.3);
      S.add('pulse', K.ask(cx, 214, 12), 0.5);
      return S.done(0.9);
    }

    if (mode === 'move') {
      var steps = p.steps || [], dir = p.dir < 0 ? -1 : 1, hl = [], ml = [], t = S.t + 1.6, acc = ha;
      if (!steps.length || steps.length > 6) return null;
      for (i in shown) S.out.push(K.at(S.t, 'fade', numeral(+i, shown[i]), 0.4));
      S.mark(h || 12, 'a');
      steps.forEach(function (st) {
        hl.push({ t: t, d: 0.9, a: dir * st / 2 }); ml.push({ t: t, d: 0.9, a: dir * st * 6 });
        S.out.push(K.at(t, 'draw', hop(acc, acc + dir * st / 2, R + 4), 0.9)); S.ticks.push(n1(t + 0.9));
        acc += dir * st / 2; t += 1.5;
      });
      S.wait(0.5).add('pop', hand(ML, 4.5, C.a, ma, ml) + hand(HL, 7, C.b, ha, hl) + K.circle(cx, cy, 4.5, C.ink, C.ink, 0), 0.4);
      S.t = n1(t);
      var e = pol(acc, R + 24);
      S.add('pulse', K.ask(e[0], e[1], 12), 0.5);
      return S.done(0.9);
    }

    if (mode === 'count') {
      var h2 = +p.h2 % 12, nh = ((h2 - h) % 12 + 12) % 12 || 12, legsH = [], legsM = [], tt = S.t + 2.2;
      if (m || nh > 11) return null;
      for (i in shown) if (+i !== (h || 12) && +i !== (h2 || 12)) S.out.push(K.at(S.t, 'fade', numeral(+i, shown[i]), 0.4));
      var qa = pol(h * 30, R - 14), qb = pol(h2 * 30, R - 14);
      S.add('fade', numeral(h || 12) + numeral(h2 || 12), 0.4).wait(0.5);
      S.add('pop', K.circle(qa[0], qa[1], 11, 'none', C.a, 3), 0.4).mark(h || 12, 'a').wait(0.5);
      S.add('pop', K.circle(qb[0], qb[1], 11, 'none', C.g, 3), 0.4).mark(h2 || 12, 'g').wait(0.3);
      for (i = 0; i < nh; i++) {
        legsH.push({ t: tt, d: 0.8, a: 30 }); legsM.push({ t: tt, d: 0.8, a: 360 });
        S.out.push(K.at(tt, 'draw', hop(h * 30 + i * 30, h * 30 + i * 30 + 30, R + 4), 0.8));
        var bq = pol(h * 30 + i * 30 + 15, R + 22); S.out.push(K.at(tt + 0.8, 'pop', K.circle(bq[0], bq[1], 5.5, C.g, C.ink, 1.5), 0.25)); S.ticks.push(n1(tt + 0.8));
        tt += nh > 6 ? 1 : 1.3;
      }
      S.add('pop', hand(ML, 4.5, C.a, 0, legsM) + hand(HL, 7, C.b, ha, legsH) + K.circle(cx, cy, 4.5, C.ink, C.ink, 0), 0.4);
      S.t = n1(tt);
      S.add('pulse', K.circle(26, 26, 5.5, C.g, C.ink, 1.5) + K.txt(40, 26, '×', 14, C.ink) + K.ask(60, 26, 12), 0.5);
      return S.done(0.9);
    }
    return null;
  });

  // ---------- gruler: the gaps are counted ----------
  // p.a, p.b: the thing lies from a to b on a ruler that starts at p.lo (0, or more when the ruler is broken). The last count is the "?".
  T.reg('gruler', function (p) {
    var a = +p.a, b = +p.b, lo = +p.lo || 0, n = b - a, i; if (!(n >= 1 && n <= 15) || a < lo || a !== Math.floor(a) || b !== Math.floor(b)) return null;
    var hi = p.hi > b ? +p.hi : Math.max(b + 1, lo + 8), span = hi - lo; if (span > 15) hi = lo + (span = Math.max(15, b - lo)); if (span > 16) return null;
    var S = new K.Scene(), step = 272 / span, X = function (v) { return 24 + (v - lo) * step; }, RY = 138, fs = step >= 22 ? 13 : 11, ruler = '';
    ruler += '<path d="M' + (lo > 0 ? '14,' + RY + ' l6,5 l-6,5 l6,6 l-6,6 l6,6 l-6,6' : '10,' + RY + ' V' + (RY + 34)) + ' H310 V' + RY + ' Z" fill="#ffe9a6" stroke="' + C.ink + '" stroke-width="2" stroke-linejoin="round"/>';
    for (i = lo; i <= hi; i++) ruler += K.line(X(i), RY, X(i), RY + 9, C.ink, 2) + K.txt(X(i), RY + 22, i, fs, C.ink, { w: 700 });
    S.add('fade', ruler, 0.4).wait(0.4);
    S.add('fade', K.rect(X(a), RY - 26, X(b) - X(a), 18, C.a, 2, C.ink, 2), 0.4).wait(0.7);
    S.add('draw', '<path pathLength="1" d="M' + n1(X(a)) + ',' + (RY - 40) + ' V' + (RY + 9) + '" fill="none" stroke="' + C.b + '" stroke-width="2.5" stroke-linecap="round" data-dash="1"/>', 0.5);
    S.add('draw', '<path pathLength="1" d="M' + n1(X(b)) + ',' + (RY - 40) + ' V' + (RY + 9) + '" fill="none" stroke="' + C.b + '" stroke-width="2.5" stroke-linecap="round" data-dash="1"/>', 0.5).wait(0.9);
    var beat = n > 9 ? 0.55 : n > 5 ? 0.75 : 0.95, ls = step >= 22 ? 14 : 12;
    for (i = 0; i < n; i++) {
      S.add('draw', K.arc(X(a + i), X(a + i + 1), RY - 40, Math.min(13, step * 0.5), C.b, 3), beat * 0.7).tick(beat * 0.7);
      if (i < n - 1) S.addAt(S.t + beat * 0.5, 'pop', K.txt(X(a + i) + step / 2, RY - 40 - Math.min(13, step * 0.5) * 2 - 6, i + 1, ls, C.b), 0.25);
      else S.addAt(S.t + beat * 0.6, 'pulse', K.ask(X(a + i) + step / 2, RY - 40 - Math.min(13, step * 0.5) * 2 - 12, 11), 0.5);
      S.wait(beat);
    }
    return S.done(1);
  });

  // ---------- gwalk: around the shape, side after side, into a sum ----------
  // p.pts [[x, y], …] in a picture p.box [w, h]; p.closed; p.labs: the length written at every side (as in the question); p.at: where each is written
  T.reg('gwalk', function (p) {
    var P = p.pts || [], n = p.closed ? P.length : P.length - 1, labs = p.labs || [], box = p.box || [300, 170], i;
    if (n < 2 || n > 8 || labs.length !== n) return null;
    var S = new K.Scene(), sc = Math.min(270 / box[0], 152 / box[1]), ox = (320 - box[0] * sc) / 2, f = function (q) { return [ox + q[0] * sc, 6 + q[1] * sc]; }, Q = P.map(f), L = (p.at || []).map(function (z) { return z ? f(z) : null; }), fig = '';
    fig += p.closed ? '<polygon points="' + Q.map(function (q) { return n1(q[0]) + ',' + n1(q[1]); }).join(' ') + '" fill="' + C.soft + '" stroke="' + C.ink + '" stroke-width="3" stroke-linejoin="round"/>'
      : '<polyline points="' + Q.map(function (q) { return n1(q[0]) + ',' + n1(q[1]); }).join(' ') + '" fill="none" stroke="' + C.ink + '" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>';
    for (i = 0; i < n; i++) if (L[i]) fig += K.txt(L[i][0], L[i][1], labs[i], 15, C.ink);
    S.add('fade', fig, 0.4).wait(0.8);
    // the sum under the picture
    var terms = labs.map(String), chars = 0; terms.forEach(function (s) { chars += s.length; });
    var fs = 17, wd = function (z) { return chars * z * 0.62 + (n - 1) * z * 1.5 + z * 2.6; }; while (fs > 11 && wd(fs) > 290) fs--;
    var x = 160 - wd(fs) / 2, Y = 200, legs = [], t0 = S.t + 0.4, beat = n > 5 ? 0.95 : 1.25, ballAt = S.t, cmp = !!p.cmp, PAL = [C.b, C.a, C.ok, '#8e5cff'], seen = [];
    function colour(v) { if (!cmp) return C.b; if (seen.indexOf(v) < 0) seen.push(v); return PAL[seen.indexOf(v) % 4]; } // p.cmp: the lengths are compared, not added: equal lengths in one colour
    S.wait(0.4);
    for (i = 0; i < n; i++) {
      var A = Q[i], B = Q[(i + 1) % Q.length], tw = terms[i].length * fs * 0.62, tx = x + tw / 2, src = L[i] || [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
      legs.push({ t: t0 + i * beat, d: 0.7, dx: B[0] - A[0], dy: B[1] - A[1] });
      S.add('draw', '<path pathLength="1" d="M' + n1(A[0]) + ',' + n1(A[1]) + ' L' + n1(B[0]) + ',' + n1(B[1]) + '" fill="none" stroke="' + colour(terms[i]) + '" stroke-width="5.5" stroke-linecap="round"/>', 0.7).tick(0.7);
      if (i > 0 && !cmp) S.addAt(S.t + 0.5, 'pop', K.txt(x - fs * 0.75, Y, '+', fs, C.ink), 0.25);
      S.addAt(S.t + 0.5, 'from', K.txt(tx, Y, terms[i], fs, colour(terms[i])), 0.55, '--fx:' + n1(src[0] - tx) + 'px;--fy:' + n1(src[1] - Y) + 'px;');
      if (i === 0 || terms.indexOf(terms[i]) === i) S.marks.push({ s: terms[i], c: 'b', t: n1(S.t + 0.5) });
      x += tw + fs * 1.5;
      S.wait(beat);
    }
    S.out.push(K.at(ballAt, 'pop', K.travel(K.circle(Q[0][0], Q[0][1], 7.5, C.a, C.ink, 2), legs), 0.3));
    x -= fs * 1.5;
    if (cmp) { S.wait(0.5).add('pulse', K.ask(x + fs * 1.5 + 11, Y, 12), 0.5); return S.done(1); }
    S.wait(0.2).add('pop', K.txt(x + fs * 0.75, Y, '=', fs, C.ink), 0.25).wait(0.3);
    S.add('pulse', K.ask(x + fs * 1.5 + 11, Y, 11), 0.5);
    return S.done(1);
  });

  // ---------- grows: the squares of a rectangle, row after row ----------
  // p.r rows of p.c squares. The rows come one by one; "r × c = ?" stays open.
  T.reg('grows', function (p) {
    var r = +p.r, c = +p.c, i, j; if (!(r >= 1 && r <= 12 && c >= 1 && c <= 12) || r !== Math.floor(r) || c !== Math.floor(c)) return null;
    var S = new K.Scene(), s = Math.min(26, 236 / c, 148 / r), x0 = 166 - c * s / 2, y0 = 30 + (148 - r * s) / 2, beat = r > 7 ? 0.5 : r > 4 ? 0.7 : 0.9, lf = s >= 15 ? 13 : 11;
    S.add('fade', K.rect(x0, y0, c * s, r * s, C.white, 2, C.ink, 2.5), 0.4).wait(0.6);
    for (i = 0; i < r; i++) {
      var row = '';
      for (j = 0; j < c; j++) row += K.rect(x0 + j * s + 0.8, y0 + i * s + 0.8, s - 1.6, s - 1.6, i % 2 ? '#8fc7ff' : C.a, 2, C.ink, 1);
      S.add('fade', row, 0.3).tick();
      if (s >= 12 || i === 0 || i === r - 1) S.addAt(S.t + 0.1, 'pop', K.txt(x0 - 12, y0 + i * s + s / 2, i + 1, lf, C.b), 0.25);
      if (i === 0) { // how many in one row
        for (j = 0; j < c; j++) if (s >= 15 || j === 0 || j === c - 1) S.addAt(S.t + 0.5 + j * 0.08, 'pop', K.txt(x0 + j * s + s / 2, y0 - 11, j + 1, lf, C.g === '#ffb300' ? '#c77700' : C.g), 0.2);
        S.wait(0.5 + c * 0.08 + 0.4);
      }
      S.wait(beat);
    }
    S.wait(0.2).mark(r, 'b').mark(c, 'g');
    S.add('pop', K.txt(126, 208, r, 20, C.b) + K.txt(146, 208, '×', 18, C.ink) + K.txt(166, 208, c, 20, '#c77700') + K.txt(187, 208, '=', 18, C.ink), 0.35).wait(0.4);
    S.add('pulse', K.ask(210, 208, 12), 0.5);
    return S.done(1);
  });

  // ---------- gfold: one side turns over the line ----------
  // p.pts: the shape; p.line [[x1, y1], [x2, y2]]: the fold; p.box [w, h] of the picture they come from
  function clip(P, a, b, sign) { // the part of polygon P on one side of the line a-b
    var out = [], n = P.length, i, side = function (q) { return sign * ((b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0])); };
    for (i = 0; i < n; i++) {
      var c = P[i], d = P[(i + 1) % n], sc = side(c), sd = side(d);
      if (sc >= -1e-6) out.push(c);
      if ((sc > 1e-6 && sd < -1e-6) || (sc < -1e-6 && sd > 1e-6)) { var k = sc / (sc - sd); out.push([c[0] + (d[0] - c[0]) * k, c[1] + (d[1] - c[1]) * k]); }
    }
    return out;
  }
  function area(P) { var s = 0, i; for (i = 0; i < P.length; i++) s += P[i][0] * P[(i + 1) % P.length][1] - P[(i + 1) % P.length][0] * P[i][1]; return Math.abs(s) / 2; }
  T.reg('gfold', function (p) {
    var P = p.pts || [], ln = p.line, box = p.box || [300, 170]; if (P.length < 3 || !ln || dist(ln[0], ln[1]) < 5) return null;
    var S = new K.Scene(), sc = Math.min(296 / box[0], 186 / box[1]), ox = (320 - box[0] * sc) / 2, f = function (q) { return [ox + q[0] * sc, 6 + q[1] * sc]; };
    var Q = P.map(f), a = f(ln[0]), b = f(ln[1]), A = clip(Q, a, b, 1), B = clip(Q, a, b, -1);
    if (A.length < 3 || B.length < 3 || area(A) < 40 || area(B) < 40) return null;
    if (area(B) > area(A)) { var z = A; A = B; B = z; }
    var mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], phi = Math.atan2(b[1] - a[1], b[0] - a[0]) / RAD - 90, c = Math.cos(-phi * RAD), s = Math.sin(-phi * RAD);
    var loc = B.map(function (q) { var x = q[0] - mid[0], y = q[1] - mid[1]; return [x * c - y * s, x * s + y * c]; });
    var str = function (X) { return X.map(function (q) { return n1(q[0]) + ',' + n1(q[1]); }).join(' '); };
    var dash = function (col, w) { return '<line x1="' + n1(a[0]) + '" y1="' + n1(a[1]) + '" x2="' + n1(b[0]) + '" y2="' + n1(b[1]) + '" stroke="' + col + '" stroke-width="' + w + '" stroke-linecap="round" stroke-dasharray="9 7"/>'; };
    S.add('fade', '<polygon points="' + str(Q) + '" fill="' + C.soft + '" stroke="' + C.ink + '" stroke-width="3" stroke-linejoin="round"/>' + dash('#e02424', 3.5), 0.4).wait(1);
    S.add('fade', '<polygon points="' + str(A) + '" fill="#ffd98a" stroke="' + C.ink + '" stroke-width="3" stroke-linejoin="round"/>', 0.5).wait(0.4);
    var t0 = S.t;
    S.raw('<g transform="translate(' + n1(mid[0]) + ',' + n1(mid[1]) + ') rotate(' + n1(phi) + ')">' + K.at(t0, 'fade', K.at(t0 + 1.2, 'flip', '<polygon points="' + str(loc) + '" fill="' + C.a + '" fill-opacity="0.72" stroke="' + C.ink + '" stroke-width="3" stroke-linejoin="round"/>', 2.2, ORG), 0.5) + '</g>');
    S.raw(K.at(t0, 'fade', dash('#e02424', 3.5), 0.3));
    S.ticks.push(n1(t0 + 1.2), n1(t0 + 3.4));
    S.t = n1(t0 + 4.2);
    S.add('pulse', K.ask(160, 213, 13), 0.5);
    return S.done(1);
  });

  // ---------- gnet: a net of squares folds up ----------
  // p.cells [[column, row], …]: the squares of the net. The square with the most neighbours stays on the table, every hinge folds
  // up together, in ten small steps (a flip book: each step is a picture that replaces the one before). What comes out is seen, not named.
  T.reg('gnet', function (p) {
    var cells = p.cells || [], n = cells.length, i, idx = {}; if (n < 4 || n > 7) return null;
    cells.forEach(function (c, k) { idx[c[0] + ',' + c[1]] = k; });
    function nb(c) { return [[1, 0, '+u'], [-1, 0, '-u'], [0, 1, '+v'], [0, -1, '-v']].map(function (d) { return [idx[(c[0] + d[0]) + ',' + (c[1] + d[1])], d[2]]; }).filter(function (z) { return z[0] != null; }); }
    var root = 0, best = -1, par = [], dir = [], seen = {};
    cells.forEach(function (c, k) { var z = nb(c).length; if (z > best) { best = z; root = k; } });
    var order = [root]; seen[root] = 1;
    for (i = 0; i < order.length; i++) nb(cells[order[i]]).forEach(function (z) { if (!seen[z[0]]) { seen[z[0]] = 1; par[z[0]] = order[i]; dir[z[0]] = z[1]; order.push(z[0]); } });
    if (order.length !== n) return null;
    function lin(a, ka, b, kb) { return [a[0] * ka + b[0] * kb, a[1] * ka + b[1] * kb, a[2] * ka + b[2] * kb]; }
    function faces(th) { // the corners of every square when every hinge is folded by th
      var c = Math.cos(th), s = Math.sin(th), F = [];
      F[root] = { o: [cells[root][0], cells[root][1], 0], u: [1, 0, 0], v: [0, 1, 0], n: [0, 0, 1] };
      order.slice(1).forEach(function (k) {
        var P = F[par[k]], d = dir[k], f = {};
        if (d === '+u') { f.u = lin(P.u, c, P.n, s); f.v = P.v; f.n = lin(P.n, c, P.u, -s); f.o = lin(P.o, 1, P.u, 1); }
        else if (d === '-u') { f.u = lin(P.u, c, P.n, -s); f.v = P.v; f.n = lin(P.n, c, P.u, s); f.o = lin(P.o, 1, f.u, -1); }
        else if (d === '+v') { f.v = lin(P.v, c, P.n, s); f.u = P.u; f.n = lin(P.n, c, P.v, -s); f.o = lin(P.o, 1, P.v, 1); }
        else { f.v = lin(P.v, c, P.n, -s); f.u = P.u; f.n = lin(P.n, c, P.v, s); f.o = lin(P.o, 1, f.v, -1); }
        F[k] = f;
      });
      return F.map(function (f) { var a = lin(f.o, 1, f.u, 1); return [f.o, a, lin(a, 1, f.v, 1), lin(f.o, 1, f.v, 1)]; });
    }
    var be = 58 * RAD, rc = [cells[root][0] + 0.5, cells[root][1] + 0.5], N = 10, fr = [], k;
    // the walls of the cube over the square on the table that no square reaches: the eye stands where such a hole is seen
    var end = faces(Math.PI / 2).map(function (f) { return [(f[0][0] + f[2][0]) / 2, (f[0][1] + f[2][1]) / 2, (f[0][2] + f[2][2]) / 2]; });
    var holes = [[-1, 0], [1, 0], [0, -1], [0, 1]].filter(function (w) { return !end.some(function (c) { return Math.abs(c[0] - rc[0] - w[0] / 2) + Math.abs(c[1] - rc[1] - w[1] / 2) + Math.abs(c[2] - 0.5) < 0.1; }); });
    var al = [-28, 28, 152, 208].filter(function (a) { return holes.every(function (w) { return w[0] * Math.sin(a * RAD) + w[1] * Math.cos(a * RAD) > 0.3; }); })[0];
    al = (al == null ? -28 : al) * RAD;
    function proj(q) { var X = q[0] - rc[0], Y = q[1] - rc[1], X1 = X * Math.cos(al) - Y * Math.sin(al), Y1 = X * Math.sin(al) + Y * Math.cos(al); return [X1, Y1 * Math.cos(be) - q[2] * Math.sin(be), Y1 * Math.sin(be) + q[2] * Math.cos(be)]; }
    for (k = 0; k < N; k++) {
      var lo = [1e9, 1e9], hi = [-1e9, -1e9];
      var F = faces(k / (N - 1) * Math.PI / 2).map(function (f, j) {
        var P = f.map(proj), z = 0, a = f[0], b = f[1], d = f[3], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], nrm = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
        P.forEach(function (q) { z += q[2]; lo[0] = Math.min(lo[0], q[0]); lo[1] = Math.min(lo[1], q[1]); hi[0] = Math.max(hi[0], q[0]); hi[1] = Math.max(hi[1], q[1]); });
        return { P: P, z: z / 4, root: j === root, inside: (nrm[0] * Math.sin(al) + nrm[1] * Math.cos(al)) * Math.sin(be) + nrm[2] * Math.cos(be) > 0 }; // inside: the side of the paper that was up on the table
      });
      F.sort(function (a, b) { return a.z - b.z; }); F.lo = lo; F.hi = hi; fr.push(F);
    }
    var S = new K.Scene(), t = S.t;
    for (k = 0; k < N; k++) {
      var w = fr[k].hi[0] - fr[k].lo[0], h = fr[k].hi[1] - fr[k].lo[1], sc = Math.min(286 / w, 176 / h, 34 + 44 * k / (N - 1)), ox = 160 - (fr[k].lo[0] + fr[k].hi[0]) / 2 * sc, oy = 100 - (fr[k].lo[1] + fr[k].hi[1]) / 2 * sc;
      var g = fr[k].map(function (f) { return '<polygon points="' + f.P.map(function (q) { return n1(ox + q[0] * sc) + ',' + n1(oy + q[1] * sc); }).join(' ') + '" fill="' + (f.root ? (f.inside ? '#cdb8ff' : '#8e5cff') : f.inside ? '#bfe0ff' : '#2f86e0') + '" stroke="' + C.ink + '" stroke-width="2.2" stroke-linejoin="round"/>'; }).join('');
      var next = t + (k === 0 ? 1.5 : 0.3);
      S.raw(K.at(t, 'fade', k < N - 1 ? K.at(next, 'out', g, 0.1) : g, k === 0 ? 0.4 : 0.1));
      if (k === 1 || k === N - 1) S.ticks.push(n1(t));
      t = next;
    }
    S.t = n1(t + 1);
    S.add('pulse', K.ask(160, 213, 13), 0.5);
    return S.done(1);
  });
  function netOf(q) { // the squares of a net of equal squares in the picture of the question
    var o = open(q.svg), r, w, x0 = 1e9, y0 = 1e9; if (!o) return null;
    r = o.items.filter(function (s) { return tagOf(s) === 'rect'; }); if (r.length !== o.items.length || r.length < 4) return null;
    w = num(r[0], 'width'); if (!(w > 5) || r.some(function (s) { return Math.abs(num(s, 'width') - w) > 0.1 || Math.abs(num(s, 'height') - w) > 0.1; })) return null;
    r.forEach(function (s) { x0 = Math.min(x0, num(s, 'x')); y0 = Math.min(y0, num(s, 'y')); });
    return ['gnet', { cells: r.map(function (s) { return [Math.round((num(s, 'x') - x0) / w), Math.round((num(s, 'y') - y0) / w)]; }) }];
  }

  // ---------- the film, edited ----------
  // a golden "?" in the place of every text of the picture that is exactly `secret` and is not part of the picture of the question
  function mask(svg, secret, base) {
    return svg.replace(/<text\b([^>]*)>([^<]*)<\/text>/g, function (all, at, s) {
      if (s.trim() !== secret || (base && base.indexOf(all) >= 0)) return all;
      var x = +(/(?:^|\s)x="([^"]*)"/.exec(at) || [])[1], y = +(/(?:^|\s)y="([^"]*)"/.exec(at) || [])[1], fs = +(/font-size="([^"]*)"/.exec(at) || [])[1] || 14;
      if (!isFinite(x) || !isFinite(y) || /text-anchor="(start|end)"/.test(at)) return '';
      var r = Math.max(6.5, fs * 0.62), cy = /dominant-baseline="central"/.test(at) ? y : y - fs * 0.34;
      return '<g><circle cx="' + n1(x) + '" cy="' + n1(cy) + '" r="' + n1(r) + '" fill="' + C.g + '" stroke="' + C.ink + '" stroke-width="' + n1(r * 0.15) + '"/><text x="' + n1(x) + '" y="' + n1(cy) + '" font-size="' + n1(r * 1.4) + '" font-weight="800" text-anchor="middle" dominant-baseline="central" font-family="Arial, sans-serif" fill="' + C.ink + '">?</text></g>';
    });
  }
  function noRings(svg, base) { // the red ring that the explanation of grade 1 puts around the answer
    return svg.replace(/<circle\b[^>]*fill="none"[^>]*stroke="#e02424"[^>]*\/>/g, function (all) { return base && base.indexOf(all) >= 0 ? all : ''; });
  }
  function answerNums(q) { return (plain(q.answer).replace(/,/g, '').match(/\d+/g) || []); }
  // the frames of the film from the steps of the explanation. o.keep [indexes of the steps to use]; o.opt: the pictures of the answers are part of the question
  function frames(q, o) {
    o = o || {};
    var ans = plain(q.answer), nums = answerNums(q), lead = /^\d+(\s|$)/.test(ans.replace(/,/g, '')) ? nums[0] : null, given = plain(q.text).replace(/,/g, '').match(/\d+/g) || [], out = [], pics = 0;
    if (!COUNTQ(plain(q.text))) o.mask = false; // only a count or a measure is hidden; elsewhere a number is the name of one of the things in the picture
    if (q.optHtml && q.optHtml[q.answer] && !o.opt) return null; // the pictures of an explanation of "which one" show the right one
    var base = {}, bo = open(q.svg); if (bo) bo.items.forEach(function (z) { base[z] = 1; });
    function fresh(h) { var x = open(h); return !x || !bo || x.items.some(function (z) { return !base[z]; }); }
    q.ex.steps.forEach(function (s, i) {
      var m = s.m, t; if (!m || (o.keep && o.keep.indexOf(i) < 0)) return;
      if (m.t === 'html' && m.html) {
        if (m.html === q.svg || !fresh(m.html)) { out.push({ svg: m.html, same: 1 }); return; } // only the picture of the question again: it is not a hint
        t = m.html; if (lead && o.mask !== false) t = mask(t, lead, q.svg || ''); if (/^geo1/.test(q.topic)) t = noRings(t, q.svg || '');
        out.push({ svg: t }); pics++;
      } else if (m.t === 'big' && m.text) {
        t = plain(m.text);
        if (t === ans || (ans.length > 1 && t.indexOf(ans) >= 0 && !/[=→]/.test(t))) return; // it is the answer itself
        var c = /^(.*[+−×:\-].*=\s*)([\d,]+)\s*$/.exec(t), e = c && c[2].replace(/,/g, '');
        if (c && (nums.indexOf(e) >= 0) && (given.indexOf(e) < 0 || e === lead)) t = c[1] + '?'; // a calculation that ends in the answer stays open
        else if (/→/.test(t) && nums.length && new RegExp('→\\s*' + ans.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*$').test(t)) t = t.replace(/→[^→]*$/, '→ ?');
        else if (c && lead && t.replace(/,/g, '').split(/[^\d]+/).indexOf(lead) >= 0 && given.indexOf(lead) < 0) return; // the answer stands inside the calculation
        out.push({ big: t, ltr: m.ltr !== false }); pics++;
      }
    });
    if (!pics) return null;
    while (out.length > 4) { var k = -1, i; for (i = 0; i < out.length; i++) if (out[i].same) { k = i; break; } out.splice(k < 0 ? 0 : k, 1); }
    return out;
  }
  function COUNTQ(t) { return /כמה|ארך|הקף|שטח|נפח/.test(t) && !/הכי|איז|איפה|לאן|למי/.test(t); }
  function film(q, fr) {
    if (!fr || !fr.length) return null;
    var p = { frames: fr, base: q.svg || '' }, sc = T.run('film', p);
    while (sc && sc.ms > 17500 && fr.length > 1) { fr.shift(); sc = T.run('film', p); }
    return sc ? ['film', p] : null;
  }
  var SKIP = ['skip', {}];

  // ---------- which scene for which exercise ----------
  function minutes(t) { // "3 שעות", "שעה וחצי", "חצי שעה", "שעתים" -> minutes
    var m = /(\d+) שעות/.exec(t), v = m ? +m[1] * 60 : /שעתים/.test(t) ? 120 : /שעה/.test(t.replace(/חצי שעה/, '')) ? 60 : 0;
    if (/חצי/.test(t)) v += 30;
    return v;
  }
  function stepsOf(min) { var o = [], k; for (k = 0; k < Math.floor(min / 60); k++) o.push(60); if (min % 60 === 30) o.push(30); return min > 0 && min % 30 === 0 ? o : null; }
  function timeOf(t) { var m = /(\d+):(\d\d)/.exec(t); if (m) return { h: +m[1], m: +m[2] }; m = /(\d+)( וחצי)?/.exec(t); return m ? { h: +m[1], m: m[2] ? 30 : 0 } : null; }
  function optPics(q) { var o = []; (q.options || []).forEach(function (k) { if (q.optHtml && /^\s*<svg/.test(q.optHtml[k] || '')) o.push(q.optHtml[k]); }); return o.length === (q.options || []).length ? o.slice().sort() : null; } // sorted: the order says nothing about the answer
  // the outline that is walked: a polygon, a rectangle or a chain of thick lines; with the number written at every side
  function outline(q, t, cmp) {
    var o = open(q.svg), P = null, closed = true, i, j; if (!o) return null;
    var polys = o.items.filter(function (s) { return tagOf(s) === 'polygon' && ptsOf(s).length >= 3; }), rects = o.items.filter(function (s) { return tagOf(s) === 'rect' && num(s, 'width') > 30; });
    var lines = o.items.filter(function (s) { return tagOf(s) === 'line' && num(s, 'stroke-width') >= 5; });
    if (polys.length) P = ptsOf(polys.filter(function (s) { return !/stroke="none"/.test(s); })[0] || polys[0]);
    else if (rects.length === 1) { var r = rects[0], x = num(r, 'x'), y = num(r, 'y'), w = num(r, 'width'), h = num(r, 'height'); P = [[x, y + h], [x + w, y + h], [x + w, y], [x, y]]; }
    else if (lines.length >= 2) {
      P = [[num(lines[0], 'x1'), num(lines[0], 'y1')]]; closed = false;
      for (i = 0; i < lines.length; i++) { var a = [num(lines[i], 'x1'), num(lines[i], 'y1')]; if (dist(a, P[P.length - 1]) > 0.6) return null; P.push([num(lines[i], 'x2'), num(lines[i], 'y2')]); }
    } else return null;
    var n = closed ? P.length : P.length - 1, mids = [], labs = [], at = [], tx = texts(q.svg).filter(function (z) { return /^\d+$/.test(z.s); });
    for (i = 0; i < n; i++) mids.push([(P[i][0] + P[(i + 1) % P.length][0]) / 2, (P[i][1] + P[(i + 1) % P.length][1]) / 2]);
    tx.forEach(function (z) { var best = -1, bd = 46; for (j = 0; j < n; j++) { var d = dist([z.x, z.y], mids[j]); if (labs[j] == null && d < bd) { bd = d; best = j; } } if (best >= 0) { labs[best] = +z.s; at[best] = [z.x, z.y]; } });
    var each = /כל אחד (\d+)/.exec(t), same = /כל הצלעות שוות|שוה ?צלעות|הרבוע|קטעים שוים/.test(t), one = null;
    for (i = 0; i < n; i++) if (labs[i] != null) one = labs[i];
    for (i = 0; i < n; i++) if (labs[i] == null) {
      if (each) labs[i] = +each[1]; else if (same && one != null) labs[i] = one;
      else for (j = 0; j < n; j++) if (at[j] && Math.abs(dist(P[i], P[(i + 1) % P.length]) - dist(P[j], P[(j + 1) % P.length])) < 1.5) { labs[i] = labs[j]; break; }
      if (labs[i] == null) return null;
    }
    var sum = 0; labs.forEach(function (v) { sum += v; });
    if (cmp) return at.filter(function (z) { return z; }).length === n ? ['gwalk', { pts: P, closed: closed, labs: labs, at: at, box: [o.box[2], o.box[3]], cmp: 1 }] : null;
    if (String(sum) !== answerNums(q)[0]) return null; // only when the sum of what was read is really the answer
    return ['gwalk', { pts: P, closed: closed, labs: labs, at: at, box: [o.box[2], o.box[3]] }];
  }
  function fold(q) {
    var o = open(q.svg), P = null, ln = null, f = function (z) { return z; }; if (!o) return null;
    var items = o.items, g = items.length === 1 && tagOf(items[0]) === 'g' ? items[0] : null;
    if (g) { f = xf(attr(g, 'transform')); items = parts(g.slice(g.indexOf('>') + 1, g.lastIndexOf('</g>'))); }
    items.forEach(function (s) {
      if (tagOf(s) === 'polygon' && !P && ptsOf(s).length >= 3) P = ptsOf(s).map(f);
      else if (tagOf(s) === 'line' && /stroke-dasharray/.test(s)) ln = [f([num(s, 'x1'), num(s, 'y1')]), f([num(s, 'x2'), num(s, 'y2')])];
    });
    if (!P || !ln || items.filter(function (s) { return /^(polygon|path|circle|ellipse|rect)$/.test(tagOf(s)); }).length !== 1) return null;
    return ['gfold', { pts: P, line: ln, box: [o.box[2], o.box[3]] }];
  }

  function choose(q) {
    var t = plain(q.text), tp = q.topic, lv = q.level, ans = plain(q.answer), say = q.ex.steps.map(function (s) { return plain(s.say); }), m, pics, tm, st, c;
    var big = function (re) { var i, r; for (i = 0; i < q.ex.steps.length; i++) { var mm = q.ex.steps[i].m; if (mm && mm.t === 'big' && (r = re.exec(plain(mm.text)))) return r; } return null; };

    // ----- clocks (grades 1-3) -----
    if (/^geo[12]clock$/.test(tp) || tp === 'geo3time') {
      if (tp === 'geo1clock' && lv === 2) return SKIP; // the time of the day of an event: nothing to show without words
      if ((m = /^מה השעה\?$/.exec(t)) && (tm = timeOf(ans))) return ['gclock', { mode: 'read', h: tm.h, m: tm.m }];
      if (/דיגיטלי מראה אותה שעה/.test(t) && (tm = timeOf(ans))) return ['gclock', { mode: 'read', h: tm.h, m: tm.m }];
      if ((m = /^איפה השעה (\d+)\?$/.exec(t)) || (m = /^איזה שעון מראה את השעה (\d+)\?$/.exec(t))) return ['gclock', { mode: 'find', h: +m[1], m: 0 }];
      if ((m = /^איזה שעון מראה (\d+) וחצי\?$/.exec(t))) return ['gclock', { mode: 'find', h: +m[1], m: 30 }];
      if (/שעון מחוגים מראה אותה שעה/.test(t)) { tm = (m = /השעה(?: היא)? (\d+)(?::(\d\d))?/.exec(say[say.length - 1])) ? { h: +m[1], m: +m[2] || 0 } : null; return tm ? ['gclock', { mode: 'find', h: tm.h, m: tm.m }] : SKIP; }
      if ((m = /(?:התחיל|התחילה) בשעה (\d+) ו(?:נמשך|נמשכה) (.+?)\. מתי/.exec(t)) && (st = stepsOf(minutes(m[2])))) return ['gclock', { mode: 'move', h: +m[1], m: 0, steps: st, dir: 1 }];
      if ((m = /(?:נגמר|נגמרה) בשעה (\d+) ו(?:נמשך|נמשכה) (.+?)\. מתי/.exec(t)) && (st = stepsOf(minutes(m[2])))) return ['gclock', { mode: 'move', h: +m[1], m: 0, steps: st, dir: -1 }];
      if ((m = /ב-(\d+) ו(?:נגמר|נגמרה) ב-(\d+)\. כמה שעות/.exec(t))) return ['gclock', { mode: 'count', h: +m[1], h2: +m[2] }];
      if ((m = /^מה (תהיה|היתה) השעה (בעוד|לפני) (.+)\?$/.exec(t)) && (tm = timeOf((/עכשו השעה ([\d: וחצי]+)/.exec(say[0]) || [])[1] || '')) && (st = stepsOf(minutes(m[3])))) return ['gclock', { mode: 'move', h: tm.h, m: tm.m, steps: st, dir: m[2] === 'בעוד' ? 1 : -1 }];
      if ((m = /^מתחילים ב-(\d+):(\d\d)\. אחרי (.+) מסימים/.exec(t)) && (st = stepsOf(minutes(m[3])))) return ['gclock', { mode: 'move', h: +m[1], m: +m[2], steps: st, dir: 1 }];
      return null;
    }

    // ----- grade 1 -----
    if (tp === 'geo1poly') {
      pics = optPics(q);
      if (/^זה מצלע\?$/.test(t)) return ['gmark', { pics: [q.svg], mode: 'trace' }];
      if (lv === 1 && pics) return ['gmark', { pics: pics, mode: 'trace' }];
      if (/כמה משלשים/.test(t)) return ['gmark', { pics: [q.svg], mode: 'v' }];
      if (pics && /יוצא דפן|איפה המ(שלש|רבע|חמש)|למי יש/.test(t)) return ['gmark', { pics: pics, mode: /צלעות|יוצא דפן|איפה/.test(t) ? 's' : 'v' }];
      if (pics && /איפה ה(מעין|רבוע|מלבן)/.test(t)) return ['gmark', { pics: pics, mode: 'trace' }];
      if (/^כמה (צלעות|קדקודים)\?$/.test(t)) return film(q, frames(q, { keep: [0] }));
      if (/מקפלים/.test(t)) return fold(q);
      if (/לבנות/.test(t)) return film(q, frames(q, { keep: [0], opt: 1 }));
      if (/גוזרים/.test(t)) return film(q, frames(q, { opt: 1 }));
      return null;
    }
    if (tp === 'geo1len') {
      if ((lv === 4 || lv === 5) && /^מה הארך\?$/.test(t)) return lv === 4 ? ['gruler', { a: 0, b: +answerNums(q)[0] }] : film(q, frames(q, { keep: [0] }));
      if (lv === 3 && /מאיזו קביה/.test(t)) return SKIP;
      return q.svg ? film(q, frames(q, { opt: 1 })) : SKIP; // two things side by side, a row of cubes, squares along a side: the film of the explanation
    }
    if (tp === 'geo1map') {
      if (/איזה מסלול מגיע/.test(t)) return SKIP; // the picture of the explanation walks the right path
      if (/לאן מגיע/.test(t)) { // the path is walked, but its last step is left to the child
        var f0 = frames(q, { keep: [0] }); if (!f0) return null;
        f0[0].svg = f0[0].svg.replace(/(<polyline points=")([^"]+)("[^>]*stroke="#e02424")/, function (all, a, b, d) { var z = b.trim().split(/\s+/); return z.length > 2 ? a + z.slice(0, -1).join(' ') + d : all; });
        return film(q, f0);
      }
      return film(q, frames(q, { opt: 1 }));
    }

    // ----- grade 2 -----
    if (tp === 'geo2poly') {
      pics = optPics(q);
      if (pics && /מצלע\?$/.test(t)) return ['gmark', { pics: pics, mode: 'trace' }];
      if (pics && /באיזה מרבע כל הזויות ישרות/.test(t)) return ['gmark', { pics: pics, mode: 'corner' }];
      return null;
    }
    if (tp === 'geo2ruler') {
      if (lv === 1 && /^מה הארך של (הקטע|העפרון)\?$/.test(t) && /^\d+ ס"מ$/.test(ans)) return ['gruler', { a: 0, b: parseInt(ans, 10) }];
      if (lv === 3 && /מה הארך של הקטע\?$/.test(t) && (m = /מתחיל ב-(\d+) ונגמר ב-(\d+)/.exec(say[0]))) { c = texts(q.svg).filter(function (z) { return /^\d+$/.test(z.s); }).map(function (z) { return +z.s; }); return c.length > 3 ? ['gruler', { a: +m[1], b: +m[2], lo: Math.min.apply(null, c), hi: Math.max.apply(null, c) }] : null; }
      if (/איזה קטע הוא בארך/.test(t)) return SKIP; // the picture of the explanation writes the length of every segment
      if (lv === 6 && (m = /^כל הצלעות שוות\. ההקף (\d+)/.exec(t)) && (c = big(/^(\d+(?: \+ \d+)+) = \d+$/))) { st = c[1].split('+').map(function () { return '?'; }); return film(q, [{ svg: q.svg, same: 1 }, { big: st.join(' + ') + ' = ' + m[1], ltr: true }]); } // the same number on every side
      if (lv === 4 || (lv === 5 && /הארך בס"מ/.test(t))) return outline(q, t);
      return null;
    }

    // ----- grade 3 -----
    // "which angle is right / acute / obtuse", "which triangle is right-angled …", "which shape is a rectangle": the corner of a page on every angle of every answer
    if ((pics = optPics(q)) && ((tp === 'geo3angle' && /^איזו זוית (ישרה|היא זוית)/.test(t)) || (tp === 'geo3tri' && lv === 2 && /^איזה משלש הוא/.test(t)) || (tp === 'geo4poly' && lv === 4 && /^איזו צורה (היא|אינה) מלבן/.test(t)))) return ['gmark', { pics: pics, mode: 'corner' }];
    if (tp === 'geo4box' && lv === 1 && (m = /^כמה (קדקודים|מקצועות|פאות) יש לתבה\?$/.exec(t))) return film(q, [{ svg: q.svg, same: 1 }, { big: m[1] === 'קדקודים' ? '4 + 4 = ?' : m[1] === 'מקצועות' ? '4 + 4 + 4 = ?' : '2 + 2 + 2 = ?', ltr: true }]); // above and below; above, below and standing; three pairs
    if (tp === 'geo3tri' && lv === 3 && /מה ההקף|מה הקף/.test(t)) return outline(q, t);
    if (tp === 'geo3tri' && lv === 1 && /לפי הצלעות/.test(t)) return outline(q, t, true); // the three lengths side by side
    if (tp === 'geo3area') {
      if ((lv === 3 || (lv === 4 && /מה שטח המלבן/.test(t))) && (m = big(/^(\d+) × (\d+) = \d+$/))) return ['grows', { r: +m[1], c: +m[2] }];
      if (/צלע אחת \d+\. מה ארך הצלע השניה/.test(t)) return film(q, frames(q, { keep: [0, 1] }));
      return null;
    }
    if ((tp === 'geo3box' || tp === 'geo4box') && lv === 3) { // nets: a net of squares folds up; the pictures of the explanation paint the verdict, so nothing else is shown
      c = q.fmt === 'tf' && /קביה/.test(t) ? netOf(q) : null;
      return c && T.run(c[0], c[1]) ? c : SKIP;
    }

    // ----- grade 4 -----
    if (tp === 'geo4area') {
      if (lv === 1) return outline(q, t);
      if (lv === 3 && /^לאיזה מלבן יש שטח של/.test(t)) return film(q, (q.options || []).slice().sort().map(function (o) { return { big: plain(o) + ' = ?', ltr: true }; })); // every answer is worked out
      if (lv === 3 && (m = big(/^(\d+) × (\d+) = \d+$/))) return ['grows', { r: +m[1], c: +m[2] }];
      if (lv === 4 && (m = /^שטח המלבן (\d+) סמ"ר\. צלע אחת (\d+)/.exec(t))) return film(q, [{ big: m[2] + ' × ? = ' + m[1], ltr: true }]);
      if (/מה מחשבים/.test(t)) return SKIP; // area or perimeter: the picture of the explanation is the answer
      return null;
    }
    if (tp === 'geo4poly' && /אלכסונים יוצאים/.test(t)) return film(q, frames(q, { keep: [0] })); // the vertex and its two neighbours; the diagonals are left to the child
    if (tp === 'geo4sym') {
      if (lv === 1 && q.fmt === 'tf') return fold(q);
      if (/מה משלים/.test(t)) return SKIP;
      return null;
    }
    if (/^geo[134]data$/.test(tp)) return SKIP; // (task "curriculum") a pictogram, a bar chart, a table, the calendar: the explanation marks the row or the bar and writes its number, so the window of steps stays
    return null;
  }

  T.ext(function (q) {
    if (!q.pack || !/^geo[1-4]/.test(q.topic || '') || q.fmt === 'order' || q.fmt === 'pairs') return null;
    var p = null, ok;
    try { p = choose(q); } catch (e) { p = null; }
    if (p && p[0] !== 'skip' && p[0] !== 'film') { ok = null; try { ok = T.run(p[0], p[1]); } catch (e2) { ok = null; } if (!ok) p = null; }
    if (!p) { try { p = film(q, frames(q)); } catch (e3) { p = null; } }
    return p || SKIP;
  });
})();
