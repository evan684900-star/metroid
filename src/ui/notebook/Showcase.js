import { ART } from '../../art/manifest.js';
import { slashSheet, SLASH_FRAMES } from '../../art/slash.js';
import * as fx from '../../art/fx.js';
import { save } from '../../core/save.js';
import { WEAPONS } from '../../data/weapons.js';
import { Scarf } from '../../life/Scarf.js';
import { h } from '../dom.js';

const W = 190, H = 108, X = 78, GROUND = 92;
const REST = 0.55;

const images = new Map();
const image = (name) => { if (!images.has(name)) images.set(name, Object.assign(new Image(), { src: `assets/art/${name}.png` })); return images.get(name); };
const drawn = new Map();
const once = (key, make) => { if (!drawn.has(key)) drawn.set(key, make()); return drawn.get(key); };
const css = (n) => `#${n.toString(16).padStart(6, '0')}`;

/** Fait croire à l'écharpe qu'elle est dans le jeu : mêmes gestes, sur un simple canevas. */
function easel(g) {
  const pen = { setDepth: () => pen, clear: () => pen, setPosition: (x, y) => { g.setTransform(1, 0, 0, 1, x, y); return pen; }, fillStyle: (c) => { g.fillStyle = css(c); return pen; }, fillRect: (...r) => { g.fillRect(...r); return pen; }, setVisible: () => pen, setAlpha: () => pen };
  return { add: { graphics: () => pen } };
}

/** Une petite scène où Eon montre un geste : l'enchaînement d'une arme, ou un pouvoir. */
export class Showcase {
  constructor() {
    this.canvas = h('canvas', { class: 'showcase', width: W, height: H });
    this.canvas.setAttribute('aria-hidden', 'true');
    this.g = this.canvas.getContext('2d');
  }

