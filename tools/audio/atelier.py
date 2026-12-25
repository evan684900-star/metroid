"""L'établi des bruitages : découper une prise, la transposer, la placer dans la nef, l'enregistrer.

Partagé par effects.py (le premier acte) et treizieme-heure.py (le deuxième). Les prises sont
attendues sous la forme NUMERO.mp3 dans le dossier donné en deuxième argument.
"""
import json
import os
import subprocess
import sys

import numpy as np

from compose import n, timpani, write
from sampler import SR, Mix, band, hall, hermite

TAKES = sys.argv[2]
ROOM = hall(2.6, seed=11, bright=4600)
NAVE = hall(4.6)
SOUNDS = {}


def take(ident, start=0.0, end=None, kind='.mp3'):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(start), *(['-t', str(end - start)] if end else []), '-i', os.path.join(TAKES, f'{ident}{kind}'),
                          '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, '<f4').reshape(-1, 2).copy()


def fades(x, start=0.004, end=0.12):
    a, b = int(start * SR), min(len(x), int(end * SR))
    x = x.copy()
    x[:a] *= np.linspace(0, 1, a)[:, None]
    x[-b:] *= np.linspace(1, 0, b)[:, None] ** 1.5
    return x


def level(x, peak):
    return x / (np.abs(x).max() + 1e-9) * peak


def pitch(x, semitones):
    r = 2 ** (semitones / 12)
    return hermite(x, r, int(len(x) / r))


def onsets(x, gap, above=0.25):
    """Débuts des sons nettement plus forts que ce qui les précède."""
    h = int(0.005 * SR)
    e = np.sqrt((x[:len(x) // h * h].mean(axis=1).reshape(-1, h) ** 2).mean(axis=1))
    found, i = [], 0
    while i < len(e):
        if e[i] > e.max() * above:
            found.append(max(0, i * h - int(0.008 * SR)))
            i += int(gap / 0.005)
        i += 1
    return found


def place(parts, seconds, wet=0.3, room=ROOM):
    m = Mix(seconds, tail=0)
    for x, at, gain in parts:
        m.add(x, at, gain, 0, wet, human=0)
    return fades(m.render(room), 0.002, min(0.5, seconds * 0.4))


def sound(name, x, peak):
    SOUNDS.setdefault(name, []).append(level(x, peak))


def cut(ident, a, b, low=80, high=7000, semi=0.0, start=0.006, end=0.08, peak=0.5):
    return fades(level(pitch(band(take(ident, a, b), low=low, high=high), semi), peak), start, end)


def strike(k, dur=1.0, gain=0.5):
    return level(timpani.note(k, dur, attack=0.001, release=0.6), gain)


def mixed(seconds, parts, wet=0.3, room=ROOM):
    return place(parts, seconds, wet, room)


# --- Les bandes -----------------------------------------------------------------
# Un clic au tout début sert de repère : certains navigateurs décalent les MP3.
MARK = 0.10


def tape(file, rate, number, sounds, mono=False):
    """Met bout à bout toutes les prises ; rend l'index [début, durée, bande] de chacune."""
    index = {}
    strip, at = [np.zeros((int(0.4 * SR), 2), 'float32')], 0.4
    strip[0][int(MARK * SR)] = 0.95
    for name, versions in sounds.items():
        for x in versions:
            index.setdefault(name, []).append([round(at, 3), round(len(x) / SR, 3)] + [number] * bool(number))
            gap = np.zeros((int(0.08 * SR), 2), 'float32')
            strip += [x, gap]
            at += (len(x) + len(gap)) / SR
    write(file, np.concatenate(strip), rate, mono=mono)
    return index


def index_file(path, index, script, const, head=''):
    with open(path, 'w') as f:
        f.write(f'// Fichier produit par tools/audio/{script} : [début, durée, bande] de chaque prise.\n{head}export const {const} = {{\n')
        f.writelines(f"  '{k}': {json.dumps(v)},\n" for k, v in index.items())
        f.write('};\n')
