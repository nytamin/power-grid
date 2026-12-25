export type Language = 'en' | 'sv';

export interface Bilingual {
  en: string;
  sv: string;
}

export type ZoneId = 'SE1' | 'SE2' | 'SE3' | 'SE4';

export type SimSpeed = 0 | 0.5 | 1 | 2;

export type ReactorId = 'forsmark' | 'ringhals' | 'oskarshamn3';

export interface ReactorState {
  id: ReactorId;
  name: string;
  zone: 'SE3';
  capacityMW: number;
  online: boolean;
  faultTicks: number;
  faultReason?: Bilingual;
}

export type WeatherId =
  | 'normal_autumn'
  | 'atlantic_storm'
  | 'polar_cold'
  | 'christmas_peak'
  | 'dunkelflaute'
  | 'continental_crisis';

export type NationalEventId =
  | 'fredagsmys_tacos'
  | 'freezing_rain_icing'
  | 'lucia_saffron_buns'
  | 'kalle_anka_lull'
  | 'christmas_ham_surge'
  | 'boxing_day_hurricane'
  | 'new_year_hot_tubs'
  | 'nikkaluokta_arctic_freeze'
  | 'soccer_halftime_kettle'
  | 'sportlov_ev_migration'
  | 'melodifestivalen_final'
  | 'vasaloppet_blueberry'
  | 'spring_solar_shock';

export interface NationalEventDef {
  id: NationalEventId;
  emoji: string;
  category: 'christmas' | 'culture_tv' | 'sportlov' | 'extreme_weather';
  title: Bilingual;
  tagline: Bilingual;
  zonalDemandAddMW: Record<ZoneId, number>;
  windOverrideMult?: number;
  snitt2DerateMult?: number;
  solarBonusMW?: Record<ZoneId, number>;
}

export interface ScheduledNationalEvent {
  startTick: number;
  durationTicks: number;
  eventId: NationalEventId;
}

export interface WeatherProfile {
  id: WeatherId;
  name: Bilingual;
  description: Bilingual;
  tempC: { SE1: number; SE2: number; SE3: number; SE4: number };
  windFactor: { SE1: number; SE2: number; SE3: number; SE4: number };
  demandMultiplier: number;
  euPriceOre: number;
  continentalPullFactor: number; // 0..1 pull on DE/PL/LT subsea cables
  nordicBalanceBiasMW: {
    NO: number; // + means NO has surplus to export to SE, - means NO imports from SE
    FI: number; // typically negative (Finland imports from SE1/SE3) unless OL3 + wind boom
    DK: number; // + during wind storms, - during calm Dunkelflaute
  };
}

export interface ZoneState {
  id: ZoneId;
  code: ZoneId;
  name: Bilingual;
  regionLabel: Bilingual;
  hydroMaxMW: number;
  windMaxMW: number;
  solarMaxMW: number;
  baseDemandMW: number;
  addedIndustrialMW: number;
  genHydroMW: number;
  genWindMW: number;
  genNuclearMW: number;
  genThermalMW: number;
  genSolarMW: number;
  unrestrictedDemandMW: number;
  curtailedDemandMW: number;
  demandMW: number;
  externalNetMW: number; // + importing from foreign TSO into this zone, - exporting abroad
  netTransferMW: number; // domestic North-South net transfer
  unmetDemandMW: number;
  spotPriceOre: number;
  brownout: boolean;
}

export type CorridorId = 'SNITT1' | 'SNITT2' | 'SNITT4';

export interface CorridorState {
  id: CorridorId;
  from: ZoneId;
  to: ZoneId;
  name: Bilingual;
  vintageYear: number;
  baseLimitMW: number;
  currentLimitMW: number;
  flowMW: number;
  congested: boolean;
  nonIntuitiveGlitch: boolean;
}

// Official SVK 2026 Reserve Tiers (Sweden = 37.75% Nordic key)
export interface ReserveState {
  // FCR-N: Normal operation (49.90 - 50.10 Hz), ±226 MW in 2026
  fcrNMaxMW: number;
  fcrNActiveMW: number;

  // FCR-D Up: Disturbance (<49.90 -> 49.50 Hz), +547 MW in 2026
  fcrDUpMaxMW: number;
  fcrDUpActiveMW: number;

  // FCR-D Down: Disturbance (>50.10 -> 50.50 Hz), -528 MW in 2026
  fcrDDownMaxMW: number;
  fcrDDownActiveMW: number;

  // aFRR: Automatic Frequency Restoration Reserve (PICASSO), +97 / -124 MW base (or +240 / -290 MW pooled)
  afrrEnabled: boolean;
  afrrUpMaxMW: number;
  afrrDownMaxMW: number;
  afrrActiveMW: number;

