// "Veilig geparkeerd": locations with the facility "Cameratoezicht" on the page (12). Opening hours as the page states
// them. Facts from the location pages, opened 27-11-2026. Bold parts in [brackets].
import type {Feit} from './Feiten';

/** Opening-hours card: a big line (optional) and smaller lines. */
export type Uren = {groot?: string; regels: string[]};
export type Veilig = {slug: string; uren: Uren; feiten: [Feit, Feit, Feit]; bron: string};

const camera: Feit = ['camera', '[Cameratoezicht]'];
const open247: Feit = ['klok', '[24/7] open'];
const dagNacht: Uren = {groot: '24/7', regels: ['dag en nacht open']};
const v = (slug: string, derde: Feit, bron: string): Veilig => ({slug, uren: dagNacht, feiten: [camera, open247, derde], bron});

export const veilig: Veilig[] = [
  v('plantage', ['loop', 'Direct [naast Artis]'], 'Cameratoezicht; ma t/m zo 24 uur.'),
  v('cruquius', ['plekken', '[Overdekte] garage'], 'Cameratoezicht; 24/7; overdekte garage.'),
  v('zeeburgerkade', ['plekken', '[120] overdekte plaatsen'], 'Cameratoezicht; ma t/m zo 24 uur; 120 overdekte plaatsen.'),
  v('bos-en-lommerplantsoen', ['loop', 'In [15 min.] met de tram in het centrum'], 'Cameratoezicht; ma t/m zo 24 uur.'),
  v('b-amsterdam-b1', ['plekken', '[853] overdekte plaatsen'], 'Cameratoezicht; ma t/m zo 24 uur; 853 overdekte plaatsen.'),
  v('hofplein', ['loop', '[8 min.] naar het centrum'], 'Cameratoezicht; 24/7; 8 min tot het centrum.'),
  v('europoint', ['plekken', '[1.133] overdekte plaatsen'], 'Cameratoezicht; 24/7; 1.133 plaatsen, overdekt.'),
  v('at-the-park', ['loop', '[7 min.] naar het station'], 'Cameratoezicht; 24/7; 7 min tot het station.'),
  v('p2-middenwaard', ['plekken', '[551] overdekte plaatsen'], 'Cameratoezicht; 24/7; 551 overdekte plaatsen.'),
  {
    slug: 'stationsweg-ypenburg',
    uren: {groot: '07:00 - 01:00', regels: ['elke dag']},
    feiten: [camera, ['klok', 'Elke dag [07:00 - 01:00]'], ['loop', 'Direct [naast het station]']],
    bron: 'Cameratoezicht; ma t/m zo 07:00-01:00 uur; naast het station.',
  },
  {
    slug: 'pr-schiedam-centrum',
    uren: {regels: ['zo t/m do 05:15 - 01:00', 'vr en za 05:15 - 02:00']},
    feiten: [camera, ['klok', 'Open vanaf [05:15] uur'], ['loop', '[4 min.] naar Schiedam Centraal']],
    bron: 'Cameratoezicht; zo-do 05:15-01:00, vr-za 05:15-02:00; 4 min tot Schiedam Centraal.',
  },
  {
    slug: 'heerhugowaard-p1-zuidtangent',
    uren: {groot: '24/7', regels: ['parkeerterrein', 'kelder ma-za 7:45 - 21:00, zo 9:45 - 20:00']},
    feiten: [camera, ['klok', 'Parkeerterrein [24/7] open'], ['loop', 'Direct [bij de winkels]']],
    bron: 'Cameratoezicht; parkeerterrein 24/7, kelder ma-za 7:45-21:00, zo 9:45-20:00.',
  },
];
