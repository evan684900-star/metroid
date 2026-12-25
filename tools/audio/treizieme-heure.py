"""Les bruitages de l'acte II : horloges, vapeur, bois, étoffes et gardiens.

    python3 tools/audio/treizieme-heure.py CHEMIN/VSCO-2-CE-SFZ DOSSIER_DES_PRISES

Écrit heures.mp3 (chargée seulement quand la treizième heure a sonné) et src/core/sounds-heures.js.
"""
import os

import numpy as np

from compose import OUT, bass, bell, cello, chord, flute, glock, gong, harp, horn, n, organ, piano, roll, solo, viola, violins
from regions import bassoon, cello_pizz, cello_trem, clarinet, muted, tuba, tubular, viola_trem, violin_pizz, violin_trem
from sampler import SR, Mix, band
from atelier import NAVE, SOUNDS, cut, fades, index_file, level, mixed, onsets, pitch, sound, strike, take, tape

# Les prises qui servent partout
TICK, POCKET, CRANK, SPRING, ROOSTER, RUST, HINGE = 790019, 874974, 760760, 171233, 719773, 335752, 700705
STEAM, PUFF, CANDLE, MATCH, CLATTER, BLOCK, JENGA = 365071, 803296, 406647, 524306, 349273, 607215, 620026
CLOWN, SHEETS, GEARS, MOTOR, CUCKOO, CYMBALS = 808416, 330639, 581257, 813079, 128177, 459265
THUD, RUBBLE, MOAN, GHOST, STONE, CREAK, FIRE, METAL, CLASH, SNIP, SWING, ARMOR = 646664, 884958, 581090, 329519, 833925, 377552, 687010, 522701, 782966, 390167, 840716, 770065

ghost = band(take(489897), low=300, high=5200)
breath = band(take(341841, 0.6, 4.6), low=200, high=5000)
rewind = harp.note(n('D4'), 2.2, attack=0.001, release=0.3)[::-1][:int(1.6 * SR)]


def tone(inst, name, dur, gain=0.35, attack=0.01, release=0.4, semi=0):
    return level(inst.note(n(name) + semi, dur, attack=attack, release=release), gain)


def slide(inst, start, steps, dur, gain=0.35, **kw):
    """Une note qui glisse : des notes voisines fondues l'une dans l'autre, comme un doigt sur la corde."""
    out = Mix(dur + 0.6, tail=0)
    each = dur / len(steps)
    for i, s in enumerate(steps):
        out.add(tone(inst, start, each + 0.09, gain, 0.05, 0.1, s, **kw), i * each, 1, 0, 0, human=0)
    return out.render(np.zeros((8, 2), 'float32'))


def tick(at, semi=0.0, gain=0.5):
    return cut(TICK, at, at + 0.2, 200, 8500, semi, 0.002, 0.08, gain)


def cloth(a, b, semi=-3.0, low=90, high=4200):
    return cut(SHEETS, a, b, low, high, semi, 0.05, 0.25)


# --- Les machines et les heures ------------------------------------------------
for at, semi in ((0.0, 0), (1.08, -2), (3.12, 0), (9.29, 1)):
    sound('tic', mixed(0.4, [(tick(at, semi), 0, 1)], 0.2), 0.2)
m = Mix(3.0, tail=0)                                      # le temps se retient : trois tics de plus en plus loin, puis plus rien
for i, at in enumerate((0.0, 0.16, 0.44, 0.92)):
    m.add(tick(1.08 if i % 2 else 0.0, -i * 1.5), at, 0.9 - i * 0.12, 0, 0.3 + i * 0.12, human=0)
m.add(fades(level(rewind, 0.4), 0.3), 0, 0.55, 0, 0.6, human=0)
gong(m, 'gong_hit_p.wav', 0.92, 0.5, 0.8)
for k in chord('A5 E6'):
    m.add(violins.note(k, 1.0, attack=0.5, release=1.2), 0.7, 0.16, 0.2, 0.85, human=0)
