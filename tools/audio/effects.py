"""Les bruitages : prises de son du domaine public (freesound.org, CC0) découpées,
nettoyées et replacées dans la même nef que la musique.

    python3 tools/audio/effects.py CHEMIN/VSCO-2-CE-SFZ DOSSIER_DES_PRISES

Les prises sont attendues sous la forme NUMERO.mp3 (voir assets/audio/CREDITS.md).
Écrit effets.mp3, vent.mp3, gouttes.mp3, feu.mp3 et l'index src/core/sounds.js.
"""
import json
import os
import subprocess
import sys

import numpy as np

from compose import OUT, harp, glock, violins, viola, organ, bass, n, chord, write  # noqa: E402
from compose import ROOT, gong, roll, bell
from sampler import SR, Mix, band, hall, hermite

TAKES = sys.argv[2]
ROOM = hall(2.6, seed=11, bright=4600)
NAVE = hall(4.6)


def take(ident, start=0.0, end=None):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(start), *(['-t', str(end - start)] if end else []), '-i', os.path.join(TAKES, f'{ident}.mp3'),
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


SOUNDS = {}


def sound(name, x, peak):
    SOUNDS.setdefault(name, []).append(level(x, peak))


# --- Eon -------------------------------------------------------------------
walk = band(take(792077), low=70, high=7000)
steps = [walk[i:i + int(0.34 * SR)] for i in onsets(walk, 0.4)]
for s in sorted(steps, key=lambda s: -np.abs(s).max())[2:14:2]:
    sound('step', place([(fades(level(s, 0.5)), 0, 1)], 0.6, 0.16), 0.24)
stomp = band(take(861370), low=80, high=5200)
for at in (0.17, 2.96, 5.62, 8.29):
    sound('wade', place([(fades(level(stomp[int(at * SR):int((at + 0.42) * SR)], 0.5), 0.01), 0, 1)], 0.6, 0.15), 0.22)
flap = band(take(651753, 1.62, 1.90), low=120, high=4200)
whoosh = band(take(443466, 0.70, 0.98), low=260, high=3600)
for semi in (-2, 0, 2):
    sound('jump', place([(fades(pitch(level(flap, 0.5), semi), 0.02), 0, 0.8), (fades(pitch(level(whoosh, 0.4), semi - 3), 0.05), 0.01, 0.35)], 0.5, 0.14), 0.26)
thud = take(646664, 0.5, 1.05)
for semi in (-3, -5):
    sound('land', place([(fades(pitch(band(level(thud, 0.6), high=3200), semi)), 0, 1), (fades(level(walk[onsets(walk, 0.4)[3]:][:int(0.3 * SR)], 0.4)), 0.01, 0.6)], 0.7, 0.22), 0.42)
sound('splash', place([(fades(level(band(take(547521, 0.08), high=6500), 0.6)), 0, 1), (fades(level(band(take(482953, 0.09, 1.6), low=200, high=6000), 0.5), 0.004, 0.8), 0.02, 0.4)], 3.0, 0.3), 0.6)
breath = band(take(341841, 0.6, 4.6), low=200, high=5000)
rewind = harp.note(n('D4'), 2.2, attack=0.001, release=0.3)[::-1][:int(1.6 * SR)]
sound('respawn', place([(fades(level(rewind, 0.4), 0.3), 0, 0.8), (fades(level(harp.note(n('A4'), 2.5), 0.4)), 1.55, 0.7), (fades(level(breath[:int(1.7 * SR)], 0.4), 0.8, 0.5), 0, 0.5)], 3.6, 0.6, NAVE), 0.34)

# --- Lanternes, porte, voix ---------------------------------------------------
m = Mix(7, tail=0)
m.add(fades(level(band(take(687010, 0.28), high=7500), 0.7), 0.05), 0, 1, 0, 0.25, human=0)
for i, k in enumerate(chord('D3 A3 D4 F4 A4 D5 E5 A5')):
    m.add(harp.note(k, 4, attack=0.002, release=2), 0.32 + i * 0.075, 0.55, -0.3 + i * 0.08, 0.6)
bell(m, n('D6'), 0.95, 0.24)
bell(m, n('A6'), 1.25, 0.18, -0.3)
for k in chord('D4 A4 D5'):
    m.add((viola if k < 65 else violins).note(k, 2.4, attack=1.0, release=2.4), 0.5, 0.30, 0, 0.7)
sound('ignite', fades(m.render(NAVE), 0.002, 2.5), 0.62)

ghost = band(take(489897), low=300, high=5200)
m = Mix(7.5, tail=0)
for k, pan in zip(chord('D3 A3 D4 A4 E5'), (0, -0.4, 0.4, -0.2, 0.3)):
    m.add(organ.note(k, 3.6, attack=1.6, release=2.6), 0, 0.30, pan, 0.8)
    if k > 60:
        m.add(violins.note(k, 3.6, attack=1.9, release=2.6), 0.2, 0.26, -pan, 0.85)
m.add(fades(level(ghost, 0.35), 0.8, 1.5), 0.2, 0.55, 0.2, 0.8, human=0)
sound('choir', fades(m.render(NAVE), 0.01, 2.0), 0.42)

for semi, a, b in ((0, 0.4, 2.3), (-2, 2.2, 4.3)):
    sound('whisper', place([(fades(pitch(level(ghost[int(a * SR):int(b * SR)], 0.4), semi), 0.25, 0.7), 0, 1), (fades(level(breath[:int(2 * SR)], 0.4), 0.7, 0.8), 0, 0.45)], 3.2, 0.7, NAVE), 0.30)
