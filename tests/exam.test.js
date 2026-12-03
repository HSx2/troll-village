// Task "exam4": the test of the middle of the year of grade 4. Its exercises (L.examNew) are whole, of grade 4 only, come only from the
// material that the pacing of the Ministry of Education puts before Hanukkah, and its word problems are right and fully vocalised.
const fs = require('fs'), vm = require('vm'), assert = require('assert'), path = require('path');
const root = path.join(__dirname, '..'), html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const ctx = { console }; ctx.window = ctx; ctx.TROLL_PACKS = []; vm.createContext(ctx);
for (const f of ['geo4', 'heb4', 'eng4', 'geo5']) vm.runInContext(fs.readFileSync(path.join(root, 'packs', f + '.js'), 'utf8'), ctx);
vm.runInContext(/<script id="logic">([\s\S]*?)<\/script>/.exec(html)[1] + ';this.L=TrollLogic;', ctx);
const L = ctx.L, X = L.EXAM;
let seed = 11; const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
const nums = t => t.replace(/,/g, '').match(/\d+/g).map(Number);

// who sees the tile
assert(L.examOn({ grade: 4 }) && !L.examOn({ grade: 2 }) && !L.examOn({ grade: 3 }) && !L.examOn({ grade: 1 }) && !L.examOn(null));
// the material: nothing that the pacing puts after Hanukkah (two digits times two digits, mixed numbers and adding fractions, divisibility by
// 3-6-9, primes, powers, the order of operations, boxes and volume, symmetry), nothing of grade 5
const LATER = { g4mul: [3], g4frac: [4, 6, 8], g4exp: [1, 2, 3], g4ord: [1, 2, 3], geo4box: [1, 2, 3, 4, 5], geo4sym: [1, 2, 3, 4], geo4poly: [5], geo4area: [5] };
let slots = 0;
for (const p of X.PARTS) for (const s of p.slots) { slots++; for (const x of s) { if (x[0] === 'word') continue; assert(/^(g4|geo4|heb4|eng4)/.test(x[0]), x[0]); assert(!(LATER[x[0]] || []).includes(x[1]), 'after Hanukkah: ' + x); } }
assert.strictEqual(slots, 40); assert.strictEqual(L.examNeed(40), 32); assert.strictEqual(L.examNeed(27), 22);
assert.strictEqual(X.PARTS.map(p => p.sub).filter((x, i, a) => a.indexOf(x) === i).join(), 'math,heb,eng');
for (const sub of ['math', 'heb', 'eng']) assert(X.PARTS.filter(p => p.sub === sub).reduce((n, p) => n + p.slots.length, 0) >= 10, sub); assert.strictEqual(L.examNeed(10), 8); assert.strictEqual(L.examNeed(25), 20);

// 300 tests: every exercise is whole
let all = 0; const kinds = {};
for (let n = 0; n < 300; n++) {
  const T = L.examNew(rnd, []), keys = new Set();
  assert.strictEqual(T.length, X.PARTS.length);
  T.forEach((P, pi) => {
    assert.strictEqual(P.id, X.PARTS[pi].id); assert.strictEqual(P.items.length, X.PARTS[pi].slots.length);
    P.items.forEach((q, i) => {
      all++;
      const s = JSON.stringify([q.text, q.answer, q.options]);
      assert(q.options.length >= 2 && q.options.length <= 4 && new Set(q.options).size === q.options.length, 'options ' + s);
      assert(q.options.indexOf(q.answer) >= 0, 'the answer is not among the options ' + s);
      assert.strictEqual(q.g, 4, 'grade ' + s); assert(!q.enr, 'enrichment ' + s);
      assert(X.PARTS[pi].slots[i].some(x => x[0] === 'word' ? q.topic === 'exam4' && q.word === x[1] : q.topic === x[0] && q.level === x[1]), 'not from its slot ' + s);
      assert(q.ex && q.ex.steps && q.ex.steps.length >= 1 && q.ex.steps.every(st => typeof st.say === 'string' && st.say), 'no explanation ' + s);
      assert(!keys.has(q.key), 'twice in one test ' + s); keys.add(q.key);
      assert(L.examRight(q, q.options.indexOf(q.answer)) && !L.examRight(q, (q.options.indexOf(q.answer) + 1) % q.options.length) && !L.examRight(q, null));
      assert(['choice', 'tf', 'cmp'].includes(q.fmt), 'format ' + q.fmt);
      kinds[q.topic + ':' + q.level + (q.word ? ':' + q.word : '')] = 1;
    });
  });
}
// every place a slot may come from was used
for (const p of X.PARTS) for (const s of p.slots) for (const x of s) assert(kinds[x[0] === 'word' ? 'exam4:1:' + x[1] : x[0] + ':' + x[1]], 'never drawn: ' + x);
// a test avoids what the child saw lately, when the house has something else
{ const T1 = L.examNew(rnd, []), seen = [].concat(...T1.map(p => p.items.map(q => q.key))); let rep = 0, tot = 0;
  for (let n = 0; n < 40; n++) L.examNew(rnd, seen).forEach(p => p.items.forEach(q => { tot++; if (seen.includes(q.key)) rep++; }));
  assert(rep / tot < 0.05, 'repeats ' + rep + ' of ' + tot); }

// the word problems: the answer is the one of the story, and every Hebrew word is vocalised
for (const k of ['add', 'cmp', 'mul', 'two', 'rem']) for (let n = 0; n < 400; n++) {
  const q = L.examWord(k, rnd), v = nums(q.text), s = q.text + ' → ' + q.answer;
  if (k === 'add') assert.strictEqual(q.answer, v[0] + v[1], s);
  if (k === 'cmp') { assert(v[0] > v[1] && v[1] >= 1000, s); assert.strictEqual(q.answer, v[0] - v[1], s); }
  if (k === 'mul') assert.strictEqual(q.answer, v[0] * v[1], s);
  if (k === 'two') assert(q.answer === v[0] * v[1] + v[2] || (q.answer === v[0] - v[1] * v[2] && q.answer > 0), s);
  if (k === 'rem') { assert(v[0] % v[1] !== 0, s); assert.strictEqual(q.answer, Math.ceil(v[0] / v[1]), s); }
  assert(q.rtl && q.options.length === 4 && new Set(q.options).size === 4 && q.options.every(o => Number.isInteger(o) && o >= 0), s);
  for (const t of [q.text].concat(q.ex.steps.map(st => st.say))) for (const w of t.match(/[֑-ת]+/g) || []) assert(w.replace(/[֑-ׇ]/g, '').length < 2 || /[ְ-ׇ]/.test(w), 'not vocalised: ' + w + ' in ' + t);
  const last = q.ex.steps[q.ex.steps.length - 1]; assert(nums(last.say).includes(q.answer), 'the explanation does not reach the answer: ' + last.say + ' / ' + s);
}
console.log('EXAM OK ' + all + ' exercises in 300 tests, ' + Object.keys(kinds).length + ' sources');
