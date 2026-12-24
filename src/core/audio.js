// Tout le son est synthétisé en direct : aucune ressource externe à charger.
import { settings } from './settings.js';
import { bus } from './bus.js';

let ctx = null;
let music, sfx, noise;
let bellTimer = 0;

const curve = (percent) => (percent / 100) ** 2;

function makeNoise(seconds) {
  const buffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buffer;
}

function makeReverb(seconds) {
  const length = ctx.sampleRate * seconds;
  const impulse = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const data = impulse.getChannelData(c);
    for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length) ** 3.2;
  }
  const node = ctx.createConvolver();
  node.buffer = impulse;
  return node;
}

/** Note avec attaque et extinction ; `wet` = part envoyée dans l'écho. */
function tone({ freq, to = freq, type = 'sine', gain = 0.2, attack = 0.005, decay = 0.3, out = sfx, wet = 0, delay = 0 }) {
  const t = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const env = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), t + attack + decay);
  env.gain.setValueAtTime(0.0001, t);
  env.gain.exponentialRampToValueAtTime(gain, t + attack);
  env.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  osc.connect(env).connect(out);
  if (wet) { const send = ctx.createGain(); send.gain.value = wet; env.connect(send).connect(out.reverb); }
  osc.start(t);
  osc.stop(t + attack + decay + 0.05);
}

/** Souffle filtré : pas, poussière, eau... */
function puff({ freq, to = freq, q = 0.8, gain = 0.2, decay = 0.12, type = 'bandpass', delay = 0, wet = 0 }) {
  const t = ctx.currentTime + delay;
  const src = ctx.createBufferSource();
  const filter = ctx.createBiquadFilter();
  const env = ctx.createGain();
  src.buffer = noise;
  filter.type = type;
  filter.Q.value = q;
  filter.frequency.setValueAtTime(freq, t);
  filter.frequency.exponentialRampToValueAtTime(to, t + decay);
  env.gain.setValueAtTime(gain, t);
  env.gain.exponentialRampToValueAtTime(0.0001, t + decay);
  src.connect(filter).connect(env).connect(sfx);
  if (wet) { const send = ctx.createGain(); send.gain.value = wet; env.connect(send).connect(sfx.reverb); }
  src.start(t, Math.random());
  src.stop(t + decay + 0.05);
}

const SOUNDS = {
  move: () => tone({ freq: 520, to: 480, type: 'triangle', gain: 0.07, decay: 0.07 }),
  select: () => { tone({ freq: 392, gain: 0.14, decay: 0.5, wet: 0.5 }); tone({ freq: 587, gain: 0.1, decay: 0.7, delay: 0.07, wet: 0.6 }); },
  back: () => tone({ freq: 392, to: 294, gain: 0.12, decay: 0.25, wet: 0.3 }),
  step: () => puff({ freq: 380 + Math.random() * 260, gain: 0.11, decay: 0.06 }),
  wade: () => puff({ freq: 900, to: 400, q: 1.6, gain: 0.1, decay: 0.16 }),
  jump: () => { puff({ freq: 500, to: 1300, gain: 0.09, decay: 0.16 }); tone({ freq: 180, to: 290, type: 'triangle', gain: 0.08, decay: 0.12 }); },
  land: () => { puff({ freq: 240, to: 120, gain: 0.26, decay: 0.12 }); tone({ freq: 95, to: 52, gain: 0.2, decay: 0.12 }); },
  splash: () => { puff({ freq: 1400, to: 260, gain: 0.35, decay: 0.55, wet: 0.4 }); tone({ freq: 130, to: 45, gain: 0.25, decay: 0.4 }); },
  respawn: () => { tone({ freq: 220, to: 440, gain: 0.1, attack: 0.25, decay: 0.6, wet: 0.8 }); },
  whisper: () => { puff({ freq: 2600, to: 1500, q: 5, gain: 0.05, decay: 0.7, wet: 0.7 }); tone({ freq: 311, gain: 0.04, attack: 0.1, decay: 0.8, wet: 0.7 }); },
  ignite: () => {
    puff({ freq: 300, to: 2400, gain: 0.22, decay: 0.5, wet: 0.5 });
    [293.7, 440, 587.3, 880].forEach((freq, i) => tone({ freq, gain: 0.13, attack: 0.02, decay: 1.8, delay: 0.08 + i * 0.09, wet: 0.8 }));
  },
  rumble: () => {
    puff({ freq: 90, to: 50, type: 'lowpass', gain: 1.1, decay: 2.6, wet: 0.5 });
    tone({ freq: 48, to: 34, type: 'sawtooth', gain: 0.18, attack: 0.3, decay: 2.4 });
  },
};

