"""Les musiques des six autres régions, des boss et de la fin.

    python3 tools/audio/regions.py CHEMIN/VSCO-2-CE-SFZ [foret mines cathedrale lac royaume coeur boss boss-lame boss-coeur fin]

Mêmes instruments, même nef et mêmes outils que compose.py.
"""
import sys

import numpy as np

from compose import (ROOT, SR, I, arpeggio, band, bass, bass_spic, bell, cello, cello_spic, chord, flute, glock, gong, hall, harp, horn, line, loudness, master,  # noqa: F401
                     Mix, n, oboe, organ, pad, piano, roll, solo, timpani, trombone, viola, viola_spic, violin_spic, violins, write)
import vcsl  # noqa: E402
from vcsl import hit  # noqa: E402

clarinet = I(ROOT, 'ClarinetSus.sfz', high=7000)
bassoon = I(ROOT, 'BassoonVib.sfz', high=5000)
tuba = I(ROOT, 'TubaSus.sfz', high=3000)
trumpet = I(ROOT, 'TrumpetSus.sfz', high=7000)
muted = I(ROOT, 'TrumpetStraightMuteSus.sfz', high=6000)
full = I(ROOT, 'OrganLoud.sfz', high=6000)
viola_trem = I(ROOT, 'ViolaEnsTrem.sfz', high=7000)
violin_trem = I(ROOT, 'ViolinEnsTrem.sfz', high=8000)
cello_trem = I(ROOT, 'CelloEnsTrem.sfz', high=5000)
bass_pizz = I(ROOT, 'ContrabassPizz.sfz', sustain=False, high=4000, shift=0)
cello_pizz = I(ROOT, 'CelloEnsPizz.sfz', sustain=False, shift=0)
violin_pizz = I(ROOT, 'ViolinEnsPizz.sfz', sustain=False, shift=0)
marimba = I(ROOT, 'Marimba.sfz', sustain=False, shift=0)
xylophone = I(ROOT, 'Xylophone.sfz', sustain=False, shift=0)
tubular = I(ROOT, 'TubularBells.sfz', sustain=False, shift=0)


def pluck(m, inst, k, at, gain, pan=0.0, wet=0.4, dur=1.2, human=0.008):
    m.add(inst.note(k, dur, attack=0.001, release=0.6), at, gain, pan, wet, human=human)


def tremble(m, notes, at, dur, gain, wet=0.55, swell=0.8):
    for k in notes:
        inst, pan = (cello_trem, 0.35) if k < 52 else (viola_trem, 0.1) if k < 66 else (violin_trem, -0.35)
        m.add(inst.note(k, dur, attack=swell, release=0.9), at, gain, pan, wet)


def fade_out(y, seconds):
    ramp = np.linspace(1, 0, int(seconds * SR))[:, None].astype('float32')
    y[-len(ramp):] *= ramp
    return y


def foret():
    """La Forêt des Murmures : une valse lente pour deux, dont l'un n'est jamais venu."""
    beat = 0.72
    pair = 6 * beat
    m = Mix(20 * pair)
    harmony = ['E2 B2 G3 B3', 'E2 B2 F#3 A3', 'A1 E2 C#3 G3', 'D2 A2 F#3 A3', 'C2 G2 E3 B3', 'B1 F#2 D3 A3', 'A1 E2 C3 G3', 'B1 F#2 D#3 A3', 'E2 B2 G3 D4', 'G1 D2 B2 G3',
               'A1 E2 C#3 E3', 'C2 G2 E3 G3', 'F#2 C3 E3 A3', 'B1 F#2 D#3 F#3', 'C2 G2 E3 A3', 'A1 E2 C3 E3', 'E2 B2 G3 B3', 'D2 B2 F#3 A3', 'C2 G2 E3 F#3', 'B1 F#2 D#3 A3']
    for i, h in enumerate(harmony):
        notes, at = chord(h), i * pair
        for b in range(2):                                    # un temps grave, deux temps légers
            t = at + b * 3 * beat
            pluck(m, bass_pizz, notes[b], t, 0.55, 0.1, 0.35)
            for j in (1, 2):
                for k in notes[2:]:
                    pluck(m, harp, k + 12, t + j * beat, 0.17, -0.25, 0.55, 2.0)
        tremble(m, [k + 12 for k in notes[2:]], at, pair + 0.2, 0.10 if i % 8 < 4 else 0.15, 0.75, 1.6)
        pad(m, notes[:2], at, pair + 0.3, 0.26, swell=1.6, wet=0.5)
    line(m, clarinet, 'B4:2 G4:1 E4:3 F#4:2 A4:1 B4:3 C#5:2 B4:1 A4:2 G4:1 F#4:5 -:1 E4:2 G4:1 B4:2 D5:1 D5:2 A4:1 F#4:3 E4:1 G4:1 C5:1 B4:2 A4:1 F#4:3 D#4:3', 0, beat, 0.36, 0.2, 0.62, attack=0.12)
    line(m, flute, 'G5:2 F#5:1 E5:3 D5:2 B4:1 G4:3 C#5:1 E5:1 A5:1 G5:2 E5:1 E5:5 -:1 A4:1 C5:1 E5:1 F#5:3 D#5:2 F#5:1 B4:3 A5:2 G5:1 E5:2 C5:1 A4:5 -:1', 8 * pair, beat, 0.32, -0.3, 0.68, attack=0.14)
    line(m, clarinet, 'B3:6 B3:6 C#4:6 E4:6 E4:6 D#4:6 E4:6 C4:6', 8 * pair, beat, 0.20, 0.35, 0.65, attack=0.6)
    line(m, oboe, 'B4:3 G4:3 F#4:3 D4:3 E4:3 F#4:3 A4:3 D#4:3', 16 * pair, beat, 0.24, 0.3, 0.72, attack=0.25)
    # Des gouttes, des feuilles : le marimba ne tombe jamais sur le temps.
    leaves = 'E5 B5 G5 F#5 D5 A5 B4 E6'.split()
    for i in range(34):
        at = i * 2.51 + 0.9 * np.sin(i * 1.7)
        if at > 0:
            pluck(m, marimba, n(leaves[(i * 5) % 8]), at, 0.13, 0.7 * np.sin(i * 2.3), 0.7)
    for k, at in [('B5', 12.6), ('E6', 25), ('F#5', 38), ('G5', 55), ('B5', 74), ('E6', 82)]:
        bell(m, n(k), at, 0.08, -0.5)
    # Une boîte à pouces, posée dans la mousse. Elle reprend la valse quand il n'y a plus personne.
    for i, h in enumerate(harmony):
        notes = chord(h)
        for j, b in enumerate((0, 1.5, 2, 3.5, 4.5, 5) if i % 2 else (0.5, 2, 3, 4.5)):
            if i % 5 != 4:
                pluck(m, vcsl.kalimba, notes[1 + (j * 2 + i) % 3] + 12, i * pair + b * beat, 0.26 if j == 0 else 0.18, 0.45 - 0.15 * j, 0.5, 1.6)
    line(m, vcsl.ocarina, 'E5:2 G5:1 F#5:3 D5:2 E5:1 B4:3', 16 * pair, beat, 0.17, -0.45, 0.8, attack=0.1)
    return m.render(hall(4.4, seed=5, bright=4800), loop=True, wet=1.1)


