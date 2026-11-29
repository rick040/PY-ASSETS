import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Fonts} from './components';
import {colors, font} from './theme';
import {ease, tween, useUbuntu} from './LocatieSpot';
import {CTA_GEO, EindCta, type ZoekFormaat} from './ZoekSpot';
import {RESERVEERBAAR, locaties} from './locaties';
import {Feiten, type FeitenGeo} from './Feiten';
import {euro} from './maandrekeningen';
import type {Filmavond} from './filmavonden';

// "Filmavond": a cinema hall in one SVG (screen, curtains, projector beam, rows of seats, a popcorn bucket with popping
// kernels). The screen runs a film-leader countdown 3-2-1, flashes, and shows the parking price for Pathé visitors.
// Then "Parking X", three facts and the shared end screen. Pathé as text only. 60 fps, 9:16 and 16:9. No box-shadows or blur.

type Geo = {
  w: number;
  h: number;
  tekst: {x: number; y: number; w: number; size: number; align: 'center' | 'left'};
  scene: {x: number; y: number; s: number};
  feiten: FeitenGeo;
};

const GEO: Record<ZoekFormaat, Geo> = {
  staand: {
    w: 1080,
    h: 1920,
    tekst: {x: 70, y: 250, w: 940, size: 96, align: 'center'},
    scene: {x: 90, y: 590, s: 1},
    feiten: {titelX: 70, titelY: 330, titelW: 940, titel: 96, align: 'center', x: 70, y: 820, w: 940, h: 190, gap: 34, tekst: 50, icoon: 120},
  },
  liggend: {
    w: 1920,
    h: 1080,
    tekst: {x: 100, y: 300, w: 720, size: 88, align: 'left'},
    scene: {x: 930, y: 110, s: 0.97},
    feiten: {titelX: 100, titelY: 330, titelW: 700, titel: 96, align: 'left', x: 860, y: 240, w: 960, h: 170, gap: 30, tekst: 46, icoon: 110},
  },
};

const T = {scene: [20, 50], tellen: [70, 250], flits: 250, prijs: 262, tekst2: 300, feiten: 480, cta: 680, duration: 850};
export const filmTimeline = () => T;

const DOEK = {x: 130, y: 80, w: 640, h: 360};

const hash = (i: number, k: number) => {
  const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return s - Math.floor(s);
};

