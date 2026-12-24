import { TILE, DEPTH } from '../config/constants.js';
import { place, columnTexture, chainTexture } from '../art/kit.js';
import { hash } from '../art/pixels.js';
import { bus } from '../core/bus.js';
import { audio } from '../core/audio.js';
import { input } from '../core/input.js';
import { save } from '../core/save.js';
import { settings } from '../core/settings.js';
import { RoomGrid } from '../world/RoomGrid.js';
import { Terrain } from '../world/Terrain.js';
import { Backdrop } from '../world/Backdrop.js';
import { Lighting } from '../world/Lighting.js';
import { Water } from '../world/Water.js';
import { CameraRig } from '../world/CameraRig.js';
import { Player } from '../entities/Player.js';
import { Lantern } from '../entities/Lantern.js';
import { GreatDoor } from '../entities/GreatDoor.js';
import { Sway } from '../life/Sway.js';
import { Bird } from '../life/Critters.js';
import { Director } from '../cinema/Director.js';
import { wake, kindle, openDoor, crossDoor } from '../cinema/cutscenes.js';
import { seuil } from '../world/rooms/seuil.js';

const ROOMS = { seuil };
const MAX_STEP = 0.05;

export class GameScene extends Phaser.Scene {
  constructor() { super('Game'); }

  create({ waking = false } = {}) {
    const room = ROOMS[save.data.room] ?? seuil;
    this.room = room;
    const bounds = { width: room.width * TILE, height: room.height * TILE };
    this.physics.world.setBounds(0, 0, bounds.width, bounds.height);

    this.backdrop = new Backdrop(this, bounds.height);
    this.lighting = new Lighting(this);
    this.terrain = new Terrain(this, room, new RoomGrid(room));
    this.water = new Water(this, room.water);
    this.#decorate(room);

    this.lanterns = room.lanterns.map((l) => new Lantern(this, this.lighting, l, save.data.lanterns.includes(l.id)));
    this.steles = room.inscriptions.map((s) => {
      const x = s.x * TILE, y = s.y * TILE;
      place(this, 'stele', x, y + 1, DEPTH.props);
      this.#ember(x, y - 14, 62);
      return { ...s, px: x, py: y };
    });
    this.door = new GreatDoor(this, this.lighting, room.door, { litCount: this.litCount, open: !!save.data.flags.greatDoorOpen });

    const start = save.data.position ?? { x: room.spawn.x * TILE, y: room.spawn.y * TILE };
    this.player = new Player(this, start.x, start.y);
    this.terrain.collideWith(this.player);
    this.safe = { x: start.x, y: start.y, time: 0 };
    this.rig = new CameraRig(this, this.player, bounds);
    this.eonLight = this.lighting.add({ radius: 112, power: 0.95 });
    this.eonGlow = this.add.image(0, 0, 'glow-eon').setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.glow);

    this.birds = room.birds.map(([x, y]) => new Bird(this, x * TILE, y * TILE + 1));
    this.director = new Director(this);
    this.busy = false;          // vrai pendant une réapparition ou une cinématique
    this.clock = 0;
    this.reading = null;
    this.#particles();
    this.#applyQuality();
    this.#listen();

