// Task "selftest": the self-test ("מִבְחָן עַצְמִי"). Every house of grades 1-4 has a month; a test of "the class" holds only what is taught by the
// day; a harder test holds only houses the player finished a round of, won or not; the length, the time and the bonus.   Usage: node tests/selftest.test.js
const fs = require('fs'), vm = require('vm'), assert = require('assert'), path = require('path');
const root = path.join(__dirname, '..'), html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const ctx = { console }; ctx.window = ctx; ctx.TROLL_PACKS = []; vm.createContext(ctx);
for (const f of fs.readdirSync(path.join(root, 'packs')).filter(x => /\.js$/.test(x)).sort()) vm.runInContext(fs.readFileSync(path.join(root, 'packs', f), 'utf8'), ctx);
for (const m of html.matchAll(/<script id="(logic|pad-logic|padkind)">([\s\S]*?)<\/script>/g)) vm.runInContext(m[2] + (m[1] === 'logic' ? ';this.L=TrollLogic;this.TrollLogic=TrollLogic;' : ''), ctx);
const L = ctx.L, rnd = L.seeded(77);

// the bonus: over 70% the big one, from 50% the usual one, under it none
assert.deepStrictEqual([[12, 12], [9, 12], [8, 12], [7, 10], [8, 10], [6, 12], [5, 10], [5, 12], [0, 10], [0, 0]].map(x => L.quizTier(x[0], x[1])), [2, 2, 1, 1, 2, 1, 1, 0, 0, 0]);
// a star for every answer that was right (under 60% the factor of every round); the bonus is coins only
assert.deepStrictEqual([[12, 12], [9, 12], [8, 12], [0, 12]].map(x => L.quizPay(x[0], x[1])).map(x => [x.xp, x.ss, x.coins]), [[12, 12, 100], [12, 9, 100], [12, 8, 40], [1, 0, 0]]);
assert(L.QUIZ.COINS[2] > 2 * L.QUIZ.COINS[1] && L.QUIZ.COINS[1] > 0 && L.QUIZ.COINS[0] === 0 && L.QUIZ.MS === 8 * 60000 && L.QUIZ.FILL * 1000 < L.QUIZ.MS * 0.8);

// the calendar: a month counts when it is over
assert(L.taught(11, '2026-12-17') && !L.taught(12, '2026-12-17') && L.taught(12, '2026-12-31') && L.taught(12, '2027-01-02') && !L.taught(1, '2026-12-31') && L.taught(8, '2026-09-01') && !L.taught(9, '2026-09-10') && L.taught(6, '2027-07-01') && L.taught(6, '2027-08-20') && !L.taught(0, '2027-07-01') && !L.taught(6, '2027-06-10'));
for (const t of L.TOPICS) if (t.g <= 4 && t.sub !== 'gift') { const r = L.PACE[t.id]; assert(r && r.length === t.levels.length && r.every(m => [0, 1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12].includes(m)), 'no calendar for ' + t.id); }

