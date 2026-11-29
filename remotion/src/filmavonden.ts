// "Filmavond": locations whose page has a separate rate for Pathé visitors. Facts from the location pages, opened
// 27-11-2026. Bold parts in [brackets].
import type {Feit} from './Feiten';

export type Filmavond = {slug: string; waar: string; prijs: number; duur: string; noot?: string; feiten: [Feit, Feit, Feit]; bron: string};

export const filmavonden: Filmavond[] = [
  {slug: 'stationsweg-ypenburg', waar: 'naast Pathé in Ypenburg', prijs: 4.75, duur: 'eerste 4 uur', feiten: [['klok', 'Naar de film: 4 uur [€4,75]'], ['loop', 'Direct [naast Pathé]'], ['maan', 'Open tot [01:00] uur']], bron: 'Bioscoopbezoekers €4,75 voor de eerste vier uur; open 07:00-01:00.'},
  {slug: 'pr-schiedam-centrum', waar: 'bij Pathé in Schiedam', prijs: 3.75, duur: 'eerste 4 uur', feiten: [['klok', 'Naar de film: 4 uur [€3,75]'], ['loop', '[4 min.] naar Schiedam Centraal'], ['maan', 'Vr en za open tot [02:00]']], bron: 'Pathé bezoekers 0-4 uur €3,75; vr-za open tot 02:00.'},
  {slug: 'lentse-plas', waar: 'naast Pathé Nijmegen', prijs: 3.75, duur: 'eerste 4 uur', noot: 'kaart afwaarderen bij de balie', feiten: [['klok', 'Naar de film: 4 uur [€3,75]'], ['loop', 'Pal [naast de ingang]'], ['klok', '[24/7] open']], bron: 'Pathé bezoekers 0-4 uur €3,75, afwaarderen in het theater; 24/7.'},
  {slug: 'pathe-ede', waar: 'naast Pathé Ede', prijs: 4.5, duur: 'maximaal 4 uur', feiten: [['klok', 'Naar de film: max. 4 uur [€4,50]'], ['loop', 'Direct [naast Pathé]'], ['maan', 'Open tot [na de laatste film]']], bron: 'Pathé bezoekers max. 4 uur €4,50; open vanaf 8.30 tot na de laatste film.'},
];
