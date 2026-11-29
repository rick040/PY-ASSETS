// "Reserveren in 3 tikken": the bookable locations (RESERVEERBAAR) with the day rate with and without booking from the
// location page. `kenteken` = the page says you drive in on your number plate after booking (see slagbomen.ts). Left out:
// DLL garage and deck (closed on weekdays during office hours). Prices from the location pages, opened 27-11-2026.
import type {Feit} from './Feiten';

export type Reservering = {slug: string; met: number; zonder: number; label: string; kenteken: boolean; derde: Feit; bron: string};

const r = (slug: string, met: number, zonder: number, kenteken: boolean, derde: Feit, bron: string, label = 'Dagtarief'): Reservering => ({slug, met, zonder, label, kenteken, derde, bron});

export const reserveringen: Reservering[] = [
  r('plantage', 42, 45, true, ['loop', 'Direct [naast Artis]'], '09-18u zonder reservering €45, met reservering €42.', '09-18 uur'),
  r('cruquius', 22.5, 25, true, ['plekken', '[Overdekte] garage'], 'Dagtarief zonder reservering €25, met €22,50.'),
  r('zeeburgerkade', 22.5, 25, false, ['plekken', '[120] overdekte plaatsen'], 'Dagtarief zonder reservering €25, met €22,50.'),
  r('bos-en-lommerplantsoen', 16, 17.5, true, ['loop', 'In [15 min.] met de tram in het centrum'], 'Dagtarief zonder reservering €17,50, met €16.'),
  r('hofplein', 25, 30, true, ['loop', '[8 min.] naar het centrum'], 'Dagtarief zonder reservering ma-vr €30, met €25.', 'Dagtarief ma-vr'),
  r('shopping-center', 11, 12.5, true, ['loop', '[3 min.] naar Alexandrium'], 'Dagtarief zonder reservering €12,50, met €11.'),
  r('europoint', 14, 15, true, ['plekken', '[1.133] overdekte plaatsen'], 'Max. dagtarief €15, met reservering €14.'),
  r('maashaven', 25, 50, false, ['loop', '[7 min.] naar de Maassilo'], 'Dagtarief zonder reservering €50, met €25.'),
  r('td-gebouw', 14, 15, true, ['loop', '[10 min.] naar het centrum'], 'Dagtarief zonder reservering €15, met €14.'),
  r('philips-stadion', 12.5, 15, false, ['klok', 'Niet tijdens [wedstrijden]'], 'Dagtarief zonder reservering €15, met €12,50; niet tijdens wedstrijden.'),
  r('philips-bedrijfsschool', 14, 15, true, ['loop', '[10 min.] naar het centrum'], 'Dagtarief zonder reservering €15, met €14.'),
  r('evoluon', 9, 10, true, ['loop', '[2 min.] naar de ingang'], 'Dagtarief zonder reservering €10, met €9.'),
  r('at-the-park', 9, 12, true, ['loop', '[7 min.] naar het station'], 'Dagtarief zonder reservering €12, met €9.'),
];
