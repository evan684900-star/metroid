import { audio } from '../core/audio.js';
import { bus } from '../core/bus.js';
import { input } from '../core/input.js';
import { save } from '../core/save.js';
import { settings } from '../core/settings.js';
import { edgeOf, perk } from './Perks.js';
import { Trials } from './Trials.js';

const POSE = 0.24;            // le bras tendu ; on peut quand même marcher, sauter, et esquiver
const MISSED = 0.5;           // dans le vide : on ne martèle pas la touche
const EARLY = 0.12;           // appuyé un peu trop tôt, pendant une esquive : ça compte
const SAME = 0.35;            // un même geste ne se pare qu'une fois
const MEMORY = 4;             // secondes pour en parer un autre, et que ça monte
const CLIMB = 6;              // la série cesse de monter après tant de parades
const REACH = [8, 42, 54, 4]; // jusqu'où le poing cueille ce qui vole
const NUDGES = 5;             // « c'est maintenant » : pas plus de fois que ça

/**
 * La parade, à la façon d'Ultrakill : un coup de poing donné au moment exact où l'autre
 * frappe. Le temps s'arrête, le coup lui revient, Eon reprend un peu de vie. Une étoile
 * d'or annonce, sur l'ennemi, chaque coup qui se pare (`glint`) ; sans étoile, on esquive.
 *
 * Le combat demande (`meets`, `takes`, `tears`) ; la réponse et la récompense sont ici.
 */
export class Parry {
  constructor(scene, { player, effects, combat }) {
    Object.assign(this, { scene, player, effects, combat });
    this.open = 0;              // secondes où le poing arrête encore quelque chose
    this.wait = 0;              // secondes avant de pouvoir recommencer
    this.asked = 0;
    this.chain = 0;
    this.memory = 0;
    this.from = null;           // le dernier paré, et depuis combien de temps
    this.since = 9;
    this.told = 0;
  }

  /** Il faut avoir déjà tenu une arme : avant, ses mains ne se souviennent de rien. À poings nus, elles n'ont jamais oublié. */
  get known() { return Trials.fists || !!this.player.arsenal.weapon; }

  step(dt) {
    const { player, combat } = this;
    this.open -= dt; this.wait -= dt; this.asked -= dt; this.since += dt; this.told -= dt;
    if (this.chain && (this.memory -= dt) <= 0) this.broken();
    if (player.script || player.dead || this.scene.busy) { this.open = this.asked = 0; return; }
    if (input.justPressed('parry') || (Trials.fists && input.justPressed('attack'))) this.asked = EARLY;
    if (this.asked <= 0 || this.wait > 0 || !this.known || player.movement.busy || player.casting) return;
    this.asked = 0;
    this.open = settings.difficulty.parry;
    this.wait = MISSED;
    player.cast('parry', POSE, true);
    audio.play('poing');
    if (Trials.fists) combat.smash();
  }

  // --- Ce que le combat demande ---------------------------------------------------------

