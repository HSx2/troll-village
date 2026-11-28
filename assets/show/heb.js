// "Show me" (see core.js and film.js): the scenes and the scene choosers of Hebrew (grades 1-4) and of the gifted practice of grade 2.
// In language the matter itself is words, so "without words" means here: no sentence of explanation. A scene is made only of the
// words and letters of the exercise (and of the examples of its explanation), which are shown, coloured, tried and grouped. Nothing is
// written by this file: every Hebrew text on the stage comes from the exercise, with its niqqud.
//   hebcloze  a sentence: its words light up, and every offered word is tried in the gap, one after the other
//   hebwords  a few words: the letters of the root light up inside each of them (or each is read letter by letter)
//   hebsyl    a word in its syllables, one tile each; the tile that is asked for holds the "?"
//   hebsame   two letters slide onto each other (are they the same?); two words are read side by side, letter by letter
//   hebend    the sign at the end of a sentence: the first word is looked at (a question word lights up), the place of the sign rings
//   hebgroup  words of one group: the name of the group over the offered words, or a word with its friends and a group without a name
//   hebpair   an example of a pair of opposites, then the word of the exercise and its other end, "?"
//   hebread   a passage: the place to read again lights up
// An exercise whose only honest hint is the answer itself (a word that must be remembered) keeps the window of steps: ['skip', {}].
(function () {
  'use strict';
  var T = window.TrollShow; if (!T) return;
  var K = T.K, C = K.C, W = K.W, PINK = '#e0245e', BLUE = '#1c7fe0', GOLD = '#e39a00', PUR = '#8e5cff';
  var MARK = /[֑-ׇ]/g, CTRL = /[‎‏⁦-⁩]/g, HEB = /[א-ת]/;
  var FIN = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
  var RTL = ' direction="rtl" unicode-bidi="plaintext"';

  // ---------- words and letters ----------
  function bare(s) { return String(s).replace(MARK, '').replace(CTRL, ''); }                   // without niqqud
  function key(w) { return bare(w).replace(/[^א-ת]/g, ''); }                          // only the letters
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function unesc(s) { return String(s).replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&'); }
  function trim(s) { return String(s).replace(CTRL, '').replace(/^\s+|\s+$/g, ''); }
  function clus(w) { return String(w).match(/[א-ת][֑-ׇ]*|[^א-ת]+/g) || []; } // a letter with its marks; anything else in one piece
  function lets(w) { return clus(w).filter(function (c) { return HEB.test(c); }); }
  function b0(c) { var x = c.charAt(0); return FIN[x] || x; }
  function toks(s) { return String(s).replace(CTRL, '').split(/\s+/).filter(Boolean); }
  // the same word, also when one of them carries a small letter in front (the, and, in, to...)
  function same(a, b) {
    a = key(a); b = key(b); if (!a || !b) return false; if (a === b) return true;
    var pa = a.replace(/^[הובלמשכ]/, ''), pb = b.replace(/^[הובלמשכ]/, '');
    return (pa.length >= 2 && pa === b) || (pb.length >= 2 && pb === a);
  }
  function rootOf(s) { return lets(s).map(b0); }                                                // "ל.מ.ד" -> its letters
  function rootIn(w, root) { // where the letters of the root stand inside the word, in their order (null: they are not all there)
    var ls = lets(w), out = [], k = 0, i;
    for (i = 0; i < ls.length && k < root.length; i++) if (b0(ls[i]) === root[k]) { out.push(i); k++; }
    return root.length && k === root.length ? out : null;
  }

  // ---------- drawing ----------
  function tx(x, y, inner, size, fill, anchor) { return K.txt(x, y, inner, size, fill || C.ink, { w: 700, anchor: anchor, more: RTL }); }
  // the inside of a <text>: a word letter by letter. paint(k, piece): the colour of letter k (k = -1: a piece that is not a letter);
  // null = the colour of the text, false = not seen. A second copy with only some letters seen lies exactly over the first one.
  function word(w, paint) {
    var k = -1;
    return clus(w).map(function (c) {
      var f = null; if (HEB.test(c)) { k++; if (paint) f = paint(k, c); } else if (paint) f = paint(-1, c);
      return '<tspan' + (f === false ? ' fill-opacity="0"' : f ? ' fill="' + f + '"' : '') + '>' + esc(c) + '</tspan>';
    }).join('');
  }
  function wrap(ts, max) {
    var out = [], cur = [], n = 0;
    ts.forEach(function (t, i) { var l = bare(t).length; if (cur.length && n + 1 + l > max) { out.push(cur); cur = []; n = 0; } n += (cur.length ? 1 : 0) + l; cur.push(i); });
    if (cur.length) out.push(cur);
    return out;
  }
  function lineLen(ts, ln) { return ln.reduce(function (a, i) { return a + bare(ts[i]).length + 1; }, -1); }
  // the biggest type in which the words fit a box (width w, height h, at most `rows` lines)
  function fitBox(ts, w, h, rows, sizes) {
    var i, s, ls, max;
    sizes = sizes || [26, 23, 21, 19, 17, 15];
    for (i = 0; i < sizes.length; i++) {
      s = sizes[i]; max = Math.floor(w / (s * 0.6)); ls = wrap(ts, max);
      if (ls.length <= (rows || 9) && ls.length * s * 1.5 <= h + s * 0.5 && !ls.some(function (ln) { return lineLen(ts, ln) > max; })) return { size: s, lines: ls };
    }
    return null;
  }
  // a paragraph, one <text> a line. paint(i, word): null / a colour / false (not seen) / { h: the inside }. endX: the last line ends (on the left) exactly there
  function para(ts, f, cy, paint, endX) {
    var lh = Math.round(f.size * 1.5), y0 = cy - (f.lines.length - 1) * lh / 2;
    return f.lines.map(function (ln, r) {
      var inner = ln.map(function (i) {
        var c = paint ? paint(i, ts[i]) : null;
        return c && c.h ? c.h : '<tspan' + (c === false ? ' fill-opacity="0"' : c ? ' fill="' + c + '"' : '') + '>' + esc(ts[i]) + '</tspan>';
      }).join(' ');
      return endX != null && r === f.lines.length - 1 ? tx(endX, y0 + r * lh, inner, f.size, null, 'end') : tx(W / 2, y0 + r * lh, inner, f.size);
    }).join('');
  }
  function lit(set, col) { return function (i) { return set.indexOf(i) >= 0 ? col : false; }; }
  // a part that comes, stays for `hold` seconds and goes
  function flashAt(t, inner, hold) { return K.at(t + hold, 'out', K.at(t, 'fade', inner, 0.35), 0.35); }
  function flash(S, inner, hold) { S.raw(flashAt(S.t, inner, hold)); }

  // ---------- a sentence ----------
  // p.sent  the sentence (a gap is written □ or ___)     p.opts  the offered words: each is tried in the gap
  // p.wi    the word (its number) that the offered words replace (it lights up first)
  // p.pink, p.blue  numbers of words that light up (p.seq: the blue ones one after the other)
  // p.read  every word lights up in its turn             p.note / p.pic  a short text / a picture over the sentence
  // p.foot  a short text under the sentence
  T.reg('hebcloze', function (p) {
    var S = new K.Scene(), ts = toks(p.sent), opts = (p.opts || []).map(String), swap = p.wi != null && p.wi >= 0, gi = swap ? p.wi : -1, i, k,
      pink = (p.pink || []).slice(), blue = p.blue || [], note = p.note ? toks(p.note) : null, top = note || p.pic;
    if (!ts.length || opts.length > 4) return null;
    if (gi < 0) for (i = 0; i < ts.length; i++) if (/□|_/.test(ts[i])) { gi = i; break; }
    var tries = opts.length > 0 && gi >= 0, y0 = top ? 46 : 10, y1 = tries ? 120 : p.foot ? 138 : 190, cy = (y0 + y1) / 2;
    var f = fitBox(ts, 296, y1 - y0, tries ? 2 : 4); if (!f) return null;
    if (note) { var nf = fitBox(note, 292, 30, 1, [26, 23, 20, 17, 15]); if (!nf) return null; S.add('pop', para(note, nf, 25, function () { return BLUE; }), 0.4); }
    else if (p.pic) S.add('pop', K.txt(W / 2, 26, esc(p.pic), 28), 0.4);
    if (top) S.wait(1);
    S.add('fade', para(ts, f, cy, function (i) { return i === gi && !swap ? { h: '<tspan fill="' + GOLD + '" stroke="' + GOLD + '" stroke-width="1.2">' + esc(ts[i]) + '</tspan>' } : null; }), 0.5); S.wait(1.1);
    if (p.read) ts.forEach(function (w, i) { if (!HEB.test(w)) return; flash(S, para(ts, f, cy, lit([i], PINK)), 0.5); S.tick(); S.wait(0.75); });
    if (swap) pink.push(gi);
    if (pink.length) { S.add('fade', para(ts, f, cy, lit(pink, PINK)), 0.4); S.tick(); S.wait(1); }
    if (blue.length && p.seq) blue.forEach(function (i) { S.add('fade', para(ts, f, cy, lit([i], BLUE)), 0.4); S.tick(); S.wait(0.85); });
    else if (blue.length) { S.add('fade', para(ts, f, cy, lit(blue, BLUE)), 0.4); S.tick(); S.wait(1); }
    if (tries) {
      var py = 126, ph = 70, pc = py + ph / 2;
      S.add('fade', K.rect(10, py, 300, ph, C.white, 14, C.dim, 2), 0.4); S.wait(0.5);
      for (k = 0; k < opts.length; k++) {
        var ws = [], hot = [];
        ts.forEach(function (w, i) {
          if (/^\(.*\)[.,]?$/.test(w)) return;                                                 // the root in brackets is not read as part of the sentence
          if (i === gi) { var m = /^([^א-ת]*)([\s\S]*?)([^א-ת֑-ׇ]*)$/.exec(w); hot.push(ws.length); ws.push(swap ? m[1] + opts[k] + m[3] : w.replace(/□|_+/, opts[k])); }
          else ws.push(w);
        });
        var ff = fitBox(ws, 284, ph - 10, 2); if (!ff) return null;
        flash(S, para(ws, ff, pc, function (i) { return hot.indexOf(i) >= 0 ? BLUE : null; }), 1.45); S.tick(); S.wait(1.95);
      }
      S.wait(0.1); S.add('pulse', K.ask(W / 2, pc, 14), 0.5);
    } else {
      if (p.foot) {
        var ft = toks(p.foot), fo = fitBox(ft, 280, 40, 2, [22, 19, 17, 15]); if (!fo) return null;
        S.add('fade', K.rect(12, 144, 296, 46, C.soft, 12, 'none', 0) + para(ft, fo, 167), 0.5); S.wait(1.4);
      }
      S.wait(0.8); S.add('pulse', K.ask(W / 2, 211, 12), 0.5); S.wait(0.6);                      // time to read the sentence again
    }
    return S.done(0.8);
  });

  // ---------- a few words ----------
  // p.rows  [{ w: the word, hi: [numbers of the letters that light up] | null, e: a picture }]
  // p.mode  'lit': every word is looked at in its turn and its letters light up; 'spell': every word is read letter by letter; 'plain': the words only
  // p.root  the root as the exercise writes it / p.head { w, hi }: a word over the others / p.pic: a picture over them
  // p.gapw  the word with the missing letter (□), under the others
  T.reg('hebwords', function (p) {
    var S = new K.Scene(), rows = p.rows || [], n = rows.length, top = p.head || p.root || p.pic, a = top ? 56 : 12, b = p.gapw ? 148 : 192, behind = [], i;
    if (!n || n > 4) return null;
    var hasE = rows.some(function (r) { return r.e; }), longest = Math.max.apply(null, rows.map(function (r) { return bare(r.w).length; })),
      grid = n === 4 && !hasE && longest <= 9,
      size = grid ? Math.min(28, Math.floor(140 / (longest * 0.6))) : Math.min(32, Math.floor((hasE ? 216 : 290) / (longest * 0.6)), Math.floor((b - a) / n * 0.62));
    if (size < 15) return null;
    function pos(i) { return grid ? [i % 2 ? 82 : 238, a + (Math.floor(i / 2) + 0.5) * (b - a) / 2] : [hasE ? 136 : W / 2, a + (i + 0.5) * (b - a) / n]; }
    if (p.pic) S.add('pop', K.txt(W / 2, 28, esc(p.pic), 30), 0.4);
    else if (p.head) {
      var hs = Math.min(28, Math.floor(280 / (bare(p.head.w).length * 0.6))), hi0 = p.head.hi || [];
      S.add('pop', K.rect(W / 2 - 110, 8, 220, 42, C.white, 14, C.dim, 2) + tx(W / 2, 29, word(p.head.w), hs), 0.4);
      if (hi0.length) { S.wait(0.7); S.add('fade', tx(W / 2, 29, word(p.head.w, function (k) { return hi0.indexOf(k) >= 0 ? PINK : false; }), hs), 0.4); S.tick(); }
    } else if (p.root) S.add('pop', tx(W / 2, 29, esc(p.root), 26, PINK), 0.4);
    if (top) S.wait(1);
    if (p.mode === 'spell') {
      rows.forEach(function (r, i) {
        var xy = pos(i), cs = lets(r.w).length, k;
        for (k = 0; k < cs; k++) {
          S.add('fade', tx(xy[0], xy[1], word(r.w, (function (k) { return function (j) { return j === k || (j < 0 && k === cs - 1) ? null : false; }; })(k)), size), 0.3); S.tick(); S.wait(0.42);
        }
        S.wait(0.5);
      });
    } else {
      var gapT = p.mode === 'plain' ? 1.2 : 0.15;
      rows.forEach(function (r, i) {
        var xy = pos(i);
        S.addAt(S.t + i * gapT, 'pop', (r.e ? K.txt(284, xy[1], esc(r.e), Math.min(size, 28)) : '') + tx(xy[0], xy[1], word(r.w), size), 0.35);
        if (p.mode === 'plain') S.tick(i * gapT);
      });
      S.wait(n * gapT + (p.mode === 'plain' ? 0.8 : 0.9));
      if (p.mode !== 'plain') rows.forEach(function (r, i) {
        var xy = pos(i), wd = Math.min(grid ? 150 : 300, bare(r.w).length * size * 0.62 + 22);
        behind.push(flashAt(S.t, K.rect(xy[0] - wd / 2, xy[1] - size * 0.82, wd, size * 1.64, '#ffefb0', 10, 'none', 0), 0.95));
        if (r.hi && r.hi.length) S.addAt(S.t + 0.35, 'fade', tx(xy[0], xy[1], word(r.w, function (k) { return r.hi.indexOf(k) >= 0 ? PINK : false; }), size), 0.4);
        S.tick(0.35); S.wait(1.25);
      });
    }
    if (p.gapw) {
      var gs = Math.min(34, Math.floor(280 / (bare(p.gapw).length * 0.6)));
      S.add('pop', tx(W / 2, 171, word(p.gapw, function (k, c) { return k < 0 && /□/.test(c) ? GOLD : null; }), gs), 0.4); S.wait(0.9);
    }
    S.add('pulse', K.ask(W / 2, 212, 11), 0.5);
    S.out = behind.concat(S.out);
    return S.done(0.8);
  });

  // ---------- a word in its syllables ----------
  // p.units  the syllables, first one first      p.hide  the number of the syllable that is asked for (it holds the "?")
  // p.pic    the picture of the word             p.word  the whole word, shown under the tiles (reading a word)
  T.reg('hebsyl', function (p) {
    var S = new K.Scene(), u = p.units || [], n = u.length, size = 30, y = p.word ? 62 : p.pic ? 126 : 104, i, x, ws, tot, cx = [];
    if (!n || n > 6) return null;
    ws = u.map(function (s) { return 28 + Math.max(1, lets(s).length) * 21; });
    tot = ws.reduce(function (a, v) { return a + v; }, 0);
    if (tot + (n - 1) * 8 > 304) { var sc = (304 - (n - 1) * 8) / tot; ws = ws.map(function (v) { return v * sc; }); tot *= sc; size = Math.round(30 * sc); }
    tot += (n - 1) * 8;
    if (size < 16) return null;
    if (p.pic) { S.add('pop', K.txt(W / 2, 46, esc(p.pic), 40), 0.4); S.wait(0.9); }
    x = (W + tot) / 2;
    for (i = 0; i < n; i++) {
      cx.push(x - ws[i] / 2);
      S.add('pop', K.rect(x - ws[i], y - 28, ws[i], 56, C.white, 12, C.ink, 2) + (i === p.hide ? '' : tx(cx[i], y, word(u[i]), size)), 0.35); S.tick(); S.wait(0.8);
      x -= ws[i] + 8;
    }
    if (p.hide != null && p.hide >= 0 && p.hide < n) S.add('pulse', K.ask(cx[p.hide], y, 15), 0.5);
    else if (p.word) {
      var wsz = Math.min(40, Math.floor(280 / (bare(p.word).length * 0.6)));
      S.wait(0.3); S.add('draw', '<path pathLength="1" d="M160,96 V112 M152,105 L160,113 L168,105" fill="none" stroke="' + C.dim + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>', 0.4); S.wait(0.5);
      S.add('pop', tx(W / 2, 142, word(p.word), wsz), 0.5); S.wait(1.2);
      S.add('pulse', K.ask(W / 2, 200, 13), 0.5);
    } else S.add('pulse', K.ask(W / 2, 200, 13), 0.5);
    return S.done(0.8);
  });

  // ---------- the same or not ----------
  // { a, b }           two letters: each slides into the circle, one over the other
  // { a, opts }        a letter and the offered letters: the letter goes and lies over each of them in its turn
  // { a, b, words }    two words, one under the other, read letter by letter
  T.reg('hebsame', function (p) {
    var S = new K.Scene(), i;
    function card(x, y, w, h, ch, size, col) { return K.rect(x - w / 2, y - h / 2, w, h, C.white, 14, C.ink, 2.5) + tx(x, y, esc(ch), size, col); }
    function ghost(x, y, ch, size, col) { return '<g opacity=".55">' + tx(x, y, esc(ch), size, col) + '</g>'; }
    if (p.words) {
      var la = lets(p.a).length, lb = lets(p.b).length, m = Math.max(la, lb), size = Math.min(48, Math.floor(250 / (m * 0.62))), xr = Math.min(300, W / 2 + m * size * 0.31);
      if (!la || !lb || size < 20 || m > 8) return null;
      for (i = 0; i < m; i++) {
        S.add('fade', (i < la ? tx(xr, 64, word(p.a, lit([i], PUR)), size, PUR, 'start') : '') + (i < lb ? tx(xr, 136, word(p.b, lit([i], BLUE)), size, BLUE, 'start') : ''), 0.35);
        S.tick(); S.wait(0.85);
      }
      S.wait(0.3); S.add('pulse', K.ask(W / 2, 200, 13), 0.5);
      return S.done(0.8);
    }
    if (!p.a) return null;
    if (p.b != null) {
      S.add('pop', card(232, 58, 92, 96, p.a, 64, PUR), 0.4); S.addAt(S.t + 0.25, 'pop', card(88, 58, 92, 96, p.b, 64, BLUE), 0.4); S.wait(1.4);
      S.add('fade', K.circle(160, 168, 50, C.white, C.dim, 2), 0.4); S.wait(0.5);
      S.add('fade', K.at(S.t + 0.1, 'go', ghost(232, 58, p.a, 64, PUR), 0.9, '--tx:-72px;--ty:110px;'), 0.2); S.tick(1); S.wait(1.3);
      S.add('fade', K.at(S.t + 0.1, 'go', ghost(88, 58, p.b, 64, BLUE), 0.9, '--tx:72px;--ty:110px;'), 0.2); S.tick(1); S.wait(1.6);
      S.add('pulse', K.ask(270, 172, 14), 0.5);
      return S.done(0.8);
    }
    var o = (p.opts || []).map(String), n = o.length, xs = [], legs = [], cur = [160, 48];
    if (n < 2 || n > 4) return null;
    for (i = 0; i < n; i++) xs.push(W - (i + 0.5) * W / n);
    S.add('pop', card(160, 48, 78, 80, p.a, 54, PUR), 0.4); S.wait(0.9);
    o.forEach(function (ch, i) { S.addAt(S.t + i * 0.15, 'pop', card(xs[i], 154, 68, 78, ch, 54, C.ink), 0.35); });
    S.wait(n * 0.15 + 0.9);
    var born = S.t;
    for (i = 0; i < n; i++) { legs.push({ t: S.t, d: 0.7, dx: xs[i] - cur[0], dy: 154 - cur[1] }); cur = [xs[i], 154]; S.tick(0.7); S.wait(1.95); }
    legs.push({ t: S.t, d: 0.7, dx: 160 - cur[0], dy: 48 - cur[1] }); S.wait(0.9);
    S.raw(K.at(born, 'fade', K.travel(ghost(160, 48, p.a, 54, PUR), legs), 0.2));
    S.add('pulse', K.ask(W / 2, 212, 11), 0.5);
    return S.done(0.8);
  });

  // ---------- the sign at the end of a sentence ----------
  // p.sent  the sentence; the place of the missing sign is written □ or ___ (p.sign: nothing is missing, the last sign is the one to check)
  // p.q     the first word is a question word (it lights up; any other first word is only looked at)
  T.reg('hebend', function (p) {
    var S = new K.Scene(), ts = toks(p.sent).map(function (w) { return w.replace(/_+/, '□'); }), gi = -1, first = -1, i;
    for (i = 0; i < ts.length; i++) { if (/□/.test(ts[i]) && gi < 0) gi = i; if (first < 0 && HEB.test(ts[i])) first = i; }
    if (!ts.length || first < 0 || (gi < 0 && !p.sign)) return null;
    var f = fitBox(ts, 280, 126, 3, [28, 25, 22, 19, 17]); if (!f) return null;
    var cy = 92, lh = Math.round(f.size * 1.5), last = f.lines[f.lines.length - 1], atEnd = p.sign || gi === ts.length - 1,
      endX = atEnd ? K.n1(W / 2 - lineLen(ts, last) * f.size * 0.26) : null, yl = cy + (f.lines.length - 1) * lh / 2;
    S.add('fade', para(ts, f, cy, function (i) { return i === gi ? { h: '<tspan fill="' + GOLD + '" stroke="' + GOLD + '" stroke-width="1.4">' + esc(ts[i]) + '</tspan>' } : null; }, endX), 0.5); S.wait(1.2);
    flash(S, para(ts, f, cy, lit([first], BLUE), endX), 0.75); S.wait(0.55);
    if (p.q) { S.add('fade', para(ts, f, cy, lit([first], PINK), endX), 0.4); S.tick(); }
    S.wait(1.2);
    if (gi > 0 && gi < ts.length - 1) { // a sign in the middle: what comes after it is looked at
      var rest = []; for (i = gi + 1; i < ts.length; i++) rest.push(i);
      flash(S, para(ts, f, cy, lit(rest, BLUE), endX), 1.1); S.tick(); S.wait(1.7);
    }
    if (atEnd) { S.add('pulse', '<circle cx="' + K.n1(endX + f.size * (p.sign ? 0.14 : 0.3)) + '" cy="' + K.n1(yl) + '" r="' + K.n1(f.size * (p.sign ? 0.46 : 0.54)) + '" fill="none" stroke="' + C.g + '" stroke-width="3"/>', 0.5); S.tick(); S.wait(0.9); }
    S.add('pulse', K.ask(W / 2, 198, 13), 0.5);
    return S.done(0.8);
  });

  // ---------- words of one group ----------
  // { name, items }  the offered words, and over them the name of the group that most of them belong to; each word is checked in its turn
  // { word, sibs }   a word, and other words of its group gather around it; the group has no name yet: "?"
  T.reg('hebgroup', function (p) {
    var S = new K.Scene(), items = (p.word ? [p.word].concat(p.sibs || []) : p.items || []).map(function (s) { return trim(String(s).replace(/\s+/g, ' ')); }), n = items.length, i;
    if (n < 2 || n > 4) return null;
    var longest = Math.max.apply(null, items.map(function (s) { return bare(s).length; })), cw = p.word ? 126 : 142, xl = p.word ? 93 : 84, xr = W - xl, size = Math.min(24, Math.floor((cw - 14) / (longest * 0.6))), ya = p.word ? 100 : 98, yb = p.word ? 156 : 154;
    if (size < 14) return null;
    function pos(i) { return n === 2 ? [i ? xl : xr, (ya + yb) / 2] : n === 3 && i === 2 ? [160, yb] : [i % 2 ? xl : xr, i < 2 ? ya : yb]; }
    function chip(i, hot) { var xy = pos(i); return K.rect(xy[0] - cw / 2, xy[1] - 22, cw, 44, hot ? '#ffe6ef' : C.white, 12, hot ? PINK : C.ink, 2) + tx(xy[0], xy[1], esc(items[i]), size); }
    if (p.word) {
      S.add('pop', chip(0, true), 0.4); S.wait(1);
      for (i = 1; i < n; i++) { S.add('from', chip(i), 0.6, '--fx:' + (pos(i)[0] < 160 ? -60 : 60) + 'px;--fy:40px;'); S.tick(0.5); S.wait(0.9); }
      S.add('draw', '<path pathLength="1" d="M124,52 H34 a18,18 0 0 0 -18,18 V178 a18,18 0 0 0 18,18 H286 a18,18 0 0 0 18,-18 V70 a18,18 0 0 0 -18,-18 H196" fill="none" stroke="' + BLUE + '" stroke-width="3" stroke-linecap="round"/>', 1); S.wait(1.1);
      S.add('pulse', K.ask(W / 2, 50, 15), 0.5);
      return S.done(0.8);
    }
    if (!p.name) return null;
    var nm = toks(p.name), nf = fitBox(nm, 250, 32, 1, [24, 21, 18, 16]); if (!nf) return null;
    var t0 = S.t, tName = t0 + n * 0.2 + 1.1, tHop = tName + 1.3;
    for (i = 0; i < n; i++) S.raw(K.at(t0 + i * 0.2, 'pop', K.at(tHop + i * 0.95, 'hop', chip(i), 0.55, '--hy:-12px;'), 0.35));
    S.t = tName; S.add('pop', K.rect(W / 2 - 132, 16, 264, 42, '#ffe9a8', 14, C.ink, 2) + para(nm, nf, 37), 0.4); S.tick();
    for (i = 0; i < n; i++) S.ticks.push(K.n1(tHop + i * 0.95));
    S.t = K.n1(tHop + n * 0.95 + 0.2);
    S.add('pulse', K.ask(W / 2, 208, 12), 0.5);
    return S.done(0.8);
  });

  // ---------- opposites ----------
  T.reg('hebpair', function (p) {
    var S = new K.Scene(), w = trim(p.word || ''), size;
    if (!w) return null;
    if (p.ex) { S.add('fade', K.rect(50, 20, 220, 46, C.soft, 14, 'none', 0) + tx(W / 2, 43, esc(trim(p.ex)), 24, '#6b5a8e'), 0.5); S.wait(1.8); }
    size = Math.min(36, Math.floor(118 / (bare(w).length * 0.6))); if (size < 15) return null;
    S.add('pop', tx(236, 138, esc(w), size), 0.4); S.wait(0.9);
    S.add('draw', '<path pathLength="1" d="M186,138 H134 M176,129 L187,138 L176,147 M144,129 L133,138 L144,147" fill="none" stroke="' + C.ink + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>', 0.6); S.wait(0.8);
    S.add('pulse', K.ask(88, 138, 18), 0.5);
    return S.done(0.8);
  });

  // ---------- a passage ----------
  // p.base: the passage as the exercise shows it; p.hi: the same passage with the place to read again in colour
  function openSvg(svg) {
    var m = /^\s*<svg([^>]*)>([\s\S]*)<\/svg>\s*$/.exec(svg || ''); if (!m) return null;
    var vb = /viewBox="([\d.\s-]+)"/.exec(m[1]), b = vb ? vb[1].trim().split(/\s+/).map(Number) : [0, 0, 300, 170];
    return b.length === 4 && b[2] > 0 && b[3] > 0 ? { box: b, inner: m[2] } : null;
  }
  T.reg('hebread', function (p) {
    var S = new K.Scene(), a = openSvg(p.base || p.hi), h = openSvg(p.hi);
    if (!a || !h) return null;
    function put(o) {
      var sc = Math.min(304 / o.box[2], 186 / o.box[3], 1.2), w = o.box[2] * sc, hh = o.box[3] * sc;
      return '<svg x="' + K.n1(8 + (304 - w) / 2) + '" y="' + K.n1(6 + (186 - hh) / 2) + '" width="' + K.n1(w) + '" height="' + K.n1(hh) + '" viewBox="' + o.box.join(' ') + '" direction="rtl" font-family="inherit">' + o.inner + '</svg>';
    }
    if (p.base && p.hi !== p.base) { // the passage, and then the same passage with the place in colour (one goes while the other comes: bold words are a little wider)
      S.raw(K.at(S.t + 1.9, 'out', K.at(S.t, 'fade', put(a), 0.5), 0.6)); S.wait(1.8);
      S.add('fade', put(h), 0.6); S.tick(); S.wait(2);
    } else { S.add('fade', put(a), 0.5); S.wait(1.8); }
    S.add('pulse', K.ask(W / 2, 211, 12), 0.5);
    return S.done(0.8);
  });

  // ---------- reading the exercise ----------
  function big(q, i) { var s = q.ex.steps[i], m = s && s.m; return m && m.t === 'big' && m.text ? String(m.text).replace(CTRL, '') : null; }
  function pic(q, i) { var s = q.ex.steps[i], m = s && s.m; return m && m.t === 'html' && m.html ? String(m.html) : null; }
  function sayOf(q, i) { var s = q.ex.steps[i]; return s && s.say ? String(s.say).replace(CTRL, '') : ''; }
  // the texts of a picture of the exercise: [{ s: the line, words: [{ w, hi: [letters in colour], any }] }]
  function stexts(svg) {
    var re = /<text([^>]*)>([\s\S]*?)<\/text>/g, m, out = [];
    while ((m = re.exec(svg || ''))) {
      var r2 = /<tspan([^>]*)>([\s\S]*?)<\/tspan>|([^<]+)/g, k, hot = [], s = '', j, t, h;
      while ((k = r2.exec(m[2]))) {
        t = unesc(k[3] != null ? k[3] : k[2].replace(/<[^>]*>/g, '')).replace(CTRL, ''); h = k[3] == null && /fill=/.test(k[1]);
        s += t; for (j = 0; j < t.length; j++) hot.push(h);
      }
      var words = [], at = 0;
      s.split(' ').forEach(function (w) {
        if (w) { var hi = [], kk = -1, any = false, off = at; clus(w).forEach(function (c) { if (HEB.test(c)) { kk++; if (hot[off]) hi.push(kk); } if (hot[off]) any = true; off += c.length; }); words.push({ w: w, hi: hi, any: any }); }
        at += w.length + 1;
      });
      out.push({ s: trim(s), words: words });
    }
    return out;
  }
  // The passage with its hint in colour. The packs of grades 2 and 3 colour a few words, sometimes the very words of the answer; here
  // the colour is widened to the whole sentence that holds them: where to read again, not what to answer.
  function widen(svg) {
    var lines = stexts(svg), flat = [], col = (/<tspan[^>]*fill="([^"]+)"/.exec(svg || '') || [])[1], mark = {}, start = 0, i, k, n = 0, li = 0;
    if (!col) return svg;
    lines.forEach(function (l) { l.words.forEach(function (w) { flat.push(w); }); });
    for (i = 0; i < flat.length; i++) if (/[.!?]["״]?$/.test(flat[i].w) || i === flat.length - 1) {
      if (flat.slice(start, i + 1).some(function (w) { return w.any; })) for (k = start; k <= i; k++) mark[k] = 1;
      start = i + 1;
    }
    return svg.replace(/(<text[^>]*>)([\s\S]*?)(<\/text>)/g, function (m0, a, inner, c) {
      var l = lines[li++];
      return a + l.words.map(function (w) { return mark[n++] ? '<tspan fill="' + col + '" font-weight="700">' + esc(w.w) + '</tspan>' : esc(w.w); }).join(' ') + c;
    });
  }
  function emo(q, o) { var h = q.optHtml && q.optHtml[o]; return h && !/<svg/.test(h) ? trim(String(h).replace(/<[^>]*>/g, '')) : ''; }
  function units(b) { var a = String(b).split(/\s{2,}/); return { u: a[0].split('·').map(trim).filter(Boolean), e: trim(a[1] || '') }; }
  function ix(ts, test) { var out = []; ts.forEach(function (w, i) { if (test(w)) out.push(i); }); return out; }
  function has(text, w) { return toks(text).some(function (y) { return key(y) === key(w); }); }
  function gapTok(text) { return toks(text).filter(function (w) { return /□|_/.test(w); })[0] || ''; }
  // the root that the text of the exercise writes: ל.מ.ד or ל-מ-ד
  function rootText(s) { var m = /[א-ת][֑-ׇ]*(?:[.\-‑][א-ת][֑-ׇ]*){2,3}/.exec(String(s).replace(CTRL, '')); return m ? m[0] : null; }
  // the offered words with the letters of the root in each. want: 'odd' = only the answer is without them, 'one' = only the answer has them, 'any'
  function fam(q, root, more, want) {
    var rows = (q.options || []).map(function (w) { return { w: String(w), hi: rootIn(w, root) }; }), ans = String(q.answer), ok = rows.length >= 2 && root.length >= 2, p = { rows: rows, mode: 'lit' }, k;
    rows.forEach(function (r) { var isA = r.w === ans; if (want === 'odd' ? !!r.hi === isA : want === 'one' ? !!r.hi !== isA : false) ok = false; });
    if (want === 'any' && !rows.some(function (r) { return r.hi; })) ok = false;
    if (!ok) return null;
    for (k in more) p[k] = more[k];
    return ['hebwords', p];
  }
  // a pair of words that say the same: a sentence that holds one of them, and the other words are tried in its place
  function syn(q, sents, mine, tryThem) {
    var i, j, k, ws, m;
    for (j = 0; j < mine.length; j++) for (i = 0; i < sents.length; i++) {
      ws = sents[i].ws;
      for (k = 0; k < ws.length; k++) if (sents[i].wi == null || sents[i].wi === k) {
        if (key(ws[k]) === key(mine[j])) return ['hebcloze', { sent: ws.join(' '), wi: k, opts: tryThem(mine[j]) }];
      }
    }
    for (j = 0; j < mine.length; j++) for (i = 0; i < sents.length; i++) {
      m = ix(sents[i].ws, function (w) { return same(w, mine[j]); });
      if (m.length) return ['hebcloze', { sent: sents[i].ws.join(' '), pink: [m[0]] }];
    }
    return null;
  }
  function sentsOfSay(q, list) {
    return list.map(function (i) { var s = sayOf(q, i), c = s.indexOf(': '); if (c >= 0) s = s.slice(c + 2); s = (/^[^.!?]*[.!?]/.exec(s) || [s])[0]; return { ws: toks(s) }; }).filter(function (x) { return x.ws.length > 1; });
  }
  // a passage and the question after it, written in one text
  function cut(text) { var m = /^([\s\S]*[.!?"״]) ([^.!?]+\?)$/.exec(trim(text)); return m ? { pass: m[1], ask: m[2] } : null; }
  var STOP = ' מי מה מתי איפה למה כמה לאן איך איזה איזו מדוע האם כיצד היכן ';
  function isAsk(w) { return STOP.indexOf(' ' + key(w) + ' ') >= 0; }                           // a question word (who, what, when, where, why, how many...)

  // ---------- which scene: grade 1 ----------
  function g1(q, tile, t) {
    var o = (q.options || []).map(String), b = big(q, 0), sv, u, ws, last, r;
    if (tile === 'ot') {
      if (/אותה אות/.test(t)) { sv = stexts(q.svg); return sv.length ? ['hebsame', { a: sv[sv.length - 1].s, opts: o }] : null; }
      if (/זהות/.test(t)) { sv = stexts(q.svg); return sv.length === 2 ? ['hebsame', { a: sv[1].s, b: sv[0].s }] : null; }
      last = /נגמרת/.test(t);
      if (q.optHtml) return ['hebwords', { rows: o.map(function (w) { return { w: w, hi: [last ? lets(w).length - 1 : 0], e: emo(q, w) }; }), mode: 'lit' }];
      if (b) { u = units(b); return ['hebsyl', { units: u.u, hide: last ? u.u.length - 1 : 0, pic: q.pic || u.e }]; }
      return null;
    }
    if (tile === 'nik') {
      if (/זהות/.test(t)) { ws = toks(String(q.text).split(':')[1] || ''); return ws.length === 2 ? ['hebsame', { a: ws[0], b: ws[1], words: true }] : null; }
      if (/□/.test(t)) return ['hebcloze', { sent: q.text, opts: o, pic: q.pic }];
      if (/באיזה צרוף מתחילה/.test(t) && b) { u = units(b); return ['hebsyl', { units: u.u, hide: 0, pic: q.pic || u.e }]; }
      if (/מתאימה לתמונה/.test(t)) return ['hebwords', { rows: o.map(function (w) { return { w: w }; }), mode: 'spell', pic: q.pic }];
      if (q.optHtml && b && HEB.test(t)) { u = units(b); return u.u.length > 1 ? ['hebsyl', { units: u.u, word: trim(q.text) }] : null; }
      return null;
    }
    if (tile === 'mil') {
      if (/יוצאת דפן/.test(t)) return b ? ['hebgroup', { name: b, items: o }] : null;
      if (/לאיזו קבוצה/.test(t)) { ws = String(big(q, 2) || '').split(/\s{2,}/).map(trim).filter(Boolean); return b && ws.length ? ['hebgroup', { word: b, sibs: ws.slice(0, 3) }] : null; }
      if (/הפך|הפכים/.test(t)) return null;                                                    // a word to know
      if (/□/.test(t)) return ['hebcloze', { sent: q.text, opts: o, pic: q.pic }];
      if (/מה עושים|^במה/.test(t)) {
        if (!big(q, 1) || !b) return null;                                                     // the two words share no letters: a thing to know
        r = rootOf(big(q, 1)); ws = /^במה/.test(t) ? trim(String(q.text).replace(CTRL, '').split(' ').slice(1).join(' ').replace(/[?.]/g, '')) : trim(String(q.text).split('.')[0]);
        return fam(q, r, { head: { w: ws, hi: rootIn(ws, r) || [] } }, 'one');
      }
      return null;
    }
    if (tile === 'mish') {
      if (q.svg) return pic(q, 0) ? ['hebread', { base: q.svg, hi: pic(q, 0) }] : null;
      if (/□/.test(t)) return ['hebcloze', { sent: q.text, opts: o }];
      return ['hebcloze', { sent: q.text, read: true, pic: q.optHtml ? '' : q.pic }];
    }
    return null;
  }

  // ---------- grade 2 ----------
  function g2(q, tile, t) {
    var o = (q.options || []).map(String), b = big(q, 0), text = String(q.text).replace(CTRL, ''), sv, ws, w, r, pair, g, rows;
    if (tile === 'words') {
      if (/מי לא שיך/.test(t)) return b && b.indexOf(':') > 0 ? ['hebgroup', { name: b.split(':')[0], items: o }] : null;
      if (/לאיזו קבוצה/.test(t)) {
        w = trim(text.split(/\s[–—-]\s/)[0]); ws = String(big(q, 1) || '').split(':')[1];
        ws = ws ? ws.split(',').map(trim).filter(function (x) { return x && key(x) !== key(w); }) : [];
        return ws.length ? ['hebgroup', { word: w, sibs: ws.slice(0, 3) }] : null;
      }
      if (/ההפך/.test(t)) {
        pair = big(q, 1) ? big(q, 1).split('↔').map(trim) : stexts(pic(q, 1)).map(function (x) { return x.s; });
        w = toks(text).map(function (x) { return x.replace(/[?.,]/g, ''); }).filter(function (x) { return pair.some(function (y) { return key(y) === key(x); }); })[0];
        return w && b && !pair.some(function (y) { return has(b, y); }) ? ['hebpair', { ex: b, word: w }] : null; // (not when the example is the exercise itself)
      }
      if (/אחיות|אותו דבר/.test(t)) {
        sv = stexts(pic(q, 1)).map(function (l) { var wi = -1; l.words.forEach(function (x, i) { if (x.any && wi < 0) wi = i; }); return { ws: l.words.map(function (x) { return x.w; }), wi: wi }; });
        if (q.fmt === 'tf') { ws = text.split(/\s[–—-]\s/)[0].split(',').map(trim); return ws.length === 2 ? syn(q, sv, ws, function (m) { return [key(m) === key(ws[0]) ? ws[1] : ws[0]]; }) : null; }
        w = toks(text).pop().replace(/[?]/g, '');
        return syn(q, sv, [w], function () { return o; });
      }
      return null;
    }
    if (tile === 'root') {
      if (/___/.test(t) && /הרבה/.test(t)) return ['hebcloze', { sent: text, opts: o }];
      if (/איזו מלה מתאימה\?/.test(t)) return ['hebcloze', { sent: trim(text.split('?')[1]), opts: o, note: b }];
      if (/^אומרים:/.test(t)) return b ? ['hebcloze', { sent: trim(text.split(':')[1]), note: b }] : null;
      if (/מה עושים/.test(t)) {
        sv = stexts(pic(q, 0)); if (!sv.length || !sv[0].words[0]) return null;
        w = sv[0].words[0]; g = lets(w.w); r = w.hi.map(function (i) { return b0(g[i]); });
        return fam(q, r, { head: { w: sv[0].s, hi: w.hi } }, 'one');
      }
      if (/במשפחה/.test(t)) { r = rootText(text); return r ? fam(q, rootOf(r), { root: r }, 'odd') : null; }
      if (/מנגינה/.test(t)) return ['hebwords', { rows: o.map(function (x) { return { w: x, hi: [0, lets(x).length - 1] }; }), mode: 'lit' }];
      return null;
    }
    if (tile === 'spell') {
      g = gapTok(text);
      if (!g || /^הנה/.test(t)) return null;                                                   // a word to remember; the small letter "the"
      if (/משפחה אחת/.test(t)) {
        rows = stexts(pic(q, 0)).map(function (x) { return { w: x.s, hi: x.words[0] ? x.words[0].hi : [] }; });
        return rows.length ? ['hebwords', { rows: rows.slice(0, 3), mode: 'lit', gapw: g }] : null;
      }
      rows = stexts(pic(q, 1)).map(function (x) { return { w: x.s, hi: x.words[0] ? x.words[0].hi : [] }; });   // other words that are written the same way
      if (!rows.length) {
        ws = toks(sayOf(q, 1)); var a = ix(ws, function (x) { return key(x) === 'כמו'; })[0], z = ix(ws, function (x) { return key(x) === 'כותבים'; })[0], nHid = lets(String(q.answer)).length;
        if (a != null && z != null && z > a + 1) rows = ws.slice(a + 1, z).map(function (x) { x = x.replace(/[,.]/g, ''); var n = lets(x).length, hi = [], i; for (i = 0; i < nHid; i++) hi.push(/^□/.test(g) ? i : n - nHid + i); return { w: x, hi: hi }; });
      }
      return rows.length ? ['hebwords', { rows: rows.slice(0, 3), mode: 'lit', gapw: g }] : null;
    }
    if (tile === 'sent') {
      if (q.svg) return pic(q, 0) ? ['hebread', { base: q.svg, hi: widen(pic(q, 0)) }] : null;
      if (!/___/.test(t)) return null;
      if (o.some(function (x) { return /[.?!]$/.test(trim(x)); })) return ['hebend', { sent: text, q: isAsk(toks(text)[0]) && /\?/.test(String(q.answer)) }];
      ws = toks(sayOf(q, 0));
      return ['hebcloze', { sent: text, opts: o, pink: ix(toks(text), function (x) { return key(x).length >= 3 && !/_/.test(x) && ws.some(function (y) { return same(y, x); }); }) }];
    }
    return null;
  }

  // ---------- grade 3 ----------
  function g3(q, tile, t) {
    var o = (q.options || []).map(String), b = big(q, 0), text = String(q.text).replace(CTRL, ''), sv, ws, w, r, pair, rows, fm, g, i;
    if (tile === 'words') {
      if (/הפך|הפכים/.test(t)) {
        if (!/___/.test(t) || !b) return null;                                                 // a word to know
        w = trim(text.slice(text.indexOf('?') + 1)); pair = b.split('↔').map(trim);
        return ['hebcloze', { sent: w, opts: o, pink: ix(toks(w), function (x) { return pair.some(function (y) { return key(y) !== key(q.answer) && same(x, y); }); }) }];
      }
      if (/נרדפ|אותו דבר/.test(t)) {
        if (q.svg) {
          ws = []; i = -1; stexts(q.svg).forEach(function (l) { l.words.forEach(function (x) { if (x.any && i < 0) i = ws.length; ws.push(x.w); }); });
          return i >= 0 ? ['hebcloze', { sent: ws.join(' '), wi: i, opts: o }] : null;
        }
        sv = sentsOfSay(q, [1, 2]);
        if (q.fmt === 'tf') { ws = text.split('(')[0].split('=').map(trim); return ws.length === 2 ? syn(q, sv, ws, function (m) { return [key(m) === key(ws[0]) ? ws[1] : ws[0]]; }) : null; }
        return syn(q, sv, [toks(text).pop().replace(/[?]/g, '')], function () { return o; });
      }
      if (/מה פרוש הבטוי/.test(t) && q.fmt === 'choice' && b && big(q, 1) && key(big(q, 1)) !== key(q.answer)) return ['hebcloze', { sent: b, foot: big(q, 1) }]; // not what the words say one by one
      return null;
    }
    if (tile === 'roots') {
      sv = stexts(pic(q, 0));
      if (/שיכת למשפחה|מאותה משפחה/.test(t)) {
        w = sv.filter(function (x) { return x.words[0] && x.words[0].hi.length; })[0]; if (!w) return null;
        g = lets(w.words[0].w); r = w.words[0].hi.map(function (i) { return b0(g[i]); });
        if (q.fmt !== 'tf') return fam(q, r, {}, /לא שיכת/.test(t) ? 'odd' : 'one');
        rows = text.split('(')[0].split('·').map(trim).filter(Boolean).map(function (x) { return { w: x, hi: rootIn(x, r) }; });
        return rows.length === 2 && (!!rows[0].hi && !!rows[1].hi) === (q.answer === 'yes') ? ['hebwords', { rows: rows, mode: 'lit' }] : null;
      }
      if (/מה השרש של|^השרש של/.test(t)) { // the word and other words of its family: which letters come back in all of them?
        fm = []; q.ex.steps.forEach(function (s, i) { if (i > 0 && pic(q, i)) fm = stexts(pic(q, i)).map(function (x) { return x.s; }); });
        return sv.length && fm.length ? ['hebwords', { rows: [sv[0].s].concat(fm).slice(0, 3).map(function (x) { return { w: x }; }), mode: 'plain' }] : null;
      }
      if (/מהשרש|מסתתר השרש/.test(t)) { r = rootText(text); return r ? fam(q, rootOf(r), { root: r }, 'one') : null; }
      return null;
    }
    if (tile === 'gram') {
      if (/באיזה זמן/.test(t)) { w = null; q.ex.steps.forEach(function (s, i) { if (i > 0 && pic(q, i)) w = pic(q, i); }); return w ? ['film', { frames: [{ svg: w }] }] : null; } // one verb in the past and in the future
      if (/היא הפעל/.test(t)) return null;
      if (b && key(q.answer) && key(b).indexOf(key(q.answer)) >= 0) b = null;                                   // the step that already says the answer
      if (/___/.test(t)) {
        w = text.indexOf('? ') >= 0 ? trim(text.slice(text.indexOf('? ') + 2)) : text;
        sv = stexts(pic(q, 0)); r = []; sv.forEach(function (l) { l.words.forEach(function (x) { if (x.any) r.push(x.w); }); });
        return ['hebcloze', { sent: w, opts: o, note: b, pic: q.pic, pink: ix(toks(w), function (x) { return r.some(function (y) { return key(y) === key(x); }); }) }];
      }
      if (q.fmt === 'tf' && b) return ['hebcloze', { sent: /^כך אומרים:/.test(t) ? trim(text.split(':')[1]) : text, note: b }];
      return null;
    }
    if (tile === 'write') {
      if (/במלון/.test(t)) { rows = []; q.ex.steps.forEach(function (s, i) { var h = pic(q, i); if (h && (h.match(/<text/g) || []).length >= 20) rows.push({ svg: h }); }); return rows.length ? ['film', { frames: rows }] : null; }
      if (/סימן/.test(t) && q.svg) {
        w = stexts(q.svg).map(function (x) { return x.s; }).join(' ');
        g = ''; q.ex.steps.forEach(function (s, i) { if (pic(q, i)) g = stexts(pic(q, i)).map(function (x) { return x.s; }).join(' '); }); // the sentence as it should be written
        return ['hebend', { sent: w, sign: q.fmt === 'tf', q: isAsk(toks(w)[0]) && /\?["״]?$/.test(trim(g)) }];
      }
      if (/איך כותבים|אות חסרה/.test(t)) { // the family of the word is written with the same letter
        w = sayOf(q, 1); if (w.indexOf(':') < 0) return null;
        fm = w.slice(w.indexOf(':') + 1).split(',').map(function (x) { return trim(x.replace(/[.]/g, '')); }).filter(function (x) { return x && toks(x).length === 1; });
        g = gapTok(text).replace(/_/g, '□'); r = null;
        if (g) r = b0(lets(String(q.answer))[0] || '');
        else if (o.length === 2) { var la = lets(o[0]), lb = lets(o[1]); for (i = 0; i < la.length && i < lb.length; i++) if (b0(la[i]) !== b0(lb[i])) { r = b0(lets(String(q.answer))[i]); break; } }
        w = key(g ? g.replace(/□/, String(q.answer)) : q.answer);                          // the word itself is not a hint
        rows = fm.filter(function (x) { return key(x) !== w; }).slice(0, 3).map(function (x) { var ls = lets(x), hi = [], k; for (k = 0; k < ls.length && r; k++) if (b0(ls[k]) === r) { hi.push(k); break; } return { w: x, hi: hi }; });
        return rows.length ? ['hebwords', { rows: rows, mode: 'lit', gapw: g || null }] : null;
      }
      return null;
    }
    if (tile === 'read') {
      if (q.svg) return pic(q, 0) ? ['hebread', { base: q.svg, hi: /מתכונת/.test(t) ? pic(q, 0) : widen(pic(q, 0)) }] : null;
      if (/___/.test(t)) return ['hebcloze', { sent: text, opts: o }];
      return null;
    }
    return null;
  }

  // ---------- grade 4 ----------
  function g4(q, tile, t) {
    var o = (q.options || []).map(String), b = big(q, 0), text = String(q.text).replace(CTRL, ''), ws, w, r, rows, c, m, i, fm;
    if (tile === 'words') {
      if (/הפכים|ההפך/.test(t)) return null;                                                   // a word to know
      ws = toks(text); m = ix(ws, function (x) { return key(x) === 'פרוש'; })[0];
      if (m > 1 && key(ws[m - 1]) === 'מה') { // a sentence, and after it "what does the word / the saying ... mean?"
        c = ws.slice(m + 1); if (/^(המלה|הבטוי)$/.test(key(c[0]))) c.shift();
        c = c.map(function (x) { return x.replace(/[?]/g, ''); }).filter(Boolean); ws = ws.slice(0, m - 1); r = [];
        for (i = 0; i + c.length <= ws.length && !r.length; i++) if (c.every(function (x, k) { return key(x) === key(ws[i + k]); })) c.forEach(function (x, k) { r.push(i + k); });
        if (!r.length) return null;
        if (/=/.test(big(q, 1) || '')) return r.length === 1 ? ['hebcloze', { sent: ws.join(' '), wi: r[0], opts: o }] : ['hebcloze', { sent: ws.join(' '), pink: r }]; // every offered word is tried in its place
        w = big(q, 1); if (w && key(w) === key(q.answer)) w = null;
        return ['hebcloze', { sent: ws.join(' '), pink: r, foot: w }];                           // the saying inside its sentence (and what it does not mean)
      }
      if (/נרדפות|דומה במשמעותה/.test(t)) {
        fm = sentsOfSay(q, [1, 2]);
        if (q.fmt === 'tf') { ws = text.slice(text.indexOf(':') + 1).replace(/[.]/g, '').split(',').map(trim); return ws.length === 2 ? syn(q, fm, ws, function (x) { return [key(x) === key(ws[0]) ? ws[1] : ws[0]]; }) : null; }
        ws = toks(text); m = ix(ws, function (x) { return key(x) === 'למלה'; })[0];
        return m != null ? syn(q, fm, [ws.slice(m + 1).join(' ').replace(/[?]/g, '')], function () { return o; }) : null;
      }
      return null;
    }
    if (tile === 'root') {
      r = rootText(text);
      if (/אינה ממשפחת/.test(t)) return r ? fam(q, rootOf(r), { root: r }, 'odd') : null;
      if (/שיכת למשפחת/.test(t) && q.fmt !== 'tf') return r ? fam(q, rootOf(r), { root: r }, 'one') : null;
      if (/שיכת למשפחת/.test(t)) {
        if (!r) return null;
        w = toks(text)[1]; c = sayOf(q, 1); fm = c.indexOf(':') >= 0 ? c.slice(c.indexOf(':') + 1).split(',').map(function (x) { return trim(x.replace(/[.]/g, '')); }).filter(Boolean) : [];
        rows = fm.filter(function (x) { return key(x) !== key(w); }).slice(0, 3).concat([w]).map(function (x) { return { w: x, hi: rootIn(x, rootOf(r)) }; });
        return rows.slice(0, -1).every(function (x) { return x.hi; }) && !!rows[rows.length - 1].hi === (q.answer === 'yes') ? ['hebwords', { root: r, rows: rows, mode: 'lit' }] : null;
      }
      if (/מה מתאים\?/.test(t)) return ['hebcloze', { sent: trim(text.split('?')[1]), opts: o, note: b && key(b).indexOf(key(q.answer)) < 0 ? b : null }];
      if (/מאיזה פעל בא השם/.test(t)) {
        w = toks(text).pop().replace(/[?]/g, ''); if (!b) return null;
        return fam(q, rootOf(b), { head: { w: w, hi: rootIn(w, rootOf(b)) || [] } }, 'one');
      }
      if (r && /□/.test(t)) {
        if (/^[\s\S]*←/.test(b || '')) { // when? who? and then every form is tried
          ws = toks(text); c = toks(b.split('←')[0]); w = toks(big(q, 1) || '');
          return ['hebcloze', { sent: text, opts: o, blue: ix(ws, function (x) { return c.some(function (y) { return key(y) === key(x); }); }), pink: ix(ws, function (x) { return w.some(function (y) { return key(y) === key(x); }); }) }];
        }
        return fam(q, rootOf(r), { root: r }, 'any');
      }
      return null;
    }
    if (tile === 'sent') {
      if (/למי הכונה|למה הכונה|מתכונים/.test(t)) {
        c = cut(text); if (!c) return null;
        ws = toks(c.pass); w = (toks(c.ask).filter(function (x) { return HEB.test(x); }).pop() || '').replace(/[?]/g, '');
        r = ix(ws, function (x) { return key(x) === key(w); }).slice(0, 1);
        return r.length ? ['hebcloze', { sent: c.pass, pink: r, blue: ix(ws, function (x, k) { return o.some(function (y) { return toks(y).some(function (z) { return same(z, x); }); }) && key(x) !== key(w); }), seq: true }] : null;
      }
      if (/□/.test(t) && o.every(function (x) { return !HEB.test(x); })) return ['hebend', { sent: text, q: isAsk(toks(text)[0]) && /\?/.test(String(q.answer)) }]; // "what a beauty!" opens with a question word too
      if (/□/.test(t)) return ['hebcloze', { sent: text, opts: o }];
      return null;
    }
    if (tile === 'spell') {
      if (/במלון/.test(t)) { rows = []; q.ex.steps.forEach(function (s, i) { var h = pic(q, i); if (h && (h.match(/<text/g) || []).length >= 20) rows.push({ svg: h }); }); return rows.length ? ['film', { frames: rows }] : null; }
      if (/□/.test(t)) return ['hebcloze', { sent: text, opts: o }];
      return null;
    }
    if (tile === 'read') {
      c = cut(text); if (!c) return null;
      ws = toks(c.pass);
      var ans = toks(String(q.answer));
      if (/לא כתובה/.test(bare(sayOf(q, 0)))) { // the answer is between the lines: the hints of the passage light up
        w = q.ex.steps.length >= 3 ? big(q, 1) : null; if (!w || key(w) === key(q.answer)) return null;
        m = toks(w.replace(/,/g, ' '));
        r = ix(ws, function (x) { return key(x).length >= 2 && m.some(function (y) { return key(y) === key(x); }); });
        return r.length ? ['hebcloze', { sent: c.pass, pink: r }] : ['hebcloze', { sent: c.pass, foot: w }];
      }
      m = toks(c.ask).filter(function (x) { return key(x).length >= 3 && !isAsk(x); });          // the words of the question are found in the passage: there to read again
      r = ix(ws, function (x) { return m.some(function (y) { return same(y, x); }) && !ans.some(function (y) { return same(y, x); }); });
      return r.length ? ['hebcloze', { sent: c.pass, pink: r }] : null;
    }
    return null;
  }

  // ---------- the gifted practice of grade 2: numbers ----------
  function uniq(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
  function via(a, c) { var ten = Math.floor(a / 10) * 10 + 10; return ten > a && ten < c ? [a, ten, c] : [a, c]; }
  function gift(q) {
    var id = q.topic, bigs = [], ans = String(q.answer).replace(/,/g, ''), t = trim(bare(q.text).replace(/,/g, '')), m, p = null, a, b, c, i, n, pts;
    q.ex.steps.forEach(function (s) { if (s.m && s.m.t === 'big' && s.m.text) bigs.push({ big: trim(s.m.text), ltr: true }); });
    if (id === 'gifttri') return bigs.length >= 3 ? ['film', { frames: bigs.slice(0, 2) }] : null; // the exercise, and one digit that is tried and does not fit
    if (id === 'giftmiss' && (m = /^(□|\d+) ([+−×]) (□|\d+) = (□|\d+)$/.exec(t))) {
      a = +m[1]; b = +m[3]; c = +m[4];
      if (m[4] === '□') p = m[2] === '+' ? ['hops', { pts: uniq([a, a + b - b % 10, a + b]), ask: 'end' }] : m[2] === '−' ? ['hops', { pts: uniq([a, a - b + b % 10, a - b]), ask: 'end' }] : a <= 10 && b <= 10 ? ['arr', { r: a, c: b }] : null;
      else if (m[2] === '×') { n = m[1] === '□' ? b : a; pts = []; if (n > 0 && c % n === 0 && c / n <= 12) { for (i = 0; i <= c; i += n) pts.push(i); p = ['hops', { pts: pts, ask: 'count' }]; } }
      else if (m[2] === '+') { n = m[1] === '□' ? b : a; if (c > n) p = ['hops', { pts: via(n, c), ask: 'dist' }]; }
      else if (m[1] === '□') p = ['hops', { pts: via(c, c + b), ask: 'end', back: true }];
      else if (a > c) p = ['hops', { pts: [a, c], ask: 'dist' }];
      if (p && T.run(p[0], p[1])) return p;
    }
    if (!bigs.length) return null;
    // the calculations of the steps, up to the one whose result is the answer: that result stays open
    var out = [], re = new RegExp('=\\s*' + ans + '\\s*$'), re2 = new RegExp('(^|[^0-9])' + ans + '(?![0-9])'), s;
    for (i = 0; i < bigs.length; i++) {
      s = bigs[i].big.replace(/,/g, '');
      if (re.test(s)) { out.push({ big: bigs[i].big.replace(/=[^=]*$/, '= ?'), ltr: true }); return ['film', { frames: out }]; }
      out.push(bigs[i]);
    }
    s = out[out.length - 1];
    if (re2.test(s.big)) out[out.length - 1] = { big: s.big.replace(re2, '$1?'), ltr: true };
    return out.some(function (x) { return re2.test(x.big); }) ? null : ['film', { frames: out }];
  }

  // Every exercise of Hebrew is answered here: a scene, or 'skip' (the window of steps) when there is no honest hint without sentences.
  T.ext(function (q) {
    var id = String(q.topic || ''), m = /^heb([1-4])([a-z]+)$/.exec(id), p = null, t;
    if (!q.pack || q.fmt === 'order' || q.fmt === 'pairs' || !(m || /^gift(miss|word|tri)$/.test(id))) return null;
    try {
      if (!m) p = gift(q);
      else { t = bare(q.text || ''); p = [g1, g2, g3, g4][+m[1] - 1](q, m[2], t); }
      if (p && !T.run(p[0], p[1])) p = null;
    } catch (e) { p = null; }
    return p || ['skip', {}];
  });
})();
