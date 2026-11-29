import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Fonts} from './components';
import {colors, font} from './theme';
import {ease, tween, useUbuntu} from './LocatieSpot';
import {CTA_GEO, EindCta, type ZoekFormaat} from './ZoekSpot';
import {RESERVEERBAAR, locaties} from './locaties';
import {AUTO_PAD, AUTO_VB} from './autoPad';
import {Feiten, type FeitenGeo} from './Feiten';
import type {Droog} from './droog';

// "Het weerbericht": two weather versions next to "Droog naar binnen" (rain). Two panels: "Buiten" and "In de garage".
// Vorst: outside the windscreen is frozen and a scraper slowly clears it while snow falls; in the garage the same car has a
// clear windscreen. Hitte: outside the sun burns, heat shimmers above the car and a thermometer climbs; in the garage the
// car stands in the shade. Then three facts (from droog.ts) and the shared end screen. Each panel is one SVG.
// 60 fps, 9:16 and 16:9. No box-shadows or blur.

export type Weer = 'vorst' | 'hitte';

type Geo = {
  w: number;
  h: number;
  hook: {x: number; y: number; w: number; size: number};
  /** The two panels (900 x 560 scene each, scaled to w). */
  panelen: [{x: number; y: number}, {x: number; y: number}];
  pw: number;
  feiten: FeitenGeo;
};

const GEO: Record<ZoekFormaat, Geo> = {
  staand: {
    w: 1080,
    h: 1920,
    hook: {x: 70, y: 200, w: 940, size: 100},
    panelen: [{x: 90, y: 520}, {x: 90, y: 1120}],
    pw: 900,
    feiten: {titelX: 70, titelY: 330, titelW: 940, titel: 96, align: 'center', x: 70, y: 820, w: 940, h: 190, gap: 34, tekst: 54, icoon: 120},
  },
  liggend: {
    w: 1920,
    h: 1080,
    hook: {x: 100, y: 60, w: 1720, size: 84},
    panelen: [{x: 110, y: 330}, {x: 990, y: 330}],
    pw: 820,
    feiten: {titelX: 100, titelY: 330, titelW: 700, titel: 96, align: 'left', x: 860, y: 240, w: 960, h: 170, gap: 30, tekst: 50, icoon: 110},
  },
};

const T = {buiten: [40, 70], garage: [110, 140], actie: [80, 430], vink: 200, tekst2: 300, feiten: 480, cta: 680, duration: 850};
export const weerTimeline = () => T;

const PW = 900;
const PH = 560;
const AUTO = {cx: 450, bodem: 500, w: 380};
const RUIT: [number, number][] = [
  [5.456, 6.535],
  [7.468, 2.461],
  [8.511, 1.879],
  [19.477, 1.879],
  [20.519, 2.461],
  [22.532, 6.535],
];

const hash = (i: number, k: number) => {
  const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return s - Math.floor(s);
};

/** Part of polygon `p` left of x = `grens` (Sutherland-Hodgman against one edge). */
const linksVan = (p: [number, number][], grens: number): [number, number][] => {
  const uit: [number, number][] = [];
  for (let i = 0; i < p.length; i++) {
    const a = p[i];
    const b = p[(i + 1) % p.length];
    const aIn = a[0] <= grens;
    const bIn = b[0] <= grens;
    if (aIn) uit.push(a);
    if (aIn !== bIn) {
      const t = (grens - a[0]) / (b[0] - a[0]);
      uit.push([grens, a[1] + (b[1] - a[1]) * t]);
    }
  }
  return uit;
};
const punten = (p: [number, number][]) => p.map(([x, y]) => `${x},${y}`).join(' ');

