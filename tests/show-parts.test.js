// "Show me" (assets/show/parts.js): sharing with a remainder, division in chunks, fractions, the order of operations, primes and factors.
// Every exercise of these kinds in grades 3 and 4, in every format, has a wordless scene that keeps the rules: no letters, the answer is
// not written (unless the question itself gives that number), the length is in range, the marks are numbers, every text is inside the picture.
// node tests/show-parts.test.js
const fs = require('fs'), vm = require('vm'), assert = require('assert'), path = require('path');
const root = path.join(__dirname, '..'), html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const ctx = { console }; ctx.window = ctx; ctx.TROLL_PACKS = []; vm.createContext(ctx);
vm.runInContext(/<script id="logic">([\s\S]*?)<\/script>/.exec(html)[1] + ';this.L=TrollLogic;', ctx);
for (const f of ['core', 'math', 'more', 'parts']) vm.runInContext(fs.readFileSync(path.join(root, 'assets', 'show', f + '.js'), 'utf8'), ctx);
const L = ctx.L, T = ctx.TrollShow, rnd = L.seeded ? L.seeded(7) : Math.random;
const plain = s => String(s).replace(/[⁦⁩֑-ׇ,]/g, '');
const KINDS = { rem: 1, remsplit: 1, chunks: 1, bar: 1, fb: 1, expr: 1, twostep: 1, digits: 1, prime: 1, factor: 1 };
const MINE = { rem: 1, remten: 1, chunks: 1, fracof: 1, fwholes: 1, fmixed: 1, frows: 1, fadd: 1, fsame: 1, order: 1, undo: 1, dsum: 1, primes: 1, ftree: 1 };
const texts = h => { const re = /<text x="([^"]+)" y="([^"]+)" font-size="([^"]+)"[^>]*>([\s\S]*?)<\/text>/g, out = []; let m; while ((m = re.exec(h))) out.push([+m[1], +m[2], +m[3], m[4].replace(/<[^>]+>/g, '')]); return out; };
let runs = 0;

// one scene against the rules. secret: what must not be written (a number or a string); given: what the question itself shows
function check(name, sc, secret, given, what) {
  runs++;
  assert(sc && typeof sc.html === 'string' && sc.html.indexOf('<svg') === 0, 'no picture: ' + what);
  assert(sc.ms >= 1500 && sc.ms <= 18000, 'length ' + sc.ms + ' ' + what);
  assert(!/NaN|undefined|Infinity/.test(sc.html), 'a bad number in ' + what);
  const tx = texts(sc.html);
  assert(tx.length > 0 && (sc.html.match(/<text/g) || []).length === tx.length, 'a text that the check cannot read in ' + what);
  for (const t of tx) {
    assert(!/[A-Za-zÀ-ÖØ-öø-ɏͰ-ӿ֐-׿؀-ۿ]/.test(t[3]), 'letters "' + t[3] + '" in ' + what);
    assert(t[0] >= 6 && t[0] <= 314 && t[1] >= 6 && t[1] <= 224, 'a text outside the picture: ' + t.join(' ') + ' in ' + what);
    assert(t[2] >= 11, 'a text too small to read: ' + t.join(' ') + ' in ' + what);
    if (secret != null && given.indexOf(String(secret)) < 0) assert(t[3].replace(/,/g, '') !== String(secret), 'the answer is written: ' + what);
  }
  // nothing drawn far outside the picture
  for (const m of sc.html.match(/\b(?:x|cx|x1|x2)="(-?[\d.]+)"/g) || []) { const v = +/"(.*)"/.exec(m)[1]; assert(v >= -2 && v <= 322, 'x ' + v + ' outside in ' + what); }
  for (const m of sc.html.match(/\b(?:y|cy|y1|y2)="(-?[\d.]+)"/g) || []) { const v = +/"(.*)"/.exec(m)[1]; assert(v >= -2 && v <= 232, 'y ' + v + ' outside in ' + what); }
  for (const mk of sc.marks || []) assert(/^[\d,]+$/.test(mk.s) && /^[abg]$/.test(mk.c) && mk.t >= 0 && mk.t * 1000 <= sc.ms, 'mark ' + JSON.stringify(mk) + ' in ' + what);
  for (const t of sc.ticks || []) assert(t >= 0 && t * 1000 <= sc.ms, 'tick ' + t + ' in ' + what);
  if (!{ frows: 1, dsum: 1, primes: 1 }[name]) assert(tx.some(t => t[3] === '?'), 'no "?" at the end of ' + what); // those three show several numbers and mark none
}

