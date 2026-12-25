// L'air de chaque région : ce qui flotte, tombe ou s'élève quand rien d'autre ne bouge.
// `plane` : 1 = avec le décor, moins = loin derrière, plus = tout près de l'œil.
// `fall` et `drift` : vitesse en pixels par seconde (négatif : monte, va à gauche).
// `many` : nombre pour un écran de référence. `glow` : lumière propre, visible dans le noir.
const HAZE = (tint, alpha = 0.13) => ({ look: 'flou', plane: 1.45, many: 7, fall: -3, drift: 6, sway: 14, tint: [tint], alpha });
const DUST = (tint, more = {}) => ({ look: 'grain', plane: 1, many: 46, fall: -3, drift: 4, sway: 7, tint, alpha: 0.75, ...more });

export const WEATHER = {
  // Poussière d'un royaume où plus personne ne passe.
  seuil: [
    { look: 'grain', plane: 0.6, many: 22, fall: -2, drift: 2, sway: 5, tint: [0x8fb8c8, 0x5f93a8], alpha: 0.4 },
    DUST([0x8fb8c8, 0xf4e6c4, 0xffffff]),
    HAZE(0x9fd0d8),
  ],
  // La vigne rousse perd ses dernières feuilles.
  reliquaire: [
    DUST([0xe8b86c, 0xf4e6c4, 0xbd764c], { many: 28 }),
    { look: 'feuille', plane: 1, many: 13, fall: 17, drift: -9, sway: 13, tint: [0x8a4440, 0xbd764c, 0xe8b86c], alpha: 1, spin: 5 },
    HAZE(0xe0a080, 0.11),
  ],
  // Les spores s'allument et s'éteignent comme si elles se répondaient.
  foret: [
    { look: 'spore', plane: 0.65, many: 24, fall: -4, drift: 3, sway: 9, tint: [0x2f8f5e, 0x74c46c], alpha: 0.6 },
    { look: 'spore', plane: 1, many: 34, fall: -7, drift: 5, sway: 12, tint: [0x74c46c, 0xd6f29a, 0x7fe0b4], alpha: 0.95, glow: true, pulse: 0.7 },
    { look: 'feuille', plane: 1, many: 11, fall: 19, drift: 8, sway: 15, tint: [0x2f8f5e, 0x74c46c, 0x5f7755], alpha: 1, spin: 6 },
    HAZE(0x7fe0b4),
  ],
  // Le plafond n'a jamais fini de tomber ; le quartz en poudre accroche la lumière.
  mines: [
    DUST([0xc09c66, 0x91704a, 0xefd49a], { fall: 10, many: 40 }),
    { look: 'eclat', plane: 1, many: 18, fall: 5, drift: 2, sway: 4, tint: [0x6fd6d2, 0xd8fff0], alpha: 0.9, glow: true, pulse: 1.6, spin: 5 },
    HAZE(0xc08a58),
  ],
  // Il neige de la cendre sur les bancs vides.
  cathedrale: [
    { look: 'cendre', plane: 0.6, many: 40, fall: 9, drift: -4, sway: 7, tint: [0x5b6379, 0x3c4258], alpha: 0.7, spin: 2 },
    { look: 'cendre', plane: 1, many: 60, fall: 16, drift: -7, sway: 11, tint: [0x8c95a6, 0xd3d8dc, 0x5b6379], alpha: 0.9, spin: 3 },
    { look: 'spore', plane: 1, many: 9, fall: -11, drift: 5, sway: 9, tint: [0xcf4a42, 0xff9d72], alpha: 0.9, glow: true, pulse: 1.1 },
    HAZE(0x8a90b0, 0.1),
  ],
  // Des lueurs quittent l'eau, sans se presser.
  lac: [
    { look: 'spore', plane: 0.6, many: 24, fall: -5, drift: 2, sway: 8, tint: [0x688fae, 0x8a4fa4], alpha: 0.55 },
    { look: 'spore', plane: 1, many: 32, fall: -10, drift: -3, sway: 14, tint: [0x9fc4ff, 0xe6f6ea, 0xcc82c4], alpha: 0.95, glow: true, pulse: 0.5 },
    DUST([0xa5c7d2, 0xe6f6ea], { many: 20 }),
    HAZE(0x9fc4ff),
  ],
  // L'or des plafonds s'écaille.
  royaume: [
    DUST([0xf8ecc4, 0xcdb893, 0xffffff], { many: 26 }),
    { look: 'eclat', plane: 1, many: 40, fall: 13, drift: 5, sway: 9, tint: [0xedbc50, 0xfff2b8, 0xb87c2c], alpha: 1, spin: 7 },
    HAZE(0xe0c898),
  ],
  // Tout monte vers ce qui bat.
  coeur: [
    { look: 'cendre', plane: 0.65, many: 26, fall: 8, drift: 4, sway: 9, tint: [0x541a2a, 0x7e2c36], alpha: 0.8, spin: 2 },
    { look: 'braise', plane: 1, many: 48, fall: -36, drift: 9, sway: 13, tint: [0xffe08a, 0xf08a34, 0xc04a1c], alpha: 1, glow: true, pulse: 2.2 },
    HAZE(0xff7a5a),
  ],
};
