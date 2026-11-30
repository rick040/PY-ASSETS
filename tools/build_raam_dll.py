#!/usr/bin/env python3
"""Build the window stickers (raamstickers) for Parking DLL, Vestdijk side of the DLL building, Eindhoven.

Two window sets (raampartijen) side by side, 8 panes over the full width, each pane split in an upper and a lower light.
The pane grid and the viewBox (509.44 x 196.14) are copied from DLL_Raam.svg (the previous design), so the new file lays
exactly over the old one. Units are read as centimetres (1 unit = 1 cm); check against a site measurement before print.

Output (drukwerk/raamstickers-dll/):
  parkingyou-dll-raam.svg           print file: layers kozijn (guide, does not print), matglasfolie (frosted film),
                                    druk-teal (one continuous band, printed ink). All text outlined, knock-outs are real holes.
  parkingyou-dll-raam-preview.png                     on-site impression with a frosted glass texture (RGB approximation).

Copy and facts live in VARS below (source: parkingyou.nl location page Parking DLL (Garage), id=5, read 30-11-2026).
Values marked TE BEVESTIGEN in drukwerk/raamstickers-dll/README.md must be checked before print.

Usage: python3 -I tools/build_raam_dll.py
Needs: fonttools, uharfbuzz, skia-pathops, segno; playwright (preview only).
"""
import os
import subprocess
import sys

import pathops
import segno
import uharfbuzz as hb
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.transformPen import TransformPen
from fontTools.ttLib import TTFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "drukwerk", "raamstickers-dll")
FONTS = os.path.join(ROOT, "fonts")

# ---------------------------------------------------------------- copy and facts (variables)
VARS = {
    "naam": "Parking DLL",
    "sub": "Avond- & weekendgarage",
    "plaatsen": "284 plaatsen",
    "overdekt": "Overdekt",
    "hoogte": "2,05 m",
    "laadpunten": "XX",                    # TE BEVESTIGEN: aantal laadpunten staat nergens online
    "inrit_straat": "Kanaalstraat",
    "wanneer": "Avond & weekend",
    "route_1": "Bij het stoplicht",
    "route_2": "rechtsaf",  # used as "inrit rechtsaf" under the street name
    "kop": ["Avondje", "de stad in?"],
    "kop_accent": "Parkeer hier.",
    "lopen": ["4 min lopen naar", "het centrum"],
    "tarief": "€ 1,50",
    "tarief_eenheid": "per half uur",
    "dag": "Dagkaart € 15",  # pane 6 headline under the price bubble
    "online": "online vanaf € 12",
    "open_1": "ma–vr vanaf 17.00",
    "open_2": "za–zo hele dag",          # TE BEVESTIGEN: weekend niet letterlijk op de website
    "betalen": "pin · contant · creditcard",
    "url_kort": "parkingyou.nl",
    "qr_url": "https://parkingyou.nl/nl/locaties/eindhoven/parking-dll-garage/id=5",
}

# ---------------------------------------------------------------- colours
TEAL = "#004656"     # DLL "Teal Light", PMS 3025 C, CMYK 86/19/0/66, closest RAL 5020
GREY = "#575756"     # text grey of the previous DLL window design
FROST = "#DCDDDF"    # matglasfolie (material, not ink)
FRAME = "#FFFFFF"

# ---------------------------------------------------------------- pane grid (measured from DLL_Raam.svg)
W, H = 509.44, 196.14
COLS = [(0.0, 27.75), (36.75, 97.74), (110.99, 172.23), (186.23, 247.47),
        (260.97, 321.96), (335.96, 396.95), (410.45, 471.44), (479.94, 509.44)]
UP = (0.0, 138.73)
LOW = (144.23, 196.14)


def cx(i):
    a, b = COLS[i]
    return (a + b) / 2


def pw(i):
    a, b = COLS[i]
    return b - a


