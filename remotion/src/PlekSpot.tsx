import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Fonts} from './components';
import {colors, font} from './theme';
import {ease, tween, useUbuntu, wrap} from './LocatieSpot';
import {CTA_GEO, EindCta, type ZoekFormaat} from './ZoekSpot';
import {RESERVEERBAAR, locaties} from './locaties';
import {Feiten, type FeitenGeo} from './Feiten';
import type {Plek} from './plekken';

// "De plekkenteller": "Hoeveel plekken heeft Parking X?" The bays of a car park seen from above light up one by one
// (an aqua tile with a P, a free space, never a full car park) while a counter rolls up to the number of spaces on the location page; the number settles with a pop. Then three facts and the shared end
// screen. The grid is an illustration (it does not show every space). 60 fps, 9:16 and 16:9. No box-shadows or blur.

type Geo = {
  w: number;
  h: number;
  vraag: {x: number; y: number; w: number; size: number; align: 'center' | 'left'};
  teller: {x: number; y: number; w: number; size: number; align: 'center' | 'left'};
  /** Grid: left, top, columns, double rows, bay width and depth, aisle. */
  raster: {x: number; y: number; kol: number; dubbel: number; bw: number; bh: number; pad: number};
  feiten: FeitenGeo;
};

const GEO: Record<ZoekFormaat, Geo> = {
  staand: {
    w: 1080,
    h: 1920,
    vraag: {x: 70, y: 280, w: 940, size: 72, align: 'center'},
    teller: {x: 70, y: 470, w: 940, size: 200, align: 'center'},
    raster: {x: 70, y: 920, kol: 12, dubbel: 4, bw: 78, bh: 72, pad: 48},
    feiten: {titelX: 70, titelY: 330, titelW: 940, titel: 96, align: 'center', x: 70, y: 820, w: 940, h: 190, gap: 34, tekst: 52, icoon: 120},
  },
  liggend: {
    w: 1920,
    h: 1080,
    vraag: {x: 100, y: 200, w: 760, size: 64, align: 'left'},
    teller: {x: 100, y: 420, w: 760, size: 190, align: 'left'},
    raster: {x: 940, y: 150, kol: 11, dubbel: 4, bw: 80, bh: 78, pad: 42},
    feiten: {titelX: 100, titelY: 330, titelW: 700, titel: 96, align: 'left', x: 860, y: 240, w: 960, h: 170, gap: 30, tekst: 48, icoon: 110},
  },
};

const T = {tellen: [70, 400], feiten: 520, cta: 720, duration: 890};
export const plekTimeline = () => T;

const hash = (i: number, k: number) => {
  const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return s - Math.floor(s);
};
const nl = (n: number) => n.toLocaleString('nl-NL').replace(/,/g, '.');

/** A counted bay: an aqua tile with a white P, `s` = scale 0..1 for the pop-in. */
const Vak: React.FC<{x: number; y: number; w: number; h: number; s: number}> = ({x, y, w, h, s}) => {
  if (s <= 0) return null;
  const vw = w - 16;
  const vh = h - 16;
  return (
    <g transform={`translate(${x + w / 2} ${y + h / 2}) scale(${s})`}>
      <rect x={-vw / 2} y={-vh / 2} width={vw} height={vh} rx={12} fill={colors.aqua} />
      <text x={0} y={vh * 0.2} textAnchor="middle" fontFamily="Ubuntu" fontWeight={700} fontSize={vh * 0.6} fill={colors.wit}>
        P
      </text>
    </g>
  );
};

