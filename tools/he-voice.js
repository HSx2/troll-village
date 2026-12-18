// The Hebrew that the companion troll says in its bubbles, as ready-made sound files (assets/hevoice/, the voice he-IL-HilaNeural of
// Azure Speech, a little faster and higher: <prosody rate="+4%" pitch="+14%">). The sister of tools/en-voice.js.
//   node tools/he-voice.js list        counts ("list all" prints every text that gets a file, with its key and where the troll says it;
//                                      "list silent" prints the lines that have a part known only while playing, which get no file)
//   node tools/he-voice.js make        makes the files that are missing, then writes assets/hevoice/index.js (the keys of the files that exist)
//   node tools/he-voice.js index       writes assets/hevoice/index.js from the files that exist (no network)
// WHERE THE TEXTS COME FROM: index.html itself. The lists of what the companion says are taken out of the page and read:
//   the camp        GREET, the lines of TrollLogic.MEMO (what is remembered of the journey, the jokes, the name of the team), FIRST_SAY (the
//                   whole sentence of the very first greeting that has no name in it), LIFE_SAY (the short line of an activity on the island)
//   an exercise     ASK, PRAISE, AFTER, RETRY, the line about the bulb (said only when the child taps the troll)
//   the end         ENDL and the lines of MEMO that the end of a round says (friendH, friendB, clean)
// A CLOSED LIST: every line is written whole in the page. A line with a slot ({H} the name of a house, {P}, {T} a rescued troll, {I} an
// item, {W}, {N}, {M} numbers) is known only while playing and gets NO file: the troll shows it and stays silent. So do the name of the
// child before a line of the day (the line itself is said), the name of the troll, and "3 in a row!" before a praise.
// GIRL AND BOY: the texts speak to a girl; for a boy the page shows TrollLogic.forBoy(text). Both forms get a file when they differ.
// The text is sent WITH its niqqud. heNorm drops what is not said (a picture such as the bulb); the file of a text is heKey(text) + '.mp3'.
// heNorm and heKey are written twice, here and in index.html, and tests/he-voice.test.js holds them equal.
// The key of Azure is read from the file named in AZURE_SPEECH_FILE (default: azure-speech.txt in the home folder; line 1 the key,
// line 2 the region). It is never written anywhere. Free tier: 20 requests a minute, so one request every 3.2 s; a run that stopped is
// simply started again: files that exist are skipped.
const fs = require('fs'), vm = require('vm'), path = require('path'), os = require('os');
const root = path.join(__dirname, '..'), OUT = path.join(root, 'assets', 'hevoice'), VOICE = 'he-IL-HilaNeural', RATE = '+4%', PITCH = '+14%';
function heNorm(t) { // what is said of a line: Hebrew with its niqqud, digits and punctuation; a picture is dropped
  return String(t == null ? '' : t).replace(/[^\u0590-\u05ff0-9.,?!:"' -]/g, ' ').replace(/\s+/g, ' ').trim();
}
function heKey(t) { // cyrb53 of the said text, in base 36 (the same sum as enKey)
  t = heNorm(t); var h1 = 0xdeadbeef, h2 = 0x41c6ce57, i, c;
  for (i = 0; i < t.length; i++) { c = t.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909); h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36);
}
function load() { // the lists of the page
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8').replace(/\r\n/g, '\n'), ctx = { console }; ctx.window = ctx; ctx.TROLL_PACKS = []; vm.createContext(ctx);
  vm.runInContext(/<script id="logic">([\s\S]*?)<\/script>/.exec(html)[1] + ';this.L=TrollLogic;', ctx);
  const cut = name => { const m = new RegExp('\\n  var ' + name + ' = ([\\s\\S]*?);(?: //[^\\n]*)?\\n').exec(html); if (!m) throw new Error('index.html has no list ' + name); return vm.runInContext('(' + m[1] + '\n)', ctx); };
  const o = { L: ctx.L, bulb: [] };
  ['GREET', 'ASK', 'PRAISE', 'AFTER', 'RETRY', 'ENDL', 'LIFE_SAY', 'FIRST_SAY'].forEach(n => { o[n] = cut(n); });
  html.replace(/'(רוֹצָה לִרְאוֹת אֵיךְ פּוֹתְרִים\?[^'\n]*)'/g, (m, s) => { o.bulb.push(s); });
  if (!o.bulb.length) throw new Error('index.html has no line about the bulb');
  return o;
}
const END_MEMO = { friendH: 1, friendB: 1, clean: 1 }, EX_MEMO = { again: 1, run5: 1 };
function lines() { // { say: Map said text -> where the troll says it, silent: Map line -> where (a line with a slot) }
  const P = load(), L = P.L, say = new Map(), silent = new Map();
  const add = (t, w) => {
    if (/\{[A-Z]\}/.test(t)) { if (!silent.has(t)) silent.set(t, w); return; }
    [t, L.forBoy(t)].forEach((x, i) => { x = heNorm(x); if (x && !say.has(x)) say.set(x, w + (i ? ' (boy)' : '')); });
  };
  const two = (lists, w) => lists.forEach((l, v) => l.forEach(t => add(t, w + (v ? ' g3+' : ' g1-2'))));
  two(P.GREET, 'camp greet'); add(P.FIRST_SAY, 'camp first');
  Object.keys(L.MEMO).forEach(k => { if (Array.isArray(L.MEMO[k])) two(L.MEMO[k], (END_MEMO[k] ? 'end ' : EX_MEMO[k] ? 'exercise ' : 'camp ') + k); });
  Object.keys(P.LIFE_SAY).forEach(k => P.LIFE_SAY[k].forEach(t => add(t, 'camp life ' + k)));
  two(P.ASK, 'exercise ask'); two(P.PRAISE, 'exercise praise'); P.AFTER.forEach(t => add(t, 'exercise after')); two(P.RETRY, 'exercise retry'); P.bulb.forEach(t => add(t, 'exercise bulb'));
  Object.keys(P.ENDL).forEach(k => two(P.ENDL[k], 'end ' + k));
  return { say, silent };
}
function have() { return fs.existsSync(OUT) ? new Set(fs.readdirSync(OUT).filter(f => /^[0-9a-z]+\.mp3$/.test(f) && fs.statSync(path.join(OUT, f)).size > 500).map(f => f.slice(0, -4))) : new Set(); }
function writeIndex() {
  const k = [...have()].sort(); fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(path.join(OUT, 'index.js'), '// made by tools/he-voice.js: the keys of the Hebrew lines of the troll that have a sound file here (key + ".mp3"; the voice ' + VOICE + ')\nwindow.TROLL_HEVOICE = "' + k.join(' ') + '";\n');
  return k.length;
}
function ssml(s) {
  const esc = x => x.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return '<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="he-IL"><voice name="' + VOICE + '"><prosody rate="' + RATE + '" pitch="' + PITCH + '">' + esc(s) + '</prosody></voice></speak>';
}
module.exports = { heNorm, heKey, lines, have, ssml, OUT, VOICE };
if (require.main === module) (async () => {
  const cmd = process.argv[2] || 'list';
  if (cmd === 'index') { console.log('index:', writeIndex(), 'files'); return; }
  const all = lines(), list = [...all.say.keys()], chars = list.reduce((a, s) => a + s.length, 0), keys = new Map(), done = have();
  list.forEach(s => { const k = heKey(s); if (keys.has(k)) throw new Error('two texts with one key: ' + s + ' / ' + keys.get(k)); keys.set(k, s); });
  console.log('texts with a file:', list.length, '(' + chars + ' characters; ' + list.filter(s => / \(boy\)$/.test(all.say.get(s))).length + ' of them the form for a boy)', '| lines with a slot, silent:', all.silent.size, '| files that exist:', list.filter(s => done.has(heKey(s))).length);
  if (cmd === 'list') {
    if (process.argv[3] === 'all') list.forEach(s => console.log(heKey(s), JSON.stringify(s), all.say.get(s)));
    if (process.argv[3] === 'silent') all.silent.forEach((w, s) => console.log(JSON.stringify(s), w));
    return;
  }
  if (cmd !== 'make') throw new Error('list | make | index');
  const f = process.env.AZURE_SPEECH_FILE || path.join(os.homedir(), 'azure-speech.txt'), cfg = fs.readFileSync(f, 'utf8').replace(/^\ufeff/, '').split(/\r?\n/).map(s => s.trim());
  fs.mkdirSync(OUT, { recursive: true });
  let made = 0, used = 0, failed = 0;
  for (const s of list) {
    const k = heKey(s); if (done.has(k)) continue;
    let ok = false;
    for (let tr = 0; tr < 4 && !ok; tr++) {
      try {
        const r = await fetch('https://' + cfg[1] + '.tts.speech.microsoft.com/cognitiveservices/v1', { method: 'POST', headers: { 'Ocp-Apim-Subscription-Key': cfg[0], 'Content-Type': 'application/ssml+xml', 'X-Microsoft-OutputFormat': 'audio-24khz-48kbitrate-mono-mp3', 'User-Agent': 'tts-files' }, body: ssml(s) });
        if (r.ok) { const buf = Buffer.from(await r.arrayBuffer()); if (buf.length > 500) { fs.writeFileSync(path.join(OUT, k + '.mp3'), buf); ok = true; made++; used += s.length; } }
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