sound('suspens', fades(m.render(NAVE), 0.004, 1.0), 0.42)
m = Mix(1.7, tail=0)                                      # et il repart
for i, at in enumerate((0.0, 0.24, 0.42, 0.55, 0.64, 0.70)):
    m.add(tick(0.0 if i % 2 else 1.08, i * 0.8), at, 0.5 + i * 0.08, 0, 0.3, human=0)
for i, k in enumerate(chord('A3 E4 A4 C5')):
    m.add(harp.note(k, 1.4), 0.62 + i * 0.03, 0.42, 0, 0.5, human=0)
m.add(strike(n('A2'), 0.6, 0.4), 0.7, 0.6, 0, 0.3, human=0)
sound('reprise', fades(m.render(), 0.004, 0.6), 0.36)
for semi in (0, -2):
    sound('presse', mixed(1.5, [(cut(THUD, 0.5, 1.05, 30, 2600, -9 + semi), 0, 1), (cut(METAL, 0.34, 1.0, 90, 5200, -7 + semi), 0, 0.6), (strike(n('E2'), 1.0, 0.6), 0, 0.8), (cut(STEAM, 0.6, 1.3, 600, 8000, 0, 0.03, 0.5), 0.06, 0.25)], 0.35), 0.52)
for a, semi in ((0.5, 0), (2.4, -2), (4.6, 2)):
    sound('vapeur', mixed(1.7, [(cut(STEAM, a, a + 1.5, 350, 8500, semi, 0.04, 0.8), 0, 1), (cut(840716, 0.05, 0.42, 120, 3000, -4, 0.05, 0.2), 0, 0.3)], 0.25), 0.26)
for semi in (0, -3):
    sound('dalle', mixed(1.0, [(cut(STONE, 0.3, 0.75, 40, 2600, -4 + semi, 0.02, 0.2), 0, 0.9), (cut(THUD, 0.5, 0.9, 40, 2200, -3 + semi), 0.14, 0.8), (cut(MOTOR, 0.2, 0.6, 200, 5000, 3, 0.02, 0.2), 0.12, 0.3)], 0.25), 0.32)
sound('dalle-haut', mixed(0.8, [(cut(STONE, 0.9, 1.3, 60, 3000, 0, 0.03, 0.2), 0, 0.8), (tick(1.08, -5), 0.2, 0.6)], 0.25), 0.22)
for a, semi in ((4.38, -11), (4.68, -13)):                 # les grands ciseaux du décor
    sound('cisaille', mixed(1.2, [(cut(SNIP, a, a + 0.26, 120, 7000, semi, 0.004), 0.02, 1), (cut(CLASH, 0.05, 0.45, 300, 7500, -5), 0.08, 0.5), (cut(SWING, 0.05, 0.42, 80, 4200, -7, 0.05), 0, 0.5)], 0.35), 0.44)
m = Mix(5.2, tail=0)                                      # le treizième coup : petit, haut, presque une excuse
m.add(tone(tubular, 'E5', 3.4, 0.45, 0.002, 1.6), 0.05, 0.9, 0.1, 0.8, human=0)
m.add(tone(glock, 'B5', 2.4, 0.16, 0.002, 1.4), 0.07, 0.5, -0.2, 0.8, human=0)
m.add(cut(CUCKOO, 0.66, 0.95, 300, 6000, -5), 0, 0.12, 0, 0.5, human=0)
m.add(fades(level(breath, 0.3), 0.8, 1.6), 0.5, 0.28, 0, 0.8, human=0)
sound('treize', fades(m.render(NAVE), 0.003, 2.2), 0.44)