# ---------------------------------------------------------------- text as outlines
class Font:
    def __init__(self, fname):
        path = os.path.join(FONTS, fname)
        self.tt = TTFont(path)
        self.gs = self.tt.getGlyphSet()
        self.upem = self.tt["head"].unitsPerEm
        self.order = self.tt.getGlyphOrder()
        self.hb = hb.Font(hb.Face(hb.Blob.from_file_path(path)))

    def _shape(self, s):
        buf = hb.Buffer()
        buf.add_str(s)
        buf.guess_segment_properties()
        hb.shape(self.hb, buf, {"kern": True, "liga": True})
        return [(self.order[i.codepoint], p.x_advance, p.x_offset, p.y_offset)
                for i, p in zip(buf.glyph_infos, buf.glyph_positions)]

    def width(self, s, size, track=0.0):
        g = self._shape(s)
        return (sum(a for _, a, _, _ in g) + track * self.upem * (len(g) - 1)) * size / self.upem

    def fit(self, s, size, maxw, track=0.0):
        return min(size, maxw / self.width(s, 1.0, track))

    def draw(self, pen, s, size, x, y, anchor="middle", track=0.0):
        sc = size / self.upem
        x0 = x - self.width(s, size, track) * {"start": 0, "middle": 0.5, "end": 1}[anchor]
        cur = 0.0
        for name, adv, xo, yo in self._shape(s):
            rec = DecomposingRecordingPen(self.gs)
            self.gs[name].draw(rec)
            rec.replay(TransformPen(pen, (sc, 0, 0, -sc, x0 + (cur + xo) * sc, y - yo * sc)))
            cur += adv + track * self.upem


BOLD = Font("Ubuntu-Bold.ttf")
MED = Font("Ubuntu-Medium.ttf")
REG = Font("Ubuntu-Regular.ttf")
LIGHT = Font("Ubuntu-Light.ttf")
BI = Font("Ubuntu-BoldItalic.ttf")


def num(v):
    s = f"{v:.3f}".rstrip("0").rstrip(".")
    return "0" if s in ("-0", "") else s


def to_d(p):
    pen = SVGPathPen(None, ntos=num)
    p.draw(pen)
    return pen.getCommands()


class Layer:
    """Collects one ink as a single pathops path (union), so knock-outs can be cut out of it."""

    def __init__(self):
        self.p = pathops.Path()

    def text(self, font, s, size, x, y, anchor="middle", track=0.0):
        t = pathops.Path()
        font.draw(t.getPen(), s, size, x, y, anchor, track)
        self.p.addPath(t)

    def add(self, path):
        self.p.addPath(path)

    def d(self):
        return to_d(pathops.simplify(self.p, fix_winding=True)) if list(self.p.verbs) else ""


def rect(x, y, w, h, r=0.0):
    p = pathops.Path()
    pen = p.getPen()
    if r <= 0:
        pen.moveTo((x, y)); pen.lineTo((x + w, y)); pen.lineTo((x + w, y + h)); pen.lineTo((x, y + h)); pen.closePath()
        return p
    k = 0.5523 * r
    pen.moveTo((x + r, y))
    pen.lineTo((x + w - r, y)); pen.curveTo((x + w - r + k, y), (x + w, y + r - k), (x + w, y + r))
    pen.lineTo((x + w, y + h - r)); pen.curveTo((x + w, y + h - r + k), (x + w - r + k, y + h), (x + w - r, y + h))
    pen.lineTo((x + r, y + h)); pen.curveTo((x + r - k, y + h), (x, y + h - r + k), (x, y + h - r))
    pen.lineTo((x, y + r)); pen.curveTo((x, y + r - k), (x + r - k, y), (x + r, y))
    pen.closePath()
    return p


def polyline_stroke(pts, width, cap=pathops.LineCap.BUTT_CAP, join=pathops.LineJoin.ROUND_JOIN):
    p = pathops.Path()
    p.moveTo(*pts[0])
    for q in pts[1:]:
        p.lineTo(*q)
    p.stroke(width, cap, join, 4)
    p.convertConicsToQuads()
    return p


