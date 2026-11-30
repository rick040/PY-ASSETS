# Raamstickers Parking DLL (Vestdijk), drukbestand

Nieuwe raamstickers voor de twee raampartijen van het DLL-gebouw aan de Vestdijk (Eindhoven). Ze vervangen het
ontwerp `DLL_Raam.svg` ("Park here and shop!", grijze figuren). Doel: mensen die over de Vestdijk rijden of lopen
laten inrijden. Daarom staan de route naar de inrit, het tarief, de openingstijden en de laadpunten erop.

| Bestand | Wat |
|---|---|
| `parkingyou-dll-raam.svg` | Drukbestand, 509,44 x 196,14 (zelfde viewBox en ruitindeling als `DLL_Raam.svg`, valt er precies overheen). Lagen: `matglasfolie`, `druk-grijs`, `druk-teal`, `kozijn` (hulplaag, niet printen). Alle tekst in contouren, uitsparingen zijn echte gaten. |
| `parkingyou-dll-raam-preview.png` | Impressie met matglasstructuur (RGB-benadering). |

Opnieuw bouwen: `python3 -I tools/build_raam_dll.py`. Alle teksten en feiten staan bovenin het script in `VARS`.
Nodig: `fonttools`, `uharfbuzz`, `skia-pathops`, `segno`, en Playwright voor de preview.

## Ontwerp (versie 5: één geheel, het huis)

Het hele raam is één beeld: het ParkingYou-garagesymbool (het huis uit `py-atom-symbol-p-garage-outline`) op raamformaat.
De muren staan in de twee smalle randruiten en lopen door tot de onderrand, het dak loopt over alle kozijnen heen,
met een korte vlakke nok precies boven het middenkozijn zodat het symmetrisch is. Zo bindt één vorm de ruiten samen,
zoals de poppetjes in het oude ontwerp deden. Alle tekst staat binnen een ruit: tekst over een kozijn verliest letters
(geprobeerd en afgekeurd).

Binnen het huis, van links naar rechts, op één raster (iconen eindigen op 82 cm, koppen op 96 cm, regel eronder op 104,5 cm):

2. ParkingYou: beeldmerk en woordmerk.
3. Verkeersbordpijl (rechtdoor, dan rechts), "Kanaalstraat", "inrit, bij het stoplicht rechts".
4. Grote P onder het dak, "Parking DLL", "Avond- & weekendgarage". Samen met het huis vormt dit het P-garagesymbool.
5. "€ 1,50", "per half uur", "dagkaart € 15".
6. Maan, "Avond & weekend", "ma–vr vanaf 17.00" (overdag is de garage voor de medewerkers van het gebouw).
7. EV-pictogram, "XX laadpunten", "laad terwijl je uit bent".

Onderlichten en de rest blijven matglas (privacy). Eén inktkleur: teal voor het huis, de iconen en de prijs; koppen in grijs.

## Kleur

* Teal `#004656`: de kleur die DLL zelf aanleverde ("Teal Light", PMS 3025 C, CMYK 86/19/0/66, dichtstbijzijnde RAL 5020 Ocean Blue).
  Voor het huis, de iconen, het logo en de prijs.
* Grijs `#575756`: tekstgrijs uit het vorige DLL-raamontwerp, voor de koppen en regels.
* Matglasfolie: materiaal, geen inkt. In het bestand vlak `#DCDDDF` als aanduiding.
* Het logo is eenkleurig teal; de officiële kleuren kunnen ook, dan vraagt het logo wit en PY-Blauw/Aqua als extra inkt.

## Bronnen

Feiten van parkingyou.nl, locatiepagina Parking DLL (Garage), id=5, gelezen op 30-11-2026: inrit Kanaalstraat 2,
284 plaatsen, doorrijhoogte 2,05 m, € 1,50 per 30 min, dagtarief € 15 / € 14 met reservering / € 12 vroegboekkorting,
pin/contant/creditcard, ma–vr toegang 17.00–06.00 (kantooruren voor medewerkers), 4 min lopen naar het centrum,
"laadpunten aanwezig". Route: Google Maps (Vestdijk eenrichting richting noorden, stoplicht bij Ten Hagestraat/Kanaalstraat).

## TE BEVESTIGEN voor druk

1. **Aantal laadpunten**: staat nergens online, in het bestand staat `XX` (`VARS["laadpunten"]`).
2. **Weekend**: de website zegt alleen "niet toegankelijk tijdens kantooruren". `za–zo hele dag` is afgeleid, graag bevestigen.
3. **Maatvoering**: de eenheden zijn gelezen als centimeters (ruit ca. 61 x 139 cm boven, 61 x 51 cm onder). Opmeten op locatie;
   het ontwerp schaalt mee, maar bij een kleinere schaal worden de regels onder de koppen (5,6 cm korps) te klein.
4. **Richting**: wie voor het raam staat, heeft het kruispunt met de Kanaalstraat aan de linkerkant (noorden). De pijl is daarom
   bewust een verkeersbordpijl (rechtdoor, dan rechtsaf, zoals de automobilist rijdt) en geen horizontale pijl op het raam.
5. **Kleur teal**: proefdruk op de gekozen matglasfolie; PMS 3025 C op transparant/matglas oogt lichter dan op wit.
