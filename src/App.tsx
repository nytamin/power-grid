import React, { useEffect, useState } from 'react';
import {
  Coins,
  Droplets,
  FastForward,
  Globe,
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
import { ProjectsAndQueuePanel } from './components/ProjectsAndQueuePanel';
import { SwedenMap } from './components/SwedenMap';
import { CHAPTERS } from './data/gameData';
import {
  appendNews,
  createInitialGameState,
  formatSimClock,
  getChapterForTick,
  recomputeInstantGridMetrics,
  stepSimulation,
} from './engine/simulation';
import { DilemmaChoice, GameState, Language, ReactorId, ZoneId } from './types';

export const App: React.FC = () => {
  const [lang, setLang] = useState<Language>('en');
  const [muted, setMuted] = useState<boolean>(false);
  const [selectedZone, setSelectedZone] = useState<ZoneId>('SE4');
  const [state, setState] = useState<GameState>(() => createInitialGameState());

  // Simulation Loop Timer
  useEffect(() => {
    if (state.speed === 0 || state.activeDilemma || (state.outcome !== 'playing' && state.outcome !== 'endless')) {
      return;
    }
    const intervalMs = state.speed === 2 ? 480 : 950;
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
  const campaignPct = Math.min(100, Math.round((state.tick / CHAPTERS[CHAPTERS.length - 1].endTick) * 100));

  const toggleMute = () => {
    sound.muted = !muted;
    setMuted(!muted);
  };

  // Operator Handlers
  const handleHydroNorth = (val: number) => {
    setState((prev) => recomputeInstantGridMetrics({ ...prev, hydroThrottleNorth: val }));
  };

  const handleHydroSouth = (val: number) => {
    setState((prev) => recomputeInstantGridMetrics({ ...prev, hydroThrottleSouth: val }));
  };

  const handleWindCurtail = (val: number) => {
    setState((prev) => recomputeInstantGridMetrics({ ...prev, windCurtailmentPct: val }));
  };

  const handleToggleReactor = (id: ReactorId) => {
    sound.breaker(true);
    setState((prev) => {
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
            : `${r.name} manually disconnected (-${r.capacityMW} MW)! Watch 50.00 Hz!`,
          sv: nextOnline
            ? `${r.name} faskopplades åter in i SE3 (+${r.capacityMW} MW).`
            : `${r.name} kopplades ur manuellt (-${r.capacityMW} MW)! Håll koll på 50,00 Hz!`,
        },
        nextOnline ? 'good' : 'warn'
      );
      return recomputeInstantGridMetrics({
        ...prev,
        news,
        reactors: {
          ...prev.reactors,
          [id]: { ...r, online: nextOnline },
        },
      });
    });
  };

  const handleToggleKarlshamn = () => {
    sound.breaker(true);
    setState((prev) => {
      const nextActive = !prev.karlshamnActive;
      const news = appendNews(
        prev.news,
        prev.tick,
        'KARLSHAMNSVERKET',
        {
          en: nextActive
            ? 'OIL BURNERS IGNITED IN BLEKINGE: +660 MW fossil reserve pouring into SE4 (70,000 L/tick)!'
            : 'Karlshamnsverket placed back in cold standby. Blekinge can breathe again.',
          sv: nextActive
            ? 'OLJEBRÄNNARNA TÄNDA I BLEKINGE: +660 MW tjockoljereserv trycks in i SE4!'
            : 'Karlshamnsverket satt i kallreserv. Rökmolnet över Blekinge lättar.',
        },
        nextActive ? 'warn' : 'info'
      );
      return recomputeInstantGridMetrics({ ...prev, karlshamnActive: nextActive, news });
    });
  };

  const handleToggleFlowBased = () => {
    sound.click(720);
    setState((prev) => {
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
      return recomputeInstantGridMetrics({
        ...prev,
        flowBasedActive: nextFB,
        nonIntuitiveTicks: 0,
        news,
      });
    });
  };

  const handleToggleGermanThrottle = () => {
    sound.breaker(false);
    setState((prev) => {
      const nextThrot = !prev.germanCableThrottle;
      const news = appendNews(
        prev.news,
        prev.tick,
        'ÖSTERSJÖKABELN',
        {
          en: nextThrot
            ? '"UNEXPECTED TECHNICAL MAINTENANCE" declared on German subsea cable! Export capped at 220 MW. Berlin & Brussels are furious!'
            : 'German export cable restored to full 1,400 MW capacity.',
          sv: nextThrot
            ? '"OFÖRUTSETT TEKNISKT UNDERHÅLL" på Tysklandskabeln! Exporten strypt till 220 MW. Berlin rasar!'
            : 'Tysklandskabeln öppnad till fulla 1 400 MW igen.',
        },
        nextThrot ? 'warn' : 'info'
      );
      return recomputeInstantGridMetrics({ ...prev, germanCableThrottle: nextThrot, news });
    });
  };

  const handleToggleKvartspris = () => {
    sound.click(500);
    setState((prev) => {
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
      return recomputeInstantGridMetrics({ ...prev, kvartsprisShockActive: nextK, news });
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

  const handleToggleBrownout = (zId: ZoneId) => {
    sound.breaker(true);
    setState((prev) => {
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
      return recomputeInstantGridMetrics({
        ...prev,
        news,
        zones: {
          ...prev.zones,
          [zId]: { ...prev.zones[zId], brownout: nextB },
        },
      });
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
        ' UPPHANDLING KLAR',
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
    setState((prev) => {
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
      return recomputeInstantGridMetrics({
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
      });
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
    setState((prev) => {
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
      return recomputeInstantGridMetrics({
        ...prev,
        ...restPatch,
        activeDilemma: null,
        news: nextNews,
      });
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

  return (
    <div className="min-h-screen scada-grid-bg flex flex-col">
      {/* TOP CONTROL ROOM COMMAND HEADER */}
      <header className="border-b border-slate-800 bg-slate-950/95 backdrop-blur sticky top-0 z-30">
        <div className="max-w-[1520px] mx-auto px-3 sm:px-5 py-2.5 flex flex-wrap items-center justify-between gap-3">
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
                  SUNDBYBERG SCADA v2026.12
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                {chapter.monthLabel[lang]} · <span className="text-slate-200 font-medium">{chapter.title[lang]}</span>
              </p>
            </div>
          </div>

          {/* Simulation Clock, Speed Controls, Audio & Language Switch */}
          <div className="flex flex-wrap items-center gap-2">
            {/* Campaign Progress Pill */}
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

            {/* Speed Buttons: Pause / 1x / 2x */}
            <div className="flex items-center bg-slate-900 border border-slate-800 rounded-lg p-0.5">
              <button
                type="button"
                onClick={() => setState((p) => ({ ...p, speed: 0 }))}
                className={`px-2 py-1 rounded text-xs font-mono flex items-center gap-1 cursor-pointer ${
                  state.speed === 0 ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
                }`}
                title="Pause"
              >
                <Pause className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setState((p) => ({ ...p, speed: 1 }))}
                className={`px-2 py-1 rounded text-xs font-mono flex items-center gap-1 cursor-pointer ${
                  state.speed === 1 ? 'bg-sky-400 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
                }`}
                title="1x Normal Speed"
              >
                <Play className="w-3.5 h-3.5" /> 1x
              </button>
              <button
                type="button"
                onClick={() => setState((p) => ({ ...p, speed: 2 }))}
                className={`px-2 py-1 rounded text-xs font-mono flex items-center gap-1 cursor-pointer ${
                  state.speed === 2 ? 'bg-emerald-400 text-slate-950 font-bold' : 'text-slate-400 hover:text-white'
                }`}
                title="2x Fast Speed"
              >
                <FastForward className="w-3.5 h-3.5" /> 2x
              </button>
            </div>

            {/* Language Switch EN / SV */}
            <button
              type="button"
              onClick={() => {
                sound.click(740);
                setLang((l) => (l === 'en' ? 'sv' : 'en'));
              }}
              className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 hover:border-sky-400 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              title="Switch Language (English / Svenska)"
            >
              <Globe className="w-3.5 h-3.5 text-sky-400" />
              <span>{lang === 'en' ? '🇬🇧 EN → 🇸🇪 SV' : '🇸🇪 SV → 🇬🇧 EN'}</span>
            </button>

            {/* Mute Toggle */}
            <button
              type="button"
              onClick={toggleMute}
              className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-600 text-slate-300 cursor-pointer"
              title={muted ? 'Unmute SCADA Audio' : 'Mute SCADA Audio'}
            >
              {muted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
            </button>

            {/* Reset Shift */}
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
      <main className="max-w-[1520px] w-full mx-auto px-3 sm:px-5 py-3.5 flex-1 flex flex-col gap-3.5">
        {/* TOP KPI STRIP: Bottleneck Billions, Public Approval, EU/ACER Fury, Hydro Reservoirs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5">
          {/* 1. Flaskhalskassan */}
          <div className="scada-panel rounded-xl p-3 flex items-center justify-between">
            <div>
              <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold flex items-center gap-1">
                <Coins className="w-3.5 h-3.5 text-amber-400" />
                {lang === 'sv' ? 'Flaskhalsintäkter (Kassan)' : 'Bottleneck Vault (SVK)'}
              </div>
              <div className="font-mono text-xl font-extrabold text-amber-300 mt-0.5">
                {state.bottleneckMdr.toFixed(1)} <span className="text-xs font-normal">Mdr kr</span>
              </div>
              <div className="text-[10px] font-mono text-emerald-400">
                +{state.bottleneckRatePerTick.toFixed(2)} Mdr/tick {lang === 'sv' ? 'från prisskillnader' : 'from congestion'}
              </div>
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
              {lang === 'sv'
                ? 'Vid 0% får du sparken av energiministern!'
                : 'At 0% the Energy Minister fires you on live TV!'}
            </div>
          </div>

          {/* 3. EU / ACER Vrede */}
          <div className="scada-panel rounded-xl p-3">
            <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
              <span className="flex items-center gap-1">
                <Scale className="w-3.5 h-3.5 text-sky-400" />
                {lang === 'sv' ? 'EU / ACER-Vrede (Bryssel)' : 'EU / ACER Audit Fury'}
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
              {lang === 'sv'
                ? 'Stiger om du smygstryper Tysklandskabeln (100% = EU-tvång!)'
                : 'Rises when throttling German exports (100% = EU takeover!)'}
            </div>
          </div>

          {/* 4. Norrlands Vattenmagasin */}
          <div className="scada-panel rounded-xl p-3">
            <div className="flex items-center justify-between text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
              <span className="flex items-center gap-1">
                <Droplets className="w-3.5 h-3.5 text-cyan-400" />
                {lang === 'sv' ? 'Svenska Vattenmagasin' : 'Hydro Reservoir Level'}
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
              {lang === 'sv'
                ? 'Töm inte älvarna före januaris Dunkelflaute!'
                : 'Save enough water for January\'s Dunkelflaute!'}
            </div>
          </div>
        </div>

        {/* SACRED 50.00 Hz FREQUENCY TELEMETRY BAR */}
        <FrequencyGauge
          frequencyHz={state.frequencyHz}
          freqHistory={state.freqHistory}
          dangerTicks={state.frequencyDangerTicks}
          totalGenMW={state.totalGenMW}
          totalDemandMW={state.totalDemandMW}
          totalExportMW={state.totalExportMW}
          inertiaScore={state.inertiaScore}
          bessAutoMW={state.bessAutoMW}
          lang={lang}
        />

        {/* MAIN 3-COLUMN CONTROL ROOM WORKSPACE */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-start">
          {/* LEFT (4 cols): Dispatch Sliders, Nuclear, Karlshamnsverket & Dirty Tricks */}
          <div className="lg:col-span-4">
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
            />
          </div>

          {/* CENTER (5 cols): Interactive Sweden SE1–SE4 Grid Map & Bottleneck Corridors */}
          <div className="lg:col-span-5 h-full">
            <SwedenMap
              zones={state.zones}
              corridors={state.corridors}
              reactors={state.reactors}
              weatherId={state.weatherId}
              karlshamnActive={state.karlshamnActive}
              selectedZone={selectedZone}
              onSelectZone={setSelectedZone}
              onToggleBrownout={handleToggleBrownout}
              lang={lang}
            />
          </div>

          {/* RIGHT (3 cols): Grid Upgrades, Connection Queue & Field Manual */}
          <div className="lg:col-span-3 h-full">
            <ProjectsAndQueuePanel
              projects={state.projects}
              applicants={state.applicants}
              bottleneckMdr={state.bottleneckMdr}
              moratoriumTicks={state.moratoriumTicks}
              lang={lang}
              onStartProject={handleStartProject}
              onAcceptApplicant={handleAcceptApplicant}
              onRejectApplicant={handleRejectApplicant}
              onTriggerMoratorium={handleTriggerMoratorium}
            />
          </div>
        </div>

        {/* BOTTOM LIVE SATIRICAL NEWS WIRE ("KVÄLLSPRESSEN & DRIFTLOGG") */}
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
                    <span className={`text-[9.5px] font-mono font-bold px-1.5 py-0.5 rounded border ${badgeStyle}`}>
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