export const FilmSpot: React.FC<{film: Filmavond; formaat?: ZoekFormaat}> = ({film: d, formaat = 'staand'}) => {
  const frame = useCurrentFrame();
  const ready = useUbuntu();
  if (!ready) return <AbsoluteFill style={{background: colors.blauw}} />;
  const g = GEO[formaat];
  const l = locaties.find((x) => x.slug === d.slug);
  if (!l) throw new Error(`Onbekende locatie ${d.slug}`);
  const uit = ease(0.2, 0.9, 0.3, 1);

  const sceneIn = tween(frame, T.scene[0], T.scene[1], uit);
  const tel = frame >= T.tellen[0] && frame < T.tellen[1];
  const per = (T.tellen[1] - T.tellen[0]) / 3;
  const k = Math.floor((frame - T.tellen[0]) / per);
  const getal = 3 - k;
  const sweep = ((frame - T.tellen[0]) % per) / per;
  const flits = frame >= T.flits && frame < T.flits + 14 ? 1 - (frame - T.flits) / 14 : 0;
  const prijs = tween(frame, T.prijs, T.prijs + 22, ease(0.2, 1.4, 0.4, 1));
  const X = g.tekst;
  const hook = tween(frame, 6, 30, uit) * (1 - tween(frame, T.tekst2 - 20, T.tekst2));
  const tekst2 = tween(frame, T.tekst2, T.tekst2 + 24, uit) * (1 - tween(frame, T.feiten - 24, T.feiten - 4));
  const dim = tween(frame, T.feiten - 20, T.feiten + 10);
  const rise = (v: number): React.CSSProperties => ({opacity: v, transform: `translateY(${(1 - Math.min(1, v * 1.4)) * 40}px)`});
  const S = g.scene;
  const cx = DOEK.x + DOEK.w / 2;
  const cy = DOEK.y + DOEK.h / 2;
  const r = 120;
  const hoek = sweep * Math.PI * 2;
  const sx = cx + r * Math.sin(hoek);
  const sy = cy - r * Math.cos(hoek);

  return (
    <AbsoluteFill style={{background: colors.blauw, fontFamily: font, overflow: 'hidden'}}>
      <Fonts />
      {frame < T.feiten + 12 ? (
        <svg width={g.w} height={g.h} style={{position: 'absolute', left: 0, top: 0, opacity: sceneIn}}>
          <g transform={`translate(${S.x} ${S.y}) scale(${S.s})`}>
            <rect x={0} y={0} width={900} height={880} rx={36} fill="#0B1638" />
            {/* Projector beam from the back of the hall */}
            <polygon points={`${430},${880} ${470},${880} ${DOEK.x + DOEK.w},${DOEK.y + DOEK.h} ${DOEK.x},${DOEK.y + DOEK.h}`} fill={colors.wit} opacity={0.05 + 0.12 * flits} />
            {/* Screen */}
            <rect x={DOEK.x - 10} y={DOEK.y - 10} width={DOEK.w + 20} height={DOEK.h + 20} rx={8} fill="#2A4290" />
            <rect x={DOEK.x} y={DOEK.y} width={DOEK.w} height={DOEK.h} fill={tel ? '#C9D6EE' : colors.wit} />
            {tel ? (
              <>
                <line x1={DOEK.x} y1={cy} x2={DOEK.x + DOEK.w} y2={cy} stroke={colors.blauw} strokeWidth={3} opacity={0.4} />
                <line x1={cx} y1={DOEK.y} x2={cx} y2={DOEK.y + DOEK.h} stroke={colors.blauw} strokeWidth={3} opacity={0.4} />
                <path d={`M${cx} ${cy} L${cx} ${cy - r} A${r} ${r} 0 ${sweep > 0.5 ? 1 : 0} 1 ${sx} ${sy} Z`} fill={colors.blauw} opacity={0.25} />
                <circle cx={cx} cy={cy} r={r} fill="none" stroke={colors.blauw} strokeWidth={6} />
                <circle cx={cx} cy={cy} r={r + 26} fill="none" stroke={colors.blauw} strokeWidth={3} opacity={0.6} />
                <text x={cx} y={cy + 62} textAnchor="middle" fontFamily="Ubuntu" fontWeight={700} fontSize={180} fill={colors.blauw}>
                  {getal}
                </text>
              </>
            ) : null}
            {prijs > 0 ? (
              <g transform={`translate(${cx} ${cy}) scale(${prijs})`}>
                <text y={-86} textAnchor="middle" fontFamily="Ubuntu" fontSize={40} fill={colors.blauw}>
                  Naar de film? Parkeren:
                </text>
                <text y={40} textAnchor="middle" fontFamily="Ubuntu" fontWeight={700} fontSize={150} fill={colors.aqua}>
                  {euro(d.prijs)}
                </text>
                <text y={100} textAnchor="middle" fontFamily="Ubuntu" fontWeight={700} fontSize={40} fill={colors.blauw}>
                  {d.duur}
                </text>
                {d.noot ? (
                  <text y={146} textAnchor="middle" fontFamily="Ubuntu" fontSize={30} fill={colors.blauw} opacity={0.75}>
                    {d.noot}
                  </text>
                ) : null}
              </g>
            ) : null}
            {flits > 0 ? <rect x={DOEK.x} y={DOEK.y} width={DOEK.w} height={DOEK.h} fill={colors.wit} opacity={flits} /> : null}
            {/* Curtains and valance */}
            {[0, 1].map((side) => (
              <g key={side} transform={side ? `translate(900 0) scale(-1 1)` : undefined}>
                <path d={`M36 0 H120 V480 Q80 500 36 480 V36 a36 36 0 0 1 0 0 Z`} fill="#1E3577" />
                {[56, 78, 100].map((x) => (
                  <line key={x} x1={x} y1={30} x2={x} y2={478} stroke="#14275F" strokeWidth={6} />
                ))}
              </g>
            ))}
            <path d="M36 0 H864 a36 36 0 0 1 36 36 V52 H0 V36 a36 36 0 0 1 36 -36 Z" fill="#1E3577" />
            {/* Rows of seats with a few heads */}
            {[0, 1, 2].map((rij) => {
              const y = 600 + rij * 95;
              const n = 7 + rij;
              const bw = 860 / n;
              return (
                <g key={rij}>
                  {Array.from({length: n}, (_, i) => {
                    const x = 20 + i * bw;
                    const hoofd = hash(i + rij * 11, 3) > 0.55;
                    return (
                      <g key={i}>
                        {hoofd ? <circle cx={x + bw / 2} cy={y - 10} r={bw * 0.2} fill="#24387A" /> : null}
                        <rect x={x + 6} y={y} width={bw - 12} height={90} rx={22} fill={rij === 2 ? '#1E3577' : '#16295F'} />
                      </g>
                    );
                  })}
                </g>
              );
            })}
            {/* Popcorn bucket with popping kernels */}
            <g transform="translate(700 690)">
              {Array.from({length: 9}, (_, i) => {
                const p = ((frame + i * 13) % 70) / 70;
                const sprong = frame > T.scene[1] ? Math.sin(p * Math.PI) * (30 + 40 * hash(i, 5)) : 0;
                return <circle key={i} cx={-40 + i * 10 + 6 * Math.sin(i)} cy={-6 - sprong * (i % 3 === 0 ? 1 : 0.15)} r={14} fill={colors.wit} />;
              })}
              <path d="M-62 0 H62 L48 150 H-48 Z" fill={colors.wit} />
              {[-40, -8, 24].map((x) => (
                <path key={x} d={`M${x} 0 h16 l-2 150 h-14 Z`} fill={colors.aqua} transform={`skewX(${-x * 0.12})`} />
              ))}
            </g>
          </g>
        </svg>
      ) : null}

      <div style={{position: 'absolute', left: X.x, top: X.y, width: X.w, textAlign: X.align, color: colors.wit, ...rise(hook)}}>
        <div style={{fontSize: X.size, fontWeight: 700, lineHeight: 1.05}}>Filmavond?</div>
        <div style={{fontSize: X.size * 0.46, fontWeight: 400, marginTop: 14}}>Parkeer {d.waar}</div>
      </div>
      <div style={{position: 'absolute', left: X.x, top: X.y, width: X.w, textAlign: X.align, color: colors.wit, ...rise(tekst2)}}>
        <div style={{fontSize: X.size * 0.8, fontWeight: 700, lineHeight: 1.05}}>{euro(d.prijs)} voor je film</div>
        <div style={{fontSize: X.size * 0.46, fontWeight: 400, marginTop: 14}}>
          <span style={{fontWeight: 300}}>Parking </span>
          <span style={{fontWeight: 700}}>{l.naam}</span>
        </div>
      </div>

      <AbsoluteFill style={{background: colors.blauw, opacity: 0.96 * dim}} />
      <Feiten frame={frame} start={T.feiten} F={g.feiten} kicker="Filmavond" naam={l.naam} stad={l.stad} feiten={d.feiten} />

      <AbsoluteFill style={{background: colors.blauw, opacity: 0.94 * tween(frame, T.cta - 10, T.cta + 16)}} />
      <EindCta start={T.cta} reserveer={RESERVEERBAAR.has(l.id)} k={CTA_GEO[formaat]} />
    </AbsoluteFill>
  );
};

export const FILM_SIZE: Record<ZoekFormaat, {width: number; height: number}> = {
  staand: {width: 1080, height: 1920},
  liggend: {width: 1920, height: 1080},
};
