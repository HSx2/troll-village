// "Show me", the written methods (assets/show/algo.js): every exercise of these kinds in grades 3 and 4, in every format,
// has a wordless scene (or one of the few deliberate nulls listed below), and the scene keeps the rules:
// no letters, the answer is not written (unless the card itself shows that number), not too long, marks that stand on the card,
// every text inside the picture. And grade 2 still gets exactly the scenes it got without this file.
// node tests/show-algo.test.js
const fs = require('fs'), vm = require('vm'), assert = require('assert'), path = require('path');
const root = path.join(__dirname, '..'), html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
function load(files) {
  const ctx = { console }; ctx.window = ctx; ctx.TROLL_PACKS = []; vm.createContext(ctx);
  vm.runInContext(/<script id="logic">([\s\S]*?)<\/script>/.exec(html)[1] + ';this.L=TrollLogic;', ctx);
  for (const f of files) vm.runInContext(fs.readFileSync(path.join(root, 'assets', 'show', f + '.js'), 'utf8'), ctx);
  return ctx;
}
const ctx = load(['core', 'math', 'more', 'algo']), L = ctx.L, T = ctx.TrollShow;
const KINDS = { vert: 'col', split: 'split5', area: 'area', splitdiv: 'areadiv', grid: 'grid', shift: 'slide', zeros: 'zeros', tens: 'cancel', power: 'power' };
const MINE = Object.keys(KINDS).map(k => KINDS[k]);
const texts = h => { const re = /<text x="([^"]+)" y="([^"]+)" font-size="([^"]+)"[^>]*>([^<]*)<\/text>/g, out = []; let m; while ((m = re.exec(h))) out.push([+m[1], +m[2], +m[3], m[4].replace('&lt;', '<').replace('&gt;', '>')]); return out; };
const plain = s => String(s).replace(/[⁦⁩֑-ׇ,]/g, '');
function variants(L, base, rnd) {
  const list = [base];
  for (const m of [1, 0]) for (const k of L.formatsFor(base, m, false)) { const v = L.toFmt(base, k, rnd, null); if (v) list.push(v); }
  return list;
}
// the answer of the exercise itself (in "right or not?" and < = > the card shows an offered result, the true one is still secret)
function trueAnswer(q, p) {
  const P = p[1];
  switch (p[0]) {
    case 'col': return P.op === '+' ? P.a + P.b : P.a - P.b;
    case 'split5': return P.r * P.c;
    case 'area': return P.parts.reduce((s, x) => s + x, 0) * P.b;
    case 'areadiv': return P.parts.reduce((s, x) => s + x, 0) / P.b;
    case 'grid': return (P.a[0] + P.a[1]) * (P.b[0] + P.b[1]);
    case 'slide': return P.n * Math.pow(10, P.k);
    case 'zeros': return P.op === '×' ? P.a * P.b : P.a / P.b;
    case 'cancel': return P.a / P.b;
    case 'power': return Math.pow(P.a, P.b);
  }
}
// the numbers that the exercise itself states (an offered result of "right or not?" is not one of them)
function given(p) {
  const P = p[1];
  switch (p[0]) {
    case 'col': case 'zeros': case 'cancel': return [P.a, P.b];
    case 'split5': return [P.r, P.c];
    case 'area': case 'areadiv': return [P.parts.reduce((s, x) => s + x, 0), P.b];
    case 'grid': return [P.a[0] + P.a[1], P.b[0] + P.b[1]];
    case 'slide': return [P.n, Math.pow(10, P.k)];
    case 'power': return [P.a];
  }
}
let n = 0, nulls = {}, seen = {}, longest = {};
function checkScene(sc, p, q) {
  const s = JSON.stringify([q && plain(q.text), p]);
  assert(sc && typeof sc.html === 'string' && sc.html.indexOf('<svg') === 0, 'no html ' + s);
  assert(sc.ms >= 1500 && sc.ms <= 18000, 'length ' + sc.ms + ' ' + s);
  assert(!/NaN|undefined|Infinity/.test(sc.html), 'bad number ' + s);
  const tx = texts(sc.html), secret = String(trueAnswer(q, p)), gv = given(p).map(String);
  assert(tx.length === (sc.html.match(/<text/g) || []).length, 'a text that the check cannot read ' + s);
  assert(tx.some(t => t[3] === '?'), 'no "?" ' + s);
  for (const t of tx) {
    assert(!/[A-Za-zÀ-ÖØ-öø-ɏͰ-ϿЀ-ӿ֐-׿؀-ۿ]/.test(t[3]), 'letters: ' + t[3] + ' ' + s);
    assert(/^[\d,+−×:<>=?]+$/.test(t[3]), 'not a digit or a sign: ' + t[3] + ' ' + s);
    assert(t[2] >= 11, 'text too small: ' + t.join(' ') + ' ' + s);
    assert(t[0] >= 6 && t[0] <= 314 && t[1] >= 8 && t[1] <= 222, 'text outside: ' + t.join(' ') + ' ' + s);
    if (gv.indexOf(secret) < 0) assert(t[3].replace(/,/g, '') !== secret, 'the answer is written: ' + s);
  }
  for (const mk of sc.marks) {
    assert(/^[\d,]+$/.test(mk.s) && /^[abg]$/.test(mk.c) && mk.t >= 0 && mk.t * 1000 <= sc.ms, 'mark ' + JSON.stringify(mk) + ' ' + s);
    if (q) assert(String(q.text).replace(/[⁦⁩֑-ׇ]/g, '').match(/[\d,]*\d/g).indexOf(mk.s) >= 0 || q.fmt === 'word', 'the mark is not on the card: ' + mk.s + ' ' + s);
  }
  for (const t of sc.ticks) assert(t >= 0 && t * 1000 <= sc.ms, 'tick ' + t + ' ' + s);
  longest[p[0]] = Math.max(longest[p[0]] || 0, sc.ms);
  n++;
}

