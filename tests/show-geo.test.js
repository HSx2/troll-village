// "Show me" (assets/show/geo.js): geometry of grades 1-4. Every exercise of every geometry topic and house gets a scene of geo.js, the
// edited film of its explanation, or a documented skip (the window of steps). The scenes keep the rules: the length is in range, the answer
// is not written, no sentences (Hebrew only where it is a label of the question), every text of a scene of geo.js is inside the picture.
// node tests/show-geo.test.js [-v]
const fs = require('fs'), vm = require('vm'), assert = require('assert'), path = require('path');
const root = path.join(__dirname, '..'), html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const ctx = { console }; ctx.window = ctx; ctx.TROLL_PACKS = []; vm.createContext(ctx);
for (const g of [1, 2, 3, 4]) vm.runInContext(fs.readFileSync(path.join(root, 'packs', 'geo' + g + '.js'), 'utf8'), ctx);
vm.runInContext(/<script id="logic">([\s\S]*?)<\/script>/.exec(html)[1] + ';this.L=TrollLogic;', ctx);
for (const f of ['core', 'math', 'more', 'num', 'algo', 'parts', 'geo', 'heb', 'eng', 'film']) vm.runInContext(fs.readFileSync(path.join(root, 'assets', 'show', f + '.js'), 'utf8'), ctx);
const L = ctx.L, T = ctx.TrollShow, rnd = L.seeded(11), verbose = process.argv.indexOf('-v') >= 0;
const plain = s => String(s == null ? '' : s).replace(/[⁦⁩֑-ׇ]/g, '').replace(/״/g, '"').replace(/׳/g, "'");
const MINE = { gclock: 1, gruler: 1, gwalk: 1, grows: 1, gfold: 1, gmark: 1, gnet: 1 };
// every text of a scene: [x, y, size, content, depth] (depth 0: written by the scene itself, in the 320 x 230 picture; 1: inside a picture of the pack)
function textsOf(h) {
  const re = /<(\/?)(svg|text)\b([^>]*)>([^<]*)/g, out = []; let m, depth = -1;
  while ((m = re.exec(h))) {
    if (m[2] === 'svg') { depth += m[1] ? -1 : 1; continue; }
    if (m[1]) continue;
    out.push([+(/(?:^|\s)x="([^"]*)"/.exec(m[3]) || [])[1], +(/(?:^|\s)y="([^"]*)"/.exec(m[3]) || [])[1], +(/font-size="([^"]*)"/.exec(m[3]) || [])[1], m[4].trim(), depth]);
  }
  return out;
}
// The families that keep the window of steps on purpose (a chooser returned ['skip', {}]), by topic: why there is no picture without words.
const SKIP = {
  geo1poly: 'only when a picture cannot be read (never expected)',
  geo1len: 'a pair of things by their nature (heavy, fast, tall: two emoji) and "which cube needs fewer": knowledge, the picture would be the answer',
  geo1clock: 'house 2: the time of the day of an event (morning or evening): knowledge of the day, no method',
  geo1map: '"which path reaches the treasure": the picture of the explanation walks the right path',
  geo2poly: 'facts in words (yes/no), "which triangle is …" by three lengths (the explanation is the answer), "how many right angles" when there is none (nothing to mark)',
  geo2ruler: 'centimetre or metre and estimates (knowledge of the world), "which segment is n cm" (the explanation writes every length)',
  geo2solid: 'names and properties of solids, cups of volume, a row of cubes: the explanation shows the right solid or only repeats the picture of the question',
  geo2clock: 'yes/no about two digital clocks (words only)',
  geo3angle: 'facts in words, "which drawing is an angle", "what is painted pink", a clock with a right angle: the explanation shows the right answer or repeats the picture',
  geo3tri: 'facts in words',
  geo3area: 'facts in words, units of area, "which rectangle has area n" among pictures',
  geo3box: 'parts of a box and cube-or-not by three numbers (the explanation repeats the picture), "which net folds into a cube" among pictures, nets of a box that is not a cube',
  geo3time: 'none expected',
  geo4poly: 'kinds of triangles marked in the picture of the question itself (the explanation repeats it), "which triangle is … and …" among pictures',
  geo4area: 'two rectangles compared by numbers that the explanation gives in words only, "all rectangles have perimeter n: which has the largest area" among pictures, area or perimeter (knowledge)',
  geo4box: 'which part of the box is red (the explanation repeats the picture), units of volume, nets of a box that is not a cube',
  geo4sym: '"which shape has …" among pictures, completing a shape (the explanation shows the completed shape)',
  geo1data: 'reading a pictogram or a bar chart: the explanation marks the row or the bar in the chart of the question itself',
  geo3data: 'reading a table or a bar chart: the explanation marks the row or the bars in the chart of the question itself',
  geo2data: 'reading a pictogram or a bar chart: the explanation marks the row or the bar in the chart of the question itself',
  geo4data: 'reading a bar chart (the explanation marks the bars), and the calendar: a calculation in words'
};
const stat = {}, bad = []; let runs = 0, scenes = 0;
const note = (k, q, why) => { if (bad.length < 60) bad.push(k + ' L' + q.level + ' ' + q.fmt + ' | ' + plain(q.text).slice(0, 60) + ' → ' + plain(q.answer) + ' | ' + why); };

for (const g of [1, 2, 3, 4]) {
  L.setGrade(g);
  for (const tp of L.TOPICS) {
    if (tp.g !== g || tp.sub !== 'geo') continue;
    const st = stat[tp.id] = { n: 0, mine: 0, film: 0, skip: 0, names: {} };
    assert(SKIP[tp.id], 'a topic without a line in SKIP: ' + tp.id);
    for (let lv = 1; lv <= tp.levels.length; lv++) for (let i = 0; i < 160; i++) {
      const q = L.makeQuestion(tp.id, lv, rnd); if (q.fmt === 'order' || q.fmt === 'pairs') continue;
      runs++; st.n++;
      const p = T.pick(q); assert(p, 'no decision for ' + tp.id + ' ' + plain(q.text));
      const sc = T.scene(q);
      if (p[0] === 'skip') {
        assert.strictEqual(sc, null); st.skip++;
        const fam = 'L' + lv + ' ' + q.fmt + (q.optHtml ? ' pictures' : '') + ' ' + (q.fmt === 'tf' && !q.svg ? '(a fact in words)' : plain(q.text).replace(/\d+/g, '#').slice(0, 34)); st.skips = st.skips || {}; st.skips[fam] = (st.skips[fam] || 0) + 1;
        continue;
      }
      if (!sc) { note(tp.id, q, 'the scene ' + p[0] + ' did not draw'); continue; }
      scenes++; st[MINE[p[0]] ? 'mine' : 'film']++; st.names[p[0]] = (st.names[p[0]] || 0) + 1;
      assert(MINE[p[0]] || p[0] === 'film', 'an unexpected scene ' + p[0]);
      if (!(sc.ms >= 1500 && sc.ms <= 18000)) note(tp.id, q, p[0] + ' length ' + sc.ms);
      if (!/x-pulse/.test(sc.html)) note(tp.id, q, p[0] + ' does not end on the "?"');
      const tx = textsOf(sc.html), given = plain(q.text + ' ' + (q.options || []).join(' ')), qtx = textsOf(q.svg || '').map(x => plain(x[3]));
      for (const x of tx) {
        const s = plain(x[3]);
        if (x[4] === 0 && !(x[0] >= 4 && x[0] <= 316 && x[1] >= 6 && x[1] <= 224 && x[2] >= 11)) note(tp.id, q, p[0] + ' text out of the picture or too small: ' + JSON.stringify(x));
        if (/[A-Za-z]/.test(s)) note(tp.id, q, p[0] + ' latin letters: ' + s);
        if (/[א-ת]/.test(s) && !(qtx.indexOf(s) >= 0 || (s.length <= 6 && given.indexOf(s) >= 0))) note(tp.id, q, p[0] + ' Hebrew that is not a label of the question: ' + s);
      }
      // the answer is not written: a number (or a number with a unit) that the question does not give must not stand as a text of the scene
      const ans = plain(q.answer), num = (/^([\d,]+)(\s|$)/.exec(ans) || [])[1], all = tx.map(x => plain(x[3]).replace(/,/g, ''));
      const countQ = /כמה|ארך|הקף|שטח|נפח/.test(plain(q.text)) && !/הכי|איז|איפה|לאן|למי/.test(plain(q.text)); // the answer is a count or a measure (elsewhere a number is the name of one of the things in the picture)
      if (q.fmt !== 'tf' && !(q.optHtml && q.optHtml[q.answer]) && (countQ || MINE[p[0]] || !num)) {
        const numsGiven = (plain(q.text).replace(/,/g, '').match(/\d+/g) || []).concat(qtx.join(' ').match(/\d+/g) || []);
        if (num && numsGiven.indexOf(num.replace(/,/g, '')) < 0 && all.indexOf(num.replace(/,/g, '')) >= 0) note(tp.id, q, p[0] + ' writes the answer ' + num);
        if (!num && ans.length > 1 && all.some(s => s === ans || (ans.length > 3 && s.indexOf(ans) >= 0))) note(tp.id, q, p[0] + ' writes the answer ' + ans);
        if (all.some(s => new RegExp('=\\s*' + (num || ans).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*$').test(s))) note(tp.id, q, p[0] + ' a calculation ends in the answer');
      }
      for (const mk of sc.marks || []) if (!(/^[\d,]+$/.test(mk.s) && /^[abg]$/.test(mk.c) && mk.t >= 0)) note(tp.id, q, 'mark ' + JSON.stringify(mk));
    }
  }
}
const pc = (a, b) => (b ? Math.round(a / b * 100) : 0) + '%';
const byGrade = {};
for (const id in stat) {
  const s = stat[id], g = id.charAt(3); byGrade[g] = byGrade[g] || { n: 0, skip: 0, mine: 0, film: 0 };
  for (const k of ['n', 'skip', 'mine', 'film']) byGrade[g][k] += s[k];
  console.log(id.padEnd(10), 'scenes of geo.js', pc(s.mine, s.n).padStart(4), ' film', pc(s.film, s.n).padStart(4), ' skip', pc(s.skip, s.n).padStart(4), ' ', JSON.stringify(s.names));
  if (verbose) for (const k of Object.keys(s.skips || {}).sort()) console.log('      skip x' + s.skips[k], k); // -v: the families that keep the window of steps
}
for (const g in byGrade) console.log('grade ' + g + ':', 'scenes of geo.js', pc(byGrade[g].mine, byGrade[g].n), ' film', pc(byGrade[g].film, byGrade[g].n), ' skip', pc(byGrade[g].skip, byGrade[g].n));
if (bad.length) { console.log(bad.join('\n')); }
assert.strictEqual(bad.length, 0, bad.length + ' problems');
// the scenes of geo.js with parameters that cannot be drawn give nothing (the window of steps opens), they do not throw
for (const [name, p] of [['gclock', { mode: 'read', h: 99 }], ['gclock', { mode: 'move', h: 3, steps: [] }], ['gruler', { a: 3, b: 3 }], ['gruler', { a: 0, b: 40 }], ['gwalk', { pts: [[0, 0]], labs: [] }], ['grows', { r: 0, c: 4 }], ['gfold', { pts: [[0, 0], [10, 0], [10, 10]], line: [[50, 0], [50, 10]] }], ['gmark', { pics: ['not a picture'], mode: 'v' }], ['gmark', { pics: [], mode: 'v' }]]) assert.strictEqual(T.run(name, p), null, name + ' ' + JSON.stringify(p));
assert(scenes > 3000, 'too few scenes: ' + scenes);
console.log('GEO OK ' + runs);
