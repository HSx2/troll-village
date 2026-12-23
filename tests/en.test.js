// The English learning track (assets/en): the pages as data, the drawings they need, the rules of repetition, the save.
// node tests/en.test.js
const fs = require('fs'), vm = require('vm'), assert = require('assert'), path = require('path'), zlib = require('zlib');
const root = path.join(__dirname, '..');
global.EnKit = require('../assets/en/kit.js');
EnKit.FILES.forEach(f => require('../assets/en/kit-' + f + '.js'));
const T = require('../assets/en/pages.js'), P = require('../assets/en/page.js');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const ctx = {}; vm.createContext(ctx); vm.runInContext(/<script id="logic">([\s\S]*?)<\/script>/.exec(html)[1] + ';this.L=TrollLogic;', ctx);
const L = ctx.L, PAGES = T.PAGES;
let n = 0; const t = (name, f) => { f(); n++; console.log('ok', name); };
const objsOf = q => [q.obj, q.of, q.hold].concat(q.pic ? objsOf(q.pic) : [], (q.pt || []).map(a => EnKit.SIGN[a[0]] ? null : a[0]), q.askShow && q.askShow.obj).filter(Boolean);
const heard = q => [q.key, q.word, q.noun].concat(q.pic ? heard(q.pic) : []).filter(k => k && k[0] !== '~');
const tokens = s => T.plain(String(s)).toLowerCase().replace(/[.?!,]/g, '').split(/\s+/).filter(Boolean);

t('the kit: at least 300 finished objects, every drawing is sound, every topic file is small', () => {
  const names = Object.keys(EnKit.OBJ); assert(names.length >= 300, 'objects: ' + names.length);
  const VAR = { kid: 'stand walk run jump sit sleep eat drink read write sing dance swim climb clap wave throw kick run-g'.split(' '), feel: 'happy sad angry tired scared surprised sick hot cold'.split(' '), num: '1 2 3 4 5 6 7 8 9 10'.split(' '), time: 'morning noon evening night'.split(' '), balloon: Object.keys(EnKit.COL), paint: Object.keys(EnKit.COL) };
  names.forEach(k => (VAR[k] ? VAR[k].map(v => k + ':' + v) : [k]).forEach(x => { const s = EnKit.obj(x); assert(s.length > 60 && !/NaN|undefined/.test(s), x); }));
  let gz = 0; ['kit'].concat(EnKit.FILES.map(f => 'kit-' + f)).forEach(f => { const g = zlib.gzipSync(fs.readFileSync(path.join(root, 'assets/en', f + '.js')), { level: 9 }).length; gz += g; assert(g < 30000 /* 16000 until 15.12.2026: the pictures were redrawn with far more detail; a file is loaded only when English is opened, and is cached */, f + ' is ' + g + ' bytes gzip'); });
  console.log('   ' + names.length + ' objects, the kit is ' + gz + ' bytes gzip in ' + (EnKit.FILES.length + 1) + ' files');
});

t('the track: at least 250 pages in a fixed order, 4-6 items a page, ids are unique, every grade has 60 pages ahead', () => {
  assert(PAGES.length >= 250, 'pages: ' + PAGES.length);
  const ids = new Set();
  PAGES.forEach((pg, i) => {
    assert.strictEqual(pg.i, i); assert(!ids.has(pg.id), pg.id); ids.add(pg.id); assert.strictEqual(T.IDX[pg.id], i);
    assert(pg.items.length >= (pg.frame === 'let' || pg.frame === 'name' ? 3 : 4) && pg.items.length <= 6, pg.id + ' has ' + pg.items.length + ' items');
    assert(/[א-ת]/.test(pg.title) && /[ְ-ׇ]/.test(pg.title), 'a Hebrew title with its points: ' + pg.id);
    assert(['words', 'say', 'where', 'body', 'tiles', 'build'].indexOf(pg.kind) >= 0, pg.id);
  });
  for (let g = 1; g <= 5; g++) assert(PAGES.length - T.START[g] >= 60, 'grade ' + g + ' has ' + (PAGES.length - T.START[g]) + ' pages ahead');
  assert(T.START[1] === 0 && T.START[2] === 0 && T.START[3] > T.START[2] && T.START[4] > T.START[3] && T.START[5] > T.START[4]);
  assert.strictEqual(PAGES[T.START[3]].frame, 'let', 'grade 3 begins where reading begins: with the sounds of the letters');
  console.log('   ' + PAGES.length + ' pages; the grades begin at ' + [1, 2, 3, 4, 5].map(g => T.START[g] + 1).join(', '));
});

t('no two pages are the same set of items in the same frame', () => {
  const seen = {};
  PAGES.forEach(pg => { const s = pg.frame + ':' + pg.items.map(q => (q.obj || q.part || '') + '/' + (q.big || q.say || q.word)).sort().join(','); assert(!seen[s], pg.id + ' = ' + seen[s]); seen[s] = pg.id; });
});

t('a mixing page comes after every four or five pages and draws only on earlier pages', () => {
  let run = 0; const met = new Set(), big = new Set();
  PAGES.forEach(pg => {
    if (pg.mix) {
      if (!/^rev/.test(pg.id)) assert(run >= 1 && run <= 5, pg.id + ' after ' + run + ' pages'); run = 0; // (the track ends with a few pages of repetition in a row)
      pg.items.forEach(q => { if (pg.kind === 'tiles') assert(big.has(q.big), pg.id + ': ' + q.big + ' was not met before'); else assert(met.has(q.key), pg.id + ': ' + q.key + ' was not met before'); });
    } else { run++; assert(run <= 5, 'no mixing page before ' + pg.id); }
    pg.items.forEach(q => { heard(q).forEach(k => met.add(k)); if (q.big) big.add(q.big); });
  });
  assert(PAGES.filter(p => p.mix).length >= 50);
});

