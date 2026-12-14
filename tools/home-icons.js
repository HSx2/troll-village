// node tools/home-icons.js [id ...] : task "houses". Renders the picture of every home of the troll (assets/home/<id>.png, 256x256, transparent) from its 3D
// model, through tools/homes-gallery.html#icon=<id> and tools/shoot3d.js (software WebGL). One browser at a time. With ids: only those homes.
// A picture that comes out empty (the page was not drawn yet) is taken again with a longer wait.
const { execFileSync } = require('child_process'), fs = require('fs'), path = require('path'), root = path.resolve(__dirname, '..');
const all = ['tent', 'hut', 'wood', 'stone', 'stone2', 'castle', 'palace', 'ship'], ids = process.argv.slice(2).filter(x => all.includes(x));
fs.mkdirSync(path.join(root, 'assets/home'), { recursive: true });
for (const id of ids.length ? ids : all) {
  let buf = null;
  for (const wait of ['2500', '6000', '12000']) {
    const out = execFileSync('node', [path.join(root, 'tools/shoot3d.js'), '-', '256x256', 'icon=' + id, wait, "document.title==='ready'?document.querySelector('canvas').toDataURL('image/png'):''"], { cwd: root, env: Object.assign({}, process.env, { PAGE: 'tools/homes-gallery.html' }), maxBuffer: 1e8 }).toString();
    const m = /js "data:image\/png;base64,([^"]+)"/.exec(out); buf = m ? Buffer.from(m[1], 'base64') : null;
    if (buf && buf.length > 8000) break;
    console.log('again', id, buf ? buf.length : out.slice(0, 120)); buf = null;
  }
  if (!buf) { console.log('FAIL', id); process.exit(1); }
  fs.writeFileSync(path.join(root, 'assets/home', id + '.png'), buf); console.log(id, buf.length);
}
