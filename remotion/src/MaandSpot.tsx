import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Fonts} from './components';
import {colors, font} from './theme';
import {ease, tween, useUbuntu} from './LocatieSpot';
import {CTA_GEO, EindCta, type ZoekFormaat} from './ZoekSpot';
import {locaties} from './locaties';
import {Feiten, type FeitenGeo} from './Feiten';
import {WERKDAGEN, euro, type Maand} from './maandrekeningen';

// "De maandrekening": "Elke werkdag hier?" A month calendar fills its 21 working days with a day ticket each while the
// total runs up; then the subscription card slides in, the total is struck through and "Scheelt €X per maand" pops.
// Then three facts and an end screen about the subscription. 60 fps, 9:16 and 16:9. No box-shadows or blur.

type Geo = {
  w: number;
  h: number;
  tekst: {x: number; y: number; w: number; size: number; align: 'center' | 'left'};
  kal: {x: number; y: number; w: number; h: number};
  abo: {x: number; y: number; w: number; h: number};
  feiten: FeitenGeo;
};

const GEO: Record<ZoekFormaat, Geo> = {
  staand: {
    w: 1080,
    h: 1920,
    tekst: {x: 70, y: 280, w: 940, size: 92, align: 'center'},
    kal: {x: 70, y: 560, w: 940, h: 760},
    abo: {x: 70, y: 1350, w: 940, h: 230},
    feiten: {titelX: 70, titelY: 330, titelW: 940, titel: 96, align: 'center', x: 70, y: 820, w: 940, h: 190, gap: 34, tekst: 50, icoon: 120},
  },
  liggend: {
    w: 1920,
    h: 1080,
    tekst: {x: 100, y: 260, w: 720, size: 80, align: 'left'},
    kal: {x: 900, y: 80, w: 920, h: 660},
    abo: {x: 900, y: 770, w: 920, h: 220},
    feiten: {titelX: 100, titelY: 330, titelW: 700, titel: 96, align: 'left', x: 860, y: 240, w: 960, h: 170, gap: 30, tekst: 46, icoon: 110},
  },
};

