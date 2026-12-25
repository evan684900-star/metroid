"""Les bruitages des actes III et IV : la mine, les cloches, la neige, le gaz, et sept gardiens.

    python3 tools/audio/profondeurs.py CHEMIN/VSCO-2-CE-SFZ DOSSIER_DES_PRISES

Écrit profondeurs.mp3 (chargée quand la treizième heure est finie) et src/core/sounds-profondeurs.js.
"""
import os

import numpy as np

from compose import OUT, bass, bell, cello, chord, flute, glock, gong, harp, horn, n, oboe, organ, piano, roll, solo, trombone, viola, violins
from regions import bassoon, cello_pizz, cello_trem, clarinet, full, marimba, muted, trumpet, tuba, tubular, viola_trem, violin_trem
from sampler import SR, Mix, band
from atelier import NAVE, SOUNDS, cut, fades, index_file, level, mixed, onsets, pitch, sound, strike, take, tape

CANARY, ARTIE, TRILL, CROW, RAVEN = 672730, 85404, 85403, 741366, 716962
BIG_BELL, CAMPANA, SMALL_BELL = 120833, 321628, 378799
SNOW, STAMP, ROPE, WIRE, GAS, LEAK, PIPE = 255149, 470710, 664929, 861827, 406089, 615667, 164572
BOOM, IMPACT, BLAST, DIRT, DEBRIS, CRUMBLE = 762819, 814882, 456434, 467122, 569746, 348954
PICKHALL, STONEHIT, PICK, DOOR, WINCH, LIFT, WHISTLE = 269696, 431019, 233633, 586974, 669695, 516082, 466801
THUD, RUBBLE, MOAN, GHOST, SLAB, CREAK, FIRE, IGNITE, GROWL, GEARS, CLOTH, CHAIN, SWING = 646664, 884958, 581090, 329519, 844329, 377552, 836535, 687010, 476947, 581257, 330639, 55034, 840716
QUILL, PAGE, MATCH, STEAM, TICK, WHISPERS = 856167, 511402, 524306, 365071, 790019, 489897

ghost = band(take(WHISPERS), low=300, high=5200)
breath = band(take(341841, 0.6, 4.6), low=200, high=5000)
rewind = harp.note(n('D4'), 2.2, attack=0.001, release=0.3)[::-1][:int(1.6 * SR)]


def tone(inst, name, dur, gain=0.35, attack=0.01, release=0.4, semi=0):
    return level(inst.note(n(name) + semi, dur, attack=attack, release=release), gain)


def back(x, start=0.3, end=0.03):
    """Le même son, qui arrive au lieu de partir."""
    return fades(x[::-1], start, end)


def hush(a, b, semi=0, gain=0.4, start=0.3, end=0.5):
    return fades(pitch(level(breath[int(a * SR):int(b * SR)], gain), semi), start, end)


# --- Les pouvoirs ---------------------------------------------------------------------------
for semi in (0, 2):                                        # le Filin : l'anneau tinte, la corde se tend
    sound('filin', mixed(1.0, [(cut(PIPE, 0.0, 0.5, 400, 8000, 5 + semi, 0.001, 0.3), 0.05, 0.7), (cut(SWING, 0.08, 0.42, 200, 6000, 3, 0.02), 0, 0.6), (cut(ROPE, 1.65, 2.0, 200, 5000, 2, 0.01, 0.1), 0.08, 0.7), (tone(harp, 'A4', 0.4, 0.3, 0.001, 0.3, semi), 0.06, 0.4)], 0.3), 0.3)
for a in (0.55, 2.3, 3.2):
    sound('corde', mixed(0.9, [(cut(ROPE, a, a + 0.7, 150, 4500, -2, 0.05, 0.25), 0, 1)], 0.25), 0.16)
