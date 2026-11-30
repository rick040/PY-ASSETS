#!/usr/bin/env python3
"""Parkinghost collectie: kleding met persoonlijkheid, gebouwd uit de bibliotheek.

Vijf prints, elk in een versie voor donker en voor licht textiel, drukklaar als PDF en EPS (steunkleuren),
SVG en PNG 300 dpi, plus een lookbook (PDF) met mock-ups, plaatsing en productie-info.

* 04-rug-vraag-het-mij      the beeldmerk bubble as a speech bubble, "Vraag het mij! / Ask me!" knocked out (1 colour)
* 05-borst-naampil          location pill with the waving host (py-atom-figure-cap-wave) and a name (1 colour, per person)
* 06-nek-gastvrijheid       hoogtebalk joke: "maximale gastvrijheid 100%" over a PY-Oranje band bar
* 07-voor-display-vrij      the VOL/VRIJ garage display: LED dots "VRIJ", "om je te helpen"
* 08-mouw-host              the waving host figure

    python3 -I tools/build_kleding_collectie.py [--namen "Sam,Noor"] [--zip]
"""
import json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import pathops  # noqa: E402
import build_kleding as bk  # noqa: E402
from build_kleding import (ROOT, SPOTS, HEX2SPOT, parse_d, xform, art_bbox, normalise, text_art,  # noqa: E402
                           write_svg, write_pdf, write_eps, write_png, used_spots, g_art, polo, svg_d)

OUT = bk.OUT
FONTS = os.path.join(ROOT, "fonts")
SPOTS["oranje"] = ("PY-Oranje", bk.tok("py-tok-color-oranje")["hex"], [v / 100 for v in bk.tok("py-tok-color-oranje")["cmyk"]])
HEX2SPOT[SPOTS["oranje"][1].upper()] = "oranje"


def load_svg(rel):
    import re
    txt = open(os.path.join(ROOT, "svg", rel)).read()
    return [(HEX2SPOT[f.upper()], parse_d(d)) for d, f in re.findall(r'<path d="([^"]+)" fill="([^"]+)"', txt)]


# ---------------------------------------------------------------- boolean helpers (skia-pathops)

def to_pathops(subs_list):
    p = pathops.Path()
    for subs in subs_list:
        for sub in subs:
            for op, pts in sub:
                if op == "M":
                    p.moveTo(*pts[0])
                elif op == "L":
                    p.lineTo(*pts[0])
                elif op == "C":
                    p.cubicTo(*pts[0], *pts[1], *pts[2])
                elif op == "Z":
                    p.close()
    return p


def from_pathops(p):
    subs, cur = [], None
    for verb, pts in p.segments:
        if verb == "moveTo":
            cur = [("M", [pts[0]])]; subs.append(cur)
        elif verb == "lineTo":
            cur.append(("L", [pts[0]]))
        elif verb == "curveTo":
            cur.append(("C", list(pts)))
        elif verb == "qCurveTo":
            # pathops returns quadratic segments only for quadratic input; convert to cubic
            start = cur[-1][1][-1]
            for a, b in pathops.decompose_quadratic_segment(pts) if len(pts) > 2 else [pts]:
                c1 = (start[0] + 2 / 3 * (a[0] - start[0]), start[1] + 2 / 3 * (a[1] - start[1]))
                c2 = (b[0] + 2 / 3 * (a[0] - b[0]), b[1] + 2 / 3 * (a[1] - b[1]))
                cur.append(("C", [c1, c2, b])); start = b
        elif verb == "closePath":
            cur.append(("Z", []))
    return subs


def knockout(base_subs, cut_art):
    """base shape minus every path in cut_art -> new subpaths (one compound path, nonzero after simplify)."""
    a = to_pathops([base_subs])
    b = to_pathops([s for _, s in cut_art])
    return from_pathops(pathops.op(a, b, pathops.PathOp.DIFFERENCE))


def union(art):
    return from_pathops(pathops.op(to_pathops([s for _, s in art]), pathops.Path(), pathops.PathOp.UNION))


def text_line(text, font, cap, spot, tracking=0.0):
    art, w = text_art(text, os.path.join(FONTS, font), cap, tracking, spot)
    return art, w


def place(art, w, cx, baseline):
    return xform(art, 1, cx - w / 2, baseline)


def rect(x0, y0, x1, y1):
    return [[("M", [(x0, y0)]), ("L", [(x1, y0)]), ("L", [(x1, y1)]), ("L", [(x0, y1)]), ("Z", [])]]


