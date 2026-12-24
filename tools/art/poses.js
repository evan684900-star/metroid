// Outils pour animer les sculptures : suites d'images, poses clés, squelettes.
import { bend, blend } from './eon-model.js';

export const TAU = Math.PI * 2, deg = Math.PI / 180;
export const range = (n, fn) => Array.from({ length: n }, (_, i) => fn(i / n, i, i / Math.max(1, n - 1)));
export const keyed = (keys, times, make) => times.map((t) => {
  let i = 0; while (i < keys.length - 2 && t > keys[i + 1][0]) i++;
  const [t0, a] = keys[i], [t1, b] = keys[i + 1] ?? keys[i];
  return make(blend(a, b, t1 === t0 ? 0 : Math.max(0, Math.min(1, (t - t0) / (t1 - t0)))), t);
});
export const even = (n) => range(n, (a, b, c) => c);

/** Un corps à deux bras et deux jambes : place ses articulations pour le sculpteur (J(0) à J(10)). */
export function stand(o, t = 0) {
  const { x = 0, y = 0, lean = 0, headX = 0, headY = 0, feet = [[4, 0], [-4.4, 0]], hands = [[6, -8, 0], [2, -8, 0]], grip = null, ph = t * 3, ang = 0, tilt = 0, nod = 0, glow = 1, cape = 0 } = o;
  const pel = [x, 22 + y, 0], che = [x + lean * 0.7, 35 + y, 0], head = [che[0] + 1.4 + lean * 0.4 + headX, 47.5 + y + headY, 0];
  const J = [pel, che, head];
  feet.forEach(([fx, fy], i) => { const z = i ? -3.6 : 3.6, f = [x + fx, fy, z * 1.1]; J.push(bend([pel[0], pel[1], z], [f[0], f[1] + 3, f[2]], 10.6, 10.4, 1), f); });
  hands.forEach(([hx, hy, hz = 0], i) => {
    const z = i ? -8.8 : 8.8, sh = [che[0], che[1] + 3.6, z];
    let h = [che[0] + hx, che[1] + hy, z * 0.6 + hz];
    if (i && grip !== null) { const a = J.at(-1); h = [a[0] + Math.cos(ang) * grip, a[1] + Math.sin(ang) * grip, a[2] - 2]; }
    J.push(bend(sh, h, 8.8, 8.6, -1), h);
  });
  const p = J.flat(); while (p.length < 36) p.push(0);
  return { params: [...p.slice(0, 36), ph, ang, tilt, nod, 0, glow, cape] };
}
/** Pose complète à partir de quelques valeurs. */
export const K = (o) => ({ y: 0, lean: 0, headX: 0, headY: 0, nod: 0, tilt: 0, cape: 0, glow: 1, feet: [[4, 0], [-4.4, 0]], hands: [[7, -8, 0], [4, -9, 0]], grip: -6, ...o, ang: (o.ang ?? 0) * deg });
/** Pas d'un pied : posé, puis levé. */
export const step = (p, len, up) => { const t = ((p % 1) + 1) % 1; return t < 0.5 ? [len * (1 - t * 4), 0] : [len * ((t - 0.5) * 4 - 1), Math.sin((t - 0.5) * TAU) * up]; };
