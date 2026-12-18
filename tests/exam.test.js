// Task "final": the summary test of a grade (grades 2 and 4). Its exercises (L.examNew) are whole and of that grade only, from every house
// of the grade; its word problems are right and fully vocalised. Passing it once opens the topics of the next grade and makes the rounds of
// the own grade harder, for that school year only (it ends on the first of September).
const fs = require('fs'), vm = require('vm'), assert = require('assert'), path = require('path');
const root = path.join(__dirname, '..'), html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const ctx = { console }; ctx.window = ctx; ctx.TROLL_PACKS = []; vm.createContext(ctx);
for (const f of fs.readdirSync(path.join(root, 'packs')).filter(x => /\.js$/.test(x)).sort()) vm.runInContext(fs.readFileSync(path.join(root, 'packs', f), 'utf8'), ctx);
vm.runInContext(/<script id="logic">([\s\S]*?)<\/script>/.exec(html)[1] + ';this.L=TrollLogic;', ctx);
const L = ctx.L, X = L.EXAM;
let seed = 11; const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
const nums = t => t.replace(/,/g, '').match(/\d+/g).map(Number);

// who sees the tile
assert(L.examOn({ grade: 4 }) && L.examOn({ grade: 2 }) && !L.examOn({ grade: 3 }) && !L.examOn({ grade: 1 }) && !L.examOn(null));
assert.strictEqual(L.examNeed(40), 32); assert.strictEqual(L.examNeed(30), 24); assert.strictEqual(L.examNeed(10), 8);
const SIZE = { 2: 30, 4: 40 }; let all = 0, sources = 0;
for (const g of [2, 4]) {
  const PARTS = L.examParts(g); let slots = 0; const used = {};
  // (science is left out of the summary test on purpose: it came in the middle of the year, and the test opens the next grade)
  // the material: every slot comes from the grade, and every house of the grade that is not enrichment has a slot
  for (const p of PARTS) for (const s of p.slots) { slots++; for (const x of s) { used[x[0] + ':' + x[1]] = 1; if (x[0] === 'word') continue; const t = L.TOPICS.find(t => t.id === x[0]); assert(t && t.g === g && !t.gift, 'not of grade ' + g + ': ' + x); assert(t.levels[x[1] - 1] && t.levels[x[1] - 1].g === g, 'no such house: ' + x); } }
  assert.strictEqual(slots, SIZE[g]);
  for (const t of L.TOPICS) if (t.g === g && !t.gift && t.sub !== 'sci') t.levels.forEach((d, i) => { if (!d.enr && t.id + (i + 1) !== 'eng4talk3') assert(used[t.id + ':' + (i + 1)], 'grade ' + g + ': a house of the year is not in the test: ' + t.id + ' ' + (i + 1)); });
  for (const sub of ['math', 'heb', 'eng']) assert(PARTS.filter(p => p.sub === sub).reduce((n, p) => n + p.slots.length, 0) >= 5, g + ' ' + sub);

  // 300 tests: every exercise is whole
  const kinds = {};
  for (let n = 0; n < 300; n++) {
    const T = L.examNew(rnd, [], g), keys = new Set();
    assert.strictEqual(T.length, PARTS.length);
    T.forEach((P, pi) => {
      assert.strictEqual(P.id, PARTS[pi].id); assert.strictEqual(P.items.length, PARTS[pi].slots.length);
      P.items.forEach((q, i) => {
        all++;
        const s = JSON.stringify([q.topic, q.level, q.text, q.answer, q.options]);
        assert(q.options.length >= 2 && q.options.length <= 4 && new Set(q.options).size === q.options.length, 'options ' + s);
        assert(q.options.indexOf(q.answer) >= 0, 'the answer is not among the options ' + s);
        assert.strictEqual(q.g, g, 'grade ' + s); assert(!q.enr, 'enrichment ' + s);
        assert(PARTS[pi].slots[i].some(x => x[0] === 'word' ? q.topic === 'exam4' && q.word === x[1] : q.topic === x[0] && q.level === x[1]), 'not from its slot ' + s);
        assert(q.ex && q.ex.steps && q.ex.steps.length >= 1 && q.ex.steps.every(st => typeof st.say === 'string' && st.say), 'no explanation ' + s);
        assert(!keys.has(q.key), 'twice in one test ' + s); keys.add(q.key);
        assert(L.examRight(q, q.options.indexOf(q.answer)) && !L.examRight(q, (q.options.indexOf(q.answer) + 1) % q.options.length) && !L.examRight(q, null));
        assert(['choice', 'tf', 'cmp'].includes(q.fmt), 'format ' + q.fmt + ' ' + s);
        kinds[q.topic + ':' + q.level + (q.word ? ':' + q.word : '')] = 1;
      });
    });
  }
  // every place a slot may come from was used
  for (const p of PARTS) for (const s of p.slots) for (const x of s) assert(kinds[x[0] === 'word' ? 'exam4:1:' + x[1] : x[0] + ':' + x[1]], 'grade ' + g + ' never drawn: ' + x);
  sources += Object.keys(kinds).length;
  // a test avoids what the child saw lately, when the house has something else (the arithmetic: the packs have few exercises in a house)
  if (g === 4) { const T1 = L.examNew(rnd, [], g), seen = [].concat(...T1.filter(p => p.sub === 'math').map(p => p.items.map(q => q.key))); let rep = 0, tot = 0;
    for (let n = 0; n < 40; n++) L.examNew(rnd, seen, g).forEach(p => p.items.forEach(q => { tot++; if (seen.includes(q.key)) rep++; }));
    assert(rep / tot < 0.05, 'repeats ' + rep + ' of ' + tot); }
}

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

