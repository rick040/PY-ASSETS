// "De plekkenteller": a car park fills up while a counter rolls to the number of spaces. Only locations with 300 or more
// spaces (20): for a small lot the number is no selling point. Numbers from "Parkeerplaatsen" on the location page, or
// from the page text where that field is missing (Heerhugowaard), opened 27-11-2026. `extra` only where the page itself
// says it. Zoetermeer: no "eerste 2 uur gratis" (IG-014 open). Bold parts in [brackets].
import type {Feit} from './Feiten';

export type Plek = {slug: string; aantal: number; extra?: string; feiten: [Feit, Feit, Feit]; bron: string};

const overdekt: Feit = ['plekken', '[Overdekte] garage'];
const open247: Feit = ['klok', '[24/7] open'];
const laad: Feit = ['laden', '[Laadpunten] voor je auto'];
const lift: Feit = ['lift', '[Lift] en rolstoeltoegang'];
const stadshart: Feit = ['loop', '[2 min.] naar het Stadshart'];

export const plekken: Plek[] = [
  {slug: 'plantage', aantal: 483, feiten: [['loop', 'Direct [naast Artis]'], open247, laad], bron: 'Parkeerplaatsen 483, direct naast Artis, 24 uur, laadpunten.'},
  {slug: 'b-amsterdam-b1', aantal: 853, extra: 'Onze grootste locatie in Amsterdam', feiten: [overdekt, open247, ['klok', 'Max. [€15] per dag']], bron: '"853 overdekte plaatsen", "onze grootste locatie in Amsterdam", 24 uur, max. €15 per dag.'},
  {slug: 'hofplein', aantal: 300, feiten: [['loop', '[8 min.] naar het centrum'], overdekt, lift], bron: '300 overdekte plaatsen, 8 min tot centrum, lift, rolstoeltoegang.'},
  {slug: 'europoint', aantal: 1133, extra: 'Onze grootste garage', feiten: [overdekt, ['camera', '[Cameratoezicht]'], ['klok', 'Max. [€15] per dag']], bron: '1.133 plaatsen, "onze grootste garage", overdekt, cameratoezicht, max. €15 per dag.'},
  {slug: 'diergaarde-blijdorp', aantal: 1200, feiten: [['loop', '[2 min.] naar de dierentuin'], open247, laad], bron: 'Parkeerplaatsen 1200, 2 min tot de dierentuin, 24 uur, elektrisch laden.'},
  {slug: 'philips-stadion', aantal: 700, feiten: [['loop', '[9 min.] naar het centrum'], overdekt, ['klok', 'Dagtarief vooraf [€12,50]']], bron: 'Parkeerplaatsen 700, 9 min tot centrum, overdekt, dagtarief met reservering €12,50. Niet tijdens wedstrijden.'},
  {slug: 'evoluon', aantal: 350, feiten: [['loop', '[2 min.] naar de ingang'], open247, ['klok', 'Dagtarief vooraf [€9]']], bron: 'Parkeerplaatsen 350, 2 min tot de ingang, 24 uur, dagtarief met reservering €9.'},
  {slug: 'at-the-park', aantal: 800, feiten: [['loop', '[7 min.] naar het station'], overdekt, ['klok', 'Dagtarief vooraf [€7]']], bron: 'Parkeerplaatsen 800, 7 min tot station, overdekt, dagtarief vroegboekkorting €7.'},
  {slug: 'stationsweg-ypenburg', aantal: 425, feiten: [['loop', 'Direct [naast het station]'], ['klok', 'Open van [07:00] tot [01:00]'], ['klok', 'Filmbezoek: 4 uur [€4,75]']], bron: 'Parkeerplaatsen 425, direct naast station, 07:00-01:00, Pathé-bezoekers 0-4 uur €4,75.'},
  {slug: 'pr-schiedam-centrum', aantal: 759, feiten: [['loop', '[4 min.] naar Schiedam Centraal'], overdekt, lift], bron: '759 plaatsen, 4 min tot Schiedam Centraal, overdekt, lift, rolstoeltoegang.'},
  {slug: 'lentse-plas', aantal: 335, feiten: [['loop', 'Naast [Pathé Nijmegen]'], open247, ['klok', 'Filmbezoek: 4 uur [€3,75]']], bron: 'Parkeerplaatsen 335, naast Pathé, 24/7, Pathé-bezoekers 0-4 uur €3,75.'},
  {slug: 'pathe-ede', aantal: 425, feiten: [['loop', 'Direct [naast Pathé]'], ['klok', 'Filmbezoek: max. 4 uur [€4,50]'], ['klok', 'Max. [€17,50] per dag']], bron: 'Parkeerplaatsen 425, naast Pathé, Pathé-bezoekers max. 4 uur €4,50, max. dagtarief €17,50.'},
  {slug: 'heerhugowaard-p1-zuidtangent', aantal: 794, extra: 'Bij ruim 150 winkels', feiten: [['loop', 'Direct [bij de winkels]'], ['klok', 'Max. [€9] per dag'], laad], bron: '"794 plaatsen bij 150 winkels" (terrein en kelder), max. dagtarief €9, laadpunten.'},
  {slug: 'p2-middenwaard', aantal: 551, feiten: [['loop', 'Direct [bij de winkels]'], open247, ['klok', 'Max. [€9] per dag']], bron: '551 overdekte plaatsen, direct bij winkelcentrum, 24/7, max. dagtarief €9.'},
  {slug: 'p1-belgielaan', aantal: 326, feiten: [stadshart, overdekt, lift], bron: '326 overdekte plaatsen, 2 min tot Stadshart, lift, rolstoeltoegang.'},
  {slug: 'p2-bovenlangs', aantal: 448, feiten: [stadshart, overdekt, ['plekken', 'Let op: [1,95 m] doorrijhoogte']], bron: '448 overdekte plaatsen, 2 min tot Stadshart, doorrijhoogte 1,95 meter.'},
  {slug: 'p4-luxemburglaan', aantal: 453, feiten: [stadshart, overdekt, ['klok', 'In- en uitrijden [24/7]']], bron: '453 overdekte plaatsen, 2 min tot Stadshart, in- en uitrijden 24 uur.'},
  {slug: 'p5-amsterdamstraat', aantal: 439, feiten: [stadshart, overdekt, lift], bron: '439 overdekte plaatsen, 2 min tot Stadshart, lift, rolstoeltoegang.'},
  {slug: 'p8-nederlandlaan', aantal: 659, extra: 'De grootste garage van het Stadshart', feiten: [stadshart, overdekt, ['klok', 'Inrijden tot [22.30 uur]']], bron: '659 overdekte plaatsen, "de grootste garage van Stadshart Zoetermeer", inrijden 07:00-22:30.'},
  {slug: 'p9-duitslandlaan', aantal: 582, feiten: [stadshart, overdekt, ['klok', 'In- en uitrijden [24/7]']], bron: '582 overdekte plaatsen, 2 min tot Stadshart, 24 uur in- en uitrijden.'},
];
