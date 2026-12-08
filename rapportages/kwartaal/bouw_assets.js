// Prepares everything the decks need that does not change per quarter:
//   locaties.json            the 15 reserveerlocaties (from remotion/src/locaties.ts)
//   assets/logo-*.png        logos from svg/atom
//   assets/<slug>/cover.jpg  location photo cropped for the cover
//   assets/<slug>/reel-*.png frames of the location reel in a phone frame
//
// Run from this folder: node bouw_assets.js
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const sharp = require("sharp");

const ROOT = path.resolve(__dirname, "../..");
const ASSETS = path.join(__dirname, "assets");

// Aeroparker writes the location in "Parkeerlocatie"; the product code is the fallback.
const AEROPARKER = {
  plantage: { namen: ["Plantage"], codes: ["PLA", "LAN"] },
  cruquius: { namen: ["Cruquius"], codes: ["CRU"] },
  zeeburgerkade: { namen: ["Zeeburgerkade"], codes: ["ZEE", "ZBK"] },
  "bos-en-lommerplantsoen": { namen: ["Bos en Lommer"], codes: ["BEL"] },
  hofplein: { namen: ["Hofplein"], codes: ["HOF"] },
  "shopping-center": { namen: ["Shopping Center"], codes: ["SCR"] },
  europoint: { namen: ["Europoint"], codes: ["EUR"] },
  maashaven: { namen: ["Maashaven"], codes: ["MAA", "MHV"] },
  "td-gebouw": { namen: ["TD-Gebouw", "TD Gebouw"], codes: ["TDG"] },
  "philips-stadion": { namen: ["Philips Stadion", "Stadion"], codes: ["PSV", "PHS"] },
  "philips-bedrijfsschool": { namen: ["Bedrijfsschool"], codes: ["BSG"] },
  "dll-garage": { namen: ["DLL Garage"], codes: ["DLL Garage"] },
  "dll-parkeerdek": { namen: ["DLL Parkeerdek"], codes: ["DLL Parkeerdek"] },
  evoluon: { namen: ["Evoluon"], codes: ["EVO"] },
  "at-the-park": { namen: ["At the Park"], codes: ["ATP", "RIJ"] },
};

function laadLocaties() {
  const ts = require(path.join(execFileSync("npm", ["root", "-g"]).toString().trim(), "typescript"));
  const bron = fs.readFileSync(path.join(ROOT, "remotion/src/locaties.ts"), "utf8");
  const js = ts.transpileModule(bron, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
  const mod = { exports: {} };
  new Function("module", "exports", "require", js)(mod, mod.exports, require);
  return mod.exports.locaties.filter((l) => mod.exports.RESERVEERBAAR.has(l.id));
}

function aantalVideos() {
  // video count per location from the Meta campaign plan
  const csv = fs.readFileSync(path.join(ROOT, "campagnes/meta/campagneplan-per-locatie.csv"), "utf8").trim().split("\n");
  const kop = csv[0].split(",");
  const out = {};
  for (const regel of csv.slice(1)) {
    const velden = regel.match(/("([^"]|"")*"|[^,]*)(,|$)/g).map((v) => v.replace(/,$/, "").replace(/^"|"$/g, "").replace(/""/g, '"'));
    const rij = Object.fromEntries(kop.map((k, i) => [k, velden[i]]));
    const series = rij.video_9x16.split(" | ");
    out[rij.slug] = { adset: rij.adset, videos: series.length, series };
  }
  return out;
}

async function logo(naam) {
  const svg = fs.readFileSync(path.join(ROOT, "svg/atom", `${naam}.svg`));
  await sharp(svg, { density: 600 }).png().toFile(path.join(ASSETS, `${naam.replace("py-atom-", "")}.png`));
}

// Phone frame around a 9:16 frame, rounded screen corners.
async function telefoon(bron, doel) {
  const W = 420, H = 798, R = 50, PAD = 15;
  const sw = W - 2 * PAD, sh = Math.round((sw * 16) / 9);
  const top = Math.round((H - sh) / 2);
  const mask = Buffer.from(`<svg width="${sw}" height="${sh}"><rect width="${sw}" height="${sh}" rx="${R - PAD}" ry="${R - PAD}"/></svg>`);
  const scherm = await sharp(bron).resize(sw, sh, { fit: "cover" }).composite([{ input: mask, blend: "dest-in" }]).png().toBuffer();
  const kast = Buffer.from(`<svg width="${W}" height="${H}"><rect width="${W}" height="${H}" rx="${R}" ry="${R}" fill="#1D1D1B"/></svg>`);
  await sharp(kast).composite([{ input: scherm, left: PAD, top }]).png({ compressionLevel: 9, palette: true, quality: 90 }).toFile(doel);
}

async function main() {
  fs.mkdirSync(ASSETS, { recursive: true });
  for (const n of ["py-atom-logo-horizontal-white", "py-atom-logo-horizontal-color", "py-atom-logo-beeldmerk-white", "py-atom-logo-beeldmerk-color"]) await logo(n);

  const plan = aantalVideos();
  const locaties = laadLocaties().map((l) => ({
    slug: l.slug,
    id: l.id,
    naam: `Parking ${l.naam}`,
    stad: l.stad,
    kenmerken: l.kenmerken.map(([a, b]) => `${a} ${b}`),
    prijs: `${l.prijs.vanaf ? "vanaf " : ""}${l.prijs.bedrag} ${l.prijs.eenheid}`,
    url: l.url,
    aeroparker: AEROPARKER[l.slug],
    meta_adset: plan[l.slug] ? plan[l.slug].adset : null,
    videos: plan[l.slug] ? plan[l.slug].videos : 0,
    videoseries: plan[l.slug] ? plan[l.slug].series : [],
  }));
  const zonder = locaties.filter((l) => !l.aeroparker).map((l) => l.slug);
  if (zonder.length) throw new Error(`Geen Aeroparker-koppeling voor: ${zonder.join(", ")}`);
  fs.writeFileSync(path.join(__dirname, "locaties.json"), JSON.stringify(locaties, null, 2) + "\n");

  const tmp = fs.mkdtempSync(path.join(require("os").tmpdir(), "reel-"));
  for (const l of locaties) {
    const map = path.join(ASSETS, l.slug);
    fs.mkdirSync(map, { recursive: true });
    // cover: right-hand panel of 5.6" x 7.5"
    await sharp(path.join(ROOT, "remotion/public/locaties", `${l.id}.jpg`))
      .resize(1120, 1500, { fit: "cover", position: "attention" })
      .jpeg({ quality: 85 })
      .toFile(path.join(map, "cover.jpg"));
    const reel = path.join(ROOT, "remotion/out/reels", `${l.slug}.mp4`);
    for (const [naam, t] of [["hook", "1.0"], ["feiten", "6.0"]]) {
      const frame = path.join(tmp, `${l.slug}-${naam}.png`);
      execFileSync("ffmpeg", ["-v", "error", "-y", "-ss", t, "-i", reel, "-frames:v", "1", frame]);
      await telefoon(frame, path.join(map, `reel-${naam}.png`));
    }
    console.log(`assets ${l.slug}`);
  }
  console.log(`${locaties.length} locaties -> locaties.json`);
}

main().catch((e) => { console.error(e); process.exit(1); });