sound('plonge', mixed(1.4, [(cut(DIRT, 1.05, 1.75, 40, 4500, -2, 0.004, 0.4), 0, 1), (cut(DEBRIS, 0.0, 0.5, 200, 7000, -3, 0.01, 0.3), 0.05, 0.6)], 0.25), 0.38)
sound('jaillit', mixed(1.6, [(cut(DIRT, 1.75, 2.6, 60, 5500, 2, 0.004, 0.4), 0, 0.9), (cut(CRUMBLE, 0.08, 1.2, 200, 8000, -4, 0.004, 0.5), 0.02, 0.9), (cut(SWING, 0.05, 0.42, 120, 5000, -3, 0.02), 0, 0.5)], 0.25), 0.38)
m = Mix(3.2, tail=0)                                     # Autrefois : une horloge qui recule, et de la lumière par la fenêtre
m.add(fades(level(rewind, 0.4), 0.3), 0, 0.7, 0, 0.6, human=0)
for i, k in enumerate(chord('E5 C5 A4 E4')):
    m.add(harp.note(k, 2), 0.95 + i * 0.07, 0.36, 0.2 - 0.1 * i, 0.7, human=0)
for i in range(4):
    m.add(cut(TICK, 0.0 if i % 2 else 1.08, 0.2 if i % 2 else 1.28, 200, 8500, -i, 0.002, 0.08), 0.9 - 0.2 * i, 0.30, 0, 0.4, human=0)
m.add(tone(oboe, 'E4', 0.9, 0.25, 0.3, 0.8), 0.9, 0.5, 0, 0.8, human=0)
sound('autrefois', fades(m.render(NAVE), 0.004, 1.2), 0.38)
m = Mix(3.0, tail=0)                                     # l'Envers : ce qui montait redescend
m.add(back(level(tubular.note(n('C4'), 1.4, attack=0.002, release=0.6), 0.4), 0.5), 0, 0.7, 0, 0.6, human=0)
for i, k in enumerate(chord('C5 Bb4 Ab4 G4 F4 Eb4')):
    m.add(harp.note(k, 1.4), 1.0 + i * 0.05, 0.30, -0.4 + 0.16 * i, 0.65, human=0)
m.add(strike(n('C2'), 1.0, 0.5), 1.02, 0.7, 0, 0.5, human=0)
m.add(hush(0, 1.2, -4, 0.35, 0.8, 0.1), 0, 0.5, 0, 0.6, human=0)
sound('envers', fades(m.render(NAVE), 0.01, 1.2), 0.42)
for a, b, semi in ((2.6, 3.7, 0), (5.9, 7.1, 0), (7.9, 8.7, 0)):      # le canari cherche, puis chante
    sound('canari', mixed(1.6, [(cut(CANARY, a, b, 1500, 11000, semi, 0.02, 0.2), 0, 1)], 0.35), 0.17)
sound('envol', mixed(1.3, [(cut(651753, 1.62, 2.4, 500, 8000, 9, 0.01, 0.2), 0, 0.7), (cut(TRILL, 0.3, 0.8, 1500, 11000, 0, 0.01, 0.1), 0.1, 0.7)], 0.3), 0.2)

# --- Les cloches ------------------------------------------------------------------------------
for semi in (0, 3):
    sound('clochette', mixed(1.6, [(cut(SMALL_BELL, 0.2, 1.7, 600, 9000, 24 + semi, 0.001, 0.8), 0, 0.8), (tone(glock, 'E6', 1.0, 0.3, 0.001, 0.8, semi), 0, 0.8), (cut(WIRE, 0.3, 0.8, 500, 7000, 5), 0, 0.25)], 0.4), 0.26)
for k, semi in (('A5', 0), ('E5', 0)):                      # les petites cloches, entre deux grandes
    sound('tinte', mixed(1.8, [(cut(BIG_BELL, 0.0, 1.6, 300, 9000, 12 + semi, 0.001, 0.9), 0, 0.9), (tone(tubular, k, 1.0, 0.25, 0.001, 0.9), 0, 0.6)], 0.45), 0.24)
