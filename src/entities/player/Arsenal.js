import { WEAPONS } from '../../data/weapons.js';
import { ARMS } from '../../art/kit.js';
import { audio } from '../../core/audio.js';
import { perk } from '../../systems/Perks.js';

const BUFFER = 0.3;         // un clic un peu en avance compte quand même
const CHAIN = 0.34;         // temps laissé pour continuer un combo
const CROSS = 0.17;         // après le début du tranchant, temps où la lame pare encore
// La lame se repose : à peine entre deux coups d'un enchaînement, un peu après un coup isolé, vraiment après le dernier.
const LINK = 0.05, LOOSE = 0.15, REST = 0.3;
const HOLD = 0.2;           // garder le bouton appuyé au-delà prépare un coup chargé
// La relève : changer d'arme en plein coup, ou juste après. La nouvelle arrive en frappant.
const RELAY = { power: 1.45, wait: 1.1, late: 0.2 };

/**
 * L'arme en main : enchaînements, coups chargés, moment où la lame touche.
 * L'image à montrer (`image`) suit le geste, donc un arrêt sur image fige aussi la lame.
 */
export class Arsenal {
  constructor(player) {
    this.player = player;
    this.id = '';
    this.image = 0;
    this.tired = 0;             // secondes de repos avant le coup suivant
    this.fresh = 0;             // secondes avant qu'une nouvelle relève compte
    this.since = 9;             // secondes depuis le début du dernier coup : c'est la mesure de l'Archet
    this.tempo = 0;             // coups portés en mesure, à la suite
    this.away = null;           // le Cadran, quand il est lancé (Disc.js)
    this.reset();
  }

  reset() { this.move = null; this.charging = false; this.ask = 0; this.held = 0; this.index = 0; this.window = 0; this.ready = false; }

  /** Ce qu'il a vraiment dans la main : rien, si son arme vole. */
  get inHand() { return this.away && !this.active ? null : this.id; }
  /** Ce que la relève et la mesure ajoutent au coup en cours. */
  get keen() { return (this.relayed ? RELAY.power : 1) * (1 + this.tempo * (this.weapon.tempo?.power ?? 0)); }
  get weapon() { return WEAPONS[this.id] ?? null; }
  get active() { return !!this.move || this.charging; }
  /** La lame passe devant lui en ce moment : un coup reçu maintenant est paré. */
  get crossing() {
    if (!this.move || this.crossed) return false;
    const [from] = this.move.hit, t = this.clock / this.span;
    return t >= from - 0.05 && this.clock <= from * this.span + CROSS;
  }

  /** Part de la vitesse gardée pendant un geste. */
  get mobility() {
    if (!this.active || !this.player.grounded) return 1;
    return this.charging ? 0.35 : this.weapon.mobility;
  }

  equip(id) {
    const { player } = this, hot = (this.move || this.window > CHAIN - RELAY.late) && this.fresh <= 0 && id !== this.id && !!this.weapon && !player.casting && !player.movement?.busy;
    this.cancel();
    this.id = id;
    this.tempo = 0;
    if (!hot || !this.weapon) return;
    const { chain, air } = this.weapon;
    this.fresh = RELAY.wait;
    this.#begin(player.grounded ? chain.at(-1) : air);
    this.relayed = true;
    this.index = 0;
    player.emit('relay', id);
  }

  /** Interrompt le geste : esquive, blessure, rebord. */
  cancel() { this.move = null; this.charging = false; this.ready = false; this.ask = 0; this.held = 0; }

  step(c, dt) {
    if (!this.weapon) return;
    this.fresh -= dt;
    this.since += dt;
    // Le Cadran est en l'air : le bouton lui parle, à lui.
    if (this.away) {
      if (c.attack && this.away.press(c)) this.#toss();
      c = { ...c, attack: false, attackHeld: false };
    }
    if (c.attack) this.#listen();
    this.ask = c.attack ? BUFFER : this.ask - dt;
    this.held = c.attackHeld ? this.held + dt : 0;
    this.window -= dt;
    this.tired -= dt;
    if (this.move) this.#swing(c, dt);
    else if (this.charging) this.#charge(c, dt);
    else if (this.ask > 0 && this.tired <= 0) this.#begin(this.#choose(c));
    if (this.active) this.#frame();
  }

  /** Pendant une esquive ou une glissade, on retient seulement l'intention. */
  wait(c, dt) { this.ask = c.attack && !this.away ? BUFFER : this.ask - dt; this.held = 0; this.tired -= dt; this.fresh -= dt; this.since += dt; }

