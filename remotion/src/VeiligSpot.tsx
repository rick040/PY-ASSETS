import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Fonts} from './components';
import {colors, font} from './theme';
import {ease, tween, useUbuntu} from './LocatieSpot';
import {CTA_GEO, EindCta, type ZoekFormaat} from './ZoekSpot';
import {RESERVEERBAAR, locaties} from './locaties';
import {Feiten, type FeitenGeo} from './Feiten';
import {AUTO_PAD, AUTO_VB} from './autoPad';
import {CAMERABORD_PADEN, CAMERABORD_VB} from './pictoPaden';
import type {Veilig} from './veilig';

// "Veilig geparkeerd": "Met een gerust hart parkeren?" A night scene in one SVG: stars, moon, the garage front, two
// parked cars under a street lamp, and a camera on a pole that sweeps its view across the cars. The round camera sign
// pops on the pole and an opening-hours card comes in. Then three facts and the shared end screen. 60 fps, 9:16 and
// 16:9. No box-shadows or blur.

type Geo = {
  w: number;
  h: number;
  tekst: {x: number; y: number; w: number; size: number; align: 'center' | 'left'};
  /** The 900 x 880 scene, placed at x/y with scale s. */
  scene: {x: number; y: number; s: number};
  kaart: {x: number; y: number; w: number; h: number};
  feiten: FeitenGeo;
};

const GEO: Record<ZoekFormaat, Geo> = {
  staand: {
    w: 1080,
    h: 1920,
    tekst: {x: 70, y: 260, w: 940, size: 88, align: 'center'},
    scene: {x: 90, y: 560, s: 1},
    kaart: {x: 140, y: 1470, w: 800, h: 230},
    feiten: {titelX: 70, titelY: 330, titelW: 940, titel: 96, align: 'center', x: 70, y: 820, w: 940, h: 190, gap: 34, tekst: 50, icoon: 120},
  },
  liggend: {
    w: 1920,
    h: 1080,
    tekst: {x: 100, y: 230, w: 720, size: 80, align: 'left'},
    scene: {x: 930, y: 110, s: 0.97},
    kaart: {x: 100, y: 560, w: 720, h: 230},
    feiten: {titelX: 100, titelY: 330, titelW: 700, titel: 96, align: 'left', x: 860, y: 240, w: 960, h: 170, gap: 30, tekst: 46, icoon: 110},
  },
};

const T = {scene: [20, 50], sweep: [60, 380], bord: 210, kaart: 260, tekst2: 300, feiten: 480, cta: 680, duration: 850};
export const veiligTimeline = () => T;

const GROND = 800;
const MAST = {x: 862, top: 330};
const DOEL_Y = 735;
const LENS = -150;