m = Mix(2.6, tail=0)                                     # pile dans le temps
for i, k in enumerate(chord('A4 C#5 E5 A5')):
    m.add(glock.note(k + 12 if k < 72 else k, 1.6, attack=0.001, release=1.2), i * 0.045, 0.30, 0.2, 0.6, human=0)
    m.add(tubular.note(k, 1.6, attack=0.001, release=1.2), 0, 0.14, -0.2, 0.7, human=0)
sound('juste', fades(m.render(NAVE), 0.001, 1.2), 0.4)

# --- La mine ------------------------------------------------------------------------------------
for a, semi in ((0.35, -2), (1.62, 0), (3.72, 2)):         # du fer contre du fer : parade, plaques, chaînes
    sound('fer', mixed(1.2, [(cut(PICKHALL, a, a + 0.6, 150, 8000, semi, 0.002, 0.4), 0, 0.8), (cut(PIPE, 0.0, 0.6, 250, 9000, 3 + semi, 0.001, 0.4), 0, 0.8)], 0.35), 0.34)
for a, semi in ((0.18, -7), (0.62, -8), (0.98, -7)):       # on frappe, derrière. Trois coups.
    sound('toc', mixed(0.9, [(cut(DOOR, a, a + 0.2, 40, 2200, semi, 0.002, 0.1), 0, 1), (strike(n('E2'), 0.5, 0.4), 0, 0.7), (cut(STONEHIT, 0.0, 0.3, 80, 3000, -5, 0.002, 0.1), 0, 0.5)], 0.45), 0.34)
for semi in (0, -3):
    sound('hit-pierre', mixed(0.7, [(cut(STONEHIT, 0.0, 0.35, 80, 7000, semi, 0.001, 0.15), 0, 1), (cut(PICK, 0.08, 0.45, 200, 8000, semi - 2, 0.001, 0.2), 0, 0.6), (cut(DEBRIS, 0.0, 0.3, 300, 8000, 2, 0.01, 0.2), 0.04, 0.3)], 0.22), 0.36)
sound('eboulement', mixed(3.6, [(cut(RUBBLE, 0.4, 3.2, 50, 6000, -3, 0.01, 1.0), 0, 1), (cut(DEBRIS, 0.0, 3.9, 200, 7500, -2, 0.01, 0.8), 0.2, 0.5), (cut(IMPACT, 0.05, 1.4, 30, 2500, -5, 0.002, 0.6), 0, 0.8), (cut(SLAB, 5.4, 7.0, 35, 2500, -4, 0.05, 0.8), 0.3, 0.5)], 0.35), 0.58)
sound('treuil', mixed(3.0, [(cut(WINCH, 0.0, 2.6, 120, 6000, -3, 0.03, 0.5), 0, 1), (cut(LIFT, 0.4, 2.8, 50, 3000, -2, 0.05, 0.6), 0, 0.8), (cut(CHAIN, 0.2, 1.8, 120, 5000, -2, 0.05, 0.5), 0.1, 0.4)], 0.35), 0.34)
for semi in (0, -2):
    sound('braise', mixed(1.0, [(cut(MATCH, 0.05, 0.6, 250, 8500, semi, 0.003, 0.3), 0, 0.9), (cut(IGNITE, 0.28, 0.8, 100, 5000, 3 + semi, 0.01, 0.3), 0, 0.7)], 0.25), 0.28)
sound('mutisme', mixed(2.0, [(back(cut(BOOM, 0.4, 1.6, 30, 2400, -3, 0.01, 0.5), 0.7, 0.02), 0, 1), (hush(0, 1.0, -7, 0.4, 0.6, 0.05), 0.1, 0.6)], 0.3), 0.36)
m = Mix(5.0, tail=0)                                      # le coup de grisou : l'air est aspiré, puis il n'y a plus d'air
m.add(back(cut(GAS, 0.5, 1.2, 200, 7000, -5, 0.02, 0.1), 0.4, 0.02), 0, 0.6, 0, 0.3, human=0)
m.add(cut(BLAST, 0.95, 2.6, 30, 5000, -7, 0.002, 1.0), 0.42, 1.0, 0, 0.4, human=0)
m.add(cut(BOOM, 0.6, 3.0, 25, 3500, -4, 0.002, 1.4), 0.42, 1.0, 0, 0.4, human=0)
m.add(cut(FIRE, 20.0, 22.0, 100, 5000, -5, 0.05, 1.0), 0.5, 0.6, 0, 0.4, human=0)
m.add(cut(RUBBLE, 0.6, 2.6, 60, 5000, -5, 0.05, 1.0), 0.9, 0.4, 0, 0.5, human=0)
sound('coup-de-grisou', fades(m.render(), 0.01, 1.8), 0.7)
for a, semi in ((0.0, 0), (0.6, -1)):                      # le sifflet du porion
    sound('sifflet', mixed(1.4, [(cut(WHISTLE, 0.05 + a * 0.3, 1.1, 900, 9000, semi, 0.01, 0.2), 0, 1)], 0.35), 0.2)
