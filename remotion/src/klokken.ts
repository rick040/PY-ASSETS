// "De klok rond": locations whose page gives a cheaper evening or night rate (opened 27-11-2026). A clock runs past the
// moment the rate changes and the price card flips. DLL Garage and DLL Parkeerdek are left out: they are only open in the
// evening, so there is no day rate to compare. Bold parts in [brackets].
import type {Feit} from './Feiten';

export type Tarief = {label: string; prijs: string; per: string};
export type Klok = {
  slug: string;
  hook: string;
  sub: string;
  /** Hour the cheaper rate starts (0-23). The clock runs from three hours before to two hours after. */
  wissel: number;
  dag: Tarief;
  avond: Tarief;
  feiten: [Feit, Feit, Feit];
  bron: string;
};

const mam = (slug: string, hook: string, derde: Feit): Klok => ({
  slug,
  hook,
  sub: 'Na 21:00 betaal je de helft',
  wissel: 21,
  dag: {label: '09:00 tot 21:00', prijs: '€2,60', per: 'per 30 min.'},
  avond: {label: 'Na 21:00', prijs: '€1,30', per: 'per 30 min.'},
  feiten: [['zon', 'Ma-za overdag [€2,60] per 30 min.'], ['maan', '21:00-09:00 [€1,30] per 30 min.'], derde],
  bron: 'Ma-za 09:00-21:00 €2,60 per 30 min, ma-za 21:00-09:00 €1,30 per 30 min, zondag €1,30 per 30 min, 24 uur open.',
});

export const klokken: Klok[] = [
  {
    slug: 'plantage',
    hook: 'Avondje Amsterdam?',
    sub: 'Na 18:00 sta je tot de ochtend voor €22',
    wissel: 18,
    dag: {label: '09:00 tot 18:00', prijs: '€6,98', per: 'per uur'},
    avond: {label: '18:00 tot 09:00', prijs: '€22', per: 'de hele avond en nacht'},
    feiten: [['zon', 'Overdag [€6,98] per uur'], ['maan', '18:00-09:00 [€22]'], ['loop', 'Direct [naast Artis]']],
    bron: 'Per uur overdag €6,98, 18-09u €22, direct naast Artis.',
  },
  mam('cruquius', "'s Avonds naar de Entrepothaven?", ['klok', 'Zondag de hele dag [€1,30] per 30 min.']),
  mam('zeeburgerkade', 'Avondje Amsterdam-Oost?', ['klok', 'Zondag de hele dag [€1,30] per 30 min.']),
  {
    slug: 'hofplein',
    hook: 'Tot laat in Rotterdam?',
    sub: "Na middernacht nooit meer dan €15",
    wissel: 0,
    dag: {label: 'Tot middernacht', prijs: '€2', per: 'per 30 min.'},
    avond: {label: '00:00 tot 09:00', prijs: '€15', per: 'maximaal'},
    feiten: [['zon', 'Overdag [€2] per 30 min.'], ['maan', '00:00-09:00 max. [€15]'], ['klok', 'Za en zo max. [€15] per dag']],
    bron: '30 minuten €2, max. nachttarief (00.00-09.00u) €15, max. dagtarief za & zo €15.',
  },
  {
    slug: 'philips-bedrijfsschool',
    hook: "'s Avonds naar Eindhoven?",
    sub: 'Na 21:00 betaal je de helft',
    wissel: 21,
    dag: {label: '09:00 tot 21:00', prijs: '€1,30', per: 'per 20 min.'},
    avond: {label: 'Na 21:00', prijs: '€0,65', per: 'per 20 min.'},
    feiten: [['zon', '09:00-21:00 [€1,30] per 20 min.'], ['maan', '21:00-09:00 [€0,65] per 20 min.'], ['loop', '[10 min.] naar het centrum']],
    bron: '09:00-21:00 €1,30 per 20 min, 21:00-09:00 €0,65 per 20 min, 10 min tot centrum. Niet tijdens wedstrijden en evenementen in het Philips Stadion.',
  },
  {
    slug: 'victoriapark',
    hook: 'Avondje Eindhoven?',
    sub: 'Na 18:00 betaal je €1 per uur',
    wissel: 18,
    dag: {label: '08:00 tot 18:00', prijs: '€4', per: 'per uur'},
    avond: {label: 'Na 18:00', prijs: '€1', per: 'per uur'},
    feiten: [['zon', '08:00-18:00 [€4] per uur'], ['maan', '18:00-08:00 [€1] per uur'], ['klok', 'Max. [€5] per nacht']],
    bron: 'Dagtarief 08:00-18:00 €4 per uur, nachttarief 18:00-08:00 €1 per uur, max. €5 per nacht.',
  },
  {
    slug: 'houthavenkade',
    hook: 'Avondje Zaandam?',
    sub: 'Na 18:00 betaal je €1 per uur',
    wissel: 18,
    dag: {label: '09:00 tot 18:00', prijs: '€1,20', per: 'per 20 min.'},
    avond: {label: 'Na 18:00', prijs: '€1', per: 'per uur'},
    feiten: [['zon', '09:00-18:00 [€1,20] per 20 min.'], ['maan', '18:00-09:00 [€1] per uur'], ['loop', '[6 min.] naar het centrum']],
    bron: 'Tussen 09:00-18:00 €1,20 per 20 min, tussen 18:00-09:00 €1,00 per 60 min, 6 min tot centrum.',
  },
];