# --- Le feu et les ombres -------------------------------------------------------
sound('eteint', mixed(0.9, [(cut(PUFF, 0.02, 0.45, 120, 5000, 0, 0.01, 0.15), 0, 1), (cut(STEAM, 1.0, 1.4, 1500, 9000, 3, 0.05, 0.3), 0.08, 0.2)], 0.3), 0.3)
sound('eteint', mixed(0.9, [(cut(CANDLE, 2.18, 2.6, 120, 5000, 1, 0.01, 0.15), 0, 1), (cut(STEAM, 2.0, 2.4, 1500, 9000, 5, 0.05, 0.3), 0.08, 0.2)], 0.3), 0.3)
for a, b, semi in ((0.05, 0.7, 0), (0.05, 0.7, -2)):
    sound('flamme', mixed(1.2, [(cut(MATCH, a, b, 200, 8500, semi, 0.003, 0.3), 0, 0.8), (cut(FIRE, 0.28, 1.0, 120, 6000, 2 + semi, 0.02, 0.4), 0.06, 0.8)], 0.3), 0.34)
sound('embrase', mixed(2.4, [(cut(FIRE, 0.28, 2.0, 80, 6500, -3, 0.01, 0.8), 0, 1), (cut(836535, 22, 23.4, 300, 7500, 0, 0.1, 0.6), 0.2, 0.7), (cut(CREAK, 0.0, 0.6, 150, 5000, 2), 0.1, 0.4), (tone(harp, 'E4', 1.2, 0.3), 0.05, 0.4), (tone(harp, 'B4', 1.2, 0.3), 0.12, 0.4)], 0.35), 0.44)

# --- Le Double --------------------------------------------------------------------
sound('double-a', mixed(1.5, [(cut(BLOCK, 0.0, 0.3, 200, 7000, -4, 0.001, 0.1), 0, 0.9), (tone(violin_pizz, 'E5', 0.6, 0.35, 0.001), 0.02, 0.5), (tone(clarinet, 'E4', 0.7, 0.25, 0.1, 0.3), 0.02, 0.5), (cut(CLOWN, 0.16, 0.4, 500, 5000, 5), 0.1, 0.08)], 0.45), 0.32)
sound('double-b', mixed(1.7, [(fades(level(rewind[-int(0.7 * SR):], 0.4), 0.15, 0.03), 0, 0.7), (cut(BLOCK, 0.0, 0.3, 200, 7000, -4, 0.001, 0.1), 0.62, 0.9), (cut(BLOCK, 0.0, 0.3, 200, 7000, -1, 0.001, 0.1), 0.72, 0.7), (tone(violin_pizz, 'E5', 0.6, 0.35, 0.001), 0.62, 0.5), (tone(violin_pizz, 'B4', 0.6, 0.35, 0.001), 0.72, 0.5)], 0.45), 0.34)

# --- Hauts Vents ---------------------------------------------------------------------
sound('girouette', mixed(1.2, [(cut(RUST, 0.15, 0.86, 500, 7500, -2, 0.02, 0.2), 0, 1), (cut(840716, 0.05, 0.42, 200, 5000, 2, 0.05), 0.1, 0.4)], 0.3), 0.24)
sound('girouette', mixed(1.4, [(cut(RUST, 0.9, 1.9, 500, 7000, -4, 0.03, 0.3), 0, 1), (cut(HINGE, 0.1, 0.7, 400, 6000, 1, 0.02, 0.2), 0.2, 0.4)], 0.3), 0.24)
for semi in (-4, -7):                                      # un coq de fer ne chante pas : il grince juste
    sound('coq', mixed(2.4, [(cut(ROOSTER, 0.2, 2.2, 250, 6500, semi, 0.01, 0.3), 0, 1), (cut(RUST, 0.9, 1.9, 700, 8000, semi + 5, 0.05, 0.4), 0.3, 0.45), (tone(muted, 'A4', 0.7, 0.3, 0.05, 0.3, semi + 4), 0.3, 0.35)], 0.4), 0.36)
