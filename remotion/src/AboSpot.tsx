import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Fonts} from './components';
import {colors, font} from './theme';
import {ease, tween, useUbuntu} from './LocatieSpot';
import {CTA_GEO, EindCta, type ZoekFormaat} from './ZoekSpot';
import {locaties} from './locaties';
import {Feiten, type FeitenGeo} from './Feiten';
import {euro} from './maandrekeningen';
import type {AboSoort, Abonnementen} from './abonnementen';

// "Welk abonnement past bij jou?": one card per subscription type on the page, written as a person ("Je werkt hier in de
// buurt") with an icon. A highlight moves down the cards; each one turns aqua in turn and shows its name and monthly
// price. Then "Maandelijks opzegbaar" where the page says so, three facts and the subscription end screen.
// Cards are one SVG. 60 fps, 9:16 and 16:9. No box-shadows or blur.

type Geo = {
  w: number;
  h: number;
  kop: {x: number; y: number; w: number; size: number; align: 'center' | 'left'};
  kaarten: {x: number; y: number; w: number; h: number; gap: number};
  feiten: FeitenGeo;
};

const GEO: Record<ZoekFormaat, Geo> = {
  staand: {
    w: 1080,
    h: 1920,
    kop: {x: 70, y: 240, w: 940, size: 88, align: 'center'},
    kaarten: {x: 70, y: 620, w: 940, h: 190, gap: 30},
    feiten: {titelX: 70, titelY: 330, titelW: 940, titel: 96, align: 'center', x: 70, y: 820, w: 940, h: 190, gap: 34, tekst: 48, icoon: 120},
  },
  liggend: {
    w: 1920,
    h: 1080,
    kop: {x: 100, y: 300, w: 700, size: 80, align: 'left'},
    kaarten: {x: 880, y: 120, w: 940, h: 180, gap: 26},
    feiten: {titelX: 100, titelY: 330, titelW: 700, titel: 96, align: 'left', x: 860, y: 240, w: 960, h: 170, gap: 30, tekst: 46, icoon: 110},
  },
};

const T = {kaarten: 50, stap: 55, eerste: 130, feiten: 500, cta: 700, duration: 870};
export const aboTimeline = () => T;

/** Simple house-style icons, drawn in a 100 x 100 box. */
const Icoon: React.FC<{soort: AboSoort; kleur: string}> = ({soort, kleur}) => {
  switch (soort) {
    case 'altijd':
      return (
        <g>
          <circle cx={50} cy={50} r={40} fill="none" stroke={kleur} strokeWidth={8} />
          <text x={50} y={60} textAnchor="middle" fontFamily="Ubuntu" fontWeight={700} fontSize={28} fill={kleur}>24/7</text>
        </g>
      );
    case 'werk':
      return (
        <g fill="none" stroke={kleur} strokeWidth={8} strokeLinejoin="round">
          <rect x={12} y={34} width={76} height={50} rx={8} />
          <path d="M36 34 V24 h28 V34" />
          <line x1={12} y1={56} x2={88} y2={56} />
        </g>
      );
    case 'avond':
      return <path d="M62 14 A38 38 0 1 0 88 64 A30 30 0 1 1 62 14 Z" fill={kleur} />;
    case 'wonen':
      return (
        <g fill="none" stroke={kleur} strokeWidth={8} strokeLinejoin="round">
          <path d="M14 48 L50 16 L86 48" />
          <path d="M24 42 V86 H76 V42" />
          <rect x={42} y={60} width={16} height={26} />
        </g>
      );
    case 'winkel':
      return (
        <g fill="none" stroke={kleur} strokeWidth={8} strokeLinejoin="round">
          <path d="M18 34 H82 L76 88 H24 Z" />
          <path d="M36 40 V30 a14 14 0 0 1 28 0 V40" />
        </g>
      );
    case 'artis':
      return (
        <g fill="none" stroke={kleur} strokeWidth={8} strokeLinejoin="round">
          <rect x={10} y={24} width={80} height={54} rx={10} />
          <line x1={10} y1={42} x2={90} y2={42} />
          <line x1={24} y1={62} x2={52} y2={62} />
        </g>
      );
    case 'bedrijf':
      return (
        <g fill="none" stroke={kleur} strokeWidth={8} strokeLinejoin="round">
          <rect x={24} y={14} width={52} height={74} rx={4} />
          {[30, 48, 66].map((y) => (
            <g key={y}>
              <line x1={38} y1={y} x2={44} y2={y} />
              <line x1={56} y1={y} x2={62} y2={y} />
            </g>
          ))}
        </g>
      );
  }
};