def mines():
    """Les Mines Oubliées : trois coups, une pause. Quelqu'un attend encore la réponse."""
    beat = 0.6
    bar = 5 * beat
    m = Mix(32 * bar)
    roots = 'A1 A1 G1 G1 F1 F1 E1 E1 A1 A1 Bb1 Bb1 G1 G1 E1 E1 D2 D2 Bb1 Bb1 F1 G1 A1 A1 F1 F1 Bb1 Bb1 E1 E1 A1 A1'.split()
    tops = ['E3 C4', 'E3 B3', 'D3 Bb3', 'D3 A3', 'C3 A3', 'C3 E3', 'B2 E3', 'Bb2 D3', 'E3 C4', 'E3 A3', 'D3 F3', 'D3 G3', 'Bb2 D3', 'Bb2 C3', 'B2 D3', 'G#2 D3',
            'A2 F3', 'A2 E3', 'D3 F3', 'D3 A3', 'C3 F3', 'Bb2 G3', 'C3 E3', 'C3 G3', 'A2 C3', 'A2 E3', 'Bb2 F3', 'D3 G3', 'B2 E3', 'Bb2 E3', 'C3 E3', 'C3 E3']
    for i, r in enumerate(roots):
        at, k = i * bar, n(r) if n(r) > 30 else n(r) + 12
        pad(m, [k], at, bar + 0.3, 0.42, swell=1.0, wet=0.4)
        if i % 2 == 0:
            pad(m, chord(tops[i]), at + 0.4, 2 * bar - 0.8, 0.26, swell=2.0, wet=0.65)
        # Le chariot : cinq temps qui boitent.
        for j, (step, g) in enumerate([(0, 1), (7, .55), (12, .5), (7, .55), (1 if i % 4 == 3 else 10, .45)]):
            pluck(m, cello_pizz, k + 12 + step, at + j * beat, 0.30 * g, 0.3, 0.32)
        if i % 2 == 0:                                        # trois coups
            for j in range(3):
                g = (0.9, 0.7, 1.0)[j] * (0.55 if i % 8 >= 4 else 1)
                pluck(m, timpani, n('A2') if j < 2 else n('E2'), at + j * beat, 0.34 * g, -0.1, 0.6)
                pluck(m, marimba, n('A2'), at + j * beat, 0.42 * g, -0.45, 0.62)
                pluck(m, xylophone, n('A4'), at + j * beat, 0.10 * g, -0.45, 0.75, 0.3)
        elif i in (9, 17, 25):                                # et parfois, très loin, on répond
            for j in range(3):
                pluck(m, xylophone, n('E5'), at + (j + 1) * beat, 0.05, 0.75, 0.95, 0.3)
    line(m, bassoon, 'E3:3 F3:2 E3:3 C3:2 D3:3 Bb2:2 D3:5 C3:3 E3:2 A3:5 G#3:3 F3:2 E3:5', 4 * bar, beat, 0.40, 0.25, 0.55, attack=0.12)
    line(m, tuba, 'A2:3 Bb2:2 A2:3 F2:2 G2:3 Bb2:2 A2:5', 14 * bar, beat, 0.40, 0.1, 0.5, attack=0.12)
    line(m, horn, 'A3:3 F3:2 E3:5 F3:3 A3:2 Bb3:5 A3:3 G3:2 F3:2 G3:3 E3:10', 16 * bar, beat, 0.38, 0.45, 0.7, attack=0.25)
    line(m, clarinet, 'E4:3 F4:2 E4:3 C4:2 D4:3 F4:2 G4:5 G#4:3 F4:2 E4:5', 24 * bar, beat, 0.26, -0.3, 0.72, attack=0.2)
    for name, at in [('A3', 7.4), ('Bb4', 16.8), ('E4', 29.3), ('F4', 41), ('A4', 57), ('E5', 66.2), ('Bb3', 79), ('C4', 90.8)]:
        m.add(piano.note(n(name), 5, attack=0.004, release=3), at, 0.30, 0.3 * np.cos(at), 0.8)
    gong(m, 'gong_hit_p.wav', 24 * bar, 0.26, 0.8)
    # L'enclume, un étage plus bas : elle rate toujours le troisième coup.
    for i in range(0, 32, 2):
        for j, g in ((0, 1), (1, .7)):
            hit(m, vcsl.anvil[(i + j) % 3], i * bar + j * beat, (0.17 if i % 8 < 4 else 0.07) * g, 0.5, 0.75)
    line(m, vcsl.harmonica, 'E4:3 F4:2 E4:3 C4:2 D4:5 E4:3 G4:2 F4:5 E4:5', 20 * bar, beat, 0.17, -0.45, 0.75, attack=0.18)
    return m.render(hall(3.6, seed=9, bright=3600), loop=True, wet=1.1)


