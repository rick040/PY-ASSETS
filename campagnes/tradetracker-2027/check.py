"""Nabewerking en checklist voor de TradeTracker-banners.

Draai na build.mjs:  python3 -I check.py [Locatie] [doelgroep]

1. PNG naar RGB (geen transparantie), JPG (kwaliteit 88, 4:4:4) uit dezelfde PNG.
2. Checklist per banner: pixelmaat, kleuren uit tokens.json, verboden tekens en woorden,
   minimale lettergrootte, contrast, tekst binnen de banner, Ubuntu geladen, snippet met placeholder.
3. banners.md (tabel) en check/checklist.md, contactvel per locatie en doelgroep.
"""
import json
import os
import re
import sys

from PIL import Image, ImageDraw, ImageFont

DIR = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(DIR, '..', '..'))
tokens = json.load(open(os.path.join(ROOT, 'tokens.json')))
data = json.load(open(os.path.join(DIR, 'banners.json')))
report = json.load(open(os.path.join(DIR, 'check', 'report.json')))

only_loc = sys.argv[1] if len(sys.argv) > 1 else None
only_dg = sys.argv[2] if len(sys.argv) > 2 else None


def hex2rgb(h):
    h = h.lstrip('#')
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


# Toegestane kleuren: merkkleuren uit handboek 1.3, wit, de stops van het verloop, en de vlakkleur van het
# officiële watermerk-atom (PY-Aqua op 5 procent over PY-Blauw). Mengkleuren daartussen ontstaan door
# anti-aliasing en het verloop en tellen als goed.
BRAND = {k: hex2rgb(v['hex']) for k, v in tokens['colors'].items()
         if v.get('kind') == 'brand' or k == 'py-tok-color-wit'}
STOPS = [hex2rgb(s['hex']) for s in tokens['gradients']['py-tok-gradient-verloop']['stops']]
blauw, aqua = BRAND['py-tok-color-blauw'], BRAND['py-tok-color-aqua']
WM = tuple(round(b * 0.95 + a * 0.05) for b, a in zip(blauw, aqua))
PALETTE = list(dict.fromkeys(list(BRAND.values()) + STOPS + [WM]))
SEGMENTS = [(a, b) for i, a in enumerate(PALETTE) for b in PALETTE[i + 1:]]


def seg_dist(p, a, b):
    ab = [b[i] - a[i] for i in range(3)]
    ap = [p[i] - a[i] for i in range(3)]
    L = sum(x * x for x in ab)
    t = 0 if L == 0 else max(0, min(1, sum(ab[i] * ap[i] for i in range(3)) / L))
    q = [a[i] + t * ab[i] for i in range(3)]
    return sum((p[i] - q[i]) ** 2 for i in range(3)) ** 0.5


TRI = [(i / 20, j / 20) for i in range(21) for j in range(21 - i)]


def tri_dist(p):
    best = 1e9
    n = len(PALETTE)
    for i in range(n):
        for j in range(i + 1, n):
            for k in range(j + 1, n):
                a, b, c = PALETTE[i], PALETTE[j], PALETTE[k]
                for u, v in TRI:
                    w = 1 - u - v
                    q = [u * a[x] + v * b[x] + w * c[x] for x in range(3)]
                    best = min(best, sum((p[x] - q[x]) ** 2 for x in range(3)) ** 0.5)
    return best


def colour_check(img):
    counts = img.getcolors(maxcolors=1 << 20)
    total = sum(c for c, _ in counts)
    exact = sum(c for c, p in counts if min(sum((p[i] - q[i]) ** 2 for i in range(3)) ** 0.5 for q in PALETTE) <= 3)
    worst = 0.0
    off = 0
    for c, p in counts:
        d = min(seg_dist(p, a, b) for a, b in SEGMENTS)
        if d > 8:
            # Randpixel waar drie toegestane kleuren samenkomen (bijvoorbeeld aqua stip, witte ring, blauwe vlak).
            d = tri_dist(p)
        worst = max(worst, d)
        if d > 8:
            off += c
    return exact / total, worst, off


def lum(rgb):
    def ch(c):
        c = c / 255
        return c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    r, g, b = (ch(x) for x in rgb)
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def contrast(a, b):
    la, lb = sorted([lum(a), lum(b)], reverse=True)
    return (la + 0.05) / (lb + 0.05)


def css_rgb(s):
    return tuple(int(x) for x in re.findall(r'\d+', s)[:3])


VERBODEN = ['%', 'korting', 'code', 'gratis', '!', '\u2014', '\u2013']
MIN_PX = {'120x60': 11, '120x600': 12}

