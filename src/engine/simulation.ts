import {
  AMBIENT_FUNNY_HEADLINES,
  CAMPAIGN_EVENT_TIMELINE,
  CHAPTERS,
  createInitialCorridors,
  createInitialNeighbors,
  createInitialReactors,
  createInitialReserves,
  createInitialZones,
  INITIAL_APPLICANTS,
  INITIAL_PROJECTS,
  NATIONAL_EVENTS,
  SCRIPTED_DILEMMAS,
  SITUATIONAL_DILEMMAS,
  WEATHER_PROFILES,
} from '../data/gameData';
import {
  createInitialUpgradeModifiers,
  resolveProjectOutcome,
} from './projectResolver';
import {
  Bilingual,
  FrequencyCulprit,
  GameState,
  GridProject,
  NationalEventId,
  NeighborTSOId,
  NewsItem,
  ReserveState,
  ScheduledNationalEvent,
  WeatherId,
  ZoneId,
} from '../types';

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildRandomizedEventTimeline(): ScheduledNationalEvent[] {
  // Shuffle all national/weather events into random order across the campaign slots
  // (keeping Kalle Anka 15:00 -> Christmas Ham 16:00 together wherever they land!)
  const otherEvents = shuffleArray(
    (Object.keys(NATIONAL_EVENTS) as NationalEventId[]).filter(
      (id) => id !== 'kalle_anka_lull' && id !== 'christmas_ham_surge'
    )
  );
  const insertPos = Math.floor(Math.random() * (otherEvents.length + 1));
  const orderedIds: NationalEventId[] = [
    ...otherEvents.slice(0, insertPos),
    'kalle_anka_lull',
    'christmas_ham_surge',
    ...otherEvents.slice(insertPos),
  ];

  let cursorTick = 9 + Math.floor(Math.random() * 5);
  return orderedIds.map((eventId) => {
    const durationTicks = eventId === 'kalle_anka_lull' ? 4 : 6 + Math.floor(Math.random() * 3);
    const entry: ScheduledNationalEvent = {
      startTick: cursorTick,
      durationTicks,
      eventId,
    };
    // Christmas ham surge starts immediately when Kalle Anka ends!
    cursorTick +=
      eventId === 'kalle_anka_lull'
        ? durationTicks
        : durationTicks + 7 + Math.floor(Math.random() * 5);
    return entry;
  });
}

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
  const day = Math.min(28, 1 + Math.floor((tick - ch.startTick) * 0.68));
  const hour = (tick * 2 + 7) % 24;
  const quarter = (tick * 15) % 60;
  const hh = String(hour).padStart(2, '0');
  const mm = String(quarter).padStart(2, '0');
  return `D${day} ${hh}:${mm}`;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

/**
 * Computes automatic containment reserve activations (FCR-N, FCR-D Up/Down, BESS)
 * at a given grid frequency f (Hz), following Svenska kraftnät's technical specs:
 *  - FCR-N (±226 MW): linear in 49.90 .. 50.10 Hz
 *  - FCR-D Up (+547 MW): linear in 49.90 .. 49.50 Hz
 *  - FCR-D Down (-528 MW): linear in 50.10 .. 50.50 Hz
 */
export function evaluateContainmentAtFreq(
  f: number,
  reserves: ReserveState
): { fcrN: number; fcrDUp: number; fcrDDown: number; bess: number; totalAutoContainment: number } {
  const fcrN = Math.round(clamp((50.0 - f) / 0.1, -1, 1) * reserves.fcrNMaxMW);
  const fcrDUp = f < 49.9 ? Math.round(clamp((49.9 - f) / 0.4, 0, 1) * reserves.fcrDUpMaxMW) : 0;
  const fcrDDown = f > 50.1 ? -Math.round(clamp((f - 50.1) / 0.4, 0, 1) * reserves.fcrDDownMaxMW) : 0;
  const bess =
    reserves.bessMaxMW > 0
      ? Math.round(clamp((50.0 - f) / 0.28, -1, 1) * reserves.bessMaxMW)
      : 0;

  return {
    fcrN,
    fcrDUp,
    fcrDDown,
    bess,
    totalAutoContainment: fcrN + fcrDUp + fcrDDown + bess,
  };
}

/**
 * Solves for the physical quasi-steady-state Nordic synchronous frequency where:
 *   imbalanceAfterFRR + FCR_N(f) + FCR_D(f) + BESS(f) - (f - 50.0) * naturalStiffness == 0
 */
export function solveEquilibriumFrequency(
  imbalanceAfterFRR: number,
  reserves: ReserveState,
  inertiaScore: number
): number {
  const naturalStiffnessMWPerHz = 1150 + inertiaScore * 700; // Nordic synchronous load/turbine damping
  let lo = 48.65;
  let hi = 51.35;

  for (let i = 0; i < 26; i++) {
    const mid = 0.5 * (lo + hi);
    const cont = evaluateContainmentAtFreq(mid, reserves).totalAutoContainment;
    const naturalAbsorbed = (mid - 50.0) * naturalStiffnessMWPerHz;
    const net = imbalanceAfterFRR + cont - naturalAbsorbed;
    if (net > 0) {
      // Still surplus power -> frequency must be higher
      lo = mid;
    } else {
      hi = mid;
    }
  }
  return 0.5 * (lo + hi);
}