sound('porte', mixed(3.8, [(cut(SLAB, 5.0, 8.4, 35, 3500, -3, 0.05, 1.0), 0, 0.9), (cut(CREAK, 0.0, 0.85, 90, 3500, -9, 0.05, 0.3), 0.1, 0.7), (cut(IMPACT, 0.05, 1.2, 30, 2500, -4, 0.002, 0.6), 2.4, 0.9), (strike(n('D2'), 1.4, 0.6), 2.4, 0.8)], 0.4, NAVE), 0.54)
for a, semi in ((0.45, 0), (0.45, -3)):
    sound('tampon', mixed(1.0, [(cut(STAMP, a, a + 0.5, 60, 6000, semi, 0.002, 0.2), 0, 1), (cut(THUD, 0.5, 0.95, 40, 2800, -5 + semi, 0.002, 0.2), 0, 0.8), (strike(n('A2'), 0.5, 0.4), 0, 0.5)], 0.25), 0.42)

# --- Les créatures --------------------------------------------------------------------------------
for a in (0.05, 1.42, 2.35):
    sound('corbeau', mixed(0.9, [(cut(CROW, a, a + 0.55, 250, 7000, -2, 0.01, 0.15), 0, 1)], 0.35), 0.24)
for a in (0.35, 2.0):                                      # une bête de pierre qui se décolle du mur
    sound('gargouille', mixed(1.7, [(cut(SLAB, 5.2 + a, 6.2 + a, 60, 4000, 3, 0.02, 0.3), 0, 0.8), (cut(RAVEN, a, a + 0.9, 90, 4500, -9, 0.02, 0.3), 0.1, 0.9)], 0.35), 0.32)
steps = band(take(SNOW), low=120, high=8000)
crunch = sorted((steps[i:i + int(0.42 * SR)] for i in onsets(steps, 0.5, 0.45)), key=lambda s: -float(np.abs(s).max()))
for s in crunch[1:12:2]:                                    # la neige des Corons
    sound('step-neige', mixed(0.6, [(fades(level(s, 0.5), 0.01, 0.15), 0, 1)], 0.14), 0.2)

# --- Les gardiens ----------------------------------------------------------------------------------
for a, k in ((0.95, 'E2'), (2.42, 'D2')):                  # le Porion : des clous sous les semelles, un ordre entre les dents
    sound('porion', mixed(2.0, [(cut(GROWL, 0.2, 1.3, 70, 3200, -4, 0.02, 0.4), 0, 0.9), (cut(770065, a, a + 0.7, 100, 6000, -3, 0.01, 0.2), 0, 0.7), (tone(trombone, k, 0.6, 0.35, 0.03, 0.3), 0.05, 0.6)], 0.35), 0.42)