function startAmbience() {
  // Bourdon grave : trois voix légèrement désaccordées dans un filtre qui respire.
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 230;
  const bed = ctx.createGain();
  bed.gain.value = 0.11;
  for (const [freq, detune] of [[73.4, -5], [73.4, 6], [110, 3], [174.6, -4]]) {
    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.value = freq;
    osc.detune.value = detune;
    osc.connect(filter);
    osc.start();
  }
  const breath = ctx.createOscillator();
  const depth = ctx.createGain();
  breath.frequency.value = 0.06;
  depth.gain.value = 95;
  breath.connect(depth).connect(filter.frequency);
  breath.start();
  filter.connect(bed).connect(music);

  // Vent lointain.
  const wind = ctx.createBufferSource();
  const band = ctx.createBiquadFilter();
  const windGain = ctx.createGain();
  const gust = ctx.createOscillator();
  const gustDepth = ctx.createGain();
  wind.buffer = noise;
  wind.loop = true;
  band.type = 'bandpass';
  band.frequency.value = 420;
  band.Q.value = 1.4;
  windGain.gain.value = 0.045;
  gust.frequency.value = 0.09;
  gustDepth.gain.value = 0.03;
  gust.connect(gustDepth).connect(windGain.gain);
  gust.start();
  wind.connect(band).connect(windGain).connect(music);
  wind.start();

  scheduleBell();
}

// Cloches éparses en ré mineur : une mélodie qui ne se souvient pas de la suite.
const SCALE = [293.7, 349.2, 440, 523.3, 587.3, 659.3, 880];
let degree = 2;
function scheduleBell() {
  clearTimeout(bellTimer);
  bellTimer = setTimeout(() => {
    if (ctx.state === 'running' && !document.hidden) {
      degree = Math.min(SCALE.length - 1, Math.max(0, degree + Math.floor(Math.random() * 5) - 2));
      const freq = SCALE[degree];
      tone({ freq, gain: 0.1, attack: 0.01, decay: 3.4, out: music, wet: 0.9 });
      tone({ freq: freq * 2.76, gain: 0.018, attack: 0.005, decay: 1.1, out: music, wet: 0.6 });
      if (Math.random() < 0.35) tone({ freq: freq / 2, gain: 0.07, attack: 0.02, decay: 4, delay: 0.9, out: music, wet: 0.8 });
    }
    scheduleBell();
  }, 1600 + Math.random() * 3600);
}

export const audio = {
  /** À appeler depuis un geste du joueur (règle des navigateurs). */
  unlock() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume().catch(() => {}); return; }
    const AudioCtx = window.AudioContext ?? window.webkitAudioContext;
    if (!AudioCtx) return;
    try {
      ctx = new AudioCtx();
      const limiter = ctx.createDynamicsCompressor();
      limiter.connect(ctx.destination);
      music = ctx.createGain();
      sfx = ctx.createGain();
      music.gain.value = curve(settings.get('music'));
      sfx.gain.value = curve(settings.get('sfx'));
      music.connect(limiter);
      sfx.connect(limiter);
      noise = makeNoise(2);
      // Un écho par canal, pour que chaque curseur de volume règle aussi le sien.
      music.reverb = makeReverb(3.5); music.reverb.connect(music);
      sfx.reverb = makeReverb(2.2); sfx.reverb.connect(sfx);
      startAmbience();
      ctx.resume?.().catch(() => {});
    } catch (error) {
      console.warn('Son indisponible :', error);
      ctx = null;
    }
  },
  play(name) { if (ctx?.state === 'running') SOUNDS[name]?.(); },
};

bus.on('settings', ({ key, value }) => {
  if (!ctx) return;
  const node = key === 'music' ? music : key === 'sfx' ? sfx : null;
  node?.gain.setTargetAtTime(curve(value), ctx.currentTime, 0.05);
});
document.addEventListener('visibilitychange', () => {
  if (ctx) (document.hidden ? ctx.suspend() : ctx.resume()).catch(() => {});
});
