#!/usr/bin/env python3
"""Build the window stickers (raamstickers) for Parking DLL, Vestdijk side of the DLL building, Eindhoven.

Two window sets (raampartijen) side by side, 8 panes over the full width, each pane split in an upper and a lower light.
The pane grid and the viewBox (509.44 x 196.14) are copied from DLL_Raam.svg (the previous design), so the new file lays
exactly over the old one. Units are read as centimetres (1 unit = 1 cm); check against a site measurement before print.

Output (drukwerk/raamstickers-dll/), one set per variant (v1-watermerk, v2-poster, v3-figuren, v4-combi, v5-billboard):
  parkingyou-dll-raam-<variant>.svg          print file: layers kozijn (guide, does not print), matglasfolie (frosted film),
                                             druk-teal and (v1) druk-teal-tint. All text outlined, knock-outs are real holes.
  parkingyou-dll-raam-<variant>-preview.png  on-site impression with a frosted glass texture (RGB approximation).

Usage: python3 -I tools/build_raam_dll.py [v1-watermerk] [v2-poster] [v3-figuren] [v4-combi] [v5-billboard]   (no argument: all)

Copy and facts live in VARS below (source: parkingyou.nl location page Parking DLL (Garage), id=5, read 30-11-2026).
Values marked TE BEVESTIGEN in drukwerk/raamstickers-dll/README.md must be checked before print.

Needs: fonttools, uharfbuzz, skia-pathops, segno; playwright (preview only).
"""
import math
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
    "plaatsen_garage": "284",   # Parking DLL (Garage), ondergronds, doorrijhoogte 2,05 m (parkingyou.nl id=5)
    "plaatsen_dek": "125",      # Parking DLL Parkeerdek, doorrijhoogte 2,50 m (parkingyou.nl id=101), zelfde tarief en tijden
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
    "max_dag": "€ 15",  # maximum per day (dagtarief zonder reservering)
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
        self.p.addPath(pathops.simplify(t, fix_winding=False))     # the font's own nonzero rule

    def add(self, path):
        self.p.addPath(canonical(path))

    def d(self):
        # every part is canonical (outer contours one way, holes the other), so a nonzero simplify is a true union:
        # where two shapes overlap (a figure's bag over the panel) the overlap stays ink instead of becoming a hole
        return to_d(pathops.simplify(self.p, fix_winding=False)) if list(self.p.verbs) else ""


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


def canonical(p):
    """One shape on its own, holes read even-odd, rewound so outer contours and holes turn opposite ways."""
    return pathops.simplify(p, fix_winding=True)


def union(*ps):
    """True union of separate shapes (overlaps stay filled): canonicalise each, then simplify with nonzero."""
    out = pathops.Path()
    for p in ps:
        out.addPath(canonical(p))
    return pathops.simplify(out, fix_winding=False)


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


# ---------------------------------------------------------------- the design: three variants
# Shared rules (from the brand library and docs/print-rules.md, observed in print):
# * ParkingYou language: beeldmerk bubble as an image (cropped or as a watermark), left aligned bold poster headline,
#   round price badge (bold italic price, rotated), location lockup (P-garage outline plus the name in bold),
#   logo with the tagline, Ubuntu only, a key phrase bold and the rest regular within one line.
# * DLL asked for subtle colour, their teal #004656: teal replaces PY-Blauw; tints are transparency (rule 8).
# * One whole: the big shapes run over the mullions; text always stays inside one pane (a mullion eats letters).
TINT = 0.11                     # watermark tint of the teal (brand watermark: 5 % aqua on navy; frost needs more)


def L(i):
    return COLS[i][0]


def R(i):
    return COLS[i][1]


def rotate(p, deg, ox, oy):
    a = math.radians(deg)
    c, s_ = math.cos(a), math.sin(a)
    return p.transform(c, s_, -s_, c, ox - c * ox + s_ * oy, oy - s_ * ox - c * oy)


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


def text_path(font, s, size, x, y, anchor="start", track=0.0):
    t = pathops.Path()
    font.draw(t.getPen(), s, size, x, y, anchor, track)
    return pathops.simplify(t, fix_winding=False)