m = Mix(5, tail=0)
for i, k in enumerate(chord('D3 A3 E4')):
    m.add(harp.note(k, 4), 0.1 + i * 0.32, 0.5, 0, 0.6)
m.add(fades(level(breath, 0.4), 0.6, 1.2), 0, 0.45, 0, 0.6, human=0)
sound('wake', fades(m.render(NAVE), 0.01, 1.5), 0.36)
for i, name in enumerate(('A4', 'D5', 'F5')):
    m = Mix(3.4, tail=0)
    m.add(harp.note(n(name) - 12, 3), 0, 0.5, 0, 0.6, human=0)
    m.add(harp.note(n(name), 3), 0.02, 0.5, 0, 0.6, human=0)
    m.add(glock.note(n(name) + 12, 3, attack=0.001, release=1.5), 0.02, 0.35, 0, 0.7, human=0)
    sound('rune', fades(m.render(NAVE), 0.002, 1.5), 0.44)
m = Mix(6, tail=0)
gong(m, 'gong_hit_mf.wav', 0, 1.0, 0.5)
m.add(bass.note(n('D1'), 3, attack=0.02, release=2.5), 0, 0.7, 0, 0.5, human=0)
sound('gong', fades(m.render(NAVE), 0.002, 3), 0.72)

slab = band(take(844329, 5.0, 11.2), low=35, high=3800)
rock = band(take(833925, 0.05, 5.7), low=35, high=2600)
sound('grind', place([(fades(level(slab, 0.6), 0.15, 1.2), 0, 1), (fades(level(pitch(rock, -3)[:int(5.6 * SR)], 0.5), 0.6, 1.0), 0.1, 0.5)], 6.6, 0.3), 0.66)
m = Mix(5, tail=0)
m.add(fades(level(pitch(band(take(578491, 5.4, 9.0), high=900), -5), 0.6), 0.5, 1.6), 0, 1, 0, 0.4, human=0)
roll(m, 0.3, 3.0, 0.45, drum=1, rise=False)
sound('rumble', fades(m.render(ROOM), 0.01, 1.5), 0.6)
wings = band(take(651753), low=150, high=5200)
for semi, a in ((9, 1.0), (12, 1.6)):
    sound('wings', place([(fades(pitch(level(wings[int(a * SR):int((a + 1.7) * SR)], 0.5), semi), 0.01, 0.5), 0, 1)], 1.3, 0.35), 0.30)

# --- Menus : la harpe d'Eon ----------------------------------------------------
tick = place([(harp.note(n('A5'), 0.12, attack=0.001, release=0.25), 0, 0.6)], 0.5, 0.25)
sound('move', tick, 0.14)
sound('select', place([(harp.note(n('D4'), 1.8), 0, 0.6), (harp.note(n('A4'), 1.8), 0.09, 0.6), (harp.note(n('D5'), 1.8), 0.18, 0.5)], 2.6, 0.5, NAVE), 0.32)
sound('back', place([(harp.note(n('A4'), 1.2), 0, 0.5), (harp.note(n('D4'), 1.4), 0.1, 0.6)], 2.0, 0.45, NAVE), 0.28)

# --- Bande unique ---------------------------------------------------------------
# Un clic au tout début sert de repère : certains navigateurs décalent les MP3.
MARK = 0.10
tape, index, at = [np.zeros((int(0.4 * SR), 2), 'float32')], {}, 0.4
tape[0][int(MARK * SR)] = 0.95
for name, versions in SOUNDS.items():
    for x in versions:
        index.setdefault(name, []).append([round(at, 3), round(len(x) / SR, 3)])
        gap = np.zeros((int(0.08 * SR), 2), 'float32')
        tape += [x, gap]
        at += (len(x) + len(gap)) / SR
write('effets', np.concatenate(tape), '128k')
with open(os.path.join(OUT, '../../src/core/sounds.js'), 'w') as f:
    f.write("// Fichier produit par tools/audio/effects.py : [début, durée] de chaque prise dans assets/audio/effets.mp3.\n")
    f.write(f'export const MARK = {MARK};\nexport const SOUNDS = {{\n')
    f.writelines(f'  {k}: {json.dumps(v)},\n' for k, v in index.items())
    f.write('};\n')


def loop(x, cross=3.0):
    """Boucle sans couture : la fin se fond dans le début."""
    c = int(cross * SR)
    w = np.sin(np.linspace(0, np.pi / 2, c))[:, None].astype('float32')
    y = x[:-c].copy()
    y[:c] = y[:c] * w + x[-c:] * w[::-1]
    return y


def quiet(x, rms):
    return np.clip(x * rms / np.sqrt((x ** 2).mean()), -0.9, 0.9)


howl = band(take(852822, 20, 62), low=60, high=3200)
window = band(take(575243, 10, 52), low=80, high=2600)
write('vent', loop(quiet(quiet(howl, 0.06) + quiet(window, 0.045), 0.075)), '80k', loop=True)
write('gouttes', loop(quiet(band(take(609161, 4, 36), low=180, high=6500), 0.045)), '80k', loop=True)
write('feu', loop(quiet(band(take(836535, 20, 35), low=120, high=5500), 0.06), 1.5), '64k', loop=True)
