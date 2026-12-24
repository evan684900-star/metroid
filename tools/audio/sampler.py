"""Petit échantillonneur : joue les notes enregistrées de la bibliothèque VSCO 2 CE (CC0).

Chaque instrument est décrit par son fichier .sfz ; la justesse et le niveau de
chaque prise sont mesurés puis corrigés avant de jouer.
"""
import os
import re

import numpy as np
import soundfile as sf
from scipy.signal import butter, fftconvolve, resample_poly, sosfilt

SR = 44100
rng = np.random.default_rng(7)


def read(path):
    data, rate = sf.read(path, dtype='float32', always_2d=True)
    if data.shape[1] == 1:
        data = np.repeat(data, 2, axis=1)
    data = data[:, :2]
    if rate != SR:
        g = np.gcd(rate, SR)
        data = resample_poly(data, SR // g, rate // g, axis=0).astype('float32')
    return data


def band(x, low=None, high=None, order=2):
    if low:
        x = sosfilt(butter(order, low, 'highpass', fs=SR, output='sos'), x, axis=0)
    if high:
        x = sosfilt(butter(order, high, 'lowpass', fs=SR, output='sos'), x, axis=0)
    return x.astype('float32')


def hermite(x, ratio, length):
    """Relecture à une autre vitesse, interpolation cubique."""
    pos = np.arange(length) * ratio
    pos = pos[pos < len(x) - 3]
    i = pos.astype(int)
    f = (pos - i)[:, None].astype('float32')
    a, b, c, d = x[np.maximum(i - 1, 0)], x[i], x[i + 1], x[i + 2]
    return b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)))


def pitch_offset(x, midi):
    """Écart mesuré, en demi-tons, entre la prise et la note annoncée."""
    f = 440 * 2 ** ((midi - 69) / 12)
    n = 1 << 17
    seg = x[int(0.6 * SR):int(0.6 * SR) + n].mean(axis=1)
    if len(seg) < SR // 2:
        return 0.0
    spec = np.abs(np.fft.rfft(seg * np.hanning(len(seg)), n))
    cents = np.arange(-90, 91, 2)
    score = np.zeros(len(cents))
    for h in range(1, 7):
        k = f * h * 2 ** (cents / 1200) * n / SR
        if k[-1] < len(spec) - 2:
            peak = np.interp(k, np.arange(len(spec)), spec)
            score += peak / (peak.max() + 1e-9) / h ** 0.5
    return cents[int(score.argmax())] / 100


class Instrument:
    def __init__(self, root, sfz, sustain=True, high=None, shift=None):
        self.sustain = sustain
        self.high = high
        self.zones = {}
        text = open(os.path.join(root, sfz), encoding='latin-1').read()
        folder = (re.search(r'default_path=(.*)', text) or [None, ''])[1].strip().replace('\\', '/')
        for region in text.split('<region>')[1:]:
            opts = dict(re.findall(r'(\w+)=([^\r\n]+)', region))
            path = os.path.join(root, folder, opts['sample'].strip().replace('\\', '/'))
            key = int(opts.get('pitch_keycenter', opts.get('key', 60)))
            if os.path.exists(path) and key not in self.zones:
                self.zones[key] = path
        self.cache = {}
        # `shift` : hauteur réelle connue (métaux, dont les partiels trompent la mesure).
        self.shift = shift

    def _take(self, key):
        if key not in self.cache:
            x = read(self.zones[key])
            level = np.abs(x).max(axis=1)
            start = max(0, int(np.argmax(level > level.max() * 0.04)) - int(0.01 * SR))
            x = x[start:]
            body = x[int(0.8 * SR):int(3.5 * SR)] if self.sustain else x[:int(1.2 * SR)]
            x = x / (np.sqrt((body ** 2).mean()) + 1e-6) * 0.1
            off = pitch_offset(x, key) if self.shift is None else self.shift
            self.cache[key] = (band(x, high=self.high) if self.high else x, off)
        return self.cache[key]

    def note(self, midi, dur, attack=0.05, release=0.6):
        key = min(self.zones, key=lambda k: abs(k + round(self.shift or 0) - midi))
        x, off = self._take(key)
        ratio = 2 ** ((midi - key - off + rng.normal(0, 0.025)) / 12)
        n = int((dur + release) * SR)
        y = hermite(x, ratio, n)
        if self.sustain:
            # Archet qui repart : on reprend le milieu de la prise en fondu.
            fade = int(0.9 * SR)
            while len(y) < n:
                a = int(1.4 * SR)
                more = y[a:]
                if len(more) <= fade:
                    break
                w = np.sin(np.linspace(0, np.pi / 2, fade))[:, None]
                y = np.concatenate([y[:-fade], y[-fade:] * w[::-1] + more[:fade] * w, more[fade:]])
            y = y[:n]
        env = np.ones(len(y), 'float32')
        a = min(len(y), max(1, int(attack * SR)))
        env[:a] *= np.sin(np.linspace(0, np.pi / 2, a)) ** 1.5
        r = min(len(y), int(release * SR))
        env[-r:] *= np.cos(np.linspace(0, np.pi / 2, r)) ** 1.5
        return y * env[:, None]


