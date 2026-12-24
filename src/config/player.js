// Réglages de la sensation de contrôle d'Eon. Unités : pixels et secondes.
export const PLAYER = {
  body: { width: 10, height: 22 },

  walkSpeed: 88,
  runSpeed: 152,
  groundAccel: 900,
  groundDecel: 1200,
  turnBoost: 1.7,       // freinage plus vif quand on change de sens
  airAccel: 640,
  airDecel: 300,

  jumpSpeed: 352,       // hauteur maximale : environ 4 tuiles
  gravityUp: 900,
  gravityDown: 1150,    // retombée un peu plus lourde
  gravityApex: 560,     // légère suspension au sommet
  apexThreshold: 38,
  jumpCutFactor: 0.42,  // relâcher Espace tôt = petit saut
  maxFall: 420,

  coyoteTime: 0.1,      // on peut encore sauter juste après le bord
  jumpBuffer: 0.12,     // saut demandé juste avant de toucher le sol

  shallowWaterFactor: 0.72,
};
