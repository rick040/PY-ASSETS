import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Fonts} from './components';
import {colors, font} from './theme';
import {ease, tween, useUbuntu} from './LocatieSpot';
import {CTA_GEO, EindCta, type ZoekFormaat} from './ZoekSpot';
import {RESERVEERBAAR, locaties} from './locaties';
import {AUTO_PAD, AUTO_VB} from './autoPad';
import {Feiten, type FeitenGeo} from './Feiten';
import {stappen, type Slagboom} from './slagbomen';

// "Slagboom gaat vanzelf open": seen from inside the entrance, a car comes up to the barrier, a camera scans the number
// plate, "Kenteken herkend" ticks in, the barrier swings up and the car drives in past the viewer. Then the three steps
// (book online or just drive up, plate recognised, barrier opens) and the shared end screen. The plate is a made-up
// example. 60 fps, 9:16 and 16:9. No box-shadows or blur.

type Geo = {
  w: number;
  h: number;
  tekst: {x: number; y: number; w: number; size: number; align: 'center' | 'left'};
  horizon: number;
  /** Car: centre x, stop position (bottom y, width) and start (bottom y, width). */
  auto: {x: number; y0: number; w0: number; y1: number; w1: number};
  /** Barrier: post x, foot y, arm height, arm length. */
  boom: {x: number; voet: number; hoogte: number; lengte: number};
  camera: {x: number; y: number; s: number};
  feiten: FeitenGeo;
};

const GEO: Record<ZoekFormaat, Geo> = {
  staand: {
    w: 1080,
    h: 1920,
    tekst: {x: 70, y: 290, w: 940, size: 96, align: 'center'},
    horizon: 1000,
    auto: {x: 570, y0: 1010, w0: 100, y1: 1430, w1: 500},
    boom: {x: 230, voet: 1500, hoogte: 250, lengte: 640},
    camera: {x: 1040, y: 1120, s: 0.7},
    feiten: {titelX: 70, titelY: 330, titelW: 940, titel: 96, align: 'center', x: 70, y: 820, w: 940, h: 190, gap: 34, tekst: 54, icoon: 120},
  },
  liggend: {
    w: 1920,
    h: 1080,
    tekst: {x: 100, y: 70, w: 1720, size: 84, align: 'left'},
    horizon: 560,
    auto: {x: 1005, y0: 570, w0: 70, y1: 890, w1: 380},
    boom: {x: 740, voet: 950, hoogte: 190, lengte: 520},
    camera: {x: 1420, y: 640, s: 0.75},
    feiten: {titelX: 100, titelY: 330, titelW: 700, titel: 96, align: 'left', x: 860, y: 240, w: 960, h: 170, gap: 30, tekst: 50, icoon: 110},
  },
};

const T = {nadert: [40, 200], scan: [205, 265], herkend: 265, open: [280, 330], weg: [340, 430], feiten: 500, cta: 700, duration: 870};
export const slagboomTimeline = () => T;
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Number-plate camera in side view on a slim pole: white housing with a sun visor, dark bezel and lens (aqua while it
 * scans), a status light and a bracket. Faces left, tilted down towards the car. Returns nothing but draws at `x, y`
 * (the bracket on top of the pole); the lens position comes from `lens()`. */
