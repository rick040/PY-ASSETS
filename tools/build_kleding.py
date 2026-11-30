#!/usr/bin/env python3
"""Bedrijfskleding parkinghost: drukklare logobestanden voor textiel.

Builds kleding/parkinghost/ from the library logo atoms (svg/atom/py-atom-logo-*):

* 01-borst  horizontal logo, 90 mm wide (left chest)
* 02-rug    stacked logo plus "PARKINGHOST" (Ubuntu Bold, outlined), 250 mm wide (back)
* 03-mouw   beeldmerk, 50 mm high (sleeve or cap)

Every placement in five colour versions (kleur, diapositief, 1kleur-wit, 1kleur-blauw, 1kleur-zwart) and four formats:
PDF and EPS (vector, true size, named spot colours with the official CMYK as alternate), SVG (mm) and PNG (300 dpi, transparent).

    python3 -I tools/build_kleding.py
"""
import json, os, re, sys, zipfile

import cairosvg
from fontTools.pens.basePen import BasePen
from fontTools.ttLib import TTFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "kleding", "parkinghost")
ATOM = os.path.join(ROOT, "svg", "atom")
PT = 72 / 25.4  # pt per mm

TOKENS = json.load(open(os.path.join(ROOT, "tokens.json")))["colors"]


def tok(key):
    return TOKENS[key]


# spot colours: name, hex for screen, CMYK alternate (fractions)
SPOTS = {
    "blauw": ("PY-Blauw", tok("py-tok-color-blauw")["hex"], [v / 100 for v in tok("py-tok-color-blauw")["cmyk"]]),
    "aqua": ("PY-Aqua", tok("py-tok-color-aqua")["hex"], [v / 100 for v in tok("py-tok-color-aqua")["cmyk"]]),
    "zwart": ("PY-Zwart", tok("py-tok-color-zwart")["hex"], [v / 100 for v in tok("py-tok-color-zwart")["cmyk"]]),
    "wit": ("Wit", "#FFFFFF", [0, 0, 0, 0]),
}
HEX2SPOT = {v[1].upper(): k for k, v in SPOTS.items()}

# ---------------------------------------------------------------- geometry

NUM = r"-?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?"


def parse_d(d):
    """SVG path data (absolute M L C Z, as written by the library) -> list of subpaths [(op, pts)]."""
    toks = re.findall(r"[MLCZHVmlczhv]|" + NUM, d)
    subs, cur, i, cmd, pos = [], None, 0, None, (0, 0)
    while i < len(toks):
        t = toks[i]
        if re.match(r"[A-Za-z]", t):
            cmd = t
            i += 1
            if cmd in "Zz":
                if cur:
                    cur.append(("Z", []))
                continue
        if cmd in "mlczhv":
            raise ValueError("relative path commands not expected")
        if cmd == "M":
            pos = (float(toks[i]), float(toks[i + 1])); i += 2
            cur = [("M", [pos])]; subs.append(cur); cmd = "L"
        elif cmd == "L":
            pos = (float(toks[i]), float(toks[i + 1])); i += 2
            cur.append(("L", [pos]))
        elif cmd == "H":
            pos = (float(toks[i]), pos[1]); i += 1; cur.append(("L", [pos]))
        elif cmd == "V":
            pos = (pos[0], float(toks[i])); i += 1; cur.append(("L", [pos]))
        elif cmd == "C":
            p = [(float(toks[i + k]), float(toks[i + k + 1])) for k in (0, 2, 4)]; i += 6
            pos = p[2]; cur.append(("C", p))
    return subs


def bbox(subs):
    xs = [p[0] for s in subs for _, pts in s for p in pts]
    ys = [p[1] for s in subs for _, pts in s for p in pts]
    return min(xs), min(ys), max(xs), max(ys)


def art_bbox(art):
    bs = [bbox(s) for _, s in art]
    return min(b[0] for b in bs), min(b[1] for b in bs), max(b[2] for b in bs), max(b[3] for b in bs)


def xform(art, s, dx, dy):
    return [(c, [[(op, [(x * s + dx, y * s + dy) for x, y in pts]) for op, pts in sub] for sub in subs]) for c, subs in art]


def load_logo(name):
    """-> list of (spot key, subpaths) in mm, paint order."""
    txt = open(os.path.join(ATOM, f"py-atom-logo-{name}.svg")).read()
    art = []
    for d, fill in re.findall(r'<path d="([^"]+)" fill="([^"]+)"', txt):
        art.append((HEX2SPOT[fill.upper()], parse_d(d)))
    return art


def beeldmerk_paths(art, layout):
    """Indices of the beeldmerk paths: left part (horizontal) or top part (stacked)."""
    x0, y0, x1, y1 = art_bbox(art)
    out = []
    for i, (_, s) in enumerate(art):
        b = bbox(s)
        if layout == "horizontal" and b[2] < x0 + 0.3 * (x1 - x0):
            out.append(i)
        if layout == "stacked" and b[3] < y0 + 0.66 * (y1 - y0):
            out.append(i)
    return out


