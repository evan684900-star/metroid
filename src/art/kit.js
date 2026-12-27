// Accès aux images fabriquées par tools/art : tailles, points d'appui, colonnes à la hauteur voulue.
import { ART } from './manifest.js';
import { canvas, hash } from './pixels.js';

export const EON = ART.eon;
export const ARMS = ART.arms;            // Eon qui frappe : une planche par arme, mêmes pieds
export const CARRY = ART.carry;          // Eon qui porte son arme : mêmes numéros d'images que EON
export const FOE_SHEETS = ART.foes;
export const COVERS = ART.covers;        // pans de mur posés par-dessus un passage

/** Planches d'images de même taille : clé de texture → fichier et fiche. */
export const SPRITES = {
  eon: { file: 'assets/art/eon.png', sheet: EON },
  ...Object.fromEntries(Object.entries(ARMS).flatMap(([id, sheet]) => [[`coups-${id}`, { file: `assets/art/coups-${id}.png`, sheet }], [`eon-${id}`, { file: `assets/art/eon-${id}.png`, sheet: CARRY }]])),
  ...Object.fromEntries(ART.hats.order.map((id) => [`coiffe-${id}`, { file: `assets/art/coiffe-${id}.png`, sheet: { width: ART.hats.size, height: ART.hats.size } }])),
  familiers: { file: 'assets/art/familiers.png', sheet: ART.pets },
  ...Object.fromEntries(Object.entries(FOE_SHEETS).map(([name, sheet]) => [name, { file: `assets/art/${name}.png`, sheet }])),
};
/** Ce qu'Eon porte ne se charge que s'il le porte : armes, coiffes. */
export const ON_DEMAND = /^(coups-|coiffe-|eon-)/;
export const PROPS_FILE = 'assets/art/props.png';

/** Paysages : ciel, plan lointain, plan moyen, silhouettes proches, et la couleur sous chaque plan. */
export const SCENERY = {
  ruines: { sky: 'bg-sky', far: 'bg-far', mid: 'bg-mid', near: 'bg-near', floors: [0x20426c, 0x0a1129] },
  foret: { sky: 'foret-sky', far: 'foret-far', mid: 'foret-mid', near: 'foret-near', floors: [0x1a5150, 0x0a2226] },
  mines: { sky: 'mines-sky', far: 'mines-far', mid: 'mines-mid', near: 'mines-near', floors: [0x4d2f22, 0x0a0606] },
  cathedrale: { sky: 'cathedrale-sky', far: 'cathedrale-far', mid: 'cathedrale-mid', near: null, floors: [0x363f5c, 0x07080f] },
  lac: { sky: 'lac-sky', far: 'lac-far', mid: 'lac-mid', near: null, floors: [0x0e1638, 0x050818] },
  royaume: { sky: 'royaume-sky', far: 'royaume-far', mid: 'royaume-mid', near: null, floors: [0x7a5d4c, 0x140e12] },
  coeur: { sky: 'coeur-sky', far: 'coeur-far', mid: 'coeur-mid', near: 'coeur-near', floors: [0x120308, 0x0a0206] },
  vents: { sky: 'vents-sky', far: 'vents-far', mid: 'vents-mid', near: null, floors: [0x92607a, 0x3c2e58] },
  rouage: { sky: 'rouage-sky', far: 'rouage-far', mid: 'rouage-mid', near: 'rouage-near', floors: [0x5a3a20, 0x251711] },
  ville: { sky: 'ville-sky', far: 'ville-far', mid: 'ville-mid', near: null, floors: [0x2e325a, 0x14152c] },
  theatre: { sky: 'theatre-sky', far: 'theatre-far', mid: 'theatre-mid', near: 'theatre-near', floors: [0x30142c, 0x221026] },
  fosse: { sky: 'fosse-sky', far: 'fosse-far', mid: 'fosse-mid', near: 'fosse-near', floors: [0x1f2736, 0x0d1018] },
  mer: { sky: 'mer-sky', far: 'mer-far', mid: 'mer-mid', near: null, floors: [0x261f2e, 0x0f0c16] },
  corons: { sky: 'corons-sky', far: 'corons-far', mid: 'corons-mid', near: null, floors: [0x31426a, 0x5c7a96] },
  jadis: { sky: 'jadis-sky', far: 'jadis-far', mid: 'jadis-mid', near: null, floors: [0x6e3434, 0x522628] },
  clocher: { sky: 'clocher-sky', far: 'clocher-far', mid: 'clocher-mid', near: null, floors: [0x7c4e7c, 0x221226] },
  mure: { sky: 'mure-sky', far: 'mure-far', mid: 'mure-mid', near: null, floors: [0x171518, 0x100e11] },
  envers: { sky: 'envers-sky', far: 'envers-far', mid: 'envers-mid', near: null, floors: [0x625c7a, 0x241e34] },
  remontee: { sky: 'remontee-sky', far: 'remontee-far', mid: 'remontee-mid', near: null, floors: [0x1e1626, 0x150f1c] },
  chambre: { sky: 'chambre-sky', far: 'chambre-far', mid: 'chambre-mid', near: null, floors: [0x242a58, 0x0f1030] },
};
export const sceneryFiles = ({ sky, far, mid, near }) => [sky, far, mid, near].filter(Boolean);
/** Toujours en mémoire : l'écran-titre et la cinématique d'ouverture s'en servent. */
export const HOME_BACKDROPS = [...sceneryFiles(SCENERY.ruines), 'bg-city'];