def rrect(x0, y0, x1, y1, r):
    k = 0.5523 * r
    return [[("M", [(x0 + r, y0)]), ("L", [(x1 - r, y0)]), ("C", [(x1 - r + k, y0), (x1, y0 + r - k), (x1, y0 + r)]),
             ("L", [(x1, y1 - r)]), ("C", [(x1, y1 - r + k), (x1 - r + k, y1), (x1 - r, y1)]),
             ("L", [(x0 + r, y1)]), ("C", [(x0 + r - k, y1), (x0, y1 - r + k), (x0, y1 - r)]),
             ("L", [(x0, y0 + r)]), ("C", [(x0, y0 + r - k), (x0 + r - k, y0), (x0 + r, y0)]), ("Z", [])]]


def circle(cx, cy, r):
    k = 0.5523 * r
    return [[("M", [(cx + r, cy)]), ("C", [(cx + r, cy + k), (cx + k, cy + r), (cx, cy + r)]),
             ("C", [(cx - k, cy + r), (cx - r, cy + k), (cx - r, cy)]),
             ("C", [(cx - r, cy - k), (cx - k, cy - r), (cx, cy - r)]),
             ("C", [(cx + k, cy - r), (cx + r, cy - k), (cx + r, cy)]), ("Z", [])]]


# ---------------------------------------------------------------- 04 rug: Vraag het mij!

def rug_vraag(version):
    """Speech bubble (py-atom-shape-bubble-solid, = beeldmerk outline) with knocked-out text. 1 colour."""
    bubble = load_svg("atom/py-atom-shape-bubble-solid.svg")[0][1]  # 36 x 43.42, circle centre (18, 18), r 18
    cx = 18
    lines = []
    a, w = text_line("Vraag", "Ubuntu-Bold.ttf", 5.0, "wit"); lines.append(place(a, w, cx, 13.2))
    a, w = text_line("het mij!", "Ubuntu-Bold.ttf", 5.0, "wit"); lines.append(place(a, w, cx, 20.6))
    a, w = text_line("Ask me!", "Ubuntu-MediumItalic.ttf", 2.6, "wit", 0.02); lines.append(place(a, w, cx, 25.6))
    wm = load_svg("atom/py-atom-logo-wordmark-color.svg")
    wm, ww, wh = normalise(wm, width=12.0)
    lines.append(xform(wm, 1, cx - ww / 2, 28.4))
    cut = [p for l in lines for p in l]
    spot = "aqua" if version == "donker" else "blauw"
    art = [(spot, knockout(bubble, cut))]
    return normalise(art, width=260)


# ---------------------------------------------------------------- 05 borst: naampil met zwaaiende host

def naampil(version, name=None):
    """Pill with the waving host and a name; everything knocked out of the pill (1 colour)."""
    H = 16.0
    fig = load_svg("atom/py-atom-figure-cap-wave.svg")
    fig, fw, fh = normalise(fig, height=H * 0.74)
    fx = H * 0.38
    fig = xform(fig, 1, fx, (H - fh) / 2)
    tx = fx + fw + H * 0.28
    if name:
        a1, w1 = text_line(name, "Ubuntu-Bold.ttf", H * 0.34, "wit")
        a2, w2 = text_line("PARKINGHOST", "Ubuntu-Medium.ttf", H * 0.15, "wit", 0.12)
        txt = xform(a1, 1, tx, H * 0.58) + xform(a2, 1, tx, H * 0.80)
        tw = max(w1, w2)
    else:
        a1, w1 = text_line("parkinghost", "Ubuntu-Bold.ttf", H * 0.30, "wit")
        txt = xform(a1, 1, tx, H * 0.5 + H * 0.15)
        tw = w1
    W = tx + tw + H * 0.55
    pill = rrect(0, 0, W, H, H / 2)[0]
    spot = "wit" if version == "donker" else "blauw"
    art = [(spot, knockout([pill], fig + txt))]
    return normalise(art, height=22)  # 22 mm high on the chest


# ---------------------------------------------------------------- 06 nek: maximale gastvrijheid

def nek_gastvrij(version):
    """Hoogtebalk: lettering over a band bar (half band at each end, 7 alternating bands as py-atom-pattern-hoogtebalk-bands)."""
    W, BH = 200.0, 7.0
    band = W / 8
    txt_spot = "wit" if version == "donker" else "blauw"
    alt_spot = "wit" if version == "donker" else "blauw"
    a, w = text_line("maximale gastvrijheid 100%", "Ubuntu-Medium.ttf", 7.2, txt_spot, 0.09)
    s = W / w
    a = xform(a, s, 0, 7.2 * s)
    top = 7.2 * s + 4.0
    bars = []
    for i in range(9):
        x0 = max(0, (i - 0.5) * band)
        x1 = min(W, (i + 0.5) * band)
        bars.append(("oranje" if i % 2 else alt_spot, rect(x0, top, x1, top + BH)))
    return normalise(a + bars, width=W)


