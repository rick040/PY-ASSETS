import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Fonts} from './components';
import {colors, font} from './theme';
import {ease, tween, useUbuntu} from './LocatieSpot';
import {CTA_GEO, EindCta, type ZoekFormaat} from './ZoekSpot';
import {Feiten, type Feit, type FeitenGeo} from './Feiten';

// Parking Cruquius, €9 campaign: from 1 December 2026 the day rate with booking is at most €9 (Rick, 30-11-2026; not yet
// on the location page when this was made). Two spots:
// - "klapper": a price card. "Zonder reservering €25" is struck through and a big "€9" drops in with rings and the badge
//   "Nieuw vanaf 1 december".
// - "klok": an analogue clock runs from 09:00 to 21:00 while the price card next to it stays at €9: the hours go on, the
//   price does not.
// Then three facts and the end screen with "Reserveer". 60 fps, 9:16 and 16:9. No box-shadows or blur.

export type CruqVariant = 'klapper' | 'klok';

type Geo = {
  w: number;
  h: number;
  kop: {x: number; y: number; w: number; size: number; align: 'center' | 'left'};
  kaart: {x: number; y: number; w: number; h: number};
  klok: {cx: number; cy: number; r: number; prijsX: number; prijsY: number};
  feiten: FeitenGeo;
};

const GEO: Record<ZoekFormaat, Geo> = {
  staand: {
    w: 1080,
    h: 1920,
    kop: {x: 70, y: 250, w: 940, size: 92, align: 'center'},
    kaart: {x: 140, y: 640, w: 800, h: 640},
    klok: {cx: 540, cy: 820, r: 230, prijsX: 540, prijsY: 1300},
    feiten: {titelX: 70, titelY: 330, titelW: 940, titel: 96, align: 'center', x: 70, y: 820, w: 940, h: 190, gap: 34, tekst: 50, icoon: 120},
  },
  liggend: {
    w: 1920,
    h: 1080,
    kop: {x: 100, y: 280, w: 720, size: 84, align: 'left'},
    kaart: {x: 980, y: 170, w: 800, h: 640},
    klok: {cx: 1080, cy: 470, r: 250, prijsX: 1600, prijsY: 470},
    feiten: {titelX: 100, titelY: 330, titelW: 700, titel: 96, align: 'left', x: 860, y: 240, w: 960, h: 170, gap: 30, tekst: 48, icoon: 110},
  },
};

const T = {kaart: [30, 60], streep: [110, 140], val: 150, badge: 200, loop: [80, 380], tekst2: 330, feiten: 490, cta: 690, duration: 860};
export const cruqTimeline = () => T;

const FEITEN: [Feit, Feit, Feit] = [
  ['klok', 'Maximaal [€9] per dag bij reserveren'],
  ['plekken', '[Overdekte] garage met lift'],
  ['klok', '[24/7] open'],
];

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const uur = (h: number) => `${String(Math.floor(h)).padStart(2, '0')}:${String(Math.floor((h % 1) * 60)).padStart(2, '0')}`;

