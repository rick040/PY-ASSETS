# Raamstickers Parking DLL (Vestdijk), drukbestand

Nieuwe raamstickers voor de twee raampartijen van het DLL-gebouw aan de Vestdijk (Eindhoven). Ze vervangen het
ontwerp `DLL_Raam.svg` ("Park here and shop!", grijze figuren). Doel: mensen die over de Vestdijk rijden of lopen
laten inrijden. Daarom staan de route naar de inrit, het tarief, de openingstijden en de laadpunten erop.

| Bestand | Wat |
|---|---|
| `parkingyou-dll-raam.svg` | Drukbestand, logo in DLL-teal (eenkleurig). 509,44 x 196,14 (zelfde viewBox en ruitindeling als `DLL_Raam.svg`, valt er precies overheen). Lagen: `matglasfolie`, `druk-grijs`, `druk-teal`, `kozijn` (hulplaag, niet printen). Alle tekst in contouren, uitsparingen zijn echte gaten. |
| `parkingyou-dll-raam-logo-kleur.svg` | Zelfde ontwerp, ParkingYou-logo in de officiële kleuren (PY-Blauw, wit, PY-Aqua; laag `logo-kleur`, vraagt wit als extra inkt). |
| `*-preview.png` | Impressie met matglasstructuur (RGB-benadering). |

Opnieuw bouwen: `python3 -I tools/build_raam_dll.py` (bouwt beide varianten). Alle teksten en feiten staan bovenin het script in `VARS`.
Nodig: `fonttools`, `uharfbuzz`, `skia-pathops`, `segno`, en Playwright voor de preview.

## Indeling (versie 3, na de straatfoto)

De ramen worden vooral schuin gezien vanuit een rijdende auto op de Vestdijk, op een gebogen glaspui. Daarom geldt:
één boodschap per ruit, groot, en niets kleins. Elke ruit is hetzelfde opgebouwd: icoon in één vaste zone, één kop
op één vaste basislijn, hooguit één korte regel eronder. Geen lijntjes, geen QR, geen tagline, geen extra tekst.

Partij links (dichtst bij het kruispunt Vestdijk/Kanaalstraat):

1. + 2. Groot zwaaiend ParkingYou-poppetje onderin (`py-atom-figure-wave`), hand in de smalle ruit.
2. ParkingYou: beeldmerk als icoon, woordmerk als kop.
3. Route: verkeersbordpijl (rechtdoor, dan rechts), "Kanaalstraat", "inrit garage".
4. Laden: EV-pictogram, "XX laadpunten".

Partij rechts (gebogen hoek, die zien automobilisten het eerst):

5. P-garagesymbool, "Parking DLL".
6. Spreekbel met "€ 1,50 per half uur" (uitgespaard), kop "Dagkaart € 15".
7. Maan, "Avond & weekend", "ma–vr vanaf 17.00" (overdag is de garage voor de medewerkers van het gebouw).
7. + 8. Groot ParkingYou-poppetje met boodschappentassen onderin (`py-atom-figure-bags-walk`, gespiegeld, loopt richting inrit).

Iconen 18–62 cm vanaf de bovenkant van het bovenlicht, koppen op 77 cm (Ubuntu Bold, tot 8,4 cm korps), regel eronder op 86 cm.
De poppetjes zijn 104 cm hoog en staan op de onderrand. De rest is matglas (privacy).

## Kleur

* Teal `#004656`: de kleur die DLL zelf aanleverde ("Teal Light", PMS 3025 C, CMYK 86/19/0/66, dichtstbijzijnde RAL 5020 Ocean Blue).
  Alleen voor de iconen: logo (eenkleurige variant), routepijl, EV-pictogram, P-symbool, spreekbel met tarief, maan.
* Grijs `#575756`: grijs van de poppetjes en tekst uit het vorige DLL-raamontwerp.
* Matglasfolie: materiaal, geen inkt. In het bestand vlak `#DCDDDF` als aanduiding.
* De prijs in de spreekbel en de pijl in het routevlak zijn uitgespaard: daar zit geen inkt en zie je de matglasfolie.

## Bronnen

Feiten van parkingyou.nl, locatiepagina Parking DLL (Garage), id=5, gelezen op 30-11-2026: inrit Kanaalstraat 2,
284 plaatsen, doorrijhoogte 2,05 m, € 1,50 per 30 min, dagtarief € 15 / € 14 met reservering / € 12 vroegboekkorting,
pin/contant/creditcard, ma–vr toegang 17.00–06.00 (kantooruren voor medewerkers), 4 min lopen naar het centrum,
"laadpunten aanwezig". Route: Google Maps (Vestdijk eenrichting richting noorden, stoplicht bij Ten Hagestraat/Kanaalstraat).

## TE BEVESTIGEN voor druk

1. **Aantal laadpunten**: staat nergens online, in het bestand staat `XX` (`VARS["laadpunten"]`).
2. **Weekend**: de website zegt alleen "niet toegankelijk tijdens kantooruren". `za–zo hele dag` is afgeleid, graag bevestigen.
3. **Maatvoering**: de eenheden zijn gelezen als centimeters (ruit ca. 61 x 139 cm boven, 61 x 51 cm onder). Opmeten op locatie;
   het ontwerp schaalt mee, maar bij een kleinere schaal worden de regels onder de koppen (5,4 cm korps) te klein.
4. **Richting**: wie voor het raam staat, heeft het kruispunt met de Kanaalstraat aan de linkerkant (noorden). De pijl is daarom
   bewust een verkeersbordpijl (rechtdoor, dan rechtsaf, zoals de automobilist rijdt) en geen horizontale pijl op het raam.
5. **Kleur teal**: proefdruk op de gekozen matglasfolie; PMS 3025 C op transparant/matglas oogt lichter dan op wit.
6. **Logo**: eenkleurig teal (sluit aan op de vraag van DLL) of in de officiële kleuren; kies een van de twee bestanden.
