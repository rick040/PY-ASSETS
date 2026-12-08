#!/usr/bin/env python3
"""Kwartaalcijfers per reserveerlocatie voor de marketingpresentaties.

  python3 -I kwartaal.py invoer Q4-2026            maakt invoer/Q4-2026/invoer.xlsx (als die nog niet bestaat)
  python3 -I kwartaal.py data Q4-2026              leest invoer/Q4-2026/ en schrijft data/Q4-2026.json
  python3 -I kwartaal.py data Q4-2026 --voorbeeld  zelfde, met verzonnen cijfers (alleen om het ontwerp te bekijken)

Bronnen in invoer/<kwartaal>/:
  aeroparker/*.xlsx|*.csv   Aeroparker "AI Full"-exports (reserveringen). Meerdere bestanden mogen; dubbele
                            reserveringsreferenties tellen één keer. Neem het vorige kwartaal en hetzelfde kwartaal
                            vorig jaar mee voor de vergelijking.
  invoer.xlsx               tabbladen Advertenties (Meta en Google per locatie), Uitingen, Acties en Teksten.

Regels (uit de boekingsanalyse): omzet is kolom "Totale prijs"; Firm en Amended tellen mee; we tellen op
reserveringsdatum; vergelijkingen gaan altijd over even lange periodes.
"""
import argparse
import datetime as dt
import json
import math
import random
import sys
import warnings
from pathlib import Path

import pandas as pd

warnings.filterwarnings("ignore")
HIER = Path(__file__).resolve().parent
LOCATIES = json.loads((HIER / "locaties.json").read_text())
SLUGS = [l["slug"] for l in LOCATIES]
MAANDEN = ["jan", "feb", "mrt", "apr", "mei", "jun", "jul", "aug", "sep", "okt", "nov", "dec"]
MAANDEN_LANG = ["januari", "februari", "maart", "april", "mei", "juni", "juli", "augustus", "september",
                "oktober", "november", "december"]
GELDIG = {"Firm", "Amended"}
KANAAL_NAAM = {"ParkingYou": "Eigen website"}


# ---------------------------------------------------------------- kwartalen
def kwartaal(code):
    """'Q4-2026' -> (2026, 4)"""
    q, jaar = code.upper().split("-")
    return int(jaar), int(q[1])


def grenzen(jaar, q):
    start = dt.date(jaar, 3 * q - 2, 1)
    eind = (dt.date(jaar + (q == 4), (3 * q) % 12 + 1, 1) - dt.timedelta(days=1))
    return start, eind


def vorige(jaar, q):
    return (jaar - 1, 4) if q == 1 else (jaar, q - 1)


def label(jaar, q):
    return f"Q{q} {jaar}"