def cathedrale():
    """La Cathédrale Noire : un choral pour orgue, et un trou à l'endroit où l'on devait respirer."""
    bar = 4.2
    m = Mix(26 * bar)
    chorale = ['C2 G2 Eb3 G3 C4', 'Ab1 Eb2 C3 Ab3 C4', 'F1 C2 Ab2 F3 C4', 'G1 D2 B2 F3 D4', 'Eb2 Bb2 G3 Bb3 Eb4', 'Bb1 F2 D3 Bb3 D4', 'C2 G2 Eb3 G3 C4', 'G1 D2 B2 G3 B3',
               'Ab1 Eb2 C3 G3 C4', 'Db2 Ab2 F3 Ab3 Db4', 'G1 D2 Bb2 F3 Bb3', 'C2 G2 E3 Bb3 C4', None, 'F1 C2 Ab2 Eb3 Ab3', 'Bb1 F2 D3 Ab3 D4', 'Eb2 Bb2 G3 D4 G4', 'Ab1 Eb2 C3 Eb4 Ab4',
               'D2 Ab2 F3 C4 F4', 'G1 D2 B2 F3 G4', 'C2 G2 Eb3 G3 Eb4', 'A1 Eb2 C3 G3 Eb4', 'Ab1 Eb2 C3 F3 D4', 'G1 C2 Eb3 G3 C4', 'G1 D2 D3 F3 B3', None, 'C2 G2 C3 Eb3 G3']
    for i, h in enumerate(chorale):
        at = i * bar
        if h is None:                                         # la cloche qu'il a fait taire, et rien d'autre
            pluck(m, tubular, n('C4'), at + 0.4, 0.55, 0, 0.9, 6)
            continue
        notes, second = chord(h), 13 <= i < 24
        for j, k in enumerate(notes):
            m.add((full if second and j < 2 else organ).note(k, bar - 0.25, attack=0.12, release=0.9), at, (0.20 if second and j < 2 else 0.34) * (1.15 if j == 4 else 1), 0.3 - j * 0.15, 0.6)
        if second:
            pad(m, notes, at, bar + 0.2, 0.40, swell=1.0, wet=0.6)
    line(m, solo, 'G5:4 F5:2 Eb5:2 D5:3 Eb5:1 F5:4 G5:3 Ab5:1 G5:2 Eb5:2 C5:4 F5:4 D5:4', 13 * bar, bar / 4, 0.34, -0.2, 0.75, attack=0.25)
    line(m, cello, 'Eb3:4 F3:2 G3:2 Ab3:4 F3:4 Bb2:4 G2:2 Bb2:2 C3:8', 4 * bar, bar / 4, 0.32, 0.3, 0.6, attack=0.4)
    line(m, horn, 'C4:4 Eb4:4 C4:4 B3:4 C4:4 A3:4 F3:4 G3:4', 16 * bar, bar / 4, 0.30, 0.45, 0.75, attack=0.5)
    for i, k in [(0, 'C4'), (4, 'Eb4'), (8, 'C4'), (15, 'G4'), (19, 'C4')]:
        pluck(m, tubular, n(k), i * bar + 0.05, 0.30, 0.35, 0.85, 6)
    for k, at in [('C6', 14), ('G5', 31), ('Eb6', 66), ('D6', 79), ('G5', 101.5)]:
        bell(m, n(k), at, 0.10, -0.4)
    # Le petit orgue du chœur répond au grand, une phrase trop tard.
    line(m, vcsl.chamber, 'C5:2 D5:1 Eb5:1 G5:4 -:4 F5:2 Eb5:1 D5:1 C5:4 -:4 Eb5:3 D5:1 Bb4:4 -:4', 6 * bar, bar / 4, 0.15, 0.55, 0.9, attack=0.12)
    for i in (12, 24):
        for j, k in enumerate(('G5', 'C6', 'Eb5')):
            m.add(vcsl.glasses.note(n(k), 2.6, attack=1.1, release=2.4), i * bar + 1.2 + j * 0.7, 0.10, -0.5 + j * 0.5, 0.95)
    return m.render(hall(7.2, seed=21, bright=4600), loop=True, wet=1.25)


def lac():
    """Le Lac des Âmes : une barque, l'eau, et des prénoms qu'on n'entend pas bien."""
    eighth = 0.40
    bar = 6 * eighth
    m = Mix(40 * bar)
    harmony = ['F2 C3 A3 B3', 'F2 C3 G3 A3', 'E2 B2 G3 D4', 'A1 E2 C3 G3', 'D2 A2 F3 C4', 'D2 A2 E3 F3', 'Bb1 F2 D3 A3', 'C2 G2 E3 A3', 'F2 C3 A3 B3', 'E2 C3 G3 B3',
               'D2 A2 F3 E4', 'G1 D2 B2 F3', 'Bb1 F2 D3 E3', 'A1 E2 C3 G3', 'Bb1 F2 D3 A3', 'C2 G2 D3 E3', 'D2 A2 F3 C4', 'Ab1 Eb2 C3 G3', 'Bb1 F2 Db3 A3', 'C2 G2 D3 F3']
    for i, h in enumerate(harmony):
        notes, at = chord(h), i * 2 * bar
        pad(m, notes[:2], at, 2 * bar + 0.4, 0.30, swell=1.8, wet=0.55)
        pad(m, [k + 12 for k in notes[2:]], at + 0.6, 2 * bar - 0.6, 0.20, swell=2.0, wet=0.8)
        wave = [notes[0] + 12, notes[1], notes[2], notes[3], notes[2] + 12, notes[3] + 12]
        for b in range(2):                                    # l'eau contre la coque : ça monte, ça descend
            order = wave if b == 0 else wave[::-1]
            for j, k in enumerate(order):
                g = 0.30 if j == 0 else 0.17 + 0.05 * np.sin(np.pi * j / 5)
                m.add(harp.note(k, 2.6, attack=0.002, release=2), at + (b * 6 + j) * eighth, g, -0.3 + 0.12 * j, 0.6, human=0.014)
    names = [('C5', 0.7), ('E5', 5.1), ('A4', 11.5), ('B4', 13.2), ('G5', 21.8), ('F5', 24.4), ('E5', 31), ('C6', 40.7), ('B5', 43.4), ('A5', 45.2), ('E5', 55), ('G5', 62.2), ('D5', 71), ('C5', 77), ('Ab5', 83), ('F5', 87.6), ('E5', 92.4)]
    for name, at in names:
        m.add(piano.note(n(name), 6, attack=0.004, release=3.4), at, 0.30, 0.4 * np.sin(at * 1.3), 0.85)
        bell(m, n(name) + 12, at + 0.8, 0.05, -0.4 * np.sin(at))
    line(m, flute, 'A4:6 C5:3 B4:3 G4:9 -:3 E5:6 D5:3 C5:3 A4:6 G4:6', 8 * bar, eighth, 0.28, 0.35, 0.78, attack=0.35)
    line(m, solo, 'E5:6 F5:3 E5:3 B4:6 D5:6 A4:6 C5:3 E5:3 G5:9 -:3 F5:6 E5:3 D5:3 E5:12', 20 * bar, eighth, 0.30, -0.25, 0.8, attack=0.35)
    line(m, horn, 'A3:12 G3:12 A3:12 G3:12', 32 * bar, eighth, 0.22, 0.5, 0.85, attack=1.4)
    # L'eau, la vraie : des billes dans un tambour. Et des verres, pour les prénoms.
    for i, at in enumerate((0, 32, 64)):
        hit(m, vcsl.sea[i], at, 0.10, 0.3 * (-1) ** i, 0.35, 30)
    for i in range(0, 20, 2):
        k = chord(harmony[i])[-1] + 12
        m.add(vcsl.glasses.note(k if k < 88 else k - 12, 3.4, attack=1.5, release=2.4), i * 2 * bar + 1, 0.13, 0.5 * np.sin(i), 0.9)
    for i, (name, at) in enumerate(names):
        pluck(m, vcsl.chimes, n(name), at + 0.4, 0.15, 0.5 * np.cos(at), 0.85, 4)
    return m.render(hall(6.4, seed=33, bright=5200), loop=True, wet=1.25)