export const PlekSpot: React.FC<{plek: Plek; formaat?: ZoekFormaat}> = ({plek: d, formaat = 'staand'}) => {
  const frame = useCurrentFrame();
  const ready = useUbuntu();
  if (!ready) return <AbsoluteFill style={{background: colors.blauw}} />;
  const g = GEO[formaat];
  const l = locaties.find((x) => x.slug === d.slug);
  if (!l) throw new Error(`Onbekende locatie ${d.slug}`);
  const uit = ease(0.2, 0.9, 0.3, 1);

  const frac = tween(frame, T.tellen[0], T.tellen[1], ease(0.3, 0, 0.25, 1));
  const waarde = Math.round(d.aantal * frac);
  const klaar = frame >= T.tellen[1];
  const pop = klaar ? 1 + 0.08 * Math.sin(Math.min(1, (frame - T.tellen[1]) / 18) * Math.PI) : 1;

  // Bays and cars: every bay gets a random rank; a car pops in when the counter passes its share.
  const R = g.raster;
  const vakken: {x: number; y: number}[] = [];
  for (let d2 = 0; d2 < R.dubbel; d2++) {
    for (let rij = 0; rij < 2; rij++) {
      for (let k = 0; k < R.kol; k++) {
        vakken.push({x: R.x + k * R.bw, y: R.y + d2 * (2 * R.bh + R.pad) + rij * R.bh});
      }
    }
  }
  const n = vakken.length;
  const rang = vakken.map((_, i) => i).sort((a, b) => hash(a, 1) - hash(b, 1));
  const plaats = new Array(n);
  rang.forEach((v, r) => (plaats[v] = r));
  const rasterIn = tween(frame, 20, 60, uit);
  const rasterW = R.kol * R.bw;
  const rasterH = R.dubbel * (2 * R.bh + R.pad) - R.pad;

  const vraag = tween(frame, 6, 30, uit);
  const tellerIn = tween(frame, T.tellen[0] - 20, T.tellen[0] + 6, uit);
  const extra = tween(frame, T.tellen[1] + 10, T.tellen[1] + 34, uit);
  const weg = 1 - tween(frame, T.feiten - 24, T.feiten - 4);
  const dim = tween(frame, T.feiten - 20, T.feiten + 10);
  const V = g.vraag;
  // Long names wrap the question onto an extra line: move the counter down by that much.
  const extraRegels = wrap(`Parking ${l.naam}?`, V.size, '700', V.w).length - 1;
  const C = {...g.teller, y: g.teller.y + extraRegels * V.size * 1.15};

  return (
    <AbsoluteFill style={{background: colors.blauw, fontFamily: font, overflow: 'hidden'}}>
      <Fonts />
      <svg width={g.w} height={g.h} style={{position: 'absolute', left: 0, top: 0, opacity: rasterIn}}>
        <rect x={R.x - 24} y={R.y - 24} width={rasterW + 48} height={rasterH + 48} rx={28} fill="#14275F" />
        {Array.from({length: R.dubbel}, (_, d2) => {
          const y0 = R.y + d2 * (2 * R.bh + R.pad);
          return (
            <g key={d2}>
              {Array.from({length: R.kol + 1}, (_, k) => (
                <line key={k} x1={R.x + k * R.bw} y1={y0} x2={R.x + k * R.bw} y2={y0 + 2 * R.bh} stroke={colors.wit} strokeWidth={4} opacity={0.5} />
              ))}
              <line x1={R.x} y1={y0 + R.bh} x2={R.x + rasterW} y2={y0 + R.bh} stroke={colors.wit} strokeWidth={4} opacity={0.5} />
            </g>
          );
        })}
        {vakken.map((v, i) => {
          const s = Math.max(0, Math.min(1, (frac * (n + 1.5) - plaats[i]) / 1.5));
          const sch = s < 1 ? s * (1.15 - 0.15 * s) : 1;
          return <Vak key={i} x={v.x} y={v.y} w={R.bw} h={R.bh} s={sch} />;
        })}
      </svg>

      <div style={{position: 'absolute', left: V.x, top: V.y, width: V.w, textAlign: V.align, color: colors.wit, opacity: vraag * weg}}>
        <div style={{fontSize: V.size, fontWeight: 400, lineHeight: 1.15}}>Hoeveel plekken heeft</div>
        <div style={{fontSize: V.size, lineHeight: 1.15}}>
          <span style={{fontWeight: 300}}>Parking </span>
          <span style={{fontWeight: 700}}>{l.naam}</span>?
        </div>
      </div>
      <div style={{position: 'absolute', left: C.x, top: C.y, width: C.w, textAlign: C.align, color: colors.wit, opacity: tellerIn * weg}}>
        <div style={{fontSize: C.size, fontWeight: 700, lineHeight: 1, fontVariantNumeric: 'tabular-nums', color: klaar ? colors.aqua : colors.wit, transform: `scale(${pop})`, transformOrigin: C.align === 'center' ? '50% 50%' : '0% 50%'}}>{nl(waarde)}</div>
        <div style={{fontSize: C.size * 0.3, fontWeight: 400, marginTop: 6}}>parkeerplaatsen</div>
        {d.extra ? <div style={{fontSize: C.size * 0.2, fontWeight: 700, marginTop: 12, opacity: extra}}>{d.extra}</div> : null}
      </div>

      <AbsoluteFill style={{background: colors.blauw, opacity: 0.96 * dim}} />
      <Feiten frame={frame} start={T.feiten} F={g.feiten} kicker={`${nl(d.aantal)} parkeerplaatsen`} naam={l.naam} stad={l.stad} feiten={d.feiten} />

      <AbsoluteFill style={{background: colors.blauw, opacity: 0.94 * tween(frame, T.cta - 10, T.cta + 16)}} />
      <EindCta start={T.cta} reserveer={RESERVEERBAAR.has(l.id)} k={CTA_GEO[formaat]} />
    </AbsoluteFill>
  );
};

export const PLEK_SIZE: Record<ZoekFormaat, {width: number; height: number}> = {
  staand: {width: 1080, height: 1920},
  liggend: {width: 1920, height: 1080},
};