def rich(segments, size, x, y):
    """One left aligned line with mixed weights: [(font, text), ...]. Returns the path and its width."""
    out, cur = pathops.Path(), x
    for f, t in segments:
        out.addPath(text_path(f, t, size, cur, y))
        cur += f.width(t, size)
    return out, cur - x


def clip_window(p):
    return pathops.op(p, rect(0, 0, W, H), pathops.PathOp.INTERSECTION, fix_winding=True)


def beeldmerk(x, y, w):
    """The beeldmerk (ring with dot), top left at x, y, width w (the width of the circle)."""
    p, _, h = atom("svg/atom/py-atom-logo-beeldmerk-black.svg", 0, 0, w=w)
    return place(p, 1, x, y), h


def logo_lockup(x, y, w):
    """Horizontal logo plus the tagline under the wordmark (py-comp-lockup-logo-tagline-color geometry)."""
    k = w / 104.859
    lg, _, _ = atom("svg/atom/py-atom-logo-horizontal-black.svg", 0, 0, w=92.065 * 1.139 * k)
    out = place(lg, 1, x, y)
    out.addPath(text_path(REG, "The other way of parking", 4.578 * k, x + 30.6 * k, y + 26.55 * k, "start", 0.0594))
    return out, 28.949 * k


def price_badge(cx_, cy_, r, deg=-8.0):
    """Round price badge: bold italic price, unit under it, rotated like the partner and campaign badges.
    Returns (disc, text): print the disc and knock the text out of it."""
    t = pathops.Path()
    pr = VARS["tarief"].replace(" ", "")
    s = BI.fit(pr, r * 0.62, r * 1.55)
    t.addPath(text_path(BI, pr, s, cx_, cy_ + s * 0.22, "middle"))
    u = REG.fit(VARS["tarief_eenheid"], r * 0.21, r * 1.3)
    t.addPath(text_path(REG, VARS["tarief_eenheid"], u, cx_, cy_ + s * 0.22 + u * 1.7, "middle"))
    return circle(cx_, cy_, r), rotate(pathops.simplify(t, fix_winding=True), deg, cx_, cy_)


def location_lockup(x, y, size):
    """P-garage outline plus "Parking" / "DLL" stacked bold (as py-comp-lockup-location-garage, two lines)."""
    ih = size * 2.05
    ic, iw, _ = atom("svg/atom/py-atom-symbol-p-garage-outline.svg", 0, 0, h=ih)
    out = place(ic, 1, x, y)
    tx = x + iw + size * 0.45
    out.addPath(text_path(BOLD, "Parking", size, tx, y + size * 0.95))
    out.addPath(text_path(BOLD, "DLL", size, tx, y + ih))
    return out, ih


def route_arrow(x, y, h, t):
    """Road-sign arrow: ahead, then right (the entrance is the first street right, at the traffic light)."""
    turn = y + h * 0.36
    return union(
        polyline_stroke([(x, y + h), (x, turn), (x + h * 0.55, turn)], t,
                        cap=pathops.LineCap.BUTT_CAP, join=pathops.LineJoin.ROUND_JOIN),
        polygon([(x + h * 0.45, turn - h * 0.36), (x + h * 0.95, turn), (x + h * 0.45, turn + h * 0.36)]))


def info_lines(x, y, size, lead, width):
    """The three facts, key phrase bold (rule 2), left aligned, with the route arrow in front of the last line."""
    out = pathops.Path()
    rows = [
        [(BOLD, VARS["wanneer"]), (REG, " open")],
        [(BOLD, VARS["laadpunten"] + " laadpunten")],
    ]
    for j, segs in enumerate(rows):
        p, wdt = rich(segs, size, x, y + j * lead)
        out.addPath(p)
    ay = y + 2 * lead
    out.addPath(route_arrow(x + 0.6, ay - size * 0.78, size * 0.9, size * 0.17))
    p, _ = rich([(REG, "Inrit "), (BOLD, VARS["inrit_straat"])], size, x + size * 1.15, ay)
    out.addPath(p)
    return out


