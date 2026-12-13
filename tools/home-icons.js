// node tools/home-icons.js : task "houses". Renders the picture of every home of the troll (assets/home/<id>.png, 256x256, transparent) from its 3D model,
// through tools/homes-gallery.html#icon=<id> and tools/shoot3d.js (software WebGL). One browser at a time.
const { execFileSync } = require('child_process'), fs = require('fs'), path = require('path'), root = path.resolve(__dirname, '..');
const ids = ['tent', 'hut', 'wood', 'stone', 'stone2', 'castle', 'palace', 'ship'];
fs.mkdirSync(path.join(root, 'assets/home'), { recursive: true });
for (const id of ids) {
  const out = execFileSync('node', [path.join(root, 'tools/shoot3d.js'), '-', '256x256', 'icon=' + id, '2500', "document.querySelector('canvas').toDataURL('image/png')"], { cwd: root, env: Object.assign({}, process.env, { PAGE: 'tools/homes-gallery.html' }), maxBuffer: 1e8 }).toString();
  const m = /js "data:image\/png;base64,([^"]+)"/.exec(out); if (!m) { console.log('FAIL', id, out.slice(0, 200)); process.exit(1); }
  fs.writeFileSync(path.join(root, 'assets/home', id + '.png'), Buffer.from(m[1], 'base64')); console.log(id, Buffer.from(m[1], 'base64').length);
}
