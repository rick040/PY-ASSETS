import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Fonts} from './components';
import {colors, font} from './theme';
import {ease, tween, useUbuntu} from './LocatieSpot';
import {CTA_GEO, EindCta, type ZoekFormaat} from './ZoekSpot';
import {RESERVEERBAAR, locaties} from './locaties';
import {Feiten, type FeitenGeo} from './Feiten';
import {AUTO_PAD, AUTO_VB} from './autoPad';
import {LOPER_PADEN, LOPER_VB, ROLSTOEL_PADEN, ROLSTOEL_VB, TRAP_PADEN, TRAP_VB} from './pictoPaden';
import type {Trap} from './trappen';

// "Zonder trappen": "Slecht ter been?" A cross-section of the garage: the car on the parking level, the stairs get a
// crossed-out stairs badge, and a figure (the wheelchair pictogram where the page lists wheelchair access, otherwise the
// walking figure) rolls or walks into the lift, which rises one floor and lets it out. Then three facts and the shared end
// screen. The whole scene is one SVG with inlined pictograms (Chrome dropped moving images in cards). 60 fps, 9:16 and
// 16:9. No box-shadows or blur.

type Geo = {
  w: number;
  h: number;
  tekst: {x: number; y: number; w: number; size: number; align: 'center' | 'left'};
  /** The 900 x 880 scene, placed at x/y with scale s. */
  scene: {x: number; y: number; s: number};
  feiten: FeitenGeo;
};

const GEO: Record<ZoekFormaat, Geo> = {
  staand: {
    w: 1080,
    h: 1920,
    tekst: {x: 70, y: 280, w: 940, size: 92, align: 'center'},
    scene: {x: 90, y: 640, s: 1},
    feiten: {titelX: 70, titelY: 330, titelW: 940, titel: 96, align: 'center', x: 70, y: 820, w: 940, h: 190, gap: 34, tekst: 50, icoon: 120},
  },
  liggend: {
    w: 1920,
    h: 1080,
    tekst: {x: 100, y: 300, w: 720, size: 84, align: 'left'},
    scene: {x: 930, y: 110, s: 0.97},
    feiten: {titelX: 100, titelY: 330, titelW: 700, titel: 96, align: 'left', x: 860, y: 240, w: 960, h: 170, gap: 30, tekst: 46, icoon: 110},
  },
};

const T = {
  scene: [20, 50],
  figuur: [50, 75],
  naarLift: [80, 150],
  trap: [100, 125],
  dicht: [158, 176],
  op: [182, 272],
  open: [278, 296],
  uit: [304, 380],
  tekst2: 300,
  feiten: 480,
  cta: 680,
  duration: 850,
};
export const trapTimeline = () => T;

// Scene coordinates.
const BOVEN = 360;
const ONDER = 820;
const SCHACHT = {x: 560, w: 240};
const CABINE = {x: 580, w: 200, h: 300};
const TREDEN = 10;
const TRAP = {x0: 290, x1: 530};

const Picto: React.FC<{paden: {d: string; rand: boolean}[]; vb: {w: number; h: number}; h: number; kleur: string}> = ({paden, vb, h, kleur}) => (
  <g transform={`scale(${h / vb.h})`}>
    {paden.map((p, i) => (
      <path key={i} d={p.d} fill={kleur} stroke={p.rand ? colors.wit : undefined} strokeWidth={p.rand ? 0.37 : undefined} />
    ))}
  </g>
);