# ---------------------------------------------------------------- invoer.xlsx
def maak_invoer(code):
    jaar, q = kwartaal(code)
    vj, vq = vorige(jaar, q)
    map_ = HIER / "invoer" / code
    (map_ / "aeroparker").mkdir(parents=True, exist_ok=True)
    doel = map_ / "invoer.xlsx"
    if doel.exists():
        sys.exit(f"{doel} bestaat al; niet overschreven.")

    ads = []
    for l in LOCATIES:
        for k in (label(vj, vq), label(jaar, q)):
            for kanaal in ("Meta", "Google"):
                ads.append({"locatie": l["slug"], "naam": l["naam"], "kwartaal": k, "kanaal": kanaal,
                            "uitgaven": None, "impressies": None, "bereik": None, "klikken": None,
                            "conversies": None, "opmerking": None})

    uitingen, acties, teksten = [], [], []
    for l in LOCATIES:
        uitingen.append({"locatie": l["slug"], "soort": "Online", "kanaal": "Meta (Facebook en Instagram)",
                         "uiting": f"Videoserie: locatiespot en {l['videos'] - 1} video's", "periode": label(jaar, q),
                         "status": "Gepland", "resultaat": None,
                         "opmerking": "Uit het Meta-campagneplan; status en resultaat bijwerken"})
        teksten.append({"locatie": l["slug"], "naam": l["naam"], "opdrachtgever": None, "hoogtepunt": None})
    for slug in ("td-gebouw", "philips-stadion", "philips-bedrijfsschool", "dll-garage", "dll-parkeerdek"):
        uitingen.append({"locatie": slug, "soort": "Online", "kanaal": "Social, advertenties en borden",
                         "uiting": "GLOW 2026: reserveer je plek tijdens GLOW", "periode": "7 – 14 nov",
                         "status": "Uitgevoerd", "resultaat": None,
                         "opmerking": "Controleren: hoort deze garage bij de GLOW-campagne? Resultaat invullen"})
    plantage = [
        ("Op locatie", "Inrit terrein", "Stickers inrit zuilen (voor en achter)", "Sinds aug 2026", "Live"),
        ("Op locatie", "Betaalautomaten terrein", "Stickers betaalautomaat", "Sinds aug 2026", "Live"),
        ("Op locatie", "Lancaster Hotel Amsterdam", "Lobbybord met QR-code", label(vj, vq), "Gepland"),
        ("Op locatie", "Borden inrit en automaat", "Dagkaart-communicatie", label(vj, vq), "Gepland"),
    ]
    for soort, kanaal, uiting, periode, status in plantage:
        uitingen.append({"locatie": "plantage", "soort": soort, "kanaal": kanaal, "uiting": uiting,
                         "periode": periode, "status": status, "resultaat": None,
                         "opmerking": "Overgenomen uit de Q3-presentatie; status bijwerken"})

    algemeen = [
        ("Lopend", "Meta Pixel en Conversions API op de reserveringsstap, zodat elke reservering meetbaar is"),
        ("Lopend", "Google Ads-conversies koppelen aan afgeronde reserveringen"),
        ("Gepland", "Meta-campagne per locatie starten met de videoserie (€5 per dag)"),
        ("Gepland", "UTM-codes op alle advertenties en QR-codes"),
    ]
    for status, actie in algemeen:
        acties.append({"locatie": "alle", "status": status, "actie": actie})
    for status, actie in [("Lopend", "Lancaster QR-boekingslink en lobbybord"),
                          ("Gepland", "Lancaster-afspraak vastleggen in overeenkomst"),
                          ("Gepland", "Co-branded content met 2 buurtpartners")]:
        acties.append({"locatie": "plantage", "status": status, "actie": actie})

    with pd.ExcelWriter(doel, engine="openpyxl") as w:
        pd.DataFrame(ads).to_excel(w, sheet_name="Advertenties", index=False)
        pd.DataFrame(uitingen).to_excel(w, sheet_name="Uitingen", index=False)
        pd.DataFrame(acties).to_excel(w, sheet_name="Acties", index=False)
        pd.DataFrame(teksten).to_excel(w, sheet_name="Teksten", index=False)
        for blad in w.sheets.values():
            for kol in blad.columns:
                blad.column_dimensions[kol[0].column_letter].width = min(60, max(12, max(len(str(c.value or "")) for c in kol) + 2))
            blad.freeze_panes = "A2"
    print(f"Gemaakt: {doel}")


# ---------------------------------------------------------------- Aeroparker
def locatie_van(rij):
    naam = str(rij.get("Parkeerlocatie") or "").lower()
    product = str(rij.get("Parkeerproduct") or "").lstrip("* ").upper()
    for l in LOCATIES:
        if any(n.lower() in naam for n in l["aeroparker"]["namen"]):
            return l["slug"]
    for l in LOCATIES:
        if any(product.startswith(c.upper()) for c in l["aeroparker"]["codes"]):
            return l["slug"]
    return None


