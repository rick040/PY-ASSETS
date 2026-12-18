# TradeTracker-banners ParkingYou (v1)

Nieuwe affiliate-banners voor hotels en restaurants rond onze garages. Ze vervangen de banners uit 2021 en 2024.
Eén basisontwerp in zes formaten (120 x 60, 468 x 60, 728 x 90, 120 x 600, 300 x 250, 500 x 500); locatie en doelgroep zijn alleen data in `banners.json`.

## Huisstijl (alleen uit deze repo)

* Kleuren uit `tokens.json` (handboek 1.3): vlak PY-Blauw `#1A3580`, alle tekst wit (11,3:1), knop met witte rand en witte tekst. PY-Aqua `#32B9CD` alleen voor lijntjes en de verloopstrip `py-tok-gradient-verloop` langs de onderrand, nooit voor tekst. Geen oranje.
* Logo's ongewijzigd uit `svg/atom/`: `py-atom-logo-horizontal-reverse` (liggend), `py-atom-logo-stacked-reverse` (staand, 120 x 600), `py-atom-logo-beeldmerk-reverse` (120 x 60), `py-atom-logo-beeldmerk-watermark` als achtergrondvorm.
* Lettertype Ubuntu Bold (kop, locatie, knop) en Regular (subregel) uit `fonts/`.
* Geen foto's, geen partnerlogo's.

## Bouwen

```
node build.mjs Hofplein hotel     # of zonder argumenten: alles
python3 -I check.py Hofplein hotel
```

`build.mjs` schrijft `src/*.html`, rendert `renders/png/` op ware grootte en schrijft de link-plek per banner in `snippets/`.
`check.py` maakt de PNG's RGB, maakt de JPG's (kwaliteit 88), draait de checklist (`check/checklist.md`), schrijft `banners.md` en het contactvel.

## Link-plek

Een PNG of JPG kan zelf geen link bevatten. Per banner staat in `snippets/` een `<a href="{{TT_TRACKING_URL}}">` met de banner erin.
Upload je de banners als materiaal in TradeTracker, dan maakt TradeTracker zelf de klikcode; de snippet is dan alleen nodig voor eigen gebruik of ter controle.

## Regels voor de tekst

Geen korting, kortingscode of commissie in de banner. Geen uitroeptekens, geen gedachtestreepjes, geen marketingtaal.
Alleen feiten met een bron (`bron_feit` in `banners.json`); zonder feit valt de bijzin weg.

## Status

* v1 klaar: Hofplein, Plantage, Cruquius, Evoluon en DLL Garage, elk voor hotel en restaurant, in zes formaten. Dat zijn 60 banners als PNG en JPG, en alle 60 staan in `check/checklist.md` op OK.
* Contactvel per locatie en doelgroep: `contactvel_<Locatie>_<doelgroep>.png`.
* Lange locatienamen breken nooit af. Op 120 x 60 krimpt de naam tot hij past, nooit kleiner dan 11 px (DLL Garage: 12,5 px).
* Plantage en Evoluon hebben geen bijzin "overdekt" omdat daar geen bron voor is.
