import { DEPTH, TILE } from '../data/constants.js';
import { GLOW_HUE } from '../data/hues.js';
import { place, overturn, regional } from '../art/kit.js';
import { save } from '../core/save.js';
import { bus } from '../core/bus.js';
import { Mix } from '../systems/Mix.js';

const CAGE = { x: 11, y: 40 };                    // où brûle la flamme d'une lanterne (entities/props/Lantern.js)
const HEAVY = { rocher: 'rocher', autel: 'autel', coffre: 'coffre' };

/** Vu de l'Envers, ce que la salle offre est au plafond : coffres, autels, lanternes, stèles. On les voit ; pour s'en servir, il faut rebasculer. */
export function overhead(scene, home, guide) {
  const height = home.height * TILE, hang = (key, x, y) => overturn(place(scene, key, x * TILE, height - y * TILE - 1, DEPTH.propsBack));
  const glow = (x, y, key, radius, alpha) => {
    scene.add.image(x, y, key).setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.glow).setAlpha(alpha);
    scene.lighting.add({ x, y, radius, power: 0.7, hue: GLOW_HUE[key] });
  };
  for (const { id, type, x, y, after } of home.relics ?? []) {
    if (!HEAVY[type] || (after && !save.data.bosses.includes(after))) continue;
    const taken = Mix.emptied(id);
    hang(type === 'coffre' && taken ? 'coffre-ouvert' : HEAVY[type], x, y);
    if (taken) continue;
    glow(x * TILE, height - y * TILE + 14, 'glow-warm', 60, 0.5);
    guide.offer({ x: x * TILE, y: height - y * TILE + 40, reach: 28, when: () => true, label: () => (type === 'coffre' ? 'Ouvrir' : 'Toucher'), act: () => bus.emit('message', { text: 'D’ici, tout tomberait à côté. Rebascule d’abord.', seconds: 3 }) });
  }
  for (const { id, x, y } of home.lanterns ?? []) {
    hang(regional('lantern', home.id), x, y);
    if (!save.data.lanterns.includes(id)) continue;
    const fx = x * TILE + CAGE.x, fy = height - y * TILE + CAGE.y;
    scene.add.sprite(fx, fy - 9, 'flame').setOrigin(0.5, 0).setFlipY(true).setDepth(DEPTH.propsBack + 1).setScale(0.75).play('flame-burn');
    glow(fx, fy, 'glow-warm', 150, 0.45);
  }
  for (const { x, y } of home.inscriptions ?? []) hang(regional('stele', home.id), x, y);
}