def variant_watermerk():
    """V1 Watermerk (subtiel): one giant beeldmerk as a light teal watermark over the whole window, two text
    clusters on top: a poster headline left, price badge and location info right."""
    tint, ink = Layer(), Layer()
    # giant beeldmerk, circle 300 cm, dot on pane 4, tail running out at the bottom left
    bm, _ = beeldmerk(cx(3) - 150.0, -92.0, 300.0)
    tint.add(clip_window(bm))
    # left cluster, pane 2: logo, headline, sub line
    x = L(1) + 5.0
    lg, lh = logo_lockup(x, 14.0, 51.0)
    ink.add(lg)
    hs = 9.6
    for j, line in enumerate(["Jouw", "avondje", "uit start", "hier!"]):
        f = BOLD
        ink.text(f, line, hs, x - 0.5, 46.0 + j * hs * 1.08, "start")
    ink.text(REG, "Overdekt parkeren,", 4.6, x, 46.0 + 3 * hs * 1.08 + 11.0, "start")
    ink.text(REG, "4 min van het centrum", 4.6, x, 46.0 + 3 * hs * 1.08 + 16.6, "start")
    # right cluster: badge in pane 6, location lockup and facts in pane 7
    disc, txt = price_badge(cx(5), 46.0, 25.0)
    ink.add(minus(disc, txt))
    ink.text(BOLD, VARS["dag"], 5.2, cx(5), 86.0)
    ink.text(REG, VARS["online"], 4.4, cx(5), 92.0)
    x = L(6) + 5.0
    lk, lkh = location_lockup(x, 22.0, 8.6)
    ink.add(lk)
    ink.add(info_lines(x, 22.0 + lkh + 16.0, 4.9, 7.6, pw(6) - 10))
    return [("druk-teal-tint", tint.d(), TEAL, TINT), ("druk-teal", ink.d(), TEAL, 1.0)]


def variant_poster():
    """V2 Poster (krachtig): the curved corner (right window set, seen first by drivers) is one teal poster
    panel over four panes with everything knocked out; the left window set stays frosted with the route."""
    ink, ko = Layer(), Layer()
    field = rect(L(4) - 7.0, 0, W - L(4) + 7.0, UP[1])     # runs under the mullion left of pane 5 too
    # cropped beeldmerk as image, bleeding off the right and bottom edge (card front language)
    bm, _ = beeldmerk(R(7) - 52.0, 70.0, 120.0)
    # pane 5: logo and headline
    x = L(4) + 5.0
    lg, lh = logo_lockup(x, 14.0, 51.0)
    ko.add(lg)
    hs = 9.6
    for j, line in enumerate(["Jouw", "avondje", "uit start", "hier!"]):
        ko.text(BOLD, line, hs, x - 0.5, 46.0 + j * hs * 1.08, "start")
    # pane 6: price badge (frosted disc, teal text), dagkaart under it
    disc, txt = price_badge(cx(5), 44.0, 25.0)
    ko.add(minus(disc, txt))
    ko.text(BOLD, VARS["dag"], 5.2, cx(5), 86.0)
    ko.text(REG, VARS["online"], 4.4, cx(5), 92.0)
    # pane 7: location lockup and facts
    x = L(6) + 5.0
    lk, lkh = location_lockup(x, 22.0, 8.6)
    ko.add(lk)
    ko.add(info_lines(x, 22.0 + lkh + 16.0, 4.9, 7.6, pw(6) - 10))
    panel = minus(field, union(ko.p, clip_window(bm)))
    ink.add(panel)
    # pane 4, right next to the panel: the route, big
    x = L(3) + 5.0
    ink.add(route_arrow(x + 2.0, 26.0, 30.0, 5.4))
    ink.text(REG, "Inrit", 6.0, x, 76.0, "start")
    ink.text(BOLD, VARS["inrit_straat"], BOLD.fit(VARS["inrit_straat"], 8.6, pw(3) - 9), x - 0.4, 86.0, "start")
    ink.text(REG, "bij het stoplicht rechts", REG.fit("bij het stoplicht rechts", 4.6, pw(3) - 10), x, 95.0, "start")
    return [("druk-teal", ink.d(), TEAL, 1.0)]


