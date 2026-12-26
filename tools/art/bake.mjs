// Fabrique les images du jeu dans assets/art et leur fiche src/art/manifest.js.
//   node tools/art/bake.mjs            tout
//   node tools/art/bake.mjs eon props  seulement ces lots (eon, coups, port, coiffes, familiers, ennemis, props, fonds, salles)
//   node tools/art/bake.mjs salles:foret,lac  seulement une partie d'un lot
import { createRequire } from 'node:module';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { serve } from '../serve.mjs';
import { encodePng } from './png.mjs';

const { chromium } = createRequire('/')('playwright');
const OUT = new URL('../../assets/art/', import.meta.url);
const MANIFEST = new URL('../../src/art/manifest.js', import.meta.url);
const WORKERS = 4;
// « lot » ou « lot:nom,nom » pour n'en refaire qu'une partie.
const asked = new Map(process.argv.slice(2).map((a) => { const [lot, names] = a.split(':'); return [lot, names?.split(',')]; }));
const wants = (lot) => !asked.size || asked.has(lot);
const chosen = (lot, all) => { const names = asked.get(lot); return names ? all.filter((n) => names.includes(n)) : all; };
/** Pas plus de quatre pages à la fois. */
async function pool(jobs) { const queue = jobs.slice(); await Promise.all(Array.from({ length: WORKERS }, async () => { while (queue.length) await queue.shift()(); })); }

await mkdir(OUT, { recursive: true });
const HEAD = '// Fichier produit par tools/art/bake.mjs : positions, tailles et points d\'appui des images.\nexport const ART = ';
const known = async () => {
  const text = await readFile(MANIFEST, 'utf8').catch(() => null);        // pas encore de fiche : on part de rien
  return text === null ? {} : JSON.parse(text.slice(HEAD.length).replace(/;\s*$/, ''));     // une fiche abîmée arrête tout, plutôt que d'être perdue
};
const fresh = {}, BY_NAME = ['foes', 'covers', 'arms'];
/** Note une fiche, et l'écrit tout de suite : un four coupé en route ne perd que l'image en cours. */
async function note(kind, value, name) {
  if (name) { fresh[kind] ??= {}; fresh[kind][name] = value; } else fresh[kind] = value;
  const now = await known();
  for (const [k, v] of Object.entries(fresh)) now[k] = BY_NAME.includes(k) ? { ...now[k], ...v } : v;
  await writeFile(MANIFEST, `${HEAD}${JSON.stringify(now, null, 1).replace(/\n\s{3,}/g, ' ').replace(/ (?=[}\]])/g, '')};\n`);
}
const port = 8900 + Math.floor(Math.random() * 90);
const server = await serve(port);
// Un navigateur par four : dans un seul, la carte graphique simulée ne sert qu'une page à la fois.
const browsers = await Promise.all(Array.from({ length: WORKERS }, () => chromium.launch()));
let turn = 0;

async function run(call, k = turn++) {
  const page = await browsers[k % WORKERS].newPage();
  page.on('pageerror', (e) => console.error(call, e.message));
  await page.goto(`http://localhost:${port}/tools/art/bake.html`, { timeout: 120000 });
  await page.waitForFunction(() => globalThis.ready, null, { timeout: 120000 });
  const result = await page.evaluate(call);
  await page.close();
  return result;
}

async function save(name, rgba, w, h) {
  const png = encodePng(rgba, w, h);
  await writeFile(new URL(`${name}.png`, OUT), png);
  console.log(`${name.padEnd(16)} ${w}×${h}  ${(png.length / 1024).toFixed(0)} ko`);
}

/** Colle des images dans une planche RGBA. */
function compose(W, H, items) {
  const sheet = Buffer.alloc(W * H * 4);
  for (const { x, y, image } of items) {
    const src = Buffer.from(image.data, 'base64');
    for (let j = 0; j < image.h; j++) src.copy(sheet, ((y + j) * W + x) * 4, j * image.w * 4, (j + 1) * image.w * 4);
  }
  return sheet;
}

