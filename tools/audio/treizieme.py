"""La musique de l'acte II, La Treizième Heure.

    python3 tools/audio/treizieme.py CHEMIN/VSCO-2-CE-SFZ [vents rouage ville theatre chambre boss-vents boss-rouage boss-ville boss-theatre boss-hier]

Tout repose sur quatre notes : La, Ut, Si, Mi. En lettres : A, U, B, E. Chaque région garde la sienne
(elle y revient sans cesse, sans dire pourquoi) ; seule la chambre les joue dans l'ordre.
"""
import sys

import numpy as np

from compose import (ROOT, SR, I, Mix, arpeggio, bass, bass_spic, bell, cello, cello_spic, chord, flute, glock, gong, hall, harp, horn, line, master, n, oboe,
                     organ, pad, piano, roll, solo, timpani, trombone, viola, viola_spic, violin_spic, violins, write)
import vcsl  # noqa: E402
from vcsl import hit  # noqa: E402
from regions import (bass_pizz, bassoon, cello_pizz, clarinet, full, marimba, muted, pluck, tremble, trumpet, tuba, tubular, violin_pizz, xylophone)

viola_pizz = I(ROOT, 'ViolaEnsPizz.sfz', sustain=False, shift=0)
harmon = I(ROOT, 'TrumpetHarmonMuteSus.sfz', high=6500)
bassoon_short = I(ROOT, 'BassoonStac.sfz', sustain=False, high=5000)
clarinet_short = I(ROOT, 'ClarinetStac.sfz', sustain=False, high=7000)
flute_short = I(ROOT, 'FluteStac.sfz', sustain=False, high=9000)
piccolo_short = I(ROOT, 'PiccoloStac.sfz', sustain=False, high=9500)
trombone_short = I(ROOT, 'TromboneStac.sfz', sustain=False, high=5000)
tuba_short = I(ROOT, 'TubaStac.sfz', sustain=False, high=3500)
horn_short = I(ROOT, 'FHornStac.sfz', sustain=False, high=5000)
trumpet_short = I(ROOT, 'TrumpetStac.sfz', sustain=False, high=7500)


def short(m, inst, text, at, beat, gain, pan=0.0, wet=0.35, dur=0.35):
    """Mélodie piquée : même écriture que line(), chaque note tenue `dur` secondes au plus."""
    for token in text.split():
        name, length = token.split(':')
        if name != '-':
            for k in name.split('+'):
                m.add(inst.note(n(k), dur, attack=0.002, release=0.12), at, gain, pan, wet, human=0.006)
        at += float(length) * beat
    return at


def grid(m, inst, notes, at, step, gain, pan=0.0, wet=0.3, dur=0.2, accents=(1, .6, .8, .6)):
    """Une figure régulière ; un accent sur quelques coups. None fait un silence."""
    for i, k in enumerate(notes):
        if k is not None:
            m.add(inst.note(k, dur, attack=0.002, release=0.1), at + i * step, gain * accents[i % len(accents)], pan, wet, human=0.004)


def gust(m, at, low, high, gain=0.2, seconds=1.3, down=False, pan=0.0):
    """Un coup de vent : la harpe balayée d'un trait dans le mode de la."""
    scale = [k for k in range(n(low), n(high) + 1) if (k - 9) % 12 in (0, 2, 4, 6, 7, 9, 11)]
    if down:
        scale.reverse()
    for i, k in enumerate(scale):
        x = i / len(scale)
        m.add(harp.note(k, 2.4, attack=0.002, release=1.6), at + seconds * x ** 0.8, gain * (0.45 + 0.55 * np.sin(np.pi * x)), pan + 0.5 * (x - 0.5), 0.65, human=0.006)


def vents():
    """Les Hauts Vents : la note est La. Rien ne touche le sol, la basse n'arrive jamais sur le temps."""
    beat, bar = 0.66, 1.98
    bars = 48
    m = Mix(bars * bar)
    harmony = ['A2 E3 B3 C#4 F#4', 'D2 A2 F#3 C#4 E4', 'B2 F#3 A3 D4 E4', 'E2 B2 A3 D4 F#4', 'A2 E3 G#3 B3 E4', 'F#2 C#3 A3 E4 G#4',
               'G2 D3 A3 B3 F#4', 'D2 A2 E3 A3 F#4', 'F2 C3 A3 E4 G4', 'C2 G2 E3 B3 D4', 'D2 A2 F3 C4 E4', 'E2 B2 A3 B3 E4']
    for i, h in enumerate(harmony):
        at, notes = i * 4 * bar, chord(h)
        pad(m, notes[:2], at + beat, 4 * bar - 0.2, 0.30, swell=2.2, wet=0.55)
        pad(m, notes[2:], at + 0.3, 4 * bar - 0.4, 0.30, swell=2.4, wet=0.7)
        for b in range(4):                                       # des draps qui claquent mollement
            for j, step in enumerate((0, 2, 4, 3, 1, 3)):
                k = notes[step] + (12 if step < 2 else 0)
                m.add(harp.note(k, 2.6, attack=0.002, release=1.8), at + b * bar + j * beat / 2, (0.24 if j == 0 else 0.15), -0.35 + 0.1 * j, 0.55, human=0.012)
        m.add(violins.note(n('A5'), 4 * bar - 0.5, attack=2.5, release=2.5), at + 0.4, 0.075, -0.4, 0.85)      # le La, toujours là
    for at, low, high, g, down in ((3.4 * bar, 'A3', 'E6', .16, 0), (11.5 * bar, 'E3', 'A6', .2, 0), (19.4 * bar, 'A3', 'C#6', .15, 1), (27.4 * bar, 'D3', 'A6', .2, 0), (35.5 * bar, 'E4', 'E6', .15, 1), (43.4 * bar, 'A3', 'A6', .2, 0)):
        gust(m, at, low, high, g, 1.6, down)
    line(m, flute, 'E5:3 A5:2 G#5:1 F#5:5 E5:1 D5:3 F#5:2 E5:1 B4:6 E5:3 A5:1.5 B5:1.5 C#6:4 B5:2 A5:3 F#5:3 E5:6', 4 * bar, beat, 0.30, 0.3, 0.7, attack=0.16)
    line(m, solo, 'A4:6 C#5:3 B4:3 A4:4 F#4:2 E4:6 -:3 E4:1 A4:2 B4:6 C5:3 E5:3 G5:5 E5:1 B4:3 D5:3', 20 * bar, beat, 0.38, -0.2, 0.65, attack=0.2)
    line(m, flute, 'A5:3 G5:1.5 E5:1.5 G5:3 D5:3 F5:2 E5:1 C5:3 E5:9', 32 * bar, beat, 0.26, 0.35, 0.72, attack=0.2)
    line(m, clarinet, 'A4:3 E4:3 F4:6 E4:3 D4:3 A4:3 C5:3 B4:6 E4:6', 32 * bar, beat, 0.24, 0.1, 0.65, attack=0.3)
    line(m, horn, 'A3:6 F#3:6 G3:6 A3:6', 20 * bar, beat, 0.22, 0.45, 0.8, attack=0.8)
    for i in range(20):
        at = i * 4.73 + 0.8 * np.sin(i * 2.1) + 1
        bell(m, n(['A5', 'E6', 'B5', 'C#6', 'A6'][(i * 3) % 5]), at, 0.07, 0.7 * np.sin(i * 1.9))
    # Une flûte de berger, face au vent. On n'en entend que ce qu'il veut bien laisser.
    line(m, vcsl.recorder, 'A4:2 B4:1 C#5:4 E5:2 -:6 F#4:2 A4:1 B4:4 A4:2 -:6 E4:3 A4:3 G4:6', 14 * bar, beat, 0.24, 0.5, 0.8, attack=0.1)
    line(m, vcsl.recorder, 'E5:1 D5:1 C5:1 B4:3 -:3 G4:1 A4:1 B4:1 D5:6', 43 * bar, beat, 0.20, -0.5, 0.85, attack=0.1)
    for i in range(12):
        pluck(m, vcsl.psaltery_pluck, chord(harmony[i])[-1] + 12, i * 4 * bar + 2 * beat, 0.10, 0.6 * (-1) ** i, 0.7, 2.4)
    return m.render(hall(5.4, seed=5, bright=5600), loop=True, wet=1.15)