sound('porion-mort', mixed(5.6, [(cut(PICKHALL, 3.7, 4.6, 120, 7000, -5, 0.002, 0.5), 0, 0.9), (cut(770065, 4.85, 6.6, 80, 6000, -4, 0.02, 0.4), 0.3, 0.9), (cut(THUD, 0.5, 1.05, 30, 2600, -9), 1.5, 0.9), (hush(0, 2.4, -3, 0.4, 0.4, 1.4), 1.8, 0.6)] + [(tone(marimba, 'E3', 0.3, 0.35, 0.001, 0.3), 3.2 + i * 0.5, 0.6) for i in range(3)], 0.45, NAVE), 0.5)
for a, semi in ((0.4, -6), (1.4, -8)):                       # le Terril : une montagne qui se racle la gorge
    sound('terril', mixed(3.4, [(cut(RUBBLE, a, a + 2.0, 35, 4000, semi, 0.05, 0.8), 0, 1), (cut(SLAB, 5.0, 7.4, 30, 2200, semi, 0.1, 0.8), 0, 0.9), (tone(tuba, 'A2', 1.6, 0.4, 0.3, 0.9), 0.1, 0.6), (cut(GROWL, 0.1, 1.5, 40, 1800, -14, 0.1, 0.6), 0.1, 0.9)], 0.4), 0.56)
sound('terril-mort', mixed(7.4, [(cut(RUBBLE, 0.2, 3.4, 40, 5500, -5, 0.05, 1.0), 0, 1), (cut(DEBRIS, 0.0, 4.4, 150, 7500, -4, 0.02, 1.0), 1.4, 0.8), (cut(IMPACT, 0.05, 2.0, 25, 2500, -8, 0.002, 0.9), 0.1, 1), (tone(horn, 'A2', 2.0, 0.35, 0.6, 1.4), 2.4, 0.6), (tone(viola, 'E4', 2.0, 0.3, 0.8, 1.4), 2.8, 0.5)], 0.5, NAVE), 0.6)
for semi in (0, -3):                                        # la Compagnie : on tourne la page, on tape du maillet
    sound('compagnie', mixed(1.9, [(cut(PAGE, 0.1, 0.9, 200, 8000, -2, 0.01, 0.2), 0, 0.7), (tone(bassoon, 'A2', 0.35, 0.4, 0.02, 0.2, semi), 0.05, 0.8), (tone(bassoon, 'G#2', 0.5, 0.4, 0.02, 0.3, semi), 0.42, 0.8), (cut(QUILL, 1.0, 1.8, 400, 9000, 0, 0.02, 0.2), 0.3, 0.4)], 0.3), 0.36)
sound('vote', mixed(1.6, [(cut(DOOR, a, a + 0.2, 80, 5000, 2, 0.001, 0.1), i * 0.2, 1) for i, a in enumerate((0.18, 0.62, 0.98))] + [(cut(STAMP, 0.45, 0.95, 60, 6000, 0, 0.002, 0.2), 0.72, 1)], 0.3), 0.4)
sound('compagnie-mort', mixed(6.0, [(cut(PAGE, 0.1, 1.0, 200, 8000, -1, 0.01, 0.3), i * 0.34, 0.6) for i in range(5)] + [(cut(STAMP, 0.45, 0.95, 60, 6000, -4, 0.002, 0.2), 0, 1), (tone(bassoon, 'E3', 0.4, 0.4, 0.02, 0.2), 1.7, 0.7), (tone(bassoon, 'D3', 0.4, 0.4, 0.02, 0.2), 2.15, 0.7), (tone(bassoon, 'A2', 1.4, 0.4, 0.05, 1.0), 2.6, 0.8), (cut(IMPACT, 0.05, 1.4, 30, 2500, -4, 0.002, 0.6), 2.6, 0.7)], 0.45, NAVE), 0.48)
for k, semi in (('A5', 0), ('G#5', 0)):                      # la Colère : un cri d'enfant dans une cloche
    sound('colere', mixed(2.4, [(cut(BIG_BELL, 0.0, 2.0, 200, 8000, 4, 0.001, 1.0), 0, 0.8), (tone(violin_trem, k, 0.9, 0.35, 0.02, 0.7), 0, 0.8), (fades(pitch(level(ghost[int(1.0 * SR):int(2.2 * SR)], 0.4), 7), 0.03, 0.5), 0, 0.8), (tone(trumpet, k, 0.35, 0.3, 0.02, 0.3, -12), 0, 0.4)], 0.45), 0.44)
