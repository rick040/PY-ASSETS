# Kerst 2026: statische posts voor voordeligparkeren.nl

Negen kerstposts, elk met een eigen layout, in één huisstijl: het voordeligparkeren-logo, Ubuntu, PY-Blauw en PY-Aqua
en sneeuwvlokjes als terugkerend motief. Post 01 volgt het ontwerp van vorig jaar.
Elke post bestaat in twee formaten: feed 4:5 (1080 x 1350) en story 9:16 (1080 x 1920).

| Nr | Post | Layout | Wat |
|---|---|---|---|
| 01 | Last minute kerstinkopen? | `klassiek` | Logo op wit, foto met aqua verloop, tekst linksonder (zoals vorig jaar) |
| 02 | Kerst bij familie in de stad? | `cirkel` | Wit, foto in een grote cirkel met aqua ring, tekst gecentreerd |
| 03 | Op naar de kerstmarkt? | `fullbleed` | Foto over het hele vlak, wit logo, blauw verloop en een witte knop |
| 04 | Kerstdiner in de stad? | `kaart` | Witte kerstkaart op blauw met sneeuw en een aqua lint |
| 05 | Kerstshow of kerstconcert? | `ticket` | Toegangskaartje op aqua met perforatie |
| 06 | Tweede kerstdag een dagje uit? | `split` | Foto boven, blauw vlak onder, datumbadge 26 dec |
| 07 | Lichtjes kijken in de stad? | `collage` | Drie foto's met een lichtsnoer erover |
| 08 | Schaatsen op de ijsbaan? | `polaroid` | Schuine polaroid op het merkverloop, subkop als onderschrift |
| 09 | Cadeautje ruilen? | `label` | Foto met een groot wit cadeaulabel aan een aqua touwtje |

De layout staat per post in `posts.json` (`layout`) en is te wisselen; de layouts zelf staan in `build.mjs`.

| Map | Wat |
|---|---|
| `renders/feed/` | Feedposts als PNG, nu met een placeholder op de plek van de foto |
| `renders/story/` | Dezelfde posts als story (boven 250 px en onder 340 px vrij voor de Instagram-UI) |
| `renders/overzicht-feed.png`, `overzicht-story.png` | Alle posts naast elkaar |
| `src/` | HTML per post en formaat (open in een browser om te bekijken) |
| `posts.json` | Teksten, fotobeschrijving, focuspunt van de foto en planning per post |
| `captions.md` | Captions, hashtags, alt-teksten en planning |
| `fotos/` | Zet hier de foto's neer |
| `logo/` | Optioneel: het officiële logo |

## Foto's toevoegen

1. Zet de foto in `fotos/` met de naam uit de placeholder, bijvoorbeeld `fotos/01-kerstinkopen.jpg`
   (`.jpeg`, `.png` en `.webp` mogen ook, en `fotos/01.jpg` werkt ook).
   De collage (07) heeft drie foto's: `fotos/07-lichtjes-kijken-1.jpg`, `-2.jpg` en `-3.jpg`.
2. Draai `node build.mjs` (alles) of `node build.mjs 01` (alleen post 01).
3. Valt de uitsnede verkeerd, pas dan `focus` in `posts.json` aan (bijvoorbeeld `"50% 20%"` om hoger uit te snijden).

Bij `klassiek`, `fullbleed` en `label` valt de onderkant van de foto onder de tekst of het label: kies daar foto's met het
onderwerp in de bovenste helft. Bij de andere layouts staat de foto los van de tekst.

## Logo

Het woordmerk is nu gezet in Ubuntu (voordelig in Bold, parkeren.nl in Regular, aqua pijl), naar het logo van vorig jaar.
Zet het officiële logo neer als `logo/voordeligparkeren.svg` (of `.png`), en de witte versie als
`logo/voordeligparkeren-wit.svg` (voor 03, 05 en 08), en render opnieuw; dan worden die gebruikt.

## Teksten wijzigen

Pas `kop` en `sub` aan in `posts.json` (`<br>` is de regelbreuk) en render opnieuw. Het script meldt als een regel
buiten zijn vlak valt.

Vereist Node met Playwright (in deze omgeving al aanwezig) en de Ubuntu-fonts uit `../../fonts/`.
