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
from compose import ROOT, gong, roll, bell, solo, cello, horn, timpani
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

# --- Parties 2 et 3 : esquives, armes, pouvoirs, ennemis --------------------------
def cut(ident, a, b, low=80, high=7000, semi=0.0, start=0.006, end=0.08, peak=0.5):
    return fades(level(pitch(band(take(ident, a, b), low=low, high=high), semi), peak), start, end)


def strike(k, dur=1.0, gain=0.5):
    return level(timpani.note(k, dur, attack=0.001, release=0.6), gain)


air = [(840716, 0.08, 0.42), (263595, 0.02, 0.22), (263595, 0.62, 0.80), (263595, 1.04, 1.22)]
for semi, (i, a, b) in zip((1, 2, 0), air[1:]):                       # épée : net, un peu de métal
    sound('swing-epee', place([(cut(i, a, b, 200, 6500, semi, 0.02), 0, 1), (cut(443466, 0.70, 0.98, 700, 6500, semi + 2, 0.05), 0.02, 0.3)], 0.5, 0.18), 0.24)
for semi in (6, 8, 10):                                                # lame spectrale : un souffle qui tinte
    sound('swing-spectrale', place([(cut(840716, 0.08, 0.42, 500, 9000, semi, 0.02), 0, 0.8), (level(glock.note(n('A5') + semi, 0.5, attack=0.03, release=0.4), 0.18), 0.02, 0.5)], 0.7, 0.4), 0.18)
for semi in (-3, -5):                                                  # lance : un trait
    sound('swing-lance', place([(cut(263595, 0.62, 0.80, 160, 5000, semi, 0.01), 0, 1), (cut(840716, 0.08, 0.42, 300, 5000, semi, 0.03), 0.03, 0.5)], 0.55, 0.2), 0.27)
for semi in (-8, -10):                                                 # faux : large et lourde
    sound('swing-faux', place([(cut(840716, 0.05, 0.42, 90, 4200, semi, 0.05, 0.2), 0, 1), (cut(443466, 0.60, 0.98, 300, 5000, semi + 4, 0.08), 0.08, 0.5)], 0.9, 0.3), 0.32)
for semi in (0, -2, 2):
    sound('hit', place([(cut(323526, 0.10, 0.34, 90, 6000, semi - 2), 0, 1), (cut(680329, 0.0, 0.16, 120, 5000, semi - 5), 0.0, 0.55), (strike(n('D2'), 0.4, 0.4), 0, 0.6)], 0.5, 0.2), 0.42)
for semi in (0, 2, -2):
    sound('hit-fer', place([(cut(782966, [0.05, 1.05, 1.70][semi % 3], [0.45, 1.45, 2.10][semi % 3], 200, 7500, semi), 0, 0.9), (cut(522701, 0.34, 0.75, 120, 6000, semi - 3), 0, 0.5), (strike(n('A2'), 0.4, 0.4), 0, 0.4)], 0.8, 0.28), 0.42)
sound('crit', place([(cut(395370, 0.06, 0.32, 200, 9000, -3), 0, 0.8), (cut(269025, 0.05, 0.34, 150, 6000, -6), 0.01, 0.6), (strike(n('D2'), 1.2, 0.6), 0, 1), (level(glock.note(n('D6'), 1.0, attack=0.001, release=0.8), 0.25), 0.01, 0.6)], 1.4, 0.35), 0.6)
sound('hurt', place([(cut(680329, 0.0, 0.2, 80, 4000, -7), 0, 0.9), (strike(n('F2'), 0.8, 0.6), 0, 1), (fades(level(breath[:int(0.5 * SR)], 0.4), 0.02, 0.3), 0.03, 0.5)], 1.0, 0.3), 0.5)
m = Mix(5.5, tail=0)
gong(m, 'gong_hit_mp.wav', 0.3, 0.8, 0.6)
for i, k in enumerate(chord('A4 F4 E4 D4 A3 D3')):
    m.add(harp.note(k, 3), 0.1 + i * 0.26, 0.5, 0, 0.6)
