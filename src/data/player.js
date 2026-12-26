// Réglages de la sensation de contrôle d'Eon. Unités : pixels et secondes.
export const PLAYER = {
  body: { width: 10, height: 22 },

  walkSpeed: 92,
  runSpeed: 160,
  groundAccel: 1050,
  groundDecel: 1350,
  turnBoost: 1.8,       // freinage plus vif quand on change de sens
  airAccel: 760,
  airDecel: 340,

  jumpSpeed: 352,       // hauteur maximale : environ 4 tuiles
  gravityUp: 900,
  gravityDown: 1150,    // retombée un peu plus lourde
  gravityApex: 560,     // légère suspension au sommet
  apexThreshold: 38,
  jumpCutFactor: 0.42,  // relâcher Espace tôt = petit saut
  maxFall: 420,
  glide: 88,                       // vitesse de chute, Ombrelle ouverte
  coyoteTime: 0.1,      // on peut encore sauter juste après le bord
  jumpBuffer: 0.13,     // saut demandé juste avant de toucher le sol
  touchEase: 1.5,       // au doigt, ces deux délais sont plus généreux
  doubleJumpSpeed: 318,

  dodge: { speed: 250, time: 0.26, safe: 0.24, wait: 0.16, buffer: 0.14 },
  dash: { speed: 430, time: 0.19, safe: 0.24, wait: 0.34, exit: 170 },

  wall: { slide: 70, jumpX: 172, jumpY: 322, lock: 0.16, grace: 0.1 },
  ledge: { hands: 36, wait: 0.25, climb: 0.3, push: 0.16 },
  dropTime: 0.22,       // durée pendant laquelle on traverse une plateforme

  // Le Filin : un pendule qu'on pompe, qu'on raccourcit, et qu'on lâche.
  filin: { reach: 132, short: 34, long: 122, gravity: 1150, pump: 560, reel: 130, top: 440, fling: 1.16, hop: 215, wait: 0.12 },
  soar: 0.95,           // secondes pendant lesquelles un élan ne s'éteint presque pas
  // La Plongée : on nage dans le schiste, et on en jaillit.
  plongee: { speed: 232, burst: 420, burstTime: 0.2, wait: 0.42, turn: 11, out: 1.3, least: 335 },

  shallowWaterFactor: 0.72,

  health: 100, healthStep: 20,
  echo: 100, echoStep: 20,
  echoTrickle: 4, echoTrickleCap: 40,   // l'Echo revient seul, lentement, jusqu'à ce seuil
  hurt: { time: 0.24, safe: 0.95, pushX: 165, pushY: 175 },
  focus: { time: 0.7, cost: 30, heal: 32, share: 0.3 },     // se soigner : au moins `heal`, ou cette part de la vie maximale
};
