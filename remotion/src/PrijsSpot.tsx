import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Fonts} from './components';
import {colors, font} from './theme';
import {ease, tween, useUbuntu} from './LocatieSpot';
import {CTA_GEO, EindCta, type ZoekFormaat} from './ZoekSpot';
import {RESERVEERBAAR, locaties} from './locaties';
import {Feiten, type FeitenGeo} from './Feiten';
import {euro} from './maandrekeningen';
import type {Prijsvraag} from './prijsvragen';

// "Raad de prijs": a quiz for Instagram. "Wat kost een dag parkeren <waar>?" Three answers (A, B, C) come in, a timer bar
// runs out ("Wat denk jij?"), then the right answer turns aqua with a check and the page's label, the wrong ones are struck
// through. Then three facts and the shared end screen. 60 fps, 9:16 and 16:9. No box-shadows or blur.

type Geo = {
  w: number;
  h: number;
  kop: {x: number; y: number; w: number; size: number; align: 'center' | 'left'};
  antw: {x: number; y: number; w: number; h: number; gap: number};
  timer: {x: number; y: number; w: number};
  naamY: number;
  feiten: FeitenGeo;
};

const GEO: Record<ZoekFormaat, Geo> = {
  staand: {
    w: 1080,
    h: 1920,
    kop: {x: 70, y: 230, w: 940, size: 84, align: 'center'},
    antw: {x: 90, y: 780, w: 900, h: 180, gap: 40},
    timer: {x: 190, y: 1480, w: 700},
    naamY: 1450,
    feiten: {titelX: 70, titelY: 330, titelW: 940, titel: 96, align: 'center', x: 70, y: 820, w: 940, h: 190, gap: 34, tekst: 48, icoon: 120},
  },
  liggend: {
    w: 1920,
    h: 1080,
    kop: {x: 100, y: 180, w: 760, size: 76, align: 'left'},
    antw: {x: 960, y: 200, w: 860, h: 180, gap: 40},
    timer: {x: 100, y: 760, w: 600},
    naamY: 730,
    feiten: {titelX: 100, titelY: 330, titelW: 700, titel: 96, align: 'left', x: 860, y: 240, w: 960, h: 170, gap: 30, tekst: 44, icoon: 110},
  },
};

const T = {vraag: [6, 30], antw: [50, 64, 78], timer: [110, 290], reveal: 300, label: 318, feiten: 480, cta: 680, duration: 850};
export const prijsTimeline = () => T;

const mix = (a: string, b: string, t: number) => {
  const c = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const [x, y] = [c(a), c(b)];
  return `rgb(${x.map((v, i) => Math.round(v + (y[i] - v) * t)).join(',')})`;
};
const mooi = (x: number) => (x < 10 ? Math.round(x * 2) / 2 : x < 40 ? Math.round(x) : Math.round(x / 5) * 5);
const LETTERS = ['A', 'B', 'C'];