def royaume():
    """Le Royaume Déchu : la marche du couronnement, jouée par ceux qui restent."""
    beat = 0.92
    bar = 4 * beat
    m = Mix(28 * bar)
    harmony = ['D2 A2 F3 A3', 'D2 A2 F3 A3', 'Bb1 F2 D3 A3', 'F2 C3 A3 C4', 'C2 G2 E3 G3', 'D2 A2 F3 A3', 'G1 D2 Bb2 G3', 'A1 E2 A2 D3', 'A1 E2 G2 C#3', 'D2 A2 D3 F3',
               'Eb2 Bb2 G3 Bb3', 'D2 A2 F3 A3', 'C2 G2 Eb3 G3', 'Bb1 F2 D3 F3', 'Bb1 F2 D3 Bb3', 'C2 G2 E3 C4', 'D2 A2 F3 D4', 'A1 F2 C3 A3', 'G1 D2 Bb2 G3', 'D2 A2 F3 A3', 'A1 E2 G2 C#3', 'D2 A2 D3 F3',
               'G1 D2 Bb2 D3', 'Eb2 Bb2 G3 Bb3', 'A1 E2 C#3 G3', 'Bb1 F2 D3 F3', 'A1 E2 G2 C#3', 'D2 A2 D3']
    for i, h in enumerate(harmony):
        notes, at = chord(h), i * bar
        pad(m, notes, at, bar + 0.3, 0.40 if 14 <= i < 22 else 0.30, swell=1.0, wet=0.55)
        low = n('D2') if notes[0] % 12 in (2, 10, 7, 3) else n('A2') - 12 if notes[0] % 12 in (9, 5) else n('C3')
        for j, g in ((0, 1), (2, .6), (3, .32), (3.5, .42)):  # tambours voilés
            pluck(m, timpani, low + (12 if low < 40 else 0), at + j * beat, 0.30 * g * (1.25 if 14 <= i < 22 else 1), -0.1, 0.6)
    # Le thème, mais il manque des musiciens : les trous sont écrits.
    line(m, muted, 'A4:3 D5:1 F5:2.5 -:1.5 D5:1 C5:3 -:4 E4:1 F4:2 A4:1 -:1 Bb4:2 -:2 A4:4', bar, beat, 0.30, 0.35, 0.68, attack=0.06)
    line(m, cello, '-:4 D3:2 F3:2 A3:3 G3:1 E3:4 F3:3 E3:1 D3:4 C#3:4', bar, beat, 0.36, 0.25, 0.55, attack=0.2)
    line(m, clarinet, 'Bb4:3 G4:1 F4:4 Eb4:2 G4:2 F4:4', 10 * bar, beat, 0.26, -0.3, 0.7, attack=0.15)
    line(m, violins, 'D5:2 F5:2 G5:2.5 F5:.5 E5:1 F5:1.5 E5:.5 D5:2 C5:2 A4:2 Bb4:2 D5:2 A4:3 G4:.5 F4:.5 E4:2 G4:1 E4:1 D4:4', 14 * bar, beat, 0.36, -0.4, 0.6, attack=0.18)
    line(m, horn, 'Bb3:4 C4:4 D4:4 C4:4 Bb3:4 A3:4 G3:4 A3:4', 14 * bar, beat, 0.44, 0.45, 0.65, attack=0.12)
    line(m, trombone, 'Bb2:4 C3:4 D3:4 A2:4 G2:4 D3:4 A2:4 D3:4', 14 * bar, beat, 0.24, 0.2, 0.55, attack=0.12)
    line(m, muted, '-:1 D5:1 Bb4:1 G4:1 -:1 Eb5:1 Bb4:2 -:2 C#5:2 -:4 A4:4', 22 * bar, beat, 0.20, 0.5, 0.85, attack=0.08)
    m.add(solo.note(n('A5'), 6, attack=2, release=3), 25 * bar, 0.14, -0.2, 0.9)
    for name, at in [('A3', 2.0), ('D4', 38.5), ('Eb4', 45.6), ('G4', 83), ('F4', 92.6), ('D4', 99.4)]:
        m.add(piano.note(n(name), 6, attack=0.004, release=3), at, 0.34, 0.1, 0.8)
    gong(m, 'gong_hit_p.wav', 14 * bar, 0.34, 0.8)
    # Le clavecin de la reine, et les tambours de la garde. Personne ne leur a dit d'arrêter.
    for i, h in enumerate(harmony):
        notes = chord(h)
        if 6 <= i < 14 or i >= 22:
            for j in range(8):
                pluck(m, vcsl.harpsichord, notes[1 + (0, 1, 2, 1, 0, 2, 1, 2)[j] % (len(notes) - 1)] + 12, i * bar + j * beat / 2, 0.14 if j % 4 == 0 else 0.09, 0.4, 0.5, 0.9)
        for j, (b, g) in enumerate(((0, 1), (1, .5), (1.5, .35), (2, .8), (3, .5), (3.25, .3), (3.5, .45), (3.75, .35))):
            hit(m, vcsl.snare[(i + j * 3) % 8], i * bar + b * beat, (0.13 if 14 <= i < 22 else 0.05) * g, -0.35, 0.65)
    return m.render(hall(5.4, seed=41, bright=4200), loop=True, wet=1.15)


