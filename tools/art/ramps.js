// Palettes, du sombre au clair. Les ombres tirent vers le violet, les lumières
// vers la crème ou l'or : c'est ce glissement de teinte qui évite l'effet « monochrome ».
const hex = (s) => s.split(' ').map((c) => parseInt(c, 16));
const r = (colors, extra) => ({ colors: hex(colors), ...extra });

/** Palette de rechange pour une matière : `ramp('0b1433 …')`. */
export const ramp = r;

export const RAMPS = {
  25: r('0b1433 0f1d44 162c58 20426c 2f5f80 478295 6faaa9 a4d3c3 d9f0d8'),      // cité lointaine, noyée de brume
  26: r('070b1e 0a1129 0e1937 142648 1d3a5a 2b5470 41758a'),                    // ruines à mi-distance
  27: r('04060f 060a18 091022 0d1930 13263f 1d3a52'),                           // ruines proches
  24: r('02040a 050a14 0a1320 13202f 1e3140'),                                   // silhouettes de premier plan
  1: r('08070f 131224 1e2239 2d3851 45576d 6b8590 a3bcb4 dfe8cf'),             // pierre de premier plan
  2: r('0a0a18 11132a 1a2140 26344f 365063 527274 83a197'),                     // pierre de fond
  3: r('0c1a20 13302f 1f4c3a 3b7044 709a4e b5c667'),                            // mousse
  4: r('110b17 27182a 4c2d31 7d4d36 b98349 e9c17a fff0b8'),                     // bronze
  5: r('0d1a28 173a44 28625f 4d9180 93c3a0'),                                    // vert-de-gris
  6: r('08080f 151624 262a3d 414b60 6f7f90 aebfc2'),                            // fer
  7: r('200818 470f27 851d35 c13a3f ec7150 ffb67c'),                            // étoffe rouge
  8: r('0a0920 15153a 232a5a 384a80 5d7dab a0c0d2'),                            // manteau d'Eon
  9: r('241d33 4f4559 8f8288 cfc2ae fdf3d6'),                                    // os, porcelaine
  10: r('2a1521 663527 b0702e edb84c ffeda3', { weight: 1.7 }),                  // or
  11: r('0c0810 20141d 3b2628 60402e 90683f c79d62'),                           // bois
  12: r('04030a 04030a'),                                                        // vide
  13: r('fff8dc fff8dc', { flat: 1, weight: 2.1, glow: true }),                    // yeux
  14: r('0b1530 14304e 1f5570 3f8d97 86cfc0'),                                  // verre froid
  15: r('2f8f95 7fe3d8 d5fff0', { weight: 1.6, glow: true }),                    // runes
  16: r('0b0813 1b1422 32242f 54403f 86695a'),                                  // cuir
  17: r('3a2433 7a5650 bd9c79 ecdcb0 fff9e0'),                                  // cire
  18: r('ff9a3d ffd36b fff6cf', { weight: 2, glow: true }),                      // flamme
  19: r('0c0b1c 191a38 2b3156 46587f 7793b0 b9d2d6'),                           // pèlerine
  20: r('2b1a2c 5d3a45 a06f63 d9a987'),                                          // peau
  21: r('1a1238 3a2468 6b46a0 b07fd0 f4c8ec', { glow: true }),                   // champignons
  22: r('3a1a20 7d3b22 cf7b2c ffc45a', {}),                                      // vitrail ambre
  23: r('2a0f2c 5c1f48 a63f63 e87f86', {}),                                      // vitrail rose
  // Lames : jumelles des matières ci-dessus à une nuance près, pour que la boutique puisse
  // les teindre sans toucher au reste d'Eon (voir src/art/dyes.js).
  // Le schiste où l'on nage, et le feu qui couve dedans : les mêmes dans toutes les régions.
  48: r('0b0912 1b1825 312d3f 4c475a 6e697c 9b97a4 cfccc8'),
  49: r('7a2618 d85a24 ffa03c ffe49a', { glow: true }),
  40: r('08080e 151623 262a3c 414b5f 6f7f8f aebfc1'),                            // acier de l'épée et des ciseaux
  41: r('2f8f94 7fe3d7 d5ffef', { weight: 1.6, glow: true }),                    // lame spectrale
  42: r('241d32 4f4558 8f8287 cfc2ad fdf3d5'),                                    // os de la lance et de la faux
  43: r('1a1237 3a2467 6b469f b07fcf f4c8eb', { glow: true }),                   // cœur de la lance
  44: r('200817 470f26 851d34 c13a3e ec714f ffb67b'),                            // fil de la faux
  45: r('110b18 27182b 4c2d32 7d4d37 b9834a e9c17b fff0b9'),                     // cloche du marteau
  46: r('16122e 3b3560 7f7aa0 c4c0d0 f0ece8 fffdf4'),                            // barbes de la plume
  47: r('1c0c24 3e173c 74295a a8456c dc7f86 ffcdb8'),                            // toile de l'ombrelle
  50: r('1e0f16 4c2824 8c5030 cc8a48 f2c67c fff0c6'),                            // bois verni de l'arc-harpe
  28: r('0a0614 1a1030 341d4a 5c3360 93536f d18e86'),                           // chair des abysses
  29: r('c1283a ff6a4d ffd9a0', { weight: 1.9, glow: true }),                    // regard hostile
  30: r('16243a 2c4a63 4f7f92 86b7b8 c9ebd9', { weight: 0.9 }),                  // voile d'esprit
};
