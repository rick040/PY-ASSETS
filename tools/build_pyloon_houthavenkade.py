#!/usr/bin/env python3
"""Build the informatiepyloon panel for ParkingYou Houthavenkade (Zaandam).

Base: the official template of the Maashaven pylon (applications/py-app-panel-pyloon-maashaven/template.svg): 400 x 1000 mm
panel, 3 mm bleed, token colours, live Ubuntu text, same header, lockup, bars and positions. Only the variables change.

Content from https://parkingyou.nl/nl/locaties/zaandam/houthavenkade/id=131 (read 30-11-2026):
  open maandag t/m zondag 24 uur, direct inrijden mogelijk,
  09:00-18:00 EUR 1,20 per 20 min, 18:00-09:00 EUR 1,00 per 60 min, reserveren vanaf EUR 1,20,
  betalen met PIN en creditcard, klantenservice 085 4011647.

Output (drukwerk/pyloon-houthavenkade/):
  parkingyou-pyloon-houthavenkade.svg           editable artwork, live Ubuntu text, 406 x 1006 mm (trim plus 3 mm bleed)
  parkingyou-pyloon-houthavenkade.pdf           print file: DeviceCMYK token values, fonts embedded, TrimBox and BleedBox set
  parkingyou-pyloon-houthavenkade-preview.png   RGB preview

Usage: python3 -I tools/build_pyloon_houthavenkade.py
Needs: cairosvg, pymupdf, segno, the Ubuntu fonts from fonts/ installed (~/.fonts plus fc-cache).
"""
import os
import re

import cairosvg
import fitz
import segno

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = os.path.join(ROOT, "applications", "py-app-panel-pyloon-maashaven", "template.svg")
OUT = os.path.join(ROOT, "drukwerk", "pyloon-houthavenkade")
NAME = "parkingyou-pyloon-houthavenkade"

BLUE = "#1A3580"
BLACK = "#1D1D1B"
PITCH = 21.167  # row pitch of the template (1.2 x 17.639 mm)

LOCATION = "Houthavenkade"
QR_URL = "https://parkingyou.nl/nl/locaties/zaandam/houthavenkade/id=131"
HOURS = [("Maandag t/m zondag", "24 uur"), ("Direct inrijden mogelijk", None)]
TARIFFS = [("09:00 - 18:00 uur", "€ 1,20 per 20 minuten"), ("18:00 - 09:00 uur", "€ 1,00 per 60 minuten"),
           ("Online reserveren", "vanaf € 1,20")]
TARIFF_HIGHLIGHT = 3  # navy row (1 based), as the reservation row on the Maashaven pylon
PAYMENT_TEXT = "PIN en creditcard"
PARTNER_BADGES = ("easypark", "parkbee", "myway", "mobian")  # not listed for this location on the website: removed

# Content areas of the template (page mm): rows are centred between the bar bottom and the next bar, so fewer rows than
# Maashaven do not leave a gap at the bottom of the section. Template: 3 hour rows from y 300.502, 4 tariff rows from 426.074.
HOURS_Y0 = 300.502 + (3 - len(HOURS)) * PITCH / 2
TARIFF_Y0 = 426.074 + (4 - len(TARIFFS)) * PITCH / 2

# CMYK of the brand tokens (tokens.json, handbook 1.3)
CMYK = {"#1A3580": (1.00, 0.83, 0.00, 0.17), "#32B9CD": (0.69, 0.00, 0.21, 0.00), "#1D1D1B": (0.0, 0.0, 0.0, 1.0),
        "#FFFFFF": (0.0, 0.0, 0.0, 0.0)}


def sub1(pattern, repl, s, flags=re.S):
    out, n = re.subn(pattern, repl, s, count=1, flags=flags)
    assert n == 1, f"pattern not found: {pattern[:80]}"
    return out


def text(x, y, t, fill=BLACK, anchor=None, var=None, family="Ubuntu Medium", size=17.639, weight=None):
    a = f'<text x="{x}" y="{round(y, 3)}" font-family="{family}" font-size="{size}"'
    if weight:
        a += f' font-weight="{weight}"'
    if anchor:
        a += f' text-anchor="{anchor}"'
    a += f' fill="{fill}"'
    if var:
        a += f' data-variable="{var}"'
    t = t.replace("&", "&amp;").replace("<", "&lt;")
    return a + f' xml:space="preserve">{t}</text>'