  /** Repos que demande un coup. Le plongeon n'en demande pas : on y rebondit d'un ennemi à l'autre. */
  #rest(move) {
    const { chain, down, heavy, launch } = this.weapon;
    if (move === down) return 0;
    if (move === heavy || move === launch || move === chain.at(-1)) return REST;
    return chain.includes(move) ? LINK : LOOSE;
  }

  /** L'Archet écoute quand on frappe : pile sur la mesure, ou à côté. */
  #listen() {
    const { tempo } = this.weapon;
    if (!tempo || this.since > 3) return;
    const right = Math.abs(this.since - tempo.beat) <= tempo.slack;
    this.tempo = right ? Math.min(tempo.most, this.tempo + 1) : 0;
    if (right) this.player.emit('tempo', this.tempo);
  }

  /** Le geste de relancer le Cadran, sans en lancer un deuxième. */
  #toss() {
    const { heavy } = this.weapon;
    this.#begin({ ...heavy, throws: false });
    this.clock = this.last = heavy.hit[0] * this.span;
  }

  #choose(c) {
    const { weapon, player } = this;
    if (c.up) return weapon.up;
    if (!player.grounded) return c.down ? weapon.down : weapon.air;
    if (this.window <= 0 || this.index >= weapon.chain.length) this.index = 0;
    return weapon.chain[this.index++];
  }

  #begin(move, axis = 0) {
    const { player, weapon } = this;
    this.move = move;
    this.charging = false;
    this.ready = false;
    this.ask = 0;
    this.clock = 0;
    this.last = 0;
    this.struck = new Set();
    this.sheet = ARMS[this.id].anims[move.anim];
    this.pace = 1 + perk('haste');
    this.span = this.sheet.count / this.sheet.fps;
    this.window = this.span / this.pace + CHAIN; // cliquer vite pendant le coup continue aussi le combo
    this.drawn = false;
    this.crossed = false;
    this.relayed = false;
    this.since = 0;
    if (weapon.tempo) player.emit('beat', weapon.tempo.beat);
    this.tired = (this.span * move.next + this.#rest(move)) / this.pace;
    if (axis) player.face(axis);
    audio.play(weapon.sound);
  }

  #swing(c, dt) {
    const { move, player } = this;
    this.clock += dt * this.pace;
    const t = this.clock / this.span, [from, to] = move.hit;
    if (t >= from && !this.drawn) {
      this.drawn = true;
      if (move.lunge && player.grounded) player.movement.lunge(move.lunge);
      player.emit('slash', move, this.weapon, this.id);
    }
    // Fenêtre de contact, même si l'image a sauté par-dessus.
    if (t >= from && this.last <= to) player.emit('strike', move, this.weapon, this.struck);
    this.last = t;
    if (move === this.weapon.down && player.grounded && t > 0.2) { this.#end(); return; }
    if (t >= move.next && this.ask > 0 && this.tired <= 0) { this.#begin(this.#choose(c), c.axis); return; }
    if (t < 1) return;
    if (!this.held || move === this.weapon.heavy || move === this.weapon.launch) { this.#end(); return; }
    if (this.held < HOLD) return;                // bouton encore appuyé : on attend de savoir
    this.move = null;
    this.charging = true;
    this.clock = 0;
    this.turn = 0;
    this.sheet = ARMS[this.id].anims[`${this.id}-tenir`];
  }

  #charge(c, dt) {
    const { whirl } = this.weapon;
    this.clock += dt;
    if (whirl && (this.turn -= dt) <= 0) { this.turn += whirl.every; this.player.emit('whirl', this.weapon, new Set()); }
    if (!this.ready && this.clock >= this.weapon.charge * (1 - perk('windup'))) {
      this.ready = true;
      audio.play('charge');
      this.player.emit('charged', this.weapon);
    }
    if (c.axis) this.player.face(c.axis);
    if (c.attackHeld) return;
    if (this.ready) this.#begin(c.up ? this.weapon.launch : this.weapon.heavy, c.axis); else this.#end();
  }

  #end() { this.move = null; this.charging = false; this.ready = false; this.window = CHAIN; }

  #frame() {
    const { sheet } = this, at = Math.floor(this.clock * sheet.fps);
    this.image = sheet.start + (sheet.loop ? at % sheet.count : Math.min(sheet.count - 1, at));
  }
}
