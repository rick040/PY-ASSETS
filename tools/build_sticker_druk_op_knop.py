#!/usr/bin/env python3
"""Build the terminal sticker "Druk op knop voor parkeerticket" (arrow down), new in December 2026.

Not on the sheet TerminalStickers_September2026.pdf: a new sticker in the same language as the sheet. Model:
py-app-sticker-terminal-bankpas-invoeren (white sticker, navy Ubuntu 7.06 mm with the first words bold, navy disc with a
white arrow down below the text, corner radius 3.59 mm) and py-app-sticker-terminal-druk-3-seconden (Dutch bold, English
italic). The sticker goes above the ticket button of the inrijzuil; the arrow points at the button.

Variants:
  nl      Druk op knop / voor parkeerticket
  nl-en   same plus the English line "Press button for parking ticket" (italic, as on druk 3 seconden)

Output (drukwerk/terminalsticker-druk-op-knop/), per variant:
  parkingyou-terminalsticker-druk-op-knop-<variant>.svg           editable artwork, live Ubuntu text, trim plus 3 mm bleed
  parkingyou-terminalsticker-druk-op-knop-<variant>.pdf           print file: DeviceCMYK token blue, Ubuntu embedded,
                                                                  TrimBox and BleedBox, cut line as spot CutContour
  parkingyou-terminalsticker-druk-op-knop-<variant>-preview.png   RGB preview (magenta line = cut line, does not print)
plus parkingyou-terminalsticker-druk-op-knop-varianten.png (both variants at the same scale).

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
BLUE_CMYK = (1.00, 0.83, 0.00, 0.17)  # tokens.json, handbook 1.3
CUT_HEX = "#EE4D9B"                   # cut line colour of the templates
MM = 72 / 25.4
BLEED = 3.0
RADIUS = 3.59     # as bankpas invoeren
CUT_INSET = 0.2   # cut line 0.2 mm inside the trim (print rule 9)
PAD_X = 6.0       # side padding, as bankpas invoeren (5.7 mm)
SIZE = 7.06       # text size of bankpas invoeren
SIZE_EN = 4.6
DISC = 7.734      # py-atom-icon-arrow-down-circle
ARROW = [(1.455, 4.605), (3.872, 6.279), (6.279, 4.605), (5.818, 3.674), (4.474, 4.44), (4.38, 1.455), (3.351, 1.455),
         (3.258, 4.435), (1.915, 3.674)]

# font key: (file, svg font-family, svg extra attributes)
FACES = {
    "bold": ("Ubuntu-Bold.ttf", "Ubuntu", ' font-weight="bold"'),
    "regular": ("Ubuntu-Regular.ttf", "Ubuntu", ""),
    "italic": ("Ubuntu-MediumItalic.ttf", "Ubuntu Medium", ' font-style="italic"'),
}

# variant: lines (variable, face, size, text, baseline from trim top), disc top, trim height
VARIANTS = {
    "nl": {"lines": [("text-1", "bold", SIZE, "Druk op knop", 10.6), ("text-2", "regular", SIZE, "voor parkeerticket", 19.1)],
           "disc_y": 23.5, "h": 34.0},
    "nl-en": {"lines": [("text-1", "bold", SIZE, "Druk op knop", 10.6), ("text-2", "regular", SIZE, "voor parkeerticket", 19.1),
                        ("text-en", "italic", SIZE_EN, "Press button for parking ticket", 25.7)],
              "disc_y": 29.4, "h": 39.9},
}

_ft = {}


def width(face, size, s):
    if face not in _ft:
        f = FT(os.path.join(FONTS, FACES[face][0]))
        _ft[face] = (f.getBestCmap(), f["hmtx"], f["head"].unitsPerEm)
    cmap, hmtx, upm = _ft[face]
    return sum(hmtx[cmap[ord(ch)]][0] for ch in s) * size / upm


def layout(v):
    """Trim width from the widest line; every line and the disc centred. Coordinates in page mm (bleed included)."""
    spec = VARIANTS[v]
    w = round(max(width(f, sz, t) for _, f, sz, t, _ in spec["lines"]) + 2 * PAD_X, 1)
    cx = BLEED + w / 2
    lines = [(var, f, sz, t, round(cx - width(f, sz, t) / 2, 3), BLEED + y) for var, f, sz, t, y in spec["lines"]]
    return {"w": w, "h": spec["h"], "lines": lines, "disc": (round(cx - DISC / 2, 3), BLEED + spec["disc_y"])}


def build_svg(v, L):
    W, H = L["w"] + 2 * BLEED, L["h"] + 2 * BLEED
    dx, dy = L["disc"]
    o = [f'<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" width="{W:g}mm" height="{H:g}mm" '
         f'viewBox="0 0 {W:g} {H:g}">\n<title>{NAME}-{v}: Terminalsticker druk op knop voor parkeerticket ({v.upper()})</title>\n'
         f'<g id="{NAME}-{v}"><rect width="{W:g}" height="{H:g}" fill="#FFFFFF"/>']
    for var, face, size, t, x, y in L["lines"]:
        _, fam, extra = FACES[face]
        o.append(f'<text x="{x:g}" y="{y:g}" font-family="{fam}" font-size="{size:g}"{extra} fill="{BLUE}" '
                 f'data-variable="{var}" xml:space="preserve">{t}</text>')
    pts = "L".join(f"{x:g} {y:g}" for x, y in ARROW)
    o.append(f'<g data-element="py-atom-icon-arrow-down-circle" transform="translate({dx:g} {dy:g})">'
             f'<circle cx="{DISC / 2:g}" cy="{DISC / 2:g}" r="{DISC / 2:g}" fill="{BLUE}"/><path d="M{pts}Z" fill="#FFFFFF"/></g>')
    i = BLEED + CUT_INSET
    o.append(f'<g id="cut-contour" data-spot="CutContour"><rect x="{i:g}" y="{i:g}" width="{L["w"] - 2 * CUT_INSET:g}" '
             f'height="{L["h"] - 2 * CUT_INSET:g}" fill="none" stroke="{CUT_HEX}" stroke-width="0.353" '
             f'rx="{RADIUS - CUT_INSET:g}" ry="{RADIUS - CUT_INSET:g}"/></g></g>\n</svg>\n')
    return "".join(o)


def build_pdf(v, L, path):
    W, H = L["w"] + 2 * BLEED, L["h"] + 2 * BLEED
    for face, (file, _, _) in FACES.items():
        pdfmetrics.registerFont(TTFont("PY-" + face, os.path.join(FONTS, file)))
    c = canvas.Canvas(path, pagesize=(W * MM, H * MM), pageCompression=1, initialFontName="PY-regular")
    c.setTitle(f"ParkingYou terminalsticker druk op knop voor parkeerticket ({v.upper()}), {L['w']:g} x {L['h']:g} mm + 3 mm afloop")
    c.setAuthor("ParkingYou")
    c.setSubject("CMYK, snijlijn als steunkleur CutContour (overdruk)")
    c.setTrimBox((BLEED * MM, BLEED * MM, (W - BLEED) * MM, (H - BLEED) * MM))
    c.setBleedBox((0, 0, W * MM, H * MM))
    blue = CMYKColor(*BLUE_CMYK)
    white = CMYKColor(0, 0, 0, 0)
    c.setFillColor(blue)
    for _, face, size, t, x, y in L["lines"]:
        c.setFont("PY-" + face, size * MM)
        c.drawString(x * MM, (H - y) * MM, t)
    dx, dy = L["disc"]
    c.circle((dx + DISC / 2) * MM, (H - dy - DISC / 2) * MM, DISC / 2 * MM, stroke=0, fill=1)
    p = c.beginPath()
    p.moveTo((dx + ARROW[0][0]) * MM, (H - dy - ARROW[0][1]) * MM)
    for x, y in ARROW[1:]:
        p.lineTo((dx + x) * MM, (H - dy - y) * MM)
    p.close()
    c.setFillColor(white)
    c.drawPath(p, stroke=0, fill=1)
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
