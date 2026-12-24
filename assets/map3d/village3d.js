// task "village3d": "my troll village" as a living 3D land. three.js r147 + toy3d.js (+ toy3d_more.js) + map3d.js (the ONE canvas and renderer of the session:
// TrollMap3D.shared) + troll3d.js (the trolls). Loaded lazily by the block "ui" of index.html (M3.village); without it, without WebGL, on a device that was
// measured as too slow or after a lost context the flat village of the page is shown instead (o.onFlat).
//
// THE LAND. In the middle lies the land of the WORKPLACES (twelve of them, scattered like a countryside village; the number of trolls opens them: L.villagePlan).
// Round it lie the HAMLETS: one for every subject of every grade in which the player has won a house (L.villageHamlets / L.villageHouses: fixed plots that never
// move). A hamlet is joined to the middle by a neck of land with a footpath. The land is only what is built: everything else is sea, and the land grows when a
// new hamlet starts. The ground is built in square tiles of one lattice, each when the window first comes near it, and only the tiles near the window are drawn.
//
// THE WINDOW. The screen is a window onto the land: a tilted perspective camera that the child drags freely (inertia, a soft stop at the shore). Far things sink
// behind a soft horizon (the vertex shaders bend the world down with the distance, uBend), so the window is roomy and still has depth, haze, sea and sky.
//
// THE TROLLS (task "village life"). The land is full of seats: a role at a workplace (a cycle of several steps with the things of the work), the yard of a house
// that was won, a game in a meadow, a walk on a footpath with something to bring. Only the seats that the window shows are filled, with real Troll3D actors, at
// most CAST[step] at a time; a troll that the window left is put away and its seat is free. o.cast is every troll; find(id) brings any of them out and marks it.
//
//   TrollVillage3D.attach(view, o) -> instance | null
//   o: { n, plan (L.villagePlan(n)), cast: [{ id, job, lv, bud }] (every troll), specOf(id), petsOf(id), newest (a troll to welcome) | null, parade, hour, houses: [{ t, l, x, z, ry, pic }], hamlets: [{ key, sub, x, z, r, mark,
//        col, topics: [{ id, x, z, mark, on }] }] (the ones that are shown), sites: [{ t, l | boss, x, z, ry, pic, rec }] (task "village centre": the places that are offered now, each
//        asleep in mist; a bridge has no house of its own, it is the landmark of its topic; rec: the recommended one of its subject), nextHouse (before the sites: one of them), visit, q, soft, auto, rm, t0,
//        rise: { t, l, wake } | null (a house that was just won rises: rise(), riseEnd(), riseAt()), walkIn: { wait } | null (the newest troll walks in to the camp after so many seconds),
//        onReady(inst), onFlat(why), onHide(), onTap({ troll: id } | { work: k, asleep } | { house: { t, l }, asleep, site: i } | { site: i, asleep }), onFrame(F: ..., sites: [{ on, x, y }]) }
//   instance: { layout(), glide(x, z), goWork(k), pick(ks, pad) and setJob(id, k) (stage 5: the child chooses where a troll works), goHamlet(key), goTroll(id), setBuddy(id), picture(what), drawMini(canvas), miniGo(fx, fy), project(x, y, z),
//               stats(), dispose(keep), hide(), fail(why), restored(), dead }
// Quality steps, the measuring of the first second and the saved step ('troll-m3q') are those of the maps and the camp.
var TrollVillage3D = (function () {
  'use strict';
  var V3 = THREE.Vector3, TR = Toy.TR, PI = Math.PI, C = Toy.C, NA = { noAO: 1 }, WATER = -0.5, TS = 16, CELL = 0.5, CAST = [26, 22, 16, 11, 8];
  // ---------- the middle land: the workplaces (x, z, the way the door faces), short footpaths between neighbours, hills, ponds, fields ----------
  var A = 21, B = 39, E = 2.4;
  var WORK = [{ k: 'camp', x: -3, z: 27.9, ry: 0.35 }, { k: 'garden', x: 9.5, z: 20.8, ry: -0.7 }, { k: 'bakery', x: -11, z: 16.2, ry: 0.8 }, { k: 'fountain', x: 3.5, z: 7.8, ry: 0.1 },
    { k: 'workshop', x: 13.5, z: 3.2, ry: -0.9 }, { k: 'school', x: -13, z: -1.3, ry: 0.55 }, { k: 'market', x: 4.5, z: -7.8, ry: -0.25 }, { k: 'mill', x: -6.5, z: -14.3, ry: 0.5 },
    { k: 'light', x: 15, z: -16.9, ry: -0.6 }, { k: 'wheel', x: -11.5, z: -22.7, ry: 0.7 }, { k: 'castle', x: 3.5, z: -26.6, ry: -0.1 }, { k: 'rocket', x: 9.5, z: -30.5, ry: -0.4 }];
  var LINKS = [[0, 1], [0, 2], [2, 3], [1, 3], [3, 4], [3, 5], [3, 6], [6, 7], [6, 8], [7, 9], [6, 10], [10, 11], [5, 7]];
  var HILLS = [[-6.5, -14.3, 1.5, 4.2], [3.5, -26.6, 2.1, 5.2], [10, 12.3, 0.7, 5], [-15, 7.8, 0.8, 4.5], [13, -6.5, 0.7, 5], [-3, -22, 0.5, 6], [-9, 26, 0.5, 4]];
  var PONDS = [{ x: -4.5, z: 4.5, r: 3.3 }, { x: 9, z: -18.2, r: 2.2 }];
  var FIELDS = [[15.5, 15, 5, 3.6, 0.5, '#f2d466'], [-12.5, -11, 4.4, 3.2, -0.4, '#e9c85a'], [-4.5, 18.8, 3.6, 2.6, 0.2, '#b7e36a'], [11, -24.7, 3.8, 2.8, 0.7, '#f2d466']];
  var MEADOW = [[5.5, 32.5], [-9.5, 30.5], [-7.8, 7.6], [-1.2, 0.8], [3.2, 17], [-6.2, 22.9], [9.2, 7], [-8.2, 10.6], [15.5, 17], [-5, -3.9], [9.6, -12.5], [16, 27.5], [-16.3, 14], [0.5, -15], [-15.5, -7], [12, -1.5]];
  var SCALE = { camp: 1.35, garden: 1.2, bakery: 1.35, fountain: 1.3, workshop: 1.35, school: 1.3, market: 1.3, mill: 1.35, light: 1.35, wheel: 1.5, castle: 1.6, rocket: 1.35 };
  var PALX = { day: { skyT: '#3f9bff', skyH: '#d9f3ff', gd: '#55c24a', gl: '#d2f587', pond: '#3fc4f2', rimP: '#e0c58a', hemi: 0.62, sunI: 0.62, glow: 0, mist: '#ffffff', fire: 0.5 },
    dusk: { skyT: '#5a6fd0', skyH: '#ffc9a0', gd: '#63b048', gl: '#dbe678', pond: '#6f9fd8', rimP: '#d6b27c', hemi: 0.58, sunI: 0.58, glow: 0.55, mist: '#fff0e4', fire: 1.2 },
    night: { skyT: '#0c1444', skyH: '#3a4fa6', gd: '#3f9470', gl: '#86cf96', pond: '#3a68c8', rimP: '#9aa08a', hemi: 0.95, sunI: 0.5, glow: 1, mist: '#b9c4f6', fire: 1.9 } };
  var KEY = 'troll-v3q';   // the step this device ended on in the village ("step|time"; 5 = too slow: the flat village). Not part of the saved game.
  function savedQ() { try { var m = /^(\d)\|(\d+)$/.exec(localStorage.getItem(KEY) || ''); return m ? { q: +m[1], t: +m[2] } : null; } catch (e) { return null; } }
  function saveQ(q) { try { localStorage.setItem(KEY, q + '|' + Date.now()); } catch (e) {} }
  function coast(t) { var d = t + 0.5; return 1 + 0.06 * Math.sin(3 * t + 1) + 0.045 * Math.sin(5 * t + 2.3) + 0.03 * Math.sin(7 * t) + 0.1 * Math.exp(-d * d / 0.035); }
  function coreR(x, z) { return Math.pow(Math.pow(Math.abs(x / A), E) + Math.pow(Math.abs(z / B), E), 1 / E) / coast(Math.atan2(z / B, x / A)); }
  function front(w, d, side) { var cs = Math.cos(w.ry), sn = Math.sin(w.ry); side = side || 0; return [w.x + side * cs + d * sn, w.z - side * sn + d * cs]; }
  function hash(a, b) { var x = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) >>> 0; x = Math.imul(x ^ (x >>> 13), 1274126177) >>> 0; return ((x ^ (x >>> 16)) >>> 0) / 4294967296; }
  function rng(seed) { var s = (seed >>> 0) || 7; return function () { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }

  // ---------- the things a troll carries at work (Troll3D.prop: shapes in the units of the troll, between its hands) ----------
  var propsDone = false;
  function props() { if (propsDone || !window.Troll3D || !Troll3D.prop) return; propsDone = true;
    var P = Troll3D.prop, sp = Toy.sph, rb = Toy.rbox, rod = Toy.rod;
    P('loaf', function (a) { a.add(sp(0.3, 12, 8), TR(0, 0.12, 0.04, 0, 1.45, 0.72, 0.8), '#e2a04e', NA); [-1, 0, 1].forEach(function (k) { a.add(rb(0.05, 0.1, 0.3, 0.02), TR(k * 0.2, 0.31, 0.04, 0.5), '#b9753a', NA); }); });
    P('can', function (a) { a.add(Toy.rcyl(0.2, 0.34, 0.04, 12), TR(0, -0.02, 0.04), '#4aa8ff', NA); a.add(rod(0.045, 0.34, 6), TR(0.3, 0.2, 0.04, 0, 1, 1, 1, 0, -0.9), '#3d8bff', NA); a.add(sp(0.08, 8, 6), TR(0.45, 0.32, 0.04, 0, 1, 0.6, 1), '#ffd23f', NA); a.add(new THREE.TorusGeometry(0.14, 0.03, 6, 12, PI), TR(-0.16, 0.2, 0.04, 0, 1, 1, 1, 0, 0.8), '#3d8bff', NA); });
    P('hammer', function (a) { a.add(rod(0.045, 0.6, 6), TR(0.08, 0.3, 0.04, 0, 1, 1, 1, 0, -0.25), '#a8694b', NA); a.add(rb(0.34, 0.18, 0.18, 0.04), TR(0.17, 0.62, 0.04, 0, 1, 1, 1, 0, -0.25), '#8a8a99', NA); });
    P('sack', function (a) { a.add(sp(0.3, 12, 8), TR(0, 0.14, 0.04, 0, 1.05, 0.95, 0.85), '#f3e3bd', NA); a.add(sp(0.1, 8, 6), TR(0, 0.44, 0.04, 0, 1.2, 0.7, 1.2), '#e6d2a4', NA); a.add(new THREE.TorusGeometry(0.09, 0.025, 5, 10), TR(0, 0.38, 0.04, 0, 1, 1, 1, PI / 2), '#a8694b', NA); });
    P('basket', function (a) { a.add(Toy.lathe([[0, 0], [0.2, 0], [0.3, 0.2], [0.27, 0.24], [0, 0.2]], 12), TR(0, 0, 0.04), '#c98a5a', NA); [['#ff5a4f', -0.1, 0.02], ['#ffc83d', 0.09, 0.07], ['#4cd964', 0, -0.08], ['#ff8a3d', 0.02, 0.1]].forEach(function (f) { a.add(sp(0.1, 8, 6), TR(f[1], 0.27, 0.04 + f[2]), f[0], NA); }); });
    P('bucket', function (a) { a.add(Toy.lathe([[0, 0], [0.17, 0], [0.24, 0.3], [0.21, 0.3], [0, 0.26]], 12), TR(0, 0, 0.04), '#b9c2d8', NA); a.add(Toy.rcyl(0.2, 0.03, 0.01, 12), TR(0, 0.25, 0.04), '#57c1ff', NA); a.add(new THREE.TorusGeometry(0.2, 0.02, 5, 12, PI), TR(0, 0.3, 0.04), '#8a8a99', NA); });
    P('plank', function (a) { a.add(rb(1.15, 0.09, 0.24, 0.03), TR(0, 0.08, 0.06), '#d9a066', NA); a.add(rb(1.1, 0.09, 0.22, 0.03), TR(0.03, 0.17, 0.06, 0.08), '#c98a5a', NA); });
    P('spyglass', function (a) { a.add(rod(0.07, 0.5, 8), TR(0.05, 0.3, 0.2, 0, 1, 1, 1, PI / 2 - 0.25), '#ffc83d', NA); a.add(rod(0.095, 0.16, 8), TR(0.05, 0.37, 0.5, 0, 1, 1, 1, PI / 2 - 0.25), '#8b4fcf', NA); });
    P('flag', function (a) { a.add(rod(0.035, 1.3, 6), TR(0.1, 0.6, 0.04), '#8a8a99', NA); a.add(Toy.tri([[0, 0], [0.55, 0.17], [0, 0.34]], 0.03), TR(0.12, 0.9, 0.04), '#ff4fa3', NA); });
    P('star', function (a) { a.add(rod(0.03, 0.5, 6), TR(0, 0.2, 0.04), '#ffffff', NA); a.add(sp(0.17, 8, 6), TR(0, 0.55, 0.04, 0, 1, 1, 0.55), '#ffd23f', NA); }); }

  // ---------- task "village life": the motions of work and play (Troll3D.act: channels of the rig, as its own actions), and more things to hold ----------
  // Every motion is readable without words: what the hands do, how the body leans, and the thing that is held. u = 0..1 over the motion.
  var actsDone = false;
  function acts() { if (actsDone || !window.Troll3D || !Troll3D.act || !Troll3D.K) return; actsDone = true;
    var A = Troll3D.act, K = Troll3D.K, key = K.key, win = K.win, P = Troll3D.prop, sp = Toy.sph, rb = Toy.rbox, rod = Toy.rod, S = Math.sin, mx = Math.max;
    function both(c, name, w) { c.aL = c.aR = name; c.aLw = c.aRw = w; }
    function hy(c, v) { c.handY[0] += v; c.handY[1] += v; } function hz(c, v) { c.handZ[0] += v; c.handZ[1] += v; }
    Troll3D.arm('give', { p: [40, 198, -8, 8, 22, -6], z: [0.1, { s: 0.2 }, { s: 0.52 }] });      // both hands forward, at the chest
    Troll3D.arm('high', { p: [46, 184, -20, -20, -4, -62], z: [0, { s: 0.1 }, { s: 0.3 }] });       // the hands over the head, a little to the front
    Troll3D.arm('eye', { p: [42, 190, -14, -6, 14, -34], z: [0.1, { s: 0.14 }, { s: 0.3 }] });      // the hands before the eyes (a telescope)
    A('hammer', 1.7, function (c, u) { var e = win(u, 0, 1, 0.12), s = S(u * 6 * PI), up = mx(0, s), dn = mx(0, -s); both(c, 'carry', e); hy(c, (0.3 * up - 0.1 * dn) * e); hz(c, 0.1 * dn * e); c.coreRx += (0.2 * dn - 0.06 * up + 0.08) * e; c.sq -= 0.02 * dn * e; c.hairRx += 0.08 * s * e; });
    A('saw', 2.2, function (c, u) { var e = win(u, 0, 1, 0.12), s = S(u * 10 * PI); both(c, 'carry', e); hz(c, 0.2 * s * e); hy(c, -0.1 * e); c.coreRx += 0.3 * e; c.bodyRy += 0.1 * s * e; c.rootZ += 0.03 * s * e; c.pig += 0.2 * s * e; c.hairRx += 0.05 * s * e; });
    A('chop', 2.0, function (c, u) { var h = (u * 2) % 1, e = win(u, 0, 1, 0.1), up = win(h, 0.05, 0.62, 0.22), dn = win(h, 0.6, 1.0, 0.1); both(c, 'high', up * e); if (up < 0.5) both(c, 'carry', e); c.coreRx += (-0.2 * up + 0.5 * dn) * e; c.sq += (0.04 * up - 0.05 * dn) * e; hy(c, -0.28 * dn * e); hz(c, 0.16 * dn * e); c.rootY += 0.05 * up * e; c.hairRx += (0.12 * up - 0.2 * dn) * e; c.pig += 0.4 * dn * e; });
    A('water', 2.4, function (c, u) { var e = win(u, 0, 1, 0.16); both(c, 'give', e); c.coreRx += 0.26 * e; c.coreRz += 0.14 * e; hy(c, -0.06 * e); c.handY[1] += 0.1 * e; c.bodyRy += 0.12 * S(u * 4 * PI) * e; c.mood = 'proud'; c.moodW = e * 0.6; });
    A('wipe', 1.3, function (c, u) { var e = win(u, 0, 1, 0.16); c.aR = 'head'; c.aRw = e; c.handX[1] += 0.12 * S(u * 4 * PI) * e; c.bodyRz -= 0.05 * e; c.coreRx -= 0.06 * e; c.lid += 0.4 * e; c.sq -= 0.02 * e; });
    A('sweep', 2.6, function (c, u) { var e = win(u, 0, 1, 0.12), s = S(u * 6 * PI); both(c, 'carry', e); c.handX[0] += 0.24 * s * e; c.handX[1] += 0.24 * s * e; hy(c, -0.12 * e); c.coreRx += 0.2 * e; c.bodyRy += 0.22 * s * e; c.rootX += 0.05 * s * e; c.hairRz += 0.08 * s * e; });
    A('knead', 2.2, function (c, u) { var e = win(u, 0, 1, 0.12), s = S(u * 8 * PI); both(c, 'give', e); c.handY[0] -= (0.16 + 0.12 * mx(0, s)) * e; c.handY[1] -= (0.16 + 0.12 * mx(0, -s)) * e; c.coreRx += 0.26 * e; c.coreRz += 0.04 * s * e; c.sq -= 0.015 * Math.abs(s) * e; });
    A('read', 3.2, function (c, u) { var e = win(u, 0, 1, 0.1); both(c, 'carry', e); hy(c, 0.12 * e); c.bodyRx += 0.16 * e; c.faceY -= 0.02 * e; c.eyeY -= 0.3 * e; c.eyeX += 0.4 * S(u * 6 * PI) * e; c.coreRz += 0.03 * S(u * 2 * PI) * e; });
    A('write', 2.6, function (c, u) { var e = win(u, 0, 1, 0.12); c.aR = 'wave'; c.aRw = e; c.handX[1] += (0.2 * (u - 0.5) + 0.05 * S(u * 16 * PI)) * e; c.handY[1] += (0.06 * S(u * 12 * PI) - 0.1) * e; c.handZ[1] += 0.22 * e; c.coreRx -= 0.05 * e; c.bodyRz += 0.03 * S(u * 4 * PI) * e; });
    A('salute', 1.5, function (c, u) { var e = win(u, 0, 1, 0.14); c.aR = 'head'; c.aRw = e; c.sq += 0.035 * e; c.coreRx -= 0.07 * e; c.rootY += 0.02 * e; c.mood = 'proud'; c.moodW = e; });
    A('give', 1.3, function (c, u) { var e = win(u, 0, 1, 0.25); both(c, 'give', e); hz(c, 0.12 * e); c.coreRx += 0.14 * e; c.sq -= 0.015 * e; });
    A('weigh', 2.2, function (c, u) { var e = win(u, 0, 1, 0.12), s = S(u * 4 * PI); both(c, 'out', e); c.handY[0] += 0.16 * s * e; c.handY[1] -= 0.16 * s * e; c.coreRz += 0.09 * s * e; c.eyeX += 0.5 * s * e; });
    A('twist', 2.0, function (c, u) { var e = win(u, 0, 1, 0.12), s = S(u * 8 * PI); both(c, 'carry', e); hy(c, 0.1 * e); hz(c, 0.12 * e); c.handY[0] += 0.09 * s * e; c.handY[1] -= 0.09 * s * e; c.bodyRz += 0.1 * s * e; c.coreRx += 0.12 * e; });
    A('pull', 1.8, function (c, u, at, w) { var dn = win(u, 0.02, 0.62, 0.2), pop = win(u, 0.6, 1, 0.12), tug = S(u * 14 * PI) * dn; c.coreRx += 0.5 * dn - 0.16 * pop; c.bodyY -= 0.1 * dn; hy(c, -0.3 * dn + 0.1 * pop); hz(c, 0.12 * dn); both(c, 'carry', win(u, 0, 1.2, 0.15)); c.rootY += (0.02 * tug + 0.14 * pop) * w; c.sq += 0.05 * pop - 0.04 * dn; c.hairRx += 0.1 * tug; if (pop > 0.3) { c.mood = 'surprised'; c.moodW = pop; } });
    A('five', 1.1, function (c, u, at, w) { var e = win(u, 0, 1, 0.2), hit = win(u, 0.4, 0.62, 0.1); c.aR = 'high'; c.aRw = e; c.handZ[1] += 0.22 * hit; c.rootY += 0.08 * hit * w; c.coreRx += 0.08 * hit; c.sq += 0.03 * hit; c.mood = 'cheer'; c.moodW = e; });
    A('talk', 2.2, function (c, u) { var e = win(u, 0, 1, 0.12), s = S(u * 8 * PI); c.aR = u < 0.5 ? 'out' : 'hips'; c.aRw = e * Math.abs(S(u * 2 * PI)); c.bodyRz += 0.035 * s * e; c.sq += 0.012 * s * e; c.faceY += 0.012 * s * e; c.hairRz += 0.03 * s * e; c.mood = 'wave'; c.moodW = e * 0.8; });
    A('clap', 1.5, function (c, u, at, w) { var e = win(u, 0, 1, 0.12), s = Math.abs(S(u * 8 * PI)); both(c, 'give', e); c.handX[0] += 0.1 * s * e; c.handX[1] -= 0.1 * s * e; hy(c, 0.14 * e); c.rootY += 0.03 * s * e * w; c.mood = 'cheer'; c.moodW = e; });
    A('splash', 1.3, function (c, u, at, w) { var e = win(u, 0, 1, 0.12), j = win(u, 0.15, 0.7, 0.2), land = win(u, 0.66, 1, 0.1); both(c, 'out', e); hy(c, 0.2 * j - 0.1 * land); c.rootY += 0.3 * j * w; c.sq += 0.07 * j - 0.09 * land; c.legRx[0] += 0.3 * j; c.legRx[1] += 0.3 * j; c.hairS += 0.1 * j; c.pig += 0.4 * j; c.mood = 'cheer'; c.moodW = e; });
    A('throw', 1.0, function (c, u, at, w) { var back = win(u, 0, 0.5, 0.2), go = win(u, 0.42, 1, 0.14); c.aR = 'high'; c.aRw = mx(back, go); c.handZ[1] += -0.14 * back + 0.3 * go; c.coreRx += -0.12 * back + 0.2 * go; c.bodyRy += 0.25 * back - 0.2 * go; c.rootY += 0.05 * go * w; });
    A('catch', 0.9, function (c, u, at, w) { var e = win(u, 0, 1, 0.2); both(c, 'high', e * win(u, 0, 0.6, 0.2)); if (u > 0.45) both(c, 'give', e); c.rootY += 0.1 * win(u, 0.1, 0.55, 0.15) * w; c.sq += 0.03 * e; c.mood = 'cheer'; c.moodW = e; });
    A('tug', 1.0, function (c, u) { var e = win(u, 0, 1, 0.14), s = S(u * 6 * PI); both(c, 'carry', e); hy(c, (0.16 + 0.07 * s) * e); c.coreRx -= 0.12 * e; c.bodyRz += 0.03 * s * e; c.mood = 'surprised'; c.moodW = e * 0.7; });
    A('sway', 3.0, function (c, u) { var e = win(u, 0, 1, 0.12), s = S(u * 6 * PI); c.coreRz += 0.09 * s * e; c.hairRz -= 0.1 * S(u * 6 * PI - 0.8) * e; c.sq += 0.012 * S(u * 12 * PI) * e; c.pig += 0.2 * s * e; c.mood = 'dance'; c.moodW = e * 0.8; });
    A('spy', 3.2, function (c, u) { var e = win(u, 0, 1, 0.1); both(c, 'eye', e); c.bodyRy += 0.6 * S(u * 2 * PI) * e; c.coreRx -= 0.06 * e; c.lid += 0.2 * e; });
    A('hang', 2.0, function (c, u, at, w) { var e = win(u, 0, 1, 0.14), r = win(u, 0.25, 0.8, 0.2); both(c, 'high', e * r); if (r < 0.5) both(c, 'carry', e); c.sq += 0.04 * r; c.rootY += 0.05 * r * w; c.coreRx -= 0.06 * r; });
    A('march', 1.2, function (c, u) { var e = win(u, 0, 1, 0.1), s = S(u * 4 * PI); c.sq += 0.02 * e; c.coreRx -= 0.05 * e; c.handY[0] += 0.14 * mx(0, s) * e; c.legY[0] += 0.14 * mx(0, s) * e; c.legY[1] += 0.14 * mx(0, -s) * e; c.legRx[0] += 0.3 * mx(0, s) * e; c.legRx[1] += 0.3 * mx(0, -s) * e; });
    A('stretch', 1.8, function (c, u, at, w) { var e = win(u, 0, 1, 0.2); both(c, 'high', e); c.sq += 0.06 * e; c.rootY += 0.04 * e * w; c.coreRx -= 0.1 * e; c.lid += 0.5 * e; c.hairS += 0.05 * e; c.mood = 'stretch'; c.moodW = e; });
    // -- the things --
    P('axe', function (a) { a.add(rod(0.045, 0.75, 6), TR(0.05, 0.36, 0.04), '#a8694b', NA); a.add(rb(0.34, 0.26, 0.07, 0.03), TR(0.2, 0.68, 0.04), '#c5cbdc', NA); a.add(rb(0.1, 0.3, 0.09, 0.03), TR(0.05, 0.68, 0.04), '#8a8a99', NA); });
    P('saw', function (a) { a.add(rb(0.9, 0.2, 0.03, 0.01), TR(0.1, 0.1, 0.3, 0, 1, 1, 1, 0, 0, 0), '#d5dae8', NA); a.add(rb(0.2, 0.3, 0.07, 0.04), TR(-0.4, 0.14, 0.3), '#ff9f1c', NA); });
    P('broom', function (a) { a.add(rod(0.04, 1.3, 6), TR(0, 0.35, 0.1, 0, 1, 1, 1, 0.2), '#a8694b', NA); a.add(rb(0.44, 0.3, 0.14, 0.05), TR(0, -0.38, 0.25), '#ffc83d', NA); a.add(rb(0.46, 0.06, 0.16, 0.02), TR(0, -0.22, 0.22), '#ff5a4f', NA); });
    P('dough', function (a) { a.add(rb(0.6, 0.05, 0.44, 0.02), TR(0, 0.02, 0.06), '#c98a5a', NA); a.add(sp(0.24, 12, 8), TR(0, 0.14, 0.06, 0, 1.1, 0.6, 0.9), '#fff0d2', NA); });
    P('carrot', function (a) { a.add(Toy.lathe([[0, 0], [0.05, 0.02], [0.13, 0.5], [0, 0.56]], 8), TR(0, 0.05, 0.05), '#ff8a3d', NA); [-1, 0, 1].forEach(function (k) { a.add(sp(0.09, 6, 5), TR(k * 0.08, 0.7, 0.05, 0, 0.7, 1.7, 0.7), '#44c767', NA); }); });
    P('fishrod', function (a) { a.add(rod(0.03, 1.7, 5), TR(0, 0.6, 0.5, 0, 1, 1, 1, 0.7), '#a8694b', NA); a.add(rod(0.008, 1.2, 4), TR(0, 0.72, 1.06), '#ffffff', NA); a.add(sp(0.07, 8, 6), TR(0, 0.12, 1.06), '#ff5a4f', NA); });
    P('fish', function (a) { a.add(sp(0.22, 10, 8), TR(0, 0.2, 0.06, 0, 1.5, 0.8, 0.5), '#57c1ff', NA); a.add(Toy.tri([[0, 0], [0.22, 0.16], [0.22, -0.16]], 0.04), TR(0.3, 0.2, 0.06), '#3d8bff', NA); a.add(sp(0.035, 6, 5), TR(-0.18, 0.25, 0.17), '#2a2140', NA); });
    P('lantern', function (a) { a.add(rod(0.025, 0.3, 5), TR(0, 0.52, 0.1), '#5b4a6e', NA); a.add(rb(0.26, 0.05, 0.26, 0.02), TR(0, 0.36, 0.1), '#5b4a6e', NA); a.add(sp(0.15, 10, 8), TR(0, 0.2, 0.1, 0, 1, 1.15, 1), '#ffe45c', { noAO: 1, g: 1 }); a.add(rb(0.24, 0.05, 0.24, 0.02), TR(0, 0.03, 0.1), '#5b4a6e', NA); });
    P('wrench', function (a) { a.add(rb(0.12, 0.7, 0.06, 0.03), TR(0.05, 0.36, 0.06, 0, 1, 1, 1, 0, 0, -0.2), '#b9c2d8', NA); a.add(new THREE.TorusGeometry(0.13, 0.05, 6, 12, PI * 1.5), TR(0.12, 0.76, 0.06, 0, 1, 1, 1, 0, 0, 0.6), '#8a8a99', NA); });
    P('flour', function (a) { a.add(sp(0.3, 12, 8), TR(0, 0.14, 0.04, 0, 1.05, 0.95, 0.85), '#ffffff', NA); a.add(sp(0.1, 8, 6), TR(0, 0.44, 0.04, 0, 1.2, 0.7, 1.2), '#f1eef7', NA); a.add(rb(0.3, 0.1, 0.03, 0.01), TR(0, 0.16, 0.3), '#ffc83d', NA); });
    P('books', function (a) { ['#ff5a4f', '#ffc83d', '#4aa8ff'].forEach(function (col, i) { a.add(rb(0.5 - i * 0.04, 0.11, 0.38, 0.03), TR(i * 0.02, 0.04 + i * 0.12, 0.05, i * 0.15), col, NA); }); });
    P('cloth', function (a) { a.add(rb(0.62, 0.3, 0.3, 0.1), TR(0, 0.12, 0.06), '#57c1ff', NA); a.add(rb(0.4, 0.12, 0.26, 0.05), TR(0.04, 0.3, 0.06, 0.2), '#ff8ac0', NA); });
    P('ticket', function (a) { a.add(rb(0.4, 0.22, 0.03, 0.01), TR(0, 0.2, 0.1), '#ffd23f', NA); a.add(sp(0.05, 6, 5), TR(0, 0.2, 0.13, 0, 1, 1, 0.3), '#ff5a4f', NA); });
    P('ball', function (a) { a.add(sp(0.26, 12, 10), TR(0, 0.2, 0.08), '#ff5a8a', NA); a.add(new THREE.TorusGeometry(0.262, 0.03, 5, 16), TR(0, 0.2, 0.08, 0, 1, 1, 1, PI / 2), '#ffffff', NA); });
  }
  // the pictures of the bubbles over a head (no words): drawn once on one sheet, 4 x 4
  var BUB = ['heart', 'note', 'star', 'sun', 'loaf', 'fish', 'flower', 'drop', 'n3', 'n2', 'n1', 'hi', 'carrot', 'ball', 'fire', 'apple'];
  function bubSheet(c, s) { var q = s / 4;
    BUB.forEach(function (k, i) { var x = (i % 4) * q + q / 2, y = Math.floor(i / 4) * q + q / 2, r = q * 0.44; c.save(); c.translate(x, y);
      c.fillStyle = '#ffffff'; c.strokeStyle = '#3b2a55'; c.lineWidth = q * 0.045; c.beginPath(); c.arc(0, -q * 0.03, r, 0, 7); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-q * 0.1, r * 0.82); c.lineTo(0, r * 1.12); c.lineTo(q * 0.1, r * 0.82); c.fill();
      c.translate(0, -q * 0.03); var u = q * 0.25; c.lineJoin = c.lineCap = 'round';
      function ball(col, rr, bx, by) { c.fillStyle = col; c.beginPath(); c.arc(bx || 0, by || 0, rr, 0, 7); c.fill(); }
      if (k === 'heart') { c.fillStyle = '#ff4f7a'; c.beginPath(); c.moveTo(0, u * 0.95); c.bezierCurveTo(-u * 1.6, -u * 0.2, -u * 0.7, -u * 1.2, 0, -u * 0.35); c.bezierCurveTo(u * 0.7, -u * 1.2, u * 1.6, -u * 0.2, 0, u * 0.95); c.fill(); }
      else if (k === 'note') { c.fillStyle = c.strokeStyle = '#7b4fe0'; c.lineWidth = u * 0.22; ball('#7b4fe0', u * 0.34, -u * 0.5, u * 0.6); ball('#7b4fe0', u * 0.34, u * 0.5, u * 0.4); c.beginPath(); c.moveTo(-u * 0.2, u * 0.6); c.lineTo(-u * 0.2, -u * 0.8); c.lineTo(u * 0.8, -u); c.lineTo(u * 0.8, u * 0.4); c.stroke(); }
      else if (k === 'star') { c.fillStyle = '#ffc83d'; c.beginPath(); for (var n = 0; n < 10; n++) { var an = -PI / 2 + n * PI / 5, rr = n % 2 ? u * 0.5 : u * 1.15; c.lineTo(Math.cos(an) * rr, Math.sin(an) * rr); } c.fill(); }
      else if (k === 'sun') { c.strokeStyle = '#ffb020'; c.lineWidth = u * 0.2; for (var m = 0; m < 8; m++) { c.beginPath(); c.moveTo(Math.cos(m * PI / 4) * u * 0.8, Math.sin(m * PI / 4) * u * 0.8); c.lineTo(Math.cos(m * PI / 4) * u * 1.2, Math.sin(m * PI / 4) * u * 1.2); c.stroke(); } ball('#ffd23f', u * 0.62); }
      else if (k === 'loaf') { c.fillStyle = '#e2a04e'; c.beginPath(); c.ellipse(0, u * 0.1, u * 1.15, u * 0.7, 0, 0, 7); c.fill(); c.strokeStyle = '#b9753a'; c.lineWidth = u * 0.16; [-0.5, 0, 0.5].forEach(function (d) { c.beginPath(); c.moveTo(d * u - u * 0.15, -u * 0.3); c.lineTo(d * u + u * 0.15, u * 0.15); c.stroke(); }); }
      else if (k === 'fish') { c.fillStyle = '#3d9bff'; c.beginPath(); c.ellipse(-u * 0.15, 0, u * 0.9, u * 0.55, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(u * 0.6, 0); c.lineTo(u * 1.2, -u * 0.55); c.lineTo(u * 1.2, u * 0.55); c.fill(); ball('#ffffff', u * 0.16, -u * 0.6, -u * 0.12); ball('#2a2140', u * 0.08, -u * 0.6, -u * 0.12); }
      else if (k === 'flower') { for (var f = 0; f < 6; f++) ball('#ff8ac0', u * 0.42, Math.cos(f * PI / 3) * u * 0.62, Math.sin(f * PI / 3) * u * 0.62); ball('#ffd23f', u * 0.4); }
      else if (k === 'drop') { c.fillStyle = '#3fb6ff'; c.beginPath(); c.moveTo(0, -u * 1.1); c.bezierCurveTo(u * 1.2, u * 0.2, u * 0.7, u * 1.05, 0, u * 1.05); c.bezierCurveTo(-u * 0.7, u * 1.05, -u * 1.2, u * 0.2, 0, -u * 1.1); c.fill(); }
      else if (k === 'n3' || k === 'n2' || k === 'n1') { c.fillStyle = '#ff5a4f'; c.font = '900 ' + Math.round(u * 2.6) + 'px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(k.charAt(1), 0, u * 0.12); }
      else if (k === 'hi') { c.fillStyle = '#ffc56b'; c.beginPath(); c.ellipse(0, u * 0.35, u * 0.62, u * 0.7, 0, 0, 7); c.fill(); [-0.45, -0.15, 0.15, 0.45].forEach(function (d, n) { c.beginPath(); c.ellipse(d * u, -u * (n === 1 || n === 2 ? 0.62 : 0.45), u * 0.16, u * 0.5, d * 0.5, 0, 7); c.fill(); }); c.beginPath(); c.ellipse(-u * 0.75, u * 0.3, u * 0.16, u * 0.42, -0.9, 0, 7); c.fill(); }
      else if (k === 'carrot') { c.fillStyle = '#ff8a3d'; c.beginPath(); c.moveTo(-u * 0.45, -u * 0.5); c.lineTo(u * 0.45, -u * 0.5); c.lineTo(0, u * 1.15); c.fill(); c.fillStyle = '#44c767'; [-0.35, 0, 0.35].forEach(function (d) { c.beginPath(); c.ellipse(d * u, -u * 0.85, u * 0.16, u * 0.42, d, 0, 7); c.fill(); }); }
      else if (k === 'ball') { ball('#ff5a8a', u); c.strokeStyle = '#ffffff'; c.lineWidth = u * 0.2; c.beginPath(); c.arc(0, 0, u * 0.98, -0.5, 0.9); c.stroke(); }
      else if (k === 'fire') { c.fillStyle = '#ff8a3d'; c.beginPath(); c.moveTo(0, -u * 1.15); c.bezierCurveTo(u * 1.2, 0, u * 0.8, u * 1.05, 0, u * 1.05); c.bezierCurveTo(-u * 0.8, u * 1.05, -u * 1.2, 0, 0, -u * 1.15); c.fill(); c.fillStyle = '#ffd23f'; c.beginPath(); c.moveTo(0, -u * 0.3); c.bezierCurveTo(u * 0.6, u * 0.3, u * 0.4, u * 0.9, 0, u * 0.9); c.bezierCurveTo(-u * 0.4, u * 0.9, -u * 0.6, u * 0.3, 0, -u * 0.3); c.fill(); }
      else { ball('#ff5a4f', u * 0.9, 0, u * 0.15); c.strokeStyle = '#8a5a3c'; c.lineWidth = u * 0.16; c.beginPath(); c.moveTo(0, -u * 0.6); c.lineTo(u * 0.15, -u * 1.1); c.stroke(); c.fillStyle = '#44c767'; c.beginPath(); c.ellipse(u * 0.5, -u * 0.95, u * 0.36, u * 0.18, -0.5, 0, 7); c.fill(); }
      c.restore(); }); }
  // ---------- the workplaces: rounded toy shapes. m(a) fills the still part and returns { h, spin: [{ f(acc), p: [x, y, z], w: speed }], lit: [[x, y, z, size]] } ----------
  function fence(a, x0, z0, x1, z1) { var n = Math.max(1, Math.round(Math.hypot(x1 - x0, z1 - z0) / 0.5)), i; for (i = 0; i <= n; i++) a.add(Toy.rbox(0.1, 0.55, 0.1, 0.03), TR(x0 + (x1 - x0) * i / n, 0.27, z0 + (z1 - z0) * i / n), C.cream); a.add(Toy.rbox(Math.hypot(x1 - x0, z1 - z0) + 0.1, 0.08, 0.07, 0.02), TR((x0 + x1) / 2, 0.4, (z0 + z1) / 2, -Math.atan2(z1 - z0, x1 - x0)), C.cream, NA); }
  function crate(a, x, z, s, cols) { a.add(Toy.rbox(0.6 * s, 0.34 * s, 0.46 * s, 0.05), TR(x, 0.17 * s, z, 0.2), '#d9a066'); cols.forEach(function (c, i) { a.add(Toy.sph(0.11 * s, 8, 6), TR(x - 0.16 * s + (i % 3) * 0.16 * s, 0.38 * s, z - 0.08 * s + (i > 2 ? 0.16 * s : 0)), c, NA); }); }
  function flagOn(a, x, y, z, col) { a.add(Toy.rod(0.025, 0.5, 5), TR(x, y + 0.25, z), '#8a8a99', NA); a.add(Toy.tri([[0, 0], [0.4, 0.11], [0, 0.22]], 0.03), TR(x, y + 0.28, z), col, { noAO: 1, sway: { y0: y, h: 1, amp: 0.03, ph: x } }); }
  var MAKE = {
    camp: function (a) { Toy.BUILD.tent(a); a.add(Toy.rod(0.14, 1.3, 8), TR(2.3, 0.16, 1.9, 0.5, 1, 1, 1, 0, PI / 2), '#a8694b'); a.add(Toy.rod(0.1, 0.5, 6), TR(-1.6, 0.1, 1.2, 0.3, 1, 1, 1, 0, PI / 2), '#8a5a3c'); a.add(Toy.rod(0.1, 0.5, 6), TR(-1.62, 0.1, 1.42, 0.2, 1, 1, 1, 0, PI / 2), '#a8694b'); a.add(Toy.rod(0.1, 0.5, 6), TR(-1.6, 0.27, 1.3, 0.25, 1, 1, 1, 0, PI / 2), '#b9805c', NA); flagOn(a, 0, 1.45, 0, '#ffd23f');
      return { h: 1.9, lit: [[1.45, 0.45, 0.9, 2.4]] }; },
    garden: function (a) { var r, k;
      for (r = -1; r <= 1; r++) { a.add(Toy.rbox(0.62, 0.2, 1.9, 0.08), TR(r * 0.8, 0.1, 0), '#9b6a4a'); for (k = 0; k < 5; k++) { a.add(Toy.sph(0.17, 8, 6), TR(r * 0.8, 0.27, -0.75 + k * 0.38, 0, 1, 0.9, 1), r === 0 ? '#ff8a3d' : r < 0 ? C.leaf : '#e2483f', NA); a.add(Toy.sph(0.09, 6, 5), TR(r * 0.8, 0.43, -0.75 + k * 0.38, 0, 1.3, 0.6, 1.3), C.leaf3, NA); } }
      fence(a, -1.5, -1.25, 1.5, -1.25); fence(a, -1.5, -1.25, -1.5, 0.2); fence(a, 1.5, -1.25, 1.5, 0.2);
      a.add(Toy.rod(0.05, 1.5, 6), TR(1.95, 0.8, -0.7), '#3fae55'); a.add(Toy.sph(0.21, 10, 8), TR(1.95, 1.62, -0.7), '#8a5a3c', NA); for (k = 0; k < 8; k++) a.add(Toy.sph(0.15, 7, 5), TR(1.95 + Math.cos(k * PI / 4) * 0.31, 1.62 + Math.sin(k * PI / 4) * 0.31, -0.72, 0, 1, 1, 0.5), C.gold, NA);
      a.add(Toy.lathe([[0, 0], [0.26, 0], [0.32, 0.36], [0.26, 0.42], [0, 0.4]], 12), TR(-1.9, 0, 0.6), '#4aa8ff'); a.add(Toy.rcyl(0.25, 0.03, 0.01, 12), TR(-1.9, 0.36, 0.6), '#8fdcff', NA);
      a.add(Toy.rod(0.05, 1.2, 6), TR(-2.0, 0.6, -0.9), '#a8694b'); a.add(Toy.rod(0.045, 0.9, 6), TR(-2.0, 0.95, -0.9, 0, 1, 1, 1, 0, PI / 2), '#a8694b', NA); a.add(Toy.sph(0.2, 10, 8), TR(-2.0, 1.36, -0.9), '#ffe0a8', NA); a.add(Toy.lathe([[0, 0], [0.34, 0], [0.3, 0.05], [0.12, 0.28], [0, 0.3]], 10), TR(-2.0, 1.48, -0.9), '#e0a03c', NA); a.add(Toy.rbox(0.5, 0.5, 0.16, 0.06), TR(-2.0, 0.86, -0.9), '#ff5a4f', NA);
      return { h: 1.9, lit: [] }; },
    bakery: function (a) { Toy.BUILD.house3(a); a.add(Toy.sph(0.5, 14, 10), TR(0, 2.25, 0.75, 0, 1.5, 0.75, 0.8), '#e2a04e', NA); for (var k = -1; k <= 1; k++) a.add(Toy.rbox(0.1, 0.34, 0.2, 0.04), TR(k * 0.36, 2.5, 0.95, 0, 1, 1, 1, 0, 0.4), '#b9753a', NA);
      for (k = -2; k <= 2; k++) a.add(Toy.rbox(0.42, 0.08, 0.7, 0.03), TR(k * 0.42, 1.12, 1.05, 0, 1, 1, 1, 0.35), k % 2 ? '#ffffff' : '#ff5a8a', NA);
      a.add(Toy.rbox(0.3, 0.9, 0.3, 0.06), TR(-0.6, 2.1, -0.4), C.wall2, NA); [[0, 0.22], [0.1, 0.3], [-0.05, 0.36]].forEach(function (p, i) { a.add(Toy.sph(p[1], 10, 8), TR(-0.6 + p[0] + i * 0.12, 2.8 + i * 0.42, -0.4), '#ffffff', { noAO: 1, g: 0.4, sway: { y0: 2.5, h: 2, amp: 0.1, ph: i } }); });
      a.add(Toy.rbox(1.3, 0.1, 0.7, 0.04), TR(1.9, 0.62, 1.5, -0.3), '#d9a066'); [-1, 1].forEach(function (s) { a.add(Toy.rbox(0.1, 0.6, 0.6, 0.03), TR(1.9 + s * 0.5, 0.3, 1.5 + s * 0.15, -0.3), '#a8694b'); }); [-0.35, 0.05, 0.42].forEach(function (x, i) { a.add(Toy.sph(0.2, 10, 8), TR(1.9 + x, 0.78, 1.5 + x * 0.3, i, 1.35, 0.7, 0.8), i === 1 ? '#f0b866' : '#e2a04e', NA); });
      a.add(Toy.rbox(1.0, 0.4, 0.9, 0.08), TR(-2.1, 0.2, 1.3), '#b9a7a0'); a.add(Toy.sph(0.52, 14, 10), TR(-2.1, 0.42, 1.3, 0, 1, 1.15, 0.9), '#d9825a', NA); a.add(Toy.rbox(0.44, 0.34, 0.1, 0.04), TR(-2.1, 0.62, 1.74), '#3a2a33', NA); a.add(Toy.rbox(0.3, 0.16, 0.06, 0.02), TR(-2.1, 0.55, 1.78), '#ff9f1c', NA); a.add(Toy.rbox(0.2, 0.6, 0.2, 0.04), TR(-2.1, 1.2, 1.05), '#8a6a5e', NA);
      return { h: 2.75, lit: [[0.51, 0.62, 0.85, 1.5], [-0.51, 0.62, 0.85, 1.5], [-2.1, 0.6, 1.85, 1.1]] }; },
    fountain: function (a) { a.add(Toy.rcyl(1.9, 0.12, 0.05, 30), null, '#e4e0f0'); Toy.BUILD.fountain(a); [[-1.5, 1.2, 0.9], [1.5, 1.2, -0.9]].forEach(function (b) { a.add(Toy.rbox(0.95, 0.1, 0.34, 0.04), TR(b[0], 0.42, b[1], b[2]), '#c98a5a', NA); a.add(Toy.rbox(0.12, 0.34, 0.3, 0.03), TR(b[0] - 0.3 * Math.cos(b[2]), 0.27, b[1] + 0.3 * Math.sin(b[2]), b[2]), '#8a8a99'); a.add(Toy.rbox(0.12, 0.34, 0.3, 0.03), TR(b[0] + 0.3 * Math.cos(b[2]), 0.27, b[1] - 0.3 * Math.sin(b[2]), b[2]), '#8a8a99'); });
      return { h: 1.9, lit: [[0, 1.3, 0, 2.2]] }; },
    workshop: function (a) { Toy.BUILD.house2(a); a.add(Toy.rbox(1.0, 0.5, 0.5, 0.08), TR(1.7, 0.25, 1.0), '#a8694b'); a.add(Toy.rbox(0.72, 0.16, 0.34, 0.05), TR(1.7, 0.6, 1.0), '#8a8a99', NA);
      [0, 1, 2].forEach(function (i) { a.add(Toy.rbox(1.5, 0.09, 0.24, 0.03), TR(-1.75, 0.06 + i * 0.1, 1.2 + (i % 2) * 0.05, 0.25 + i * 0.07), i % 2 ? '#c98a5a' : '#d9a066'); });
      [-1, 1].forEach(function (s) { a.add(Toy.rod(0.045, 0.8, 6), TR(-0.3 + s * 0.35, 0.36, 1.75, 0, 1, 1, 1, 0.35), '#a8694b'); a.add(Toy.rod(0.045, 0.8, 6), TR(-0.3 + s * 0.35, 0.36, 1.95, 0, 1, 1, 1, -0.35), '#a8694b'); }); a.add(Toy.rbox(1.0, 0.1, 0.2, 0.03), TR(-0.3, 0.72, 1.85), '#d9a066', NA);
      [[-0.5, -0.4], [0.5, -0.4], [-0.5, 0.4], [0.5, 0.4]].forEach(function (q) { a.add(Toy.rbox(0.1, 1.1, 0.1, 0.02), TR(2.9 + q[0], 0.55, 1.9 + q[1]), '#d9a066'); }); [-0.4, 0.4].forEach(function (z) { a.add(Toy.rbox(1.2, 0.1, 0.1, 0.02), TR(2.9, 1.12, 1.9 + z), '#c98a5a', NA); }); [-0.5, 0.5].forEach(function (x) { a.add(Toy.rbox(0.1, 0.1, 0.9, 0.02), TR(2.9 + x, 1.12, 1.9), '#c98a5a', NA); a.add(Toy.rbox(0.08, 0.7, 0.08, 0.02), TR(2.9 + x, 1.38, 1.68, 0, 1, 1, 1, 0.75), '#d9a066', NA); a.add(Toy.rbox(0.08, 0.7, 0.08, 0.02), TR(2.9 + x, 1.38, 2.12, 0, 1, 1, 1, -0.75), '#d9a066', NA); }); a.add(Toy.rbox(1.2, 0.08, 0.08, 0.02), TR(2.9, 1.62, 1.9), '#c98a5a', NA);
      return { h: 2.6, lit: [[0.42, 0.62, 0.8, 1.5]], spin: [{ p: [0.2, 2.05, 0.82], w: 0.5, f: function (g) { g.add(new THREE.TorusGeometry(0.42, 0.13, 8, 20), null, '#ffc83d', NA); for (var k = 0; k < 8; k++) g.add(Toy.rbox(0.16, 0.2, 0.16, 0.04), TR(Math.cos(k * PI / 4) * 0.58, Math.sin(k * PI / 4) * 0.58, 0, 0, 1, 1, 1, 0, k * PI / 4), '#f0a400', NA); g.add(Toy.sph(0.12, 8, 6), null, '#8a8a99', NA); } }] }; },
    school: function (a) { Toy.BUILD.school(a); a.add(Toy.rbox(1.1, 0.8, 0.08, 0.04), TR(-1.9, 1.0, 1.6, 0.5), '#2f7d5c', NA); a.add(Toy.rbox(1.2, 0.07, 0.1, 0.02), TR(-1.9, 0.6, 1.6, 0.5), '#a8694b', NA); [-1, 1].forEach(function (s) { a.add(Toy.rod(0.04, 1.3, 6), TR(-1.9 + s * 0.44, 0.65, 1.6 + s * -0.24, 0, 1, 1, 1, 0.12), '#a8694b'); });
      [[0.3, 0.22], [0, 0.0], [-0.25, -0.2]].forEach(function (l) { a.add(Toy.rbox(0.5, 0.045, 0.02, 0.01), TR(-1.88 + l[0] * 0.2, 1.0 + l[1], 1.65, 0.5), '#ffffff', NA); });
      return { h: 2.9, lit: [[-0.94, 0.96, 0.8, 1.3], [0.94, 0.96, 0.8, 1.3], [0, 1.95, 0.9, 1.2]] }; },
    market: function (a) { var k; [-1, 1].forEach(function (s) { a.add(Toy.rod(0.05, 1.7, 6), TR(s * 1.2, 0.9, 0.55), C.cream); a.add(Toy.rod(0.05, 2.0, 6), TR(s * 1.2, 1.05, -0.55), C.cream); });
      for (k = -3; k <= 3; k++) { a.add(Toy.rbox(0.38, 0.09, 1.6, 0.04), TR(k * 0.38, 1.98, 0, 0, 1, 1, 1, 0.28), k % 2 ? '#ffffff' : '#ff5a4f', NA); a.add(Toy.sph(0.19, 8, 6), TR(k * 0.38, 1.72, 0.78, 0, 1, 0.8, 0.4), k % 2 ? '#ffffff' : '#ff5a4f', NA); }
      a.add(Toy.rbox(2.5, 0.72, 0.85, 0.1), TR(0, 0.36, 0.2), '#f6c48f'); a.add(Toy.rbox(2.6, 0.08, 0.95, 0.03), TR(0, 0.74, 0.2), '#d9a066', NA);
      ['#ff5a4f', '#ffc83d', '#4cd964', '#ff8a3d', '#b061ff'].forEach(function (col, n) { for (k = 0; k < 4; k++) a.add(Toy.sph(0.14, 8, 6), TR(-0.98 + n * 0.49 + (k % 2) * 0.13, 0.9 + (k > 2 ? 0.14 : 0), 0.18 + (k > 1 ? 0.13 : 0) - (k > 2 ? 0.06 : 0)), col, NA); });
      crate(a, 1.9, 1.0, 1, ['#ff5a4f', '#ff5a4f', '#ffc83d', '#4cd964', '#ff8a3d']); crate(a, -1.9, 0.9, 0.9, ['#b061ff', '#4cd964', '#ffc83d', '#ff5a4f']); a.add(Toy.rcyl(0.3, 0.6, 0.06, 12), TR(-1.7, 0, -0.4), '#a8694b');
      return { h: 2.4, lit: [[0, 1.4, 0.5, 2.2]] }; },
    mill: function (a) { a.add(Toy.lathe([[0, 0], [1.0, 0], [1.05, 0.1], [0.66, 2.4], [0, 2.4]], 20), null, C.cream); a.add(Toy.lathe([[0, 0], [0.84, 0], [0.86, 0.08], [0.1, 0.95], [0, 0.97]], 20), TR(0, 2.35, 0), C.roof, NA); a.add(Toy.rcyl(1.2, 0.14, 0.05, 20), null, '#c5bfdb');
      a.add(Toy.rbox(0.42, 0.7, 0.1, 0.05), TR(0, 0.38, 1.02), C.door); a.add(Toy.rbox(0.34, 0.34, 0.1, 0.07), TR(0, 1.45, 0.8), C.white, NA); a.add(Toy.rbox(0.24, 0.24, 0.12, 0.05), TR(0, 1.45, 0.82), C.glass, NA);
      [[1.5, 0.9, 0], [1.85, 1.2, 0.4], [1.62, 1.15, 1.2]].forEach(function (s) { a.add(Toy.sph(0.3, 10, 8), TR(s[0], 0.26, s[1], s[2], 1, 0.9, 0.8), '#f3e3bd'); a.add(Toy.sph(0.1, 6, 5), TR(s[0], 0.56, s[1]), '#e6d2a4', NA); });
      [[-1.7, 1.0, 0.2], [-1.45, 1.25, 0.9]].forEach(function (s) { a.add(Toy.sph(0.27, 10, 8), TR(s[0], 0.24, s[1], s[2], 1, 0.95, 0.8), '#ffffff'); a.add(Toy.rbox(0.2, 0.06, 0.2, 0.02), TR(s[0], 0.3, s[1] + 0.2, s[2]), '#4aa8ff', NA); });
      return { h: 3.7, lit: [[0, 1.45, 0.95, 1.4]], spin: [{ p: [0, 2.25, 1.0], w: 0.7, f: function (g) { g.add(Toy.sph(0.17, 8, 6), null, C.gold, NA); for (var k = 0; k < 4; k++) { var an = k * PI / 2; g.add(Toy.rbox(0.09, 1.7, 0.06, 0.02), TR(Math.cos(an) * 0.85, Math.sin(an) * 0.85, 0, 0, 1, 1, 1, 0, an - PI / 2), '#a8694b', NA); g.add(Toy.rbox(0.46, 1.15, 0.04, 0.02), TR(Math.cos(an) * 1.05 - Math.sin(an) * 0.24, Math.sin(an) * 1.05 + Math.cos(an) * 0.24, -0.02, 0, 1, 1, 1, 0, an - PI / 2), '#fff7e0', NA); } } }] }; },
    light: function (a) { var red = new THREE.Color('#ff5a4f'), wh = new THREE.Color('#ffffff'); a.add(Toy.rcyl(1.25, 0.34, 0.1, 22), null, '#c5bfdb'); Toy.rock(a, 1.3, 0, 0.6, 0.7, 1); Toy.rock(a, -1.35, 0, 0.3, 0.6, 2);
      a.add(Toy.lathe([[0, 0], [0.8, 0], [0.52, 3.0], [0, 3.0]], 20), TR(0, 0.3, 0), function (k) { return Math.floor(k * 5) % 2 ? wh : red; }, { g: 0.4 }); a.add(Toy.rcyl(0.72, 0.14, 0.04, 18), TR(0, 3.25, 0), '#5b4a6e', NA);
      for (var k = 0; k < 8; k++) a.add(Toy.rod(0.025, 0.3, 5), TR(Math.cos(k * PI / 4) * 0.66, 3.5, Math.sin(k * PI / 4) * 0.66), '#5b4a6e', NA); a.add(new THREE.TorusGeometry(0.66, 0.025, 5, 20), TR(0, 3.66, 0, 0, 1, 1, 1, PI / 2), '#5b4a6e', NA);
      a.add(Toy.rcyl(0.4, 0.6, 0.05, 14), TR(0, 3.38, 0), '#ffe45c', NA); a.add(Toy.lathe([[0, 0], [0.58, 0], [0.52, 0.1], [0.06, 0.52], [0, 0.54]], 16), TR(0, 3.95, 0), C.roof, NA); a.add(Toy.sph(0.08, 6, 5), TR(0, 4.52, 0), C.gold, NA);
      a.add(Toy.rbox(0.38, 0.62, 0.1, 0.05), TR(0, 0.62, 0.76), C.door); a.add(Toy.rbox(0.22, 0.3, 0.1, 0.06), TR(0, 2.1, 0.6), C.glass, NA);
      return { h: 4.6, lit: [[0, 3.68, 0, 3.4]] }; },
    wheel: function (a) { var cy = 1.5; a.add(Toy.rbox(2.2, 0.14, 0.9, 0.05), TR(0, 0.07, 0), '#e6e3f0'); [-1, 1].forEach(function (sd) { [-1, 1].forEach(function (fz) { a.add(Toy.rod(0.055, 1.6, 6), TR(sd * 0.4, 0.78, fz * 0.22, 0, 1, 1, 1, 0, sd * 0.5), '#f1eef7'); }); });
      a.add(Toy.rbox(0.6, 0.7, 0.5, 0.08), TR(1.5, 0.35, 0.9), '#ffd23f'); a.add(Toy.prism(0.8, 0.36, 0.7, 0.05), TR(1.5, 0.66, 0.9), '#ff5a4f', NA); a.add(Toy.rbox(0.3, 0.26, 0.06, 0.04), TR(1.5, 0.42, 1.16), C.glass, NA); flagOn(a, 1.5, 1.0, 0.9, '#4aa8ff');
      return { h: 2.75, lit: [[0, cy, 0.3, 3]], spin: [{ p: [0, cy, 0], w: 0.28, f: function (g) { var i; g.add(new THREE.TorusGeometry(1.1, 0.07, 8, 40), TR(0, 0, 0.12), '#9b6bff', { noAO: 1, g: 0.3 }); g.add(new THREE.TorusGeometry(1.1, 0.07, 8, 40), TR(0, 0, -0.12), '#8a63f0', { noAO: 1, g: 0.3 }); g.add(new THREE.TorusGeometry(0.6, 0.04, 6, 28), null, C.gold, { noAO: 1, g: 0.3 });
          for (i = 0; i < 4; i++) g.add(Toy.rod(0.03, 2.15, 5), TR(0, 0, 0, 0, 1, 1, 1, 0, i * PI / 4), C.gold2, { noAO: 1, g: 0.2 });
          for (i = 0; i < 8; i++) { var an = i * PI / 4; g.add(Toy.rbox(0.34, 0.3, 0.3, 0.09), TR(Math.cos(an) * 1.1, Math.sin(an) * 1.1 - 0.05, 0, 0, 1, 1, 1, 0, 0), ['#ff5a5f', '#ff9f1c', '#ffd23f', '#4cd964', '#4aa8ff', '#b061ff', '#ff4fa3', '#57c1ff'][i], NA); }
          g.add(Toy.sph(0.19, 12, 8), TR(0, 0, 0.14), C.gold, NA); } }] }; },
    castle: function (a) { Toy.BUILD.castle(a); flagOn(a, -1.0, 2.36, 0.2, '#ffd23f'); flagOn(a, 1.0, 2.36, 0.2, '#4cd964'); [-1, 1].forEach(function (s) { a.add(Toy.rod(0.04, 0.5, 6), TR(s * 0.42, 0.62, 0.56), '#8a5a3c', NA); a.add(Toy.sph(0.09, 8, 6), TR(s * 0.42, 0.92, 0.56, 0, 1, 1.3, 1), '#ffb020', NA); });
      return { h: 3.3, lit: [[-0.42, 0.95, 0.6, 1.2], [0.42, 0.95, 0.6, 1.2], [0, 1.5, 0.3, 1.2]] }; },
    rocket: function (a) { var k; a.add(Toy.rcyl(1.5, 0.22, 0.06, 24), null, '#c5bfdb'); a.add(Toy.rcyl(1.1, 0.06, 0.02, 24), TR(0, 0.2, 0), '#ffd23f', NA);
      var lift = function (a) { var k;
        a.add(Toy.lathe([[0, 0], [0.34, 0], [0.58, 0.5], [0.62, 1.4], [0.48, 2.3], [0.17, 2.95], [0, 3.05]], 20), TR(0, 0.62, 0), function (kk) { return new THREE.Color(kk > 0.72 ? '#ff5a4f' : kk < 0.12 ? '#8a8a99' : '#f4f2fa'); }, { g: 0.5 });
        for (k = 0; k < 3; k++) a.add(Toy.tri([[0.42, 0], [1.05, -0.5], [1.0, 0.1], [0.52, 0.95]], 0.1), TR(0, 0.85, 0, k * PI * 2 / 3 + 0.5), '#ff5a4f', NA);
        a.add(Toy.sph(0.25, 12, 8), TR(0, 2.3, 0.52, 0, 1, 1, 0.5), C.glass, NA); a.add(new THREE.TorusGeometry(0.26, 0.05, 6, 16), TR(0, 2.3, 0.58), '#ffc83d', NA); };
      for (k = 0; k < 7; k++) { a.add(Toy.rbox(0.07, 0.5, 0.07, 0.02), TR(-1.15, 0.45 + k * 0.5, -0.2), '#ff9f1c', NA); a.add(Toy.rbox(0.07, 0.5, 0.07, 0.02), TR(-1.15, 0.45 + k * 0.5, 0.2), '#ff9f1c', NA); a.add(Toy.rbox(0.07, 0.07, 0.46, 0.02), TR(-1.15, 0.7 + k * 0.5, 0), '#f0a400', NA); }
      a.add(Toy.rbox(0.6, 0.07, 0.3, 0.02), TR(-0.86, 2.6, 0), '#f0a400', NA); a.add(Toy.rcyl(0.26, 0.5, 0.05, 12), TR(1.2, 0.2, 0.7), '#4aa8ff'); a.add(Toy.rcyl(0.26, 0.5, 0.05, 12), TR(1.55, 0.2, 0.3), '#ff5a4f');
      return { h: 3.9, lit: [[0, 2.3, 0.7, 1.5]], spin: [{ p: [0, 0, 0], w: 0, n: 'lift', f: lift }] }; }
  };

  // ---------- made once for the session: the materials (every one bends the far world down: uBend = [where the bend starts, how strong]) ----------
  var M = null, uBend = { value: new THREE.Vector2(24, 0.01) }, uTime = { value: 0 }, PICS = {}, MODELS = {};
  function bendify(mat, tag) { var f0 = mat.onBeforeCompile;
    mat.onBeforeCompile = function (sh, r) { if (f0) f0.call(mat, sh, r); sh.uniforms.uBend = uBend;
      // (a sprite: three.js does not hand viewMatrix to the program of a SpriteMaterial, so the direction "up" was the length of nothing and the sprite was drawn nowhere: the mist, the z of a sleeping place
      // and the bubbles never showed. A sprite stands upright in the world, so its own modelViewMatrix gives the same direction.)
      var b = '{ float bd = max(0.0, -mvPosition.z - uBend.x); mvPosition.xyz -= normalize((' + (mat.isSpriteMaterial ? 'modelViewMatrix' : 'viewMatrix') + ' * vec4(0.0, 1.0, 0.0, 0.0)).xyz) * (uBend.y * bd * bd); gl_Position = projectionMatrix * mvPosition; }';
      sh.vertexShader = 'uniform vec2 uBend;\n' + (sh.vertexShader.indexOf('#include <project_vertex>') >= 0 ? sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\n' + b) : sh.vertexShader.replace('gl_Position = projectionMatrix * mvPosition;', b)); };
    mat.customProgramCacheKey = function () { return 'v3|' + tag; }; return mat; }
  function mats(sh, PAL, X) {
    if (M && M.sky === sh.SKY) return M;
    var uRim = { value: new THREE.Color(PAL.rim) }, toy = new THREE.MeshPhongMaterial({ vertexColors: true, color: PAL.tint, shininess: 46, specular: PAL.spec });
    toy.onBeforeCompile = function (s) { s.uniforms.uTime = uTime; s.uniforms.uRim = uRim;
      s.vertexShader = 'attribute vec2 aSway;\nuniform float uTime;\n' + s.vertexShader.replace('#include <begin_vertex>', 'vec3 transformed = vec3( position );\n transformed.x += sin(uTime * 1.7 + aSway.y) * aSway.x;\n transformed.z += cos(uTime * 1.3 + aSway.y * 1.7) * aSway.x * 0.6;');
      s.fragmentShader = 'uniform vec3 uRim;\n' + s.fragmentShader.replace('#include <envmap_fragment>', 'float rimK = pow(1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0), 2.4);\n outgoingLight += uRim * rimK * (0.35 + diffuseColor.rgb);\n#include <envmap_fragment>'); };
    bendify(toy, 'toy');
    // the ground, the shallow water and the foam along the real shore (aR: how far inside the land a point is, 1 = the shore), and the open sea (aR = 2)
    var ground = new THREE.MeshLambertMaterial({ vertexColors: true, color: PAL.tint });
    ground.onBeforeCompile = function (s) { s.uniforms.uTime = uTime; s.uniforms.uW0 = { value: new THREE.Color(PAL.w0) }; s.uniforms.uW1 = { value: new THREE.Color(PAL.w1) }; s.uniforms.uSh = { value: new THREE.Color(PAL.sh) }; s.uniforms.uFoam = { value: PAL.foam };
      s.vertexShader = 'attribute float aR;\nvarying float vR;\nvarying vec2 vXZ;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vR = aR; vXZ = (modelMatrix * vec4(position, 1.0)).xz;');
      s.fragmentShader = 'uniform float uTime, uFoam;\nuniform vec3 uW0, uW1, uSh;\nvarying float vR;\nvarying vec2 vXZ;\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n' +
        ' if (vR > 0.9) { float wk = smoothstep(0.972, 0.99, vR); vec3 wc = mix(uSh, uW0, smoothstep(0.985, 1.07, vR)); wc = mix(wc, uW1, smoothstep(1.15, 2.0, vR) * 0.55);\n' +
        '  float wv = sin(vXZ.x * 0.9 + sin(vXZ.y * 0.6 + uTime * 0.5) * 1.6 + uTime * 0.7) * sin(vXZ.y * 1.5 + sin(vXZ.x * 0.45 - uTime * 0.35) * 1.4 - uTime * 0.25); wc += vec3(0.5, 0.62, 0.66) * smoothstep(0.86, 0.98, wv) * 0.28 * uFoam;\n' +
        '  float fo = smoothstep(0.012, 0.0, abs(vR - 0.993 - 0.006 * sin(uTime * 0.9 + vXZ.x * 0.7 + vXZ.y * 0.5))) * 0.9 + smoothstep(0.009, 0.0, abs(vR - 1.03 - 0.006 * sin(uTime * 0.6 + vXZ.y * 0.4 - vXZ.x * 0.3))) * 0.45;\n' +
        '  diffuseColor.rgb = mix(diffuseColor.rgb * (1.0 - 0.25 * smoothstep(0.955, 0.975, vR)), mix(wc, vec3(1.0), clamp(fo, 0.0, 1.0) * uFoam), wk); }'); };
    bendify(ground, 'ground');
    var puff = sh.canvasTex(256, function (c, s) { [[0.24, 0.6, 0.24], [0.5, 0.62, 0.32], [0.77, 0.6, 0.23], [0.38, 0.48, 0.2], [0.63, 0.48, 0.2]].forEach(function (b) { var g = c.createRadialGradient(b[0] * s, b[1] * s, 0, b[0] * s, b[1] * s, b[2] * s); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.55, 'rgba(255,255,255,.5)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, s, s); }); });
    var glow = sh.canvasTex(128, function (c, s) { var g = c.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2); g.addColorStop(0, 'rgba(255,214,130,1)'); g.addColorStop(0.35, 'rgba(255,170,70,.55)'); g.addColorStop(1, 'rgba(255,140,40,0)'); c.fillStyle = g; c.fillRect(0, 0, s, s); });
    var zz = sh.canvasTex(128, function (c, s) { c.lineCap = c.lineJoin = 'round'; [['#ffffff', 22], ['#6c5a8e', 11]].forEach(function (p) { c.strokeStyle = p[0]; c.lineWidth = p[1]; c.beginPath(); c.moveTo(30, 30); c.lineTo(98, 30); c.lineTo(30, 98); c.lineTo(98, 98); c.stroke(); }); });
    var look = Troll3D.Look(); bendify(look.mat, 'tm'); bendify(look.still, 'ts'); bendify(look.out, 'to'); look.set(PAL, sh.SKY === 'night' ? 0.45 : sh.SKY === 'dusk' ? 0.25 : 0);
    M = { sky: sh.SKY, toy: toy, uRim: uRim, ground: ground, look: look,
      mist: bendify(new THREE.SpriteMaterial({ map: puff, color: X.mist, opacity: 0.82, depthWrite: false }), 'mist'), mist2: bendify(new THREE.SpriteMaterial({ map: puff, color: X.mist, opacity: 0.55, depthWrite: false }), 'mist'),
      zz: bendify(new THREE.SpriteMaterial({ map: zz, depthWrite: false, opacity: 0.95 }), 'zz'),
      glow: bendify(new THREE.SpriteMaterial({ map: glow, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.85 * X.glow, fog: false }), 'glow'),
      pool: bendify(new THREE.MeshBasicMaterial({ map: glow, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, color: '#ff9a3c', opacity: 0.5 * X.glow, fog: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), 'pool'),
      win: bendify(new THREE.PointsMaterial({ map: glow, color: '#ffd27a', size: 1.5, sizeAttenuation: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.95 * X.glow, fog: false }), 'win'),
      pond: bendify(new THREE.MeshPhongMaterial({ color: X.pond, shininess: 90, specular: '#ffffff', transparent: true, opacity: 0.92 }), 'pond'),
      plain: new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 46, specular: '#1d1d1d' }), plane: new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2) };
    return M;
  }
  // a model of the maps (a house, a landmark) as shapes that can be stamped into any tile
  function kindOf(p, d) { return Toy.BUILD[p] ? p : Toy.MODEL[p] || d; }
  function model(kind, PAL) { var m = MODELS[kind]; if (m) return m; var a = new Toy.Acc(), f = Toy.BUILD[kind] || Toy.BUILD.house, h = 2; try { h = f(a, PAL) || 2; } catch (e) { a = new Toy.Acc(); h = Toy.BUILD.house(a); } m = MODELS[kind] = { a: a, h: h }; return m; }
  var sv = new V3(), LINE = null;
  function lineModel() { if (LINE) return LINE; var a = new Toy.Acc(); [-0.8, 0.8].forEach(function (x) { a.add(Toy.rod(0.04, 1.25, 6), TR(x, 0.62, 0), '#a8694b'); }); a.add(Toy.rbox(1.6, 0.025, 0.025, 0.01), TR(0, 1.2, 0), '#ffffff', NA); [['#ff5a8a', -0.45, 0.4], ['#4aa8ff', 0, 0.3], ['#ffd23f', 0.42, 0.36]].forEach(function (q) { a.add(Toy.rbox(0.3, q[2], 0.03, 0.012), TR(q[1], 1.2 - q[2] / 2, 0), q[0], NA); }); LINE = a; return a; }
  function stamp(dst, src, x, y, z, ry, s, misty) { var n = src.p.length / 3, base = dst.p.length / 3, cs = Math.cos(ry), sn = Math.sin(ry), i, col = misty ? src.c2 : src.c;
    for (i = 0; i < n; i++) { var px = src.p[i * 3] * s, py = src.p[i * 3 + 1] * s, pz = src.p[i * 3 + 2] * s, nx = src.n[i * 3], nz = src.n[i * 3 + 2];
      dst.p.push(x + px * cs + pz * sn, y + py, z - px * sn + pz * cs); dst.n.push(nx * cs + nz * sn, src.n[i * 3 + 1], -nx * sn + nz * cs); dst.c.push(col[i * 3], col[i * 3 + 1], col[i * 3 + 2]); dst.c2.push(src.c2[i * 3], src.c2[i * 3 + 1], src.c2[i * 3 + 2]); dst.s.push(src.s[i * 2] * s, src.s[i * 2 + 1] + x); }
    for (i = 0; i < src.i.length; i++) dst.i.push(base + src.i[i]); }

  // ---------- one village ----------
  function attach(view, o) {
    o = o || {};
    var tA = performance.now(), sh = TrollMap3D.shared(false, o.q != null || !!o.soft), tB = performance.now(); if (!sh || !window.Troll3D) return null;
    var R = sh.R, canvas = sh.canvas, PAL = sh.PAL, SKY = sh.SKY, X = PALX[SKY], RM = !!o.rm, dead = false, shown = false, ready0 = false, raf = 0, running = false, dirty = true, lastT = 0, lastDraw = 0, lastInput = performance.now(), time = 0, curPR = 0;
    var svq = savedQ(), TIER = o.q != null ? Math.min(4, +o.q) : svq ? Math.max(0, Math.min(4, Date.now() - svq.t > 2592e5 ? svq.q - 1 : svq.q)) : 0, AUTO = !!o.auto && o.q == null && !RM, probe = null, probeLog = [];
    var st = { t0: o.t0 || performance.now(), rigs: 0, frames: 0, cpu: 0, cpuN: 0, raf: [], tiles: 0, t: {} };
    var plan = o.plan || { open: 0, next: null, extras: 0 }, NOPEN = plan.open, hamlets = o.hamlets || [], houses = o.houses || [], sites = (o.sites || (o.nextHouse ? [o.nextHouse] : [])).slice(), siteH = sites.filter(function (s) { return !s.boss; }), SF = sites.map(function (s, i) { s.i = i; s.vis = false; s.sp = []; return { on: false, x: 0, y: 0 }; }), nextH = siteH[0] || null;   // (nextH: the site a builder of the workshop walks to)
    var OVER = !!o.over, W = 1, H = 1, LANDSCAPE = false, D = 24, PITCH = 0.56, FOV = 40, CX = 0, CZ = 0, VX = 0, VZ = 0, CY = 0.6, glideTo = null, cam = new THREE.PerspectiveCamera(40, 1, 1, 700), upV = new V3(), pv = new V3(), rv = new V3();
    // The zoom: ZM = 0 is the close window, 1 is the whole land in one picture. Between them the distance grows evenly to the eye (a ratio), the camera tilts
    // towards a map and the bend of the far world fades. VB is the ground that the window shows when ZM > 0 (the close window keeps its own rules).
    var ZM = 0, zoomTo = null, D0 = 24, P0 = 0.56, F0 = 40, B0 = 0.011, D1 = 300, VB = null, FARA = false, HIDEA = false;
    var scene = new THREE.Scene(), hemi, sun, fireL, world = new THREE.Group(), tiles = {}, tileQ = [], works = [], actors = [], mistS = [], spins = [], avoid = [], keep = {}, sky = null, sea = null, pathSegs = [], yards = [];
    props(); acts();
    try { mats(sh, PAL, X); } catch (e) { if (window.console) console.warn('village3d', e); return null; }
    scene.fog = new THREE.Fog(X.skyH, 30, 92); scene.add(world);
    hemi = new THREE.HemisphereLight(PAL.hemiS, PAL.hemiG, X.hemi); scene.add(hemi);
    sun = new THREE.DirectionalLight(PAL.sun, X.sunI); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 4; sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; scene.add(sun); scene.add(sun.target);
    fireL = new THREE.PointLight('#ffa448', X.fire, 12, 1.5); scene.add(fireL);

    // -- the land: the middle, the hamlets, the necks. landR: < 1 inside the land (1 = the shore) --
    var blobs = [], segs = [];
    function coreEnd(x, z) { var k = 1, i; for (i = 0; i < 40 && coreR(x * k, z * k) > 0.62; i++) k -= 0.025; return [x * k, z * k]; }
    function seg(ax, az, bx, bz, w) { var g = { ax: ax, az: az, bx: bx, bz: bz, w: w, len: Math.hypot(bx - ax, bz - az), x0: Math.min(ax, bx) - w * 1.6, x1: Math.max(ax, bx) + w * 1.6, z0: Math.min(az, bz) - w * 1.6, z1: Math.max(az, bz) + w * 1.6 }; segs.push(g); return g; }
    hamlets.forEach(function (h) { blobs.push([h.x, h.z, 7.5]);
      h.topics.forEach(function (t) { if (t.on) { blobs.push([t.x, t.z, (t.r || 7) * 1.25 + 2.5]); seg(h.x, h.z, t.x, t.z, 5.5); } });
    });
    var ways = o.ways || [], ponds = PONDS.slice();
    ways.forEach(function (w) { if (!w.a) w.a = w.e = coreEnd(w.b[0], w.b[1]); seg(w.a[0], w.a[1], w.b[0], w.b[1], w.w); blobs.push([w.x, w.z, w.r]); seg(w.x, w.z, (w.a[0] + w.b[0]) / 2, (w.a[1] + w.b[1]) / 2, w.w * 0.8);
      if (w.pond && w.r >= 9) { ponds.push({ x: w.x, z: w.z, r: Math.min(3.4, w.r * 0.28) }); w.wet = 1; } });
    function segD(n, x, z) { var vx = n.bx - n.ax, vz = n.bz - n.az, t = Math.max(0, Math.min(1, ((x - n.ax) * vx + (z - n.az) * vz) / (vx * vx + vz * vz || 1))), px = n.ax + vx * t, pz = n.az + vz * t; return Math.hypot(x - px, z - pz) + 0.6 * Math.sin(t * n.len * 0.35 + n.ax); }
    function landR(x, z) { var r = Math.abs(x) < 40 && Math.abs(z) < 60 ? coreR(x, z) : 9, i, q, b, dx, dz;
      for (i = 0; i < blobs.length; i++) { b = blobs[i]; dx = x - b[0]; dz = z - b[1]; if (Math.abs(dx) < b[2] * 1.5 && Math.abs(dz) < b[2] * 1.5) { var a = Math.atan2(dz, dx); q = Math.hypot(dx, dz) / (b[2] * (1 + 0.06 * Math.sin(3 * a + b[0]) + 0.04 * Math.sin(5 * a + b[1]))); if (q < r) r = q; } }
      for (i = 0; i < segs.length; i++) { b = segs[i]; if (x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1) { q = 0.4 + segD(b, x, z) / b.w; if (q < r) r = q; } }
      return r; }
    var WH = WORK.map(function (w) { return raw(w.x, w.z); });
    function raw(x, z) { var y = 0.15 + 0.22 * (Math.sin(x * 0.11 + 1.3) * Math.cos(z * 0.13 + 0.4) + 1), i, d2;
      if (Math.abs(x) < 34 && Math.abs(z) < 52) { for (i = 0; i < HILLS.length; i++) { var h = HILLS[i]; d2 = (x - h[0]) * (x - h[0]) + (z - h[1]) * (z - h[1]); y += h[2] * Math.exp(-d2 / (2 * h[3] * h[3])); } }
      else { var hl = Math.max(0, Math.sin(x * 0.047 + 1.7) * Math.sin(z * 0.041 + 0.6)); y += 1.1 * hl * hl * hl; }   // the countryside rolls: low hills between the hamlets
      for (i = 0; i < ponds.length; i++) { var p = ponds[i]; if (Math.abs(x - p.x) < 12 && Math.abs(z - p.z) < 12) { d2 = (x - p.x) * (x - p.x) + (z - p.z) * (z - p.z); y -= 1.05 * Math.exp(-d2 / (2 * p.r * p.r * 0.42)); } }
      return y; }
    function hgtR(x, z, r) { var y = raw(x, z), i, t;
      if (Math.abs(x) < 34 && Math.abs(z) < 52) for (i = 0; i < WORK.length; i++) { var w = WORK[i], d = Math.hypot(x - w.x, z - w.z - 0.8); if (d < 6.5) { t = Math.max(0, Math.min(1, (6.5 - d) / 2.6)); t = t * t * (3 - 2 * t); y += (WH[i] - y) * t; } }
      t = (r - 0.84) / 0.2; return t > 0 ? Math.max(-1.6, y * Math.max(0, 1 - t) - 1.1 * t * t) : y; }
    function hgt(x, z) { return hgtR(x, z, landR(x, z)); }

    // -- what stands where: the workplaces, the footpaths, the yards, the things nothing else may stand on --
    var grid = {};
    function block(x, z, r) { var k = Math.floor(x / 8) + '|' + Math.floor(z / 8); (grid[k] || (grid[k] = [])).push([x, z, r]); }
    function free(x, z, r) { var gx = Math.floor(x / 8), gz = Math.floor(z / 8), i, j, k; for (i = -1; i <= 1; i++) for (j = -1; j <= 1; j++) { var l = grid[(gx + i) + '|' + (gz + j)]; if (l) for (k = 0; k < l.length; k++) if (Math.hypot(x - l[k][0], z - l[k][1]) < l[k][2] + r) return false; } return true; }
    function pathAdd(ax, az, bx, bz, bend, wd) { var mx = (ax + bx) / 2, mz = (az + bz) / 2, dx = bx - ax, dz = bz - az, len = Math.hypot(dx, dz), qx = mx - dz * bend, qz = mz + dx * bend, n = Math.max(2, Math.ceil(len / 0.7)), pts = [], i;
      for (i = 0; i <= n; i++) { var t = i / n, x = (1 - t) * (1 - t) * ax + 2 * t * (1 - t) * qx + t * t * bx, z = (1 - t) * (1 - t) * az + 2 * t * (1 - t) * qz + t * t * bz; pts.push([x, z]); block(x, z, 1.0); }
      pathSegs.push({ pts: pts, w: wd || 0.42 }); }
    WORK.forEach(function (w, i) { var f = front(w, 2.5); w.i = i; w.f = f; w.open = i < NOPEN; w.next = !!plan.next && plan.next.i === i; block(w.x, w.z, 3.2); block(f[0], f[1], 2.9); yards.push({ x: f[0], z: f[1], rx: 2.6, rz: 1.8, ry: w.ry }); });
    LINKS.forEach(function (l, n) { var a = WORK[l[0]].f, b = WORK[l[1]].f; pathAdd(a[0], a[1], b[0], b[1], (n % 2 ? 1 : -1) * (0.12 + 0.1 * hash(n, 5))); });
    ponds.forEach(function (p) { block(p.x, p.z, p.r * 1.3); }); FIELDS.forEach(function (f) { block(f[0], f[1], f[2] * 0.62); });
    ways.forEach(function (w) { var dx = w.b[0] - w.a[0], dz = w.b[1] - w.a[1], sd = w.wet ? (((w.x - (w.a[0] + w.b[0]) / 2) * -dz + (w.z - (w.a[1] + w.b[1]) / 2) * dx) > 0 ? -0.26 : 0.26) : w.bend;   // a crooked footpath between two neighbours (round the pond when there is one)
      pathAdd(w.a[0], w.a[1], w.b[0], w.b[1], sd, 0.5);
      if (w.e) { var near = null, nd = 1e9; WORK.forEach(function (q) { var d = Math.hypot(q.f[0] - w.e[0], q.f[1] - w.e[1]); if (d < nd) { nd = d; near = q; } }); if (!near.neck && nd < 18) { near.neck = 1; pathAdd(w.e[0], w.e[1], near.f[0], near.f[1], 0.1, 0.5); } } });
    hamlets.forEach(function (h, n) {
      block(h.x, h.z, 3.4); yards.push({ x: h.x, z: h.z, rx: 3.3, rz: 3.3, ry: 0 });
      var on = h.topics.filter(function (t) { return t.on; });   // footpaths from neighbour to neighbour round the hamlet; only two of them lead to its middle
      on.forEach(function (t, k) { block(t.x, t.z, 2.4); yards.push({ x: t.x, z: t.z, rx: 2.1, rz: 2.1, ry: 0 });
        if (k === 0 || (on.length > 3 && k === (on.length >> 1))) pathAdd(h.x, h.z, t.x, t.z, (k ? 1 : -1) * 0.14);
        if (k > 0 && Math.hypot(t.x - on[k - 1].x, t.z - on[k - 1].z) < 26) pathAdd(on[k - 1].x, on[k - 1].z, t.x, t.z, (hash(k, h.x * 3) - 0.5) * 0.4, 0.36); }); });
    (o.marks || []).forEach(function (k) { block(k.x, k.z, 1.9); });
    houses.concat(siteH).forEach(function (hs) { block(hs.x, hs.z, 2.3); var f = front(hs, 1.7); block(f[0], f[1], 1.2); yards.push({ x: f[0], z: f[1], rx: 1.15, rz: 0.9, ry: hs.ry }); });
    avoid = WORK.filter(function (w) { return w.open || w.next; }).map(function (w) { return [w.x, w.z, w.k === 'garden' ? 1.9 : 2.0]; }).concat(ponds.map(function (p) { return [p.x, p.z, p.r * 1.05]; })).concat(houses.map(function (hs) { return [hs.x, hs.z, 1.6]; }));

    // -- the window: the camera, the bend of the far world, a point of the land on the screen --
    function size() { W = Math.max(1, view.clientWidth); H = Math.max(1, view.clientHeight); LANDSCAPE = W > H * 1.15; F0 = LANDSCAPE ? 31 : 40; D0 = LANDSCAPE ? 29 : 24; P0 = LANDSCAPE ? 0.52 : 0.56; B0 = LANDSCAPE ? 0.0085 : 0.011;
      var b = miniBox(), hx = (b[2] - b[0]) / 2, hz = (b[3] - b[1]) / 2; D1 = Math.max(D0 * 1.5, Math.max(hz * 1.08, hx * 1.08 / (W / H)) / Math.tan(30 * PI / 360));
      if (OVER) { ZM = 1; CX = (b[0] + b[2]) / 2; CZ = (b[1] + b[3]) / 2; }
      cam.aspect = W / H; zoomSet(); curPR = 0; }
    function zoomSet() { var S = Math.pow(D1 / D0, ZM), bk = Math.max(0, 1 - ZM * 3); D = D0 * S; PITCH = P0 + (1.15 - P0) * ZM; FOV = F0 + (30 - F0) * ZM;
      if (bk > 0) uBend.value.set(D * 1.05, B0 * bk * bk / S); else uBend.value.set(1e5, 0);
      cam.far = Math.max(700, D * 2.5); scene.fog.near = 30 * S * (1 + 0.6 * ZM); scene.fog.far = 92 * S * (1 + 0.05 * ZM); cam.fov = FOV; cam.updateProjectionMatrix();
      var u = upx(); FARA = !OVER && u > 0.055; HIDEA = !OVER && u > 0.12; sunAt[0] = 1e9; if (sea) { var sk = OVER ? 5 : 1 + ZM * 4; sea.scale.set(sk, 1, sk); } }
    function ground(px, py) { rv.set(px / W * 2 - 1, 1 - py / H * 2, 0.5).unproject(cam).sub(cam.position).normalize(); if (rv.y > -0.05) return null; var t = (0.7 + CY - cam.position.y) / rv.y; return [cam.position.x + rv.x * t, cam.position.z + rv.z * t]; }
    function viewBox() { if (!ZM || OVER) { VB = null; return; } var x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, cap = D * 4, q = [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 1], [0, -1]], i, t, hl, x, z;
      for (i = 0; i < 6; i++) { rv.set(q[i][0], q[i][1], 0.5).unproject(cam).sub(cam.position).normalize(); hl = Math.hypot(rv.x, rv.z) || 1e-6; t = rv.y < -0.02 ? -cam.position.y / rv.y : 1e9; if (t * hl > cap) t = cap / hl;
        x = cam.position.x + rv.x * t; z = cam.position.z + rv.z * t; x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
      VB = [x0, z0, x1, z1]; }
    // The zoom keeps the ground under a point of the window (the fingers, the pointer) in its place.
    function zoomAt(z, px, py, g) { z = Math.max(0, Math.min(1, z)); if (px != null && !g) g = ground(px, py); if (z === ZM && !g) return; ZM = z; zoomSet(); setCam();
      if (g && px != null) { var g1 = ground(px, py); if (g1) { CX += g[0] - g1[0]; CZ += g[1] - g1[1]; } } boxLim(); setCam(); dirty = true; }   // (a window that the zoom left over the sea glides back by itself: step)
    function boxLim() { if (!ZM || OVER || pickG) return; var b = miniBox(), t = Math.tan(FOV * PI / 360) * D, hw = t * W / H * 0.85, hh = t / Math.sin(PITCH) * 0.85, lo = b[0] + hw, hi = b[2] - hw;   // the limits of the window follow the zoom
      CX = lo > hi ? (b[0] + b[2]) / 2 : Math.max(lo, Math.min(hi, CX)); lo = b[1] + hh; hi = b[3] - hh; CZ = lo > hi ? (b[1] + b[3]) / 2 : Math.max(lo, Math.min(hi, CZ)); }
    function setCam() { var ty = 0.7 + CY; cam.position.set(CX, ty + D * Math.sin(PITCH), CZ + D * Math.cos(PITCH)); cam.lookAt(CX, ty, CZ); cam.updateMatrixWorld(); cam.matrixWorldInverse.copy(cam.matrixWorld).invert(); upV.set(0, 1, 0).transformDirection(cam.matrixWorldInverse); viewBox(); }
    function project(x, y, z) { pv.set(x, y, z).applyMatrix4(cam.matrixWorldInverse); var dp = -pv.z, bd = Math.max(0, dp - uBend.value.x); pv.addScaledVector(upV, -uBend.value.y * bd * bd); pv.applyMatrix4(cam.projectionMatrix); return [(pv.x + 1) / 2 * W, (1 - pv.y) / 2 * H, dp]; }
    function upx() { return 2 * D * Math.tan(FOV * PI / 360) / H; }                     // world units under one pixel, at the middle of the window
    function inLand(x, z) { return landR(x, z) < 0.9; }
    // The window stops softly at the shore (task "hub": a drag feels the same over the land and over the sea). The middle of the window may stand anywhere on
    // the land (landR <= LIM). shoreP(x, z) is the nearest such place of a point outside it (null: the point is inside). It depends on the point alone, never on
    // where the window came from or which way it moves, so nothing can fight a drag: a finger moves the window by its own way on the screen, a pull past the
    // shore stretches like rubber (at most RUB units out, however far the finger goes) and after the finger the window glides back (step), without a shake.
    // The rubber of one pull (pull): the place p on the shore where the window left the land, the way out n (fixed for the whole pull, so no bump of the shore
    // can turn it) and how far the finger pulled, d. The part of a move of the finger along n changes d, the rest slides p along the shore; the window stands at
    // p + n * RUB * (1 - exp(-d / RUB)). Every part is continuous in the place of the finger, so a finger that trembles moves the window by less than itself.
    var LIM = 0.9, RUB = 3.5, lastIn = [0, 0];
    function shoreP(x, z) { if (OVER || ZM > 0.5) return null; var r = landR(x, z), i, e = 0.6, gx, gz, g2, gl, st; if (r <= LIM) return null;
      for (i = 0; i < 48 && r > LIM + 0.003; i++) { gx = landR(x + e, z) - landR(x - e, z); gz = landR(x, z + e) - landR(x, z - e); g2 = gx * gx + gz * gz;
        if (g2 < 1e-9) { gx = x - lastIn[0]; gz = z - lastIn[1]; gl = Math.hypot(gx, gz); if (gl < 0.01) break; st = Math.min(gl, 1.5); }   // the open sea has no slope: straight towards the last place on the land
        else { gl = Math.sqrt(g2); st = Math.max(0.02, Math.min(1.5, (r - LIM) * 2 * e / gl * 0.9)); }
        x -= gx / gl * st; z -= gz / gl * st; r = landR(x, z); }
      return [x, z]; }
    function pull(dg, mx, mz) {
      if (!dg.p) { var nx = CX + mx, nz = CZ + mz, p = shoreP(nx, nz), od = p ? Math.hypot(nx - p[0], nz - p[1]) : 0;
        if (!p) { CX = nx; CZ = nz; } else if (od < 1e-6) { CX = p[0]; CZ = p[1]; } else { dg.p = p; dg.n = [(nx - p[0]) / od, (nz - p[1]) / od]; dg.d = od; } }
      else { var dn = mx * dg.n[0] + mz * dg.n[1], qx = dg.p[0] + mx - dn * dg.n[0], qz = dg.p[1] + mz - dn * dg.n[1], q = shoreP(qx, qz) || [qx, qz], d1 = Math.min(10, dg.d + dn);
        if (d1 <= 0) { CX = q[0] + dg.n[0] * d1; CZ = q[1] + dg.n[1] * d1; dg.p = null; shoreNow(); }   // back on the land: a plain move again
        else { dg.p = q; dg.d = d1; } }
      if (dg.p) { var k = RUB * (1 - Math.exp(-dg.d / RUB)); CX = dg.p[0] + dg.n[0] * k; CZ = dg.p[1] + dg.n[1] * k; }
      dg.out = !!dg.p; }
    function shoreNow() { var p = shoreP(CX, CZ); if (p) { CX = p[0]; CZ = p[1]; } }

    // -- a tile of the ground: 16 x 16 units of the one lattice; its ground, its footpaths and yards, and everything that stands on it --
    function tileNeeded(tx, tz) { var x0 = tx * TS, z0 = tz * TS, i, j; for (i = 0; i <= 4; i++) for (j = 0; j <= 4; j++) if (landR(x0 + i * TS / 4, z0 + j * TS / 4) < 1.25) return true; return false; }
    var cG = [new THREE.Color(PAL.g0), new THREE.Color(PAL.g1), new THREE.Color(PAL.g2), new THREE.Color(X.gd), new THREE.Color(X.gl)], cSand = new THREE.Color(PAL.sand), cSand2 = new THREE.Color(PAL.sand2), cPath = new THREE.Color(PAL.path), cRim = new THREE.Color(X.rimP), tc = new THREE.Color();
    function grass(x, z, out) { var a = 0.5 + 0.5 * Math.sin(x * 0.21 + Math.sin(z * 0.17) * 1.7), b = 0.5 + 0.5 * Math.sin(z * 0.19 + 1.1 + Math.sin(x * 0.13) * 1.9), d = 0.5 + 0.5 * Math.sin((x + z) * 0.47 + Math.sin(x * 0.31)); out.copy(cG[0]).lerp(cG[1], a).lerp(cG[2], b * 0.6); if (d > 0.62) out.lerp(cG[4], (d - 0.62) * 0.9); else if (d < 0.3) out.lerp(cG[3], (0.3 - d) * 1.2); return out; }
    function quad(G, ax, az, bx, bz, cx, cz, dx, dz, y, col) { var b = G.p.length / 3; [[ax, az], [bx, bz], [cx, cz], [dx, dz]].forEach(function (p) { G.p.push(p[0], hgt(p[0], p[1]) + y, p[1]); G.c.push(col.r, col.g, col.b); G.n.push(0, 1, 0); }); G.i.push(b, b + 1, b + 2, b, b + 2, b + 3); }
    function ribbon(G, pts, i, w, y, col) { var a = pts[i], b = pts[i + 1], p0 = pts[Math.max(0, i - 1)], p1 = pts[Math.min(pts.length - 1, i + 2)], n0x = -(b[1] - p0[1]), n0z = b[0] - p0[0], n1x = -(p1[1] - a[1]), n1z = p1[0] - a[0], l0 = Math.hypot(n0x, n0z) || 1, l1 = Math.hypot(n1x, n1z) || 1;
      n0x *= w / l0; n0z *= w / l0; n1x *= w / l1; n1z *= w / l1; quad(G, a[0] - n0x, a[1] - n0z, a[0] + n0x, a[1] + n0z, b[0] + n1x, b[1] + n1z, b[0] - n1x, b[1] - n1z, y, col); }
    function disc(G, yd, k, y, col) { var n = 22, b = G.p.length / 3, cs = Math.cos(yd.ry), sn = Math.sin(yd.ry), i; G.p.push(yd.x, hgt(yd.x, yd.z) + y, yd.z); G.c.push(col.r, col.g, col.b); G.n.push(0, 1, 0);
      for (i = 0; i < n; i++) { var a = i / n * PI * 2, wob = 1 + 0.06 * Math.sin(a * 3 + yd.x), lx = Math.cos(a) * yd.rx * k * wob, lz = Math.sin(a) * yd.rz * k * wob, x = yd.x + lx * cs + lz * sn, z = yd.z - lx * sn + lz * cs; G.p.push(x, hgt(x, z) + y, z); G.c.push(col.r, col.g, col.b); G.n.push(0, 1, 0); G.i.push(b, b + 1 + (i + 1) % n, b + 1 + i); } }
    // From far away a tile is drawn cheaply: the ground on a lattice of one unit, and in place of everything that stands on it a small model of a few faces
    // (a house is a box and a roof, a tree two balls, a pine a cone); the flowers, the bushes and the rocks are left out. It is made when it is first needed.
    function farMake(T) { var a = new Toy.Acc(), c4 = PI / 4;
      T.far.forEach(function (q) { var x = q[1], y = q[2], z = q[3], s = q[4];
        if (q[0] === 'h') { a.add(new THREE.BoxGeometry(1.75, 1.05, 1.45), TR(x, y + 0.59, z, s, 1.12, 1.12, 1.12), C.wall, NA); a.add(Toy.prism(2.15, 0.9, 1.75, 0), TR(x, y + 1.06, z, s, 1.12, 1.12, 1.12), C.roof, NA); }
        else if (q[0] === 'm') stamp(a, s, x, y, z, 0.3, 1.25, false);
        else if (q[0] === 'd') a.add(Toy.sph(0.75, 7, 4), TR(x, y + 0.5, z), s, NA);
        else if (q[0] === 'f') a.add(new THREE.BoxGeometry(q[5], 0.12, q[6]), TR(x, y + 0.04, z, -s), q[7], NA);
        else if (q[0] === 'c') a.add(new THREE.ConeGeometry(0.8 * s, 2.3 * s, 6), TR(x, y + 1.3 * s, z), C.pine, NA);
        else { a.add(Toy.sph(0.75 * s, 7, 5), TR(x, y + 1.45 * s, z, 0, 1.15, 1, 1), q[0] === 'p' ? C.palm : C.leaf, NA); if (q[0] === 't') a.add(Toy.sph(0.5 * s, 6, 4), TR(x + 0.1 * s, y + 2.05 * s, z), C.leaf3, NA); } });
      T.fm = a.i.length ? new THREE.Mesh(a.geom(false), M.toy) : new THREE.Group(); T.fm.frustumCulled = false; T.fm.receiveShadow = false; T.fm.visible = false; T.g.add(T.fm); }
    function inTile(tx, tz, x, z) { return Math.floor(x / TS) === tx && Math.floor(z / TS) === tz; }
    function buildTile(tx, tz) {
      var x0 = tx * TS, z0 = tz * TS, n = TS / CELL, P = [], Cc = [], Rr = [], idx = [], i, j, rs = [], T = { tx: tx, tz: tz, g: new THREE.Group(), cx: x0 + TS / 2, cz: z0 + TS / 2, near: [], far: [] };
      for (j = 0; j <= n; j++) for (i = 0; i <= n; i++) { var x = x0 + i * CELL, z = z0 + j * CELL, r = landR(x, z), y = hgtR(x, z, r), k; rs.push(r);
        grass(x, z, tc); if (r > 0.82) tc.lerp(cSand, Math.min(1, (r - 0.82) / 0.05)); if (r > 0.93) tc.lerp(cSand2, Math.min(1, (r - 0.93) / 0.05) * 0.5);
        for (k = 0; k < ponds.length; k++) { if (Math.abs(x - ponds[k].x) > 6 || Math.abs(z - ponds[k].z) > 6) continue; var pd = Math.hypot(x - ponds[k].x, z - ponds[k].z) / ponds[k].r; if (pd < 1.32) tc.lerp(cSand, Math.min(1, (1.32 - pd) / 0.12)); }
        P.push(x, Math.max(y, WATER + 0.015), z); Cc.push(tc.r, tc.g, tc.b); Rr.push(y <= WATER + 0.015 ? Math.max(r > 1.08 ? Math.min(2, 1.08 + (r - 1.08) / 0.17 * 0.92) : r, 0.995) : Math.min(r, 0.97)); }   // (far from the shore the water of a tile turns into the colour of the open sea, so the edge of a tile is not seen from above)
      for (j = 0; j < n; j++) for (i = 0; i < n; i++) { var a0 = j * (n + 1) + i, b0 = a0 + 1, c0 = a0 + n + 1, d0 = c0 + 1; if (Math.min(rs[a0], rs[b0], rs[c0], rs[d0]) > 1.3) continue; idx.push(a0, c0, b0, b0, c0, d0); }
      var nFine = idx.length; for (j = 0; j < n; j += 2) for (i = 0; i < n; i += 2) { a0 = j * (n + 1) + i; b0 = a0 + 2; c0 = a0 + 2 * (n + 1); d0 = c0 + 2; if (Math.min(rs[a0], rs[b0], rs[c0], rs[d0], rs[a0 + n + 2]) > 1.3) continue; idx.push(a0, c0, b0, b0, c0, d0); }
      var gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); gg.setAttribute('color', new THREE.Float32BufferAttribute(Cc, 3)); gg.setAttribute('aR', new THREE.Float32BufferAttribute(Rr, 1)); gg.setIndex(idx); gg.computeVertexNormals(); gg.setDrawRange(0, nFine); T.gr = [nFine, idx.length - nFine];
      var gm = new THREE.Mesh(gg, M.ground); T.gm = gm; gm.receiveShadow = true; gm.frustumCulled = false; T.g.add(gm);
      // the footpaths and the yards: flat shapes with an edge, a little over the ground (sharp at any distance)
      var G = { p: [], c: [], n: [], i: [] };
      pathSegs.forEach(function (s) { for (var q = 0; q < s.pts.length - 1; q++) { var mx = (s.pts[q][0] + s.pts[q + 1][0]) / 2, mz = (s.pts[q][1] + s.pts[q + 1][1]) / 2; if (!inTile(tx, tz, mx, mz) || landR(mx, mz) > 0.93) continue; ribbon(G, s.pts, q, s.w + 0.1, 0.035, cRim); ribbon(G, s.pts, q, s.w, 0.055, cPath); } });
      yards.forEach(function (yd) { if (!inTile(tx, tz, yd.x, yd.z)) return; disc(G, yd, 1.06, 0.045, cRim); disc(G, yd, 1, 0.065, cPath); });
      if (G.i.length) { var dg = new THREE.BufferGeometry(); dg.setAttribute('position', new THREE.Float32BufferAttribute(G.p, 3)); dg.setAttribute('color', new THREE.Float32BufferAttribute(G.c, 3)); dg.setAttribute('normal', new THREE.Float32BufferAttribute(G.n, 3)); dg.setIndex(G.i); var dm = new THREE.Mesh(dg, M.ground); dm.receiveShadow = true; dm.frustumCulled = false; T.g.add(dm); }
      // everything that stands on the tile, in one mesh: the houses that were won, the landmarks of their topics and subjects, trees, bushes, rocks, flowers, fields, balloons
      var a = new Toy.Acc(), rr = rng(Math.imul(tx + 1000, 7919) + tz), wins = [];
      houses.forEach(function (hs) { if (!inTile(tx, tz, hs.x, hs.z)) return; var m = model(kindOf(hs.pic, 'house'), PAL), y = Math.min(hgt(hs.x, hs.z), hgt(hs.x - 0.9, hs.z - 0.9), hgt(hs.x + 0.9, hs.z - 0.9), hgt(hs.x - 0.9, hs.z + 0.9), hgt(hs.x + 0.9, hs.z + 0.9)) - 0.04; if (hs !== riseH) stamp(a, m.a, hs.x, y, hs.z, hs.ry, 1.12, false); T.far.push(['h', hs.x, y, hs.z, hs.ry]); hs.top = m.h * 1.12; if (hs.ln) stamp(a, lineModel(), hs.ln[0], hgt(hs.ln[0], hs.ln[1]) - 0.03, hs.ln[1], 0, 1, false); var f = front(hs, 1.0, 0.4); wins.push(f[0], y + 0.8, f[1]); });
      hamlets.forEach(function (h) { if (inTile(tx, tz, h.x, h.z)) { var m = model(kindOf(h.mark, 'temple'), PAL); stamp(a, m.a, h.x, hgt(h.x, h.z) - 0.03, h.z, 0.3, 1.25, false); T.far.push(['m', h.x, hgt(h.x, h.z) - 0.03, h.z, m.a]); wins.push(h.x, hgt(h.x, h.z) + 1.4, h.z + 1.2); }
        h.topics.forEach(function (t) { if (t.on && inTile(tx, tz, t.x, t.z)) { var m2 = model(kindOf(t.mark, 'fountain'), PAL); stamp(a, m2.a, t.x, hgt(t.x, t.z) - 0.03, t.z, (hash(t.x * 10, t.z * 10) - 0.5) * 0.8, 0.95, false); T.far.push(['d', t.x, hgt(t.x, t.z), t.z, h.col || '#ffffff']); } }); });
      FIELDS.forEach(function (f) { if (!inTile(tx, tz, f[0], f[1])) return; var cs = Math.cos(f[4]), sn = Math.sin(f[4]), y = hgt(f[0], f[1]), q, nq = Math.round(f[3] / 0.5);
        a.add(Toy.rbox(f[2], 0.1, f[3], 0.05), TR(f[0], y + 0.02, f[1], -f[4]), SKY === 'night' ? '#8fae7c' : f[5], NA); T.far.push(['f', f[0], y, f[1], f[4], f[2], f[3], SKY === 'night' ? '#8fae7c' : f[5]]);
        for (q = 0; q < nq; q++) { var lz = -f[3] / 2 + 0.3 + q * (f[3] - 0.6) / Math.max(1, nq - 1); a.add(Toy.rbox(f[2] - 0.5, 0.12, 0.16, 0.05), TR(f[0] - lz * sn, y + 0.07, f[1] + lz * cs, -f[4]), SKY === 'night' ? '#7a9a6c' : '#d8b848', NA); }
        var np = Math.round(f[2] / 0.9); for (q = 0; q <= np; q++) [-1, 1].forEach(function (sd) { if (sd > 0 && q > np * 0.35 && q < np * 0.65) return; var lx = -f[2] / 2 + f[2] * q / np, lz2 = sd * (f[3] / 2 + 0.3), fx = f[0] + lx * cs - lz2 * sn, fz = f[1] + lx * sn + lz2 * cs; a.add(Toy.rbox(0.12, 0.6, 0.12, 0.04), TR(fx, hgt(fx, fz) + 0.3, fz), C.cream); }); });
      for (i = 0; i < Math.min(plan.extras || 0, 48); i++) { var bw = WORK[i % 12], bp = front(bw, 3.6 + Math.floor(i / 12) * 0.9, (i % 2 ? 1 : -1) * (3.1 + Math.floor(i / 24) * 0.8)); if (!inTile(tx, tz, bp[0], bp[1])) continue; var by = hgt(bp[0], bp[1]), bc = (plan.extras - 48 > i) ? '#ffd23f' : ['#ff5a5f', '#4aa8ff', '#4cd964', '#b061ff', '#ff9f1c', '#ff4fa3'][i % 6], sw = { y0: by, h: 2.6, amp: 0.16, ph: i };
        a.add(Toy.rod(0.015, 2.0, 4), TR(bp[0], by + 1.0, bp[1]), '#ffffff', { noAO: 1, sway: sw }); a.add(Toy.sph(0.42, 12, 10), TR(bp[0], by + 2.4, bp[1], 0, 1, 1.18, 1), bc, { noAO: 1, g: 0.5, sway: sw }); a.add(Toy.rbox(0.2, 0.14, 0.2, 0.04), TR(bp[0], by + 0.07, bp[1]), '#8a8a99'); }
      var a2 = new Toy.Acc();   // the small things (flowers, bushes, rocks) go last in the mesh: from far away they are not drawn at all
      for (i = 0; i < 46; i++) { var sx = x0 + rr() * TS, sz = z0 + rr() * TS, kind = rr(), s = 0.8 + rr() * 0.5, lr = landR(sx, sz); if (lr > 0.9) continue; var sy = hgt(sx, sz), gv = hash(Math.floor(sx / 11), Math.floor(sz / 11));
        if (lr > 0.76) { if (kind < 0.07 && lr < 0.86 && free(sx, sz, 0.6)) { Toy.palm(a, sx, sy, sz, s * 0.95, sx); T.far.push(['p', sx, sy, sz, s]); } else if (kind < 0.13 && free(sx, sz, 0.4)) Toy.rock(a2, sx, sy, sz, s * 0.75, sx); continue; }
        if (gv > 0.62 && kind < 0.34) { if (free(sx, sz, 0.75)) { if (hash(Math.floor(sx / 11) + 3, Math.floor(sz / 11)) > 0.5 ? i % 3 : i % 3 === 0) { Toy.pine(a, sx, sy, sz, s * 1.05, sz); T.far.push(['c', sx, sy, sz, s * 1.05]); } else { Toy.tree(a, sx, sy, sz, s * 1.05, sx); T.far.push(['t', sx, sy, sz, s * 1.05]); } block(sx, sz, 0.7); } continue; }   // a grove
        if (!free(sx, sz, 0.25)) continue;
        if (kind < 0.035) { if (free(sx, sz, 0.75)) { Toy.tree(a, sx, sy, sz, s, sx); T.far.push(['t', sx, sy, sz, s]); block(sx, sz, 0.7); } } else if (kind < 0.13) Toy.bush(a2, sx, sz, s, sy); else if (kind < 0.17) Toy.rock(a2, sx, sy, sz, s * 0.6, sx); else if (kind < 0.36) Toy.tulip(a2, sx, sy, sz, s); else if (kind < 0.7) Toy.flower(a2, sx, sy, sz, s * 1.3, ['#ffffff', '#ffd23f', '#ff8ac0', '#9b8bff'][i % 4]); }
      T.big = a.i.length; if (a2.i.length) stamp(a, a2, 0, 0, 0, 0, 1, false);
      if (a.i.length) { var sm = new THREE.Mesh(a.geom(false), M.toy); sm.castShadow = true; sm.receiveShadow = true; sm.frustumCulled = false; T.g.add(sm); T.tris = a.i.length / 3; T.sm = sm; }
      T.lod = false;
      if (wins.length && X.glow > 0) { var wg = new THREE.BufferGeometry(); wg.setAttribute('position', new THREE.Float32BufferAttribute(wins, 3)); var wp = new THREE.Points(wg, M.win); wp.frustumCulled = false; T.g.add(wp); }
      world.add(T.g); st.tiles++; return T;
    }
    function tilesNow(build) { if (OVER) { var mb = miniBox(), ax, az, kk; for (ax = Math.floor(mb[0] / TS); ax <= Math.floor(mb[2] / TS); ax++) for (az = Math.floor(mb[1] / TS); az <= Math.floor(mb[3] / TS); az++) { kk = ax + '|' + az; if (tiles[kk] === undefined) tiles[kk] = tileNeeded(ax, az) ? buildTile(ax, az) : null; } return; }
      var hw = Math.tan(FOV * PI / 360) * W / H, tx0 = Math.floor((CX - 20 - 78 * hw) / TS), tx1 = Math.floor((CX + 20 + 78 * hw) / TS), tz0 = Math.floor((CZ - 56) / TS), tz1 = Math.floor((CZ + 22) / TS), tx, tz, k, left = build, seen = {};
      if (VB) { tx0 = Math.floor((VB[0] - 6) / TS); tx1 = Math.floor((VB[2] + 6) / TS); tz0 = Math.floor((VB[1] - 6) / TS); tz1 = Math.floor((VB[3] + 10) / TS); }
      var todo = [], t9 = performance.now();
      for (tz = tz1; tz >= tz0; tz--) for (tx = tx0; tx <= tx1; tx++) { var cz = tz * TS + TS / 2, cx = tx * TS + TS / 2, far = CZ + 16 - cz, half = 12 + TS / 2 + (D + Math.max(0, far)) * hw * 1.15; if (!VB && Math.abs(cx - CX) > half) continue; k = tx + '|' + tz; seen[k] = 1;
        if (tiles[k] === undefined) { if (!tileNeeded(tx, tz)) tiles[k] = null; else todo.push([Math.abs(cx - CX) + Math.abs(cz - CZ + 8), tx, tz, k]); } }
      todo.sort(function (a, b) { return a[0] - b[0]; });
      for (k = 0; k < todo.length; k++) { if (k >= left && (k > 0 && performance.now() - t9 > (ZM ? 11 : 7))) { dirty = true; break; } tiles[todo[k][3]] = buildTile(todo[k][1], todo[k][2]); R.shadowMap.needsUpdate = true; }
      var lod = !OVER && upx() > 0.085, made = 0; for (k in tiles) if (tiles[k]) { var tl = tiles[k]; tl.g.visible = !!seen[k]; if (!seen[k] || tl.lod === lod) continue;
        if (lod && !tl.fm) { if (made && performance.now() - t9 > 9) { dirty = true; continue; } farMake(tl); made++; }
        tl.lod = lod; tl.gm.geometry.setDrawRange(lod ? tl.gr[0] : 0, lod ? tl.gr[1] : tl.gr[0]); if (tl.sm) tl.sm.visible = !lod; if (tl.fm) tl.fm.visible = lod; } }

    // -- the open sea, the ponds, the sky --
    function seaMake() { var n = 48, S2 = 420, P = [], Cc = [], Rr = [], idx = [], i, j; for (j = 0; j <= n; j++) for (i = 0; i <= n; i++) { P.push(-S2 / 2 + S2 * i / n, WATER, -S2 / 2 + S2 * j / n); Cc.push(1, 1, 1); Rr.push(2); }
      for (j = 0; j < n; j++) for (i = 0; i < n; i++) { var a0 = j * (n + 1) + i; idx.push(a0, a0 + n + 1, a0 + 1, a0 + 1, a0 + n + 1, a0 + n + 2); }
      var g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(Cc, 3)); g.setAttribute('aR', new THREE.Float32BufferAttribute(Rr, 1)); g.setIndex(idx); g.computeVertexNormals();
      sea = new THREE.Mesh(g, M.ground); if (OVER) sea.scale.set(5, 1, 5); sea.frustumCulled = false; sea.renderOrder = -2; sea.receiveShadow = false; scene.add(sea);
      ponds.forEach(function (p) { var m = new THREE.Mesh(new THREE.CircleGeometry(p.r * 1.08, 40).rotateX(-PI / 2), M.pond); m.position.set(p.x, raw(p.x, p.z) + 0.62, p.z); m.receiveShadow = true; m.frustumCulled = false; world.add(m); keep.ponds = (keep.ponds || []).concat([m]); }); }
    function skyMake() { sky = document.createElement('div'); sky.className = 'v3sky'; sky.setAttribute('aria-hidden', 'true'); var i, e;
      for (i = 0; i < (SKY === 'night' ? 2 : 4); i++) { e = document.createElement('img'); e.className = 'v3cloud'; e.src = 'assets/toy/2601.png'; e.alt = ''; e.draggable = false; e.style.cssText = 'left:' + [4, 58, 30, 82][i] + '%;top:' + [18, 6, 46, 34][i] + '%;width:' + [26, 34, 20, 24][i] + '%'; sky.appendChild(e); }
      view.insertBefore(sky, view.firstChild); }
    function skySet() { var hz = H, dq; if (OVER) hz = 0; else for (dq = 40; dq <= 200; dq += 10) hz = Math.min(hz, project(CX, WATER, CZ - dq * D / D0)[1]); hz = Math.max(0, Math.min(H, hz)); var fr = hz < 24; if (fr !== view.classList.contains('v3far')) view.classList.toggle('v3far', fr); sky.style.height = Math.ceil(hz + 2) + 'px'; sky.style.backgroundImage = 'linear-gradient(' + X.skyH + '00 30%,' + X.skyH + ')';
      var cl = sky.querySelectorAll('.v3cloud'), i; for (i = 0; i < cl.length; i++) cl[i].style.transform = 'translateX(' + (-CX * (1.4 + i * 0.5)).toFixed(1) + 'px)'; }

    // -- the workplaces: awake, asleep in mist (the next one), or only mist on the plot --
    // task "hub": the land is the home screen. The camp of the land is the child's own home (o.home: { kind, crest }): the model of the home that stands in the
    // camp of the old home screen (camp3d.js), with the shield of the rank over its door, in the place of the tent. HOMEC: where the window stands "at home".
    var HS = 0.74, HOMEK = o.home && window.TrollCamp3D && TrollCamp3D.home ? (TrollCamp3D.HOMES.indexOf(o.home.kind) >= 0 ? o.home.kind : 'tent') : null, HOMEC = front(WORK[0], 3.1, -0.5);
    function homeCamp(a) { TrollCamp3D.home(HOMEK, a, TR(0, 0, 0, 0, HS, HS, HS)); a.add(Toy.rod(0.14, 1.3, 8), TR(2.3, 0.16, 1.9, 0.5, 1, 1, 1, 0, PI / 2), '#a8694b'); a.add(Toy.rod(0.1, 0.5, 6), TR(-1.9, 0.1, 1.5, 0.3, 1, 1, 1, 0, PI / 2), '#8a5a3c'); a.add(Toy.rod(0.1, 0.5, 6), TR(-1.92, 0.1, 1.72, 0.2, 1, 1, 1, 0, PI / 2), '#a8694b'); a.add(Toy.rod(0.1, 0.5, 6), TR(-1.9, 0.27, 1.6, 0.25, 1, 1, 1, 0, PI / 2), '#b9805c', NA);
      return { h: (TrollCamp3D.homeCrest(HOMEK).p[1] + 0.9) * HS, lit: [[1.45, 0.45, 0.9, 2.4]] }; }
    function workMake(w) { var a = new Toy.Acc(), info = w.k === 'camp' && HOMEK ? homeCamp(a) : MAKE[w.k](a), s = SCALE[w.k], y = hgt(w.x, w.z) - 0.04, g = new THREE.Group(), m = new THREE.Mesh(a.geom(!w.open), M.toy), i;
      g.position.set(w.x, y, w.z); g.rotation.y = w.ry; g.scale.setScalar(s); m.castShadow = w.open; m.receiveShadow = true; m.frustumCulled = false; g.add(m); w.top = info.h * s; w.y = y; w.g = g;
      (info.spin || []).forEach(function (sp) { var sa = new Toy.Acc(); sa.y0 = -9; sp.f(sa); var sm = new THREE.Mesh(sa.geom(!w.open), M.toy); sm.position.set(sp.p[0], sp.p[1], sp.p[2]); sm.castShadow = w.open; sm.frustumCulled = false; g.add(sm); if (sp.n) w[sp.n] = sm; else if (w.open) spins.push({ m: sm, w: sp.w }); });
      if (w.lift && w.open) { var fa = new Toy.Acc(); fa.y0 = -9; fa.add(new THREE.ConeGeometry(0.34, 1.3, 12), TR(0, -0.1, 0, 0, 1, 1, 1, PI), '#ffb02e', NA); fa.add(new THREE.ConeGeometry(0.2, 0.8, 10), TR(0, 0.12, 0, 0, 1, 1, 1, PI), '#fff3b0', NA); var fl = new THREE.Mesh(fa.geom(false), M.toy); fl.position.set(0, 0.5, 0); fl.visible = false; fl.frustumCulled = false; w.lift.add(fl); w.flame = fl; }
      if (w.k === 'light' && w.open) boatMake(w);
      if (w.open && X.glow > 0) (info.lit || []).forEach(function (l) { var sp2 = new THREE.Sprite(M.glow); sp2.position.set(l[0], l[1], l[2]); sp2.scale.set(l[3] / s, l[3] / s, 1); g.add(sp2); });
      if (w.open && X.glow > 0) { var pl = new THREE.Mesh(M.plane, M.pool); pl.position.set(w.f[0], hgt(w.f[0], w.f[1]) + 0.09, w.f[1]); pl.scale.set(7.5, 1, 6); pl.frustumCulled = false; g.userData.pool = pl; world.add(pl);
        var lp = front(w, 3.3, 2.7), la = new Toy.Acc(); la.add(Toy.rod(0.05, 1.5, 6), TR(0, 0.8, 0), '#5b4a6e'); la.add(Toy.rbox(0.3, 0.07, 0.3, 0.02), TR(0, 1.52, 0), '#5b4a6e', NA); la.add(Toy.sph(0.2, 10, 8), TR(0, 1.72, 0), '#fff3b0', NA); var lm = new THREE.Mesh(la.geom(false), M.toy), ls = new THREE.Sprite(M.glow); lm.position.set(lp[0], hgt(lp[0], lp[1]), lp[1]); lm.frustumCulled = false; ls.position.set(0, 1.72, 0); ls.scale.set(2.4, 2.4, 1); lm.add(ls); g.userData.lamp = lm; world.add(lm); }
      if (w.k === 'camp' && HOMEK) { try { var cg = new THREE.Group(), cf = TrollCamp3D.crestFace(HOMEK); cg.scale.setScalar(HS); cg.add(cf); g.add(cg); TrollCamp3D.crestSet(o.home.crest || null, function () { dirty = true; kick(); }); } catch (ec) {} }
      if (w.k === 'camp' && w.open) fireL.position.set(front(w, 0.9 * s, 1.45 * s)[0], y + 1.0, front(w, 0.9 * s, 1.45 * s)[1]);
      world.add(g); works.push(w); if (!w.open) mistMake(w.x, y, w.z + 0.6, 2.6, w.top, true); }
    function mistMake(x, y, z, r, top, zz, own) { var i, n = zz === 'few' ? 3 : zz ? (own ? 6 : 9) : 6, nz = zz === 'few' ? 1 : 3;   // own: the site this mist lies on (it is shown only while its site is near the window)
      for (i = 0; i < n; i++) { var s = new THREE.Sprite(zz ? M.mist : M.mist2), an = i * 2.39996, rr = r * (0.55 + 0.45 * hash(i, x * 7)), u = { x: x + Math.cos(an) * rr, y: y + 0.5 + (i % 3) * 0.55, z: z + Math.sin(an) * rr * 0.8, ph: i * 1.7, s: (3.4 + 1.6 * hash(i, 9)) * (own ? 0.7 : 1) }; s.position.set(u.x, u.y, u.z); s.scale.set(u.s * 1.5, u.s, 1); s.userData = u; world.add(s); mistS.push(s); if (own) { s.visible = false; own.sp.push(s); } }
      if (zz) for (i = 0; i < nz; i++) { var q = new THREE.Sprite(M.zz.clone()); bendify(q.material, 'zz'); q.userData = { zz: 1, x: x + 0.6, y: y + top, z: z, ph: i / nz }; world.add(q); mistS.push(q); if (own) { q.visible = false; own.sp.push(q); } } }
    // the sites (task "village centre"): every place that is offered now sleeps in mist on its plot. A house: its model in pale colours; the recommended one of a
    // subject has the full mist and the three z, the others a little mist and one z. A bridge: only the place of the flag, over the landmark of its topic.
    // A site is drawn only while it is near the window (siteVis), so a land with a site in every topic costs what the sites in the window cost.
    // Stage 4 of the village centre, "growth is seen" (the hub): o.rise = { t, l, wake: hamlet key | null } is a house that was just won. It is a mesh of its own
    // (not part of the mesh of its tile): at first its plot lies asleep in mist, as the site it was; rise() raises it out of the ground in about a second (a toy
    // pop: wide first, then tall, then it settles) while the mist blows away, riseEnd() makes it stand at once. With wake, a bank of mist lies over the middle of
    // its district and lifts with the house. riseAt(): where the house is in the window. The page decides when (and plays the sound, the sparkles, the caption).
    var riseH = null, riseM = null, riseT = -1, riseSp = { sp: [] }, wakeSp = { sp: [] };
    if (o.rise) houses.forEach(function (hs) { if (hs.t === o.rise.t && hs.l === o.rise.l) riseH = hs; });
    function riseMake() { if (!riseH) return; var hs = riseH, m = model(kindOf(hs.pic, 'house'), PAL), y = Math.min(hgt(hs.x, hs.z), hgt(hs.x - 0.9, hs.z - 0.9), hgt(hs.x + 0.9, hs.z - 0.9), hgt(hs.x - 0.9, hs.z + 0.9), hgt(hs.x + 0.9, hs.z + 0.9)) - 0.04, a = new Toy.Acc(), n0 = mistS.length, i;
      stamp(a, m.a, 0, 0, 0, 0, 1.12, false); riseM = new THREE.Mesh(a.geom(false), M.toy); riseM.position.set(hs.x, y, hs.z); riseM.rotation.y = hs.ry; riseM.frustumCulled = false; riseM.castShadow = true; riseM.receiveShadow = true; riseM.visible = false; world.add(riseM);
      hs.top = m.h * 1.12; hs.ry0 = y; mistMake(hs.x, y, hs.z + 0.5, 1.9, hs.top, true, riseSp);
      if (o.rise.wake) hamlets.forEach(function (h) { if (h.key !== o.rise.wake) return; [[0, 0, 5], [-4, 1.5, 4], [4, 1.5, 4], [0, -4, 4]].forEach(function (q) { mistMake(h.x + q[0], hgt(h.x, h.z) + 0.4, h.z + q[1], q[2], 2, false, wakeSp); }); });
      for (i = n0; i < mistS.length; i++) { mistS[i].visible = true; mistS[i].userData.sx = mistS[i].scale.x; mistS[i].userData.sy = mistS[i].scale.y; mistS[i].userData.y0 = mistS[i].userData.y; } }
    function riseSet(p) { if (!riseM) return; var e = function (t) { var c = 1.9; t = Math.max(0, Math.min(1, t)) - 1; return 1 + (c + 1) * t * t * t + c * t * t; }, sx = e(p * 1.35), sy = e(p), k = Math.max(0, 1 - p * 1.6);
      riseM.visible = p > 0; riseM.scale.set(Math.max(0.001, sx), Math.max(0.001, sy), Math.max(0.001, sx));
      riseSp.sp.concat(wakeSp.sp).forEach(function (q) { var u = q.userData; if (u.zz) { q.visible = p <= 0; return; } q.visible = k > 0.02; q.scale.set(u.sx * (0.4 + 0.6 * k) * (1 + p * 0.8), u.sy * k, 1); u.y = u.y0 + p * 2.2; });
      dirty = true; if (R.shadowMap.enabled) R.shadowMap.needsUpdate = true; }
    function riseStep(dt) { if (riseT < 0 || riseT >= 1) return false; riseT = Math.min(1, riseT + dt / 1.15); riseSet(riseT); return true; }
    var siteG = {};
    function sitesMake() { sites.forEach(function (s) {
      if (s.boss) { s.y = hgt(s.x, s.z); s.top = 3.4; s.rad = 2.2; return; }
      var kind = kindOf(s.pic, 'house'), m = model(kind, PAL), y = hgt(s.x, s.z) - 0.04, g = siteG[kind]; if (!g) { var a = new Toy.Acc(); stamp(a, m.a, 0, 0, 0, 0, 1.12, true); g = siteG[kind] = a.geom(false); }
      var ms = new THREE.Mesh(g, M.toy); ms.position.set(s.x, y, s.z); ms.rotation.y = s.ry; ms.frustumCulled = false; ms.receiveShadow = true; ms.visible = false; world.add(ms);
      s.mesh = ms; s.top = m.h * 1.12; s.y = y; s.rad = 1.9; mistMake(s.x, y, s.z + 0.5, 1.9, s.top, s.rec || sites.length === 1 ? true : 'few', s); }); }
    // the doors of a district (task "hub", stage 3): o.marks = [{ x, z, pic, misty, s }], each a model of the maps that stands on the land and answers a tap (onTap({ mark: i }))
    var marks = (o.marks || []).slice(), MF = marks.map(function () { return { on: false, x: 0, y: 0 }; });
    function marksMake() { marks.forEach(function (k, i) { var m = model(kindOf(k.pic, 'temple'), PAL), y = hgt(k.x, k.z) - 0.03, a = new Toy.Acc(), sc = k.s || 1; stamp(a, m.a, 0, 0, 0, 0, sc, !!k.misty);
      var ms = new THREE.Mesh(a.geom(false), M.toy); ms.position.set(k.x, y, k.z); ms.rotation.y = k.ry || 0; ms.frustumCulled = false; ms.castShadow = !k.misty; ms.receiveShadow = true; ms.visible = false; world.add(ms); k.mesh = ms; k.y = y; k.top = m.h * sc; k.i = i; }); }
    function siteVis() { for (var mi = 0; mi < marks.length; mi++) { var mk = marks[mi], mv = near(mk.x, mk.z, 6) && !FARA; if (mk.mesh && mk.mesh.visible !== mv) mk.mesh.visible = mv; }
      for (var i = 0; i < sites.length; i++) { var s = sites[i], v = near(s.x, s.z, 6) && (!FARA || !!s.rec), m = v && !HIDEA, k; if (s.mesh && s.mesh.visible !== v) s.mesh.visible = v; s.vis = v; if (m === s.mist) continue; s.mist = m; for (k = 0; k < s.sp.length; k++) s.sp[k].visible = m; } }   // (from far away only the recommended ones, and from very far no mist: the flag of the page marks the place)

    // -- the trolls (task "village life") --
    // The land is full of SEATS: a place where one troll does one thing (a role at a workplace, the yard of a house that was won, a game in a meadow, a walk on a
    // footpath). Only the seats that the window shows are filled, the nearest first, up to the number of living trolls this device carries (CAP): so a close window
    // is busy wherever it looks, and nothing is paid for what is not seen. A job seat takes a troll whose job it is (the card of the troll says the same); the
    // other seats take whoever is free. A troll that the window left is put away (its model is kept for a while) and its seat is free again.
    // What a troll does is a SCRIPT: a list of small steps (go, act, carry, sit, say a picture ...) that its seat writes anew for every round, a little different
    // by the troll, the round and the day. Reduced motion: every troll stands still in a pose from the middle of its script.
    var LV = [0.42, 0.46, 0.5, 0.54, 0.58], PS = 1.4, NIGHT = SKY === 'night', HOUR = o.hour != null ? +o.hour : new Date().getHours(), DAYN = Math.floor(Date.now() / 864e5) * 7 + (o.visit || 0);
    var seats = [], byJob = {}, castAll = o.cast || [], castOf = {}, jobPtr = {}, restPtr = (o.visit || 0) * 3, bench = {}, benchL = [], CAP = 0, castT = 0, budSeat = null, budId = null, mark = null, markG = null, bubs = [], toys = [], castI = 0, boat = null, evT = 14, evN = 0, greetT = 0, frameN = 0, bal = null, launches = [], petsOn = [];
    castAll.forEach(function (c) { castOf[c.id] = c; if (c.bud) budId = c.id; (byJob[c.job] || (byJob[c.job] = [])).push(c); });
    if (!M.bub) { M.bub = sh.canvasTex(512, bubSheet); M.bubM = {}; }
    function capNow() { return RM ? Math.min(CAST[Math.min(4, TIER)], 18) : CAST[Math.min(4, TIER)]; }
    function Lw(w, lx, lz) { var s = SCALE[w.k]; return front(w, lz * s, lx * s); }
    function rnd(a, n, k) { return hash(a.id + n * 31, (k || 0) * 13 + DAYN); }
    function pick1(a, n, k, list) { return list[Math.floor(rnd(a, n, k) * list.length) % list.length]; }
    function seat(x, z, s) { s.x = x; s.z = z; s.who = null; s.cool = 0; if (s.k == null) s.k = -1; seats.push(s); return s; }
    function landLine(x0, z0, x1, z1) { for (var i = 1; i < 8; i++) if (landR(x0 + (x1 - x0) * i / 8, z0 + (z1 - z0) * i / 8) > 0.9) return false; return true; }
    function homeOf(a, x, z) { var b = null, bd = 26, i; for (i = 0; i < houses.length; i += 1) { var hs = houses[(i + a.id) % houses.length], d = Math.hypot(hs.x - x, hs.z - z); if (d < bd && d > 5 && landLine(x, z, hs.x, hs.z)) { bd = d; b = hs; if (d < 14) break; } } return b; }
    // the footpaths between the workplaces: a far walk goes along them (on its own side of the path)
    var linkOf = {}; LINKS.forEach(function (l, n) { linkOf[l[0] + '|' + l[1]] = n; });
    function nearW(x, z) { var b = -1, bd = 8.5, i; for (i = 0; i < WORK.length; i++) { var d = Math.hypot(WORK[i].f[0] - x, WORK[i].f[1] - z); if (d < bd) { bd = d; b = i; } } return b; }
    function route(x0, z0, p) { if (Math.hypot(p[0] - x0, p[1] - z0) < 10) return [p]; var i = nearW(x0, z0), j = nearW(p[0], p[1]); if (i < 0 || j < 0 || i === j) return [p];
      var prev = {}, q = [i], k, out = [], chain = []; prev[i] = -1;
      while (q.length) { k = q.shift(); if (k === j) break; LINKS.forEach(function (l) { var m = l[0] === k ? l[1] : l[1] === k ? l[0] : -1; if (m >= 0 && prev[m] === undefined) { prev[m] = k; q.push(m); } }); }
      if (prev[j] === undefined) return [p]; for (k = j; k !== i; k = prev[k]) chain.unshift([prev[k], k]);
      chain.forEach(function (c) { var n = linkOf[c[0] + '|' + c[1]], fw = n != null, pts = pathSegs[fw ? n : linkOf[c[1] + '|' + c[0]]].pts, m, e;
        for (m = 2; m < pts.length - 1; m += 3) { e = fw ? m : pts.length - 1 - m; var t = pts[Math.min(pts.length - 1, e + 1)], u = pts[Math.max(0, e - 1)], dx = t[0] - u[0], dz = t[1] - u[1], dl = Math.hypot(dx, dz) || 1, sd = fw ? 0.38 : -0.38; out.push([pts[e][0] - dz / dl * sd, pts[e][1] + dx / dl * sd]); } });
      out.push(p); return out; }

    // -- the scripts --
    function carry(T, k) { T.carry(k); if (T.prop) T.prop.scale.setScalar(PS); }
    function fin(a, tok) { if (a.tok === tok) a.ready = true; }
    function say(a, k) { var i = BUB.indexOf(k); if (i < 0 || RM || !a.on) return; var m = M.bubM[k]; if (!m) { var t = M.bub.clone(); t.repeat.set(0.25, 0.25); t.offset.set((i % 4) * 0.25, 0.75 - Math.floor(i / 4) * 0.25); t.needsUpdate = true; m = M.bubM[k] = bendify(new THREE.SpriteMaterial({ map: t, depthWrite: false, depthTest: false }), 'bub'); }
      var b = null; bubs.forEach(function (q) { if (q.a === a) b = q; }); if (!b) { if (bubs.length >= 10) return; b = { s: new THREE.Sprite(m), a: a }; b.s.renderOrder = 5; world.add(b.s); bubs.push(b); } b.s.material = m; b.t = time; }
    function goStep(a, st, tok) { var T = a.T, p = st[1], o2 = st[2] || {}, pts, len = 0, i, px = T.x, pz = T.z; T.stand(); if (o2.carry !== undefined) carry(T, o2.carry);
      pts = route(T.x, T.z, p); for (i = 0; i < pts.length; i++) { len += Math.hypot(pts[i][0] - px, pts[i][1] - pz); px = pts[i][0]; pz = pts[i][1]; }
      a.cur = st; a.skip = !!o2.skip; a.goEnd = p; a.goFace = o2.face; a.until = time + len / ((o2.run ? 2.4 : 1.2) * a.sc) * 1.6 + 4;
      T.path(pts, false, !!o2.run, function () { if (a.tok !== tok) return; a.skip = false; if (o2.face != null) T.turnTo(o2.face, function () { fin(a, tok); }); else fin(a, tok); }); }
    function run(a) { var T = a.T, st, n = 0;
      while (n++ < 14) {
        if (a.intr && a.intr.length) st = a.intr.shift(); else { if (!a.sp || a.pc >= a.sp.length) { a.sp = a.seat.gen(a, a.n++) || [['wait', 3]]; a.pc = 0; } st = a.sp[a.pc++]; }
        if (!st) continue; var op = st[0], x = st[1], tok = ++a.tok; a.cur = null; a.op = op;
        if (op === 'go') { goStep(a, st, tok); return; }
        if (op === 'act') { T.play(x, function () { fin(a, tok); }); a.until = time + (Troll3D.DUR[x] || 1) + 0.6; return; }
        if (op === 'wait') { a.until = time + x; return; }
        if (op === 'sit') { T.sit({ warm: !!st[2] }); a.until = time + x; return; }
        if (op === 'lie') { T.lie(); a.until = time + x; return; }
        if (op === 'sleep') { T.sleep(); a.until = time + x; return; }
        if (op === 'face') { T.turnTo(typeof x === 'number' ? x : Math.atan2(x[0] - T.x, x[1] - T.z), function () { fin(a, tok); }); a.until = time + 1.6; return; }
        if (op === 'hide') { a.hid = true; T.root.visible = false; a.until = time + x; return; }
        if (op === 'ride') { a.ride = { w: x, g: st[3] || 0 }; T.stop(); T.sit(); a.until = time + st[2]; return; }
        if (op === 'sync') { a.until = Math.ceil((time - st[2] + 0.25) / x) * x + st[2]; return; }
        if (op === 'follow') { var b = x.who; if (b && b.on) { T.stand(); T.follow(b.T); a.until = time + st[2]; return; } continue; }
        if (op === 'end') { a.done = true; a.until = time + 99; return; }
        if (op === 'stand') T.stand(); else if (op === 'stop') T.stop(); else if (op === 'carry') carry(T, x); else if (op === 'say') say(a, x); else if (op === 'at') { T.stop(); T.place(x[0], x[1], st[2]); }
        else if (op === 'y') a.yOff = x; else if (op === 'show') { a.hid = false; T.root.visible = a.on; } else if (op === 'off') { a.ride = null; T.stand(); }
        else if (op === 'look') T.lookAt(x === 'cam' ? { x: cam.position.x, y: 2, z: cam.position.z } : null); else if (op === 'fx') x(a);
      } a.until = time + 0.5; }
    // something happens to a troll in the middle of its script (a greeting, a tap, "show me"): these steps first; then the step it was in again, or the script anew
    function hard(a) { return a.hid || a.yOff > 0 || !!a.ride; }
    function interrupt(a, steps, redo) { var T = a.T, cur = a.cur; if (hard(a)) { a.ride = null; a.yOff = 0; a.hid = false; var p = a.seat.p0 || [a.seat.x, a.seat.z]; T.place(p[0], p[1]); redo = false; }
      T.stop(); T.stand(); a.tok++; a.skip = false; a.intr = steps.slice(); if (redo && cur) a.intr.push(cur); else { a.sp = null; } a.until = 0; a.ready = true; }
    function rmPose(a) { var sp = a.seat.gen(a, a.n) || [], i, q = { mood: 'happy' }, T = a.T, st, pl = false;
      for (i = 0; i < sp.length; i++) { st = sp[i]; if ((st[0] === 'go' || st[0] === 'at') && !pl) { pl = true; T.place(st[1][0], st[1][1], st[0] === 'at' ? st[2] : st[2] && st[2].face != null ? st[2].face : undefined); } else if (st[0] === 'carry' && st[1] && !q.carry) q.carry = st[1]; else if (st[0] === 'act') { q.act = st[1]; q.u = 0.5; break; } else if (st[0] === 'sit') { q.sit = 1; break; } else if (st[0] === 'lie' || st[0] === 'sleep') { q.lie = 1; break; } }
      q.heading = T.heading; T.root.position.y = hgt(T.x, T.z); T.pose(q); }

    // -- the seats of a workplace: every role is a cycle of several steps with the things of the work --
    function workSeats(w) { var k = w.k, tb = w.ry + PI, out = w.ry, R = [];
      function p(lx, lz) { return Lw(w, lx, lz); }
      // a troll at work is seen from its side, never from its back: it stands beside the thing (on the side that is away from the building, a little behind it)
      function by(tx, tz, d, side, o2) { var P = p(tx, tz), c1, c2, s; d = d || 0.95; c1 = [P[0] + d, P[1] - 0.3 * d]; c2 = [P[0] - d, P[1] - 0.3 * d]; s = side ? (side > 0 ? c1 : c2) : Math.hypot(c1[0] - w.x, c1[1] - w.z) > Math.hypot(c2[0] - w.x, c2[1] - w.z) ? c1 : c2; o2 = o2 || {}; o2.face = Math.atan2(P[0] - s[0], P[1] - s[1]); return ['go', s, o2]; }
      function to(lx, lz, tx, tz, o2) { var a = p(lx, lz), q = p(tx, tz); o2 = o2 || {}; o2.face = Math.atan2(q[0] - a[0], q[1] - a[1]); return ['go', a, o2]; }
      function stand(lx, lz, h) { return ['go', p(lx, lz), { face: h == null ? out * 0.5 : h }]; }
      function act(n) { return ['act', n]; } function car(n) { return ['carry', n]; } function sy(n) { return ['say', n]; } function wt(s) { return ['wait', s]; }
      var hi = [['look', 'cam'], act('wave'), ['look', null]];
      function role(first, gen, o2) { o2 = o2 || {}; o2.gen = gen; o2.kind = 'work'; o2.k = w.i; o2.pri = o2.v ? 2 : 1; o2.p0 = first[1]; o2.h0 = first[2] && first[2].face != null ? first[2].face : out; R.push(o2); }
      // a delivery to another workplace (only when it is open): the thing in the hands, the walk along the footpaths, the handing over, a picture, a wave
      function bring(k2, tx, tz, prop, icon, d) { var w2 = WORK[k2]; if (!w2 || !w2.open) return null; var P = Lw(w2, tx, tz), s; d = d || 1.0; s = [P[0] + (P[0] > w2.x ? d : -d), P[1] - 0.3 * d]; return [car(prop), ['go', s, { face: Math.atan2(P[0] - s[0], P[1] - s[1]) }], act('give'), car(null), sy(icon)].concat(hi); }
      function bed(a, n, j) { return [-0.8, 0.8][Math.floor(rnd(a, n, j) * 2) % 2]; }
      function ring(i0) { return function (a, n) { var st = [], i; for (i = 0; i <= 8; i++) { var an = (i0 + i) * PI / 4; st.push(['go', p(Math.sin(an) * 3.0, Math.cos(an) * 3.0), { run: true }]); } st.push(['face', 0], act('cheer'), wt(1.5)); return st; }; }
      if (k === 'camp') { var F = p(1.45, 0.9), fs = function (dx, dz) { return ['go', [F[0] + dx, F[1] + dz], { face: Math.atan2(-dx, -dz) }]; };
        role(by(-1.6, 1.3), function () { return [by(-1.6, 1.3), car('axe'), act('chop'), act('chop'), act('wipe'), car('stick'), fs(-1.15, 0.35), act('give'), car(null), sy('fire'), wt(1.5)]; });
        role(fs(1.3, -0.3), function (a, n) { return NIGHT && n % 2 ? [fs(1.5, 0.3), ['sleep', 16], ['stand'], act('yawn')] : [fs(1.3, -0.3), car('stick'), ['sit', 6, true], sy(n % 2 ? 'note' : 'loaf'), ['sit', 3, true], ['stand'], car(null), act('stretch'), wt(1)]; });
        role(fs(0.45, -1.25), function () { return [fs(0.45, -1.25), ['sit', 3, true], sy('note'), ['sit', 3, true], sy('note'), ['stand'], act('sway'), act('clap')]; }, { v: 1 });
        role(fs(-0.6, 1.25), function () { return [fs(-0.6, 1.25), ['sleep', 20], ['stand'], act('yawn')]; }, { v: 1, when: 'night' });
      } else if (k === 'garden') {
        role(by(-1.9, 0.6), function (a, n) { var b1 = bed(a, n, 1); return [by(-1.9, 0.6), act('pickup'), car('can'), by(-0.8, 0.75, 1.0, -1), act('water'), act('water'), by(0, 1.15, 0.9), act('water'), car(null), act('wipe')]; });
        role(by(0.8, 0.8), function (a, n) { var b1 = bed(a, n, 3), d = bring(6, 1.9, 1.0, 'basket', 'apple') || bring(0, 1.45, 0.9, 'basket', 'carrot', 1.4); return [by(0.8, 0.8, 1.0, 1), act('pull'), car('carrot'), sy('carrot'), act('proud'), by(1.95, -0.7, 1.0), car('basket')].concat(n % 2 && d ? d : [act('nod'), car(null)]); });
      } else if (k === 'bakery') {
        role(by(1.9, 1.5), function () { return [by(1.9, 1.5), act('knead'), act('knead'), car('dough'), by(-2.1, 1.6), act('give'), car(null), wt(1.2), act('wipe'), act('pickup'), car('loaf'), sy('loaf'), by(1.9, 1.5), act('give'), car(null)]; });
        role(by(1.9, 1.5, 1.6), function (a, n) { var d = (n % 2 ? bring(6, -0.75, 1.3, 'loaf', 'loaf') : null) || bring(0, 1.45, 0.9, 'loaf', 'heart', 1.4); return [by(1.9, 1.5, 0.95, -1), act('pickup')].concat(d || [car('loaf'), ['face', 0], act('proud'), car(null)]); });
      } else if (k === 'fountain') {
        role(by(0, 0, 2.8, -1), function () { return [by(0, 0, 2.8, -1), act('splash'), sy('drop'), act('jump'), act('splash'), wt(1)]; });
        role(by(0, 0, 2.8, 1), function () { var d = bring(1, -1.9, 0.6, 'bucket', 'drop'); return [by(0, 0, 2.8, 1), act('pickup')].concat(d || [car('bucket'), ['face', 0], act('nod'), car(null)]); });
        role(['go', p(0, 3.0)], ring(0), { v: 1, when: 'day' }); role(['go', p(-3.0, 0)], ring(6), { v: 1, when: 'day' });
        role(stand(-1.5, 1.85), function () { return [stand(-1.5, 1.85, out), ['at', p(-1.5, 1.25), out], ['y', 0.3], ['sit', 8], sy('sun'), ['sit', 3], ['y', 0], ['stand'], ['at', p(-1.5, 1.85), out], act('stretch')]; }, { v: 1 });
        if (HOUR >= 16 || SKY !== 'day') [-1.3, 0, 1.3].forEach(function (dx, i) { role(stand(dx, 3.6 + (i % 2) * 0.5), function (a, n) { return [stand(dx, 3.6 + (i % 2) * 0.5, (i - 1) * -0.4), act('dance'), sy('note'), n % 2 ? act('clap') : act('sway')]; }, { v: 1 }); });   // a dance in the square, towards evening
      } else if (k === 'workshop') {
        role(by(-0.3, 1.85), function (a, n) { var hb = nextH && n % 3 === 2 && Math.hypot(nextH.x - w.x, nextH.z - w.z) < 40 && landLine(w.f[0], w.f[1], nextH.x, nextH.z), f = hb ? [nextH.x + 2.1, nextH.z + 0.6] : null;
          return [by(-0.3, 1.85), car('saw'), act('saw'), act('saw'), act('wipe'), car('plank')].concat(hb ? [['go', f, { face: -PI / 2 - 0.3 }], act('give'), car('hammer'), act('hammer'), act('hammer'), car(null), sy('star')] : [by(2.9, 1.9, 1.15), act('give'), car('hammer'), act('hammer'), act('hammer'), car(null), sy('star')]); });
        role(by(1.7, 1.0), function () { return [by(1.7, 1.0), car('hammer'), act('hammer'), act('hammer'), act('nod'), car(null), by(-1.75, 1.2), act('pickup'), car('plank'), by(-0.3, 1.85, 0.95, -1), act('give'), car(null), act('wipe')]; });
      } else if (k === 'school') {
        role(by(-1.9, 1.6), function (a, n) { return [by(-1.9, 1.6), act('write'), act('write'), ['face', out * 0.5], sy(pick1(a, n, 1, ['star', 'n3', 'sun', 'flower'])), act('talk'), wt(1)]; });
        role(to(0, 1.8, 0, 0), function () { return [to(0, 1.8, 0, 0), act('door'), car('books'), by(-1.9, 1.6, 1.7), act('give'), car(null)].concat(hi); });
        role(stand(0.6, 3.0), function (a) { return [stand(0.6 + (a.seed - 0.5), 3.0, -0.5), car('book'), act('read'), act('nod'), sy('star'), car(null), act('clap'), ['sit', 4], ['stand']]; }, { v: 1 });
      } else if (k === 'market') {
        role(['go', p(0, -0.62), { face: out }], function (a, n) { return [['at', p(0, -0.62), out], act('weigh'), act('give'), sy(pick1(a, n, 1, ['apple', 'carrot', 'loaf']))].concat(hi, [wt(1.5)]); });
        role(by(1.9, 1.0), function () { return [by(1.9, 1.0), act('pickup'), car('basket'), by(-1.9, 0.9), act('give'), car(null), act('nod'), wt(1)]; });
        role(to(0.7, 1.6, 0.7, 0.2), function (a, n) { var hm = homeOf(a, w.x, w.z); return [to(0.7, 1.6, 0.7, 0.2), sy(pick1(a, n, 2, ['apple', 'carrot', 'loaf'])), act('give'), act('pickup'), car('basket'), ['face', 0], act('wave')].concat(hm ? [['go', front(hm, 1.5), { skip: a.c.lv < 3, face: hm.ry + PI }], act('door'), ['hide', 1], ['end']] : [['go', p(0.7 + (a.seed - 0.5) * 3, 3.4), {}], car(null), wt(2)]); }, { v: 1 });
      } else if (k === 'mill') {
        role(by(1.7, 1.05), function (a, n) { var d = n % 2 ? bring(2, 1.9, 1.5, 'flour', 'loaf') : null; return [by(1.7, 1.05), act('pickup'), car('sack'), to(0, 1.9, 0, 0), act('door'), ['hide', 1.6], car('flour'), ['show'], ['face', out]].concat(d || [by(-1.7, 1.0), act('give'), car(null), act('wipe')]); });
        role(by(-1.7, 1.0), function () { return [by(-1.7, 1.0), act('pickup'), car('flour'), ['face', 0], act('proud'), by(1.7, 1.05), act('give'), car(null), act('wipe'), wt(1)]; });
      } else if (k === 'light') {
        role(to(0, 1.7, 0, 0), function () { var top = p(0, 0.62), dn = p(0, 1.7); return [to(0, 1.7, 0, 0), act('door'), ['hide', 1.2], ['at', top, out * 0.5], ['y', 3.42 * SCALE.light], ['show'], car('spyglass'), act('spy'), sy('fish'), act('wave'), act('spy'), car(null), ['hide', 1], ['at', dn, out], ['y', 0], ['show'], act('stretch'), wt(2)]; });
        role(stand(1.5, 2.3), function () { return [stand(1.5, 2.3)].concat(hi, [car(NIGHT ? 'lantern' : 'bucket'), stand(-1.5, 2.3), act('nod'), car(null), wt(1.5)]); }, { v: 1 });
      } else if (k === 'wheel') {
        [0, 4].forEach(function (g) { role(stand(g ? 0.5 : -0.2, 1.45), function () { return [to(g ? 0.5 : -0.2, 1.45, 0, 0), act('hop'), ['ride', w, 11, g], ['off'], ['at', p(g ? 0.5 : -0.2, 1.45), out], act('cheer'), sy('star'), wt(1)]; }, { v: 1 }); });
        role(stand(-1.6, 2.4), function () { return [stand(-1.6, 2.4, 0.5), act('clap'), act('cheer')].concat(hi, [wt(1.5)]); });
        role(stand(1.5, 1.9), function () { return [stand(1.5, 1.9, out * 0.5), car('ticket'), act('give'), car(null), act('wave'), wt(2)]; });
      } else if (k === 'castle') {
        role(stand(-2.3, 2.4), function () { return [car('flag'), stand(-2.3, 2.4, 0), act('salute'), stand(2.3, 2.4, 0), act('salute'), act('march')]; });
        role(stand(0.95, 1.6), function () { return [stand(0.95, 1.6, 0), act('salute'), wt(2.5), act('march'), ['look', 'cam'], wt(2), ['look', null]]; });
      } else if (k === 'rocket') {
        role(by(0, 0, 1.55, 1), function (a, n) { var st = [by(0, 0, 1.55, 1), car('wrench'), act('twist'), act('twist'), act('wipe'), car(null)]; return n % 2 === 1 ? st.concat([by(0, 0, 2.7, 1), sy('n3'), wt(1), sy('n2'), wt(1), sy('n1'), wt(1), ['fx', function () { launch(w); }], act('cheer'), act('clap'), wt(5)]) : st.concat([act('nod')]); });
        role(by(1.35, 0.5), function () { return [by(1.35, 0.5), act('pickup'), car('bucket'), by(0, 0, 1.55, -1), act('give'), car(null), act('nod'), wt(1)]; });
      }
      R.forEach(function (r) { seat(r.p0[0], r.p0[1], r); }); }
    // the yard of a house that was won: somebody lives there
    function homeSeat(hs, i) { var f = front(hs, 1.75), out = hs.ry;
      seat(f[0], f[1], { kind: 'home', pri: 2, p0: f, h0: out, gen: function (a, n) { var r = Math.floor(rnd(a, n, i) * 7), side = front(hs, 1.9, 1.3);
        if (NIGHT) return n % 2 ? [['go', front(hs, 1.3), { face: out }], ['carry', 'lantern'], ['sit', 9], ['say', 'star'], ['sit', 4], ['stand']] : [['go', side, {}], ['lie', 10], ['say', 'star'], ['lie', 3], ['stand']];
        if (r === 0) return [['go', f, { face: out + 0.6 }], ['carry', 'broom'], ['act', 'sweep'], ['go', front(hs, 1.9, -0.9), { face: out - 0.5 }], ['act', 'sweep'], ['carry', null], ['act', 'wipe']];
        if (r === 1) return [['carry', 'can'], ['go', side, { face: out + PI }], ['act', 'water'], ['say', 'flower'], ['carry', null], ['wait', 1]];
        if (r === 2 && hs.ln) return [['carry', 'cloth'], ['go', [hs.ln[0], hs.ln[1] - 0.55], { face: 0 }], ['act', 'hang'], ['act', 'hang'], ['carry', null], ['act', 'nod']];
        if (r === 3) return [['go', front(hs, 1.3), { face: out }], ['sit', 7], ['say', pick1(a, n, 2, ['sun', 'note', 'flower'])], ['sit', 3], ['stand']];
        if (r === 4) return [['at', front(hs, 1.2), out], ['hide', 1.4], ['show'], ['act', 'door'], ['go', f, { face: out }], ['act', 'stretch'], ['look', 'cam'], ['act', 'wave'], ['look', null]];
        if (r === 5 && hs.nb) return [['go', front(hs.nb, 2.4, 0.5), { face: hs.nb.ry + PI, skip: a.c.lv < 3 }], ['act', 'wave'], ['act', 'talk'], ['say', 'heart'], ['go', f, {}]];
        return [['go', f, { face: out }], ['look', 'cam'], ['act', pick1(a, n, 3, ['wave', 'hop', 'dance'])], ['look', null], ['wait', 2]]; } }); }
    // games and rest in the meadows and at the ponds
    function ballMake() { var ac = new Toy.Acc(); ac.add(Toy.sph(0.2, 12, 10), null, '#ff5a8a', NA); ac.add(new THREE.TorusGeometry(0.202, 0.025, 5, 16), TR(0, 0, 0, 0, 1, 1, 1, PI / 2), '#ffffff', NA); var m = new THREE.Mesh(ac.geom(false), M.toy); m.castShadow = true; m.frustumCulled = false; m.visible = false; world.add(m); return m; }
    function playSeats() { var ms = MEADOW.filter(function (m) { return inLand(m[0], m[1]); });
      ms.forEach(function (m, i) { var kind = Math.floor(hash(i, DAYN * 3 + 1) * 4) % 4, x = m[0], z = m[1], A = [x - 1.6, z], B = [x + 1.6, z], sA, sB;
        if (kind === 0 || NIGHT) seat(x, z, { kind: 'play', pri: 3, gen: function (a, n) { return [['go', [x + (rnd(a, n, 1) - 0.5) * 2.4, z + (rnd(a, n, 2) - 0.5) * 2.4], { skip: !NIGHT }], ['lie', 9], ['say', NIGHT ? 'star' : 'sun'], ['lie', 4], ['stand'], ['act', 'stretch']]; } });
        else if (kind === 1) { var per = 2.2, toy = { m: null, a: A, b: B, per: per };   // a ball goes between two
          sA = seat(A[0], A[1], { kind: 'play', pri: 3, p0: A, h0: PI / 2, gen: function () { return [['go', A, { face: PI / 2 }], ['sync', per * 2, -0.45], ['act', 'throw'], ['sync', per * 2, per - 0.35], ['act', 'catch']]; } });
          sB = seat(B[0], B[1], { kind: 'play', pri: 3, p0: B, h0: -PI / 2, gen: function () { return [['go', B, { face: -PI / 2 }], ['sync', per * 2, per - 0.45], ['act', 'throw'], ['sync', per * 2, -0.35], ['act', 'catch']]; } }); toy.sa = sA; toy.sb = sB; toys.push(toy); }
        else if (kind === 2) {   // tag: one runs, one runs after it
          sA = seat(x, z, { kind: 'play', pri: 3, gen: function (a, n) { var st = [], j; for (j = 0; j < 4; j++) { var an = rnd(a, n, j) * 6.3, px = x + Math.cos(an) * 3, pz = z + Math.sin(an) * 3; if (inLand(px, pz)) st.push(['go', [px, pz], { run: true }]); } st.push(['act', 'cheer'], ['wait', 1.5]); return st; } });
          seat(x + 1.5, z + 1, { kind: 'play', pri: 3, gen: function (a, n) { return sA.who ? [['follow', sA, 9], ['stop'], ['act', 'hop'], ['say', 'hi'], ['wait', 1]] : [['go', [x + 1.5, z + 1], {}], ['look', 'cam'], ['act', 'wave'], ['look', null], ['wait', 3]]; } }); }
        else {   // two talk, with pictures
          seat(A[0] + 0.85, z, { kind: 'play', pri: 3, p0: [x - 0.75, z], h0: PI / 2, gen: function (a, n) { return [['go', [x - 0.75, z], { face: PI / 2 }], ['act', 'talk'], ['say', pick1(a, n, 1, ['sun', 'fish', 'flower', 'apple', 'ball'])], ['wait', 2.4], n % 3 === 2 ? ['act', 'five'] : ['act', 'nod']]; } });
          seat(B[0] - 0.85, z, { kind: 'play', pri: 3, p0: [x + 0.75, z], h0: -PI / 2, gen: function (a, n) { return [['go', [x + 0.75, z], { face: -PI / 2 }], ['wait', 2.4], ['act', 'talk'], ['say', pick1(a, n, 2, ['heart', 'star', 'note', 'loaf', 'carrot'])], n % 3 === 2 ? ['act', 'five'] : ['act', 'nod']]; } }); } });
      ponds.forEach(function (pd, i) { var AN = [-1.2, -1.9, 0.1, 3.0, -0.5, -2.6, 0.6, 2.5], j, px, pz; for (j = 0; j < 8; j++) { px = pd.x + Math.cos(AN[j]) * (pd.r * 1.25 + 0.5); pz = pd.z + Math.sin(AN[j]) * (pd.r * 1.25 + 0.5); if (inLand(px, pz) && free(px, pz, 0.3)) break; } if (j === 8) return;
        seat(px, pz, { kind: 'play', pri: 3, p0: [px, pz], gen: function (a, n) { var got = rnd(a, n, 4) < 0.45; return [['go', [px, pz], { face: Math.atan2(pd.x - px, pd.z - pz) }], ['carry', 'fishrod'], ['wait', 5], ['act', 'tug']].concat(got ? [['carry', 'fish'], ['say', 'fish'], ['act', 'cheer'], ['carry', null]] : [['wait', 2], ['act', 'tug'], ['carry', null], ['act', 'oops']]); } }); }); }
    var LPROP = [['basket', 'carrot'], ['loaf', 'stick'], ['bucket', 'loaf'], ['carrot', 'bucket'], ['plank', 'bucket'], ['books', 'book'], ['basket', 'basket'], ['flour', 'sack'], ['fish', 'bucket'], ['ticket', 'sack'], ['flag', 'basket'], ['wrench', 'flag'], ['book', 'flour']];
    function seatsMake() { var i, j;
      WORK.forEach(function (w) { if (w.open) workSeats(w); });
      houses.forEach(function (hs, n) { if (hash(n, 41) < 0.62) { if (hash(n, 43) < 0.5) { var ln = front(hs, 0.5, 2.15); if (inLand(ln[0], ln[1])) hs.ln = ln; } homeSeat(hs, n); } });
      playSeats();
      // somebody on every footpath between two open workplaces, bringing something (by night: with a lantern)
      LINKS.forEach(function (l, n) { var wa = WORK[l[0]], wb = WORK[l[1]]; if (!wa.open || !wb.open) return; var pts = pathSegs[n].pts, mid = pts[pts.length >> 1], pr = LPROP[n] || ['basket', 'basket'];
        seat(mid[0], mid[1], { kind: 'walk', pri: 2, p0: mid, gen: function (a, n2) { var fw = (n2 + n) % 2 === 0, w2 = fw ? wb : wa; return [['carry', NIGHT ? 'lantern' : pr[fw ? 0 : 1]], ['go', [w2.f[0] + (a.seed - 0.5) * 2.4, w2.f[1] + 0.9], { skip: !NIGHT && a.c.lv < 2, face: w2.ry + PI }], ['act', 'give'], ['carry', null], ['say', n2 % 2 ? 'heart' : 'star'], ['look', 'cam'], ['act', 'wave'], ['look', null], ['wait', 1.5]]; } }); });
      // the companion lives at the camp
      var c0 = WORK[0], bn = [front(c0, 4.6, -1.7), front(c0, 5.2, 1.2), front(c0, 3.7, -3.2)];
      budSeat = seat(bn[0][0], bn[0][1], { kind: 'bud', pri: 0, pin: 1, id: function () { return budId; }, p0: bn[0], h0: 0.2, gen: function (a, n) { var nd = bn[(n + Math.floor(rnd(a, n, 1) * 3)) % 3], r = rnd(a, n, 2);
        return [['go', nd, { skip: r > 0.6 }]].concat(r < 0.3 ? [['look', 'cam'], ['act', 'wave'], ['look', null]] : r < 0.5 ? [['sit', 5], ['say', 'heart'], ['stand']] : r < 0.7 ? [['act', 'dance']] : r < 0.85 ? [['look', 'cam'], ['act', 'hop'], ['say', 'hi'], ['look', null]] : [['act', 'stretch'], ['wait', 2]]); } });
      // the newest troll is welcomed at the camp, in the first half minute of a visit
      var nw = o.newest != null && o.newest !== budId && castAll.length >= (o.walkIn ? 2 : 3) && castOf[o.newest] ? o.newest : null;
      if (nw != null && !RM) { var wc = Lw(c0, -0.4, 4.4), stroll = function (a, n) { return [['go', [wc[0] + (rnd(a, n, 1) - 0.5) * 5, wc[1] + (rnd(a, n, 2) - 0.2) * 3], {}], ['look', 'cam'], ['act', pick1(a, n, 3, ['wave', 'hop', 'nod'])], ['look', null], ['wait', 2]]; };
        var wIn = o.walkIn ? Lw(c0, 1.6, 12.5) : null; if (wIn && !inLand(wIn[0], wIn[1])) wIn = Lw(c0, 0.6, 9);   // (the hub) it walks in from the road to the camp, after the moment of a new house
        seat(wc[0], wc[1], { kind: 'guest', pri: 0, pin: 1, until: 30 + (o.walkIn ? o.walkIn.wait : 0), id: nw, p0: wIn || wc, h0: c0.ry, gen: function (a, n) { return time > 34 + (o.walkIn ? o.walkIn.wait : 0) ? stroll(a, n) : (n === 0 && wIn ? [['wait', o.walkIn.wait]] : []).concat([['go', wc, { face: c0.ry }], ['act', 'proud'], ['look', 'cam'], ['act', 'wave'], ['look', null], ['act', 'cheer'], ['wait', 1]]); } });
        [-1.5, 1.5].forEach(function (dx, q) { var gp = [wc[0] + dx, wc[1] + 0.9]; seat(gp[0], gp[1], { kind: 'guest', pri: 0, pin: 1, until: 26, p0: gp, gen: function (a, n) { return time > 34 ? stroll(a, n) : [['go', gp, { face: Math.atan2(wc[0] - gp[0], wc[1] - gp[1]) }], ['act', 'clap'], ['say', q ? 'heart' : 'star'], ['act', 'cheer'], ['act', n % 2 ? 'five' : 'wave'], ['wait', 0.6]]; } }); }); }
      // a parade to a workplace that opened since the last visit of this device
      if (o.parade && NOPEN >= 2 && !RM) { var wn = WORK[NOPEN - 1], ln = -1; LINKS.forEach(function (l, n) { if ((l[0] === wn.i && WORK[l[1]].open) || (l[1] === wn.i && WORK[l[0]].open)) ln = ln < 0 ? n : ln; });
        if (ln >= 0) { var pp = pathSegs[ln].pts, rev = LINKS[ln][0] === wn.i; for (i = 0; i < 4; i++) (function (q) { var e = Math.min(pp.length - 1, 4 + q * 3), st0 = pp[rev ? pp.length - 1 - e : e], spot = [wn.f[0] + (q - 1.5) * 1.3, wn.f[1] + 1.2];
          seat(st0[0], st0[1], { kind: 'guest', pri: 0, pin: 1, until: 20, p0: st0, gen: function (a, n) { return n > a.n0 ? [['go', [spot[0] + (rnd(a, n, 1) - 0.5) * 2, spot[1] + rnd(a, n, 2) * 1.5], {}], ['act', pick1(a, n, 3, ['cheer', 'clap', 'dance'])], ['say', 'star'], ['wait', 1.5]] : [['carry', 'flag'], ['go', spot, { face: wn.ry + PI }], ['act', 'cheer'], ['say', 'star'], ['act', 'clap'], ['carry', null]]; } }); })(i); } }
      // the neighbour of every house (for a visit), and a washing line beside some houses
      for (i = 0; i < houses.length; i++) { var h1 = houses[i], bd = 7.5; for (j = 0; j < houses.length; j++) if (j !== i) { var d = Math.hypot(houses[j].x - h1.x, houses[j].z - h1.z); if (d < bd && d > 2.5) { bd = d; h1.nb = houses[j]; } } }
    }

    // -- who is out: the seats the window shows are filled, the trolls it left are put away --
    function actorOf(id) { for (var i = 0; i < actors.length; i++) if (actors[i].id === id) return actors[i]; return null; }
    function rigOf(c, sc) { var T = bench[c.id]; if (T) { delete bench[c.id]; benchL.splice(benchL.indexOf(c.id), 1); return T; }
      T = Troll3D.create(o.specOf(c.id), { look: M.look, scale: sc }); T.cam = cam; T.mesh.castShadow = true; T.mesh.frustumCulled = false; if (T.blob) { bendify(T.blob.material, 'blob'); T.blob.material.color.set('rgb(' + PAL.blob + ')'); } if (T.cards) bendify(T.cards.mat, 'card'); T.avoid = avoid; T.onDirty = function () { dirty = true; }; st.rigs++; return T; }
    function actorNew(s, c) { var sc = LV[Math.max(0, Math.min(4, (c.lv || 1) - 1))] * (c.id === budId ? 1.08 : 1), T = rigOf(c, sc), n0 = Math.floor(hash(c.id, DAYN) * 5), p = s.p0 || [s.x, s.z];
      var a = { id: c.id, c: c, T: T, seat: s, role: s.kind === 'bud' ? 'bud' : s.kind, sc: sc, on: true, n: n0, n0: n0, pc: 0, sp: null, ready: true, until: 0, intr: null, seed: hash(c.id, 3), yOff: 0, hid: false, farT: 0, greetT: time + 4, lookT: time + 3 + hash(c.id, 5) * 6, tok: 0, op: '' };
      s.who = a; T.stop(); T.stand(); carry(T, null); T.lookAt(null); T.root.visible = true; T.place(p[0] + (hash(c.id, 8) - 0.5) * 0.5, p[1] + (hash(c.id, 9) - 0.5) * 0.5, s.h0 == null ? a.seed * 6 : s.h0); T.root.position.y = hgt(T.x, T.z); world.add(T.root); actors.push(a); if (RM || TIER >= 4) rmPose(a); dirty = true; return a; }
    function retire(a) { var i = actors.indexOf(a); if (i >= 0) actors.splice(i, 1); if (a.seat.who === a) { a.seat.who = null; a.seat.cool = RM ? 0 : time + 1.5; } a.T.stop(); a.T.carry(null); a.T.lookAt(null); a.T.root.visible = false; if (a.T.root.parent) a.T.root.parent.remove(a.T.root); if (mark && mark.a === a) markOff(); bubs.forEach(function (b) { if (b.a === a) b.t = -9; }); petsOn = petsOn.filter(function (q) { if (q.a !== a) return true; if (q.p.root.parent) q.p.root.parent.remove(q.p.root); try { q.p.dispose(); } catch (e) {} return false; });
      bench[a.id] = a.T; benchL.push(a.id); while (benchL.length > 8) { var old = benchL.shift(), T = bench[old]; delete bench[old]; try { T.onDirty = null; T.dispose(); } catch (e) {} } dirty = true; }
    function whoFor(s) { var i, c, l;
      if (s.id != null) { c = castOf[typeof s.id === 'function' ? s.id() : s.id]; return c && !actorOf(c.id) ? c : null; }
      if (s.kind === 'work' && !s.v) { l = byJob[s.k] || []; for (i = 0; i < l.length; i++) { c = l[((jobPtr[s.k] || 0) + i) % l.length]; if (c.id !== budId && !actorOf(c.id)) { jobPtr[s.k] = (jobPtr[s.k] || 0) + i + 1; return c; } } return null; }
      for (i = 0; i < castAll.length; i++) { c = castAll[(restPtr + i) % castAll.length]; if (c.id !== budId && !actorOf(c.id)) { restPtr += i + 1; return c; } } return null; }
    function active(s) { return (!s.when || s.when === (NIGHT ? 'night' : 'day')) && (s.until == null || time < s.until) && time >= s.cool && !s.tmp; }
    function fill(nMax) { if (HIDEA) return false; var fx = CX, fz = CZ - 5 * D / D0, c = [], i, made = 0;
      for (i = 0; i < seats.length; i++) { var s = seats[i]; if (!s.who && active(s) && (s.pin || near(s.x, s.z, 1))) { s.sc = s.pri * 5 + Math.hypot(s.x - fx, s.z - fz) + (NIGHT && s.kind === 'work' && s.k > 0 ? 6 : 0); c.push(s); } }
      c.sort(function (p, q) { return p.sc - q.sc; });
      for (i = 0; i < c.length && made < nMax && actors.length < CAP; i++) { var w = whoFor(c[i]); if (w) { actorNew(c[i], w); made++; } }
      return made >= nMax && actors.length < CAP; }
    function casting() { CAP = capNow(); while (actors.length > CAP) { var fa = null, fd = -1; actors.forEach(function (b) { if (b.role === 'bud' || (mark && mark.a === b)) return; // (the troll the child asked to see is never the one that leaves)
        var d = Math.hypot(b.T.x - CX, b.T.z - CZ + 4); if (d > fd) { fd = d; fa = b; } }); if (!fa) break; retire(fa); }
      actors.slice().forEach(function (a) { if (a.role === 'bud' || (a.pin && time < a.pin) || (a.seat.pin && a.seat.until != null && time < a.seat.until + 8)) return; var far = !near(a.T.x, a.T.z, 9); if (a.done || (far && (a.farT += 1) > 5)) retire(a); else if (!far) a.farT = 0; });
      fill(1); petsCast(); }
    // -- the pets walk with their trolls: the animals of the companion, and of the nearest other trolls that have one (three animals at most) --
    function petsCast() { if (!window.Pets || !o.petsOf || RM || TIER >= 3 || HIDEA) return; if (petsOn.length >= 3) return; var best = null, bd = 1e9;
      actors.forEach(function (a) { if (a.petT || !a.on || hard(a)) return; var d = a.role === 'bud' ? -1 : Math.hypot(a.T.x - CX, a.T.z - (CZ - 4)); if (d < bd) { bd = d; best = a; } });
      if (!best || bd > 14) return; best.petT = 1; var l = o.petsOf(best.id) || []; if (!l.length) return;
      try { if (!M.petLook) { M.petLook = Pets.Look(); ['mat', 'still', 'out'].forEach(function (k) { if (M.petLook[k]) bendify(M.petLook[k], 'pet' + k); }); M.petLook.set(PAL); }
        var d0 = l[0], p = Pets.create(d0.kind, { variant: d0.variant || 0, scale: 0.4, look: M.petLook, avoid: avoid }); if (p.blob) { bendify(p.blob.material, 'blob'); p.blob.material.color.set('rgb(' + PAL.blob + ')'); } if (p.mesh) { p.mesh.frustumCulled = false; p.mesh.castShadow = true; }
        p.place(best.T.x + 0.9, best.T.z + 0.4, 0); p.follow(best.T); world.add(p.root); petsOn.push({ p: p, a: best }); } catch (e) {} }

    // -- "show me": a troll is found, brought out if it was inside, and marked for a few seconds --
    function markOff() { mark = null; if (markG) markG.visible = false; }
    function markOn(a) { if (!markG) { var ac = new Toy.Acc(), ac2 = new Toy.Acc(); ac.add(new THREE.TorusGeometry(1.0, 0.1, 6, 30), TR(0, 0.1, 0, 0, 1, 1, 1, PI / 2), '#ffd23f', NA); ac2.add(new THREE.ConeGeometry(0.36, 0.6, 12), TR(0, 0, 0, 0, 1, 1, 1, PI), '#ff4f7a', NA); ac2.add(Toy.rbox(0.22, 0.42, 0.22, 0.06), TR(0, 0.48, 0), '#ff4f7a', NA);
        if (!M.over) M.over = bendify(new THREE.MeshBasicMaterial({ vertexColors: true, depthTest: false, depthWrite: false, transparent: true }), 'over');
        var m1 = new THREE.Mesh(ac.geom(false), M.toy), m2 = new THREE.Mesh(ac2.geom(false), M.over); m2.renderOrder = 6; m1.frustumCulled = m2.frustumCulled = false; markG = new THREE.Group(); markG.add(m1); markG.add(m2); markG.userData = { ring: m1, arr: m2 }; world.add(markG); }
      mark = { a: a, until: time + 7, follow: true }; markG.visible = true; dirty = true; }
    function find(id) { var a = actorOf(id), c = castOf[id], s = null, i; if (!c) return false;
      if (!a) { if (id === budId) s = budSeat; else for (i = 0; i < seats.length && !s; i++) { var q = seats[i]; if (!q.who && q.kind === 'work' && !q.v && q.k === c.job && active(q)) s = q; }
        if (!s) { var w = WORK[c.job] && WORK[c.job].open ? WORK[c.job] : WORK[0], f = [w.f[0] + (hash(id, 4) - 0.5) * 3, w.f[1] + 1.4]; s = seat(f[0], f[1], { kind: 'guest', pri: 9, tmp: 1, p0: f, h0: 0, gen: function (a2, n) { return [['go', [f[0] + (rnd(a2, n, 1) - 0.5) * 3, f[1] + (rnd(a2, n, 2) - 0.5) * 2], {}], ['look', 'cam'], ['act', pick1(a2, n, 3, ['wave', 'hop', 'nod', 'dance'])], ['look', null], ['wait', 2]]; } }); }
        if (actors.length >= CAP) { var far = null, fd = -1; actors.forEach(function (b) { if (b.role === 'bud' || (b.pin && time < b.pin)) return; var d = Math.hypot(b.T.x - s.x, b.T.z - s.z); if (d > fd) { fd = d; far = b; } }); if (far) retire(far); }
        a = actorNew(s, c); }
      var wk = a.seat.k >= 0 ? WORK[a.seat.k] : null; if (hard(a) || (wk && Math.hypot(a.T.x - wk.x, a.T.z - wk.z) < 2.3 * SCALE[wk.k] / 1.3)) { a.ride = null; a.yOff = 0; a.hid = false; a.T.stop(); a.T.stand(); a.T.place((wk || a.seat).f ? wk.f[0] + (hash(id, 6) - 0.5) * 2 : a.seat.x, wk ? wk.f[1] + 0.6 : a.seat.z, 0); a.T.root.visible = true; }   // (a troll that was inside or behind its workplace steps out before it)
      a.pin = time + 45; closeUp(); glide(a.T.x, a.T.z + 2); markOn(a); if (!RM) interrupt(a, [['face', 0], ['look', 'cam'], ['act', 'wave'], ['wait', 1], ['act', 'jump'], ['wait', 4.5], ['look', null]], false); return true; }

    // -- small things that happen: a balloon flies off, the rocket goes up and comes back --
    function launch(w) { if (!w.lift || w.launch != null) return; w.launch = time; }
    function events(dt) { var i;
      for (i = 0; i < WORK.length; i++) { var w = WORK[i]; if (w.launch == null || !w.lift) continue; var t = time - w.launch, y = t < 2.6 ? 3.6 * (t / 2.6) * (t / 2.6) : t < 4.2 ? 3.6 + 0.12 * Math.sin(t * 5) : t < 8 ? 3.6 * (1 - (t - 4.2) / 3.8) * (1 - (t - 4.2) / 3.8) : 0; w.lift.position.y = y; if (w.flame) { w.flame.visible = t < 8; w.flame.scale.setScalar(0.8 + 0.25 * Math.sin(t * 31) + (t < 2.6 ? 0.5 : 0)); } if (t >= 8) { w.launch = null; w.lift.position.y = 0; } dirty = true; }
      if (bal && bal.t0 != null) { var bt = time - bal.t0; bal.m.position.set(bal.x + Math.sin(bt * 0.9) * 0.6, bal.y + 1.2 + bt * bt * 0.1 + bt * 0.5, bal.z); if (bt > 9) { bal.t0 = null; bal.m.visible = false; } }
      if (time > evT && !NIGHT) { evT = time + 26 + 22 * hash(evN++, DAYN); var ws = works.filter(function (q) { return q.open && seen(q.x, q.z); }); if (ws.length) { var w2 = ws[evN % ws.length], bp = front(w2, 3.4, 2.4), near1 = null, nd = 5;
          if (!bal) { var ac = new Toy.Acc(); ac.add(Toy.sph(0.42, 12, 10), TR(0, 0, 0, 0, 1, 1.18, 1), '#ff5a5f', { noAO: 1, g: 0.5 }); ac.add(Toy.rod(0.014, 1.2, 4), TR(0, -1.0, 0), '#ffffff', NA); bal = { m: new THREE.Mesh(ac.geom(false), M.toy) }; bal.m.frustumCulled = false; world.add(bal.m); }
          bal.x = bp[0]; bal.z = bp[1]; bal.y = hgt(bp[0], bp[1]); bal.t0 = time; bal.m.visible = true;
          actors.forEach(function (a) { var d = Math.hypot(a.T.x - bp[0], a.T.z - bp[1]); if (d < nd && a.on && !hard(a) && a.op !== 'ride') { nd = d; near1 = a; } }); if (near1) interrupt(near1, [['face', bp], ['act', 'surprised'], ['act', 'wave']], true); } } }
    // two that meet on their way stop to greet each other
    function greet() { var i, j; for (i = 0; i < actors.length; i++) { var a = actors[i]; if (!a.on || a.op !== 'go' || time < a.greetT || hard(a) || a.T.goal.run) continue;
        for (j = i + 1; j < actors.length; j++) { var b = actors[j]; if (!b.on || b.op !== 'go' || time < b.greetT || hard(b) || b.T.goal.run) continue; var d = Math.hypot(a.T.x - b.T.x, a.T.z - b.T.z); if (d > 1.7 || d < 0.3) continue;
          var k = Math.floor(hash(a.id + b.id, evN + Math.floor(time)) * 3), nm = k === 0 ? 'wave' : k === 1 ? 'five' : 'talk'; a.greetT = b.greetT = time + 22;
          interrupt(a, [['face', [b.T.x, b.T.z]], ['act', nm], ['say', k === 2 ? 'sun' : 'hi']], true); interrupt(b, [['face', [a.T.x, a.T.z]], ['act', nm]].concat(k === 2 ? [['say', 'heart']] : []), true); return; } } }

    function near(x, z, pad) { if (OVER) return true; if (VB) return x > VB[0] - 3 - pad && x < VB[2] + 3 + pad && z > VB[1] - 3 - pad && z < VB[3] + 7 + pad; var dz = z - CZ, hw = Math.tan(FOV * PI / 360) * W / H; return dz < 13 + pad && dz > -50 - pad && Math.abs(x - CX) < (D + Math.max(0, 13 - dz)) * hw * 1.1 + 3 + pad; }
    function seen(x, z) { return OVER || (VB ? near(x, z, -2) : near(x, z, -2) && z - CZ > -34); }   // not behind the horizon: a mark of the page may point at it
    function actorsStep(dt) { var mov = false, i, fx = CX, fz = CZ - 3; frameN++;
      for (i = 0; i < actors.length; i++) { var a = actors[i], T = a.T, on = !HIDEA && near(T.x, T.z, 3), vis = on && !a.hid;
        if (on !== a.on) a.on = on; if (T.root.visible !== vis) T.root.visible = vis; if (!on || RM || FARA || dt <= 0) continue;
        var d2 = dt; if (T.z < CZ - 15 * D / D0) { a.acc = (a.acc || 0) + dt; if ((frameN + i) & 1) continue; d2 = Math.min(0.1, a.acc); a.acc = 0; }   // the far ones move at half the rate
        if (a.ride) { var w = a.ride.w, s = SCALE[w.k], an = (TIER < 4 ? time * 0.28 : 0) + a.ride.g * PI / 4, rp = front(w, 0.3 * s, Math.cos(an) * 1.1 * s); T.place(rp[0], rp[1], w.ry); a.yAbs = w.y + (1.5 + Math.sin(an) * 1.1 + 0.12) * s; }
        if (a.ready || (a.until && time >= a.until)) { if (!a.ready && a.op === 'go' && a.goEnd) { T.stop(); T.place(a.goEnd[0], a.goEnd[1], a.goFace == null ? undefined : a.goFace); } a.ready = false; a.until = 0; run(a); }
        if (a.skip && T.moving && !T.S.act) T.play('hop');
        if (time > a.lookT) { if (a.lookOn) { a.lookOn = false; if (a.op !== 'act') T.lookAt(null); a.lookT = time + 5 + 8 * hash(a.id, frameN); } else if (!T.lookPt && (a.op === 'wait' || a.op === 'sit') && Math.hypot(T.x - fx, T.z - fz) < 7) { T.lookAt({ x: cam.position.x, y: 2, z: cam.position.z }); a.lookOn = true; a.lookT = time + 1.8; } else a.lookT = time + 2; }
        T.update(d2); T.root.position.y = a.ride ? a.yAbs : hgt(T.x, T.z) + a.yOff; if (T.moving || T.S.act) mov = true; }
      for (i = 0; i < petsOn.length; i++) { var q = petsOn[i], pv = q.a.on && !hard(q.a); if (q.p.root.visible !== pv) q.p.root.visible = pv; if (pv && dt > 0 && !RM && !FARA) { q.p.update(dt); q.p.root.position.y = hgt(q.p.root.position.x, q.p.root.position.z); } }
      return mov; }
    // the things that live beside the trolls: the bubbles, the balls, the mark of "show me"
    function lifeStep(dt) { var i;
      for (i = bubs.length - 1; i >= 0; i--) { var b = bubs[i], age = time - b.t; if (age > 2.1 || !b.a.on || b.a.hid) { world.remove(b.s); bubs.splice(i, 1); continue; } var k = Math.min(1, age * 6) * (age > 1.8 ? Math.max(0, (2.1 - age) / 0.3) : 1), s = 1.25 * k * Math.max(1, Math.min(2.2, upx() / 0.03)); b.s.scale.set(s, s, 1); b.s.position.set(b.a.T.x, b.a.T.root.position.y + 3.5 * b.a.sc + 0.3 + s * 0.5, b.a.T.z); }
      for (i = 0; i < toys.length; i++) { var t = toys[i], onB = t.sa.who && t.sb.who && t.sa.who.on && t.sb.who.on && !FARA; if (!onB) { if (t.m) t.m.visible = false; continue; } if (!t.m) t.m = ballMake(); var ph = (time / t.per) % 2, f = ph < 1 ? ph : 2 - ph, bx = t.a[0] + (t.b[0] - t.a[0]) * f, bz = t.a[1] + (t.b[1] - t.a[1]) * f, f1 = ph % 1; t.m.visible = true; t.m.position.set(bx, hgt(bx, bz) + 1.05 + Math.sin(f1 * PI) * 1.5, bz); t.m.rotation.z = time * 4; }
      if (mark) { var a = mark.a, u = markG.userData; if (time > mark.until || actors.indexOf(a) < 0) markOff(); else { markG.position.set(a.T.x, a.T.root.position.y, a.T.z); var pu = RM ? 1 : 1 + 0.12 * Math.sin(time * 6); u.ring.scale.set(pu * a.sc * 2.6, 1, pu * a.sc * 2.6); u.arr.position.y = 3.6 * a.sc + 0.95 + (RM ? 0 : 0.4 * Math.abs(Math.sin(time * 4.5))); u.arr.scale.setScalar(1.9 * Math.max(1, Math.min(2.5, upx() / 0.03))); if (mark.follow && !drag && !pinch && Math.hypot(a.T.x - CX, a.T.z + 2 - CZ) > 0.4) glideTo = [a.T.x, a.T.z + 2]; } }
      if (pickG && pickG.visible) { var pk = RM ? 1 : 1 + 0.07 * Math.sin(time * 5), pt = Math.max(1, Math.min(3.2, upx() / 0.05)); pickG.children.forEach(function (m) { var r = m.userData.r * pk; m.scale.set(r, pt, r); }); if (!RM) dirty = true; }   // (stage 5) the rings of the workplaces that may be chosen breathe
      if (!RM && !FARA) { events(dt); if (time > greetT) { greetT = time + 0.3; greet(); } }
      if (boat) { boat.m.position.set(boat.x + Math.sin(time * 0.11) * 2.2, WATER + 0.1 + Math.sin(time * 1.3) * 0.05, boat.z); boat.m.rotation.z = Math.sin(time * 1.1) * 0.06; }
      if (ready0 && (RM || TIER >= 4 ? frameN % 8 === 0 : time > castT)) { castT = time + (actors.length < CAP * 0.7 ? 0.2 : 0.5); casting(); } }
    // a little boat on the sea before the lighthouse (its keeper waves to it)
    function boatMake(w) { var d, k, bx = null, bz; for (d = 5; d <= 20 && bx == null; d += 1.5) for (k = 0; k < 16; k++) { var an = w.ry + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * PI / 8, x = w.x + Math.sin(an) * d, z = w.z + Math.cos(an) * d; if (landR(x, z) > 1.22 && landR(x + 2, z) > 1.15 && landR(x - 2, z) > 1.15) { bx = x + Math.sin(an) * 2; bz = z + Math.cos(an) * 2; break; } }
      if (bx == null) return; var a = new Toy.Acc(); a.y0 = -9; a.add(Toy.rbox(1.5, 0.34, 0.62, 0.14), TR(0, 0.12, 0), '#ff5a4f', NA); a.add(Toy.rbox(1.1, 0.1, 0.5, 0.04), TR(0, 0.3, 0), '#ffe9c4', NA); a.add(Toy.rod(0.04, 1.5, 6), TR(0, 1.0, 0), '#a8694b'); a.add(Toy.tri([[0.06, 0], [0.75, 0.1], [0.06, 1.2]], 0.04), TR(0, 0.5, 0), '#ffffff', NA); a.add(Toy.tri([[-0.06, 0], [-0.5, 0.08], [-0.06, 0.85]], 0.04), TR(0, 0.55, 0), '#ffd23f', NA);
      var m = new THREE.Mesh(a.geom(false), M.toy); m.frustumCulled = false; m.position.set(bx, WATER + 0.1, bz); world.add(m); boat = { m: m, x: bx, z: bz }; }


    // -- quality (the steps and the measuring of the maps) --
    function restPR() { var dpr = Math.min(window.devicePixelRatio || 1, 3), cap = Math.min(dpr, TIER >= 1 ? 2 : 3), pr = TIER === 3 ? Math.max(0.6, cap * 0.66) : cap; return Math.max(0.5, Math.round(Math.min(pr, Math.sqrt(5.2e6 / (W * H))) * 100) / 100); }
    function applyTier() { var s = TIER < 2; if (sun.castShadow !== s) sun.castShadow = s; R.shadowMap.needsUpdate = true; dirty = true; }
    function setTier(t) { TIER = t; if (t >= 5) { saveQ(5); fail('slow'); return; } applyTier(); }
    function startProbe() { probe = { d: [], sum: 0, skip: 4 }; kick(); }
    function endProbe(ms) { var prev = probeLog[probeLog.length - 1]; probeLog.push({ q: TIER, ms: +ms.toFixed(1) }); probe = null;
      if (TIER <= 3) { if (ms <= 28) { saveQ(TIER); return; } if (TIER > 0 && prev && prev.q === TIER - 1 && ms > prev.ms * 0.9 && ms < 45) { setTier(TIER - 1); saveQ(TIER); return; } setTier(ms > 110 ? 4 : TIER === 0 && (window.devicePixelRatio || 1) <= 1.5 ? 2 : TIER + 1); startProbe(); return; }
      if (TIER === 4 && ms > 125) { setTier(5); return; } saveQ(TIER); }

    // -- drawing --
    var sunAt = [1e9, 1e9], F = { next: null, bud: null };
    function setSun() { var sc = sun.shadow.camera, S = D / D0, e = OVER ? 230 : (LANDSCAPE ? 40 : 28) * S, off = !OVER && S > 3;   // from far away the shadows are left out: their camera looks at nothing, under the land
      if (off) e = 0.5; sc.left = -e; sc.right = e; sc.top = e; sc.bottom = -e; sc.near = 1; sc.far = OVER ? 900 : off ? 150 : 150 * S; sc.updateProjectionMatrix();
      if (OVER) { sun.target.position.set(CX, 0, CZ); sun.position.set(CX - 180, 330, CZ + 100); } else if (off) { sun.target.position.set(CX, -9000, CZ); sun.position.set(CX - 22, -8960, CZ + 12); } else { sun.target.position.set(CX, 0, CZ - 9 * S); sun.position.set(CX - 22 * S, 40 * S, CZ + 12 * S); }
      sun.target.updateMatrixWorld(); R.shadowMap.needsUpdate = true; }
    function kick() { if (!running && ready0 && !document.hidden && !dead && !sh.lost()) { running = true; lastT = 0; raf = requestAnimationFrame(tick); } }
    function wake() { lastInput = performance.now(); kick(); }
    function step(dt, now) { var mov = false, i;
      uTime.value = time;
      if (glideTo) { var gx = glideTo[0] - CX, gz = glideTo[1] - CZ, gd = Math.hypot(gx, gz), k = RM ? 1 : Math.min(1, dt * 4.5); CX += gx * k; CZ += gz * k; mov = true; if (gd < 0.05 || RM) { CX = glideTo[0]; CZ = glideTo[1]; glideTo = null; } }
      else if (!drag && (VX || VZ)) { CX += VX * dt; CZ += VZ * dt; var f = Math.pow(0.04, dt), sp = shoreP(CX, CZ); if (sp) { var ox = CX - sp[0], oz = CZ - sp[1], ol = Math.hypot(ox, oz), vn = ol > 1e-6 ? (VX * ox + VZ * oz) / ol : 0; if (vn > 0) { VX -= vn * ox / ol; VZ -= vn * oz / ol; } CX = sp[0]; CZ = sp[1]; f = Math.pow(0.0004, dt); } /* (the part of the speed that leads out to the sea is dropped: no push against the shore) */ VX *= f; VZ *= f; if (Math.hypot(VX, VZ) < 0.15) VX = VZ = 0; mov = true; }   // (at the shore the glide slides along it and dies fast)
      else if (!drag && !pinch) { var sb = shoreP(CX, CZ); if (sb) { var sd = Math.hypot(sb[0] - CX, sb[1] - CZ), sk = RM || sd < 0.03 ? 1 : Math.min(1, dt * 9); CX += (sb[0] - CX) * sk; CZ += (sb[1] - CZ) * sk; mov = true; } else { lastIn[0] = CX; lastIn[1] = CZ; } }   // back to the land after a pull past the shore: one even glide
      if (zoomTo != null) { var zd = zoomTo - ZM, zc = glideTo ? null : W / 2; if (RM || Math.abs(zd) < 0.004) { zoomAt(zoomTo, zc, H / 2); zoomTo = null; } else zoomAt(ZM + zd * Math.min(1, dt * 6), zc, H / 2); mov = true; }
      if (ZM) boxLim();
      var ty = Math.max(0, hgt(CX, CZ)); CY += (ty - CY) * Math.min(1, dt * 3 + (ready0 ? 0 : 1));
      setCam(); if (Math.hypot(CX - sunAt[0], CZ - sunAt[1]) > 5 * D / D0) { sunAt = [CX, CZ]; setSun(); }
      sea.position.set(Math.round(CX / 8) * 8, 0, Math.round(CZ / 8) * 8);
      tilesNow(ready0 ? 1 : 99);
      siteVis(); works.forEach(function (w) { var on = near(w.x, w.z, 6); w.g.visible = on; if (w.g.userData.pool) w.g.userData.pool.visible = on; if (w.g.userData.lamp) w.g.userData.lamp.visible = on; });
      if (!RM && TIER < 4) { for (i = 0; i < spins.length; i++) spins[i].m.rotation.z = time * spins[i].w;
        for (i = 0; i < mistS.length; i++) { var s = mistS[i], u = s.userData; if (!s.visible) continue; if (u.zz) { var q = (time * 0.22 + u.ph) % 1; s.position.set(u.x + q * 0.9 + Math.sin(q * 6) * 0.15, u.y + 0.2 + q * 1.7, u.z); var zs = 0.35 + q * 0.55; s.scale.set(zs, zs, 1); s.material.opacity = Math.sin(q * PI) * 0.95; } else s.position.set(u.x + Math.sin(time * 0.25 + u.ph) * 0.5, u.y + Math.sin(time * 0.4 + u.ph * 2) * 0.12, u.z); }
        fireL.intensity = X.fire * (0.86 + 0.2 * Math.sin(time * 9.1) + 0.1 * Math.sin(time * 23.7)); if (actorsStep(dt)) mov = true; if (!FARA) mov = true; }
      else actorsStep(0);
      lifeStep(dt); if (riseStep(dt)) mov = true;
      if (R.shadowMap.enabled && sun.castShadow && (mov || dirty)) R.shadowMap.needsUpdate = true;
      return mov; }
    function frameInfo() { var p, nx = plan.next ? WORK[plan.next.i] : null;
      F.W = W; F.H = H; F.cx = CX; F.cz = CZ; F.zoom = ZM;
      if (nx) { p = project(nx.x, nx.y + nx.top + 0.5, nx.z); var inV = p[2] > 1 && p[0] > 40 && p[0] < W - 40 && p[1] > 34 && p[1] < H - 30 && seen(nx.x, nx.z), an = Math.atan2(nx.z - CZ, nx.x - CX), tx = Math.cos(an), tz = Math.sin(an), kk = Math.min((W / 2 - 46) / Math.abs(tx || 1e-6), (tz < 0 ? H / 2 - 44 : H / 2 - 70) / Math.abs(tz || 1e-6));
        F.next = { k: nx.i, more: plan.next.more, on: inV, x: inV ? p[0] : W / 2 + tx * kk, y: inV ? p[1] : H / 2 + tz * kk, ang: an }; } else F.next = null;
      var b = null; actors.forEach(function (a) { if (a.role === 'bud') b = a; });
      if (b) { p = project(b.T.x, b.T.root.position.y + 3.5 * b.sc, b.T.z); F.bud = { on: b.on && seen(b.T.x, b.T.z) && p[2] > 1 && p[1] > 8 && p[1] < H && p[0] > 0 && p[0] < W, x: p[0], y: p[1] }; } else F.bud = null;
      for (var si = 0; si < sites.length; si++) { var s = sites[si], q = SF[si]; q.on = (ZM < 0.4 || (!!s.rec && ZM < 0.8)) && seen(s.x, s.z); if (q.on) { p = project(s.x, s.y + s.top + 0.4, s.z); q.x = p[0]; q.y = p[1]; q.on = p[2] > 1 && p[1] > 30 && p[1] < H - 20 && p[0] > 30 && p[0] < W - 30; } }
      for (var ki = 0; ki < marks.length; ki++) { var mk = marks[ki], mq = MF[ki]; mq.on = ZM < 0.4 && seen(mk.x, mk.z); if (mq.on) { p = project(mk.x, mk.y + mk.top + 0.3, mk.z); mq.x = p[0]; mq.y = p[1]; mq.on = p[2] > 1 && p[1] > 30 && p[1] < H - 20 && p[0] > 30 && p[0] < W - 30; } }
      F.marks = MF; F.away = ZM > 0.12 || Math.hypot(CX - HOMEC[0], CZ - HOMEC[1]) > 7; p = project(WORK[0].x, (WORK[0].y || 0) + (WORK[0].top || 2), WORK[0].z); F.home = { x: p[0], y: p[1], on: p[2] > 1 && p[0] > 0 && p[0] < W && p[1] > 0 && p[1] < H && seen(WORK[0].x, WORK[0].z) };
      F.sites = SF; F.house = SF.length ? SF[0] : null; }
    function draw() { var pr = restPR(), t1 = performance.now(); if (pr !== curPR) { curPR = pr; R.setPixelRatio(pr); R.setSize(W, H, false); canvas.style.cssText = 'left:0;top:0;width:' + W + 'px;height:' + H + 'px'; }
      R.render(scene, cam); dirty = false; st.frames++; st.calls = R.info.render.calls; st.tris = R.info.render.triangles; st.cpu += performance.now() - t1; st.cpuN++;
      skySet(); frameInfo(); if (o.onFrame) o.onFrame(F); if (!shown) show(); }
    function tick(now) {
      if (document.hidden || dead || sh.lost()) { running = false; return; }
      var still = RM || TIER >= 4; if (still && !dirty && !probe && !drag && !pinch && !glideTo && zoomTo == null && !VX && !VZ) { running = false; return; }
      raf = requestAnimationFrame(tick);
      var rawT = lastT ? now - lastT : 16.7, idle = now - lastInput > 20000, gap = dirty || probe || drag || pinch || glideTo || zoomTo != null || VX || VZ ? 0 : FARA ? 100 : idle ? 66 : 0;
      if (gap && now - lastDraw < gap - 3) { lastT = now; return; }
      var dt = lastDraw ? Math.min(0.1, (now - lastDraw) / 1000) : 0.016; lastT = now; lastDraw = now; if (!still) time += dt; if (st.raf.length < 240) st.raf.push(rawT); else st.raf[st.frames % 240] = rawT;
      step(dt, now); draw();
      if (probe) { if (probe.skip > 0) probe.skip--; else if (rawT < 1000) { probe.d.push(rawT); probe.sum += rawT; if ((probe.sum >= 1000 && probe.d.length >= 3) || probe.d.length >= 60) { probe.d.sort(function (x, y) { return x - y; }); endProbe(probe.d[probe.d.length >> 1]); } } } }
    function show() { shown = true; st.readyMs = Math.round(performance.now() - st.t0); view.classList.add('v3on'); if (o.onReady) o.onReady(self); if (AUTO && !probeLog.length && !probe) startProbe(); }
    function hide() { shown = false; view.classList.remove('v3on'); if (o.onHide) o.onHide(); }
    function fail(why) { if (dead) return; hide(); dispose(); if (o.onFlat) o.onFlat(why); }
    function onVis() { if (!document.hidden) wake(); }

    // -- the finger: a drag moves the window (with a little inertia, softly stopped at the shore); a tap is given to the page --
    var drag = null, pinch = null, ptrs = {}, nP = 0;
    function pick(px, py) { var best = null, bd = 1e9, i, p, d;
      function tryAt(x, y, z, rad, what) { p = project(x, y, z); if (p[2] < 1) return; var r = Math.max(22, rad / (upx() * Math.max(0.5, p[2] / D))); d = Math.hypot(px - p[0], py - p[1]); if (d < r && d / r < bd) { bd = d / r; best = what; } }
      if (pickG) { pickG.children.forEach(function (m) { var w = WORK[m.userData.k]; tryAt(w.x, w.y + w.top * 0.45, w.z, m.userData.r, { work: w.i, asleep: false }); tryAt(w.x, w.y, w.z, m.userData.r, { work: w.i, asleep: false }); }); return best; }   // (stage 5) a place is being chosen: only the lit workplaces answer, each over its whole ring, and a troll that stands before one does not take the tap
      actors.forEach(function (a) { if (a.on && seen(a.T.x, a.T.z)) tryAt(a.T.x, a.T.root.position.y + 1.7 * a.sc, a.T.z, 2.0 * a.sc, { troll: a.id }); });
      if (best) return best; bd = 1e9;
      works.forEach(function (w) { if (seen(w.x, w.z)) tryAt(w.x, w.y + w.top * 0.45, w.z, 2.4, { work: w.i, asleep: !w.open }); });
      houses.forEach(function (hs) { if (hs.top && seen(hs.x, hs.z)) tryAt(hs.x, hgt(hs.x, hs.z) + hs.top * 0.45, hs.z, 1.6, { house: { t: hs.t, l: hs.l } }); });
      sites.forEach(function (s) { if (s.top && seen(s.x, s.z)) tryAt(s.x, s.y + s.top * 0.45, s.z, s.rad, s.boss ? { site: s.i, asleep: true } : { house: { t: s.t, l: s.l }, asleep: true, site: s.i }); });
      marks.forEach(function (k) { if (k.top && seen(k.x, k.z)) tryAt(k.x, k.y + k.top * 0.45, k.z, 1.7, { mark: k.i }); });
      if (!best && o.topicTap) hamlets.forEach(function (h) { h.topics.forEach(function (t) { if (t.on && seen(t.x, t.z)) tryAt(t.x, hgt(t.x, t.z) + 0.9, t.z, 1.5, { topic: t.id }); }); });   // the landmark of a topic: its trail
      return best; }
    function pxy(e) { var b = view.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; }
    function two() { var k = Object.keys(ptrs), a = ptrs[k[0]], b = ptrs[k[1]]; return [Math.max(24, Math.hypot(a[0] - b[0], a[1] - b[1])), (a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }
    function zOf(d) { return Math.log(d / D0) / Math.log(D1 / D0); }
    // Two fingers: the land comes closer and moves away, and the ground between the fingers stays between them. Two fingers never open a card.
    function pDown(e) { if (e.button > 0 || dead || !shown) return; if (mark) mark.follow = false; var p = pxy(e); if (!ptrs[e.pointerId]) nP++; ptrs[e.pointerId] = p; VX = VZ = 0; glideTo = null; zoomTo = null; try { view.setPointerCapture(e.pointerId); } catch (er) {}
      if (nP === 1) { drag = { id: e.pointerId, x: p[0], y: p[1], x0: p[0], y0: p[1], t0: performance.now(), far: false, v: [], p: null, n: null, d: 0 };
        var p0 = shoreP(CX, CZ); if (p0) { var sh0 = Math.hypot(CX - p0[0], CZ - p0[1]); if (sh0 > 1e-4) { drag.p = p0; drag.n = [(CX - p0[0]) / sh0, (CZ - p0[1]) / sh0]; drag.d = sh0 < RUB * 0.98 ? -RUB * Math.log(1 - sh0 / RUB) : 10; } } }   // (caught on its way back: the rubber goes on from where it is)
      else { drag = null; if (nP === 2) { var t = two(); pinch = { d: t[0], D: D, g: ground(t[1], t[2]) }; } } wake(); }
    function pWheel(e) { if (dead || !shown) return; e.preventDefault(); var p = pxy(e), dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? 100 : 1); glideTo = null; zoomTo = null; VX = VZ = 0; zoomAt(ZM + Math.max(-0.12, Math.min(0.12, dy * 0.0012)), p[0], p[1]); wake(); }
    function pMove(e) { if (ptrs[e.pointerId]) ptrs[e.pointerId] = pxy(e); if (pinch && nP >= 2) { var t = two(); zoomAt(zOf(pinch.D * pinch.d / t[0]), t[1], t[2], pinch.g); wake(); return; }
      if (!drag || e.pointerId !== drag.id) return; var p = pxy(e), u = upx(), dx = (p[0] - drag.x) * u, dz = (p[1] - drag.y) * u / Math.sin(PITCH), now = performance.now();
      if (!drag.far && Math.hypot(p[0] - drag.x0, p[1] - drag.y0) > 9) drag.far = true; if (!drag.far) return;
      drag.x = p[0]; drag.y = p[1]; pull(drag, -dx, -dz);   // the finger moves the window by its own way on the screen, wherever it is: over the land, over the sea, over the sky
      if (ZM) boxLim();
      drag.v.push([now, -dx, -dz]); if (drag.v.length > 5) drag.v.shift(); dirty = true; wake(); }
    function pUp(e) { if (ptrs[e.pointerId]) { delete ptrs[e.pointerId]; nP--; try { view.releasePointerCapture(e.pointerId); } catch (er0) {} } if (pinch) { pinch = null; drag = null; dirty = true; wake(); return; }
      if (!drag || e.pointerId !== drag.id) return; var dg = drag, now = performance.now(); drag = null; try { view.releasePointerCapture(e.pointerId); } catch (er) {}
      if (!dg.far) { if (now - dg.t0 < 700 && e.type === 'pointerup') { var hit = pick(dg.x0, dg.y0); if (hit) { var ta = hit.troll != null && !RM ? actorOf(hit.troll) : null; if (ta) { interrupt(ta, [['face', [cam.position.x, cam.position.z]], ['look', 'cam'], ['act', ['wave', 'jump', 'hop'][Math.floor(hash(ta.id, time) * 3) % 3]], ['wait', 2.5], ['look', null]], false); kick(); setTimeout(function () { if (!dead && o.onTap) o.onTap(hit); }, 420); } else if (o.onTap) o.onTap(hit); } } wake(); return; }
      var sx = 0, sz = 0, t0 = now; dg.v.forEach(function (q) { if (now - q[0] < 120) { sx += q[1]; sz += q[2]; t0 = Math.min(t0, q[0]); } }); var dtv = Math.max(0.03, (now - t0) / 1000 + 0.016); if (!RM && !dg.out) { VX = Math.max(-60, Math.min(60, sx / dtv)); VZ = Math.max(-60, Math.min(60, sz / dtv)); } wake(); }
    function hamAt(h) { var n = 0, x = 0, z = 0; houses.forEach(function (hs) { if (hs.h === h.key && n < 1e9) { var t = null; h.topics.forEach(function (q) { if (q.id === hs.t) t = q; }); if (t && (!n || t.id === h.at)) { if (!n) h.at = t.id; x = t.x; z = t.z; n = 1; } } }); return n ? [x, z + 2.5] : [h.x, h.z + 3]; }   // the window on a hamlet: on its first topic that has houses
    function glide(x, z) { var i; for (i = 0; i < 30 && landR(x, z) > 0.9; i++) { x *= 0.97; z *= 0.97; } if (Math.hypot(x - CX, z - CZ) > 70) { CX = x + (CX - x) * 0.2; CZ = z + (CZ - z) * 0.2; } glideTo = [x, z]; VX = VZ = 0; wake(); }
    function closeUp() { if (ZM > 0) zoomTo = 0; }

    // -- pictures for the cards of the page: a workplace or a house alone, drawn once into a small target --
    function picture(what) { var key = what.work != null ? 'w' + what.work : 'm' + what.pic, i; if (PICS[key]) return PICS[key];
      try { var S = 256, rt = new THREE.WebGLRenderTarget(S, S), sc2 = new THREE.Scene(), g = new THREE.Group(), a = new Toy.Acc(), hh, c2 = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 100);
        if (what.work != null) { var info = MAKE[WORK[what.work].k](a); hh = info.h; (info.spin || []).forEach(function (sp) { var sa = new Toy.Acc(); sa.y0 = -9; sp.f(sa); var sm = new THREE.Mesh(sa.geom(false), M.plain); sm.position.set(sp.p[0], sp.p[1], sp.p[2]); g.add(sm); }); }
        else { var m = model(kindOf(what.pic, 'house'), PAL); stamp(a, m.a, 0, 0, 0, 0, 1, false); hh = m.h; }
        g.add(new THREE.Mesh(a.geom(false), M.plain)); sc2.add(g); sc2.add(new THREE.HemisphereLight('#ffffff', '#a6d48c', 0.75)); var dl = new THREE.DirectionalLight('#fff3d0', 0.6); dl.position.set(-11, 17, 9); sc2.add(dl);
        var bb = new THREE.Box3().setFromObject(g), ext = Math.max(bb.max.x - bb.min.x, (bb.max.y - bb.min.y) * 1.05, 1) / 2 * 1.12, cy = (bb.max.y + bb.min.y) / 2; c2.left = -ext; c2.right = ext; c2.top = ext; c2.bottom = -ext; c2.updateProjectionMatrix(); g.rotation.y = -0.45; c2.position.set((bb.max.x + bb.min.x) / 2, cy + 30 * Math.sin(0.3), 30 * Math.cos(0.3)); c2.lookAt((bb.max.x + bb.min.x) / 2, cy, 0);
        var old = R.getRenderTarget(), px = new Uint8Array(S * S * 4), cv = document.createElement('canvas'); R.setRenderTarget(rt); R.setClearColor(0x000000, 0); R.clear(); R.render(sc2, c2); R.readRenderTargetPixels(rt, 0, 0, S, S, px); R.setRenderTarget(old); rt.dispose();
        cv.width = cv.height = S; var cx2 = cv.getContext('2d'), im = cx2.createImageData(S, S); for (i = 0; i < S; i++) im.data.set(px.subarray((S - 1 - i) * S * 4, (S - i) * S * 4), i * S * 4); cx2.putImageData(im, 0, 0);
        sc2.traverse(function (x) { if (x.isMesh) x.geometry.dispose(); }); dirty = true; kick(); return (PICS[key] = cv.toDataURL('image/png'));
      } catch (e) { return ''; } }
    // -- the small map: the whole land, the workplaces, the hamlets in the colours of their subjects, the window --
    var MB = null;
    function miniBox() { if (MB) return MB; var x0 = -A * 1.08, x1 = A * 1.08, z0 = -B * 1.06, z1 = B * 1.06; blobs.forEach(function (h) { x0 = Math.min(x0, h[0] - h[2]); x1 = Math.max(x1, h[0] + h[2]); z0 = Math.min(z0, h[1] - h[2]); z1 = Math.max(z1, h[1] + h[2]); }); MB = [x0 - 3, z0 - 3, x1 + 3, z1 + 3]; return MB; }
    function drawMini(cv) { var b = miniBox(), x = cv.getContext('2d'), k = Math.min(cv.width / (b[2] - b[0]), cv.height / (b[3] - b[1])), ox = (cv.width - (b[2] - b[0]) * k) / 2 - b[0] * k, oz = (cv.height - (b[3] - b[1]) * k) / 2 - b[1] * k, i;
      x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, cv.width, cv.height); x.setTransform(k, 0, 0, k, ox, oz); x.lineJoin = x.lineCap = 'round';
      function land(fill, grow) { segs.forEach(function (n) { x.strokeStyle = fill; x.lineWidth = n.w * 1.3 + grow * 2; x.beginPath(); x.moveTo(n.ax, n.az); x.lineTo(n.bx, n.bz); x.stroke(); });
        x.fillStyle = fill; x.beginPath(); for (i = 0; i <= 60; i++) { var t = -PI + i / 60 * PI * 2, c = Math.cos(t), s = Math.sin(t), rho = (0.93 + grow / 30) * coast(t) / Math.pow(Math.pow(Math.abs(c), E) + Math.pow(Math.abs(s), E), 1 / E); i ? x.lineTo(A * rho * c, B * rho * s) : x.moveTo(A * rho * c, B * rho * s); } x.fill();
        blobs.forEach(function (h) { x.beginPath(); x.arc(h[0], h[1], h[2] * 0.96 + grow, 0, 7); x.fill(); }); }
      land('#f6d27a', 2.2 / Math.max(0.6, k) * 0.9); land('#8fe05a', 0);
      hamlets.forEach(function (h) { x.fillStyle = h.col || '#ffffff'; x.globalAlpha = 0.9; x.beginPath(); x.arc(h.x, h.z, Math.max(5, 3.5 / k), 0, 7); x.fill(); x.globalAlpha = 1; });
      WORK.forEach(function (w) { x.beginPath(); x.arc(w.x, w.z, Math.max(1.5, 2.2 / k), 0, 7); x.fillStyle = w.open ? '#ff5a4f' : w.next ? '#ffffff' : 'rgba(255,255,255,.5)'; x.fill(); if (w.next) { x.lineWidth = 1.2 / k; x.strokeStyle = '#3b2a55'; x.stroke(); } });
      var hw = D * Math.tan(FOV * PI / 360) * W / H; x.lineWidth = 2 / k; x.strokeStyle = '#3b2a55'; if (VB) x.strokeRect(Math.max(b[0], VB[0]), Math.max(b[1], VB[1]), Math.min(b[2], VB[2]) - Math.max(b[0], VB[0]), Math.min(b[3], VB[3]) - Math.max(b[1], VB[1])); else x.strokeRect(CX - hw - 1, CZ - 12, hw * 2 + 2, 19); cv.__k = [k, ox, oz]; }
    function miniGo(fx, fy, cv) { var q = cv.__k; if (!q) return; glide((fx * cv.width - q[1]) / q[0], (fy * cv.height - q[2]) / q[0]); }

    function dispose(keepPic) {
      if (dead) return; dead = true; cancelAnimationFrame(raf); running = false; sh.free(self);
      document.removeEventListener('visibilitychange', onVis); view.removeEventListener('pointerdown', pDown); view.removeEventListener('pointermove', pMove); view.removeEventListener('pointerup', pUp); view.removeEventListener('pointercancel', pUp); view.removeEventListener('wheel', pWheel);
      if (keepPic && shown && !sh.lost() && canvas.parentNode === view) { try { R.render(scene, cam); var c = document.createElement('canvas'); c.className = 'm3c'; c.width = canvas.width; c.height = canvas.height; c.style.cssText = canvas.style.cssText; c.getContext('2d').drawImage(canvas, 0, 0); view.replaceChild(c, canvas); } catch (e) { hide(); } }
      else { hide(); if (canvas.parentNode === view) view.removeChild(canvas); }
      actors.forEach(function (a) { try { a.T.onDirty = null; a.T.dispose(); } catch (e) {} }); actors = []; benchL.forEach(function (id) { try { bench[id].onDirty = null; bench[id].dispose(); } catch (e) {} }); bench = {}; benchL = []; petsOn.forEach(function (q) { try { q.p.dispose(); } catch (e) {} }); petsOn = []; seats = []; toys.forEach(function (q) { if (q.m) q.m.geometry.dispose(); }); toys = []; if (markG) markG.children.forEach(function (m) { m.geometry.dispose(); }); if (boat) boat.m.geometry.dispose(); if (bal) bal.m.geometry.dispose(); works.forEach(function (w) { if (w.flame) w.flame.geometry.dispose(); }); bubs = []; mark = null;
      scene.traverse(function (x) { if ((x.isMesh || x.isPoints) && x.geometry !== M.plane) x.geometry.dispose(); if (x.isSprite && x.material !== M.mist && x.material !== M.mist2 && x.material !== M.glow && x.material !== M.zz) x.material.dispose(); });
      if (sun.shadow.map) { sun.shadow.map.dispose(); sun.shadow.map = null; } R.renderLists.dispose(); R.setSize(1, 1, false);
    }
    // -- village centre, stage 5: the child chooses where a troll works --
    // pickSet(ks, pad): the workplaces ks light up (a ring on the ground under each, seen through anything) and the window moves back until all of them are in
    // the picture, inside the part of the window that the page leaves free (pad: { top, bottom, left, right } px that it covers). pickSet(null): the rings go out (the window stays; find() brings it to the troll).
    // setJob(id, k): the troll works at workplace k from now on: it leaves the seat it had, and the next find(id) brings it out at its new place.
    var pickG = null;
    function pickSet(ks, pad) { var i;
      if (pickG) { world.remove(pickG); pickG.children.forEach(function (m) { m.geometry.dispose(); }); pickG = null; dirty = true; }
      ks = (ks || []).filter(function (k) { return WORK[k] && WORK[k].open; }); if (!ks.length) { kick(); return; }
      if (!M.over) M.over = bendify(new THREE.MeshBasicMaterial({ vertexColors: true, depthTest: false, depthWrite: false, transparent: true }), 'over');
      pickG = new THREE.Group(); ks.forEach(function (k) { var w = WORK[k], ac = new Toy.Acc(); ac.add(new THREE.TorusGeometry(1.0, 0.055, 6, 44), TR(0, 0, 0, 0, 1, 1, 1, PI / 2), '#ffd23f', NA); ac.add(new THREE.TorusGeometry(0.9, 0.022, 6, 44), TR(0, 0, 0, 0, 1, 1, 1, PI / 2), '#ffffff', NA);
        var m = new THREE.Mesh(ac.geom(false), M.over); m.renderOrder = 5; m.frustumCulled = false; m.position.set(w.x, w.y + 0.2, w.z); m.userData.r = 2.7 * SCALE[w.k]; m.userData.k = k; m.scale.set(m.userData.r, 1, m.userData.r); pickG.add(m); });
      world.add(pickG);
      // the window: the nearest one that shows every one of them whole (tried on the real camera, then put back). A window that looks from far in the south
      // would show all of them too, as specks at the horizon: so the nearest workplace is held at the bottom of the free part, and none may be behind the haze
      pad = pad || {}; var pT = (pad.top || 0) + 8, pB = H - (pad.bottom || 0) - 10, pL = (pad.left || 0) + 10, pR = W - (pad.right || 0) - 10, z0 = ZM, cx0 = CX, cz0 = CZ, x0 = 1e9, x1 = -1e9, a0 = 1e9, a1 = -1e9, best = null, z, n;
      ks.forEach(function (k) { var w = WORK[k]; x0 = Math.min(x0, w.x); x1 = Math.max(x1, w.x); a0 = Math.min(a0, w.z); a1 = Math.max(a1, w.z); });
      function box() { var l = 1e9, r = -1e9, t = 1e9, b = -1e9, ok = true; ks.forEach(function (k) { var w = WORK[k], rr = 2.7 * SCALE[w.k], q = [project(w.x - rr, w.y, w.z), project(w.x + rr, w.y, w.z), project(w.x, w.y + w.top + 0.4, w.z), project(w.x, w.y, w.z + rr)]; if (!seen(w.x, w.z)) ok = false; q.forEach(function (p) { if (p[2] < 1) ok = false; l = Math.min(l, p[0]); r = Math.max(r, p[0]); t = Math.min(t, p[1]); b = Math.max(b, p[1]); }); }); return [l, t, r, b, ok]; }
      for (z = 0; z <= 1.0001 && !best; z += 0.025) { ZM = Math.min(1, z); zoomSet(); CX = (x0 + x1) / 2; CZ = (a0 + a1) / 2 + 2; boxLim(); setCam();
        for (n = 0; n < 4; n++) { var q = box(), u = upx(); CX += ((q[0] + q[2]) / 2 - (pL + pR) / 2) * u * 0.9; CZ = Math.max(a0 - 4, Math.min(a1 + D, CZ + (q[3] - (pB - 4)) * u / Math.sin(PITCH) * 0.9)); boxLim(); setCam(); }   // (the nearest of them stands just above the tray of the page: the window stays as close as it can)
        q = box(); if (q[4] && q[0] >= pL && q[2] <= pR && q[1] >= pT && q[3] <= pB) best = [ZM, CX, CZ]; }
      if (!best) best = [ZM, CX, CZ];
      ZM = z0; zoomSet(); CX = cx0; CZ = cz0; setCam(); VX = VZ = 0; markOff();
      if (RM) { ZM = best[0]; zoomSet(); CX = best[1]; CZ = best[2]; setCam(); glideTo = null; zoomTo = null; } else { zoomTo = best[0]; glideTo = [best[1], best[2]]; }
      dirty = true; wake(); }
    function setJob(id, k) { var c = castOf[id], l, i, a; if (!c || !WORK[k] || !WORK[k].open || c.job === k) return false; l = byJob[c.job] || []; i = l.indexOf(c); if (i >= 0) l.splice(i, 1); c.job = k; (byJob[k] || (byJob[k] = [])).push(c);
      a = actorOf(id); if (a && a.role !== 'bud') retire(a); dirty = true; kick(); return true; }
    var self = { view: view, box: view, hide: hide, pick: pickSet, setJob: setJob,
      rise: function () { if (!riseM || riseT >= 0) return; if (RM || TIER >= 4) { riseT = 1; riseSet(1); } else { riseT = 0; riseSet(0); } wake(); }, riseEnd: function () { if (!riseM || riseT >= 1) return; riseT = 1; riseSet(1); if (ready0 && !dead) { draw(); kick(); } },
      riseAt: function () { return riseH && riseM ? project(riseH.x, riseH.ry0 + riseH.top * 0.5, riseH.z) : null; }, riseNow: function () { return riseM ? riseT : null; }, fail: fail, dispose: dispose, glide: glide, picture: picture, drawMini: drawMini, miniGo: miniGo, project: project, wake: wake,
      layout: function () { if (dead) return; size(); dirty = true; if (shown) { step(0, performance.now()); draw(); } kick(); },
      goWork: function (k) { var w = WORK[k]; if (w) { closeUp(); glide(w.f[0], w.f[1] + 2); } }, goHamlet: function (key) { hamlets.forEach(function (h) { if (h.key === key) { var p = hamAt(h); closeUp(); glide(p[0], p[1]); } }); }, goHouse: function (t, l) { houses.concat(siteH).forEach(function (hs) { if (hs.t === t && hs.l === l) { closeUp(); glide(hs.x, hs.z + 3); } }); }, goSite: function (i) { var s = sites[i]; if (s) { closeUp(); glide(s.x, s.z + 3); } },
      goHome: function () { closeUp(); glide(HOMEC[0], HOMEC[1]); }, goMark: function (i) { var k = marks[i]; if (k) { closeUp(); glide(k.x, k.z + 3); } }, goXZ: function (x, z) { closeUp(); glide(x, z); },
      goTroll: function (id) { return find(id); }, find: function (id) { var ok = find(id); kick(); return ok; },
      launch: function () { works.forEach(function (w) { launch(w); }); kick(); },
      life: function () { return { pick: pickG ? pickG.children.map(function (m) { return m.userData.k; }) : null, cap: CAP, seats: seats.length, out: actors.length, bench: benchL.length, pets: petsOn.length, mark: mark ? mark.a.id : null, bubs: bubs.length, list: actors.map(function (a) { var p = project(a.T.x, a.T.root.position.y + 1.5 * a.sc, a.T.z); return { id: a.id, kind: a.seat.kind, k: a.seat.k, op: a.op, act: a.T.S.act || '', carry: a.T.carried || '', on: a.on, x: +a.T.x.toFixed(1), z: +a.T.z.toFixed(1), px: Math.round(p[0]), py: Math.round(p[1]), in: a.on && !a.hid && p[2] > 1 && p[0] > 0 && p[0] < W && p[1] > 0 && p[1] < H }; }) }; },
      zoom: function (dir) { if (dead || OVER) return; glideTo = null; VX = VZ = 0; zoomTo = Math.max(0, Math.min(1, (zoomTo != null ? zoomTo : ZM) + dir * 0.34)); if (zoomTo > 0.97) zoomTo = 1; if (zoomTo < 0.03) zoomTo = 0; wake(); },
      zoomNow: function (z) { if (dead || OVER) return; zoomTo = null; zoomAt(z, W / 2, H / 2); wake(); },
      setBuddy: function (id) { if (id === budId || !castOf[id]) return; var a = actorOf(budId), b = actorOf(id), p = b ? [b.T.x, b.T.z, b.T.heading] : null; if (a) retire(a); if (b) retire(b); budId = id; budSeat.who = null; budSeat.cool = 0; b = actorNew(budSeat, castOf[id]); if (p) b.T.place(p[0], p[1], p[2]); dirty = true; kick(); },
      out: function (id) { return actors.some(function (a) { return a.id === id; }); }, at: function (px, py) { var g = ground(px, py); return g ? { x: g[0], z: g[1], r: landR(g[0], g[1]) } : null; }, view2: function () { return { u: upx(), sp: Math.sin(PITCH), lim: LIM, rub: RUB, zoom: ZM, zoomTo: zoomTo, pinch: !!pinch, far: FARA, hid: HIDEA, D: D, cx: CX, cz: CZ, vx: VX, vz: VZ, r: landR(CX, CZ), drag: !!drag, glide: !!glideTo }; }, where: function (what) { var w = what.work != null ? WORK[what.work] : null; if (w) return project(w.x, w.y + w.top * 0.45, w.z); var st = what.site != null ? sites[what.site] : null; if (st) return project(st.x, st.y + st.top * 0.45, st.z); var a = null; actors.forEach(function (q) { if (q.id === what.troll) a = q; }); return a ? project(a.T.x, a.T.root.position.y + 1.7 * a.sc, a.T.z) : null; },
      sim: function (sec) { var n = Math.round(sec * 60), i; for (i = 0; i < n && !dead; i++) { time += 1 / 60; step(1 / 60, performance.now()); } if (!dead && ready0) draw(); },   // the check of the page: so many seconds of the village pass at once
      restored: function () { curPR = 0; R.shadowMap.needsUpdate = true; dirty = true; if (ready0) { draw(); kick(); } },
      stats: function () { var m = R.info.memory, d = st.raf.slice().sort(function (x, y) { return x - y; }); return { village: 1, at: [+CX.toFixed(1), +CZ.toFixed(1)], q: TIER, pr: curPR, calls: st.calls || 0, tris: st.tris || 0, tiles: st.tiles, trolls: actors.length, live: actors.filter(function (a) { return a.on; }).length, cap: CAP, seats: seats.length, rigs: st.rigs, pets: petsOn.length, houses: houses.length, sites: sites.length, sitesOn: sites.filter(function (s) { return s.vis; }).length, hamlets: hamlets.length, open: NOPEN, geometries: m.geometries || 0, textures: m.textures || 0, programs: R.info.programs ? R.info.programs.length : 0, readyMs: st.readyMs, t: st.t, frames: st.frames, cpuMs: st.cpuN ? +(st.cpu / st.cpuN).toFixed(2) : 0, rafMs: d.length ? +d[d.length >> 1].toFixed(1) : 0, shadow: !!sun.castShadow, shown: shown, probe: probeLog, sky: SKY, w: W, h: H, lost: sh.counts()[0] }; } };
    Object.defineProperty(self, 'dead', { get: function () { return dead; } });
    sh.own(self);
    // The build, in tasks of their own so that the page goes on between them: the window and the workplaces; the trolls, a few at a time; the first picture.
    function soon(f) { try { var c = new MessageChannel(); c.port1.onmessage = function () { c.port1.close(); f(); }; c.port2.postMessage(0); } catch (e) { setTimeout(f, 0); } }
    function stage(i) { if (dead) return; var again = false, t1 = performance.now(); (st.t.at = st.t.at || []).push(Math.round(t1 - st.t0)); if (o.onStage) o.onStage(i);
      try {
        if (i === 0) { size(); var s0 = o.start && o.start.length ? o.start : front(WORK[0], -0.6, 1.2), sw = o.start && o.start.work != null ? WORK[o.start.work] : null; if (sw) s0 = [sw.f[0], sw.f[1] + 2]; if (o.start && o.start.home) s0 = HOMEC; if (o.start && o.start.ham) hamlets.forEach(function (h) { if (h.key === o.start.ham) s0 = hamAt(h); }); if (!OVER) { CX = s0[0]; CZ = s0[1]; } shoreNow(); lastIn = [CX, CZ]; CY = Math.max(0, hgt(CX, CZ)); setCam(); skyMake(); seaMake(); WORK.forEach(function (w) { if (w.open || w.next) workMake(w); else if (inLand(w.x, w.z)) mistMake(w.x, hgt(w.x, w.z), w.z, 2.4, 0, false); }); sitesMake(); marksMake(); riseMake(); CAP = capNow(); seatsMake(); st.t.land = Math.round(performance.now() - t1); }
        else if (i === 1) { again = fill(4) && ++castI < 8; st.t.trolls = (st.t.trolls || 0) + Math.round(performance.now() - t1); }
        else { canvas.className = 'm3c'; if (canvas.parentNode !== view) view.insertBefore(canvas, sky.nextSibling); curPR = 0; applyTier(); step(0, performance.now()); ready0 = true; st.t.tiles = Math.round(performance.now() - t1); t1 = performance.now(); R.shadowMap.needsUpdate = true; draw(); st.t.first = Math.round(performance.now() - t1);
          if (o.q == null && !o.soft && st.t.land + st.t.trolls + st.t.tiles + st.t.first > 6000) saveQ(5);
          view.addEventListener('pointerdown', pDown); view.addEventListener('pointermove', pMove); view.addEventListener('pointerup', pUp); view.addEventListener('pointercancel', pUp); view.addEventListener('wheel', pWheel, { passive: false }); document.addEventListener('visibilitychange', onVis); kick(); return; }
      } catch (e) { if (window.console) console.warn('village3d', e); fail('error'); return; }
      if (!again) i++; soon(function () { stage(i); }); }
    st.t.gl = Math.round(tB - tA); st.t.pre = Math.round(performance.now() - tB);   // (what the start costs before the first stage: the renderer of the session, then the materials and the tables of this village)
    soon(function () { stage(0); });
    return self;
  }
  return { attach: attach, WORK: WORK.map(function (w) { return w.k; }), WORKAT: WORK.map(function (w) { return [w.x, w.z, w.ry]; }), MAKE: MAKE, SCALE: SCALE };
})();
