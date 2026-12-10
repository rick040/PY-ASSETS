// Kerst 2026, statische posts voor voordeligparkeren.nl.
// Negen layouts in één huisstijl (logo, Ubuntu, PY-Blauw en PY-Aqua, sneeuwvlokjes). Elke post heeft een eigen layout.
// Gebruik:  node build.mjs            (alle posts, feed 4:5 en story 9:16)
//           node build.mjs 03 07      (alleen deze nummers)
// Foto's:   zet fotos/NN-slug.jpg neer (collage: fotos/NN-slug-1.jpg, -2, -3) en draai opnieuw.
//           Zonder foto rendert de post met een placeholder.
// Logo:     zet logo/voordeligparkeren.svg (of .png) neer om het gezette woordmerk te vervangen
//           (en logo/voordeligparkeren-wit.svg voor de witte variant op donkere achtergronden).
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
const ORANJE = tokens.colors['py-tok-color-oranje'].hex; // #F08300
const STOPS = tokens.gradients['py-tok-gradient-verloop'].stops;
const MIDDEN = STOPS[1].hex; // #097BAE, middelste stop van het verloop; leesbaar op wit
const VERLOOP = `linear-gradient(135deg, ${STOPS.map((s) => `${s.hex} ${Math.round(s.offset * 100)}%`).join(', ')})`;

const posts = JSON.parse(fs.readFileSync(path.join(DIR, 'posts.json'), 'utf8'));
const only = process.argv.slice(2);

// Story houdt boven 250 px en onder 340 px vrij voor de Instagram-UI.
const FORMATS = {
  feed: {w: 1080, h: 1350, story: false, top: 0, bottom: 0},
  story: {w: 1080, h: 1920, story: true, top: 250, bottom: 340},
};

const fontsUrl = '../../../fonts';

function findFile(dir, base) {
  for (const ext of ['jpg', 'jpeg', 'png', 'webp', 'svg']) {
    const p = path.join(DIR, dir, `${base}.${ext}`);
    if (fs.existsSync(p)) return p;
  }
  return null;
}
const rel = (p) => path.relative(path.join(DIR, 'src'), p).split(path.sep).join('/');
const oneLine = (s) => s.replace(/<br>/g, ' ');

// ---------- bouwstenen ----------

function logo(variant = 'blauw', size = 44) {
  const file = findFile('logo', variant === 'wit' ? 'voordeligparkeren-wit' : 'voordeligparkeren');
  if (file) return `<img class="logo-img" style="height:${size * 1.25}px" src="${rel(file)}" alt="voordeligparkeren.nl">`;
  // Gezet woordmerk in Ubuntu, naar het logo van vorig jaar. Vervang door het officiële bestand als dat er is.
  const c = variant === 'wit' ? '#fff' : BLAUW;
  const a = variant === 'wit' ? '#fff' : AQUA;
  return `<div class="logo" style="color:${c};font-size:${size}px" aria-label="voordeligparkeren.nl">
      <span class="lv">voordelig</span><span class="lp">parkeren.nl</span><sup>®</sup>
      <svg viewBox="0 0 30 40" width="${size * 0.62}" height="${size * 0.83}" aria-hidden="true">
        <polygon points="0,0 13,0 30,20 17,20" fill="${a}" opacity="0.65"/>
        <polygon points="17,20 30,20 13,40 0,40" fill="${a}"/>
      </svg>
    </div>`;
}

const CAMERA = `<svg viewBox="0 0 48 40" width="58" height="48" aria-hidden="true"><path d="M6 10h8l4-6h12l4 6h8a2 2 0 0 1 2 2v22a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V12a2 2 0 0 1 2-2z" fill="none" stroke="#fff" stroke-width="2.4"/><circle cx="24" cy="22" r="8" fill="none" stroke="#fff" stroke-width="2.4"/></svg>`;

