// "Show me" (see core.js and film.js): the scenes and the scene choosers of English in grades 1, 3 and 4 (grade 2 keeps 'hear' of more.js).
// English is shown by sight and SOUND: the device reads English aloud (S.say), so a scene can name pictures, read written words, say the
// name of a letter or chant a row (the alphabet, the numbers, the days). No scene explains in words and none writes or says the answer alone:
// the child still has to listen, compare or read.
//
// The scenes (all pure: fn(p) -> scene):
//   each    {head, cards, pair, together, noText}  a row of picture cards; every card lights while its name is said. head: what stands over
//           the row ({say} a speaker that says the heard word, {pic}, {tile} a letter, {word} a written word that is read letter by letter)
//   keys    the same row, as "key words": every offered letter or pair of letters with a known word that has its sound (b: ball)
//   gloss   the same row, as the small words of a sentence in pictures (in / on, big / small); head {sentence}: read aloud word by word
//   read    a written sentence read aloud word by word
//   spot    {head, opts, hi, sayOpts}  the offered written words one under the other; the letters in which they differ light up
//   names   {given, opts | other}      a letter and the offered letters: the NAME of every letter is said
//   abc     {items}                    the alphabet is chanted up to the place that is asked for
//   count   {say, nums}                a row of numbers, each one said (counting in English)
//   teens   {say, d}                   six, sixteen, sixty: how "teen" and "ty" sound and look
//   week    {i, after}                 the days chanted up to the asked one
//   clock   {svg, h, half, say}        the long hand: up is "o'clock", down is "half past"
//   opp     {say, a, b}                opposites as two pictures
//   qword   {say, key, icons}          the question word of a question and what it asks about
//   tale    {q, s, key, icons}         a short story: the sentence in which the answer is
//   compare {anchors, words, say, pic} two known words that are read aloud, then the word of the exercise (kit / kite; book / zoo)
//   flash   {say, word}                a word that is learnt by sight is shown for a moment, like a photo, and goes
//   clap    {pic, say, n}              syllables: say the word and clap
//   listen  {say, pic}                 grade 1 (no letters at all): hear it again and see what it is
(function () {
  'use strict';
  var T = window.TrollShow; if (!T) return;
  var K = T.K, C = K.C, n1 = K.n1;
  var EF = ' font-family="\'Segoe UI Emoji\',\'Apple Color Emoji\',\'Noto Color Emoji\',sans-serif"';
  var HEB = /[֐-׿יִ-ﭏ]/, ENG = /^[A-Za-z0-9 ,.'’!?\-]+$/, RED = '#e53935', TB = '#ffe0ee', TA = '#d9ecff';
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function ok(s) { return !!s && ENG.test(s); }
  // how long a spoken text takes (seconds of the scene; the page plays 1.35 times slower)
  function gapOf(s) { return n1(0.95 + 0.42 * String(s).split(/[\s,]+/).filter(Boolean).length); }

  // ---------- text ----------
  // the width of a text in the round bold font of the game (an estimate; a text that must not be wider gets textLength)
  function tw(s, fs) {
    var w = 0, i, c;
    for (i = 0; i < s.length; i++) { c = s.charAt(i); w += "iljI'.,!| ".indexOf(c) >= 0 ? 0.36 : 'tfr'.indexOf(c) >= 0 ? 0.48 : 'mwMW'.indexOf(c) >= 0 ? 1 : /[A-Z0-9?]/.test(c) ? 0.76 : 0.67; }
    return w * fs;
  }
  // a word in the middle of (x, y), as large as fits into mw (never smaller than 16); hi = [from, to): letters in pink
  function wordT(x, y, s, max, mw, hi, fill, hiFill) {
    s = String(s);
    var fs = Math.max(16, Math.min(max, Math.floor(max * mw / tw(s, max)))), tight = tw(s, fs) > mw, inner = esc(s);
    if (hi && hi[1] > hi[0]) inner = esc(s.slice(0, hi[0])) + '<tspan fill="' + (hiFill || C.b) + '">' + esc(s.slice(hi[0], hi[1])) + '</tspan>' + esc(s.slice(hi[1]));
    return K.txt(x, y, inner, fs, fill || C.ink, tight ? { more: ' textLength="' + n1(mw) + '" lengthAdjust="spacingAndGlyphs"' } : null);
  }
  // a sentence in lines around (cx, cy): every word is a text of its own, so a word can hop when it is read (times[i]) and take a colour (keys)
  function sentence(text, cx, cy, fs, maxW, keys, times) {
    var ws = String(text).split(' ').filter(Boolean), sp = fs * 0.32, lines = [[]], w = 0, i, o = '', k = 0;
    ws.forEach(function (x) { var ww = tw(x, fs); if (w && w + sp + ww > maxW) { lines.push([]); w = 0; } lines[lines.length - 1].push({ s: x, w: ww }); w += (w ? sp : 0) + ww; });
    lines.forEach(function (ln, li) {
      var tot = -sp, x, y = cy + (li - (lines.length - 1) / 2) * fs * 1.32;
      ln.forEach(function (q) { tot += q.w + sp; });
      x = cx - tot / 2;
      ln.forEach(function (q) {
        var key = keys && keys.indexOf(q.s.toLowerCase().replace(/[^a-z']/g, '')) >= 0;
        var el = K.txt(x + q.w / 2, y, esc(q.s), fs, key ? C.b : C.ink, q.s.length > 1 ? { more: ' textLength="' + n1(q.w) + '"' } : null);
        o += times ? K.at(times[k], 'hop', el, 0.34, '--hy:-6px;') : el;
        x += q.w + sp; k++;
      });
    });
    return { s: o, n: ws.length, lines: lines.length, h: lines.length * fs * 1.32 };
  }
  function fitSentence(text, cx, cy, maxW, maxLines, keys, times, sizes) {
    var i, r;
    for (i = 0; i < sizes.length; i++) { r = sentence(text, cx, cy, sizes[i], maxW, keys, times); if (r.lines <= maxLines) return r; }
    return null;
  }

  // ---------- pictures ----------
  function glyphs(s) { s = String(s).replace(/ /g, ''); return /‍/.test(s) ? [s] : (s.match(/(?:[\uD800-\uDBFF][\uDC00-\uDFFF]|[^\uD800-\uDFFF])️?/g) || []); }
  // a picture in the middle of (cx, cy) inside mw x mh: svg markup, an emoji (also inside the span of an answer button), a row of emoji, a number
  function pic(src, cx, cy, mw, mh) {
    src = String(src == null ? '' : src);
    var m = /^\s*<svg\b([^>]*)>([\s\S]*)<\/svg>\s*$/.exec(src), vb, b, k, o = '', r;
    if (m) {
      vb = /viewBox="([-\d.\s,]+)"/.exec(m[1]); if (!vb) return '';
      b = vb[1].trim().split(/[\s,]+/).map(Number); if (b.length !== 4 || !(b[2] > 0) || !(b[3] > 0)) return '';
      k = Math.min(mw / b[2], mh / b[3]);
      return '<svg x="' + n1(cx - b[2] * k / 2) + '" y="' + n1(cy - b[3] * k / 2) + '" width="' + n1(b[2] * k) + '" height="' + n1(b[3] * k) + '" viewBox="' + b.join(' ') + '">' + m[2] + '</svg>';
    }
    m = /<span class="em">([^<]*)<\/span>/.exec(src); if (m) src = m[1];
    if (!src || HEB.test(src) || /[<>&]/.test(src)) return '';
    if (/^[\d ]+$/.test(src)) return K.txt(cx, cy, src, Math.floor(Math.min(mh * 0.7, mw / (src.length * 0.66))), C.ink);
    var g = glyphs(src), n = g.length, per = n > 5 ? Math.ceil(n / 2) : n, rows = Math.ceil(n / per), fs = Math.floor(Math.min(mh / (rows * 1.3), mw / (per * 1.34)));
    for (r = 0; r < rows; r++) o += K.txt(cx, cy + (r - (rows - 1) / 2) * fs * 1.3, g.slice(r * per, (r + 1) * per).join(''), fs, C.ink, { w: 400, more: EF });
    return o;
  }
  function speaker(x, y, k) {
    return '<g transform="translate(' + n1(x) + ',' + n1(y) + ') scale(' + k + ')"><path d="M-14,-6 H-6 L5,-15 V15 L-6,6 H-14 Z" fill="' + C.a + '" stroke="' + C.ink + '" stroke-width="2" stroke-linejoin="round"/></g>';
  }
  function waves(x, y, k, t) {
    var o = '';
    ['M11,-7 Q16,0 11,7', 'M17,-12 Q25,0 17,12', 'M23,-17 Q34,0 23,17'].forEach(function (d, i) {
      o += K.at(t + i * 0.15, 'pop', '<g transform="translate(' + n1(x) + ',' + n1(y) + ') scale(' + k + ')"><path d="' + d + '" fill="none" stroke="' + C.b + '" stroke-width="2.6" stroke-linecap="round"/></g>', 0.25);
    });
    return K.at(t + 1.2, 'out', o, 0.3);
  }
  // a golden frame that is there from t for d seconds: "this one now"
  function light(t, d, x, y, w, h, rx) { return K.at(t + d, 'out', K.at(t, 'fade', K.rect(x, y, w, h, 'none', rx || 12, C.g, 4.5), 0.18), 0.25); }
  function hops(inner, times, hy) { times.forEach(function (t) { inner = K.at(t, 'hop', inner, 0.42, '--hy:' + (hy || -7) + 'px;'); }); return inner; }
  function plate(x, y, w, h, fill) { return K.rect(x, y, w, h, fill || C.white, 12, C.ink, 1.5); }

  // ---------- a head and a row of cards ----------
  // the pieces of the head stand in a row around the middle; returns the things that later parts need
  function head(S, H, HY, hopT) {
    var ps = [], tot = -10, x, R = { spk: null, letters: null };
    if ((H.say || H.spk) && !H.sentence && !H.quiet) ps.push({ k: 'spk', w: 64 });
    if (H.tile) ps.push({ k: 'tile', w: Math.max(62, tw(H.tile, 34) + 26) });
    if (H.pic) ps.push({ k: 'pic', w: H.quiet ? 68 : 62 });
    if (H.svg) ps.push({ k: 'svg', w: 130 });
    if (H.word) ps.push({ k: 'word', w: H.word.length * 34 });
    ps.forEach(function (q) { tot += q.w + 10; });
    x = 160 - tot / 2;
    for (var i = 0; i < ps.length; i++) {
      var q = ps[i], cx = x + q.w / 2, s = '', j;
      if (q.k === 'spk') { R.spk = [x + 20, HY, 1.3]; s = speaker(x + 20, HY, 1.3); }
      else if (q.k === 'tile') s = plate(x, HY - 30, q.w, 60, C.white) + K.txt(cx, HY + 1, esc(H.tile), 34, C.a);
      else if (q.k === 'pic') { s = pic(H.pic, cx, HY, H.quiet ? 50 : 60, H.quiet ? 48 : 58); if (!s) return null; s = (H.quiet ? plate(cx - 34, HY - 31, 68, 62) : '') + hops(s, hopT || []); }
      else if (q.k === 'svg') { s = pic(H.svg, cx, HY, 130, 60); if (!s) return null; }
      else { R.letters = []; for (j = 0; j < H.word.length; j++) R.letters.push([x + 17 + j * 34, HY, H.word.charAt(j)]); }
      if (s) S.addAt(0.3 + i * 0.12, 'pop', s, 0.35);
      x += q.w + 10;
    }
    return R;
  }
  function cardBody(c, x, y, w, h, noText) {
    var cx = x + w / 2, top = y + 7, bot = y + h - 7, o = '', P;
    if (c.label) { o += K.txt(cx, top + 15, esc(c.label), 26, C.b); top += 32; }
    if (c.word && !noText) { o += wordT(cx, bot - 11, c.word, 18, w - 10, c.hi); bot -= 25; }
    if (c.pic) { P = pic(c.pic, cx, (top + bot) / 2, w - 14, bot - top - 2); if (!P) return null; o += P; }
    return o;
  }
  function build(p) {
    var S = new K.Scene(), H = p.head || {}, cs = p.cards || [], n = cs.length, i, t, said, R;
    if (n > 4 || (H.say && !ok(H.say)) || cs.some(function (c) { return c.say && !ok(c.say); })) return null;
    var HY = n ? 41 : 76, gap = 6, cw = n ? Math.min(100, (304 - (n - 1) * gap) / n) : 0, x0 = (320 - (n * cw + (n - 1) * gap)) / 2, cy = 82, ch = 104;
    var lit = cs.map(function () { return []; }), headT = [], speak = [], bodies = [], dur = [], wt = null, sen = null;
    // the timeline first (the moments), the parts after it
    S.wait(0.7);
    if (H.word) { t = S.t; S.wait(H.word.length * 0.45 + 0.5); }
    if (H.sentence) {
      wt = []; for (i = 0; i < H.sentence.split(' ').filter(Boolean).length; i++) wt.push(n1(S.t + 0.25 + i * 0.42));
      if (H.say) S.say(H.say);
      S.wait(Math.max(gapOf(H.sentence), wt.length * 0.42 + 0.8));
    } else if (H.say && !p.pair) { speak.push(S.t); S.say(H.say); headT.push(S.t); S.wait(gapOf(H.say)); }
    if (!H.say && !H.sentence && !H.tile && !H.word && !H.pic && n) H = { spk: true };
    cs.forEach(function (c, i) {
      said = c.say ? (p.pair ? H.say + ', ' + c.say : c.say) : '';
      lit[i].push(S.t); if (p.pair) headT.push(S.t); if (H.spk) speak.push(S.t);
      if (said) S.say(said); S.tick();
      dur.push(said ? gapOf(said) : 0.9); S.wait(dur[i]);
    });
    if (p.together && n) {
      said = cs.map(function (c) { return c.say; }).join(', '); S.wait(0.3); S.say(said);
      if (H.spk) speak.push(S.t);
      cs.forEach(function (c, i) { lit[i].push(n1(S.t + i * 0.75)); });
      S.wait(Math.max(gapOf(said), n * 0.75 + 0.6));
    }
    if (H.say && !H.sentence && !p.pair && n && S.t < 12.5) { speak.push(S.t); S.say(H.say); headT.push(S.t); S.wait(gapOf(H.say)); }
    // the parts
    if (H.sentence) { sen = fitSentence(H.sentence, 160, HY, 300, n ? 2 : 3, null, wt, n ? [22, 19, 17, 16] : [26, 22, 19, 16]); if (!sen) return null; S.addAt(0.3, 'fade', sen.s, 0.4); }
    else { R = head(S, H, HY, headT); if (!R) return null; }
    if (R && R.spk) speak.forEach(function (ts) { S.raw(waves(R.spk[0], R.spk[1], R.spk[2], ts)); });
    if (R && R.letters) R.letters.forEach(function (L, j) { // the written word is read letter by letter, from left to right
      S.addAt(0.3, 'fade', K.at(t + j * 0.45, 'hop', K.txt(L[0], L[1], esc(L[2]), 44, 'aeiou'.indexOf(L[2]) >= 0 ? RED : C.ink), 0.4, '--hy:-9px;'), 0.4);
      S.raw(K.at(t + j * 0.45 + 0.42, 'out', K.at(t + j * 0.45, 'pop', K.circle(L[0], L[1] + 27, 4, C.g, C.ink, 1.2), 0.2), 0.2)); S.ticks.push(n1(t + j * 0.45));
    });
    for (i = 0; i < n; i++) {
      var x = x0 + i * (cw + gap), b = cardBody(cs[i], x, cy, cw, ch, p.noText); if (b == null) return null;
      S.addAt(0.3 + i * 0.1, 'fade', plate(x, cy, cw, ch) + hops(b, lit[i]), 0.4);
      lit[i].forEach(function (ts, r) { S.raw(light(ts, r ? 0.6 : dur[i] - 0.2, x, cy, cw, ch)); });
    }
    S.add('pulse', K.ask(160, n ? 211 : sen ? Math.min(205, HY + sen.h / 2 + 40) : 150, 13), 0.5);
    return S.done(0.8);
  }
  T.reg('each', build); T.reg('keys', build); T.reg('gloss', build); T.reg('read', build);

  // ---------- the written answers one under the other ----------
  T.reg('spot', function (p) {
    var S = new K.Scene(), H = p.head || {}, o = (p.opts || []).map(String), n = o.length, i, j, L = 0, cols = [], R, speak = [];
    if (!n || n > 4 || o.some(function (w) { return !ok(w); }) || (H.say && !ok(H.say))) return null;
    o.forEach(function (w) { L = Math.max(L, w.length); });
    var fs = Math.max(16, Math.min(n > 3 ? 23 : 27, Math.floor(262 / (L * 0.74)))), sx = fs * 0.74, rh = n > 3 ? 29 : 34, y0 = n > 3 ? 88 : 130 - (n - 1) * rh / 2 - (n === 1 ? 6 : 0), xl = 160 - (L - 1) * sx / 2;
    // words of different lengths that end alike (chick, kick, thick) are set flush right, so that the letters that differ stand in one column
    var pre = 0, suf = 0, sh = Math.min.apply(null, o.map(function (w) { return w.length; })), off, plainRows = p.hi !== 'diff';
    while (pre < sh && o.every(function (w) { return w.charAt(pre) === o[0].charAt(pre); })) pre++;
    while (suf < sh && o.every(function (w) { return w.charAt(w.length - 1 - suf) === o[0].charAt(o[0].length - 1 - suf); })) suf++;
    off = o.map(function (w) { return suf > pre ? L - w.length : 0; });
    function ch(i, j) { return o[i].charAt(j - off[i]); }
    if (p.hi === 'diff') {
      for (j = 0; j < L; j++) if (o.some(function (w, i) { return ch(i, j) !== ch(0, j); })) cols.push(j);
      if (cols.length > L / 2) { cols = [0]; plainRows = true; off = o.map(function () { return 0; }); } // words that have little in common: read from the first letter
    } else if (p.hi === 'first') cols = [0];
    R = head(S, H, 41); if (!R) return null;
    var rowT = o.map(function () { return []; }), tH = null, fx = xl - sx / 2 - 10, fw = L * sx + 20, dur = [];
    S.wait(0.8);
    if (H.say) { speak.push(S.t); S.say(H.say); S.wait(gapOf(H.say)); }
    if (cols.length && n > 1) { tH = S.t; S.tick(); S.wait(1.4); }
    if (p.sayOpts) o.forEach(function (w, i) { rowT[i].push(S.t); S.say(w); S.tick(); dur.push(gapOf(w)); S.wait(dur[i]); });
    if (H.say && S.t < 13) { speak.push(S.t); S.say(H.say); S.wait(gapOf(H.say)); }
    if (R.spk) speak.forEach(function (ts) { S.raw(waves(R.spk[0], R.spk[1], R.spk[2], ts)); });
    var wmax = Math.max.apply(null, o.map(function (w) { return tw(w, fs); })), px = 160 - wmax / 2;
    if (plainRows) { fx = px - 12; fw = wmax + 24; }
    if (tH != null && !plainRows) cols.forEach(function (j) { S.addAt(tH, 'fade', K.rect(xl + j * sx - sx / 2 + 1, y0 - fs * 0.72, sx - 2, (n - 1) * rh + fs * 1.44, TB, 7, 'none', 0), 0.4); });
    o.forEach(function (w, i) {
      var row = '', y = y0 + i * rh;
      if (plainRows) { // whole words, written as usual from one left edge; the first letter takes the colour
        row = K.txt(px, y, esc(w), fs, C.ink, { anchor: 'start' });
        if (tH != null) row += K.at(tH, 'fade', K.txt(px, y, '<tspan fill="' + C.b + '">' + esc(w.charAt(0)) + '</tspan><tspan fill="none">' + esc(w.slice(1)) + '</tspan>', fs, C.ink, { anchor: 'start' }), 0.4);
      } else for (j = 0; j < w.length; j++) {
        if (w.charAt(j) === ' ') continue;
        row += K.txt(xl + (j + off[i]) * sx, y, esc(w.charAt(j)), fs, C.ink);
        if (tH != null && cols.indexOf(j + off[i]) >= 0) row += K.at(tH, 'fade', K.txt(xl + (j + off[i]) * sx, y, esc(w.charAt(j)), fs, C.b), 0.4);
      }
      S.addAt(0.4 + i * 0.12, 'fade', hops(row, rowT[i], -4), 0.35);
      rowT[i].forEach(function (ts) { S.raw(light(ts, dur[i] - 0.2, fx, y - rh / 2 + 1, fw, rh - 2, 9)); });
    });
    S.add('pulse', K.ask(160, Math.min(212, y0 + (n - 1) * rh + 48), 12), 0.5);
    return S.done(0.8);
  });

  // ---------- letters ----------
  function letterName(l) { return String(l).toUpperCase(); }
  T.reg('names', function (p) {
    var S = new K.Scene(), g = String(p.given || ''), o = (p.opts || []).map(String), n = o.length, i, x, t;
    if (!/^[A-Za-z]$/.test(g)) return null;
    function tile(cx, cy, s, c, size, fs, times, d) {
      var b = plate(cx - size / 2, cy - size / 2, size, size) + hops(K.txt(cx, cy + 1, s, fs, c), times, -6), fr = '';
      times.forEach(function (ts) { fr += light(ts, d, cx - size / 2, cy - size / 2, size, size, 12); });
      return [b, fr];
    }
    if (p.other != null) { // two letters side by side: the name of each
      if (!/^[A-Za-z]$/.test(p.other)) return null;
      var ta = [], tb = [];
      S.wait(0.7);
      for (i = 0; i < 2; i++) { ta.push(S.t); S.say(letterName(g)); S.tick(); S.wait(1.35); tb.push(S.t); S.say(letterName(p.other)); S.tick(); S.wait(1.5); }
      t = tile(98, 92, g, C.a, 104, 70, ta, 1.1); S.addAt(0.3, 'pop', t[0], 0.4); S.raw(t[1]);
      t = tile(222, 92, p.other, C.ink, 104, 70, tb, 1.1); S.addAt(0.45, 'pop', t[0], 0.4); S.raw(t[1]);
      S.add('pulse', K.ask(160, 188, 14), 0.5);
      return S.done(0.8);
    }
    if (n < 2 || n > 4 || o.some(function (l) { return !/^[A-Za-z]$/.test(l); })) return null;
    var gt = [], ot = [], step = Math.min(72, 296 / n), size = Math.min(62, step - 8);
    S.wait(0.7); gt.push(S.t); S.say(letterName(g)); S.tick(); S.wait(1.6);
    o.forEach(function (l) { ot.push(S.t); S.say(letterName(l)); S.tick(); S.wait(1.35); });
    S.wait(0.2); gt.push(S.t); S.say(letterName(g)); S.wait(1.4);
    t = tile(160, 52, g, C.a, 84, 58, gt, 1.2); S.addAt(0.3, 'pop', t[0], 0.4); S.raw(t[1]);
    o.forEach(function (l, i) {
      x = 160 + (i - (n - 1) / 2) * step;
      t = tile(x, 146, l, C.ink, size, 40, [ot[i]], 1.15); S.addAt(0.4 + i * 0.1, 'pop', t[0], 0.35); S.raw(t[1]);
    });
    S.add('pulse', K.ask(160, 205, 13), 0.5);
    return S.done(0.8);
  });

  var ABC = 'abcdefghijklmnopqrstuvwxyz';
  // p.items: the three tiles of the exercise, '?' is the asked one. The alphabet is chanted from a few letters before, up to the "?".
  T.reg('abc', function (p) {
    var it = (p.items || []).map(String), qi = it.indexOf('?'), S = new K.Scene(), i;
    if (it.length !== 3 || qi < 0) return null;
    var known = it[qi === 0 ? 1 : 0], upper = known === known.toUpperCase(), A = upper ? ABC.toUpperCase() : ABC, ki = A.indexOf(known), ai = qi === 0 ? ki - 1 : ki + qi, row = [], from, to;
    if (ki < 0) return null;
    for (i = 0; i < 3; i++) if (i !== qi && it[i] !== A.charAt(ai - qi + i)) return null;
    if (ai < 0 || ai > 25) return null;
    from = Math.max(0, ai - 4); to = Math.min(25, ai + (2 - qi));
    for (i = from; i <= to; i++) row.push(i);
    var n = row.length, step = Math.min(46, 300 / n), w = step - 5, Y = 100, x0 = 160 - (n - 1) * step / 2;
    S.wait(0.5);
    row.forEach(function (li, k) {
      var x = x0 + k * step, given = it.indexOf(A.charAt(li)) >= 0, l = A.charAt(li), t = S.t;
      if (li < ai) {
        S.add('pop', plate(x - w / 2, Y - 27, w, 54, given ? TA : C.white) + K.txt(x, Y + 1, l, 30, C.ink), 0.3);
        S.raw(light(t, 0.75, x - w / 2, Y - 27, w, 54, 12)); S.say(letterName(l)); S.tick(); S.wait(0.95);
      } else if (li === ai) {
        S.add('pulse', K.rect(x - w / 2, Y - 27, w, 54, C.white, 12, C.g, 3.5) + K.ask(x, Y, 15), 0.45); S.wait(1.3);
      } else {
        S.add('pop', plate(x - w / 2, Y - 27, w, 54, TA) + K.txt(x, Y + 1, l, 30, C.ink), 0.3);
        if (ai === 0) { S.raw(light(t, 0.75, x - w / 2, Y - 27, w, 54, 12)); S.say(letterName(l)); S.wait(0.95); } else S.wait(0.35);
      }
    });
    // the arrows of the order, under the row
    S.addAt(0.3, 'fade', K.line(x0 - w / 2, Y + 44, x0 + (n - 1) * step + w / 2 - 4, Y + 44, C.dim, 3) + '<path d="M' + n1(x0 + (n - 1) * step + w / 2 - 9) + ',' + (Y + 38) + ' l8,6 l-8,6" fill="none" stroke="' + C.dim + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>', 0.4);
    return S.done(1);
  });

  // ---------- numbers ----------
  var NW = { 1: 'one', 2: 'two', 3: 'three', 4: 'four', 5: 'five', 6: 'six', 7: 'seven', 8: 'eight', 9: 'nine', 10: 'ten', 11: 'eleven', 12: 'twelve', 13: 'thirteen', 14: 'fourteen', 15: 'fifteen', 16: 'sixteen', 17: 'seventeen', 18: 'eighteen', 19: 'nineteen', 20: 'twenty', 30: 'thirty', 40: 'forty', 50: 'fifty', 60: 'sixty', 70: 'seventy', 80: 'eighty', 90: 'ninety', 100: 'one hundred' };
  T.reg('count', function (p) {
    var S = new K.Scene(), ns = p.nums || [], n = ns.length, i, sp = null, speak = [], ts = [], say = p.say || '';
    if (n < 2 || n > 6 || ns.some(function (x) { return !NW[x]; }) || (say && !ok(say))) return null;
    var step = Math.min(52, 304 / n), w = step - 6, Y = say ? 132 : 104, x0 = 160 - (n - 1) * step / 2;
    S.wait(0.7);
    if (say) { speak.push(S.t); S.say(say); S.wait(gapOf(say)); }
    ns.forEach(function (x) { ts.push(S.t); S.say(NW[x]); S.tick(); S.wait(gapOf(NW[x]) - 0.25); });
    if (say && S.t < 13) { S.wait(0.2); speak.push(S.t); S.say(say); S.wait(gapOf(say)); }
    if (say) { S.addAt(0.3, 'pop', speaker(150, 46, 1.6), 0.35); speak.forEach(function (t) { S.raw(waves(150, 46, 1.6, t)); }); }
    ns.forEach(function (x, i) {
      var cx = x0 + i * step;
      S.addAt(0.35 + i * 0.08, 'pop', plate(cx - w / 2, Y - 28, w, 56) + hops(K.txt(cx, Y + 1, String(x), String(x).length > 2 ? 20 : 26, C.ink), [ts[i]], -6), 0.3);
      S.raw(light(ts[i], gapOf(NW[x]) - 0.45, cx - w / 2, Y - 28, w, 56, 12));
    });
    S.add('pulse', K.ask(160, Y + 68, 13), 0.5);
    return S.done(0.8);
  });
  // d, d + 10, d x 10 (six, sixteen, sixty): what "teen" and "ty" at the end of a number word say
  T.reg('teens', function (p) {
    var S = new K.Scene(), d = p.d, rows = [d, d + 10, d * 10], say = p.say || '', speak = [], ts = [], i, Y0 = say ? 84 : 62;
    if ([4, 6, 7, 9].indexOf(d) < 0 || (say && !ok(say))) return null;
    S.wait(0.7);
    if (say) { speak.push(S.t); S.say(say); S.wait(gapOf(say)); }
    rows.forEach(function (x) { ts.push(S.t); S.say(NW[x]); S.tick(); S.wait(1.55); });
    if (say) { speak.push(S.t); S.say(say); S.wait(gapOf(say)); }
    if (say) { S.addAt(0.3, 'pop', speaker(150, 34, 1.4), 0.35); speak.forEach(function (t) { S.raw(waves(150, 34, 1.4, t)); }); }
    rows.forEach(function (x, i) {
      var y = Y0 + i * 42, w = NW[x], hi = i === 1 ? [w.length - 4, w.length] : i === 2 ? [w.length - 2, w.length] : null;
      S.addAt(0.35 + i * 0.1, 'fade', plate(52, y - 17, 64, 34) + K.txt(84, y + 1, String(x), 22, C.ink) + hops(wordT(206, y + 1, w, 24, 150, hi, C.ink, i === 1 ? C.a : C.b), [ts[i]], -5), 0.35);
      S.raw(light(ts[i], 1.3, 46, y - 20, 248, 40, 12));
    });
    S.add('pulse', K.ask(160, Y0 + 2 * 42 + (say ? 38 : 48), 12), 0.5);
    return S.done(0.8);
  });

  // ---------- the days of the week ----------
  var DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  T.reg('week', function (p) {
    var S = new K.Scene(), i = p.i, k, row, qi;
    if (!(i >= 0 && i < 7)) return null;
    if (p.after) { row = [i - 2, i - 1, i, null]; qi = 3; } else { row = [i - 3, i - 2, null, i]; qi = 2; }
    S.wait(0.5);
    row.forEach(function (d, k) {
      var y = 34 + k * 46, name = d == null ? '' : DAYS[(d + 7) % 7], t = S.t;
      if (d == null) { S.add('pulse', K.rect(70, y - 19, 180, 38, C.white, 12, C.g, 3.5) + K.ask(160, y, 13), 0.45); S.wait(1.3); return; }
      S.add('pop', plate(70, y - 19, 180, 38, d === i ? TA : C.white) + K.txt(160, y + 1, name, 21, C.ink), 0.3);
      S.raw(light(t, 0.95, 70, y - 19, 180, 38, 12)); S.say(name); S.tick(); S.wait(1.25);
    });
    S.addAt(0.3, 'fade', K.line(50, 20, 50, 180, C.dim, 3) + '<path d="M44,174 l6,8 l6,-8" fill="none" stroke="' + C.dim + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>', 0.4);
    return S.done(1);
  });

  // ---------- the clock ----------
  function mini(cx, cy, r, down) {
    return K.circle(cx, cy, r, C.white, C.ink, 2) + K.line(cx, cy, cx, cy + (down ? 1 : -1) * (r - 5), C.a, 3.5) + K.circle(cx, cy, 2.5, C.ink, 'none', 0) +
      K.circle(cx, cy - r + 4, 1.6, C.ink, 'none', 0) + K.circle(cx, cy + r - 4, 1.6, C.ink, 'none', 0) + K.circle(cx - r + 4, cy, 1.6, C.ink, 'none', 0) + K.circle(cx + r - 4, cy, 1.6, C.ink, 'none', 0);
  }
  T.reg('clock', function (p) {
    var S = new K.Scene(), say = p.say || '', big = p.svg ? pic(p.svg, 88, 100, 150, 150) : '', LAB = ["o'clock", 'half past'], ts = [], speak = [], i, a;
    if ((p.svg && !big) || (say && !ok(say)) || (!p.svg && !say)) return null;
    var M = p.svg ? [[240, 46, 26], [240, 136, 26]] : [[98, 112, 34], [222, 112, 34]];
    function num(k) { a = k * Math.PI / 6; return [88 + 52.5 * Math.sin(a), 100 - 52.5 * Math.cos(a)]; }
    S.wait(0.8);
    if (say) { speak.push(S.t); S.say(say); S.wait(gapOf(say)); }
    var tLong = S.t; if (p.svg) { S.tick(); S.wait(1.1); }
    LAB.forEach(function (w) { ts.push(S.t); S.say(w); S.tick(); S.wait(gapOf(w) + 0.15); });
    var tShort = S.t; if (p.svg && p.h) { S.tick(); S.wait(1.2); }
    if (say) { speak.push(S.t); S.say(say); S.wait(gapOf(say)); }
    if (p.svg) {
      S.addAt(0.3, 'pop', big, 0.4);
      a = num(p.half ? 6 : 12); S.addAt(tLong, 'pop', K.circle(a[0], a[1], 14, 'none', C.a, 3.5), 0.4);
      if (p.h) { a = num(p.h); S.addAt(tShort, 'pop', K.circle(a[0], a[1], 14, 'none', C.b, 3.5), 0.4); }
    } else { S.addAt(0.3, 'pop', speaker(150, 36, 1.5), 0.35); speak.forEach(function (t) { S.raw(waves(150, 36, 1.5, t)); }); }
    M.forEach(function (m, i) {
      var y2 = m[1] + m[2] + 16;
      S.addAt(0.4 + i * 0.15, 'fade', hops(mini(m[0], m[1], m[2], i === 1), [ts[i]], -5) + K.txt(m[0], y2, LAB[i], 17, C.ink), 0.35);
      S.raw(light(ts[i], gapOf(LAB[i]) - 0.1, m[0] - 48, m[1] - m[2] - 6, 96, m[2] * 2 + 34, 12));
    });
    S.add('pulse', K.ask(p.svg ? 88 : 160, p.svg ? 206 : 200, 12), 0.5);
    return S.done(0.8);
  });

  // ---------- opposites ----------
  T.reg('opp', function (p) {
    var S = new K.Scene(), a = pic(p.a, 82, 96, 92, 84), b = pic(p.b, 238, 96, 92, 84), t1, t2;
    if (!a || !b || !ok(p.say)) return null;
    S.add('pop', plate(30, 46, 104, 124) + a + wordT(82, 152, p.say, 20, 96), 0.4).wait(0.5);
    t1 = S.t; S.say(p.say).tick().wait(gapOf(p.say));
    S.add('draw', '<path pathLength="1" d="M142,104 H178" fill="none" stroke="' + C.ink + '" stroke-width="3.5" stroke-linecap="round"/>', 0.5);
    S.addAt(S.t + 0.3, 'pop', '<path d="M150,96 l-9,8 l9,8 M170,96 l9,8 l-9,8" fill="none" stroke="' + C.ink + '" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>', 0.3).wait(0.9);
    S.add('pop', plate(186, 46, 104, 124) + b, 0.4).tick().wait(1);
    S.add('pulse', K.ask(238, 152, 12), 0.5).wait(0.6);
    t2 = S.t; S.say(p.say).wait(gapOf(p.say) - 0.3);
    S.addAt(0.3, 'pop', speaker(28, 24, 1.05), 0.3); S.raw(waves(28, 24, 1.05, t1) + waves(28, 24, 1.05, t2));
    return S.done(0.8);
  });

  // ---------- questions ----------
  T.reg('qword', function (p) {
    var S = new K.Scene(), keys = String(p.key || '').toLowerCase().split(' '), sen = fitSentence(p.say, 172, 36, 248, 2, keys, null, [21, 19, 17, 16]), ic = pic(p.icons, 232, 126, 110, 62), t1, t2, t3;
    if (!sen || !ic || !ok(p.say) || !ok(p.key)) return null;
    S.add('fade', sen.s, 0.4).addAt(0.3, 'pop', speaker(24, 36, 1.05), 0.3).wait(0.5);
    t1 = S.t; S.say(p.say).wait(gapOf(p.say));
    t2 = S.t; S.add('pop', plate(18, 94, 284, 64, C.soft) + wordT(92, 127, p.key, 26, 128, null, C.b), 0.4).say(p.key).tick().wait(gapOf(p.key));
    S.add('pop', K.txt(166, 126, '=', 26, C.ink) + ic, 0.4).tick().wait(1.5);
    t3 = S.t; S.say(p.say).wait(gapOf(p.say) - 0.2);
    S.raw(waves(24, 36, 1.05, t1) + waves(24, 36, 1.05, t3));
    S.add('pulse', K.ask(160, 196, 13), 0.5);
    return S.done(0.8);
  });
  // a short story: the question, and the sentence of the story in which the answer is (read aloud; the child finds the words)
  T.reg('tale', function (p) {
    var S = new K.Scene(), keys = String(p.key || '').toLowerCase().split(' '), q = fitSentence(p.q, 160, 30, 296, 2, keys, null, [20, 18, 16]), n = String(p.s).split(' ').filter(Boolean).length, wt = [], i, s, ic, t0;
    if (!q || !ok(p.q) || !ok(p.s)) return null;
    S.add('fade', q.s, 0.4).wait(0.5); S.say(p.q).wait(gapOf(p.q));
    if (p.icons && (ic = pic(p.icons, 160, 72, 120, 30))) { S.add('pop', ic, 0.35).tick().wait(0.9); }
    t0 = S.t; for (i = 0; i < n; i++) wt.push(n1(t0 + 0.6 + i * 0.42));
    s = fitSentence(p.s, 160, 134, 276, 3, null, wt, [21, 19, 17, 16]); if (!s) return null;
    S.add('pop', K.rect(12, 134 - s.h / 2 - 12, 296, s.h + 24, C.soft, 12, C.ink, 1.5), 0.4).addAt(t0 + 0.15, 'fade', s.s, 0.4).tick();
    S.wait(0.35).say(p.s).wait(Math.max(gapOf(p.s), n * 0.42 + 1));
    S.add('pulse', K.ask(160, Math.min(214, 134 + s.h / 2 + 30), 12), 0.5);
    return S.done(0.8);
  });

  // ---------- two known words, then the word of the exercise ----------
  // p.anchors [{w, hi}] are read aloud one after the other; p.words [{w, hi}] are what the exercise shows or offers (not read); p.say is heard
  T.reg('compare', function (p) {
    var S = new K.Scene(), A = p.anchors || [], W = p.words || [], n = W.length, ts = [], speak = [], i, P = p.pic ? pic(p.pic, 52, 150, 58, 56) : '';
    if (A.length !== 2 || !n || n > 3 || !ok(p.say) || A.concat(W).some(function (x) { return !ok(x.w); }) || (p.pic && !P)) return null;
    var rh = n === 3 ? 29 : 38, fs = n === 3 ? 24 : n === 2 ? 28 : 32, yc = 150;
    S.wait(0.8); speak.push(S.t); S.say(p.say); S.wait(gapOf(p.say));
    A.forEach(function (a) { ts.push(S.t); S.say(a.w); S.tick(); S.wait(gapOf(a.w) + 0.15); });
    S.wait(0.2); speak.push(S.t); S.say(p.say); S.wait(gapOf(p.say));
    A.forEach(function (a, i) {
      var x = i ? 164 : 16;
      S.addAt(0.9 + i * 0.15, 'fade', plate(x, 12, 140, 56, C.soft) + hops(wordT(x + 70, 41, a.w, 28, 124, a.hi), [ts[i]], -5), 0.4);
      S.raw(light(ts[i], gapOf(a.w) - 0.1, x, 12, 140, 56, 12));
    });
    S.addAt(0.3, 'pop', (P ? hops(P, speak, -5) : speaker(40, yc, 1.4)), 0.35);
    if (!P) speak.forEach(function (t) { S.raw(waves(40, yc, 1.4, t)); });
    S.addAt(0.3, 'fade', K.line(12, 86, 308, 86, C.dim, 2.5, ' stroke-dasharray="2 7"'), 0.4);
    W.forEach(function (x, i) { S.addAt(0.4 + i * 0.1, 'fade', wordT(180, yc + (i - (n - 1) / 2) * rh + 1, x.w, fs, 150, x.hi), 0.35); });
    S.add('pulse', K.ask(286, yc, 13), 0.5);
    return S.done(0.8);
  });

  // ---------- a word that is learnt by sight: a photo in the head ----------
  T.reg('flash', function (p) {
    var S = new K.Scene(), w = String(p.word || ''), t1, t2;
    if (!ok(w) || !ok(p.say) || w.length > 12) return null;
    S.add('pop', K.txt(160, 30, '📷', 32, C.ink, { w: 400, more: EF }) + K.rect(50, 58, 220, 96, C.white, 12, C.ink, 2), 0.4).addAt(0.3, 'pop', speaker(26, 30, 1.05), 0.3).wait(0.7);
    t1 = S.t; S.say(p.say).tick();
    S.wait(2.6); t2 = S.t;
    S.raw(K.at(t2, 'out', K.at(t1, 'pop', wordT(160, 107, w, 50, 196), 0.35), 0.25));
    S.raw(K.at(t2 + 0.3, 'out', K.at(t2, 'fade', K.rect(50, 58, 220, 96, C.g, 12, C.ink, 2), 0.12), 0.35)); S.tick(); // the click of the camera
    S.wait(0.9).add('pulse', K.ask(160, 106, 15), 0.5).wait(0.5);
    S.raw(waves(26, 30, 1.05, t1) + waves(26, 30, 1.05, S.t)); S.say(p.say).wait(gapOf(p.say) - 0.3);
    return S.done(0.8);
  });

  // ---------- syllables ----------
  T.reg('clap', function (p) {
    var S = new K.Scene(), P = pic(p.pic, 186, 62, 90, 84), n = p.n, i, t1, t2, x;
    if (!P || !ok(p.say) || (n != null && !(n >= 1 && n <= 4))) return null;
    S.add('pop', speaker(84, 62, 1.7) + P, 0.4).wait(0.6);
    t1 = S.t; S.say(p.say).wait(gapOf(p.say) + 0.2);
    if (n == null) { // say it and clap: how many claps?
      S.add('pop', hops(K.txt(126, 152, '👏', 44, C.ink, { w: 400, more: EF }), [S.t + 0.9, S.t + 1.5], -9) + K.txt(170, 154, '×', 24, C.ink), 0.4).wait(0.5);
      S.add('pulse', K.ask(204, 153, 15), 0.5).wait(0.5);
      t2 = S.t; S.say(p.say).wait(gapOf(p.say));
    } else { // right or not: a clap for every syllable
      t2 = S.t; S.say(p.say); S.wait(0.2);
      for (i = 0; i < n; i++) { x = 160 + (i - (n - 1) / 2) * 60; S.add('pop', K.txt(x, 150, '👏', 40, C.ink, { w: 400, more: EF }), 0.3).tick().wait(0.62); }
      S.wait(0.5).add('pulse', K.ask(160, 204, 12), 0.5);
    }
    S.raw(waves(84, 62, 1.7, t1) + waves(84, 62, 1.7, t2));
    return S.done(0.8);
  });

  // ---------- grade 1: listening only, no letters anywhere ----------
  T.reg('listen', function (p) {
    var S = new K.Scene(), P = pic(p.pic, 226, 100, 136, 124), t1, t2;
    if (!P || !ok(p.say)) return null;
    S.add('pop', speaker(70, 100, 2), 0.35).wait(0.5);
    t1 = S.t; S.say(p.say).tick().wait(gapOf(p.say) + 0.2);
    S.add('pop', K.txt(142, 100, '=', 30, C.ink), 0.3).wait(0.3).add('pop', plate(154, 34, 144, 132) + P, 0.5).tick().wait(1.4);
    t2 = S.t; S.say(p.say).wait(gapOf(p.say));
    S.raw(waves(70, 100, 2, t1) + waves(70, 100, 2, t2));
    S.add('pulse', K.ask(160, 200, 12), 0.5);
    return S.done(0.8);
  });

  // =====================================================================================================
  // which scene plays for an exercise of English
  // =====================================================================================================
  // key words: a known word for the sound of a letter (two each: never the word of the exercise itself)
  var LKEY = { a: 'apple 🍎|ant 🐜', b: 'ball ⚽|bed 🛏️', c: 'cat 🐱|car 🚗', d: 'dog 🐶|duck 🦆', e: 'egg 🥚|elephant 🐘', f: 'fish 🐟|frog 🐸', g: 'girl 👧|gift 🎁', h: 'hat 🎩|hen 🐔', i: 'insect 🐞|igloo 🧊',
    j: 'juice 🧃|jet ✈️', k: 'king 🤴|key 🔑', l: 'lion 🦁|leg 🦵', m: 'milk 🥛|moon 🌙', n: 'nose 👃|nut 🥜', o: 'orange 🍊|octopus 🐙', p: 'pen 🖊️|pig 🐷', q: 'queen 👸|queen 👸', r: 'rabbit 🐰|rain 🌧️',
    s: 'sun ☀️|sock 🧦', t: 'tree 🌳|tiger 🐯', u: 'umbrella ☂️|up ⬆️', v: 'van 🚐|violin 🎻', w: 'window 🪟|watch ⌚', x: 'box 📦|fox 🦊', y: 'yellow 🟡|yo-yo 🪀', z: 'zebra 🦓|zoo 🦁' };
  var VKEY = { a: 'cat 🐱|bag 🎒', e: 'bed 🛏️|hen 🐔', i: 'pig 🐷|fish 🐟', o: 'dog 🐶|fox 🦊', u: 'sun ☀️|bus 🚌' }; // the short vowel in the middle of a word
  var PKEY = { sh: 'shoe 👟|sheep 🐑', ch: 'chair 🪑|cheese 🧀', th: 'three 3|bath 🛁', ph: 'phone 📱|elephant 🐘', ee: 'tree 🌳|bee 🐝', ea: 'eat 🍽️|sea 🌊', ay: 'play ⚽|day ☀️', ai: 'rain 🌧️|train 🚂',
    oa: 'boat ⛵|coat 🧥', oo: 'moon 🌙|zoo 🦁', ou: 'house 🏠|mouse 🐭', ow: 'cow 🐮|brown 🟤', ar: 'car 🚗|star ⭐', er: 'sister 👧|water 💧', ir: 'bird 🐦|girl 👧' };
  var OOSHORT = ['book', 'look', 'good', 'foot', 'wood'];
  // the card of an offered letter (or pair of letters) with its key word; target: the word of the exercise, never used as a key
  function keyCard(label, table, target) {
    var k = String(label).toLowerCase(), list = (table[k] || '').split('|'), i, m, w, at;
    if (k === 'oo' && OOSHORT.indexOf(target) >= 0) list = ['book 📖', 'foot 🦶'];
    for (i = 0; i < list.length; i++) {
      m = /^(.+) (\S+)$/.exec(list[i]); if (!m) continue;
      w = m[1]; if (w === target || (table === VKEY && w.slice(1) === String(target).slice(1))) continue;
      at = w.indexOf(k);
      return { label: label, pic: m[2], word: w, hi: at >= 0 ? [at, at + k.length] : null, say: w };
    }
    return { label: label };
  }
  // preposition pictures: a ball and a box or a table
  function prepPic(furn, prep) {
    var ball = function (x, y) { return '<circle cx="' + x + '" cy="' + y + '" r="7" fill="' + C.a + '" stroke="' + C.ink + '" stroke-width="2"/>'; };
    var s = '<svg viewBox="0 0 80 62"><line x1="4" y1="57" x2="76" y2="57" stroke="' + C.ink + '" stroke-width="2" stroke-linecap="round"/>', box = '<rect x="24" y="29" width="30" height="27" rx="2" fill="#e9defa" stroke="' + C.ink + '" stroke-width="2"/>';
    if (furn === 'box') s += prep === 'behind' ? ball(56, 46) + box : box + (prep === 'in' ? ball(39, 46) : prep === 'on' ? ball(39, 21) : ball(68, 49));
    else s += '<rect x="14" y="26" width="46" height="6" rx="2" fill="#c98a4b" stroke="' + C.ink + '" stroke-width="2"/><rect x="18" y="32" width="4" height="24" fill="#c98a4b" stroke="' + C.ink + '" stroke-width="2"/><rect x="52" y="32" width="4" height="24" fill="#c98a4b" stroke="' + C.ink + '" stroke-width="2"/>' + (prep === 'on' ? ball(37, 18) : prep === 'under' ? ball(37, 49) : ball(70, 49));
    return s + '</svg>';
  }
  function prepCards(furn, list) { return list.map(function (w) { return { pic: prepPic(furn, w), word: w, say: w }; }); }
  function sizeCards() {
    return [['big', 22], ['small', 8]].map(function (x) { return { pic: '<svg viewBox="0 0 60 50"><circle cx="30" cy="' + (48 - x[1]) + '" r="' + x[1] + '" fill="' + C.a + '" stroke="' + C.ink + '" stroke-width="2"/></svg>', word: x[0], say: x[0] }; });
  }
  function dotsPic(n) {
    var s = '<svg viewBox="0 0 70 34">', i, per = n > 5 ? 5 : n;
    for (i = 0; i < n; i++) s += '<circle cx="' + (35 + ((i % 5) - (per - 1) / 2) * 13) + '" cy="' + (n > 5 ? 10 + Math.floor(i / 5) * 14 : 17) + '" r="5" fill="' + C.a + '" stroke="' + C.ink + '" stroke-width="1.5"/>';
    return s + '</svg>';
  }
  var OPPE = { big: '🐘', small: '🐭', hot: '🥵', cold: '🥶', happy: '😀', sad: '😢', 'new': '🎁', young: '👶', fast: '🐇', slow: '🐢', good: '👍', bad: '👎', clean: '🛁', dirty: '🐷', tall: '🦒', 'short': '🐜', open: '📖', close: '📕' };
  // the question word of a question and a picture of what it asks about
  var QKEY = [[/^What's your name/, 'name', '📛'], [/^How old/, 'How old', '🎂'], [/^Where/, 'Where', '📍'], [/^How (are you|do you feel)/, 'How', '😀😢'], [/^What's this/, 'What', '📦'], [/^Who/, 'Who', '👤'],
    [/^What color/, 'What color', '🎨'], [/weather/, 'weather', '☀️🌧️'], [/^What time/, 'What time', '🕒'], [/favorite/, 'favorite', '❤️'], [/^How many/, 'How many', '🔢'], [/good at/, 'good at', '💪⭐'],
    [/^(Do|Can|Are) you/, null, '👍👎'], [/^Which/, 'Which', ''], [/^Why/, 'Why', ''], [/^How/, 'How', ''], [/^What/, 'What', '']];
  function qKey(s) { var i, m; for (i = 0; i < QKEY.length; i++) if ((m = QKEY[i][0].exec(s))) return { key: QKEY[i][1] || m[1], icons: QKEY[i][2] }; return null; }
  var ME = { a: [['cap', 'cape'], ['mad', 'made']], i: [['kit', 'kite'], ['pin', 'pine']], o: [['not', 'note'], ['hop', 'hope']], u: [['cut', 'cute'], ['tub', 'tube']] };
  function vowelAt(w) { for (var i = 0; i < w.length; i++) if ('aeiou'.indexOf(w.charAt(i)) >= 0) return i; return 0; }
  function mePair(words) { // a short word and the same word with the magic e, with the vowel of the exercise, never the words of the exercise
    var w = words[words.length - 1], list = ME[w.charAt(vowelAt(w))] || ME.i, i;
    for (i = 0; i < list.length; i++) if (words.indexOf(list[i][0]) < 0 && words.indexOf(list[i][1]) < 0) break;
    var pr = list[i] || ME.o[0];
    return [{ w: pr[0], hi: [1, 2] }, { w: pr[1], hi: [pr[1].length - 1, pr[1].length] }];
  }
  function anchorsOf(a, b, pat, words) { // one word of each kind (not a word of the exercise), the letters of the pattern in colour
    return [a, b].map(function (list) { var w = list[0], i; for (i = 0; i < list.length; i++) if (words.indexOf(list[i]) < 0) { w = list[i]; break; } i = pat === 'y' ? w.length - 1 : w.indexOf(pat); return { w: w, hi: [i, i + pat.length] }; });
  }

  function svgTexts(svg) { var out = [], re = /<text\b[^>]*>([\s\S]*?)<\/text>/g, m; while ((m = re.exec(String(svg || '')))) out.push(m[1].replace(/<[^>]*>/g, '')); return out; }
  function emOf(h) { var m = /<span class="em">([^<]*)<\/span>/.exec(String(h || '')); return m ? m[1] : /^\s*<svg\b/.test(String(h || '')) ? h : ''; }
  function numScene(n, say) {
    if (n === 100) return ['count', { say: say, nums: [70, 80, 90, 100] }];
    if (n >= 13) { var b = n < 20 ? n - 10 : n / 10, d = [6, 7, 9, 4].filter(function (x) { return x !== b; })[0]; return ['teens', { say: say, d: d }]; }
    var from = Math.max(1, n - 1 - (n % 4));
    return ['count', { say: say, nums: [0, 1, 2, 3, 4, 5].map(function (i) { return from + i; }) }];
  }

  function choose(q, model, plain) {
    var mt = /^eng([134])(\w+)$/.exec(String(q.topic || '')); if (!mt || !q.pack || q.fmt === 'order' || q.fmt === 'pairs' || !q.ex || !q.ex.steps) return null;
    var tp = mt[0], lv = q.level, say = q.say ? String(q.say.text) : '', st = q.ex.steps, tf = q.fmt === 'tf', opts = (q.options || []).map(String), ans = String(q.answer), txt = String(q.text || ''), mm, x, L;
    function stepPic(s) { return s && s.m ? (s.m.t === 'html' ? s.m.html : String(s.m.text || '').replace(/[A-Za-z'’.,!?·\-]/g, '').replace(/\s+/g, ' ').replace(/^ | $/g, '')) : ''; }
    function picCards() { return opts.map(function (o) { return { pic: emOf(q.optHtml && q.optHtml[o]), say: o }; }); }
    function letterCards(table) { return opts.map(function (o) { return keyCard(o, table, say); }); }

    if (tp === 'eng1listen') { // no letters in grade 1
      if (tf) return ['listen', { say: say, pic: stepPic(st[ans === 'no' ? 1 : 0]) }];
      return ['each', { head: { say: say }, cards: picCards(), noText: true }];
    }
    if (tp === 'eng3listen') {
      if (lv <= 3) return tf ? null : ['each', { head: { say: say }, cards: picCards() }];
      if (lv === 5) {
        if (/^I see \w+ /.test(say)) return ['count', { say: say, nums: [1, 2, 3, 4, 5, 6] }];
        if (/^It's a (big|small) /.test(say)) return ['gloss', { head: { say: say }, cards: sizeCards() }];
        if (/ is (in|on) the box/.test(say)) return ['gloss', { head: { say: say }, cards: prepCards('box', ['in', 'on']) }];
      }
      return null;
    }
    if (tp === 'eng3sound') {
      if (lv === 3) return ['clap', { pic: q.pic, say: say, n: tf ? glyphsOf(stepPic(st[1])) : null }];
      if (tf) { x = String(q.pic || '').split(' '); L = say.split(', '); return x.length === 2 && L.length === 2 ? ['each', { cards: [{ pic: x[0], say: L[0] }, { pic: x[1], say: L[1] }], together: true }] : null; }
      if (q.pic) return ['each', { head: { pic: q.pic, say: say.split('. ')[0], quiet: true }, cards: picCards(), pair: true }];
      return ['each', { cards: picCards(), together: true }];
    }
    if (tp === 'eng3abc') {
      L = svgTexts(q.svg);
      if (lv === 1) return tf ? ['names', { given: L[0], other: L[1] }] : ['names', { given: L[0], opts: opts }];
      if (lv === 4) return ['abc', { items: L }];
      if (q.optHtml && L.length === 2) { x = keyCard(L[1], LKEY, ''); if (opts.indexOf(x.word) >= 0) x = keyCard(L[1], LKEY, x.word); return ['each', { head: { tile: L[0] + ' ' + L[1], pic: x.pic, say: x.say }, cards: picCards() }]; }
      if (q.pic && say) return ['keys', { head: { pic: q.pic, say: say }, cards: letterCards(LKEY) }];
      return null; // counting a letter on the board: the film colours the letters one by one
    }
    if (tp === 'eng3read') {
      if (lv === 5) {
        if (/ is (in|on) the box/.test(txt)) return ['gloss', { head: { sentence: txt, say: txt }, cards: prepCards('box', ['in', 'on']) }];
        if (/^I see a big /.test(txt)) return ['gloss', { head: { sentence: txt, say: txt }, cards: sizeCards() }];
        if (/^I see (a|six|ten) /.test(txt)) return ['gloss', { head: { sentence: txt, say: txt }, cards: [['a', 1], ['six', 6], ['ten', 10]].map(function (c) { return { pic: dotsPic(c[1]), word: c[0], say: c[0] }; }) }];
        return ok(txt) ? ['read', { head: { sentence: txt, say: txt }, cards: [] }] : null;
      }
      if (lv === 4) return ['spot', { head: { say: say }, opts: tf ? [svgTexts(q.svg)[0]] : opts, hi: 'none', sayOpts: true }];
      if (q.svg && q.optHtml) return ['each', { head: { word: svgTexts(q.svg)[0] }, cards: picCards() }];
      if (q.svg && say) return ['keys', { head: { svg: q.svg, pic: q.pic, say: say }, cards: letterCards(PKEY) }];
      if (q.pic && !say && q.optLtr) return ['spot', { head: { pic: q.pic, say: ans }, opts: opts, hi: 'diff' }];
      if (say && q.optLtr) return ['spot', { head: { say: say }, opts: opts, hi: 'diff' }];
      return null;
    }
    if (tp === 'eng4abc') {
      if (lv === 1) return ['names', { given: svgTexts(q.svg)[0], opts: opts }];
      if (lv === 2) return q.pic ? ['keys', { head: { pic: q.pic, say: say }, cards: letterCards(LKEY) }] : ['spot', { head: { tile: svgTexts(q.svg)[0] }, opts: opts, hi: 'first', sayOpts: true }];
      if (lv === 3) return ['spot', { head: q.pic ? { pic: q.pic, say: ans } : { say: say }, opts: opts, hi: 'diff' }];
      if (lv === 4) return ['keys', { head: { svg: q.svg, pic: q.pic, say: say }, cards: letterCards(VKEY) }];
      return null;
    }
    if (tp === 'eng4read') {
      if (lv === 3) return ['flash', { say: say, word: say }];
      if (q.svg && say) return ['keys', { head: { svg: q.svg, pic: q.pic, say: say }, cards: letterCards(PKEY) }];
      if (lv === 1) return q.pic ? ['spot', { head: { pic: q.pic, say: ans }, opts: opts, hi: 'diff' }] : null;
      if (lv === 2) {
        if (!q.optLtr) return ['compare', { anchors: mePair([say]), words: [{ w: say }], say: say }];
        L = opts.slice().sort(function (a, b) { return a.length - b.length; });
        return ['compare', { anchors: mePair(L), words: opts.map(function (w) { return { w: w, hi: w === L[1] ? [w.length - 1, w.length] : null }; }), say: say || ans, pic: q.pic }];
      }
      if (lv === 4) {
        if (q.optLtr) { // a family of spelling (kn, le, all): two other words of the family
          x = /fill="#ff5fa2">([a-z]+)</.exec(st[0] && st[0].m && st[0].m.html || ''); L = st[1] && st[1].m ? String(st[1].m.text || '').split(' · ') : [];
          if (!x || L.length < 2) return null;
          return ['compare', { anchors: L.slice(0, 2).map(function (w) { var i = w.lastIndexOf(x[1]); return { w: w, hi: i >= 0 ? [i, i + x[1].length] : null }; }), words: opts.map(function (w) { return { w: w }; }), say: say }];
        }
        mm = /[a-z]/i.exec(plain(txt));
        if (mm && mm[0] === 'y') return ['compare', { anchors: anchorsOf(['my', 'fly'], ['happy', 'sunny'], 'y', [say]), words: [{ w: say, hi: [say.length - 1, say.length] }], say: say }];
        if (mm && mm[0] === 'c') return ['compare', { anchors: anchorsOf(['face', 'city'], ['cat', 'cup'], 'c', [say]), words: [{ w: say, hi: [say.indexOf('c'), say.indexOf('c') + 1] }], say: say }];
        if (say.indexOf('oo') >= 0) return ['compare', { anchors: anchorsOf(['book', 'look'], ['zoo', 'moon'], 'oo', [say]), words: [{ w: say, hi: [say.indexOf('oo'), say.indexOf('oo') + 2] }], say: say }];
      }
      return null;
    }
    if (tp === 'eng4words') {
      if (lv === 1 && q.svg && /^\d+$/.test(svgTexts(q.svg)[0] || '')) return numScene(+svgTexts(q.svg)[0], '');
      if (lv === 1 && say && typeof q.answer === 'number') return numScene(q.answer, say);
      if (lv === 5) {
        if (!say && (mm = /(Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday)/.exec(txt)) && DAYS.indexOf(ans) >= 0) { x = DAYS.indexOf(mm[1]); return ['week', { i: x, after: DAYS[(x + 1) % 7] === ans }]; }
        if (q.svg && (mm = /^(?:half past )?(\w+)/.exec(ans)) && /o'clock|half past/.test(ans)) { x = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'].indexOf(mm[1]); return x > 0 ? ['clock', { svg: q.svg, h: x, half: /^half/.test(ans) }] : null; }
        if (say && /^\d+\|/.test(ans)) return ['clock', { say: say }];
      }
      if (lv === 6 && say && q.optLtr) { x = say === 'old' ? '🏚️' : OPPE[say]; L = ans === 'old' ? (say === 'new' ? '🏚️' : '👴') : OPPE[ans]; return x && L ? ['opp', { say: say, a: x, b: L }] : null; }
      if (tf) return null;
      if (!say && q.optLtr && (q.pic || q.svg)) return ['spot', { head: { pic: q.pic || q.svg, say: ans }, opts: opts, hi: 'first' }];
      if (say && q.optHtml) return ['each', { head: { say: say }, cards: picCards() }];
      return null;
    }
    if (tp === 'eng4talk') {
      if (lv === 1) { if (/\?$/.test(ans) || !(x = qKey(say)) || !x.icons) return null; return ['qword', { say: say, key: x.key, icons: x.icons }]; }
      if (lv === 2) {
        if ((mm = / ball is (?:in|on|under|next to|behind) the (box|table)/.exec(say))) return ['gloss', { head: { say: say }, cards: prepCards(mm[1], mm[1] === 'box' ? ['in', 'on', 'next to', 'behind'] : ['on', 'under', 'next to']) }];
        if (/^There (is|are) /.test(say)) return ['count', { say: say, nums: [1, 2, 3, 4, 5] }];
        if (!tf && q.optHtml) return ['each', { head: { say: say }, cards: picCards() }];
        return null;
      }
      if (lv === 4) { x = st[0] && st[0].m ? String(st[0].m.text || '') : ''; L = st[1] && st[1].m ? String(st[1].m.text || '') : ''; mm = qKey(x); return x && L ? ['tale', { q: x, s: L, key: mm ? mm.key : '', icons: mm ? mm.icons : '' }] : null; }
    }
    return null;
  }
  function glyphsOf(s) { return glyphs(s).length; }
  // a scene is offered only when it can really be drawn for this exercise (otherwise 'hear' or the film plays as before)
  function chooser(q, model, plain) {
    var p = choose(q, model, plain);
    if (!p || p[0] === 'skip') return p;
    try { return T.run(p[0], p[1]) ? p : null; } catch (e) { return null; }
  }
  if (T.pre) T.pre(chooser); // before 'hear' for what is heard
  T.ext(chooser);            // before the film for what is read
  T.engChoose = choose;      // for the tests
})();
