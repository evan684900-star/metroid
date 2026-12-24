// Fabrique les images du jeu dans assets/art et leur fiche src/art/manifest.js.
//   node tools/art/bake.mjs            tout
//   node tools/art/bake.mjs eon props  seulement ces lots (eon, props, fonds, salles)
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import { serve } from '../serve.mjs';
import { encodePng } from './png.mjs';

const { chromium } = createRequire('/')('playwright');
const OUT = new URL('../../assets/art/', import.meta.url);
const MANIFEST = new URL('../../src/art/manifest.js', import.meta.url);
const WORKERS = 4;
const asked = process.argv.slice(2);
const wants = (lot) => !asked.length || asked.includes(lot);

await mkdir(OUT, { recursive: true });
const manifest = { ...(await import(MANIFEST.href).then((m) => m.ART, () => ({}))) };
const port = 8900 + Math.floor(Math.random() * 90);
const server = await serve(port);
const browser = await chromium.launch();

async function run(call) {
  const page = await browser.newPage();
  page.on('pageerror', (e) => console.error(call, e.message));
  await page.goto(`http://localhost:${port}/tools/art/bake.html`);
  await page.waitForFunction(() => globalThis.ready);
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

const shares = (call) => Promise.all(Array.from({ length: WORKERS }, (_, k) => run(`bake.${call}(${k}, ${WORKERS})`))).then((r) => r.flat());

try {
  if (wants('fonds') || wants('salles')) {
    const calls = [];
    if (wants('fonds')) calls.push('bake.sky()', 'bake.backdrop(0)', 'bake.backdrop(0, 1)', 'bake.backdrop(1)', 'bake.backdrop(2)');
    if (wants('salles')) for (const layer of ['terrain', 'wall']) calls.push(`bake.room('seuil', '${layer}')`);
    await Promise.all(calls.map(async (c) => { const { key, image } = await run(c); await save(key, Buffer.from(image.data, 'base64'), image.w, image.h); }));
  }
  if (wants('eon')) {
    const [info, frames] = [await run('bake.eonInfo()'), await shares('eon')];
    frames.sort((a, b) => a.i - b.i);
    const cols = 12, W = cols * info.width, H = Math.ceil(frames.length / cols) * info.height;
    await save('eon', compose(W, H, frames.map((f) => ({ image: f.image, x: (f.i % cols) * info.width, y: Math.floor(f.i / cols) * info.height }))), W, H);
    manifest.eon = { ...info, necks: frames.map((f) => f.neck) };
  }
  if (wants('props')) {
    const items = (await shares('props')).sort((a, b) => b.image.h - a.image.h || a.key.localeCompare(b.key));
    const W = 1024; let x = 0, y = 0, row = 0;
    manifest.props = {};
    for (const it of items) {
      const { w, h } = it.image;
      if (x + w > W) { x = 0; y += row + 1; row = 0; }
      Object.assign(it, { x, y });
      manifest.props[it.key] = { x, y, w, h, ox: it.ox, oy: it.oy };
      x += w + 1; row = Math.max(row, h);
    }
    await save('props', compose(W, y + row, items), W, y + row);
  }
  await writeFile(MANIFEST, `// Fichier produit par tools/art/bake.mjs : positions, tailles et points d'appui des images.\nexport const ART = ${JSON.stringify(manifest, null, 1).replace(/\n\s{3,}/g, ' ').replace(/ (?=[}\]])/g, '')};\n`);
} finally { await browser.close(); server.close(); }
