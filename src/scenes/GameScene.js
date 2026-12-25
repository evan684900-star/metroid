import { TILE, DEPTH } from '../data/constants.js';
import { ROOMS } from '../data/rooms/index.js';
import { WEAPONS } from '../data/weapons.js';
import { bus } from '../core/bus.js';
import { audio } from '../core/audio.js';
import { input } from '../core/input.js';
import { save } from '../core/save.js';
import { settings } from '../core/settings.js';
import { lens } from '../core/viewport.js';
import { loadRoom, settleRoom, foresee } from '../art/roomset.js';
import { pace } from '../core/pace.js';
import { RoomGrid } from '../world/RoomGrid.js';
import { Terrain } from '../world/Terrain.js';
import { Backdrop } from '../world/Backdrop.js';
import { Lighting } from '../world/Lighting.js';
import { Water } from '../world/Water.js';
import { Decor } from '../world/Decor.js';
import { Barriers } from '../world/Barriers.js';
import { Traps } from '../world/Traps.js';
import { Movers } from '../world/Movers.js';
import { Pendulums } from '../world/Pendulums.js';
import { Weather } from '../world/Weather.js';
import { Vision } from '../world/Vision.js';
import { CameraRig } from '../world/CameraRig.js';
import { Player } from '../entities/player/Player.js';
import { Powers } from '../entities/player/Powers.js';
import { spawnFoe } from '../entities/foes/index.js';
import { Effects } from '../systems/Effects.js';
import { Combat } from '../systems/Combat.js';
import { Hazards } from '../systems/Hazards.js';
import { Guide } from '../systems/Guide.js';
import { Score } from '../systems/Score.js';
import { Explorer } from '../systems/Explorer.js';
import { Arena } from '../systems/Arena.js';
import { Story } from '../systems/Story.js';
import { Progress } from '../systems/Progress.js';
import { Keeper } from '../systems/Keeper.js';
import { Quests } from '../systems/Quests.js';
import { Director } from '../cinema/Director.js';
import { wake, arrive, reborn } from '../cinema/cutscenes.js';

const MAX_STEP = 0.05;
const WEAPON_KEYS = ['weapon1', 'weapon2', 'weapon3', 'weapon4'];

/**
 * Une salle en train de vivre. La scène ne contient aucune règle : elle crée
 * le monde, assemble les systèmes et les fait avancer dans le bon ordre.
 */
export class GameScene extends Phaser.Scene {
  constructor() { super('Game'); }

  init() { this.room = ROOMS[save.data.room] ?? ROOMS.seuil; }

  /** Les images d'une salle se chargent quand on y entre. */
  preload() { bus.emit('travelling'); loadRoom(this, this.room); }

  /** `waking` : tout début ; `arriving` : { by, face, first } ; `reborn` : on revient d'une chute ; `resumed` : partie reprise. */
  create({ waking = false, arriving = null, vitals = null, reborn: back = false, resumed = false } = {}) {
    const { room } = this, { theme } = room;
    settleRoom(this, room);
    this.arena = null;
    this.busy = false;           // vrai quand une cinématique ou une chute a la main
    const size = { width: room.width * TILE, height: room.height * TILE };
    this.physics.world.setBounds(0, 0, size.width, size.height);

    // Le monde
    this.backdrop = new Backdrop(this, size.height, { tint: theme?.backdrop, scenery: room.scenery, fog: theme?.fog });
    this.lighting = new Lighting(this, { color: theme?.veil, alpha: theme?.dark });
    this.terrain = new Terrain(this, room, new RoomGrid(room));
    this.water = new Water(this, room.water);
    this.decor = new Decor(this, room, this.terrain);
    this.weather = new Weather(this, room);
    this.vision = new Vision(this, room.memories, theme?.style);
    this.barriers = new Barriers(this, room.barriers);
    this.traps = new Traps(this, room);
    this.movers = new Movers(this, room);
    this.pendulums = new Pendulums(this, room.pendulums);

    // Eon
    const spot = resumed ? this.#spot() : null;
    const start = this.#surface(spot ?? save.data.position ?? { x: room.spawn.x * TILE, y: room.spawn.y * TILE });
    this.player = new Player(this, start.x, start.y, this.terrain.grid);
    this.player.inVeil = () => this.barriers.inVeil(this.player);
    if (vitals ?? spot) { const { hp, echo } = vitals ?? spot, v = this.player.vitals; v.hp = Math.min(hp, v.maxHp); v.echo = Math.min(echo, v.maxEcho); v.tell(); }
    if (spot) { this.player.face(spot.facing < 0 ? -1 : 1); this.player.shield(1.2, 'hurt'); }
    for (const part of [this.terrain, this.barriers, this.traps, this.vision, this.movers]) part.collideWith(this.player);
    this.eonLight = this.lighting.add({ radius: 112, power: 0.95 });
    this.eonGlow = this.add.image(0, 0, 'glow-eon').setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.glow);
    this.rig = new CameraRig(this, this.player, size);

