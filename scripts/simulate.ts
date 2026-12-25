import {
  createInitialGameState,
  evaluateCampaignGoals,
  recomputeInstantGridMetrics,
  stepSimulation,
} from '../src/engine/simulation.ts';
import { GameOutcome, GameState, NeighborTSOId, ZoneId } from '../src/types.ts';

type Archetype =
  | 'afk_coffee'
  | 'overproducer_populist'
  | 'casual_reactive'
  | 'skilled_svk'
  | 'greedy_hoarder';

interface RunMetrics {
  archetype: Archetype;
  outcome: GameOutcome;
  grade: string;
  goalsMet: number;
  uptimePct: number;
  avgSe4Price: number;
  overprodCostMdr: number;
  minVaultMdr: number;
  finalTick: number;
  minFreq: number;
  maxFreq: number;
  minReservoir: number;
  finalReservoir: number;
  maxVaultMdr: number;
  finalVaultMdr: number;
  minApproval: number;
  finalApproval: number;
  maxEuFury: number;
  oilBurnedK: number;
  maxSe4Price: number;
  minSe1Price: number;
  upgradesBuilt: number;
  upgradesFailedOrTwisted: number;
  dilemmasSeen: number;
  situationalTriggered: string[];
  deathWeather: string;
  deathNationalEvent: string;
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function applyBotPolicy(s: GameState, archetype: Archetype): GameState {
  let state = { ...s };

  // Resolve any open dilemma first
  if (state.activeDilemma) {
    const choices = state.activeDilemma.choices;
    let pickIdx = 0;
    if (archetype === 'afk_coffee' || archetype === 'casual_reactive') {
      pickIdx = Math.floor(Math.random() * choices.length);
    } else if (archetype === 'greedy_hoarder') {
      // Picks choice 0 (usually nationalist / stingy)
      pickIdx = 0;
    } else {
      // Skilled picks choice 0 unless vault > 25 and choice 1/2 saves blackout/approval
      pickIdx = state.publicApproval < 40 && choices.length > 2 ? 2 : 0;
    }
    const patch = choices[pickIdx].effect(state);
    const { logHeadline: _unused, ...rest } = patch;
    state = recomputeInstantGridMetrics({
      ...state,
      ...rest,
      activeDilemma: null,
    });
  }

  if (archetype === 'afk_coffee') {
    return state;
  }

  const freq = state.frequencyHz;
  const imb = state.uncompensatedImbalanceMW;

  if (archetype === 'overproducer_populist') {
    // Cranks SE3/SE4 & northern production very high + Karlshamn to keep consumer prices dirt cheap,
    // using mFRR Down & wind curtailment to keep 50 Hz alive while burning the treasury on overproduction!
    const tooHigh = freq > 50.12;
    state.productionThrottleByZone = {
      SE1: tooHigh ? 74 : 96,
      SE2: tooHigh ? 74 : 96,
      SE3: 100,
      SE4: 100,
    };
    state.karlshamnActive = true;
    state.windCurtailmentPct = freq > 50.12 ? 60 : freq > 50.03 ? 35 : 0;
    if (freq > 50.08) {
      state.reserves = {
        ...state.reserves,
        mfrrByZone: { SE1: -450, SE2: -450, SE3: 0, SE4: 0 },
      };
    } else if (freq < 49.85) {
      state.reserves = {
        ...state.reserves,
        mfrrByZone: { SE1: 0, SE2: 0, SE3: 300, SE4: 300 },
      };
    } else {
      state.reserves = {
        ...state.reserves,
        mfrrByZone: { SE1: -200, SE2: -200, SE3: 0, SE4: 0 },
      };
    }
    return recomputeInstantGridMetrics(state);
  }

  if (archetype === 'casual_reactive') {
    const zOrder: ZoneId[] = ['SE1', 'SE2', 'SE3', 'SE4'];
    // Only reacts once frequency noticeably drifts (>0.12 Hz)
    if (freq < 49.86) {
      const nextProd = { ...state.productionThrottleByZone };
      for (const z of zOrder) {
        nextProd[z] = clamp(nextProd[z] + 10, 5, 100);
      }
      state.productionThrottleByZone = nextProd;
      if (freq < 49.65) {
        state.karlshamnActive = true;
        // Emergency industrial curtailment in culprit zone
        const cz = state.culprit.culpritZone ?? 'SE3';
        state.consumptionThrottleByZone = {
          ...state.consumptionThrottleByZone,
          [cz]: clamp(state.consumptionThrottleByZone[cz] - 20, 40, 100),
        };
      }
    } else if (freq > 50.14) {
      state.productionThrottleByZone = {
        ...state.productionThrottleByZone,
        SE1: clamp(state.productionThrottleByZone.SE1 - 10, 5, 100),
        SE2: clamp(state.productionThrottleByZone.SE2 - 10, 5, 100),
      };
      state.consumptionThrottleByZone = { SE1: 100, SE2: 100, SE3: 100, SE4: 100 };
      state.karlshamnActive = false;
      if (freq > 50.28) {
        state.windCurtailmentPct = clamp(state.windCurtailmentPct + 18, 0, 65);
      }
    } else {
      state.windCurtailmentPct = Math.max(0, state.windCurtailmentPct - 10);
      // Gradually restore industrial demand when frequency is healthy
      const nextCons = { ...state.consumptionThrottleByZone };
      for (const z of zOrder) {
        nextCons[z] = clamp(nextCons[z] + 10, 20, 100);
      }
      state.consumptionThrottleByZone = nextCons;
    }

    // Panic Elstöd when public approval drops low (respects 16-tick Försäkringskassan cooldown!)
    if (state.publicApproval < 32 && state.bottleneckMdr >= 10 && state.elstodCooldownTicks === 0) {
      state.bottleneckMdr -= 10;
      state.publicApproval = Math.min(100, state.publicApproval + 16);
      state.elstodCooldownTicks = 16;
    }

    // Occasionally buys a random affordable upgrade
    if (state.tick % 9 === 0) {
      const avail = state.projects.filter(
        (p) => p.status === 'available' && p.costMdr <= state.bottleneckMdr - 12
      );
      if (avail.length > 0) {
        const pick = avail[Math.floor(Math.random() * avail.length)];
        state.bottleneckMdr -= pick.costMdr;
        state.projects = state.projects.map((p) =>
          p.id === pick.id ? { ...p, status: 'building', progressTicks: 0 } : p
        );
      }
    }

    return recomputeInstantGridMetrics(state);
  }

  if (archetype === 'greedy_hoarder') {
    // Unilaterally throttles German cable, refuses to pay Elstöd, approves every applicant for fees!
    state.germanCableThrottle = true;
    if (state.applicants.length > 0 && state.moratoriumTicks === 0 && state.tick % 6 === 0) {
      const app = state.applicants[0];
      state.bottleneckMdr += app.feeMdr;
      state.applicants = state.applicants.slice(1);
      state.zones = {
        ...state.zones,
        [app.zone]: {
          ...state.zones[app.zone],
          addedIndustrialMW: state.zones[app.zone].addedIndustrialMW + app.demandMW,
        },
      };
    }
    // Basic zonal production balancing (refuses to curtail paying industrial customers)
    const stepPct = clamp(Math.round(-imb / 220), -14, 14);
    state.productionThrottleByZone = {
      SE1: clamp(state.productionThrottleByZone.SE1 + stepPct, 5, 100),
      SE2: clamp(state.productionThrottleByZone.SE2 + stepPct, 5, 100),
      SE3: clamp(state.productionThrottleByZone.SE3 + stepPct, 5, 100),
      SE4: clamp(state.productionThrottleByZone.SE4 + stepPct, 5, 100),
    };
    state.karlshamnActive = freq < 49.72;
    state.windCurtailmentPct = freq > 50.22 ? 35 : 0;
    return recomputeInstantGridMetrics(state);
  }

  // ARCHETYPE: 'skilled_svk'
  state.nordicPicassoPool = true;

  // Smart fiscal + frequency dispatch:
  // Avoids wasteful overproduction (keeps SE1/SE2 hydro tight near 50.00 Hz, only runs expensive SE3/SE4 peak CHP or Karlshamn when truly needed!)
  const targetZone: ZoneId = state.culprit.culpritZone ?? 'SE3';

  if (imb < -220) {
    if (state.hydroReservoirPct > 28 && (state.productionThrottleByZone.SE1 < 86 || state.productionThrottleByZone.SE2 < 86)) {
      const add = clamp(Math.round(-imb / 230), 2, 14);
      state.productionThrottleByZone = {
        SE1: clamp(state.productionThrottleByZone.SE1 + add, 5, 90),
        SE2: clamp(state.productionThrottleByZone.SE2 + add, 5, 90),
        SE3: clamp(state.productionThrottleByZone.SE3 + Math.round(add * 0.6), 5, 82),
        SE4: clamp(state.productionThrottleByZone.SE4 + Math.round(add * 0.6), 5, 82),
      };
    } else {
      const curMfrr = state.reserves.mfrrTotalActiveMW;
      if (curMfrr <= state.reserves.mfrrUpMaxMW - 250) {
        state.reserves = {
          ...state.reserves,
          mfrrByZone: {
            ...state.reserves.mfrrByZone,
            [targetZone]: state.reserves.mfrrByZone[targetZone] + 250,
          },
        };
      }
      if (imb < -650) {
        state.karlshamnActive = true;
        state.consumptionThrottleByZone = {
          ...state.consumptionThrottleByZone,
          [targetZone]: clamp(state.consumptionThrottleByZone[targetZone] - 12, 65, 100),
        };
        (['NO_STATNETT', 'DK_ENERGINET', 'FI_FINGRID'] as NeighborTSOId[]).forEach((nId) => {
          state.neighbors = {
            ...state.neighbors,
            [nId]: { ...state.neighbors[nId], countertradeMW: 350 },
          };
        });
      }
      if (freq < 49.62 && state.tsoGoodwill > 20) {
        state.hvdcEpcActive = true;
      }
    }
  } else if (imb > 160) {
    // Promptly turn off costly peaking & scale back production to avoid overproduction drain!
    state.karlshamnActive = false;
    state.hvdcEpcActive = false;
    state.consumptionThrottleByZone = { SE1: 100, SE2: 100, SE3: 100, SE4: 100 };
    if (state.reserves.mfrrTotalActiveMW > 0) {
      state.reserves = {
        ...state.reserves,
        mfrrByZone: { SE1: 0, SE2: 0, SE3: 0, SE4: 0 },
      };
    }
    const sub = clamp(Math.round(imb / 210), 3, 16);
    state.productionThrottleByZone = {
      SE1: clamp(state.productionThrottleByZone.SE1 - sub, 5, 100),
      SE2: clamp(state.productionThrottleByZone.SE2 - sub, 5, 100),
      SE3: clamp(state.productionThrottleByZone.SE3 - sub, 5, 55),
      SE4: clamp(state.productionThrottleByZone.SE4 - sub, 5, 55),
    };
    if (imb > 900 || freq > 50.18) {
      state.windCurtailmentPct = clamp(state.windCurtailmentPct + 18, 0, 65);
    }
  } else {
    // Calm equilibrium: shed expensive fuel & curtailment costs
    state.windCurtailmentPct = Math.max(0, state.windCurtailmentPct - 12);
    if (state.productionThrottleByZone.SE3 > 55 && imb > -80) {
      state.productionThrottleByZone = {
        ...state.productionThrottleByZone,
        SE3: Math.max(55, state.productionThrottleByZone.SE3 - 6),
        SE4: Math.max(55, state.productionThrottleByZone.SE4 - 6),
      };
    }
    state.consumptionThrottleByZone = {
      SE1: clamp(state.consumptionThrottleByZone.SE1 + 10, 20, 100),
      SE2: clamp(state.consumptionThrottleByZone.SE2 + 10, 20, 100),
      SE3: clamp(state.consumptionThrottleByZone.SE3 + 10, 20, 100),
      SE4: clamp(state.consumptionThrottleByZone.SE4 + 10, 20, 100),
    };
    if (freq > 49.94) {
      state.karlshamnActive = false;
      state.hvdcEpcActive = false;
      (['NO_STATNETT', 'DK_ENERGINET', 'FI_FINGRID'] as NeighborTSOId[]).forEach((nId) => {
        state.neighbors = {
          ...state.neighbors,
          [nId]: { ...state.neighbors[nId], countertradeMW: 0 },
        };
      });
    }
  }

  // Political Spin & Elstöd management
  if (state.publicApproval < 55 && state.spinCooldownTicks === 0) {
    state.publicApproval = Math.min(100, state.publicApproval + 5);
    state.spinCooldownTicks = 11;
  }
  if (state.publicApproval < 36 && state.bottleneckMdr >= 10 && state.elstodCooldownTicks === 0) {
    state.bottleneckMdr -= 10;
    state.publicApproval = Math.min(100, state.publicApproval + 16);
    state.elstodCooldownTicks = 16;
  }

  // Freeze connection queue during winter crunch
  if (state.moratoriumTicks === 0 && state.tick > 30) {
    state.moratoriumTicks = 35;
    state.publicApproval = Math.min(100, state.publicApproval + 4);
  }

  // Smart upgrade investments when cash allows (keep 12 Mdr reserve, prioritize southern price & Snitt relief!)
  const buildingNow = state.projects.filter((p) => p.status === 'building').length;
  if (buildingNow < 2 && state.tick % 4 === 0) {
    const priorityIds = [
      'baltic-phase-shifter-ring',
      'radar-bribe-package',
      'nordsyd-paketet',
      'baltic-offshore-wind',
      'arne-weise-tv-ai',
      'oskarshamn-valve-upgrade',
      'bess-svangmassa',
      'lkab-mine-pumped-hydro',
    ];
    const nextProj = priorityIds
      .map((id) => state.projects.find((p) => p.id === id))
      .find((p) => p && p.status === 'available' && p.costMdr <= state.bottleneckMdr - 12);
    if (nextProj) {
      state.bottleneckMdr -= nextProj.costMdr;
      state.projects = state.projects.map((p) =>
        p.id === nextProj.id ? { ...p, status: 'building', progressTicks: 0 } : p
      );
    }
  }

  return recomputeInstantGridMetrics(state);
}

function runSingleSimulation(archetype: Archetype): RunMetrics {
  let s = createInitialGameState();
  let minFreq = 50.0;
  let maxFreq = 50.0;
  let minReservoir = s.hydroReservoirPct;
  let maxVaultMdr = s.bottleneckMdr;
  let minApproval = s.publicApproval;
  let maxEuFury = s.euFury;
  let maxSe4Price = s.zones.SE4.spotPriceOre;
  let minSe1Price = s.zones.SE1.spotPriceOre;
  let dilemmasSeen = 0;

  while (s.outcome === 'playing' && s.tick < 220) {
    if (s.activeDilemma) {
      dilemmasSeen++;
    }
    s = applyBotPolicy(s, archetype);
    s = stepSimulation(s);

    minFreq = Math.min(minFreq, s.frequencyHz);
    maxFreq = Math.max(maxFreq, s.frequencyHz);
    minReservoir = Math.min(minReservoir, s.hydroReservoirPct);
    maxVaultMdr = Math.max(maxVaultMdr, s.bottleneckMdr);
    minApproval = Math.min(minApproval, s.publicApproval);
    maxEuFury = Math.max(maxEuFury, s.euFury);
    maxSe4Price = Math.max(maxSe4Price, s.zones.SE4.spotPriceOre);
    minSe1Price = Math.min(minSe1Price, s.zones.SE1.spotPriceOre);
  }

  const finishedProjs = s.projects.filter(
    (p) =>
      p.status === 'completed' ||
      p.status === 'twisted' ||
      p.status === 'failed' ||
      p.status === 'vetoed'
  );
  const failedOrTwisted = s.projects.filter(
    (p) => p.status === 'twisted' || p.status === 'failed' || p.status === 'vetoed'
  );

  const sitKeys = [
    'acer_arlanda_raid_warning',
    'reservoir_low_volvo240',
    'vault_hoard_scrooge',
    'karlshamn_oil_armada',
    'price_divide_tractor_blockade',
    'minuspris_bastu_bonanza',
  ];

  const evalRes = evaluateCampaignGoals(s);

  return {
    archetype,
    outcome: s.outcome,
    grade: evalRes.grade,
    goalsMet: evalRes.metCount,
    uptimePct: evalRes.uptimePct,
    avgSe4Price: evalRes.avgSe4PriceOre,
    overprodCostMdr: s.metrics.totalOverprodCostMdr,
    minVaultMdr: s.metrics.minVaultMdr,
    finalTick: s.tick,
    minFreq,
    maxFreq,
    minReservoir,
    finalReservoir: s.hydroReservoirPct,
    maxVaultMdr,
    finalVaultMdr: s.bottleneckMdr,
    minApproval,
    finalApproval: s.publicApproval,
    maxEuFury,
    oilBurnedK: Math.round(s.oilBurnedLiters / 1000),
    maxSe4Price,
    minSe1Price,
    upgradesBuilt: finishedProjs.length,
    upgradesFailedOrTwisted: failedOrTwisted.length,
    dilemmasSeen,
    situationalTriggered: s.triggeredEvents.filter((id) => sitKeys.includes(id)),
    deathWeather: s.weatherId,
    deathNationalEvent: s.activeNationalEvent?.id ?? 'none',
  };
}

const ARCHETYPES: Archetype[] = [
  'afk_coffee',
  'overproducer_populist',
  'casual_reactive',
  'skilled_svk',
  'greedy_hoarder',
];
const RUNS_PER_ARCHETYPE = 100;

console.log(`\n=== KONTROLLRUM SVERIGE: MONTE CARLO BENCHMARK (${RUNS_PER_ARCHETYPE * ARCHETYPES.length} RUNS) ===\n`);

for (const arch of ARCHETYPES) {
  const results: RunMetrics[] = [];
  for (let i = 0; i < RUNS_PER_ARCHETYPE; i++) {
    results.push(runSingleSimulation(arch));
  }

  const counts: Record<string, number> = {};
  const grades: Record<string, number> = {};
  const deathEvents: Record<string, number> = {};
  for (const r of results) {
    counts[r.outcome] = (counts[r.outcome] ?? 0) + 1;
    grades[r.grade] = (grades[r.grade] ?? 0) + 1;
    if (r.outcome !== 'won_campaign') {
      const key = `${r.deathWeather} + ${r.deathNationalEvent}`;
      deathEvents[key] = (deathEvents[key] ?? 0) + 1;
    }
  }

  const avg = (fn: (r: RunMetrics) => number) =>
    (results.reduce((a, r) => a + fn(r), 0) / results.length).toFixed(1);

  console.log(`--- Archetype: ${arch.toUpperCase()} (${RUNS_PER_ARCHETYPE} runs) ---`);
  console.log(`Outcomes:`, JSON.stringify(counts), '| Grades:', JSON.stringify(grades));
  console.log(
    `Avg Tick: ${avg((r) => r.finalTick)}/205 | Uptime: ${avg((r) => r.uptimePct)}% | Avg SE4: ${avg((r) => r.avgSe4Price)} öre | Overprod Cost: ${avg((r) => r.overprodCostMdr)} Mdr`
  );
  console.log(
    `Hydro Reservoir: min=${avg((r) => r.minReservoir)}%, end=${avg((r) => r.finalReservoir)}% | Vault: min=${avg((r) => r.minVaultMdr)}, peak=${avg((r) => r.maxVaultMdr)}, end=${avg((r) => r.finalVaultMdr)} Mdr`
  );
  console.log(
    `Public Approval: min=${avg((r) => r.minApproval)}%, end=${avg((r) => r.finalApproval)}% | Max EU Fury: ${avg((r) => r.maxEuFury)}% | Oil: ${avg((r) => r.oilBurnedK)}k L`
  );
  console.log(
    `Spot Spread: SE1 min=${avg((r) => r.minSe1Price)} öre, SE4 peak=${avg((r) => r.maxSe4Price)} öre | Upgrades: ${avg((r) => r.upgradesBuilt)} (${avg((r) => r.upgradesFailedOrTwisted)} twist/fail) | Goals Met: ${avg((r) => r.goalsMet)}/4`
  );
  const sitCounts: Record<string, number> = {};
  for (const r of results) {
    for (const sid of r.situationalTriggered) {
      sitCounts[sid] = (sitCounts[sid] ?? 0) + 1;
    }
  }
  console.log(`Situational Events Fired:`, JSON.stringify(sitCounts));
  const topDeaths = Object.entries(deathEvents)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4);
  if (topDeaths.length > 0) {
    console.log(`Top Loss Conditions:`, topDeaths.map(([k, v]) => `${k} (${v})`).join(', '));
  }
  console.log('');
}
