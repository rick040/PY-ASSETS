import React from 'react';
import {AbsoluteFill, useCurrentFrame} from 'remotion';
import {Fonts} from './components';
import {colors, font} from './theme';
import {ease, tween, useUbuntu} from './LocatieSpot';
import {CTA_GEO, EindCta, type ZoekFormaat} from './ZoekSpot';
import {locaties} from './locaties';
import {Feiten, type FeitenGeo} from './Feiten';
import {euro} from './maandrekeningen';
import type {Reservering} from './reserveringen';

// "Reserveren in 3 tikken": the Light-campaign phone, now per bookable location. Tap 1: a date in a calendar (no month,
// so it does not date). Tap 2: the price card, the rate without booking struck through and the rate with booking, then
// "Reserveer". Tap 3: "Plek bevestigd" and the ticket ("Je kenteken is je ticket" only where the page says so). Then three
// facts and the end screen. The screens switch with opacity only (no sliding inside the rounded phone). 60 fps, 9:16 and
// 16:9. No box-shadows or blur.

type Geo = {
  w: number;
  h: number;
  kop: {x: number; y: number; w: number; size: number; align: 'center' | 'left'};
  stappen: {x: number; y: number; richting: 'row' | 'column'};
  telefoon: {x: number; y: number; s: number};
  naam: {x: number; y: number; w: number} | null;
  feiten: FeitenGeo;
};

const GEO: Record<ZoekFormaat, Geo> = {
  staand: {
    w: 1080,
    h: 1920,
    kop: {x: 70, y: 250, w: 940, size: 84, align: 'center'},
    stappen: {x: 0, y: 380, richting: 'row'},
    telefoon: {x: 270, y: 500, s: 1},
    naam: {x: 70, y: 1560, w: 940},
    feiten: {titelX: 70, titelY: 330, titelW: 940, titel: 96, align: 'center', x: 70, y: 820, w: 940, h: 190, gap: 34, tekst: 50, icoon: 120},
  },
  liggend: {
    w: 1920,
    h: 1080,
    kop: {x: 100, y: 200, w: 900, size: 84, align: 'left'},
    stappen: {x: 100, y: 340, richting: 'column'},
    telefoon: {x: 1200, y: 60, s: 0.96},
    naam: {x: 100, y: 700, w: 900},
    feiten: {titelX: 100, titelY: 330, titelW: 700, titel: 96, align: 'left', x: 860, y: 240, w: 960, h: 170, gap: 30, tekst: 48, icoon: 110},
  },
};

const T = {tik1: 100, tik2: 200, tik3: 300, feiten: 470, cta: 670, duration: 840};
export const reserveerTimeline = () => T;
const PW = 540;
const PH = 1000;
const KOP = 150;
const DAG = 12;

const Tik: React.FC<{x: number; y: number; at: number; frame: number}> = ({x, y, at, frame}) => {
  const v = tween(frame, at, at + 26);
  if (frame < at - 8 || v >= 1) return null;
  const vinger = 1 - tween(frame, at - 8, at);
  return (
    <div style={{position: 'absolute', left: x, top: y}}>
      <div style={{position: 'absolute', left: -30 - 40 * v, top: -30 - 40 * v, width: 60 + 80 * v, height: 60 + 80 * v, borderRadius: '50%', border: `${6 * (1 - v)}px solid ${colors.aqua}`, opacity: 1 - v, boxSizing: 'border-box'}} />
      <div style={{position: 'absolute', left: -26, top: -26, width: 52, height: 52, borderRadius: '50%', background: colors.blauw, opacity: 0.35 * (1 - v) * (1 - vinger * 0.5)}} />
    </div>
  );
};

