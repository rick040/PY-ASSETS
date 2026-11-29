// "Zonder trappen": locations whose page mentions a lift (facility "Lift", or "er is een lift" in the page text for the
// Philips Bedrijfsschool). `rolstoel` = facility "Rolstoeltoegang" on the page. No lift location lists disabled spaces.
// Facts from the location pages, opened 27-11-2026. Bold parts in [brackets].
import type {Feit} from './Feiten';

export type Trap = {slug: string; rolstoel: boolean; feiten: [Feit, Feit, Feit]; bron: string};

const lift: Feit = ['lift', 'Met de [lift] naar buiten'];
const rolstoel: Feit = ['rolstoel', 'Toegankelijk voor [rolstoelgebruikers]'];
const overdekt: Feit = ['plekken', '[Overdekte] garage'];
const loop = (t: string): Feit => ['loop', t];
const met = (slug: string, derde: Feit, bron: string): Trap => ({slug, rolstoel: true, feiten: [lift, rolstoel, derde], bron});
const zonder = (slug: string, tweede: Feit, derde: Feit, bron: string): Trap => ({slug, rolstoel: false, feiten: [lift, tweede, derde], bron});
const stadshart = loop('[2 min.] naar het Stadshart');

export const trappen: Trap[] = [
  met('cruquius', overdekt, 'Faciliteiten: lift, overdekte garage, rolstoeltoegang.'),
  met('zeeburgerkade', overdekt, 'Faciliteiten: lift, overdekte garage, rolstoeltoegang.'),
  met('hofplein', loop('[8 min.] naar het centrum'), 'Lift, rolstoeltoegang; 8 min tot het centrum.'),
  met('philips-stadion', loop('[9 min.] naar het centrum'), 'Lift, rolstoeltoegang; 9 min tot het centrum.'),
  met('philips-bedrijfsschool', loop('[10 min.] naar het centrum'), '"er is een lift en de garage is toegankelijk voor rolstoelgebruikers"; 10 min tot het centrum.'),
  met('at-the-park', loop('[7 min.] naar het station'), 'Lift, rolstoeltoegang; 7 min tot het station.'),
  met('pr-schiedam-centrum', loop('[4 min.] naar Schiedam Centraal'), 'Lift, rolstoeltoegang; 4 min tot Schiedam Centraal.'),
  met('p1-belgielaan', stadshart, 'Lift, rolstoeltoegang; 2 min tot het Stadshart.'),
  met('p2-bovenlangs', stadshart, 'Lift, rolstoeltoegang; 2 min tot het Stadshart.'),
  met('p2-onderlangs', stadshart, 'Lift, rolstoeltoegang; 2 min tot het Stadshart.'),
  met('p4-luxemburglaan', stadshart, 'Lift, rolstoeltoegang; 2 min tot het Stadshart.'),
  met('p5-amsterdamstraat', stadshart, '"dan hoef je geen trap of hellingbaan te nemen"; lift, rolstoeltoegang; 2 min tot het Stadshart.'),
  zonder('heerhugowaard-p1-zuidtangent', loop('Direct [bij de winkels]'), ['plekken', '[794] parkeerplaatsen'], 'Lift (garage); bij Winkelcentrum Middenwaard; 794 plaatsen.'),
  zonder('p2-middenwaard', loop('Direct [bij de winkels]'), ['plekken', '[551] overdekte plaatsen'], 'Lift; direct bij het winkelcentrum; 551 overdekte plaatsen.'),
  zonder('p1-carlton-wtc', loop('[4 min.] naar het centrum'), overdekt, 'Lift, overdekte garage; 4 min tot het centrum.'),
  zonder('p2-mandela-wtc', loop('[4 min.] naar het centrum'), overdekt, 'Lift, overdekte garage; 4 min tot het centrum.'),
  zonder('p9-duitslandlaan', stadshart, ['plekken', '[582] overdekte plaatsen'], 'Lift; 2 min tot het Stadshart; 582 overdekte plaatsen.'),
];
