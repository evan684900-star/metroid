// Quelqu'un, une lampe à la main. Dans l'ouverture, on n'en voit que ce que la lampe veut bien
// montrer : un contour, et un bout d'écharpe rouge. Le visage attend la toute dernière scène.
import { SPRITES } from '../art/kit.js';
import { SPRITE_OVERRIDES } from '../art/overrides.js';
import { animate } from '../art/roomset.js';
import { canvas } from '../art/pixels.js';
import { view } from '../core/viewport.js';

const KEY = 'inconnu', SEEN = 'inconnu-couleur';
const LAMP = { x: 40, y: -106 };                     // la flamme, depuis les pieds
/** Les seules teintes que la nuit laisse passer : l'étoffe et la flamme. */
const COLOURS = new Set([0x851d35, 0xc13a3f, 0xec7150, 0xffb67c, 0x7fe3d8, 0xd5fff0]);

export function loadStranger(scene) {
  if (scene.textures.exists(KEY)) return;
  const { file, sheet } = SPRITES[KEY];
  scene.load.spritesheet(KEY, SPRITE_OVERRIDES[KEY]?.file ?? file, { frameWidth: sheet.width, frameHeight: sheet.height });
}

/** La même planche, où il ne reste que l'étoffe et la flamme. */
function sift(textures, sheet) {
  if (textures.exists(SEEN)) return;
  const source = textures.get(KEY).getSourceImage(), { width, height } = source;
  const target = canvas(width, height), ctx = target.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(source, 0, 0);
  const image = ctx.getImageData(0, 0, width, height), px = image.data;
  for (let o = 0; o < px.length; o += 4) if (!COLOURS.has((px[o] << 16) | (px[o + 1] << 8) | px[o + 2])) px[o + 3] = 0;
  ctx.putImageData(image, 0, 0);
  textures.addSpriteSheet(SEEN, target, { frameWidth: sheet.width, frameHeight: sheet.height });
}

export class Stranger {
  constructor(scene, depth) {
    const { sheet } = SPRITES[KEY], ADD = Phaser.BlendModes.ADD;
    this.scene = scene;
    this.clock = 0;
    this.lamp = 0;                                    // 0 éteinte, 1 allumée
    this.lit = 0;                                     // ce que l'on distingue de la personne : 0 rien, 1 tout
    animate(scene, KEY);
    sift(scene.textures, sheet);
    const sprite = (key, k) => scene.add.sprite(0, 0, key).setOrigin(sheet.ox / sheet.width, sheet.oy / sheet.height).setDepth(depth + k);
    this.haze = scene.add.image(0, 0, 'light').setBlendMode(ADD).setDepth(depth).setTint(0x2b5c86);
    this.shape = sprite(KEY, 0.1).setTint(0x03040c).setTintMode(Phaser.TintModes.FILL).play(`${KEY}-idle`);
    this.body = sprite(KEY, 0.2);
    this.cloth = sprite(SEEN, 0.3);
    this.glow = scene.add.image(0, 0, 'glow-cold').setBlendMode(ADD).setDepth(depth + 0.4);
    this.parts = [this.haze, this.shape, this.body, this.cloth, this.glow];
    this.update(0);
  }

  play(name, startFrame = 0) { this.shape.play({ key: `${KEY}-${name}`, startFrame }); return this; }

  update(dt) {
    this.clock += dt;
    const { width: w, height: h } = view, x = Math.round(w / 2 - 14), y = Math.round(h * 0.86 + 24), flick = 0.93 + 0.05 * Math.sin(this.clock * 9.1) + 0.04 * Math.sin(this.clock * 23.7);
    const frame = this.shape.frame.name, near = this.lamp * flick;
    for (const part of [this.shape, this.body, this.cloth]) part.setPosition(x, y);
    this.body.setFrame(frame);
    this.cloth.setFrame(frame);
    this.shape.setAlpha(Math.min(1, near * 2 + this.lit));
    this.body.setAlpha(Math.max(this.lit, near * 0.045));
    this.cloth.setAlpha(near * 0.9);
    this.glow.setPosition(x + LAMP.x, y + LAMP.y).setAlpha(near).setScale(1.5 + 0.08 * flick);
    this.haze.setPosition(x + LAMP.x - 26, y + LAMP.y + 10).setAlpha(near * 0.48 * (1 - this.lit)).setScale(1.5, 1.2);
  }