def polygon(pts):
    p = pathops.Path()
    p.moveTo(*pts[0])
    for q in pts[1:]:
        p.lineTo(*q)
    p.close()
    return p


def minus(a, b):
    return pathops.op(a, b, pathops.PathOp.DIFFERENCE, fix_winding=True)


def union(*ps):
    out = pathops.Path()
    for p in ps:
        out.addPath(p)
    return pathops.simplify(out, fix_winding=True)


def parse_d(d):
    """Absolute M/L/C/Z path data (all the library atoms use) into a pathops Path."""
    import re
    toks = re.findall(r"[MLCZ]|-?\d*\.?\d+(?:e-?\d+)?", d)
    p, i, cmd = pathops.Path(), 0, None
    while i < len(toks):
        t = toks[i]
        if t in "MLCZ":
            cmd = t
            i += 1
            if cmd == "Z":
                p.close()
            continue
        n = {"M": 2, "L": 2, "C": 6}[cmd]
        v = [float(x) for x in toks[i:i + n]]
        i += n
        if cmd == "M":
            p.moveTo(*v)
            cmd = "L"
        elif cmd == "L":
            p.lineTo(*v)
        else:
            p.cubicTo(*v)
    return p


def atom_paths(rel):
    """[(d, fill)] of a library atom plus its viewBox width and height."""
    import re
    src = open(os.path.join(ROOT, rel), encoding="utf-8").read()
    vb = [float(v) for v in re.search(r'viewBox="([^"]+)"', src).group(1).split()]
    return re.findall(r' d="([^"]+)"(?: fill="([^"]+)")?', src), vb[2], vb[3]


def place(p, k, x, y, mirror=False, vw=0.0):
    if mirror:
        return p.transform(-k, 0, 0, k, x + vw * k, y)
    return p.transform(k, 0, 0, k, x, y)


def atom(rel, x, y, w=None, h=None, mirror=False, white="hole"):
    """A library atom as one pathops shape, scaled to width w (or height h), top left at x, y.
    white="hole": the atom's white paths (separation gaps, ring insides) are cut out, so the film shows through."""
    parts, vw, vh = atom_paths(rel)
    k = (w / vw) if w else (h / vh)
    ink, holes = pathops.Path(), pathops.Path()
    for d, fill in parts:
        (holes if (fill or "").upper() in ("#FFFFFF", "#FFF") else ink).addPath(parse_d(d))
    ink = pathops.simplify(ink, fix_winding=True)
    if list(holes.verbs) and white == "hole":
        ink = pathops.op(ink, pathops.simplify(holes, fix_winding=True), pathops.PathOp.DIFFERENCE, fix_winding=True)
    return place(ink, k, x, y, mirror, vw), vw * k, vh * k


def atom_raw(rel, x, y, w, colours):
    """A library atom placed as SVG with its own fills mapped through `colours` (used for the full colour logo)."""
    parts, vw, vh = atom_paths(rel)
    k = w / vw
    body = "".join(f'<path d="{d}" fill="{colours.get((f or "").upper(), f)}"/>' for d, f in parts)
    return f'<g transform="translate({num(x)} {num(y)}) scale({num(k)})">{body}</g>', vh * k


# ---------------------------------------------------------------- the design
# One whole: a single teal band runs across both window sets, edge to edge and over the mullions. Everything is
# knocked out of the band (the frosted film shows through), one item per pane so no letter is cut by a mullion.
BAND_T, BAND_H = 34.0, 52.0     # band top and height (cm from the top of the upper light)
ICON_H = 22.0                   # icon height inside the band
ICON_Y = BAND_T + 8.0           # icon top
TXT_Y = BAND_T + 43.0           # text baseline
TXT_PT = 7.4                    # Ubuntu Bold, em in cm (fits to the pane)


