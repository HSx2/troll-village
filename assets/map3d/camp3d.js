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
    crest(a, m, 'tent', '#ffd23f', '#167a36');            // the shield of the rank (see CREST) hangs at the top of the door, under the ridge pole
    [-1, 1].forEach(function (s) { a.add(Toy.rod(0.022, 0.3, 5), at(m, TR(s * 0.2, 2.86, 1.24, 0, 1, 1, 1, 0, s * 0.5)), '#c98a5a', NA); });
  }
  // ---------- task "houses": the homes that can stand in the place of the tent (Yaniv, 2026-12-13). A ladder of rising value that is read without words:
  // tent -> a shack of planks -> a wooden house -> a stone house -> a fine stone house -> a castle -> a palace -> a space ship.
  // The rules every home keeps, so the life of the camp needs no change: the door faces +z and is a REAL opening at x = 0 (1.3 wide, 2.0 high or more, nothing
  // in it); the inside is hollow and dark, with a floor and a back wall (the troll walks in, sleeps there and peeks out); the footprint is not larger than the
  // tent's (about 3.0 wide and 2.6 deep with its eaves: the obstacle and the ways of the troll are worked out from L.tent); and NO home is higher than the tent
  // with its flag (3.4): on a phone the bubble of what the troll says hangs just over the top of the tent, so a higher home would be covered by it.
  // (The 3D troll, 2.8 of these units, is taller than every door: the life of the camp hides it the moment it steps through, so no ceiling is ever cut by it.)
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
  // the courses of a tiled roof: round bars (32 triangles each) that lie side by side down the slope, in two tones, so the roof has real rows with a rim of light on each
  function rows(a, G, n, c1, c2) { var i; [-1, 1].forEach(function (s) { for (i = 0; i < n; i++) a.add(new THREE.CylinderGeometry(1, 1, 1, 8, 1).rotateX(PI / 2), G.pt(s, (i + 0.5) / n, 0.05, 0, (G.len + 0.08) / n / 2 + 0.015, 0.075, G.d + 0.05), i % 2 ? c1 : c2, NA); }); }
  function ridge(a, m, G, col, r) { a.add(Toy.rod(r || 0.08, G.d - 0.08, 6), at(m, TR(0, G.top + 0.07, 0, 0, 1, 1, 1, PI / 2)), col, NA); }
  function chimney(a, m, x, y, z, col, cap) { a.add(Toy.rbox(0.34, 0.9, 0.34, 0.06), at(m, TR(x, y, z)), col, NA); a.add(Toy.rbox(0.44, 0.13, 0.44, 0.05), at(m, TR(x, y + 0.48, z)), cap, NA); }
  function roundWin(a, m, x, y, z, r, frame) { a.add(Toy.rcyl(r + 0.07, 0.08, 0.03, 14), at(m, TR(x, y, z - 0.04, 0, 1, 1, 1, PI / 2)), frame, NA); a.add(Toy.rcyl(r, 0.1, 0.03, 14), at(m, TR(x, y, z - 0.04, 0, 1, 1, 1, PI / 2)), GLASS, NA); }
  function lamp(a, m, x, y, z) { a.add(Toy.rbox(0.05, 0.05, 0.2, 0.02), at(m, TR(x, y + 0.2, z - 0.06)), '#5a4636', NA); a.add(Toy.rbox(0.16, 0.22, 0.16, 0.05), at(m, TR(x, y, z)), '#ffe27a', { noAO: 1, g: 0.2 }); a.add(Toy.rbox(0.2, 0.05, 0.2, 0.02), at(m, TR(x, y + 0.13, z)), '#5a4636', NA); }
  function flag(a, m, x, y, z, col, s) { s = s || 1; a.add(Toy.rod(0.025, 0.5 * s, 5), at(m, TR(x, y + 0.25 * s, z)), '#c9ced9', NA); a.add(Toy.tri([[0, 0], [0.4 * s, 0.11 * s], [0, 0.22 * s]], 0.03), at(m, TR(x + 0.02, y + 0.27 * s, z)), col, NA); a.add(Toy.sph(0.045 * s, 6, 5), at(m, TR(x, y + 0.53 * s, z)), GOLD, NA); }
  function cone(a, m, x, y, z, r, hh, col) { a.add(Toy.lathe([[0, 0], [r, 0], [r + 0.03, 0.05], [r * 0.9, 0.14], [r * 0.5, hh * 0.56], [r * 0.12, hh * 0.95], [0, hh]], 14), at(m, TR(x, y, z)), col, NA); }
  function dome(a, m, x, y, z, r, col, k) { k = k || 1; a.add(Toy.lathe([[0, 0], [r * 0.82, 0], [r * 0.98, r * 0.3 * k], [r, r * 0.62 * k], [r * 0.78, r * 1.12 * k], [r * 0.34, r * 1.5 * k], [r * 0.08, r * 1.82 * k], [0, r * 1.9 * k]], 16), at(m, TR(x, y, z)), col, { noAO: 1 }); a.add(Toy.sph(r * 0.16, 8, 6), at(m, TR(x, y + r * 1.98 * k, z)), GOLD, NA); a.add(Toy.rod(r * 0.04, r * 0.24, 5), at(m, TR(x, y + r * 2.16 * k, z)), GOLD, NA); }   // k: how high the dome is (1: an onion)
  function pb(w, h, d) { return Toy.smooth(new THREE.BoxGeometry(w, h, d), 100); }                         // a small stone: a plain box (12 triangles) whose normals are rounded, so it is lit like a pebble
  function battle(a, m, x0, x1, y, z, n, col) { for (var i = 0; i < n; i++) a.add(pb(0.22, 0.24, 0.2), at(m, TR(x0 + (x1 - x0) * i / (n - 1), y, z)), col, NA); }
  function bush(a, m, x, z, r, dots) { a.add(Toy.sph(r, 9, 7), at(m, TR(x, r * 0.72, z, 0, 1, 0.82, 1)), '#3ecf62'); a.add(Toy.sph(r * 0.7, 8, 6), at(m, TR(x + r * 0.6, r * 0.5, z + 0.03, 0, 1, 0.8, 1)), '#59dc74', NA);   // a round bush, with flowers when dots is a colour
    if (dots) [[-0.5, 1.0, 0.75], [0.35, 1.25, 0.7], [0.95, 0.72, 0.6], [-0.05, 0.6, 0.98]].forEach(function (p) { a.add(Toy.sph(r * 0.2, 6, 5), at(m, TR(x + p[0] * r, p[1] * r, z + p[2] * r)), dots, NA); }); }
  function pot(a, m, x, z) { a.add(Toy.rcyl(0.13, 0.2, 0.03, 10, 0.16), at(m, TR(x, 0, z)), '#e0703c'); a.add(Toy.sph(0.13, 8, 6), at(m, TR(x, 0.26, z, 0, 1, 0.7, 1)), '#3ecf62', NA);                                     // a clay pot of flowers
    [[-0.09, 0.36, 0.02, '#ff5a8a'], [0.08, 0.38, -0.02, '#ffd23f'], [0, 0.45, 0.04, '#ff5a5f']].forEach(function (p) { a.add(Toy.sph(0.075, 7, 5), at(m, TR(x + p[0], p[1], z + p[2])), p[3], NA); }); }

  // ---- the emblem of the rank is a part of the building (Yaniv, 2026-12-14: "the shield must be part of the design of the structure", large and proud, not a
  // layer over the picture). Every home, the tent too, carries a great round shield over its door: a back plate and a raised rim in the home's own trim
  // (in the merged model: lit, shadowed, hidden by what stands before it), and inside the rim a face that carries the picture of the child's rank (a mesh of
  // its own, see crestFace). CREST[kind] = [x, y, z, tilt back, width of the face]: the middle of the face in the home's own units (door along +z, ground y = 0).
  // The shield stands in front of the eaves and ends where the door begins.
  var CREST = { tent: [0, 2.22, 1.3, 0, 1.0], hut: [0, 2.5, 1.27, 0, 0.95], wood: [0, 2.66, 1.3, 0, 1.15], stone: [0, 2.7, 1.3, 0, 1.15], stone2: [0, 2.7, 1.3, 0, 1.15], castle: [0, 2.7, 1.22, 0, 1.2], palace: [0, 2.7, 1.2, 0, 1.15], ship: [0, 2.64, 0.56, 0.5, 0.95] };
  function crest(a, m, kind, rim, back) { var c = CREST[kind], r = c[4] / 2, M = at(m, TR(c[0], c[1], c[2], 0, 1, 1, 1, PI / 2 - c[3]));
    a.add(Toy.rcyl(r + 0.1, 0.07, 0.03, 28), at(M, TR(0, -0.1, 0)), back, NA);
    a.add(Toy.lathe([[r + 0.085, -0.035], [r + 0.075, 0.03], [r + 0.03, 0.06], [r - 0.012, 0.03], [r - 0.02, -0.035]], 28), M, rim, NA); }
  function homeCrest(kind) { var c = CREST[kind] || CREST.tent; return { p: [c[0], c[1], c[2]], d: c[4], t: c[3] }; }   // where the face of the shield is (a kind that is not known: the tent's): the page puts the place of its tap there
  // The face: ONE texture for the session (512 px: sharp on a phone of three pixels to the point), the picture of the rank on pale enamel. It is not lit (the
  // colours of the emblem stay the colours of the ladder of the ranks) but takes the tint of the hour; the rim round it is lit like the home. Until a picture
  // is given, and in the pictures of the shop, the face carries a plain golden star.
  var CR = null, TINT = { day: '#ffffff', dusk: '#f4dccb', night: '#8a97c6' };
  function crestPaint(img) {
    var c = CR.cv.getContext('2d'), S = 512, g = c.createRadialGradient(S * 0.4, S * 0.34, S * 0.05, S / 2, S / 2, S * 0.55), i;
    g.addColorStop(0, '#fffef6'); g.addColorStop(1, '#f1e2bd'); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = g; c.fillRect(0, 0, S, S);
    if (img) { var k = 1.17 * S; c.drawImage(img, S / 2 - k / 2, S / 2 - k * 33.2 / 64, k, k); }   // (the plate of the emblem, 52 of the 64 units of its picture, fills the face up to the rim)
    else { var sg = c.createLinearGradient(S * 0.25, S * 0.2, S * 0.75, S * 0.8); sg.addColorStop(0, '#fff4b8'); sg.addColorStop(0.5, '#f7c938'); sg.addColorStop(1, '#dc9d00');
      c.beginPath(); for (i = 0; i < 10; i++) { var an = PI * i / 5 - PI / 2, rr = S * (i % 2 ? 0.15 : 0.35); c.lineTo(S / 2 + Math.cos(an) * rr, S * 0.52 + Math.sin(an) * rr); } c.closePath();
      c.fillStyle = sg; c.fill(); c.lineJoin = 'round'; c.lineWidth = S * 0.03; c.strokeStyle = '#a86f00'; c.stroke(); }
    CR.tex.needsUpdate = true;
  }
  function crestKit() { if (!CR) { var cv = document.createElement('canvas'); cv.width = cv.height = 512; var tex = new THREE.CanvasTexture(cv); tex.anisotropy = 4; CR = { cv: cv, tex: tex, url: null, mat: new THREE.MeshBasicMaterial({ map: tex }) }; crestPaint(null); } return CR; }
  function crestSet(url, done) {                           // the picture of the face: the address of an image (an SVG as a data: address), or nothing = the star. done: when it is painted
    var k = crestKit(); url = url || null; if (k.url === url) return; k.url = url;
    if (!url) { crestPaint(null); if (done) done(); return; }
    var im = new Image(); im.onload = function () { if (k.url !== url) return; try { crestPaint(im); } catch (e) { k.url = null; crestPaint(null); } if (done) done(); }; im.onerror = function () { if (k.url === url) k.url = null; }; im.src = url;
  }
  function crestFace(kind) { var c = CREST[kind] || CREST.tent, f = new THREE.Mesh(new THREE.CircleGeometry(c[4] / 2 - 0.014, 40), crestKit().mat); f.position.set(c[0], c[1], c[2]); f.rotation.x = -c[3]; return f; }   // the face of the shield of a home, in the home's own units
  // 1. the shack: crooked planks of four warm browns, a roof of faded green tin with a rusty patch, a bent stove pipe, a blue window, a lantern and a pot of flowers. Poor, and cosy
  function hut(a, m) {
    var o = { w: 2.3, d: 1.95, h: 1.72, rh: 0.92, wall: '#c98f5c', door: [1.2, 1.98, 0], dark: '#3a271c', floor: '#6b4a34' }, B = ['#c07e48', '#e6b274', '#a9683c', '#d69a5c'], POST = '#7a4526', i, fz = o.d / 2;
    shell(a, m, o);
    for (i = 0; i < 2; i++) [-1, 1].forEach(function (s) { a.add(Toy.rbox(0.25, 1.5 + (i ? 0.25 : 0.05), 0.06, 0.025), at(m, TR(s * (0.73 + i * 0.27), 0.78 + (i ? 0.1 : 0), fz + 0.02, 0, 1, 1, 1, 0, s * (i ? 0.03 : -0.02))), B[(i * 2 + (s > 0 ? 1 : 0)) % 4]); });   // planks beside the door, each a little crooked
    a.add(Toy.rbox(1.0, 0.2, 0.06, 0.025), at(m, TR(0.02, 2.2, fz + 0.02, 0, 1, 1, 1, 0, -0.03)), B[1], NA); a.add(Toy.rbox(0.5, 0.19, 0.06, 0.025), at(m, TR(-0.01, 2.41, fz + 0.02, 0, 1, 1, 1, 0, 0.04)), B[0], NA);                                  // boards of the gable
    [-1, 1].forEach(function (s) { for (i = 0; i < 5; i++) a.add(Toy.rbox(0.06, 1.62, 0.34, 0.025), at(m, TR(s * (o.w / 2 + 0.02), 0.84, -0.72 + i * 0.37)), B[(i + (s > 0 ? 2 : 0)) % 4]); });                                                      // planks of the side walls
    [-1, 1].forEach(function (s) { a.add(Toy.rbox(0.07, 0.56, 0.56, 0.03), at(m, TR(s * (o.w / 2 + 0.05), 1.08, 0.02)), '#4fc3f7', NA); a.add(Toy.rbox(0.09, 0.4, 0.4, 0.03), at(m, TR(s * (o.w / 2 + 0.05), 1.08, 0.02)), '#ffe9a6', { noAO: 1, g: 0.2 });   // a blue window with a warm light, on each side
      a.add(Toy.rbox(0.1, 0.04, 0.4, 0.01), at(m, TR(s * (o.w / 2 + 0.05), 1.08, 0.02)), '#4fc3f7', NA); a.add(Toy.rbox(0.1, 0.4, 0.04, 0.01), at(m, TR(s * (o.w / 2 + 0.05), 1.08, 0.02)), '#4fc3f7', NA); });
    a.add(Toy.rbox(0.12, 2.02, 0.1, 0.03), at(m, TR(-0.66, 1.0, fz + 0.05)), POST); a.add(Toy.rbox(0.12, 2.02, 0.1, 0.03), at(m, TR(0.66, 1.0, fz + 0.05)), POST);
    a.add(Toy.rbox(1.56, 0.13, 0.11, 0.03), at(m, TR(0, 2.05, fz + 0.05, 0, 1, 1, 1, 0, 0.03)), POST, NA);                                                                                                    // the beam over the door
    lamp(a, m, 0.93, 1.5, fz + 0.16); pot(a, m, -0.95, fz + 0.2); crest(a, m, 'hut', POST, B[1]); [-1, 1].forEach(function (s) { a.add(Toy.rbox(1.42, 0.13, 0.05, 0.02), at(m, TR(0, 2.5, fz + 0.16, 0, 1, 1, 1, 0, s * 0.62)), B[s > 0 ? 2 : 0], NA); });   // the sign of the rank: a round board on two crossed planks
    var G = gable(a, m, o, '#4fae9c', 0.2, 0.12, '#3a271c'), TIN = ['#62c0ae', '#4aa694'];
    [-1, 1].forEach(function (s) { for (i = 0; i < 10; i++) a.add(pb(G.len + 0.1, 0.09, 0.13), G.pt(s, 0.5, 0.07, -G.d / 2 + 0.11 + i * (G.d - 0.22) / 9), TIN[i % 2], NA); });           // the ribs of the tin
    [[-1, 0.36, 0.38, '#f08a4b', 0.52], [-1, 0.74, -0.42, '#ffe08a', 0.46], [1, 0.5, 0.4, '#f08a4b', 0.5], [1, 0.3, -0.5, '#d9e6ee', 0.5]].forEach(function (p) { a.add(Toy.rbox(p[4], 0.05, 0.56, 0.02), G.pt(p[0], p[1], 0.125, p[2]), p[3], NA); });   // patches: rust, a yellow board, pale tin
    a.add(Toy.rod(0.075, G.d - 0.1, 6), at(m, TR(0, G.top + 0.05, 0, 0, 1, 1, 1, PI / 2 + 0.02)), '#3d9484', NA);
    a.add(Toy.rcyl(0.09, 0.62, 0.02, 8), at(m, TR(-0.6, 2.2, -0.5)), '#9aa6b8', NA); a.add(Toy.rcyl(0.09, 0.3, 0.02, 8), at(m, TR(-0.6, 2.8, -0.5, 0, 1, 1, 1, 0, 0.6)), '#9aa6b8', NA); a.add(Toy.rcyl(0.14, 0.06, 0.02, 8), at(m, TR(-0.78, 3.04, -0.5, 0, 1, 1, 1, 0, 0.6)), '#7c8798', NA);
  }
  // 2. the wooden house: honey logs, a red tiled roof, a stone chimney, a round window, flower boxes, a lamp
  function wood(a, m) {
    var o = { w: 2.45, d: 2.0, h: 1.8, rh: 1.02, wall: '#eeb268', door: [1.3, 2.0, 0], dark: '#3a2a22', floor: '#7a5236' }, i, fz = o.d / 2;
    shell(a, m, o);
    for (i = 0; i < 5; i++) [-1, 1].forEach(function (s) { a.add(Toy.rod(0.17, 0.3, 6), at(m, TR(s * 0.94, 0.19 + i * 0.37, fz + 0.01, 0, 1, 1, 1, 0, PI / 2)), i % 2 ? '#e39c4c' : '#f6c078');                    // logs beside the door
      a.add(Toy.rod(0.17, o.d - 0.2, 6), at(m, TR(s * (o.w / 2 - 0.02), 0.19 + i * 0.37, 0, 0, 1, 1, 1, PI / 2)), i % 2 ? '#e39c4c' : '#f6c078'); });
    a.add(Toy.rbox(0.14, 2.1, 0.12, 0.04), at(m, TR(-0.72, 1.05, fz + 0.05)), '#fff0d2'); a.add(Toy.rbox(0.14, 2.1, 0.12, 0.04), at(m, TR(0.72, 1.05, fz + 0.05)), '#fff0d2'); a.add(Toy.rbox(1.62, 0.15, 0.13, 0.04), at(m, TR(0, 2.1, fz + 0.05)), '#fff0d2', NA);
    crest(a, m, 'wood', '#fff0d2', '#a05a3c');
    [-1, 1].forEach(function (s) { a.add(Toy.rbox(0.42, 0.14, 0.16, 0.04), at(m, TR(s * 1.0, 0.1, fz + 0.2)), '#a05a3c'); [-0.12, 0, 0.12].forEach(function (dx, k) { a.add(Toy.sph(0.075, 7, 5), at(m, TR(s * 1.0 + dx, 0.22, fz + 0.2)), ['#ff7ab8', '#ffd23f', '#ff5a5f'][k], NA); });
      a.add(Toy.rbox(0.08, 0.56, 0.5, 0.03), at(m, TR(s * (o.w / 2 + 0.13), 1.1, 0)), '#fff0d2', NA); a.add(Toy.rbox(0.1, 0.4, 0.34, 0.03), at(m, TR(s * (o.w / 2 + 0.13), 1.1, 0)), GLASS, NA); });   // a window on each side
    lamp(a, m, 0.98, 1.72, fz + 0.16);
    var G = gable(a, m, o, '#e8362f', 0.22, 0.15); rows(a, G, 7, '#e2332d', '#ff5448'); ridge(a, m, G, '#ff8478');
    chimney(a, m, 0.68, 2.68, -0.42, '#f1e4d0', '#d9bf9a');
  }
  // the stones of a wall: blocks that stand a little out of it, in turn in the tones of cols
  function blocks(a, m, list, z, cols) { list.forEach(function (b, k) { a.add(pb(b[2], b[3], 0.08), at(m, TR(b[0], b[1], z)), cols[k % cols.length]); }); }
  function sideBlocks(a, m, x, d, hgt, cols) { var i, j, n = 0; [-1, 1].forEach(function (s) { for (j = 0; j * 0.44 + 0.3 < hgt; j++) for (i = 0; i < 2; i++) a.add(pb(0.08, 0.26, 0.4), at(m, TR(s * x, 0.24 + j * 0.44, -d / 2 + 0.42 + ((j % 2) * 0.46 + i * 0.92 + (j * 0.13) % 0.2))), cols[n++ % cols.length]); }); }   // the same on the two side walls, staggered like a real wall
  function archTrim(a, m, r, dh, z, col, key, col2) {                                                       // the stones round an arched door, with a keystone
    var i, n = 8, cy = dh - r; for (i = 0; i <= n; i++) { var an = PI * i / n, rr = r + 0.13; a.add(pb(0.25, 0.24, 0.12), at(m, TR(Math.cos(an) * rr, cy + Math.sin(an) * rr, z, 0, 1, 1, 1, 0, an - PI / 2)), i === 4 && key ? key : col2 && i % 2 ? col2 : col, NA); }
    [-1, 1].forEach(function (s) { for (i = 0; i < 3; i++) a.add(pb(0.25, cy / 3 - 0.02, 0.12), at(m, TR(s * (r + 0.13), cy / 6 + i * cy / 3, z)), col2 && i % 2 ? col2 : col); });
  }
  // 3. the stone house: warm pale stones in three tones, an arched door of cut stone, a blue tiled roof, two bushes
  function stone(a, m) {
    var o = { w: 2.5, d: 2.0, h: 1.9, rh: 1.05, wall: '#fff6e4', door: [1.3, 2.05, 1], dark: '#3a2f3a', floor: '#8a7460' }, fz = o.d / 2, C = ['#f7dcae', '#fff3da', '#efcb93'];
    shell(a, m, o);
    blocks(a, m, [[-1.06, 0.2, 0.3, 0.24], [1.04, 0.5, 0.32, 0.24], [-1.02, 0.78, 0.26, 0.22], [1.07, 1.05, 0.26, 0.22], [-1.05, 1.36, 0.3, 0.22], [1.03, 1.62, 0.32, 0.22], [-0.98, 1.84, 0.3, 0.2], [0.5, 2.48, 0.34, 0.2], [-0.55, 2.42, 0.3, 0.2]], fz + 0.02, C);
    sideBlocks(a, m, o.w / 2 + 0.01, o.d, 1.7, C);
    archTrim(a, m, 0.65, 2.05, fz + 0.05, '#efcb93', '#fff6e2', '#f7dcae');
    crest(a, m, 'stone', '#efcb93', '#2a70ee');
    var G = gable(a, m, o, '#2a70ee', 0.22, 0.16); rows(a, G, 7, '#2468e6', '#4c96ff'); ridge(a, m, G, '#8cc2ff');
    chimney(a, m, -0.7, 2.7, -0.4, '#f4d49c', '#dba868'); lamp(a, m, -1.0, 1.9, fz + 0.16); bush(a, m, 1.12, fz + 0.18, 0.2); bush(a, m, -1.2, fz + 0.12, 0.15);
  }
  // 4. the fine stone house: white stone with golden corner stones, white columns with golden heads, a golden keystone, a purple roof with a golden ridge and balls,
  //    a round window in gold, rose bushes and two lamps
  function stone2(a, m) {
    var o = { w: 2.4, d: 2.0, h: 1.86, rh: 1.08, wall: '#fffaf0', door: [1.3, 2.06, 1], dark: '#33284a', floor: '#5d4470' }, fz = o.d / 2, i;
    shell(a, m, o);
    [-1, 1].forEach(function (s) { for (i = 0; i < 5; i++) a.add(pb(0.26, 0.3, 0.26), at(m, TR(s * (o.w / 2 - 0.06), 0.2 + i * 0.38, fz - 0.06)), i % 2 ? '#ffd98a' : '#f4b942');                    // corner stones
      for (i = 0; i < 5; i++) a.add(pb(0.26, 0.3, 0.26), at(m, TR(s * (o.w / 2 - 0.06), 0.2 + i * 0.38, -fz + 0.06)), i % 2 ? '#ffd98a' : '#f4b942');
      a.add(Toy.rcyl(0.11, 1.62, 0.03, 10), at(m, TR(s * 0.86, 0.1, fz + 0.14)), '#ffffff'); a.add(Toy.rbox(0.32, 0.12, 0.32, 0.04), at(m, TR(s * 0.86, 0.06, fz + 0.14)), GOLD); a.add(Toy.rbox(0.32, 0.12, 0.32, 0.04), at(m, TR(s * 0.86, 1.76, fz + 0.14)), GOLD, NA);   // columns
      a.add(Toy.rbox(0.07, 0.66, 0.5, 0.03), at(m, TR(s * (o.w / 2 + 0.01), 1.1, 0)), GOLD, NA); a.add(Toy.rbox(0.09, 0.5, 0.34, 0.03), at(m, TR(s * (o.w / 2 + 0.01), 1.1, 0)), GLASS, NA);                // side windows in gold
      a.add(Toy.rbox(0.07, 0.1, 0.62, 0.03), at(m, TR(s * (o.w / 2 + 0.02), 0.74, 0)), '#ffffff', NA);
      bush(a, m, s * 1.12, fz + 0.17, 0.17, '#ff5a8a'); });
    archTrim(a, m, 0.65, 2.06, fz + 0.05, '#ffffff', GOLD, '#ffe9bd');
    crest(a, m, 'stone2', GOLD, '#ffffff');
    var G = gable(a, m, o, '#7c3cf4', 0.16, 0.16, '#33284a'); rows(a, G, 7, '#7436f0', '#a274ff'); ridge(a, m, G, GOLD, 0.09);
    a.add(Toy.sph(0.12, 8, 6), at(m, TR(0, G.top + 0.17, -G.d / 2 - 0.02)), GOLD, NA); [-1, 1].forEach(function (s) { a.add(Toy.rbox(G.len + 0.1, 0.07, 0.1, 0.02), G.pt(s, 0.5, 0.15, G.d / 2 - 0.02), GOLD, NA); });   // balls on the ridge, a golden edge on the front of the roof
    chimney(a, m, 0.66, 2.62, -0.42, '#fffaf0', GOLD); lamp(a, m, -1.0, 1.42, fz + 0.3); lamp(a, m, 1.0, 1.42, fz + 0.3);
    flag(a, m, 0, G.top + 0.1, -0.25, '#ff4fa3', 0.55);
  }
  // 5. the castle: a wall of warm stone with battlements and an arched gate, two round towers with red roofs, flags and banners in front, a keep behind
  function castle(a, m) {
    var S = '#fff2da', S2 = '#f1d8a6', S3 = '#e6c186', RED = '#f23d4c', C = [S2, S3, '#fff8ea'], o = { w: 2.1, d: 1.9, h: 2.3, wall: S, door: [1.3, 2.02, 1], dark: '#3a2f40', floor: '#7a6858' }, fz = o.d / 2, i;
    shell(a, m, o);
    a.add(Toy.rbox(o.w + 0.16, 0.16, o.d + 0.16, 0.05), at(m, TR(0, o.h + 0.03, 0)), S2, NA);
    battle(a, m, -0.86, 0.86, o.h + 0.21, fz - 0.3, 2, S); crest(a, m, 'castle', GOLD, RED); battle(a, m, -0.9, 0.9, o.h + 0.21, -fz, 5, S);
    [-1, 1].forEach(function (s) { a.add(pb(0.2, 0.24, 0.22), at(m, TR(s * (o.w / 2), o.h + 0.21, -0.3)), S, NA); a.add(pb(0.2, 0.24, 0.22), at(m, TR(s * (o.w / 2), o.h + 0.21, -0.7)), S, NA); });
    archTrim(a, m, 0.65, 2.02, fz + 0.05, S2, GOLD, S3);
    sideBlocks(a, m, o.w / 2 + 0.01, o.d - 0.5, 2.1, C);
    [-1, 1].forEach(function (s) {                                                                                                                                                                             // the front towers
      var x = s * 1.03, z = fz - 0.12, r = 0.38;
      a.add(Toy.rcyl(r, 2.36, 0.06, 16), at(m, TR(x, 0, z)), S); a.add(Toy.rcyl(r + 0.05, 0.2, 0.05, 16), at(m, TR(x, 2.22, z)), S2, NA); a.add(Toy.rcyl(r + 0.04, 0.16, 0.05, 16), at(m, TR(x, 0, z)), S2);
      for (i = 0; i < 6; i++) a.add(pb(0.16, 0.2, 0.16), at(m, TR(x + Math.cos(i * PI / 3) * r, 2.5, z + Math.sin(i * PI / 3) * r, -i * PI / 3)), S, NA);
      a.add(Toy.rcyl(r + 0.025, 0.13, 0.04, 16), at(m, TR(x, 0.72, z)), S2, NA); a.add(Toy.rcyl(r + 0.025, 0.13, 0.04, 16), at(m, TR(x, 1.36, z)), S2, NA);                                                                // two courses of darker stone round the tower
      cone(a, m, x, 2.44, z, 0.35, 0.66, RED); flag(a, m, x, 3.06, z, s > 0 ? '#ffd23f' : '#3d8bff', 0.5);
      a.add(Toy.rbox(0.24, 0.42, 0.05, 0.03), at(m, TR(x, 1.86, z + r + 0.03)), RED, NA); a.add(Toy.tri([[-0.12, 0], [0, -0.13], [0.12, 0]], 0.05), at(m, TR(x, 1.66, z + r + 0.03)), RED, NA); a.add(Toy.rbox(0.32, 0.06, 0.07, 0.02), at(m, TR(x, 2.07, z + r + 0.03)), GOLD, NA);   // a red banner on a golden bar
      a.add(Toy.rbox(0.13, 0.3, 0.08, 0.05), at(m, TR(x, 1.05, z + r - 0.02)), '#4a3f66', NA);
    });
    a.add(Toy.rbox(0.92, 0.6, 0.8, 0.06), at(m, TR(0, o.h + 0.36, -0.4)), '#fff8ea', NA); battle(a, m, -0.35, 0.35, o.h + 0.76, 0.0, 3, S); battle(a, m, -0.35, 0.35, o.h + 0.76, -0.78, 3, S);                    // the keep
    a.add(Toy.rbox(0.2, 0.3, 0.06, 0.08), at(m, TR(0, o.h + 0.4, 0.01)), GLASS, NA); a.add(Toy.rbox(0.28, 0.06, 0.08, 0.02), at(m, TR(0, o.h + 0.22, 0.02)), S3, NA);
  }
  // 6. the palace: white marble with golden lines, a great golden dome, two slim white towers with teal domes, white columns with golden heads, a red carpet, jewels
  function palace(a, m) {
    var W = '#ffffff', ROSE = '#ffd9e8', RUBY = '#ff3d6e', TEAL = '#22cfc0', o = { w: 2.3, d: 1.9, h: 2.2, wall: '#fffafc', door: [1.3, 2.0, 1], dark: '#3a1f4a', floor: '#b0224a' }, fz = o.d / 2, i;
    shell(a, m, o);
    a.add(Toy.rbox(o.w + 0.28, 0.07, o.d + 0.28, 0.03), at(m, TR(0, o.h - 0.02, 0)), GOLD, NA); a.add(Toy.rbox(o.w + 0.18, 0.13, o.d + 0.18, 0.05), at(m, TR(0, o.h + 0.06, 0)), W, NA);                               // the cornice: marble, with a golden line
    [-1, 1].forEach(function (s) { a.add(Toy.rbox(0.14, 0.14, o.d + 0.1, 0.04), at(m, TR(s * (o.w / 2), 0.07, 0)), ROSE);
      [-0.38, 0.3].forEach(function (z) { a.add(pb(0.07, 0.84, 0.42), at(m, TR(s * (o.w / 2 + 0.01), 1.2, z)), GOLD, NA); a.add(pb(0.09, 0.66, 0.26), at(m, TR(s * (o.w / 2 + 0.02), 1.2, z)), GLASS, NA); });   // two tall windows on each side
      a.add(Toy.rbox(0.06, 0.07, o.d - 0.3, 0.02), at(m, TR(s * (o.w / 2 + 0.01), 1.82, -0.05)), ROSE, NA); });
    archTrim(a, m, 0.65, 2.0, fz + 0.05, W, GOLD, ROSE); crest(a, m, 'palace', GOLD, W); [-1, 1].forEach(function (s) { a.add(Toy.sph(0.1, 8, 6), at(m, TR(s * 0.6, o.h + 0.2, fz + 0.16)), GOLD, NA); });
    a.add(Toy.rcyl(0.72, 0.16, 0.05, 18), at(m, TR(0, o.h + 0.1, -0.1)), W, NA); a.add(Toy.rcyl(0.74, 0.06, 0.02, 18), at(m, TR(0, o.h + 0.24, -0.1)), GOLD, NA); dome(a, m, 0, o.h + 0.28, -0.1, 0.66, GOLD, 0.58);
    for (i = 0; i < 8; i++) a.add(Toy.sph(0.06, 6, 5), at(m, TR(Math.cos(i * PI / 4 + 0.4) * 0.73, o.h + 0.19, -0.1 + Math.sin(i * PI / 4 + 0.4) * 0.73)), i % 2 ? RUBY : TEAL, NA);                             // jewels round the dome
    [-1, 1].forEach(function (s) {
      var x = s * 1.1, z = fz - 0.12;
      a.add(Toy.rcyl(0.28, 2.34, 0.05, 14), at(m, TR(x, 0, z)), W); a.add(Toy.rcyl(0.33, 0.14, 0.04, 14), at(m, TR(x, 0, z)), ROSE); a.add(Toy.rcyl(0.33, 0.12, 0.04, 14), at(m, TR(x, 2.26, z)), GOLD, NA);
      a.add(Toy.rcyl(0.3, 0.06, 0.02, 14), at(m, TR(x, 1.52, z)), GOLD, NA); dome(a, m, x, 2.38, z, 0.28, TEAL, 0.8);
      a.add(pb(0.15, 0.34, 0.08), at(m, TR(x, 1.9, z + 0.26)), GLASS, NA); a.add(pb(0.15, 0.34, 0.08), at(m, TR(x, 1.08, z + 0.26)), GLASS, NA);
      a.add(Toy.rcyl(0.085, 1.8, 0.03, 8), at(m, TR(s * 0.8, 0.1, fz + 0.13)), W); a.add(Toy.rbox(0.24, 0.1, 0.24, 0.03), at(m, TR(s * 0.8, 0.05, fz + 0.13)), GOLD); a.add(Toy.rbox(0.24, 0.1, 0.24, 0.03), at(m, TR(s * 0.8, 1.94, fz + 0.13)), GOLD, NA); a.add(Toy.sph(0.09, 8, 6), at(m, TR(s * 0.8, 2.07, fz + 0.13)), RUBY, NA);   // a column with a ruby
      dome(a, m, s * 0.78, o.h + 0.12, -0.68, 0.2, TEAL, 0.8);                                                                                                                                                 // two small domes behind
    });
    a.add(new THREE.BoxGeometry(1.14, 0.03, 0.46), at(m, TR(0, 0.02, fz + 0.2)), '#e02d58', { noAO: 1, g: 0.2 }); a.add(new THREE.BoxGeometry(1.28, 0.025, 0.46), at(m, TR(0, 0.015, fz + 0.2)), GOLD, { noAO: 1, g: 0.2 });   // the red carpet with a golden edge
  }
  // 7. the space ship: a slim white rocket that narrows to a long red nose, three swept fins, round windows in golden rings at the sides,
  //    a hatch with a golden frame, an engine skirt, an aerial with a light
  function ship(a, m) {
    var P = [[0.64, 0], [0.84, 0.24], [0.9, 0.8], [0.88, 1.3], [0.8, 1.8], [0.72, 2.1], [0.6, 2.45], [0.44, 2.78], [0.26, 3.02], [0.1, 3.17], [0, 3.22]], W = '#ffffff', RED = '#ff3b3b', BLUE = '#3d8bff', gap = 2 * Math.asin(0.66 / 0.9), i;
    function rAt(y) { for (var k = 1; k < P.length; k++) if (y <= P[k][1]) return P[k - 1][0] + (P[k][0] - P[k - 1][0]) * (y - P[k - 1][1]) / (P[k][1] - P[k - 1][1]); return 0; }
    function cut(y0, y1, dr, back) { var o = [[rAt(y0) + (dr || 0), y0]]; P.forEach(function (p) { if (p[1] > y0 + 0.001 && p[1] < y1 - 0.001) o.push([p[0] + (dr || 0), p[1]]); }); o.push([rAt(y1) + (dr || 0), y1]); if (back) o.reverse(); return o.map(function (q) { return new THREE.Vector2(Math.max(0.0001, q[0]), q[1]); }); }
    function part(y0, y1, dr, col, o, open, back) { a.add(open ? new THREE.LatheGeometry(cut(y0, y1, dr, back), 24, gap / 2, 2 * PI - gap) : new THREE.LatheGeometry(cut(y0, y1, dr, back), 24), m, col, o); }
    part(0, 0.14, 0.02, '#8f9ab5', null, 1); part(0.1, 2.1, 0, W, null, 1); part(0.3, 0.44, 0.025, RED, NA, 1);                                                                                              // the engine skirt, the body (open where the hatch is), a red stripe
    part(2.1, 2.47, 0, W, NA); part(2.1, 2.22, 0.03, BLUE, NA); part(2.4, 2.5, 0.03, GOLD, NA); part(2.47, 3.22, 0, RED, NA);                                                                                  // above the hatch: a blue band, a golden ring, the long nose
    part(0.05, 2.1, -0.06, '#2a2f55', DKO, 1, 1);                                                                                                                                                              // the inside (the faces look inwards)
    a.add(new THREE.CircleGeometry(0.82, 24).rotateX(-PI / 2), at(m, TR(0, 0.05, 0)), '#3c4270', { noAO: 1, g: 0.2 }); a.add(new THREE.CircleGeometry(0.67, 24).rotateX(PI / 2), at(m, TR(0, 2.09, 0)), '#2a2f55', DKO);
    [gap / 2 - 0.03, -gap / 2 - 0.09].forEach(function (p0) { a.add(new THREE.LatheGeometry(cut(0.02, 2.12, 0.035), 2, p0, 0.12), m, GOLD, NA); });                                                             // the frame of the hatch follows the body
    a.add(new THREE.LatheGeometry(cut(2.04, 2.17, 0.05), 8, -gap / 2 - 0.09, gap + 0.18), m, GOLD, NA);
    a.add(Toy.rbox(1.1, 0.06, 0.42, 0.02), at(m, TR(0, 0.035, 0.88, 0, 1, 1, 1, 0.1)), '#c9ced9', { noAO: 1, g: 0.3 });                                                                                       // the ramp
    [PI / 2, -PI / 2, PI].forEach(function (an) { var mm = at(m, TR(0, 0, 0, an));                                                                                                                                   // three swept fins: two at the sides, one at the back
      a.add(Toy.tri([[0.8, 0.2], [1.2, 0.0], [1.24, 0.42], [1.02, 1.0], [0.83, 1.5], [0.87, 0.8]], 0.13).rotateY(-PI / 2), mm, RED); a.add(Toy.sph(0.09, 8, 6), at(mm, TR(0, 0.22, 1.22)), GOLD, NA); });
    [1.15, -1.15].forEach(function (an) { [0.95, 1.62].forEach(function (y, k) { var mm = at(m, TR(0, 0, 0, an)), r = rAt(y);                                                                                  // the round windows
      a.add(Toy.rcyl(0.24 - k * 0.04, 0.1, 0.03, 14), at(mm, TR(0, y, r - 0.04, 0, 1, 1, 1, PI / 2)), GOLD, NA); a.add(Toy.rcyl(0.17 - k * 0.04, 0.13, 0.03, 14), at(mm, TR(0, y, r - 0.04, 0, 1, 1, 1, PI / 2)), GLASS, NA); }); });
    crest(a, m, 'ship', GOLD, W);
    a.add(Toy.rod(0.025, 0.1, 5), at(m, TR(0, 3.25, 0)), '#c9ced9', NA); a.add(Toy.sph(0.07, 8, 6), at(m, TR(0, 3.33, 0)), '#ffe27a', { noAO: 1, g: 0.2 });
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
    // -- the face of the shield of the rank: a mesh of its own on the home (the island itself is kept from visit to visit; the face is made for this visit) --
    var crestG = null;
    function crestDrop() { if (crestG) { if (crestG.parent) crestG.parent.remove(crestG); crestG.children[0].geometry.dispose(); crestG = null; } }
    function crestMake() {
      crestDrop(); if (!world) return;
      world.children.filter(function (c) { return c.userData && c.userData.crest; }).forEach(function (c) { world.remove(c); });
      crestG = new THREE.Group(); crestG.userData.crest = 1; crestG.add(crestFace(HOME)); crestG.applyMatrix4(TR(L.tent[0], 0, L.tent[1], L.tent[2], L.tent[3])); world.add(crestG);
      CR.mat.color.set(TINT[SKY] || TINT.day); crestSet(o.crest, function () { dirty = true; kick(); });
    }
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
      petsDrop(); trollDrop(); crestDrop(); props.forEach(function (h) { if (h.m.parent) h.m.parent.remove(h.m); }); props = [];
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
    var STG = [build, function () { crestMake(); trollMake(); petMake(0); petMake(1); firstPrep(); }, firstPart];   // (the island; the actors, which are small; the picture, part by part)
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
  return { attach: attach, drop: function () { keepDrop(); actDrop(); }, HOMES: HOMES, home: home, homeGeom: homeGeom, homeCrest: homeCrest, crestFace: crestFace, crestSet: crestSet };
})();
