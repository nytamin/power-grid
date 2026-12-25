export type Language = 'en' | 'sv';

export interface Bilingual {
  en: string;
  sv: string;
}

export type ZoneId = 'SE1' | 'SE2' | 'SE3' | 'SE4';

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

export interface WeatherProfile {
  id: WeatherId;
  name: Bilingual;
  description: Bilingual;
  tempC: { SE1: number; SE2: number; SE3: number; SE4: number };
  windFactor: { SE1: number; SE2: number; SE3: number; SE4: number };
  demandMultiplier: number;
  euPriceOre: number; // Continental European price pulling on SE4
  euPullMW: number;   // How strongly Germany/Continent tries to import from SE4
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
  demandMW: number;
  netTransferMW: number; // positive = receiving, negative = exporting
  unmetDemandMW: number;
  spotPriceOre: number;
  brownout: boolean;
}

export type CorridorId = 'SNITT1' | 'SNITT2' | 'SNITT4' | 'BALTIC';

export interface CorridorState {
  id: CorridorId;
  from: ZoneId;
  to: ZoneId | 'EU';
  name: Bilingual;
  vintageYear: number;
  baseLimitMW: number;
  currentLimitMW: number;
  flowMW: number;
  congested: boolean;
  nonIntuitiveGlitch: boolean;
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

export interface GridProject {
  id: string;
  title: Bilingual;
  category: 'grid' | 'wind' | 'nuclear' | 'flex';
  costMdr: number;
  durationTicks: number;
  progressTicks: number;
  status: 'available' | 'building' | 'completed' | 'vetoed';
  description: Bilingual;
  irony: Bilingual;
  vetoReason?: Bilingual;
}

export interface DilemmaChoice {
  label: Bilingual;
  tooltip: Bilingual;
  effect: (state: GameState) => Partial<GameState> & { logHeadline?: { outlet: string; text: Bilingual; severity: NewsItem['severity'] } };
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
  | 'lost_fired_eu';

export interface GameState {
  tick: number;
  speed: 0 | 1 | 2;
  outcome: GameOutcome;
  endlessMode: boolean;

  // Core Grid Physics
  frequencyHz: number;
  frequencyDangerTicks: number; // ticks spent <49.55 or >50.45 Hz
  totalGenMW: number;
  totalDemandMW: number;
  totalExportMW: number;
  inertiaScore: number; // Svängmassa from hydro + nuclear

  // Operator Levers
  hydroThrottleNorth: number; // 0..100% for SE1+SE2
  hydroThrottleSouth: number; // 0..100% for SE3+SE4
  windCurtailmentPct: number; // 0..60% wind curtailment during storms
  karlshamnActive: boolean;   // 660 MW oil reserve in SE4
  flowBasedActive: boolean;   // Oct 2024 Flow-Based algorithm
  germanCableThrottle: boolean; // "Fake technical maintenance" on Baltic Cable
  kvartsprisShockActive: boolean; // 15-min peak tariff scaring households (-14% residential load)
  moratoriumTicks: number;    // Dec 2026 7-month Anslutningsstopp active ticks

  // Macro Resources
  hydroReservoirPct: number;  // 0..100% Vattenmagasin
  bottleneckMdr: number;      // Flaskhalsintäkter in Billion SEK (starts around 62.4 Mdr!)
  bottleneckRatePerTick: number;
  publicApproval: number;     // 0..100% Folkets tålamod
  euFury: number;             // 0..100% ACER / Brussels anger
  oilBurnedLiters: number;    // Track liters of oil burned at Karlshamnsverket!
  bessAutoMW: number;         // Installed battery storage auto-balancing MW

  // Entities
  weatherId: WeatherId;
  nonIntuitiveTicks: number;
  reactors: Record<ReactorId, ReactorState>;
  zones: Record<ZoneId, ZoneState>;
  corridors: Record<CorridorId, CorridorState>;
  applicants: ConnectionApplicant[];
  projects: GridProject[];
  activeDilemma: CrisisDilemma | null;
  triggeredEvents: string[];
  news: NewsItem[];
  freqHistory: number[];
}