let n = 0, longest = 0; const few = [];
const days = ['2026-09-02', '2026-10-15', '2026-12-17', '2027-02-20', '2027-06-30'];
for (const g of [1, 2, 3, 4]) {
  const st = L.newState(g), subs = L.quizSubs(st);
  assert.strictEqual(subs.includes('sci'), g === 4, 'science belongs to grade 4');
  for (const day of days) for (const sub of [...subs, 'mix']) {
    const ok = new Set(); (sub === 'mix' ? subs : [sub]).forEach(x => L.quizPlaces(st, x, 'year', day).forEach(p => ok.add(p.join(':'))));
    assert(ok.size, 'nothing to ask: grade ' + g + ' ' + sub + ' ' + day);
    for (let k = 0; k < 12; k++) { check(L.quizNew(st, sub, 'year', rnd, [], day), st, sub, ok, g, day); }
  }
  for (const sub of subs) { // nothing of a later month, unless the year has only begun
    const at = L.quizPlaces(st, sub, 'year', '2026-12-17'); if (at.length >= 2 && at.every(p => L.TOPICS.find(t => t.id === p[0]).g === g)) at.forEach(p => assert([8, 9, 10, 11].includes(L.paceOf(p[0], p[1])), p.join(' ')));
    const a = L.quizPlaces(st, sub, 'year', '2026-12-17').length, b = L.quizPlaces(st, sub, 'year', '2027-06-30').length; assert(b >= a, 'the material grows: ' + g + sub);
  }
  // harder: nothing before a round was finished; a round that was not won counts as well
  for (const sub of [...subs, 'mix']) assert.strictEqual(L.quizNew(st, sub, 'done', rnd, [], days[2]).items.length, 0);
  const id = L.topicsFor(st, 'math')[0], lv = st.levels[id], lost = L.finishHouse(st, id, lv, [false, false, false, false, false, false, true, false]).state;
  assert(!L.houseWon(lost, id, lv)); assert.strictEqual(JSON.stringify(L.quizPlaces(lost, 'math', 'done', days[2])), JSON.stringify([[id, lv]]));
  let pl = st; for (const s of subs) for (const t of L.topicsFor(st, s)) pl = L.finishHouse(pl, t, 1, [true, true, true, true, true, true, true, true]).state;
  for (const sub of [...subs, 'mix']) { const ok = new Set(); L.TOPICS.forEach(t => { if (t.g === g) ok.add(t.id + ':1'); }); for (let k = 0; k < 12; k++) check(L.quizNew(pl, sub, 'done', rnd, [], days[2]), pl, sub, ok, g, 'done'); }
}
function check(T, st, sub, ok, g, where) {
  const w = 'grade ' + g + ' ' + sub + ' ' + where; n++;
  if (T.items.length < L.QUIZ.MIN) few.push(w + ' ' + T.items.length); assert(T.items.length >= 4 && T.items.length <= 12, w + ': ' + T.items.length + ' exercises');
  longest = Math.max(longest, T.secs); assert(T.secs * 1000 <= L.QUIZ.MS, w + ': too long ' + T.secs);
  const keys = new Set(); T.items.forEach(q => { assert(ok.has(q.topic + ':' + q.level), w + ': not from its houses ' + q.topic + ' ' + q.level); assert(!keys.has(q.key), w + ': twice ' + q.key); keys.add(q.key); assert(q.options.includes(q.answer) && q.fmt !== 'order' && q.fmt !== 'pairs' && q.ex && q.ex.steps.length, w + ': not whole ' + q.text); });
  if (sub === 'mix') { const c = {}; T.items.forEach(q => c[q.qsub] = (c[q.qsub] || 0) + 1); const v = Object.values(c); assert(v.length >= 2 && Math.max(...v) - Math.min(...v) <= 3, w + ': not shared between the subjects ' + JSON.stringify(c)); }
}
console.log('SELFTEST OK ' + n + ' tests, the longest is planned for ' + longest + ' seconds' + (few.length ? '; short tests: ' + [...new Set(few)].slice(0, 8).join(', ') : ''));

// the temporary mid-year test of grade 2 ('mid'): only in grade 2 and only until MID.until; every exercise has its answer among distinct options;
// arithmetic and geometry both come, and the four kinds that no house has (comparing, the hundred chart, a word problem, tens and ones) all appear
{
  const s2 = Object.assign(L.newState(), { grade: 2 }), kinds = {}, day = '2026-12-20';
  assert(L.midOn(s2, day) && !L.midOn(s2, '2027-02-01') && !L.midOn(Object.assign(L.newState(), { grade: 3 }), day));
  assert.strictEqual(L.quizPlaces(Object.assign(L.newState(), { grade: 3 }), 'math', 'mid', day).length, 0);
  L.MID.math.concat(L.MID.geo).forEach(p => { if (p[0][0] !== '*') assert(L.TOPICS.some(t => t.id === p[0] && t.levels.length >= p[1]), 'a house of the mid test is missing: ' + p); });
  let seed = 7; const rng = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 300; i++) {
    const T = L.quizNew(s2, ['mix', 'math', 'geo'][i % 3], 'mid', rng, [], day);
    assert(T.items.length >= L.QUIZ.MIN && T.items.length <= L.MID.size && T.secs <= L.QUIZ.FILL + 80, 'size ' + T.items.length + ' secs ' + T.secs);
    if (i % 3 === 0) assert(T.items.some(q => q.qsub === 'math') && T.items.some(q => q.qsub === 'geo'));
    T.items.forEach(q => {
      assert(q.options.indexOf(q.answer) >= 0 && new Set(q.options).size === q.options.length && q.options.length >= 2, 'options: ' + q.text + ' ' + q.options);
      if (/^\*/.test(q.key)) { kinds[q.key.split('|')[0]] = 1; assert(q.options.every(x => typeof x === 'string' || (x >= 0 && x <= 110)), q.text + ' ' + q.options); assert(q.ex.steps[0].say && q.ex.steps[0].m && (!q.optHtml || q.options.every(x => q.optHtml[x])), q.text); }
    });
  }
  assert.deepStrictEqual(Object.keys(kinds).sort(), ['*chart', '*cmp', '*line', '*prop', '*read', '*shape', '*tens', '*word']);

}
