import {
  CHAPTERS,
  createInitialCorridors,
  createInitialReactors,
  createInitialZones,
  INITIAL_APPLICANTS,
  INITIAL_PROJECTS,
  SCRIPTED_DILEMMAS,
  WEATHER_PROFILES,
} from '../data/gameData';
import {
  Bilingual,
  GameState,
  NewsItem,
  WeatherId,
  ZoneId,
} from '../types';

export function getChapterForTick(tick: number) {
  for (let i = CHAPTERS.length - 1; i >= 0; i--) {
    if (tick >= CHAPTERS[i].startTick) {
      return CHAPTERS[i];
    }
  }
  return CHAPTERS[0];
}

export function formatSimClock(tick: number): string {
  const ch = getChapterForTick(tick);
  const day = Math.min(28, 1 + Math.floor((tick - ch.startTick) * 0.55));
  const hour = (tick * 3 + 7) % 24;
  const quarter = (tick * 15) % 60;
  const hh = String(hour).padStart(2, '0');
  const mm = String(quarter).padStart(2, '0');
  return `D${day} ${hh}:${mm}`;
}

export function createInitialGameState(): GameState {
  const initialNews: NewsItem[] = [
    {
      id: 'init-1',
      timeLabel: 'D1 07:00',
      outlet: 'SVENSKA KRAFTNÄT',
      severity: 'info',
      headline: {
        en: 'SHIFT START IN SUNDBYBERG: Target 50.00 Hz. Bottleneck account holds 64.0 billion SEK ("Hands off, Brussels!").',
        sv: 'SKIFTSTART I SUNDBYBERG: Håll 50,00 Hz. På kontot ligger 64,0 miljarder i flaskhalsintäkter ("Rör inte, Bryssel!").',
      },
    },
    {
      id: 'init-2',
      timeLabel: 'D1 07:00',
      outlet: 'NORD POOL',
      severity: 'info',
      headline: {
        en: '15-minute spot pricing (Kvartspris) is live! Villa owners are nervously watching their heat-pump apps.',
        sv: 'Kvartspris och effektavgifter är igång! Villaägarna stirrar nervöst på sina el-appar.',
      },
    },
  ];

  const baseState: GameState = {
    tick: 0,
    speed: 1,
    outcome: 'playing',
    endlessMode: false,

    frequencyHz: 50.0,
    frequencyDangerTicks: 0,
    totalGenMW: 22274,
    totalDemandMW: 21050,
    totalExportMW: 750,
    inertiaScore: 0.88,

    hydroThrottleNorth: 48,
    hydroThrottleSouth: 55,
    windCurtailmentPct: 0,
    karlshamnActive: false,
    flowBasedActive: true,
    germanCableThrottle: false,
    kvartsprisShockActive: false,
    moratoriumTicks: 0,

    hydroReservoirPct: 78,
    bottleneckMdr: 64.0,
    bottleneckRatePerTick: 0.25,
    publicApproval: 76,
    euFury: 18,
    oilBurnedLiters: 0,
    bessAutoMW: 0,

    weatherId: 'normal_autumn',
    nonIntuitiveTicks: 0,
    reactors: createInitialReactors(),
    zones: createInitialZones(),
    corridors: createInitialCorridors(),
    applicants: [...INITIAL_APPLICANTS],
    projects: INITIAL_PROJECTS.map((p) => ({ ...p })),
    activeDilemma: null,
    triggeredEvents: [],
    news: initialNews,
    freqHistory: Array(36).fill(50.0),
  };

  return recomputeInstantGridMetrics(baseState);
}

/**
 * Recomputes zonal generation, demand, corridor flows, and spot prices immediately
 * whenever the player moves a slider or flips a breaker (even while paused!).
 */