// 1. every exercise of these kinds, grades 3 and 4, every format
const rnd = L.seeded(7);
for (const g of [3, 4]) {
  L.setGrade(g);
  for (const tp of L.TOPICS) {
    if (tp.g !== g || tp.sub) continue;
    for (let lv = 1; lv <= tp.levels.length; lv++) for (let i = 0; i < 400; i++) {
      const base = L.makeQuestion(tp.id, lv, rnd);
      if (!KINDS[base.ex.kind]) continue;
      for (const q of variants(L, base, rnd)) {
        const p = T.pick(q), key = g + ' ' + q.ex.kind + ' ' + q.fmt;
        assert(p, 'no scene is chosen: ' + key + ' ' + plain(q.text));
        const sc = T.scene(q);
        if (MINE.indexOf(p[0]) < 0) { assert(sc, 'the scene of grade 2 gave nothing: ' + key + ' ' + plain(q.text)); continue; } // a story, or 6 × 10 as rows of ten
        seen[key] = (seen[key] || 0) + 1;
        if (!sc) {
          // the deliberate nulls: one of the helping numbers of the picture would be the answer itself
          const P = p[1], ans = trueAnswer(q, p);
          const ok = (p[0] === 'areadiv' && P.parts[1] === ans) ||            // 45 : 3 = 30 : 3 + 15 : 3, and the answer is 15
            (p[0] === 'cancel' && (P.b / 10 === ans || ans === 10)) ||           // 160 : 40 = 16 : 4 = 4; 300 : 30 (": 10" is written)
            (p[0] === 'col' && P.op === '−' && ans <= 19) ||                      // a tiny difference can be one of the borrowed values (10..18) or a digit
            (p[0] === 'slide' && /^10*$/.test(String(P.n)));                      // 10 × 100: the answer is a head of the table
          assert(ok, 'a null that is not on the list: ' + key + ' ' + plain(q.text) + ' ' + JSON.stringify(p));
          nulls[p[0]] = (nulls[p[0]] || 0) + 1;
          continue;
        }
        assert(sc.name === p[0]);
        checkScene(sc, p, q);
      }
    }
  }
}
for (const k of ['3 vert choice', '3 vert tf', '3 vert cmp', '4 vert choice', '3 split choice', '3 split array', '3 area cmp', '4 area tf', '3 splitdiv choice', '4 grid choice', '3 shift choice', '3 zeros tf', '4 zeros cmp', '4 tens choice', '4 power cmp'])
  assert(seen[k] > 20, 'too few exercises of ' + k + ': ' + seen[k]);
console.log('   exercises: ' + JSON.stringify(seen));
console.log('   nulls on purpose: ' + JSON.stringify(nulls) + '   longest (ms): ' + JSON.stringify(longest));

