// The English that the game says aloud, as ready-made sound files (assets/envoice/, the voice en-US-MichelleNeural of Azure Speech).
//   node tools/en-voice.js list        counts ("list all" prints every text that gets a file, with its key and a house that says it)
//   node tools/en-voice.js make        makes the files that are missing, then writes assets/envoice/index.js (the keys of the files that exist)
//   node tools/en-voice.js index       writes assets/envoice/index.js from the files that exist (no network)
// WHERE THE TEXTS COME FROM: the game itself. Every house of every English tile (packs/eng*.js) is asked for DRAWS exercises with a fixed
// seed; what an exercise lets the child hear (q.say.text) and what its "show me" scene says (scene.say[].text, assets/show/eng.js) are collected.
// THE SET IS NOT ONE CLOSED LIST: a few houses say ROWS of words drawn at random ("red, blue, green", "fish. foot, house, lemon"), thousands
// of them. A row needs no file: the game says it part by part (see enParts below and speakEn in index.html: the same cut), each part
// being a word that has a file. So a text gets a file when it is not such a row: every single word or sentence, and every text with a comma
// or a full stop inside whose parts are not all said alone somewhere ("Quiet, please.", the little stories).
// A text with no file and no parts with files (one that the fixed seed did not draw) is said by the device's own voice, as before.
// The file of a text: enKey(text) + '.mp3'. enKey is written twice, here and in index.html, and tests/en-voice.test.js holds them equal.
// THE PAGES OF THE ENGLISH TRACK (assets/en/pages.js) are a closed list: TrollEnPages.spoken(). Every text of it gets a file of its own.
//   a text            { text }                         the file of the text, as above (many are shared with the houses)
//   a sound           { text, as: 'sound', ipa }       the sound of a letter or a blended syllable, said from its IPA (<phoneme>), slower;
//                                                      its file is enKey('/' + ipa + '/'): the sound /æ/, the name of the letter A and the word "a" are three files
//   a name of a letter { text, as: 'letter' }          said from the IPA of the name ("ay", "bee"); its file is enKey('<' + text + '>')
// enMark gives that text of the key; it is written twice, here and in index.html, and tests/en-voice.test.js holds them equal.
// The key of Azure is read from the file named in AZURE_SPEECH_FILE (default: azure-speech.txt in the home folder; line 1 the key,
// line 2 the region). It is never written anywhere. Free tier: 20 requests a minute, so one request every 3.2 s; a run that stopped is
// simply started again: files that exist are skipped.
const fs = require('fs'), vm = require('vm'), path = require('path'), os = require('os');
const root = path.join(__dirname, '..'), OUT = path.join(root, 'assets', 'envoice'), DRAWS = 1500, QUIET = 4000, MOST = 60000, SEED = 11, VOICE = 'en-US-MichelleNeural';
function enKey(t) { // cyrb53 of the trimmed text, in base 36
  t = String(t).trim(); var h1 = 0xdeadbeef, h2 = 0x41c6ce57, i, c;
  for (i = 0; i < t.length; i++) { c = t.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909); h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}
