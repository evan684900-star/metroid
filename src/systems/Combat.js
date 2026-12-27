import { settings } from '../core/settings.js';
import { save } from '../core/save.js';
import { audio } from '../core/audio.js';
import { bus } from '../core/bus.js';
import { view } from '../core/viewport.js';
import { Projectile } from '../entities/foes/Projectile.js';
import { Mote } from '../entities/props/Mote.js';
import { Purse } from './Purse.js';
import { sparksOf } from '../art/outfit.js';
import { perk, edgeOf } from './Perks.js';
import { spotted } from './Sightings.js';
import { grit } from './Grit.js';
import { Parry } from './Parry.js';
import { Ailments } from './Ailments.js';
import { Armory } from './Armory.js';
import { Thirteenth } from './Thirteenth.js';
import { Trials } from './Trials.js';

const rect = (x, y, facing, [back, front, up, down]) => new Phaser.Geom.Rectangle(facing > 0 ? x - back : x - front, y - up, back + front, up - down);
const overlap = Phaser.Geom.Intersects.RectangleToRectangle;
const bounds = (body) => new Phaser.Geom.Rectangle(body.x, body.y, body.width, body.height);
const PERFECT = 0.11;          // renvoyé à moins de ce temps de l'impact, un projectile repart deux fois plus fort
const LOOM = 0.34;             // un élan qui va toucher Eon s'annonce autant de secondes avant
const BLAST = 66;              // ce qu'un projectile rendu du poing emporte autour de lui
const swell = (body, grow) => new Phaser.Geom.Rectangle(body.x - grow, body.y - grow, body.width + grow * 2, body.height + grow * 2);

/**
 * L'arbitre : qui touche qui, combien ça fait mal, et ce que ça rapporte.
 * Les armes, les pouvoirs et les ennemis passent tous par ici.
 */
export class Combat {
  constructor(scene, { player, effects, barriers }) {
    Object.assign(this, { scene, player, effects, barriers });
    this.foes = [];
    this.shots = [];
    this.threats = [];             // ondes, chutes, racines, rayons : voir threats.js
    this.motes = [];
    this.turn = 0;                 // secondes avant qu'un autre ennemi ose attaquer
    this.sure = false;             // prochain coup critique garanti (esquive parfaite)
    this.grazed = new Set();       // frôlés pendant l'esquive en cours
    this.blame = null;             // qui, ou quoi, a touché Eon en dernier
    this.purse = new Purse(scene);
    this.parry = new Parry(scene, { player, effects, combat: this });
    this.ailments = new Ailments(scene, this);
    this.armory = new Armory(scene, { player, effects, barriers, combat: this, ailments: this.ailments });
    this.thirteenth = new Thirteenth(scene, { player, effects, combat: this });

    player.on('strike', (move, weapon, struck) => this.#swing(move, weapon, struck));
    player.on('charged', () => effects.ring(player.x, player.y - 20, 'glow-cold', 1));
  }

  get difficulty() { return settings.difficulty; }

  // --- Eon frappe -----------------------------------------------------------------

  #swing(move, weapon, struck) {
    if (!move.box.some(Boolean)) return;                 // un arc ne touche que par ses flèches
    const { player } = this, far = 1 + perk('reach'), [back, front, up, down] = move.box;
    const area = rect(player.x, player.y, player.facing, [back * far, front * far, up * (1 + perk('reach') / 2), down]);
    const hit = this.strike(area, {
      damage: weapon.damage * move.power * edgeOf(player.arsenal.id) * player.arsenal.keen, crit: weapon.crit, critPower: weapon.critPower, push: move.push,
      stagger: move.stagger, echo: weapon.echo, heavy: move.heavy, kind: 'arme', weapon, move, digs: weapon.digs && move === weapon.down,
    }, struck);
    if (hit && move === weapon.down) { player.movement.bounce(300 * (weapon.spring ?? 1) * (1 + perk('spring'))); player.shield(0.08, 'rebond'); }
  }