// Een foto, of een placeholder met beschrijving en bestandsnaam. Vult zijn (position: relative) ouder.
function foto(p, {slot = '', desc = p.foto, size = 'l', padTop = null} = {}) {
  const base = slot ? `${p.nr}-${p.slug}-${slot}` : `${p.nr}-${p.slug}`;
  const file = findFile('fotos', base) || (!slot && findFile('fotos', p.nr));
  if (file) {
    return `<div class="ph" style="background-image:url('${rel(file)}');background-position:${p.focus || '50% 35%'}"></div>`;
  }
  const pos = padTop === null ? '' : `style="align-items:flex-start;padding-top:${padTop}px"`;
  return `<div class="ph empty ph-${size}" ${pos}>
      <div class="bokeh"></div>
      <div class="ph-in">${CAMERA}<div class="ph-title">Foto plaatsen</div>
        ${size === 's' ? '' : `<div class="ph-text">${desc}</div>`}
        <div class="ph-file">fotos/${base}.jpg</div></div>
    </div>`;
}

const FLAKE = `<path d="M12 1v22M2.5 6.5l19 11M2.5 17.5l19-11M12 1 9.6 3.4M12 1l2.4 2.4M12 23l-2.4-2.4M12 23l2.4-2.4M2.5 6.5l.9 3.3M2.5 6.5l3.3-.9M21.5 17.5l-.9-3.3M21.5 17.5l-3.3.9M2.5 17.5l3.3.9M2.5 17.5l.9-3.3M21.5 6.5l-3.3-.9M21.5 6.5l-.9 3.3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" fill="none"/>`;
const SPARK = `<path d="M12 0C13 8 16 11 24 12C16 13 13 16 12 24C11 16 8 13 0 12C8 11 11 8 12 0Z" fill="currentColor"/>`;

// Vaste pseudo-willekeur, zodat elke render hetzelfde oogt.
function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}
// Strooit sneeuwvlokjes en sterretjes in een rechthoek [x, y, b, h].
function strooi(seed, n, [x, y, w, h], color, {min = 18, max = 46, opacity = [0.35, 0.8]} = {}) {
  const r = rng(seed);
  let out = '';
  for (let i = 0; i < n; i++) {
    const s = min + r() * (max - min);
    const shape = r() < 0.55 ? FLAKE : SPARK;
    const o = opacity[0] + r() * (opacity[1] - opacity[0]);
    out += `<svg class="deco" viewBox="0 0 24 24" width="${s.toFixed(0)}" height="${s.toFixed(0)}"
      style="left:${(x + r() * w).toFixed(0)}px;top:${(y + r() * h).toFixed(0)}px;color:${color};opacity:${o.toFixed(2)};transform:rotate(${(r() * 60).toFixed(0)}deg)">${shape}</svg>`;
  }
  return out;
}

const tekst = (p, {kop, sub, kopColor = '#fff', subColor = '#fff', gap = 0.7, align = 'left', subWeight = 700}) =>
  `<div class="kop" style="font-size:${kop}px;color:${kopColor};text-align:${align}">${p.kop}</div>
   <div class="sub" style="font-size:${sub}px;color:${subColor};margin-top:${Math.round(sub * gap)}px;text-align:${align};font-weight:${subWeight}">${p.sub}</div>`;

// ---------- layouts ----------
// Elke layout krijgt de post en het formaat en geeft {css, body} terug.

