"""Le groupe : une vraie guitare électrique, une vraie basse, une énorme batterie, et l'ampli.

L'orchestre joue la partition (regions, treizieme, profundis) ; le groupe joue par-dessus,
mesure par mesure, sur les mêmes accords. `battles.py` écrit ce qu'il joue pour chaque gardien.

Prises de son, toutes CC0. Dans ROCK : birch/ (47 notes de guitare, ntnvsl) et xaq/ (xaq9000), avec leur
list.json (freesound.org). Dans SFZ : big-rusty-drums/ et growlybass/ (Karoryfer, github.com/sfzinstruments).
"""
import json
import os
import re
import subprocess

import numpy as np
from scipy.signal import fftconvolve, firwin2, resample_poly

from sampler import SR, band, hall, hermite, pitch_offset

ROCK, SFZ = os.environ.get('ROCK', ''), os.environ.get('SFZ', '')
DRUMS, BASS = os.path.join(SFZ, 'big-rusty-drums'), os.path.join(SFZ, 'growlybass')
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
    """Big Rusty Drums, une énorme batterie : chaque coup existe en plusieurs forces, quatre fois chacune,
    pris de près et de haut. On frappe plus fort, c'est un autre enregistrement ; deux coups de suite ne sont jamais le même.

    voix : (dossier, micros et leur dosage, durée, [réglage])"""

    PARTS = {
        'k': ('kick_24/kick', {'kick': 1.0, 'oh': .55, 'sn': .12}, .55), 's': ('snare_14/rimshot', {'top': .8, 'btm': .5, 'oh': 1.0}, .75), 'g': ('snare_14/center', {'top': .9, 'btm': .5, 'oh': .5}, .3),
        'e': ('snare_14/rimshot', {'top': .8, 'btm': .7, 'oh': .5}, .24), 'h': ('hihat_14/tc', {'cl': 1.0, 'oh': .5}, .2), 'o': ('hihat_14/ho', {'cl': 1.0, 'oh': .6}, .6), 'p': ('hihat_14/chik', {'cl': 1.0, 'oh': .5}, .2),
        'r': ('ride_22/rd', {'cl': .8, 'oh': .8}, 2.2), 'b': ('ride_22/bl', {'cl': .9, 'oh': .7}, 1.8), 'c': ('crash_17/cr', {'cl': .5, 'oh': 1.0}, 3.6), 'C': ('crash_sizzle_17/cr', {'cl': .5, 'oh': 1.0}, 3.6),
        'n': ('china_18/cn', {'cl': .6, 'oh': 1.0}, 1.9), 't': ('stack_3_layer/ed', {'cl': 1.0, 'oh': .6}, .4),
        '1': ('tom_14/center', {'cl': 1.0, 'oh': .7}, 1.0), '2': ('tom_15/center', {'cl': 1.0, 'oh': .7}, 1.2), '3': ('tom_22/center', {'cl': 1.0, 'oh': .8}, 1.7),
    }

    def __init__(self):
        self.files, self.cache, self.turn = {}, {}, {}
        for who, (folder, mics, _) in self.PARTS.items():
            root = os.path.join(DRUMS, 'Samples', folder)
            layers = {}
            for name in os.listdir(os.path.join(root, next(iter(mics)))):
                found = re.match(r'(.+_vl(\d+)_rr(\d+))\.flac$', name)
                if found:
                    layers.setdefault(int(found[2]), []).append(name)
            self.files[who] = [sorted(layers[k]) for k in sorted(layers)]
        # Le clic d'un batteur de métal : la grosse caisse rouillée est énorme, mais ronde.
        self.click = band(tight(mp3(takes('xaq')['xaq_kik_loud']), 0.16), 1500)

    def __call__(self, who, force):
        """Un coup. `force` de 0 à 1 choisit la prise ; le volume, c'est à celui qui appelle de le régler."""
        layers = self.files[who]
        k = int(np.clip(round(force ** 0.8 * (len(layers) - 1)), 0, len(layers) - 1))
        turn = self.turn[who, k] = (self.turn.get((who, k), -1) + 1) % len(layers[k])
        if (who, k, turn) not in self.cache:
            folder, mics, seconds = self.PARTS[who]
            shots = [(mp3(os.path.join(DRUMS, 'Samples', folder, mic, layers[k][turn]))[:int(seconds * 1.3 * SR)], g) for mic, g in mics.items()]
            size = min(len(x) for x, _ in shots)
            x = tight(sum(x[:size] / np.abs(shots[0][0]).max() * g for x, g in shots), seconds)
            if who == 'k':
                x = x + 0.9 * band(x, 2000, 7000) + 0.8 * band(x, 34, 72)
                x[:len(self.click)] += self.click[:len(x)] * 0.5
            if who in 'se':
                x = x + 0.35 * band(x, 3200)
            self.cache[who, k, turn] = (x / np.abs(x).max()).astype('float32')
        return self.cache[who, k, turn]


