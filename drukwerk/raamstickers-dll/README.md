# Raamstickers Parking DLL (Vestdijk), drukbestand

Nieuwe raamstickers voor de twee raampartijen van het DLL-gebouw aan de Vestdijk (Eindhoven). Ze vervangen het
ontwerp `DLL_Raam.svg` ("Park here and shop!", grijze figuren). Doel: mensen die over de Vestdijk rijden of lopen
laten inrijden. Daarom staan de route naar de inrit, het tarief, de openingstijden en de laadpunten erop.

| Bestand | Wat |
|---|---|
| `parkingyou-dll-raam-varianten.png` | De drie varianten onder elkaar, om te kiezen. |
| `parkingyou-dll-raam-v1-watermerk.svg` (+ `-preview.png`) | Variant 1, Watermerk (subtiel). |
| `parkingyou-dll-raam-v2-poster.svg` (+ `-preview.png`) | Variant 2, Poster (krachtig). |
| `parkingyou-dll-raam-v3-figuren.svg` (+ `-preview.png`) | Variant 3, Figuren (verhaal). |
| `parkingyou-dll-raam-v4-combi.svg` (+ `-preview.png`) | **Gekozen richting:** combinatie van variant 2 en 3, prijs in het beeldmerk. |
| `parkingyou-dll-raam-v4-combi-schaal-1op10.pdf` | Dezelfde combinatie als vector-PDF op schaal 1:10 (50,9 x 19,6 cm; op ware grootte is het raam breder dan een PDF-pagina mag zijn). Tekst in contouren, kozijnen en matglas als aanduiding zichtbaar. |
| `parkingyou-dll-raam-v5-billboard.svg` (+ `-preview.png`) | Extra variant: billboard in de middelste twee ruiten, wayfinding en info in de zes ruiten eromheen. |

Elk SVG-bestand: 509,44 x 196,14, zelfde viewBox en ruitindeling als `DLL_Raam.svg` (valt er precies overheen).
Lagen: `matglasfolie`, `druk-teal-tint` (alleen variant 1), `druk-teal`, `kozijn` (hulplaag, niet printen).
Alle tekst in contouren, uitsparingen zijn echte gaten.

Opnieuw bouwen: `python3 -I tools/build_raam_dll.py` (alle drie) of met `v1-watermerk`, `v2-poster`, `v3-figuren`, `v4-combi` of `v5-billboard` als argument.
Alle teksten en feiten staan bovenin het script in `VARS`. Nodig: `fonttools`, `uharfbuzz`, `skia-pathops`, `segno`, Playwright (preview).

## Ontwerp: drie varianten in de ParkingYou-beeldtaal

Gemaakt na vijf eerdere rondes (poppetjes te rommelig, losse kolommen, band, tekst over kozijnen, huisvorm zonder ParkingYou-gevoel).
Alle drie bouwen op de beeldtaal uit de bibliotheek en het drukwerk (`docs/print-rules.md`, regels "observed in print"):

* het beeldmerk als beeld, groot afgesneden of als watermerk (regel 7, abonnementspas);
* een links uitgelijnde vette posterkop, zoals "Jouw dagje shoppen start hier!" op de partnerposter;
* de ronde prijsbadge met de prijs vet cursief en schuin (regels 19 en 25);
* de locatie-lockup: P-garagesymbool met "Parking / DLL" vet (`py-comp-lockup-location-garage`);
* het logo met tagline "The other way of parking" (regels 6 en 17);
* Ubuntu, kernwoord vet en de rest regular binnen één regel (regel 2);
* tinten als transparantie (regel 8).

DLL-teal `#004656` vervangt PY-Blauw, één inktkleur. Eén geheel: de grote vormen lopen over de kozijnen; tekst staat altijd binnen één ruit
(een kozijn eet letters op). De inhoud is gebundeld in twee of drie groepen, niet één item per ruit.

1. **Watermerk (subtiel).** Eén reusachtig beeldmerk (cirkel 3 m) als lichte teal tint (11 procent) over het hele raam, de stip midden in ruit 4.
   Links (ruit 2) logo, kop "Jouw avondje uit start hier!" en "Overdekt parkeren, 4 min van het centrum".
   Rechts de prijsbadge (ruit 6, met dagkaart en online-prijs) en de locatie-lockup met de feiten (ruit 7).
2. **Poster (krachtig).** De gebogen hoek (ruit 5 t/m 8, die automobilisten het eerst zien) is één teal posterpaneel met alles uitgespaard:
   logo en kop, prijsbadge, locatie-lockup met feiten, en een afgesneden beeldmerk rechtsonder. Direct links ernaast (ruit 4) de grote routepijl met
   "Inrit Kanaalstraat, bij het stoplicht rechts". Ruit 1 t/m 3 blijven matglas.
3. **Figuren (verhaal).** Drie ParkingYou-poppetjes (lopen, met tassen, zwaaien) lopen als één rij richting de inrit; het zwaaiende poppetje zegt
   de prijs in de ParkingYou-spreekbel. Links logo en kop "Parkeer hier, de stad in!", rechts de locatie-lockup met de feiten.

