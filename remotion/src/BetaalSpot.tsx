import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Fonts} from './components';
import {colors, font} from './theme';
import {ease, tween, useUbuntu} from './LocatieSpot';
import {CTA_GEO, EindCta, type ZoekFormaat} from './ZoekSpot';
import {RESERVEERBAAR, locaties} from './locaties';
import {Feiten, type FeitenGeo} from './Feiten';
import type {Betaal} from './betalen';

// "Zo betaal je": a pay terminal in one SVG. A debit card taps the reader, then a credit card, then either a coin and a
// banknote go into their slots (cash) or a phone with the EasyPark app taps (app). Each payment shows "Betaald" on the
// screen and ticks a chip on the left. Hook "Liever contant betalen?" or "Betalen met een app?". Then three facts and the
// shared end screen. EasyPark as text only. 60 fps, 9:16 and 16:9. No box-shadows or blur.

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
    tekst: {x: 70, y: 250, w: 940, size: 92, align: 'center'},
    scene: {x: 90, y: 600, s: 1},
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

const T = {scene: [20, 50], demo: [70, 150, 230], duur: 80, tekst2: 320, feiten: 490, cta: 690, duration: 860};
export const betaalTimeline = () => T;

const TERM = {x: 520, y: 100, w: 300, h: 720};
const PAD = {x: 670, y: 470};
const MUNT = {x: 610, y: 590};
const BRIEF = {x: 670, y: 780};
const APP = {x: 270, y: 560};
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Motion of one payment: comes in from the left, holds on the target, leaves. Returns position and visibility. */
const beweging = (frame: number, start: number, doel: {x: number; y: number}) => {
  const heen = tween(frame, start, start + 30, ease(0.3, 0, 0.2, 1));
  const terug = tween(frame, start + 52, start + 76, ease(0.6, 0, 0.8, 1));
  const zicht = frame >= start && frame < start + T.duur ? 1 - terug : 0;
  return {x: lerp(200, doel.x, heen) - 160 * terug, y: lerp(720, doel.y, heen) + 80 * terug, zicht, tik: frame >= start + 30 && frame < start + 56 ? (frame - start - 30) / 26 : -1};
};