export const AboSpot: React.FC<{abo: Abonnementen; formaat?: ZoekFormaat}> = ({abo: d, formaat = 'staand'}) => {
  const frame = useCurrentFrame();
  const ready = useUbuntu();
  if (!ready) return <AbsoluteFill style={{background: colors.blauw}} />;
  const g = GEO[formaat];
  const l = locaties.find((x) => x.slug === d.slug);
  if (!l) throw new Error(`Onbekende locatie ${d.slug}`);
  const uit = ease(0.2, 0.9, 0.3, 1);
  const n = d.opties.length;
  const K = g.kaarten;
  // Fewer cards: centre the stack in the space meant for four.
  const totaal = n * K.h + (n - 1) * K.gap;
  const ruimte = 4 * K.h + 3 * K.gap;
  const y0 = K.y + (ruimte - totaal) / 2;
  const laatste = T.eerste + (n - 1) * T.stap;
  const X = g.kop;
  const hook = tween(frame, 6, 30, uit) * (1 - tween(frame, T.feiten - 24, T.feiten - 4));
  const opzeg = d.opzeg ? tween(frame, laatste + 50, laatste + 74, uit) * (1 - tween(frame, T.feiten - 24, T.feiten - 4)) : 0;
  const weg = 1 - tween(frame, T.feiten - 24, T.feiten - 4);
  const dim = tween(frame, T.feiten - 20, T.feiten + 10);

  return (
    <AbsoluteFill style={{background: colors.blauw, fontFamily: font, overflow: 'hidden'}}>
      <Fonts />
      {hook > 0 ? (
      <div style={{position: 'absolute', left: X.x, top: X.y, width: X.w, textAlign: X.align, color: colors.wit, opacity: hook, transform: `translateY(${(1 - Math.min(1, hook * 1.4)) * 40}px)`}}>
        <div style={{fontSize: X.size, fontWeight: 700, lineHeight: 1.05}}>Welk abonnement past bij jou?</div>
        <div style={{fontSize: X.size * 0.46, fontWeight: 400, marginTop: 14}}>
          <span style={{fontWeight: 300}}>Parking </span>
          <span style={{fontWeight: 700}}>{l.naam}</span>
        </div>
        {opzeg > 0 ? <div style={{display: 'inline-block', marginTop: 28, padding: '10px 30px', borderRadius: 40, background: colors.aqua, fontSize: X.size * 0.4, fontWeight: 700, opacity: opzeg}}>Maandelijks opzegbaar</div> : null}
      </div>
      ) : null}

      {frame < T.feiten + 12 ? (
        <svg width={g.w} height={g.h} style={{position: 'absolute', left: 0, top: 0, opacity: weg}}>
          {d.opties.map((o, i) => {
            const v = tween(frame, T.kaarten + i * 10, T.kaarten + i * 10 + 20, uit);
            if (v <= 0) return null;
            const y = y0 + i * (K.h + K.gap) + (1 - v) * 40;
            const aan = frame >= T.eerste + i * T.stap;
            const pop = tween(frame, T.eerste + i * T.stap, T.eerste + i * T.stap + 18, ease(0.2, 1.5, 0.4, 1));
            const bg = aan ? colors.aqua : colors.wit;
            const ink = aan ? colors.wit : colors.blauw;
            const ic = K.h * 0.52;
            return (
              <g key={i} opacity={v}>
                <rect x={K.x} y={y} width={K.w} height={K.h} rx={36} fill={bg} />
                <rect x={K.x + 30} y={y + (K.h - ic - 30) / 2} width={ic + 30} height={ic + 30} rx={24} fill={aan ? '#2BA2BF' : '#E3F4F8'} />
                <g transform={`translate(${K.x + 45} ${y + (K.h - ic) / 2}) scale(${ic / 100})`}>
                  <Icoon soort={o.soort} kleur={aan ? colors.wit : colors.blauw} />
                </g>
                <text x={K.x + ic + 90} y={y + K.h * (aan ? 0.42 : 0.56)} fontFamily="Ubuntu" fontSize={K.h * 0.2} fill={ink}>
                  {o.wie}
                </text>
                {aan ? (
                  <g opacity={pop}>
                    <text x={K.x + ic + 90} y={y + K.h * 0.74} fontFamily="Ubuntu" fontWeight={700} fontSize={K.h * 0.2} fill={ink}>
                      {o.naam}
                    </text>
                    <text x={K.x + K.w - 36} y={y + K.h * 0.74} textAnchor="end" fontFamily="Ubuntu" fill={ink}>
                      <tspan fontWeight={700} fontSize={K.h * 0.3}>{euro(o.prijs)}</tspan>
                      <tspan fontSize={K.h * 0.14}> p/m</tspan>
                    </text>
                  </g>
                ) : null}
              </g>
            );
          })}
        </svg>
      ) : null}

      <AbsoluteFill style={{background: colors.blauw, opacity: 0.96 * dim}} />
      <Feiten
        frame={frame}
        start={T.feiten}
        F={g.feiten}
        kicker="Abonnementen"
        naam={l.naam}
        stad={l.stad}
        feiten={[
          ['plekken', `Vanaf [${euro(Math.min(...d.opties.map((o) => o.prijs)))}] per maand`],
          d.opzeg ? ['klok', '[Maandelijks] opzegbaar'] : ['klok', 'Incl. [€5] servicekosten'],
          d.derde,
        ]}
      />

      <AbsoluteFill style={{background: colors.blauw, opacity: 0.94 * tween(frame, T.cta - 10, T.cta + 16)}} />
      <EindCta start={T.cta} reserveer={false} k={CTA_GEO[formaat]} titel="Vraag een abonnement aan" sub="voor wie hier vaker staat" />
    </AbsoluteFill>
  );
};

export const ABO_SIZE: Record<ZoekFormaat, {width: number; height: number}> = {
  staand: {width: 1080, height: 1920},
  liggend: {width: 1920, height: 1080},
};
