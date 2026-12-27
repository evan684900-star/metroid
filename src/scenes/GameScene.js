import { DUST } from '../data/details.js';
import { FOES } from '../data/foes.js';
import { bury } from '../world/Depths.js';
import { Shades } from '../life/Shades.js';
import { Vermin } from '../life/Vermin.js';
import { Drips } from '../life/Drips.js';
import { Breath } from '../life/Breath.js';
import { TILE, DEPTH } from '../data/constants.js';
import { ROOMS } from '../data/rooms/index.js';
import { BOSSES } from '../data/bosses.js';
import { piece } from '../data/wardrobe.js';
import { bus } from '../core/bus.js';
import { audio } from '../core/audio.js';
import { input } from '../core/input.js';
import { save } from '../core/save.js';
import { settings } from '../core/settings.js';
import { lens } from '../core/viewport.js';
import { loadRoom, settleRoom, foresee } from '../art/roomset.js';
import { repaint, sharpen, sparksOf, fetchArm, fetchSheet, armed } from '../art/outfit.js';
import { pace } from '../core/pace.js';
import { HUE } from '../data/hues.js';
import { RoomGrid, fence } from '../world/RoomGrid.js';
import { Terrain } from '../world/Terrain.js';
import { Backdrop } from '../world/Backdrop.js';
import { Lighting } from '../world/light/Lighting.js';
import { shine } from '../world/light/Halo.js';
import { Water } from '../world/Water.js';
import { Decor } from '../world/Decor.js';
import { Breakables, forgetBroken } from '../world/Breakables.js';
import { Barriers } from '../world/Barriers.js';
import { Traps } from '../world/Traps.js';
import { Movers } from '../world/Movers.js';
import { Pendulums } from '../world/Pendulums.js';
import { Weather } from '../world/Weather.js';
import { Vision } from '../world/Vision.js';
import { Winds } from '../world/Winds.js';
import { Stillness } from '../world/Stillness.js';
import { Machines } from '../world/Machines.js';
import { Hearths } from '../world/Hearths.js';
import { Fireflies } from '../world/Fireflies.js';
import { Rings } from '../world/Rings.js';
import { Slag } from '../world/Slag.js';
import { Gas } from '../world/Gas.js';
import { Tolls } from '../world/Tolls.js';
import { Twin, footingNear } from '../world/Twin.js';
import { mirror } from '../world/mirror.js';
import { overhead } from '../world/Overhead.js';
import { Canary } from '../entities/player/Canary.js';
import { turn } from '../cinema/turn.js';
import { Plates } from '../world/Plates.js';
import { CameraRig } from '../world/CameraRig.js';
import { Player } from '../entities/player/Player.js';
import { Powers } from '../entities/player/Powers.js';
import { Companion } from '../entities/Companion.js';
import { Champions } from '../systems/Champions.js';
import { spawnFoe } from '../entities/foes/index.js';
import { Trail } from '../life/Trail.js';
import { Effects } from '../systems/Effects.js';
import { Drama } from '../systems/Drama.js';
import { Combat } from '../systems/Combat.js';
import { Hazards } from '../systems/Hazards.js';
import { Guide } from '../systems/Guide.js';
import { Lessons } from '../systems/Lessons.js';
import { Knacks } from '../systems/Knacks.js';
import { Score } from '../systems/Score.js';
import { Explorer } from '../systems/Explorer.js';
import { Arena } from '../systems/Arena.js';
import { Story } from '../systems/Story.js';
import { Progress } from '../systems/Progress.js';
import { Nights } from '../systems/Nights.js';
import { Pit } from '../systems/Pit.js';
import { Trials } from '../systems/Trials.js';
import { Graves } from '../systems/Graves.js';
import { Feats } from '../systems/Feats.js';
import { Keeper } from '../systems/Keeper.js';
import { Quests } from '../systems/Quests.js';
import { perk } from '../systems/Perks.js';
import { Director } from '../cinema/Director.js';
import { wake, arrive, reborn } from '../cinema/cutscenes.js';

const MAX_STEP = 0.05;
const RETURN = 3;                // secondes où rien ne peut toucher Eon quand il revient à la lanterne
const WEAPON_KEYS = ['weapon1', 'weapon2', 'weapon3', 'weapon4'];