def hall(seconds=4.6, seed=3, bright=5200):
    """Réponse d'une nef : premières réflexions puis queue dont l'aigu s'éteint plus vite."""
    r = np.random.default_rng(seed)
    n = int(seconds * SR)
    t = np.arange(n) / SR
    out = np.zeros((n, 2), 'float32')
    for low, high, decay, gain in [(90, 400, seconds * 0.95, 0.9), (400, 1600, seconds * 0.8, 1.0), (1600, bright, seconds * 0.45, 0.75), (bright, 11000, seconds * 0.2, 0.35)]:
        out += band(r.normal(size=(n, 2)), low, high) * (gain * np.exp(-6.9 * t / decay))[:, None].astype('float32')
    out *= np.minimum(1, t / 0.035)[:, None].astype('float32')
    for _ in range(14):
        i = int(r.uniform(0.012, 0.09) * SR)
        out[i, r.integers(2)] += r.uniform(2, 5) * np.exp(-i / SR * 14)
    return out / np.sqrt((out ** 2).sum(axis=0)).max()


class Mix:
    """Table de mixage : pose des sons dans le temps, avec panoramique et envoi vers la nef."""

    def __init__(self, seconds, tail=6.0):
        self.seconds = seconds
        n = int((seconds + tail) * SR)
        self.dry = np.zeros((n, 2), 'float32')
        self.wet = np.zeros((n, 2), 'float32')

    def add(self, x, at, gain=1.0, pan=0.0, wet=0.4, human=0.018):
        i = max(0, int((at + abs(rng.normal(0, human))) * SR))
        x = x[:len(self.dry) - i]
        if not len(x):
            return
        g = gain * np.array([np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)], 'float32') * 1.414
        self.dry[i:i + len(x)] += x * g * (1 - wet * 0.45)
        self.wet[i:i + len(x)] += x * g * wet

    def render(self, room=None, loop=False, wet=1.0):
        room = hall() if room is None else room
        echo = np.stack([fftconvolve(self.wet[:, c], room[:, c])[:len(self.wet)] for c in (0, 1)], axis=1)
        y = band(self.dry + echo * wet, low=32)
        n = int(self.seconds * SR)
        if loop:
            tail = y[n:]
            y = y[:n].copy()
            y[:len(tail)] += tail       # la résonance de la fin retombe sur le début
        return y


def loudness(x):
    """Niveau ressenti approché (dB) : filtre d'oreille, moyenne des passages les plus présents."""
    y = band(x, low=90) + 0.6 * band(x, low=1800)
    n = int(0.4 * SR)
    m = len(y) // n
    power = (y[:m * n] ** 2).reshape(m, -1).mean(axis=1) if m else np.array([(y ** 2).mean()])
    power = power[power > power.max() * 0.01]
    return 10 * np.log10(power.mean() * 2 + 1e-12)


def master(x, target=-19.0, ceiling=0.89):
    x = x * 10 ** ((target - loudness(x)) / 20)
    peak = np.abs(x).max()
    if peak > ceiling * 0.8:            # épaule douce plutôt qu'un écrêtage
        k = ceiling * 0.8
        over = np.abs(x) > k
        x = x.copy()
        x[over] = np.sign(x[over]) * (k + (ceiling - k) * np.tanh((np.abs(x[over]) - k) / (ceiling - k)))
    return x.astype('float32')