function buildCulpritDiagnosis(
  state: GameState,
  zoneDeltasMW: Record<ZoneId, number>,
  uncompensatedImbalanceMW: number
): FrequencyCulprit {
  const freqDev = state.frequencyHz - 50.0;
  const significant = Math.abs(freqDev) >= 0.025 || Math.abs(uncompensatedImbalanceMW) >= 180;

  if (!significant) {
    return {
      active: false,
      direction: 'stable',
      culpritZone: null,
      culpritDeltaMW: 0,
      zoneDeltasMW,
      explanation: {
        en: 'All four bidding zones (SE1–SE4) balanced near 50.00 Hz.',
        sv: 'Samtliga fyra elområden (SE1–SE4) är i god balans kring 50,00 Hz.',
      },
    };
  }

  const pullingDown = freqDev < -0.02 || (Math.abs(freqDev) <= 0.02 && uncompensatedImbalanceMW < 0);
  const zOrder: ZoneId[] = ['SE1', 'SE2', 'SE3', 'SE4'];

  let culpritZone: ZoneId = 'SE3';
  let extremeVal = pullingDown ? Infinity : -Infinity;

  for (const zId of zOrder) {
    const val = zoneDeltasMW[zId];
    if (pullingDown && val < extremeVal) {
      extremeVal = val;
      culpritZone = zId;
    } else if (!pullingDown && val > extremeVal) {
      extremeVal = val;
      culpritZone = zId;
    }
  }

  const z = state.zones[culpritZone];
  const anyReactorDown = Object.values(state.reactors).some((r) => !r.online || r.faultTicks > 0);
  const activeEv = state.activeNationalEvent
    ? NATIONAL_EVENTS[state.activeNationalEvent.id]
    : null;
  let explanation: Bilingual;

  if (pullingDown) {
    if (activeEv && activeEv.zonalDemandAddMW[culpritZone] >= 350) {
      explanation = {
        en: `${culpritZone} (${extremeVal} MW): ${activeEv.emoji} ${activeEv.title.en} surging demand in ${culpritZone} — pulling frequency DOWN!`,
        sv: `${culpritZone} (${extremeVal} MW): ${activeEv.emoji} ${activeEv.title.sv} pressar upp lasten i ${culpritZone} och drar NER frekvensen!`,
      };
    } else if (activeEv && activeEv.id === 'freezing_rain_icing') {
      explanation = {
        en: `${culpritZone} (${extremeVal} MW): 🧊 Iced-over wind turbine blades in ${culpritZone} cutting generation — pulling frequency DOWN!`,
        sv: `${culpritZone} (${extremeVal} MW): 🧊 Nedisade vindkraftsblad i ${culpritZone} sänker produktionen och drar NER frekvensen!`,
      };
    } else if (culpritZone === 'SE3' && anyReactorDown) {
      explanation = {
        en: `${culpritZone} (${extremeVal} MW): Nuclear reactor outage + central demand deficit is pulling frequency DOWN! Call mFRR Up in SE3 or Nordic Mothandel.`,
        sv: `${culpritZone} (${extremeVal} MW): Kärnkraftsbortfall & hög förbrukning i Mellansverige drar NER frekvensen! Ropa av mFRR Upp i SE3 eller kör Mothandel.`,
      };
    } else if (culpritZone === 'SE4' && z.externalNetMW < -950) {
      explanation = {
        en: `${culpritZone} (${extremeVal} MW): Heavy HVDC exports (DE/PL/LT/DK) & weak southern wind draining Skåne — pulling frequency DOWN!`,
        sv: `${culpritZone} (${extremeVal} MW): Stort exportsug på utlandskablarna (DE/PL/LT/DK) & effektunderskott i söder drar NER frekvensen!`,
      };
    } else if (z.addedIndustrialMW >= 800) {
      explanation = {
        en: `${culpritZone} (${extremeVal} MW): Hungry new datacenters/green-steel load in ${culpritZone} outpacing generation — pulling frequency DOWN!`,
        sv: `${culpritZone} (${extremeVal} MW): Nya elslukande serverhallar/industrier i ${culpritZone} drar NER systemfrekvensen!`,
      };
    } else if (culpritZone === 'SE1' || culpritZone === 'SE2') {
      explanation = {
        en: `${culpritZone} (${extremeVal} MW): Low northern wind / throttled hydro in ${culpritZone} reducing supply — pulling frequency DOWN!`,
        sv: `${culpritZone} (${extremeVal} MW): Låg vind- eller neddragen vattenkraft i ${culpritZone} ger effektunderskott som drar NER frekvensen!`,
      };
    } else {
      explanation = {
        en: `${culpritZone} (${extremeVal} MW): Winter heating surge & local generation deficit in ${culpritZone} pulling frequency DOWN!`,
        sv: `${culpritZone} (${extremeVal} MW): Värmepumpstopp och lokalt effektunderskott i ${culpritZone} drar NER frekvensen!`,
      };
    }
  } else {
    // Pushing frequency UP (> 50.00 Hz)
    if (activeEv && activeEv.id === 'spring_solar_shock' && z.genSolarMW > 300) {
      explanation = {
        en: `${culpritZone} (+${extremeVal} MW): ☀️ Uncontrolled villa solar roofs in ${culpritZone} dumping power — pushing frequency UP!`,
        sv: `${culpritZone} (+${extremeVal} MW): ☀️ 250 000 solcellstak i ${culpritZone} vräker ut solel och trycker UPP frekvensen!`,
      };
    } else if (activeEv && activeEv.id === 'kalle_anka_lull') {
      explanation = {
        en: `${culpritZone} (+${extremeVal} MW): 📺 Everyone in ${culpritZone} stopped cooking to watch Kalle Anka — temporary surplus pushing Hz UP!`,
        sv: `${culpritZone} (+${extremeVal} MW): 📺 Alla i ${culpritZone} sitter i soffan till Kalle Anka — tillfälligt överskott trycker UPP Hz!`,
      };
    } else if (
      state.weatherId === 'atlantic_storm' ||
      activeEv?.id === 'boxing_day_hurricane' ||
      z.genWindMW > z.windMaxMW * 0.72
    ) {
      explanation = {
        en: `${culpritZone} (+${extremeVal} MW): Gale-force wind power surge in ${culpritZone} pushing frequency UP! Curtail wind, lower hydro, or call mFRR Down.`,
        sv: `${culpritZone} (+${extremeVal} MW): Vindkraftsstorm i ${culpritZone} trycker UPP frekvensen över 50 Hz! Spilla vind, sänk vattenkraft eller ropa av mFRR Ned.`,
      };
    } else if (z.brownout) {
      explanation = {
        en: `${culpritZone} (+${extremeVal} MW): Active MFK load-shedding in ${culpritZone} created a power surplus pushing frequency UP!`,
        sv: `${culpritZone} (+${extremeVal} MW): Frånkopplad last (MFK) i ${culpritZone} skapar effektöverskott som trycker UPP frekvensen!`,
      };
    } else {
      explanation = {
        en: `${culpritZone} (+${extremeVal} MW): Excess hydro / mFRR dispatch in ${culpritZone} pushing frequency UP above 50.00 Hz!`,
        sv: `${culpritZone} (+${extremeVal} MW): Överproduktion / högt mFRR-pådrag i ${culpritZone} trycker UPP frekvensen över 50,00 Hz!`,
      };
    }
  }

  return {
    active: true,
    direction: pullingDown ? 'down' : 'up',
    culpritZone,
    culpritDeltaMW: extremeVal,
    zoneDeltasMW,
    explanation,
  };
}

