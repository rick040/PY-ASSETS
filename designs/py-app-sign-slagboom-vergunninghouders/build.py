"""New design: slagboombord "Alleen vergunninghouders" (replaces the generic "Private parking / Parking only for permit holders" plate).

Built from library elements (no source print file exists, this is a new design):
  py-atom-symbol-p-plain (white plain P, no roof: this is an open air private parking, not a garage), py-atom-logo-horizontal-white, tokens blauw / aqua / wit, Ubuntu Bold and Regular.
The tow away pictogram is drawn here (new, white on navy).

Run from the repo root:
    python3 -I designs/py-app-sign-slagboom-vergunninghouders/build.py
Writes template.svg (trim plus 3 mm bleed, live text, cut contour), proof.pdf and preview.png next to this file.
Change TRIM below when the measured plate size differs; every position is derived from it.
"""
import json
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, "..", ".."))
sys.path.insert(0, os.path.join(ROOT, "tools"))

from pyassets.compose import Doc, text_width  # noqa: E402
from pyassets.core import fmt  # noqa: E402

ID = "py-app-sign-slagboom-vergunninghouders"
NAME = "Bord slagboom vergunninghouders"
NAVY, AQUA, WHITE = "#1A3580", "#32B9CD", "#FFFFFF"

TRIM = (1000.0, 200.0)   # width 1000 mm confirmed (outer screw holes 830 mm apart); height 200 mm estimated from the photo (about 5 : 1)
BLEED = 3.0
RADIUS = 0.0             # square corners, as the blank plate in the photo
# The plate hangs in front of the boom and is screwed to it along a line in the lower part of the plate.
# All content stays in the band above it; the band below CONTENT_H stays plain navy for the screws.
CONTENT_H = 140.0
BAND_Y = 146.0           # content stays above this line; below it are the screws (plate is navy all over)
HOLES = ((85.0, 164.0), (500.0, 164.0), (915.0, 164.0))  # outer holes 830 mm apart (measured), centred on the plate; middle hole assumed centred; y 164 mm estimated from the photo
HOLE_D = 6.0             # proposal; match the screws
MARGIN = 30.0            # left and right inner margin

COPY = {
    "line-nl": "Alleen vergunninghouders",
    "line-en": "Permit holders only",
}


def tow_pictogram(d, x, y, h, fill=WHITE, ground=NAVY):
    """Tow away pictogram (tow truck lifting a car), white on navy. Drawn in a 100 x 56 unit box, placed at (x, y) with height h.
    Returns the placed box. Gaps between the shapes are navy strokes so the pictogram stays flat two colour vector."""
    s = h / 56.0
    w = 100.0 * s
    parts = []
    # truck: cab (right) with window, chassis, bed and boom
    parts.append(f'<path d="M58 34 L80 34 L80 16 Q80 13 83 13 L92 13 Q95 13 96.5 16 L100 25 L100 46 L58 46 Z" fill="{fill}"/>')
    parts.append(f'<path d="M84 17 L91.5 17 L95 25 L84 25 Z" fill="{ground}"/>')
    # boom from the bed up and back over the car, with the hook line
    parts.append(f'<path d="M62 35 L40 14" stroke="{fill}" stroke-width="4.2" stroke-linecap="round" fill="none"/>')
    parts.append(f'<path d="M40 14 L40 25" stroke="{fill}" stroke-width="2.2" stroke-linecap="round" fill="none"/>')
    # truck wheels with a navy ring so they read on the white body
    for cx in (68.0, 91.0):
        parts.append(f'<circle cx="{cx}" cy="47" r="7.6" fill="{ground}"/>')
        parts.append(f'<circle cx="{cx}" cy="47" r="5.6" fill="{fill}"/>')
    # car (side view), front lifted towards the hook: drawn level, rotated about the rear wheel
    car = (f'<path d="M0 15 Q0 10 4 9.5 L11 8.5 L17.5 1.5 Q19 0 21 0 L32 0 Q34 0 35.5 1.5 L41 8 L45 9 Q47 9.5 47 12 L47 16 L0 16 Z" fill="{fill}"/>'
           f'<path d="M19.5 3 L26 3 L26 8.5 L14.5 8.5 Z M28.5 3 L32 3 Q33 3 34 4 L37.5 8.5 L28.5 8.5 Z" fill="{ground}"/>'
           f'<circle cx="10" cy="17" r="6.4" fill="{ground}"/><circle cx="10" cy="17" r="4.6" fill="{fill}"/>'
           f'<circle cx="37" cy="17" r="6.4" fill="{ground}"/><circle cx="37" cy="17" r="4.6" fill="{fill}"/>')
    parts.append(f'<g transform="translate(0 33.4) rotate(-17 10 17)">{car}</g>')
    # ground line
    parts.append(f'<path d="M0 55 L100 55" stroke="{fill}" stroke-width="1.6" fill="none"/>')
    ax, ay = d._p(x, y)
    d._emit(f'<g id="py-atom-picto-tow-away" data-element="new" transform="translate({fmt(ax)} {fmt(ay)}) scale({fmt(s)})">{"".join(parts)}</g>',
            (ax, ay, ax + w, ay + h))
    return (x, y, x + w, y + h)


