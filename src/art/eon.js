// Sprite d'Eon, dessiné par une seule fonction à partir de « poses ».
// Ajouter une animation = ajouter une liste de poses dans EON_ANIMS.
import { canvas, css } from './pixels.js';
import { EON } from './palette.js';

export const EON_FRAME = 40;
const FEET = 37;           // ligne du sol dans l'image
const CX = 21;

const cycle = (n, fn) => Array.from({ length: n }, (_, i) => fn((i / n) * Math.PI * 2, i));

export const EON_ANIMS = {
  idle: {
    fps: 5, loop: true,
    poses: cycle(8, (a, i) => ({ bob: Math.sin(a) > 0.3 ? 1 : 0, scarf: a, lift: 0.25, blink: i === 6 })),
  },
  walk: {
    fps: 11, loop: true,
    poses: cycle(8, (a) => ({ ...legs(a, 4, 2.4), bob: Math.abs(Math.sin(a)) > 0.7 ? 0 : 1, lean: 1, scarf: a, lift: -0.25, sway: Math.sin(a) })),
  },
  run: {
    fps: 15, loop: true,
    poses: cycle(8, (a) => ({ ...legs(a, 7, 4.5), bob: Math.round(Math.sin(a * 2)), lean: 4, scarf: a * 2, lift: -0.75, long: 4, sway: -2 + Math.sin(a) })),
  },
  jump: {
    fps: 10, loop: true,
    poses: cycle(3, (a) => ({ legs: [[-3, 3], [3, 5]], bob: -1, lean: 1, scarf: a, lift: 0.9, narrow: 1 })),
  },
  fall: {
    fps: 10, loop: true,
    poses: cycle(3, (a) => ({ legs: [[-3, 1], [2, 3]], bob: -1, scarf: a, lift: -1.35, flare: 2 })),
  },
  land: {
    fps: 16, loop: false,
    poses: [{ bob: 4, legs: [[-4, 0], [4, 0]], flare: 3, lift: -0.8, scarf: 0 }, { bob: 2, legs: [[-3, 0], [3, 0]], flare: 1, lift: -0.2, scarf: 1 }],
  },
};

function legs(a, stride, height) {
  const foot = (p) => [Math.cos(p) * stride, Math.max(0, Math.sin(p)) * height];
  return { legs: [foot(a), foot(a + Math.PI)] };
}

export function drawEonSheet() {
  const frames = Object.values(EON_ANIMS).flatMap((a) => a.poses);
  const sheet = canvas(EON_FRAME * frames.length, EON_FRAME);
  const ctx = sheet.getContext('2d');
  frames.forEach((pose, i) => ctx.drawImage(drawPose(pose), i * EON_FRAME, 0));
  return sheet;
}

