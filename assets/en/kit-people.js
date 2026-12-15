// The 2D illustration kit of the English learning pages: people, the family, the body, actions and feelings. Needs kit.js; every object is drawn by the rules written there.
EnKit.ext('people', function (T) {
  'use strict';
  var add = T.add, p = T.p, e = T.e, ci = T.ci, r = T.r, ln = T.ln, hl = T.hl, sd = T.sd, ey = T.ey, bl = T.bl, sm = T.sm, puff = T.puff, tone = T.tone, ol = T.ol, G = T.G, def = T.def, n1 = T.n1, g = T.g, wheel = T.wheel, face = T.face, leaf = T.leaf, tl = T.tl, C = T.C, COL = T.COL,
    INK = C.INK, DEEP = C.DEEP, RED = C.RED, ORG = C.ORG, YEL = C.YEL, GRN = C.GRN, DGR = C.DGR, BLU = C.BLU, SKY = C.SKY, PUR = C.PUR, PNK = C.PNK, BRN = C.BRN, DBR = C.DBR, TAN = C.TAN, CRM = C.CRM, WHT = C.WHT, GRY = C.GRY, DRK = C.DRK;
  // q: H the height in units, skin, hair, kind (short | long | bun | pig | curly | side | baby), top, dress (1: a dress), legs, shoes, glasses, mo (a moustache),
  //    ad (1: a grown-up: a smaller head on a neck, wider shoulders, longer legs, a nose and brows; a child keeps the big round head), collar (a colour), belt (a colour)
  //    for the uniforms of the jobs (a figure that passes none of these is drawn as before): fem (1: the face and the parted hair of a woman, with any kind of hair),
  //    back(ty, by, hy, hr) (drawn behind the whole figure: a cape, a ponytail, the neck flap of a helmet), armL(ty) / armR(ty) (another pose of an arm: [path, hand x, hand y])
  function person(q) {
    var ad = q.ad, H = q.H || 82, top = 92 - H, hr = q.hr || (ad ? 12.5 : 15), hy = top + hr + 2, nk = ad ? 5 : 0, ty = hy + hr - 3 + nk, by = q.dress ? 92 - (ad ? 20 : 16) : ty + (88 - ty) * (ad ? .5 : .56), s = sd(50, ad ? 22 : 20), hw = q.dress ? (ad ? 18 : 19) : (ad ? 13.5 : 14.5), sw = ad ? 13.5 : 12, S = q.skin || '#ffd3ae', HC = q.hair || DBR, T = q.top || BLU, Lc = q.legs || '#4a5a8a', al = ad ? 29 : 26, ex = ad ? (q.kind === 'long' ? 4.7 : 5) : (q.kind === 'long' ? 5.6 : 6), er = ad ? 2.1 : 2.4;
    var AL = q.armL && q.armL(ty), AR = q.armR && q.armR(ty);
    function arm(d, c) { var cu = d < 0 ? AL : AR, a = cu ? cu[0] : 'M' + (50 + d * sw) + ',' + (ty + 5) + ' C' + (50 + d * (sw + 8)) + ',' + (ty + 8) + ' ' + (50 + d * (sw + 10)) + ',' + (ty + al - 6) + ' ' + (50 + d * (sw + 8)) + ',' + (ty + al); return p(a, T, { f: 'none', s: ol(T), w: 9.4 }) + ln(a, c, 5.4); }
    var HB = tone(HC, -.16); // the long hair behind the head: one flat darker tone, so it reads as hair in the shade and not as glass
    var flow = q.kind === 'long', lady = ad && flow; // long hair, of a woman and of a girl: ONE head of hair, drawn over the face and the shoulders (see ladyHair); lady: the neck of a grown woman
    if (q.back) s += q.back(ty, by, hy, hr);
    if (flow) s += r(39, hy + 2, 22, hr + 6, 3, HB, { f: HB, n: 1 }); // the hair behind the neck, in the shade
    // legs and shoes (a shoe has a sole)
    s += r(40.5, n1(by - 3), 8, n1(90 - by), 3.6, q.dress || q.bare ? S : Lc) + r(51.5, n1(by - 3), 8, n1(90 - by), 3.6, q.dress || q.bare ? S : Lc);
    s += e(43, 89.5, 7, 3.6, q.shoes || DRK) + e(57, 89.5, 7, 3.6, q.shoes || DRK) + ln('M37.6,91.4 h10.8 M51.6,91.4 h10.8', tone(q.shoes || DRK, -.35), 1.4, .7);
    // arms, the neck, then the body over the shoulders
    s += arm(-1, T) + arm(1, tone(T, -.12)) + ci(AL ? AL[1] : 50 - sw - 8, AL ? AL[2] : n1(ty + al + 2), 4, S, { w: 2 }) + ci(AR ? AR[1] : 50 + sw + 8, AR ? AR[2] : n1(ty + al + 2), 4, S, { w: 2 });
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
    var fem = q.kind === 'long' || q.kind === 'bun' || q.kind === 'pig' || q.fem;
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
  // ---- people at work: the same figure in the whole uniform of the job, with its hat and with its tool in the hand ----
  // Each of them is the grown-up of 84 units (the head at 50,22.5 with a radius of 12.5; the shoulders at y 39 from x 36.5 to 63.5; the hands at 28.5,68 and 71.5,68;
  // the hips at y 62.5; the feet at y 90), made smaller around the feet (sc) where a hat or a tool needs room. So the clothes are written in the plain numbers of that figure.
  var SK = '#ffd3ae', SIL = '#eef1f7', NIGHT = '#1d2340';
  function job(name, q) { q.ad = 1; q.H = 84; add(name, 'jobs', function () { return person(q); }); }
  function hnd(x, y, c) { return ci(x, y, 4, c || SK, { w: 2 }); }
  function armD(d) { return 'M' + (50 + d * 13.5) + ',42 C' + (50 + d * 21.5) + ',45 ' + (50 + d * 23.5) + ',60 ' + (50 + d * 21.5) + ',66'; }
  // a band around a sleeve: at units along the arm from the shoulder, len long
  function band(d, at, len, c, w) { return '<path d="' + armD(d) + '" fill="none" stroke="' + c + '" stroke-width="' + (w || 5.6) + '" stroke-dasharray="' + len + ' 99" stroke-dashoffset="' + (-at) + '"/>'; }
  // a jacket or a coat over the body, down to y1 where it is w1 wide to each side
  function coat(c, y1, w1) { return p('M36.5,39 Q50,34 63.5,39 L' + (50 + w1) + ',' + y1 + ' Q50,' + (y1 + 3.6) + ' ' + (50 - w1) + ',' + y1 + ' Z', c); }
  function neck() { return p('M44.4,37.2 Q50,44.4 55.6,37.2 Q50,35.4 44.4,37.2 Z', SK, { w: 1.4 }); }
  // the two lapels of a jacket, down to the point of the V at y1
  function lapels(c, y1) { return p('M42.6,36.6 L37.8,45.6 L50,' + (y1 + 1) + ' L44.8,42 Z', c, { w: 1.4 }) + p('M57.4,36.6 L62.2,45.6 L50,' + (y1 + 1) + ' L55.2,42 Z', c, { w: 1.4 }); }
  // boots over the legs, from y0 down
  function boots(c, y0) { return r(39.7, y0, 9.6, 88 - y0, 2.6, c, { w: 2 }) + r(50.7, y0, 9.6, 88 - y0, 2.6, c, { w: 2 }) + e(42.6, 89.2, 7.8, 4, c) + e(57.4, 89.2, 7.8, 4, c) + ln('M36.4,91.6 h12 M51.6,91.6 h12', tone(c, -.4), 1.6, .8) + hl(41, 88, 2.4, 1, -10, .4) + hl(55.8, 88, 2.4, 1, -10, .4); }
  function star(x, y, R, c, o) { var d = '', i, a, k; for (i = 0; i < 10; i++) { a = Math.PI * (i / 5 - .5); k = i % 2 ? R * .46 : R; d += (i ? 'L' : 'M') + n1(x + k * Math.cos(a)) + ',' + n1(y + k * Math.sin(a)) + ' '; } return p(d + 'Z', c, o); }
  function cross(x, y, k, c) { return p('M' + n1(x - k) + ',' + n1(y - 3 * k) + ' h' + n1(2 * k) + ' v' + n1(2 * k) + ' h' + n1(2 * k) + ' v' + n1(2 * k) + ' h' + n1(-2 * k) + ' v' + n1(2 * k) + ' h' + n1(-2 * k) + ' v' + n1(-2 * k) + ' h' + n1(-2 * k) + ' v' + n1(-2 * k) + ' h' + n1(2 * k) + ' z', c, { f: c, n: 1 }); }
  function ermine(list) { var s = '', i; for (i = 0; i < list.length; i += 2) s += '<ellipse cx="' + list[i] + '" cy="' + list[i + 1] + '" rx=".9" ry="1.5" fill="#3a3448"/>'; return s; } // the black tails on the white fur
  // a peaked cap of a uniform: a wide top, a band, a badge in front, a dark shiny peak over the forehead
  function cap(c, bandc, badge) { return function () { return p('M36.6,14.6 C31.6,6 38,.8 50,.8 C62,.8 68.4,6 63.4,14.6 Z', c) + p('M36.2,12.8 Q50,9.6 63.8,12.8 L63.6,16.6 Q50,13.4 36.4,16.6 Z', bandc, { w: 1.6 }) + badge + p('M36.8,16 Q50,12.8 63.2,16 Q60.4,19.6 50,18.4 Q39.6,19.6 36.8,16 Z', NIGHT, { w: 1.6 }) + hl(45, 16.4, 4, .8, -6, .35); }; }
  // one stalk of wheat in the right hand (Yaniv asked for a single stalk, not a sheaf): an ear of grains on it; the hand is drawn again over it
  function sheaf(ty) { var x = 72, y = ty + 31, W = '#e8b53a', s = '', i, t = [8], q, k;
    for (i = 0; i < t.length; i++) { q = '<g transform="rotate(' + t[i] + ' ' + x + ' ' + (y + 4) + ')">' + ln('M' + x + ',' + (y + 16) + ' V' + (y - 26), tone(W, -.2), 2);
      for (k = 0; k < 4; k++) q += e(x - 2.4, y - 26 - k * 4.6, 2.5, 3.4, W, { w: 1.1, t: 'rotate(-28 ' + (x - 2.4) + ' ' + (y - 26 - k * 4.6) + ')' }) + e(x + 2.4, y - 26 - k * 4.6, 2.5, 3.4, W, { w: 1.1, t: 'rotate(28 ' + (x + 2.4) + ' ' + (y - 26 - k * 4.6) + ')' });
      s += q + e(x, y - 45.6, 2.4, 3.6, W, { w: 1.1 }) + '</g>'; }
    return s + r(x - 4.6, y - 1, 9.2, 4.4, 1.6, RED, { w: 1.4 }) + ci(x - .5, y + 1, 4, '#ffd3ae', { w: 2 }); }
  // the teacher stands in a class, so that she is not just a woman with glasses: a green board with chalk letters behind her, and she points at it with a stick
  add('teacher', 'jobs', function () { var B = '#2f7d5b', q = { ad: 1, H: 78, kind: 'bun', hair: '#7a3f22', top: '#3fbf9a', dress: 1, glasses: 1, shoes: '#2f8a66', collar: '#ffffff', deco: function (ty) { return ci(50, ty + 13.4, 1.3, WHT, { w: .9 }) + ci(50, ty + 18.4, 1.3, WHT, { w: .9 }) + ci(50, ty + 23.4, 1.3, WHT, { w: .9 }); } };
    return r(40, 10, 57, 44, 3, '#c98a4b') + r(43.4, 13.4, 50.2, 37.2, 1.6, B, { w: 1.6 }) + '<text x="68.5" y="32" text-anchor="middle" font-family="Rubik,Arial,sans-serif" font-weight="700" font-size="14" fill="#fff" opacity=".92">ABC</text>' + ln('M52,40 h30 M52,45.4 h20', '#ffffff', 1.6, .6) + r(60, 54, 22, 3.6, 1.4, '#a86f38', { w: 1.4 }) + r(63, 51.6, 7, 2.8, 1, '#ffffff', { w: 1 })
      + '<g transform="translate(-21 0)">' + person(q) + '</g>' + ln('M50.5,72 L66,40', '#8a5a2c', 2.6) + ci(50.5, 72.4, 4, '#ffd3ae', { w: 2 }); });
  // the doctor: a white coat with lapels over a green top, a stethoscope round her neck with its silver chest piece, a clipboard in the hand
  job('doctor', { kind: 'short', fem: 1, hair: '#33272e', top: '#ffffff', legs: '#27b3a7', shoes: '#ffffff',
    back: function () { return p('M34.4,24 C33,6 67,6 65.6,24 L66.2,33 Q66.2,37 62,37 H38 Q33.8,37 33.8,33 Z', '#33272e', { w: 2.2 }); }, // her hair, cut at the chin
    deco: function () { var W = WHT, O = ol(WHT), TL = '#27b3a7', T = '#4a4260', s = coat(W, 71.5, 16) + p('M41.6,37.4 H58.4 L50,58 Z', TL, { w: 1.4 }) + neck() + lapels(W, 58);
      s += ln('M50,59 V74', O, 1.3) + ci(52.8, 62.5, 1.3, GRY, { w: .8 }) + ci(52.8, 68, 1.3, GRY, { w: .8 }) + r(37.4, 62, 8.2, 7.2, 1.4, W, { w: 1.3 }) + r(54.6, 62, 8.2, 7.2, 1.4, W, { w: 1.3 });
      s += ln('M45,37.8 C42.2,40.5 41.6,46 42.8,51', T, 2.2) + ln('M42.8,51 l-2.2,4.2 M42.8,51 l2.4,4', T, 1.6) + ci(40.5, 55.6, 1.3, GRY, { w: .8 }) + ci(45.3, 55.4, 1.3, GRY, { w: .8 });
      s += ln('M55,37.8 C57.8,40.5 58.6,46 57.6,52.5', T, 2.2) + ci(57.6, 56, 3.8, GRY, { w: 1.6 }) + ci(57.6, 56, 1.6, WHT, { w: .9 });
      s += '<g transform="rotate(-7 21 62)">' + r(12.6, 51, 15.6, 20.6, 1.6, '#c98a4b', { w: 1.8 }) + r(14.4, 54, 12, 15.6, .8, WHT, { w: 1 }) + r(17, 49.6, 6.8, 3.6, 1, GRY, { w: 1.2 }) + ln('M16.2,58 h8.4 M16.2,61.2 h5.6', '#9aa3ba', 1.1) + ln('M15.8,66 h2.2 l1.4,-3 l1.8,5 l1.4,-2 h2.4', RED, 1.2) + '</g>';
      return s + hnd(28.2, 67.6); } });
  // the nurse: a cap with a red cross, a blue dress under a white apron, a red first-aid bag in the hand
  job('nurse', { sc: .95, kind: 'long', hair: '#f2b544', top: '#3fb6e0', dress: 1, shoes: '#ffffff',
    hat: function () { return p('M38.4,13.6 L40.6,3 Q50,.4 59.4,3 L61.6,13.6 Q50,10.4 38.4,13.6 Z', WHT, { w: 2 }) + cross(50, 7.2, 1.25, RED); },
    deco: function () { var W = WHT, O = ol(WHT), s = p('M44,44.6 H56 V53.4 H44 Z', W, { w: 1.6 }) + ln('M44.8,44.6 L43.6,39 M55.2,44.6 L56.4,39', O, 3) + ln('M44.8,44.6 L43.6,39 M55.2,44.6 L56.4,39', W, 1.6);
      s += p('M39.6,52.4 Q50,54.8 60.4,52.4 L64.6,70.4 Q50,74.6 35.4,70.4 Z', W, { w: 1.8 }) + ln('M35.6,52 Q50,55.4 64.4,52', O, 3.6) + ln('M35.6,52 Q50,55.4 64.4,52', W, 2) + r(52.6, 59, 7.4, 6.4, 1.2, W, { w: 1.2 }) + ln('M55,59 v-3.6', RED, 1.5) + ln('M57.4,59 v-2.6', BLU, 1.5);
      s += band(-1, 21, 3, W) + band(1, 21, 3, W);
      s += ln('M67,72.4 Q71.5,62.6 76,72.4', '#8a1f24', 2) + r(62.4, 71.6, 18.2, 13.4, 2.6, RED) + ci(71.5, 78.3, 4.9, W, { f: '#fff', n: 1 }) + cross(71.5, 78.3, 1.1, RED) + hl(66.4, 73.6, 2.6, .9, -8, .45);
      return s + hnd(71.5, 67.4); } });
  // the police officer: a dark blue uniform with a shirt collar and a tie, a gold badge on the chest and on the peaked cap, a belt with a radio; her hand in a white glove says "stop"
  job('police', { sc: .93, kind: 'short', fem: 1, hair: '#a8431f', top: '#2f52b0', legs: '#27418f', shoes: '#2a2438', collar: '#bfe0ff', belt: NIGHT,
    armR: function () { return ['M63.5,42 C71,44 77.6,41 78.4,31', 78.6, 28]; },
    back: function () { var HC = '#a8431f'; return p('M36,22.6 C27,19.6 21.4,27 23.2,35 C24.2,39.6 26.6,43 29.4,44.8 C28.6,39 29.8,33.6 34,30.4 Z', HC, { w: 2 }) + ln('M27.6,26.6 C25.6,30.6 26,35.6 27.4,39.4', tone(HC, .4), 1.2, .6) + p('M35,22 C34,8 66,8 65,22 L65.4,29.4 Q65.4,32.6 62.2,32.6 H37.8 Q34.6,32.6 34.6,29.4 Z', HC, { w: 2 }) + ci(34.4, 25.4, 2, YEL, { w: 1 }); }, // her hair, gathered in a ponytail
    hat: cap('#2f52b0', NIGHT, p('M46.2,3.6 Q50,2 53.8,3.6 V8 Q53.8,11.2 50,12.6 Q46.2,11.2 46.2,8 Z', YEL, { w: 1.2 }) + star(50, 7.4, 2.2, WHT, { f: '#fff', n: 1 })),
    deco: function () { var B = '#2f52b0', O = ol(B), s = p('M48.6,43.8 h2.8 l1.3,8.6 l-2.7,3 l-2.7,-3 z', NIGHT, { w: 1 }) + ln('M50,55.4 V60.6', O, 1.3);
      s += r(39.6, 47.6, 7.4, 6.6, 1, B, { w: 1.2 }) + ln('M39.6,49.8 h7.4', O, 1.2) + ci(43.3, 51.8, .9, YEL, { f: YEL, n: 1 }) + p('M53.4,45.6 h7.6 v4.6 q0,4 -3.8,5.6 q-3.8,-1.6 -3.8,-5.6 z', YEL, { w: 1.3 }) + star(57.2, 50, 2.4, WHT, { f: '#fff', n: 1 });
      s += ln('M37.6,40.4 L43.4,38.4 M62.4,40.4 L56.6,38.4', O, 4.2) + ln('M37.6,40.4 L43.4,38.4 M62.4,40.4 L56.6,38.4', YEL, 2.2) + band(-1, 5, 4.4, YEL) + band(-1, 6.2, 2, B);
      s += r(37.8, 55.4, 5, 8.6, 1.2, '#3a3448', { w: 1.3 }) + ln('M39.4,55.4 v-4.6', '#3a3448', 1.4) + ci(40.3, 58, 1, GRY, { f: GRY, n: 1 }) + ln('M39,61 h2.6', GRY, .9);
      s += ln('M41.4,66 V86 M58.6,66 V86', tone(B, .3), 1, .6) + hnd(28.5, 68, WHT);
      // the glove: an open hand, the fingers up
      s += r(74, 18.6, 9.4, 11.6, 3.8, WHT, { w: 1.8 }) + ci(73.6, 27.4, 2.3, WHT, { w: 1.6 }) + ln('M76.9,19.4 v5 M78.8,19 v5.4 M80.7,19.4 v5', ol(WHT), 1) + r(74.4, 29.2, 8.6, 3.4, 1.4, WHT, { w: 1.6 });
      return s; } });
  // the firefighter: a red helmet with a gold shield and a flap over the neck, a heavy yellow coat and trousers with silver bands, black boots, a hose that sprays water
  job('firefighter', { sc: .95, kind: 'short', hair: '#7a3f22', top: '#f5b21c', legs: '#f5b21c', shoes: '#3a3448',
    back: function () { return p('M36.6,17 L35,35.6 Q50,40 65,35.6 L63.4,17 Z', tone('#f5b21c', -.3), { w: 2 }); },
    hat: function () { var D = tone(RED, -.12); return p('M35.4,17.6 C34.4,1.6 65.6,1.6 64.6,17.6 Z', RED) + p('M48.2,5.6 Q50,3.6 51.8,5.6 V9 H48.2 Z', D, { w: 1.2 }) + p('M44.2,8.6 Q50,5.4 55.8,8.6 L54.8,15.6 Q50,18.4 45.2,15.6 Z', YEL, { w: 1.4 }) + ci(50, 12, 1.7, RED, { f: RED, n: 1 })
      + p('M32.2,15.6 Q50,11.6 67.8,15.6 Q69,20.2 65.2,20 Q50,16.4 34.8,20 Q31,20.2 32.2,15.6 Z', D, { w: 2 }) + hl(41.4, 8.6, 3.4, 1.6, -30, .45); },
    deco: function () { var Y = '#f5b21c', O = ol(Y), SO = tone(SIL, -.4), G = '#5a5470', B = '#f2b63c', W = '#9fd8ff', WO = '#3f8fe8', s = coat(Y, 67.5, 15.6);
      s += p('M43.4,36.2 L50,41.6 L56.6,36.2 L59,40.6 L50,46 L41,40.6 Z', tone(Y, -.16), { w: 1.4 }) + ln('M50,46 V70', O, 1.4);
      s += p('M36.9,49.6 H63.1 L63.4,54.6 H36.6 Z', SIL, { w: 1, s: SO }) + p('M35.1,61.6 Q50,64.8 64.9,61.6 L65.3,66.6 Q50,70 34.7,66.6 Z', SIL, { w: 1, s: SO });
      s += r(47.4, 44.6, 5.2, 2.4, .8, GRY, { w: 1 }) + r(47.4, 57, 5.2, 2.4, .8, GRY, { w: 1 }) + band(-1, 17, 3.4, SIL) + band(1, 17, 3.4, SIL);
      s += r(40.5, 74.6, 8, 3.6, 0, SIL, { w: 1, s: SO }) + r(51.5, 74.6, 8, 3.6, 0, SIL, { w: 1, s: SO }) + boots('#3a3448', 80) + hnd(28.5, 68, G);
      s += tl('M70,71.5 C66,82 74,89.6 84,89 C90,88.6 93,89.8 96.5,89.2', RED, 3);
      // the water: a spray that opens, and drops
      s += ci(87.4, 48, 2.6, W, { f: W, s: WO, w: 2.2 }) + ci(90.6, 44, 3.3, W, { f: W, s: WO, w: 2.2 }) + ci(94.2, 40, 3.8, W, { f: W, s: WO, w: 2.2 }) + ci(87.4, 48, 2.6, W, { f: W, n: 1 }) + ci(90.6, 44, 3.3, W, { f: W, n: 1 }) + ci(94.2, 40, 3.8, W, { f: W, n: 1 }) + hl(93, 38.6, 1.6, .9, -40, .7);
      s += ci(96.6, 47.6, 1.4, WO, { f: WO, n: 1 }) + ci(92.6, 50.6, 1.2, WO, { f: WO, n: 1 }) + ci(97, 52.6, 1, WO, { f: WO, n: 1 });
      s += '<g transform="rotate(38 71.5 68)">' + r(69.1, 59, 4.8, 14, 1.2, GRY, { w: 1.4 }) + p('M69.5,59 L70.3,50 H72.7 L73.5,59 Z', B, { w: 1.4 }) + r(69.2, 46.6, 4.6, 3.8, 1, B, { w: 1.4 }) + '</g>';
      return s + hnd(71.5, 68, G); } });
  // the pilot: a navy jacket with gold buttons, gold stripes on the sleeves and on the shoulders, a white shirt and a tie, gold wings on the chest and on the white cap; her plane flies behind her
  job('pilot', { sc: .93, kind: 'short', fem: 1, hair: '#b9793f', top: '#2a376e', legs: '#2a376e', shoes: '#2a2438',
    back: function () { var HC = '#b9793f', s = ci(64.4, 32.6, 4.8, HC, { w: 2 }) + p('M35,22 C34,8 66,8 65,22 L65.4,29.4 Q65.4,32.6 62.2,32.6 H37.8 Q34.6,32.6 34.6,29.4 Z', HC, { w: 2 }); // her hair in a low bun
      s += '<g transform="rotate(-16 85 15)">' + p('M76.4,13.6 l-3,-7 h4.6 l4,5.6 z', RED, { w: 1.4 }) + p('M73.6,15.2 Q74,11.4 80,11.2 H90 Q96.4,11.8 97.6,15.4 Q96.4,19 90,19 H80 Q74,18.8 73.6,15.2 Z', WHT, { w: 1.6 }) + p('M84.6,16.4 l-4.4,7.4 h5 l5.6,-7.4 z', RED, { w: 1.4 });
      return s + ci(85.6, 14, 1.2, BLU, { f: BLU, n: 1 }) + ci(89.2, 14, 1.2, BLU, { f: BLU, n: 1 }) + p('M92.6,12.2 q3,.6 3.8,2.6 h-3.8 z', SKY, { w: .8 }) + '</g>'; },
    hat: cap('#ffffff', '#2a376e', ci(50, 7.6, 2.3, YEL, { w: 1 }) + p('M47.8,7.4 q-4.4,-3 -7.6,-.6 q3.4,3.4 7.6,2.4 z', YEL, { w: 1 }) + p('M52.2,7.4 q4.4,-3 7.6,-.6 q-3.4,3.4 -7.6,2.4 z', YEL, { w: 1 })),
    deco: function () { var N = '#2a376e', O = ol(N), s = coat(N, 66, 14.6) + p('M42.4,37.4 H57.6 L50,53 Z', WHT, { w: 1.2 }) + neck() + p('M48.7,42.4 h2.6 l1,6.6 l-2.3,3 l-2.3,-3 z', NIGHT, { w: .9 }) + lapels(N, 53);
      s += ln('M50,54 V68', O, 1.2) + ci(46.4, 58, 1.5, YEL, { w: .9 }) + ci(53.6, 58, 1.5, YEL, { w: .9 }) + ci(46.4, 63.4, 1.5, YEL, { w: .9 }) + ci(53.6, 63.4, 1.5, YEL, { w: .9 });
      s += band(-1, 18.4, 1.5, YEL) + band(-1, 21.2, 1.5, YEL) + band(-1, 24, 1.5, YEL) + band(1, 18.4, 1.5, YEL) + band(1, 21.2, 1.5, YEL) + band(1, 24, 1.5, YEL);
      s += ln('M37.4,40.6 L42.6,38.6 M62.6,40.6 L57.4,38.6', O, 4.6) + ln('M37.4,40.6 L42.6,38.6 M62.6,40.6 L57.4,38.6', YEL, 2.6);
      s += ci(57.4, 49, 1.7, YEL, { w: .9 }) + p('M55.8,48.8 q-3,-2.2 -5.2,-.4 q2.2,2.6 5.2,1.8 z', YEL, { w: .9 }) + p('M59,48.8 q3,-2.2 5.2,-.4 q-2.2,2.6 -5.2,1.8 z', YEL, { w: .9 });
      return s; } });
  // the farmer: a straw hat, a red checked shirt, blue dungarees with two buckles, green rubber boots, one stalk of wheat in the hand
  job('farmer', { kind: 'short', hair: '#a9703f', top: '#e8553f', legs: '#3f6fb5',
    hat: function () { var S = '#f5d27a', D = tone(S, -.3); return e(50, 13.6, 24.6, 5.4, S) + p('M39.4,13.6 C40.4,-3 59.6,-3 60.6,13.6 Q50,16.6 39.4,13.6 Z', S) + p('M39.7,9.4 Q50,12.4 60.3,9.4 L60.6,13.4 Q50,16.6 39.4,13.4 Z', RED, { w: 1.4 }) + ln('M28.4,13 l4.4,1 M33,16.4 l3.4,-.6 M67.4,13 l4.4,-.8 M64,16.6 l3.6,.2 M45,4 l1,4 M50.4,2.6 v4.4 M55.4,4.2 l-1,3.6', D, 1, .7); },
    deco: function () { var B = '#3f6fb5', L = '#ffc2b4', s = ln('M40.6,39.6 V50 M45.4,38.4 V50 M54.6,38.4 V50 M59.4,39.6 V50 M36.8,43.4 H63.2 M36.8,48.4 H63.2 M36.8,53.4 H42 M58,53.4 H63.2 M38.6,50 V56.6 M61.4,50 V56.6', L, 1.1, .75);
      s += ln(armD(-1), L, 1.1, .7) + ln(armD(1), L, 1.1, .7) + '<path d="' + armD(-1) + ' M' + armD(1).slice(1) + '" fill="none" stroke="' + L + '" stroke-width="5.4" stroke-dasharray="1.1 4.2" opacity=".7"/>';
      s += p('M43.6,36.4 L50,42.4 L56.4,36.4 L58.4,40.4 L50,45.6 L41.6,40.4 Z', '#e8553f', { w: 1.4 });
      s += p('M41.6,48 H58.4 V56 H63.5 V62.8 Q50,66.6 36.5,62.8 V56 H41.6 Z', B, { w: 1.8 }) + ln('M42.8,48.6 L40.6,38.4 M57.2,48.6 L59.4,38.4', ol(B), 5) + ln('M42.8,48.6 L40.6,38.4 M57.2,48.6 L59.4,38.4', B, 3);
      s += r(41, 46.8, 4, 4, .9, YEL, { w: 1.1 }) + r(55, 46.8, 4, 4, .9, YEL, { w: 1.1 }) + r(45.6, 52, 8.8, 6.4, 1.2, B, { w: 1.3 }) + ln('M45.6,54.2 h8.8', ol(B), 1.1) + ci(38.8, 59.4, 1.3, YEL, { w: .8 }) + ci(61.2, 59.4, 1.3, YEL, { w: .8 }) + ln('M50,60 V65', ol(B), 1.2);
      return s + boots('#3fa652', 76) + sheaf(37); } });
  // the cook: a tall white hat, a white jacket with two rows of buttons, a red neckerchief, a striped apron, a pan with a fried egg in the hand
  job('cook', { sc: .86, kind: 'short', hair: '#3f2d24', top: '#ffffff', legs: '#4a4260', shoes: '#2a2438', mo: 1,
    hat: function () { var O = ol(WHT); return p('M40,7 L38.2,-3 C35.6,-9.4 43,-13 46.8,-9.8 C48.8,-13.4 55,-13 56,-9.6 C60,-12.4 64.6,-8.6 61.8,-3 L60,7 Z', WHT, { w: 2 }) + ln('M45,5 V-4.6 M50,5.6 V-6 M55,5 V-4.6', O, 1.1, .6) + r(38.4, 5.4, 23.2, 8.6, 2, WHT, { w: 2 }) + hl(43, -6.6, 2.6, 1.4, -30, .5); },
    deco: function () { var W = WHT, O = ol(WHT), K = '#4a4260', s = coat(W, 64.5, 14.6) + ln('M55.6,40 L57,66', O, 1.3);
      s += ci(45.6, 48, 1.5, K, { f: K, n: 1 }) + ci(54, 48, 1.5, K, { f: K, n: 1 }) + ci(45.6, 53.6, 1.5, K, { f: K, n: 1 }) + ci(54, 53.6, 1.5, K, { f: K, n: 1 });
      s += p('M42.4,36.8 Q50,42.4 57.6,36.8 L58.4,40.6 Q50,46 41.6,40.6 Z', RED, { w: 1.4 }) + p('M48.4,42.8 h3.2 l2.4,6 l-4,-1.6 l-4,1.6 z', RED, { w: 1.2 });
      s += p('M36.4,58 Q50,60.6 63.6,58 L65.4,76 Q50,79.6 34.6,76 Z', '#dff0ff', { w: 1.8 }) + ln('M40.6,59.6 L40,76.6 M45.4,60.2 L45.2,77.6 M50,60.4 V78 M54.6,60.2 L54.8,77.6 M59.4,59.6 L60,76.6', '#6aa8ee', 1.5, .8) + ln('M36,57.6 Q50,60.6 64,57.6', O, 3.8) + ln('M36,57.6 Q50,60.6 64,57.6', W, 2.2);
      // the pan: a handle through the hand, a fried egg in it
      s += tl('M71.5,67.4 L78,63.4', '#4a4260', 2.4) + e(86.6, 60.4, 10.6, 5.4, '#4a4260', { w: 2 }) + e(86.6, 59.6, 8.4, 3.6, '#6f6a86', { f: '#6f6a86', n: 1 }) + e(86.4, 59.6, 6, 2.7, WHT, { f: '#fff', n: 1 }) + e(87.2, 59.2, 2.5, 1.5, ORG, { f: '#ffb62e', n: 1 });
      return s + hnd(71.5, 67.6); } });
  // the clown: a red wig, a red nose and a painted mouth, a little hat, a white ruff, a yellow suit with pom-poms, striped trousers, huge red shoes
  job('clown', { sc: .9, kind: 'curly', hair: '#ff5a3c', top: '#ffd23f', legs: '#8e5cff', shoes: RED,
    hat: function () { return e(50, 30.6, 7.6, 4.6, WHT, { w: 1.2 }) + ci(50, 26, 3.4, RED, { w: 1.5 }) + hl(49, 24.9, 1.1, .7, -20, .7)
      + '<g transform="rotate(14 57 0)">' + p('M52,.6 q0,-9 5,-9 q5,0 5,9 z', GRN, { w: 1.6 }) + e(57, .8, 8, 2, GRN, { w: 1.6 }) + ln('M52.4,-2 h9.2', YEL, 1.8) + '</g>'; },
    deco: function () { var s = ci(41, 47.6, 1.7, RED, { f: RED, n: 1 }) + ci(59.4, 51.6, 1.7, BLU, { f: BLU, n: 1 }) + ci(41.6, 57.4, 1.7, GRN, { f: GRN, n: 1 }) + ci(58.6, 59.6, 1.7, RED, { f: RED, n: 1 }) + ci(57.6, 45, 1.5, GRN, { f: GRN, n: 1 });
      s += ci(50, 49.6, 3.3, RED, { w: 1.4 }) + ci(50, 58, 3.3, BLU, { w: 1.4 });
      s += puff([[39.6, 39.6, 3.4], [44.6, 41.6, 3.7], [50, 42.4, 3.9], [55.4, 41.6, 3.7], [60.4, 39.6, 3.4]], WHT, { s: '#9c8fc0' });
      s += ln('M43,66 V85 M46.6,66 V85 M54,66 V85 M57.6,66 V85', YEL, 1.3, .85);
      s += puff([[26.4, 63.4, 2.3], [30.6, 63.4, 2.3], [69.4, 63.4, 2.3], [73.6, 63.4, 2.3]], WHT, { s: '#9c8fc0' }) + hnd(28.5, 68) + hnd(71.5, 68);
      return s + e(39.6, 88.6, 10.6, 4.8, RED) + e(60.4, 88.6, 10.6, 4.8, RED) + ln('M30,91 h19 M51,91 h19', tone(RED, -.4), 1.6, .8) + hl(35.6, 86.6, 3, 1.2, -10, .5) + hl(56.4, 86.6, 3, 1.2, -10, .5) + ci(41.6, 85.6, 1.6, YEL, { w: .9 }) + ci(58.4, 85.6, 1.6, YEL, { w: .9 }); } });
  // the king: a gold crown with jewels on his head, a beard, a long red robe with white fur down the front, on the collar and at the hem, a purple cape, a gold sceptre
  job('king', { sc: .9, kind: 'short', hair: '#7a3f22', top: '#d2353f', dress: 1, mo: 1, shoes: '#6a4fb0',
    back: function () { return p('M35,40 L24.6,85.6 Q50,91 75.4,85.6 L65,40 Z', PUR); },
    hat: function () { var D = tone(YEL, -.14); return p('M38.2,24 C37.6,37 44,41 50,41 C56,41 62.4,37 61.8,24 C59,30 55,27.6 50,27.6 C45,27.6 41,30 38.2,24 Z', '#7a3f22', { w: 1.8 }) + ln('M47.2,33 q2.8,2.2 5.6,0', INK, 1.8)
      + p('M37.2,14 L35.4,-1 L42.6,5.6 L50,-3.6 L57.4,5.6 L64.6,-1 L62.8,14 Q50,11 37.2,14 Z', YEL) + p('M36.9,14.2 Q50,11.2 63.1,14.2 L63.5,9.6 Q50,6.6 36.5,9.6 Z', D, { w: 1.4 })
      + ci(50, 10, 1.9, RED, { w: .9 }) + ci(43.2, 11, 1.4, BLU, { w: .8 }) + ci(56.8, 11, 1.4, BLU, { w: .8 }) + ci(35.4, -1.6, 1.7, YEL, { w: 1 }) + ci(50, -4.4, 1.9, RED, { w: 1 }) + ci(64.6, -1.6, 1.7, YEL, { w: 1 }); },
    deco: function () { var R = '#d2353f', W = WHT, s = p('M36.5,39 Q50,34 63.5,39 L69,84 Q50,88.6 31,84 Z', R);
      s += p('M46.2,44 H53.8 L54.4,86 Q50,86.8 45.6,86 Z', W, { w: 1.5 }) + ermine([50, 53, 48.6, 59.4, 51.4, 65.6, 48.6, 71.6, 51.4, 77.6]);
      s += p('M31.5,79.4 Q50,84 68.5,79.4 L69,84 Q50,88.6 31,84 Z', W, { w: 1.6 }) + ermine([36, 82.6, 42.4, 84, 50, 84.6, 57.6, 84, 64, 82.6]);
      s += p('M35.6,38.6 Q50,33.6 64.4,38.6 L66,45.4 Q50,51.6 34,45.4 Z', W, { w: 1.8 }) + ermine([38.6, 42.6, 44, 45.4, 56, 45.4, 61.4, 42.6]) + ci(50, 46.4, 2.6, YEL, { w: 1.2 });
      s += band(-1, 21, 3.4, W) + band(1, 21, 3.4, W);
      s += tl('M73,85 L70.6,45', YEL, 2) + ci(70.4, 41.4, 4.2, YEL, { w: 1.6 }) + ci(70.4, 41.4, 1.7, RED, { f: RED, n: 1 }) + hl(69, 39.6, 1.3, .8, -30, .7);
      return s + hnd(71.6, 68); } });
  // the queen: a gold crown on her long hair, a long purple gown with a gold belt and white fur at the hem, a red cape, a necklace, a gold sceptre
  job('queen', { sc: .9, kind: 'long', hair: '#3f2d24', top: '#b44fd6', dress: 1, shoes: '#7a2f9a',
    back: function () { return p('M35,40 L24,85.6 Q50,91 76,85.6 L65,40 Z', '#d2353f'); },
    hat: function () { var D = tone(YEL, -.14); return p('M40,9.6 L38.4,-3 L44.4,2.6 L50,-5 L55.6,2.6 L61.6,-3 L60,9.6 Q50,7 40,9.6 Z', YEL) + p('M39.8,9.8 Q50,7.2 60.2,9.8 L60.5,6 Q50,3.4 39.5,6 Z', D, { w: 1.3 })
      + ci(50, 6.4, 1.7, BLU, { w: .9 }) + ci(44.4, 7.2, 1.2, RED, { w: .7 }) + ci(55.6, 7.2, 1.2, RED, { w: .7 }) + ci(38.4, -3.6, 1.5, YEL, { w: 1 }) + ci(50, -5.8, 1.7, PNK, { w: 1 }) + ci(61.6, -3.6, 1.5, YEL, { w: 1 }); },
    deco: function () { var Gn = '#b44fd6', W = WHT, s = p('M34.6,50 Q50,53 65.4,50 L70.6,84 Q50,88.8 29.4,84 Z', Gn);
      s += ln('M42,56 L39.6,80 M58,56 L60.4,80 M50,56 V81', tone(Gn, -.25), 1.2, .5);
      s += p('M30,79.2 Q50,84 70,79.2 L70.6,84 Q50,88.8 29.4,84 Z', W, { w: 1.6 }) + ermine([35, 82.4, 42, 84, 50, 84.6, 58, 84, 65, 82.4]);
      s += ln('M35.2,50.4 Q50,53.6 64.8,50.4', ol(YEL), 4.4) + ln('M35.2,50.4 Q50,53.6 64.8,50.4', YEL, 2.6) + ci(50, 52.2, 2.3, RED, { w: 1 });
      s += ln('M44.6,39.6 Q50,45.6 55.4,39.6', YEL, 1.5) + ci(50, 43.6, 2.2, YEL, { w: 1 }) + band(-1, 21, 3, YEL) + band(1, 21, 3, YEL);
      s += tl('M71.6,82 L75,47', YEL, 1.8) + ci(75.4, 43.2, 3.9, YEL, { w: 1.5 }) + ci(75.4, 43.2, 1.7, PNK, { f: '#ff5d9f', n: 1 }) + hl(74.2, 41.6, 1.2, .7, -30, .7);
      return s + hnd(72.4, 68); } });
  // ---- a child in an action: 'kid:run' (a boy) or 'kid:run-g' (a girl) ----
  // The child is built of parts with thickness: a torso between the shoulders and the hips, an upper arm and a forearm, a thigh and a shin (tapered, one outline around
  // both), hands, shoes and the big head of the children of the kit. Each action chooses its view: v 'f' from the front, 'p' in profile, looking to the right.
  //   h: the head (x, y, tilt in degrees, the swing of the girl's hair, the turn of her hair when she lies in the water)   s: the top of the torso, under the chin   p: the hips
  //   a: the arms, each (elbow x, y, hand x, y, 1: drawn in front of the body). From the front: the left one, the right one. In profile: the near one, the far one.
  //   l: the legs, each (knee x, y, ankle x, y, the angle of the shoe in profile). Same order.   g: the shadow on the ground (x, half width, half height)
  //   m: the mouth ('o' open, 'grin', 'none')   e: the eyes ('shut', 'joy', 'down')   sk: the turn of the girl's skirt when she sits
  // In profile the far arm and leg are darker and behind the body; the near ones are in front. Joints bend as a child's do: a knee to the back, an elbow to the front.
  var KSTD = [[45, 71.5, 44.5, 86], [55, 71.5, 55.5, 86]], KARM = [[35.6, 46, 35, 56], [64.4, 46, 65, 56]];
  var POSE = {
    stand: { v: 'f', h: [50, 22], s: [50, 33.5], p: [50, 56], a: KARM, l: KSTD },
    walk: { v: 'p', h: [52, 22, 3, 2], s: [51, 33.5], p: [49.5, 56], a: [[46.5, 45.5, 43, 54], [56.5, 45, 62.5, 51.5]], l: [[55.5, 70, 60.5, 85.5, -14], [45, 70.5, 36.5, 84.5, 28]], g: [49, 20] },
    run: { v: 'p', h: [60, 29, 8, 8], s: [56, 40], p: [48, 60.5], a: [[47, 49.5, 49.5, 58.5], [66, 50, 73, 44]], l: [[61.5, 66, 59, 80.5, 8], [39, 70, 26, 66, 100]], g: [50, 13, 2.4] },
    jump: { v: 'f', h: [50, 21], s: [50, 32.5], p: [50, 54], a: [[33, 30, 28.5, 20.5], [67, 30, 71.5, 20.5]], l: [[37.5, 64.5, 40, 78], [62.5, 64.5, 60, 78]], m: 'grin', g: [50, 12, 2.2] },
    sit: { v: 'p', h: [46, 27], s: [45, 38.5], p: [43, 61], a: [[47, 51.5, 55, 56.5], [47.5, 52, 55.5, 57]], l: [[58, 62, 59, 86, 0], [60, 63, 62.5, 86, 0]], sk: 1, g: [46, 20] },
    sleep: { v: 'x', h: [29, 53, -52], e: 'shut', m: 'none' },
    eat: { v: 'f', h: [50, 22], s: [50, 33.5], p: [50, 56], a: [[37, 46, 46.5, 49.5, 1], [68, 45.5, 64.6, 38.6, 1]], l: KSTD, m: 'grin' },
    drink: { v: 'p', h: [52, 22, -12], s: [50, 33.5], p: [50, 56], a: [[60, 40.5, 69.5, 34.5], [51, 46.5, 53, 56]], l: [[49, 71, 47.5, 86, 0], [52.5, 71, 54, 86, 0]], m: 'none' },
    read: { v: 'f', h: [50, 22], s: [50, 33.5], p: [50, 56], a: [[34.5, 43.5, 34, 53], [65.5, 43.5, 66, 53]], l: KSTD, e: 'down' },
    write: { v: 'p', h: [49, 32, 12], s: [44, 43.5], p: [38, 65], a: [[53.5, 51.5, 63, 50], [54, 53, 62, 55]], l: [[52, 66.5, 53, 86, 0], [54, 67, 56.5, 86, 0]], sk: 1, e: 'down', g: [55, 34] },
    sing: { v: 'f', h: [50, 22], s: [50, 33.5], p: [50, 56], a: [[33, 41, 26, 33.5], [66, 44, 60, 38.5, 1]], l: KSTD, m: 'o', e: 'joy' },
    dance: { v: 'f', h: [47, 22, -8], s: [49, 33.5], p: [52, 55.5], a: [[32, 31.5, 28, 21.5], [66.5, 40, 75, 35]], l: [[47, 70.5, 46, 86], [68, 62, 65, 75.5]], m: 'grin', g: [48, 14] },
    swim: { v: 'p', h: [80, 54, -6, 0, 72], s: [67, 58], p: [45, 62], a: [[58, 47.5, 65.5, 38.5], [80, 67, 93, 64.5]], l: [[30, 62, 17, 58, 170], [31, 67, 18, 71, 185]], g: 0 },
    climb: { v: 'p', h: [48, 30, -12], s: [49.5, 42], p: [45, 65], a: [[58.5, 44.5, 66, 38], [57, 53.5, 65, 51]], l: [[54.5, 75.5, 63, 86.3, 0], [53, 54.5, 64, 60.3, 0]], g: [62, 24] },
    clap: { v: 'p', h: [49, 22], s: [48, 33.5], p: [48, 56], a: [[56, 43, 65, 40], [57, 44.5, 66.5, 41.8]], l: [[47, 71, 45.5, 86, 0], [50.5, 71, 52, 86, 0]] },
    wave: { v: 'f', h: [50, 22], s: [50, 33.5], p: [50, 56], a: [KARM[0], [69.5, 35, 75.5, 26]], l: KSTD, m: 'grin' },
    'throw': { v: 'p', h: [49, 23, -4], s: [46, 35], p: [48, 57], a: [[35.5, 35.5, 29.5, 27], [55.5, 41.5, 65, 40]], l: [[44.5, 71, 36, 84.5, 25], [56.5, 70.5, 61, 86, 0]], g: [48, 20] },
    kick: { v: 'p', h: [35, 24, -6], s: [36, 35.5], p: [40, 57.5], a: [[28, 43, 22, 50], [45, 42, 53, 36.5]], l: [[53, 63.5, 67, 66.5, -35], [39.5, 72, 38, 86.3, 0]], g: [40, 14] }
  };
  var KR = 12, KS = '#ffd3ae'; // the radius of the head, the skin
  function kFar(c) { return c === KS ? '#eab68e' : tone(c, -.2); } // the colour of a part behind the body (the skin stays warm, it does not turn grey)
  function kRot(s, a, x, y) { return a ? '<g transform="rotate(' + a + ' ' + x + ' ' + y + ')">' + s + '</g>' : s; }
  // a tapered part of a limb: from a circle of radius r0 around one joint to a circle of radius r1 around the next
  function kCap(x0, y0, r0, x1, y1, r1) {
    var dx = x1 - x0, dy = y1 - y0, L = Math.sqrt(dx * dx + dy * dy) || 1, nx = -dy / L, ny = dx / L;
    return 'M' + n1(x0 + nx * r0) + ',' + n1(y0 + ny * r0) + ' L' + n1(x1 + nx * r1) + ',' + n1(y1 + ny * r1) + ' A' + r1 + ',' + r1 + ' 0 0 0 ' + n1(x1 - nx * r1) + ',' + n1(y1 - ny * r1) + ' L' + n1(x0 - nx * r0) + ',' + n1(y0 - ny * r0) + ' A' + r0 + ',' + r0 + ' 0 0 0 ' + n1(x0 + nx * r0) + ',' + n1(y0 + ny * r0) + ' Z';
  }
  // a limb of two parts (R: the radius at the three joints; c1, c2: the colours of the parts) with ONE outline around both; far: the limb behind the body, darker and flat
  function kLimb(x0, y0, x1, y1, x2, y2, R, c1, c2, far) {
    var d1 = kCap(x0, y0, R[0], x1, y1, R[1]), d2 = kCap(x1, y1, R[1], x2, y2, R[2]);
    if (far) { c1 = kFar(c1); c2 = kFar(c2); }
    function o(d, c) { return '<path d="' + d + '" fill="' + ol(c) + '" stroke="' + ol(c) + '" stroke-width="3" stroke-linejoin="round"/>'; }
    function f(d, c) { return '<path d="' + d + '" fill="' + (far ? c : G(c)) + '"/>'; }
    return o(d2, c2) + o(d1, c1) + f(d2, c2) + f(d1, c1);
  }
  // the hair of the girl behind her body: behind the neck from the front; in profile the long hair that falls down her back (sw: how far it swings back)
  function kBack(x, y, o) {
    if (!o.girl) return '';
    var HB = tone(o.hair, -.16), w = o.sw || 0, s;
    if (!o.pf) s = r(x - 10, y + 2, 20, 16, 3, HB, { f: HB, n: 1 });
    else s = p('M' + (x - 1) + ',' + (y - 12) + ' C' + (x - 17) + ',' + (y - 13) + ' ' + (x - 16) + ',' + (y + 4) + ' ' + n1(x - 14 - w * .3) + ',' + (y + 12) + ' C' + n1(x - 13 - w * .7) + ',' + (y + 18) + ' ' + n1(x - 15 - w) + ',' + (y + 22) + ' ' + n1(x - 13 - w) + ',' + (y + 26) + ' C' + n1(x - 6 - w * .7) + ',' + (y + 24) + ' ' + n1(x - 3 - w * .3) + ',' + (y + 17) + ' ' + (x - 2) + ',' + (y + 8) + ' Z', o.hair, { w: 2 });
    return kRot(s, (o.tilt || 0) + (o.hr || 0), x, y);
  }
  // the head: from the front the face of the children of the kit; in profile one eye, a nose, the hair on the back of the head
  function kHead(x, y, o) {
    var S = o.S, HC = o.hair, R = KR, s = '', M = '#b5304a';
    if (o.pf) {
      s += ci(x + R - .2, y + 2.8, 2.1, S, { w: 2 }) + ci(x, y, R, S) + ci(x + R - 1, y + 2.8, 2, S, { f: S, n: 1 });
      if (o.girl) s += p('M' + (x + 9.6) + ',' + (y - 7.4) + ' C' + (x + 8) + ',' + (y - 17) + ' ' + (x - 15.4) + ',' + (y - 16.4) + ' ' + (x - 13) + ',' + (y + 2) + ' C' + (x - 12.6) + ',' + (y + 7) + ' ' + (x - 10.6) + ',' + (y + 9) + ' ' + (x - 8.4) + ',' + (y + 9.4) + ' C' + (x - 7) + ',' + (y + 4) + ' ' + (x - 5) + ',' + (y - 1) + ' ' + (x + 1) + ',' + (y - 4) + ' C' + (x + 5) + ',' + (y - 5.6) + ' ' + (x + 8) + ',' + (y - 6) + ' ' + (x + 9.6) + ',' + (y - 7.4) + ' Z', HC, { w: 2 }) + ln('M' + (x - 8) + ',' + (y - 9) + ' q4,-4.4 10,-4', tone(HC, .5), 1.6, .6);
      else s += puff([[x + 6, y - 9.5, 5], [x - 1, y - 12, 5.8], [x - 8, y - 9.5, 5.8], [x - 11.5, y - 3, 5.2], [x - 10.5, y + 4, 4]], HC) + e(x - 4.8, y + 3, 1.9, 2.6, S, { f: tone(S, -.1), w: 1.2 }) + hl(x - 3, y - 14, 3.4, 1.7, -14, .4);
      s += o.e === 'shut' ? ln('M' + (x + 3.6) + ',' + (y + .4) + ' q2.2,2 4.4,0', INK, 1.8) : o.e === 'down' ? ey(x + 6.2, y + 2, 2.1) : ey(x + 5.8, y + .6, 2.2);
      s += bl(x + 3.2, y + 6.6, 2.6);
      s += o.m === 'o' ? e(x + 8.4, y + 7, 2.2, 2.8, M, { w: 1.2 }) : o.m === 'none' ? '' : ln('M' + (x + 5.8) + ',' + (y + 6.6) + ' q2.6,2 4.6,-.6', INK, 2);
    } else {
      if (o.girl) s += ci(x, y, R, S) + bl(x - 8, y + 6.2, 2.8) + bl(x + 8, y + 6.2, 2.8) + '<g transform="translate(' + n1(x - 50) + ' 0)">' + ladyHair(HC, y, R, .7) + '</g>';
      else s += ci(x - R + .5, y + 2, 3, S, { w: 2 }) + ci(x + R - .5, y + 2, 3, S, { w: 2 }) + ci(x, y, R, S) + puff([[x - 9.6, y - 7.2, 5.6], [x - 3.2, y - 11.2, 6.1], [x + 4.8, y - 11.2, 6.1], [x + 10.4, y - 6.4, 5.6], [x - 12, y - .8, 4], [x + 12.8, y, 4]], HC) + bl(x - 8.4, y + 6.2, 2.8) + bl(x + 8.4, y + 6.2, 2.8) + hl(x - 5, y - 14, 3.6, 1.8, -20, .4);
      if (o.e === 'shut') s += ln('M' + (x - 7) + ',' + (y + 1) + ' q2.3,2 4.6,0 M' + (x + 2.4) + ',' + (y + 1) + ' q2.3,2 4.6,0', INK, 1.8);
      else if (o.e === 'joy') s += ln('M' + (x - 7) + ',' + (y + 1.8) + ' q2.3,-2.6 4.6,0 M' + (x + 2.4) + ',' + (y + 1.8) + ' q2.3,-2.6 4.6,0', INK, 1.9);
      else if (o.e === 'down') s += ey(x - 4.6, y + 2.6, 2.1) + ey(x + 4.6, y + 2.6, 2.1);
      else s += ey(x - 4.8, y + 1, 2.2) + ey(x + 4.8, y + 1, 2.2);
      s += o.m === 'o' ? e(x, y + 7.2, 2.8, 3.2, M, { w: 1.2 }) : o.m === 'grin' ? p('M' + (x - 4) + ',' + (y + 5.4) + ' q4,6.4 8,0 z', M, { f: M, s: INK, w: 1.4 }) : o.m === 'none' ? '' : sm(x, y + 6, 3.2);
    }
    return kRot(s, o.tilt, x, y);
  }
  function kNote(x, y, c, two) { var h = { f: c, n: 1 }; return two ? ln('M' + x + ',' + y + ' v-12 l9,-2.4 v12', c, 2.6) + e(x - 2.6, y + .4, 3.6, 2.8, c, h) + e(x + 6.4, y - 2, 3.6, 2.8, c, h) : ln('M' + x + ',' + y + ' v-12 q5.4,1 5,6.4', c, 2.6) + e(x - 2.6, y + .4, 3.6, 2.8, c, h); }
  function kid(arg) {
    var a = String(arg || 'stand').split('-'), name = POSE[a[0]] ? a[0] : 'stand', girl = a[1] === 'g', P = POSE[name], pf = P.v === 'p', swim = name === 'swim';
    var S = '#ffd3ae', top = girl ? '#ff7aa8' : ORG, legc = girl || swim ? S : '#3f8fe8', pelc = girl ? top : '#3f8fe8', hair = girl ? '#3f2d24' : '#a9703f', shoec = girl ? PUR : DRK, SK = tone(top, -.1), W = '#e0994c', MV = '#9fb0c8';
    var hx = P.h[0], hy = P.h[1], ho = { pf: pf, girl: girl, hair: hair, S: S, tilt: P.h[2], sw: P.h[3], hr: P.h[4], m: P.m, e: P.e }, s, back = '', mid = '', front = '';
    function hand(x, y, far, rad) { var c = far ? kFar(S) : S; return ci(x, y, rad || 3.3, c, far ? { f: c, w: 1.8 } : { w: 1.8 }); }
    if (name === 'sleep') { // in bed: the head on a pillow, the eyes shut, a blanket, Zz
      s = sd(50, 44, 92, 3.4) + r(4, 44, 8, 47, 3, W) + r(88, 60, 8, 31, 3, W) + r(10, 74, 80, 9, 3, W) + r(11, 65, 78, 10, 4, '#f4f0ff') + e(27, 63.4, 16, 6.4, WHT, { t: 'rotate(-6 27 63.4)' });
      s += kBack(hx, hy, ho) + kHead(hx, hy, ho);
      s += p('M45,75 V60 Q45,50.5 56,50.5 H79 Q89,50.5 89,60 V75 Z', '#6aa8ee') + r(43, 52, 8.4, 23, 3.6, '#e4efff', { w: 2 }) + ln('M58,57 h22 M58,63 h15', '#ffffff', 2.2, .45) + hand(54, 59.5);
      return s + '<g font-family="Rubik,Arial,sans-serif" font-weight="700" fill="#6aa8ee"><text x="45" y="40" font-size="13">z</text><text x="55" y="31" font-size="19">Z</text><text x="69" y="20" font-size="26">Z</text></g>';
    }
    var sx = P.s[0], sy = P.s[1], px = P.p[0], py = P.p[1], L = Math.sqrt((px - sx) * (px - sx) + (py - sy) * (py - sy)), ux = (px - sx) / L, uy = (py - sy) / L;
    function arm(i, far) { var q = P.a[i], d = pf ? 0 : (i ? 1 : -1), x0 = sx + 3 * ux + d * 9.6 + (far ? .8 : 0), y0 = sy + 3 * uy; return kLimb(n1(x0), n1(y0), q[0], q[1], q[2], q[3], [3.6, 3.3, 2.9], top, S, far) + hand(q[2], q[3], far); }
    function shoe(q, far, d) {
      var c = far ? tone(shoec, -.2) : shoec, o = far ? { f: c, w: 1.8 } : { w: 1.8 };
      if (swim) { c = far ? kFar(S) : S; return e(q[2] + 3, q[3], 4.6, 2.7, c, { f: far ? c : 0, w: 1.8, t: 'rotate(' + (q[4] || 0) + ' ' + q[2] + ' ' + q[3] + ')' }); }
      if (!pf) return e(q[2] + d * .8, q[3] + 1.6, 4.8, 3.3, c, o) + ln('M' + n1(q[2] + d * .8 - 3.4) + ',' + n1(q[3] + 4.9) + ' h6.8', tone(c, -.35), 1.3, .7);
      return '<g transform="translate(' + q[2] + ' ' + q[3] + ') rotate(' + (q[4] || 0) + ')">' + p('M-3.4,-1 Q-4,3.6 -.6,3.6 H6.4 Q9.2,3.6 8.6,1.2 Q7.6,-1.6 2.6,-2.2 Z', c, o) + ln('M-2.4,3.7 H7.4', tone(c, -.35), 1.3, .7) + '</g>';
    }
    function leg(i, far) { var q = P.l[i], d = pf ? 0 : (i ? 1 : -1), x0 = px + d * 4.6 + (far ? 1 : 0), y0 = py + (pf ? 0 : 1); return kLimb(x0, y0, q[0], q[1], q[2], q[3], [4.5, 3.9, 3.2], legc, legc, far) + shoe(q, far, d); }
    // the things of the action: behind the child, between the body and the near arm, in front of everything
    if (name === 'run') back = ln('M8,42 h12 M3,52 h14 M9,62 h10', MV, 2.6);
    if (name === 'jump') back = ln('M38,88 v-5 M50,89 v-7 M62,88 v-5', MV, 2.4);
    if (name === 'sit') back = tl('M32,38 L33.4,66', W, 3.4) + r(30, 65.6, 30, 5, 2.4, W) + r(32, 70.6, 4.4, 20.6, 2, W) + r(54, 70.6, 4.4, 20.6, 2, W);
    if (name === 'eat') front = ln('M62,28 q.6,-2.6 3,-3.6', DBR, 1.8) + leaf(64.6, 25, -20, 7, GRN) + ci(61.4, 34, 6.6, RED, { w: 1.8 }) + ci(56.8, 31, 3, CRM, { f: '#fff7e0', s: ol(RED), w: 1.2 }) + hl(63.6, 31.6, 1.8, 1.1, -30, .6) + hand(64.6, 39);
    if (name === 'drink') front = '<g transform="translate(68.8 30) rotate(-62)">' + p('M-5.4,-8.6 H5.4 L4.2,8.6 H-4.2 Z', SKY, { f: '#eaf6ff', s: '#4f86bd', w: 1.6 }) + p('M-5,-3 L4.6,2 L4.2,8.6 H-4.2 Z', RED, { f: '#f0503c', n: 1 }) + p('M-5.4,-8.6 H5.4 L4.2,8.6 H-4.2 Z', SKY, { f: 'none', s: '#4f86bd', w: 1.6 }) + ln('M-2.6,-6 L-2.2,-.6', '#ffffff', 1.4, .9) + '</g>' + hand(69.6, 34.4);
    if (name === 'read') front = p('M32,45 L50,48.6 L68,45 V59.6 L50,63.2 L32,59.6 Z', RED) + p('M34,43.4 L50,47 V60.6 L34,57 Z', WHT, { w: 1.4 }) + p('M66,43.4 L50,47 V60.6 L66,57 Z', WHT, { w: 1.4 }) + ln('M37,47.8 l10,2.2 M37,51.8 l10,2.2 M53,50 l10,-2.2 M53,54 l10,-2.2', '#9fa8bd', 1.3) + hand(33.6, 53.6) + hand(66.4, 53.6);
    if (name === 'write') { back = tl('M27,44 L28.4,70', W, 3.4) + r(25, 69.6, 28, 5, 2.4, W) + r(27, 74.6, 4.4, 16.6, 2, W) + r(46, 74.6, 4.4, 16.6, 2, W);
      mid = r(88, 60, 5, 31, 2, W) + p('M54,53 H93 L97,58.4 H50 Z', tone(W, .2)) + r(49, 58, 49, 4.6, 2, W) + p('M64,54 H83 L85.6,57.4 H62.6 Z', WHT, { w: 1.2 }) + ln('M72,55.8 q2,-1.4 4,0 t4,0', '#6a7cc0', 1.2);
      front = tl('M68.4,56 L61,42.6', YEL, 2.2) + p('M68.9,56.9 l-2.2,-2 l1.9,-1 z', DRK, { f: DRK, n: 1 }) + hand(64.2, 49.6); }
    if (name === 'sing') front = tl('M60.4,39.4 L56.8,33.4', DRK, 2.6) + ci(55.8, 31.6, 3.7, GRY, { w: 1.6 }) + hand(60, 38.5) + kNote(79, 24, PUR, 1) + kNote(19, 21, PNK);
    if (name === 'dance') front = kNote(84, 20, PNK, 1) + kNote(13, 44, PUR) + ln('M72,83 q4,-2 5,-6 M77,87 q6,-3 7,-9', MV, 2.2);
    if (name === 'swim') front = '<g opacity=".6">' + p('M-2,67.6 q6.5,-4 13,0 t13,0 t13,0 t13,0 t13,0 t13,0 t13,0 t13,0 V96 H-2 Z', '#4fb0f0', { w: 2 }) + '</g>' + ln('M8,82 q6,-4 12,0 M40,87 q6,-4 12,0 M70,82 q6,-4 12,0', '#fff', 2.4, .8) + ln('M9,52 l-2.4,-4 M15.6,49.6 l0,-5 M22,52 l2.4,-4', '#4fb0f0', 2.4);
    if (name === 'climb') back = tl('M57,93 L61,5 M87,93 L83,5', W, 3.6) + tl('M61,12 H83 M60,25 H84 M60,38 H84 M59,51 H85 M59,64 H85 M58,77 H86 M58,90 H86', W, 2.8);
    if (name === 'clap') front = ln('M72.6,33.6 l4.6,-4.6 M74.6,40.8 h6.6 M72.6,48 l4.6,4.6 M66.6,30.4 l.8,-5.6 M66.6,51.4 l.8,5.6', ORG, 2.8);
    if (name === 'wave') front = tl('M73.4,22.6 L70.6,17.4 M75.4,21.6 L74.4,15.6 M77.4,21.8 L78.4,16 M79,23.4 L81.8,18.6', S, 1.5) + hand(76.2, 24.4, 0, 4.2) + ln('M85,15 q5,6 2.6,13.6 M89.6,10.6 q8.4,10.4 4,22', MV, 2.4);
    if (name === 'throw') { mid = ci(27.4, 20.4, 6.2, YEL, { w: 1.8 }) + ln('M23,17.4 q4.6,2.6 8.8,-.8', '#fff', 1.4, .9);
      front = ln('M64,12 Q80,9 89,25', MV, 2.4).replace('<path', '<path stroke-dasharray="3.6 5"') + ln('M89.6,26.6 l-6.6,-1.6 M89.6,26.6 l-.4,-7', MV, 2.4); }
    if (name === 'kick') front = ln('M76,51.6 l4,-1 M76.6,57 h3.6 M78,62.4 l3,.8', MV, 2.4) + '<g transform="translate(.6 -.6) scale(1.06) translate(-5.1 -3.1)">' + ci(89, 55, 7.2, WHT, { w: 1.8 }) + p('M89,51.4 l3.4,2.5 l-1.3,4 h-4.2 l-1.3,-4 z', DRK, { f: '#3a3448', n: 1 }) + ln('M89,51.4 v-3.4 M92.4,53.9 l3.2,-1 M91.1,57.9 l2,2.8 M86.9,57.9 l-2,2.8 M85.6,53.9 l-3.2,-1', '#3a3448', 1.2) + '</g>';
    s = (P.g === 0 ? '' : sd(P.g ? P.g[0] : px, P.g ? P.g[1] : 16, 92, P.g ? P.g[2] : 0)) + back + kBack(hx, hy, ho);
    var ang = n1(Math.atan2(-ux, uy) * 180 / Math.PI + (P.sk || 0)), i;
    if (pf) {
      s += arm(1, 1) + leg(1, 1) + ci(px, py, 5.8, pelc, { w: 2 }) + leg(0);
      if (girl && P.sk) s += p('M' + (px - 6.4) + ',' + (py - 6) + ' H' + (px + 6.4) + ' L' + (px + 13) + ',' + (py - 5) + ' L' + (px + 13.6) + ',' + (py + 5.4) + ' H' + (px - 7.4) + ' Z', SK, { w: 2 }); // she sits: the skirt lies on her thighs
      else if (girl && !swim) s += p('M' + (px - 6.4) + ',' + (py - 6) + ' L' + (px - 9) + ',' + (py + 8) + ' Q' + px + ',' + (py + 10.6) + ' ' + (px + 9) + ',' + (py + 8) + ' L' + (px + 6.4) + ',' + (py - 6) + ' Z', SK, { w: 2, t: 'rotate(' + ang + ' ' + px + ' ' + py + ')' });
      s += p(kCap(n1(sx + 5.5 * ux), n1(sy + 5.5 * uy), 6.4, n1(px - 3 * ux), n1(py - 3 * uy), 6), top) + kHead(hx, hy, ho) + mid + arm(0);
    } else {
      s += leg(0) + leg(1);
      if (girl) s += p('M' + (px - 8.4) + ',' + (py - 5) + ' L' + (px - 13) + ',' + (py + 8) + ' Q' + px + ',' + (py + 11) + ' ' + (px + 13) + ',' + (py + 8) + ' L' + (px + 8.4) + ',' + (py - 5) + ' Z', SK, { w: 2 });
      else s += p('M' + (px - 8) + ',' + (py - 4) + ' H' + (px + 8) + ' L' + (px + 8.6) + ',' + (py + 3.6) + ' Q' + px + ',' + (py + 6.6) + ' ' + (px - 8.6) + ',' + (py + 3.6) + ' Z', pelc, { w: 2 });
      for (i = 0; i < 2; i++) if (!P.a[i][4]) s += arm(i);
      s += p('M' + (sx - 9) + ',' + (sy + 3) + ' Q' + sx + ',' + (sy - 2.6) + ' ' + (sx + 9) + ',' + (sy + 3) + ' L' + (px + 8) + ',' + (py - 1) + ' Q' + px + ',' + (py + 1.6) + ' ' + (px - 8) + ',' + (py - 1) + ' Z', top);
      s += p('M' + (sx - 4.6) + ',' + (sy + .4) + ' Q' + sx + ',' + (sy + 5.6) + ' ' + (sx + 4.6) + ',' + (sy + .4) + ' Q' + sx + ',' + (sy - 1.4) + ' ' + (sx - 4.6) + ',' + (sy + .4) + ' Z', S, { f: tone(S, -.08), n: 1 });
      s += kHead(hx, hy, ho) + mid;
      for (i = 0; i < 2; i++) if (P.a[i][4]) s += arm(i);
    }
    return s + front;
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
