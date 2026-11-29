// "Het momentje", December version: shopping for the holidays. Only locations whose page names the shops close by
// (opened 27-11-2026). The pages give no shopping-Sunday dates or holiday opening hours, so the video says neither: the
// calendar only counts down through December. Zoetermeer: no "eerste 2 uur gratis" (IG-014 open). Heerhugowaard: the page
// title says "€2 per dag" but the rate block says max. €9, so only €9 is used. Bold parts in [brackets].
import type {Feit} from './Feiten';

export type Momentje = {slug: string; winkels: string; loop: string; feiten: [Feit, Feit, Feit]; bron: string};

const overdekt: Feit = ['plekken', '[Overdekte] garage'];
const zm = (slug: string, derde: Feit, bron: string): Momentje => ({
  slug,
  winkels: 'het Stadshart',
  loop: '2 min.',
  feiten: [['loop', '[2 min.] naar de Promenade'], overdekt, derde],
  bron: `Twee minuten naar de Promenade en de winkels van het Stadshart, overdekt. ${bron}`,
});

export const momentjes: Momentje[] = [
  {slug: 'shopping-center', winkels: 'Alexandrium', loop: '3 min.', feiten: [['loop', '[3 min.] naar Alexandrium'], overdekt, ['klok', 'Eerste uur [€1]']], bron: 'Drie minuten van de winkels van Alexandrium, overdekt ("je loopt met je boodschappen niet in de regen"), eerste uur €1.'},
  {slug: 'heerhugowaard-p1-zuidtangent', winkels: 'Middenwaard', loop: 'Direct', feiten: [['loop', 'Direct [bij ruim 150 winkels]'], ['plekken', '[794] parkeerplaatsen'], ['klok', 'Max. [€9] per dag']], bron: '794 plaatsen bij ruim 150 winkels van Winkelcentrum Middenwaard, max. dagtarief €9.'},
  {slug: 'p2-middenwaard', winkels: 'Middenwaard', loop: 'Direct', feiten: [['loop', 'Direct [bij het winkelcentrum]'], ['klok', 'In- en uitrijden [24/7]'], ['klok', 'Max. [€9] per dag']], bron: 'Direct bij Winkelcentrum Middenwaard, 24 uur in- en uitrijden, max. dagtarief €9.'},
  {slug: 'p1-carlton-wtc', winkels: 'het centrum', loop: '4 min.', feiten: [['loop', '[4 min.] naar de winkels'], overdekt, ['lift', '[Lift] in de garage']], bron: 'Vier minuten naar het centrum van Almere met het stadshart en de winkels, overdekt, lift.'},
  {slug: 'p2-mandela-wtc', winkels: 'het centrum', loop: '4 min.', feiten: [['loop', '[4 min.] naar de winkels'], overdekt, ['lift', '[Lift] in de garage']], bron: 'Vier minuten naar het centrum van Almere met het stadshart en de winkels, overdekt, lift.'},
  zm('p1-belgielaan', ['klok', 'Vrijdag inrijden tot [21:00]'], 'Inrijden ma-do 07:00-19:00, vr 07:00-21:00.'),
  zm('p2-bovenlangs', ['plekken', 'Let op: [1,95 m] doorrijhoogte'], 'Doorrijhoogte 1,95 meter.'),
  zm('p2-onderlangs', ['klok', '[24/7] open'], '24/7.'),
  zm('p4-luxemburglaan', ['klok', 'In- en uitrijden [24/7]'], 'In- en uitrijden 24 uur.'),
  zm('p5-amsterdamstraat', ['klok', 'Vrijdag inrijden tot [21:00]'], 'Inrijden ma-do 07:00-19:00, vr 07:00-21:00.'),
  zm('p8-nederlandlaan', ['klok', 'Inrijden tot [22.30 uur]'], 'Inrijden 07:00-22:30.'),
  zm('p9-duitslandlaan', ['klok', 'In- en uitrijden [24/7]'], 'In- en uitrijden 24 uur.'),
];