const shares = (call) => Promise.all(Array.from({ length: WORKERS }, (_, k) => run(`bake.${call}${k}, ${WORKERS})`, k))).then((r) => r.flat());

/** Fabrique une planche d'images de même taille et renvoie sa fiche. */
async function sheet(name) {
  const info = await run(`bake.info('${name}')`), frames = (await shares(`frames('${name}', `)).sort((a, b) => a.i - b.i);
  const cols = Math.min(12, Math.floor(2040 / info.width)), W = cols * info.width, H = Math.ceil(frames.length / cols) * info.height;
  await save(name, compose(W, H, frames.map((f) => ({ image: f.image, x: (f.i % cols) * info.width, y: Math.floor(f.i / cols) * info.height }))), W, H);
  return frames[0].neck ? { ...info, necks: frames.map((f) => f.neck), heads: frames.map((f) => f.head) } : info;
}

try {
  const paint = (call) => async () => { const { key, image } = await run(call); await save(key, Buffer.from(image.data, 'base64'), image.w, image.h); };
  if (wants('fonds')) await pool([
    ...chosen('fonds', (await run('bake.skies')).map((id) => `${id}-sky`)).map((k) => paint(`bake.sky('${k.slice(0, -4)}')`)),
    ...chosen('fonds', await run('bake.backdrops')).map((k) => paint(`bake.backdrop('${k}')`)),
  ]);
  if (wants('salles')) {
    const rooms = chosen('salles', await run('bake.rooms'));
    await pool([
      ...rooms.flatMap((id) => ['terrain', 'wall'].map((layer) => paint(`bake.room('${id}', '${layer}')`))),
      ...rooms.map((id) => async () => { for (const { key, x, y, image } of await run(`bake.covers('${id}')`)) { await note('covers', { x, y }, key); await save(key, Buffer.from(image.data, 'base64'), image.w, image.h); } }),
    ]);
  }
  if (wants('eon')) await note('eon', await sheet('eon'));
  // Eon qui frappe : une planche par arme, chargée seulement si on la porte.
  if (wants('coups')) for (const id of chosen('coups', await run('bake.arms'))) await note('arms', await sheet(`coups-${id}`), id);
  // Eon l'arme en main : mêmes images, dans le même ordre, que la planche `eon`.
  if (wants('port')) for (const id of chosen('port', await run('bake.arms'))) { const { width, height, ox, oy } = await sheet(`eon-${id}`); await note('carry', { width, height, ox, oy }); }
  if (wants('coiffes')) { for (const id of chosen('coiffes', await run('bake.hats'))) await sheet(`coiffe-${id}`); await sheet('coiffes'); await note('hats', { ...await run('bake.hat'), order: await run('bake.hats') }); }
  if (wants('familiers')) { const { width, height, ox, oy, anims } = await sheet('familiers'); await note('pets', { width, height, ox, oy, anims, glows: await run('bake.pets') }); }
  if (wants('ennemis')) for (const name of chosen('ennemis', await run('bake.foes'))) await note('foes', await sheet(name), name);
  if (wants('props')) {
    const items = (await shares('props(')).sort((a, b) => b.image.h - a.image.h || a.key.localeCompare(b.key));
    const W = 1024; let x = 0, y = 0, row = 0;
    const props = {};
    for (const it of items) {
      const { w, h } = it.image;
      if (x + w > W) { x = 0; y += row + 1; row = 0; }
      Object.assign(it, { x, y });
      props[it.key] = { x, y, w, h, ox: it.ox, oy: it.oy };
      x += w + 1; row = Math.max(row, h);
    }
    await save('props', compose(W, y + row, items), W, y + row);
    await note('props', props);
  }
} finally { await Promise.all(browsers.map((b) => b.close())); server.close(); }
