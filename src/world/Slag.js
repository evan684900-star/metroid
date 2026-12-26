import { TILE, DEPTH } from '../data/constants.js';
import { HUE } from '../data/hues.js';

const FLAKES = [0x20242e, 0x3a4250, 0x5a6474, 0x8a98a8];

/** Le schiste vu de l'intérieur : ce qu'Eon remue en y nageant, et ce qui s'écoule quand il en sort. */
export class Slag {
  constructor(scene, grid) {
    this.scene = scene;
    this.grid = grid;
    this.any = grid.rows.some((row) => row.includes(2));
    if (!this.any) return;
    this.wake = scene.add.particles(0, 0, 'dot2', { emitting: false, lifespan: { min: 240, max: 620 }, speed: { min: 10, max: 70 }, alpha: { start: 0.9, end: 0 }, tint: FLAKES }).setDepth(DEPTH.player + 1);
    this.glow = scene.add.image(0, 0, 'glow-cold').setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.glow).setScale(0.7).setAlpha(0);
    this.light = scene.lighting.add({ hue: HUE.sorts, x: 0, y: 0, radius: 70, power: 0 });
    this.trail = 0;
    const { player } = scene;
    const spray = (dx, dy, n) => { const { effects } = scene; for (let i = 0; i < n; i++) effects.burst(player.x + (Math.random() - 0.5) * 16, player.y - 10 - dy * 10, FLAKES, 2, dx > 0.3 ? 1 : dx < -0.3 ? -1 : 0); };
    player.on('plunged', (dx, dy) => { spray(-dx, -dy, 7); scene.effects.spell('eau', player.x, player.y - 11, 'os', { scale: 0.8, power: 0.4 }); scene.effects.shake(1.4, 0.1); });
    player.on('surfaced', (dx, dy) => { spray(dx, dy, 10); scene.effects.spell('eau', player.x, player.y - 11, 'or', { scale: 1.1, power: 0.5 }); scene.effects.shake(1.8, 0.12); });
    player.on('burrowing', () => { this.trail = 1; });
  }

  update(dt, player, time) {
    if (!this.any) return;
    const { under } = player, { velocity } = player.body;
    this.glow.setPosition(player.x, player.y - 12).setAlpha(this.glow.alpha + ((under ? 0.75 + Math.sin(time * 0.01) * 0.1 : 0) - this.glow.alpha) * Math.min(1, dt * 12));
    this.light.x = player.x; this.light.y = player.y - 12;
    this.light.power += ((under ? 0.95 : 0) - this.light.power) * Math.min(1, dt * 12);
    player.sink(under);
    if (!under) return;
    const speed = Math.hypot(velocity.x, velocity.y);
    for (let i = 0; i < 3; i++) if (Math.random() < dt * speed * 0.22) this.wake.emitParticleAt(player.x - velocity.x * 0.05 + (Math.random() - 0.5) * 14, player.y - 12 - velocity.y * 0.05 + (Math.random() - 0.5) * 14, 1);
  }
}