export function createInitialGameState(): GameState {
  const initialNews: NewsItem[] = [
    {
      id: 'init-1',
      timeLabel: 'D1 07:00',
      outlet: 'SVENSKA KRAFTNÄT',
      severity: 'info',
      headline: {
        en: 'SHIFT START IN SUNDBYBERG: 2026 reserves armed — FCR-N (±226 MW), FCR-D (+547/-528 MW), aFRR (+97/-124 MW), mFRR (+1,300/-1,155 MW).',
        sv: 'SKIFTSTART I SUNDBYBERG: 2026 års reserver redo — FCR-N (±226 MW), FCR-D (+547/-528 MW), aFRR (+97/-124 MW), mFRR (+1 300/-1 155 MW).',
      },
    },
    {
      id: 'init-2',
      timeLabel: 'D1 07:00',
      outlet: 'NORDIC RCC',
      severity: 'info',
      headline: {
        en: 'Connected to Statnett (NO), Fingrid (FI), Energinet (DK), 50Hertz (DE), PSE (PL) & Litgrid (LT).',
        sv: 'Samkörning aktiv med Statnett (NO), Fingrid (FI), Energinet (DK), 50Hertz (DE), PSE (PL) och Litgrid (LT).',
      },
    },
  ];

  const initialEventTimeline = buildRandomizedEventTimeline();
  const initialDilemmaDeck = shuffleArray(Object.keys(SCRIPTED_DILEMMAS));

  const baseState: GameState = {
    tick: 0,
    speed: 1,
    outcome: 'playing',
    endlessMode: false,

    frequencyHz: 50.0,
    frequencyDangerTicks: 0,
    totalGenMW: 22042,
    totalDemandMW: 21050,
    netCrossBorderMW: -992,
    uncompensatedImbalanceMW: 0,
    netSystemImbalanceMW: 0,
    inertiaScore: 0.88,
    culprit: {
      active: false,
      direction: 'stable',
      culpritZone: null,
      culpritDeltaMW: 0,
      zoneDeltasMW: { SE1: 0, SE2: 0, SE3: 0, SE4: 0 },
      explanation: {
        en: 'All four bidding zones (SE1–SE4) balanced near 50.00 Hz.',
        sv: 'Samtliga fyra elområden (SE1–SE4) är i god balans kring 50,00 Hz.',
      },
    },

    reserves: createInitialReserves(),
    neighbors: createInitialNeighbors(),
    nordicPicassoPool: false,
    hvdcEpcActive: false,
    tsoGoodwill: 74,

    hydroThrottleNorth: 46,
    hydroThrottleSouth: 55,
    windCurtailmentPct: 0,
    karlshamnActive: false,
    flowBasedActive: true,
    germanCableThrottle: false,
    kvartsprisShockActive: false,
    moratoriumTicks: 0,
    woolSavingsTicks: 0,
    spinCooldownTicks: 0,
    elstodCooldownTicks: 0,
    nordBaltSeveredTicks: 0,
    substationRodentTicks: 0,

    hydroReservoirPct: 80,
    bottleneckMdr: 64.0,
    bottleneckRatePerTick: 0.25,
    publicApproval: 78,
    euFury: 16,
    oilBurnedLiters: 0,

    weatherId: 'normal_autumn',
    activeNationalEvent: null,
    upcomingNationalEvent: {
      id: initialEventTimeline[0].eventId,
      startsInTicks: initialEventTimeline[0].startTick,
    },
    nonIntuitiveTicks: 0,
    reactors: createInitialReactors(),
    zones: createInitialZones(),
    corridors: createInitialCorridors(),
    baselineZoneNetMW: { SE1: 1846, SE2: 4254, SE3: -2405, SE4: -3695 },
    applicants: shuffleArray(INITIAL_APPLICANTS),
    projects: INITIAL_PROJECTS.map((p) => ({ ...p })),
    upgradeMods: createInitialUpgradeModifiers(),
    activeDilemma: null,
    dilemmaDeck: initialDilemmaDeck,
    nextDilemmaTick: 14 + Math.floor(Math.random() * 6),
    eventTimeline: initialEventTimeline,
    triggeredEvents: [],
    usedJokeIndices: [],
    news: initialNews,
    freqHistory: Array(36).fill(50.0),
  };

  const initialized = recomputeInstantGridMetrics(baseState);
  // Calibrate exact Tick-0 baseline per zone so ΔMW starts cleanly at 0 across SE1..SE4
  const exactBaseline: Record<ZoneId, number> = {
    SE1:
      initialized.zones.SE1.genHydroMW +
      initialized.zones.SE1.genWindMW +
      initialized.zones.SE1.externalNetMW -
      initialized.zones.SE1.demandMW,
    SE2:
      initialized.zones.SE2.genHydroMW +
      initialized.zones.SE2.genWindMW +
      initialized.zones.SE2.externalNetMW -
      initialized.zones.SE2.demandMW,
    SE3:
      initialized.zones.SE3.genHydroMW +
      initialized.zones.SE3.genWindMW +
      initialized.zones.SE3.genNuclearMW +
      initialized.zones.SE3.externalNetMW -
      initialized.zones.SE3.demandMW,
    SE4:
      initialized.zones.SE4.genHydroMW +
      initialized.zones.SE4.genWindMW +
      initialized.zones.SE4.genNuclearMW +
      initialized.zones.SE4.genThermalMW +
      initialized.zones.SE4.externalNetMW -
      initialized.zones.SE4.demandMW,
  };

  return recomputeInstantGridMetrics({ ...initialized, baselineZoneNetMW: exactBaseline });
}

/**
 * Recomputes all zonal generation, demand, neighbor TSO flows, corridor congestion,
 * SVK 2026 reserve activations, and culprit elområde diagnostics immediately.
 */
