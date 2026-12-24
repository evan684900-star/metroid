// Les ennemis. `sight` : distance à laquelle ils te remarquent. `poise` :
// équilibre ; à zéro, l'ennemi chancelle et tout coup est critique. `worn` : parts
// de vie sous lesquelles il est blessé, puis à bout. `glows` : il perd de la lumière
// au lieu de saigner.
export const FOES = {
  rampant: {
    name: 'Rampant des sols', body: [30, 18], hp: 42, touch: 9, poise: 1, armor: false, steady: 0.35, worn: [0.6, 0.3],
    walk: 34, chase: 96, sight: 190, reach: 92,
    leap: { x: 245, y: 190, damage: 15 }, rest: 0.55, again: 0.35,
    motes: 2, ichor: [0x6a3b7a, 0x2c1b3e, 0xd05a6a], hurtSound: 'hit', deathSound: 'rampant-mort',
  },
  errant: {
    name: 'Esprit errant', body: [22, 38], hp: 26, touch: 7, poise: 1, armor: false, steady: 0.3, worn: [0.6, 0.3], glows: true,
    drift: 58, sight: 230, near: 96, far: 150, leash: 260,
    orb: { speed: 135, damage: 13, spread: 0.3 }, rest: 1.25,
    motes: 3, ichor: [0x9fe8dc, 0x3b8191, 0xf0f6e0], hurtSound: 'hit', deathSound: 'errant-mort',
  },
  chevalier: {
    name: 'Chevalier corrompu', body: [24, 46], hp: 190, touch: 0, poise: 8, armor: true, steady: 1.05, worn: [0.5, 0.2], glows: true,
    walk: 40, chase: 78, sight: 240, reach: 62, elite: true,
    chop: { damage: 24, box: [4, 74, 76, 0], hit: [0.18, 0.55], lunge: 170 },
    sweep: { damage: 19, box: [40, 78, 44, 0], hit: [0.2, 0.62], lunge: 120 },
    rest: 0.45,                     // blessé, il enchaîne ses coups
    motes: 7, ichor: [0xffc45a, 0xef7d31, 0xfff4c8], hurtSound: 'hit-fer', deathSound: 'chevalier-mort',
  },
};
