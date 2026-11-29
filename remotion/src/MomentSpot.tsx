import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {TASSEN_PADEN, TASSEN_VB} from './figuurPad';
import {Fonts} from './components';
import {colors, font} from './theme';
import {ease, tween, useUbuntu} from './LocatieSpot';
import {CTA_GEO, EindCta, type ZoekFormaat} from './ZoekSpot';
import {RESERVEERBAAR, locaties} from './locaties';
import {Feiten, type FeitenGeo} from './Feiten';
import type {Momentje} from './momentjes';

// "Het momentje", December: light snow, a December calendar card whose days light up one by one towards the holidays
// (24-26 get a star), then a card where a figure with shopping bags walks from the P to the shops with the walking time.
// Then three facts and the shared end screen. No dates of shopping Sundays or holiday hours (not on the pages).
// 60 fps, 9:16 and 16:9. No box-shadows or blur.

type Geo = {
  w: number;
  h: number;
  tekst: {x: number; y: number; w: number; size: number; align: 'center' | 'left'};
  kal: {x: number; y: number; w: number; h: number};
  route: {x: number; y: number; w: number; h: number};
  feiten: FeitenGeo;
};

const GEO: Record<ZoekFormaat, Geo> = {
  staand: {
    w: 1080,
    h: 1920,
    tekst: {x: 70, y: 290, w: 940, size: 92, align: 'center'},
    kal: {x: 110, y: 700, w: 860, h: 780},
    route: {x: 70, y: 820, w: 940, h: 460},
    feiten: {titelX: 70, titelY: 330, titelW: 940, titel: 96, align: 'center', x: 70, y: 820, w: 940, h: 190, gap: 34, tekst: 54, icoon: 120},
  },
  liggend: {
    w: 1920,
    h: 1080,
    tekst: {x: 100, y: 300, w: 760, size: 84, align: 'left'},
    kal: {x: 960, y: 120, w: 860, h: 840},
    route: {x: 900, y: 300, w: 920, h: 460},
    feiten: {titelX: 100, titelY: 330, titelW: 700, titel: 96, align: 'left', x: 860, y: 240, w: 960, h: 170, gap: 30, tekst: 50, icoon: 110},
  },
};

const T = {kal: [20, 60], dagen: [70, 250], wissel: 290, lopen: [330, 470], feiten: 530, cta: 730, duration: 900};
export const momentTimeline = () => T;
const START = 1; // 1 December 2026 is a Tuesday (column 1 with Monday = 0).
const DAGEN = ['ma', 'di', 'wo', 'do', 'vr', 'za', 'zo'];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const hash = (i: number, k: number) => {
  const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return s - Math.floor(s);
};

const Ster: React.FC<{size: number; kleur: string}> = ({size, kleur}) => (
  <svg width={size} height={size} viewBox="-50 -50 100 100">
    <polygon points={Array.from({length: 10}, (_, i) => {
      const r = i % 2 === 0 ? 46 : 20;
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      return `${r * Math.cos(a)},${r * Math.sin(a)}`;
    }).join(' ')} fill={kleur} />
  </svg>
);