// 1. the exercises of the game
const seen = {}, miss = {}; let nulls = 0;
for (const g of [3, 4]) {
  L.setGrade(g);
  for (const tp of L.TOPICS) {
    if (tp.g !== g || tp.sub) continue;
    for (let lv = 1; lv <= tp.levels.length; lv++) for (let i = 0; i < 300; i++) {
      const base = L.makeQuestion(tp.id, lv, rnd);
      if (!base.ex || !KINDS[base.ex.kind]) continue;
      const list = [base];
      for (const m of [1, 0]) for (const k of L.formatsFor(base, m, false)) { const v = L.toFmt(base, k, rnd, null); if (v) list.push(v); }
      for (const q of list) {
        if (q.fmt === 'pairs' || q.fmt === 'order') continue;
        const p = T.pick(q), sc = T.scene(q), what = JSON.stringify([plain(q.text), q.answer, q.fmt, p]);
        // the one null on purpose: a piece of the division is as big as the answer (720 : 6 = 600 + 120), so it cannot be written
        if (!sc && p && p[0] === 'chunks' && String(p[1].c / p[1].b).split('').some((ch, i, all) => +ch * Math.pow(10, all.length - 1 - i) * p[1].b === p[1].c / p[1].b)) { nulls++; continue; }
        if (!sc) { miss[g + ' ' + tp.id + ' ' + q.fmt + '/' + q.ex.kind] = what; continue; }
        seen[sc.name] = (seen[sc.name] || 0) + 1;
        if (!MINE[sc.name]) continue; // a scene of grade 2 (half of 48)
        // what the question gives: the numbers of its text and of its answer buttons (a fraction also gives its two numbers)
        const given = (plain(q.text) + ' ' + (q.options || []).join(' ')).match(/\d+/g) || [];
        // in "right or not?" and "< = >" the card offers a result; the true one is still the secret
        const truth = q.fmt === 'tf' || q.fmt === 'cmp' ? base.answer : q.answer;
        let secret = typeof truth === 'number' ? truth : null;
        if (sc.name === 'order') { // the values on the way are written; the final value only if it is also one of them
          const last = p[1].steps[p[1].steps.length - 1].match(/\d+/g) || [];
          for (const s of p[1].steps) for (const x of s.match(/\d+/g) || []) given.push(x);
          const v = eval(p[1].steps[p[1].steps.length - 1].replace('−', '-').replace('×', '*').replace(':', '/'));
          assert.strictEqual(v, truth, 'the last line is not the exercise: ' + what);
          assert(last.length === 2, what);
        }
        if (typeof truth === 'string' && /^\d+\/\d+$/.test(truth)) { // a fraction: its numerator must not stand over its denominator
          const [a, b] = truth.split('/'), tx = texts(sc.html);
          for (const t of tx) if (t[3] === a) assert(!tx.some(u => u[3] === b && Math.abs(u[0] - t[0]) < 1 && u[1] > t[1] && u[1] - t[1] < 40) || sc.name === 'frows', 'the answer fraction is written: ' + what);
        }
        check(sc.name, sc, secret, given, what);
      }
    }
  }
}
assert.deepStrictEqual(miss, {}, 'no scene for: ' + JSON.stringify(miss, null, 1));
for (const k in MINE) assert(seen[k] > 0 || k === 'rem' && seen.rem > 0, 'the scene ' + k + ' was never chosen');

