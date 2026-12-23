// node tests/fit3d.js [WxH ...] : task "hub". The layout check of the screens that need the real 3D picture (the &gl=1 screens of tests/fit.html whose name
// has "hub=1"), each opened alone in a headless Edge with software WebGL (tools/shoot3d.js; tests/fit.html runs without WebGL, where those screens are the flat
// land). A screen whose 3D picture did not come up is a failure here. One browser at a time. Prints FIT3D OK n / FIT3D FAIL ...
const { execFileSync } = require('child_process'), fs = require('fs'), path = require('path'), root = path.resolve(__dirname, '..');
const src = fs.readFileSync(path.join(root, 'tests/fit.html'), 'utf8'), screens = [];
src.replace(/'([^'\n]*hub=1[^'\n]*&gl=1[^'\n]*)'/g, (m, s) => { screens.push(s); return m; });
const sizes = process.argv.slice(2).filter(a => /^\d+x\d+$/.test(a)), fails = []; let n = 0;
for (const size of sizes.length ? sizes : ['360x640', '800x380', '1366x650']) for (const sc of screens) {
  let r = null;
  for (const wait of ['16000', '30000']) { // (a slow start is tried once more, with a longer wait)
    const out = execFileSync('sh', ['tools/edge-slot.sh', 'node', 'tools/shoot3d.js', '-', size, 'demo&fit&s=' + sc + '&m3soft=1', wait, 'JSON.stringify(window.__tv&&__tv.fit||null)'], { cwd: root, maxBuffer: 1e8 }).toString();
    const m = /js "(.*)"\r?\n/.exec(out); try { r = m ? JSON.parse(JSON.parse('"' + m[1] + '"')) : null; } catch (e) { r = null; }
    if (r && r.v3) break;
  }
  n++; const bad = !r || !r.v3 || r.oh > 1 || r.ow > 1 || r.off > 0 || r.nav < 1 || r.ovf > 1;
  console.log((bad ? 'FAIL ' : 'ok   ') + size + ' ' + sc + (r ? (r.v3 ? '' : ' (no 3D picture)') + (r.why ? ' why=' + r.why : '') + (bad ? ' oh=' + r.oh + ' ow=' + r.ow + ' off=' + r.off : '') : ' (no report)'));
  if (bad) fails.push(size + ' ' + sc + (r ? ' ' + (r.why || (r.v3 ? '' : 'no 3D picture')) : ' no report'));
}
console.log('FIT3D ' + (fails.length ? 'FAIL ' + fails.join(' | ') : 'OK ' + n));
process.exit(fails.length ? 1 : 0);
