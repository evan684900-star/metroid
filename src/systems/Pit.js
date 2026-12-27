import { TILE } from '../data/constants.js';
import { FOES } from '../data/foes.js';
import { BOSSES, BOSS_STATS } from '../data/bosses.js';
import { guarded } from '../data/pit/depth.js';
import { crowd, stage } from '../data/pit/plan.js';
import { roomOf } from '../data/pit/rooms.js';
import { TWISTS } from '../data/pit/twists.js';
import { FLIES } from '../data/pit/folk.js';
import { draw, face, shelf, woes, worth } from '../data/pit/boons.js';
import { fair } from '../data/trials.js';
import { sprout } from '../data/mix/shuffle.js';
import { save, PIT } from '../core/save.js';
import { records } from '../core/records.js';
import { audio } from '../core/audio.js';
import { bus } from '../core/bus.js';
import { fetchArm } from '../art/outfit.js';
import { sinking, landing } from '../cinema/pit.js';
import { Feats } from './Feats.js';
import { Progress } from './Progress.js';
import { Purse } from './Purse.js';
import { Trials } from './Trials.js';

const LOUD = 9;                  // à partir de cet étage, la musique des champions
const TELL = 0.75;               // secondes entre le sceau au sol et celui qui en sort
const BREATH = { first: 1.1, wave: 0.9, end: 1.3 };
const LOST = 18;                 // secondes sans rien toucher avant que les derniers ne se signalent
const REST = 0.1;                // part de vie rendue à chaque étage fini
const TYPICAL = 1400;            // vie d'un gardien moyen, avant ce que l'étage y change
const CURSED = 10;               // à partir de cet étage, chaque gardien laisse une malédiction

/**
 * Le Puits sans fond : un étage, ses vagues, un choix, et le sol cède. La scène le voit comme
 * un rêve (`scene.dream.pit`) ; ce que la descente a de propre tient dans `save.data.pit`.
 */
export class Pit {
  constructor(scene, dream) {
    const { room } = scene, { seed, depth } = save.data.pit;
    Object.assign(this, { scene, dream, room, seed, depth, twist: dream.twist ?? null, waves: dream.waves ?? [], queue: [], rising: [], wait: Infinity, clock: 0, still: 0, clean: true, state: 'arrive' });
    this.hatch = scene.barriers.list.find((b) => b.data.type === 'trappe') ?? null;
    if (this.hatch) this.spots = this.#spots();
    scene.player.on('hurt', () => { this.clean = false; });
    for (const p of scene.story.people) p.told = true;       // pas de politesses : on n'a pas toute la vie
    if (dream.halt) this.state = 'open';
  }

