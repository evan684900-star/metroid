"""Le groupe : une vraie guitare électrique, une basse, deux vraies batteries, et l'ampli.

L'orchestre joue la partition (regions, treizieme, profundis) ; le groupe joue par-dessus,
mesure par mesure, sur les mêmes accords. `battles.py` écrit ce qu'il joue pour chaque gardien.

Prises de son (CC0, freesound.org) dans ROCK : birch/ (47 notes de guitare, ntnvsl), ks/ (Uberproduktion)
et xaq/ (xaq9000), avec le list.json de chaque paquet.
"""
import json
import os
import subprocess

import numpy as np
from scipy.signal import fftconvolve, firwin2, resample_poly

from sampler import SR, band, hall, hermite, pitch_offset

ROCK = os.environ.get('ROCK', '')
rng = np.random.default_rng(13)


def mp3(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, 'float32').reshape(-1, 2).copy()


def takes(pack):
    return {name.replace('.wav', ''): os.path.join(ROCK, pack, i + '.mp3') for i, (name, *_) in json.load(open(os.path.join(ROCK, pack, 'list.json'))).items()}


def tight(x, seconds, start=0.02):
    """Coupe avant l'attaque, et éteint la fin."""
    a = np.abs(x).max(axis=1)
    x = x[max(0, int(np.argmax(a > a.max() * start)) - 30):][:int(seconds * SR)].copy()
    r = min(len(x), int(seconds * SR * 0.4))
    x[-r:] *= np.linspace(1, 0, r)[:, None].astype('float32') ** 1.5
    return x / np.abs(x).max()


def speed(x, ratio):
    return hermite(x, ratio, int(len(x) / ratio)) if ratio != 1 else x


class Kit:
    """Deux batteries superposées : l'une donne le bois, l'autre le claquant."""

    def __init__(self):
        k, x = takes('ks'), takes('xaq')
        def mix(*parts):
            out = np.zeros((max(len(p) for p, _ in parts), 2), 'float32')
            for p, g in parts:
                out[:len(p)] += p * g
            return out / np.abs(out).max()
        ks = lambda name, s: tight(mp3(k[name]), s)
        xq = lambda name, s: tight(mp3(x[name]), s)
        kick = mix((xq('xaq_kik_loud', 0.32), 0.9), (ks('KS Kick', 0.4), 0.6))
        kick = kick + 1.1 * band(kick, 2200, 7000)                     # le clic du batteur, pour qu'on l'entende sous les guitares
        snare = mix((xq('xaq_snr_hvy', 0.5), 0.8), (ks('KS Snare', 0.4), 0.75))
        self.v = {
            'k': kick, 's': snare + 0.5 * band(snare, 3000), 'g': mix((xq('xaq_med_snr', 0.22), 1)), 'e': speed(mix((xq('xaq_rimshot', 0.3), 1), (ks('KS Snare', 0.25), 0.7)), 1.32),
            'h': mix((ks('KS HiHat 18 Inch closed', 0.18), 1), (xq('xaq_hh_closed', 0.18), 0.6)), 'o': xq('xaq_hh_open', 0.55), 'p': ks('KS HiHat 18 Inch Pedal', 0.2),
            'r': ks('KS Ride Meinl 20 Inch', 1.4), 'b': xq('xaq_bell', 1.6), 'c': mix((ks('KS Crash Paiste 18 Inch', 3.2), 1), (xq('xaq_crash', 3.2), 0.8)), 'n': mix((xq('xaq_china', 1.6), 1), (ks('KS China Meinl 18 Inch', 1.6), 0.7)),
            '1': mix((ks('KS Tom high', 0.8), 1), (xq('xaq_tom1', 0.8), 0.7)), '2': mix((ks('KS Tom low', 0.9), 1), (xq('xaq_tom2', 0.9), 0.8)), '3': xq('xaq_tom3', 1.3),
        }


GAIN = {'k': 1.0, 's': 0.92, 'g': 0.30, 'e': 0.62, 'h': 0.30, 'o': 0.30, 'p': 0.2, 'r': 0.30, 'b': 0.34, 'c': 0.42, 'n': 0.46, '1': 0.72, '2': 0.80, '3': 0.86}
PAN = {'h': 0.35, 'o': 0.35, 'p': 0.35, 'r': -0.45, 'b': -0.45, 'c': -0.3, 'n': 0.5, '1': 0.3, '2': -0.15, '3': -0.4, 'e': 0.15}
HARD = {'X': 1.0, 'x': 0.78, 'o': 0.45}


def cab(low=85, high=4900, bite=2.4, scoop=0.62):
    """L'enceinte : quatre haut-parleurs de douze pouces ne laissent ni le grave traîner ni l'aigu crisser."""
    f = [0, low * .6, low, 160, 420, 800, 1600, high * .56, high * .74, high, high * 1.35, high * 1.9, SR / 2]
    g = [0, .05, .8, 1.05, scoop, .72, 1.1, 1.5 * bite / 2, 1.2, .55, .10, .01, 0]
    return firwin2(1025, f, g, fs=SR).astype('float32')