  /** Un coup arrive au corps : le poing l'arrête-t-il ? */
  meets(foe, crushing = false) {
    if (crushing || foe.stats?.crushing) return false;
    if (this.from === foe && this.since < SAME) return true;
    if (this.open <= 0) return false;
    const { player, combat } = this, way = Math.sign(foe.x - player.x) || player.facing;
    player.face(way);
    this.#land(foe, player.x + way * 20, player.y - 22, way);
    if (foe.dead || !foe.wound) return true;              // un souvenir de coup : il n'y a personne au bout
    const { weapon, id } = player.arsenal, might = Trials.fists ? Trials.might * 1.6 : weapon.damage * edgeOf(id);
    combat.riposte(foe, { damage: might * 2.5 * this.#climb, critPower: 1.5, push: 190, stagger: 0, kind: 'parade', breaks: true, heavy: true });
    combat.sure = true;
    foe.clashed = true;
    // Un gardien vacille ; les autres perdent pied à coup sûr.
    if (!foe.dead && !foe.sealed) foe.jarred((foe.stats.elite || foe.stats.poise > 20 ? 4 : foe.stats.poise) * (1 + perk('stagger')), way);
    return true;
  }

  /** Ce qui vole : l'ennemi l'a lancé, il lui revient, et ça explose. Marche aussi sur ce qu'Eon vient de lancer. */
  takes(shot, front, body) {
    if (this.open <= 0 || shot.punched || !(Phaser.Geom.Intersects.RectangleToRectangle(front, shot.area) || Phaser.Geom.Intersects.RectangleToRectangle(body, shot.area))) return false;
    const { player, combat } = this, own = shot.owner === 'eon';
    if (own && !shot.look.punchable) return false;
    const way = Math.abs(shot.x - player.x) > 6 ? Math.sign(shot.x - player.x) : player.facing;
    if (!own) player.face(way);
    this.#land(shot, shot.x, shot.y, player.facing);
    combat.punch(shot, this.#climb);
    return true;
  }

  /** Ce qui roule au sol et que la lame sait déchirer. */
  tears(threat, front) {
    if (this.open <= 0 || !Phaser.Geom.Intersects.RectangleToRectangle(front, threat.area)) return false;
    this.#land(threat, this.player.x + this.player.facing * 22, this.player.y - 18, this.player.facing);
    threat.torn(this.player.facing);
    return true;
  }

  get reach() { return REACH; }
  get #climb() { return 1 + 0.15 * (Math.min(this.chain, CLIMB) - 1); }

  // --- Réussi ------------------------------------------------------------------------------

  #land(what, x, y, way) {
    const { player, effects, scene } = this;
    this.from = what;
    this.since = 0;
    this.wait = 0;                                        // réussi : on peut enchaîner tout de suite
    this.open = Math.min(this.open, 0.08);                // deux balles à la fois comptent toutes les deux
    this.chain++;
    this.memory = MEMORY;
    if (player.casting) player.casting.time = 0.1;
    player.shield(0.45, 'parade');
    if (!Trials.has('soif')) player.vitals.heal(8 + perk('parry'));
    player.vitals.gain((Trials.fists ? 22 : 16) * (1 + perk('echo')));
    player.glint(0xffe9b0, 0.08);
    scene.drama.counter(x, y, way, this.chain);
    if (!Trials.has('soif')) effects.mend(player, false);
    if (player.grounded) player.body.velocity.x = -way * 60; else player.body.velocity.y = Math.min(player.body.velocity.y, -110);
    audio.play('parade-or', { rate: 1 + 0.06 * (Math.min(this.chain, CLIMB) - 1) });
    audio.duck(0.6, 0.35);
    save.data.flags.paume = true;                         // il a compris : plus besoin de le lui dire
    bus.emit('parried', { chain: this.chain });
  }

  /** Touché, ou trop longtemps sans rien parer : la série s'arrête là. */
  broken() { if (this.chain) { this.chain = 0; bus.emit('parry-end'); } }

  // --- L'étoile d'or ---------------------------------------------------------------------------

  /** Le coup part dans un instant, et il se pare. */
  glint(foe, x, y) {
    if (!this.known) return;
    this.effects.gleam(x, y);
    foe.sound('eclat-or', 0.9);
    this.#teach(foe);
  }

  /** Les premières fois, on le dit avec des mots. */
  #teach(foe) {
    const { flags } = save.data, { player, scene } = this;
    if (flags.paume || this.told > 0 || (flags.paumes ?? 0) >= NUDGES || scene.lessons?.partner || !settings.is('hints', 'on') || Math.hypot(foe.x - player.x, foe.y - player.y) > 150) return;
    flags.paumes = (flags.paumes ?? 0) + 1;
    this.told = 14;
    bus.emit('message', { text: ['Une étoile d’or sur lui : ', { key: 'parry' }, ' juste à cet instant, et son coup lui revient'], seconds: 4.4 });
  }
}
