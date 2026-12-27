"""Rassemble toutes les textures du jeu pour la revue des modèles, dans un dossier et un zip.

    python3 tools/art/atlas.py [DOSSIER]        (atlas/ par défaut ; il faut Pillow et fonttools[woff])

Chaque planche part avec une fiche au format JSON d'Aseprite (découpe, durées, étiquettes, point
d'appui) et une planche contact annotée. Rien n'est redessiné ici : les PNG sont ceux du jeu.
"""
import json, re, shutil, subprocess, sys, tempfile
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
ART = ROOT / 'assets/art'
OUT = Path(sys.argv[1] if len(sys.argv) > 1 else ROOT / 'atlas').resolve()
CHECK, PAPER, INK, MIST, GOLD, LINE = ((70, 76, 100), (62, 68, 92)), (16, 18, 34), (244, 234, 208), (150, 162, 190), (255, 196, 90), (255, 106, 77)
BOSSES = ('gardien', 'reine', 'silence', 'devoreur', 'coeur', 'nourrice', 'horloger', 'allumeur', 'maitre-fil', 'hier', 'porion', 'terril', 'compagnie', 'colere', 'grisou', 'mains', 'grand-silence')
PEOPLE = ('scribe', 'enfant', 'passeur', 'mitaine', 'facteur', 'lampiste', 'souffleur', 'chef', 'galibot', 'trieuse', 'mere', 'aube', 'marcheurs')
GEAR = {'epee': 'l’Épée ancienne', 'spectrale': 'la Lame spectrale', 'lance': 'la Lance abyssale', 'faux': 'la Faux maudite',
        'ciseaux': 'les Ciseaux de Mitaine', 'marteau': 'le Marteau-cloche', 'plume': 'la Plume du Scribe', 'ombrelle': 'l’Ombrelle',
        'arc': 'l’Arc-harpe', 'rivelaine': 'la Rivelaine', 'encensoir': 'l’Encensoir', 'cadran': 'le Cadran tranchant', 'archet': 'l’Archet'}
WORDS = {'bg': 'Les Ruines Englouties', 'foret': 'La Forêt des Murmures', 'mines': 'Les Mines Oubliées', 'cathedrale': 'La Cathédrale Noire', 'lac': 'Le Lac des Âmes', 'royaume': 'Le Royaume Déchu', 'coeur': 'Le Cœur de l’Abîme', 'vents': 'Les Hauts Vents', 'rouage': 'Le Grand Rouage', 'ville': 'La Ville sans Fenêtres', 'theatre': 'Le Théâtre des Ombres', 'chambre': 'La Chambre', 'fosse': 'La Fosse 13', 'mer': 'La Mer Noire', 'corons': 'Les Corons', 'jadis': 'Les Corons, autrefois', 'clocher': 'Le Clocher', 'mure': 'Le Quartier Muré', 'envers': 'L’Envers', 'remontee': 'La Remontée'}


def fonts(tmp):
    from fontTools.ttLib import TTFont
    made = {}
    for cut in ('texte', 'titre'):
        font = TTFont(ROOT / f'assets/fonts/netherion-{cut}.woff2')
        font.flavor = None
        font.save(tmp / f'{cut}.ttf')
        made[cut] = tmp / f'{cut}.ttf'
    return ImageFont.truetype(str(made['texte']), 16), ImageFont.truetype(str(made['titre']), 48)


def save_json(path, data):
    path.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding='utf-8')