sound('milan-mort', mixed(1.8, [(cloth(14.2, 15.4, 5, 200, 7000), 0, 1), (cut(CREAK, 0.0, 0.5, 200, 6000, 6), 0.02, 0.6), (tone(violin_pizz, 'A5', 0.4, 0.4, 0.001), 0, 0.6), (tone(violin_pizz, 'D#5', 0.5, 0.4, 0.001), 0.09, 0.5), (cut(ROOSTER, 0.24, 0.45, 600, 7000, 4), 0.02, 0.25)], 0.35), 0.36)

# --- Grand Rouage --------------------------------------------------------------------
sound('ressort-long', mixed(1.6, [(cut(SPRING, 1.7, 2.5, 300, 8500, -2, 0.01, 0.2), 0, 1), (cut(CRANK, 1.75, 2.6, 300, 8500, -3, 0.02, 0.2), 0.5, 0.7), (tone(cello_pizz, 'C3', 0.5, 0.35), 0.0, 0.5)], 0.25), 0.28)
sound('ressort-long', mixed(1.6, [(cut(SPRING, 3.1, 3.9, 300, 8500, -4, 0.01, 0.2), 0, 1), (cut(CRANK, 2.6, 3.4, 300, 8500, -5, 0.02, 0.2), 0.4, 0.7), (tone(cello_pizz, 'G2', 0.5, 0.35), 0.0, 0.5)], 0.25), 0.28)
for semi in (7, 9):                                        # des cymbales de jouet
    sound('cymbales', mixed(0.9, [(cut(CYMBALS, 0.0, 1.0, 900, 9500, semi, 0.001, 0.4), 0, 1), (tick(3.12, 4), 0, 0.5)], 0.3), 0.3)
sound('remontoir-mort', mixed(2.3, [(cut(CRANK, 1.0, 2.9, 300, 8500, 7, 0.01, 0.3), 0, 0.8), (cut(SPRING, 1.7, 2.5, 200, 8000, 3), 0.1, 0.7), (tone(cello_pizz, 'C4', 0.5, 0.4), 0.0, 0.7), (tone(cello_pizz, 'F#3', 0.6, 0.4), 0.14, 0.7), (cut(CYMBALS, 0.0, 0.8, 700, 9000, 4, 0.001, 0.4), 0.55, 0.4), (cut(CLATTER, 0.44, 1.02, 200, 6500, 3), 0.55, 0.8), (tick(9.29, -6), 1.3, 0.5)], 0.3), 0.42)
sound('mouche-mort', mixed(1.3, [(cut(THUD, 0.5, 1.0, 50, 3600, 2), 0, 0.8), (cut(FIRE, 0.28, 0.8, 300, 8500, 5, 0.002, 0.3), 0, 0.7), (cut(SPRING, 0.24, 0.8, 500, 9000, 4), 0.05, 0.6), (tone(glock, 'C6', 0.4, 0.25, 0.001), 0, 0.5), (tone(glock, 'F#6', 0.4, 0.25, 0.001), 0.06, 0.4)], 0.25), 0.4)

# --- Ville sans Fenêtres --------------------------------------------------------------
for a, semi in ((0.5, -5), (1.7, -8)):
    sound('ombre', mixed(1.9, [(fades(pitch(level(ghost[int(a * SR):int((a + 0.9) * SR)], 0.4), semi)[::-1], 0.4, 0.15), 0, 1), (tone(cello_trem, 'B2', 0.8, 0.3, 0.3, 0.5), 0, 0.5), (fades(pitch(level(breath[:int(0.9 * SR)], 0.4), -5), 0.2, 0.3), 0.2, 0.5)], 0.55, NAVE), 0.3)
sound('ombre-mort', mixed(2.4, [(cut(PUFF, 0.02, 0.45, 90, 4000, -5, 0.01, 0.2), 0, 1), (cut(MOAN, 3.0, 4.6, 120, 3400, 2, 0.05, 0.8), 0.04, 0.6), (fades(pitch(level(ghost[int(1 * SR):int(2.4 * SR)], 0.4), -3), 0.05, 0.7), 0.05, 0.6), (tone(harp, 'B2', 1.6, 0.35), 0.02, 0.5)], 0.55, NAVE), 0.4)

