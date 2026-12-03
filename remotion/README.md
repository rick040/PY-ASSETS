# Remotion: stories and location spots

Three general ParkingYou social media stories (1080x1920, 30 fps, 8 s) built with [Remotion](https://www.remotion.dev) from this library.
Brand colours and the verloop come from `../tokens.json`; logos, figures and shapes come from `../svg/atom/`; type is Ubuntu from `../fonts/`.
`npm run sync-assets` copies `svg/` and `fonts/` into `public/` (generated, not committed), so the library stays the single source of truth.

| Composition | Story | Copy taken from | Atoms used |
|---|---|---|---|
| `Story1-App` | Makkelijk parkeren vanuit je broekzak, scanning phone, CTA | `py-app-poster-app-a2` | logo-horizontal-white, illustration-phone-qr |
| `Story2-Shoppen` | Jouw dagje shoppen start hier!, walking then cheering shopper in a verloop bubble (white figure) | `py-app-poster-partner-a4` | logo-horizontal-color, logo-beeldmerk-watermark, shape-bubble-gradient, figure-bags-walk, figure-bags-cheer |
| `Story3-Tagline` | Voordelig parkeren zonder gedoe?, circle wipe to the logo and tagline | `py-app-brand-background-tagline`, `py-app-panel-campagne-hofplein` | logo-stacked-white |

The top 250 px and bottom 340 px are kept free of key content (Instagram and TikTok UI). Rendered files are in `out/`.

## Use

```bash
cd remotion
npm install
npm run studio     # live preview
npm run render     # all three to out/*.mp4
node scripts/render-all.mjs Story2-Shoppen   # one story
```

`render-all.mjs` uses a pre-installed Chromium in `/opt/pw-browsers` if present, or set `BROWSER_EXECUTABLE`.

## Notes

* This is a test: the copy is reused from the print files, no new claims or prices.
* The phone and QR in story 1 is the library illustration, not a working QR code.
* The verloop is the measured three-stop gradient from `tokens.json` (not defined in handbook 1.3).
* Orange (PY-Oranje) is deliberately not used in the stories: accents are PY-Aqua, white and PY-Blauw.

## Location spots (LocatieSpot)

`src/LocatieSpot.tsx` rebuilds the Jitter animation "Plantage" (1920x1080, 60 fps, 395 frames, 6.6 s) as a template, with the Jitter keyframe times and easings:
hook screen, blue panel zooms out to the left, title, four check rows, logo, price bubble, check circles close at the end.
`src/locaties.ts` holds one entry per location (hook, four facts, price, photo, source and open check). Every location becomes a composition `Spot-<slug>`.

```bash
node scripts/render-locaties.mjs              # all locations to out/locaties/<slug>.mp4
node scripts/render-locaties.mjs plantage     # one or more slugs
node scripts/render-locaties.mjs --reels      # 9:16 reels to out/reels/<slug>.mp4
node scripts/stills.mjs /tmp/stills all 0 330 # stills for checking
```

* Data from the public location pages on parkingyou.nl (25-11-2026). Hourly prices are worked out from the published rate (for example €1,25 per 20 min = €3,75 per uur); "vanaf" only for the lowest of several rates.
* Only locations with a public visitor rate are in (34). Left out: B2 Amsterdam (subscription only) and the 14 locations without a rate on the site (Eindhoven The Beech, Mauritsstraat, BD7, Cornelis Paradise, City Tower, Lichttoren, Hoog Bergen, Hoog Stratum, Paradijslaan; Utrecht Vliegend Hert; Tilburg Pakhuis; Dordrecht De Holland).
* Photos: the location photo from the site, cropped to the right panel (`public/locaties/<id>.jpg`); Plantage uses the aerial from the Jitter file.
* Reels (`Reel-<slug>`, 1080x1920, 60 fps, 8.3 s): same timing, photo on top (760 px), blue panel below, key content inside the safe zones (top 250 px, bottom 330 px), and an end card with the stacked logo and parkingyou.nl from frame 372. Photos in `public/locaties/staand/`.
* Title: one size (88 px) for every location. When the name does not fit next to "Parking", "Parking" stays on line 1 and the name goes to line 2 (and wraps at a space to line 3 if needed; the check rows then move down a little).
* Colours from `tokens.json` (PY-Blauw background, PY-Aqua check circles); the Jitter file used slightly different values. Logo is the library beeldmerk plus wordmark.
* Entries with a `check` field have an open point from the Instagram strategy (IG-013, IG-014, IG-024) or data that is not on the site; confirm before posting. Overview: `out/locaties/OVERZICHT.md`.

## Search spots (ZoekSpot)

`src/ZoekSpot.tsx`, after the Jitter work in progress "IOS Stack": a question is typed in a search bar ("Avondje **PSV**?"),
the bar moves up, the matching locations come in as a photo-card carousel (name, price pill, walking-time pill, page dots),
and a CTA closes it. 60 fps, 7 to 15 s depending on the question and the number of cards; the first card is in view within 3 s (YouTube skip at 5 s).
`src/zoekopdrachten.ts` holds the questions; every location is in at least one. Compositions `Zoek-<slug>` (9:16) and `ZoekYT-<slug>` (16:9).

* CTA "Reserveer online, en sta zeker van je plek" only when every location in the question has online booking (`RESERVEERBAAR` in `locaties.ts`, the 15 locations with a "met reservering" rate); otherwise "Bekijk alle locaties".
* "Avondje PSV?" leaves out Philips Stadion and Philips Bedrijfsschool: the site says they are not available during matches and big events.

```bash
node scripts/render-locaties.mjs --zoek               # all, to out/zoek/ and out/zoek-youtube/
node scripts/render-locaties.mjs --zoek avondje-psv   # one question
```

## Chat spots (ChatSpot, "Het appje")

`src/ChatSpot.tsx`: a chat in the house style (plain bubbles, no messenger branding). A question comes in after typing dots
(the hook, from frame 0), the answer is a location card plus a short tip, a reply closes it, then the same end screen as the
search spots (`EindCta` in `ZoekSpot.tsx`). One location per chat, 11.4 s, 9:16 (`Chat-<slug>`) and 16:9 (`ChatYT-<slug>`).
`src/chatgesprekken.ts` holds the chats; every fact in a tip must be on the location page (`bron` field).
Older messages scroll up and fade out before they reach the logo.

```bash
node scripts/render-locaties.mjs --chat               # to out/chat/ and out/chat-youtube/
```

## Checklist spots (LijstSpot, "Het lijstje")

`src/LijstSpot.tsx`: a question (from frame 0), a white card with four points that get a tick one by one, then the card
opens to show the location photo, name and a price circle, then the shared end screen (`EindCta`). One location per video,
10.8 s, 9:16 (`Lijst-<slug>`, photo above the list) and 16:9 (`LijstYT-<slug>`, photo left of the list).
`src/lijstjes.ts` holds the question and the four points per location (text between [ ] is bold); every point must be on
the location page (`bron` field). Each point fits on one line at both sizes.

```bash
node scripts/render-locaties.mjs --lijst              # to out/lijstje/ and out/lijstje-youtube/
```

## Signpost spots (BordSpot, "Het bordje")

`src/BordSpot.tsx`: a question (from frame 0), then a street sign builds up on two posts: the parking on an aqua plank
(with a price circle), four nearby places on white planks with an arrow and the walking time, each plank flipping down
in turn, then the shared end screen (`EindCta`). One location per video, 10.7 s, 9:16 (`Bord-<slug>`) and 16:9 (`BordYT-<slug>`).
`src/borden.ts` holds three or four places per location (32 locations; Lentse plas and Pathé Ede are left out because only the cinema itself is within about 20 minutes' walk). Where the location page gives a walking time, that time is used. Walking times are foot routes from the parking address via OpenStreetMap
(routing.openstreetmap.de), rounded to whole minutes; the arrow is the compass direction (up = north, 8 directions), not the route.
Partner names as text only.

```bash
node scripts/render-locaties.mjs --bord               # to out/bordje/ and out/bordje-youtube/
```

## Map spots (KaartSpot, "Het kaartje")

`src/KaartSpot.tsx`: a question about a well-known place ("Naar het Muziekgebouw?"), a drawn map with an aqua pin on the
place, our nearest parkings drop in around it with a dotted line, name and walking time, then a row per parking with its
price (nearest marked) and the shared end screen. 10.6 s, 9:16 (`Kaart-<slug>`) and 16:9 (`KaartYT-<slug>`).
`src/kaartjes.ts` holds the places. Only places where none of our parkings is right next door. Walking times and the drawn
routes are foot routes via OpenStreetMap; the parkings sit at their real offset from the place (north up, same scale both ways).
The map is real: `scripts/kaartdata.py` fetches the routes (routing.openstreetmap.de) and the streets, water, parks, buildings
and railways around the place (Overpass), draws them in the house colours as SVG, and `scripts/raster-svg.cjs` turns that into
`public/kaarten/<slug>.jpg`. Map data © OpenStreetMap contributors (ODbL), credited on the map. The parking cards follow the
search-spot cards (photo, "Parking" + name, aqua price pill, white walking-time pill).

```bash
node scripts/render-locaties.mjs --kaart              # to out/kaartje/ and out/kaartje-youtube/
```

## Amsterdam Light campaign (Instagram ads, 9:16)

`src/AmsterdamLight.tsx`: six concepts for Parking Plantage during the light festival, 60 fps, 1080x1920, 8 to 11 s,
all with the shared end screen ("Reserveer online"). Shared kit: canal houses whose windows switch on, water with
reflections and ripples, light-art arches and rings, strings of bulbs, neon lines made of stacked strokes (no blur).

| Composition | Concept |
|---|---|
| `Light-1-lichten-aan` | A clock ticks to 16:30, the canal houses light up window by window, "Je plek staat al klaar." Usable every day. |
| `Light-2-een-lichtlijn` | One neon line from the barrier, out of the garage, along the water, ending as the logo mark; loops seamlessly (frame 480 = frame 0). Awareness. |
| `Light-3-kies-je-rondje` | Split screen: a car circles past full car parks while a stress meter rises, someone walks along lit canals. "Rondje zoeken of rondje kijken?" |
| `Light-4-light-night-<datum>` | Three dated versions (26 nov, 12 dec, 19 dec) with a countdown to that evening; run only in the days before. |
| `Light-5-reserveren-3-tikken` | A phone shows the booking: pick a date, spot confirmed, the ticket glows. |
| `Light-6-dagje-artis-avondje-licht` | Families: animals by day, the screen turns to light art at dusk. "Eén keer parkeren, de hele dag Amsterdam." |

```bash
node scripts/render-locaties.mjs --light              # to out/amsterdam-light/
```

* The phone in concept 5 is an illustration of the booking steps, not a screenshot of the real booking site.
* Partner names (Artis) as text only, no logos. The festival name itself is not used.

## Early-booking spots (VroegSpot, "Vroeg boeken loont")

`src/VroegSpot.tsx`: a question, three parking tickets with the day rates of the location (without booking, with booking,
booked early) drop in, the first two are struck through and the early one wins with the saving, then the shared end screen.
10.2 s, 9:16 (`Vroeg-<slug>`) and 16:9 (`VroegYT-<slug>`). `src/vroegboeken.ts` holds the rates of the 10 locations whose
page lists all three (DLL garage and deck are left out: closed on weekdays during office hours).

```bash
node scripts/render-locaties.mjs --vroeg              # to out/vroegboeken/ and out/vroegboeken-youtube/
```

## ParkingPass spots (StripSpot, "De strippenkaart")

`src/StripSpot.tsx`: a question ("Vaak in Rotterdam?"), a ParkingPass with 25 strips that get punched one by one while a
day counter runs, then the price per day of the 25-strip pass next to a loose day ticket (struck through) and the total
saving over 25 days; end screen "Bestel je ParkingPass". 10.4 s, 9:16 (`Strip-<slug>`) and 16:9 (`StripYT-<slug>`).
`src/strippenkaarten.ts` holds the 11 locations with a 10- and 25-strip pass (one strip is one day, as the pages say).
DLL garage and deck are left out (closed on weekdays during office hours).

```bash
node scripts/render-locaties.mjs --strip              # to out/strippenkaart/ and out/strippenkaart-youtube/
```

## Entrance-route spots (RijSpot, "Zo rijd je erin")

`src/RijSpot.tsx`: a question ("Waar is de inrit van het TD-gebouw?"), a real map (OpenStreetMap data in the house colours)
with the last stretch by car to the entrance. A car drives it, the route fills in behind it, each step (street, turn, entrance)
appears on the map and as a row under it, then the P at the entrance and the shared end screen. 10.6 s, 9:16 (`Rij-<slug>`)
and 16:9 (`RijYT-<slug>`). `src/rijroutes.ts` holds the routes; `scripts/rijdata.py` builds the route (OSRM car profile) and
the map. The stretch shown is the part that routes from several directions share, so it is right for most drivers.

```bash
node scripts/render-locaties.mjs --rij                # to out/rijroute/ and out/rijroute-youtube/
```

## Park-and-ride spots (OverstapSpot, "Parkeer en stap over")

`src/OverstapSpot.tsx`: a question ("Met de trein naar Den Haag?"), then a line map like a metro map: a car pulls into the
parking stop (with the price pill), a walker follows the line to the station with the walking time, a train pulls in and a
departure board fills with the places the location page names; the train leaves and the shared end screen follows.
10.7 s, 9:16 (vertical line, `Overstap-<slug>`) and 16:9 (horizontal line, `OverstapYT-<slug>`). `src/overstappen.ts` holds
the data; every fact (walking time, station, destinations, price, conditions such as a P+R rate) comes from the location page.

```bash
node scripts/render-locaties.mjs --overstap           # to out/overstap/ and out/overstap-youtube/
```

## Search-or-walk spots (RondjeSpot, "Rondje zoeken per locatie")

`src/RondjeSpot.tsx`: the split screen from the Amsterdam Light campaign in bulk form. On the left a car circles past full car
parks while a stress meter rises; on the right a walker goes from our parking to a well-known place over the real walking
route on the real map from Het kaartje. Then "Rondje zoeken of rondje lopen?", the answer with the walking time, and the
shared end screen. 11.2 s, 9:16 (`Rondje-<slug>`) and 16:9 (`RondjeYT-<slug>`). `src/rondjes.ts` names the kaartje (place,
map, route, nearest parking all come from `kaartjes.ts`), so every kaartje can become a rondje with one line.

```bash
node scripts/render-locaties.mjs --rondje             # to out/rondje/ and out/rondje-youtube/
```

## FAQ spots (VraagSpot, "Vraag het maar")

`src/VraagSpot.tsx`: the "Veelgestelde vragen" block of the location page as an accordion. Three questions are visible from
the first frame; one by one a tap opens a question, the fact folds out big in aqua with the rest of the answer under it, and
the previous one closes. Location name and photo stay in view, then the shared end screen. 15.5 s, 9:16 (`Vraag-<slug>`) and
16:9 (`VraagYT-<slug>`). `src/vragen.ts` holds three questions per location, taken from the page (27 pages have a FAQ).

```bash
node scripts/render-locaties.mjs --vraag              # to out/vraag/ and out/vraag-youtube/
```

## Rain spots (DroogSpot, "Droog naar binnen")

`src/DroogSpot.tsx`: full-screen rain with the hook "Regent het?", then the camera pulls back and the rain turns out to be
seen through the entrance of a garage. A car (the `picto-car` path, inlined in `src/autoPad.ts`) comes in out of the rain with
its wipers going; inside they stop, "Droog naar binnen." Then three facts from the location page and the shared end screen.
14.5 s, 9:16 (`Droog-<slug>`) and 16:9 (`DroogYT-<slug>`). Meant to run with a rain trigger. `src/droog.ts` holds the 21
covered garages ("Overdekte garage" on the page) with three facts each; Heerhugowaard P1 is left out (mostly an open lot).

```bash
node scripts/render-locaties.mjs --droog              # to out/droog/ and out/droog-youtube/
```

## EV-charging spots (LaadSpot, "Stekker erin")

`src/LaadSpot.tsx`: an almost empty battery blinks ("Elektrisch rijden?"), a car drives up to a charging post, the cable is
drawn and clicks in, energy runs along it and the battery fills while the text says "Je auto laadt, terwijl jij in Artis
bent." Then three facts (shared `src/Feiten.tsx`, also used by DroogSpot) and the end screen. 16.7 s, 9:16 (`Laad-<slug>`)
and 16:9 (`LaadYT-<slug>`). `src/laden.ts` holds the 19 locations with "Elektrisch laden" on the page. The pages give no
number of charging points or price per kWh, so the video shows neither (no percentages or charging times either).

```bash
node scripts/render-locaties.mjs --laad               # to out/laden/ and out/laden-youtube/
```

## Day/evening rate spots (KlokSpot, "De klok rond")

`src/KlokSpot.tsx`: an analogue clock runs from three hours before the evening rate starts to two hours after. The sky goes
from day to night, the sun sinks, the moon comes up, and at the exact hour the price card flips from the day rate to the
evening rate. Then three facts (`src/Feiten.tsx`, with sun and moon pictograms) and the end screen. 14.5 s, 9:16
(`Klok-<slug>`) and 16:9 (`KlokYT-<slug>`). `src/klokken.ts` holds the 7 locations whose page gives a cheaper evening or
night rate; DLL Garage and DLL Parkeerdek are left out (only open in the evening, so no day rate to compare).

```bash
node scripts/render-locaties.mjs --klok               # to out/klok/ and out/klok-youtube/
```

## Space-counter spots (PlekSpot, "De plekkenteller")

`src/PlekSpot.tsx`: "Hoeveel plekken heeft Parking X?" The bays of a car park seen from above light up one by one (an aqua
tile with a P: free spaces, never a full car park) while a counter rolls up to the number of spaces; it settles in aqua
with a pop, plus a line like "Onze grootste garage" only where the page says so. Then three facts and the end screen.
14.8 s, 9:16 (`Plek-<slug>`) and 16:9 (`PlekYT-<slug>`). `src/plekken.ts` holds the 20 locations with 300 or more spaces.

```bash
node scripts/render-locaties.mjs --plek               # to out/plekken/ and out/plekken-youtube/
```

## Number-plate barrier spots (SlagboomSpot, "Slagboom gaat vanzelf open")

`src/SlagboomSpot.tsx`: seen from inside the entrance, a car comes up to the barrier, a camera scans the (made-up) number
plate, "Kenteken herkend" ticks in, the barrier swings up and the car drives in past the viewer. Then the three steps as
numbered cards and the end screen. 14.5 s, 9:16 (`Slagboom-<slug>`) and 16:9 (`SlagboomYT-<slug>`). `src/slagbomen.ts`
holds the 15 locations whose page says the plate is recognised: 12 bookable ones ("Reserveer online, je kenteken is je
ticket") and 3 where you drive straight in (B. Amsterdam, P1 Carlton WTC, P2 Mandela WTC).

```bash
node scripts/render-locaties.mjs --slagboom           # to out/slagboom/ and out/slagboom-youtube/
```

## December shopping spots (MomentSpot, "Het momentje")

`src/MomentSpot.tsx`: light snow, a December calendar whose days light up towards the holidays (24-26 get a star), then a
card where a figure with shopping bags walks from the P to a shop front with the walking time ("2 min. naar het
Stadshart"). Then three facts and the end screen. 15 s, 9:16 (`Moment-<slug>`) and 16:9 (`MomentYT-<slug>`).
`src/momentjes.ts` holds the 12 locations whose page names the shops close by. No shopping-Sunday dates or holiday
opening hours: they are not on the pages.

```bash
node scripts/render-locaties.mjs --moment             # to out/momentje/ and out/momentje-youtube/
```

## Subscription spots (MaandSpot, "De maandrekening")

`src/MaandSpot.tsx`: "Elke werkdag hier?" A month calendar (31 days starting on a Saturday, so 21 working days) fills its
working days with a day ticket each while the total runs up; the subscription card slides in, the total is struck through
and a badge says how much it saves per month. Then three facts and an end screen "Vraag een abonnement aan". 15.8 s, 9:16
(`Maand-<slug>`) and 16:9 (`MaandYT-<slug>`). `src/maandrekeningen.ts` holds the 23 locations where the subscription
(Office/kantoor, else 24/7) is cheaper than 21 regular day rates.

```bash
node scripts/render-locaties.mjs --maand              # to out/maandrekening/ and out/maandrekening-youtube/
```

## ParkingPass sums (PassSpot, "De passrekening")

`src/PassSpot.tsx`: "10 (or 25) dagen hier parkeren?" A card with 10 or 25 day slots fills with a loose day ticket each
while the total runs up; the ParkingPass card (10 or 25 strips, one strip = one day, with the price per day) slides in,
the total is struck through and a badge says how much it saves over those days. Then three facts and the end screen
"Bestel je ParkingPass". Same timing as MaandSpot. 9:16 (`Pass-<slug>-10|25`) and 16:9 (`PassYT-<slug>-10|25`). Prices
come from `src/strippenkaarten.ts`; a 10-strip version is only made where 10 strips beat 10 day tickets (not Evoluon).

```bash
node scripts/render-locaties.mjs --pass               # to out/passrekening/ and out/passrekening-youtube/
node scripts/render-locaties.mjs --pass plantage-10   # one version
```

## No-stairs spots (TrapSpot, "Zonder trappen")

`src/TrapSpot.tsx`: "Slecht ter been?" A cross-section of the garage in one SVG: the car on the parking level, a
crossed-out stairs badge, and a figure (wheelchair pictogram where the page lists wheelchair access, otherwise the walking
figure) that goes into the lift, rides up one floor and leaves through a doorway. Then three facts and the shared end
screen. 14.2 s, 9:16 (`Trap-<slug>`) and 16:9 (`TrapYT-<slug>`). `src/trappen.ts` holds the 17 locations whose page
mentions a lift; pictogram paths are inlined in `src/pictoPaden.ts`.

```bash
node scripts/render-locaties.mjs --trap               # to out/zonder-trappen/ and out/zonder-trappen-youtube/
```

## Camera-supervision spots (VeiligSpot, "Veilig geparkeerd")

`src/VeiligSpot.tsx`: "Met een gerust hart parkeren? Ook als het donker is." A night scene in one SVG (stars, moon, the
garage front, two parked cars under a street lamp) with a camera on a pole that sweeps its view cone across the cars; the
round camera sign (inlined from `py-atom-sign-camera.svg`) pops on the pole and an opening-hours card comes in. Then three
facts and the shared end screen. 14.2 s, 9:16 (`Veilig-<slug>`) and 16:9 (`VeiligYT-<slug>`). `src/veilig.ts` holds the
12 locations with "Cameratoezicht" and their opening hours as the page states them.

```bash
node scripts/render-locaties.mjs --veilig             # to out/veilig/ and out/veilig-youtube/
```

## Price quiz spots (PrijsSpot, "Raad de prijs")

`src/PrijsSpot.tsx`: a quiz for Instagram. "Wat kost een dag parkeren <waar>?" Three answers (A, B, C) slide in, a timer
bar runs out ("Wat denk jij? 3, 2, 1"), then the right answer turns aqua with a check and the page's label and the wrong
ones are struck through (solid muted colour, no opacity, to avoid Chrome banding). Then three facts and the shared end
screen. 14.2 s, 9:16 (`Prijs-<slug>`) and 16:9 (`PrijsYT-<slug>`). `src/prijsvragen.ts` holds 31 locations; the right
answer is the page price (with booking where the page has one), the two wrong answers are made up and always higher.
Left out: DLL garage and deck (closed on weekdays during office hours) and Houthavenkade (no day rate).

```bash
node scripts/render-locaties.mjs --prijs              # to out/raad-de-prijs/ and out/raad-de-prijs-youtube/
```

## Weather spots (WeerSpot, "Het weerbericht")

`src/WeerSpot.tsx`: frost and heat versions next to "Droog naar binnen" (rain), for the same 21 covered garages
(`src/droog.ts`). Two panels, "Buiten" and "In de garage", each one SVG. Vorst ("Vriest het vannacht?"): outside the
windscreen is frozen and a scraper slowly clears it while snow falls; in the garage the windscreen is clear. Hitte ("Wordt
het warm vandaag?"): outside the sun burns, heat shimmers above the car and a thermometer climbs; in the garage the car
stands in the shade. Then "Geen ruiten krabben" / "Je auto uit de zon", three facts and the shared end screen. 14.2 s,
9:16 (`Weer-<slug>-vorst|hitte`) and 16:9 (`WeerYT-<slug>-vorst|hitte`). Meant to run with a weather trigger.

```bash
node scripts/render-locaties.mjs --weer                     # to out/weerbericht/ and out/weerbericht-youtube/
node scripts/render-locaties.mjs --weer hofplein-vorst      # one version
```

## Booking spots (ReserveerSpot, "Reserveren in 3 tikken")

`src/ReserveerSpot.tsx`: the phone from the Light video "Reserveren in 3 tikken", now per bookable location. Tap 1: a date
in a calendar without a month name (so it does not date). Tap 2: the price card with the rate without booking struck
through and the rate with booking, then "Reserveer". Tap 3: "Plek bevestigd" and the reservation card ("Je kenteken is je
ticket" only where the page says you drive in on your plate). Screens switch with opacity only. Then three facts and the
end screen. 14 s, 9:16 (`Res-<slug>`) and 16:9 (`ResYT-<slug>`). `src/reserveringen.ts` holds the 13 bookable locations
(DLL garage and deck left out: closed on weekdays during office hours).

```bash
node scripts/render-locaties.mjs --res                # to out/reserveren/ and out/reserveren-youtube/
```

## Cinema spots (FilmSpot, "Filmavond")

`src/FilmSpot.tsx`: "Filmavond? Parkeer naast Pathé ...". A cinema hall in one SVG (screen, curtains, projector beam,
rows of seats, a popcorn bucket with popping kernels). The screen runs a film-leader countdown 3-2-1, flashes and shows
the parking rate for Pathé visitors ("kaart afwaarderen bij de balie" where the page says so). Then "€X voor je film",
three facts and the shared end screen. 14.2 s, 9:16 (`Film-<slug>`) and 16:9 (`FilmYT-<slug>`). `src/filmavonden.ts`
holds the 4 locations with a Pathé rate (Ypenburg, Schiedam, Lentse plas, Pathé Ede). Pathé as text only.

```bash
node scripts/render-locaties.mjs --film               # to out/filmavond/ and out/filmavond-youtube/
```

## Subscription chooser (AboSpot, "Welk abonnement past bij jou?")

`src/AboSpot.tsx`: one card per subscription type on the page, written as a person ("Je werkt hier in de buurt", "Je
woont hier in de buurt", "Je komt 's avonds en in het weekend") with a simple icon. The cards light up aqua one by one and
show the type's name and monthly price; "Maandelijks opzegbaar" only where the page says so for every type shown. Then
three facts and the end screen "Vraag een abonnement aan". 14.5 s, 9:16 (`Abo-<slug>`) and 16:9 (`AboYT-<slug>`).
`src/abonnementen.ts` holds 16 locations with two or more types (Evoluon left out: "Next Nature" is not explained).

```bash
node scripts/render-locaties.mjs --abo                # to out/welk-abonnement/ and out/welk-abonnement-youtube/
```

## Payment spots (BetaalSpot, "Zo betaal je")

`src/BetaalSpot.tsx`: a pay terminal in one SVG. A debit card taps the reader, then a credit card, then either a coin and
a banknote go into their slots (cash) or a phone with the EasyPark app shows "Betaald" (app). Each payment ticks a chip.
Hook "Liever contant betalen?" or "Betalen met een app?". Then three facts and the shared end screen. 14.3 s, 9:16
(`Betaal-<slug>`) and 16:9 (`BetaalYT-<slug>`). `src/betalen.ts` holds the 8 locations whose page lists cash (4) or
EasyPark (4) besides PIN and creditcard. EasyPark as text only.

```bash
node scripts/render-locaties.mjs --betaal             # to out/zo-betaal-je/ and out/zo-betaal-je-youtube/
```

## Cruquius €9 campaign (CruqSpot)

From 1 December 2026 Parking Cruquius has a maximum day rate of €9 with booking (source: Rick, 30-11-2026; not yet on the
location page when this was made). Four spots, each 9:16 (`Cruq-<name>`) and 16:9 (`CruqYT-<name>`):
`prijsklapper` (price card: "Zonder reservering €25" struck through, "€9" drops in, badge "Nieuw vanaf 1 december"),
`de-klok-tikt-door` (clock 09:00 to 21:00 while the price stays €9), `raad-de-prijs` (PrijsSpot with `CRUQ_QUIZ`) and
`reserveren-in-3-tikken` (ReserveerSpot with `CRUQ_RES`). All in `src/CruqSpot.tsx`.

```bash
node scripts/render-locaties.mjs --cruq               # to out/cruquius-9-euro/ and out/cruquius-9-euro-youtube/
```

## 4:5 feed versions for Meta (`out/meta-4x5/`)

`scripts/render-4x5.sh` makes 1080x1350 (4:5) versions of the 17 Meta ads (Steden, Maashaven, Cruquius) from the
rendered 9:16 files, named after the ad (`RTM_02_Lijstje_Hofplein_4x5.mp4`, ...; MH_07 and MH_08 share
`MH_07-08_ReserverenLoont_4x5.mp4`). The mapping ad name to source file is in the script.

* Flat-blue templates: the band y=190 to 1710 (all key content, inside the 9:16 safe zones) is scaled to 960x1350 and
  centred on the frame's own corner colour, so fades and the background stay seamless.
* Amsterdam Light (full-bleed illustration): plain centre crop to 1080x1350.
* H.264, 60 fps, CRF 18, no audio (the sources have none).

```bash
bash scripts/render-4x5.sh
```
