import { defeats, grit, lost } from './Grit.js';
import { TILE } from '../data/constants.js';
import { BOSSES } from '../data/bosses.js';
import { SHARDS } from '../data/story.js';
import { trophy, WARDROBE } from '../data/wardrobe.js';
import { LOUDER } from '../data/treize/encores.js';
import { save } from '../core/save.js';
import { audio } from '../core/audio.js';
import { records } from '../core/records.js';
import { settings } from '../core/settings.js';
import { NIGHTS } from '../data/nights.js';
import { bus } from '../core/bus.js';
import { Progress } from './Progress.js';
import { Purse } from './Purse.js';
import { TITANS } from '../entities/bosses/index.js';
import { homeward } from '../world/Twin.js';
import { Gate } from '../entities/barriers/Gate.js';
import { challenge, victory, silenceTheHeart, summonVoice } from '../cinema/battles.js';

const INSET = 64;            // il faut être bien entré pour que les grilles tombent

/** Le lieu d'un combat de boss : grilles, réveil, musique, victoire et récompense. */
export class Arena {
  constructor(scene, data) {
    Object.assign(this, { scene, data, id: data.id, sheet: BOSSES[data.id], state: 'waiting', boss: null, clock: 0, hits: 0 });
    const [x, y, w, h] = data.arena;
    this.field = { left: x * TILE, right: (x + w) * TILE, top: y * TILE, floor: data.y * TILE };
    this.gates = data.gates.map((g) => new Gate(scene, this.sheet.gate, g));
    scene.physics.add.collider(scene.player, this.gates.map((g) => g.zone));
    if (!this.beaten) return;
    this.state = 'over';
    if (this.id === 'coeur') this.#keepVoice();
  }

  /** Au Théâtre, on rejoue un combat déjà gagné. */
  get dream() { return this.scene.dream?.id === this.id; }
  get beaten() { return !this.dream && save.data.bosses.includes(this.id); }
  get fighting() { return this.state === 'fight'; }

  /** Place le boss endormi : à l'entrée de la salle, et après chaque repos. */
  enlist() {
    if (this.beaten) return;
    const boss = new TITANS[this.id](this.scene, this.data);
    if (this.scene.dream?.pit) { this.scene.pit.measure(boss); this.lower(1); }
    else if (this.dream && (!this.scene.dream.night || NIGHTS[this.scene.dream.night.kind].loud)) boss.louder(LOUDER);
    this.scene.terrain.collideWith(boss);
    this.scene.combat.foes.push(boss);
    this.boss = boss;
  }

  /** De quoi reprendre le combat de l'autre côté, ou null s'il n'y en a pas. */
  carry() { return this.fighting && this.boss && !this.boss.dead ? { id: this.id, hp: this.boss.hp, wear: this.boss.wear, x: this.boss.x, mind: this.boss.mind?.() ?? null, clock: this.clock, hits: this.hits } : null; }

  /** On arrive en plein combat, par la salle jumelle. */
  resume({ hp, wear, x, mind, clock = 0, hits = 0 }) {
    const { boss, scene } = this;
    if (!boss) return;
    this.lower(1);
    Object.assign(this, { clock, hits });
    Object.assign(boss, { hp, wear, x });
    boss.unleash();
    boss.recall?.(mind);
    boss.rest = 0.7;
    boss.tell();
    scene.rig.duel = boss;
    this.state = 'fight';
  }

  lower(t) { for (const g of this.gates) g.lower(t); }

  update(dt) {
    const { scene, boss, field } = this, { player } = scene, night = scene.dream?.night;
    if (this.state === 'waiting') {
      const inside = player.x > field.left + INSET && player.x < field.right - INSET && player.y > field.top && player.y <= field.floor + 2;
      if (boss && inside && player.grounded && !scene.busy && !player.dead) this.#open();
      return;
    }
    if (!this.fighting) return;
    this.clock += dt;
    if (night) { night.time += dt; if (player.dead) night.hits += this.hits; }
    if (boss && !boss.dead) boss.x = Phaser.Math.Clamp(boss.x, field.left + 20, field.right - 20);
    if (player.dead) { this.state = 'lost'; lost(this.id); bus.emit('boss', null); }
  }

