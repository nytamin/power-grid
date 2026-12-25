import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronUp,
  FastForward,
  Globe,
  HelpCircle,
  Keyboard,
  Newspaper,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import { sound } from './audio';
import { DilemmaModal } from './components/DilemmaModal';
import { DispatchPanel } from './components/DispatchPanel';
import { FrequencyGauge } from './components/FrequencyGauge';
import { ProjectsAndQueuePanel } from './components/ProjectsAndQueuePanel';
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
  const [guideOpen, setGuideOpen] = useState<boolean>(false);
  const [logOpen, setLogOpen] = useState<boolean>(false);
  const [state, setState] = useState<GameState>(() => createInitialGameState());
  const lastPlaySpeedRef = useRef<Exclude<SimSpeed, 0>>(1);

  useEffect(() => {
    if (
      state.speed === 0 ||
      guideOpen ||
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
  }, [state.speed, guideOpen, state.activeDilemma, state.outcome]);

  const chapter = getChapterForTick(state.tick);
  const campaignPct = Math.min(
    100,
    Math.round((state.tick / CHAPTERS[CHAPTERS.length - 1].endTick) * 100)
  );

  const toggleMute = () => {
    sound.muted = !muted;
    setMuted(!muted);
  };

  const applyOperatorChange = (updater: (prev: GameState) => GameState) => {
    setState((prev) => {
      const mid = recomputeInstantGridMetrics(updater(prev));
      const eq = solveEquilibriumFrequency(
        mid.uncompensatedImbalanceMW + mid.reserves.afrrActiveMW,
        mid.reserves,
        mid.inertiaScore
      );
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
            ? '"UNEXPECTED TECHNICAL MAINTENANCE" declared on southern HVDC exports! Berlin & ACER are furious!'
            : 'Southern HVDC export cables restored to normal market capacity.',
          sv: nextThrot
            ? '"OFÖRUTSETT TEKNISKT UNDERHÅLL" på kontinentalkablarna! Berlin & EU rasar!'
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
            ? 'CHOCKHÖJD EFFEKTAVGIFT PÅ KVARTSPRIS: Villaägarna kastar sig ut och stänger av bastun (-14% hushållslast)!'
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
      if (prev.bottleneckMdr < 10 || prev.elstodCooldownTicks > 0) return prev;
      const news = appendNews(
        prev.news,
        prev.tick,
        'FÖRSÄKRINGSKASSAN',
        {
          en: 'ELSTÖD DISPATCHED: 10 billion SEK paid out to households (classified for 20 years!). +16% Approval!',
          sv: 'ELSTÖD UTBETALT: 10 flaskhalsmiljarder utdelade (hemligstämplat i 20 år!). +16% Tålamod!',
        },
        'good'
      );
      return {
        ...prev,
        bottleneckMdr: Number((prev.bottleneckMdr - 10).toFixed(2)),
        publicApproval: Math.min(100, Number((prev.publicApproval + 16).toFixed(1))),
        elstodCooldownTicks: 16,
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
        publicApproval: Math.max(
          0,
          Math.min(100, Number((prev.publicApproval + deltaApproval).toFixed(1)))
        ),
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
          en: 'OPPOSITION COUNTER-SPIN: Party leaders wave a falukorv on SVT Agenda and blame the previous term (+5% Approval).',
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

  const handleHideProject = (projId: string) => {
    sound.click(580);
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => (p.id === projId ? { ...p, hidden: true } : p)),
    }));
  };

  const handleHideAllFinishedProjects = () => {
    sound.click(580);
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) =>
        p.status === 'completed' ||
        p.status === 'twisted' ||
        p.status === 'failed' ||
        p.status === 'vetoed'
          ? { ...p, hidden: true }
          : p
      ),
    }));
  };

  const handleShowAllHiddenProjects = () => {
    sound.click(660);
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => (p.hidden ? { ...p, hidden: false } : p)),
    }));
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
    if (sp !== 0) {
      lastPlaySpeedRef.current = sp;
    }
    setState((p) => ({ ...p, speed: sp }));
  };

  const togglePausePlay = () => {
    sound.click(640);
    setState((p) => {
      if (p.speed === 0) {
        return { ...p, speed: lastPlaySpeedRef.current };
      }
      lastPlaySpeedRef.current = p.speed;
      return { ...p, speed: 0 };
    });
  };

  // Latest handler ref so global keydown listener always sees fresh state & callbacks
  const keyActionRef = useRef<(e: KeyboardEvent) => void>(() => {});
  keyActionRef.current = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const target = e.target as HTMLElement | null;
    const tag = target?.tagName;
    if (tag === 'TEXTAREA' || (tag === 'INPUT' && (target as HTMLInputElement).type === 'text')) {
      return;
    }

    // Close modals/drawers on Escape
    if (e.key === 'Escape') {
      if (guideOpen) {
        e.preventDefault();
        setGuideOpen(false);
        return;
      }
      if (logOpen) {
        e.preventDefault();
        setLogOpen(false);
        return;
      }
    }

    // When a Crisis Dilemma modal is open, 1 / 2 / 3 picks choices!
    if (state.activeDilemma && (state.outcome === 'playing' || state.outcome === 'endless')) {
      if (e.key === '1' || e.key === '2' || e.key === '3') {
        const idx = Number(e.key) - 1;
        const ch = state.activeDilemma.choices[idx];
        if (ch) {
          e.preventDefault();
          handleDilemmaChoice(ch);
        }
        return;
      }
    }

    // SPACE: Toggle Pause / Play (prevent focused button from double-clicking!)
    if (e.code === 'Space') {
      e.preventDefault();
      if (target && tag === 'BUTTON') {
        target.blur();
      }
      togglePausePlay();
      return;
    }

    const k = e.key.toLowerCase();

    if (e.key === '1') {
      e.preventDefault();
      setSimSpeed(0.5);
    } else if (e.key === '2') {
      e.preventDefault();
      setSimSpeed(1);
    } else if (e.key === '3') {
      e.preventDefault();
      setSimSpeed(2);
    } else if (k === 'q') {
      sound.click(600);
      setSelectedZone('SE1');
    } else if (k === 'w') {
      sound.click(600);
      setSelectedZone('SE2');
    } else if (k === 'e') {
      sound.click(600);
      setSelectedZone('SE3');
    } else if (k === 'r') {
      sound.click(600);
      setSelectedZone('SE4');
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (e.shiftKey) {
        handleHydroSouth(Math.min(100, state.hydroThrottleSouth + 4));
      } else {
        handleHydroNorth(Math.min(100, state.hydroThrottleNorth + 4));
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (e.shiftKey) {
        handleHydroSouth(Math.max(5, state.hydroThrottleSouth - 4));
      } else {
        handleHydroNorth(Math.max(5, state.hydroThrottleNorth - 4));
      }
    } else if (e.key === '+' || e.key === '=') {
      e.preventDefault();
      handleAdjustMfrr(state.culprit.culpritZone ?? selectedZone, 150);
    } else if (e.key === '-' || e.key === '_') {
      e.preventDefault();
      handleAdjustMfrr(state.culprit.culpritZone ?? selectedZone, -150);
    } else if (e.key === '0') {
      e.preventDefault();
      handleResetMfrr();
    } else if (k === 'k') {
      e.preventDefault();
      handleToggleKarlshamn();
    } else if (k === 'p') {
      e.preventDefault();
      handleTogglePicassoPool();
    } else if (k === 'm') {
      e.preventDefault();
      toggleMute();
    } else if (k === 'l') {
      e.preventDefault();
      sound.click(740);
      setLang((prev) => (prev === 'en' ? 'sv' : 'en'));
    } else if (k === 'n') {
      e.preventDefault();
      setLogOpen((o) => !o);
    } else if (k === 'h' || e.key === '?') {
      e.preventDefault();
      setGuideOpen((o) => !o);
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => keyActionRef.current(e);
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, []);

  const latestNews = state.news[0];

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden scada-grid-bg flex flex-col">
      {/* 1. COMPACT 16:9 TOP HEADER BAR (~44px) */}
      <header className="border-b border-slate-800 bg-slate-950/95 px-3 py-1.5 shrink-0 z-30">
        <div className="max-w-[1680px] mx-auto flex flex-wrap items-center justify-between gap-2">
          {/* Title & Chapter Pill */}
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-7 h-7 rounded-lg bg-amber-400/15 border border-amber-400/60 flex items-center justify-center text-amber-300 shrink-0">
              <Zap className="w-4 h-4" />
            </div>
            <h1 className="font-extrabold tracking-tight text-xs sm:text-sm text-white whitespace-nowrap">
              KONTROLLRUM SVERIGE: <span className="text-amber-300 font-mono">50,00 Hz</span>
            </h1>
            <span className="hidden md:inline-block text-[11px] text-slate-400 truncate pl-1 border-l border-slate-800">
              <strong className="text-sky-300 font-mono">{chapter.monthLabel[lang]}</strong> ·{' '}
              {chapter.title[lang]}
            </span>
          </div>

          {/* Right Controls: Clock, Speed, Guide, Language, Audio, Reset */}
          <div className="flex items-center gap-1.5 shrink-0">
            <div className="bg-slate-900 border border-slate-800 rounded-lg px-2 py-1 text-[11px] font-mono flex items-center gap-1.5">
              <span className="text-sky-300 font-bold">{formatSimClock(state.tick)}</span>
              {!state.endlessMode ? (
                <span className="text-[10px] text-slate-400">({campaignPct}%)</span>
              ) : (
                <span className="text-[10px] text-emerald-400 font-bold">∞</span>
              )}
            </div>

            <div
              className="flex items-center bg-slate-900 border border-slate-800 rounded-lg p-0.5"
              title={
                lang === 'sv'
                  ? 'Mellanslag = Paus/Spela · 1/2/3 = Hastighet'
                  : 'Space = Pause/Play · 1/2/3 = Speed'
              }
            >
              <button
                type="button"
                onClick={togglePausePlay}
                className={`px-1.5 py-0.5 rounded text-[11px] font-mono flex items-center gap-1 cursor-pointer ${
                  state.speed === 0
                    ? 'bg-amber-500 text-slate-950 font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
                title={lang === 'sv' ? 'Pausa / Fortsätt (Space)' : 'Pause / Resume (Space)'}
              >
                <Pause className="w-3.5 h-3.5" />
                <span className="hidden xl:inline text-[9.5px] opacity-80">[Space]</span>
              </button>
              <button
                type="button"
                onClick={() => setSimSpeed(0.5)}
                className={`px-1.5 py-0.5 rounded text-[11px] font-mono cursor-pointer ${
                  state.speed === 0.5
                    ? 'bg-teal-400 text-slate-950 font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                0.5x
              </button>
              <button
                type="button"
                onClick={() => setSimSpeed(1)}
                className={`px-1.5 py-0.5 rounded text-[11px] font-mono flex items-center gap-0.5 cursor-pointer ${
                  state.speed === 1
                    ? 'bg-sky-400 text-slate-950 font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Play className="w-3 h-3" /> 1x
              </button>
              <button
                type="button"
                onClick={() => setSimSpeed(2)}
                className={`px-1.5 py-0.5 rounded text-[11px] font-mono flex items-center gap-0.5 cursor-pointer ${
                  state.speed === 2
                    ? 'bg-emerald-400 text-slate-950 font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <FastForward className="w-3 h-3" /> 2x
              </button>
            </div>

            <button
              type="button"
              onClick={() => setGuideOpen(true)}
              className="px-2 py-1 rounded-lg bg-slate-900 border border-slate-700 hover:border-emerald-400 text-[11px] font-bold text-emerald-300 flex items-center gap-1 cursor-pointer"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">{lang === 'sv' ? 'Manual' : 'How to Play'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                sound.click(740);
                setLang((l) => (l === 'en' ? 'sv' : 'en'));
              }}
              className="px-2 py-1 rounded-lg bg-slate-900 border border-slate-700 hover:border-sky-400 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
            >
              <Globe className="w-3.5 h-3.5 text-sky-400" />
              <span>{lang === 'en' ? 'EN · SV' : 'SV · EN'}</span>
            </button>

            <button
              type="button"
              onClick={toggleMute}
              className="p-1 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-600 text-slate-300 cursor-pointer"
            >
              {muted ? (
                <VolumeX className="w-3.5 h-3.5 text-rose-400" />
              ) : (
                <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
              )}
            </button>

            <button
              type="button"
              onClick={handleRestart}
              className="p-1 rounded-lg bg-slate-900 border border-slate-800 hover:border-rose-500/60 text-slate-300 cursor-pointer"
              title={lang === 'sv' ? 'Starta om' : 'Reset'}
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* 2. MAIN 16:9 WORKSPACE (Fills remaining height with zero page scroll on lg+) */}
      <main className="max-w-[1680px] w-full mx-auto px-3 py-2 flex-1 min-h-0 flex flex-col gap-2">
        {/* Unified 50.00 Hz + National Totals + 5 Macro KPIs + Culprit Zone Strip */}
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
          bottleneckMdr={state.bottleneckMdr}
          bottleneckRatePerTick={state.bottleneckRatePerTick}
          publicApproval={state.publicApproval}
          tsoGoodwill={state.tsoGoodwill}
          euFury={state.euFury}
          hydroReservoirPct={state.hydroReservoirPct}
          onSelectZone={setSelectedZone}
          lang={lang}
        />

        {/* 3-Column Equal-Height Cockpit Grid */}
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-2.5">
          {/* LEFT (4 cols): Tabbed Operator Console (Generation | SVK Reserves | Policy & PR) */}
          <div className="lg:col-span-4 h-full min-h-0">
            <DispatchPanel
              state={state}
              lang={lang}
              selectedZone={selectedZone}
              onSelectZone={setSelectedZone}
              onToggleAfrr={handleToggleAfrr}
              onAdjustMfrr={handleAdjustMfrr}
              onResetMfrr={handleResetMfrr}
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

          {/* CENTER (5 cols): Full-Height Sweden SE1–SE4 Map + Integrated Weather & National Event Radar */}
          <div className="lg:col-span-5 h-full min-h-0">
            <SwedenMap
              zones={state.zones}
              corridors={state.corridors}
              neighbors={state.neighbors}
              mfrrByZone={state.reserves.mfrrByZone}
              culprit={state.culprit}
              reactors={state.reactors}
              weatherId={state.weatherId}
              activeEvent={state.activeNationalEvent}
              upcomingEvent={state.upcomingNationalEvent}
              arneWeiseAiBuilt={state.upgradeMods.arneWeiseAi}
              onTriggerCustomEvent={handleTriggerCustomEvent}
              karlshamnActive={state.karlshamnActive}
              selectedZone={selectedZone}
              onSelectZone={setSelectedZone}
              onToggleBrownout={handleToggleBrownout}
              lang={lang}
            />
          </div>

          {/* RIGHT (3 cols): Cooperating Neighbor TSOs, Grid Upgrades & Connection Queue */}
          <div className="lg:col-span-3 h-full min-h-0">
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
              onHideProject={handleHideProject}
              onHideAllFinishedProjects={handleHideAllFinishedProjects}
              onShowAllHiddenProjects={handleShowAllHiddenProjects}
              onAcceptApplicant={handleAcceptApplicant}
              onRejectApplicant={handleRejectApplicant}
              onTriggerMoratorium={handleTriggerMoratorium}
            />
          </div>
        </div>
      </main>

      {/* 3. PINNED BOTTOM BREAKING NEWS & TABLOID BAR (~34px) + EXPANDABLE LOG DRAWER */}
      <footer className="border-t border-slate-800 bg-slate-950/95 px-3 py-1.5 shrink-0 relative z-20">
        <div className="max-w-[1680px] mx-auto flex items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <Newspaper className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            {latestNews && (
              <>
                <span
                  className={`text-[9.5px] font-mono font-bold px-1.5 py-0.2 rounded border shrink-0 ${
                    latestNews.severity === 'crisis'
                      ? 'bg-rose-500/20 text-rose-300 border-rose-500/50'
                      : latestNews.severity === 'warn'
                        ? 'bg-amber-500/20 text-amber-300 border-amber-500/50'
                        : latestNews.severity === 'good'
                          ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/50'
                          : 'bg-sky-500/20 text-sky-300 border-sky-500/50'
                  }`}
                >
                  {latestNews.outlet}
                </span>
                <span className="text-[11px] text-slate-200 truncate">
                  {latestNews.headline[lang]}
                </span>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setLogOpen((o) => !o)}
            className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 hover:border-amber-400 text-[10.5px] font-mono text-slate-300 flex items-center gap-1 shrink-0 cursor-pointer"
          >
            <span>
              {lang === 'sv' ? `Historik (${state.news.length})` : `News Log (${state.news.length})`}
            </span>
            <ChevronUp className={`w-3 h-3 transition-transform ${logOpen ? 'rotate-180' : ''}`} />
          </button>
        </div>

        {/* Collapsible Floating News Log Drawer */}
        {logOpen && (
          <div className="absolute bottom-full left-3 right-3 mb-1 max-w-4xl mx-auto scada-panel rounded-xl border border-amber-500/50 p-3 shadow-2xl max-h-64 overflow-y-auto space-y-1.5 z-40">
            <div className="flex items-center justify-between border-b border-slate-800 pb-1.5 mb-1">
              <span className="text-xs font-bold text-amber-300 uppercase">
                {lang === 'sv' ? 'Kvällspressen & Kontrollrumslogg' : 'Swedish Tabloid Wire & Control Room Log'}
              </span>
              <button
                type="button"
                onClick={() => setLogOpen(false)}
                className="p-0.5 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {state.news.map((item) => (
              <div
                key={item.id}
                className="flex items-start gap-2 text-[11px] bg-slate-900/80 border border-slate-800 rounded px-2.5 py-1.5"
              >
                <span className="font-mono text-[10px] text-slate-500 shrink-0">{item.timeLabel}</span>
                <span className="font-mono text-[10px] font-bold text-amber-300 shrink-0">
                  [{item.outlet}]
                </span>
                <span className="text-slate-200">{item.headline[lang]}</span>
              </div>
            ))}
          </div>
        )}
      </footer>

      {/* QUICK-REFERENCE HOW-TO-PLAY MODAL */}
      {guideOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="max-w-xl w-full scada-panel rounded-2xl border border-emerald-500/60 p-5 space-y-3 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <h2 className="text-base font-extrabold text-emerald-300">
                {lang === 'sv'
                  ? '⚡ Snabbguide: Kontrollrummet i Sundbyberg'
                  : '⚡ Operator Quick Guide: Sundbyberg Control Room'}
              </h2>
              <button
                type="button"
                onClick={() => setGuideOpen(false)}
                className="p-1 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2 text-xs text-slate-300 leading-relaxed">
              <div className="bg-slate-900/80 border border-slate-800 rounded-lg p-2.5">
                <strong className="text-emerald-300">
                  1. {lang === 'sv' ? 'Håll 50,00 Hz:' : 'Hold 50.00 Hz:'}
                </strong>{' '}
                {lang === 'sv'
                  ? 'Σ Produktion + Grann-TSO + Reserver måste matcha Σ Förbrukning. Under 49,50 Hz eller över 50,50 Hz i 8 tick släcker hela Sverige!'
                  : 'Σ Production + Neighbor TSOs + Reserves must match Σ Consumption. Staying <49.50 Hz or >50.50 Hz for 8 ticks causes a national blackout!'}
              </div>
              <div className="bg-slate-900/80 border border-slate-800 rounded-lg p-2.5">
                <strong className="text-sky-300">
                  2. {lang === 'sv' ? 'FCR → aFRR → Manuell mFRR:' : 'FCR → aFRR → Manual mFRR:'}
                </strong>{' '}
                {lang === 'sv'
                  ? 'FCR-N (±226 MW) och FCR-D (+547/-528 MW) bromsar plötsliga fel automatiskt. Titta på vilket elområde (SE1–SE4) som blinkar rött som ΔHz-orsak och justera Vattenkraften eller ropa av manuell mFRR där!'
                  : 'FCR-N (±226 MW) and FCR-D (+547/-528 MW) arrest sudden shocks automatically. Check which zone (SE1–SE4) flashes as the ΔHz culprit, then adjust Hydro or dispatch manual mFRR in that zone!'}
              </div>
              <div className="bg-slate-900/80 border border-slate-800 rounded-lg p-2.5">
                <strong className="text-indigo-300">
                  3. {lang === 'sv' ? 'Grann-TSO:er & Flaskhalsmiljarder:' : 'Neighbor TSOs & Bottleneck Billions:'}
                </strong>{' '}
                {lang === 'sv'
                  ? 'Trånga 1950-talsledningar ger höga elpriser i SE4 men fyller din Kassa med miljarder! Använd pengarna till Nätplan, Elstöd, Mothandel (±350 MW) med Statnett/Fingrid/Energinet eller HVDC Nödeffekt.'
                  : 'Congested 1950s trunk lines spike southern prices (hurting Public Approval) while filling your Vault with Bottleneck Billions! Spend them on Upgrades, Elstöd handouts, or Neighbor TSO countertrading.'}
              </div>

              {/* Keyboard Shortcuts Cheat-Sheet */}
              <div className="bg-slate-950/90 border border-amber-500/40 rounded-lg p-3 space-y-2">
                <div className="font-bold text-amber-300 flex items-center gap-1.5">
                  <Keyboard className="w-4 h-4" />
                  <span>{lang === 'sv' ? 'Kortkommandon (Tangentbord)' : 'Keyboard Shortcuts'}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-[11px] font-mono">
                  <div className="flex justify-between">
                    <span className="text-slate-400">{lang === 'sv' ? 'Pausa / Spela' : 'Pause / Play'}</span>
                    <kbd className="px-1.5 bg-slate-800 border border-slate-600 rounded text-amber-200">Space</kbd>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">{lang === 'sv' ? 'Hastighet 0.5x / 1x / 2x' : 'Speed 0.5x / 1x / 2x'}</span>
                    <kbd className="px-1.5 bg-slate-800 border border-slate-600 rounded text-sky-200">1 / 2 / 3</kbd>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">{lang === 'sv' ? 'Välj SE1–SE4' : 'Select SE1–SE4'}</span>
                    <kbd className="px-1.5 bg-slate-800 border border-slate-600 rounded text-sky-200">Q W E R</kbd>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">{lang === 'sv' ? 'Vattenkraft Norr (±Syd)' : 'Hydro North (Shift=South)'}</span>
                    <kbd className="px-1.5 bg-slate-800 border border-slate-600 rounded text-sky-200">↑ / ↓</kbd>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">{lang === 'sv' ? 'mFRR ±150 MW (0=Noll)' : 'mFRR ±150 MW (0=Reset)'}</span>
                    <kbd className="px-1.5 bg-slate-800 border border-slate-600 rounded text-emerald-200">+ / - / 0</kbd>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Karlshamnsverket</span>
                    <kbd className="px-1.5 bg-slate-800 border border-slate-600 rounded text-orange-200">K</kbd>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">{lang === 'sv' ? 'PICASSO-Pool / Ljud' : 'PICASSO Pool / Mute'}</span>
                    <kbd className="px-1.5 bg-slate-800 border border-slate-600 rounded text-slate-200">P / M</kbd>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">{lang === 'sv' ? 'Språk / Logg / Hjälp' : 'Lang / News / Help'}</span>
                    <kbd className="px-1.5 bg-slate-800 border border-slate-600 rounded text-slate-200">L / N / H</kbd>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-1 text-right">
              <button
                type="button"
                onClick={() => setGuideOpen(false)}
                className="px-4 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs cursor-pointer"
              >
                {lang === 'sv' ? 'Tillbaka till spakarna!' : 'Back to the Console!'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CRISIS DILEMMAS & WIN/LOSS MODALS */}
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