# --- Théâtre des Ombres -----------------------------------------------------------------
for ident, a, b, semi in ((JENGA, 0.36, 0.9, 0), (CLATTER, 0.44, 0.78, 2), (JENGA, 0.36, 0.7, -4), (CLATTER, 0.44, 0.78, -2)):
    sound('pantin', mixed(0.8, [(cut(ident, a, b, 150, 7000, semi, 0.003, 0.15), 0, 1), (cut(BLOCK, 0.0, 0.2, 200, 7000, semi - 3, 0.001, 0.08), 0.08, 0.5)], 0.25), 0.26)
sound('pantin-mort', mixed(2.0, [(tone(violin_pizz, 'E5', 0.3, 0.4, 0.001), 0, 0.7), (tone(violin_pizz, 'A#4', 0.4, 0.4, 0.001), 0.1, 0.7), (cut(CLATTER, 0.44, 1.02, 90, 6000, -4), 0.2, 1), (cut(JENGA, 0.36, 1.12, 120, 7000, -2), 0.3, 0.9), (cut(BLOCK, 0.0, 0.3, 150, 7000, -7, 0.001), 0.72, 0.7), (cut(BLOCK, 0.0, 0.3, 150, 7000, -9, 0.001), 1.05, 0.45)], 0.3), 0.42)
for semi in (0, -2, 2):                                    # l'épée dans du bois
    sound('hit-bois', mixed(0.7, [(cut(CLATTER, 0.44, 0.74, 90, 6000, semi - 2, 0.002, 0.12), 0, 1), (cut(BLOCK, 0.0, 0.25, 150, 7500, semi - 6, 0.001, 0.1), 0, 0.8), (cut(443466, 0.70, 0.98, 700, 7000, semi, 0.01), 0, 0.3)], 0.2), 0.4)
sound('masque-rit', mixed(1.9, [(cut(CLOWN, 0.14, 1.6, 350, 7000, 3, 0.005, 0.3), 0, 1)] + [(tone(bassoon, 'E3', 0.07, 0.3, 0.01, 0.06, -i), 0.04 + i * 0.13, 0.5) for i in range(7)], 0.4), 0.3)
sound('masque-rit', mixed(1.7, [(cut(CLOWN, 1.98, 3.35, 350, 7000, 5, 0.01, 0.3), 0, 1)] + [(tone(bassoon, 'B2', 0.07, 0.3, 0.01, 0.06, i), 0.02 + i * 0.12, 0.45) for i in range(6)], 0.4), 0.28)
for start, semi in (('E5', 0), ('D5', 0)):                 # les larmes : un violon qui glisse
    sound('masque-pleure', mixed(2.2, [(slide(solo, start, (0, -0.6, -1.3, -2.2, -3.2), 0.7), 0, 1), (slide(solo, start, (-1, -1.8, -2.8, -4), 0.6), 0.75, 0.8), (cut(GHOST, 0.2, 1.8, 300, 5000, 6, 0.2, 0.6), 0, 0.35)], 0.5, NAVE), 0.3)
sound('masque-mort', mixed(1.9, [(cut(JENGA, 0.36, 0.95, 700, 9500, 9, 0.001), 0, 0.9), (tone(glock, 'E6', 0.3, 0.3, 0.001), 0, 0.5), (tone(glock, 'D#6', 0.5, 0.3, 0.001), 0.03, 0.5), (cut(CLOWN, 0.16, 0.62, 350, 7000, -2, 0.005, 0.1), 0.05, 0.5), (slide(solo, 'E5', (0, -2, -4, -7), 0.6), 0.35, 0.6)], 0.4), 0.38)

