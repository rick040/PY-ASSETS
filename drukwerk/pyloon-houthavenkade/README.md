# Informatiepyloon Houthavenkade (Zaandam), drukbestand

Info panel for the new location Houthavenkade, De Balkenvlotter 14, Zaandam. Same format and layout as the Maashaven
pylon: 400 x 1000 mm, 3 mm bleed (page 406 x 1006 mm).

| File | What |
|---|---|
| `parkingyou-pyloon-houthavenkade.pdf` | Print file: DeviceCMYK brand values from `tokens.json` (PY-Blauw 100/83/0/17, PY-Aqua 69/0/21/0, text 0/0/0/100), Ubuntu embedded, TrimBox 400 x 1000 mm, BleedBox 406 x 1006 mm. Vector only, no images. |
| `parkingyou-pyloon-houthavenkade.svg` | Editable artwork (mm units), live Ubuntu text with `data-variable` names as in the Maashaven template. |
| `parkingyou-pyloon-houthavenkade-preview.png` | RGB preview. |

## Content

Taken from the location page on the website (https://parkingyou.nl/nl/locaties/zaandam/houthavenkade/id=131, read 30-11-2026).

| Section | On the panel |
|---|---|
| Location name | Houthavenkade (spelling as on the website) |
| Openingstijden | Maandag t/m zondag 24 uur; Direct inrijden mogelijk |
| Tarieven | 09:00 - 18:00 uur € 1,20 per 20 minuten; 18:00 - 09:00 uur € 1,00 per 60 minuten; Online reserveren vanaf € 1,20 (navy, as the reservation row on Maashaven) |
| Betalingsmogelijkheden | Maestro, Mastercard, VISA, V PAY badges plus "PIN en creditcard" (website: "Betaling PIN en creditcard") |
| QR | https://parkingyou.nl/nl/locaties/zaandam/houthavenkade/id=131, error correction Q, white on the navy plate (inverted, as on Maashaven); decodes in a test with OpenCV |
| Calamiteiten | 085 4011647 |
| Algemene voorwaarden | Same corrected copy and URL as the Maashaven template |

Not on the panel (on the website, not used on the Maashaven pylon either): 81 parkeerplaatsen, doorrijhoogte 2,00 m,
inrit De Balkenvlotter, elektrisch laden, overdekte garage.

## Build

`applications/py-app-panel-pyloon-maashaven/template.svg` with the variables swapped. Differences from Maashaven:

* Fewer rows: the opening hour rows (2) and tariff rows (3) are centred in their section (half a row pitch lower) so the
  bar positions stay the same as on Maashaven.
* Partner badges (EasyPark, ParkBee, MyWay, Mobian) removed: the website lists no partners for this location. The text
  "PIN en creditcard" (Ubuntu Medium 17.64 mm, navy) takes their place right of the divider.
* The bleed pieces of the section bars overlap the bar by 1 mm, so no hairline seam shows at the trim edge.

Rebuild: `python3 -I tools/build_pyloon_houthavenkade.py` (needs `cairosvg`, `pymupdf`, `segno` and the Ubuntu fonts installed).

## Check before printing

* Dagtarief, max. dagtarief and verloren kaart are not on the website; Maashaven shows them. Add them if they apply.
* "Online reserveren vanaf € 1,20" is the website claim; check that it matches the reservation price.
* Partner apps: add the badges back if EasyPark, ParkBee, MyWay or Mobian work at this location.
* Terms URL: same open point as Maashaven (`/algemene-voorwaarden` versus `/nl/algemene-voorwaarden` in the handbook).