export const BetaalSpot: React.FC<{betaal: Betaal; formaat?: ZoekFormaat}> = ({betaal: d, formaat = 'staand'}) => {
  const frame = useCurrentFrame();
  const ready = useUbuntu();
  if (!ready) return <AbsoluteFill style={{background: colors.blauw}} />;
  const g = GEO[formaat];
  const l = locaties.find((x) => x.slug === d.slug);
  if (!l) throw new Error(`Onbekende locatie ${d.slug}`);
  const uit = ease(0.2, 0.9, 0.3, 1);
  const sceneIn = tween(frame, T.scene[0], T.scene[1], uit);
  const derde = d.extra === 'contant' ? 'Contant' : 'EasyPark';
  const chips = ['Pin', 'Creditcard', derde];
  // The screen shows "Betaald" for a moment after each payment.
  const betaald = T.demo.some((s, i) => (i < 2 || d.extra === 'contant') && frame >= s + 34 && frame < s + 70);
  const X = g.tekst;
  const hook = tween(frame, 6, 30, uit) * (1 - tween(frame, T.tekst2 - 20, T.tekst2));
  const tekst2 = tween(frame, T.tekst2, T.tekst2 + 24, uit) * (1 - tween(frame, T.feiten - 24, T.feiten - 4));
  const dim = tween(frame, T.feiten - 20, T.feiten + 10);
  const rise = (v: number): React.CSSProperties => ({opacity: v, transform: `translateY(${(1 - Math.min(1, v * 1.4)) * 40}px)`});
  const S = g.scene;
  const p1 = beweging(frame, T.demo[0], PAD);
  const p2 = beweging(frame, T.demo[1], PAD);
  const p3 = beweging(frame, T.demo[2], d.extra === 'contant' ? MUNT : APP);
  const p3b = beweging(frame, T.demo[2] + 22, {x: BRIEF.x, y: BRIEF.y - 30});
  const appBetaald = frame >= T.demo[2] + 34;

  const Rimpel: React.FC<{tik: number}> = ({tik}) => (tik >= 0 ? <circle cx={PAD.x} cy={PAD.y} r={40 + 60 * tik} fill="none" stroke={colors.aqua} strokeWidth={8 * (1 - tik)} opacity={1 - tik} /> : null);

  return (
    <AbsoluteFill style={{background: colors.blauw, fontFamily: font, overflow: 'hidden'}}>
      <Fonts />
      {frame < T.feiten + 12 ? (
        <svg width={g.w} height={g.h} style={{position: 'absolute', left: 0, top: 0, opacity: sceneIn}}>
          <g transform={`translate(${S.x} ${S.y}) scale(${S.s})`}>
            <rect x={0} y={0} width={900} height={880} rx={36} fill="#14275F" />
            {/* Terminal */}
            <rect x={TERM.x} y={TERM.y} width={TERM.w} height={TERM.h} rx={40} fill={colors.wit} />
            <rect x={TERM.x + 30} y={TERM.y + 40} width={TERM.w - 60} height={190} rx={18} fill="#0F1D45" />
            <text x={TERM.x + TERM.w / 2} y={TERM.y + 120} textAnchor="middle" fontFamily="Ubuntu" fontSize={30} fill={colors.wit} opacity={0.8}>
              {betaald ? 'Betaald' : 'Betalen'}
            </text>
            {betaald ? (
              <g transform={`translate(${TERM.x + TERM.w / 2} ${TERM.y + 175})`}>
                <circle r={30} fill={colors.aqua} />
                <path d="M-14 0 l10 10 l18 -20" fill="none" stroke={colors.wit} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
              </g>
            ) : (
              <g transform={`translate(${TERM.x + TERM.w / 2} ${TERM.y + 168})`}>
                <rect x={-30} y={-30} width={60} height={60} rx={14} fill={colors.aqua} />
                <text y={16} textAnchor="middle" fontFamily="Ubuntu" fontWeight={700} fontSize={44} fill={colors.wit}>P</text>
              </g>
            )}
            {/* Contactless pad */}
            <rect x={PAD.x - 80} y={PAD.y - 70} width={160} height={140} rx={24} fill="#E3F4F8" />
            {[18, 32, 46].map((r) => (
              <path key={r} d={`M${PAD.x - 10 + r * 0.3} ${PAD.y - r} A${r} ${r} 0 0 1 ${PAD.x - 10 + r * 0.3} ${PAD.y + r}`} fill="none" stroke={colors.blauw} strokeWidth={6} strokeLinecap="round" />
            ))}
            {/* Coin and note slots */}
            <rect x={MUNT.x - 30} y={MUNT.y - 8} width={60} height={16} rx={8} fill={colors.blauw} />
            <text x={MUNT.x + 50} y={MUNT.y + 10} fontFamily="Ubuntu" fontSize={26} fill={colors.blauw} opacity={0.7}>€</text>
            <rect x={BRIEF.x - 90} y={BRIEF.y - 8} width={180} height={16} rx={8} fill={colors.blauw} />
            <Rimpel tik={p1.tik} />
            <Rimpel tik={p2.tik} />
            {/* Debit card */}
            {p1.zicht > 0 ? (
              <g transform={`translate(${p1.x} ${p1.y}) rotate(-12)`} opacity={p1.zicht}>
                <rect x={-110} y={-70} width={220} height={140} rx={16} fill={colors.blauw} stroke={colors.wit} strokeWidth={4} />
                <rect x={-110} y={-40} width={220} height={26} fill={colors.aqua} />
                <text x={-90} y={50} fontFamily="Ubuntu" fontWeight={700} fontSize={34} fill={colors.wit}>PIN</text>
              </g>
            ) : null}
            {/* Credit card */}
            {p2.zicht > 0 ? (
              <g transform={`translate(${p2.x} ${p2.y}) rotate(-12)`} opacity={p2.zicht}>
                <rect x={-110} y={-70} width={220} height={140} rx={16} fill={colors.wit} stroke={colors.blauw} strokeWidth={4} />
                <rect x={-80} y={-30} width={44} height={34} rx={6} fill={colors.aqua} />
                {[0, 1, 2, 3].map((i) => (
                  <rect key={i} x={-80 + i * 44} y={30} width={34} height={10} rx={5} fill={colors.blauw} opacity={0.5} />
                ))}
              </g>
            ) : null}
            {/* Cash: coin into the coin slot, note into the note slot */}
            {d.extra === 'contant' && p3.zicht > 0 ? (
              <g transform={`translate(${p3.x} ${p3.y})`} opacity={p3.zicht}>
                <circle r={46} fill={colors.aqua} stroke={colors.wit} strokeWidth={6} />
                <text y={16} textAnchor="middle" fontFamily="Ubuntu" fontWeight={700} fontSize={44} fill={colors.wit}>€</text>
              </g>
            ) : null}
            {d.extra === 'contant' && p3b.zicht > 0 ? (
              <g transform={`translate(${p3b.x} ${p3b.y - 40})`} opacity={p3b.zicht}>
                <rect x={-85} y={-36} width={170} height={72} rx={10} fill="#DCE6F6" stroke={colors.blauw} strokeWidth={4} />
                <circle r={20} fill="none" stroke={colors.blauw} strokeWidth={4} />
                <text y={10} textAnchor="middle" fontFamily="Ubuntu" fontWeight={700} fontSize={26} fill={colors.blauw}>€</text>
              </g>
            ) : null}
            {/* App: phone */}
            {d.extra === 'app' && p3.zicht > 0 ? (
              <g transform={`translate(${p3.x} ${p3.y}) rotate(-10)`} opacity={p3.zicht}>
                <rect x={-70} y={-130} width={140} height={260} rx={24} fill={colors.blauw} stroke={colors.wit} strokeWidth={5} />
                <rect x={-56} y={-110} width={112} height={210} rx={12} fill={colors.wit} />
                <text y={-60} textAnchor="middle" fontFamily="Ubuntu" fontWeight={700} fontSize={22} fill={colors.blauw}>EasyPark</text>
                {appBetaald ? (
                  <g transform="translate(0 30)">
                    <circle r={30} fill={colors.aqua} />
                    <path d="M-14 0 l10 10 l18 -20" fill="none" stroke={colors.wit} strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
                  </g>
                ) : (
                  <rect x={-40} y={20} width={80} height={36} rx={18} fill={colors.aqua} />
                )}
                <text y={86} textAnchor="middle" fontFamily="Ubuntu" fontSize={20} fill={colors.blauw}>{appBetaald ? 'Betaald' : 'Betalen'}</text>
              </g>
            ) : null}
            {/* Chips */}
            {chips.map((c, i) => {
              const aan = frame >= T.demo[i] + 40;
              const v = tween(frame, T.demo[i] + 40, T.demo[i] + 56, ease(0.2, 1.5, 0.4, 1));
              const y = 110 + i * 84;
              return (
                <g key={c}>
                  <rect x={50} y={y} width={360} height={66} rx={33} fill={aan ? colors.aqua : '#2A4290'} />
                  <text x={86} y={y + 44} fontFamily="Ubuntu" fontWeight={700} fontSize={32} fill={colors.wit}>
                    {c}
                  </text>
                  {aan ? (
                    <g transform={`translate(${370} ${y + 33}) scale(${v})`}>
                      <circle r={22} fill={colors.wit} />
                      <path d="M-10 0 l7 7 l13 -14" fill="none" stroke={colors.aqua} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
                    </g>
                  ) : null}
                </g>
              );
            })}
          </g>
        </svg>
      ) : null}

      <div style={{position: 'absolute', left: X.x, top: X.y, width: X.w, textAlign: X.align, color: colors.wit, ...rise(hook)}}>
        <div style={{fontSize: X.size, fontWeight: 700, lineHeight: 1.05}}>{d.extra === 'contant' ? 'Liever contant betalen?' : 'Betalen met een app?'}</div>
        <div style={{fontSize: X.size * 0.46, fontWeight: 400, marginTop: 14}}>
          {d.extra === 'contant' ? 'Dat kan bij ' : 'Met EasyPark bij '}
          <span style={{fontWeight: 300}}>Parking </span>
          <span style={{fontWeight: 700}}>{l.naam}</span>
        </div>
      </div>
      <div style={{position: 'absolute', left: X.x, top: X.y, width: X.w, textAlign: X.align, color: colors.wit, ...rise(tekst2)}}>
        <div style={{fontSize: X.size * 0.9, fontWeight: 700, lineHeight: 1.05}}>Pin, creditcard of {d.extra === 'contant' ? 'contant' : 'EasyPark'}</div>
        <div style={{fontSize: X.size * 0.46, fontWeight: 400, marginTop: 14}}>
          <span style={{fontWeight: 300}}>Parking </span>
          <span style={{fontWeight: 700}}>{l.naam}</span>
        </div>
      </div>

      <AbsoluteFill style={{background: colors.blauw, opacity: 0.96 * dim}} />
      <Feiten frame={frame} start={T.feiten} F={g.feiten} kicker="Zo betaal je" naam={l.naam} stad={l.stad} feiten={d.feiten} />

      <AbsoluteFill style={{background: colors.blauw, opacity: 0.94 * tween(frame, T.cta - 10, T.cta + 16)}} />
      <EindCta start={T.cta} reserveer={RESERVEERBAAR.has(l.id)} k={CTA_GEO[formaat]} />
    </AbsoluteFill>
  );
};

export const BETAAL_SIZE: Record<ZoekFormaat, {width: number; height: number}> = {
  staand: {width: 1080, height: 1920},
  liggend: {width: 1920, height: 1080},
};
