// "Show me" (assets/show): every arithmetic exercise of grade 2, in every format, has a wordless scene, and the scene keeps the rules:
// no letters, the answer is not written where the scene must not give it away, it is not too long, and the numbers it marks are on the card.
const fs = require('fs'), vm = require('vm'), assert = require('assert'), path = require('path');
const root = path.join(__dirname, '..'), html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const ctx = { console }; ctx.window = ctx; ctx.TROLL_PACKS = []; vm.createContext(ctx);
for (const f of ['geo2', 'heb2', 'eng2']) vm.runInContext(fs.readFileSync(path.join(root, 'packs', f + '.js'), 'utf8'), ctx);
vm.runInContext(/<script id="logic">([\s\S]*?)<\/script>/.exec(html)[1] + ';this.L=TrollLogic;', ctx);
for (const f of ['core', 'math', 'more']) vm.runInContext(fs.readFileSync(path.join(root, 'assets', 'show', f + '.js'), 'utf8'), ctx);
const L = ctx.L, T = ctx.TrollShow;
let n = 0; const t = (name, f) => { f(); n++; console.log('ok', name); };
const texts = h => (h.match(/<text[^>]*>[^<]*<\/text>/g) || []).map(x => x.replace(/<[^>]*>/g, ''));
const SECRET = { hops: 1, pv: 1, arr: 1, double: 1, share: 1, tens: 1, half: 1, twice: 1, use: 1, story: 1 }; // scenes that must not write the answer
const rnd = L.seeded ? L.seeded(7) : Math.random;

t('grade 2 arithmetic: every exercise in every format has a scene', () => {
  L.setGrade(2);
  const miss = {}, seen = {}; let all = 0, got = 0, nofilm = 0;
  for (const tp of L.TOPICS) {
    if (tp.g !== 2 || tp.sub) continue;
    for (let lv = 1; lv <= tp.levels.length; lv++) for (let i = 0; i < 250; i++) {
      const base = L.makeQuestion(tp.id, lv, rnd), list = [base];
      for (const k of L.formatsFor(base, 1, false)) { const v = L.toFmt(base, k, rnd, null); if (v) list.push(v); }
      for (const k of L.formatsFor(base, 0, false)) { const v = L.toFmt(base, k, rnd, null); if (v) list.push(v); }
      for (const q of list) {
        all++;
        const p = T.pick(q), key = q.fmt + '/' + q.ex.kind;
        // Task "curriculum" (approved): the tile g2life (estimation, two steps, money) has the window of steps and no film yet.
        if (!p && tp.id === 'g2life' && /^choice\/(est2|two2|money)$/.test(key)) { nofilm++; continue; }
        if (!p) { miss[key] = (miss[key] || 0) + 1; continue; }
        const sc = T.scene(q);
        if (!sc && p[0] === 'story' && q.st.cmp && (q.st.a === q.st.b || q.st.a > 99)) continue; // "how many more" when both have the same: nothing to mark, the window of steps opens
        if (!sc) { console.log('   no scene', JSON.stringify(p)); miss[key + '→' + p[0]] = (miss[key + '→' + p[0]] || 0) + 1; continue; }
        got++; seen[p[0]] = (seen[p[0]] || 0) + 1;
        const s = JSON.stringify([q.text, q.answer, p]);
        assert(sc.ms >= 1500 && sc.ms <= 18000, 'length ' + sc.ms + ' ' + s);
        const tx = texts(sc.html);
        assert(!tx.some(x => /[A-Za-z֐-׿]/.test(x)), 'letters in ' + s + ' ' + tx.join('|'));
        if (SECRET[p[0]] && typeof q.answer === 'number' && q.fmt !== 'tf' && q.fmt !== 'cmp') {
          const given = (String(q.text) + ' ' + (q.pre || '')).replace(/,/g, '').match(/\d+/g) || [];
          if (given.indexOf(String(q.answer)) < 0 && p[0] !== 'hops') assert(tx.map(x => x.replace(/,/g, '')).indexOf(String(q.answer)) < 0, 'the answer is written: ' + s + ' ' + tx.join('|'));
        }
        for (const mk of sc.marks || []) assert(/^[\d,]+$/.test(mk.s) && /^[abg]$/.test(mk.c) && mk.t >= 0, 'mark ' + JSON.stringify(mk));
      }
    }
  }
  console.log('   scenes: ' + got + ' of ' + all + '  ' + JSON.stringify(seen));
  assert.deepStrictEqual(miss, {}, 'no scene for: ' + JSON.stringify(miss));
  assert.strictEqual(nofilm, 750, 'only the three new houses open the steps without a film');
});

t('hops never writes the stop that is asked for', () => {
  const K = T.K;
  for (const p of [{ pts: [46, 56, 60, 62], ask: 'end' }, { pts: [64, 34, 30, 26], ask: 'end' }, { pts: [54, 49, 44, 39, 34], ask: 'mid', qi: 3 }]) {
    const sc = T.run('hops', p), secret = String(p.ask === 'mid' ? p.pts[p.qi] : p.pts[p.pts.length - 1]);
    assert(texts(sc.html).indexOf(secret) < 0, JSON.stringify(p));
  }
  const d = T.run('hops', { pts: [30, 70], ask: 'dist' }); assert(texts(d.html).every(x => !/40/.test(x)));
  const c = T.run('hops', { pts: [0, 2, 4, 6, 8, 10, 12, 14], ask: 'count' }); assert(texts(c.html).indexOf('7') < 0);
});

t('English listening of grade 2 has a scene that says the word again', () => {
  L.setGrade(2); let k = 0;
  for (const tp of L.TOPICS) {
    if (tp.g !== 2 || tp.sub !== 'eng') continue;
    for (let lv = 1; lv <= tp.levels.length; lv++) for (let i = 0; i < 60; i++) {
      const q = L.makeQuestion(tp.id, lv, rnd); if (q.fmt === 'order') continue;
      const sc = T.scene(q); assert(sc, 'no scene: ' + q.say.text);
      assert(sc.say.length >= 1 && sc.say.every(o => o.text === q.say.text), q.say.text);
      assert(!texts(sc.html).some(x => /[֐-׿]/.test(x)), 'Hebrew in ' + q.say.text); k++;
    }
  }
  assert(k > 100);
});
console.log(n + ' checks passed');