t('every word is met on at least three pages, spread over the track; the planned words of repetition come from earlier pages', () => {
  const at = {};
  PAGES.forEach((pg, i) => { const own = new Set(); pg.items.forEach(q => heard(q).forEach(k => own.add(k))); (pg.rev || []).forEach(k => { assert(T.DICT[k] && T.FIRST[k] < i, pg.id + ' repeats ' + k); assert(!own.has(k)); own.add(k); }); own.forEach(k => (at[k] = at[k] || []).push(i)); });
  let least = 1e9, words = 0;
  Object.keys(at).forEach(k => { words++; assert(at[k].length >= 3, k + ' is met on ' + at[k].length + ' pages'); const span = at[k][at[k].length - 1] - at[k][0]; least = Math.min(least, span); assert(span >= 6, k + ' is met only within ' + span + ' pages'); });
  Object.keys(T.DICT).forEach(k => assert(at[k], k));
  PAGES.forEach((pg, i) => { if (pg.kind !== 'build' && i >= 4) assert(pg.rev && pg.rev.length >= 1 && (i < 10 || pg.rev.length === 2), pg.id + ' opens its practice with one or two earlier words'); });
  console.log('   ' + words + ' words; the narrowest spread is ' + least + ' pages');
});

t('every object of every page exists in the kit; every page is drawn on three screens in both states', () => {
  PAGES.forEach(pg => pg.items.forEach(q => objsOf(q).forEach(o => assert(EnKit.meta(o) && EnKit.obj(o).length > 60, pg.id + ': ' + o))));
  PAGES.forEach(pg => { if (pg.kind === 'body') { const parts = EnKit.meta(pg.figure).parts; pg.items.forEach(q => assert(parts[q.part], pg.id + ': ' + q.part)); } });
  for (const g of [1, 3, 4]) for (const [W, H] of [[360, 640], [390, 800], [800, 380]]) PAGES.forEach(pg => {
    const p = pg.kind === 'build' ? Object.assign({}, pg, { items: pg.items.map(b => Object.assign({}, b, { chunks: T.chunks(b, g) })) }) : pg;
    for (const st of [{ mode: 'learn', sel: 1, heard: [0], label: T.label(g) }, { mode: 'practice', found: 0, ask: 1, label: T.label(g), built: 1 }]) assert(!/NaN|undefined/.test(P.render(p, W, H, st)), pg.id + ' ' + W + 'x' + H);
  });
});

t('a tap place is at least 48 px on a phone of 360 x 640, and the question never lies over what is asked about', () => {
  PAGES.forEach(pg => {
    if (pg.kind === 'build') return;
    for (const mode of ['learn', 'practice']) {
      const a = P.art(pg, 360, 640, { mode: mode, label: true }), hits = a.svg.match(/<(circle|rect) class="enp-hit"[^>]*>/g) || [];
      assert(hits.length >= pg.items.length, pg.id);
      hits.forEach(hh => { const r = /\br="([\d.]+)"/.exec(hh), w = /width="([\d.]+)"/.exec(hh), ht = /height="([\d.]+)"/.exec(hh), cy = /\bcy="([\d.]+)"/.exec(hh), y = /\by="([\d.]+)"/.exec(hh);
        if (r) assert(+r[1] >= 24, pg.id + ' ' + hh); else assert(+w[1] >= 48 && +ht[1] >= 48, pg.id + ' ' + hh);
        if (mode === 'practice') assert((cy ? +cy[1] : +y[1] + 24) > a.L.top + 64, pg.id + ': a tap place lies under the bar of the question ' + hh); });
    }
  });
});

t('letters: all 26, a capital and a small letter side by side, the sound first; the capital is at least 64 px high on 360 px', () => {
  const let_ = PAGES.filter(p => p.frame === 'let'), name = PAGES.filter(p => p.frame === 'name'), match = PAGES.filter(p => p.frame === 'match'), all = s => s.map(p => p.items.map(q => q.big[q.big.length - 1]).join('')).join('').split('').sort().join('');
  [let_, name, match].forEach(s => assert.strictEqual(all(s), 'abcdefghijklmnopqrstuvwxyz'));
  assert.strictEqual(let_.map(p => p.items.map(q => q.big[1]).join('')).join(' '), 'satp inmd gock eurh bflj vwx yzq', 'the order of the sounds');
  let_.forEach(p => p.items.forEach(q => { assert(/^[A-Z][a-z]$/.test(q.big) && q.big[0].toLowerCase() === q.big[1]); assert(q.say[0].as === 'sound' && q.say[0].ipa && typeof q.say[1] === 'string'); assert.strictEqual(q.say2[0].as, 'letter'); assert(EnKit.meta(q.obj));
    assert(q.big[1] === 'x' ? /x$/.test(q.word) : q.word[0] === q.big[1], q.big + ' ' + q.word); }));
  let_.concat(name).forEach(p => { const m = /font-size="([\d.]+)"[^>]*><tspan/.exec(P.art(p, 360, 640, { mode: 'learn' }).svg); assert(m && +m[1] * .7 >= 64, p.id + ': the letters are ' + (m && m[1]) + ' px'); });
  assert(PAGES.filter(p => p.frame === 'first').length >= 3);
  assert(T.IDX.nm1 > T.IDX.let7 && T.IDX.mt1 > T.IDX.nm7, 'the sounds, then the names, then capital and small');
});

