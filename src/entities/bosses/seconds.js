// Ce que chaque gardien a appris depuis la dernière fois : une attaque de plus, qu'il ne montre
// qu'à qui a déjà fini le royaume, ou à qui descend assez bas dans le Puits. Un générateur par
// gardien, joué comme ses autres attaques (voir Boss.js). `CRIES` : ce qu'on entend la première fois.
import { Tremor, Halo, Fall, Spike, Beam } from '../foes/threats.js';
import { Cut, Tide } from '../foes/threats-grands.js';
import { Sheet, Cog, Needle, Thread, Surge, Remembrance } from '../foes/threats-heures.js';
import { Cart, Stamp, Blast, Geyser, Clutch } from '../foes/threats-saga.js';
import { SHOTS } from '../foes/Projectile.js';

export const CRIES = {
  gardien: '« Serrez les rangs. Encore. »', reine: '« Une ronde ! Tu te souviens de la ronde ? »', silence: 'Il salue une deuxième fois. Celle-là, il l’a répétée seul.',
  devoreur: 'Elles sortent toutes en même temps, et en tournant.', coeur: 'Un, deux. Rien. Un, deux.', nourrice: '« On a perdu une épingle. Ou cent. »',
  horloger: '« J’ai recompté. Il manquait une minute. La voici. »', allumeur: '« Quelqu’un a tout rallumé. Bon. »', 'maitre-fil': '« Marelle ! De la terre jusqu’au ciel. »',
  hier: 'Il ne regarde pas où tu es. Il regarde où tu étais.', porion: '« Berlines ! Des deux côtés ! »', terril: 'Ça glisse. Tout glisse.', compagnie: '« Avec accusé de réception. »',
  colere: 'Elle sonne pour ceux qui n’ont pas répondu.', grisou: 'Une petite flamme bleue court le long du mur.', mains: 'Elles applaudissent. Lentement.', 'grand-silence': 'Il se souvient des autres.',
};

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
/** Ce dont tout le monde a besoin : l'arène, Eon, et de quoi lancer. */
const kit = (boss) => {
  const { scene, field, combat } = boss, { left, right, floor } = field;
  return { scene, combat, player: scene.player, fx: scene.effects, left: left + 14, right: right - 14, floor, wide: right - left - 28, add: (threat) => combat.unleash(threat), inside: (x) => clamp(x, left + 22, right - 22) };
};
/** Une couronne de projectiles, avec une brèche du côté `open` (en radians). */
const crown = (boss, { n = 14, speed = 120, damage = 15, look = SHOTS.orbe, dy = -34, open = null, turn = 0 }) => {
  for (let i = 0; i < n; i++) {
    const a = turn + (i / n) * Math.PI * 2;
    if (open !== null && Math.abs(Math.atan2(Math.sin(a - open), Math.cos(a - open))) < 0.42) continue;
    boss.combat.shoot(boss.x, boss.y + dy, Math.cos(a) * speed, Math.sin(a) * speed, damage, i ? { ...look, sound: null } : look);
  }
};

