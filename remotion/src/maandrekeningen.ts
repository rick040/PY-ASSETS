// "De maandrekening": 21 working days of loose day tickets against the subscription meant for daily use (Office/kantoor
// where the page has one, otherwise 24/7). Day rate = the regular day rate without booking. Only locations where the
// subscription is really cheaper (P2 Mandela WTC: €6 a day is cheaper than the subscription, left out). Prices from the
// location pages, opened 27-11-2026; subscriptions include the €5 service charge as the pages state. Bold in [brackets].
import type {Feit} from './Feiten';

export type Maand = {
  slug: string;
  /** Day rate in euros and how the page calls it. */
  dag: number;
  dagLabel: string;
  abo: number;
  aboLabel: string;
  derde: Feit;
  bron: string;
};

const kantoor = 'Kantoorabonnement';
const altijd = '24/7-abonnement';
const zm = (slug: string): Maand => ({
  slug,
  dag: 16,
  dagLabel: 'Dagtarief',
  abo: 212.57,
  aboLabel: kantoor,
  derde: ['loop', '[2 min.] naar het Stadshart'],
  bron: 'Dagtarief €16; abonnement kantoor of winkel €212,57 per maand (24/7 €271,31).',
});

export const maanden: Maand[] = [
  {slug: 'plantage', dag: 45, dagLabel: 'Dagkaart 09-18 uur', abo: 355, aboLabel: kantoor, derde: ['loop', 'Direct [naast Artis]'], bron: '09-18u zonder reservering €45; abonnementen €355 (kantoor) tot €455 (24/7) per maand.'},
  {slug: 'cruquius', dag: 25, dagLabel: 'Dagtarief', abo: 245, aboLabel: kantoor, derde: ['plekken', '[Overdekte] garage'], bron: 'Dagtarief zonder reservering €25; Office €245 per maand.'},
  {slug: 'zeeburgerkade', dag: 25, dagLabel: 'Dagtarief', abo: 245, aboLabel: kantoor, derde: ['plekken', '[Overdekte] garage'], bron: 'Dagtarief zonder reservering €25; Office €245 per maand.'},
  {slug: 'bos-en-lommerplantsoen', dag: 17.5, dagLabel: 'Dagtarief', abo: 247, aboLabel: kantoor, derde: ['loop', 'In [15 min.] met de tram in het centrum'], bron: 'Dagtarief zonder reservering €17,50; Office €247 per maand.'},
  {slug: 'b-amsterdam-b1', dag: 15, dagLabel: 'Max. dagtarief', abo: 195.67, aboLabel: altijd, derde: ['plekken', '[853] overdekte plaatsen'], bron: 'Max. dagtarief €15; 24/7-abonnement €195,67 per maand.'},
  {slug: 'hofplein', dag: 30, dagLabel: 'Dagtarief ma-vr', abo: 280, aboLabel: kantoor, derde: ['loop', '[8 min.] naar het centrum'], bron: 'Dagtarief zonder reservering ma t/m vr €30; kantoorabonnement €280 per maand.'},
  {slug: 'shopping-center', dag: 12.5, dagLabel: 'Dagtarief', abo: 190, aboLabel: altijd, derde: ['loop', '[3 min.] naar Alexandrium'], bron: 'Dagtarief zonder reservering €12,50; 24/7 €190 per maand.'},
  {slug: 'europoint', dag: 15, dagLabel: 'Max. dagtarief', abo: 145, aboLabel: altijd, derde: ['plekken', '[Overdekte] garage'], bron: 'Max. dagtarief €15; 24/7 €145 per maand.'},
  {slug: 'td-gebouw', dag: 15, dagLabel: 'Dagtarief', abo: 125, aboLabel: altijd, derde: ['loop', '[10 min.] naar het centrum'], bron: 'Dagtarief zonder reservering €15; 24/7-abonnement €125 per maand.'},
  {slug: 'philips-stadion', dag: 15, dagLabel: 'Dagtarief', abo: 135, aboLabel: kantoor, derde: ['plekken', '[Overdekte] garage'], bron: 'Dagtarief zonder reservering €15; Office €135 per maand. Niet tijdens wedstrijden (ook niet voor abonnees).'},
  {slug: 'philips-bedrijfsschool', dag: 15, dagLabel: 'Dagtarief', abo: 135, aboLabel: kantoor, derde: ['loop', '[10 min.] naar het centrum'], bron: 'Dagtarief zonder reservering €15; kantoorabonnement €135 per maand.'},
  {slug: 'victoriapark', dag: 30, dagLabel: 'Per dag', abo: 204.65, aboLabel: altijd, derde: ['loop', '[2 min.] naar het centrum'], bron: 'Dagtarief per dag €30; 24/7-abonnement €204,65 per maand.'},
  {slug: 'evoluon', dag: 10, dagLabel: 'Dagtarief', abo: 132.05, aboLabel: altijd, derde: ['loop', '[2 min.] naar de ingang'], bron: 'Dagtarief zonder reservering €10; 24/7 extern €132,05 per maand.'},
  {slug: 'at-the-park', dag: 12, dagLabel: 'Dagtarief', abo: 174.4, aboLabel: altijd, derde: ['loop', '[7 min.] naar het station'], bron: 'Dagtarief zonder reservering €12; 24/7 €174,40 per maand.'},
  {slug: 'stationsweg-ypenburg', dag: 23, dagLabel: 'Max. dagtarief', abo: 232, aboLabel: kantoor, derde: ['loop', 'Direct [naast het station]'], bron: 'Max. dagtarief €23; Office €232 per maand.'},
  {slug: 'p1-carlton-wtc', dag: 30, dagLabel: 'Dagtarief', abo: 186.5, aboLabel: kantoor, derde: ['loop', '[4 min.] naar het centrum'], bron: 'Dagtarief €30; kantoorabonnement €186,50 per maand.'},
  zm('p1-belgielaan'),
  zm('p2-bovenlangs'),
  zm('p2-onderlangs'),
  zm('p4-luxemburglaan'),
  zm('p5-amsterdamstraat'),
  zm('p8-nederlandlaan'),
  zm('p9-duitslandlaan'),
];

export const WERKDAGEN = 21;
export const euro = (n: number) => {
  const r = Math.round(n * 100) / 100;
  return `€${Number.isInteger(r) ? r.toLocaleString('nl-NL') : r.toLocaleString('nl-NL', {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
};
