// "Show me" in English (assets/show/eng.js): every exercise of English in grades 1 to 4 that is not "put in order" gets a scene, and the
// scene keeps the rules: it is a picture of 320 x 230 with every text inside it, English letters are at least 16 high, there is no Hebrew,
// what the device says is English only and the readings do not run into each other, the length is in range, it ends on the golden "?",
// it is the same every time, and the answer is never written or said ALONE (it may stand among the other answers, in a row that is
// chanted, or be the very thing the exercise lets the child hear). Grade 2 keeps 'hear' for everything.
// node tests/show-eng.test.js
const fs = require('fs'), vm = require('vm'), assert = require('assert'), path = require('path');
const root = path.join(__dirname, '..'), html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const ctx = { console }; ctx.window = ctx; ctx.TROLL_PACKS = []; vm.createContext(ctx);
for (const f of ['eng1', 'eng2', 'eng3', 'eng4']) vm.runInContext(fs.readFileSync(path.join(root, 'packs', f + '.js'), 'utf8'), ctx);
vm.runInContext(/<script id="logic">([\s\S]*?)<\/script>/.exec(html)[1] + ';this.L=TrollLogic;', ctx);
const files = []; html.replace(/<script src="assets\/show\/(\w+)\.js"><\/script>/g, (m, f) => files.push(f)); // the files and their order, as the game loads them
assert(files.indexOf('eng') > 0 && files.indexOf('eng') < files.indexOf('film'), 'eng.js is loaded before film.js');
for (const f of files) vm.runInContext(fs.readFileSync(path.join(root, 'assets', 'show', f + '.js'), 'utf8'), ctx, { filename: f });
const L = ctx.L, T = ctx.TrollShow;
const HEB = /[֐-׿יִ-ﭏ]/, LAT = /[A-Za-z]/, ENG = /^[A-Za-z0-9 ,.'’!?\-]+$/;
const MINE = { each: 1, keys: 1, gloss: 1, read: 1, spot: 1, names: 1, abc: 1, count: 1, teens: 1, week: 1, clock: 1, opp: 1, qword: 1, tale: 1, compare: 1, flash: 1, clap: 1, listen: 1 };
// scenes that say the English name of the picture of the exercise (the picture IS the word; reading the written answers stays the child's work)
const NAMES_THE_PICTURE = { spot: 1, compare: 1 };
const own = h => h.slice(5).replace(/<svg x="[^>]*>[\s\S]*?<\/svg>/g, ''); // without the pictures of the pack that the scene shows
const texts = h => { const re = /<text x="([^"]+)" y="([^"]+)" font-size="([^"]+)"([^>]*)>([\s\S]*?)<\/text>/g, out = []; let m; while ((m = re.exec(h))) out.push({ x: +m[1], y: +m[2], fs: +m[3], start: /text-anchor="start"/.test(m[4]), len: (/textLength="([\d.]+)"/.exec(m[4]) || [])[1], s: m[5].replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&') }); return out; };
const words = s => String(s).split(/[\s,]+/).filter(Boolean).length;
let runs = 0;

function check(q, p, sc, what) {
  runs++;
  assert(sc && typeof sc.html === 'string' && sc.html.indexOf('<svg class="xsvg" viewBox="0 0 320 230"') === 0, 'no picture: ' + what);
  assert(sc.ms >= 1500 && sc.ms <= 18000, 'length ' + sc.ms + ' ' + what);
  assert(!/NaN|undefined|Infinity/.test(sc.html), 'a bad number in ' + what);
  assert.strictEqual(JSON.stringify(T.run(p[0], p[1])), JSON.stringify(T.run(p[0], p[1])), 'not the same twice: ' + what);
  const h = own(sc.html), tx = texts(h), ans = String(q.answer), heard = q.say ? q.say.text : null;
  assert.strictEqual((h.match(/<text/g) || []).length, tx.length, 'a text that the check cannot read in ' + what);
  for (const t of tx) {
    assert(!HEB.test(t.s), 'Hebrew "' + t.s + '" in ' + what);
    if (LAT.test(t.s) || /\d/.test(t.s)) assert(t.fs >= 16, 'small text ' + t.fs + ' "' + t.s + '" in ' + what);
    const w = LAT.test(t.s) ? (t.len ? +t.len : t.s.length * t.fs * 0.5) : t.fs * 0.8, x0 = t.start ? t.x : t.x - w / 2;
    assert(x0 >= 0 && x0 + w <= 320 && t.y - t.fs * 0.5 >= 0 && t.y + t.fs * 0.5 <= 230, 'a text outside the picture: "' + t.s + '" at ' + t.x + ',' + t.y + ' size ' + t.fs + ' in ' + what);
  }
  for (const m of h.match(/<rect\b[^>]*>/g) || []) { const v = k => +(new RegExp('\\s' + k + '="(-?[\\d.]+)"').exec(m) || [0, 0])[1]; assert(v('x') >= 0 && v('y') >= 0 && v('x') + v('width') <= 320 && v('y') + v('height') <= 230, 'a box outside the picture: ' + m + ' in ' + what); }
  for (const m of h.match(/<circle\b[^>]*>/g) || []) { const v = k => +(new RegExp('\\s' + k + '="(-?[\\d.]+)"').exec(m) || [0, 0])[1]; assert(v('cx') - v('r') >= 0 && v('cy') - v('r') >= 0 && v('cx') + v('r') <= 320 && v('cy') + v('r') <= 230, 'a circle outside the picture: ' + m + ' in ' + what); }
  assert(/class="xa x-pulse"[^>]*>(<rect[^>]*>)?<circle[^>]*fill="#ffb300"[^>]*><text[^>]*>\?<\/text>/.test(h), 'no golden "?" at the end of ' + what);
  // what is said
  const say = sc.say || [];
  say.forEach((o, i) => {
    assert(ENG.test(o.text), 'not English: "' + o.text + '" in ' + what);
    assert(o.t >= 0 && o.t * 1000 < sc.ms, 'said after the end: ' + what);
    if (i) assert(o.t - say[i - 1].t >= 0.55 + 0.3 * words(say[i - 1].text), 'a reading that cuts the one before it ("' + say[i - 1].text + '" at ' + say[i - 1].t + ', next at ' + o.t + ') in ' + what);
  });
  assert(say.length >= 1, 'a scene of English without sound: ' + what);
  for (const t of sc.ticks || []) assert(t >= 0 && t * 1000 <= sc.ms, 'tick ' + t + ' in ' + what);
  // the answer: never alone
  if (q.fmt !== 'tf') {
    // what is written, line by line (a word may be set letter by letter, and a letter that takes a colour is drawn twice)
    const seenAt = {}, rows = {}, peers = [];
    tx.filter(t => LAT.test(t.s) || /\d/.test(t.s)).forEach(t => { const k = t.x + ',' + t.y; if (seenAt[k]) return; seenAt[k] = 1; (rows[t.y] = rows[t.y] || []).push(t); });
    Object.keys(rows).forEach(y => { const r = rows[y].sort((a, b) => a.x - b.x); r.forEach(t => peers.push({ s: t.s })); if (r.length > 1 && r.every(t => t.s.length === 1)) peers.push({ s: r.map(t => t.s).join('') }); });
    const written = peers.filter(t => t.s === ans), has = o => peers.some(t => t.s === String(o) || t.s === String(o).replace(/ /g, ''));
    const given = String(q.svg || '').replace(/<[^>]+>/g, '') + ' ' + q.text; // what the card of the exercise itself shows
    if (written.length && given.indexOf(ans) < 0) {
      if (p[0] === 'flash') assert(new RegExp('class="xa x-out"[^>]*><g class="xa x-pop"[^>]*><text[^>]*>' + ans + '</text>').test(h), 'the photo of the word must go: ' + what);
      else assert(peers.length >= 3 && (p[0] === 'count' || p[0] === 'tale' || (q.options || []).every(has)), 'the answer is written alone: ' + what);
    }
    const said = say.filter(o => o.text === ans);
    if (said.length && ans !== heard) {
      const distinct = say.map(o => o.text).filter((x, i, a) => a.indexOf(x) === i).length;
      assert(distinct >= 3 || (q.options || []).every(o => say.some(x => x.text === String(o))) || (NAMES_THE_PICTURE[p[0]] && p[1].head ? !!p[1].head.pic : NAMES_THE_PICTURE[p[0]] && !!p[1].pic), 'the answer is said alone: ' + what);
    }
  }
  if (q.topic === 'eng1listen') assert(!tx.some(t => LAT.test(t.s)), 'letters in grade 1: ' + what);
}

const share = {}, bad = [];
for (const g of [1, 2, 3, 4]) {
  L.setGrade(g); const rnd = L.seeded(7 + g);
  for (const tp of L.TOPICS) {
    if (tp.g !== g || tp.sub !== 'eng') continue;
    const sh = share[tp.id] = { dedicated: 0, film: 0, hear: 0, skip: 0, order: 0, all: 0 };
    for (let lv = 1; lv <= tp.levels.length; lv++) for (let i = 0; i < 260; i++) {
      const q = L.makeQuestion(tp.id, lv, rnd), what = tp.id + ' L' + lv + ' ' + JSON.stringify([q.fmt, q.text.replace(/[֑-ׇ]/g, '').slice(0, 30), q.say && q.say.text, q.answer, q.options]);
      sh.all++;
      if (q.fmt === 'order') { sh.order++; assert.strictEqual(T.scene(q), null, what); continue; }
      const p = T.pick(q), sc = T.scene(q);
      if (g === 2) { assert(sc && sc.name === 'hear' && p[0] === 'hear', 'grade 2 keeps hear: ' + what); sh.hear++; continue; }
      if (p && p[0] === 'skip') { assert.strictEqual(sc, null, what); sh.skip++; continue; } // a documented skip: the window of steps
      if (!sc) { bad.push(what); continue; }
      assert.strictEqual(sc.name, p[0], 'the chosen scene is the one that plays: ' + what);
      if (MINE[sc.name]) { check(q, p, sc, sc.name + ' ' + what); sh.dedicated++; }
      else if (sc.name === 'hear') { assert(q.say && sc.say.length === 2, what); sh.hear++; }
      else { assert.strictEqual(sc.name, 'film', what); assert(!q.say, 'the film on a heard exercise: ' + what); sh.film++; }
    }
  }
}
assert.deepStrictEqual(bad.slice(0, 5), [], 'no scene for ' + bad.length + ' exercises');

// the chooser alone: nothing for grade 2, for other subjects, for an exercise without a topic
assert.strictEqual(T.engChoose({ pack: true, topic: 'eng2words', level: 1, fmt: 'choice', say: { text: 'blue' }, answer: 'x', options: ['x'], ex: { steps: [] } }), null);
assert.strictEqual(T.engChoose({ pack: true, topic: 'heb3words', level: 1, fmt: 'choice', answer: 'x', options: ['x'], ex: { steps: [] } }), null);
assert.strictEqual(T.engChoose({ pack: true, fmt: 'choice', say: { text: 'blue' }, answer: 'x', options: ['x'], ex: { steps: [] } }), null);
// the scenes refuse what they cannot show
[['spot', { opts: ['שלום', 'cat'] }], ['names', { given: '1', opts: ['a', 'b'] }], ['abc', { items: ['a', 'c', '?'] }], ['count', { nums: [1, 2, 3, 4, 5, 6, 7] }], ['teens', { d: 5 }], ['week', { i: 9 }], ['clock', {}], ['opp', { say: 'big', a: '', b: '🐭' }],
  ['flash', { say: 'the', word: '' }], ['clap', { pic: '', say: 'dog' }], ['listen', { say: 'dog', pic: 'כלב' }], ['each', { head: { say: 'כלב' }, cards: [] }], ['compare', { anchors: [], words: [{ w: 'a' }], say: 'a' }], ['tale', { q: '', s: 'a' }], ['qword', { say: 'Where?', key: 'Where', icons: '' }]]
  .forEach(x => assert.strictEqual(T.run(x[0], x[1]), null, x[0] + ' ' + JSON.stringify(x[1])));

for (const id of Object.keys(share)) { const s = share[id], n = s.all - s.order, pc = k => String(Math.round(100 * s[k] / n)).padStart(3) + '%'; console.log('   ' + id.padEnd(11) + ' dedicated ' + pc('dedicated') + '   film ' + pc('film') + '   hear ' + pc('hear') + '   skip ' + pc('skip') + '   (' + n + ' exercises, and ' + s.order + ' "put in order" without a scene)'); }
console.log('ENG OK ' + runs);