export function recomputeInstantGridMetrics(state: GameState): GameState {
  const weather = WEATHER_PROFILES[state.weatherId];
  const mods = state.upgradeMods;

  const activeEv = state.activeNationalEvent
    ? NATIONAL_EVENTS[state.activeNationalEvent.id]
    : null;

  const reservoirPenalty =
    state.hydroReservoirPct <= 2 ? 0.15 : state.hydroReservoirPct < 12 ? 0.65 : 1.0;
  const curtailMult = 1 - state.windCurtailmentPct / 100;
  const residentialTariffMult =
    (state.kvartsprisShockActive ? 0.86 : 1.0) *
    (state.woolSavingsTicks > 0 ? 0.93 : 1.0) *
    mods.residentialMult;

  // 1. Update Neighboring TSO Cross-Border Flows
  const neighbors = { ...state.neighbors };
  const continentalCapMult = state.germanCableThrottle ? 0.25 : 1.0;

  neighbors.NO_STATNETT = {
    ...neighbors.NO_STATNETT,
    marketFlowMW: weather.nordicBalanceBiasMW.NO,
    emergencyEpcMW: 0,
  };
  neighbors.FI_FINGRID = {
    ...neighbors.FI_FINGRID,
    marketFlowMW: weather.nordicBalanceBiasMW.FI,
    emergencyEpcMW: state.hvdcEpcActive ? 300 : 0, // Fenno-Skan HVDC EPC
  };
  neighbors.DK_ENERGINET = {
    ...neighbors.DK_ENERGINET,
    marketFlowMW: weather.nordicBalanceBiasMW.DK,
    emergencyEpcMW: state.hvdcEpcActive ? 250 : 0, // Konti-Skan HVDC EPC
  };
  neighbors.DE_50HERTZ = {
    ...neighbors.DE_50HERTZ,
    marketFlowMW: -Math.round(600 * weather.continentalPullFactor * continentalCapMult),
    emergencyEpcMW: state.hvdcEpcActive ? 250 : 0,
  };
  neighbors.PL_PSE = {
    ...neighbors.PL_PSE,
    marketFlowMW: -Math.round(600 * weather.continentalPullFactor * continentalCapMult),
    emergencyEpcMW: state.hvdcEpcActive ? 200 : 0,
  };
  neighbors.LT_LITGRID = {
    ...neighbors.LT_LITGRID,
    marketFlowMW:
      state.nordBaltSeveredTicks > 0
        ? 0
        : -Math.round(700 * weather.continentalPullFactor * continentalCapMult),
    countertradeMW: state.nordBaltSeveredTicks > 0 ? 0 : neighbors.LT_LITGRID.countertradeMW,
    emergencyEpcMW:
      state.nordBaltSeveredTicks > 0 ? 0 : state.hvdcEpcActive ? 200 : 0,
    statusNote:
      state.nordBaltSeveredTicks > 0
        ? {
            en: `⚓ CABLE SEVERED BY ANCHOR! Repair ship splicing (${state.nordBaltSeveredTicks} ticks left).`,
            sv: `⚓ AVSLITEN AV FARTYGSANKARE! Kabelskepp skarvar (${state.nordBaltSeveredTicks} tick kvar).`,
          }
        : {
            en: 'Synchronized with Continental Europe; relies on Nybro HVDC link.',
            sv: 'Baltikum synkat med Kontinentaleuropa; hög last på Nybro-kabeln.',
          },
  };

  let netCrossBorderMW = 0;
  const zonalExternalMW: Record<ZoneId, number> = { SE1: 0, SE2: 0, SE3: 0, SE4: 0 };

  (Object.keys(neighbors) as NeighborTSOId[]).forEach((nId) => {
    const n = neighbors[nId];
    const net = clamp(
      n.marketFlowMW + n.countertradeMW + n.emergencyEpcMW,
      -n.maxCapacityMW,
      n.maxCapacityMW
    );
    neighbors[nId] = { ...n, netFlowMW: Math.round(net) };
    netCrossBorderMW += Math.round(net);

    // Distribute physical border injections onto connected Swedish zones
    if (nId === 'NO_STATNETT') {
      zonalExternalMW.SE1 += Math.round(net * 0.2);
      zonalExternalMW.SE2 += Math.round(net * 0.5);
      zonalExternalMW.SE3 += Math.round(net * 0.3);
    } else if (nId === 'FI_FINGRID') {
      zonalExternalMW.SE1 += Math.round(net * 0.38); // Aurora Line + north AC
      zonalExternalMW.SE3 += Math.round(net * 0.62); // Fenno-Skan 1 & 2
    } else if (nId === 'DK_ENERGINET') {
      zonalExternalMW.SE3 += Math.round(net * 0.32); // Konti-Skan
      zonalExternalMW.SE4 += Math.round(net * 0.68); // Öresund
    } else {
      zonalExternalMW[n.primaryZone] += Math.round(net);
    }
  });

  // 2. Nuclear MW in SE3
  let se3Nuclear = 0;
  let activeReactors = 0;
  (Object.keys(state.reactors) as Array<keyof typeof state.reactors>).forEach((rId) => {
    const r = state.reactors[rId];
    if (r.online && r.faultTicks === 0) {
      se3Nuclear += r.capacityMW;
      activeReactors++;
    }
  });
  if (activeReactors > 0) {
    se3Nuclear += mods.nuclearBonusSE3MW;
  }

  // 3. Zonal Generation & Consumption (including National Events, Upgrades & Twists!)
  const zones = { ...state.zones };
  const zoneOrder: ZoneId[] = ['SE1', 'SE2', 'SE3', 'SE4'];

  const evWindMult =
    activeEv?.windOverrideMult !== undefined
      ? activeEv.windOverrideMult < 1 && mods.deIcingProtected
        ? 1.0
        : activeEv.windOverrideMult
      : 1.0;

  // Real-world Swedish Winter Kraftvärme (District Heating CHP co-generation in SE3 & SE4!)
  // Automatically ramps up when outdoor temperatures drop and heating demand rises.
  const winterHeatingExcess = Math.max(0, weather.demandMultiplier - 1.0);
  const chpWinterSE3 = Math.round(winterHeatingExcess * 3800); // up to ~760 MW in Stockholm/Gbg/Mälardalen
  const chpWinterSE4 = Math.round(winterHeatingExcess * 1500); // up to ~300 MW in Malmö/Lund/Helsingborg

  for (const zId of zoneOrder) {
    const z = { ...zones[zId] };
    const isNorth = zId === 'SE1' || zId === 'SE2';
    const hydroPct = (isNorth ? state.hydroThrottleNorth : state.hydroThrottleSouth) / 100;
    const effectiveWindMax = Math.max(0, z.windMaxMW + mods.windBonusByZone[zId]);

    z.genHydroMW = Math.round(z.hydroMaxMW * hydroPct * reservoirPenalty);
    z.genWindMW = Math.round(
      effectiveWindMax * Math.min(1.0, weather.windFactor[zId] * evWindMult) * curtailMult
    );
    z.genNuclearMW = zId === 'SE3' ? se3Nuclear : zId === 'SE4' ? mods.nuclearBonusSE4MW : 0;
    z.genThermalMW =
      zId === 'SE4'
        ? chpWinterSE4 + (state.karlshamnActive ? 660 + mods.karlshamnBonusMW : 0)
        : zId === 'SE3'
          ? chpWinterSE3 + mods.thermalBonusSE3MW
          : 0;
    z.genSolarMW =
      (activeEv?.solarBonusMW ? activeEv.solarBonusMW[zId] : 0) +
      (zId === 'SE4' ? mods.solarConstantSE4MW : 0);
    z.externalNetMW = zonalExternalMW[zId];

    let evDemandDelta = activeEv ? activeEv.zonalDemandAddMW[zId] : 0;
    if (
      evDemandDelta > 0 &&
      mods.arneWeiseAi &&
      activeEv &&
      activeEv.category !== 'extreme_weather'
    ) {
      evDemandDelta = Math.round(evDemandDelta * 0.6);
    }

    const rawBase = z.baseDemandMW * weather.demandMultiplier * residentialTariffMult;
    const totalBeforeBrownout = Math.max(
      500,
      rawBase + z.addedIndustrialMW + evDemandDelta + mods.demandDeltaByZone[zId]
    );
    z.demandMW = Math.round(z.brownout ? totalBeforeBrownout * 0.66 : totalBeforeBrownout);

    zones[zId] = z;
  }

  // 4. Reserves configuration (SVK 2026 + Nordic PICASSO pooling option + BESS + Upgrade bonuses)
  const mfrrTotal =
    state.reserves.mfrrByZone.SE1 +
    state.reserves.mfrrByZone.SE2 +
    state.reserves.mfrrByZone.SE3 +
    state.reserves.mfrrByZone.SE4;

  const afrrUpMax = (state.nordicPicassoPool ? 240 : 97) + mods.afrrBonusMW;
  const afrrDownMax = (state.nordicPicassoPool ? 290 : 124) + mods.afrrBonusMW;
  const clampedAfrr = state.reserves.afrrEnabled
    ? clamp(state.reserves.afrrActiveMW, -afrrDownMax, afrrUpMax)
    : 0;

  const reserves: ReserveState = {
    ...state.reserves,
    afrrUpMaxMW: afrrUpMax,
    afrrDownMaxMW: afrrDownMax,
    afrrActiveMW: Math.round(clampedAfrr),
    mfrrTotalActiveMW: Math.round(mfrrTotal),
    bessMaxMW: mods.bessBonusMW,
  };

  // 5. Internal Swedish Trunk Corridors (Snitt 1, Snitt 2, Snitt 4)
  const flowBoost = state.flowBasedActive ? 1.15 : 1.0;
  const rodentPenalty = state.substationRodentTicks > 0 ? 0.75 : 1.0;
  const snowSnitt2Mult =
    activeEv?.snitt2DerateMult && !mods.deIcingProtected ? activeEv.snitt2DerateMult : 1.0;
  const corridors = { ...state.corridors };

  corridors.SNITT1 = {
    ...corridors.SNITT1,
    currentLimitMW: Math.max(
      900,
      Math.round((corridors.SNITT1.baseLimitMW + mods.snitt1BonusMW) * flowBoost)
    ),
  };
  corridors.SNITT2 = {
    ...corridors.SNITT2,
    currentLimitMW: Math.max(
      1800,
      Math.round(
        (corridors.SNITT2.baseLimitMW + mods.snitt2BonusMW) *
          flowBoost *
          rodentPenalty *
          snowSnitt2Mult
      )
    ),
  };
  corridors.SNITT4 = {
    ...corridors.SNITT4,
    currentLimitMW: Math.max(
      1100,
      Math.round(
        (corridors.SNITT4.baseLimitMW + mods.snitt4BonusMW) * flowBoost * rodentPenalty
      )
    ),
  };

  const se1LocalGen =
    zones.SE1.genHydroMW + zones.SE1.genWindMW + zones.SE1.genSolarMW + reserves.mfrrByZone.SE1;
  const se1Surplus = se1LocalGen + zones.SE1.externalNetMW - zones.SE1.demandMW;
  const flow1 = clamp(se1Surplus, -corridors.SNITT1.currentLimitMW, corridors.SNITT1.currentLimitMW);
  corridors.SNITT1.flowMW = Math.round(flow1);
  corridors.SNITT1.congested = Math.abs(flow1) >= corridors.SNITT1.currentLimitMW * 0.95;
  corridors.SNITT1.nonIntuitiveGlitch = false;

  const se2LocalGen =
    zones.SE2.genHydroMW + zones.SE2.genWindMW + zones.SE2.genSolarMW + reserves.mfrrByZone.SE2;
  const se2Available = se2LocalGen + zones.SE2.externalNetMW + flow1 - zones.SE2.demandMW;
  const flow2 = clamp(se2Available, -corridors.SNITT2.currentLimitMW, corridors.SNITT2.currentLimitMW);
  corridors.SNITT2.flowMW = Math.round(flow2);
  corridors.SNITT2.congested = Math.abs(flow2) >= corridors.SNITT2.currentLimitMW * 0.94;
  corridors.SNITT2.nonIntuitiveGlitch = false;

  const se3LocalGen =
    zones.SE3.genHydroMW +
    zones.SE3.genWindMW +
    zones.SE3.genNuclearMW +
    zones.SE3.genSolarMW +
    reserves.mfrrByZone.SE3;
  const se3NetAfterOwn = se3LocalGen + zones.SE3.externalNetMW + flow2 - zones.SE3.demandMW;

  const se4LocalGen =
    zones.SE4.genHydroMW +
    zones.SE4.genWindMW +
    zones.SE4.genNuclearMW +
    zones.SE4.genThermalMW +
    zones.SE4.genSolarMW +
    reserves.mfrrByZone.SE4;
  const se4NeedFromNorth = Math.max(0, zones.SE4.demandMW - zones.SE4.externalNetMW - se4LocalGen);

  let flow4: number;
  if (state.nonIntuitiveTicks > 0 && state.flowBasedActive && !mods.blockNonIntuitive) {
    flow4 = -460;
    corridors.SNITT4.nonIntuitiveGlitch = true;
    corridors.SNITT4.congested = true;
  } else {
    flow4 = clamp(
      Math.max(se4NeedFromNorth, se3NetAfterOwn * 0.65),
      -1200,
      corridors.SNITT4.currentLimitMW
    );
    corridors.SNITT4.nonIntuitiveGlitch = false;
    corridors.SNITT4.congested = Math.abs(flow4) >= corridors.SNITT4.currentLimitMW * 0.94;
  }
  corridors.SNITT4.flowMW = Math.round(flow4);

  zones.SE1.netTransferMW = Math.round(-flow1);
  zones.SE2.netTransferMW = Math.round(flow1 - flow2);
  zones.SE3.netTransferMW = Math.round(flow2 - flow4);
  zones.SE4.netTransferMW = Math.round(flow4);

  // 6. Zonal Spot Prices (öre/kWh)
  const se1TrappedSurplus = se1Surplus - flow1;
  let p1 = 24 - Math.round(se1TrappedSurplus / 95) - (weather.id === 'atlantic_storm' ? 28 : 0);
  p1 = clamp(p1, -24, 240);

  const se2TrappedSurplus = se2Available - flow2;
  let p2 = (corridors.SNITT1.congested ? p1 + 12 : p1 + 3) - Math.round(se2TrappedSurplus / 160);
  p2 = clamp(p2, -20, 280);

  const se3Balance = se3LocalGen + zones.SE3.externalNetMW + flow2 - flow4 - zones.SE3.demandMW;
  let p3: number;
  if (!corridors.SNITT2.congested && se3Balance >= -150) {
    p3 = p2 + 9;
  } else {
    const deficitFactor = Math.max(0, -se3Balance) * 0.14;
    p3 = Math.round(76 + deficitFactor + weather.euPriceOre * 0.26);
  }
  p3 = clamp(p3, -12, 1150);

  const se4Balance = se4LocalGen + zones.SE4.externalNetMW + flow4 - zones.SE4.demandMW;
  let p4: number;
  if (!corridors.SNITT4.congested && se4Balance >= -80 && (state.germanCableThrottle || state.hvdcEpcActive)) {
    p4 = p3 + 12;
  } else if (!corridors.SNITT4.congested && mods.snitt4BonusMW >= 2500 && se4Balance >= -150) {
    // 800 kV Big Norrland Pipe equalizes SE4 directly with SE3!
    p4 = p3 + 4;
  } else {
    const se4Deficit = Math.max(0, -se4Balance);
    const euCoupling = (state.germanCableThrottle || state.hvdcEpcActive ? 0.24 : 0.70) * mods.euContagionMult;
    p4 = Math.round(
      Math.max(p3 + 14, p3 * 0.55 + weather.euPriceOre * euCoupling + se4Deficit * 0.20)
    );
    if (corridors.SNITT4.nonIntuitiveGlitch) {
      p4 += 180;
    }
  }
  p4 = clamp(p4, -15, 1490);

  zones.SE1.spotPriceOre = p1;
  zones.SE2.spotPriceOre = p2;
  zones.SE3.spotPriceOre = p3;
  zones.SE4.spotPriceOre = p4;

  zones.SE1.unmetDemandMW = Math.max(0, -Math.round(se1Surplus + zones.SE1.netTransferMW));
  zones.SE2.unmetDemandMW = Math.max(0, -Math.round(se2Available - flow2));
  zones.SE3.unmetDemandMW = Math.max(0, -Math.round(se3Balance));
  zones.SE4.unmetDemandMW = Math.max(0, -Math.round(se4Balance));

  // 7. National Totals (Sum of Swedish Production & Sum of Swedish Consumption)
  const totalGenMW =
    zones.SE1.genHydroMW +
    zones.SE1.genWindMW +
    zones.SE1.genSolarMW +
    zones.SE2.genHydroMW +
    zones.SE2.genWindMW +
    zones.SE2.genSolarMW +
    zones.SE3.genHydroMW +
    zones.SE3.genWindMW +
    zones.SE3.genNuclearMW +
    zones.SE3.genSolarMW +
    zones.SE4.genHydroMW +
    zones.SE4.genWindMW +
    zones.SE4.genNuclearMW +
    zones.SE4.genThermalMW +
    zones.SE4.genSolarMW;

  const totalDemandMW =
    zones.SE1.demandMW + zones.SE2.demandMW + zones.SE3.demandMW + zones.SE4.demandMW;

  const hydroTotal =
    zones.SE1.genHydroMW + zones.SE2.genHydroMW + zones.SE3.genHydroMW + zones.SE4.genHydroMW;
  const inertiaScore = Number(
    clamp(activeReactors * 0.19 + (hydroTotal / 18000) * 0.42, 0.25, 1.0).toFixed(2)
  );

  // Uncompensated imbalance (before automatic FCR-N, FCR-D, aFRR, BESS)
  const uncompensatedImbalanceMW = Math.round(
    totalGenMW + netCrossBorderMW + reserves.mfrrTotalActiveMW - totalDemandMW
  );

  // Evaluate automatic FCR-N, FCR-D, BESS at current frequency
  const cont = evaluateContainmentAtFreq(state.frequencyHz, reserves);
  reserves.fcrNActiveMW = cont.fcrN;
  reserves.fcrDUpActiveMW = cont.fcrDUp;
  reserves.fcrDDownActiveMW = cont.fcrDDown;
  reserves.bessActiveMW = cont.bess;
  reserves.totalActiveMW =
    cont.totalAutoContainment + reserves.afrrActiveMW + reserves.mfrrTotalActiveMW;

  const netSystemImbalanceMW = Math.round(
    totalGenMW + netCrossBorderMW + reserves.totalActiveMW - totalDemandMW
  );

  // 8. Zonal ΔMW contributions & Culprit Elområde
  const zoneDeltasMW: Record<ZoneId, number> = {
    SE1: Math.round(
      se1LocalGen + zones.SE1.externalNetMW - zones.SE1.demandMW - state.baselineZoneNetMW.SE1
    ),
    SE2: Math.round(
      se2LocalGen + zones.SE2.externalNetMW - zones.SE2.demandMW - state.baselineZoneNetMW.SE2
    ),
    SE3: Math.round(
      se3LocalGen + zones.SE3.externalNetMW - zones.SE3.demandMW - state.baselineZoneNetMW.SE3
    ),
    SE4: Math.round(
      se4LocalGen + zones.SE4.externalNetMW - zones.SE4.demandMW - state.baselineZoneNetMW.SE4
    ),
  };

  // 9. Bottleneck revenue per tick
  const spread12 = Math.abs(corridors.SNITT1.flowMW) * Math.max(0, p2 - p1);
  const spread23 = Math.abs(corridors.SNITT2.flowMW) * Math.max(0, p3 - p2);
  const spread34 = Math.abs(corridors.SNITT4.flowMW) * Math.max(0, p4 - p3);
  const southernExportsMW = Math.max(
    0,
    -(neighbors.DE_50HERTZ.netFlowMW + neighbors.PL_PSE.netFlowMW + neighbors.LT_LITGRID.netFlowMW)
  );
  const spreadEU = southernExportsMW * Math.max(0, weather.euPriceOre - p4);
  const rawCongestionRevenue = (spread12 + spread23 + spread34 + spreadEU) / 1_750_000;
  const bottleneckRatePerTick = Number(clamp(rawCongestionRevenue, 0.03, 1.5).toFixed(2));

  const updated: GameState = {
    ...state,
    neighbors,
    reserves,
    zones,
    corridors,
    totalGenMW,
    totalDemandMW,
    netCrossBorderMW,
    uncompensatedImbalanceMW,
    netSystemImbalanceMW,
    inertiaScore,
    bottleneckRatePerTick,
  };

  updated.culprit = buildCulpritDiagnosis(updated, zoneDeltasMW, uncompensatedImbalanceMW);
  return updated;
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
  return [item, ...news].slice(0, 30);
}

