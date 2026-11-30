# Raamstickers Parking DLL (Vestdijk), drukbestand

Nieuwe raamstickers voor de twee raampartijen van het DLL-gebouw aan de Vestdijk (Eindhoven). Ze vervangen het
ontwerp `DLL_Raam.svg` ("Park here and shop!", grijze figuren). Doel: mensen die over de Vestdijk rijden of lopen
laten inrijden. Daarom staan de route naar de inrit, het tarief, de openingstijden en de laadpunten erop.

| Bestand | Wat |
|---|---|
| `parkingyou-dll-raam.svg` | Drukbestand, logo in DLL-teal (eenkleurig). 509,44 x 196,14 (zelfde viewBox en ruitindeling als `DLL_Raam.svg`, valt er precies overheen). Lagen: `matglasfolie`, `druk-grijs`, `druk-teal`, `kozijn` (hulplaag, niet printen). Alle tekst in contouren, uitsparingen zijn echte gaten. |
| `parkingyou-dll-raam-logo-kleur.svg` | Zelfde ontwerp, ParkingYou-logo en tagline in de officiële kleuren (PY-Blauw, wit, PY-Aqua; laag `logo-kleur`, vraagt wit als extra inkt). |
| `*-preview.png` | Impressie met matglasstructuur (RGB-benadering). |

Opnieuw bouwen: `python3 -I tools/build_raam_dll.py` (bouwt beide varianten). Alle teksten en feiten staan bovenin het script in `VARS`.
Nodig: `fonttools`, `uharfbuzz`, `skia-pathops`, `segno`, en Playwright voor de preview.

## Indeling (van links naar rechts, bovenlichten)

ParkingYou-huisstijl uit de bibliotheek: logo met tagline (`py-atom-logo-horizontal-black` / `-color`, maatvoering van
`py-comp-lockup-logo-tagline-color`), de poppetjes (`py-atom-figure-wave`, `py-atom-figure-bags-walk`, `py-atom-figure-walk`),
de spreekbel (`py-atom-shape-bubble-solid`), de schuine kop met boog (`py-atom-shape-bracket-arc`), Ubuntu.
Net als in het vorige DLL-ontwerp lopen de grote poppetjes over de ruiten en het kozijn heen (benen in de onderlichten).

Partij links (dichtst bij het kruispunt Vestdijk/Kanaalstraat):

1. Smalle ruit + 2. Groot zwaaiend poppetje over beide ruiten; bovenin ruit 2 het ParkingYou-logo, "Parking DLL", "Avond- & weekendgarage".
3. Route: pijl rechtdoor-dan-rechts (verkeersbordtaal), "Kanaalstraat, inrit garage, bij het stoplicht rechtsaf"; onderin overdekt, 284 plaatsen, doorrijhoogte max. 2,05 m.
4. Laden: EV-pictogram (`py-atom-picto-ev`), "XX laadpunten", "Laad je auto terwijl jij uit bent".

Partij rechts (die zien automobilisten op de Vestdijk het eerst):

5. Loopfiguurtje + kop in ParkingYou-stijl: "Avondje de stad in? Parkeer hier." Uit eten, film of shoppen, 4 min lopen naar het centrum.
6. Tarief in de ParkingYou-spreekbel (€ 1,50 per half uur, uitgespaard), daaronder dagkaart € 15, online vanaf € 12, open ma–vr 17.00–06.00 en weekend, pin/contant/creditcard.
7. + 8. Groot poppetje met boodschappentassen over beide ruiten, lopend richting inrit; bovenin ruit 7 logo + "Parking DLL", bovenin ruit 8 een QR naar de locatiepagina (reserveren, vanaf € 12).

Onderlichten van ruit 3 t/m 6: dunne teal lijn, `parkingyou.nl` één keer per partij. De rest blijft matglas (privacy).

Iconen staan in één zone en de koppen op één basislijn, zodat het vanaf de straat als één rustige reeks leest.

## Kleur

* Teal `#004656`: de kleur die DLL zelf aanleverde ("Teal Light", PMS 3025 C, CMYK 86/19/0/66, dichtstbijzijnde RAL 5020 Ocean Blue).
  Alleen als accent: logo (eenkleurige variant), routepijl, EV-pictogram, loopfiguurtje, spreekbel met tarief, QR, boog, scheidingslijntjes, "Parkeer hier.".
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
   het ontwerp schaalt mee, maar bij een kleinere schaal worden de kleinste teksten (3,6 cm) te klein.
4. **Richting**: wie voor het raam staat, heeft het kruispunt met de Kanaalstraat aan de linkerkant (noorden). De pijl is daarom
   bewust een verkeersbordpijl (rechtdoor, dan rechtsaf, zoals de automobilist rijdt) en geen horizontale pijl op het raam.
5. **Kleur teal**: proefdruk op de gekozen matglasfolie; PMS 3025 C op transparant/matglas oogt lichter dan op wit.
6. **Logo**: eenkleurig teal (sluit aan op de vraag van DLL) of in de officiële kleuren; kies een van de twee bestanden.
7. **QR**: na druk scannen (link naar parkingyou.nl/nl/locaties/eindhoven/parking-dll-garage/id=5).
