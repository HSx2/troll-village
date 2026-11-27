// The "show me" scenes of arithmetic (assets/show/math.js): every scene over the whole range of grade 2.
// node tests/show-math.test.js
var fs = require('fs'), path = require('path'), vm = require('vm');
var box = {}; box.window = box; vm.createContext(box);
['core.js', 'math.js'].forEach(function (f) { vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'assets', 'show', f), 'utf8'), box, { filename: f }); });
var T = box.TrollShow, runs = 0, fails = [];
function fail(name, p, why) { if (fails.length < 30) fails.push(name + ' ' + JSON.stringify(p) + ': ' + why); else if (fails.length === 30) fails.push('...'); }
function texts(html) { // the text nodes: [x, y, what is written]
  var re = /<text x="([^"]+)" y="([^"]+)"[^>]*>([\s\S]*?)<\/text>/g, m, out = [];
  while ((m = re.exec(html))) out.push([+m[1], +m[2], m[3].replace(/<[^>]+>/g, '')]);
  return out;
}
// answer: what must not be written (null: nothing to check); given: the numbers of the exercise itself (the answer may be one of them)
function check(name, p, answer, given) {
  var sc;
  runs++;
  try { sc = T.run(name, p); } catch (e) { return fail(name, p, 'throws ' + e.message); }
  if (!sc || typeof sc.html !== 'string' || sc.html.indexOf('<svg') !== 0) return fail(name, p, 'no html');
  if (!(sc.ms > 1500 && sc.ms <= (name === 'pv' ? 18000 : 11000))) fail(name, p, 'ms ' + sc.ms);
  if (/NaN|undefined|Infinity/.test(sc.html)) fail(name, p, 'bad number in the html');
  texts(sc.html).forEach(function (t) {
    if (/[A-Za-zÀ-ÖØ-öø-ɏͰ-ϿЀ-ӿ֐-׿؀-ۿ]/.test(t[2])) fail(name, p, 'letters: ' + t[2]);
    if (!(t[0] >= 0 && t[0] <= 320 && t[1] >= 0 && t[1] <= 230)) fail(name, p, 'text outside: ' + t.join(' '));
    if (answer != null && (given || []).indexOf(answer) < 0 && t[2].replace(/,/g, '') === String(answer)) fail(name, p, 'the answer is written: ' + t[2]);
  });
  sc.marks.forEach(function (m) { if (!/^[\d,]+$/.test(m.s) || 'abg'.indexOf(m.c) < 0 || !(m.t >= 0 && m.t * 1000 <= sc.ms)) fail(name, p, 'mark ' + JSON.stringify(m)); });
  sc.ticks.forEach(function (t) { if (!(t >= 0 && t * 1000 <= sc.ms)) fail(name, p, 'tick ' + t); });
}
var seed = 7; function rnd(n) { seed = (seed * 1103515245 + 12345) % 2147483648; return seed % n; }
var a, b, r, c, n, i, k;

for (a = 10; a <= 99; a++) for (b = 10; b <= 99; b++) {
  if (a + b <= 100) check('pv', { a: a, b: b, op: '+' }, a + b);
  if (a >= 20 && b <= a) check('pv', { a: a, b: b, op: '−' }, a - b);
}
for (r = 1; r <= 10; r++) for (c = 1; c <= 10; c++) check('arr', { r: r, c: c }, r * c);
for (c = 1; c <= 10; c++) check('double', { c: c }, 4 * c);
[2, 4, 5, 10].forEach(function (size) { for (k = 1; k <= 10; k++) if (size * k <= 40 || size === 10) check('share', { total: size * k, size: size }, k); });
for (n = 10; n <= 100; n++) check('tens', { n: n }, Math.floor(n / 10));
for (n = 11; n <= 999; n++) check('place', { n: n }, null);
check('rank', { nums: [12, 21, 35, 72], big: true }, null);
check('rank', { nums: [346, 364, 436, 463], big: false }, null);
check('rank', { nums: [911, 919, 991, 999], big: true }, null);
check('rank', { nums: [199, 299, 399, 499], big: false }, null);
for (i = 0; i < 3000; i++) {
  var lo = i % 2 ? 100 : 10, span = i % 2 ? 900 : 90, set = [];
  while (set.length < 4) { n = i % 5 === 0 && set.length ? Math.floor(set[0] / 10) * 10 + rnd(10) : lo + rnd(span); if (n >= lo && set.indexOf(n) < 0) set.push(n); }
  set.sort(function (x, y) { return x - y; });
  check('rank', { nums: set, big: i % 3 === 0 }, null);
  check('parity', { nums: set, even: i % 3 === 0 }, null);
}
check('parity', { nums: [99, 79, 59, 39], even: true }, null);
check('parity', { nums: [10, 20, 30, 41], even: false }, null);
for (n = 10; n <= 999; n++) for (k = 0; k < String(n).length; k++) check('ptab', { n: n, hi: k }, null);
for (n = 2; n <= 100; n += 2) check('half', { n: n }, n / 2);
[120, 250, 500, 1000].forEach(function (n) { check('half', { n: n }, n / 2); });
for (n = 1; n <= 100; n++) check('twice', { n: n }, 2 * n);
[150, 250, 500].forEach(function (n) { check('twice', { n: n }, 2 * n); });
for (a = 10; a <= 90; a++) for (b = 1; b <= 60; b += 7) [-10, -1, 1, 10].forEach(function (d) {
  if (a + b <= 100 && a + d >= 1) check('use', { a0: a, op: '+', b: b, r0: a + b, a: a + d }, a + b + d, [a, b, a + b, a + d]);
  if (a - b >= 0 && a + d - b >= 0) check('use', { a0: a, op: '−', b: b, r0: a - b, a: a + d }, a - b + d, [a, b, a - b, a + d]);
});

// inputs of other grades: a scene either draws or steps aside (null), it never throws
[['pv', { a: 345, b: 278, op: '+' }], ['pv', { a: 12, b: 30, op: '−' }], ['arr', { r: 12, c: 15 }], ['double', { c: 25 }], ['share', { total: 96, size: 8 }], ['share', { total: 7, size: 2 }],
  ['tens', { n: 3450 }], ['tens', { n: 7 }], ['place', { n: 12345 }], ['rank', { nums: [1200, 2100, 1020, 2001], big: true }], ['rank', { nums: [7, 3, 9, 5], big: false }], ['parity', { nums: [1234, 5678, 9012, 3457], even: true }],
  ['ptab', { n: 45678, hi: 3 }], ['ptab', { n: 5, hi: 0 }], ['half', { n: 7 }], ['half', { n: 5000 }], ['twice', { n: 4500 }], ['use', { a0: 3700, op: '+', b: 2500, r0: 6200, a: 3800 }]
].forEach(function (s) { runs++; try { var sc = T.run(s[0], s[1]); if (sc && sc.ms > 11000) fail(s[0], s[1], 'ms ' + sc.ms); } catch (e) { fail(s[0], s[1], 'throws ' + e.message); } });

['pv', 'arr', 'double', 'share', 'tens', 'place', 'rank', 'parity', 'ptab', 'half', 'twice', 'use'].forEach(function (name) { if (T.names().indexOf(name) < 0) fail(name, {}, 'not registered'); });
if (fails.length) { console.log('FAIL show-math\n  ' + fails.join('\n  ')); process.exit(1); }
console.log('ok show-math: ' + runs + ' scenes');
