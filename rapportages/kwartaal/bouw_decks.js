// Builds one marketing presentation per reserveerlocatie from data/<kwartaal>.json.
//
//   node bouw_decks.js Q4-2026                 alle 15 locaties -> out/Q4-2026/
//   node bouw_decks.js Q4-2026 plantage        alleen Parking Plantage
//   node bouw_decks.js Q4-2026-voorbeeld plantage
//
// Ontbrekende cijfers komen als "n.b." in het deck en staan per locatie in out/<kwartaal>/ONTBREEKT.md.
const fs = require("fs");
const path = require("path");
const pptxgen = require("pptxgenjs");
const sharp = require("sharp");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const fa = require("react-icons/fa6");

const HIER = __dirname;
const A = (...p) => path.join(HIER, "assets", ...p);

// ParkingYou-huisstijl (handboek 1.3) plus twee functionele kleuren voor stijging en daling.
const THEMA = {
  name: "ParkingYou",
  headFontFace: "Calibri",
  bodyFontFace: "Calibri",
  colors: {
    dk1: "1D1D1B", lt1: "FFFFFF", dk2: "1A3580", lt2: "F2F5FA",
    accent1: "1A3580", accent2: "32B9CD", accent3: "F08300", accent4: "097BAE", accent5: "1B8A5A", accent6: "AEAEAE",
    hlink: "097BAE", folHlink: "1A3580",
  },
};
const K = THEMA.colors;
const LICHTBLAUW = "C9D3EA"; // vorig kwartaal in grafieken
const TEKST2 = "5B6275"; // bijschriften op wit
const ROOD = "C2410C";

// ------------------------------------------------------------------ opmaak van getallen
const nl = (v, dec = 0) => v.toLocaleString("nl-NL", { minimumFractionDigits: dec, maximumFractionDigits: dec });
const leeg = (v) => v === null || v === undefined || Number.isNaN(v);
const n = (v) => (leeg(v) ? "n.b." : nl(Math.round(v)));
const euro = (v, dec = 0) => (leeg(v) ? "n.b." : `€ ${nl(v, dec)}`);
const procent = (v, dec = 1) => (leeg(v) ? "n.b." : `${nl(v, dec)}%`);
const deel = (a, b) => (leeg(a) || leeg(b) || b === 0 ? null : a / b);
const som = (...v) => (v.every(leeg) ? null : v.reduce((s, x) => s + (leeg(x) ? 0 : x), 0));

// Δ als tekstruns: "▲ 16%" in groen of "▼ 4%" in rood, plus de vergelijking in grijs
function deltaRuns(d, tegen, grootte = 12) {
  if (leeg(d)) return [{ text: `vergelijking ${tegen}: n.b.`, options: { color: K.accent6, fontSize: grootte } }];
  const op = d >= 0;
  const waarde = Math.abs(d) < 10 ? nl(Math.abs(d), 1) : nl(Math.round(Math.abs(d)));
  return [
    { text: `${op ? "▲" : "▼"} ${waarde}%`, options: { color: op ? K.accent5 : ROOD, bold: true, fontSize: grootte } },
    { text: `  t.o.v. ${tegen}`, options: { color: TEKST2, fontSize: grootte } },
  ];
}

// ------------------------------------------------------------------ iconen
const iconCache = {};
async function icoon(naam, kleur = "FFFFFF") {
  const sleutel = naam + kleur;
  if (!iconCache[sleutel]) {
    const svg = renderToStaticMarkup(React.createElement(fa[naam], { color: `#${kleur}`, size: 256 }));
    const png = await sharp(Buffer.from(svg)).png().toBuffer();
    iconCache[sleutel] = "image/png;base64," + png.toString("base64");
  }
  return iconCache[sleutel];
}

// icoon in een gekleurde cirkel
async function icoonRond(slide, naam, x, y, d, achtergrond, kleur = "FFFFFF", objectName = "icoon") {
  slide.addShape("ellipse", { x, y, w: d, h: d, fill: { color: achtergrond }, line: { color: achtergrond }, objectName: `${objectName} cirkel` });
  const i = d * 0.5;
  slide.addImage({ data: await icoon(naam, kleur), x: x + (d - i) / 2, y: y + (d - i) / 2, w: i, h: i, objectName });
}

