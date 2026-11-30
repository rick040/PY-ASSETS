#!/usr/bin/env python3
"""Build the window stickers (raamstickers) for Parking DLL, Vestdijk side of the DLL building, Eindhoven.

Two window sets (raampartijen) side by side, 8 panes over the full width, each pane split in an upper and a lower light.
The pane grid and the viewBox (509.44 x 196.14) are copied from DLL_Raam.svg (the previous design), so the new file lays
exactly over the old one. Units are read as centimetres (1 unit = 1 cm); check against a site measurement before print.

Output (drukwerk/raamstickers-dll/):
  parkingyou-dll-raam.svg           print file: layers kozijn (guide, does not print), matglasfolie (frosted film),
                                    druk-grijs and druk-teal (printed ink). All text outlined, knock-outs are real holes.
  parkingyou-dll-raam-logo-kleur.svg same, logo and tagline in the official colours.
  *-preview.png                     on-site impression with a frosted glass texture (RGB approximation).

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
    "route_1": "Bij het stoplicht",
    "route_2": "rechtsaf",
    "kop": ["Avondje", "de stad in?"],
    "kop_accent": "Parkeer hier.",
    "lopen": ["4 min lopen naar", "het centrum"],
    "tarief": "€ 1,50",
    "tarief_eenheid": "per half uur",
    "dag": "Dagkaart € 15",
    "online": "online vanaf € 12",
    "open_1": "ma–vr 17.00–06.00",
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
LOGO_W = 54.0   # width of the logo plus tagline lockup on the window, cm


def logo_lockup(i, y, mode, teal, extra):
    """ParkingYou logo (liggend) with the tagline "The other way of parking", geometry of
    py-comp-lockup-logo-tagline-color: logo scaled 1.139, tagline 30.67 right / 26.55 down, Ubuntu 4.578 +0.0594 em."""
    k = LOGO_W / 104.859
    x = cx(i) - LOGO_W / 2
    lw = 92.065 * 1.139 * k
    if mode == "teal":
        p, _, _ = atom("svg/atom/py-atom-logo-horizontal-black.svg", x, y, w=lw)
        teal.add(p)
        teal.text(REG, "The other way of parking", 4.578 * k, x + 30.6 * k, y + 26.55 * k, "start", 0.0594)
    else:
        g, _ = atom_raw("svg/atom/py-atom-logo-horizontal-color.svg", x, y, lw, {})
        extra.append(g)
        t = Layer()
        t.text(REG, "The other way of parking", 4.578 * k, x + 30.6 * k, y + 26.55 * k, "start", 0.0594)
        extra.append(f'<path d="{t.d()}" fill="#32B9CD"/>')
    return y + 28.949 * k


def build(logo="teal"):
    grey, teal = Layer(), Layer()
    extra = []               # SVG placed as-is on top of druk-teal (full colour logo)
    M = 5.0                  # side margin inside a pane
    ICON_T, ICON_B, HEAD, SUB = 16.0, 62.0, 77.0, 85.5

    def divider(x, y):
        teal.add(rect(x - 6, y, 12, 0.8))

    # ---- partij links (bij het kruispunt): logo + groet, route, laden
    # P2: logo, location name; a big waving ParkingYou figure stands across P1 and P2 (feet in the lower light)
    yb = logo_lockup(1, 13.0, logo, teal, extra)
    grey.text(BOLD, VARS["naam"], BOLD.fit(VARS["naam"], 8.4, pw(1) - 2 * M), cx(1), yb + 12.5)
    grey.text(LIGHT, VARS["sub"], LIGHT.fit(VARS["sub"], 4.4, pw(1) - 2 * M), cx(1), yb + 19.5)
    fig, fw, fh = atom("svg/atom/py-atom-figure-wave.svg", 0, 0, h=H - 58.0)
    grey.add(place(fig, 1, 6.0, 58.0))

    # P3: route to the entrance (strongest element for drivers on the Vestdijk)
    x = cx(2)
    S = ICON_B - ICON_T
    ox, oy = x - S / 2, ICON_T
    sq = rect(ox, oy, S, S, 4.5)
    stem_x, turn_y, t = ox + 15.5, oy + 19.5, 7.2
    arrow = union(
        polyline_stroke([(stem_x, oy + S - 7.5), (stem_x, turn_y), (ox + 30.5, turn_y)], t,
                        cap=pathops.LineCap.BUTT_CAP, join=pathops.LineJoin.ROUND_JOIN),
        polygon([(ox + 28.0, turn_y - 10.0), (ox + 39.5, turn_y), (ox + 28.0, turn_y + 10.0)]),
    )
    teal.add(minus(sq, arrow))
    grey.text(BOLD, VARS["inrit_straat"], BOLD.fit(VARS["inrit_straat"], 8.4, pw(2) - 2 * M + 1), x, HEAD)
    grey.text(LIGHT, "Inrit garage", 4.4, x, SUB)
    divider(x, SUB + 5.5)
    grey.text(REG, VARS["route_1"], REG.fit(VARS["route_1"], 4.6, pw(2) - 2 * M), x, SUB + 15)
    grey.text(BOLD, VARS["route_2"], 4.6, x, SUB + 20.6)
    grey.text(LIGHT, VARS["overdekt"] + " · " + VARS["plaatsen"], LIGHT.fit("Overdekt · 284 plaatsen", 3.9, pw(2) - 2 * M), x, 124)
    grey.text(LIGHT, "doorrijhoogte max. " + VARS["hoogte"], LIGHT.fit("doorrijhoogte max. 2,05 m", 3.9, pw(2) - 2 * M), x, 129.5)

    # P4: charging
    x = cx(3)
    ev, ew, eh = atom("svg/atom/py-atom-picto-ev.svg", x - 21, 0, w=42)
    teal.add(place(ev, 1, 0, ICON_B - eh))
    lp = VARS["laadpunten"] + " laadpunten"
    grey.text(BOLD, lp, BOLD.fit(lp, 8.4, pw(3) - 2 * M), x, HEAD)
    grey.text(LIGHT, "Elektrisch laden", 4.4, x, SUB)
    divider(x, SUB + 5.5)
    grey.text(REG, "Laad je auto", 4.4, x, SUB + 15)
    grey.text(REG, "terwijl jij uit bent", REG.fit("terwijl jij uit bent", 4.4, pw(3) - 2 * M), x, SUB + 20.6)

    # ---- partij rechts (die zien automobilisten het eerst): aanleiding, tarief, logo + shopper, QR
    # P5: walking figure in the icon zone, headline in the ParkingYou voice (bold italic with the bracket arc,
    # py-atom-shape-bracket-arc), last line on the shared headline baseline
    a, b = COLS[4]
    x = cx(4)
    walk, ww, wh = atom("svg/atom/py-atom-figure-walk.svg", 0, 0, h=30)
    teal.add(place(walk, 1, x - ww / 2, ICON_T + 4))
    lines = VARS["kop"] + [VARS["kop_accent"]]
    tx = a + 11.0
    s = min(BI.fit(line, 8.4, b - tx - 2.5, -0.015) for line in lines)
    lead = s * 0.98
    y0 = HEAD - (len(lines) - 1) * lead
    for j, line in enumerate(lines):
        (teal if j == len(lines) - 1 else grey).text(BI, line, s, tx, y0 + j * lead, "start", -0.015)
    arc_top, arc_bot = y0 - s * 0.85, HEAD + s * 0.3
    arc = parse_d("M9.393 0.453C6.631 3.303 4.396 6.696 2.852 10.463C1.307 14.231 0.453 18.373 0.453 22.721"
                  "C0.453 27.069 1.307 31.211 2.852 34.978C4.396 38.746 6.631 42.139 9.393 44.988")
    k = (arc_bot - arc_top) / 44.535
    arc = arc.transform(k, 0, 0, k, a + 3.5, arc_top - 0.453 * k)
    arc.stroke(1.1, pathops.LineCap.ROUND_CAP, pathops.LineJoin.ROUND_JOIN, 4)
    arc.convertConicsToQuads()
    teal.add(arc)
    yy = SUB + 3.5
    grey.text(LIGHT, "Uit eten, film of shoppen", LIGHT.fit("Uit eten, film of shoppen", 4.4, pw(4) - 2 * M), x, yy)
    divider(x, yy + 5.5)
    grey.text(REG, VARS["lopen"][0], REG.fit(VARS["lopen"][0], 4.4, pw(4) - 2 * M), x, yy + 15)
    grey.text(REG, VARS["lopen"][1], 4.4, x, yy + 20.6)

    # P6: price in the ParkingYou speech bubble (beeldmerk shape), text knocked out; the rest below in grey
    x = cx(5)
    bw = pw(5) - 9
    bub, bw_, bh = atom("svg/atom/py-atom-shape-bubble-solid.svg", x - bw / 2, ICON_T - 2, w=bw)
    ccy = ICON_T - 2 + 18.0 * bw / 36.0
    ko = Layer()
    ko.text(LIGHT, "Tarief", 4.0, x, ccy - 9.5)
    ko.text(BOLD, VARS["tarief"], BOLD.fit(VARS["tarief"], 11.0, bw * 0.72), x, ccy + 4.0)
    ko.text(REG, VARS["tarief_eenheid"], 3.9, x, ccy + 10.5)
    teal.add(minus(bub, pathops.simplify(ko.p, fix_winding=True)))
    y = ICON_T - 2 + bh + 11
    grey.text(BOLD, VARS["dag"], BOLD.fit(VARS["dag"], 5.4, pw(5) - 2 * M), x, y)
    grey.text(REG, VARS["online"], REG.fit(VARS["online"], 4.3, pw(5) - 2 * M), x, y + 6)
    divider(x, y + 11)
    grey.text(LIGHT, "Open", 4.4, x, y + 20)
    o = min(BOLD.fit(VARS["open_1"], 4.7, pw(5) - 2 * M), BOLD.fit(VARS["open_2"], 4.7, pw(5) - 2 * M))
    grey.text(BOLD, VARS["open_1"], o, x, y + 26.5)
    grey.text(BOLD, VARS["open_2"], o, x, y + 32.5)
    grey.text(LIGHT, VARS["betalen"], LIGHT.fit(VARS["betalen"], 3.7, pw(5) - 2 * M), x, y + 40)

    # P7: logo, location name; a big ParkingYou shopper walks across P7 and P8 towards the entrance (mirrored)
    yb = logo_lockup(6, 13.0, logo, teal, extra)
    grey.text(BOLD, VARS["naam"], BOLD.fit(VARS["naam"], 8.4, pw(6) - 2 * M), cx(6), yb + 12.5)
    grey.text(LIGHT, VARS["sub"], LIGHT.fit(VARS["sub"], 4.4, pw(6) - 2 * M), cx(6), yb + 19.5)
    shop, sw, sh = atom("svg/atom/py-atom-figure-bags-walk.svg", 0, 0, h=H - 72.0, mirror=True)
    grey.add(place(shop, 1, W - sw + 3.0, 72.0))

    # P8 (narrow, right edge): QR to the location page (reserve online, cheaper day ticket)
    x = cx(7)
    tw8 = pw(7) - 4
    qr = segno.make(VARS["qr_url"], error="m", boost_error=False)
    mat = list(qr.matrix)
    n = len(mat)
    qs = 22.0
    m = qs / n
    qx, qy = x - qs / 2, 24.0
    grey.text(BOLD, "Reserveer", BOLD.fit("Reserveer", 4.4, tw8), x, qy - 7.5)
    grey.text(REG, "& bespaar", REG.fit("& bespaar", 4.0, tw8), x, qy - 2.5)
    q = pathops.Path()
    for r, row in enumerate(mat):
        c = 0
        while c < n:
            if row[c]:
                c0 = c
                while c < n and row[c]:
                    c += 1
                q.addPath(rect(qx + c0 * m, qy + r * m, (c - c0) * m, m))
            else:
                c += 1
    teal.add(pathops.simplify(q, fix_winding=True))
    grey.text(MED, "Scan mij", MED.fit("Scan mij", 3.8, tw8), x, qy + qs + 5.5)
    grey.text(LIGHT, "vanaf € 12", LIGHT.fit("vanaf € 12", 3.6, tw8), x, qy + qs + 10.5)

    # lower lights: thin teal line through the panes without a figure, url once per partij
    for i in (2, 3, 4, 5):
        a, b = COLS[i]
        teal.add(rect(a, LOW[0] + 7, b - a, 0.8))
    for i in (2, 5):
        grey.text(MED, VARS["url_kort"], 4.2, cx(i), LOW[0] + 19)

    return grey.d(), teal.d(), extra, n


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
Built by tools/build_raam_dll.py. QR: {VARS["qr_url"]} ({nqr} modules).</desc>{defs}
<g id="matglasfolie">{rects(pane_rects(), frost_fill)}</g>
<g id="druk-grijs" fill="{GREY}"><path d="{gd}"/></g>
<g id="druk-teal" fill="{TEAL}"><path d="{td}"/></g>{('<g id="logo-kleur">' + "".join(extra) + "</g>") if extra else ""}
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
    for logo, suffix in (("teal", ""), ("kleur", "-logo-kleur")):
        out_svg = os.path.join(OUT, f"parkingyou-dll-raam{suffix}.svg")
        with open(out_svg, "w", encoding="utf-8") as f:
            f.write(write(False, logo))
        png = os.path.join(OUT, f"parkingyou-dll-raam{suffix}-preview.png")
        render_png(write(True, logo), png)
        print(out_svg)
        print(png)


if __name__ == "__main__":
    sys.exit(main())
