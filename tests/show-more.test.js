// node tests/show-more.test.js : the "show me" scenes of assets/show/more.js (story problems, English listening).
// story is run over its whole range of numbers for every kind of story: it must give a picture, with no letters,
// without the answer written anywhere, inside the 320 x 230 box and no longer than 12 seconds.
const fs = require('fs'), vm = require('vm'), assert = require('assert'), path = require('path'), root = path.join(__dirname, '..');
const ctx = {}; vm.createContext(ctx);
['core.js', 'more.js'].forEach(f => vm.runInContext(fs.readFileSync(path.join(root, 'assets', 'show', f), 'utf8'), ctx, { filename: f }));
const T = ctx.TrollShow; let n = 0; const t = (name, f) => { f(); n++; console.log('ok', name); };
const PICS = ['🍪', '🎈', '🍎', '⭐', '🌸', '🔵'], W = 320, H = 230;
const HEB = /[֐-׿יִ-ﭏ]/, LAT = /[A-Za-z]/;
const texts = html => { const out = [], re = /<text\b([^>]*)>([^<]*)<\/text>/g; let m; while ((m = re.exec(html))) out.push({ x: +/\sx="([-\d.]+)"/.exec(m[1])[1], y: +/\sy="([-\d.]+)"/.exec(m[1])[1], s: m[2] }); return out; };
const num = (tag, k) => { const m = new RegExp('\\s' + k + '="([-\\d.]+)"').exec(tag); return m ? +m[1] : 0; };
let count = 0, longest = {};
function check(p, answer) {
  const id = p.a + ' ' + p.op + ' ' + p.b + (p.cmp ? ' cmp' : ''), sc = T.run('story', p);
  assert(sc && typeof sc.html === 'string' && /^<svg /.test(sc.html), id + ': no picture');
  assert(sc.ms > 3000 && sc.ms <= 12000, id + ': ' + sc.ms + ' ms');
  const key = p.op + (p.cmp ? 'c' : ''); if (!(longest[key] >= sc.ms)) longest[key] = sc.ms;
  const tx = texts(sc.html);
  assert(tx.length >= 6, id + ': texts');
  tx.forEach(x => {
    assert(!HEB.test(x.s) && !LAT.test(x.s), id + ': a letter in "' + x.s + '"');
    assert(x.x >= 0 && x.x <= W && x.y >= 0 && x.y <= H, id + ': text "' + x.s + '" at ' + x.x + ',' + x.y);
    if (answer !== p.a && answer !== p.b) assert.notStrictEqual(x.s.trim(), String(answer), id + ': the answer is written');
  });
  // the shapes stay inside the box as well
  (sc.html.match(/<rect\b[^>]*>/g) || []).forEach(r => assert(num(r, 'x') >= 0 && num(r, 'y') >= 0 && num(r, 'x') + num(r, 'width') <= W && num(r, 'y') + num(r, 'height') <= H, id + ': ' + r));
  (sc.html.match(/<circle\b[^>]*>/g) || []).forEach(c => assert(num(c, 'cx') - num(c, 'r') >= 0 && num(c, 'cy') - num(c, 'r') >= 0 && num(c, 'cx') + num(c, 'r') <= W && num(c, 'cy') + num(c, 'r') <= H, id + ': ' + c));
  // the exercise is written under the picture and ends on the "?"
  const row = tx.filter(x => x.y > 195).map(x => x.s).join(' ');
  assert.strictEqual(row, p.a + ' ' + p.op + ' ' + p.b + ' = ?', id + ': the exercise');
  // the two numbers of the card take their colours
  assert(sc.marks.some(m => m.s === String(p.a) && m.c === 'a') && sc.marks.some(m => m.s === String(p.b) && m.c === 'b'), id + ': marks');
  assert(sc.say.length === 0, id);
  count++;
}
const pic = () => PICS[count % PICS.length];