/** Car in panel coordinates with its windscreen: frost (0..1 cleared up to `krab`), sun glare, or clear. */
const Auto: React.FC<{ruit: 'ijs' | 'schoon' | 'zon'; krab?: number}> = ({ruit, krab = 0}) => {
  const s = AUTO.w / AUTO_VB.w;
  const h = AUTO_VB.h * s;
  const grens = 5.456 + (22.532 - 5.456) * krab;
  const vrij = krab > 0 ? linksVan(RUIT, grens) : [];
  return (
    <g transform={`translate(${AUTO.cx - AUTO.w / 2} ${AUTO.bodem - h}) scale(${s})`}>
      <polygon points="6.4,0.8 21.6,0.8 24.3,5.9 26.5,9 26.6,16.4 1.4,16.4 1.5,9 3.7,5.9" fill="#0F1D45" />
      {ruit === 'ijs' ? (
        <>
          <polygon points={punten(RUIT)} fill="#DCE6F6" />
          {Array.from({length: 7}, (_, i) => {
            const x = 7.5 + i * 2.1;
            return <path key={i} d={`M${x} 2.4 l0.8 1.2 l-0.6 1 l0.9 1.4`} fill="none" stroke="#A9BCE0" strokeWidth={0.18} />;
          })}
          {vrij.length > 2 ? <polygon points={punten(vrij)} fill="#0F1D45" /> : null}
        </>
      ) : null}
      {ruit === 'zon' ? (
        <>
          <polygon points="9,1.9 11.2,1.9 8.2,6.5 6,6.5" fill={colors.wit} opacity={0.55} />
          <polygon points="12.4,1.9 13.4,1.9 10.4,6.5 9.4,6.5" fill={colors.wit} opacity={0.4} />
        </>
      ) : null}
      <path d={AUTO_PAD} fill={colors.wit} />
    </g>
  );
};

const Label: React.FC<{tekst: string; aqua: boolean}> = ({tekst, aqua}) => {
  const w = 40 + tekst.length * 24;
  return (
    <g transform="translate(32 30)">
      <rect width={w} height={64} rx={32} fill={aqua ? colors.aqua : colors.wit} />
      <text x={w / 2} y={44} textAnchor="middle" fontFamily="Ubuntu" fontWeight={700} fontSize={36} fill={aqua ? colors.wit : colors.blauw}>
        {tekst}
      </text>
    </g>
  );
};

/** Outside, frost: morning sky, falling snow, a snowy kerb and the scraper working on the windscreen. */
const BuitenVorst: React.FC<{frame: number}> = ({frame}) => {
  const krab = 0.62 * tween(frame, T.actie[0], T.actie[1]);
  const s = AUTO.w / AUTO_VB.w;
  const top = AUTO.bodem - AUTO_VB.h * s;
  const kx = AUTO.cx - AUTO.w / 2 + (5.9 + (21.6 - 5.9) * krab) * s;
  const ky = top + (3.3 + 1.6 * Math.sin(frame * 0.5)) * s;
  return (
    <>
      <rect width={PW} height={PH} rx={36} fill="#2E4A86" />
      <path d={`M0 ${PH - 90} H${PW} V${PH - 36} a36 36 0 0 1 -36 36 H36 a36 36 0 0 1 -36 -36 Z`} fill="#C9D6EE" />
      {Array.from({length: 46}, (_, i) => {
        const v = 1.2 + 1.6 * hash(i, 2);
        const y = (hash(i, 3) * (PH + 40) + frame * v) % (PH + 40) - 20;
        const x = hash(i, 1) * PW + 14 * Math.sin(frame * 0.03 + i);
        return <circle key={i} cx={x} cy={y} r={3 + 4 * hash(i, 4)} fill={colors.wit} opacity={0.5 + 0.4 * hash(i, 5)} />;
      })}
      <Auto ruit="ijs" krab={krab} />
      {/* Scraper and ice chips */}
      <g transform={`translate(${kx} ${ky}) rotate(-20)`}>
        <rect x={-6} y={-70} width={12} height={58} rx={6} fill={colors.aqua} />
        <rect x={-26} y={-14} width={52} height={16} rx={5} fill={colors.aqua} />
      </g>
      {Array.from({length: 6}, (_, i) => {
        const t = ((frame + i * 9) % 54) / 54;
        return <rect key={i} x={kx + 10 + t * 50 * (hash(i, 7) - 0.3)} y={ky + t * t * 120} width={8} height={8} fill={colors.wit} opacity={1 - t} transform={`rotate(${45 + i * 20} ${kx} ${ky})`} />;
      })}
      <Label tekst="Buiten" aqua={false} />
    </>
  );
};