def variant_figuren():
    """V3 Figuren (verhaal): the ParkingYou figures walk as one row over the whole window towards the entrance,
    one of them says the price in a ParkingYou speech bubble; headline and info above the row."""
    ink, tint = Layer(), Layer()
    figs = [("svg/atom/py-atom-figure-walk.svg", cx(1) + 3, 92.0),
            ("svg/atom/py-atom-figure-bags-walk.svg", cx(3) + 2, 78.0),
            ("svg/atom/py-atom-figure-wave.svg", cx(5) - 4, 92.0)]
    for rel, x, fh in figs:
        p, fw, _ = atom(rel, 0, 0, h=fh, mirror=True)
        ink.add(clip_window(place(p, 1, x - fw / 2, H - fh)))
    # speech bubble with the price, said by the waving figure under it (tail points down to its head)
    bw = 50.0
    bub, _, bh = atom("svg/atom/py-atom-shape-bubble-solid.svg", 0, 0, w=bw)
    bx, by = cx(5) - bw / 2, 22.0
    bub = place(bub, 1, bx, by)
    t = pathops.Path()
    cxb, cyb = cx(5), by + bw / 2
    pr = VARS["tarief"].replace(" ", "")
    s = BI.fit(pr, 16.0, bw * 0.72)
    t.addPath(text_path(BI, pr, s, cxb, cyb + 2.5, "middle"))
    t.addPath(text_path(REG, VARS["tarief_eenheid"], 5.0, cxb, cyb + 11.5, "middle"))
    ink.add(minus(bub, pathops.simplify(t, fix_winding=True)))
    # pane 2: logo and headline; pane 7: location lockup and facts
    x = L(1) + 5.0
    lg, lh = logo_lockup(x, 10.0, 51.0)
    ink.add(lg)
    hs = 8.6
    for j, line in enumerate(["Parkeer", "hier, de", "stad in!"]):
        ink.text(BOLD, line, hs, x - 0.5, 36.0 + j * hs * 1.08, "start")
    x = L(6) + 5.0
    lk, lkh = location_lockup(x, 10.0, 8.0)
    ink.add(lk)
    ink.add(info_lines(x, 10.0 + lkh + 12.0, 4.7, 7.2, pw(6) - 10))
    return [("druk-teal", ink.d(), TEAL, 1.0)]


def price_bubble(x, y, w, deg=-6.8):
    """The price in the ParkingYou beeldmerk shape (speech bubble), like the campaign and P+R price bubbles
    (rule 19: price bold, unit regular, rotated about -6.8 degrees, pointer at the bottom).
    Returns (bubble, text): the bubble is knocked out of the panel, the text stays ink inside it."""
    bub, _, bh = atom("svg/atom/py-atom-shape-bubble-solid.svg", 0, 0, w=w)
    bub = place(bub, 1, x, y)
    cx_, cy_ = x + w / 2, y + w / 2
    t = pathops.Path()
    pr = VARS["tarief"].replace(" ", "")
    s = BI.fit(pr, w * 0.34, w * 0.74)
    t.addPath(text_path(BI, pr, s, cx_, cy_ + s * 0.2, "middle"))
    u = REG.fit(VARS["tarief_eenheid"], w * 0.105, w * 0.6)
    t.addPath(text_path(REG, VARS["tarief_eenheid"], u, cx_, cy_ + s * 0.2 + u * 1.75, "middle"))
    return bub, rotate(pathops.simplify(t, fix_winding=True), deg, cx_, cy_), bh


