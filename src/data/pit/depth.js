// Ce que la profondeur change, étage après étage.
export const PACE = 5;               // un gardien tous les tant d'étages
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
