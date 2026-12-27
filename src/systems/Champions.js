import { TILE } from '../data/constants.js';
import { CHAMPIONS, holder, fallen, met } from '../data/champions.js';
import { WARDROBE } from '../data/wardrobe.js';
import { WORN } from '../entities/foes/Foe.js';
import { SHOTS } from '../entities/foes/Projectile.js';
import { Fall, Halo, Spike, floorUnder } from '../entities/foes/threats.js';
import { Cog, Remembrance } from '../entities/foes/threats-heures.js';
import { Stamp } from '../entities/foes/threats-saga.js';
import { Tide } from '../entities/foes/threats-grands.js';
import { settings } from '../core/settings.js';
import { audio } from '../core/audio.js';
import { save } from '../core/save.js';
import { bus } from '../core/bus.js';
import { Progress } from './Progress.js';
import { Trials } from './Trials.js';
import { ONE_IN, SKILLS, VETERAN } from '../data/veterans.js';
import { hash } from '../art/pixels.js';

/** Sa couleur, passée sur celle de l'usure. */
const blend = (a, b) => [16, 8, 0].reduce((n, s) => n | (Math.round((((a >> s) & 255) * ((b >> s) & 255)) / 255) << s), 0);

/** Ce que chacun ajoute à ses coups. Reçoit le champion ; `rage` : 0, 1 ou 2, comme son usure. */
const TRICKS = {
  /** Sa lame part sans lui. Un bon coup d'épée la lui rend. */
  croissant({ foe, rage }) {
    for (let i = 0; i <= Math.min(1, rage); i++) foe.scene.champions.later(0.16 + i * 0.3, foe, () => foe.combat.shoot(foe.x + foe.facing * 30, foe.y - 20 - i * 6, foe.facing * 235, 0, 15, { ...SHOTS.lame, sound: 'lame', pierces: false, life: 2.2, size: 1.2 }).from = foe);
  },
  /** Le plafond répond, là où Eon se tient et là où il ira. */
  eboulis({ foe, scene, rage }) {
    const { player } = scene, way = Math.sign(player.body.velocity.x) || player.facing;
    for (let i = 0; i <= 1 + rage; i++) scene.combat.unleash(new Fall(scene, player.x + way * i * 52, player.y - 20, { delay: 0.7 + i * 0.22, damage: 17 }));
  },
  maree({ foe, scene, rage }) {
    const dir = foe.facing, floor = floorUnder(foe.grid, foe.x, foe.y - 8);
    let end = foe.x;
    while (Math.abs(end - foe.x) < 330 && !foe.grid.solid(Math.floor((end + dir * 12) / TILE), Math.floor(floor / TILE) - 1) && foe.grid.solid(Math.floor((end + dir * 12) / TILE), Math.floor(floor / TILE))) end += dir * 8;
    if (Math.abs(end - foe.x) > 60) scene.combat.unleash(new Tide(scene, foe.x + dir * 20, floor, dir, { speed: 180 + rage * 25, damage: 16, height: 34, end }));
  },
  /** La seconde voix : elle part de derrière Eon. */
  canon({ foe, scene, rage }) {
    const { player } = scene, at = player.x + Math.sign(player.x - foe.x || 1) * 84;
    for (let i = 0; i <= Math.min(1, rage); i++) scene.champions.later(0.45 + i * 0.6, foe, () => { audio.play('chant', { near: 0.7, rate: 0.72 }); scene.combat.unleash(new Halo(scene, at, player.y - 24, { speed: 120, reach: 130, damage: 14, tint: 0xd8b8ff })); });
  },
  /** Le souvenir du coup, un temps après le coup. */
  redite({ foe, scene, blow, rage }) {
    if (!blow) return;
    scene.combat.unleash(new Remembrance(scene, foe, blow, { delay: 0.75, tint: 0xff9a90 }));
    if (rage > 1) scene.combat.unleash(new Remembrance(scene, foe, blow, { x: foe.x + foe.facing * 190, facing: -foe.facing, delay: 1.15, tint: 0xff9a90 }));
  },
  rouages({ foe, scene, rage }) {
    foe.spring = Math.max(foe.spring, 1.4);        // celui-là n'a presque plus besoin qu'on le remonte
    scene.combat.unleash(new Cog(scene, foe.x + foe.facing * 24, floorUnder(foe.grid, foe.x, foe.y - 8), foe.facing, { speed: 190 + rage * 30, bounces: 1, damage: 17 }));
  },
  cachets({ foe, scene, rage }) {
    for (let i = 0; i <= rage; i++) scene.combat.unleash(new Stamp(scene, scene.player.x + (i ? (i % 2 ? -1 : 1) * 78 : 0), scene.player.y - 10, { delay: 0.85 + i * 0.28, damage: 21, follow: i ? 0 : 60 }));
  },
};

