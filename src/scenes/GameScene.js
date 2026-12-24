import { TILE, DEPTH } from '../config/constants.js';
import { RUINES } from '../art/palette.js';
import { column, chain } from '../art/props.js';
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
import { seuil } from '../world/rooms/seuil.js';

const ROOMS = { seuil };
const MAX_STEP = 0.05;

export class GameScene extends Phaser.Scene {
  constructor() { super('Game'); }

  create() {
    const room = ROOMS[save.data.room] ?? seuil;
    this.room = room;
    const bounds = { width: room.width * TILE, height: room.height * TILE };
    this.physics.world.setBounds(0, 0, bounds.width, bounds.height);

    this.backdrop = new Backdrop(this, RUINES, bounds.height);
    this.lighting = new Lighting(this);
    this.terrain = new Terrain(this, room, new RoomGrid(room), RUINES);
    this.water = new Water(this, room.water, RUINES);
    this.#decorate(room);

    this.lanterns = room.lanterns.map((l) => new Lantern(this, this.lighting, l, save.data.lanterns.includes(l.id)));
    this.steles = room.inscriptions.map((s) => {
      const x = s.x * TILE, y = s.y * TILE;
      this.add.image(x, y + 1, 'stele').setOrigin(0.5, 1).setDepth(DEPTH.props);
      this.lighting.add({ x, y: y - 18, radius: 44, power: 0.7 });
      return { ...s, px: x, py: y };
    });
    this.door = new GreatDoor(this, this.lighting, room.door, { litCount: this.litCount, open: !!save.data.flags.greatDoorOpen });

    const start = save.data.position ?? { x: room.spawn.x * TILE, y: room.spawn.y * TILE };
    this.player = new Player(this, start.x, start.y);
    this.terrain.collideWith(this.player);
    this.safe = { x: start.x, y: start.y, time: 0 };
    this.rig = new CameraRig(this, this.player, bounds);
    this.eonLight = this.lighting.add({ radius: 104, power: 0.95 });
    this.eonGlow = this.add.image(0, 0, 'glow-eon').setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.glow);

    this.busy = false;          // vrai pendant une réapparition ou une cinématique
    this.reading = null;
    this.#particles();
    this.#applyQuality();
    this.#listen();