def rows_svg(rows, y0, kind, highlight=None):
    lk, rk = ("day", "hours") if kind == "hours" else ("label", "price")
    out = []
    for i, (left, right) in enumerate(rows):
        y = y0 + i * PITCH
        col = BLUE if highlight == i + 1 else BLACK
        attr = f' data-highlighted="{str(highlight == i + 1).lower()}"' if kind == "tariff" else ""
        g = f'<g id="{kind}-row-{i + 1}"{attr}>' + text(25.088, y, left, col, var=f"{lk}-{i + 1}")
        if right:
            g += text(388.7, y, right, col, anchor="end", var=f"{rk}-{i + 1}")
        out.append(g + "</g>")
    return "".join(out)


def qr_svg():
    """QR modules in white on the navy plate (inverted, as on the Maashaven pylon), inside the 104 mm area of the placeholder."""
    q = segno.make(QR_URL, error="q", micro=False)
    m = q.matrix
    n = len(m)
    size = 104.0
    u = size / n
    x0, y0 = 250.3, 619.4
    d = []
    for r, row in enumerate(m):
        c = 0
        while c < n:
            if row[c]:
                s = c
                while c < n and row[c]:
                    c += 1
                d.append(f"M{x0 + s * u:.3f} {y0 + r * u:.3f}h{(c - s) * u:.3f}v{u:.3f}h{-(c - s) * u:.3f}z")
            else:
                c += 1
    return (f'<g id="qr-modules" data-variable="qr-target" data-qr-target="{QR_URL}" data-qr-version="{q.version}" '
            f'data-qr-error="{q.error}"><path d="{"".join(d)}" fill="#FFFFFF"/></g>')


def build_svg():
    s = open(BASE, encoding="utf-8").read()
    s = sub1(r"<title>.*?</title>", "<title>parkingyou-pyloon-houthavenkade: Informatiepyloon Houthavenkade (Zaandam)</title>", s)
    s = s.replace('id="py-app-panel-pyloon-maashaven-template"', 'id="parkingyou-pyloon-houthavenkade"')
    # location name
    s = sub1(r'(data-variable="location-name" xml:space="preserve">)Maashaven(</text>)', rf"\g<1>{LOCATION}\g<2>", s)
    # opening hours and tariffs: replace the row groups inside the comp groups
    s = sub1(r'<g id="hours-row-1">.*?(?=</g></g></g><g id="py-comp-pyloon-tariff-rows">)', rows_svg(HOURS, HOURS_Y0, "hours"), s)
    s = sub1(r'<g id="tariff-row-1".*?(?=</g></g></g><g id="py-comp-pyloon-payment-row-badges">)',
             rows_svg(TARIFFS, TARIFF_Y0, "tariff", TARIFF_HIGHLIGHT), s)
    # payment: drop the partner badges, put the payment methods of the website right of the divider
    for b in PARTNER_BADGES:
        s = sub1(rf'<g id="badge-{b}" data-badge="{b}">.*?</g></g>', "", s)
    pay = text(209.688, 577.43 + 0.35 * 17.639, PAYMENT_TEXT, BLUE, var="payment-methods")
    s = sub1(r'(id="divider"/>)', rf"\g<1>{pay}", s)
    # QR
    s = sub1(r'<g id="placeholder-qr" data-placeholder="qr">.*?</g>', qr_svg(), s)
    # bars: the bleed pieces only touch the bar at the trim edge, which shows a hairline seam in viewers and some RIPs;
    # let them overlap the bar by 1 mm
    s, n = re.subn(r'<rect x="0" (y="[\d.]+") width="3" (height="35.148" fill="#1A3580")/><rect x="403" ',
                   r'<rect x="0" \1 width="4" \2/><rect x="402" ', s)
    assert n == 5, n
    # hidden guides are not part of the print
    s = sub1(r'<g id="guides" visibility="hidden">.*?</g>', "", s)
    return s


# ---------------------------------------------------------------- PDF: RGB to the CMYK token values

def _hex(r, g, b):
    return "#%02X%02X%02X" % tuple(round(float(v) * 255) for v in (r, g, b))


def to_cmyk(r, g, b):
    h = _hex(r, g, b)
    if h in CMYK:
        return CMYK[h]
    # gradient stops of the header edge lie on the line aqua to blauw: interpolate the CMYK token values
    a = [50, 185, 205]
    z = [26, 53, 128]
    v = [float(r) * 255, float(g) * 255, float(b) * 255]
    t = sum((v[i] - a[i]) * (z[i] - a[i]) for i in range(3)) / sum((z[i] - a[i]) ** 2 for i in range(3))
    proj = [a[i] + t * (z[i] - a[i]) for i in range(3)]
    if 0 <= t <= 1 and max(abs(proj[i] - v[i]) for i in range(3)) < 3:
        ca, cz = CMYK["#32B9CD"], CMYK["#1A3580"]
        return tuple(ca[i] + t * (cz[i] - ca[i]) for i in range(4))
    raise ValueError(f"colour {h} is not a token colour")


