// L'éclairage de la version PC, calculé par la carte graphique, à un pixel de dessin
// près. Deux images en sortent : `SURFACE`, la lumière que reçoivent les choses, et
// `MIST`, celle que la brume attrape au passage.
export const LAMPS = 20, BODIES = 8;

const COMMON = `
precision highp float;
#define LAMPS ${LAMPS}
#define BODIES ${BODIES}
varying vec2 outTexCoord;
uniform sampler2D uStone;     // pierres de la salle
uniform sampler2D uWall;      // murs du fond
uniform sampler2D uMass;      // ce qui arrête la lumière
uniform vec2 uSize;           // taille de l'image, en pixels de dessin
uniform vec2 uFrom;           // son coin haut gauche dans la salle
uniform vec2 uRoom;           // taille de la salle ; 0 : pas de salle (écran-titre)
uniform float uTime;
uniform float uLamps;
uniform float uBodies;
uniform vec4 uLamp[LAMPS];    // x, y, rayon, brume
uniform vec4 uGlow[LAMPS];    // couleur × force, hauteur au-dessus du mur
uniform vec4 uBeam[LAMPS];    // direction, cosinus du bord, cosinus du cœur
uniform vec4 uBody[BODIES];   // x, y, 1 / demi-largeur, 1 / demi-hauteur

vec2 spot(vec2 p) { return vec2(p.x / uRoom.x, 1.0 - p.y / uRoom.y); }
float mass(vec2 p) { return uRoom.x > 0.0 ? texture2D(uMass, spot(p)).r : 0.0; }

// Trame ordonnée 4 × 4, comme sur les vieilles consoles.
float weave(vec2 p) {
  vec2 a = floor(mod(p, 2.0)), b = floor(mod(p / 2.0, 2.0));
  return (mod(2.0 * a.x + 3.0 * a.y, 4.0) * 4.0 + mod(2.0 * b.x + 3.0 * b.y, 4.0)) / 16.0;
}

// Ce qui reste de la lumière après avoir traversé la pierre : elle s'y enfonce un peu.
float through(vec2 p, vec2 to, float shift) {
  vec2 hop = (to - p) / float(STEPS);
  float sum = 0.0;
  for (int i = 0; i < STEPS; i++) sum += mass(p + hop * (float(i) + shift));
  return exp(-sum * length(hop) / 11.0);
}

// Ombre des vivants, chacun réduit à un ovale. Elle s'adoucit et se perd en s'éloignant.
float shade(vec2 p, vec2 to) {
  float left = 1.0;
  for (int i = 0; i < BODIES; i++) {
    if (float(i) >= uBodies) break;
    vec4 b = uBody[i];
    vec2 a = (p - b.xy) * b.zw, l = (to - b.xy) * b.zw, d = l - a;
    float own = length(a), near = length(a + d * clamp(-dot(a, d) / dot(d, d), 0.0, 1.0));
    float dark = (1.0 - smoothstep(0.55, 1.25, near)) * smoothstep(1.0, 1.9, own) * smoothstep(1.1, 1.8, length(l));
    left *= 1.0 - 0.85 * dark * (1.0 - smoothstep(60.0, 190.0, length(p - b.xy)));
  }
  return left;
}

float cone(vec4 beam, vec2 away) { return smoothstep(beam.z, beam.w, dot(normalize(away + 0.001), beam.xy)); }
`;

