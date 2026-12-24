#!/usr/bin/env python3
"""Fabrique les deux polices de Nétherion à partir de texte.txt et titre.txt.

    pip install fonttools brotli
    python3 tools/font/build.py

Chaque lettre devient une grille de pixels, puis un contour vectoriel : la
police reste nette à toutes les tailles. Les lettres accentuées sont composées.
"""
import math
import re
from pathlib import Path

from fontTools.feaLib.builder import addOpenTypeFeaturesFromString
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen

HERE = Path(__file__).parent
OUT = HERE.parent.parent / 'assets' / 'fonts'
UNIT = 64                                   # unités de police par pixel
ACCENTED = {
    '´': 'éÉáÁíÍóÓúÚ', '`': 'àÀèÈùÙìÌòÒ', '^': 'âÂêÊîÎôÔûÛ', '¨': 'äÄëËïÏöÖüÜÿŸ', '¸': 'çÇ', '~': 'ñÑãÃõÕ',
}
BASES = dict(zip('éÉáÁíÍóÓúÚàÀèÈùÙìÌòÒâÂêÊîÎôÔûÛäÄëËïÏöÖüÜÿŸçÇñÑãÃõÕ', 'eEaAıIoOuUaAeEuUıIoOaAeEıIoOuUaAeEıIoOuUyYcCnNaAoO'))


def blocks(name):
    """Lit un fichier de lettres : (nom, réglages, lignes)."""
    head, rows = None, []
    for line in (HERE / name).read_text(encoding='utf-8').splitlines():
        found = re.fullmatch(r'= (\S+)((?: +[-+.\d]+)?)', line)
        if found:
            if head:
                yield (*head, rows)
            head, rows = (found[1], found[2].strip()), []
        elif head and line and not re.match(r'[A-ZÉ]', line):
            rows.append(line)
    yield (*head, rows)


# --- Coupe Texte : des pixels, tels quels ------------------------------------------

def read_text():
    glyphs = {}
    for name, shift, rows in blocks('texte.txt'):
        base = int(shift or 0)
        cells = {(x, len(rows) - 1 - y + base) for y, row in enumerate(rows) for x, c in enumerate(row) if c == '#'}
        glyphs[name] = (cells, max(len(r) for r in rows) + 1)
    return glyphs


# --- Coupe Titre : une plume large qui suit des traits -------------------------------

FINE = 5                                    # sous-pixels par côté

def sweep(points, length, angle, hits):
    dx, dy = math.cos(angle) * length / 2, math.sin(angle) * length / 2
    across = [i / 24 * 2 - 1 for i in range(25)]
    for (x0, y0), (x1, y1) in zip(points, points[1:]):
        n = max(1, int(math.hypot(x1 - x0, y1 - y0) * 12))
        for i in range(n + 1):
            x, y = x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n
            for k in across:
                for ox, oy in ((-.22, -.22), (.22, .22), (.22, -.22), (-.22, .22)):
                    hits.add((math.floor((x + dx * k + ox) * FINE), math.floor((y + dy * k + oy) * FINE)))


