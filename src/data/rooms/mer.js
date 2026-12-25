// « La Mer Noire » : tout ce qu'on a sorti du fond pendant cent ans, et qu'on a versé là.
// Le schiste porte qui marche dessus, et avale qui le lui demande (la Plongée).
//   quai (ouest, y 80) → cheminée → autel (y 48) → la mer (x 50-124, surface y 60)
//   → le triage (x 124-152) → le ventre du Terril (x 158-220) → le sommet et son gardien
export const mer = {
  id: 'mer', zone: 'mer',
  title: 'La Mer Noire', subtitle: 'Cent ans de cailloux, versés l’un après l’autre',
  music: 'mer', scenery: 'mer', steps: 'gravier',
  width: 230, height: 96,
  map: { x: -186, y: -60 },
  spawn: { x: 6, y: 80 },
  air: { wind: 1.6, drips: 0 },

  theme: {
    style: 'schiste',
    terrain: { 1: '0b0912 1a1724 312d3f 4c475a 6e697c 98939f cfccc8 f4ece0', 3: '1c0a08 4a1a10 8a3418 d0601e ff9a34 ffe08a' },
    wall: { 2: '08070d 131019 221d2b 352f40 4c4657 6a6474 8c8790', 3: '180a0a 331612 5c2a1c 8a4826 b87040 e0a868' },
    leaf: ['#14101a', '#2a2230', '#4c3a40', '#7a5a4c', '#b08a60', '#e8c890'],
    backdrop: 0xffffff, props: 0xf4e6e2, veil: 0x0a0610, dark: 0.3, fog: 0xd06a40,
  },

  terrain: [
    // Le quai, et la cheminée qui monte à l'autel
    ['carve', 0, 68, 30, 12], ['fill', 14, 68, 2, 3], ['fill', 26, 68, 4, 2], ['carve', 14, 32, 14, 37], ['fill', 9, 79, 5, 1],
    ['carve', 4, 38, 11, 8], ['fill', 4, 44, 5, 2],
    ['carve', 28, 36, 26, 12], ['fill', 38, 47, 7, 1],
    // Le ciel de cendre
    ['carve', 52, 8, 74, 52], ['fill', 52, 8, 5, 30], ['fill', 57, 8, 6, 12],
    // La mer : ses vagues, ses récifs, ses poches d'air
    ['slag', 30, 60, 94, 28], ['fill', 30, 60, 22, 10], ['fill', 30, 82, 8, 6],
    ['slag', 60, 57, 13, 3], ['slag', 64, 55, 6, 2], ['slag', 92, 56, 14, 4], ['carve', 78, 60, 9, 2], ['slag', 112, 57, 12, 3],
    ['fill', 74, 50, 4, 26], ['fill', 72, 74, 8, 3], ['fill', 56, 66, 10, 3], ['fill', 84, 68, 14, 4], ['fill', 104, 62, 4, 22], ['fill', 100, 82, 12, 6],
    ['fill', 52, 48, 6, 12],
    ['carve', 40, 74, 12, 6], ['carve', 82, 78, 14, 6], ['carve', 111, 70, 9, 6], ['carve', 58, 72, 8, 4],
    // Ce qui flotte au-dessus : épaves de chevalements
    ['plat', 66, 44, 6], ['fill', 82, 42, 8, 2], ['plat', 96, 47, 5], ['plat', 106, 40, 5], ['fill', 112, 32, 14, 3], ['plat', 90, 33, 5], ['fill', 74, 26, 10, 2],
    // Le triage
    ['carve', 124, 44, 30, 16], ['fill', 124, 38, 32, 6], ['fill', 124, 44, 3, 5], ['plat', 134, 53, 6], ['plat', 144, 50, 5], ['fill', 150, 44, 4, 6],
    ['carve', 130, 60, 18, 12], ['plat', 130, 60, 6], ['plat', 136, 60, 6], ['plat', 142, 60, 6], ['slag', 130, 68, 18, 4], ['fill', 141, 64, 7, 8],
    // Le ventre du Terril : en bas les poches, en haut le couloir du retour
    ['slag', 154, 50, 4, 10], ['slag', 158, 50, 62, 38], ['slag', 158, 42, 62, 5], ['slag', 211, 46, 9, 5],
    ['fill', 172, 50, 3, 27], ['fill', 189, 60, 3, 28], ['fill', 206, 50, 3, 28], ['fill', 175, 62, 7, 2], ['fill', 196, 68, 10, 2], ['fill', 158, 80, 6, 8],
    ['carve', 160, 54, 9, 6], ['carve', 178, 68, 10, 6], ['carve', 176, 53, 9, 5], ['carve', 195, 53, 9, 7], ['carve', 194, 76, 9, 7], ['carve', 212, 62, 7, 6], ['carve', 164, 82, 9, 5],
    // La cheminée du sommet, et le cratère
    ['carve', 154, 8, 76, 22], ['slag', 158, 30, 7, 12], ['fill', 154, 36, 4, 6],
    ['slag', 168, 30, 40, 5],
    ['fill', 209, 28, 6, 2], ['fill', 222, 8, 8, 12],
  ],

  walls: [
    { x: 0, y: 68, w: 30, h: 12, ruin: 2 }, { x: 14, y: 46, w: 14, h: 23, ruin: 3 }, { x: 14, y: 32, w: 14, h: 14, ruin: 2 }, { x: 4, y: 38, w: 10, h: 8, cave: 0.1 },
    { x: 28, y: 36, w: 24, h: 12, ruin: 3 },
    { x: 40, y: 74, w: 12, h: 6, cave: 0.1 }, { x: 82, y: 78, w: 14, h: 6, cave: 0.1 }, { x: 111, y: 70, w: 9, h: 6, cave: 0.1 }, { x: 58, y: 72, w: 8, h: 4, cave: 0.1 },
    { x: 124, y: 44, w: 30, h: 16, windows: [[129, 47, 4, 7], [137, 45, 4, 6], [145, 53, 3, 5]] }, { x: 130, y: 60, w: 18, h: 12, cave: 0.1 },
    ...[[160, 54, 9, 6], [178, 68, 10, 6], [176, 53, 9, 5], [195, 53, 9, 7], [194, 76, 9, 7], [212, 62, 7, 6], [164, 82, 9, 5]].map(([x, y, w, h]) => ({ x, y, w, h, cave: 0.1 })),
  ],

  exits: [
    { id: 'fosse', x: 0, y: 70, w: 1, h: 10, to: ['fosse', 'mer'], stand: [4, 80], face: 1 },
    { id: 'corons', x: 229, y: 20, w: 1, h: 10, to: ['corons', 'mer'], stand: [225, 30], face: -1 },
  ],

  lanterns: [
    { id: 'quai', x: 18, y: 80, verse: 'On a vidé la terre, seau par seau, et puis on a dit : tiens, une colline.' },
    { id: 'triage', x: 129, y: 60, verse: 'À gauche ce qui brûle. À droite ce qui ne brûle pas. Personne n’a prévu de troisième tas.' },
    { id: 'ventre', x: 181, y: 74, verse: 'Ça brûle encore, là-dedans. Tout ce qu’on enterre trop vite brûle encore.' },
    { id: 'sommet', x: 214, y: 28, verse: 'Du sommet, on voit les toits. Ils ont tous la même forme et ne fument pas tous.' },
  ],
  inscriptions: [
    { id: 'quai', x: 11, y: 79, text: 'Avis : « Il est interdit de monter sur le terril. Il est interdit de s’y chauffer. Il est interdit d’y chercher quoi que ce soit, ou qui que ce soit. »' },
    { id: 'autel', x: 48, y: 48, text: 'Gravé à la pointe : « Quand la pierre est meuble, on ne lutte pas. On nage. — un ancien »' },
    { id: 'triage', x: 151, y: 60, text: 'Règlement du triage : douze heures debout, on ne parle pas, on ne chante pas. Dessous, au crayon : « on fredonne ».' },
    { id: 'pocket', x: 90, y: 84, text: 'Une casquette, posée bien droit sur une pierre. À l’intérieur, cousu au fil rouge : « Si trouvée, me rapporter ma tête. »' },
    { id: 'sommet', x: 161, y: 30, text: 'Le vent a gravé tout seul : rien. Mais il s’est appliqué.' },
  ],

  rings: [[20, 71], [23, 61], [18, 52], [24, 44], [98, 36], { x: 84, y: 34, to: [76, 34], time: 2.6 }],
  crumbles: [[106, 47, 3]],
  thorns: [[78, 62, 9]],
  jets: [],
  water: [],

  relics: [
    { id: 'plongee', type: 'autel', power: 'plongee', x: 41, y: 47 },
    { id: 'm-crible', type: 'souvenir', x: 138, y: 51 },
    { id: 'm-fumee', type: 'souvenir', x: 180, y: 55.6 },
    { id: 'm-sauveteurs', type: 'souvenir', x: 46, y: 77.6 },
    { id: 'vie-15', type: 'coffre', gain: 'vie', x: 86, y: 42 },
    { id: 'echo-17', type: 'coffre', gain: 'echo', x: 198, y: 83 },
    { id: 'vie-16', type: 'coffre', gain: 'vie', x: 6, y: 44 },
    { id: 'jeton-5', type: 'jeton', x: 62, y: 74.4 },
    { id: 'jeton-6', type: 'jeton', x: 77, y: 24 },
    { id: 'jeton-7', type: 'jeton', x: 168, y: 85 },
  ],
  barriers: [],
  bosses: [{ id: 'terril', x: 188, y: 30, arena: [168, 9, 40, 21], gates: [[165, 30, 12], [208, 30, 12]] }],
  people: [{ who: 'trieuse', x: 139, y: 60, talk: 'mer' }],
  foes: [
    ['escarbille', 20, 60], ['escarbille', 24, 48], ['cribleur', 33, 48],
    ['squale', 66, 62], ['squale', 90, 74], ['squale', 116, 62], ['escarbille', 70, 38], ['escarbille', 100, 30], ['cribleur', 120, 32], ['escarbille', 90, 80],
    ['cribleur', 148, 60], ['escarbille', 140, 48],
    ['squale', 166, 66], ['squale', 182, 80], ['squale', 198, 64], ['squale', 214, 76], ['squale', 190, 44], ['escarbille', 200, 56], ['escarbille', 215, 64],
    ['escarbille', 162, 24],
  ],
  hints: [
    { id: 'plongee', x: 36, y: 36, w: 18, h: 12, item: 'plongee' },
    { id: 'ringrun', x: 14, y: 60, w: 14, h: 20 },
  ],
  props: [
    ['benne-versee', 22, 80], ['rails', 8, 79], ['etai-1', 27, 80], ['charbon-0', 5, 80], ['etai-2', 34, 48], ['escarbilles', 31, 48], ['souliers', 7, 44],
    ['chevalement-mort', 118, 32], ['chevalement-mort', 86, 42], ['fumerolle', 68, 55], ['fumerolle', 98, 56], ['fumerolle', 118, 57], ['escarbilles', 94, 56], ['minerai', 62, 57], ['benne', 79, 26],
    ['crible', 138, 60], ['banc-mine', 146, 60], ['charbon-1', 133, 60], ['tuyau', 143, 47], ['benne', 128, 60],
    ['fumerolle', 164, 60], ['escarbilles', 184, 74], ['charbon-0', 197, 60], ['fumerolle', 215, 68], ['banc-mine', 200, 83], ['souliers', 44, 80], ['banc-mine', 49, 80],
    ['molette', 224, 14], ['fumerolle', 212, 28], ['charbon-1', 219, 30], ['fumerolle', 160, 30],
  ],
  scatter: { floor: { 'rubble-0': 1.2, 'rubble-1': 1.2, 'escarbilles': 0.9, 'charbon-0': 0.8 }, gap: [7, 14] },
};
