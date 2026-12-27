import { DEPTH, TILE } from '../data/constants.js';
import { save } from '../core/save.js';
import { settings } from '../core/settings.js';
import { audio } from '../core/audio.js';
import { bus } from '../core/bus.js';
import { Coin, BELLS } from '../entities/props/Coin.js';
import { perk } from './Perks.js';
import { HUE } from '../data/hues.js';
import { homeward } from '../world/Twin.js';
import { Trials } from './Trials.js';

const LEFT = 0.3;                // part de la bourse laissée derrière soi en tombant

/** La bourse d'Eon : les grelots que lâchent les ennemis, et ceux qu'on perd en tombant. */
export class Purse {
  constructor(scene) {
    this.scene = scene;
    this.coins = [];
    this.quiet = 0;
    const { bundle } = save.data;
    if (bundle?.room === scene.room.id && !scene.room.upside) this.#lay(bundle);
  }

  /** Paie ou encaisse ; l'interface suit. */
  static add(amount) {
    save.data.grelots = Math.max(0, save.data.grelots + amount);
    bus.emit('purse', { total: save.data.grelots, change: amount });
  }

  /** `amount` grelots jaillissent, en aussi peu de pièces que possible, sans en faire une poignée triste. */
  spill(x, y, amount) {
    let left = Math.round(amount * (0.85 + Math.random() * 0.3) * (1 + perk('greed')));
    const many = left > 260 ? 12 : left > 60 ? 6 : 3;
    for (const [kind, value] of BELLS) {
      const keep = value === 1 ? 0 : value === 5 ? Math.min(left, many) : Math.min(left, many * 3);      // garder de la monnaie
      while (left - value >= keep || (value === 1 && left > 0)) {
        const worth = kind === 'gros' && amount > 300 ? value * 2 : value;
        this.coins.push(new Coin(this.scene, x + (Math.random() - 0.5) * 12, y, kind, Math.min(left, worth)));
        left -= worth;
        if (left <= 0) return;
      }
    }
  }

  update(dt, time) {
    this.quiet -= dt;
    const { player, terrain, effects } = this.scene;
    const ring = (coin) => { if (this.quiet > 0) return; this.quiet = 0.05; audio.play('grelot-tombe', { near: 0.35, rate: coin.kind === 'gros' ? 0.8 : coin.kind === 'petit' ? 1.3 : 1 }); };
    let got = 0;
    this.coins = this.coins.filter((c) => {
      if (!c.update(dt, terrain.grid, player, ring)) return true;
      got += c.value;
      effects.release(player.x, player.y - 16, [0xffdc82, 0xe0a040], 1, 8);
      return false;
    });
    if (got) { Purse.add(got); audio.play('grelot', { rate: 0.94 + Math.random() * 0.14, near: Math.min(1, 0.55 + got / 60) }); }
    if (this.bag) this.#watch(time, player);
  }

  /** Eon tombe : une partie de ses grelots reste là, dans un baluchon. Tomber encore avant de le reprendre le perd. */
  drop(x, y) {
    const { data } = save;
    if (settings.is('difficulty', 'balade') || perk('purse') || data.grelots < 10) return;
    const amount = Math.floor(data.grelots * LEFT);
    data.grelots -= amount;
    if (Trials.has('avare')) { bus.emit('purse', { total: data.grelots, change: -amount }); return; }      // le noir garde tout
    const spot = homeward(this.scene.room, x, y);      // tombé la tête en bas : il attend à l'endroit
    data.bundle = { room: spot.room, x: Math.round(spot.x), y: Math.round(spot.y), amount };
    bus.emit('purse', { total: data.grelots, change: -amount });
  }

  #lay({ x, y }) {
    const { scene } = this;
    this.bag = scene.add.image(x, y - 8, 'baluchon').setDepth(DEPTH.props + 2);
    this.shine = scene.add.image(x, y - 12, 'glow-warm').setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.glow).setScale(0.4);
    this.light = scene.lighting.add({ hue: HUE.or, x, y: y - 12, radius: 54, power: 0.8 });
  }

  #watch(time, player) {
    const { bag, scene } = this, { bundle } = save.data;
    bag.y = bundle.y - 9 + Math.sin(time * 0.004) * 2;
    if (Math.abs(player.x - bag.x) > 16 || Math.abs(player.y - bundle.y) > 26 || player.dead) return;
    const { x, y, amount } = bundle;
    save.data.bundle = null;
    for (const part of [bag, this.shine]) part.destroy();
    this.light.power = 0;
    this.bag = null;
    scene.effects.ring(x, y - 10, 'glow-warm', 1);
    Purse.add(amount);
    save.commit();
    audio.play('bourse');
    bus.emit('message', { text: 'Tes grelots t’attendaient.', seconds: 2.4 });
  }

  /** Dernier endroit où l'on peut poser quelque chose. */
  static ground(player, grid) {
    let tx = Math.floor(player.x / TILE), ty = Math.floor(player.y / TILE);
    for (let i = 0; i < 40 && grid.at(tx, ty) < 0; i++) ty++;
    return { x: player.x, y: ty * TILE };
  }
}