export const SURFACE = `
#define STEPS 18
${COMMON}
uniform vec3 uDim;            // clarté de la salle loin de toute lumière
uniform vec3 uSky;            // clarté du dehors, par les fenêtres

float tone(vec4 c) { return dot(c.rgb, vec3(0.4, 0.45, 0.15)); }
vec2 slope(sampler2D map, vec2 p) {
  return vec2(tone(texture2D(map, spot(p - vec2(1.0, 0.0)))) - tone(texture2D(map, spot(p + vec2(1.0, 0.0)))),
              tone(texture2D(map, spot(p - vec2(0.0, 1.0)))) - tone(texture2D(map, spot(p + vec2(0.0, 1.0)))));
}

void main() {
  vec2 pixel = floor(vec2(outTexCoord.x, 1.0 - outTexCoord.y) * uSize), p = uFrom + pixel + 0.5;
  float dots = weave(p - 0.5), solid = 0.0, wall = 1.0, nook = 0.0;
  vec2 lean = vec2(0.0);
  if (uRoom.x > 0.0) {
    solid = texture2D(uStone, spot(p)).a;
    wall = max(solid, texture2D(uWall, spot(p)).a);
    lean = (solid > 0.5 ? slope(uStone, p) * 5.0 : slope(uWall, p) * 6.5) * wall;
    lean /= max(1.0, length(lean));
    nook = (mass(p + vec2(13.0, 0.0)) + mass(p - vec2(13.0, 0.0)) + mass(p + vec2(0.0, 13.0)) + mass(p - vec2(0.0, 13.0))) * 0.25;
  }
  // Les recoins s'assombrissent ; ce qui regarde vers le haut garde un peu de ciel.
  vec3 light = mix(uSky, uDim, wall) * (1.0 - mix(0.34, 0.12, solid) * nook) * (1.0 - 0.35 * lean.y);
  for (int i = 0; i < LAMPS; i++) {
    if (float(i) >= uLamps) break;
    vec4 lamp = uLamp[i], glow = uGlow[i];
    vec2 to = lamp.xy - p;
    float far = length(to) / lamp.z;
    if (far >= 1.0) continue;
    float fade = (1.0 - far * far) * (1.0 - far * far) / (1.0 + 2.2 * far * far);
    float face = clamp(1.0 + 1.15 * dot(lean, to / (length(to) + glow.w)), 0.25, 1.9);
    float lit = fade * face * cone(uBeam[i], -to);
    if (lit < 0.004) continue;
    light += glow.rgb * lit * through(p, lamp.xy, 0.25 + 0.5 * dots) * shade(p, lamp.xy) * mix(uBeam[i].z > -2.5 ? 0.12 : 0.55, 1.0, wall);
  }
  // Au-delà du plein jour, la lumière se tasse au lieu de brûler les couleurs.
  float peak = max(light.r, max(light.g, light.b));
  light *= (1.0 + max(peak - 0.9, 0.0) * 0.34) / (1.0 + max(peak - 0.9, 0.0));
  light = floor(light * 30.0 + dots) / 30.0;
  gl_FragColor = vec4(clamp(light * 0.5, 0.0, 1.0), 1.0);
}
`;

export const MIST = `
#define STEPS 9
${COMMON}
float grain(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  vec4 h = fract(sin(vec4(0.0, 1.0, 57.0, 58.0) + i.x + i.y * 57.0) * 43758.5453);
  return mix(mix(h.x, h.y, f.x), mix(h.z, h.w, f.x), f.y); }

void main() {
  vec2 p = uFrom + vec2(outTexCoord.x, 1.0 - outTexCoord.y) * uSize;
  float drift = grain(p * 0.018 + vec2(uTime * 0.11, uTime * 0.02)) * 0.6 + grain(p * 0.05 - vec2(uTime * 0.17, uTime * 0.05)) * 0.4;
  vec3 light = vec3(0.0);
  for (int i = 0; i < LAMPS; i++) {
    if (float(i) >= uLamps) break;
    vec4 lamp = uLamp[i];
    vec2 to = lamp.xy - p;
    float far = length(to) / lamp.z;
    if (far >= 1.0 || lamp.w <= 0.0) continue;
    float fade = (1.0 - far) * (1.0 - far) * cone(uBeam[i], -to) * lamp.w;
    if (fade < 0.004) continue;
    light += uGlow[i].rgb * fade * through(p, lamp.xy, 0.5) * shade(p, lamp.xy);
  }
  light *= (0.45 + 0.95 * drift) * (1.0 - 0.75 * mass(p));
  gl_FragColor = vec4(min(light, vec3(0.6)), 1.0);
}
`;