def beat_pair(m, at, gain, pan=0.0):
    """Un battement de cœur : deux coups de timbale étouffés, doublés de contrebasse."""
    for t, g in ((0, 1.0), (0.30, 0.66)):
        m.add(timpani.note(n('D2'), 0.5, attack=0.004, release=0.4), at + t, gain * g, pan, 0.35, human=0.003)
        m.add(bass_pizz.note(n('D1') + 12, 0.5, attack=0.002, release=0.3), at + t, gain * 0.6 * g, pan, 0.3, human=0.003)


def coeur():
    """Le Cœur de l'Abîme : le thème à l'envers, un demi-ton à côté, sur un battement."""
    pulse = 2.4
    m = Mix(40 * pulse)
    for i in range(40):
        beat_pair(m, i * pulse, 0.62 if i % 4 else 0.78)
    swells = [('D2 A2 Eb3', 0, 14), ('D2 Bb2 F3 A3', 12, 13), ('Eb2 Bb2 F3 Ab3', 24, 13), ('D2 A2 F3 E4', 36, 13), ('C2 Gb2 Eb3 Bb3', 48, 13), ('Bb1 F2 D3 A3', 60, 13), ('A1 Eb2 G3 C#4', 72, 13), ('D2 A2 C#3 F3', 84, 12)]
    for h, at, dur in swells:
        notes = chord(h)
        pad(m, notes, at, dur, 0.40, swell=5, wet=0.65)
        tremble(m, [k + 12 for k in notes[1:]], at + 3, dur - 4, 0.13, 0.8, 4)
        m.add(organ.note(notes[0] + 12, dur, attack=4, release=3), at, 0.18, 0, 0.7)
    # Le thème de Nétherion, note à note, à reculons.
    line(m, solo, 'A4:4 G4:1 A4:1 Bb4:2 A4:2 F4:2 E4:1 G4:3 A4:1 C5:3 D5:1 E5:.5 F5:2.5 D5:1 A4:6', 26, 1.2, 0.34, -0.2, 0.82, legato=0.4, attack=0.4)
    line(m, solo, 'Ab4:4 Gb4:1 Ab4:1 Bb4:6', 64, 1.2, 0.26, 0.3, 0.9, legato=0.4, attack=0.6)
    line(m, cello, 'D3:4 Eb3:2 D3:2 A2:6 F2:2 E2:4 Eb2:6 D2:6', 60, 1.2, 0.36, 0.3, 0.6, attack=0.6)
    for name, at in [('A5', 5.4), ('Ab5', 9.2), ('D4', 18.6), ('Eb4', 20), ('A5', 40.4), ('F4', 52), ('E4', 53.6), ('A5', 70), ('C#5', 80), ('D5', 88.4), ('A3', 92)]:
        m.add(piano.note(n(name), 6, attack=0.004, release=3.5), at, 0.34, 0.5 * np.sin(at), 0.88)
    gong(m, 'gong_roll_medium_f.wav', 43, 0.22, 0.8)
    gong(m, 'gong_hit_p.wav', 48, 0.34, 0.8)
    return m.render(hall(6.6, seed=55, bright=3800), loop=True, wet=1.15)


