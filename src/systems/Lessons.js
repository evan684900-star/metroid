import { TILE } from '../data/constants.js';
import { bus } from '../core/bus.js';
import { audio } from '../core/audio.js';
import { save } from '../core/save.js';
import { Trials } from './Trials.js';
import { Souvenir } from '../entities/foes/Souvenir.js';

/** `say` : ce qu'on lit, avec les vraies touches du joueur ({ key }) ; `goal` : combien de fois. */
const LESSONS = [
  { id: 'combo', title: 'Enchaîner', say: [{ key: 'attack' }, ' trois fois de suite'], goal: 3 },
  { id: 'charge', title: 'Charger', say: ['Garde ', { key: 'attack' }, ' appuyé, puis lâche tout'], goal: 1 },
  { id: 'rebond', title: 'Rebondir', say: ['Saute par-dessus lui, puis ', { key: 'down' }, ' et ', { key: 'attack' }], goal: 1 },
  { id: 'renvoi', title: 'Renvoyer', say: ['Il te lance une lumière : frappe-la, elle repart d’où elle vient'], goal: 2 },
  { id: 'esquive', title: 'Esquiver', say: [{ key: 'dodge' }, ' à travers son coup, quand il s’élance'], goal: 1 },
  { id: 'parade', title: 'Parer', say: ['L’étoile d’or annonce son coup : ', { key: 'parry' }, ' au même instant, et il lui revient'], goal: 2 },
  { id: 'soin', title: 'Se soigner', say: ['Garde ', { key: 'heal' }, ' appuyé : tes coups donnent de l’Echo, et l’Echo redevient de la vie'], goal: 1 },
];
/** Ce qui a un sens pour lui : à poings nus on n'enchaîne rien, et la Soif ne se soigne pas. */
const useful = () => LESSONS.filter(({ id }) => !(Trials.fists && ['combo', 'charge', 'rebond'].includes(id)) && !(Trials.has('soif') && id === 'soin'));
const PLACE = { room: 'seuil', x: 22.5, y: 34, stone: 30.4 };
const FAR = 300;              // au-delà, on a compris : Eon a mieux à faire
const PRAISE = ['Tes mains s’en souviennent.', 'Voilà. Comme avant.', 'Plus haut que lui.', 'À l’envoyeur.', 'Il n’a touché que l’air.', 'Le temps lui-même s’est arrêté pour regarder.', 'On se relève. C’est la leçon la plus longue.'];

/**
 * Le petit entraînement, juste après la première épée : un souvenir de lumière donne la
 * réplique à Eon, une leçon à la fois. On peut le quitter quand on veut, en marchant ou
 * en le lui disant, et le retrouver près de la pierre où l'épée était plantée.
 */
export class Lessons {
  constructor(scene, room, guide) {
    this.scene = scene;
    this.here = room.id === PLACE.room && !scene.dream && !scene.flipped;
    this.partner = null;
    if (!this.here) return;
    const { player } = scene, idle = () => !this.partner && (!!save.data.weapon || Trials.fists) && scene.combat.foes.every((f) => f.kind !== 'souvenir');
    guide.offer({ x: PLACE.stone * TILE, y: PLACE.y * TILE, reach: 26, when: () => idle() && !!save.data.flags.lecon, label: () => 'S’entraîner', act: () => this.begin() });
    guide.offer({ get x() { return player.x; }, get y() { return player.y; }, reach: 10, when: () => !!this.partner && this.pause <= 0 && this.lesson.id !== 'soin', label: () => 'Passer l’entraînement', act: () => this.end(false) });
    const swing = (move, weapon) => { this.move = move; this.weapon = weapon; };
    player.on('slash', swing);             // annoncé juste avant que le coup ne porte
    const off = bus.on('sent-back', () => { if (this.lesson?.id === 'renvoi') this.#score(); });
    const healed = bus.on('mended', () => { if (this.lesson?.id === 'soin') this.#score(); });
    scene.events.once('shutdown', () => { off(); healed(); bus.emit('lesson', null); });
  }

  get lesson() { return this.partner ? this.course[this.step] : null; }

  begin() {
    if (!this.here || this.partner) return;
    const { scene } = this, partner = new Souvenir(scene, PLACE.x, PLACE.y);
    scene.terrain.collideWith(partner);
    scene.combat.foes.push(partner);
    partner.onHit = (kind) => this.#hit(kind);
    partner.onDodged = () => { if (this.lesson?.id === 'esquive') this.#score(); };
    partner.onParried = () => { if (this.lesson?.id === 'parade') this.#score(); };
    scene.effects.ring(partner.x, partner.y - 20, 'glow-warm', 3);
    scene.effects.release(partner.x, partner.y - 20, partner.stats.ichor, 30, 30);
    audio.play('whisper');
    this.partner = partner;
    this.course = useful();
    this.step = -1;
    this.pause = 0;
    this.#next();
  }

  #next() {
    this.step++;
    if (this.step >= this.course.length) { this.end(true); return; }
    this.done = 0;
    const { id } = this.lesson;
    this.partner.lesson = id === 'soin' ? null : id;       // là, il attend
    this.partner.rest = 1.1;
    if (id === 'soin') { const { vitals } = this.scene.player; vitals.damage(Math.max(0, Math.min(vitals.hp - 20, vitals.hp - vitals.maxHp * 0.66))); }
    this.#tell();
  }

  #tell(praise = null) { const { title, say, goal } = this.lesson; bus.emit('lesson', { title, say, goal, done: this.done, step: this.step + 1, total: LESSONS.length, praise }); }

  /** Un coup a porté : était-ce le bon ? */
  #hit(kind) {
    const { lesson, move, weapon } = this;
    if (!lesson || kind !== 'arme' || !weapon) return;
    if (lesson.id === 'combo') {
      const i = weapon.chain.indexOf(move);
      if (i < 0) return;
      this.#score(i + 1);
    } else if ((lesson.id === 'charge' && (move === weapon.heavy || move === weapon.launch)) || (lesson.id === 'rebond' && move === weapon.down)) this.#score();
  }

  /** `now` : où l'on en est, si ça ne s'additionne pas. */
  #score(now = this.done + 1) {
    if (this.pause > 0) return;
    this.done = now;
    const { lesson, partner, scene } = this, passed = now >= lesson.goal;
    this.#tell(passed ? PRAISE[this.step] : null);
    if (!passed) return;
    this.pause = 1.5;
    partner.lesson = null;
    scene.effects.ring(partner.x, partner.y - 20, 'glow-warm', 1.6);
    audio.play('rune', { near: 0.7 });
  }

  update(dt) {
    const { partner, scene } = this;
    if (!partner) return;
    if (scene.player.dead || partner.gone || !partner.active || Math.hypot(scene.player.x - partner.home.x, scene.player.y - partner.home.y) > FAR) { this.end(false); return; }
    if (this.lesson.id === 'soin' && scene.player.vitals.echo < 30) scene.player.vitals.gain(30);
    if (this.pause > 0 && (this.pause -= dt) <= 0) this.#next();
  }

  /** Fini, ou quitté : dans les deux cas, il salue et s'efface. */
  end(whole) {
    const { partner } = this;
    if (!partner) return;
    this.partner = null;
    save.data.flags.lecon = true;
    save.commit();
    if (partner.active) partner.leave();
    bus.emit('lesson', null);
    if (!whole) return;
    audio.play('choir', { near: 0.6 });
    bus.emit('message', { text: 'Il te salue, comme on salue un vieil ami. C’était toi, avant.', seconds: 4.6 });
  }
}