sound('colere-mort', mixed(7.0, [(cut(CAMPANA, 0.15, 6.0, 60, 7000, -3, 0.001, 3.0), 0, 1), (fades(pitch(level(ghost[int(1.0 * SR):int(3.4 * SR)], 0.4), 4), 0.05, 1.4), 0.1, 0.6)] + [(tone(flute, k, d, 0.3, 0.08, 0.4), t, 0.7) for k, t, d in (('C5', 2.4, 0.4), ('C5', 2.95, 0.4), ('C5', 3.5, 0.4), ('D5', 4.05, 0.5), ('E5', 4.7, 1.3))], 0.5, NAVE), 0.5)
for a, semi in ((0.6, -7), (2.9, -9)):                      # le Grisou : ça siffle, ça rampe, ça attend
    sound('grisou', mixed(2.6, [(cut(GAS, a, a + 1.6, 250, 8000, -4, 0.2, 0.6), 0, 0.9), (cut(GROWL, 0.1, 1.5, 50, 2200, semi, 0.2, 0.5), 0.05, 0.8), (tone(cello_trem, 'E2', 1.4, 0.35, 0.3, 0.7), 0, 0.6)], 0.35), 0.4)
sound('grisou-mort', mixed(6.2, [(cut(BLAST, 0.95, 2.6, 30, 5000, -4, 0.002, 1.0), 0, 1), (cut(GAS, 0.5, 3.6, 300, 8000, -2, 0.02, 1.6), 0.3, 0.7), (cut(STEAM, 1.0, 3.4, 400, 8000, -4, 0.1, 1.4), 1.0, 0.4), (cut(CANARY, 5.9, 7.1, 1500, 11000, 0, 0.02, 0.2), 4.0, 0.3)], 0.45, NAVE), 0.54)
for semi in (0, -2):                                        # les Mains : cinq doigts qui se posent, l'un après l'autre
    sound('mains', mixed(2.0, [(cut(THUD, 0.5, 0.95, 40, 3200, -5 + semi - i * 0.5, 0.002, 0.2), 0.04 + i * 0.075, 0.6 + 0.08 * i) for i in range(5)] + [(tone(piano, k, 0.9, 0.35, 0.002, 0.6, semi), i * 0.075, 0.5) for i, k in enumerate(('C3', 'Eb3', 'G3', 'B3', 'C4'))] + [(hush(0.4, 1.6, -9, 0.35, 0.3, 0.4), 0, 0.5)], 0.4), 0.42)
sound('mains-mort', mixed(6.8, [(cut(IMPACT, 0.05, 1.6, 30, 3000, -6, 0.002, 0.7), 0, 1), (cut(CLOTH, 14.2, 16.2, 60, 3600, -5, 0.1, 0.8), 0.4, 0.8)] + [(tone(piano, k, 1.6, 0.35, 0.003, 1.2), 1.6 + i * 0.6, 0.7) for i, k in enumerate(('C5', 'C5', 'C5', 'Bb4', 'Ab4'))] + [(tone(cello, 'C3', 2.4, 0.3, 0.8, 1.4), 1.6, 0.5)], 0.5, NAVE), 0.48)
m = Mix(4.4, tail=0)                                      # le Grand Silence : une porte immense qui respire
m.add(cut(SLAB, 5.0, 8.4, 25, 1800, -9, 0.3, 1.2), 0, 1.0, 0, 0.5, human=0)
m.add(cut(MOAN, 3.0, 5.6, 40, 2200, -7, 0.3, 1.0), 0, 0.9, 0, 0.6, human=0)
for k in chord('D2 A2 Eb3'):
    m.add(full.note(k + 12, 1.8, attack=0.6, release=1.2), 0.1, 0.20, 0, 0.6, human=0)
