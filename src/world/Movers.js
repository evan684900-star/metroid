import { TILE, DEPTH, BOUNCE } from '../data/constants.js';
import { place } from '../art/kit.js';
import { audio } from '../core/audio.js';
import { snap } from '../core/viewport.js';
import { HUE } from '../data/hues.js';

const PAUSE = 0.9;              // secondes d'arrêt à chaque bout de la course

/** Nacelles, barques et champignons : ce qui porte ou renvoie Eon. */
export class Movers {
  constructor(scene, { movers = [], springs = [] }) {
    this.scene = scene;
    this.plunge = 0;              // vitesse de chute d'Eon à l'image d'avant
    this.rides = movers.map(({ x, y, w, to, time, boat, orbit }) => {
      if (orbit) return this.#spoke(x, y, w, time, orbit);
      const from = { x: (x + w / 2) * TILE, y: y * TILE }, goal = { x: (to[0] + w / 2) * TILE, y: to[1] * TILE };
      const image = place(scene, boat ? 'nacelle-lac' : 'nacelle', from.x, from.y, boat ? DEPTH.props : DEPTH.propsFront);
      if (!boat && from.x === goal.x) this.#rope(from.x, Math.min(from.y, goal.y), Math.max(from.y, goal.y));
      const zone = scene.add.zone(from.x, from.y + 4, w * TILE, 8);
      scene.physics.add.existing(zone);
      zone.body.setImmovable(true).setAllowGravity(false);
      return Object.assign(zone, { ride: { image, zone, from, goal, time, boat, clock: 0, light: scene.lighting.add({ x: from.x, y: from.y - 10, radius: 54, power: 0.6 }) } });
    });
    this.wheels = [...new Map(this.rides.filter((z) => z.ride.turn).map(({ ride: r }) => [`${r.cx},${r.cy}`, r])).values()].map((r) => ({ r, image: place(scene, `roue-${Math.round(r.radius / TILE)}`, r.cx, r.cy, DEPTH.propsBack).setOrigin(0.5) }));
    this.springs = springs.map(([x, y]) => ({ x: x * TILE, y: y * TILE, image: place(scene, 'tremplin', x * TILE, y * TILE + 1, DEPTH.props), press: 0, light: scene.lighting.add({ hue: HUE.rose, x: x * TILE, y: y * TILE - 12, radius: 60, power: 0.8 }) }));
  }

