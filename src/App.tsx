import React, { useEffect, useState } from 'react';
import {
  Coins,
  Droplets,
  FastForward,
  Globe,
  Handshake,
  Newspaper,
  Pause,
  Play,
  RotateCcw,
  Scale,
  Users,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { sound } from './audio';
import { DilemmaModal } from './components/DilemmaModal';
import { DispatchPanel } from './components/DispatchPanel';
import { FrequencyGauge } from './components/FrequencyGauge';
import { NationalEventRadar } from './components/NationalEventRadar';
import { ProjectsAndQueuePanel } from './components/ProjectsAndQueuePanel';
import { ReservesPanel } from './components/ReservesPanel';
import { SwedenMap } from './components/SwedenMap';
import { CHAPTERS, NATIONAL_EVENTS } from './data/gameData';
import {
  appendNews,
  createInitialGameState,
  formatSimClock,
  getChapterForTick,
  recomputeInstantGridMetrics,
  solveEquilibriumFrequency,
  stepSimulation,
} from './engine/simulation';
import {
  DilemmaChoice,
  GameState,
  Language,
  NationalEventId,
  NeighborTSOId,
  ReactorId,
  SimSpeed,
  ZoneId,
} from './types';

export const App: React.FC = () => {
  const [lang, setLang] = useState<Language>('en');
  const [muted, setMuted] = useState<boolean>(false);
  const [selectedZone, setSelectedZone] = useState<ZoneId>('SE3');
  const [state, setState] = useState<GameState>(() => createInitialGameState());

  // Calmer, much more readable simulation loop:
  // 0.5x = 4200ms, 1x = 2500ms, 2x = 1250ms
  useEffect(() => {
    if (
      state.speed === 0 ||
      state.activeDilemma ||
      (state.outcome !== 'playing' && state.outcome !== 'endless')
    ) {
      return;
    }
    const intervalMs = state.speed === 0.5 ? 4200 : state.speed === 2 ? 1250 : 2500;
    const id = window.setInterval(() => {
      setState((prev) => {
        const next = stepSimulation(prev);
        if (next.frequencyDangerTicks > prev.frequencyDangerTicks) {
          sound.alarm();
        }
        return next;
      });
    }, intervalMs);

    return () => window.clearInterval(id);
  }, [state.speed, state.activeDilemma, state.outcome]);

  const chapter = getChapterForTick(state.tick);
  const campaignPct = Math.min(
    100,
    Math.round((state.tick / CHAPTERS[CHAPTERS.length - 1].endTick) * 100)
  );

  const toggleMute = () => {
    sound.muted = !muted;
    setMuted(!muted);
  };

  // Helper that updates instant metrics AND gently nudges frequency right away when operator pulls a lever
  const applyOperatorChange = (updater: (prev: GameState) => GameState) => {
    setState((prev) => {
      const mid = recomputeInstantGridMetrics(updater(prev));
      const eq = solveEquilibriumFrequency(
        mid.uncompensatedImbalanceMW + mid.reserves.afrrActiveMW,
        mid.reserves,
        mid.inertiaScore
      );
      // Immediate partial frequency response so controls feel tactile even between slow ticks!
      const instantFreq = Number((mid.frequencyHz + (eq - mid.frequencyHz) * 0.35).toFixed(3));
      return recomputeInstantGridMetrics({ ...mid, frequencyHz: instantFreq });
    });
  };

  const handleHydroNorth = (val: number) => {
    applyOperatorChange((prev) => ({ ...prev, hydroThrottleNorth: val }));
  };

  const handleHydroSouth = (val: number) => {
    applyOperatorChange((prev) => ({ ...prev, hydroThrottleSouth: val }));
  };

  const handleWindCurtail = (val: number) => {
    applyOperatorChange((prev) => ({ ...prev, windCurtailmentPct: val }));
  };

  const handleToggleAfrr = () => {
    sound.click(680);
    applyOperatorChange((prev) => ({
      ...prev,
      reserves: {
        ...prev.reserves,
        afrrEnabled: !prev.reserves.afrrEnabled,
        afrrActiveMW: !prev.reserves.afrrEnabled ? prev.reserves.afrrActiveMW : 0,
      },
    }));
  };

  const handleAdjustMfrr = (zone: ZoneId, deltaMW: number) => {
    sound.click(deltaMW > 0 ? 780 : 540);
    applyOperatorChange((prev) => {
      const currentTotal = prev.reserves.mfrrTotalActiveMW;
      let allowedDelta = deltaMW;
      if (currentTotal + deltaMW > prev.reserves.mfrrUpMaxMW) {
        allowedDelta = prev.reserves.mfrrUpMaxMW - currentTotal;
      } else if (currentTotal + deltaMW < -prev.reserves.mfrrDownMaxMW) {
        allowedDelta = -prev.reserves.mfrrDownMaxMW - currentTotal;
      }
      if (allowedDelta === 0) return prev;

      const nextZoneVal = prev.reserves.mfrrByZone[zone] + allowedDelta;
      const news = appendNews(
        prev.news,
        prev.tick,
        'mFRR ENERGI (MARI)',
        {
          en: `Manual mFRR activated in ${zone}: ${allowedDelta > 0 ? `+${allowedDelta}` : allowedDelta} MW (Zone total: ${nextZoneVal >= 0 ? `+${nextZoneVal}` : nextZoneVal} MW).`,
          sv: `Manuellt mFRR-avrop i ${zone}: ${allowedDelta > 0 ? `+${allowedDelta}` : allowedDelta} MW (Totalt i zon: ${nextZoneVal >= 0 ? `+${nextZoneVal}` : nextZoneVal} MW).`,
        },
        'info'
      );
      return {
        ...prev,
        news,
        reserves: {
          ...prev.reserves,
          mfrrByZone: {
            ...prev.reserves.mfrrByZone,
            [zone]: nextZoneVal,
          },
        },
      };
    });
  };

  const handleResetMfrr = () => {
    sound.click(520);
    applyOperatorChange((prev) => ({
      ...prev,
      reserves: {
        ...prev.reserves,
        mfrrByZone: { SE1: 0, SE2: 0, SE3: 0, SE4: 0 },
      },
    }));
  };

  const handleTogglePicassoPool = () => {
    sound.click(760);
    applyOperatorChange((prev) => {
      const nextP = !prev.nordicPicassoPool;
      const news = appendNews(
        prev.news,
        prev.tick,
        'NBM / PICASSO',
        {
          en: nextP
            ? 'Joined Nordic NBM / PICASSO balancing pool with Statnett, Fingrid & Energinet (aFRR expanded to +240/-290 MW)!'
            : 'Switched back to standalone Swedish aFRR limits (+97/-124 MW).',
          sv: nextP
            ? 'Anslöt till nordisk NBM / PICASSO-samkörning med Statnett, Fingrid & Energinet (aFRR höjd till +240/-290 MW)!'
            : 'Återgick till enskild svensk aFRR-ram (+97/-124 MW).',
        },
        nextP ? 'good' : 'info'
      );
      return { ...prev, nordicPicassoPool: nextP, news };
    });
  };

  const handleToggleHvdcEpc = () => {
    sound.breaker(true);
    applyOperatorChange((prev) => {
      if (!prev.hvdcEpcActive && prev.tsoGoodwill <= 12) return prev;
      const nextEpc = !prev.hvdcEpcActive;
      const news = appendNews(
        prev.news,
        prev.tick,
        'HVDC NÖDEFFEKT (EPC)',
        {
          en: nextEpc
            ? 'EMERGENCY POWER CONTROL (EPC) ACTIVATED WITH NEIGHBOR TSOs: +1,200 MW emergency HVDC support across Fenno-Skan, Konti-Skan, Baltic, SwePol & NordBalt!'
            : 'HVDC Emergency Power Control (EPC) deactivated. Neighboring TSOs thanked.',
          sv: nextEpc
            ? 'HVDC NÖDEFFEKT (EPC) AKTIVERAD MED GRANN-TSO:ER: +1 200 MW akut bistånd på Fenno-Skan, Konti-Skan, Baltic Cable, SwePol & NordBalt!'
            : 'HVDC Nödeffekt avslutad. Grann-TSO:erna återgår till normal marknadsdrift.',
        },
        nextEpc ? 'warn' : 'info'
      );
      return { ...prev, hvdcEpcActive: nextEpc, news };
    });
  };

  const handleSetCountertrade = (nId: NeighborTSOId, mw: number) => {
    sound.click(660);
    applyOperatorChange((prev) => {
      const n = prev.neighbors[nId];
      const news =
        mw !== 0
          ? appendNews(
              prev.news,
              prev.tick,
              `MOTHANDEL · ${n.tsoName.toUpperCase()}`,
              {
                en:
                  mw > 0
                    ? `Bilateral countertrade agreed with ${n.tsoName} (${n.countryCode}): +${mw} MW support into ${n.primaryZone}.`
                    : `Bilateral countertrade agreed with ${n.tsoName} (${n.countryCode}): offloading ${Math.abs(mw)} MW surplus.`,
                sv:
                  mw > 0
                    ? `Mothandel avtalad med ${n.tsoName} (${n.countryCode}): +${mw} MW grannstöd in i ${n.primaryZone}.`
                    : `Mothandel avtalad med ${n.tsoName} (${n.countryCode}): avlastar ${Math.abs(mw)} MW överskott.`,
              },
              'info'
            )
          : prev.news;

      return {
        ...prev,
        news,
        neighbors: {
          ...prev.neighbors,
          [nId]: { ...n, countertradeMW: mw },
        },
      };
    });
  };

  const handleToggleReactor = (id: ReactorId) => {
    sound.breaker(true);
    applyOperatorChange((prev) => {
      const r = prev.reactors[id];
      if (r.faultTicks > 0) return prev;
      const nextOnline = !r.online;
      const news = appendNews(
        prev.news,
        prev.tick,
        'KÄRNKRAFTSDRIFT',
        {
          en: nextOnline
            ? `${r.name} reconnected to SE3 (+${r.capacityMW} MW).`
            : `${r.name} manually disconnected in SE3 (-${r.capacityMW} MW)! Watch FCR-D & mFRR!`,
          sv: nextOnline
            ? `${r.name} faskopplades åter in i SE3 (+${r.capacityMW} MW).`
            : `${r.name} kopplades ur manuellt i SE3 (-${r.capacityMW} MW)! Kolla FCR-D & mFRR!`,
        },
        nextOnline ? 'good' : 'warn'
      );
      return {
        ...prev,
        news,
        reactors: {
          ...prev.reactors,
          [id]: { ...r, online: nextOnline },
        },
      };
    });
  };

  const handleToggleKarlshamn = () => {
    sound.breaker(true);
    applyOperatorChange((prev) => {
      const nextActive = !prev.karlshamnActive;
      const news = appendNews(
        prev.news,
        prev.tick,
        'KARLSHAMNSVERKET',
        {
          en: nextActive
            ? 'OIL BURNERS IGNITED IN BLEKINGE: +660 MW fossil reserve pouring into SE4!'
            : 'Karlshamnsverket placed back in cold standby. Blekinge can breathe again.',
          sv: nextActive
            ? 'OLJEBRÄNNARNA TÄNDA I BLEKINGE: +660 MW tjockoljereserv trycks in i SE4!'
            : 'Karlshamnsverket satt i kallreserv. Rökmolnet över Blekinge lättar.',
        },
        nextActive ? 'warn' : 'info'
      );
      return { ...prev, karlshamnActive: nextActive, news };
    });
  };

  const handleToggleFlowBased = () => {
    sound.click(720);
    applyOperatorChange((prev) => {
      const nextFB = !prev.flowBasedActive;
      const news = appendNews(
        prev.news,
        prev.tick,
        'NORDIC RCC',
        {
          en: nextFB
            ? 'Flow-Based capacity matrix enabled (+15% wire capacity, non-intuitive flows possible).'
            : 'Reverted to classic NTC fixed transfer limits. ACER bureaucrats frown.',
          sv: nextFB
            ? 'Flödesbaserad kapacitetsberäkning aktiverad (+15% nätkapacitet, se upp för baklängesflöden!).'
            : 'Återgick till gammal NTC-modell. EU-byråkraterna rynkar på näsan.',
        },
        'info'
      );
      return {
        ...prev,
        flowBasedActive: nextFB,
        nonIntuitiveTicks: 0,
        news,
      };
    });
  };

  const handleToggleGermanThrottle = () => {
    sound.breaker(false);
    applyOperatorChange((prev) => {
      const nextThrot = !prev.germanCableThrottle;
      const news = appendNews(
        prev.news,
        prev.tick,
        'ÖSTERSJÖKABLARNA',
        {
          en: nextThrot
            ? '"UNEXPECTED TECHNICAL MAINTENANCE" declared on southern HVDC exports! Berlin & ACER are furious (use TSO Coop Mothandel/EPC for legal relief)!'
            : 'Southern HVDC export cables restored to normal market capacity.',
          sv: nextThrot
            ? '"OFÖRUTSETT TEKNISKT UNDERHÅLL" på kontinentalkablarna! Berlin & EU rasar (använd Grann-TSO Mothandel/Nödeffekt för laglig hjälp)!'
            : 'Kontinentalkablarna öppnade till full marknadskapacitet igen.',
        },
        nextThrot ? 'warn' : 'info'
      );
      return { ...prev, germanCableThrottle: nextThrot, news };
    });
  };

  const handleToggleKvartspris = () => {
    sound.click(500);
    applyOperatorChange((prev) => {
      const nextK = !prev.kvartsprisShockActive;
      const news = appendNews(
        prev.news,
        prev.tick,
        'ELNÄTSBOLAGEN',
        {
          en: nextK
            ? 'PUNITIVE PEAK TARIFF SURGE: Villa owners panic-unplug EVs and saunas (-14% residential load)!'
            : 'Peak power tariff eased back to normal levels.',
          sv: nextK
            ? 'CHOCKHÖJD EFFEKAVGIFT PÅ KVARTSPRIS: Villaägarna kastar sig ut och stänger av bastun (-14% hushållslast)!'
            : 'Effektavgifterna återställda till normal nivå.',
        },
        nextK ? 'warn' : 'info'
      );
      return { ...prev, kvartsprisShockActive: nextK, news };
    });
  };

  const handlePayElstod = () => {
    sound.cash();
    setState((prev) => {
      if (prev.bottleneckMdr < 10) return prev;
      const news = appendNews(
        prev.news,
        prev.tick,
        'FÖRSÄKRINGSKASSAN',
        {
          en: 'ELSTÖD DISPATCHED: 10 billion SEK paid out to households (recipient list classified for 20 years!). +16% Approval!',
          sv: 'ELSTÖD UTBETALT: 10 flaskhalsmiljarder utdelade (mottagarlistan hemligstämplad i 20 år!). +16% Tålamod!',
        },
        'good'
      );
      return {
        ...prev,
        bottleneckMdr: Number((prev.bottleneckMdr - 10).toFixed(2)),
        publicApproval: Math.min(100, Number((prev.publicApproval + 16).toFixed(1))),
        news,
      };
    });
  };

  const handleWoolCampaign = () => {
    sound.click(610);
    applyOperatorChange((prev) => {
      if (prev.spinCooldownTicks > 0) return prev;
      const memeBackfire = Math.random() < 0.45;
      const deltaApproval = memeBackfire ? -3 : 4;
      const news = appendNews(
        prev.news,
        prev.tick,
        memeBackfire ? 'X / MEME-STORM' : 'PRESSKONFERENS',
        memeBackfire
          ? {
              en: 'MEME BACKFIRE: Citizens put on wool long-johns (-7% load), but roast the Minister with 10,000 snowy vacuum-cleaner memes (-3% Approval)!',
              sv: 'MEME-BAKLÄXA: Svenskarna tar på ullunderställen (-7% last), men hånar regeringen med 10 000 bilder på dammsugaren i snön (-3% Tålamod)!',
            }
          : {
              en: 'PATRIOTIC SHOWERING: Swedes wear double merino long-johns and vacuum at 03:15 AM (-7% load, +4% Approval)!',
              sv: 'FOLKLIG UPPSLUTNING: Hela landet drar på ullunderställ och dammsuger kl 03:15 på natten (-7% hushållslast, +4% Tålamod)!',
            },
        memeBackfire ? 'warn' : 'good'
      );
      return {
        ...prev,
        woolSavingsTicks: 12,
        spinCooldownTicks: 10,
        publicApproval: Math.max(0, Math.min(100, Number((prev.publicApproval + deltaApproval).toFixed(1)))),
        news,
      };
    });
  };

  const handlePoliticalBlame = () => {
    sound.click(700);
    setState((prev) => {
      if (prev.spinCooldownTicks > 0) return prev;
      const excuses = [
        {
          en: 'PRIME-TIME SPIN: Minister blames "Putin Prices", "German Dunkelflaute", and "Barsebäck 2005" in one single breath (+5% Approval, 0 MW added).',
          sv: 'TV-SPIN I TOPPKLASS: Ministern skyller på "Putinpriser", "tysk Dunkelflaute" och "Barsebäck 2005" i ett enda andetag (+5% Tålamod, 0 MW ny el).',
        },
        {
          en: 'OPPOSITION COUNTER-SPIN: Party leaders blame "The Red-Green Mess" vs "Market Failure" while standing next to a falukorv (+5% Approval).',
          sv: 'DEBATTKLASSIKER: Partiledarna viftar med en falukorv i SVT Agenda och skyller på förra mandatperioden (+5% Tålamod).',
        },
      ];
      const pick = excuses[Math.floor(Math.random() * excuses.length)];
      const news = appendNews(prev.news, prev.tick, 'SVT AGENDA', pick, 'info');
      return {
        ...prev,
        spinCooldownTicks: 11,
        publicApproval: Math.min(100, Number((prev.publicApproval + 5).toFixed(1))),
        news,
      };
    });
  };

  const handleCoffeeMoneyElstod = () => {
    sound.cash();
    setState((prev) => {
      if (prev.spinCooldownTicks > 0 || prev.bottleneckMdr < 1.5) return prev;
      const news = appendNews(
        prev.news,
        prev.tick,
        'FÖRSÄKRINGSKASSAN',
        {
          en: 'MICRO-ELSTÖD PAID OUT: Citizens receive 14.50 SEK after Försäkringskassan found the wallet with a magnifying glass — "It\'s hardly coffee money!" (+4% Approval)',
          sv: 'MIKRO-ELSTÖD UTBETALT: Hushållen får 14,50 kr på kontot efter att Försäkringskassan hittat plånboken med lupp — "Inte direkt kaffepengar!" (+4% Tålamod)',
        },
        'good'
      );
      return {
        ...prev,
        bottleneckMdr: Number((prev.bottleneckMdr - 1.5).toFixed(2)),
        publicApproval: Math.min(100, Number((prev.publicApproval + 4).toFixed(1))),
        spinCooldownTicks: 9,
        news,
      };
    });
  };

  const handleToggleBrownout = (zId: ZoneId) => {
    sound.breaker(true);
    applyOperatorChange((prev) => {
      const nextB = !prev.zones[zId].brownout;
      const news = appendNews(
        prev.news,
        prev.tick,
        'MFK NÖDFRÅNKOPPLING',
        {
          en: nextB
            ? `ROLLING BLACKOUT (MFK) ACTIVATED IN ${zId}! 34% of households disconnected to save 50.00 Hz!`
            : `Power restored to disconnected suburbs in ${zId}.`,
          sv: nextB
            ? `MANUELL FÖRBRUKNINGSFRÅNKOPPLING (MFK) I ${zId}! 34% av området släckt för att rädda 50,00 Hz!`
            : `Strömmen återkopplad till hushållen i ${zId}.`,
        },
        nextB ? 'crisis' : 'good'
      );
      return {
        ...prev,
        news,
        zones: {
          ...prev.zones,
          [zId]: { ...prev.zones[zId], brownout: nextB },
        },
      };
    });
  };

  const handleStartProject = (projId: string) => {
    sound.cash();
    setState((prev) => {
      const target = prev.projects.find((p) => p.id === projId);
      if (!target || target.status !== 'available' || prev.bottleneckMdr < target.costMdr) {
        return prev;
      }
      const news = appendNews(
        prev.news,
        prev.tick,
        'UPPHANDLING KLAR',
        {
          en: `Construction started: ${target.title.en} (-${target.costMdr} Mdr SEK).`,
          sv: `Byggstart beslutad: ${target.title.sv} (-${target.costMdr} Mdr kr).`,
        },
        'info'
      );
      return {
        ...prev,
        bottleneckMdr: Number((prev.bottleneckMdr - target.costMdr).toFixed(2)),
        projects: prev.projects.map((p) =>
          p.id === projId ? { ...p, status: 'building', progressTicks: 0 } : p
        ),
        news,
      };
    });
  };

  const handleAcceptApplicant = (appId: string) => {
    sound.cash();
    applyOperatorChange((prev) => {
      const app = prev.applicants.find((a) => a.id === appId);
      if (!app || prev.moratoriumTicks > 0) return prev;
      const z = prev.zones[app.zone];
      const news = appendNews(
        prev.news,
        prev.tick,
        'NY STORFÖRBRUKARE',
        {
          en: `CONNECTED IN ${app.zone}: ${app.name} (+${app.demandMW} MW permanent load, +${app.feeMdr} Mdr fee).`,
          sv: `INKOPPLAD I ${app.zone}: ${app.name} (+${app.demandMW} MW ny förbrukning, +${app.feeMdr} Mdr i avgift).`,
        },
        'warn'
      );
      return {
        ...prev,
        bottleneckMdr: Number((prev.bottleneckMdr + app.feeMdr).toFixed(2)),
        publicApproval: Math.max(0, Math.min(100, prev.publicApproval + app.approvalAccept)),
        applicants: prev.applicants.filter((a) => a.id !== appId),
        zones: {
          ...prev.zones,
          [app.zone]: {
            ...z,
            addedIndustrialMW: z.addedIndustrialMW + app.demandMW,
          },
        },
        news,
      };
    });
  };

  const handleRejectApplicant = (appId: string) => {
    sound.vetoStamp();
    setState((prev) => {
      const app = prev.applicants.find((a) => a.id === appId);
      if (!app) return prev;
      const news = appendNews(
        prev.news,
        prev.tick,
        'AVSLAG I SUNDBYBERG',
        {
          en: `Connection denied to ${app.name} (${app.demandMW} MW in ${app.zone}) — "Come back in 2036!"`,
          sv: `Anslutning nekad för ${app.name} (${app.demandMW} MW i ${app.zone}) — "Återkom år 2036!"`,
        },
        'info'
      );
      return {
        ...prev,
        publicApproval: Math.max(0, Math.min(100, prev.publicApproval + app.approvalReject)),
        applicants: prev.applicants.filter((a) => a.id !== appId),
        news,
      };
    });
  };

  const handleTriggerMoratorium = () => {
    sound.vetoStamp();
    setState((prev) => {
      if (prev.moratoriumTicks > 0) return prev;
      const news = appendNews(
        prev.news,
        prev.tick,
        'ANSLUTNINGSSTOPP',
        {
          en: 'SVK freezes large datacenter & industrial grid connections for 35 ticks ("Breathing pause").',
          sv: 'SVK inför tillfälligt anslutningsstopp i 35 tick — andningspaus för stamnätet!',
        },
        'good'
      );
      return {
        ...prev,
        moratoriumTicks: 35,
        publicApproval: Math.min(100, prev.publicApproval + 4),
        news,
      };
    });
  };

  const handleDilemmaChoice = (choice: DilemmaChoice) => {
    sound.click(800);
    applyOperatorChange((prev) => {
      const patch = choice.effect(prev);
      const { logHeadline, ...restPatch } = patch;
      let nextNews = prev.news;
      if (logHeadline) {
        nextNews = appendNews(
          prev.news,
          prev.tick,
          logHeadline.outlet,
          logHeadline.text,
          logHeadline.severity
        );
      }
      return {
        ...prev,
        ...restPatch,
        activeDilemma: null,
        news: nextNews,
      };
    });
  };

  const handleRestart = () => {
    sound.click(660);
    setState(createInitialGameState());
  };

  const handleContinueEndless = () => {
    sound.click(880);
    setState((prev) => ({
      ...prev,
      outcome: 'endless',
      endlessMode: true,
    }));
  };

  const handleTriggerCustomEvent = (evId: NationalEventId) => {
    sound.click(760);
    applyOperatorChange((prev) => {
      const def = NATIONAL_EVENTS[evId];
      const news = appendNews(
        prev.news,
        prev.tick,
        'SVT / SMHI BEREDSKAP',
        {
          en: `${def.emoji} LIVE EVENT TRIGGERED: ${def.title.en} — ${def.tagline.en}`,
          sv: `${def.emoji} FOLKRÖRELSE / VÄDER AKTIVERAT: ${def.title.sv} — ${def.tagline.sv}`,
        },
        def.category === 'christmas' || def.category === 'extreme_weather' ? 'crisis' : 'warn'
      );
      return {
        ...prev,
        activeNationalEvent: { id: evId, ticksLeft: 8 },
        news,
      };
    });
  };

  const setSimSpeed = (sp: SimSpeed) => {
    sound.click(640);
    setState((p) => ({ ...p, speed: sp }));
  };

  return (
    <div className="min-h-screen scada-grid-bg flex flex-col">
      {/* TOP CONTROL ROOM COMMAND HEADER */}
      <header className="border-b border-slate-800 bg-slate-950/95 backdrop-blur sticky top-0 z-30">
        <div className="max-w-[1560px] mx-auto px-3 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-3">
          {/* Brand Title */}
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-400/15 border border-amber-400/60 flex items-center justify-center text-amber-300 shadow-[0_0_15px_rgba(251,191,36,0.2)]">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-extrabold tracking-tight text-sm sm:text-base text-white">
                  KONTROLLRUM SVERIGE: <span className="text-amber-300 font-mono">50,00 Hz</span>
                </h1>
                <span className="hidden md:inline-block text-[10px] font-mono px-2 py-0.5 rounded bg-sky-950 border border-sky-700/60 text-sky-300">
                  SUNDBYBERG SCADA v2026.2
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                {chapter.monthLabel[lang]} ·{' '}
                <span className="text-slate-200 font-medium">{chapter.title[lang]}</span>
              </p>
            </div>
          </div>

          {/* Simulation Clock, Slower Speed Controls (Pause / 0.5x / 1x / 2x), Audio & Language Switch */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1 text-xs font-mono flex items-center gap-2">
              <span className="text-sky-300 font-bold">{formatSimClock(state.tick)}</span>
              {!state.endlessMode ? (
                <span className="text-[10px] text-slate-400">
                  ({lang === 'sv' ? 'Vinter:' : 'Winter:'} {campaignPct}%)
                </span>
              ) : (
                <span className="text-[10px] text-emerald-400 font-bold">∞ ENDLESS</span>
              )}
            </div>

            {/* Calmer Speed Buttons: Pause / 0.5x / 1x / 2x */}
            <div className="flex items-center bg-slate-900 border border-slate-800 rounded-lg p-0.5">
              <button
                type="button"
                onClick={() => setSimSpeed(0)}
                className={`px-2 py-1 rounded text-xs font-mono flex items-center gap-1 cursor-pointer ${
                  state.speed === 0
                    ? 'bg-amber-500 text-slate-950 font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
                title="Pause"
              >
                <Pause className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setSimSpeed(0.5)}
                className={`px-2 py-1 rounded text-xs font-mono cursor-pointer ${
                  state.speed === 0.5
                    ? 'bg-teal-400 text-slate-950 font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
                title="0.5x Calm Speed (4.2s/tick)"
              >
                0.5x
              </button>
              <button
                type="button"
                onClick={() => setSimSpeed(1)}
                className={`px-2 py-1 rounded text-xs font-mono flex items-center gap-1 cursor-pointer ${
                  state.speed === 1
                    ? 'bg-sky-400 text-slate-950 font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
                title="1x Normal Operator Speed (2.5s/tick)"
              >
                <Play className="w-3 h-3" /> 1x
              </button>
              <button
                type="button"
                onClick={() => setSimSpeed(2)}
                className={`px-2 py-1 rounded text-xs font-mono flex items-center gap-1 cursor-pointer ${
                  state.speed === 2
                    ? 'bg-emerald-400 text-slate-950 font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
                title="2x Fast Speed (1.25s/tick)"
              >
                <FastForward className="w-3 h-3" /> 2x
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                sound.click(740);
                setLang((l) => (l === 'en' ? 'sv' : 'en'));
              }}
              className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-sky-400 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-sky-400" />
              <span>{lang === 'en' ? '🇬🇧 EN → 🇸🇪 SV' : '🇸🇪 SV → 🇬🇧 EN'}</span>
            </button>

            <button
              type="button"
              onClick={toggleMute}
              className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-600 text-slate-300 cursor-pointer"
            >
              {muted ? (
                <VolumeX className="w-4 h-4 text-rose-400" />
              ) : (
                <Volume2 className="w-4 h-4 text-emerald-400" />
              )}
            </button>

            <button
              type="button"
              onClick={handleRestart}
              className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-rose-500/60 text-slate-300 cursor-pointer"
              title={lang === 'sv' ? 'Starta om skiftet' : 'Reset Shift'}
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* MAIN CONTENT CONTAINER */}
      <main className="max-w-[1560px] w-full mx-auto px-3 sm:px-5 py-3.5 flex-1 flex flex-col gap-3.5">
        {/* TOP KPI STRIP: Bottleneck Billions, Public Approval, Neighbor TSO Goodwill, EU/ACER Fury, Hydro Reservoirs */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-2.5">
          {/* 1. Flaskhalskassan */}
          <div className="scada-panel rounded-xl p-3">
            <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold flex items-center gap-1">
              <Coins className="w-3.5 h-3.5 text-amber-400" />
              {lang === 'sv' ? 'Flaskhalskassa (SVK)' : 'Bottleneck Vault'}
            </div>
            <div className="font-mono text-lg font-extrabold text-amber-300 mt-0.5">
              {state.bottleneckMdr.toFixed(1)} <span className="text-xs font-normal">Mdr kr</span>
            </div>
            <div className="text-[10px] font-mono text-emerald-400">
              +{state.bottleneckRatePerTick.toFixed(2)} Mdr/tick
            </div>
          </div>

          {/* 2. Folkets Tålamod */}
          <div className="scada-panel rounded-xl p-3">
            <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
              <span className="flex items-center gap-1">
                <Users className="w-3.5 h-3.5 text-emerald-400" />
                {lang === 'sv' ? 'Folkets Tålamod' : 'Public Approval'}
              </span>
              <span
                className={`font-mono text-sm font-bold ${
                  state.publicApproval < 25 ? 'text-rose-400 animate-pulse' : 'text-emerald-300'
                }`}
              >
                {state.publicApproval.toFixed(0)}%
              </span>
            </div>
            <div className="h-2 bg-slate-800 rounded-full overflow-hidden mt-2">
              <div
                className={`h-full transition-all duration-300 ${
                  state.publicApproval < 25
                    ? 'bg-rose-500'
                    : state.publicApproval < 50
                      ? 'bg-amber-400'
                      : 'bg-emerald-400'
                }`}
                style={{ width: `${state.publicApproval}%` }}
              />
            </div>
            <div className="text-[10px] text-slate-400 mt-1">
              {lang === 'sv' ? '0% = Sparkad i TV!' : '0% = Fired on live TV!'}
            </div>
          </div>

          {/* 3. Grann-TSO Goodwill */}
          <div className="scada-panel rounded-xl p-3">
            <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
              <span className="flex items-center gap-1">
                <Handshake className="w-3.5 h-3.5 text-indigo-400" />
                {lang === 'sv' ? 'Grann-TSO Goodwill' : 'Neighbor TSO Trust'}
              </span>
              <span className="font-mono text-sm font-bold text-indigo-300">
                {state.tsoGoodwill.toFixed(0)}%
              </span>
            </div>
            <div className="h-2 bg-slate-800 rounded-full overflow-hidden mt-2">
              <div
                className="h-full bg-indigo-400 transition-all duration-300"
                style={{ width: `${state.tsoGoodwill}%` }}
              />
            </div>
            <div className="text-[10px] text-slate-400 mt-1">
              {lang === 'sv' ? 'Krävs för Mothandel & Nödeffekt' : 'Powers Mothandel & HVDC EPC'}
            </div>
          </div>

          {/* 4. EU / ACER Vrede */}
          <div className="scada-panel rounded-xl p-3">
            <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
              <span className="flex items-center gap-1">
                <Scale className="w-3.5 h-3.5 text-sky-400" />
                {lang === 'sv' ? 'EU / ACER-Vrede' : 'EU / ACER Fury'}
              </span>
              <span
                className={`font-mono text-sm font-bold ${
                  state.euFury > 75 ? 'text-rose-400 animate-pulse' : 'text-sky-300'
                }`}
              >
                {state.euFury.toFixed(0)}%
              </span>
            </div>
            <div className="h-2 bg-slate-800 rounded-full overflow-hidden mt-2">
              <div
                className={`h-full transition-all duration-300 ${
                  state.euFury > 75 ? 'bg-rose-500' : state.euFury > 45 ? 'bg-amber-400' : 'bg-sky-400'
                }`}
                style={{ width: `${state.euFury}%` }}
              />
            </div>
            <div className="text-[10px] text-slate-400 mt-1">
              {lang === 'sv' ? '100% = EU-tvångsförvaltning!' : '100% = Brussels takeover!'}
            </div>
          </div>

          {/* 5. Vattenmagasin */}
          <div className="col-span-2 lg:col-span-1 scada-panel rounded-xl p-3">
            <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
              <span className="flex items-center gap-1">
                <Droplets className="w-3.5 h-3.5 text-cyan-400" />
                {lang === 'sv' ? 'Vattenmagasin' : 'Hydro Reservoirs'}
              </span>
              <span
                className={`font-mono text-sm font-bold ${
                  state.hydroReservoirPct < 18 ? 'text-rose-400 animate-pulse' : 'text-cyan-300'
                }`}
              >
                {state.hydroReservoirPct.toFixed(1)}%
              </span>
            </div>
            <div className="h-2 bg-slate-800 rounded-full overflow-hidden mt-2">
              <div
                className={`h-full transition-all duration-300 ${
                  state.hydroReservoirPct < 18 ? 'bg-rose-500' : 'bg-cyan-400'
                }`}
                style={{ width: `${state.hydroReservoirPct}%` }}
              />
            </div>
            <div className="text-[10px] text-slate-400 mt-1">
              {lang === 'sv' ? 'Spara vatten till januari!' : 'Save water for Dunkelflaute!'}
            </div>
          </div>
        </div>

        {/* SACRED 50.00 Hz FREQUENCY TELEMETRY + NATIONAL PRODUCTION/CONSUMPTION SUM + CULPRIT ZONE */}
        <FrequencyGauge
          frequencyHz={state.frequencyHz}
          freqHistory={state.freqHistory}
          dangerTicks={state.frequencyDangerTicks}
          totalGenMW={state.totalGenMW}
          totalDemandMW={state.totalDemandMW}
          netCrossBorderMW={state.netCrossBorderMW}
          reserves={state.reserves}
          netSystemImbalanceMW={state.netSystemImbalanceMW}
          inertiaScore={state.inertiaScore}
          culprit={state.culprit}
          zones={state.zones}
          onSelectZone={setSelectedZone}
          lang={lang}
        />

        {/* LIVE NATIONAL EVENT, CHRISTMAS, SPORTLOV, MELLO, SOCCER & SEVERE WEATHER RADAR */}
        <NationalEventRadar
          activeEvent={state.activeNationalEvent}
          upcomingEvent={state.upcomingNationalEvent}
          arneWeiseAiBuilt={
            state.projects.find((p) => p.id === 'arne-weise-tv-ai')?.status === 'completed'
          }
          onTriggerCustomEvent={handleTriggerCustomEvent}
          lang={lang}
        />

        {/* MAIN 3-COLUMN CONTROL ROOM WORKSPACE */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-start">
          {/* LEFT (4 cols): SVK 2026 Reserves (FCR-N, FCR-D, aFRR, mFRR) + Dispatch Sliders & Tricks */}
          <div className="lg:col-span-4 space-y-3">
            <ReservesPanel
              reserves={state.reserves}
              nordicPicassoPool={state.nordicPicassoPool}
              culpritZone={state.culprit.culpritZone}
              selectedZone={selectedZone}
              onSelectZone={setSelectedZone}
              onToggleAfrr={handleToggleAfrr}
              onAdjustMfrr={handleAdjustMfrr}
              onResetMfrr={handleResetMfrr}
              lang={lang}
            />

            <DispatchPanel
              state={state}
              lang={lang}
              onHydroNorth={handleHydroNorth}
              onHydroSouth={handleHydroSouth}
              onWindCurtail={handleWindCurtail}
              onToggleReactor={handleToggleReactor}
              onToggleKarlshamn={handleToggleKarlshamn}
              onToggleFlowBased={handleToggleFlowBased}
              onToggleGermanThrottle={handleToggleGermanThrottle}
              onToggleKvartspris={handleToggleKvartspris}
              onPayElstod={handlePayElstod}
              onWoolCampaign={handleWoolCampaign}
              onPoliticalBlame={handlePoliticalBlame}
              onCoffeeMoneyElstod={handleCoffeeMoneyElstod}
            />
          </div>

          {/* CENTER (5 cols): Interactive Sweden SE1–SE4 Grid Map + 6 External Neighbor TSOs + Culprit Alerts */}
          <div className="lg:col-span-5 h-full">
            <SwedenMap
              zones={state.zones}
              corridors={state.corridors}
              neighbors={state.neighbors}
              mfrrByZone={state.reserves.mfrrByZone}
              culprit={state.culprit}
              reactors={state.reactors}
              weatherId={state.weatherId}
              karlshamnActive={state.karlshamnActive}
              selectedZone={selectedZone}
              onSelectZone={setSelectedZone}
              onToggleBrownout={handleToggleBrownout}
              lang={lang}
            />
          </div>

          {/* RIGHT (3 cols): Cooperating Neighbor TSOs (Mothandel, PICASSO, EPC), Grid Upgrades, Queue & Manual */}
          <div className="lg:col-span-3 h-full">
            <ProjectsAndQueuePanel
              neighbors={state.neighbors}
              nordicPicassoPool={state.nordicPicassoPool}
              hvdcEpcActive={state.hvdcEpcActive}
              tsoGoodwill={state.tsoGoodwill}
              projects={state.projects}
              applicants={state.applicants}
              bottleneckMdr={state.bottleneckMdr}
              moratoriumTicks={state.moratoriumTicks}
              lang={lang}
              onTogglePicassoPool={handleTogglePicassoPool}
              onToggleHvdcEpc={handleToggleHvdcEpc}
              onSetCountertrade={handleSetCountertrade}
              onStartProject={handleStartProject}
              onAcceptApplicant={handleAcceptApplicant}
              onRejectApplicant={handleRejectApplicant}
              onTriggerMoratorium={handleTriggerMoratorium}
            />
          </div>
        </div>

        {/* BOTTOM LIVE SATIRICAL NEWS WIRE */}
        <section className="scada-panel rounded-xl p-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-300 mb-2">
            <Newspaper className="w-4 h-4" />
            <span>
              {lang === 'sv'
                ? 'KVÄLLSPRESSEN & DRIFTLOGG FRÅN KONTROLLRUMMET'
                : 'SWEDISH TABLOID WIRE & CONTROL ROOM LOG'}
            </span>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2 max-h-40 overflow-y-auto pr-1">
            {state.news.slice(0, 6).map((item) => {
              const badgeStyle =
                item.severity === 'crisis'
                  ? 'bg-rose-500/20 text-rose-300 border-rose-500/50'
                  : item.severity === 'warn'
                    ? 'bg-amber-500/20 text-amber-300 border-amber-500/50'
                    : item.severity === 'good'
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50'
                      : 'bg-sky-500/20 text-sky-300 border-sky-500/50';
              return (
                <div
                  key={item.id}
                  className="bg-slate-900/85 border border-slate-800 rounded-lg p-2 text-xs flex flex-col justify-between"
                >
                  <div className="flex items-center justify-between gap-1 mb-1">
                    <span
                      className={`text-[9.5px] font-mono font-bold px-1.5 py-0.5 rounded border ${badgeStyle}`}
                    >
                      {item.outlet}
                    </span>
                    <span className="text-[10px] font-mono text-slate-500">{item.timeLabel}</span>
                  </div>
                  <p className="text-[11px] text-slate-200 leading-snug">{item.headline[lang]}</p>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* MODALS: CRISIS DILEMMAS & WIN/LOSS DEBRIEF */}
      <DilemmaModal
        dilemma={state.activeDilemma}
        outcome={state.outcome}
        state={state}
        lang={lang}
        onChoose={handleDilemmaChoice}
        onRestart={handleRestart}
        onContinueEndless={handleContinueEndless}
      />
    </div>
  );
};

export default App;