def recolor_dot(art, layout, spot):
    """Give the small centre dot of the beeldmerk another colour (smallest beeldmerk path)."""
    idx = beeldmerk_paths(art, layout)
    area = lambda i: (lambda b: (b[2] - b[0]) * (b[3] - b[1]))(bbox(art[i][1]))
    dot = min(idx, key=area)
    art = list(art)
    art[dot] = (spot, art[dot][1])
    return art


def recolor_all(art, spot):
    return [(spot, s) for _, s in art]


# ---------------------------------------------------------------- text

class SubPen(BasePen):
    def __init__(self, gs, s, dx, dy):
        super().__init__(gs)
        self.subs, self.s, self.dx, self.dy = [], s, dx, dy

    def _p(self, p):
        return (p[0] * self.s + self.dx, -p[1] * self.s + self.dy)

    def _moveTo(self, p):
        self.subs.append([("M", [self._p(p)])])

    def _lineTo(self, p):
        self.subs[-1].append(("L", [self._p(p)]))

    def _curveToOne(self, a, b, c):
        self.subs[-1].append(("C", [self._p(a), self._p(b), self._p(c)]))

    def _closePath(self):
        self.subs[-1].append(("Z", []))


def text_art(text, font_file, cap_mm, tracking_em, spot):
    """Outlined text, baseline at y=0, left at x=0. Returns (art, width)."""
    f = TTFont(font_file)
    upm = f["head"].unitsPerEm
    cap = f["OS/2"].sCapHeight
    s = cap_mm / cap
    gs = f.getGlyphSet()
    cmap = f.getBestCmap()
    hmtx = f["hmtx"]
    x, subs = 0.0, []
    for k, ch in enumerate(text):
        g = cmap[ord(ch)]
        pen = SubPen(gs, s, x, 0)
        gs[g].draw(pen)
        subs += pen.subs
        x += hmtx[g][0] * s
        if k < len(text) - 1:
            x += tracking_em * upm * s
    return [(spot, subs)], x


# ---------------------------------------------------------------- writers

def svg_d(subs):
    out = []
    for sub in subs:
        for op, pts in sub:
            out.append(op + " ".join(f"{x:.3f} {y:.3f}" for x, y in pts))
    return "".join(out)


def write_svg(path, art, w, h, title, bg=None):
    body = "".join(f'<path d="{svg_d(s)}" fill="{SPOTS[c][1]}"/>' for c, s in art)
    bgr = f'<rect width="{w:.3f}" height="{h:.3f}" fill="{bg}"/>' if bg else ""
    svg = (f'<?xml version="1.0" encoding="UTF-8"?>\n'
           f'<svg xmlns="http://www.w3.org/2000/svg" width="{w:.3f}mm" height="{h:.3f}mm" viewBox="0 0 {w:.3f} {h:.3f}">\n'
           f'<title>{title}</title>\n{bgr}<g id="artwork">{body}</g>\n</svg>\n')
    if path:
        open(path, "w").write(svg)
    return svg


def ps_path(subs, H, ops):
    """PDF / PostScript path operators, mm -> pt, y flipped."""
    m, l, c, h = ops
    out = []
    f = lambda x, y: f"{x * PT:.3f} {(H - y) * PT:.3f}"
    for sub in subs:
        for op, pts in sub:
            if op == "M":
                out.append(f"{f(*pts[0])} {m}")
            elif op == "L":
                out.append(f"{f(*pts[0])} {l}")
            elif op == "C":
                out.append(" ".join(f(*p) for p in pts) + f" {c}")
            elif op == "Z":
                out.append(h)
    return "\n".join(out)


def used_spots(art):
    seen = []
    for c, _ in art:
        if c not in seen:
            seen.append(c)
    return seen