  /**
   * Applique un coup d'Eon à une zone. `struck` retient ce qui a déjà été
   * touché par le même geste. Renvoie vrai si quelque chose a été touché.
   */
  strike(area, blow, struck = new Set()) {
    let any = false;
    for (const foe of this.foes) {
      if (foe.dead || foe.buried || struck.has(foe) || !overlap(area, bounds(foe.body))) continue;
      struck.add(foe);
      any = true;
      this.#wound(foe, blow);
    }
    for (const shot of this.shots) {
      if (shot.owner === 'eon' || struck.has(shot) || !overlap(area, shot.area)) continue;
      struck.add(shot);
      any = true;
      this.#sendBack(shot, blow.heavy);
    }
    for (const threat of this.threats) {
      if (!threat.torn || struck.has(threat) || !overlap(area, threat.area)) continue;
      struck.add(threat);
      any = true;
      threat.torn(this.player.facing);
      this.effects.hold(0.03);
    }
    if (this.barriers.strike(area, blow.digs ? 'glas' : blow.kind, struck)) any = true;
    if (this.scene.breakables.strike(area, struck)) any = true;
    return any;
  }

  /**
   * La lame renvoie ce qu'on lui lance, à celui qui l'a lancé. Cueilli au tout dernier moment, le coup
   * repart plus vite, traverse les gardes et frappe comme une charge.
   */
  #sendBack(shot, heavy = false, quiet = false) {
    const { player, effects } = this, perfect = heavy || shot.due(player) < PERFECT;
    shot.reflect(player.facing, this.#thrower(shot), perfect);
    shot.power = Math.max(22, shot.damage * 1.4) * (Trials.fists ? Trials.might / 20 : player.arsenal.id ? edgeOf(player.arsenal.id) : 1) * (perfect ? 2 : 1);
    if (quiet) { bus.emit('sent-back', { perfect }); return; }
    player.vitals.gain(perfect ? 10 : 4);
    effects.impact(shot.x, shot.y, perfect ? 1.3 : 0.7);
    effects.hold(shot.look.heavy || perfect ? 0.08 : 0.04);
    audio.play(shot.look.heavy ? 'parade' : 'orbe', { rate: shot.look.heavy ? 1.1 : 1.3 });
    bus.emit('sent-back', { perfect });
    effects.spell('anneau', shot.x, shot.y, perfect ? 'or' : 'echo', { scale: perfect ? 0.95 : 0.5, power: 0 });
    if (!perfect) return;
    effects.spell('sceau', shot.x, shot.y, 'or', { scale: 1, power: 0 });
    effects.gash(shot.x, shot.y, player.facing, { angle: 45, scale: 1.2, tint: 0xfff4c8 });
    effects.gash(shot.x, shot.y, player.facing, { angle: -45, scale: 1.2 });
    effects.ring(shot.x, shot.y, 'glow-warm', 1.4);
    effects.burst(shot.x, shot.y, [0xffffff, 0xfff0c8, 0xffc45a], 14, player.facing);
    effects.slow(0.2, 0.35);
    effects.shake(2.6, 0.14);
    audio.play('parade', { rate: 0.85 });
    audio.play('fer', { near: 0.8 });
  }

  /** Rendu du poing (Parry.js) : il repart encore plus fort, et il explose. Ce qu'Eon vient de lancer aussi, s'il le rattrape. */
  punch(shot, climb) {
    if (shot.owner === 'eon') {
      const { power } = shot;
      shot.from = null;
      shot.reflect(this.player.facing, this.#thrower(shot), true);
      Object.assign(shot, { punched: true, power: power * 2 * climb, struck: new Set() });
    } else {
      this.#sendBack(shot, true, true);
      shot.power *= 1.25 * climb;
    }
    shot.boom = true;
  }

  /** Il éclate là où il touche, et tous ceux d'à côté en prennent leur part. */
  #blast(shot, x, y, hit = null) {
    const { effects } = this;
    shot.boom = false;
    effects.spell('deflagration', x, y, 'or', { scale: 1.5, power: 1.4 });
    effects.ring(x, y, 'glow-warm', 3.4);
    effects.burst(x, y, [0xffffff, 0xfff0c8, 0xffc45a, 0xef7d31], 26);
    effects.shake(4.2, 0.26);
    effects.hold(0.07);
    audio.play('eclate');
    for (const foe of this.foes) {
      if (foe === hit || foe.dead || foe.buried || Math.hypot(Phaser.Math.Clamp(x, foe.body.x, foe.body.right) - x, Phaser.Math.Clamp(y, foe.body.y, foe.body.bottom) - y) > BLAST) continue;
      this.#wound(foe, { damage: shot.power * 0.6, critPower: 1.5, push: 160, stagger: 2, kind: 'renvoi', heavy: true, at: y });
    }
  }