# ---------------------------------------------------------------- 07 voor: VOL/VRIJ display

DOT_FONT = {  # 5 x 7 dot matrix
    "V": ["X...X", "X...X", "X...X", "X...X", "X...X", ".X.X.", "..X.."],
    "R": ["XXXX.", "X...X", "X...X", "XXXX.", "X.X..", "X..X.", "X...X"],
    "I": [".XXX.", "..X..", "..X..", "..X..", "..X..", "..X..", ".XXX."],
    "J": ["..XXX", "...X.", "...X.", "...X.", "...X.", "X..X.", ".XX.."],
}


def voor_display(version):
    """Display panel (as py-atom-display-volvrij-vrij) with aqua LED dots spelling VRIJ, line under it."""
    pitch, r = 5.2, 1.55
    word = "VRIJ"
    cols = len(word) * 5 + (len(word) - 1) * 2
    pad = 11.0
    PW = pad * 2 + (cols - 1) * pitch
    PH = pad * 2 + 6 * pitch
    dots = []
    for k, ch in enumerate(word):
        for row, line in enumerate(DOT_FONT[ch]):
            for c, v in enumerate(line):
                if v == "X":
                    dots.append(circle(pad + (k * 7 + c) * pitch, pad + row * pitch, r)[0])
    frame = rrect(0, 0, PW, PH, 4.0)[0]
    inner = rrect(2.2, 2.2, PW - 2.2, PH - 2.2, 2.6)[0]
    # one black panel; the display frame is suggested by a 0.9 mm knocked-out line (no extra grey colour)
    edge = knockout([frame], [("x", [rrect(1.3, 1.3, PW - 1.3, PH - 1.3, 3.2)[0]])])
    art = [("zwart", edge), ("zwart", [inner]), ("aqua", dots)]
    spot = "wit" if version == "donker" else "blauw"
    a, w = text_line("om je te helpen", "Ubuntu-Bold.ttf", 9.0, spot, 0.02)
    a = xform(a, PW / w * 0.86, PW * 0.07, PH + 9.0 * PW / w * 0.86 + 7)
    return normalise(art + a, width=220)


# ---------------------------------------------------------------- 08 mouw: zwaaiende host

def mouw_host(version):
    fig = load_svg("atom/py-atom-figure-cap-wave.svg")
    spot = "aqua" if version == "donker" else "blauw"
    return normalise([(spot, union(fig))], height=70)


VERSIONS = [("donker", "voor donker textiel (navy, zwart, antraciet)"), ("licht", "voor wit en licht textiel, ook signaalgeel")]

PRINTS = [
    ("04-rug-vraag-het-mij", "rug-vraag-het-mij", "Rug: Vraag het mij!", rug_vraag,
     "Gecentreerd op de rug, bovenkant ca. 110 mm onder de kraagnaad (onder de nekprint).", "zeefdruk 1 kleur, DTF"),
    ("05-borst-naampil", "borst-naampil", "Borst links: naampil met zwaaiende host", lambda v: naampil(v),
     "Borst links, bovenkant ca. 180 mm onder het hoogste schouderpunt. Per medewerker met naam (zie map namen/).", "flex of DTF per naam, zeefdruk zonder naam"),
    ("06-nek-gastvrijheid", "nek-maximale-gastvrijheid", "Nek: maximale gastvrijheid 100%", nek_gastvrij,
     "Rug, gecentreerd, bovenkant ca. 40 mm onder de kraagnaad.", "zeefdruk 2 kleuren, DTF"),
    ("07-voor-display-vrij", "voor-display-vrij", "Voorkant: VOL/VRIJ display", voor_display,
     "Voorkant t-shirt of hoodie, gecentreerd, bovenkant ca. 90 mm onder de kraag. Evenementen en teamkleding.", "DTF of zeefdruk 3 kleuren"),
    ("08-mouw-host", "mouw-zwaaiende-host", "Mouw: zwaaiende host", mouw_host,
     "Linkermouw, midden bovenarm, ca. 60 mm onder de schoudernaad.", "zeefdruk 1 kleur, flex, borduren"),
]


def emit(folder, name, art, w, h, title):
    base = os.path.join(OUT, folder, name)
    os.makedirs(os.path.dirname(base), exist_ok=True)
    svg = write_svg(base + ".svg", art, w, h, title)
    write_pdf(base + ".pdf", art, w, h, title)
    write_eps(base + ".eps", art, w, h, title)
    write_png(base + ".png", svg, w)