/** La Meute : chacun vient avec quelqu'un, à deux pas de lui, là où il y a la place. Les postés au mur restent seuls. */
const pack = (foes, grid) => [...foes, ...foes.flatMap(([kind, x, y]) => {
  const { anchored, floats, elite } = FOES[kind];
  if (anchored || elite) return [];
  const fits = (at) => { const tx = Math.floor(at); return !grid.solid(tx, y - 1) && !grid.solid(tx, y - 2) && (floats || grid.at(tx, y) >= 0); }, side = [2, -2, 1.2, -1.2, 3, -3].find((d) => fits(x + d));
  return side ? [[kind, x + side, y]] : [];
})];

/**
 * Une salle en train de vivre. La scène ne contient aucune règle : elle crée
 * le monde, assemble les systèmes et les fait avancer dans le bon ordre.
 */
export class GameScene extends Phaser.Scene {
  constructor() { super('Game'); }

  /** `dream` : une représentation du Souffleur. On joue ailleurs, mais Eon n'a pas bougé. */
  init({ dream = null, flipped = null } = {}) {
    this.dream = dream = dream ?? Pit.dream();
    this.flipped = flipped;
    const room = dream?.pit ? Pit.room(dream) : ROOMS[dream?.room ?? flipped?.room ?? save.data.room] ?? ROOMS.seuil;
    this.room = flipped?.upside ? mirror(room) : room;
  }

  /** Les images d'une salle se chargent quand on y entre. */
  preload() {
    if (!this.flipped) bus.emit('travelling');
    loadRoom(this, this.room);
  }

  /** `waking` : tout début ; `arriving` : { by, face, first } ; `reborn` : on revient d'une chute ; `resumed` : partie reprise. */
  create({ waking = false, arriving = null, vitals = null, reborn: back = false, resumed = false, drowsy = null } = {}) {
    const { room, dream, flipped } = this, { theme } = room, { data } = save;
    if (resumed || waking || dream?.pit) forgetBroken();
    // Le royaume est fini, dans un sens ou dans l'autre : la treizième heure peut sonner.
    const struck = !dream && !flipped && !!data.ending && data.bosses.includes('coeur') && !data.flags.treize;
    if (struck) { data.flags.treize = true; save.commit(); }
    if (data.bosses.includes('hier')) audio.late(3);
    else audio.late(data.bosses.includes('coeur') ? 2 : 1);
    Trials.settle();
    settleRoom(this, room);
    repaint(this.textures);
    this.arena = null;
    this.busy = false;           // vrai quand une cinématique ou une chute a la main
    const size = { width: room.width * TILE, height: room.height * TILE };
    this.physics.world.setBounds(0, 0, size.width, size.height);

    // Le monde
    this.backdrop = new Backdrop(this, size.height, { tint: theme?.backdrop, scenery: room.scenery, fog: theme?.fog });
    const grid = fence(new RoomGrid(room), room);
    const { blind } = this;
    this.lighting = new Lighting(this, { color: blind ? 0x020208 : dream && !dream.pit ? 0x1c0614 : theme?.veil, alpha: blind ? 0.965 : theme?.dark, dim: blind ? 0.62 : 1, sky: theme?.backdrop, room, grid });
    this.terrain = new Terrain(this, room, grid);
    this.water = new Water(this, room.water ?? []);
    this.decor = new Decor(this, room, this.terrain);
    bury(this, room, grid);
    this.vermin = new Vermin(this, room, grid);
    this.drips = new Drips(this, room);
    this.breath = new Breath(this, room);
    this.shades = new Shades(this);
    this.breakables = new Breakables(this, room, this.decor.fragile);
    this.weather = new Weather(this, room);
    this.vision = new Vision(this, room.memories, theme?.style);
    this.still = new Stillness(this);
    this.winds = new Winds(this, room.winds);
    this.machines = new Machines(this, room);
    this.hearths = new Hearths(this, room);
    this.plates = new Plates(this, room.plates);
    this.barriers = new Barriers(this, room.barriers);
    this.traps = new Traps(this, room);
    this.movers = new Movers(this, room);
    this.pendulums = new Pendulums(this, room.pendulums);
    this.rings = new Rings(this, room.rings);
    this.fireflies = new Fireflies(this, room.fireflies);
    this.gas = new Gas(this, room);
    this.tolls = room.tolls ? new Tolls(this, room) : null;

    // Eon
    const spot = resumed ? this.#spot() : null;
    const start = dream && !dream.waves && !dream.halt ? this.#wings() : flipped ??  this.#surface(spot ?? save.data.position ?? { x: room.spawn.x * TILE, y: room.spawn.y * TILE });
    this.player = new Player(this, start.x, start.y, this.terrain.grid);
    this.player.inVeil = () => this.barriers.inVeil(this.player);
    const kept = vitals ?? spot ?? (dream?.pit ? Pit.vitals() : null);
    if (kept) { const { hp, echo } = kept, v = this.player.vitals; v.hp = Math.min(hp, v.maxHp); v.echo = Math.min(echo, v.maxEcho); v.tell(); }
    if (spot) { this.player.face(spot.facing < 0 ? -1 : 1); this.player.shield(1.2, 'hurt'); }
    for (const part of [this.terrain, this.barriers, this.traps, this.vision, this.movers, this.machines, this.tolls]) part?.collideWith(this.player);
    this.eonLight = this.lighting.add({ radius: 112, power: 0.95, hue: HUE.eon, mist: 0.4, keep: true });
    this.trail = new Trail(this);
    this.companion = new Companion(this, this.player);
    this.slag = new Slag(this, grid);
    this.canary = new Canary(this, this.player);
    this.twin = new Twin(this, room, !!flipped);
    this.eonGlow = this.add.image(0, 0, 'glow-eon').setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.glow);
    this.rig = new CameraRig(this, this.player, size);

