// Petites choses des actes III et IV, au pixel : le canari, les marches de la cloche,
// les tirs des nouveaux ennemis et de leurs gardiens.
import { canvas, css, hash } from './pixels.js';

const TAU = Math.PI * 2;
function sheet(w, h, frames, ink) {
  const c = canvas(w * frames, h), ctx = c.getContext('2d');
  for (let i = 0; i < frames; i++) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const v = ink(x, y, i);
    if (v >= 0) { ctx.fillStyle = css(v); ctx.fillRect(i * w + x, y, 1, 1); }
  }
  return c;
}
const pick = (ramp, v) => ramp[Math.max(0, Math.min(ramp.length - 1, Math.floor(v * ramp.length)))];
/** Une image par grille de lettres. */
const letters = (list, ink) => sheet(list[0][0].length, list[0].length, list.length, (x, y, i) => ink[list[i][y][x]] ?? -1);

/** Le canari : perché (deux images), puis en vol (deux images). */
export const CANARY = [12, 11];
export const canarySheet = () => letters([
  ['............', '............', '......yyy...', '.....yYYY#..', '.....yYk#oo.', '....yyYYYo..', '..#yyyYYY...', '.#YYYyyYy...', '##y#yyyy....', '#...ooo.....', '....o.o.....'],
  ['............', '............', '............', '......yyy...', '.....yYYY#..', '.....yYk#oo.', '..#yyyYYYo..', '.#YYYyYYY...', '##y#yyyyy...', '#...ooo.....', '....o.o.....'],
  ['..YY..YY....', '..yYY.yYY...', '...yYYyYY...', '....yYYYyyy.', '#..yyYYyYYY#', '##yyyyyyYk#o', '.#Yyyyyyyyoo', '....yyyy....', '.....oo.....', '............', '............'],
  ['............', '............', '............', '.......yyy..', '#..yyyyyYYY#', '##yYYYyyYk#o', '.#YYYYYyyyoo', '..yYYYyyy...', '..yYY.oo....', '..yY........', '..y.........'],
], { y: 0xf2b53a, Y: 0xffe07a, '#': 0x8a4a1c, k: 0x2a1410, o: 0xf08048 });

/** Les marches de lumière : `gold` celles du temps fort, sinon celles du contretemps. */
export const NOTE = [64, 14];
export const noteImage = (gold) => sheet(64, 14, 1, (x, y) => {
  const [dark, mid, light, white] = gold ? [0x7a3c1c, 0xe08c34, 0xffd070, 0xfffbe0] : [0x283c74, 0x5a86cc, 0xa6d4f4, 0xf4fdff];
  const edge = Math.min(x, 63 - x);
  if (y < 1) return edge < 2 ? -1 : white;
  if (y < 3) return edge < 1 ? -1 : light;
  if (y < 5) return edge < 2 ? -1 : edge < 3 ? dark : mid;
  if (y === 5) return edge < 4 ? -1 : dark;
  const drop = 4 + Math.sin(x * 0.7) * 2 + hash(x, gold ? 3 : 8) * 5;
  return y < drop + 4 && (x + y) % 3 === 0 && edge > 5 ? dark : -1;
});

/** Escarbille : un grain de feu qui palpite. */
export const EMBER = [16, 16];
export const emberSheet = () => sheet(16, 16, 4, (x, y, i) => {
  const dx = x - 7.5, dy = y - 7.5, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx), R = 4.6 + Math.sin(a * 3 + i * TAU / 4) * 1.2 + Math.sin(a * 5 - i * 1.7) * 0.7;
  if (r > R) return -1;
  const k = 1 - r / R;
  return k > 0.62 ? 0xfff4c4 : k > 0.36 ? 0xffc04c : k > 0.14 ? 0xf0702c : 0x8a2418;
});

/** Caillou de schiste. */
const SHALE = ['..####...', '.#ccdd##.', '#cCCcddd#', '#CCccdDd#', '#cccddDD#', '.#dddDD#.', '..#####..'];
export const shaleImage = () => letters([SHALE], { '#': 0x0a0a12, C: 0x8c94a0, c: 0x565c6c, d: 0x343847, D: 0x1e202c });

/** Un coup de tampon, à plat : NÉANT, encre rouge. */
export const STAMP = [44, 18];
export const stampImage = () => sheet(44, 18, 1, (x, y) => {
  const rim = x < 2 || x > 41 || y < 2 || y > 15, corner = (x < 1 || x > 42) && (y < 1 || y > 16);
  if (corner || hash(x, y) < 0.08) return -1;
  if (rim) return 0xc4283c;
  const N = ['1..1.111.111.1..1.111', '11.1.1...1.1.11.1..1.', '1.11.11..111.1.11..1.', '1..1.1...1.1.1..1..1.', '1..1.111.1.1.1..1..1.'];
  const u = Math.floor((x - 6) / 1.55), v = Math.floor((y - 4) / 2);
  return N[v]?.[u] === '1' || (y === 3 && u === 6) ? 0xe04858 : -1;      // l'accent compte : c'est une administration
});

