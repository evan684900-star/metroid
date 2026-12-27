import { TILE, DEPTH } from '../data/constants.js';
import { place, overturn, columnTexture, chainTexture } from '../art/kit.js';
import { hash } from '../art/pixels.js';
import { view } from '../core/viewport.js';
import { Sway } from '../life/Sway.js';
import { Bird } from '../life/Critters.js';
import { GLOW_HUE, HUE } from '../data/hues.js';
import { WARES, stockOf } from '../data/wares.js';
import { ROOMS } from '../data/rooms/index.js';
import { RoomGrid, fence } from './RoomGrid.js';

// Ce qui éclaire : [hauteur de la lumière, rayon, halo, vacille, couleur si ce n'est pas celle du halo]
const GLOWS = {
  lampe: [-34, 92, 'glow-warm', 0.1], lustre: [-40, 150, 'glow-warm', 0.05], candelabre: [70, 110, 'glow-warm', 0.08],
  'cristaux-0': [22, 74, 'glow-cold'], 'cristaux-1': [16, 60, 'glow-cold'], 'cristaux-2': [36, 120, 'glow-cold'], 'cristaux-3': [8, 38, 'glow-cold'],
  'champi-0': [26, 56, 'glow-cold'], 'champi-1': [16, 44, 'glow-cold'], 'oeuf-0': [20, 60, 'glow-menace', 0, HUE.braise], 'oeuf-1': [12, 44, 'glow-menace', 0, HUE.braise],
  'table-mise': [40, 90, 'glow-warm', 0.06], poele: [18, 80, 'glow-warm', 0.12], lampions: [16, 120, 'glow-warm', 0.05], fumerolle: [10, 60, 'glow-menace', 0.14, HUE.braise], 'lampe-fondateur': [12, 60, 'glow-warm', 0.06], 'facade-1': [40, 130, 'glow-warm', 0.03],
  'stele-noyee': [28, 40, 'glow-cold'], 'trone-ronces': [80, 90, 'glow-cold'],
};
// Ombres du tout premier plan : [objets, teinte]. Les `foreground-*` sont déjà sombres.
const SHADES = {
  ruines: [['foreground-3', 'foreground-0', 'foreground-2', 'foreground-3', 'foreground-1']],
  foret: [['foreground-3', 'souche', 'foreground-3', 'fougere-0', 'foreground-1'], 0x16302a],
  mines: [['cristaux-2', 'roue', 'foreground-2', 'cristaux-0', 'etai'], 0x2a2020],
  cathedrale: [['foreground-0', 'candelabre', 'foreground-2', 'lutrin', 'foreground-1'], 0x1c1e2c],
  lac: [['roseaux-0', 'foreground-3', 'cristaux-2', 'roseaux-0', 'foreground-1'], 0x1a2648],
  royaume: [['foreground-0', 'urns', 'foreground-2', 'garde-or', 'foreground-0'], 0x2a2220],
  coeur: [['cote-0', 'oeuf-0', 'cote-1', 'cote-0', 'foreground-1'], 0x381420],
  vents: [['foreground-3', 'girouette-morte', 'foreground-1', 'panier', 'foreground-3'], 0x22304a],
  rouage: [['roue', 'engrenage', 'foreground-2', 'caisse-horloges', 'engrenage'], 0x2a1e16],
  ville: [['reverbere-mort', 'foreground-0', 'tonneaux', 'reverbere-mort', 'foreground-2'], 0x1a2030],
  theatre: [['portemanteau', 'siege', 'lutrin', 'siege', 'cheval-bois'], 0x2a121e],
  fosse: [['etai-2', 'charbon-0', 'benne', 'foreground-3', 'etai-1'], 0x141a24],
  mer: [['charbon-0', 'foreground-3', 'molette', 'foreground-1', 'charbon-1'], 0x1c1420],
  corons: [['foreground-0', 'croix', 'congere-0', 'pompe', 'foreground-2'], 0x1c2a44],
  jadis: [['foreground-0', 'pompe-jadis', 'foreground-1', 'tonneaux', 'foreground-2'], 0x3a1a1a],
  clocher: [['joug', 'foreground-1', 'charpente', 'foreground-2', 'joug'], 0x2a1630],
  mure: [['etai-2', 'foreground-0', 'charbon-1', 'etai-1', 'foreground-2'], 0x181614],
  envers: [['main-tendue', 'foreground-1', 'main-ouverte', 'foreground-1', 'porte-seule'], 0x2c2648],
  remontee: [['echelle', 'porte-seule', 'foreground-1', 'echelle', 'porte-ouverte'], 0x24182a],
  chambre: [['cheval-bois', 'foreground-1', 'tabouret', 'berceau', 'foreground-2'], 0x1c2440],
};
const FRONT = /^(rubble|remains|urns|tonneaux|caisse-horloges|candles|fougere|champi|cristaux-[13]|minerai|roseaux|oeuf|cote-2|banc|glowcaps)/;