  /** À mains nues, le poing ouvre ce que la lame ouvrirait : ronces, jarres, murs creux. Il ne blesse personne. */
  smash() {
    const { player } = this, [back, front, up, down] = this.parry.reach, area = rect(player.x, player.y, player.facing, [back, front, up, down - 26]), struck = new Set();
    const wall = this.barriers.strike(area, 'arme', struck), jar = this.scene.breakables.strike(area, struck);
    if (wall || jar) this.effects.hold(0.03);
  }

  /** Le contrecoup d'une parade : tout de suite, à bout portant. */
  riposte(foe, blow) { this.#wound(foe, blow); }

  /** Un ennemi s'élance, et sa course va croiser celle d'Eon : l'étoile d'or part à temps. */
  #loom(foe, body) {
    if (foe.state !== 'strike') { foe.loomed = false; return; }
    if (foe.loomed || foe.heralded || foe.omen || this.scene.time.now - (foe.shone ?? -1e4) < 600 || foe.stats.crushing || !foe.touch || foe.dead) return;
    const { player } = this, vx = foe.body.velocity.x - player.body.velocity.x, vy = foe.body.velocity.y - player.body.velocity.y, soon = bounds(foe.body);
    for (const t of [0, 0.5, 1]) {
      const at = new Phaser.Geom.Rectangle(soon.x + vx * LOOM * t, soon.y + vy * LOOM * t, soon.width, soon.height);
      if (!overlap(at, body)) continue;
      foe.loomed = true;
      this.parry.glint(foe, foe.x + foe.facing * foe.body.halfWidth, foe.body.y + 6);
      return;
    }
  }

