import { TILE } from '../data/constants.js';
import { ROOMS } from '../data/rooms/index.js';
import { PEOPLE, DOCKS, conversation } from '../data/dialogues.js';
import { MEMORIES, OBJECTS, LAMPS, LAMP_IDS, TOKENS, TOKEN_IDS, shards, has, beaten } from '../data/story.js';
import { VOICES, VOICE_COUNT } from '../data/treize/voices.js';
import { ENCORES } from '../data/treize/encores.js';
import { BOSSES } from '../data/bosses.js';
import { reached } from '../data/acts.js';
import { WARDROBE } from '../data/wardrobe.js';
import { TALISMANS } from '../data/talismans.js';
import { FOE_SHEETS } from '../art/kit.js';
import { save } from '../core/save.js';
import { audio } from '../core/audio.js';
import { bus } from '../core/bus.js';
import { Relic } from '../entities/props/Relic.js';
import { Rack } from '../entities/props/Rack.js';
import { Throne } from '../entities/props/Throne.js';
import { Lantern } from '../entities/props/Lantern.js';
import { GreatDoor } from '../entities/props/GreatDoor.js';
import { Person } from '../entities/people/Person.js';
import { Progress } from './Progress.js';
import { Mix } from './Mix.js';
import { Trials } from './Trials.js';
import { Graves } from './Graves.js';
import { homeward } from '../world/Twin.js';
import { Nights } from './Nights.js';
import { records } from '../core/records.js';
import { Purse } from './Purse.js';
import { forgetBroken } from '../world/Breakables.js';
import * as films from '../cinema/cutscenes.js';
import { epilogue } from '../scenes/CodaScene.js';
import { lineOf } from '../cinema/finds.js';
import * as tales from '../cinema/tales.js';
import * as hours from '../cinema/hours.js';
import * as saga from '../cinema/saga.js';

const NIGHT = [3, 5, 14], BREATH = 3200;      // le temps de lire une petite voix avant ce qu'elle cachait
/** Quelque chose s'est passé : un gardien tombé, un objet trouvé, une conversation finie. */
const passed = (id) => beaten(id) || has(id) || save.data.talks.includes(id);

/** Les événements d'une salle : lanternes, trésors, rencontres, passages, mort et cinématiques. */
export class Story {
  constructor(scene, room) {
    this.scene = scene;
    this.room = room;
    const { flags, lanterns } = save.data;
    this.lanterns = room.lanterns.map((l) => Object.assign(new Lantern(scene, scene.lighting, l, lanterns.includes(l.id), room.id), { verse: l.verse }));
    this.sealed = room.id === 'seuil';        // seule la porte du Seuil réclame des lanternes
    this.door = room.door ? new GreatDoor(scene, scene.lighting, room.door, { litCount: this.sealed ? this.litCount : 3, open: !this.sealed || !!flags.greatDoorOpen }) : null;
    this.relics = (room.relics ?? []).map((r) => new Relic(scene, r));
    this.people = (room.people ?? []).filter((p) => FOE_SHEETS[p.who] && reached(p.late) && (!p.after || passed(p.after)) && !(p.until && passed(p.until))).map((p) => new Person(scene, p));
    this.racks = (room.racks ?? []).filter((r) => reached(r.late)).map((r) => new Rack(scene, r));
    const seat = room.throne ?? room.return;
    this.throne = seat ? new Throne(scene, seat, { drawn: !!room.throne }) : null;
    this.wonders = [];                       // ramassé en l'air, à montrer une fois les pieds au sol
    for (const p of this.people) if (p.dock && !save.data.docks.includes(p.dock)) p.far = true;      // quai encore inconnu
  }

  get litCount() { return this.room.lanterns.filter((l) => save.data.lanterns.includes(l.id)).length; }