// 2. every scene over its whole range, straight from its parameters
const run = (name, p, secret, given) => { const sc = T.run(name, p); check(name, sc, secret, (given || []).map(String), name + ' ' + JSON.stringify(p)); return sc; };
for (let b = 2; b <= 9; b++) for (let q = 1; q <= 10; q++) for (let r = 0; r < b; r++) {
  const c = b * q + r;
  run('rem', { total: c, size: b, want: 'n' }, q, [c, b]);
  if (r) run('rem', { total: c, size: b, want: 'r' }, r, [c, b]);
}
for (let b = 3; b <= 8; b++) for (let c = 10 * b + 1; c <= 99; c++) {
  const q = Math.floor(c / b), r = c % b;
  if (q > 10) run('remten', { total: c, size: b, want: 'n' }, q, [c, b]);
  if (r) run('remten', { total: c, size: b, want: 'r' }, r, [c, b]);
}
for (let b = 2; b <= 9; b++) for (let q = 101; q * b <= 999; q++) if (!/^[1-9]0*$/.test(String(q)) && T.run('chunks', { c: q * b, b: b })) run('chunks', { c: q * b, b: b }, q, [q * b, b]);
for (const b of [11, 12, 15, 25, 36]) for (let q = 11; q <= 89 && q * b <= 2400; q++) if (q % 10 && T.run('chunks', { c: q * b, b: b })) run('chunks', { c: q * b, b: b }, q, [q * b, b]);
for (const d of [2, 3, 4, 5, 6, 8, 10]) for (let k = 2; k <= 12; k++) for (let n = 1; n < d; n++) run('fracof', { total: d * k, den: d, num: n }, n * k, [d * k]);
for (const c of [200, 300, 400, 600, 800, 900]) for (let b = 2; b <= 9; b++) if (c % b === 0) run('fracof', { total: c, den: b, num: 1 }, c / b, [c]);
for (const d of [2, 3, 4, 5, 6, 8]) {
  for (let w = 2; w <= 4; w++) run('fwholes', { den: d, w: w }, w * d, [w]);
  for (let k = 1; k < d; k++) run('fmixed', { d: d, k: k }, k, [d + k, d]);
  for (let a = 1; a < d; a++) run('fadd', { d: d, a: a, op: 'miss' }, null, []);
}
for (const d of [3, 4, 5, 6, 8, 10]) {
  for (let a = 1; a <= d; a++) for (let b = 1; b < d; b++) {
    if (a + b < d) run('fadd', { d: d, a: a, b: b, op: '+' }, null, []);
    if (b < a) run('fadd', { d: d, a: a, b: b, op: '−', whole: a === d }, null, []);
  }
  run('frows', { rows: [[d - 1, d], [d, d], [d + 1, d], [2 * d, d]], one: true }, null, []);
  run('frows', { rows: [[1, d], [d - 1, d], [2 * d - 1, d], [d, d]], one: true }, null, []);
}
for (let d = 6; d <= 10; d++) run('frows', { rows: [[1, d], [d - 1, d], [3, d], [2, d]], one: false }, null, []);
for (const n of [1, 2, 3]) run('frows', { rows: [[n, 12], [n, n + 1], [n, 7], [n, 10]], one: false }, null, []);
for (const p of [[1, 2, 4], [1, 2, 6], [1, 2, 8], [1, 2, 10], [1, 3, 6], [1, 3, 9], [2, 3, 6], [1, 4, 8], [3, 4, 8], [1, 5, 10], [4, 5, 10], [1, 2, 12], [2, 3, 12], [3, 4, 12], [5, 6, 12], [1, 2, 14], [1, 2, 16], [3, 4, 16], [3, 8, 16], [2, 3, 15], [2, 5, 15]]) run('fsame', { n: p[0], d: p[1], D: p[2] }, p[0] * p[2] / p[1], p);
for (let a = 2; a <= 9; a++) for (let x = 2; x <= 10; x++) for (const b of [1, 7, 20]) {
  run('undo', { a: a, op: '+', b: b, r: a * x + b }, x, [a, b, a * x + b]);
  if (a * x - b >= 1) run('undo', { a: a, op: '−', b: b, r: a * x - b }, x, [a, b, a * x - b]);
}
const PR = [11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97], OC = [21, 27, 33, 39, 49, 51, 57, 63, 69, 77, 81, 87, 91, 93, 99];
for (let i = 0; i < 60; i++) {
  run('primes', { nums: [PR[i % 21], OC[i % 15], OC[(i + 4) % 15], OC[(i + 9) % 15]].sort((a, b) => a - b) }, null, []);
  run('primes', { nums: [OC[i % 15], PR[i % 21], PR[(i + 5) % 21], PR[(i + 11) % 21]].sort((a, b) => a - b) }, null, []);
  run('dsum', { nums: [102 + i * 37, 990 + i * 113, 3000 + i * 97, 9800 - i * 61], d: [3, 6, 9][i % 3] }, null, []);
}
for (const a of [2, 3]) for (const b of [2, 3, 5]) for (const c of [2, 3, 5, 7]) if (a <= b && b <= c && a * b * c <= 100) run('ftree', { n: a * b * c, p0: a, p1: b }, c, [a * b * c, a, b]);
// the pictures must not give the answer away by name: spot checks
assert(!texts(T.run('rem', { total: 34, size: 4, want: 'n' }).html).some(t => t[3] === '8'));
assert(!texts(T.run('rem', { total: 11, size: 3, want: 'r' }).html).some(t => t[3] === '2'));
assert(!texts(T.run('chunks', { c: 625, b: 5 }).html).some(t => t[3] === '125'), 'what is left may not be written when it is the answer');
assert(!texts(T.run('remten', { total: 85, size: 8, want: 'r' }).html).some(t => t[3] === '5'));
// numbers that a scene cannot draw well: it steps aside (null) and never throws
for (const s of [['rem', { total: 120, size: 7, want: 'n' }], ['rem', { total: 12, size: 4, want: 'r' }], ['remten', { total: 50, size: 5, want: 'n' }], ['remten', { total: 999, size: 3, want: 'n' }], ['chunks', { c: 600, b: 3 }],
  ['chunks', { c: 577, b: 5 }], ['fracof', { total: 7, den: 2, num: 1 }], ['fracof', { total: 60000, den: 12, num: 5 }], ['fwholes', { den: 12, w: 9 }], ['fmixed', { d: 4, k: 4 }], ['frows', { rows: [[1, 40]], one: false }],
  ['fadd', { d: 6, a: 5, b: 4, op: '+' }], ['fsame', { n: 1, d: 3, D: 10 }], ['order', { steps: ['2 + 3'] }], ['order', { steps: ['[7 : 2] + 1', '3 + 1'] }], ['order', { steps: ['[1 + 1] + x', '2 + x'] }],
  ['undo', { a: 3, op: '+', b: 4, r: 24 }], ['dsum', { nums: [5], d: 3 }], ['primes', { nums: [121, 169, 7, 4] }], ['ftree', { n: 12, p0: 5, p1: 2 }]]) {
  runs++; assert.strictEqual(T.run(s[0], s[1]), null, s[0] + ' ' + JSON.stringify(s[1]));
}
console.log('   chosen: ' + JSON.stringify(seen) + '  nulls on purpose: ' + nulls);
console.log('PARTS OK ' + runs);