  /** Celui qui l'a lancé, sinon l'ennemi le plus proche devant Eon. */
  #thrower(shot) {
    const { player, foes } = this, up = (f) => f && !f.dead && !f.buried && !f.gone;
    if (up(shot.from) && Math.hypot(shot.from.x - player.x, shot.from.y - player.y) < 620) return shot.from;
    const far = (f) => Math.hypot(f.x - player.x, f.y - player.y);
    return foes.filter((f) => up(f) && (f.x - player.x) * player.facing > -10 && far(f) < 340).sort((a, b) => far(a) - far(b))[0] ?? null;
  }

  #wound(foe, blow) {
    const { effects, player } = this;
    const dir = Math.sign(foe.x - player.x) || player.facing;
    // Le marteau passe toutes les gardes, sauf celle d'un gardien qui n'écoute pas encore.
    if (foe.guards(blow, dir) && (foe.sealed || !(blow.weapon?.breaks || blow.breaks))) { this.#deflect(foe, dir, blow); return; }
    const keen = this.armory.craft(foe, blow, dir);
    const crit = this.sure || foe.stunned || Math.random() < (blow.crit ?? 0) + (blow.kind === 'arme' ? perk('crit') : 0);
    if (blow.kind === 'arme') this.sure = false;
    const amount = Math.max(1, Math.round(blow.damage * keen * this.#mood * (crit ? blow.critPower ?? 1.8 : 1) * (0.92 + Math.random() * 0.16)));
    const x = Phaser.Math.Clamp(player.x + dir * 30, foe.body.x, foe.body.right), y = Phaser.Math.Clamp(blow.at ?? player.y - 20, foe.body.y + 4, foe.body.bottom - 4);
    const died = foe.wound(amount, { dir, push: blow.push, kind: blow.kind, stagger: (blow.stagger ?? 1) * (crit ? 1.5 : 1) * (1 + perk('stagger')) });

    effects.hit(x, y, dir, foe.stats.ichor, { crit, heavy: blow.heavy });
    if (keen > 1 && !crit) { effects.gash(x, y, dir, { angle: 40, scale: 0.9, tint: sparksOf(player.arsenal.id)[1] }); audio.play('crit', { near: 0.35, rate: 1.5 }); }
    effects.hold(died ? (foe.stats.elite ? 0.14 : 0.09) : crit ? 0.085 : blow.heavy ? 0.065 : 0.04);
    effects.shake(died || crit || blow.heavy ? 2.4 : 1.1, 0.14);
    bus.emit('struck', { crit, died });
    audio.play(crit ? 'crit' : foe.stats.hurtSound);
    if (blow.kind === 'arme') player.vitals.gain(blow.echo * (1 + perk('echo')));
    if (crit && perk('sip')) this.mend(perk('sip'));
    if (blow.kind === 'arme' || blow.power) this.thirteenth.hit(blow.move ?? blow.power ?? blow.weapon);
    this.armory.mark(foe, blow);
    if (died) { this.#fell(foe, blow); return; }
    if (blow.move?.lifts || blow.tosses) foe.launch(dir);
    else if (blow.kind === 'arme' && !player.grounded && foe.juggle(dir)) player.movement.hover();
  }

  /** Une brûlure mord : pas d'arrêt sur image, pas de recul, juste la vie qui s'en va. */
  scald(foe, power) {
    if (foe.dead || foe.buried || foe.guards({ kind: 'feu' }, 0) || !foe.wound(Math.max(1, Math.round(power * this.#mood)), { dir: this.player.facing, push: 0, stagger: 0, kind: 'feu' })) return;
    this.#fell(foe, {});
  }

  #fell(foe, blow) {
    audio.play(foe.stats.deathSound);
    if (blow.weapon?.leech) this.mend(blow.weapon.leech);
    if (perk('crew')) this.mend(perk('crew'));
    save.data.kills++;
    spotted(foe.kind, 1);
    this.#spill(foe);
  }

  /** Dos au mur, ou menton levé. */
  get #mood() {
    const { hp, maxHp } = this.player.vitals;
    return 1 + (hp < maxHp * 0.3 ? perk('rage') : 0) + (hp >= maxHp ? perk('pride') : 0) + perk('lamps') * save.data.items.filter((i) => i.startsWith('lampe-')).length;
  }

  /** Le coup sonne creux : une étincelle, et Eon recule d'un pas. */
  #deflect(foe, dir, blow = {}) {
    const { player, effects } = this, x = Phaser.Math.Clamp(player.x + dir * 24, foe.body.x, foe.body.right), y = blow.at ?? player.y - 22;
    effects.impact(x, y, 0.6);
    effects.burst(x, y, [0xffffff, 0xfff0c8, 0xf4b45c], 7, -dir);
    effects.hold(0.05);
    audio.play('parade');
    if (player.grounded && blow.kind !== 'renvoi') player.body.velocity.x = -dir * 150;
  }

  /** L'écho d'Eon refait un coup déjà donné, de là où il est ; il frappe un peu moins fort. */
  echo({ move, weapon, id }, { x, y }, facing, struck) {
    if (move.arrows && !struck.has(move)) { struck.add(move); this.armory.repeat(move, weapon, id, { x, y }, facing); }
    const [back, front, up, down] = move.box;
    this.strike(rect(x, y, facing, [back, front, up, down]), { damage: weapon.damage * move.power * edgeOf(id) * 0.7, crit: weapon.crit, critPower: weapon.critPower, push: move.push, stagger: move.stagger, echo: 0, kind: 'arme' }, struck);
  }

  mend(amount) {
    if (Trials.has('soif')) return;
    this.player.vitals.heal(amount);
    this.effects.mend(this.player, amount > 10);
  }

  /** Braises lâchées par un ennemi abattu. */
  #spill(foe) {
    const hurt = this.player.vitals.hp < this.player.vitals.maxHp * 0.5;
    for (let i = 0; i < foe.stats.motes; i++) this.motes.push(new Mote(this.scene, foe.x, foe.body.center.y, i === 0 && (hurt || foe.stats.elite) ? 'vie' : 'echo'));
    if (foe.stats.purse && !foe.stats.boss) this.purse.spill(foe.x, foe.body.center.y, foe.stats.purse * Trials.bounty);
  }

  // --- On frappe Eon ------------------------------------------------------------------

  /**
   * Un ennemi touche Eon. `dodged` : le coup était esquivable ; le frôler
   * pendant une esquive ralentit le temps et promet un coup critique. `by` : à qui s'en prendre, si ce n'est pas `foe`.
   */
  harm(damage, fromX, { dodged = true, foe = null, by = foe } = {}) {
    const { player, effects } = this;
    if (player.dead || player.script || this.scene.busy) return false;
    if (foe && dodged && this.parry.meets(foe)) return false;
    if (player.safe > 0) {
      if (dodged && (player.guard === 'dodge' || player.guard === 'dash') && !this.sure) {
        this.sure = true;
        player.guard = 'parfaite';
        player.vitals.gain(12);
        effects.slow(0.42 + perk('lull'));
        effects.ring(player.x, player.y - 18);
        audio.play('charge');
        bus.emit('perfect');
      }
      return false;
    }
    this.starts();                 // touché, Eon a le temps de se reprendre
    let amount = Math.max(1, Math.round(damage * this.difficulty.harm * this.#stakes() * (1 - perk('hide'))));
    const spared = amount >= player.vitals.hp && this.#spare(), dir = Math.sign(player.x - fromX) || -player.facing;
    if (spared) amount = Math.max(1, player.vitals.hp - 1);
    // Tout s'arrête, le monde s'assombrit, la musique s'étouffe : on sait qu'on a eu mal.
    effects.fracture(player.x, player.y - 18, dir);
    effects.slow(0.14, 0.5);
    effects.hold(0.13);
    effects.shake(4.5, 0.3);
    player.glint(0xffffff, 0.06);
    audio.duck(0.5, 0.3);
    bus.emit('hurt', amount);
    this.parry.broken();
    this.blame = by?.kind ?? by ?? this.#nearest(fromX);
    player.hurt(amount, dir);
    if (spared) { this.mend(Math.round(player.vitals.maxHp * 0.3)); effects.ring(player.x, player.y - 18, 'glow-warm', 3); effects.slow(0.5, 0.3); audio.play('ignite'); }
    if (foe && !foe.dead && perk('thorns') && !foe.guards({ kind: 'ronce' }, -dir)) this.#wound(foe, { damage: perk('thorns'), push: 60, stagger: 1 });
    return true;
  }

  /** Une menace n'a pas de visage : c'est celle du gardien, ou de l'ennemi le plus proche. */
  #nearest(x) {
    const { arena } = this.scene, up = this.foes.filter((f) => !f.dead && f.noticed).sort((a, b) => Math.abs(a.x - x) - Math.abs(b.x - x));
    return arena?.fighting ? arena.id : up[0]?.kind ?? null;
  }

  /** Face à un gardien, ce que valent les coups : selon la difficulté, et selon le nombre de fois où il a déjà gagné. */
  #stakes() {
    const { arena } = this.scene;
    return arena?.fighting ? this.difficulty.duel * grit(arena.id) : 1;
  }

  /** Le gardien vacille et change de phase : Eon reprend son souffle, lui aussi. */
  catchBreath() {
    const { vitals } = this.player, { relief } = this.difficulty;
    if (relief && vitals.hp > 0 && vitals.hp < vitals.maxHp) this.mend(Math.round(vitals.maxHp * relief));
  }

  /** La Bougie de secours : une fois, puis il faut une lanterne. */
  #spare() {
    if (!perk('spare') || save.data.flags.bougie) return false;
    save.data.flags.bougie = true;
    return true;
  }

  /** Coup d'arme d'un ennemi : renvoie vrai si Eon était dans la zone. */
  foeStrike(foe, { box, damage, crushing = foe.stats?.crushing }) {
    if (!overlap(rect(foe.x, foe.y, foe.facing, box), bounds(this.player.body))) return false;
    if (this.player.dead || this.player.script || this.scene.busy) return true;
    if (this.parry.meets(foe, crushing) || (!crushing && this.#clash(foe))) return true;
    this.harm(damage, foe.x, crushing ? { by: foe } : { foe });
    return true;
  }

  /**
   * Fer contre fer : la lame d'Eon et la sienne arrivent ensemble. Personne n'est blessé,
   * l'autre perd l'équilibre, et le coup suivant porte à coup sûr.
   */
  #clash(foe) {
    const { player, effects } = this, { arsenal } = player;
    if (!arsenal.crossing || player.safe > 0 || (foe.x - player.x) * player.facing < -6 || !foe.jarred) return false;
    const x = (foe.x + player.x) / 2 + player.facing * 6, y = player.y - 24;
    arsenal.crossed = true;
    foe.clashed = true;
    player.shield(0.34, 'parade');
    player.vitals.gain(14 + 10 * perk('echo'));
    if (perk('parry')) player.vitals.heal(perk('parry'));
    this.sure = true;
    effects.impact(x, y, 1.5);
    effects.gash(x, y, player.facing, { angle: 45, scale: 1.5, tint: 0xfff4c8 });
    effects.gash(x, y, player.facing, { angle: -45, scale: 1.5 });
    effects.burst(x, y, [0xffffff, 0xfff0c8, 0xf4b45c], 22);
    effects.ring(x, y, 'glow-warm', 1.6);
    effects.hold(0.12);
    effects.slow(0.26, 0.3);
    effects.shake(3.2, 0.18);
    audio.play('parade', { rate: 0.8 });
    audio.play('fer');
    bus.emit('clash');
    player.body.velocity.x = -player.facing * 110;
    foe.jarred(3.2 * (1 + perk('stagger')), player.facing);
    return true;
  }

  /** `look` : apparence et conduite du projectile, voir Projectile.js. */
  shoot(x, y, vx, vy, damage, look) {
    const shot = new Projectile(this.scene, x, y, vx, vy, damage, look), far = (f) => Math.hypot(f.x - x, f.body.center.y - y) - f.stats.body[1] / 2;
    // Qui l'a lancé ? Celui dont il sort. C'est à lui que la lame le rendra.
    shot.from = this.foes.filter((f) => !f.dead && far(f) < 90).sort((a, b) => far(a) - far(b))[0] ?? null;
    this.shots.push(shot);
    if (look?.sound !== null) audio.play(look?.sound ?? 'orbe');
    return shot;
  }

  /** Tir d'Eon, ou de son compagnon. */
  cast(x, y, vx, vy, power, look) {
    const shot = new Projectile(this.scene, x, y, vx, vy, 0, look);
    Object.assign(shot, { owner: 'eon', power, struck: new Set() });
    if (look.flips) shot.sprite.setFlipX(vx < 0);
    if (look.aims) shot.sprite.rotation = Math.atan2(vy, vx);
    this.shots.push(shot);
    return shot;
  }

  /** Une flèche trouve autre chose que quelqu'un : des ronces, une jarre, un cristal. */
  #lands(shot) {
    const { blow, area, struck } = shot, wall = this.barriers.strike(area, blow.kind, struck);
    return this.scene.breakables.strike(area, struck) || wall;
  }

  /** L'Ombrelle ouverte, prête à charger : rien ne passe devant. */
  #parry(shot) {
    const { player } = this, { arsenal } = player;
    if (!arsenal.charging || !arsenal.weapon.canopy || !overlap(rect(player.x, player.y, player.facing, [4, 34, 52, 0]), shot.area)) return false;
    this.#sendBack(shot, true);                    // toujours un renvoi parfait : c'est son métier
    audio.play('parade', { rate: 1.2 });
    return true;
  }

  /** Lâche une menace : onde de choc, chute, racine, rayon… */
  unleash(threat) { this.threats.push(threat); return threat; }

  /** Tout ce qui volait retombe : le combat est fini. */
  hush() { for (const o of [...this.shots, ...this.threats]) o.destroy(); this.shots = []; this.threats = []; }

  /** Passe une liste en revue. Un coup peut la vider en chemin (`hush`), ou y ajouter : ce qui n'y est plus est ignoré, ce qui arrive est gardé. */
  #sift(list, keep) {
    const done = new Set();
    for (const one of [...this[list]]) if (this[list].includes(one) && !keep(one)) done.add(one);
    if (done.size) this[list] = this[list].filter((one) => !done.has(one));
  }

  /** Un ennemi demande la permission d'attaquer : jamais toute la meute à la fois. */
  mayAttack() {
    if (this.turn > 0 || this.foes.filter((f) => !f.dead && f.attacking).length >= this.difficulty.pack) return false;
    this.turn = 0.05;                    // deux qui demandent à la même image ne partent pas ensemble
    return true;
  }
  /** Un ennemi qui a vu Eon est-il assez près pour que chaque instant compte ? */
  close({ x, y }) { return this.foes.some((f) => !f.dead && !f.buried && f.noticed && Math.abs(f.x - x) < 230 && Math.abs(f.y - y) < 130); }
  /** L'un d'eux s'élance : les autres attendent leur tour. */
  starts() { this.turn = Math.max(this.turn, this.difficulty.turn); }

  // --- À chaque image --------------------------------------------------------------------

  /** `world` : le temps des autres, nul pendant le Suspens. */
  update(dt, time, world = dt) {
    const { player } = this, { scrollX, scrollY } = this.scene.cameras.main, { width, height } = view;
    const near = (o, m) => o.x > scrollX - m && o.x < scrollX + width + m && o.y > scrollY - m && o.y < scrollY + height + m;
    const body = bounds(player.body), slipping = player.safe > 0 && ['dodge', 'dash', 'parfaite'].includes(player.guard);
    if (!slipping) this.grazed.clear();
    this.parry.step(dt);
    this.turn -= world;
    this.#sift('foes', (foe) => {
      if (foe.gone) { foe.destroy(); return false; }
      if (!foe.stats.boss && !near(foe, 160)) {
        if (foe.dead) { foe.destroy(); return false; }      // tombé hors de vue : rien à attendre
        foe.sleep();
        return true;
      }
      if (!foe.dead && this.scene.still.holds(foe)) { foe.freeze(dt); return true; }
      if (foe.stopped) foe.thaw();
      foe.step(dt, player);
      this.#loom(foe, body);
      if (!foe.dead && !foe.buried && foe.touch && !(foe.aloft && !foe.body.blocked.down) && overlap(swell(foe.body, -2), body)) this.harm(foe.touch * (foe.attacking ? foe.touchPower : 1), foe.x, { dodged: foe.attacking, foe });
      if (slipping && perk('graze') && !foe.dead && !foe.buried && !this.grazed.has(foe) && overlap(bounds(foe.body), body)) { this.grazed.add(foe); this.#wound(foe, { damage: perk('graze'), critPower: 1.5, push: 30, stagger: 1 }); }
      return true;
    });
    const front = rect(player.x, player.y, player.facing, this.parry.reach);
    if (world) this.#sift('shots', (shot) => {
      if (!shot.update(dt, player, this.scene.terrain.grid)) { if (shot.boom) this.#blast(shot, shot.x, shot.y); return false; }
      if (this.parry.takes(shot, front, body)) return true;
      if (shot.owner === 'eon') {
        const foe = this.foes.find((f) => !f.dead && !f.buried && !shot.struck?.has(f) && overlap(shot.area, bounds(f.body)));
        if (foe) {
          if (foe.returns?.(shot)) return true;          // il l'a reprise au vol
          const sent = shot.owner === 'eon' && shot.damage > 0;
          this.#wound(foe, sent ? { damage: shot.power, crit: shot.perfect ? 1 : 0, critPower: 1.5, push: 110, stagger: shot.perfect ? 4 : 2, kind: 'renvoi', breaks: shot.perfect, heavy: shot.perfect, at: shot.y } : shot.blow ? { ...shot.blow, damage: shot.power, at: shot.y } : { damage: shot.power ?? 22, critPower: 1.5, push: 90, stagger: 0.8 });
          if (shot.boom) { this.#blast(shot, shot.x, shot.y, foe); shot.burst(this.effects); return false; }
          if (!shot.look.pierces) { shot.burst(this.effects); return false; }
          shot.struck.add(foe);
        } else if (shot.blow && !shot.look.pierces && this.#lands(shot)) { shot.burst(this.effects); return false; }
      } else if (this.#parry(shot)) {
        return true;
      } else if (overlap(shot.area, body)) {
        if (this.harm(shot.damage, shot.x, { by: shot.from })) { shot.burst(this.effects); return false; }
      }
      return true;
    });
    for (const t of [...this.threats]) if (world && t.torn) this.parry.tears(t, front);
    if (world) this.#sift('threats', (t) => t.update(dt, player, this) || (t.destroy(), false));
    this.motes = this.motes.filter((m) => {
      if (!m.update(dt, time, player)) return true;
      if (m.kind === 'vie') this.mend(10); else player.vitals.gain(5);
      audio.play('echo');
      return false;
    });
    this.purse.update(dt, time);
    this.ailments.update(world);
    this.armory.update(dt);
    this.thirteenth.update(dt);
  }
}