function enParts(t) { // the parts of a row: cut after a comma or a full stop that is followed by more; [] when the text is one piece
  var p = String(t).trim().split(/[.,] +/); if (p.length < 2) return [];
  p[p.length - 1] = p[p.length - 1].replace(/[.,]$/, ''); return p.map(function (x) { return x.trim(); });
}
function enMark(p) { return typeof p === 'string' ? p : p.as === 'sound' ? '/' + p.ipa + '/' : p.as === 'letter' ? '<' + p.text + '>' : p.text; } // the text whose key names the file
const NAMES = { A: 'ˈeɪ', B: 'ˈbi', C: 'ˈsi', D: 'ˈdi', E: 'ˈi', F: 'ˈɛf', G: 'ˈdʒi', H: 'ˈeɪtʃ', I: 'ˈaɪ', J: 'ˈdʒeɪ', K: 'ˈkeɪ', L: 'ˈɛl', M: 'ˈɛm', N: 'ˈɛn', O: 'ˈoʊ', P: 'ˈpi', Q: 'ˈkju', R: 'ˈɑɹ', S: 'ˈɛs', T: 'ˈti', U: 'ˈju', V: 'ˈvi', W: 'ˈdʌbəlˌju', X: 'ˈɛks', Y: 'ˈwaɪ', Z: 'ˈzi' };
const azIpa = s => s.replace(/ɜr/g, 'ɝ').replace(/r/g, 'ɹ').replace(/ɡ/g, 'g').replace(/ː/g, ''); // the signs that the engine knows for American English
// A bare consonant from the engine is close to silence (p: a mean of -54 dB, where a word is -21). So the sounds that cannot be held (the stops,
// h, w, y, j, ch, qu) are said with a very short vowel after them ("buh"), and every other sound of one consonant is made as loud as a word
// afterwards (loud(), needs ffmpeg). `node tools/en-voice.js sounds` deletes the files of the bare sounds, so that `make` makes them again.
const SHORT = ['p', 'b', 't', 'd', 'k', 'ɡ', 'h', 'w', 'j', 'dʒ', 'tʃ', 'kw'], BARE = /^(?:[^æɪɑɛʌiːeoʊuaɔɜ]|dʒ|tʃ|kw|ks)$/;
function loud(f) { // lifts a quiet file so that its peak is at -4 dB; a file that is loud already is left alone
  const cp = require('child_process'), r = cp.spawnSync('ffmpeg', ['-hide_banner', '-i', f, '-af', 'volumedetect', '-f', 'null', '-'], { encoding: 'utf8' });
  if (r.error) throw new Error('ffmpeg is needed to make the bare sounds loud');
  const m = /max_volume: (-?[\d.]+)/.exec(r.stderr); if (!m || +m[1] > -7) return 0;
  const t = f + '.tmp.mp3', g = (-4 - +m[1]).toFixed(1), w = cp.spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', f, '-af', 'volume=' + g + 'dB', '-ar', '24000', '-ac', '1', '-b:a', '48k', t], { encoding: 'utf8' });
  if (w.status !== 0) throw new Error('ffmpeg: ' + w.stderr); fs.renameSync(t, f); return +g;
}
function pages() { // Map mark -> { say: what is sent between <prosody>, rate, n: the characters that are counted, what }
  global.EnKit = require(path.join(root, 'assets', 'en', 'kit.js')); global.EnKit.FILES.forEach(f => require(path.join(root, 'assets', 'en', 'kit-' + f + '.js')));
  const T = require(path.join(root, 'assets', 'en', 'pages.js')), m = new Map(), esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  for (const o of T.spoken()) {
    const k = enMark(o.as ? o : o.text); if (m.has(k)) continue;
    if (o.as === 'sound') m.set(k, { say: '<phoneme alphabet="ipa" ph="' + azIpa(o.ipa) + (SHORT.indexOf(o.ipa) >= 0 ? 'ə' : '') + '">' + esc(o.text) + '</phoneme>', rate: SHORT.indexOf(o.ipa) >= 0 ? '-10%' : '-22%', n: o.text.length, what: 'the sound of ' + o.text, bare: BARE.test(o.ipa) });
    else if (o.as === 'letter') { if (!NAMES[o.text]) throw new Error('no name for the letter ' + o.text); m.set(k, { say: '<phoneme alphabet="ipa" ph="' + NAMES[o.text] + '">' + o.text + '</phoneme>', rate: '-12%', n: 1, what: 'the name of ' + o.text }); }
    else m.set(k, { say: esc(o.text), rate: o.text.split(/\s+/).length <= 2 ? '-12%' : '-8%', n: o.text.length, what: 'a page' });
  }
  return m;
}
function load() {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8'), ctx = { console }; ctx.window = ctx; ctx.TROLL_PACKS = []; vm.createContext(ctx);
  fs.readdirSync(path.join(root, 'packs')).filter(f => /^eng\d+\.js$/.test(f)).sort().forEach(f => vm.runInContext(fs.readFileSync(path.join(root, 'packs', f), 'utf8'), ctx));
  vm.runInContext(/<script id="logic">([\s\S]*?)<\/script>/.exec(html)[1] + ';this.L=TrollLogic;', ctx);
  html.replace(/<script src="assets\/show\/(\w+)\.js"><\/script>/g, (m, f) => { vm.runInContext(fs.readFileSync(path.join(root, 'assets', 'show', f + '.js'), 'utf8'), ctx, { filename: f }); });
  return ctx;
}
function texts(draws, seed) { // Map text -> the first house that says it
  const ctx = load(), L = ctx.L, T = ctx.TrollShow, m = new Map(), add = (t, w) => { t = String(t).trim(); if (t && !m.has(t)) m.set(t, w); };
  for (let g = 1; g <= 6; g++) {
    const tiles = L.TOPICS.filter(tp => tp.g === g && tp.sub === 'eng'); if (!tiles.length) continue;
    L.setGrade(g); const rnd = L.seeded((seed || SEED) + g);
    for (const tp of tiles) for (let lv = 1; lv <= tp.levels.length; lv++) for (let i = 0, last = 0; draws ? i < draws : i < DRAWS || (i - last < QUIET && i < MOST); i++) { // (no number given: a house is asked until QUIET draws in a row said nothing new)
      const q = L.makeQuestion(tp.id, lv, rnd), what = tp.id + ' L' + lv, n0 = m.size;
      if (q.say) add(q.say.text, what);
      let sc = null; try { sc = q.fmt === 'order' ? null : T.scene(q); } catch (e) {}
      if (sc && sc.say) sc.say.forEach(o => add(o.text, what));
      if (m.size > n0) last = i;
    }
  }
  return m;
}
function fileSet(all) { // the texts that get a file (see the head of this file)
  const one = new Set([...all.keys()].filter(s => !enParts(s).length)), out = new Map();
  for (const [s, w] of all) { const p = enParts(s); if (!p.length || !p.every(x => one.has(x))) out.set(s, w); }
  return out;
}
function have() { return fs.existsSync(OUT) ? new Set(fs.readdirSync(OUT).filter(f => /^[0-9a-z]+\.mp3$/.test(f) && fs.statSync(path.join(OUT, f)).size > 500).map(f => f.slice(0, -4))) : new Set(); }
function canSay(text, keys) { if (keys.has(enKey(text))) return true; const p = enParts(text); return p.length > 0 && p.every(x => keys.has(enKey(x))); } // as speakEn decides it
function writeIndex() {
  const k = [...have()].sort();
  fs.writeFileSync(path.join(OUT, 'index.js'), '// made by tools/en-voice.js: the keys of the English texts that have a sound file here (key + ".mp3"; the voice ' + VOICE + ')\nwindow.TROLL_ENVOICE = "' + k.join(' ') + '";\n');
  return k.length;
}
module.exports = { enKey, enParts, enMark, pages, texts, fileSet, have, canSay, OUT, VOICE };
if (require.main === module) (async () => {
  const cmd = process.argv[2] || 'list';
  if (cmd === 'index') { console.log('index:', writeIndex(), 'files'); return; }
  if (cmd === 'sounds') { // the bare sounds are made again: 'drop' deletes their files (then run make), 'loud' lifts the quiet ones that exist
    const pg0 = pages(); let n = 0;
    for (const [k, o] of pg0) { if (!o.bare) continue; const f = path.join(OUT, enKey(k) + '.mp3'); if (!fs.existsSync(f)) continue; if (process.argv[3] === 'drop') { fs.unlinkSync(f); n++; } else { const g = loud(f); if (g) { n++; console.log(k, '+' + g + ' dB'); } } }
    console.log(process.argv[3] === 'drop' ? 'deleted' : 'lifted', n, 'files'); return;
  }
  const all = process.env.EN_ONLY ? new Map() : texts(), files = fileSet(all), pg = pages(), extra = [...pg.keys()].filter(s => !files.has(s)), list = [...files.keys()].concat(extra), chars = list.reduce((a, s) => a + (pg.has(s) && !files.has(s) ? pg.get(s).n : s.length), 0), keys = new Map();
  if (process.env.EN_ONLY) { const only = process.env.EN_ONLY.split('|'); list.splice(0, list.length, ...only); } // EN_ONLY='/s/|<A>': a few named texts of the pages, to try the engine (the houses are not asked)
  list.forEach(s => { const k = enKey(s); if (keys.has(k)) throw new Error('two texts with one key: ' + s + ' / ' + keys.get(k)); keys.set(k, s); });
  console.log('texts the game said:', all.size, '| rows said part by part:', all.size - files.size, '| texts of the pages:', pg.size, '(' + extra.length + ' of them not said by a house)', '| texts with a file:', list.length, '(' + chars + ' characters)', '| files that exist:', list.filter(s => have().has(enKey(s))).length);
  if (cmd === 'list') { if (process.argv[3] === 'all') list.forEach(s => console.log(enKey(s), JSON.stringify(s), files.get(s) || pg.get(s).what)); return; }
  if (cmd !== 'make') throw new Error('list | make | index');
  const f = process.env.AZURE_SPEECH_FILE || path.join(os.homedir(), 'azure-speech.txt'), cfg = fs.readFileSync(f, 'utf8').replace(/^﻿/, '').split(/\r?\n/).map(s => s.trim());
  fs.mkdirSync(OUT, { recursive: true });
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'), done = have();
  let made = 0, used = 0, failed = 0;
  for (const s of list) {
    const k = enKey(s); if (done.has(k)) continue;
    const P = !files.has(s) && pg.get(s), rate = P ? P.rate : s.split(/\s+/).length <= 2 ? '-12%' : '-8%'; // a single word a little slower than a sentence; a sound slower still
    // (the silence before and after is cut to a fixed short one: a word is then about 0.8 s and not 1.9 s, so a row of words does not drag and a scene keeps its pace)
    const ssml = '<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xmlns:mstts="http://www.w3.org/2001/mstts" xml:lang="en-US"><voice name="' + VOICE + '"><mstts:silence type="Leading-exact" value="40ms"/><mstts:silence type="Tailing-exact" value="120ms"/><prosody rate="' + rate + '">' + (P ? P.say : esc(s)) + '</prosody></voice></speak>';
    let ok = false;
    for (let tr = 0; tr < 4 && !ok; tr++) {
      try {
        const r = await fetch('https://' + cfg[1] + '.tts.speech.microsoft.com/cognitiveservices/v1', { method: 'POST', headers: { 'Ocp-Apim-Subscription-Key': cfg[0], 'Content-Type': 'application/ssml+xml', 'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3', 'User-Agent': 'tts-files' }, body: ssml });
        if (r.ok) { const buf = Buffer.from(await r.arrayBuffer()); if (buf.length > 500) { fs.writeFileSync(path.join(OUT, k + '.mp3'), buf); if (P && P.bare) loud(path.join(OUT, k + '.mp3')); ok = true; made++; used += P ? P.n : s.length; } }
        else if (r.status === 429) await new Promise(z => setTimeout(z, 20000));
        else console.log('refused', r.status, JSON.stringify(s));
      } catch (e) { console.log('error', e.message, JSON.stringify(s)); }
      await new Promise(z => setTimeout(z, 3200));
    }
    if (!ok) failed++;
    if (ok && made % 50 === 0) { console.log('made', made, 'characters', used); writeIndex(); }
  }
  console.log('made', made, 'files,', used, 'characters; failed', failed, '; index:', writeIndex(), 'files');
})().catch(e => { console.error('FAILED', e.message); process.exit(1); });
