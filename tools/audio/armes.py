"""Les bruits des cinq armes neuves, du Treizième Coup et des quatre pouvoirs neufs.

    python3 tools/audio/armes.py CHEMIN/VSCO-2-CE-SFZ DOSSIER_DES_PRISES CHEMIN/big-rusty-drums

De vraies cordes, une vraie harpe, un vrai pic de mineur, une vraie chaîne (voir assets/audio/CREDITS.md).
Écrit armes.mp3 et src/core/sounds-armes.js.
"""
import os
import sys

import numpy as np

from atelier import NAVE, SOUNDS, SR, band, cut, fades, index_file, level, mixed, pitch, sound, strike, take, tape
from compose import OUT, glock, harp, n, solo, violin_spic
from regions import cello_pizz, tubular, violin_pizz, violin_trem

DRUMS = sys.argv[3]
SWING, WHOOSH, SWOOP, THUD, RUBBLE, SNAP, METAL = 840716, 443466, 263595, 646664, 884958, 395370, 522701
PICKHALL, STONE, PICK, CHAIN, IGNITE, FIRE, GEARS, TICK, CRUMBLE, BOOM, BELL = 269696, 431019, 233633, 55034, 687010, 836535, 581257, 790019, 348954, 762819, 321628

spic, low_pizz, pizz, trem = violin_spic, cello_pizz, violin_pizz, violin_trem


def note(inst, name, dur, gain, attack=0.001, release=0.6):
    return level(inst.note(n(name) if isinstance(name, str) else name, dur, attack=attack, release=release), gain)


def drum(path, semi=0.0, b=0.9, low=30, high=12000, end=0.3):
    x = take(f'{DRUMS}/Samples/{path}', 0, b, '')
    x = x[max(0, int(np.argmax(np.abs(x).max(axis=1) > np.abs(x).max() * 0.05)) - 40):]
    return fades(level(pitch(band(x, low=low, high=high), semi), 0.8), 0.0008, end)


def kick(rr, semi=0):
    return drum(f'kick_24/kick/kick/k_vl9_rr{rr}.flac', semi)


def backwards(x):
    return fades(x[::-1].copy(), 0.05, 0.02)


# --- L'Arc-harpe : la corde part avec la flèche. Le jeu la transpose, note après note --------------------
for gain in (0.9, 0.8):
    sound('harpe', mixed(1.5, [(note(harp, 'C5', 1.0, gain), 0, 1), (note(harp, 'C4', 0.8, 0.4), 0.002, 0.6), (cut(SWOOP, 0.62, 0.80, 400, 8000, 4, 0.004), 0.01, 0.3)], 0.35), 0.36)
for semi in (5, 7):
    sound('swing-arc', mixed(0.4, [(cut(SWING, 0.08, 0.42, 500, 7000, semi, 0.04), 0, 0.7), (cut(664929, 0.3, 0.6, 200, 4000, 0), 0, 0.5)], 0.15), 0.1)

# --- La Rivelaine : le fer, la pierre qui se fend, et tout qui éclate ---------------------------------------
for semi in (-5, -7, -6):
    sound('swing-rivelaine', mixed(0.6, [(cut(SWING, 0.05, 0.42, 120, 4800, semi, 0.04, 0.15), 0, 1), (cut(WHOOSH, 0.62, 0.98, 300, 5000, semi + 3, 0.06), 0.03, 0.4)], 0.2), 0.28)
for semi in (0, 2, -2):
    sound('fele', mixed(0.7, [(cut(PICK, 0.0, 0.25, 300, 9000, semi + 4, 0.001), 0, 1), (cut(CRUMBLE, 0.1, 0.4, 600, 9000, semi + 5, 0.002), 0.01, 0.6)], 0.2), 0.32)
for rr, semi in ((1, -2), (2, -4)):
    sound('brise', mixed(1.7, [(kick(rr, semi), 0, 1), (cut(PICKHALL, 0.0, 0.9, 150, 8000, semi, 0.001, 0.4), 0, 0.8), (cut(RUBBLE, 0.3, 1.4, 120, 7000, semi + 3, 0.004, 0.6), 0.03, 0.9), (cut(CRUMBLE, 0.0, 0.8, 200, 9000, semi), 0.02, 0.7)], 0.32), 0.56)

# --- L'Encensoir : la chaîne qui file, le feu qui prend -----------------------------------------------------
for semi, at in ((2, 0.5), (0, 1.1), (4, 0.8)):
    sound('swing-encensoir', mixed(0.7, [(cut(SWING, 0.05, 0.42, 120, 4200, semi - 7, 0.06, 0.2), 0, 1), (cut(CHAIN, at, at + 0.45, 500, 8000, semi + 3, 0.02, 0.2), 0, 0.55)], 0.22), 0.28)