export const VeiligSpot: React.FC<{veilig: Veilig; formaat?: ZoekFormaat}> = ({veilig: d, formaat = 'staand'}) => {
  const frame = useCurrentFrame();
  const ready = useUbuntu();
  if (!ready) return <AbsoluteFill style={{background: colors.blauw}} />;
  const g = GEO[formaat];
  const l = locaties.find((x) => x.slug === d.slug);
  if (!l) throw new Error(`Onbekende locatie ${d.slug}`);
  const uit = ease(0.2, 0.9, 0.3, 1);

  // The camera aims at a point on the ground that swings between the two cars.
  const fase = tween(frame, T.sweep[0], T.sweep[1]) * Math.PI * 2;
  const doelX = 440 + 170 * Math.cos(fase);
  const psi = Math.atan2(DOEL_Y - MAST.top, doelX - MAST.x);
  const rot = (psi * 180) / Math.PI - 180;
  const lx = MAST.x - LENS * Math.cos(psi);
  const ly = MAST.top - LENS * Math.sin(psi);
  const kegel = (da: number) => {
    const a = psi + da;
    const t = (GROND - ly) / Math.sin(a);
    return `${Math.max(16, lx + t * Math.cos(a))},${GROND}`;
  };
  const kijkt = tween(frame, T.sweep[0] - 10, T.sweep[0] + 10) * (1 - tween(frame, T.sweep[1] - 10, T.sweep[1]));

  const sceneIn = tween(frame, T.scene[0], T.scene[1], uit);
  const bord = tween(frame, T.bord, T.bord + 20, ease(0.2, 1.5, 0.4, 1));
  const kaartIn = tween(frame, T.kaart, T.kaart + 26, uit) * (1 - tween(frame, T.feiten - 24, T.feiten - 4));
  const X = g.tekst;
  const hook = tween(frame, 6, 30, uit) * (1 - tween(frame, T.tekst2 - 20, T.tekst2));
  const tekst2 = tween(frame, T.tekst2, T.tekst2 + 24, uit) * (1 - tween(frame, T.feiten - 24, T.feiten - 4));
  const dim = tween(frame, T.feiten - 20, T.feiten + 10);
  const rise = (v: number): React.CSSProperties => ({opacity: v, transform: `translateY(${(1 - Math.min(1, v * 1.4)) * 40}px)`});
  const S = g.scene;
  const K = g.kaart;
  const autoW = 230;
  const autoH = (autoW * AUTO_VB.h) / AUTO_VB.w;
  const ster = (i: number, k: number) => {
    const s = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
    return s - Math.floor(s);
  };

  const Auto: React.FC<{x: number}> = ({x}) => (
    <g transform={`translate(${x} ${GROND - autoH}) scale(${autoW / AUTO_VB.w})`}>
      <polygon points="6.4,0.8 21.6,0.8 24.3,5.9 26.5,9 26.6,16.4 1.4,16.4 1.5,9 3.7,5.9" fill="#0F1D45" />
      <path d={AUTO_PAD} fill={colors.wit} />
    </g>
  );

  return (
    <AbsoluteFill style={{background: colors.blauw, fontFamily: font, overflow: 'hidden'}}>
      <Fonts />
      {frame < T.feiten + 12 ? (
        <svg width={g.w} height={g.h} style={{position: 'absolute', left: 0, top: 0, opacity: sceneIn}}>
          <g transform={`translate(${S.x} ${S.y}) scale(${S.s})`}>
            {/* Night sky, stars, moon */}
            <rect x={0} y={0} width={900} height={880} rx={36} fill="#0F1D45" />
            {Array.from({length: 26}, (_, i) => (
              <circle key={i} cx={30 + ster(i, 1) * 840} cy={20 + ster(i, 2) * 230} r={2 + 3 * ster(i, 3)} fill={colors.wit} opacity={0.35 + 0.5 * Math.abs(Math.sin(frame * 0.05 + i))} />
            ))}
            <g transform="translate(70 40) scale(1.1)">
              <path d="M62 10 A40 40 0 1 0 90 66 A32 32 0 1 1 62 10 Z" fill={colors.wit} />
            </g>
            {/* Garage front with open decks and a P sign */}
            <rect x={0} y={300} width={900} height={GROND - 300} fill="#14275F" />
            {[0, 1, 2].map((r) => (
              <rect key={r} x={30} y={340 + r * 95} width={840} height={42} rx={8} fill="#0B1638" />
            ))}
            <rect x={300} y={312} width={84} height={84} rx={18} fill={colors.aqua} />
            <text x={342} y={378} textAnchor="middle" fontFamily="Ubuntu" fontWeight={700} fontSize={66} fill={colors.wit}>
              P
            </text>
            {/* Ground and bays */}
            <path d={`M0 ${GROND - 70} H900 V844 a36 36 0 0 1 -36 36 H36 a36 36 0 0 1 -36 -36 Z`} fill="#0B1638" />
            {[140, 420, 700].map((x) => (
              <line key={x} x1={x} y1={GROND - 64} x2={x} y2={GROND + 16} stroke={colors.wit} strokeWidth={6} opacity={0.5} />
            ))}
            {/* Street lamp */}
            <polygon points={`${96},${330} ${20},${GROND} ${300},${GROND}`} fill={colors.wit} opacity={0.07} />
            <rect x={60} y={300} width={12} height={GROND - 300} rx={4} fill="#2A4290" />
            <rect x={60} y={300} width={56} height={10} rx={4} fill="#2A4290" />
            <rect x={84} y={306} width={40} height={18} rx={8} fill={colors.wit} />
            <Auto x={168} />
            <Auto x={448} />
            {/* View cone of the camera */}
            {kijkt > 0 ? <polygon points={`${lx},${ly} ${kegel(-0.16)} ${kegel(0.16)}`} fill={colors.aqua} opacity={0.22 * kijkt} /> : null}
            {/* Pole, camera and sign */}
            <rect x={MAST.x - 8} y={MAST.top} width={16} height={GROND - MAST.top} rx={4} fill="#2A4290" />
            <g transform={`translate(${MAST.x} ${MAST.top}) rotate(${rot})`}>
              <rect x={-34} y={-8} width={40} height={16} rx={6} fill="#2A4290" />
              <rect x={-140} y={-28} width={112} height={56} rx={16} fill={colors.wit} />
              <rect x={-160} y={-40} width={136} height={16} rx={8} fill="#C9D6EE" />
              <rect x={-152} y={-24} width={22} height={48} rx={10} fill={colors.blauw} />
              <circle cx={LENS} cy={0} r={15} fill="#0F1D45" />
              <circle cx={LENS} cy={0} r={8} fill={colors.aqua} />
              <circle cx={-46} cy={13} r={5} fill={Math.floor(frame / 30) % 2 === 0 ? colors.aqua : '#6C7FB5'} />
            </g>
            {bord > 0 ? (
              <g transform={`translate(${MAST.x - 22} ${540}) scale(${bord})`}>
                <g transform={`translate(${-60} ${-60}) scale(${120 / CAMERABORD_VB.w})`}>
                  {CAMERABORD_PADEN.map((p, i) => (
                    <path key={i} d={p.d} fill={p.wit ? colors.wit : colors.blauw} />
                  ))}
                </g>
              </g>
            ) : null}
          </g>
        </svg>
      ) : null}

      {kaartIn > 0 ? (
        <div
          style={{
            position: 'absolute',
            left: K.x,
            top: K.y,
            width: K.w,
            height: K.h,
            borderRadius: 36,
            background: colors.wit,
            color: colors.blauw,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center',
            opacity: kaartIn,
          }}
        >
          <div style={{fontSize: K.h * 0.14, fontWeight: 400, opacity: 0.8}}>Openingstijden</div>
          {d.uren.groot ? <div style={{fontSize: K.h * (d.uren.groot.length > 6 ? 0.3 : 0.38), fontWeight: 700, lineHeight: 1.05}}>{d.uren.groot}</div> : null}
          {d.uren.regels.map((r, i) => (
            <div key={i} style={{fontSize: K.h * (d.uren.groot ? (d.uren.regels.length > 1 ? 0.11 : 0.15) : 0.17), fontWeight: d.uren.groot ? 400 : 700, lineHeight: 1.25}}>
              {r}
            </div>
          ))}
        </div>
      ) : null}

      <div style={{position: 'absolute', left: X.x, top: X.y, width: X.w, textAlign: X.align, color: colors.wit, ...rise(hook)}}>
        <div style={{fontSize: X.size, fontWeight: 700, lineHeight: 1.05}}>Met een gerust hart parkeren?</div>
        <div style={{fontSize: X.size * 0.46, fontWeight: 400, marginTop: 14}}>Ook als het donker is</div>
      </div>
      <div style={{position: 'absolute', left: X.x, top: X.y, width: X.w, textAlign: X.align, color: colors.wit, ...rise(tekst2)}}>
        <div style={{fontSize: X.size, fontWeight: 700, lineHeight: 1.05}}>Cameratoezicht</div>
        <div style={{fontSize: X.size * 0.46, fontWeight: 400, marginTop: 14}}>
          <span style={{fontWeight: 300}}>Parking </span>
          <span style={{fontWeight: 700}}>{l.naam}</span>
        </div>
      </div>

      <AbsoluteFill style={{background: colors.blauw, opacity: 0.96 * dim}} />
      <Feiten frame={frame} start={T.feiten} F={g.feiten} kicker="Veilig geparkeerd" naam={l.naam} stad={l.stad} feiten={d.feiten} />

      <AbsoluteFill style={{background: colors.blauw, opacity: 0.94 * tween(frame, T.cta - 10, T.cta + 16)}} />
      <EindCta start={T.cta} reserveer={RESERVEERBAAR.has(l.id)} k={CTA_GEO[formaat]} />
    </AbsoluteFill>
  );
};

export const VEILIG_SIZE: Record<ZoekFormaat, {width: number; height: number}> = {
  staand: {width: 1080, height: 1920},
  liggend: {width: 1920, height: 1080},
};
