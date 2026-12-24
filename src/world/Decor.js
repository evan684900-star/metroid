import { TILE, DEPTH } from '../data/constants.js';
import { place, columnTexture, chainTexture } from '../art/kit.js';
import { hash } from '../art/pixels.js';
import { view } from '../core/viewport.js';
import { Sway } from '../life/Sway.js';
import { Bird } from '../life/Critters.js';

/** Habille une salle : objets, chaînes et bannières souples, rayons, silhouettes, oiseaux. */
export class Decor {
  constructor(scene, room, terrain) {
    this.scene = scene;
    this.tint = room.theme?.props ?? null;
    this.soft = [...terrain.soft];
    this.beams = [];
    for (const [type, x, y, options = {}] of room.props) this.#object(type, x, y, options);
    for (const wall of room.walls) for (const w of wall.windows ?? []) this.#window(w);
    this.#silhouettes(room);
    this.birds = room.birds.map(([x, y]) => new Bird(scene, x * TILE, y * TILE + 1));
  }

  /** Petite source chaude : bougies, encensoirs. */
  ember(x, y, radius) {
    const { scene } = this;
    scene.lighting.add({ x, y, radius, power: 0.85, flicker: 0.08 });
    scene.add.image(x, y, 'glow-warm').setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.glow).setAlpha(0.5).setScale(radius / 110);
  }

  #hang(key, x, y, options) { this.soft.push(new Sway(this.scene, key, x, y, { depth: DEPTH.propsBack, tint: this.tint, ...options })); }

  #object(type, x, y, o) {
    const { scene } = this, px = Math.round(x * TILE), py = y * TILE, seed = Math.floor(x * 3);
    const dye = (image) => (this.tint ? image.setTint(this.tint) : image);
    if (type === 'chain') {
      this.#hang(chainTexture(scene, o.h, o.end), px, py - 3, { amp: o.end === undefined ? 1.5 : 3, speed: 0.8, strip: 6 });
      if (o.end === 2) this.ember(px, py + o.h + 22, 50);
    } else if (type === 'banner') {
      if (o.drop) this.#hang(chainTexture(scene, o.drop), px, py - 3, { amp: 0, strip: 32 });
      this.#hang(`banner-${o.v}`, px, py + (o.drop ?? 0) - 4, { mode: 'cloth', amp: 2.2, speed: 0.7, depth: DEPTH.propsBack - 1 });
    } else if (type === 'column') {
      dye(scene.add.image(px, py + 1, columnTexture(scene, o.h, { broken: o.broken, seed })).setOrigin(0.5, o.h / (o.h + 4)).setDepth(DEPTH.propsBack - 2));
    } else {
      dye(place(scene, type, px, py + 1, o.front ? DEPTH.propsFront : /^(rubble|remains|urns|candles)/.test(type) ? DEPTH.props : DEPTH.propsBack).setFlipX(!!o.flip));
      if (type.startsWith('candles')) this.ember(px, py - 12, 58);
      if (type.startsWith('glowcaps') || type === 'lotus') {
        scene.lighting.add({ x: px, y: py - 8, radius: 46, power: 0.8 });
        scene.add.image(px, py - 8, 'glow-cold').setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.glow).setAlpha(0.55).setScale(0.7);
      }
    }
  }

  /** La lumière du dehors entre par chaque fenêtre. */
  #window([wx, wy, ww, wh]) {
    const { scene } = this, x = (wx + ww / 2) * TILE, y = wy * TILE;
    const beam = scene.add.image(x + 6, y + 10, 'beam').setOrigin(0.66, 0).setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.beams).setScale(ww / 4, Math.max(0.7, wh / 13));
    if (this.tint) beam.setTint(this.tint);
    scene.tweens.add({ targets: beam, alpha: { from: 0.8, to: 0.4 }, duration: 3600 + (wx % 7) * 500, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    this.beams.push(beam);
    scene.lighting.add({ x: x - 10, y: y + wh * 8, radius: 60 + wh * 7, power: 0.55 });
  }

  /** Ombres au tout premier plan, toujours au ras du bas de l'écran. */
  #silhouettes(room) {
    this.shades = [];
    for (let i = 0; i < room.width / 16; i++) {
      const x = 330 + i * 330 + hash(i, 0, 61) * 150;
      this.shades.push(place(this.scene, `foreground-${[3, 0, 2, 3, 1, 0, 3, 2][i % 8]}`, x, 0, DEPTH.foreground).setScrollFactor(1.25, 0).setFlipX(hash(i, 1, 61) > 0.5));
    }
  }

  setQuality(full) { this.beams.forEach((b) => b.setVisible(full)); }

  /** Tout ce qui bouge sans qu'on lui demande, seulement près de l'écran. */
  update(time, dt, player) {
    const { scrollX, scrollY } = this.scene.cameras.main, { width, height } = view;
    for (const [i, s] of this.shades.entries()) s.y = height + 34 + (i % 3) * 14;
    for (const s of this.soft) if (s.x > scrollX - 60 && s.x < scrollX + width + 60 && s.y < scrollY + height && s.y + s.height > scrollY) s.update(time, dt, player);
    this.birds = this.birds.filter((b) => b.update(time, dt, player));
  }
}