def variant_combi():
    """V4 Combinatie (2 + 3), ordered by who sees what. The Vestdijk is one way: drivers see the right window set
    (the curved corner) and hardly the left one, pedestrians see the left one.
    Right, for drivers: one teal poster panel from top to bottom with everything they need to drive in, knocked out:
    the name and opening times (pane 7, seen first), the price in the beeldmerk bubble with the day maximum (pane 6),
    the route to the entrance and the charging points (pane 5, seen last, just before the traffic light).
    Left, for pedestrians: logo and headline, large ParkingYou figures, walking time and online booking."""
    ink, ko = Layer(), Layer()
    M = 5.0
    field = rect(L(4) - 7.0, 0, W - L(4) + 7.0, H)          # whole height, under the mullion left of pane 5 too
    bm, _ = beeldmerk(R(7) - 48.0, 104.0, 120.0)           # cropped beeldmerk, bottom right (card front language)

    # pane 7: location lockup and opening times
    x = L(6) + M
    _, iw0, _ = atom("svg/atom/py-atom-symbol-p-garage-outline.svg", 0, 0, h=2.05)
    ls = min(10.2, (pw(6) - 2 * M) / (iw0 + 0.45 + BOLD.width("Parking", 1.0)))
    lk, lkh = location_lockup(x, 12.0, ls)
    ko.add(lk)
    y = 12.0 + lkh + 24.0
    for t in ["Avond &", "weekend"]:
        ko.text(BOLD, t, BOLD.fit("weekend", 11.0, pw(6) - 2 * M), x - 0.4, y, "start")
        y += 11.5
    ko.text(REG, VARS["open_1"], REG.fit(VARS["open_1"], 6.0, pw(6) - 2 * M), x, y - 1.5, "start")
    # spaces: underground garage and the parking deck (same entrance, tariff and hours)
    rows = [[(BOLD, VARS["plaatsen_garage"]), (REG, " ondergronds")],
            [(BOLD, VARS["plaatsen_dek"]), (REG, " op het dek")]]
    ps = min((pw(6) - 2 * M) / sum(f.width(t, 1.0) for f, t in r) for r in rows)
    ps = min(ps, 7.6)
    ss = 9.0                                               # P sign instead of the word "Parkeerplaatsen"
    sign = rect(x, y + 20.0, ss, ss, 1.8)
    ko.add(minus(sign, text_path(BOLD, "P", 7.4, x + ss / 2, y + 20.0 + ss / 2 + 2.6, "middle")))
    py = y + 37.0
    for r in rows:
        pth, _ = rich(r, ps, x, py)
        ko.add(pth)
        py += ps * 1.3

    # pane 6: the price in the beeldmerk bubble (frosted bubble, teal price), day maximum under it
    bw = pw(5) - 6.0
    bub, txt, bh = price_bubble(cx(5) - bw / 2, 10.0, bw)
    ko.add(minus(bub, txt))
    y = 10.0 + bh + 14.0
    ko.text(BOLD, "max. " + VARS["max_dag"], BOLD.fit("max. " + VARS["max_dag"], 9.0, pw(5) - 2 * M), cx(5), y + 4.0)
    ko.text(REG, "per dag", 6.4, cx(5), y + 12.5)

    # pane 5: the route on top (arrow, street); the charging points as one quiet line at the bottom of the light
    x = L(4) + M
    ko.add(route_arrow(x + 1.5, 12.0, 30.0, 6.0))
    ko.text(REG, "Inrit", 7.0, x, 56.0, "start")
    ko.text(BOLD, VARS["inrit_straat"], BOLD.fit(VARS["inrit_straat"], 9.4, pw(4) - 2 * M + 1), x - 0.4, 66.0, "start")
    ev, ew, eh = atom("svg/atom/py-atom-picto-ev.svg", 0, 0, h=13.0)
    ko.add(place(ev, 1, x, 112.0))
    lp = VARS["laadpunten"] + " laadpunten"
    ko.text(BOLD, lp, BOLD.fit(lp, 6.0, pw(4) - 2 * M - ew - 2.5), x + ew + 2.5, 112.0 + eh - 3.4, "start")

    # lower lights, subtle wayfinding: most drivers turn left at the traffic light towards the Heuvel and queue there
    # at weekends; this garage is right. Question in pane 5, junction pictogram in pane 6: left thin, right bold.
    x = L(4) + M
    ko.text(BOLD, "Geen zin in", BOLD.fit("Geen zin in", 7.0, pw(4) - 2 * M), x, LOW[0] + 22.0, "start")
    ko.text(BOLD, "wachten?", BOLD.fit("Geen zin in", 7.0, pw(4) - 2 * M), x, LOW[0] + 30.5, "start")
    jx, jy = cx(5), LOW[0] + 25.0                         # junction point
    thin, thick, arm, head = 1.6, 4.2, 14.0, 4.5
    ko.add(polyline_stroke([(jx, LOW[1] - 4.0), (jx, jy)], thick, cap=pathops.LineCap.BUTT_CAP))
    ko.add(polyline_stroke([(jx, jy), (jx - arm, jy)], thin, cap=pathops.LineCap.BUTT_CAP))       # left: Heuvel
    ko.add(polygon([(jx - arm, jy - head * 0.6), (jx - arm - head, jy), (jx - arm, jy + head * 0.6)]))
    ko.add(polyline_stroke([(jx - thick / 2, jy), (jx + arm, jy)], thick, cap=pathops.LineCap.BUTT_CAP))  # right: DLL
    ko.add(polygon([(jx + arm - 1.0, jy - head * 1.3), (jx + arm + head * 1.6, jy), (jx + arm - 1.0, jy + head * 1.3)]))
    ko.text(REG, "Heuvel", 3.8, jx - arm - 1.0, jy + 8.0, "middle")
    ko.text(BOLD, "DLL", 5.0, jx + arm + 2.0, jy + 10.0, "middle")
    ink.add(minus(field, union(ko.p, clip_window(bm))))

    # left window set, for pedestrians: large text above the figures
    # pane 2: logo and headline
    x = L(1) + M
    lg, lh = logo_lockup(x, 8.0, pw(1) - 2 * M)
    ink.add(lg)
    lines = ["Jouw", "avondje", "uit start", "hier!"]
    hs = min(BOLD.fit(t, 9.0, pw(1) - 2 * M + 1) for t in lines)
    y = 8.0 + lh + 6.0 + hs * 0.72
    for line in lines:
        ink.text(BOLD, line, hs, x - 0.5, y, "start")
        y += hs * 1.04
    # pane 3: walking time
    x = L(2) + M
    ink.text(BOLD, "4 min", BOLD.fit("4 min", 15.0, pw(2) - 2 * M), x - 0.8, 24.0, "start")
    ink.text(REG, "lopen naar", REG.fit("lopen naar", 8.0, pw(2) - 2 * M), x, 35.0, "start")
    ink.text(REG, "het centrum", REG.fit("het centrum", 8.0, pw(2) - 2 * M), x, 44.0, "start")
    # pane 4: online booking
    x = L(3) + M
    ink.text(BOLD, "Reserveer", BOLD.fit("Reserveer", 10.0, pw(3) - 2 * M), x - 0.6, 24.0, "start")
    ink.text(REG, "online op", REG.fit("online op", 8.0, pw(3) - 2 * M), x, 35.0, "start")
    ink.text(BOLD, VARS["url_kort"], BOLD.fit(VARS["url_kort"], 8.0, pw(3) - 2 * M), x, 44.0, "start")

    # the figures, large, walking towards the entrance (mirrored), feet on the bottom edge
    for rel, xc, fh in [("svg/atom/py-atom-figure-wave.svg", 60.0, 124.0),
                        ("svg/atom/py-atom-figure-walk.svg", cx(2) + 2, 120.0),
                        ("svg/atom/py-atom-figure-bags-walk.svg", cx(3) + 3, 112.0)]:
        p_, fw, _ = atom(rel, 0, 0, h=fh, mirror=True)
        left = rect(0, 0, L(4) - 7.0, H)                   # stop at the panel edge (inside the mullion)
        ink.add(pathops.op(place(p_, 1, xc - fw / 2, H - fh), left, pathops.PathOp.INTERSECTION, fix_winding=True))
    return [("druk-teal", ink.d(), TEAL, 1.0)]


