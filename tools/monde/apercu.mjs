// Aperçu des salles en PNG : node tools/monde/apercu.mjs DOSSIER [salle…]
// gris = pierre, brun = plateforme, vert = accessible à la fin, rouge = mortel, couleurs = objets
import { writeFileSync } from 'node:fs';
import { encodePng } from '../art/png.mjs';
import { ROOMS } from '../../src/data/rooms/index.js';
import { explore } from './explorer.mjs';

const [dir, ...only] = process.argv.slice(2), K = 8;
const world = explore(ROOMS);
for (const id of only.length ? only : Object.keys(ROOMS)) {
  const room = ROOMS[id], W = room.width * K, H = room.height * K, px = Buffer.alloc(W * H * 4);
  const rect = (x, y, w, h, [r, g, b]) => { for (let j = Math.max(0, Math.round(y * K)); j < Math.min(H, Math.round((y + h) * K)); j++) for (let i = Math.max(0, Math.round(x * K)); i < Math.min(W, Math.round((x + w) * K)); i++) { const o = (j * W + i) * 4; px[o] = r; px[o + 1] = g; px[o + 2] = b; px[o + 3] = 255; } };
  const seen = world.reached.get(id);
  for (let y = 0; y < room.height; y++) for (let x = 0; x < room.width; x++) { const v = seen ? seen.place.at(x, y) : 0; rect(x, y, 1, 1, v === 0 ? [84, 84, 96] : (x % 10 === 0 || y % 10 === 0) ? [34, 34, 48] : [18, 18, 28]); if (v === 1) rect(x, y, 1, 0.4, [190, 130, 70]); }
  for (const n of seen?.nodes.values() ?? []) if (n.kind === 's') rect(n.x, n.y - 0.25, 1, 0.25, [70, 220, 110]); else rect(n.side > 0 ? n.x + 0.8 : n.x, n.y, 0.2, 1, [60, 130, 220]);
  for (const o of seen?.place.deadly ?? []) rect(o % room.width, Math.floor(o / room.width), 1, 1, [150, 30, 40]);
  const mark = (list, c, s = 1) => { for (const o of list ?? []) rect((o.x ?? o[1]) - s / 2, (o.y ?? o[2]) - s * 1.4, s, s * 1.4, c); };
  mark(room.lanterns, [255, 200, 60], 1.4); mark(room.relics, [240, 90, 240], 1.2); mark(room.inscriptions, [230, 230, 230]); mark(room.people, [90, 220, 255], 1.2); mark(room.foes, [230, 70, 60]); mark(room.bosses, [255, 40, 40], 3);
  for (const b of room.barriers ?? []) rect(b.x, b.y - b.h, b.w, b.h, { voile: [120, 70, 200], herse: [160, 160, 170], cicatrice: [230, 120, 40], mur: [70, 190, 190], ronces: [140, 60, 60] }[b.type]);
  for (const e of room.exits ?? []) rect(e.x, e.y, e.w, e.h, [255, 255, 255]);
  writeFileSync(`${dir}/${id}.png`, encodePng(px, W, H));
}
