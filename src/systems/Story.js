import { TILE } from '../data/constants.js';
import { save } from '../core/save.js';
import { audio } from '../core/audio.js';
import { bus } from '../core/bus.js';
import { Relic } from '../entities/props/Relic.js';
import { Throne } from '../entities/props/Throne.js';
import { Lantern } from '../entities/props/Lantern.js';
import { GreatDoor } from '../entities/props/GreatDoor.js';
import { Progress } from './Progress.js';
import * as films from '../cinema/cutscenes.js';

const NIGHT = [3, 5, 14];

/** Les événements d'une salle : lanternes, trésors, portes, mort et cinématiques. */
export class Story {
  constructor(scene, room) {
    this.scene = scene;
    this.room = room;
    const { flags, lanterns } = save.data;
    this.lanterns = room.lanterns.map((l) => Object.assign(new Lantern(scene, scene.lighting, l, lanterns.includes(l.id)), { verse: l.verse }));
    this.sealed = room.id === 'seuil';        // seule la porte du Seuil réclame des lanternes
    this.door = new GreatDoor(scene, scene.lighting, room.door, { litCount: this.sealed ? this.litCount : 3, open: !this.sealed || !!flags.greatDoorOpen });
    this.relics = (room.relics ?? []).map((r) => new Relic(scene, r));
    this.throne = room.throne ? new Throne(scene, room.throne) : null;
  }

  get litCount() { return this.room.lanterns.filter((l) => save.data.lanterns.includes(l.id)).length; }

  /** Présente au guide tout ce qui réagit à E. */
  offerTo(guide) {
    for (const relic of this.relics) {
      if (relic.data.type === 'eclat') continue;
      guide.offer({ x: relic.x, y: relic.y, reach: relic.reach, when: () => !relic.taken, label: () => relic.label, act: () => this.#claim(relic) });
    }
    for (const lantern of this.lanterns) guide.offer({ x: lantern.x, y: lantern.y, reach: 30, when: () => lantern.lit && !this.#threatened(), label: () => 'Se reposer', act: () => this.#rest(lantern) });
  }

  /** Impossible de se reposer avec un ennemi sur les talons. */
  #threatened() { const { combat, player } = this.scene; return combat.foes.some((f) => !f.dead && f.noticed && Math.hypot(f.x - player.x, f.y - player.y) < 200); }

  /** Joue une cinématique : le monde continue de vivre, mais Eon obéit au script. */
  async film(script, ...args) {
    const { scene } = this;
    scene.busy = true;
    await scene.director.play(script(scene, ...args));
    scene.busy = false;
  }

  announce() { bus.emit('zone', { title: this.room.title, subtitle: this.room.subtitle }); }

  update(time) {
    for (const l of this.lanterns) l.update(time);
    for (const r of this.relics) r.update(time);
    const { scene } = this, { player } = scene;
    if (scene.busy || player.dead) return;
    const shard = this.relics.find((r) => r.touches(player));
    if (shard) { this.#gather(shard); return; }
    if (!player.grounded || player.movement.busy) return;
    this.#lanterns(player);
    this.#door(player);
    if (this.throne && !scene.busy && Math.abs(player.x - this.throne.x) < 46 && Math.abs(player.y - this.throne.y) < 20 && !save.data.flags.throneSeen) this.#finale();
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
    save.data.room = this.room.id;
    save.data.position = { x: lantern.x - 21, y: lantern.y };
    save.commit();
  }

  async #rest(lantern) {
    this.#checkpoint(lantern);
    await this.film(films.rest, lantern);
    bus.emit('message', { text: save.persistent ? 'Partie sauvegardée. Dans l’ombre, tout s’est relevé aussi.' : 'Sauvegarde bloquée par le navigateur.', seconds: 3.2 });
  }

  // --- Trésors ------------------------------------------------------------------------

  async #claim(relic) {
    Progress.collect(relic.data);
    const { player } = this.scene, { type, weapon } = relic.data;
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

  // --- Portes --------------------------------------------------------------------------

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
    if (first) { flags.prologueDone = true; await this.film(films.crossDoor); } else await this.film(films.stepThrough);
    this.travel(this.room.door.to, this.room.door.at);
  }

  travel(room, at) {
    const seen = save.data.zones.includes(room);
    save.data.room = room;
    save.data.position = { x: at.x * TILE, y: at.y * TILE };
    save.commit();
    const { player } = this.scene;
    this.scene.scene.restart({ arriving: true, first: !seen, vitals: { hp: player.vitals.hp, echo: player.vitals.echo } });
  }

  // --- Fins --------------------------------------------------------------------------------

  async #finale() {
    save.data.flags.throneSeen = true;
    save.data.position = { x: this.throne.x - 90, y: this.throne.y };
    save.commit();
    await this.film(films.finale, this.throne);
    this.scene.busy = true;
    bus.emit('chapter-end', { playTime: save.data.playTime, kills: save.data.kills, deaths: save.data.deaths });
  }

  /** Reprend l'exploration devant le trône après l'écran de fin. */
  resume() {
    const { scene } = this, { player } = scene;
    player.placeAt(save.data.position.x, save.data.position.y);
    player.setAlpha(1);
    player.pose = null;
    player.script = null;
    scene.eonGlow.setAlpha(1);
    scene.rig.cine.mix = 0;
    scene.cameras.main.resetFX();
    audio.music(this.room.music, { fade: 3 });
    scene.rig.snap();
    scene.busy = false;
  }

  /** Eon tombe : la nuit, puis la dernière lanterne. */
  fall(delay = 1.7) {
    const { scene } = this, cam = scene.cameras.main;
    scene.busy = true;
    save.data.deaths++;
    save.commit();
    audio.music(null, { fade: 1.2 });
    bus.emit('fallen', true);
    scene.time.delayedCall(delay * 1000, () => cam.fadeOut(700, ...NIGHT));
    scene.time.delayedCall(delay * 1000 + 1500, () => { bus.emit('fallen', false); scene.scene.restart({ reborn: true }); });
  }
}
