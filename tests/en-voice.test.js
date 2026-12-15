// node tests/en-voice.test.js [full] : task "envoice". The English that the game says aloud has ready-made sound files (assets/envoice/,
// made by tools/en-voice.js). This test fails when an English text that an exercise lets the child hear, or that a "show me" scene says,
// can be said neither by a file of its own nor, for a row of words, by the files of its parts.
//   - the page's own code decides it: enKey, enParts and enFiles are taken out of index.html and run with assets/envoice/index.js
//   - the houses are asked with ANOTHER seed than the one the files were made from (400 exercises a house; "full": the tool's whole set too)
//   - the two copies of enKey and enParts (index.html, tools/en-voice.js) give the same answers
//   - the list of keys (index.js) is exactly the files that lie in the folder, and none of them is empty
const fs = require('fs'), vm = require('vm'), assert = require('assert'), path = require('path');
const root = path.join(__dirname, '..'), E = require(path.join(root, 'tools', 'en-voice.js')), html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
let n = 0; const t = (name, f) => { f(); n++; console.log('ok ' + name); };

const ctx = { window: {} }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(E.OUT, 'index.js'), 'utf8'), ctx);
const cut = name => { const m = new RegExp('\\n  function ' + name + '\\(t(?:ext)?\\) \\{[\\s\\S]*?\\n  \\}').exec(html.replace(/\r\n/g, '\n')); assert(m, 'index.html has no ' + name); return m[0]; };
vm.runInContext('var EN_KEYS = {}; String(window.TROLL_ENVOICE || "").split(" ").forEach(function (k) { if (k) EN_KEYS[k] = 1; });' + cut('enKey') + cut('enParts') + cut('enFiles') + ';this.P = { enKey: enKey, enParts: enParts, enFiles: enFiles, keys: Object.keys(EN_KEYS) };', ctx);
const P = ctx.P; P.keys = Array.from(P.keys); // (an array of this side: the other side's arrays are never deep-equal to ours)

