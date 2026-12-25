"""Les bruitages : prises de son du domaine public (freesound.org, CC0) découpées,
nettoyées et replacées dans la même nef que la musique.

    python3 tools/audio/effects.py CHEMIN/VSCO-2-CE-SFZ DOSSIER_DES_PRISES

Les prises sont attendues sous la forme NUMERO.mp3 (voir assets/audio/CREDITS.md).
Écrit effets.mp3, betes.mp3, vent.mp3, gouttes.mp3, feu.mp3 et l'index src/core/sounds.js.
"""
import json
import os
import subprocess
import sys

import numpy as np

from compose import OUT, harp, glock, violins, viola, organ, bass, n, chord, write  # noqa: E402
from compose import ROOT, gong, roll, bell, solo, cello, horn, timpani
from regions import bassoon, clarinet, cello_pizz, cello_trem, tuba, tubular, viola_trem, violin_trem
from sampler import SR, Mix, band, hall, hermite

TAKES = sys.argv[2]
ROOM = hall(2.6, seed=11, bright=4600)
NAVE = hall(4.6)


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


SOUNDS = {}
BEASTS = set()      # ce qui va sur la deuxième bande : créatures, boss, boutique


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

# --- Parties 4 et 5 : mécanismes, habitants, bêtes et boss -------------------------
def mixed(seconds, parts, wet=0.3, room=ROOM):
    return place(parts, seconds, wet, room)


before = set(SOUNDS)
GROWL, MOAN, GHOST, BONE, CRUNCH = 476947, 581090, 329519, 269025, 680329
howl_short = band(take(852822, 30, 32), low=120, high=3000)
sound('ressort', mixed(1.1, [(level(cello_pizz.note(n('D3'), 0.5), 0.5), 0, 1), (level(cello_pizz.note(n('A3'), 0.5), 0.4), 0.05, 0.8), (fades(pitch(level(flap, 0.5), 5), 0.01), 0.03, 0.5), (cut(377552, 0.0, 0.3, 200, 5000, 3), 0, 0.4)], 0.35), 0.36)
for semi in (-7, -9):
    sound('balancier', mixed(1.4, [(cut(840716, 0.05, 0.42, 60, 3600, semi, 0.08, 0.2), 0, 1), (cut(55034, 0.4, 1.3, 120, 4000, -3, 0.1, 0.5), 0, 0.4)], 0.3), 0.3)
sound('grille', mixed(2.4, [(cut(336888, 0.0, 1.0, 60, 5000, 1, 0.01, 0.2), 0, 0.8), (cut(522701, 0.34, 1.0, 80, 5000, -8), 0.42, 0.9), (strike(n('D2'), 1.2, 0.6), 0.42, 1), (cut(55034, 0.2, 1.4, 150, 5000, 2, 0.01, 0.6), 0.46, 0.4)], 0.4), 0.55)

# Les habitants parlent comme leurs instruments : basson, célesta, violoncelle.
for a, b in (('A2', 'C3'), ('D3', 'A2'), ('F2', 'G2')):
    sound('parle-scribe', mixed(1.0, [(level(bassoon.note(n(a), 0.16, attack=0.03, release=0.12), 0.4), 0, 1), (level(bassoon.note(n(b), 0.22, attack=0.03, release=0.2), 0.4), 0.17, 0.9)], 0.3), 0.2)
for a, b in (('A5', 'E6'), ('D6', 'A5'), ('F5', 'C6')):
    sound('parle-enfant', mixed(1.2, [(level(glock.note(n(a), 0.3, attack=0.004, release=0.3), 0.3), 0, 1), (level(glock.note(n(b), 0.4, attack=0.004, release=0.4), 0.3), 0.13, 0.9), (fades(pitch(level(ghost[int(1.2 * SR):int(1.6 * SR)], 0.3), 7), 0.05, 0.2), 0, 0.3)], 0.55), 0.16)
for a, b in (('D2', 'E2'), ('A2', 'D2'), ('C2', 'D2')):
    sound('parle-passeur', mixed(1.2, [(level(cello.note(n(a), 0.24, attack=0.05, release=0.16), 0.4), 0, 1), (level(cello.note(n(b), 0.34, attack=0.06, release=0.26), 0.4), 0.24, 0.9)], 0.35), 0.24)