def build(logo="teal"):
    grey, teal = Layer(), Layer()
    ko = Layer()             # everything knocked out of the band
    M = 5.0

    def label(i, s):
        ko.text(BOLD, s, BOLD.fit(s, TXT_PT, pw(i) - 2 * M), cx(i), TXT_Y)

    def icon(i, rel, h=ICON_H, dx=0.0):
        p, aw, ah = atom(rel, 0, 0, h=h)
        ko.add(place(p, 1, cx(i) - aw / 2 + dx, ICON_Y + (ICON_H - h)))

    # P1 + P2: the ParkingYou logo split over the mullion: beeldmerk in the narrow pane, wordmark in the next
    bm, bw_, bh = atom("svg/atom/py-atom-logo-beeldmerk-black.svg", 0, 0, h=30.0)
    ko.add(place(bm, 1, cx(0) - bw_ / 2, BAND_T + (BAND_H - bh) / 2))
    wm, ww, wh = atom("svg/atom/py-atom-logo-wordmark-black.svg", 0, 0, w=pw(1) - 2 * M)
    ko.add(place(wm, 1, cx(1) - ww / 2, BAND_T + (BAND_H - wh) / 2 + 1.0))

    # P3: route, road-sign arrow (ahead, then right at the traffic light) and the street
    x, t = cx(2), 4.6
    ax0, ay1 = x - 8.0, ICON_Y + ICON_H
    turn_y = ICON_Y + 7.0
    arrow = union(
        polyline_stroke([(ax0, ay1), (ax0, turn_y), (x + 4.5, turn_y)], t,
                        cap=pathops.LineCap.BUTT_CAP, join=pathops.LineJoin.ROUND_JOIN),
        polygon([(x + 2.5, turn_y - 7.0), (x + 11.5, turn_y), (x + 2.5, turn_y + 7.0)]),
    )
    ko.add(arrow)
    label(2, "Inrit " + VARS["inrit_straat"])

    # P4: charging
    icon(3, "svg/atom/py-atom-picto-ev.svg", h=ICON_H + 2.0)
    label(3, VARS["laadpunten"] + " laadpunten")

    # P5: Parking DLL
    icon(4, "svg/atom/py-atom-symbol-p-garage-outline.svg")
    label(4, VARS["naam"])

    # P6: price
    ko.text(BOLD, VARS["tarief"], BOLD.fit(VARS["tarief"], 16.0, pw(5) - 2 * M), cx(5), BAND_T + 30.0)
    label(5, VARS["tarief_eenheid"])

    # P7: when (the garage is for the building's staff during office hours)
    x = cx(6)
    r = ICON_H / 2
    mc = (x + 0.8, ICON_Y + r)
    ko.add(minus(circle(mc[0], mc[1], r), circle(mc[0] + 6.2, mc[1] - 4.1, r * 0.86)))
    label(6, VARS["wanneer"])

    # P8 (narrow): the band simply runs on to the edge

    band = rect(0, BAND_T, W, BAND_H)
    teal.add(minus(band, pathops.simplify(ko.p, fix_winding=True)))
    return grey.d(), teal.d(), [], 0


def circle(cx_, cy_, r):
    p = pathops.Path()
    pen = p.getPen()
    k = 0.5523 * r
    pen.moveTo((cx_ + r, cy_))
    pen.curveTo((cx_ + r, cy_ + k), (cx_ + k, cy_ + r), (cx_, cy_ + r))
    pen.curveTo((cx_ - k, cy_ + r), (cx_ - r, cy_ + k), (cx_ - r, cy_))
    pen.curveTo((cx_ - r, cy_ - k), (cx_ - k, cy_ - r), (cx_, cy_ - r))
    pen.curveTo((cx_ + k, cy_ - r), (cx_ + r, cy_ - k), (cx_ + r, cy_))
    pen.closePath()
    return p


