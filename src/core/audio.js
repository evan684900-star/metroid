// Musique, ambiance et bruitages : des enregistrements d'instruments et de lieux
// réels (voir assets/audio/CREDITS.md), fabriqués par tools/audio.
import { settings } from './settings.js';
import { bus } from './bus.js';
import { SOUNDS, MARK } from './sounds.js';
import { LATE_SOUNDS } from './sounds-heures.js';
import { DEEP_SOUNDS } from './sounds-profondeurs.js';

const TRACKS = {
  titre: { loop: true },
  ruines: { loop: true },
  intro: {},
  porte: { then: 'ruines' },     // une fois finie, l'exploration reprend
  reliquaire: { loop: true },
  combat: { loop: true, fresh: true },   // repart toujours du début
  trone: {},
  // Les régions (tools/audio/regions.py)
  foret: { loop: true },
  mines: { loop: true },
  cathedrale: { loop: true },
  lac: { loop: true },
  royaume: { loop: true },
  coeur: { loop: true },
  boss: { loop: true, fresh: true },
  'boss-lame': { loop: true, fresh: true },
  'boss-coeur': { loop: true, fresh: true },
  fin: {},
  // L'acte II (tools/audio/treizieme.py)
  vents: { loop: true },
  rouage: { loop: true },
  ville: { loop: true },
  theatre: { loop: true },
  chambre: { loop: true },
  'boss-vents': { loop: true, fresh: true },
  'boss-rouage': { loop: true, fresh: true },
  'boss-ville': { loop: true, fresh: true },
  'boss-theatre': { loop: true, fresh: true },
  'boss-hier': { loop: true, fresh: true },
  // Les actes III et IV (tools/audio/profundis.py)
  fosse: { loop: true },
  mer: { loop: true },
  corons: { loop: true },
  clocher: { loop: true },
  mure: { loop: true },
  envers: { loop: true },
  remontee: { loop: true },
  aube: { loop: true, fresh: true },
  'boss-fosse': { loop: true, fresh: true },
  'boss-mer': { loop: true, fresh: true },
  'boss-corons': { loop: true, fresh: true },
  'boss-clocher': { loop: true, fresh: true },
  'boss-mure': { loop: true, fresh: true },
  'boss-envers': { loop: true, fresh: true },
  'boss-silence-1': { loop: true, fresh: true },
  'boss-silence-2': { loop: true, fresh: true },
  'boss-silence-3': { loop: true, fresh: true },
  'fin-entiere': {},
};
const BEDS = { wind: ['vent', 0.8], drips: ['gouttes', 0.8], fire: ['feu', 0.7] };
const LOOP_MARGIN = 0.25;        // les boucles contiennent 0,6 s de reprise : on y cache le raccord
const LOOP_REPEAT = 0.6;
const SCORE = 1.8;               // niveau de la musique face aux bruitages

let ctx = null;
let out;                         // nœuds de volume : volume (tout), music, score, sfx
const EFFECTS = { ...SOUNDS, ...LATE_SOUNDS, ...DEEP_SOUNDS };
const TAPES = ['effets', 'betes'];         // ouvertes dès le départ
const TAPE_FILES = [...TAPES, 'heures', 'profondeurs'];     // les suivantes, chacune quand son acte commence
const opening = new Set();
const tapes = [];                // bandes de bruitages décodées : { buffer, shift }, où `shift` est le décalage ajouté par le décodeur MP3
let wanted = null;               // morceau demandé : { name, since, fade }
let current = null;              // morceau qui joue : { name, source, gain }
const beds = {};
const voices = new Set();         // longs bruitages en cours
const places = new Map();         // où chaque boucle s'est arrêtée, pour la reprendre
const files = new Map();

const curve = (percent) => (percent / 100) ** 2;

function load(name) {
  if (!files.has(name)) {
    const request = fetch(`assets/audio/${name}.mp3`).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(r.status))));
    request.catch((error) => { files.delete(name); console.warn(`Son ${name} introuvable :`, error.message); });
    files.set(name, request);
  }
  return files.get(name);
}

const decode = async (name) => ctx.decodeAudioData((await load(name)).slice(0));