# --- Les gardiens ----------------------------------------------------------------------
for a, k in ((0.3, 'A2'), (6.4, 'G2'), (20.6, 'C3')):       # la Nourrice : des draps, et une voix qui a fredonné toute sa vie
    sound('nourrice', mixed(2.6, [(cloth(a, a + 1.6, -5, 60, 3600), 0, 1), (tone(viola, k, 1.0, 0.4, 0.25, 0.7, 12), 0, 0.5), (tone(cello, k, 1.0, 0.4, 0.2, 0.7), 0, 0.7), (cut(MOAN, 3.1, 4.6, 100, 2600, 5, 0.1, 0.6), 0, 0.5)], 0.45), 0.44)
m = Mix(4.4, tail=0)                                      # A, Ut, B, E : le prénom, en quatre notes
for i, k in enumerate(('A4', 'C5', 'B4', 'E4')):
    m.add(tone(clarinet, k, 0.5, 0.35, 0.08, 0.3), i * 0.62, 0.8, 0.2, 0.7, human=0)
    m.add(tone(harp, k, 2.0, 0.3), i * 0.62, 0.7, -0.2, 0.7, human=0)
for k in chord('A3 E4'):
    m.add(viola.note(k, 2.6, attack=1.0, release=1.4), 0, 0.22, 0, 0.8, human=0)
sound('berceuse', fades(m.render(NAVE), 0.01, 1.6), 0.36)
sound('nourrice-mort', mixed(6.2, [(cloth(30.0, 31.7, -7, 60, 3600), 0, 1), (cut(MOAN, 3.0, 5.8, 80, 2600, 3, 0.1, 1.2), 0.1, 0.8), (cloth(21.0, 23.0, -4, 80, 4000), 1.4, 0.6)] + [(tone(clarinet, k, 0.6, 0.35, 0.1, 0.4), 2.2 + i * 0.72, 0.55 - i * 0.08) for i, k in enumerate(('A4', 'C5', 'B4', 'E4'))], 0.55, NAVE), 0.52)
for a, semi in ((0.42, -5), (4.17, -7)):                   # l'Horloger : tout son corps compte
    sound('horloger', mixed(2.2, [(cut(GEARS, a, a + 1.5, 90, 6000, semi, 0.02, 0.5), 0, 0.9), (cut(MOTOR, 0.14, 1.6, 80, 4200, semi, 0.02, 0.4), 0, 0.7), (tick(0.0, -7), 0.0, 0.9), (tick(1.08, -7), 0.3, 0.9), (tick(0.0, -7), 0.6, 0.9), (tone(tuba, 'C2', 0.9, 0.4, 0.08, 0.6), 0, 0.6)], 0.4), 0.46)
sound('horloger-mort', mixed(6.4, [(cut(SPRING, 1.7, 3.9, 150, 8000, -6, 0.01, 0.3), 0, 0.8), (cut(CRANK, 1.0, 4.4, 200, 8000, -3, 0.02, 0.5), 0.6, 0.8), (cut(CLATTER, 0.44, 1.02, 90, 6000, -7), 2.1, 0.8), (cut(METAL, 0.34, 1.0, 80, 5000, -9), 2.5, 0.8), (cut(THUD, 0.5, 1.05, 30, 2600, -9), 2.5, 1), (cut(CUCKOO, 0.66, 1.32, 200, 7000, -4), 3.4, 0.5), (cut(CUCKOO, 1.5, 2.1, 200, 7000, -7), 4.2, 0.4), (tick(0.0, -3), 5.1, 0.5), (tick(1.08, -3), 5.8, 0.4)], 0.45), 0.52)
for semi in (-6, -9):                                      # l'Allumeur : sa longue perche, et le verre qui tremble
    sound('allumeur', mixed(2.4, [(cut(55034, 0.4, 1.5, 120, 5000, semi + 2, 0.05, 0.4), 0, 0.8), (fades(pitch(level(breath[:int(1.4 * SR)], 0.4), semi), 0.3, 0.5), 0, 0.8), (tone(horn, 'B2', 1.0, 0.4, 0.3, 0.6), 0, 0.6), (tone(glock, 'F#5', 0.6, 0.2, 0.01, 0.6), 0.2, 0.3), (cut(476947, 0.1, 1.6, 50, 1800, semi - 2, 0.1, 0.6), 0, 0.5)], 0.5, NAVE), 0.42)
