import { TILE } from '../data/constants.js';
import { ROOMS } from '../data/rooms/index.js';
import { PEOPLE, DOCKS, conversation } from '../data/dialogues.js';
import { MEMORIES, shards, has } from '../data/story.js';
import { FOE_SHEETS } from '../art/kit.js';
import { save } from '../core/save.js';
import { audio } from '../core/audio.js';
import { bus } from '../core/bus.js';
import { Relic } from '../entities/props/Relic.js';
import { Throne } from '../entities/props/Throne.js';
import { Lantern } from '../entities/props/Lantern.js';
import { GreatDoor } from '../entities/props/GreatDoor.js';
import { Person } from '../entities/people/Person.js';
import { Progress } from './Progress.js';
import * as films from '../cinema/cutscenes.js';
import * as tales from '../cinema/tales.js';

const NIGHT = [3, 5, 14];

/** Les événements d'une salle : lanternes, trésors, rencontres, passages, mort et cinématiques. */
export class Story {
  constructor(scene, room) {
    this.scene = scene;
    this.room = room;
    const { flags, lanterns } = save.data;
    this.lanterns = room.lanterns.map((l) => Object.assign(new Lantern(scene, scene.lighting, l, lanterns.includes(l.id)), { verse: l.verse }));
    this.sealed = room.id === 'seuil';        // seule la porte du Seuil réclame des lanternes
    this.door = room.door ? new GreatDoor(scene, scene.lighting, room.door, { litCount: this.sealed ? this.litCount : 3, open: !this.sealed || !!flags.greatDoorOpen }) : null;
    this.relics = (room.relics ?? []).map((r) => new Relic(scene, r));
    this.people = (room.people ?? []).filter((p) => FOE_SHEETS[p.who]).map((p) => new Person(scene, p));
    const seat = room.throne ?? room.return;
    this.throne = seat ? new Throne(scene, seat, { drawn: !!room.throne }) : null;
    for (const p of this.people) if (p.dock && !save.data.docks.includes(p.dock)) p.far = true;      // quai encore inconnu
  }

  get litCount() { return this.room.lanterns.filter((l) => save.data.lanterns.includes(l.id)).length; }

