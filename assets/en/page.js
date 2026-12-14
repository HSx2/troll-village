// A page of the English learning track, drawn from DATA (examples; not yet part of the game). Needs EnKit (kit.js).
//   EnPage.render(pg, W, H, st) -> the HTML of one page of W x H px
//   pg: { id, kind: 'words' | 'where' | 'body' | 'say', scene, sceneOpt, title (Hebrew, vocalised), items: [...], figure }
//     words: items { obj, word }                       where: items { obj, rel: on | under | in | next, of, say }
//     body:  items { at: [x, y] on the figure, r, word, side }      say: items { obj, word, say: 'I *like* apples.', mark: like | no }
//   st: { mode: 'learn' | 'practice', sel: the item that was tapped (learn) or found (practice), ask: the item asked for (practice),
//         heard: [indexes], page: [n, of], troll: markup of the troll, tx: where the troll stands (0..1), still: no motion }
// The numbers of a page (layout): everything is placed from them, so no object can stand in the troll's lane, under the bar or under the button.
var EnPage = (function () {
  'use strict';
  var K = typeof EnKit !== 'undefined' ? EnKit : require('./kit.js'), INK = '#2e2350';
  function n1(v) { return Math.round(v * 10) / 10; }
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }
  function layout(W, H) {
    var land = H < 520, L = { W: W, H: H, land: land };
    L.top = land ? 50 : 56;                         // under the top bar
    L.ts = land ? 70 : H >= 760 ? 132 : 116;         // the height of the troll
    L.lane = land ? H - 14 : H - 86;                // the y the troll walks on
    L.laneH = land ? 16 : 24;
    L.z0 = land ? 62 : 132;                         // the zone of the objects: from under the bar of the question ...
    L.z1 = Math.round(L.lane - L.ts);         // ... down to above the head of the troll
    L.hor = Math.round(L.z0 + (L.z1 - L.z0) * (land ? .2 : .17));
    L.tagY = land ? 30 : 94;                        // the middle of a sentence shown at the top
    return L;
  }
  // where the objects of a page of words stand: rows from the back to the front; the back row is a little smaller
  function slots(n, L, rw) {
    var rows = L.land ? [n] : rw ? rw : n <= 2 ? [n] : n === 3 ? [1, 2] : n === 4 ? [2, 2] : n === 5 ? [2, 3] : [3, 3], R = rows.length, out = [], r, c, rh = (L.z1 - L.z0) / R, cols = Math.max.apply(null, rows);
    var size = Math.min(rh * .9, (L.W - 16) / cols, 176);
    for (r = 0; r < R; r++) for (c = 0; c < rows[r]; c++) {
      var k = 1 - (R - 1 - r) * .08, cw = (L.W - 12) / rows[r], shift = R > 1 && rows[r] === cols ? (r % 2 ? 6 : -6) : 0;
      out.push({ x: 6 + cw * (c + .5) + shift, y: Math.round(L.z0 + rh * (r + 1) - (R - 1 - r) * rh * .1 - (c % 2 ? 0 : 10)), s: size * k });
    }
    return out;
  }
  function sign(name, x, y, k) { return '<g transform="translate(' + n1(x) + ' ' + n1(y) + ') scale(' + (k || 1) + ')">' + K.SIGN[name]() + '</g>'; }
  function spot(x, y, s, c) { return '<ellipse cx="' + n1(x) + '" cy="' + n1(y - s * .03) + '" rx="' + n1(s * .52) + '" ry="' + n1(s * .17) + '" fill="' + c + '" opacity=".5"/><ellipse cx="' + n1(x) + '" cy="' + n1(y - s * .03) + '" rx="' + n1(s * .52) + '" ry="' + n1(s * .17) + '" fill="none" stroke="' + c + '" stroke-width="4"/>'; }
  function ring(x, y, r, c) { return '<circle cx="' + n1(x) + '" cy="' + n1(y) + '" r="' + n1(r) + '" fill="' + c + '" opacity=".38"/><circle cx="' + n1(x) + '" cy="' + n1(y) + '" r="' + n1(r) + '" fill="none" stroke="' + c + '" stroke-width="5"/>'; }
  function waves(x, y) { return '<path d="M' + n1(x) + ',' + n1(y - 8) + ' q8,8 0,16 M' + n1(x + 9) + ',' + n1(y - 15) + ' q15,15 0,30" fill="none" stroke="#1e6fe0" stroke-width="3.4" stroke-linecap="round"/>'; }
  // a label: dark, rounded, the words in white; *words* between stars are the ones the page teaches (yellow)
  function tag(text, x, y, L, fs, tip) {
    fs = fs || 22; var plain = text.replace(/\*/g, ''), w = Math.max(64, plain.length * fs * .6 + 30), h = fs + 18, parts = text.split('*'), i, t = '';
    x = Math.max(8 + w / 2, Math.min(L.W - 8 - w / 2, x));
    for (i = 0; i < parts.length; i++) t += i % 2 ? '<tspan fill="#ffd23f">' + esc(parts[i]) + '</tspan>' : esc(parts[i]);
    return '<g><rect x="' + n1(x - w / 2) + '" y="' + n1(y - h / 2 + 3) + '" width="' + n1(w) + '" height="' + h + '" rx="' + n1(h / 2.4) + '" fill="#1a1238" opacity=".25"/><rect x="' + n1(x - w / 2) + '" y="' + n1(y - h / 2) + '" width="' + n1(w) + '" height="' + h + '" rx="' + n1(h / 2.4) + '" fill="' + INK + '"/>' +
      (tip != null ? '<path d="M' + n1(tip - 8) + ',' + n1(y + h / 2 - 1) + ' l8,10 l8,-10 z" fill="' + INK + '"/>' : '') +
      '<text x="' + n1(x) + '" y="' + n1(y + fs * .35) + '" text-anchor="middle" font-size="' + fs + '" font-weight="700" fill="#fff" font-family="Rubik,Arial,sans-serif" xml:space="preserve">' + t + '</text></g>';
  }
  function render(pg, W, H, st) {
    st = st || {}; var L = layout(W, H), practice = st.mode === 'practice', sel = st.sel, heard = st.heard || [], s = '', over = '', items = pg.items, n = items.length, i, it, P = [];
    s += K.scene(pg.scene, W, H, L, pg.sceneOpt);
    // ---- where every item stands: P[i] = { x, y: the ground under it, s: its size, cx, cy: its middle, r: the radius of its ring }
    if (pg.kind === 'where') {
      var u = Math.min(W * .225, (L.z1 - L.z0) * .34), F = {}, floor = [], wall = [], back = '', front = '', objs = '';
      items.forEach(function (q) { if (!F[q.of]) { F[q.of] = 1; (K.OBJ[q.of].wall ? wall : floor).push(q.of); } });
      wall.forEach(function (f, j) { F[f] = { x: W * (L.land ? .2 : .27), y: L.land ? L.z0 + 96 : L.z1 - 4 - u * 2.5, k: u * K.OBJ[f].w / 100 }; });
      floor.forEach(function (f, j) { var xs = floor.length === 1 ? [.5] : floor.length === 2 ? [.27, .82] : [.2, .52, .86]; F[f] = { x: W * xs[j], y: L.z1 - 4, k: u * K.OBJ[f].w / 100 }; });
      Object.keys(F).forEach(function (f) { var q = F[f], ob = K.OBJ[f]; back += K.use(f, q.x, q.y, q.k * 100).replace(ob.front ? ob.front() : '\u0000', ''); });
      for (i = 0; i < n; i++) {
        it = items[i]; var fq = F[it.of], a = K.OBJ[it.of][it.rel] || [50, 35], sz = u * (it.rel === 'in' ? .86 : .96);
        P.push({ x: fq.x + (a[0] - 50) * fq.k, y: fq.y + (a[1] - 92) * fq.k, s: sz });
        objs += K.use(it.obj, P[i].x, P[i].y, sz);
        if (it.rel === 'in') objs += '<g transform="translate(' + n1(fq.x - 50 * fq.k) + ' ' + n1(fq.y - 92 * fq.k) + ') scale(' + n1(fq.k * 100) / 100 + ')">' + K.OBJ[it.of].front() + '</g>';
      }
      s += back; over = objs;
    } else if (pg.kind === 'body') {
      var fh = (L.z1 - L.z0) * (L.land ? 1.12 : 1), fk = fh / 80, fx = W / 2, fy = L.z1 - 6;
      over = '<g transform="translate(' + n1(fx - 50 * fk) + ' ' + n1(fy - 92 * fk) + ') scale(' + n1(fk * 100) / 100 + ')">' + K.person(pg.figure) + '</g>';
      for (i = 0; i < n; i++) { it = items[i]; P.push({ cx: fx + (it.at[0] - 50) * fk, cy: fy + (it.at[1] - 92) * fk, r: (it.r || 7) * fk, part: 1, side: it.side || 1 }); }
    } else {
      P = slots(n, L, pg.rows);
      for (i = 0; i < n; i++) { it = items[i]; P[i].gy = P[i].y; if (K.OBJ[it.obj].float) P[i].y -= P[i].s * .12; }
    }
    for (i = 0; i < n; i++) if (!P[i].part) { P[i].cx = P[i].x; P[i].cy = P[i].y - P[i].s * .46; P[i].r = P[i].s * .5; }
    // ---- the rings go under the objects, the objects from the back to the front
    var hot = practice ? (st.found ? st.ask : null) : sel;
    if (hot != null && !P[hot].part) s += spot(P[hot].x, P[hot].gy || P[hot].y, P[hot].s, practice ? '#3ec46d' : '#ffd23f');
    if (pg.kind === 'where' || pg.kind === 'body') s += over;
    else P.map(function (q, j) { return j; }).sort(function (a, b) { return P[a].y - P[b].y; }).forEach(function (j) { s += K.use(items[j].obj, P[j].x, P[j].y, P[j].s); });
    if (hot != null && P[hot].part) s += ring(P[hot].cx, P[hot].cy, P[hot].r, practice ? '#3ec46d' : '#ffc233');
    // ---- the signs: a speaker on what can be heard, a heart or a cross on a page of likes, a star on what was found
    for (i = 0; i < n; i++) {
      var q = P[i]; it = items[i];
      if (q.part) {
        var bx = q.cx + q.side * (q.r + 26), by2 = q.cy - 4;
        if (!practice) s += '<path d="M' + n1(q.cx + q.side * q.r * .7) + ',' + n1(q.cy) + ' L' + n1(bx) + ',' + n1(by2) + '" stroke="#fff" stroke-width="3" stroke-linecap="round"/>' + '<circle cx="' + n1(q.cx + q.side * q.r * .7) + '" cy="' + n1(q.cy) + '" r="3.4" fill="#fff"/>' + (i === sel ? '' : sign(heard.indexOf(i) >= 0 ? 'check' : 'speaker', bx, by2, 1.15));
        if (!practice && i === sel) s += waves(bx - 6, by2);
        continue;
      }
      if (it.mark) s += sign(it.mark === 'like' ? 'heart' : 'no', q.x - q.s * .3, q.y - q.s * .86, Math.max(1, q.s / 92));
      if (!practice && i !== sel) s += sign(heard.indexOf(i) >= 0 ? 'check' : 'speaker', Math.min(W - 18, q.x + q.s * .32), q.y - q.s * .86, Math.max(1, q.s / 92));
            if (practice && st.found && i === st.ask) s += sign('star', Math.min(W - 22, q.x + q.s * .4), q.y - q.s * .92, 1.6);
    }
    // ---- the words: over the object for a word, at the top for a sentence
    if (!practice && sel != null) {
      it = items[sel]; var qq = P[sel];
      if (it.say) s += tag(it.say, W / 2, L.tagY, L, W < 380 && it.say.length > 22 ? 19 : 22);
      if (!it.say && !qq.part) s += waves(Math.min(W - 24, qq.cx + Math.max(64, it.word.length * 13.2 + 30) / 2 + 7), Math.max(L.top + 26, qq.cy - qq.r - 24));
      if (!it.say || pg.kind === 'body') s += tag(it.word, qq.part ? qq.cx + qq.side * (qq.r + 26) : qq.cx, qq.part ? qq.cy - 34 : Math.max(L.top + 26, qq.cy - qq.r - 24), L, 22, qq.part ? null : Math.max(20, Math.min(W - 20, qq.cx)));
    }
    var svg = '<svg class="enp-art" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" direction="ltr">' + s + '</svg>';
    // ---- the DOM over the picture: the top bar, the question (practice), the troll on its lane, the button
    var pgN = st.page || [1, 5], dots = '', d;
    for (d = 1; d <= pgN[1]; d++) dots += '<i class="' + (d < pgN[0] ? 'd' : d === pgN[0] ? 'n' : '') + '"></i>';
    var home = '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M3,11 L12,3 L21,11 V20 Q21,21 20,21 H15 V14 H9 V21 H4 Q3,21 3,20 Z" fill="#2e2350"/></svg>';
    var spk = '<svg viewBox="-15 -15 30 30" width="28" height="28"><path d="M-9,-4 h6 l7,-6 v20 l-7,-6 h-6 z" fill="#fff"/><path d="M7,-6 q6,6 0,12" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></svg>';
    var html = '<div class="enp' + (L.land ? ' land' : '') + (st.still ? ' still' : '') + '" style="width:' + W + 'px;height:' + H + 'px" dir="rtl">' + svg;
    html += '<div class="enp-top"><span class="enp-pill enp-home">' + home + '</span><span class="enp-dots">' + dots + '</span><span class="enp-pill">' + pg.title + '</span></div>';
    if (practice) { var a2 = items[st.ask || 0]; html += '<div class="enp-ask"><span class="enp-spk">' + spk + '</span><span class="enp-q">' + esc((a2.ask || a2.say || a2.word).replace(/\*/g, '')) + '</span></div>'; }
    html += '<div class="enp-troll" style="height:' + L.ts + 'px;bottom:' + (H - L.lane - Math.round(L.ts * .05)) + 'px;' + (st.still ? 'left:' + n1((st.tx == null ? .2 : st.tx) * (W - L.ts)) + 'px' : '--walk:' + (W - (L.land ? 250 : 20) - L.ts * .8) + 'px') + '">' + (st.troll || '') + '</div>';
    html += '<button class="enp-btn">' + (practice ? 'לַדַּף הַבָּא' : 'לְתַרְגֵּל') + '<svg viewBox="0 0 16 16" width="16" height="16"><path d="M12,2 L3,8 L12,14 Z" fill="#fff"/></svg></button></div>';
    return html;
  }
  var CSS = '.enp{position:relative;overflow:hidden;border-radius:26px;font-family:"Rubik","Varela Round",Arial,sans-serif;background:#8fd0ff}.enp-art{position:absolute;inset:0;display:block}' +
    '.enp-top{position:absolute;top:10px;left:10px;right:10px;display:flex;justify-content:space-between;align-items:center}' +
    '.enp-pill{background:rgba(255,255,255,.96);border-radius:999px;padding:0 14px;height:38px;display:flex;align-items:center;font-weight:700;color:#2e2350;box-shadow:0 3px 0 rgba(46,35,80,.18);font-size:16px}.enp-home{width:44px;height:44px;padding:0;justify-content:center}' +
    '.enp-dots{display:flex;gap:6px;direction:ltr}.enp-dots i{width:11px;height:11px;border-radius:50%;background:rgba(255,255,255,.65);box-shadow:0 1px 0 rgba(46,35,80,.2)}.enp-dots i.d{background:#3ec46d}.enp-dots i.n{background:#ffcc3d;outline:3px solid #fff}' +
    '.enp-ask{position:absolute;left:12px;right:12px;margin:0 auto;width:fit-content;min-width:170px;box-sizing:border-box;top:60px;height:64px;background:rgba(255,255,255,.97);border-radius:22px;padding:0 22px 0 8px;display:flex;align-items:center;gap:12px;box-shadow:0 5px 0 rgba(46,35,80,.16);direction:ltr}' +
    '.enp-spk{width:50px;height:50px;border-radius:50%;background:#1e6fe0;box-shadow:0 4px 0 #134c9e;display:flex;align-items:center;justify-content:center;flex:none}.enp-q{font-size:23px;line-height:1.1;font-weight:700;color:#2e2350;font-family:Rubik,Arial,sans-serif}' +
    '.enp-troll{position:absolute;left:10px;pointer-events:none}.enp-troll svg{height:100%;width:auto;display:block;overflow:visible}' +
    '.enp:not(.still) .enp-troll{animation:enpwalk 14s linear infinite}.enp:not(.still) .enp-troll>svg{animation:enphop .5s ease-in-out infinite alternate}' +
    '@keyframes enpwalk{0%{transform:translateX(0) scaleX(-1)}48%{transform:translateX(var(--walk)) scaleX(-1)}50%{transform:translateX(var(--walk)) scaleX(1)}98%{transform:translateX(0) scaleX(1)}100%{transform:translateX(0) scaleX(-1)}}@keyframes enphop{to{transform:translateY(-5px)}}' +
    '@media (prefers-reduced-motion:reduce){.enp .enp-troll,.enp .enp-troll>svg{animation:none!important}}' +
    '.enp-btn{position:absolute;left:50%;transform:translateX(-50%);bottom:12px;height:56px;padding:0 28px;border-radius:999px;border:0;font:inherit;font-size:21px;font-weight:700;color:#fff;background:#d81b72;box-shadow:0 5px 0 #a0124f;display:flex;align-items:center;gap:10px;white-space:nowrap}' +
    '.enp.land .enp-ask{left:auto;margin:0;right:64px;top:6px;width:300px;height:48px;border-radius:18px}.enp.land .enp-spk{width:38px;height:38px}.enp.land .enp-q{font-size:20px}.enp.land .enp-btn{left:auto;right:12px;transform:none;bottom:10px;height:48px;font-size:18px}.enp.land .enp-top{right:auto;gap:10px}';
  return { render: render, layout: layout, slots: slots, CSS: CSS };
})();
if (typeof module !== 'undefined') module.exports = EnPage;
