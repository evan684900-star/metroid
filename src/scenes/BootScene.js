import { gravestone, groundShade, verminKey, verminSheet, verminSize, VERMIN_NAMES } from '../art/details.js';
import { EON, SPRITES, FOE_SHEETS, ON_DEMAND, PROPS_FILE, HOME_BACKDROPS, sliceProps, ivy, pin } from '../art/kit.js';
import { animate } from '../art/roomset.js';
import { SPRITE_OVERRIDES } from '../art/overrides.js';
import * as fx from '../art/fx.js';
import * as hours from '../art/fx-heures.js';
import * as saga from '../art/fx-saga.js';
import { BELL_SIZES, SHAPE_NAMES, bellSheet, bundle, parcel, trinket, airBlade } from '../art/trinkets.js';
import { ARMORY } from '../art/armory.js';
import { canvas } from '../art/pixels.js';
import { loadMagic, HANDY, spellOf } from '../art/magie.js';
import { ROOMS } from '../data/rooms/index.js';
import { bus } from '../core/bus.js';
import { recall } from '../core/pace.js';
import { soften } from '../core/viewport.js';

/** Charge ce qui sert partout (Eon, le décor, les effets), puis prévient l'interface. Les salles se chargent en y entrant. */
export class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }

  preload() {
    this.load.on('loaderror', (file) => console.warn(`Image introuvable : ${file.src}`));
    this.load.on('progress', (ratio) => bus.emit('loading', ratio * 0.8));
    for (const [key, { file, frame }] of Object.entries(SPRITE_OVERRIDES)) {
      if (frame) this.load.spritesheet(key, file, { frameWidth: frame[0], frameHeight: frame[1] });
      else this.load.image(key, file);
    }
    this.load.image('sheet-props', PROPS_FILE);
    for (const [key, { file, sheet }] of Object.entries(SPRITES)) {
      if (!SPRITE_OVERRIDES[key] && !FOE_SHEETS[key] && !ON_DEMAND.test(key)) this.load.spritesheet(key, file, { frameWidth: sheet.width, frameHeight: sheet.height });
    }
    for (const key of HOME_BACKDROPS) if (!SPRITE_OVERRIDES[key]) this.load.image(key, `assets/art/${key}.png`);
  }

  create() {
    const add = (key, source, frame) => {
      if (this.textures.exists(key)) return;
      if (frame) this.textures.addSpriteSheet(key, source, { frameWidth: frame[0], frameHeight: frame[1] });
      else this.textures.addCanvas(key, source);
    };
    for (const [key, source] of sliceProps(this.textures.get('sheet-props').getSourceImage())) add(key, source);
    for (const room of Object.values(ROOMS)) for (let i = 0; i < 5; i++) add(`ivy-${room.id}-${i}`, ivy(i + 1, room.theme?.leaf));
    add('ghost', fx.ghostSheet(this.textures.get('eon').getSourceImage(), EON.height), [EON.width, EON.height]);
    pin(this.textures, 'ghost', EON);
    add('collision-tiles', canvas(48, 16));
    add('flame', fx.flameSheet(), [fx.FLAME.width, fx.FLAME.height]);
    add('bird', fx.birdSheet(), [9, 8]);
    add('moth', fx.mothSheet(), [3, 3]);
    add('fog', fx.fog(0x5f93a8));
    add('mist', fx.fog(0xffffff));               // brume à teinter selon la région
    add('beam', fx.beam());
    add('water', fx.water(false));
    add('glint', fx.water(true));
    add('light', fx.radial(256, 0xffffff, [[0, 1], [0.35, 0.85], [0.7, 0.3], [1, 0]]));
    add('glow-warm', fx.radial(220, 0xff9a3d, [[0, 0.62], [0.1, 0.36], [0.4, 0.12], [1, 0]]));
    add('glow-eon', fx.radial(110, 0xffd9a0, [[0, 0.2], [0.4, 0.07], [1, 0]]));
    add('glow-cold', fx.radial(120, 0x7fe3d8, [[0, 0.4], [0.3, 0.13], [1, 0]]));
    add('glow-rift', fx.radial(120, 0xa070f0, [[0, 0.5], [0.3, 0.16], [1, 0]]));
    add('glow-rune', fx.radial(38, 0xffc45a, [[0, 1], [0.2, 0.9], [0.36, 0.4], [1, 0]]));
    add('glow-menace', fx.radial(46, 0xff4a4a, [[0, 1], [0.16, 0.8], [0.34, 0.3], [1, 0]]));
    add('glow-gate', fx.radial(240, 0xffe2b0, [[0, 0.95], [0.3, 0.6], [0.7, 0.14], [1, 0]]));
    add('dot', fx.dot(1));
    add('dot2', fx.dot(2));
    add('ombre-au-sol', groundShade());
    add('tombe', gravestone());
    for (const name of VERMIN_NAMES) add(verminKey(name), verminSheet(name), [verminSize(name).frameWidth, verminSize(name).frameHeight]);
    add('gleam', fx.gleam());
    add('impact', fx.impactSheet(), [fx.IMPACT.size, fx.IMPACT.size]);
    add('gash', fx.gashSheet(), [fx.GASH.width, fx.GASH.height]);
    add('wave', fx.waveSheet(), [fx.WAVE.width, fx.WAVE.height]);
    add('rift', fx.riftSheet(), [fx.RIFT.width, fx.RIFT.height]);
    for (const [key, colors] of Object.entries(fx.ORB_COLORS)) add(key, fx.orbSheet(colors), [fx.ORB.size, fx.ORB.size]);
    add('tremor', fx.tremorSheet(), [fx.TREMOR.width, fx.TREMOR.height]);
    add('halo', fx.haloSheet(), [fx.HALO.size, fx.HALO.size]);
    add('racine', fx.rootSheet([0x8a9a5a, 0x4f5f3c, 0x2c3a30, 0x101a1a], true), [fx.ROOT.width, fx.ROOT.height]);
    add('os-dresse', fx.rootSheet([0xf6e6cc, 0xc9a994, 0x8a5a5e, 0x32101e], false), [fx.ROOT.width, fx.ROOT.height]);
    add('ray', fx.ray());
    add('air', fx.airSheet(), [fx.AIR.size, fx.AIR.size]);
    add('encre', fx.inkEdge());
    add('caillou', fx.pebble());
    add('drap', hours.sheetSheet(), [hours.SHEET.width, hours.SHEET.height]);
    add('roue-folle', hours.cogSheet(), [hours.COG.size, hours.COG.size]);
    add('mousse', hours.foamSheet(), [hours.COLUMN.width, hours.COLUMN.height]);
    add('flambee', hours.blazeSheet(), [hours.COLUMN.width, hours.COLUMN.height]);
    for (const [key, source] of Object.entries({ aiguille: hours.handImage, epingle: hours.pinImage, pince: hours.pegImage, ruban: hours.ribbonImage, larme: hours.tearImage, confetti: hours.scrapsImage })) add(key, source());
    add('canari', saga.canarySheet(), saga.CANARY);
    add('note-0', saga.noteImage(true));
    add('note-1', saga.noteImage(false));
    add('escarbille-vive', saga.emberSheet(), saga.EMBER);
    add('feuillet', saga.ledgerSheet(), saga.LEDGER);
    add('onde-bronze', saga.knellSheet(), saga.KNELL);
    add('souffle-bleu', saga.firedampSheet(), saga.FIREDAMP);
    add('silence-noir', saga.hushSheet(), saga.HUSH);
    for (const [key, source] of Object.entries({ schiste: saga.shaleImage, tampon: saga.stampImage, 'plume-noire': saga.quillImage, 'plume-blanche': saga.downImage, encrier: saga.inkImage, pli: saga.letterImage })) add(key, source());
    add('veil', fx.veil());
    add('pluie', fx.rain());
    add('piston', fx.piston());
    add('mote-echo', fx.mote([0xffffff, 0xaef5e6, 0x4fd0c8, 0x1f7d92]));
    add('mote-vie', fx.mote([0xffffff, 0xffc9b0, 0xec5a50, 0x851d35]));
    for (const [kind, size] of Object.entries(BELL_SIZES)) add(`grelot-${kind}`, bellSheet(kind), size);
    add('baluchon', bundle());
    add('paquet', parcel());
    add('lame-air', airBlade());
    for (const [key, [draw, size]] of Object.entries(ARMORY)) add(key, draw(), size);
    for (const shape of SHAPE_NAMES) add(`sillage-${shape}`, trinket(shape));
    soften(this, [...HOME_BACKDROPS, 'fog', 'mist', 'water', 'glint', 'veil', 'pluie']);
    this.#animations();
    // Les sorts arrivent quand ils veulent : le jeu n'attend pas après eux pour ouvrir.
    const { textures, anims } = this;
    loadMagic().then(() => { for (const [name, tint] of HANDY) spellOf({ textures, anims }, name, tint); });
    recall(this.renderer);
    bus.emit('loading', 1);
    bus.emit('ready');
  }

  #animations() {
    const make = (key, sheet, start, end, frameRate, repeat = -1) =>
      this.anims.create({ key, frameRate, repeat, frames: this.anims.generateFrameNumbers(sheet, { start, end }) });
    animate(this, 'eon');                        // ses planches armées suivent les mêmes numéros d'images, voir Player.js
    animate(this, 'familiers');
    for (const kind of Object.keys(BELL_SIZES)) make(`grelot-${kind}`, `grelot-${kind}`, 0, 3, 11);
    for (const [name, a] of Object.entries(EON.anims)) make(`ghost-${name}`, 'ghost', a.start, a.start + a.count - 1, a.fps, a.loop || name === 'gaze' ? -1 : 0);
    make('flame-burn', 'flame', 0, fx.FLAME.frames - 1, 14);
    make('bird-fly', 'bird', 2, 3, 11);
    make('moth-fly', 'moth', 0, 1, 16);
    make('impact', 'impact', 0, fx.IMPACT.frames - 1, 26, 0);
    make('gash', 'gash', 0, fx.GASH.frames - 1, 26, 0);
    make('wave', 'wave', 0, fx.WAVE.frames - 1, 16);
    make('rift', 'rift', 0, fx.RIFT.frames - 1, 17, 0);
    for (const key of Object.keys(fx.ORB_COLORS)) make(key, key, 0, fx.ORB.frames - 1, 12);
    make('tremor', 'tremor', 0, fx.TREMOR.frames - 1, 14);
    for (const key of ['racine', 'os-dresse', 'mousse', 'flambee']) make(key, key, 0, fx.ROOT.frames - 1, 26, 0);
    make('drap', 'drap', 0, hours.SHEET.frames - 1, 13);
    for (const [key, n, fps] of [['escarbille-vive', 4, 12], ['feuillet', 4, 10], ['onde-bronze', 4, 14], ['souffle-bleu', 6, 13], ['silence-noir', 4, 8]]) make(key, key, 0, n - 1, fps);
  }
}