// 2. the whole range of every scene, straight
const run = (name, P) => { const sc = T.run(name, P); if (sc) checkScene(sc, [name, P], null); return sc; };
let s = 11; const r = k => { s = (s * 1103515245 + 12345) % 2147483648; return s % k; };
for (let i = 0; i < 6000; i++) {
  const d = 2 + r(5), a = Math.pow(10, d - 1) + r(Math.pow(10, d) - Math.pow(10, d - 1)), b = 1 + r(i % 3 ? a : Math.min(a, 999));
  if (a + b <= 999999) assert(run('col', { a, b, op: '+' }), 'col + ' + a + ' ' + b);
  run('col', { a, b, op: '−' });
}
for (const [a, b] of [[999, 1], [9999, 1], [99999, 1], [1, 99999], [86, 419], [500000, 499999], [999999 - 5, 5]]) assert(run('col', { a, b, op: '+' }), 'col + ' + a + ' ' + b);
for (const [a, b] of [[1000, 1], [100000, 1], [100000, 99999], [900000, 1], [70003, 6], [1005, 998], [999999, 999999], [200, 100]]) run('col', { a, b, op: '−' });
assert(run('col', { a: 100000, b: 1, op: '−' }), 'the longest chain of borrows');
for (let rr = 6; rr <= 10; rr++) for (let c = 2; c <= 10; c++) assert(run('split5', { r: rr, c }), 'split5 ' + rr + ' ' + c);
for (let a = 11; a <= 9999; a += a < 1000 ? 1 : 7) {
  if (a % 10 === 0) continue;
  const ds = String(a).split('').map(Number), parts = []; ds.forEach((x, i) => { if (x) parts.push(x * Math.pow(10, ds.length - 1 - i)); });
  if (parts.length < 2) continue;
  for (const b of a < 1000 ? [2, 5, 9] : [7]) assert(run('area', { parts, b }), 'area ' + a + ' ' + b);
}
for (let b = 2; b <= 9; b++) for (let q = 11; q <= 19 && b * q <= 99; q++) { const sc = run('areadiv', { parts: [10 * b, b * (q - 10)], b }); assert(sc || b * (q - 10) === q, 'areadiv ' + b * q + ' ' + b); }
for (let a = 11; a <= 99; a++) for (let b = 11; b <= 99; b += 3) if (a % 10 && b % 10) assert(run('grid', { a: [a - a % 10, a % 10], b: [b - b % 10, b % 10] }), 'grid ' + a + ' ' + b);
for (let k = 1; k <= 3; k++) for (let x = 2; x <= 999; x++) { const sc = run('slide', { n: x, k }); assert(sc || String(x).length + k > 6 || /^10*$/.test(String(x)), 'slide ' + x + ' ' + k); }
for (let ca = 2; ca <= 35; ca++) for (let cb = 2; cb <= 9; cb++) for (let za = 0; za <= 2; za++) for (let zb = 0; zb <= 2; zb++) {
  if (za + zb === 0 || (ca % 10 === 0) || ca > 9 && za) continue;
  assert(run('zeros', { a: ca * Math.pow(10, za), b: cb * Math.pow(10, zb), op: '×', za, zb }), 'zeros × ' + ca + ' ' + cb + ' ' + za + ' ' + zb);
}
for (let b = 2; b <= 9; b++) for (let q = 1; q <= 10; q++) for (let z = 1; z <= 2; z++) assert(run('zeros', { a: b * q * Math.pow(10, z), b, op: ':', za: z, zb: 0 }), 'zeros : ' + b + ' ' + q + ' ' + z);
for (let k = 2; k <= 9; k++) for (let q = 3; q <= Math.floor(99 / k); q++) { const sc = run('cancel', { a: k * 10 * q, b: k * 10 }); assert(sc || q === k || q === 10, 'cancel ' + k * 10 * q + ' ' + k * 10); }
for (let a = 2; a <= 10; a++) for (let b = 2; b <= (a === 2 ? 9 : a === 3 ? 6 : a <= 5 ? 4 : a <= 7 || a === 10 ? 3 : 2); b++) assert(run('power', { a, b }), 'power ' + a + ' ' + b);
// what a scene cannot draw: it steps aside and never throws
for (const [name, P] of [['col', { a: 5, b: 3, op: '+' }], ['col', { a: 12, b: 30, op: '−' }], ['col', { a: 1234567, b: 5, op: '+' }], ['col', { a: 12.5, b: 3, op: '+' }], ['col', { a: 40, b: 3, op: '×' }], ['split5', { r: 4, c: 6 }], ['split5', { r: 12, c: 15 }],
  ['area', { parts: [40], b: 3 }], ['area', { parts: [], b: 3 }], ['area', {}], ['areadiv', { parts: [60, 37], b: 6 }], ['areadiv', {}], ['grid', { a: [30, 0], b: [20, 5] }], ['grid', {}], ['slide', { n: 4500, k: 3 }], ['slide', { n: 0, k: 1 }], ['slide', {}],
  ['zeros', { a: 600, b: 3, op: '×', za: 0, zb: 0 }], ['zeros', { a: 601, b: 3, op: '×', za: 2, zb: 0 }], ['zeros', {}], ['cancel', { a: 275, b: 30 }], ['cancel', {}], ['power', { a: 12, b: 2 }], ['power', { a: 3, b: 12 }], ['power', {}]])
  assert.strictEqual(T.run(name, P), null, name + ' ' + JSON.stringify(P));

// 3. grade 2 gets what it got before this file was added
const without = load(['core', 'math', 'more']);
for (const [C2, tag] of [[without, 'a'], [ctx, 'b']]) {
  C2.L.setGrade(2); const rr = C2.L.seeded(5), out = [];
  for (const tp of C2.L.TOPICS) {
    if (tp.g !== 2 || tp.sub) continue;
    for (let lv = 1; lv <= tp.levels.length; lv++) for (let i = 0; i < 60; i++) for (const q of variants(C2.L, C2.L.makeQuestion(tp.id, lv, rr), rr)) { const sc = C2.TrollShow.scene(q); out.push(sc ? sc.name + sc.ms + sc.html.length : '-'); }
  }
  if (tag === 'a') ctx.__g2 = out.join('|'); else assert(ctx.__g2 === out.join('|') && out.length > 2000, 'grade 2 changed');
}
for (const name of MINE) assert(T.names().indexOf(name) >= 0, name + ' is not registered');
console.log('ALGO OK ' + n);