// ------------------------------------------------------------------ thema in het pptx-bestand zetten
// pptxgenjs schrijft altijd het Office-palet; hier komen de ParkingYou-kleuren in ppt/theme/theme1.xml.
async function zetThema(bestand) {
  const JSZip = require(require.resolve("jszip", { paths: [require.resolve("pptxgenjs")] }));
  const zip = await JSZip.loadAsync(fs.readFileSync(bestand));
  const deel = "ppt/theme/theme1.xml";
  const slots = ["dk1", "lt1", "dk2", "lt2", "accent1", "accent2", "accent3", "accent4", "accent5", "accent6", "hlink", "folHlink"];
  const schema = `<a:clrScheme name="${THEMA.name}">` + slots.map((s) => `<a:${s}><a:srgbClr val="${K[s]}"/></a:${s}>`).join("") + "</a:clrScheme>";
  let xml = await zip.file(deel).async("string");
  xml = xml.replace(/<a:clrScheme\b[\s\S]*?<\/a:clrScheme>/, schema).replace(/(<a:(?:theme|fontScheme)\b[^>]*?\bname=")[^"]*"/g, `$1${THEMA.name}"`);
  zip.file(deel, xml);
  for (const naam of Object.keys(zip.files)) {
    if (!naam.endsWith(".xml")) continue;
    const x = await zip.file(naam).async("string");
    const fout = x.match(/<a:srgbClr val="((?![0-9A-Fa-f]{6}")[^"]*)"/);
    if (fout) throw new Error(`${naam}: ongeldige kleur ${fout[1]} (schemakleur in een optie die alleen hex neemt)`);
    if (x.includes('<c:crossesAt val="autoZero"/>')) zip.file(naam, x.replaceAll('<c:crossesAt val="autoZero"/>', '<c:crosses val="autoZero"/>'));
  }
  // zonder mapregels in de ZIP (die geven problemen bij openen via OneDrive en SharePoint)
  const schoon = new JSZip();
  for (const [naam, f] of Object.entries(zip.files)) if (!f.dir) schoon.file(naam, await f.async("nodebuffer"), { createFolders: false });
  fs.writeFileSync(bestand, await schoon.generateAsync({ type: "nodebuffer", compression: "DEFLATE" }));
}

// ------------------------------------------------------------------ deck
async function bouwDeck(data, loc, uitMap) {
  const r = data.locaties[loc.slug];
  const ontbreekt = [];
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE"; // 13,33 x 7,5 inch
  pres.theme = { headFontFace: THEMA.headFontFace, bodyFontFace: THEMA.bodyFontFace };
  pres.title = `${loc.naam} marketing ${data.kwartaal}`;
  pres.author = "ParkingYou Marketing";
  pres.company = "ParkingYou";
  const C = pres.SchemeColor;
  const voet = `${loc.naam}  ·  Marketingrapportage ${data.kwartaal}`;
  const kw = data.kwartaal.split(" ")[0]; // "Q4"
  const vorigKort = data.vorig.split(" ")[0];
  const dekking = data.dekking.tekst ? ` (${data.dekking.tekst})` : "";

  // ---- layouts
  pres.defineSlideMaster({
    title: "PY Titel",
    background: { color: K.accent1 },
    objects: [
      { image: { x: 0.6, y: 6.55, w: 1.74, h: 0.48, path: A("logo-horizontal-white.png") } },
      { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 2.35, w: 6.7, h: 1.6, fontSize: 48, bold: true, color: C.background1, align: "left", valign: "bottom", margin: 0, fit: "shrink" }, text: "" } },
      { placeholder: { options: { name: "body", type: "body", x: 0.6, y: 4.05, w: 6.7, h: 0.6, fontSize: 20, color: C.accent2, align: "left", valign: "top", margin: 0 }, text: "" } },
    ],
  });
  pres.defineSlideMaster({
    title: "PY Inhoud",
    background: { color: K.lt1 },
    margin: [0.5, 0.6, 0.7, 0.6],
    objects: [
      { image: { x: 11.43, y: 6.92, w: 1.3, h: 0.36, path: A("logo-horizontal-color.png") } },
      { text: { text: voet, options: { x: 0.6, y: 6.92, w: 8, h: 0.36, fontSize: 10, color: C.accent6, valign: "middle", margin: 0 } } },
      { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.42, w: 10.6, h: 0.7, fontSize: 32, bold: true, color: C.accent1, align: "left", valign: "middle", margin: 0 }, text: "" } },
      { placeholder: { options: { name: "body", type: "body", x: 0.6, y: 1.1, w: 10.6, h: 0.42, fontSize: 15, color: C.accent4, align: "left", valign: "top", margin: 0 }, text: "" } },
    ],
    slideNumber: { x: 10.9, y: 6.92, w: 0.4, h: 0.36, fontSize: 10, color: C.accent6, align: "right" },
  });
  pres.defineSlideMaster({
    title: "PY Afsluiting",
    background: { color: K.accent1 },
    objects: [
      { image: { x: 5.79, y: 5.6, w: 1.74, h: 0.48, path: A("logo-horizontal-white.png") } },
      { placeholder: { options: { name: "title", type: "title", x: 1.5, y: 2.3, w: 10.33, h: 1.1, fontSize: 44, bold: true, color: C.background1, align: "center", valign: "middle", margin: 0 }, text: "" } },
      { placeholder: { options: { name: "body", type: "body", x: 1.5, y: 3.45, w: 10.33, h: 0.6, fontSize: 18, color: C.accent2, align: "center", valign: "top", margin: 0 }, text: "" } },
    ],
  });

  const label = (slide) => {
    // zichtbare markering zolang een deck niet klaar is voor de opdrachtgever
    const tekst = data.voorbeeld ? "VOORBEELDCIJFERS" : ontbreektNu() ? "CONCEPT · cijfers aanvullen" : null;
    if (!tekst) return;
    slide.addText(tekst, { x: 9.9, y: 0.12, w: 3.1, h: 0.3, fontSize: 10, bold: true, color: C.background1, align: "center", valign: "middle",
      shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.15, fill: { color: C.accent3 }, margin: 0, isTextBox: true, objectName: "status deck" });
  };
  // weten we vooraf of er iets ontbreekt? de kerncijfers bepalen het
  const ontbreektNu = () => !r.reserveringen || !r.ads.meta || !r.ads.google;
  const notitie = [`Bron reserveringen: Aeroparker-export${data.dekking.van ? ` (${data.dekking.van} t/m ${data.dekking.tm})` : ", nog niet aangeleverd"}.`,
    "Bron advertenties: invoer.xlsx, tabblad Advertenties (Meta Ads Manager en Google Ads).",
    "Vergelijkingen gaan over even lange periodes, op reserveringsdatum."].join("\n");

  // ================================================================ 1 titel
  pres.addSection({ title: "Opening" });
  let s = pres.addSlide({ masterName: "PY Titel", sectionTitle: "Opening" });
  s.addImage({ path: A(loc.slug, "cover.jpg"), x: 7.73, y: 0, w: 5.6, h: 7.5, objectName: "locatiefoto" });
  s.addText(`MARKETINGRAPPORTAGE  ·  ${data.kwartaal.toUpperCase()}`, { x: 0.6, y: 1.75, w: 6.7, h: 0.4, fontSize: 14, bold: true, color: C.accent2, charSpacing: 3, margin: 0, isTextBox: true });
  s.addText(loc.naam, { placeholder: "title" });
  s.addText(`${loc.stad}  ·  ${data.periode}`, { placeholder: "body" });
  // drie kenmerken van de locatie als pillen
  let px = 0.6;
  for (const k of loc.kenmerken.slice(0, 3)) {
    const w = 0.35 + k.length * 0.1;
    if (px + w > 7.3) break; // niet over de foto heen
    s.addText(k, { x: px, y: 4.95, w, h: 0.42, fontSize: 13, color: C.background1, align: "center", valign: "middle", margin: 0,
      shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.21, fill: { color: K.accent4 }, isTextBox: true, objectName: `kenmerk ${k}` });
    px += w + 0.15;
  }
  if (r.opdrachtgever) s.addText(`Opgesteld voor ${r.opdrachtgever}`, { x: 0.6, y: 5.6, w: 6.7, h: 0.35, fontSize: 13, color: C.background1, margin: 0, isTextBox: true });
  label(s);
  s.addNotes(notitie);

  // ================================================================ 2 in één oogopslag
  pres.addSection({ title: "Resultaten" });
  s = pres.addSlide({ masterName: "PY Inhoud", sectionTitle: "Resultaten" });
  s.addText(`${kw} in één oogopslag`, { placeholder: "title" });
  s.addText(`${data.periode}${dekking}, vergeleken met ${data.vorig} en ${data.vorigjaar}`, { placeholder: "body" });
  const meta = r.ads.meta || {}, google = r.ads.google || {};
  const adsNu = (m) => som(meta.nu && meta.nu[m], google.nu && google.nu[m]);
  const adsVorig = (m) => som(meta.vorig && meta.vorig[m], google.vorig && google.vorig[m]);
  const pctD = (a, b) => (leeg(a) || leeg(b) || b === 0 ? null : ((a - b) / b) * 100);
  const res = r.reserveringen || {}, omz = r.omzet || {};
  const tegels = [
    { icoon: "FaCalendarCheck", label: "Reserveringen", waarde: n(res.nu), d1: res.d_vorig, d2: res.d_jaar, bron: "Aeroparker" },
    { icoon: "FaEuroSign", label: "Omzet uit reserveringen", waarde: euro(omz.nu), d1: omz.d_vorig, d2: omz.d_jaar, bron: "Aeroparker, incl. btw" },
    { icoon: "FaEye", label: "Advertentieweergaven", waarde: n(adsNu("impressies")), d1: pctD(adsNu("impressies"), adsVorig("impressies")), bron: "Meta en Google Ads" },
    { icoon: "FaArrowPointer", label: "Klikken naar de locatiepagina", waarde: n(adsNu("klikken")), d1: pctD(adsNu("klikken"), adsVorig("klikken")), bron: "Meta en Google Ads" },
  ];
  for (const [i, t] of tegels.entries()) {
    const x = 0.6 + i * (2.85 + 0.25), y = 1.85;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: 2.85, h: 2.6, rectRadius: 0.12, fill: { color: C.background2 }, line: { color: K.lt2 }, objectName: `tegel ${t.label}` });
    await icoonRond(s, t.icoon, x + 0.25, y + 0.25, 0.55, K.accent1, "FFFFFF", `icoon ${t.label}`);
    s.addText(t.label, { x: x + 0.25, y: y + 0.9, w: 2.4, h: 0.35, fontSize: 13, color: TEKST2, margin: 0, isTextBox: true });
    const nb = t.waarde === "n.b.";
    if (nb) ontbreekt.push(`${t.label} (${t.bron})`);
    s.addText(t.waarde, { x: x + 0.25, y: y + 1.22, w: 2.5, h: 0.7, fontSize: t.waarde.length > 8 ? 30 : 38, bold: true, color: nb ? C.accent6 : C.accent1, margin: 0, valign: "middle", isTextBox: true, fit: "shrink" });
    const runs = deltaRuns(t.d1, vorigKort, 11);
    if (t.d2 !== undefined) {
      runs[runs.length - 1].options.breakLine = true;
      runs.push(...deltaRuns(t.d2, data.vorigjaar, 11));
    }
    s.addText(runs, { x: x + 0.25, y: y + 1.95, w: 2.5, h: 0.55, margin: 0, valign: "top", isTextBox: true, paraSpaceAfter: 2 });
  }
  // wat valt op
  const punten = [];
  if (r.hoogtepunt) punten.push(r.hoogtepunt);
  if (!leeg(res.nu) && !leeg(res.d_vorig)) {
    const richting = res.d_vorig >= 0 ? "meer" : "minder";
    punten.push(`${n(res.nu)} reserveringen: ${nl(Math.abs(Math.round(res.d_vorig)))}% ${richting} dan in ${data.vorig}` +
      (leeg(res.d_jaar) ? "." : ` en ${nl(Math.abs(Math.round(res.d_jaar)))}% ${res.d_jaar >= 0 ? "meer" : "minder"} dan in ${data.vorigjaar}.`));
  }
  const maandenNu = (r.maanden || []).filter((m) => m.kwartaal === "nu" && !leeg(m.n));
  if (maandenNu.length > 1) {
    const top = maandenNu.reduce((a, b) => (b.n > a.n ? b : a));
    punten.push(`Drukste maand: ${top.maand} met ${n(top.n)} reserveringen.`);
  }
  const totKan = (r.kanalen || []).reduce((t, k) => t + k.n, 0);
  const eigen = (r.kanalen || []).find((k) => k.naam === "Eigen website");
  if (totKan && eigen) punten.push(`${nl(Math.round((eigen.n / totKan) * 100))}% boekt rechtstreeks via parkingyou.nl.`);
  const conv = adsNu("conversies"), uitg = adsNu("uitgaven");
  if (!leeg(conv) && !leeg(uitg) && conv > 0) punten.push(`Online advertenties leverden ${n(conv)} reserveringen op, voor ${euro(uitg / conv, 2)} per reservering.`);
  if (!punten.length) punten.push("Hier komen de belangrijkste resultaten zodra de Aeroparker-export en de advertentiecijfers zijn ingelezen.");
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.6, y: 4.75, w: 12.15, h: 1.85, rectRadius: 0.12, fill: { color: C.accent1 }, line: { color: K.accent1 }, objectName: "wat valt op" });
  await icoonRond(s, "FaLightbulb", 0.85, 5.0, 0.55, K.accent2, K.accent1, "icoon wat valt op");
  s.addText("Wat valt op", { x: 1.6, y: 5.0, w: 4, h: 0.55, fontSize: 18, bold: true, color: C.background1, valign: "middle", margin: 0, isTextBox: true });
  s.addText(punten.slice(0, 3).map((p, i, arr) => ({ text: p, options: { bullet: { indent: 14 }, breakLine: i < arr.length - 1 } })),
    { x: 1.6, y: 5.55, w: 10.9, h: 0.95, fontSize: 14, color: C.background1, valign: "top", margin: 0, paraSpaceAfter: 3, isTextBox: true, fit: "shrink" });
  label(s);
  s.addNotes(notitie);

  // ================================================================ 3 reserveringen per maand + kanalen
  s = pres.addSlide({ masterName: "PY Inhoud", sectionTitle: "Resultaten" });
  s.addText("Reserveringen per maand", { placeholder: "title" });
  s.addText(`${data.vorig} (licht) en ${data.kwartaal} (donker)${dekking}, bron Aeroparker`, { placeholder: "body" });
  const maanden = r.maanden && r.maanden.length ? r.maanden : ["jul", "aug", "sep", "okt", "nov", "dec"].map((m, i) => ({ maand: m, kwartaal: i < 3 ? "vorig" : "nu", n: null }));
  const labels = maanden.map((m) => m.maand);
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 0.6, y: 1.75, w: 7.6, h: 4.9, rectRadius: 0.12, fill: { color: C.background1 }, line: { color: "E3E8F2" }, objectName: "kader grafiek" });
  if (maanden.some((m) => !leeg(m.n))) {
    s.addChart(pres.charts.BAR, [
      { name: data.vorig, labels, values: maanden.map((m) => (m.kwartaal === "vorig" && !leeg(m.n) ? m.n : 0)) },
      { name: data.kwartaal, labels, values: maanden.map((m) => (m.kwartaal === "nu" && !leeg(m.n) ? m.n : 0)) },
    ], {
      x: 0.8, y: 2.3, w: 7.2, h: 4.2, barDir: "col", barGrouping: "stacked", barGapWidthPct: 45,
      chartColors: [LICHTBLAUW, K.accent1], showLegend: false, showValue: true, dataLabelPosition: "inEnd",
      dataLabelFormatCode: "#,##0;;;", dataLabelColor: "FFFFFF", dataLabelFontSize: 12, dataLabelFontBold: true, dataLabelFontFace: "+mn-lt",
      catAxisLabelColor: TEKST2, catAxisLabelFontSize: 13, catAxisLabelFontFace: "+mn-lt", catAxisLineShow: false,
      valAxisHidden: true, valGridLine: { style: "none" }, catGridLine: { style: "none" }, objectName: "grafiek reserveringen per maand",
    });
  } else {
    ontbreekt.push("Reserveringen per maand (Aeroparker)");
    s.addText("Grafiek volgt na het inlezen van de Aeroparker-export", { x: 0.8, y: 3.8, w: 7.2, h: 0.6, fontSize: 16, color: C.accent6, align: "center", margin: 0, isTextBox: true });
  }
  // kanalen
  s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 8.5, y: 1.75, w: 4.25, h: 4.9, rectRadius: 0.12, fill: { color: C.background2 }, line: { color: K.lt2 }, objectName: "kader kanalen" });
  s.addText("Waar wordt geboekt", { x: 8.8, y: 1.95, w: 3.7, h: 0.4, fontSize: 18, bold: true, color: C.accent1, margin: 0, isTextBox: true });
  const kleurenKanaal = [K.accent1, K.accent2, K.accent3, K.accent4, K.accent6, "7C8DB5"];
  const kan = (r.kanalen || []).slice(0, 5);
  const rest = (r.kanalen || []).slice(5).reduce((t, k) => t + k.n, 0);
  if (rest) kan.push({ naam: "Overig", n: rest });
  if (kan.length) {
    s.addChart(pres.charts.DOUGHNUT, [{ name: "Kanalen", labels: kan.map((k) => k.naam), values: kan.map((k) => k.n) }], {
      x: 9.45, y: 2.4, w: 2.35, h: 2.35, holeSize: 62, chartColors: kleurenKanaal.slice(0, kan.length), showLegend: false,
      showValue: false, showPercent: false, showTitle: false, dataBorder: { pt: 1, color: "FFFFFF" }, objectName: "grafiek kanalen",
    });
    s.addText([{ text: procent(eigen && totKan ? (eigen.n / totKan) * 100 : null, 0), options: { fontSize: 22, bold: true, color: C.accent1, breakLine: true } },
      { text: "eigen site", options: { fontSize: 11, color: TEKST2 } }], { x: 9.45, y: 3.17, w: 2.35, h: 0.8, align: "center", valign: "middle", margin: 0, isTextBox: true });
    kan.forEach((k, i) => {
      const y = 4.95 + i * 0.3;
      s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: 8.8, y: y + 0.07, w: 0.16, h: 0.16, rectRadius: 0.04, fill: { color: kleurenKanaal[i] }, line: { color: kleurenKanaal[i] }, objectName: `legenda ${k.naam}` });
      s.addText(k.naam, { x: 9.05, y, w: 2.4, h: 0.3, fontSize: 12, color: C.text1, margin: 0, valign: "middle", isTextBox: true });
      s.addText(`${nl(Math.round((k.n / totKan) * 100))}%`, { x: 11.45, y, w: 1.0, h: 0.3, fontSize: 12, bold: true, color: C.text1, margin: 0, align: "right", valign: "middle", isTextBox: true });
    });
  } else {
    ontbreekt.push("Verdeling per boekingskanaal (Aeroparker)");
    s.addText("Volgt na het inlezen van de Aeroparker-export", { x: 8.8, y: 3.6, w: 3.7, h: 0.6, fontSize: 14, color: C.accent6, align: "center", margin: 0, isTextBox: true });
  }
  if (!leeg(r.besteding)) s.addText([{ text: "Gemiddelde besteding: ", options: { color: TEKST2 } }, { text: euro(r.besteding, 2), options: { bold: true, color: C.accent1 } }],
    { x: 0.9, y: 1.92, w: 5, h: 0.3, fontSize: 13, margin: 0, isTextBox: true });
  label(s);
  s.addNotes(notitie);

  // ================================================================ 4 online advertenties
  s = pres.addSlide({ masterName: "PY Inhoud", sectionTitle: "Resultaten" });
  s.addText("Van advertentie naar reservering", { placeholder: "title" });
  s.addText(`Meta (Facebook en Instagram) en Google Ads samen, ${data.kwartaal}`, { placeholder: "body" });
  const trap = [
    { label: "Weergaven", waarde: adsNu("impressies"), kleur: K.accent1, w: 6.0 },
    { label: "Klikken naar de locatiepagina", waarde: adsNu("klikken"), kleur: K.accent4, w: 4.9 },
    { label: "Reserveringen uit advertenties", waarde: adsNu("conversies"), kleur: K.accent2, w: 3.8 },
  ];
  const midden = 0.6 + 6.0 / 2;
  for (const [i, t] of trap.entries()) {
    const y = 1.85 + i * 1.45;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x: midden - t.w / 2, y, w: t.w, h: 1.1, rectRadius: 0.14, fill: { color: t.kleur }, line: { color: t.kleur }, objectName: `trechter ${t.label}` });
    s.addText([{ text: n(t.waarde), options: { fontSize: 28, bold: true, color: i === 2 ? C.accent1 : C.background1, breakLine: true } },
      { text: t.label, options: { fontSize: 12, color: i === 2 ? C.accent1 : C.background1 } }],
    { x: midden - t.w / 2, y, w: t.w, h: 1.1, align: "center", valign: "middle", margin: 0, isTextBox: true });
    if (i > 0) {
      const ratio = deel(t.waarde, trap[i - 1].waarde);
      s.addText(`${i === 1 ? "klikratio" : "conversie"} ${procent(ratio === null ? null : ratio * 100)}`, { x: midden + 2.05, y: y - 0.37, w: 1.9, h: 0.3, fontSize: 11, italic: true, color: TEKST2, margin: 0, isTextBox: true });
    }
  }
  if (leeg(adsNu("impressies"))) ontbreekt.push("Advertentiecijfers Meta en Google (invoer.xlsx, tabblad Advertenties)");
  // tabel per kanaal
  const kop = (t) => ({ text: t, options: { bold: true, color: C.background1, fill: { color: K.accent1 }, fontSize: 13, valign: "middle" } });
  const cel = (t, opts = {}) => ({ text: t, options: { fontSize: 13, color: C.text1, valign: "middle", ...opts } });
  const metriek = (kanaal, m, opmaak) => {
    const nu = kanaal.nu && kanaal.nu[m], v = kanaal.vorig && kanaal.vorig[m];
    const d = pctD(nu, v);
    return [{ text: opmaak(nu), options: { bold: true, fontSize: 13, color: leeg(nu) ? K.accent6 : K.dk1, breakLine: true } },
      { text: leeg(d) ? " " : `${d >= 0 ? "▲" : "▼"} ${nl(Math.round(Math.abs(d)))}%`, options: { fontSize: 10, color: leeg(d) ? K.accent6 : d >= 0 ? K.accent5 : ROOD } }];
  };
  const kpr = (kanaal) => ({ nu: { kpr: deel(kanaal.nu && kanaal.nu.uitgaven, kanaal.nu && kanaal.nu.conversies) }, vorig: { kpr: deel(kanaal.vorig && kanaal.vorig.uitgaven, kanaal.vorig && kanaal.vorig.conversies) } });
  const rijen = [
    ["Budget", "uitgaven", (v) => euro(v)],
    ["Weergaven", "impressies", n],
    ["Klikken", "klikken", n],
    ["Reserveringen", "conversies", n],
  ];
  const tabel = [[kop(""), kop("Meta"), kop("Google")]];
  for (const [naam, m, f] of rijen) tabel.push([cel(naam, { color: TEKST2 }), { text: metriek(meta, m, f), options: { valign: "middle" } }, { text: metriek(google, m, f), options: { valign: "middle" } }]);
  // kosten per reservering: lager is beter, dus de pijl kleurt omgekeerd
  const kprCel = (k) => {
    const x = kpr(k), d = pctD(x.nu.kpr, x.vorig.kpr);
    return { text: [{ text: euro(x.nu.kpr, 2), options: { bold: true, fontSize: 13, color: leeg(x.nu.kpr) ? K.accent6 : K.dk1, breakLine: true } },
      { text: leeg(d) ? " " : `${d >= 0 ? "▲" : "▼"} ${nl(Math.round(Math.abs(d)))}%`, options: { fontSize: 10, color: leeg(d) ? K.accent6 : d <= 0 ? K.accent5 : ROOD } }], options: { valign: "middle" } };
  };
  tabel.push([cel("Kosten per reservering", { color: TEKST2 }), kprCel(meta), kprCel(google)]);
  s.addTable(tabel, { x: 7.35, y: 1.85, w: 5.4, colW: [2.2, 1.6, 1.6], rowH: [0.45, 0.72, 0.72, 0.72, 0.72, 0.72], border: { type: "solid", pt: 0.75, color: "E3E8F2" },
    fill: { color: C.background1 }, fontFace: THEMA.bodyFontFace, margin: [0.04, 0.12, 0.04, 0.12], objectName: "tabel per kanaal" });
  s.addText(`Pijlen: verschil met ${data.vorig}. Reserveringen zoals Meta en Google ze meten (conversies).`, { x: 7.35, y: 6.3, w: 5.4, h: 0.3, fontSize: 10, color: TEKST2, margin: 0, isTextBox: true });
  label(s);
  s.addNotes(notitie);

  // ================================================================ 5 online uitingen
  pres.addSection({ title: "Uitingen" });
  s = pres.addSlide({ masterName: "PY Inhoud", sectionTitle: "Uitingen" });
  s.addText("Uitingen online", { placeholder: "title" });
  s.addText(`Wat er in ${data.kwartaal} online te zien was, en wat er klaarstaat`, { placeholder: "body" });
  const tw = 4.45 * (420 / 798);
  s.addImage({ path: A(loc.slug, "reel-hook.png"), x: 0.75, y: 1.75, w: tw, h: 4.45, objectName: "reel openingsbeeld", altText: "Locatiespot: openingsbeeld" });
  s.addImage({ path: A(loc.slug, "reel-feiten.png"), x: 0.75 + tw + 0.3, y: 1.75, w: tw, h: 4.45, objectName: "reel feitenbeeld", altText: "Locatiespot: prijs en kenmerken" });
  s.addText(`Locatiespot uit een serie van ${loc.videos} video's voor ${loc.naam}`, { x: 0.6, y: 6.3, w: 5.6, h: 0.3, fontSize: 11, italic: true, color: TEKST2, margin: 0, isTextBox: true, align: "center" });
  const online = r.uitingen.filter((u) => (u.soort || "").toLowerCase() === "online").slice(0, 4);
  if (!online.length) ontbreekt.push("Online uitingen (invoer.xlsx, tabblad Uitingen)");
  const statusKleur = (st) => (/(live|uitgevoerd|afgerond)/i.test(st || "") ? K.accent5 : /lopend/i.test(st || "") ? K.accent4 : K.accent3);
  const kaartH = online.length > 3 ? 1.05 : 1.4;
  for (const [i, u] of online.entries()) {
    const y = 1.75 + i * (kaartH + 0.15), x = 6.55;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w: 6.2, h: kaartH, rectRadius: 0.1, fill: { color: C.background2 }, line: { color: K.lt2 }, objectName: `uiting ${i + 1}` });
    s.addText(u.status || "status?", { x: x + 4.7, y: y + 0.15, w: 1.3, h: 0.32, fontSize: 10, bold: true, color: C.background1, align: "center", valign: "middle", margin: 0,
      shape: pres.shapes.ROUNDED_RECTANGLE, rectRadius: 0.16, fill: { color: statusKleur(u.status) }, isTextBox: true });
    s.addText([{ text: u.uiting || "", options: { bold: true, fontSize: 14, color: C.accent1, breakLine: true } },
      { text: [u.kanaal, u.periode].filter(Boolean).join("  ·  "), options: { fontSize: 11, color: TEKST2, breakLine: !!u.resultaat } },
      ...(u.resultaat ? [{ text: u.resultaat, options: { fontSize: 12, bold: true, color: C.accent5 } }] : [])],
    { x: x + 0.25, y: y + 0.1, w: 4.4, h: kaartH - 0.2, valign: "middle", margin: 0, isTextBox: true, fit: "shrink" });
  }
  label(s);
  s.addNotes(notitie);

  // ================================================================ 6 op locatie (alleen als er iets is)
  const opLocatie = r.uitingen.filter((u) => (u.soort || "").toLowerCase() === "op locatie");
  if (opLocatie.length) {
    s = pres.addSlide({ masterName: "PY Inhoud", sectionTitle: "Uitingen" });
    s.addText("Zichtbaar op locatie", { placeholder: "title" });
    s.addText("Borden, stickers en partneruitingen op en rond de parking", { placeholder: "body" });
    const t = [[kop("Uiting"), kop("Plek"), kop("Periode"), kop("Status")]];
    for (const u of opLocatie.slice(0, 7)) t.push([cel(u.uiting || "", { bold: true, color: K.accent1 }), cel(u.kanaal || ""), cel(u.periode || ""),
      cel(u.status || "", { bold: true, color: statusKleur(u.status) })]);
    s.addTable(t, { x: 0.6, y: 1.75, w: 8.1, colW: [3.0, 2.5, 1.5, 1.1], rowH: 0.5, border: { type: "solid", pt: 0.75, color: "E3E8F2" },
      fill: { color: C.background1 }, fontFace: THEMA.bodyFontFace, margin: [0.04, 0.12, 0.04, 0.12], objectName: "tabel op locatie" });
    s.addImage({ path: A(loc.slug, "cover.jpg"), x: 9.0, y: 1.75, w: 3.75, h: 4.85, sizing: { type: "cover", w: 3.75, h: 4.85 }, objectName: "foto locatie" });
    label(s);
    s.addNotes(notitie);
  }

  // ================================================================ 7 vervolgacties
  pres.addSection({ title: "Vervolg" });
  s = pres.addSlide({ masterName: "PY Inhoud", sectionTitle: "Vervolg" });
  s.addText("Vervolgacties", { placeholder: "title" });
  s.addText("Wat doorloopt en wat we voor het volgende kwartaal plannen", { placeholder: "body" });
  for (const [i, [status, ic, kleur]] of [["Lopend", "FaClock", K.accent4], ["Gepland", "FaRegCalendar", K.accent3]].entries()) {
    const x = 0.6 + i * 6.2;
    const items = r.acties.filter((a) => (a.status || "").toLowerCase() === status.toLowerCase()).map((a) => a.actie).filter(Boolean).slice(0, 6);
    const meeste = Math.max(1, ...["lopend", "gepland"].map((st) => r.acties.filter((a) => (a.status || "").toLowerCase() === st).length));
    const kolomH = Math.min(4.85, 1.6 + Math.min(meeste, 6) * 0.62);
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 1.75, w: 5.95, h: kolomH, rectRadius: 0.12, fill: { color: C.background2 }, line: { color: K.lt2 }, objectName: `kolom ${status}` });
    await icoonRond(s, ic, x + 0.3, 2.0, 0.6, kleur, "FFFFFF", `icoon ${status}`);
    s.addText(status, { x: x + 1.1, y: 2.0, w: 4, h: 0.6, fontSize: 22, bold: true, color: C.accent1, valign: "middle", margin: 0, isTextBox: true });
    s.addText(items.length ? items.map((t, j) => ({ text: t, options: { bullet: { indent: 16 }, breakLine: j < items.length - 1 } })) : [{ text: "Nog in te vullen", options: { color: K.accent6 } }],
      { x: x + 0.35, y: 2.85, w: 5.3, h: kolomH - 1.25, fontSize: 15, color: C.text1, valign: "top", margin: 0, paraSpaceAfter: 9, isTextBox: true, fit: "shrink" });
  }
  label(s);

  // ================================================================ 8 afsluiting
  s = pres.addSlide({ masterName: "PY Afsluiting", sectionTitle: "Vervolg" });
  s.addText("Vragen of ideeën?", { placeholder: "title" });
  s.addText("marketing@parkingyou.nl  ·  www.parkingyou.nl", { placeholder: "body" });

  const bestand = path.join(uitMap, `${loc.naam.replace(/[^A-Za-z0-9]+/g, "_").replace(/_+$/, "")}_Marketing_${data.code}${data.voorbeeld ? "_VOORBEELD" : ""}.pptx`);
  await pres.writeFile({ fileName: bestand });
  await zetThema(bestand);
  return { bestand, ontbreekt };
}