t('story +: every a, b from 1 to 99 with a sum up to 100', () => {
  for (let a = 1; a <= 99; a++) for (let b = 1; b <= 99 && a + b <= 100; b++) check({ op: '+', a, b, cmp: false, pic: pic() }, a + b);
});
t('story − (taken away): every a from 1 to 99, every b up to a', () => {
  for (let a = 1; a <= 99; a++) for (let b = 1; b <= a; b++) check({ op: '−', a, b, cmp: false, pic: pic() }, a - b);
});
t('story − (how many more): every a from 2 to 99, every b below a', () => {
  for (let a = 2; a <= 99; a++) for (let b = 1; b < a; b++) check({ op: '−', a, b, cmp: true, pic: pic() }, a - b);
});
t('story ×: the tables up to 10 × 10', () => {
  for (let a = 1; a <= 10; a++) for (let b = 1; b <= 10; b++) check({ op: '×', a, b, cmp: false, pic: pic() }, a * b);
});
t('story : : up to 100 shared between 2..10 trolls, a share up to 10', () => {
  for (let b = 2; b <= 10; b++) for (let q = 1; q <= 10; q++) check({ op: ':', a: b * q, b, cmp: false, pic: pic() }, q);
});
t('story: a picture also without an emoji; null outside the range', () => {
  check({ op: '+', a: 8, b: 5, cmp: false, pic: '' }, 13);
  [{ op: '+', a: 0, b: 5 }, { op: '+', a: 120, b: 5 }, { op: '−', a: 5, b: 9 }, { op: '−', a: 7, b: 7, cmp: true }, { op: '×', a: 11, b: 3 }, { op: ':', a: 7, b: 2 }, { op: ':', a: 60, b: 5 }, { op: ':', a: 9, b: 1 }, { op: '?', a: 3, b: 2 }, { op: '+', a: 2.5, b: 1 }]
    .forEach(p => assert.strictEqual(T.run('story', p), null, JSON.stringify(p)));
});
t('story: through pick(), from an exercise of the game', () => {
  const sc = T.scene({ fmt: 'word', st: { op: '−', a: 12, b: 9, cmp: true }, pic: '⭐', text: 'x', ex: { kind: 'line', steps: [] } });
  assert(sc && sc.name === 'story');
});