for a in (0.6, 1.5):
    sound('parle-voix', mixed(2.0, [(fades(level(ghost[int(a * SR):int((a + 0.8) * SR)], 0.4), 0.15, 0.4), 0, 0.8), (level(solo.note(n('A5'), 0.7, attack=0.25, release=0.5), 0.25), 0, 0.5)], 0.7, NAVE), 0.2)

for semi in (3, 5):
    sound('parade', mixed(1.4, [(cut(782966, 0.05, 0.45, 400, 9000, semi), 0, 1), (cut(522701, 0.34, 0.8, 300, 8000, semi), 0, 0.5), (level(glock.note(n('D6') + semi, 0.8, attack=0.001, release=0.6), 0.25), 0, 0.6)], 0.4), 0.46)
for semi in (0, 3):
    sound('souffle', mixed(1.6, [(fades(pitch(level(ghost[int(0.8 * SR):int(1.6 * SR)], 0.4), semi), 0.04, 0.5), 0, 1), (fades(level(breath[:int(0.7 * SR)], 0.4), 0.05, 0.4), 0, 0.5)], 0.5, NAVE), 0.26)
for semi in (-4, -6):
    sound('crache', mixed(1.0, [(cut(205754, 0.05, 0.6, 100, 5000, semi, 0.01, 0.2), 0, 1), (cut(547521, 0.08, 0.5, 200, 5000, 2, 0.01, 0.2), 0.05, 0.5)], 0.25), 0.36)
for semi in (-2, -5):
    sound('terre', mixed(1.4, [(cut(884958, 0.4, 1.5, 60, 3200, semi, 0.02, 0.5), 0, 1), (cut(833925, 0.3, 1.2, 40, 1800, -5, 0.05, 0.4), 0, 0.7)], 0.25), 0.36)
sound('decharge', mixed(1.3, [(cut(687010, 0.28, 0.7, 600, 9000, 7, 0.002, 0.2), 0, 0.9), (level(violin_trem.note(n('E6'), 0.5, attack=0.01, release=0.3), 0.3), 0, 0.7), (level(violin_trem.note(n('F6'), 0.5, attack=0.01, release=0.3), 0.3), 0, 0.6)], 0.4), 0.3)
sound('rayon', mixed(1.9, [(fades(level(cello_trem.note(n('D3'), 1.0, attack=0.04, release=0.5), 0.4)), 0, 0.8), (level(violin_trem.note(n('Eb5'), 1.0, attack=0.02, release=0.5), 0.3), 0, 0.7), (cut(687010, 0.28, 1.4, 200, 7000, -3, 0.01, 0.5), 0, 0.7)], 0.4), 0.4)
for semi in (-4, -7):
    sound('racine', mixed(1.0, [(cut(BONE, 0.05, 0.40, 100, 5200, semi), 0, 0.8), (cut(377552, 0.0, 0.5, 120, 4500, semi, 0.01, 0.2), 0.01, 0.8), (cut(884958, 0.4, 0.9, 100, 4000, 0, 0.01, 0.3), 0.02, 0.4)], 0.25), 0.36)
for a, semi in ((0.4, -3), (1.4, -5)):
    sound('eboulis', mixed(1.6, [(cut(884958, a, a + 1.2, 50, 4500, semi, 0.01, 0.6), 0, 1), (cut(646664, 0.5, 0.9, 35, 2200, -6), 0, 0.8)], 0.3), 0.44)
for semi in (0, -2):
    sound('pierre', mixed(1.1, [(cut(646664, 0.5, 1.0, 35, 2400, -8 + semi), 0, 1), (cut(578491, 5.4, 6.0, 60, 2600, -2 + semi, 0.03, 0.3), 0, 0.5)], 0.25), 0.36)

for semi in (-2, -4):
    sound('brame', mixed(2.4, [(cut(MOAN, 3.0, 5.0, 100, 3600, 4 + semi, 0.06, 0.6), 0, 1), (level(horn.note(n('F2'), 0.9, attack=0.1, release=0.6), 0.35), 0, 0.5)], 0.45), 0.4)