def build():
    W, H = TRIM
    d = Doc(ID, NAME, trim=TRIM, bleed=BLEED)
    d.uses("py-tok-color-blauw", "py-tok-color-aqua", "py-tok-color-wit", "py-tok-type-ubuntu-bold", "py-tok-type-ubuntu-regular")
    d.rect(-BLEED, -BLEED, W + BLEED, H + BLEED, fill=NAVY, gid="bleed-background", variable="background-colour", example=NAVY)

    # no content below BAND_Y: that part of the plate (same navy) is screwed to the boom
    Z = BAND_Y
    cy = Z / 2 + 3
    # 1. plain P, white (no roof: the roof marks a garage, this is an open air terrain)
    with d.group("py-atom-symbol-p-plain"):
        p_box = d.place("py-atom-symbol-p-plain", MARGIN + 4, cy, h=Z * 0.60, anchor="cl")
    # aqua divider
    div1 = p_box[2] + 26
    d.line(div1, Z * 0.20 + 3, div1, Z * 0.80 + 3, stroke=AQUA, sw=2.0, cap="round", gid="divider-left")

    # 4. logo, right aligned
    logo_w = 150.0
    with d.group("py-atom-logo-horizontal-white"):
        logo_box = d.place("py-atom-logo-horizontal-white", W - MARGIN, cy, w=logo_w, anchor="cr")
    div2 = logo_box[0] - 28
    d.line(div2, Z * 0.20 + 3, div2, Z * 0.80 + 3, stroke=AQUA, sw=2.0, cap="round", gid="divider-right")

    # 3. tow away pictogram, left of the right divider
    tow_h = Z * 0.50
    tow_w = tow_h * 100 / 56
    tow_x = div2 - 28 - tow_w
    tow_pictogram(d, tow_x, cy - tow_h / 2 - 1.5, tow_h)

    # 2. text block between the dividers: NL bold white, EN regular aqua, left aligned
    tx = div1 + 26
    avail = tow_x - 30 - tx
    size_nl = min(40.0, avail / (text_width(COPY["line-nl"], 1, 700)))
    size_en = size_nl * 0.62
    block_h = size_nl * 0.74 + size_en * 1.45 + size_en * 0.20   # cap top of the NL line to the descenders of the EN line
    base_nl = cy - block_h / 2 + size_nl * 0.74
    base_en = base_nl + size_en * 1.45
    shift = 0.0
    with d.group("variables"):
        d.text(tx, base_nl + shift, COPY["line-nl"], size=size_nl, fill=WHITE, weight=700, variable="line-nl", gid="line-nl")
        d.text(tx, base_en + shift, COPY["line-en"], size=size_en, fill=AQUA, weight=400, variable="line-en", gid="line-en")

    with d.group("mounting-holes", data_purpose="screw positions to the boom, estimated; not printed"):
        for hx, hy in HOLES:
            d.circle(hx, hy, HOLE_D / 2, fill=None, stroke="#ED308A", sw=0.353)
    d.cut_contour(0, 0, W, H, rx=RADIUS)
    d.guides(W, H)
    return d, dict(size_nl=size_nl, size_en=size_en, text_x=tx, avail=avail)


# exact print values of the tokens (tokens.json), CMYK 0..1
CMYK = {NAVY: (1.0, 0.83, 0.0, 0.17), AQUA: (0.69, 0.0, 0.21, 0.0), WHITE: (0.0, 0.0, 0.0, 0.0)}


def print_pdf(svg, out):
    """Print ready PDF: artwork only (no cut line, screw marks or guides), 3 mm bleed, TrimBox and BleedBox set,
    text converted to outlines, every colour written as the exact CMYK token value (no RGB left)."""
    import re
    import subprocess
    import tempfile
    import cairosvg
    import fitz
    art = re.sub(r'<g id="(mounting-holes|cut-contour|guides)".*?</g>', "", svg, flags=re.S)
    with tempfile.TemporaryDirectory() as tmp:
        a, b = os.path.join(tmp, "a.pdf"), os.path.join(tmp, "b.pdf")
        cairosvg.svg2pdf(bytestring=art.encode(), write_to=a)
        # outline the text (no fonts needed at the printer)
        subprocess.run(["gs", "-q", "-dBATCH", "-dNOPAUSE", "-dSAFER", "-sDEVICE=pdfwrite", "-dNoOutputFonts",
                        "-dCompressPages=false", f"-sOutputFile={b}", a], check=True)
        doc = fitz.open(b)
    rgb = {}
    for hx, c in CMYK.items():
        rgb[tuple(int(hx[i:i + 2], 16) for i in (1, 3, 5))] = c
    num = r"(-?\d*\.?\d+)"
    pat = re.compile(num + r"\s+" + num + r"\s+" + num + r"\s+(rg|RG)\b")

    def rep(m):
        v = tuple(round(float(m.group(i)) * 255) for i in (1, 2, 3))
        best = min(rgb, key=lambda k: sum((k[i] - v[i]) ** 2 for i in range(3)))
        if sum((best[i] - v[i]) ** 2 for i in range(3)) > 12:
            raise ValueError(f"colour {v} is not a token colour")
        c = rgb[best]
        return " ".join(f"{x:g}" for x in c) + (" k" if m.group(4) == "rg" else " K")
    for xref in range(1, doc.xref_length()):
        if doc.xref_is_stream(xref):
            try:
                data = doc.xref_stream(xref).decode("latin-1")
            except Exception:
                continue
            if re.search(r"\b(rg|RG)\b", data):
                doc.update_stream(xref, pat.sub(rep, data).encode("latin-1"))
    page = doc[0]
    pt = 72 / 25.4
    W, H = TRIM
    page.set_bleedbox(page.mediabox)
    page.set_trimbox(fitz.Rect(BLEED * pt, BLEED * pt, (W + BLEED) * pt, (H + BLEED) * pt))
    doc.set_metadata({"title": f"{NAME} {W:g} x {H:g} mm (3 mm afloop)", "author": "ParkingYou", "creator": "py-assets build.py"})
    doc.save(out, garbage=3, deflate=True)