function drawPose({ bob = 0, lean = 0, scarf = 0, lift = 0, long = 0, sway = 0, flare = 0, narrow = 0, blink = false, legs: feet = [[-2, 0], [2, 0]] }) {
  const layer = canvas(EON_FRAME, EON_FRAME);
  const ctx = layer.getContext('2d');
  const px = (x, y, w, h, color) => {
    ctx.fillStyle = css(color);
    ctx.fillRect(Math.round(x), Math.round(y), w, h);
  };
  const [cloakDark, cloakMid, cloakLight, cloakRim] = EON.cloak;
  const shoulders = 21 + bob;
  const hem = 33 + Math.min(bob, 2);
  const skew = (y) => (lean * (FEET - y)) / (FEET - 10);

  // Écharpe : derrière le corps.
  const length = 11 + long;
  for (let i = 0; i < length; i++) {
    const x = CX - 3 + skew(20) - i;
    const y = shoulders - 1 - lift * i * -0.55 + Math.sin(scarf - i * 0.62) * (0.35 + i * 0.13) + (lift > 0 ? 0 : -0.1 * i);
    const thick = i < length * 0.6 ? 3 : i < length - 2 ? 2 : 1;
    px(x, y, 1, thick, EON.scarf[1]);
    if (thick > 1) px(x, y, 1, 1, EON.scarf[2]);
    if (thick > 2) px(x, y + 2, 1, 1, EON.scarf[0]);
  }

  // Jambes.
  feet.forEach(([fx, fy], i) => {
    const color = i ? 0x232a4c : EON.leg;
    const hipX = CX - 2 + i * 2;
    const footY = FEET - fy;
    for (let y = hem - 3; y <= footY; y++) {
      const t = (y - (hem - 3)) / Math.max(1, footY - (hem - 3));
      px(hipX + fx * t, y, 2, 1, color);
    }
    px(hipX + fx, footY, 3, 1, color);
  });

  // Cape : s'évase vers le bas, ourlet déchiré.
  for (let y = shoulders; y <= hem + 1; y++) {
    const t = (y - shoulders) / (hem - shoulders);
    const left = Math.round(CX + skew(y) + sway * t - (3 + t * (3.4 - narrow) + flare * t));
    const right = Math.round(CX + skew(y) + sway * t * 0.4 + (3 + t * (2.4 - narrow) + flare * t * 0.7));
    for (let x = left; x <= right; x++) {
      if (y > hem - 1 && (x * 7 + 3) % 5 < y - hem + 2) continue;
      const u = (x - left) / Math.max(1, right - left);
      const fold = (x - left) % 4 === 1 && t > 0.35;
      const color = u < 0.28 || fold ? cloakDark : u > 0.86 ? cloakLight : u > 0.55 && t < 0.4 ? cloakLight : cloakMid;
      px(x, y, 1, 1, color);
    }
  }

  // Capuche.
  const hx = CX + 1 + skew(13);
  const hy = 14 + bob;
  for (let y = -7; y <= 7; y++) {
    for (let x = -8; x <= 7; x++) {
      const round = (x * x) / 42 + (y * y) / 44 <= 1;
      const tip = x < -2 && y < 1 && y > -6 && x > -9 && Math.abs(y + 3 - (x + 3) * -0.35) < 2.2 + (x + 3) * 0.32;
      if (!round && !tip) continue;
      const light = y < -4 || (y < -2 && x > 0);
      const rim = y <= -6 || (x >= 5 && y < 0) || (y <= -5 && x > 1);
      px(hx + x, hy + y, 1, 1, rim ? cloakRim : light ? cloakLight : x < -3 || y > 4 ? cloakDark : cloakMid);
    }
  }
  // Visage : un vide, et deux yeux.
  for (let y = -3; y <= 4; y++) {
    for (let x = -1; x <= 6; x++) {
      if (((x - 2.6) ** 2) / 13 + ((y - 0.5) ** 2) / 15 <= 1) px(hx + x, hy + y, 1, 1, EON.inside);
    }
  }
  const eyeY = blink ? hy + 1 : hy - 1;
  const eyeH = blink ? 1 : 3;
  px(hx + 1, eyeY, 1, eyeH, EON.eye);
  px(hx + 4, eyeY, 1, eyeH, EON.eye);

  // Col de l'écharpe.
  const neck = CX + skew(20);
  px(neck - 4, shoulders - 1, 9, 2, EON.scarf[1]);
  px(neck - 3, shoulders - 1, 7, 1, EON.scarf[2]);
  px(neck - 3, shoulders + 1, 7, 1, EON.scarf[0]);

  return outlined(layer);
}

function outlined(source) {
  const out = canvas(source.width, source.height);
  const ctx = out.getContext('2d');
  for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) ctx.drawImage(source, dx, dy);
  ctx.globalCompositeOperation = 'source-in';
  ctx.fillStyle = css(EON.outline);
  ctx.fillRect(0, 0, out.width, out.height);
  ctx.globalCompositeOperation = 'source-over';
  ctx.drawImage(source, 0, 0);
  return out;
}