const T = {kal: [20, 60], tellen: [80, 330], abo: 370, streep: 410, scheelt: 440, feiten: 580, cta: 780, duration: 950};
export const maandTimeline = () => T;
// A 31-day month starting on a Saturday has exactly 21 working days.
const START = 5;
const DAGEN = ['ma', 'di', 'wo', 'do', 'vr', 'za', 'zo'];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const MaandSpot: React.FC<{maand: Maand; formaat?: ZoekFormaat}> = ({maand: d, formaat = 'staand'}) => {
  const frame = useCurrentFrame();
  const ready = useUbuntu();
  if (!ready) return <AbsoluteFill style={{background: colors.blauw}} />;
  const g = GEO[formaat];
  const l = locaties.find((x) => x.slug === d.slug);
  if (!l) throw new Error(`Onbekende locatie ${d.slug}`);
  const uit = ease(0.2, 0.9, 0.3, 1);
  const totaal = WERKDAGEN * d.dag;
  const scheelt = totaal - d.abo;

  // Working days get their ticket one by one; the counter follows.
  const werk: {dag: number; kol: number; rij: number}[] = [];
  const weekend: {dag: number; kol: number; rij: number}[] = [];
  for (let i = 0; i < 31; i++) {
    const pos = START + i;
    const kol = pos % 7;
    (kol < 5 ? werk : weekend).push({dag: i + 1, kol, rij: Math.floor(pos / 7)});
  }
  const stapF = (T.tellen[1] - T.tellen[0]) / WERKDAGEN;
  const geteld = Math.max(0, Math.min(WERKDAGEN, Math.floor((frame - T.tellen[0]) / stapF) + 1));
  const kalIn = tween(frame, T.kal[0], T.kal[1], uit);
  const aboIn = tween(frame, T.abo, T.abo + 30, uit);
  const streep = tween(frame, T.streep, T.streep + 20, ease(0.4, 0, 0.3, 1));
  const badge = tween(frame, T.scheelt, T.scheelt + 20, ease(0.2, 1.4, 0.4, 1));

  const K = g.kal;
  const kop = K.h * 0.2;
  const rijen = 6;
  const rijH = (K.h - kop - K.h * 0.08 - 20) / rijen;
  const kolW = (K.w - 40) / 7;
  const A = g.abo;
  const X = g.tekst;
  const hook = tween(frame, 6, 30, uit) * (1 - tween(frame, T.scheelt - 20, T.scheelt));
  const tekst2 = tween(frame, T.scheelt, T.scheelt + 24, uit) * (1 - tween(frame, T.feiten - 24, T.feiten - 4));
  const dim = tween(frame, T.feiten - 20, T.feiten + 10);
  const rise = (v: number): React.CSSProperties => ({opacity: v, transform: `translateY(${(1 - Math.min(1, v * 1.4)) * 40}px)`});
  const zichtbaar = frame < T.feiten + 12;

  return (
    <AbsoluteFill style={{background: colors.blauw, fontFamily: font, overflow: 'hidden'}}>
      <Fonts />
      {zichtbaar ? (
        <svg width={g.w} height={g.h} style={{position: 'absolute', left: 0, top: 0, opacity: kalIn}}>
          {/* Calendar card */}
          <rect x={K.x} y={K.y} width={K.w} height={K.h} rx={40} fill={colors.wit} />
          <path d={`M${K.x} ${K.y + kop} v${-kop + 40} a40 40 0 0 1 40 -40 h${K.w - 80} a40 40 0 0 1 40 40 v${kop - 40} Z`} fill={colors.aqua} />
          <text x={K.x + K.w / 2} y={K.y + kop * 0.42} textAnchor="middle" fontFamily="Ubuntu" fontSize={kop * 0.24} fill={colors.wit}>
            {geteld} {geteld === 1 ? 'dagkaart' : 'dagkaarten'}
          </text>
          <text x={K.x + K.w / 2} y={K.y + kop * 0.84} textAnchor="middle" fontFamily="Ubuntu" fontWeight={700} fontSize={kop * 0.4} fill={colors.wit}>
            {euro(geteld * d.dag)}
          </text>
          {streep > 0 ? <line x1={K.x + K.w / 2 - kop * 0.9} y1={K.y + kop * 0.7} x2={lerp(K.x + K.w / 2 - kop * 0.9, K.x + K.w / 2 + kop * 0.9, streep)} y2={K.y + kop * 0.7} stroke={colors.blauw} strokeWidth={10} strokeLinecap="round" /> : null}
          {DAGEN.map((dg, i) => (
            <text key={dg} x={K.x + 20 + (i + 0.5) * kolW} y={K.y + kop + K.h * 0.06} textAnchor="middle" fontFamily="Ubuntu" fontWeight={700} fontSize={rijH * 0.3} fill={colors.blauw} opacity={i < 5 ? 0.7 : 0.35}>
              {dg}
            </text>
          ))}
          {weekend.map((c) => (
            <text key={c.dag} x={K.x + 20 + (c.kol + 0.5) * kolW} y={K.y + kop + K.h * 0.08 + (c.rij + 0.62) * rijH} textAnchor="middle" fontFamily="Ubuntu" fontSize={rijH * 0.32} fill={colors.blauw} opacity={0.3}>
              {c.dag}
            </text>
          ))}
          {werk.map((c, i) => {
            const cx = K.x + 20 + (c.kol + 0.5) * kolW;
            const cy = K.y + kop + K.h * 0.08 + (c.rij + 0.5) * rijH;
            const v = tween(frame, T.tellen[0] + i * stapF, T.tellen[0] + i * stapF + 10, ease(0.2, 1.5, 0.4, 1));
            const cw = kolW * 0.86;
            const ch = rijH * 0.74;
            return (
              <g key={c.dag}>
                {v > 0 ? (
                  <g transform={`translate(${cx} ${cy}) scale(${v})`}>
                    <rect x={-cw / 2} y={-ch / 2} width={cw} height={ch} rx={12} fill={colors.aqua} />
                    <text x={0} y={ch * 0.16} textAnchor="middle" fontFamily="Ubuntu" fontWeight={700} fontSize={Math.min(ch * 0.42, (cw / euro(d.dag).length) * 1.55)} fill={colors.wit}>
                      {euro(d.dag)}
                    </text>
                  </g>
                ) : (
                  <text x={cx} y={cy + rijH * 0.12} textAnchor="middle" fontFamily="Ubuntu" fontSize={rijH * 0.32} fill={colors.blauw}>
                    {c.dag}
                  </text>
                )}
              </g>
            );
          })}
          {/* Subscription card */}
          {aboIn > 0 ? (
            <g opacity={aboIn} transform={`translate(0 ${(1 - aboIn) * 60})`}>
              <rect x={A.x} y={A.y} width={A.w} height={A.h} rx={36} fill={colors.aqua} />
              <text x={A.x + 40} y={A.y + A.h * 0.36} fontFamily="Ubuntu" fontSize={A.h * 0.16} fill={colors.wit}>{d.aboLabel}</text>
              <text x={A.x + 40} y={A.y + A.h * 0.78} fontFamily="Ubuntu" fill={colors.wit}>
                <tspan fontWeight={700} fontSize={A.h * 0.34}>{euro(d.abo)}</tspan>
                <tspan fontSize={A.h * 0.16}> per maand</tspan>
              </text>
            </g>
          ) : null}
          {/* "Scheelt" badge */}
          {badge > 0 ? (
            <g transform={`translate(${A.x + A.w - A.h * 0.56} ${A.y + A.h / 2}) scale(${badge})`}>
              <circle r={A.h * 0.47} fill={colors.wit} />
              <text y={-A.h * 0.15} textAnchor="middle" fontFamily="Ubuntu" fontSize={A.h * 0.12} fill={colors.blauw}>scheelt</text>
              <text y={A.h * 0.1} textAnchor="middle" fontFamily="Ubuntu" fontWeight={700} fontSize={A.h * (euro(scheelt).length > 5 ? 0.15 : 0.19)} fill={colors.blauw}>{euro(scheelt)}</text>
              <text y={A.h * 0.27} textAnchor="middle" fontFamily="Ubuntu" fontSize={A.h * 0.1} fill={colors.blauw}>per maand</text>
            </g>
          ) : null}
        </svg>
      ) : null}

      <div style={{position: 'absolute', left: X.x, top: X.y, width: X.w, textAlign: X.align, color: colors.wit, ...rise(hook)}}>
        <div style={{fontSize: X.size, fontWeight: 700, lineHeight: 1.05}}>Elke werkdag hier?</div>
        <div style={{fontSize: X.size * 0.46, fontWeight: 400, marginTop: 14}}>Tel je dagkaarten eens op</div>
      </div>
      <div style={{position: 'absolute', left: X.x, top: X.y, width: X.w, textAlign: X.align, color: colors.wit, ...rise(tekst2)}}>
        <div style={{fontSize: X.size * 0.8, fontWeight: 700, lineHeight: 1.05}}>Dan is een abonnement goedkoper</div>
        <div style={{fontSize: X.size * 0.46, fontWeight: 400, marginTop: 14}}>
          <span style={{fontWeight: 300}}>Parking </span>
          <span style={{fontWeight: 700}}>{l.naam}</span>
        </div>
      </div>

      <AbsoluteFill style={{background: colors.blauw, opacity: 0.96 * dim}} />
      <Feiten
        frame={frame}
        start={T.feiten}
        F={g.feiten}
        kicker="Abonnement"
        naam={l.naam}
        stad={l.stad}
        feiten={[['klok', `${d.dagLabel} [${euro(d.dag)}]`], ['plekken', `${d.aboLabel} [${euro(d.abo)}] p/m`], d.derde]}
      />

      <AbsoluteFill style={{background: colors.blauw, opacity: 0.94 * tween(frame, T.cta - 10, T.cta + 16)}} />
      <EindCta start={T.cta} reserveer={false} k={CTA_GEO[formaat]} titel="Vraag een abonnement aan" sub="voor wie hier vaker staat" />
    </AbsoluteFill>
  );
};

export const MAAND_SIZE: Record<ZoekFormaat, {width: number; height: number}> = {
  staand: {width: 1080, height: 1920},
  liggend: {width: 1920, height: 1080},
};