def boss():
    """Les gardiens des cadrans : une chevauchée à 12/8, cuivres devant."""
    e = 0.152                                                  # croche ternaire
    bar = 12 * e
    bars = 32
    m = Mix(bars * bar, tail=5)
    low = {'G': 'G1 G1 D2 G1 Bb1 A1 G1 G1 D2 Eb2 D2 Bb1', 'Eb': 'Eb2 Eb2 Bb1 Eb2 G2 F2 Eb2 Eb2 Bb1 C2 D2 Eb2', 'C': 'C2 C2 G1 C2 Eb2 D2 C2 C2 G2 Ab2 G2 Eb2', 'D': 'D2 D2 A1 D2 F#2 Eb2 D2 D2 C2 Bb1 A1 F#1',
           'Ab': 'Ab1 Ab1 Eb2 Ab1 C2 Bb1 Ab1 Ab1 Eb2 F2 Eb2 C2', 'Bb': 'Bb1 Bb1 F2 Bb1 D2 C2 Bb1 Bb1 F2 G2 F2 D2'}
    high = {'G': 'G4 Bb4 D5', 'Eb': 'G4 Bb4 Eb5', 'C': 'G4 C5 Eb5', 'D': 'F#4 A4 D5', 'Ab': 'Ab4 C5 Eb5', 'Bb': 'F4 Bb4 D5'}
    plan = 'G G G G Eb Eb D D G G C C Eb Ab D D C C G G Ab Ab D D G Bb Eb C G Ab D D'.split()
    for b, k in enumerate(plan):
        at, calm = b * bar, 16 <= b < 20
        for i, note in enumerate(chord(low[k])):
            hard = 1.0 if i % 3 == 0 else 0.55
            if calm and i % 3:
                continue
            m.add(bass_spic.note(note if note >= 28 else note + 12, 0.24, attack=0.002, release=0.12), at + i * e, 0.62 * hard, 0.15, 0.22, human=0.003)
            m.add(cello_spic.note(note + 12, 0.24, attack=0.002, release=0.12), at + i * e, 0.52 * hard, 0.35, 0.26, human=0.004)
        if b >= 4 and not calm:
            up = chord(high[k])
            for i in range(12):
                key = up[[0, 1, 2, 1, 2, 1][i % 6]] + (12 if b >= 24 and i % 6 == 2 else 0)
                m.add((violin_spic if key > 64 else viola_spic).note(key, 0.18, attack=0.002, release=0.1), at + i * e, (0.30 if i % 3 == 0 else 0.17) * (1.25 if b >= 24 else 1), -0.35, 0.32, human=0.004)
        if calm:
            tremble(m, chord(high[k]), at, bar + 0.1, 0.22, 0.6, 0.3)
        hits = ((0, 1), (3, .5), (6, .8), (9, .5)) if b % 4 != 3 else ((0, 1), (3, .6), (6, .8), (8, .5), (9, .8), (10, .7), (11, .9))
        for i, g in hits if not calm else ((0, .8), (6, .4)):
            drum = {'G': 'G2', 'Eb': 'Eb3', 'C': 'C3', 'D': 'D3', 'Ab': 'Ab2', 'Bb': 'Bb2'}[k]
            m.add(timpani.note(n(drum), 1.0, attack=0.001, release=0.6), at + i * e, 0.58 * g, -0.1, 0.4, human=0.003)
        if b % 2 == 0 and b >= 8 and not calm:
            for i in (0, 8, 14):
                root = chord(low[plan[min(b + i // 12, bars - 1)]])[0]
                m.add(tuba.note(root + (12 if root < 33 else 0), 0.7, attack=0.03, release=0.2), at + i * e, 0.34, 0.1, 0.4, human=0.005)
    theme = 'G4:6 D4:3 G4:3 Bb4:7 A4:2 G4:3 C5:6 G4:3 C5:3 Eb5:7 D5:2 C5:3 Bb4:6 G4:6 C5:6 Ab4:6 A4:9 D4:3 F#4:9 -:3'
    line(m, horn, theme, 8 * bar, e, 0.62, 0.4, 0.45, legato=0.06, attack=0.04)
    line(m, trombone, 'G3:6 D3:3 G3:3 Bb3:7 A3:2 G3:3 C4:6 G3:3 C4:3 Eb4:7 D4:2 C4:3 Bb3:6 G3:6 C4:6 Ab3:6 A3:9 D3:3 F#3:9 -:3', 8 * bar, e, 0.46, 0.15, 0.4, legato=0.06, attack=0.04)
    line(m, clarinet, 'G4:12 Eb4:6 D4:6 G4:9 A4:3 Bb4:12', 16 * bar, e, 0.34, -0.2, 0.6, attack=0.1)
    line(m, trumpet, 'C5:9 Bb4:3 Ab4:9 G4:3 F#4:12 A4:6 D5:6 G5:6 D5:3 G5:3 F5:9 D5:3 Eb5:6 D5:3 Bb4:3 C5:6 Eb5:6 D5:9 Bb4:3 C5:6 Ab4:6 A4:9 D5:3 D5:9 -:3', 20 * bar, e, 0.40, 0.3, 0.45, legato=0.04, attack=0.03)
    line(m, violins, 'G5:12 F5:12 G5:6 Bb5:6 G5:6 C6:6 Bb5:12 Ab5:12 A5:12 F#5:9 -:3', 24 * bar, e, 0.34, -0.4, 0.5, legato=0.1, attack=0.06)
    roll(m, 14 * bar, 2 * bar, 0.7, drum=2)
    roll(m, 22 * bar, 2 * bar, 0.8, drum=1)
    for b, name, g in ((0, 'gong_hit_mp.wav', .5), (8, 'gong_hit_p.wav', .5), (24, 'gong_hit_mp.wav', .55)):
        gong(m, name, b * bar, g, 0.6)
    return m.render(hall(3.0, bright=5600), loop=True, wet=0.9)


def boss_lame():
    """Le Chevalier du Silence : un duel. L'orchestre s'arrête net quand il lève l'épée."""
    beat = 60 / 158
    s = beat / 4
    bar = 4 * beat
    bars = 32
    m = Mix(bars * bar, tail=5)
    plan = 'A A F F D D E E A A C C F G E E D D A A Bb Bb E E A C F G A F E E'.split()
    root = {'A': 'A1', 'F': 'F2', 'D': 'D2', 'E': 'E2', 'C': 'C2', 'G': 'G2', 'Bb': 'Bb1'}
    up = {'A': 'A3 C4 E4 A4', 'F': 'A3 C4 F4 A4', 'D': 'A3 D4 F4 A4', 'E': 'G#3 B3 E4 G#4', 'C': 'G3 C4 E4 G4', 'G': 'G3 B3 D4 G4', 'Bb': 'Bb3 D4 F4 Bb4'}
    for b, k in enumerate(plan):
        at, hush = b * bar, b % 8 == 7                         # un temps et demi de vide toutes les huit mesures
        notes, r = chord(up[k]), n(root[k])
        for i in range(16):
            if hush and i >= 10:
                break
            j = [0, 2, 1, 2, 3, 2, 1, 2][i % 8]
            m.add((violin_spic if notes[j] + 12 * (b >= 24) > 60 else viola_spic).note(notes[j] + 12 * (b >= 24), 0.13, attack=0.002, release=0.08), at + i * s, 0.34 if i % 4 == 0 else 0.19, -0.35, 0.28, human=0.003)
        for i, g in ((0, 1), (3, .5), (6, .8), (8, .6), (11, .5), (14, .7)):
            if hush and i >= 10:
                break
            m.add(bass_spic.note(r, 0.2, attack=0.002, release=0.12), at + i * s, 0.66 * g, 0.15, 0.22, human=0.003)
            m.add(cello_spic.note(r + 12, 0.2, attack=0.002, release=0.12), at + i * s, 0.55 * g, 0.35, 0.24, human=0.004)
        if b >= 8:
            for i, g in ((0, 1), (6, .55), (12, .7)) if not hush else ((0, 1), (4, .8), (8, 1)):
                m.add(timpani.note(r + 12 if r < 38 else r, 0.9, attack=0.001, release=0.5), at + i * s, 0.50 * g, -0.1, 0.35, human=0.003)
        if b % 8 == 0:
            pluck(m, tubular, n('A4') if b != 16 else n('D4'), at, 0.42, 0.3, 0.7, 4)
    line(m, solo, 'A4:1 E5:1.5 D5:.5 C5:1 B4:.5 C5:.5 A4:3 C5:1 F5:1.5 E5:.5 D5:1 C5:.5 D5:.5 A4:3 D5:1 A5:1.5 G5:.5 F5:1 E5:.5 F5:.5 D5:3 E5:1.5 F5:.5 E5:1 D5:1 B4:1.5 -:2.5', 8 * bar, beat, 0.62, -0.1, 0.4, legato=0.05, attack=0.03)
    line(m, horn, 'D4:4 F4:3 E4:1 E4:4 C4:4 D4:4 F4:3 D4:1 E4:4 G#4:1.5 -:2.5', 16 * bar, beat, 0.52, 0.4, 0.5, legato=0.08, attack=0.05)
    line(m, solo, 'A5:2 F5:1 D5:1 F5:2 A5:2 G5:1.5 E5:.5 C5:2 E5:4 F5:2 D5:1 Bb4:1 D5:2 F5:2 E5:1 G#5:1 B5:2 E5:1.5 -:2.5', 16 * bar, beat, 0.46, -0.2, 0.45, legato=0.05, attack=0.03)
    line(m, violins, 'E5:3 A5:1 G5:3 E5:1 F5:3 A5:1 B5:3 G5:1 C6:3 A5:1 A5:2 F5:2 G#5:2 B5:2 E5:1.5 -:2.5', 24 * bar, beat, 0.46, -0.4, 0.42, legato=0.06, attack=0.04)
    line(m, trombone, 'A2:4 C3:4 F3:4 G3:4 A3:4 F3:4 E3:4 E3:1.5 -:2.5', 24 * bar, beat, 0.40, 0.2, 0.42, legato=0.05, attack=0.04)
    return m.render(hall(2.8, bright=6000), loop=True, wet=0.85)


def boss_coeur():
    """Le Cœur : le thème entier, à pleine nef. Il chante la même chanson que toi, un demi-ton à côté."""
    beat = 60 / 148
    e = beat / 2
    bar = 4 * beat
    bars = 40
    m = Mix(bars * bar, tail=6)
    base = 'D Bb F C D G As A'.split()
    chords = {'D': ('D2', 'D4 F4 A4'), 'Bb': ('Bb1', 'D4 F4 Bb4'), 'F': ('F2', 'C4 F4 A4'), 'C': ('C2', 'E4 G4 C5'), 'G': ('G1', 'D4 G4 Bb4'), 'As': ('A1', 'D4 E4 A4'), 'A': ('A1', 'C#4 E4 A4')}
    theme = 'A3:3 D4:1 F4:2.5 E4:.5 D4:1 C4:3 A3:1 G3:3 E3:1 F3:2 A3:2 Bb3:2 A3:1 G3:1 A3:4 A3:4'
    answer = 'D5:2 F5:2 G5:2.5 F5:.5 E5:1 F5:1.5 E5:.5 D5:2 C5:2 A4:2 Bb4:2 D5:2 A4:3 G4:.5 F4:.5 E4:2 G4:1 E4:1 D4:4'
    second = 'Bb C D F G D A D'.split()
    for b in range(bars):
        block, at = b // 8, b * bar
        k = (second if block == 3 else base)[b % 8]
        up = 1 if block == 2 else 0                            # la reprise d'un demi-ton trop haut
        root, tops = n(chords[k][0]) + up, [x + up for x in chord(chords[k][1])]
        beat_pair(m, at, 0.62)
        if block:
            beat_pair(m, at + 2 * beat, 0.45)
        for i in range(8):
            hard = 1.0 if i in (0, 3, 6) else 0.55
            step = [0, 0, 12, 0, 7, 0, 12, 7][i]
            m.add(bass_spic.note(root + (12 if root < 28 else 0), 0.26, attack=0.002, release=0.14), at + i * e, 0.56 * hard, 0.15, 0.25, human=0.003)
            m.add(cello_spic.note(root + 12 + step, 0.26, attack=0.002, release=0.14), at + i * e, 0.48 * hard, 0.35, 0.28, human=0.004)
        if block:
            for i in range(16):
                key = tops[[0, 1, 2, 1][i % 4]] + (12 if block >= 3 else 0)
                m.add((violin_spic if key > 62 else viola_spic).note(key, 0.17, attack=0.002, release=0.1), at + i * e / 2, (0.28 if i % 4 == 0 else 0.15), -0.35, 0.34, human=0.004)
        m.add(full.note(root + 12, bar - 0.05, attack=0.08, release=0.4), at, 0.20 + 0.05 * (block >= 3), 0, 0.55, human=0)
        if block >= 3:
            for x in tops:
                m.add(full.note(x, bar - 0.05, attack=0.08, release=0.4), at, 0.11, 0.1, 0.6, human=0)
            m.add(tuba.note(root + 12, bar - 0.1, attack=0.05, release=0.3), at, 0.32, 0.1, 0.4)
        for i, g in ((0, 1), (3, .5), (6, .7)) if b % 8 != 7 else ((0, 1), (2, .6), (4, .8), (5, .6), (6, .9), (7, .9)):
            m.add(timpani.note(root + (12 if root < 38 else 0), 1.0, attack=0.001, release=0.6), at + i * e, 0.44 * g, -0.1, 0.42, human=0.003)
    line(m, horn, theme, 8 * bar, beat, 0.60, 0.4, 0.5, legato=0.1, attack=0.05)
    line(m, trombone, 'D3:4 Bb2:4 F3:4 C3:4 D3:4 G2:4 A2:4 A2:4', 8 * bar, beat, 0.36, 0.2, 0.42, attack=0.05)
    line(m, solo, 'Bb4:3 Eb5:1 Gb5:2.5 F5:.5 Eb5:1 Db5:3 Bb4:1 Ab4:3 F4:1 Gb4:2 Bb4:2 B4:2 Bb4:1 Ab4:1 Bb4:4 A4:4', 16 * bar, beat, 0.56, -0.2, 0.5, legato=0.12, attack=0.06)
    line(m, horn, 'Eb4:4 B3:4 F#3:4 C#4:4 Eb4:4 G#3:4 A#3:4 A3:4', 16 * bar, beat, 0.42, 0.4, 0.55, attack=0.1)
    line(m, violins, answer, 24 * bar, beat, 0.52, -0.4, 0.45, legato=0.08, attack=0.05)
    line(m, trumpet, answer, 24 * bar, beat, 0.40, 0.3, 0.48, legato=0.06, attack=0.04)
    line(m, horn, 'F3:4 G3:4 A3:4 A3:4 G3:4 F3:4 E3:4 D3:4', 24 * bar, beat, 0.42, 0.45, 0.5, attack=0.08)
    line(m, trumpet, 'A4:3 D5:1 F5:2.5 E5:.5 D5:1 C5:3 A4:1 G4:3 E4:1 F4:2 A4:2 Bb4:2 A4:1 G4:1 A4:4 C#5:3 -:1', 32 * bar, beat, 0.42, 0.3, 0.48, legato=0.06, attack=0.04)
    line(m, violins, 'D5:4 D5:4 C5:4 E5:4 A5:4 G5:4 A5:4 G5:3 -:1', 32 * bar, beat, 0.40, -0.4, 0.5, attack=0.1)
    roll(m, 14 * bar, 2 * bar, 0.7, drum=1)
    roll(m, 38 * bar, 2 * bar, 0.8, drum=2)
    for b, g in ((0, .5), (8, .4), (16, .6), (24, .7)):
        gong(m, 'gong_hit_mp.wav', b * bar, g, 0.6)
    return m.render(hall(4.4, bright=5400), loop=True, wet=0.95)


def fin():
    """Le Chant : une première note fausse, un rire, puis tout le royaume."""
    beat, bar = 0.98, 3.92
    m = Mix(78, tail=0)
    m.add(piano.note(n('G#4'), 1.2, attack=0.004, release=1.2), 0.5, 0.55, 0, 0.7)       # la fausse note
    line(m, piano, 'A4:3 D5:1 F#5:2.5 E5:.5 D5:1 C#5:3 A4:1 G4:3 E4:1', 3.0, beat, 0.62, 0.05, 0.7)
    for i, h in enumerate(['D3 A3', 'B2 F#3', 'F#3 A3', 'G2 D3']):
        for k in chord(h):
            m.add(piano.note(k, 5, attack=0.004, release=2.5), 3.0 + i * bar, 0.36, -0.1, 0.65)
    at = 3.0 + 4 * bar
    chorus = ['D2 A2 F#3 A3 D4', 'B1 F#2 D3 B3 D4', 'G1 D2 B2 G3 D4', 'A1 E2 C#3 A3 E4', 'D2 A2 F#3 A3 F#4', 'G1 D2 B2 G3 B3', 'E2 B2 G3 B3 E4', 'A1 E2 G2 C#3 E3', 'B1 F#2 D3 F#3 B3', 'G1 D2 B2 G3 D4', 'A1 E2 C#3 G3 E4', 'D2 A2 F#3 A3 D4', 'D2 A2 F#3 A3 D4 A4']
    for i, h in enumerate(chorus):
        g = min(0.72, 0.34 + i * 0.045)
        pad(m, chord(h), at + i * bar, bar + (4 if i == 12 else 0.4), g, swell=0.9)
        root = chord(h)[0]
        arpeggio(m, [x for x in chord(h)[1:]] + [x + 12 for x in chord(h)[2:]] + [chord(h)[-1] + 12], at + i * bar, bar / 8, 0.30 + 0.015 * i)
        if i >= 4:
            m.add(organ.note(root + 12, bar, attack=0.3, release=1), at + i * bar, 0.24, 0, 0.6)
            m.add(timpani.note(root + 12 if root < 38 else root, 2, attack=0.001, release=1), at + i * bar, 0.34, -0.1, 0.5)
    song = 'A4:3 D5:1 F#5:2.5 E5:.5 D5:1 B4:3 D5:1 E5:3 C#5:1 F#5:2 A5:2 G5:2 F#5:1 D5:1 E5:2 G5:2 E5:4'
    line(m, solo, song, at, beat, 0.52, -0.15, 0.6, attack=0.15)
    line(m, flute, song, at, beat, 0.22, 0.35, 0.65, attack=0.15)
    last = 'D5:2 F#5:2 G5:2.5 F#5:.5 G5:1 A5:2 G5:1 E5:1 F#5:5 -:1'
    line(m, violins, last, at + 8 * bar, beat, 0.52, -0.4, 0.55, attack=0.2)
    line(m, solo, last, at + 8 * bar, beat, 0.40, -0.1, 0.6, attack=0.15)
    line(m, horn, 'F#3:4 G3:4 G3:4 A3:4 F#3:4 G3:4 A3:4 A3:8', at + 4 * bar, beat, 0.46, 0.45, 0.65, attack=0.3)
    line(m, cello, 'D3:4 B2:4 E3:4 C#3:4 D3:4 B2:4 C#3:4 D3:8', at + 4 * bar, beat, 0.34, 0.25, 0.55, attack=0.3)
    pluck(m, tubular, n('D4'), at + 8 * bar, 0.44, 0.3, 0.8, 6)
    pluck(m, tubular, n('A4'), at + 10 * bar, 0.36, -0.3, 0.8, 6)
    pluck(m, tubular, n('D4'), at + 12 * bar, 0.44, 0.3, 0.8, 7)
    gong(m, 'gong_hit_p.wav', at + 12 * bar, 0.5, 0.7)
    for i, k in enumerate(['D6', 'F#5', 'A5', 'D6', 'A6', 'F#6', 'D6', 'A6']):
        bell(m, n(k), at + (4 + i) * bar + 1.2, 0.14, 0.4 * (-1) ** i)
    return fade_out(m.render(hall(5.4)), 6)


SCORES = {'foret': (foret, True, -22.5), 'mines': (mines, True, -22.5), 'cathedrale': (cathedrale, True, -22), 'lac': (lac, True, -23), 'royaume': (royaume, True, -22), 'coeur': (coeur, True, -22),
          'boss': (boss, True, -18.5), 'boss-lame': (boss_lame, True, -18.5), 'boss-coeur': (boss_coeur, True, -18), 'fin': (fin, False, -19)}
if __name__ == '__main__':
    for piece in sys.argv[2:] or SCORES:
        score, loop, level = SCORES[piece]
        write(piece, master(score(), level), loop=loop)