t('the page loads the list of the files, after the scenes', () => {
  assert(/<script src="assets\/show\/film\.js"><\/script>\s*<script src="assets\/envoice\/index\.js"><\/script>/.test(html));
});
t('the list of keys is exactly the files of the folder; no file is empty', () => {
  const files = fs.readdirSync(E.OUT).filter(f => /\.mp3$/.test(f));
  assert.deepStrictEqual(P.keys.slice().sort(), files.map(f => f.slice(0, -4)).sort());
  assert(files.length > 1500, 'only ' + files.length + ' files');
  for (const f of files) { const b = fs.readFileSync(path.join(E.OUT, f)); assert(b.length > 1500, f + ' is ' + b.length + ' bytes'); assert(b[0] === 0xff || b.slice(0, 3).toString() === 'ID3', f + ' is not an mp3'); }
});
t('the two copies of enKey and enParts agree', () => {
  for (const s of ['cat', ' cat ', 'Stop!', "It's half past twelve.", 'red, blue, green', 'fish. foot, house, lemon', 'Quiet, please.', 'Tom has a cat. The cat is black. It is on the bed. Where is the cat?', 'yo-yo', 'A', '', 'a, b.', 'What time']) {
    assert.strictEqual(P.enKey(s), E.enKey(s), s); assert.deepStrictEqual(Array.from(P.enParts(s)), E.enParts(s), s);
  }
  assert.strictEqual(E.enKey('cat'), E.enKey(' cat ')); assert.notStrictEqual(E.enKey('cat'), E.enKey('Cat'));
  assert.deepStrictEqual(E.enParts('fish. foot, house, lemon'), ['fish', 'foot', 'house', 'lemon']); assert.deepStrictEqual(E.enParts('Stop.'), []);
});
t('a row is said by the files of its parts, with a longer pause after a full stop; a text with nothing is left to the device', () => {
  const r = P.enFiles('fish. foot, house, lemon');
  assert(r && r.length === 4, 'no files for the row'); assert.deepStrictEqual(Array.from(r, x => x.k), ['fish', 'foot', 'house', 'lemon'].map(E.enKey)); assert(r[0].gap > r[1].gap && r[1].gap > 0);
  const w = P.enFiles('Quiet, please.'); assert(w && w.length === 1 && w[0].k === E.enKey('Quiet, please.'), 'a sentence with a comma has its own file');
  assert.strictEqual(P.enFiles('zzqx'), null); assert.strictEqual(P.enFiles('cat, zzqx'), null); assert.strictEqual(P.enFiles(''), null); assert.strictEqual(P.enFiles(null), null);
});
t('every English text of 400 exercises a house (another seed) can be said from the files', () => {
  const all = E.texts(400, 97), miss = [...all.keys()].filter(s => !P.enFiles(s));
  assert(all.size > 3000, 'only ' + all.size + ' texts');
  assert.deepStrictEqual(miss.slice(0, 8).map(s => s + ' (' + all.get(s) + ')'), [], miss.length + ' texts have no sound file: run node tools/en-voice.js make');
  console.log('   ' + all.size + ' texts');
});
// task "enlearn": the pages of the English track. Every text of TrollEnPages.spoken() has a file of its own; a sound and the name of a letter
// are found by their mark, so the sound /æ/, the name of the letter A and the word "a" are three different files.
t('the pages: every text of spoken() has its file; a sound, a name and a word of one spelling are three files', () => {
  const m = new RegExp('\\n  function enMark\\(p\\) \\{[\\s\\S]*?\\n  \\}').exec(html.replace(/\r\n/g, '\n')); assert(m, 'index.html has no enMark');
  const mark = vm.runInContext('(' + m[0].trim() + ')', ctx), pg = E.pages(), T = require(path.join(root, 'assets', 'en', 'pages.js')), sp = T.spoken(), have = new Set(P.keys);
  const miss = sp.filter(o => !have.has(P.enKey(mark(o.as ? o : o.text)))).map(o => (o.as || 'text') + ' ' + o.text);
  assert.deepStrictEqual(miss.slice(0, 8), [], miss.length + ' texts of the pages have no sound file: run node tools/en-voice.js make');
  for (const o of sp) { assert.strictEqual(mark(o.as ? o : o.text), E.enMark(o.as ? o : o.text)); assert(pg.has(E.enMark(o.as ? o : o.text))); const f = P.enFiles(mark(o.as ? o : o.text)); assert(f && f.length === 1, 'one file, not a row of parts: ' + o.text); }
  const a = [{ text: 'a', as: 'sound', ipa: 'æ' }, { text: 'A', as: 'letter' }, 'a', 'A', { text: 'I', as: 'letter' }, 'I', { text: 'i', as: 'sound', ipa: 'ɪ' }].map(x => P.enKey(mark(x)));
  assert.strictEqual(new Set(a).size, a.length); a.slice(0, 2).concat(a.slice(4)).forEach(k => assert(have.has(k)));
  assert.strictEqual(mark({ text: 'c', as: 'sound', ipa: 'k' }), mark({ text: 'k', as: 'sound', ipa: 'k' }), 'one sound, one file');
  assert(/ph="ˈeɪ">A</.test(pg.get('<A>').say) && /ph="ˈaɪ">I</.test(pg.get('<I>').say) && /ph="æ">a</.test(pg.get('/æ/').say) && /ph="gə">g</.test(pg.get('/ɡ/').say) && /ph="s">s</.test(pg.get('/s/').say) && pg.get('/s/').bare && !pg.get('/æ/').bare && !pg.get('/ɡæ/').bare &&/ph="ɝ"/.test(pg.get('/ɜr/').say), 'names and sounds are said from their IPA');
  assert.strictEqual(sp.filter(o => o.as === 'letter').length, 26);
  assert(/function enSayPart\(p\) \{ if \(typeof p === 'string'\) speakEn\(p, null, true\); else speakEn\(enMark\(p\), /.test(html), 'the pages speak through speakEn, the device is the fallback');
  console.log('   ' + sp.length + ' texts of the pages, ' + sp.filter(o => o.as === 'sound').length + ' sounds');
});
if (process.argv[2] === 'full') t('full: every text of the tool\'s own set has its file, and no file is left over', () => {
  const files = E.fileSet(E.texts()), want = new Set([...files.keys()].concat([...E.pages().keys()]).map(E.enKey)), have = new Set(P.keys);
  assert.deepStrictEqual([...files.keys()].filter(s => !have.has(E.enKey(s))).slice(0, 8), [], 'texts without a file');
  assert.deepStrictEqual(P.keys.filter(k => !want.has(k)).slice(0, 8), [], 'files that no text asks for');
  console.log('   ' + files.size + ' texts with a file');
});
console.log('EN VOICE OK ' + n);