def write_pdf(path, art, w, h, title, margin=2.0):
    """Vector PDF, one page, artwork at true size; every colour a Separation (spot) with CMYK alternate."""
    spots = used_spots(art)
    W, H = w + 2 * margin, h + 2 * margin
    art = xform(art, 1, margin, margin)
    cs = {k: f"CS{i}" for i, k in enumerate(spots)}
    content = []
    for c, s in art:
        content.append(f"/{cs[c]} cs 1 scn\n" + ps_path(s, H, ("m", "l", "c", "h")) + "\nf")
    stream = "\n".join(content).encode()
    objs = []

    def add(o):
        objs.append(o if isinstance(o, bytes) else o.encode())
        return len(objs)

    fn_ids = {}
    for k in spots:
        name, _, cmyk = SPOTS[k]
        fn = add(f"<< /FunctionType 2 /Domain [0 1] /C0 [0 0 0 0] /C1 [{' '.join(f'{v:.4f}' for v in cmyk)}] /N 1 >>")
        fn_ids[k] = add(f"[/Separation /{name} /DeviceCMYK {fn} 0 R]")
    content_id = add(b"<< /Length %d >>\nstream\n" % len(stream) + stream + b"\nendstream")
    csd = " ".join(f"/{cs[k]} {fn_ids[k]} 0 R" for k in spots)
    page_id = len(objs) + 1
    pages_id = page_id + 1
    m = margin * PT
    add(f"<< /Type /Page /Parent {pages_id} 0 R /MediaBox [0 0 {W * PT:.3f} {H * PT:.3f}] "
        f"/TrimBox [{m:.3f} {m:.3f} {(W - margin) * PT:.3f} {(H - margin) * PT:.3f}] "
        f"/ArtBox [{m:.3f} {m:.3f} {(W - margin) * PT:.3f} {(H - margin) * PT:.3f}] "
        f"/Resources << /ColorSpace << {csd} >> >> /Contents {content_id} 0 R >>")
    add(f"<< /Type /Pages /Kids [{page_id} 0 R] /Count 1 >>")
    info = add(f"<< /Title ({title}) /Producer (py-assets tools/build_kleding.py) /Creator (py-assets) >>")
    cat = add(f"<< /Type /Catalog /Pages {pages_id} 0 R >>")
    data = bytearray(b"%PDF-1.6\n%\xe2\xe3\xcf\xd3\n")
    offs = []
    for i, o in enumerate(objs, 1):
        offs.append(len(data))
        data += f"{i} 0 obj\n".encode() + o + b"\nendobj\n"
    xref = len(data)
    data += f"xref\n0 {len(objs) + 1}\n0000000000 65535 f \n".encode()
    for o in offs:
        data += f"{o:010d} 00000 n \n".encode()
    data += f"trailer\n<< /Size {len(objs) + 1} /Root {cat} 0 R /Info {info} 0 R >>\nstartxref\n{xref}\n%%EOF\n".encode()
    open(path, "wb").write(bytes(data))


def write_eps(path, art, w, h, title):
    """EPS (PostScript level 2), artwork at true size, spot colours as Separation with CMYK alternate."""
    spots = used_spots(art)
    W, H = w * PT, h * PT
    lines = ["%!PS-Adobe-3.0 EPSF-3.0",
             f"%%BoundingBox: 0 0 {int(W + 0.999)} {int(H + 0.999)}",
             f"%%HiResBoundingBox: 0 0 {W:.3f} {H:.3f}",
             f"%%Title: {title}",
             "%%Creator: py-assets tools/build_kleding.py",
             "%%LanguageLevel: 2",
             "%%DocumentCustomColors: " + " ".join(f"({SPOTS[k][0]})" for k in spots)]
    for k in spots:
        name, _, cmyk = SPOTS[k]
        lines.append(f"%%CMYKCustomColor: {' '.join(f'{v:.4f}' for v in cmyk)} ({name})")
    lines += ["%%EndComments", "%%BeginProlog", "%%EndProlog", "%%Page: 1 1", "gsave"]
    for c, s in art:
        name, _, (C, M, Y, K) = SPOTS[c]
        lines.append(f"[/Separation ({name}) /DeviceCMYK {{dup {C:.4f} mul exch dup {M:.4f} mul exch dup {Y:.4f} mul exch {K:.4f} mul}}] setcolorspace 1 setcolor")
        lines.append("newpath")
        lines.append(ps_path(s, h, ("moveto", "lineto", "curveto", "closepath")))
        lines.append("fill")
    lines += ["grestore", "%%Trailer", "%%EOF", ""]
    open(path, "w").write("\n".join(lines))


def write_png(path, svg_txt, w_mm, dpi=300):
    cairosvg.svg2png(bytestring=svg_txt.encode(), write_to=path, output_width=round(w_mm / 25.4 * dpi), dpi=dpi)


# ---------------------------------------------------------------- variants

VERSIONS = [
    # key, label, textile, logo sources (horizontal/stacked), recolour
    ("kleur", "Kleur (PY-Blauw, PY-Aqua, wit)", "wit en licht textiel"),
    ("diapositief", "Diapositief (wit, PY-Aqua)", "donker textiel: navy, zwart, antraciet"),
    ("1kleur-wit", "1 kleur wit", "donker textiel, borduren, flex of transfer in 1 kleur"),
    ("1kleur-blauw", "1 kleur PY-Blauw", "wit en licht textiel, 1 kleur"),
    ("1kleur-zwart", "1 kleur PY-Zwart", "signaalkleding geel of oranje (hi-vis)"),
]
TEXT_SPOT = {"kleur": "blauw", "diapositief": "wit", "1kleur-wit": "wit", "1kleur-blauw": "blauw", "1kleur-zwart": "zwart"}
PREVIEW_BG = {"kleur": "#FFFFFF", "diapositief": "#1A3580", "1kleur-wit": "#1A3580", "1kleur-blauw": "#FFFFFF", "1kleur-zwart": "#E4F230"}