def variant_billboard():
    """V5 Billboard: the two middle panes (4 and 5, either side of the centre mullion) are one teal billboard from top
    to bottom; the six panes around it are wayfinding and info on one grid (icon, headline, short line), like signage.
    A teal strip along the bottom edge runs through all panes into the billboard, so the window reads as one whole."""
    ink, ko = Layer(), Layer()
    M = 5.0
    ICON_T, ICON_B, HEAD, SUB = 16.0, 58.0, 73.0, 82.0
    gap_l = (L(3) - R(2)) / 2
    gap_r = (L(5) - R(4)) / 2
    field = rect(L(3) - gap_l, 0, R(4) + gap_r - (L(3) - gap_l), H)
    ring, _ = beeldmerk(254.0 - 70.0, 132.0, 140.0)        # cropped beeldmerk in the lower lights, over the mullion

    # billboard, pane 4: logo and headline
    x = L(3) + M
    lg, lh = logo_lockup(x, 10.0, pw(3) - 2 * M)
    ko.add(lg)
    lines = ["Jouw", "avondje", "uit start", "hier!"]
    hs = min(BOLD.fit(t, 12.5, pw(3) - 2 * M + 1) for t in lines)
    y = 10.0 + lh + 10.0 + hs * 0.72
    for line in lines:
        ko.text(BOLD, line, hs, x - 0.6, y, "start")
        y += hs * 1.06
    # billboard, pane 5: the price in the beeldmerk bubble, day ticket under it
    bw = pw(4) - 6.0
    bub, txt, bh = price_bubble(cx(4) - bw / 2, 12.0, bw)
    ko.add(minus(bub, txt))
    y = 12.0 + bh + 13.0
    ko.text(BOLD, VARS["dag"], BOLD.fit(VARS["dag"], 8.0, pw(4) - 2 * M), cx(4), y)
    ko.text(REG, VARS["online"], REG.fit(VARS["online"], 6.0, pw(4) - 2 * M), cx(4), y + 9.0)
    ink.add(minus(field, union(ko.p, clip_window(ring))))

    # strip along the bottom edge through all panes
    ink.add(rect(0, H - 9.0, W, 9.0))

    # wayfinding and info panes, one grid
    def head(i, t, sub=None, sub2=None):
        ink.text(BOLD, t, BOLD.fit(t, 9.0, pw(i) - 2 * M), cx(i), HEAD)
        if sub:
            ink.text(REG, sub, REG.fit(sub, 6.0, pw(i) - 2 * M), cx(i), SUB)
        if sub2:
            ink.text(REG, sub2, REG.fit(sub2, 6.0, pw(i) - 2 * M), cx(i), SUB + 7.5)

    def icon(i, rel, h):
        p_, aw, ah = atom(rel, 0, 0, h=h)
        ink.add(place(p_, 1, cx(i) - aw / 2, ICON_B - ah))

    # pane 1 (narrow): parking marker
    ink.text(BOLD, "P", BOLD.fit("P", 34.0, pw(0) - 4), cx(0), ICON_B)
    # pane 2: route, nearest to the traffic light
    x = cx(1)
    a_h = ICON_B - ICON_T
    ink.add(route_arrow(x - a_h * 0.42, ICON_T, a_h, 6.5))
    head(1, VARS["inrit_straat"], "inrit, bij het", "stoplicht rechts")
    # pane 3: location
    icon(2, "svg/atom/py-atom-symbol-p-garage-outline.svg", ICON_B - ICON_T)
    head(2, VARS["naam"], VARS["overdekt"] + ", " + VARS["plaatsen"])
    # pane 6: opening times
    x, r = cx(5), (ICON_B - ICON_T) / 2
    mc = (x + 2.0, ICON_B - r)
    ink.add(minus(circle(mc[0], mc[1], r), circle(mc[0] + r * 0.55, mc[1] - r * 0.37, r * 0.86)))
    head(5, VARS["wanneer"], VARS["open_1"], "za–zo hele dag")
    # pane 7: charging
    icon(6, "svg/atom/py-atom-picto-ev.svg", ICON_B - ICON_T)
    head(6, VARS["laadpunten"] + " laadpunten", "laad terwijl", "je uit bent")
    # pane 8 (narrow): walking time
    wk, ww, wh = atom("svg/atom/py-atom-figure-walk.svg", 0, 0, h=ICON_B - ICON_T, mirror=True)
    ink.add(place(wk, 1, cx(7) - ww / 2, ICON_T))
    ink.text(BOLD, "4 min", BOLD.fit("4 min", 9.0, pw(7) - 4), cx(7), HEAD)
    ink.text(REG, "centrum", REG.fit("centrum", 6.0, pw(7) - 4), cx(7), SUB)
    return [("druk-teal", ink.d(), TEAL, 1.0)]