/** The price card: label, the struck-through €25 and the big €9. */
const PrijsKaart: React.FC<{frame: number; x: number; y: number; w: number; h: number; klapper: boolean}> = ({frame, x, y, w, h, klapper}) => {
  const streep = klapper ? tween(frame, T.streep[0], T.streep[1], ease(0.4, 0, 0.3, 1)) : 1;
  const val = klapper ? tween(frame, T.val, T.val + 26, ease(0.3, 1.6, 0.5, 1)) : 1;
  const ring = klapper && frame >= T.val + 16 && frame < T.val + 56 ? (frame - T.val - 16) / 40 : -1;
  const badge = klapper ? tween(frame, T.badge, T.badge + 20, ease(0.2, 1.5, 0.4, 1)) : 0;
  const cx = x + w / 2;
  return (
    <svg width={x + w + 60} height={y + h + 60} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      <rect x={x} y={y} width={w} height={h} rx={44} fill={colors.wit} />
      <text x={cx} y={y + h * 0.14} textAnchor="middle" fontFamily="Ubuntu" fontSize={h * 0.06} fill={colors.blauw} opacity={0.75}>
        Zonder reservering
      </text>
      <text x={cx} y={y + h * 0.27} textAnchor="middle" fontFamily="Ubuntu" fontWeight={700} fontSize={h * 0.11} fill={colors.blauw} opacity={0.55}>
        €25
      </text>
      {streep > 0 ? <line x1={cx - h * 0.13} y1={y + h * 0.235} x2={lerp(cx - h * 0.13, cx + h * 0.13, streep)} y2={y + h * 0.235} stroke={colors.blauw} strokeWidth={10} strokeLinecap="round" /> : null}
      <text x={cx} y={y + h * 0.42} textAnchor="middle" fontFamily="Ubuntu" fontSize={h * 0.06} fill={colors.blauw} opacity={0.75}>
        Met reservering maximaal
      </text>
      {ring >= 0 ? <circle cx={cx} cy={y + h * 0.66} r={h * 0.2 + h * 0.25 * ring} fill="none" stroke={colors.aqua} strokeWidth={14 * (1 - ring)} opacity={1 - ring} /> : null}
      {val > 0 ? (
        <g transform={`translate(${cx} ${y + h * 0.66}) scale(${val})`}>
          <text y={h * 0.12} textAnchor="middle" fontFamily="Ubuntu" fontWeight={700} fontSize={h * 0.36} fill={colors.aqua}>
            €9
          </text>
        </g>
      ) : null}
      <text x={cx} y={y + h * 0.93} textAnchor="middle" fontFamily="Ubuntu" fontWeight={700} fontSize={h * 0.065} fill={colors.blauw}>
        per dag
      </text>
      {badge > 0 ? (
        <g transform={`translate(${x + w - 40} ${y + 10}) rotate(10) scale(${badge})`}>
          <rect x={-150} y={-44} width={300} height={88} rx={44} fill={colors.aqua} />
          <text y={-6} textAnchor="middle" fontFamily="Ubuntu" fontWeight={700} fontSize={30} fill={colors.wit}>
            Nieuw
          </text>
          <text y={28} textAnchor="middle" fontFamily="Ubuntu" fontSize={26} fill={colors.wit}>
            vanaf 1 december
          </text>
        </g>
      ) : null}
    </svg>
  );
};

/** Clock from 09:00 to 21:00 with a small fixed price card under it. */
const KlokScene: React.FC<{frame: number; g: Geo}> = ({frame, g}) => {
  const C = g.klok;
  const p = tween(frame, T.loop[0], T.loop[1], ease(0.3, 0, 0.7, 1));
  const h = 9 + 12 * p;
  const minuut = (h % 1) * 360;
  const uurHoek = ((h % 12) / 12) * 360;
  const tik = Math.floor(h) !== Math.floor(9 + 12 * tween(frame - 4, T.loop[0], T.loop[1], ease(0.3, 0, 0.7, 1)));
  const pulse = tik ? 1.06 : 1;
  const kw = C.prijsX === C.cx ? 520 : 400;
  const kh = 220;
  return (
    <svg width={g.w} height={g.h} style={{position: 'absolute', left: 0, top: 0}}>
      <g transform={`translate(${C.cx} ${C.cy})`}>
        <circle r={C.r} fill={colors.wit} />
        <circle r={C.r - 14} fill="none" stroke={colors.blauw} strokeWidth={6} opacity={0.15} />
        {Array.from({length: 12}, (_, i) => (
          <line key={i} y1={-C.r + 26} y2={-C.r + (i % 3 === 0 ? 70 : 50)} stroke={colors.blauw} strokeWidth={i % 3 === 0 ? 12 : 6} strokeLinecap="round" transform={`rotate(${i * 30})`} />
        ))}
        <line y1={20} y2={-C.r * 0.5} stroke={colors.blauw} strokeWidth={18} strokeLinecap="round" transform={`rotate(${uurHoek})`} />
        <line y1={26} y2={-C.r * 0.78} stroke={colors.aqua} strokeWidth={10} strokeLinecap="round" transform={`rotate(${minuut})`} />
        <circle r={18} fill={colors.blauw} />
      </g>
      <text x={C.cx} y={C.cy + C.r + 80} textAnchor="middle" fontFamily="Ubuntu" fontWeight={700} fontSize={64} fill={colors.wit}>
        {uur(h)}
      </text>
      <g transform={`translate(${C.prijsX} ${C.prijsY}) scale(${pulse})`}>
        <rect x={-kw / 2} y={-kh / 2} width={kw} height={kh} rx={36} fill={colors.aqua} />
        <text y={-kh * 0.16} textAnchor="middle" fontFamily="Ubuntu" fontSize={34} fill={colors.wit}>
          Je betaalt
        </text>
        <text y={kh * 0.32} textAnchor="middle" fontFamily="Ubuntu" fontWeight={700} fontSize={110} fill={colors.wit}>
          €9
        </text>
      </g>
    </svg>
  );
};