/** Ce qui a une tige : ça ondule, et ça plie quand on passe. */
const STEMS = /^(fougere|roseaux|champi|glowcaps)/;
const NIGHT = 0x5a5e6c;          // les silhouettes déjà sombres le sont encore plus : elles bordent l'image, elles ne la remplissent pas

const STOCK_GAP = 15;           // tuiles entre deux choses à casser
const STOCK_LOW = 5;            // en dessous, on regarde moins à la place

/** Habille une salle : objets, chaînes et bannières souples, rayons, silhouettes, oiseaux. */
export class Decor {
  constructor(scene, room, terrain) {
    this.scene = scene;
    this.tint = room.theme?.props ?? null;
    this.soft = [...terrain.soft];
    this.beams = [];
    this.fragile = [];        // ce qu'un coup casse : Breakables s'en charge
    this.stems = [];          // herbes et roseaux
    this.hung = [];           // lampes et lustres au bout de leur crochet
    this.wet = (x, y) => !!scene.water.at(x, y);
    this.#furnish(room, terrain.grid, (!scene.dream || !!scene.dream.pit) && !room.upside);
    if (room.upside) this.#overhead(ROOMS[room.id], room.height * TILE);
    for (const wall of room.walls) for (const w of wall.windows ?? []) this.#window(w);
    for (const [x, y, wide = 1, tall = 1] of room.shafts ?? []) this.#shaft(x * TILE, y * TILE, wide, tall, x, room.theme?.fog);
    this.#silhouettes(room);
    this.birds = (room.birds ?? []).map(([x, y]) => new Bird(scene, x * TILE, y * TILE + 1));
  }