/**
 * Advances the simulation by 1 tick (at the calmer operator pace).
 */
export function stepSimulation(prev: GameState): GameState {
  if (prev.outcome !== 'playing' && prev.outcome !== 'endless') {
    return prev;
  }
  if (prev.activeDilemma) {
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

  if (s.tick === 16) {
    s.weatherId = 'atlantic_storm';
    news = appendNews(
      news,
      s.tick,
      'SMHI KLASS 2-VARNING',
      {
        en: 'STORM WARNING: Atlantic gale hits Sweden & Denmark! Watch which zone pushes frequency >50.10 Hz — FCR-D Down (-528 MW) & mFRR Down ready!',
        sv: 'SMHI STORMVARNING: Orkanbyar trycker upp vindkraften! Se vilket elområde som driver upp frekvensen — FCR-D Ned (-528 MW) & mFRR Ned redo!',
      },
      'warn'
    );
  } else if (s.tick === 30) {
    s.weatherId = 'normal_autumn';
  } else if (s.tick === 94) {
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
  } else if (s.endlessMode && s.tick % 20 === 0) {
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

  // 2. Reactor repairs, moratorium, Flow-Based spasms & Nordic PICASSO hiccups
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
            en: `${r.name} synchronized back onto SE3 (+${r.capacityMW} MW)! Remember to ramp down excess mFRR Up.`,
            sv: `${r.name} är återfaskopplad i SE3 (+${r.capacityMW} MW)! Kom ihåg att reglera ner eventuell mFRR Upp.`,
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
  if (s.woolSavingsTicks > 0) {
    s.woolSavingsTicks -= 1;
  }
  if (s.spinCooldownTicks > 0) {
    s.spinCooldownTicks -= 1;
  }
  if (s.elstodCooldownTicks > 0) {
    s.elstodCooldownTicks -= 1;
  }
  if (s.nordBaltSeveredTicks > 0) {
    s.nordBaltSeveredTicks -= 1;
    if (s.nordBaltSeveredTicks === 0) {
      news = appendNews(
        news,
        s.tick,
        'LITGRID / SVK',
        {
          en: 'NORDBALT CABLE RE-ENERGIZED (700 MW): Subsea anchor splice complete between Nybro and Lithuania!',
          sv: 'NORDBALT I DRIFT IGEN (700 MW): Undervattensskarven mellan Nybro och Litauen är färdig!',
        },
        'good'
      );
    }
  }
  if (s.substationRodentTicks > 0) {
    s.substationRodentTicks -= 1;
  }

  // 2b. National Events, Holidays, TV-Pickups & Extreme Weather Calendar!
  if (s.activeNationalEvent) {
    const rem = s.activeNationalEvent.ticksLeft - 1;
    s.activeNationalEvent = rem > 0 ? { ...s.activeNationalEvent, ticksLeft: rem } : null;
  }

  if (!s.endlessMode) {
    const timeline = s.eventTimeline;
    const scheduledHit = timeline.find((ev) => ev.startTick === s.tick);
    if (scheduledHit) {
      const def = NATIONAL_EVENTS[scheduledHit.eventId];
      s.activeNationalEvent = {
        id: scheduledHit.eventId,
        ticksLeft: scheduledHit.durationTicks,
      };
      news = appendNews(
        news,
        s.tick,
        def.category === 'extreme_weather' ? 'SMHI RIKSLARM' : 'SVT / RIKSKALENDERN',
        {
          en: `${def.emoji} ${def.title.en} — ${def.tagline.en}`,
          sv: `${def.emoji} ${def.title.sv} — ${def.tagline.sv}`,
        },
        def.category === 'christmas' || def.category === 'extreme_weather' ? 'crisis' : 'warn'
      );
    }

    const nextUpcoming = timeline.find((ev) => ev.startTick > s.tick);
    s.upcomingNationalEvent = nextUpcoming
      ? { id: nextUpcoming.eventId, startsInTicks: nextUpcoming.startTick - s.tick }
      : null;
  } else {
    // Endless Mode: cycle fun random Swedish holidays, sportlov, Mello, soccer & weather every 14 ticks!
    if (s.upcomingNationalEvent) {
      const nextIn = s.upcomingNationalEvent.startsInTicks - 1;
      if (nextIn <= 0) {
        const def = NATIONAL_EVENTS[s.upcomingNationalEvent.id];
        s.activeNationalEvent = { id: def.id, ticksLeft: 7 };
        s.upcomingNationalEvent = null;
        news = appendNews(
          news,
          s.tick,
          'SVT / SMHI LIVE',
          {
            en: `${def.emoji} ${def.title.en} — ${def.tagline.en}`,
            sv: `${def.emoji} ${def.title.sv} — ${def.tagline.sv}`,
          },
          'warn'
        );
      } else {
        s.upcomingNationalEvent = { ...s.upcomingNationalEvent, startsInTicks: nextIn };
      }
    } else if (!s.activeNationalEvent) {
      const allIds = Object.keys(NATIONAL_EVENTS) as NationalEventId[];
      const pick = allIds[Math.floor(Math.random() * allIds.length)];
      s.upcomingNationalEvent = { id: pick, startsInTicks: 6 };
    }
  }

  if (s.nonIntuitiveTicks > 0) {
    s.nonIntuitiveTicks -= 1;
  } else if (s.flowBasedActive && !s.upgradeMods.blockNonIntuitive && s.tick > 10 && Math.random() < 0.038) {
    s.nonIntuitiveTicks = 4;
    news = appendNews(
      news,
      s.tick,
      'NORDIC RCC ALGORITM',
      {
        en: 'NON-INTUITIVE FLOW! Flow-Based sent 460 MW NORTHWARD out of expensive SE4 "to relieve a transformer in Belgium".',
        sv: 'ICKE-INTUITIVT FLÖDE! Den flödesbaserade algoritmen skickar 460 MW FRÅN dyra SE4 norrut "för att avlasta en transformator i Belgien".',
      },
      'warn'
    );
  }

  // 3. Advance Grid Projects & Roll Creative Multi-Outcome Completion (Success / Twist / Fail / Veto!)
  s.upgradeMods = {
    ...s.upgradeMods,
    windBonusByZone: { ...s.upgradeMods.windBonusByZone },
    demandDeltaByZone: { ...s.upgradeMods.demandDeltaByZone },
  };

  const newlyFinished: Array<{ idx: number; proj: GridProject }> = [];
  s.projects = s.projects.map((proj, idx) => {
    if (proj.status !== 'building') return proj;
    const nextProgress = proj.progressTicks + 1;
    if (nextProgress < proj.durationTicks) {
      return { ...proj, progressTicks: nextProgress };
    }
    const doneProj = { ...proj, progressTicks: proj.durationTicks };
    newlyFinished.push({ idx, proj: doneProj });
    return doneProj;
  });

  for (const item of newlyFinished) {
    const res = resolveProjectOutcome(item.proj, s);
    s.projects[item.idx] = {
      ...s.projects[item.idx],
      status: res.status,
      outcomeNote: res.outcomeNote,
    };
    res.applyState(s);
    news = appendNews(news, s.tick, res.outlet, res.headline, res.severity);
  }

  // 4. First recompute electrical balance
  s = recomputeInstantGridMetrics({ ...s, news });

  // 5. Automatic aFRR (PICASSO) integral controller step
  let nextAfrrMW = 0;
  if (s.reserves.afrrEnabled) {
    // Integrates uncompensated imbalance + frequency error to relieve FCR-N!
    const desiredAfrr = clamp(
      -s.uncompensatedImbalanceMW * 0.65,
      -s.reserves.afrrDownMaxMW,
      s.reserves.afrrUpMaxMW
    );
    const maxStep = s.nordicPicassoPool ? 55 : 32;
    const step = clamp(desiredAfrr - s.reserves.afrrActiveMW, -maxStep, maxStep);
    nextAfrrMW = Math.round(
      clamp(s.reserves.afrrActiveMW + step, -s.reserves.afrrDownMaxMW, s.reserves.afrrUpMaxMW)
    );
  }
  s.reserves = { ...s.reserves, afrrActiveMW: nextAfrrMW };

  // 6. Solve physical equilibrium frequency with FCR-N (±226 MW), FCR-D (+547/-528 MW), BESS, and synchronous inertia
  const imbalanceAfterFRR = s.uncompensatedImbalanceMW + nextAfrrMW;
  const targetFreq = solveEquilibriumFrequency(imbalanceAfterFRR, s.reserves, s.inertiaScore);
  const responseRate = 0.56 - s.inertiaScore * 0.18;
  const jitter = (Math.random() - 0.5) * 0.008;
  const nextFreq = Number(
    clamp(s.frequencyHz + (targetFreq - s.frequencyHz) * responseRate + jitter, 48.75, 51.25).toFixed(3)
  );
  s.frequencyHz = nextFreq;
  s.freqHistory = [...s.freqHistory.slice(1), nextFreq];

  // Re-evaluate containment MW & culprit at the new frequency
  s = recomputeInstantGridMetrics(s);

  // 7. Resource, Cost & TSO Goodwill updates (rebalanced via 400-run Monte Carlo telemetry!)
  const hydroGenTotal =
    s.zones.SE1.genHydroMW + s.zones.SE2.genHydroMW + s.zones.SE3.genHydroMW + s.zones.SE4.genHydroMW;
  const hydroDrain = Math.max(
    0,
    ((hydroGenTotal / 15400) * 0.64 - 0.10) * s.upgradeMods.hydroDrainMult
  );
  s.hydroReservoirPct = Number(clamp(s.hydroReservoirPct - hydroDrain, 0, 100).toFixed(1));

  let cashDelta = s.bottleneckRatePerTick;
  if (s.karlshamnActive) {
    cashDelta -= 0.18;
    s.oilBurnedLiters += 70_000;
  }

  // Ancillary activation costs: mFRR EAM energy payments + FCR-D disturbance wear + Mothandel settlements
  const absMfrr = Math.abs(s.reserves.mfrrTotalActiveMW);
  if (absMfrr > 0) {
    cashDelta -= (absMfrr / 1000) * 0.11;
  }
  if (s.reserves.fcrDUpActiveMW > 100 || Math.abs(s.reserves.fcrDDownActiveMW) > 100) {
    cashDelta -= 0.09;
  }

  const totalCountertradeAbs = Object.values(s.neighbors).reduce(
    (acc, n) => acc + Math.abs(n.countertradeMW),
    0
  );
  if (totalCountertradeAbs > 0) {
    cashDelta -= (totalCountertradeAbs / 600) * 0.08;
  }
  if (s.hvdcEpcActive) {
    cashDelta -= 0.22; // Emergency HVDC Nödeffekt is pricey!
  }

  s.bottleneckMdr = Number(Math.max(0, s.bottleneckMdr + cashDelta).toFixed(2));

  // Neighboring TSO Goodwill
  let goodwillDelta = 0.15; // Slowly recovers during normal cooperative operation
  if (s.hvdcEpcActive) {
    goodwillDelta -= 1.4; // Neighbors tolerate EPC Nödeffekt only briefly in true crises!
    if (s.tsoGoodwill <= 10) {
      // Neighbors revoke EPC if goodwill runs out!
      s.hvdcEpcActive = false;
      news = appendNews(
        news,
        s.tick,
        'ENTSO-E / GRANN-TSO',
        {
          en: 'NEIGHBOR TSOs END EMERGENCY EPC: "Fix your own imbalances in Sundbyberg — our grids are strained too!"',
          sv: 'GRANN-TSO:ERNA AVBRYTER NÖDEFFEKTEN: "Städa upp era egna obalanser i Sundbyberg — våra nät går på knäna!"',
        },
        'warn'
      );
    }
  }
  if (totalCountertradeAbs > 900) {
    goodwillDelta -= 0.35;
  }
  if (s.nordicPicassoPool) {
    goodwillDelta += 0.12;
  }
  s.tsoGoodwill = Number(clamp(s.tsoGoodwill + goodwillDelta, 0, 100).toFixed(1));

  // Public Approval (with Vault-Hoarding Outrage when SVK sits on >80 Mdr while prices hurt!)
  let approvalDelta = 0;
  const se4Price = s.zones.SE4.spotPriceOre;
  const se3Price = s.zones.SE3.spotPriceOre;

  if (se4Price > 480 || se3Price > 380) {
    approvalDelta -= 1.25;
  } else if (se4Price > 250 || se3Price > 190) {
    approvalDelta -= 0.58;
  } else if (se4Price < 130 && se3Price < 95 && s.publicApproval < 82) {
    approvalDelta += 0.22;
  }
  if (s.bottleneckMdr > 80 && (se4Price > 240 || se3Price > 180)) {
    approvalDelta -= 0.62; // Citizens furious at SVK hoarding 80+ billion SEK during price spikes!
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
  s.publicApproval = Number(clamp(s.publicApproval + approvalDelta, 0, 100).toFixed(1));

  // EU / ACER Fury (Note: Using legal TSO Mothandel or EPC does NOT anger ACER, unlike unilateral cable throttling!)
  let euDelta = -0.16;
  if (s.germanCableThrottle) {
    euDelta = 1.45;
  }
  if (!s.flowBasedActive) {
    euDelta += 0.35;
  }
  if (s.nordicPicassoPool) {
    euDelta -= 0.16; // Brussels LOVES PICASSO & MARI!
  }
  s.euFury = Number(clamp(s.euFury + euDelta, 0, 100).toFixed(1));

  // 8. Satirical Reactive Tabloid Headlines & Ambient Swedish Grid Comedy
  if (s.tick % 10 === 0) {
    if (s.karlshamnActive && s.tick % 20 === 0) {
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
    } else if (se4Price >= 520 && s.zones.SE1.spotPriceOre <= 25 && s.tick % 20 === 0) {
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
    } else {
      // Pick an un-aired ambient Swedish grid comedy flash!
      let poolIndices = AMBIENT_FUNNY_HEADLINES.map((_, i) => i).filter(
        (i) => !s.usedJokeIndices.includes(i)
      );
      if (poolIndices.length === 0) {
        poolIndices = AMBIENT_FUNNY_HEADLINES.map((_, i) => i);
        s.usedJokeIndices = [];
      }
      const chosenIdx = poolIndices[Math.floor(Math.random() * poolIndices.length)];
      const joke = AMBIENT_FUNNY_HEADLINES[chosenIdx];
      s.usedJokeIndices = [...s.usedJokeIndices, chosenIdx];
      news = appendNews(news, s.tick, joke.outlet, joke.text, joke.severity);
    }
  }

  // 9a. State-Triggered Situational Dilemmas (fire dynamically when specific conditions occur!)
  if (!s.activeDilemma && s.tick > 18) {
    if (
      s.euFury >= 72 &&
      !s.triggeredEvents.includes('acer_arlanda_raid_warning')
    ) {
      s.activeDilemma = SITUATIONAL_DILEMMAS.acer_arlanda_raid_warning;
      s.triggeredEvents = [...s.triggeredEvents, 'acer_arlanda_raid_warning'];
    } else if (
      s.hydroReservoirPct <= 26 &&
      !s.triggeredEvents.includes('reservoir_low_volvo240')
    ) {
      s.activeDilemma = SITUATIONAL_DILEMMAS.reservoir_low_volvo240;
      s.triggeredEvents = [...s.triggeredEvents, 'reservoir_low_volvo240'];
    } else if (
      s.bottleneckMdr >= 90 &&
      se4Price >= 250 &&
      !s.triggeredEvents.includes('vault_hoard_scrooge')
    ) {
      s.activeDilemma = SITUATIONAL_DILEMMAS.vault_hoard_scrooge;
      s.triggeredEvents = [...s.triggeredEvents, 'vault_hoard_scrooge'];
    } else if (
      s.oilBurnedLiters >= 700_000 &&
      s.karlshamnActive &&
      !s.triggeredEvents.includes('karlshamn_oil_armada')
    ) {
      s.activeDilemma = SITUATIONAL_DILEMMAS.karlshamn_oil_armada;
      s.triggeredEvents = [...s.triggeredEvents, 'karlshamn_oil_armada'];
    } else if (
      se4Price - s.zones.SE1.spotPriceOre >= 420 &&
      s.tick > 55 &&
      !s.triggeredEvents.includes('price_divide_tractor_blockade')
    ) {
      s.activeDilemma = SITUATIONAL_DILEMMAS.price_divide_tractor_blockade;
      s.triggeredEvents = [...s.triggeredEvents, 'price_divide_tractor_blockade'];
    } else if (
      s.frequencyHz >= 50.28 &&
      !s.triggeredEvents.includes('minuspris_bastu_bonanza')
    ) {
      s.activeDilemma = SITUATIONAL_DILEMMAS.minuspris_bastu_bonanza;
      s.triggeredEvents = [...s.triggeredEvents, 'minuspris_bastu_bonanza'];
    }
  }

  // 9b. Shuffled Random-Order Crisis Dilemmas (Kommunalt Veto, Vole, Anchor, Jellyfish, EU Raid, etc.)
  const valveUpgraded = s.upgradeMods.valveProtected;

  if (s.tick >= s.nextDilemmaTick && !s.activeDilemma) {
    let deck = [...s.dilemmaDeck];
    if (deck.length === 0) {
      // Reshuffle full deck (great for Endless mode too!)
      deck = shuffleArray(Object.keys(SCRIPTED_DILEMMAS));
    }

    // Skip reactor-fault dilemmas if player already upgraded the 1985 turbine valves & jellyfish filters!
    while (
      deck.length > 0 &&
      valveUpgraded &&
      (deck[0] === 'oskarshamn_valve_january' || deck[0] === 'ringhals_jellyfish')
    ) {
      deck.shift();
    }

    const nextId = deck.shift();
    if (nextId && SCRIPTED_DILEMMAS[nextId]) {
      s.activeDilemma = SCRIPTED_DILEMMAS[nextId];
      s.triggeredEvents = [...s.triggeredEvents, nextId];
    }
    s.dilemmaDeck = deck;
    s.nextDilemmaTick = s.tick + 13 + Math.floor(Math.random() * 7); // random 13..19 tick spacing
  }

  // 10. Win / Loss Checks
  if (s.frequencyHz < 49.5 || s.frequencyHz > 50.5) {
    s.frequencyDangerTicks += 1;
    if (s.frequencyDangerTicks === 2) {
      news = appendNews(
        news,
        s.tick,
        'SYSTEMSKYDDSLARM',
        {
          en: `CRITICAL FREQUENCY (${s.frequencyHz.toFixed(2)} Hz)! Check culprit zone (${s.culprit.culpritZone ?? 'SE3'}) — activate mFRR or HVDC Nödeffekt!`,
          sv: `KRITISK FREKVENS (${s.frequencyHz.toFixed(2)} Hz)! Kolla orsakande elområde (${s.culprit.culpritZone ?? 'SE3'}) — ropa av mFRR eller HVDC Nödeffekt!`,
        },
        'crisis'
      );
    }
    if (s.frequencyDangerTicks >= 8) {
      s.outcome = s.frequencyHz < 49.5 ? 'lost_blackout_low' : 'lost_blackout_high';
    }
  } else {
    s.frequencyDangerTicks = Math.max(0, s.frequencyDangerTicks - 1);
  }

  if (s.outcome === 'playing' || s.outcome === 'endless') {
    if (s.publicApproval <= 0) {
      s.outcome = 'lost_fired_public';
    } else if (s.euFury >= 100) {
      s.outcome = 'lost_fired_eu';
    } else if (!s.endlessMode && s.tick >= 205) {
      s.outcome = 'won_campaign';
    }
  }

  s.news = news;
  return s;
}