    if (!save.data.zones.includes(room.zone)) save.data.zones.push(room.zone);
    this.rig.snap();
    this.#syncCamera(this.time.now, 0);
    audio.music('ruines', { fade: 3 });
    const title = () => bus.emit('zone', { title: 'Les Ruines Englouties', subtitle: 'Le Seuil' });
    if (waking) this.#film(wake).then(title); else this.time.delayedCall(900, title);
  }

  /** Joue une cinématique : le monde continue de vivre, mais Eon obéit au script. */
  async #film(scene, ...args) {
    this.busy = true;
    await this.director.play(scene(this, ...args));
    this.busy = false;
  }

  get litCount() { return this.room.lanterns.filter((l) => save.data.lanterns.includes(l.id)).length; }

  update(time, delta) {
    const dt = Math.min(delta / 1000, MAX_STEP);
    input.poll();
    if (input.justPressed('pause') && !this.busy) { bus.emit('pause-request'); return; }
    save.data.playTime += dt;
    this.director.update(dt);

    const { player } = this;
    this.#checkWater();
    player.step(dt);
    player.dress(time, dt);
    if (!this.busy) {
      this.#rememberSafeGround(dt);
      this.#checkLanterns();
      this.#checkDoor();
    }
    this.#checkSteles();
    this.#checkHints();

    // Devant la Grande Porte, la caméra lève les yeux.
    this.rig.lift = this.door.isNear(player, 170) ? 70 : 0;
    this.rig.update(dt);
    this.#live(time, dt);
    this.#syncCamera(time);
  }

  /** Tout ce qui bouge sans qu'on lui demande, seulement près de l'écran. */
  #live(time, dt) {
    const { scrollX, width } = this.cameras.main, { player } = this;
    for (const s of this.soft) if (s.x > scrollX - 60 && s.x < scrollX + width + 60) s.update(time, dt, player);
    this.birds = this.birds.filter((b) => b.update(time, dt, player));
    for (const l of this.lanterns) l.update(time);
    // L'ambiance suit l'endroit : gouttes près de l'eau, vent plus fort en hauteur.
    const deep = Phaser.Math.Clamp((player.y - 380) / 160, 0, 1);
    let fire = 0;
    for (const l of this.lanterns) if (l.lit) fire = Math.max(fire, 1 - Math.hypot(l.x - player.x, l.y - player.y) / 190);
    audio.ambience({ wind: 1 - deep * 0.45, drips: 0.25 + deep * 0.75, fire });
  }

  #syncCamera(time) {
    const { scrollX, scrollY } = this.cameras.main;
    const { player } = this;
    this.eonLight.x = player.x;
    this.eonLight.y = player.y - 20;
    this.eonGlow.setPosition(Math.round(player.x), Math.round(player.y) - 26);
    this.dust.setPosition(scrollX, scrollY);
    this.backdrop.update(time, scrollX, scrollY);
    this.lighting.update(time, scrollX, scrollY);
    this.water.update(time);
  }

  // --- Décor -------------------------------------------------------------

  #decorate(room) {
    this.soft = [...this.terrain.soft];
    this.beams = [];
    const hang = (key, x, y, options) => this.soft.push(new Sway(this, key, x, y, { depth: DEPTH.propsBack, ...options }));
    for (const [type, x, y, o = {}] of room.props) {
      const px = Math.round(x * TILE), py = y * TILE, seed = Math.floor(x * 3);
      if (type === 'chain') {
        hang(chainTexture(this, o.h, o.end), px, py - 3, { amp: o.end === undefined ? 1.5 : 3, speed: 0.8, strip: 6 });
        if (o.end === 2) this.#ember(px, py + o.h + 22, 50);
      } else if (type === 'banner') {
        if (o.drop) hang(chainTexture(this, o.drop), px, py - 3, { amp: 0, strip: 32 });
        hang(`banner-${o.v}`, px, py + (o.drop ?? 0) - 4, { mode: 'cloth', amp: 2.2, speed: 0.7, depth: DEPTH.propsBack - 1 });
      } else if (type === 'column') {
        this.add.image(px, py + 1, columnTexture(this, o.h, { broken: o.broken, seed })).setOrigin(0.5, o.h / (o.h + 4)).setDepth(DEPTH.propsBack - 2);
      } else {
        place(this, type, px, py + 1, o.front ? DEPTH.propsFront : /^(rubble|remains|urns|candles)/.test(type) ? DEPTH.props : DEPTH.propsBack).setFlipX(!!o.flip);
        if (type.startsWith('candles')) this.#ember(px, py - 12, 58);
        if (type.startsWith('glowcaps') || type === 'lotus') {
          this.lighting.add({ x: px, y: py - 8, radius: 46, power: 0.8 });
          this.add.image(px, py - 8, 'glow-cold').setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.glow).setAlpha(0.55).setScale(0.7);
        }
      }
    }

    // La lumière du dehors entre par chaque fenêtre.
    for (const wall of room.walls) for (const [wx, wy, ww, wh] of wall.windows ?? []) {
      const x = (wx + ww / 2) * TILE, y = wy * TILE, scale = ww / 4;
      const beam = this.add.image(x + 6, y + 10, 'beam').setOrigin(0.66, 0).setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.beams).setScale(scale, Math.max(0.7, wh / 13));
      this.tweens.add({ targets: beam, alpha: { from: 0.8, to: 0.4 }, duration: 3600 + (wx % 7) * 500, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
      this.beams.push(beam);
      this.lighting.add({ x: x - 10, y: y + wh * 8, radius: 60 + wh * 7, power: 0.55 });
    }

    // Silhouettes au tout premier plan.
    for (let i = 0; i < 14; i++) {
      const x = 330 + i * 330 + hash(i, 0, 61) * 150;
      place(this, `foreground-${[3, 0, 2, 3, 1, 0, 3, 2][i % 8]}`, x, room.height * TILE * (i % 2 ? 0.93 : 0.88) + 40, DEPTH.foreground)
        .setScrollFactor(1.25, 1.1).setFlipX(hash(i, 1, 61) > 0.5);
    }
  }

  /** Petite source chaude : bougies, encensoirs. */
  #ember(x, y, radius) {
    this.lighting.add({ x, y, radius, power: 0.85, flicker: 0.08 });
    this.add.image(x, y, 'glow-warm').setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.glow).setAlpha(0.5).setScale(radius / 110);
  }

  #particles() {
    const { width: w, height: h } = this.scale;
    const fade = { onEmit: () => 0, onUpdate: (p, k, t) => Math.sin(t * Math.PI) * 0.7 };
    this.dust = this.add.particles(0, 0, 'dot', {
      x: { min: -40, max: w + 40 }, y: { min: 0, max: h }, lifespan: 6000, frequency: 90, advance: 5000,
      speedX: { min: -6, max: 6 }, speedY: { min: -8, max: 3 }, alpha: fade, tint: [0x8fb8c8, 0xf4e6c4, 0xffffff],
    }).setDepth(DEPTH.terrain - 1);
    const manual = (key, config, depth = DEPTH.fx) => this.add.particles(0, 0, key, { emitting: false, ...config }).setDepth(depth);
    this.puffs = manual('dot2', { lifespan: { min: 220, max: 480 }, speedX: { min: -34, max: 34 }, speedY: { min: -24, max: -3 }, alpha: { start: 0.55, end: 0 }, tint: [0x8c93a8, 0x57617e] });
    this.drops = manual('dot2', { lifespan: { min: 350, max: 800 }, speedX: { min: -60, max: 60 }, speedY: { min: -170, max: -50 }, gravityY: 460, alpha: { start: 0.95, end: 0.1 }, tint: [0xbfe6da, 0x5fa3b0] }, DEPTH.propsFront);
    this.sparks = manual('dot2', { lifespan: { min: 700, max: 1900 }, speed: { min: 15, max: 95 }, gravityY: -34, alpha: { start: 1, end: 0 }, tint: [0xffc45a, 0xef7d31, 0xfff4c8], blendMode: 'ADD' }, DEPTH.glow);
  }

  #applyQuality() {
    const full = settings.get('effects') === 'full';
    this.lighting.setEnabled(full);
    this.dust.frequency = full ? 90 : 420;
    this.beams.forEach((b) => b.setVisible(full));
  }

  #listen() {
    const { player } = this;
    player.on('jumped', () => this.#kick(4));
    player.on('landed', (speed) => this.#kick(speed > 260 ? 12 : 6));
    player.on('stepped', (speed) => { if (speed > 110 || player.wading) this.#kick(2); });
    const offSettings = bus.on('settings', ({ key }) => key === 'effects' && this.#applyQuality());
    const onResize = () => {
      this.backdrop.resize();
      this.lighting.resize();
      this.dust.destroy();
      this.puffs.destroy(); this.drops.destroy(); this.sparks.destroy();
      this.#particles();
      this.#applyQuality();
      this.rig.snap();
      this.#syncCamera(this.time.now);
    };
    this.scale.on('resize', onResize);
    this.events.once('shutdown', () => { offSettings(); this.scale.off('resize', onResize); });
  }

  /** Poussière ou gouttes sous les pieds d'Eon. */
  #kick(count) {
    const { player } = this;
    (player.wading ? this.drops : this.puffs).emitParticleAt(player.x, player.y - 2, count);
  }

  // --- Règles du monde ----------------------------------------------------

  #checkWater() {
    const { player } = this;
    const area = this.water.at(player.x, player.y - 3);
    const shallow = !!area && !area.deep;
    if (shallow && !player.wading && player.body.velocity.y > 120 && !this.busy) { this.drops.emitParticleAt(player.x, area.top, 16); audio.play('splash'); }
    player.wading = shallow;
    if (area?.deep && !this.busy) this.#drown(area);
  }

  #rememberSafeGround(dt) {
    const { player, safe } = this;
    const { grid } = this.terrain;
    const tx = Math.floor(player.x / TILE);
    const ty = Math.floor((player.y + 2) / TILE);
    const solidAround = grid.solid(tx - 1, ty) && grid.solid(tx, ty) && grid.solid(tx + 1, ty);
    safe.time = player.grounded && solidAround ? safe.time + dt : 0;
    if (safe.time > 0.12) { safe.x = player.x; safe.y = player.y; }
  }

  #drown(area) {
    const { player } = this;
    this.busy = true;
    player.script = {};
    this.drops.emitParticleAt(player.x, area.top, 34);
    this.rig.shake(3, 0.3);
    audio.play('splash');
    player.setVisible(false);
    this.eonGlow.setVisible(false);
    const cam = this.cameras.main;
    this.time.delayedCall(420, () => cam.fadeOut(260, 3, 7, 13));
    this.time.delayedCall(760, () => {
      player.placeAt(this.safe.x, this.safe.y);
      player.setVisible(true);
      this.eonGlow.setVisible(true);
      player.script = null;
      input.clear();
      this.rig.snap();
      cam.fadeIn(380, 3, 7, 13);
      audio.play('respawn');
      this.sparks.emitParticleAt(player.x, player.y - 14, 14);
      this.busy = false;
    });
  }

  #checkLanterns() {
    const { player } = this;
    const lantern = player.grounded && this.lanterns.find((l) => l.touches(player));
    if (!lantern) return;
    save.data.lanterns.push(lantern.id);
    save.data.position = { x: lantern.x - 21, y: lantern.y };
    save.commit();
    const count = this.litCount, total = this.room.lanterns.length;
    this.#film(kindle, lantern, count, total).then(() => bus.emit('lantern', { count, total, persistent: save.persistent }));
  }

  #checkDoor() {
    const { door, player } = this;
    if (door.state === 'closed' && this.litCount === this.room.lanterns.length && door.isNear(player, 190) && player.grounded) {
      door.state = 'opening';
      save.data.flags.greatDoorOpen = true;
      save.commit();
      this.#film(openDoor);
    }
    if (door.state === 'open' && door.isNear(player, 14) && player.grounded) this.#enterDoor();
  }

  async #enterDoor() {
    save.data.flags.prologueDone = true;
    save.data.position = { x: (this.room.door.x - 6) * TILE, y: this.room.door.y * TILE };
    save.commit();
    await this.#film(crossDoor);
    this.busy = true;
    bus.emit('prologue-end', { playTime: save.data.playTime });
  }

  /** Reprend l'exploration devant la porte après l'écran de fin. */
  resumeAfterEnding() {
    const { player } = this;
    player.placeAt(save.data.position.x, save.data.position.y);
    player.setAlpha(1);
    this.eonGlow.setAlpha(1);
    player.script = null;
    this.rig.cine.mix = 0;
    audio.music('ruines', { fade: 3 });
    this.rig.snap();
    this.busy = false;
  }

  #checkSteles() {
    const { player } = this;
    const near = this.steles.find((s) => Math.abs(player.x - s.px) < 30 && Math.abs(player.y - s.py) < 34) ?? null;
    if (near === this.reading) return;
    this.reading = near;
    if (near) {
      audio.play('whisper');
      if (!save.data.inscriptions.includes(near.id)) save.data.inscriptions.push(near.id);
    }
    bus.emit('inscription', near ? near.text : null);
  }

  #checkHints() {
    const tx = this.player.x / TILE;
    const ty = this.player.y / TILE - 0.5;
    const zone = this.room.hints.find((h) => tx > h.x && tx < h.x + h.w && ty > h.y && ty < h.y + h.h);
    const id = zone && !this.busy ? zone.id : null;
    if (id === this.hint) return;
    this.hint = id;
    bus.emit('hint', id);
  }
}