  /** Présente au guide tout ce qui réagit à E. */
  offerTo(guide) {
    for (const relic of this.relics) {
      if (relic.data.type === 'eclat') continue;
      guide.offer({ x: relic.x, y: relic.ground ?? relic.y, reach: relic.reach, when: () => !relic.taken && !relic.hidden, label: () => relic.label, act: () => this.#claim(relic) });
    }
    for (const lantern of this.lanterns) guide.offer({ x: lantern.x, y: lantern.y, reach: 30, when: () => lantern.lit && !this.#threatened(), label: () => 'Se reposer', act: () => this.#rest(lantern) });
    for (const person of this.people) guide.offer({ x: person.x, y: person.y, reach: 34, when: () => !person.gone, label: () => PEOPLE[person.who].say, act: () => this.#meet(person) });
    if (this.throne) guide.offer({ x: this.throne.x, y: this.throne.y, reach: 40, when: () => this.#seated(), label: () => (this.room.throne ? 'S’asseoir' : 'Remonter'), act: () => this.#sit() });
  }

  /** Impossible de se reposer avec un ennemi sur les talons. */
  #threatened() { const { combat, player } = this.scene; return combat.foes.some((f) => !f.dead && f.noticed && Math.hypot(f.x - player.x, f.y - player.y) < 200); }

  /** Joue une cinématique : le monde continue de vivre, mais Eon obéit au script. */
  async film(script, ...args) { return this.#play({}, script, ...args); }
  /** Même chose pour un simple passage : pas de bandes noires. */
  async pass(script, ...args) { return this.#play({ quiet: true }, script, ...args); }
  async #play(options, script, ...args) {
    const { scene } = this;
    scene.busy = true;
    await scene.director.play(script(scene, ...args), options);
    scene.busy = false;
  }

  announce() { bus.emit('zone', { title: this.room.title, subtitle: this.room.subtitle }); }

  update(time) {
    for (const l of this.lanterns) l.update(time);
    for (const r of this.relics) r.update(time);
    const { scene } = this, { player } = scene;
    for (const p of this.people) p.update(time, player, scene.effects);
    if (scene.busy || player.dead) return;
    const shard = this.relics.find((r) => !r.hidden && r.touches(player));
    if (shard) { this.#gather(shard); return; }
    const exit = this.#exit(player);
    if (exit) { this.#leave(exit); return; }
    if (!player.grounded || player.movement.busy) return;
    this.#lanterns(player);
    if (this.door) this.#door(player);
    if (this.room.throne && !scene.busy && this.#beside() && !save.data.flags.throneSeen) this.#discoverThrone();
  }

  // --- D'une lanterne à l'autre --------------------------------------------------------

  /** La lanterne allumée près d'Eon, si rien ne l'empêche de lui confier la suite du voyage. */
  get harbor() {
    const { scene } = this, { player } = scene;
    if (scene.busy || player.dead || !player.grounded || scene.arena?.fighting || this.#threatened()) return null;
    return this.lanterns.find((l) => l.lit && Math.abs(l.x - player.x) < 48 && Math.abs(l.y - player.y) < 24) ?? null;
  }

  /** La flamme emporte Eon vers la lanterne `id` de la salle `room`. */
  async voyage({ room, id }) {
    const from = this.harbor, goal = ROOMS[room]?.lanterns.find((l) => l.id === id);
    if (!from || !goal || from.id === id || !save.data.lanterns.includes(id)) return;
    await this.pass(films.embark, from);
    this.travel(room, { x: goal.x - 21 / TILE, y: goal.y }, { by: 'lanterne', face: 1 });
  }

  // --- Lanternes --------------------------------------------------------------------

  #lanterns(player) {
    const lantern = this.lanterns.find((l) => l.touches(player));
    if (!lantern) return;
    save.data.lanterns.push(lantern.id);
    this.#checkpoint(lantern);
    player.vitals.fill();
    const count = this.litCount, total = this.room.lanterns.length;
    this.film(films.kindle, lantern, count, total, this.sealed && this.door.state === 'closed').then(() => bus.emit('lantern', { count, total, persistent: save.persistent }));
  }

  #checkpoint(lantern) {
    save.data.flags.bougie = false;              // la bougie de secours se rallume à chaque flamme
    save.data.room = this.room.id;
    save.data.position = { x: lantern.x - 21, y: lantern.y };
    save.data.spot = null;                       // reprendre tout de suite, c'est reprendre ici
    save.commit();
  }

  async #rest(lantern) {
    this.#checkpoint(lantern);
    await this.film(films.rest, lantern);
    const roads = save.data.lanterns.length > 1;
    bus.emit('message', { text: !save.persistent ? 'Sauvegarde bloquée par le navigateur.' : roads ? ['Partie sauvegardée. D’ici, la carte ', { key: 'map' }, ' te mène aux autres lanternes.'] : 'Partie sauvegardée. Dans l’ombre, tout s’est relevé aussi.', seconds: roads ? 4.4 : 3.2 });
  }

  // --- Trésors ------------------------------------------------------------------------

  async #claim(relic) {
    Progress.collect(relic.data);
    const { player } = this.scene, { type, weapon, id } = relic.data;
    if (weapon) this.scene.arm(weapon);              // ses images arrivent pendant la scène
    if (type === 'souvenir') { await this.film(tales.remember, relic, MEMORIES[id]); return; }
    await this.film({ rocher: films.drawSword, autel: films.receive, coffre: films.openChest }[type], relic);
    if (weapon) player.arsenal.equip(weapon);        // pas avant : elle est encore dans la pierre ou le coffre
    player.vitals.tell();
  }

  #gather(shard) {
    const { effects, player } = this.scene, { gain } = shard.data;
    Progress.collect(shard.data);
    shard.empty();
    player.vitals.fill();
    effects.ring(shard.x, shard.y, gain === 'vie' ? 'glow-warm' : 'glow-cold');
    effects.sparks.emitParticleAt(shard.x, shard.y, 26);
    audio.play('cristal');
    bus.emit('message', { text: gain === 'vie' ? 'Éclat de vie. Ta vie maximale augmente.' : 'Éclat d’Echo. Ton Echo maximal augmente.', seconds: 3.4 });
  }

  // --- Rencontres -----------------------------------------------------------------------

  async #meet(person) {
    const { data } = save, talk = conversation(person.who, person.talk), shop = person.who === 'mitaine';
    let goal = null;
    if (shop && !talk.id && person.told) { bus.emit('pause-request', 'shop'); return; }      // les politesses, une fois suffit
    if (person.dock && !data.docks.includes(person.dock)) data.docks.push(person.dock);
    if (talk.id) data.talks.push(talk.id);
    const docks = person.dock ? data.docks.filter((d) => d !== person.dock) : [];
    await this.film(tales.meet, person, talk, docks.map((d) => DOCKS[d].name), (i) => { goal = docks[i] ?? null; });
    person.told = true;
    if (talk.gift) this.#give(talk.gift);
    save.commit();
    if (goal) this.#sail(goal);
    if (shop) bus.emit('pause-request', 'shop');
  }

  #give(gift) {
    const { player, effects } = this.scene;
    Progress.collect(gift);
    player.vitals.fill();
    effects.ring(player.x, player.y - 20, 'glow-warm', 2);
    audio.play('cristal');
    bus.emit('message', { text: 'Éclat de vie. Ta vie maximale augmente.', seconds: 3.4 });
  }

  async #sail(goal) {
    const quay = ROOMS[goal].people.find((p) => p.dock === goal);
    await this.pass(films.leave, 0);
    this.travel(goal, { x: quay.x - 2.4, y: quay.y }, { by: 'barque', face: 1 });
  }

  // --- Passages --------------------------------------------------------------------------

  #exit(player) {
    const x = player.x / TILE, feet = player.y / TILE, head = feet - 1.3;
    return (this.room.exits ?? []).find((e) => { const slack = e.h === 1 ? 0.6 : 0; return x > e.x - slack && x < e.x + e.w + slack && feet > e.y && head < e.y + e.h; });
  }

  async #leave(exit) {
    const [room, id] = exit.to, goal = ROOMS[room].exits.find((e) => e.id === id), side = exit.h > 1 ? (exit.x > 2 ? 1 : -1) : 0;
    await this.pass(films.leave, side);
    this.travel(room, { x: goal.stand[0], y: goal.stand[1] }, { by: 'passage', face: goal.face });
  }

  #door(player) {
    const { door, scene } = this;
    if (door.state === 'closed' && this.litCount === this.room.lanterns.length && door.isNear(player, 190)) {
      door.state = 'opening';
      save.data.flags.greatDoorOpen = true;
      save.commit();
      this.film(films.openDoor);
    }
    if (door.state === 'open' && !scene.busy && door.isNear(player, 14)) this.#cross();
  }

  async #cross() {
    const { flags } = save.data, first = this.sealed && !flags.prologueDone;
    if (first) { flags.prologueDone = true; await this.film(films.crossDoor); } else await this.pass(films.stepThrough);
    const { to, at } = this.room.door;
    this.travel(to, at, { by: 'porte', face: ROOMS[to].door.side });
  }

  /** Change de salle. `by` : 'porte', 'passage', 'barque', 'lanterne' ou 'trône' ; `face` : où regarder en arrivant. */
  travel(room, at, { by = 'passage', face = 1 } = {}) {
    if (this.leaving) return;                    // déjà en chemin : une salle ne se charge qu'une fois
    this.leaving = true;
    const first = !save.data.zones.includes(ROOMS[room].zone) || (room === 'reliquaire' && !save.data.explored.reliquaire);
    save.data.room = room;
    save.data.position = { x: at.x * TILE, y: at.y * TILE };
    save.data.spot = null;
    save.commit();
    const { player } = this.scene;
    this.scene.busy = true;                      // plus rien n'agit sur Eon jusqu'à la salle suivante
    this.scene.scene.restart({ arriving: { by, face, first }, vitals: { hp: player.vitals.hp, echo: player.vitals.echo } });
  }

  // --- Le trône ------------------------------------------------------------------------------

  #beside() { const { player } = this.scene; return Math.abs(player.x - this.throne.x) < 46 && Math.abs(player.y - this.throne.y) < 20; }
  /** Il faut les quatre éclats pour descendre ; en bas, il remonte toujours. */
  #seated() { return this.room.return ? true : !!save.data.flags.throneSeen && shards().length === 4; }

  async #discoverThrone() {
    save.data.flags.throneSeen = true;
    save.data.position = { x: this.throne.x - 60, y: this.throne.y };
    save.commit();
    await this.film(films.finale, this.throne, 4 - shards().length);
  }

