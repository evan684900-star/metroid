import { DEPTH } from '../data/constants.js';
import { SCENERY } from '../art/kit.js';
import { view, snap, glide } from '../core/viewport.js';

const HEIGHT = 300;
const PLANES = [
  { plane: 'far', depth: DEPTH.far, fx: 0.07, fy: 0.05, base: 1.0 },
  { plane: 'mid', depth: DEPTH.mid, fx: 0.2, fy: 0.13, base: 1.06 },
];

/** Ciel de caverne et plans en parallaxe, collés à la caméra. */
export class Backdrop {
  constructor(scene, roomHeight, { near = true, drift = 0, city = false, tint = null, scenery = 'ruines', fog = null } = {}) {
    this.scene = scene;
    this.roomHeight = roomHeight;
    this.drift = drift;       // la cité glisse toute seule (écran-titre)
    this.city = city;         // cinématique d'ouverture : la cité d'avant, sans les ruines
    const place = SCENERY[scenery];
    const add = (key, depth) => scene.add.tileSprite(0, 0, 8, 8, key).setOrigin(0).setScrollFactor(0).setDepth(depth);
    this.sky = scene.add.image(0, 0, place.sky).setOrigin(0).setScrollFactor(0).setDepth(DEPTH.sky);
    this.layers = PLANES.map((l, i) => ({
      ...l,
      strip: add(city && !i ? 'bg-city' : place[l.plane], l.depth).setVisible(!city || !i),
      ground: scene.add.rectangle(0, 0, 8, 8, place.floors[i]).setOrigin(0).setScrollFactor(0).setDepth(l.depth).setVisible(!city || !i),
    }));
    this.near = place.near ? add(place.near, DEPTH.near).setVisible(near) : null;
    const mist = fog ? 'mist' : 'fog';
    this.fogs = [
      { sprite: add(mist, DEPTH.far + 0.5).setAlpha(fog ? 0.5 : 0.85), speed: 3, fx: 0.12, y: 0.66 },
      { sprite: add(mist, DEPTH.fogBack).setAlpha(fog ? 0.32 : 0.6), speed: -7, fx: 0.4, y: 0.84 },
      { sprite: add(mist, DEPTH.fogFront).setAlpha(fog ? 0.17 : 0.32), speed: 12, fx: 1.15, y: 0.9 },
    ];
    if (fog) for (const { sprite } of this.fogs) sprite.setTint(fog);
    if (tint && tint !== 0xffffff) for (const part of [this.sky, this.near, ...this.layers.map((l) => l.strip), ...(fog ? [] : this.fogs.map((f) => f.sprite))]) part?.setTint(tint);
    this.resize();
  }

  resize() {
    const { width: w, height: h } = view;
    this.sky.setDisplaySize(Math.max(w, 640), Math.max(h, 360));
    this.sky.setPosition(Math.round((w - this.sky.displayWidth) / 2), Math.round((h - this.sky.displayHeight) / 2));
    for (const { strip, ground } of this.layers) { strip.setSize(w, HEIGHT); ground.setSize(w, h); }
    this.near?.setSize(w, h);
    for (const fog of this.fogs) fog.sprite.setSize(w, 96);
  }

  /** Le Grand Silence est passé : la cité tombe en ruine. */
  ruin() {
    const [far, mid] = this.layers;
    far.strip.setTexture('bg-far');
    mid.strip.setVisible(true);
    mid.ground.setVisible(true);
  }

  update(time, scrollX, scrollY) {
    const h = view.height;
    const offset = scrollY - (this.roomHeight - h) / 2;
    for (const { strip, ground, fx, fy, base } of this.layers) {
      strip.tilePositionX = glide(scrollX * fx + time * this.drift * fx);
      strip.y = snap(h * base - HEIGHT - offset * fy);
      ground.y = strip.y + HEIGHT;
    }
    if (this.near) {
      this.near.tilePositionX = glide(scrollX * 0.45);
      this.near.tilePositionY = glide(scrollY * 0.45);
    }
    for (const { sprite, speed, fx, y } of this.fogs) {
      sprite.tilePositionX = glide(scrollX * fx + (time / 1000) * speed);
      sprite.y = snap(h * y - 48 - offset * 0.12);
    }
  }
}