async function main() {
  const [code, alleen] = process.argv.slice(2);
  if (!code) throw new Error("Gebruik: node bouw_decks.js Q4-2026 [slug]");
  const data = JSON.parse(fs.readFileSync(path.join(HIER, "data", `${code}.json`), "utf8"));
  const locaties = JSON.parse(fs.readFileSync(path.join(HIER, "locaties.json"), "utf8")).filter((l) => !alleen || l.slug === alleen);
  if (!locaties.length) throw new Error(`Onbekende locatie: ${alleen}`);
  const uitMap = path.join(HIER, "out", code);
  fs.mkdirSync(uitMap, { recursive: true });
  const verslag = [`# Ontbrekende cijfers ${data.kwartaal}`, "", `Gemaakt ${new Date().toISOString().slice(0, 10)} uit data/${code}.json.`, ""];
  for (const loc of locaties) {
    const { bestand, ontbreekt } = await bouwDeck(data, loc, uitMap);
    console.log(`${path.basename(bestand)}${ontbreekt.length ? `  (${ontbreekt.length} punten ontbreken)` : ""}`);
    verslag.push(`## ${loc.naam}`, "", ...(ontbreekt.length ? ontbreekt.map((o) => `- ${o}`) : ["Compleet."]), "");
  }
  fs.writeFileSync(path.join(uitMap, "ONTBREEKT.md"), verslag.join("\n"));
}

main().catch((e) => { console.error(e); process.exit(1); });
