// "Show me" (see core.js): the film. The exercises of the packs (geometry, Hebrew, English) already carry the pictures of their
// explanation, one per step. The film plays those pictures one after the other on the stage WITHOUT the sentences: a picture comes
// in, and whatever is new in it (compared with the picture before, or with the picture of the question) appears piece by piece.
//   p.frames  [{ svg: '<svg viewBox=...>...</svg>' } | { big: 'a short text, the matter itself (a word, letters)', ltr: bool }]
//   p.base    the picture of the question (its parts are "not new" in the first frame)
//   p.ask     false: no golden "?" at the end
//   p.say     [text, ...] English read aloud when the film starts and once more near its end
(function () {
  'use strict';
  var T = window.TrollShow; if (!T) return;

  // the top-level elements of the inside of an svg, as strings
  function parts(inner) {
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
    return { box: b, items: parts(m[2]) };
  }
  function lines(s, max) { // a text in one or two lines
    s = String(s); if (s.length <= max) return [s];
    var mid = s.length / 2, best = -1, i;
    for (i = 0; i < s.length; i++) if (s.charAt(i) === ' ' && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid))) best = i;
    return best < 0 ? [s] : [s.slice(0, best), s.slice(best + 1)];
  }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

  T.reg('film', function (p, K) {
    var fr = (p.frames || []).filter(function (f) { return f && (f.svg || f.big); }).slice(0, 4); if (!fr.length) return null;
    var S = new K.Scene(), ask = p.ask !== false, X0 = 8, Y0 = 6, AW = K.W - 16, AH = (ask ? 192 : 218) - Y0;
    var prev = {}, i, k, base = p.base && open(p.base);
    if (base) base.items.forEach(function (s) { prev[s] = 1; });
    (p.say || []).slice(0, 1).forEach(function (t) { S.say(t); });
    for (i = 0; i < fr.length; i++) {
      var f = fr[i], last = i === fr.length - 1, t0 = S.t, body = '', fresh = 0;
      if (f.svg) {
        var o = open(f.svg); if (!o) return null;
        var sc = Math.min(AW / o.box[2], AH / o.box[3]), w = o.box[2] * sc, h = o.box[3] * sc, news = [], now = {};
        o.items.forEach(function (s) { now[s] = 1; if (!prev[s]) news.push(s); });
        var some = news.length > 0 && news.length < o.items.length && news.length <= 14 && (i > 0 || base), gap = some ? Math.min(0.6, 3.6 / news.length) : 0;
        S.wait(0.5);
        o.items.forEach(function (s) {
          if (some && !prev[s]) { body += K.at(S.t, 'fade', s, 0.45); S.tick(); S.wait(gap); fresh++; } else body += s;
        });
        body = '<svg x="' + K.n1(X0 + (AW - w) / 2) + '" y="' + K.n1(Y0 + (AH - h) / 2) + '" width="' + K.n1(w) + '" height="' + K.n1(h) + '" viewBox="' + o.box.join(' ') + '" direction="rtl" font-family="inherit">' + body + '</svg>';
        prev = now;
      } else {
        var ls = lines(f.big, 22), longest = Math.max.apply(null, ls.map(function (s) { return s.length; })), size = Math.max(15, Math.min(40, Math.round(AW / longest * 1.75)));
        for (k = 0; k < ls.length; k++) body += K.txt(K.W / 2, Y0 + AH / 2 + (k - (ls.length - 1) / 2) * size * 1.35, esc(ls[k]), size, K.C.ink, { more: ' direction="' + (f.ltr ? 'ltr' : 'rtl') + '" unicode-bidi="plaintext"' });
        S.wait(0.5); S.tick(); prev = {};
      }
      S.wait(fresh ? 1.3 : 1.7);
      body = K.at(t0, 'fade', body, 0.4);
      S.raw(last ? body : K.at(S.t + 0.3, 'out', body, 0.3)); // the next picture comes in over this one, then this one goes
    }
    if (ask) { S.wait(0.2); S.add('pulse', K.ask(K.W / 2, 211, 13), 0.5); }
    if ((p.say || []).length) S.say(p.say[p.say.length - 1]);
    return S.done(0.8);
  });

  T.reg('skip', function () { return null; }); // a chooser of a subject returns ['skip', {}] for an exercise that must keep the window of steps (the film would give the answer away)

  // every exercise of a pack that has pictures in its explanation gets the film (the files of the subjects may choose better scenes before this one)
  T.ext(function (q) {
    if (!q.pack || q.fmt === 'order' || q.fmt === 'pairs') return null;
    var frames = [], num = (/\d+/.exec(String(q.answer).replace(/,/g, '')) || [])[0], pics = 0, i;
    q.ex.steps.forEach(function (s) {
      var m = s.m, t; if (!m) return;
      if (m.t === 'html' && m.html) { frames.push({ svg: m.html }); if (m.html !== q.svg) pics++; }
      else if (m.t === 'big' && m.text) {
        t = String(m.text);
        if (num && new RegExp('=\\s*' + num + '\\s*$').test(t.replace(/,/g, ''))) t = t.replace(/=[^=]*$/, '= ?'); // a calculation that ends in the answer: the result stays open
        frames.push({ big: t, ltr: !!m.ltr }); pics++;
      }
    });
    if (!pics) return null; // only the picture of the question itself: nothing to show
    for (i = 0; i < frames.length; i++) if (frames[i].big && frames[i].big === String(q.answer)) return null; // the only thing to show is the answer
    return ['film', { frames: frames, base: q.svg || '', say: q.say ? [q.say.text] : [] }];
  });
})();
