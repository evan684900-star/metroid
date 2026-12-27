import { TILE, DEPTH } from '../../data/constants.js';
import { place } from '../../art/kit.js';
import { picture } from '../../art/charms.js';
import { pictureOf } from '../../cinema/finds.js';
import { save } from '../../core/save.js';
import { Mix } from '../../systems/Mix.js';
import { footing } from '../../world/RoomGrid.js';
import { GLOW_HUE } from '../../data/hues.js';

const COLD = 'glow-cold', WARM = 'glow-warm', RIFT = 'glow-rift';
const BUILD = { rocher: 'rock', autel: 'altar', coffre: 'chest', eclat: 'shard', souvenir: 'memory', bocal: 'jar', jeton: 'token', lampe: 'lamp' };
/** Ce qui se prend en passant. */
const LOOSE = ['eclat', 'bocal', 'jeton'];

/** Trésor du monde : épée plantée, autel, coffre, éclat flottant, souvenir ou petite voix en bocal. */
export class Relic {
  constructor(scene, data) {
    this.scene = scene;
    this.data = Mix.dress(data);
    this.x = data.x * TILE;
    this.y = data.y * TILE;
    this.taken = Mix.emptied(data.id);
    // Un souvenir suspendu au-dessus du vide s'attrape au vol.
    this.adrift = data.type === 'souvenir' && !footing(scene.terrain.grid, data.x, data.y + 25 / TILE, 26 / TILE);
    // Certains autels ne se montrent qu'une fois leur gardien vaincu.
    this.hidden = !!data.after && !save.data.bosses.includes(data.after);
    if (!this.hidden) this[BUILD[data.type]]();
  }

