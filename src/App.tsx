import React, { useEffect, useRef, useState } from 'react';
import {
  Activity,
  Check,
  ChevronUp,
  FastForward,
  Globe,
  HelpCircle,
  Keyboard,
  Newspaper,
  Pause,
  Play,
  RotateCcw,
  Target,
  Volume2,
  VolumeX,
  X,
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
  BANKRUPTCY_LIMIT_MDR,
  createInitialGameState,
  evaluateCampaignGoals,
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
  const [guideTab, setGuideTab] = useState<'goals' | 'economy' | 'reserves'>('goals');
  const [mandateOpen, setMandateOpen] = useState<boolean>(false);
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
  const evaluation = evaluateCampaignGoals(state);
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

  const handleSetProductionZone = (zone: ZoneId, val: number) => {
    applyOperatorChange((prev) => ({
      ...prev,
      productionThrottleByZone: {
        ...prev.productionThrottleByZone,
        [zone]: Math.max(5, Math.min(100, val)),
      },
    }));
  };

  const handleSetConsumptionZone = (zone: ZoneId, val: number) => {
    applyOperatorChange((prev) => ({
      ...prev,
      consumptionThrottleByZone: {
        ...prev.consumptionThrottleByZone,
        [zone]: Math.max(20, Math.min(100, val)),
      },
    }));
  };

  const handleResetConsumption = () => {
    sound.click(620);
    applyOperatorChange((prev) => ({
      ...prev,
      consumptionThrottleByZone: { SE1: 100, SE2: 100, SE3: 100, SE4: 100 },
    }));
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
        'mFRR · MARI',
        {
          en: `Manual mFRR dispatched in ${zone}: ${allowedDelta > 0 ? `+${allowedDelta}` : allowedDelta} MW (zone active: ${nextZoneVal >= 0 ? `+${nextZoneVal}` : nextZoneVal} MW)`,
          sv: `Manuellt mFRR-avrop i ${zone}: ${allowedDelta > 0 ? `+${allowedDelta}` : allowedDelta} MW (aktivt i zon: ${nextZoneVal >= 0 ? `+${nextZoneVal}` : nextZoneVal} MW)`,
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
            ? 'Joined Nordic NBM / PICASSO balancing pool with Statnett, Fingrid & Energinet (aFRR expanded to +240/-290 MW)'
            : 'Reverted to standalone Swedish aFRR limits (+97/-124 MW)',
          sv: nextP
            ? 'Anslöt till nordisk NBM / PICASSO-samkörning med Statnett, Fingrid & Energinet (aFRR höjd till +240/-290 MW)'
            : 'Återgick till enskild svensk aFRR-ram (+97/-124 MW)',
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
        'HVDC EPC',
        {
          en: nextEpc
            ? 'Emergency Power Control activated with neighboring TSOs: +1,200 MW support across Fenno-Skan, Konti-Skan, Baltic, SwePol & NordBalt'
            : 'HVDC Emergency Power Control deactivated — interconnectors back to market schedule',
          sv: nextEpc
            ? 'HVDC nödeffekt aktiverad med grann-TSO:er: +1 200 MW stöd på Fenno-Skan, Konti-Skan, Baltic Cable, SwePol & NordBalt'
            : 'HVDC nödeffekt avslutad — grann-TSO:erna återgår till vanlig marknadsdrift',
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
              `MOTHANDEL · ${n.countryCode}`,
              {
                en:
                  mw > 0
                    ? `Bilateral countertrade with ${n.tsoName} (${n.countryCode}): +${mw} MW support into ${n.primaryZone}`
                    : `Bilateral countertrade with ${n.tsoName} (${n.countryCode}): offloading ${Math.abs(mw)} MW surplus`,
                sv:
                  mw > 0
                    ? `Mothandel med ${n.tsoName} (${n.countryCode}): +${mw} MW grannstöd in i ${n.primaryZone}`
                    : `Mothandel med ${n.tsoName} (${n.countryCode}): avlastar ${Math.abs(mw)} MW överskott`,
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
        'KÄRNKRAFT · SE3',
        {
          en: nextOnline
            ? `${r.name} synchronized to SE3 (+${r.capacityMW} MW)`
            : `${r.name} manually disconnected in SE3 (-${r.capacityMW} MW) — monitor FCR-D and mFRR`,
          sv: nextOnline
            ? `${r.name} faskopplades in i SE3 (+${r.capacityMW} MW)`
            : `${r.name} kopplades ur manuellt i SE3 (-${r.capacityMW} MW) — övervaka FCR-D och mFRR`,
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
            ? 'Heavy-oil boilers ignited in Blekinge: +660 MW thermal reserve feeding SE4'
            : 'Karlshamnsverket returned to cold standby — smoke over Blekinge clearing',
          sv: nextActive
            ? 'Oljebrännarna tända i Blekinge: +660 MW tjockoljereserv matar in i SE4'
            : 'Karlshamnsverket åter i kallreserv — röken över Blekinge lättar',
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
            ? 'Flow-Based capacity matrix active (+15% transfer capacity, non-intuitive flows possible)'
            : 'Reverted to NTC fixed transfer limits — ACER logs compliance note',
          sv: nextFB
            ? 'Flödesbaserad kapacitetsberäkning aktiv (+15% nätkapacitet, risk för baklängesflöden)'
            : 'Återgick till klassisk NTC-modell — ACER noterar avvikelse i Bryssel',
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
            ? 'Unscheduled technical maintenance declared on southern export cables — Berlin and ACER protest'
            : 'Southern HVDC export cables restored to full market capacity',
          sv: nextThrot
            ? 'Oförutsett tekniskt underhåll utlyst på kontinentalkablarna — Berlin och ACER protesterar'
            : 'Kontinentalkablarna återställda till full marknadskapacitet',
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
            ? '15-minute peak tariff surge active: households unplug EVs and saunas (-14% residential load)'
            : 'Peak demand tariff returned to baseline schedule',
          sv: nextK
            ? 'Höjd effektavgift på kvartspris: villaägare stänger av bastu och elbilsladdare (-14% hushållslast)'
            : 'Effektavgifterna återställda till normal nivå',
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
          en: 'Elstöd paid out: 10 Mdr SEK transferred to households (classified for 20 years, +16% approval)',
          sv: 'Elstöd utbetalt: 10 flaskhalsmiljarder utdelade (hemligstämplat i 20 år, +16% tålamod)',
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
              en: 'Meme backfire: citizens wear wool long-johns (-7% load) while roasting the minister with snowy vacuum-cleaner photos (-3% approval)',
              sv: 'Meme-bakslag: svenskarna tar på ullunderställ (-7% last) men hånar ministern med dammsugarbilder i snön (-3% tålamod)',
            }
          : {
              en: 'Civic thrift wave: households wear double merino long-johns and vacuum at 03:15 (-7% load, +4% approval)',
              sv: 'Folklig uppslutning: landet drar på ullunderställ och dammsuger kl 03:15 (-7% hushållslast, +4% tålamod)',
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
          en: 'Prime-time spin: minister blames Putin prices, German Dunkelflaute, and Barsebäck 2005 in one breath (+5% approval, 0 MW added)',
          sv: 'TV-utspel: ministern skyller på Putinpriser, tysk Dunkelflaute och Barsebäck 2005 i ett andetag (+5% tålamod, 0 MW ny el)',
        },
        {
          en: 'Studio debate: party leaders wave a falukorv on SVT Agenda and blame the previous cabinet (+5% approval)',
          sv: 'Debattklassiker: partiledarna viftar med en falukorv i SVT Agenda och skyller på förra regeringen (+5% tålamod)',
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
          en: 'Micro-Elstöd disbursed: households receive 14.50 SEK — minister insists it is "hardly coffee money" (+4% approval)',
          sv: 'Mikro-elstöd utbetalt: hushållen får 14,50 kr på kontot — "inte direkt kaffepengar" (+4% tålamod)',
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
        'MFK · FÖRBRUKNING',
        {
          en: nextB
            ? `Manual load shedding (MFK) activated in ${zId}: 34% of local feeders disconnected to hold 50.00 Hz`
            : `Feeders re-energized across ${zId}`,
          sv: nextB
            ? `Manuell förbrukningsfrånkoppling (MFK) aktiverad i ${zId}: 34% av lokalnätet frånkopplat för att hålla 50,00 Hz`
            : `Strömmen återkopplad till hushållen i ${zId}`,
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
        'UPPHANDLING',
        {
          en: `Work order issued: ${target.title.en} (-${target.costMdr} Mdr SEK)`,
          sv: `Byggstart beslutad: ${target.title.sv} (-${target.costMdr} Mdr kr)`,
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
        'NY ANSLUTNING',
        {
          en: `Connected in ${app.zone}: ${app.name} (+${app.demandMW} MW load, +${app.feeMdr} Mdr connection fee)`,
          sv: `Inkopplad i ${app.zone}: ${app.name} (+${app.demandMW} MW ny last, +${app.feeMdr} Mdr anslutningsavgift)`,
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
        'SUNDBYBERG · AVSLAG',
        {
          en: `Connection denied to ${app.name} (${app.demandMW} MW in ${app.zone}) — queue slot deferred to 2036`,
          sv: `Anslutning nekad för ${app.name} (${app.demandMW} MW i ${app.zone}) — hänvisad till köplats år 2036`,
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
          en: 'SVK freezes new industrial and datacenter grid connections for 35 ticks',
          sv: 'SVK inför tillfälligt anslutningsstopp i 35 tick för nya storförbrukare',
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
        'SVT / SMHI DRILL',
        {
          en: `Scenario triggered: ${def.title.en} — ${def.tagline.en}`,
          sv: `Scenario aktiverat: ${def.title.sv} — ${def.tagline.sv}`,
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

  const keyActionRef = useRef<(e: KeyboardEvent) => void>(() => {});
  keyActionRef.current = (e: KeyboardEvent) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const target = e.target as HTMLElement | null;
    const tag = target?.tagName;
    if (tag === 'TEXTAREA' || (tag === 'INPUT' && (target as HTMLInputElement).type === 'text')) {
      return;
    }

    if (e.key === 'Escape') {
      if (guideOpen) {
        e.preventDefault();
        setGuideOpen(false);
        return;
      }
      if (mandateOpen) {
        e.preventDefault();
        setMandateOpen(false);
        return;
      }
      if (logOpen) {
        e.preventDefault();
        setLogOpen(false);
        return;
      }
    }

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
        handleSetConsumptionZone(
          selectedZone,
          Math.min(100, state.consumptionThrottleByZone[selectedZone] + 5)
        );
      } else {
        handleSetProductionZone(
          selectedZone,
          Math.min(100, state.productionThrottleByZone[selectedZone] + 4)
        );
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (e.shiftKey) {
        handleSetConsumptionZone(
          selectedZone,
          Math.max(20, state.consumptionThrottleByZone[selectedZone] - 5)
        );
      } else {
        handleSetProductionZone(
          selectedZone,
          Math.max(5, state.productionThrottleByZone[selectedZone] - 4)
        );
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

  const severityDotColor = (sev?: string) => {
    if (sev === 'crisis') return 'bg-[#f87171]';
    if (sev === 'warn') return 'bg-[#eab308]';
    if (sev === 'good') return 'bg-[#4ade80]';
    return 'bg-[#85858b]';
  };

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden bg-[#0f0f10] text-[#ededed] flex flex-col">
      {/* 1. QUIET CONTROL-DESK HEADER BAR (48px, 4px grid) */}
      <header className="h-12 border-b border-white/[0.08] bg-[#141415] px-4 shrink-0 z-30 flex items-center">
        <div className="max-w-[1680px] w-full mx-auto flex items-center justify-between gap-3">
          {/* Brand Wordmark + Chapter Context */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-7 h-7 rounded-[8px] bg-[#19191b] border border-white/[0.08] flex items-center justify-center shrink-0">
              <Activity className="w-4 h-4 stroke-[1.5] text-[#eab308]" />
            </div>
            <div className="flex items-baseline gap-2 whitespace-nowrap">
              <h1 className="font-semibold text-sm text-[#ededed] tracking-tight">
                Kontrollrum Sverige
              </h1>
              <span className="font-mono text-xs text-[#eab308]">50,00 Hz</span>
            </div>
            <div className="hidden md:flex items-center gap-2 text-xs text-[#a1a1a6] truncate pl-3 border-l border-white/[0.08]">
              <span className="font-mono text-[#ededed]">{chapter.monthLabel[lang]}</span>
              <span className="text-[#85858b]">·</span>
              <span className="truncate">{chapter.title[lang]}</span>
            </div>
          </div>

          {/* Right Controls: Shift Clock, Simulation Speed & Keycaps, Manual, Language, Audio, Reset */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Winter Mandate & Live P&L Popover Trigger */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setMandateOpen((o) => !o)}
                className="h-8 px-3 rounded-[8px] bg-[#19191b] border border-white/[0.08] hover:border-white/[0.18] text-xs font-medium text-[#a1a1a6] hover:text-[#ededed] flex items-center gap-2 transition-colors duration-150 ease-desk cursor-pointer"
                title={
                  lang === 'sv'
                    ? 'Visa vintermål och live-kassaflöde (P&L)'
                    : 'View winter mandate goals and live cashflow (P&L)'
                }
              >
                <Target className="w-4 h-4 stroke-[1.5] text-[#85858b]" />
                <span className="hidden md:inline">{lang === 'sv' ? 'Mål' : 'Goals'}</span>
                <span className="font-mono text-[11px] text-[#ededed]">
                  {evaluation.metCount}/4
                </span>
                <span
                  className={`font-mono text-[11px] font-medium ${
                    evaluation.grade === 'S' || evaluation.grade === 'A'
                      ? 'text-[#4ade80]'
                      : evaluation.grade === 'B' || evaluation.grade === 'C'
                        ? 'text-[#eab308]'
                        : 'text-[#f87171]'
                  }`}
                >
                  {evaluation.grade}
                </span>
              </button>

              {mandateOpen && (
                <div className="absolute right-0 mt-2 w-80 desk-panel border-white/[0.16] p-4 space-y-3 z-50 animate-desk-enter">
                  <div className="flex items-center justify-between border-b border-white/[0.08] pb-2">
                    <span className="text-xs font-medium text-[#ededed]">
                      {lang === 'sv' ? 'Vintermandat & ekonomi' : 'Winter mandate & live P&L'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setMandateOpen(false)}
                      className="p-1 rounded-[6px] text-[#85858b] hover:text-[#ededed] hover:bg-[#232325] cursor-pointer"
                    >
                      <X className="w-4 h-4 stroke-[1.5]" />
                    </button>
                  </div>

                  {/* 4 Mandate Goals */}
                  <div className="space-y-1">
                    {evaluation.goals.map((g) => (
                      <div
                        key={g.id}
                        className="flex items-center justify-between gap-2 px-2 py-1.5 rounded-[6px] bg-[#19191b] border border-white/[0.06] text-xs"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          {g.met ? (
                            <Check className="w-4 h-4 stroke-[1.5] text-[#4ade80] shrink-0" />
                          ) : (
                            <span className="w-1.5 h-1.5 rounded-full bg-[#85858b] mx-1 shrink-0" />
                          )}
                          <div className="min-w-0">
                            <div className="text-[#ededed] truncate">{g.label[lang]}</div>
                            <div className="text-[11px] text-[#85858b] truncate">
                              {g.target[lang]}
                            </div>
                          </div>
                        </div>
                        <span
                          className={`font-mono text-[11px] font-medium shrink-0 ${
                            g.met ? 'text-[#4ade80]' : 'text-[#a1a1a6]'
                          }`}
                        >
                          {g.currentText}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Live Cashflow P&L Breakdown */}
                  <div className="desk-well p-3 space-y-1 font-mono text-[11px]">
                    <div className="flex justify-between text-[#a1a1a6] pb-1 border-b border-white/[0.08]">
                      <span>{lang === 'sv' ? 'Kassaflöde / tick' : 'Cashflow / tick'}</span>
                      <span
                        className={
                          state.cashflow.netPerTickMdr < 0 ? 'text-[#f87171]' : 'text-[#4ade80]'
                        }
                      >
                        {state.cashflow.netPerTickMdr >= 0
                          ? `+${state.cashflow.netPerTickMdr.toFixed(2)}`
                          : state.cashflow.netPerTickMdr.toFixed(2)}{' '}
                        Mdr
                      </span>
                    </div>
                    <div className="flex justify-between text-[#a1a1a6]">
                      <span>{lang === 'sv' ? 'Stamnätsavgift' : 'Grid tariff'}</span>
                      <span className="text-[#4ade80]">
                        +{state.cashflow.tariffRevenueMdr.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between text-[#a1a1a6]">
                      <span>{lang === 'sv' ? 'Flaskhalsintäkt' : 'Bottleneck spreads'}</span>
                      <span className="text-[#4ade80]">
                        +{state.cashflow.bottleneckRevenueMdr.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between text-[#a1a1a6]">
                      <span>{lang === 'sv' ? 'Överprod / dumpning' : 'Overprod & dumping'}</span>
                      <span
                        className={
                          state.cashflow.overprodCostMdr > 0.12
                            ? 'text-[#f87171]'
                            : 'text-[#85858b]'
                        }
                      >
                        -{state.cashflow.overprodCostMdr.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between text-[#a1a1a6]">
                      <span>{lang === 'sv' ? 'Toppkraft & olja' : 'Peak fuel & wind comp'}</span>
                      <span
                        className={
                          state.cashflow.dispatchCostMdr > 0.15
                            ? 'text-[#eab308]'
                            : 'text-[#85858b]'
                        }
                      >
                        -{state.cashflow.dispatchCostMdr.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between text-[#a1a1a6]">
                      <span>{lang === 'sv' ? 'Reserver & mothandel' : 'Reserves & TSOs'}</span>
                      <span className="text-[#85858b]">
                        -{state.cashflow.ancillaryCostMdr.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between text-[#a1a1a6]">
                      <span>{lang === 'sv' ? 'Industriersättning' : 'Curtailment payout'}</span>
                      <span className="text-[#85858b]">
                        -{state.cashflow.curtailmentCostMdr.toFixed(2)}
                      </span>
                    </div>
                    <div className="flex justify-between text-[#85858b] pt-1 border-t border-white/[0.08]">
                      <span>{lang === 'sv' ? 'Insolvensgräns' : 'Insolvency limit'}</span>
                      <span>{BANKRUPTCY_LIMIT_MDR.toFixed(0)} Mdr</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Shift Clock & Campaign Progress */}
            <div className="h-8 bg-[#19191b] border border-white/[0.08] rounded-[8px] px-3 text-xs font-mono flex items-center gap-2">
              <span className="text-[#ededed] font-medium">{formatSimClock(state.tick)}</span>
              {!state.endlessMode ? (
                <div className="hidden sm:flex items-center gap-2">
                  <span className="text-[#85858b]">{campaignPct}%</span>
                  <div className="w-10 h-1 rounded-[2px] bg-[#232325] overflow-hidden">
                    <div
                      className="h-full w-full bg-[#eab308] origin-left transition-transform duration-200 ease-desk"
                      style={{ transform: `scaleX(${campaignPct / 100})` }}
                    />
                  </div>
                </div>
              ) : (
                <span className="text-[#85858b]">Endless</span>
              )}
            </div>

            {/* Tactile Transport Controls */}
            <div
              className="h-8 flex items-center gap-1 bg-[#19191b] border border-white/[0.08] rounded-[8px] p-1"
              title={
                lang === 'sv'
                  ? 'Mellanslag = Pausa/Spela · 1/2/3 = Hastighet'
                  : 'Space = Pause/Play · 1/2/3 = Speed'
              }
            >
              <button
                type="button"
                onClick={togglePausePlay}
                className={`h-6 px-2 rounded-[6px] text-xs font-medium flex items-center gap-1.5 transition-colors duration-150 ease-desk cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#eab308] ${
                  state.speed === 0
                    ? 'bg-[#eab308] text-[#0f0f10]'
                    : 'text-[#a1a1a6] hover:text-[#ededed] hover:bg-[#232325]'
                }`}
                title={lang === 'sv' ? 'Pausa eller fortsätt (Space)' : 'Pause or resume (Space)'}
              >
                <Pause className="w-4 h-4 stroke-[1.5]" />
                <span className="hidden xl:inline font-mono text-[11px]">Space</span>
              </button>

              {(
                [
                  { sp: 0.5 as SimSpeed, label: '0.5x', icon: null },
                  { sp: 1 as SimSpeed, label: '1x', icon: Play },
                  { sp: 2 as SimSpeed, label: '2x', icon: FastForward },
                ] as const
              ).map(({ sp, label, icon: Icon }) => {
                const active = state.speed === sp;
                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setSimSpeed(sp)}
                    className={`h-6 px-2 rounded-[6px] text-xs font-mono flex items-center gap-1 transition-colors duration-150 ease-desk cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#eab308] ${
                      active
                        ? 'bg-[#232325] text-[#ededed] border border-white/[0.14]'
                        : 'text-[#85858b] hover:text-[#ededed]'
                    }`}
                  >
                    {Icon && <Icon className="w-4 h-4 stroke-[1.5]" />}
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => setGuideOpen(true)}
              className="h-8 px-3 rounded-[8px] bg-[#19191b] border border-white/[0.08] hover:border-white/[0.18] text-xs font-medium text-[#a1a1a6] hover:text-[#ededed] flex items-center gap-2 transition-colors duration-150 ease-desk cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#eab308]"
            >
              <HelpCircle className="w-4 h-4 stroke-[1.5] text-[#85858b]" />
              <span className="hidden sm:inline">{lang === 'sv' ? 'Manual' : 'Guide'}</span>
              <kbd className="desk-keycap hidden lg:inline-flex">H</kbd>
            </button>

            <button
              type="button"
              onClick={() => {
                sound.click(740);
                setLang((l) => (l === 'en' ? 'sv' : 'en'));
              }}
              className="h-8 px-3 rounded-[8px] bg-[#19191b] border border-white/[0.08] hover:border-white/[0.18] text-xs font-mono text-[#a1a1a6] hover:text-[#ededed] flex items-center gap-2 transition-colors duration-150 ease-desk cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#eab308]"
              title={lang === 'sv' ? 'Byt språk (L)' : 'Switch language (L)'}
            >
              <Globe className="w-4 h-4 stroke-[1.5] text-[#85858b]" />
              <span>{lang === 'en' ? 'EN' : 'SV'}</span>
            </button>

            <button
              type="button"
              onClick={toggleMute}
              className="h-8 w-8 rounded-[8px] bg-[#19191b] border border-white/[0.08] hover:border-white/[0.18] text-[#a1a1a6] hover:text-[#ededed] flex items-center justify-center transition-colors duration-150 ease-desk cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#eab308]"
              title={lang === 'sv' ? 'Ljud på/av (M)' : 'Toggle audio (M)'}
            >
              {muted ? (
                <VolumeX className="w-4 h-4 stroke-[1.5] text-[#85858b]" />
              ) : (
                <Volume2 className="w-4 h-4 stroke-[1.5] text-[#a1a1a6]" />
              )}
            </button>

            <button
              type="button"
              onClick={handleRestart}
              className="h-8 w-8 rounded-[8px] bg-[#19191b] border border-white/[0.08] hover:border-white/[0.18] text-[#a1a1a6] hover:text-[#ededed] flex items-center justify-center transition-colors duration-150 ease-desk cursor-pointer focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-[#eab308]"
              title={lang === 'sv' ? 'Starta nytt skift' : 'Reset shift'}
            >
              <RotateCcw className="w-4 h-4 stroke-[1.5] text-[#85858b]" />
            </button>
          </div>
        </div>
      </header>

      {/* 2. MAIN 16:9 WORKSPACE (Zero vertical page scroll on lg+) */}
      <main className="max-w-[1680px] w-full mx-auto px-4 py-3 flex-1 min-h-0 flex flex-col gap-3 animate-desk-enter">
        <FrequencyGauge
          frequencyHz={state.frequencyHz}
          dangerTicks={state.frequencyDangerTicks}
          totalGenMW={state.totalGenMW}
          totalDemandMW={state.totalDemandMW}
          totalCurtailedMW={state.totalCurtailedMW}
          netCrossBorderMW={state.netCrossBorderMW}
          reserves={state.reserves}
          netSystemImbalanceMW={state.netSystemImbalanceMW}
          inertiaScore={state.inertiaScore}
          culprit={state.culprit}
          zones={state.zones}
          bottleneckMdr={state.bottleneckMdr}
          cashflow={state.cashflow}
          publicApproval={state.publicApproval}
          tsoGoodwill={state.tsoGoodwill}
          euFury={state.euFury}
          hydroReservoirPct={state.hydroReservoirPct}
          selectedZone={selectedZone}
          onSelectZone={setSelectedZone}
          lang={lang}
        />

        {/* 3-Column Equal-Height Control Desk Grid */}
        <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-3">
          <div className="lg:col-span-4 h-full min-h-0">
            <DispatchPanel
              state={state}
              lang={lang}
              selectedZone={selectedZone}
              onSelectZone={setSelectedZone}
              onToggleAfrr={handleToggleAfrr}
              onAdjustMfrr={handleAdjustMfrr}
              onResetMfrr={handleResetMfrr}
              onSetProductionZone={handleSetProductionZone}
              onSetConsumptionZone={handleSetConsumptionZone}
              onResetConsumption={handleResetConsumption}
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

      {/* 3. PINNED BOTTOM TELETYPE & TABLOID WIRE BAR (36px) */}
      <footer className="h-9 border-t border-white/[0.08] bg-[#141415] px-4 shrink-0 relative z-20 flex items-center">
        <div className="max-w-[1680px] w-full mx-auto flex items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <Newspaper className="w-4 h-4 stroke-[1.5] text-[#85858b] shrink-0" />
            {latestNews && (
              <>
                <span
                  className={`w-1.5 h-1.5 rounded-full shrink-0 ${severityDotColor(
                    latestNews.severity
                  )}`}
                />
                <span className="font-mono text-[11px] text-[#a1a1a6] shrink-0">
                  {latestNews.outlet}
                </span>
                <span className="text-[#85858b] shrink-0">·</span>
                <span className="text-xs text-[#ededed] truncate">{latestNews.headline[lang]}</span>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setLogOpen((o) => !o)}
            className="h-6 px-2 rounded-[6px] bg-[#19191b] border border-white/[0.08] hover:border-white/[0.18] text-xs text-[#a1a1a6] hover:text-[#ededed] flex items-center gap-2 shrink-0 transition-colors duration-150 ease-desk cursor-pointer"
          >
            <span>{lang === 'sv' ? 'Logg' : 'Wire log'}</span>
            <span className="font-mono text-[11px] text-[#85858b]">{state.news.length}</span>
            <kbd className="desk-keycap hidden sm:inline-flex">N</kbd>
            <ChevronUp
              className={`w-4 h-4 stroke-[1.5] text-[#85858b] transition-transform duration-150 ease-desk ${
                logOpen ? 'rotate-180' : ''
              }`}
            />
          </button>
        </div>

        {/* Collapsible News & Event Log Drawer */}
        {logOpen && (
          <div className="absolute bottom-full left-4 right-4 mb-2 max-w-4xl mx-auto desk-panel border-white/[0.16] p-4 max-h-72 overflow-y-auto desk-scroll space-y-2 z-40 animate-desk-enter">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-2">
              <span className="text-xs font-medium text-[#ededed]">
                {lang === 'sv'
                  ? 'Kontrollrumslogg och pressmeddelanden'
                  : 'Control room wire & press log'}
              </span>
              <button
                type="button"
                onClick={() => setLogOpen(false)}
                className="p-1 rounded-[6px] text-[#85858b] hover:text-[#ededed] hover:bg-[#232325] transition-colors duration-150 ease-desk cursor-pointer"
              >
                <X className="w-4 h-4 stroke-[1.5]" />
              </button>
            </div>
            <div className="space-y-1">
              {state.news.map((item) => (
                <div
                  key={item.id}
                  className="flex items-baseline gap-3 text-xs bg-[#19191b] border border-white/[0.06] rounded-[8px] px-3 py-2"
                >
                  <span className="font-mono text-[11px] text-[#85858b] shrink-0">
                    {item.timeLabel}
                  </span>
                  <span
                    className={`w-1.5 h-1.5 rounded-full shrink-0 self-center ${severityDotColor(
                      item.severity
                    )}`}
                  />
                  <span className="font-mono text-[11px] font-medium text-[#a1a1a6] shrink-0">
                    {item.outlet}
                  </span>
                  <span className="text-[#ededed]">{item.headline[lang]}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </footer>

      {/* EXPANDED 3-TAB OPERATOR HANDBOOK & STRATEGY MANUAL */}
      {guideOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <div className="max-w-2xl w-full max-h-[90vh] flex flex-col desk-panel border-white/[0.16] p-6 space-y-4 animate-desk-enter">
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-3 shrink-0">
              <div>
                <h2 className="text-base font-semibold text-[#ededed]">
                  {lang === 'sv'
                    ? 'Operatörshandbok · Kontrollrum Sundbyberg'
                    : 'Operator handbook · Sundbyberg control desk'}
                </h2>
                <p className="text-xs text-[#85858b] mt-0.5">
                  {lang === 'sv'
                    ? 'Så tänker du kring elnätets trilemma: frekvens, elpriser och statsfinanser'
                    : 'How to think about Sweden’s grid trilemma: frequency, spot prices, and treasury'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setGuideOpen(false)}
                className="p-1 rounded-[6px] text-[#85858b] hover:text-[#ededed] hover:bg-[#232325] transition-colors duration-150 ease-desk cursor-pointer"
              >
                <X className="w-4 h-4 stroke-[1.5]" />
              </button>
            </div>

            {/* 3 Handbook Tabs */}
            <div className="grid grid-cols-3 gap-1 bg-[#19191b] p-1 rounded-[10px] border border-white/[0.08] shrink-0">
              {(
                [
                  { id: 'goals', en: 'Goals & trilemma', sv: 'Mål & trilemma' },
                  { id: 'economy', en: 'Economy & pricing', sv: 'Ekonomi & taktik' },
                  { id: 'reserves', en: 'Reserves & keys', sv: 'Reserver & tangenter' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setGuideTab(t.id)}
                  className={`h-8 px-2 rounded-[6px] text-xs font-medium transition-colors duration-150 ease-desk cursor-pointer ${
                    guideTab === t.id
                      ? 'bg-[#232325] text-[#ededed] border border-white/[0.14]'
                      : 'text-[#85858b] hover:text-[#ededed]'
                  }`}
                >
                  {t[lang]}
                </button>
              ))}
            </div>

            {/* Scrollable Handbook Body */}
            <div className="flex-1 min-h-0 overflow-y-auto desk-scroll pr-1 space-y-3 text-xs text-[#a1a1a6] leading-relaxed">
              {guideTab === 'goals' && (
                <>
                  <div className="desk-card p-3 space-y-1">
                    <div className="font-medium text-[#ededed]">
                      {lang === 'sv' ? 'Spelets kärna: Det svenska eltrilemmat' : 'The core loop: Sweden’s grid trilemma'}
                    </div>
                    <p>
                      {lang === 'sv'
                        ? 'Du styr Sveriges stamnät genom fem vintermånader (Okt 2026–Feb 2027). Att bara undvika strömavbrott räcker inte för toppbetyg — du dras ständigt mellan tre motstridiga krafter: hålla 50,00 Hz, hålla nere södra Sveriges elpriser för hushållen och hålla Svenska kraftnäts kassa solvent samtidigt som du bygger bort 1950-talets flaskhalsar.'
                        : 'You run Sweden’s transmission grid across five winter months (Oct 2026–Feb 2027). Simply avoiding a blackout is only survival — every shift pulls you between three competing forces: holding 50.00 Hz, keeping southern spot prices affordable for households, and keeping SVK’s treasury solvent while modernizing 1950s trunk corridors.'}
                    </p>
                  </div>

                  <div className="desk-card p-3 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-medium text-[#ededed]">
                        {lang === 'sv'
                          ? '4 vintermål (ger slutbetyg S–D)'
                          : '4 winter mandate goals (graded S–D at spring thaw)'}
                      </span>
                      <span className="font-mono text-[11px] text-[#eab308]">
                        {evaluation.metCount}/4 · {lang === 'sv' ? 'Nu:' : 'Now:'} {evaluation.grade}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {evaluation.goals.map((g) => (
                        <div
                          key={g.id}
                          className="bg-[#141415] border border-white/[0.06] rounded-[8px] px-3 py-2 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0">
                            <div className="text-[#ededed] font-medium truncate">{g.label[lang]}</div>
                            <div className="text-[11px] text-[#85858b] truncate">{g.target[lang]}</div>
                          </div>
                          <span
                            className={`font-mono text-[11px] shrink-0 ${
                              g.met ? 'text-[#4ade80]' : 'text-[#a1a1a6]'
                            }`}
                          >
                            {g.currentText}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="desk-well p-3 space-y-1.5">
                    <div className="font-medium text-[#ededed]">
                      {lang === 'sv' ? '5 sätt skiftet kan sluta i förtid' : '5 ways your shift ends early'}
                    </div>
                    <ul className="space-y-1 text-[11px] text-[#a1a1a6]">
                      <li>
                        <span className="text-[#ededed] font-medium">
                          {lang === 'sv' ? 'Under- eller överfrekvens:' : 'Blackout (<49.50 or >50.50 Hz):'}
                        </span>{' '}
                        {lang === 'sv'
                          ? '8 tick utanför 49,50–50,50 Hz löser ut rikets reläskydd.'
                          : '8 ticks outside 49.50–50.50 Hz trips national protection relays.'}
                      </li>
                      <li>
                        <span className="text-[#ededed] font-medium">
                          {lang === 'sv' ? 'Folkets tålamod (0%):' : 'Public revolt (0%):'}
                        </span>{' '}
                        {lang === 'sv'
                          ? 'Långvariga 500+ öre-priser i SE4, MFK-släckningar eller kassahamstring får energiministern att sparka dig.'
                          : 'Sustained 500+ öre SE4 spikes, MFK blackouts, or vault hoarding get you dismissed live on TV.'}
                      </li>
                      <li>
                        <span className="text-[#ededed] font-medium">
                          {lang === 'sv' ? 'EU / ACER-tryck (100%):' : 'EU / ACER intervention (100%):'}
                        </span>{' '}
                        {lang === 'sv'
                          ? 'Ensidigt "tekniskt underhåll" på utlandskablarna får Bryssel att tvångsförvalta SVK.'
                          : 'Unilateral export-cable throttling triggers Brussels market administration.'}
                      </li>
                      <li>
                        <span className="text-[#ededed] font-medium">
                          {lang === 'sv' ? 'Insolvens (-15 Mdr kr):' : 'Insolvency (-15 Mdr SEK):'}
                        </span>{' '}
                        {lang === 'sv'
                          ? 'Dyr överproduktion, oljeeldning och ersättningar som tömmer kassan under -15 Mdr ger Riksrevisionen nycklarna.'
                          : 'Chronic overproduction dumping, peak oil, and balancing payouts pushing debt past -15 Mdr triggers receivership.'}
                      </li>
                    </ul>
                  </div>
                </>
              )}

              {guideTab === 'economy' && (
                <>
                  <div className="desk-card p-3 space-y-1">
                    <div className="font-medium text-[#ededed]">
                      {lang === 'sv'
                        ? '1. Överproduktionsfällan (billig el kostar oss dyrt)'
                        : '1. The overproduction trap (cheap public power costs SVK dearly)'}
                    </div>
                    <p>
                      {lang === 'sv'
                        ? 'Att dra upp produktionen högt i SE1–SE4 pressar ner elpriserna och gör hushållen nöjda — men det slår hårt mot kassan. Överproduktion över 50,00 Hz, negativa priser (<0 öre), norrländsk vattenkraft som trycks mot ett redan fullt Snitt 2 (>62%) samt toppkraft i SE3/SE4 (>58%) kostar stora miljardbelopp per tick och tömmer dessutom vattenmagasinen.'
                        : 'Cranking production high across SE1–SE4 pushes spot prices down and boosts public approval — but drains your treasury fast. Uncompensated surplus above 50.00 Hz, negative-price dumping (<0 öre), pushing SE1/SE2 hydro >62% into a congested Snitt 2, and running expensive SE3/SE4 peaking turbines (>58%) burn billions per tick and empty hydro reservoirs.'}
                    </p>
                  </div>

                  <div className="desk-card p-3 space-y-1">
                    <div className="font-medium text-[#ededed]">
                      {lang === 'sv'
                        ? '2. Flaskhalsparadoxen & när du ska investera'
                        : '2. The bottleneck paradox & how to spend wisely'}
                    </div>
                    <p>
                      {lang === 'sv'
                        ? 'Du tjänar grundintäkter på överförd förbrukning plus flaskhalsintäkter när priset skiljer sig mellan norr och söder. Ironiskt nog blir kassan fetast när södra Sverige lider. Investera de tidiga miljarderna i Nätplan-projekt (t.ex. Nordsyd, Fasvridare, Havsvind SE4 och BESS) så att du både sänker SE4-priset långsiktigt och slipper elda olja i januari.'
                        : 'You earn steady transmission tariff revenue on served demand plus bottleneck spread income whenever Snitt 1/2/4 congest. Ironically, your vault grows fastest when Skåne hurts. Reinvest early bottleneck revenue into grid upgrades (Nordsyd, Phase Shifters, Baltic Wind, BESS) to permanently crush SE4 price spikes without burning oil in January.'}
                    </p>
                  </div>

                  <div className="desk-card p-3 space-y-1">
                    <div className="font-medium text-[#ededed]">
                      {lang === 'sv'
                        ? '3. Storförbrukare (Förbrukning-fliken) vs Karlshamn vs TSO:er'
                        : '3. Large-consumer caps vs. Karlshamn vs. neighboring TSOs'}
                    </div>
                    <p>
                      {lang === 'sv'
                        ? 'Vid pristoppar eller reaktorbortfall i SE3/SE4 är riktad nedreglering av storförbrukare ett starkt precisionsverktyg: det kapar omedelbart både förbrukning och lokalt spotpris utan att släcka bostadsområden (MFK). Men återställ storförbrukarna mot 100% när krisen lugnat sig, annars växer avbrottsersättningen och fackens kritik. Aktivera Nordisk PICASSO-pool (P) tidigt för större gratis aFRR och lägre EU-tryck.'
                        : 'During price spikes or SE3 reactor trips, cutting large industrial consumers on the Demand tab is a surgical tool: it immediately relieves Snitt congestion and drops SE3/SE4 spot prices without residential MFK blackouts. Restore industry toward 100% once stable to stop interruption payouts and union backlash. Enable Nordic PICASSO Pool (P) early for larger aFRR and lower EU fury.'}
                    </p>
                  </div>
                </>
              )}

              {guideTab === 'reserves' && (
                <>
                  <div className="desk-card p-3 space-y-1.5">
                    <div className="font-medium text-[#ededed]">
                      {lang === 'sv'
                        ? 'Svenska kraftnäts tre försvarslinjer (2026 års volymer)'
                        : 'SVK’s three-tier frequency defense (2026 volumes)'}
                    </div>
                    <p>
                      {lang === 'sv'
                        ? 'FCR-N (±226 MW) och FCR-D (+547/-528 MW) bromsar plötsliga störningar automatiskt. aFRR (+97/-124 MW, eller +240/-290 MW i PICASSO-pool) återställer frekvensen gradvis. När obalansen består, kolla ΔHz-raden för att se vilket elområde (SE1–SE4) som orsakar felet och agera där med zonens produktions-/förbrukningsreglage eller manuell mFRR (+1 300/-1 155 MW).'
                        : 'FCR-N (±226 MW) and FCR-D (+547/-528 MW) arrest sudden shocks automatically. aFRR (+97/-124 MW, or +240/-290 MW pooled via PICASSO) restores frequency smoothly. For sustained drift, check the ΔHz diagnostic bar to see which bidding zone (SE1–SE4) is driving it, then adjust that zone’s production/demand slider or dispatch manual mFRR (+1,300/-1,155 MW).'}
                    </p>
                  </div>

                  {/* Keyboard Shortcuts Cheat-Sheet */}
                  <div className="desk-well p-4 space-y-3">
                    <div className="flex items-center gap-2 text-xs font-medium text-[#ededed]">
                      <Keyboard className="w-4 h-4 stroke-[1.5] text-[#85858b]" />
                      <span>{lang === 'sv' ? 'Kortkommandon' : 'Desk shortcuts'}</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="text-[#a1a1a6]">
                          {lang === 'sv' ? 'Pausa / spela' : 'Pause / resume'}
                        </span>
                        <kbd className="desk-keycap">Space</kbd>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[#a1a1a6]">
                          {lang === 'sv' ? 'Hastighet 0.5x · 1x · 2x' : 'Speed 0.5x · 1x · 2x'}
                        </span>
                        <div className="flex gap-1">
                          <kbd className="desk-keycap">1</kbd>
                          <kbd className="desk-keycap">2</kbd>
                          <kbd className="desk-keycap">3</kbd>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[#a1a1a6]">
                          {lang === 'sv' ? 'Välj SE1–SE4' : 'Select SE1–SE4'}
                        </span>
                        <div className="flex gap-1">
                          <kbd className="desk-keycap">Q</kbd>
                          <kbd className="desk-keycap">W</kbd>
                          <kbd className="desk-keycap">E</kbd>
                          <kbd className="desk-keycap">R</kbd>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[#a1a1a6]">
                          {lang === 'sv'
                            ? 'Zonens produktion (Shift = förbrukning)'
                            : 'Zone production (Shift = demand cap)'}
                        </span>
                        <div className="flex gap-1">
                          <kbd className="desk-keycap">↑</kbd>
                          <kbd className="desk-keycap">↓</kbd>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[#a1a1a6]">
                          {lang === 'sv' ? 'mFRR ±150 MW · Nollställ' : 'mFRR ±150 MW · Reset'}
                        </span>
                        <div className="flex gap-1">
                          <kbd className="desk-keycap">+</kbd>
                          <kbd className="desk-keycap">-</kbd>
                          <kbd className="desk-keycap">0</kbd>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[#a1a1a6]">Karlshamnsverket</span>
                        <kbd className="desk-keycap">K</kbd>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[#a1a1a6]">
                          {lang === 'sv' ? 'PICASSO-pool · Ljud' : 'PICASSO pool · Audio'}
                        </span>
                        <div className="flex gap-1">
                          <kbd className="desk-keycap">P</kbd>
                          <kbd className="desk-keycap">M</kbd>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[#a1a1a6]">
                          {lang === 'sv' ? 'Språk · Logg · Manual' : 'Language · Log · Guide'}
                        </span>
                        <div className="flex gap-1">
                          <kbd className="desk-keycap">L</kbd>
                          <kbd className="desk-keycap">N</kbd>
                          <kbd className="desk-keycap">H</kbd>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="pt-1 flex justify-end shrink-0">
              <button
                type="button"
                onClick={() => setGuideOpen(false)}
                className="h-9 px-4 rounded-[8px] bg-[#ededed] hover:bg-white text-[#0f0f10] font-medium text-xs transition-colors duration-150 ease-desk cursor-pointer"
              >
                {lang === 'sv' ? 'Stäng handbok' : 'Return to desk'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CRISIS DILEMMAS & END-OF-SHIFT MODALS */}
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
