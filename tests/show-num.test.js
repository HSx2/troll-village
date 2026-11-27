// "Show me", the scenes of numbers (assets/show/num.js): every exercise of grades 1, 3 and 4 whose kind belongs to this file
// gets a wordless scene in every format, and the scene keeps the rules: no letters, the answer is not written (unless the
// exercise itself writes that number), not too long, the marks are numbers, every text is inside the picture and readable.
// The scenes of the number line (hops) are checked too for the numbers of these grades: no label on top of another.
// node tests/show-num.test.js
const fs = require('fs'), vm = require('vm'), assert = require('assert'), path = require('path');
const root = path.join(__dirname, '..'), html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const ctx = { console }; ctx.window = ctx; ctx.TROLL_PACKS = []; vm.createContext(ctx);
vm.runInContext(/<script id="logic">([\s\S]*?)<\/script>/.exec(html)[1] + ';this.L=TrollLogic;', ctx);
for (const f of ['core', 'math', 'more', 'num']) vm.runInContext(fs.readFileSync(path.join(root, 'assets', 'show', f + '.js'), 'utf8'), ctx);
const L = ctx.L, T = ctx.TrollShow, rnd = L.seeded(7);
const MINE = { near: 1, frame: 1, coins: 1, round: 1, blocks: 1, ptab: 1, stack: 1, compare: 1, bysteps: 1, balance: 1 };
const LINE = { line: 1, chain: 1, missline: 1, seq: 1, skip: 1, board: 1 };
const NAMES = ['near', 'where', 'frame', 'coins', 'round', 'expand', 'bigtab', 'bigrank', 'sides', 'balance'];
const texts = h => { const re = /<text x="([^"]+)" y="([^"]+)" font-size="([^"]+)"[^>]*>([\s\S]*?)<\/text>/g, out = []; let m; while ((m = re.exec(h))) out.push({ x: +m[1], y: +m[2], fs: +m[3], s: m[4].replace(/<[^>]+>/g, '') }); return out; };
const plain = s => String(s).replace(/[⁦⁩֑-ׇ,]/g, '');
function rules(sc, name, s, answer, given) {
  assert(typeof sc.html === 'string' && sc.html.indexOf('<svg') === 0 && sc.html.indexOf('viewBox="0 0 320 230"') > 0, 'html ' + s);
  assert(!/NaN|undefined|Infinity/.test(sc.html), 'bad number in the html ' + s);
  assert(sc.ms >= 1500 && sc.ms <= 18000, 'length ' + sc.ms + ' ' + s);
  const tx = texts(sc.html);
  assert(tx.length > 0 && tx.some(t => t.s === '?'), 'no "?" in ' + s);
  for (const t of tx) {
    assert(!/[A-Za-zÀ-ÖØ-öø-ɏͰ-ϿЀ-ӿ֐-׿؀-ۿ]/.test(t.s), 'letters: ' + t.s + ' ' + s);
    const w = t.s.length * t.fs * 0.6 / 2;
    assert(t.x - w >= 0 && t.x + w <= 320 && t.y - t.fs / 2 >= 0 && t.y + t.fs / 2 <= 230, 'text outside: ' + JSON.stringify(t) + ' ' + s);
    assert(t.fs >= 11, 'small text: ' + JSON.stringify(t) + ' ' + s);
    if (answer != null && given.indexOf(String(answer)) < 0) assert(t.s.replace(/,/g, '') !== String(answer), 'the answer is written: ' + t.s + ' ' + s);
  }
  // the "?" is the end of the scene: it never comes while the picture is still being built
  const asks = (sc.html.match(/x-pulse" style="--t:[\d.]+s/g) || []).map(x => +/--t:([\d.]+)s/.exec(x)[1]);
  assert(asks.length > 0 && Math.min.apply(null, asks) * 1000 >= sc.ms - 2600, 'the "?" comes early: ' + asks + ' of ' + sc.ms + ' ' + s);
  for (const mk of sc.marks) assert(/^[\d,]+$/.test(mk.s) && /^[abg]$/.test(mk.c) && mk.t >= 0 && mk.t * 1000 <= sc.ms, 'mark ' + JSON.stringify(mk) + ' ' + s);
  for (const t of sc.ticks) assert(t >= 0 && t * 1000 <= sc.ms, 'tick ' + t + ' ' + s);
}
// two labels of a number line may not stand on each other
function clash(sc) {
  const tx = texts(sc.html).map(t => ({ l: t.x - t.s.length * t.fs * 0.29, r: t.x + t.s.length * t.fs * 0.29, t: t.y - t.fs * 0.4, b: t.y + t.fs * 0.4, s: t.s }));
  for (let i = 0; i < tx.length; i++) for (let j = i + 1; j < tx.length; j++) if (tx[i].s !== '?' && tx[j].s !== '?' && tx[i].l < tx[j].r && tx[j].l < tx[i].r && tx[i].t < tx[j].b && tx[j].t < tx[i].b) return tx[i].s + ' / ' + tx[j].s;
  return null;
}