def lees_aeroparker(map_):
    delen = []
    for f in sorted(map_.glob("*")):
        if f.suffix.lower() in (".xlsx", ".xls"):
            d = pd.read_excel(f)
        elif f.suffix.lower() == ".csv":
            d = pd.read_csv(f, sep=None, engine="python")
        else:
            continue
        d.columns = [str(c).strip() for c in d.columns]
        d["_bestand"] = f.name
        delen.append(d)
    if not delen:
        return None
    d = pd.concat(delen, ignore_index=True)
    d = d.drop_duplicates("Reserveringsreferentie", keep="last")
    d = d[d["Booking Status"].isin(GELDIG)].copy()
    d["datum"] = pd.to_datetime(d["Reserveringsdatum"], dayfirst=True, errors="coerce").dt.date
    d["omzet"] = pd.to_numeric(d["Totale prijs"], errors="coerce").fillna(0.0)
    d["locatie"] = d.apply(locatie_van, axis=1)
    d["kanaal"] = d["AffiliateCompany"].fillna("ParkingYou").map(lambda k: KANAAL_NAAM.get(k, k))
    for kol in ("utm_source", "utm_medium"):
        if kol not in d:
            d[kol] = None
    onbekend = d[d["locatie"].isna()]["Parkeerlocatie"].dropna().unique()
    if len(onbekend):
        print("Let op, niet gekoppeld aan een reserveerlocatie:", ", ".join(map(str, onbekend)))
    return d.dropna(subset=["datum"])


def voorbeeld_aeroparker(jaar, q):
    """Verzonnen reserveringen voor Parking Plantage: alleen om het ontwerp te bekijken."""
    rnd = random.Random(7)
    rijen, ref = [], 100000
    vj, vq = vorige(jaar, q)
    for (j, k), totaal in (((jaar - 1, q), 2310), ((vj, vq), 2735), ((jaar, q), 3180)):
        start, eind = grenzen(j, k)
        dagen = (eind - start).days + 1
        gewichten = [1.0 + 0.35 * (d.weekday() >= 4) + 0.25 * math.sin(i / dagen * math.pi)
                     for i, d in enumerate(start + dt.timedelta(days=x) for x in range(dagen))]
        som = sum(gewichten)
        for i, g in enumerate(gewichten):
            dag = start + dt.timedelta(days=i)
            for _ in range(round(totaal * g / som)):
                ref += 1
                kanaal = rnd.choices(["ParkingYou", "Parkbee", "Mobian", "VICKY"], [69, 23, 5, 3])[0]
                bron = rnd.choices([None, "meta", "google"], [80, 9, 11])[0] if kanaal == "ParkingYou" and (j, k) == (jaar, q) else None
                rijen.append({"Reserveringsreferentie": f"PLA{ref}", "Booking Status": "Firm",
                              "datum": dag, "omzet": rnd.choice([7.5, 10.5, 14.0, 19.5, 22.5, 30.0]),
                              "locatie": "plantage", "kanaal": KANAAL_NAAM.get(kanaal, kanaal),
                              "utm_source": bron, "utm_medium": None})
    return pd.DataFrame(rijen)


def voorbeeld_ads(jaar, q):
    vj, vq = vorige(jaar, q)
    rijen = []
    for k, schaal in ((label(vj, vq), 0.8), (label(jaar, q), 1.0)):
        rijen.append({"locatie": "plantage", "kwartaal": k, "kanaal": "Meta", "uitgaven": round(460 * schaal),
                      "impressies": round(118000 * schaal), "bereik": round(41500 * schaal),
                      "klikken": round(2350 * schaal ** 1.2), "conversies": round(176 * schaal ** 1.4)})
        rijen.append({"locatie": "plantage", "kwartaal": k, "kanaal": "Google", "uitgaven": round(610 * schaal),
                      "impressies": round(54000 * schaal), "bereik": None,
                      "klikken": round(3900 * schaal ** 1.1), "conversies": round(212 * schaal ** 1.3)})
    return pd.DataFrame(rijen)


# ---------------------------------------------------------------- berekening
def pct(nu, toen):
    if nu is None or toen in (None, 0):
        return None
    return round((nu - toen) / toen * 100, 1)


