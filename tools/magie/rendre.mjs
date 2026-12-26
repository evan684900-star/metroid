// Rend des effets d'Effekseer image par image (voir assets/art/CREDITS.md), pour pixels.py.
//   node tools/magie/rendre.mjs <dossier de EffekseerForWebGL> <effets en .efk> <dossier de sortie>
// Les .efk viennent de Release/Sample du dépôt Effekseer (branche 123 : les images y sont encore), convertis
// par Effekseer.Binary.Exporter 1.62, la dernière version que lit le moteur web.
import { createRequire } from 'node:module';
import http from 'node:http';
import path from 'node:path';
import { mkdirSync, writeFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';

const { chromium } = createRequire('/tmp/')('playwright');
const [, , source, samples, target] = process.argv, roots = { gl: path.resolve(source), efk: path.resolve(samples) }, R = '/gl/tests/Resources/', E = '/efk/', SIDE = 384;
// nom, fichier, largeur vue (unités du moteur), caméra, point visé, première image, nombre, pas (en 60es de seconde)
const JOBS = [
  ['sceau', `${R}ToonHit.efkefc`, 10.4, [0, 0, 20], 0, 7, 16, 2.6],
  ['colonne', `${R}Light.efkefc`, 12, [0, 4, 20], 3.6, 16, 18, 9],
  ['gerbe', `${R}ToonWater.efkefc`, 13, [0, 4, 20], 4, 2, 18, 8],
  ['etoile', `${R}Cure1.efkefc`, 7, [0, 0, 20], 0, 1, 18, 3.4],
  ['anneau', `${R}Arrow1.efkefc`, 6, [0, 0, 20], 0, 0, 14, 2],
  ...[
    ['trait', '01_NextSoft01/Spear2', 7.6, 0.9, 4, 11, 3], ['poussiere', '01_Pierre01/HolySandstorm', 44, 2.6, 66, 13, 12], ['entaille', '01_NextSoft01/Sword1', 2.2, -0.1, 0, 10, 2],
    ['oeil', '01_Pierre02/CosmicMist', 30, 0, 10, 14, 14], ['elan', '01_NextSoft01/PowerUp', 3.9, 1.8, 2, 13, 9], ['rosace', '01_AndrewFM01/smallTexturesRibbon', 78, 0, 2, 13, 5],
    ['brasier', '01_AndrewFM01/fire', 10, 2.5, 2, 13, 5], ['tresse', '01_NextSoft01/MagicHeal1', 3.7, 0.8, 4, 12, 6], ['vrille', '01_AndrewFM01/drill', 15, 0, 2, 12, 5],
    ['eau', '01_NextSoft01/MagicWater', 6.6, 0.9, 4, 14, 7], ['cercles', '00_Basic/Simple_Sprite_Fixed', 12.4, 0, 4, 13, 7], ['plumes', '01_Pierre02/FeatherBomb', 30, 0.6, 2, 13, 8],
    ['aurore', '01_Pierre02/Benediction', 30, 0, 4, 14, 8], ['souffle', '01_Pierre01/SonicBoom', 26, 0, 2, 13, 7], ['etincelles', '01_NextSoft01/HealPotion1', 4.1, 1.9, 2, 13, 6],
    ['lames', '01_Pierre02/Sword_Moonlight', 24, 0, 128, 14, 9], ['tentacules', '01_Pierre01/Herald', 7, 4.7, 2, 14, 7], ['sang', '01_Pierre02/LossOfBlood', 20, 0.8, 4, 14, 6],
    ['tornade', '01_NextSoft01/MagicTornade', 11.4, 4.4, 4, 14, 11], ['flambeau', '01_NextSoft01/MagicFire1', 6.2, 2.5, 2, 14, 9.5], ['rideau', '01_NextSoft01/MagicHeal2', 14, 3.8, 6, 14, 15],
    ['nuee', '01_AndrewFM01/electric_dust', 12.8, 0.2, 4, 14, 14], ['monnaies', '01_NextSoft01/MagicDark', 5.4, 1.3, 2, 14, 7], ['cri', '01_AndrewFM01/actionLines_halo2', 11, -0.8, 0, 12, 7],
    ['deflagration', '01_Pierre02/FireBall', 28, -0.6, 128, 14, 7], ['foudre', '00_Basic/Laser02', 32, 0, 0, 14, 5], ['eclipse', '01_Pierre01/Background', 60, 0, 6, 14, 16],
  ].map(([name, file, size, y, ...time]) => [name, `${E}${file}.efk`, size, [0, 0, 20], y, ...time]),
].filter(([name]) => !process.argv[5] || process.argv[5].split(',').includes(name));

const types = { '.wasm': 'application/wasm', '.js': 'text/javascript' };
const server = http.createServer(async (q, r) => {
  const url = decodeURIComponent(new URL(q.url, 'http://x').pathname);
  if (url === '/') { r.writeHead(200, { 'content-type': 'text/html' }); r.end(`<canvas id=c width=${SIDE} height=${SIDE}></canvas><script src="/gl/docs/effekseer.js"></script>`); return; }
  try {
    const [, base, ...rest] = path.normalize(url).split('/'), file = path.join(roots[base], ...rest);
    if (!file.startsWith(roots[base] + path.sep)) throw new Error('hors du dossier');
    const body = await readFile(file);
    r.writeHead(200, { 'content-type': types[path.extname(url)] ?? 'application/octet-stream' }); r.end(body);
  } catch { r.writeHead(404); r.end(); }
}).listen(0);
const browser = await chromium.launch(), page = await browser.newPage();
page.on('pageerror', (e) => console.log('ERREUR', e.message));
await page.goto(`http://localhost:${server.address().port}/`);
const done = await page.evaluate(async ([jobs, SIDE]) => {
  await new Promise((ok, ko) => effekseer.initRuntime('/gl/docs/effekseer.wasm', ok, ko));
  const c = document.getElementById('c'), gl = c.getContext('webgl', { preserveDrawingBuffer: true }), ctx = effekseer.createContext(), out = [];
  ctx.init(gl);
  for (const [name, url, size, eye, aim, first, frames, step] of jobs) {
    const fx = await new Promise((ok, ko) => { const e = ctx.loadEffect(url, 1, () => setTimeout(() => ok(e), 300), (m, u) => ko(new Error(`${m} ${u}`))); });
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
