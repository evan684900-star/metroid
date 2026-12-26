// Les ennemis. `sight` : distance à laquelle ils te remarquent. `poise` :
// équilibre ; à zéro, l'ennemi chancelle et tout coup est critique. `worn` : parts
// de vie sous lesquelles il est blessé, puis à bout. `glows` : il perd de la lumière
// au lieu de saigner. `purse` : grelots qu'il portait sur lui. `floats` : la pesanteur l'ignore. `daze` : sa pose quand il est sonné.
//
// Une attaque : `anim` ; `box` : zone touchée [arrière, avant, haut, bas] depuis ses
// pieds ; `hit` : moment où elle touche (0 à 1) ; `lunge` : élan ; `ready` : préavis.
import { BOSS_STATS } from './bosses.js';
import { TREIZE_FOES } from './treize/foes.js';
import { SAGA_FOES } from './saga/foes.js';
import { WATCHERS } from './guet.js';

export const FOES = {
  rampant: {
    name: 'Rampant des sols', purse: 13, body: [30, 18], hp: 42, touch: 9, poise: 1, armor: false, steady: 0.35, worn: [0.6, 0.3],
    walk: 34, chase: 96, sight: 190, reach: 92,
    leap: { x: 245, y: 190, damage: 15 }, rest: 0.55, again: 0.35,
    motes: 2, ichor: [0x6a3b7a, 0x2c1b3e, 0xd05a6a], hurtSound: 'hit', deathSound: 'rampant-mort',
  },
  errant: {
    name: 'Esprit errant', purse: 13, body: [22, 38], hp: 26, touch: 7, poise: 1, armor: false, steady: 0.3, worn: [0.6, 0.3], glows: true,
    drift: 58, sight: 230, near: 96, far: 150, leash: 260,
    orb: { speed: 135, damage: 13, spread: 0.3 }, rest: 1.25,
    motes: 3, ichor: [0x9fe8dc, 0x3b8191, 0xf0f6e0], hurtSound: 'hit', deathSound: 'errant-mort',
  },
  chevalier: {
    name: 'Chevalier corrompu', purse: 72, body: [24, 46], hp: 190, touch: 0, poise: 8, armor: true, steady: 1.05, worn: [0.5, 0.2], glows: true,
    walk: 40, chase: 78, sight: 240, reach: 62, elite: true,
    chop: { damage: 24, box: [4, 74, 76, 0], hit: [0.18, 0.55], lunge: 170 },
    sweep: { damage: 19, box: [40, 78, 44, 0], hit: [0.2, 0.62], lunge: 120 },
    rest: 0.45,                     // blessé, il enchaîne ses coups
    motes: 7, ichor: [0xffc45a, 0xef7d31, 0xfff4c8], hurtSound: 'hit-fer', deathSound: 'chevalier-mort',
  },

  // --- Bêtes souterraines -------------------------------------------------------------
  brame: {
    name: 'Brame', purse: 56, body: [40, 44], hp: 130, touch: 10, poise: 9, armor: true, steady: 1.2, worn: [0.55, 0.25], elite: true,
    walk: 30, sight: 230, speed: 305, brake: 150, ready: 0.62, power: 24,
    kick: { anim: 'kick', damage: 20, box: [58, 4, 46, 4], hit: [0.4, 0.75] },
    rest: 0.6, motes: 6, ichor: [0x7fae6a, 0x2f4a3a, 0xd8f0b0], hurtSound: 'hit', deathSound: 'brame-mort',
  },
  fouisseur: {
    name: 'Fouisseur', purse: 22, body: [30, 48], hp: 62, touch: 10, poise: 3, armor: true, steady: 0.7, worn: [0.6, 0.3], anchored: true,
    dig: 128, sight: 220, ready: 0.46,
    bite: { anim: 'bite', damage: 19, box: [20, 20, 66, 0], hit: [0.12, 0.5] },
    spit: { speed: 190, damage: 12 },
    rest: 0.7, motes: 3, ichor: [0xb06a4a, 0x5a2f2a, 0xf0b070], hurtSound: 'hit', deathSound: 'fouisseur-mort',
  },

  // --- Gardiens anciens ----------------------------------------------------------------
  veilleur: {
    name: 'Veilleur de pierre', purse: 96, body: [44, 74], hp: 240, touch: 0, poise: 13, armor: true, steady: 1.5, worn: [0.5, 0.2], glows: true, elite: true, anchored: true,
    walk: 34, sight: 250, wakes: 104,
    slam: { anim: 'slam', damage: 26, box: [16, 74, 92, 0], hit: [0.2, 0.55], ready: 0.62 },
    gaze: { aim: 0.75, lock: 0.24, fire: 0.5, sweep: 0.35, damage: 18 },
    rest: 0.75, motes: 9, ichor: [0xffc45a, 0x8a94a8, 0xfff4c8], hurtSound: 'hit-fer', deathSound: 'veilleur-mort',
  },

  // --- Esprits errants -----------------------------------------------------------------
  choriste: {
    name: 'Choriste sans bouche', purse: 22, body: [26, 50], hp: 54, touch: 7, poise: 2, armor: false, steady: 0.5, worn: [0.6, 0.3], glows: true,
    walk: 38, sight: 230, near: 52, far: 140, ready: 0.55,
    ring: { speed: 128, reach: 150, damage: 14, tint: 0xbcd8ff },
    rest: 1.2, motes: 3, ichor: [0xbcd8ff, 0x3a4a7a, 0xffffff], hurtSound: 'hit', deathSound: 'choriste-mort',
  },

  // --- Créatures abyssales --------------------------------------------------------------
  phalene: {
    name: 'Phalène des soupirs', purse: 10, body: [24, 18], hp: 20, touch: 8, poise: 1, armor: false, steady: 0.3, worn: [0.6, 0.3], glows: true, floats: true,
    drift: 74, sight: 210, above: 74, leash: 300, ready: 0.4, dive: { speed: 330, time: 0.62, damage: 13 },
    rest: 0.9, motes: 2, ichor: [0xd5ffb0, 0x5a9a6a, 0xffffff], hurtSound: 'hit', deathSound: 'phalene-mort',
  },
  noye: {
    name: 'Noyé', purse: 22, body: [26, 44], hp: 70, touch: 0, poise: 3, armor: false, steady: 0.5, worn: [0.6, 0.3],
    walk: 46, sight: 200, rises: 78, reach: 48,
    grab: { anim: 'grab', damage: 17, drain: 18, box: [0, 46, 44, 4], hit: [0.25, 0.65], lunge: 190, ready: 0.42 },
    rest: 0.7, motes: 3, ichor: [0x6fb6c0, 0x1f4a5c, 0xc8f0e8], hurtSound: 'hit', deathSound: 'noye-mort',
  },
  meduse: {
    name: 'Méduse des vœux', purse: 22, body: [32, 30], hp: 48, touch: 9, poise: 2, armor: false, steady: 0.5, worn: [0.6, 0.3], glows: true, floats: true,
    drift: 46, sight: 220, above: 62, leash: 260, ready: 0.5,
    shock: { time: 0.7, damage: 17, box: [24, 24, 34, -34] }, sparks: { count: 6, speed: 105, damage: 11 },
    rest: 1, motes: 3, ichor: [0xf0a0ff, 0x4f8af0, 0xffffff], hurtSound: 'hit', deathSound: 'meduse-mort',
  },
  reflet: {
    name: 'Reflet', purse: 32, body: [14, 28], hp: 58, touch: 12, poise: 99, armor: true, steady: 0.2, worn: [0.5, 0.2], glows: true, skin: 'eon', floats: true, anchored: true,
    sight: 210, delay: 0.95, leash: 420, slash: 15,
    motes: 4, ichor: [0x7fe3d8, 0x160b34, 0xffffff], hurtSound: 'hit', deathSound: 'errant-mort',
  },

  // --- Chevaliers corrompus ---------------------------------------------------------------
  duelliste: {
    name: 'Duelliste de la garde', purse: 80, body: [22, 46], hp: 165, touch: 0, poise: 7, armor: true, steady: 1, worn: [0.5, 0.2], glows: true, elite: true,
    walk: 66, sight: 240, measure: 84, tooClose: 34,
    lunge: { anim: 'lunge', damage: 21, box: [0, 74, 36, 12], hit: [0.12, 0.7], lunge: 340, ready: 0.36, sound: 'lame' },
    riposte: { anim: 'riposte', damage: 24, box: [0, 76, 40, 10], hit: [0.25, 0.8], lunge: 260, sound: 'lame' },
    guard: 0.75, rest: 0.5, motes: 7, ichor: [0xffd9a0, 0xc13a3f, 0xfff4c8], hurtSound: 'hit-fer', deathSound: 'chevalier-mort',
  },

  // Le partenaire du petit entraînement (systems/Lessons.js) : rien ne l'abat, il ne blesse personne.
  souvenir: {
    name: 'Un souvenir de tes mains', skin: 'ghost', purse: 0, body: [18, 38], hp: 9999, touch: 0, poise: 999, armor: true, steady: 0.3, worn: [0.6, 0.3],
    walk: 60, sight: 0, rest: 1, motes: 0, ichor: [0xffd890, 0xfff4c8, 0xffffff], hurtSound: 'hit', deathSound: 'whisper',
  },
  ...TREIZE_FOES,
  ...SAGA_FOES,
  ...WATCHERS,
  ...BOSS_STATS,
};
