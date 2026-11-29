// "Slagboom gaat vanzelf open": locations whose page says the plate is recognised at the barrier (opened 27-11-2026).
// Two kinds: `reserveren` (the page says booking online works on your number plate, only bookable locations) and `direct`
// (the page says you drive straight in and the plate is recognised, no booking needed). Stationsweg Ypenburg is left out:
// its page mentions booking on plate but it is not one of the bookable locations. Bold parts in [brackets].
import type {Feit} from './Feiten';

export type Slagboom = {slug: string; soort: 'reserveren' | 'direct'; bron: string};

export const stappen = (s: Slagboom['soort']): [Feit, Feit, Feit] =>
  s === 'reserveren'
    ? [['1', '[Reserveer] online'], ['2', 'Je [kenteken] wordt herkend'], ['3', 'De [slagboom] gaat vanzelf open']]
    : [['1', 'Rijd naar de [slagboom]'], ['2', 'Je [kenteken] wordt herkend'], ['3', 'Je rijdt [direct] naar binnen']];

const r = (slug: string, bron: string): Slagboom => ({slug, soort: 'reserveren', bron});
const d = (slug: string, bron: string): Slagboom => ({slug, soort: 'direct', bron});

export const slagbomen: Slagboom[] = [
  r('plantage', '"Reserveren doe je online en werkt op kenteken."'),
  r('cruquius', '"In- en uitrijden kan eenvoudig door middel van kentekenherkenning."'),
  r('bos-en-lommerplantsoen', '"Reserveren doe je online en werkt op kenteken." Toegang middels kentekenherkenning.'),
  r('hofplein', '"Reserveren doe je online en werkt op kenteken: bij aankomst gaat de slagboom automatisch open, je hoeft geen ticket te trekken."'),
  r('shopping-center', '"Reserveren doe je online en werkt op kenteken."'),
  r('europoint', '"Reserveren doe je online; je kenteken wordt bij de slagboom herkend."'),
  r('td-gebouw', '"Reserveren doe je online. Je kenteken wordt bij de slagboom herkend, dus je hoeft geen kaartje te trekken."'),
  r('philips-bedrijfsschool', '"Reserveren gaat online en werkt op kenteken — je hoeft geen ticket te trekken."'),
  r('dll-garage', '"Bij aankomst wordt je kenteken herkend en gaat de slagboom open."'),
  r('dll-parkeerdek', '"Je reserveert online en rijdt binnen op kenteken."'),
  r('evoluon', '"Reserveren doe je online en werkt op kenteken: bij aankomst gaat de slagboom automatisch open."'),
  r('at-the-park', '"Reserveren doe je online en werkt op kenteken: bij aankomst gaat de slagboom automatisch open."'),
  d('b-amsterdam-b1', '"Rijd naar de slagboom, je kenteken wordt herkend en je rijdt naar binnen." Geen reservering nodig.'),
  d('p1-carlton-wtc', '"Je hoeft niets vooraf te regelen: rijd naar de slagboom, je kenteken wordt herkend en je rijdt naar binnen."'),
  d('p2-mandela-wtc', '"Nee, je kunt direct inrijden. Je kenteken wordt bij de slagboom herkend."'),
];
