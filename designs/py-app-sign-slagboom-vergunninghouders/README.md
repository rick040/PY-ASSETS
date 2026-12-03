# Bord slagboom vergunninghouders (nieuw ontwerp)

Vervangt het generieke bord "P Private parking / Parking only for permit holders" op de handslagboom.

| Bestand | Wat |
|---|---|
| `template.svg` | Drukbestand: 1000 x 200 mm plus 3 mm afloop, live Ubuntu-tekst, snijcontour (ThruCut, rechte hoeken), schroefposities als aparte laag `mounting-holes` (niet drukken) |
| `drukklaar-1000x200mm.pdf` | **Drukbestand voor de drukker**: 1006 x 206 mm (1000 x 200 plus 3 mm afloop rondom), TrimBox en BleedBox gezet, tekst omgezet naar contouren, alleen CMYK (PY-Blauw 100/83/0/17, PY-Aqua 69/0/21/0, wit), geen snijlijn of schroefmarkeringen |
| `proof.pdf` | Werkproef met snijlijn en schroefposities (niet om te drukken) |
| `preview.png` | Voorbeeld zoals het bord eruit komt te zien |
| `mockup.jpg` | Het nieuwe bord op de foto van de slagboom |
| `spec.json` | Maten, variabelen, gebruikte bouwstenen |
| `build.py` | Bouwt alles opnieuw: `python3 -I designs/py-app-sign-slagboom-vergunninghouders/build.py` |

Opbouw: PY-Blauw vlak, witte platte P (zonder dak, het is geen garage), aqua scheidingslijnen, "Alleen vergunninghouders" in Ubuntu Bold wit,
"Permit holders only" in Ubuntu Regular PY-Aqua, wit wegsleep-pictogram (nieuw getekend), wit liggend logo.
Het hele bord is PY-Blauw. Onderin (vanaf 146 mm) zit het bord met drie schroeven op de boom vast, dus daar staat geen tekst.

Open punten voor bestellen:
* Breedte 1000 mm is goed: de buitenste schroefgaten zitten 830 mm uit elkaar (gemeten), dus op 85 en 915 mm van links. Het middelste gat staat aangenomen op 500 mm.
* Nog te meten: de hoogte van het bord (nu 200 mm, geschat) en hoe hoog de gaten zitten (nu 164 mm vanaf boven, geschat). Pas `TRIM` en `HOLES` in `build.py` aan.
* Enkel- of dubbelzijdig, en materiaal (voorstel: 3 mm aluminium dibond, bedrukt en gelamineerd).
