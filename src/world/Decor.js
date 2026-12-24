import { TILE, DEPTH } from '../data/constants.js';
import { place, columnTexture, chainTexture } from '../art/kit.js';
import { hash } from '../art/pixels.js';
import { view } from '../core/viewport.js';
import { Sway } from '../life/Sway.js';
import { Bird } from '../life/Critters.js';

// Ce qui éclaire : [hauteur de la lumière, rayon, halo, vacille]
const GLOWS = {
  lampe: [-34, 92, 'glow-warm', 0.1], lustre: [-40, 150, 'glow-warm', 0.05], candelabre: [70, 110, 'glow-warm', 0.08],
  'cristaux-0': [22, 74, 'glow-cold'], 'cristaux-1': [16, 60, 'glow-cold'], 'cristaux-2': [36, 120, 'glow-cold'], 'cristaux-3': [8, 38, 'glow-cold'],
  'champi-0': [26, 56, 'glow-cold'], 'champi-1': [16, 44, 'glow-cold'], 'oeuf-0': [20, 60, 'glow-menace'], 'oeuf-1': [12, 44, 'glow-menace'],
  'stele-noyee': [28, 40, 'glow-cold'], 'trone-ronces': [80, 90, 'glow-cold'],
};
const FRONT = /^(rubble|remains|urns|candles|fougere|champi|cristaux-[13]|minerai|roseaux|oeuf|cote-2|banc|glowcaps)/;

/** Habille une salle : objets, chaînes et bannières souples, rayons, silhouettes, oiseaux. */
export class Decor {
  constructor(scene, room, terrain) {
    this.scene = scene;
    this.tint = room.theme?.props ?? null;
    this.soft = [...terrain.soft];
    this.beams = [];
    this.hung = [];           // lampes et lustres au bout de leur crochet
    for (const [type, x, y, options = {}] of room.props) this.#object(type, x, y, options);
    if (room.scatter) this.#scatter(room, terrain.grid);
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
      const image = dye(place(scene, type, px, o.hang ? py - 2 : py + 1, o.front ? DEPTH.propsFront : FRONT.test(type) ? DEPTH.props : DEPTH.propsBack).setFlipX(!!o.flip));
      if (o.hang) this.hung.push({ image, phase: x });
      if (GLOWS[type]) this.#glow(px, py, ...GLOWS[type]);
      if (type.startsWith('candles')) this.ember(px, py - 12, 58);
      if (type.startsWith('glowcaps') || type === 'lotus') {
        scene.lighting.add({ x: px, y: py - 8, radius: 46, power: 0.8 });
        scene.add.image(px, py - 8, 'glow-cold').setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.glow).setAlpha(0.55).setScale(0.7);
      }
    }
  }

  #glow(x, y, up, radius, key, flicker = 0) {
    this.scene.lighting.add({ x, y: y - up, radius, power: 0.85, flicker });
    this.scene.add.image(x, y - up, key).setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.glow).setAlpha(0.45).setScale(radius / 100);
  }

  /** Sème herbes, gravats et cristaux sur les sols libres : toujours les mêmes, au même endroit. */
  #scatter(room, grid) {
    const { floor = {}, hang = {}, gap: [min, max] } = room.scatter;
    const taken = [];
    const keep = (x, y, r) => taken.push([x, y, r]);
    for (const { x, y } of [room.spawn, ...room.lanterns, ...(room.inscriptions ?? []), ...(room.people ?? [])]) keep(x, y, 2.6);
    for (const r of room.relics ?? []) keep(r.x, r.type === 'souvenir' ? r.y + 1.6 : r.y, 2.4);
    for (const s of room.springs ?? []) keep(s[0], s[1], 2);
    for (const e of room.exits ?? []) keep(e.x, e.y + e.h, 3);
    for (const [type, x, y] of room.props) if (!FRONT.test(type) && type !== 'chain' && type !== 'banner') keep(x, y, type.startsWith('column') ? 1.2 : 2);
    for (const [x, y, w] of room.thorns ?? []) for (let i = 0; i < w; i += 2) keep(x + i, y, 1.8);
    for (const b of room.barriers ?? []) keep(b.x + b.w / 2, b.y, b.w / 2 + 1.5);
    for (const b of room.bosses ?? []) keep(b.x, b.y, 3);
    const free = (x, y) => !taken.some(([tx, ty, r]) => Math.abs(tx - x) < r && Math.abs(ty - y) < 3);
    const pick = (table, r) => { const list = Object.entries(table), total = list.reduce((n, [, w]) => n + w, 0); let k = r * total; return list.find(([, w]) => (k -= w) <= 0)?.[0] ?? list[0]?.[0]; };
    for (let y = 2; y < grid.height - 1; y++) for (const [table, base] of [[floor, 1], [hang, -1]]) {
      if (!Object.keys(table).length) continue;
      let next = 0;
      for (let x = 2; x < grid.width - 2; x++) {
        const flat = [-1, 0, 1].every((i) => grid.solid(x + i, y) && grid.at(x + i, y - base) < 0 && grid.at(x + i, y - base * 2) < 0);
        if (!flat || x < next || !free(x + 0.5, base > 0 ? y : y + 1) || this.scene.water.at((x + 0.5) * TILE, y * TILE - 3)) continue;
        if (hash(x, y, 71) < 0.35) { next = x + 2; continue; }
        const type = pick(table, hash(x, y, 72));
        this.#object(type, x + 0.5, base > 0 ? y : y + 1, { flip: hash(x, y, 73) > 0.5, hang: base < 0 });
        next = x + min + hash(x, y, 74) * (max - min) * (base < 0 ? 3 : 1);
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
    for (const { image, phase } of this.hung) image.rotation = Math.sin(time * 0.0011 + phase) * 0.035;
    this.birds = this.birds.filter((b) => b.update(time, dt, player));
  }
}
