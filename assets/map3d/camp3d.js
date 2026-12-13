// task "camp3d": the camp of the home screen as a real 3D place: an island in the sea with a tent that can be entered, a campfire that lights what is near it,
// a log to sit on, trees, bushes, flowers, rocks, a patch of sand, a pebble yard, a path to a signpost and a boat (the way to the maps). three.js r147 +
// toy3d.js + map3d.js (the SAME canvas, renderer, lights and materials as the maps: TrollMap3D.shared) + pets3d.js when it is there (the animals).
// Loaded lazily by the block "ui" of index.html (M3.camp) after the flat camp is on the screen and can be used.
//
// Who decides what: index.html owns the LAYOUT of the island (CAMP3: where the tent, the fire, every spot and every piece of scenery stand, in world units) and
// the CAMERA (campView: a fixed perspective camera, tilted, fitted to the room the camp has on this screen). This file only draws. The camera is a pinhole whose
// principal point is the home spot, so "a point of the ground -> a point of the screen" (V.p) and back (V.g) are four lines of arithmetic that the page and
// this file share: what the DOM shows and what the canvas shows always agree, with and without WebGL.
//
// THE ACTOR INTERFACE. Everything that lives on the island is an actor that reports where it is ON THE GROUND:
//     state()  ->  { x, z,            the ground point under its feet (world units)
//                    s,               its size against the size it has on the home spot (the camera makes far things smaller)
//                    hidden,          true while it is inside the tent
//                    sitting, moving, pose, heading }
// and is driven by three calls of the life engine (campLife in index.html):  moveTo(spot, ms, ease) · pose(mood, look, act) · hide(yes).
// Today the troll is the game's SVG drawing in the DOM (the adapter is in campLife: it moves by CSS, and state() reads the ground point under the drawing), so
// this file gives it a contact shadow, the light of the fire, and hides it behind what stands in front of it (the occlusion canvas below). The animals are
// real 3D actors (Pets.create: goTo / follow / sit / sleep / play) that follow state(). A 3D troll takes the place of the DOM one by offering the same four
// functions (o.troll = its state) and by setting o.dom = false: then no shadow blob, no occlusion canvas and no tint are made for it.
//
// task "world3d". THE 3D TROLL: with o.spec (the spec of the drawn troll) and troll3d.js the companion is a Troll3D actor on the quality steps 0..3. It stands where
// state() says (the life engine still owns the place and the timing, so the bubble, the heart, the tap target and the tests are the same), turns to where it goes,
// walks at the speed it is moved with, sits, and takes its face and its one-shot motions from trollPose / trollAct / trollCarry. The drawn troll of the page rests
// meanwhile (trollOn() says so); on step 4, under reduced motion and without troll3d.js the drawn troll stays, as before.
// THE SESSION CACHE: the built island (KEEP) and the actors (ACT3) are kept between visits of the camp; only what belongs to one visit is thrown away.
// THE STAGED BUILD (o.staged): the island, the troll, each animal and the first picture are made in tasks of their own, so nothing blocks the page for long.
//
//   TrollCamp3D.attach(view, { V, L, q, auto, rm, soft, t0, troll, pets, skip, onReady, onFlat, onPet })  ->  instance | null (then the flat camp simply stays)
// Quality steps, the measuring of the first second and the saved step ('troll-m3q') are those of the maps. Drawing: every frame while something walks; the
// flicker of the fire alone is drawn 24 times a second, 10 times after a minute without a touch; nothing in a hidden tab, one still picture on step 4.
var TrollCamp3D = (function () {
  'use strict';
  var V3 = THREE.Vector3, TR = Toy.TR, PI = Math.PI, FIRE_I = { day: 0.55, dusk: 1.35, night: 2.1 }, GLOW = { day: 0.3, dusk: 0.55, night: 0.8 };
  var mats = null, KEEP = null, ACT3 = { troll: null, pets: [] };
  function keepDrop() { var k = KEEP; KEEP = null; if (!k) return; k.world.traverse(function (x) { if (x.isMesh && (!mats || x.geometry !== mats.flame && x.geometry !== mats.plane) || x.isPoints) x.geometry.dispose(); }); }
  function actDrop() { try { if (window.Troll3D) Troll3D.oneDrop(); } catch (e) {} ACT3.pets.forEach(function (c) { try { if (c) c.p.dispose(); } catch (e) {} }); ACT3 = { troll: null, pets: [] }; }
  function at(m, l) { return m.clone().multiply(l); }
  function shared2(sh) {                                  // made once for the session: the flames, the glow, the sparks, the soft shadow under the troll
    if (mats) return mats;
    var glow = sh.canvasTex(128, function (c, s) { var g = c.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); g.addColorStop(0, 'rgba(255,214,120,1)'); g.addColorStop(0.4, 'rgba(255,170,60,.6)'); g.addColorStop(1, 'rgba(255,140,40,0)'); c.fillStyle = g; c.fillRect(0, 0, s, s); });
    var dot = sh.canvasTex(32, function (c, s) { var g = c.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.45, 'rgba(255,255,255,.8)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, s, s); });
    var blob = sh.canvasTex(64, function (c, s) { var g = c.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); g.addColorStop(0, 'rgba(255,255,255,.62)'); g.addColorStop(0.55, 'rgba(255,255,255,.34)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, s, s); });
    mats = { glow: new THREE.SpriteMaterial({ map: glow, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.4 }),
      fl: ['#ff5a2a', '#ffa21f', '#ffe45c'].map(function (c) { return new THREE.MeshBasicMaterial({ color: c }); }),
      spark: new THREE.PointsMaterial({ map: dot, color: '#ffd76a', size: 6, sizeAttenuation: false, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }),
      drop: new THREE.MeshBasicMaterial({ color: '#7fd4ff' }),
      blob: new THREE.MeshBasicMaterial({ map: blob, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
      flame: Toy.lathe([[0, 0], [0.3, 0.07], [0.37, 0.28], [0.26, 0.6], [0.11, 0.88], [0, 1.05]], 10), plane: new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2) };
    return mats;
  }

  // ---------- the models of the camp (rounded shapes into the accumulator, as every model of the maps) ----------
  function tent(a, m) {                                   // door towards +z; 3.0 wide, 2.8 high, 2.3 deep. Two slopes, a back wall, a floor, and a front wall that is only a frame: the door is a real opening
    var G = '#3ecf62', DK = '#167a36', LT = '#8ff0a4', w = 1.5, h = 2.8, d = 2.3, len = Math.hypot(w, h) + 0.1, ph = Math.atan2(h, w), NA = { noAO: 1 };
    [-1, 1].forEach(function (s) {
      a.add(Toy.rbox(len, 0.12, d, 0.05), at(m, TR(s * w / 2, h / 2, 0, 0, 1, 1, 1, 0, -s * ph)), G);
      a.add(new THREE.BoxGeometry(len - 0.2, 0.03, d - 0.12), at(m, TR(s * (w / 2 - 0.07), h / 2 - 0.05, 0, 0, 1, 1, 1, 0, -s * ph)), '#0f5a28', { noAO: 1, g: 0.3 });     // the lining: the inside of the tent is dark
      a.add(Toy.rbox(0.2, 0.05, d + 0.04, 0.02), at(m, TR(s * (w * 0.56 + 0.05), h * 0.44 + 0.04, 0, 0, 1, 1, 1, 0, -s * ph)), LT, NA);                                   // a light stripe on each slope
    });
    a.add(Toy.tri([[-1.42, 0], [-0.96, 0], [0, 2.14], [0.96, 0], [1.42, 0], [0, 2.7]], 0.1), at(m, TR(0, 0, d / 2 - 0.05)), '#31bd57');                                   // the frame of the door
    a.add(Toy.tri([[-1.4, 0], [1.4, 0], [0, 2.66]], 0.06), at(m, TR(0, 0, -d / 2 + 0.03)), DK, { g: 0.4 });
    a.add(new THREE.BoxGeometry(2.7, 0.05, d - 0.1), at(m, TR(0, 0.03, 0)), '#1f6b3a', { noAO: 1, g: 0.2 });
    a.add(Toy.rod(0.07, d + 0.25, 6), at(m, TR(0, h + 0.02, 0, 0, 1, 1, 1, PI / 2)), LT, NA);
    a.add(Toy.rod(0.03, 0.5, 5), at(m, TR(0, h + 0.3, d / 2 + 0.05)), '#c98a5a', NA); a.add(Toy.tri([[0, 0], [0.42, 0.13], [0, 0.26]], 0.03), at(m, TR(0.02, h + 0.3, d / 2 + 0.05)), '#ffd23f', NA);
  }
  // ---------- task "houses": the homes that can stand in the place of the tent (Yaniv, 2026-12-13). A ladder of rising value that is read without words:
  // tent -> a shack of planks -> a wooden house -> a stone house -> a fine stone house -> a castle -> a palace -> a space ship.
  // The rules every home keeps, so the life of the camp needs no change: the door faces +z and is a REAL opening at x = 0 (1.3 wide, 2.0 high or more, nothing
  // in it); the inside is hollow and dark, with a floor and a back wall (the troll walks in, sleeps there and peeks out); the footprint is not larger than the
  // tent's (3.0 wide, 2.3 deep: the obstacle and the ways of the troll are worked out from L.tent); the height is up to 3.8.
  var HOMES = ['tent', 'hut', 'wood', 'stone', 'stone2', 'castle', 'palace', 'ship'], NA = { noAO: 1 }, DKO = { noAO: 1, g: 0.3 }, GOLD = '#ffc83d', GOLD2 = '#f0a400', GLASS = '#57c1ff';
  function ext(shape, t, bev) { bev = bev == null ? 0.03 : bev; var g = new THREE.ExtrudeGeometry(shape, { depth: Math.max(0.01, t - bev * 2), bevelEnabled: bev > 0, bevelSize: bev, bevelThickness: bev, bevelSegments: 2, curveSegments: 8 }); g.translate(0, 0, -(t - bev * 2) / 2); return Toy.smooth(g, 50); }
  // the outline of a wall, w wide, h high at the eaves and rh more at the ridge (0: a flat top), with the opening of a door cut into its foot (dr = [width, height, arched])
  function wallShape(w, h, rh, dr) {
    var s = new THREE.Shape(), r; s.moveTo(-w / 2, 0);
    if (dr) { r = dr[0] / 2; s.lineTo(-r, 0); if (dr[2]) { s.lineTo(-r, dr[1] - r); s.absarc(0, dr[1] - r, r, PI, 0, true); } else { s.lineTo(-r, dr[1]); s.lineTo(r, dr[1]); } s.lineTo(r, 0); }
    s.lineTo(w / 2, 0); s.lineTo(w / 2, h); if (rh) s.lineTo(0, h + rh); s.lineTo(-w / 2, h); s.closePath(); return s;
  }
  // the hollow body: a front wall with the door, a back wall, two side walls, a floor, and a dark lining on everything that is seen through the door
  function shell(a, m, o) {
    var w = o.w, d = o.d, h = o.h, rh = o.rh || 0, t = o.t || 0.14, IN = o.dark || '#3a2a3e';
    a.add(ext(wallShape(w, h, rh, o.door), t), at(m, TR(0, 0, d / 2 - t / 2)), o.wall);
    a.add(ext(wallShape(w, h, rh, null), t), at(m, TR(0, 0, -d / 2 + t / 2)), o.wall);
    [-1, 1].forEach(function (s) { a.add(Toy.rbox(t, h, d - t * 2 + 0.04, 0.04), at(m, TR(s * (w / 2 - t / 2), h / 2, 0)), o.wall);
      a.add(new THREE.BoxGeometry(0.02, h - 0.06, d - t * 2), at(m, TR(s * (w / 2 - t - 0.012), h / 2, 0)), IN, DKO); });
    a.add(ext(wallShape(w - t * 2, h, rh ? rh * (1 - t * 2 / w) : 0, null), 0.02, 0), at(m, TR(0, 0, -d / 2 + t + 0.012)), IN, DKO);
    a.add(new THREE.BoxGeometry(w - t * 2, 0.05, d - t), at(m, TR(0, 0.03, 0)), o.floor || '#5a4636', { noAO: 1, g: 0.2 });
    if (!rh) a.add(new THREE.BoxGeometry(w - t * 2, 0.02, d - t * 2), at(m, TR(0, h - 0.05, 0)), IN, DKO);
  }
  // a gable roof of two slabs over a shell (its inside is hollow up to the ridge and lined dark). ov: how far it hangs over the walls. Returns pt(s, u, lift, z):
  // the matrix of a thing that lies on the slope of side s at the part u of the way from the ridge (0) to the eaves (1)
  function gable(a, m, o, col, ov, th, dark) {
    var hw = o.w / 2, dxr = hw + ov, dyr = o.rh * dxr / hw, ph = Math.atan2(dyr, dxr), len = Math.hypot(dxr, dyr), d = o.d + 0.3, top = o.h + o.rh + 0.04;
    th = th || 0.14;
    function pt(s, u, lift, z, sx, sy, sz) { return at(m, TR(s * (dxr * u + Math.sin(ph) * (lift || 0)), top - dyr * u + Math.cos(ph) * (lift || 0), z || 0, 0, sx || 1, sy || 1, sz || 1, 0, -s * ph)); }
    [-1, 1].forEach(function (s) {
      a.add(Toy.rbox(len + 0.08, th, d, 0.05), pt(s, 0.5, 0), col);
      a.add(new THREE.BoxGeometry(len - 0.25, 0.02, o.d - 0.3), pt(s, 0.46, -th / 2 - 0.012), dark || '#3a2a3e', DKO);
    });
    return { pt: pt, len: len, d: d, top: top, ph: ph };
  }
  function rows(a, G, n, col, hgt) { var i; [-1, 1].forEach(function (s) { for (i = 1; i <= n; i++) a.add(new THREE.BoxGeometry(0.07, hgt || 0.05, G.d + 0.03), G.pt(s, i / (n + 0.25), 0.085), col, NA); }); }   // the rows of a tiled roof
  function ridge(a, m, G, col, r) { a.add(Toy.rod(r || 0.08, G.d + 0.1, 6), at(m, TR(0, G.top + 0.05, 0, 0, 1, 1, 1, PI / 2)), col, NA); }
  function chimney(a, m, x, y, z, col, cap) { a.add(Toy.rbox(0.34, 0.9, 0.34, 0.06), at(m, TR(x, y, z)), col, NA); a.add(Toy.rbox(0.44, 0.13, 0.44, 0.05), at(m, TR(x, y + 0.48, z)), cap, NA); }
  function roundWin(a, m, x, y, z, r, frame) { a.add(Toy.rcyl(r + 0.07, 0.08, 0.03, 14), at(m, TR(x, y, z - 0.04, 0, 1, 1, 1, PI / 2)), frame, NA); a.add(Toy.rcyl(r, 0.1, 0.03, 14), at(m, TR(x, y, z - 0.04, 0, 1, 1, 1, PI / 2)), GLASS, NA); }
  function lamp(a, m, x, y, z) { a.add(Toy.rbox(0.05, 0.05, 0.2, 0.02), at(m, TR(x, y + 0.2, z - 0.06)), '#5a4636', NA); a.add(Toy.rbox(0.16, 0.22, 0.16, 0.05), at(m, TR(x, y, z)), '#ffe27a', { noAO: 1, g: 0.2 }); a.add(Toy.rbox(0.2, 0.05, 0.2, 0.02), at(m, TR(x, y + 0.13, z)), '#5a4636', NA); }
  function flag(a, m, x, y, z, col, s) { s = s || 1; a.add(Toy.rod(0.025, 0.5 * s, 5), at(m, TR(x, y + 0.25 * s, z)), '#c9ced9', NA); a.add(Toy.tri([[0, 0], [0.4 * s, 0.11 * s], [0, 0.22 * s]], 0.03), at(m, TR(x + 0.02, y + 0.27 * s, z)), col, NA); a.add(Toy.sph(0.045 * s, 6, 5), at(m, TR(x, y + 0.53 * s, z)), GOLD, NA); }
  function cone(a, m, x, y, z, r, hh, col) { a.add(Toy.lathe([[0, 0], [r, 0], [r + 0.03, 0.05], [r * 0.9, 0.14], [r * 0.5, hh * 0.56], [r * 0.12, hh * 0.95], [0, hh]], 14), at(m, TR(x, y, z)), col, NA); }
  function dome(a, m, x, y, z, r, col) { a.add(Toy.lathe([[0, 0], [r * 0.82, 0], [r * 0.98, r * 0.3], [r, r * 0.62], [r * 0.78, r * 1.12], [r * 0.34, r * 1.5], [r * 0.08, r * 1.82], [0, r * 1.9]], 16), at(m, TR(x, y, z)), col, { noAO: 1 }); a.add(Toy.sph(r * 0.16, 8, 6), at(m, TR(x, y + r * 1.98, z)), GOLD, NA); a.add(Toy.rod(r * 0.04, r * 0.3, 5), at(m, TR(x, y + r * 2.2, z)), GOLD, NA); }
  function pb(w, h, d) { return Toy.smooth(new THREE.BoxGeometry(w, h, d), 100); }                         // a small stone: a plain box (12 triangles) whose normals are rounded, so it is lit like a pebble
  function battle(a, m, x0, x1, y, z, n, col) { for (var i = 0; i < n; i++) a.add(pb(0.22, 0.24, 0.2), at(m, TR(x0 + (x1 - x0) * i / (n - 1), y, z)), col, NA); }

  // 1. the shack: crooked planks of three browns, a patched roof with a sheet of tin, a bent stove pipe. Poor, and cosy
  function hut(a, m) {
    var o = { w: 2.3, d: 1.95, h: 1.72, rh: 0.92, wall: '#b9825a', door: [1.2, 1.98, 0], dark: '#33241c', floor: '#5a4030' }, B = ['#a8704a', '#c9966b', '#9a6642'], i, fz = o.d / 2;
    shell(a, m, o);
    for (i = 0; i < 4; i++) [-1, 1].forEach(function (s) { if (i > 1) return; a.add(Toy.rbox(0.24, 1.5 + (i ? 0.25 : 0.05), 0.05, 0.02), at(m, TR(s * (0.73 + i * 0.27), 0.78 + (i ? 0.1 : 0), fz + 0.02, 0, 1, 1, 1, 0, s * (i ? 0.03 : -0.02))), B[(i + (s > 0 ? 1 : 0)) % 3]); });   // planks beside the door, each a little crooked
    [-1, 1].forEach(function (s) { for (i = 0; i < 5; i++) a.add(Toy.rbox(0.05, 1.62, 0.34, 0.02), at(m, TR(s * (o.w / 2 + 0.02), 0.84, -0.72 + i * 0.37)), B[i % 3]); });                                  // planks of the side walls
    a.add(Toy.rbox(0.11, 2.02, 0.09, 0.03), at(m, TR(-0.66, 1.0, fz + 0.04)), '#5f3a26'); a.add(Toy.rbox(0.11, 2.02, 0.09, 0.03), at(m, TR(0.66, 1.0, fz + 0.04)), '#5f3a26');
    a.add(Toy.rbox(1.5, 0.12, 0.1, 0.03), at(m, TR(0, 2.06, fz + 0.04, 0, 1, 1, 1, 0, 0.03)), '#5f3a26', NA);                                                                                                 // the beam over the door
    a.add(Toy.rbox(0.5, 0.1, 0.05, 0.02), at(m, TR(0, 2.34, fz + 0.03, 0, 1, 1, 1, 0, -0.5)), '#c9966b', NA);                                                                                               // a board nailed over a crack
    var G = gable(a, m, o, '#a08674', 0.2, 0.12, '#33241c');
    [[-1, 0.3, 0.3, '#c2a58e'], [-1, 0.72, -0.5, '#6b5546'], [1, 0.55, 0.45, '#a9cbe0'], [1, 0.25, -0.55, '#c2a58e'], [1, 0.84, -0.3, '#6b5546']].forEach(function (p) { a.add(Toy.rbox(0.5, 0.04, 0.62, 0.02), G.pt(p[0], p[1], 0.075, p[2]), p[3], NA); });   // patches; the pale one is tin
    a.add(Toy.rod(0.07, G.d + 0.06, 6), at(m, TR(0, G.top + 0.03, 0, 0, 1, 1, 1, PI / 2 + 0.02)), '#75604f', NA);
    a.add(Toy.rcyl(0.09, 0.62, 0.02, 8), at(m, TR(0.62, 2.3, -0.45)), '#8a94a3', NA); a.add(Toy.rcyl(0.09, 0.3, 0.02, 8), at(m, TR(0.62, 2.9, -0.45, 0, 1, 1, 1, 0, -0.6)), '#8a94a3', NA); a.add(Toy.rcyl(0.14, 0.06, 0.02, 8), at(m, TR(0.8, 3.14, -0.45, 0, 1, 1, 1, 0, -0.6)), '#6f7886', NA);
  }
  // 2. the wooden house: honey logs, a red tiled roof, a stone chimney, a round window, flower boxes, a lamp
  function wood(a, m) {
    var o = { w: 2.45, d: 2.0, h: 1.8, rh: 1.02, wall: '#e9ad62', door: [1.3, 2.0, 0], dark: '#3a2a22', floor: '#7a5236' }, i, fz = o.d / 2;
    shell(a, m, o);
    for (i = 0; i < 5; i++) [-1, 1].forEach(function (s) { a.add(Toy.rod(0.17, 0.3, 6), at(m, TR(s * 0.94, 0.19 + i * 0.37, fz + 0.01, 0, 1, 1, 1, 0, PI / 2)), i % 2 ? '#e09a4c' : '#f0b870');                    // logs beside the door
      a.add(Toy.rod(0.17, o.d - 0.2, 6), at(m, TR(s * (o.w / 2 - 0.02), 0.19 + i * 0.37, 0, 0, 1, 1, 1, PI / 2)), i % 2 ? '#e09a4c' : '#f0b870'); });
    a.add(Toy.rbox(0.14, 2.1, 0.12, 0.04), at(m, TR(-0.72, 1.05, fz + 0.05)), '#fff0d2'); a.add(Toy.rbox(0.14, 2.1, 0.12, 0.04), at(m, TR(0.72, 1.05, fz + 0.05)), '#fff0d2'); a.add(Toy.rbox(1.62, 0.15, 0.13, 0.04), at(m, TR(0, 2.1, fz + 0.05)), '#fff0d2', NA);
    roundWin(a, m, 0, 2.47, fz + 0.1, 0.17, '#fff0d2');
    [-1, 1].forEach(function (s) { a.add(Toy.rbox(0.42, 0.14, 0.16, 0.04), at(m, TR(s * 1.0, 0.1, fz + 0.2)), '#a05a3c'); [-0.12, 0, 0.12].forEach(function (dx, k) { a.add(Toy.sph(0.075, 7, 5), at(m, TR(s * 1.0 + dx, 0.22, fz + 0.2)), ['#ff7ab8', '#ffd23f', '#ff5a5f'][k], NA); }); });
    lamp(a, m, 0.98, 1.72, fz + 0.16);
    var G = gable(a, m, o, '#f5423c', 0.24, 0.15); rows(a, G, 4, '#d6322d'); ridge(a, m, G, '#ff7a70');
    chimney(a, m, 0.68, 2.72, -0.42, '#d9d4e6', '#b9b2d0');
  }
  // the stones of a wall: a few blocks that stand a little out of it, in two tones
  function blocks(a, m, list, z, c1, c2) { list.forEach(function (b, k) { a.add(pb(b[2], b[3], 0.07), at(m, TR(b[0], b[1], z)), k % 2 ? c1 : c2); }); }
  function archTrim(a, m, r, dh, z, col, key) {                                                             // the stones round an arched door, with a keystone
    var i, n = 8, cy = dh - r; for (i = 0; i <= n; i++) { var an = PI * i / n, rr = r + 0.13; a.add(pb(0.25, 0.24, 0.12), at(m, TR(Math.cos(an) * rr, cy + Math.sin(an) * rr, z, 0, 1, 1, 1, 0, an - PI / 2)), i === 4 && key ? key : col, NA); }
    [-1, 1].forEach(function (s) { for (i = 0; i < 3; i++) a.add(pb(0.25, cy / 3 - 0.02, 0.12), at(m, TR(s * (r + 0.13), cy / 6 + i * cy / 3, z)), col); });
  }
  // 3. the stone house: pale stones, an arched door of cut stone, a blue slate roof
  function stone(a, m) {
    var o = { w: 2.5, d: 2.0, h: 1.9, rh: 1.05, wall: '#f1ecf8', door: [1.3, 2.05, 1], dark: '#2f2a40', floor: '#6c6680' }, fz = o.d / 2;
    shell(a, m, o);
    blocks(a, m, [[-1.05, 0.2, 0.34, 0.24], [1.02, 0.55, 0.36, 0.24], [-1.0, 1.0, 0.3, 0.22], [1.06, 1.35, 0.3, 0.22], [-1.04, 1.6, 0.34, 0.22], [0.5, 2.5, 0.34, 0.2], [-0.55, 2.42, 0.3, 0.2]], fz + 0.02, '#c5bfdb', '#eceaf4');
    [-1, 1].forEach(function (s) { for (var i = 0; i < 4; i++) a.add(pb(0.07, 0.24, 0.4), at(m, TR(s * (o.w / 2 + 0.01), 0.3 + i * 0.42, -0.6 + ((i * 7) % 4) * 0.36)), i % 2 ? '#c5bfdb' : '#eceaf4'); });
    archTrim(a, m, 0.65, 2.05, fz + 0.05, '#b9b2d0', '#eceaf4');
    roundWin(a, m, 0, 2.62, fz + 0.1, 0.15, '#ffffff');
    var G = gable(a, m, o, '#3d8bff', 0.24, 0.16); rows(a, G, 5, '#2b6fe0'); ridge(a, m, G, '#7fb6ff');
    chimney(a, m, -0.7, 2.78, -0.4, '#c5bfdb', '#9a93b8'); lamp(a, m, -1.0, 1.9, fz + 0.16);
  }
  // 4. the fine stone house: white stone with golden corner stones, columns and a golden keystone, a purple roof with a golden ridge and balls, a round window in gold
  function stone2(a, m) {
    var o = { w: 2.5, d: 2.0, h: 2.0, rh: 1.08, wall: '#fbf3e4', door: [1.3, 2.08, 1], dark: '#33284a', floor: '#5d4470' }, fz = o.d / 2, i;
    shell(a, m, o);
    [-1, 1].forEach(function (s) { for (i = 0; i < 5; i++) a.add(pb(0.26, 0.3, 0.26), at(m, TR(s * (o.w / 2 - 0.06), 0.2 + i * 0.4, fz - 0.06)), i % 2 ? '#ffd98a' : '#f4b942');                    // corner stones
      a.add(Toy.rcyl(0.11, 1.78, 0.03, 10), at(m, TR(s * 0.86, 0.1, fz + 0.14)), '#ffffff'); a.add(Toy.rbox(0.32, 0.12, 0.32, 0.04), at(m, TR(s * 0.86, 0.06, fz + 0.14)), GOLD); a.add(Toy.rbox(0.32, 0.12, 0.32, 0.04), at(m, TR(s * 0.86, 1.92, fz + 0.14)), GOLD, NA);   // columns
      a.add(Toy.rbox(0.07, 0.6, 0.36, 0.03), at(m, TR(s * (o.w / 2 + 0.01), 1.15, 0.25)), '#ffffff', NA); a.add(Toy.rbox(0.08, 0.44, 0.24, 0.03), at(m, TR(s * (o.w / 2 + 0.02), 1.15, 0.25)), GLASS, NA); });   // side windows
    archTrim(a, m, 0.65, 2.08, fz + 0.05, '#ffffff', GOLD);
    a.add(Toy.rbox(o.w + 0.1, 0.12, 0.14, 0.04), at(m, TR(0, 2.06, fz + 0.12)), GOLD, NA);                                                                                                                    // a golden band over the columns
    roundWin(a, m, 0, 2.66, fz + 0.1, 0.2, GOLD); a.add(Toy.rbox(0.04, 0.4, 0.04, 0.01), at(m, TR(0, 2.66, fz + 0.12)), GOLD, NA); a.add(Toy.rbox(0.4, 0.04, 0.04, 0.01), at(m, TR(0, 2.66, fz + 0.12)), GOLD, NA);
    var G = gable(a, m, o, '#8f5bff', 0.24, 0.17, '#33284a'); rows(a, G, 5, '#7641ee'); ridge(a, m, G, GOLD, 0.09);
    [-1, 1].forEach(function (s) { a.add(Toy.sph(0.13, 8, 6), at(m, TR(0, G.top + 0.16, s * (G.d / 2 + 0.02))), GOLD, NA); a.add(Toy.rbox(G.len + 0.1, 0.06, 0.1, 0.02), G.pt(s, 0.5, 0.11, G.d / 2 - 0.03), GOLD, NA); });   // balls on the ridge, a golden edge on the front of the roof
    chimney(a, m, 0.72, 2.92, -0.42, '#fbf3e4', GOLD); lamp(a, m, -1.07, 1.5, fz + 0.3); lamp(a, m, 1.07, 1.5, fz + 0.3);
    flag(a, m, 0, G.top + 0.2, -0.2, '#ff4fa3', 1.1);
  }
  // 5. the castle: a wall with battlements and an arched gate, two round towers with blue roofs and flags in front, a high keep behind
  function castle(a, m) {
    var S = '#f4f2fb', S2 = '#dcd7ec', B = '#4f8dff', o = { w: 2.1, d: 1.9, h: 2.45, wall: S, door: [1.3, 2.05, 1], dark: '#2b2740', floor: '#5d5873' }, fz = o.d / 2, i;
    shell(a, m, o);
    a.add(Toy.rbox(o.w + 0.16, 0.16, o.d + 0.16, 0.05), at(m, TR(0, o.h + 0.02, 0)), S2, NA);
    battle(a, m, -0.4, 0.4, o.h + 0.2, fz, 3, S); battle(a, m, -0.9, 0.9, o.h + 0.2, -fz, 5, S);
    archTrim(a, m, 0.65, 2.05, fz + 0.05, S2, GOLD);
    blocks(a, m, [[-0.2, 2.3, 0.3, 0.16], [0.3, 2.28, 0.26, 0.16]], fz + 0.02, S2, '#f8f6ff');
    [-1, 1].forEach(function (s) {                                                                                                                                                                             // the front towers
      var x = s * 1.08, z = fz - 0.1;
      a.add(Toy.rcyl(0.4, 2.6, 0.06, 16), at(m, TR(x, 0, z)), S); a.add(Toy.rcyl(0.47, 0.2, 0.05, 16), at(m, TR(x, 2.47, z)), S2, NA);
      for (i = 0; i < 6; i++) a.add(pb(0.16, 0.2, 0.16), at(m, TR(x + Math.cos(i * PI / 3) * 0.4, 2.75, z + Math.sin(i * PI / 3) * 0.4, -i * PI / 3)), S, NA);
      cone(a, m, x, 2.69, z, 0.36, 0.72, B); flag(a, m, x, 3.36, z, s > 0 ? '#ffd23f' : '#ff4fa3', 0.7);
      a.add(Toy.rbox(0.14, 0.34, 0.08, 0.05), at(m, TR(x, 1.75, z + 0.38)), '#3a3560', NA); a.add(Toy.rbox(0.14, 0.34, 0.08, 0.05), at(m, TR(x, 0.9, z + 0.38)), '#3a3560', NA);
      a.add(Toy.rcyl(0.44, 0.16, 0.05, 16), at(m, TR(x, 0, z)), S2);
    });
    a.add(Toy.rbox(0.9, 1.0, 0.8, 0.06), at(m, TR(0, o.h + 0.5, -0.4)), '#f8f6ff', NA); battle(a, m, -0.34, 0.34, o.h + 1.1, 0.0, 3, S); battle(a, m, -0.34, 0.34, o.h + 1.1, -0.78, 3, S);                     // the keep
    a.add(Toy.rbox(0.2, 0.34, 0.06, 0.08), at(m, TR(0, o.h + 0.55, 0.01)), GLASS, NA);
    lamp(a, m, -0.52, 2.2, fz + 0.2); lamp(a, m, 0.52, 2.2, fz + 0.2);
  }
  // 6. the palace: white marble and gold, a great golden dome, two slim towers with golden domes, columns, a red carpet, jewels
  function palace(a, m) {
    var W = '#ffffff', RUBY = '#ff3d6e', TEAL = '#36d6c8', o = { w: 2.3, d: 1.9, h: 2.3, wall: W, door: [1.3, 2.1, 1], dark: '#3a1f4a', floor: '#b0224a' }, fz = o.d / 2, i;
    shell(a, m, o);
    a.add(Toy.rbox(o.w + 0.2, 0.18, o.d + 0.2, 0.06), at(m, TR(0, o.h + 0.03, 0)), GOLD, NA);
    [-1, 1].forEach(function (s) { a.add(Toy.rbox(0.16, 0.16, o.d + 0.1, 0.04), at(m, TR(s * (o.w / 2), 0.08, 0)), GOLD); a.add(Toy.rbox(0.07, 0.7, 0.34, 0.03), at(m, TR(s * (o.w / 2 + 0.01), 1.25, -0.2)), GOLD, NA); a.add(Toy.rbox(0.09, 0.54, 0.22, 0.03), at(m, TR(s * (o.w / 2 + 0.02), 1.25, -0.2)), GLASS, NA); });
    archTrim(a, m, 0.65, 2.1, fz + 0.05, GOLD, RUBY);
    a.add(Toy.rcyl(0.68, 0.28, 0.05, 18), at(m, TR(0, o.h + 0.1, -0.1)), W, NA); a.add(Toy.rcyl(0.71, 0.08, 0.03, 18), at(m, TR(0, o.h + 0.3, -0.1)), GOLD, NA); dome(a, m, 0, o.h + 0.36, -0.1, 0.56, GOLD);
    for (i = 0; i < 8; i++) a.add(Toy.sph(0.065, 6, 5), at(m, TR(Math.cos(i * PI / 4 + 0.4) * 0.69, o.h + 0.22, -0.1 + Math.sin(i * PI / 4 + 0.4) * 0.69)), i % 2 ? RUBY : TEAL, NA);                             // jewels round the dome
    [-1, 1].forEach(function (s) {
      var x = s * 1.14, z = fz - 0.12;
      a.add(Toy.rcyl(0.3, 2.9, 0.05, 14), at(m, TR(x, 0, z)), W); a.add(Toy.rcyl(0.35, 0.14, 0.04, 14), at(m, TR(x, 0, z)), GOLD); a.add(Toy.rcyl(0.36, 0.16, 0.04, 14), at(m, TR(x, 2.82, z)), GOLD, NA);
      a.add(Toy.rcyl(0.325, 0.09, 0.03, 14), at(m, TR(x, 1.5, z)), GOLD, NA); a.add(Toy.rcyl(0.325, 0.09, 0.03, 14), at(m, TR(x, 0.75, z)), GOLD, NA); a.add(Toy.rcyl(0.325, 0.09, 0.03, 14), at(m, TR(x, 2.25, z)), GOLD, NA); dome(a, m, x, 2.96, z, 0.3, TEAL);
      a.add(Toy.rbox(0.16, 0.36, 0.08, 0.07), at(m, TR(x, 1.9, z + 0.28)), GLASS, NA); a.add(Toy.rbox(0.16, 0.36, 0.08, 0.07), at(m, TR(x, 1.14, z + 0.28)), GLASS, NA);
      a.add(Toy.rcyl(0.085, 2.0, 0.03, 8), at(m, TR(s * 0.82, 0.1, fz + 0.12)), GOLD); a.add(Toy.sph(0.11, 8, 6), at(m, TR(s * 0.82, 2.2, fz + 0.12)), RUBY, NA);
      dome(a, m, s * 0.78, o.h + 0.12, -0.68, 0.2, TEAL);                                                                                                                                                      // two small domes behind
    });
    a.add(Toy.sph(0.1, 8, 6), at(m, TR(0, 2.36, fz + 0.14)), TEAL, NA);
    a.add(new THREE.BoxGeometry(1.2, 0.03, 0.5), at(m, TR(0, 0.02, fz + 0.2)), '#e02d58', { noAO: 1, g: 0.2 }); a.add(new THREE.BoxGeometry(1.34, 0.025, 0.5), at(m, TR(0, 0.015, fz + 0.2)), GOLD, { noAO: 1, g: 0.2 });   // the red carpet with a golden edge
  }
  // 7. the space ship: a white rocket with a red nose, three fins, round windows in golden rings, a hatch with a golden frame, engines, an aerial with a light
  function ship(a, m) {
    var R0 = 1.02, gap = 2 * Math.asin(0.66 / R0), W = '#f4f6ff', RED = '#ff4b4b', i, v2 = function (p) { return p.map(function (q) { return new THREE.Vector2(Math.max(0.0001, q[0]), q[1]); }); };
    var low = [[R0 - 0.08, 0], [R0, 0.08], [R0, 2.08]], up = [[R0, 2.08], [R0 * 0.99, 2.35], [R0 * 0.93, 2.7]], nose = [[R0 * 0.93, 2.7], [R0 * 0.8, 3.0], [R0 * 0.56, 3.3], [R0 * 0.28, 3.52], [R0 * 0.08, 3.62], [0, 3.64]];
    a.add(new THREE.LatheGeometry(v2(low), 22, gap / 2, 2 * PI - gap), m, W);                                                                                                                                  // the body, open where the hatch is
    a.add(new THREE.LatheGeometry(v2(up), 22), m, W, NA); a.add(new THREE.LatheGeometry(v2(nose), 22), m, RED, NA);
    a.add(new THREE.LatheGeometry(v2([[R0 - 0.07, 2.06], [R0 - 0.07, 0.05]]), 22, gap / 2, 2 * PI - gap), m, '#2a2f55', DKO);                                                                                  // the inside (the faces look inwards)
    a.add(new THREE.CircleGeometry(R0 - 0.06, 22).rotateX(-PI / 2), at(m, TR(0, 0.04, 0)), '#3c4270', { noAO: 1, g: 0.2 }); a.add(new THREE.CircleGeometry(R0 - 0.06, 22).rotateX(PI / 2), at(m, TR(0, 2.06, 0)), '#2a2f55', DKO);
    a.add(new THREE.LatheGeometry(v2([[R0 + 0.03, 2.02], [R0 + 0.05, 2.1], [R0 + 0.03, 2.2]]), 22), m, '#4aa8ff', NA); a.add(new THREE.LatheGeometry(v2([[R0 * 0.94, 2.62], [R0 * 0.98, 2.7], [R0 * 0.93, 2.78]]), 22), m, GOLD, NA);   // a blue band, a golden ring under the nose
    [-1, 1].forEach(function (s) { a.add(Toy.rcyl(0.09, 2.06, 0.03, 8), at(m, TR(s * 0.66, 0, Math.sqrt(R0 * R0 - 0.66 * 0.66) + 0.02)), GOLD); });                                                            // the frame of the hatch
    a.add(new THREE.LatheGeometry(v2([[R0 + 0.02, 2.0], [R0 + 0.08, 2.07], [R0 + 0.02, 2.14]]), 8, -gap / 2 - 0.05, gap + 0.1), m, GOLD, NA);
    a.add(Toy.rbox(1.2, 0.06, 0.55, 0.02), at(m, TR(0, 0.03, R0 + 0.12, 0, 1, 1, 1, 0.05)), '#c9ced9', { noAO: 1, g: 0.3 });                                                                                  // the ramp
    [PI / 2, -PI / 2, PI].forEach(function (an) { var mm = at(m, TR(0, 0, 0, an));                                                                                                                                   // three fins: two at the sides behind, one at the back
      a.add(Toy.tri([[R0 - 0.1, 0.0], [R0 + 0.44, 0.0], [R0 + 0.44, 0.6], [R0 - 0.02, 1.95], [R0 - 0.1, 1.95]], 0.14).rotateY(-PI / 2), mm, RED); a.add(Toy.sph(0.1, 8, 6), at(mm, TR(0, 0.62, R0 + 0.42)), GOLD, NA); });
    [1.12, -1.12].forEach(function (an) { [0.95, 1.6].forEach(function (y, k) { var mm = at(m, TR(0, 0, 0, an));                                                                                               // the round windows
      a.add(Toy.rcyl(0.25 - k * 0.04, 0.1, 0.03, 14), at(mm, TR(0, y, R0 - 0.03, 0, 1, 1, 1, PI / 2)), GOLD, NA); a.add(Toy.rcyl(0.18 - k * 0.04, 0.13, 0.03, 14), at(mm, TR(0, y, R0 - 0.03, 0, 1, 1, 1, PI / 2)), GLASS, NA); }); });
    a.add(Toy.rcyl(0.2, 0.1, 0.03, 14), at(m, TR(0, 2.98, R0 * 0.79, 0, 1, 1, 1, PI / 2 - 0.5)), GOLD, NA); a.add(Toy.rcyl(0.14, 0.13, 0.03, 14), at(m, TR(0, 2.98, R0 * 0.79, 0, 1, 1, 1, PI / 2 - 0.5)), GLASS, NA);   // a window over the hatch
    a.add(Toy.rod(0.03, 0.16, 5), at(m, TR(0, 3.7, 0)), '#c9ced9', NA); a.add(Toy.sph(0.09, 8, 6), at(m, TR(0, 3.84, 0)), '#ffe27a', { noAO: 1, g: 0.2 });
    for (i = 0; i < 3; i++) a.add(Toy.sph(0.07, 6, 5), at(m, TR(-0.3 + i * 0.3, 2.34, Math.sqrt(R0 * R0 - Math.pow(-0.3 + i * 0.3, 2)) - 0.02)), ['#ff4b4b', '#ffd23f', '#4cd964'][i], NA);                    // three little lights over the hatch
  }
  var HOME_FN = { tent: tent, hut: hut, wood: wood, stone: stone, stone2: stone2, castle: castle, palace: palace, ship: ship };
  function home(kind, a, m) { (HOME_FN[kind] || tent)(a, m); }
  function homeGeom(kind) { var a = new Toy.Acc(); home(kind, a, new THREE.Matrix4()); return a.geom(); }   // one home alone, standing at the origin (the pictures of the shop, the gallery)
  function fireBase(a, x, z) {                            // a ring of stones and three logs that lean on each other
    var i; for (i = 0; i < 7; i++) { var an = i * 2 * PI / 7 + 0.3; a.add(Toy.smooth(new THREE.DodecahedronGeometry(0.17, 0), 20), TR(x + Math.cos(an) * 0.52, 0.09, z + Math.sin(an) * 0.44, an, 1, 0.8, 1), i % 2 ? '#b9bfd4' : '#cfd4e4'); }
    for (i = 0; i < 3; i++) a.add(Toy.rcyl(0.085, 0.72, 0.03, 8), TR(x + Math.sin(i * 2.094 + 0.5) * 0.3, 0.02, z + Math.cos(i * 2.094 + 0.5) * 0.26, i * 2.094 + 0.5, 1, 1, 1, -0.95), i ? '#8a5a3c' : '#a8694b');
  }
  function logSeat(a, x, z, ry) { var h = 2.0, c = Math.cos(ry), s = Math.sin(ry);
    a.add(Toy.rcyl(0.3, h, 0.07, 12), TR(x + h / 2 * c, 0.3, z - h / 2 * s, ry, 1, 1, 1, 0, PI / 2), '#b9805c');
    a.add(Toy.rcyl(0.21, h + 0.05, 0.03, 10), TR(x + (h + 0.05) / 2 * c, 0.3, z - (h + 0.05) / 2 * s, ry, 1, 1, 1, 0, PI / 2), '#f2cf9a', { noAO: 1 });
    a.add(Toy.rod(0.06, 0.26, 5), TR(x + 0.45 * c, 0.6, z - 0.45 * s, 0, 1, 1, 1, 0, 0.5), '#b9805c', { noAO: 1 }); }
  function geomOf(f) { var a = new Toy.Acc(); f(a); return a.geom(); }

  function attach(view, o) {
    o = o || {};
    var sh = TrollMap3D.shared(false, o.q != null || !!o.soft); if (!sh) return null;
    var R = sh.R, canvas = sh.canvas, scene = sh.scene, PAL = sh.PAL, SKY = sh.SKY, L = o.L, V = o.V, M = shared2(sh), A = L.A, B = L.B, E = L.E;
    var HOME = HOME_FN[o.home] ? o.home : /^#demo/.test(location.hash) && HOME_FN[(/[#&]home3=(\w+)/.exec(location.hash) || [])[1]] ? /[#&]home3=(\w+)/.exec(location.hash)[1] : 'tent';   // task "houses": the home that stands in the place of the tent (o.home; in the sandbox also &home3=castle)
    var RM = !!o.rm, dead = false, shown = false, world = null, raf = 0, running = false, dirty = true, lastT = 0, lastDraw = 0, lastInput = performance.now(), busyT = performance.now() + 1200, time = 0, curPR = 0, verts = 0;
    var sv = sh.savedQ(), TIER = o.q != null ? Math.min(4, +o.q) : sv ? Math.max(0, Math.min(4, Date.now() - sv.t > 2592e5 ? sv.q - 1 : sv.q)) : 0;
    var AUTO = !!o.auto && o.q == null && !RM, probe = null, probeLog = [], st = { t0: o.t0 || performance.now(), buildMs: 0, readyMs: 0, frames: 0, occ: 0, cpu: 0, cpuN: 0 };
    var cam = new THREE.PerspectiveCamera(), fireL = null, glow = null, flames = [], sparks = null, SP = [], blob = null, flower = null, boat = null, terrain = null, occ = null, octx = null, occOn = false, hemi0 = sh.hemi.intensity;
    var clipP = new THREE.Plane(new V3(0, 0, 1), 0), clipOn = [clipP], clipOff = [], props = [], pgeo = {}, fxs = [], pets = [], hits = {}, ts = null, tg = { x: L.home[0], z: L.home[1], r: 0.8, y: 1.3, sitting: false }, perk = 0, flare = 0, petIdle = 0;
    var skip = o.skip || {}, rndm = sh.rnd(17), troll = null, tq = { sit: false, look: null }, TS = L.TH / 3.493, camP = new V3();   // TS: the 3D troll is as tall as the drawn one (262 units of its picture = L.TH)
    st.t = { world: 0, troll: 0, pets: [], first: 0, cached: 0 };

    function isleR(x, z) { return Math.pow(Math.pow(Math.abs(x / A), E) + Math.pow(Math.abs(z / B), E), 1 / E); }
    function hgt(x, z) { var r = isleR(x, z), t = (r - 0.8) / 0.25; return t > 0 ? -0.85 * t * t : 0; }                    // a flat top to walk on, a rounded shore that dives under the water
    function ringPts(f, steps) { var a = []; for (var i = 0; i < steps; i++) { var t = i / steps * PI * 2, c = Math.cos(t), s = Math.sin(t), rho = f / Math.pow(Math.pow(Math.abs(c), E) + Math.pow(Math.abs(s), E), 1 / E); a.push([A * rho * c, B * rho * s]); } return a; }
    function tl(lx, lz) { var c = Math.cos(L.tent[2]) * L.tent[3], s = Math.sin(L.tent[2]) * L.tent[3]; return [L.tent[0] + lx * c + lz * s, L.tent[1] - lx * s + lz * c]; }

    // -- the camera: exactly the pinhole of campView (index.html) --
    function setCam() {
      var th = L.PITCH, n = 1, f = 90; cam.position.set(L.home[0], L.D * Math.sin(th), L.home[1] + L.D * Math.cos(th)); cam.rotation.set(-th, 0, 0); cam.updateMatrixWorld();
      cam.projectionMatrix.makePerspective(-V.hx * n / V.F, (V.W - V.hx) * n / V.F, V.hy * n / V.F, -(V.H - V.hy) * n / V.F, n, f); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
      curPR = 0; dirty = true;
    }
    // -- the ground: grass, sand, the path, the yards of the spots, the soft shadows, the warm light under the fire: one canvas laid over the terrain --
    function paintGround() {
      var gCan = sh.gCan, c = sh.gCtx, GX = A * 1.25, GZ = B * 1.25, big = V.ppu0 > 62, gw = big ? 2048 : 1024, gh = big ? 1024 : 512, i, g, R1 = sh.rnd(3);
      if (gCan.width !== gw || gCan.height !== gh) { gCan.width = gw; gCan.height = gh; sh.gTex(true); }
      c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = PAL.sand; c.fillRect(0, 0, gw, gh); c.setTransform(gw / (2 * GX), 0, 0, gh / (2 * GZ), gw / 2, gh / 2);
      function ring(f) { c.beginPath(); ringPts(f, 120).forEach(function (p, k) { k ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); c.closePath(); }
      function soft(x, z, rx, rz, rgb, al, mid) { c.save(); c.translate(x, z); c.scale(rx, rz); var gg = c.createRadialGradient(0, 0, 0, 0, 0, 1); gg.addColorStop(0, 'rgba(' + rgb + ',' + al + ')'); gg.addColorStop(mid || 0.55, 'rgba(' + rgb + ',' + (al * 0.55).toFixed(3) + ')'); gg.addColorStop(1, 'rgba(' + rgb + ',0)'); c.fillStyle = gg; c.beginPath(); c.arc(0, 0, 1, 0, 7); c.fill(); c.restore(); }
      ring(1.03); c.fillStyle = PAL.sand2; c.fill(); ring(0.975); c.fillStyle = PAL.sand; c.fill();
      g = c.createLinearGradient(-GX * 0.7, -GZ * 0.8, GX * 0.5, GZ * 0.8); g.addColorStop(0, PAL.g0); g.addColorStop(0.4, PAL.g1); g.addColorStop(1, PAL.g2);
      ring(0.9); c.fillStyle = g; c.fill(); c.lineWidth = 0.12; c.strokeStyle = 'rgba(255,255,200,.38)'; ring(0.875); c.stroke();
      c.save(); ring(0.9); c.clip();
      for (i = 0; i < 46; i++) { var x = (R1() * 2 - 1) * GX, z = (R1() * 2 - 1) * GZ, rad = 0.4 + R1() * 0.8; g = c.createRadialGradient(x, z, 0, x, z, rad); g.addColorStop(0, i % 2 ? 'rgba(255,255,160,.16)' : 'rgba(20,130,60,.12)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, z, rad, 0, 7); c.fill(); }
      // the path from the middle of the camp to the far shore, where the signpost and the boat are: the way to the maps
      var P = L.path, len = 0, k, d; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(P[0][0], P[0][1]);
      for (k = 1; k < P.length - 1; k++) c.quadraticCurveTo(P[k][0], P[k][1], (P[k][0] + P[k + 1][0]) / 2, (P[k][1] + P[k + 1][1]) / 2); c.lineTo(P[P.length - 1][0], P[P.length - 1][1]);
      c.strokeStyle = PAL.bed; c.lineWidth = 0.56; c.stroke(); c.strokeStyle = PAL.path; c.lineWidth = 0.43; c.stroke();
      c.fillStyle = '#ffffff'; for (k = 1; k < P.length; k++) { len = Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1]); for (d = 0.2; d < len; d += 0.42) { c.beginPath(); c.arc(P[k - 1][0] + (P[k][0] - P[k - 1][0]) * d / len, P[k - 1][1] + (P[k][1] - P[k - 1][1]) * d / len, 0.075, 0, 7); c.fill(); } }
      // the patch of sand for drawing, the yard of the pebbles, the trodden ground before the tent and round the fire
      function yard(q, rx, rz, fill) { c.beginPath(); c.ellipse(q[0], q[1], rx, rz, 0, 0, 7); c.fillStyle = fill; c.fill(); c.lineWidth = 0.07; c.strokeStyle = PAL.bed; c.stroke(); }
      yard(L.sandAt, 1.0, 0.5, PAL.sand); yard(L.pebAt, 0.95, 0.45, PAL.pad); yard(tl(0, 1.7), 0.75, 0.45, PAL.pad); yard(L.fire, 1.0, 0.8, PAL.pad);
      soft(L.fire[0], L.fire[1], 0.75, 0.6, '70,40,20', 0.5);
      soft(L.fire[0], L.fire[1], 3.3, 2.7, '255,170,70', SKY === 'night' ? 0.5 : SKY === 'dusk' ? 0.34 : 0.14, 0.4);
      // the soft shadows
      var tc = tl(0, 0); soft(tc[0] + 0.2, tc[1] + 0.2, 2.1 * L.tent[3], 1.6 * L.tent[3], PAL.blob, 0.42);
      soft(L.log[0] + 0.1, L.log[1] + 0.12, 1.25, 0.5, PAL.blob, 0.36);
      L.scn.forEach(function (s, n) { if (skip[n]) return; var r = { tree: 0.85, pine: 0.75, palm: 0.6, bush: 0.5, rock: 0.5, sign: 0.4, tulip: 0.24, flower: 0 }[s[0]] * (s[3] || 1); if (r) soft(s[1] + 0.13, s[2] + 0.13, r, r * 0.7, PAL.blob, 0.36); });
      soft(L.flower[0] + 0.05, L.flower[1] + 0.05, 0.26, 0.19, PAL.blob, 0.3);
      c.restore(); sh.gTex().needsUpdate = true; dirty = true;
    }
    function build() {
      var t0 = performance.now(), key = SKY + '|' + Object.keys(skip).sort().join() + '|' + HOME;
      if (KEEP && KEEP.key !== key) keepDrop();
      if (KEEP) { world = KEEP.world; terrain = KEEP.terrain; flower = KEEP.flower; boat = KEEP.boat; flames = KEEP.flames; glow = KEEP.glow; sparks = KEEP.sparks; SP = KEEP.SP; blob = KEEP.blob; verts = KEEP.verts; scene.add(world); st.t.cached = 1; }   // (the island of an earlier visit)
      else { buildNew(); KEEP = { key: key, world: world, terrain: terrain, flower: flower, boat: boat, flames: flames, glow: glow, sparks: sparks, SP: SP, blob: blob, verts: verts }; }
      fireL = sh.fireL; fireL.color.set('#ffa448'); fireL.distance = 11; fireL.decay = 1.5; fireL.intensity = FIRE_I[SKY]; fireL.position.set(L.fire[0], 0.95, L.fire[1] + 0.1);   // (the one point light of the session: it is dark on the maps, so the camp and the maps share their shader programs)
      if (SKY === 'night') sh.hemi.intensity = hemi0 * 0.7;
      // the sea round the island, the sun and its one shadow map
      sh.water.scale.set(A * 1.5 + 6, 1, B * 1.5 + 6); sh.water.material.uniforms.uIsle.value.set(A, B); sh.water.material.uniforms.uE.value = E; sh.water.material.uniforms.uFade.value = L.fade || 1.1;
      var ext = Math.max(A, B) + 2.5, sc2 = sh.sun.shadow.camera; sh.sun.target.position.set(0, 0, 0); sh.sun.position.set(-11, 17, 9); sc2.left = -ext; sc2.right = ext; sc2.top = ext; sc2.bottom = -ext; sc2.near = 1; sc2.far = 60; sc2.updateProjectionMatrix(); sh.sun.target.updateMatrixWorld();
      paintGround(); applyTier();
      st.buildMs = st.t.world = Math.round(performance.now() - t0);
    }
    function buildNew() {
      var i, j;
      world = new THREE.Group(); scene.add(world);
      // the terrain
      var RINGS = 20, SEG = 84, FMAX = 1.06, P = [0, 0, 0], idx = [];
      for (j = 1; j <= RINGS; j++) { var f = FMAX * (1 - Math.pow(1 - j / RINGS, 1.6)); ringPts(f, SEG).forEach(function (p) { P.push(p[0], hgt(p[0], p[1]), p[1]); }); }
      for (i = 0; i < SEG; i++) idx.push(0, 1 + i, 1 + (i + 1) % SEG);
      for (j = 0; j < RINGS - 1; j++) for (i = 0; i < SEG; i++) { var a0 = 1 + j * SEG + i, b0 = 1 + j * SEG + (i + 1) % SEG, c0 = a0 + SEG, d0 = b0 + SEG; idx.push(a0, c0, b0, b0, c0, d0); }
      var tg0 = new THREE.BufferGeometry(); tg0.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); tg0.setIndex(idx); tg0.computeVertexNormals();
      if (tg0.attributes.normal.array[1] < 0) { tg0.index.array.reverse(); tg0.computeVertexNormals(); }
      var GX = A * 1.25, GZ = B * 1.25, uv = []; for (i = 0; i < P.length; i += 3) uv.push((P[i] + GX) / (2 * GX), 1 - (P[i + 2] + GZ) / (2 * GZ)); tg0.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      terrain = new THREE.Mesh(tg0, sh.groundMat); terrain.receiveShadow = true; world.add(terrain);
      // everything that stands: one mesh that casts shadows (the tent, the fire place, the log, trees, bushes, rocks, the signpost), one of small things that do not
      var sa = new Toy.Acc(), sb = new Toy.Acc(), R2 = sh.rnd(5);
      home(HOME, sa, TR(L.tent[0], 0, L.tent[1], L.tent[2], L.tent[3])); fireBase(sa, L.fire[0], L.fire[1]); logSeat(sa, L.log[0], L.log[1], L.log[2]);
      L.scn.forEach(function (s, n) { if (skip[n]) return; var k = s[0], x = s[1], z = s[2], sc = s[3] || 1;
        if (k === 'tree') Toy.tree(sa, x, -0.03, z, sc, R2() * 6); else if (k === 'pine') Toy.pine(sa, x, -0.03, z, sc, R2() * 6); else if (k === 'palm') Toy.palm(sa, x, -0.03, z, sc, 0.4);
        else if (k === 'bush') Toy.bush(sa, x, z, sc, -0.03); else if (k === 'rock') Toy.rock(sa, x, -0.04, z, sc, R2() * 6);
        else if (k === 'tulip') Toy.tulip(sb, x, -0.02, z, sc); else if (k === 'flower') Toy.flower(sb, x, -0.02, z, 1.05 * sc, ['#ffffff', '#ffd23f', '#ff7ab8', '#b99cff'][n % 4]);
        else if (k === 'sign') { var sg = new Toy.Acc(); Toy.BUILD.sign(sg, PAL); var sm = new THREE.Mesh(sg.geom(), sh.toyMat); sm.position.set(x, 0, z); sm.scale.setScalar(sc); sm.rotation.y = 0.25; sm.castShadow = true; world.add(sm); } });
      var m1 = new THREE.Mesh(sa.geom(), sh.toyMat); m1.castShadow = m1.receiveShadow = true; world.add(m1);
      var m2 = new THREE.Mesh(sb.geom(), sh.toyMat); m2.receiveShadow = true; world.add(m2);
      // the flower that the troll waters: it droops until then
      flower = new THREE.Mesh(geomOf(function (a) { Toy.tulip(a, 0, 0, 0, 1.25); }), sh.toyMat); flower.position.set(L.flower[0], -0.02, L.flower[1]); world.add(flower);
      // the boat at the end of the path
      if (L.boat && !skip.boat) { boat = new THREE.Mesh(geomOf(function (a) { Toy.boat(a); }), sh.toyMat); boat.scale.setScalar(0.62); boat.rotation.y = 0.5; boat.position.set(L.boat[0], sh.WATER, L.boat[1]); world.add(boat); }
      // the fire: three flames, a glow, sparks, and a warm light that falls on everything near it
      M.fl.forEach(function (mt, k) { var fm = new THREE.Mesh(M.flame, mt); fm.position.set(L.fire[0], 0.12 + k * 0.03, L.fire[1]); fm.userData.s = [1, 0.7, 0.42][k]; fm.userData.ph = k * 2.1; world.add(fm); flames.push(fm); });
      glow = new THREE.Sprite(M.glow); glow.position.set(L.fire[0], 0.7, L.fire[1] + 0.2); glow.renderOrder = 5; world.add(glow);

      var sp = new Float32Array(24 * 3), sgm = new THREE.BufferGeometry(); sgm.setAttribute('position', new THREE.BufferAttribute(sp, 3)); sparks = new THREE.Points(sgm, M.spark); sparks.frustumCulled = false; sparks.renderOrder = 6; world.add(sparks);
      for (i = 0; i < 24; i++) { SP.push({ life: 0, x: 0, y: -9, z: 0, vx: 0, vy: 0, vz: 0 }); sp[i * 3 + 1] = -9; }
      // the shadow under the DOM troll
      blob = new THREE.Mesh(M.plane, M.blob); M.blob.color.set('rgb(' + PAL.blob + ')'); blob.renderOrder = 1; blob.position.y = 0.02; blob.visible = false; world.add(blob);
      world.traverse(function (x) { if (x.geometry && x.geometry.attributes.position) verts += x.geometry.attributes.position.count; });
    }
    // -- the companion as a 3D actor (troll3d.js). The life engine of the page says where it is and what it does; here it turns, walks, sits and looks --
    function trollDrop() { if (troll) { if (troll.root.parent) troll.root.parent.remove(troll.root); troll.onDirty = null; troll = null; } }
    function trollMake() {
      trollDrop(); if (!window.Troll3D || !o.spec || TIER >= 4 || RM || !world) return; var t0 = performance.now();
      try { var lk = Troll3D.look(); lk.set(PAL, SKY === 'night' ? 1 : SKY === 'dusk' ? 0.45 : 0);
        troll = Troll3D.one(o.spec, { scale: TS, look: lk }); if (!Troll3D.oneFresh) st.t.cached |= 2;
        troll.setScale(TS); troll.root.visible = true; troll.root.position.y = 0; troll.cam = cam; troll.avoid = null; troll.onDirty = function () { dirty = true; kick(); }; if (troll.blob) troll.blob.material.color.set('rgb(' + PAL.blob + ')');
        troll.carry(null); troll.stand(); troll.S.act = null; troll.hold = false; troll.setMood('happy', { still: 1 }); troll.heading = 0; troll.mode = 'idle'; troll.drive(L.home[0], L.home[1], 0); troll.lookAt(camP); tq = { sit: false, look: null };
        world.add(troll.root); troll.update(0.016);
      } catch (e) { trollDrop(); try { Troll3D.oneDrop(); } catch (e2) {} if (window.console) console.warn('troll3d', e); }
      st.t.troll = Math.round(performance.now() - t0);
    }
    var ACTS = { wave: 'wave', proud: 'proud', oops: 'oops', surprised: 'surprised', dance: 'dance', yawn: 'yawn', cheer: 'jump' };
    function trollPose(mood, look) { // the mood of the drawn troll (the same names) and where it looks: { x: -1..1 to the left / right, y: -1..1 up / down } or nothing (then it looks at the child)
      if (!troll) return; var m = mood === 'jug' ? 'cheer' : mood === 'sitn' ? 'sitn' : mood; if (Troll3D.FACES.indexOf(m) < 0) m = 'happy';
      troll.setMood(m, { still: 1 }); if (ACTS[m]) troll.play(ACTS[m]);
      tq.look = look || null; tq.sky = mood === 'sky';
      busy(1800);
    }
    function trollAct(name) { if (!troll) return; if (name === 'jump' || name === 'nod' || name === 'hop' || name === 'door' || name === 'wave' || name === 'pickup' || name === 'dance') { troll.play(name); busy(2200); } }
    function trollStep(dt) {
      var T = troll, s = ts, face = s.face === undefined ? 0 : s.face, lk = tq.look;   // (face null: it keeps the way it stands)
      if (T.root.visible !== !s.hidden) T.root.visible = !s.hidden;
      if (!!s.sitting !== tq.sit) { tq.sit = !!s.sitting; if (tq.sit) T.sit({ warm: Math.hypot(s.x - L.fire[0], s.z - L.fire[1]) < 2.6 }); else T.stand(); }
      T.drive(s.x, s.z, s.hidden ? null : face);
      if (tq.sky) T.lookAt(s.x - 1.5, 6, s.z - 2); else if (lk) T.lookAt(s.x + Math.sin(T.heading) * 2 + lk.x * 2.5, 1.5 - lk.y * 1.6, s.z + Math.cos(T.heading) * 2 + 1.5); else T.lookAt(camP);
      T.update(dt);
      return T.moving || !!T.S.act || Math.abs(T.S.w) > 0.01 || T.S.gaitW > 0.03;
    }

    // -- the things an activity lays on the ground (pebbles, the book, the flag, the lines in the sand, the watering can): each a small mesh that pops in --
    function pg(kind) {
      if (pgeo[kind]) return pgeo[kind];
      var f = { pebble: function (a) { a.add(Toy.smooth(new THREE.DodecahedronGeometry(0.17, 0), 20), TR(0, 0.1, 0, 0, 1, 0.75, 0.9), '#cfd4e4'); },
        book: function (a) { Toy.BUILD.book(a, PAL); },
        flag: function (a) { a.add(Toy.rcyl(0.05, 1.7, 0.03, 8), null, '#f2b27c'); a.add(Toy.sph(0.08, 8, 6), TR(0, 1.74, 0), '#ffd23f', { noAO: 1 }); a.add(Toy.tri([[0, 0], [0.8, 0.26], [0, 0.52]], 0.04), TR(0.04, 1.12, 0), '#f5423c', { noAO: 1 }); },
        line: function (a) { a.add(new THREE.BoxGeometry(1, 0.035, 0.085), TR(0.5, 0.02, 0), '#a9792f', { noAO: 1, g: 0 }); },
        can: function (a) { a.add(Toy.rcyl(0.24, 0.4, 0.06, 12), null, '#4aa8ff', { noAO: 1 }); a.add(Toy.rod(0.05, 0.42, 6), TR(0.36, 0.3, 0, 0, 1, 1, 1, 0, -0.9), '#2f8fe6', { noAO: 1 }); a.add(Toy.sph(0.09, 8, 6), TR(0.56, 0.44, 0, 0, 1, 0.6, 1), '#2f8fe6', { noAO: 1 });
          a.add(new THREE.TorusGeometry(0.17, 0.035, 6, 12, PI), TR(-0.22, 0.22, 0, 0, 1, 1, 1, 0, PI / 2), '#2f8fe6', { noAO: 1 }); },
        drops: function (a) { for (var i = 0; i < 3; i++) a.add(Toy.sph(0.045, 6, 5), TR(0.02 * i, -0.2 * i, 0.03 * (i - 1), 0, 1, 1.4, 1), '#7fd4ff', { noAO: 1, g: 0 }); } }[kind];
      return pgeo[kind] = geomOf(f);
    }
    function prop(kind, x, z, opt) {
      if (dead || !world) return null; opt = opt || {};
      var m, h;
      if (kind === 'shape') { m = new THREE.Group(); var pts = opt.pts || [[-0.55, 0.3], [0, -0.3], [0.55, 0.3]]; pts.forEach(function (p, i) { var q = pts[(i + 1) % pts.length], ln = new THREE.Mesh(pg('line'), sh.toyMat); ln.position.set(p[0], 0, p[1]); ln.rotation.y = -Math.atan2(q[1] - p[1], q[0] - p[0]); ln.userData.len = Math.hypot(q[0] - p[0], q[1] - p[1]); ln.scale.set(0.001, 1, 1); ln.visible = false; m.add(ln); }); }
      else if (kind === 'can') { m = new THREE.Group(); var cn = new THREE.Mesh(pg('can'), sh.toyMat), dr = new THREE.Mesh(pg('drops'), M.drop); cn.position.y = 0.75; dr.position.set(0.62, 1.0, 0); m.add(cn); m.add(dr); m.userData.can = cn; m.userData.dr = dr; }
      else { m = new THREE.Mesh(pg(kind), sh.toyMat); if (kind === 'pebble') { m.rotation.y = rndm() * 6; opt.s = (opt.s || 1) * (0.85 + rndm() * 0.35); } }
      m.position.set(x, 0, z); if (opt.ry) m.rotation.y = opt.ry; h = { m: m, kind: kind, t0: performance.now(), s: opt.s || 1, out: 0, seg: function (i) { var ln = m.children[i]; if (ln) { ln.visible = true; ln.userData.t0 = performance.now(); busy(1400); } } };
      if (kind === 'book') h.s *= 0.36;
      m.scale.setScalar(0.001); world.add(m); props.push(h); busy(600); return h;
    }
    function clearProps(now) { props.forEach(function (h) { if (now) world.remove(h.m); else h.out = performance.now(); }); if (now) props = []; busy(500); }
    // -- one-shot effects: sparks from the fire (the troll pokes it), the flower perks up --
    function emit(x, y, z, n, up, spread) { var k = 0; SP.forEach(function (p) { if (k >= n || p.life > 0) return; k++; p.life = 0.7 + rndm() * 0.9; p.x = x + (rndm() - 0.5) * 0.3; p.y = y; p.z = z + (rndm() - 0.5) * 0.3; p.vx = (rndm() - 0.5) * spread; p.vz = (rndm() - 0.5) * spread; p.vy = up * (0.6 + rndm() * 0.7); }); }
    function fx(name) { if (dead || !world) return;
      if (name === 'sparks') { emit(L.fire[0], 0.7, L.fire[1], 12, 2.2, 1.6); flare = 1; }
      else if (name === 'perk') { perk = Math.max(perk, 0.001); fxs.push({ k: 'perk', t0: performance.now() }); }
      else if (name === 'petplay') pets.forEach(function (p, i) { p.wake(); p.play(i ? 'spin' : 'signature'); });
      busy(2600); }

    // -- the animals: real actors that follow the troll, sit when it sits, wait before the tent when it is inside, sleep there at night, and answer a tap --
    function petsMake() {
      petsDrop(); for (var i = 0; i < 2; i++) petMake(i);
    }
    function petsDrop() { pets.forEach(function (p) { if (p.root.parent) p.root.parent.remove(p.root); }); pets = []; Object.keys(hits).forEach(function (k) { if (/^pet/.test(k)) { hits[k].remove(); delete hits[k]; } }); }
    function petMake(i) { // the i-th animal (an animal of an earlier visit is taken as it is)
      var d = o.pets && o.pets[i], t0 = performance.now(); if (!d || pets.length !== i || !window.Pets || TIER >= 4 || RM || !world) return;
      try { var lk = Pets.look(), key = d.kind + '|' + (d.variant || 0), c = ACT3.pets[i], p, at0 = L.pets[i]; lk.set(PAL);
        if (!c || c.key !== key) { if (c) c.p.dispose(); var av = [[L.fire[0], L.fire[1], 1.0], [L.tent[0], L.tent[1], 1.7 * L.tent[3]]]; L.scn.forEach(function (s, n) { if (!skip[n] && /tree|pine|palm|sign/.test(s[0])) av.push([s[1], s[2], 0.5]); });
          c = ACT3.pets[i] = { key: key, p: Pets.create(d.kind, { variant: d.variant || 0, scale: 0.5, look: lk, avoid: av }) }; }
        p = c.p; if (p.wake) p.wake(); if (p.blob) p.blob.material.color.set('rgb(' + PAL.blob + ')'); p.place(at0[0], at0[1], i ? 0.5 : -0.4); p.follow(tg); p.userData = { i: i, mode: 'follow', next: 6 + i * 4 }; world.add(p.root); pets.push(p);
        var hEl = document.createElement('span'); hEl.className = 'c3hit c3ph'; hEl.setAttribute('aria-hidden', 'true'); hEl.addEventListener('click', function () { petTap(i); }); view.appendChild(hEl); hits['pet' + i] = hEl;
      } catch (e) { try { if (ACT3.pets[i]) ACT3.pets[i].p.dispose(); } catch (e2) {} ACT3.pets[i] = null; }
      st.t.pets[i] = Math.round(performance.now() - t0);
    }
    function petTap(i) { var p = pets[i]; if (!p) return; wake(); if (p.sleeping) { p.wake(); p.userData.mode = ''; } p.play(p.S.act ? 'jump' : ['happy', 'jump', 'spin'][(p.userData.n = (p.userData.n || 0) + 1) % 3]); busy(2400); if (o.onPet) o.onPet(i); }
    function petsStep(dt, now) {
      if (!pets.length) return false; var mov = false, night = SKY === 'night';
      pets.forEach(function (p, i) { var u = p.userData, want = ts && ts.hidden ? (night ? 'sleep' : 'wait') : 'follow';
        if (want !== u.mode) { u.mode = want; var q = want === 'sleep' ? L.petSleep[i] : L.petWait[i];
          if (want === 'follow') p.follow(tg); else p.goTo(q[0], q[1], { face: 0.3 - i * 0.7, done: function () { if (u.mode === 'sleep') p.sleep(); else if (u.mode === 'wait') p.sit(); } }); }
        if (want === 'follow' && !p.moving && !p.S.act && !tg.sitting && !(ts && ts.moving)) { u.next -= dt; if (u.next < 0) { u.next = 9 + rndm() * 9; p.play(['signature', 'happy', 'sleepy'][Math.floor(rndm() * 3)]); } }
        p.update(dt); if (p.moving || p.S.act) mov = true;
        var hEl = hits['pet' + i], q2 = V.p(p.x, 0.55, p.z), sz = Math.max(48, Math.round(1.5 * q2[2])); if (hEl && (mov || !hEl.style.width)) hEl.style.cssText = 'left:' + Math.round(V.left + q2[0] - sz / 2) + 'px;top:' + Math.round(V.top + q2[1] - sz / 2) + 'px;width:' + sz + 'px;height:' + sz + 'px'; });
      return mov;
    }

    // -- quality (the steps and the measuring of the maps) --
    function restPR() { var dpr = Math.min(window.devicePixelRatio || 1, 2), cap = Math.min(dpr, TIER >= 1 ? 1.5 : 2), pr = TIER === 3 ? Math.max(0.6, cap * 0.66) : cap; return Math.max(0.5, Math.round(Math.min(pr, Math.sqrt(3.2e6 / (V.W * V.H))) * 100) / 100); }
    function applyTier() { var s = TIER < 2; if (sh.sun.castShadow !== s) sh.sun.castShadow = s; R.shadowMap.needsUpdate = true; dirty = true; }
    function setTier(t) { TIER = t; if (t >= 5) { sh.saveQ(5); fail('slow'); return; } applyTier(); if (t >= 4 && (pets.length || troll)) { petsDrop(); trollDrop(); if (o.onReady) o.onReady(self); } }   // (a still picture has no animals: the page is told, and shows the flat picture of the pet again)
    function startProbe() { probe = { d: [], sum: 0, skip: 3 }; kick(); }
    function endProbe(ms) { var prev = probeLog[probeLog.length - 1]; probeLog.push({ q: TIER, ms: +ms.toFixed(1) }); probe = null;
      if (TIER <= 3) { if (ms <= 28) { sh.saveQ(TIER); return; }
        if (TIER > 0 && prev && prev.q === TIER - 1 && ms > prev.ms * 0.9 && ms < 45) { setTier(TIER - 1); sh.saveQ(TIER); return; }
        setTier(ms > 110 ? 4 : TIER === 0 && (window.devicePixelRatio || 1) <= 1.5 ? 2 : TIER + 1); startProbe(); return; }
      if (TIER === 4 && ms > 125) { setTier(5); return; }
      sh.saveQ(TIER); }

    // -- the troll behind things. The troll is DOM and lies over the canvas, so the scene cannot hide it. When something stands between it and the camera, only what
    // is nearer than the troll is drawn once more, just in the troll's rectangle, and copied to a small canvas that lies OVER the troll (the technique of the map lab).
    // That is also how it goes into the tent: the frame of the door and the slopes are nearer than a troll that stands inside. Most frames draw nothing here.
    function occlude() {
      if (!ts || ts.hidden || troll || !occ) { if (occOn) { occ.style.display = 'none'; occOn = false; } return; }
      var q = V.p(ts.x, 0, ts.z), ppu = q[2], hw = L.TH * 0.44 * ppu, x0 = q[0] - hw, x1 = q[0] + hw, y1 = q[1] + 5, y0 = q[1] - L.TH * 1.12 * ppu, need = false, zc = ts.z + 0.3, i, b;
      for (i = 0; i < obst.length && !need; i++) { b = obst[i]; if (b[1] + b[2] * 0.6 < zc) continue; var p = V.p(b[0], 0, b[1]), rr = b[2] * p[2]; if (p[0] + rr > x0 && p[0] - rr < x1 && p[1] - b[3] * p[2] < y1 && p[1] + rr * 0.5 > y0) need = true; }
      for (i = 0; i < pets.length && !need; i++) { b = pets[i]; if (b.z < zc) continue; var pp = V.p(b.x, 0, b.z); if (pp[0] + 0.8 * pp[2] > x0 && pp[0] - 0.8 * pp[2] < x1 && pp[1] - 1.4 * pp[2] < y1 && pp[1] > y0) need = true; }
      for (i = 0; i < props.length && !need; i++) { b = props[i].m.position; if (b.z < zc) continue; var pq = V.p(b.x, 0, b.z); if (pq[0] + 0.6 * pq[2] > x0 && pq[0] - 0.6 * pq[2] < x1 && pq[1] - 1.8 * pq[2] < y1 && pq[1] > y0) need = true; }
      if (!need) { if (occOn) { occ.style.display = 'none'; occOn = false; } return; }
      x0 = Math.max(0, Math.floor(x0)); y0 = Math.max(0, Math.floor(y0)); x1 = Math.min(V.W, Math.ceil(x1)); y1 = Math.min(V.H, Math.ceil(y1)); var w = x1 - x0, h = y1 - y0; if (w < 4 || h < 4) return;
      var hid = [terrain, sh.water, blob, glow, sparks].filter(function (m) { return m && m.visible; }); hid.forEach(function (m) { m.visible = false; });
      clipP.constant = -zc; R.clippingPlanes = clipOn; R.setScissor(x0, V.H - y1, w, h); R.setScissorTest(true); R.render(scene, cam);
      var pr = curPR, pw = Math.round(w * pr), ph = Math.round(h * pr); if (occ.width !== pw || occ.height !== ph) { occ.width = pw; occ.height = ph; } else octx.clearRect(0, 0, pw, ph);
      octx.drawImage(canvas, Math.round(x0 * pr), Math.round(y0 * pr), pw, ph, 0, 0, pw, ph);
      occ.style.cssText = 'display:block;left:' + (V.left + x0) + 'px;top:' + (V.top + y0) + 'px;width:' + w + 'px;height:' + h + 'px'; occOn = true; st.occ++;
      R.setScissorTest(false); R.clippingPlanes = clipOff; hid.forEach(function (m) { m.visible = true; });
    }
    var obst = [];                                        // what can stand in front of the troll: [x, z, radius, height]
    function obstMake() { var t = tl(0, 0); obst = [[t[0], t[1], 1.9 * L.tent[3], 2.9 * L.tent[3]], [L.fire[0], L.fire[1], 0.6, 1.2], [L.log[0], L.log[1], 1.1, 0.6], [L.flower[0], L.flower[1], 0.25, 0.9]];
      L.scn.forEach(function (s, n) { if (skip[n] || s[0] === 'flower') return; var d = { tree: [0.95, 2.6], pine: [0.8, 2.3], palm: [0.9, 2.1], bush: [0.55, 0.6], rock: [0.5, 0.5], sign: [0.7, 1.6], tulip: [0.2, 0.75] }[s[0]]; obst.push([s[1], s[2], d[0] * (s[3] || 1), d[1] * (s[3] || 1)]); }); }

    // -- drawing --
    function busy(ms) { busyT = Math.max(busyT, performance.now() + (ms || 800)); dirty = true; kick(); }
    function kick() { if (!running && ready0 && !document.hidden && !dead && world && !sh.lost()) { running = true; lastT = 0; raf = requestAnimationFrame(tick); } }
    function wake() { lastInput = performance.now(); kick(); }
    function step(dt, now) {
      var still = RM || TIER >= 4, i, moving = false;
      sh.uTime.value = time;
      ts = o.troll ? o.troll() : null;
      if (ts) { tg.x = ts.x; tg.z = ts.z; tg.sitting = !!ts.sitting; if (ts.moving) moving = true;
        if (troll) { blob.visible = false; if (trollStep(dt)) moving = true; }
        else if (blob) { blob.visible = !ts.hidden; var bs = L.TH * 0.66 * (ts.sitting ? 1.15 : 1); blob.position.set(ts.x + 0.06, 0.02, ts.z + 0.05); blob.scale.set(bs, 1, bs * 0.5); } }
      // the fire: the flames breathe, the light flickers, a few sparks rise (more at night, a burst when it is poked)
      var fk = still ? 0.5 : 0.5 + 0.28 * Math.sin(time * 9.1) + 0.16 * Math.sin(time * 23.7 + 1.3) + 0.1 * Math.sin(time * 4.3 + 0.5); flare = Math.max(0, flare - dt * 0.9);
      flames.forEach(function (f) { var u = f.userData, w = still ? 0 : Math.sin(time * 7.3 + u.ph), hh = 1 + (still ? 0 : 0.16 * Math.sin(time * 11.7 + u.ph * 1.7)) + flare * 0.45; f.scale.set(u.s * (1 - 0.06 * w), u.s * hh, u.s * (1 + 0.06 * w)); f.rotation.y = time * 1.3 + u.ph; f.rotation.z = still ? 0 : 0.07 * w; });
      fireL.intensity = FIRE_I[SKY] * (0.86 + 0.28 * fk + flare * 0.7); M.glow.opacity = GLOW[SKY] * (0.8 + 0.4 * fk) + flare * 0.25; var gs = 2.5 + 0.35 * fk + flare; glow.scale.set(gs, gs, 1);
      if (!still && rndm() < dt * (SKY === 'day' ? 1.6 : 3.2)) emit(L.fire[0], 0.75, L.fire[1], 1, 0.9, 0.5);
      var sa = sparks.geometry.attributes.position.array; for (i = 0; i < SP.length; i++) { var p = SP[i]; if (p.life > 0) { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vy -= dt * 0.5; if (p.life <= 0) p.y = -9; moving = moving || p.vy > 1.2; } sa[i * 3] = p.x; sa[i * 3 + 1] = p.y; sa[i * 3 + 2] = p.z; } sparks.geometry.attributes.position.needsUpdate = true;
      if (boat) { boat.position.y = sh.WATER - 0.02 + (still ? 0 : Math.sin(time * 1.1) * 0.05); boat.rotation.z = still ? 0 : Math.sin(time * 0.9) * 0.05; }
      // the flower: droops (perk 0), stands up and grows when it is watered (perk 1)
      for (i = fxs.length - 1; i >= 0; i--) { var e = fxs[i], k = (now - e.t0) / 1300; if (e.k === 'perk') { perk = Math.max(perk, Math.min(1, k)); if (k > 0.5 && !e.done) { e.done = 1; emit(L.flower[0], 0.9, L.flower[1], 6, 1.0, 0.9); } } if (k >= 1) fxs.splice(i, 1); else moving = true; }
      var pe = perk * perk * (3 - 2 * perk); flower.rotation.z = -0.62 * (1 - pe); flower.scale.setScalar(0.72 + 0.4 * pe + (pe > 0 && pe < 1 ? 0.1 * Math.sin(pe * PI) : 0));
      // the things on the ground pop in and out
      for (i = props.length - 1; i >= 0; i--) { var h = props[i], a = Math.min(1, (now - h.t0) / 300), s = h.s * (a < 1 ? 1 + 0.7 * (a - 1) * (a - 1) * (a - 1) + 0.3 * Math.sin(a * PI) * 0.4 : 1);
        if (h.out) { var b = (now - h.out) / 260; if (b >= 1) { world.remove(h.m); props.splice(i, 1); continue; } s *= 1 - b; moving = true; } else if (a < 1) moving = true;
        h.m.scale.setScalar(Math.max(0.001, s));
        if (h.kind === 'shape') h.m.children.forEach(function (ln) { if (!ln.visible) return; var g = Math.min(1, (now - ln.userData.t0) / 1100); ln.scale.set(Math.max(0.001, ln.userData.len * g), 1, 1); if (g < 1) moving = true; });
        if (h.kind === 'can') { var tt = (now - h.t0) / 1000, tip = a >= 1 ? 0.55 + 0.12 * Math.sin(tt * 3) : 0; h.m.userData.can.rotation.z = -tip; h.m.userData.dr.visible = a >= 1; h.m.userData.dr.position.y = 0.95 - ((tt * 1.3) % 1) * 0.5; moving = true; } }
      if (petsStep(dt, now)) moving = true;
      if (moving) busyT = Math.max(busyT, now + 700);
    }
    function draw(now) {
      var pr = restPR(), t1 = performance.now(); if (pr !== curPR) { curPR = pr; R.setPixelRatio(pr); R.setSize(V.W, V.H, false); canvas.style.cssText = 'left:' + V.left + 'px;top:' + V.top + 'px;width:' + V.W + 'px;height:' + V.H + 'px'; M.spark.size = Math.max(3, 0.11 * V.ppu0) * pr; }
      occlude(); R.render(scene, cam); dirty = false; st.frames++; st.calls = R.info.render.calls; st.tris = R.info.render.triangles;
      st.cpu += performance.now() - t1; st.cpuN++;
      if (!shown) show();
    }
    function tick(now) {
      if (document.hidden || dead || sh.lost() || !world) { running = false; return; }
      var still = RM || TIER >= 4;
      if (still && !dirty && !probe) { running = false; return; }                             // a still picture: drawn only on change
      raf = requestAnimationFrame(tick);
      var raw = lastT ? now - lastT : 16.7, act = dirty || probe || now < busyT, gap = act ? 0 : now - lastInput > 60000 ? 100 : 41;   // the fire alone: 24 pictures a second, 10 after a minute without a touch
      if (!act && now - lastDraw < gap - 3) { lastT = now; return; }
      var dt = lastDraw ? Math.min(0.12, (now - lastDraw) / 1000) : 0.016; lastT = now; lastDraw = now; if (!still) time += dt;
      step(still ? 0 : dt, now); draw(now);
      if (probe) { if (probe.skip > 0) probe.skip--; else if (raw < 1000) { probe.d.push(raw); probe.sum += raw; if ((probe.sum >= 1000 && probe.d.length >= 3) || probe.d.length >= 60) { probe.d.sort(function (x, y) { return x - y; }); endProbe(probe.d[probe.d.length >> 1]); } } }
    }
    function show() { shown = true; st.readyMs = Math.round(performance.now() - st.t0);
      if (o.q == null && !o.soft && st.t.world + st.t.troll + (st.t.pets[0] || 0) + (st.t.pets[1] || 0) + st.t.first > 4000) sh.saveQ(5);   // a build this slow is not for this device: the next visits get the flat camp (and one more try after three days)
      if (o.onReady) o.onReady(self); if (AUTO && !probeLog.length && !probe) startProbe(); }
    function hide() { shown = false; if (occ) occ.style.display = 'none'; if (o.onHide) o.onHide(); }
    function fail(why) { if (dead) return; hide(); dispose(); keepDrop(); actDrop(); if (o.onFlat) o.onFlat(why); }
    function onVis() { if (!document.hidden) wake(); }
    function onTouch() { wake(); }
    function layout(v) { if (dead) return; V = v; setCam(); if (!world || !shown) return; Object.keys(hits).forEach(function (k) { if (hits[k].style) hits[k].style.width = ''; }); step(0, performance.now()); draw(); kick(); }
    function dispose(keep) {
      if (dead) return; dead = true; cancelAnimationFrame(raf); running = false; sh.free(self);
      document.removeEventListener('visibilitychange', onVis); document.removeEventListener('pointerdown', onTouch);
      if (occ && occ.parentNode) occ.parentNode.removeChild(occ);
      Object.keys(hits).forEach(function (k) { hits[k].remove(); }); hits = {};
      // the screen that is left fades out for a third of a second: it keeps a copy of the last picture (a plain 2D canvas), and the graphics memory is given back at once
      if (keep && shown && !sh.lost() && canvas.parentNode === view) { try { R.render(scene, cam); var c = document.createElement('canvas'); c.className = 'm3c'; c.width = canvas.width; c.height = canvas.height; c.style.cssText = canvas.style.cssText; c.getContext('2d').drawImage(canvas, 0, 0); view.replaceChild(c, canvas); } catch (e) { hide(); } }
      else { hide(); if (canvas.parentNode === view) view.removeChild(canvas); }
      if (parts) { parts.forEach(function (g) { g.forEach(function (x) { x[0].visible = x[1]; }); }); parts = null; }
      petsDrop(); trollDrop(); props.forEach(function (h) { if (h.m.parent) h.m.parent.remove(h.m); }); props = [];
      if (world) { scene.remove(world); world = null; }                                          // (the island and the actors stay for the next visit: KEEP, ACT3)
      Object.keys(pgeo).forEach(function (k) { pgeo[k].dispose(); }); pgeo = {};
      if (fireL) fireL.intensity = 0; sh.hemi.intensity = hemi0; R.clippingPlanes = clipOff; R.setScissorTest(false);
      if (sh.sun.shadow.map) { sh.sun.shadow.map.dispose(); sh.sun.shadow.map = null; } R.renderLists.dispose(); R.setSize(1, 1, false);
    }
    var self = { view: view, box: view, layout: layout, dispose: dispose, hide: hide, fail: fail, prop: prop, clearProps: clearProps, fx: fx, wake: wake, busy: busy, petTap: petTap,
      restored: function () { curPR = 0; sh.gTex().needsUpdate = true; if (world) { R.shadowMap.needsUpdate = true; draw(); kick(); if (!shown) show(); else if (o.onReady) o.onReady(self); } },
      setPets: function (list) { o.pets = list; if (world) petsMake(); },
      trollOn: function () { return !!troll; }, trollPose: trollPose, trollAct: trollAct, trollCarry: function (kind) { if (troll) { troll.carry(kind || null); busy(900); } }, troll: function () { return troll; },
      pets: function () { return pets; },
      stats: function () { var m = R.info.memory; return { camp: 1, q: TIER, pr: curPR, calls: st.calls || 0, tris: st.tris || 0, verts: verts, geometries: m.geometries || 0, textures: m.textures || 0, programs: R.info.programs ? R.info.programs.length : 0, buildMs: st.buildMs, readyMs: st.readyMs, frames: st.frames, occ: st.occ, occOn: occOn, cpuMs: st.cpuN ? +(st.cpu / st.cpuN).toFixed(2) : 0, pets: pets.length, petTris: pets.reduce(function (n, p) { return n + p.tris; }, 0), troll: troll ? troll.tris : 0, t: st.t, props: props.length, shadow: !!sh.sun.castShadow, running: running, shown: shown, probe: probeLog, sky: SKY, w: V.W, h: V.H, K: V.K, lost: sh.counts()[0], restored: sh.counts()[1] }; } };
    Object.defineProperty(self, 'dead', { get: function () { return dead; } });
    sh.own(self);
    // The first picture. A shader program is made (and, on a new device, compiled: the slow part) when the first thing that needs it is drawn. So the picture is drawn
    // part by part into the canvas that is not shown yet, each part in a task of its own: first the ground and the sea, then one more kind of thing at a time.
    var parts = null, partN = 0, ready0 = false;
    function firstPrep() {
      st.t0f = performance.now(); cam.getWorldPosition(camP);
      canvas.className = 'm3c'; if (canvas.parentNode !== view) view.insertBefore(canvas, view.firstChild);
      step(0, performance.now()); var pr0 = restPR(); curPR = pr0; R.setPixelRatio(pr0); R.setSize(V.W, V.H, false); canvas.style.cssText = 'left:' + V.left + 'px;top:' + V.top + 'px;width:' + V.W + 'px;height:' + V.H + 'px'; M.spark.size = Math.max(3, 0.11 * V.ppu0) * pr0;
      var seen = {}; parts = []; st.t.parts = [];
      world.children.forEach(function (c) { var k = c.material ? c.material.uuid + (c.isSkinnedMesh ? 's' : '') + (c.castShadow ? 'c' : '') : 'g' + c.id, i = seen[k]; if (i == null) { i = seen[k] = parts.length; parts.push([]); } parts[i].push([c, c.visible]); if (o.staged && i > 0) c.visible = false; });
      partN = o.staged ? 1 : parts.length;
    }
    function firstPart() { // one more kind of thing is drawn (and its program made)
      var t1 = performance.now(); if (partN < parts.length) parts[partN++].forEach(function (x) { x[0].visible = x[1]; });
      R.shadowMap.needsUpdate = true; R.render(scene, cam); st.t.parts.push(Math.round(performance.now() - t1));
      if (partN < parts.length) return true;
      if (!troll) { R.clippingPlanes = clipOn; clipP.constant = 99; R.setScissor(0, 0, 2, 2); R.setScissorTest(true); R.render(scene, cam); R.setScissorTest(false); R.clippingPlanes = clipOff; }   // the shaders of the occlusion pass too (so the first walk of a drawn troll behind the tent does not stop for them)
      parts = null; ready0 = true; st.t.first = Math.round(performance.now() - st.t0f);
      step(0, performance.now()); R.shadowMap.needsUpdate = true; draw(); kick(); return false;
    }
    function soon(f) { try { var c = new MessageChannel(); c.port1.onmessage = function () { c.port1.close(); f(); }; c.port2.postMessage(0); } catch (e) { setTimeout(f, 0); } }   // the next task, without the wait a timer gets while a page is still loading its pictures
    var STG = [build, function () { trollMake(); petMake(0); petMake(1); firstPrep(); }, firstPart];   // (the island; the actors, which are small; the picture, part by part)
    function stage(i) { // one part of the build in a task of its own; the page (and the cover of the transition) goes on between the parts
      if (dead) return; var again = false;
      try { again = STG[i]() === true; } catch (e) { if (window.console) console.warn('camp3d', e); fail('error'); return; }
      if (!again) i++;
      if (i < STG.length) { if (o.staged) soon(function () { stage(i); }); else stage(i); }
    }
    try {
      setCam(); obstMake();
      occ = document.createElement('canvas'); occ.className = 'c3occ'; occ.setAttribute('aria-hidden', 'true'); octx = occ.getContext('2d'); view.appendChild(occ);
      document.addEventListener('visibilitychange', onVis); document.addEventListener('pointerdown', onTouch, { passive: true });
    } catch (e) { try { dispose(); } catch (e2) {} if (window.console) console.warn('camp3d', e); return null; }
    if (o.staged) soon(function () { stage(0); }); else { stage(0); if (dead) return null; }
    return self;
  }
  return { attach: attach, drop: function () { keepDrop(); actDrop(); }, HOMES: HOMES, home: home, homeGeom: homeGeom };
})();
