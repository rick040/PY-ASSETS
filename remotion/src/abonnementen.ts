// "Welk abonnement past bij jou?": locations with at least two subscription types on the page. Each type is shown as a
// person ("Je werkt hier") with the monthly price from the page (incl. €5 service charge, as the pages state). Left out:
// Evoluon ("Next Nature" is not explained on the page). `opzeg`: set only when the page says "Maandelijks opzegbaar" for every type shown
// (on the pages a type's description comes before its name).
// Prices from the location pages, opened 27-11-2026. Bold parts in [brackets].
import type {Feit} from './Feiten';

export type AboSoort = 'altijd' | 'werk' | 'avond' | 'wonen' | 'winkel' | 'artis' | 'bedrijf';
export type AboOptie = {soort: AboSoort; wie: string; naam: string; prijs: number};
export type Abonnementen = {slug: string; opties: AboOptie[]; opzeg?: 'maandelijks'; derde: Feit; bron: string};

const altijd = (prijs: number, naam = '24/7'): AboOptie => ({soort: 'altijd', wie: 'Je auto staat er altijd', naam, prijs});
const werk = (prijs: number): AboOptie => ({soort: 'werk', wie: 'Je werkt hier in de buurt', naam: 'Office', prijs});
const avond = (prijs: number): AboOptie => ({soort: 'avond', wie: "Je komt 's avonds en in het weekend", naam: 'Avond/weekend', prijs});
const wonen = (prijs: number, wie = 'Je woont hier in de buurt', naam = 'Bewoners'): AboOptie => ({soort: 'wonen', wie, naam, prijs});
const zm = (slug: string): Abonnementen => ({
  slug,
  opties: [altijd(271.31), werk(212.57), {soort: 'winkel', wie: 'Je hebt een winkel in het Stadshart', naam: 'Winkel', prijs: 212.57}],
  derde: ['loop', '[2 min.] naar het Stadshart'],
  bron: '24/7 €271,31; Office €212,57; Winkel €212,57 (alleen voor winkeliers in Stadshart).',
});

export const abonnementen: Abonnementen[] = [
  {slug: 'plantage', opties: [altijd(455), werk(355), {soort: 'artis', wie: 'Je bent lid van Artis', naam: 'Artis leden', prijs: 230}], opzeg: 'maandelijks', derde: ['loop', 'Direct [naast Artis]'], bron: '24/7 €455; Office €355; Artis leden €230; maandelijks opzegbaar.'},
  {slug: 'cruquius', opties: [altijd(345), werk(245), avond(205)], opzeg: 'maandelijks', derde: ['plekken', '[Overdekte] garage'], bron: '24/7 €345; Office €245; Avond/weekend €205 (za en zo de hele dag); maandelijks opzegbaar.'},
  {slug: 'zeeburgerkade', opties: [altijd(345), werk(245)], opzeg: 'maandelijks', derde: ['plekken', '[120] overdekte plaatsen'], bron: '24/7 €345; Office €245; maandelijks opzegbaar.'},
  {slug: 'bos-en-lommerplantsoen', opties: [altijd(305), werk(247), avond(205), wonen(195, 'Je woont in het complex', 'Bewoners 24/7')], opzeg: 'maandelijks', derde: ['loop', 'In [15 min.] met de tram in het centrum'], bron: '24/7 niet-bewoners €305; Office €247; Avond/weekend €205; 24/7 bewoners (alleen bewoners van het complex) €195; maandelijks opzegbaar.'},
  {slug: 'europoint', opties: [altijd(145), wonen(95)], opzeg: 'maandelijks', derde: ['plekken', '[Overdekte] garage'], bron: '24/7 €145; Bewoners €95 (bewijs van bewoning); maandelijks opzegbaar.'},
  {slug: 'victoriapark', opties: [altijd(204.65), wonen(170)], opzeg: 'maandelijks', derde: ['loop', '[2 min.] naar het centrum'], bron: '24/7 €204,65; Bewoners €170 (bewijs van bewoning); maandelijks opzegbaar.'},
  {slug: 'heerhugowaard-p1-zuidtangent', opties: [{soort: 'bedrijf', wie: 'Je bedrijf parkeert hier', naam: 'Bedrijfs-abonnement', prijs: 79.14}, avond(39.42)], derde: ['loop', 'Direct [bij de winkels]'], bron: 'Avond/weekend €39,42; Bedrijfs-abonnement €79,14; maandelijks opzegbaar.'},
  {slug: 'p2-middenwaard', opties: [{soort: 'bedrijf', wie: 'Je bedrijf parkeert hier', naam: 'Bedrijfs-abonnement', prijs: 79.14}, avond(39.42)], derde: ['plekken', '[551] overdekte plaatsen'], bron: 'Avond/weekend €39,42; Bedrijfs-abonnement €79,14; maandelijks opzegbaar.'},
  {slug: 'p2-mandela-wtc', opties: [altijd(225), werk(186.5)], derde: ['loop', '[4 min.] naar het centrum'], bron: '24/7 €225; Office €186,50; Office: minimale looptijd drie maanden.'},
  zm('p1-belgielaan'),
  zm('p2-bovenlangs'),
  zm('p2-onderlangs'),
  zm('p4-luxemburglaan'),
  zm('p5-amsterdamstraat'),
  zm('p8-nederlandlaan'),
  zm('p9-duitslandlaan'),
];
