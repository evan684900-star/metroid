// Ce qui se casse d'un coup de lame. `w`, `h` : la place qu'il prend ; `dust` : ses miettes.
export const WARES = {
  urns: { w: 44, h: 26, sound: 'jarre', dust: [0xcf8f58, 0x8a4a34, 0x2f8a7a] },
  tonneaux: { w: 42, h: 40, sound: 'tonneau', dust: [0xb07a40, 0x6a4028, 0x5a6a8a] },
  'caisse-horloges': { w: 38, h: 28, sound: 'tonneau', dust: [0xb07a40, 0xe0b050, 0xf0ecf8] },
};

/** Ce qu'on trouve à casser dans chaque paysage, du plus courant au plus rare. */
const STOCK = {
  rouage: ['caisse-horloges', 'tonneaux', 'urns'], ville: ['tonneaux', 'urns'], theatre: ['urns', 'tonneaux'], vents: ['urns', 'tonneaux'], mines: ['urns', 'tonneaux'],
  fosse: ['tonneaux', 'urns'], mer: ['tonneaux', 'urns'], corons: ['tonneaux', 'urns'], jadis: ['tonneaux', 'urns'], mure: ['tonneaux', 'urns'], clocher: ['urns', 'tonneaux'],
};
export const stockOf = (scenery) => STOCK[scenery] ?? ['urns'];
