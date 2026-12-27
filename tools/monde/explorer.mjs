// Explore le monde sans l'afficher : un petit Eon simulé essaie tous ses gestes
// depuis chaque appui, avec la vraie physique (data/player.js). On sait ainsi ce
// qui est accessible avec tels pouvoirs, et si une salle peut piéger le joueur.
import { PLAYER as P } from '../../src/data/player.js';
import { RoomGrid, SOLID, PLATFORM, SLAG } from '../../src/world/RoomGrid.js';
import { mirror } from '../../src/world/mirror.js';
import { BOUNCE } from '../../src/data/constants.js';

const T = 16, DT = 1 / 60, HALF = P.body.width / 2, TALL = P.body.height;
const key = (n) => `${n.kind}${n.x},${n.y}${n.side ?? ''}`;
const HANDS = 34, GRAB = P.filin.reach * 0.92, HOP = 172;            // un peu moins que le vrai geste : ce qu'on déclare possible doit être confortable

/** Salle telle qu'elle est avec ces pouvoirs : obstacles ouverts ou pleins. */
export class Place {
  constructor(room, caps, opened = () => false) {
    this.room = room;
    const grid = new RoomGrid(room);
    this.w = grid.width; this.h = grid.height;
    this.cells = grid.rows.map((r) => r.slice());
    const put = (x, y, w, h, v) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (this.cells[j]?.[i] !== undefined && (v !== PLATFORM || this.cells[j][i] !== SOLID)) this.cells[j][i] = v; };
    this.shut = [];
    for (const b of room.barriers ?? []) if (!opened(b, caps)) { put(b.x, b.y - b.h, b.w, b.h, SOLID); this.shut.push(b); }
    if (caps.has('vision')) for (const [x, y, w] of room.memories ?? []) put(x, y, w, 1, PLATFORM);
    for (const [x, y, w] of room.crumbles ?? []) put(x, y, w, 1, PLATFORM);
    // Un plateau mobile finit toujours par passer : on le pose partout sur son trajet.
    for (const m of room.movers ?? []) {
      // Une roue trop vive ne porte que si le temps s'arrête.
      if (m.orbit) { if (caps.has('suspens') || Math.abs(m.time) >= 6) for (let a = 0; a < 24; a++) put(Math.round(m.x + Math.cos(a / 24 * Math.PI * 2) * m.orbit[0] - m.w / 2), Math.round(m.y + Math.sin(a / 24 * Math.PI * 2) * m.orbit[0]), Math.max(1, Math.round(m.w)), 1, PLATFORM); continue; }
      const n = Math.max(Math.abs(m.to[0] - m.x), Math.abs(m.to[1] - m.y)); for (let i = 0; i <= n; i += 2) put(Math.round(m.x + (m.to[0] - m.x) * i / n), Math.round(m.y + (m.to[1] - m.y) * i / n), m.w, 1, PLATFORM); }
    // Une presse porte en haut de sa course ; figée, elle porte où elle s'est arrêtée.
    for (const [x, y, w, to] of room.presses ?? []) { put(x, y, w, 1, PLATFORM); if (caps.has('suspens')) for (let q = y + 1; q <= to - 2; q++) put(x, q, w, 1, PLATFORM); }
    this.drafts = caps.has('essor') ? (room.winds ?? []).filter((w) => w.lift) : [];
    this.deadly = new Set();
    const kill = (x, y, w, h) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.deadly.add(j * this.w + i); };
    for (const a of room.water ?? []) if (a.deep) kill(a.x, a.y, a.w, a.h);
    for (const [x, y, w] of room.thorns ?? []) kill(x, y - 1, w, 1);
    this.air = new Set();
    // Les marches de lumière du Clocher : il y en a toujours une sur deux, on finit par passer.
    for (const [x, y, w] of room.notes ?? []) put(x, y, w, 1, PLATFORM);
    // Une luciole : on ne s'y pose pas, mais on en repart. On compte un appui juste en dessous, un peu moins haut que le vrai geste.
    if (caps.has('ricochet')) for (const [x, y] of room.fireflies ?? []) put(Math.floor(x), Math.floor(y) + 1, 1, 1, PLATFORM);
    this.lift = room.tolls ? Math.sqrt(1.24) : 1;
    // Un anneau qui voyage passe partout sur son trajet.
    this.rings = !caps.has('filin') ? [] : (room.rings ?? []).flatMap((d) => { const r = Array.isArray(d) ? { x: d[0], y: d[1] } : d, n = r.to ? 4 : 0; return Array.from({ length: n + 1 }, (_, i) => ({ x: (r.x + (r.to ? (r.to[0] - r.x) * i / n : 0)) * T, y: (r.y + (r.to ? (r.to[1] - r.y) * i / n : 0)) * T })); });
    this.slag = caps.has('plongee') && this.cells.some((r) => r.includes(SLAG));
    this.springs = new Map((room.springs ?? []).map(([x, y]) => [`${Math.floor(x)},${y}`, true]));
  }

  at(x, y) { return this.cells[y]?.[x] ?? SOLID; }
  solid(x, y) { const t = this.at(x, y); return t === SOLID || t === SLAG; }
  loose(x, y) { return this.at(x, y) === SLAG; }
  /** Rien de solide entre deux points. */
  clear(x, y, r) { const n = Math.ceil(Math.hypot(r.x - x, r.y - y) / 10); for (let i = 1; i < n; i++) if (this.solid(Math.floor((x + (r.x - x) * i / n) / T), Math.floor((y + (r.y - y) * i / n) / T))) return false; return true; }
  draft(x, y) { return this.drafts.find((d) => x >= d.x && x < d.x + d.w && y >= d.y && y < d.y + d.h); }
  floor(x, y) { return this.at(x, y) >= 0; }
  free(x, y) { for (const px of [x - HALF, x + HALF - 0.01]) for (const py of [y - TALL, y - TALL / 2, y - 0.01]) if (this.solid(Math.floor(px / T), Math.floor(py / T))) return false; return true; }
  stands(x, y) { return this.floor(x, y) && !this.solid(x, y - 1) && !this.solid(x, y - 2) && !this.deadly.has((y - 1) * this.w + x); }

  /** Un saut passe-t-il assez près de ce point ? */
  brushes(x, y) { for (let j = Math.floor(y - 0.8); j <= Math.floor(y + 0.8); j++) for (let i = Math.floor(x - 0.8); i <= Math.floor(x + 0.8); i++) if (this.air.has(j * this.w + i)) return true; return false; }

  /** Lancé d'ici, tout droit, l'oiseau frôle-t-il la clochette ? */
  chirp(n, bell) {
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, -1], [0, 1]]) for (let i = 0, x = n.x, y = n.y - 2; i < 33 && !this.solid(x, y); i++, x += dx, y += dy) if (Math.hypot(x + 0.5 - bell.x, y + 0.5 - bell.y) < 2.8) return true;
    return false;
  }

  /** Pose Eon sur le premier appui sous (x, y). */
  settle(x, y) { x = Math.floor(x); y = Math.round(y); while (y < this.h && !this.stands(x, y)) y++; return y < this.h ? { kind: 's', x, y } : null; }

  /** Tous les appuis atteints depuis `starts`. Renvoie Map(clé → nœud), et les arêtes si demandé. `seen` : ce qu'on connaît déjà. */
  flood(starts, caps, edges = null, seen = new Map()) {
    const todo = [];
    const visit = (n, from) => { if (!n) return; const k = key(n); if (edges && from) { if (!edges.has(k)) edges.set(k, new Set()); edges.get(k).add(key(from)); } if (!seen.has(k)) { seen.set(k, n); todo.push(n); } };
    // Arrivé en l'air (d'une autre époque, ou d'en dessous), il n'a encore aucun appui : seuls comptent ceux où il retombe.
    for (const s of starts) { if (s?.fall) { for (const m of this.moves(s, caps)) visit(m); } else visit(s); }
    while (todo.length) { const n = todo.pop(); for (const m of this.moves(n, caps)) visit(m, n); }
    return seen;
  }

  /** Tout ce qu'Eon peut faire depuis un appui. */
  *moves(n, caps) {
    if (n.kind === 'r') {
      // Suspendu : on passe à l'anneau voisin, ou l'on se lance.
      const r = this.rings[n.x];
      for (let i = 0; i < this.rings.length; i++) { const o = this.rings[i], dx = o.x - r.x, dy = o.y - r.y, far = Math.hypot(dx, dy); if (i !== n.x && far > 30 && far < GRAB + 62 && dy > -118 && this.clear(r.x, r.y, o)) yield { kind: 'r', x: i, y: 0 }; }
      for (const side of [-1, 1]) for (const [angle, speed] of [[0.6, 300], [1, 330], [1.25, 330], [0, 0]]) {
        const long = 78, px = [r.x + side * Math.sin(angle) * long, r.y + Math.cos(angle) * long + HANDS];
        if (!this.free(...px) || !this.clear(px[0], px[1] - HANDS, r)) continue;
        const vx = side * Math.cos(angle) * speed * P.filin.fling, vy = speed ? -Math.sin(angle) * speed * P.filin.fling * 0.92 - HOP : 0;
        for (const dir of [side, 0]) for (const [dbl, dash] of this.#extras(caps)) yield* this.fly({ kind: 's', x: 0, y: 0 }, { dir, run: 1, vy, px, vx, dbl, dash, off: n.x }, caps);
      }
      return;
    }
    if (n.kind === 'd') {
      // Dans le schiste : on nage partout, et l'on jaillit par chaque bord.
      for (const [dx, dy] of [[0, -1], [0, 1], [1, 0], [-1, 0]]) {
        const x = n.x + dx, y = n.y + dy, px = [(x + 0.5) * T, dy > 0 ? y * T + TALL + 1 : (y + 1) * T - (dy < 0 ? 0 : 4)];
        if (this.loose(x, y)) { yield { kind: 'd', x, y }; continue; }
        if (this.solid(x, y) || !this.free(px[0], px[1])) continue;
        const vy = dy < 0 ? -500 : dy > 0 ? 260 : -150;
        for (const dir of dx ? [dx] : [-1, 0, 1]) for (const [dbl, dash] of this.#extras(caps)) yield* this.fly({ kind: 's', x, y }, { dir, run: 1, vy, px, vx: dx ? dx * 300 : dir * 150, dbl, dash }, caps);
      }
      return;
    }
    if (n.kind === 's' && this.slag) for (const [dx, dy] of [[0, 0], [1, -1], [-1, -1]]) if (this.loose(n.x + dx, n.y + dy)) yield { kind: 'd', x: n.x + dx, y: n.y + dy };
    if (n.fall) { for (const dir of [-1, 0, 1]) for (const [dbl, dash] of dir && caps.has('saut') ? [[0, 0], [0.34, 0]] : [[0, 0]]) yield* this.fly(n, { dir, run: 1, vy: 0, dbl, dash, px: n.px }, caps); return; }
    if (n.kind === 'a') {
      // Porté par le vent : il glisse d'une case à l'autre, et quitte la colonne quand il veut.
      const d = this.draft(n.x, n.y);
      for (const [dx, dy] of [[0, -1], [0, 1], [1, 0], [-1, 0]]) { const x = n.x + dx, y = n.y + dy; if (this.draft(x, y) && !this.solid(x, y) && !this.solid(x, y - 1)) yield { kind: 'a', x, y }; }
      const top = n.y <= d.y + 1, edge = !this.draft(n.x + 1, n.y) || !this.draft(n.x - 1, n.y);
      if (top || edge) for (const dir of [-1, 0, 1]) for (const sail of [0, 1]) for (const [dbl, dash] of this.#extras(caps, true)) yield* this.fly({ kind: 's', x: n.x, y: n.y }, { dir, run: 1, vy: top ? -Math.min(230, d.lift) : -40, dbl, dash, sail, off: d }, caps);
      return;
    }
    const sails = caps.has('essor') ? [0, 1] : [0];
    if (n.kind === 's') {
      if (sails[1] && this.draft(n.x, n.y - 1) && !this.solid(n.x, n.y - 2)) yield { kind: 'a', x: n.x, y: n.y - 1 };
      for (const d of [-1, 1]) {
        if (this.stands(n.x + d, n.y)) yield { kind: 's', x: n.x + d, y: n.y };
        else if (!this.solid(n.x + d, n.y - 1) && !this.solid(n.x + d, n.y - 2)) for (const run of [0, 1]) for (const sail of sails) for (const [dbl, dash] of this.#extras(caps, true)) yield* this.fly(n, { dir: d, run, vy: 0, step: true, dbl, dash, sail }, caps);
      }
      if (this.at(n.x, n.y) === PLATFORM) for (const dir of [-1, 0, 1]) yield* this.fly(n, { dir, run: 0, vy: 60, drop: n.y }, caps);
      const spring = this.springs.has(`${n.x},${n.y}`);
      for (const dir of [-1, 0, 1]) for (const run of dir ? [0, 1] : [0]) for (const sail of sails) for (const [dbl, dash] of this.#extras(caps, !!sail)) {
        yield* this.fly(n, { dir, run, vy: -P.jumpSpeed * this.lift, dbl, dash, sail }, caps);
        if (spring) yield* this.fly(n, { dir, run, vy: -BOUNCE, dbl, dash }, caps);
        if (dir && !dbl && !dash && !sail) yield* this.fly(n, { dir, run, vy: -P.jumpSpeed, late: 0.3 }, caps);
      }
    } else for (const back of [0, 1]) for (const run of [0, 1]) for (const [dbl, dash] of this.#extras(caps)) yield* this.fly(n, { dir: back ? n.side : -n.side, run, vy: -P.wall.jumpY, wall: n.side, dbl, dash }, caps);
  }

  *#extras(caps, brief = false) {
    yield [0, 0];
    if (caps.has('saut')) { yield [0.34, 0]; if (!brief) yield [0.62, 0]; }
    if (caps.has('dash')) { yield [0, 0.36]; if (!brief) yield [0, 0.6]; }
    if (caps.has('saut') && caps.has('dash')) { yield [0.36, 0.78]; if (!brief) { yield [0.36, 1.05]; yield [0.62, 0.36]; } }
  }

  /** Un vol, image par image, jusqu'à l'appui suivant. */
  *fly(from, { dir, run, vy, dbl = 0, dash = 0, drop = 0, wall = 0, step = false, late = 0, sail = 0, off = null, px = null, vx: thrown = 0 }, caps) {
    let x = px ? px[0] : (from.x + 0.5) * T, y = px ? px[1] : from.y * T, vx = 0, t = 0, dashing = 0;
    const caught = new Set([off]);
    if (from.kind === 'w') { x = from.side > 0 ? (from.x + 1) * T - HALF : from.x * T + HALF; y = from.y * T + 14; vx = -wall * P.wall.jumpX; } else if (thrown) vx = thrown; else if (dir && !late) vx = dir * (run ? P.runSpeed : P.walkSpeed);
    if (step) x += dir * 9;
    const top = run ? P.runSpeed : P.walkSpeed;
    let hands = y - P.ledge.hands;
    for (; t < (sail ? 11 : 5); t += DT) {
      const axis = wall && t < P.wall.lock ? -wall : late && t < late ? 0 : dir;
      if (dbl && t >= dbl && t < dbl + DT) vy = -P.doubleJumpSpeed;
      if (dash && t >= dash && t < dash + DT && (axis || dir)) dashing = P.dash.time;
      if (dashing > 0) { dashing -= DT; vx = (axis || dir) * P.dash.speed; vy = 0; if (dashing <= 0) vx = (axis || dir) * P.dash.exit; }
      else {
        const goal = axis * top, rate = thrown && t < P.soar && Math.sign(vx) === axis ? 20 * DT : (axis ? P.airAccel * (Math.sign(vx) === -axis ? P.turnBoost : 1) : P.airDecel) * DT;
        vx = vx < goal ? Math.min(goal, vx + rate) : Math.max(goal, vx - rate);
        if (sail && vy > 0 && t > dbl) vy = Math.min(vy + 9, P.glide);
        else vy = Math.min(P.maxFall, vy + (Math.abs(vy) < P.apexThreshold ? P.gravityApex : vy < 0 ? P.gravityUp : P.gravityDown) * DT);
      }
      // Horizontal
      let touch = 0; const nx = x + vx * DT, s = Math.sign(vx);
      if (s) { const col = Math.floor((nx + s * HALF - (s > 0 ? 0.01 : 0)) / T); let hit = false; for (let r = Math.floor((y - TALL + 0.01) / T); r <= Math.floor((y - 0.01) / T); r++) if (this.solid(col, r)) hit = true; if (hit) { x = s > 0 ? col * T - HALF : (col + 1) * T + HALF; vx = 0; touch = s; } else x = nx; }
      // Vertical
      const ny = y + vy * DT, l = Math.floor((x - HALF + 0.5) / T), r = Math.floor((x + HALF - 0.5) / T);
      if (vy < 0) { const row = Math.floor((ny - TALL) / T); if (this.solid(l, row) || this.solid(r, row)) { y = (row + 1) * T + TALL; vy = 0; if (this.slag) { const c = Math.floor(x / T); if (this.loose(c, row)) yield { kind: 'd', x: c, y: row }; } } else y = ny; }
      else {
        const row = Math.floor(ny / T), was = Math.floor((y - 0.01) / T);
        let land = null;
        for (let q = was + 1; q <= row && land === null; q++) for (const c of [l, r]) if ((this.solid(c, q) || (this.at(c, q) === PLATFORM && q !== drop)) && land === null) land = { c, q };
        if (land) {
          const c = Math.floor(x / T), good = [c, land.c].find((i) => this.stands(i, land.q));
          if (good !== undefined) yield { kind: 's', x: good, y: land.q };
          return;
        }
        y = ny;
      }
      const cx = Math.floor(x / T), cy = Math.floor((y - 3) / T);
      if (y > this.h * T + 8 || this.deadly.has(cy * this.w + cx)) return;
      this.air.add(Math.floor((y - 11) / T) * this.w + cx);
      for (let i = 0; i < this.rings.length; i++) { const r = this.rings[i], hy = y - HANDS; if (!caught.has(i) && r.y - hy <= 8 && Math.hypot(r.x - x, r.y - hy) < GRAB && this.clear(x, hy, r)) { caught.add(i); yield { kind: 'r', x: i, y: 0 }; } }
      if (this.slag && t > 0.12 && (touch || dir)) { const sx = Math.floor((x + (touch || dir) * (HALF + 6)) / T), sy = Math.floor((y - 11) / T); if (this.loose(sx, sy)) yield { kind: 'd', x: sx, y: sy }; }
      if (sail && t > dbl) { const d = this.draft(cx, Math.floor((y - 16) / T)); if (d && d !== off) { yield { kind: 'a', x: cx, y: Math.floor((y - 16) / T) }; return; } }
      // Rebord, mur
      const now = y - P.ledge.hands;
      if (touch && touch === axis && vy > -30) {
        const col = Math.floor((x + touch * (HALF + 4)) / T);
        for (let q = Math.ceil((hands - 3) / T); q <= Math.floor((now + 3) / T); q++) if (this.solid(col, q) && !this.solid(col, q - 1) && !this.solid(col, q - 2) && [-1, 0, 1, 2].every((d) => !this.solid(cx, q + d))) { if (this.stands(col, q)) yield { kind: 's', x: col, y: q }; return; }
        const rw = Math.floor((y - 14) / T);
        if (vy > 0 && touch !== wall && this.solid(col, rw) && this.solid(col, Math.floor((y - 3) / T))) yield { kind: 'w', x: touch > 0 ? cx : cx, y: rw, side: touch };
      }
      hands = now;
    }
  }
}

const near = (nodes, x, y, rx = 1.6, ry = 1.2) => { for (const n of nodes.values()) if (n.kind === 's' && Math.abs(n.x + 0.5 - x) <= rx && Math.abs(n.y - y) <= ry) return n; return null; };

/** Obstacle ouvert avec ces pouvoirs ? Les herses attendent en plus que leur cristal soit à portée. */
const NEEDS = { ronces: 'arme', voile: 'dash', cicatrice: 'griffe', mur: 'vision', herse: 'onde', toile: 'braise', hachoir: 'suspens', heure: 'heure', creux: 'fosse', scelle: 'mure', dalle: 'glas' };
export const LETTERS = ['lettre-a', 'lettre-u', 'lettre-b', 'lettre-e'];

/**
 * Parcourt tout le monde. `without` : pouvoirs interdits. Renvoie ce qui a été
 * trouvé, dans l'ordre, et les appuis atteints dans chaque salle.
 */
export function explore(ROOMS, { without = [], start = 'seuil', caps = [], shards = 4, visited = null } = {}) {
  const have = new Set(caps), found = new Set(), order = [], entries = new Map([[start, [ROOMS[start].spawn]]]), rung = new Set(), reached = new Map();
  const take = (id, label = id) => { if (found.has(id)) return false; found.add(id); order.push(label); return true; };
  let again = true;
  const seenAs = new Map(), ROOMS_UP = new Map();
  while (again) {
    again = false;
    for (const [id, points] of [...entries]) {
      const room = ROOMS_UP.get(id) ?? ROOMS[id];
      const opened = (b) => (b.over && ((b.type === 'grille' && b.hold) || b.time) ? false      // à l'Envers, personne ne tient la dalle
        : b.type === 'herse' ? rung.has(b.id) : b.type === 'grille' ? b.needs.every((k) => rung.has(k)) && (!b.by || have.has(b.by)) : have.has(NEEDS[b.type]) && (!b.letters || LETTERS.every((l) => found.has(l))));
      const fresh = new Place(room, have, (b, caps) => (b.type === 'sonnette' ? rung.has(b.id) : opened(b, caps)));
      // Rien de neuf depuis la dernière visite : inutile de la refaire.
      // (Seulement ce qui compte dans cette salle : refaire tout le monde à chaque trouvaille coûterait des minutes.)
      const matters = ['arme', 'dash', 'saut', 'essor', ...(room.presses || room.movers?.some((m) => m.orbit) ? ['suspens'] : []), ...(room.barriers?.some((b) => b.type === 'herse') ? ['onde'] : []), ...(room.hearths ? ['braise'] : []), ...(room.fireflies ? ['ricochet'] : []), ...(room.rings ? ['filin'] : []), ...(fresh.cells.some((r) => r.includes(SLAG)) ? ['plongee'] : []), ...(room.twin ? ['autrefois'] : []), ...(room.envers ? ['envers'] : []), ...(room.barriers?.some((b) => b.type === 'sonnette') ? ['canari'] : [])].filter((c) => have.has(c));
      const state = [matters, fresh.shut.map((b) => b.id), (room.relics ?? []).filter((r) => r.after && found.has(r.after)).map((r) => r.id), room.throne ? ['reine', 'gardien', 'silence', 'devoreur'].filter((b) => found.has(b)) : ''].join('|');
      // Une nouvelle entrée dans une salle inchangée : on repart de ce qu'on y connaît déjà.
      const last = seenAs.get(id), same = last?.state === state;
      if (same && last.count === points.length) continue;
      const place = same ? last.place : fresh, back = same ? last.back : new Map(), news = same ? points.slice(last.count) : points;
      seenAs.set(id, { state, count: points.length, place, back });
      place.back = back;
      const nodes = place.flood(news.flatMap((p) => (p.fall ? [{ kind: 's', x: Math.floor(p.x), y: Math.floor(p.y), fall: true, px: [p.x * T, p.y * T] }, place.settle(p.x, p.y - 1)] : [place.settle(p.x, p.y - 1)])).filter(Boolean), have, visited ? back : null, same ? reached.get(id).nodes : undefined);
      reached.set(id, { place, nodes });
      visited?.(room, { place, nodes }, have);
      const grant = (p, what) => { if (what && !without.includes(what) && !have.has(what)) { have.add(what); again = true; } };
      const enter = (to, p) => { const list = entries.get(to) ?? []; if (!list.some((q) => q.x === p.x && q.y === p.y)) { entries.set(to, [...list, p]); again = true; } };
      for (const b of room.barriers ?? []) if (b.type === 'herse' && have.has('onde') && !rung.has(b.id) && near(nodes, b.crystal.x, b.crystal.y, 9, 1.2)) {
        // le cristal doit être du bon côté : vu depuis un appui sans traverser la herse
        const side = Math.sign(b.crystal.x - b.x), n = [...nodes.values()].some((m) => m.kind === 's' && Math.abs(m.y - b.crystal.y) < 1.3 && Math.abs(m.x - b.crystal.x) < 9 && Math.sign(m.x - b.x) === side);
        if (n) { rung.add(b.id); take(b.id); again = true; }
      }
      // Le même endroit, autrefois ; ou le même, la tête en bas : on y arrive en l'air.
      const cross = (to, over) => {
        const other = new RoomGrid(over), list = entries.get(to) ?? [], known = new Set(list.map((p) => `${p.x},${p.y}`)), was = list.length;
        const open = (x, y) => !other.solid(x, y) && !other.solid(x, y - 1);
        for (const m of nodes.values()) if (m.kind === 's') { const x = m.x + 0.5, y = over.upside ? room.height - m.y + TALL / T : m.y; if (!known.has(`${x},${y}`) && open(m.x, Math.ceil(y) - 1)) { known.add(`${x},${y}`); list.push({ x, y, fall: true }); } }
        if (list.length > was) { entries.set(to, list); again = true; }
      };
      if (room.twin && have.has('autrefois')) cross(room.twin, ROOMS[room.twin]);
      if (room.envers && !room.upside && have.has('envers')) { const over = mirror(room); ROOMS_UP.set(`${id}*`, over); cross(`${id}*`, over); }
      if (room.upside && have.has('envers')) cross(room.id, ROOMS[room.id]);
      for (const b of room.barriers ?? []) if (b.type === 'sonnette' && have.has('canari') && !rung.has(b.id) && [...nodes.values()].some((m) => m.kind === 's' && place.chirp(m, b.bell))) { rung.add(b.id); take(b.id); again = true; }
      for (const p of room.plates ?? []) if (!rung.has(p.id) && near(nodes, p.x + (p.w ?? 2) / 2, p.y, 1.6, 0.6)) { rung.add(p.id); take(p.id); again = true; }
      for (const f of room.hearths ?? []) if (!rung.has(f.id) && (f.lit || have.has('braise')) && near(nodes, f.x, f.y, 1.6, 0.6)) { rung.add(f.id); take(f.id); again = true; }
      for (const r of room.relics ?? []) {
        if (found.has(r.id) || (r.after && !found.has(r.after))) continue;
        const floats = ['eclat', 'souvenir', 'bocal', 'jeton'].includes(r.type);
        if (floats ? !place.brushes(r.x, r.y) && !near(nodes, r.x, r.y + 1, 1.2, 1) : !near(nodes, r.x, r.y, 1.8, 0.6)) continue;
        take(r.id); again = true;
        if (r.id === 'aube' && !without.includes('fosse')) have.add('fosse');
        grant(r, r.weapon && 'arme'); grant(r, r.power);
      }
      for (const b of room.bosses ?? []) if (!found.has(b.id) && near(nodes, b.x, b.y, 3, 1)) { take(b.id); again = true; if (b.id === 'coeur' && !without.includes('heure')) have.add('heure'); if (b.id === 'colere' && !without.includes('mure')) have.add('mure'); }
      for (const l of room.lanterns ?? []) if (!found.has(`lanterne ${l.id}`) && near(nodes, l.x, l.y)) { take(`lanterne ${l.id}`); again = true; }
      for (const s of room.inscriptions ?? []) if (!found.has(`stèle ${s.id}`) && near(nodes, s.x, s.y)) take(`stèle ${s.id}`);
      for (const p of room.people ?? []) if (!found.has(`${p.who} ${id}`) && near(nodes, p.x, p.y, 3)) take(`${p.who} ${id}`);
      const d = room.door; if (d && near(nodes, d.x, d.y, 2)) enter(d.to, d.at);
      for (const e of room.exits ?? []) if (exitReached(place, nodes, e)) { const [to, name] = e.to, target = ROOMS[to].exits.find((o) => o.id === name); take(`sortie ${id}.${e.id}`); enter(to, { x: target.stand[0], y: target.stand[1] }); }
      if (room.throne && near(nodes, room.throne.x, room.throne.y, 3) && [...found].filter((f) => ['reine', 'gardien', 'silence', 'devoreur'].includes(f)).length >= shards) enter(room.throne.to, room.throne.at);
      if (room.return && near(nodes, room.return.x, room.return.y, 3)) enter(room.return.to, room.return.at);
    }
  }
  return { have, found, order, reached, entries, rung };
}

function exitReached(place, nodes, e) {
  if (near(nodes, e.x + e.w / 2, e.y + e.h, e.w / 2 + 1.5, 1.5)) return true;
  // Un puits : il suffit d'atteindre son bord, ou de sauter jusqu'en haut.
  for (const n of nodes.values()) if (n.x >= e.x - 1 && n.x <= e.x + e.w && n.y >= e.y - 5 && n.y <= e.y + e.h + 5) return true;
  return false;
}

/** Appuis d'où l'on ne peut plus rejoindre une lanterne ou une sortie. */
export function traps(room, { place, nodes }, have) {
  // On s'en va aussi en basculant : le même endroit, autrefois ou à l'envers, a ses propres chemins.
  if ((room.twin && have.has('autrefois')) || (room.envers && have.has('envers'))) return [];
  const { back } = place;
  const goals = [...nodes.values()].filter((n) => (room.lanterns ?? []).some((l) => Math.abs(n.x + 0.5 - l.x) < 1.6 && Math.abs(n.y - l.y) < 1) || (room.exits ?? []).some((e) => exitReached(place, new Map([[0, n]]), e)) || (room.door && Math.abs(n.x - room.door.x) < 2 && n.y === room.door.y));
  const ok = new Set(goals.map(key)), todo = [...ok];
  while (todo.length) for (const k of back.get(todo.pop()) ?? []) if (!ok.has(k)) { ok.add(k); todo.push(k); }
  return [...nodes.values()].filter((n) => n.kind === 's' && !ok.has(key(n)));
}