def aseprite(name, image, sheet, anims):
    """Fiche lisible par Aseprite, LibreSprite, Phaser, Godot… `pivot` = les pieds."""
    w, h, cols = sheet['width'], sheet['height'], image.width // sheet['width']
    speed = {i: a['fps'] for a in anims.values() for i in range(a['start'], a['start'] + a['count'])}
    total = max(a['start'] + a['count'] for a in anims.values())
    frames = [{'filename': f'{name} {i}', 'frame': {'x': i % cols * w, 'y': i // cols * h, 'w': w, 'h': h}, 'rotated': False, 'trimmed': False,
               'spriteSourceSize': {'x': 0, 'y': 0, 'w': w, 'h': h}, 'sourceSize': {'w': w, 'h': h}, 'duration': round(1000 / speed.get(i, 12))} for i in range(total)]
    tags = [{'name': k, 'from': a['start'], 'to': a['start'] + a['count'] - 1, 'direction': 'forward', **({} if a.get('loop') else {'repeat': '1'})} for k, a in anims.items()]
    pivot = {'name': 'pieds', 'keys': [{'frame': 0, 'bounds': {'x': 0, 'y': 0, 'w': w, 'h': h}, 'pivot': {'x': sheet['ox'], 'y': sheet['oy']}}]}
    return {'frames': frames, 'meta': {'image': f'{name}.png', 'format': 'RGBA8888', 'size': {'w': image.width, 'h': image.height}, 'scale': '1', 'frameTags': tags, 'slices': [pivot]}}


def backing(w, h, unit=8):
    """Damier assez clair pour lire un personnage sombre."""
    tile = Image.new('RGB', (unit * 2, unit * 2), CHECK[0])
    draw = ImageDraw.Draw(tile)
    draw.rectangle((unit, 0, unit * 2 - 1, unit - 1), fill=CHECK[1])
    draw.rectangle((0, unit, unit - 1, unit * 2 - 1), fill=CHECK[1])
    out = Image.new('RGB', (w, h))
    for y in range(0, h, unit * 2):
        for x in range(0, w, unit * 2): out.paste(tile, (x, y))
    return out


class Plate:
    """Une planche contact : on y pose des rangées, elle grandit toute seule."""
    def __init__(self, title, note, width):
        self.width, self.y, self.bits = width, 104, []
        self.title, self.note = title, note

    def add(self, x, y, picture): self.bits.append((x, y, picture))
    def text(self, x, y, words, color=INK): self.bits.append((x, y, (words, color)))

    def save(self, path):
        image = Image.new('RGB', (self.width, self.y + 24), PAPER)
        draw = ImageDraw.Draw(image)
        draw.fontmode = '1'
        draw.text((32, 18), self.title, font=TITLE, fill=GOLD)
        draw.text((34, 74), self.note, font=TEXT, fill=MIST)
        for x, y, bit in self.bits:
            if isinstance(bit, tuple): draw.text((x, y), bit[0], font=TEXT, fill=bit[1])
            else: image.paste(bit, (x, y))
        image.save(path, optimize=True)


def sized(image, scale): return image.resize((image.width * scale, image.height * scale), Image.NEAREST)


def cell(sprite, scale, foot=None):
    big = sized(sprite, scale)
    out = backing(big.width, big.height)
    if foot is not None: ImageDraw.Draw(out).line((0, foot * scale, big.width, foot * scale), fill=LINE)
    out.paste(big, (0, 0), big)
    return out


def contact(path, title, name, image, sheet, anims, width=2000):
    """Toutes les images d'une planche, une rangée par animation, le trait rouge aux pieds."""
    w, h, cols = sheet['width'], sheet['height'], image.width // sheet['width']
    frame = lambda i: image.crop((i % cols * w, i // cols * h, i % cols * w + w, i // cols * h + h))
    total = max(a['start'] + a['count'] for a in anims.values())
    boxes = [b for b in (frame(i).getbbox() for i in range(total)) if b]
    x0, y0, x1, y1 = max(0, min(b[0] for b in boxes) - 1), max(0, min(b[1] for b in boxes) - 1), min(w, max(b[2] for b in boxes) + 1), min(h, max(max(b[3] for b in boxes), sheet['oy']) + 2)
    scale = 2 if x1 - x0 < 130 else 1
    cw, ch, left = (x1 - x0) * scale, (y1 - y0) * scale, 230
    per = max(1, (width - left - 32) // (cw + 6))
    plate = Plate(title, f'{name}.png   {total} images de {w} × {h}, pieds en x {sheet["ox"]}, y {sheet["oy"]}   (agrandi × {scale}, marges coupées)', width)
    for key, a in anims.items():
        rows = -(-a['count'] // per)
        plate.text(34, plate.y + 2, key, GOLD)
        plate.text(34, plate.y + 24, f'{a["start"]} à {a["start"] + a["count"] - 1}')
        plate.text(34, plate.y + 46, f'{a["fps"]} images/s' + (', boucle' if a.get('loop') else ''), MIST)
        for n in range(a['count']):
            x, y = left + n % per * (cw + 6), plate.y + n // per * (ch + 24)
            plate.add(x, y, cell(frame(a['start'] + n).crop((x0, y0, x1, y1)), scale, sheet['oy'] - y0))
            plate.text(x + 2, y + ch + 2, str(a['start'] + n), MIST)
        plate.y += max(rows * (ch + 24), 70) + 12
    plate.save(path)


def shelf(plate, items, scale=2, gap=14):
    """Pose des images nommées côte à côte, à la ligne quand il n'y a plus la place."""
    x, line = 34, 0
    for name, sprite, foot in items:
        picture = cell(sprite, scale, foot)
        w = max(picture.width, int(TEXT.getlength(name)))
        if x > 34 and x + w > plate.width - 32: x, plate.y, line = 34, plate.y + line + 34, 0
        plate.add(x, plate.y, picture)
        plate.text(x, plate.y + picture.height + 3, name, MIST)
        x, line = x + w + gap, max(line, picture.height)
    plate.y += line + 44


def groups(props):
    """Les groupes du décor sont ceux de docs/ANIMOTION.md ; ce qui n'y est pas suit, par préfixe."""
    doc, made, left = (ROOT / 'docs/ANIMOTION.md').read_text(encoding='utf-8').split('## Décor')[1], [], dict(props)
    for title, names in re.findall(r'^\| ([^|]+?) \| (`.+?) \|$', doc, re.M):
        mine = [n for n in re.findall(r'`([\w-]+)`', names) if n in left]
        for n in mine: left.pop(n)
        if mine: made.append((title, mine))
    slabs = [n for n in left if n.startswith('platform-')]
    if slabs: made.append(('Plateformes des régions', slabs))
    rest = [n for n in left if n not in slabs]
    return made + ([('Autres', rest)] if rest else [])


def slug(words): return re.sub(r'[^a-z]+', '-', words.lower().replace('œ', 'oe').translate(str.maketrans('éèêàâîôûç', 'eeeaaiouc'))).strip('-')


def main(tmp):
    subprocess.run(['node', str(ROOT / 'tools/art/atlas-dump.mjs'), str(tmp)], check=True, cwd=ROOT)
    info = json.loads((tmp / 'fiche.json').read_text(encoding='utf-8'))
    art = info['art']
    doc = (ROOT / 'docs/ANIMOTION.md').read_text(encoding='utf-8')
    names = {key: title.strip('* ') for title, key in re.findall(r'^\| (.+?), `([\w-]+)\.png` \|', doc, re.M)}
    if OUT.exists(): shutil.rmtree(OUT)
    for d in ('planches', 'personnages', 'garde-robe', 'ennemis', 'boss', 'decor', 'fonds', 'salles', 'effets', 'icones'): (OUT / d).mkdir(parents=True)

    # Personnages, ennemis et boss
    crew = []
    def sheet(folder, name, title, fiche, anims, number):
        image = Image.open(ART / f'{name}.png').convert('RGBA')
        shutil.copy(ART / f'{name}.png', OUT / folder / f'{name}.png')
        save_json(OUT / folder / f'{name}.json', aseprite(name, image, fiche, anims))
        contact(OUT / 'planches' / f'{number}-{name}.png', title, name, image, fiche, anims, 2400 if fiche['width'] > 130 else 2000)
        return image
    pose = lambda image, f, a: image.crop((lambda i, c: (i % c * f['width'], i // c * f['height'], i % c * f['width'] + f['width'], i // c * f['height'] + f['height']))(a['start'], image.width // f['width']))
    eon = art['eon']
    crew.append(('Eon', pose(sheet('personnages', 'eon', 'Eon', eon, eon['anims'], '01'), eon, eon['anims']['idle']), eon))
    for weapon, words in GEAR.items():
        sheet('personnages', f'coups-{weapon}', f'Eon frappe avec {words}', art['arms'][weapon], art['arms'][weapon]['anims'], '02')
        sheet('personnages', f'eon-{weapon}', f'Eon avec {words}', art['carry'], eon['anims'], '03')
    sheet('garde-robe', 'familiers', 'Les compagnons', art['pets'], art['pets']['anims'], '03')
    hats = art['hats']
    for hat in hats['order']: shutil.copy(ART / f'coiffe-{hat}.png', OUT / 'garde-robe' / f'coiffe-{hat}.png')
    rack = Image.open(ART / 'coiffes.png').convert('RGBA')
    plate = Plate('Les coiffes', f"Une vue de chacune, agrandie × 4. La planche complète de chaque coiffe a {hats['attitudes']} inclinaisons et {hats['swings']} temps de balancement.", 2000)
    side, cols = hats['size'], rack.width // hats['size']
    spots = [(i % cols * side, i // cols * side) for i in range(len(hats['order']))]
    shelf(plate, [(hat, rack.crop((x, y, x + side, y + side)), hats['oy']) for hat, (x, y) in zip(hats['order'], spots)], 4)
    plate.save(OUT / 'planches/03-coiffes.png')
    for name, fiche in art['foes'].items():
        folder, number = ('boss', '06') if name in BOSSES else ('personnages', '04') if name in PEOPLE else ('ennemis', '05')
        image = sheet(folder, name, names.get(name, name), fiche, fiche['anims'], number)
        crew.append((names.get(name, name), pose(image, fiche, fiche['anims'].get('sway' if name == 'fouisseur' else 'idle') or next(iter(fiche['anims'].values()))), fiche))        # le fouisseur dort sous terre

    # Tout le monde à la même échelle
    plate = Plate('Tout le monde, à la même échelle', 'Une pose par modèle, agrandie × 2. Le trait rouge passe aux pieds.', 2000)
    order = sorted(crew, key=lambda c: (c[0] != 'Eon', c[1].height))
    tight = []
    for title, sprite, fiche in order:
        box = sprite.getbbox()
        low = max(box[3], fiche['oy'] + 1)
        tight.append((title, sprite.crop((box[0] - 2, box[1] - 2, box[2] + 2, low + 1)), fiche['oy'] - box[1] + 2))
    shelf(plate, tight)
    plate.save(OUT / 'planches/00-tout-le-monde.png')

    # Décor : la planche d'origine, sa fiche, et chaque modèle à part
    props, big = art['props'], Image.open(ART / 'props.png').convert('RGBA')
    shutil.copy(ART / 'props.png', OUT / 'decor/_tout.png')
    cut = {n: big.crop((p['x'], p['y'], p['x'] + p['w'], p['y'] + p['h'])) for n, p in props.items()}
    listing = {'frames': {}, 'meta': {'image': '_tout.png', 'size': {'w': big.width, 'h': big.height}, 'scale': '1'}}
    plate = Plate('Décor', f'{len(props)} modèles, agrandis × 2. Le trait rouge est le point d’appui : pied, clou ou crochet.', 2400)
    for title, mine in groups(props):
        folder = OUT / 'decor' / slug(title)
        folder.mkdir(exist_ok=True)
        plate.text(34, plate.y, title, GOLD)
        plate.y += 26
        for n in mine:
            p = props[n]
            cut[n].save(folder / f'{n}.png', optimize=True)
            listing['frames'][n] = {'frame': {'x': p['x'], 'y': p['y'], 'w': p['w'], 'h': p['h']}, 'rotated': False, 'trimmed': False, 'sourceSize': {'w': p['w'], 'h': p['h']}, 'pivot': {'x': p['ox'] / p['w'], 'y': p['oy'] / p['h']}, 'appui': [p['ox'], p['oy']], 'groupe': title}
        shelf(plate, [(n, cut[n], props[n]['oy']) for n in mine])
    save_json(OUT / 'decor/_tout.json', listing)
    plate.save(OUT / 'planches/07-decor.png')

    # Fonds et salles
    plate = Plate('Fonds', 'Du ciel aux silhouettes proches. À droite, les plans superposés comme dans le jeu.', 2400)
    for region in info['scenery'].values():
        files = [region[k] for k in ('sky', 'far', 'mid', 'near') if region.get(k)]
        plate.text(34, plate.y, WORDS[region['sky'].split('-')[0]], GOLD)
        plate.y += 26
        whole, x = Image.new('RGBA', (640, 360)), 34
        for n in files:
            image = Image.open(ART / f'{n}.png').convert('RGBA')
            shutil.copy(ART / f'{n}.png', OUT / 'fonds' / f'{n}.png')
            whole.alpha_composite(image.crop((0, 0, 640, image.height)), (0, 360 - image.height))
            small = image.resize((image.width * 9 // 20, image.height * 9 // 20), Image.NEAREST)
            plate.add(x, plate.y, cell(small, 1))
            plate.text(x, plate.y + 164, f'{n}   {image.width} × {image.height}', MIST)
            x += small.width + 12
        plate.add(2400 - 32 - 288, plate.y, whole.resize((288, 162), Image.NEAREST).convert('RGB'))
        plate.y += 200
    shutil.copy(ART / 'bg-city.png', OUT / 'fonds/bg-city.png')
    plate.save(OUT / 'planches/08-fonds.png')
    for room in info['rooms']:
        for n in (f'terrain-{room["id"]}', f'wall-{room["id"]}', *room['covers']): shutil.copy(ART / f'{n}.png', OUT / 'salles' / f'{n}.png')

    # Ce que le jeu dessine lui-même
    plate = Plate('Effets et icônes', 'Dessinés par le code au démarrage : ils n’existent pas en fichier dans le jeu. Lueurs et brumes sont ici sur damier, elles s’ajoutent à l’image en jeu.', 2400)
    shown = {'icones': [], 'coups': [], 'effets': [], 'lierre': []}
    for d in info['drawn']:
        key, image = d['key'], Image.open(tmp / d['file']).convert('RGBA')
        if key.startswith(('column-', 'chain-')) or key == 'ghost' or image.width < 3: continue      # montés à partir d'autres modèles
        if key.startswith('ivy-'): d = {**d, 'width': image.width, 'height': image.height, 'count': 1}
        image.save(OUT / d['kind'] / f'{key}.png', optimize=True)
        if d['count'] > 1: save_json(OUT / d['kind'] / f'{key}.json', {'image': f'{key}.png', 'frame': [d['width'], d['height']], 'count': d['count']})
        kind = 'icones' if d['kind'] == 'icones' else 'coups' if key.startswith('slash-') else 'lierre' if key.startswith('ivy-') else 'effets'
        shown[kind].append((key, image if image.width < 700 else image.crop((0, 0, 700 // d['width'] * d['width'], image.height)), None))
    for kind, title, scale in (('icones', 'Icônes', 4), ('effets', 'Effets', 1), ('coups', 'Traînées des coups', 1), ('lierre', 'Lierre de chaque région', 2)):
        plate.text(34, plate.y, title, GOLD)
        plate.y += 26
        shelf(plate, shown[kind], scale)
    plate.save(OUT / 'planches/09-effets-et-icones.png')

    # Palette
    ramps = [[f'{c:06x}' for c in r['colors']] for _, r in sorted(info['ramps'].items(), key=lambda kv: int(kv[0]))]
    labels = {int(n): t.strip() for n, t in re.findall(r"^  (\d+): r\(.*?//\s*(.+)$", (ROOT / 'tools/art/ramps.js').read_text(encoding='utf-8'), re.M)}
    colors = list(dict.fromkeys(c for r in ramps for c in r))
    (OUT / 'palette.hex').write_text('\n'.join(colors) + '\n')
    (OUT / 'palette.gpl').write_text('GIMP Palette\nName: Netherion\nColumns: 8\n#\n' + ''.join(f'{int(c[:2], 16):3} {int(c[2:4], 16):3} {int(c[4:], 16):3}\t{c}\n' for c in colors))
    plate = Plate('Palette', f'{len(colors)} couleurs, rangées par matière, du sombre au clair.', 1100)
    for (n, r) in sorted(info['ramps'].items(), key=lambda kv: int(kv[0])):
        for i, c in enumerate(r['colors']): plate.add(34 + i * 62, plate.y, Image.new('RGB', (62, 34), (c >> 16, c >> 8 & 255, c & 255)))
        plate.text(640, plate.y + 9, labels.get(int(n), ''))
        plate.y += 40
    plate.save(OUT / 'planches/10-palette.png')
    shutil.copy(ROOT / 'tools/art/atlas-lisezmoi.md', OUT / 'LISEZMOI.md')
    shutil.copy(ROOT / 'docs/ANIMOTION.md', OUT / 'ANIMOTION.md')
    archive = shutil.make_archive(str(OUT.with_name('netherion-atlas')), 'zip', OUT.parent, OUT.name)
    files = [f for f in OUT.rglob('*') if f.is_file()]
    print(f'{len(files)} fichiers dans {OUT}\n{archive} : {Path(archive).stat().st_size / 1e6:.1f} Mo')


with tempfile.TemporaryDirectory() as folder:
    TEXT, TITLE = fonts(Path(folder))
    main(Path(folder))