def getal(v):
    if v is None or (isinstance(v, float) and math.isnan(v)):
        return None
    try:
        return float(v)
    except (TypeError, ValueError):
        return None


def tekst(v):
    if v is None or (isinstance(v, float) and math.isnan(v)):
        return None
    s = str(v).strip()
    return s or None


def bereken(code, voorbeeld=False):
    jaar, q = kwartaal(code)
    vj, vq = vorige(jaar, q)
    start, eind = grenzen(jaar, q)
    vstart, veind = grenzen(vj, vq)
    jstart, jeind = grenzen(jaar - 1, q)
    map_ = HIER / "invoer" / code

    ap = voorbeeld_aeroparker(jaar, q) if voorbeeld else lees_aeroparker(map_ / "aeroparker")
    xlsx = map_ / "invoer.xlsx"
    bladen = pd.read_excel(xlsx, sheet_name=None) if xlsx.exists() else {}
    ads = voorbeeld_ads(jaar, q) if voorbeeld else bladen.get("Advertenties", pd.DataFrame())
    uitingen = bladen.get("Uitingen", pd.DataFrame())
    acties = bladen.get("Acties", pd.DataFrame())
    teksten = bladen.get("Teksten", pd.DataFrame())

    # dekking: tot waar lopen de Aeroparker-gegevens, en hebben we het hele vorige kwartaal en vorig jaar?
    dekking = {"van": None, "tm": None, "dagen": 0, "volledig": False, "vorig": False, "vorigjaar": False}
    if ap is not None and len(ap):
        van, tot = min(ap["datum"]), max(ap["datum"])
        tm = min(tot, eind)
        dekking.update(van=str(van), tm=str(tm))
        if van <= start and tm >= start:
            dagen = (tm - start).days + 1
            dekking.update(dagen=dagen, volledig=tm >= eind, vorig=van <= vstart, vorigjaar=van <= jstart)

    def venster(s, e):
        """[s, e] ingekort tot het aantal dagen dat het huidige kwartaal gedekt is"""
        return s, min(e, s + dt.timedelta(days=max(dekking["dagen"], 1) - 1))

    resultaat = {}
    for l in LOCATIES:
        slug = l["slug"]
        r = {"reserveringen": None, "omzet": None, "maanden": [], "kanalen": [], "utm": {}, "ads": {}}
        if dekking["dagen"]:
            d = ap[ap["locatie"] == slug]

            def tel(s, e):
                sel = d[(d["datum"] >= s) & (d["datum"] <= e)]
                return len(sel), float(sel["omzet"].sum()), sel

            n, omzet, nu = tel(start, min(eind, dt.date.fromisoformat(dekking["tm"])))
            nv, ov, _ = tel(*venster(vstart, veind)) if dekking["vorig"] else (None, None, None)
            nj, oj, _ = tel(*venster(jstart, jeind)) if dekking["vorigjaar"] else (None, None, None)
            r["reserveringen"] = {"nu": n, "vorig": nv, "vorigjaar": nj, "d_vorig": pct(n, nv), "d_jaar": pct(n, nj)}
            r["omzet"] = {"nu": round(omzet), "vorig": None if ov is None else round(ov),
                          "vorigjaar": None if oj is None else round(oj), "d_vorig": pct(omzet, ov), "d_jaar": pct(omzet, oj)}
            r["besteding"] = round(omzet / n, 2) if n else None
            # maanden: vorig kwartaal + dit kwartaal, hele maanden
            for (j, k), wie in (((vj, vq), "vorig"), ((jaar, q), "nu")):
                s, _ = grenzen(j, k)
                for m in range(3):
                    ms = dt.date(j, s.month + m, 1)
                    me = (dt.date(j + (ms.month == 12), ms.month % 12 + 1, 1) - dt.timedelta(days=1))
                    gedekt = (wie == "vorig" and dekking["vorig"]) or (wie == "nu" and ms <= dt.date.fromisoformat(dekking["tm"]))
                    r["maanden"].append({"maand": MAANDEN[ms.month - 1], "kwartaal": wie,
                                         "n": tel(ms, me)[0] if gedekt else None})
            kan = nu.groupby("kanaal").size().sort_values(ascending=False)
            r["kanalen"] = [{"naam": k, "n": int(v)} for k, v in kan.items()]
            bron = nu["utm_source"].dropna().astype(str).str.lower()
            if len(bron):
                r["utm"] = {"meta": int(bron.isin(["meta", "facebook", "instagram", "fb", "ig"]).sum()),
                            "google": int(bron.isin(["google", "googleads", "adwords"]).sum())}

        # advertenties
        if len(ads):
            a = ads[ads["locatie"] == slug]
            for kanaal in ("Meta", "Google"):
                per = {}
                for wie, k in (("nu", label(jaar, q)), ("vorig", label(vj, vq))):
                    rij = a[(a["kanaal"].str.lower() == kanaal.lower()) & (a["kwartaal"] == k)]
                    if len(rij):
                        rij = rij.iloc[0]
                        per[wie] = {m: getal(rij.get(m)) for m in ("uitgaven", "impressies", "bereik", "klikken", "conversies")}
                if per:
                    r["ads"][kanaal.lower()] = per

        # uitingen, acties, teksten
        def rijen(df, kolommen):
            if df is None or not len(df):
                return []
            sel = df[df["locatie"].astype(str).isin([slug, "alle"])]
            return [{k: tekst(rij.get(k)) for k in kolommen} for _, rij in sel.iterrows()]

        r["uitingen"] = rijen(uitingen, ["soort", "kanaal", "uiting", "periode", "status", "resultaat"])
        r["acties"] = rijen(acties, ["status", "actie"])
        t = rijen(teksten, ["opdrachtgever", "hoogtepunt"])
        r["opdrachtgever"] = t[0]["opdrachtgever"] if t else None
        r["hoogtepunt"] = t[0]["hoogtepunt"] if t else None
        resultaat[slug] = r

    tm = dt.date.fromisoformat(dekking["tm"]) if dekking["tm"] else None
    return {
        "kwartaal": label(jaar, q),
        "code": code,
        "periode": f"{MAANDEN_LANG[start.month - 1]} – {MAANDEN_LANG[eind.month - 1]} {jaar}",
        "vorig": label(vj, vq),
        "vorigjaar": label(jaar - 1, q),
        "dekking": {**dekking,
                    "tekst": None if not tm or dekking["volledig"] or not dekking["dagen"] else f"t/m {tm.day} {MAANDEN_LANG[tm.month - 1]}"},
        "voorbeeld": voorbeeld,
        "gemaakt": str(dt.date.today()),
        "locaties": resultaat,
    }


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("stap", choices=["invoer", "data"])
    p.add_argument("kwartaal", help="bijvoorbeeld Q4-2026")
    p.add_argument("--voorbeeld", action="store_true", help="verzonnen cijfers voor Parking Plantage")
    a = p.parse_args()
    if a.stap == "invoer":
        return maak_invoer(a.kwartaal)
    data = bereken(a.kwartaal, a.voorbeeld)
    (HIER / "data").mkdir(exist_ok=True)
    doel = HIER / "data" / f"{a.kwartaal}{'-voorbeeld' if a.voorbeeld else ''}.json"
    doel.write_text(json.dumps(data, ensure_ascii=False, indent=1) + "\n")
    d = data["dekking"]
    print(f"Geschreven: {doel}")
    print(f"Aeroparker: {d['van'] or 'geen export'} t/m {d['tm'] or '-'}; kwartaal gedekt: {d['dagen']} dagen;"
          f" vorig kwartaal: {'ja' if d['vorig'] else 'nee'}; vorig jaar: {'ja' if d['vorigjaar'] else 'nee'}")


if __name__ == "__main__":
    main()