    if (!save.data.zones.includes(room.zone)) save.data.zones.push(room.zone);
    this.rig.snap();
    this.#syncCamera(this.time.now);
  }

  get litCount() { return this.room.lanterns.filter((l) => save.data.lanterns.includes(l.id)).length; }

  update(time, delta) {
    const dt = Math.min(delta / 1000, MAX_STEP);
    input.poll();
    if (input.justPressed('pause') && !this.busy) { bus.emit('pause-request'); return; }
    save.data.playTime += dt;

    const { player } = this;
    this.#checkWater();
    player.step(dt);
    if (!this.busy) {
      this.#rememberSafeGround(dt);
      this.#checkLanterns();
      this.#checkDoor();
    }
    this.#checkSteles();
    this.#checkHints();

    // Devant la Grande Porte, la caméra lève les yeux.
    this.rig.lift = this.door.isNear(player, 170) ? 58 : 0;
    this.rig.update(dt);
    this.#syncCamera(time);
  }

  #syncCamera(time) {
    const { scrollX, scrollY } = this.cameras.main;
    const { player } = this;
    this.eonLight.x = player.x;
    this.eonLight.y = player.y - 16;
    this.eonGlow.setPosition(Math.round(player.x), Math.round(player.y) - 18);
    this.dust.setPosition(scrollX, scrollY);
    this.backdrop.update(time, scrollX, scrollY);
    this.lighting.update(time, scrollX, scrollY);
    this.water.update(time);
  }

  // --- Décor -------------------------------------------------------------

  #decorate(room) {
    for (const [type, x, y, options = {}] of room.props) {
      let key = type;
      if (type === 'column' || type === 'chain') {
        const { h, broken = false } = options;
        const seed = Math.floor(x * 3);
        key = type === 'column' ? `column-${h}-${broken ? seed : 'x'}` : `chain-${h}`;
        if (!this.textures.exists(key)) {
          this.textures.addCanvas(key, type === 'column' ? column(RUINES, h, { broken, seed }) : chain(RUINES, h));
        }
      }
      const hanging = type === 'chain';
      this.add.image(Math.round(x * TILE), y * TILE + (hanging ? -2 : 1), key)
        .setOrigin(0.5, hanging ? 0 : 1)
        .setDepth(type === 'rubble' ? DEPTH.props : DEPTH.propsBack)
        .setFlipX(type !== 'column' && hash(Math.floor(x), y, 60) > 0.5);
    }

    this.beams = room.beams.map(({ x, y, strong }, i) => {
      const image = this.add.image(x * TILE - 20, y * TILE, 'beam').setOrigin(0.66, 0)
        .setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.glow - 1).setScale(strong ? 1.5 : 1, strong ? 1.4 : 1.05);
      this.tweens.add({ targets: image, alpha: { from: 1, to: 0.55 }, duration: 3200 + i * 420, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
      this.lighting.add({ x: x * TILE - 24, y: y * TILE + 60, radius: strong ? 170 : 105, power: 0.7 });
      return image;
    });

    // Quelques silhouettes noires au tout premier plan.
    for (let i = 0; i < 12; i++) {
      this.add.image(260 + i * 380 + hash(i, 0, 61) * 160, room.height * TILE * (i % 2 ? 0.86 : 0.8) + 40, `foreground-${i % 4}`)
        .setOrigin(0.5, 1).setScrollFactor(1.25, 1.1).setDepth(DEPTH.foreground).setAlpha(0.92).setScale(1.5);
    }
  }

  #particles() {
    const { width: w, height: h } = this.scale;
    const fade = { onEmit: () => 0, onUpdate: (p, k, t) => Math.sin(t * Math.PI) * 0.7 };
    this.dust = this.add.particles(0, 0, 'dot', {
      x: { min: -40, max: w + 40 }, y: { min: 0, max: h }, lifespan: 6000, frequency: 90, advance: 5000,
      speedX: { min: -6, max: 6 }, speedY: { min: -8, max: 3 }, alpha: fade, tint: [0x8fd8d0, 0xd9fff6, 0xffffff],
    }).setDepth(DEPTH.terrain - 1);
    const manual = (key, config, depth = DEPTH.fx) => this.add.particles(0, 0, key, { emitting: false, ...config }).setDepth(depth);
    this.puffs = manual('dot2', { lifespan: { min: 220, max: 480 }, speedX: { min: -34, max: 34 }, speedY: { min: -24, max: -3 }, alpha: { start: 0.55, end: 0 }, tint: [0x64919a, 0x3d6472] });
    this.drops = manual('dot2', { lifespan: { min: 350, max: 800 }, speedX: { min: -60, max: 60 }, speedY: { min: -170, max: -50 }, gravityY: 460, alpha: { start: 0.95, end: 0.1 }, tint: [0xa5dcd2, 0x4b9c9c] }, DEPTH.propsFront);
    this.sparks = manual('dot2', { lifespan: { min: 700, max: 1900 }, speed: { min: 15, max: 95 }, gravityY: -34, alpha: { start: 1, end: 0 }, tint: [0xb6f5ee, 0x4fc3d9, 0xffffff], blendMode: 'ADD' }, DEPTH.glow);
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
    if (shallow && !player.wading && player.body.velocity.y > 120) { this.drops.emitParticleAt(player.x, area.top, 16); audio.play('splash'); }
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
    const lantern = this.lanterns.find((l) => l.touches(player));
    if (!lantern) return;
    lantern.ignite();
    save.data.lanterns.push(lantern.id);
    save.data.position = { x: lantern.x, y: lantern.y };
    save.commit();
    this.sparks.emitParticleAt(lantern.x, lantern.y - 28, 40);
    audio.play('ignite');
    this.rig.shake(1.5, 0.35);
    this.door.setLit(this.litCount);
    bus.emit('lantern', { count: this.litCount, total: this.room.lanterns.length, persistent: save.persistent });
    if (this.litCount === this.room.lanterns.length) {
      this.time.delayedCall(2600, () => {
        audio.play('rumble');
        this.rig.shake(2, 1.8);
        bus.emit('message', { text: 'À l’est, quelque chose de très lourd vient d’ouvrir un œil.', seconds: 5 });
      });
    }
  }

  #checkDoor() {
    const { door, player } = this;
    if (door.state === 'closed' && this.litCount === this.room.lanterns.length && door.isNear(player, 190) && player.grounded) {
      this.rig.shake(3, 3);
      audio.play('rumble');
      this.puffs.emitParticleAt(door.x - 30, door.y - 2, 14);
      this.puffs.emitParticleAt(door.x + 30, door.y - 2, 14);
      save.data.flags.greatDoorOpen = true;
      save.commit();
      door.open();
    }
    if (door.state === 'open' && door.isNear(player, 14) && player.grounded) this.#enterDoor();
  }

  #enterDoor() {
    const { player } = this;
    this.busy = true;
    player.script = {};
    player.body.setVelocityX(0);
    save.data.flags.prologueDone = true;
    save.data.position = { x: (this.room.door.x - 6) * TILE, y: this.room.door.y * TILE };
    save.commit();
    this.tweens.add({ targets: [player, this.eonGlow], alpha: 0, duration: 1500 });
    this.time.delayedCall(700, () => audio.play('ignite'));
    this.time.delayedCall(1300, () => bus.emit('prologue-end', { playTime: save.data.playTime }));
  }

  /** Reprend l'exploration devant la porte après l'écran de fin. */
  resumeAfterEnding() {
    const { player } = this;
    player.placeAt(save.data.position.x, save.data.position.y);
    player.setAlpha(1);
    this.eonGlow.setAlpha(1);
    player.script = null;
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
