import React from 'react';
import {Composition} from 'remotion';
import {Story1App} from './Story1App';
import {Story2Shoppen} from './Story2Shoppen';
import {Story3Tagline} from './Story3Tagline';
import {LocatieSpot, REEL, SPOT} from './LocatieSpot';
import {locaties} from './locaties';
import {ZOEK_SIZE, ZoekSpot, timeline} from './ZoekSpot';
import {zoekopdrachten} from './zoekopdrachten';
import {CHAT_SIZE, ChatSpot, chatTimeline} from './ChatSpot';
import {chatgesprekken} from './chatgesprekken';
import {LIJST_SIZE, LijstSpot, lijstTimeline} from './LijstSpot';
import {BORD_SIZE, BordSpot, bordTimeline} from './BordSpot';
import {bordjes} from './borden';
import {KAART_SIZE, KaartSpot, kaartTimeline} from './KaartSpot';
import {kaartjes} from './kaartjes';
import {VROEG_SIZE, VroegSpot, vroegTimeline} from './VroegSpot';
import {vroegboeken} from './vroegboeken';
import {STRIP_SIZE, StripSpot, stripTimeline} from './StripSpot';
import {strippenkaarten} from './strippenkaarten';
import {RIJ_SIZE, RijSpot, rijTimeline} from './RijSpot';
import {rijroutes} from './rijroutes';
import {OVERSTAP_SIZE, OverstapSpot, overstapTimeline} from './OverstapSpot';
import {overstappen} from './overstappen';
import {RONDJE_SIZE, RondjeSpot, rondjeTimeline} from './RondjeSpot';
import {rondjes} from './rondjes';
import {VRAAG_SIZE, VraagSpot, vraagTimeline} from './VraagSpot';
import {DROOG_SIZE, DroogSpot, droogTimeline} from './DroogSpot';
import {droog} from './droog';
import {LAAD_SIZE, LaadSpot, laadTimeline} from './LaadSpot';
import {laden} from './laden';
import {KLOK_SIZE, KlokSpot, klokTimeline} from './KlokSpot';
import {klokken} from './klokken';
import {PLEK_SIZE, PlekSpot, plekTimeline} from './PlekSpot';
import {plekken} from './plekken';
import {SLAGBOOM_SIZE, SlagboomSpot, slagboomTimeline} from './SlagboomSpot';
import {slagbomen} from './slagbomen';
import {MOMENT_SIZE, MomentSpot, momentTimeline} from './MomentSpot';
import {momentjes} from './momentjes';
import {MAAND_SIZE, MaandSpot, maandTimeline} from './MaandSpot';
import {maanden} from './maandrekeningen';
import {PASS_SIZE, PassSpot, passTimeline, passen} from './PassSpot';
import {TRAP_SIZE, TrapSpot, trapTimeline} from './TrapSpot';
import {trappen} from './trappen';
import {VEILIG_SIZE, VeiligSpot, veiligTimeline} from './VeiligSpot';
import {veilig} from './veilig';
import {PRIJS_SIZE, PrijsSpot, prijsTimeline} from './PrijsSpot';
import {prijsvragen} from './prijsvragen';
import {WEER_SIZE, WeerSpot, weerTimeline} from './WeerSpot';
import {RESERVEER_SIZE, ReserveerSpot, reserveerTimeline} from './ReserveerSpot';
import {reserveringen} from './reserveringen';
import {FILM_SIZE, FilmSpot, filmTimeline} from './FilmSpot';
import {filmavonden} from './filmavonden';
import {ABO_SIZE, AboSpot, aboTimeline} from './AboSpot';
import {abonnementen} from './abonnementen';
import {BETAAL_SIZE, BetaalSpot, betaalTimeline} from './BetaalSpot';
import {betalen} from './betalen';
import {CRUQ_QUIZ, CRUQ_RES, CRUQ_SIZE, CruqSpot, cruqTimeline} from './CruqSpot';
import {vraagsets} from './vragen';
import {
  ARTIS_DUUR,
  ArtisLicht,
  DrieTikken,
  KiesRondje,
  LICHTEN_DUUR,
  LIGHT_NIGHTS,
  LIGHT_SIZE,
  LIJN_DUUR,
  LichtLijn,
  LichtenAan,
  LightNightSpot,
  NACHT_DUUR,
  RONDJE_DUUR,
  TIKKEN_DUUR,
} from './AmsterdamLight';
import {lijstjes} from './lijstjes';
import {DURATION, FPS, HEIGHT, WIDTH} from './theme';