const SVG = '<svg viewBox="0 0 90 70" width="90" height="70"><rect x="1.5" y="1.5" width="87" height="67" rx="12" fill="#e9e2f5"/><circle cx="45" cy="35" r="24" fill="#1e88e5"/></svg>';
const own = (sc, pictures) => { let h = sc.html.slice(5); pictures.forEach(p => { h = h.split(p.replace(/^<svg[^>]*>/, '')).join(''); }); return texts(h); }; // the texts of the scene itself, not of a given picture
function hear(p, want) {
  const sc = T.run('hear', p), id = p.say;
  assert(sc && /^<svg /.test(sc.html), id + ': no picture');
  assert(sc.ms >= 3500 && sc.ms <= 12000, id + ': ' + sc.ms);
  assert.strictEqual(sc.say.length, 2, id + ': said twice'); sc.say.forEach(s => assert.strictEqual(s.text, p.say));
  assert(sc.say[1].t - sc.say[0].t >= 1.5 && sc.say[1].t * 1000 < sc.ms, id + ': the moments of the reading');
  const tx = own(sc, want.pictures || []);
  tx.forEach(x => { assert(!HEB.test(x.s), id + ': Hebrew'); assert(x.x >= 0 && x.x <= W && x.y >= 0 && x.y <= H, id + ': text "' + x.s + '" at ' + x.x + ',' + x.y); });
  assert.strictEqual(tx.filter(x => LAT.test(x.s)).map(x => x.s).join(' '), p.say.replace(/&/g, '&amp;'), id + ': the word is written');
  assert.strictEqual(tx.some(x => x.s === '='), !!want.pic, id + ': the "=" link');
  if (want.has) assert(sc.html.indexOf(want.has) >= 0, id + ': the picture');
  if (want.not) assert(sc.html.indexOf(want.not) < 0, id + ': a wrong picture');
  return sc;
}
t('hear: a word with the picture of the right answer', () => {
  const sc = hear({ say: 'blue', answer: 'כָּחֹל', html: SVG, fmt: 'choice', steps: [] }, { pic: true, has: 'fill="#1e88e5"', pictures: [SVG] });
  assert(/<svg x="[\d.]+" y="[\d.]+" width="[\d.]+" height="[\d.]+" viewBox="0 0 90 70">/.test(sc.html), 'the picture is placed and sized');
});
t('hear: a Hebrew meaning as the answer is never written; the picture of a step is used', () => {
  hear({ say: 'seven', answer: 'שֶׁבַע', html: '', fmt: 'choice', steps: [] }, { pic: false });
  hear({ say: 'dog', answer: 'כֶּלֶב', html: '', fmt: 'choice', steps: [{ say: 'שׁוֹמְעִים', m: { t: 'big', text: '🐶 dog', ltr: true } }] }, { pic: true, has: '🐶' });
  hear({ say: 'I have a dog', answer: 'יֵשׁ לִי כֶּלֶב', html: '', fmt: 'choice', steps: [{ say: '', m: { t: 'big', text: 'I have a dog', ltr: true } }, { say: '', m: { t: 'big', text: 'יֵשׁ לִי כֶּלֶב' } }, { say: '', m: { t: 'big', text: '🐶', ltr: true } }] }, { pic: true, has: '🐶' });
  hear({ say: 'window', answer: 'חַלּוֹן', html: '', fmt: 'choice', steps: [{ say: '', m: { t: 'html', html: SVG } }] }, { pic: true, has: 'fill="#1e88e5"', pictures: [SVG] });
  hear({ say: 'table', answer: 'שֻׁלְחָן', html: '', fmt: 'choice', steps: [{ say: '', m: { t: 'big', text: 'שֻׁלְחָן' } }, { say: '', m: null }] }, { pic: false });
});
t('hear: right / not right: the picture of what was asked, never the other one', () => {
  const A = SVG, B = SVG.replace('#1e88e5', '#e53935');
  hear({ say: 'Is it a cat?', answer: 'yes', html: '', fmt: 'tf', steps: [{ say: '', m: { t: 'html', html: A } }, { say: '', m: null }] }, { pic: true, has: '#1e88e5', pictures: [A] });
  hear({ say: 'Is it a cat?', answer: 'no', html: '', fmt: 'tf', steps: [{ say: '', m: { t: 'html', html: A } }, { say: '', m: { t: 'html', html: B } }, { say: '', m: { t: 'html', html: A } }] }, { pic: true, has: '#e53935', not: '#1e88e5', pictures: [B] });
  hear({ say: 'I am happy', answer: 'no', html: '', fmt: 'tf', steps: [{ say: '', m: { t: 'big', text: 'I am happy', ltr: true } }, { say: '', m: { t: 'big', text: 'אֲנִי שָׂמֵחַ' } }, { say: '', m: { t: 'big', text: 'I am sad', ltr: true } }] }, { pic: false });
});
t('hear: long phrases fit; nothing to say gives null; through pick()', () => {
  hear({ say: 'three big yellow bananas', answer: 'x', html: SVG, fmt: 'choice', steps: [] }, { pic: true, pictures: [SVG] });
  hear({ say: 'What is your name?', answer: 'x', html: '', fmt: 'choice', steps: [] }, { pic: false });
  assert.strictEqual(T.run('hear', { say: '', answer: 'x', html: '', steps: [] }), null);
  const sc = T.scene({ pack: 'eng2', fmt: 'choice', say: { text: 'blue' }, answer: 'כָּחֹל', options: ['כָּחֹל'], optHtml: { 'כָּחֹל': SVG }, ex: { kind: 'pack', steps: [] } });
  assert(sc && sc.name === 'hear' && sc.say.length === 2);
});
console.log(n + ' tests, ' + count + ' stories; the longest of each kind (ms): ' + JSON.stringify(longest));