for a in (0.17, 2.96):
    sound('galop', mixed(0.5, [(cut(861370, a, a + 0.22, 50, 2200, -5), 0, 0.6), (cut(646664, 0.5, 0.75, 40, 2200, -3), 0, 1)], 0.15), 0.26)
sound('brame-mort', mixed(3.2, [(cut(MOAN, 3.0, 5.6, 80, 3200, 1, 0.05, 1.0), 0, 1), (cut(BONE, 0.05, 0.40, 100, 4200, -6), 0.5, 0.6), (cut(646664, 0.5, 1.05, 35, 2600, -6), 0.8, 0.8)], 0.4), 0.46)
sound('fouisseur-mort', mixed(1.7, [(cut(205754, 0.05, 1.0, 80, 4600, -6, 0.01, 0.3), 0, 1), (cut(800277, 0.45, 1.3, 150, 5500, -9, 0.02, 0.4), 0.05, 0.7), (cut(884958, 0.4, 1.4, 100, 4000, 0, 0.02, 0.6), 0.2, 0.5)], 0.28), 0.42)
for semi in (-1, -4):
    sound('morsure', mixed(0.8, [(cut(CRUNCH, 0.0, 0.2, 90, 5500, semi - 3), 0.04, 1), (cut(BONE, 0.05, 0.3, 200, 7000, semi + 2), 0, 0.7)], 0.2), 0.42)
sound('veilleur', mixed(2.2, [(fades(level(slab[int(0.4 * SR):int(1.9 * SR)], 0.6), 0.1, 0.5), 0, 1), (level(organ.note(n('D2') + 12, 1.0, attack=0.3, release=0.6), 0.35), 0.1, 0.5)], 0.35), 0.4)
sound('veilleur-mort', mixed(3.2, [(cut(884958, 0.4, 3.0, 50, 4600, -4, 0.01, 1.0), 0.1, 1), (cut(646664, 0.5, 1.05, 35, 2600, -8), 0, 1), (strike(n('D2'), 1.4, 0.6), 0, 0.8)], 0.35), 0.52)
sound('choriste', mixed(2.4, [(fades(level(ghost[int(0.5 * SR):int(2.0 * SR)], 0.4), 0.3, 0.7), 0, 0.8), (level(organ.note(n('C4'), 1.2, attack=0.4, release=0.8), 0.35), 0, 0.6), (level(organ.note(n('F#4'), 1.2, attack=0.5, release=0.8), 0.35), 0, 0.5)], 0.65, NAVE), 0.3)
for a, b, c in (('C4', 'Eb4', 'G4'), ('B3', 'D4', 'F4')):
    m = Mix(2.6, tail=0)
    for j, x in enumerate((a, b, c)):
        m.add(organ.note(n(x) + 12, 0.8, attack=0.05, release=0.7), j * 0.05, 0.3, 0.3 - j * 0.3, 0.7, human=0)
        m.add(violins.note(n(x) + 12, 0.7, attack=0.1, release=0.7), j * 0.05, 0.22, -0.3 + j * 0.3, 0.7, human=0)
    sound('chant', fades(m.render(NAVE), 0.004, 1.2), 0.32)
sound('choriste-mort', mixed(3.4, [(level(organ.note(n('C4'), 0.6, attack=0.02, release=1.6), 0.4), 0, 0.7), (level(organ.note(n('Db4'), 0.6, attack=0.02, release=1.9), 0.4), 0.1, 0.7), (fades(level(ghost[int(1 * SR):int(3 * SR)], 0.4), 0.1, 1.0), 0, 0.7), (cut(884958, 0.4, 1.2, 200, 5000, 4, 0.01, 0.4), 0.1, 0.4)], 0.6, NAVE), 0.4)
for semi in (12, 14):
    sound('phalene', mixed(0.9, [(fades(pitch(level(wings[int(1.0 * SR):int(2.2 * SR)], 0.5), semi), 0.01, 0.2), 0, 1), (cut(800277, 0.45, 0.9, 600, 9000, 6, 0.02, 0.2), 0, 0.3)], 0.3), 0.22)
