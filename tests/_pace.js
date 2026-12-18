// Builds the table PACE of index.html (task "selftest") from docs/research/pacing/*.json: by the end of which month every house is taught.
// Usage: node tests/_pace.js          The files are local (docs/ is not in git); the table in index.html is what the game uses.
const fs = require('fs'), vm = require('vm'), path = require('path'), root = path.join(__dirname, '..'), file = path.join(root, 'index.html'), dir = path.join(root, 'docs/research/pacing');
let html = fs.readFileSync(file, 'utf8');
const ctx = { console }; ctx.window = ctx; ctx.TROLL_PACKS = []; vm.createContext(ctx);
for (const f of fs.readdirSync(path.join(root, 'packs')).filter(x => /\.js$/.test(x)).sort()) vm.runInContext(fs.readFileSync(path.join(root, 'packs', f), 'utf8'), ctx);
vm.runInContext(/<script id="logic">([\s\S]*?)<\/script>/.exec(html)[1] + ';this.L=TrollLogic;', ctx);
const rows = {}, bad = [], src = {};
for (const f of fs.readdirSync(dir).filter(x => /\.json$/.test(x))) for (const r of JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'))) {
  const m = r.from === 'prev' ? 8 : r.from === 'never' ? 0 : +r.from;
  if (![0, 1, 2, 3, 4, 5, 6, 8, 9, 10, 11, 12].includes(m)) bad.push('month ' + JSON.stringify(r));
  if (rows[r.tile + ':' + r.house] != null) bad.push('twice ' + r.tile + ' ' + r.house);
  rows[r.tile + ':' + r.house] = m; src[r.source] = (src[r.source] || 0) + 1;
}
const out = [];
for (const t of ctx.L.TOPICS) { if (t.g > 4 || t.sub === 'gift') continue;
  const a = t.levels.map((d, i) => { const k = t.id + ':' + (i + 1), m = rows[k]; if (m == null) { bad.push('missing ' + k); return 0; } delete rows[k]; return m; });
  out.push(t.id + ': [' + a + ']'); }
Object.keys(rows).forEach(k => bad.push('no such house ' + k));
if (bad.length) { console.log('PACE FAIL ' + bad.length + '\n' + bad.join('\n')); process.exit(1); }
html = html.replace(/\/\*PACE-BEGIN\*\/[\s\S]*?\/\*PACE-END\*\//, () => '/*PACE-BEGIN*/ ' + out.join(', ') + ' /*PACE-END*/');
fs.writeFileSync(file, html); console.log('PACE OK ' + out.length + ' tiles', src);
