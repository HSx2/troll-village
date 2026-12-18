// node tests/he-voice.test.js : task "hevoice". The Hebrew lines of the companion troll have ready-made sound files (assets/hevoice/,
// made by tools/he-voice.js). This test fails when
//   - the two copies of heNorm and heKey (index.html, tools/he-voice.js) give different answers
//   - the list of keys (index.js) is not exactly the files that lie in the folder, or a file is empty or not an mp3
//   - a line of the closed lists of the page (in the form for a girl or for a boy) has no file, or a file is left over
//   - the page stops following its rules: the speaker button, one sound element, nothing fetched ahead, no voice by itself in an exercise
const fs = require('fs'), vm = require('vm'), assert = require('assert'), path = require('path');
const root = path.join(__dirname, '..'), H = require(path.join(root, 'tools', 'he-voice.js')), E = require(path.join(root, 'tools', 'en-voice.js'));
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8'), flat = html.replace(/\r\n/g, '\n');
let n = 0; const t = (name, f) => { f(); n++; console.log('ok ' + name); };

const ctx = { window: {} }; vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(H.OUT, 'index.js'), 'utf8'), ctx);
const cut = name => { const m = new RegExp('\\n  function ' + name + '\\([^)]*\\) \\{[\\s\\S]*?\\n  \\}').exec(flat); assert(m, 'index.html has no ' + name); return m[0]; };
vm.runInContext(cut('enKey') + cut('heNorm') + cut('heKey') + ';this.P = { heNorm: heNorm, heKey: heKey, keys: String(window.TROLL_HEVOICE || "").split(" ").filter(Boolean) };', ctx);
const P = ctx.P; P.keys = Array.from(P.keys);
const all = H.lines(), list = [...all.say.keys()];