/** Outside, heat: bright sky, a big sun, heat shimmer above the car and a climbing thermometer. */
const BuitenHitte: React.FC<{frame: number}> = ({frame}) => {
  const warm = tween(frame, T.actie[0], T.actie[1] - 100, ease(0.3, 0, 0.4, 1));
  return (
    <>
      <rect width={PW} height={PH} rx={36} fill="#3FA7C9" />
      <path d={`M0 ${PH - 90} H${PW} V${PH - 36} a36 36 0 0 1 -36 36 H36 a36 36 0 0 1 -36 -36 Z`} fill="#7FA3C9" />
      <g transform={`translate(${720} ${130}) rotate(${frame * 0.4})`}>
        <circle r={62} fill={colors.wit} />
        {Array.from({length: 12}, (_, i) => (
          <rect key={i} x={-6} y={-112} width={12} height={34} rx={6} fill={colors.wit} transform={`rotate(${i * 30})`} />
        ))}
      </g>
      {Array.from({length: 5}, (_, i) => {
        const x = AUTO.cx - 140 + i * 70;
        const y0 = 250 - ((frame * 0.8 + i * 30) % 90);
        let d = `M${x} ${y0 + 60}`;
        for (let k = 0; k < 4; k++) d += ` q ${k % 2 === 0 ? 14 : -14} -10 0 -20`;
        return <path key={i} d={d} fill="none" stroke={colors.wit} strokeWidth={6} strokeLinecap="round" opacity={0.5} />;
      })}
      <Auto ruit="zon" />
      {/* Thermometer */}
      <g transform="translate(110 150)">
        <rect x={-18} y={0} width={36} height={240} rx={18} fill={colors.wit} />
        <circle cx={0} cy={262} r={36} fill={colors.wit} />
        <circle cx={0} cy={262} r={24} fill={colors.blauw} />
        <rect x={-9} y={230 - 200 * warm} width={18} height={40 + 200 * warm} rx={9} fill={colors.blauw} />
      </g>
      <Label tekst="Buiten" aqua={false} />
    </>
  );
};

/** In the garage: ceiling, lamp, walls and floor; the car is clear and dry, with a check that pops. */
const Garage: React.FC<{frame: number}> = ({frame}) => {
  const vink = tween(frame, T.vink, T.vink + 18, ease(0.2, 1.5, 0.4, 1));
  const s = AUTO.w / AUTO_VB.w;
  const top = AUTO.bodem - AUTO_VB.h * s;
  return (
    <>
      <rect width={PW} height={PH} rx={36} fill="#1A2C66" />
      <path d={`M36 0 H${PW - 36} a36 36 0 0 1 36 36 V60 L${PW - 140} 150 H140 L0 60 V36 a36 36 0 0 1 36 -36 Z`} fill="#24387A" />
      <rect x={PW / 2 - 100} y={118} width={300} height={18} rx={9} fill={colors.wit} />
      <path d={`M0 ${PH - 110} L140 ${PH - 150} H${PW - 140} L${PW} ${PH - 110} V${PH - 36} a36 36 0 0 1 -36 36 H36 a36 36 0 0 1 -36 -36 Z`} fill="#14234F" />
      <line x1={PW / 2} y1={PH} x2={PW / 2} y2={PH - 150} stroke={colors.aqua} strokeWidth={8} strokeDasharray="30 22" opacity={0.7} />
      <Auto ruit="schoon" />
      {vink > 0 ? (
        <g transform={`translate(${AUTO.cx + AUTO.w / 2 + 20} ${top + 10}) scale(${vink})`}>
          <circle r={44} fill={colors.aqua} />
          <path d="M-20 0 l14 14 l26 -28" fill="none" stroke={colors.wit} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ) : null}
      <Label tekst="In de garage" aqua />
    </>
  );
};

const TEKST: Record<Weer, {hook: string; uit: string; kicker: string}> = {
  vorst: {hook: 'Vriest het vannacht?', uit: 'Geen ruiten krabben', kicker: 'Overdekt parkeren'},
  hitte: {hook: 'Wordt het warm vandaag?', uit: 'Je auto uit de zon', kicker: 'Overdekt parkeren'},
};