/** Feuille de registre qui vole. */
export const LEDGER = [18, 14];
export const ledgerSheet = () => sheet(18, 14, 4, (x, y, i) => {
  const t = i / 4 * TAU, top = 3 + Math.sin(x * 0.32 + t) * 1.8, v = (y - top) / 8.4;
  if (x < 1 || x > 16 || v < 0 || v > 1) return -1;
  if (x === 1 || x === 16 || v < 0.08 || v > 0.9) return 0x4a4458;
  if (x > 3 && x < 14 && Math.floor(v * 8) % 2 === 1) return 0x8c90b0;
  return Math.cos(x * 0.32 + t) > 0.2 ? 0xfaf4e2 : 0xd8cebc;
});

/** Plume noire d'une corneille. */
const QUILL = ['..........##', '.......###o#', '....###oob#.', '..##obbbb#..', '.#wwwwb##...', '#.#bbb#.....', '...##.......'];
export const quillImage = () => letters([QUILL], { '#': 0x0a0a16, o: 0x6a7a9c, b: 0x2c3450, w: 0xb4c0d4 });
/** Plume blanche d'une effraie. */
export const downImage = () => letters([QUILL], { '#': 0x4a2c1a, o: 0xe0b878, b: 0xf6f0e4, w: 0xffffff });

/** Onde de cloche : un croissant de bronze. */
export const KNELL = [26, 40];
export const knellSheet = () => sheet(26, 40, 4, (x, y, i) => {
  const dy = (y - 19.5) / 19.5, bow = 23 - dy * dy * 15, d = bow - x;
  if (Math.abs(dy) > 1 || d < 0 || d > 7 * (1 - Math.abs(dy) * 0.7)) return -1;
  const k = d / 7 + ((y + i * 2) % 8 < 1 ? 0.24 : 0);
  return k < 0.16 ? 0xfffbe0 : k < 0.4 ? 0xffd070 : k < 0.7 ? 0xd8842c : 0x74381c;
});

/** Souffle de grisou : une boule bleue, au cœur presque blanc. */
export const FIREDAMP = [30, 30];
export const firedampSheet = () => sheet(30, 30, 6, (x, y, i) => {
  const dx = x - 14.5, dy = y - 14.5, r = Math.hypot(dx, dy), a = Math.atan2(dy, dx), R = 10.4 + Math.sin(a * 4 + i * TAU / 6) * 1.8 + Math.sin(a * 7 - i * TAU / 3) * 1.2;
  if (r > R) return -1;
  const k = 1 - r / R + (hash(x + i * 31, y) - 0.5) * 0.12;
  return k > 0.7 ? 0xf4fdff : k > 0.44 ? 0x9fd8ff : k > 0.2 ? 0x4c84ec : 0x2c348c;
});

/** Larme d'encre noire de l'Envers, qui tombe dans les deux sens. */
export const inkImage = () => letters([['...##...', '..#oo#..', '..#oo#..', '.#obbo#.', '.#obbb#.', '#obbbbb#', '#obbbbb#', '#wbbbbb#', '.#wbbb#.', '..####..']], { '#': 0x08060e, o: 0x4a4468, b: 0x1c182c, w: 0xf4f0ff });

/** Un silence : la pause de musique, taillée dans du noir, bordée de blanc. */
export const HUSH = [22, 26];
export const hushSheet = () => sheet(22, 26, 4, (x, y, i) => {
  const G = ['....11......', '....111.....', '.....111....', '......111...', '.....1111...', '....1111....', '...1111.....', '....111.....', '.....111....', '...111111...', '..11...111..', '..11........', '...11.......', '....1.......'];
  const wave = Math.sin(y * 0.6 + i * TAU / 4) * 0.8, u = Math.floor((x - 1 + wave) / 1.7), v = Math.floor((y - 1) / 1.75);
  const at = (p, q) => G[q]?.[p] === '1';
  if (at(u, v)) return hash(x, y + i * 7) > 0.94 ? 0x3a3658 : 0x08070f;
  return at(u - 1, v) || at(u + 1, v) || at(u, v - 1) || at(u, v + 1) ? 0xd8d4f0 : -1;
});

/** Papier froissé : une lettre qu'on n'a jamais rendue. */
export const letterImage = () => letters([['############', '#w##wwww##w#', '#ww##ww##ww#', '#www####www#', '#wwwwrrwwww#', '#wwwwrrwwww#', '#wwwwwwwwww#', '############']], { '#': 0x5a4a50, w: 0xf6ecd4, r: 0xc43c44 });