def logo_version(layout, version):
    if version == "kleur":
        return load_logo(f"{layout}-color")
    if version == "diapositief":
        return recolor_dot(load_logo(f"{layout}-white"), layout, "aqua")
    if version == "1kleur-wit":
        return load_logo(f"{layout}-white")
    if version == "1kleur-blauw":
        return recolor_all(load_logo(f"{layout}-black"), "blauw")
    if version == "1kleur-zwart":
        return load_logo(f"{layout}-black")
    raise KeyError(version)


def normalise(art, width=None, height=None):
    x0, y0, x1, y1 = art_bbox(art)
    s = width / (x1 - x0) if width else height / (y1 - y0)
    art = xform(art, s, -x0 * s, -y0 * s)
    return art, (x1 - x0) * s, (y1 - y0) * s


def borst(version):
    return normalise(logo_version("horizontal", version), width=90)


def rug(version):
    logo, lw, lh = normalise(logo_version("stacked", version), width=100)
    # PARKINGHOST: Ubuntu Bold caps, +80/1000 tracking, as wide as the wordmark, one beeldmerk ring below it
    txt, tw = text_art("PARKINGHOST", os.path.join(ROOT, "fonts", "Ubuntu-Bold.ttf"), 10, 0.08, TEXT_SPOT[version])
    s = lw / tw
    gap = 0.12 * lw
    txt = xform(txt, s, 0, lh + gap + 10 * s)
    return normalise(logo + txt, width=250)


def mouw(version):
    art = logo_version("horizontal", version)
    keep = beeldmerk_paths(art, "horizontal")
    return normalise([art[i] for i in keep], height=50)


PLACEMENTS = [
    ("01-borst", "borst-logo", "Borst links: logo liggend", borst),
    ("02-rug", "rug-parkinghost", "Rug: logo staand met PARKINGHOST", rug),
    ("03-mouw", "mouw-beeldmerk", "Mouw of pet: beeldmerk", mouw),
]


def build():
    manifest = []
    for folder, stem, label, fn in PLACEMENTS:
        os.makedirs(os.path.join(OUT, folder), exist_ok=True)
        for version, vlabel, textile in VERSIONS:
            art, w, h = fn(version)
            size = f"{round(w)}x{round(h)}mm"
            name = f"py-kleding-{stem}-{version}-{size}"
            base = os.path.join(OUT, folder, name)
            title = f"ParkingYou {label} - {vlabel} - {w:.1f} x {h:.1f} mm"
            svg = write_svg(base + ".svg", art, w, h, title)
            write_pdf(base + ".pdf", art, w, h, title)
            write_eps(base + ".eps", art, w, h, title)
            write_png(base + ".png", svg, w)
            manifest.append({"placement": folder, "label": label, "version": version, "version_label": vlabel,
                             "textile": textile, "file": f"{folder}/{name}", "width_mm": round(w, 1), "height_mm": round(h, 1),
                             "spots": [SPOTS[c][0] for c in used_spots(art)]})
    json.dump(manifest, open(os.path.join(OUT, "bestanden.json"), "w"), indent=1, ensure_ascii=False)
    return manifest


def preview_svg(placement_fn, version, w_mm=None):
    art, w, h = placement_fn(version)
    return write_svg(None, art, w, h, "", None), w, h, art


def zip_dist():
    os.makedirs(os.path.join(ROOT, "dist"), exist_ok=True)
    zp = os.path.join(ROOT, "dist", "parkingyou-kleding-parkinghost.zip")
    with zipfile.ZipFile(zp, "w", zipfile.ZIP_DEFLATED) as z:
        for dp, _, fs in os.walk(OUT):
            for f in sorted(fs):
                full = os.path.join(dp, f)
                z.write(full, os.path.join("parkingyou-kleding-parkinghost", os.path.relpath(full, OUT)))
    return zp


# ---------------------------------------------------------------- spec sheet (Dutch, for the print shop)

SPEC_NAME = "00-drukspecificatie-kleding-parkinghost.pdf"


def g_art(art, s=1.0, dx=0.0, dy=0.0):
    return f'<g transform="translate({dx:.2f} {dy:.2f}) scale({s:.4f})">' + "".join(
        f'<path d="{svg_d(sub)}" fill="{SPOTS[c][1]}"/>' for c, sub in art) + "</g>"


