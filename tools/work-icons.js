// node tools/work-icons.js : task "hub". The pictures of the workplaces of the village for the flat land of the home screen (assets/work/<name>.png, 256x256,
// transparent), drawn from their 3D models by the village itself (the picture of a card of a workplace: picture({ work: i }) in assets/map3d/village3d.js),
// through tools/shoot3d.js (software WebGL). One browser at a time.
const { execFileSync } = require('child_process'), fs = require('fs'), path = require('path'), root = path.resolve(__dirname, '..');
const js = "(function(){var v=window.__v3;if(!v||!v.picture)return '';var o={};TrollVillage3D.WORK.forEach(function(k,i){o[k]=v.picture({work:i})});return JSON.stringify(o)})()";
const out = execFileSync('node', [path.join(root, 'tools/shoot3d.js'), '-', '800x600', 'demo&s=village&vn=40&vh=mid&gl=1&m3soft=1', '9000', js], { cwd: root, maxBuffer: 3e8 }).toString();
const m = /js "(.*)"\r?\n/.exec(out); if (!m) { console.log('FAIL', out.slice(0, 300)); process.exit(1); }
const all = JSON.parse(JSON.parse('"' + m[1] + '"')); fs.mkdirSync(path.join(root, 'assets/work'), { recursive: true });
Object.keys(all).forEach(k => { const b = Buffer.from(all[k].split(',')[1] || '', 'base64'); if (b.length < 3000) { console.log('FAIL', k, b.length); process.exitCode = 1; return; } fs.writeFileSync(path.join(root, 'assets/work', k + '.png'), b); console.log(k, b.length); });