  destroy() { for (const part of this.parts) part.destroy(); }
}

/** L'ouverture : quelqu'un parle, pas à Eon, à celui qui le tient. `again` : ce n'est pas la première fois. */
export const watch = (stranger, again) => async (d) => {
  await d.wait(1.4);
  await d.say(again ? '« Si. Encore moi. »' : '« Si. Moi. »', 2.2);
  d.sound('ignite');
  d.to(stranger, { lamp: 1 }, 1.8);
  await d.wait(1.2);
  await d.say('« Cent ans. Un nœud à ma corde pour chaque année. »', 3.6);
  await d.say(again ? '« Et te revoilà, toi, derrière ses yeux. Tu connais la route. Je te la redis quand même. »' : '« Toi, derrière ses yeux. Oui, toi. Écoute bien : je n’ai de lumière que pour une fois. »', 5);
  await d.say('« Celui qui va se réveiller s’appelle Eon. Il a perdu sa mémoire et sa voix. Il va falloir marcher pour lui. »', 5.6);
  await d.say('« Tout au fond du royaume, quelque chose l’appelle par son nom. Personne n’a osé aller voir quoi. »', 5.4);
  await d.say('« Pour descendre jusque-là, il faut un cadran. Il a été brisé en quatre, et chaque morceau a son gardien. »', 5.6);
  await d.say('« Alors : rallume les lanternes. Trouve les quatre gardiens. Et descends. »', 5);
  await d.say(again ? '« Mon nom ? Toujours pas. À la fin, comme la dernière fois. »' : '« Qui je suis ? Demande-le-moi à la fin. »', 3.4);
  d.sound('souffle');
  await d.to(stranger, { lamp: 0 }, 0.5, 'out');
  await d.wait(0.9);
};

/** La toute fin : le même cadre, et cette fois le jour entre. `sky` : ce que la scène fait de la lumière, de 0 à 1. */
export const unmask = (stranger, sky) => async (d) => {
  await d.wait(1);
  d.sound('ignite');
  await d.to(stranger, { lamp: 1 }, 1.8);
  await d.say('« Te voilà. »', 2.4);
  await d.say('« J’avais dit : à la fin. J’ai gardé le compte. Il me restait un nœud à faire. »', 4.8);
  await d.wait(0.6);
  const dawn = d.run(9, sky);
  await d.say('« C’est donc ça, le jour. On m’en avait parlé. »', 4);
  await d.to(stranger, { lit: 1 }, 3.4);
  stranger.play('baisse');
  d.sound('couture');
  await d.wait(1.5);
  stranger.play('visage');
  await d.wait(2.2);
  stranger.play('parle');
  await d.say('« Il y avait des portes ouvertes, sur ta route. Tu ne t’es jamais demandé par qui ? »', 5);
  await d.say('« Pendant que tu descendais d’un côté, je montais de l’autre. On s’est manqués de peu. Souvent. »', 5.2);
  stranger.play('visage');
  await d.wait(0.8);
  await d.say('Au bâton, un bout d’étoffe rouge. Eon porte l’autre moitié autour du cou.', 5);
  stranger.play('parle');
  await d.say('« Mon nom, il le sait. Il va falloir qu’il s’en souvienne. »', 4.2);
  await d.say('« Toi, tu as passé tout ce temps derrière ses yeux. La prochaine fois… viens voir derrière les miens. »', 6);
  stranger.play('visage');
  await dawn;
  d.sound('souffle');
  await d.to(stranger, { lamp: 0 }, 0.5, 'out');
  await d.wait(1.8);
};