def polo(back=False):
    """Flat sketch of a polo shirt, mm (size L, about 540 mm chest width), centre x = 380."""
    body = ("M310 10 L130 55 L30 270 L118 305 L112 235 L110 740 L650 740 L648 235 L642 305 L730 270 L630 55 L450 10 "
            + ("C430 26 330 26 310 10 Z" if back else "C440 40 320 40 310 10 Z"))
    out = f'<path d="{body}" fill="#EEF0F4" stroke="#5B6472" stroke-width="2.2" stroke-linejoin="round"/>'
    out += '<path d="M118 305 L112 235 M648 235 L642 305" stroke="#5B6472" stroke-width="1.4" fill="none"/>'
    out += '<path d="M110 715 L650 715" stroke="#5B6472" stroke-width="1" stroke-dasharray="6 5" fill="none"/>'
    if back:
        out += '<path d="M310 10 C330 2 430 2 450 10 C430 26 330 26 310 10 Z" fill="#DCE0E8" stroke="#5B6472" stroke-width="1.6"/>'
    else:
        out += ('<rect x="366" y="44" width="28" height="120" fill="#EEF0F4" stroke="#5B6472" stroke-width="1.4"/>'
                '<circle cx="380" cy="80" r="4" fill="#5B6472"/><circle cx="380" cy="125" r="4" fill="#5B6472"/>'
                '<path d="M310 10 L332 78 L378 44 Z M450 10 L428 78 L382 44 Z" fill="#DCE0E8" stroke="#5B6472" stroke-width="1.6" stroke-linejoin="round"/>')
    return out


def dim_h(x0, x1, y, label, above=True):
    t = y - 9 if above else y + 22
    return (f'<path d="M{x0} {y} L{x1} {y} M{x0} {y - 7} L{x0} {y + 7} M{x1} {y - 7} L{x1} {y + 7}" stroke="#F08300" stroke-width="2" fill="none"/>'
            f'<text x="{(x0 + x1) / 2}" y="{t}" text-anchor="middle" class="dim">{label}</text>')


def dim_v(x, y0, y1, label, left=True):
    tx = x - 10 if left else x + 10
    anchor = "end" if left else "start"
    return (f'<path d="M{x} {y0} L{x} {y1} M{x - 7} {y0} L{x + 7} {y0} M{x - 7} {y1} L{x + 7} {y1}" stroke="#F08300" stroke-width="2" fill="none"/>'
            f'<text x="{tx}" y="{(y0 + y1) / 2 + 6}" text-anchor="{anchor}" class="dim">{label}</text>')


