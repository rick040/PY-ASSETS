// TradeTracker-banners ParkingYou (v1).
// Eén basisontwerp in zes formaten; locatie en doelgroep zijn alleen data (banners.json).
// Gebruik:  node build.mjs Hofplein hotel        (één locatie en doelgroep)
//           node build.mjs                       (alles wat in banners.json staat)
// Daarna:   python3 -I check.py                  (PNG naar RGB, JPG maken, checklist, banners.md)
//
// Huisstijl: alleen tokens.json, svg/atom/py-atom-logo-* en fonts/ (Ubuntu) uit deze repo.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath, pathToFileURL} from 'node:url';
import {createRequire} from 'node:module';

const require = createRequire(import.meta.url);
const {chromium} = require('playwright');

const DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(DIR, '../..');
const tokens = JSON.parse(fs.readFileSync(path.join(ROOT, 'tokens.json'), 'utf8'));
const data = JSON.parse(fs.readFileSync(path.join(DIR, 'banners.json'), 'utf8'));

const C = {
  blauw: tokens.colors['py-tok-color-blauw'].hex, // #1A3580
  aqua: tokens.colors['py-tok-color-aqua'].hex, // #32B9CD
  wit: tokens.colors['py-tok-color-wit'].hex, // #FFFFFF
};
const STOPS = tokens.gradients['py-tok-gradient-verloop'].stops;
const VERLOOP = `linear-gradient(90deg, ${STOPS.map((s) => `${s.hex} ${Math.round(s.offset * 100)}%`).join(', ')})`;

// Officiële logo-atoms, ongewijzigd ingeladen. Verhouding uit de viewBox.
const LOGO = {
  liggend: {file: 'py-atom-logo-horizontal-reverse.svg', ratio: 80.1 / 22.114},
  staand: {file: 'py-atom-logo-stacked-reverse.svg', ratio: 73.76 / 47.322},
  beeldmerk: {file: 'py-atom-logo-beeldmerk-reverse.svg', ratio: 14.583 / 17.59},
  watermerk: {file: 'py-atom-logo-beeldmerk-watermark.svg', ratio: 54.316 / 65.516},
};
const atom = (k) => path.relative(path.join(DIR, 'src'), path.join(ROOT, 'svg/atom', LOGO[k].file)).split(path.sep).join('/');
const logo = (k, h, extra = '') =>
  `<img class="logo" src="${atom(k)}" style="height:${h}px;width:${(h * LOGO[k].ratio).toFixed(2)}px;${extra}" alt="ParkingYou">`;
const watermerk = (h, css) =>
  `<img class="wm" src="${atom('watermerk')}" style="height:${h}px;width:${(h * LOGO.watermerk.ratio).toFixed(2)}px;${css}" alt="">`;

const fonts = path.relative(path.join(DIR, 'src'), path.join(ROOT, 'fonts')).split(path.sep).join('/');

const CSS = `
@font-face{font-family:Ubuntu;font-weight:400;src:url('${fonts}/Ubuntu-Regular.ttf')}
@font-face{font-family:Ubuntu;font-weight:500;src:url('${fonts}/Ubuntu-Medium.ttf')}
@font-face{font-family:Ubuntu;font-weight:700;src:url('${fonts}/Ubuntu-Bold.ttf')}
*{box-sizing:border-box;margin:0;padding:0}
html,body{background:#fff}
.b{position:relative;overflow:hidden;background:${C.blauw};font-family:Ubuntu,sans-serif;color:${C.wit};
   -webkit-font-smoothing:antialiased;text-rendering:geometricPrecision}
.strip{position:absolute;left:0;right:0;bottom:0;background:${VERLOOP}}
.wm{position:absolute;display:block}
.logo{display:block}
.t{white-space:nowrap;line-height:1.15}
.kop{font-weight:700;color:${C.wit}}
.sub{font-weight:400;color:${C.wit};text-wrap:balance}
.naam{font-weight:700;color:${C.wit}}
.cta{display:inline-block;background:${C.blauw};color:${C.wit};box-shadow:inset 0 0 0 2px ${C.wit};font-weight:700;white-space:nowrap;line-height:1}
.abs{position:absolute}
`;

const fill = (s, loc) => {
  if (Array.isArray(s)) return s.map((x) => fill(x, loc));
  return String(s).replace(/\{naam\}/g, loc.naam.replace(/ /g, '\u00a0')).replace(/\{stad\}/g, loc.stad).replace(/\{feit\}/g, loc.feit);
};