    // Les règles
    this.effects = new Effects(this, this.rig);
    this.combat = new Combat(this, { player: this.player, effects: this.effects, barriers: this.barriers });
    this.powers = new Powers(this, this.player, this.combat);
    this.hazards = new Hazards(this);
    this.director = new Director(this);
    this.guide = new Guide(this, room);
    this.story = new Story(this, room);
    this.story.offerTo(this.guide);
    this.score = new Score(this, room.music);
    this.explorer = new Explorer(room);
    this.quests = new Quests();
    this.keeper = new Keeper(this);
    this.arena = room.bosses?.length ? new Arena(this, room.bosses[0]) : null;
    this.populate();
    this.#listen();
    this.#applyQuality();

    if (!save.data.zones.includes(room.zone)) save.data.zones.push(room.zone);
    this.rig.snap();
    this.#syncCamera(this.time.now);
    if (waking) this.story.film(wake).then(() => this.story.announce());
    else if (arriving) (arriving.first ? this.story.film(arrive, arriving) : this.story.pass(arrive, arriving)).then(() => this.story.announce());
    else if (back) this.story.film(reborn);
    else this.time.delayedCall(900, () => this.story.announce());
    this.events.once('create', () => bus.emit('entered'));
    this.time.delayedCall(2500, () => foresee(room));
  }

  /** Un départ enfoui dans la pierre (vieille sauvegarde, plan modifié) remonte jusqu'à l'air libre. */
  #surface({ x, y }) {
    const { grid } = this.terrain, tx = Math.floor(x / TILE);
    let ty = Math.round(y / TILE);
    while (ty > 3 && (grid.solid(tx, ty - 1) || grid.solid(tx, ty - 2))) ty--;
    return { x, y: ty === Math.round(y / TILE) ? y : ty * TILE };
  }

  /** L'endroit exact où la partie s'est arrêtée, s'il est encore bon. */
  #spot() {
    const { spot } = save.data, { grid } = this.terrain;
    if (!spot) return null;
    const x = Math.floor(spot.x / TILE), y = Math.floor((spot.y + 2) / TILE);
    return grid.solid(x, y) && !grid.solid(x, y - 1) && !grid.solid(x, y - 2) ? spot : null;
  }

  /** Remet les ennemis de la salle à leur place : entrée, repos, renaissance. */
  populate() {
    for (const foe of this.combat.foes) foe.destroy();
    this.combat.foes = [];
    if (this.registry.get('peace')) return;      // essais automatiques sans ennemis
    this.combat.foes = this.room.foes.map((spec) => {
      const foe = spawnFoe(this, spec);
      if (!foe.floats) { this.terrain.collideWith(foe); this.barriers.collideWith(foe); }
      return foe;
    });
    this.arena?.enlist();
  }

  update(time, delta) {
    pace.watch(delta);
    const dt = this.effects.time(Math.min(delta / 1000, MAX_STEP));
    if (!dt) return;                             // arrêt sur image
    input.poll();
    const screen = !this.busy && ['pause', 'map', 'bag'].find((k) => input.justPressed(k));
    if (screen) { bus.emit('pause-request', screen); return; }
    save.data.playTime += dt;
    this.director.update(dt);

    const { player } = this;
    this.hazards.update(dt);
    const facing = this.guide.update(player);
    if (!this.busy) { this.#weapons(); this.powers.step(dt, !facing); }
    player.step(dt);
    player.dress(time, dt);
    this.combat.update(dt, time);
    this.story.update(time);
    this.movers.update(dt, player, this.effects);
    this.pendulums.update(dt, time, this);
    this.arena?.update(dt, time);
    this.barriers.update(dt, time);
    this.traps.update(dt, this.effects);
    this.vision.update(dt, time, this.effects);
    this.effects.update(dt);
    this.score.update(dt);
    this.explorer.update(player);
    this.quests.update(dt, this.busy || this.arena?.state === 'fight');
    this.keeper.update(dt);
    this.decor.update(time, dt, player);

    // Devant la Grande Porte, la caméra lève les yeux ; ailleurs, elle suit le regard d'Eon.
    this.rig.look(this.story.door?.isNear(player, 170) ? 70 : 0, this.busy ? 0 : player.movement.look);
    this.rig.update(dt);
    this.#ambience();
    this.#syncCamera(time);
    const { scrollX, scrollY } = this.cameras.main;
    this.weather.update(dt, scrollX, scrollY, player);
  }

  /** Changement d'arme : touche, molette ou chiffres. */
  #weapons() {
    let want = input.justPressed('swap') ? Progress.nextWeapon() : null;
    WEAPON_KEYS.forEach((key, i) => { if (input.justPressed(key)) want = save.data.weapons[i]; });
    if (want) this.wield(want);
  }

  wield(id) {
    if (!Progress.wield(id)) return;
    const { player } = this;
    player.arsenal.equip(id);
    this.effects.release(player.x + player.facing * 8, player.y - 14, WEAPONS[id].colors, 14, 18);
    audio.play('move');
  }

  /** L'ambiance suit l'endroit : gouttes en profondeur, vent en hauteur, feu près des lanternes. */
  #ambience() {
    const { player, story, room } = this;
    const deep = Phaser.Math.Clamp((player.y / (room.height * TILE) - 0.45) * 3, 0, 1);
    let fire = 0;
    for (const l of story.lanterns) if (l.lit) fire = Math.max(fire, 1 - Math.hypot(l.x - player.x, l.y - player.y) / 190);
    const { wind = 1, drips = 1 } = room.air ?? {};
    audio.ambience({ wind: (1 - deep * 0.45) * wind, drips: (0.25 + deep * 0.75) * drips, fire });
  }

  #syncCamera(time) {
    const { scrollX, scrollY } = this.cameras.main, { player } = this;
    this.eonLight.x = player.x;
    this.eonLight.y = player.y - 20;
    this.eonGlow.setPosition(player.x, player.y - 26);
    this.backdrop.update(time, scrollX, scrollY);
    this.lighting.update(time, scrollX, scrollY);
    this.water.update(time);
  }

  #applyQuality() {
    const full = settings.get('effects') === 'full' && !pace.dim;
    this.lighting.setEnabled(full);
    this.weather.setQuality(full);
    this.decor.setQuality(full);
  }

  #listen() {
    const { player, effects, story } = this;
    /** Poussière ou gouttes sous les pieds d'Eon. */
    const kick = (count) => (player.wading ? effects.drops : effects.puffs).emitParticleAt(player.x, player.y - 2, count);
    let trail = 0;
    player.on('jumped', () => kick(4));
    player.on('landed', (speed) => {
      kick(speed > 260 ? 12 : 6);
      if (speed > 260) this.weather.gust(player.x, player.y, 0, -60, 80);
    });
    player.on('skidded', (side) => { for (let i = 0; i < 5; i++) effects.puffs.emitParticleAt(player.x + side * (4 + i * 2), player.y - 1, 1); });
    player.on('stepped', (speed) => { if (speed > 110 || player.wading) kick(2); });
    player.on('dodge', () => { kick(8); effects.ghost(player.figure, 0x4d5f8f, 0.4); });
    player.on('dash', () => { effects.wisps.emitParticleAt(player.x, player.y - 18, 14); this.weather.gust(player.x + player.facing * 40, player.y - 18, player.facing * 170, 0, 90); });
    player.on('dashing', () => { if (trail++ % 2 === 0) effects.ghost(player.figure, trail % 4 ? 0x8f5fd0 : 0x4fd0c8); });
    player.on('doubled', () => { effects.wisps.emitParticleAt(player.x, player.y, 12); effects.ring(player.x, player.y, 'glow-cold', 0.8); });
    player.on('sliding', (side) => { if (Math.random() < 0.3) effects.puffs.emitParticleAt(player.x + side * 6, player.y - 6, 1); });
    player.on('died', () => story.fall());

    const offSettings = bus.on('settings', ({ key }) => {
      if (key === 'effects') pace.trust();
      if (key === 'effects' || key === 'particles') this.#applyQuality();
    });
    const offPace = bus.on('pace', () => this.#applyQuality());
    const offWield = bus.on('wield', (id) => this.wield(id));
    lens(this, () => {
      this.backdrop.resize();
      this.lighting.resize();
      this.weather.resize();
      this.#applyQuality();
      this.rig.snap();
      this.#syncCamera(this.time.now);
    });
    this.events.once('shutdown', () => { offSettings(); offPace(); offWield(); effects.reset(); bus.emit('hint', null); bus.emit('prompt', null); bus.emit('inscription', null); });
  }
}