sound('allumeur-mort', mixed(6.0, [(cut(55034, 0.2, 1.8, 100, 5000, -6, 0.02, 0.5), 0, 0.8), (cut(JENGA, 0.36, 1.1, 500, 9500, 6), 0.9, 0.8), (cut(METAL, 0.34, 1.0, 100, 5000, -6), 1.0, 0.7), (tone(horn, 'B2', 1.6, 0.4, 0.3, 1.0), 0.9, 0.6), (cut(FIRE, 0.28, 2.6, 90, 6000, -4, 0.05, 1.0), 2.0, 0.9)] + [(tone(harp, k, 2.0, 0.3), 2.2 + i * 0.16, 0.55) for i, k in enumerate(('B3', 'F#4', 'B4', 'D#5', 'F#5', 'B5'))], 0.5, NAVE), 0.52)
for semi, run in ((0, (0, 3, 6, 9)), (-3, (0, 4, 3, 7))):    # Maître Fil : du bois, des cordes, et un sourire
    sound('maitre-fil', mixed(2.2, [(cut(CLATTER, 0.44, 1.02, 90, 5500, -5 + semi), 0, 0.8), (cut(CREAK, 0.0, 0.85, 120, 4500, -5 + semi), 0.05, 0.7), (tone(violin_trem, 'E4', 1.0, 0.3, 0.05, 0.6, semi), 0, 0.6), (tone(violin_trem, 'A#4', 1.0, 0.3, 0.05, 0.6, semi), 0, 0.5)] + [(tone(bassoon, 'E2', 0.09, 0.4, 0.01, 0.07, x), 0.25 + i * 0.13, 0.8) for i, x in enumerate(run)], 0.4), 0.42)
sound('maitre-fil-mort', mixed(6.2, [(tone(violin_pizz, k, 0.4, 0.4, 0.001), 0.1 + i * 0.34, 0.7) for i, k in enumerate(('E5', 'D5', 'A#4', 'G4'))] + [(cut(CLATTER, 0.44, 1.02, 60, 5000, -8), 1.7, 1), (cut(JENGA, 0.36, 1.12, 80, 6000, -7), 1.9, 0.9), (cut(CREAK, 0.0, 0.85, 90, 4000, -8), 1.3, 0.7), (cut(BLOCK, 0.0, 0.3, 120, 7000, -10, 0.001), 2.7, 0.8), (cut(BLOCK, 0.0, 0.3, 120, 7000, -12, 0.001), 3.2, 0.5), (cut(CLOWN, 2.0, 3.35, 250, 5000, -5, 0.02, 0.4), 3.6, 0.35), (tone(cello_trem, 'E2', 2.2, 0.35, 0.1, 1.4), 1.6, 0.6)], 0.5, NAVE), 0.52)
for a, semi in ((0.95, -5), (2.42, -7)):                   # le Roi d'Hier : son armure, son souffle, et la note du titre à l'envers
    sound('hier', mixed(2.6, [(cut(ARMOR, a, a + 0.7, 90, 6000, semi), 0.1, 0.9), (fades(level(horn.note(n('A3'), 1.0, attack=0.02, release=0.5), 0.4)[::-1], 0.5, 0.03), 0, 0.6), (fades(pitch(level(breath[:int(1.4 * SR)], 0.4), -4), 0.1, 0.5), 0.6, 0.6), (tone(tuba, 'D2', 1.0, 0.4, 0.1, 0.7), 0.3, 0.5)], 0.5, NAVE), 0.46)
