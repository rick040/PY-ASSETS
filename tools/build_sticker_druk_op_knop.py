#!/usr/bin/env python3
"""Build the terminal sticker "Druk op knop voor parkeerticket" (arrow down), new in December 2026.

Not on the sheet TerminalStickers_September2026.pdf: a new sticker in the same language as the sheet (white sticker, navy
artwork, navy disc with a white arrow down as on py-app-sticker-terminal-bankpas-invoeren, corner radius 3.59 mm).
Visual instead of copy: a pictogram row "finger on button > parking ticket" carries the message, the arrow points at the
ticket button of the inrijzuil. The pictograms (hand on button, chevron, ticket) are new drawings, not library atoms.

Variants:
  beeld-tekst   pictogram row, "Druk op knop" bold and "Press button" italic, arrow
  beeld-klein   pictogram row, one small line "Druk op knop voor parkeerticket" (3.6 mm), arrow
  beeld         pictogram row and arrow only, no text

Output (drukwerk/terminalsticker-druk-op-knop/), per variant:
  parkingyou-terminalsticker-druk-op-knop-<variant>.svg           editable artwork, live Ubuntu text, trim plus 3 mm bleed
  parkingyou-terminalsticker-druk-op-knop-<variant>.pdf           print file: DeviceCMYK token blue, Ubuntu embedded,
                                                                  TrimBox and BleedBox, cut line as spot CutContour
  parkingyou-terminalsticker-druk-op-knop-<variant>-preview.png   RGB preview (magenta line = cut line, does not print)
plus parkingyou-terminalsticker-druk-op-knop-varianten.png (all variants at the same scale).

Usage: python3 -I tools/build_sticker_druk_op_knop.py
Needs: reportlab, cairosvg, pymupdf, fonttools, Pillow, the Ubuntu fonts from fonts/ installed (~/.fonts plus fc-cache).
"""
import os

import cairosvg
import fitz
from fontTools.ttLib import TTFont as FT
from PIL import Image
from reportlab.lib.colors import CMYKColor, CMYKColorSep
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FONTS = os.path.join(ROOT, "fonts")
OUT = os.path.join(ROOT, "drukwerk", "terminalsticker-druk-op-knop")
NAME = "parkingyou-terminalsticker-druk-op-knop"

BLUE = "#1A3580"
WHITE = "#FFFFFF"
CMYK = {BLUE: (1.00, 0.83, 0.00, 0.17), WHITE: (0, 0, 0, 0)}  # tokens.json, handbook 1.3
CUT_HEX = "#EE4D9B"   # cut line colour of the templates
MM = 72 / 25.4
BLEED = 3.0
RADIUS = 3.59         # as bankpas invoeren
CUT_INSET = 0.2       # cut line 0.2 mm inside the trim (print rule 9)
W_TRIM = 60.0
DISC = 7.734          # py-atom-icon-arrow-down-circle
ARROW = [(1.455, 4.605), (3.872, 6.279), (6.279, 4.605), (5.818, 3.674), (4.474, 4.44), (4.38, 1.455), (3.351, 1.455),
         (3.258, 4.435), (1.915, 3.674)]

FACES = {"bold": ("Ubuntu-Bold.ttf", "Ubuntu", ' font-weight="bold"'),
         "regular": ("Ubuntu-Regular.ttf", "Ubuntu", ""),
         "italic": ("Ubuntu-MediumItalic.ttf", "Ubuntu Medium", ' font-style="italic"')}

# variant: text lines (variable, face, size, text, baseline from trim top), disc top, trim height. Pictogram row: y 4.5 to 19.5.
VARIANTS = {
    "beeld-tekst": {"lines": [("text-nl", "bold", 6.0, "Druk op knop", 28.6), ("text-en", "italic", 4.4, "Press button", 34.0)],
                    "disc_y": 37.2, "h": 47.9},
    "beeld-klein": {"lines": [("text-nl", [("bold", "Druk op knop"), ("regular", " voor parkeerticket")], 3.6, None, 26.6)],
                    "disc_y": 29.6, "h": 40.3},
    "beeld": {"lines": [], "disc_y": 25.0, "h": 35.7},
}

# ---------------------------------------------------------------- pictograms (mm, local coordinates)
# primitives: ("circle", cx, cy, r, fill, stroke, sw) | ("rrect", x, y, w, h, r, fill, stroke, sw) | ("poly", pts, fill)