/** Ce qu'il fait à chaque image, en plus. */
const HABITS = {
  /** Vieux-Bois charge ; la forêt repousse dans ses pas. */
  racines(champion, dt) {
    const { foe, scene, rage } = champion;
    if (foe.state !== 'strike' || !foe.body.blocked.down || Math.abs(foe.body.velocity.x) < 120) { champion.mark = foe.x; return; }
    if (Math.abs(foe.x - (champion.mark ?? foe.x)) < 46 - rage * 6) return;
    champion.mark = foe.x;
    scene.combat.unleash(new Spike(scene, foe.x - foe.facing * 26, floorUnder(foe.grid, foe.x, foe.y - 8), { delay: 0.5, damage: 16, stay: 0.5 + rage * 0.25 }));
  },
};

/** Un ennemi ordinaire à qui il reste une raison. */
class Champion {
  constructor(scene, foe, id) {
    const spec = CHAMPIONS[id], { stats } = foe;
    Object.assign(this, { scene, foe, id, spec, count: 0, awake: false, bows: spec.trick === 'rappel' ? 1 : 0, dust: 0 });
    foe.champion = this;
    foe.stats = { ...stats, elite: true, armor: true, purse: spec.purse, poise: Math.max(stats.poise, 9), sight: stats.sight + 40, motes: 12, worn: [0.6, 0.3], ...(stats.rises && { rises: 170 }) };
    foe.poise = foe.stats.poise;
    foe.hp = foe.maxHp = Math.round(spec.hp * settings.difficulty.hp);
    foe.dye = WORN.map((c) => blend(c, spec.dye));
    foe.setTint(foe.dye[0]).setTintMode(Phaser.TintModes.MULTIPLY);
    this.light = scene.lighting.add({ hue: spec.hue, x: foe.x, y: foe.y - 24, radius: 96, power: 0.7, flicker: 0.1 });
    this.#listen();
  }

  /** Il se bat comme les siens ; on écoute ses gestes pour y ajouter le sien. */
  #listen() {
    const { foe } = this, { enter, strike, wound, died } = foe;
    foe.strike = (blow, at) => { this.blow = blow; return strike.call(foe, blow, at); };
    foe.enter = (state, anim) => { enter.call(foe, state, anim); if (state === 'strike' && this.awake && this.count++ % this.spec.every === 0) TRICKS[this.spec.trick]?.(this); };
    foe.wound = (amount, blow) => {
      if (this.bows && amount >= foe.hp && !foe.dead) { this.#encore(); return false; }
      const before = foe.wear, gone = wound.call(foe, amount, blow);
      if (!gone && foe.wear > before && foe.wear === foe.stats.worn.length) this.#rouse();
      return gone;
    };
    foe.died = () => { died?.call(foe); this.#fall(); };
  }

  get rage() { return this.foe.wear; }

  /** Il t'a vu, et cette fois quelqu'un connaît son nom. */
  #announce() {
    const { foe, spec, scene, id } = this, { flags } = save.data, brief = !!flags[met(id)];
    this.awake = true;
    flags[met(id)] = true;
    save.commit();
    foe.rest = Math.max(foe.rest, 1);
    bus.emit('champion', { name: spec.name, epithet: spec.epithet, brief });
    scene.effects.spell('sceau', foe.x, foe.y - 24, 'or', { scale: 1.4, back: true });
    scene.effects.shake(2.4, 0.4);
    audio.play('gong', { near: 0.5, rate: 1.1 });
  }

