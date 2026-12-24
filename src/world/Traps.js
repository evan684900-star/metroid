import { TILE, DEPTH } from '../data/constants.js';
import { place } from '../art/kit.js';
import { paint, hash } from '../art/pixels.js';
import { audio } from '../core/audio.js';

const CRUMBLE = 0.7;        // secondes entre le premier pas et la chute de la dalle
const STONE = [0x0a0712, 0x2c1f3d, 0x655074, 0xb9a7b4, 0xe8b86c];

/** Rangée d'épines de pierre, toutes différentes. */
function spikes(w) {
  const W = w * TILE, H = 20;
  return paint(W, H, (x, y) => {
    let best = -1;
    for (let i = -1; i <= W / 6; i++) {
      const cx = i * 6 + 3 + (hash(i, w, 71) - 0.5) * 4, tall = 9 + hash(i, w, 72) * 10, lean = (hash(i, w, 73) - 0.5) * 6;
      const up = H - y; if (up > tall) continue;
      const t = up / tall, d = x - cx - lean * t, half = 3.4 * (1 - t) + 0.3;
      if (Math.abs(d) > half) continue;
      best = Math.max(best, up > tall - 2.4 ? 4 : d < -half * 0.2 ? 3 : d < half * 0.45 ? 2 : 1);
    }
    return best < 0 ? -1 : STONE[best];
  });
}

/** Pièges du décor : épines (retour au dernier sol sûr) et dalles qui s'effondrent. */
export class Traps {
  constructor(scene, { thorns = [], crumbles = [] }) {
    this.scene = scene;
    this.beds = thorns.map(([x, y, w]) => {
      const key = `spikes-${w}`;
      if (!scene.textures.exists(key)) scene.textures.addCanvas(key, spikes(w));
      scene.add.image(x * TILE, y * TILE + 2, key).setOrigin(0, 1).setDepth(DEPTH.terrain - 1);
      return new Phaser.Geom.Rectangle(x * TILE + 2, y * TILE - 11, w * TILE - 4, 11);
    });
    this.slabs = crumbles.map(([x, y, w]) => {
      const cx = (x + w / 2) * TILE, top = y * TILE;
      const image = place(scene, `platform-${w}-1`, cx, top, DEPTH.propsFront).setTint(0xc9a6b4);
      const zone = scene.add.zone(cx, top + 4, w * TILE, 8);
      scene.physics.add.existing(zone, true);
      return Object.assign(zone, { slab: { image, zone, top, home: image.y, x: cx, state: 'solide', clock: 0, w } });
    });
  }

  collideWith(player) {
    if (!this.slabs.length) return;
    this.scene.physics.add.collider(player, this.slabs, (a, b) => this.#tread((a.slab ? a : b).slab), (a, b) => {
      const { slab } = a.slab ? a : b, { body } = player;
      return slab.state !== 'tombée' && !player.dropping && body.velocity.y >= 0 && body.prev.y + body.height <= slab.top + 2;
    });
  }

  #tread(slab) {
    if (slab.state !== 'solide') return;
    slab.state = 'tremble';
    slab.clock = 0;
    audio.play('step');
    audio.play('ronces', { near: 0.4, rate: 0.7 });
  }

  /** Vrai si le corps touche des épines. */
  pierces(body) { return this.beds.some((bed) => Phaser.Geom.Intersects.RectangleToRectangle(bed, new Phaser.Geom.Rectangle(body.x, body.y, body.width, body.height))); }

  update(dt, effects) {
    for (const { slab } of this.slabs) {
      slab.clock += dt;
      const { image } = slab;
      if (slab.state === 'tremble') {
        image.x = Math.round(slab.x + Math.sin(slab.clock * 70) * 1.4);
        if (Math.random() < dt * 24) effects.puffs.emitParticleAt(slab.x + (Math.random() - 0.5) * slab.w * TILE, slab.top + 8, 1);
        if (slab.clock > CRUMBLE) { slab.state = 'tombée'; slab.clock = 0; slab.speed = 0; audio.play('hit-fer', { near: 0.35, rate: 0.6 }); }
      } else if (slab.state === 'tombée') {
        slab.speed += 900 * dt;
        image.y += slab.speed * dt;
        image.setAlpha(Math.max(0, 1 - slab.clock * 1.8));
        if (slab.clock > 2.4) { slab.state = 'solide'; image.setPosition(slab.x, slab.home); this.scene.tweens.add({ targets: image, alpha: { from: 0, to: 1 }, duration: 260 }); }
      }
    }
  }
}