const LAYOUTS = {
  // 1. Zoals vorig jaar: logo op wit, foto met aqua verloop, tekst linksonder.
  klassiek(p, F) {
    const head = F.story ? 400 : 150;
    return {
      css: `.photo{position:absolute;left:0;right:0;top:${head}px;bottom:0;overflow:hidden}
        .fade{position:absolute;left:0;right:0;top:${head}px;bottom:0;background:linear-gradient(180deg,
          rgba(50,185,205,0) 44%,rgba(50,185,205,.55) 62%,rgba(66,190,208,.86) 78%,rgba(80,196,212,.94) 100%)}
        .copy{position:absolute;left:72px;right:72px;bottom:${F.story ? 380 : 92}px;text-shadow:0 2px 28px rgba(10,45,90,.22)}`,
      body: `<div class="head" style="height:${head}px;${F.story ? 'align-items:flex-end;padding-bottom:70px' : ''}">${logo('blauw', F.story ? 52 : 44)}</div>
        <div class="photo">${foto(p, {padTop: F.story ? 200 : 110})}</div>
        <div class="fade"></div>
        <div class="copy">${tekst(p, {kop: F.story ? 116 : 106, sub: F.story ? 60 : 54, gap: 0.78})}</div>`,
    };
  },

  // 2. Witte post met de foto in een grote cirkel, aqua ring en sneeuwvlokjes, tekst gecentreerd.
  cirkel(p, F) {
    const d = F.story ? 720 : 700;
    const top = F.story ? 430 : 180;
    const left = (F.w - d) / 2;
    return {
      css: `body{background:#fff}
        .ring{position:absolute;width:${d}px;height:${d}px;left:${left + 34}px;top:${top + 26}px;border-radius:50%;border:10px solid ${AQUA}}
        .circle{position:absolute;width:${d}px;height:${d}px;left:${left}px;top:${top}px;border-radius:50%;overflow:hidden}
        .dot{position:absolute;width:150px;height:150px;border-radius:50%;background:${BLAUW};left:${left + d - 120}px;top:${top + 20}px;
          display:flex;align-items:center;justify-content:center;color:#fff}
        .copy{position:absolute;left:60px;right:60px;bottom:${F.story ? 360 : 78}px}`,
      body: `<div class="head" style="height:${F.story ? 400 : 150}px;${F.story ? 'align-items:flex-end;padding-bottom:70px' : ''}">${logo('blauw', F.story ? 52 : 44)}</div>
        ${strooi(2, 12, [20, top + 40, 140, d - 80], AQUA)}${strooi(22, 10, [F.w - 150, top + 220, 120, d - 260], AQUA)}
        <div class="ring"></div>
        <div class="circle">${foto(p, {size: 'm'})}</div>
        <div class="dot"><svg viewBox="0 0 24 24" width="84" height="84">${FLAKE}</svg></div>
        <div class="copy">${tekst(p, {kop: F.story ? 100 : 92, sub: F.story ? 54 : 50, kopColor: BLAUW, subColor: MIDDEN, align: 'center', gap: 0.6})}</div>`,
    };
  },

  // 3. Foto over het hele vlak, wit logo, donkerblauw verloop onderaan en een witte knop.
  fullbleed(p, F) {
    return {
      css: `.photo{position:absolute;inset:0;overflow:hidden}
        .topfade{position:absolute;left:0;right:0;top:0;height:${F.story ? 560 : 300}px;background:linear-gradient(180deg,rgba(26,53,128,.6),rgba(26,53,128,0))}
        .fade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(26,53,128,0) 42%,rgba(26,53,128,.72) 64%,rgba(26,53,128,.95) 100%)}
        .logotop{position:absolute;left:0;right:0;top:${F.story ? 290 : 62}px;display:flex;justify-content:center}
        .copy{position:absolute;left:72px;right:72px;bottom:${F.story ? 380 : 84}px}
        .knop{display:inline-flex;align-items:center;gap:14px;margin-top:40px;background:#fff;color:${BLAUW};border-radius:999px;
          padding:20px 34px;font-weight:700;font-size:${F.story ? 38 : 34}px}`,
      body: `<div class="photo">${foto(p, {padTop: F.story ? 520 : 200})}</div>
        <div class="topfade"></div><div class="fade"></div>
        <div class="logotop">${logo('wit', F.story ? 52 : 44)}</div>
        <div class="copy">${tekst(p, {kop: F.story ? 112 : 104, sub: F.story ? 58 : 52, subColor: AQUA, gap: 0.6})}
          <div><span class="knop">Reserveer je plek
            <svg viewBox="0 0 30 40" width="20" height="27"><polygon points="0,0 13,0 30,20 17,20" fill="${AQUA}" opacity=".65"/><polygon points="17,20 30,20 13,40 0,40" fill="${AQUA}"/></svg></span></div></div>`,
    };
  },

  // 4. Kerstkaart: donkerblauw met sneeuw, een witte kaart met logo, foto en tekst.
  kaart(p, F) {
    const t = F.story ? 250 : 60;
    const b = F.story ? 300 : 60;
    return {
      css: `body{background:${BLAUW}}
        .card{position:absolute;left:60px;right:60px;top:${t}px;bottom:${b}px;background:#fff;border-radius:40px;padding:40px 44px 52px;
          display:flex;flex-direction:column;box-shadow:0 30px 80px rgba(0,0,0,.25)}
        .card .logo{align-self:center}
        .frame{position:relative;flex:1;border-radius:26px;overflow:hidden;margin:30px 0 40px}
        .strik{position:absolute;right:-14px;top:${t + 150}px;background:${AQUA};color:#fff;font-weight:700;font-size:30px;
          padding:14px 30px 14px 26px;border-radius:12px 0 0 12px;z-index:2;letter-spacing:.04em;box-shadow:0 8px 20px rgba(0,0,0,.18)}`,
      body: `${strooi(4, 40, [0, 0, F.w, F.h], '#fff', {opacity: [0.12, 0.35], min: 16, max: 40})}
        <div class="card">${logo('blauw', 40)}
          <div class="frame">${foto(p)}</div>
          ${tekst(p, {kop: F.story ? 92 : 84, sub: F.story ? 48 : 44, kopColor: BLAUW, subColor: MIDDEN, gap: 0.55})}
        </div>
        <div class="strik">FIJNE FEESTDAGEN</div>`,
    };
  },

  // 5. Toegangskaartje op aqua: foto boven, perforatie, tekst op de strook.
  ticket(p, F) {
    const top = F.story ? 400 : 170;
    const bot = F.story ? 360 : 70;
    return {
      css: `body{background:${AQUA}}
        .logotop{position:absolute;left:0;right:0;top:${F.story ? 290 : 66}px;display:flex;justify-content:center}
        .ticket{position:absolute;left:80px;right:80px;top:${top}px;bottom:${bot}px;transform:rotate(-2.2deg);
          display:flex;flex-direction:column;filter:drop-shadow(0 24px 40px rgba(10,60,90,.28))}
        .t-top{position:relative;flex:1;background:#fff;border-radius:34px 34px 0 0;padding:28px 28px 0}
        .t-photo{position:relative;height:100%;border-radius:20px;overflow:hidden}
        .perf{position:relative;height:56px;background:#fff}
        .perf::before{content:'';position:absolute;left:52px;right:52px;top:27px;border-top:4px dashed ${AQUA}}
        .notch{position:absolute;top:0;width:56px;height:56px;border-radius:50%;background:${AQUA}}
        .t-bot{background:#fff;border-radius:0 0 34px 34px;padding:6px 52px 50px}
        .meta{display:flex;justify-content:space-between;align-items:center;color:${MIDDEN};font-weight:700;font-size:26px;letter-spacing:.14em;margin-bottom:22px}
        .p{width:52px;height:52px;border-radius:12px;background:${BLAUW};color:#fff;display:flex;align-items:center;justify-content:center;font-size:34px;letter-spacing:0}`,
      body: `${strooi(5, 18, [0, F.story ? 380 : 140, F.w, F.h], '#fff', {opacity: [0.35, 0.75]})}
        <div class="logotop">${logo('wit', F.story ? 52 : 44)}</div>
        <div class="ticket">
          <div class="t-top"><div class="t-photo">${foto(p, {size: 'm'})}</div></div>
          <div class="perf"><div class="notch" style="left:-28px"></div><div class="notch" style="right:-28px"></div></div>
          <div class="t-bot"><div class="meta"><span>KERST 2026</span><span class="p">P</span></div>
            ${tekst(p, {kop: F.story ? 90 : 82, sub: F.story ? 48 : 44, kopColor: BLAUW, subColor: MIDDEN, gap: 0.55})}</div>
        </div>`,
    };
  },

  // 6. Foto boven, donkerblauw vlak onder, ronde aqua datumbadge op de naad.
  split(p, F) {
    const head = F.story ? 400 : 150;
    const seam = F.story ? 1130 : 800;
    const [b1, b2] = p.badge || ['', ''];
    return {
      css: `body{background:${BLAUW}}
        .photo{position:absolute;left:0;right:0;top:${head}px;height:${seam - head}px;overflow:hidden}
        .panel{position:absolute;left:0;right:0;top:${seam}px;bottom:0;background:${BLAUW}}
        .copy{position:absolute;left:72px;right:72px;top:${seam + 90}px}
        .badge{position:absolute;width:220px;height:220px;border-radius:50%;background:${AQUA};border:8px solid #fff;right:70px;top:${seam - 170}px;
          transform:rotate(8deg);color:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;font-weight:700;line-height:.9;
          box-shadow:0 14px 34px rgba(0,0,0,.25)}
        .badge b{font-size:96px}.badge span{font-size:40px;letter-spacing:.06em;margin-top:6px}`,
      body: `<div class="head" style="height:${head}px;${F.story ? 'align-items:flex-end;padding-bottom:70px' : ''}">${logo('blauw', F.story ? 52 : 44)}</div>
        <div class="photo">${foto(p, {size: 'l'})}</div>
        <div class="panel">${strooi(6, 8, [640, F.story ? 470 : 440, 380, F.story ? 0 : 50], '#fff', {opacity: [0.15, 0.35]})}</div>
        <div class="badge"><b>${b1}</b><span>${b2.toUpperCase()}</span></div>
        <div class="copy">${tekst(p, {kop: F.story ? 104 : 96, sub: F.story ? 56 : 50, subColor: AQUA, gap: 0.62})}</div>`,
    };
  },

  // 7. Collage van drie foto's met een lichtsnoer erover.
  collage(p, F) {
    const head = F.story ? 400 : 150;
    const top = head + 40;
    const h = F.story ? 720 : 700;
    // Lichtsnoer: doorhangende lijn met lampjes in aqua, oranje en blauw.
    const pts = [];
    const n = 11;
    for (let i = 0; i <= n; i++) {
      const x = -20 + (i * (F.w + 40)) / n;
      const y = top - 6 + Math.sin((i / n) * Math.PI * 2) * 22 + (i % 2 ? 26 : 0);
      pts.push([x, y]);
    }
    const line = pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(0)} ${y.toFixed(0)}`).join(' ');
    const kleuren = [AQUA, ORANJE, BLAUW];
    const lampjes = pts.slice(1, -1).map(([x, y], i) =>
      `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${i % 2 ? 8 : -8})"><rect x="-7" y="0" width="14" height="10" rx="2" fill="#5b6c84"/>
       <ellipse cx="0" cy="26" rx="13" ry="20" fill="${kleuren[i % 3]}"/><ellipse cx="-4" cy="20" rx="4" ry="7" fill="#fff" opacity=".45"/></g>`).join('');
    const fotos = p.fotos || {};
    return {
      css: `body{background:#fff}
        .grid{position:absolute;left:60px;right:60px;top:${top}px;height:${h}px;display:grid;grid-template-columns:1.35fr 1fr;grid-template-rows:1fr 1fr;gap:16px}
        .cell{position:relative;border-radius:26px;overflow:hidden}
        .cell.big{grid-row:1 / 3}
        .snoer{position:absolute;left:0;top:0}
        .copy{position:absolute;left:72px;right:72px;bottom:${F.story ? 380 : 80}px}`,
      body: `<div class="head" style="height:${head}px;${F.story ? 'align-items:flex-end;padding-bottom:70px' : ''}">${logo('blauw', F.story ? 52 : 44)}</div>
        <div class="grid">
          <div class="cell big">${foto(p, {slot: '1', desc: fotos['1'], size: 'm'})}</div>
          <div class="cell">${foto(p, {slot: '2', desc: fotos['2'], size: 's'})}</div>
          <div class="cell">${foto(p, {slot: '3', desc: fotos['3'], size: 's'})}</div>
        </div>
        <svg class="snoer" width="${F.w}" height="${top + 80}"><path d="${line}" stroke="#5b6c84" stroke-width="3" fill="none"/>${lampjes}</svg>
        <div class="copy">${tekst(p, {kop: F.story ? 100 : 92, sub: F.story ? 54 : 48, kopColor: BLAUW, subColor: MIDDEN, gap: 0.6})}</div>`,
    };
  },

  // 8. Polaroid op het merkverloop, schuin, met de subkop als onderschrift.
  polaroid(p, F) {
    const top = F.story ? 400 : 175;
    const ph = F.story ? 680 : 600;
    return {
      css: `body{background:${VERLOOP}}
        .logotop{position:absolute;left:0;right:0;top:${F.story ? 290 : 66}px;display:flex;justify-content:center}
        .pola{position:absolute;left:140px;width:800px;top:${top}px;background:#fff;padding:40px 40px 0;transform:rotate(3deg);
          box-shadow:0 30px 70px rgba(0,20,60,.35);border-radius:6px}
        .pola .frame{position:relative;height:${ph}px;overflow:hidden}
        .caption{height:150px;display:flex;align-items:center;justify-content:center;color:${BLAUW};font-style:italic;font-weight:500;
          font-size:${F.story ? 46 : 44}px;white-space:nowrap}
        .tape{position:absolute;top:-26px;left:50%;width:220px;height:56px;margin-left:-110px;background:rgba(255,255,255,.55);transform:rotate(-4deg)}
        .copy{position:absolute;left:60px;right:60px;bottom:${F.story ? 380 : 78}px}`,
      body: `${strooi(8, 26, [0, F.story ? 380 : 140, F.w, F.h], '#fff', {opacity: [0.25, 0.6]})}
        <div class="logotop">${logo('wit', F.story ? 52 : 44)}</div>
        <div class="pola"><div class="tape"></div><div class="frame">${foto(p, {size: 'l'})}</div><div class="caption">${oneLine(p.sub)}</div></div>
        <div class="copy"><div class="kop" style="font-size:${F.story ? 108 : 100}px;color:#fff;text-align:center">${p.kop}</div></div>`,
    };
  },

  // 9. Foto met een groot wit cadeaulabel aan een aqua touwtje.
  label(p, F) {
    const head = F.story ? 400 : 150;
    return {
      css: `.photo{position:absolute;left:0;right:0;top:${head}px;bottom:0;overflow:hidden}
        .tagwrap{position:absolute;left:40px;bottom:${F.story ? 400 : 110}px;width:820px;transform:rotate(-5deg);filter:drop-shadow(0 22px 34px rgba(0,20,60,.35))}
        .tag{background:#fff;clip-path:polygon(15% 0,100% 0,100% 100%,15% 100%,0 50%);padding:56px 56px 60px 170px;border-radius:0 26px 26px 0}
        .hole{position:absolute;left:62px;top:50%;width:46px;height:46px;margin-top:-23px;border-radius:50%;border:9px solid ${AQUA};background:#e7f6f9}
        .touw{position:absolute;left:0;top:0;overflow:visible}`,
      body: `<div class="head" style="height:${head}px;${F.story ? 'align-items:flex-end;padding-bottom:70px' : ''}">${logo('blauw', F.story ? 52 : 44)}</div>
        <div class="photo">${foto(p, {padTop: F.story ? 140 : 90})}</div>
        <div class="tagwrap">
          <div class="tag">${tekst(p, {kop: F.story ? 100 : 94, sub: F.story ? 52 : 48, kopColor: BLAUW, subColor: MIDDEN, gap: 0.55})}</div>
          <div class="hole"></div>
          <svg class="touw" width="10" height="10"><path d="M85 ${F.story ? 210 : 200} C 40 120, 130 40, 60 -220" stroke="${AQUA}" stroke-width="7" fill="none" stroke-linecap="round"/></svg>
        </div>
        ${strooi(9, 7, [700, head + 700 * (F.story ? 1.4 : 1), 300, 260], '#fff', {opacity: [0.6, 0.95], min: 24, max: 52})}`,
    };
  },
};

function html(p, fmtName) {
  const F = FORMATS[fmtName];
  const layout = LAYOUTS[p.layout || 'klassiek'];
  if (!layout) throw new Error(`Onbekende layout ${p.layout} in post ${p.nr}`);
  const {css, body} = layout(p, F);
  return `<!DOCTYPE html>
<html lang="nl">
<head>
<meta charset="utf-8">
<title>Kerst ${p.nr} ${p.slug} (${fmtName}, ${p.layout})</title>
<style>
  @font-face { font-family: 'Ubuntu'; font-weight: 400; src: url('${fontsUrl}/Ubuntu-Regular.ttf'); }
  @font-face { font-family: 'Ubuntu'; font-weight: 500; src: url('${fontsUrl}/Ubuntu-Medium.ttf'); }
  @font-face { font-family: 'Ubuntu'; font-weight: 500; font-style: italic; src: url('${fontsUrl}/Ubuntu-MediumItalic.ttf'); }
  @font-face { font-family: 'Ubuntu'; font-weight: 700; src: url('${fontsUrl}/Ubuntu-Bold.ttf'); }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { width: ${F.w}px; height: ${F.h}px; overflow: hidden; }
  body { font-family: 'Ubuntu', sans-serif; background: #fff; position: relative; }
  .head { position: absolute; inset: 0 0 auto 0; background: #fff; display: flex; align-items: center; justify-content: center; z-index: 3; }
  .logo { display: flex; align-items: center; letter-spacing: -0.01em; line-height: 1; }
  .logo .lv { font-weight: 700; } .logo .lp { font-weight: 400; }
  .logo sup { font-size: 0.3em; align-self: flex-start; margin: 0.15em 0.35em 0 0.08em; }
  .kop { font-weight: 700; line-height: 0.98; letter-spacing: -0.012em; white-space: nowrap; }
  .sub { line-height: 1.16; white-space: nowrap; }
  .deco { position: absolute; pointer-events: none; }
  .ph { position: absolute; inset: 0; background-size: cover; background-repeat: no-repeat; }
  .ph.empty { background: linear-gradient(180deg, #2a3550 0%, #3d4a66 45%, #5b6c84 100%); display: flex; align-items: center; justify-content: center; }
  .bokeh { position: absolute; inset: 0; opacity: 0.55;
    background:
      radial-gradient(circle at 12% 12%, rgba(255,196,120,.9) 0 34px, transparent 70px),
      radial-gradient(circle at 30% 22%, rgba(255,226,170,.7) 0 22px, transparent 52px),
      radial-gradient(circle at 78% 10%, rgba(255,210,140,.8) 0 40px, transparent 84px),
      radial-gradient(circle at 92% 30%, rgba(255,170,110,.6) 0 26px, transparent 60px),
      radial-gradient(circle at 6% 42%, rgba(150,210,255,.6) 0 30px, transparent 66px),
      radial-gradient(circle at 60% 6%, rgba(255,240,200,.6) 0 18px, transparent 44px),
      radial-gradient(circle at 46% 30%, rgba(255,200,130,.5) 0 28px, transparent 60px); }
  .ph-in { position: relative; border: 3px dashed rgba(255,255,255,.8); border-radius: 24px; background: rgba(20,30,55,.35);
           color: #fff; text-align: center; padding: 28px 34px; max-width: 86%; }
  .ph-title { font-weight: 700; text-transform: uppercase; letter-spacing: 0.06em; margin: 8px 0; }
  .ph-file { margin-top: 12px; font-weight: 500; opacity: .75; }
  .ph-l .ph-in { width: 620px; } .ph-l .ph-title { font-size: 32px; } .ph-l .ph-text { font-size: 25px; line-height: 1.35; } .ph-l .ph-file { font-size: 21px; }
  .ph-m .ph-in { width: 470px; } .ph-m .ph-title { font-size: 28px; } .ph-m .ph-text { font-size: 22px; line-height: 1.35; } .ph-m .ph-file { font-size: 18px; }
  .ph-s .ph-in { padding: 18px 16px; } .ph-s svg { width: 44px; height: 36px; } .ph-s .ph-title { font-size: 20px; } .ph-s .ph-file { font-size: 14px; }
  ${css}
</style>
</head>
<body>
${body}
</body>
</html>
`;
}

for (const d of ['src', 'renders/feed', 'renders/story']) fs.mkdirSync(path.join(DIR, d), {recursive: true});
// Oude src-bestanden opruimen, zodat er geen verouderde versies blijven staan.
for (const f of fs.readdirSync(path.join(DIR, 'src'))) if (f.endsWith('.html') && !only.length) fs.unlinkSync(path.join(DIR, 'src', f));

const browser = await chromium.launch();
const page = await browser.newPage({deviceScaleFactor: 1});
const todo = posts.filter((p) => !only.length || only.includes(p.nr));
const problems = [];

for (const p of todo) {
  for (const fmtName of Object.keys(FORMATS)) {
    const F = FORMATS[fmtName];
    const srcFile = path.join(DIR, 'src', `${p.nr}-${p.slug}-${fmtName}.html`);
    fs.writeFileSync(srcFile, html(p, fmtName));
    await page.setViewportSize({width: F.w, height: F.h});
    await page.goto(pathToFileURL(srcFile).href);
    await page.evaluate(() => document.fonts.ready);
    // Tekst mag niet buiten zijn vlak lopen.
    const over = await page.evaluate(() =>
      [...document.querySelectorAll('.kop, .sub, .caption')]
        .filter((el) => el.scrollWidth > el.clientWidth + 1)
        .map((el) => `${el.className} ${el.scrollWidth}px > ${el.clientWidth}px`));
    if (over.length) problems.push(`${p.nr} ${fmtName}: ${over.join(', ')}`);
    const out = path.join(DIR, 'renders', fmtName, `VP-Kerst-${p.nr}-${p.slug}.png`);
    await page.screenshot({path: out});
    console.log('render', path.relative(DIR, out));
  }
}

// Overzichten in een raster.
if (!only.length) {
  for (const [fmtName, cw, ch, cols] of [['feed', 540, 675, 3], ['story', 360, 640, 5]]) {
    const cells = posts
      .map((p) => `<img src="${pathToFileURL(path.join(DIR, 'renders', fmtName, `VP-Kerst-${p.nr}-${p.slug}.png`)).href}">`)
      .join('');
    await page.setViewportSize({width: cols * (cw + 20) + 20, height: 800});
    await page.setContent(`<style>body{margin:0;background:#eef1f5;padding:20px;display:grid;
      grid-template-columns:repeat(${cols},${cw}px);gap:20px}img{width:${cw}px;height:${ch}px;display:block}</style>${cells}`);
    await page.waitForTimeout(300);
    await page.screenshot({path: path.join(DIR, 'renders', `overzicht-${fmtName}.png`), fullPage: true});
    console.log(`render renders/overzicht-${fmtName}.png`);
  }
}

await browser.close();
if (problems.length) {
  console.log('\nTe breed:\n' + problems.join('\n'));
  process.exitCode = 1;
}