def build(names):
    manifest = []
    for folder, stem, label, fn, placement, technique in PRINTS:
        for version, vlabel in VERSIONS:
            art, w, h = fn(version)
            name = f"py-kleding-{stem}-{version}-{round(w)}x{round(h)}mm"
            emit(folder, name, art, w, h, f"ParkingYou parkinghost collectie - {label} - {vlabel} - {w:.1f} x {h:.1f} mm")
            manifest.append({"placement": folder, "label": label, "version": version, "version_label": vlabel,
                             "file": f"{folder}/{name}", "width_mm": round(w, 1), "height_mm": round(h, 1),
                             "spots": [SPOTS[c][0] for c in used_spots(art)], "placement_advice": placement, "technique": technique})
    for person in names:
        for version, vlabel in VERSIONS:
            art, w, h = naampil(version, person)
            slug = person.lower().replace(" ", "-")
            name = f"py-kleding-borst-naampil-{slug}-{version}-{round(w)}x{round(h)}mm"
            emit("05-borst-naampil/namen", name, art, w, h, f"ParkingYou naampil {person} - {vlabel}")
    json.dump(manifest, open(os.path.join(OUT, "collectie.json"), "w"), indent=1, ensure_ascii=False)
    return manifest


# ---------------------------------------------------------------- lookbook (Dutch)

LOOKBOOK = "00-lookbook-parkinghost-collectie.pdf"
NAVY_TEX = "#1B2647"
STROKE = "#0F1630"


def g_place(art, w, h, cx=None, top=0, x=None):
    x = cx - w / 2 if cx is not None else x
    return g_art(art, 1, x, top)


def polo_f(fill, back=False):
    s = polo(back).replace('#EEF0F4', fill).replace('#DCE0E8', fill).replace('#5B6472', "#7A8496" if fill != "#FFFFFF" else "#5B6472")
    if fill != "#FFFFFF":
        s = s.replace('<circle cx="380" cy="80" r="4" fill="#7A8496"/>', '<circle cx="380" cy="80" r="4" fill="#AEB6C4"/>')
    return s


def hoodie(fill, back=False):
    st = "#7A8496" if fill != "#FFFFFF" else "#5B6472"
    body = ("M300 40 L130 70 L-60 520 L20 560 L112 270 L110 700 L650 700 L648 270 L740 560 L820 520 L630 70 L460 40 Z")
    out = f'<path d="{body}" fill="{fill}" stroke="{st}" stroke-width="2.2" stroke-linejoin="round"/>'
    out += f'<path d="M110 700 L110 745 L650 745 L650 700 M-60 520 L-75 548 L8 588 L20 560 M820 520 L835 548 L752 588 L740 560" fill="{fill}" stroke="{st}" stroke-width="2"/>'
    if back:
        out += f'<path d="M300 40 C280 -40 330 -90 380 -90 C430 -90 480 -40 460 40 C430 120 330 120 300 40 Z" fill="{fill}" stroke="{st}" stroke-width="2"/>'
        out += f'<path d="M380 -90 L380 95" stroke="{st}" stroke-width="1.2"/>'
    else:
        out += f'<path d="M300 40 C285 -30 330 -70 380 -70 C430 -70 475 -30 460 40 C440 110 400 120 380 125 C360 120 320 110 300 40 Z" fill="{fill}" stroke="{st}" stroke-width="2"/>'
        out += f'<path d="M318 40 C318 -10 345 -45 380 -45 C415 -45 442 -10 442 40 C430 85 400 98 380 102 C360 98 330 85 318 40 Z" fill="#0C1226" opacity="0.55"/>'
        out += f'<path d="M365 100 L360 200 M395 100 L400 200" stroke="{st}" stroke-width="2" fill="none"/>'
        out += f'<path d="M230 520 L530 520 L575 690 L185 690 Z" fill="none" stroke="{st}" stroke-width="1.8"/>'
    return out


def vest(fill, back=False):
    st = "#8A8F3A"
    body = "M300 20 L190 50 L170 200 C150 230 150 260 150 300 L150 740 L610 740 L610 300 C610 260 610 230 590 200 L570 50 L460 20 " + \
           ("C440 40 320 40 300 20 Z" if back else "L380 230 Z")
    out = f'<path d="{body}" fill="{fill}" stroke="{st}" stroke-width="2.2" stroke-linejoin="round"/>'
    for y in (560, 640):
        out += f'<rect x="150" y="{y}" width="460" height="38" fill="#C3C8CF" stroke="#9AA1AA" stroke-width="1"/>'
    if not back:
        out += '<rect x="215" y="60" width="38" height="500" fill="#C3C8CF" stroke="#9AA1AA" stroke-width="1"/><rect x="507" y="60" width="38" height="500" fill="#C3C8CF" stroke="#9AA1AA" stroke-width="1"/>'
        out += f'<path d="M380 230 L380 740" stroke="{st}" stroke-width="1.6"/>'
    return out


