import { save } from '../core/save.js';
import { audio } from '../core/audio.js';
import { ROOMS } from '../data/rooms/index.js';
import { TILE } from '../data/constants.js';
import { route } from '../data/route.js';
import { survey, LOCK } from '../world/atlas.js';
import { h } from './dom.js';

// Signes de la carte, dessinés pixel par pixel. # : couleur, + : reflet, - : ombre.
const SIGNS = {
  lanterne: [['#ffc45a', '#fff3c4', '#a85a24'], '   -   ', '  ---  ', ' -###- ', ' #+++# ', ' #+++# ', ' -###- ', '  ---  '],
  eteinte: [['#5b6a8c', '#8fa0c0', '#36415f'], '   -   ', '  ---  ', ' -###- ', ' #   # ', ' #   # ', ' -###- ', '  ---  '],
  tresor: [['#f6eed8', '#ffffff', '#8f86a0'], '   +   ', '  +#+  ', ' +###- ', '  ##-  ', '   -   '],
  inconnu: [['#f6eed8', '#ffffff', '#8f86a0'], ' ####  ', '##  ## ', '    ## ', '   ##  ', '  ##   ', '       ', '  ##   '],
  boss: [['#f0705a', '#ffd0b0', '#7a1c34'], ' ##### ', '#######', '#--#--#', '#--#--#', '#######', ' #-#-# ', ' #-#-# '],
  vaincu: [['#ffc45a', '#fff3c4', '#a85a24'], '   #   ', ' # # # ', '  ###  ', '### ###', '  ###  ', ' # # # ', '   #   '],
  barque: [['#e0ab62', '#ffe2b0', '#7a4a24'], '    +  ', '    ++ ', '    +++', '    +  ', '#   +  #', '########', ' ------ '],
  but: [['#ec7150', '#fff3c4', '#7a1c34'], '-##    ', '-####  ', '-######', '-####  ', '-##    ', '-      ', '-      ', '+++    '],
  trone: [['#f0d274', '#fff3c4', '#8a5a24'], '#  #  #', '## # ##', '#######', ' ##### ', ' #---# ', ' ##### ', ' #   # '],
};
const NAMES = { but: 'Prochaine étape', lanterne: 'Lanterne', eteinte: 'Lanterne éteinte', tresor: 'Repéré, pas pris', inconnu: 'Inexploré', boss: 'Gardien', vaincu: 'Éclat repris', barque: 'Quai', trone: 'Trône' };
const LOCKS = { weapon: 'Ronces', onde: 'Herse', dash: 'Voile', griffe: 'Cicatrice', vision: 'Mur du passé', suspens: 'Hachoir', braise: 'Toile d’ombre', double: 'Grille à deux', canari: 'Porte à clochette', heure: 'Porte sans heure' };
const ZOOMS = [1.5, 2, 3, 4, 6];
const STRANDED = { combat: 'Pas en plein combat', pied: 'Pose d’abord les pieds au sol', reve: null };
const PAN = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] };

function sign(kind) {
  const [[main, light, dark], ...rows] = SIGNS[kind], c = h('canvas', { width: Math.max(...rows.map((r) => r.length)), height: rows.length }), g = c.getContext('2d');
  rows.forEach((row, y) => [...row].forEach((k, x) => { if (k !== ' ') { g.fillStyle = { '#': main, '+': light, '-': dark }[k]; g.fillRect(x, y, 1, 1); } }));
  return c;
}