VARIANTS = [
    ("v1-watermerk", "Variant 1: Watermerk (subtiel)", variant_watermerk),
    ("v2-poster", "Variant 2: Poster (krachtig)", variant_poster),
    ("v3-figuren", "Variant 3: Figuren (verhaal)", variant_figuren),
    ("v4-combi", "Variant 4: Combinatie poster en figuren", variant_combi),
    ("v5-billboard", "Variant 5: Billboard in het midden", variant_billboard),
]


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


def write(layers, title, preview=False):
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
    body = "".join(
        f'<g id="{name}" fill="{col}"' + (f' fill-opacity="{op}"' if op < 1 else "") + f'><path d="{d}"/></g>\n'
        for name, d, col, op in layers if d)
    return f"""<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}cm" height="{H}cm">
<title>Parking DLL raamstickers (Vestdijk), {title}</title>
<desc>Units: 1 = 1 cm (pane grid from DLL_Raam.svg). Layers: kozijn = guide, does not print. matglasfolie = frosted film.
druk-teal = {TEAL} (DLL Teal Light, PMS 3025 C), druk-teal-tint = the same teal at {int(TINT * 100)} percent (screen).
Knock-outs are holes (no ink, the frosted film shows). All text outlined. Built by tools/build_raam_dll.py.</desc>{defs}
<g id="matglasfolie">{rects(pane_rects(), frost_fill)}</g>
{body}<g id="kozijn">{rects(frame_rects(), FRAME)}</g>
</svg>
"""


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