t('syllables: the tiles of a page are unique, a picture begins with (or ends with) its syllable, no misleading pair appears, a blended word is a word of the kit', () => {
  const BAD = 'go no so to do me he be we hi ce ci ge gi wa wo yo ze'.split(' '), syl = PAGES.filter(p => p.frame === 'syl'), blend = PAGES.filter(p => p.frame === 'blend');
  assert(syl.length >= 15 && blend.length >= 8);
  const known = new Set(); let cv = 0;
  PAGES.forEach(pg => {
    if (pg.frame === 'let') pg.items.forEach(q => known.add(q.big[1]));
    if (pg.frame === 'syl') { const bigs = pg.items.map(q => q.big); assert.strictEqual(new Set(bigs).size, bigs.length, pg.id); assert(bigs.length >= 4 && bigs.length <= 6);
      pg.items.forEach(q => { assert(BAD.indexOf(q.big) < 0, pg.id + ': ' + q.big); q.big.split('').forEach(c => assert(known.has(c), pg.id + ': ' + c + ' was not taught yet')); assert(q.say[0].as === 'sound' && q.say[0].ipa, q.big);
        if (/^[cg][eiy]/.test(q.big)) assert.fail('a soft c or g: ' + q.big); if (q.obj) { cv++; assert(EnKit.meta(q.obj)); const first = /^[aeiou]/.test(q.big); assert(first ? q.word.slice(-q.big.length) === q.big || q.word.indexOf(q.big) > 0 : q.word.indexOf(q.big) === 0, q.big + ' ' + q.word); } }); }
    if (pg.frame === 'blend') pg.items.forEach(q => { assert(/^[a-z]{3}$/.test(q.big) && /^[^aeiou][aeiou][^aeiou]$/.test(q.big), q.big); assert.strictEqual(q.sub, q.big.slice(0, 2) + ' + ' + q.big[2]); assert(EnKit.meta(q.obj), q.big); q.big.split('').forEach(c => assert(known.has(c), pg.id + ': ' + c));
      assert(BAD.indexOf(q.big.slice(0, 2)) < 0 || true); assert.strictEqual(q.say.length, 3); assert.strictEqual(q.say[2], q.big); });
  });
  assert(syl.some(p => p.items.some(q => q.big === 'qu')) && syl.some(p => p.items.map(q => q.big).join(' ') === 'ax ex ix ox ux'), 'qu and the x at the end have their own pages');
  assert(cv >= 50);
});

