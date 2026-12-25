// Aide de atlas.py : sort la fiche des images, et toutes les textures que le jeu dessine
// lui-même au démarrage (effets, icônes), en PNG.   node tools/art/atlas-dump.mjs DOSSIER
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { serve } from '../serve.mjs';
import { ART } from '../../src/art/manifest.js';
import { SCENERY } from '../../src/art/kit.js';
import { ROOMS } from '../../src/data/rooms/index.js';
import { RAMPS } from './ramps.js';

const out = process.argv[2];
await mkdir(out, { recursive: true });
const { chromium } = createRequire('/')('playwright');
const server = await serve(0), browser = await chromium.launch();
try {
  const page = await browser.newPage();
  await page.goto(`http://localhost:${server.address().port}/?fin=1#debug`);
  await page.waitForFunction(() => globalThis.netherion?.flow.state === 'title', null, { timeout: 30000 });
  const files = ['eon', 'sheet-props', 'collision-tiles', ...Object.keys(ART.props), ...Object.keys(ART.foes)];
  const drawn = await page.evaluate(async (files) => {
    const { textures } = netherion.game, made = [];
    const { emblem, EMBLEMS, EMBLEM } = await import('/src/art/emblems.js');
    for (const key of textures.getTextureKeys()) {
      const image = textures.get(key).getSourceImage();
      if (files.includes(key) || !(image instanceof HTMLCanvasElement)) continue;
      const names = textures.get(key).getFrameNames().filter((n) => n !== '__BASE'), first = names.length ? textures.getFrame(key, names[0]) : null;
      made.push({ key, kind: 'effets', width: first?.width ?? image.width, height: first?.height ?? image.height, count: Math.max(1, names.length), data: image.toDataURL('image/png') });
    }
    for (const key of EMBLEMS) made.push({ key, kind: 'icones', width: EMBLEM, height: EMBLEM, count: 1, data: emblem(key).toDataURL('image/png') });
    return made;
  }, files);
  for (const image of drawn) {
    image.file = `${image.kind}-${image.key}.png`;
    await writeFile(join(out, image.file), Buffer.from(image.data.split(',')[1], 'base64'));
    delete image.data;
  }
  const rooms = Object.values(ROOMS).map(({ id, title, barriers = [] }) => ({ id, title, covers: barriers.map((b) => b.id).filter((b) => ART.covers[b]) }));
  await writeFile(join(out, 'fiche.json'), JSON.stringify({ art: ART, scenery: SCENERY, rooms, ramps: RAMPS, drawn }));
  console.log(drawn.length, 'textures dessinées par le jeu');
} finally { await browser.close(); server.close(); }
