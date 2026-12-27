import { TILE, DEPTH } from '../data/constants.js';
import { HUE } from '../data/hues.js';
import { settings } from '../core/settings.js';
import { audio } from '../core/audio.js';
import { bus } from '../core/bus.js';

const HUSH = 3.2;            // secondes entre le silence de l'oiseau et le feu
const SWEEP = 620;           // vitesse du front de flamme, en pixels par seconde
const BURN = 34;
const inside = (r, x, y) => x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h;
const box = ([x, y, w, h]) => ({ x: x * TILE, y: y * TILE, w: w * TILE, h: h * TILE });

/**
 * Le grisou. Il s'amasse, l'oiseau se tait, et le feu traverse la galerie d'un bout à
 * l'autre. On survit dans une niche, dans le schiste, ou ailleurs. Rien d'autre ne prévient
 * que le silence : la flamme des lampes bleuit à peine.
 *
 * gas : { x, y, w, h, every, phase, from } en tuiles ; refuges : [x, y, w, h].
 */
export class Gas {
  constructor(scene, { gas = [], refuges = [] }) {
    this.scene = scene;
    this.refuges = refuges.map((r) => Object.assign(box(r), {
      glow: scene.lighting.add({ hue: HUE.or, x: (r[0] + r[2] / 2) * TILE, y: (r[1] + r[3] - 1.6) * TILE, radius: 58, power: 0.55, flicker: 0.05 }),
    }));
    this.pools = gas.map((g, i) => {
      const area = box([g.x, g.y, g.w, g.h]);
      return {
        ...area, every: g.every ?? 9, from: g.from ?? (i % 2 ? -1 : 1), clock: g.phase ?? 1, state: 'calme', front: 0, burnt: false,
        haze: scene.add.rectangle(area.x, area.y, area.w, area.h, 0x4a78ff, 0).setOrigin(0).setDepth(DEPTH.fx - 1).setBlendMode(Phaser.BlendModes.ADD),
        light: scene.lighting.add({ hue: HUE.braise, x: 0, y: area.y + area.h / 2, radius: 190, power: 0, mist: 1.6 }),
      };
    });
  }

  /** L'air où se tient Eon : 'calme', 'grisou' (l'oiseau se tait) ou 'feu'. */
  around(x, y) { return this.pools.find((p) => inside(p, x, y))?.state ?? 'calme'; }
  sheltered(player) { return player.under || this.refuges.some((r) => inside(r, player.x, player.y - 12)); }

  /** Met le feu tout de suite, d'où que ce soit : le Grisou s'en sert. */
  light(pool = this.pools[0], from = 1) { Object.assign(pool, { state: 'feu', from, front: 0, burnt: false }); audio.play('coup-de-grisou'); this.scene.effects.shake(6, 0.8); }

  update(dt, player) {
    const y = player.y - 12;
    for (const p of this.pools) {
      const here = inside(p, player.x, y), near = player.x > p.x - 260 && player.x < p.x + p.w + 260 && y > p.y - 160 && y < p.y + p.h + 160;
      // Loin d'Eon, une galerie ne s'enflamme pas : on n'est jamais surpris en entrant.
      if (!near && p.state !== 'feu') { p.clock = Math.min(p.clock, p.every * 0.5); p.haze.setAlpha(0); p.state = 'calme'; continue; }
      p.clock += dt;
      if (p.state === 'calme' && p.clock >= p.every) {
        p.state = 'grisou'; p.clock = 0;
        if (here) { bus.emit('hush', true); audio.play('mutisme'); }
      } else if (p.state === 'grisou') {
        const t = p.clock / HUSH;
        p.haze.setAlpha(0.03 + 0.11 * t * t + (t > 0.72 ? 0.05 * (Math.floor(p.clock * 14) % 2) : 0));
        if (here && Math.random() < dt * 20 * t) this.scene.effects.release(player.x + (Math.random() - 0.5) * 220, p.y + p.h - Math.random() * p.h * 0.9, [0x9fc4ff, 0x4a78ff], 1);
        if (t >= 1) this.light(p, p.from);
      } else if (p.state === 'feu') this.#burn(p, dt, player);
      else p.haze.setAlpha(0);
    }
  }

  #burn(p, dt, player) {
    const { effects, lighting, combat } = this.scene;
    p.front += SWEEP * dt;
    const x = p.from > 0 ? p.x + p.front : p.x + p.w - p.front, tail = 150;
    p.light.x = x; p.light.power = 1.5;
    p.haze.setFillStyle(0xff7a2a).setAlpha(0.2);
    for (let i = 0; i < 12; i++) {
      const fx = x - p.from * Math.random() * tail, fy = p.y + p.h - Math.random() * p.h;
      if (fx > p.x && fx < p.x + p.w) { effects.release(fx, fy, [0xfff6d0, 0xffd070, 0xff8a34, 0xd8402c], 1, 10); if (i < 3) effects.sparks.emitParticleAt(fx, fy, 1); }
    }
    if (!p.burnt && inside(p, player.x, player.y - 12) && Math.abs(player.x - x) < 40) {
      p.burnt = true;
      if (!this.sheltered(player)) combat.harm(BURN, x, { dodged: false, by: 'grisou-gaz' });
      else { bus.emit('sheltered'); player.vitals.gain(8); }
    }
    for (const foe of combat.foes) if (!foe.dead && !foe.stats.boss && !foe.scorched && inside(p, foe.x, foe.y - 8) && Math.abs(foe.x - x) < 30) { foe.scorched = true; combat.strike(new Phaser.Geom.Rectangle(foe.x - 6, foe.y - 20, 12, 18), { damage: 60, push: 160, stagger: 6, kind: 'feu' }); }
    if (p.front < p.w + tail) return;
    Object.assign(p, { state: 'calme', clock: 0 });
    p.light.power = 0;
    p.haze.setFillStyle(0x4a78ff).setAlpha(0);
    for (const foe of combat.foes) foe.scorched = false;
    lighting.flash(x, p.y + p.h / 2, { hue: HUE.braise, radius: 120, life: 0.6 });
    bus.emit('hush', false);
  }

  /** Le Canari est passé : ce qui dort dans l'air se montre un moment. */
  reveal(x, y) { for (const p of this.pools) if (inside(p, x, y) && p.state === 'calme') p.haze.setAlpha(0.07); }
  get harm() { return settings.difficulty.harm; }
}
