// "Zo betaal je": locations whose page lists a payment method beyond PIN and creditcard: cash (contant) or the EasyPark
// app. EasyPark as text only. Facts from the location pages, opened 27-11-2026. Bold parts in [brackets].
import type {Feit} from './Feiten';

export type Betaal = {slug: string; extra: 'contant' | 'app'; feiten: [Feit, Feit, Feit]; bron: string};

export const betalen: Betaal[] = [
  {slug: 'europoint', extra: 'contant', feiten: [['klok', 'Maximaal [€15] per dag'], ['plekken', '[1.133] overdekte plaatsen'], ['klok', '[24/7] open']], bron: 'Betaling: PIN, contant en creditcard.'},
  {slug: 'philips-stadion', extra: 'contant', feiten: [['klok', 'Met reservering [€12,50] per dag'], ['plekken', '[Overdekte] garage'], ['klok', 'Niet tijdens [wedstrijden]']], bron: 'Betaling: PIN, contant en creditcard.'},
  {slug: 'dll-garage', extra: 'contant', feiten: [['klok', 'Ma-vr open vanaf [17:00]'], ['loop', '[4 min.] naar het centrum'], ['plekken', '[Overdekte] garage']], bron: 'Betalen kan met pin, contant en creditcard; ma-vr 17:00-06:00.'},
  {slug: 'dll-parkeerdek', extra: 'contant', feiten: [['klok', 'Ma-vr open vanaf [17:00]'], ['plekken', '[125] plaatsen'], ['klok', 'Met reservering [€14] per dag']], bron: 'Ter plekke betalen met pin, contant of creditcard; ma-vr 17:00-06:00.'},
  {slug: 'zeeburgerkade', extra: 'app', feiten: [['klok', 'Met reservering [€22,50] per dag'], ['plekken', '[120] overdekte plaatsen'], ['klok', '[24/7] open']], bron: 'Betaling: PIN, creditcard en Easypark.'},
  {slug: 'bos-en-lommerplantsoen', extra: 'app', feiten: [['klok', 'Met reservering [€16] per dag'], ['loop', 'In [15 min.] met de tram in het centrum'], ['klok', '[24/7] open']], bron: 'Betaling: PIN, creditcard en Easypark.'},
  {slug: 'maashaven', extra: 'app', feiten: [['klok', 'Met reservering [€25] per dag'], ['loop', '[7 min.] naar de Maassilo'], ['plekken', '[95] plaatsen']], bron: 'Betaling: PIN, creditcard & EasyPark Express Pay.'},
  {slug: 'at-the-park', extra: 'app', feiten: [['klok', 'Met reservering [€9] per dag'], ['loop', '[7 min.] naar het station'], ['plekken', '[800] overdekte plaatsen']], bron: 'Betalen kan met pin, creditcard en via Easypark.'},
];
