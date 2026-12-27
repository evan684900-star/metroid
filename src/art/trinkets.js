// Menus objets peints au pixel près : grelots, sillages, étincelles des auréoles.
import { canvas, paint } from './pixels.js';

const draw = (rows, ink) => paint(rows[0].length, rows.length, (x, y) => ink[rows[y][x]] ?? -1);
const strip = (list) => { const [{ width: w, height: h }] = list, c = canvas(w * list.length, h); list.forEach((image, i) => c.getContext('2d').drawImage(image, i * w, 0)); return c; };

// --- Les grelots : trois tailles, chacun tourne sur lui-même ---------------------------
const GOLD = { o: 0x4a2016, d: 0x9a5a24, m: 0xe0a040, l: 0xffdc82, w: 0xfffbe0 };
const SILVER = { o: 0x20243c, d: 0x56648a, m: 0x9cb0cc, l: 0xdcecf4, w: 0xffffff };
const COPPER = { o: 0x32120e, d: 0x7c3c22, m: 0xc4703c, l: 0xf0ac74, w: 0xffe6cc };
const BELLS = {
  gros: [GOLD, [
    ['...ooo...', '..oldmo..', '.oolmmoo.', 'olwlmmmdo', 'ollmmmmdo', 'olmmmmmdo', 'oooooooooo'.slice(0, 9), 'olmmommdo', '.odmomdo.', '..ooooo..'],
    ['....o....', '...omo...', '..ooooo..', '.olwlmdo.', '.ollmmdo.', '.olmmmdo.', '.ooooooo.', '.olmomdo.', '..odomo..', '...ooo...'],
    ['....o....', '....o....', '...ooo...', '..olwdo..', '..olmdo..', '..olmdo..', '..ooooo..', '..olmdo..', '..odmdo..', '...ooo...'],
    ['....o....', '...omo...', '..ooooo..', '.odmlwlo.', '.odmmllo.', '.odmmmlo.', '.ooooooo.', '.odmomlo.', '..omodo..', '...ooo...'],
  ]],
  moyen: [SILVER, [
    ['..ooo..', '.oolmo.', 'olwlmdo', 'ollmmdo', 'ooooooo', 'olmomdo', '.ooooo.'],
    ['...o...', '..omo..', '.olwdo.', '.olmdo.', '.ooooo.', '.olodo.', '..ooo..'],
    ['...o...', '...o...', '..olo..', '..omo..', '..ooo..', '..omo..', '...o...'],
    ['...o...', '..omo..', '.odwlo.', '.odmlo.', '.ooooo.', '.odolo.', '..ooo..'],
  ]],
  petit: [COPPER, [
    ['.ooo.', 'olwmo', 'olmdo', 'ooooo', '.omo.'],
    ['..o..', '.owo.', '.omo.', '.ooo.', '..o..'],
    ['..o..', '..o..', '..m..', '..o..', '..o..'],
    ['..o..', '.owo.', '.omo.', '.ooo.', '..o..'],
  ]],
};
export const BELL_SIZES = Object.fromEntries(Object.entries(BELLS).map(([k, [, frames]]) => [k, [frames[0][0].length, frames[0].length]]));
export const bellSheet = (kind) => strip(BELLS[kind][1].map((rows) => draw(rows, BELLS[kind][0])));

/** Un baluchon : ce qu'on a laissé en tombant. */
export const bundle = () => draw([
  '......oo........', '.....ollo..oo...', '......oloollo...', '.......ollo.....', '......ommdo.....', '....oollmmdoo...', '...ollmmmmmddo..',
  '..ollmlmmmmmddo.', '..olmmmmmdmmddo.', '.olmmmmmmmmmdddo', '.olmmdmmmmmmdddo', '.olmmmmmmmdmdddo', '..odmmmmmmmdddo.', '...oooooooooooo.',
].map((r) => r.padEnd(16, '.')), { o: 0x1c0a18, d: 0x5a1c34, m: 0x9a3448, l: 0xe07a5c });

/** Un paquet de Dame Mitaine : papier bleu, ruban, et sûrement quelque chose de ridicule dedans. */
export const parcel = () => draw([
  '....oo...oo.....', '...orro.orro....', '...ororororo....', '....orrrrro.....', '..oooooroooooo..', '.obbbbbrrbbbbdo.', '.obllbbrrbbbbdo.', '.obbbbbrrbbbddo.',
  '.orrrrrrrrrrrro.', '.oddddorroddddo.', '.obbbbbrrbbbddo.', '.oblbbbrrbbbddo.', '.obbbbbrrbbdddo.', '.obbbbdrrddddDo.', '..oooooooooooo..',
], { o: 0x120e26, b: 0x4a5fa8, l: 0x8aa4e0, d: 0x33427c, D: 0x26305e, r: 0xffc45a });

// --- Sillages : blancs, teintés au vol --------------------------------------------------
const W = { w: 0xffffff, g: 0xb8b8c0, d: 0x707080 };
const SHAPES = {
  petale: ['.ww..', 'wwwg.', '.wwwg', '..gg.'],
  feuille: ['...wg', '.wwgg', 'wwgw.', 'wgw..', 'g....'],
  flocon: ['w.w.w', '.www.', 'wwwww', '.www.', 'w.w.w'],
  bulle: ['.www..', 'w...w.', 'w.w..w', 'w....w', '.w..w.', '..ww..'],
  eclat: ['..w..', '.www.', '..w..'],
  plume: ['....ww', '..wwwg', '.wwgg.', 'wwg...', 'g.....'],
  note: ['..www', '..w.w', '..w.w', 'www.w', 'www..'],
  point: ['.g.', 'gwg', '.g.'],
  papillon: ['ww.ww', 'wwdww', '.wdw.', '.w.w.'],
  coeur: ['.w.w.', 'wwwwg', 'wwwwg', '.wwg.', '..g..'],
  goutte: ['..w..', '.www.', 'wwwwg', 'wwwgg', '.ggg.'],
  flamme: ['..w..', '.ww..', '.wwg.', 'wwwgg', 'wwggg', '.ggg.'],
  etoile: ['...w...', '...w...', '.wwwww.', '..www..', '.ww.ww.', '.w...w.'],
  piece: ['.www.', 'wwgww', 'wgwgw', 'wwgww', '.www.'],
  fumee: ['.gg..', 'gwwg.', 'gwwwg', '.gwg.'],
};
export const SHAPE_NAMES = Object.keys(SHAPES);
export const trinket = (shape) => draw(SHAPES[shape], W);

/** Lame d'air lancée par le Souffle retenu, et goutte d'encre de la Plume. */
export const airBlade = () => paint(16, 34, (x, y) => {
  const u = (y - 16.5) / 17, edge = 15 - 11 * u * u, thick = 7 * (1 - u * u);
  if (x > edge || x < edge - thick) return -1;
  const d = (edge - x) / thick;
  return d < 0.3 ? 0xffffff : d < 0.62 ? 0xd8f4f0 : 0x8cc8d0;
});
