# Kerst 2026: statische posts voor voordeligparkeren.nl

Negen kerstposts in de stijl van vorig jaar (logo op wit, foto met aqua verloop onderaan, witte kop en subkop in Ubuntu Bold).
Elke post bestaat in twee formaten: feed 4:5 (1080 x 1350) en story 9:16 (1080 x 1920).

| Map | Wat |
|---|---|
| `renders/feed/` | Feedposts als PNG, nu met een placeholder op de plek van de foto |
| `renders/story/` | Dezelfde posts als story (boven 250 px en onder 340 px vrij voor de Instagram-UI) |
| `renders/overzicht-feed.png` | De negen feedposts in een 3 x 3-raster |
| `src/` | HTML per post en formaat (open in een browser om te bekijken) |
| `posts.json` | Teksten, fotobeschrijving, focuspunt van de foto en planning per post |
| `captions.md` | Captions, hashtags, alt-teksten en planning |
| `fotos/` | Zet hier de foto's neer |
| `logo/` | Optioneel: het officiële logo |

## Foto's toevoegen

1. Zet de foto in `fotos/` met de naam uit de placeholder, bijvoorbeeld `fotos/01-kerstinkopen.jpg`
   (`.jpeg`, `.png` en `.webp` mogen ook, en `fotos/01.jpg` werkt ook).
2. Draai `node build.mjs` (alles) of `node build.mjs 01` (alleen post 01).
3. Valt de uitsnede verkeerd, pas dan `focus` in `posts.json` aan (bijvoorbeeld `"50% 20%"` om hoger uit te snijden).

Kies foto's waarin het onderwerp in de bovenste helft staat: de onderste 40 procent valt onder het verloop en de tekst.
De foto loopt in de feed van y 150 tot 1350 (1080 x 1200), in de story van y 400 tot 1920.

## Logo

Het woordmerk is nu gezet in Ubuntu (voordelig in Bold, parkeren.nl in Regular, aqua pijl), naar het logo van vorig jaar.
Zet het officiële logo neer als `logo/voordeligparkeren.svg` (of `.png`) en render opnieuw; dan wordt dat gebruikt.

## Teksten wijzigen

Pas `kop` en `sub` aan in `posts.json` (`<br>` is de regelbreuk) en render opnieuw. Het script meldt als een regel
buiten de marges valt (72 px links en rechts, zodat het profielraster op 3:4 niets afsnijdt).

Vereist Node met Playwright (in deze omgeving al aanwezig) en de Ubuntu-fonts uit `../../fonts/`.