const Kalender: React.FC<{g: Geo; frame: number}> = ({g, frame}) => {
  const K = g.kal;
  const kop = K.h * 0.16;
  const rijH = (K.h - kop - K.h * 0.1) / 5;
  const kolW = (K.w - 40) / 7;
  const aan = (dag: number) => tween(frame, lerp(T.dagen[0], T.dagen[1], (dag - 1) / 26), lerp(T.dagen[0], T.dagen[1], (dag - 1) / 26) + 12, ease(0.2, 1.4, 0.4, 1));
  return (
    <div style={{position: 'absolute', left: K.x, top: K.y, width: K.w, height: K.h, borderRadius: 40, background: colors.wit, overflow: 'hidden'}}>
      <div style={{height: kop, background: colors.aqua, color: colors.wit, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: kop * 0.5, fontWeight: 700}}>December</div>
      <div style={{position: 'absolute', left: 20, top: kop + 8, width: K.w - 40, display: 'flex'}}>
        {DAGEN.map((d) => (
          <div key={d} style={{width: kolW, textAlign: 'center', color: colors.blauw, opacity: 0.6, fontSize: rijH * 0.3, fontWeight: 700}}>{d}</div>
        ))}
      </div>
      {Array.from({length: 31}, (_, i) => {
        const dag = i + 1;
        const pos = START + i;
        const kol = pos % 7;
        const rij = Math.floor(pos / 7);
        const x = 20 + kol * kolW;
        const y = kop + K.h * 0.1 + rij * rijH;
        const feest = dag >= 24 && dag <= 26;
        const v = dag <= 26 ? aan(dag) : 0;
        const r = Math.min(kolW, rijH) * 0.42;
        return (
          <div key={dag} style={{position: 'absolute', left: x, top: y, width: kolW, height: rijH, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            {v > 0 ? (
              feest ? (
                <div style={{position: 'absolute', transform: `scale(${v})`}}>
                  <Ster size={r * 2.9} kleur={colors.aqua} />
                </div>
              ) : (
                <div style={{position: 'absolute', width: 2 * r, height: 2 * r, borderRadius: '50%', background: '#D4F0F5', transform: `scale(${v})`}} />
              )
            ) : null}
            <div style={{position: 'relative', color: feest && v > 0.5 ? colors.wit : colors.blauw, fontSize: rijH * 0.36, fontWeight: feest ? 700 : 400}}>{dag}</div>
          </div>
        );
      })}
    </div>
  );
};

/** P sign, dotted path, shop front, and the figure with shopping bags walking along with the walking time. */
const Route: React.FC<{g: Geo; frame: number; loop: string; winkels: string}> = ({g, frame, loop, winkels}) => {
  const R = g.route;
  const p = tween(frame, T.lopen[0], T.lopen[1], ease(0.4, 0, 0.6, 1));
  const grond = R.h * 0.72;
  const x0 = R.w * 0.2;
  const x1 = R.w * 0.78;
  const fig = R.h * 0.42;
  const stap = Math.sin(frame * 0.5) * 4 * (p > 0 && p < 1 ? 1 : 0);
  const winkel = R.w * 0.2;
  // Everything in one SVG (card, sign, shop, figure, text): a clipped HTML card with a moving image inside made Chrome
  // paint only part of the card in some frames.
  const fs = fig / TASSEN_VB.h;
  const fx = lerp(x0, x1, p) - fig * 0.45;
  const fy = grond + 18 - fig + stap * 0.3;
  return (
    <svg width={R.w} height={R.h} style={{position: 'absolute', left: R.x, top: R.y}}>
      <rect width={R.w} height={R.h} rx={40} fill={colors.wit} />
      <line x1={x0} y1={grond + 18} x2={x1} y2={grond + 18} stroke={colors.aqua} strokeWidth={10} strokeLinecap="round" strokeDasharray="2 26" />
      {/* P sign */}
      <rect x={R.w * 0.05} y={grond - R.h * 0.42} width={R.h * 0.3} height={R.h * 0.3} rx={18} fill={colors.blauw} />
      <text x={R.w * 0.05 + R.h * 0.15} y={grond - R.h * 0.42 + R.h * 0.235} textAnchor="middle" fontFamily="Ubuntu" fontWeight={700} fontSize={R.h * 0.24} fill={colors.wit}>P</text>
      <rect x={R.w * 0.05 + R.h * 0.15 - 6} y={grond - R.h * 0.12} width={12} height={R.h * 0.12 + 18} fill={colors.blauw} />
      {/* Shop front with a striped awning */}
      <g transform={`translate(${R.w * 0.95 - winkel} ${grond - R.h * 0.5})`}>
        <rect x={0} y={R.h * 0.12} width={winkel} height={R.h * 0.38 + 18} fill="#E3F5F8" />
        {Array.from({length: 5}, (_, i) => (
          <path key={i} d={`M${(i * winkel) / 5} 0 h${winkel / 5} v${R.h * 0.1} a${winkel / 10} ${winkel / 10} 0 0 1 ${-winkel / 5} 0 Z`} fill={i % 2 === 0 ? colors.aqua : colors.blauw} />
        ))}
        <rect x={winkel * 0.12} y={R.h * 0.22} width={winkel * 0.34} height={R.h * 0.2} rx={6} fill={colors.wit} />
        <rect x={winkel * 0.56} y={R.h * 0.22} width={winkel * 0.32} height={R.h * 0.28 + 18} rx={6} fill={colors.blauw} />
      </g>
      <g transform={`translate(${fx} ${fy}) scale(${fs})`}>
        {TASSEN_PADEN.map((d, i) => (
          <path key={i} d={d} fill={colors.blauw} />
        ))}
      </g>
      <text x={R.w / 2} y={R.h * 0.06 + R.h * 0.13} textAnchor="middle" fontFamily="Ubuntu" fill={colors.blauw}>
        <tspan fontSize={R.h * 0.13} fontWeight={700}>{loop}</tspan>
        <tspan fontSize={R.h * 0.09} fontWeight={400}> {loop === 'Direct' ? 'bij' : 'naar'} {winkels}</tspan>
      </text>
    </svg>
  );
};

export const MomentSpot: React.FC<{momentje: Momentje; formaat?: ZoekFormaat}> = ({momentje: d, formaat = 'staand'}) => {
  const frame = useCurrentFrame();
  const ready = useUbuntu();
  if (!ready) return <AbsoluteFill style={{background: colors.blauw}} />;
  const g = GEO[formaat];
  const l = locaties.find((x) => x.slug === d.slug);
  if (!l) throw new Error(`Onbekende locatie ${d.slug}`);
  const uit = ease(0.2, 0.9, 0.3, 1);
  const X = g.tekst;

  const kalIn = tween(frame, T.kal[0], T.kal[1], uit);
  const kalUit = tween(frame, T.wissel - 20, T.wissel + 10, ease(0.5, 0, 0.7, 1));
  const routeIn = tween(frame, T.wissel, T.wissel + 30, uit);
  const hook = tween(frame, 6, 30, uit) * (1 - tween(frame, T.wissel - 20, T.wissel));
  const tekst2 = tween(frame, T.wissel, T.wissel + 24, uit) * (1 - tween(frame, T.feiten - 24, T.feiten - 4));
  const dim = tween(frame, T.feiten - 20, T.feiten + 10);
  const rise = (v: number): React.CSSProperties => ({opacity: v, transform: `translateY(${(1 - Math.min(1, v * 1.4)) * 40}px)`});

  return (
    <AbsoluteFill style={{background: colors.blauw, fontFamily: font, overflow: 'hidden'}}>
      <Fonts />
      {/* Light snow */}
      <svg width={g.w} height={g.h} style={{position: 'absolute', left: 0, top: 0}}>
        {Array.from({length: 70}, (_, i) => {
          const v = 40 + 60 * hash(i, 2);
          const y = ((hash(i, 3) * (g.h + 40) + (frame * v) / 60) % (g.h + 40)) - 20;
          const x = hash(i, 1) * g.w + Math.sin(frame * 0.03 + i) * 14;
          return <circle key={i} cx={x} cy={y} r={3 + 5 * hash(i, 4)} fill={colors.wit} opacity={0.25 + 0.35 * hash(i, 5)} />;
        })}
      </svg>

      {frame < T.wissel + 12 ? <div style={{opacity: kalIn * (1 - kalUit), transform: `translateY(${(1 - kalIn) * 80 - kalUit * 60}px) scale(${1 - 0.06 * kalUit})`}}>
        <Kalender g={g} frame={frame} />
      </div> : null}
      {frame >= T.wissel && frame < T.feiten + 12 ? (
        <div style={routeIn < 1 ? {opacity: routeIn, transform: `translateY(${(1 - routeIn) * 80}px)`} : undefined}>
          <Route g={g} frame={frame} loop={d.loop} winkels={d.winkels} />
        </div>
      ) : null}

      <div style={{position: 'absolute', left: X.x, top: X.y, width: X.w, textAlign: X.align, color: colors.wit, ...rise(hook)}}>
        <div style={{fontSize: X.size, fontWeight: 700, lineHeight: 1.05}}>Cadeaus kopen voor de feestdagen?</div>
      </div>
      <div style={{position: 'absolute', left: X.x, top: X.y, width: X.w, textAlign: X.align, color: colors.wit, ...rise(tekst2)}}>
        <div style={{fontSize: X.size, fontWeight: 700, lineHeight: 1.05}}>Parkeer vlak bij de winkels</div>
        <div style={{fontSize: X.size * 0.46, fontWeight: 400, marginTop: 16}}>
          <span style={{fontWeight: 300}}>Parking </span>
          <span style={{fontWeight: 700}}>{l.naam}</span>
        </div>
      </div>

      <AbsoluteFill style={{background: colors.blauw, opacity: 0.96 * dim}} />
      <Feiten frame={frame} start={T.feiten} F={g.feiten} kicker="Shoppen in december" naam={l.naam} stad={l.stad} feiten={d.feiten} />

      <AbsoluteFill style={{background: colors.blauw, opacity: 0.94 * tween(frame, T.cta - 10, T.cta + 16)}} />
      <EindCta start={T.cta} reserveer={RESERVEERBAAR.has(l.id)} k={CTA_GEO[formaat]} />
    </AbsoluteFill>
  );
};

export const MOMENT_SIZE: Record<ZoekFormaat, {width: number; height: number}> = {
  staand: {width: 1080, height: 1920},
  liggend: {width: 1920, height: 1080},
};