function glide(param, value, seconds) {
  const t = ctx.currentTime;
  param.cancelScheduledValues(t);
  param.setValueAtTime(param.value, t);
  param.linearRampToValueAtTime(value, t + Math.max(0.02, seconds));
}

function startLoop(buffer, gain, offset = 0) {
  const source = ctx.createBufferSource();
  source.buffer = buffer;
  source.loop = true;
  source.loopStart = LOOP_MARGIN;
  source.loopEnd = buffer.duration - (LOOP_REPEAT - LOOP_MARGIN);
  source.connect(gain);
  source.start(0, offset);
  return source;
}

/** Éteint le morceau en cours et retient l'endroit où il en était. */
function leave(fade) {
  const { name, source, gain, from, at, span } = current;
  places.set(name, LOOP_MARGIN + ((from + ctx.currentTime - at) % span));
  glide(gain.gain, 0, fade);
  source.stop(ctx.currentTime + fade + 0.1);
  current = null;
}

async function playWanted() {
  const ask = wanted;
  if (!ctx || !ask || current?.name === ask.name) return;
  let buffer;
  try { buffer = await decode(ask.name); } catch { return; }
  if (wanted !== ask) return;                 // un autre morceau a été demandé entre-temps
  const track = TRACKS[ask.name];
  const late = track.loop ? 0 : (performance.now() - ask.since) / 1000;
  if (current) leave(ask.fade);
  if (late >= buffer.duration) return;
  const gain = ctx.createGain();
  gain.gain.value = 0;
  gain.connect(out.score);
  let source;
  const from = track.loop && !track.fresh ? places.get(ask.name) ?? 0 : 0;
  if (track.loop) source = startLoop(buffer, gain, from);
  else {
    source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(gain);
    source.start(0, late);
    source.onended = () => { if (current?.source === source) { current = null; if (track.then) audio.music(track.then, { fade: 5 }); } };
  }
  glide(gain.gain, 1, ask.fade);
  current = { name: ask.name, source, gain, from, at: ctx.currentTime, span: buffer.duration - LOOP_REPEAT };
}

async function openTape(number) {
  if (opening.has(number)) return;
  opening.add(number);
  try {
    const buffer = await decode(TAPE_FILES[number]);
    // Le clic placé au début de la bande dit de combien le décodeur a décalé le son.
    const data = buffer.getChannelData(0), end = Math.floor(buffer.sampleRate * 0.3);
    let best = 0;
    for (let i = 1; i < end; i++) if (Math.abs(data[i]) > Math.abs(data[best])) best = i;
    tapes[number] = { buffer, shift: best / buffer.sampleRate - MARK };
  } catch { opening.delete(number); /* déjà signalé par load() */ }
}

async function openBed(name) {
  const [file, level] = BEDS[name];
  const gain = ctx.createGain();
  gain.gain.value = (beds[name]?.value ?? 0) * level;
  gain.connect(out.music);
  beds[name] = { value: beds[name]?.value ?? 0, gain, level };
  try { const buffer = await decode(file); startLoop(buffer, gain, Math.random() * buffer.duration * 0.8); } catch { /* signalé */ }
}

const lateTapes = new Set();