def hand():
    """Index finger pointing up, tip at (0, 0). Drawn twice: a white halo first, then navy."""
    parts = [(-1.5, 0, 3.0, 9.5, 1.5),      # index finger
             (-1.7, 6.2, 8.6, 7.2, 2.4),    # back of the hand
             (1.7, 4.9, 1.9, 4, 0.95), (3.5, 5.2, 1.9, 4, 0.95), (5.2, 5.8, 1.8, 4, 0.9),  # folded fingers
             (-3.7, 7.2, 3.6, 2.5, 1.25)]   # thumb
    out = [("rrect", x, y, w, h, r, WHITE, WHITE, 1.3) for x, y, w, h, r in parts]
    out += [("rrect", x, y, w, h, r, BLUE, None, 0) for x, y, w, h, r in parts]
    for x in (3.55, 5.3):                   # gaps between the folded fingers
        out.append(("rrect", x - 0.12, 5.6, 0.24, 2.6, 0.12, WHITE, None, 0))
    return out


BUTTON = [("circle", 0, 0, 6.6, None, BLUE, 1.1), ("circle", 0, 0, 4.1, BLUE, None, 0)]
TICKET = [("rrect", 0, 0, 10.5, 15, 1.3, BLUE, None, 0),
          ("circle", 0, 9.6, 1.15, WHITE, None, 0), ("circle", 10.5, 9.6, 1.15, WHITE, None, 0)] + \
         [("rrect", 2.0 + i * 0.95, 9.3, 0.45, 0.6, 0.2, WHITE, None, 0) for i in range(7)] + \
         [("rrect", x, 11.4, w, 2.1, 0, WHITE, None, 0) for x, w in ((2.2, 0.5), (3.1, 0.9), (4.4, 0.4), (5.2, 0.4),
                                                                     (6.0, 0.9), (7.3, 0.4), (8.0, 0.4))]
CHEVRON = [("poly", [(0, 0), (1.5, 0), (4.3, 3.2), (1.5, 6.4), (0, 6.4), (2.8, 3.2)], BLUE)]


def groups(cx):
    """(prims, tx, ty, rotation deg) in page mm; the row is centred on cx. Row box: 38.5 x 15 mm from y = BLEED + 4.5."""
    x0, y0 = cx - 38.5 / 2, BLEED + 4.5
    bx, by = x0 + 7.2, y0 + 6.7
    return [(BUTTON, bx, by, 0), (hand(), bx + 0.4, by + 0.3, -32), (CHEVRON, x0 + 20.0, y0 + 4.3, 0), (TICKET, x0 + 28, y0, 0)]


P_SIZE, P_POS = 8.6, (28 + 2.75, 7.6)   # white bold P on the ticket, relative to the row origin

_ft = {}


def width(face, size, s):
    if face not in _ft:
        f = FT(os.path.join(FONTS, FACES[face][0]))
        _ft[face] = (f.getBestCmap(), f["hmtx"], f["head"].unitsPerEm)
    cmap, hmtx, upm = _ft[face]
    return sum(hmtx[cmap[ord(ch)]][0] for ch in s) * size / upm


def layout(v):
    spec = VARIANTS[v]
    cx = BLEED + W_TRIM / 2
    lines = []
    for var, f, sz, t, y in spec["lines"]:
        segs = f if isinstance(f, list) else [(f, t)]   # a line may mix faces: [(face, text), ...]
        x = cx - sum(width(a, sz, b) for a, b in segs) / 2
        for i, (a, b) in enumerate(segs):
            lines.append((var if len(segs) == 1 else f"{var}-{i + 1}", a, sz, b, round(x, 3), BLEED + y, BLUE))
            x += width(a, sz, b)
    lines.append(("ticket-p", "bold", P_SIZE, "P", cx - 38.5 / 2 + P_POS[0], BLEED + 4.5 + P_POS[1], WHITE))
    return {"w": W_TRIM, "h": spec["h"], "lines": lines, "groups": groups(cx),
            "disc": (round(cx - DISC / 2, 3), BLEED + spec["disc_y"])}


# ---------------------------------------------------------------- SVG

