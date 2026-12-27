import { ART } from '../../art/manifest.js';
import { FOES } from '../../data/foes.js';
import { h } from '../dom.js';

const STILL = 1.3;                       // secondes de calme entre deux gestes
const MUTE = /^(sleep|rise|idle|hurt|death|kneel|torn|sink|emerge|still|stone|puddle|scatter|salute|sob)$|-(jadis|1|2)$/;   // ce qui n'est pas un geste
const WINDUP = /^(wind|draw|raise|raise2|coil|crouch|inhale|gape|brace|climb|wake|perch)$/;                                  // un élan : le coup suit sans pause

const sheets = new Map();
const sheetOf = (name) => { if (!sheets.has(name)) sheets.set(name, Object.assign(new Image(), { src: `assets/art/${name}.png` })); return sheets.get(name); };

/** Le vide au-dessus de la tête, au repos : beaucoup de planches sont hautes pour laisser passer un grand geste. */
function headroom(image, { width, height }, n) {
  const g = Object.assign(document.createElement('canvas'), { width, height }).getContext('2d'), cols = Math.floor(image.naturalWidth / width);
  g.drawImage(image, (n % cols) * width, Math.floor(n / cols) * height, width, height, 0, 0, width, height);
  const { data } = g.getImageData(0, 0, width, height);
  for (let i = 3; i < data.length; i += 4) if (data[i] > 40) return Math.floor(i / 4 / width);
  return 0;
}

/** Une créature vivante dans le carnet : elle respire, et montre ses gestes l'un après l'autre. */
export class Portrait {
  constructor() {
    this.canvas = h('canvas', { class: 'beast' });
    this.canvas.setAttribute('aria-hidden', 'true');
    this.g = this.canvas.getContext('2d');
  }

  /** `dye` : la couleur d'un champion. */
  draw(kind, dye = null) {
    const skin = FOES[kind].skin ?? kind;
    this.sheet = ART.foes[skin] ?? ART.eon;
    this.image = sheetOf(skin);
    this.dye = dye ?? (skin === 'eon' ? 0x5a6cc0 : null);
    const { width, oy, anims } = this.sheet, idle = anims.idle;
    const gestures = Object.entries(anims).filter(([name, a]) => !MUTE.test(name) && a.count > 1 && (skin !== 'eon' || ['run', 'jump', 'dash'].includes(name)));
    this.acts = [[idle, STILL], ...gestures.flatMap(([name, a]) => [[a, a.loop ? 1.2 : a.count / a.fps + 0.12], ...(WINDUP.test(name) ? [] : [[idle, STILL]])])];
    Object.assign(this.canvas, { width: Math.max(130, width + 12), height: Math.min(76, oy + 14) });
    this.fitted = false;
    this.canvas.style.width = `min(100%, ${(this.canvas.width / 11).toFixed(1)}em)`;
    this.g.imageSmoothingEnabled = false;
    this.index = 0; this.clock = 0;
    this.stop();
    let last = performance.now();
    const loop = (now) => { if (!this.canvas.isConnected) return; this.frame = requestAnimationFrame(loop); this.#step(Math.min(0.05, (now - last) / 1000)); last = now; };
    this.frame = requestAnimationFrame(loop);
    return this.canvas;
  }

  stop() { cancelAnimationFrame(this.frame); }

  #step(dt) {
    const { g, canvas, image, sheet } = this, { width: w, height: t, ox, oy } = sheet;
    this.clock += dt;
    if (this.clock >= this.acts[this.index][1]) { this.clock = 0; this.index = (this.index + 1) % this.acts.length; }
    const [a] = this.acts[this.index], at = Math.floor(this.clock * a.fps), n = a.start + (a.loop ? at % a.count : Math.min(at, a.count - 1));
    g.globalCompositeOperation = 'source-over';
    g.clearRect(0, 0, canvas.width, canvas.height);
    if (!image.complete || !image.naturalWidth) return;
    if (!this.fitted) { this.fitted = true; canvas.height = Math.max(60, oy + 6 - Math.max(0, headroom(image, sheet, sheet.anims.idle.start) - 16)); g.imageSmoothingEnabled = false; }
    const cols = Math.floor(image.naturalWidth / w), x = Math.round(canvas.width / 2) - ox, y = canvas.height - 6 - oy;
    const from = [(n % cols) * w, Math.floor(n / cols) * t, w, t];
    g.drawImage(image, ...from, x, y, w, t);
    if (this.dye !== null) {
      g.globalCompositeOperation = 'multiply'; g.fillStyle = `#${this.dye.toString(16).padStart(6, '0')}`; g.fillRect(0, 0, canvas.width, canvas.height);
      g.globalCompositeOperation = 'destination-in'; g.drawImage(image, ...from, x, y, w, t);
    }
    g.globalCompositeOperation = 'destination-over';
    g.fillStyle = '#2c3a66'; g.fillRect(8, canvas.height - 6, canvas.width - 16, 1);
    g.fillStyle = '#12163a'; g.fillRect(16, canvas.height - 4, canvas.width - 32, 1);
  }
}
