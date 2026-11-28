import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Fonts} from './components';
import {colors, font} from './theme';
import {ease, tween, useUbuntu} from './LocatieSpot';
import {CTA_GEO, EindCta, type ZoekFormaat} from './ZoekSpot';
import {RESERVEERBAAR, locaties} from './locaties';
import {Feiten, Maan, Zon, type FeitenGeo} from './Feiten';
import type {Klok, Tarief} from './klokken';

// "De klok rond": an analogue clock runs from three hours before the evening rate starts to two hours after. The sky goes
// from day to night, the sun sinks and the moon comes up, and at the exact hour the price card flips from the day rate to
// the evening rate. Then three facts and the shared end screen. 60 fps, 9:16 and 16:9. No box-shadows or blur.

type Geo = {
  w: number;
  h: number;
  hook: {x: number; y: number; w: number; size: number; align: 'center' | 'left'};
  klok: {cx: number; cy: number; r: number};
  tijdY: number;
  kaart: {x: number; y: number; w: number; h: number};
  feiten: FeitenGeo;
};

const GEO: Record<ZoekFormaat, Geo> = {
  staand: {
    w: 1080,
    h: 1920,
    hook: {x: 70, y: 290, w: 940, size: 96, align: 'center'},
    klok: {cx: 540, cy: 900, r: 250},
    tijdY: 1180,
    kaart: {x: 140, y: 1290, w: 800, h: 300},
    feiten: {titelX: 70, titelY: 330, titelW: 940, titel: 96, align: 'center', x: 70, y: 820, w: 940, h: 190, gap: 34, tekst: 52, icoon: 120},
  },
  liggend: {
    w: 1920,
    h: 1080,
    hook: {x: 100, y: 80, w: 1720, size: 88, align: 'left'},
    klok: {cx: 520, cy: 600, r: 250},
    tijdY: 880,
    kaart: {x: 960, y: 420, w: 860, h: 320},
    feiten: {titelX: 100, titelY: 330, titelW: 700, titel: 96, align: 'left', x: 860, y: 240, w: 960, h: 170, gap: 30, tekst: 48, icoon: 110},
  },
};

const T = {loop: [100, 400], feiten: 500, cta: 700, duration: 870};
export const klokTimeline = () => T;
const VOOR = 3;
const NA = 2;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const mix = (a: string, b: string, t: number) => {
  const p = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [p(a), p(b)];
  return `rgb(${x.map((v, i) => Math.round(lerp(v, y[i], t))).join(',')})`;
};
const uur = (h: number) => {
  const m = ((h % 24) + 24) % 24;
  return `${String(Math.floor(m)).padStart(2, '0')}:${String(Math.floor((m % 1) * 60)).padStart(2, '0')}`;
};

const PrijsKaart: React.FC<{g: Geo; t: Tarief; nacht: boolean; flip: number}> = ({g, t, nacht, flip}) => {
  const K = g.kaart;
  return (
    <div
      style={{
        position: 'absolute',
        left: K.x,
        top: K.y,
        width: K.w,
        height: K.h,
        borderRadius: 36,
        background: nacht ? colors.aqua : colors.wit,
        transform: `scaleY(${Math.abs(Math.cos(flip * Math.PI))})`,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        color: colors.blauw,
      }}
    >
      <div style={{fontSize: K.h * 0.15, fontWeight: 400, color: nacht ? colors.wit : colors.blauw}}>{t.label}</div>
      <div style={{fontSize: K.h * 0.4, fontWeight: 700, lineHeight: 1.05, color: nacht ? colors.wit : colors.blauw}}>{t.prijs}</div>
      <div style={{fontSize: K.h * 0.13, fontWeight: 400, color: nacht ? colors.wit : colors.blauw}}>{t.per}</div>
    </div>
  );
};