def svg_prim(p):
    def paint(fill, stroke, sw):
        return f'fill="{fill or "none"}"' + (f' stroke="{stroke}" stroke-width="{sw:g}"' if stroke else "")
    if p[0] == "circle":
        _, cx, cy, r, f, s, sw = p
        return f'<circle cx="{cx:g}" cy="{cy:g}" r="{r:g}" {paint(f, s, sw)}/>'
    if p[0] == "rrect":
        _, x, y, w, h, r, f, s, sw = p
        return f'<rect x="{x:g}" y="{y:g}" width="{w:g}" height="{h:g}" rx="{r:g}" {paint(f, s, sw)}/>'
    return f'<path d="M{"L".join(f"{x:g} {y:g}" for x, y in p[1])}Z" fill="{p[2]}"/>'


def build_svg(v, L):
    W, H = L["w"] + 2 * BLEED, L["h"] + 2 * BLEED
    dx, dy = L["disc"]
    o = [f'<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="{W:g}mm" height="{H:g}mm" '
         f'viewBox="0 0 {W:g} {H:g}">\n<title>{NAME}-{v}: Terminalsticker druk op knop voor parkeerticket ({v})</title>\n'
         f'<g id="{NAME}-{v}"><rect width="{W:g}" height="{H:g}" fill="#FFFFFF"/>']
    for gid, (prims, tx, ty, rot) in zip(("picto-button", "picto-hand", "picto-chevron", "picto-ticket"), L["groups"]):
        o.append(f'<g id="{gid}" transform="translate({tx:g} {ty:g}) rotate({rot:g})">' + "".join(map(svg_prim, prims)) + "</g>")
    for var, face, size, t, x, y, col in L["lines"]:
        _, fam, extra = FACES[face]
        o.append(f'<text x="{x:g}" y="{y:g}" font-family="{fam}" font-size="{size:g}"{extra} fill="{col}" '
                 f'data-variable="{var}" xml:space="preserve">{t}</text>')
    pts = "L".join(f"{x:g} {y:g}" for x, y in ARROW)
    o.append(f'<g data-element="py-atom-icon-arrow-down-circle" transform="translate({dx:g} {dy:g})">'
             f'<circle cx="{DISC / 2:g}" cy="{DISC / 2:g}" r="{DISC / 2:g}" fill="{BLUE}"/><path d="M{pts}Z" fill="#FFFFFF"/></g>')
    i = BLEED + CUT_INSET
    o.append(f'<g id="cut-contour" data-spot="CutContour"><rect x="{i:g}" y="{i:g}" width="{L["w"] - 2 * CUT_INSET:g}" '
             f'height="{L["h"] - 2 * CUT_INSET:g}" fill="none" stroke="{CUT_HEX}" stroke-width="0.353" '
             f'rx="{RADIUS - CUT_INSET:g}" ry="{RADIUS - CUT_INSET:g}"/></g></g>\n</svg>\n')
    return "".join(o)


# ---------------------------------------------------------------- PDF

def pdf_prim(c, p):
    """Drawn inside a flipped coordinate system (mm, origin top left)."""
    if p[0] == "poly":
        path = c.beginPath()
        path.moveTo(*p[1][0])
        for pt in p[1][1:]:
            path.lineTo(*pt)
        path.close()
        c.setFillColor(CMYKColor(*CMYK[p[2]]))
        c.drawPath(path, stroke=0, fill=1)
        return
    f, s, sw = p[-3:]
    if f:
        c.setFillColor(CMYKColor(*CMYK[f]))
    if s:
        c.setStrokeColor(CMYKColor(*CMYK[s]))
        c.setLineWidth(sw)
    if p[0] == "circle":
        c.circle(p[1], p[2], p[3], stroke=int(bool(s)), fill=int(bool(f)))
    elif p[5] > 0:
        c.roundRect(p[1], p[2], p[3], p[4], p[5], stroke=int(bool(s)), fill=int(bool(f)))
    else:
        c.rect(p[1], p[2], p[3], p[4], stroke=int(bool(s)), fill=int(bool(f)))