export const CruqSpot: React.FC<{variant: CruqVariant; formaat?: ZoekFormaat}> = ({variant, formaat = 'staand'}) => {
  const frame = useCurrentFrame();
  const ready = useUbuntu();
  if (!ready) return <AbsoluteFill style={{background: colors.blauw}} />;
  const g = GEO[formaat];
  const uit = ease(0.2, 0.9, 0.3, 1);
  const K = g.kop;
  const sceneIn = tween(frame, T.kaart[0], T.kaart[1], uit) * (1 - tween(frame, T.feiten - 24, T.feiten - 4));
  const hook = tween(frame, 6, 30, uit) * (1 - tween(frame, T.tekst2 - 20, T.tekst2));
  const tekst2 = tween(frame, T.tekst2, T.tekst2 + 24, uit) * (1 - tween(frame, T.feiten - 24, T.feiten - 4));
  const dim = tween(frame, T.feiten - 20, T.feiten + 10);
  const rise = (v: number): React.CSSProperties => ({opacity: v, transform: `translateY(${(1 - Math.min(1, v * 1.4)) * 40}px)`});
  const klapper = variant === 'klapper';
  const C = g.klok;
  const kaart = klapper ? g.kaart : null;

  return (
    <AbsoluteFill style={{background: colors.blauw, fontFamily: font, overflow: 'hidden'}}>
      <Fonts />
      {frame < T.feiten + 12 && sceneIn > 0 ? (
        <div style={{position: 'absolute', inset: 0, opacity: sceneIn}}>
          {kaart ? <PrijsKaart frame={frame} x={kaart.x} y={kaart.y} w={kaart.w} h={kaart.h} klapper /> : <KlokScene frame={frame} g={g} />}
        </div>
      ) : null}

      {hook > 0 ? (
        <div style={{position: 'absolute', left: K.x, top: K.y, width: K.w, textAlign: K.align, color: colors.wit, ...rise(hook)}}>
          <div style={{fontSize: K.size, fontWeight: 700, lineHeight: 1.05}}>{klapper ? 'Parkeren in Amsterdam?' : 'Een hele dag Amsterdam'}</div>
          <div style={{fontSize: K.size * 0.46, fontWeight: 400, marginTop: 14}}>
            {klapper ? 'Bij ' : 'en je auto staat bij '}
            <span style={{fontWeight: 300}}>Parking </span>
            <span style={{fontWeight: 700}}>Cruquius</span>
          </div>
        </div>
      ) : null}
      {tekst2 > 0 ? (
        <div style={{position: 'absolute', left: K.x, top: K.y, width: K.w, textAlign: K.align, color: colors.wit, ...rise(tekst2)}}>
          <div style={{fontSize: K.size * (klapper ? 0.9 : 0.86), fontWeight: 700, lineHeight: 1.05}}>{klapper ? 'Maximaal €9 per dag' : 'De uren tikken door, de prijs niet'}</div>
          <div style={{fontSize: K.size * 0.46, fontWeight: 400, marginTop: 14}}>als je online reserveert</div>
        </div>
      ) : null}

      <AbsoluteFill style={{background: colors.blauw, opacity: 0.96 * dim}} />
      <Feiten frame={frame} start={T.feiten} F={g.feiten} kicker="Vanaf 1 december" naam="Cruquius" stad="Amsterdam" feiten={FEITEN} />

      <AbsoluteFill style={{background: colors.blauw, opacity: 0.94 * tween(frame, T.cta - 10, T.cta + 16)}} />
      <EindCta start={T.cta} reserveer k={CTA_GEO[formaat]} />
    </AbsoluteFill>
  );
};

export const CRUQ_SIZE: Record<ZoekFormaat, {width: number; height: number}> = {
  staand: {width: 1080, height: 1920},
  liggend: {width: 1920, height: 1080},
};

/** Quiz and booking-phone versions reuse PrijsSpot and ReserveerSpot with these Cruquius €9 records. */
export const CRUQ_QUIZ = {
  slug: 'cruquius',
  waar: 'in Amsterdam Oost, als je online reserveert',
  prijs: 9,
  label: 'maximaal dagtarief met reservering',
  fout: [15, 25] as [number, number],
  feiten: FEITEN,
  bron: 'Rick, 30-11-2026: per 1 december maximaal dagtarief €9 bij reserveren.',
};
export const CRUQ_RES = {
  slug: 'cruquius',
  met: 9,
  zonder: 25,
  label: 'Maximaal dagtarief',
  kenteken: true,
  derde: ['plekken', '[Overdekte] garage met lift'] as Feit,
  bron: 'Rick, 30-11-2026: per 1 december maximaal dagtarief €9 bij reserveren; zonder reservering €25 (pagina).',
};