let n = 0, lines = 0; const seen = {}, nulls = {};
for (const g of [1, 3, 4]) {
  L.setGrade(g);
  for (const tp of L.TOPICS) {
    if (tp.g !== g || tp.sub) continue;
    for (let lv = 1; lv <= tp.levels.length; lv++) for (let i = 0; i < 300; i++) {
      const base = L.makeQuestion(tp.id, lv, rnd), list = [base], k = base.ex && base.ex.kind;
      if (!MINE[k] && !LINE[k]) continue;
      for (const m of [1, 0]) for (const f of L.formatsFor(base, m, false)) { const v = L.toFmt(base, f, rnd, null); if (v) list.push(v); }
      for (const q of list) {
        if (q.fmt === 'pairs' || q.fmt === 'order') continue;
        const s = JSON.stringify([g, tp.id, lv, q.fmt, plain(q.text), q.answer]), sc = T.scene(q);
        if (LINE[k]) { // the number line of the other grades
          if (!sc || sc.name !== 'hops') continue;
          const c = clash(sc); assert(!c, 'labels on each other: ' + c + ' ' + s);
          for (const t of texts(sc.html)) assert(t.x - t.s.length * t.fs * 0.3 >= 0 && t.x + t.s.length * t.fs * 0.3 <= 320, 'text outside: ' + JSON.stringify(t) + ' ' + s);
          lines++; continue;
        }
        if (!sc) { // the cases that are left to the written explanation on purpose
          const m = q.ex.steps.filter(x => x.m).pop().m;
          const why = k === 'stack' && Math.max.apply(null, m.nums) <= 999 ? 'stack: three-digit numbers too wide for the blocks of grade 2' : null;
          assert(why, 'no scene: ' + s);
          nulls[why] = (nulls[why] || 0) + 1; continue;
        }
        // what the exercise itself writes: its text, and for "which of these" the numbers that are offered
        let given = plain(q.text).match(/\d+/g) || [];
        if (sc.name === 'where' || sc.name === 'bigrank' || sc.name === 'rank') given = given.concat((q.options || []).map(String));
        if (sc.name === 'bigtab' || sc.name === 'ptab') given = given.concat(given.join('').split(''));
        if (sc.name === 'round') { const m = q.ex.steps.filter(x => x.m).pop().m; given = given.concat([String(m.lo), String(m.hi)]); assert(texts(sc.html).some(t => plain(t.s) === String(m.lo)) && texts(sc.html).some(t => plain(t.s) === String(m.hi)), 'round shows both ends ' + s); }
        if (sc.name === 'place') given = given.concat('0123456789'.split('')); // grade 2: the digits fall into the table one by one
        const answer = typeof base.answer === 'number' || /^[<=>]$/.test(q.answer) ? (typeof base.answer === 'number' ? base.answer : q.answer) : null;
        rules(sc, sc.name, s, answer, given);
        if (/^[<=>]$/.test(String(q.answer))) assert(!texts(sc.html).some(t => t.s === q.answer), 'the sign is written: ' + s);
        const key = g + ' ' + tp.id + ' ' + k + '/' + q.fmt + ' → ' + sc.name; seen[key] = (seen[key] || 0) + 1; n++;
      }
    }
  }
}
// every scene over its whole range
let all = 0;
const run = (name, p, answer, given) => { const sc = T.run(name, p); assert(sc, 'no scene ' + name + ' ' + JSON.stringify(p)); rules(sc, name, name + ' ' + JSON.stringify(p), answer, (given || []).map(String)); all++; };
for (let a = 1; a <= 20; a++) for (let b = 0; b <= 10; b++) {
  if (a + b <= 20) run('frame', { a, b, op: '+' }, a + b, [a, b]);
  if (b <= a && a > 0) run('frame', { a, b, op: '−' }, a - b, [a, b]);
}
for (let a = 1; a <= 9; a++) { run('frame', { a, b: 10, op: '?', form: 'add' }, 10 - a, [a, 10]); run('frame', { a, b: 10, op: '?', form: 'sub' }, 10 - a, [a, 10]); }
for (let x = 1; x <= 10; x++) for (let y = 0; y <= 10; y++) {
  if (x + y <= 10) run('coins', { a: x * 10, b: y * 10, op: '+' }, (x + y) * 10, [x * 10, y * 10]);
  if (y <= x) run('coins', { a: x * 10, b: y * 10, op: '−' }, (x - y) * 10, [x * 10, y * 10]);
}
for (let v = 1; v <= 99; v++) for (let i = 0; i < 3; i++) run('near', { pts: [v - 1, v, v + 1], qi: i }, [v - 1, v, v + 1][i], [v - 1, v, v + 1].filter((x, k) => k !== i));
for (let n0 = 11; n0 <= 9899; n0 += n0 < 1000 ? 1 : 7) for (const u of [10, 100]) {
  if (n0 % u === 0 || n0 % u === u / 2 || (u === 100 && n0 < 101)) continue;
  const lo = Math.floor(n0 / u) * u; run('round', { lo, hi: lo + u, n: n0 }, null);
}
for (let i = 0; i < 4000; i++) {
  const len = 4 + i % 3, lo = Math.pow(10, len - 1), nn = lo + rnd() * 9 * lo | 0, set = [];
  run('expand', { n: nn }, nn, []);
  run('bigtab', { n: nn, hi: i % len }, null);
  for (let tries = 0; set.length < 4; tries++) { // numbers of the same digits in another order (the first places often tie), now and then neighbours or any number
    const d = String(nn).split(''), a = rnd() * len | 0, b = rnd() * len | 0, x = d[a]; d[a] = d[b]; d[b] = x;
    const v = i % 7 === 0 ? nn + set.length : i % 4 && tries < 40 ? +d.join('') : lo + rnd() * 9 * lo | 0;
    if (v >= lo && v < lo * 10 && set.indexOf(v) < 0) set.push(v);
  }
  run('bigrank', { nums: set.sort((p, q) => p - q), big: i % 2 === 0 }, null);
  const w = []; while (w.length < 4) { const v = i % 2 ? 1 + (rnd() * 99 | 0) : i % 4 ? 1 + (rnd() * 20 | 0) : 9 + w.length; if (w.indexOf(v) < 0) w.push(v); }
  run('where', { nums: w, big: i % 3 === 0 }, null);
  const a = 1200 + (rnd() * 8600 | 0), b = 105 + (rnd() * 880 | 0), c = 105 + (rnd() * 880 | 0), d = [1, 10, 100, 2, -1, -2][i % 6];
  if (b !== c) { run('sides', { a, op: '+', b, a2: a, b2: c }, null); run('sides', { a, op: '−', b, a2: a, b2: c }, null); }
  if (d > 0 && b - d > 0) { run('sides', { a, op: '+', b, a2: a + d, b2: b - d }, null); run('sides', { a, op: '−', b, a2: a + d, b2: b + d }, null); }
  if (b - d > 0) run('balance', { a, op: '+', b, a2: a + d, b2: b - d }, b - d, [a, b, a + d]);
  if (b + d > 0) run('balance', { a, op: '−', b, a2: a + d, b2: b + d }, b + d, [a, b, a + d]);
}
// numbers that a scene cannot draw: it steps aside (null) and never throws
[['frame', { a: 15, b: 9, op: '+' }], ['frame', { a: 3, b: 5, op: '−' }], ['frame', { a: 0, b: 10, op: '?' }], ['coins', { a: 45, b: 10, op: '+' }], ['coins', { a: 90, b: 30, op: '+' }],
  ['round', { lo: 440, hi: 450, n: 445 }], ['round', { lo: 440, hi: 450, n: 460 }], ['expand', { n: 937 }], ['expand', { n: 1234567 }], ['bigtab', { n: 58, hi: 1 }], ['bigtab', { n: 7281, hi: 4 }],
  ['bigrank', { nums: [12, 21, 35, 72], big: true }], ['bigrank', { nums: [1200, 21000, 3500, 7200], big: true }], ['where', { nums: [120, 30, 5], big: true }], ['near', { pts: [1, 2], qi: 0 }],
  ['sides', { a: 5, op: '−', b: 9, a2: 5, b2: 3 }], ['balance', { a: 1205, op: '+', b: 274, a2: 1205, b2: 274 }], ['balance', { a: 1205, op: '×', b: 274, a2: 1204, b2: 275 }]
].forEach(s => assert.strictEqual(T.run(s[0], s[1]), null, 'should step aside: ' + JSON.stringify(s)));
for (const name of NAMES) assert(T.names().indexOf(name) >= 0, 'not registered: ' + name);
for (const k of ['1 g1n near/choice → near', '1 g1n near/choice → where', '1 g1a frame/choice → frame', '1 g1a frame/tf → frame', '1 g1a frame/line → frame', '1 g1b frame/choice → frame', '1 g1c coins/choice → coins', '1 g1c coins/tf → coins',
  '3 g3num round/choice → round', '3 g3num blocks/choice → expand', '3 g3num blocks/build → expand', '3 g3num blocks/cmp → expand', '3 g3num ptab/choice → bigtab', '3 g3num stack/choice → bigrank',
  '4 g4big ptab/choice → bigtab', '4 g4big stack/choice → bigrank', '4 g4big bysteps/choice → hops', '4 g4big bysteps/tf → hops', '4 g4big compare/cmp → sides', '4 g4ord balance/choice → balance']) assert(seen[k] > 0, 'never seen: ' + k);
console.log(Object.keys(seen).sort().map(k => '   ' + k + ': ' + seen[k]).join('\n'));
console.log('   left to the written explanation: ' + JSON.stringify(nulls));
console.log('   number lines of grades 1, 3, 4 checked: ' + lines + ', scenes over their whole range: ' + all);
console.log('NUM OK ' + n);
