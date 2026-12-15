// The 2D illustration kit of the English learning pages: people, the family, the body, actions and feelings. Needs kit.js; every object is drawn by the rules written there.
EnKit.ext('people', function (T) {
  'use strict';
  var add = T.add, p = T.p, e = T.e, ci = T.ci, r = T.r, ln = T.ln, hl = T.hl, sd = T.sd, ey = T.ey, bl = T.bl, sm = T.sm, puff = T.puff, tone = T.tone, ol = T.ol, G = T.G, def = T.def, n1 = T.n1, g = T.g, wheel = T.wheel, face = T.face, leaf = T.leaf, tl = T.tl, C = T.C, COL = T.COL,
    INK = C.INK, DEEP = C.DEEP, RED = C.RED, ORG = C.ORG, YEL = C.YEL, GRN = C.GRN, DGR = C.DGR, BLU = C.BLU, SKY = C.SKY, PUR = C.PUR, PNK = C.PNK, BRN = C.BRN, DBR = C.DBR, TAN = C.TAN, CRM = C.CRM, WHT = C.WHT, GRY = C.GRY, DRK = C.DRK;
  // q: H the height in units, skin, hair, kind (short | long | bun | pig | curly | side | baby), top, dress (1: a dress), legs, shoes, glasses, mo (a moustache),
  //    ad (1: a grown-up: a smaller head on a neck, wider shoulders, longer legs, a nose and brows; a child keeps the big round head), collar (a colour), belt (a colour)
  function person(q) {
    var ad = q.ad, H = q.H || 82, top = 92 - H, hr = q.hr || (ad ? 12.5 : 15), hy = top + hr + 2, nk = ad ? 5 : 0, ty = hy + hr - 3 + nk, by = q.dress ? 92 - (ad ? 20 : 16) : ty + (88 - ty) * (ad ? .5 : .56), s = sd(50, ad ? 22 : 20), hw = q.dress ? (ad ? 18 : 19) : (ad ? 13.5 : 14.5), sw = ad ? 13.5 : 12, S = q.skin || '#ffd3ae', HC = q.hair || DBR, T = q.top || BLU, Lc = q.legs || '#4a5a8a', al = ad ? 29 : 26, ex = ad ? (q.kind === 'long' ? 4.7 : 5) : (q.kind === 'long' ? 5.6 : 6), er = ad ? 2.1 : 2.4;
    function arm(d, c) { var a = 'M' + (50 + d * sw) + ',' + (ty + 5) + ' C' + (50 + d * (sw + 8)) + ',' + (ty + 8) + ' ' + (50 + d * (sw + 10)) + ',' + (ty + al - 6) + ' ' + (50 + d * (sw + 8)) + ',' + (ty + al); return p(a, T, { f: 'none', s: ol(T), w: 9.4 }) + ln(a, c, 5.4); }
    var HB = tone(HC, -.16); // the long hair behind the head: one flat darker tone, so it reads as hair in the shade and not as glass
    var flow = q.kind === 'long', lady = ad && flow; // long hair, of a woman and of a girl: ONE head of hair, drawn over the face and the shoulders (see ladyHair); lady: the neck of a grown woman
    if (flow) s += r(39, hy + 2, 22, hr + 6, 3, HB, { f: HB, n: 1 }); // the hair behind the neck, in the shade
    // legs and shoes (a shoe has a sole)
    s += r(40.5, n1(by - 3), 8, n1(90 - by), 3.6, q.dress || q.bare ? S : Lc) + r(51.5, n1(by - 3), 8, n1(90 - by), 3.6, q.dress || q.bare ? S : Lc);
    s += e(43, 89.5, 7, 3.6, q.shoes || DRK) + e(57, 89.5, 7, 3.6, q.shoes || DRK) + ln('M37.6,91.4 h10.8 M51.6,91.4 h10.8', tone(q.shoes || DRK, -.35), 1.4, .7);
    // arms, the neck, then the body over the shoulders
    s += arm(-1, T) + arm(1, tone(T, -.12)) + ci(50 - sw - 8, n1(ty + al + 2), 4, S, { w: 2 }) + ci(50 + sw + 8, n1(ty + al + 2), 4, S, { w: 2 });
    if (ad) s += r(45.6, n1(hy + hr - 4), 8.8, nk + 7, 2.4, tone(S, -.06), { w: lady ? 1.4 : 2 });
    s += p('M' + (50 - sw) + ',' + (ty + 2) + ' Q50,' + (ty - 3) + ' ' + (50 + sw) + ',' + (ty + 2) + ' L' + (50 + hw) + ',' + n1(by) + ' Q50,' + n1(by + 4) + ' ' + (50 - hw) + ',' + n1(by) + ' Z', T);
    // the clothes: a neckline or a collar, a waist and a hem on a dress, a belt on trousers
    if (q.collar) s += p('M' + 43.6 + ',' + (ty + .4) + ' L50,' + (ty + 7) + ' L' + 56.4 + ',' + (ty + .4) + ' L' + 58.6 + ',' + (ty + 5.6) + ' L50,' + (ty + 9.4) + ' L' + 41.4 + ',' + (ty + 5.6) + ' Z', q.collar, { w: 1.4 });
    else if (lady) { var nd = 'M46,' + (ty - 4) + ' L45.4,' + (ty - .8) + ' L42,' + (ty + .8) + ' Q50,' + (ty + 10) + ' 58,' + (ty + .8) + ' L54.6,' + (ty - .8) + ' L54,' + (ty - 4); s += p(nd + ' Z', S, { f: tone(S, -.05), n: 1 }) + ln(nd, ol(S), 1.4); } // the neck runs into the neckline as one piece of skin, under the chin
    else s += p('M44.4,' + (ty + .2) + ' Q50,' + (ty + 7.4) + ' 55.6,' + (ty + .2) + ' Q50,' + (ty - 1.6) + ' 44.4,' + (ty + .2) + ' Z', S, { w: 1.4 });
    if (q.dress) s += ln('M' + n1(50 - sw - 1.2) + ',' + n1(ty + (by - ty) * .44) + ' Q50,' + n1(ty + (by - ty) * .44 + 3) + ' ' + n1(50 + sw + 1.2) + ',' + n1(ty + (by - ty) * .44), tone(T, -.28), 2.2, .8) + ln('M' + n1(50 - hw + 2) + ',' + n1(by - 3) + ' Q50,' + n1(by + .6) + ' ' + n1(50 + hw - 2) + ',' + n1(by - 3), tone(T, .5), 2, .8);
    else if (q.belt) s += ln('M' + n1(50 - hw + 1.6) + ',' + n1(by - 1.6) + ' Q50,' + n1(by + 1.8) + ' ' + n1(50 + hw - 1.6) + ',' + n1(by - 1.6), q.belt, 3) + r(48, n1(by - 2), 4, 3.6, .8, YEL, { w: 1 });
    if (q.deco) s += q.deco(ty, by);
    // the head
    var fem = q.kind === 'long' || q.kind === 'bun' || q.kind === 'pig';
    s += (q.kind === 'long' ? '' : ci(50 - hr + .5, hy + 2, ad ? 3 : 3.6, S, { w: 2 }) + ci(50 + hr - .5, hy + 2, ad ? 3 : 3.6, S, { w: 2 })) + ci(50, hy, hr, S);
    var hb = n1(hy + hr * .78), part = 'M' + n1(50 - hr - 1.4) + ',' + hb + ' C' + (50 - hr - 4.4) + ',' + n1(hy - hr - 8) + ' ' + (50 + hr + 4.4) + ',' + n1(hy - hr - 8) + ' ' + n1(50 + hr + 1.4) + ',' + hb + ' C' + n1(50 + hr - .4) + ',' + (hy + 2) + ' ' + n1(50 + hr - 1.4) + ',' + (hy - 5) + ' ' + (50 + 6) + ',' + n1(hy - hr + 4.4) + ' Q50,' + n1(hy - hr + 2.2) + ' ' + (50 - 6) + ',' + n1(hy - hr + 4.4) + ' C' + n1(50 - hr + 1.4) + ',' + (hy - 5) + ' ' + n1(50 - hr + .4) + ',' + (hy + 2) + ' ' + n1(50 - hr - 1.4) + ',' + hb + ' Z';
    var cap = 'M' + (50 - hr - .6) + ',' + (hy + 1) + ' C' + (50 - hr - 2) + ',' + (hy - hr - 6) + ' ' + (50 + hr + 2) + ',' + (hy - hr - 6) + ' ' + (50 + hr + .6) + ',' + (hy + 1) + ' C' + (50 + hr - 5) + ',' + (hy - 9) + ' ' + (50 + 4) + ',' + (hy - 10) + ' ' + (50 - 2) + ',' + (hy - 8) + ' C' + (50 - 8) + ',' + (hy - 6) + ' ' + (50 - hr + 2) + ',' + (hy - 5) + ' ' + (50 - hr - .6) + ',' + (hy + 1) + ' Z';
    if (q.kind === 'bun') s += ci(50, hy - hr - 4, ad ? 6 : 7, HC);
    if (q.kind === 'pig') s += ci(50 - hr - 3, hy - 4, 6.4, HC) + ci(50 + hr + 3, hy - 4, 6.4, HC) + ci(50 - hr + 2, hy - 6, 2.2, RED, { f: RED, n: 1 }) + ci(50 + hr - 2, hy - 6, 2.2, RED, { f: RED, n: 1 });
    if (q.kind === 'curly') s += puff([[50 - 12, hy - 9, 7], [50 - 4, hy - 14, 7.6], [50 + 6, hy - 14, 7.6], [50 + 13, hy - 8, 7], [50 - 15, hy - 1, 5], [50 + 16, hy, 5]], HC);
    else if (q.kind === 'side') s += p('M' + (50 - hr - 1) + ',' + (hy + 3) + ' q-3,-12 5,-14 q-1,8 -1,14 z', HC, { w: 2 }) + p('M' + (50 + hr + 1) + ',' + (hy + 3) + ' q3,-12 -5,-14 q1,8 1,14 z', HC, { w: 2 });
    else if (q.kind === 'baby') s += ln('M50,' + (hy - hr) + ' q-6,-7 1,-9 q5,0 3,5', HC, 2.6);
    else if (flow) s += bl(50 - ex - 3.6, hy + 6.5, ad ? 2.6 : 3.1) + bl(50 + ex + 3.6, hy + 6.5, ad ? 2.6 : 3.1) + ladyHair(HC, hy, hr, ad ? 1 : .76);
    else s += p(ad && fem ? part : cap, HC) + ln('M' + (50 - hr + 4) + ',' + (hy - hr + 3.4) + ' q' + n1(hr * .5) + ',-4 ' + n1(hr * 1.1) + ',-1.6', tone(HC, .45), 1.8, .6);
    if (q.hat) s += q.hat(hy, hr);
    s += ey(50 - ex, hy + 1, er) + ey(50 + ex, hy + 1, er) + (flow ? '' : bl(50 - ex - 4, hy + 6.5, ad ? 2.6 : 3.2) + bl(50 + ex + 4, hy + 6.5, ad ? 2.6 : 3.2)) + (q.mo ? p('M' + (50 - 7) + ',' + (hy + 6.6) + ' q7,-4 14,0 q-7,4 -14,0 z', HC, { w: 1.4 }) : sm(50, hy + (ad ? 6.6 : 7), ad ? 3.2 : 3.6));
    if (ad && fem) s += ln('M' + n1(50 - ex - er - .4) + ',' + n1(hy + .2) + ' l-1.8,-1.4 M' + n1(50 + ex + er + .4) + ',' + n1(hy + .2) + ' l1.8,-1.4', INK, 1.3) + (q.glasses ? '' : ln('M' + (50 - ex - 2.4) + ',' + (hy - 4) + ' q2.4,-1.2 4.8,0 M' + (50 + ex - 2.4) + ',' + (hy - 4) + ' q2.4,-1.2 4.8,0', tone(HC, -.1), 1.1, .7));
    else if (ad && !q.glasses) s += ln('M' + (50 - ex - 2.6) + ',' + (hy - 3.4) + ' q2.6,-1.6 5.2,0 M' + (50 + ex - 2.6) + ',' + (hy - 3.4) + ' q2.6,-1.6 5.2,0', tone(HC, -.1), 1.5, .85);
    if (ad && fem) s += ln('M49.2,' + (hy + 4) + ' q.9,.9 1.8,0', tone(S, -.3), 1.2);
    else if (q.nose || ad) s += ln('M50.6,' + (hy + 1.6) + ' q2.4,2.6 -.6,3.8', tone(S, -.34), 1.4);
    if (q.glasses) s += '<g fill="#fff" fill-opacity=".35" stroke="' + INK + '" stroke-width="1.6"><circle cx="' + (50 - ex) + '" cy="' + (hy + 1) + '" r="4.4"/><circle cx="' + (50 + ex) + '" cy="' + (hy + 1) + '" r="4.4"/></g>' + ln('M' + (50 - ex + 4.4) + ',' + (hy + 1) + ' h' + n1(ex * 2 - 8.8), INK, 1.6);
    if (!flow) s += hl(50 - 6, hy - hr + 6, 4, 2, -20, .4);
    return q.sc ? '<g transform="translate(50 92) scale(' + q.sc + ') translate(-50 -92)">' + s + '</g>' : s; // sc: the whole figure smaller around its feet (a child with the proportions of the family, narrower as well as shorter)
  }
  // The long hair of a grown woman, as ONE shape with one outline (written for a head at 50,22.5 of radius 12.5, then moved and scaled to the head):
  // it rises over the crown, is parted at the side, frames the cheeks and falls in two locks over the shoulders. A few strand lines and one highlight.
  function ladyHair(HC, hy, hr, ky) { // ky: the hair of a child is a little shorter, or it would hide her dress
    var k = hr / 12.5, D = tone(HC, -.3), s = p('M37,52.5 C33.5,53.5 31,50 31.6,45.5 C32,41.5 34.6,39.5 34.4,35.5 C34.2,32 32.6,30 32.8,25 C33,12 40,6 50,6 C60,6 67,12 67.2,25 C67.4,30 65.8,32 65.6,35.5 C65.4,39.5 68,41.5 68.4,45.5 C69,50 66.5,53.5 63,52.5 C61,49 58.4,44 57.6,39 C57.2,36 58.8,33.5 59.8,30.5 C60.8,27.8 61.6,24.4 61.2,21 C59.4,17 52.5,14.8 45.6,14.6 C42.4,15.8 39.6,18 38.8,21 C38.4,24.4 39.2,27.8 40.2,30.5 C41.2,33.5 42.8,36 42.4,39 C41.6,44 39,49 37,52.5 Z', HC, { w: 2.2 });
    s += ln('M37.2,33 C37,37 38.6,41 37.4,47 M63.4,29 C64.2,34 62,39 63.2,44 M47,11.8 C52.5,10 59,11.8 62.6,18.6 M44.4,12.4 C41.4,13.2 38.4,15.8 37,20', D, 1, .45);
    s += ln('M37.6,14.6 Q41.6,9.4 48,8.6', tone(HC, .5), 1.8, .6);
    return '<g transform="translate(50 ' + hy + ') scale(' + n1(k * (ky && ky < 1 ? .9 : 1) * 100) / 100 + ' ' + n1(k * (ky || 1) * 100) / 100 + ') translate(-50 -22.5)">' + s + '</g>';
  }
  var FAM = {
    mother: { ad: 1, H: 84, kind: 'long', hair: '#7a3f22', top: '#ff7aa8', dress: 1, shoes: '#c93a6c' },
    father: { ad: 1, H: 90, kind: 'short', hair: '#3f2d24', top: '#3f8fe8', legs: '#3e4a78', collar: '#ffffff', belt: '#5a3a22' },
    sister: { H: 62, kind: 'pig', hair: '#7a3f22', top: '#ffd23f', dress: 1, shoes: RED },
    brother: { H: 64, kind: 'short', hair: '#3f2d24', top: GRN, legs: '#3f8fe8', bare: 0, shoes: '#ffffff' },
    grandmother: { ad: 1, H: 80, kind: 'bun', hair: '#d9dbe6', top: PUR, dress: 1, glasses: 1, shoes: '#6a4fb0' },
    grandfather: { ad: 1, H: 84, kind: 'side', hair: '#d9dbe6', top: '#e9785c', legs: '#6e5a4a', glasses: 1, mo: 1, collar: '#ffffff', belt: '#4a3a30' },
    girl: { H: 85, sc: .8, kind: 'long', hair: '#3f2d24', top: '#ff7aa8', dress: 1, shoes: PUR },
    boy: { H: 66, kind: 'curly', hair: '#a9703f', top: ORG, legs: '#3f8fe8' }
  };
  Object.keys(FAM).forEach(function (k) { add(k, 'family', function () { return person(FAM[k]); }); });
  T.person = person; T.FAM = FAM;
  // ---- the family as one picture: 'fam:brother'. A boy is always a boy; he is a brother only next to another child. So a word of the family is shown with the whole
  //      family: "me" (the child in front, in the red shirt with the star) points with an arrow at the one the word names, who stands large and in full colour;
  //      the rest of the family stand pale behind. The same "me" is in every picture, so "my" keeps one meaning. ----
  var ME = { H: 62, kind: 'curly', hair: '#3f2d24', top: RED, legs: '#3f6fb5', shoes: '#ffffff', deco: function (ty) { return p('M50,' + (ty + 7) + ' l2.2,4.6 l5,.6 l-3.7,3.4 l1,5 l-4.5,-2.5 l-4.5,2.5 l1,-5 l-3.7,-3.4 l5,-.6 z', YEL, { w: 1.2 }); } };
  var ROW = ['grandfather', 'grandmother', 'father', 'mother', 'brother', 'sister', 'baby'];
  function baby() {
    var S = '#ffd3ae', C = '#8fd0ff', s = sd(50, 24);
    s += e(34, 86, 8, 5, S, { w: 2 }) + e(66, 86, 8, 5, S, { w: 2 }) + p('M30,84 C26,66 36,58 50,58 C64,58 74,66 70,84 Q50,94 30,84 Z', C) + ci(30, 72, 4.6, S, { w: 2 }) + ci(70, 72, 4.6, S, { w: 2 });
    s += ci(33.5, 44, 4, S, { w: 2 }) + ci(66.5, 44, 4, S, { w: 2 }) + ci(50, 42, 17.5, S) + ln('M50,25 q-7,-8 1,-10 q6,0 3,6', DBR, 2.8) + ey(43, 42, 2.6) + ey(57, 42, 2.6) + bl(38, 48.5, 3.6) + bl(62, 48.5, 3.6);
    return s + ci(50, 50.5, 4.4, YEL, { w: 1.8 }) + ci(50, 50.5, 1.6, WHT, { f: '#fff', n: 1 }) + hl(43, 32, 5, 2.4, -20, .45);
  }
  add('baby', 'family', baby);
  function at(k, cx, base, sc) { return '<g transform="translate(' + n1(cx - 50 * sc) + ' ' + n1(base - 92 * sc) + ') scale(' + sc + ')">' + (k === 'me' ? person(ME) : k === 'baby' ? baby() : person(FAM[k])) + '</g>'; }
  add('fam', 'family', function (a) {
    var who = FAM[a] || a === 'baby' ? a : 'brother', rest = ROW.filter(function (k) { return k !== who; }), i, s = '<g opacity=".38">', kid = who === 'brother' || who === 'sister' || who === 'baby';
    for (i = 0; i < rest.length; i++) s += at(rest[i], 9 + i * 16.4, 47, .34);
    s += '</g>' + e(68, 66, 28, 28, '#fff3b0', { f: '#fff3b0', n: 1 }).replace('<ellipse', '<ellipse opacity=".75"');
    s += at(who, 68, 94, kid ? .62 : .7) + at('me', 21, 94, .5);
    return s + ln('M30,60 C34,50 40,47 46,50', ORG, 3.2) + p('M49.5,53 L41.6,52.6 L46.6,46.4 Z', ORG, { f: ORG, n: 1 });
  });
  // ---- more objects are added below this line ----
  // ---- people at work: the same figure with a hat and a mark of the job ----
  function capHat(c, badge) { return function (hy, hr) { return p('M' + (50 - hr - 1) + ',' + (hy - 5) + ' C' + (50 - hr) + ',' + (hy - hr - 12) + ' ' + (50 + hr) + ',' + (hy - hr - 12) + ' ' + (50 + hr + 1) + ',' + (hy - 5) + ' Z', c) + r(50 - hr - 4, hy - 9, hr * 2 + 8, 6, 3, tone(c, -.25)) + (badge ? ci(50, hy - 15, 3.6, badge, { w: 1.4 }) : ''); }; }
  // a sheaf of wheat in the right hand: stalks that fan out, an ear of grains on each, tied with a red band; the hand is drawn again over it
  function sheaf(ty) { var x = 72, y = ty + 31, W = '#e8b53a', s = '', i, t = [8], q, k; // (one stalk: Yaniv asked for a single one, not a sheaf)
    for (i = 0; i < t.length; i++) { q = '<g transform="rotate(' + t[i] + ' ' + x + ' ' + (y + 4) + ')">' + ln('M' + x + ',' + (y + 16) + ' V' + (y - 26), tone(W, -.2), 2);
      for (k = 0; k < 4; k++) q += e(x - 2.4, y - 26 - k * 4.6, 2.5, 3.4, W, { w: 1.1, t: 'rotate(-28 ' + (x - 2.4) + ' ' + (y - 26 - k * 4.6) + ')' }) + e(x + 2.4, y - 26 - k * 4.6, 2.5, 3.4, W, { w: 1.1, t: 'rotate(28 ' + (x + 2.4) + ' ' + (y - 26 - k * 4.6) + ')' });
      s += q + e(x, y - 45.6, 2.4, 3.6, W, { w: 1.1 }) + '</g>'; }
    return s + r(x - 4.6, y - 1, 9.2, 4.4, 1.6, RED, { w: 1.4 }) + ci(x - .5, y + 1, 4, '#ffd3ae', { w: 2 }); }
  function job(name, q) { q.ad = 1; add(name, 'jobs', function () { return person(q); }); }
  // the teacher stands in a class, so that she is not just a woman with glasses: a green board with chalk letters behind her, and she points at it with a stick
  add('teacher', 'jobs', function () { var B = '#2f7d5b', q = { ad: 1, H: 78, kind: 'bun', hair: '#7a3f22', top: '#3fbf9a', dress: 1, glasses: 1, shoes: '#2f8a66' };
    return r(40, 10, 57, 44, 3, '#c98a4b') + r(43.4, 13.4, 50.2, 37.2, 1.6, B, { w: 1.6 }) + '<text x="68.5" y="32" text-anchor="middle" font-family="Rubik,Arial,sans-serif" font-weight="700" font-size="14" fill="#fff" opacity=".92">ABC</text>' + ln('M52,40 h30 M52,45.4 h20', '#ffffff', 1.6, .6) + r(60, 54, 22, 3.6, 1.4, '#a86f38', { w: 1.4 }) + r(63, 51.6, 7, 2.8, 1, '#ffffff', { w: 1 })
      + '<g transform="translate(-21 0)">' + person(q) + '</g>' + ln('M50.5,72 L66,40', '#8a5a2c', 2.6) + ci(50.5, 72.4, 4, '#ffd3ae', { w: 2 }); });
  job('doctor', { H: 84, kind: 'short', hair: '#3f2d24', top: '#ffffff', legs: '#4fb0f0', shoes: '#ffffff', deco: function (ty) { return ln('M43,' + (ty + 2) + ' C40,' + (ty + 16) + ' 60,' + (ty + 16) + ' 57,' + (ty + 2), '#4a4260', 2.2) + ci(50, ty + 18, 3.4, GRY, { w: 1.6 }) + p('M56,' + (ty + 20) + ' h5 v-3 h3 v3 h3 v3 h-3 v3 h-3 v-3 h-5 z', RED, { n: 1 }); } });
  job('nurse', { H: 80, kind: 'long', hair: '#f2b544', top: '#bfe6ff', dress: 1, shoes: '#ffffff', hat: function (hy, hr) { return p('M38,' + (hy - hr + 2) + ' L40,' + (hy - hr - 9) + ' H60 L62,' + (hy - hr + 2) + ' Z', WHT, { w: 2 }) + p('M48,' + (hy - hr - 5) + ' h4 v2 h2 v3 h-2 v2 h-4 v-2 h-2 v-3 h2 z', RED, { n: 1 }); } });
  job('farmer', { H: 84, kind: 'short', hair: '#a9703f', top: '#e8553f', legs: '#3f6fb5', shoes: '#6e4526', hat: function (hy, hr) { return e(50, hy - hr + 4, hr + 11, 5, '#f5d27a') + p('M' + (50 - hr + 3) + ',' + (hy - hr + 4) + ' C' + (50 - hr + 4) + ',' + (hy - hr - 12) + ' ' + (50 + hr - 4) + ',' + (hy - hr - 12) + ' ' + (50 + hr - 3) + ',' + (hy - hr + 4) + ' Z', '#f5d27a'); }, deco: function (ty, by) { return p('M41,' + (ty + 12) + ' H59 V' + n1(by + 2) + ' H41 Z', '#3f6fb5', { w: 1.8 }) + ln('M42,' + (ty + 12) + ' L40,' + (ty + 1) + ' M58,' + (ty + 12) + ' L60,' + (ty + 1), '#3f6fb5', 3.4) + ci(43.6, ty + 15, 1.6, YEL, { n: 1 }) + ci(56.4, ty + 15, 1.6, YEL, { n: 1 }) + sheaf(ty); } });
  job('cook', { H: 82, kind: 'short', hair: '#3f2d24', top: '#ffffff', legs: '#4a4260', mo: 1, hat: function (hy, hr) { return puff([[41, hy - hr - 9, 7.5], [50, hy - hr - 12, 8.5], [59, hy - hr - 9, 7.5]], '#ffffff', { s: '#9fb0c8' }) + r(39, hy - hr - 6, 22, 9, 2, WHT); }, deco: function (ty) { return ci(50, ty + 10, 1.8, GRY, { n: 1 }) + ci(50, ty + 17, 1.8, GRY, { n: 1 }); } });
  job('police', { H: 84, kind: 'short', hair: '#3f2d24', top: '#2f4a8a', legs: '#263c70', hat: capHat('#2f4a8a', YEL), deco: function (ty) { return p('M56,' + (ty + 8) + ' l1.6,3.4 l3.6,.4 l-2.6,2.4 l.6,3.6 l-3.2,-1.8 l-3.2,1.8 l.6,-3.6 l-2.6,-2.4 l3.6,-.4 z', YEL, { w: 1.2 }) + r(38, ty + 21, 24, 4, 1, '#1a2850', { n: 1 }); } });
  job('firefighter', { H: 84, kind: 'short', hair: '#7a3f22', top: '#e8553f', legs: '#4a4260', hat: function (hy, hr) { return p('M' + (50 - hr - 2) + ',' + (hy - 6) + ' C' + (50 - hr) + ',' + (hy - hr - 13) + ' ' + (50 + hr) + ',' + (hy - hr - 13) + ' ' + (50 + hr + 2) + ',' + (hy - 6) + ' Z', YEL) + r(50 - hr - 6, hy - 9, hr * 2 + 12, 5.4, 2.6, tone(YEL, -.2)) + p('M46,' + (hy - 13) + ' h8 v5 l-4,3 l-4,-3 z', RED, { w: 1.4 }); }, deco: function (ty, by) { return r(37.6, ty + 16, 24.8, 4.4, 0, YEL, { n: 1 }) + r(38, n1(by - 6), 24, 4.4, 0, YEL, { n: 1 }); } });
  job('pilot', { H: 84, kind: 'short', hair: '#a9703f', top: '#34406e', legs: '#34406e', hat: capHat('#ffffff', YEL), deco: function (ty) { return p('M48,' + (ty + 1) + ' h4 l1.4,12 l-3.4,4 l-3.4,-4 z', RED, { w: 1.2 }) + ln('M39,' + (ty + 5) + ' l6,2 M61,' + (ty + 5) + ' l-6,2', YEL, 2.6); } });
  job('clown', { H: 80, kind: 'curly', hair: '#ff5a3c', top: '#ffd23f', legs: '#8e5cff', shoes: RED, deco: function (ty) { return ci(44, ty + 12, 3, RED, { n: 1 }) + ci(56, ty + 12, 3, BLU, { n: 1 }) + ci(50, ty + 21, 3, GRN, { n: 1 }) + p('M40,' + (ty + 1) + ' l10,5 l10,-5 l-2,9 l-8,-3 l-8,3 z', PNK, { w: 1.6 }); }, hat: function (hy) { return ci(50, hy + 4, 4.2, RED, { w: 1.6 }); } });
  job('king', { H: 82, kind: 'short', hair: '#7a3f22', top: '#8e5cff', dress: 1, mo: 1, shoes: '#6a4fb0', hat: function (hy, hr) { return p('M38,' + (hy - hr + 3) + ' L36,' + (hy - hr - 12) + ' L43,' + (hy - hr - 5) + ' L50,' + (hy - hr - 14) + ' L57,' + (hy - hr - 5) + ' L64,' + (hy - hr - 12) + ' L62,' + (hy - hr + 3) + ' Z', YEL) + ci(50, hy - hr - 3, 2.2, RED, { n: 1 }); }, deco: function (ty, by) { return r(46, ty + 2, 8, n1(by - ty - 2), 0, WHT, { n: 1 }) + ci(50, ty + 9, 1.5, DRK, { n: 1 }) + ci(50, ty + 17, 1.5, DRK, { n: 1 }); } });
  job('queen', { H: 80, kind: 'long', hair: '#3f2d24', top: '#ff7aa8', dress: 1, shoes: '#c93a6c', hat: function (hy, hr) { return p('M39,' + (hy - hr + 3) + ' L37,' + (hy - hr - 10) + ' L44,' + (hy - hr - 4) + ' L50,' + (hy - hr - 12) + ' L56,' + (hy - hr - 4) + ' L63,' + (hy - hr - 10) + ' L61,' + (hy - hr + 3) + ' Z', YEL) + ci(50, hy - hr - 2, 2.2, BLU, { n: 1 }); }, deco: function (ty) { return ci(50, ty + 5, 2.6, YEL, { w: 1.2 }); } });
  // ---- a child in a pose: 'kid:run' (a boy) or 'kid:run-g' (a girl). The pose is a table of joints. ----
  //        head     neck     hip      left arm (elbow, hand)   right arm               left leg (knee, foot)   right leg
  var POSE = {
    stand: [50, 22, 50, 37, 50, 62, 39, 50, 37, 62, 61, 50, 63, 62, 45, 76, 44, 89, 55, 76, 56, 89],
    walk: [50, 22, 50, 37, 50, 62, 41, 50, 46, 61, 59, 50, 55, 62, 43, 76, 35, 88, 57, 76, 65, 88],
    run: [42, 22, 46, 36, 54, 60, 36, 42, 28, 34, 60, 50, 70, 44, 42, 68, 44, 86, 66, 70, 82, 64],
    jump: [50, 14, 50, 29, 50, 52, 37, 24, 30, 10, 63, 24, 70, 10, 40, 62, 46, 74, 60, 62, 54, 74],
    sit: [44, 30, 44, 45, 44, 68, 40, 56, 52, 64, 52, 56, 60, 66, 60, 68, 62, 88, 64, 72, 68, 89],
    sleep: [20, 72, 32, 76, 60, 78, 42, 70, 52, 72, 44, 82, 54, 82, 74, 76, 90, 78, 76, 82, 92, 84],
    eat: [50, 22, 50, 37, 50, 62, 39, 50, 37, 62, 62, 46, 56, 34, 45, 76, 44, 89, 55, 76, 56, 89],
    drink: [50, 22, 50, 37, 50, 62, 39, 50, 37, 62, 63, 44, 58, 31, 45, 76, 44, 89, 55, 76, 56, 89],
    read: [50, 22, 50, 37, 50, 62, 37, 48, 42, 54, 63, 48, 58, 54, 45, 76, 44, 89, 55, 76, 56, 89],
    write: [44, 26, 44, 41, 44, 62, 38, 52, 48, 58, 54, 50, 62, 58, 40, 76, 40, 89, 50, 76, 50, 89],
    sing: [50, 22, 50, 37, 50, 62, 38, 48, 32, 40, 62, 46, 56, 38, 45, 76, 44, 89, 55, 76, 56, 89],
    dance: [50, 20, 50, 35, 52, 60, 36, 30, 28, 18, 64, 42, 76, 46, 45, 74, 42, 89, 62, 70, 74, 78],
    swim: [22, 58, 34, 62, 64, 64, 30, 52, 12, 50, 44, 72, 34, 78, 78, 60, 94, 56, 78, 68, 94, 72],
    climb: [50, 22, 50, 37, 50, 60, 40, 34, 40, 20, 60, 40, 60, 28, 42, 70, 42, 82, 58, 64, 58, 74],
    clap: [50, 22, 50, 37, 50, 62, 40, 48, 48, 44, 60, 48, 52, 44, 45, 76, 44, 89, 55, 76, 56, 89],
    wave: [50, 22, 50, 37, 50, 62, 39, 50, 37, 62, 64, 34, 70, 18, 45, 76, 44, 89, 55, 76, 56, 89],
    throw: [48, 22, 48, 37, 50, 62, 38, 48, 30, 54, 62, 30, 70, 16, 44, 76, 38, 89, 58, 76, 62, 89],
    kick: [46, 22, 46, 37, 48, 62, 36, 46, 28, 52, 58, 48, 66, 54, 44, 76, 42, 89, 60, 70, 76, 72]
  };
  function kid(arg) {
    var a = String(arg || 'stand').split('-'), name = POSE[a[0]] ? a[0] : 'stand', girl = a[1] === 'g', P = POSE[name], S = '#ffd3ae', top = girl ? '#ff7aa8' : '#3fbf9a', leg = girl ? '#8e5cff' : '#3f6fb5', hair = girl ? '#7a3f22' : '#3f2d24', shoe = girl ? RED : '#ffffff';
    var hx = P[0], hy = P[1], s = '', back = '', front = '', lie = name === 'sleep' || name === 'swim';
    function limb(x0, y0, i, c, w) { return tl('M' + x0 + ',' + y0 + ' L' + P[i] + ',' + P[i + 1] + ' L' + P[i + 2] + ',' + P[i + 3], c, w); }
    function foot(i) { return e(P[i + 2] + (lie ? 0 : 2), P[i + 3] + 1, 6, 3.6, shoe, { w: 1.8 }); }
    function hand(i) { return ci(P[i + 2], P[i + 3], 3.8, S, { w: 1.8 }); }
    if (name === 'sit') back = r(32, 70, 26, 6, 3, '#e0994c') + r(34, 76, 5, 15, 2, '#e0994c') + r(51, 76, 5, 15, 2, '#e0994c');
    if (name === 'sleep') back = r(4, 80, 92, 10, 4, '#e0994c') + e(20, 78, 14, 6, WHT);
    if (name === 'climb') back = tl('M34,92 L38,6 M66,92 L62,6', '#e0994c', 4) + tl('M37,20 H63 M36,36 H64 M36,52 H64 M35,68 H65 M35,84 H65', '#e0994c', 3.4);
    if (name === 'write') front = r(34, 60, 62, 7, 3, '#e0994c') + r(84, 66, 6, 25, 2, '#e0994c') + p('M54,54 l18,-2 l2,8 l-18,2 z', WHT, { w: 1.6 }) + tl('M62,58 L70,48', YEL, 1.6);
    if (name === 'eat') front = ci(57, 31, 5.4, RED, { w: 1.6 });
    if (name === 'drink') front = p('M54,22 h10 l-1.6,11 h-6.8 z', '#6cc6ff', { w: 1.6 });
    if (name === 'read') front = p('M34,48 L50,52 L66,48 V60 L50,64 L34,60 Z', RED, { w: 2 }) + ln('M50,52 V64', ol(RED), 1.6);
    if (name === 'sing') front = r(53, 30, 6, 10, 3, DRK, { w: 1.4 }) + ln('M74,14 v12 M74,14 l8,-2 v10', PUR, 2.4) + ci(71, 27, 3.4, PUR, { n: 1 }) + ci(79, 23, 3.4, PUR, { n: 1 });
    if (name === 'dance') front = ln('M80,16 v12 M80,16 l8,-2 v10', PNK, 2.4) + ci(77, 29, 3.4, PNK, { n: 1 }) + ci(85, 25, 3.4, PNK, { n: 1 }) + ln('M14,40 q-4,4 0,8 M10,36 q-6,8 0,16', '#9fb0c8', 2);
    if (name === 'clap') front = ln('M50,36 v-5 M44,38 l-4,-4 M56,38 l4,-4', ORG, 2.4);
    if (name === 'wave') front = ln('M76,12 q4,4 2,9 M80,8 q7,7 3,16', '#9fb0c8', 2);
    if (name === 'throw') front = ci(78, 10, 6, ORG, { w: 1.8 }) + ln('M70,22 q2,-4 5,-6', '#9fb0c8', 2);
    if (name === 'kick') front = ci(86, 72, 7, WHT, { w: 1.8 }) + ci(86, 72, 2.6, DRK, { n: 1, f: '#3a3448' });
    if (name === 'jump') back = ln('M36,84 v-8 M50,88 v-10 M64,84 v-8', '#9fb0c8', 2.4);
    if (name === 'run') back = ln('M84,38 h10 M86,48 h10 M82,28 h8', '#9fb0c8', 2.4);
    s = sd(lie ? 54 : P[4], lie ? 40 : 20, 92, name === 'jump' ? 2.4 : 3.4) + back;
    s += limb(P[4] + 3, P[5], 18, tone(leg, -.14), 5.4) + foot(18) + limb(P[2] + 3, P[3] + 3, 10, tone(top, -.14), 4.4) + hand(10);
    s += tl('M' + P[2] + ',' + (P[3] + 2) + ' L' + P[4] + ',' + P[5], top, 15) + (girl && !lie ? p('M' + (P[4] - 11) + ',' + (P[5] - 8) + ' L' + (P[4] - 15) + ',' + (P[5] + 7) + ' Q' + P[4] + ',' + (P[5] + 11) + ' ' + (P[4] + 15) + ',' + (P[5] + 7) + ' L' + (P[4] + 11) + ',' + (P[5] - 8) + ' Z', top, { w: 2 }) : '');
    s += limb(P[4] - 3, P[5], 14, leg, 5.4) + foot(14);
    if (girl) s += ci(hx - 14, hy + 2, 6, hair) + ci(hx + 14, hy + 2, 6, hair);
    s += ci(hx, hy, 14, S) + p('M' + (hx - 14.4) + ',' + (hy + 1) + ' C' + (hx - 16) + ',' + (hy - 20) + ' ' + (hx + 16) + ',' + (hy - 20) + ' ' + (hx + 14.4) + ',' + (hy + 1) + ' C' + (hx + 9) + ',' + (hy - 8) + ' ' + (hx - 6) + ',' + (hy - 8) + ' ' + (hx - 14.4) + ',' + (hy + 1) + ' Z', hair);
    if (name === 'sleep') s += ln('M' + (hx - 7) + ',' + (hy + 2) + ' q2.4,2 4.8,0 M' + (hx + 2) + ',' + (hy + 2) + ' q2.4,2 4.8,0', INK, 1.8) + '<text x="36" y="56" font-family="Rubik,Arial,sans-serif" font-weight="700" font-size="15" fill="#6aa8ee">z</text><text x="46" y="44" font-family="Rubik,Arial,sans-serif" font-weight="700" font-size="20" fill="#6aa8ee">Z</text>';
    else s += ey(hx - 5, hy + 1, 2.3) + ey(hx + 5, hy + 1, 2.3);
    s += bl(hx - 9, hy + 6, 2.8) + bl(hx + 9, hy + 6, 2.8) + (name === 'sing' || name === 'eat' ? e(hx, hy + 8, 2.6, 3, '#b5304a', { w: 1.2 }) : name === 'sleep' ? '' : sm(hx, hy + 6.4, 3.2));
    s += limb(P[2] - 3, P[3] + 3, 6, top, 4.4) + hand(6) + front;
    if (name === 'sleep') s += p('M38,70 H96 V88 H38 Q34,79 38,70 Z', '#6aa8ee', { w: 2 }) + ln('M46,76 h42', '#fff', 2.4, .5);
    if (name === 'swim') s += p('M0,70 q8,-7 16,0 t16,0 t16,0 t16,0 t16,0 t20,0 V94 H0 Z', '#4fb0f0', { w: 2 }) + ln('M10,82 q6,-4 12,0 M56,84 q6,-4 12,0', '#fff', 2.4, .8);
    return s;
  }
  add('kid', 'actions', kid);
  // ---- a feeling as a face: 'feel:happy' ----
  add('feel', 'feelings', function (a) {
    var F = { happy: '#ffd23f', sad: '#8fc4f2', angry: '#ff7a5c', tired: '#c9b8f2', scared: '#b9e6d0', surprised: '#ffc27a', sick: '#b8de7a', hot: '#ff9a6b', cold: '#a8dcf7' }, c = F[a] || F.happy, s = sd(50, 26) + ci(50, 54, 34, c), E = ey(38, 48, 4) + ey(62, 48, 4);
    if (a === 'sad') s += E + ln('M30,40 l10,-4 M70,40 l-10,-4', INK, 2.6) + ln('M38,72 q12,-10 24,0', INK, 3) + p('M66,54 q-5,8 0,10 q5,-2 0,-10 z', '#4fb0f0', { w: 1.4 });
    else if (a === 'angry') s += E + ln('M28,36 l14,6 M72,36 l-14,6', INK, 3.4) + ln('M38,72 q12,-8 24,0', INK, 3) + ln('M78,22 l6,-6 M84,26 l8,-2', RED, 2.6);
    else if (a === 'tired') s += ln('M32,50 q6,4 12,0 M56,50 q6,4 12,0', INK, 3) + e(50, 70, 6, 7.4, '#b5304a', { w: 1.6 }) + '<text x="74" y="26" font-family="Rubik,Arial,sans-serif" font-weight="700" font-size="20" fill="#6a5a9a">Z</text><text x="88" y="14" font-family="Rubik,Arial,sans-serif" font-weight="700" font-size="13" fill="#6a5a9a">z</text>';
    else if (a === 'scared') s += ci(38, 48, 8, WHT, { w: 1.8 }) + ci(62, 48, 8, WHT, { w: 1.8 }) + ey(38, 49, 3) + ey(62, 49, 3) + ln('M36,70 q4,-5 7,0 t7,0 t7,0 t7,0', INK, 2.8) + ln('M30,34 l8,-3 M70,34 l-8,-3', INK, 2.4);
    else if (a === 'surprised') s += ci(38, 46, 7, WHT, { w: 1.8 }) + ci(62, 46, 7, WHT, { w: 1.8 }) + ey(38, 46, 3.2) + ey(62, 46, 3.2) + e(50, 70, 7, 9, '#b5304a', { w: 1.8 }) + ln('M30,30 q8,-6 14,-2 M70,30 q-8,-6 -14,-2', INK, 2.4);
    else if (a === 'sick') s += ln('M32,48 l10,3 M68,48 l-10,3', INK, 3) + ln('M38,70 q6,-5 12,0 t12,0', INK, 2.8) + tl('M56,70 L78,82', WHT, 3) + ci(79, 83, 3.4, RED, { w: 1.4 });
    else if (a === 'hot') s += E + e(50, 70, 8, 6, '#b5304a', { w: 1.6 }) + p('M50,72 q-4,8 0,10 q4,-2 0,-10 z', '#ff8fb1', { n: 1 }) + p('M22,30 q-5,8 0,10 q5,-2 0,-10 z M80,36 q-5,8 0,10 q5,-2 0,-10 z', '#4fb0f0', { w: 1.4 });
    else if (a === 'cold') s += E + ln('M38,70 l4,-4 l4,4 l4,-4 l4,4 l4,-4 l4,4', INK, 2.6) + r(18, 76, 64, 13, 6, RED) + r(60, 80, 12, 16, 3, RED) + ln('M8,40 l6,4 M8,54 h7 M92,40 l-6,4 M92,54 h-7', '#6aa8ee', 2.4);
    else s += ln('M32,48 q6,-7 12,0 M56,48 q6,-7 12,0', INK, 3) + p('M34,62 q16,18 32,0 z', '#b5304a', { w: 2 }) + p('M42,71 q8,5 16,0 q-8,-4 -16,0 z', '#ff8fb1', { n: 1 });
    return s + bl(28, 60, 5) + bl(72, 60, 5) + hl(34, 32, 9, 4.4, -30, .5);
  });
  // ---- the pictures of the pages of the body: a whole child and a big face. parts: the places the page points at (x, y, radius) ----
  add('bodyfig', 'body', function () { return person({ H: 86, kind: 'short', hair: '#7a3f22', top: '#ff9a2e', legs: '#3f8fe8', bare: 0, nose: 1, shoes: '#e8413c' }); },
    { parts: { head: [50, 21, 15], arm: [31, 47, 7], hand: [30, 62, 6], tummy: [50, 50, 8], leg: [44.5, 75, 7], foot: [57, 89.5, 6.5] } });
  add('bigface', 'body', function () {
    var S = '#ffd3ae', H = '#7a3f22';
    return ci(17, 56, 8, S) + ci(83, 56, 8, S) + ln('M15,53 q4,3 2,8 M85,53 q-4,3 -2,8', tone(S, -.3), 1.8) + ci(50, 54, 34, S) + p('M16,52 C10,4 90,4 84,52 C78,30 66,24 50,30 C34,24 22,30 16,52 Z', H) +
      ci(37, 52, 6.4, WHT, { w: 1.8 }) + ci(63, 52, 6.4, WHT, { w: 1.8 }) + ey(38, 53, 3.6) + ey(62, 53, 3.6) + ln('M30,43 q7,-4 13,-1 M70,43 q-7,-4 -13,-1', H, 2.4) + ln('M51,56 q5,7 -1,9', tone(S, -.35), 2.4) + p('M36,70 q14,14 28,0 z', '#b5304a', { w: 2 }) + p('M39,70.6 h22 q-2,4 -4,5 h-14 q-2,-1 -4,-5 z', WHT, { n: 1 }) + bl(28, 64, 5) + bl(72, 64, 5) + hl(36, 20, 9, 3, -20, .35);
  }, { parts: { hair: [50, 17, 11], eye: [63, 52, 8], ear: [83, 56, 8], nose: [50, 60, 6], mouth: [50, 74, 9] } });
});