def read_title():
    glyphs = {}
    for name, width, rows in blocks('titre.txt'):
        hits = set()
        for row in rows:
            style = row[0] if row[0] in '~!' else ''
            points = [tuple(map(float, p.split(','))) for p in row.lstrip('~!').split()]
            sweep(points, {'~': 0.5, '!': 1.9}.get(style, 3.3), math.radians(-42 if style == '!' else 42), hits)
        count = {}
        for x, y in hits:
            cell = (x // FINE, y // FINE)
            count[cell] = count.get(cell, 0) + 1
        glyphs[name] = ({c for c, n in count.items() if n >= FINE * FINE * 0.44}, round(float(width)))
    return glyphs


# --- Des pixels au contour --------------------------------------------------------------

def outline(cells):
    """Suit le bord des pixels, le plein toujours à droite (sens TrueType)."""
    edges = {}
    for x, y in cells:
        for inside, a, b in (((x, y + 1), (x, y + 1), (x + 1, y + 1)), ((x + 1, y), (x + 1, y + 1), (x + 1, y)),
                             ((x, y - 1), (x + 1, y), (x, y)), ((x - 1, y), (x, y), (x, y + 1))):
            if inside not in cells:
                edges.setdefault(a, []).append(b)
    loops = []
    while edges:
        start = at = min(edges)
        loop, heading = [], None
        while True:
            options = edges[at]
            # À un coin partagé par deux pixels en diagonale, tourner à droite les garde séparés.
            if heading and len(options) > 1:
                options.sort(key=lambda b: heading[0] * (b[1] - at[1]) - heading[1] * (b[0] - at[0]))
            to = options.pop(0)
            if not options:
                del edges[at]
            way = (to[0] - at[0], to[1] - at[1])
            if way != heading:
                loop.append(at)
            heading, at = way, to
            if at == start:
                break
        if len(loop) > 2 and (loop[1][0] - loop[0][0]) * heading[1] == (loop[1][1] - loop[0][1]) * heading[0]:
            loop.pop(0)
        loops.append(loop)
    return loops


def compose(glyphs, lift):
    """Ajoute les lettres accentuées ; `lift(base)` remonte l'accent au-dessus des capitales."""
    for mark, letters in ACCENTED.items():
        if mark not in glyphs:
            continue
        shape, _ = glyphs[mark]
        left, right = min(x for x, _ in shape), max(x for x, _ in shape) + 1
        for letter in letters:
            base = BASES[letter]
            cells, width = glyphs[base]
            under = mark == '¸'
            ink = [x for x, y in cells if under or y >= max(y for _, y in cells) - 3]
            middle = (min(x for x, _ in cells) + max(x for x, _ in cells) + 1) / 2 if under or base not in 'ı' else (min(ink) + max(ink) + 1) / 2
            dx, dy = round(middle - (left + right) / 2 + 0.01), 0 if under else lift(base)
            glyphs[letter] = (cells | {(x + dx, y + dy) for x, y in shape}, width)


def build(family, glyphs, ascent, descent, em, space, kern):
    names = {c: f'uni{ord(c):04X}' for c in glyphs if c not in ACCENTED}
    order = ['.notdef', 'space', *names.values()]
    fb = FontBuilder(em * UNIT, isTTF=True)
    fb.setupGlyphOrder(order)
    cmap = {ord(c): n for c, n in names.items()}
    cmap |= {32: 'space', 0xA0: 'space', 0x202F: 'space'}
    fb.setupCharacterMap(cmap)
    drawn, metrics = {}, {'space': (space * UNIT, 0), '.notdef': (space * UNIT, 0)}
    for name in ('.notdef', 'space'):
        drawn[name] = TTGlyphPen(None).glyph()
    for c, n in names.items():
        cells, width = glyphs[c]
        pen = TTGlyphPen(None)
        for loop in outline(cells):
            pen.moveTo((loop[0][0] * UNIT, loop[0][1] * UNIT))
            for x, y in loop[1:]:
                pen.lineTo((x * UNIT, y * UNIT))
            pen.closePath()
        drawn[n] = pen.glyph()
        metrics[n] = (width * UNIT, min(x for x, _ in cells) * UNIT)
    fb.setupGlyf(drawn)
    fb.setupHorizontalMetrics(metrics)
    fb.setupHorizontalHeader(ascent=ascent * UNIT, descent=-descent * UNIT)
    fb.setupNameTable({'familyName': family, 'styleName': 'Regular', 'version': 'Version 1.0', 'copyright': 'Dessinée pour le jeu Nétherion.'})
    fb.setupOS2(version=4, sTypoAscender=ascent * UNIT, sTypoDescender=-descent * UNIT, sTypoLineGap=0, usWinAscent=ascent * UNIT, usWinDescent=descent * UNIT, fsSelection=0xC0)
    fb.setupPost()
    pairs = [f'pos [{" ".join(names[c] for c in a if c in names)}] [{" ".join(names[c] for c in b if c in names)}] {-by * UNIT};' for a, b, by in kern]
    addOpenTypeFeaturesFromString(fb.font, f'feature kern {{ {" ".join(pairs)} }} kern;')
    OUT.mkdir(parents=True, exist_ok=True)
    slug = family.lower().replace('é', 'e').replace(' ', '-')
    fb.font.flavor = 'woff2'
    fb.save(OUT / f'{slug}.woff2')
    print(f'{slug}.woff2  {len(names)} signes  {(OUT / f"{slug}.woff2").stat().st_size / 1024:.1f} ko')


LOW = 'aàâäcçeèéêëoôöœæ'
text = read_text()
# x : 7 pixels ; capitales : 10. Les accents du fichier sont dessinés à partir de 0.
for mark in '´`^¨~':
    text[mark] = ({(x, y + 8) for x, y in text[mark][0]}, 0)
text['¸'] = ({(x, y - 3) for x, y in text['¸'][0]}, 0)
compose(text, lambda base: 3 if base.isupper() else 0)
build('Nétherion Texte', text, 13, 4, 16, 4, [('TFVWY', LOW + '.,…', 1), ('L', 'TVWY’', 1), ('rf', '.,', 1), ('P', '.,aà', 1)])

title = read_title()
compose(title, lambda base: 6 if base.isupper() else 0)
build('Nétherion Titre', title, 23, 7, 28, 6, [('TFVWY', LOW + '.,', 1), ('L', 'TVWY’', 2)])