def fmt(v):
    return ("%.4f" % v).rstrip("0").rstrip(".") or "0"


NUM = r"(-?\d*\.?\d+)"


def convert_stream(data):
    def rep(m):
        c = to_cmyk(m.group(1), m.group(2), m.group(3))
        op = "k" if m.group(4) == "rg" else "K"
        return " ".join(fmt(x) for x in c) + " " + op

    return re.sub(rf"{NUM}\s+{NUM}\s+{NUM}\s+(rg|RG)\b", rep, data)


def make_pdf(svg_path, pdf_path):
    rgb = pdf_path + ".rgb.pdf"
    cairosvg.svg2pdf(url=svg_path, write_to=rgb)
    doc = fitz.open(rgb)
    for xref in range(1, doc.xref_length()):
        obj = doc.xref_object(xref)
        if doc.xref_is_stream(xref) and "/FontFile" not in obj and "/Subtype /Image" not in obj:
            raw = doc.xref_stream(xref)
            try:
                txt = raw.decode("latin-1")
            except Exception:
                continue
            if re.search(r"\b(rg|RG)\b", txt):
                doc.update_stream(xref, convert_stream(txt).encode("latin-1"))
        obj = doc.xref_object(xref)
        if "/DeviceRGB" in obj or "/FunctionType 2" in obj:
            new = obj
            # shading functions (separate objects): /C0 [r g b] /C1 [r g b]
            for key in ("C0", "C1"):
                for m in re.finditer(rf"/{key}\s*\[\s*{NUM}\s+{NUM}\s+{NUM}\s*\]", new):
                    c = to_cmyk(m.group(1), m.group(2), m.group(3))
                    new = new.replace(m.group(0), f"/{key} [ " + " ".join(fmt(x) for x in c) + " ]")
            if "/ColorSpace /DeviceRGB" in new and ("/ShadingType" in new or "/Shading" in new):
                new = new.replace("/ColorSpace /DeviceRGB", "/ColorSpace /DeviceCMYK")
            if "/CS /DeviceRGB" in new and "/Group" in new:  # transparency group blend space
                new = new.replace("/CS /DeviceRGB", "/CS /DeviceCMYK")
            if new != obj:
                doc.update_object(xref, new)
    page = doc[0]
    mm = 72 / 25.4
    W, H = page.rect.width, page.rect.height
    page.set_bleedbox(fitz.Rect(0, 0, W, H))
    page.set_trimbox(fitz.Rect(3 * mm, 3 * mm, W - 3 * mm, H - 3 * mm))
    doc.set_metadata({"title": "ParkingYou informatiepyloon Houthavenkade (Zaandam), 400 x 1000 mm + 3 mm afloop",
                      "author": "ParkingYou", "creator": "py-assets tools/build_pyloon_houthavenkade.py"})
    doc.save(pdf_path, garbage=3, deflate=True)
    doc.close()
    os.remove(rgb)


def check_pdf(pdf_path):
    """No DeviceRGB colour left, page and boxes as expected."""
    doc = fitz.open(pdf_path)
    left = []
    for xref in range(1, doc.xref_length()):
        obj = doc.xref_object(xref)
        if "/DeviceRGB" in obj and "/Group" not in obj:
            left.append(xref)
        if re.search(rf"/C[01]\s*\[\s*{NUM}\s+{NUM}\s+{NUM}\s*\]", obj):
            left.append(xref)
        if doc.xref_is_stream(xref) and "/FontFile" not in obj:
            txt = doc.xref_stream(xref).decode("latin-1", "ignore")
            if re.search(rf"{NUM}\s+{NUM}\s+{NUM}\s+(rg|RG)\b", txt):
                left.append(xref)
    p = doc[0]
    mm = 25.4 / 72
    print(f"page {p.rect.width * mm:.1f} x {p.rect.height * mm:.1f} mm, trim {p.trimbox.width * mm:.1f} x {p.trimbox.height * mm:.1f} mm")
    print("fonts:", sorted({f[3] for f in p.get_fonts()}))
    assert not left, f"RGB left in xrefs {left}"


def main():
    os.makedirs(OUT, exist_ok=True)
    svg = os.path.join(OUT, NAME + ".svg")
    with open(svg, "w", encoding="utf-8") as f:
        f.write(build_svg())
    pdf = os.path.join(OUT, NAME + ".pdf")
    make_pdf(svg, pdf)
    check_pdf(pdf)
    cairosvg.svg2png(url=svg, write_to=os.path.join(OUT, NAME + "-preview.png"), output_width=1200)
    print("written", os.path.relpath(OUT, ROOT))


if __name__ == "__main__":
    main()