  #furnish(room, grid, stocked) {
    for (const [type, x, y, options = {}] of room.props) this.#object(type, x, y, options);
    if (room.scatter) this.#scatter(room, grid);
    if (stocked) this.#stock(room, grid);
  }

  /** À l'Envers, tout ce qui meublait la salle est encore là : au plafond, la tête en bas. Dans le même ordre, pour que ce qui est cassé le reste. */
  #overhead(home, height) {
    const pools = (home.water ?? []).map((w) => new Phaser.Geom.Rectangle(w.x * TILE, w.y * TILE, w.w * TILE, w.h * TILE));
    this.wet = (x, y) => pools.some((p) => p.contains(x, y));
    this.over = height;
    this.#furnish(home, fence(new RoomGrid(home), home), true);
    this.over = 0;
  }

  /** Petite source chaude : bougies, encensoirs. */
  ember(x, y, radius) {
    const { scene } = this;
    scene.lighting.add({ x, y, radius, power: 0.85, flicker: 0.08 });
    scene.add.image(x, y, 'glow-warm').setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.glow).setAlpha(0.5).setScale(radius / 110);
  }

  #hang(key, x, y, options) { this.soft.push(new Sway(this.scene, key, x, y, { depth: DEPTH.propsBack, tint: this.tint, up: !!this.over, ...options })); }

  #object(type, x, y, o) {
    const { scene } = this, px = Math.round(x * TILE), up = this.over ? -1 : 1, py = this.over ? this.over - y * TILE : y * TILE, seed = Math.floor(x * 3);
    const dye = (image) => (this.tint ? image.setTint(this.tint) : image);
    if (type === 'chain') {
      this.#hang(chainTexture(scene, o.h, o.end), px, py - 3 * up, { amp: o.end === undefined ? 1.5 : 3, speed: 0.8, strip: 6 });
      if (o.end === 2) this.ember(px, py + (o.h + 22) * up, 50);
    } else if (type === 'banner') {
      if (o.drop) this.#hang(chainTexture(scene, o.drop), px, py - 3 * up, { amp: 0, strip: 32 });
      this.#hang(`banner-${o.v}`, px, py + ((o.drop ?? 0) - 4) * up, { mode: 'cloth', amp: 2.2, speed: 0.7, depth: DEPTH.propsBack - 1 });
    } else if (type === 'column') {
      const column = dye(scene.add.image(px, py + up, columnTexture(scene, o.h, { broken: o.broken, seed })).setOrigin(0.5, o.h / (o.h + 4)).setDepth(DEPTH.propsBack - 2));
      if (this.over) overturn(column);
    } else {
      const image = dye(place(scene, type, px, o.hang ? py - 2 * up : py + up, o.front ? DEPTH.propsFront : FRONT.test(type) ? DEPTH.props : DEPTH.propsBack).setFlipX(!!o.flip));
      if (this.over) overturn(image);
      if (WARES[type]) this.fragile.push({ type, image, x: px, y: py, up });
      if (STEMS.test(type) && !o.hang) this.stems.push({ image, bend: 0, push: 0, phase: x * 0.7, sway: /^(fougere|roseaux)/.test(type) ? 0.03 : 0 });
      if (o.hang) this.hung.push({ image, phase: x });
      if (GLOWS[type]) { const [high, ...rest] = GLOWS[type]; this.#glow(px, py, high * up, ...rest); }
      if (type.startsWith('candles')) this.ember(px, py - 12 * up, 58);
      if (type.startsWith('glowcaps') || type === 'lotus') {
        scene.lighting.add({ x: px, y: py - 8 * up, radius: 46, power: 0.8, hue: HUE.sorts });
        scene.add.image(px, py - 8 * up, 'glow-cold').setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.glow).setAlpha(0.55).setScale(0.7);
      }
    }
  }

  #glow(x, y, up, radius, key, flicker = 0, hue = GLOW_HUE[key]) {
    this.scene.lighting.add({ x, y: y - up, radius, power: 0.85, flicker, hue });
    this.scene.add.image(x, y - up, key).setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.glow).setAlpha(0.45).setScale(radius / 100);
  }

  /** Les endroits déjà pris d'une salle : `free` dit si l'on peut y poser quelque chose. */
  #places(room) {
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
    return { keep, free: (x, y) => !taken.some(([tx, ty, r]) => Math.abs(tx - x) < r && Math.abs(ty - y) < 3) };
  }

  /** Range de quoi casser dans les coins : au pied des murs, au bout des corniches, là où l'on ne va que par curiosité. */
  #stock(room, grid) {
    const { keep, free } = this.#places(room), stock = stockOf(room.scenery), solid = (x, y) => grid.solid(x, y);
    for (const list of ['presses', 'jets', 'plates', 'hearths', 'movers', 'pendulums', 'rings', 'showers', 'notes', 'crumbles']) for (const o of room[list] ?? []) {
      const [x, y, w = 0] = Array.isArray(o) ? o : [o.x, o.y, o.w];
      if (Number.isFinite(x) && Number.isFinite(y)) keep(x + (Number.isFinite(w) ? w / 2 : 0), y, 3 + (Number.isFinite(w) ? w / 2 : 0));
    }
    for (const [type, x, y] of room.props) if (type !== 'chain' && type !== 'banner') keep(x, y, 2.6);
    const arenas = (room.bosses ?? []).map((b) => b.arena), far = (x, y) => !this.fragile.some((f) => Math.hypot(f.x / TILE - x, ((this.over ? this.over - f.y : f.y) / TILE - y) * 1.6) < STOCK_GAP);
    for (const choosy of [true, false]) for (let y = 4; y < grid.height - 1; y++) for (let x = 3; x < grid.width - 3; x++) {
      if (!choosy && this.fragile.length >= STOCK_LOW) return;
      if ((choosy && hash(x, y, 81) > 0.5) || ![-1, 0, 1].every((i) => solid(x + i, y) && [1, 2, 3].every((k) => grid.at(x + i, y - k) < 0))) continue;
      const wall = [-3, -2, 2, 3].some((i) => solid(x + i, y - 1) && solid(x + i, y - 2)), edge = !solid(x - 3, y) || !solid(x + 3, y);
      if (!wall && !(edge && (!choosy || hash(x, y, 82) < 0.35))) continue;
      if (arenas.some(([ax, ay, aw, ah]) => x > ax - 2 && x < ax + aw + 2 && y > ay && y <= ay + ah + 1) || !free(x + 0.5, y) || !far(x, y) || this.wet((x + 0.5) * TILE, y * TILE - 3)) continue;
      const r = hash(x, y, 83), type = stock[r < 0.62 ? 0 : r < 0.9 ? Math.min(1, stock.length - 1) : stock.length - 1];
      this.#object(type, x + 0.5, y, { flip: hash(x, y, 84) > 0.5 });
    }
  }

  /** Sème herbes, gravats et cristaux sur les sols libres : toujours les mêmes, au même endroit. */
  #scatter(room, grid) {
    const { floor = {}, hang = {}, gap: [min, max] } = room.scatter, { free } = this.#places(room);
    const pick = (table, r) => { const list = Object.entries(table), total = list.reduce((n, [, w]) => n + w, 0); let k = r * total; return list.find(([, w]) => (k -= w) <= 0)?.[0] ?? list[0]?.[0]; };
    for (let y = 2; y < grid.height - 1; y++) for (const [table, base] of [[floor, 1], [hang, -1]]) {
      if (!Object.keys(table).length) continue;
      let next = 0;
      for (let x = 2; x < grid.width - 2; x++) {
        const flat = [-1, 0, 1].every((i) => grid.solid(x + i, y) && grid.at(x + i, y - base) < 0 && grid.at(x + i, y - base * 2) < 0);
        if (!flat || x < next || !free(x + 0.5, base > 0 ? y : y + 1) || this.wet((x + 0.5) * TILE, y * TILE - 3)) continue;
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
    this.#shaft(x + 6, y + 10, ww / 4, Math.max(0.7, wh / 13), wx, this.tint);
    scene.lighting.add({ x: x - 10, y: y + wh * 8, radius: 60 + wh * 7, power: 0.55, hue: HUE.lune, mist: 0.3 });
  }

  /** Un rai de lumière oblique, qui respire. */
  #shaft(x, y, wide, tall, seed, tint) {
    const beam = this.scene.add.image(x, y, 'beam').setOrigin(0.66, 0).setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.beams).setScale(wide, tall);
    if (tint) beam.setTint(tint);
    this.scene.tweens.add({ targets: beam, alpha: { from: 0.8, to: 0.4 }, duration: 3600 + (seed % 7) * 500, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    this.beams.push(beam);
    // Le même rai, pour de vrai : il éclaire ce qu'il touche, et ce qui passe dedans fait de l'ombre.
    this.scene.lighting.add({ x: x + 8 * wide, y: y - 14, radius: 250 * tall, power: 0.75, hue: tint && tint !== 0xffffff ? tint : HUE.lune, beam: { angle: 1.765, spread: 0.2 * Math.min(2, wide / tall) + 0.06 }, fine: true });
  }

  /** Ombres au tout premier plan, toujours au ras du bas de l'écran. */
  #silhouettes(room) {
    this.shades = [];
    const [kinds, tint] = SHADES[room.scenery ?? 'ruines'];
    for (let i = 0; i < room.width / 16; i++) {
      const x = 330 + i * 330 + hash(i, 0, 61) * 150, key = kinds[i % kinds.length];
      const image = place(this.scene, key, x, 0, DEPTH.foreground).setScrollFactor(1.25, 0).setFlipX(hash(i, 1, 61) > 0.5);
      image.setTint(key.startsWith('foreground') ? NIGHT : tint ?? 0x20242e);
      // Ce qui dépasse du bas de l'écran : assez pour deviner la forme, jamais assez pour cacher Eon.
      this.shades.push({ image, sink: image.displayOriginY - Math.min(image.height * 0.62, 34 + hash(i, 2, 61) * 16) });
    }
  }

  /** Un ressort par tige : le passage d'Eon la couche, elle se redresse en tremblant. */
  #bend(time, dt, player, scrollX, scrollY) {
    if (!player) return;
    const { velocity } = player.body;
    for (const s of this.stems) {
      const { image } = s;
      if (image.x < scrollX - 40 || image.x > scrollX + view.width + 40 || image.y < scrollY - 10 || image.y > scrollY + view.height + 60) continue;
      if (Math.abs(player.x - image.x) < 20 && Math.abs(player.y - image.y) < 26) s.push += velocity.x * dt * 0.16;
      s.push += -s.bend * 130 * dt;
      s.push *= Math.exp(-5 * dt);
      s.bend = Phaser.Math.Clamp(s.bend + s.push * dt, -0.32, 0.32);
      image.rotation = s.bend + Math.sin(time * 0.0014 + s.phase) * s.sway;
    }
  }

  setQuality(full) { this.beams.forEach((b) => b.setVisible(full)); }

  /** Tout ce qui bouge sans qu'on lui demande, seulement près de l'écran. */
  update(time, dt, player) {
    const { scrollX, scrollY } = this.scene.cameras.main, { width, height } = view;
    for (const { image, sink } of this.shades) image.y = height + sink;
    for (const s of this.soft) if (s.x > scrollX - 60 && s.x < scrollX + width + 60 && s.top < scrollY + height && s.top + s.height > scrollY) s.update(time, dt, player);
    for (const { image, phase } of this.hung) image.rotation = Math.sin(time * 0.0011 + phase) * 0.035;
    this.#bend(time, dt, player, scrollX, scrollY);
    this.birds = this.birds.filter((b) => b.update(time, dt, player));
  }
}