sound('phalene-mort', mixed(1.4, [(fades(pitch(level(wings[int(1.0 * SR):int(2.6 * SR)], 0.5), 9), 0.01, 0.4), 0, 0.8), (cut(269025, 0.05, 0.3, 400, 8000, 5), 0, 0.5), (level(glock.note(n('E6'), 0.5, attack=0.002, release=0.6), 0.2), 0.02, 0.5)], 0.4), 0.3)
sound('noye', mixed(2.2, [(cut(MOAN, 3.2, 4.8, 90, 2200, 0, 0.08, 0.6), 0, 1), (cut(547521, 0.08, 1.4, 150, 4000, -5, 0.02, 0.6), 0, 0.7)], 0.45), 0.36)
sound('noye-mort', mixed(2.8, [(cut(MOAN, 3.0, 4.8, 90, 2400, -3, 0.05, 0.8), 0, 0.8), (cut(482953, 0.09, 1.6, 120, 4500, -5, 0.004, 0.8), 0.1, 1)], 0.45), 0.42)
sound('meduse', mixed(1.8, [(level(harp.note(n('E5'), 1.0), 0.3), 0, 0.5), (fades(pitch(level(rewind, 0.4), 5), 0.1), 0, 0.4), (cut(547521, 0.1, 0.8, 300, 5000, 4, 0.05, 0.4), 0.05, 0.4)], 0.6, NAVE), 0.24)
sound('meduse-mort', mixed(2.0, [(cut(482953, 0.09, 1.2, 200, 6000, 1, 0.004, 0.6), 0, 0.9), (level(glock.note(n('B5'), 0.6, attack=0.002, release=0.8), 0.25), 0, 0.5), (level(glock.note(n('F5'), 0.6, attack=0.002, release=0.8), 0.25), 0.1, 0.5)], 0.5), 0.36)
for semi in (2, 4):
    sound('lame', mixed(0.8, [(cut(263595, 0.62, 0.80, 300, 8000, semi, 0.01), 0, 1), (cut(443466, 0.70, 0.98, 900, 9000, semi + 3, 0.04), 0.02, 0.6)], 0.25), 0.34)
sound('reflet', mixed(2.0, [(fades(level(rewind, 0.4), 0.2), 0, 0.8), (fades(level(ghost[int(0.4 * SR):int(1.6 * SR)], 0.4)[::-1], 0.3, 0.2), 0.1, 0.8)], 0.6, NAVE), 0.32)

# Les boss
for semi in (-9, -11):
    sound('gardien', mixed(3.0, [(cut(GROWL, 0.1, 1.9, 40, 2600, semi, 0.05, 0.7), 0, 1), (cut(770065, 0.95, 1.7, 100, 4500, -7, 0.01, 0.3), 0.05, 0.4), (level(tuba.note(n('D2'), 1.1, attack=0.08, release=0.7), 0.4), 0, 0.6)], 0.4), 0.56)
sound('gardien-coup', mixed(2.4, [(cut(646664, 0.5, 1.05, 30, 3000, -10), 0, 1), (strike(n('D2'), 1.6, 0.7), 0, 1), (cut(884958, 0.4, 2.0, 60, 4600, -4, 0.005, 0.8), 0.02, 0.6), (cut(522701, 0.34, 1.0, 80, 4000, -9), 0, 0.5)], 0.35), 0.72)
sound('gardien-mort', mixed(5.4, [(cut(GROWL, 0.1, 1.9, 40, 2400, -13, 0.05, 0.8), 0, 0.9), (cut(770065, 4.85, 6.6, 80, 5000, -5, 0.02, 0.6), 1.3, 0.9), (cut(646664, 0.5, 1.05, 30, 2600, -10), 1.9, 1), (strike(n('D2'), 1.8, 0.7), 1.9, 1), (cut(884958, 0.4, 2.8, 60, 4000, -4, 0.01, 1.0), 2.0, 0.6)], 0.45, NAVE), 0.68)
for a, semi in ((0.4, 3), (1.6, 1)):
    sound('reine', mixed(3.4, [(fades(pitch(level(ghost[int(a * SR):int((a + 1.9) * SR)], 0.4), semi), 0.2, 0.8), 0, 1), (cut(GHOST, 0.2, 2.0, 200, 4500, 1, 0.2, 0.8), 0, 0.7), (level(viola_trem.note(n('E4'), 1.4, attack=0.3, release=0.9), 0.3), 0, 0.6), (level(viola_trem.note(n('F4'), 1.4, attack=0.5, release=0.9), 0.3), 0, 0.5)], 0.6, NAVE), 0.46)
