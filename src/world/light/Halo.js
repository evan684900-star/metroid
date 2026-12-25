import { view } from '../../core/viewport.js';
import { settings } from '../../core/settings.js';
import { pace } from '../../core/pace.js';
import { pc } from '../../core/platform.js';
import { bus } from '../../core/bus.js';

const TOP = 90;                                  // par-dessus tout le reste de la scène
const LEVELS = { pleins: [0.62, 0.62], legers: [0.7, 0.38] };       // seuil de clarté, force
const TAPS = 8;                                  // de part et d'autre de chaque pixel

const HEAD = 'precision mediump float;\nvarying vec2 outTexCoord;\nuniform sampler2D uImage;\nuniform vec2 uStep;\n';
/** Ne garde que ce qui brille, en réduisant l'image à la taille du dessin. */
const BRIGHT = `${HEAD}uniform float uLeast;
void main() {
  vec3 c = vec3(0.0);
  for (int i = 0; i < 4; i++) { vec2 k = vec2(mod(float(i), 2.0), floor(float(i) / 2.0)) - 0.5; c += texture2D(uImage, outTexCoord + k * uStep * 0.5).rgb; }
  c *= 0.25;
  gl_FragColor = vec4(c * smoothstep(uLeast, 1.0, max(c.r, max(c.g, c.b))), 1.0);
}`;
/** Étale dans une direction : un cœur serré, une longue traîne. */
const SPREAD = `${HEAD}void main() {
  vec3 c = vec3(0.0); float sum = 0.0;
  for (int i = -${TAPS}; i <= ${TAPS}; i++) {
    float d = float(i) * 1.6, w = exp(-d * d / 10.0) + 0.22 * exp(-d * d / 90.0);
    c += texture2D(uImage, outTexCoord + uStep * d).rgb * w; sum += w;
  }
  gl_FragColor = vec4(c / sum, 1.0);
}`;
let births = 0;

/**
 * Ce qui brille déborde sur ce qui l'entoure : flammes, lames, regards. Réservé à la
 * version PC. Le flou se calcule à la taille du dessin, seize fois plus petite qu'un
 * écran 1080p : c'est ce qui le rend léger. `pace` l'éteint si ça rame quand même.
 */
export function shine(scene) {
  if (!pc) return;
  const camera = scene.cameras.main;
  let parts = null;

  const clear = () => {
    if (!parts) return;
    const { capture, shaders, image, key } = parts;
    parts = null;
    image.destroy();
    for (const s of shaders) s.destroy();
    capture.drawingContext.destroy();
    scene.textures.remove(key);
    capture.destroy();
    camera.setForceComposite(false);
  };

  const apply = () => {
    clear();
    const level = pace.dull ? null : LEVELS[settings.get('halo')];
    if (!level) return;
    const [least, amount] = level, { width: w, height: h } = view, key = `halo-${++births}`, { LINEAR } = Phaser.Textures.FilterMode;
    camera.setForceComposite(true);
    const capture = scene.add.captureFrame(key).setDepth(TOP);
    capture.captureTexture.setFilter(LINEAR);
    const pass = (name, fragmentSource, from, step, i) => {
      const shader = scene.add.shader({ name: `halo-${name}`, fragmentSource, setupUniforms: (set) => { set('uImage', 0); set('uStep', step); if (name === 'clair') set('uLeast', least); } }, 0, 0, w, h, [from])
        .setScrollFactor(0).setDepth(TOP + i * 0.1).setRenderToTexture(`${key}-${name}`);
      shader.texture.setFilter(LINEAR);
      return shader;
    };
    const shaders = [pass('clair', BRIGHT, key, [1 / w, 1 / h], 1), pass('large', SPREAD, `${key}-clair`, [1 / w, 0], 2), pass('haut', SPREAD, `${key}-large`, [0, 1 / h], 3)];
    const image = scene.add.image(0, 0, `${key}-haut`).setOrigin(0).setScrollFactor(0).setDepth(TOP + 1).setBlendMode(Phaser.BlendModes.ADD).setAlpha(amount);
    parts = { capture, shaders, image, key };
  };

  apply();
  const offs = [bus.on('view', apply), bus.on('pace', apply), bus.on('settings', ({ key }) => { if (key === 'halo') apply(); })];
  scene.events.once('shutdown', () => { for (const off of offs) off(); clear(); });
}