def build_spec(manifest):
    import datetime
    import subprocess
    import tempfile

    borst_art, bw, bh = borst("kleur")
    rug_art, rw, rh = rug("kleur")
    mouw_art, mw, mh = mouw("kleur")

    # front: chest logo on the wearer's left (viewer's right), centre 95 mm from centre front, top 180 mm under HPS
    bx, by = 380 + 95 - bw / 2, 10 + 180
    front = (polo() + g_art(borst_art, 1, bx, by)
             + dim_h(bx, bx + bw, by - 14, f"{round(bw)} mm")
             + dim_v(bx + bw + 22, 10, by, "ca. 180 mm", left=False)
             + dim_h(380, 380 + 95, by + bh + 26, "ca. 95 mm", above=False)
             + '<path d="M380 175 L380 260" stroke="#F08300" stroke-width="1.2" stroke-dasharray="4 4"/>'
             + '<text x="380" y="800" text-anchor="middle" class="cap">VOORKANT</text>')
    rx, ry = 380 - rw / 2, 22 + 100
    backv = (polo(back=True) + g_art(rug_art, 1, rx, ry)
             + dim_h(rx, rx + rw, ry + rh + 22, f"{round(rw)} mm", above=False)
             + dim_v(rx - 16, 22, ry, "ca. 100 mm", left=True)
             + '<text x="380" y="800" text-anchor="middle" class="cap">ACHTERKANT</text>')

    def file_of(placement, version):
        for m in manifest:
            if m["placement"] == placement and m["version"] == version:
                return m

    # version cards (chest logo on a textile swatch)
    textile_bg = {"kleur": ("#FFFFFF", "wit textiel"), "diapositief": ("#1A2B5C", "navy textiel"),
                  "1kleur-wit": ("#2E3238", "antraciet / zwart"), "1kleur-blauw": ("#E6E9EE", "lichtgrijs textiel"),
                  "1kleur-zwart": ("#DDF000", "signaalgeel (hi-vis)")}
    cards = []
    for version, vlabel, textile in VERSIONS:
        art, w, h = borst(version)
        m = file_of("01-borst", version)
        bg, bgl = textile_bg[version]
        sw = "".join(f'<span class="chip" style="background:{SPOTS[k][1]}"></span>{SPOTS[k][0]} ' for k in used_spots(art))
        cards.append(f'''<div class="card"><div class="sw" style="background:{bg}"><svg viewBox="-8 -8 {w + 16:.1f} {h + 16:.1f}" style="width:62mm">{g_art(art)}</svg>
<span class="swl" style="color:{'#1D1D1B' if bg in ('#FFFFFF', '#E6E9EE', '#DDF000') else '#FFFFFF'}">voorbeeld op {bgl}</span></div>
<div class="ct"><b>{version}</b> &middot; {vlabel}<br><span class="muted">Gebruik op: {textile}</span><br><span class="spots">Steunkleuren: {sw}</span></div></div>''')

    rug_dia, _, _ = rug("diapositief")
    rug_cards = (f'<div class="rugrow"><div class="sw2" style="background:#FFFFFF;border:0.3mm solid #D5D9E0"><svg viewBox="-15 -15 {rw + 30:.1f} {rh + 30:.1f}" style="width:52mm">{g_art(rug_art)}</svg></div>'
                 f'<div class="sw2" style="background:#1A2B5C"><svg viewBox="-15 -15 {rw + 30:.1f} {rh + 30:.1f}" style="width:52mm">{g_art(rug_dia)}</svg></div>'
                 f'<div class="sw2" style="background:#1A2B5C"><svg viewBox="-6 -6 {mw + 12:.1f} {mh + 12:.1f}" style="height:30mm">{g_art(mouw("diapositief")[0])}</svg></div>'
                 f'<div class="sw2" style="background:#FFFFFF;border:0.3mm solid #D5D9E0"><svg viewBox="-6 -6 {mw + 12:.1f} {mh + 12:.1f}" style="height:30mm">{g_art(mouw_art)}</svg></div></div>')

    colour_rows = ""
    for key, use in (("py-tok-color-blauw", "logo, woordmerk, tekst"), ("py-tok-color-aqua", "stip in het beeldmerk"),
                     ("py-tok-color-zwart", "alleen 1-kleur zwart (hi-vis)"), (None, "binnencirkel (kleur), alles in diapositief en 1-kleur wit")):
        if key:
            t = TOKENS[key]
            name, hexv, cmyk, ral = t["name"], t["hex"], " / ".join(str(v) for v in t["cmyk"]), f"RAL {t['ral']}"
        else:
            name, hexv, cmyk, ral = "Wit", "#FFFFFF", "0 / 0 / 0 / 0 (witte inkt of garen)", "n.v.t."
        colour_rows += (f'<tr><td><span class="chip big" style="background:{hexv}"></span><b>{name}</b></td><td>{hexv}</td>'
                        f'<td>{cmyk}</td><td>{ral}</td><td>{use}</td></tr>')

    dims = {f: (lambda a: f"{round(a[1])} x {round(a[2])} mm")(fn("kleur")) for f, _, _, fn in PLACEMENTS}
    lw = load_logo("horizontal-color")
    head_logo, hw, hh = normalise(lw, width=46)
    today = datetime.date.today().strftime("%d-%m-%Y")
    fontdir = "file://" + os.path.join(ROOT, "fonts")
    header = (f'<div class="hdr"><svg viewBox="0 0 {hw:.2f} {hh:.2f}" style="width:46mm">{g_art(head_logo)}</svg>'
              f'<div class="hm">Bedrijfskleding parkinghost &middot; drukspecificatie &middot; versie 1.0 &middot; {today}</div></div>')
    foot = '<div class="ft">ParkingYou &middot; bestanden: map <b>parkingyou-kleding-parkinghost</b> &middot; kleuren volgens huisstijlhandboek 1.3</div>'

    html = f'''<!doctype html><html lang="nl"><head><meta charset="utf-8"><style>
@font-face{{font-family:U;src:url({fontdir}/Ubuntu-Regular.ttf)}}
@font-face{{font-family:U;font-weight:300;src:url({fontdir}/Ubuntu-Light.ttf)}}
@font-face{{font-family:U;font-weight:500;src:url({fontdir}/Ubuntu-Medium.ttf)}}
@font-face{{font-family:U;font-weight:700;src:url({fontdir}/Ubuntu-Bold.ttf)}}
@page{{size:A4;margin:0}}
*{{box-sizing:border-box}}
body{{margin:0;font-family:U;color:#1D1D1B;font-size:9pt;line-height:1.38}}
.page{{width:210mm;height:297mm;padding:13mm 15mm 12mm;position:relative;page-break-after:always;overflow:hidden}}
.hdr{{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:0.6mm solid #32B9CD;padding-bottom:3mm;margin-bottom:6mm}}
.hm{{font-size:7.5pt;color:#5B6472}}
h1{{font-weight:700;color:#1A3580;font-size:21pt;margin:0 0 1.5mm;line-height:1.1}}
h2{{font-weight:500;color:#1A3580;font-size:12.5pt;margin:6mm 0 2.5mm}}
.lead{{font-size:10pt;color:#3A4250;max-width:165mm;margin:0 0 4mm}}
.muted{{color:#5B6472}}
table{{border-collapse:collapse;width:100%;font-size:8.3pt}}
th{{text-align:left;font-weight:500;color:#1A3580;border-bottom:0.4mm solid #1A3580;padding:1.4mm 2mm 1.4mm 0}}
td{{border-bottom:0.2mm solid #D5D9E0;padding:1.6mm 2mm 1.6mm 0;vertical-align:top}}
.dia{{display:flex;gap:4mm;justify-content:center;margin:1mm 0 2mm}}
.dia svg{{width:86mm}}
.dim{{font-family:U;font-weight:500;font-size:19px;fill:#C26A00}}
.cap{{font-family:U;font-weight:700;font-size:20px;fill:#1A3580;letter-spacing:2px}}
.cards{{display:grid;grid-template-columns:1fr 1fr;gap:3.5mm}}
.card{{border:0.3mm solid #D5D9E0;border-radius:2mm;overflow:hidden}}
.sw{{height:27mm;display:flex;align-items:center;justify-content:center;position:relative;border-bottom:0.3mm solid #D5D9E0}}
.swl{{position:absolute;right:2mm;bottom:1.2mm;font-size:6.5pt;opacity:.8}}
.ct{{padding:2mm 2.5mm;font-size:8.2pt}}
.spots{{font-size:7.5pt}}
.chip{{display:inline-block;width:2.8mm;height:2.8mm;border-radius:50%;border:0.2mm solid #9AA3AF;vertical-align:-0.4mm;margin:0 0.8mm 0 0.6mm}}
.chip.big{{width:3.6mm;height:3.6mm;margin-right:1.5mm}}
.rugrow{{display:flex;gap:3mm}}
.sw2{{flex:1;height:44mm;border-radius:2mm;display:flex;align-items:center;justify-content:center}}
.note{{background:#EEF7F9;border-left:1mm solid #32B9CD;padding:2.5mm 3.5mm;margin:3mm 0;font-size:8.4pt}}
.warn{{background:#FFF4E5;border-left:1mm solid #F08300}}
ol,ul{{margin:1mm 0 0;padding-left:5mm}} li{{margin:0.8mm 0}}
.ft{{position:absolute;left:15mm;right:15mm;bottom:7mm;font-size:7pt;color:#5B6472;border-top:0.2mm solid #D5D9E0;padding-top:1.8mm}}
.two{{display:grid;grid-template-columns:1fr 1fr;gap:6mm}}
code{{font-family:U;font-weight:500;color:#1A3580}}
</style></head><body>

<div class="page">{header}
<h1>Bedrijfskleding parkinghost</h1>
<p class="lead">Drukklare logobestanden en plaatsing voor de kleding van de ParkingYou parkinghosts. Alle bestanden staan op ware grootte (1:1), zijn volledig vector
(geen lettertypen nodig) en gebruiken benoemde steunkleuren met de officiële CMYK-waarden.</p>
<div class="dia"><svg viewBox="0 -20 760 840">{front}</svg><svg viewBox="0 -20 760 840">{backv}</svg></div>
<p class="muted" style="text-align:center;font-size:7.5pt;margin:0 0 1mm">Schets polo maat L, schaal ongeveer 1:9. Maten zijn een advies; de drukker stemt ze af op model en maat.</p>
<h2>Plaatsing</h2>
<table><tr><th>Positie</th><th>Bestand (map)</th><th>Formaat</th><th>Plaatsing (advies)</th></tr>
<tr><td><b>Borst links</b><br><span class="muted">links voor de drager</span></td><td>01-borst/<br>logo liggend</td><td>{dims['01-borst']}</td><td>Bovenkant logo ca. 180 mm onder het hoogste schouderpunt, midden logo ca. 95 mm naast het midden voor.</td></tr>
<tr><td><b>Rug</b></td><td>02-rug/<br>logo staand + PARKINGHOST</td><td>{dims['02-rug']}</td><td>Gecentreerd, bovenkant ca. 100 mm onder de kraagnaad. Bij maat XS/S schalen naar 220 mm breed, bij 3XL+ mag 280 mm.</td></tr>
<tr><td><b>Mouw of pet</b><br><span class="muted">optioneel</span></td><td>03-mouw/<br>beeldmerk</td><td>{dims['03-mouw']}</td><td>Linkermouw, midden bovenarm, ca. 80 mm onder de schoudernaad. Op een pet: midden voor, 45 tot 50 mm hoog.</td></tr>
</table>
<h2>Stappen tot productie</h2>
<ol><li>Kies kledingstuk, kleur en techniek; kies daarbij de kleurversie (pagina 2).</li>
<li>Stuur de map met bestanden en dit blad naar de drukker.</li>
<li>Vraag een digitale opmaakproef (mock-up met plaatsing en maten) en bij borduren een borduurproef.</li>
<li>ParkingYou keurt proef en kleur goed vóór de productie start.</li></ol>
{foot}</div>

<div class="page">{header}
<h2 style="margin-top:0">Kleurversies: welk bestand op welk textiel</h2>
<p style="margin:0 0 3mm">Elke positie bestaat in vijf versies. Kies de versie op basis van de kleur van het kledingstuk en de techniek.</p>
<div class="cards">{"".join(cards)}
<div class="card" style="padding:2.5mm 3mm;font-size:8.2pt;background:#F7F8FA"><b style="color:#1A3580">Kort advies</b><ul>
<li>Navy of zwarte kleding: <b>diapositief</b> (2 kleuren) of <b>1kleur-wit</b>.</li>
<li>Witte of lichte kleding: <b>kleur</b> (wit binnenvlak vervalt op wit textiel) of <b>1kleur-blauw</b>.</li>
<li>Hesjes in signaalgeel of -oranje: <b>1kleur-zwart</b> of <b>1kleur-blauw</b>.</li>
<li>Borduren en flex: bij voorkeur een 1-kleurversie.</li></ul></div></div>
<h2>Rug en mouw (voorbeeld kleur en diapositief)</h2>
{rug_cards}
<p class="muted" style="font-size:7.5pt;margin-top:1.5mm">Diapositief: de ring rond de stip is uitgespaard en neemt de kleur van het textiel aan. In de 1-kleurversies is de ring ook uitgespaard.</p>
{foot}</div>

<div class="page">{header}
<h2 style="margin-top:0">Kleuren</h2>
<table><tr><th>Steunkleur (naam in bestand)</th><th>HEX (scherm)</th><th>CMYK</th><th>RAL (benadering)</th><th>Gebruik</th></tr>{colour_rows}</table>
<div class="note warn"><b>Pantone en garenkleuren:</b> het huisstijlhandboek legt geen Pantone (PMS) of garennummers vast. De drukker kiest de dichtstbijzijnde PMS-kleur of garenkleur op basis van
de CMYK-waarden hierboven. Laat de kleur vóór productie goedkeuren met een fysieke proef. De RAL-waarden zijn volgens het handboek alleen een benadering.</div>
<h2>Technieken</h2>
<table><tr><th style="width:30mm">Techniek</th><th>Welk bestand</th><th>Let op</th></tr>
<tr><td><b>Zeefdruk</b></td><td>PDF of EPS (vector, steunkleuren)</td><td>Eén zeef per steunkleur: kleur = 3 (2 op wit textiel), diapositief = 2, 1-kleur = 1.</td></tr>
<tr><td><b>Transfer / DTF</b></td><td>PDF, of PNG 300 dpi</td><td>Full colour mogelijk; PNG heeft een transparante achtergrond en staat op ware grootte.</td></tr>
<tr><td><b>Flex / flock</b></td><td>PDF, EPS of SVG van een 1-kleurversie</td><td>Snijplotter: vector op ware grootte.</td></tr>
<tr><td><b>Borduren</b></td><td>PDF of EPS als basis voor het borduurprogramma</td><td>Liggend logo minimaal 80 mm breed, anders worden de letters te fijn. Kleiner: alleen het beeldmerk. Vraag een borduurproef.</td></tr>
<tr><td><b>Signaalkleding</b></td><td>1kleur-zwart of 1kleur-blauw</td><td>Niet over reflecterende banden drukken. Vraag de leverancier naar het maximaal bedrukbare oppervlak, zodat de EN ISO 20471-certificering geldig blijft.</td></tr>
</table>
<div class="two"><div>
<h2>Regels voor het logo</h2><ul>
<li>Niet vervormen, draaien, inkorten of van kleur veranderen; alleen de vijf versies gebruiken.</li>
<li>Geen schaduw, rand of effecten toevoegen.</li>
<li>Houd rondom vrije ruimte van minimaal een halve breedte van het beeldmerk (advies).</li>
<li>Kleiner of groter maken mag, altijd in verhouding.</li>
<li>De tekst PARKINGHOST is Ubuntu Bold, omgezet naar contouren.</li></ul>
</div><div>
<h2>Bestanden</h2>
<table><tr><th>Map</th><th>Inhoud</th><th>Ware grootte</th></tr>{"".join(f"<tr><td><b>{f}/</b></td><td>{l}</td><td>{dims[f]}</td></tr>" for f, _, l, _ in PLACEMENTS)}</table>
<p style="font-size:8pt;margin-top:2mm">Per versie vier formaten: <code>.pdf</code> en <code>.eps</code> (vector, steunkleuren), <code>.svg</code> (vector) en <code>.png</code> (300 dpi, transparant).
Witte bestanden lijken in een viewer leeg op een witte achtergrond; dat klopt.</p>
</div></div>

{foot}</div>
</body></html>'''
    tmp = tempfile.mkdtemp()
    hp = os.path.join(tmp, "spec.html")
    open(hp, "w").write(html)
    pdf = os.path.join(OUT, SPEC_NAME)
    js = ("const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage();"
          f"await p.goto('file://{hp}');await p.waitForTimeout(300);await p.pdf({{path:{json.dumps(pdf)},format:'A4',printBackground:true,preferCSSPageSize:true}});await b.close();}})();")
    subprocess.run(["node", "-e", js], check=True)
    return pdf


if __name__ == "__main__":
    m = build()
    print(f"{len(m)} artworks x 4 formats in {os.path.relpath(OUT, ROOT)}")
    if "--no-spec" not in sys.argv:
        print(build_spec(m))
    if "--zip" in sys.argv:
        print(zip_dist())