/** Découpe la planche du décor : chaque objet devient une texture à son nom. */
export function* sliceProps(sheet) {
  for (const [key, f] of Object.entries(ART.props)) {
    const c = canvas(f.w, f.h);
    c.getContext('2d').drawImage(sheet, f.x, f.y, f.w, f.h, 0, 0, f.w, f.h);
    yield [key, c];
  }
}

/** Nom de la dalle de `w` tuiles dans le style de la région. */
export const slab = (style, w, v = 0) => { const key = `platform-${style}-${w}-${v}`; return ART.props[key] ? key : `platform-${w}-${v}`; };

/** La version de la région (`lantern-foret`) si elle existe, sinon l'objet commun. */
export const regional = (key, room) => (ART.props[`${key}-${room}`] ? `${key}-${room}` : key);

/** Retourne une image autour de son point d'appui : ce qui était posé pend. */
export const overturn = (image) => image.setOrigin(image.originX, 1 - image.originY).setFlipY(!image.flipY);

/** Pose un objet par son point d'appui (pied, clou ou crochet). */
export function place(scene, key, x, y, depth) {
  const f = ART.props[key];
  const image = scene.add.image(Math.round(x), Math.round(y), key).setDepth(depth);
  if (f) image.setOrigin(f.ox / f.w, f.oy / f.h);
  return image;
}

/**
 * Fixe les pieds de chaque image d'une planche. Sans cela, le moteur retourne une image
 * dans son cadre et non autour de ses pieds : tourné vers la gauche, tout le corps glissait
 * de côté, jusqu'à 44 pixels, alors que l'endroit où l'on se touche, lui, ne bougeait pas.
 */
export function pin(textures, key, { ox, oy, width, height }) {
  if (ox === undefined || !textures.exists(key)) return;
  for (const frame of Object.values(textures.get(key).frames)) if (!frame.customPivot) Object.assign(frame, { customPivot: true, pivotX: ox / width, pivotY: oy / height });
}

/** Colonne de n'importe quelle hauteur : base, fûts empilés, chapiteau ou cassure. */
export function columnTexture(scene, height, { broken = false, seed = 0 } = {}) {
  const key = `column-${height}-${broken ? `b${seed % 3}` : 'x'}-${seed % 4}`;
  if (scene.textures.exists(key)) return key;
  const src = (k) => scene.textures.get(k).getSourceImage();
  const P = ART.props, base = P['column-base'], top = P[broken ? `column-broken-${seed % 3}` : 'column-cap'];
  const c = canvas(56, height + 4), ctx = c.getContext('2d');
  const ground = height;
  const shaftTop = broken ? top.oy : 38;
  for (let y = ground - 20, i = 0; y > shaftTop; y -= 64, i++) {
    const s = P[`column-shaft-${(seed + i) % 4}`], h = Math.min(64, y - shaftTop);
    ctx.drawImage(src(`column-shaft-${(seed + i) % 4}`), 0, 64 - h, s.w, h, 2, y - h, s.w, h);
  }
  ctx.drawImage(src(broken ? `column-broken-${seed % 3}` : 'column-cap'), 28 - top.ox, broken ? 0 : -3);
  ctx.drawImage(src('column-base'), 28 - base.ox, ground - base.oy);
  scene.textures.addCanvas(key, c);
  return key;
}

/** Chaîne de la longueur voulue, terminée ou non par un objet. */
export function chainTexture(scene, height, end) {
  const key = `chain-${height}-${end ?? 'x'}`;
  if (scene.textures.exists(key)) return key;
  const link = scene.textures.get('chain-link').getSourceImage();
  const tail = end === undefined ? null : ART.props[`chain-end-${end}`];
  const c = canvas(40, height + (tail ? tail.h : 0)), ctx = c.getContext('2d');
  for (let y = height - 28; y > -28; y -= 28) ctx.drawImage(link, 14, y);
  if (tail) ctx.drawImage(scene.textures.get(`chain-end-${end}`).getSourceImage(), 20 - tail.ox, height - tail.oy + 1);
  scene.textures.addCanvas(key, c);
  return key;
}

const LEAF = ['#0c1a20', '#13302f', '#1f4c3a', '#3b7044', '#709a4e', '#b5c667'];

/** Rideau de lierre peint brin par brin, aux couleurs de la salle. */
export function ivy(seed, colors = LEAF) {
  const W = 40, H = 34 + Math.floor(hash(seed, 1) * 56);
  const c = canvas(W, H), ctx = c.getContext('2d');
  const dot = (x, y, w, h, t) => { ctx.fillStyle = colors[t]; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
  for (let i = 0; i < 7; i++) {
    const front = i > 3 ? 1 : 0, length = H * (0.35 + 0.62 * hash(i, 2, seed));
    let x = 6 + hash(i, 3, seed) * (W - 12);
    for (let y = 0; y < length; y++) {
      x += Math.sin(y * 0.16 + i * 2) * 0.22;
      dot(x, y, 1, 1, 1 + front);
      if (y % 4 === i % 4) {
        const side = (y >> 2) % 2 ? 1 : -3, fresh = y > length - 12 ? 1 : 0, big = hash(i, y, seed) > 0.4;
        dot(x + side, y + 1, 3, 1, 1 + front + fresh); dot(x + side + (side > 0 ? 0 : 1), y, 2, 1, 2 + front + fresh);
        if (big) dot(x + side, y + 2, 2, 1, 1 + front);
        if (front && big) dot(x + side + 1, y, 1, 1, 3 + fresh);
      }
    }
  }
  return c;
}
