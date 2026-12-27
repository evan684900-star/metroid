import { DEPTH, TILE } from '../data/constants.js';
import { WARES } from '../data/wares.js';
import { shatter } from '../art/shards.js';
import { hash } from '../art/pixels.js';
import { audio } from '../core/audio.js';
import { bus } from '../core/bus.js';
import { save } from '../core/save.js';
import { settings } from '../core/settings.js';
import { Mote } from '../entities/props/Mote.js';

const RICH = 0.12;               // une sur huit environ cache un vrai petit magot
const LIFE = 0.3;                // blessé, on y trouve parfois de quoi tenir
const LINGER = 1.6, FADE = 0.5;  // un tesson reste au sol, puis s'efface
const HINT = 230;                // une lueur d'or s'en échappe quand Eon n'est pas loin
const PIECES = { toutes: 1, moins: 0.5, aucune: 0 };

/** Ce qui est cassé le reste, d'une salle à l'autre, jusqu'au prochain repos. */
const broken = new Map();
export const forgetBroken = () => broken.clear();

/** Jarres, tonneaux, caisses : tout ce qu'un coup fait voler en éclats, et ce qu'on avait mis dedans. */
export class Breakables {
  constructor(scene, room, list) {
    this.scene = scene;
    this.key = room.id;
    this.flying = [];
    this.wait = 1.5;
    this.gone = (!scene.dream && broken.get(this.key)) || new Set();
    this.list = list.map(({ type, image, x, y, up = 1 }, index) => {
      const ware = WARES[type], pot = { type, ware, image, x, y, up, mid: y - up * ware.h / 2, index, whole: !this.gone.has(index), area: new Phaser.Geom.Rectangle(x - ware.w / 2, up > 0 ? y - ware.h : y, ware.w, ware.h) };
      if (!pot.whole) image.setTexture(shatter(scene, type).remains);
      return pot;
    });
  }

  /** Eon s'est reposé : tout est réparé, ici et ailleurs. */
  mend() {
    forgetBroken();
    this.gone.clear();
    for (const pot of this.list) { pot.whole = true; pot.image.setTexture(pot.type); }
  }

  /** Un coup d'Eon passe ici. Vrai s'il a cassé quelque chose. */
  strike(area, struck) {
    let any = false;
    for (const pot of this.list) {
      if (!pot.whole || struck.has(pot) || !Phaser.Geom.Intersects.RectangleToRectangle(area, pot.area)) continue;
      struck.add(pot);
      any = true;
      this.#smash(pot);
    }
    return any;
  }

  #smash(pot) {
    const { scene } = this, { effects, player } = scene, { ware, type, x, y, up, mid, image } = pot, dir = Math.sign(x - player.x) || player.facing;
    const { shards, sheet, remains } = shatter(scene, type), share = PIECES[settings.get('particles')];
    pot.whole = false;
    this.gone.add(pot.index);
    if (!scene.dream) broken.set(this.key, this.gone);
    image.setTexture(remains);
    const flip = image.flipX ? -1 : 1, shift = image.flipX ? image.width - 2 * image.displayOriginX : 0;     // retournée, l'image reste dans son cadre
    for (const s of shards) {
      if (Math.random() > share) continue;
      const piece = scene.add.image(x + shift + s.x * flip, y + s.y * up, sheet, s.frame).setDepth(DEPTH.propsFront).setFlip(image.flipX, image.flipY).setTint(image.tintTopLeft);
      this.flying.push({ piece, half: Math.min(s.w, s.h) / 2, age: -Math.random() * 0.5, vx: dir * (40 + Math.random() * 110) + s.x * flip * 2.4, vy: s.y * up * 3.4 - 50 - Math.random() * 90, spin: (Math.random() - 0.5) * 16 });
    }
    effects.burst(x, mid, ware.dust, 9, dir);
    effects.puffs.emitParticleAt(x, y - 4, 7);
    effects.hold(0.035);
    effects.shake(1.4, 0.12);
    audio.play(ware.sound, { rate: 0.94 + Math.random() * 0.14 });
    if (!scene.dream || scene.dream.pit) this.#pour(pot);
    bus.emit('smashed', type);
  }

  /** Ce qu'il y avait dedans. Toujours le même genre de contenu au même endroit : le magot se retient. */
  #pour({ x, y, mid }) {
    const { combat, player } = this.scene, rich = hash(Math.round(x), Math.round(y), 31) < RICH, { hp, maxHp } = player.vitals;
    const worth = (rich ? 26 + Math.random() * 12 : 4 + Math.random() * 5) * (1 + save.data.bosses.length * 0.08);
    combat.purse.spill(x, mid, worth);
    if (rich) { this.scene.effects.ring(x, mid, 'glow-warm', 0.9); audio.play('bourse', { near: 0.5 }); }
    if (hp < maxHp * 0.6 && Math.random() < LIFE) combat.motes.push(new Mote(this.scene, x, mid, 'vie'));
  }

  update(dt, player) {
    const { grid } = this.scene.terrain;
    this.flying = this.flying.filter((f) => {
      const { piece } = f;
      f.age += dt;
      if (!f.still) {
        f.vy += 720 * dt;
        const nx = piece.x + f.vx * dt, ny = piece.y + f.vy * dt;
        if (grid.solid(Math.floor(nx / TILE), Math.floor(piece.y / TILE))) f.vx *= -0.4; else piece.x = nx;
        const ty = Math.floor((ny + f.half) / TILE);
        if (f.vy > 0 && grid.at(Math.floor(piece.x / TILE), ty) >= 0 && piece.y + f.half <= ty * TILE + 2) {
          piece.y = ty * TILE - f.half;
          f.vy *= -0.34; f.vx *= 0.55; f.spin *= 0.4;
          if (Math.abs(f.vy) < 34) f.still = true;
        } else piece.y = ny;
        piece.rotation += f.spin * dt;
      }
      if (f.age > LINGER) piece.setAlpha(1 - (f.age - LINGER) / FADE);
      if (f.age < LINGER + FADE) return true;
      piece.destroy();
      return false;
    });
    if ((this.wait -= dt) > 0) return;
    this.wait = 1.1 + Math.random() * 1.6;
    const near = this.list.filter((p) => p.whole && Math.abs(p.x - player.x) < HINT && Math.abs(p.mid - player.y) < 130);
    if (near.length) { const p = near[Math.floor(Math.random() * near.length)]; this.scene.effects.release(p.x, p.mid - p.ware.h / 2 + 3, [0xffdc82, 0xfff4c8], 1, 10); }
  }
}
