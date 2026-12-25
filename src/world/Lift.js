import { DEPTH, TILE } from '../data/constants.js';
import { HUE } from '../data/hues.js';
import { audio } from '../core/audio.js';

const SIDE = 128;
const ROCK = ['#07090e', '#0d1118', '#151c28', '#1f2836', '#2c3746'], WOOD = ['#0e0a0c', '#1d1416', '#33221f', '#4c332a', '#6a4a38'];

/** Un morceau de puits : la pierre, deux guides de fer, et un cadre de bois tous les huit pas. */
function shaft(textures) {
  if (textures.exists('puits-defile')) return;
  const tex = textures.createCanvas('puits-defile', SIDE, SIDE), ctx = tex.getContext(), dot = (c, x, y, w = 1, h = 1) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  const hash = (x, y) => { const v = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return v - Math.floor(v); };
  dot(ROCK[1], 0, 0, SIDE, SIDE);
  for (let y = 0; y < SIDE; y += 16) for (let x = (y / 16) % 2 ? -12 : 0; x < SIDE; x += 24) {
    const k = hash(x, y), body = ROCK[k > 0.6 ? 2 : 1];
    dot(body, x + 1, y + 1, 22, 14);
    dot(ROCK[3], x + 2, y + 1, 18, 1); dot(ROCK[0], x, y + 15, 24, 1); dot(ROCK[0], x + 23, y, 1, 16);
    for (let i = 0; i < 9; i++) dot(ROCK[hash(x + i, y + 7) > 0.5 ? 3 : 0], x + 2 + Math.floor(hash(x, y + i) * 19), y + 3 + Math.floor(hash(x + i, y) * 11), hash(i, x) > 0.6 ? 2 : 1, 1);
  }
  for (const y of [52, 116]) { dot(WOOD[0], 0, y - 1, SIDE, 10); dot(WOOD[2], 0, y, SIDE, 7); dot(WOOD[4], 0, y, SIDE, 1); dot(WOOD[3], 0, y + 1, SIDE, 2); for (let x = 5; x < SIDE; x += 32) { dot(WOOD[0], x, y + 2, 3, 3); dot('#8a98a8', x, y + 2); } }
  for (const x of [22, 104]) { dot('#0a0c12', x - 1, 0, 6, SIDE); dot('#3a4654', x, 0, 3, SIDE); dot('#7c8a96', x, 0, 1, SIDE); }
  tex.refresh();
}

/**
 * La cage qui remonte. L'arène ne bouge pas : c'est le puits qui défile derrière, avec ses
 * lampes. Plus elle monte, plus il fait jour.
 */
export class Lift {
  constructor(scene, field) {
    shaft(scene.textures);
    Object.assign(this, { scene, field, speed: 0, goal: 0, rise: 0, clock: 0 });
    const w = field.right - field.left + 2 * TILE, h = field.floor - field.top + 2 * TILE;
    this.back = scene.add.tileSprite(field.left - TILE, field.top - TILE, w, h, 'puits-defile').setOrigin(0).setDepth(DEPTH.wall + 1).setAlpha(0);
    this.lamps = [0, 1, 2].map((i) => {
      const x = i % 2 ? field.right - 26 : field.left + 26;
      return { x, y: field.top + (i / 3) * h, glow: scene.add.image(x, 0, 'glow-warm').setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.wall + 2).setAlpha(0), light: scene.lighting.add({ x, y: 0, radius: 118, power: 0, hue: HUE.flamme, mist: 1.3 }) };
    });
    this.dark = scene.lighting.alpha;
    this.lit = 1;
  }

  start() { this.goal = 150; audio.play('treuil'); this.scene.effects.shake(3, 0.6); }
  stop() { this.goal = 0; audio.play('fracas', { near: 0.6 }); this.scene.effects.shake(5, 0.5); }

  /** `day` : de 0 (au fond) à 1 (le jour). `lit` : ce qu'il reste de ses lampes. */
  update(dt, day) {
    const { scene, field, back } = this, h = field.floor - field.top + 90;
    this.clock += dt;
    this.speed += (this.goal - this.speed) * Math.min(1, dt * 0.8);
    this.rise += this.speed * dt;
    back.setAlpha(Math.min(1, back.alpha + dt * 1.6));
    back.tilePositionY = -Math.round(this.rise);
    for (const l of this.lamps) {
      l.y += this.speed * dt;
      if (l.y > field.floor + 46) l.y -= h;
      const inside = l.y > field.top && l.y < field.floor, power = inside ? this.lit * (0.95 + Math.sin(this.clock * 9 + l.x) * 0.05) : 0;
      l.glow.setY(l.y).setAlpha(power * 0.8);
      Object.assign(l.light, { y: l.y, power });
    }
    scene.lighting.alpha += (this.dark * (1 - 0.72 * day) + (this.lit < 1 ? 0.16 * (1 - this.lit) : 0) - scene.lighting.alpha) * Math.min(1, dt * 1.4);
    if (this.speed > 40 && Math.random() < dt * 5) scene.effects.puffs.emitParticleAt(field.left + Math.random() * (field.right - field.left), field.top + 8, 1);
    if (this.speed > 40 && (this.jolt = (this.jolt ?? 2) - dt) < 0) { this.jolt = 2.6 + Math.random() * 2; scene.effects.shake(1.3, 0.16); audio.play('treuil', { near: 0.35 }); }
  }
}