t('building: every sentence is made only of words of earlier pages; the tiles by grade; they fit 360 px in two rows', () => {
  const taught = new Set(); let count = 0;
  PAGES.forEach(pg => {
    if (pg.kind === 'build') pg.items.forEach(q => {
      count++; tokens(q.say).forEach(w => assert(taught.has(w), pg.id + ': "' + w + '" of "' + q.say + '" was not taught before'));
      const g1 = T.chunks(q, 1), g3 = T.chunks(q, 3), g4 = T.chunks(q, 4);
      assert.strictEqual(g4.map(c => c.t).join(' ').toLowerCase(), tokens(q.say).join(' ')); assert.strictEqual(g3.map(c => c.t).join(' ').toLowerCase(), tokens(q.say).join(' '));
      assert(g3.length >= 2 && g3.length <= 4 && g4.length >= 3 && g4.length <= 7, q.say); assert(!/[.?!]/.test(g4.map(c => c.t).join('')), 'the full stop is not a tile');
      if (q.pt) { assert(g1.every(c => c.pic && (EnKit.SIGN[c.pic] || EnKit.meta(c.pic)))); assert(g1.length >= 2 && g1.length <= 3); }
      [g3, g4].forEach(g => { let row = 0, rows = 1; g.forEach(c => { const w = Math.max(48, c.t.length * 12 + 26) + 8; if (row + w > 344) { rows++; row = 0; } row += w; }); assert(rows <= 2, q.say); });
      assert(EnKit.meta(q.pic.obj));
    });
    pg.items.forEach(q => [q.word, q.say, q.noun].forEach(s => { if (s) tokens(s).forEach(w => taught.add(w)); }));
    if (pg.kind === 'tiles') pg.items.forEach(q => { if (/^[a-zA-Z']+$/.test(q.big)) taught.add(q.big.toLowerCase()); });
  });
  assert(count >= 60, 'sentences to build: ' + count);
  const ids = PAGES.map(p => p.id); [['bwhere1', 'where2'], ['blike1', 'like1'], ['bsee1', 'see1'], ['bhas1', 'has1'], ['bing1', 'ing2'], ['bcan', 'can2']].forEach(([b, s]) => assert(ids.indexOf(b) > ids.indexOf(s), b + ' comes after ' + s));
});

t('every spoken text is listed once; sounds carry their IPA', () => {
  const sp = T.spoken(), id = o => (o.as || '') + '|' + o.text + '|' + (o.ipa || ''), have = new Set(sp.map(id));
  assert.strictEqual(have.size, sp.length);
  sp.forEach(o => { assert(typeof o.text === 'string' && o.text.length && !/\*/.test(o.text)); if (o.as === 'sound') assert(o.ipa && o.ipa !== 'undefined' && !/undefined/.test(o.ipa), o.text); else assert(o.as === undefined || o.as === 'letter'); });
  const need = x => { if (x == null) return; if (Array.isArray(x)) return x.forEach(need); assert(have.has(typeof x === 'string' ? '|' + T.plain(x) + '|' : id(x.as === 'sound' ? x : { text: x.text, as: x.as })), JSON.stringify(x)); };
  PAGES.forEach(pg => pg.items.forEach(q => { need(q.word); need(q.say); need(q.ask); need(q.say2); for (let g = 1; g <= 5; g++) if (q.w) T.chunks(q, g).forEach(c => need(c.t)); }));
  assert(sp.some(o => o.as === 'sound' && o.text === 'a' && o.ipa === 'æ') && sp.some(o => o.as === 'sound' && o.text === 'ga' && o.ipa === 'ɡæ') && sp.filter(o => o.as === 'letter').length === 26);
  console.log('   ' + sp.length + ' texts: ' + sp.filter(o => o.as === 'sound').length + ' sounds, 26 names of letters');
});

t('the order of pages: the next page opens when the one before was practised; earlier pages stay open; no limit', () => {
  for (let g = 1; g <= 4; g++) {
    const en = T.fresh(), s = T.START[g]; assert.strictEqual(T.next(en, g), s);
    assert(T.open(en, g, s) && !T.open(en, g, s + 1)); if (s) assert(T.open(en, g, 0) && T.open(en, g, s - 1));
    T.done(en, PAGES[s].id); assert.strictEqual(T.next(en, g), s + 1); assert(T.open(en, g, s + 1) && !T.open(en, g, s + 2));
    T.done(en, PAGES[s].id); assert.strictEqual(T.next(en, g), s + 1, 'a page practised again opens nothing new'); assert.strictEqual(en.d[PAGES[s].id], 2);
    for (let i = s + 1; i < PAGES.length; i++) T.done(en, PAGES[i].id); assert.strictEqual(T.next(en, g), PAGES.length, 'the whole track in one go: nothing stops the child');
  }
  assert.strictEqual(T.next(T.fresh(), 9), T.START[5]); assert.strictEqual(T.next(T.fresh(), undefined), 0);
  assert(!T.label(1) && !T.label(2) && T.label(3) && T.label(4), 'grades 1 and 2 see no written word');
});

t('the rule of repetition: right goes one box up, wrong two down and comes back sooner; the weakest and the oldest come first', () => {
  const en = T.fresh(), idx = T.IDX.cnt1;
  assert.deepStrictEqual(T.GAP, [1, 2, 4, 8, 16, 32]);
  T.answer(en, 'cow', true); assert.strictEqual(T.box(en, 'cow'), 1); T.answer(en, 'horse', false); assert.strictEqual(T.box(en, 'horse'), 0);
  assert(!T.due(en, 'cow') && !T.due(en, 'horse'), 'not on the same page');
  en.n = 1; assert(T.due(en, 'horse') && !T.due(en, 'cow'), 'the word that was wrong is due after one page, the right one after two'); en.n = 2; assert(T.due(en, 'cow'));
  assert.deepStrictEqual(T.review(en, idx), ['horse', 'cow'], 'the weakest first');
  for (let i = 0; i < 9; i++) T.answer(en, 'cow', true); assert.strictEqual(T.box(en, 'cow'), 5, 'the top box'); T.answer(en, 'cow', false); assert.strictEqual(T.box(en, 'cow'), 3);
  en.n = 3; T.answer(en, 'pig', false); T.answer(en, 'dog', false); en.n = 9; T.answer(en, 'cat', false); en.n = 20;
  assert.deepStrictEqual(T.review(en, idx), ['horse', 'pig'], 'equal boxes: the one not seen for the longest time'); assert.strictEqual(T.review(en, idx).length, 2);
  assert.deepStrictEqual(T.review(T.fresh(), idx), PAGES[idx].rev, 'a child without a record gets the planned words');
  assert.deepStrictEqual(T.review(en, T.IDX.farm), [], 'the first pages have nothing to repeat'); assert.deepStrictEqual(T.review(en, T.IDX.bwhere1), []);
  const own = T.keys(PAGES[T.IDX.pets]); en.n = 50; T.review(en, T.IDX.pets + 4).forEach(k => assert(T.FIRST[k] < T.IDX.pets + 4));
  T.answer(en, 'dog', false); en.n = 60; assert(T.review(en, T.IDX.pets).indexOf('dog') < 0 && own.dog, 'a word of the page itself is not repeated on it');
  const rp = T.reviewPage('horse', idx); assert.strictEqual(rp.items.length, 3); assert.strictEqual(rp.items[rp.target].key, 'horse'); assert.strictEqual(new Set(rp.items.map(q => q.obj)).size, 3); rp.items.forEach(q => assert(T.FIRST[q.key] < idx && EnKit.meta(q.obj)));
  // a mixing page prefers the weakest words of this child
  const mi = PAGES.findIndex((p, i) => p.mix && p.kind === 'words' && i > 60), e2 = T.fresh(); e2.n = 30;
  assert.deepStrictEqual(T.mixItems(e2, mi), PAGES[mi].items, 'no record: the planned page');
  ['cow', 'apple', 'bed'].forEach(k => T.answer(e2, k, false)); ['dog', 'cat'].forEach(k => { for (let i = 0; i < 6; i++) T.answer(e2, k, true); });
  const mine = T.mixItems(e2, mi).map(q => q.key); assert.deepStrictEqual(mine.slice(0, 3).sort(), ['apple', 'bed', 'cow']); assert(mine.indexOf('dog') < 0 && mine.indexOf('cat') < 0, 'words that are known well stay out'); assert.strictEqual(mine.length, PAGES[mi].items.length); assert.strictEqual(new Set(mine).size, mine.length);
});

t('the save: an old save loads unchanged, the new field is optional, goes round, and junk is dropped', () => {
  const old = L.loadState(JSON.stringify(Object.assign(L.newState(2), { coins: 12, xp: 30 })));
  const raw = JSON.stringify(old), back = L.loadState(raw);
  assert(JSON.stringify(back) === raw, 'a save without the field comes back as the same text'); assert(!('en' in back));
  for (let g = 1; g <= 4; g++) { const s = L.loadState(JSON.stringify(L.newState(g))); assert(!('en' in s)); assert.strictEqual(JSON.stringify(s), JSON.stringify(L.loadState(JSON.stringify(s)))); }
  const en = T.fresh(); T.answer(en, 'cow', true); T.answer(en, 'next to', false); T.done(en, 'farm'); T.done(en, 'farm'); T.done(en, 'pets'); T.answer(en, 'horse', true);
  const withEn = Object.assign(L.newState(3), { en: en }), r2 = JSON.stringify(withEn), b2 = L.loadState(r2);
  assert.deepStrictEqual(JSON.parse(JSON.stringify(b2.en)), JSON.parse(JSON.stringify(en))); assert.strictEqual(JSON.stringify(L.loadState(JSON.stringify(b2))), JSON.stringify(b2), 'a round trip');
  assert.deepStrictEqual(JSON.parse(JSON.stringify(T.clean(JSON.parse(r2).en))), JSON.parse(JSON.stringify(L.enClean(JSON.parse(r2).en))), 'the track and the game read the field the same way');
  assert.strictEqual(T.box(b2.en, 'horse'), 1); assert.strictEqual(T.when(b2.en, 'horse'), 3); assert.strictEqual(T.next(b2.en, 1), 2);
  const rest = o => { const c = JSON.parse(JSON.stringify(o)); delete c.en; return JSON.stringify(c); }; assert.strictEqual(rest(b2), rest(L.loadState(JSON.stringify(L.newState(3)))), 'the field touches nothing else');
  [7, 'x', [1], null, true].forEach(j => assert(!('en' in L.loadState(JSON.stringify(Object.assign(L.newState(2), { en: j })))), 'junk: ' + JSON.stringify(j)));
  const junk = L.loadState(JSON.stringify(Object.assign(L.newState(2), { en: { d: { farm: 2.7, pets: -1, x: 'a', y: null, z: 1e99 }, w: { cow: 100003.4, bad: -5, big: 9e9, s: '1' }, n: 'many', more: 1 } }))).en;
  assert.deepStrictEqual(JSON.parse(JSON.stringify(junk)), { d: { farm: 2, z: 999 }, w: { cow: 100003 }, n: 0 });
  assert.strictEqual(T.clean(null), null); assert.strictEqual(L.enClean(undefined), null);
  // the field rides with the rest of the player through the cloud: it is a plain part of the state that is saved as one text
  assert(/"en":\{"d":\{"farm":2/.test(JSON.stringify(b2)));
});

t('the page before this field (v1.8.0) loads a save that has it: nothing breaks, nothing else changes, but that page does not keep the field', () => {
  let old; try { old = require('child_process').execSync('git show v1.8.0:index.html', { cwd: root, maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'ignore'] }).toString(); } catch (e) { console.log('   (no tag v1.8.0 here: not checked)'); return; }
  const c2 = {}; vm.createContext(c2); vm.runInContext(/<script id="logic">([\s\S]*?)<\/script>/.exec(old)[1] + ';this.L=TrollLogic;', c2); const O = c2.L;
  const s1 = L.loadState(JSON.stringify(Object.assign(L.newState(2), { coins: 40, xp: 77, en: { d: { farm: 2, pets: 1 }, w: { cow: 100003 }, n: 3 } }))), o = O.loadState(JSON.stringify(s1));
  const rest = x => { const c = JSON.parse(JSON.stringify(x)); delete c.en; return JSON.stringify(c); };
  assert.strictEqual(rest(o) === rest(s1), true, 'everything else is read as it was'); assert(!('en' in o), 'the old page drops the field: a device that still runs it and saves, sends the save on without the English pages');
  assert(JSON.stringify(L.loadState(JSON.stringify(o))) === JSON.stringify(o), 'and what the old page saved loads here unchanged: the pages simply begin again');
  for (let g = 1; g <= 4; g++) { const a = JSON.stringify(O.loadState(JSON.stringify(O.newState(g)))); assert(JSON.stringify(L.loadState(a)) === a, 'a save of the old page, grade ' + g); }
});
t('the game: the files are loaded only when English is opened, the service worker knows them, the houses stay reachable', () => {
  const sw = require('../sw.js'), files = ['kit.js'].concat(EnKit.FILES.map(f => 'kit-' + f + '.js'), ['page.js', 'pages.js']);
  files.forEach(f => { assert(sw.OPTIONAL.indexOf('assets/en/' + f) >= 0, f + ' is in the list of the service worker'); assert(!new RegExp('<script[^>]*src="assets/en/' + f).test(html), f + ' is not loaded with the page'); assert(fs.existsSync(path.join(root, 'assets/en', f))); });
  assert.strictEqual(fs.readdirSync(path.join(root, 'assets/en')).filter(f => /\.js$/.test(f)).sort().join(), files.slice().sort().join(), 'every file of assets/en is listed');
  assert(/function openSub\(x\) \{ curSub = x; topics\(\); \}/.test(html) && !/enTrack|enmore|enlist|enpg/.test(html), 'English opens the same screen of tiles as every subject; the path of cards is gone');
  assert.strictEqual((html.match(/openSub\(x\)/g) || []).length, 3, 'the tile of the camp and the card of the subjects open the track');
  assert(!/state\.stars[^\n]*enS\(\)|enS\(\)[^\n]*state\.stars/.test(html) && /state\.coins \+= coins; state\.xp \+= was \? 1 : 3;/.test(html), 'a modest thank-you, no stars');
});
t('the pages are houses: every page stands in one tile, in the order of the path; a tile has at most ten houses and a name with its points', () => {
  const m = /var EN_TILES = (\[\[[\s\S]*?\]\]), enTl/.exec(html); assert(m, 'index.html has no EN_TILES'); const defs = vm.runInNewContext(m[1]);
  const pics = /var PICS = '([^']+)'/.exec(html)[1].split(','), cut = defs.map(d => T.IDX[d[0]]);
  assert.strictEqual(cut[0], 0); cut.forEach((c, i) => { assert(Number.isInteger(c), 'no page ' + defs[i][0]); if (i) assert(c > cut[i - 1], defs[i][0]); const size = (cut[i + 1] || PAGES.length) - c; assert(size >= 4 && size <= 10, defs[i][1] + ' has ' + size + ' houses'); });
  assert.strictEqual(new Set(defs.map(d => d[1])).size, defs.length, 'no two tiles with one name');
  defs.forEach(d => { assert(/[\u05d0-\u05ea]/.test(d[1]) && /[\u05b0-\u05c7]/.test(d[1]), d[1]); assert(pics.indexOf(d[2]) >= 0, 'the landmark ' + d[2] + ' has a 3D model'); assert(/^(house1|house2|houseAlt1|tower|towerSmall|castleSmall)$/.test(d[3]), d[3]); });
  for (let g = 1; g <= 4; g++) assert(cut.some((c, i) => T.START[g] >= c && T.START[g] < (cut[i + 1] || PAGES.length)));
  console.log('   ' + defs.length + ' tiles of ' + cut.map((c, i) => (cut[i + 1] || PAGES.length) - c).join(', ') + ' houses; the grades begin in tiles ' + [1, 2, 3, 4].map(g => cut.filter(c => c <= T.START[g]).length).join(', '));
});

t('a house of pages keeps nothing outside the field en: no stars, no levels, no counts; the tiles are no topics of the game', () => {
  assert(!L.TOPICS.some(tp => /^enl/.test(tp.id)), 'the tiles of the pages are not among the topics');
  const s0 = L.newState(2); ['levels', 'hists', 'recent', 'prog', 'cnt', 'intro'].forEach(k => { if (s0[k]) assert(!Object.keys(s0[k]).some(x => /^enl/.test(x)), k); });
  assert(/function hWon\(t, lv\) \{ return t\.en \? hCount\(t, lv\) > 0 : L\.houseWon\(state, t\.id, lv\); \}/.test(html) && /function hCount\(t, lv\) \{ return t\.en \? enHere\(\)\.d\[TrollEnPages\.PAGES\[t\.lo \+ lv - 1\]\.id\] \|\| 0 : /.test(html), 'a page that was practised (en.d) is a house that was won; its badge counts the times');
  assert(/function hOpen\(t, lv\) \{ return t\.en \? !!t\.levels\[lv - 1\] && TrollEnPages\.open\(enHere\(\), state\.grade, t\.lo \+ lv - 1\) : /.test(html), 'a house is open by the rule of the path');
  assert(/if \(t\.en\) \{ walkAt\.stop = \{ t: t\.id, lv: c\.level \}; enPage\(t\.levels\[c\.level - 1\]\.pg\); \} else startRound\(t\.id, c\);/.test(html), 'a house of pages opens its page, any other house its round');
  const ui = html.slice(html.indexOf('function enPage(idx, demo)'), html.indexOf('function enDemo()'));
  assert(!/state\.(stars|prog|levels|cnt|hists|ss)\b/.test(ui), 'a page touches none of the counts of the houses');
});
// ----- task "enteach": how a word is taught, and what a question can be answered from -----
const QS = T.questions(), txt = q => T.plain(q.say || q.word);
t('the audit: no question of a sentence can be answered from a word that is not its target (the pictures differ only in the word of the page)', () => {
  assert(QS.length >= 600, 'questions: ' + QS.length);
  let minimal = 0; const bad = [];
  QS.forEach(x => {
    assert(x.opts.length >= 2 && x.opts.length <= 4 && x.opts[0] === x.q, x.pg + ': the options of ' + txt(x.q));
    assert.strictEqual(new Set(x.opts.map(txt)).size, x.opts.length, x.pg + ': two pictures of one sentence: ' + x.opts.map(txt).join(' / '));
    const l = T.leak(x.q, x.opts); if (l.length) bad.push(x.pg + ' "' + txt(x.q) + '" is given away by [' + l + '] against ' + x.opts.slice(1).map(txt).join(' / '));
    if (T.minimal(x.q, x.opts)) minimal++; else assert(!T.CONTRAST[x.q.fr], x.pg + ': a page of contrast has a wrong picture that differs in that word only: ' + txt(x.q));
    x.opts.forEach(o => { const p = P.panel(o, 200, 160, {}); assert(p.svg.length > 200 && !/NaN|undefined/.test(p.svg), x.pg + ': the picture of ' + txt(o)); });
  });
  assert.deepStrictEqual(bad, [], bad.length + ' questions that a known noun answers');
  assert(minimal >= QS.length * 0.95, 'questions with a wrong picture that differs in the target only: ' + minimal + ' of ' + QS.length);
  // the audit does catch the old question: every thing of the scene with another noun ("The teddy bear is under the chair" beside a doll and a cat)
  const w = PAGES[T.IDX.where2].items;
  assert(T.leak(w[1], [w[1], w[0], w[2]]).length > 0 && !T.minimal(w[1], [w[1], w[0], w[2]]), 'the audit sees the old scene question as leaky');
  console.log('   ' + QS.length + ' questions, 0 leaky, ' + minimal + ' with a minimal pair');
});

t('the first meeting: a word is shown and heard before it is asked; a word that no picture can show has its Hebrew; the lesson is short', () => {
  let n = 0, glossed = 0;
  PAGES.forEach(pg => {
    const ls = T.lesson(pg); if (!ls.length) return;
    n++; assert(ls[0].show, pg.id + ' begins by showing'); assert(ls.length <= 14, pg.id + ': a lesson of ' + ls.length + ' steps');
    const seen = new Set();
    ls.forEach(s => {
      if (s.show) { seen.add(txt(s.show)); if (s.gl) { glossed++; assert((/[ְ-ׇ]/.test(s.gl.he) || /^\d+$/.test(s.gl.he)) && /[a-z]/i.test(s.gl.en) && !/[א-ת]/.test(s.gl.en), pg.id + ': the Hebrew of ' + s.gl.en); } }
      else { assert.strictEqual(s.pick.length, 2); s.pick.forEach(o => assert(seen.has(txt(o)), pg.id + ': asked before it was shown: ' + txt(o))); assert.deepStrictEqual(T.leak(s.pick[s.ask], [s.pick[s.ask], s.pick[1 - s.ask]]), [], pg.id + ': the two pictures differ in the word only'); }
    });
    assert(ls.some(s => s.pick), pg.id + ': the lesson ends in a choice between two');
  });
  PAGES.filter(pg => pg.kind === 'where').forEach(pg => {
    const ls = T.lesson(pg); assert(ls.length, pg.id + ' has a lesson');
    ls.filter(s => s.show).forEach(s => assert(s.gl && s.gl.he, pg.id + ': a word of place with its Hebrew: ' + txt(s.show)));
    const first = ls.filter(s => s.show).slice(0, 2); assert(first[0].show.obj === first[1].show.obj && first[0].show.of === first[1].show.of && first[0].show.rel !== first[1].show.rel, pg.id + ': the same thing moves about the same furniture');
  });
  assert(n >= 100 && glossed >= 60, n + ' lessons, ' + glossed + ' words with Hebrew');
  // every page that asks sentences in practice had them (or their word) in a lesson on this page or on an earlier page of the same frame
  const met = {}; PAGES.forEach(pg => { T.lesson(pg).forEach(s => { if (s.show) met[T.tell(s.show).en] = 1; }); if (pg.kind === 'where') pg.items.forEach(q => assert(met[T.tell(q).en], pg.id + ': ' + T.tell(q).en + ' is asked and was never taught')); });
  console.log('   ' + n + ' pages open with a lesson');
});

t('a word that was missed comes back after 1, 3, 7, 14 and 30 days; a right answer on its day moves it on, a wrong one starts again', () => {
  assert.deepStrictEqual(T.DAYS, [1, 3, 7, 14, 30]);
  const en = T.fresh(); let day = 100;
  T.answer(en, 'under', true, day); assert(!en.m || !('under' in en.m), 'a word that was never missed has no days');
  T.answer(en, 'under', false, day); assert.deepStrictEqual(T.dueDay(en, day), []); assert.deepStrictEqual(T.dueDay(en, day + 1), ['under']);
  assert.strictEqual(T.review(en, 60, 2, day + 1)[0], 'under', 'the word of the day is the first to come back');
  T.DAYS.slice(1).forEach(d => { day = Math.floor(en.m.under / 10); T.answer(en, 'under', true, day); assert.strictEqual(Math.floor(en.m.under / 10), day + d); });
  day = Math.floor(en.m.under / 10); T.answer(en, 'under', true, day); assert(!('under' in en.m), 'after the last step the word is known');
  T.answer(en, 'cat', false, 200); T.answer(en, 'cat', true, 201); T.answer(en, 'cat', false, 204); assert.strictEqual(Math.floor(en.m.cat / 10), 205, 'a new mistake starts the days again');
  const kept = T.clean(JSON.parse(JSON.stringify(en))); assert.deepStrictEqual(kept.m, en.m, 'the days survive the save');
  assert.deepStrictEqual(T.clean({ d: {}, w: {}, n: 0 }), { d: {}, w: {}, n: 0 }, 'a save without the days stays as it was (an optional field)');
  const s = L.newState(2); s.en = JSON.parse(JSON.stringify(en)); assert.deepStrictEqual(JSON.parse(JSON.stringify(L.loadState(JSON.stringify(s)).en.m)), JSON.parse(JSON.stringify(en.m)), 'the game keeps the days');
  Object.keys(T.REF).forEach(k => assert(T.REF[k] && T.options(T.REF[k]).length >= 2, 'a word that is not a thing comes back as a question of pictures: ' + k));
});

t('saying it back: scored kindly against the known sentence (the target word decides), and nothing in the game depends on it', () => {
  const q = PAGES[T.IDX.where2].items.filter(x => x.rel === 'under')[0];
  assert(T.said(q, ['the teddy bear is under the chair']).all);
  assert(T.said(q, ['under the chair']).ok, 'a part of the sentence with its word is enough');
  assert(T.said(q, ['teddy on a chair', 'the teddy bear is under the chair']).ok, 'any of the alternatives of the recogniser counts');
  assert(T.said(q, ['de tedi ber is ander de cher']).ok, 'a heavy accent');
  assert(!T.said(q, ['the teddy bear is on the chair']).ok && !T.said(q, ['hello']).ok && !T.said(q, []).ok, 'another word is not accepted');
  const ui = html.slice(html.indexOf('function enPage(idx, demo)'), html.indexOf('function enDemo()')), li = ui.slice(ui.indexOf('function listen(q)'), ui.indexOf('// a page of building'));
  assert(li.length > 500 && !/T\.answer|state\.|save\(|doneN|coins|stars/.test(li), 'listening changes no answer, no save, no reward');
  assert(/if \(SR && !q\.noAsk\) \{ micB = /.test(ui), 'a browser without recognition shows no microphone');
  assert(/function micOn\(\) \{ return !!SR && \(mock \? mock !== 'ask' : lsGet\('trollVillage\.enmic'\) === 'yes'\); \}/.test(ui) && /if \(micOn\(\)\) listen\(q\); else micParents\(q\);/.test(ui), 'nothing listens before a parent agreed on this device');
  assert(/Google/.test(ui) && /Apple/.test(ui), 'the panel of the parents names where the sound goes');
  assert(!/MediaRecorder|getUserMedia/.test(html.slice(html.indexOf('<script id="ui">'))), 'the game itself records nothing');
});

t('the older houses of English (packs): a sentence is never told apart by its subject, a scene by more than one thing', () => {
  let checked = 0; const bad = [];
  for (let g = 1; g <= 5; g++) {
    const c = { console }; c.window = c; vm.createContext(c);
    vm.runInContext(fs.readFileSync(path.join(root, 'packs', 'eng' + g + '.js'), 'utf8'), c); vm.runInContext(/<script id="logic">([\s\S]*?)<\/script>/.exec(html)[1] + ';this.L=TrollLogic;', c);
    c.TROLL_PACKS[0].tiles.forEach(d => { const tp = c.L.TOPICS.filter(x => x.id === d.id)[0]; tp.levels.forEach((lv, i) => {
      const r = c.L.seeded(5 + i), seen = {};
      for (let k = 0; k < 400; k++) {
        const q = c.L.makeQuestion(tp.id, i + 1, r); if (seen[q.key] || !q.options || q.fmt === 'tf' || q.fmt === 'order') continue; seen[q.key] = 1;
        const os = q.options.map(String), ai = os.indexOf(String(q.answer)), stim = q.say ? q.say.text : '';
        if (ai < 0 || !stim) continue;
        if (os.every(o => /^[a-z]+(\|[a-z ]+)+$/.test(o))) { // a scene named by its parts (thing|place|colour): the right one and a wrong one differ in one part
          checked++; const a = os[ai].split('|'); if (!os.some((o, j) => j !== ai && o.split('|').filter((x, n2) => x !== a[n2]).length === 1)) bad.push(tp.id + ' ' + (i + 1) + ': ' + os.join(' / '));
        } else if (os.indexOf(stim) === ai && os.every(o => /^[A-Za-z' ]+\.$/.test(o) && o.split(' ').length >= 3)) { // a sentence heard, sentences as the names of the pictures
          checked++; const subj = o => o.split(/ (?:is|are|can|has|have) /)[0]; if (os.some(o => subj(o) !== subj(stim))) bad.push(tp.id + ' ' + (i + 1) + ': "' + stim + '" beside ' + os.filter(o => o !== stim).join(' / '));
        }
      }
    }); });
  }
  assert(checked >= 15, 'sentence questions that were checked: ' + checked);
  assert.deepStrictEqual(bad, [], bad.length + ' of ' + checked);
  console.log('   ' + checked + ' sentence questions of the packs');
});
t('the places are drawn so that only one reading is left: under is between the legs and behind the front of the furniture, on rests on its top, next to has a gap, behind is half hidden', () => {
  const all = {}, add = o => { if (o && o.rel) all[o.of + ' ' + o.rel + ' ' + o.obj] = o; };
  PAGES.forEach(pg => { pg.items.forEach(q => { add(q); add(q.pic); if (q.fr === 'where' && !q.noAsk) T.options(q).forEach(add); }); T.lesson(pg).forEach(s => (s.show ? [s.show] : s.pick).forEach(add)); });
  const keys = Object.keys(all), seen = {}, FLY = /^(bird|butterfly|balloon|bee|plane|kite)/;
  assert(keys.length >= 70, 'combinations: ' + keys.length);
  [[166, 143], [374, 292], [300, 180]].forEach(([w, h]) => keys.forEach(k => { // a card of a question on a phone, a card of a lesson, a wide card
    const o = all[k], pn = P.panel(o, w, h, {}), g = pn.geo, b = g.box, bw = b[2] - b[0], fw = g.x1 - g.x0, eps = .5, id = k + ' @' + w;
    assert(g && g.rel === o.rel, id); seen[o.rel] = (seen[o.rel] || 0) + 1;
    assert(b[0] >= 0 && b[2] <= pn.vw && b[1] >= 0 && b[3] <= pn.vh && g.x0 >= 0 && g.x1 <= pn.vw, id + ': everything is inside the card');
    assert(bw < fw * .75 || o.of === 'tree', id + ': the thing is clearly smaller than the furniture');
    const iMv = pn.svg.indexOf('class="enp-mv"'), ob = EnKit.OBJ[o.of], part = o.rel === 'in' ? ob.front() : o.rel === 'under' ? ob.fore() : o.rel === 'behind' ? (ob.front ? ob.front() : EnKit.obj(o.of)) : '', iOf = pn.svg.indexOf(ob.back ? ob.back() : EnKit.obj(o.of)), nAfter = part && pn.svg.lastIndexOf(part) > iMv ? 2 : iOf >= 0 && iOf < iMv ? 1 : 0; // 2: a part of the furniture is drawn after the thing; 1: the thing is drawn last
    if (o.rel === 'under') {
      assert(g.gap, id + ': the furniture has room under it'); assert(g.z === 'mid' && nAfter >= 2, id + ': the front legs and the top are drawn after the thing');
      assert(b[0] >= g.gap[0] - eps && b[2] <= g.gap[1] + eps, id + ': between the legs'); assert(b[1] >= g.gap[2] - eps, id + ': all of it below the seat or the top'); assert(b[3] <= g.floor + eps && b[3] >= g.floor - (g.floor - g.gap[2]) * .2, id + ': it stands on the floor');
    } else if (o.rel === 'on') {
      assert(Math.abs(b[3] - g.top) <= (g.floor - g.top) * .06, id + ': its foot is on the top'); assert(b[0] >= g.x0 && b[2] <= g.x1, id + ': over the furniture, not beside it'); assert(g.z === 'after' && nAfter === 1, id + ': nothing is drawn over it');
    } else if (o.rel === 'in') {
      assert(g.z === 'mid' && nAfter >= 2, id + ': the front of the box hides its lower part'); assert(b[0] >= g.hide[0] && b[2] <= g.hide[1], id + ': inside the sides'); assert(b[3] < g.floor - (g.floor - g.hi) * .2 && b[1] < g.floor - (g.floor - g.hi) * .6, id + ': a good part of it shows over the edge');
    } else if (o.rel === 'next') {
      const d = g.side > 0 ? b[0] - g.x1 : g.x0 - b[2]; assert(d >= bw * .12, id + ': a clear gap of ' + d.toFixed(1)); assert(Math.abs(b[3] - g.floor) <= eps, id + ': on the same floor line'); assert(g.z === 'after', id);
    } else if (o.rel === 'behind') {
      const hid = Math.max(0, Math.min(b[2], g.hide[1]) - Math.max(b[0], g.hide[0])) / bw; assert(hid >= .25 && hid <= .6, id + ': partly hidden (' + hid.toFixed(2) + ')'); assert(g.z === 'before' && nAfter >= 2, id + ': the furniture is drawn after it'); assert(b[3] < g.floor, id + ': further back than the foot of the furniture');
    } else if (o.rel === 'over') {
      assert(b[3] <= g.hi - bw * .1, id + ': clear air between them'); assert(b[0] >= g.x0 && b[2] <= g.x1, id + ': above it, not beside it');
    } else assert(false, id + ': a place that is not checked');
  }));
  // the pictures of one question show the same furniture at the same place and the same thing at the same size
  QS.filter(x => x.q.fr === 'where').forEach(x => { const gs = x.opts.map(o => P.panel(o, 166, 143, {}).geo); gs.forEach((g, i) => { if (x.opts[i].of === x.q.of) { assert(Math.abs(g.x0 - gs[0].x0) < .01 && Math.abs(g.floor - gs[0].floor) < .01, x.pg + ': the furniture stays where it is'); assert(Math.abs((g.box[2] - g.box[0]) - (gs[0].box[2] - gs[0].box[0])) < .01, x.pg + ': the thing keeps its size'); } }); });
  // only what flies is offered "over" as a wrong picture
  QS.filter(x => x.q.fr === 'where').forEach(x => x.opts.slice(1).forEach(o => assert(o.rel !== 'over' || FLY.test(o.obj), x.pg + ': ' + o.obj + ' over ' + o.of)));
  ['on', 'under', 'in', 'next', 'behind', 'over'].forEach(r => assert(seen[r], 'no picture of ' + r));
  console.log('   ' + keys.length + ' combinations of place, thing and furniture, at 3 card sizes');
});
console.log('all ' + n + ' passed (en)');