m.add(fades(level(breath, 0.4), 0.4, 1.5), 0.2, 0.5, 0, 0.7, human=0)
sound('mort', fades(m.render(NAVE), 0.002, 2.5), 0.5)

for semi in (-3, -1):
    sound('dodge', place([(cut(651753, 1.62, 1.90, 120, 4200, semi, 0.02), 0, 0.9), (cut(263595, 0.02, 0.22, 200, 3600, semi - 2, 0.03), 0.02, 0.7), (fades(level(walk[:int(0.2 * SR)], 0.3)), 0.16, 0.5)], 0.6, 0.16), 0.28)
sound('dash', place([(cut(840716, 0.05, 0.42, 90, 5200, -6, 0.02, 0.2), 0, 1), (fades(level(rewind[-int(0.35 * SR):], 0.4), 0.2, 0.05), 0, 0.45), (strike(n('D2'), 0.6, 0.4), 0, 0.5), (fades(level(ghost[int(0.6 * SR):int(1.3 * SR)], 0.3), 0.1, 0.4), 0.05, 0.4)], 1.0, 0.4), 0.42)
sound('double', place([(fades(pitch(level(flap, 0.5), 3), 0.01), 0, 0.8), (level(harp.note(n('A4'), 0.8), 0.3), 0.0, 0.5), (level(harp.note(n('E5'), 0.9), 0.3), 0.05, 0.5)], 1.2, 0.4), 0.28)
sound('agrippe', place([(fades(level(walk[onsets(walk, 0.4)[2]:][:int(0.2 * SR)], 0.4)), 0, 1), (cut(651753, 1.62, 1.82, 150, 3000, -5), 0.01, 0.5)], 0.5, 0.14), 0.24)
sound('charge', place([(level(harp.note(n('D5'), 1), 0.3), 0, 0.6), (level(glock.note(n('A5'), 1.2, attack=0.001, release=0.8), 0.3), 0.03, 0.8)], 1.3, 0.5), 0.26)
sound('vide', place([(level(harp.note(n('D3'), 0.10, attack=0.001, release=0.08), 0.4), 0, 1), (level(harp.note(n('Eb3'), 0.10, attack=0.001, release=0.08), 0.4), 0.02, 0.7)], 0.5, 0.15), 0.2)

m = Mix(2.6, tail=0)                                                   # onde : la note de la ville, lancée
for k, g in ((n('A4'), 0.7), (n('A5'), 0.45), (n('E5'), 0.35)):
    m.add(solo.note(k, 0.7, attack=0.05, release=1.0), 0.02, g, 0, 0.6, human=0)
bell(m, n('A5'), 0, 0.4, 0)
m.add(cut(840716, 0.05, 0.42, 200, 6000, -2, 0.02), 0, 0.5, 0, 0.4, human=0)
sound('onde', fades(m.render(ROOM), 0.002, 1.2), 0.48)
sound('griffe', place([(cut(395370, 0.06, 0.34, 150, 8000, s, 0.004), t, 0.9) for s, t in ((-2, 0), (-5, 0.10), (-8, 0.20))] + [(cut(263595, 0.62, 0.80, 100, 5000, -6, 0.01), 0, 0.6), (strike(n('A1'), 1.0, 0.5), 0.2, 0.8)], 1.3, 0.35), 0.52)
m = Mix(4.5, tail=0)
for i, k in enumerate(chord('D4 E4 A4 B4 E5 F#5 A5 B5')):
    m.add(harp.note(k, 2.5), i * 0.06, 0.40, -0.3 + i * 0.08, 0.7)
for k in chord('E4 B4 F#5'):
    m.add((viola if k < 65 else violins).note(k, 2.0, attack=0.8, release=1.6), 0.1, 0.22, 0, 0.8)
