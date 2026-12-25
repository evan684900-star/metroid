// La couleur de chaque sorte de lumière. Le navigateur n'en montre que les halos ;
// l'éclairage de la version PC en teinte vraiment les pierres.
export const HUE = {
  flamme: 0xffa04a, or: 0xffd98a, eon: 0xffdfae, sorts: 0x5fe8dc, lune: 0x9fc0ff,
  menace: 0xff4a55, braise: 0xff7a48, faille: 0xa764ff, spores: 0x6fe0a0, rose: 0xff8f86, blanc: 0xffffff,
};
/** La couleur que jette chaque halo peint (`glow-*`). */
export const GLOW_HUE = { 'glow-warm': HUE.flamme, 'glow-cold': HUE.sorts, 'glow-menace': HUE.menace, 'glow-rift': HUE.faille, 'glow-eon': HUE.eon, 'glow-gate': HUE.or };