sound('reine-mort', mixed(6.0, [(fades(level(ghost[int(0.4 * SR):int(3.6 * SR)], 0.4), 0.2, 1.4), 0, 1), (cut(377552, 0.0, 0.85, 100, 4000, -7, 0.02, 0.3), 0.4, 0.8), (cut(BONE, 0.05, 0.40, 100, 4500, -7), 1.0, 0.7)] + [(level(harp.note(n(k), 2), 0.3), 1.6 + i * 0.3, 0.7) for i, k in enumerate(('B4', 'G4', 'E4', 'B3'))], 0.6, NAVE), 0.56)
sound('silence', mixed(2.6, [(cut(770065, 2.42, 3.2, 100, 5000, -4, 0.01, 0.3), 0, 0.9), (cut(782966, 0.05, 0.45, 300, 8000, -3), 0.25, 0.7), (level(tubular.note(n('A4'), 1.4, attack=0.002, release=1.0), 0.35), 0.25, 0.4)], 0.5, NAVE), 0.44)
sound('glas', mixed(4.6, [(level(tubular.note(n('C4'), 3.2, attack=0.001, release=1.4), 0.6), 0, 1), (level(tubular.note(n('G4'), 2.6, attack=0.001, release=1.4), 0.5), 0.002, 0.35), (strike(n('C3'), 1.0, 0.4), 0, 0.5)], 0.5, NAVE), 0.52)
sound('silence-mort', mixed(6.0, [(cut(522701, 0.34, 1.0, 100, 5000, -5), 0, 0.9), (cut(770065, 4.85, 6.6, 100, 6000, -3, 0.02, 0.4), 0.7, 0.9), (cut(646664, 0.5, 1.05, 35, 2600, -7), 0.9, 0.9), (level(tubular.note(n('C4'), 3.4, attack=0.002, release=1.6), 0.5), 1.4, 0.9)], 0.55, NAVE), 0.6)
for semi in (-6, -8):
    sound('devoreur', mixed(2.6, [(cut(744793, 0.0, 0.6, 50, 4000, semi - 3, 0.02, 0.3), 0, 0.9), (cut(MOAN, 3.0, 5.0, 60, 2600, semi + 1, 0.05, 0.8), 0, 0.9), (cut(205754, 0.05, 1.0, 60, 3000, -10, 0.02, 0.4), 0.1, 0.6)], 0.4), 0.54)
sound('aspire', mixed(2.6, [(fades(pitch(level(breath[:int(1.6 * SR)], 0.4), -5)[::-1], 0.8, 0.12), 0, 1), (fades(level(howl_short, 0.4), 0.6, 0.3), 0, 0.8), (cut(MOAN, 3.0, 4.6, 80, 2000, 6, 0.6, 0.2), 0.1, 0.4)], 0.35), 0.5)
sound('gobe', mixed(1.0, [(cut(CRUNCH, 0.0, 0.2, 60, 3600, -8), 0, 1), (cut(205754, 0.05, 0.5, 80, 3000, -9, 0.01, 0.2), 0.05, 0.8), (strike(n('A1'), 0.5, 0.5), 0, 0.7)], 0.25), 0.52)
sound('devoreur-mort', mixed(6.4, [(cut(MOAN, 3.0, 6.0, 60, 2600, -6, 0.05, 1.2), 0, 1), (cut(482953, 0.09, 1.6, 100, 4500, -7, 0.004, 0.8), 1.6, 0.8), (cut(646664, 0.5, 1.05, 30, 2400, -9), 1.6, 0.9)] + [(fades(pitch(level(ghost[int(a * SR):int((a + 1.6) * SR)], 0.35), s), 0.3, 0.8), t, 0.6) for a, s, t in ((0.4, 5, 1.2), (1.2, -3, 1.7), (2.0, 9, 2.2), (0.8, 0, 2.8))], 0.55, NAVE), 0.62)
heart = band(take(787636), low=25, high=900)
thump = onsets(heart, 0.55, 0.45)[1]
double = heart[max(0, thump - int(0.02 * SR)):thump + int(0.62 * SR)]
sound('battement', mixed(1.2, [(fades(level(double, 0.6), 0.01, 0.2), 0, 1), (strike(n('D2'), 0.7, 0.6), 0, 1), (strike(n('D2'), 0.6, 0.4), 0.26, 0.8), (level(bass.note(n('D1'), 0.4, attack=0.01, release=0.3), 0.4), 0, 0.6)], 0.25), 0.7)
for semi in (-10, -12):
    sound('coeur', mixed(3.4, [(cut(MOAN, 3.0, 5.6, 40, 2200, semi + 2, 0.1, 1.0), 0, 1), (level(cello_trem.note(n('D2'), 1.8, attack=0.3, release=0.9), 0.4), 0, 0.7), (level(cello_trem.note(n('Eb2'), 1.8, attack=0.5, release=0.9), 0.4), 0, 0.6), (fades(level(double, 0.6), 0.01, 0.2), 0, 0.7)], 0.45, NAVE), 0.6)