  /** Présente au guide tout ce qui réagit à E. */
  offerTo(guide) {
    for (const relic of this.relics) {
      if (relic.loose) continue;
      guide.offer({ x: relic.x, y: relic.ground ?? relic.y, reach: relic.reach, when: () => !relic.taken && !relic.hidden, label: () => relic.label, act: () => this.#claim(relic) });
    }
    for (const lantern of this.lanterns) guide.offer({ x: lantern.x, y: lantern.y, reach: 30, when: () => lantern.lit && !this.#threatened(), label: () => 'Se reposer', act: () => this.#rest(lantern) });
    for (const person of this.people) guide.offer({ x: person.x, y: person.y, reach: 34, when: () => !person.gone, label: () => PEOPLE[person.who].say, act: () => this.#meet(person) });
    for (const rack of this.racks) guide.offer({ x: rack.x, y: rack.y, reach: 36, when: () => !this.#settled(rack), label: () => (rack.found < rack.total ? 'Compter' : 'Raccrocher'), act: () => this.#count(rack) });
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

  /** Le treizième coup : une fois le royaume fini, un repos, et il sonne. */
  async strike() {
    await this.film(hours.thirteenth);
    bus.emit('message', { text: [{ key: 'map' }, ' Sur ta carte, cinq portes que tu n’avais jamais vues.'], seconds: 6 });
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
    if (this.wonders.length && this.#marvel(player, time)) return;
    if (!player.grounded || player.movement.busy) return;
    this.#lanterns(player);
    if (this.door) this.#door(player);
    if (this.room.throne && !scene.busy && this.#beside() && !save.data.flags.throneSeen) this.#discoverThrone();
  }

  // --- D'une lanterne à l'autre --------------------------------------------------------

  /** La lanterne allumée près d'Eon, s'il y en a une. */
  get harbor() {
    const { player } = this.scene;
    return this.lanterns.find((l) => l.lit && Math.abs(l.x - player.x) < 48 && Math.abs(l.y - player.y) < 24) ?? null;
  }

  /** Ce qui empêche Eon de rejoindre une lanterne d'ici : 'combat', 'pied' (rien sous ses pieds), 'reve', ou `null`. */
  get stranded() {
    const { scene } = this, { player } = scene;
    if (scene.dream) return 'reve';
    if (player.dead || ['intro', 'fight'].includes(scene.arena?.state) || scene.arena?.fighting || this.#threatened()) return 'combat';
    return scene.busy || !player.grounded || player.movement.busy ? 'pied' : null;
  }

  /** La flamme emporte Eon vers la lanterne `id` de la salle `room` : celle d'une lanterne voisine, ou la sienne. */
  async voyage({ room, id }) {
    const from = this.harbor, goal = ROOMS[room]?.lanterns.find((l) => l.id === id);
    if (this.stranded || !goal || from?.id === id || !save.data.lanterns.includes(id)) return;
    await this.pass(from ? films.embark : films.kindred, from);
    this.travel(room, { x: goal.x - 21 / TILE, y: goal.y }, { by: 'lanterne', face: 1 });
  }

  // --- Lanternes --------------------------------------------------------------------

  #lanterns(player) {
    const lantern = this.lanterns.find((l) => l.touches(player));
    if (!lantern) return;
    save.data.lanterns.push(lantern.id);
    this.#checkpoint(lantern);
    player.vitals.fill({ flame: true });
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
    bus.emit('message', { text: !save.persistent ? 'Sauvegarde bloquée par le navigateur.' : roads ? ['Partie sauvegardée. Sur la carte ', { key: 'map' }, ', choisis une lanterne allumée : tu y seras, d’où que tu sois.'] : 'Partie sauvegardée. Dans l’ombre, tout s’est relevé aussi.', seconds: roads ? 4.4 : 3.2 });
  }

  // --- Trésors ------------------------------------------------------------------------

  async #claim(relic) {
    relic.data = Mix.open(relic.data);
    const { player } = this.scene, { type, weapon, id, extra } = relic.data;
    if (weapon) this.scene.arm(weapon);              // ses images arrivent pendant la scène
    if (type === 'souvenir') { await this.film(tales.remember, relic, MEMORIES[id]); if (extra) await this.#unveil(extra); return; }
    if (type === 'lampe') { await this.film(saga.founder, relic, LAMPS[id], LAMP_IDS.filter(has).length); return; }
    if (relic.data.object === 'aube') { await this.#awaken(relic); return; }
    await this.film({ rocher: films.drawSword, autel: films.receive, coffre: films.openChest }[type], relic);
    if (weapon) player.arsenal.equip(save.data.weapon);        // pas avant : elle est encore dans la pierre ou le coffre
    player.vitals.tell();
    if (type === 'rocher' && !save.data.flags.lecon) this.scene.lessons.begin();
  }

  /** Le dessin sur le lit : l'acte se termine là, mais pas la partie. */
  async #awaken(relic) {
    await this.film(hours.drawing, relic);
    this.scene.busy = true;
    this.#close('aube');
  }

  /** Grand Mélange : ce qui n'attendait ni dans un coffre ni sur un autel. */
  async #unveil(found) {
    const { player } = this.scene, { weapon, gain } = found;
    if (weapon) this.scene.arm(weapon);
    await this.film(films.unveil, found);
    if (weapon) player.arsenal.equip(save.data.weapon);
    if (gain) player.vitals.fill();
    player.vitals.tell();
  }

  /** Montre la prochaine trouvaille quand c'est le moment ; vrai si une scène commence. */
  #marvel(player, time) {
    const { found, grand, memory } = this.wonders[0];
    this.wonders[0].at ??= time + (grand ? 0 : this.wonders[0].after);
    if (time < this.wonders[0].at || (grand && (!player.grounded || player.movement.busy || this.#threatened() || this.scene.arena?.fighting))) return false;
    this.wonders.shift();
    if (memory) { this.#relive(player, memory, found); return true; }
    if (grand) { this.#unveil(found); return true; }
    if (found.gain) player.vitals.fill();
    player.vitals.tell();
    bus.emit('message', { text: lineOf(found), seconds: 3.6 });
    return false;
  }

  /** Un souvenir pris en plein saut : il se raconte à l'atterrissage, juste devant lui. */
  async #relive(player, id, extra) {
    await this.film(tales.remember, { x: player.x + player.facing * 16, y: player.y - 25, ground: player.y, empty() {} }, MEMORIES[id]);
    if (extra) await this.#unveil(extra);
  }

  #gather(shard) {
    const data = shard.data = Mix.open(shard.data);
    const { effects, player } = this.scene, { gain, type, id, place, extra } = data;
    shard.empty();
    // Une arme, un pouvoir ou un objet, ça se regarde ; le reste tient en une ligne.
    if (place && type !== 'souvenir') { const found = extra ?? data; this.wonders.push({ found, grand: !!(found.weapon || found.power || found.object), after: extra ? BREATH : 0 }); }
    if (type === 'souvenir') { this.wonders.push({ found: extra, memory: id, grand: true }); effects.ring(shard.x, shard.y, 'glow-warm', 1.4); effects.sparks.emitParticleAt(shard.x, shard.y, 26); audio.play('vision'); return; }
    if (type === 'bocal') { this.#sing(shard, id); return; }
    if (type === 'jeton') { this.#token(shard, id); return; }
    if (place) {
      effects.ring(shard.x, shard.y, 'glow-warm');
      effects.sparks.emitParticleAt(shard.x, shard.y, 26);
      audio.play('cristal');
      return;
    }
    player.vitals.fill();
    effects.ring(shard.x, shard.y, gain === 'vie' ? 'glow-warm' : 'glow-cold');
    effects.sparks.emitParticleAt(shard.x, shard.y, 26);
    audio.play('cristal');
    bus.emit('message', { text: gain === 'vie' ? 'Éclat de vie. Ta vie maximale augmente.' : 'Éclat d’Echo. Ton Echo maximal augmente.', seconds: 3.4 });
  }

  /** Une petite voix s'échappe, dit sa phrase et file vers la Cathédrale. */
  #sing({ x, y }, id) {
    const { scene } = this, count = Object.keys(VOICES).filter(has).length;
    scene.effects.ring(x, y, 'glow-warm', 1.6);
    scene.effects.release(x, y, [0xffe2b0, 0xffffff, 0xffc45a], 22, 14);
    for (let i = 1; i < 7; i++) scene.time.delayedCall(i * 90, () => scene.effects.wisps.emitParticleAt(x + Math.sin(i) * 10, y - i * 12, 2));
    scene.player.vitals.gain(30);
    audio.play('cristal', { rate: 1.1 + (count % 8) * 0.07 });
    bus.emit('message', { text: `« ${VOICES[id]} » ${count === VOICE_COUNT ? 'C’était la dernière.' : `(${count} sur ${VOICE_COUNT})`}`, seconds: 4.6 });
  }

  /** Un jeton : quelqu'un, en une phrase. */
  #token({ x, y }, id) {
    const { effects } = this.scene, count = TOKEN_IDS.filter(has).length;
    effects.ring(x, y, 'glow-warm', 1.4);
    effects.sparks.emitParticleAt(x, y, 14);
    audio.play('fer', { rate: 1 + count * 0.03 });
    bus.emit('message', { text: `${TOKENS[id]} ${count === TOKEN_IDS.length ? '(C’était le dernier.)' : `(${count} sur ${TOKEN_IDS.length})`}`, seconds: 5 });
  }

  // --- Râteliers, murs creux --------------------------------------------------------------

  #settled(rack) { return rack.kind === 'jetons' ? save.data.talks.includes('jetons-rendus') : !!save.data.flags.quatorze; }

  /** On compte. S'il manque quelqu'un, on le dit ; sinon, on raccroche. */
  async #count(rack) {
    const { found, total, kind } = rack, say = (text) => bus.emit('message', { text, seconds: 4.4 });
    if (kind === 'jetons') {
      if (found < total) { say(found ? `${found} jeton${found > 1 ? 's' : ''} sur ${total}. Les autres sont encore dehors.` : 'Douze crochets vides. On reprend son jeton en remontant ; ceux-là ne sont pas remontés.'); return; }
      save.data.talks.push('jetons-rendus');
      await this.film(saga.tokens, rack);
      this.#give({ id: 'don-jetons', talisman: 'equipe' });
      return;
    }
    if (found < total) { say(found ? `${found} lampe${found > 1 ? 's' : ''} sur ${total}. Tant qu’il en manque une, on cherche.` : 'Un râtelier vide. Aube l’a cloué elle-même. Elle a compté quatorze crochets, et elle n’a pas voulu dire pourquoi.'); return; }
    if (!beaten('grand-silence')) { say('Treize. Mais la plus grande des portes est encore fermée.'); return; }
    await this.film(saga.fourteenth, rack);
    this.scene.busy = true;
    await epilogue(this.scene);
    this.#close('quatorze');
  }

  /** On a frappé trois fois contre un mur qui sonne creux. */
  async knocked(wall) {
    const first = wall.data.type === 'creux';
    if (first) { save.data.flags.fosse = true; save.commit(); }
    await this.film(first ? saga.hollow : saga.mortar, wall);
    save.commit();
  }

  /** La Colère s'est tue : Aube, le jour, et trois autres coups. */
  async sunrise(arena) {
    await this.film(saga.dawn, arena);
    this.scene.busy = true;
    this.#close('cloche');
  }

  /** Le Grand Silence n'était qu'une porte. */
  async open(arena) {
    await this.film(saga.threshold, arena, LAMP_IDS.every(has));
    this.scene.busy = true;
    this.#close('portes');
  }

  // --- Rencontres -----------------------------------------------------------------------

  async #meet(person) {
    const { data } = save, talk = conversation(person.who, person.talk), shop = person.who === 'mitaine';
    let goal = null;
    if (shop && !talk.id && person.told) { bus.emit('pause-request', 'shop'); return; }      // les politesses, une fois suffit
    if (person.dock && !data.docks.includes(person.dock)) data.docks.push(person.dock);
    if (talk.id) data.talks.push(talk.id);
    const docks = person.dock ? data.docks.filter((d) => d !== person.dock) : [];
    const plays = person.who === 'souffleur' && !talk.id && data.talks.includes('souffleur-2') ? ENCORES.filter((e) => beaten(e.id)) : [];
    const offers = plays.length ? plays.map((e) => e.title) : docks.map((d) => DOCKS[d].name);
    await this.film(tales.meet, person, talk, offers, (i) => { goal = (plays.length ? plays : docks)[i] ?? null; }, plays.length ? 'Pas ce soir' : 'Rester ici');
    person.told = true;
    if (talk.gift) this.#give(talk.gift);
    if (talk.purse) Purse.add(talk.purse);
    if (talk.letter && talk.letter !== 'eon') bus.emit('message', { text: 'Tu ranges la lettre dans ta manche. Elle ne pèse rien, et tu la sens tout le temps.', seconds: 4 });
    save.commit();
    if (goal) if (plays.length) this.#dream(goal); else this.#sail(goal);
    if (shop) bus.emit('pause-request', 'shop');
  }

  #give(gift) {
    const { player, effects } = this.scene, { wear, gain, talisman, object } = gift;
    Progress.collect(gift);
    if (wear) { Progress.grant(...wear); Progress.wear(...wear); }
    player.vitals.fill();
    effects.ring(player.x, player.y - 20, 'glow-warm', 2);
    audio.play('cristal');
    const text = object ? `${OBJECTS[object].name}. ${OBJECTS[object].text}` : wear ? `${WARDROBE[wear[0]].items[wear[1]].name}. Quelqu’un te suit, et fredonne.` : talisman ? `${TALISMANS[talisman].name}. Il y a de la place dans ta doublure, non ?` : gain === 'vie' ? 'Éclat de vie. Ta vie maximale augmente.' : 'Éclat d’Echo. Ton Echo maximal augmente.';
    bus.emit('message', { text, seconds: object ? 5 : 3.4 });
  }

  // --- De mémoire, au Théâtre -----------------------------------------------------------

  /** Le rideau se lève sur un combat déjà gagné. Rien de ce qui s'y passe ne se sauvegarde, sauf la victoire. */
  async #dream(play) {
    await this.film(hours.curtain, BOSSES[play.id].name);
    this.#depart({ dream: play, arriving: { by: 'rêve', face: 1 } });
  }

  /** Fin de la représentation : Eon se retrouve devant le Souffleur. */
  async endDream(won) {
    const { scene } = this, { dream } = scene, { data } = save;
    if (dream.pit) { if (won) scene.pit.won(); else scene.pit.lost(); return; }
    if (dream.night) { await Nights.turn(scene, won); return; }
    if (won && !data.encores.includes(dream.id)) { data.encores.push(dream.id); Purse.add(dream.purse); }
    save.commit();
    await this.film(won ? hours.bow : hours.blank);
    this.#depart({ arriving: { by: 'rideau', face: 1 } });
  }

  #depart(data) {
    if (this.leaving) return;
    this.leaving = true;
    this.scene.busy = true;
    this.scene.scene.restart(data);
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
    this.#close(end);
  }

  #close(ending) {
    const { playTime, kills, deaths, items, explored } = save.data;
    bus.emit('chapter-end', { ending, playTime, kills, deaths, items: Mix.count(save.data), explored });
  }

  /** Reprend l'exploration à la dernière lanterne après l'écran de fin. */
  resume() {
    const { scene } = this;
    save.data.spot = null;
    scene.scene.restart({ reborn: true });
  }

  /** Une seule vie : la tombe est creusée, la partie effacée, et seulement après on baisse la lumière. */
  #perish(delay) {
    const { scene } = this, { safe } = scene.hazards, cam = scene.cameras.main, spot = homeward(this.room, safe.x, safe.y);
    records.add('chutes');
    const grave = Graves.dig({ ...spot, by: scene.combat.blame }), rules = { trials: structuredClone(save.data.trials), mix: !!save.data.mix };
    save.bury();
    audio.music(null, { fade: 1.2 });
    scene.time.delayedCall(delay * 1000, () => cam.fadeOut(1400, ...NIGHT));
    scene.time.delayedCall(delay * 1000 + 1900, () => bus.emit('perished', { grave, rules }));
  }

  /** Eon tombe : la nuit, puis la dernière lanterne. */
  fall(delay = 1.7) {
    const { scene } = this, cam = scene.cameras.main;
    scene.busy = true;
    if (scene.dream?.pit) { audio.music(null, { fade: 1.2 }); scene.time.delayedCall(delay * 1000, () => cam.fadeOut(900, ...NIGHT)); scene.time.delayedCall(delay * 1000 + 1300, () => this.endDream(false)); return; }
    if (scene.dream) { records.add('chutes'); scene.time.delayedCall(delay * 700, () => this.endDream(false)); return; }
    if (Trials.once) { this.#perish(delay); return; }
    const { safe } = scene.hazards;
    scene.combat.purse.drop(safe.x, safe.y);
    Object.assign(save.data, { deaths: save.data.deaths + 1, spot: null });
    save.data.flags.bougie = false;
    forgetBroken();
    save.commit();
    audio.music(null, { fade: 1.2 });
    bus.emit('fallen', true);
    scene.time.delayedCall(delay * 1000, () => cam.fadeOut(700, ...NIGHT));
    scene.time.delayedCall(delay * 1000 + 1500, () => { bus.emit('fallen', false); scene.scene.restart({ reborn: true }); });
  }
}
