// "Show me" (assets/show/heb.js): Hebrew in grades 1-4 and the three number topics of the gifted practice of grade 2.
// Every exercise that is not "put in order" gets a scene, or is a skip that is written down here with its reason (the window of steps stays).
// A scene keeps the rules: its length is in range, it ends on the golden "?", every text stands inside the picture and is big enough to
// read with niqqud, it is the same every time, and it does not write the answer: either the answer is nowhere in it, or the exercise itself
// shows it (a passage), or all the offered answers are shown in the same way (each is tried in the gap, each is checked for the root).
// node tests/show-heb.test.js
const fs = require('fs'), vm = require('vm'), assert = require('assert'), path = require('path');
const root = path.join(__dirname, '..'), html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const ctx = { console }; ctx.window = ctx; ctx.TROLL_PACKS = []; vm.createContext(ctx);
for (const f of fs.readdirSync(path.join(root, 'packs'))) if (/\.js$/.test(f)) vm.runInContext(fs.readFileSync(path.join(root, 'packs', f), 'utf8'), ctx);
vm.runInContext(/<script id="logic">([\s\S]*?)<\/script>/.exec(html)[1] + ';this.L=TrollLogic;', ctx);
for (const f of ['core', 'math', 'more', 'num', 'heb', 'film']) vm.runInContext(fs.readFileSync(path.join(root, 'assets', 'show', f + '.js'), 'utf8'), ctx);
const L = ctx.L, T = ctx.TrollShow, rnd = L.seeded ? L.seeded(7) : Math.random, PER = +process.argv[2] || 150;
const bare = s => String(s).replace(/[\u0591-\u05C7\u200E\u200F\u2066-\u2069]/g, ''), key = s => bare(s).replace(/[^\u05D0-\u05EA0-9]/g, '');
const MINE = { hebcloze: 1, hebwords: 1, hebsyl: 1, hebsame: 1, hebend: 1, hebgroup: 1, hebpair: 1, hebread: 1 };

// The skips: topic and house -> [the biggest share of its exercises that may be skipped, why there is no honest scene]
const SKIP = {
  'heb1mil 2': [1, 'opposites: a word to know'],
  'heb1mil 3': [0.6, 'right or not "many balls": the statement is the whole exercise'],
  'heb1mil 4': [0.6, 'right or not "a nice book": the statement is the whole exercise'],
  'heb1mil 5': [0.4, 'a tool and what is done with it when the two words share no letters: a thing to know'],
  'heb2root 1': [0.5, 'right or not "one flower, many flowers": the statement is the whole exercise'],
  'heb2words 2': [0.15, 'opposites, when the example pair of the explanation is the exercise itself'],
  'heb2spell 1': [1, 'a letter that sounds like another (kaf or qof): the word must be remembered, only the answer could be shown'],
  'heb2spell 2': [0.6, 'the small letter "the" and a small letter that is written apart: a rule to know, its picture is the answer'],
  'heb3words 1': [0.8, 'opposites: a word to know (the exercises with a sentence get a scene)'],
  'heb3words 3': [0.8, 'sayings, right or not and "which saying means...": a thing to know'],
  'heb3gram 4': [0.6, 'which word is the verb: only the answer could be marked'],
  'heb3write 3': [0.75, 'a letter that sounds like another, in a word without a family to lean on'],
  'heb4words 1': [0.1, 'a synonym of two words: no sentence to try it in'],
  'heb4words 2': [1, 'opposites: a word to know'],
  'heb4words 4': [0.15, 'a saying whose words stand apart in the sentence'],
  'heb4root 3': [0.2, 'a root with a weak letter that is not written in every word of the family'],
  'heb4sent 3': [0.15, 'a small word that points to a time or to a place that is not one word of the passage'],
  'heb4read 1': [0.15, 'the question shares no word with the passage'],
  'heb4read 2': [0.25, 'the explanation gives no hint apart from the answer'],
  'giftword 3': [0.1, '"which number divides": the steps only check the answer']
};

