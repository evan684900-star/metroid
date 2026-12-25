import { DEPTH, TILE } from '../../data/constants.js';
import { view } from '../../core/viewport.js';
import { SOLID, PLATFORM } from '../RoomGrid.js';
import { BODIES, LAMPS, MIST, SURFACE } from './radiance.glsl.js';

const FINE = 4;                       // cases par tuile dans la carte des masses
const rgb = (c) => [(c >> 16 & 255) / 255, (c >> 8 & 255) / 255, (c & 255) / 255];
const linear = (c) => rgb(c).map((v) => v ** 1.5);          // des lampes plus franches que leur halo
let births = 0, twice = 0;

/**
 * Le vrai éclairage de la version PC. La carte graphique calcule, pour chaque pixel de
 * dessin, la lumière qui lui arrive : sa couleur, le relief des pierres, l'ombre des
 * murs et des vivants. L'image obtenue multiplie le décor (et peut l'éclaircir), puis
 * une seconde, plus floue, ajoute ce que la brume attrape.
 */
export class Radiance {
  constructor(lighting) {
    this.lighting = lighting;
    const { scene } = lighting, { renderer, textures } = scene, { gl } = renderer;
    if (!twice) {
      renderer.addBlendMode([gl.DST_COLOR, gl.SRC_COLOR], gl.FUNC_ADD);       // 2 × image × décor
      twice = renderer.blendModes.length - 1;                                 // Phaser 4.2.1 renvoie le numéro d'à côté
    }
    this.lamp = new Float32Array(LAMPS * 4); this.glow = new Float32Array(LAMPS * 4); this.beam = new Float32Array(LAMPS * 4);
    this.body = new Float32Array(BODIES * 4);
    this.counts = { lamps: 0, bodies: 0 };
    this.from = [0, 0];
    this.id = ++births;
    this.owned = [];
    const { room, grid } = lighting;
    this.size = room ? [room.width * TILE, room.height * TILE] : [0, 0];
    const maps = room ? [`terrain-${room.id}`, `wall-${room.id}`, this.#mass(grid)] : ['dot2', 'dot2', 'dot2'];
    const width = view.width + 1, height = view.height + 1;
    this.surface = this.#screen('surface', SURFACE, maps, width, height, DEPTH.darkness, twice, 1);
    this.mist = this.#screen('brume', MIST, maps, Math.ceil(width / 2), Math.ceil(height / 2), DEPTH.darkness + 1, Phaser.BlendModes.ADD, 2);
    textures.get(this.mist.key).setFilter(Phaser.Textures.FilterMode.LINEAR);
  }

  /** Une image calculée, puis posée sur l'écran. */
  #screen(name, fragmentSource, maps, width, height, depth, blend, scale) {
    const { scene } = this.lighting, key = `${name}-${this.id}`;
    const shader = scene.add.shader({ name: `lumiere-${name}`, fragmentSource, setupUniforms: (set) => this.#feed(set, width * scale, height * scale) }, 0, 0, width, height, maps)
      .setScrollFactor(0).setDepth(depth - 0.1).setRenderToTexture(key);
    scene.textures.get(key).setFilter(Phaser.Textures.FilterMode.NEAREST);
    const image = scene.add.image(0, 0, key).setOrigin(0).setScrollFactor(0).setDepth(depth).setBlendMode(blend).setScale(scale);
    return { key, shader, image };
  }

  #feed(set, width, height) {
    const { lighting } = this, clear = 1 - lighting.alpha, veil = rgb(lighting.color), top = Math.max(...veil, 0.01);
    const dim = veil.map((v) => clear * (0.62 + 0.38 * v / top) * 1.02), sky = lighting.sky ? rgb(lighting.sky) : [1, 1, 1];
    set('uStone', 0); set('uWall', 1); set('uMass', 2);
    set('uSize', [width, height]); set('uFrom', this.from); set('uRoom', this.size);
    set('uTime', (lighting.clock ?? 0) / 1000);
    set('uLamps', this.counts.lamps); set('uBodies', this.counts.bodies);
    set('uLamp[0]', this.lamp); set('uGlow[0]', this.glow); set('uBeam[0]', this.beam); set('uBody[0]', this.body);
    set('uDim', dim); set('uSky', sky.map((v) => Math.min(0.95, clear * 1.35) * (0.6 + 0.4 * v)));
  }

  /** Ce qui arrête la lumière, en petit et un peu flou : les murs, et les plateformes à moitié. */
  #mass(grid) {
    const { textures } = this.lighting.scene, key = `masse-${this.id}`, w = grid.width * FINE, h = grid.height * FINE;
    const plan = document.createElement('canvas');
    plan.width = w; plan.height = h;
    const ctx = plan.getContext('2d');
    ctx.fillStyle = '#000'; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#fff';
    for (let y = 0; y < grid.height; y++) for (let x = 0; x < grid.width; x++) {
      const tile = grid.at(x, y);
      if (tile === SOLID) ctx.fillRect(x * FINE, y * FINE, FINE, FINE);
      else if (tile === PLATFORM) ctx.fillRect(x * FINE, y * FINE, FINE, FINE / 2);
    }
    const { context } = textures.createCanvas(key, w, h);
    context.filter = 'blur(1px)';
    context.drawImage(plan, 0, 0);
    textures.get(key).refresh();
    textures.get(key).setFilter(Phaser.Textures.FilterMode.LINEAR);
    this.owned.push(key);
    return key;
  }

  setVisible(on) { for (const { shader, image } of [this.surface, this.mist]) { shader.setVisible(on); image.setVisible(on); } }

  destroy() {
    const { textures } = this.lighting.scene;
    for (const { shader, image } of [this.surface, this.mist]) { image.destroy(); shader.destroy(); }
    for (const key of this.owned) textures.remove(key);
  }

  update(time, scrollX, scrollY) {
    const { lighting, lamp, glow, beam, body } = this, left = Math.floor(scrollX), top = Math.floor(scrollY), { width: w, height: h } = view;
    this.from = [left, top];
    for (const { image } of [this.surface, this.mist]) image.setPosition(left - scrollX, top - scrollY);

    // Trop de lampes à l'écran : les plus fortes et les plus proches du centre passent d'abord.
    let lit = [...lighting.seen(time, left, top, true)];
    if (lit.length > LAMPS) lit = lit.map((s) => [s, s.light.power * s.r / (60 + Math.hypot(s.x - w / 2, s.y - h / 2))]).sort((a, b) => b[1] - a[1]).slice(0, LAMPS).map(([s]) => s);
    lit.forEach(({ light, r, wobble }, i) => {
      const { hue, power, mist, beam: ray } = light, [red, green, blue] = linear(hue), force = power * 1.18 * wobble;
      lamp.set([light.x, light.y, r * (ray ? 1 : 1.45), mist * (ray ? 0.24 : 0.11)], i * 4);
      glow.set([red * force, green * force, blue * force, 26], i * 4);
      beam.set(ray ? [Math.cos(ray.angle), Math.sin(ray.angle), Math.cos(ray.spread), Math.cos(ray.spread * 0.35)] : [0, 1, -3, -2], i * 4);
    });
    this.counts.lamps = lit.length;

    const near = lighting.casters().filter((c) => c.x > left - 60 && c.x < left + w + 60 && c.y > top - 20 && c.y < top + h + 90).slice(0, BODIES);
    near.forEach((c, i) => body.set([c.x, c.y - c.h / 2, 2 / c.w, 2 / c.h], i * 4));
    this.counts.bodies = near.length;
  }
}
