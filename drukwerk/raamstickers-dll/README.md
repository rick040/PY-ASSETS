# Raamstickers Parking DLL (Vestdijk), drukbestand

Nieuwe raamstickers voor de twee raampartijen van het DLL-gebouw aan de Vestdijk (Eindhoven). Ze vervangen het
ontwerp `DLL_Raam.svg` ("Park here and shop!", grijze figuren). Doel: mensen die over de Vestdijk rijden of lopen
laten inrijden. Daarom staan de route naar de inrit, het tarief, de openingstijden en de laadpunten erop.

| Bestand | Wat |
|---|---|
| `parkingyou-dll-raam.svg` | Drukbestand, 509,44 x 196,14 (zelfde viewBox en ruitindeling als `DLL_Raam.svg`, valt er precies overheen). Lagen: `matglasfolie`, `druk-teal`, `kozijn` (hulplaag, niet printen). Alle tekst in contouren, uitsparingen zijn echte gaten. |
| `parkingyou-dll-raam-preview.png` | Impressie met matglasstructuur (RGB-benadering). |

Opnieuw bouwen: `python3 -I tools/build_raam_dll.py`. Alle teksten en feiten staan bovenin het script in `VARS`.
Nodig: `fonttools`, `uharfbuzz`, `skia-pathops`, `segno`, en Playwright voor de preview.

## Ontwerp (versie 4: één geheel)

Eén doorlopende teal band over beide raampartijen, van rand tot rand en over de kozijnen heen, zodat het raam als
één geheel leest en niet als losse kolommen. Alle informatie is uit de band gespaard: daar zit geen inkt en zie je de
matglasfolie, dus lichte tekst op een donkere band. Per ruit één item, zodat geen letter door een kozijn wordt
doorgesneden. Boven en onder de band blijft alles matglas (privacy). Geen poppetjes, QR, tagline of kleine tekst.

Band: 34 tot 86 cm vanaf de bovenkant van het bovenlicht (52 cm hoog), ongeveer op ooghoogte van automobilisten en voetgangers.
Iconen 22 cm hoog, tekst Ubuntu Bold tot 7,4 cm korps.

Van links naar rechts:

1. + 2. ParkingYou-logo over het kozijn heen: beeldmerk in de smalle ruit, woordmerk in ruit 2.
3. Verkeersbordpijl (rechtdoor, dan rechts), "Inrit Kanaalstraat".
4. EV-pictogram, "XX laadpunten".
5. P-garagesymbool, "Parking DLL".
6. "€ 1,50 per half uur".
7. Maan, "Avond & weekend" (overdag is de garage voor de medewerkers van het gebouw).
8. Alleen de band, die loopt door tot de rand.

## Kleur

* Teal `#004656`: de kleur die DLL zelf aanleverde ("Teal Light", PMS 3025 C, CMYK 86/19/0/66, dichtstbijzijnde RAL 5020 Ocean Blue).
  Eén kleur inkt, alleen voor de band.
* Matglasfolie: materiaal, geen inkt. In het bestand vlak `#DCDDDF` als aanduiding.
* Het logo is eenkleurig (uitgespaard uit de band). Het logo in de officiële kleuren past niet op een teal band; wil je dat toch,
  dan moet het logo buiten de band.

## Bronnen

Feiten van parkingyou.nl, locatiepagina Parking DLL (Garage), id=5, gelezen op 30-11-2026: inrit Kanaalstraat 2,
284 plaatsen, doorrijhoogte 2,05 m, € 1,50 per 30 min, dagtarief € 15 / € 14 met reservering / € 12 vroegboekkorting,
pin/contant/creditcard, ma–vr toegang 17.00–06.00 (kantooruren voor medewerkers), 4 min lopen naar het centrum,
"laadpunten aanwezig". Route: Google Maps (Vestdijk eenrichting richting noorden, stoplicht bij Ten Hagestraat/Kanaalstraat).

## TE BEVESTIGEN voor druk

1. **Aantal laadpunten**: staat nergens online, in het bestand staat `XX` (`VARS["laadpunten"]`).
2. **Weekend**: de website zegt alleen "niet toegankelijk tijdens kantooruren". `za–zo hele dag` is afgeleid, graag bevestigen.
3. **Maatvoering**: de eenheden zijn gelezen als centimeters (ruit ca. 61 x 139 cm boven, 61 x 51 cm onder). Opmeten op locatie;
   het ontwerp schaalt mee, maar bij een kleinere schaal worden de teksten in de band (7,4 cm korps) te klein.
4. **Richting**: wie voor het raam staat, heeft het kruispunt met de Kanaalstraat aan de linkerkant (noorden). De pijl is daarom
   bewust een verkeersbordpijl (rechtdoor, dan rechtsaf, zoals de automobilist rijdt) en geen horizontale pijl op het raam.
5. **Kleur teal**: proefdruk op de gekozen matglasfolie; PMS 3025 C op transparant/matglas oogt lichter dan op wit.