  /** Une dent de grande roue : `orbit` = [rayon, phase de 0 à 1], en tuiles. Un temps négatif tourne à l'envers. */
  #spoke(x, y, w, time, [radius, phase]) {
    const { scene } = this, cx = x * TILE, cy = y * TILE;
    const image = place(scene, `dent-${w}`, cx, cy, DEPTH.propsFront), zone = scene.add.zone(cx, cy, w * TILE, 8);
    scene.physics.add.existing(zone);
    zone.body.setImmovable(true).setAllowGravity(false);
    return Object.assign(zone, { ride: { image, zone, cx, cy, radius: radius * TILE, turn: (Math.PI * 2) / time, angle: phase * Math.PI * 2, light: scene.lighting.add({ x: cx, y: cy, radius: 40, power: 0.5 }) } });
  }

  #turn(r, dt, player) {
    r.angle += r.turn * dt;
    const { body } = r.zone, x = r.cx + Math.cos(r.angle) * r.radius, y = r.cy + Math.sin(r.angle) * r.radius, dx = x - body.center.x, dy = y + 4 - body.center.y;
    if (!dt) body.setVelocity(0, 0);
    else if (Math.hypot(dx, dy) > 40) body.reset(x, y + 4);
    else body.setVelocity(-Math.sin(r.angle) * r.radius * r.turn + dx * 6, Math.cos(r.angle) * r.radius * r.turn + dy * 6);
    if (player.perch === body && player.grounded && body.velocity.y > 0) player.body.velocity.y = Math.max(player.body.velocity.y, body.velocity.y + 6);
    r.image.setPosition(snap(body.center.x), snap(body.y));
    r.light.x = r.image.x; r.light.y = r.image.y - 6;
  }

  /** Deux filins de haut en bas : on voit où va la nacelle. */
  #rope(x, top, bottom) {
    for (const dx of [-26, 26]) this.scene.add.rectangle(x + dx, top - 60, 1, bottom - top + 60, 0x1a1110).setOrigin(0.5, 0).setDepth(DEPTH.propsBack);
  }

  collideWith(player) {
    if (!this.rides.length) return;
    this.scene.physics.add.collider(player, this.rides, (a, b) => { player.perch = (a.ride ? a : b).body; }, (a, b) => {
      const { body: floor } = a.ride ? a : b, { body } = player;
      return !player.dropping && body.velocity.y >= floor.velocity.y - 1 && body.prev.y + body.height <= floor.prev.y + 4;
    });
  }

  update(dt, player, effects) {
    for (const { ride: r } of this.rides) {
      if (r.turn) { this.#turn(r, dt, player); continue; }
      if (!dt) { r.zone.body.setVelocity(0, 0); continue; }
      // Aller, pause, retour, pause ; départs et arrivées en douceur.
      r.clock = (r.clock + dt) % (2 * (r.time + PAUSE));
      const back = r.clock >= r.time + PAUSE, t = Math.min(1, (r.clock - (back ? r.time + PAUSE : 0)) / r.time), k = t * t * (3 - 2 * t), m = back ? 1 - k : k, pace = (back ? -6 : 6) * t * (1 - t) / r.time;
      const x = r.from.x + (r.goal.x - r.from.x) * m, y = r.from.y + (r.goal.y - r.from.y) * m, { body } = r.zone;
      // Sa vitesse vient de la courbe, et l'écart se rattrape en douceur : sans à-coup, Eon ne décolle pas.
      const dx = x - body.center.x, dy = y + 4 - body.center.y;
      if (Math.hypot(dx, dy) > 40) body.reset(x, y + 4);
      else body.setVelocity((r.goal.x - r.from.x) * pace + dx * 6, (r.goal.y - r.from.y) * pace + dy * 6);
      const carrying = player.perch === body;
      if (carrying && player.grounded && body.velocity.y > 0) player.body.velocity.y = Math.max(player.body.velocity.y, body.velocity.y + 6);
      r.dip = (r.dip ?? 0) + ((carrying ? 2 : 0) - (r.dip ?? 0)) * Math.min(1, dt * 9);
      const bob = r.boat ? Math.sin(this.scene.time.now * 0.002 + r.from.x) : 0;
      r.image.setPosition(snap(body.center.x), snap(body.y + r.dip * (r.boat ? 1 : 0.5) + bob * (carrying ? 0 : 1)));
      r.light.x = r.image.x; r.light.y = r.image.y - 10;
      if (r.boat && Math.abs(body.velocity.x) > 12 && Math.random() < dt * 6) effects.drops.emitParticleAt(r.image.x - Math.sign(body.velocity.x) * 26, r.image.y + 14, 1);
    }
    for (const { r, image } of this.wheels) image.setRotation(r.angle);
    for (const s of this.springs) {
      if (s.press > 0 && (s.press -= dt) <= 0) this.#swap(s, 'tremplin');
      const { body } = player;
      if (player.dead || player.script || player.movement.busy || Math.abs(player.x - s.x) > 17 || player.y < s.y - 14 || player.y > s.y + 3) continue;
      // Si l'image traîne, il a déjà touché le sol : sa chute d'avant compte encore.
      const falling = player.grounded ? this.plunge > 40 : body.velocity.y > 40, asked = player.grounded && player.movement.jumpAsk > 0;
      if (!falling && !asked) continue;
      player.movement.jumpAsk = 0;
      player.movement.bounce(BOUNCE);
      player.emit('sprung');
      this.#swap(s, 'tremplin-bas');
      s.press = 0.16;
      audio.play('ressort');
      effects.release(s.x, s.y - 14, [0x7fe3d8, 0xd5fff0, 0x4fd0c8], 14, 18);
    }
    this.plunge = player.grounded ? 0 : player.body.velocity.y;
  }

  #swap(s, key) { s.image.destroy(); s.image = place(this.scene, key, s.x, s.y + 1, DEPTH.props); }
}