  /** À bout : il le dit, et ça se voit. */
  #rouse() {
    const { foe, spec, scene } = this;
    scene.effects.slow(0.35, 0.3);
    scene.effects.spell('anneau', foe.x, foe.y - 22, 'sang', { scale: 1.4 });
    this.light.radius = 130;
    bus.emit('outcry', { text: spec.cry, last: false });
    foe.rest = Math.max(foe.rest, 0.7);
  }

  /** Il tombe, magnifique. On attend. Il se relève : on a applaudi. */
  #encore() {
    const { foe, scene } = this;
    this.bows--;
    foe.act = null;
    foe.enter('stunned', 'death');
    foe.body.setVelocityX(0);
    foe.buried = true;
    foe.stunFor = 2.3;
    scene.effects.bloom(foe.x, foe.y - 24, foe.stats.ichor, true);
    scene.effects.slow(0.6, 0.3);
    this.later(1.5, () => { bus.emit('outcry', { text: this.spec.cry, last: false }); audio.play('grelot', { near: 0.6, rate: 0.6 }); });
    this.later(1.9, () => {
      foe.show('death'); foe.anims.reverse();
      foe.hp = Math.round(foe.maxHp * 0.55);
      foe.wear = 1;
      foe.dye = foe.dye.map((c) => blend(c, 0xffc8d8));
      foe.setTint(foe.dye[1]).setTintMode(Phaser.TintModes.MULTIPLY);
      scene.effects.spell('colonne', foe.x, foe.y, 'sang', { scale: 1.4, back: true });
    });
    this.later(2.3, () => { foe.buried = false; this.spec = { ...this.spec, trick: 'croissant' }; });      // au deuxième acte, il triche
  }

  #fall() {
    const { foe, id, spec, scene } = this, [slot, piece] = spec.gift;
    save.data.flags[fallen(id)] = true;
    Progress.grant(slot, piece);
    save.commit();
    this.light.power = 0;
    bus.emit('outcry', null);
    scene.effects.spell('colonne', foe.x, foe.y + 2, 'or', { scale: 1.45, back: true });
    scene.effects.spell('etoile', foe.x, foe.y - 24, 'or', { scale: 1.3 });
    audio.play('gong', { near: 0.6, rate: 0.8 });
    bus.emit('champion', null);
    scene.champions.later(1.2, null, () => {
      bus.emit('outcry', { text: spec.farewell, last: false });
      bus.emit('quest', { kind: `Nouveau ${WARDROBE[slot].one.toLowerCase()}`, title: WARDROBE[slot].items[piece].name });
    });
  }

  later(wait, act) { this.scene.champions.later(wait, this.foe, act); }

  update(dt) {
    const { foe, scene, spec } = this;
    if (foe.dead) return;
    this.light.x = foe.x; this.light.y = foe.y - 24;
    this.light.power = foe.buried && !foe.stunned ? 0.35 : 0.8;
    if (!this.awake) { if (foe.noticed && !foe.buried && foe.state !== 'stone' && Math.abs(foe.x - scene.player.x) < 240) this.#announce(); return; }
    HABITS[spec.trick]?.(this, dt);
    if ((this.dust -= dt) < 0) { this.dust = 0.16 - this.rage * 0.05; scene.effects.release(foe.x, foe.y - foe.stats.body[1] / 2, [spec.dye, 0xffffff], 1, foe.stats.body[0]); }
  }

  destroy() { this.scene.lighting.remove(this.light); }
}

/** Un ennemi ordinaire, au deuxième tour de royaume : il a pris une leçon. Personne ne connaît son nom, il ne s'annonce pas. */
class Veteran {
  constructor(scene, foe, trick) {
    Object.assign(this, { scene, foe, trick, count: 0 });
    foe.stats = { ...foe.stats, purse: Math.round(foe.stats.purse * VETERAN.purse) };
    foe.hp = foe.maxHp = Math.round(foe.maxHp * VETERAN.hp);
    foe.dye = WORN.map((c) => blend(c, VETERAN.dye));
    foe.setTint(foe.dye[0]).setTintMode(Phaser.TintModes.MULTIPLY);
    this.light = scene.lighting.add({ hue: VETERAN.hue, x: foe.x, y: foe.y - 20, radius: 58, power: 0.55, flicker: 0.1 });
    const { enter, strike } = foe;
    foe.strike = (blow, at) => { this.blow = blow; return strike.call(foe, blow, at); };
    foe.enter = (state, anim) => { enter.call(foe, state, anim); if (state === 'strike' && this.count++ % VETERAN.every === 0) TRICKS[trick](this); };
  }

  get rage() { return 0; }

  update() {
    const { foe, light } = this;
    light.x = foe.x; light.y = foe.y - 20;
    light.power = foe.dead ? 0 : 0.55;
  }

  destroy() { this.scene.lighting.remove(this.light); }
}

/** Les champions de la salle, et leurs gestes à retardement. */
export class Champions {
  constructor(scene) { Object.assign(this, { scene, list: [], waiting: [] }); }

  /** La salle vient de se repeupler. */
  clear() { for (const c of this.list) c.destroy(); this.list = []; this.waiting = []; }

  /** Donne son nom à l'ennemi qui tient un poste de champion. */
  crown(foe, spec) {
    const id = holder(this.scene.room, spec, save.data.flags);
    if (id) { this.list.push(new Champion(this.scene, foe, id)); return; }
    const { room } = this.scene, draw = Math.floor(hash(foe.index * 7 + room.width, room.height + Trials.cycle * 13) * 1e6);
    if (Trials.cycle && !foe.stats.elite && !foe.stats.anchored && draw % ONE_IN === 0) this.list.push(new Veteran(this.scene, foe, SKILLS[Math.floor(draw / ONE_IN) % SKILLS.length]));
  }

  /** Celui-là s'est entraîné, et c'est tout ce qu'on sait de lui. `more` : sa vie, en plus de celle d'un aguerri. */
  train(foe, more = 1) {
    foe.hp = foe.maxHp = Math.round(foe.maxHp * more);
    this.list.push(new Veteran(this.scene, foe, Phaser.Utils.Array.GetRandom(SKILLS)));
  }

  /** Dans `wait` secondes de jeu ; oublié si `foe` est tombé entre-temps. */
  later(wait, foe, act) { this.waiting.push({ wait, foe, act }); }

  update(dt) {
    for (const c of this.list) c.update(dt);
    if (!this.waiting.length) return;
    const due = [];
    this.waiting = this.waiting.filter((w) => { if ((w.wait -= dt) > 0) return true; due.push(w); return false; });
    for (const { foe, act } of due) if (!foe?.dead) act();
  }
}