  /** Là où l'on peut faire monter quelqu'un : un sol, deux tuiles d'air. Et là où l'on peut voler. */
  #spots() {
    const { grid } = this.scene.terrain, { thorns = [] } = this.room, ground = [], air = [];
    const clear = (x, y) => [-1, 0, 1].every((i) => [1, 2, 3].every((k) => grid.at(x + i, y - k) < 0));
    for (let y = 9; y < grid.height - 4; y++) for (let x = 5; x < grid.width - 5; x++) {
      if ([-1, 0, 1].every((i) => grid.at(x + i, y) >= 0) && clear(x, y) && !thorns.some(([tx, ty, w]) => x >= tx - 1 && x <= tx + w && Math.abs(ty - y) < 2)) ground.push([x + 0.5, y]);
      if (grid.at(x, y) < 0 && grid.at(x, y + 1) < 0 && clear(x, y) && y < 22) air.push([x + 0.5, y]);
    }
    return { ground, air };
  }

  /** On a touché le fond : l'étage dit son nom, et ce qu'il a de particulier. */
  begin() {
    const { pit } = save.data, { room, depth, twist, dream, scene } = this;
    if (pit.hands.length) { this.#offer(pit.hands, () => this.begin()); return; }          // on avait fermé le jeu avec des cartes en main
    if (!pit.armed) { pit.armed = true; if (!Trials.fists) { this.#offer([{ only: 'arme', title: 'Au bord du trou', note: 'Quelqu’un a laissé trois armes contre la margelle. Une seule te suivra.' }], () => this.begin()); return; } }
    if (dream.halt) { bus.emit('zone', { title: room.title, subtitle: room.subtitle }); this.tell(); return; }
    bus.emit('zone', { title: `Étage ${depth}`, subtitle: twist ? TWISTS[twist].text : `${room.title}. ${room.subtitle}` });
    this.tell();
    if (dream.id) { this.state = 'guardian'; return; }
    if (pit.done) { this.#open(); return; }
    this.state = 'fight';
    scene.score.stage(depth < LOUD ? 'combat' : 'champion', 1.2);
    this.at = Math.min(pit.wave, this.waves.length);
    this.wait = scene.registry.get('peace') ? 0.4 : BREATH.first;
    if (scene.registry.get('peace')) this.at = this.waves.length;
  }

  tell() {
    const { depth, waves, dream, twist } = this, left = twist === 'vite' && this.state === 'fight' ? Math.max(0, Math.ceil(TWISTS.vite.seconds - this.clock)) : null;
    bus.emit('pit', { depth, halt: !!dream.halt, waves: dream.id || dream.halt ? 0 : waves.length, at: this.at ?? 0, left, clean: twist === 'intact' ? this.clean : null });
  }

  // --- Les vagues -------------------------------------------------------------------------

  update(dt) {
    const { scene } = this, { player } = scene;
    save.data.pit.hp = Math.max(1, Math.round(player.vitals.hp));
    save.data.pit.echo = Math.floor(player.vitals.echo);
    if (player.dead || this.leaving) return;
    if (this.state === 'fight') this.#fight(dt);
    else if (this.state === 'end' && (this.wait -= dt) <= 0 && player.grounded && !player.movement.busy && !scene.busy) { this.state = 'choice'; this.#reward(); }
    else if (this.state === 'creak' && (this.wait -= dt) <= 0) { this.state = 'open'; this.hatch.give(scene.effects); bus.emit('message', { text: 'Le sol a cédé. Laisse-toi tomber.', seconds: 3 }); }
    if (this.hatch && this.state === 'open' && !this.hatch.opened && this.dream.halt) this.hatch.give(scene.effects);
    if (this.hatch?.opened && !scene.busy && player.y > (this.room.hatch.y + 4) * TILE && Math.abs(player.x - this.hatch.x) < 60) this.descend();
  }

  #fight(dt) {
    const { scene, twist } = this, was = Math.ceil(this.clock);
    this.clock += dt;
    if (twist === 'vite' && Math.ceil(this.clock) !== was) this.tell();
    this.rising = this.rising.filter((r) => { if ((r.wait -= dt) > 0) return true; this.#raise(r); return false; });
    const alive = scene.combat.foes.filter((f) => !f.dead);
    for (const f of alive) f.noticed = true;                  // ils savent que tu es là
    if ((this.wait -= dt) > 0) return;
    const busy = alive.length + this.rising.length;
    if (this.queue.length) { if (busy < crowd(this.depth, twist)) { this.#summon(this.queue.shift()); this.wait = 0.28; } return; }
    if (busy) { this.#point(dt, alive); return; }
    if (this.at < this.waves.length) { this.queue = [...this.waves[this.at++]]; save.data.pit.wave = this.at - 1; this.still = 0; this.wait = BREATH.wave; this.tell(); return; }
    this.#cleared();
  }

  /** Les derniers se cachent parfois : un sceau dit où. */
  #point(dt, alive) {
    this.still = scene_hit(alive, this) ? 0 : this.still + dt;
    if (this.still < LOST) return;
    this.still = LOST - 4;
    for (const f of alive.slice(0, 2)) this.scene.effects.spell('sceau', f.x, f.y - 16, 'or', { scale: 1.1, back: true });
  }

  /** Un sceau s'ouvre assez loin d'Eon, et quelqu'un en sort. */
  #summon(kind) {
    const { scene } = this, { player } = scene, fly = FLIES.includes(kind), all = this.spots[fly ? 'air' : 'ground'];
    const far = all.filter(([x, y]) => { const d = Math.hypot(x * TILE - player.x, y * TILE - player.y); return d > 100 && d < 330 && !this.rising.some((r) => Math.abs(r.x - x) < 3 && Math.abs(r.y - y) < 3); });
    const [x, y] = Phaser.Utils.Array.GetRandom(far.length ? far : all);
    scene.effects.spell('sceau', x * TILE, y * TILE - 14, 'sang', { scale: FOES[kind].elite ? 1.3 : 0.9, back: true });
    scene.lighting.flash(x * TILE, y * TILE - 14, { hue: 0xe0404e, radius: 90, power: 0.8, life: TELL });
    audio.play('rune', { near: 0.4, rate: 0.8 + Math.random() * 0.3 });
    this.rising.push({ kind, x, y, wait: TELL });
  }

  #raise({ kind, x, y }) {
    const { scene, twist, depth } = this, foe = scene.muster([kind, x, y], -1), hard = twist === 'duel';
    foe.stats = { ...foe.stats, sight: 900, ...(twist === 'tinte' && { purse: foe.stats.purse * 3 }) };
    foe.rest = Math.max(foe.rest, 0.5);
    if (hard || Math.random() < Math.min(0.4, (depth - 6) * 0.025)) scene.champions.train(foe, hard ? 3 + depth * 0.05 : 1);
    scene.effects.bloom(x * TILE, y * TILE - 16, foe.stats.ichor, false);
    scene.combat.foes.push(foe);
  }

  /** Le gardien de l'étage : les plus gros ne doivent pas durer trois fois plus longtemps que les autres. */
  measure(boss) { boss.hp = boss.maxHp = Math.round(boss.maxHp * Math.min(1, (TYPICAL / BOSS_STATS[this.dream.id].hp) ** 0.6)); }

  // --- Fini, et le choix -------------------------------------------------------------------

  #cleared() {
    const { scene } = this, { player, effects } = scene;
    this.state = 'end';
    scene.score.stage(null);
    this.wait = scene.registry.get('peace') ? 0.2 : BREATH.end;
    if (this.waves.length && !scene.registry.get('peace')) { effects.slow(0.35, 0.35); audio.play('gong', { near: 0.4, rate: 1.2 }); }
    player.vitals.heal(Math.round(player.vitals.maxHp * REST));
    this.tell();
  }

  #reward() {
    const { player, effects } = this.scene, { twist, clean, clock } = this, won = (twist === 'intact' && clean) || (twist === 'vite' && clock < TWISTS.vite.seconds);
    effects.spell('colonne', player.x, player.y + 2, 'or', { scale: 1.3, back: true });
    const hands = [{ title: `Étage ${this.depth}`, note: 'Prends une chose. Laisse les deux autres au Puits.' }];
    if (won) hands.push({ title: 'Encore une', note: `${TWISTS[twist].bonus} Tu l’as méritée.` });
    save.data.pit.done = true;                    // fermer le jeu les cartes en main ne fait pas revenir la dernière vague
    this.#offer(hands, () => this.#open());
  }

  /** Fait passer les mains de cartes l'une après l'autre. `only` : un seul genre de cartes. */
  #offer(hands, then) {
    const { scene } = this, { vitals } = scene.player, { data } = save, [hand, ...rest] = hands;
    data.pit.hands = hands;
    save.commit();
    if (!hand) { then(); return; }
    const key = `${this.seed}/cartes/${this.depth}/${data.pit.taken}`, list = hand.woe ? woes(data) : shelf(data, { hp: vitals.hp / vitals.maxHp, bare: Trials.fists });
    const cards = draw(list, key, hand.only).map((c) => face(c, data, this.depth));
    if (!cards.length) { this.#offer(rest, then); return; }
    bus.emit('boon', { ...hand, cards, taken: async (card) => {
      data.pit.taken++;
      data.pit.hands = rest;
      await this.#take(card);
      this.#offer(rest, then);
    } });
  }

  async #take({ kind, id }) {
    const { scene } = this, { vitals } = scene.player, { data } = save;
    if (kind === 'pouvoir') Progress.collect({ power: id });
    if (kind === 'arme') { await fetchArm(scene.textures, id); Progress.arm(id); bus.emit('armed', id); scene.player.arsenal.equip(data.weapon); scene.arm(id); }
    if (kind === 'talisman') { data.charms.push(id); data.sewn.push(id); bus.emit('sewn'); }
    if (kind === 'pierre') data.edge[id] = (data.edge[id] ?? 0) + 1;
    if (kind === 'vie' || kind === 'echo') { const { maxHp, maxEcho } = vitals; data.vessels[kind]++; vitals.hp += vitals.maxHp - maxHp; vitals.echo += vitals.maxEcho - maxEcho; }
    if (kind === 'repos') vitals.hp = vitals.maxHp;
    if (kind === 'grelots') Purse.add(worth(this.depth));
    if (kind === 'malediction') { data.trials = fair({ ...data.trials, curses: [...data.trials.curses, id] }); Trials.settle(); }
    vitals.tell();
    bus.emit('equipment');
    const { x, y } = scene.player;
    scene.effects.spell('etoile', x, y - 22, kind === 'malediction' ? 'sang' : 'or', { scale: 1.2 });
    audio.play(kind === 'malediction' ? 'glas' : 'relique');
  }

  #open() {
    save.data.pit.done = true;
    save.data.pit.hands = [];
    save.commit();
    this.state = 'creak';
    this.wait = 0.7;
    this.hatch.creak(this.scene.effects);
  }

  /** Le gardien de l'étage est tombé (Arena.js, par Story.endDream). */
  won() {
    const { data } = save, { vitals } = this.scene.player, { id } = this.dream;
    data.bosses.push(id);
    data.pit.halt = true;
    vitals.heal(Math.round(vitals.maxHp * 0.5));
    Purse.add(BOSS_STATS[id].purse);
    save.commit();
    const hands = [{ title: BOSSES[id].name, note: 'Un gardien de moins. Deux choix de plus.' }, { title: 'Et une autre', note: 'La deuxième, pour la route.' }];
    if (this.depth >= CURSED && woes(data).length) hands.push({ woe: true, title: 'Le Puits se rembourse', note: 'Choisis ce qui te suivra jusqu’en bas. Tes bourses seront plus lourdes.' });
    this.#offer(hands, () => { data.pit.hands = []; this.#leave(); });
  }

  // --- Plus bas -----------------------------------------------------------------------------

  descend() {
    if (this.leaving) return;
    const { pit } = save.data;
    if (pit.halt) { pit.halt = false; save.data.lanterns = []; }        // la prochaine halte aura sa lanterne à allumer
    Object.assign(pit, { depth: pit.depth + 1, wave: 0, done: false });
    Pit.sound(pit.depth);
    this.#leave(true);
  }

  async #leave(falling = false) {
    if (this.leaving) return;
    this.leaving = true;
    const { scene } = this, { vitals } = scene.player;
    Object.assign(save.data.pit, { hp: Math.max(1, Math.round(vitals.hp)), echo: Math.floor(vitals.echo) });
    save.commit();
    await scene.story.pass(sinking, falling);
    scene.busy = true;
    scene.scene.restart({ falling: true });
  }

  /** Il n'y a pas de lanterne au fond d'un trou. */
  lost(willing = false) {
    if (this.over) return;
    this.over = true;
    const { data } = save, { pit } = data, { data: all } = records, told = Pit.told(data, willing ? null : this.scene.combat.blame ?? 'noir'), before = all.pit.best ?? 0;
    all.pit = { best: Math.max(before, pit.depth), runs: (all.pit.runs ?? 0) + 1, time: pit.depth > before ? told.time : all.pit.time };
    records.write();
    save.bury();
    bus.emit('drowned', { ...told, before });
  }

  // --- Avant et après ------------------------------------------------------------------------

  /** Ce que la scène doit mettre en place ici, ou `null` si l'on n'est pas dans le Puits. */
  static dream() { return save.data.pit ? stage(save.data.pit) : null; }
  /** Chez un gardien, il ne reste que l'arène : ni portes, ni trésors, ni gens. */
  static room(dream) {
    const room = roomOf(dream.room);
    if (dream.cast) return { ...room, cast: dream.cast };
    return dream.id ? { ...room, relics: [], inscriptions: [], people: [], lanterns: [], exits: [], hints: [], foes: [], cast: [...(room.cast ?? []), ...room.foes.map(([kind]) => kind)], door: undefined, throne: undefined, twin: undefined, chorus: undefined } : room;
  }
  /** Pour Vitals : ce qu'il restait à Eon en arrivant. */
  static vitals() { const { hp, echo } = save.data.pit; return hp ? { hp, echo } : null; }
  static landing = landing;

  /** On vient d'atteindre cet étage. */
  static sound(depth) { bus.emit('sounded', { depth }); Feats.review('sounded', { depth }); }

  /** Une descente toute neuve, dans les habits de la dernière partie jouée. */
  static start(trials) {
    const { last } = save, old = last ? save.peek(last) : null;
    save.reset(PIT, { pit: { seed: sprout(), depth: 1 }, trials: { ...trials, once: false, curses: trials.curses.filter((id) => id !== 'fidele') }, dress: old && { name: old.name, owned: old.owned, worn: old.worn } });
  }

  /** Est-on dedans, en ce moment ? */
  static get here() { return !!save.data.pit; }
  /** La descente en cours, pour le menu, ou `null`. */
  static get running() { const data = save.peek(PIT); return data?.pit ? data : null; }
  static get best() { return records.data.pit.best ?? 0; }

  static told(data, by) {
    const { pit, playTime, kills, abilities, weapons, sewn, trials } = data;
    return { depth: pit.depth, by, time: Math.round(playTime), kills, abilities, weapons, sewn, trials, room: stage(pit).room, guarded: guarded(pit.depth) };
  }
}

/** Quelqu'un a-t-il pris un coup depuis la dernière fois ? */
function scene_hit(alive, pit) {
  const sum = alive.reduce((n, f) => n + f.hp, 0), same = sum === pit.sum;
  pit.sum = sum;
  return !same;
}