for semi in (0, 3):
    sound('embrase', mixed(1.1, [(cut(IGNITE, 0.28, 1.0, 120, 7500, semi, 0.004, 0.4), 0, 1), (cut(FIRE, 1.0, 1.8, 300, 8000, 0, 0.05, 0.4), 0.1, 0.4)], 0.2), 0.36)

# --- Le Cadran : une lame ronde qui chante, et un cran d'horloge quand il rentre ------------------------------
for semi in (3, 5, 4):
    sound('swing-cadran', mixed(0.5, [(cut(SWING, 0.08, 0.42, 400, 8000, semi, 0.02), 0, 1), (cut(METAL, 0.34, 0.6, 1500, 11000, semi + 5, 0.01, 0.2), 0.02, 0.25)], 0.2), 0.24)
for semi in (0, 1):
    sound('cadran-part', mixed(1.3, [(cut(WHOOSH, 0.55, 0.98, 300, 8000, semi + 5, 0.01, 0.2), 0, 1), (cut(GEARS, 0.2, 1.0, 400, 8000, semi + 7, 0.01, 0.4), 0.02, 0.6), (note(glock, 'E6', 0.8, 0.4, release=0.8), 0, 0.5)], 0.3), 0.36)
sound('cadran-pris', mixed(0.7, [(cut(METAL, 0.34, 0.7, 200, 7000, -2, 0.001, 0.2), 0, 0.8), (cut(TICK, 0.0, 0.3, 300, 9000, -5, 0.001), 0.01, 1), (cut(THUD, 0.0, 0.25, 60, 1800), 0, 0.5)], 0.2), 0.38)

# --- L'Archet : des coups d'archet, et la corde pincée quand on est en mesure ------------------------------------
for name in ('D5', 'A4', 'E5', 'G4'):
    sound('swing-archet', mixed(0.6, [(note(spic, name, 0.25, 0.7), 0, 0.8), (cut(SWING, 0.08, 0.42, 500, 9000, 7, 0.01), 0, 0.55)], 0.25), 0.25)
sound('pizz', mixed(0.9, [(note(pizz, 'D5', 0.6, 0.9), 0, 1), (note(low_pizz, 'D3', 0.6, 0.7), 0, 0.7), (note(glock, 'D7', 0.4, 0.25), 0, 0.5)], 0.3), 0.42)

# --- La relève : une arme s'efface, l'autre claque --------------------------------------------------------------------
for rr, semi in ((1, 0), (2, 2)):
    sound('releve', mixed(0.9, [(cut(METAL, 0.34, 0.9, 250, 9000, semi + 2, 0.001, 0.3), 0, 0.9), (drum(f'crash_17/choke/oh/cr_choke_rr{rr}.flac', semi, 0.6, 300, 14000, 0.2), 0, 0.6), (kick(rr, 2), 0, 0.6), (note(glock, 'A6', 0.4, 0.4), 0.02, 0.5)], 0.25), 0.42)

# --- Le Treizième Coup : midi se remplit, puis l'horloge frappe une fois de trop -----------------------------------------
sound('midi', mixed(3.0, [(note(tubular, 'C5', 2.2, 0.6, release=1.2), 0, 0.8), (cut(TICK, 0.0, 0.3, 300, 9000, -4, 0.001), 0, 1), (note(glock, 'G6', 0.9, 0.4), 0.12, 0.6), (note(glock, 'C7', 1.0, 0.4), 0.24, 0.6)], 0.45, NAVE), 0.42)
sound('treizieme', mixed(5.2, [(kick(3, -5), 0, 1), (kick(4, -9), 0.02, 0.8), (cut(BELL, 0.0, 4.2, 60, 6000, -5, 0.001, 2.0), 0, 1), (note(tubular, 'C4', 3.4, 0.7, release=1.6), 0, 0.8), (note(tubular, 'F#4', 3.0, 0.4, release=1.6), 0.002, 0.4),
                               (cut(BOOM, 0.0, 2.6, 40, 4000, -3, 0.001, 1.4), 0, 0.7), (strike(n('C2'), 2.0, 0.8), 0, 0.9), (drum('china_18/choke/oh/cn_choke_rr1.flac', -3, 0.8, 200, 12000), 0, 0.6)], 0.45, NAVE), 0.8)

