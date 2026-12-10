// Kerst 2026, statische posts voor voordeligparkeren.nl.
// Gebruik:  node build.mjs            (alle posts, feed 4:5 en story 9:16)
//           node build.mjs 03 07      (alleen deze nummers)
// Foto's:   zet fotos/NN-slug.jpg (of .jpeg, .png, .webp) neer en draai opnieuw.
//           Zonder foto rendert de post met een placeholder.
// Logo:     zet logo/voordeligparkeren.svg (of .png) neer om het gezette woordmerk te vervangen.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';

const require = createRequire(import.meta.url);
const {chromium} = require('playwright');

const DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(DIR, '../..');
const tokens = JSON.parse(fs.readFileSync(path.join(ROOT, 'tokens.json'), 'utf8'));
const BLAUW = tokens.colors['py-tok-color-blauw'].hex; // #1A3580
const AQUA = tokens.colors['py-tok-color-aqua'].hex; // #32B9CD

const posts = JSON.parse(fs.readFileSync(path.join(DIR, 'posts.json'), 'utf8'));
const only = process.argv.slice(2);

// Twee formaten uit hetzelfde ontwerp. Story houdt boven 250 px en onder 340 px vrij voor de Instagram-UI.
const FORMATS = {
  feed: {w: 1080, h: 1350, header: 150, logo: 44, kop: 106, sub: 54, padX: 72, padBottom: 92, gradFrom: 44},
  story: {w: 1080, h: 1920, header: 400, logo: 52, kop: 116, sub: 60, padX: 72, padBottom: 380, gradFrom: 42},
};



function findFile(dir, base) {
  for (const ext of ['jpg', 'jpeg', 'png', 'webp', 'svg']) {
    const p = path.join(DIR, dir, `${base}.${ext}`);
    if (fs.existsSync(p)) return p;
  }
  return null;
}

const fontsUrl = '../../../fonts';

function rel(p) {
  return path.relative(path.join(DIR, 'src'), p).split(path.sep).join('/');
}

function logoHtml(f) {
  const file = findFile('logo', 'voordeligparkeren');
  if (file) return `<img class="logo-img" src="${rel(file)}" alt="voordeligparkeren.nl">`;
  // Gezet woordmerk in Ubuntu, naar het logo van vorig jaar. Vervang door het officiële bestand als dat er is.
  const s = f.logo;
  return `<div class="logo" aria-label="voordeligparkeren.nl">
      <span class="lv">voordelig</span><span class="lp">parkeren.nl</span><sup>®</sup>
      <svg class="chev" viewBox="0 0 30 40" width="${s * 0.62}" height="${s * 0.83}" aria-hidden="true">
        <polygon points="0,0 13,0 30,20 17,20" fill="${AQUA}" opacity="0.65"/>
        <polygon points="17,20 30,20 13,40 0,40" fill="${AQUA}"/>
      </svg>
    </div>`;
}

function photoHtml(p) {
  const file = findFile('fotos', `${p.nr}-${p.slug}`) || findFile('fotos', p.nr);
  if (file) {
    return `<div class="photo" style="background-image:url('${rel(file)}');background-position:${p.focus || '50% 30%'}"></div>`;
  }
  return `<div class="photo placeholder">
      <div class="bokeh"></div>
      <div class="ph-box">
        <svg viewBox="0 0 48 40" width="64" height="54" aria-hidden="true"><path d="M6 10h8l4-6h12l4 6h8a2 2 0 0 1 2 2v22a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V12a2 2 0 0 1 2-2z" fill="none" stroke="#fff" stroke-width="2.4"/><circle cx="24" cy="22" r="8" fill="none" stroke="#fff" stroke-width="2.4"/></svg>
        <div class="ph-title">Foto plaatsen</div>
        <div class="ph-text">${p.foto}</div>
        <div class="ph-file">fotos/${p.nr}-${p.slug}.jpg</div>
      </div>
    </div>`;
}