const KANTEL = -12;
const LENS = {x: -214, y: 0};
export const lens = (x: number, y: number, s: number) => {
  const r = (KANTEL * Math.PI) / 180;
  return [x + s * (LENS.x * Math.cos(r) - LENS.y * Math.sin(r)), y + s * (LENS.x * Math.sin(r) + LENS.y * Math.cos(r))];
};
const Camera: React.FC<{x: number; y: number; s: number; voet: number; scant: boolean; frame: number}> = ({x, y, s, voet, scant, frame}) => (
  <g>
    <rect x={x - 9 * s} y={y} width={18 * s} height={voet - y} rx={4} fill="#2A4290" />
    <rect x={x - 26 * s} y={voet - 10 * s} width={52 * s} height={10 * s} rx={3} fill="#2A4290" />
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${KANTEL})`}>
      <rect x={-40} y={-9} width={44} height={18} rx={6} fill="#2A4290" />
      <circle cx={-40} cy={0} r={13} fill="#2A4290" />
      <rect x={-210} y={-34} width={172} height={68} rx={20} fill={colors.wit} />
      <rect x={-238} y={-48} width={204} height={20} rx={10} fill="#C9D6EE" />
      <rect x={-226} y={-30} width={30} height={60} rx={12} fill={colors.blauw} />
      <circle cx={LENS.x} cy={LENS.y} r={21} fill="#0F1D45" />
      <circle cx={LENS.x} cy={LENS.y} r={11} fill={scant ? colors.aqua : '#3A519A'} />
      <circle cx={LENS.x - 5} cy={LENS.y - 6} r={4} fill={colors.wit} opacity={0.8} />
      <rect x={-180} y={8} width={90} height={6} rx={3} fill="#C9D6EE" />
      <circle cx={-62} cy={16} r={6} fill={scant || Math.floor(frame / 30) % 2 === 0 ? colors.aqua : '#6C7FB5'} />
    </g>
  </g>
);

export const SlagboomSpot: React.FC<{slagboom: Slagboom; formaat?: ZoekFormaat}> = ({slagboom: d, formaat = 'staand'}) => {
  const frame = useCurrentFrame();
  const ready = useUbuntu();
  if (!ready) return <AbsoluteFill style={{background: colors.blauw}} />;
  const g = GEO[formaat];
  const l = locaties.find((x) => x.slug === d.slug);
  if (!l) throw new Error(`Onbekende locatie ${d.slug}`);
  const uit = ease(0.2, 0.9, 0.3, 1);
  const {w: W, h: H} = g;

  // Car: comes up (perspective: width grows geometrically), stops, then drives on past the viewer.
  const a = tween(frame, T.nadert[0], T.nadert[1], ease(0.3, 0.2, 0.3, 1));
  const v = tween(frame, T.weg[0], T.weg[1], ease(0.5, 0, 0.9, 0.6));
  let autoW = g.auto.w0 * Math.pow(g.auto.w1 / g.auto.w0, a);
  let autoY = lerp(g.auto.y0, g.auto.y1, (autoW - g.auto.w0) / (g.auto.w1 - g.auto.w0));
  if (v > 0) {
    autoW = g.auto.w1 * (1 + 2.2 * v);
    autoY = g.auto.y1 + (H - g.auto.y1 + autoW * 0.8) * v;
  }
  const autoH = AUTO_VB.h * (autoW / AUTO_VB.w);

  // Number plate on the bumper.
  const pw = autoW * 0.3;
  const ph = pw * 0.24;
  const px = g.auto.x - pw / 2;
  const py = autoY - autoH * 0.235 - ph / 2;

  const scan = frame >= T.scan[0] && frame < T.herkend + 10 ? tween(frame, T.scan[0], T.scan[0] + 12) * (1 - tween(frame, T.herkend, T.herkend + 10)) : 0;
  const lijn = ((frame - T.scan[0]) % 24) / 24;
  const herkend = tween(frame, T.herkend, T.herkend + 18, ease(0.2, 1.3, 0.4, 1)) * (1 - tween(frame, T.weg[0] + 30, T.weg[0] + 50));
  const hoek = -84 * tween(frame, T.open[0], T.open[1], ease(0.5, 0, 0.3, 1));

  const X = g.tekst;
  const hook = tween(frame, 6, 30, uit) * (1 - tween(frame, T.open[0] - 20, T.open[0]));
  const tekst2 = tween(frame, T.open[0], T.open[0] + 24, uit) * (1 - tween(frame, T.feiten - 24, T.feiten - 4));
  const dim = tween(frame, T.feiten - 20, T.feiten + 10);
  const B = g.boom;
  const armY = B.voet - B.hoogte;
  const C = g.camera;
  const [lx, ly] = lens(C.x, C.y, C.s);
  const direct = d.soort === 'direct';

  // Car and plate. A dark backing inside the outline fills the pictogram's cut-outs (windscreen, grille, headlights), so
  // nothing shows through. Once it drives off it is drawn in front of the barrier.
  const voorBoom = frame >= T.weg[0];
  const auto =
    frame >= T.nadert[0] - 1 ? (
      <>
        <svg width={autoW} height={autoH} viewBox={`0 0 ${AUTO_VB.w} ${AUTO_VB.h}`} style={{position: 'absolute', left: g.auto.x - autoW / 2, top: autoY - autoH}}>
          <polygon points="6.4,0.8 21.6,0.8 24.3,5.9 26.5,9 26.6,16.4 1.4,16.4 1.5,9 3.7,5.9" fill="#0F1D45" />
          <path d={AUTO_PAD} fill={colors.wit} />
        </svg>
        <div style={{position: 'absolute', left: px, top: py, width: pw, height: ph, borderRadius: ph * 0.15, background: '#F5C400', border: `${Math.max(1, ph * 0.06)}px solid #0F1D45`, boxSizing: 'border-box', overflow: 'hidden', display: 'flex', alignItems: 'center'}}>
          <div style={{width: ph * 0.42, height: '100%', background: '#1F4AA8'}} />
          <div style={{flex: 1, textAlign: 'center', color: '#0F1D45', fontSize: ph * 0.62, fontWeight: 700, letterSpacing: ph * 0.02}}>PY-123-K</div>
        </div>
      </>
    ) : null;

  return (
    <AbsoluteFill style={{background: colors.blauw, fontFamily: font, overflow: 'hidden'}}>
      <Fonts />
      {/* Street outside and the entrance floor */}
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <rect y={g.horizon} width={W} height={H - g.horizon} fill="#14275F" />
        {[-1, 1].map((s) => (
          <line key={s} x1={g.auto.x + s * 40} y1={g.horizon} x2={g.auto.x + s * W * 0.75} y2={H} stroke={colors.wit} strokeWidth={6} opacity={0.35} />
        ))}
        <line x1={g.auto.x} y1={g.horizon} x2={g.auto.x} y2={H} stroke={colors.aqua} strokeWidth={8} strokeDasharray="40 34" opacity={0.6} />
      </svg>
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <Camera x={C.x} y={C.y} s={C.s} voet={B.voet} scant={scan > 0} frame={frame} />
      </svg>

      {voorBoom ? null : auto}

      {/* Scan beam from the camera to the plate, with a sweeping line */}
      {scan > 0 ? (
        <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, opacity: scan}}>
          <polygon points={`${lx},${ly} ${px},${py} ${px},${py + ph}`} fill={colors.aqua} opacity={0.25} />
          <polygon points={`${lx},${ly} ${px + pw},${py} ${px + pw},${py + ph}`} fill={colors.aqua} opacity={0.25} />
          <rect x={px - 6} y={py - 6} width={pw + 12} height={ph + 12} rx={8} fill="none" stroke={colors.aqua} strokeWidth={5} />
          <line x1={px + pw * lijn} y1={py - 10} x2={px + pw * lijn} y2={py + ph + 10} stroke={colors.aqua} strokeWidth={6} />
        </svg>
      ) : null}

      {/* Barrier: post and striped arm, swinging up around the pivot */}
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
        <g transform={`rotate(${hoek} ${B.x + 30} ${armY + 20})`}>
          <rect x={B.x + 30} y={armY} width={B.lengte} height={40} rx={20} fill={colors.wit} />
          {Array.from({length: Math.floor(B.lengte / 120)}, (_, i) => (
            <rect key={i} x={B.x + 90 + i * 120} y={armY} width={56} height={40} fill={colors.aqua} />
          ))}
        </g>
        <rect x={B.x - 10} y={armY - 40} width={80} height={B.hoogte + 40} rx={14} fill={colors.wit} />
        <circle cx={B.x + 30} cy={armY + 20} r={16} fill={colors.blauw} />
      </svg>

      {voorBoom ? auto : null}

      {/* "Kenteken herkend" */}
      {herkend > 0 ? (
        <div style={{position: 'absolute', left: g.auto.x - 300, top: g.auto.y1 - g.auto.w1 * 0.73 - 130, width: 600, display: 'flex', justifyContent: 'center', opacity: Math.min(1, herkend * 2)}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 16, padding: '16px 30px', borderRadius: 999, background: colors.wit, color: colors.blauw, fontSize: formaat === 'staand' ? 46 : 44, fontWeight: 700, transform: `scale(${herkend})`}}>
            <svg width={48} height={48} viewBox="0 0 48 48">
              <circle cx={24} cy={24} r={24} fill={colors.aqua} />
              <path d="M13 25 L21 33 L36 16" fill="none" stroke={colors.wit} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Kenteken herkend
          </div>
        </div>
      ) : null}

      <div style={{position: 'absolute', left: X.x, top: X.y, width: X.w, textAlign: X.align, color: colors.wit, opacity: hook, transform: `translateY(${(1 - Math.min(1, hook * 1.4)) * 40}px)`}}>
        <div style={{fontSize: X.size, fontWeight: 700, lineHeight: 1.05}}>Geen kaartje trekken</div>
        <div style={{fontSize: X.size * 0.46, fontWeight: 400, marginTop: 16}}>{direct ? 'Je kenteken wordt herkend bij de slagboom' : 'Reserveer online, je kenteken is je ticket'}</div>
      </div>
      <div style={{position: 'absolute', left: X.x, top: X.y, width: X.w, textAlign: X.align, color: colors.wit, opacity: tekst2, transform: `translateY(${(1 - Math.min(1, tekst2 * 1.4)) * 40}px)`}}>
        <div style={{fontSize: X.size, fontWeight: 700, lineHeight: 1.05}}>De slagboom gaat vanzelf open</div>
        <div style={{fontSize: X.size * 0.46, fontWeight: 400, marginTop: 16}}>
          <span style={{fontWeight: 300}}>Parking </span>
          <span style={{fontWeight: 700}}>{l.naam}</span>
        </div>
      </div>

      <AbsoluteFill style={{background: colors.blauw, opacity: 0.96 * dim}} />
      <Feiten frame={frame} start={T.feiten} F={g.feiten} kicker="Zo werkt het" naam={l.naam} stad={l.stad} feiten={stappen(d.soort)} />

      <AbsoluteFill style={{background: colors.blauw, opacity: 0.94 * tween(frame, T.cta - 10, T.cta + 16)}} />
      <EindCta start={T.cta} reserveer={RESERVEERBAAR.has(l.id)} k={CTA_GEO[formaat]} />
    </AbsoluteFill>
  );
};

export const SLAGBOOM_SIZE: Record<ZoekFormaat, {width: number; height: number}> = {
  staand: {width: 1080, height: 1920},
  liggend: {width: 1920, height: 1080},
};
