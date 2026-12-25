import { TILE, DEPTH } from '../data/constants.js';
import { HUE } from '../data/hues.js';
import { place } from '../art/kit.js';
import { audio } from '../core/audio.js';
import { bus } from '../core/bus.js';

const EARLY = 0.15, LATE = 0.17;            // marge, en secondes, pour sauter « sur » le coup
const LIFT = 1.3;

/**
 * La cloche du Clocher. Elle sonne au rythme de la musique (c'est la musique qui tient
 * l'heure, quand elle joue) : un coup sur deux, les marches de lumière changent. Sauter
 * pile sur le coup porte plus haut.
 *
 * tolls : { every, x, y, track, battle } ; notes : [x, y, largeur, temps 0 ou 1].
 */
export class Tolls {
  constructor(scene, { tolls, notes = [] }) {
    this.scene = scene;
    this.data = tolls;
    this.every = tolls.every;
    this.clock = 0;
    this.count = 0;
    this.ridden = -1;
    this.bell = { x: tolls.x * TILE, y: tolls.y * TILE };
    this.steps = notes.map(([x, y, w, beat]) => {
      const zone = scene.add.zone((x + w / 2) * TILE, y * TILE + 4, w * TILE, 8);
      scene.physics.add.existing(zone, true);
      const image = scene.add.image((x + w / 2) * TILE, y * TILE + 5, `note-${beat}`).setDisplaySize(w * TILE, 14).setDepth(DEPTH.props);
      return Object.assign(zone, { step: { zone, image, beat, top: y * TILE, on: beat === 0, glow: 0, light: scene.lighting.add({ hue: beat ? HUE.lune : HUE.or, x: (x + w / 2) * TILE, y: y * TILE, radius: 26 + w * 10, power: 0.4 }) } });
    });
  }

  collideWith(player) {
    if (!this.steps.length) return;
    const tread = (a, b) => (a === player ? b : a);      // Eon a lui aussi un `step`, sa fonction : ne pas les confondre
    this.scene.physics.add.collider(player, this.steps, (a, b) => { player.perch = tread(a, b).body; }, (a, b) => {
      const { step } = tread(a, b), { body } = player;
      return step.on && !player.dropping && body.velocity.y >= 0 && body.prev.y + body.height <= step.top + 2;
    });
  }

  /** Le temps, donné par la musique si elle joue. */
  #time(dt) {
    const song = audio.beat(this.data.track) ?? audio.beat(this.data.battle);
    if (song === null) { this.clock += dt; return this.clock; }
    // On suit la musique sans jamais reculer : un petit écart se rattrape, un grand se saute.
    const gap = song - (this.clock % 1e6);
    this.clock = Math.abs(gap) > 0.35 ? song : this.clock + dt + gap * Math.min(1, dt * 4);
    return this.clock;
  }

  /** Distance au coup le plus proche, en secondes : négative juste avant. */
  get off() { const t = this.clock % this.every; return t > this.every / 2 ? t - this.every : t; }

  /** Un saut part : tombe-t-il sur le coup ? Renvoie le facteur de hauteur. */
  ride(player) {
    const { off } = this, beat = Math.round(this.clock / this.every);
    if (off < -EARLY || off > LATE || this.ridden === beat) return 1;
    this.ridden = beat;
    const { effects } = this.scene;
    effects.ring(player.x, player.y, 'glow-warm', 1.8);
    effects.release(player.x, player.y - 4, [0xffe2a0, 0xffffff], 12, 16);
    audio.play('juste');
    player.vitals.gain(5);
    bus.emit('on-beat');
    return LIFT;
  }

  update(dt, player) {
    const before = Math.floor(this.clock / this.every), now = Math.floor(this.#time(dt) / this.every);
    if (now !== before) this.#toll(player, now);
    const near = 1 - Math.min(1, (this.every - (this.clock % this.every)) / 0.4);      // tout pâlit juste avant de changer
    for (const { step } of this.steps) {
      step.glow += ((step.on ? 1 : 0) - step.glow) * Math.min(1, dt * 16);
      step.image.setAlpha(step.on ? 0.95 - near * 0.4 : 0.14 + near * 0.3);
      step.light.power = 0.15 + step.glow * 0.7;
    }
  }

  #toll(player, now) {
    this.count = now;
    const { effects } = this.scene, far = Math.hypot(player.x - this.bell.x, player.y - this.bell.y);
    audio.play(now % 4 ? 'tinte' : 'glas', { near: Math.max(0.2, 0.75 - far / 2600), rate: now % 4 ? 1 : 1.1 });
    for (const { step } of this.steps) step.on = step.beat === now % 2;
    if (far < 420) effects.ring(this.bell.x, this.bell.y, 'glow-warm', 3);
    this.scene.barriers?.sing?.(-1e6, 0);
    bus.emit('toll', now);
  }
}
