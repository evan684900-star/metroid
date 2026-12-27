import { ART } from '../../art/manifest.js';
import { slashSheet, SLASH_FRAMES } from '../../art/slash.js';
import { dye, recipe } from '../../art/dyes.js';
import * as fx from '../../art/fx.js';
import { arrow, rift, RIFT } from '../../art/armory.js';
import { save } from '../../core/save.js';
import { WEAPONS } from '../../data/weapons.js';
import { piece } from '../../data/wardrobe.js';
import { Scarf } from '../../life/Scarf.js';
import { Aura } from '../../life/Aura.js';
import { Bounce } from '../../life/Bounce.js';
import { Shed } from '../../life/Shed.js';
import { MANNERS, hatManners } from '../../data/manners.js';
import { FALLS } from '../../life/Trail.js';
import { tinted } from '../thumbs.js';
import { h } from '../dom.js';

// Deux cadrages : large pour les gestes, serré pour les tenues.
const WIDE = { W: 190, H: 108, X: 78, GROUND: 92 }, CLOSE = { W: 124, H: 86, X: 58, GROUND: 77 };
const REST = 0.55, RUN = 150;
const FEW = 220;                        // images teintes gardées en mémoire

const images = new Map();
const image = (name) => { if (!images.has(name)) images.set(name, Object.assign(new Image(), { src: `assets/art/${name}.png` })); return images.get(name); };
const drawn = new Map();
const once = (key, make) => { if (!drawn.has(key)) drawn.set(key, make()); return drawn.get(key); };
const css = (n) => `#${n.toString(16).padStart(6, '0')}`;

/** Un pinceau qui retient ses touches, pour qu'on les pose devant ou derrière Eon. */
function pen() {
  const rects = [], self = { x: 0, y: 0 };
  let ink = '#000';
  for (const name of ['setDepth', 'setVisible', 'setAlpha']) self[name] = () => self;
  return Object.assign(self, {
    clear() { rects.length = 0; return self; },
    setPosition(x, y) { self.x = x; self.y = y; return self; },
    fillStyle(c) { ink = css(c); return self; },
    fillRect(...r) { rects.push([ink, ...r]); return self; },
    paint(g) { g.setTransform(1, 0, 0, 1, self.x, self.y); for (const [c, ...r] of rects) { g.fillStyle = c; g.fillRect(...r); } g.setTransform(1, 0, 0, 1, 0, 0); },
  });
}
/** Fait croire à l'écharpe et à l'auréole qu'elles sont dans le jeu. */
const easel = { add: { graphics: pen } };

/** Une petite scène où Eon montre un geste, une arme, un pouvoir ou une tenue. */
export class Showcase {
  constructor() {
    this.canvas = h('canvas', { class: 'showcase', width: WIDE.W, height: WIDE.H });
    this.canvas.setAttribute('aria-hidden', 'true');
    this.g = this.canvas.getContext('2d');
    this.skins = new Map();
  }