  async #sit() {
    const { flags } = save.data, first = !!this.room.throne && !flags.throneSunk, { to, at } = this.throne;
    if (this.room.throne) flags.throneSunk = true;
    if (first) await this.film(tales.sink, this.throne); else await this.pass(tales.ride, this.throne, this.room.throne ? 1 : -1);
    this.travel(to, at, { by: 'trône', face: 1 });
  }

  // --- Fins --------------------------------------------------------------------------------

  /** Le Cœur s'est tu : à Eon de décider. */
  async conclude() {
    let end = 'taire';
    await this.film(tales.choice, has('derniere-note'), (pick) => { end = pick; });
    save.data.ending = end;
    save.commit();
    await this.film(end === 'chanter' ? tales.sing : tales.hush);
    this.scene.busy = true;
    const { playTime, kills, deaths, items, explored } = save.data;
    bus.emit('chapter-end', { ending: end, playTime, kills, deaths, items: items.length, explored });
  }

  /** Reprend l'exploration à la dernière lanterne après l'écran de fin. */
  resume() {
    const { scene } = this;
    save.data.spot = null;
    scene.scene.restart({ reborn: true });
  }

  /** Eon tombe : la nuit, puis la dernière lanterne. */
  fall(delay = 1.7) {
    const { scene } = this, cam = scene.cameras.main;
    scene.busy = true;
    const { safe } = scene.hazards;
    scene.combat.purse.drop(safe.x, safe.y);
    Object.assign(save.data, { deaths: save.data.deaths + 1, spot: null });
    save.data.flags.bougie = false;
    save.commit();
    audio.music(null, { fade: 1.2 });
    bus.emit('fallen', true);
    scene.time.delayedCall(delay * 1000, () => cam.fadeOut(700, ...NIGHT));
    scene.time.delayedCall(delay * 1000 + 1500, () => { bus.emit('fallen', false); scene.scene.restart({ reborn: true }); });
  }
}