const common = {durationInFrames: DURATION, fps: FPS, width: WIDTH, height: HEIGHT};

export const Root: React.FC = () => (
  <>
    <Composition id="Story1-App" component={Story1App} {...common} />
    <Composition id="Story2-Shoppen" component={Story2Shoppen} {...common} />
    <Composition id="Story3-Tagline" component={Story3Tagline} {...common} />
    {locaties.map((l) => (
      <Composition
        key={l.slug}
        id={`Spot-${l.slug}`}
        component={LocatieSpot}
        durationInFrames={SPOT.duration}
        fps={SPOT.fps}
        width={SPOT.width}
        height={SPOT.height}
        defaultProps={{locatie: l, formaat: 'liggend' as const}}
      />
    ))}
    {locaties.map((l) => (
      <Composition
        key={`reel-${l.slug}`}
        id={`Reel-${l.slug}`}
        component={LocatieSpot}
        durationInFrames={REEL.duration}
        fps={REEL.fps}
        width={REEL.width}
        height={REEL.height}
        defaultProps={{locatie: l, formaat: 'staand' as const}}
      />
    ))}
    {zoekopdrachten.flatMap((z) =>
      (['staand', 'liggend'] as const).map((formaat) => (
        <Composition
          key={`${formaat}-${z.slug}`}
          id={`${formaat === 'staand' ? 'Zoek' : 'ZoekYT'}-${z.slug}`}
          component={ZoekSpot}
          durationInFrames={timeline(z).duration}
          fps={60}
          {...ZOEK_SIZE[formaat]}
          defaultProps={{zoekopdracht: z, formaat}}
        />
      )),
    )}
    {chatgesprekken.flatMap((c) =>
      (['staand', 'liggend'] as const).map((formaat) => (
        <Composition
          key={`chat-${formaat}-${c.slug}`}
          id={`${formaat === 'staand' ? 'Chat' : 'ChatYT'}-${c.slug}`}
          component={ChatSpot}
          durationInFrames={chatTimeline().duration}
          fps={60}
          {...CHAT_SIZE[formaat]}
          defaultProps={{gesprek: c, formaat}}
        />
      )),
    )}
    {lijstjes.flatMap((s) =>
      (['staand', 'liggend'] as const).map((formaat) => (
        <Composition
          key={`lijst-${formaat}-${s.slug}`}
          id={`${formaat === 'staand' ? 'Lijst' : 'LijstYT'}-${s.slug}`}
          component={LijstSpot}
          durationInFrames={lijstTimeline().duration}
          fps={60}
          {...LIJST_SIZE[formaat]}
          defaultProps={{lijstje: s, formaat}}
        />
      )),
    )}
    {bordjes.flatMap((s) =>
      (['staand', 'liggend'] as const).map((formaat) => (
        <Composition
          key={`bord-${formaat}-${s.slug}`}
          id={`${formaat === 'staand' ? 'Bord' : 'BordYT'}-${s.slug}`}
          component={BordSpot}
          durationInFrames={bordTimeline(s.borden.length).duration}
          fps={60}
          {...BORD_SIZE[formaat]}
          defaultProps={{bordje: s, formaat}}
        />
      )),
    )}
    {kaartjes.flatMap((s) =>
      (['staand', 'liggend'] as const).map((formaat) => (
        <Composition
          key={`kaart-${formaat}-${s.slug}`}
          id={`${formaat === 'staand' ? 'Kaart' : 'KaartYT'}-${s.slug}`}
          component={KaartSpot}
          durationInFrames={kaartTimeline(s.parkings.length).duration}
          fps={60}
          {...KAART_SIZE[formaat]}
          defaultProps={{kaartje: s, formaat}}
        />
      )),
    )}
    {vroegboeken.flatMap((s) =>
      (['staand', 'liggend'] as const).map((formaat) => (
        <Composition
          key={`vroeg-${formaat}-${s.slug}`}
          id={`${formaat === 'staand' ? 'Vroeg' : 'VroegYT'}-${s.slug}`}
          component={VroegSpot}
          durationInFrames={vroegTimeline().duration}
          fps={60}
          {...VROEG_SIZE[formaat]}
          defaultProps={{vroeg: s, formaat}}
        />
      )),
    )}
    {strippenkaarten.flatMap((s) =>
      (['staand', 'liggend'] as const).map((formaat) => (
        <Composition
          key={`strip-${formaat}-${s.slug}`}
          id={`${formaat === 'staand' ? 'Strip' : 'StripYT'}-${s.slug}`}
          component={StripSpot}
          durationInFrames={stripTimeline().duration}
          fps={60}
          {...STRIP_SIZE[formaat]}
          defaultProps={{strip: s, formaat}}
        />
      )),
    )}
    {rijroutes.flatMap((s) =>
      (['staand', 'liggend'] as const).map((formaat) => (
        <Composition
          key={`rij-${formaat}-${s.slug}`}
          id={`${formaat === 'staand' ? 'Rij' : 'RijYT'}-${s.slug}`}
          component={RijSpot}
          durationInFrames={rijTimeline().duration}
          fps={60}
          {...RIJ_SIZE[formaat]}
          defaultProps={{route: s, formaat}}
        />
      )),
    )}
    {overstappen.flatMap((s) =>
      (['staand', 'liggend'] as const).map((formaat) => (
        <Composition
          key={`overstap-${formaat}-${s.slug}`}
          id={`${formaat === 'staand' ? 'Overstap' : 'OverstapYT'}-${s.slug}`}
          component={OverstapSpot}
          durationInFrames={overstapTimeline().duration}
          fps={60}
          {...OVERSTAP_SIZE[formaat]}
          defaultProps={{overstap: s, formaat}}
        />
      )),
    )}
    {rondjes.flatMap((s) =>
      (['staand', 'liggend'] as const).map((formaat) => (
        <Composition
          key={`rondje-${formaat}-${s.slug}`}
          id={`${formaat === 'staand' ? 'Rondje' : 'RondjeYT'}-${s.slug}`}
          component={RondjeSpot}
          durationInFrames={rondjeTimeline().duration}
          fps={60}
          {...RONDJE_SIZE[formaat]}
          defaultProps={{rondje: s, formaat}}
        />
      )),
    )}
    {vraagsets.flatMap((s) =>
      (['staand', 'liggend'] as const).map((formaat) => (
        <Composition
          key={`vraag-${formaat}-${s.slug}`}
          id={`${formaat === 'staand' ? 'Vraag' : 'VraagYT'}-${s.slug}`}
          component={VraagSpot}
          durationInFrames={vraagTimeline().duration}
          fps={60}
          {...VRAAG_SIZE[formaat]}
          defaultProps={{set: s, formaat}}
        />
      )),
    )}
    {droog.flatMap((s) =>
      (['staand', 'liggend'] as const).map((formaat) => (
        <Composition
          key={`droog-${formaat}-${s.slug}`}
          id={`${formaat === 'staand' ? 'Droog' : 'DroogYT'}-${s.slug}`}
          component={DroogSpot}
          durationInFrames={droogTimeline().duration}
          fps={60}
          {...DROOG_SIZE[formaat]}
          defaultProps={{droog: s, formaat}}
        />
      )),
    )}
    {laden.flatMap((s) =>
      (['staand', 'liggend'] as const).map((formaat) => (
        <Composition
          key={`laad-${formaat}-${s.slug}`}
          id={`${formaat === 'staand' ? 'Laad' : 'LaadYT'}-${s.slug}`}
          component={LaadSpot}
          durationInFrames={laadTimeline().duration}
          fps={60}
          {...LAAD_SIZE[formaat]}
          defaultProps={{laden: s, formaat}}
        />
      )),
    )}
    {klokken.flatMap((s) =>
      (['staand', 'liggend'] as const).map((formaat) => (
        <Composition
          key={`klok-${formaat}-${s.slug}`}
          id={`${formaat === 'staand' ? 'Klok' : 'KlokYT'}-${s.slug}`}
          component={KlokSpot}
          durationInFrames={klokTimeline().duration}
          fps={60}
          {...KLOK_SIZE[formaat]}
          defaultProps={{klok: s, formaat}}
        />
      )),
    )}
    {plekken.flatMap((s) =>
      (['staand', 'liggend'] as const).map((formaat) => (
        <Composition
          key={`plek-${formaat}-${s.slug}`}
          id={`${formaat === 'staand' ? 'Plek' : 'PlekYT'}-${s.slug}`}
          component={PlekSpot}
          durationInFrames={plekTimeline().duration}
          fps={60}
          {...PLEK_SIZE[formaat]}
          defaultProps={{plek: s, formaat}}
        />
      )),
    )}
    {slagbomen.flatMap((s) =>
      (['staand', 'liggend'] as const).map((formaat) => (
        <Composition
          key={`slagboom-${formaat}-${s.slug}`}
          id={`${formaat === 'staand' ? 'Slagboom' : 'SlagboomYT'}-${s.slug}`}
          component={SlagboomSpot}
          durationInFrames={slagboomTimeline().duration}
          fps={60}
          {...SLAGBOOM_SIZE[formaat]}
          defaultProps={{slagboom: s, formaat}}
        />
      )),
    )}
    {momentjes.flatMap((s) =>
      (['staand', 'liggend'] as const).map((formaat) => (
        <Composition
          key={`moment-${formaat}-${s.slug}`}
          id={`${formaat === 'staand' ? 'Moment' : 'MomentYT'}-${s.slug}`}
          component={MomentSpot}
          durationInFrames={momentTimeline().duration}
          fps={60}
          {...MOMENT_SIZE[formaat]}
          defaultProps={{momentje: s, formaat}}
        />
      )),
    )}
    {maanden.flatMap((s) =>
      (['staand', 'liggend'] as const).map((formaat) => (
        <Composition
          key={`maand-${formaat}-${s.slug}`}
          id={`${formaat === 'staand' ? 'Maand' : 'MaandYT'}-${s.slug}`}
          component={MaandSpot}
          durationInFrames={maandTimeline().duration}
          fps={60}
          {...MAAND_SIZE[formaat]}
          defaultProps={{maand: s, formaat}}
        />
      )),
    )}
    {passen(strippenkaarten).flatMap((s) =>
      (['staand', 'liggend'] as const).map((formaat) => (
        <Composition
          key={`pass-${formaat}-${s.strip.slug}-${s.strippen}`}
          id={`${formaat === 'staand' ? 'Pass' : 'PassYT'}-${s.strip.slug}-${s.strippen}`}
          component={PassSpot}
          durationInFrames={passTimeline().duration}
          fps={60}
          {...PASS_SIZE[formaat]}
          defaultProps={{pass: s, formaat}}
        />
      )),
    )}
    {trappen.flatMap((s) =>
      (['staand', 'liggend'] as const).map((formaat) => (
        <Composition
          key={`trap-${formaat}-${s.slug}`}
          id={`${formaat === 'staand' ? 'Trap' : 'TrapYT'}-${s.slug}`}
          component={TrapSpot}
          durationInFrames={trapTimeline().duration}
          fps={60}
          {...TRAP_SIZE[formaat]}
          defaultProps={{trap: s, formaat}}
        />
      )),
    )}
    {veilig.flatMap((s) =>
      (['staand', 'liggend'] as const).map((formaat) => (
        <Composition
          key={`veilig-${formaat}-${s.slug}`}
          id={`${formaat === 'staand' ? 'Veilig' : 'VeiligYT'}-${s.slug}`}
          component={VeiligSpot}
          durationInFrames={veiligTimeline().duration}
          fps={60}
          {...VEILIG_SIZE[formaat]}
          defaultProps={{veilig: s, formaat}}
        />
      )),
    )}
    {prijsvragen.flatMap((s) =>
      (['staand', 'liggend'] as const).map((formaat) => (
        <Composition
          key={`prijs-${formaat}-${s.slug}`}
          id={`${formaat === 'staand' ? 'Prijs' : 'PrijsYT'}-${s.slug}`}
          component={PrijsSpot}
          durationInFrames={prijsTimeline().duration}
          fps={60}
          {...PRIJS_SIZE[formaat]}
          defaultProps={{vraag: s, formaat}}
        />
      )),
    )}
    {(['vorst', 'hitte'] as const).flatMap((weer) =>
      droog.flatMap((s) =>
        (['staand', 'liggend'] as const).map((formaat) => (
          <Composition
            key={`weer-${weer}-${formaat}-${s.slug}`}
            id={`${formaat === 'staand' ? 'Weer' : 'WeerYT'}-${s.slug}-${weer}`}
            component={WeerSpot}
            durationInFrames={weerTimeline().duration}
            fps={60}
            {...WEER_SIZE[formaat]}
            defaultProps={{droog: s, weer, formaat}}
          />
        )),
      ),
    )}
    {reserveringen.flatMap((s) =>
      (['staand', 'liggend'] as const).map((formaat) => (
        <Composition
          key={`res-${formaat}-${s.slug}`}
          id={`${formaat === 'staand' ? 'Res' : 'ResYT'}-${s.slug}`}
          component={ReserveerSpot}
          durationInFrames={reserveerTimeline().duration}
          fps={60}
          {...RESERVEER_SIZE[formaat]}
          defaultProps={{res: s, formaat}}
        />
      )),
    )}
    {filmavonden.flatMap((s) =>
      (['staand', 'liggend'] as const).map((formaat) => (
        <Composition
          key={`film-${formaat}-${s.slug}`}
          id={`${formaat === 'staand' ? 'Film' : 'FilmYT'}-${s.slug}`}
          component={FilmSpot}
          durationInFrames={filmTimeline().duration}
          fps={60}
          {...FILM_SIZE[formaat]}
          defaultProps={{film: s, formaat}}
        />
      )),
    )}
    {abonnementen.flatMap((s) =>
      (['staand', 'liggend'] as const).map((formaat) => (
        <Composition
          key={`abo-${formaat}-${s.slug}`}
          id={`${formaat === 'staand' ? 'Abo' : 'AboYT'}-${s.slug}`}
          component={AboSpot}
          durationInFrames={aboTimeline().duration}
          fps={60}
          {...ABO_SIZE[formaat]}
          defaultProps={{abo: s, formaat}}
        />
      )),
    )}
    {betalen.flatMap((s) =>
      (['staand', 'liggend'] as const).map((formaat) => (
        <Composition
          key={`betaal-${formaat}-${s.slug}`}
          id={`${formaat === 'staand' ? 'Betaal' : 'BetaalYT'}-${s.slug}`}
          component={BetaalSpot}
          durationInFrames={betaalTimeline().duration}
          fps={60}
          {...BETAAL_SIZE[formaat]}
          defaultProps={{betaal: s, formaat}}
        />
      )),
    )}
    {(['staand', 'liggend'] as const).flatMap((formaat) => {
      const yt = formaat === 'staand' ? '' : 'YT';
      return [
        <Composition key={`cruq-klapper-${formaat}`} id={`Cruq${yt}-prijsklapper`} component={CruqSpot} durationInFrames={cruqTimeline().duration} fps={60} {...CRUQ_SIZE[formaat]} defaultProps={{variant: 'klapper' as const, formaat}} />,
        <Composition key={`cruq-klok-${formaat}`} id={`Cruq${yt}-de-klok-tikt-door`} component={CruqSpot} durationInFrames={cruqTimeline().duration} fps={60} {...CRUQ_SIZE[formaat]} defaultProps={{variant: 'klok' as const, formaat}} />,
        <Composition key={`cruq-quiz-${formaat}`} id={`Cruq${yt}-raad-de-prijs`} component={PrijsSpot} durationInFrames={prijsTimeline().duration} fps={60} {...PRIJS_SIZE[formaat]} defaultProps={{vraag: CRUQ_QUIZ, formaat}} />,
        <Composition key={`cruq-res-${formaat}`} id={`Cruq${yt}-reserveren-in-3-tikken`} component={ReserveerSpot} durationInFrames={reserveerTimeline().duration} fps={60} {...RESERVEER_SIZE[formaat]} defaultProps={{res: CRUQ_RES, formaat}} />,
      ];
    })}
    <Composition id="Light-1-lichten-aan" component={LichtenAan} durationInFrames={LICHTEN_DUUR} fps={60} {...LIGHT_SIZE} />
    <Composition id="Light-2-een-lichtlijn" component={LichtLijn} durationInFrames={LIJN_DUUR} fps={60} {...LIGHT_SIZE} />
    <Composition id="Light-3-kies-je-rondje" component={KiesRondje} durationInFrames={RONDJE_DUUR} fps={60} {...LIGHT_SIZE} />
    {LIGHT_NIGHTS.map((n) => (
      <Composition key={n.slug} id={`Light-4-light-night-${n.slug}`} component={LightNightSpot} durationInFrames={NACHT_DUUR} fps={60} {...LIGHT_SIZE} defaultProps={{nacht: n}} />
    ))}
    <Composition id="Light-5-reserveren-3-tikken" component={DrieTikken} durationInFrames={TIKKEN_DUUR} fps={60} {...LIGHT_SIZE} />
    <Composition id="Light-6-dagje-artis-avondje-licht" component={ArtisLicht} durationInFrames={ARTIS_DUUR} fps={60} {...LIGHT_SIZE} />
  </>
);
