import { TILE, DEPTH } from '../data/constants.js';
import { place } from '../art/kit.js';
import { audio } from '../core/audio.js';
import { snap } from '../core/viewport.js';

const SLAM = 0.13, REST = 0.42, LIFT = 1.1;      // secondes : chute, repos en bas, remontée
const CRUSH = 22, SCALD = 12;

/**
 * Les machines du Grand Rouage. Une presse tombe d'un coup et remonte lentement : dessous,
 * elle écrase ; dessus, elle porte. Un jet de vapeur brûle par bouffées. Le Suspens les fige.
 */
export class Machines {
  constructor(scene, { presses = [], jets = [] }) {
    this.scene = scene;
    this.presses = presses.map(([x, y, w, to, time = 2.4, phase = 0]) => {
      const h = 2 * TILE, cx = (x + w / 2) * TILE, top = y * TILE, low = to * TILE - h, key = `presse-${w}`;
      const rod = scene.add.tileSprite(cx, top, 10, 8, 'piston').setOrigin(0.5, 1).setDepth(DEPTH.propsBack);
      const image = place(scene, key, cx, top + h, DEPTH.props);
      const zone = scene.add.zone(cx, top + h / 2, w * TILE, h);
      scene.physics.add.existing(zone);
      zone.body.setImmovable(true).setAllowGravity(false);
      return Object.assign(zone, { press: { image, zone, rod, cx, top, low, h, w: w * TILE, roof: this.#roof(x, y, w), wait: Math.max(0.1, time - SLAM - REST - LIFT), time: Math.max(time, SLAM + REST + LIFT + 0.1), clock: phase * time, down: 0 } });
    });
    this.jets = jets.map(([x, y, h, on = 0.9, off = 1.5, phase = 0]) => {
      const nozzle = place(scene, 'buse', x * TILE, y * TILE + 1, DEPTH.props);
      return { x: x * TILE, y: y * TILE, h: h * TILE, on, off, clock: phase * (on + off), power: 0, nozzle, owed: 0 };
    });
  }

  /** Le plafond d'où descend le piston. */
  #roof(x, y, w) { const { grid } = this.scene.terrain; let r = y - 1; while (r > 0 && !grid.solid(Math.floor(x + w / 2), r)) r--; return (r + 1) * TILE; }

  collideWith(player) {
    if (!this.presses.length) return;
    this.scene.physics.add.collider(player, this.presses, (a, b) => { const { press } = a.press ? a : b; if (player.body.touching.down) player.perch = press.zone.body; }, (a, b) => {
      const { press } = a.press ? a : b, { body } = player, box = press.zone.body;
      if (!player.dropping && body.velocity.y >= box.velocity.y - 1 && body.prev.y + body.height <= box.prev.y + 6) return true;
      // De côté, elle barre le passage ; dessous, elle ne pousse pas : elle écrase.
      return body.center.x < box.x || body.center.x > box.right ? body.bottom > box.y + 6 && body.y < box.bottom - 2 : false;
    });
  }

  update(dt, player, { effects, combat }) {
    const frozen = dt === 0, body = new Phaser.Geom.Rectangle(player.body.x + 1, player.body.y, player.body.width - 2, player.body.height);
    for (const { press: p } of this.presses) {
      p.clock = (p.clock + dt) % p.time;
      const t = p.clock, was = p.down;
      p.down = t < p.wait ? 0 : t < p.wait + SLAM ? ((t - p.wait) / SLAM) ** 2 : t < p.wait + SLAM + REST ? 1 : 1 - (t - p.wait - SLAM - REST) / LIFT;
      p.down = Math.max(0, Math.min(1, p.down));
      const y = p.top + (p.low - p.top) * p.down, box = p.zone.body, dy = y - box.y, falling = p.down > was;
      if (frozen) box.setVelocity(0, 0); else if (Math.abs(dy) > 30) box.reset(p.cx, y + p.h / 2); else box.setVelocity(0, dy / Math.max(dt, 1 / 120));
      if (!frozen && player.perch === box && player.grounded && box.velocity.y > 0) player.body.velocity.y = Math.max(player.body.velocity.y, box.velocity.y);
      // Au dernier quart de l'attente, elle tremble : le coup part.
      const shiver = !frozen && t < p.wait && t > p.wait - 0.32 ? Math.sin(t * 90) * 0.8 : 0;
      p.image.setPosition(snap(p.cx + shiver), snap(y + p.h));
      p.rod.setPosition(snap(p.cx), snap(y + 2)).setSize(10, Math.max(4, y - p.roof + 2));
      const near = Math.max(0, 1 - Math.hypot(p.cx - player.x, y - player.y) / 340);
      if (was < 1 && p.down === 1) { effects.shake(near * 2.2, 0.12); if (near) audio.play('presse', { near }); for (const s of [-1, 1]) effects.puffs.emitParticleAt(p.cx + s * p.w * 0.5, p.low + p.h - 2, 3); }
      if (falling && Phaser.Geom.Intersects.RectangleToRectangle(new Phaser.Geom.Rectangle(p.cx - p.w / 2 + 2, y + p.h - 12, p.w - 4, 14), body)) combat.harm(CRUSH, p.cx, { by: 'presse' });
    }
    for (const j of this.jets) {
      j.clock = (j.clock + dt) % (j.on + j.off);
      const on = j.clock < j.on, soon = j.clock > j.on + j.off - 0.35;
      j.power += ((on ? 1 : 0) - j.power) * Math.min(1, dt * 14);
      const near = Math.max(0, 1 - Math.hypot(j.x - player.x, j.y - player.y) / 300);
      if (on && !j.was && near) audio.play('vapeur', { near: near * 0.8 });
      j.was = on;
      if (near && !frozen) {
        j.owed += dt * (on ? 70 : soon ? 14 : 0);
        while (j.owed >= 1) { j.owed--; effects.steam(j.x + (Math.random() - 0.5) * 6, j.y - 10 - (on ? Math.random() * j.h * 0.7 : 0), on ? j.h : 12); }
      }
      if (!frozen && j.power > 0.6 && Phaser.Geom.Intersects.RectangleToRectangle(new Phaser.Geom.Rectangle(j.x - 9, j.y - j.h, 18, j.h), body)) combat.harm(SCALD, j.x, { by: 'vapeur' });
    }
  }
}