def amp(x, drive, tone, tightness=130):
    """Une lampe : on serre le grave, on pousse le médium, et ça sature. Suréchantillonné, pour ne pas grincer faux."""
    x = band(x[:, None], tightness)[:, 0]
    x = x + 0.9 * band(x[:, None], 600, 1900)[:, 0]
    up = resample_poly(x, 3, 1).astype('float32') * drive
    up = np.tanh(up + 0.18) - np.tanh(0.18)
    up = np.tanh(up * 1.8)
    return fftconvolve(resample_poly(up, 1, 3).astype('float32')[:len(x)], tone, mode='same').astype('float32')


def level(x, to):
    n = int(0.05 * SR)
    m = len(x) // n
    p = (x[:m * n].reshape(m, n, -1) ** 2).mean(axis=(1, 2))
    p = p[p > p.max() * 0.05] if p.max() > 0 else p
    return x * (to / (np.sqrt(p.mean()) + 1e-9)) if len(p) and p.max() > 0 else x


class Guitar:
    """Les 47 notes, prises en direct dans l'ampli. Une note demandée deux fois ressert."""

    def __init__(self):
        self.files = {int(k): v for k, v in takes('birch').items()}
        self.raw, self.cache, self.off = {}, {}, {}

    def _take(self, key):
        if key not in self.raw:
            whole = tight(mp3(self.files[key]), 4.2)
            self.off[key] = pitch_offset(whole, key)                  # guitare faite à la main : chaque case a son petit écart
            x = whole.mean(axis=1)
            self.raw[key] = x / np.sqrt((x[:SR] ** 2).mean()) * 0.1
        return self.raw[key]

    def note(self, midi, dur, mute=False, bend=0.0):
        """`mute` : la paume posée sur les cordes. `bend` : de combien de demi-tons il tire la corde en arrivant."""
        who = (round(midi, 2), round(dur, 3), mute, bend)
        if who in self.cache:
            return self.cache[who]
        key = int(np.clip(round(midi), 40, 86))
        x, count = self._take(key)[:, None], int((dur + 0.03) * SR)
        ratio = 2 ** ((midi - key - self.off[key]) / 12)
        if bend:
            t = np.arange(count) / SR
            glide = 2 ** (-bend * np.exp(-t / 0.05) / 12) * (1 + 0.0045 * np.sin(2 * np.pi * 5.6 * t) * np.clip((t - .22) * 4, 0, 1))
            pos = np.cumsum(ratio * glide)
            pos = pos[pos < len(x) - 2]
            i = pos.astype(int)
            f = (pos - i).astype('float32')
            y = x[i, 0] * (1 - f) + x[i + 1, 0] * f
        else:
            y = hermite(x, ratio, count)[:, 0]
        t = np.arange(len(y)) / SR
        if mute:
            y = band((y * np.exp(-t / 0.075))[:, None], None, 1500)[:, 0] * 1.5
        else:
            y = y * np.exp(-t / 9) * (1 + 0.5 * np.exp(-t / 0.02))
        r = min(len(y), int(0.022 * SR))
        y[-r:] *= np.linspace(1, 0, r)
        self.cache[who] = y.astype('float32')
        return self.cache[who]


kit = gtr = None