export const WeerSpot: React.FC<{droog: Droog; weer: Weer; formaat?: ZoekFormaat}> = ({droog: d, weer, formaat = 'staand'}) => {
  const frame = useCurrentFrame();
  const ready = useUbuntu();
  if (!ready) return <AbsoluteFill style={{background: colors.blauw}} />;
  const g = GEO[formaat];
  const l = locaties.find((x) => x.slug === d.slug);
  if (!l) throw new Error(`Onbekende locatie ${d.slug}`);
  const uit = ease(0.2, 0.9, 0.3, 1);
  const tk = TEKST[weer];
  const sc = g.pw / PW;
  const pIn = [tween(frame, T.buiten[0], T.buiten[1], uit), tween(frame, T.garage[0], T.garage[1], uit)];
  const H = g.hook;
  const hook = tween(frame, 6, 30, uit) * (1 - tween(frame, T.tekst2 - 20, T.tekst2));
  const tekst2 = tween(frame, T.tekst2, T.tekst2 + 24, uit) * (1 - tween(frame, T.feiten - 24, T.feiten - 4));
  const dim = tween(frame, T.feiten - 20, T.feiten + 10);
  const rise = (v: number): React.CSSProperties => ({opacity: v, transform: `translateY(${(1 - Math.min(1, v * 1.4)) * 40}px)`});

  return (
    <AbsoluteFill style={{background: colors.blauw, fontFamily: font, overflow: 'hidden'}}>
      <Fonts />
      {frame < T.feiten + 12
        ? g.panelen.map((p, i) =>
            pIn[i] > 0 ? (
              <svg key={i} width={g.pw} height={PH * sc} style={{position: 'absolute', left: p.x, top: p.y + (1 - pIn[i]) * 50, opacity: pIn[i]}}>
                <defs>
                  <clipPath id={`paneel-${i}`}>
                    <rect width={g.pw} height={PH * sc} rx={36 * sc} />
                  </clipPath>
                </defs>
                <g clipPath={`url(#paneel-${i})`} transform={`scale(${sc})`}>{i === 0 ? weer === 'vorst' ? <BuitenVorst frame={frame} /> : <BuitenHitte frame={frame} /> : <Garage frame={frame} />}</g>
              </svg>
            ) : null,
          )
        : null}

      <div style={{position: 'absolute', left: H.x, top: H.y, width: H.w, textAlign: 'center', color: colors.wit, ...rise(hook)}}>
        <div style={{fontSize: H.size, fontWeight: 700, lineHeight: 1.05}}>{tk.hook}</div>
        <div style={{fontSize: H.size * 0.46, fontWeight: 400, marginTop: 14}}>Parkeer overdekt in {l.stad}</div>
      </div>
      <div style={{position: 'absolute', left: H.x, top: H.y, width: H.w, textAlign: 'center', color: colors.wit, ...rise(tekst2)}}>
        <div style={{fontSize: H.size, fontWeight: 700, lineHeight: 1.05}}>{tk.uit}</div>
        <div style={{fontSize: H.size * 0.46, fontWeight: 400, marginTop: 14}}>
          <span style={{fontWeight: 300}}>Parking </span>
          <span style={{fontWeight: 700}}>{l.naam}</span>
        </div>
      </div>

      <AbsoluteFill style={{background: colors.blauw, opacity: 0.96 * dim}} />
      <Feiten frame={frame} start={T.feiten} F={g.feiten} kicker={tk.kicker} naam={l.naam} stad={l.stad} feiten={d.feiten} />

      <AbsoluteFill style={{background: colors.blauw, opacity: 0.94 * tween(frame, T.cta - 10, T.cta + 16)}} />
      <EindCta start={T.cta} reserveer={RESERVEERBAAR.has(l.id)} k={CTA_GEO[formaat]} />
    </AbsoluteFill>
  );
};

export const WEER_SIZE: Record<ZoekFormaat, {width: number; height: number}> = {
  staand: {width: 1080, height: 1920},
  liggend: {width: 1920, height: 1080},
};