export const ReserveerSpot: React.FC<{res: Reservering; formaat?: ZoekFormaat}> = ({res: d, formaat = 'staand'}) => {
  const frame = useCurrentFrame();
  const ready = useUbuntu();
  if (!ready) return <AbsoluteFill style={{background: colors.blauw}} />;
  const g = GEO[formaat];
  const l = locaties.find((x) => x.slug === d.slug);
  if (!l) throw new Error(`Onbekende locatie ${d.slug}`);
  const uit = ease(0.2, 0.9, 0.3, 1);

  const scherm = frame < T.tik1 + 24 ? 0 : frame < T.tik2 + 20 ? 1 : 2;
  const s2 = tween(frame, T.tik1 + 24, T.tik1 + 44, uit);
  const s3 = tween(frame, T.tik2 + 20, T.tik2 + 40, uit);
  const streep = tween(frame, T.tik1 + 50, T.tik1 + 70, ease(0.4, 0, 0.3, 1));
  const check = tween(frame, T.tik2 + 30, T.tik2 + 60, ease(0.3, 0, 0.2, 1));
  const ticket = tween(frame, T.tik3 + 10, T.tik3 + 40, uit);
  const stap = frame < T.tik1 ? 1 : frame < T.tik2 ? 2 : 3;
  const weg = 1 - tween(frame, T.feiten - 24, T.feiten - 4);
  const telIn = tween(frame, 0, 30, uit);
  const dim = tween(frame, T.feiten - 20, T.feiten + 10);
  const P = g.telefoon;
  const K = g.kop;
  // Tap positions in phone coordinates.
  const kolW = (PW - 60 - 6 * 8) / 7;
  const dagX = 30 + (DAG % 7) * (kolW + 8) + kolW / 2;
  const dagY = KOP + 30 + 46 + 40 + 30 + Math.floor(DAG / 7) * 64 + 28;
  const knopY = PH - 30 - 48 - 60;
  const tik = (x: number, y: number) => [P.x + x * P.s, P.y + y * P.s] as const;
  const [t1x, t1y] = tik(dagX, dagY);
  const [t2x, t2y] = tik(PW / 2, knopY);
  const [t3x, t3y] = tik(PW / 2, knopY);
  const datum = 'Za 12';

  return (
    <AbsoluteFill style={{background: colors.blauw, fontFamily: font, overflow: 'hidden'}}>
      <Fonts />
      <div style={{position: 'absolute', left: K.x, top: K.y, width: K.w, textAlign: K.align, color: colors.wit, fontSize: K.size, fontWeight: 700, lineHeight: 1.05, opacity: weg}}>Reserveren in 3 tikken</div>
      <div style={{position: 'absolute', left: g.stappen.x, top: g.stappen.y, width: g.stappen.richting === 'row' ? g.w : 600, display: 'flex', flexDirection: g.stappen.richting, justifyContent: 'center', alignItems: g.stappen.richting === 'row' ? 'center' : 'flex-start', gap: 16, opacity: weg}}>
        {['Datum', 'Bevestigd', 'Ticket'].map((t, i) => (
          <div key={t} style={{padding: '10px 26px', borderRadius: 999, fontSize: 34, fontWeight: 700, background: stap > i ? colors.aqua : '#2A4290', color: colors.wit}}>
            {i + 1}. {t}
          </div>
        ))}
      </div>
      {g.naam ? (
        <div style={{position: 'absolute', left: g.naam.x, top: g.naam.y, width: g.naam.w, textAlign: K.align, color: colors.wit, fontSize: 52, opacity: tween(frame, 30, 60, uit) * weg}}>
          <span style={{fontWeight: 300}}>Parking </span>
          <span style={{fontWeight: 700}}>{l.naam}</span>
          <div style={{color: colors.aqua, fontSize: 40, marginTop: 6}}>{l.stad}</div>
        </div>
      ) : null}

      {/* Phone */}
      {frame < T.feiten + 12 ? (
        <div style={{position: 'absolute', left: P.x, top: P.y + (1 - telIn) * 80, width: PW, height: PH, transformOrigin: '0 0', transform: P.s !== 1 ? `scale(${P.s})` : undefined, opacity: telIn * weg}}>
          <div style={{position: 'absolute', inset: 0, borderRadius: 70, background: colors.wit}} />
          <div style={{position: 'absolute', left: 10, top: 10, right: 10, bottom: 10, borderRadius: 60, background: '#F3F6FB', color: colors.blauw}}>
            <div style={{height: KOP, borderRadius: '60px 60px 0 0', background: colors.blauw, color: colors.wit, padding: '52px 36px 0', boxSizing: 'border-box'}}>
              <div style={{fontSize: 24, opacity: 0.8}}>Parking</div>
              <div style={{fontSize: 38, fontWeight: 700, whiteSpace: 'nowrap'}}>{l.naam}</div>
            </div>
            {scherm === 0 ? (
              <div style={{padding: 20}}>
                <div style={{fontSize: 38, fontWeight: 700, marginBottom: 40}}>Kies je datum</div>
                <div style={{display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 8, fontSize: 26, textAlign: 'center'}}>
                  {['ma', 'di', 'wo', 'do', 'vr', 'za', 'zo'].map((x) => (
                    <div key={x} style={{opacity: 0.55, height: 30}}>{x}</div>
                  ))}
                  {Array.from({length: 35}, (_, i) => {
                    // Day 1 on a Tuesday, so the 12th is a Saturday.
                    const dag = i;
                    const kies = dag === DAG && frame >= T.tik1;
                    const echt = dag >= 1 && dag <= 30;
                    return (
                      <div key={i} style={{height: 56, lineHeight: '56px', borderRadius: 14, background: kies ? colors.aqua : echt ? colors.wit : 'transparent', color: kies ? colors.wit : colors.blauw, fontWeight: kies ? 700 : 400}}>
                        {echt ? dag : ''}
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : null}
            {scherm === 1 ? (
              <div style={{padding: 30, opacity: s2}}>
                <div style={{fontSize: 38, fontWeight: 700}}>{datum}</div>
                <div style={{fontSize: 28, opacity: 0.7, marginBottom: 30}}>{d.label}</div>
                <div style={{borderRadius: 24, background: colors.wit, padding: 28}}>
                  <div style={{fontSize: 28, opacity: 0.7}}>Zonder reservering</div>
                  <div style={{position: 'relative', display: 'inline-block', fontSize: 44, fontWeight: 700, opacity: 0.6}}>
                    {euro(d.zonder)}
                    <div style={{position: 'absolute', left: -6, top: '52%', height: 6, borderRadius: 3, background: colors.blauw, width: `calc((100% + 12px) * ${streep})`}} />
                  </div>
                  <div style={{fontSize: 28, marginTop: 22}}>Met reservering</div>
                  <div style={{fontSize: 84, fontWeight: 700, color: colors.aqua, lineHeight: 1.05}}>{euro(d.met)}</div>
                </div>
              </div>
            ) : null}
            {scherm === 2 ? (
              <div style={{padding: 30, opacity: s3}}>
                <div style={{display: 'flex', alignItems: 'center', gap: 18, marginBottom: 26}}>
                  <svg width={84} height={84} viewBox="0 0 84 84">
                    <circle cx={42} cy={42} r={38} fill={colors.aqua} />
                    <path d="M24 43 L37 56 L61 30" fill="none" stroke={colors.wit} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - check} />
                  </svg>
                  <div style={{fontSize: 40, fontWeight: 700}}>Plek bevestigd</div>
                </div>
                {frame >= T.tik3 ? (
                  <div style={{borderRadius: 30, background: colors.blauw, color: colors.wit, padding: 34, opacity: ticket}}>
                    <div style={{fontSize: 26, opacity: 0.8}}>Reservering</div>
                    <div style={{fontSize: 40, fontWeight: 700, lineHeight: 1.1}}>Parking {l.naam}</div>
                    <div style={{fontSize: 32, marginTop: 6}}>
                      {datum} · {euro(d.met)}
                    </div>
                    {d.kenteken ? <div style={{marginTop: 26, padding: '14px 20px', borderRadius: 16, background: colors.wit, color: colors.blauw, fontSize: 30, fontWeight: 700, textAlign: 'center'}}>Je kenteken is je ticket</div> : null}
                  </div>
                ) : null}
              </div>
            ) : null}
            {/* Bottom button: "Reserveer" on screen 2, "Toon reservering" on screen 3 until tapped */}
            {(scherm === 1 || (scherm === 2 && frame < T.tik3 + 6)) ? (
              <div style={{position: 'absolute', left: 30, right: 30, bottom: 30, height: 96, borderRadius: 999, background: scherm === 1 ? colors.aqua : colors.blauw, color: colors.wit, fontSize: 36, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: scherm === 1 ? s2 : s3}}>
                {scherm === 1 ? 'Reserveer' : 'Toon reservering'}
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
      <Tik x={t1x} y={t1y} at={T.tik1} frame={frame} />
      <Tik x={t2x} y={t2y} at={T.tik2} frame={frame} />
      <Tik x={t3x} y={t3y} at={T.tik3} frame={frame} />

      <AbsoluteFill style={{background: colors.blauw, opacity: 0.96 * dim}} />
      <Feiten
        frame={frame}
        start={T.feiten}
        F={g.feiten}
        kicker="Reserveren in 3 tikken"
        naam={l.naam}
        stad={l.stad}
        feiten={[['klok', `Met reservering [${euro(d.met)}] per dag`], d.kenteken ? ['camera', 'Je [kenteken] is je ticket'] : ['klok', `Zonder reservering ${euro(d.zonder)}`], d.derde]}
      />

      <AbsoluteFill style={{background: colors.blauw, opacity: 0.94 * tween(frame, T.cta - 10, T.cta + 16)}} />
      <EindCta start={T.cta} reserveer k={CTA_GEO[formaat]} />
    </AbsoluteFill>
  );
};

export const RESERVEER_SIZE: Record<ZoekFormaat, {width: number; height: number}> = {
  staand: {width: 1080, height: 1920},
  liggend: {width: 1920, height: 1080},
};
