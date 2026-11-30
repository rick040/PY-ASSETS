// Renders the location spots (LocatieSpot, 60 fps).
// node scripts/render-locaties.mjs                    all locations, 16:9 (1920x1080) to out/locaties/<slug>.mp4
// node scripts/render-locaties.mjs plantage           one or more slugs
// node scripts/render-locaties.mjs --reels [slugs]    9:16 reels (1080x1920) to out/reels/<slug>.mp4
// node scripts/render-locaties.mjs --chat [slugs]     chat spots, 9:16 to out/chat/ and 16:9 to out/chat-youtube/
// node scripts/render-locaties.mjs --lijst [slugs]    checklist spots, 9:16 to out/lijstje/ and 16:9 to out/lijstje-youtube/
// node scripts/render-locaties.mjs --bord [slugs]     signpost spots, 9:16 to out/bordje/ and 16:9 to out/bordje-youtube/
// node scripts/render-locaties.mjs --kaart [slugs]    map spots, 9:16 to out/kaartje/ and 16:9 to out/kaartje-youtube/
// node scripts/render-locaties.mjs --light [ids]     Amsterdam Light campaign, 9:16 to out/amsterdam-light/
// node scripts/render-locaties.mjs --vroeg [slugs]    early-booking spots, 9:16 to out/vroegboeken/ and 16:9 to out/vroegboeken-youtube/
// node scripts/render-locaties.mjs --strip [slugs]    ParkingPass spots, 9:16 to out/strippenkaart/ and 16:9 to out/strippenkaart-youtube/
// node scripts/render-locaties.mjs --rij [slugs]      entrance-route spots, 9:16 to out/rijroute/ and 16:9 to out/rijroute-youtube/
// node scripts/render-locaties.mjs --overstap [slugs] park-and-ride spots, 9:16 to out/overstap/ and 16:9 to out/overstap-youtube/
// node scripts/render-locaties.mjs --vraag [slugs]    FAQ accordions, 9:16 to out/vraag/ and 16:9 to out/vraag-youtube/
// node scripts/render-locaties.mjs --droog [slugs]    covered-garage rain spots, 9:16 to out/droog/ and 16:9 to out/droog-youtube/
// node scripts/render-locaties.mjs --laad [slugs]     EV-charging spots, 9:16 to out/laden/ and 16:9 to out/laden-youtube/
// node scripts/render-locaties.mjs --klok [slugs]     day/evening rate spots, 9:16 to out/klok/ and 16:9 to out/klok-youtube/
// node scripts/render-locaties.mjs --plek [slugs]     space-counter spots, 9:16 to out/plekken/ and 16:9 to out/plekken-youtube/
// node scripts/render-locaties.mjs --slagboom [slugs] number-plate barrier spots, 9:16 to out/slagboom/ and 16:9 to out/slagboom-youtube/
// node scripts/render-locaties.mjs --moment [slugs]   December shopping spots, 9:16 to out/momentje/ and 16:9 to out/momentje-youtube/
// node scripts/render-locaties.mjs --maand [slugs]    subscription spots, 9:16 to out/maandrekening/ and 16:9 to out/maandrekening-youtube/
// node scripts/render-locaties.mjs --trap [slugs]     lift/no-stairs spots, 9:16 to out/zonder-trappen/ and 16:9 to out/zonder-trappen-youtube/
// node scripts/render-locaties.mjs --veilig [slugs]   camera-supervision night spots, 9:16 to out/veilig/ and 16:9 to out/veilig-youtube/
// node scripts/render-locaties.mjs --prijs [slugs]    price quiz spots, 9:16 to out/raad-de-prijs/ and 16:9 to out/raad-de-prijs-youtube/
// node scripts/render-locaties.mjs --weer [slug-vorst|slug-hitte] frost and heat versions of Droog, 9:16 to out/weerbericht/ and 16:9 to out/weerbericht-youtube/
// node scripts/render-locaties.mjs --res [slugs]      booking-in-3-taps phone spots, 9:16 to out/reserveren/ and 16:9 to out/reserveren-youtube/
// node scripts/render-locaties.mjs --film [slugs]     cinema-rate spots, 9:16 to out/filmavond/ and 16:9 to out/filmavond-youtube/
// node scripts/render-locaties.mjs --abo [slugs]      subscription-chooser spots, 9:16 to out/welk-abonnement/ and 16:9 to out/welk-abonnement-youtube/
// node scripts/render-locaties.mjs --betaal [slugs]   payment-method spots, 9:16 to out/zo-betaal-je/ and 16:9 to out/zo-betaal-je-youtube/
// node scripts/render-locaties.mjs --cruq [names]     Cruquius €9 campaign (4 spots), 9:16 to out/cruquius-9-euro/ and 16:9 to out/cruquius-9-euro-youtube/
// node scripts/render-locaties.mjs --pass [slug-10|slug-25] ParkingPass sums, 9:16 to out/passrekening/ and 16:9 to out/passrekening-youtube/
// node scripts/render-locaties.mjs --rondje [slugs]   search-or-walk split screens, 9:16 to out/rondje/ and 16:9 to out/rondje-youtube/
// node scripts/render-locaties.mjs --zoek [slugs]     search spots, 9:16 to out/zoek/<slug>.mp4 and 16:9 to out/zoek-youtube/<slug>.mp4
import {bundle} from '@remotion/bundler';
import {getCompositions, renderMedia} from '@remotion/renderer';
import {existsSync, mkdirSync, readdirSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {fileURLToPath} from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const args = process.argv.slice(2);
const reels = args.includes('--reels');
const zoek = args.includes('--zoek');
const chat = args.includes('--chat');
const lijst = args.includes('--lijst');
const bord = args.includes('--bord');
const kaart = args.includes('--kaart');
const light = args.includes('--light');
const vroeg = args.includes('--vroeg');
const strip = args.includes('--strip');
const rij = args.includes('--rij');
const overstap = args.includes('--overstap');
const rondje = args.includes('--rondje');
const vraag = args.includes('--vraag');
const droog = args.includes('--droog');
const laad = args.includes('--laad');
const klok = args.includes('--klok');
const plek = args.includes('--plek');
const slagboom = args.includes('--slagboom');
const moment = args.includes('--moment');
const maand = args.includes('--maand');
const pass = args.includes('--pass');
const trap = args.includes('--trap');
const veiligF = args.includes('--veilig');
const prijsF = args.includes('--prijs');
const weerF = args.includes('--weer');
const resF = args.includes('--res');
const filmF = args.includes('--film');
const aboF = args.includes('--abo');
const betaalF = args.includes('--betaal');
const cruqF = args.includes('--cruq');
const wanted = args.filter((a) => !a.startsWith('--'));
const prefixes = cruqF ? ['Cruq-', 'CruqYT-'] : betaalF ? ['Betaal-', 'BetaalYT-'] : aboF ? ['Abo-', 'AboYT-'] : filmF ? ['Film-', 'FilmYT-'] : resF ? ['Res-', 'ResYT-'] : weerF ? ['Weer-', 'WeerYT-'] : prijsF ? ['Prijs-', 'PrijsYT-'] : veiligF ? ['Veilig-', 'VeiligYT-'] : trap ? ['Trap-', 'TrapYT-'] : pass ? ['Pass-', 'PassYT-'] : maand ? ['Maand-', 'MaandYT-'] : moment ? ['Moment-', 'MomentYT-'] : slagboom ? ['Slagboom-', 'SlagboomYT-'] : plek ? ['Plek-', 'PlekYT-'] : klok ? ['Klok-', 'KlokYT-'] : laad ? ['Laad-', 'LaadYT-'] : droog ? ['Droog-', 'DroogYT-'] : vraag ? ['Vraag-', 'VraagYT-'] : rondje ? ['Rondje-', 'RondjeYT-'] : overstap ? ['Overstap-', 'OverstapYT-'] : rij ? ['Rij-', 'RijYT-'] : strip ? ['Strip-', 'StripYT-'] : vroeg ? ['Vroeg-', 'VroegYT-'] : light ? ['Light-'] : kaart ? ['Kaart-', 'KaartYT-'] : bord ? ['Bord-', 'BordYT-'] : lijst ? ['Lijst-', 'LijstYT-'] : chat ? ['Chat-', 'ChatYT-'] : zoek ? ['Zoek-', 'ZoekYT-'] : [reels ? 'Reel-' : 'Spot-'];
const dirFor = (p) => ({'Spot-': 'locaties', 'Reel-': 'reels', 'Zoek-': 'zoek', 'ZoekYT-': 'zoek-youtube', 'Chat-': 'chat', 'ChatYT-': 'chat-youtube', 'Lijst-': 'lijstje', 'LijstYT-': 'lijstje-youtube', 'Bord-': 'bordje', 'BordYT-': 'bordje-youtube', 'Kaart-': 'kaartje', 'KaartYT-': 'kaartje-youtube', 'Light-': 'amsterdam-light', 'Vroeg-': 'vroegboeken', 'VroegYT-': 'vroegboeken-youtube', 'Strip-': 'strippenkaart', 'StripYT-': 'strippenkaart-youtube', 'Rij-': 'rijroute', 'RijYT-': 'rijroute-youtube', 'Overstap-': 'overstap', 'OverstapYT-': 'overstap-youtube', 'Rondje-': 'rondje', 'RondjeYT-': 'rondje-youtube', 'Vraag-': 'vraag', 'VraagYT-': 'vraag-youtube', 'Droog-': 'droog', 'DroogYT-': 'droog-youtube', 'Laad-': 'laden', 'LaadYT-': 'laden-youtube', 'Klok-': 'klok', 'KlokYT-': 'klok-youtube', 'Plek-': 'plekken', 'PlekYT-': 'plekken-youtube', 'Slagboom-': 'slagboom', 'SlagboomYT-': 'slagboom-youtube', 'Moment-': 'momentje', 'MomentYT-': 'momentje-youtube', 'Maand-': 'maandrekening', 'MaandYT-': 'maandrekening-youtube', 'Pass-': 'passrekening', 'PassYT-': 'passrekening-youtube', 'Trap-': 'zonder-trappen', 'TrapYT-': 'zonder-trappen-youtube', 'Veilig-': 'veilig', 'VeiligYT-': 'veilig-youtube', 'Prijs-': 'raad-de-prijs', 'PrijsYT-': 'raad-de-prijs-youtube', 'Weer-': 'weerbericht', 'WeerYT-': 'weerbericht-youtube', 'Res-': 'reserveren', 'ResYT-': 'reserveren-youtube', 'Film-': 'filmavond', 'FilmYT-': 'filmavond-youtube', 'Abo-': 'welk-abonnement', 'AboYT-': 'welk-abonnement-youtube', 'Betaal-': 'zo-betaal-je', 'BetaalYT-': 'zo-betaal-je-youtube', 'Cruq-': 'cruquius-9-euro', 'CruqYT-': 'cruquius-9-euro-youtube'})[p];

let browserExecutable = process.env.BROWSER_EXECUTABLE ?? null;
if (!browserExecutable && existsSync('/opt/pw-browsers')) {
  const dir = readdirSync('/opt/pw-browsers').find((d) => d.startsWith('chromium-'));
  if (dir) browserExecutable = join('/opt/pw-browsers', dir, 'chrome-linux64', 'chrome');
}

const serveUrl = await bundle({entryPoint: join(root, 'src', 'index.ts'), publicDir: join(root, 'public')});
const prefixOf = (id) => prefixes.find((p) => id.startsWith(p));
const comps = (await getCompositions(serveUrl, {browserExecutable})).filter(
  (c) => prefixOf(c.id) && (!wanted.length || wanted.includes(c.id.slice(prefixOf(c.id).length))),
);

for (const composition of comps) {
  const prefix = prefixOf(composition.id);
  const slug = composition.id.slice(prefix.length);
  const outDir = join(root, 'out', dirFor(prefix));
  mkdirSync(outDir, {recursive: true});
  const outputLocation = join(outDir, `${slug}.mp4`);
  await renderMedia({
    composition,
    serveUrl,
    codec: 'h264',
    crf: 20,
    // Search spots render in one tab: with several tabs Chrome sometimes dropped the CTA button or a card in a frame.
    concurrency: zoek || chat || lijst || bord || kaart || light || vroeg || strip || rij || overstap || rondje || vraag ? 1 : null,
    outputLocation,
    browserExecutable,
    chromiumOptions: {gl: 'swangle'},
    onProgress: () => {},
  });
  console.log(`\n-> ${outputLocation}`);
}