m.add(fades(level(ghost[:int(3 * SR)], 0.35), 0.6, 1.2), 0.1, 0.5, 0.2, 0.8, human=0)
sound('vision', fades(m.render(NAVE), 0.004, 2.0), 0.40)
sound('oubli', place([(fades(level(rewind, 0.35), 0.3), 0, 0.7), (fades(level(breath[:int(1.4 * SR)], 0.35), 0.5, 0.6), 0, 0.5)], 2.0, 0.6, NAVE), 0.24)

m = Mix(4.5, tail=0)                                                   # cristal qui répond
for i, k in enumerate(chord('A4 E5 A5 C#6 E6')):
    m.add(glock.note(k, 3, attack=0.001, release=2), i * 0.09, 0.4, 0.2, 0.7)
    m.add(harp.note(k, 3), i * 0.09, 0.3, -0.2, 0.7)
m.add(solo.note(n('A5'), 2.4, attack=0.8, release=1.4), 0.2, 0.3, 0, 0.8)
sound('cristal', fades(m.render(NAVE), 0.002, 2), 0.42)
sound('herse', place([(cut(336888, 0.0, 4.4, 60, 4500, -2, 0.05, 0.9), 0, 1), (cut(55034, 0.0, 2.5, 100, 5000, 0, 0.05, 0.6), 0.2, 0.4), (strike(n('D2'), 1.2, 0.6), 4.0, 0.9)], 5.4, 0.3), 0.55)
for semi in (0, -3):
    sound('ronces', place([(cut(269025, 0.05, 0.40, 150, 6500, semi), 0, 0.9), (cut(377552, 0.0, 0.3, 200, 6000, semi - 2), 0.02, 0.5), (cut(651753, 1.62, 1.90, 150, 4200, semi), 0.0, 0.4)], 0.7, 0.2), 0.38)
sound('ouverture', place([(cut(243699, 0.2, 4.0, 60, 4200, 0, 0.1, 1.2), 0, 1), (cut(884958, 0.4, 3.2, 80, 5000, -2, 0.05, 1.2), 0.3, 0.5)], 4.4, 0.35), 0.5)
sound('coffre', place([(cut(146805, 0.0, 1.0, 80, 6000, -2, 0.004, 0.4), 0, 1), (cut(377552, 0.0, 0.85, 200, 5000, -4, 0.01, 0.2), 0.25, 0.6)] + [(level(harp.note(k, 2), 0.3), 0.75 + i * 0.09, 0.55) for i, k in enumerate(chord('D4 A4 D5 F#5'))], 3.0, 0.35), 0.42)
m = Mix(7.5, tail=0)                                                   # un pouvoir se donne
for i, k in enumerate(chord('D3 A3 D4 F#4 A4 E5 F#5 A5 D6')):
    m.add(harp.note(k, 4), 0.1 + i * 0.13, 0.5, -0.35 + i * 0.08, 0.6)
for k in chord('D2 A2 D3 F#3 A3 E4 A4'):
    m.add((bass if k < 43 else cello if k < 55 else viola if k < 65 else violins).note(k, 3.6, attack=1.4, release=2.2), 0.5, 0.36, 0, 0.6)
m.add(horn.note(n('A3'), 3.4, attack=1.0, release=2), 0.7, 0.42, 0.4, 0.65)
m.add(solo.note(n('F#5'), 3.0, attack=1.2, release=2.2), 1.3, 0.34, -0.2, 0.75)
bell(m, n('A5'), 1.3, 0.3)
bell(m, n('D6'), 1.9, 0.26, -0.3)
sound('relique', fades(m.render(NAVE), 0.002, 2.6), 0.62)
for name in ('A5', 'D6', 'E6', 'F6'):
    sound('echo', place([(level(glock.note(n(name), 0.5, attack=0.001, release=0.4), 0.3), 0, 0.7), (level(harp.note(n(name) - 12, 0.6), 0.3), 0, 0.4)], 0.8, 0.5), 0.12)
sound('repos', place([(level(harp.note(k, 3), 0.35), i * 0.1, 0.6) for i, k in enumerate(chord('D3 A3 D4 E4 A4'))] + [(level(viola.note(n('A3'), 1.8, attack=0.8, release=1.4), 0.25), 0.1, 0.6)], 4.2, 0.55, NAVE), 0.36)