sound('coeur-mort', mixed(7.0, [(cut(MOAN, 3.0, 6.0, 40, 2400, -8, 0.1, 1.2), 0, 1)] + [(fades(level(double, 0.6), 0.01, 0.2), t, g) for t, g in ((0.2, 1), (1.3, 0.85), (2.7, 0.6), (4.5, 0.35))] + [(level(k_.note(n(x), 2.6, attack=1.2, release=1.8), 0.3), 1.6, 0.6) for k_, x in ((cello, 'D3'), (viola, 'A3'), (violins, 'F#4'), (violins, 'A4'))], 0.5, NAVE), 0.66)

BEASTS = set(SOUNDS) - before

# --- Menus : la harpe d'Eon ----------------------------------------------------
tick = place([(harp.note(n('A5'), 0.12, attack=0.001, release=0.25), 0, 0.6)], 0.5, 0.25)
sound('move', tick, 0.14)
sound('select', place([(harp.note(n('D4'), 1.8), 0, 0.6), (harp.note(n('A4'), 1.8), 0.09, 0.6), (harp.note(n('D5'), 1.8), 0.18, 0.5)], 2.6, 0.5, NAVE), 0.32)
sound('back', place([(harp.note(n('A4'), 1.2), 0, 0.5), (harp.note(n('D4'), 1.4), 0.1, 0.6)], 2.0, 0.45, NAVE), 0.28)

# --- Partie 6 : un sol, un pas ; et les pages du carnet ---------------------------------
SCUFF = (0.012, 0.10)


def tread(name, ident, starts, long, low, high, peak, semis=(0,), wet=0.14, body=0.0):
    """Des pas pris un par un dans une prise ; `body` : le poids d'Eon, repris des pas sur la pierre."""
    for i, at in enumerate(starts):
        parts = [(cut(ident, at - 0.01, at + long, low, high, semis[i % len(semis)], *SCUFF), 0, 1)]
        if body:
            parts.append((fades(level(steps[2 + i % 6], 0.5)), 0, body))
        sound(name, place(parts, 0.6, wet), peak)


tread('step-feuilles', 545510, (0.12, 2.06, 4.04, 6.08), 0.34, 180, 6500, 0.20, body=0.30)
tread('step-feuilles', 736279, (4.25, 11.0), 0.34, 180, 6500, 0.19, body=0.30)
tread('step-gravier', 401345, (0.07, 1.61, 6.89, 7.61, 9.83, 10.52), 0.32, 120, 6000, 0.21, body=0.45)
tread('step-marbre', 118985, (1.56, 2.15, 3.31, 5.10, 5.71, 6.36), 0.26, 90, 7000, 0.20, (0, -1, 1), 0.42)
tread('step-vase', 548384, (4.25, 7.74, 8.66, 9.53, 12.14, 13.12), 0.30, 90, 4600, 0.21, (-2, 0), 0.16)
tread('step-chair', 389689, (1.55, 3.05, 9.61, 10.55, 11.89), 0.26, 70, 3400, 0.21, (-6, -8), 0.2, body=0.5)
sound('skid', place([(cut(401345, 3.4, 3.72, 160, 4200, 0, 0.03, 0.2), 0, 1), (cut(651753, 1.62, 1.90, 150, 3600, -3, 0.03), 0, 0.4)], 0.6, 0.15), 0.22)
for at, long in ((0.13, 0.46), (2.39, 0.43), (3.97, 0.39)):
    sound('page', place([(cut(511402, at - 0.02, at + long, 220, 7500, 0, 0.02, 0.14), 0, 1)], 0.8, 0.12), 0.22)

