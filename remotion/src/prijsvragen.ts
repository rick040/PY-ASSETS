// "Raad de prijs": a quiz per location, "Wat kost een dag parkeren <waar>?" with three answers; the right one is the price
// on the location page (with booking where the page has it). The two wrong answers are made up, always higher, and only
// shown as wrong. Left out: DLL garage and deck (closed on weekdays during office hours) and Houthavenkade (no day rate).
// Prices from the location pages, opened 27-11-2026. Bold parts in [brackets].
import type {Feit} from './Feiten';

export type Prijsvraag = {
  slug: string;
  /** End of the question: "Wat kost een dag parkeren <waar>?" */
  waar: string;
  prijs: number;
  /** Shown under the right answer, for example "met reservering". */
  label: string;
  /** The two wrong answers (higher). Default: about 1.5x and 2x the price. */
  fout?: [number, number];
  feiten: [Feit, Feit, Feit];
  bron: string;
};

const res = 'met reservering';
const zoetermeer = (slug: string): Prijsvraag => ({
  slug,
  waar: 'bij het Stadshart Zoetermeer',
  prijs: 16,
  label: 'dagtarief',
  feiten: [['klok', 'Dagtarief [€16]'], ['loop', '[2 min.] naar het Stadshart'], ['plekken', '[Overdekte] garage']],
  bron: 'Dagtarief €16.',
});