def main():
    d, info = build()
    svg = d.svg()
    out_svg = os.path.join(HERE, "template.svg")
    open(out_svg, "w", encoding="utf8").write(svg)

    import cairosvg
    # preview without the magenta cut line and with the rounded plate shape, as the sign will look
    W, H = TRIM
    prev = svg.replace('data-spot="ThruCut"', 'data-spot="ThruCut" visibility="hidden"')
    prev = prev.replace(f'<rect x="0" y="0" width="{fmt(W + 2 * BLEED)}" height="{fmt(H + 2 * BLEED)}" fill="{NAVY}"',
                        f'<rect x="{fmt(BLEED)}" y="{fmt(BLEED)}" width="{fmt(W)}" height="{fmt(H)}" rx="{fmt(RADIUS)}" fill="{NAVY}"')
    prev = prev.replace('fill="none" stroke="#ED308A"', 'fill="#C9CCD1" stroke="#8A8F98"')
    png = os.path.join(HERE, "preview.png")
    cairosvg.svg2png(bytestring=prev.encode(), write_to=png, output_width=2400, background_color="white")
    from PIL import Image  # crop the bleed so the preview shows the trimmed plate only
    im = Image.open(png); k = im.size[0] / (W + 2 * BLEED); b = round(BLEED * k)
    im.crop((b, b, im.size[0] - b, im.size[1] - b)).save(png)
    cairosvg.svg2pdf(bytestring=svg.encode(), write_to=os.path.join(HERE, "proof.pdf"))
    print_pdf(svg, os.path.join(HERE, f"drukklaar-{TRIM[0]:g}x{TRIM[1]:g}mm.pdf"))

    spec = {
        "id": ID,
        "name_nl": NAME,
        "type": "sign",
        "origin": "new design",
        "replaces": "generic plate 'P Private parking / Parking only for permit holders' with tow away pictogram, on the manual barrier",
        "template": {"trim_mm": list(TRIM), "bleed_mm": BLEED, "size_with_bleed_mm": [TRIM[0] + 2 * BLEED, TRIM[1] + 2 * BLEED],
                     "colour": "RGB hex from tokens.json (official tokens); print values (CMYK) are in tokens.json",
                     "cut_contour": {"spot": "ThruCut", "stroke_pt": 1, "inset_mm": 0.2, "corner_radius_mm": RADIUS, "note": "square corners as the blank plate"}},
        "variables": {"default": {"background-colour": NAVY, **COPY}},
        "built_from": d.built_from + ["py-atom-picto-tow-away (new, drawn in build.py)"],
        "status": "new",
        "layout_mm": {k: round(v, 2) for k, v in info.items()},
        "notes": ("New barrier plate in the ParkingYou house style: navy PY-Blauw field, white plain P (no roof, not a garage), aqua dividers, Dutch line in Ubuntu Bold white, "
                  "English line in Ubuntu Regular PY-Aqua, white tow away pictogram, white horizontal logo. ASSUMPTION: trim 1000 x 200 mm is estimated "
                  "from the photo of the blank mounting plate (about 5 : 1). The plate hangs in front of the boom and is screwed to it in the lower part: all content "
                  "stays above y 146 mm, the navy part below holds the three screws (whole plate is PY-Blauw) (group mounting-holes, magenta rings, not printed; outer holes "
                  "830 mm apart as measured, at x 85 and 915 mm; middle hole assumed at x 500 mm; y 164 mm estimated from the photo). Measure plate and screw positions before ordering, then change TRIM and HOLES "
                  "in build.py and rebuild. Material proposal: 3 mm aluminium dibond, "
                  "printed and laminated, double sided if the plate is seen from both approaches."),
    }
    json.dump(spec, open(os.path.join(HERE, "spec.json"), "w", encoding="utf8"), indent=1, ensure_ascii=False)
    print(json.dumps(info, indent=1), d.size())


if __name__ == "__main__":
    main()