  async #open() {
    this.state = 'intro';
    this.scene.powers.faille.close();           // la grille va tomber : pas de porte dérobée
    const { flags } = save.data, met = `met-${this.id}`, known = !!flags[met] || this.dream;
    if (!this.dream) flags[met] = true;
    await this.scene.story.film(challenge, this, known);
    this.lower(1);
    this.boss.unleash();
    this.scene.rig.duel = this.boss;
    this.state = 'fight';
    if (defeats(this.id) === 2 && grit(this.id) < 1) bus.emit('message', { text: 'Tu commences à connaître ses coups. Ils font un peu moins mal.', seconds: 4 });
  }

  /** Annonce le boss : sa barre apparaît, sa musique commence. */
  announce(brief = false) {
    bus.emit('boss', { name: this.sheet.name, epithet: this.sheet.epithet, brief, marks: this.boss.stats.worn, hp: 1 });
    this.scene.score.stage(this.sheet.music);
  }

  /** Le dernier coup vient de porter. On sauvegarde avant la cinématique : elle peut être coupée. */
  async win() {
    this.state = 'over';
    this.scene.rig.duel = null;
    this.#tell();
    if (this.dream) { this.scene.player.shield(9, 'victoire'); audio.music(null, { fade: 1.6 }); this.scene.time.delayedCall(700, () => bus.emit('boss', null)); this.scene.time.delayedCall(1500, () => this.scene.story.endDream(true)); return; }
    const { scene } = this, { player, story } = scene, { data } = save;
    data.bosses.push(this.id);
    if (SHARDS[this.id]) data.items.push(`cadran-${this.id}`);
    const spot = homeward(scene.room, Phaser.Math.Clamp(player.x, this.field.left + 40, this.field.right - 40), this.field.floor);
    Object.assign(data, { room: spot.room, position: { x: spot.x, y: spot.y } });
    const hat = trophy(this.id), { purse } = this.boss.stats;
    Progress.grant('coiffe', hat);
    if (this.id === 'coeur') Purse.add(purse);       // plus personne ne ramassera rien ici avant un moment
    save.commit();
    audio.music(null, { fade: 1.6 });
    bus.emit('equipment');
    scene.time.delayedCall(900, () => bus.emit('boss', null));
    player.shield(4, 'victoire');
    if (this.id !== 'coeur') {
      // Ces deux-là ne tombent pas : ils finissent. Leur scène mène tout droit à la suite.
      const finish = { colere: 'sunrise', 'grand-silence': 'open' }[this.id];
      if (finish) { Purse.add(purse); await story[finish](this); return; }
      scene.combat.purse.spill(this.boss.x, this.field.floor - 40, purse);
      await story.film(victory, this);
      this.boss.gone = true;
      scene.score.stage(null);
      bus.emit('quest', { kind: 'Nouvelle coiffe', title: WARDROBE.coiffe.items[hat].name, minor: true });
      return;
    }
    await story.film(silenceTheHeart, this);
    this.#keepVoice();
    story.conclude();
  }

  /** Ce combat, en chiffres : pour les exploits, les records et le chrono. */
  #tell() {
    if (this.scene.dream?.pit) return;           // au fond du Puits, ils n'ont plus toute leur taille : ça ne compte pas
    const { id, scene, clock: time, hits, boss } = this, { data } = save, { hp, maxHp } = scene.player.vitals, night = scene.dream?.night;
    if (night) { night.hits += hits; night.splits.push({ id, time }); }
    if (!this.dream) {
      data.times[id] = Math.round(data.playTime * 10) / 10;
      bus.emit('mark', { id, time: data.playTime, before: records.time('marks', id, data.playTime).before });
    }
    records.time('fights', id, time);
    bus.emit('guardian', { id, time, hits, left: hp / maxHp, louder: this.dream, blow: boss.struckBy, difficulty: settings.get('difficulty') });
  }

  /** La Voix reste là où le Cœur battait. Elle attendra le temps qu'il faut. */
  #keepVoice() {
    this.voice ??= summonVoice(this.scene, this.data.x * TILE, this.field.floor);
    this.scene.guide.offer({ x: this.voice.x, y: this.field.floor, reach: 34, when: () => this.state === 'over', label: () => 'Lui répondre', act: () => this.scene.story.conclude() });
  }
}