  /** L'enchaînement d'une arme, telle qu'Eon la porte. */
  weapon(id, worn = save.data.worn) { this.#wear(worn, id); this.#play([this.#still(id, REST), ...this.#strokes(id)]); }

  /** Eon essaie une tenue ; `slot` : le rayon à mettre en valeur. */
  outfit(worn, slot) {
    const held = save.data.weapon ?? (slot === 'reflet' ? 'epee' : null), body = this.#bodies(held);
    this.#wear(worn, held);
    const still = this.#still(held, 1.6), run = body('run', 1.5, { run: true });
    this.#play({
      reflet: () => [this.#still(held, REST), ...this.#strokes(held)],
      sillage: () => [body('run', 1.8, { run: true }), body('dash', 0.32, { slide: 74, ghost: true }), body('idle', 0.6, { from: 74 })],
    }[slot]?.() ?? [still, run, this.#still(held, 0.7), body('jump', 0.3, { hop: [0, 20] }), body('fall', 0.34, { hop: [20, 0] }), body('land')], ['reflet', 'sillage'].includes(slot) ? WIDE : CLOSE);
  }

  /** Un savoir-faire commun à toutes les armes, montré avec celle qu'il tient. */
  craft(id) {
    const { weapon, weapons } = save.data, w = WEAPONS[weapon], other = weapons.find((o) => o !== weapon) ?? weapon, act = this.#act;
    this.#wear(save.data.worn, weapon);
    for (const o of [weapon, other]) this.dyes[o] = recipe(save.data.worn, o);
    this.#play({
      parade: () => [this.#still(weapon, 0.8), act(weapon, w.chain[0], 0.5)],
      envolee: () => [this.#still(weapon, REST), act(weapon, w.up), { ...act(weapon, w.air), hop: [0, 26] }, { ...act(weapon, w.air), hop: [26, 0] }],
      releve: () => [this.#still(weapon, REST), act(weapon, w.chain[0], w.chain[0].next), act(other, WEAPONS[other].chain.at(-1)), this.#still(other, REST)],
      treizieme: () => [this.#still(weapon, REST), act(weapon, w.chain[0], w.chain[0].next), act(weapon, w.up), { ...act(weapon, w.heavy), effect: 'halo' }],
    }[id]());
  }

  power(id) {
    const held = save.data.weapon, body = this.#bodies(held), still = this.#still(held, 0.9);
    this.#wear(save.data.worn, held);
    this.#play({
      onde: () => [still, body('cast', 1.1, { effect: 'wave' })],
      dash: () => [still, body('dash', 0.32, { slide: 74, ghost: true }), body('idle', 0.7, { from: 74 })],
      saut: () => [still, body('jump', 0.3, { hop: [0, 26] }), body('double', 0.4, { hop: [26, 52] }), body('fall', 0.42, { hop: [52, 0] }), body('land')],
      griffe: () => [still, body('claw', 0.6, { effect: 'rift' })],
      gerbe: () => [still, body('cast', 1, { effect: 'column' })],
      glas: () => [still, body('jump', 0.3, { hop: [0, 46] }), body('apex', 0.14, { hop: [46, 46] }), body('fall', 0.12, { hop: [46, 0] }), body('land', 0.5, { effect: 'halo' })],
      faille: () => [still, body('claw', 0.4, { effect: 'door' }), body('run', 0.5, { slide: 74, effect: 'door' }), body('idle', 0.4, { from: 74, effect: 'door' }), body('dash', 0.16, { from: 74, slide: -74, ghost: true }), still],
      ricochet: () => [still, body('jump', 0.3, { hop: [0, 34] }), body('apex', 0.6, { hop: [34, 34], effect: 'halo' }), body('double', 0.4, { hop: [34, 62], slide: 30 }), body('fall', 0.42, { hop: [62, 0], from: 30 }), body('land', 0.3, { from: 30 })],
      vision: () => [still, body('receive', 1.5, { effect: 'halo' })],
      essor: () => [still, body('jump', 0.3, { hop: [0, 40] }), body('hang', 1.4, { hop: [40, 0] }), body('land')],
      suspens: () => [still, body('receive', 1.5, { effect: 'halo' })],
      braise: () => [still, body('gaze', 1.6, { effect: 'halo' })],
      double: () => [still, body('dash', 0.32, { slide: 74, ghost: true }), body('idle', 0.7, { from: 74 }), still],
      filin: () => [still, body('jump', 0.24, { hop: [0, 34] }), body('hang', 0.3, { hop: [34, 28] }), body('double', 0.5, { hop: [28, 58] }), body('fall', 0.42, { hop: [58, 0] }), body('land')],
      plongee: () => [still, body('dash', 0.2, { hop: [0, -34] }), body('dash', 0.34, { hop: [-34, -34], slide: 60 }), body('double', 0.42, { hop: [-34, 44], from: 60 }), body('fall', 0.4, { hop: [44, 0], from: 60 }), body('land', undefined, { from: 60 })],
      autrefois: () => [still, body('receive', 1.4, { effect: 'halo' }), still],
      canari: () => [still, body('gaze', 1.6, { effect: 'halo' })],
      envers: () => [still, body('receive', 0.8, { effect: 'halo' }), body('jump', 0.3, { hop: [0, 40] }), body('fall', 0.4, { hop: [40, 0] }), body('land')],
      soin: () => [still, body('focus', 1.8, { effect: 'halo' })],
    }[id]());
  }

  #wear(worn, held) {
    this.held = held;
    this.dyes = { null: recipe(worn, null), [held]: recipe(worn, held) };
    this.skins.clear();
    this.worn = worn;
    this.reflet = piece(worn, 'reflet');
    this.sillage = piece(worn, 'sillage');
    this.hat = piece(worn, 'coiffe').id;
    this.pet = piece(worn, 'compagnon').id;
    if (this.hat !== 'aucune') image(`coiffe-${this.hat}`);
    if (this.pet !== 'aucun') image('familiers');
  }

  #act = (id, move, part = 1) => {
    const sheet = ART.arms[id], a = sheet.anims[move.anim], span = a.count / a.fps;
    return { sheet, body: sheet, image: `coups-${id}`, dyed: id, anim: a, time: span * part, slash: move.slash, shoots: move.arrows, at: move.hit[0] * span, id };
  };