export const KlokSpot: React.FC<{klok: Klok; formaat?: ZoekFormaat}> = ({klok: k, formaat = 'staand'}) => {
  const frame = useCurrentFrame();
  const ready = useUbuntu();
  if (!ready) return <AbsoluteFill style={{background: colors.blauw}} />;
  const g = GEO[formaat];
  const l = locaties.find((x) => x.slug === k.slug);
  if (!l) throw new Error(`Onbekende locatie ${k.slug}`);
  const uit = ease(0.2, 0.9, 0.3, 1);

  // Time runs linearly from wissel - VOOR to wissel + NA.
  const p = tween(frame, T.loop[0], T.loop[1]);
  const h = k.wissel - VOOR + (VOOR + NA) * p;
  const wisselFrame = T.loop[0] + (T.loop[1] - T.loop[0]) * (VOOR / (VOOR + NA));
  const nacht = frame >= wisselFrame;
  const flip = frame >= wisselFrame - 9 && frame < wisselFrame + 9 ? (frame - (wisselFrame - 9)) / 18 : 0;
  // Dusk: the sky darkens over the last two hours before the switch.
  const schemer = tween(frame, wisselFrame - 120, wisselFrame + 10, ease(0.4, 0, 0.6, 1));
  const lucht = mix('#3FA7C9', '#0F1D45', schemer);

  const C = g.klok;
  const minuut = (h % 1) * 360;
  const uurHoek = ((h % 12) / 12) * 360;
  const tik = frame >= wisselFrame && frame < wisselFrame + 30 ? tween(frame, wisselFrame, wisselFrame + 30) : -1;

  const hook = tween(frame, 6, 30, uit) * (1 - tween(frame, T.feiten - 30, T.feiten - 10));
  const kaartIn = tween(frame, 40, 70, uit);
  const dim = tween(frame, T.feiten - 20, T.feiten + 10);
  const H = g.hook;

  // Sun sinks behind the bottom-right of the clock, moon rises at the top-left.
  const zonY = lerp(C.cy - C.r * 0.55, C.cy + C.r * 0.7, schemer);
  const maan = tween(frame, wisselFrame - 30, wisselFrame + 30);

  return (
    <AbsoluteFill style={{background: lucht, fontFamily: font, overflow: 'hidden'}}>
      <Fonts />
      {/* Stars */}
      <svg width={g.w} height={g.h} style={{position: 'absolute', left: 0, top: 0, opacity: schemer}}>
        {Array.from({length: 40}, (_, i) => {
          const r = (n: number) => {
            const s = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453;
            return s - Math.floor(s);
          };
          return <circle key={i} cx={r(1) * g.w} cy={r(2) * g.h * 0.9} r={2 + 3 * r(3)} fill={colors.wit} opacity={0.4 + 0.5 * Math.abs(Math.sin(frame * 0.05 + i))} />;
        })}
      </svg>
      <div style={{position: 'absolute', left: C.cx + C.r + 50 - 90, top: zonY - 90, opacity: 1 - schemer}}>
        <Zon size={180} kleur={colors.wit} />
      </div>
      <div style={{position: 'absolute', left: C.cx - C.r - 50 - 75, top: lerp(C.cy + C.r * 0.2, C.cy - C.r * 0.6, maan) - 75, opacity: maan}}>
        <Maan size={150} kleur={colors.wit} />
      </div>

      {/* Clock */}
      <svg width={2 * C.r + 40} height={2 * C.r + 40} style={{position: 'absolute', left: C.cx - C.r - 20, top: C.cy - C.r - 20}}>
        <g transform={`translate(${C.r + 20} ${C.r + 20})`}>
          {tik >= 0 ? <circle r={C.r + 30 * tik} fill="none" stroke={colors.aqua} strokeWidth={10} opacity={1 - tik} /> : null}
          <circle r={C.r} fill={colors.wit} />
          <circle r={C.r - 14} fill="none" stroke={colors.blauw} strokeWidth={6} opacity={0.15} />
          {Array.from({length: 12}, (_, i) => (
            <line key={i} y1={-C.r + 26} y2={-C.r + (i % 3 === 0 ? 70 : 50)} stroke={colors.blauw} strokeWidth={i % 3 === 0 ? 12 : 6} strokeLinecap="round" transform={`rotate(${i * 30})`} />
          ))}
          <line y1={20} y2={-C.r * 0.5} stroke={colors.blauw} strokeWidth={18} strokeLinecap="round" transform={`rotate(${uurHoek})`} />
          <line y1={26} y2={-C.r * 0.78} stroke={colors.aqua} strokeWidth={10} strokeLinecap="round" transform={`rotate(${minuut})`} />
          <circle r={18} fill={colors.blauw} />
        </g>
      </svg>
      <div style={{position: 'absolute', left: C.cx - 200, top: g.tijdY, width: 400, textAlign: 'center', color: colors.wit, fontSize: 64, fontWeight: 700, fontVariantNumeric: 'tabular-nums', opacity: kaartIn}}>
        {uur(h)}
      </div>

      <div style={{opacity: kaartIn}}>
        <PrijsKaart g={g} t={nacht ? k.avond : k.dag} nacht={nacht} flip={flip} />
      </div>

      <div style={{position: 'absolute', left: H.x, top: H.y, width: H.w, textAlign: H.align, color: colors.wit, opacity: hook, transform: `translateY(${(1 - Math.min(1, hook * 1.4)) * 40}px)`}}>
        <div style={{fontSize: H.size, fontWeight: 700, lineHeight: 1.05}}>{k.hook}</div>
        <div style={{fontSize: H.size * 0.46, fontWeight: 400, marginTop: 16}}>{k.sub}</div>
      </div>

      <AbsoluteFill style={{background: colors.blauw, opacity: 0.96 * dim}} />
      <Feiten frame={frame} start={T.feiten} F={g.feiten} kicker="Dag- en avondtarief" naam={l.naam} stad={l.stad} feiten={k.feiten} />

      <AbsoluteFill style={{background: colors.blauw, opacity: 0.94 * tween(frame, T.cta - 10, T.cta + 16)}} />
      <EindCta start={T.cta} reserveer={RESERVEERBAAR.has(l.id)} k={CTA_GEO[formaat]} />
    </AbsoluteFill>
  );
};

export const KLOK_SIZE: Record<ZoekFormaat, {width: number; height: number}> = {
  staand: {width: 1080, height: 1920},
  liggend: {width: 1920, height: 1080},
};
