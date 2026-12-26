"""La musique des actes III et IV : Là-haut, puis la chanson entière.

    python3 tools/audio/profundis.py CHEMIN/VSCO-2-CE-SFZ [fosse mer corons clocher aube mure envers remontee boss-… fin-entiere]

Deux chansons, vraies toutes les deux.
En bas, « Aus tiefer Not schrei ich zu dir » (« Du fond de la détresse, je crie vers toi »), le
psaume 130 mis en musique par Luther en 1524, dans l'harmonie de Bach (BWV 38, dernier choral).
En haut, « Au clair de la lune », la plus vieille voix enregistrée que l'on sache rejouer (1860).
Chantées l'une contre l'autre, en blanches et en noires, elles s'accordent : c'est `ensemble()`,
gardé pour la fin. Tout l'acte III tourne autour sans le dire.
"""
import sys

import numpy as np

from compose import (ROOT, SR, I, Mix, arpeggio, bass, bass_spic, bell, cello, cello_spic, chord, flute, glock, gong, hall, harp, horn, line, master, n, oboe,
                     organ, pad, piano, roll, solo, timpani, trombone, viola, viola_spic, violin_spic, violins, write)
import vcsl  # noqa: E402
from vcsl import hit  # noqa: E402
from regions import (bass_pizz, bassoon, cello_pizz, clarinet, fade_out, full, marimba, muted, pluck, tremble, trumpet, tuba, tubular, violin_pizz, xylophone)
from treizieme import gust, harmon, horn_short, piccolo_short, short, trombone_short, trumpet_short, tuba_short, viola_pizz

# --- Les deux chansons ----------------------------------------------------------------------
# Le choral, phrase par phrase : soprano, alto, ténor, basse. Chaque point d'orgue compte quatre temps.
CHORAL = [
    ('B4:2 E4:1 B4:1 C5:1 B4:.5 A4:.5 G4:1 A4:1 B4:4', 'E4:2 E4:1 G#4:1 A4:1 G4:.5 F#4:.5 E4:1 F#4:1 G#4:4',
     'G#3:2 A3:1 D4:1 E4:1 D4:1 E4:.5 D4:.5 C4:1 B3:4', 'D3:2 C3:1 B2:1 A2:1 B2:1 C3:.5 B2:.5 A2:1 E3:4'),
    ('B4:2 C5:1 D5:1 C5:.5 B4:.5 A4:1 G4:1 F4:1 E4:4', 'G#4:2 A4:1 B4:1 C5:1 F4:1 E4:1 D4:.5 C4:.5 B3:4',
     'E4:2 E4:1 F4:1 G4:1 C4:1 C4:.5 B3:.5 A3:1 G#3:4', 'E3:2 A3:1 G3:.5 F3:.5 E3:1 F3:1 C3:1 D3:1 E3:4'),
    ('A4:2 G4:1 C5:1 B4:1 A4:1 D5:.5 C5:.5 B4:1 A4:4', 'E4:2 D4:1 E4:.5 F#4:.5 G4:1 A4:1 B4:.5 A4:.5 G#4:1 E4:4',
     'A3:2 B3:1 C4:1 D4:1 D4:.5 E4:.5 F4:1 B3:1 C4:4', 'C3:2 B2:1 A2:1 G2:.5 G3:.5 F3:.5 E3:.5 D3:1 E3:1 A2:4'),
    ('C5:2 B4:1 C5:1 D5:1 G4:1 B4:1 A4:1 G4:4', 'A4:2 G4:1 G4:1 G4:.5 F4:.5 E4:1 D4:1 C4:1 B3:4',
     'E4:2 E4:1 E4:1 D4:1 C4:1 F#3:.5 G3:1 F#3:.5 G3:4', 'A3:2 E3:1 D3:.5 C3:.5 B2:1 C3:1 D3:1 D2:1 G2:4'),
    ('G4:2 C5:1 B4:1 A4:1 E4:1 G4:1 F4:1 E4:4', 'E4:2 E4:1 E4:.5 D4:.5 C4:1 C4:1 D4:3 C4:1 B3:2',
     'G3:2 A3:1 G#3:1 A3:1 G3:1 G3:1 A3:1 B3:1 A3:1 G#3:2', 'C3:2 A2:1 E3:1 F3:1 C3:1 Bb2:1 A2:1 G#2:1 A2:1 E2:2'),
]
# « Au clair de la lune », en Ut : les deux phrases, une note par temps.
LUNE = 'C5:1 C5:1 C5:1 D5:1 E5:2 D5:2 C5:1 E5:1 D5:1 D5:1 C5:4'
LUNE_2 = 'D5:1 D5:1 D5:1 D5:1 A4:2 A4:2 D5:1 C5:1 B4:1 A4:1 G4:4'
# Les phrases du choral qui répondent à chacune, en blanches.
BASSE_1 = 'C5:2 D5:2 C5:2 B4:2 A4:2 G4:2 F4:2 E4:2'
BASSE_2 = 'G4:2 C5:2 B4:2 A4:2 E4:2 G4:2 F4:2 E4:2'
BASSE_3 = 'B4:2 E4:2 B4:2 C5:2 B4:1 A4:1 G4:2 A4:2 B4:2'
ACCORDS = {'1': 'C3 G3 E4|G2 D3 B3|C3 G3 E4|G2 G3 D4|A2 E3 C4|G2 D3 B3|F2 C3 A3|C3 G3 E4', '2': 'C3 G3 E4|A2 E3 C4|E2 B2 G3|D3 A3 F4|A2 E3 C4|G2 D3 B3|F2 C3 A3|C2 G2 E3',
           '3': 'G2 D3 B3|E2 B2 G3|B2 D3 F#3|A2 E3 C4|G2 D3 B3|G2 D3 B3|A2 E3 C4|G2 D3 B3'}


def up(text, k):
    """La même mélodie, `k` demi-tons plus haut."""
    out = []
    for token in text.split():
        name, length = token.split(':')
        out.append(token if name == '-' else f'{NOTES[(n(name) + k) % 12]}{(n(name) + k) // 12 - 1}:{length}')
    return ' '.join(out)


NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']


def beats(text):
    return sum(float(t.split(':')[1]) for t in text.split())


def choral(m, phrases, at, beat, gain=0.3, k=0, voices=(violins, viola, cello, bass), wet=0.7, attack=0.35, weights=(1, .8, .85, 1)):
    """Le choral à quatre voix. Renvoie l'instant où il finit."""
    for p in phrases:
        for i, (voice, inst) in enumerate(zip(CHORAL[p], voices)):
            if inst:
                line(m, inst, up(voice, k), at, beat, gain * weights[i], (-0.4, -0.1, 0.3, 0.1)[i], wet, attack=attack, legato=0.12)
        at += beats(CHORAL[p][0]) * beat
    return at


def ensemble(m, at, beat, parts, high, low, gain=0.4, chords=0.0, k=0, bass_too=True):
    """Les deux chansons à la fois. `high` et `low` : [(instrument, octave, gain, place)]."""
    for part in parts:
        tune, under, harmony = {'1': (LUNE, BASSE_1), '2': (LUNE, BASSE_2), '3': (LUNE_2, BASSE_3)}[part] + (ACCORDS[part],)
        for inst, octave, g, pan in high:
            line(m, inst, up(tune, k + octave * 12), at, beat, gain * g, pan, 0.6, attack=0.09, legato=0.1)
        for inst, octave, g, pan in low:
            line(m, inst, up(under, k + octave * 12), at, beat, gain * g, pan, 0.6, attack=0.16, legato=0.12)
        if chords:
            for i, h in enumerate(harmony.split('|')):
                notes = [x + k for x in chord(h)]
                pad(m, notes if bass_too else notes[1:], at + i * 2 * beat, 2 * beat + 0.3, chords, swell=0.3, wet=0.6)
        at += 16 * beat
    return at


def knocks(m, at, gain=0.4, gap=0.62, k='E3', pan=0.0, wet=0.7, far=False):
    """Trois coups, une pause. Sur un tuyau quand c'est tout près, dans la roche quand c'est loin."""
    for i in range(3):
        x = at + i * gap
        pluck(m, timpani, n(k) - 12, x, gain * (0.5 if far else 0.8), pan, wet, 0.7)
        pluck(m, marimba, n(k), x, gain * (0.35 if far else 0.7), pan, wet, 0.25, 0.002)
        if not far:
            m.add(tubular.note(n(k) + 12, 1.1, attack=0.001, release=0.8), x, gain * 0.32, pan, wet, human=0.002)


def pulse(m, inst, notes, at, step, gain, pan, wet=0.28, dur=0.15, accents=(1, .55, .7, .55), octave=0):
    for i, k in enumerate(notes):
        if k is not None:
            m.add(inst.note(k + octave, dur, attack=0.002, release=0.1), at + i * step, gain * accents[i % len(accents)], pan, wet, human=0.003)


def low_of(root):
    r = n(root)
    return r if r >= 28 else r + 12


def drum(k):
    return k + 12 if k < 38 else k


# --- Les régions ------------------------------------------------------------------------------

def fosse():
    """La Fosse 13 : la cage qui grince, trois coups dans un tuyau, et des hommes qui chantent très loin, en rang."""
    m = Mix(108)
    for i, h in enumerate(['E2 B2 E3 G3', 'F2 C3 A3 E4', 'E2 B2 G3 D4', 'D2 A2 F3 C4', 'C2 G2 E3 B3', 'A1 E2 C3 G3', 'F2 C3 A3 B3', 'E2 B2 E3 G#3', 'E2 B2 F#3 B3']):
        at, notes = i * 12, chord(h)
        pad(m, notes[:2], at, 12.3, 0.44, swell=2.6, wet=0.5)
        pad(m, notes[2:], at + 1.5, 10, 0.24, swell=3, wet=0.7)
        m.add(bass.note(n('E1') if i % 2 == 0 else n('F1'), 6, attack=2, release=3), at, 0.3, 0, 0.5)
        for j in range(6):                                        # le treuil : deux notes qui tournent, un peu voilées
            m.add(piano.note(n('E2') + (7 if j % 2 else 0) + 0.1, 2.4, attack=0.006, release=1.4), at + j * 2, 0.28 if j == 0 else 0.17, -0.3, 0.5, human=0.02)
            pluck(m, cello_pizz, n('B2') if j % 3 else n('E3'), at + j * 2 + 1, 0.15, 0.35, 0.5, 0.8)
    for at, far in ((8, 0), (33, 1), (57, 0), (82, 1), (100, 1)):
        knocks(m, at, 0.36, 0.7, pan=0.4 if far else -0.35, far=far)
    line(m, clarinet, 'B3:3 E4:2 D4:1 C4:4 -:2 A3:2 C4:2 B3:5 -:1', 13, 1.0, 0.34, 0.2, 0.7, attack=0.25)
    line(m, horn, up(CHORAL[0][0], -12), 36, 1.0, 0.30, 0.45, 0.85, attack=0.5)
    line(m, solo, 'E4:3 F4:1 G4:3 -:1 A4:2 G4:1 E4:3 -:1 D4:2 E4:5', 49, 1.0, 0.30, -0.25, 0.75, attack=0.25)
    choral(m, (0, 1), 72, 1.0, 0.24, voices=(muted, viola, cello, bass), wet=0.95, attack=0.7)
    line(m, oboe, 'E5:2 D5:1 B4:4', 98, 1.0, 0.20, 0.3, 0.8, attack=0.3)
    for k, at in (('E5', 5), ('B5', 22), ('F5', 29), ('E6', 46), ('B4', 66), ('E5', 95)):
        bell(m, n(k), at, 0.09, 0.6 * np.sin(at))
    # Un harmonica, dans la salle d'attente de la cage. Et l'enclume du maréchal, deux galeries plus loin.
    line(m, vcsl.harmonica, 'E4:3 G4:1 F#4:2 E4:2 B3:5 -:2 C4:2 B3:1 A3:2 B3:5', 26, 1.0, 0.24, -0.4, 0.75, attack=0.2)
    line(m, vcsl.harmonica, 'G4:2 F4:1 E4:4 -:1 D4:1 E4:4', 88, 1.0, 0.20, -0.4, 0.8, attack=0.2)
    for i in range(18):
        hit(m, vcsl.anvil[i % 3], i * 6 + (0.0 if i % 3 else 2.0), 0.045 + 0.025 * (i % 3 == 0), 0.65, 0.9)
    return m.render(hall(5.2, bright=4200), loop=True, wet=1.05)