export function recomputeInstantGridMetrics(state: GameState): GameState {
  const weather = WEATHER_PROFILES[state.weatherId];
  const valveUpgraded =
    state.projects.find((p) => p.id === 'oskarshamn-valve-upgrade')?.status === 'completed';
  const smrBuilt =
    state.projects.find((p) => p.id === 'smr-press-conference')?.status === 'completed';
  const nordSydBuilt =
    state.projects.find((p) => p.id === 'nordsyd-paketet')?.status === 'completed';
  const offshoreWindBuilt =
    state.projects.find((p) => p.id === 'baltic-offshore-wind')?.status === 'completed';

  const reservoirPenalty = state.hydroReservoirPct <= 2 ? 0.15 : state.hydroReservoirPct < 12 ? 0.65 : 1.0;
  const curtailMult = 1 - state.windCurtailmentPct / 100;
  const residentialTariffMult = state.kvartsprisShockActive ? 0.86 : 1.0;

  // Nuclear MW in SE3
  let se3Nuclear = 0;
  let activeReactors = 0;
  (Object.keys(state.reactors) as Array<keyof typeof state.reactors>).forEach((rId) => {
    const r = state.reactors[rId];
    if (r.online && r.faultTicks === 0) {
      se3Nuclear += r.capacityMW + (valveUpgraded ? 150 : 0);
      activeReactors++;
    }
  });

  const zones = { ...state.zones };
  const zoneOrder: ZoneId[] = ['SE1', 'SE2', 'SE3', 'SE4'];

  for (const zId of zoneOrder) {
    const z = { ...zones[zId] };
    const isNorth = zId === 'SE1' || zId === 'SE2';
    const hydroPct = (isNorth ? state.hydroThrottleNorth : state.hydroThrottleSouth) / 100;

    const effectiveWindMax =
      z.windMaxMW + (zId === 'SE4' && offshoreWindBuilt ? 1800 : 0);

    z.genHydroMW = Math.round(z.hydroMaxMW * hydroPct * reservoirPenalty);
    z.genWindMW = Math.round(effectiveWindMax * weather.windFactor[zId] * curtailMult);
    z.genNuclearMW = zId === 'SE3' ? se3Nuclear : zId === 'SE4' && smrBuilt ? 300 : 0;
    z.genThermalMW = zId === 'SE4' && state.karlshamnActive ? 660 : 0;

    const rawBase = z.baseDemandMW * weather.demandMultiplier * residentialTariffMult;
    const totalBeforeBrownout = rawBase + z.addedIndustrialMW;
    z.demandMW = Math.round(z.brownout ? totalBeforeBrownout * 0.66 : totalBeforeBrownout);

    zones[zId] = z;
  }

  // Corridor limits
  const flowBoost = state.flowBasedActive ? 1.15 : 1.0;
  const corridors = { ...state.corridors };

  corridors.SNITT1 = {
    ...corridors.SNITT1,
    currentLimitMW: Math.round(corridors.SNITT1.baseLimitMW * flowBoost),
  };
  corridors.SNITT2 = {
    ...corridors.SNITT2,
    currentLimitMW: Math.round(
      (corridors.SNITT2.baseLimitMW + (nordSydBuilt ? 1600 : 0)) * flowBoost
    ),
  };
  corridors.SNITT4 = {
    ...corridors.SNITT4,
    currentLimitMW: Math.round(
      (corridors.SNITT4.baseLimitMW + (nordSydBuilt ? 900 : 0)) * flowBoost
    ),
  };
  corridors.BALTIC = {
    ...corridors.BALTIC,
    currentLimitMW: state.germanCableThrottle ? 220 : corridors.BALTIC.baseLimitMW,
  };

  // Calculate North -> South physical cascades
  const se1LocalGen = zones.SE1.genHydroMW + zones.SE1.genWindMW + zones.SE1.genNuclearMW + zones.SE1.genThermalMW;
  const se1Surplus = se1LocalGen - zones.SE1.demandMW;
  const flow1 = Math.max(-corridors.SNITT1.currentLimitMW, Math.min(corridors.SNITT1.currentLimitMW, se1Surplus));
  corridors.SNITT1.flowMW = Math.round(flow1);
  corridors.SNITT1.congested = Math.abs(flow1) >= corridors.SNITT1.currentLimitMW * 0.96;
  corridors.SNITT1.nonIntuitiveGlitch = false;

  const se2LocalGen = zones.SE2.genHydroMW + zones.SE2.genWindMW;
  const se2Available = se2LocalGen + flow1 - zones.SE2.demandMW;
  const flow2 = Math.max(-corridors.SNITT2.currentLimitMW, Math.min(corridors.SNITT2.currentLimitMW, se2Available));
  corridors.SNITT2.flowMW = Math.round(flow2);
  corridors.SNITT2.congested = Math.abs(flow2) >= corridors.SNITT2.currentLimitMW * 0.95;
  corridors.SNITT2.nonIntuitiveGlitch = false;

  const se3LocalGen = zones.SE3.genHydroMW + zones.SE3.genWindMW + zones.SE3.genNuclearMW;
  const se3NetAfterOwn = se3LocalGen + flow2 - zones.SE3.demandMW;

  // How much does SE4 + Baltic Cable want from SE3?
  const se4LocalGen = zones.SE4.genHydroMW + zones.SE4.genWindMW + zones.SE4.genNuclearMW + zones.SE4.genThermalMW;
  const balticExportMW = Math.min(corridors.BALTIC.currentLimitMW, weather.euPullMW);
  corridors.BALTIC.flowMW = Math.round(balticExportMW);
  corridors.BALTIC.congested = balticExportMW >= corridors.BALTIC.currentLimitMW * 0.95;

  const se4NeedFromNorth = Math.max(0, zones.SE4.demandMW + balticExportMW - se4LocalGen);

  let flow4: number;
  if (state.nonIntuitiveTicks > 0 && state.flowBasedActive) {
    // Satirical Flow-Based "Non-intuitive flow": power flows BACKWARDS from starving SE4 to SE3!
    flow4 = -480;
    corridors.SNITT4.nonIntuitiveGlitch = true;
    corridors.SNITT4.congested = true;
  } else {
    // SE3 passes power south toward SE4, up to SNITT4 capacity (even sharing tight reserve!)
    const maxPushableFromSE3 = Math.max(
      -1200,
      Math.min(corridors.SNITT4.currentLimitMW, Math.max(se4NeedFromNorth, se3NetAfterOwn * 0.65))
    );
    flow4 = maxPushableFromSE3;
    corridors.SNITT4.nonIntuitiveGlitch = false;
    corridors.SNITT4.congested = Math.abs(flow4) >= corridors.SNITT4.currentLimitMW * 0.94;
  }
  corridors.SNITT4.flowMW = Math.round(flow4);

  // Net transfers & Zonal Spot Prices (öre/kWh)
  zones.SE1.netTransferMW = Math.round(-flow1);
  zones.SE2.netTransferMW = Math.round(flow1 - flow2);
  zones.SE3.netTransferMW = Math.round(flow2 - flow4);
  zones.SE4.netTransferMW = Math.round(flow4 - balticExportMW);

  // Realistic & punchy spot price calculation showing North-South decoupling!
  const se1TrappedSurplus = se1Surplus - flow1;
  let p1 = 24 - Math.round(se1TrappedSurplus / 95) - (weather.id === 'atlantic_storm' ? 28 : 0);
  p1 = Math.max(-24, Math.min(240, p1));

  const se2TrappedSurplus = se2Available - flow2;
  let p2 = corridors.SNITT1.congested ? p1 + 12 : p1 + 3;
  p2 -= Math.round(se2TrappedSurplus / 160);
  p2 = Math.max(-20, Math.min(280, p2));

  const se3Balance = se3LocalGen + flow2 - flow4 - zones.SE3.demandMW;
  let p3: number;
  if (!corridors.SNITT2.congested && se3Balance >= -150) {
    // Coupled with SE2! Cheap northern hydro keeps Stockholm affordable
    p3 = p2 + 9;
  } else {
    // Decoupled from North! Price jumps with deficit and European pull
    const deficitFactor = Math.max(0, -se3Balance) * 0.16;
    p3 = Math.round(78 + deficitFactor + weather.euPriceOre * 0.28);
  }
  p3 = Math.max(-12, Math.min(1150, p3));

  const se4Balance = se4LocalGen + flow4 - balticExportMW - zones.SE4.demandMW;
  let p4: number;
  if (!corridors.SNITT4.congested && se4Balance >= -80 && state.germanCableThrottle) {
    p4 = p3 + 12;
  } else {
    const se4Deficit = Math.max(0, -se4Balance);
    const euCoupling = state.germanCableThrottle ? 0.22 : 0.72;
    p4 = Math.round(
      Math.max(p3 + 14, p3 * 0.55 + weather.euPriceOre * euCoupling + se4Deficit * 0.24)
    );
    if (corridors.SNITT4.nonIntuitiveGlitch) {
      p4 += 190;
    }
  }
  p4 = Math.max(-15, Math.min(1490, p4));

  zones.SE1.spotPriceOre = p1;
  zones.SE2.spotPriceOre = p2;
  zones.SE3.spotPriceOre = p3;
  zones.SE4.spotPriceOre = p4;

  zones.SE1.unmetDemandMW = Math.max(0, -Math.round(se1LocalGen + zones.SE1.netTransferMW - zones.SE1.demandMW));
  zones.SE2.unmetDemandMW = Math.max(0, -Math.round(se2LocalGen + zones.SE2.netTransferMW - zones.SE2.demandMW));
  zones.SE3.unmetDemandMW = Math.max(0, -Math.round(se3Balance));
  zones.SE4.unmetDemandMW = Math.max(0, -Math.round(se4Balance));

  const totalGenMW =
    se1LocalGen + se2LocalGen + se3LocalGen + se4LocalGen;
  const totalDemandMW =
    zones.SE1.demandMW + zones.SE2.demandMW + zones.SE3.demandMW + zones.SE4.demandMW;

  // Inertia score (Svängmassa): Nuclear + Hydro synchronous turbines keep grid stiff!
  const hydroTotal = zones.SE1.genHydroMW + zones.SE2.genHydroMW + zones.SE3.genHydroMW + zones.SE4.genHydroMW;
  const inertiaScore = Math.min(
    1.0,
    Math.max(0.25, (activeReactors * 0.19) + (hydroTotal / 18000) * 0.42)
  );

  // Bottleneck revenue per tick: proportional to |Flow * (Price_to - Price_from)|!
  const spread12 = Math.abs(corridors.SNITT1.flowMW) * Math.max(0, p2 - p1);
  const spread23 = Math.abs(corridors.SNITT2.flowMW) * Math.max(0, p3 - p2);
  const spread34 = Math.abs(corridors.SNITT4.flowMW) * Math.max(0, p4 - p3);
  const spreadEU = Math.abs(corridors.BALTIC.flowMW) * Math.max(0, weather.euPriceOre - p4);
  const rawCongestionRevenue = (spread12 + spread23 + spread34 + spreadEU) / 1_650_000;
  const bottleneckRatePerTick = Number(Math.min(1.6, Math.max(0.03, rawCongestionRevenue)).toFixed(2));

  return {
    ...state,
    zones,
    corridors,
    totalGenMW,
    totalDemandMW,
    totalExportMW: Math.round(balticExportMW),
    inertiaScore: Number(inertiaScore.toFixed(2)),
    bottleneckRatePerTick,
  };
}