function html(p, fmtName) {
  const f = FORMATS[fmtName];
  return `<!DOCTYPE html>
<html lang="nl">
<head>
<meta charset="utf-8">
<title>Kerst ${p.nr} ${p.slug} (${fmtName})</title>
<style>
  @font-face { font-family: 'Ubuntu'; font-weight: 400; src: url('${fontsUrl}/Ubuntu-Regular.ttf'); }
  @font-face { font-family: 'Ubuntu'; font-weight: 500; src: url('${fontsUrl}/Ubuntu-Medium.ttf'); }
  @font-face { font-family: 'Ubuntu'; font-weight: 700; src: url('${fontsUrl}/Ubuntu-Bold.ttf'); }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: ${f.w}px; height: ${f.h}px; overflow: hidden; }
  body { font-family: 'Ubuntu', sans-serif; background: #fff; position: relative; }
  .header { position: absolute; inset: 0 0 auto 0; height: ${f.header}px; background: #fff;
            display: flex; align-items: center; justify-content: center; z-index: 3; }
  ${fmtName === 'story' ? `.header { align-items: flex-end; padding-bottom: 70px; }` : ''}
  .logo { display: flex; align-items: center; color: ${BLAUW}; font-size: ${f.logo}px; letter-spacing: -0.01em; line-height: 1; }
  .logo .lv { font-weight: 700; }
  .logo .lp { font-weight: 400; }
  .logo sup { font-size: 0.3em; align-self: flex-start; margin: 0.15em 0.35em 0 0.08em; }
  .logo-img { height: ${f.logo * 1.25}px; width: auto; }
  .photo { position: absolute; left: 0; right: 0; top: ${f.header}px; bottom: 0;
           background-size: cover; background-repeat: no-repeat; }
  .placeholder { background: linear-gradient(180deg, #2a3550 0%, #3d4a66 45%, #5b6c84 100%); }
  .bokeh { position: absolute; inset: 0; opacity: 0.55;
    background:
      radial-gradient(circle at 12% 12%, rgba(255,196,120,.9) 0 34px, transparent 70px),
      radial-gradient(circle at 30% 22%, rgba(255,226,170,.7) 0 22px, transparent 52px),
      radial-gradient(circle at 78% 10%, rgba(255,210,140,.8) 0 40px, transparent 84px),
      radial-gradient(circle at 92% 30%, rgba(255,170,110,.6) 0 26px, transparent 60px),
      radial-gradient(circle at 6% 42%, rgba(150,210,255,.6) 0 30px, transparent 66px),
      radial-gradient(circle at 60% 6%, rgba(255,240,200,.6) 0 18px, transparent 44px),
      radial-gradient(circle at 46% 30%, rgba(255,200,130,.5) 0 28px, transparent 60px); }
  .ph-box { position: absolute; left: 50%; top: ${fmtName === 'story' ? 30 : 26}%; transform: translate(-50%, -50%);
            width: 640px; padding: 34px 40px; border: 3px dashed rgba(255,255,255,.8); border-radius: 28px;
            background: rgba(20,30,55,.35); color: #fff; text-align: center; }
  .ph-title { font-weight: 700; font-size: 34px; margin: 10px 0 10px; text-transform: uppercase; letter-spacing: 0.06em; }
  .ph-text { font-size: 26px; line-height: 1.35; opacity: .95; }
  .ph-file { margin-top: 16px; font-size: 22px; font-weight: 500; opacity: .75; }
  .fade { position: absolute; left: 0; right: 0; top: ${f.header}px; bottom: 0; z-index: 1;
    background: linear-gradient(180deg,
      rgba(50,185,205,0) ${f.gradFrom}%,
      rgba(50,185,205,.55) ${f.gradFrom + 18}%,
      rgba(66,190,208,.86) ${f.gradFrom + 34}%,
      rgba(80,196,212,.94) 100%); }
  .copy { position: absolute; left: ${f.padX}px; right: ${f.padX}px; bottom: ${f.padBottom}px; z-index: 2; color: #fff;
          text-shadow: 0 2px 28px rgba(10,45,90,.22); }
  .kop { font-weight: 700; font-size: ${f.kop}px; line-height: 0.98; letter-spacing: -0.012em; white-space: nowrap; }
  .sub { font-weight: 700; font-size: ${f.sub}px; line-height: 1.16; margin-top: ${Math.round(f.sub * 0.78)}px; white-space: nowrap; }
</style>
</head>
<body>
  <div class="header">${logoHtml(f)}</div>
  ${photoHtml(p)}
  <div class="fade"></div>
  <div class="copy">
    <div class="kop">${p.kop}</div>
    <div class="sub">${p.sub}</div>
  </div>
</body>
</html>
`;
}

for (const d of ['src', 'renders/feed', 'renders/story']) fs.mkdirSync(path.join(DIR, d), {recursive: true});

const browser = await chromium.launch();
const page = await browser.newPage({deviceScaleFactor: 1});
const todo = posts.filter((p) => !only.length || only.includes(p.nr));
const problems = [];

for (const p of todo) {
  for (const fmtName of Object.keys(FORMATS)) {
    const f = FORMATS[fmtName];
    const srcFile = path.join(DIR, 'src', `${p.nr}-${p.slug}-${fmtName}.html`);
    fs.writeFileSync(srcFile, html(p, fmtName));
    await page.setViewportSize({width: f.w, height: f.h});
    await page.goto(pathToFileURL(srcFile).href);
    await page.evaluate(() => document.fonts.ready);
    // Tekst mag niet buiten de marges lopen (Instagram snijdt het profielraster bij tot 3:4).
    const over = await page.evaluate((padX) => {
      const max = document.body.clientWidth - 2 * padX;
      return [...document.querySelectorAll('.kop, .sub')]
        .filter((el) => el.scrollWidth > max)
        .map((el) => `${el.className} ${el.scrollWidth}px > ${max}px`);
    }, f.padX);
    if (over.length) problems.push(`${p.nr} ${fmtName}: ${over.join(', ')}`);
    const out = path.join(DIR, 'renders', fmtName, `VP-Kerst-${p.nr}-${p.slug}.png`);
    await page.screenshot({path: out});
    console.log('render', path.relative(DIR, out));
  }
}

// Overzicht van de feedposts in een 3x3-raster.
if (!only.length) {
  const cells = posts
    .map((p) => `<img src="${pathToFileURL(path.join(DIR, 'renders/feed', `VP-Kerst-${p.nr}-${p.slug}.png`)).href}">`)
    .join('');
  await page.setViewportSize({width: 1080 * 3 / 2 + 80, height: 1350 * 3 / 2 + 80});
  await page.setContent(`<style>body{margin:0;background:#eef1f5;padding:20px;display:grid;
    grid-template-columns:repeat(3,540px);gap:20px}img{width:540px;height:675px;display:block}</style>${cells}`);
  await page.waitForTimeout(300);
  await page.screenshot({path: path.join(DIR, 'renders', 'overzicht-feed.png'), fullPage: true});
  console.log('render renders/overzicht-feed.png');
}

await browser.close();
if (problems.length) {
  console.log('\nTe breed:\n' + problems.join('\n'));
  process.exitCode = 1;
}
