"""Les instruments de couleur : un par région, pour qu'on sache où l'on est les yeux fermés.

Prises de la Versilian Community Sample Library (CC0), un dossier par instrument et
le nom de la note dans celui du fichier. `SFZ` : le dossier qui contient `vcsl`.
"""
import glob
import os
import re

import numpy as np

from sampler import SR, Instrument, band, read

HOME = os.path.join(os.environ.get('SFZ', 'sfz'), 'vcsl')
STEPS = {'C': 0, 'D': 2, 'E': 4, 'F': 5, 'G': 7, 'A': 9, 'B': 11}


class Takes(Instrument):
    """Comme Instrument, mais les zones viennent des noms de fichiers. `octave` : le Do du milieu s'y appelle C3."""

    def __init__(self, pattern, octave=1, sustain=True, high=None, shift=None):
        self.sustain, self.high, self.shift, self.cache, self.zones = sustain, high, shift, {}, {}
        for path in sorted(glob.glob(os.path.join(HOME, pattern))):
            name = re.search(r'_([A-G])(#?)(\d)(?=[_.])|^([A-G])(#?)(\d)_', os.path.basename(path))
            if name:
                a, sharp, o = [g for g in name.groups() if g is not None]
                self.zones.setdefault(STEPS[a] + bool(sharp) + 12 * (int(o) + 1 + octave), path)
        if not self.zones:
            raise FileNotFoundError(pattern)


def struck(pattern, high=None):
    """Des coups sans hauteur : une liste de prises, au même niveau."""
    out = []
    for path in sorted(glob.glob(os.path.join(HOME, pattern))):
        x = read(path)
        level = np.abs(x).max(axis=1)
        x = x[max(0, int(np.argmax(level > level.max() * 0.05)) - int(0.004 * SR)):]
        x = x / (np.abs(x).max() + 1e-6) * 0.5
        out.append(band(x, high=high) if high else x)
    if not out:
        raise FileNotFoundError(pattern)
    return out


def hit(m, take, at, gain, pan=0.0, wet=0.5, seconds=None):
    """Pose une prise telle quelle ; `seconds` la raccourcit en fondu."""
    if seconds and len(take) > seconds * SR:
        take = take[:int(seconds * SR)].copy()
        fade = int(min(2, seconds / 3) * SR)
        take[-fade:] *= np.linspace(1, 0, fade)[:, None]
    m.add(take, at, gain, pan, wet, human=0.006)


AIR, IDIO, ZITHER, SKIN = 'Aerophones/', 'Idiophones/', 'Chordophones/Zithers/', 'Membranophones/'
MAKERS = {
    'glasses': lambda: Takes(IDIO + 'Friction Idiophones/Wine Glasses/Sustains/Slow/*.wav', high=9000),
    'kalimba': lambda: Takes(IDIO + 'Plucked Idiophones/Kalimba, Kenya/*.wav', sustain=False, high=9000),
    'recorder': lambda: Takes(AIR + 'Edge-blown Aerophones/Baroque Tenor Recorder/SusVib/*.wav', high=8000),
    'ocarina': lambda: Takes(AIR + 'Edge-blown Aerophones/Ocarina, Typical/Sustains/SusVib/*.wav', high=8000),
    'tranh': lambda: Takes(ZITHER + 'Dan Tranh/Normal/*_f_1.wav', sustain=False, high=9000),
    'psaltery': lambda: Takes(ZITHER + 'Psaltery, Bowed and Plucked/LongBow/*.wav', high=8500),
    'psaltery_pluck': lambda: Takes(ZITHER + 'Psaltery, Bowed and Plucked/Pluck/*.wav', sustain=False, high=9000),
    'harmonica': lambda: Takes(AIR + 'Free Aerophones/Harmonica-Hohner-Super64/Sustains/Vib/*.wav', high=7000),
    'chimes': lambda: Takes(IDIO + 'Struck Idiophones/Hand Chimes/*.wav', sustain=False),
    'sax': lambda: Takes(AIR + 'Reed Aerophones/Tenor Saxophone/Vibrato/*.wav', high=7500),
    'vibes': lambda: Takes(IDIO + 'Struck Idiophones/Vibraphone/Soft Mallets/*_v2_*.wav', sustain=False),
    'vibes_bowed': lambda: Takes(IDIO + 'Struck Idiophones/Vibraphone/Bowed/*.wav'),
    'harpsichord': lambda: Takes(ZITHER + 'Harpsichord, French/Sustains/*.wav', sustain=False, high=9000),
    'chamber': lambda: Takes(AIR + "Edge-blown Aerophones/Renaissance Organ/8'/*_Room_*.wav", high=8000),
    'sea': lambda: struck(SKIN + 'Other Membranophones/Ocean Drum/*.wav', 6000),
    'anvil': lambda: struck(IDIO + 'Struck Idiophones/Anvil/*_v1_*.wav', 7000),
    'ratchet': lambda: struck(IDIO + 'Struck Idiophones/Ratchet/*.wav', 7000),
    'wood': lambda: struck(IDIO + 'Struck Idiophones/Woodblock/*.wav', 7000),
    'snare': lambda: struck(SKIN + 'Struck Membranophones/Snare Drum, Rope Tension/Low/*sn_Main_vl[12]*.wav', 6000),
}
_ready = {}


def __getattr__(name):
    """`vcsl.sax` : l'instrument n'est lu qu'à sa première note."""
    if name not in MAKERS:
        raise AttributeError(name)
    if name not in _ready:
        _ready[name] = MAKERS[name]()
    return _ready[name]