# --- La boutique, la bourse, les armes de Dame Mitaine --------------------------------------
shop = set(SOUNDS)
# Les grelots sont de vrais grelots de traîneau (VSCO 2), pris un par un.
def rattle(name, semi=0.0, a=0.0, b=None, peak=0.5, end=0.25):
    """Une prise de grelots ; le silence du début est coupé."""
    x = band(take(os.path.join(ROOT, 'Miscellania Raw/Misc 2', f'sleighbell{name}.wav'), a, b, ''), low=400, high=9500)
    loud = np.abs(x).max(axis=1)
    x = x[max(0, int(np.argmax(loud > loud.max() * 0.12)) - 60):]
    return fades(level(pitch(x, semi), peak), 0.002, end)


for hit, semi in (('1_hit_quiet', 2), ('1_hit_1', 4), ('1_hit_2', 0), ('1_hit_3', 5)):
    sound('grelot-tombe', place([(rattle(hit, semi, 0, 0.5), 0, 1)], 0.5, 0.2), 0.13)
for hit, semi in (('2_hit_1', 3), ('2_hit_2', 5), ('1_hit_loud_1', 4)):
    sound('grelot', place([(rattle(hit, semi, 0, 0.7), 0, 1), (level(glock.note(n('E6') + semi, 0.4, attack=0.001, release=0.3), 0.14), 0.01, 0.5)], 0.8, 0.35), 0.2)
sound('bourse', place([(cut(575583, 0.05, 0.6, 120, 8000, -2, 0.004, 0.2), 0, 0.8), (rattle('1_shake1', 0, 0.1, 1.2), 0.05, 0.9), (level(harp.note(n('D5'), 1.4), 0.3), 0.12, 0.5), (level(harp.note(n('A5'), 1.4), 0.3), 0.2, 0.5)], 2.0, 0.35), 0.4)
sound('achat', place([(cut(575583, 0.05, 0.6, 120, 8000, 0, 0.004, 0.2), 0, 0.9), (rattle('2_hit_2', 0, 0, 0.8), 0.1, 0.8)] + [(level(harp.note(n(k), 1.6), 0.3), 0.16 + i * 0.08, 0.55) for i, k in enumerate(('G4', 'B4', 'D5', 'G5'))], 2.4, 0.4), 0.36)
for a in (1.2, 4.9):
    sound('couture', place([(cut(682871, 0.1, 0.8, 200, 6500, 2, 0.02, 0.2), 0, 0.8), (cut(856167, a, a + 0.35, 500, 9000, 4, 0.02, 0.1), 0.12, 0.6), (level(harp.note(n('D5'), 0.8), 0.25), 0.3, 0.45)], 1.3, 0.25), 0.26)
sound('aiguise', place([(cut(759963, 14.15, 15.0, 300, 9000, 0, 0.02, 0.2), 0, 1), (cut(759963, 14.15, 15.0, 300, 9000, 2, 0.02, 0.2), 0.5, 0.8), (level(glock.note(n('A6'), 1.4, attack=0.001, release=1.0), 0.25), 1.15, 0.6)], 2.6, 0.4), 0.34)
sound('boutique', place([(rattle('2_hit_loud', -1, 0, 1.2), 0, 0.8), (cut(320144, 0.1, 0.9, 120, 5000, 0, 0.05, 0.3), 0.05, 0.7), (level(clarinet.note(n('D4'), 0.22, attack=0.03, release=0.15), 0.3), 0.28, 0.6), (level(clarinet.note(n('A4'), 0.4, attack=0.03, release=0.3), 0.3), 0.48, 0.6)], 2.0, 0.4), 0.32)
m = Mix(4.2, tail=0)
m.add(fades(level(band(take(687010, 0.28), high=7500), 0.6), 0.25, 1.2), 0.1, 0.9, 0, 0.35, human=0)
m.add(fades(level(rewind, 0.4), 0.3), 0, 0.6, 0, 0.6, human=0)
for i, k in enumerate(chord('D4 F4 A4 D5 F5 A5 D6')):
    m.add(harp.note(k, 3), 0.35 + i * 0.07, 0.42, -0.3 + i * 0.1, 0.7)