// the pass: one school year, one grade
assert.strictEqual(L.schoolYear('2026-12-05'), 2026); assert.strictEqual(L.schoolYear('2027-08-31'), 2026); assert.strictEqual(L.schoolYear('2027-09-01'), 2027);
for (const g of [2, 4]) {
  let s = L.newState(g);
  assert(!L.examPassed(s, '2026-12-05') && !L.hasGold(s));
  const before = JSON.stringify(s), p = L.examPass(s, '2026-12-05');
  assert.strictEqual(JSON.stringify(s), before, 'examPass changed its argument');
  assert(L.hasGold(p) && L.examPassed(p, '2026-12-05') && L.examPassed(p, '2027-08-31') && !L.examPassed(p, '2027-09-01'), 'the pass and its school year');
  assert.strictEqual(JSON.stringify(L.loadState(JSON.stringify(p)).exam), JSON.stringify({ y: 2026, g }), 'the pass is saved and loaded');
  assert(!L.examPassed(L.setGrade(p, g === 2 ? 3 : 3), '2026-12-05'), 'another grade: the pass does not count');
  assert(L.examPassed(L.examPass(L.giveGold(s), '2026-12-05'), '2026-12-05'), 'a player who has the gold troll already');
  for (const bad of [{ y: 'x', g }, { y: 2026 }, 7, null, [2026, g]]) assert(!L.loadState(JSON.stringify(Object.assign({}, s, { exam: bad }))).exam, 'a broken record is dropped');
}
// the test of grade 4 before the summary test gave the gold troll and kept no record: in the school year 2026 that troll is the pass. Not in grade 2 (its gold troll came from another practice)
{ const old = g => L.loadState(JSON.stringify(L.giveGold(L.newState(g))));
  if (L.schoolYear() === 2026) assert(L.examPassed(old(4)) && L.challengeOpen(old(4), 'math'), 'grade 4 with the gold troll of the old test: the gold topics are open');
  assert(!old(2).exam, 'grade 2: the gold troll alone is not a pass'); assert(!L.loadState(JSON.stringify(L.newState(4))).exam, 'no gold troll: no pass'); }
// the gate of the next grade: in a grade with a test only the test opens it (not a bridge mission, not stars that are there already)
{ const RealDate = Date; const at = d => { ctx.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [d + 'T12:00:00'])); } static now() { return new RealDate(d + 'T12:00:00').getTime(); } }; };
  for (const g of [2, 4]) {
    let s = L.newState(g); const own = L.topicsFor(s, 'math')[0];
    s.boss[own][g] = true;
    at('2026-12-05');
    assert(!L.challengeOpen(s, 'math'), 'grade ' + g + ': a bridge mission must not open the next grade');
    const p = L.examPass(s);
    assert(L.challengeOpen(p, 'math') && L.challengeOpen(p, 'heb') && L.challengeOpen(p, 'eng'), 'grade ' + g + ': the test opens the next grade');
    at('2027-09-01'); assert(!L.challengeOpen(p, 'math'), 'grade ' + g + ': a new school year shuts it'); assert(L.hasGold(p));
    at('2026-12-05');
    // harder rounds in the own grade
    const mean = st => { let sum = 0, n = 0; for (let k = 0; k < 60; k++) L.createHouseRound(st, own, 2, rnd, []).qs.forEach(q => { sum += q.d; n++; }); return sum / n; };
    const a = mean(s), b = mean(p);
    assert(b > a + 0.25, 'grade ' + g + ': the rounds after the test are not harder: ' + a.toFixed(2) + ' -> ' + b.toFixed(2));
  }
  { let s = L.newState(3); const own = L.topicsFor(s, 'math')[0]; assert(!L.challengeOpen(s, 'math')); s.boss[own][3] = true; assert(L.challengeOpen(s, 'math'), 'grade 3 has no test: the bridge mission opens the next grade as before'); }
  ctx.Date = RealDate; }
console.log('EXAM OK ' + all + ' exercises in 600 tests, ' + sources + ' sources');