export const audio = {
  /** À appeler depuis un geste du joueur (règle des navigateurs). */
  unlock() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume().catch(() => {}); return; }
    const AudioCtx = window.AudioContext ?? window.webkitAudioContext;
    if (!AudioCtx) return;
    try {
      ctx = new AudioCtx();
      const limiter = ctx.createDynamicsCompressor();
      limiter.threshold.value = -10;
      limiter.ratio.value = 6;
      limiter.connect(ctx.destination);
      const volume = (value, to) => { const g = ctx.createGain(); g.gain.value = value; g.connect(to); return g; };
      const all = volume(curve(settings.get('volume')), limiter);
      out = { volume: all, music: volume(curve(settings.get('music')), all), sfx: volume(curve(settings.get('sfx')), all) };
      out.score = volume(SCORE, out.music);
      ctx.resume?.().catch(() => {});
      TAPES.forEach((_, i) => openTape(i));
      for (const number of lateTapes) openTape(number);
      for (const name of Object.keys(BEDS)) openBed(name);
      playWanted();
    } catch (error) {
      console.warn('Son indisponible :', error);
      ctx = null;
    }
  },

  /** L'histoire a passé un cap : les bruitages de l'acte II, puis ceux des actes III et IV peuvent servir. */
  late(act = 2) {
    for (let number = TAPES.length; number <= Math.min(act, TAPE_FILES.length - 1); number++) {
      if (lateTapes.has(number)) continue;
      lateTapes.add(number);
      load(TAPE_FILES[number]).catch(() => {});
      if (ctx) openTape(number);
    }
  },

  /** Joue un bruitage, avec une prise et une hauteur légèrement différentes à chaque fois. */
  play(name, { near = 1, rate = 1 } = {}) {
    if (ctx?.state !== 'running' || !EFFECTS[name]) return;
    const takes = EFFECTS[name], [at, length, number = 0] = takes[Math.floor(Math.random() * takes.length)], tape = tapes[number];
    if (!tape) return;
    const source = ctx.createBufferSource(), gain = ctx.createGain();
    source.buffer = tape.buffer;
    if (length < 1.5) source.playbackRate.value = rate * (0.94 + Math.random() * 0.12);
    gain.gain.value = near * (length < 1.5 ? 0.85 + Math.random() * 0.15 : 1);
    source.connect(gain).connect(out.sfx);
    source.start(0, Math.max(0, at + tape.shift), length);
    if (length > 2) { const voice = { source, gain }; voices.add(voice); source.onended = () => voices.delete(voice); }
  },

  /** Éteint les longs bruitages en cours (cinématique passée). */
  hush() { for (const { source, gain } of voices) { glide(gain.gain, 0, 0.3); source.stop(ctx.currentTime + 0.35); } },

  /** Change de musique en fondu ; `null` fait le silence. */
  music(name, { fade = 2 } = {}) {
    if (wanted?.name === name) { if (!name || TRACKS[name].loop || current) return; }
    wanted = { name, since: performance.now(), fade };
    if (name) { load(name).catch(() => {}); playWanted(); } else if (current) leave(fade);
  },

  /** Où en est ce morceau, en secondes depuis son premier temps ; null s'il ne joue pas. */
  beat(name) {
    if (!name || !current || current.name !== name || ctx?.state !== 'running') return null;
    // Un fichier MP3 dure toujours un peu plus que sa musique : à chaque tour, on rend ce surplus.
    const { from, at, span } = current, elapsed = from + ctx.currentTime - at, turns = Math.max(0, Math.floor((elapsed - LOOP_MARGIN) / span));
    return elapsed - turns * (span - Math.round(span * 2) / 2);
  },

  /** Baisse la musique le temps d'un souvenir. */
  duck(seconds, level = 0.3) {
    if (!ctx) return;
    const t = ctx.currentTime, g = out.score.gain;
    g.cancelScheduledValues(t);
    g.setTargetAtTime(SCORE * level, t, 0.35);
    g.setTargetAtTime(SCORE, t + seconds, 1.2);
  },

  /** Volumes de l'ambiance : vent, gouttes, feu, de 0 à 1. */
  ambience(values) {
    for (const [name, value] of Object.entries(values)) {
      const bed = beds[name] ??= { value: 0 };
      if (Math.abs(bed.value - value) < 0.02) continue;
      bed.value = value;
      bed.gain?.gain.setTargetAtTime(value * bed.level, ctx.currentTime, 0.6);
    }
  },

  /** État pour les tests. */
  get state() { return { context: ctx?.state, music: current?.name ?? null, wanted: wanted?.name ?? null, sounds: TAPES.every((_, i) => tapes[i]), late: !!tapes[2], deep: !!tapes[3], shift: tapes[0]?.shift ?? 0, beds: Object.fromEntries(Object.entries(beds).map(([k, b]) => [k, b.value])) }; },
};

for (const name of TAPES) load(name).catch(() => {});
bus.on('settings', ({ key, value }) => { if (ctx && out[key]) out[key].gain.setTargetAtTime(curve(value), ctx.currentTime, 0.05); });
document.addEventListener('visibilitychange', () => {
  if (ctx) (document.hidden ? ctx.suspend() : ctx.resume()).catch(() => {});
});