4. **Combinatie (gekozen richting, variant 2 + 3), ingedeeld naar wie wat ziet.** De Vestdijk is eenrichtingsverkeer: automobilisten zien de
   rechterpartij (de gebogen hoek) en de linkerpartij nauwelijks; voetgangers zien juist de linkerpartij.
   * Rechts, voor automobilisten: één teal posterpaneel van boven tot onder met alles uitgespaard. Ruit 7 (als eerste gezien):
     "Parking DLL", "Avond & weekend, ma–vr vanaf 17.00" en een P-bordje met "284 ondergronds, 125 op het dek". Ruit 6: de prijs in het ParkingYou-beeldmerk (spreekbel, "€1,50 per half uur",
     vet cursief en 6,8 graden schuin, regel 19) met "max. € 15 per dag". Ruit 5 (als laatste gezien, vlak voor het stoplicht): grote routepijl
     met "Inrit Kanaalstraat", en onderin de ruit rustig op één regel een laadpaal-icoon met "XX laadpunten". Rechtsonder een afgesneden beeldmerk.
   * Onderlichten van het paneel, subtiele wayfinding: bij het stoplicht slaan de meeste automobilisten links af richting de Heuvel en staan
     daar in het weekend in de file; deze garage is rechts. Ruit 5: "Geen zin in wachten?". Ruit 6: kruispunt-pictogram
     met een dunne pijl links (Heuvel) en een dikke pijl rechts (DLL). Q-Park wordt bewust niet bij naam genoemd.
   * Links, voor voetgangers: logo met kop "Jouw avondje uit start hier!" (ruit 2), "4 min lopen naar het centrum" (ruit 3),
     "Reserveer online op parkingyou.nl" (ruit 4), en daaronder drie grote ParkingYou-poppetjes (ongeveer 1,2 m) die richting de inrit lopen.
   * Koppen 9 tot 15 cm korps. Bewust rustig gehouden: geen herhaling tussen boven- en onderlicht, per ruit één boodschap met hooguit één regel uitleg.

5. **Billboard (extra variant).** De middelste twee ruiten (4 en 5, aan weerszijden van het middenkozijn) zijn samen één teal billboard van
   boven tot onder: logo en kop "Jouw avondje uit start hier!" (ruit 4), de prijs in het beeldmerk met dagkaart en online-prijs (ruit 5), en een
   groot afgesneden beeldmerk over het middenkozijn in de onderlichten. De zes ruiten eromheen zijn bewegwijzering en info op één raster
   (icoon, kop 9 cm korps, korte regel): P (ruit 1), routepijl "Kanaalstraat, inrit, bij het stoplicht rechts" (ruit 2), P-garagesymbool
   "Parking DLL, overdekt, 284 plaatsen" (ruit 3), maan "Avond & weekend, ma–vr vanaf 17.00, za–zo hele dag" (ruit 6), EV "XX laadpunten" (ruit 7),
   loopfiguur "4 min centrum" (ruit 8). Een teal strook van 9 cm langs de onderrand loopt door alle ruiten en het billboard.

Ontwerpcheck (design-critique): de prijs trekt in alle drie als eerste de aandacht, teal op matglas heeft ruim voldoende contrast (ongeveer 9:1).
Aandachtspunt: in variant 1 en 3 is de route alleen een regel in het feitenblok (4,9 cm korps); voor automobilisten is de grote pijl van variant 2
duidelijker. Die kan in 1 en 3 worden toegevoegd.

## Kleur

* Teal `#004656`: de kleur die DLL zelf aanleverde ("Teal Light", PMS 3025 C, CMYK 86/19/0/66, dichtstbijzijnde RAL 5020 Ocean Blue).
* Variant 1 heeft daarnaast een tint van dezelfde teal op 11 procent (raster) voor het watermerk.
* Matglasfolie: materiaal, geen inkt. In het bestand vlak `#DCDDDF` als aanduiding.
* Logo eenkleurig teal. In de officiële kleuren kan ook, dan vraagt het logo wit en PY-Blauw/Aqua als extra inkt.

## Bronnen

Feiten van parkingyou.nl, locatiepagina Parking DLL (Garage), id=5, gelezen op 30-11-2026: inrit Kanaalstraat 2,
284 plaatsen, doorrijhoogte 2,05 m, € 1,50 per 30 min, dagtarief € 15 / € 14 met reservering / € 12 vroegboekkorting,
pin/contant/creditcard, ma–vr toegang 17.00–06.00; parkeerdek (id=101): 125 plaatsen, doorrijhoogte 2,50 m, zelfde inrit, tarief en tijden (kantooruren voor medewerkers), 4 min lopen naar het centrum,
"laadpunten aanwezig". Route: Google Maps (Vestdijk eenrichting richting noorden, stoplicht bij Ten Hagestraat/Kanaalstraat).

## TE BEVESTIGEN voor druk

1. **Aantal laadpunten**: staat nergens online, in het bestand staat `XX` (`VARS["laadpunten"]`).
2. **Weekend**: de website zegt alleen "niet toegankelijk tijdens kantooruren". `za–zo hele dag` is afgeleid, graag bevestigen.
3. **Maatvoering**: de eenheden zijn gelezen als centimeters (ruit ca. 61 x 139 cm boven, 61 x 51 cm onder). Opmeten op locatie;
   het ontwerp schaalt mee, maar bij een kleinere schaal worden de feitenregels (4,7 tot 4,9 cm korps) te klein.
4. **Richting**: wie voor het raam staat, heeft het kruispunt met de Kanaalstraat aan de linkerkant (noorden). De pijl is daarom
   bewust een verkeersbordpijl (rechtdoor, dan rechtsaf, zoals de automobilist rijdt) en geen horizontale pijl op het raam.
5. **Kleur teal**: proefdruk op de gekozen matglasfolie; PMS 3025 C op transparant/matglas oogt lichter dan op wit.