export function appendNews(
  news: NewsItem[],
  tick: number,
  outlet: string,
  headline: Bilingual,
  severity: NewsItem['severity'] = 'info'
): NewsItem[] {
  const item: NewsItem = {
    id: `news-${tick}-${Math.random().toString(36).slice(2, 6)}`,
    timeLabel: formatSimClock(tick),
    outlet,
    headline,
    severity,
  };
  return [item, ...news].slice(0, 28);
}

/**
 * Advances the grid simulation by 1 tick.
 */
export function stepSimulation(prev: GameState): GameState {
  if (prev.outcome !== 'playing' && prev.outcome !== 'endless') {
    return prev;
  }
  if (prev.activeDilemma) {
    // Pause tick clock while an urgent Sundbyberg telex decision is open
    return prev;
  }

  let s = { ...prev, tick: prev.tick + 1 };
  let news = [...s.news];

  // 1. Chapter transitions & scheduled weather shifts
  const prevChapter = getChapterForTick(prev.tick);
  const nextChapter = getChapterForTick(s.tick);

  if (nextChapter.index !== prevChapter.index) {
    s.weatherId = nextChapter.defaultWeather;
    news = appendNews(news, s.tick, 'KONTROLLRUMMET', nextChapter.title, 'warn');
  }

  // Dynamic intra-chapter weather twists so the player actively adapts!
  if (s.tick === 20) {
    s.weatherId = 'atlantic_storm';
    news = appendNews(
      news,
      s.tick,
      'SMHI KLASS 2-VARNING',
      {
        en: 'STORM WARNING: Atlantic gale hits Sweden! Wind power surges toward 95% — curtail wind or cut hydro before frequency passes 50.50 Hz!',
        sv: 'SMHI STORMVARNING: Orkanbyar trycker upp vindkraften till 95%! Dra ner vattenkraften eller spilla vind innan frekvensen spränger 50,50 Hz!',
      },
      'warn'
    );
  } else if (s.tick === 36) {
    s.weatherId = 'normal_autumn';
  } else if (s.tick === 116) {
    s.weatherId = 'christmas_peak';
    news = appendNews(
      news,
      s.tick,
      'TV4 JULVÄDRET',
      {
        en: 'CHRISTMAS EVE 15:00: Kalle Anka begins! 3.8 million ovens & saunas turn on simultaneously!',
        sv: 'JULAFTON KL 15:00: Kalle Anka startar! 3,8 miljoner julskinkeugnar och bastuaggregat slås på samtidigt!',
      },
      'crisis'
    );
  } else if (s.endlessMode && s.tick % 22 === 0) {
    const pool: WeatherId[] = [
      'normal_autumn',
      'atlantic_storm',
      'polar_cold',
      'christmas_peak',
      'dunkelflaute',
      'continental_crisis',
    ];
    const nextW = pool[Math.floor(Math.random() * pool.length)];
    s.weatherId = nextW;
    news = appendNews(
      news,
      s.tick,
      'SMHI PROGNOS',
      {
        en: `Weather front shift: ${WEATHER_PROFILES[nextW].name.en}`,
        sv: `Nytt väderläge över landet: ${WEATHER_PROFILES[nextW].name.sv}`,
      },
      'info'
    );
  }

  // 2. Tick down reactor repairs, moratorium, and Flow-Based non-intuitive spasms
  const reactors = { ...s.reactors };
  (Object.keys(reactors) as Array<keyof typeof reactors>).forEach((rId) => {
    const r = reactors[rId];
    if (r.faultTicks > 0) {
      const nextFault = r.faultTicks - 1;
      reactors[rId] = {
        ...r,
        faultTicks: nextFault,
        online: nextFault === 0 ? true : r.online,
        faultReason: nextFault === 0 ? undefined : r.faultReason,
      };
      if (nextFault === 0) {
        news = appendNews(
          news,
          s.tick,
          'STRÅLSÄKERHETSMYNDIGHETEN',
          {
            en: `${r.name} synchronized back onto the 400 kV grid (+${r.capacityMW} MW)!`,
            sv: `${r.name} är återfaskopplad på stamnätet (+${r.capacityMW} MW)!`,
          },
          'good'
        );
      }
    }
  });
  s.reactors = reactors;

  if (s.moratoriumTicks > 0) {
    s.moratoriumTicks -= 1;
  }

  if (s.nonIntuitiveTicks > 0) {
    s.nonIntuitiveTicks -= 1;
  } else if (s.flowBasedActive && s.tick > 10 && Math.random() < 0.045) {
    s.nonIntuitiveTicks = 5;
    news = appendNews(
      news,
      s.tick,
      'NORDIC RCC ALGORITM',
      {
        en: 'NON-INTUITIVE FLOW! The Flow-Based matrix decided to pump 480 MW NORTHWARD out of expensive SE4 "to relieve a transformer in Belgium".',
        sv: 'ICKE-INTUITIVT FLÖDE! Den flödesbaserade algoritmen skickar just nu 480 MW FRÅN dyra SE4 norrut "för att avlasta en transformator i Belgien".',
      },
      'warn'
    );
  }

  // 3. Advance Grid Projects under construction
  const radarProtected =
    s.projects.find((p) => p.id === 'radar-bribe-package')?.status === 'completed';

  s.projects = s.projects.map((proj) => {
    if (proj.status !== 'building') return proj;
    const nextProgress = proj.progressTicks + 1;
    if (nextProgress < proj.durationTicks) {
      return { ...proj, progressTicks: nextProgress };
    }

    // Completed! Check ironic twists
    if (proj.id === 'baltic-offshore-wind' && !radarProtected && Math.random() < 0.55) {
      news = appendNews(
        news,
        s.tick,
        'FÖRSVARSMAKTEN / REGERINGEN',
        {
          en: 'PERMIT REJECTED! Armed Forces vetoed your Baltic Offshore Wind Park on opening day — degrades submarine radar warning time by 0.4 seconds! (Buy Radar Co-Existence Package to unlock!)',
          sv: 'AVSLAG FRÅN REGERINGEN! Försvarsmakten stoppar din havsvindpark i sista sekund p.g.a. ubåtsradarn! (Bygg Marinens Radar-kompensation för att häva stoppet!)',
        },
        'crisis'
      );
      return {
        ...proj,
        progressTicks: proj.durationTicks,
        status: 'vetoed',
        vetoReason: {
          en: 'Blocked by Navy Radar Veto (Build Radar Package to un-veto!)',
          sv: 'Stoppad av Försvarsmakten (Bygg Radar-kompensation för att häva!)',
        },
      };
    }

    if (proj.id === 'bess-svangmassa') {
      s.bessAutoMW += 800;
    }
    if (proj.id === 'smr-press-conference') {
      s.publicApproval = Math.min(100, s.publicApproval + 18);
    }

    news = appendNews(
      news,
      s.tick,
      'NÄTUTVECKLING',
      {
        en: `PROJECT COMMISSIONED: ${proj.title.en}`,
        sv: `PROJEKT I DRIFT: ${proj.title.sv}`,
      },
      'good'
    );
    return { ...proj, progressTicks: proj.durationTicks, status: 'completed' };
  });

  // If radar package just completed, automatically un-veto Baltic offshore wind if it was vetoed!
  const radarNowDone =
    s.projects.find((p) => p.id === 'radar-bribe-package')?.status === 'completed';
  if (radarNowDone) {
    s.projects = s.projects.map((p) => {
      if (p.id === 'baltic-offshore-wind' && p.status === 'vetoed') {
        news = appendNews(
          news,
          s.tick,
          'FÖRSVARSMAKTEN',
          {
            en: 'RADAR COMPROMISE SIGNED: Navy clears Baltic Offshore Wind (+1,800 MW online in SE4)!',
            sv: 'RADARKOMPROMISS KLAR: Marinen släpper fram den havsbaserade vindkraften i SE4 (+1 800 MW)!',
          },
          'good'
        );
        return { ...p, status: 'completed', vetoReason: undefined };
      }
      return p;
    });
  }

  // 4. Recompute electrical flows & zonal spot prices
  s = recomputeInstantGridMetrics({ ...s, news });

  // 5. Frequency physics (50.00 Hz) with BESS damping & synchronous inertia
  const rawImbalanceMW = s.totalGenMW - (s.totalDemandMW + s.totalExportMW);
  let effectiveImbalanceMW = rawImbalanceMW;
  if (s.bessAutoMW > 0) {
    if (Math.abs(rawImbalanceMW) <= s.bessAutoMW) {
      effectiveImbalanceMW = 0;
    } else {
      effectiveImbalanceMW =
        rawImbalanceMW > 0 ? rawImbalanceMW - s.bessAutoMW : rawImbalanceMW + s.bessAutoMW;
    }
  }

  // Primary frequency governor droop settles steady-state offset proportionally to imbalance
  const gridStiffnessMWPerHz = 4200 + s.inertiaScore * 3800; // ~5,150 to 8,000 MW/Hz
  const targetFreq = 50.0 + effectiveImbalanceMW / gridStiffnessMWPerHz;
  const responseRate = 0.48 - s.inertiaScore * 0.2; // Low inertia = faster frequency swings!
  const jitter = (Math.random() - 0.5) * 0.012;
  const nextFreq = Number(
    Math.max(48.8, Math.min(51.2, s.frequencyHz + (targetFreq - s.frequencyHz) * responseRate + jitter)).toFixed(3)
  );
  s.frequencyHz = nextFreq;
  s.freqHistory = [...s.freqHistory.slice(1), nextFreq];

  // 6. Resource & Macro updates
  // Hydro reservoir drain (North + South hydro usage vs slow snowmelt/inflow)
  const hydroGenTotal =
    s.zones.SE1.genHydroMW + s.zones.SE2.genHydroMW + s.zones.SE3.genHydroMW + s.zones.SE4.genHydroMW;
  const hydroDrain = (hydroGenTotal / 15400) * 0.34 - 0.09; // ~0.12% to 0.25% per tick at heavy load
  s.hydroReservoirPct = Number(Math.max(0, Math.min(100, s.hydroReservoirPct - hydroDrain)).toFixed(1));

  // Bottleneck revenues MINUS operating costs (Karlshamn oil + FCR ancillary balancing)
  let cashDelta = s.bottleneckRatePerTick;
  if (s.karlshamnActive) {
    cashDelta -= 0.22; // Heavy bunker oil & emissions allowances aren't cheap!
    s.oilBurnedLiters += 70_000;
  }
  if (Math.abs(s.frequencyHz - 50.0) > 0.16) {
    cashDelta -= 0.18; // Expensive emergency FCR-D ancillary reserves!
  }
  s.bottleneckMdr = Number(Math.max(0, s.bottleneckMdr + cashDelta).toFixed(2));

  // Public Approval (Folkets Tålamod)
  let approvalDelta = 0;
  const se4Price = s.zones.SE4.spotPriceOre;
  const se3Price = s.zones.SE3.spotPriceOre;

  if (se4Price > 550 || se3Price > 420) {
    approvalDelta -= 1.05;
  } else if (se4Price > 300 || se3Price > 220) {
    approvalDelta -= 0.45;
  } else if (se4Price < 130 && se3Price < 95) {
    approvalDelta += 0.32;
  }

  if (s.kvartsprisShockActive) {
    approvalDelta -= 0.38;
  }

  const activeBrownouts = (['SE1', 'SE2', 'SE3', 'SE4'] as ZoneId[]).filter(
    (z) => s.zones[z].brownout
  ).length;
  if (activeBrownouts > 0) {
    approvalDelta -= activeBrownouts * 1.45;
  }

  s.publicApproval = Number(Math.max(0, Math.min(100, s.publicApproval + approvalDelta)).toFixed(1));

  // EU / ACER Fury
  let euDelta = -0.18; // decays slowly when compliant
  if (s.germanCableThrottle) {
    euDelta = 1.15; // Brussels HATES fake technical maintenance on export cables!
  }
  if (!s.flowBasedActive) {
    euDelta += 0.35; // ACER wants Flow-Based kept online
  }
  s.euFury = Number(Math.max(0, Math.min(100, s.euFury + euDelta)).toFixed(1));

  // 7. Satirical Reactive Tabloid Headlines (when extreme prices/oil happen)
  if (s.tick % 17 === 0) {
    if (s.karlshamnActive) {
      news = appendNews(
        news,
        s.tick,
        'BLT / KLIMATKOLLEN',
        {
          en: `FOSSIL SUPERPOWER: Karlshamnsverket has burned ${(s.oilBurnedLiters / 1000).toFixed(0)}k liters of heavy oil — Blekinge smells like a 1974 ferry!`,
          sv: `FOSSILFRIA FÖREGÅNGSLANDET: Karlshamnsverket har nu eldat ${(s.oilBurnedLiters / 1000).toFixed(0)} 000 liter tjockolja — hela Blekinge luktar Finlandsfärja från 1974!`,
        },
        'warn'
      );
    } else if (se4Price >= 500 && s.zones.SE1.spotPriceOre <= 25) {
      news = appendNews(
        news,
        s.tick,
        'KVÄLLSPOSTEN CHOCK',
        {
          en: `DIVIDED NATION: Malmö pays ${se4Price} öre/kWh to boil pasta while Luleå heats driveways at ${s.zones.SE1.spotPriceOre} öre/kWh!`,
          sv: `KLYFTAN: Malmö betalar ${se4Price} öre/kWh för att koka makaroner medan Luleå värmer garageuppfarten för ${s.zones.SE1.spotPriceOre} öre/kWh!`,
        },
        'crisis'
      );
    } else if (s.zones.SE1.spotPriceOre < 0) {
      news = appendNews(
        news,
        s.tick,
        'NORRLÄNDSKA SOCIALDEMOKRATEN',
        {
          en: `MINUS PRICES IN SE1 (${s.zones.SE1.spotPriceOre} öre): Kiruna man paid 42 SEK to leave two saunas and a waffle iron running!`,
          sv: `MINUSPRIS I SE1 (${s.zones.SE1.spotPriceOre} öre): Kirunabo fick 42 kr betalt för att köra dubbla bastuaggregat och våffeljärn!`,
        },
        'info'
      );
    }
  }

  // 8. Scripted Crisis Dilemmas (Sundbyberg Telex)
  const valveUpgraded =
    s.projects.find((p) => p.id === 'oskarshamn-valve-upgrade')?.status === 'completed';

  if (s.tick === 62 && !s.triggeredEvents.includes('datacenter_stampede_dec')) {
    s.activeDilemma = SCRIPTED_DILEMMAS.datacenter_stampede_dec;
    s.triggeredEvents = [...s.triggeredEvents, 'datacenter_stampede_dec'];
  } else if (s.tick === 88 && !valveUpgraded && !s.triggeredEvents.includes('ringhals_jellyfish')) {
    s.activeDilemma = SCRIPTED_DILEMMAS.ringhals_jellyfish;
    s.triggeredEvents = [...s.triggeredEvents, 'ringhals_jellyfish'];
  } else if (s.tick === 152 && !valveUpgraded && !s.triggeredEvents.includes('oskarshamn_valve_january')) {
    s.activeDilemma = SCRIPTED_DILEMMAS.oskarshamn_valve_january;
    s.triggeredEvents = [...s.triggeredEvents, 'oskarshamn_valve_january'];
  } else if (s.tick === 204 && !s.triggeredEvents.includes('eu_bottleneck_raid')) {
    s.activeDilemma = SCRIPTED_DILEMMAS.eu_bottleneck_raid;
    s.triggeredEvents = [...s.triggeredEvents, 'eu_bottleneck_raid'];
  }

  // 9. Win / Loss Checks
  if (s.frequencyHz < 49.50 || s.frequencyHz > 50.50) {
    s.frequencyDangerTicks += 1;
    if (s.frequencyDangerTicks === 2) {
      news = appendNews(
        news,
        s.tick,
        'SYSTEMSKYDDSLARM',
        {
          en: `CRITICAL FREQUENCY (${s.frequencyHz.toFixed(2)} Hz)! Adjust generation or shed load BEFORE RELAYS TRIP!`,
          sv: `KRITISK FREKVENS (${s.frequencyHz.toFixed(2)} Hz)! Justera produktionen eller koppla bort last INNAN STAMNÄTET SLÄCKS!`,
        },
        'crisis'
      );
    }
    if (s.frequencyDangerTicks >= 8) {
      s.outcome = s.frequencyHz < 49.50 ? 'lost_blackout_low' : 'lost_blackout_high';
    }
  } else {
    s.frequencyDangerTicks = Math.max(0, s.frequencyDangerTicks - 1);
  }

  if (s.outcome === 'playing' || s.outcome === 'endless') {
    if (s.publicApproval <= 0) {
      s.outcome = 'lost_fired_public';
    } else if (s.euFury >= 100) {
      s.outcome = 'lost_fired_eu';
    } else if (!s.endlessMode && s.tick >= 245) {
      s.outcome = 'won_campaign';
    }
  }

  s.news = news;
  return s;
}