  #strokes(id) {
    const w = WEAPONS[id];
    return [...w.chain, w.up, w.heavy].flatMap((move) => {
      const rest = move === w.chain.at(-1) || move === w.up || move === w.heavy;
      return [this.#act(id, move, rest ? 1 : move.next), ...(rest ? [this.#still(id, REST)] : [])];
    });
  }
  #bodies(held) { return (name, time, more = {}) => { const a = ART.eon.anims[name]; return { ...this.#skin(held), anim: a, time: time ?? a.count / a.fps, ...more }; }; }
  #skin(held) { return held ? { sheet: ART.carry, body: ART.eon, image: `eon-${held}`, dyed: held } : { sheet: ART.eon, body: ART.eon, image: 'eon', dyed: null }; }
  #still(held, time) { return { ...this.#skin(held), anim: ART.eon.anims.idle, time }; }

  #play(acts, box = WIDE) {
    const { X, GROUND } = this.box = box;
    if (this.canvas.width !== box.W) Object.assign(this.canvas, { width: box.W, height: box.H });
    this.g.imageSmoothingEnabled = false;
    this.acts = acts; this.index = 0; this.clock = 0; this.slashes = []; this.sown = []; this.mile = 0;
    for (const a of acts) image(a.image);
    this.scarf = new Scarf(easel, X, GROUND - 26, 0).wear(this.worn);
    this.aura = new Aura(easel);
    const ring = piece(this.worn, 'aureole');
    this.aura.wear(ring.around);
    this.bounce = new Bounce();
    this.bounce.wear(hatManners(this.hat));
    this.sheds = [[MANNERS.manteau[piece(this.worn, 'manteau').id]], [MANNERS.aureole[ring.id], ring.light], [hatManners(this.hat).sheds]].map((k) => new Shed(easel).wear(...k));
    this.stop();
    let last = performance.now();
    const loop = (now) => { this.frame = requestAnimationFrame(loop); this.#step(Math.min(0.05, (now - last) / 1000), now); last = now; };
    this.frame = requestAnimationFrame(loop);
  }

  stop() { cancelAnimationFrame(this.frame); }