export const SECONDS = {
  /** Les murs se rapprochent, pierre à pierre ; puis ils s'écartent. On passe entre deux rangs. */
  *gardien(boss) {
    const { scene, add, left, right, floor, wide, fx } = kit(boss), step = 46, rows = Math.floor(wide / 2 / step);
    yield* boss.ready('roar', 0.7, { glow: [0, -90], sound: 'gardien' });
    boss.enter('strike', 'roar');
    for (const out of [false, true]) {
      for (let i = 0; i <= rows; i++) {
        const at = (out ? rows - i : i) * step;
        for (const x of [left + 14 + at, right - 14 - at]) add(new Fall(scene, x, floor - 30, { delay: 0.62, damage: 17 }));
        fx.shake(1.2, 0.12);
        yield 0.2;
      }
      yield 0.55;
    }
  },

  /** La ronde : les racines sortent une place sur deux, puis l'autre, puis encore. */
  *reine(boss) {
    const { scene, add, left, wide, floor } = kit(boss), step = 36, n = Math.floor(wide / step);
    yield* boss.ready('call', 0.65, { glow: [0, -60], sound: 'chant' });
    boss.enter('strike', 'call');
    for (let beat = 0; beat < 5; beat++) {
      for (let i = beat % 2; i < n; i += 2) add(new Spike(scene, left + step * (i + 0.5), floor, { delay: 0.72, damage: 16, stay: 0.22 }));
      yield 0.82 - beat * 0.05;
    }
  },

  /** Il découpe la salle autour d'Eon : debout, couché, debout, et la croix pour finir. */
  *silence(boss) {
    const { scene, add, player, inside, floor } = kit(boss);
    yield* boss.ready('wind', 0.7, { glow: [10, -60], sound: 'lame' });
    boss.enter('strike', 'toll');
    for (let i = 0; i < 6; i++) {
      const lead = inside(player.x + player.body.velocity.x * 0.35);
      add(new Cut(scene, lead, i % 2 ? Math.min(player.y - 16, floor - 14) : floor - 60, i % 2 ? 0 : Math.PI / 2, { delay: 0.62, damage: 19 }));
      yield 0.42;
    }
    yield 0.3;
    for (const a of [Math.PI / 4, -Math.PI / 4]) add(new Cut(scene, inside(player.x), player.y - 18, a, { delay: 0.75, damage: 21 }));
    yield 0.9;
  },

  /** Quarante mille voix, deux par deux, en spirale. */
  *devoreur(boss) {
    yield* boss.ready('inhale', 0.8, { glow: [20, -40], sound: 'aspire' });
    boss.enter('strike', 'spit');
    for (let i = 0; i < 26; i++) {
      for (const arm of [0, Math.PI]) { const a = arm + i * 0.37 * -boss.facing; boss.combat.shoot(boss.x, boss.y - 40, Math.cos(a) * 125, Math.sin(a) * 125, 14, { ...SHOTS.note, fall: 0, turn: 0, life: 4, ...((i % 4 || arm) && { sound: null }) }); }
      yield 0.1;
    }
    yield 0.5;
  },

  /** Deux battements, un silence, deux battements. Entre les deux, une brèche. */
  *coeur(boss) {
    const { scene, add, player, inside, fx, floor } = kit(boss);
    yield* boss.ready('wind', 0.7, { glow: [0, -40], sound: 'coeur' });
    for (let i = 0; i < 4; i++) {
      boss.enter('strike', 'burst');
      boss.sound('coeur');
      fx.shake(2.4, 0.2);
      const open = Math.atan2(player.y - 20 - boss.y + 34, player.x - boss.x) + (i % 2 ? 0.5 : -0.5);
      crown(boss, { n: 16, speed: 118, look: SHOTS.sang, open });
      yield 0.3;
      add(new Halo(scene, inside(player.x), floor - 14, { speed: 120, reach: 78, damage: 15, tint: 0xff8a8a }));
      yield 0.95;
    }
  },

  /** Une rangée d'épingles traverse la chambre, et il en manque trois. */
  *nourrice(boss) {
    const { scene, add, left, wide, floor } = kit(boss), step = 30, n = Math.floor(wide / step);
    yield* boss.ready('wind', 0.7, { glow: [0, -40], sound: 'souffle' });
    for (let row = 0; row < 3; row++) {
      boss.enter('strike', 'blow');
      const hole = Phaser.Math.Clamp(Math.floor((boss.scene.player.x - left) / step) + (row % 2 ? 3 : -3), 1, n - 2);
      for (let i = 0; i < n; i++) if (Math.abs(i - hole) > 1) add(new Needle(scene, left + step * (i + 0.5), floor - 190, { delay: 0.7 + Math.abs(i - hole) * 0.03, angle: Math.PI / 2, damage: 13 }));
      yield 1.35;
    }
  },

  /** La minute qui manquait : des roues des deux côtés, et l'aiguille qui balaie. */
  *horloger(boss) {
    const { scene, add, left, right, floor } = kit(boss);
    yield* boss.ready('wind' in boss.sheet.anims ? 'wind' : 'draw', 0.7, { glow: [10, -60], sound: 'tic' });
    boss.enter('strike', 'hold');
    for (let i = 0; i < 3; i++) {
      add(new Cog(scene, left + 16, floor, 1, { speed: 170 + i * 34, bounces: 0, damage: 17 }));
      yield 0.34;
      add(new Cog(scene, right - 16, floor, -1, { speed: 190 + i * 34, bounces: 0, damage: 17 }));
      yield 0.62;
    }
    add(new Beam(scene, () => ({ x: boss.x, y: boss.y - 44 }), { aim: 0.6, fire: 0.8, sweep: boss.facing * 0.9, damage: 18, tint: 0xffe0a0 }));
    yield 1.7;
  },

  /** Douze réverbères : une moitié flambe, puis l'autre. */
  *allumeur(boss) {
    const { scene, add, left, wide, floor } = kit(boss), n = 10, step = wide / n;
    yield* boss.ready('stamp', 0.6, { glow: [0, -50], sound: 'flamme' });
    boss.enter('strike', 'stamp');
    for (let wave = 0; wave < 3; wave++) {
      const lit = Phaser.Utils.Array.Shuffle([...Array(n).keys()]).slice(0, n / 2);
      for (const half of [lit, [...Array(n).keys()].filter((i) => !lit.includes(i))]) {
        for (const i of half) add(new Geyser(scene, left + step * (i + 0.5), floor, { delay: 0.85, burn: 0.3, height: 120, width: step * 0.8, damage: 17 }));
        yield 0.95;
      }
    }
  },

  /** La marelle : les fils tracent les cases, les aiguilles sautent dedans. */
  *'maitre-fil'(boss) {
    const { scene, add, left, wide, floor } = kit(boss), n = 7, step = wide / n;
    yield* boss.ready('wind', 0.6, { glow: [0, -40], sound: 'corde' });
    boss.enter('strike', 'play');
    for (let turn = 0; turn < 4; turn++) {
      for (let i = turn % 2; i < n; i += 2) for (const d of [-0.22, 0.22]) add(new Thread(scene, left + step * (i + 0.5 + d), floor, { delay: 0.75, stay: 0.24, damage: 15 }));
      yield 0.55;
      add(new Needle(scene, boss.x, boss.y - 20, { delay: 0.5, damage: 13 }));
      yield 0.55;
    }
  },

  /** Quatre souvenirs de lui, là où Eon est passé, qui frappent l'un après l'autre. */
  *hier(boss) {
    const { scene, add, player, inside, floor } = kit(boss), blow = boss.stats.sweep ?? boss.stats.thrust ?? boss.stats.chop;
    yield* boss.ready('wind', 0.6, { glow: [10, -50], sound: 'souffle' });
    boss.enter('strike', 'cast');
    for (let i = 0; i < 6; i++) {
      const side = i % 2 ? 1 : -1, far = Math.max(26, blow.box[1] * 0.62);
      add(new Remembrance(scene, boss, blow, { x: inside(player.x + side * far), y: floor, facing: -side, delay: 0.7, tint: 0x9ab8ff }));
      yield 0.44;
    }
    yield 0.6;
  },

  /** Deux voies, un seul Eon : elles se croisent sous ses pieds. */
  *porion(boss) {
    const { scene, add, left, right, floor } = kit(boss);
    yield* boss.ready('whistle', 0.55, { glow: [6, -46], sound: 'sifflet' });
    boss.enter('strike', 'whistle');
    for (let i = 0; i < 4; i++) {
      const east = i % 2 > 0;
      add(new Cart(scene, east ? left : right, floor, east ? 1 : -1, { speed: 270 + i * 22, delay: 0.55, damage: 19 }));
      if (i === 3) add(new Cart(scene, east ? right : left, floor, east ? -1 : 1, { speed: 336, delay: 0.95, damage: 19 }));
      yield 0.78;
    }
    yield 0.7;
  },

  /** Tout glisse : une vague de chaque côté, et le sommet qui tombe là où elles se croisent. */
  *terril(boss) {
    const { scene, add, left, right, floor, wide } = kit(boss), mid = (left + right) / 2;
    yield* boss.ready('raise', 0.75, { glow: [0, -70], sound: 'eboulis' });
    boss.enter('strike', 'slam');
    for (let i = 0; i < 2; i++) {
      add(new Tide(scene, left + 6, floor, 1, { speed: 175, height: 30, damage: 17, end: mid - 10 }));
      add(new Tide(scene, right - 6, floor, -1, { speed: 175, height: 30, damage: 17, end: mid + 10 }));
      yield wide / 2 / 175 - 0.5;
      for (const d of [-1, 0, 1]) add(new Fall(scene, mid + d * 34, floor - 30, { delay: 0.6, damage: 18 }));
      yield 1.1;
    }
  },

  /** Un cachet après l'autre dans ses pas, et le courrier en travers. */
  *compagnie(boss) {
    const { scene, add, player, inside, left, right, floor } = kit(boss);
    yield* boss.ready('vote', 0.6, { glow: [0, -50], sound: 'tampon' });
    boss.enter('strike', 'vote');
    for (let i = 0; i < 7; i++) {
      add(new Stamp(scene, inside(player.x + player.body.velocity.x * 0.25), floor - 10, { delay: 0.7, width: 56, damage: 20 }));
      if (i % 3 === 2) { const east = player.x < (left + right) / 2; add(new Sheet(scene, east ? right : left, floor - 20, east ? -1 : 1, { speed: 190, damage: 14 })); }
      yield 0.42;
    }
    yield 0.7;
  },

  /** Trois volées. Le son part d'elle, et il part aussi des murs. */
  *colere(boss) {
    const { scene, add, left, right, floor, fx } = kit(boss);
    yield* boss.ready('raise', 0.7, { glow: [0, -70], sound: 'glas' });
    for (let i = 0; i < 3; i++) {
      boss.enter('strike', 'slam');
      boss.sound('glas');
      fx.shake(4, 0.3);
      for (const d of [-1, 1]) add(new Tremor(scene, boss.x + d * 26, floor, d, { reach: 420, speed: 200, damage: 15, tint: 0xffd890 }));
      yield 0.5;
      add(new Surge(scene, left + 10, floor, 1, { reach: 380, speed: 220, damage: 15 }));
      add(new Surge(scene, right - 10, floor, -1, { reach: 380, speed: 220, damage: 15 }));
      yield 0.85;
    }
  },

  /** La mèche : elle court vers lui, et tout saute derrière elle. */
  *grisou(boss) {
    const { scene, add, player, left, right, floor } = kit(boss);
    yield* boss.ready('breathe', 0.7, { glow: [0, -40], sound: 'souffle' });
    boss.enter('strike', 'clap');
    for (const dir of player.x < (left + right) / 2 ? [1, -1] : [-1, 1]) {
      let x = dir > 0 ? left + 20 : right - 20;
      for (; dir > 0 ? x < right : x > left; x += dir * 56) { add(new Blast(scene, x, floor - 22, { delay: 0.72, radius: 40, damage: 20 })); yield 0.15; }
      yield 0.6;
    }
  },

  /** Clac. Clac. Clac. Du sol, du plafond, et de plus en plus vite. */
  *mains(boss) {
    const { scene, add, player, inside, floor } = kit(boss);
    yield* boss.ready('clench', 0.65, { glow: [0, -40], sound: 'poing' });
    for (let i = 0; i < 7; i++) {
      add(new Clutch(scene, inside(player.x + player.body.velocity.x * 0.2), floor, { delay: 0.72 - i * 0.03, damage: 18, reach: 66 }));
      boss.sound('hit-pierre');
      yield 0.62 - i * 0.045;
    }
    yield 0.7;
  },

  /** Il n'a rien à lui. Il a gardé quelque chose de chacun. */
  *'grand-silence'(boss) {
    const { fx } = kit(boss), all = ['gardien', 'reine', 'silence', 'coeur', 'allumeur', 'porion', 'colere', 'grisou'].filter((id) => id !== boss.borrowed), id = all[Math.floor(Math.random() * all.length)];
    boss.borrowed = id;
    fx.spell('sceau', boss.scene.player.x, boss.field.floor - 30, 'lune', { scale: 1.6, back: true });
    // Les gestes d'un autre, avec son corps à lui.
    const enter = boss.enter, { ready } = boss;
    const own = (anim) => (anim in boss.sheet.anims ? anim : 'raise');
    boss.enter = (state, anim) => enter.call(boss, state, own(anim));
    boss.ready = (anim, seconds, more) => ready.call(boss, own(anim), seconds, more);
    try { yield* SECONDS[id](boss); } finally { delete boss.enter; delete boss.ready; }
  },
};
