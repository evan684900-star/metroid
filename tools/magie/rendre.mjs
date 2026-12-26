// Rend des effets d'Effekseer image par image (voir assets/art/CREDITS.md), pour pixels.py.
//   node tools/magie/rendre.mjs <dossier de EffekseerForWebGL> <dossier de sortie>
import { createRequire } from 'node:module';
import http from 'node:http';
import path from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';

const { chromium } = createRequire('/tmp/')('playwright');
const [, , source, target] = process.argv, root = path.resolve(source), R = '/tests/Resources/', SIDE = 384;
// nom, fichier, largeur vue (unités du moteur), caméra, point visé, première image, nombre, pas (en 60es de seconde)
const JOBS = [
  ['sceau', `${R}ToonHit.efkefc`, 10.4, [0, 0, 20], 0, 7, 16, 2.6],
  ['colonne', `${R}Light.efkefc`, 12, [0, 4, 20], 3.6, 16, 18, 9],
  ['gerbe', `${R}ToonWater.efkefc`, 13, [0, 4, 20], 4, 2, 18, 8],
  ['etoile', `${R}Cure1.efkefc`, 7, [0, 0, 20], 0, 1, 18, 3.4],
  ['anneau', `${R}Arrow1.efkefc`, 6, [0, 0, 20], 0, 0, 14, 2],
];

const types = { '.wasm': 'application/wasm', '.js': 'text/javascript' };
const server = http.createServer(async (q, r) => {
  const url = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  if (url === '/') { r.writeHead(200, { 'content-type': 'text/html' }); r.end(`<canvas id=c width=${SIDE} height=${SIDE}></canvas><script src="/docs/effekseer.js"></script>`); return; }
  try {
    const file = path.join(root, path.normalize(url));
    if (!file.startsWith(root + path.sep)) throw new Error('hors du dossier');
    const body = await readFile(file);
    r.writeHead(200, { 'content-type': types[path.extname(url)] ?? 'application/octet-stream' }); r.end(body);
  } catch { r.writeHead(404); r.end(); }
}).listen(0);
const browser = await chromium.launch(), page = await browser.newPage();
page.on('pageerror', (e) => console.log('ERREUR', e.message));
await page.goto(`http://localhost:${server.address().port}/`);
const done = await page.evaluate(async ([jobs, SIDE]) => {
  await new Promise((ok, ko) => effekseer.initRuntime('/docs/effekseer.wasm', ok, ko));
  const c = document.getElementById('c'), gl = c.getContext('webgl', { preserveDrawingBuffer: true }), ctx = effekseer.createContext(), out = [];
  ctx.init(gl);
  for (const [name, url, size, eye, aim, first, frames, step] of jobs) {
    const fx = await new Promise((ok, ko) => { const e = ctx.loadEffect(url, 1, () => setTimeout(() => ok(e), 300), (m) => ko(new Error(m))); });
    ctx.setProjectionOrthographic(size, size, 1, 200);
    ctx.setCameraLookAt(eye[0], eye[1] + aim, eye[2], 0, aim, 0, 0, 1, 0);
    ctx.stopAll();
    ctx.play(fx, 0, 0, 0).setRandomSeed?.(13);
    if (first) for (let i = 0; i < first; i++) ctx.update(1);
    const shots = [];
    for (let f = 0; f < frames; f++) {
      ctx.update(step);
      gl.viewport(0, 0, SIDE, SIDE); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      ctx.draw();
      shots.push(c.toDataURL());
    }
    out.push([name, shots]);
  }
  return out;
}, [JOBS, SIDE]);
mkdirSync(target, { recursive: true });
for (const [name, shots] of done) shots.forEach((d, i) => writeFileSync(path.join(target, `${name}-${String(i).padStart(2, '0')}.png`), Buffer.from(d.split(',')[1], 'base64')));
console.log(done.map(([n, s]) => `${n} ${s.length}`).join(' · '));
await browser.close(); server.close();