chitter, clicks = 800277, 467700                                        # les ennemis
for semi in (-5, -7):
    sound('rampant', place([(cut(chitter, 0.45, 1.5, 150, 6500, semi, 0.05, 0.3), 0, 1), (cut(clicks, 0.30, 0.9, 200, 6000, semi, 0.01), 0.05, 0.5)], 1.6, 0.3), 0.34)
sound('rampant-mort', place([(cut(205754, 0.05, 1.0, 80, 5000, -3, 0.01, 0.3), 0, 1), (cut(269025, 0.05, 0.40, 120, 5000, -5), 0.05, 0.6)], 1.5, 0.28), 0.4)
for semi in (0, -2):
    sound('bete', place([(cut(744792 if semi else 744793, 0.0, 0.45, 100, 5000, semi - 4), 0, 1)], 0.8, 0.3), 0.32)
sound('errant', place([(cut(329519, 0.2, 2.4, 200, 4500, -2, 0.3, 0.8), 0, 1), (fades(level(ghost[int(1 * SR):int(2.6 * SR)], 0.3), 0.3, 0.6), 0, 0.5)], 2.8, 0.65, NAVE), 0.26)
sound('errant-mort', place([(cut(581090, 3.0, 6.0, 100, 4000, 5, 0.1, 1.2), 0, 1), (fades(level(breath[:int(1.6 * SR)], 0.35), 0.1, 0.8), 0, 0.6)], 3.0, 0.6, NAVE), 0.38)
sound('orbe', place([(fades(level(band(take(687010, 0.28, 0.9), low=200, high=6000), 0.5), 0.01, 0.3), 0, 1), (level(glock.note(n('Bb5'), 0.5, attack=0.001, release=0.4), 0.2), 0, 0.5)], 0.9, 0.35), 0.26)
for a in (0.95, 2.42, 4.85, 6.20):
    sound('armure', place([(cut(770065, a, a + 0.42, 100, 6000, -3, 0.01), 0, 0.8), (cut(646664, 0.5, 0.9, 40, 1800, -7), 0, 0.8)], 0.7, 0.25), 0.26)
sound('chevalier', place([(cut(476947, 0.1, 1.9, 60, 3000, -7, 0.06, 0.6), 0, 1), (cut(770065, 0.95, 1.5, 200, 6000, -4, 0.01), 0.1, 0.4)], 2.8, 0.45), 0.42)
for semi in (-9, -11):
    sound('espadon', place([(cut(840716, 0.05, 0.42, 60, 4200, semi, 0.05, 0.2), 0, 1), (cut(443466, 0.60, 0.98, 200, 4500, semi + 3, 0.08), 0.06, 0.5)], 1.0, 0.3), 0.42)
sound('fracas', place([(cut(646664, 0.5, 1.05, 35, 3200, -6), 0, 1), (cut(522701, 0.34, 1.0, 100, 5000, -5), 0, 0.6), (strike(n('D2'), 1.0, 0.6), 0, 0.9), (cut(884958, 0.4, 1.4, 100, 5000, 0, 0.02, 0.6), 0.03, 0.35)], 1.8, 0.3), 0.6)
sound('chevalier-mort', place([(cut(476947, 0.1, 1.6, 60, 2600, -10, 0.05, 0.6), 0, 0.8), (cut(522701, 0.34, 1.0, 100, 5000, -6), 0.55, 0.8), (cut(770065, 4.85, 6.6, 100, 6000, -3, 0.02, 0.4), 0.7, 0.8), (cut(646664, 0.5, 1.05, 35, 2600, -8), 0.75, 0.9), (strike(n('D2'), 1.4, 0.6), 0.75, 0.9)], 3.6, 0.4), 0.6)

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
    f.writelines(f"  '{k}': {json.dumps(v)},\n" for k, v in index.items())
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
