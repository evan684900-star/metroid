// « La Chambre » : ce qu'il y avait derrière le mur où Eon s'est réveillé.
// On y va vers l'ouest. Un couloir qui demande tout, puis celui qui garde la porte, puis un lit.
export const chambre = {
  id: 'chambre', zone: 'chambre',
  title: 'La Chambre', subtitle: 'Derrière le mur du premier jour',
  music: 'chambre', scenery: 'chambre',
  width: 176, height: 62,
  map: { x: -190, y: 100 },
  spawn: { x: 170, y: 46 },
  air: { wind: 0.4, drips: 0 },

  theme: {
    style: 'taille',
    terrain: { 1: '0e0a12 1f1826 352a3c 524256 78627a a48aa0 d2b8c0 fbeee0', 3: '1e1408 3a2a10 5e481a 947228 d2a840 ffe890' },
    wall: { 2: '0b0810 171220 251d32 382c48 4f4060 6d5a7a 90789a', 3: '181008 2e200c 4c3814 785a20 ac8434 e4c060' },
    leaf: ['#1e1408', '#3a2a10', '#5e481a', '#947228', '#d2a840', '#ffe890'],
    backdrop: 0xffffff, props: 0xfff4e0, veil: 0x120a18, dark: 0.4, fog: 0xffe0a0,
  },

  terrain: [
    ['carve', 162, 36, 14, 10],
    // Le puits d'air
    ['carve', 146, 14, 16, 32], ['fill', 158, 22, 4, 3], ['carve', 149, 46, 8, 6],
    // La galerie : hachoir, feu et toile, dalles
    ['carve', 98, 14, 48, 10], ['fill', 128, 23, 6, 1], ['fill', 98, 14, 2, 5], ['carve', 112, 24, 9, 6],
    // On redescend vers la salle où il attend
    ['carve', 84, 14, 14, 32], ['plat', 86, 24, 4], ['plat', 92, 30, 4], ['plat', 86, 36, 4], ['plat', 92, 41, 4],
    ['carve', 34, 22, 50, 24], ['fill', 34, 22, 6, 12], ['fill', 78, 22, 6, 12], ['plat', 44, 39, 5], ['plat', 69, 39, 5], ['plat', 55, 34, 4], ['plat', 59, 34, 4],
    // Le lit
    ['carve', 8, 34, 26, 12],
  ],
  walls: [
    { x: 162, y: 36, w: 14, h: 10 }, { x: 146, y: 14, w: 16, h: 38, windows: [[152, 18, 4, 12]] },
    { x: 84, y: 14, w: 62, h: 16, windows: [[102, 15, 4, 7], [124, 15, 4, 7], [138, 15, 4, 7]] }, { x: 84, y: 30, w: 14, h: 16 },
    { x: 34, y: 22, w: 50, h: 24, windows: [[44, 25, 5, 15], [56, 24, 6, 16], [69, 25, 5, 15]] }, { x: 8, y: 34, w: 26, h: 12 },
  ],
  exits: [{ id: 'seuil', x: 175, y: 36, w: 1, h: 10, to: ['seuil', 'chambre'], stand: [171.5, 46], face: -1 }],
  lanterns: [{ id: 'couloir', x: 165, y: 46, verse: 'Il s’est assis de l’autre côté de ce mur, et il a oublié pourquoi.' }, { id: 'veille', x: 88, y: 46, verse: 'Dernière lumière avant la chambre. On la laissait toujours allumée.' }],
  inscriptions: [{ id: 'porte', x: 95, y: 46, text: 'De la main d’un enfant : « Frapper trois fois. Si c’est papa, deux ça suffit. »' }],
  winds: [{ x: 149, y: 16, w: 8, h: 36, lift: 185 }],
  thorns: [[149, 52, 8], [112, 30, 9]],
  hearths: [{ id: 'feu-chambre', x: 131, y: 23, lit: true }],
  plates: [{ id: 'd-chambre', x: 108, y: 24 }],
  barriers: [
    { id: 'hachoir-chambre', type: 'hachoir', x: 140, y: 24, w: 2, h: 10 },
    { id: 'toile-chambre', type: 'toile', x: 124, y: 24, w: 2, h: 10 },
    { id: 'grille-chambre', type: 'grille', x: 98, y: 24, w: 2, h: 5, needs: ['d-chambre'], hold: true, by: 'double' },
  ],
  bosses: [{ id: 'hier', x: 58, y: 46, arena: [40, 23, 38, 23], gates: [[38, 46, 12], [80, 46, 12]] }],
  relics: [
    { id: 'aube', type: 'autel', object: 'aube', x: 22, y: 46, after: 'hier' },
    { id: 'm-derniere-nuit', type: 'souvenir', x: 160, y: 20 },
  ],
  people: [{ who: 'enfant', x: 92, y: 46, talk: 'chambre' }],
  foes: [],
  hints: [],
  props: [
    ['lit', 14, 46], ['cheval-bois', 28, 46], ['dessin-escalier', 21, 41], ['cerf-volant', 25, 37], ['berceau', 31, 46], ['tabouret', 18, 46],
    ['lustre', 59, 23], ['candelabre', 42, 46], ['candelabre', 76, 46], ['statue-1', 144, 24], ['urns', 104, 24], ['candelabre', 121.6, 24],
  ],
  scatter: { floor: { 'rubble-0': 1, 'candles-0': 1, 'candles-1': 1 }, gap: [7, 13] },
};
