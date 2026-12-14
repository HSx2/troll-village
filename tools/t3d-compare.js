// The drawn troll beside the 3D troll, for the same spec (task "looks in 3D"). Evaluated inside index.html once the 3D camp has come:
//   sh tools/edge-slot.sh node tools/shoot3d.js out.png 1500x900 "demo&s=home&sheet=face" 9000 @tools/t3d-compare.js
// sheets: hair | face | body | hats | mix   (&ang=0.7 turns the 3D ones, &mood=wave, &sz=150)
(function () {
  var h = location.hash, sheet = (/sheet=(\w+)/.exec(h) || [0, 'mix'])[1], ang = +(/ang=([-\d.]+)/.exec(h) || [0, 0])[1], mood = (/mood=(\w+)/.exec(h) || [0, 'happy'])[1], SZ = +(/sz=(\d+)/.exec(h) || [0, 150])[1];
  var B = ['#ff8fb1', '#6fd3ff', '#ffd166', '#9be37a', '#c9a1ff', '#ff9f6b'], HC = ['#8e5cff', '#ff4f6a', '#2f9e44', '#ff9f1c', '#3aa0ff', '#3b2a55'];
  function S(i, o) { var s = { id: 900 + i, body: B[i % 6], hairColor: HC[i % 6], hair: i % 6, acc: 'none', eyes: 0 }, k; for (k in o) s[k] = o[k]; return s; }
  var L = [], i, hats = ['🧢', '🎀', '👒', '⛑', '🍄', '🎩', '💫', '🎓', '🌈', '🍒', '🍀', '🌻', '🎃', '🌟', '🎂', '🛸'];
  if (sheet === 'hair') { for (i = 0; i <= 10; i++) L.push(S(i, { hair: i })); }
  else if (sheet === 'face') { for (i = 3; i <= 6; i++) L.push(S(i, { eyes: i })); for (i = 1; i <= 4; i++) L.push(S(i, { br: i })); for (i = 1; i <= 5; i++) L.push(S(i, { ns: i })); for (i = 1; i <= 4; i++) L.push(S(i, { mt: i })); for (i = 1; i <= 4; i++) L.push(S(i, { er: i })); }
  else if (sheet === 'body') { for (i = 1; i <= 4; i++) L.push(S(i, { sh: i })); for (i = 1; i <= 5; i++) L.push(S(i, { pt: i })); for (i = 1; i <= 5; i++) L.push(S(i, { hp: i, hair: [0, 2, 7, 3, 8][i - 1] })); L.push(S(2, { sh: 2, pt: 3, hatE: '🎩' })); L.push(S(4, { sh: 1, pt: 1 })); L.push(S(5, { sh: 3, pt: 2 })); L.push(S(0, { sh: 4, pt: 4 })); }
  else if (sheet === 'hats') { hats.forEach(function (e, j) { L.push(S(j, { hatE: e, hair: [1, 2, 4][j % 3] })); }); }
  else if (sheet === 'old') { for (i = 0; i < 6; i++) L.push(S(i, { eyes: i % 3, acc: ['none', 'bow', 'glasses', 'scarf', 'crown', 'none'][i] })); }
  else { L = [S(0, { hair: 6, eyes: 4, br: 3, ns: 1, mt: 1, er: 1, sh: 1, pt: 3, hp: 2, hatE: '' }), S(1, { hair: 7, eyes: 5, br: 1, ns: 4, mt: 3, er: 2, sh: 2, pt: 1, hp: 3, hatE: '🌟' }), S(2, { hair: 8, eyes: 6, br: 2, ns: 5, mt: 2, er: 4, sh: 3, pt: 4, hp: 4 }),
    S(3, { hair: 9, eyes: 3, br: 4, ns: 3, mt: 4, er: 3, sh: 4, pt: 2, hp: 1, hatE: '🛸' }), S(4, { hair: 10, eyes: 1, br: 1, ns: 2, mt: 1, er: 1, sh: 0, pt: 5, hp: 5 }), S(5, { hair: 2, eyes: 2, br: 3, ns: 1, mt: 3, er: 2, sh: 1, pt: 3, hp: 2, hatE: '🎂' })]; }
  var old = document.getElementById('t3dcmp'); if (old) old.remove();
  var d = document.createElement('div'); d.id = 't3dcmp'; d.style.cssText = 'position:fixed;inset:0;background:#bfe3ff;z-index:99999;display:flex;flex-wrap:wrap;align-content:flex-start;gap:6px;padding:6px;overflow:hidden;direction:ltr';
  var err = [];
  L.forEach(function (s, j) { var c = document.createElement('div'); c.style.cssText = 'display:flex;align-items:flex-end;background:#e9f6ff;border-radius:10px;padding:2px';
    try { c.innerHTML = TrollArt.trollSVG(s, { size: SZ, mood: mood, uid: 'cmp' + j }); var sv = c.firstChild; sv.style.width = Math.round(SZ * 200 / 262) + 'px'; sv.style.height = SZ + 'px'; sv.style.flex = 'none'; } catch (e) { err.push('2d ' + j + ' ' + e.message); }
    try { var im = new Image(); im.src = Troll3D.snapshot({ spec: s, size: SZ, mood: mood, angle: ang, dpr: 2 }); im.style.height = SZ + 'px'; c.appendChild(im);
      if (/both=1/.test(h)) { var im2 = new Image(); im2.src = Troll3D.snapshot({ spec: s, size: SZ, mood: mood, angle: 0.9, dpr: 2 }); im2.style.height = SZ + 'px'; c.appendChild(im2); var im3 = new Image(); im3.src = Troll3D.snapshot({ spec: s, size: SZ, mood: mood, angle: Math.PI, dpr: 2 }); im3.style.height = SZ + 'px'; c.appendChild(im3); }
    } catch (e) { err.push('3d ' + j + ' ' + e.message + ' ' + String(e.stack).split('\n')[1]); }
    d.appendChild(c); });
  document.body.appendChild(d);
  var T = Troll3D.create(L[0], { cards: false, shadow: false }), base = Troll3D.create({ id: 1 }, { cards: false, shadow: false });
  return JSON.stringify({ n: L.length, err: err, tris0: base.tris, trisFirst: T.tris, tris: L.map(function (s) { var t = Troll3D.create(s, { cards: false, shadow: false }), n = t.tris; t.dispose(); return n; }) });
})()