t('the page loads the list of the files, after the list of the English', () => {
  assert(/<script src="assets\/envoice\/index\.js"><\/script>\s*<script src="assets\/hevoice\/index\.js"><\/script>/.test(html));
});
t('the two copies of heNorm and heKey agree; the niqqud is kept, a picture is dropped', () => {
  const more = ['', ' ', 'רוֹצָה לִרְאוֹת אֵיךְ פּוֹתְרִים? הַקִּישִׁי עַל הַנּוּרָה 💡', 'רוֹצָה לִרְאוֹת אֵיךְ פּוֹתְרִים? הַקִּישִׁי עַל הַנּוּרָה', '3 בְּרֶצֶף! דִּיַּקְתְּ!', 'אַחַת, שְׁתַּיִם, שָׁלוֹשׁ...', 'בַּבַּיִת "עַד 20"', 'abc', null];
  for (const s of list.concat(more)) { assert.strictEqual(P.heNorm(s), H.heNorm(s), String(s)); assert.strictEqual(P.heKey(s), H.heKey(s), String(s)); }
  assert.strictEqual(H.heKey(more[2]), H.heKey(more[3]), 'the bulb is not said');
  assert.strictEqual(H.heNorm('בּוֹאִי לְהִתְחַמֵּם!'), 'בּוֹאִי לְהִתְחַמֵּם!');
  assert.notStrictEqual(H.heKey('דִּיַּקְתְּ!'), H.heKey('דִּיַּקְתָּ!'), 'a girl and a boy: two files');
  assert.strictEqual(H.heKey('קָדִימָה'), E.enKey('קָדִימָה'), 'the same sum as the English key'); assert.strictEqual(H.heNorm('abc 💡'), '');
});
t('the list of keys is exactly the files of the folder; no file is empty', () => {
  const files = fs.readdirSync(H.OUT).filter(f => /\.mp3$/.test(f));
  assert.deepStrictEqual(P.keys.slice().sort(), files.map(f => f.slice(0, -4)).sort());
  for (const f of files) { const b = fs.readFileSync(path.join(H.OUT, f)); assert(b.length > 1500, f + ' is ' + b.length + ' bytes'); assert(b[0] === 0xff || b.slice(0, 3).toString() === 'ID3', f + ' is not an mp3'); }
});
t('every line of the closed lists has its file, for a girl and for a boy; no file is left over; a line with a slot has none', () => {
  const have = new Set(P.keys), want = new Set(list.map(H.heKey));
  assert(list.length > 150 && list.length < 1500, list.length + ' texts');
  assert.deepStrictEqual(list.filter(s => !have.has(P.heKey(s))).slice(0, 8), [], 'lines without a sound file: run node tools/he-voice.js make');
  assert.deepStrictEqual(P.keys.filter(k => !want.has(k)).slice(0, 8), [], 'files that no line asks for');
  for (const s of ['בּוֹאִי לְהִתְחַמֵּם!', 'בּוֹא לְהִתְחַמֵּם!', 'אֵיזֶה יֹפִי שֶׁחָזַרְנוּ לַמַּחֲנֶה!', 'מָה אָמַר הָאֶפֶס לַשְּׁמוֹנֶה? אֵיזוֹ חֲגוֹרָה יָפָה!', 'אַתָּה יָכוֹל!', 'בּוֹא נִפְתֹּר תַּרְגִּילִים וְנִמְצָא חֲבֵרִים חֲדָשִׁים לַמַּחֲנֶה!']) assert(have.has(P.heKey(s)), 'no file: ' + s);
  assert(all.silent.size > 20); all.silent.forEach((w, s) => assert(/\{[A-Z]\}/.test(s)));
  for (const s of list) assert(/[\u05d0-\u05ea]/.test(s) && !/[{}]/.test(s) && /[\u05b0-\u05c7]/.test(s), 'a vocalised Hebrew line: ' + s);
  console.log('   ' + list.length + ' texts with a file, ' + all.silent.size + ' lines with a slot stay silent');
});
t('what is sent to the engine: the chosen voice, the line with its niqqud, nothing else', () => {
  const x = H.ssml('בּוֹאִי לְהִתְחַמֵּם!');
  assert.strictEqual(x, '<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="he-IL"><voice name="he-IL-HilaNeural"><prosody rate="+4%" pitch="+14%">בּוֹאִי לְהִתְחַמֵּם!</prosody></voice></speak>');
});
t('the rules of the page', () => {
  const sp = cut('speakHe'), sl = cut('sayLine');
  assert(/^\n  function speakHe\(text, tap, soft, fail\) \{[^\n]*\n    if \(muted\(\) && !tap\) return false;/.test(sp), 'what the game says by itself follows the speaker button');
  assert(/if \(!tap && enAud && \(soft \|\| !heOn\)\) return false;/.test(sp), 'English that is heard is not stopped by a line said by itself');
  assert(/enStop\(\);/.test(sp) && /a = enEl = enEl \|\| new Audio\(\)/.test(sp) && !/new Audio\(\)[\s\S]*new Audio\(\)/.test(sp), 'one sound element: a new line stops the old one');
  assert(!/preload/.test(sp) && !/speak\(/.test(sp.replace(/function speakHe/, '')), 'nothing is fetched ahead, and the device voice is not called from here');
  assert(/speakHe\(part \|\| text, true, false, dev\)/.test(sl), 'a tap is said also while the speaker is off; the device voice only after a tap');
  assert(/function enStop\(\) \{ enRun\+\+; heOn = false;/.test(flat) && /function hush\(\) \{ enStop\(\);/.test(flat), 'leaving a screen and the speaker button stop the voice');
  const calls = flat.match(/speakHe\([^\n]*?\)/g).filter(c => !/^speakHe\(text, tap, soft, fail\)$/.test(c));
  assert.deepStrictEqual(calls.sort(), ['speakHe(o.say)', 'speakHe(part || text, true, false, dev)', 'speakHe(said.say || said.text)', 'speakHe(tx, false, true)'].sort(), 'said by itself only in the camp and at the end of a round, never in an exercise');
  assert(!/hevoice\/[^'"]*\.mp3/.test(fs.readFileSync(path.join(root, 'sw.js'), 'utf8')), 'the worker saves no Hebrew file ahead');
});
console.log('HE VOICE OK ' + n);