    // Les règles
    this.effects = new Effects(this, this.rig);
    this.effects.dust(DUST[room.scenery]);
    this.drama = new Drama(this, this.effects);
    this.combat = new Combat(this, { player: this.player, effects: this.effects, barriers: this.barriers });
    this.champions = new Champions(this);
    this.powers = new Powers(this, this.player, this.combat);
    this.hazards = new Hazards(this);
    this.director = new Director(this);
    this.guide = new Guide(this, room);
    Graves.plant(this, room, this.guide);
    this.story = new Story(this, room);
    this.story.offerTo(this.guide);
    if (room.upside) overhead(this, ROOMS[room.id], this.guide);
    this.lessons = new Lessons(this, room, this.guide);
    this.knacks = new Knacks(this);
    this.score = new Score(this, room.music, flipped?.fight ? BOSSES[flipped.fight.id].music : null);
    this.explorer = new Explorer(room);
    this.quests = new Quests();
    this.keeper = new Keeper(this);
    this.pit = dream?.pit ? new Pit(this, dream) : null;
    this.arena = room.bosses?.length ? new Arena(this, room.bosses[0]) : null;
    this.populate();
    if (flipped?.fight) this.arena?.resume(flipped.fight);
    this.lighting.casters = () => this.#shadows();
    this.#listen();
    this.#applyQuality();
    shine(this);
    this.#attire();