/** La carte du monde : on la fait glisser, on s'en approche, elle ne montre que ce qu'Eon a vu. */
export class MapScreen {
  /** `voyage` : appelé avec la lanterne { room, id } où Eon veut aller. */
  constructor(root, voyage) {
    this.root = root;
    this.voyage = voyage;
    this.button = root.querySelector('.voyage');
    this.button.addEventListener('click', () => this.go());
    this.canvas = root.querySelector('canvas');
    this.middle = 0.56;                     // le titre occupe le haut : le centre de la carte est un peu plus bas
    this.title = root.querySelector('.where');
    this.legend = root.querySelector('.legend');
    this.signs = Object.fromEntries(Object.keys(SIGNS).map((k) => [k, sign(k)]));
    this.keys = new Set();
    this.fingers = new Map();
    this.open = false;
    root.querySelector('[data-zoom="1"]').addEventListener('click', () => this.zoom(1));
    root.querySelector('[data-zoom="-1"]').addEventListener('click', () => this.zoom(-1));
    window.addEventListener('keydown', (e) => {
      if (!this.open || e.ctrlKey || e.metaKey || e.altKey) return;
      if (PAN[e.code]) { e.preventDefault(); if (this.ports && e.code.startsWith('Arrow')) this.hop(...PAN[e.code]); else this.keys.add(e.code); }
      else if (['NumpadAdd', 'Equal', 'PageUp'].includes(e.code) || e.key === '+') this.zoom(1);
      else if (['NumpadSubtract', 'Minus', 'PageDown'].includes(e.code) || e.key === '-') this.zoom(-1);
    });
    window.addEventListener('keyup', (e) => this.keys.delete(e.code));
    this.canvas.addEventListener('wheel', (e) => { e.preventDefault(); if (performance.now() - (this.wheel ?? 0) > 120) { this.wheel = performance.now(); this.zoom(e.deltaY < 0 ? 1 : -1, e); } }, { passive: false });
    this.canvas.addEventListener('pointerdown', (e) => { this.canvas.setPointerCapture(e.pointerId); this.fingers.set(e.pointerId, [e.clientX, e.clientY]); this.gap = this.#gap(); this.pressed = this.fingers.size === 1 ? [e.clientX, e.clientY] : null; });
    this.canvas.addEventListener('pointermove', (e) => this.#drag(e));
    this.canvas.addEventListener('pointerup', (e) => { if (this.pressed && Math.hypot(e.clientX - this.pressed[0], e.clientY - this.pressed[1]) < 9) this.#touch(e); });
    for (const type of ['pointerup', 'pointercancel']) this.canvas.addEventListener(type, (e) => { this.fingers.delete(e.pointerId); this.gap = this.#gap(); });
  }

  /** `eon` : sa position dans la salle, en pixels du jeu ; `eon.harbor` : la lanterne près de lui ; `eon.stranded` : ce qui l'empêche de voyager. */
  show(eon) {
    this.open = true;
    this.keys.clear(); this.fingers.clear();
    this.world = survey();
    const { map } = ROOMS[save.data.room];
    this.eon = { x: map.x + eon.x / TILE, y: map.y + eon.y / TILE - 1.5 };
    this.level = innerWidth < 700 ? 1 : 2;
    this.view = { ...this.eon };
    this.near = null;
    this.route = route();
    const goal = this.route?.at;
    this.goalAt = goal ? { x: goal.room.map.x + goal.x, y: goal.room.map.y + goal.y } : null;
    this.#harbor(eon);
    if (this.home) this.#widen();
    this.scale = ZOOMS[this.level];
    this.push = [0, 0];
    const kinds = new Set([...this.world.marks.map((m) => m.kind), this.goalAt ? 'but' : null]), powers = [...new Set(this.world.marks.filter((m) => m.kind === 'lock').map((m) => m.power))];
    this.legend.replaceChildren(h('li', {}, h('i', { class: 'you' }), 'Eon'), ...Object.keys(NAMES).filter((k) => kinds.has(k)).map((k) => h('li', {}, this.#copy(k), NAMES[k])),
      ...powers.map((p) => h('li', {}, h('i', { style: `--ink: ${LOCK[p]}` }), LOCKS[p])));
    let last = performance.now();
    const loop = (now) => { if (!this.open) return; this.#step(Math.min(0.05, (now - last) / 1000)); last = now; this.#draw(now / 1000); requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }

  hide() { this.open = false; }

  // --- Voyager ----------------------------------------------------------------------

  /** La carte sert à voyager : on saute de flamme en flamme, sauf s'il ne reste que celle d'à côté. */
  #harbor({ harbor, stranded }) {
    const lit = this.world.marks.filter((m) => m.kind === 'lanterne'), roads = lit.some((m) => m.id !== harbor?.id);
    this.ports = roads && !stranded ? lit : null;
    this.home = this.ports?.find((m) => m.id === harbor?.id) ?? null;
    this.port = this.home;
    this.root.classList.toggle('sailing', !!this.ports);
    this.button.hidden = !roads || (!this.ports && !STRANDED[stranded]);
    if (!this.ports) {
      this.button.textContent = STRANDED[stranded] ?? '';
      this.button.classList.add('idle');
      this.button.setAttribute('aria-disabled', 'true');
    }
    this.#aim();
  }

  /** Pour voyager, on recule jusqu'à voir la lanterne la plus proche. */
  #widen() {
    const goal = this.ports.filter((m) => m !== this.home).reduce((a, b) => (Math.hypot(a.x - this.home.x, a.y - this.home.y) < Math.hypot(b.x - this.home.x, b.y - this.home.y) ? a : b));
    const seen = () => Math.abs(goal.x - this.view.x) * ZOOMS[this.level] < innerWidth / 2 - 40 && Math.abs(goal.y - this.view.y) * ZOOMS[this.level] < innerHeight / 2 - 90;
    while (this.level > 0 && !seen()) this.level--;
  }

  /** Ce qu'il faut choisir en ouvrant la carte. */
  get first() { return this.ports ? this.button : null; }

  #aim() {
    if (!this.ports) return;
    const here = this.port === this.home;       // aussi quand rien n'est encore choisi
    this.button.textContent = here ? 'Choisis une lanterne' : 'Voyager';
    this.button.classList.toggle('idle', here);
    this.button.setAttribute('aria-disabled', String(here));
    this.near = null;                       // la légende du haut change de sujet
  }

  #pick(port) {
    if (!port || port === this.port) return;
    this.port = port;
    this.goal = { x: port.x, y: port.y };
    audio.play('move');
    this.#aim();
    this.button.focus({ preventScroll: true });
  }

  /** Lanterne suivante dans une direction. */
  hop(dx, dy) {
    const { port } = this, from = port ?? this.eon, side = (m) => { const x = m.x - from.x, y = m.y - from.y, along = x * dx + y * dy, off = Math.abs(x * dy) + Math.abs(y * dx); return along > 1 ? along + off * 1.8 : Infinity; };
    const goal = this.ports.filter((m) => m !== port).reduce((a, b) => (side(b) < side(a) ? b : a));
    if (side(goal) < Infinity) this.#pick(goal);
    else if (!port) this.#pick(this.ports.reduce((a, b) => (Math.hypot(b.x - from.x, b.y - from.y) < Math.hypot(a.x - from.x, a.y - from.y) ? b : a)));      // rien par là : la plus proche
  }

  /** En route. */
  go() {
    if (!this.ports || this.port === this.home) { audio.play('vide'); return; }
    this.voyage({ room: this.port.room.id, id: this.port.id });
  }

  #touch(e) {
    if (!this.ports) return;
    const box = this.canvas.getBoundingClientRect(), x = (e.clientX - box.left - box.width / 2) / this.scale + this.view.x, y = (e.clientY - box.top - box.height * this.middle) / this.scale + this.view.y;
    const gap = (m) => Math.hypot(m.x - x, m.y - y), near = this.ports.reduce((a, b) => (gap(b) < gap(a) ? b : a));
    if (gap(near) * this.scale < 34) this.#pick(near);
  }

  #copy(kind) { const from = this.signs[kind], c = h('canvas', { width: from.width, height: from.height }); c.getContext('2d').drawImage(from, 0, 0); return c; }
  #gap() { const [a, b] = [...this.fingers.values()]; return b ? Math.hypot(a[0] - b[0], a[1] - b[1]) : 0; }

  zoom(step) {
    const level = Math.max(0, Math.min(ZOOMS.length - 1, this.level + step));
    if (level !== this.level) { this.level = level; audio.play('move'); }
  }

  #drag(e) {
    const finger = this.fingers.get(e.pointerId);
    if (!finger) return;
    const share = this.fingers.size;
    this.goal = null;
    this.view.x -= (e.clientX - finger[0]) / this.scale / share; this.view.y -= (e.clientY - finger[1]) / this.scale / share;
    this.fingers.set(e.pointerId, [e.clientX, e.clientY]);
    const gap = this.#gap();
    if (gap && this.gap && Math.abs(Math.log(gap / this.gap)) > 0.32) { this.zoom(gap > this.gap ? 1 : -1); this.gap = gap; }
  }

  #step(dt) {
    let [dx, dy] = this.push;
    for (const k of this.keys) { dx += PAN[k][0]; dy += PAN[k][1]; }
    const { view, world, goal } = this;
    if (dx || dy) this.goal = null;
    else if (goal) { const k = Math.min(1, dt * 9); view.x += (goal.x - view.x) * k; view.y += (goal.y - view.y) * k; }
    view.x += dx * dt * 420 / this.scale; view.y += dy * dt * 420 / this.scale;
    this.scale += (ZOOMS[this.level] - this.scale) * Math.min(1, dt * 14);
    // On ne perd pas la carte de vue.
    view.x = Math.max(Math.min(...world.rooms.map((r) => r.x)), Math.min(Math.max(...world.rooms.map((r) => r.x + r.room.width)), view.x));
    view.y = Math.max(Math.min(...world.rooms.map((r) => r.y)), Math.min(Math.max(...world.rooms.map((r) => r.y + r.room.height)), view.y));
  }

  #draw(time) {
    const { canvas, view, world, scale } = this, dpr = Math.min(2, devicePixelRatio || 1), W = canvas.clientWidth, H = canvas.clientHeight;
    if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) { canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); }
    const g = canvas.getContext('2d'), at = (x, y) => [(x - view.x) * scale + W / 2, (y - view.y) * scale + H * this.middle];
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    g.imageSmoothingEnabled = false;
    // Les chemins d'une région à l'autre
    g.strokeStyle = '#66759c'; g.lineWidth = 2; g.setLineDash([3, 5]);
    for (const [ax, ay, bx, by] of world.links) { if (Math.hypot(ax - bx, ay - by) < 3) continue; g.beginPath(); g.moveTo(...at(ax, ay)); g.lineTo(...at(bx, by)); g.stroke(); }
    g.setLineDash([]);
    for (const r of world.rooms) { const [x, y] = at(r.x, r.y); g.drawImage(r.canvas, x, y, r.room.width * scale, r.room.height * scale); }
    for (const m of world.marks) if (m.kind === 'lock') this.#lock(g, m, at, time);
    const k = scale < 2 ? 1.5 : scale < 4 ? 2 : 3;
    for (const m of world.marks) {
      if (m.kind === 'lock') continue;
      const s = this.signs[m.kind], [x, y] = at(m.x, m.y), lift = m.kind === 'inconnu' ? Math.sin(time * 3 + m.x) * 2 : 0, w = s.width * k, hh = s.height * k;
      g.fillStyle = 'rgb(4 5 15 / 0.55)'; g.fillRect(Math.round(x - w / 2) - 2, Math.round(y - hh / 2 + lift) - 2, w + 4, hh + 4);
      g.drawImage(s, Math.round(x - w / 2), Math.round(y - hh / 2 + lift), w, hh);
    }
    this.#eon(g, at(this.eon.x, this.eon.y), time);
    if (this.goalAt) this.#flag(g, at(this.goalAt.x, this.goalAt.y), k, W, H, time);
    if (this.port) this.#ring(g, at(this.port.x, this.port.y), k, time);
    this.#caption();
  }

  /** Un passage fermé : une barre de la couleur du pouvoir, qui bat quand Eon sait l'ouvrir. */
  #lock(g, { x, y, w, h: tall, power, can }, at, time) {
    const upright = tall >= w, [cx, cy] = at(x, y), long = Math.max(8, Math.max(tall, w) * this.scale), thin = 4;
    g.globalAlpha = can ? 0.65 + 0.35 * Math.sin(time * 5) : 1;
    g.fillStyle = '#04050f'; g.fillRect(cx - (upright ? thin : long) / 2 - 1.5, cy - (upright ? long : thin) / 2 - 1.5, (upright ? thin : long) + 3, (upright ? long : thin) + 3);
    g.fillStyle = LOCK[power]; g.fillRect(cx - (upright ? thin : long) / 2, cy - (upright ? long : thin) / 2, upright ? thin : long, upright ? long : thin);
    g.globalAlpha = 1;
  }