  weapon(id) {
    const w = WEAPONS[id], acts = [...w.chain, w.up, w.heavy].flatMap((move) => {
      const a = ART.arms.anims[move.anim], span = a.count / a.fps, rest = move === w.chain.at(-1) || move === w.up || move === w.heavy;
      return [{ sheet: ART.arms, image: 'eon-armes', anim: a, time: rest ? span : span * move.next, slash: move.slash, at: move.hit[0] * span, id }, ...(rest ? [this.#still(id, REST)] : [])];
    });
    this.#play([this.#still(id, REST), ...acts]);
  }

  power(id) {
    const held = save.data.weapon, body = (name, time, more = {}) => { const a = ART.eon.anims[name]; return { sheet: held ? ART.carry : ART.eon, image: held ? `eon-${held}` : 'eon', anim: a, time: time ?? a.count / a.fps, ...more }; };
    const still = this.#still(held, 0.9);
    this.#play({
      onde: () => [still, body('cast', 1.1, { effect: 'wave' })],
      dash: () => [still, body('dash', 0.32, { slide: 74, ghost: true }), body('idle', 0.7, { from: 74 })],
      saut: () => [still, body('jump', 0.3, { hop: [0, 26] }), body('double', 0.4, { hop: [26, 52] }), body('fall', 0.42, { hop: [52, 0] }), body('land')],
      griffe: () => [still, body('claw', 0.6, { effect: 'rift' })],
      vision: () => [still, body('receive', 1.5, { effect: 'halo' })],
      soin: () => [still, body('focus', 1.8, { effect: 'halo' })],
    }[id]());
  }

  #still(id, time) { return { sheet: id ? ART.carry : ART.eon, image: id ? `eon-${id}` : 'eon', anim: ART.eon.anims.idle, time }; }

  #play(acts) {
    this.acts = acts; this.index = 0; this.clock = 0; this.slashes = [];
    for (const a of acts) image(a.image);
    this.scarf = new Scarf(easel(this.g), X, GROUND - 26, 0);
    this.stop();
    let last = performance.now();
    const loop = (now) => { this.frame = requestAnimationFrame(loop); this.#step(Math.min(0.05, (now - last) / 1000), now); last = now; };
    this.frame = requestAnimationFrame(loop);
  }

  stop() { cancelAnimationFrame(this.frame); }

  #step(dt, now) {
    if (!this.canvas.isConnected) { this.stop(); return; }
    let act = this.acts[this.index];
    const before = this.clock;
    this.clock += dt;
    if (act.slash && before <= act.at && this.clock > act.at) this.slashes.push({ act, t: 0 });
    if (this.clock >= act.time) { this.clock = 0; this.index = (this.index + 1) % this.acts.length; act = this.acts[this.index]; }
    const { g } = this, { sheet, anim } = act, t = this.clock, k = Math.min(1, t / act.time);
    const at = Math.floor(t * anim.fps), n = anim.start + (anim.loop ? at % anim.count : Math.min(anim.count - 1, at));
    const x = X + (act.from ?? 0) + (act.slide ?? 0) * k, y = GROUND - (act.hop ? act.hop[0] + (act.hop[1] - act.hop[0]) * (act.hop[1] > act.hop[0] ? 1 - (1 - k) ** 2 : k * k) : 0);
    const cols = Math.floor((image(act.image).naturalWidth || sheet.width) / sheet.width);
    const stamp = (alpha, px) => { g.globalAlpha = alpha; if (image(act.image).complete) g.drawImage(image(act.image), (n % cols) * sheet.width, Math.floor(n / cols) * sheet.height, sheet.width, sheet.height, Math.round(px) - sheet.ox, Math.round(y) - sheet.oy, sheet.width, sheet.height); g.globalAlpha = 1; };
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, W, H);
    this.#floor();
    if (act.effect) this.#effect(act.effect, t, k);
    // Les planches « arme en main » reprennent les images d'Eon : son cou est au même endroit.
    const body = sheet === ART.arms ? ART.arms : ART.eon, [nx, ny] = body.necks[n] ?? [body.ox, body.oy - 26];
    this.scarf.update(now, dt, { x: x + nx - body.ox, y: y + ny - body.oy }, 1);
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (act.ghost) for (const back of [44, 26, 12]) if (x - back > X) stamp(0.22, x - back);
    stamp(1, x);
    this.slashes = this.slashes.filter((s) => {
      const f = Math.floor((s.t += dt) * 24);
      if (f >= SLASH_FRAMES) return false;
      const [shape, dx, dy, size] = s.act.slash, cell = size * 2 + 4;
      g.drawImage(once(`${s.act.id}-${shape}-${size}`, () => slashSheet(shape, size, WEAPONS[s.act.id].colors)), f * cell, 0, cell, cell, X + dx - cell / 2, GROUND - dy - cell / 2, cell, cell);
      return true;
    });
  }

  #floor() {
    const { g } = this;
    g.fillStyle = '#2c3a66'; g.fillRect(10, GROUND, W - 20, 1);
    g.fillStyle = '#12163a'; g.fillRect(18, GROUND + 2, W - 36, 1); g.fillRect(34, GROUND + 4, W - 68, 1);
  }

  #effect(kind, t, k) {
    const { g } = this;
    if (kind === 'halo') {
      const r = 14 + 34 * ((t * 0.9) % 1);
      g.globalAlpha = 1 - ((t * 0.9) % 1); g.strokeStyle = '#ffc45a'; g.lineWidth = 1;
      g.beginPath(); g.arc(X, GROUND - 20, r, 0, 7); g.stroke(); g.globalAlpha = 1;
      return;
    }
    const spec = kind === 'wave' ? fx.WAVE : fx.RIFT, sheet = once(kind, kind === 'wave' ? fx.waveSheet : fx.riftSheet);
    const f = kind === 'wave' ? Math.floor(t * 16) % spec.frames : Math.floor(t * 17);
    if (f >= spec.frames) return;
    const x = kind === 'wave' ? X + 16 + t * 110 : X + 34;
    g.globalAlpha = kind === 'wave' ? Math.min(1, (1 - k) * 3) : 1;
    g.drawImage(sheet, f * spec.width, 0, spec.width, spec.height, Math.round(x - spec.width / 2), GROUND - (kind === 'wave' ? 20 : 24) - spec.height / 2, spec.width, spec.height);
    g.globalAlpha = 1;
  }
}