# --- La Gerbe : l'arpège monte, et le sol avec ------------------------------------------------------------------------------
for root in (0, 2):
    rise = [(level(harp.note(n(k) + root, 0.9, attack=0.001, release=0.7), 0.7), i * 0.045, 0.8) for i, k in enumerate(('D4', 'A4', 'D5', 'F5', 'A5', 'D6'))]
    sound('gerbe', mixed(2.0, [*rise, (cut(IGNITE, 0.28, 0.9, 200, 6000, -3, 0.004, 0.3), 0, 0.5), (level(trem.note(n('D6') + root, 0.5, attack=0.1, release=0.4), 0.3), 0.1, 0.6), (strike(n('D2'), 0.9, 0.6), 0, 0.7)], 0.4), 0.46)

# --- Le Glas : il tombe, il sonne ----------------------------------------------------------------------------------------------
sound('glas-chute', mixed(0.8, [(backwards(cut(BELL, 0.0, 0.6, 100, 5000, 0, 0.001, 0.2)), 0, 0.8), (cut(WHOOSH, 0.4, 0.98, 120, 5000, -4, 0.02, 0.1), 0, 1)], 0.2), 0.36)
for rr, semi in ((1, 0), (3, -2)):
    sound('glas-choc', mixed(3.2, [(kick(rr, -4), 0, 1), (cut(BELL, 0.0, 2.6, 70, 6000, semi - 2, 0.001, 1.4), 0, 0.9), (note(tubular, 'G4', 2.0, 0.5, release=1.0), 0, 0.5), (cut(RUBBLE, 0.3, 1.3, 80, 5000, -3, 0.004, 0.6), 0.03, 0.6), (strike(n('G1'), 1.4, 0.7), 0, 0.8)], 0.38), 0.6)
sound('dalle', mixed(2.4, [(kick(2, -6), 0, 0.8), (cut(STONE, 0.0, 0.5, 60, 6000, -5, 0.001, 0.2), 0, 1), (cut(RUBBLE, 0.2, 2.2, 60, 6500, -2, 0.004, 1.0), 0.04, 1), (cut(CRUMBLE, 0.0, 1.2, 150, 8000, -3, 0.004, 0.5), 0.12, 0.7)], 0.35), 0.58)

# --- La Faille : l'air se déchire, puis se recoud ----------------------------------------------------------------------------------
tear = cut(SNAP, 0.06, 0.5, 300, 9000, -4, 0.002, 0.2)
sound('faille-ouvre', mixed(1.7, [(tear, 0, 0.9), (backwards(note(trem, 'Eb5', 0.6, 0.5, 0.05, 0.4)), 0, 0.6), (level(trem.note(n('A4'), 0.9, attack=0.02, release=0.6), 0.4), 0.1, 0.7), (note(glock, 'Eb6', 0.7, 0.3), 0.08, 0.5)], 0.4), 0.38)
sound('faille-ferme', mixed(1.6, [(backwards(tear), 0, 0.9), (tear, 0.2, 1), (cut(METAL, 0.34, 1.0, 300, 9000, 1, 0.001, 0.4), 0.2, 0.7), (kick(2, 0), 0.2, 0.8), (level(trem.note(n('D5'), 0.5, attack=0.01, release=0.5), 0.4), 0.2, 0.6)], 0.35), 0.5)

# --- Le Ricochet : le monde retient son souffle, puis tout part dans les deux sens -----------------------------------------------------
sound('ricochet-pret', mixed(1.2, [(backwards(note(harp, 'E5', 0.5, 0.6)), 0, 0.8), (note(low_pizz, 'E3', 0.7, 0.7), 0, 0.7), (level(solo.note(n('E6'), 0.6, attack=0.1, release=0.4), 0.25), 0, 0.6)], 0.4), 0.34)
for semi in (0, 2):
    sound('ricochet', mixed(1.4, [(note(low_pizz, 'E2', 0.8, 0.9), 0, 1), (level(pizz.note(n('E5') + semi, 0.6, attack=0.001, release=0.5), 0.8), 0, 0.9), (level(harp.note(n('B5') + semi, 0.9, attack=0.001, release=0.7), 0.6), 0.03, 0.7), (cut(WHOOSH, 0.62, 0.98, 250, 8000, 2 + semi, 0.004, 0.2), 0, 0.8), (kick(1, 4), 0, 0.5)], 0.32), 0.48)

index = tape('armes', '80k', 7, SOUNDS, mono=True)
index_file(os.path.join(OUT, '../../src/core/sounds-armes.js'), index, 'armes.py', 'ARM_SOUNDS')
print(len(index), 'bruitages', round(sum(len(x) for v in SOUNDS.values() for x in v) / SR), 's')