export const PrijsSpot: React.FC<{vraag: Prijsvraag; formaat?: ZoekFormaat}> = ({vraag: d, formaat = 'staand'}) => {
  const frame = useCurrentFrame();
  const ready = useUbuntu();
  if (!ready) return <AbsoluteFill style={{background: colors.blauw}} />;
  const g = GEO[formaat];
  const l = locaties.find((x) => x.slug === d.slug);
  if (!l) throw new Error(`Onbekende locatie ${d.slug}`);
  const uit = ease(0.2, 0.9, 0.3, 1);

  // The right answer's position depends on the slug, so it is not always the same letter.
  const fout = d.fout ?? [mooi(d.prijs * 1.5), mooi(d.prijs * 2)];
  const plek = [...d.slug].reduce((s, c) => s + c.charCodeAt(0), 0) % 3;
  const opties = [...fout];
  opties.splice(plek, 0, d.prijs);

  const kop = tween(frame, T.vraag[0], T.vraag[1], uit);
  const weg = 1 - tween(frame, T.feiten - 24, T.feiten - 4);
  const timer = tween(frame, T.timer[0], T.timer[1]);
  const timerIn = tween(frame, T.timer[0] - 16, T.timer[0], uit) * (1 - tween(frame, T.reveal - 6, T.reveal + 8));
  const onthul = tween(frame, T.reveal, T.reveal + 18, ease(0.2, 1.4, 0.4, 1));
  const label = tween(frame, T.label, T.label + 20, uit);
  const naam = tween(frame, T.label + 10, T.label + 34, uit);
  const dim = tween(frame, T.feiten - 20, T.feiten + 10);
  const K = g.kop;
  const A = g.antw;
  const tellen = Math.max(1, 3 - Math.floor(timer * 3));

  return (
    <AbsoluteFill style={{background: colors.blauw, fontFamily: font, overflow: 'hidden'}}>
      <Fonts />
      <div style={{position: 'absolute', left: K.x, top: K.y, width: K.w, textAlign: K.align, color: colors.wit, opacity: kop * weg}}>
        <div style={{display: 'inline-block', background: colors.aqua, borderRadius: 40, padding: '10px 34px', fontSize: K.size * 0.42, fontWeight: 700, marginBottom: 36}}>Raad de prijs</div>
        <div style={{fontSize: K.size, fontWeight: 700, lineHeight: 1.08}}>Wat kost een dag parkeren {d.waar}?</div>
      </div>

      {opties.map((p, i) => {
        const goed = i === plek;
        const v = tween(frame, T.antw[i], T.antw[i] + 18, uit);
        if (v <= 0) return null;
        const y = A.y + i * (A.h + A.gap);
        const glans = goed ? onthul : 0;
        const dof = goed ? 0 : tween(frame, T.reveal, T.reveal + 14);
        const schaal = goed && onthul > 0 && onthul < 1 ? 1 + 0.06 * Math.sin(onthul * Math.PI) : 1;
        const transform = v < 1 ? `translateX(${(1 - v) * 80}px)` : schaal !== 1 ? `scale(${schaal})` : undefined;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: A.x,
              top: y,
              width: A.w,
              height: A.h,
              borderRadius: 36,
              background: glans > 0.5 ? colors.aqua : mix('#FFFFFF', '#5C6FA6', dof),
              color: glans > 0.5 ? colors.wit : colors.blauw,
              opacity: v * weg,
              transform,
              display: 'flex',
              alignItems: 'center',
              padding: '0 40px',
              boxSizing: 'border-box',
            }}
          >
            <div
              style={{
                width: A.h * 0.56,
                height: A.h * 0.56,
                borderRadius: '50%',
                background: glans > 0.5 ? colors.wit : colors.blauw,
                color: glans > 0.5 ? colors.aqua : colors.wit,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: A.h * 0.3,
                fontWeight: 700,
                flexShrink: 0,
              }}
            >
              {glans > 0.5 ? '✓' : LETTERS[i]}
            </div>
            <div style={{marginLeft: 36, position: 'relative'}}>
              <div style={{fontSize: A.h * 0.42, fontWeight: 700, lineHeight: 1}}>{euro(p)}</div>
              {!goed && frame >= T.reveal ? (
                <div style={{position: 'absolute', left: -8, top: A.h * 0.2, height: 8, borderRadius: 4, background: colors.blauw, width: `calc((100% + 16px) * ${tween(frame, T.reveal, T.reveal + 14)})`}} />
              ) : null}
              {goed && label > 0 ? <div style={{fontSize: A.h * 0.15, fontWeight: 400, marginTop: 10, opacity: label}}>{d.label}</div> : null}
            </div>
          </div>
        );
      })}

      {timerIn > 0 ? (
        <div style={{position: 'absolute', left: g.timer.x, top: g.timer.y, width: g.timer.w, opacity: timerIn * weg, color: colors.wit, textAlign: formaat === 'staand' ? 'center' : 'left'}}>
          <div style={{fontSize: 52, fontWeight: 700, marginBottom: 20}}>Wat denk jij? {tellen}</div>
          <div style={{height: 18, borderRadius: 9, background: '#2A4290'}}>
            <div style={{height: 18, borderRadius: 9, background: colors.aqua, width: `${(1 - timer) * 100}%`}} />
          </div>
        </div>
      ) : null}
      {naam > 0 ? (
        <div style={{position: 'absolute', left: g.timer.x - (formaat === 'staand' ? 100 : 0), top: g.naamY, width: g.timer.w + (formaat === 'staand' ? 200 : 0), textAlign: formaat === 'staand' ? 'center' : 'left', color: colors.wit, opacity: naam * weg, fontSize: 52}}>
          <span style={{fontWeight: 300}}>Parking </span>
          <span style={{fontWeight: 700}}>{l.naam}</span>
          <div style={{color: colors.aqua, fontSize: 40, marginTop: 6}}>{l.stad}</div>
        </div>
      ) : null}

      <AbsoluteFill style={{background: colors.blauw, opacity: 0.96 * dim}} />
      <Feiten frame={frame} start={T.feiten} F={g.feiten} kicker="Raad de prijs" naam={l.naam} stad={l.stad} feiten={d.feiten} />

      <AbsoluteFill style={{background: colors.blauw, opacity: 0.94 * tween(frame, T.cta - 10, T.cta + 16)}} />
      <EindCta start={T.cta} reserveer={RESERVEERBAAR.has(l.id)} k={CTA_GEO[formaat]} />
    </AbsoluteFill>
  );
};

export const PRIJS_SIZE: Record<ZoekFormaat, {width: number; height: number}> = {
  staand: {width: 1080, height: 1920},
  liggend: {width: 1920, height: 1080},
};