  /** Le fanion de la prochaine étape ; hors de l'écran, une flèche au bord dit de quel côté chercher. */
  #flag(g, [x, y], k, W, H, time) {
    const s = this.signs.but, w = s.width * k, tall = s.height * k, m = 46, top = 120, px = Math.max(m, Math.min(W - m, x)), py = Math.max(top, Math.min(H - 96, y));
    const away = px !== x || py !== y, beat = Math.sin(time * 4), left = Math.round(px - w / 2), up = Math.round(py - tall / 2 + beat * 1.5);
    g.strokeStyle = '#ec7150'; g.lineWidth = 2;
    g.globalAlpha = 1 - (time % 1.8) / 1.8;
    g.beginPath(); g.arc(px, py, 8 + (time % 1.8) * 14, 0, 7); g.stroke();
    g.globalAlpha = 1;
    g.fillStyle = '#04050f'; g.fillRect(left - 3, up - 3, w + 6, tall + 6);
    g.drawImage(s, left, up, w, tall);
    if (!away) return;
    g.save();
    g.translate(px, py); g.rotate(Math.atan2(y - py, x - px)); g.translate(tall / 2 + 10 + beat * 2, 0);
    g.fillStyle = '#04050f'; g.beginPath(); g.moveTo(12, 0); g.lineTo(-4, -10); g.lineTo(-4, 10); g.fill();
    g.fillStyle = '#ec7150'; g.beginPath(); g.moveTo(9, 0); g.lineTo(-2, -7); g.lineTo(-2, 7); g.fill();
    g.restore();
  }

  /** Ce que la carte dit tout en bas du titre : le chemin de la prochaine étape. */
  get #way() { return this.route ? h('span', { class: 'way' }, h('i', { 'aria-hidden': 'true' }), this.route.way) : null; }

  /** La lanterne choisie : quatre coins qui respirent autour d'elle. */
  #ring(g, [x, y], k, time) {
    const r = 6 * k + 3 + Math.sin(time * 5) * 1.5, long = 3 * k;
    g.fillStyle = '#fff3c4';
    for (const sx of [-1, 1]) for (const sy of [-1, 1]) { const cx = Math.round(x + sx * r), cy = Math.round(y + sy * r); g.fillRect(sx > 0 ? cx - long : cx, cy - 1, long, 3); g.fillRect(cx - 1, sy > 0 ? cy - long : cy, 3, long); }
  }

  #eon(g, [x, y], time) {
    g.strokeStyle = '#ffc45a'; g.lineWidth = 2;
    g.globalAlpha = 1 - (time % 1.6) / 1.6;
    g.beginPath(); g.arc(x, y, 7 + (time % 1.6) * 16, 0, 7); g.stroke();
    g.globalAlpha = 1;
    g.beginPath(); g.arc(x, y - 2, 6.5, 0.5, 5.6); g.stroke();
    g.fillStyle = '#04050f'; g.beginPath(); g.moveTo(x, y - 8); g.lineTo(x + 6, y + 7); g.lineTo(x - 6, y + 7); g.fill();
    g.fillStyle = '#ec7150'; g.beginPath(); g.moveTo(x, y - 6); g.lineTo(x + 4, y + 6); g.lineTo(x - 4, y + 6); g.fill();
    g.fillStyle = '#fff'; g.fillRect(x - 2, y - 1, 1.5, 2); g.fillRect(x + 1, y - 1, 1.5, 2);
  }

  /** La région au centre de l'écran, et ce qu'il en reste à voir. */
  #caption() {
    if (this.port) {
      if (this.near) return;
      const { port, home } = this, { room } = this.near = port;
      const nth = room.lanterns.findIndex((l) => l.id === port.id) + 1;
      this.title.replaceChildren(h('strong', {}, room.title), h('span', {}, port === home ? 'Tu es ici. Choisis une autre lanterne, la flamme t’y portera.' : `Lanterne ${nth} sur ${room.lanterns.length}. La flamme connaît le chemin.`), this.#way);
      return;
    }
    const { x, y } = this.view, gap = (r) => Math.hypot(Math.max(r.x - x, 0, x - r.x - r.room.width), Math.max(r.y - y, 0, y - r.y - r.room.height));
    const near = this.world.rooms.reduce((a, b) => (gap(b) < gap(a) ? b : a));
    if (near === this.near && this.title.childElementCount) return;
    this.near = near;
    this.title.replaceChildren(h('strong', {}, near.room.title), h('span', {}, `${Math.round(near.share * 100)} % exploré, lanternes ${near.lit} sur ${near.room.lanterns.length}. Le royaume entier : ${Math.round(this.world.done * 100)} %.`), this.#way);
  }
}