rows = []
checks = []
for name, r in report.items():
    if only_loc and r['locatie'] != only_loc:
        continue
    if only_dg and r['doelgroep'] != only_dg:
        continue
    png = os.path.join(DIR, 'renders', 'png', name + '.png')
    jpg = os.path.join(DIR, 'renders', 'jpg', name + '.jpg')
    img = Image.open(png)
    if img.mode != 'RGB':
        img = img.convert('RGB')
    img.save(png, optimize=True)
    img.save(jpg, quality=88, subsampling=0, optimize=True)

    res = {}
    res['maat'] = (img.size == (r['w'], r['h']) and Image.open(jpg).size == (r['w'], r['h']),
                   f"{img.size[0]}x{img.size[1]} (besteld {r['w']}x{r['h']})")
    exact, worst, off = colour_check(img)
    res['kleuren'] = (off == 0, f"{exact:.0%} exact op een tokenkleur, rest mengkleur; grootste afwijking {worst:.1f}")
    alltext = ' '.join(t['text'] for t in r['text'])
    hits = [v for v in VERBODEN if v in alltext.lower()]
    res['tekst'] = (not hits, 'geen korting, code, uitroepteken of gedachtestreepje' if not hits else 'gevonden: ' + ', '.join(hits))
    mn = min(t['fontSize'] for t in r['text'])
    need = MIN_PX.get(r['formaat'], 14)
    res['lettergrootte'] = (mn >= need, f"kleinste {mn:g} px (minimaal {need} px)")
    cr = min(contrast(css_rgb(t['color']), css_rgb(t['bg'])) for t in r['text'])
    res['contrast'] = (cr >= 4.5, f"laagste {cr:.1f}:1 (minimaal 4.5:1)")
    fit = all(t['inside'] and not t['overflow'] and not t.get('hitsCta') for t in r['text'])
    res['past'] = (fit, 'alle tekst binnen de banner, niets raakt de knop' if fit else 'tekst loopt over of raakt de knop')
    res['font'] = (bool(r['fonts']), 'Ubuntu geladen: ' + ', '.join(sorted(set(r['fonts']))))
    snip = open(os.path.join(DIR, 'snippets', name + '.html')).read()
    res['link'] = ('{{TT_TRACKING_URL}}' in snip, 'snippets/' + name + '.html')
    kb = os.path.getsize(png) / 1024, os.path.getsize(jpg) / 1024
    res['bestand'] = (True, f"PNG {kb[0]:.0f} KB, JPG {kb[1]:.0f} KB")
    checks.append((name, res))

    t = r['tekst']
    parts = []
    for k in ('kop', 'naam', 'sub', 'cta'):
        if k in t:
            v = t[k]
            parts.append(' '.join(v) if isinstance(v, list) else v)
    rows.append((r['locatie'], r['doelgroep'], r['formaat'], ' / '.join(parts), name, f"{kb[0]:.0f} / {kb[1]:.0f} KB"))

# ---------- banners.md ----------
order = {f: i for i, f in enumerate(data['formaten'])}
rows.sort(key=lambda x: (x[0], x[1], order[x[2]]))
md = ['# TradeTracker-banners ParkingYou (v1)', '',
      'Tekst in volgorde kop / locatie / subregel / knop. Bestanden: `renders/png/` en `renders/jpg/`, link-plek in `snippets/`.', '',
      '| Locatie | Doelgroep | Formaat | Tekst | Bestandsnaam | PNG / JPG |', '|---|---|---|---|---|---|']
md += [f"| {a} | {b} | {c.replace('x', ' x ')} | {d} | `{e}` | {f} |" for a, b, c, d, e, f in rows]
open(os.path.join(DIR, 'banners.md'), 'w').write('\n'.join(md) + '\n')

# ---------- checklist ----------
labels = {'maat': 'Formaat klopt', 'kleuren': 'Kleuren uit tokens.json', 'tekst': 'Geen korting of tekens',
          'lettergrootte': 'Lettergrootte', 'contrast': 'Contrast', 'past': 'Tekst past', 'font': 'Lettertype',
          'link': 'Link-plek', 'bestand': 'Bestandsgrootte'}
out = ['# Checklist', '']
allok = True
for name, res in sorted(checks, key=lambda x: order[x[0].split('_')[2]]):
    out.append(f'## {name}')
    for k, (ok, msg) in res.items():
        allok &= ok
        out.append(f"- {'OK' if ok else 'NIET OK'} {labels[k]}: {msg}")
    out.append('')
out.insert(1, f"Resultaat: {'alles OK' if allok else 'NIET alles OK'}")
open(os.path.join(DIR, 'check', 'checklist.md'), 'w').write('\n'.join(out) + '\n')
print('\n'.join(out))

# ---------- contactvel ----------
font = ImageFont.truetype(os.path.join(ROOT, 'fonts', 'Ubuntu-Regular.ttf'), 14)
fontb = ImageFont.truetype(os.path.join(ROOT, 'fonts', 'Ubuntu-Bold.ttf'), 20)
groups = sorted({(r['locatie'], r['doelgroep']) for n, r in report.items() if n in dict(checks)})
for loc, dg in groups:
    ims = {f: Image.open(os.path.join(DIR, 'renders', 'png', f'{loc}_{dg}_{f}_{data["versie"]}.png')) for f in data['formaten']}
    W, H = 1460, 870
    sheet = Image.new('RGB', (W, H), (240, 240, 240))
    d = ImageDraw.Draw(sheet)
    d.text((30, 22), f'ParkingYou TradeTracker v1: {loc}, {dg} (ware grootte)', font=fontb, fill=(29, 29, 27))
    place = {'728x90': (30, 90), '468x60': (30, 230), '120x60': (540, 230), '300x250': (30, 340),
             '500x500': (370, 340), '120x600': (1310, 90)}
    for f, (x, y) in place.items():
        sheet.paste(ims[f], (x, y))
        d.text((x, y - 20), f.replace('x', ' x '), font=font, fill=(90, 90, 90))
    x, y = 920, 90
    d.text((x, y - 20), '120 x 60 op 100% en 200%', font=font, fill=(90, 90, 90))
    sheet.paste(ims['120x60'], (x, y))
    sheet.paste(ims['120x60'].resize((240, 120), Image.NEAREST), (x + 140, y))
    sheet.save(os.path.join(DIR, f'contactvel_{loc}_{dg}.png'), optimize=True)