// the texts of a scene that stand in its own picture (not inside a picture of the pack): [x, y, size, text, anchor]
function texts(h) {
  const own = h.replace(/^<svg[^>]*>/, '').replace(/<svg[\s\S]*?<\/svg>/g, ''), re = /<text x="([^"]+)" y="([^"]+)" font-size="([^"]+)"([^>]*)>([\s\S]*?)<\/text>/g, out = []; let m;
  while ((m = re.exec(own))) out.push([+m[1], +m[2], +m[3], m[5].replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'), (/text-anchor="(\w+)"/.exec(m[4]) || [])[1]]);
  assert.strictEqual((own.match(/<text/g) || []).length, out.length, 'a text that the check cannot read');
  return out;
}
const allText = h => (h.match(/<text[^>]*>[\s\S]*?<\/text>/g) || []).map(x => x.replace(/<[^>]+>/g, ''));
// is the answer written? as a word of its own (a letter inside a longer word is not the answer)
function written(list, ans) {
  const a = key(ans); if (!a) return false;
  if (/^\d+$/.test(a)) return list.some(t => (t.replace(/,/g, '').match(/\d+/g) || []).indexOf(a) >= 0);   // a number: as a whole number
  if (/[א-ת][.\-][א-ת]/.test(bare(ans))) return list.some(t => bare(t).indexOf(bare(ans)) >= 0);   // a root (ל.מ.ד): a short word of the family that is made of these letters only is not the root written out
  const many = bare(ans).trim().split(/\s+/).length > 1;
  return list.some(t => t !== '?' && (many ? key(t).indexOf(a) >= 0 : bare(t).split(/[\s\u00B7]+/).some(w => key(w) === a)));
}

let n = 0, scenes = 0; const table = {}, used = {}, notes = {};
function check(q, tp, lv) {
  n++;
  const row = table[tp.id] = table[tp.id] || { all: 0, own: 0, film: 0, skip: 0, other: 0 }, what = JSON.stringify([tp.id, lv, bare(q.text), bare(q.answer), q.fmt]);
  const p = T.pick(q);
  assert(p, 'no scene and no skip: ' + what);
  row.all++;
  const where = (used[tp.id + ' ' + lv] = used[tp.id + ' ' + lv] || {}); where[p[0]] = (where[p[0]] || 0) + 1;
  if (p[0] === 'skip') { row.skip++; assert(SKIP[tp.id + ' ' + lv], 'a skip that is not written down: ' + what); assert.strictEqual(T.scene(q), null); return; }
  const sc = T.scene(q);
  assert(sc && sc.name === p[0] && sc.html.indexOf('<svg') === 0, 'no picture: ' + what);
  row[MINE[p[0]] ? 'own' : p[0] === 'film' ? 'film' : 'other']++; scenes++;
  assert(sc.ms >= 1500 && sc.ms <= 18000, 'length ' + sc.ms + ' ' + what);
  assert(!/NaN|undefined|Infinity/.test(sc.html), 'a bad number in ' + what);
  assert.strictEqual(T.scene(q).html, sc.html, 'not the same twice: ' + what);
  for (const t of sc.ticks || []) assert(t >= 0 && t * 1000 <= sc.ms, 'tick ' + t + ' in ' + what);
  if (!MINE[p[0]] && p[0] !== 'film') return;                                     // the number line and the array: checked in their own tests
  assert(/x-pulse/.test(sc.html) && allText(sc.html).indexOf('?') >= 0, 'no "?" at the end of ' + what);
  const tx = texts(sc.html);
  for (const t of tx) {
    const heb = /[\u05D0-\u05EA]/.test(t[3]), len = bare(t[3]).length, half = t[4] === 'middle' ? len * t[2] * 0.25 : 0;
    assert(t[0] >= 6 && t[0] <= 314 && t[1] >= 6 && t[1] <= 224, 'a text outside the picture: ' + bare(t.join(' ')) + ' in ' + what);
    assert(t[0] - half >= 0 && t[0] + half <= 320, 'a text wider than the picture: ' + bare(t.join(' ')) + ' in ' + what);
    assert(t[2] >= (heb ? 14 : 11), 'a text too small to read: ' + bare(t.join(' ')) + ' in ' + what);
  }
  // the answer
  if (q.fmt === 'tf') return;
  const list = allText(sc.html), ans = String(q.answer), given = written([String(q.text) + ' ' + (q.svg || '').replace(/<[^>]+>/g, ' ')], ans), opts = (q.options || []).map(String);
  const every = opts.length > 1 && opts.every(o => written(list, o) || !key(o));
  if (p[0] === 'hebsyl') { // the tiles of a word: the letter that is asked for may come again later in the word, with another vowel; the tile itself is not written
    const hid = p[1].hide; if (hid != null) assert(p[1].units.length - 1 === list.filter(t => t !== '?' && /[א-ת]/.test(t)).length, 'the tile that is asked for is written: ' + what);
    return;
  }
  if (written(list, ans) && !given) {
    assert(every, 'the answer is written and the other answers are not: ' + what + ' ' + bare(list.join(' | ')));
    notes[tp.id + ' ' + lv + ' ' + p[0]] = 'all the offered answers are shown';
  }
  if (/^gift/.test(tp.id)) { // no calculation ends in the answer (unless the exercise itself is written so: ∆∆ − 60 = 6)
    const re = new RegExp('=\\s*' + ans + '\\s*$');
    assert(re.test(bare(q.text).replace(/,/g, '').trim()) || !list.some(t => re.test(t.replace(/,/g, ''))), 'the result is written: ' + what);
  }
  if (p[0] === 'hebend') { const sign = ans.replace(/[\u05D0-\u05EA\u0591-\u05C7\s]/g, ''); assert(sign.length === 1 && (String(q.text) + (q.svg || '')).indexOf(sign) >= 0 || !list.some(t => t !== '?' && t.indexOf(sign) >= 0), 'the sign is written: ' + what); }
}

for (const g of [1, 2, 3, 4]) {
  L.setGrade(g);
  for (const tp of L.TOPICS) {
    if (tp.g !== g || !(tp.sub === 'heb' || /^gift(miss|word|tri)$/.test(tp.id))) continue;
    for (let lv = 1; lv <= tp.levels.length; lv++) for (let i = 0; i < PER; i++) {
      const q = L.makeQuestion(tp.id, lv, rnd);
      assert(q.pack && q.topic === tp.id, 'not an exercise of a pack: ' + tp.id);
      if (q.fmt === 'order' || q.fmt === 'pairs') continue;
      check(q, tp, lv);
    }
  }
}
// the skips stay within what is written down, and every reason is still needed
for (const k in SKIP) { const u = used[k] || {}, all = Object.keys(u).reduce((a, x) => a + u[x], 0), s = u.skip || 0; assert(s > 0, 'a skip that never happens: ' + k); assert(s / all <= SKIP[k][0], 'too many skips in ' + k + ': ' + s + ' of ' + all); }
// the reading of the gifted practice has no pictures: it is left to the window of steps
L.setGrade(2); for (let i = 0; i < 20; i++) assert.strictEqual(T.pick(L.makeQuestion('giftread', 1 + i % 3, rnd)), null);

const pct = (a, b) => (b ? Math.round(100 * a / b) : 0) + '%';
console.log('topic        scenes of Hebrew   film   number line   skip');
const grade = {};
for (const id in table) {
  const r = table[id], g = /^gift/.test(id) ? 'gift' : id.charAt(3), G = grade[g] = grade[g] || { all: 0, skip: 0 };
  G.all += r.all; G.skip += r.skip;
  console.log(id.padEnd(12), pct(r.own, r.all).padStart(8), pct(r.film, r.all).padStart(14), pct(r.other, r.all).padStart(10), pct(r.skip, r.all).padStart(10));
}
console.log('skips: ' + Object.keys(grade).map(g => (g === 'gift' ? 'gifted' : 'grade ' + g) + ' ' + pct(grade[g].skip, grade[g].all)).join(', '));
if (process.argv[3]) { for (const k in used) console.log('  ' + k.padEnd(14), JSON.stringify(used[k])); for (const k in notes) console.log('  ' + k + ': ' + notes[k]); }
console.log('HEB OK ' + n + ' (' + scenes + ' scenes)');
