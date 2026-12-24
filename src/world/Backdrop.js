import { DEPTH } from '../config/constants.js';
import { FAR_HEIGHT } from '../art/backdrops.js';

const LAYERS = [
  { key: 'bg-far', depth: DEPTH.far, fx: 0.08, fy: 0.05, base: 0.98 },
  { key: 'bg-mid', depth: DEPTH.mid, fx: 0.24, fy: 0.14, base: 1.02 },
];

/** Ciel de caverne et plans en parallaxe, collés à la caméra. */
export class Backdrop {
  constructor(scene, palette, roomHeight) {
    this.scene = scene;
    this.roomHeight = roomHeight;
    const add = (key, depth) => scene.add.tileSprite(0, 0, 8, 8, key).setOrigin(0).setScrollFactor(0).setDepth(depth);
    this.sky = scene.add.image(0, 0, 'bg-sky').setOrigin(0).setScrollFactor(0).setDepth(DEPTH.sky);
    this.layers = LAYERS.map((l) => ({
      ...l,
      strip: add(l.key, l.depth),
      floor: scene.add.rectangle(0, 0, 8, 8, l.key === 'bg-far' ? palette.mid : palette.near).setOrigin(0).setScrollFactor(0).setDepth(l.depth),
    }));
    this.near = add('bg-near', DEPTH.near);
    this.fogs = [
      { sprite: add('fog', DEPTH.fogBack).setAlpha(0.75), speed: 5, fx: 0.4, y: 0.52 },
      { sprite: add('fog', DEPTH.fogBack).setAlpha(0.6), speed: -8, fx: 0.55, y: 0.72 },
      { sprite: add('fog', DEPTH.fogFront).setAlpha(0.42), speed: 13, fx: 1.15, y: 0.8 },
    ];
    this.resize();
  }

  resize() {
    const { width: w, height: h } = this.scene.scale;
    this.sky.setDisplaySize(w, h);
    for (const { strip, floor } of this.layers) { strip.setSize(w, FAR_HEIGHT); floor.setSize(w, h); }
    this.near.setSize(w, h);
    for (const fog of this.fogs) fog.sprite.setSize(w, 96);
  }

  update(time, scrollX, scrollY) {
    const h = this.scene.scale.height;
    const offset = scrollY - (this.roomHeight - h) / 2;
    for (const { strip, floor, fx, fy, base } of this.layers) {
      strip.tilePositionX = Math.round(scrollX * fx);
      strip.y = Math.round(h * base - FAR_HEIGHT - offset * fy);
      floor.y = strip.y + FAR_HEIGHT;
    }
    this.near.tilePositionX = Math.round(scrollX * 0.5);
    this.near.tilePositionY = Math.round(scrollY * 0.5);
    for (const { sprite, speed, fx, y } of this.fogs) {
      sprite.tilePositionX = scrollX * fx + (time / 1000) * speed;
      sprite.y = Math.round(h * y - 48 - offset * 0.12);
    }
  }
}