// ---------- layouts per formaat ----------
// Vaste plekken: logo links of boven, locatienaam in PY-Aqua, CTA rechts of onder: witte tekst met witte rand op PY-Blauw (11,3:1). Alle tekst wit; PY-Aqua alleen voor lijnen en strip,
// verloopstrip langs de onderrand.
const L = {
  '120x60': (t) => `
    <div class="b" style="width:120px;height:60px">
      <div class="abs" style="left:7px;top:9px">${logo('beeldmerk', 38)}</div>
      <div class="abs t naam fit" data-min="11" style="left:46px;top:9px;font-size:14px">${t.naam}</div>
      <div class="abs cta fit" data-min="11" style="left:46px;top:31px;font-size:11px;padding:4px 6px;border-radius:3px">${t.cta}</div>
      <div class="strip" style="height:3px"></div>
    </div>`,

  '468x60': (t) => `
    <div class="b" style="width:468px;height:60px">
      <div class="abs" style="left:12px;top:15px">${logo('liggend', 29)}</div>
      <div class="abs" style="left:136px;top:14px;width:1px;height:30px;background:${C.aqua}"></div>
      <div class="abs" style="left:150px;top:11px">
        <div class="t kop" style="font-size:16px">${t.kop}</div>
        <div class="t naam" style="font-size:14px;margin-top:3px">${t.sub}</div>
      </div>
      <div class="abs cta" style="right:12px;top:16px;font-size:14px;padding:7px 12px;border-radius:4px">${t.cta}</div>
      <div class="strip" style="height:3px"></div>
    </div>`,

  '728x90': (t) => `
    <div class="b" style="width:728px;height:90px">
      ${watermerk(150, 'right:150px;top:-20px')}
      <div class="abs" style="left:18px;top:24px">${logo('liggend', 40)}</div>
      <div class="abs" style="left:186px;top:22px;width:1px;height:44px;background:${C.aqua}"></div>
      <div class="abs" style="left:204px;top:18px">
        <div class="t kop" style="font-size:20px">${t.kop}</div>
        <div class="t naam" style="font-size:16px;margin-top:5px">${t.sub}</div>
      </div>
      <div class="abs cta" style="right:18px;top:26px;font-size:16px;padding:10px 16px;border-radius:5px">${t.cta}</div>
      <div class="strip" style="height:4px"></div>
    </div>`,

  '120x600': (t) => `
    <div class="b" style="width:120px;height:600px">
      ${watermerk(260, 'left:-40px;top:330px')}
      <div class="abs" style="left:14px;top:22px">${logo('staand', 59)}</div>
      <div class="abs" style="left:12px;top:140px;width:96px">
        ${t.kop.map((r) => `<div class="t kop" style="font-size:19px;line-height:1.2">${r}</div>`).join('')}
        <div style="width:28px;height:3px;background:${C.aqua};margin:16px 0 14px"></div>
        ${t.sub.map((r) => `<div class="t sub" style="font-size:15px;line-height:1.3">${r}</div>`).join('')}
        <div class="t naam fit" data-min="12" style="font-size:17px;margin-top:4px">${t.naam}</div>
      </div>
      <div class="abs cta" style="left:10px;right:10px;bottom:28px;text-align:center;font-size:13px;line-height:1.2;white-space:normal;padding:10px 4px;border-radius:4px">${t.cta}</div>
      <div class="strip" style="height:6px"></div>
    </div>`,

  '300x250': (t) => `
    <div class="b" style="width:300px;height:250px">
      ${watermerk(210, 'right:-46px;top:40px')}
      <div class="abs" style="left:20px;top:20px">${logo('liggend', 34)}</div>
      <div class="abs" style="left:20px;top:82px;width:260px">
        <div class="t kop" style="font-size:26px">${t.kop}</div>
        <div class="sub" style="font-size:15px;line-height:1.35;margin-top:8px;width:230px">${t.sub}</div>
      </div>
      <div class="abs cta" style="left:20px;bottom:26px;font-size:15px;padding:10px 16px;border-radius:5px">${t.cta}</div>
      <div class="strip" style="height:5px"></div>
    </div>`,

  '500x500': (t) => `
    <div class="b" style="width:500px;height:500px">
      ${watermerk(400, 'right:-90px;top:120px')}
      <div class="abs" style="left:36px;top:36px">${logo('liggend', 52)}</div>
      <div class="abs" style="left:36px;top:172px;width:430px">
        ${[].concat(t.kop).map((r) => `<div class="t kop" style="font-size:40px;line-height:1.12">${r}</div>`).join('')}
        <div class="sub" style="font-size:21px;line-height:1.35;margin-top:16px;width:360px">${t.sub}</div>
        <div class="t naam" style="font-size:21px;margin-top:14px">${t.naam}</div>
      </div>
      <div class="abs cta" style="left:36px;bottom:44px;font-size:20px;padding:14px 22px;border-radius:6px">${t.cta}</div>
      <div class="strip" style="height:8px"></div>
    </div>`,
};

function page(inner) {
  return `<!doctype html><html lang="nl"><head><meta charset="utf-8"><style>${CSS}</style></head><body>${inner}</body></html>`;
}

