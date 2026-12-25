// Les ennemis de Là-haut (acte III) et de la chanson entière (acte IV). Mêmes règles que
// data/foes.js. `blow` avec `box` : la lame peut le parer ; `crushing` : trop lourd pour ça.
export const SAGA_FOES = {
  // --- La Fosse 13 --------------------------------------------------------------------
  berline: {
    name: 'Berline folle', purse: 46, body: [50, 36], hp: 150, touch: 12, poise: 8, armor: true, steady: 1.5, worn: [0.55, 0.25], daze: 'daze',
    walk: 54, sight: 250, reach: 62, charge: { ready: 0.55, speed: 330, damage: 24, time: 1.7 },
    bite: { anim: 'bite', damage: 22, box: [0, 58, 44, 4], hit: [0.2, 0.6], ready: 0.42, lunge: 120, sound: 'morsure' },
    rest: 0.9, motes: 5, ichor: [0xffb060, 0x2a303c, 0xc8d0d4], hurtSound: 'hit-fer', deathSound: 'chevalier-mort',
  },
  escarbille: {
    name: 'Escarbille', purse: 18, body: [22, 20], hp: 46, touch: 11, poise: 1, armor: false, steady: 0.4, worn: [0.6, 0.3], floats: true, glows: true,
    sight: 240, leash: 260, drift: 92, dive: { ready: 0.42, speed: 340, time: 0.62, damage: 18 }, spit: { speed: 170, damage: 12 },
    rest: 0.9, motes: 2, ichor: [0xffd070, 0xf07030, 0x2a2028], hurtSound: 'hit', deathSound: 'mouche-mort',
  },
  // --- La Mer Noire -------------------------------------------------------------------
  squale: {
    name: 'Squale des schistes', purse: 60, body: [54, 24], hp: 150, touch: 14, poise: 6, armor: true, steady: 2, worn: [0.55, 0.25], daze: 'beached',
    swim: 118, hunt: 196, sight: 300, leap: { ready: 0.55, rise: 430, damage: 25 }, gore: { ready: 0.4, speed: 320, time: 0.6, damage: 22 },
    rest: 1.1, motes: 6, ichor: [0x9fb0c4, 0x2a3444, 0xffb060], hurtSound: 'hit-pierre', deathSound: 'fouisseur-mort',
  },
  cribleur: {
    name: 'Cribleur', purse: 70, body: [36, 62], hp: 215, touch: 0, poise: 10, armor: true, steady: 1.2, worn: [0.55, 0.25], elite: true,
    walk: 46, sight: 270, reach: 78, tooClose: 60,
    toss: { ready: 0.5, count: 3, speed: 210, damage: 15 },
    slam: { anim: 'slam', damage: 26, box: [0, 78, 66, 2], hit: [0.26, 0.6], ready: 0.5, lunge: 90, sound: 'espadon' }, wave: { speed: 230, reach: 210, damage: 14, tint: 0x9fb0c4 },
    rest: 0.8, motes: 7, ichor: [0xc8a478, 0x3a4250, 0xffffff], hurtSound: 'hit-bois', deathSound: 'veilleur-mort',
  },
  // --- Les Corons ---------------------------------------------------------------------
  huissier: {
    name: 'Huissier', purse: 78, body: [26, 82], hp: 225, touch: 0, poise: 9, armor: true, steady: 1, worn: [0.55, 0.25], elite: true,
    walk: 60, sight: 280, reach: 104, tooClose: 52,
    thrust: { anim: 'thrust', damage: 25, box: [0, 108, 56, 20], hit: [0.16, 0.62], ready: 0.46, lunge: 220, sound: 'lame' },
    stamp: { ready: 0.55, damage: 17 }, notice: { ready: 0.4, count: 2, speed: 150, damage: 14 },
    rest: 0.7, motes: 7, ichor: [0xf4f0e4, 0xb0303c, 0x1c1a28], hurtSound: 'hit', deathSound: 'pantin-mort',
  },
  corneille: {
    name: 'Corneille à grelots', purse: 24, body: [28, 22], hp: 62, touch: 0, poise: 2, armor: false, steady: 0.5, worn: [0.6, 0.3], floats: true,
    sight: 270, leash: 340, drift: 120, flee: 230, above: 78, dive: { ready: 0.4, speed: 330, time: 0.7, damage: 13 }, theft: [12, 60],
    rest: 1, motes: 3, ichor: [0x6a7a9c, 0x1c2234, 0xffd880], hurtSound: 'hit', deathSound: 'milan-mort',
  },
  // --- Le Clocher ---------------------------------------------------------------------
  martelet: {
    name: 'Martelet', purse: 40, body: [28, 42], hp: 128, touch: 9, poise: 5, armor: true, steady: 0.8, worn: [0.55, 0.25],
    sight: 260, beat: 1, hop: 118, spring: 235, reach: 58,
    hit: { anim: 'hit', damage: 24, box: [4, 56, 60, 2], hit: [0.2, 0.62], ready: 0.34, lunge: 90, sound: 'swing-epee' }, wave: { speed: 250, reach: 170, damage: 13, tint: 0xffe0a8 },
    rest: 0.4, motes: 4, ichor: [0xffd890, 0x8a5a30, 0xffffff], hurtSound: 'hit-fer', deathSound: 'remontoir-mort',
  },
  gargouille: {
    name: 'Gargouille', purse: 64, body: [34, 40], hp: 170, touch: 10, poise: 6, armor: true, steady: 1.1, worn: [0.55, 0.25], elite: true, floats: true,
    sight: 300, wakes: 110, drift: 110, above: 92, leash: 360, dive: { ready: 0.45, speed: 380, time: 0.75, damage: 25 }, spit: { ready: 0.4, count: 3, speed: 215, damage: 15 }, perch: 6,
    rest: 0.8, motes: 6, ichor: [0xa0a8b4, 0x4a5262, 0xe8f0f4], hurtSound: 'hit-pierre', deathSound: 'veilleur-mort',
  },
  // --- Le Quartier Muré ---------------------------------------------------------------
  meche: {
    name: 'Mèche courte', purse: 26, body: [15, 34], hp: 54, touch: 0, poise: 2, armor: false, steady: 0.6, worn: [0.6, 0.3], glows: true,
    walk: 46, sight: 260, run: 196, fuse: 3.4, ready: 0.5, reach: 26, blast: { radius: 74, damage: 30 }, head: { box: [0, 26, 40, 2], damage: 0 },
    rest: 0.3, motes: 3, ichor: [0xffe49a, 0xf08030, 0xfffdf0], hurtSound: 'hit', deathSound: 'mouche-mort',
  },
  estoupee: {
    name: 'Estoupée', purse: 74, body: [38, 38], hp: 260, touch: 0, poise: 12, armor: true, steady: 1.2, worn: [0.55, 0.25], elite: true,
    walk: 38, sight: 230, reach: 60, soft: 0.45, burns: 2.6,
    engulf: { anim: 'engulf', damage: 24, box: [0, 62, 48, 4], hit: [0.2, 0.62], ready: 0.6, lunge: 250, drag: 3.4, sound: 'souffle' }, smother: 34,
    rest: 0.8, motes: 7, ichor: [0xc0c0a4, 0x6a2a30, 0x2c3c44], hurtSound: 'hit', deathSound: 'reine-mort',
  },
  // --- L'Envers -----------------------------------------------------------------------
  index: {
    name: 'Index', purse: 44, body: [32, 20], hp: 108, touch: 11, poise: 3, armor: false, steady: 0.7, worn: [0.6, 0.3], glows: true,
    walk: 88, sight: 260, reach: 56, leap: { ready: 0.42, speed: 300, damage: 22 },
    poke: { anim: 'poke', damage: 22, box: [0, 52, 26, 6], hit: [0.2, 0.7], ready: 0.32, lunge: 240, sound: 'swing-lance' },
    rest: 0.7, motes: 4, ichor: [0xa89cdc, 0x27225a, 0xffffff], hurtSound: 'hit', deathSound: 'ombre-mort',
  },
  chute: {
    name: 'Celui qui tombe', purse: 38, body: [20, 44], hp: 96, touch: 12, poise: 2, armor: false, steady: 0.6, worn: [0.6, 0.3], floats: true, glows: true,
    sight: 330, fall: 74, plunge: 390, span: 260, leash: 90, ready: 0.45, damage: 24,
    rest: 0.8, motes: 4, ichor: [0xc4c0d8, 0x5a5488, 0xffffff], hurtSound: 'hit', deathSound: 'errant-mort',
  },
};