for k in chord('D4 A4 F5'):
    m.add((viola if k < 65 else violins).note(k, 1.4, attack=0.7, release=1.6), 0.2, 0.26, 0, 0.7)
sound('voyage', fades(m.render(NAVE), 0.004, 1.6), 0.46)

for at, semi in ((4.38, 0), (4.68, -1), (4.98, 1)):                       # ciseaux : ça claque
    sound('swing-ciseaux', place([(cut(390167, at, at + 0.26, 500, 9000, semi, 0.004), 0, 0.9), (cut(263595, 0.62, 0.80, 300, 7000, semi + 4, 0.01), 0, 0.7)], 0.45, 0.2), 0.24)
for semi in (-10, -12):                                                  # marteau : une cloche au bout d'un manche
    sound('swing-marteau', place([(cut(840716, 0.05, 0.42, 70, 3600, semi, 0.06, 0.2), 0, 1), (cut(443466, 0.60, 0.98, 200, 4200, semi + 3, 0.08), 0.08, 0.5), (level(tubular.note(n('A3') + semi + 10, 0.6, attack=0.08, release=0.5), 0.2), 0.1, 0.35)], 1.0, 0.35), 0.34)
for at, semi in ((0.75, 0), (1.5, 2), (4.9, -1)):                          # plume : un trait d'encre
    sound('swing-plume', place([(cut(856167, at, at + 0.3, 400, 8000, semi + 2, 0.01, 0.1), 0, 0.9), (cut(263595, 1.04, 1.22, 400, 8000, semi + 5, 0.01), 0, 0.7)], 0.5, 0.25), 0.22)
for semi in (0, -2):                                                     # ombrelle : elle s'ouvre à chaque coup
    sound('swing-ombrelle', place([(cut(463843, 0.72, 1.15, 120, 6500, semi + 2, 0.01, 0.15), 0, 1), (cut(263595, 0.02, 0.22, 200, 6000, semi, 0.01), 0, 0.5)], 0.6, 0.2), 0.27)
for a, b in (('E4', 'G4'), ('A4', 'E4'), ('D4', 'C#4')):                  # Dame Mitaine parle comme une clarinette pressée
    sound('parle-mitaine', place([(level(clarinet.note(n(a), 0.10, attack=0.02, release=0.08), 0.4), 0, 1), (level(clarinet.note(n(a) + 2, 0.08, attack=0.02, release=0.08), 0.4), 0.12, 0.8), (level(clarinet.note(n(b), 0.18, attack=0.02, release=0.14), 0.4), 0.23, 0.9)], 0.8, 0.28), 0.18)
BEASTS |= set(SOUNDS) - shop - {'voyage'}      # en mono aussi : ces sons viennent d'un point précis

# --- Deux bandes ----------------------------------------------------------------
# Un clic au tout début sert de repère : certains navigateurs décalent les MP3.
# Eon et le monde en stéréo ; créatures, boss et boutique en mono, pour ménager la mémoire des téléphones.
MARK = 0.10
index = {}
for number, (file, rate) in enumerate((('effets', '128k'), ('betes', '80k'))):
    tape, at = [np.zeros((int(0.4 * SR), 2), 'float32')], 0.4
    tape[0][int(MARK * SR)] = 0.95
    for name, versions in SOUNDS.items():
        if (name in BEASTS) != bool(number):
            continue
        for x in versions:
            index.setdefault(name, []).append([round(at, 3), round(len(x) / SR, 3)] + [1] * number)
            gap = np.zeros((int(0.08 * SR), 2), 'float32')
            tape += [x, gap]
            at += (len(x) + len(gap)) / SR
    write(file, np.concatenate(tape), rate, mono=bool(number))
with open(os.path.join(OUT, '../../src/core/sounds.js'), 'w') as f:
    f.write("// Fichier produit par tools/audio/effects.py : [début, durée, bande] de chaque prise (bande 0 : effets.mp3, 1 : betes.mp3).\n")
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