def mer():
    """La Mer Noire : une houle de pierre. Elle monte en sept temps, elle descend en cinq."""
    beat = 0.75
    wave = 12 * beat
    waves = 12
    m = Mix(waves * wave)
    harmony = ['A1 E2 C3 E3 B3', 'F1 C2 A2 E3 G3', 'D2 A2 F3 C4 E4', 'E2 B2 G3 D4 F4', 'A1 E2 C3 G3 B3', 'Bb1 F2 D3 A3 C4', 'F1 C2 A2 E3 C4', 'E2 B2 G#3 D4 E4',
               'C2 G2 E3 B3 D4', 'G1 D2 B2 F3 A3', 'D2 A2 F3 A3 E4', 'E2 B2 G#3 B3 E4']
    for i, h in enumerate(harmony):
        at, notes = i * wave, chord(h)
        low = notes[0] if notes[0] >= 28 else notes[0] + 12
        m.add(bass.note(low, wave * 0.95, attack=wave * 0.45, release=2.5), at, 0.56, 0.1, 0.4)
        m.add(cello.note(low + 12, wave * 0.95, attack=wave * 0.5, release=2.5), at, 0.40, 0.35, 0.5)
        tremble(m, notes[2:], at + 2 * beat, 7 * beat, 0.13, 0.75, swell=4 * beat)
        climb = [low + 12, low + 19, *notes[2:], notes[2] + 12, notes[3] + 12, notes[4] + 12]
        for j, k in enumerate(climb[:7]):                         # la vague
            m.add(harp.note(k, 3.2, attack=0.002, release=2.2), at + j * beat, 0.16 + 0.03 * j, -0.5 + 0.14 * j, 0.55, human=0.015)
        for j, k in enumerate(reversed(climb[1:6])):              # elle se retire, avec les cailloux
            m.add(harp.note(k, 2.6, attack=0.002, release=2), at + (7 + j) * beat, 0.24 - 0.03 * j, 0.4 - 0.12 * j, 0.6, human=0.02)
            pluck(m, marimba, k - 12 if k > 55 else k, at + (7.5 + j) * beat, 0.09, 0.5, 0.6, 0.3, 0.03)
        roll(m, at + 3 * beat, 4 * beat, 0.16, drum=2)
        if i % 4 == 3:
            m.add(tuba.note(low + 12, 4 * beat, attack=0.6, release=1.5), at + 6 * beat, 0.34, 0.2, 0.7)
    line(m, bassoon, up(CHORAL[2][0], -12), 2 * wave, beat, 0.42, 0.25, 0.6, attack=0.12)
    line(m, horn, 'E3:4 G3:2 C4:5 -:1 Bb3:2 A3:2 D4:3 C4:1 Bb3:3 -:1 A3:9', 4 * wave, beat, 0.40, 0.45, 0.8, attack=0.4)
    line(m, solo, 'C5:5 B4:1 A4:4 -:2 C5:3 D5:3 E5:5 -:1 E5:4 D5:2 C5:2 B4:4 -:1 A4:3 B4:4 A4:3', 6 * wave + 2 * beat, beat, 0.38, -0.2, 0.7, attack=0.2)
    # La lune, en mineur, si lente qu'on la prend pour le vent
    line(m, flute, 'A4:4 A4:4 A4:4 B4:4 C5:8 B4:8 A4:4 C5:4 B4:4 B4:4 A4:10', 7 * wave + 6 * beat, beat, 0.15, 0.4, 0.95, attack=0.8)
    # Des galets qui roulent, et une cithare qui tremble comme de la lumière sous l'eau.
    for i in range(waves):
        hit(m, vcsl.sea[i % 3], i * wave + 1.5 * beat, 0.12, 0.4 * np.sin(i), 0.4, 8.2)
        if i % 2:
            notes = chord(harmony[i])
            for j, x in enumerate((2, 3, 4, 3)):
                pluck(m, vcsl.tranh, notes[x] + 12, i * wave + (4 + j * 0.5) * beat, 0.17 - 0.02 * j, -0.55, 0.65, 2.2)
    return m.render(hall(5.6, seed=9, bright=4600), loop=True, wet=1.1)


def corons():
    """Les Corons : un harmonium dans une cuisine vide, une valse qu'on a dansée ici, et la neige."""
    beat = 0.78
    bar = 3 * beat
    bars = 48
    m = Mix(bars * bar)
    comp = {'Am': ('A2', 'C4 E4'), 'E': ('E2', 'B3 G#4'), 'Dm': ('D3', 'A3 F4'), 'C': ('C3', 'G3 E4'), 'G': ('G2', 'B3 D4'), 'F': ('F2', 'A3 C4'), 'Em': ('E2', 'B3 G4'), 'E7': ('E2', 'G#3 D4')}
    plan = ('Am Am F E F E7 Am Am Am Am Dm G C F E7 Am ' 'F F C C Dm Dm Am Am F G C Am Dm Am E7 E7 ' 'C C G G Am Em F C Dm Am E E7 Am Dm E7 Am').split()
    for b, k in enumerate(plan):
        at, (root, tops) = b * bar, comp[k]
        r, t = n(root), chord(tops)
        there = 1.0 if b >= 16 else 0.7
        m.add(piano.note(r, 1.9, attack=0.004, release=1.2), at, 0.40 * there, 0.1, 0.5, human=0.02)
        for j in (1, 2):
            for q, x in enumerate(t):                             # le piano du café, une corde fatiguée
                m.add(piano.note(x + 0.09 * (q == 1), 0.7, attack=0.004, release=0.5), at + j * beat, (0.20 if j == 1 else 0.15) * there, -0.2 + 0.1 * q, 0.5, human=0.02)
        for x in (r + 12 if r < 48 else r, *t):
            m.add(organ.note(x, bar + 0.1, attack=0.5, release=0.8), at, 0.085, 0.3, 0.5)
        if b >= 32:
            pad(m, [r, *t], at, bar + 0.3, 0.20, swell=0.8, wet=0.7)
    first = 'A4:2 A4:1 A4:2 B4:1 C5:3 B4:3 A4:2 C5:1 B4:2 B4:1 A4:5 -:1 '      # c'est elle, en mineur, et à trois temps
    line(m, oboe, first + 'A4:2 A4:1 A4:2 B4:1 C5:3 D5:2 B4:1 C5:2 A4:1 A4:3 B4:2 G#4:1 A4:2 -:1', 0, beat, 0.28, 0.15, 0.6, attack=0.08)
    line(m, solo, 'C5:3 A4:3 G4:2 C5:1 E5:3 F5:2 E5:1 D5:3 C5:2 B4:1 A4:3 F4:2 A4:1 B4:2 D5:1 E5:2 G5:1 E5:3 F5:2 D5:1 C5:2 A4:1 B4:2 C5:.5 B4:.5 G#4:3', 16 * bar, beat, 0.42, -0.2, 0.6, attack=0.1)
    line(m, clarinet, 'E4:2 E4:1 E4:2 F4:1 G4:3 F4:2 D4:1 E4:2 C4:1 B3:2 E4:1 C4:3 E4:3 D4:2 F4:1 E4:2 C4:1 B3:3 D4:3 C4:3 F4:2 D4:1 E4:2 D4:1 C4:3', 32 * bar, beat, 0.26, 0.3, 0.65, attack=0.1)
    line(m, violins, 'E5:2 G5:1 E5:3 D5:2 G4:1 B4:3 C5:2 E5:1 B4:3 A4:2 C5:1 G4:3 F5:2 D5:1 C5:2 E5:1 B4:3 G#4:3 A4:3 D5:3 B4:3 A4:3', 32 * bar, beat, 0.32, -0.35, 0.65, attack=0.25)
    for i in range(26):                                            # la neige ne tombe pas en mesure
        bell(m, n(['E6', 'C6', 'A5', 'B5', 'E5', 'A6'][(i * 5) % 6]), 1.5 + i * 4.31 + 0.9 * np.sin(i * 1.7), 0.055, 0.8 * np.sin(i * 2.3))
    knocks(m, 15.4 * bar, 0.2, 0.6, far=True, pan=0.5)
    # Un gamin, sur le seuil, avec l'harmonica de son père.
    line(m, vcsl.harmonica, 'E4:2 A4:1 C5:3 B4:2 A4:1 G4:3 A4:2 C5:1 B4:2 G#4:1 A4:5 -:1', 24 * bar, beat, 0.24, 0.45, 0.6, attack=0.08)
    line(m, vcsl.harmonica, 'A4:2 A4:1 A4:2 B4:1 C5:3 B4:3 A4:2 C5:1 B4:2 B4:1 A4:5 -:1', 40 * bar, beat, 0.24, 0.45, 0.6, attack=0.08)
    return m.render(hall(3.6, bright=4400), loop=True, wet=0.95)


