# Kwartaalpresentaties marketing per reserveerlocatie

Eén PowerPoint per reserveerlocatie (15 stuks) voor de opdrachtgevers: resultaten, stijgingen en uitingen in 7 tot 8 dia's.
Opvolger van de Q3-presentatie van Parking Plantage, in de ParkingYou-huisstijl (handboek 1.3).

## Opbouw van een deck

1. Titel: locatie, stad, kwartaal, drie kenmerken, locatiefoto
2. In één oogopslag: reserveringen, omzet, advertentieweergaven en klikken, elk met stijging of daling, plus "Wat valt op"
3. Reserveringen per maand (vorig kwartaal licht, dit kwartaal donker) en waar wordt geboekt (eigen site, Parkbee, Mobian, ...)
4. Van advertentie naar reservering: trechter en Meta naast Google (budget, weergaven, klikken, reserveringen, kosten per reservering)
5. Uitingen online: de locatiespot in telefoonbeeld en de campagnes van het kwartaal
6. Zichtbaar op locatie (alleen als er uitingen op locatie zijn ingevuld)
7. Vervolgacties: lopend en gepland
8. Afsluiting

Ontbreekt een cijfer, dan staat er "n.b." en een oranje label "CONCEPT · cijfers aanvullen" op elke dia.
`out/<kwartaal>/ONTBREEKT.md` zegt per locatie wat er nog mist. Een deck zonder label is klaar voor de opdrachtgever.

## Werkwijze per kwartaal

```bash
cd rapportages/kwartaal
npm install                               # eenmalig
python3 -I kwartaal.py invoer Q4-2026     # maakt invoer/Q4-2026/invoer.xlsx (bestaat al voor Q4 2026)
```

1. **Aeroparker**: exporteer het rapport "AI Full" over het vorige kwartaal, dit kwartaal en hetzelfde kwartaal vorig jaar
   (voor Q4 2026: 1 oktober 2025 tot en met 31 december 2026) en zet het xlsx- of csv-bestand in `invoer/Q4-2026/aeroparker/`.
   Meerdere bestanden mogen; dubbele reserveringen tellen één keer. Deze map staat in `.gitignore` (de exports bevatten
   namen, e-mailadressen en kentekens).
2. **Meta en Google**: vul in `invoer.xlsx`, tabblad Advertenties, per locatie en kwartaal uitgaven, impressies, bereik,
   klikken en conversies in (Meta Ads Manager per advertentieset, Google Ads per campagne). Locaties die in Meta een
   advertentieset delen (Cruquius en Zeeburgerkade, DLL Garage en parkeerdek, Philips Stadion en Bedrijfsschool) apart invullen.
3. **Uitingen, Acties, Teksten**: controleer de voorgevulde rijen (kolom opmerking), vul resultaten in, en optioneel de naam
   van de opdrachtgever en een eigen hoogtepunt (komt als eerste punt bij "Wat valt op").
4. Bouwen:

```bash
python3 -I kwartaal.py data Q4-2026       # leest de invoer, schrijft data/Q4-2026.json
node bouw_decks.js Q4-2026                # alle 15 decks in out/Q4-2026/
node bouw_decks.js Q4-2026 plantage       # of één locatie
```

Om het ontwerp met cijfers te zien: `python3 -I kwartaal.py data Q4-2026 --voorbeeld` en
`node bouw_decks.js Q4-2026-voorbeeld plantage` (verzonnen cijfers, elk dia gemarkeerd met VOORBEELDCIJFERS).

## Rekenregels

* Reserveringen en omzet komen uit Aeroparker: kolom "Totale prijs", status Firm en Amended, geteld op reserveringsdatum.
* Locatie uit "Parkeerlocatie", anders de productcode (Lancaster telt bij Plantage). Koppeling in `bouw_assets.js`.
* Loopt het kwartaal nog, dan staat er "t/m <datum>" en wordt vergeleken met even veel dagen van het vorige kwartaal en vorig jaar.
* Kanalen uit "AffiliateCompany" (ParkingYou = eigen website). Staan er UTM-waarden in de export, dan telt het script ook
  reserveringen per bron.
* Reserveringen uit advertenties zijn de conversies volgens Meta en Google.

## Bestanden

| Pad | Wat |
|---|---|
| `bouw_assets.js` | Maakt `locaties.json` (uit `remotion/src/locaties.ts` en het Meta-campagneplan), logo's en per locatie de coverfoto en twee reelbeelden in telefoonkader |
| `kwartaal.py` | Invoerbestand maken en kwartaalcijfers berekenen |
| `bouw_decks.js` | De presentaties (pptxgenjs, met eigen thema en layouts, zodat kleuren en lettertype in PowerPoint aan te passen zijn) |
| `invoer/<kwartaal>/invoer.xlsx` | Handmatige invoer |
| `data/<kwartaal>.json` | Berekende cijfers |
| `out/<kwartaal>/` | De decks en `ONTBREEKT.md` (niet in git) |

Assets opnieuw maken (na nieuwe locatiefoto's of reels): `node bouw_assets.js` (vraagt ffmpeg).