class Band:
    """Une scène : deux guitares écartées, une basse, une guitare soliste, une batterie."""

    def __init__(self, seconds, tail=3.0):
        global kit, gtr
        kit, gtr = kit or Kit(), gtr or Guitar()
        self.seconds, self.size = seconds, int((seconds + tail) * SR)
        self.di = {k: np.zeros(self.size, 'float32') for k in ('left', 'right', 'bass', 'lead', 'second')}
        self.drums = np.zeros((self.size, 2), 'float32')
        self.pump = np.zeros(self.size, 'float32')          # où tombent les coups : l'orchestre s'efface un instant

    def _put(self, bus, x, at, g):
        i = int(at * SR)
        if 0 <= i < self.size:
            x = x[:self.size - i]
            self.di[bus][i:i + len(x)] += x * g

    def hit(self, who, at, g=1.0, rate=1.0):
        x = kit.v[who]
        if rate != 1:
            x = speed(x, rate)
        g = g * GAIN[who] * rng.uniform(0.92, 1.05)
        i, p = max(0, int((at + rng.normal(0, 0.0016)) * SR)), PAN.get(who, 0)
        x = x[:max(0, self.size - i)]
        self.drums[i:i + len(x)] += x * g * np.array([np.cos((p + 1) * np.pi / 4), np.sin((p + 1) * np.pi / 4)], 'float32') * 1.414
        if who in 'ks' and g > 0.5:
            n = min(int(0.13 * SR), self.size - i)
            if n > 0:
                self.pump[i:i + n] = np.maximum(self.pump[i:i + n], np.linspace(1, 0, n))

    def beat(self, at, step, **voices):
        """`beat(at, step, k='X..x', s='..X.')` : une lettre par pas ; X fort, x moyen, o léger."""
        for who, text in voices.items():
            who = who[-1]
            for i, c in enumerate(text.replace(' ', '')):
                if c in HARD:
                    self.hit(who, at + i * step, HARD[c])

    def stutter(self, at, seconds, count, who='e', rise=0.0, g=0.7):
        """Le même coup, haché de plus en plus serré : la bande accroche, puis repart."""
        for i in range(count):
            t = i / count
            self.hit(who, at + seconds * t, g * (0.55 + 0.45 * t), 2 ** (rise * t / 12))

    def riff(self, root, text, at, step, g=1.0, low=True, fifth=True, sides=('left', 'right')):
        """`riff(40, '0m 0m 3 - 5 . ', …)` : intervalle depuis la basse ; m étouffé, - on tient, . on se tait, h : l'octave au-dessus."""
        cells = text.split()
        for i, c in enumerate(cells):
            if c in '-.':
                continue
            span = 1
            while i + span < len(cells) and cells[i + span] == '-':
                span += 1
            mute, up = 'm' in c, 'h' in c
            k = root + int(c.strip('mh')) + (12 if up else 0)
            dur = step * (min(span, 1) * 0.92 if mute else span * 0.97)
            for side in sides:
                late, off = (0.0, -0.035) if side == 'left' else (0.009 + rng.uniform(0, 0.004), 0.04)      # deux prises, jamais tout à fait ensemble
                notes = ((0, 1.0), (7, .8), (12, .55)) if fifth else ((0, 1.0),)
                for q, h in notes:
                    self._put(side, gtr.note(k + q + off, dur, mute), at + i * step + late, g * h * (0.95 if mute else 0.8))
            if low:
                b = k - 12
                while b < 26:
                    b += 12
                while b > 43:
                    b -= 12
                self._put('bass', gtr.note(b, dur * (1.0 if mute else 1.0), False), at + i * step, g)

    def solo(self, text, at, beat, g=1.0, bus='lead', up=0, bend=0.6):
        """Chante une ligne écrite comme pour l'orchestre : 'A4:3 D5:1 -:2'."""
        from compose import n
        t = at
        for token in text.split():
            name, length = token.split(':')
            length = float(length) * beat
            if name != '-':
                k = n(name) + up
                while k > 88:
                    k -= 12
                self._put(bus, gtr.note(k, length * 0.98, False, bend if length > 0.2 else 0.01), t, g)
            t += length
        return t

    def render(self, mix=None):
        """Tout passe dans son ampli, puis dans la pièce."""
        m = {'left': 1, 'bass': 1, 'lead': 1, 'drums': 1, **(mix or {})}
        out = np.zeros((self.size, 2), 'float32')
        walls = cab(), cab(80, 4600, 2.1, 0.7)
        for side, tone, pan in (('left', walls[0], -0.92), ('right', walls[1], 0.92)):
            if np.abs(self.di[side]).max() > 0:
                y = amp(self.di[side], 26, tone)
                out += level(y, 0.105 * m['left'])[:, None] * np.array([np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)], 'float32') * 1.2
        if np.abs(self.di['bass']).max() > 0:
            clean = band(self.di['bass'][:, None], 34, 210)[:, 0]
            dirt = amp(self.di['bass'], 9, cab(70, 3000, 1.6, 0.8), 60)
            out += (level(np.tanh(clean * 6), 0.115) + level(band(dirt[:, None], 240)[:, 0], 0.045))[:, None] * m['bass']
        wet = np.zeros_like(out)
        for bus, pan in (('lead', -0.12), ('second', 0.3)):
            if np.abs(self.di[bus]).max() > 0:
                y = level(amp(self.di[bus], 15, cab(140, 5600, 2.2, 0.95), 180), 0.095 * m['lead'])
                echo = np.zeros_like(y)
                for k, (late, g) in enumerate(((0.27, .32), (0.54, .16), (0.81, .08))):
                    d = int(late * SR)
                    echo[d:] += y[:-d] * g
                out += y[:, None] * np.array([np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)], 'float32') * 1.2
                wet += np.stack([echo * 0.7 + y * 0.12, echo + y * 0.12], axis=1).astype('float32')
        d = self.drums
        d = 0.62 * d + 0.5 * np.tanh(d * 2.6)                          # la moitié écrasée : la batterie respire et cogne à la fois
        out += band(d, 38) * 0.44 * m['drums']
        room = hall(0.9, seed=8, bright=7500)
        wet += band(d, 260) * 0.07 * m['drums']
        out += np.stack([fftconvolve(wet[:, c], room[:, c])[:self.size] for c in (0, 1)], axis=1).astype('float32') * 0.9
        n = int(self.seconds * SR)
        loop = out[:n].copy()
        loop[:self.size - n] += out[n:]
        return loop

    def over(self, orchestra, gain=1.0, low=150, duck=0.4, mix=None):
        """Pose le groupe sur l'orchestre : celui-ci laisse le grave à la basse, et plie à chaque coup."""
        n = int(self.seconds * SR)
        o = band(orchestra[:n], low) if low else orchestra[:n]
        o = level(o, 0.11 * gain) * (1 - duck * self.pump[:n, None])
        return o + self.render(mix)