  // mFRR: Manual Frequency Restoration Reserve (MARI / EAM), +1,300 / -1,155 MW in 2026
  mfrrUpMaxMW: number;
  mfrrDownMaxMW: number;
  mfrrByZone: Record<ZoneId, number>; // Manual operator activation per elområde!
  mfrrTotalActiveMW: number;

  // BESS fast battery reserve (if built)
  bessMaxMW: number;
  bessActiveMW: number;

  // Sum of all active reserves supporting frequency
  totalActiveMW: number;
}

export type NeighborTSOId =
  | 'NO_STATNETT'
  | 'FI_FINGRID'
  | 'DK_ENERGINET'
  | 'DE_50HERTZ'
  | 'PL_PSE'
  | 'LT_LITGRID';

export interface NeighborTSOState {
  id: NeighborTSOId;
  countryCode: 'NO' | 'FI' | 'DK' | 'DE' | 'PL' | 'LT';
  flag: string;
  tsoName: string;
  interconnectorName: Bilingual;
  syncArea: 'nordic' | 'continental_baltic';
  primaryZone: ZoneId; // Primary Swedish connection zone for display & zonal balance
  maxCapacityMW: number;
  marketFlowMW: number;      // + = Sweden importing, - = Sweden exporting
  countertradeMW: number;    // Operator-ordered Mothandel (+import help / -export dump)
  emergencyEpcMW: number;    // HVDC Nödeffekt (Emergency Power Control)
  netFlowMW: number;         // Total clamped cross-border MW (+import to Sweden, -export from Sweden)
  statusNote: Bilingual;
}

export interface FrequencyCulprit {
  active: boolean;
  direction: 'down' | 'up' | 'stable';
  culpritZone: ZoneId | null;
  culpritDeltaMW: number;
  zoneDeltasMW: Record<ZoneId, number>; // Signed ΔMW vs balanced reference per elområde
  explanation: Bilingual;
}

export interface ConnectionApplicant {
  id: string;
  name: string;
  sector: Bilingual;
  zone: ZoneId;
  demandMW: number;
  feeMdr: number;
  approvalAccept: number;
  approvalReject: number;
  pitch: Bilingual;
  irony: Bilingual;
}

export type ProjectStatus =
  | 'available'
  | 'building'
  | 'completed'
  | 'twisted'
  | 'failed'
  | 'vetoed';

export interface GridProject {
  id: string;
  title: Bilingual;
  category: 'quick' | 'grid' | 'wind' | 'nuclear' | 'flex';
  costMdr: number;
  durationTicks: number;
  progressTicks: number;
  riskPct: number; // % chance of failure, veto, or unexpected twist!
  status: ProjectStatus;
  hidden?: boolean;
  description: Bilingual;
  irony: Bilingual;
  outcomeNote?: Bilingual;
}

export interface UpgradeModifiers {
  snitt1BonusMW: number;
  snitt2BonusMW: number;
  snitt4BonusMW: number;
  windBonusByZone: Record<ZoneId, number>;
  nuclearBonusSE3MW: number;
  nuclearBonusSE4MW: number;
  thermalBonusSE3MW: number;
  karlshamnBonusMW: number;
  solarConstantSE4MW: number;
  demandDeltaByZone: Record<ZoneId, number>;
  residentialMult: number;
  afrrBonusMW: number;
  bessBonusMW: number;
  hydroDrainMult: number;
  euContagionMult: number;
  blockNonIntuitive: boolean;
  valveProtected: boolean;
  arneWeiseAi: boolean;
  deIcingProtected: boolean;
  radarProtected: boolean;
}

export interface DilemmaChoice {
  label: Bilingual;
  tooltip: Bilingual;
  effect: (state: GameState) => Partial<GameState> & {
    logHeadline?: { outlet: string; text: Bilingual; severity: NewsItem['severity'] };
  };
}

export interface CrisisDilemma {
  id: string;
  sender: Bilingual;
  title: Bilingual;
  body: Bilingual;
  choices: DilemmaChoice[];
}

export interface NewsItem {
  id: string;
  timeLabel: string;
  outlet: string;
  headline: Bilingual;
  severity: 'info' | 'warn' | 'crisis' | 'good';
}

export interface ChapterDef {
  index: number;
  monthLabel: Bilingual;
  title: Bilingual;
  briefing: Bilingual;
  startTick: number;
  endTick: number;
  defaultWeather: WeatherId;
}

export type GameOutcome =
  | 'playing'
  | 'won_campaign'
  | 'endless'
  | 'lost_blackout_low'
  | 'lost_blackout_high'
  | 'lost_fired_public'
  | 'lost_fired_eu'
  | 'lost_bankrupt';

export interface CashflowBreakdown {
  tariffRevenueMdr: number;
  bottleneckRevenueMdr: number;
  overprodCostMdr: number;
  dispatchCostMdr: number;
  ancillaryCostMdr: number;
  curtailmentCostMdr: number;
  totalRevenueMdr: number;
  totalCostMdr: number;
  netPerTickMdr: number;
}