sound('hier-mort', mixed(7.2, [(cut(ARMOR, 4.85, 6.6, 80, 6000, -4, 0.02, 0.4), 0.2, 0.9), (cut(METAL, 0.34, 1.0, 90, 5000, -7), 0, 0.8), (cut(THUD, 0.5, 1.05, 30, 2600, -9), 1.3, 0.9), (fades(pitch(level(breath, 0.4), -4), 0.2, 1.6), 1.6, 0.7)] + [(tone(piano, k, 1.6, 0.35, 0.003, 1.0), 2.6 + i * 0.7, 0.8 - i * 0.05) for i, k in enumerate(('A4', 'C5', 'B4', 'E4'))] + [(tone(horn, 'A3', 2.4, 0.35, 0.8, 1.6), 3.4, 0.4)], 0.55, NAVE), 0.54)

# --- Le petit monde -----------------------------------------------------------------------
for a, b in (('F3', 'A3'), ('C4', 'F3'), ('A3', 'C4')):    # le facteur parle comme un cor de poste
    sound('parle-facteur', mixed(0.9, [(tone(muted, a, 0.10, 0.35, 0.02, 0.07), 0, 1), (tone(muted, a, 0.07, 0.35, 0.02, 0.05), 0.13, 0.8), (tone(muted, b, 0.16, 0.35, 0.02, 0.12), 0.22, 0.9)], 0.3), 0.18)
for a, b in (('B3', 'A3'), ('F#3', 'B3'), ('D4', 'B3')):   # la lampiste : une clarinette grave, à voix basse
    sound('parle-lampiste', mixed(1.0, [(tone(clarinet, a, 0.18, 0.35, 0.05, 0.12), 0, 1), (tone(clarinet, b, 0.26, 0.3, 0.06, 0.2), 0.2, 0.8)], 0.4), 0.2)
for a in (0.6, 1.5, 2.6):                                  # le souffleur souffle : on ne l'entend presque pas
    sound('parle-souffleur', mixed(1.0, [(fades(pitch(level(ghost[int(a * SR):int((a + 0.4) * SR)], 0.4), 3), 0.03, 0.15), 0, 1), (tone(flute, 'E4', 0.2, 0.2, 0.05, 0.12), 0, 0.4)], 0.3), 0.18)
for a, b in (('D4', 'A4'), ('A4', 'F4'), ('G4', 'D4')):    # le chef de chœur donne le la
    sound('parle-chef', mixed(1.1, [(tone(viola, a, 0.2, 0.35, 0.04, 0.12), 0, 1), (tone(viola, b, 0.3, 0.35, 0.04, 0.2), 0.2, 0.9)], 0.4), 0.2)

# --- Les pas ----------------------------------------------------------------------------------
walk = band(take(792077), low=70, high=7000)
starts = onsets(walk, 0.4)


def tread(name, ident, spots, long, low, high, peak, semi, body):
    for i, at in enumerate(spots):
        own = fades(level(walk[starts[2 + i % 6]:][:int(0.3 * SR)], 0.5))
        sound(name, mixed(0.6, [(cut(ident, at - 0.01, at + long, low, high, semi, 0.012, 0.10), 0, 1), (own, 0, body)], 0.16), peak)


tread('step-fer', 669095, (4.05, 5.15, 6.23, 6.72, 7.21), 0.28, 160, 6500, 0.21, -2, 0.4)
tread('step-bois', 764473, (0.21, 2.16, 3.38, 4.04, 5.31, 8.38), 0.26, 90, 5000, 0.22, 0, 0.3)

index = tape('heures', '80k', 2, SOUNDS, mono=True)
index_file(os.path.join(OUT, '../../src/core/sounds-heures.js'), index, 'treizieme-heure.py', 'LATE_SOUNDS')
print(len(index), 'bruitages')