m.add(hush(0, 3.0, -9, 0.4, 0.8, 1.2), 0, 0.7, 0, 0.6, human=0)
sound('grand-silence', fades(m.render(NAVE), 0.05, 1.6), 0.6)
sound('grand-silence', mixed(3.2, [(cut(SLAB, 8.0, 10.6, 25, 2000, -8, 0.1, 0.9), 0, 1), (cut(GHOST, 0.2, 2.4, 60, 2400, -10, 0.2, 0.8), 0, 0.9), (tone(tuba, 'D2', 1.4, 0.4, 0.2, 0.9, 12), 0, 0.6)], 0.45, NAVE), 0.56)
m = Mix(9.0, tail=0)                                      # il s'ouvre
m.add(cut(SLAB, 5.0, 11.0, 30, 3200, -5, 0.2, 2.0), 0, 0.9, 0, 0.5, human=0)
m.add(cut(BOOM, 0.6, 4.4, 25, 2600, -5, 0.002, 2.0), 0, 1.0, 0, 0.5, human=0)
gong(m, 'gong_hit_mf.wav', 0, 0.8, 0.6)
for i, k in enumerate(chord('C3 G3 C4 E4 G4 C5 E5 G5')):
    m.add((cello if k < 55 else viola if k < 65 else violins).note(k, 3.4, attack=1.4, release=2.4), 2.6 + i * 0.12, 0.26, -0.3 + 0.09 * i, 0.75, human=0)
sound('grand-silence-mort', fades(m.render(NAVE), 0.01, 3.0), 0.64)
m = Mix(4.2, tail=0)                                      # ceux d'en bas, qui répondent
for k, inst in ((n('A3'), organ), (n('E4'), organ), (n('A4'), organ), (n('A3'), horn), (n('E4'), viola)):
    m.add(inst.note(k, 2.0, attack=0.4, release=1.4), 0, 0.26, 0, 0.8, human=0.05)
m.add(fades(level(ghost[int(0.4 * SR):int(3.2 * SR)], 0.35), 0.3, 1.2), 0, 0.6, 0, 0.8, human=0)
sound('repons', fades(m.render(NAVE), 0.02, 1.6), 0.36)

# --- Le petit monde -----------------------------------------------------------------------------------
for a, b in (('E5', 'G5'), ('G5', 'E5'), ('A5', 'G5')):     # le galibot : douze ans, et pas peur, il le jure
    sound('parle-galibot', mixed(0.8, [(tone(oboe, a, 0.08, 0.32, 0.015, 0.06), 0, 1), (tone(oboe, b, 0.12, 0.32, 0.015, 0.1), 0.12, 0.9)], 0.25), 0.16)
for a, b in (('G4', 'A4'), ('C5', 'G4'), ('A4', 'E4')):     # la trieuse : elle parle en travaillant
    sound('parle-trieuse', mixed(0.9, [(tone(clarinet, a, 0.10, 0.34, 0.02, 0.08), 0, 1), (tone(clarinet, a, 0.08, 0.34, 0.02, 0.06), 0.14, 0.8), (tone(clarinet, b, 0.16, 0.34, 0.02, 0.12), 0.26, 0.9)], 0.3), 0.18)
for a, b in (('E4', 'C4'), ('D4', 'A3'), ('C4', 'E4')):     # la mère : un alto qui a trop attendu
    sound('parle-mere', mixed(1.1, [(tone(viola, a, 0.22, 0.34, 0.06, 0.14), 0, 1), (tone(viola, b, 0.32, 0.32, 0.06, 0.24), 0.24, 0.9)], 0.4), 0.19)
for a, b in (('C5', 'D5'), ('E5', 'D5'), ('C5', 'E5')):     # Aube
    sound('parle-aube', mixed(1.0, [(tone(flute, a, 0.16, 0.32, 0.04, 0.12), 0, 1), (tone(flute, b, 0.24, 0.32, 0.04, 0.2), 0.18, 0.9)], 0.4), 0.19)

index = tape('profondeurs', '80k', 3, SOUNDS, mono=True)
index_file(os.path.join(OUT, '../../src/core/sounds-profondeurs.js'), index, 'profondeurs.py', 'DEEP_SOUNDS')
print(len(index), 'bruitages')
