// Les tout petits dessins : l'ombre sous les pieds, les bestioles, les ronds dans l'eau.
import { bayer, canvas, paint, toABGR } from './pixels.js';

export const SHADE = { width: 40, height: 7 };
/** Ombre ronde, tramée sur les bords : une seule image, étirée à la taille de chacun. */
export function groundShade() {
  const { width: w, height: h } = SHADE;
  return paint(w, h, (x, y) => (1 - Math.hypot((x + 0.5 - w / 2) / (w / 2), (y + 0.5 - h / 2) / (h / 2)) > bayer(x, y) * 0.42 ? 0x03040c : -1));
}

/** Une petite pierre pour chaque vie finie. */
export function gravestone() {
  const w = 18, h = 22, body = (x, y) => (y < 8 ? Math.hypot((x - 8.5) / 7, (y - 8) / 7.5) < 1 : x > 1 && x < 16) && y < 20, cross = (x, y) => (x === 8 && y > 4 && y < 12) || (y === 7 && x > 5 && x < 11);
  return paint(w, h, (x, y) => {
    if (y >= 20) return (x + y) % 5 && x > 0 && x < 17 ? 0x1c2438 : 0x2c4a40;                 // la terre, et trois brins d'herbe
    if (!body(x, y)) return (x === 1 || x === 16) && y > 17 ? 0x3c6a54 : -1;
    if (cross(x, y)) return 0x1a2038;
    if (cross(x - 1, y - 1)) return 0xa8b8d0;
    const left = !body(x - 1, y) || !body(x, y - 1), right = !body(x + 1, y);
    return left ? 0xa8b4cc : right ? 0x2c3450 : (x * 7 + y * 13) % 17 === 0 ? 0x4c5876 : x > 11 ? 0x5a6684 : 0x76839f;
  });
}

/** Bestioles, deux pas chacune. # : corps, + : dos éclairé, - : pattes. */
const VERMIN = {
  scarabee: { size: { frameWidth: 8, frameHeight: 5 }, inks: [0x2c2438, 0x6f6a96, 0x17121f], rows: [
    ['        ', '  ++#   ', ' +####- ', ' #######', ' - - -  '], ['        ', '  ++#   ', ' +####- ', ' #######', '  - - - ']] },
  souris: { size: { frameWidth: 12, frameHeight: 6 }, inks: [0x4a4150, 0x8a7c86, 0x2a2230], rows: [
    ['        ++  ', '    ++++#+  ', '-  +#######+', ' -#########-', '  #######   ', '   -   -    '], ['        ++  ', '    ++++#+  ', '   +#######+', '--#########-', '  #######   ', '  -     -   ']] },
};
/** Nom de l'image d'une bestiole ; « souris » tout court est déjà un ennemi. */
export const verminKey = (name) => `bestiole-${name}`;
export const VERMIN_NAMES = Object.keys(VERMIN);
export const verminSize = (name) => VERMIN[name].size;
export function verminSheet(name) {
  const { size: { frameWidth: w, frameHeight: h }, inks: [body, back, legs], rows } = VERMIN[name], c = canvas(w * rows.length, h), ctx = c.getContext('2d');
  rows.forEach((frame, i) => {
    const image = ctx.createImageData(w, h), out = new Uint32Array(image.data.buffer);
    frame.forEach((row, y) => [...row].forEach((k, x) => { if (k !== ' ') out[y * w + x] = toABGR({ '#': body, '+': back, '-': legs }[k]); }));
    ctx.putImageData(image, i * w, 0);
  });
  return c;
}