export interface CampaignMetrics {
  stableFreqTicks: number;
  se4PriceSumOre: number;
  totalOverprodCostMdr: number;
  minVaultMdr: number;
}

export interface MandateGoalStatus {
  id: 'stability' | 'affordability' | 'upgrades' | 'solvency';
  label: Bilingual;
  target: Bilingual;
  currentText: string;
  met: boolean;
}

export interface CampaignEvaluation {
  goals: MandateGoalStatus[];
  metCount: number;
  uptimePct: number;
  avgSe4PriceOre: number;
  completedUpgrades: number;
  grade: 'S' | 'A' | 'B' | 'C' | 'D' | 'F';
}

export interface GameState {
  tick: number;
  speed: SimSpeed;
  outcome: GameOutcome;
  endlessMode: boolean;

  // Core Grid Physics & National Sums
  frequencyHz: number;
  frequencyDangerTicks: number;
  totalGenMW: number;          // Sum of Swedish Production (Hydro + Wind + Nuclear + Thermal)
  totalDemandMW: number;       // Sum of Swedish Consumption (SE1 + SE2 + SE3 + SE4)
  totalCurtailedMW: number;    // Sum of forced large-consumer demand reduction across SE1..SE4
  netCrossBorderMW: number;    // + Net Import into Sweden, - Net Export out of Sweden
  uncompensatedImbalanceMW: number; // Prod + NetImport + mFRR - Consumption (before auto FCR/aFRR)
  netSystemImbalanceMW: number;     // Residual imbalance after all reserves
  inertiaScore: number;        // Svängmassa
  culprit: FrequencyCulprit;   // Identifies which elområde is pushing Hz up or down!

  // Ancillary Services & Balancing Markets (SVK 2026)
  reserves: ReserveState;

  // External Cooperating TSOs
  neighbors: Record<NeighborTSOId, NeighborTSOState>;
  nordicPicassoPool: boolean;  // NBM / PICASSO & MARI pooling with Statnett/Fingrid/Energinet
  hvdcEpcActive: boolean;      // Emergency Power Control (Nödeffekt) across HVDC links
  tsoGoodwill: number;         // 0..100% Trust/solidarity with neighboring TSOs

  // Operator Levers
  productionThrottleByZone: Record<ZoneId, number>;  // 5..100% controllable generation per elområde (SE1..SE4)
  consumptionThrottleByZone: Record<ZoneId, number>; // 20..100% allowed large-consumer load per elområde (SE1..SE4)
  windCurtailmentPct: number;
  karlshamnActive: boolean;
  flowBasedActive: boolean;
  germanCableThrottle: boolean; // Unilateral fake maintenance (angers EU!)
  kvartsprisShockActive: boolean;
  moratoriumTicks: number;
  woolSavingsTicks: number;     // "Ullunderställ & 90s dusch" campaign (-7% household load)
  spinCooldownTicks: number;    // Cooldown for Ministerns Pressrum PR stunts
  elstodCooldownTicks: number;  // Försäkringskassan processing cooldown (16 ticks)
  nordBaltSeveredTicks: number; // Shadow-fleet anchor dragged over NordBalt 700 MW cable!
  substationRodentTicks: number;// Vole + Paw Patrol foil balloon derating Snitt 2/4!

  // Macro Resources & Economy
  hydroReservoirPct: number;
  bottleneckMdr: number;
  bottleneckRatePerTick: number; // Bottleneck spread revenue component (Mdr/t)
  cashflow: CashflowBreakdown;   // Full live P&L (revenues - operating/overprod/balancing costs)
  metrics: CampaignMetrics;      // Cumulative Winter Mandate tracking
  bankruptcyWarned: boolean;
  publicApproval: number;
  euFury: number;
  oilBurnedLiters: number;

  // Entities
  weatherId: WeatherId;
  activeNationalEvent: { id: NationalEventId; ticksLeft: number } | null;
  upcomingNationalEvent: { id: NationalEventId; startsInTicks: number } | null;
  nonIntuitiveTicks: number;
  reactors: Record<ReactorId, ReactorState>;
  zones: Record<ZoneId, ZoneState>;
  corridors: Record<CorridorId, CorridorState>;
  baselineZoneNetMW: Record<ZoneId, number>; // Reference balanced zonal net MW at 50.00 Hz
  applicants: ConnectionApplicant[];
  projects: GridProject[];
  upgradeMods: UpgradeModifiers;
  activeDilemma: CrisisDilemma | null;
  dilemmaDeck: string[];
  nextDilemmaTick: number;
  eventTimeline: ScheduledNationalEvent[];
  triggeredEvents: string[];
  usedJokeIndices: number[];
  news: NewsItem[];
  freqHistory: number[];
}