def build_pdf(v, L, path):
    W, H = L["w"] + 2 * BLEED, L["h"] + 2 * BLEED
    for face, (file, _, _) in FACES.items():
        pdfmetrics.registerFont(TTFont("PY-" + face, os.path.join(FONTS, file)))
    c = canvas.Canvas(path, pagesize=(W * MM, H * MM), pageCompression=1, initialFontName="PY-bold")
    c.setTitle(f"ParkingYou terminalsticker druk op knop voor parkeerticket ({v}), {L['w']:g} x {L['h']:g} mm + 3 mm afloop")
    c.setAuthor("ParkingYou")
    c.setSubject("CMYK, snijlijn als steunkleur CutContour (overdruk)")
    c.setTrimBox((BLEED * MM, BLEED * MM, (W - BLEED) * MM, (H - BLEED) * MM))
    c.setBleedBox((0, 0, W * MM, H * MM))
    c.saveState()
    c.translate(0, H * MM)
    c.scale(MM, -MM)
    dx, dy = L["disc"]
    disc = [("circle", DISC / 2, DISC / 2, DISC / 2, BLUE, None, 0), ("poly", ARROW, WHITE)]
    for prims, tx, ty, rot in L["groups"] + [(disc, dx, dy, 0)]:
        c.saveState()
        c.translate(tx, ty)
        c.rotate(rot)
        for p in prims:
            pdf_prim(c, p)
        c.restoreState()
    c.restoreState()
    for _, face, size, t, x, y, col in L["lines"]:
        c.setFillColor(CMYKColor(*CMYK[col]))
        c.setFont("PY-" + face, size * MM)
        c.drawString(x * MM, (H - y) * MM, t)
    c.saveState()
    c.setStrokeOverprint(True)
    c.setOverprintMask(True)
    c.setStrokeColor(CMYKColorSep(0, 1, 0, 0, spotName="CutContour", density=1))
    c.setLineWidth(0.25)
    i = BLEED + CUT_INSET
    c.roundRect(i * MM, i * MM, (L["w"] - 2 * CUT_INSET) * MM, (L["h"] - 2 * CUT_INSET) * MM, (RADIUS - CUT_INSET) * MM,
                stroke=1, fill=0)
    c.restoreState()
    c.showPage()
    c.save()


def check_pdf(path, L):
    doc = fitz.open(path)
    p = doc[0]
    mm = 25.4 / 72
    raw = b"".join(doc.xref_stream(x) or b"" for x in range(1, doc.xref_length()) if doc.xref_is_stream(x)
                   and "/FontFile" not in doc.xref_object(x))
    objs = " ".join(doc.xref_object(x) for x in range(1, doc.xref_length()))
    assert b" rg" not in raw and b" RG" not in raw and "/DeviceRGB" not in objs, "RGB in the print file"
    assert "/CutContour" in objs and "/Separation" in objs, "spot CutContour missing"
    assert abs(p.trimbox.width * mm - L["w"]) < 0.01 and abs(p.trimbox.height * mm - L["h"]) < 0.01
    words = " ".join(w[4] for w in p.get_text("words"))
    print(f"  page {p.rect.width * mm:.1f} x {p.rect.height * mm:.1f} mm, trim {p.trimbox.width * mm:.1f} x "
          f"{p.trimbox.height * mm:.1f} mm, fonts {sorted({f[3].split('+')[-1] for f in p.get_fonts()})}, text: {words}")


def sheet(pngs):
    """Both variants at the same scale on a grey ground (as stuck on the zuil)."""
    ims = [Image.open(p).convert("RGB") for p in pngs]
    pad = 60
    W = sum(i.width for i in ims) + pad * (len(ims) + 1)
    Hh = max(i.height for i in ims) + 2 * pad
    s = Image.new("RGB", (W, Hh), "#8E8C86")
    x = pad
    for im in ims:
        s.paste(im, (x, (Hh - im.height) // 2))
        x += im.width + pad
    s.save(os.path.join(OUT, NAME + "-varianten.png"))


def main():
    os.makedirs(OUT, exist_ok=True)
    pngs = []
    for v in VARIANTS:
        L = layout(v)
        base = os.path.join(OUT, f"{NAME}-{v}")
        with open(base + ".svg", "w", encoding="utf-8") as f:
            f.write(build_svg(v, L))
        build_pdf(v, L, base + ".pdf")
        print(v)
        check_pdf(base + ".pdf", L)
        cairosvg.svg2png(url=base + ".svg", write_to=base + "-preview.png", scale=20 * 25.4 / 96)  # 20 px per mm
        pngs.append(base + "-preview.png")
    sheet(pngs)
    print("written", os.path.relpath(OUT, ROOT))


if __name__ == "__main__":
    main()