class Bass:
    """Growlybass, une vraie basse jouée au médiator : accordée jusqu'au do dièse, chaque note prise quatre fois."""

    ROOTS = {25: 'db2', 28: 'e2', 30: 'gb2', 33: 'a2', 36: 'c3', 39: 'eb3', 42: 'gb3', 45: 'a3'}

    def __init__(self):
        self.raw, self.cache, self.turn = {}, {}, 0

    def _take(self, root, kind, turn):
        who = root, kind, turn
        if who not in self.raw:
            folder = 'staccato' if kind == 'staccato' else 'sustain'
            x = mp3(os.path.join(BASS, folder, f'{self.ROOTS[root]}_{kind}_rr{turn}.wav')).mean(axis=1)
            x = x[max(0, int(np.argmax(np.abs(x) > np.abs(x).max() * 0.03)) - 20):]
            self.raw[who] = x / np.sqrt((x[:SR // 3] ** 2).mean()) * 0.1
        return self.raw[who]

    def note(self, midi, dur, mute=False):
        self.turn += 1
        root = min(self.ROOTS, key=lambda k: abs(k - midi))
        who = midi, round(dur, 3), mute, self.turn % 4 + 1
        if who not in self.cache:
            y = hermite(self._take(root, 'staccato' if mute else 'ff', who[3])[:, None], 2 ** ((midi - root) / 12), int((dur + 0.03) * SR))[:, 0].copy()
            r = min(len(y), int(0.02 * SR))
            y[-r:] *= np.linspace(1, 0, r)
            self.cache[who] = y.astype('float32')
        return self.cache[who]


GAIN = {'k': 1.0, 's': 1.0, 'g': 0.30, 'e': 0.62, 'h': 0.27, 'o': 0.30, 'p': 0.2, 'r': 0.28, 'b': 0.32, 'c': 0.44, 'C': 0.40, 'n': 0.46, 't': 0.40, '1': 0.80, '2': 0.86, '3': 0.95}
PAN = {'h': 0.35, 'o': 0.35, 'p': 0.35, 'r': -0.45, 'b': -0.45, 'c': -0.35, 'C': 0.4, 'n': 0.5, 't': -0.5, '1': 0.35, '2': 0.05, '3': -0.35, 'e': 0.15}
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


kit = gtr = low = None


class Band:
    """Une scène : deux guitares écartées, une basse, une guitare soliste, une batterie."""

    def __init__(self, seconds, tail=3.0):
        global kit, gtr, low
        kit, gtr, low = kit or Kit(), gtr or Guitar(), low or Bass()
        self.seconds, self.size = seconds, int((seconds + tail) * SR)
        self.di = {k: np.zeros(self.size, 'float32') for k in ('left', 'right', 'bass', 'lead', 'second')}
        self.drums = np.zeros((self.size, 2), 'float32')
        self.skins = np.zeros((self.size, 2), 'float32')         # caisse claire et toms, pour la grande pièce
        self.crashes = 0
        self.pump = np.zeros(self.size, 'float32')          # où tombent les coups : l'orchestre s'efface un instant

    def _put(self, bus, x, at, g):
        i = int(at * SR)
        if 0 <= i < self.size:
            x = x[:self.size - i]
            self.di[bus][i:i + len(x)] += x * g

    def hit(self, who, at, g=1.0, rate=1.0):
        if who == 'c':                                              # une crash à gauche, une à droite, chacune son tour
            self.crashes += 1
            who = 'cC'[self.crashes % 2]
        x = kit(who, min(1, g))
        if rate != 1:
            x = speed(x, rate)
        g = g * GAIN[who] * rng.uniform(0.92, 1.05)
        i, p = max(0, int((at + rng.normal(0, 0.0016)) * SR)), PAN.get(who, 0)
        x = x[:max(0, self.size - i)]
        x = x * g * np.array([np.cos((p + 1) * np.pi / 4), np.sin((p + 1) * np.pi / 4)], 'float32') * 1.414
        self.drums[i:i + len(x)] += x
        if who in 's123':
            self.skins[i:i + len(x)] += x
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

    def riff(self, root, text, at, step, g=1.0, bass=True, fifth=True, sides=('left', 'right')):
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
            if bass:
                b = k - 12
                while b < 26:
                    b += 12
                while b > 43:
                    b -= 12
                self._put('bass', low.note(b, dur, mute), at + i * step, g * (1.1 if mute else 1.0))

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
            clean = band(self.di['bass'][:, None], 34, 190)[:, 0]          # le ventre, propre et tenu
            dirt = amp(self.di['bass'], 14, cab(80, 3800, 2.0, 0.9), 70)   # et les cordes, qui grognent par-dessus
            fold = 1 - 0.45 * self.pump                                    # la grosse caisse passe devant, puis la basse revient
            out += ((level(np.tanh(clean * 7), 0.112) * fold) + level(band(dirt[:, None], 260)[:, 0], 0.062))[:, None] * m['bass']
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
        d = d + 0.95 * band(d, 5200) + 0.75 * band(d, 3200, 8500)                                   # les cymbales rouillées sont sombres : on rouvre le haut
        out += band(d, 34) * 0.5 * m['drums']
        room = hall(0.9, seed=8, bright=7500)
        wet += band(d, 260) * 0.06 * m['drums']
        # Une grande pièce coupée net, comme en 1985 : la caisse claire remplit tout, puis plus rien.
        t = np.arange(int(0.26 * SR)) / SR
        burst = rng.standard_normal((len(t), 2)).astype('float32') * (np.exp(-t * 4) * np.clip((0.26 - t) / 0.03, 0, 1) * np.clip(t / 0.006, 0, 1))[:, None].astype('float32')
        burst = band(burst, 220, 5200) / np.sqrt(len(t))
        skins = band(self.skins, 150)
        out += np.stack([fftconvolve(skins[:, c], burst[:, c])[:self.size] for c in (0, 1)], axis=1).astype('float32') * 0.34 * m['drums']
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