    if (!data.zones.includes(room.zone)) data.zones.push(room.zone);
    this.rig.snap();
    this.#syncCamera(this.time.now);
    if (flipped) this.#land(flipped);
    else if (struck) this.story.strike().then(() => this.story.announce());
    else if (waking) this.story.film(wake).then(() => this.story.announce());
    else if (this.pit) this.story.pass(Pit.landing).then(() => this.pit.begin());
    else if (dream) this.story.pass(arrive, arriving);
    else if (arriving) (arriving.first ? this.story.film(arrive, arriving) : this.story.pass(arrive, arriving)).then(() => this.story.announce());
    else if (back) this.story.film(reborn).then(() => this.player.shield(RETURN, 'retour'));
    else if (drowsy) this.time.delayedCall(700, () => Nights.begin(this, drowsy));
    else this.time.delayedCall(900, () => this.story.announce());
    this.events.once('create', () => bus.emit('entered'));
    this.time.delayedCall(2500, () => foresee(room));
  }

  /** On vient de basculer : même endroit, même élan. */
  #land({ kind, vx, vy, facing, soar, safe, flame }) {
    const { player, hazards, hearths, twin } = this;
    player.face(facing);
    player.body.setVelocity(vx, vy);
    player.movement.soar = soar;
    player.shield(Math.max(safe === Infinity ? 0 : safe, 0.25 + perk('turn')), 'bascule');
    if (flame) hearths.flame = flame;
    Object.assign(hazards.safe, footingNear(this.terrain.grid, this.room, player.x, player.y));
    twin.settled(kind);
    turn(kind, false);
  }

  /** Entrée en scène : au bord de l'arène, face au gardien. */
  #wings() {
    const { arena: [x, , w], y, x: boss } = this.room.bosses[0], ends = boss - x > w / 2 ? [x + 6, x + w - 6] : [x + w - 6, x + 6];
    return { x: (ends.find((at) => this.terrain.grid.solid(at, y)) ?? ends[0]) * TILE, y: y * TILE };   // jamais au-dessus d'un trou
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
    this.champions.clear();
    this.twin.roll = [];
    if (this.registry.get('peace')) return;      // essais automatiques sans ennemis
    this.combat.foes = (this.dream ? [] : Trials.has('meute') ? pack(this.room.foes, this.terrain.grid) : this.room.foes).map((spec, i) => [spec, i]).filter(([, i]) => !this.twin.gone.has(i)).map(([spec, index]) => {
      const foe = this.muster(spec, index);
      this.champions.crown(foe, spec);
      this.twin.greet(foe);
      return foe;
    });
    this.arena?.enlist();
  }

  /** Un ennemi de plus, prêt à marcher ; à qui l'appelle de le ranger dans la mêlée. */
  muster(spec, index) {
    const foe = Object.assign(spawnFoe(this, spec), { index });
    if (!foe.floats) { this.terrain.collideWith(foe); this.barriers.collideWith(foe); }
    return foe;
  }

  /** On n'y voit rien : une malédiction, ou un étage du Puits. */
  get blind() { return Trials.has('noir') || this.dream?.twist === 'noir'; }

  update(time, delta) {
    pace.watch(delta);
    const dt = this.tempo = this.effects.time(Math.min(delta / 1000, MAX_STEP));
    input.listen();
    if (!dt) return;                             // arrêt sur image
    input.poll();
    const screen = !this.busy && ['pause', 'map', 'bag'].find((k) => input.justPressed(k));
    if (screen) { bus.emit('pause-request', this.pit && screen === 'map' ? 'bag' : screen); return; }
    save.data.playTime += dt;
    this.director.update(dt);

    const { player, still } = this, world = still.flow(dt);      // le temps des autres
    this.winds.update(world, player);
    this.hazards.update(dt);
    const facing = this.guide.update(player);
    if (!this.busy) { this.#weapons(); this.powers.step(dt, !facing); this.#crossing(); } else this.powers.mending.stop();
    player.step(dt);
    const { velocity } = player.body;
    if (player.shown) this.trail.update(dt, player.x, player.y, Math.hypot(velocity.x, velocity.y));
    this.companion.update(dt);
    this.rings.update(dt, world, player, time);
    this.fireflies.update(world, still.clock);
    this.slag.update(dt, player, time);
    this.gas.update(world, player);
    this.tolls?.update(world, player);
    this.canary.update(dt, time);
    this.twin.update(dt);
    this.powers.double.update(dt);
    this.powers.update(dt, time);
    this.champions.update(world);
    this.combat.update(dt, time, world);
    this.story.update(time);
    this.lessons.update(dt);
    this.hearths.update(dt, time, player);
    this.plates.update(dt, player, this.powers.double.weight);
    this.movers.update(world, player, this.effects);
    this.machines.update(world, player, this);
    this.pendulums.update(world, still.clock, this);
    this.arena?.update(dt, time);
    this.barriers.update(dt, time, world);
    this.traps.update(world, this.effects);
    this.vision.update(dt, time, this.effects);
    this.effects.update(dt);
    this.score.update(dt);
    this.explorer.update(player);
    if (this.pit) this.pit.update(dt); else this.quests.update(dt, this.busy || this.arena?.state === 'fight');
    this.keeper.update(dt);
    this.#clock(dt);
    this.decor.update(time, dt, player);
    this.breakables.update(dt, player);
    this.vermin.update(dt, player);
    this.drips.update(dt);
    this.breath.update(dt, player);

    // Devant la Grande Porte, la caméra lève les yeux ; ailleurs, elle suit le regard d'Eon.
    this.rig.look(this.story.door?.isNear(player, 170) ? 70 : 0, this.busy ? 0 : player.movement.look);
    this.rig.update(dt);
    this.shades.update();
    this.#ambience();
    this.#syncCamera(time);
    const { scrollX, scrollY } = this.cameras.main;
    this.weather.update(dt, scrollX, scrollY, player);
    // En dernier : ce que les mains du joueur viennent de décider se voit dès cette image.
    this.physics.world.update(time, delta);
  }

  /** Le chrono et les exploits. */
  #clock(dt) {
    if (!this.dream) Feats.update(dt);
    if ((this.beat = (this.beat ?? 0) - dt) > 0) return;
    this.beat = 0.09;
    bus.emit('tick', { night: this.dream?.night ?? null });
  }

  /** Basculer dans la salle jumelle. */
  #crossing() { if (input.justPressed('bascule')) this.twin.cross(); }

  /** Changement d'arme : touche, molette ou chiffres. */
  #weapons() {
    let want = input.justPressed('swap') ? Progress.nextWeapon() : null;
    WEAPON_KEYS.forEach((key, i) => { if (input.justPressed(key)) want = save.data.belt[i]; });
    if (want) this.wield(want);
  }

  /** Change d'arme. Celle qui sort du râtelier arrive avec ses images ; en attendant, Eon garde les mains vides. */
  wield(id) {
    if (!Progress.wield(id)) return;
    const { player } = this;
    player.arsenal.equip(id);
    this.effects.release(player.x + player.facing * 8, player.y - 14, sparksOf(id), 14, 18);
    audio.play('move');
    this.arm(id);
  }

  /** Vrai aussi pendant la pause : la boutique et le carnet habillent Eon à l'arrêt. */
  get #alive() { return [Phaser.Scenes.RUNNING, Phaser.Scenes.PAUSED].includes(this.sys.settings.status); }

  /** Va chercher les images d'une arme, et les peint aux couleurs d'Eon. */
  async arm(id) {
    if (!armed(this.textures, id)) await fetchArm(this.textures, id);
    if (!this.#alive) return;                    // la salle a changé entre-temps
    repaint(this.textures);
    sharpen(this, id);
  }

  /** Eon change de tenue : ses planches sont repeintes, le reste suit. */
  async #redress() {
    const hat = piece(save.data.worn, 'coiffe').id;
    if (hat !== 'aucune') await fetchSheet(this.textures, `coiffe-${hat}`);
    if (!this.#alive) return;
    repaint(this.textures);
    this.player.wear(save.data.worn);
    this.#attire();
  }

  /** Ce que la tenue change autour d'Eon : lueur, sillage, compagnon, éclat des lames. */
  #attire() {
    const { worn, belt } = save.data, { light } = piece(worn, 'aureole');
    this.eonLight.hue = light ?? HUE.eon;
    if (light) this.eonGlow.setTint(light); else this.eonGlow.clearTint();
    this.trail.wear(worn);
    this.companion.wear(worn);
    for (const id of belt) sharpen(this, id);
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

  /** Les vivants qui font de l'ombre, du plus proche au plus lointain. */
  #shadows() {
    const { player, combat, story } = this, near = (o) => Math.abs(o.x - player.x);
    const cast = (o) => ({ x: o.x, y: o.body ? o.body.bottom : o.y, w: Math.max(12, (o.body?.width ?? 16) * 0.95), h: Math.max(16, (o.body?.height ?? 30) * 1.08) });
    const others = [...combat.foes.filter((f) => f.active && !f.dead), ...story.people].sort((a, b) => near(a) - near(b));
    return [player, ...others].filter((o) => o.visible !== false).map(cast);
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
    this.lighting.setEnabled(full || this.blind);
    this.weather.setQuality(full);
    this.decor.setQuality(full);
  }

  #listen() {
    const { player, effects, story } = this;
    /** Poussière ou gouttes sous les pieds d'Eon. */
    const kick = (count) => (player.wading ? effects.drops : effects.puffs).emitParticleAt(player.x, player.y - 2, count);
    const ripple = (force) => { if (player.wading) this.water.ripple(player.x, force); };
    let trail = 0;
    player.on('jumped', () => kick(4));
    player.on('landed', (speed) => {
      ripple(speed > 260 ? 2 : 1.3);
      kick(speed > 260 ? 12 : 6);
      if (speed > 260) this.trail.puff(player.x, player.y - 4, 8, 22);
      if (speed > 260) this.weather.gust(player.x, player.y, 0, -60, 80);
    });
    player.on('skidded', (side) => { for (let i = 0; i < 5; i++) effects.puffs.emitParticleAt(player.x + side * (4 + i * 2), player.y - 1, 1); });
    player.on('stepped', (speed) => { if (speed > 110 || player.wading) kick(2); ripple(speed > 110 ? 1.1 : 0.7); });
    const ghosts = () => this.trail.ghosts;
    player.on('dodge', () => { kick(8); effects.ghost(player.figure, ghosts()?.[0] ?? 0x4d5f8f, 0.4); this.trail.puff(player.x, player.y - 12, 7, 20); });
    player.on('dash', () => { effects.spell('trait', player.x + player.facing * 14, player.y - 18, 'faille', { scale: 1.1, flip: player.facing < 0, power: 0.4 }); effects.wisps.emitParticleAt(player.x, player.y - 18, 14); this.weather.gust(player.x + player.facing * 40, player.y - 18, player.facing * 170, 0, 90); });
    player.on('dashing', () => { if (trail++ % 2 === 0) { const [a, b] = ghosts() ?? [0x8f5fd0, 0x4fd0c8]; effects.ghost(player.figure, trail % 4 ? a : b); } });
    player.on('doubled', () => { effects.wisps.emitParticleAt(player.x, player.y, 12); effects.spell('poussiere', player.x, player.y, 'echo', { scale: 0.5, back: true, power: 0.4 }); this.trail.puff(player.x, player.y, 6, 16); });
    player.on('sailed', (lifted) => effects.spell('elan', player.x, player.y + 4, 'echo', { scale: lifted ? 1 : 0.6, back: true, power: 0.3 }));
    player.on('sliding', (side) => { if (Math.random() < 0.3) effects.puffs.emitParticleAt(player.x + side * 6, player.y - 6, 1); });
    player.on('died', () => story.fall());

    const offSettings = bus.on('settings', ({ key }) => {
      if (key === 'effects') pace.trust();
      if (key === 'effects' || key === 'particles') this.#applyQuality();
    });
    const offPace = bus.on('pace', () => this.#applyQuality());
    const offWield = bus.on('wield', (id) => this.wield(id));
    const offDress = bus.on('dress', () => this.#redress());
    const offSewn = bus.on('sewn', () => { player.vitals.fit(); this.companion.wear(save.data.worn); });
    const offHurt = bus.on('hurt', () => { if (this.arena?.fighting) this.arena.hits++; });
    const offNight = bus.on('night-begin', (kind) => Nights.begin(this, kind));
    const offVoyage = bus.on('voyage', (goal) => story.voyage(goal));
    // Une fois tout le monde à sa place : l'arme, l'écharpe et la coiffe se posent sur le corps qu'on va voir.
    const dress = (time) => player.dress(time, this.tempo ?? 0);
    this.events.on('postupdate', dress);
    lens(this, () => {
      this.backdrop.resize();
      this.lighting.resize();
      this.weather.resize();
      this.#applyQuality();
      this.rig.snap();
      this.#syncCamera(this.time.now);
    });
    this.events.once('shutdown', () => { this.events.off('postupdate', dress); for (const off of [offSettings, offPace, offWield, offDress, offSewn, offVoyage, offHurt, offNight]) off(); effects.reset(); bus.emit('hint', null); bus.emit('prompt', null); bus.emit('inscription', null); });
  }
}
