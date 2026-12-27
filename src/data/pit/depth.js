// Ce que la profondeur change, étage après étage.
export const PACE = 5;               // un gardien tous les tant d'étages
/** Une descente en cours, ou rien : { seed, depth, wave, halt, done, armed, taken, hands, hp, echo }. */
export function plumb(raw) {
  if (!raw || typeof raw !== 'object' || typeof raw.seed !== 'string' || !Number.isInteger(raw.depth) || raw.depth < 1) return null;
  const whole = (n) => (Number.isFinite(n) && n > 0 ? Math.floor(n) : 0);
  return {
    seed: raw.seed.slice(0, 40), depth: Math.min(999, raw.depth), wave: whole(raw.wave), taken: whole(raw.taken), hp: whole(raw.hp), echo: whole(raw.echo),
    halt: raw.halt === true, done: raw.done === true, armed: raw.armed === true, hands: Array.isArray(raw.hands) ? raw.hands.filter((h) => h && typeof h.title === 'string') : [],
  };
}
export const guarded = (depth) => depth > 0 && depth % PACE === 0;

/** Facteurs de difficulté à cet étage (voir data/difficulty.js). */
export function deeper(depth) {
  const d = Math.max(0, depth - 1), late = Math.max(0, depth - 10);
  return {
    hp: 0.85 + 0.1 * d + 0.012 * late * late, girth: 0.42 + 0.028 * d + 0.004 * late * late,
    harm: 0.9 + 0.045 * d, pace: 1 + Math.min(0.6, 0.025 * d), breath: 1 - Math.min(0.45, 0.02 * d), turn: 1 - Math.min(0.5, 0.025 * d),
    lull: 1 - Math.min(0.4, 0.012 * d), pack: Math.min(3, Math.floor(d / 6)),
  };
}