  /** Une image de la planche, peinte aux couleurs de la tenue. */
  #cel(act, n) {
    const key = `${act.image}:${n}`, sheet = image(act.image);
    if (this.skins.has(key)) return this.skins.get(key);
    if (!sheet.complete || !sheet.naturalWidth) return null;
    const { width: w, height: t } = act.sheet, cols = Math.floor(sheet.naturalWidth / w), cel = dye(sheet, this.dyes[act.dyed], [(n % cols) * w, Math.floor(n / cols) * t, w, t]);
    if (this.skins.size > FEW) this.skins.clear();
    this.skins.set(key, cel);
    return cel;
  }

  #step(dt, now) {
    if (!this.canvas.isConnected) { this.stop(); return; }
    let act = this.acts[this.index];
    const before = this.clock;
    this.clock += dt;
    if ((act.slash || act.shoots) && before <= act.at && this.clock > act.at) this.slashes.push({ act, t: 0 });
    if (this.clock >= act.time) { this.clock = 0; this.index = (this.index + 1) % this.acts.length; act = this.acts[this.index]; }
    const { g } = this, { W, H, X, GROUND } = this.box, { sheet, anim, body } = act, t = this.clock, k = Math.min(1, t / act.time), run = act.run ? RUN : 0;
    const at = Math.floor(t * anim.fps), n = anim.start + (anim.loop ? at % anim.count : Math.min(anim.count - 1, at));
    const x = X + (act.from ?? 0) + (act.slide ?? 0) * k, y = GROUND - (act.hop ? act.hop[0] + (act.hop[1] - act.hop[0]) * (act.hop[1] > act.hop[0] ? 1 - (1 - k) ** 2 : k * k) : 0);
    const stamp = (alpha, px) => { const cel = this.#cel(act, n); if (!cel) return; g.globalAlpha = alpha; g.drawImage(cel, Math.round(px) - sheet.ox, Math.round(y) - sheet.oy); g.globalAlpha = 1; };
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, W, H);
    this.mile += run * dt;
    this.#floor();
    if (act.effect) this.#effect(act.effect, t, k);
    const [nx, ny] = body.necks[n] ?? [body.ox, body.oy - 26], head = body.heads[n];
    if (run) for (const p of this.scarf.points) { p.x -= run * dt * 0.5; p.px -= run * dt * 0.5; }
    this.scarf.update(now, dt, { x: x + nx - body.ox, y: y + ny - body.oy }, 1);
    this.aura.update(now, x + (head?.[0] ?? 0), y + (head?.[1] ?? -34));
    this.aura.back.paint(g);
    this.scarf.g.paint(g);
    this.#sow(dt, act, x, y);
    if (act.ghost) [44, 26, 12].forEach((back, i) => { if (x - back > X) stamp(0.22, x - back); if (this.sillage.ghosts && x - back > X) { g.globalCompositeOperation = 'source-atop'; g.globalAlpha = 0.18; g.fillStyle = css(this.sillage.ghosts[i % 2]); g.fillRect(x - back - 14, y - 44, 28, 44); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; } });
    stamp(1, x);
    const stride = act.run ? (at % anim.count) / anim.count : null, vy = act.hop ? (act.hop[0] - act.hop[1]) / act.time * 2 : 0;
    this.#hat(dt, x, y, head, { drift: run, stride, vy, grounded: !act.hop });
    this.aura.front.paint(g);
    const top = { x: x + (head?.[0] ?? 0), y: y + (head?.[1] ?? -34) };
    for (const shed of this.sheds) { shed.update(dt, { x, y }, top, 1, run || Math.abs(vy), run * 0.7); shed.g.paint(g); }
    this.#pet(now, x, y);
    this.slashes = this.slashes.filter((s) => {
      if (s.act.shoots) {                                     // une flèche s'en va
        const up = s.act.anim === ART.arms[s.act.id].anims[WEAPONS[s.act.id].up.anim], far = 24 + (s.t += dt) * 420;
        if (up) { g.save(); g.translate(X, GROUND - far - 14); g.rotate(-Math.PI / 2); }
        g.drawImage(once('fleche', arrow), up ? 0 : X + far, up ? 0 : GROUND - 26);
        if (up) g.restore();
        return far < W;
      }
      const f = Math.floor((s.t += dt) * 24);
      if (f >= SLASH_FRAMES) return false;
      const [shape, dx, dy, size] = s.act.slash, cell = size * 2 + 4, colors = this.reflet.colors ?? WEAPONS[s.act.id].colors;
      g.drawImage(once(`${colors}-${shape}-${size}`, () => slashSheet(shape, size, colors)), f * cell, 0, cell, cell, X + dx - cell / 2, GROUND - dy - cell / 2, cell, cell);
      return true;
    });
  }

  #hat(dt, x, y, head, moves) {
    if (this.hat === 'aucune' || !head) return;
    const { size, ox, oy, swings } = ART.hats, sheet = image(`coiffe-${this.hat}`), [hx, hy, pose] = head;
    this.bounce.step(dt, moves);
    if (!sheet.complete || !sheet.naturalWidth) return;
    const n = pose * swings + this.bounce.frame(swings), cols = Math.floor(sheet.naturalWidth / size);
    this.g.drawImage(sheet, (n % cols) * size, Math.floor(n / cols) * size, size, size, Math.round(x) + hx - ox, Math.round(y) + hy - oy - this.bounce.height, size, size);
  }

  #pet(now, x, y) {
    if (this.pet === 'aucun') return;
    const { width: w, height: t, anims } = ART.pets, a = anims[this.pet], sheet = image('familiers'), s = now / 1000;
    if (!sheet.complete || !sheet.naturalWidth) return;
    const n = a.start + Math.floor(s * a.fps) % a.count, cols = Math.floor(sheet.naturalWidth / w);
    this.g.drawImage(sheet, (n % cols) * w, Math.floor(n / cols) * t, w, t, Math.round(x - 34 + Math.sin(s * 0.9) * 5 - w / 2), Math.round(y - 40 + Math.sin(s * 2.1) * 4 - t / 2), w, t);
  }

  /** Le sillage : les mêmes chutes que dans le jeu, simulées à la main. */
  #sow(dt, act, x, y) {
    const { shape, colors, move } = this.sillage, { g } = this;
    if (!shape) return;
    const fall = FALLS[move], pick = ([a, b]) => a + Math.random() * (b - a);
    if (act.run || act.slide) for (let i = Math.random() < (act.slide ? 0.9 : 0.42) ? 1 : 0; i > 0; i--) this.sown.push({ x: x - 4 + Math.random() * 10, y: y - 4 - Math.random() * 18, vx: pick(fall.speedX) - (act.run ? RUN * 0.7 : 0), vy: pick(fall.speedY), life: 0, span: fall.lifespan / 1000 * (0.6 + Math.random() * 0.4), image: tinted(shape, colors[Math.floor(Math.random() * colors.length)]) });
    this.sown = this.sown.filter((p) => {
      p.life += dt; p.vy += fall.gravityY * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      if (p.life > p.span) return false;
      g.globalAlpha = 1 - (p.life / p.span) ** 2;
      g.drawImage(p.image, Math.round(p.x), Math.round(p.y));
      g.globalAlpha = 1;
      return true;
    });
  }

  #floor() {
    const { g } = this, { W, GROUND } = this.box;
    g.fillStyle = '#2c3a66'; g.fillRect(10, GROUND, W - 20, 1);
    g.fillStyle = '#12163a'; g.fillRect(18, GROUND + 2, W - 36, 1); g.fillRect(34, GROUND + 4, W - 68, 1);
    g.fillStyle = '#4d5f8f';
    for (let i = 0; i < 6; i++) { const u = ((i * 31 - this.mile) % (W - 4) + W - 4) % (W - 4); if (u > 14 && u < W - 24) g.fillRect(Math.round(u), GROUND, 5 + (i % 3) * 3, 1); }
  }

  #effect(kind, t, k) {
    const { g } = this, { X, GROUND } = this.box;
    if (kind === 'halo') {
      const r = 14 + 34 * ((t * 0.9) % 1);
      g.globalAlpha = 1 - ((t * 0.9) % 1); g.strokeStyle = '#ffc45a'; g.lineWidth = 1;
      g.beginPath(); g.arc(X, GROUND - 20, r, 0, 7); g.stroke(); g.globalAlpha = 1;
      return;
    }
    if (kind === 'column') {
      for (let i = 0; i < 12; i++) { const u = (t * 2.2 + i / 12) % 1; g.globalAlpha = (1 - u) * Math.min(1, (1 - k) * 3); g.fillStyle = ['#aef5e6', '#4fd0c8', '#ffffff'][i % 3]; g.fillRect(Math.round(X + 26 + Math.sin(i * 2.4 + u * 5) * 9), Math.round(GROUND - u * 84), 2, 5); }
      g.globalAlpha = 1;
      return;
    }
    if (kind === 'door') { g.drawImage(once('door', rift), Math.floor(t * 11) % 4 * RIFT[0], 0, RIFT[0], RIFT[1], X - 13, GROUND - 44, RIFT[0], RIFT[1]); return; }
    const spec = kind === 'wave' ? fx.WAVE : fx.RIFT, sheet = once(kind, kind === 'wave' ? fx.waveSheet : fx.riftSheet);
    const f = kind === 'wave' ? Math.floor(t * 16) % spec.frames : Math.floor(t * 17);
    if (f >= spec.frames) return;
    const x = kind === 'wave' ? X + 16 + t * 110 : X + 34;
    g.globalAlpha = kind === 'wave' ? Math.min(1, (1 - k) * 3) : 1;
    g.drawImage(sheet, f * spec.width, 0, spec.width, spec.height, Math.round(x - spec.width / 2), GROUND - (kind === 'wave' ? 20 : 24) - spec.height / 2, spec.width, spec.height);
    g.globalAlpha = 1;
  }
}