export const prijsvragen: Prijsvraag[] = [
  {slug: 'plantage', waar: 'naast Artis', prijs: 17.5, label: 'dagkaart voor bezoekers van Artis', fout: [30, 39], feiten: [['klok', 'Dagkaart Artis-bezoekers [€17,50]'], ['klok', 'Leden van Artis [€15]'], ['loop', 'Direct [naast Artis]']], bron: 'Dagkaart bezoekers Artis €17,50; leden €15.'},
  {slug: 'cruquius', waar: 'in Amsterdam Oost', prijs: 22.5, label: res, feiten: [['klok', 'Dagtarief met reservering [€22,50]'], ['klok', 'Vroeg geboekt [€17,50]'], ['plekken', '[Overdekte] garage']], bron: 'Met reservering €22,50; vroegboekkorting €17,50.'},
  {slug: 'zeeburgerkade', waar: 'aan de Zeeburgerkade', prijs: 22.5, label: res, feiten: [['klok', 'Dagtarief met reservering [€22,50]'], ['klok', 'Vroeg geboekt [€17,50]'], ['plekken', '[120] overdekte plaatsen']], bron: 'Met reservering €22,50; vroegboekkorting €17,50.'},
  {slug: 'bos-en-lommerplantsoen', waar: 'in Amsterdam West', prijs: 16, label: res, feiten: [['klok', 'Dagtarief met reservering [€16]'], ['klok', 'Vroeg geboekt [€14]'], ['loop', 'In [15 min.] met de tram in het centrum']], bron: 'Met reservering €16; vroegboekkorting €14.'},
  {slug: 'b-amsterdam-b1', waar: 'bij B. Amsterdam', prijs: 15, label: 'maximaal dagtarief', feiten: [['klok', 'Maximaal [€15] per dag'], ['plekken', '[853] overdekte plaatsen'], ['klok', '[24/7] open']], bron: 'Max. dagtarief €15.'},
  {slug: 'hofplein', waar: 'in hartje Rotterdam', prijs: 25, label: 'op werkdagen, met reservering', feiten: [['klok', 'Werkdag met reservering [€25]'], ['klok', 'Za en zo maximaal [€15]'], ['loop', '[8 min.] naar het centrum']], bron: 'Ma-vr met reservering €25; max. dagtarief za & zo €15.'},
  {slug: 'shopping-center', waar: 'bij Alexandrium', prijs: 11, label: res, feiten: [['klok', 'Dagtarief met reservering [€11]'], ['klok', 'Vroeg geboekt [€9]'], ['loop', '[3 min.] naar Alexandrium']], bron: 'Met reservering €11; vroegboekkorting €9.'},
  {slug: 'europoint', waar: 'bij het Marconiplein', prijs: 14, label: res, feiten: [['klok', 'Dagtarief met reservering [€14]'], ['klok', 'Vroeg geboekt [€12]'], ['plekken', '[1.133] overdekte plaatsen']], bron: 'Met reservering €14; vroegboekkorting €12.'},
  {slug: 'diergaarde-blijdorp', waar: 'bij Diergaarde Blijdorp', prijs: 12.5, label: 'dagtarief', feiten: [['klok', 'Dagtarief [€12,50]'], ['klok', 'Abonnementhouders Blijdorp [€8,50]'], ['loop', '[2 min.] naar de dierentuin']], bron: 'Dagtarief €12,50; abonnementhouders €8,50.'},
  {slug: 'maashaven', waar: 'bij de Maassilo', prijs: 25, label: res, fout: [40, 60], feiten: [['klok', 'Dagtarief met reservering [€25]'], ['loop', '[7 min.] naar de Maassilo'], ['plekken', '[95] plaatsen']], bron: 'Met reservering €25 (zonder €50).'},
  {slug: 'td-gebouw', waar: 'in Eindhoven centrum', prijs: 14, label: res, feiten: [['klok', 'Dagtarief met reservering [€14]'], ['klok', 'Vroeg geboekt [€12]'], ['loop', '[10 min.] naar het centrum']], bron: 'Met reservering €14; vroegboekkorting €12.'},
  {slug: 'philips-stadion', waar: 'naast het Philips Stadion', prijs: 12.5, label: res, feiten: [['klok', 'Dagtarief met reservering [€12,50]'], ['plekken', '[Overdekte] garage'], ['klok', 'Niet tijdens [wedstrijden]']], bron: 'Met reservering €12,50; niet tijdens wedstrijden.'},
  {slug: 'philips-bedrijfsschool', waar: 'bij Strijp-S', prijs: 14, label: res, feiten: [['klok', 'Dagtarief met reservering [€14]'], ['klok', 'Vroeg geboekt [€12]'], ['loop', '[12 min.] naar Strijp-S']], bron: 'Met reservering €14; vroegboekkorting €12; Strijp-S 12 min (OSM).'},
  {slug: 'victoriapark', waar: 'bij het Philips Museum', prijs: 30, label: 'per dag', fout: [45, 60], feiten: [['klok', 'Per dag [€30]'], ['maan', 'Per nacht maximaal [€5]'], ['loop', '[4 min.] naar het Philips Museum']], bron: 'Per dag €30; max. per nacht €5.'},
  {slug: 'evoluon', waar: 'bij het Evoluon', prijs: 9, label: res, feiten: [['klok', 'Dagtarief met reservering [€9]'], ['klok', 'Zonder reservering [€10]'], ['loop', '[2 min.] naar de ingang']], bron: 'Met reservering €9; zonder €10.'},
  {slug: 'at-the-park', waar: 'in Rijswijk', prijs: 9, label: res, feiten: [['klok', 'Dagtarief met reservering [€9]'], ['klok', 'Vroeg geboekt [€7]'], ['loop', '[7 min.] naar het station']], bron: 'Met reservering €9; vroegboekkorting €7.'},
  {slug: 'stationsweg-ypenburg', waar: 'bij station Ypenburg', prijs: 23, label: 'maximaal dagtarief', feiten: [['klok', 'Maximaal [€23] per dag'], ['klok', 'Naar Pathé: 0-4 uur [€4,75]'], ['loop', 'Direct [naast het station]']], bron: 'Max. dagtarief €23; Pathé 0-4 uur €4,75.'},
  {slug: 'pr-schiedam-centrum', waar: 'bij Schiedam Centraal, als je de trein pakt', prijs: 3.64, label: 'P+R-tarief, ma-vr met de trein', fout: [12, 23.5], feiten: [['klok', 'P+R met de trein [€3,64] per dag'], ['klok', 'Geldig ma-vr [5:15-19:00]'], ['loop', '[4 min.] naar Schiedam Centraal']], bron: 'P+R kortingstarief €3,64, ma-vr 5:15-19:00, met OV-chipkaart, NS-Business Card of e-ticket.'},
  {slug: 'lentse-plas', waar: 'bij de Lentse Plas', prijs: 21.5, label: 'maximaal dagtarief', feiten: [['klok', 'Maximaal [€21,50] per dag'], ['klok', 'Naar Pathé: 0-4 uur [€3,75]'], ['klok', '[24/7] open']], bron: 'Max. dagtarief €21,50; Pathé 0-4 uur €3,75.'},
  {slug: 'pathe-ede', waar: 'bij Pathé Ede', prijs: 17.5, label: 'maximaal dagtarief', feiten: [['klok', 'Maximaal [€17,50] per dag'], ['klok', 'Naar Pathé: max. 4 uur [€4,50]'], ['loop', 'Direct [naast Pathé]']], bron: 'Max. dagtarief €17,50; Pathé max. 4 uur €4,50.'},
  {slug: 'heerhugowaard-p1-zuidtangent', waar: 'bij Middenwaard', prijs: 9, label: 'maximaal dagtarief', feiten: [['klok', 'Maximaal [€9] per dag'], ['loop', 'Direct [bij de winkels]'], ['plekken', '[794] parkeerplaatsen']], bron: 'Max. dagtarief €9.'},
  {slug: 'p2-middenwaard', waar: 'bij Middenwaard', prijs: 9, label: 'maximaal dagtarief', feiten: [['klok', 'Maximaal [€9] per dag'], ['loop', 'Direct [bij de winkels]'], ['plekken', '[551] overdekte plaatsen']], bron: 'Max. dagtarief €9.'},
  {slug: 'p1-carlton-wtc', waar: 'bij het WTC Almere', prijs: 30, label: 'dagtarief', fout: [45, 60], feiten: [['klok', 'Dagtarief [€30]'], ['loop', '[4 min.] naar het centrum'], ['plekken', '[Overdekte] garage']], bron: 'Dagtarief €30.'},
  {slug: 'p2-mandela-wtc', waar: 'bij het WTC Almere', prijs: 6, label: 'dagtarief', fout: [15, 24], feiten: [['klok', 'Dagtarief [€6]'], ['loop', '[4 min.] naar het centrum'], ['plekken', '[Overdekte] garage']], bron: 'Dagtarief €6.'},
  zoetermeer('p1-belgielaan'),
  zoetermeer('p2-bovenlangs'),
  zoetermeer('p2-onderlangs'),
  zoetermeer('p4-luxemburglaan'),
  zoetermeer('p5-amsterdamstraat'),
  zoetermeer('p8-nederlandlaan'),
  zoetermeer('p9-duitslandlaan'),
];