export const TrapSpot: React.FC<{trap: Trap; formaat?: ZoekFormaat}> = ({trap: d, formaat = 'staand'}) => {
  const frame = useCurrentFrame();
  const ready = useUbuntu();
  if (!ready) return <AbsoluteFill style={{background: colors.blauw}} />;
  const g = GEO[formaat];
  const l = locaties.find((x) => x.slug === d.slug);
  if (!l) throw new Error(`Onbekende locatie ${d.slug}`);
  const uit = ease(0.2, 0.9, 0.3, 1);
  const zacht = ease(0.45, 0, 0.55, 1);

  const sceneIn = tween(frame, T.scene[0], T.scene[1], uit);
  const trapV = tween(frame, T.trap[0], T.trap[0] + 16, ease(0.2, 1.5, 0.4, 1));
  const streep = tween(frame, T.trap[1] - 6, T.trap[1] + 12, ease(0.4, 0, 0.3, 1));
  const dicht = tween(frame, T.dicht[0], T.dicht[1], zacht) * (1 - tween(frame, T.open[0], T.open[1], zacht));
  const op = tween(frame, T.op[0], T.op[1], zacht);
  const onder = ONDER - (ONDER - BOVEN) * op;
  const cabTop = onder - CABINE.h;

  // The figure: next to the car, rolls or walks into the cabin, rides up with it, then leaves to the left upstairs.
  const fh = d.rolstoel ? 150 : 190;
  const fw = d.rolstoel ? (fh * ROLSTOEL_VB.w) / ROLSTOEL_VB.h : (fh * LOPER_VB.w) / LOPER_VB.h;
  const inCab = CABINE.x + (CABINE.w - fw) / 2;
  const naar = tween(frame, T.naarLift[0], T.naarLift[1], zacht);
  const weg = tween(frame, T.uit[0], T.uit[1], ease(0.4, 0, 0.7, 1));
  const fx = frame < T.uit[0] ? 300 + (inCab - 300) * naar : inCab - (inCab - 75) * weg;
  const fy = frame < T.uit[0] ? onder : BOVEN;
  const loopt = (frame > T.naarLift[0] && frame < T.naarLift[1]) || (frame > T.uit[0] && frame < T.uit[1]);
  const wieg = loopt && !d.rolstoel ? Math.abs(Math.sin(frame * 0.35)) * 8 : 0;
  const figuurIn = tween(frame, T.figuur[0], T.figuur[1], uit) * (1 - tween(frame, T.uit[1] - 16, T.uit[1]));
  const linksom = frame >= T.uit[0];

  const rijdt = op > 0 && op < 1;
  const niveau = op < 1 ? '-1' : '0';
  const X = g.tekst;
  const hook = tween(frame, 6, 30, uit) * (1 - tween(frame, T.tekst2 - 20, T.tekst2));
  const tekst2 = tween(frame, T.tekst2, T.tekst2 + 24, uit) * (1 - tween(frame, T.feiten - 24, T.feiten - 4));
  const dim = tween(frame, T.feiten - 20, T.feiten + 10);
  const rise = (v: number): React.CSSProperties => ({opacity: v, transform: `translateY(${(1 - Math.min(1, v * 1.4)) * 40}px)`});
  const S = g.scene;
  const autoW = 230;
  const autoH = (autoW * AUTO_VB.h) / AUTO_VB.w;
  const treeW = (TRAP.x1 - TRAP.x0) / TREDEN;
  const treeH = (ONDER - BOVEN) / TREDEN;
  let trapPad = `M${TRAP.x0} ${ONDER}`;
  for (let i = 0; i < TREDEN; i++) trapPad += ` v${-treeH} h${treeW}`;
  trapPad += ` V${ONDER} Z`;
  const deurW = (CABINE.w / 2) * dicht;

  return (
    <AbsoluteFill style={{background: colors.blauw, fontFamily: font, overflow: 'hidden'}}>
      <Fonts />
      {frame < T.feiten + 12 ? (
        <svg width={g.w} height={g.h} style={{position: 'absolute', left: 0, top: 0, opacity: sceneIn}}>
          <g transform={`translate(${S.x} ${S.y}) scale(${S.s})`}>
            {/* Building: back wall, two floor slabs */}
            <rect x={0} y={0} width={900} height={ONDER + 30} rx={36} fill="#14275F" />
            <rect x={0} y={BOVEN} width={900} height={24} fill="#2A4290" />
            <rect x={0} y={ONDER} width={900} height={30} fill="#2A4290" />
            {/* Doorway upstairs, where the figure leaves */}
            <rect x={60} y={BOVEN - 230} width={150} height={230} rx={10} fill="#2A4290" />
            <rect x={60} y={BOVEN - 230} width={150} height={230} rx={10} fill="none" stroke={colors.aqua} strokeWidth={6} />
            <text x={150} y={BOVEN + 200} textAnchor="middle" fontFamily="Ubuntu" fontWeight={700} fontSize={120} fill={colors.aqua} opacity={0.9}>
              P
            </text>
            {/* Car on the parking level */}
            <g transform={`translate(${40} ${ONDER - autoH}) scale(${autoW / AUTO_VB.w})`}>
              <polygon points="6.4,0.8 21.6,0.8 24.3,5.9 26.5,9 26.6,16.4 1.4,16.4 1.5,9 3.7,5.9" fill="#0F1D45" />
              <path d={AUTO_PAD} fill={colors.wit} />
            </g>
            {/* Stairs, dimmed once crossed out */}
            <path d={trapPad} fill={colors.wit} opacity={1 - 0.7 * streep} />
            {/* Lift shaft and floor indicator */}
            <rect x={SCHACHT.x} y={24} width={SCHACHT.w} height={ONDER - 24} fill="#0F1D45" stroke={colors.wit} strokeOpacity={0.35} strokeWidth={6} />
            <rect x={SCHACHT.x + SCHACHT.w + 14} y={BOVEN - 250} width={70} height={60} rx={12} fill="#0F1D45" />
            <text x={SCHACHT.x + SCHACHT.w + 49} y={BOVEN - 207} textAnchor="middle" fontFamily="Ubuntu" fontWeight={700} fontSize={36} fill={colors.aqua}>
              {rijdt ? '' : niveau}
            </text>
            {rijdt ? <path d={`M${SCHACHT.x + SCHACHT.w + 49} ${BOVEN - 236} l16 18 h-10 v14 h-12 v-14 h-10 Z`} fill={colors.aqua} /> : null}
            {/* Cabin: back, figure, sliding doors */}
            <rect x={CABINE.x} y={cabTop} width={CABINE.w} height={CABINE.h} rx={10} fill={colors.wit} />
            {figuurIn > 0 ? (
              <g opacity={figuurIn} transform={`translate(${fx + (linksom ? fw : 0)} ${fy - fh - wieg}) scale(${linksom ? -1 : 1} 1)`}>
                <Picto paden={d.rolstoel ? ROLSTOEL_PADEN : LOPER_PADEN} vb={d.rolstoel ? ROLSTOEL_VB : LOPER_VB} h={fh} kleur={colors.aqua} />
              </g>
            ) : null}
            {deurW > 0.5 ? (
              <>
                <rect x={CABINE.x} y={cabTop} width={deurW} height={CABINE.h} fill="#C9D6EE" />
                <rect x={CABINE.x + CABINE.w - deurW} y={cabTop} width={deurW} height={CABINE.h} fill="#C9D6EE" />
                {dicht > 0.98 ? <line x1={CABINE.x + CABINE.w / 2} y1={cabTop + 10} x2={CABINE.x + CABINE.w / 2} y2={onder - 10} stroke={colors.blauw} strokeWidth={4} opacity={0.4} /> : null}
              </>
            ) : null}
            <rect x={CABINE.x} y={cabTop} width={CABINE.w} height={CABINE.h} rx={10} fill="none" stroke={colors.blauw} strokeWidth={6} />
            {/* Crossed-out stairs badge */}
            {trapV > 0 ? (
              <g transform={`translate(${410} ${590}) scale(${trapV})`}>
                <circle r={86} fill={colors.wit} />
                <g transform={`translate(${-55} ${-33})`}>
                  <Picto paden={TRAP_PADEN} vb={TRAP_VB} h={66} kleur={colors.blauw} />
                </g>
                {streep > 0 ? <line x1={-58} y1={-58} x2={-58 + 116 * streep} y2={-58 + 116 * streep} stroke={colors.aqua} strokeWidth={16} strokeLinecap="round" /> : null}
                <circle r={80} fill="none" stroke={colors.aqua} strokeWidth={12} />
              </g>
            ) : null}
          </g>
        </svg>
      ) : null}

      <div style={{position: 'absolute', left: X.x, top: X.y, width: X.w, textAlign: X.align, color: colors.wit, ...rise(hook)}}>
        <div style={{fontSize: X.size, fontWeight: 700, lineHeight: 1.05}}>Slecht ter been?</div>
        <div style={{fontSize: X.size * 0.46, fontWeight: 400, marginTop: 14}}>Of op pad met iemand die dat is?</div>
      </div>
      <div style={{position: 'absolute', left: X.x, top: X.y, width: X.w, textAlign: X.align, color: colors.wit, ...rise(tekst2)}}>
        <div style={{fontSize: X.size, fontWeight: 700, lineHeight: 1.05}}>Zonder trappen</div>
        <div style={{fontSize: X.size * 0.46, fontWeight: 400, marginTop: 14}}>
          <span>met de lift · </span>
          <span style={{fontWeight: 300}}>Parking </span>
          <span style={{fontWeight: 700}}>{l.naam}</span>
        </div>
      </div>

      <AbsoluteFill style={{background: colors.blauw, opacity: 0.96 * dim}} />
      <Feiten frame={frame} start={T.feiten} F={g.feiten} kicker="Zonder trappen" naam={l.naam} stad={l.stad} feiten={d.feiten} />

      <AbsoluteFill style={{background: colors.blauw, opacity: 0.94 * tween(frame, T.cta - 10, T.cta + 16)}} />
      <EindCta start={T.cta} reserveer={RESERVEERBAAR.has(l.id)} k={CTA_GEO[formaat]} />
    </AbsoluteFill>
  );
};

export const TRAP_SIZE: Record<ZoekFormaat, {width: number; height: number}> = {
  staand: {width: 1080, height: 1920},
  liggend: {width: 1920, height: 1080},
};