  get loose() { return this.adrift || LOOSE.includes(this.data.type); }
  get label() { return { rocher: this.data.weapon === 'epee' ? 'Prendre l’épée' : 'Prendre l’arme', autel: this.data.object === 'aube' ? 'Regarder' : this.data.object ? 'Prendre' : 'Toucher', coffre: 'Ouvrir', souvenir: 'Se souvenir', lampe: 'Décrocher la lampe' }[this.data.type]; }
  get reach() { return this.data.type === 'autel' ? 34 : 28; }
  /** L'image de ce qu'il contient, pour la montrer au-dessus d'Eon. */
  get icon() {
    const { type } = this.data;
    return ['jeton', 'lampe'].includes(type) ? `objet-${type}` : ['souvenir', 'bocal'].includes(type) ? type : pictureOf(this.data);
  }
  /** Froide, tiède, ou déchirée : la lumière dit un peu ce que c'est. */
  get #shine() {
    const { object, power, charm, gain, talisman, weapon, wear, purse } = this.data;
    if (charm || talisman || ['griffe', 'dash'].includes(power)) return RIFT;
    return object || weapon || wear || purse || gain === 'vie' || power === 'braise' ? WARM : COLD;
  }

  #halo(x, y, key, radius, power = 0.85) {
    this.glow = this.scene.add.image(x, y, key).setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH.glow).setAlpha(0.7);
    this.light = this.scene.lighting.add({ x, y, radius, power, hue: GLOW_HUE[key] });
  }

  rock() {
    place(this.scene, 'rocher', this.x, this.y + 1, DEPTH.props);
    if (this.taken) return;
    this.item = this.planted;
    this.#halo(this.x, this.y - 34, WARM, 74);
  }

  /** L'arme dans la pierre, la pointe en bas. */
  get planted() {
    if (this.data.weapon === 'epee') return place(this.scene, 'epee-plantee', this.x, this.y - 36, DEPTH.props - 1);
    return this.scene.add.image(this.x, this.y - 32, this.icon).setDepth(DEPTH.props - 1).setAngle(180);
  }

  altar() {
    this.stand = place(this.scene, 'autel', this.x, this.y + 1, DEPTH.props);
    if (this.taken) return;
    this.float = this.y - 50;
    this.item = picture(this.scene, this.icon, this.x, this.float, DEPTH.props + 1);
    this.#halo(this.x, this.float, this.#shine, 110);
  }

  chest() {
    this.box = place(this.scene, this.taken ? 'coffre-ouvert' : 'coffre', this.x, this.y + 1, DEPTH.props);
    if (!this.taken) this.#halo(this.x, this.y - 14, WARM, 60, 0.7);
  }

  shard() {
    if (this.taken) return;
    this.float = this.y;
    this.item = picture(this.scene, this.icon, this.x, this.y, DEPTH.props);
    this.#halo(this.x, this.y, this.#shine, 58);
  }

  /** Une petite voix. Elle cogne au couvercle. */
  jar() {
    if (this.taken) return;
    this.float = this.y;
    this.item = place(this.scene, 'bocal', this.x, this.y, DEPTH.props);
    this.#halo(this.x, this.y, WARM, 56, 0.75);
  }

  /** Un jeton de cuivre, qui brille quand il tourne. */
  token() {
    if (this.taken) return;
    this.float = this.y;
    this.item = place(this.scene, 'objet-jeton', this.x, this.y, DEPTH.props);
    this.#halo(this.x, this.y, WARM, 40, 0.55);
  }

  /** La lampe d'un fondateur. Elle ne s'est pas éteinte ; elle attend qu'on la compte. */
  lamp() {
    if (this.taken) return;
    this.item = place(this.scene, 'lampe-fondateur', this.x, this.y + 1, DEPTH.props);
    this.#halo(this.x, this.y - 16, WARM, 96, 0.95);
  }

  /** `y` : hauteur du flottement ; le sol est une tuile et demie plus bas. */
  memory() {
    this.ground = this.y + 25;
    if (this.taken) return;
    this.float = this.y;
    this.item = place(this.scene, 'souvenir', this.x, this.y, DEPTH.props);
    this.#halo(this.x, this.y, WARM, 52, 0.7);
  }

  /** L'autel monte du sol, là où le gardien est tombé. */
  appear() {
    if (!this.hidden) return;
    this.hidden = false;
    this[BUILD[this.data.type]]();
    for (const part of [this.stand, this.item, this.glow]) if (part) { part.setAlpha(0); this.scene.tweens.add({ targets: part, alpha: 1, duration: 1400 }); }
    if (this.stand) { const { y } = this.stand; this.stand.y = y + 26; this.scene.tweens.add({ targets: this.stand, y, duration: 1600, ease: 'Cubic.Out' }); }
  }

  /** Les éclats et les bocaux se prennent en passant, le reste avec E. */
  touches(player) { return !this.taken && this.loose && Math.abs(player.x - this.x) < 15 && Math.abs(player.y - 14 - this.y) < 24; }

  update(time) {
    if (this.taken || !this.glow) return;
    const beat = Math.sin(time * 0.0022 + this.x);
    if (this.data.type !== 'autel' || this.stand.alpha === 1) this.glow.setAlpha(0.55 + beat * 0.15);
    if (this.float) { this.item.y = this.float + beat * 3; this.glow.y = this.item.y; }
    if (this.data.type === 'souvenir') this.item.setScale(1 + beat * 0.06, 1);
    if (this.data.type === 'bocal') this.item.setAngle(Math.sin(time * 0.02) * Math.max(0, Math.sin(time * 0.0016 + this.x)) * 7);
  }

  /** Vide le trésor de son contenu ; la cinématique s'occupe du reste. */
  empty() {
    this.taken = true;
    if (this.box) this.box.destroy(), this.box = place(this.scene, 'coffre-ouvert', this.x, this.y + 1, DEPTH.props);
    this.item?.destroy();
    this.scene.tweens.add({ targets: this.glow, alpha: 0, duration: 700 });
    this.scene.tweens.add({ targets: this.light, power: this.data.type === 'souvenir' ? 0 : 0.25, duration: 900 });
  }
}