// Lange locatienamen (zoals DLL Garage) en knopteksten krimpen tot ze passen, nooit kleiner dan data-min.
function fit() {
  const root = document.querySelector('.b');
  const rr = root.getBoundingClientRect();
  for (const el of root.querySelectorAll('.fit')) {
    const min = parseFloat(el.dataset.min);
    let fs = parseFloat(getComputedStyle(el).fontSize);
    const tooWide = () => el.scrollWidth > el.clientWidth + 0.5 || el.getBoundingClientRect().right > rr.right - 5;
    while (tooWide() && fs > min) {
      fs -= 0.5;
      el.style.fontSize = fs + 'px';
    }
  }
}

// ---------- meten in de browser: lettergrootte, kleur, achtergrond, overloop ----------
function measure() {
  const root = document.querySelector('.b');
  const rb = root.getBoundingClientRect();
  const out = [];
  const bgOf = (el) => {
    for (let e = el; e; e = e.parentElement) {
      const bg = getComputedStyle(e).backgroundColor;
      if (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') return bg;
    }
    return 'rgb(255, 255, 255)';
  };
  for (const el of root.querySelectorAll('.kop,.sub,.naam,.cta')) {
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    out.push({
      text: el.textContent.trim(),
      cls: el.className,
      fontSize: parseFloat(cs.fontSize),
      color: cs.color,
      bg: bgOf(el),
      inside: r.left >= rb.left - 0.5 && r.top >= rb.top - 0.5 && r.right <= rb.right + 0.5 && r.bottom <= rb.bottom + 0.5,
      overflow: el.scrollWidth > el.clientWidth + 1,
      box: [Math.round(r.left - rb.left), Math.round(r.top - rb.top), Math.round(r.width), Math.round(r.height)],
      // Tekst die de knop raakt (tekstbreedte via een Range, niet de blokbreedte).
      hitsCta: (() => {
        const c = root.querySelector('.cta');
        if (!c || el === c) return false;
        const rg = document.createRange();
        rg.selectNodeContents(el);
        const tr = rg.getBoundingClientRect();
        const cr = c.getBoundingClientRect();
        return tr.right > cr.left - 4 && tr.left < cr.right + 4 && tr.bottom > cr.top && tr.top < cr.bottom;
      })(),
    });
  }
  return out;
}

async function main() {
  const [onlyLoc, onlyDg] = process.argv.slice(2);
  const browser = await chromium.launch();
  const ctx = await browser.newContext({deviceScaleFactor: 1});
  const pageObj = await ctx.newPage();
  const report = fs.existsSync(path.join(DIR, 'check/report.json'))
    ? JSON.parse(fs.readFileSync(path.join(DIR, 'check/report.json'), 'utf8'))
    : {};

  for (const [locKey, loc] of Object.entries(data.locaties)) {
    if (onlyLoc && locKey !== onlyLoc) continue;
    for (const [dg, copy] of Object.entries(data.doelgroepen)) {
      if (onlyDg && dg !== onlyDg) continue;
      for (const fmt of data.formaten) {
        const raw = {...copy[fmt]};
        if (!loc.feit && raw.sub_zonder_feit) raw.sub = raw.sub_zonder_feit;
        delete raw.sub_zonder_feit;
        const t = Object.fromEntries(Object.entries(raw).map(([k, v]) => [k, fill(v, loc)]));
        const name = `${locKey}_${dg}_${fmt}_${data.versie}`;
        const htmlPath = path.join(DIR, 'src', `${name}.html`);
        fs.writeFileSync(htmlPath, page(L[fmt](t)));
        await pageObj.goto(pathToFileURL(htmlPath).href);
        await pageObj.evaluate(() => document.fonts.ready);
        await pageObj.evaluate(fit);
        await pageObj.waitForTimeout(50);
        const el = await pageObj.$('.b');
        await el.screenshot({path: path.join(DIR, 'renders/png', `${name}.png`)});
        const [w, h] = fmt.split('x').map(Number);
        const fontsOk = await pageObj.evaluate(() => [...document.fonts].filter((f) => f.status === 'loaded').map((f) => f.weight));
        report[name] = {locatie: locKey, doelgroep: dg, formaat: fmt, w, h, tekst: t, fonts: fontsOk, text: await pageObj.evaluate(measure)};

        // Link-plek voor TradeTracker: placeholder blijft staan tot de echte trackingcode er is.
        const alt = `ParkingYou ${loc.naam}: ${[].concat(t.kop || t.naam).join(' ')}`;
        fs.writeFileSync(
          path.join(DIR, 'snippets', `${name}.html`),
          `<!-- TradeTracker: vervang {{TT_TRACKING_URL}} door de klik-URL uit TradeTracker en {{IMG_URL}} door de URL van de geuploade banner. -->\n` +
            `<a href="{{TT_TRACKING_URL}}" target="_blank" rel="sponsored noopener"><img src="{{IMG_URL}}/${name}.png" width="${w}" height="${h}" alt="${alt}" style="border:0"></a>\n`,
        );
        console.log('render', name);
      }
    }
  }
  fs.writeFileSync(path.join(DIR, 'check/report.json'), JSON.stringify(report, null, 1));
  await browser.close();
}

main();
