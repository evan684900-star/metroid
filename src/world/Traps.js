import { TILE, DEPTH } from '../data/constants.js';
import { place, slab } from '../art/kit.js';
import { paint, hash } from '../art/pixels.js';
import { audio } from '../core/audio.js';

const CRUMBLE = 0.7;        // secondes entre le premier pas et la chute de la dalle
export const BEAT = 2.6;    // le Cœur de l'Abîme bat toutes les 2,6 secondes
const OUT = [0.42, 0.9];    // part du battement où les épines vivantes sont sorties
const STONE = [0x0a0712, 0x2c1f3d, 0x655074, 0xb9a7b4, 0xe8b86c];
const THORN = {
  racine: [0x06090c, 0x182623, 0x3d5542, 0x91a577, 0xd6f29a], roche: [0x0b0708, 0x2c1d18, 0x684a34, 0xc09c66, 0x6fd6d2],
  houille: [0x07090e, 0x1f2734, 0x4c5a68, 0xa4b0ae, 0xffc860], schiste: [0x0b0912, 0x312d3f, 0x6e697c, 0xcfccc8, 0xffa03c], coron: [0x1a2546, 0x5c7a96, 0xa8c4d8, 0xf6faf6, 0xffffff],
  beffroi: [0x130a18, 0x5c3644, 0xb07e66, 0xf8d484, 0xfffdee], mure: [0x070608, 0x2e2a2c, 0x6a6254, 0xc0b898, 0xe8e2be], envers: [0x2c2840, 0x625c7a, 0xa6a2b2, 0xeeecea, 0xfdfbf4],
  taille: [0x05050a, 0x272b3e, 0x5b6379, 0xd3d8dc, 0xff9d72], marbre: [0x100d12, 0x352b30, 0x78665f, 0xcdb893, 0xfff2b8], chair: [0x0c0408, 0x541a2a, 0xac4c46, 0xffd8a8, 0xffe08a],
};

/** Rangée d'épines de pierre, toutes différentes. */
function spikes(w, colors) {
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
    return best < 0 ? -1 : colors[best];
  });
}

/** Pièges du décor : épines (retour au dernier sol sûr) et dalles qui s'effondrent. */
export class Traps {
  constructor(scene, { thorns = [], crumbles = [], theme }) {
    this.scene = scene;
    const style = theme?.style;
    this.beds = thorns.map(([x, y, w, alive]) => {
      const key = `spikes-${style ?? 'x'}-${w}`;
      if (!scene.textures.exists(key)) scene.textures.addCanvas(key, spikes(w, THORN[style] ?? STONE));
      const image = scene.add.image(x * TILE, y * TILE + 2, key).setOrigin(0, 1).setDepth(DEPTH.terrain - 1);
      return Object.assign(new Phaser.Geom.Rectangle(x * TILE + 2, y * TILE - 11, w * TILE - 4, 11), { image, floor: y * TILE + 2, alive: !!alive, out: 1 });
    });
    this.beat = 0;
    this.slabs = crumbles.map(([x, y, w]) => {
      const cx = (x + w / 2) * TILE, top = y * TILE;
      const image = place(scene, slab(style, w, 1), cx, top, DEPTH.propsFront).setTint(0xc9a6b4);
      const zone = scene.add.zone(cx, top + 4, w * TILE, 8);
      scene.physics.add.existing(zone, true);
      return Object.assign(zone, { slab: { image, zone, top, home: image.y, x: cx, state: 'solide', clock: 0, w } });
    });
  }

  collideWith(player) {
    if (!this.slabs.length) return;
    this.scene.physics.add.collider(player, this.slabs, (a, b) => { const { slab: under } = a.slab ? a : b; player.perch = under.zone.body; this.#tread(under); }, (a, b) => {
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
  pierces(body) { return this.beds.some((bed) => bed.out > 0.6 && Phaser.Geom.Intersects.RectangleToRectangle(bed, new Phaser.Geom.Rectangle(body.x, body.y, body.width, body.height))); }

  update(dt, effects) {
    this.beat = (this.beat + dt / BEAT) % 1;
    for (const bed of this.beds) {
      if (!bed.alive) continue;
      const want = this.beat > OUT[0] && this.beat < OUT[1] ? 1 : this.beat > OUT[0] - 0.16 && this.beat <= OUT[0] ? 0.28 : 0;      // elles pointent avant de jaillir
      bed.out += (want - bed.out) * Math.min(1, dt * (want === 1 ? 26 : 9));
      bed.image.y = bed.floor + (1 - bed.out) * 20;
    }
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