def build_lookbook(manifest):
    import datetime, subprocess, tempfile
    P = {}
    for folder, stem, label, fn, placement, technique in PRINTS:
        for v, _ in VERSIONS:
            P[(folder, v)] = fn(v)
    sam = {v: naampil(v, "Sam") for v, _ in VERSIONS}

    def art(folder, v, **kw):
        a, w, h = P[(folder, v)]
        return g_place(a, w, h, **kw)

    def sz(folder):
        a, w, h = P[(folder, "donker")]
        return f"{round(w)} x {round(h)} mm"

    # hero: navy polo back and front
    nk, nw, nh = P[("06-nek-gastvrijheid", "donker")]
    rb, rw, rh = P[("04-rug-vraag-het-mij", "donker")]
    pl, pw, ph = sam["donker"]
    polo_back = polo_f(NAVY_TEX, True) + g_place(nk, nw, nh, cx=380, top=62) + g_place(rb, rw, rh, cx=380, top=22 + 110)
    polo_front = polo_f(NAVY_TEX) + g_place(pl, pw, ph, cx=380 + 100, top=190)
    # hoodie: display on the front, host on the sleeve, bubble on the back
    dp, dw, dh = P[("07-voor-display-vrij", "donker")]
    mh, mw, mhh = P[("08-mouw-host", "donker")]
    hood_front = hoodie(NAVY_TEX) + g_place(dp, dw, dh, cx=380, top=200) + g_place(mh, mw, mhh, cx=700, top=275)
    hood_back = hoodie(NAVY_TEX, True) + g_place(nk, nw, nh, cx=380, top=120) + g_place(rb, rw, rh, cx=380, top=170)
    # light: white polo, hi-vis vest
    nkl, nwl, nhl = P[("06-nek-gastvrijheid", "licht")]
    rbl, rwl, rhl = P[("04-rug-vraag-het-mij", "licht")]
    pll, pwl, phl = sam["licht"]
    white_back = polo_f("#FFFFFF", True) + g_place(nkl, nwl, nhl, cx=380, top=62) + g_place(rbl, rwl, rhl, cx=380, top=132)
    white_front = polo_f("#FFFFFF") + g_place(pll, pwl, phl, cx=480, top=190)
    vest_back = vest("#DDF000", True) + g_place(rbl, rwl * 0.92, rhl * 0.92, cx=380, top=120).replace("scale(1.0000)", "scale(0.92)")

    def gsvg(inner, vb="-90 -110 940 880", width="80mm"):
        return f'<svg viewBox="{vb}" style="width:{width}">{inner}</svg>'

    cards = []
    texts = {
        "04-rug-vraag-het-mij": ("Vraag het mij!", "Het beeldmerk is een spreekballon. Op de rug wordt hij letterlijk: de host is aanspreekbaar. Tweetalig, net als de bewegwijzering in de garages. De tekst is uitgespaard, dus het is één drukkleur."),
        "05-borst-naampil": ("Naampil", "De locatiepil van de pyloon, met de zwaaiende host met pet uit de figurenset. Met de eigen naam erin: gasten weten meteen wie ze voor zich hebben. Zonder naam bestaat hij ook, met 'parkinghost'."),
        "06-nek-gastvrijheid": ("Maximale gastvrijheid 100%", "Knipoog naar de hoogtebalk bij elke inrit ('maximale doorrijhoogte 2,1m'). Dezelfde opbouw met halve banden aan de uiteinden, in PY-Oranje in plaats van rood."),
        "07-voor-display-vrij": ("VRIJ om je te helpen", "Het VOL/VRIJ-display bij de ingang, nu op de borst. Groot statement voor hoodies en t-shirts op evenementen zoals GLOW."),
        "08-mouw-host": ("De zwaaiende host", "Figuur 9 uit het handboek: de host met pet. Klein op de mouw, het herkenningsteken van de collectie."),
    }
    for folder, stem, label, fn, placement, technique in PRINTS:
        ad, aw, ah = P[(folder, "donker")]
        al, lw_, lh = P[(folder, "licht")]
        title, body = texts[folder]
        spd = ", ".join(SPOTS[c][0] for c in used_spots(ad))
        spl = ", ".join(SPOTS[c][0] for c in used_spots(al))
        pad = max(aw, ah) * 0.08
        vb = f"{-pad:.1f} {-pad:.1f} {aw + 2 * pad:.1f} {ah + 2 * pad:.1f}"
        cards.append(f'''<div class="pc"><div class="pv"><div class="sw d"><svg viewBox="{vb}">{g_art(ad)}</svg></div><div class="sw l"><svg viewBox="{vb}">{g_art(al)}</svg></div></div>
<div class="pt"><div class="pn">{folder[:2]}</div><b>{title}</b><p>{body}</p>
<table><tr><td>Formaat</td><td>{round(aw)} x {round(ah)} mm</td></tr><tr><td>Plaats</td><td>{placement}</td></tr>
<tr><td>Kleuren</td><td>donker: {spd}<br>licht: {spl}</td></tr><tr><td>Techniek</td><td>{technique}</td></tr></table></div></div>''')

    lw = bk.load_logo("horizontal-color")
    head_logo, hw, hh = normalise(lw, width=42)
    today = datetime.date.today().strftime("%d-%m-%Y")
    fontdir = "file://" + FONTS
    header = (f'<div class="hdr"><svg viewBox="0 0 {hw:.2f} {hh:.2f}" style="width:42mm">{g_art(head_logo)}</svg>'
              f'<div class="hm">Parkinghost collectie &middot; lookbook en drukinformatie &middot; {today}</div></div>')
    foot = '<div class="ft">ParkingYou &middot; alle prints gebouwd uit de huisstijlbibliotheek (py-assets) &middot; kleuren volgens huisstijlhandboek 1.3</div>'
    html = f'''<!doctype html><html lang="nl"><head><meta charset="utf-8"><style>
@font-face{{font-family:U;src:url({fontdir}/Ubuntu-Regular.ttf)}}
@font-face{{font-family:U;font-weight:500;src:url({fontdir}/Ubuntu-Medium.ttf)}}
@font-face{{font-family:U;font-weight:700;src:url({fontdir}/Ubuntu-Bold.ttf)}}
@font-face{{font-family:U;font-weight:700;font-style:italic;src:url({fontdir}/Ubuntu-BoldItalic.ttf)}}
@page{{size:A4;margin:0}} *{{box-sizing:border-box}}
body{{margin:0;font-family:U;color:#1D1D1B;font-size:9pt;line-height:1.38}}
.page{{width:210mm;height:297mm;padding:13mm 15mm 12mm;position:relative;page-break-after:always;overflow:hidden}}
.hdr{{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:0.6mm solid #32B9CD;padding-bottom:3mm;margin-bottom:6mm}}
.hm{{font-size:7.5pt;color:#5B6472}}
h1{{font-weight:700;color:#1A3580;font-size:26pt;margin:0;line-height:1.05}}
h1 em{{color:#32B9CD;font-style:italic}}
h2{{font-weight:500;color:#1A3580;font-size:13pt;margin:5mm 0 2.5mm}}
.lead{{font-size:10.2pt;color:#3A4250;margin:3mm 0 4mm;max-width:172mm}}
.stage{{background:#F2F4F8;border-radius:3mm;padding:5mm 3mm 3mm;display:flex;justify-content:space-around;align-items:flex-end}}
.stage.dark{{background:#E8EBF1}}
.cap{{text-align:center;font-size:7.5pt;color:#5B6472;margin-top:1mm;letter-spacing:.3mm;text-transform:uppercase}}
.ideas{{display:grid;grid-template-columns:repeat(5,1fr);gap:2.5mm;margin-top:4mm}}
.idea{{border-top:0.8mm solid #32B9CD;padding-top:1.5mm;font-size:7.6pt;color:#3A4250}}
.idea b{{display:block;color:#1A3580;font-size:8.4pt;margin-bottom:.6mm}}
.pc{{display:grid;grid-template-columns:62mm 1fr;gap:4mm;border-bottom:0.25mm solid #D5D9E0;padding:2.6mm 0}}
.pv{{display:flex;gap:1.5mm}}
.sw{{flex:1;height:32mm;border-radius:1.5mm;display:flex;align-items:center;justify-content:center;padding:2mm}}
.sw svg{{max-width:100%;max-height:100%}}
.sw.d{{background:{NAVY_TEX}}} .sw.l{{background:#FFFFFF;border:0.3mm solid #D5D9E0}}
.pt{{font-size:8pt;position:relative;padding-left:9mm}}
.pn{{position:absolute;left:0;top:0;font-weight:700;color:#32B9CD;font-size:12pt}}
.pt b{{color:#1A3580;font-size:10pt}} .pt p{{margin:.6mm 0 1.2mm;color:#3A4250}}
.pt table{{border-collapse:collapse;font-size:7.6pt;width:100%}}
.pt td{{padding:.4mm 2mm .4mm 0;vertical-align:top;border:0}} .pt td:first-child{{color:#5B6472;width:15mm}}
.note{{background:#EEF7F9;border-left:1mm solid #32B9CD;padding:2.5mm 3.5mm;margin:3mm 0;font-size:8.4pt}}
.warn{{background:#FFF4E5;border-left:1mm solid #F08300}}
ol,ul{{margin:1mm 0 0;padding-left:5mm}} li{{margin:.8mm 0}}
.two{{display:grid;grid-template-columns:1fr 1fr;gap:6mm}}
.ft{{position:absolute;left:15mm;right:15mm;bottom:7mm;font-size:7pt;color:#5B6472;border-top:0.2mm solid #D5D9E0;padding-top:1.8mm}}
code{{font-family:U;font-weight:500;color:#1A3580}}
.details{{display:flex;gap:3mm;margin-top:1mm}}
.details div{{background:{NAVY_TEX};border-radius:2mm;height:44mm;display:flex;align-items:center;justify-content:center;position:relative}}
.details span{{position:absolute;left:3mm;bottom:2mm;font-size:6.8pt;color:#AEB6C4}}
.names{{display:flex;gap:3mm;flex-wrap:wrap;margin:2mm 0}}
.names div{{background:{NAVY_TEX};border-radius:1.5mm;padding:3mm 4mm}}
</style></head><body>

<div class="page">{header}
<h1>De parkinghost:<br><em>de gastheer van de garage</em></h1>
<p class="lead">Een collectie die laat zien wie de host is: aanspreekbaar, behulpzaam en met een knipoog. Alles komt uit onze eigen huisstijl:
het beeldmerk als spreekballon, de zwaaiende host uit de figurenset, de locatiepil, de hoogtebalk en het VOL/VRIJ-display van de inrit.</p>
<div class="stage">
<div>{gsvg(polo_back, width="84mm")}<div class="cap">Polo navy &middot; achterkant</div></div>
<div>{gsvg(polo_front, width="84mm")}<div class="cap">Polo navy &middot; voorkant</div></div></div>
<div class="ideas">
<div class="idea"><b>Vraag het mij!</b>Het beeldmerk wordt een spreekballon.</div>
<div class="idea"><b>Naampil</b>Eigen naam, met de zwaaiende host.</div>
<div class="idea"><b>Gastvrijheid 100%</b>Knipoog naar de hoogtebalk.</div>
<div class="idea"><b>VRIJ</b>Het display van de inrit, op de borst.</div>
<div class="idea"><b>Zwaaiende host</b>Het teken op de mouw.</div></div>
<h2>Close-up</h2>
<div class="details">
<div style="flex:1.5"><svg viewBox="-3 -3 {pw + 6:.1f} {ph + 6:.1f}" style="width:62mm">{g_art(pl)}</svg><span>Naampil, borst links</span></div>
<div style="flex:2"><svg viewBox="-4 -4 {nw + 8:.1f} {nh + 8:.1f}" style="width:76mm">{g_art(nk)}</svg><span>Nekprint, achter</span></div>
<div style="flex:0.8"><svg viewBox="-3 -3 {mw + 6:.1f} {mhh + 6:.1f}" style="height:30mm">{g_art(mh)}</svg><span>Mouw</span></div></div>
{foot}</div>

<div class="page">{header}
<h2 style="margin-top:0">Hoodie voor evenementen en koude dagen</h2>
<div class="stage dark">
<div>{gsvg(hood_front, vb="-100 -120 960 900", width="84mm")}<div class="cap">Hoodie navy &middot; voorkant</div></div>
<div>{gsvg(hood_back, vb="-100 -120 960 900", width="84mm")}<div class="cap">Hoodie navy &middot; achterkant</div></div></div>
<h2>Op licht textiel en signaalkleding</h2>
<div class="stage">
<div>{gsvg(white_front, width="56mm")}<div class="cap">Polo wit &middot; voor</div></div>
<div>{gsvg(white_back, width="56mm")}<div class="cap">Polo wit &middot; achter</div></div>
<div>{gsvg(vest_back, vb="60 -60 640 840", width="44mm")}<div class="cap">Hesje geel &middot; achter</div></div></div>
<p class="note">Elke print heeft een versie voor donker textiel en een voor licht textiel. Op een geel of oranje hesje werkt de lichte versie (PY-Blauw).
Niet over de reflecterende banden drukken; de leverancier van de hesjes weet hoeveel oppervlak bedrukt mag worden (EN ISO 20471).</p>
{foot}</div>

<div class="page">{header}
<h2 style="margin-top:0">De vijf prints</h2>
{"".join(cards)}
{foot}</div>

<div class="page">{header}
<h2 style="margin-top:0">Naampil per medewerker</h2>
<p>De naampil wordt per host gemaakt. Naam in Ubuntu Bold, daaronder PARKINGHOST. De pil groeit mee met de lengte van de naam; de hoogte blijft 22 mm.</p>
<div class="names"><div><svg viewBox="-2 -2 {sam['donker'][1] + 4:.1f} {sam['donker'][2] + 4:.1f}" style="height:16mm">{g_art(sam['donker'][0])}</svg></div>
<div style="background:#fff;border:0.3mm solid #D5D9E0"><svg viewBox="-2 -2 {sam['licht'][1] + 4:.1f} {sam['licht'][2] + 4:.1f}" style="height:16mm">{g_art(sam['licht'][0])}</svg></div></div>
<p class="muted" style="font-size:8pt;color:#5B6472">Voorbeeld met de naam 'Sam'. Twee manieren: stuur de namenlijst naar ParkingYou marketing, dan komen er per naam drukklare bestanden in
<code>05-borst-naampil/namen/</code>. Of geef de drukker de namenlijst; die zet elke naam in Ubuntu Bold op dezelfde plek.</p>
<div class="note warn">De kleine regel PARKINGHOST is ongeveer 3 mm hoog. Dat kan met DTF en zeefdruk; voor flex of borduren is dat te klein.
Gebruik dan de versie zonder naam ('parkinghost') of laat de drukker de kleine regel weglaten.</div>
<div class="two"><div>
<h2>Kleuren</h2>
<ul><li><b>PY-Blauw</b> CMYK 100/83/0/17, HEX #1A3580</li><li><b>PY-Aqua</b> CMYK 69/0/21/0, HEX #32B9CD</li>
<li><b>PY-Oranje</b> CMYK 0/57/100/0, HEX #F08300</li><li><b>PY-Zwart</b> CMYK 0/0/0/100, HEX #1D1D1B</li><li><b>Wit</b>, witte inkt of garen</li></ul>
<p style="font-size:8pt">In de PDF- en EPS-bestanden heeft elke kleur een eigen steunkleur met deze naam. Pantone en garenkleuren staan niet in het handboek: de drukker matcht op CMYK en ParkingYou keurt een fysieke proef goed.</p>
</div><div>
<h2>Bestanden</h2>
<ul><li><code>04-rug-vraag-het-mij/</code> tot en met <code>08-mouw-host/</code>: per print een versie <b>donker</b> en <b>licht</b>.</li>
<li>Per versie <code>.pdf</code> en <code>.eps</code> (vector, steunkleuren, ware grootte), <code>.svg</code> en <code>.png</code> (300 dpi, transparant).</li>
<li>Alle tekst is omgezet naar contouren.</li>
<li>De basisset (logo op borst, rug en mouw) staat in <code>01</code> tot en met <code>03</code>, met het eigen specificatieblad.</li></ul>
</div></div>
<h2>Keuzes voor Murat</h2>
<ol><li>Welke kledingstukken: polo, hoodie, softshell, hesje, pet.</li>
<li>Welke prints per kledingstuk. Voorstel polo: naampil voor, gastvrijheid en Vraag het mij! achter, host op de mouw. Hoodie: VRIJ voor, Vraag het mij! achter.</li>
<li>Kleur van het textiel; daarmee ligt de versie donker of licht vast.</li>
<li>De namenlijst van de hosts.</li>
<li>Digitale opmaakproef en kleurproef van de drukker laten goedkeuren voor de productie.</li></ol>
{foot}</div>
</body></html>'''
    tmp = tempfile.mkdtemp()
    hp = os.path.join(tmp, "lookbook.html")
    open(hp, "w").write(html)
    pdf = os.path.join(OUT, LOOKBOOK)
    js = ("const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage();"
          f"await p.goto('file://{hp}');await p.waitForTimeout(300);await p.pdf({{path:{json.dumps(pdf)},format:'A4',printBackground:true,preferCSSPageSize:true}});await b.close();}})();")
    subprocess.run(["node", "-e", js], check=True)
    return pdf


if __name__ == "__main__":
    names = []
    if "--namen" in sys.argv:
        names = [n.strip() for n in sys.argv[sys.argv.index("--namen") + 1].split(",") if n.strip()]
    m = build(names)
    print(f"{len(m)} prints, {len(names)} names")
    print(build_lookbook(m))
    if "--zip" in sys.argv:
        print(bk.zip_dist())