def clocher():
    """Le Clocher : une cloche toutes les deux secondes, et tout s'y accroche. Le jeu y pose ses marches de lumière."""
    toll = 2.0                                                    # à garder accordé avec `tolls.every`, dans data/rooms/clocher.js
    tolls = 52
    m = Mix(tolls * toll)
    harmony = ['A2 E3 C4 E4', 'F2 C3 A3 E4', 'C3 G3 E4 G4', 'G2 D3 B3 D4', 'A2 E3 C4 G4', 'D3 A3 F4 A4', 'E2 B2 G#3 E4', 'E2 B2 G#3 D4', 'F2 C3 A3 C4', 'G2 D3 B3 F4', 'C3 G3 C4 E4', 'A2 E3 B3 C4', 'D3 A3 C4 F4']
    for t in range(tolls):
        at, i = t * toll, t // 4
        notes = chord(harmony[i])
        m.add(tubular.note(notes[0] + 12 if notes[0] < 45 else notes[0], 4.5, attack=0.001, release=2.5), at, 0.44 if t % 4 == 0 else 0.24, 0, 0.75, human=0)
        m.add(piano.note(notes[0], 3, attack=0.003, release=2), at, 0.36 if t % 4 == 0 else 0.22, 0.1, 0.55, human=0.002)
        if t % 4 == 0:
            pad(m, notes, at, 4 * toll + 0.4, 0.30 + 0.004 * t, swell=1.2, wet=0.65)
        if t >= 8:                                                # les autres cloches entrent, chacune à son rythme
            for j, k in enumerate((3, 2, 1, 2) if t % 2 else (1, 2, 3, 2)):
                m.add(harp.note(notes[k] + 12, 2, attack=0.002, release=1.4), at + j * toll / 4, 0.17 if j == 0 else 0.12, -0.5 + 0.3 * j, 0.55, human=0.006)
        if t >= 24:
            for j in range(4):
                m.add(glock.note(notes[[1, 3, 2, 3][j]] + 24, 1.6, attack=0.001, release=1), at + (j + 0.5) * toll / 4, 0.07, 0.6 - 0.35 * j, 0.7, human=0.004)
    b = toll / 2
    line(m, viola, 'A3:4 C4:4 E4:6 -:2 E4:4 G4:4 D4:6 -:2', 4 * toll, b, 0.40, 0.1, 0.65, attack=0.5)
    line(m, horn, 'E4:3 C4:1 A4:4 F4:3 A4:1 G#4:8', 16 * toll, b, 0.34, 0.45, 0.75, attack=0.3)
    line(m, solo, 'A4:2 C5:2 F5:3 E5:1 D5:3 B4:1 G5:4 E5:6 D5:2 C5:3 B4:1 A4:4', 32 * toll, b, 0.44, -0.2, 0.65, attack=0.14)
    line(m, violins, 'F5:4 A5:4 G5:4 F5:4 E5:8 C5:4 E5:4 F5:6 -:2', 32 * toll, b, 0.30, -0.4, 0.7, attack=0.5)
    line(m, flute, 'A4:1 A4:1 A4:1 B4:1 C5:2 B4:2 -:8', 28 * toll, b, 0.26, 0.35, 0.8, attack=0.12)      # à moitié seulement : la corde casse là
    line(m, flute, 'C5:1 C5:1 C5:1 D5:1 E5:2 D5:2', 40 * toll, b, 0.30, 0.35, 0.8, attack=0.12)
    # Les petites cloches à main : elles jouent ce que la grande n'ose pas.
    for t in range(12, tolls, 2):
        notes = chord(harmony[t // 4])
        for j, x in enumerate((3, 2, 1) if t % 4 else (1, 2, 3)):
            pluck(m, vcsl.chimes, notes[x] + 12, t * toll + (0.5 + j) * toll / 3, 0.15, -0.6 + 0.6 * j, 0.75, 3.2)
    return m.render(hall(5.8, seed=11, bright=6200), loop=True, wet=1.0)


def aube():
    """La berceuse, avec ses paroles : enfin en majeur, et jusqu'au bout."""
    beat = 0.86
    m = Mix(68 * beat)
    left = {'1': 'C3 G3 E3 G3|C3 G3 G2 D3|A2 E3 G2 D3|C3 G3 E3 G3', '3': 'G2 D3 B2 D3|D3 A3 F#3 A3|G2 D3 A2 D3|G2 B2 D3 F3'}
    at = 2 * beat
    for turn, part in enumerate('1131'):
        for i, k in enumerate(x for h in left[part].split('|') for x in chord(h)):
            m.add(piano.note(k, 1.5, attack=0.005, release=1), at + i * beat, 0.25 if i % 4 == 0 else 0.17, -0.15, 0.5, human=0.02)
        tune = LUNE if part == '1' else LUNE_2
        if turn == 0:
            line(m, piano, tune, at, beat, 0.46, 0.05, 0.55)
        else:
            line(m, solo, tune if turn < 3 else up(tune, 0), at, beat, 0.40, -0.15, 0.6, attack=0.12)
            line(m, harp, up(tune, 12), at, beat, 0.20, 0.3, 0.6)
        if turn >= 2:
            line(m, cello, 'D3:4 F#3:4 G3:2 D3:2 G3:4' if part == '3' else 'E3:4 G3:4 A3:2 G3:2 E3:4', at, beat, 0.30, 0.3, 0.6, attack=0.4)
            line(m, clarinet, 'B3:4 D4:4 B3:2 D4:2 B3:4' if part == '3' else 'G3:4 B3:4 C4:2 B3:2 G3:4', at, beat, 0.18, 0.1, 0.65, attack=0.3)
        at += 16 * beat
    for i, k in enumerate(('G5', 'E6', 'C6')):
        bell(m, n(k), at - (3 - i) * beat, 0.10, 0.3)
    return m.render(hall(4.4), loop=True)


def mure():
    """Le Quartier Muré : très peu d'air, donc très peu de notes. Un oiseau en a gardé."""
    m = Mix(104)
    for i, h in enumerate(['E2 B2 F3', 'E2 C3 F3 B3', 'D2 A2 E3 F3', 'E2 B2 D3 G3', 'C2 G2 F#3 B3', 'F2 C3 E3 B3', 'E2 Bb2 D3 A3', 'E2 B2 E3 F3']):
        at, notes = i * 13, chord(h)
        m.add(bass.note(notes[0] - 12 if notes[0] >= 40 else notes[0], 10, attack=3.5, release=3), at, 0.48, 0, 0.5)
        for j, k in enumerate(notes[1:]):
            m.add((cello if k < 52 else viola).note(k, 8.5 - j, attack=3 + j * 0.5, release=3), at + 1 + j * 1.3, 0.20, 0.4 - 0.4 * j, 0.8)
        for j in range(7):                                         # un cœur, le tien, qu'on entend trop bien
            for d, g in ((0, 1), (0.34, .6)):
                m.add(timpani.note(n('E2'), 0.5, attack=0.004, release=0.4), at + j * 13 / 7 + d, 0.17 * g, 0, 0.4, human=0.004)
    bird = 'E6 G6 F6 E6|B5 E6 D6|F6 E6 F6 G6 E6|E6 C6|G6 F6 E6 D6 E6|B5'.split('|')
    for i, at in enumerate((6, 19, 41, 58, 73, 93)):
        for j, k in enumerate(chord(bird[i])):
            m.add(piccolo_short.note(k, 0.13, attack=0.004, release=0.1), at + j * 0.17 + 0.05 * (j % 2), 0.15 - 0.012 * i, 0.55, 0.75, human=0.01)
    knocks(m, 26, 0.34, 0.8, pan=-0.5, far=True)
    knocks(m, 30.5, 0.22, 0.8, pan=0.5, far=True)                  # quelqu'un répond
    knocks(m, 65, 0.34, 0.8, pan=-0.5, far=True)
    knocks(m, 82, 0.34, 0.8, pan=-0.5, far=True)
    line(m, cello, up(CHORAL[4][0], -12), 44, 1.2, 0.30, 0.2, 0.85, attack=0.5)
    line(m, muted, 'B3:3 C4:1 B3:4 -:2 A3:3 G3:1 F3:2 E3:5', 77, 1.1, 0.16, -0.4, 0.95, attack=0.6)
    for at, k in ((11, 'F4'), (23.5, 'B3'), (36, 'E4'), (54, 'C5'), (68, 'F4'), (88, 'E5'), (99, 'B3')):
        m.add(piano.note(n(k), 5, attack=0.004, release=3), at, 0.26, 0.4 * np.sin(at), 0.85)
    # Une boîte à pouces derrière le mur du fond. Trois notes, jamais la quatrième.
    for i, at in enumerate((9, 22, 34.5, 48, 61, 75, 86.5, 97)):
        for j, k in enumerate(chord(('E4 F4 B4', 'B4 F4 E4', 'E4 G4 F4', 'C5 B4 E4')[i % 4])):
            pluck(m, vcsl.kalimba, k, at + j * 0.62, 0.24, -0.6 if i % 2 else 0.6, 0.85, 2)
    m.add(vcsl.glasses.note(n('E5'), 9, attack=4, release=4), 50, 0.10, 0.3, 0.95)
    return m.render(hall(6.2, seed=21, bright=3000), loop=True, wet=1.15)


def envers():
    """L'Envers : la berceuse vue de dessous. Chaque intervalle est retourné, chaque note arrive avant d'être jouée."""
    beat = 0.92
    bars = 28
    m = Mix(bars * 4 * beat)

    def back(inst, k, at, gain, pan, seconds=2.4, wet=0.6):
        x = inst.note(k, seconds, attack=0.002, release=0.6)[::-1].copy()
        m.add(x, at - len(x) / SR + 0.04, gain, pan, wet, human=0.004)

    harmony = ['C3 G3 Eb4 Bb4', 'Ab2 Eb3 C4 G4', 'F2 C3 Ab3 Eb4', 'Bb2 F3 D4 A4', 'Eb3 Bb3 G4 D5', 'C3 G3 D4 F4', 'Ab2 G3 C4 Eb4']
    for b in range(bars):
        at, notes = b * 4 * beat, chord(harmony[(b // 2) % 7])
        if b % 2 == 0:
            pad(m, notes[:3], at, 8 * beat + 0.3, 0.30, swell=2.2, wet=0.75)
            back(tubular, notes[0] + 12, at, 0.20, 0, 3.4, 0.8)
        for j in range(8):                                         # la harpe descend quand on croit qu'elle monte
            k = [notes[3], notes[2], notes[1], notes[0], notes[1], notes[2], notes[1], notes[2]][j] + 12
            (back(harp, k, at + j * beat / 2, 0.20, -0.5 + 0.14 * j, 1.5) if at + j * beat / 2 > 2 else None) if j % 2 else m.add(harp.note(k, 2, attack=0.002, release=1.4), at + j * beat / 2, 0.15, 0.5 - 0.14 * j, 0.6, human=0.01)
    pivot = n('C5') * 2                                           # le miroir : Ut reste Ut, Ré devient Si bémol…
    flipped = ' '.join(f'{NOTES[(pivot - n(t.split(":")[0])) % 12]}{(pivot - n(t.split(":")[0])) // 12 - 1}:{t.split(":")[1]}' for t in LUNE.split())
    flipped_2 = ' '.join(f'{NOTES[(pivot - n(t.split(":")[0])) % 12]}{(pivot - n(t.split(":")[0])) // 12 - 1}:{t.split(":")[1]}' for t in LUNE_2.split())
    line(m, clarinet, flipped, 4 * 4 * beat, beat, 0.30, 0.2, 0.7, attack=0.1)
    line(m, solo, flipped_2, 8 * 4 * beat, beat, 0.38, -0.2, 0.7, attack=0.14)
    line(m, clarinet, flipped, 12 * 4 * beat, beat, 0.26, 0.2, 0.7, attack=0.1)
    line(m, cello, up(flipped, -12), 12 * 4 * beat, beat, 0.32, 0.35, 0.7, attack=0.2)
    line(m, flute, 'G5:3 F5:1 Eb5:4 C5:2 Eb5:2 F5:4 G5:3 Bb5:1 C6:4 Bb5:2 G5:2 F5:4', 16 * 4 * beat, beat, 0.24, 0.35, 0.8, attack=0.25)
    line(m, solo, 'Eb5:4 D5:2 C5:2 Ab4:4 Bb4:2 C5:2 D5:4 F5:2 Eb5:2 C5:8', 20 * 4 * beat, beat, 0.36, -0.2, 0.75, attack=0.25)
    line(m, horn, 'C4:8 Eb4:8 F4:8 G4:6 -:2', 20 * 4 * beat, beat, 0.24, 0.45, 0.85, attack=0.9)
    for i in range(16):
        bell(m, n(['C6', 'G6', 'Eb6', 'Bb5', 'D6'][(i * 2) % 5]), 3 + i * 6.3 + np.sin(i), 0.06, 0.7 * np.sin(i * 1.3))
    # Un archet sur du verre : on ne sait pas dans quel sens il va, lui non plus.
    line(m, vcsl.vibes_bowed, 'C4:8 Eb4:8 G4:8 F4:8', 2 * 4 * beat, beat, 0.24, 0.4, 0.85, attack=1.6)
    line(m, vcsl.psaltery, 'G5:3 F5:1 Eb5:4 D5:2 C5:2 G4:4', 8 * 4 * beat, beat, 0.15, -0.55, 0.85, attack=0.3)
    line(m, vcsl.psaltery, 'C5:4 Bb4:2 G4:2 Ab4:4 G4:4', 24 * 4 * beat, beat, 0.15, -0.55, 0.85, attack=0.3)
    for i in range(8):
        k = chord(harmony[(i * 7 // 4) % 7])[2]
        back(vcsl.chimes, k + 12, (i * 3.5 + 2) * 4 * beat, 0.16, 0.6 * (-1) ** i, 2.6, 0.8)
    return m.render(hall(6.4, seed=31, bright=5800), loop=True, wet=1.15)


def remontee():
    """La Remontée : une basse de huit notes qui ne change jamais. Treize voix s'y accrochent, l'une après l'autre."""
    beat = 0.66
    bar = 4 * beat
    m = Mix(4 * 14 * bar)
    ground = [('A1', 'C4 E4 A4'), ('G1', 'B3 D4 G4'), ('F1', 'A3 C4 F4'), ('E2', 'G#3 B3 E4')]
    for turn in range(14):
        for b, (root, tops) in enumerate(ground):
            at, r, t = (turn * 4 + b) * bar, low_of(root), chord(tops)
            full_on = turn >= 9
            for j, x in enumerate((0, 7, 12, 7)):                    # 1 : la basse
                pluck(m, bass_pizz, r + x if r + x < 50 else r + x - 12, at + j * beat, 0.44 if j == 0 else 0.26, 0.1, 0.35, 0.6)
            if turn >= 1:                                            # 2 : le treuil
                pulse(m, cello_pizz, [r + 12, t[0], r + 19, t[0]] * 2, at, beat / 2, 0.20, 0.35, 0.35, 0.3)
            if turn >= 2:                                            # 3 : les cordes graves
                pad(m, [r + 12, t[0]], at, bar + 0.2, 0.24 + 0.012 * turn, swell=0.7, wet=0.55)
            if turn >= 3:                                            # 4 : les pas
                for j in range(4):
                    m.add(timpani.note(drum(r), 0.5, attack=0.002, release=0.3), at + j * beat, (0.24 if j == 0 else 0.11) + 0.012 * turn, -0.1, 0.4, human=0.004)
            if turn >= 5:                                            # 6 : les altos, en croches
                pulse(m, viola_spic, [t[i] for i in (0, 1, 2, 1, 0, 1, 2, 1)], at, beat / 2, 0.20 + 0.01 * turn, -0.2, 0.3, 0.2)
            if turn >= 7:                                            # 8 : les violons, en doubles
                pulse(m, violin_spic, [t[i] + 12 for i in (0, 1, 2, 1) * 4], at, beat / 4, 0.14 + 0.006 * turn, -0.45, 0.32, 0.1)
            if full_on:                                              # 10 : l'orgue ; 11 : les tubas
                m.add(full.note(r + 12, bar, attack=0.15, release=0.6), at, 0.18, 0, 0.6, human=0)
                for x in t:
                    m.add(full.note(x, bar, attack=0.15, release=0.6), at, 0.085, 0.1, 0.6, human=0)
            if turn >= 10:
                m.add(tuba.note(r + 12 if r < 38 else r, bar - 0.1, attack=0.06, release=0.4), at, 0.30, 0.15, 0.45)
        if turn >= 12:
            roll(m, (turn * 4 + 3) * bar, bar, 0.5, drum=1)
    span = 4 * bar
    line(m, clarinet, 'E4:4 D4:4 C4:4 B3:4', 4 * span, beat, 0.34, 0.2, 0.6, attack=0.2)                              # 5
    line(m, horn, 'A3:4 B3:4 C4:4 E4:4 A4:4 G4:4 F4:4 E4:4', 6 * span, beat, 0.40, 0.45, 0.65, attack=0.2)              # 7
    line(m, solo, 'A4:3 B4:1 D5:2 B4:2 A4:2 C5:1 B4:1 G#4:4 A4:3 B4:1 B4:2 D5:2 F5:3 C5:1 E5:4', 6 * span, beat, 0.40, -0.2, 0.6, attack=0.1)
    line(m, trombone, 'E3:4 D3:4 C3:4 B2:4 ' * 2, 8 * span, beat, 0.38, 0.2, 0.45, attack=0.08)                       # 9
    line(m, violins, 'E5:4 D5:4 C5:4 B4:3 E5:1 A5:4 G5:4 F5:2 A5:2 G#5:4', 8 * span, beat, 0.40, -0.4, 0.55, attack=0.15)
    line(m, trumpet, 'A4:1 A4:1 A4:1 B4:1 C5:2 B4:2 A4:1 C5:1 B4:1 B4:1 G#4:4 A4:1 A4:1 A4:1 B4:1 C5:2 D5:2 C5:1 E5:1 D5:1 D5:1 B4:4', 10 * span, beat, 0.40, 0.3, 0.5, attack=0.05)      # 12 : la question
    line(m, violins, 'E5:2 A5:2 G5:2 D5:2 F5:2 A5:2 E5:4 ' * 2, 10 * span, beat, 0.40, -0.4, 0.5, attack=0.1)
    # 13 : les deux à la fois, en mineur encore ; le majeur, c'est pour en haut
    line(m, horn, 'A4:2 E4:2 G4:2 D4:2 F4:2 C5:2 B4:4 A4:2 C5:2 B4:2 G4:2 A4:2 F4:2 E4:4', 12 * span, beat, 0.50, 0.45, 0.55, attack=0.08)
    line(m, trumpet, 'E5:1 E5:1 E5:1 A5:1 G5:2 D5:2 C5:1 F5:1 A5:1 G5:1 E5:4 E5:1 E5:1 E5:1 A5:1 B5:2 G5:2 F5:1 A5:1 G5:1 F5:1 E5:3 -:1', 12 * span, beat, 0.40, 0.3, 0.5, attack=0.04)
    knocks(m, 3.4 * bar, 0.24, 0.66, far=True)
    knocks(m, 15.3 * bar, 0.3, 0.66, far=True)
    return m.render(hall(4.4, bright=5400), loop=True, wet=0.95)


# --- Les gardiens ---------------------------------------------------------------------------------

def boss_fosse():
    """Le Porion : il compte. Cinq temps, parce qu'à quatre on irait trop vite et qu'à six on réfléchirait."""
    beat = 60 / 132
    bar = 5 * beat
    bars = 34
    m = Mix(bars * bar, tail=5)
    comp = {'Em': ('E2', 'G3 B3 E4'), 'F': ('F2', 'A3 C4 F4'), 'G': ('G1', 'G3 B3 D4'), 'Am': ('A1', 'A3 C4 E4'), 'Dm': ('D2', 'A3 D4 F4'), 'C': ('C2', 'G3 C4 E4'), 'E': ('E2', 'G#3 B3 E4'), 'Bb': ('Bb1', 'Bb3 D4 F4')}
    plan = 'Em Em Em F Em Em Em G Am C E E Em Em C C Dm Dm Am E Em F G F Em Bb Am E Em F G Am F E'.split()
    for b, k in enumerate(plan):
        at, (root, tops) = b * bar, comp[k]
        low, t = low_of(root), chord(tops)
        for i, x in enumerate((0, None, 0, 12, 0, None, 1 if k == 'Em' else 7, 0, 7, 12)):     # la marche, avec un caillou dans le soulier
            if x is not None:
                g = 1.0 if i in (0, 3, 6) else 0.6
                m.add(bass_spic.note(low + x, 0.24, attack=0.002, release=0.14), at + i * beat / 2, 0.62 * g, 0.12, 0.25, human=0.003)
                m.add(cello_spic.note(low + 12 + x, 0.24, attack=0.002, release=0.14), at + i * beat / 2, 0.52 * g, 0.35, 0.27, human=0.003)
        for i, g in ((0, 1), (2, .5), (3, .9), (4, .5)):
            m.add(timpani.note(drum(low), 0.8, attack=0.001, release=0.5), at + i * beat, 0.46 * g, -0.1, 0.4, human=0.003)
        for i in (0, 3):                                            # le pic
            m.add(tubular.note(n('E5') if i else n('E4'), 0.6, attack=0.001, release=0.4), at + i * beat, 0.15, 0.55, 0.4, human=0.002)
            pluck(m, xylophone, n('E5'), at + i * beat, 0.14, 0.55, 0.35, 0.1, 0.002)
        if b >= 4:
            pulse(m, viola_spic, [t[i] for i in (0, 1, 2, 1, 0, 2, 1, 2, 0, 1)], at, beat / 2, 0.26, -0.3, 0.3)
        if b >= 20:
            pulse(m, violin_spic, [t[i % 3] + 12 for i in range(20)], at, beat / 4, 0.17, -0.45, 0.3, 0.1, (1, .5, .6, .5))
        if b % 4 == 3:
            for q, x in enumerate(t):
                m.add(trombone_short.note(x, 0.24, attack=0.003, release=0.14), at + 3 * beat, 0.34, 0.3 - 0.1 * q, 0.42, human=0.004)
                m.add(trombone_short.note(x, 0.24, attack=0.003, release=0.14), at + 4 * beat, 0.28, 0.3 - 0.1 * q, 0.42, human=0.004)
    # Le psaume, en rang par cinq
    line(m, trombone, 'E3:3 B2:2 E3:5 E3:3 B2:2 G2:5 A2:5 C3:5 E3:9 -:1', 4 * bar, beat, 0.50, 0.25, 0.42, attack=0.04, legato=0.05)
    line(m, horn, 'B3:3 E3:2 B3:5 C4:3 B3:1 A3:1 G3:3 A3:2 B3:8 -:2', 6 * bar, beat, 0.60, 0.42, 0.48, attack=0.04, legato=0.06)
    line(m, violins, 'B4:3 E5:2 G5:3 F#5:1 E5:1 C5:3 E5:2 G5:4 -:1 F5:3 D5:2 A5:3 G5:1 F5:1 E5:3 C5:2 G#4:5', 12 * bar, beat, 0.52, -0.38, 0.45, attack=0.04, legato=0.05)
    line(m, trumpet, 'B4:3 E4:2 C5:3 B4:1 A4:1 D5:3 B4:2 C5:5 B4:3 G4:2 D5:3 C5:1 Bb4:1 A4:3 C5:2 B4:4 -:1', 20 * bar, beat, 0.48, 0.3, 0.45, attack=0.03, legato=0.04)
    line(m, horn, 'E4:5 F4:5 G4:5 A4:5 G4:5 F4:5 E4:5 E4:4 -:1', 20 * bar, beat, 0.48, 0.42, 0.5, attack=0.06)
    line(m, violins, 'E5:3 G5:2 A5:3 C6:2 B5:3 G5:2 E5:3 A5:2 A5:3 F5:2 G#5:4 -:1', 28 * bar, beat, 0.54, -0.38, 0.46, attack=0.04, legato=0.04)
    line(m, trumpet, 'B4:3 E5:2 F5:3 A5:2 D5:3 B4:2 C5:3 E5:2 F5:3 C5:2 B4:4 -:1', 28 * bar, beat, 0.46, 0.3, 0.45, attack=0.03, legato=0.04)
    roll(m, 18.5 * bar, 1.4 * bar, 0.75, drum=1)
    roll(m, 32.5 * bar, 1.4 * bar, 0.8, drum=2)
    for b, g in ((0, .5), (12, .4), (20, .6), (28, .5)):
        gong(m, 'gong_hit_mp.wav', b * bar, g, 0.55)
    return m.render(hall(2.8, bright=5600), loop=True, wet=0.88)


def boss_mer():
    """Le Terril : une montagne qui se lève. Sept temps, comme la houle, et tout l'orchestre dessous."""
    e = 60 / 152 / 1
    bar = 7 * e
    bars = 44
    m = Mix(bars * bar, tail=6)
    comp = {'Am': ('A1', 'A3 C4 E4'), 'F': ('F1', 'A3 C4 F4'), 'Dm': ('D2', 'A3 D4 F4'), 'E': ('E2', 'G#3 B3 E4'), 'C': ('C2', 'G3 C4 E4'), 'G': ('G1', 'G3 B3 D4'), 'Bb': ('Bb1', 'Bb3 D4 F4'), 'Eb': ('Eb2', 'G3 Bb3 Eb4')}
    plan = 'Am Am Am Am F F E E Am Am Dm Dm Bb Bb E E C G Am F Dm Bb E E Am Am Eb Eb Dm Dm E E Am C F G Am C Dm E F F E E'.split()
    for b, k in enumerate(plan):
        at, (root, tops) = b * bar, comp[k]
        low, t = low_of(root), chord(tops)
        for i, g in ((0, 1), (2, .7), (4, .85), (5, .6), (6, .6)) if b % 2 else ((0, 1), (3, .8), (5, .75)):
            m.add(timpani.note(drum(low), 1.2, attack=0.001, release=0.7), at + i * e, 0.52 * g, -0.1, 0.42, human=0.003)
            m.add(tuba_short.note(low + 12 if low < 34 else low, 0.34, attack=0.004, release=0.18), at + i * e, 0.52 * g, 0.2, 0.4, human=0.004)
            m.add(bass_spic.note(low, 0.34, attack=0.002, release=0.18), at + i * e, 0.62 * g, 0.12, 0.25, human=0.003)
        pulse(m, cello_spic, [low + 12 + x for x in (0, 7, 12, 0, 7, 12, 7)], at, e, 0.46, 0.35, 0.27, 0.22, (1, .6, .7))
        if b >= 8:
            pulse(m, viola_spic, [t[i % 3] for i in range(14)], at, e / 2, 0.24, -0.25, 0.3, 0.12, (1, .5, .6, .5))
        if 24 <= b < 32:
            tremble(m, [x + 12 for x in t], at, bar + 0.1, 0.17, 0.55, swell=0.2)
        if b % 8 == 7:                                               # elle gronde, puis elle crache
            for j, x in enumerate((0, 3, 6, 10, 13)):
                m.add(trombone_short.note(low + 12 + x, 0.3, attack=0.004, release=0.2), at + (2 + j) * e, 0.36 + 0.05 * j, 0.3 - 0.12 * j, 0.45, human=0.004)
    line(m, trombone, 'A2:7 C3:4 B2:3 A2:7 E3:7 F3:4 E3:3 C3:7 B2:7 G#2:7', 0, e, 0.48, 0.2, 0.42, attack=0.05)
    line(m, horn, 'A3:4 G3:3 C4:7 F3:4 A3:3 D4:4 C4:3 Bb3:7 D4:6 -:1 G#3:4 B3:3 E4:6 -:1', 8 * bar, e, 0.62, 0.42, 0.5, attack=0.05, legato=0.06)
    line(m, violins, 'E5:4 G5:3 D5:7 C5:4 E5:3 F5:7 D5:4 F5:3 Bb5:7 B5:4 A5:3 G#5:6 -:1', 16 * bar, e, 0.54, -0.38, 0.46, attack=0.05, legato=0.05)
    line(m, trumpet, 'C5:7 B4:4 D5:3 E5:7 A4:4 C5:3 F5:4 E5:3 D5:7 E5:7 B4:6 -:1', 16 * bar, e, 0.42, 0.3, 0.46, attack=0.04, legato=0.05)
    line(m, trombone, 'A3:7 E3:7 Bb3:7 G3:7 F3:7 A3:7 G#3:7 E3:6 -:1', 24 * bar, e, 0.56, 0.2, 0.45, attack=0.05)
    line(m, horn, 'E4:4 C4:3 A3:7 G4:4 Eb4:3 Bb3:7 A4:4 F4:3 D4:7 B4:4 G#4:3 E4:6 -:1', 24 * bar, e, 0.58, 0.42, 0.5, attack=0.04, legato=0.05)
    line(m, violins, 'A5:4 G5:3 E5:7 C6:4 A5:3 B5:7 A5:4 E5:3 G5:7 F5:4 A5:3 B5:7 C6:7 A5:7 G#5:7 B5:6 -:1', 32 * bar, e, 0.56, -0.38, 0.46, attack=0.04, legato=0.04)
    line(m, trumpet, 'E5:4 D5:3 C5:7 F5:4 E5:3 D5:7 C5:4 B4:3 E5:7 A5:4 F5:3 G#5:7 A5:7 F5:7 E5:7 E5:6 -:1', 32 * bar, e, 0.48, 0.3, 0.46, attack=0.03, legato=0.04)
    line(m, horn, 'A3:7 C4:7 F4:7 G4:7 A4:7 G4:7 F4:7 E4:7 F4:14 E4:13 -:1', 32 * bar, e, 0.46, 0.42, 0.52, attack=0.08)
    for b, s, g, d in ((6, 2, .7, 1), (14, 2, .8, 2), (22, 2, .8, 1), (30, 2, .9, 2), (42, 1.8, .9, 1)):
        roll(m, b * bar, s * bar, g, drum=d)
    for b, g in ((0, .6), (16, .5), (24, .6), (32, .7)):
        gong(m, 'gong_hit_mp.wav', b * bar, g, 0.6)
    return m.render(hall(3.4, bright=5000), loop=True, wet=0.95)


def boss_corons():
    """La Compagnie : une valse de conseil d'administration. On tamponne sur le premier temps."""
    beat = 60 / 186
    bar = 3 * beat
    bars = 80
    m = Mix(bars * bar, tail=4)
    comp = {'Am': ('A1', 'A3 C4 E4'), 'E': ('E2', 'G#3 B3 E4'), 'Dm': ('D2', 'A3 D4 F4'), 'C': ('C2', 'G3 C4 E4'), 'G': ('G1', 'G3 B3 F4'), 'F': ('F2', 'A3 C4 F4'), 'B': ('B1', 'A3 D#4 F#4'), 'A': ('A1', 'A3 C#4 G4'), 'Bb': ('Bb1', 'Bb3 D4 F4')}
    a = 'Am Am E E Am Am Dm Dm Am Am E E F E Am Am'
    b_ = 'C C G G C C F F Dm Dm Am Am B B E E'
    c = 'F F Bb Bb F F A A Dm Dm Bb Bb E E E E'
    for b, k in enumerate(' '.join([a, b_, c, a, 'F F C C Dm Dm Am Am Bb Bb F F E E E E']).split()):
        at, (root, tops) = b * bar, comp[k]
        low, t = low_of(root), chord(tops)
        g = 0.75 if b < 16 else 1
        m.add(bass_spic.note(low + (7 if b % 2 and low + 7 < 46 else 0), 0.3, attack=0.002, release=0.16), at, 0.72 * g, 0.12, 0.25, human=0.003)
        m.add(tuba_short.note(low + 12 if low < 34 else low, 0.26, attack=0.004, release=0.14), at, 0.46 * g, 0.2, 0.32, human=0.003)
        for j in (1, 2):
            for q, x in enumerate(t):
                m.add(viola_spic.note(x, 0.16, attack=0.002, release=0.1), at + j * beat, 0.24 * g, -0.2 + 0.1 * q, 0.3, human=0.004)
                m.add(piano.note(x, 0.14, attack=0.002, release=0.1), at + j * beat, 0.16 * g, -0.35, 0.3, human=0.004)
        if b % 4 == 0:                                                # le tampon
            m.add(timpani.note(drum(low), 0.5, attack=0.001, release=0.25), at, 0.62, 0, 0.32, human=0.002)
            pluck(m, marimba, n('A2') if low < 45 else low, at, 0.40, 0, 0.25, 0.1, 0.002)
        for i in range(6):                                            # les machines à écrire
            if (b * 6 + i) % 4 != 3 and b % 8 < 6:
                pluck(m, xylophone, n('E6') + (i * 5) % 3, at + i * beat / 2, 0.055, 0.6, 0.2, 0.05, 0.004)
        if b % 16 == 14:
            bell(m, n('E6'), at, 0.16, 0.6)                            # retour du chariot
        if 32 <= b < 48 or b >= 64:
            m.add(full.note(low + 12, bar, attack=0.05, release=0.3), at, 0.16, 0, 0.5, human=0)
            m.add(timpani.note(drum(low), 0.6, attack=0.001, release=0.4), at, 0.34, -0.1, 0.4, human=0.003)
            pulse(m, violin_spic, [t[i % 3] + 12 for i in (0, 1, 2, 1, 2, 1)], at, beat / 2, 0.22, -0.45, 0.3, 0.12, (1, .6, .6))
    theme = 'E5:2 D#5:1 E5:2 C5:1 B4:3 G#4:3 A4:1 B4:1 C5:1 E5:2 A4:1 F5:3 D5:3 E5:2 D#5:1 E5:2 C5:1 B4:2 D5:1 G#4:3 A4:1 C5:1 F5:1 E5:1 D5:1 B4:1 A4:5 -:1'
    line(m, bassoon, up(theme, -24), 0, beat, 0.52, 0.2, 0.35, attack=0.02, legato=0.03)
    short(m, clarinet_like, theme, 0, beat, 0.24, -0.15, 0.35, 0.2)
    line(m, trumpet, 'G5:3 E5:2 C5:1 D5:3 G4:3 E5:2 F5:1 G5:2 E5:1 A5:3 F5:3 F5:2 E5:1 D5:2 F5:1 E5:3 C5:3 D#5:2 F#5:1 A5:2 F#5:1 G#5:3 E5:2 -:1', 16 * bar, beat, 0.44, 0.3, 0.42, attack=0.03, legato=0.03)
    line(m, trombone, 'C3:6 B2:6 C3:6 A2:6 F3:6 E3:6 F#3:6 E3:5 -:1', 16 * bar, beat, 0.44, 0.2, 0.42, attack=0.04)
    # Sous la valse, ceux du fond : le psaume, à l'orgue et aux cors
    line(m, horn, 'A3:6 Bb3:6 C4:6 C#4:6 D4:6 F4:6 E4:6 G#3:5 -:1', 32 * bar, beat, 0.58, 0.42, 0.5, attack=0.06)
    line(m, violins, 'C5:3 F5:3 D5:3 Bb4:3 A5:3 F5:3 G5:3 E5:3 F5:3 A5:3 Bb5:3 F5:3 E5:3 G#5:3 B5:5 -:1', 32 * bar, beat, 0.52, -0.38, 0.45, attack=0.05, legato=0.04)
    line(m, violins, theme, 48 * bar, beat, 0.50, -0.38, 0.42, attack=0.03, legato=0.03)
    line(m, trumpet, theme, 48 * bar, beat, 0.34, 0.3, 0.42, attack=0.02, legato=0.02)
    line(m, horn, 'A3:3 E3:3 B3:6 C4:3 A3:3 F3:6 A3:3 C4:3 B3:6 A3:3 G#3:3 A3:5 -:1', 48 * bar, beat, 0.44, 0.42, 0.45, attack=0.05)
    line(m, violins, 'A5:6 G5:6 F5:6 E5:6 D5:3 F5:3 A5:6 G#5:6 B5:5 -:1', 64 * bar, beat, 0.54, -0.38, 0.46, attack=0.05)
    line(m, horn, 'C4:3 F4:3 E4:3 G4:3 A4:3 F4:3 E4:3 C4:3 D4:3 F4:3 C4:3 F4:3 E4:6 E4:5 -:1', 64 * bar, beat, 0.56, 0.42, 0.48, attack=0.05, legato=0.05)
    line(m, trumpet, 'F5:3 C5:3 E5:6 D5:3 A4:3 C5:6 Bb4:3 D5:3 F5:6 E5:3 D5:3 G#5:5 -:1', 64 * bar, beat, 0.42, 0.3, 0.45, attack=0.03, legato=0.04)
    roll(m, 44 * bar, 4 * bar, 0.8, drum=1)
    roll(m, 76 * bar, 3.8 * bar, 0.85, drum=2)
    return m.render(hall(2.4, bright=6000), loop=True, wet=0.85)


clarinet_like = I(ROOT, 'ClarinetStac.sfz', sustain=False, high=7000)


def boss_clocher():
    """La Colère d'Aube : la berceuse, criée. Elle tape la cloche, elle tape la cloche, elle tape la cloche."""
    beat = 0.4                                                        # cinq temps par coup de cloche : 2 s
    bar = 5 * beat
    bars = 48
    m = Mix(bars * bar, tail=6)
    comp = {'Am': ('A1', 'A3 C4 E4'), 'F': ('F1', 'A3 C4 F4'), 'C': ('C2', 'G3 C4 E4'), 'G': ('G1', 'G3 B3 D4'), 'Dm': ('D2', 'A3 D4 F4'), 'E': ('E2', 'G#3 B3 E4'), 'Bb': ('Bb1', 'Bb3 D4 F4')}
    plan = 'Am Am Am Am F G Am Am Dm Dm F E Am G F C Dm Am E E Am F C G Dm Am Bb E Am Am F F C C G G Dm F Am C Dm F E E Am F Bb E'.split()
    for b, k in enumerate(plan):
        at, (root, tops) = b * bar, comp[k]
        low, t = low_of(root), chord(tops)
        torn = 28 <= b < 36                                           # elle reprend son souffle
        m.add(tubular.note(n('A4') if b % 2 == 0 else n('E4'), 3, attack=0.001, release=1.6), at, 0.46, 0, 0.6, human=0)
        m.add(timpani.note(drum(low), 1.2, attack=0.001, release=0.7), at, 0.60, 0, 0.42, human=0.002)
        if torn:
            tremble(m, t, at, bar + 0.1, 0.17, 0.6, 0.3)
            pad(m, [low, low + 12], at, bar + 0.2, 0.34, swell=0.2, wet=0.5)
            continue
        for i, x in enumerate((0, 0, 12, 0, 7, 0, 12, 0, 10 if k in ('Am', 'Dm', 'G') else 7, 7)):
            g = 1.0 if i in (0, 4, 8) else 0.55
            m.add(bass_spic.note(low + x if low + x < 52 else low, 0.18, attack=0.002, release=0.1), at + i * beat / 2, 0.58 * g, 0.12, 0.23, human=0.003)
            m.add(cello_spic.note(low + 12 + x, 0.18, attack=0.002, release=0.1), at + i * beat / 2, 0.50 * g, 0.35, 0.26, human=0.003)
        if b >= 4:
            pulse(m, violin_spic, [(t[j] if b < 20 else t[j] + 12) for j in ((0, 1, 2, 1, 2) * 4)], at, beat / 4, 0.22, -0.42, 0.3, 0.08, (1, .5, .55, .5, .75))
        for i, g in ((2, .5), (3, .7)) if b % 4 != 3 else ((1, .5), (2, .7), (3, .8), (4, 1), (4.5, .9)):
            m.add(timpani.note(drum(low), 0.6, attack=0.001, release=0.35), at + i * beat, 0.44 * g, -0.1, 0.38, human=0.003)
        if b >= 36:
            for x in t:
                m.add(full.note(x, bar - 0.05, attack=0.05, release=0.3), at, 0.10, 0.1, 0.55, human=0)
            m.add(tuba.note(low + 12 if low < 38 else low, bar - 0.1, attack=0.04, release=0.3), at, 0.34, 0.15, 0.42)
    cry = 'A4:1.5 A4:1 A4:1 B4:1.5 C5:2.5 B4:2.5 A4:1.5 C5:1 B4:1 B4:1.5 A4:5 '
    line(m, violins, cry, 4 * bar, beat, 0.58, -0.38, 0.44, attack=0.02, legato=0.03)
    line(m, trumpet, cry, 4 * bar, beat, 0.40, 0.3, 0.44, attack=0.02, legato=0.03)
    line(m, horn, 'D4:5 F4:2.5 E4:2.5 A4:5 G#4:5 A4:2.5 E4:2.5 G4:5 F4:5 E4:2.5 G4:2.5 F4:5 E4:5 E4:5 G#4:4 -:1', 8 * bar, beat, 0.58, 0.42, 0.5, attack=0.04, legato=0.05)
    line(m, violins, 'F5:3 E5:1 D5:1 A5:5 C6:3 A5:1 F5:1 G#5:5 A5:2.5 E5:2.5 D5:2.5 G5:2.5 F5:5 E5:5 F5:2.5 A5:2.5 C6:2.5 A5:2.5 B5:5 G#5:4 -:1', 8 * bar, beat, 0.52, -0.38, 0.46, attack=0.03, legato=0.04)
    line(m, trumpet, 'C5:1.5 C5:1 C5:1 D5:1.5 E5:2.5 D5:2.5 C5:1.5 E5:1 D5:1 D5:1.5 C5:5 F5:2.5 D5:2.5 E5:2.5 C5:2.5 D5:2.5 F5:2.5 E5:4 -:1', 20 * bar, beat, 0.50, 0.3, 0.45, attack=0.02, legato=0.03)
    line(m, trombone, 'A3:5 F3:5 C4:5 B3:5 A3:5 C4:5 Bb3:5 G#3:4 -:1', 20 * bar, beat, 0.50, 0.2, 0.44, attack=0.04)
    line(m, solo, 'A4:2.5 A4:2.5 A4:2.5 B4:2.5 C5:5 B4:5 E5:5 D5:2.5 C5:2.5 B4:5 D5:4 -:1', 28 * bar, beat, 0.52, -0.15, 0.6, attack=0.06)      # la petite, dessous
    line(m, violins, 'D5:1 F5:1 A5:1.5 F5:1.5 A5:2.5 C6:2.5 E5:1 A5:1 C6:3 G5:2.5 E5:2.5 F5:1 A5:1 D6:3 C6:2.5 A5:2.5 B5:5 G#5:5 C6:2.5 A5:2.5 A5:2.5 F5:2.5 D6:2.5 Bb5:2.5 B5:4 -:1', 36 * bar, beat, 0.56, -0.38, 0.46, attack=0.03, legato=0.03)
    line(m, horn, 'F4:5 A4:5 E4:5 G4:5 F4:5 A4:5 G#4:5 B4:5 A4:5 F4:5 F4:5 E4:4 -:1', 36 * bar, beat, 0.58, 0.42, 0.5, attack=0.05)
    roll(m, 26 * bar, 2 * bar, 0.8, drum=1)
    roll(m, 34 * bar, 2 * bar, 0.9, drum=2)
    roll(m, 46 * bar, 1.9 * bar, 0.9, drum=1)
    for b, g in ((0, .5), (20, .6), (36, .8)):
        gong(m, 'gong_hit_mp.wav', b * bar, g, 0.6)
    return m.render(hall(4.2, bright=6200), loop=True, wet=0.92)


def boss_mure():
    """Le Grisou : un gaz ne joue pas de notes. Il attend, il chuchote, et tout part d'un coup."""
    beat = 60 / 144
    bar = 4 * beat
    bars = 40
    m = Mix(bars * bar, tail=6)
    comp = {'Em': ('E2', 'G3 B3 E4'), 'F': ('F2', 'A3 C4 F4'), 'Bb': ('Bb1', 'Bb3 D4 F4'), 'Am': ('A1', 'A3 C4 E4'), 'C': ('C2', 'G3 C4 E4'), 'E': ('E2', 'G#3 B3 D4'), 'Dm': ('D2', 'A3 D4 F4')}
    plan = 'Em Em Em F Em Em F E Em Em Am Am F F E E Bb Bb Am Am F F E E Em Em Em F Em Em C Dm F F Am Am Bb Bb E E'.split()
    for b, k in enumerate(plan):
        at, (root, tops) = b * bar, comp[k]
        low, t = low_of(root), chord(tops)
        still = b < 4 or 24 <= b < 28                                 # le gaz s'accumule : plus un bruit, sauf l'oiseau
        for i, x in enumerate((0, 1, 0, 1, 0, 1, 0, 1)):               # un demi-ton qui rampe
            m.add(bass_spic.note(low + x * (k in ('Em', 'E')), 0.2, attack=0.002, release=0.12), at + i * beat / 2, (0.30 if still else 0.60) * (1 if i in (0, 3, 6) else 0.55), 0.12, 0.25, human=0.003)
        if still:
            tremble(m, [low + 24, low + 25], at, bar + 0.1, 0.12 + 0.02 * (b % 4), 0.6, 0.3)
            if b % 2 == 0:
                for j, x in enumerate(('E6', 'G6', 'F6')):
                    m.add(piccolo_short.note(n(x), 0.12, attack=0.004, release=0.08), at + 2 * beat + j * 0.15, 0.17, 0.5, 0.6, human=0.006)
            continue
        if b % 4 == 0:                                                 # coup de poussier
            for x in (low, low + 7, low + 12, low + 13):
                m.add(trombone_short.note(x + 12 if x < 40 else x, 0.5, attack=0.002, release=0.3), at, 0.42, 0.2, 0.45, human=0.004)
            m.add(timpani.note(drum(low), 1.6, attack=0.001, release=1), at, 0.72, 0, 0.45, human=0.002)
        pulse(m, cello_spic, [low + 12 + x for x in (0, 0, 7, 0, 12, 0, 7, 1 if k in ('Em', 'E') else 7)], at, beat / 2, 0.48, 0.35, 0.27, 0.2, (1, .55, .7, .9))
        pulse(m, viola_spic if b < 16 else violin_spic, [t[i] + (0 if b < 16 else 12) for i in (0, 1, 2, 1, 2, 1, 0, 1) * 2], at, beat / 4, 0.24, -0.38, 0.3, 0.1, (1, .5, .55, .85, .5, .55, .85, .5))
        for i, g in ((1.5, .55), (3, .75)) if b % 4 != 3 else ((1, .5), (1.5, .6), (2, .7), (2.5, .8), (3, .9), (3.5, 1)):
            m.add(timpani.note(drum(low), 0.6, attack=0.001, release=0.4), at + i * beat, 0.46 * g, -0.1, 0.4, human=0.003)
        if b >= 28:
            m.add(tuba.note(low + 12 if low < 38 else low, bar - 0.1, attack=0.04, release=0.3), at, 0.34, 0.15, 0.42)
            m.add(full.note(low + 12, bar - 0.05, attack=0.06, release=0.3), at, 0.16, 0, 0.55, human=0)
    line(m, horn, 'E4:1.5 F4:1.5 E4:1 B3:3 -:1 C4:1.5 F4:1.5 C4:1 B3:3 G#3:1 E4:3 F4:1 G4:3 E4:1 A4:4 C4:3 -:1', 4 * bar, beat, 0.58, 0.42, 0.5, attack=0.03, legato=0.05)
    line(m, violins, 'B4:1.5 C5:1.5 B4:1 G4:3 E5:1 C5:1.5 E5:1.5 A5:1 G5:2 E5:2 F5:3 E5:1 C5:3 A4:1 B4:4 D5:3 -:1', 8 * bar, beat, 0.52, -0.38, 0.45, attack=0.03, legato=0.04)
    line(m, trumpet, 'D5:1.5 F5:1.5 Bb5:1 Bb5:2 F5:2 E5:1.5 C5:1.5 E5:1 A5:4 C5:1.5 F5:1.5 A5:1 G5:2 F5:2 E5:3 F5:1 G#5:3 -:1', 16 * bar, beat, 0.50, 0.3, 0.45, attack=0.02, legato=0.03)
    line(m, trombone, 'Bb2:4 D3:4 C3:4 E3:4 F3:4 C3:4 E3:4 G#2:3 -:1', 16 * bar, beat, 0.46, 0.2, 0.42, attack=0.04)
    # Le psaume, cuivres contre feu
    line(m, trumpet, 'B4:4 E4:2 B4:2 C5:2 B4:1 A4:1 G4:2 A4:2 F5:2 E5:2 D5:2 C5:2 E5:4 C5:4 D5:3 F5:1 Bb5:4 G#5:4 B5:3 -:1', 28 * bar, beat, 0.48, 0.3, 0.46, attack=0.03, legato=0.04)
    line(m, horn, 'E4:4 G4:4 C4:4 F4:4 A4:4 F4:4 E4:4 C4:4 D4:4 F4:4 E4:4 G#4:3 -:1', 28 * bar, beat, 0.56, 0.42, 0.5, attack=0.05)
    line(m, violins, 'G5:3 F5:1 E5:4 G5:3 C6:1 A5:4 C6:3 A5:1 F5:4 E5:2 A5:2 C6:4 D6:3 Bb5:1 F5:4 G#5:2 B5:2 D6:3 -:1', 28 * bar, beat, 0.52, -0.38, 0.46, attack=0.03, legato=0.04)
    roll(m, 2 * bar, 2 * bar, 0.5, drum=2)
    roll(m, 22 * bar, 2 * bar, 0.7, drum=1)
    roll(m, 26 * bar, 1.95 * bar, 0.95, drum=1)
    roll(m, 38 * bar, 1.9 * bar, 0.9, drum=2)
    gong(m, 'gong_hit_mp.wav', 4 * bar, 0.5, 0.6)
    gong(m, 'gong_hit_mf.wav', 28 * bar, 0.8, 0.6)
    return m.render(hall(3.0, bright=5600), loop=True, wet=0.9)


def boss_envers():
    """Les Deux Mains : un canon en miroir. La main droite monte, la gauche descend, et chacune finit la phrase de l'autre."""
    beat = 60 / 138
    bar = 4 * beat
    bars = 40
    m = Mix(bars * bar, tail=5)
    comp = {'Cm': ('C2', 'G3 C4 Eb4'), 'Ab': ('Ab1', 'Ab3 C4 Eb4'), 'Fm': ('F2', 'Ab3 C4 F4'), 'G': ('G1', 'G3 B3 D4'), 'Eb': ('Eb2', 'G3 Bb3 Eb4'), 'Bb': ('Bb1', 'F3 Bb3 D4'), 'Db': ('Db2', 'Ab3 Db4 F4')}
    plan = 'Cm Cm Cm Cm Ab Ab Fm G Cm Eb Ab Bb Fm Cm Db G Eb Eb Bb Bb Cm Cm Fm G Cm Cm Fm Fm Db Db G G Cm Ab Eb Bb Fm Db G G'.split()
    pivot = n('Eb4') + n('D4')

    def mirror(k):
        return pivot - k
    for b, k in enumerate(plan):
        at, (root, tops) = b * bar, comp[k]
        low, t = low_of(root), chord(tops)
        hush = 24 <= b < 28
        # deux pianos face à face : la même figure, une fois à l'endroit, une fois retournée
        figure = [t[0], t[1], t[2], t[1] + 12, t[2], t[1], t[0], t[1]]
        for i, x in enumerate(figure):
            if b % 2 == 0 or b >= 8:
                m.add(piano.note(x + 12, 0.3, attack=0.002, release=0.2), at + i * beat / 2, 0.24 if i % 4 == 0 else 0.15, 0.6, 0.35, human=0.004)
            if b % 2 == 1 or b >= 8:
                m.add(piano.note(low + 12 + ((t[2] + 12 - x) % 24), 0.3, attack=0.002, release=0.2), at + i * beat / 2, 0.26 if i % 4 == 0 else 0.16, -0.6, 0.35, human=0.004)
        if hush:
            pad(m, [low + 12, *t], at, bar + 0.2, 0.26, swell=0.4, wet=0.6)
            continue
        for i, g in ((0, 1), (1.5, .6), (2, .8), (3.5, .7)):
            m.add(bass_spic.note(low, 0.26, attack=0.002, release=0.15), at + i * beat, 0.66 * g, 0.12, 0.24, human=0.003)
            m.add(cello_spic.note(low + 12, 0.26, attack=0.002, release=0.15), at + i * beat, 0.52 * g, 0.35, 0.27, human=0.003)
            m.add(timpani.note(drum(low), 0.7, attack=0.001, release=0.45), at + i * beat, 0.46 * g, -0.1, 0.4, human=0.003)
        if b >= 8:
            pulse(m, viola_spic, [t[i] for i in (0, 1, 2, 1) * 4], at, beat / 4, 0.20, 0.3 if b % 2 else -0.3, 0.3, 0.1, (1, .5, .6, .5))
        if b >= 28:
            pulse(m, violin_spic, [t[i] + 12 for i in (2, 1, 0, 1) * 4], at, beat / 4, 0.18, -0.45 if b % 2 else 0.45, 0.3, 0.09, (1, .5, .6, .5))
            m.add(full.note(low + 12, bar - 0.05, attack=0.05, release=0.3), at, 0.15, 0, 0.55, human=0)
        if b % 2 == 1:                                                  # clap : les deux mains se rejoignent
            pluck(m, marimba, low + 24, at + 3 * beat, 0.34, 0.0, 0.3, 0.12, 0.002)
            m.add(trumpet_short.note(t[2] + 12, 0.16, attack=0.002, release=0.1), at + 3 * beat, 0.22, 0.4, 0.4, human=0.003)
            m.add(trombone_short.note(t[0], 0.16, attack=0.002, release=0.1), at + 3 * beat, 0.30, -0.4, 0.4, human=0.003)
    right = 'C5:1.5 Eb5:1.5 G5:1 F5:3 Eb5:1 D5:1.5 F5:1.5 Ab5:1 G5:3 -:1'
    left = ' '.join(t if t[0] == '-' else f'{NOTES[(n("C5") + n("G4") - n(t.split(":")[0])) % 12]}{(n("C5") + n("G4") - n(t.split(":")[0])) // 12 - 1}:{t.split(":")[1]}' for t in 'C5:1.5 Eb5:1.5 G5:1 F5:3 Eb5:1 D5:1.5 F5:1.5 G5:1 G5:3 -:1'.split())
    line(m, violins, right, 4 * bar, beat, 0.50, 0.5, 0.45, attack=0.03, legato=0.04)
    line(m, cello, left, 4 * bar + 2 * beat, beat, 0.52, -0.5, 0.45, attack=0.03, legato=0.04)
    line(m, horn, 'Eb4:4 G4:3 F4:1 Eb4:4 D4:4 C4:3 Eb4:1 G4:4 F4:2 Ab4:2 G4:3 -:1', 8 * bar, beat, 0.58, 0.42, 0.5, attack=0.04, legato=0.05)
    line(m, violins, 'G5:3 Bb5:1 Eb5:4 F5:3 D5:1 Bb4:4 C5:3 Eb5:1 G5:4 Ab5:2 F5:2 D5:4', 16 * bar, beat, 0.52, 0.45, 0.45, attack=0.03, legato=0.04)
    line(m, trombone, 'Eb3:3 C3:1 G3:4 F3:3 Ab3:1 C4:4 Bb3:3 G3:1 Eb3:4 C3:2 F3:2 G3:4', 16 * bar + 2 * beat, beat, 0.50, -0.45, 0.42, attack=0.03, legato=0.04)
    line(m, solo, 'G4:2 Eb4:2 C5:4 Ab4:2 F4:2 C5:3 -:1', 24 * bar, beat, 0.46, 0.35, 0.6, attack=0.08)
    line(m, viola, 'C4:2 Eb4:2 G3:4 C4:2 Eb4:2 Ab3:3 -:1', 24 * bar + 2 * beat, beat, 0.46, -0.35, 0.6, attack=0.08)
    line(m, trumpet, 'F5:3 Db5:1 Ab5:4 G5:2 D5:2 B4:3 -:1 C5:1.5 Eb5:1.5 G5:1 C6:2 Ab5:2 G5:3 Eb5:1 F5:4 Ab5:2 F5:2 Db5:2 F5:2 G5:4 B5:3 -:1', 28 * bar, beat, 0.46, 0.4, 0.46, attack=0.02, legato=0.03)
    line(m, horn, 'Ab4:4 F4:4 G4:4 D4:4 C4:4 Eb4:4 G4:4 F4:4 C4:4 Db4:4 D4:4 G4:3 -:1', 28 * bar, beat, 0.56, -0.4, 0.5, attack=0.05)
    line(m, violins, 'Db5:2 F5:2 Ab5:4 B5:2 G5:2 D5:4 Eb5:3 G5:1 Ab5:4 Bb5:3 G5:1 D5:4 C5:2 F5:2 Ab5:2 Db6:2 D6:4 B5:3 -:1', 28 * bar, beat, 0.52, 0.0, 0.46, attack=0.03, legato=0.04)
    roll(m, 14 * bar, 2 * bar, 0.7, drum=1)
    roll(m, 26.5 * bar, 1.45 * bar, 0.8, drum=2)
    roll(m, 38 * bar, 1.9 * bar, 0.85, drum=1)
    for b, g in ((0, .45), (8, .4), (28, .7)):
        gong(m, 'gong_hit_mp.wav', b * bar, g, 0.6)
    return m.render(hall(3.4, bright=5800), loop=True, wet=0.9)


# --- Le Grand Silence, en trois paliers ---------------------------------------------------------

def boss_silence_1():
    """Il n'est pas méchant. Il est vide. Un pas, un pas, un pas ; et le psaume, tout en bas."""
    beat = 60 / 84
    bar = 4 * beat
    bars = 28
    m = Mix(bars * bar, tail=7)
    comp = {'Dm': ('D2', 'A3 D4 F4'), 'Bb': ('Bb1', 'Bb3 D4 F4'), 'Gm': ('G1', 'G3 Bb3 D4'), 'A': ('A1', 'A3 C#4 E4'), 'Eb': ('Eb2', 'G3 Bb3 Eb4'), 'C': ('C2', 'G3 C4 E4'), 'F': ('F2', 'A3 C4 F4')}
    plan = 'Dm Dm Dm Dm Dm Bb F Gm Dm Dm Gm F Gm Eb A A Dm F C Gm Bb Eb A A Gm Bb Eb A'.split()
    for b, k in enumerate(plan):
        at, (root, tops) = b * bar, comp[k]
        low, t = low_of(root), chord(tops)
        for i, g in ((0, 1), (2, .7)) if b % 4 != 3 else ((0, 1), (2, .7), (3, .5), (3.5, .7)):
            m.add(timpani.note(drum(low), 2, attack=0.001, release=1.2), at + i * beat, 0.70 * g, 0, 0.5, human=0.003)
            m.add(bass_spic.note(low, 0.5, attack=0.002, release=0.3), at + i * beat, 0.72 * g, 0.12, 0.35, human=0.003)
            m.add(tuba_short.note(low + 12 if low < 34 else low, 0.5, attack=0.004, release=0.3), at + i * beat, 0.44 * g, 0.2, 0.45, human=0.004)
        m.add(full.note(low + 12, bar, attack=0.4, release=0.8), at, 0.20, 0, 0.6, human=0)
        tremble(m, t, at, bar + 0.1, 0.11 + 0.002 * b, 0.6, 0.5)
        if b >= 8:
            pulse(m, cello_spic, [low + 12 + x for x in (0, 7, 12, 7, 0, 7, 12, 7)], at, beat / 2, 0.38, 0.35, 0.32, 0.25, (1, .6, .75, .6))
        if b >= 16:
            pulse(m, viola_spic, [t[i] for i in (0, 1, 2, 1) * 4], at, beat / 4, 0.22, -0.3, 0.34, 0.14, (1, .5, .65, .5))
    # Le choral, en ré, aux trombones : B-E-B-C-B devient A-D-A-Bb-A
    k = -2
    line(m, trombone, up('B3:4 E3:4 B3:4 C4:4', k), 4 * bar, beat, 0.52, 0.2, 0.5, attack=0.06)
    line(m, horn, up('B3:4 E3:2 B3:2 C4:2 B3:1 A3:1 G3:2 A3:2', k), 8 * bar, beat, 0.62, 0.42, 0.55, attack=0.06, legato=0.08)
    line(m, horn, 'Bb3:3 G3:1 Bb3:4 A3:4 C#4:3 -:1', 12 * bar, beat, 0.58, 0.42, 0.55, attack=0.06)
    line(m, violins, 'D5:3 F5:1 A5:4 C5:3 E5:1 G5:4 Bb4:3 D5:1 G5:2 Eb5:2 C#5:4 E5:4', 16 * bar, beat, 0.46, -0.38, 0.55, attack=0.1)
    line(m, trumpet, 'A4:4 C5:4 G4:4 Bb4:4 D5:4 Eb5:4 E5:4 C#5:4', 16 * bar, beat, 0.34, 0.3, 0.5, attack=0.06)
    line(m, trombone, 'G3:4 F3:4 Eb3:4 E3:4', 24 * bar, beat, 0.52, 0.2, 0.5, attack=0.06)
    line(m, horn, 'D4:4 F4:4 G4:4 A4:3 -:1', 24 * bar, beat, 0.60, 0.42, 0.55, attack=0.06)
    line(m, violins, 'Bb5:4 D6:4 Bb5:4 C#6:3 -:1', 24 * bar, beat, 0.46, -0.38, 0.55, attack=0.1)
    roll(m, 14 * bar, 2 * bar, 0.8, drum=1)
    roll(m, 26 * bar, 1.95 * bar, 0.9, drum=1)
    for b, g in ((0, .9), (8, .6), (16, .7), (24, .7)):
        gong(m, 'gong_hit_mf.wav' if b == 0 else 'gong_hit_mp.wav', b * bar, g, 0.65)
    return m.render(hall(5.2, bright=4600), loop=True, wet=1.0)


def boss_silence_2():
    """Il se souvient de ceux qu'il a pris, et il les appelle. Les thèmes des autres gardiens passent, un par un, dans sa course."""
    beat = 60 / 156
    bar = 4 * beat
    bars = 48
    m = Mix(bars * bar, tail=6)
    comp = {'Dm': ('D2', 'A3 D4 F4'), 'Bb': ('Bb1', 'Bb3 D4 F4'), 'Gm': ('G1', 'G3 Bb3 D4'), 'A': ('A1', 'A3 C#4 E4'), 'Eb': ('Eb2', 'G3 Bb3 Eb4'), 'C': ('C2', 'G3 C4 E4'), 'F': ('F2', 'A3 C4 F4'), 'Am': ('A1', 'A3 C4 E4'), 'E': ('E2', 'G#3 B3 E4')}
    plan = 'Dm Dm Dm Dm Bb Bb C C Dm Dm Gm Gm Eb Eb A A Dm C Bb F Gm Dm Eb A Am F C E Am F E E Dm Bb Gm A Dm F Eb A Bb C Dm F Gm Eb A A'.split()
    for b, k in enumerate(plan):
        at, (root, tops) = b * bar, comp[k]
        low, t = low_of(root), chord(tops)
        for i, x in enumerate((0, 0, 0, 12, 0, 0, 7, 0)):
            g = 1.0 if i in (0, 3, 6) else 0.6
            m.add(bass_spic.note(low + x if low + x < 52 else low, 0.2, attack=0.002, release=0.12), at + i * beat / 2, 0.62 * g, 0.12, 0.23, human=0.003)
            m.add(cello_spic.note(low + 12 + x, 0.2, attack=0.002, release=0.12), at + i * beat / 2, 0.52 * g, 0.35, 0.26, human=0.003)
        pulse(m, violin_spic if b >= 8 else viola_spic, [t[i] + (12 if b >= 8 else 0) for i in (0, 2, 1, 2, 0, 1, 2, 1) * 2], at, beat / 4, 0.24, -0.38, 0.3, 0.09, (1, .5, .6, .5))
        for i, g in ((0, 1), (1.5, .6), (3, .8)) if b % 4 != 3 else ((0, 1), (1, .6), (1.5, .6), (2, .9), (3, .8), (3.5, .9)):
            m.add(timpani.note(drum(low), 0.8, attack=0.001, release=0.5), at + i * beat, 0.52 * g, -0.1, 0.4, human=0.003)
        if b >= 16:
            m.add(tuba.note(low + 12 if low < 38 else low, bar - 0.1, attack=0.04, release=0.25), at, 0.32, 0.15, 0.4)
        if b >= 32:
            for x in (low + 12, *t):
                m.add(full.note(x, bar - 0.05, attack=0.05, release=0.3), at, 0.095, 0.1, 0.58, human=0)
    # Le Gardien Sans Visage, la Reine, le Chevalier : le thème d'Eon, tel qu'eux l'ont entendu
    line(m, horn, 'Bb3:3 D4:1 F4:2.5 E4:.5 D4:1 C4:3 G3:1 E4:3 G4:1', 4 * bar, beat, 0.60, 0.42, 0.48, attack=0.03, legato=0.05)
    # La Colère d'Aube
    line(m, violins, 'D5:1.5 D5:1 D5:1.5 E5:1 F5:3 E5:2 D5:2 G5:1 F5:1 Bb5:2 A5:3 G5:1 Eb5:3 Bb4:1 C#5:4 E5:3 -:1', 8 * bar, beat, 0.52, -0.38, 0.45, attack=0.02, legato=0.03)
    # Le Terril et le Porion, en rang
    line(m, trombone, 'D3:3 A2:1 E3:4 F3:3 D3:1 C3:4 G2:3 Bb2:1 D3:4 Eb3:3 G3:1 A3:4', 16 * bar, beat, 0.56, 0.2, 0.44, attack=0.03, legato=0.04)
    line(m, horn, 'F4:4 G4:4 D4:4 A4:4 Bb4:4 A4:4 G4:4 E4:3 -:1', 16 * bar, beat, 0.56, 0.42, 0.5, attack=0.05)
    line(m, trumpet, 'A4:2 D5:2 G5:3 E5:1 D5:2 F5:2 C5:4 D5:2 Bb4:2 A4:3 F5:1 Eb5:2 G5:2 E5:3 -:1', 16 * bar, beat, 0.46, 0.3, 0.46, attack=0.02, legato=0.03)
    # Une fenêtre s'ouvre : la berceuse, en la mineur, aux cors
    line(m, horn, 'A4:1 A4:1 A4:1 B4:1 C5:2 A4:2 G4:1 C5:1 E5:1 D5:1 B4:4 A4:1 A4:1 A4:1 C5:1 F5:2 C5:2 B4:4 G#4:3 -:1', 24 * bar, beat, 0.56, 0.42, 0.52, attack=0.03, legato=0.04)
    line(m, violins, 'E5:4 A5:4 G5:4 B5:4 C6:4 A5:4 G#5:4 B5:3 -:1', 24 * bar, beat, 0.46, -0.38, 0.5, attack=0.06)
    # Il la referme
    line(m, trumpet, 'D5:1 F5:1 A5:2 D5:2 F5:2 Bb4:1 D5:1 G5:2 A5:1 E5:1 C#5:2 D5:1 F5:1 A5:2 C6:2 A5:2 G5:2 Bb5:2 A5:3 -:1', 32 * bar, beat, 0.48, 0.3, 0.46, attack=0.02, legato=0.03)
    line(m, trombone, 'D3:4 Bb3:4 G3:4 A3:4 F3:4 C4:4 Bb3:4 A3:4 Bb3:4 C4:4 D4:4 C4:4 Bb3:4 G3:4 A3:4 C#4:3 -:1', 32 * bar, beat, 0.52, 0.2, 0.44, attack=0.04)
    line(m, violins, 'F5:4 D6:4 Bb5:4 C#6:4 D6:4 A5:4 G5:4 E5:4 D6:3 F6:1 E6:4 F6:3 D6:1 C6:4 D6:2 Bb5:2 G5:4 A5:4 C#6:3 -:1', 32 * bar, beat, 0.52, -0.38, 0.46, attack=0.03, legato=0.04)
    line(m, horn, 'F4:3 G4:1 A4:4 G4:3 E4:1 F4:4 D4:4 G4:4 E4:4 A4:3 -:1', 40 * bar, beat, 0.58, 0.42, 0.5, attack=0.04)
    roll(m, 14 * bar, 2 * bar, 0.75, drum=1)
    roll(m, 30 * bar, 2 * bar, 0.85, drum=2)
    roll(m, 46 * bar, 1.95 * bar, 0.9, drum=1)
    for b, g in ((0, .7), (16, .5), (32, .7)):
        gong(m, 'gong_hit_mp.wav', b * bar, g, 0.6)
    return m.render(hall(3.8, bright=5600), loop=True, wet=0.92)


def boss_silence_3():
    """La chanson entière. En bas ils posent la question, en haut on leur répond, et cette fois les deux s'entendent."""
    beat = 60 / 138
    part = 16 * beat
    m = Mix(6 * part, tail=7)
    keys = [('1', 0), ('2', 0), ('3', 0), ('1', 2), ('2', 2), ('3', 2)]
    for p, (name, k) in enumerate(keys):
        tops = ACCORDS[name].split('|')
        for i, h in enumerate(tops):
            at, notes = p * part + i * 2 * beat, [x + k for x in chord(h)]
            low = notes[0] - 12 if notes[0] >= 40 else notes[0]
            t = [x if x >= 55 else x + 12 for x in notes]
            for j, x in enumerate((0, 0, 12, 0)):
                m.add(bass_spic.note(max(28, low + x), 0.2, attack=0.002, release=0.12), at + j * beat / 2, 0.56 if j == 0 else 0.34, 0.12, 0.23, human=0.003)
                m.add(cello_spic.note(low + 12 + x, 0.2, attack=0.002, release=0.12), at + j * beat / 2, 0.46 if j == 0 else 0.28, 0.35, 0.26, human=0.003)
            pulse(m, violin_spic, [t[j % 3] + 12 for j in (0, 1, 2, 1, 0, 2, 1, 2)], at, beat / 4, 0.17, -0.45, 0.32, 0.09, (1, .5, .6, .5))
            arpeggio(m, [notes[0], notes[1], notes[2], notes[1] + 12], at, beat / 2, 0.22, 0.3)
            for j, g in ((0, 1), (1.5, .55)) if i % 4 != 3 else ((0, 1), (.5, .5), (1, .7), (1.5, .9)):
                m.add(timpani.note(drum(low), 0.9, attack=0.001, release=0.6), at + j * beat, 0.50 * g, -0.1, 0.42, human=0.003)
            pad(m, notes, at, 2 * beat + 0.15, 0.24, swell=0.12, wet=0.5)
            for x in (notes[0], notes[1], notes[2]):
                m.add(full.note(x, 2 * beat, attack=0.05, release=0.3), at, 0.10, 0, 0.6, human=0)
            m.add(tuba.note(low + 12 if low < 38 else low, 2 * beat - 0.05, attack=0.03, release=0.25), at, 0.26, 0.15, 0.4)
        tune, under = (LUNE, BASSE_1) if name == '1' else (LUNE, BASSE_2) if name == '2' else (LUNE_2, BASSE_3)
        at = p * part
        line(m, trumpet, up(tune, k), at, beat, 0.44, 0.3, 0.48, attack=0.02, legato=0.04)
        line(m, violins, up(tune, k + 12), at, beat, 0.40, -0.4, 0.5, attack=0.03, legato=0.04)
        line(m, horn, up(under, k), at, beat, 0.56, 0.45, 0.5, attack=0.04, legato=0.06)
        line(m, trombone, up(under, k - 12), at, beat, 0.52, 0.15, 0.45, attack=0.04, legato=0.06)
        if p >= 3:
            line(m, piano, up(tune, k + 12), at, beat, 0.30, -0.1, 0.5)
            m.add(tubular.note(n('D4') if p != 5 else n('A4'), 4, attack=0.001, release=2), at, 0.34, -0.3, 0.7)
    roll(m, 2.75 * part, part / 4, 0.7, drum=2)
    roll(m, 5.7 * part, 0.29 * part, 0.8, drum=1)
    gong(m, 'gong_hit_mf.wav', 0, 0.9, 0.6)
    gong(m, 'gong_hit_mp.wav', 3 * part, 0.8, 0.6)
    return m.render(hall(4.6, bright=6000), loop=True, wet=0.95)


def fin_entiere():
    """Le jour. Le choral seul ; puis une fenêtre qui s'ouvre et la berceuse répond ; puis tout le monde."""
    beat = 0.80
    m = Mix(118, tail=0)
    at = choral(m, (0,), 0.6, beat * 1.15, 0.30, voices=(None, None, cello, bass), wet=0.85, attack=0.6)
    at = choral(m, (1,), at, beat * 1.15, 0.36, voices=(violins, viola, cello, bass), wet=0.8, attack=0.4)
    line(m, piano, LUNE, at + 0.6, beat * 1.1, 0.46, 0.05, 0.7)                          # une seule main, un seul doigt
    at += 0.6 + 16 * beat * 1.1
    at = ensemble(m, at, beat, '1', [(solo, 0, 1.0, -0.2), (harp, 1, .5, 0.3)], [(cello, -1, .9, 0.3), (clarinet, 0, .4, 0.1)], 0.42, chords=0.20, bass_too=False)
    start = at
    at = ensemble(m, at, beat, '2', [(solo, 0, 1.0, -0.2), (flute, 1, .45, 0.35), (violins, 0, .6, -0.4)], [(horn, 0, .9, 0.45), (cello, -1, .9, 0.3)], 0.44, chords=0.30)
    at = ensemble(m, at, beat, '3', [(violins, 0, 1.0, -0.4), (oboe, 0, .5, 0.2)], [(horn, 0, .9, 0.45), (trombone, -1, .6, 0.15)], 0.44, chords=0.34)
    last = at
    at = ensemble(m, at, beat, '1', [(violins, 1, .9, -0.4), (trumpet, 0, .8, 0.3), (solo, 0, .8, -0.1), (piano, 1, .7, 0)], [(horn, 0, 1.2, 0.45), (trombone, -1, .9, 0.15), (cello, -1, .8, 0.3)], 0.46, chords=0.42)
    for p, name in enumerate('231'):
        for i, h in enumerate(ACCORDS[name].split('|')):
            x, notes = start + p * 16 * beat + i * 2 * beat, chord(h)
            arpeggio(m, [notes[0], notes[1], notes[2], notes[1] + 12], x, beat / 2, 0.22 + 0.04 * p, 0.2)
            m.add(organ.note(notes[0], 2 * beat, attack=0.2, release=0.8), x, 0.16 + 0.04 * p, 0, 0.6)
            if p:
                m.add(timpani.note(drum(notes[0] - 12), 1.8, attack=0.001, release=1), x, 0.26 + 0.1 * (p - 1), -0.1, 0.5)
            if p == 2:
                for y in notes:
                    m.add(full.note(y, 2 * beat, attack=0.1, release=0.6), x, 0.10, 0, 0.65, human=0)
    for i in range(14):                                                                     # quatorze coups de cloche, et pas treize
        m.add(tubular.note(n('C4') if i % 2 == 0 else n('G4'), 5, attack=0.001, release=3), last + i * 1.6 * beat, 0.20 + 0.008 * i, 0.4 * (-1) ** i, 0.85, human=0.002)
    pad(m, chord('C2 G2 E3 G3 C4 E4'), at, 9, 0.44, swell=0.4, wet=0.7)
    for i, k in enumerate(chord('C3 G3 C4 E4 G4 C5 E5 G5 C6')):
        m.add(harp.note(k, 5, attack=0.002, release=4), at + 0.09 * i, 0.30, -0.4 + 0.1 * i, 0.7)
    gong(m, 'gong_hit_p.wav', at, 0.7, 0.7)
    m.add(solo.note(n('E5'), 7, attack=0.4, release=3), at, 0.30, -0.2, 0.8)
    y = m.render(hall(5.8))
    end = int((at + 14) * SR)
    return fade_out(y[:end], 6)


SCORES = {'fosse': (fosse, True, -23), 'mer': (mer, True, -22.5), 'corons': (corons, True, -22.5), 'clocher': (clocher, True, -22), 'aube': (aube, True, -21.5), 'mure': (mure, True, -25),
          'envers': (envers, True, -22.5), 'remontee': (remontee, True, -20.5), 'boss-fosse': (boss_fosse, True, -18.5), 'boss-mer': (boss_mer, True, -18.5), 'boss-corons': (boss_corons, True, -18.5),
          'boss-clocher': (boss_clocher, True, -18.5), 'boss-mure': (boss_mure, True, -18.5), 'boss-envers': (boss_envers, True, -18.5), 'boss-silence-1': (boss_silence_1, True, -18.5),
          'boss-silence-2': (boss_silence_2, True, -18), 'boss-silence-3': (boss_silence_3, True, -17.5), 'fin-entiere': (fin_entiere, False, -19)}
if __name__ == '__main__':
    for piece in sys.argv[2:] or SCORES:
        score, loop, level = SCORES[piece]
        write(piece, master(score(), level), loop=loop)