def frame_rects():
    out = []
    xs = [0.0] + [v for ab in COLS for v in ab] + [W]
    for a, b in zip(xs[0::2], xs[1::2]):
        if b - a > 0.01:
            out.append((a, 0, b - a, H))
    out.append((0, UP[1], W, LOW[0] - UP[1]))
    return out


def pane_rects():
    return [(a, y0, b - a, y1 - y0) for a, b in COLS for (y0, y1) in (UP, LOW)]


def write(preview=False, logo="teal"):
    gd, td, extra, nqr = build(logo)
    rects = lambda rs, fill: "".join(
        f'<rect x="{num(x)}" y="{num(y)}" width="{num(w)}" height="{num(h)}" fill="{fill}"/>' for x, y, w, h in rs)
    frost_fill = "url(#frost)" if preview else FROST
    defs = ""
    if preview:
        defs = ('<defs><filter id="grain" x="0" y="0" width="100%" height="100%">'
                '<feTurbulence type="fractalNoise" baseFrequency="2.2" numOctaves="2" seed="7" result="n"/>'
                '<feColorMatrix in="n" type="matrix" values="0 0 0 0 0.86  0 0 0 0 0.865  0 0 0 0 0.875  0 0 0 -2.2 1.55"/>'
                '<feComposite in2="SourceGraphic" operator="in"/></filter>'
                f'<pattern id="frost" width="{W}" height="{H}" patternUnits="userSpaceOnUse">'
                f'<rect width="{W}" height="{H}" fill="#CFD1D4"/><rect width="{W}" height="{H}" fill="#fff" filter="url(#grain)"/></pattern></defs>')
    svg = f'''<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}cm" height="{H}cm">
<title>Parking DLL raamstickers (Vestdijk), 2 raampartijen</title>
<desc>Units: 1 = 1 cm (grid from DLL_Raam.svg). Layers: kozijn = guide, does not print. matglasfolie = frosted film per pane.
druk-grijs {GREY} and druk-teal {TEAL} (DLL Teal Light, PMS 3025 C) = printed ink on the film; knock-outs are holes (no ink).
Built by tools/build_raam_dll.py.</desc>{defs}
<g id="matglasfolie">{rects(pane_rects(), frost_fill)}</g>
{(f'<g id="druk-grijs" fill="{GREY}"><path d="{gd}"/></g>' + chr(10)) if gd else ""}<g id="druk-teal" fill="{TEAL}"><path d="{td}"/></g>{('<g id="logo-kleur">' + "".join(extra) + "</g>") if extra else ""}
<g id="kozijn">{rects(frame_rects(), FRAME)}</g>
</svg>
'''
    return svg


def render_png(svg_text, png):
    h = round(2400 * H / W)
    tmp = os.path.join(OUT, ".preview.svg")
    with open(tmp, "w", encoding="utf-8") as f:
        f.write(svg_text)
    js = f"""
const {{chromium}} = require('playwright');
(async () => {{
  const b = await chromium.launch();
  const p = await b.newPage({{viewport: {{width: 2400, height: {h}}}}});
  await p.goto('file://{tmp}');
  await p.evaluate(() => {{ const s = document.querySelector('svg'); s.setAttribute('width','2400'); s.setAttribute('height','{h}'); }});
  await p.screenshot({{path: '{png}'}});
  await b.close();
}})();
"""
    try:
        subprocess.run(["node", "-e", js], check=True)
    finally:
        os.remove(tmp)


def main():
    os.makedirs(OUT, exist_ok=True)
    for logo, suffix in (("teal", ""),):
        out_svg = os.path.join(OUT, f"parkingyou-dll-raam{suffix}.svg")
        with open(out_svg, "w", encoding="utf-8") as f:
            f.write(write(False, logo))
        png = os.path.join(OUT, f"parkingyou-dll-raam{suffix}-preview.png")
        render_png(write(True, logo), png)
        print(out_svg)
        print(png)


if __name__ == "__main__":
    sys.exit(main())