def render_pdf(svg_text, pdf, scale=0.1):
    """Vector PDF of the print file at a reduced scale (the window is wider than a PDF page may be: 200 inch).
    Scale 1:10 by default: 1 cm on the page is 10 cm on the window."""
    tmp = os.path.join(OUT, ".pdf.html")
    wcm, hcm = W * scale, H * scale
    svg = svg_text.replace(f'width="{W}cm" height="{H}cm"', f'width="{wcm:.3f}cm" height="{hcm:.3f}cm"')
    svg = svg.split("?>", 1)[1] if svg.startswith("<?xml") else svg
    with open(tmp, "w", encoding="utf-8") as f:
        f.write(f"<!doctype html><html><head><meta charset='utf-8'><style>@page {{ size: {wcm:.3f}cm {hcm:.3f}cm; margin: 0 }}"
                f" html,body {{ margin:0 }} svg {{ display:block }}</style></head><body>{svg}</body></html>")
    js = f"""
const {{chromium}} = require('playwright');
(async () => {{
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto('file://{tmp}');
  await p.pdf({{path: '{pdf}', width: '{wcm:.3f}cm', height: '{hcm:.3f}cm', printBackground: true, pageRanges: '1'}});
  await b.close();
}})();
"""
    try:
        subprocess.run(["node", "-e", js], check=True)
    finally:
        os.remove(tmp)


def main():
    os.makedirs(OUT, exist_ok=True)
    only = sys.argv[1:]
    for key, title, fn in VARIANTS:
        if only and key not in only:
            continue
        layers = fn()
        out_svg = os.path.join(OUT, f"parkingyou-dll-raam-{key}.svg")
        with open(out_svg, "w", encoding="utf-8") as f:
            f.write(write(layers, title))
        png = os.path.join(OUT, f"parkingyou-dll-raam-{key}-preview.png")
        render_png(write(layers, title, preview=True), png)
        print(png)
        if key == "v4-combi":
            pdf = os.path.join(OUT, f"parkingyou-dll-raam-{key}-schaal-1op10.pdf")
            render_pdf(write(layers, title), pdf)
            print(pdf)


if __name__ == "__main__":
    sys.exit(main())