def tock(m, at, high, gain):
    """Le balancier : deux bois, l'un plus haut que l'autre."""
    pluck(m, xylophone, n('C6' if high else 'G5'), at, gain, 0.55 if high else -0.55, 0.3, 0.12, 0.002)
    pluck(m, marimba, n('C4' if high else 'G3'), at, gain * 1.2, 0.5 if high else -0.5, 0.3, 0.2, 0.002)


def rouage():
    """Le Grand Rouage : la note est Ut. Des roues de 3, 4, 5 et 7 dents, qui ne retombent ensemble qu'une fois par tour."""
    step = 0.21                                                   # une dent
    turn = 60                                                     # 3 × 4 × 5 dents
    turns = 8
    m = Mix(turns * turn * step)
    keys = [('C2', 'C3 Eb3 G3 Bb3 D4'), ('Ab1', 'C3 Eb3 Ab3 C4 G4'), ('F2', 'C3 F3 Ab3 C4 Eb4'), ('G1', 'B2 D3 G3 B3 F4'),
            ('C2', 'C3 Eb3 G3 C4 D4'), ('Eb2', 'Bb2 Eb3 G3 D4 F4'), ('Db2', 'Ab2 Db3 F3 C4 Eb4'), ('G1', 'B2 D3 F3 Ab3 C4')]
    for t, (root, tops) in enumerate(keys):
        at, r, notes = t * turn * step, n(root), chord(tops)
        low = r if r > 30 else r + 12
        pad(m, [low], at, turn * step + 0.2, 0.34, swell=1.6, wet=0.45)
        pad(m, notes[1:4], at + 0.5, turn * step - 1, 0.18, swell=3, wet=0.7)
        for i in range(turn):
            x = at + i * step
            if i % 5 == 0:
                tock(m, x, (i // 5) % 2, 0.16)
            if i % 4 == 0:
                pluck(m, cello_pizz, low + (0, 7, 12, 7)[(i // 4) % 4], x, 0.34 if i % 16 == 0 else 0.22, 0.3, 0.3, 0.4)
            if t % 4 != 0 and i % 3 == 0:
                pluck(m, viola_pizz, notes[[0, 2, 1, 3, 2][(i // 3) % 5]] + 12, x, 0.15, -0.3, 0.4, 0.4)
            if t >= 2 and i % 7 == 0:
                pluck(m, clarinet_short, notes[[3, 1, 4, 2][(i // 7) % 4]] + 12, x, 0.18, 0.2, 0.5, 0.2)
            if t in (3, 6, 7) and i % 2 == 0:
                pluck(m, marimba, notes[[0, 1, 2, 3, 4, 3, 2, 1][(i // 2) % 8]] + 12, x, 0.11, -0.6, 0.45, 0.3)
        m.add(tubular.note(n('C4'), 5, attack=0.002, release=2.5), at, 0.22 if t % 2 else 0.30, 0.35, 0.8)
        pluck(m, timpani, low, at, 0.36, 0, 0.5, 1.5)
        if t % 2:
            roll(m, at + (turn - 14) * step, 14 * step, 0.18, drum=2)
    beat = step * 2
    line(m, bassoon, 'C3:3 G3:2 F3:1 Eb3:4 D3:2 C3:3 -:3 Ab3:2 G3:4 F3:3 Eb3:3 D3:6 -:2 C3:4', 2 * turn * step, beat, 0.40, 0.25, 0.5, attack=0.08)
    line(m, oboe, 'G4:4 C5:4 Bb4:2 G4:5 -:1 Ab4:4 G4:2 F4:4 Eb4:4 F4:3 G4:3 D4:6 -:2 C5:8 B4:6', 4 * turn * step, beat, 0.26, -0.3, 0.65, attack=0.15)
    line(m, horn, 'C4:10 -:5 Bb3:8 G3:7 Ab3:10 F3:5 G3:12', 4 * turn * step, beat, 0.26, 0.45, 0.75, attack=0.6)
    line(m, violins, 'C5:15 Db5:7.5 Eb5:7.5 F5:15 D5:12', 6 * turn * step, beat, 0.24, -0.4, 0.7, attack=1.0)
    # Douze coups se comptent, si l'on écoute. Le treizième tombe à côté, juste avant que tout recommence.
    m.add(tubular.note(n('B4'), 4, attack=0.002, release=2.5), turns * turn * step - 7 * step, 0.13, -0.5, 0.9)
    gong(m, 'gong_hit_p.wav', 4 * turn * step, 0.3, 0.8)
    # Le cliquet qu'on remonte, le bois des dents, et un clavecin réglé par un horloger.
    for t in range(turns):
        at, notes = t * turn * step, chord(keys[t][1])
        hit(m, vcsl.ratchet[[0, 1, 4, 5][t % 4]], at + (turn - 6) * step, 0.10, -0.5, 0.5)
        for i in range(0, turn, 3):
            hit(m, vcsl.wood[(i * 7 + t) % 10], at + i * step + (0 if i % 2 else 0.004), 0.07 if i % 15 == 0 else 0.03, 0.55, 0.4)
        if t in (1, 4, 5, 7):
            for i in range(0, turn, 2):
                pluck(m, vcsl.harpsichord, notes[(0, 2, 1, 3, 4, 3, 1)[(i // 2) % 7]] + 12, at + i * step, 0.13 if i % 14 == 0 else 0.085, 0.35, 0.35, 0.5)
    return m.render(hall(3.4, bright=4600), loop=True, wet=0.95)


def ville():
    """La Ville sans Fenêtres : la note est Si. Une trompette bouchée, un piano, et la nuit autour."""
    beat = 0.86
    bar = 4 * beat
    bars = 28
    m = Mix(bars * bar)
    comp = {'Bm': ('B1', 'D3 A3 C#4 F#4'), 'Em': ('E2', 'G3 B3 D4 F#4'), 'G': ('G1', 'B2 F#3 A3 D4'), 'F#': ('F#1', 'A#2 E3 A3 D4'), 'C#o': ('C#2', 'B2 E3 G3 D4'), 'D': ('D2', 'C#3 F#3 A3 E4'),
            'C': ('C2', 'E3 B3 D4 F#4'), 'A': ('A1', 'G2 C#3 F#3 B3')}
    plan = 'Bm Bm G F# Bm Em C#o F# Bm Bm G F# Em C F# Bm D A G F# D C Em F# Bm G C F#'.split()
    for i, k in enumerate(plan):
        at, (root, tops) = i * bar, comp[k]
        r, t = n(root), chord(tops)
        low = r if r >= 28 else r + 12
        walk = [low, low + 7, low + 12, low + (10 if k in ('Bm', 'Em', 'F#', 'A') else 11)]
        for j, x in enumerate(walk):                              # la basse marche, les mains dans les poches
            pluck(m, bass_pizz, x if x < 48 else x - 12, at + j * beat + (0.03 if j % 2 else 0), 0.50 if j == 0 else 0.34, 0.12, 0.35, 0.7)
        for j, late in ((0, 0.0), (1, 0.64)) if i % 3 else ((0, 0.0),):
            for q, x in enumerate(t):                             # le piano, un peu en retard
                m.add(piano.note(x, 3.0, attack=0.004, release=1.8), at + (j * 2 + late) * beat + q * 0.018, 0.23 if j == 0 else 0.15, -0.25 + q * 0.06, 0.55, human=0.012)
        pad(m, [t[0], t[2]], at + 0.5, bar - 0.4, 0.15 if i < 16 else 0.22, swell=1.4, wet=0.75)
        if i % 4 == 3:
            bell(m, n('B5'), at + 3 * beat, 0.09, 0.5)
    first = 'F#5:3 E5:.66 D5:.34 B4:4 D5:1.66 C#5:.34 A4:2 A#4:4 -:1 B4:1 D5:1.66 F#5:.34 G5:3 E5:1 E5:1.66 D5:.34 B4:2 C#5:4'
    line(m, harmon, first, 4 * bar, beat, 0.40, 0.2, 0.6, attack=0.05, legato=0.1)
    line(m, clarinet, 'B3:4 D4:2 E4:2 F#4:3 E4:1 D4:2 C#4:2 E4:3 F#4:1 F#4:2 E4:2 D4:1.66 C#4:.34 B3:2 A#3:4', 12 * bar, beat, 0.32, -0.25, 0.6, attack=0.1)
    line(m, harmon, 'A4:1.66 D5:.34 F#5:2 E5:3 C#5:1 B4:1.66 D5:.34 G5:2 F#5:4 A5:3 F#5:1 E5:2 B4:2 G4:1.66 B4:.34 E5:2 C#5:4', 16 * bar, beat, 0.42, 0.2, 0.6, attack=0.05, legato=0.1)
    line(m, flute, 'B5:4 D5:3 B4:1 E5:2 F#5:2 A#5:3 -:1', 24 * bar, beat, 0.20, 0.4, 0.75, attack=0.25)
    line(m, solo, 'B4:4 B4:4 B4:4 A#4:4', 24 * bar, beat, 0.24, -0.35, 0.75, attack=0.4)
    m.add(tubular.note(n('B3'), 5, attack=0.002, release=2.5), 0, 0.18, -0.4, 0.9)
    m.add(tubular.note(n('B3'), 5, attack=0.002, release=2.5), 16 * bar, 0.16, 0.4, 0.9)
    # Au coin, sous la seule lampe : un ténor. Il répond à la trompette, il n'a que ça à faire.
    line(m, vcsl.sax, 'B3:1.66 D4:.34 F#4:3 E4:1 D4:2 C#4:3 B3:1 A#3:3 -:1', 8 * bar, beat, 0.36, -0.35, 0.6, attack=0.04, legato=0.12)
    line(m, vcsl.sax, '-:2 F#4:.66 A4:.34 B4:1 A4:3 F#4:1 E4:1.66 D4:.34 B3:2 C#4:3 -:1', 20 * bar, beat, 0.34, -0.35, 0.65, attack=0.04, legato=0.12)
    line(m, vcsl.sax, 'B3:4 A#3:3 -:1', 26 * bar, beat, 0.26, -0.4, 0.8, attack=0.08)
    for i, k in enumerate(plan):
        if i >= 8:
            for q, x in enumerate(chord(comp[k][1])[1:]):
                pluck(m, vcsl.vibes, x + 12, i * bar + (1.64 + q * 0.33) * beat, 0.12, 0.35 + 0.1 * q, 0.6, 2.4)
    return m.render(hall(4.0, bright=4000), loop=True, wet=1.0)


def theatre():
    """Le Théâtre des Ombres : la note est Mi. Un tango pour des danseurs dont quelqu'un tient les ficelles."""
    beat = 0.56
    bar = 4 * beat
    bars = 44
    m = Mix(bars * bar)
    comp = {'Em': ('E2', 'G3 B3 E4'), 'Am': ('A1', 'A3 C4 E4'), 'B': ('B1', 'F#3 A3 D#4'), 'C': ('C2', 'G3 C4 E4'), 'F': ('F2', 'A3 C4 F4'), 'D': ('D2', 'F#3 A3 D4'), 'G': ('G1', 'G3 B3 D4'), 'F#o': ('F#2', 'A3 C4 E4')}
    plan = 'Em Em Am B Em C F#o B Em Em Am D G C B Em Am Am Em Em F B Em Em Am D G C F#o B Em Em C C G G Am F#o B B Em Am B Em'.split()
    for i, k in enumerate(plan):
        at, (root, tops) = i * bar, comp[k]
        r, t = n(root), chord(tops)
        low = r if r >= 28 else r + 12
        broken = i in (15, 31)                                    # les fils lâchent : un silence, tout le monde attend
        for spot, x, g in ((0, 0, 1), (1.5, 7, .6), (2, 12, .8), (3, 7, .7)):      # la habanera
            if broken and spot > 0:
                break
            pluck(m, bass_pizz, low + x if low + x < 50 else low + x - 12, at + spot * beat, 0.50 * g, 0.1, 0.3, 0.5)
            pluck(m, cello_pizz, low + 12 + x % 12, at + spot * beat, 0.24 * g, 0.3, 0.35, 0.4)
        if not broken:
            for spot, g in ((1, .8), (1.5, .55), (2, 1), (3, .8)) if i % 2 else ((1, .8), (2, 1), (3, .8), (3.5, .5)):
                for q, x in enumerate(t):                         # un piano droit pas tout à fait juste
                    m.add(piano.note(x + 0.12 * (q == 1), 0.22, attack=0.003, release=0.16), at + spot * beat, 0.24 * g, -0.3 + q * 0.05, 0.35, human=0.006)
        if i >= 32:
            for j in range(8):
                pluck(m, viola_pizz, t[[0, 2, 1, 2][j % 4]] + 12, at + j * beat / 2, 0.13, -0.5, 0.4, 0.3)
        if i % 8 == 7 and not broken:
            pluck(m, xylophone, n('E6'), at + 3.5 * beat, 0.10, 0.6, 0.5, 0.2)
    line(m, solo, 'E5:1.5 F#5:.25 G5:.25 F#5:1 E5:1 B4:3 -:1 C5:1.5 B4:.25 A4:.25 E5:1 C5:1 B4:2 D#5:2 E5:1.5 F#5:.25 G5:.25 B5:1 G5:1 E5:3 -:1 A5:1 G5:.5 F#5:.5 E5:1 C5:1 B4:3 -:1', 0, beat, 0.46, -0.15, 0.5, legato=0.06, attack=0.04)
    short(m, bassoon_short, 'E3:.5 -:.5 E3:.5 G3:.5 F#3:1 E3:1 B2:.5 -:.5 B2:.5 D3:.5 C3:1 B2:1 A2:.5 -:.5 C3:.5 E3:.5 A3:1 G3:1 F#3:.5 -:.5 A3:.5 D4:.5 C4:1 A3:1 B3:.5 -:.5 D4:.5 B3:.5 G3:1 B3:1 C4:1 B3:.5 A3:.5 G3:1 E3:1 F#3:1 G3:.5 A3:.5 B3:1 D#4:1 E4:1 -:3', 8 * bar, beat, 0.60, 0.3, 0.35, 0.22)
    short(m, clarinet_short, '-:1 E5:.5 -:.5 -:1 E5:.5 -:.5 -:1 E5:.5 -:.5 -:1 D#5:.5 E5:.5 -:1 C5:.5 -:.5 -:1 C5:.5 -:.5 -:1 A4:.5 -:.5 -:1 A4:.5 B4:.5 -:1 B4:.5 -:.5 -:1 G4:.5 -:.5 -:1 G4:.5 -:.5 -:1 E5:.5 -:.5 D#5:1 -:.5 F#5:.5 A5:1 F#5:1 E5:1 -:3', 8 * bar, beat, 0.30, -0.4, 0.45, 0.2)
    line(m, clarinet, 'E4:3 F4:.5 E4:.5 C5:2 A4:2 B4:3 A4:.5 G4:.5 E4:4 A4:2 F4:1 A4:1 D#4:2 F#4:2 E4:4 -:4', 16 * bar, beat, 0.38, 0.2, 0.55, attack=0.06)
    line(m, solo, 'A5:1.5 G5:.25 F#5:.25 E5:1 C5:1 D5:1.5 E5:.25 F#5:.25 A5:2 B5:1.5 A5:.25 G5:.25 D5:2 E5:1 G5:1 C6:2 A5:1 F#5:1 E5:1 C5:1 B4:1 D#5:1 F#5:2 E5:4 -:4', 24 * bar, beat, 0.44, -0.2, 0.5, legato=0.06, attack=0.04)
    line(m, muted, 'E4:2 G4:1 E4:1 C5:3 B4:1 B4:2 D5:1 B4:1 G4:4 A4:2 C5:1 E5:1 F#4:2 A4:2 B4:2 D#5:2 F#5:2 D#5:2', 32 * bar, beat, 0.32, 0.4, 0.5, attack=0.04, legato=0.08)
    line(m, violins, 'G5:4 E5:4 D5:4 B4:4 C5:4 E5:4 D#5:4 F#5:4', 32 * bar, beat, 0.30, -0.4, 0.55, attack=0.2)
    line(m, solo, 'E5:2 B5:2 A5:1 C6:1 A5:2 G5:.5 F#5:.5 D#5:1 B4:1 D#5:1 E5:3 -:1', 40 * bar, beat, 0.46, -0.1, 0.5, attack=0.05)
    # Les trois coups, avant chaque lever de rideau
    for b in (15, 31):
        for j, s in enumerate((1.5, 2.25, 3)):
            pluck(m, timpani, n('E2'), b * bar + s * beat, 0.5, 0, 0.45, 0.5)
            pluck(m, marimba, n('E3'), b * bar + s * beat, 0.4, 0, 0.4, 0.2)
    # L'accordéon n'est pas venu. L'harmonica fait semblant, et personne n'est dupe.
    line(m, vcsl.harmonica, 'B4:1.5 C5:.25 B4:.25 G4:1 E4:1 F#4:2 D#4:2 E4:1.5 F#4:.25 G4:.25 A4:1 C5:1 B4:3 -:1', 20 * bar, beat, 0.24, 0.4, 0.45, attack=0.04, legato=0.05)
    line(m, vcsl.harmonica, 'E5:2 D5:1 B4:1 C5:2 A4:2 B4:1.5 A4:.25 G4:.25 F#4:2 E4:3 -:1', 36 * bar, beat, 0.24, 0.4, 0.45, attack=0.04, legato=0.05)
    for i in range(bars):
        for b in (0, 1.5, 2, 3):
            if not (i in (15, 31) and b):
                hit(m, vcsl.wood[(i + int(b * 2)) % 10], (i * 4 + b) * beat, 0.07 if b == 0 else 0.045, 0.6, 0.3)
    return m.render(hall(2.6, bright=5200), loop=True, wet=0.85)


def chambre():
    """La Chambre : une boîte à musique, et les quatre notes dans l'ordre. A, Ut, B, E."""
    beat = 0.94
    bar = 3 * beat
    bars = 36
    m = Mix(bars * bar)
    lullaby = ('A5:1 C6:1 B5:1 E5:3 A5:1 C6:1 D6:1 B5:3 C6:1 B5:1 A5:1 G5:2 E5:1 F5:1 G5:1 E5:1 A4:3 '
               'A5:1 C6:1 B5:1 E5:3 F5:1 A5:1 D6:1 C6:3 E6:1 D6:1 B5:1 C6:2 A5:1 G#5:1 A5:1 B5:1 A5:3').split()
    under = 'A3 E4 C5|E3 B3 G4|D3 A3 F4|G3 D4 B4|A3 E4 C5|E3 C4 G4|F3 C4 A4|A3 C4 E4|A3 E4 C5|E3 B3 G#4|D3 A3 F4|F3 C4 A4|E3 B3 G4|A3 E4 C5|E3 B3 D4|A3 E4 C5'.split('|')

    def box(at, gain, slow=1.0, upto=99):
        t = at
        for i, token in enumerate(lullaby[:upto]):
            name, length = token.split(':')
            k = n(name)
            m.add(glock.note(k, 2.6, attack=0.001, release=1.4), t, gain * 0.62, 0.15, 0.6, human=0.01)
            m.add(harp.note(k, 2.0, attack=0.001, release=1.4), t + 0.006, gain * 0.7, -0.05, 0.55, human=0.01)
            t += float(length) * beat * slow
        return t

    def rock(at, count, gain):
        for b in range(count):
            for j, k in enumerate(chord(under[b % 16])):
                m.add(harp.note(k, 2.4, attack=0.002, release=1.8), at + (b * 3 + j) * beat, gain * (1 if j == 0 else 0.7), -0.3 + 0.1 * j, 0.5, human=0.012)

    box(2 * bar, 0.46)
    rock(2 * bar, 16, 0.20)
    for b in range(0, 32, 4):                                     # les adultes, derrière la porte
        for i in range(4):
            notes = chord(under[(b + i) % 16])
            if b >= 8:
                pad(m, [notes[0] - 12, *notes], (2 + b + i) * bar, bar + 0.4, 0.13 if b < 16 else 0.30, swell=1.0, wet=0.75)
    line(m, solo, 'A4:1 C5:1 B4:1 E4:3 A4:1 C5:1 D5:1 B4:3 C5:1 B4:1 A4:1 G4:2 E4:1 F4:1 G4:1 E4:1 A3:3 A4:1 C5:1 B4:1 E5:3 F5:1 E5:1 D5:1 C5:3 E5:1 D5:1 B4:1 C5:2 A4:1 G#4:1 A4:1 B4:1 A4:3', 18 * bar, beat, 0.40, -0.2, 0.65, attack=0.16)
    line(m, cello, 'A3:6 F3:3 G3:3 E3:6 F3:3 A3:3 A3:3 G#3:3 F3:6 E3:6 E3:3 A3:3', 18 * bar, beat, 0.34, 0.3, 0.65, attack=0.4)
    line(m, horn, 'A3:3 -:3 A3:3 -:3 G3:6 A3:6', 26 * bar, beat, 0.18, 0.45, 0.85, attack=1.0)
    rock(18 * bar, 16, 0.18)
    box(34.4 * bar, 0.30, 1.35, 4)                                # le ressort arrive au bout ; quelqu'un le remontera
    for k, at in (('A5', 0.4), ('E5', 2.6)):
        m.add(glock.note(n(k), 4, attack=0.001, release=2), at, 0.12, 0.3, 0.8)
    return m.render(hall(5.0, bright=5000), loop=True, wet=1.05)


def boss_vents():
    """La Nourrice : la berceuse, en six-huit, par grand vent. On ne dort plus."""
    e = 60 / 336                                                   # une croche
    bar = 6 * e
    bars = 64
    m = Mix(bars * bar, tail=5)
    comp = {'Am': ('A1', 'A3 C4 E4'), 'Em': ('E2', 'G3 B3 E4'), 'F': ('F1', 'A3 C4 F4'), 'G': ('G1', 'G3 B3 D4'), 'Dm': ('D2', 'A3 D4 F4'), 'E': ('E1', 'G#3 B3 E4'), 'C': ('C2', 'G3 C4 E4'), 'Bb': ('Bb1', 'Bb3 D4 F4')}
    plan = 'Am Am Em Em F F E E Am Em Dm G F C E Am Am Em F G C Dm E E Dm Dm Am Am Bb Bb E E Am Em F G F C E Am F G Am Am Dm F E E Am Em F G C F E Am Am Em F G Dm F E E'.split()
    for b, k in enumerate(plan):
        at, (root, tops) = b * bar, comp[k]
        r, t = n(root), chord(tops)
        low = r if r >= 28 else r + 12
        if b >= 48:                                                # le vent tombe : elle berce encore, par habitude
            for i, x in enumerate((low + 12, t[0], t[1], t[2], t[1], t[0])):
                m.add(harp.note(x, 1.8, attack=0.002, release=1.0), at + i * e, 0.42 if i == 0 else 0.26, -0.25 + i * 0.08, 0.5, human=0.008)
            tremble(m, [t[0] + 12, t[2] + 12], at, bar + 0.1, 0.10 + 0.012 * (b - 48), 0.6, 0.3)
            if b >= 56 or b % 2 == 0:
                m.add(timpani.note(low + 12 if low < 38 else low, 1.2, attack=0.001, release=0.6), at, 0.30 + 0.02 * (b - 48), -0.1, 0.45)
            continue
        swirl = [t[0], t[1], t[2], t[0] + 12, t[2], t[1]] if b % 2 else [t[0] + 12, t[2], t[1], t[0], t[1], t[2]]
        for i, x in enumerate(swirl):                              # le vent tourne
            hard = (1, .55, .7, .9, .55, .7)[i]
            key = x + (12 if 16 <= b < 24 or b >= 40 else 0)
            for half in (0, 1):
                m.add((violin_spic if key > 60 else viola_spic).note(key, 0.15, attack=0.002, release=0.09), at + (i + half / 2) * e, (0.30 if not half else 0.15) * hard, -0.35, 0.32, human=0.003)
        for i, g in ((0, 1), (3, .75)) if b % 4 != 3 else ((0, 1), (2, .5), (3, .8), (4, .5), (5, .7)):
            m.add(bass_spic.note(low, 0.3, attack=0.002, release=0.16), at + i * e, 0.62 * g, 0.12, 0.24, human=0.003)
            m.add(cello_spic.note(low + 12, 0.3, attack=0.002, release=0.16), at + i * e, 0.55 * g, 0.35, 0.26, human=0.003)
            if b >= 8:
                m.add(timpani.note(low + 12 if low < 38 else low, 0.9, attack=0.001, release=0.5), at + i * e, 0.46 * g, -0.1, 0.4, human=0.003)
        if b % 8 == 0:
            gong(m, 'gong_hit_p.wav', at, 0.45, 0.6)
    song = 'A4:2 C5:2 B4:2 E4:6 A4:2 C5:2 D5:2 B4:6 C5:2 B4:2 A4:2 G4:4 E4:2 F4:2 G4:2 G#4:2 A4:6'
    line(m, horn, song, 8 * bar, e, 0.62, 0.4, 0.5, legato=0.06, attack=0.04)
    line(m, violins, 'A5:2 C6:2 B5:2 E5:6 F5:2 A5:2 C6:2 B5:6 E5:2 G5:2 C6:2 A5:4 F5:2 E5:2 G#5:2 B5:2 E5:6', 16 * bar, e, 0.50, -0.35, 0.45, legato=0.06, attack=0.04)
    line(m, trombone, 'A2:12 G2:6 F2:6 C3:6 D3:6 E3:12', 16 * bar, e, 0.40, 0.2, 0.45, attack=0.06)
    line(m, clarinet, 'D5:3 F5:3 A5:6 E5:3 C5:3 A4:6 Bb4:3 D5:3 F5:6 E5:3 D5:3 B4:6', 24 * bar, e, 0.40, 0.15, 0.6, attack=0.06)
    line(m, solo, song.replace('4:', 'x:').replace('5:', '6:').replace('x:', '5:'), 32 * bar, e, 0.44, -0.2, 0.45, legato=0.05, attack=0.03)
    line(m, trumpet, 'A4:2 C5:2 B4:2 E4:6 A4:2 C5:2 D5:2 B4:6 F5:4 E5:2 G5:6 G#5:3 B5:3 A5:6 A5:4 F5:2 G5:4 D5:2 E5:4 C5:2 A4:6 F5:3 A5:3 C6:4 A5:2 G#5:6 B5:6', 32 * bar, e, 0.44, 0.3, 0.48, legato=0.05, attack=0.04)
    line(m, horn, 'A3:6 G3:6 F3:6 G3:6 A3:6 G3:6 G#3:6 A3:6 A3:6 B3:6 C4:12 D4:6 C4:6 B3:12', 32 * bar, e, 0.46, 0.45, 0.5, attack=0.08)
    line(m, clarinet, song, 48 * bar, e, 0.42, 0.2, 0.6, attack=0.06)
    line(m, solo, 'A5:2 C6:2 B5:2 E5:6 F5:2 A5:2 C6:2 B5:6 A5:2 F5:2 D5:2 C5:4 A5:2 G#5:2 A5:2 B5:2 E5:6', 56 * bar, e, 0.44, -0.2, 0.6, attack=0.05)
    for at in (7, 15, 23, 31, 39, 47):
        gust(m, (at + 0.2) * bar, 'A3', 'A6', 0.26, 0.9 * bar)
    roll(m, 30 * bar, 2 * bar, 0.8, drum=1)
    roll(m, 60 * bar, 4 * bar, 0.9, drum=2)
    return m.render(hall(3.4, bright=6000), loop=True, wet=0.92)


def boss_rouage():
    """L'Horloger : sept temps, comme une roue à qui il manque une dent."""
    e = 60 / 312
    bar = 14 * e                                                   # 4 + 3 + 4 + 3 croches
    bars = 26
    m = Mix(bars * bar, tail=4)
    comp = {'Cm': ('C2', 'C4 Eb4 G4 C5'), 'Ab': ('Ab1', 'C4 Eb4 Ab4 C5'), 'Fm': ('F1', 'C4 F4 Ab4 C5'), 'G': ('G1', 'B3 F4 G4 B4'), 'Db': ('Db2', 'Db4 F4 Ab4 Db5'), 'Bb': ('Bb1', 'Bb3 D4 F4 Bb4'), 'Eb': ('Eb2', 'Bb3 Eb4 G4 Bb4')}
    plan = 'Cm Cm Ab G Cm Fm Db G Cm Eb Ab G Fm Db G Cm Cm Bb Ab G Cm Eb Fm Db G G'.split()
    for b, k in enumerate(plan):
        at, (root, tops) = b * bar, comp[k]
        r, t = n(root), chord(tops)
        low = r if r >= 28 else r + 12
        teeth = [0, 2, 1, 3, 0, 2, 1, 0, 2, 1, 3, 2, 1, 2]
        for i, x in enumerate(teeth):
            hard = 1.0 if i in (0, 4, 7, 11) else 0.55
            pluck(m, xylophone, t[x] + 12, at + i * e, 0.17 * hard, -0.5, 0.3, 0.12, 0.002)
            pluck(m, marimba, t[x], at + i * e, 0.24 * hard, 0.45, 0.3, 0.2, 0.002)
            if b >= 4:
                m.add((violin_spic if t[x] > 62 else viola_spic).note(t[x], 0.14, attack=0.002, release=0.08), at + i * e, 0.30 * hard, -0.3, 0.3, human=0.003)
        for i, step, g in ((0, 0, 1), (2, 0, .5), (4, 7, .8), (7, 0, 1), (9, 0, .5), (11, 10 if k != 'Ab' else 7, .8), (13, 7, .5)):
            m.add(bass_spic.note(low + (step if low + step < 50 else 0), 0.26, attack=0.002, release=0.14), at + i * e, 0.62 * g, 0.12, 0.22, human=0.003)
            m.add(cello_spic.note(low + 12 + step, 0.26, attack=0.002, release=0.14), at + i * e, 0.52 * g, 0.35, 0.24, human=0.003)
        for i, g in ((0, 1), (4, .6), (7, .9), (11, .6)):
            if b >= 2:
                m.add(timpani.note(low + 12 if low < 38 else low, 0.8, attack=0.001, release=0.4), at + i * e, 0.44 * g, -0.1, 0.36, human=0.003)
        if b >= 8:                                                 # la grande roue : tuba et trombones, un cran à la fois
            for i in (0, 7):
                m.add(tuba_short.note(low + (12 if low < 36 else 0), 0.35, attack=0.004, release=0.15), at + i * e, 0.50, 0.1, 0.35, human=0.004)
                m.add(trombone_short.note(low + 12, 0.35, attack=0.004, release=0.15), at + i * e, 0.42, 0.3, 0.4, human=0.004)
        if b % 2 == 0:
            m.add(tubular.note(n('C4') if k != 'G' else n('G4'), 2.5, attack=0.002, release=1.5), at, 0.30, 0.35, 0.65)
    beat = 2 * e
    line(m, bassoon, 'C3:2 Eb3:1.5 G3:2 F3:1.5 Eb3:2 F3:1.5 D3:3.5 G3:2 C4:1.5 Bb3:2 Ab3:1.5 G3:3.5 B2:3.5', 4 * bar, beat, 0.55, 0.25, 0.4, legato=0.05, attack=0.03)
    line(m, horn, 'C4:3.5 Eb4:2 D4:1.5 Bb3:3.5 G3:3.5 Ab3:3.5 C4:2 Eb4:1.5 D4:7 F4:3.5 C4:3.5 Db4:3.5 F4:3.5 G4:3.5 F4:2 D4:1.5 Eb4:7', 8 * bar, beat, 0.58, 0.42, 0.48, legato=0.06, attack=0.04)
    line(m, violins, 'C5:7 D5:3.5 F5:3.5 Eb5:3.5 C5:3.5 B4:3.5 D5:3.5 G5:5.5 Eb5:1.5 G5:3.5 Bb5:3.5 Ab5:3.5 F5:3.5 Db5:3.5 F5:3.5 G5:7 B5:5 -:2', 16 * bar, beat, 0.50, -0.38, 0.44, legato=0.05, attack=0.04)
    line(m, trumpet, 'C5:2 Eb5:1.5 G5:3.5 F5:3.5 D5:3.5 Eb5:3.5 Ab4:3.5 G4:3.5 B4:3.5 C5:2 Eb5:1.5 C5:3.5 Bb4:3.5 Eb5:3.5 F5:3.5 C5:3.5 Db5:7 D5:7 B4:5 -:2', 16 * bar, beat, 0.38, 0.3, 0.44, legato=0.05, attack=0.03)
    # Un tour sur deux, une dent manque : tout se tait une croche avant de repartir.
    roll(m, 14.5 * bar, 1.5 * bar, 0.6, drum=1)
    roll(m, 24 * bar, 1.9 * bar, 0.8, drum=2)
    gong(m, 'gong_hit_mp.wav', 0, 0.45, 0.55)
    gong(m, 'gong_hit_p.wav', 16 * bar, 0.55, 0.55)
    return m.render(hall(2.6, bright=6000), loop=True, wet=0.85)


def boss_ville():
    """L'Allumeur : on l'entend avant de le voir. Trois, trois, deux, dans le noir."""
    beat = 60 / 124
    s = beat / 2
    bar = 4 * beat
    bars = 36
    m = Mix(bars * bar, tail=5)
    comp = {'Bm': ('B1', 'B3 D4 F#4'), 'G': ('G1', 'B3 D4 G4'), 'Em': ('E2', 'B3 E4 G4'), 'F#': ('F#1', 'A#3 C#4 F#4'), 'C': ('C2', 'C4 E4 G4'), 'D': ('D2', 'A3 D4 F#4'), 'C#o': ('C#2', 'B3 E4 G4')}
    plan = 'Bm Bm Bm Bm G G F# F# Bm Bm Em Em C C F# F# Bm D G Em C#o F# Bm F# Em Em Bm Bm C C#o F# F# Bm G F# F#'.split()
    for b, k in enumerate(plan):
        at, (root, tops) = b * bar, comp[k]
        r, t = n(root), chord(tops)
        low = r if r >= 28 else r + 12
        dark = b < 4 or 24 <= b < 28                               # la lampe est éteinte : il ne reste que le cœur
        for i, g in ((0, 1), (3, .8), (6, .7)):
            m.add(piano.note(low, 0.7, attack=0.002, release=0.4), at + i * s, 0.62 * g, -0.1, 0.4, human=0.004)
            m.add(piano.note(low + 12, 0.7, attack=0.002, release=0.4), at + i * s, 0.40 * g, -0.1, 0.4, human=0.004)
            pluck(m, bass_pizz, low, at + i * s, 0.55 * g, 0.15, 0.3, 0.5, 0.003)
            m.add(timpani.note(low + 12 if low < 38 else low, 0.9, attack=0.001, release=0.5), at + i * s, 0.42 * g, 0, 0.42, human=0.003)
        if dark:
            tremble(m, [t[0] + 12, t[1] + 12], at, bar + 0.1, 0.16, 0.6, 0.4)
            if b % 2:
                pluck(m, xylophone, n('B5'), at + 7 * s, 0.10, 0.6, 0.6, 0.2)
        else:
            for i in range(16):
                key = t[[0, 1, 2, 1, 0, 2, 1, 2][i % 8]] + (12 if b >= 16 else 0)
                m.add((violin_spic if key > 62 else viola_spic).note(key, 0.13, attack=0.002, release=0.08), at + i * s / 2, 0.34 if i in (0, 6, 12) else 0.17, -0.35, 0.3, human=0.003)
            for i, g in ((0, 1), (3, .7), (6, .8)):
                m.add(cello_spic.note(low + 12, 0.24, attack=0.002, release=0.14), at + i * s, 0.55 * g, 0.35, 0.26, human=0.003)
            for i in (3, 6) if b % 2 == 0 else (3, 6, 7):          # les cuivres claquent comme des volets
                for q, x in enumerate(t[1:]):
                    m.add(trumpet_short.note(x + 12, 0.16, attack=0.002, release=0.1), at + i * s, 0.20, 0.3 + q * 0.1, 0.4, human=0.004)
        if b % 8 == 0:
            gong(m, 'gong_hit_p.wav', at, 0.4, 0.7)
    line(m, harmon, 'F#5:3 E5:.5 D5:.5 B4:4 C#5:2 B4:1 F#4:1 A#4:4', 4 * bar, beat, 0.46, 0.2, 0.55, attack=0.04, legato=0.08)
    line(m, horn, 'B3:1.5 D4:1.5 F#4:1 E4:3 D4:1 B3:1.5 E4:1.5 G4:1 F#4:3 E4:1 E4:1.5 G4:1.5 C5:1 G4:3 E4:1 A#4:4 F#4:4', 8 * bar, beat, 0.60, 0.42, 0.5, attack=0.05, legato=0.08)
    line(m, violins, 'D5:1.5 F#5:1.5 B5:1 A5:3 F#5:1 G5:1.5 F#5:1.5 D5:1 E5:3 B4:1 G5:1.5 E5:1.5 C#5:1 F#5:3 A#5:1 B5:4 A#5:3 -:1', 16 * bar, beat, 0.52, -0.36, 0.45, attack=0.04, legato=0.06)
    line(m, trombone, 'B2:4 A2:4 G2:4 G2:4 E2:4 F#2:4 B2:4 F#2:4', 16 * bar, beat, 0.44, 0.2, 0.42, attack=0.05)
    line(m, harmon, 'B4:3 -:1 E5:2 D5:2 B4:3 -:1 F#4:4', 24 * bar, beat, 0.36, -0.2, 0.7, attack=0.05)
    line(m, trumpet, 'E5:3 C5:1 E5:2 G5:2 F#5:3 A#4:1 C#5:2 F#5:2 B5:3 A5:.5 F#5:.5 G5:2 D5:2 F#5:4 A#5:3 -:1', 28 * bar, beat, 0.46, 0.3, 0.46, attack=0.03, legato=0.05)
    line(m, violins, 'C6:3 G5:1 B5:2 E5:2 A#5:4 F#5:4 D6:3 B5:1 B5:2 G5:2 A#5:4 C#6:3 -:1', 28 * bar, beat, 0.44, -0.38, 0.46, attack=0.05)
    roll(m, 14 * bar, 2 * bar, 0.75, drum=1)
    roll(m, 27 * bar, bar, 0.8, drum=2)
    roll(m, 34 * bar, 2 * bar, 0.8, drum=1)
    return m.render(hall(3.4, bright=5200), loop=True, wet=0.95)


def boss_theatre():
    """Maître Fil : un galop. Plus il perd de fils, plus l'orchestre va vite et faux."""
    beat = 60 / 168
    bar = 2 * beat
    bars = 88
    m = Mix(bars * bar, tail=4)
    comp = {'Em': ('E2', 'G3 B3 E4'), 'Am': ('A1', 'A3 C4 E4'), 'B': ('B1', 'A3 B3 D#4'), 'C': ('C2', 'G3 C4 E4'), 'G': ('G1', 'G3 B3 D4'), 'D': ('D2', 'F#3 A3 D4'), 'F': ('F2', 'A3 C4 F4'), 'Bb': ('Bb1', 'Bb3 D4 F4'), 'Fm': ('F2', 'Ab3 C4 F4')}
    a = 'Em Em Am Am B B Em Em Em Em C C B B Em Em'
    b_ = 'Am Am D D G G C C Am Am Em Em B B Em Em'
    c = 'F F Bb Bb F F C C Fm Fm C C B B B B'
    plan = ' '.join([a, a, b_, c, a, 'Em B Em B Em Em B B']).split()
    for b, k in enumerate(plan):
        at, (root, tops) = b * bar, comp[k]
        r, t = n(root), chord(tops)
        low = r if r >= 28 else r + 12
        for j, x in enumerate((low, low + 7 if low + 7 < 48 else low - 5)):        # pom-pa, pom-pa
            pluck(m, bass_pizz, max(28, x), at + j * beat, 0.55, 0.12, 0.25, 0.3, 0.003)
            m.add(tuba_short.note(max(29, x) + (12 if x < 34 else 0), 0.2, attack=0.004, release=0.1), at + j * beat, 0.34, 0.2, 0.3, human=0.003)
            for q, y in enumerate(t):
                m.add(piano.note(y + 0.13 * (q == 1), 0.14, attack=0.002, release=0.1), at + (j + 0.5) * beat, 0.30, -0.3 + q * 0.06, 0.3, human=0.004)
        if b >= 16:
            for i in range(4):
                key = t[[0, 2, 1, 2][i]] + 12
                m.add((violin_spic if key > 62 else viola_spic).note(key, 0.12, attack=0.002, release=0.08), at + i * beat / 2, 0.28 if i % 2 == 0 else 0.18, -0.4, 0.3, human=0.003)
        if b % 2 == 0:
            m.add(timpani.note(low + 12 if low < 38 else low, 0.5, attack=0.001, release=0.3), at, 0.42, 0, 0.35, human=0.003)
        if b % 16 == 15:
            for i in range(4):
                pluck(m, timpani, n('E2') if i < 3 else n('B2'), at + i * beat / 2, 0.42, 0, 0.35, 0.3)
    tune = 'E5:.5 F#5:.5 G5:.5 E5:.5 B5:1 B5:.5 A5:.5 C6:.5 B5:.5 A5:.5 G5:.5 A5:1 E5:1 F#5:.5 G5:.5 A5:.5 F#5:.5 D#5:1 B4:1 E5:.5 G5:.5 F#5:.5 D#5:.5 E5:1 -:1 '
    tune2 = 'E5:.5 F#5:.5 G5:.5 E5:.5 B5:1 B5:.5 A5:.5 C6:.5 E6:.5 D6:.5 C6:.5 B5:.5 A5:.5 G5:1 A5:.5 F#5:.5 D#5:.5 F#5:.5 B5:1 D#5:1 E5:.5 B4:.5 G4:.5 B4:.5 E5:1 -:1'
    short(m, xylophone, (tune + tune2).replace('5:', '6:').replace('B6:', 'B5:').replace('A6:', 'A5:').replace('G6:', 'G5:').replace('F#6:', 'F#5:').replace('D#6:', 'D#5:').replace('E6:', 'E5:'), 0, beat, 0.26, 0.45, 0.3, 0.12)
    line(m, clarinet, tune + tune2, 0, beat, 0.40, 0.1, 0.35, legato=0.02, attack=0.015)
    line(m, solo, tune + tune2, 16 * bar, beat, 0.52, -0.15, 0.4, legato=0.02, attack=0.015)
    short(m, piccolo_short, (tune + tune2).replace('4:', '5:'), 16 * bar, beat, 0.16, 0.5, 0.4, 0.14)
    line(m, trumpet, 'A4:1 C5:.5 E5:.5 E5:2 F#5:1 D5:1 A4:2 G4:1 B4:.5 D5:.5 G5:2 E5:1 C5:1 G4:2 C5:1 B4:.5 A4:.5 E5:2 G5:1 F#5:.5 E5:.5 B4:2 D#5:1 F#5:1 A5:1 F#5:1 E5:2 -:2', 32 * bar, beat, 0.46, 0.3, 0.42, legato=0.03, attack=0.02)
    short(m, bassoon_short, 'A3:.5 E3:.5 C3:.5 E3:.5 A3:.5 E3:.5 C3:.5 E3:.5 D3:.5 F#3:.5 A3:.5 F#3:.5 D3:.5 F#3:.5 A3:.5 F#3:.5 G3:.5 D3:.5 B2:.5 D3:.5 G3:.5 D3:.5 B2:.5 D3:.5 C3:.5 E3:.5 G3:.5 E3:.5 C3:.5 E3:.5 G3:.5 E3:.5 A3:.5 E3:.5 C3:.5 E3:.5 A3:.5 E3:.5 C3:.5 E3:.5 E3:.5 G3:.5 B3:.5 G3:.5 E3:.5 G3:.5 B3:.5 G3:.5 B2:.5 D#3:.5 F#3:.5 A3:.5 B3:.5 A3:.5 F#3:.5 D#3:.5 E3:1 B2:1 E3:1 -:1', 32 * bar, beat, 0.46, -0.3, 0.3, 0.16)
    line(m, violins, 'F5:3 A5:1 D6:2 Bb5:2 A5:3 F5:1 G5:4 Ab5:3 F5:1 G5:2 E5:2 F#5:2 A5:2 B5:3 -:1', 48 * bar, beat, 0.48, -0.36, 0.45, legato=0.05, attack=0.03)
    line(m, horn, 'F3:3 A3:1 Bb3:4 C4:4 E4:4 F4:3 C4:1 C4:4 D#4:4 B3:3 -:1', 48 * bar, beat, 0.52, 0.42, 0.45, legato=0.05, attack=0.04)
    line(m, solo, tune + tune2, 64 * bar, beat, 0.52, -0.15, 0.4, legato=0.02, attack=0.015)
    line(m, trumpet, tune + tune2, 64 * bar, beat, 0.40, 0.3, 0.42, legato=0.02, attack=0.015)
    short(m, xylophone, (tune + tune2), 64 * bar, beat, 0.30, 0.5, 0.3, 0.12)
    line(m, trombone, 'E3:2 B2:2 A2:2 C3:2 B2:2 F#2:2 E2:4 E3:2 G2:2 C3:2 A2:2 B2:2 F#2:2 E2:4', 64 * bar, beat, 0.40, 0.2, 0.4, legato=0.03, attack=0.03)
    line(m, solo, 'E5:.5 G5:.5 B5:1 D#5:.5 F#5:.5 A5:1 E5:.5 G5:.5 B5:1 D#5:.5 F#5:.5 A5:1 E6:4 D#6:3 -:1', 80 * bar, beat, 0.5, -0.1, 0.42, legato=0.02, attack=0.02)
    roll(m, 60 * bar, 4 * bar, 0.8, drum=1)
    roll(m, 84 * bar, 3.4 * bar, 0.8, drum=2)
    return m.render(hall(2.2, bright=6200), loop=True, wet=0.8)


def boss_hier():
    """Le Roi d'Hier : ton propre thème, joué par celui qui l'a écrit. Les quatre notes frappent à la porte."""
    beat = 60 / 148
    e = beat / 2
    bar = 4 * beat
    bars = 44
    m = Mix(bars * bar, tail=6)
    comp = {'D': ('D2', 'D4 F4 A4'), 'Bb': ('Bb1', 'D4 F4 Bb4'), 'F': ('F1', 'C4 F4 A4'), 'C': ('C2', 'C4 E4 G4'), 'G': ('G1', 'Bb3 D4 G4'), 'A': ('A1', 'C#4 E4 A4'), 'Am': ('A1', 'C4 E4 A4'), 'E': ('E2', 'B3 E4 G#4'), 'Eb': ('Eb2', 'Bb3 Eb4 G4')}
    plan = 'D D D D D Bb F C D G A A D Bb F C D G Eb A Am Am E E Am Am E E Bb C D F G Eb A A D Bb F C D G A A'.split()
    for b, k in enumerate(plan):
        at, (root, tops) = b * bar, comp[k]
        r, t = n(root), chord(tops)
        low = r if r >= 28 else r + 12
        hush = 20 <= b < 28                                        # la chambre s'entrouvre : on entend la boîte à musique
        if hush:
            tremble(m, t, at, bar + 0.1, 0.17, 0.6, 0.5)
            pad(m, [low, low + 12], at, bar + 0.2, 0.4, swell=0.3, wet=0.45)
            m.add(timpani.note(low + 12 if low < 38 else low, 1.4, attack=0.001, release=0.8), at, 0.40, -0.1, 0.5)
            continue
        for i, x in enumerate((0, 0, 7, 0, 12, 0, 7, 10 if k in ('D', 'G', 'A', 'Am') else 7)):
            hard = 1.0 if i in (0, 3, 6) else 0.58
            y = low + x if low + x < 52 else low
            m.add(bass_spic.note(y, 0.24, attack=0.002, release=0.13), at + i * e, 0.62 * hard, 0.12, 0.23, human=0.003)
            m.add(cello_spic.note(low + 12 + x, 0.24, attack=0.002, release=0.13), at + i * e, 0.52 * hard, 0.35, 0.26, human=0.003)
        if b >= 4:
            for i in range(16):
                key = t[[0, 1, 2, 1, 2, 1, 0, 1][i % 8]] + (12 if b >= 28 else 0)
                m.add((violin_spic if key > 62 else viola_spic).note(key, 0.13, attack=0.002, release=0.08), at + i * e / 2, 0.30 if i % 4 == 0 else 0.16, -0.35, 0.3, human=0.003)
        for i, g in ((0, 1), (3, .6), (6, .8)) if b % 4 != 3 else ((0, 1), (2, .6), (3, .6), (4, .9), (6, .8), (7, .9)):
            m.add(timpani.note(low + 12 if low < 38 else low, 0.9, attack=0.001, release=0.5), at + i * e, 0.46 * g, -0.1, 0.38, human=0.003)
        if b >= 12:
            m.add(full.note(low + 12, bar - 0.05, attack=0.05, release=0.3), at, 0.17, 0, 0.55, human=0)
            m.add(tuba.note(low + (12 if low < 38 else 0), bar - 0.1, attack=0.04, release=0.25), at, 0.28, 0.1, 0.4)
        if b >= 28:
            for x in t:
                m.add(full.note(x, bar - 0.05, attack=0.05, release=0.3), at, 0.10, 0.1, 0.6, human=0)
    # Quatre coups : la, ut, si, mi. À l'envers aussi, pour voir.
    for start in (0, 2):
        for i, k in enumerate(('A3', 'C4', 'B3', 'E3') if start == 0 else ('E3', 'B3', 'C4', 'A3')):
            m.add(horn_short.note(n(k), 0.5, attack=0.004, release=0.2), (start * 4 + i) * beat, 0.62, 0.4, 0.55, human=0.004)
            m.add(trombone_short.note(n(k), 0.5, attack=0.004, release=0.2), (start * 4 + i) * beat, 0.48, 0.2, 0.5, human=0.004)
            m.add(tubular.note(n(k) + 12, 2, attack=0.002, release=1.2), (start * 4 + i) * beat, 0.26, -0.3, 0.7)
    theme = 'A3:3 D4:1 F4:2.5 E4:.5 D4:1 C4:3 A3:1 G3:3 E3:1 F3:2 A3:2 Bb3:2 A3:1 G3:1 A3:4 A3:4'
    mirror = 'D5:3 A4:1 F4:2.5 G4:.5 A4:1 Bb4:3 D5:1 E5:3 G5:1 F5:2 D5:2 C5:2 D5:1 E5:1 C#5:4 E5:4'       # le même, vu dans une glace
    line(m, horn, theme, 4 * bar, beat, 0.62, 0.42, 0.48, legato=0.08, attack=0.04)
    line(m, violins, mirror, 12 * bar, beat, 0.52, -0.38, 0.45, legato=0.07, attack=0.04)
    line(m, horn, theme, 12 * bar, beat, 0.48, 0.42, 0.48, legato=0.08, attack=0.05)
    for turn, g in ((20, 0.34), (24, 0.42)):                       # sa berceuse, qu'il n'est plus jamais venu chanter
        for i, (k, length) in enumerate((('A5', 2), ('C6', 2), ('B5', 2), ('E5', 4), ('A5', 2), ('C6', 2), ('B5', 2))):
            at = turn * bar + sum((2, 2, 2, 4, 2, 2, 2)[:i]) * beat
            m.add(glock.note(n(k), 2.6, attack=0.001, release=1.4), at, g * 0.6, 0.2, 0.7)
            m.add(harp.note(n(k), 2.2, attack=0.001, release=1.4), at, g * 0.8, 0, 0.6)
    line(m, solo, 'A4:2 C5:2 B4:2 E5:6 D5:2 B4:2', 24 * bar, beat, 0.44, -0.2, 0.65, attack=0.12)
    line(m, trumpet, 'D5:3 F5:1 E5:3 C5:1 A4:3 D5:1 F5:2 A5:2 G5:3 F5:.5 D5:.5 Eb5:2 G5:2 A5:4 E5:4', 28 * bar, beat, 0.50, 0.3, 0.46, legato=0.05, attack=0.03)
    line(m, violins, 'Bb5:4 C6:4 D6:4 C6:4 Bb5:3 A5:1 G5:4 C#6:4 A5:4', 28 * bar, beat, 0.48, -0.38, 0.46, attack=0.06)
    line(m, trumpet, 'A4:3 D5:1 F5:2.5 E5:.5 D5:1 C5:3 A4:1 G4:3 E4:1 F4:2 A4:2 Bb4:2 A4:1 G4:1 A4:4 C#5:3 -:1', 36 * bar, beat, 0.48, 0.3, 0.46, legato=0.05, attack=0.03)
    line(m, violins, mirror.replace('E5:4', 'A5:3') + ' -:1', 36 * bar, beat, 0.50, -0.38, 0.46, legato=0.06, attack=0.04)
    line(m, trombone, 'Bb2:4 C3:4 D3:4 F3:4 G2:4 Eb3:4 A2:8 D3:4 Bb2:4 F2:4 C3:4 D3:4 G2:4 A2:7 -:1', 28 * bar, beat, 0.44, 0.2, 0.42, attack=0.05)
    roll(m, 10 * bar, 2 * bar, 0.7, drum=1)
    roll(m, 26 * bar, 2 * bar, 0.8, drum=2)
    roll(m, 42 * bar, 2 * bar, 0.8, drum=1)
    for b, g in ((0, .5), (12, .5), (20, .35), (28, .7)):
        gong(m, 'gong_hit_mp.wav', b * bar, g, 0.6)
    return m.render(hall(4.0, bright=5600), loop=True, wet=0.92)


SCORES = {'vents': (vents, -23), 'rouage': (rouage, -22.5), 'ville': (ville, -23), 'theatre': (theatre, -21.5), 'chambre': (chambre, -23.5),
          'boss-vents': (boss_vents, -18.5), 'boss-rouage': (boss_rouage, -18.5), 'boss-ville': (boss_ville, -18.5), 'boss-theatre': (boss_theatre, -18.5), 'boss-hier': (boss_hier, -18)}
if __name__ == '__main__':
    for piece in sys.argv[2:] or SCORES:
        score, level = SCORES[piece]
        write(piece, master(score(), level), loop=True)
