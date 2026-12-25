import {
  ChapterDef,
  ConnectionApplicant,
  CorridorId,
  CorridorState,
  CrisisDilemma,
  GridProject,
  NationalEventDef,
  NationalEventId,
  NeighborTSOId,
  NeighborTSOState,
  ReactorId,
  ReactorState,
  ReserveState,
  ScheduledNationalEvent,
  WeatherId,
  WeatherProfile,
  ZoneId,
  ZoneState,
} from '../types';

export const WEATHER_PROFILES: Record<WeatherId, WeatherProfile> = {
  normal_autumn: {
    id: 'normal_autumn',
    name: { en: 'Crisp Nordic Autumn', sv: 'Lagom Svensk Höst' },
    description: {
      en: 'Steady westerly winds and mild temperatures. Even a 1952 power line looks decent today.',
      sv: 'Jämn västvind och lagom temperatur. Till och med en stamnätsledning från 1952 ser pigg ut.',
    },
    tempC: { SE1: 1, SE2: 4, SE3: 8, SE4: 10 },
    windFactor: { SE1: 0.54, SE2: 0.56, SE3: 0.50, SE4: 0.54 },
    demandMultiplier: 1.0,
    euPriceOre: 115,
    continentalPullFactor: 0.48,
    nordicBalanceBiasMW: { NO: 250, FI: -450, DK: 120 },
  },
  atlantic_storm: {
    id: 'atlantic_storm',
    name: { en: 'Storm "Gudrun Jr" (Wind Surplus!)', sv: 'Höststormen "Gudrun Jr" (Minuspriser!)' },
    description: {
      en: 'Gale-force winds! Wind turbines surge toward 75% — watch over-frequency (>50.25 Hz) and negative prices!',
      sv: 'Orkanbyar! Vindkraften vräker ut el till minuspris — se upp för överfrekvens (>50,25 Hz)!',
    },
    tempC: { SE1: 2, SE2: 5, SE3: 9, SE4: 11 },
    windFactor: { SE1: 0.70, SE2: 0.75, SE3: 0.72, SE4: 0.76 },
    demandMultiplier: 0.98,
    euPriceOre: 18,
    continentalPullFactor: 0.68,
    nordicBalanceBiasMW: { NO: 120, FI: -680, DK: 220 },
  },
  polar_cold: {
    id: 'polar_cold',
    name: { en: 'Siberian Cold Front', sv: 'Sibirisk Köldknäpp' },
    description: {
      en: 'Heat pumps across Mälardalen, Finland, and Skåne work overtime while municipal CHP ramps up.',
      sv: 'Värmepumparna i hela Norden jobbar för högtryck medan kraftvärmeverken går för fullt.',
    },
    tempC: { SE1: -19, SE2: -14, SE3: -9, SE4: -5 },
    windFactor: { SE1: 0.39, SE2: 0.37, SE3: 0.34, SE4: 0.36 },
    demandMultiplier: 1.12,
    euPriceOre: 310,
    continentalPullFactor: 0.68,
    nordicBalanceBiasMW: { NO: 340, FI: -520, DK: -140 },
  },
  christmas_peak: {
    id: 'christmas_peak',
    name: { en: 'Christmas Ham & Sauna Peak', sv: 'Julskinke- & Bastutoppen' },
    description: {
      en: '3.8 million ovens, saunas, and EV chargers warm up across snowy Sweden.',
      sv: '3,8 miljoner ugnar, bastuaggregat och elbilsladdare värms upp i vintermörkret.',
    },
    tempC: { SE1: -22, SE2: -15, SE3: -8, SE4: -4 },
    windFactor: { SE1: 0.33, SE2: 0.31, SE3: 0.29, SE4: 0.31 },
    demandMultiplier: 1.16,
    euPriceOre: 380,
    continentalPullFactor: 0.72,
    nordicBalanceBiasMW: { NO: 380, FI: -580, DK: -180 },
  },
  dunkelflaute: {
    id: 'dunkelflaute',
    name: { en: 'DUNKELFLAUTE (0.4 m/s & Pitch Dark)', sv: 'DUNKELFLAUTE (Vindstilla & Smällkallt)' },
    description: {
      en: 'Calm freezing ridge from Kiruna to Munich! Continental cables pull hard from SE4 while Norwegian hydro assists.',
      sv: 'Iskallt högtryck från Kiruna till München! Kontinentalkablarna suger ut SE4 medan norsk vattenkraft stöttar.',
    },
    tempC: { SE1: -28, SE2: -21, SE3: -14, SE4: -10 },
    windFactor: { SE1: 0.13, SE2: 0.11, SE3: 0.10, SE4: 0.11 },
    demandMultiplier: 1.20,
    euPriceOre: 920,
    continentalPullFactor: 0.85,
    nordicBalanceBiasMW: { NO: 520, FI: -540, DK: -260 },
  },
  continental_crisis: {
    id: 'continental_crisis',
    name: { en: 'European Energy Crunch', sv: 'Kontinental Effektkris' },
    description: {
      en: 'Cold high-pressure ridge lingers while Brussels audits every megawatt on the Baltic interconnectors.',
      sv: 'Kallfronten biter sig fast samtidigt som Bryssel övervakar varje megawatt på utlandskablarna.',
    },
    tempC: { SE1: -23, SE2: -17, SE3: -11, SE4: -7 },
    windFactor: { SE1: 0.23, SE2: 0.22, SE3: 0.20, SE4: 0.21 },
    demandMultiplier: 1.16,
    euPriceOre: 740,
    continentalPullFactor: 0.80,
    nordicBalanceBiasMW: { NO: 440, FI: -480, DK: -200 },
  },
};

export const CHAPTERS: ChapterDef[] = [
  {
    index: 1,
    monthLabel: { en: 'OCT 2026', sv: 'OKT 2026' },
    title: {
      en: 'Chapter 1: Flow-Based Chaos & Autumn Gales',
      sv: 'Kapitel 1: Flödesbaserat Kaos & Höststormar',
    },
    briefing: {
      en: 'Welcome to Sundbyberg! Watch FCR-N (±226 MW), FCR-D, aFRR & mFRR keep 50.00 Hz stable through autumn storms.',
      sv: 'Välkommen till Sundbyberg! Använd FCR-N (±226 MW), FCR-D, aFRR, mFRR och grann-TSO:er för att hålla 50,00 Hz.',
    },
    startTick: 0,
    endTick: 40,
    defaultWeather: 'normal_autumn',
  },
  {
    index: 2,
    monthLabel: { en: 'NOV 2026', sv: 'NOV 2026' },
    title: {
      en: 'Chapter 2: AI Datacenters & Nordic Cold Front',
      sv: 'Kapitel 2: Datacenter-feber & Anslutningsstoppet',
    },
    briefing: {
      en: 'Tech giants want 3,000 MW in Norrland while Fingrid imports heavily via Aurora Line and Fenno-Skan.',
      sv: 'AI-jättar vill ha 3 000 MW i Norrland samtidigt som Fingrid importerar för fullt via Aurora Line och Fenno-Skan.',
    },
    startTick: 40,
    endTick: 80,
    defaultWeather: 'polar_cold',
  },
  {
    index: 3,
    monthLabel: { en: 'DEC 2026', sv: 'DEC 2026' },
    title: {
      en: 'Chapter 3: The Christmas Ham Peak & 15-Min Tariffs',
      sv: 'Kapitel 3: Julskinke-toppen & Kvartspris-paniken',
    },
    briefing: {
      en: 'December darkness! Activate mFRR and coordinate countertrading (Mothandel) with Statnett & Energinet.',
      sv: 'Decembermörker! Ropa av mFRR per elområde och kör mothandel med Statnett och Energinet när julskinkan ska in.',
    },
    startTick: 80,
    endTick: 120,
    defaultWeather: 'christmas_peak',
  },
  {
    index: 4,
    monthLabel: { en: 'JAN 2027', sv: 'JAN 2027' },
    title: {
      en: 'Chapter 4: DUNKELFLAUTE & Reference Incident',
      sv: 'Kapitel 4: DUNKELFLAUTE & Dimensionerande Fel',
    },
    briefing: {
      en: '-28°C, 0.3 m/s wind across Europe, Oskarshamn-3 valve rattling (what FCR-D 547 MW was built for!), and 1,900 MW HVDC pull!',
      sv: '-28°C, vindstilla i Europa, knakande ventil i Oskarshamn 3 (dimensionerande fel för FCR-D 547 MW!) och maxsug på kablarna!',
    },
    startTick: 120,
    endTick: 165,
    defaultWeather: 'dunkelflaute',
  },
  {
    index: 5,
    monthLabel: { en: 'FEB 2027', sv: 'FEB 2027' },
    title: {
      en: 'Chapter 5: The 85-Billion SEK Brussels Showdown',
      sv: 'Kapitel 5: Slaget om Flaskhalsmiljarderna',
    },
    briefing: {
      en: 'Survive the final winter crunch! Keep 50.00 Hz alive without depleting reservoirs, losing TSO allies, or getting fired.',
      sv: 'Överlev sportlovskylan! Håll 50,00 Hz utan att tömma magasinen, bränna grann-TSO:ernas förtroende eller få sparken.',
    },
    startTick: 165,
    endTick: 205,
    defaultWeather: 'continental_crisis',
  },
];

// Official Svenska kraftnät 2026 reserve volumes (37.75% Nordic key)
export function createInitialReserves(): ReserveState {
  return {
    fcrNMaxMW: 226,
    fcrNActiveMW: 0,
    fcrDUpMaxMW: 547,
    fcrDUpActiveMW: 0,
    fcrDDownMaxMW: 528,
    fcrDDownActiveMW: 0,
    afrrEnabled: true,
    afrrUpMaxMW: 97,
    afrrDownMaxMW: 124,
    afrrActiveMW: 0,
    mfrrUpMaxMW: 1300,
    mfrrDownMaxMW: 1155,
    mfrrByZone: { SE1: 0, SE2: 0, SE3: 0, SE4: 0 },
    mfrrTotalActiveMW: 0,
    bessMaxMW: 0,
    bessActiveMW: 0,
    totalActiveMW: 0,
  };
}

export function createInitialNeighbors(): Record<NeighborTSOId, NeighborTSOState> {
  return {
    NO_STATNETT: {
      id: 'NO_STATNETT',
      countryCode: 'NO',
      flag: '🇳🇴',
      tsoName: 'Statnett',
      interconnectorName: {
        en: 'Norway AC Ties (NO1/NO3/NO4 · 3,700 MW)',
        sv: 'Norge AC-ledningar (NO1/NO3/NO4 · 3 700 MW)',
      },
      syncArea: 'nordic',
      primaryZone: 'SE2',
      maxCapacityMW: 3700,
      marketFlowMW: 250,
      countertradeMW: 0,
      emergencyEpcMW: 0,
      netFlowMW: 250,
      statusNote: {
        en: 'Mountain reservoirs full; Oslo media grumbling about "Swedish price contagion".',
        sv: 'Fjällmagasinen välfyllda; norska VG klagar på "svenskepriser" vid export.',
      },
    },
    FI_FINGRID: {
      id: 'FI_FINGRID',
      countryCode: 'FI',
      flag: '🇫🇮',
      tsoName: 'Fingrid',
      interconnectorName: {
        en: 'Aurora Line AC + Fenno-Skan HVDC (3,200 MW)',
        sv: 'Aurora Line AC + Fenno-Skan HVDC (3 200 MW)',
      },
      syncArea: 'nordic',
      primaryZone: 'SE3',
      maxCapacityMW: 3200,
      marketFlowMW: -450,
      countertradeMW: 0,
      emergencyEpcMW: 0,
      netFlowMW: -450,
      statusNote: {
        en: 'Olkiluoto 3 running at 1,600 MW; importing extra hydro via Aurora Line.',
        sv: 'Olkiluoto 3 går på 1 600 MW; Finland importerar norrlandsel via nya Aurora Line.',
      },
    },
    DK_ENERGINET: {
      id: 'DK_ENERGINET',
      countryCode: 'DK',
      flag: '🇩🇰',
      tsoName: 'Energinet',
      interconnectorName: {
        en: 'Öresund AC + Konti-Skan HVDC (2,215 MW)',
        sv: 'Öresundskablarna AC + Konti-Skan HVDC (2 215 MW)',
      },
      syncArea: 'nordic',
      primaryZone: 'SE4',
      maxCapacityMW: 2215,
      marketFlowMW: 120,
      countertradeMW: 0,
      emergencyEpcMW: 0,
      netFlowMW: 120,
      statusNote: {
        en: 'Exports cheap wind during gales; begs SE4 for baseload when wind dies.',
        sv: 'Trycker in billig dansk vind i storm — dammsuger SE4 så fort vinden mojnar.',
      },
    },
    DE_50HERTZ: {
      id: 'DE_50HERTZ',
      countryCode: 'DE',
      flag: '🇩🇪',
      tsoName: '50Hertz / TenneT',
      interconnectorName: {
        en: 'Baltic Cable HVDC (SE4 ↔ Germany · 600 MW)',
        sv: 'Baltic Cable HVDC (SE4 ↔ Tyskland · 600 MW)',
      },
      syncArea: 'continental_baltic',
      primaryZone: 'SE4',
      maxCapacityMW: 600,
      marketFlowMW: -290,
      countertradeMW: 0,
      emergencyEpcMW: 0,
      netFlowMW: -290,
      statusNote: {
        en: 'Still refuses to split Germany into bidding zones (RIP Hansa PowerBridge).',
        sv: 'Vägrar fortfarande dela upp Tyskland i elområden (RIP Hansa PowerBridge).',
      },
    },
    PL_PSE: {
      id: 'PL_PSE',
      countryCode: 'PL',
      flag: '🇵🇱',
      tsoName: 'PSE',
      interconnectorName: {
        en: 'SwePol Link HVDC (SE4 ↔ Poland · 600 MW)',
        sv: 'SwePol Link HVDC (SE4 ↔ Polen · 600 MW)',
      },
      syncArea: 'continental_baltic',
      primaryZone: 'SE4',
      maxCapacityMW: 600,
      marketFlowMW: -280,
      countertradeMW: 0,
      emergencyEpcMW: 0,
      netFlowMW: -280,
      statusNote: {
        en: 'Pulling steady megawatts south from Karlshamnconverter station.',
        sv: 'Drar stadigt med megawatt söderut från omriktarstationen i Stärnö.',
      },
    },
    LT_LITGRID: {
      id: 'LT_LITGRID',
      countryCode: 'LT',
      flag: '🇱🇹',
      tsoName: 'Litgrid',
      interconnectorName: {
        en: 'NordBalt HVDC (SE4 ↔ Lithuania · 700 MW)',
        sv: 'NordBalt HVDC (SE4 ↔ Litauen · 700 MW)',
      },
      syncArea: 'continental_baltic',
      primaryZone: 'SE4',
      maxCapacityMW: 700,
      marketFlowMW: -340,
      countertradeMW: 0,
      emergencyEpcMW: 0,
      netFlowMW: -340,
      statusNote: {
        en: 'Synchronized with Continental Europe; relies on Nybro HVDC link.',
        sv: 'Baltikum synkat med Kontinentaleuropa; hög last på Nybro-kabeln.',
      },
    },
  };
}

export function createInitialReactors(): Record<ReactorId, ReactorState> {
  return {
    forsmark: {
      id: 'forsmark',
      name: 'Forsmark 1–3',
      zone: 'SE3',
      capacityMW: 3250,
      online: true,
      faultTicks: 0,
    },
    ringhals: {
      id: 'ringhals',
      name: 'Ringhals 3–4',
      zone: 'SE3',
      capacityMW: 2200,
      online: true,
      faultTicks: 0,
    },
    oskarshamn3: {
      id: 'oskarshamn3',
      name: 'Oskarshamn 3',
      zone: 'SE3',
      capacityMW: 1450,
      online: true,
      faultTicks: 0,
    },
  };
}

export function createInitialZones(): Record<ZoneId, ZoneState> {
  return {
    SE1: {
      id: 'SE1',
      code: 'SE1',
      name: { en: 'SE1 · Luleå', sv: 'SE1 · Luleå' },
      regionLabel: { en: 'Far North · Hydro & Green Steel', sv: 'Övre Norrland · Älvar & Grönt Stål' },
      hydroMaxMW: 5200,
      windMaxMW: 2600,
      solarMaxMW: 80,
      baseDemandMW: 1600,
      addedIndustrialMW: 350,
      genHydroMW: 2548,
      genWindMW: 1404,
      genNuclearMW: 0,
      genThermalMW: 0,
      genSolarMW: 0,
      unrestrictedDemandMW: 1950,
      curtailedDemandMW: 0,
      demandMW: 1950,
      externalNetMW: 0,
      netTransferMW: 0,
      unmetDemandMW: 0,
      spotPriceOre: 14,
      brownout: false,
    },
    SE2: {
      id: 'SE2',
      code: 'SE2',
      name: { en: 'SE2 · Sundsvall', sv: 'SE2 · Sundsvall' },
      regionLabel: { en: 'Mid-North · Wind Parks & Rivers', sv: 'Nedre Norrland · Vindparker & Vattenkraft' },
      hydroMaxMW: 8000,
      windMaxMW: 5400,
      solarMaxMW: 160,
      baseDemandMW: 2400,
      addedIndustrialMW: 300,
      genHydroMW: 3920,
      genWindMW: 3024,
      genNuclearMW: 0,
      genThermalMW: 0,
      genSolarMW: 0,
      unrestrictedDemandMW: 2700,
      curtailedDemandMW: 0,
      demandMW: 2700,
      externalNetMW: 250,
      netTransferMW: 0,
      unmetDemandMW: 0,
      spotPriceOre: 18,
      brownout: false,
    },
    SE3: {
      id: 'SE3',
      code: 'SE3',
      name: { en: 'SE3 · Stockholm', sv: 'SE3 · Stockholm' },
      regionLabel: { en: 'Central · Nuclear & 6.5M Citizens', sv: 'Mellansverige · Kärnkraft & Storstäder' },
      hydroMaxMW: 1900,
      windMaxMW: 4100,
      solarMaxMW: 600,
      baseDemandMW: 11200,
      addedIndustrialMW: 750,
      genHydroMW: 1045,
      genWindMW: 2050,
      genNuclearMW: 6900,
      genThermalMW: 0,
      genSolarMW: 0,
      unrestrictedDemandMW: 11950,
      curtailedDemandMW: 0,
      demandMW: 11950,
      externalNetMW: -450,
      netTransferMW: 0,
      unmetDemandMW: 0,
      spotPriceOre: 52,
      brownout: false,
    },
    SE4: {
      id: 'SE4',
      code: 'SE4',
      name: { en: 'SE4 · Malmö', sv: 'SE4 · Malmö' },
      regionLabel: { en: 'South · RIP Barsebäck & 4 Export Cables', sv: 'Sydsverige · RIP Barsebäck & Utlandskablar' },
      hydroMaxMW: 300,
      windMaxMW: 2500,
      solarMaxMW: 550,
      baseDemandMW: 4150,
      addedIndustrialMW: 300,
      genHydroMW: 165,
      genWindMW: 1350,
      genNuclearMW: 0,
      genThermalMW: 0,
      genSolarMW: 0,
      unrestrictedDemandMW: 4450,
      curtailedDemandMW: 0,
      demandMW: 4450,
      externalNetMW: -790,
      netTransferMW: 0,
      unmetDemandMW: 0,
      spotPriceOre: 96,
      brownout: false,
    },
  };
}

export function createInitialCorridors(): Record<CorridorId, CorridorState> {
  return {
    SNITT1: {
      id: 'SNITT1',
      from: 'SE1',
      to: 'SE2',
      name: { en: 'Cut 1 (SE1 → SE2)', sv: 'Snitt 1 (SE1 → SE2)' },
      vintageYear: 1958,
      baseLimitMW: 3300,
      currentLimitMW: 3300,
      flowMW: 1950,
      congested: false,
      nonIntuitiveGlitch: false,
    },
    SNITT2: {
      id: 'SNITT2',
      from: 'SE2',
      to: 'SE3',
      name: { en: 'Cut 2 · 1952 Trunk (SE2 → SE3)', sv: 'Snitt 2 · Stamnätet 1952 (SE2 → SE3)' },
      vintageYear: 1952,
      baseLimitMW: 7100,
      currentLimitMW: 7100,
      flowMW: 6100,
      congested: false,
      nonIntuitiveGlitch: false,
    },
    SNITT4: {
      id: 'SNITT4',
      from: 'SE3',
      to: 'SE4',
      name: { en: 'Cut 4 · Southern Link (SE3 → SE4)', sv: 'Snitt 4 · Sydvästlänken m.fl. (SE3 → SE4)' },
      vintageYear: 1974,
      baseLimitMW: 3900,
      currentLimitMW: 3900,
      flowMW: 3400,
      congested: false,
      nonIntuitiveGlitch: false,
    },
  };
}

export const INITIAL_APPLICANTS: ConnectionApplicant[] = [
  {
    id: 'catgpt-lulea',
    name: 'HyperSlop AI Cloud AB',
    sector: { en: 'Hyperscale AI Datacenter', sv: 'Hyperscale AI-Datacenter' },
    zone: 'SE1',
    demandMW: 750,
    feeMdr: 3.5,
    approvalAccept: 3,
    approvalReject: -2,
    pitch: {
      en: 'Needs 750 MW continuous hydro power in Luleå to generate 4K videos of dancing Golden Retrievers.',
      sv: 'Kräver 750 MW vattenkraft dygnet runt i Luleå för att AI-generera videor på dansande golden retrievers.',
    },
    irony: {
      en: 'Promises "up to 4.5 permanent local jobs (mostly security guards)".',
      sv: 'Lovar "upp till 4,5 fasta jobb i kommunen (mest väktare och en vaktmästare)".',
    },
  },
  {
    id: 'stegra-boden',
    name: 'Stålgiganten Fossilfri AB',
    sector: { en: 'Hydrogen Green Steel', sv: 'Vätgas & Fossilfritt Stål' },
    zone: 'SE1',
    demandMW: 1150,
    feeMdr: 6.0,
    approvalAccept: 6,
    approvalReject: -6,
    pitch: {
      en: 'Massive hydrogen electrolyzer in Norrbotten. Fresh off a €1.4B emergency financing round!',
      sv: 'Enorm vätgaselektrolysör i Boden. Nyss räddad av en akut kapitalinjektion på 1,4 miljarder euro!',
    },
    irony: {
      en: 'Consumes as much power as Gothenburg. Will definitely leave enough power for the south... right?',
      sv: 'Drar lika mycket el som hela Göteborg. Det finns väl gott om el kvar till Skåne... eller?',
    },
  },
  {
    id: 'southvolt-ch11',
    name: 'SydVolt Chapter 11 Restructuring',
    sector: { en: 'Giga-Battery Bankruptcy Estate', sv: 'Batterifabrik under Rekonstruktion' },
    zone: 'SE2',
    demandMW: 450,
    feeMdr: 1.8,
    approvalAccept: 2,
    approvalReject: -1,
    pitch: {
      en: 'Requests 450 MW standby capacity while US bankruptcy lawyers try to find the cathode mixer manual.',
      sv: 'Ansöker om 450 MW medan amerikanska Chapter 11-jurister letar efter bruksanvisningen till katodblandaren.',
    },
    irony: {
      en: 'Backed by 8 billion SEK in nervous pension-fund credit guarantees.',
      sv: 'Uppbackad av nervösa pensionsmiljarder och tre konsulter i Stockholm.',
    },
  },
  {
    id: 'malmo-server-sugar',
    name: 'Skåne TikTok-Cache & Padelcenter',
    sector: { en: 'Datacenter + Heated Padel Courts', sv: 'Serverhall & Uppvärmda Padelbanor' },
    zone: 'SE4',
    demandMW: 550,
    feeMdr: 4.2,
    approvalAccept: 2,
    approvalReject: -2,
    pitch: {
      en: 'Wants 550 MW right in power-starved SE4! Waste heat will warm 64 indoor padel courts.',
      sv: 'Vill koppla in 550 MW mitt i effektbristens SE4! Spillvärmen ska värma 64 tomma padelbanor.',
    },
    irony: {
      en: 'Connecting 550 MW in SE4 is basically asking Karlshamnsverket to run until 2035.',
      sv: 'Att koppla in 550 MW i SE4 är i praktiken en prenumeration på tjockolja i Karlshamn.',
    },
  },
  {
    id: 'malardalen-ev-mega',
    name: 'Mälardalen Super-Mega-Laddpark',
    sector: { en: '4,000 Ultra-Fast EV Chargers', sv: '4 000 Supersnabbladdare längs E4' },
    zone: 'SE3',
    demandMW: 650,
    feeMdr: 3.8,
    approvalAccept: 5,
    approvalReject: -4,
    pitch: {
      en: 'Guaranteed to hit maximum 650 MW load solely on sport-holiday Fridays at 16:45.',
      sv: 'Garanterat maxuttag på 650 MW exakt kl 16:45 varje fredag före sportlovet.',
    },
    irony: {
      en: 'Local transformer from 1961 makes an ominous buzzing noise when you read the PDF.',
      sv: 'Transformatorn från 1961 börjar brumma olycksbådande bara du öppnar ansöknings-PDF:en.',
    },
  },
  {
    id: 'ulvon-surstromming-gpu',
    name: 'Ulvöns Krypto & Surströmmingsjäsning AB',
    sector: { en: 'Bitcoin Mining + Herring Fermentation', sv: 'Kryptobrytning & Surströmmingsjäsning' },
    zone: 'SE2',
    demandMW: 380,
    feeMdr: 2.6,
    approvalAccept: 3,
    approvalReject: -1,
    pitch: {
      en: 'Uses 380 MW of GPU waste heat to speed-ferment 4 million cans of surströmming at 38°C.',
      sv: 'Använder spillvärmen från 380 MW grafikkort till att snabbjäsa 4 miljoner burkar surströmming i 38°C.',
    },
    irony: {
      en: 'Försvarsmakten already classified the exhaust vent as a biological deterrent.',
      sv: 'Försvarsmakten har redan klassat frånluftsventilen som kemiskt avskräckningsvapen.',
    },
  },
  {
    id: 'taby-checkwatt-therapy',
    name: 'Täby Batteri-Trauma & AI-Terapi',
    sector: { en: 'AI Support for Home-Battery Bros', sv: 'AI-Jour för Deprimerade Villabatteriägare' },
    zone: 'SE3',
    demandMW: 420,
    feeMdr: 3.1,
    approvalAccept: 4,
    approvalReject: -3,
    pitch: {
      en: '24/7 LLM counseling for 60,000 villa owners whose FCR-D battery income crashed from a Porsche to a lukewarm Biltema hotdog.',
      sv: 'Dygnet-runt-terapi för 60 000 villaägare vars FCR-D-guldgruva krympte från 80 000 kr/år till en ljummen Biltemakorv i månaden.',
    },
    irony: {
      en: ' Ironically powered by diesel generators whenever spot prices turn negative.',
      sv: 'Drivs ironiskt nog av villaägarnas bortkopplade solcellsinverterare.',
    },
  },
  {
    id: 'skane-dk2-secession',
    name: 'Skånska Landshövdingarnas Grävkonsortium',
    sector: { en: 'Geopolitical Secession Trench & Pump', sv: 'Skånsk Utbrytargrävning vid Hallandsåsen' },
    zone: 'SE4',
    demandMW: 320,
    feeMdr: 2.9,
    approvalAccept: 5,
    approvalReject: -5,
    pitch: {
      en: 'Electric giant excavators at Hallandsåsen to physically detach Skåne and float SE4 over to Danish bidding zone DK2.',
      sv: 'Eldrivna jättegrävmaskiner vid Hallandsåsen för att fysiskt gräva loss Skåne och bogsera in SE4 i danska elområde DK2.',
    },
    irony: {
      en: 'Backed by 94% of Malmö residents tired of paying 15x Luleå electricity prices.',
      sv: 'Stöds av 94% av alla skåningar som tröttnat på att det är billigare att flytta till Luleå än att köra torktumlaren.',
    },
  },
  {
    id: 'salen-afterski-snokanon',
    name: 'Sälen & Åre Tropisk Afterski & Mega-Snökanon AB',
    sector: { en: 'Snow Cannons + Outdoor Jacuzzis', sv: 'Snökanoner & Utomhus-Jacuzzis på Sportlovet' },
    zone: 'SE2',
    demandMW: 490,
    feeMdr: 3.4,
    approvalAccept: 5,
    approvalReject: -4,
    pitch: {
      en: '490 MW of snow cannons and 39°C outdoor champagne pools so stockholmare can ski even when February is +11°C and raining.',
      sv: '490 MW snökanoner och 39-gradiga bubbelpooler så att stockholmarna kan åka skidor på sportlovet även i +11°C och ösregn.',
    },
    irony: {
      en: 'Peak load coincides down to the millisecond with 80,000 boot-dryers and sauna stoves at 16:30.',
      sv: 'Maxlasten sammanfaller på millisekunden med 80 000 pjäxtorkar och fjällbastur kl 16:30.',
    },
  },
  {
    id: 'gavle-bock-laser',
    name: 'Gävlebockens AI-Eldskydd & Laserkanon',
    sector: { en: 'Holiday Straw-Goat Defense Grid', sv: 'Halmbocksförsvar & Värmekameror' },
    zone: 'SE2',
    demandMW: 290,
    feeMdr: 2.0,
    approvalAccept: 4,
    approvalReject: -2,
    pitch: {
      en: 'High-energy anti-arson laser dome around the Gävle Christmas Goat so it survives past December 15th.',
      sv: 'Högenergilaser kupol runt Gävlebocken för att förhindra både pyromaner och hungriga kajor före julafton.',
    },
    irony: {
      en: 'Ironically draws so much current that the transformer itself might catch fire.',
      sv: 'Drar ironiskt nog så mycket ström att transformatorn bredvid bocken riskerar att självantända.',
    },
  },
];

export const INITIAL_PROJECTS: GridProject[] = [
  // ================= TIER 1: CHEAP & QUICK HACKS (1.2 – 4.5 Mdr, 2 – 5 ticks) =================
  {
    id: 'ikea-allen-key-pylons',
    title: {
      en: 'Tighten 1952 Grid Pylons With IKEA Allen Keys',
      sv: 'Dra åt 1952 års kraftstolpar med IKEA-insexnycklar',
    },
    category: 'quick',
    costMdr: 1.2,
    durationTicks: 2,
    progressTicks: 0,
    riskPct: 32,
    status: 'available',
    description: {
      en: 'Summer interns tighten rattling 400 kV towers (+260 MW on Cut 2). Very fast & cheap!',
      sv: 'Sommarjobbare drar åt skramlande bultar (+260 MW i Snitt 2). Snabbt och snorbilligt!',
    },
    irony: {
      en: '32% chance an intern reads the BILLY manual upside-down and accidentally disassembles a pylon!',
      sv: '32% risk att en praktikant läser BILLY-ritningen upp-och-ner och monterar isär en stolpe i Gävle!',
    },
  },
  {
    id: 'acer-kanelbulle-lobby',
    title: {
      en: 'Send Warm Cinnamon Buns & Gevalia to ACER in Brussels',
      sv: 'Skicka varma kanelbullar & Gevalia till ACER i Bryssel',
    },
    category: 'quick',
    costMdr: 1.5,
    durationTicks: 2,
    progressTicks: 0,
    riskPct: 25,
    status: 'available',
    description: {
      en: 'Classic Swedish fika diplomacy to charm EU market auditors (-18% EU Fury).',
      sv: 'Klassisk svensk fikadiplomati som charmar EU:s elmarknadsinspektörer (-18% EU-vrede).',
    },
    irony: {
      en: '25% risk you accidentally ship a crate of fermented surströmming instead of cinnamon buns!',
      sv: '25% risk att praktikanterna råkar skicka en pall jäst surströmming istället för kanelbullar!',
    },
  },
  {
    id: 'biltema-wd40-karlshamn',
    title: {
      en: 'Duct Tape & Biltema Turbocharger on Karlshamnsverket',
      sv: 'Silvertejp & Biltema-turbo på Karlshamnsverket',
    },
    category: 'quick',
    costMdr: 1.9,
    durationTicks: 3,
    progressTicks: 0,
    riskPct: 25,
    status: 'available',
    description: {
      en: 'Overclocks Karlshamnsverket oil burners from +660 MW up to +920 MW (+260 MW bonus when ignited)!',
      sv: 'Trimmar oljebrännarna i Karlshamn från +660 MW upp till +920 MW (+260 MW extra vid start)!',
    },
    irony: {
      en: '25% chance the soot cloud drifts over Bornholm and annoys Danish air-quality monitors.',
      sv: '25% risk att sotmolnet driver in över Bornholm så danskarna skickar arg diplomatisk not.',
    },
  },
  {
    id: 'kiruna-sauna-thermostat-hack',
    title: {
      en: 'Remote Smart-Thermostats on 90,000 Norrland Saunas',
      sv: 'Fjärrstyrda smart-termostater i 90 000 norrländska bastur',
    },
    category: 'quick',
    costMdr: 2.2,
    durationTicks: 3,
    progressTicks: 0,
    riskPct: 35,
    status: 'available',
    description: {
      en: 'Sneakily lowers northern saunas from 110°C to 88°C (-260 MW demand across SE1 & SE2).',
      sv: 'Smygsänker norrländska bastur från 110°C till 88°C (-260 MW förbrukning i SE1 & SE2).',
    },
    irony: {
      en: '35% chance furious Kiruna sauna-hackers jailbreak the box and crank every sauna to 128°C!',
      sv: '35% risk att rasande bastuhackare i Kiruna låser upp boxen och skruvar UPP alla bastur till 128°C!',
    },
  },
  {
    id: 'beaver-hydro-engineers',
    title: {
      en: 'Recruit 4,000 Beavers as Hydro-Reservoir Engineers',
      sv: 'Anställ 4 000 bävrar som dammingenjörer i Norrland',
    },
    category: 'quick',
    costMdr: 2.5,
    durationTicks: 3,
    progressTicks: 0,
    riskPct: 30,
    status: 'available',
    description: {
      en: 'Organic dam raises northern water storage immediately (+10% Hydro Reservoirs!).',
      sv: 'Naturlig dammförstärkning höjer fyllnadsgraden direkt (+10% i Vattenmagasinen!).',
    },
    irony: {
      en: '30% chance the beavers unionize and flood the E4 highway outside Sundsvall instead.',
      sv: '30% risk att bävrarna bildar fackklubb och dämmer över E4:an söder om Sundsvall istället.',
    },
  },
  {
    id: 'smhi-cloud-seeding',
    title: {
      en: 'SMHI Cloud-Seeding & Rain Dance Over Luleälven',
      sv: 'SMHI Molnsådd & Schaman-regndans över Luleälven',
    },
    category: 'quick',
    costMdr: 2.9,
    durationTicks: 3,
    progressTicks: 0,
    riskPct: 35,
    status: 'available',
    description: {
      en: 'Artificially triggers mountain rainfall to top up hydro reservoirs (+13% Hydro Reservoirs).',
      sv: 'Framkallar konstgjort regn över fjällkedjan (+13% extra vatten i magasinen).',
    },
    irony: {
      en: '35% chance westerly winds blow the rain clouds straight into Finland (thrilling Fingrid instead!).',
      sv: '35% risk att västvinden blåser bort regnmolnet till Finland så Fingrid får allt vattnet istället!',
    },
  },
  {
    id: 'vibe-coded-mfrr-bot',
    title: {
      en: 'Vibe-Coded AI Intern Bot for mFRR & Intraday Trading',
      sv: 'Vibe-kodad AI-praktikant för automatisk mFRR-handel',
    },
    category: 'quick',
    costMdr: 3.2,
    durationTicks: 4,
    progressTicks: 0,
    riskPct: 42,
    status: 'available',
    description: {
      en: 'Expands automatic aFRR headroom by +140 MW and earns +4.5 Mdr in clever arbitrage!',
      sv: 'Ökar automatisk aFRR-förmåga med +140 MW och tjänar +4,5 Mdr på smart elarbitrage!',
    },
    irony: {
      en: '42% risk the LLM hallucinates and spends 4.0 Mdr SEK short-selling Estonian turnips!',
      sv: '42% risk att AI:n hallucinerar en nolla och bränner 4,0 Mdr kr på estniska kålrötter!',
    },
  },
  {
    id: 'falurod-cottage-pylons',
    title: {
      en: 'Paint 400 kV Pylons Falu-Red With White Cottage Trim',
      sv: 'Måla stamnätsstolparna i Falu rödfärg med vita knutar',
    },
    category: 'quick',
    costMdr: 3.5,
    durationTicks: 4,
    progressTicks: 0,
    riskPct: 18,
    status: 'available',
    description: {
      en: 'Makes power lines look like charming Dalarna cottages (+12% Public Approval!).',
      sv: 'Förvandlar hatade kraftledningar till mysiga röda stugor (+12% Folkets Tålamod!).',
    },
    irony: {
      en: '18% chance German tourists climb up a 400 kV tower thinking it is a rustic Airbnb.',
      sv: '18% risk att tyska turister klättrar upp i en 400 kV-stolpe i tron att det är ett Airbnb.',
    },
  },
  {
    id: 'gotland-biltema-cord',
    title: {
      en: 'Unroll a 96 km Orange Extension Cord to Gotland',
      sv: 'Rulla ut 96 km orange Biltema-skarvsladd till Gotland',
    },
    category: 'quick',
    costMdr: 3.9,
    durationTicks: 4,
    progressTicks: 0,
    riskPct: 38,
    status: 'available',
    description: {
      en: 'Finally connects Gotland wind farms cleanly into SE3 (+380 MW wind capacity in SE3 & +6% Approval).',
      sv: 'Kopplar äntligen in Gotlands vindkraft i SE3 (+380 MW vindkapacitet i SE3 & +6% Tålamod).',
    },
    irony: {
      en: '38% risk Gotland sheep chew straight through the cable before lunch!',
      sv: '38% risk att gotländska utegångsfår gnager av skarvsladden före lunch!',
    },
  },
  {
    id: 'skovde-falukorv-biogas',
    title: {
      en: 'Skövde Biogas Peaker Fueled by Expired Falukorv',
      sv: 'Skövde biogasturbin eldad med utgången falukorv',
    },
    category: 'quick',
    costMdr: 4.5,
    durationTicks: 5,
    progressTicks: 0,
    riskPct: 22,
    status: 'available',
    description: {
      en: 'Adds +340 MW steady domestic biogas power right inside central SE3!',
      sv: 'Ger +340 MW trygg inhemsk biogaskraft mitt i elhungriga SE3!',
    },
    irony: {
      en: '22% chance all of Västergötland permanently smells like fried sausage Stroganoff.',
      sv: '22% risk att hela Västergötland luktar stekt korv stroganoff resten av vintern.',
    },
  },

  // ================= TIER 2: MID-SIZE ENGINEERING & POLICY (5.5 – 18 Mdr, 6 – 16 ticks) =================
  {
    id: 'elnat-faktura-kvantdator',
    title: {
      en: 'Quantum Computer to Decode Ellevio/E.on/Vattenfall Bills',
      sv: 'Kvantdator som begriper Ellevio, E.on & Vattenfalls nätfaktura',
    },
    category: 'flex',
    costMdr: 5.5,
    durationTicks: 7,
    progressTicks: 0,
    riskPct: 15,
    status: 'available',
    description: {
      en: 'Explains household peak tariffs so citizens stop panicking: -4% residential demand & +10% Approval!',
      sv: 'Reder ut effektavgifterna: kapar 4% hushållslast permanent & ger +10% Folkets Tålamod!',
    },
    irony: {
      en: '15% chance the quantum computer suffers an existential breakdown reading E.on\'s tariff PDF.',
      sv: '15% risk att kvantdatorn får sammanbrott när den försöker tolka E.ons prislista.',
    },
  },
  {
    id: 'systembolaget-fridge-heat',
    title: {
      en: 'District Heat Recovery From All Systembolaget Coolers',
      sv: 'Fjärrvärmeåtervinning från Systembolagets alla kylrum',
    },
    category: 'flex',
    costMdr: 6.0,
    durationTicks: 7,
    progressTicks: 0,
    riskPct: 28,
    status: 'available',
    description: {
      en: 'Replaces electric heating in southern towns (-320 MW demand in SE3, -180 MW in SE4).',
      sv: 'Ersätter elvärme i tätorterna (-320 MW förbrukning i SE3 och -180 MW i SE4).',
    },
    irony: {
      en: '28% risk the heat-pump plumbing reverses and warms Friday\'s Norrlands Guld beer to 24°C!',
      sv: '28% risk att rören kopplas fel så fredagens Norrlands Guld värms upp till 24°C!',
    },
  },
  {
    id: 'arne-weise-tv-ai',
    title: {
      en: '"Arne Weise-AI": SVT Schedule & Halftime Load Predictor',
      sv: '"Arne Weise-AI": SVT Tablå- & Halvtidsprediktor',
    },
    category: 'flex',
    costMdr: 6.5,
    durationTicks: 8,
    progressTicks: 0,
    riskPct: 10,
    status: 'available',
    description: {
      en: 'Pre-stages heating & waterworks before Kalle Anka, Mello & Football — cuts cultural surges by 40%!',
      sv: 'Förstyr fjärrvärme & vattenverk inför Kalle Anka, Mello & fotboll — kapar folkrörelsetoppar med 40%!',
    },
    irony: {
      en: '10% chance the AI gets nostalgic and preempts SVT1 to loop 1987 Christmas candle lighting.',
      sv: '10% risk att AI:n blir nostalgisk och kapar SVT1 för att sända julljus från 1987.',
    },
  },
  {
    id: 'vasaloppet-piezo-tracks',
    title: {
      en: 'Piezoelectric Ski Tracks From Sälen to Mora',
      sv: 'Piezoelektriska skidspår längs hela Vasaloppet',
    },
    category: 'wind',
    costMdr: 6.8,
    durationTicks: 7,
    progressTicks: 0,
    riskPct: 30,
    status: 'available',
    description: {
      en: 'Converts gliding cross-country skiers into +360 MW clean power in SE2 & +6% Approval!',
      sv: 'Omvandlar stakande skidåkare till +360 MW el i SE2 & +6% Folkets Tålamod!',
    },
    irony: {
      en: '30% risk excessive generator friction traps 15,000 skiers motionless in Evertsberg.',
      sv: '30% risk att generatorfriktionen gör spåren så tröga att 15 000 åkare fastnar i Evertsberg.',
    },
  },
  {
    id: 'radar-bribe-package',
    title: {
      en: 'Military Radar Co-Existence Package',
      sv: 'Försvarsmaktens Radar-Kompensation',
    },
    category: 'wind',
    costMdr: 7.0,
    durationTicks: 8,
    progressTicks: 0,
    riskPct: 0,
    status: 'available',
    description: {
      en: '100% reliable! Buys sea-floor sensors for the Navy so Baltic Offshore Wind cannot be vetoed (or unlocks it!).',
      sv: '100% säkert! Köper nya sensorer åt Marinen så att havsvindkraft aldrig stoppas (eller häver redan lagt veto!).',
    },
    irony: {
      en: 'Classified under total defense secrecy until year 2094.',
      sv: 'Hemligstämplat enligt offentlighets- och sekretesslagen till år 2094.',
    },
  },
  {
    id: 'glykol-helikopter-avisning',
    title: {
      en: 'Helicopter Hot-Glycol Wind Turbine De-Icing Squad',
      sv: 'Helikopterburen Glykol-Avisning för Vindkraftsblad',
    },
    category: 'wind',
    costMdr: 7.0,
    durationTicks: 8,
    progressTicks: 0,
    riskPct: 12,
    status: 'available',
    description: {
      en: 'Eliminates -42% blade-icing wind losses and -15% Cut-2 wet-snow deratings during freezing rain!',
      sv: 'Eliminerar -42% nedisningstapp på vindkraften och -15% blötsnö-strypning på Snitt 2!',
    },
    irony: {
      en: '12% chance glycol mist lands on a moose herd, making them unusually aerodynamic.',
      sv: '12% risk att glykoldimman gör älgarna i Jämtland halkiga men glänsande.',
    },
  },
  {
    id: 'dlr-cooling-drones',
    title: {
      en: 'Dynamic Line-Cooling Drone Swarm on 1952 Wires',
      sv: 'Drönarsvärm som fläktar kyla på glödande 1952-ledningar',
    },
    category: 'grid',
    costMdr: 7.5,
    durationTicks: 8,
    progressTicks: 0,
    riskPct: 30,
    status: 'available',
    description: {
      en: 'Cools sagging overhead conductors: +650 MW on Cut 1 (SE1→SE2) and +750 MW on Cut 2 (SE2→SE3).',
      sv: 'Kyler nedhängande luftledningar: +650 MW i Snitt 1 och +750 MW i Snitt 2!',
    },
    irony: {
      en: '30% risk the drones imprint on migrating Whooper Swans and fly to Mallorca for the winter!',
      sv: '30% risk att drönarna präglas på en flock sångsvanar och flyttar till Mallorca över vintern!',
    },
  },
  {
    id: 'belgian-flowbased-firewall',
    title: {
      en: 'Anti-Belgium Firewall for Flow-Based Matrix Ghosts',
      sv: 'Brandvägg mot belgiska "Icke-intuitiva flöden"',
    },
    category: 'grid',
    costMdr: 8.0,
    durationTicks: 8,
    progressTicks: 0,
    riskPct: 20,
    status: 'available',
    description: {
      en: 'Permanently stops Flow-Based backward-flow glitches out of SE4 while keeping the +15% wire boost!',
      sv: 'Stoppar alla "icke-intuitiva" baklängesflöden ur SE4 permanent men behåller +15% nätkapacitet!',
    },
    irony: {
      en: '20% chance Nordic RCC mathematicians notice the spoofed matrix and report you to ACER (+12% EU Fury).',
      sv: '20% risk att matematikerna på Nordic RCC upptäcker filtret och skvallrar till Bryssel (+12% EU-vrede).',
    },
  },
  {
    id: 'sydvastlanken-570-skarvar',
    title: {
      en: 'Dig Up All 570 Sydvästlänken Cable Joints (Again)',
      sv: 'Gräv upp alla 570 kabelskarvar på Sydvästlänken (igen)',
    },
    category: 'grid',
    costMdr: 8.5,
    durationTicks: 11,
    progressTicks: 0,
    riskPct: 28,
    status: 'available',
    description: {
      en: 'Replaces every underground splice & patches French converter software: +850 MW on Cut 4 (SE3→SE4)!',
      sv: 'Byter samtliga 570 skarvar och mutar den franska mjukvaran: +850 MW extra i Snitt 4 (SE3→SE4)!',
    },
    irony: {
      en: '28% chance of Delay #23 — French converter reboots into baguette-mode (only +250 MW delivered!).',
      sv: '28% risk för Försening #23 — franska datorn låser sig i strejkläge (ger bara +250 MW istället!).',
    },
  },
  {
    id: 'oskarshamn-valve-upgrade',
    title: {
      en: 'Replace the 1985 Turbine Valves (All Reactors)',
      sv: 'Byt 1985 års Turbinventiler & Manetfilter',
    },
    category: 'nuclear',
    costMdr: 9.5,
    durationTicks: 10,
    progressTicks: 0,
    riskPct: 8,
    status: 'available',
    description: {
      en: 'Prevents unplanned winter nuclear outages and boosts total SE3 nuclear output by +450 MW.',
      sv: 'Stoppar oplanerade vinterstopp i kärnkraften och höjer reaktorernas effekt med +450 MW.',
    },
    irony: {
      en: 'Machined by retired 79-year-old Västerås legend Bengt (92% reliable!).',
      sv: 'Svarvas för hand av 79-årige hedersknyffeln Bengt i Västerås (92% idiotsäkert!).',
    },
  },
  {
    id: 'e4-underground-hvdc',
    title: {
      en: 'Bury High-Voltage DC Cable Down the E4 Median',
      sv: 'Gräv ner likströmskabel längs E4:ans mitträcke',
    },
    category: 'grid',
    costMdr: 11.5,
    durationTicks: 12,
    progressTicks: 0,
    riskPct: 32,
    status: 'available',
    description: {
      en: 'Adds +1,100 MW on Cut 2 (SE2→SE3) and +650 MW on Cut 4 (SE3→SE4) without ugly overhead towers!',
      sv: 'Ger +1 100 MW i Snitt 2 och +650 MW i Snitt 4 utan en enda luftledning som skymmer någons utsikt!',
    },
    irony: {
      en: '32% risk archaeologists find a Viking wooden spoon near Uppsala, cutting capacity gain by two-thirds!',
      sv: '32% risk att arkeologer hittar en vikingatida träsked vid Uppsala så bygget stympas till en tredjedel!',
    },
  },
  {
    id: 'bess-svangmassa',
    title: {
      en: 'Prequalified FFR & FCR Battery Park (BESS 600 MW)',
      sv: 'Förkvalificerad Stödtjänst-Batteripark (BESS 600 MW)',
    },
    category: 'flex',
    costMdr: 12.0,
    durationTicks: 11,
    progressTicks: 0,
    riskPct: 12,
    status: 'available',
    description: {
      en: 'Adds ±600 MW ultra-fast FFR/BESS frequency containment alongside FCR-N and FCR-D!',
      sv: 'Ger ±600 MW blixtsnabb batterireserv (FFR/BESS) som stöttar FCR-N och FCR-D automatiskt!',
    },
    irony: {
      en: '12% chance container arrives filled with 400,000 counterfeit electric scooter batteries (half capacity).',
      sv: '12% risk att leverantören fyllde containern med begagnade elsparkcykel-batterier från Voi (halv effekt).',
    },
  },
  {
    id: 'lkab-mine-pumped-hydro',
    title: {
      en: 'Underground Pumped-Hydro Storage in Kiruna Iron Mine',
      sv: 'Underjordiskt pumpkraftverk i Kirunas gamla gruvgångar',
    },
    category: 'flex',
    costMdr: 13.5,
    durationTicks: 13,
    progressTicks: 0,
    riskPct: 20,
    status: 'available',
    description: {
      en: '+12% Hydro Reservoirs immediately, slows winter reservoir drain by 28%, and +150 MW aFRR!',
      sv: '+12% i Vattenmagasinen direkt, bromsar vintertömningen med 28% och ger +150 MW extra aFRR!',
    },
    irony: {
      en: '20% chance Kiruna\'s relocated town church has to be rolled another 500 meters down the street.',
      sv: '20% risk att Kiruna kyrka måste rullas ytterligare 500 meter åt vänster på trailer.',
    },
  },
  {
    id: 'smr-press-conference',
    title: {
      en: 'SMR Coastal Ribbon-Cutting & Credit Guarantee',
      sv: 'SMR-Spadtag & Statlig Kreditgaranti på Västkusten',
    },
    category: 'nuclear',
    costMdr: 14.0,
    durationTicks: 11,
    progressTicks: 0,
    riskPct: 35,
    status: 'available',
    description: {
      en: '+18% Public Approval from glossy TV ribbon-cutting + 350 MW prototype SMR in SE4!',
      sv: 'Ger +18% Folkets Tålamod via glättig presskonferens + 350 MW prototyp-SMR i SE4!',
    },
    irony: {
      en: '35% chance it turns out to be ONLY a 3D-printed cardboard mockup (+14% Approval, 0 MW electricity!).',
      sv: '35% risk att reaktorn bara var en kuliss i wellpapp för TV-kamerorna (+14% Tålamod, men 0 MW el!).',
    },
  },
  {
    id: 'baltic-offshore-wind',
    title: {
      en: 'Baltic Sea Offshore Wind Park (1,800 MW in SE4)',
      sv: 'Havsbaserad Vindkraft i Östersjön (1 800 MW SE4)',
    },
    category: 'wind',
    costMdr: 16.0,
    durationTicks: 14,
    progressTicks: 0,
    riskPct: 55,
    status: 'available',
    description: {
      en: 'Massive offshore wind park off Skåne/Blekinge (+1,800 MW wind capacity directly in SE4).',
      sv: 'Gigantisk vindpark utanför Skåne/Blekinge (+1 800 MW vindkraft rakt in i SE4).',
    },
    irony: {
      en: '55% risk Försvarsmakten vetoes it on completion day over submarine radar (unless Radar Package is built!).',
      sv: '55% risk att Försvarsmakten stämplar AVSLAG sista dagen p.g.a. ubåtsradar (bygg Radarpaketet först!).',
    },
  },
  {
    id: 'nordsyd-paketet',
    title: {
      en: 'NordSyd-paketet (400 kV Trunk Modernization)',
      sv: 'NordSyd-paketet (Modernisera 1952-stamnätet)',
    },
    category: 'grid',
    costMdr: 18.0,
    durationTicks: 16,
    progressTicks: 0,
    riskPct: 15,
    status: 'available',
    description: {
      en: '+1,600 MW on Cut 2 (SE2→SE3) and +900 MW on Cut 4 (SE3→SE4). Crushes southern price spikes!',
      sv: '+1 600 MW i Snitt 2 (SE2→SE3) och +900 MW i Snitt 4 (SE3→SE4). Pressar ner elpriset i söder!',
    },
    irony: {
      en: 'Fixing bottlenecks shrinks price spreads — meaning your Bottleneck Revenue stream drops!',
      sv: 'Mindre flaskhalsar = lägre prisskillnad = dina sköna flaskhalsmiljarder krymper!',
    },
  },

  // ================= TIER 3: EXPENSIVE / LONG MEGAPROJECTS & MOONSHOTS (22 – 42 Mdr, 17 – 26 ticks) =================
  {
    id: 'kattegat-floating-wind-island',
    title: {
      en: 'Kattegat Artificial Energy Island & Hydrogen Hub',
      sv: 'Konstgjord Energi-Ö i Kattegatt (SE3/SE4 + Energinet)',
    },
    category: 'wind',
    costMdr: 22.0,
    durationTicks: 17,
    progressTicks: 0,
    riskPct: 25,
    status: 'available',
    description: {
      en: '+1,100 MW wind in SE3, +1,100 MW wind in SE4, and +18% Neighbor TSO Goodwill with Denmark!',
      sv: '+1 100 MW vind i SE3, +1 100 MW vind i SE4 och +18% TSO-Goodwill med danska Energinet!',
    },
    irony: {
      en: '25% risk 14,000 protected harbor seals claim the island as sovereign seal territory (half output!).',
      sv: '25% risk att 14 000 fridlysta knubbsälar ockuperar ön så Länsstyrelsen förbjuder landstigning (halv effekt!).',
    },
  },
  {
    id: 'baltic-phase-shifter-ring',
    title: {
      en: 'Baltic Smart Phase-Shifter Ring ("Price-Contagion Shield")',
      sv: 'Östersjöns Fasvridar-Sköld mot Tysklandsprissmittan',
    },
    category: 'grid',
    costMdr: 24.0,
    durationTicks: 18,
    progressTicks: 0,
    riskPct: 20,
    status: 'available',
    description: {
      en: 'Cuts continental European price contagion into SE4 by 45%, adds +1,000 MW on Cut 4, and -25% EU Fury!',
      sv: 'Halverar tysk prissmitta in i SE4, ger +1 000 MW i Snitt 4 och sänker EU-vreden med -25%!',
    },
    irony: {
      en: '20% chance a "forgetful" cargo anchor snags one converter cable on opening morning.',
      sv: '20% risk att ett "glömskt" fartygsankare fastnar i invigningskabeln samma morgon.',
    },
  },
  {
    id: 'barseback-3-ikea-disguise',
    title: {
      en: 'Rebuild Barsebäck 3 Disguised as a Giant Blue-Yellow IKEA',
      sv: 'Återuppbygg Barsebäck 3 förklätt till ett jättelikt IKEA-varuhus',
    },
    category: 'nuclear',
    costMdr: 27.0,
    durationTicks: 20,
    progressTicks: 0,
    riskPct: 45,
    status: 'available',
    description: {
      en: 'Sneaks +2,200 MW of continuous nuclear baseload right onto the SE4 coast across from Copenhagen!',
      sv: 'Smyger in +2 200 MW kärnkraft rakt in i elsvältande SE4 — målat i blått och gult med skylten "KÖTTBULLAR"!',
    },
    irony: {
      en: '45% risk Copenhagen spots steam rising from "Kitchens Dept" (diplomatic crisis or actual shoppers move in!).',
      sv: '45% risk att danskarna ser kylvattenångan från "Tag-själv-lagret" med kikare från Köpenhamn!',
    },
  },
  {
    id: 'ringhals-5-6-megaproject',
    title: {
      en: 'Ringhals 5 & 6 Full-Scale Twin Reactors (2,800 MW)',
      sv: 'Ringhals 5 & 6 Fullskaliga Dubbelreaktorer (2 800 MW)',
    },
    category: 'nuclear',
    costMdr: 34.0,
    durationTicks: 23,
    progressTicks: 0,
    riskPct: 30,
    status: 'available',
    description: {
      en: 'Colossal +2,800 MW nuclear baseload + maximum synchronous inertia in SE3 & +20% Public Approval!',
      sv: 'Massiva +2 800 MW planerbar kärnkraft i SE3, urstark svängmassa och +20% Folkets Tålamod!',
    },
    irony: {
      en: '30% risk of "Olkiluoto-3 Syndrome": concrete delays deliver only a 500 MW visitor espresso bar by spring!',
      sv: '30% risk för "Olkiluoto-syndromet": betongstrul gör att bara besökscentrets espressobar (500 MW) blir klar i år!',
    },
  },
  {
    id: 'stora-norrlandspipan-800kv',
    title: {
      en: '800 kV Ultra-Trunk "Big Norrland Pipe" (Porjus → Malmö)',
      sv: '800 kV Super-Stamnät "Stora Norrlandspipan" (Porjus → Malmö)',
    },
    category: 'grid',
    costMdr: 38.0,
    durationTicks: 24,
    progressTicks: 0,
    riskPct: 100,
    status: 'available',
    description: {
      en: 'Ends bottlenecks forever! +3,200 MW on Cut 1, +4,000 MW on Cut 2, +3,200 MW on Cut 4 & +25% Approval!',
      sv: 'Utrotar Sveriges flaskhalsar! +3 200 MW Snitt 1, +4 000 MW Snitt 2, +3 200 MW Snitt 4 & +25% Tålamod!',
    },
    irony: {
      en: 'GUARANTEED IRONY: Eliminating all bottlenecks unifies SE1–SE4 prices — destroying 85% of your Bottleneck Income!',
      sv: 'GARANTERAD IRONI: Utan flaskhalsar får hela Sverige samma låga pris — och 85% av dina flaskhalsintäkter försvinner!',
    },
  },
  {
    id: 'esrange-orbital-solar-beam',
    title: {
      en: 'Esrange Orbital Space-Mirror Beaming 2,400 MW to Skåne',
      sv: 'Esrange Rymdspegel som strålar 2 400 MW solkraft till Skåne',
    },
    category: 'flex',
    costMdr: 42.0,
    durationTicks: 26,
    progressTicks: 0,
    riskPct: 38,
    status: 'available',
    description: {
      en: 'Kiruna launches a giant space mirror beaming +2,400 MW 24/7 power straight into SE4 even at midnight!',
      sv: 'Kiruna skjuter upp en jättespegel i omloppsbana som strålar +2 400 MW dygnet runt rakt ner i SE4!',
    },
    irony: {
      en: '38% risk a 0.02° aiming error pops every cornfield in Ystad into a 4-km warm popcorn drift!',
      sv: '38% risk att strålen missar med 0,02° och poppar samtliga majsfält utanför Ystad till ett fyra kilometer högt popcornberg!',
    },
  },
];

export const SCRIPTED_DILEMMAS: Record<string, CrisisDilemma> = {
  fingrid_solidarity_call: {
    id: 'fingrid_solidarity_call',
    sender: {
      en: 'NORDIC TSO HOTLINE · Fingrid Control Room, Helsinki',
      sv: 'NORDISKA TSO-LINJEN · Fingrids Kontrollrum, Helsingfors',
    },
    title: {
      en: 'Fingrid Requests 550 MW Emergency Reserve Support on Fenno-Skan!',
      sv: 'Fingrid begär 550 MW akut nödeffekt via Fenno-Skan!',
    },
    body: {
      en: 'A freezing sensor tripped a unit in Finland right before evening sauna peak! Fingrid invokes the Nordic System Operation Agreement asking SVK for +550 MW bilateral mFRR/Nödeffekt support out of SE3 for 10 ticks.',
      sv: 'En frusen givare löste precis ut i Finland mitt i kvällens bastutopp! Fingrid åberopar det nordiska systemdriftsavtalet och ber SVK om 550 MW nödeffekt från SE3.',
    },
    choices: [
      {
        label: {
          en: 'Honor Nordic TSO Solidarity (+24% TSO Goodwill, -450 MW in SE3 briefly)',
          sv: 'Skicka nödeffekt direkt (+24% TSO-förtroende, extra export från SE3)',
        },
        tooltip: {
          en: 'Boosts Nordic TSO Goodwill (+24%) & earns +2.5 Mdr settlement; watch SE3 balance!',
          sv: '+24% TSO-goodwill med grannarna & +2,5 Mdr kr ersättning — håll koll på SE3 & mFRR!',
        },
        effect: (s) => ({
          tsoGoodwill: Math.min(100, s.tsoGoodwill + 24),
          bottleneckMdr: Number((s.bottleneckMdr + 2.5).toFixed(2)),
          neighbors: {
            ...s.neighbors,
            FI_FINGRID: {
              ...s.neighbors.FI_FINGRID,
              countertradeMW: -450,
            },
          },
          logHeadline: {
            outlet: 'YLE / SVT',
            severity: 'good',
            text: {
              en: 'NORDIC BROTHERHOOD: Svenska kraftnät sends emergency megawatts across Fenno-Skan to keep Finnish saunas warm.',
              sv: 'NORDISK SOLIDARITET: Svenska kraftnät skickar nödeffekt via Fenno-Skan — räddar finska bastukvällen!',
            },
          },
        }),
      },
      {
        label: {
          en: 'Politely Decline ("Sorry Helsinki, SE3 is tight too!")',
          sv: 'Neka artigt ("Tyvärr Helsingfors, SE3 går på knäna!")',
        },
        tooltip: {
          en: 'Protects SE3 MW balance, -18% Neighbor TSO Goodwill',
          sv: 'Sparar dina MW i SE3, men -18% förtroende hos grann-TSO:erna',
        },
        effect: (s) => ({
          tsoGoodwill: Math.max(0, s.tsoGoodwill - 18),
          logHeadline: {
            outlet: 'HELSINGIN SANOMAT',
            severity: 'warn',
            text: {
              en: 'FROSTY LINE TO SUNDBYBERG: Sweden refuses emergency Fenno-Skan support — Fingrid activates domestic peak gas.',
              sv: 'KYLIGT MELLAN SYSTEMOPERATÖRERNA: Sverige nekade Finland nödeffekt på Fenno-Skan.',
            },
          },
        }),
      },
    ],
  },

  datacenter_stampede_dec: {
    id: 'datacenter_stampede_dec',
    sender: {
      en: 'GRID PLANNING DESK · Sundbyberg HQ',
      sv: 'ANSLUTNINGSENHETEN · Sundbyberg',
    },
    title: {
      en: '47 New AI Datacenters Applied Before Lunch!',
      sv: '47 nya AI-datacenter sökte elanslutning före lunch!',
    },
    body: {
      en: 'Heavy industry groups (SKGS & Svemin) warn that speculative AI server halls are crowding out real factories and spiking household prices. Do you declare SVK\'s historic 7-month Connection Moratorium (Anslutningsstopp)?',
      sv: 'Basindustrin larmar om att spekulativa AI-serverhallar dammsuger elnätet och pressar upp priserna för hushållen. Vill du införa det historiska 7-månaders anslutningsstoppet för storförbrukare?',
    },
    choices: [
      {
        label: {
          en: 'Enact 7-Month Connection Moratorium (Anslutningsstopp)',
          sv: 'Inför tillfälligt Anslutningsstopp (Andningspaus!)',
        },
        tooltip: {
          en: 'Freezes new megawatt hogs for 35 ticks, +8% Public Approval',
          sv: 'Pausar nya effektmonster i 35 tick, +8% Folkets Tålamod',
        },
        effect: (s) => ({
          moratoriumTicks: 35,
          publicApproval: Math.min(100, s.publicApproval + 8),
          logHeadline: {
            outlet: 'TIDNINGEN NÄRINGSLIVET',
            severity: 'good',
            text: {
              en: 'BREATHING ROOM: Svenska kraftnät pauses new large grid connections to protect households & core industry.',
              sv: 'ANDNINGSPAUS: Svenska kraftnät pausar nya stora elanslutningar — "Nätet måste hinna ikapp".',
            },
          },
        }),
      },
      {
        label: {
          en: 'Keep Queue Wide Open ("First Come, First Served!")',
          sv: 'Håll kön vidöppen ("Först till kvarn gäller!")',
        },
        tooltip: {
          en: '+5 Mdr SEK connection fees, +600 MW permanent load in SE3, -8% Public Approval',
          sv: '+5 Mdr kr i avgifter, men +600 MW extra förbrukning i SE3 och -8% Tålamod',
        },
        effect: (s) => ({
          bottleneckMdr: s.bottleneckMdr + 5,
          publicApproval: Math.max(0, s.publicApproval - 8),
          zones: {
            ...s.zones,
            SE3: {
              ...s.zones.SE3,
              addedIndustrialMW: s.zones.SE3.addedIndustrialMW + 600,
            },
          },
          logHeadline: {
            outlet: 'SVT AKTUELLT',
            severity: 'warn',
            text: {
              en: 'SERVER HALL BOOM IN MÄLARDALEN: 600 MW crypto & AI cluster plugs straight into strained SE3.',
              sv: 'SERVERHALLSBOOM I MÄLARDALEN: 600 MW AI-kluster kopplas rakt in i redan ansträngda SE3!',
            },
          },
        }),
      },
    ],
  },

  oskarshamn_valve_january: {
    id: 'oskarshamn_valve_january',
    sender: {
      en: 'DIMENSIONING FAULT ALARM · Oskarshamn 3 (1,450 MW)',
      sv: 'DIMENSIONERANDE FEL · Oskarshamn 3 (1 450 MW)',
    },
    title: {
      en: 'Reference Incident! Unplanned Valve Trip in Oskarshamn 3!',
      sv: 'Dimensionerande fel! Snabbstopp i Oskarshamn 3 mitt i vintern!',
    },
    body: {
      en: 'A 1985 feedwater valve rattled loose in Oskarshamn 3 (1,450 MW in SE3) — the exact reference incident FCR-D Up (547 MW) is dimensioned for! FCR-D will catch the initial drop, then YOU must activate mFRR Up (+MW in SE3) or Statnett/Fingrid Mothandel!',
      sv: 'En ventil från 1985 skramlade loss i Oskarshamn 3 (1 450 MW i SE3) — exakt det dimensionerande fel som FCR-D Upp (547 MW) är byggt för! FCR-D fångar fallet, men DU måste ropa av mFRR Upp i SE3 eller begära Mothandel!',
    },
    choices: [
      {
        label: {
          en: 'Standard Shutdown (Offline 14 ticks — activate mFRR Up in SE3!)',
          sv: 'Ta reaktorn ur drift (14 tick — aktivera mFRR Upp i SE3!)',
        },
        tooltip: {
          en: 'SE3 loses 1,450 MW! FCR-D Up (547 MW) saturates — call mFRR Up to restore 50.00 Hz!',
          sv: 'SE3 tappar 1 450 MW! FCR-D Upp (547 MW) slår i taket — ropa av mFRR Upp direkt!',
        },
        effect: (s) => ({
          reactors: {
            ...s.reactors,
            oskarshamn3: {
              ...s.reactors.oskarshamn3,
              online: false,
              faultTicks: 14,
              faultReason: {
                en: '1985 valve overhaul',
                sv: 'Ventilrenovering (årgång 1985)',
              },
            },
          },
          logHeadline: {
            outlet: 'EXPRESSEN LARM',
            severity: 'crisis',
            text: {
              en: 'REFERENCE INCIDENT IN SE3: Oskarshamn 3 trips (-1,450 MW) — FCR-D Up (547 MW) fully activated!',
              sv: 'SNABBSTOPP I OSKARSHAMN 3 (-1 450 MW i SE3): FCR-D Upp (547 MW) fullt aktiverad — ropa av mFRR!',
            },
          },
        }),
      },
      {
        label: {
          en: 'Fly in Retired Engineer Bengt by Helicopter (-6.5 Mdr SEK, 4 ticks)',
          sv: 'Flyg in pensionerade ventil-Bengt med helikopter (-6,5 Mdr kr, 4 tick)',
        },
        tooltip: {
          en: 'Costs 6.5 Mdr SEK overtime, reactor only offline for 4 ticks',
          sv: 'Kostar 6,5 Mdr kr i akutjour, men stoppet kortas till 4 tick!',
        },
        effect: (s) => ({
          bottleneckMdr: Math.max(0, s.bottleneckMdr - 6.5),
          reactors: {
            ...s.reactors,
            oskarshamn3: {
              ...s.reactors.oskarshamn3,
              online: false,
              faultTicks: 4,
              faultReason: {
                en: 'Bengt tightening bolt',
                sv: 'Bengt drar åt bulten',
              },
            },
          },
          logHeadline: {
            outlet: 'DAGENS INDUSTRI',
            severity: 'warn',
            text: {
              en: 'HERO IN OVERALLS: 79-year-old retiree flown by helicopter to fix Oskarshamn 3 valve in record time.',
              sv: 'HJÄLTEN I OVERALL: 79-årige Bengt flögs in med helikopter — räddar Oskarshamn 3 på rekordtid!',
            },
          },
        }),
      },
    ],
  },

  eu_bottleneck_raid: {
    id: 'eu_bottleneck_raid',
    sender: {
      en: 'URGENT TELEX · European Commission (DG ENER), Brussels',
      sv: 'ILTELEGRAM · EU-kommissionen i Bryssel',
    },
    title: {
      en: 'Brussels Demands 25% of Your Bottleneck Billions!',
      sv: 'EU kräver 25% av era 85 miljarder i flaskhalsintäkter!',
    },
    body: {
      en: 'Brussels noticed Svenska kraftnät sitting on a mountain of bottleneck billions and proposed an EU Grid Package taking 25% for continental cables. Meanwhile Energy Minister Ebba is on live TV yelling "THEY ARE STEALING SWEDES\' MONEY!"',
      sv: 'Bryssel har sett ert berg av flaskhalsmiljarder och föreslår att 25% ska gå till europeiska elnät. Energiministern dundrar i TV att "EU FÖRSÖKER STJÄLA SVENSKARNAS PENGAR!". Vad gör kontrollrummet?',
    },
    choices: [
      {
        label: {
          en: 'Roar "Hands off Swedish billions!" & Refuse',
          sv: 'Ryta "Rör inte våra miljarder!" & Vägra',
        },
        tooltip: {
          en: 'Keep all cash, +12% Public Approval, +24% EU/ACER Fury',
          sv: 'Behåll hela kassan, +12% Folkets Tålamod, +24% EU-vrede',
        },
        effect: (s) => ({
          publicApproval: Math.min(100, s.publicApproval + 12),
          euFury: Math.min(100, s.euFury + 24),
          logHeadline: {
            outlet: 'SVT NYHETER',
            severity: 'warn',
            text: {
              en: 'SWEDEN SLAMS FIST IN BRUSSELS: Refuses to share bottleneck billions — ACER opens probe!',
              sv: 'SVERIGE SLÅR NÄVEN I BORDET I BRYSSEL: Vägrar dela flaskhalsmiljarder — EU hotar med granskning!',
            },
          },
        }),
      },
      {
        label: {
          en: 'Publish DN Debatt op-ed returning 8 Mdr SEK directly to SE3/SE4',
          sv: 'Skriv DN Debatt-artikel och dela ut 8 Mdr kr till SE3/SE4-kunder',
        },
        tooltip: {
          en: '-8 Mdr SEK immediate rebate, +12% Public Approval, +6% EU Fury',
          sv: '-8 Mdr kr direkt till sydsvenska kunder, +12% Tålamod, +6% EU-vrede',
        },
        effect: (s) => ({
          bottleneckMdr: Math.max(0, s.bottleneckMdr - 8),
          publicApproval: Math.min(100, s.publicApproval + 12),
          euFury: Math.min(100, s.euFury + 6),
          logHeadline: {
            outlet: 'DN DEBATT',
            severity: 'good',
            text: {
              en: 'SVK GENERAL DIRECTOR CHALLENGES EU RULES: Returns 8 billion SEK of bottleneck cash directly to households.',
              sv: 'SVK UTMANAR REGELVERKET PÅ DN DEBATT: Återför 8 flaskhalsmiljarder direkt till pressade elkunder!',
            },
          },
        }),
      },
      {
        label: {
          en: 'Fund Joint Nordic-Baltic MARI/PICASSO Upgrade (-12 Mdr SEK)',
          sv: 'Finansiera nordisk-baltisk MARI/PICASSO-pott (-12 Mdr kr)',
        },
        tooltip: {
          en: '-12 Mdr SEK, -25% EU Fury, +15% Neighbor TSO Goodwill, -8% Public Approval',
          sv: '-12 Mdr kr, -25% EU-vrede, +15% TSO-goodwill, -8% Folkets Tålamod',
        },
        effect: (s) => ({
          bottleneckMdr: Math.max(0, s.bottleneckMdr - 12),
          euFury: Math.max(0, s.euFury - 25),
          tsoGoodwill: Math.min(100, s.tsoGoodwill + 15),
          publicApproval: Math.max(0, s.publicApproval - 8),
          logHeadline: {
            outlet: 'EUROPAPORTALEN',
            severity: 'info',
            text: {
              en: 'COMPROMISE IN BRUSSELS: SVK invests 12 billion SEK in joint Nordic-European grid balancing.',
              sv: 'KOMPROMISS I BRYSSEL: SVK lägger 12 miljarder på gemensamma nordisk-europeiska balansnät.',
            },
          },
        }),
      },
    ],
  },

  baltic_anchor_drag: {
    id: 'baltic_anchor_drag',
    sender: {
      en: 'COAST GUARD & LITGRID ALARM · Baltic Sea Seabed',
      sv: 'KUSTBEVAKNINGEN & LITGRID · Östersjöns Havsbotten',
    },
    title: {
      en: 'Rusty Freighter "Accidentally" Dragged Anchor 90 km Over NordBalt!',
      sv: 'Mystiskt fartyg "råkade" släpa 12-tons ankare 90 km över NordBalt!',
    },
    body: {
      en: 'A 240-meter bulk carrier with a broken compass claims it "didn\'t notice" dragging its anchor right through the 700 MW NordBalt subsea HVDC cable between Nybro (SE4) and Lithuania! Sudden 700 MW export loss jolts SE4 frequency UP!',
      sv: 'Ett rostigt lastfartyg hävdar att kaptenen "inte märkte" att ett 12-tons ankare släpade längs botten rakt över NordBalt-kabeln (700 MW mellan Nybro och Litauen)! Plötsligt exportbortfall trycker upp frekvensen!',
    },
    choices: [
      {
        label: {
          en: 'Scramble Subsea Repair Ship & Navy Corvette (-4.0 Mdr SEK, 8 ticks)',
          sv: 'Skicka ut kabelreparationsfartyg & korvett (-4,0 Mdr kr, 8 tick)',
        },
        tooltip: {
          en: 'NordBalt offline for only 8 ticks, +12% Neighbor TSO Goodwill with Litgrid!',
          sv: 'NordBalt ur drift i bara 8 tick, +12% TSO-Goodwill hos tacksamma Litgrid!',
        },
        effect: (s) => ({
          bottleneckMdr: Math.max(0, Number((s.bottleneckMdr - 4.0).toFixed(2))),
          nordBaltSeveredTicks: 8,
          tsoGoodwill: Math.min(100, s.tsoGoodwill + 12),
          logHeadline: {
            outlet: 'MARINEN / SVT',
            severity: 'warn',
            text: {
              en: 'ANCHOR INCIDENT IN BALTIC: Navy escorts "forgetful" cargo captain while SVK splices NordBalt in record time.',
              sv: 'ANKARDRAMAT I ÖSTERSJÖN: Marinen bordade "glömsk" kapten medan SVK skarvar NordBalt på rekordtid!',
            },
          },
        }),
      },
      {
        label: {
          en: 'Wait for Standard Insurance Adjuster (NordBalt offline 24 ticks!)',
          sv: 'Vänta på försäkringsbolagets handläggare (NordBalt av i 24 tick!)',
        },
        tooltip: {
          en: 'Free! Keeps 700 MW inside SE4 (cheaper Skåne prices!), but -16% TSO Goodwill & +10% EU Fury',
          sv: 'Gratis! Håller kvar 700 MW i SE4 (lägre skånskt elpris!), men Litauen & EU blir skogstokiga!',
        },
        effect: (s) => ({
          nordBaltSeveredTicks: 24,
          tsoGoodwill: Math.max(0, s.tsoGoodwill - 16),
          euFury: Math.min(100, s.euFury + 10),
          publicApproval: Math.min(100, s.publicApproval + 5),
          logHeadline: {
            outlet: 'SYDSVENSKAN',
            severity: 'info',
            text: {
              en: 'IRONY IN SKÅNE: Severed Baltic export cable accidentally gives Malmö reasonable electricity prices for three weeks.',
              sv: 'SKÅNSK IRONI: Avsliten utlandskabel råkade ge Malmö rimliga elpriser — "Ta god tid på er med lagningen!"',
            },
          },
        }),
      },
    ],
  },

  ei_vs_svk_mari_vite: {
    id: 'ei_vs_svk_mari_vite',
    sender: {
      en: 'AGENCY CIVIL WAR · Energimarknadsinspektionen (Ei) vs SVK',
      sv: 'MYNDIGHETSKRIG · Energimarknadsinspektionen (Ei) mot SVK',
    },
    title: {
      en: 'Regulator Ei Threatens SVK With Fines While mFRR Hits €10,000/MWh!',
      sv: 'Ei hotar SVK med miljardvite samtidigt som obalanspriset når 10 000 €/MWh!',
    },
    body: {
      en: 'Peak Swedish bureaucracy: Government agency Ei is threatening fellow government agency Svenska kraftnät with penalty fines for stalling EU\'s MARI platform — right as 15-minute automated balancing glitches spike imbalance prices to €10,000/MWh!',
      sv: 'Svensk förvaltningskomik på toppnivå: Statliga myndigheten Ei hotar statliga myndigheten SVK med vite om ni inte kopplar på EU-plattformen MARI — samtidigt som 15-minutersbalanseringen nyss gav 10 000 €/MWh i obalanspris!',
    },
    choices: [
      {
        label: {
          en: 'Cap Imbalance Speculators & Counter-Sue Ei in Administrative Court',
          sv: 'Stoppa obalans-spekulanterna & överklaga Ei till Förvaltningsrätten',
        },
        tooltip: {
          en: '-1.5 Mdr legal consultants, +8% Public Approval, +9% EU Fury',
          sv: '-1,5 Mdr kr till jurister, +8% Folkets Tålamod, +9% EU-vrede',
        },
        effect: (s) => ({
          bottleneckMdr: Math.max(0, Number((s.bottleneckMdr - 1.5).toFixed(2))),
          publicApproval: Math.min(100, s.publicApproval + 8),
          euFury: Math.min(100, s.euFury + 9),
          logHeadline: {
            outlet: 'TIDNINGEN NÄRINGSLIVET',
            severity: 'warn',
            text: {
              en: 'STATE SUES STATE: Svenska kraftnät battles Ei in court — "Joining MARI uncooked would cost consumers billions!"',
              sv: 'STATEN STÄMMER STATEN: Öppet bråk mellan SVK och Ei — "Obalanspriserna på 10 000 euro raderar ut vindbolagen!"',
            },
          },
        }),
      },
      {
        label: {
          en: 'Rush Live onto EU MARI Algorithm Tonight ("YOLO in Production!")',
          sv: 'Koppla in otestad MARI-algoritm direkt i produktion ikväll ("YOLO!")',
        },
        tooltip: {
          en: '-14% EU Fury, costs -5.0 Mdr SEK in wild €10,000/MWh mFRR bids!',
          sv: 'Blidkar Ei & EU (-14% EU-vrede), men kostar 5,0 Mdr kr i galna 10 000-eurobud!',
        },
        effect: (s) => ({
          bottleneckMdr: Math.max(0, Number((s.bottleneckMdr - 5.0).toFixed(2))),
          euFury: Math.max(0, s.euFury - 14),
          logHeadline: {
            outlet: 'DI DIGITAL',
            severity: 'crisis',
            text: {
              en: '€10,000/MWh JACKPOT: Diesel generator in a Västerås parking lot earned 48 million SEK in 15 minutes on MARI!',
              sv: '10 000 EURO/MWh-JACKPOTT: Ett reservaggregat bakom en pizzeria i Västerås tjänade 48 miljoner på en kvart!',
            },
          },
        }),
      },
    ],
  },

  solar_villa_revolt_2027: {
    id: 'solar_villa_revolt_2027',
    sender: {
      en: 'ANGRY MICROPRODUCERS · Villaägarnas Riksförbund',
      sv: 'SOLCELLSUPPRORET · Rasande Mikroproducenter i Villaförorten',
    },
    title: {
      en: '"First You Killed the 60-Öre Credit — Now We PAY to Export Solar?!"',
      sv: '"Först rök 60-öringen — nu måste vi BETALA nätavgift för att ge bort solel?!"',
    },
    body: {
      en: 'After abolishing the 60-öre tax credit (Jan 2026) and scrapping the feed-in fee exemption (Jan 2027) to obey EU rules, 180,000 solar roof owners discovered that during minus-price hours they pay BOTH Nord Pool and E.on/Ellevio to export power! They threaten to flip all inverters off simultaneously at noon!',
      sv: 'Först slopades 60-öringen (2026), och nu införs inmatningsavgift på elnätet (2027)! Under timmar med minuspris tvingas 180 000 solcellsvillor BETALA både elbörsen och nätbolaget för att skicka ut sin el. Nu hotar alla att slå av sina växelriktare exakt kl 12:00!',
    },
    choices: [
      {
        label: {
          en: 'Offer Emergency "Grid-Benefit" Rebate from Bottleneck Vault (-4.5 Mdr)',
          sv: 'Inför akut "Nätnytte-bonus" ur flaskhalskassan (-4,5 Mdr kr)',
        },
        tooltip: {
          en: '-4.5 Mdr SEK, +11% Public Approval, +6% EU Fury ("Illegal state subsidy!")',
          sv: '-4,5 Mdr kr, +11% Folkets Tålamod, +6% EU-vrede ("Otillåtet statsstöd!")',
        },
        effect: (s) => ({
          bottleneckMdr: Math.max(0, Number((s.bottleneckMdr - 4.5).toFixed(2))),
          publicApproval: Math.min(100, s.publicApproval + 11),
          euFury: Math.min(100, s.euFury + 6),
          logHeadline: {
            outlet: 'VILLAÄGAREN',
            severity: 'good',
            text: {
              en: 'SOLAR PEACE IN TÄBY: SVK steps in with grid-benefit bonus so roof panels don\'t have to be covered with tarps.',
              sv: 'SOLCELLSFRED I TÄBY: SVK räddar mikroproducenterna — villaägarna slipper täcka takpanelerna med presenning!',
            },
          },
        }),
      },
      {
        label: {
          en: 'Shrug & Quote EU Market Regulation ("Buy a home sauna instead!")',
          sv: 'Hänvisa iskallt till EU:s elmarknadsförordning ("Köp en bastu istället!")',
        },
        tooltip: {
          en: 'Saves cash & -6% EU Fury, but -12% Public Approval as solar dads rage on Facebook!',
          sv: 'Gratis & -6% EU-vrede, men -12% Folkets Tålamod när alla solcellsgrupper på Facebook kokar!',
        },
        effect: (s) => ({
          euFury: Math.max(0, s.euFury - 6),
          publicApproval: Math.max(0, s.publicApproval - 12),
          logHeadline: {
            outlet: 'AFTONBLADET PLUS',
            severity: 'crisis',
            text: {
              en: 'SOLAR RAGE: "I spent 240,000 SEK on roof panels and just got billed 19 SEK for donating electricity to my neighbor!"',
              sv: 'SOLCELLSILSKAN: "Jag lade 240 000 kr på soltak — fick precis betala 19 kr för att skänka el till grannen!"',
            },
          },
        }),
      },
    ],
  },

  vole_and_foil_balloon: {
    id: 'vole_and_foil_balloon',
    sender: {
      en: 'SUBSTATION ALARM · Hallsberg 400 kV Switchyard',
      sv: 'STÄLLVERKSLARM · Hallsberg 400 kV Knutpunkt',
    },
    title: {
      en: 'One Ambitious Vole & a Paw Patrol Foil Balloon Hit Hallsberg 400 kV!',
      sv: 'En åkersork och en Paw Patrol-folieballong slog precis ut Hallsberg!',
    },
    body: {
      en: 'Forget cyberwarfare: Sweden\'s 400 kV backbone was just shorted out simultaneously by a chunky field vole chewing a relay cable AND a stray metallic helium balloon from Kalas-Kalle\'s 6th birthday party! Cut 2 & Cut 4 capacity drops unless cleared fast!',
      sv: 'Glöm cyberkrig: Stamnätets viktigaste knutpunkt kortslöts precis av en välmatad åkersork i ett reläskåp OCH en förrymd Paw Patrol-folieballong från ett 6-årskalas! Snitt 2 & Snitt 4 tappar kapacitet!',
    },
    choices: [
      {
        label: {
          en: 'Send Live-Line Helicopter Crew & Humane Vole Whisperer (-2.5 Mdr)',
          sv: 'Skicka helikopterlinjelag & auktoriserad sork-viskare (-2,5 Mdr kr)',
        },
        tooltip: {
          en: 'Costs 2.5 Mdr SEK; prevents trunk line derating!',
          sv: 'Kostar 2,5 Mdr kr; räddar överföringskapaciteten i Snitt 2 & 4 direkt!',
        },
        effect: (s) => ({
          bottleneckMdr: Math.max(0, Number((s.bottleneckMdr - 2.5).toFixed(2))),
          logHeadline: {
            outlet: 'NERIKES ALLEHANDA',
            severity: 'info',
            text: {
              en: 'GRID SAVED FROM PAW PATROL: Helicopter crew snags rogue Chase balloon off 400 kV busbar; vole relocated to luxury meadow.',
              sv: 'STAMNÄTET RÄDDAT FRÅN PAW PATROL: Helikopter plockade ner folieballong från 400 kV-skena — sorken utsläppt på lyxäng!',
            },
          },
        }),
      },
      {
        label: {
          en: 'De-Energize Busbar & Send Maintenance Van in Morning Traffic',
          sv: 'Koppla bort skenan och skicka servicebilen i morgonköerna',
        },
        tooltip: {
          en: 'Free, but Cut 2 & Cut 4 lose -25% capacity for 12 ticks!',
          sv: 'Gratis, men Snitt 2 & Snitt 4 tappar 25% överföringskapacitet i 12 tick!',
        },
        effect: (s) => ({
          substationRodentTicks: 12,
          logHeadline: {
            outlet: 'EXPRESSEN',
            severity: 'warn',
            text: {
              en: 'RODENT BOTTLENECK: Single 40-gram vole splits Swedish electricity market in half — SE4 prices jump!',
              sv: 'SORK-CHOCKEN: En enda 40-grams gnagare delar Sveriges elmarknad mitt itu — skånska priset rusar!',
            },
          },
        }),
      },
    ],
  },

  golden_eagle_veto: {
    id: 'golden_eagle_veto',
    sender: {
      en: 'COURT RULING & MUNICIPAL COUNCIL · Jämtland / SE2',
      sv: 'MARK- OCH MILJÖDOMSTOLEN & KOMMUNFULLMÄKTIGE · SE2',
    },
    title: {
      en: 'Golden Eagle "Gösta" & Municipal Veto Block 850 MW Wind Expansion!',
      sv: 'Kungsörnen "Gösta" & kommunalt veto fäller 850 MW vindkraft!',
    },
    body: {
      en: 'Birdwatchers spotted Golden Eagle Gösta looking pensively toward a ridge 4.3 km from a ready-to-connect SE2 wind park, while municipal politicians invoked the Municipal Veto because turbines spoil the view from the mayor\'s moose-hunting tower!',
      sv: 'Ornitologer såg kungsörnen Gösta blicka tankfullt mot en bergskam 4,3 km från en ny vindpark, samtidigt som kommunen lade in kommunalt veto eftersom verken skymmer utsikten från kommunalrådets älgtorn!',
    },
    choices: [
      {
        label: {
          en: 'Fund Eagle Habitat Sanctuary & Municipal "Wind Bonus" (-5.0 Mdr)',
          sv: 'Finansiera örnreservat + kommunal "vindpeng" & nytt älgtorn (-5,0 Mdr)',
        },
        tooltip: {
          en: '-5.0 Mdr SEK → Permanently adds +850 MW Wind Capacity in SE2!',
          sv: '-5,0 Mdr kr → Kungsörnen nöjd, kommunen mutad och +850 MW ny vindkraft i SE2!',
        },
        effect: (s) => ({
          bottleneckMdr: Math.max(0, Number((s.bottleneckMdr - 5.0).toFixed(2))),
          zones: {
            ...s.zones,
            SE2: {
              ...s.zones.SE2,
              windMaxMW: s.zones.SE2.windMaxMW + 850,
            },
          },
          logHeadline: {
            outlet: 'JÄMTLANDS TIDNING',
            severity: 'good',
            text: {
              en: 'WIN-WIN IN JÄMTLAND: Golden Eagle Gösta gets 500 hectares of organic hare forest; mayor gets heated moose tower; SE2 gets +850 MW!',
              sv: ' HISTORISK KOMPROMISS: Kungsörnen Gösta fick eget naturreservat och kommunalrådet fick eluppvärmt älgtorn (+850 MW vind)!',
            },
          },
        }),
      },
      {
        label: {
          en: 'Respect the Veto & Cancel the Wind Park (+6% Approval)',
          sv: 'Respektera det kommunala vetot och skrota parken (+6% Tålamod)',
        },
        tooltip: {
          en: '0 MW added, +6% Public Approval from happy cottage owners',
          sv: 'Ingen ny el, men +6% Folkets Tålamod från jublande stugägare!',
        },
        effect: (s) => ({
          publicApproval: Math.min(100, s.publicApproval + 6),
          logHeadline: {
            outlet: 'SVT JÄMTLAND',
            severity: 'info',
            text: {
              en: '81% VETO RECORD CONTINUES: Another wind park shelved — Gösta the Eagle unavailable for comment.',
              sv: 'KOMMUNALA VETOT SLÅR TILL IGEN: Vindparken skrotas — kungsörnen Gösta avböjer att kommentera domen.',
            },
          },
        }),
      },
    ],
  },

  gavlebocken_400kv_fire: {
    id: 'gavlebocken_400kv_fire',
    sender: {
      en: 'DECEMBER 23 ALARM · Gävle Trunk Substation (Snitt 2)',
      sv: 'LILLEJULAFTON-LARM · Gävle Stamnätsstation (Snitt 2)',
    },
    title: {
      en: 'The Gävle Christmas Goat Is Burning Under the 400 kV Trunk Line!',
      sv: 'Gävlebocken brinner — gnistor ryker rakt upp mot 400 kV-ledningen!',
    },
    body: {
      en: 'Tradition strikes on December 23rd! Flaming straw embers from the giant Gävle Christmas Goat are drifting toward the main North–South 400 kV corridor (Cut 2) right as Christmas ham pre-heating peaks!',
      sv: 'Jultraditionen slog precis till i Gävle! Brinnande halmtussar från bocken svävar mot en 400 kV-passage på Snitt 2 exakt när hela Sverige förvärmer julskinkan!',
    },
    choices: [
      {
        label: {
          en: 'Charter Water-Bomber Helicopter & Keep Cut 2 at 100% (-2.8 Mdr)',
          sv: 'Hyra in vattenbombande helikopter och håll Snitt 2 på 100% (-2,8 Mdr)',
        },
        tooltip: {
          en: '-2.8 Mdr SEK, saves Cut 2 capacity & +7% Christmas Spirit Approval!',
          sv: '-2,8 Mdr kr, räddar både Snitt 2 och bockens vänstra bakben (+7% Tålamod)!',
        },
        effect: (s) => ({
          bottleneckMdr: Math.max(0, Number((s.bottleneckMdr - 2.8).toFixed(2))),
          publicApproval: Math.min(100, s.publicApproval + 7),
          logHeadline: {
            outlet: 'ARBETARBLADET',
            severity: 'good',
            text: {
              en: 'CHRISTMAS MIRACLE IN GÄVLE: SVK helicopter douses flaming straw goat — left hind leg & 400 kV trunk line saved!',
              sv: 'JULMIRAKLET I GÄVLE: SVK-helikopter släckte Gävlebocken i sista sekund — vänster bakben och stamnätet räddade!',
            },
          },
        }),
      },
      {
        label: {
          en: 'Temporarily Derate Cut 2 While Firefighters Toast Marshmallows',
          sv: 'Sänk flödet i Snitt 2 medan brandkåren grillar korv vid glöden',
        },
        tooltip: {
          en: 'Free, but Cut 2 & Cut 4 derated -25% for 8 ticks right before Christmas Eve!',
          sv: 'Gratis, men Snitt 2 stryps 25% i 8 tick mitt i julstöket!',
        },
        effect: (s) => ({
          substationRodentTicks: 8,
          logHeadline: {
            outlet: 'AFTONBLADET JUL',
            severity: 'warn',
            text: {
              en: 'ASHES & KILOWATTS: Gävle Goat burns to the ground — smoke trips Cut-2 sensor and spikes southern Christmas Eve prices!',
              sv: 'BOCKEN BRANN: Röken från Gävlebocken tvingade SVK strypa Snitt 2 — skånska julskinkan dubbelt så dyr!',
            },
          },
        }),
      },
    ],
  },

  sportlov_malung_ev_queue: {
    id: 'sportlov_malung_ev_queue',
    sender: {
      en: 'SPORTLOV TRAFFIC CRISIS · Västerdalarna / Road 66 (Malung)',
      sv: 'SPORTLOVSKRISEN · Riksväg 66 i Malung (Väg mot Sälen)',
    },
    title: {
      en: '4,200 Stockholm Electric SUVs Stuck in a 9-Hour Blizzard Charger Queue!',
      sv: '4 200 el-SUV:ar med takbox fast i 9 timmars laddkö i snöstorm i Malung!',
    },
    body: {
      en: 'It\'s Week 9 Sportlov! Every family from Bromma left at 06:00 in -19°C and arrived at the Malung fast-chargers simultaneously with 3% battery left. Toddlers are rationing frozen cinnamon buns while local grid fuses glow cherry-red!',
      sv: 'Sportlovsvecka 9! Halva Stockholm körde mot Sälen samtidigt i -19°C och rullade in i Malung med 3% batteri kvar. Barnen äter djupfrysta kanelbullar i baksätet och lokalnätets säkringar glöder!',
    },
    choices: [
      {
        label: {
          en: 'Air-Drop Mobile Battery Containers & Free Hot Blueberry Soup (-3.5 Mdr)',
          sv: 'Flyg in mobila battericontainrar & varm blåbärssoppa (-3,5 Mdr kr)',
        },
        tooltip: {
          en: '-3.5 Mdr SEK, +10% Public Approval, avoids chaotic SE2/SE3 load spike!',
          sv: '-3,5 Mdr kr, +10% Folkets Tålamod och jämnar ut laddtoppen!',
        },
        effect: (s) => ({
          bottleneckMdr: Math.max(0, Number((s.bottleneckMdr - 3.5).toFixed(2))),
          publicApproval: Math.min(100, s.publicApproval + 10),
          logHeadline: {
            outlet: 'MORA TIDNING',
            severity: 'good',
            text: {
              en: 'MALUNG RESCUE: SVK deploys mobile battery banks & warm kanelbullar — Bromma families reach Sälen before Afterski closes!',
              sv: 'RÄDDNINGEN I MALUNG: SVK satte in mobila batterilager — sportlovsfirarna hann fram till afterskin i Lindvallen!',
            },
          },
        }),
      },
      {
        label: {
          en: 'Roll Out Portable Diesel Generators Behind the Gas Station (-1.0 Mdr)',
          sv: 'Ställ dit rykande dieselaggregat bakom macken (-1,0 Mdr kr)',
        },
        tooltip: {
          en: 'Cheap (-1.0 Mdr), cars get charged on diesel, -4% Approval when TikTok videos go viral!',
          sv: 'Billigt (-1,0 Mdr), elbilarna laddas med diesel — men klippet blir viralt på TikTok (-4% Tålamod)!',
        },
        effect: (s) => ({
          bottleneckMdr: Math.max(0, Number((s.bottleneckMdr - 1.0).toFixed(2))),
          publicApproval: Math.max(0, s.publicApproval - 4),
          logHeadline: {
            outlet: 'EXPRESSEN MOTOR',
            severity: 'warn',
            text: {
              en: 'VIRAL SPORTLOV CLIP: 850,000-SEK electric SUVs charged by roaring 1978 military diesel generators in Malung snowstorm.',
              sv: 'VIRALA KLIPPET I MALUNG: Miljon-elbilar laddades med rökiga militär-dieslar från 1978 mitt i sportlovskaoset!',
            },
          },
        }),
      },
    ],
  },

  mello_carola_wind_machine: {
    id: 'mello_carola_wind_machine',
    sender: {
      en: 'LIVE BROADCAST EMERGENCY · Melodifestivalen Final, Strawberry Arena (SE3)',
      sv: 'DIREKTSÄNDNINGSLARM · Melodifestivalens Final, Solna (SE3)',
    },
    title: {
      en: 'The Giant Carola Wind-Machine & Pyro Rig Shorted at Full Key-Change!',
      sv: 'Carola-fläkten och pyrotekniken i Mello-finalen har låst sig på MAXEFFEK!',
    },
    body: {
      en: '3.9 million viewers are watching the Melodifestivalen Final! Right during the dramatic key-change, a glitter cannon fused the arena\'s industrial wind-tunnel fans, laser array, and 4 million living-room popcorn makers into a +750 MW SE3 spike!',
      sv: '3,9 miljoner tittar på Mello-finalen! Mitt i sista tonartshöjningen kortslöt ett glitterregn arenans jättelika Carola-fläktar och hela Sveriges mikropopcorn i en akut effektspik i SE3!',
    },
    choices: [
      {
        label: {
          en: 'Buy Instant mFRR & Statnett Hydro So the Key-Change Continues (-3.2 Mdr)',
          sv: 'Köp akut mFRR & norsk vattenkraft så tonartshöjningen räddas (-3,2 Mdr)',
        },
        tooltip: {
          en: '-3.2 Mdr SEK, +12% Public Approval ("Best Mello final ever!")',
          sv: '-3,2 Mdr kr, +12% Folkets Tålamod ("Bästa tonartshöjningen sedan Fångad av en stormvind!")',
        },
        effect: (s) => ({
          bottleneckMdr: Math.max(0, Number((s.bottleneckMdr - 3.2).toFixed(2))),
          publicApproval: Math.min(100, s.publicApproval + 12),
          logHeadline: {
            outlet: 'AFTONBLADET SCHLAGER',
            severity: 'good',
            text: {
              en: 'TWELVE POINTS TO SUNDBYBERG: Grid operators keep 50.00 Hz rock-steady through record-breaking glitter & wind-machine finale!',
              sv: 'TOLV POÄNG TILL SUNDBYBERG: Kontrollrummet höll 50,00 Hz genom tidernas kraftigaste Carola-fläkt och tonartshöjning!',
            },
          },
        }),
      },
      {
        label: {
          en: 'Pull the Breaker on Strawberry Arena Before the Winner Is Read Out!',
          sv: 'Bryt strömmen till Strawberry Arena precis före vinnaren ropas upp!',
        },
        tooltip: {
          en: 'Saves SE3 megawatts instantly, but -18% Public Approval from nationwide schlager fury!',
          sv: 'Räddar megawatten direkt, men -18% Folkets Tålamod när hela schlager-Sverige ser svart ruta!',
        },
        effect: (s) => ({
          publicApproval: Math.max(0, s.publicApproval - 18),
          logHeadline: {
            outlet: 'EXPRESSEN NÖJE',
            severity: 'crisis',
            text: {
              en: 'DARKNESS IN SOLNA: SVK cuts power to Melodifestivalen 3 seconds before winner announcement — angry viewers jam 112!',
              sv: 'SVART RUTA I MELLO-FINALEN: SVK drog ur sladden till Solna tre sekunder före vinnaren — hela nationen i chock!',
            },
          },
        }),
      },
    ],
  },

  ringhals_jellyfish: {
    id: 'ringhals_jellyfish',
    sender: {
      en: 'MARINE INTAKE ALARM · Ringhals Nuclear Plant (SE3)',
      sv: 'KYLVATTENLARM · Ringhals Kärnkraftverk (SE3)',
    },
    title: {
      en: '40 Tons of Moon Jellyfish Clogged the Cooling Intake!',
      sv: '40 ton öronmaneter i kylvattenintaget på Ringhals!',
    },
    body: {
      en: 'Sweden\'s proud dispatchable nuclear baseload just met its ancient arch-nemesis: squishy cnidarians from the Kattegat! Ringhals (2,200 MW) will trip unless frogmen vacuum the intake screens immediately.',
      sv: 'Sveriges stolta planerbara baskraft har mött sin uråldriga ärkefiende: 40 ton slemmiga öronmaneter från Kattegatt! Ringhals (2 200 MW) löser ut om inte dykare slamsuger silarna direkt.',
    },
    choices: [
      {
        label: {
          en: 'Deploy Emergency Frogmen & Suction Barges (-3.5 Mdr SEK)',
          sv: 'Sätt in akutdykare och slamsugningspråm (-3,5 Mdr kr)',
        },
        tooltip: {
          en: '-3.5 Mdr SEK, keeps Ringhals 2,200 MW 100% online!',
          sv: '-3,5 Mdr kr, men Ringhals (2 200 MW) rullar vidare utan stopp!',
        },
        effect: (s) => ({
          bottleneckMdr: Math.max(0, Number((s.bottleneckMdr - 3.5).toFixed(2))),
          logHeadline: {
            outlet: 'GP NYHETER',
            severity: 'info',
            text: {
              en: 'JELLYFISH CRISIS AVERTED: Divers vacuum 40 tons of Kattegat goo off Ringhals cooling screens.',
              sv: 'MANETKRISEN AVVÄRJD: Dykare sög bort 40 ton manetslem ur Ringhals kylvattenintag!',
            },
          },
        }),
      },
      {
        label: {
          en: 'Scram Ringhals for Manual Cleaning (Offline 10 ticks!)',
          sv: 'Snabbstoppa Ringhals och rensa med håv (Ur drift 10 tick!)',
        },
        tooltip: {
          en: 'Free, but Ringhals (2,200 MW in SE3) drops offline for 10 ticks!',
          sv: 'Gratis, men 2 200 MW kärnkraft i SE3 försvinner i 10 tick!',
        },
        effect: (s) => ({
          reactors: {
            ...s.reactors,
            ringhals: {
              ...s.reactors.ringhals,
              online: false,
              faultTicks: 10,
              faultReason: {
                en: 'Moon jellyfish invasion',
                sv: 'Öronmaneter i kylvattnet',
              },
            },
          },
          logHeadline: {
            outlet: 'AFTONBLADET CHOCK',
            severity: 'crisis',
            text: {
              en: 'SLIME BLACKOUT THREAT: Jellyfish shut down 2,200 MW at Ringhals — "Impossible to predict!"',
              sv: 'SLEM-STOPPET: Öronmaneter slog precis ut 2 200 MW på Ringhals — "Omöjligt att förutse!"',
            },
          },
        }),
      },
    ],
  },

  checkwatt_firmware_disco: {
    id: 'checkwatt_firmware_disco',
    sender: {
      en: 'VIRTUAL POWER PLANT GLITCH · 40,000 Villa Garages',
      sv: 'AGGREGATOR-LARM · 40 000 Svenska Villagarage',
    },
    title: {
      en: 'Buggy Midnight Firmware Turns 40,000 Home Batteries Into a Strobe Light!',
      sv: 'Buggig nattuppdatering fick 40 000 villabatterier att blinka i motfas!',
    },
    body: {
      en: 'Homeowners who bought garage batteries hoping for FCR-D riches just received firmware v4.02-oops: a minus-sign typo makes all 40,000 batteries charge when frequency drops and discharge when frequency rises!',
      sv: 'Villaägarna som köpte hemmabatterier under stödtjänst-guldruschen fick precis mjukvara v4.02-hoppsan: ett teckenfel gör att alla 40 000 batterier nu laddar vid låg frekvens och trycker ut el vid hög frekvens!',
    },
    choices: [
      {
        label: {
          en: 'Pay Cloud Hotfix & Bribe Aggregators With Free Biltema Hotdogs (-2.4 Mdr)',
          sv: 'Betala akut moln-patch & bjud batteriägarna på Biltemakorv (-2,4 Mdr)',
        },
        tooltip: {
          en: '-2.4 Mdr SEK, fixes phase inversion immediately & +5% Approval',
          sv: '-2,4 Mdr kr, vänder rätt fasen direkt och ger +5% Folkets Tålamod!',
        },
        effect: (s) => ({
          bottleneckMdr: Math.max(0, Number((s.bottleneckMdr - 2.4).toFixed(2))),
          publicApproval: Math.min(100, s.publicApproval + 5),
          logHeadline: {
            outlet: 'NY TEKNIK',
            severity: 'good',
            text: {
              en: 'GARAGE DISCO OVER: Emergency cloud patch stops 40,000 villa batteries from fighting 50.00 Hz.',
              sv: 'GARAGE-DISCOT ÖVER: Akut mjukvarupatch stoppade 40 000 villabatterier från att motarbeta 50,00 Hz!',
            },
          },
        }),
      },
      {
        label: {
          en: 'Kick All Home Batteries Off FCR Market Until Next Month',
          sv: 'Släng ut alla villabatterier från stödtjänstmarknaden i en månad',
        },
        tooltip: {
          en: 'Free, but -9% Public Approval as furious battery owners flood LinkedIn!',
          sv: 'Gratis, men -9% Folkets Tålamod när rasande batteriägare skriver långa inlägg på LinkedIn!',
        },
        effect: (s) => ({
          publicApproval: Math.max(0, s.publicApproval - 9),
          logHeadline: {
            outlet: 'DI / LINKEDIN-RASERI',
            severity: 'warn',
            text: {
              en: 'BATTERY BROS FURIOUS: SVK unplugs residential aggregators — "My 140,000-SEK garage box now earns 0.00 kr!"',
              sv: 'LINKEDIN KOKAR: SVK stängde av villabatterierna — "Min batterivägg för 140 000 kr ger nu 0,00 kr i timmen!"',
            },
          },
        }),
      },
    ],
  },
};

// Situational (State-Triggered!) Dilemmas — only fire when gameplay reaches extreme conditions!
export const SITUATIONAL_DILEMMAS: Record<string, CrisisDilemma> = {
  vault_hoard_scrooge: {
    id: 'vault_hoard_scrooge',
    sender: {
      en: 'NATIONAL AUDIT SCANDAL · Riksrevisionen & Kvällspressen',
      sv: 'GRANSKNINGSLARM · Riksrevisionen & Aftonbladet Special',
    },
    title: {
      en: 'Tabloids Photoshop SVK Chief as Scrooge McDuck on a 90-Billion-SEK Pile!',
      sv: 'SVK-chefen fotomontage som Joakim von Anka på ert 90-miljardersberg!',
    },
    body: {
      en: 'You have hoarded over 90 billion SEK in bottleneck fees while southern households pay sky-high electricity prices! Angry protesters with pitchforks and heat-pump bills have surrounded Sundbyberg HQ!',
      sv: 'Ni har lagt över 90 miljarder kronor på hög i Sundbyberg samtidigt som elpriserna svider i söder! Rasande villaägare med högafflar och elräkningar omringar kontrollrummet!',
    },
    choices: [
      {
        label: {
          en: 'Declare Emergency Grid-Fee Holiday for Households (-14 Mdr SEK)',
          sv: 'Inför omedelbar "Nätavgiftsfri Vintermånad" (-14 Mdr kr)',
        },
        tooltip: {
          en: '-14 Mdr SEK → +20% Public Approval!',
          sv: '-14 Mdr kr → +20% Folkets Tålamod direkt!',
        },
        effect: (s) => ({
          bottleneckMdr: Math.max(0, Number((s.bottleneckMdr - 14).toFixed(2))),
          publicApproval: Math.min(100, s.publicApproval + 20),
          logHeadline: {
            outlet: 'SVT NYHETER',
            severity: 'good',
            text: {
              en: 'VAULT DOORS OPENED: Svenska kraftnät returns 14 billion SEK of hoarded bottleneck fees to cheer freezing citizens!',
              sv: 'VALVET ÖPPNAT: Svenska kraftnät delar ut 14 miljarder ur kassavalvet — jubel i stugorna!',
            },
          },
        }),
      },
      {
        label: {
          en: 'Bolt the Vault Shut & Claim "EU Rules Forbid Spending It!"',
          sv: 'Lås kassavalvet & skyll på att "EU-regler förbjuder utdelning!"',
        },
        tooltip: {
          en: 'Keep every krona, but -16% Public Approval!',
          sv: 'Behåll alla miljarderna, men -16% Folkets Tålamod!',
        },
        effect: (s) => ({
          publicApproval: Math.max(0, s.publicApproval - 16),
          logHeadline: {
            outlet: 'AFTONBLADET CHOCK',
            severity: 'crisis',
            text: {
              en: 'SCROOGE IN SUNDBYBERG: SVK refuses to touch 90-billion-SEK hoard while Malmö eats cold beans!',
              sv: 'JOAKIM VON ANKA I SUNDBYBERG: SVK vägrar röra 90-miljardershögen — folkstorm i hela landet!',
            },
          },
        }),
      },
    ],
  },

  reservoir_low_volvo240: {
    id: 'reservoir_low_volvo240',
    sender: {
      en: 'HYDROLOGICAL EMERGENCY · Suorva Dam, Luleälven (SE1)',
      sv: 'MAGASINSKRIS · Suorvadammen i Luleälven (SE1)',
    },
    title: {
      en: 'Reservoirs So Empty a Sunken 1986 Volvo 240 Appeared on the Lakebed!',
      sv: 'Magasinen så tomma att en sjunken Volvo 240 från 1986 tittade fram på botten!',
    },
    body: {
      en: 'Heavy hydro dispatch has drained Sweden\'s water reservoirs below 26% before spring snowmelt! If reservoirs drop under 12%, northern hydro turbines will cavitate and lose power!',
      sv: 'Hårt vattenkraftsuttag har tömt Sveriges magasin under 26% långt före vårfloden! Går magasinen under 12% tappar älvarna fallhöjd och effekt! (Volvon startade dock direkt med startkablar.)',
    },
    choices: [
      {
        label: {
          en: 'Buy Emergency Norwegian Mountain Water Swap From Statnett (-5.5 Mdr)',
          sv: 'Köp akut norskt fjällvatten-byte med Statnett (-5,5 Mdr kr)',
        },
        tooltip: {
          en: '-5.5 Mdr SEK → Restores +12% Hydro Reservoirs immediately!',
          sv: '-5,5 Mdr kr → Fyller/sparar in +12% i Vattenmagasinen direkt!',
        },
        effect: (s) => ({
          bottleneckMdr: Math.max(0, Number((s.bottleneckMdr - 5.5).toFixed(2))),
          hydroReservoirPct: Math.min(100, Number((s.hydroReservoirPct + 12).toFixed(1))),
          logHeadline: {
            outlet: 'DAGENS INDUSTRI',
            severity: 'good',
            text: {
              en: 'NORWEGIAN HYDRO RESCUE: Statnett shoulders peak load so Luleälven reservoirs recover +12% (1986 Volvo 240 towed ashore, still runs!).',
              sv: 'NORSK VATTENHJÄLP: Statnett avlastar älvarna (+12% magasin) — den upphittade Volvo 240:n från 1986 startade på första försöket!',
            },
          },
        }),
      },
      {
        label: {
          en: 'Order Mandatory Industrial Curtailment in SE1 & SE2 (-350 MW load)',
          sv: 'Tvinga basindustrin i Norrland att dra ner (-350 MW last, -8% Tålamod)',
        },
        tooltip: {
          en: 'Cuts SE1/SE2 demand by 350 MW so you can lower hydro throttle, -8% Public Approval',
          sv: 'Sänker industrilasten i SE1/SE2 med 350 MW så du kan spara vatten, -8% Tålamod',
        },
        effect: (s) => ({
          publicApproval: Math.max(0, s.publicApproval - 8),
          upgradeMods: {
            ...s.upgradeMods,
            demandDeltaByZone: {
              ...s.upgradeMods.demandDeltaByZone,
              SE1: s.upgradeMods.demandDeltaByZone.SE1 - 200,
              SE2: s.upgradeMods.demandDeltaByZone.SE2 - 150,
            },
          },
          logHeadline: {
            outlet: 'NORRAN',
            severity: 'warn',
            text: {
              en: 'EMPTY RIVERS IN NORTH: Northern factories forced to power down smelters to save remaining hydro water.',
              sv: 'SINANDE ÄLVAR: Norrländska industrier tvingas strypa driften för att rädda sista vattnet i dammarna!',
            },
          },
        }),
      },
    ],
  },

  karlshamn_oil_armada: {
    id: 'karlshamn_oil_armada',
    sender: {
      en: 'HARBOR BLOCKADE & CNN LIVE · Karlshamnsverket Pier (SE4)',
      sv: 'HAMNBLOCKAD & VÄRLDSPRESS · Oljehamnen i Karlshamn (SE4)',
    },
    title: {
      en: '700,000+ Liters of Heavy Oil Burned — CNN Calls Blekinge "Nordic Mordor"!',
      sv: 'Över 700 000 liter tjockolja eldad — CNN kallar Blekinge "Nordens Mordor"!',
    },
    body: {
      en: 'Karlshamnsverket\'s smokestack has belched so much bunker-oil soot this winter that 40 protesters in kayaks and three foreign TV crews are outside the oil pier asking about Sweden\'s "fossil-free superpower" brochure!',
      sv: 'Karlshamnsverket har eldat så mycket tjockolja i vinter att 40 aktivister i kajak och tre utländska TV-team står vid piren och viftar med broschyren om "fossilfria föregångslandet Sverige"!',
    },
    choices: [
      {
        label: {
          en: 'Rebrand Heavy Bunker Oil as "Vintage Bio-Dinosaur Smoothie" (-3.0 Mdr PR)',
          sv: 'Döp om tjockoljan till "Lagrad Ekologisk Dinosaurie-Smoothie" (-3,0 Mdr PR)',
        },
        tooltip: {
          en: '-3.0 Mdr SEK PR consultants, keep Karlshamnsverket running, +4% Approval',
          sv: '-3,0 Mdr kr till PR-byrå på Stureplan, verket kan köra vidare (+4% Tålamod)',
        },
        effect: (s) => ({
          bottleneckMdr: Math.max(0, Number((s.bottleneckMdr - 3.0).toFixed(2))),
          publicApproval: Math.min(100, s.publicApproval + 4),
          logHeadline: {
            outlet: 'RESUMÉ / PR-BRANSCHEN',
            severity: 'info',
            text: {
              en: 'GENIUS REBRAND: Stureplan PR agency renames heavy bunker oil "Pre-Historic Circular Carbon" — CNN nods approvingly!',
              sv: 'PR-KUPPEN I KARLSHAMN: Tjockoljan omdöpt till "Förhistorisk Cirkulär Kolväte-energi" — TV-teamen åker hem!',
            },
          },
        }),
      },
      {
        label: {
          en: 'Promise Green Shame & Shut Down Karlshamnsverket Right Now',
          sv: 'Skäms inför kamerorna och stäng av Karlshamnsverket direkt',
        },
        tooltip: {
          en: 'Turns Karlshamnsverket OFF (-660 MW in SE4!), +9% Public Approval',
          sv: 'Stänger av Karlshamnsverket direkt (tappar 660+ MW i SE4!), +9% Tålamod',
        },
        effect: (s) => ({
          karlshamnActive: false,
          publicApproval: Math.min(100, s.publicApproval + 9),
          logHeadline: {
            outlet: 'SVT BLEKINGE',
            severity: 'good',
            text: {
              en: 'BLUE SKY OVER KARLSHAMN: SVK shuts down oil boilers on live CNN — watch SE4 balance closely!',
              sv: 'BLÅ HIMMEL ÖVER BLEKINGE: SVK släckte oljepannorna i direktsändning — håll koll på SE4-balansen!',
            },
          },
        }),
      },
    ],
  },

  price_divide_tractor_blockade: {
    id: 'price_divide_tractor_blockade',
    sender: {
      en: 'SOUTHERN REVOLT · E6 Highway at Hallandsåsen (SE4)',
      sv: 'SKÅNSKA ELUPPRORET · E6:an vid Hallandsåsen (SE4)',
    },
    title: {
      en: '400 Skåne Tractors Blockade E6 Over Absurd SE1 vs SE4 Price Gap!',
      sv: '400 skånska traktorer spärrar E6:an i protest mot extrema prisklyftan!',
    },
    body: {
      en: 'Spot prices in SE4 are currently over 420 öre/kWh higher than in SE1! Southern farmers and bakeries demand immediate domestic countertrading or threaten to saw down the bidding-zone sign at the Småland border!',
      sv: 'Elpriset i SE4 är över 420 öre/kWh dyrare än i Luleå! Skånska bönder och bagerier kräver omedelbar inhemsk mothandel eller hotar att såga ner elområdesskylten vid Smålandsgränsen!',
    },
    choices: [
      {
        label: {
          en: 'Fund Emergency SE4 Countertrade & Bakery Rebate (-6.0 Mdr SEK)',
          sv: 'Sätt in akut SE4-mothandel & bageristöd (-6,0 Mdr kr)',
        },
        tooltip: {
          en: '-6.0 Mdr SEK → +12% Public Approval & +300 MW local biogas/CHP relief in SE4!',
          sv: '-6,0 Mdr kr → +12% Folkets Tålamod & -300 MW avlastad nätlast i SE4!',
        },
        effect: (s) => ({
          bottleneckMdr: Math.max(0, Number((s.bottleneckMdr - 6.0).toFixed(2))),
          publicApproval: Math.min(100, s.publicApproval + 12),
          upgradeMods: {
            ...s.upgradeMods,
            demandDeltaByZone: {
              ...s.upgradeMods.demandDeltaByZone,
              SE4: s.upgradeMods.demandDeltaByZone.SE4 - 300,
            },
          },
          logHeadline: {
            outlet: 'SKÅNSKA DAGBLADET',
            severity: 'good',
            text: {
              en: 'TRACTOR CONVOY CLEARS E6: SVK dispatches 6 billion SEK southern relief package to calm SE4 fury!',
              sv: 'TRAKTORERNA RULLAR HEM: SVK skickar 6 miljarder i akut skånskt el- och bageristöd!',
            },
          },
        }),
      },
      {
        label: {
          en: 'Tell Skåne "Bidding Zones Are Sacred Market Signals!"',
          sv: 'Svara kallt att "Prisskillnader är en viktig marknadssignal!"',
        },
        tooltip: {
          en: 'Free & pleases EU economists (-6% EU Fury), but -15% Public Approval!',
          sv: 'Gratis & glädjer EU-ekonomer (-6% EU-vrede), men -15% Folkets Tålamod!',
        },
        effect: (s) => ({
          euFury: Math.max(0, s.euFury - 6),
          publicApproval: Math.max(0, s.publicApproval - 15),
          logHeadline: {
            outlet: 'KVÄLLSPOSTEN',
            severity: 'crisis',
            text: {
              en: 'TONE-DEAF IN SUNDBYBERG: SVK lectures freezing Malmö families on "optimal marginal price signals" (-15% Approval)!',
              sv: 'IS-KALLT SVAR FRÅN SUNDBYBERG: SVK föreläser om "effektiva prissignaler" medan skåningarna fryser (-15% Tålamod)!',
            },
          },
        }),
      },
    ],
  },

  acer_arlanda_raid_warning: {
    id: 'acer_arlanda_raid_warning',
    sender: {
      en: 'RED ALERT · EU ACER Compliance Squad Landing at Arlanda!',
      sv: 'RÖTT LARM · EU:s Marknadsinspektörer Landade Precis på Arlanda!',
    },
    title: {
      en: 'EU Fury Over 72%! ACER Auditors Are in a Taxi Heading to Sundbyberg!',
      sv: 'EU-vreden över 72%! ACER-inspektörerna sitter i en taxi mot Sundbyberg!',
    },
    body: {
      en: 'Brussels has had enough of your export-cable shenanigans! If EU Fury reaches 100%, the European Commission takes over Svenska kraftnät! Quick — they are stuck in Essingeleden traffic for 10 minutes!',
      sv: 'Bryssel har fått nog av ert smygstrypande på utlandskablarna! Vid 100% EU-vrede tvångsförvaltas SVK! Snabbt — deras taxi sitter fast på Essingeleden i tio minuter!',
    },
    choices: [
      {
        label: {
          en: 'Re-Open Export Cables, Join PICASSO & Pay Settlement (-6.5 Mdr)',
          sv: 'Öppna kablarna, slå på PICASSO & betala förlikning (-6,5 Mdr kr)',
        },
        tooltip: {
          en: '-6.5 Mdr SEK, un-throttles German cable, enables PICASSO & drops EU Fury by -32%!',
          sv: '-6,5 Mdr kr, öppnar kontinentalkablarna, aktiverar PICASSO och sänker EU-vreden med -32%!',
        },
        effect: (s) => ({
          bottleneckMdr: Math.max(0, Number((s.bottleneckMdr - 6.5).toFixed(2))),
          germanCableThrottle: false,
          nordicPicassoPool: true,
          euFury: Math.max(0, s.euFury - 32),
          logHeadline: {
            outlet: 'EUROPAPORTALEN',
            severity: 'good',
            text: {
              en: 'LAST-MINUTE TRUCE ON ESSINGELEDEN: SVK re-opens export cables and settles with Brussels (-32% EU Fury).',
              sv: 'FRED PÅ ESSINGELEDEN: SVK öppnade utlandskablarna fem minuter innan EU-revisorerna klev in i lobbyn!',
            },
          },
        }),
      },
      {
        label: {
          en: 'Hide the Cable-Maintenance Logs in the Sundbyberg Sauna! (50/50 Gamble)',
          sv: 'Göm kabelprotokollen under aggregatet i kontorsbastun! (50/50 Chansning)',
        },
        tooltip: {
          en: 'Free! 50% chance inspectors find nothing (-22% EU Fury), 50% chance smoke alarm goes off (+16% EU Fury)!',
          sv: 'Gratis! 50% chans att de inte hittar ett spår (-22% EU-vrede), 50% chans att brandlarmet går (+16% EU-vrede)!',
        },
        effect: (s) => {
          const gotAway = Math.random() < 0.5;
          return {
            euFury: clamp(s.euFury + (gotAway ? -22 : 16), 0, 100),
            logHeadline: gotAway
              ? {
                  outlet: 'DAGENS JURIDIK',
                  severity: 'good',
                  text: {
                    en: 'CLEAN DESK IN SUNDBYBERG: ACER inspectors find zero evidence after "mysterious sauna steam incident" (-22% EU Fury)!',
                    sv: 'INGA BEVIS FUNNA: EU-inspektörerna kammade noll i Sundbyberg (-22% EU-vrede)!',
                  },
                }
              : {
                  outlet: 'EXPRESSEN',
                  severity: 'crisis',
                  text: {
                    en: 'CAUGHT RED-HANDED: Sprinklers drench SVK sauna full of singed German-cable maintenance binders (+16% EU Fury)!',
                    sv: 'TAGNA PÅ BAR GÄRNING: Brandlarmet avslöjade svedda Tysklandskabel-pärmar i SVK:s bastu (+16% EU-vrede)!',
                  },
                },
          };
        },
      },
    ],
  },

  minuspris_bastu_bonanza: {
    id: 'minuspris_bastu_bonanza',
    sender: {
      en: 'OVER-FREQUENCY ALERT · Nord Pool Negative Spot Prices (>50.28 Hz)',
      sv: 'ÖVERFREKVENSLARM · Minuspriser på Nord Pool (>50,28 Hz)',
    },
    title: {
      en: 'Grid Over 50.28 Hz! Should We Pay Citizens to Turn On Every Waffle Iron?',
      sv: 'Nätet över 50,28 Hz! Ska vi betala folket för att slå på alla våffeljärn?',
    },
    body: {
      en: 'Too much wind and solar power is pushing grid frequency dangerously high! Wind producers are paying consumers to take electricity, while FCR-D Down (-528 MW) is working overtime!',
      sv: 'Vind- och solöverskottet trycker upp frekvensen mot farliga nivåer! FCR-D Ned (-528 MW) går på högvarv för att rädda transformatorerna!',
    },
    choices: [
      {
        label: {
          en: 'Broadcast "National Waffle & Sauna Hour!" (+6% Approval, absorbs surplus)',
          sv: 'Utlys "Nationella Våffel- & Bastutimmen!" (+6% Tålamod, dämpar överskott)',
        },
        tooltip: {
          en: 'Auto-feathers 25% wind turbines & cheers timpris customers (+6% Approval)!',
          sv: 'Spiller automatiskt 25% vindkraft & glädjer timpriskunderna (+6% Tålamod)!',
        },
        effect: (s) => ({
          windCurtailmentPct: Math.max(s.windCurtailmentPct, 25),
          publicApproval: Math.min(100, s.publicApproval + 6),
          logHeadline: {
            outlet: 'SVT MORGONSTUDION',
            severity: 'good',
            text: {
              en: 'WAFFLE SOLIDARITY: Swedes bake 9 million waffles at minus-price to help Sundbyberg pull frequency back to 50.00 Hz!',
              sv: 'VÅFFEL-SOLIDARITET: Svenskarna gräddar 9 miljoner våfflor på minuspris för att hjälpa SVK sänka frekvensen!',
            },
          },
        }),
      },
      {
        label: {
          en: 'Dump Surplus Megawatts Free to Statnett & Fingrid (+12% TSO Goodwill)',
          sv: 'Skänk överskottselen gratis till Norge & Finland (+12% TSO-Goodwill)',
        },
        tooltip: {
          en: 'Sets NO & FI countertrade to -350 MW export relief & +12% TSO Goodwill!',
          sv: 'Skickar -350 MW överskott till både Statnett & Fingrid (+12% TSO-Goodwill)!',
        },
        effect: (s) => ({
          tsoGoodwill: Math.min(100, s.tsoGoodwill + 12),
          neighbors: {
            ...s.neighbors,
            NO_STATNETT: { ...s.neighbors.NO_STATNETT, countertradeMW: -350 },
            FI_FINGRID: { ...s.neighbors.FI_FINGRID, countertradeMW: -350 },
          },
          logHeadline: {
            outlet: 'NORD POOL WIRE',
            severity: 'info',
            text: {
              en: 'FREE SWEDISH WIND: Oslo and Helsinki thank Sundbyberg for bargain storm megawatts!',
              sv: 'GRATIS STORM-EL: Oslo och Helsingfors tackar Sundbyberg för billig svensk vindkraft!',
            },
          },
        }),
      },
    ],
  },
};

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

export const NATIONAL_EVENTS: Record<NationalEventId, NationalEventDef> = {
  fredagsmys_tacos: {
    id: 'fredagsmys_tacos',
    emoji: '🌮',
    category: 'culture_tv',
    title: {
      en: 'Friday 17:45 — Nationwide Taco-Frying & EV Plug-In!',
      sv: 'Fredagsmys kl. 17:45 — Synkron Tacos-stekning & Elbilsladdning!',
    },
    tagline: {
      en: '2.1 million induction stoves browning minced beef while commuters plug in EVs (+1,450 MW).',
      sv: '2,1 miljoner stekpannor fräser tacofärs samtidigt som alla kopplar in elbilen vid uppfarten (+1 450 MW).',
    },
    zonalDemandAddMW: { SE1: 80, SE2: 140, SE3: 880, SE4: 350 },
  },
  freezing_rain_icing: {
    id: 'freezing_rain_icing',
    emoji: '🧊',
    category: 'extreme_weather',
    title: {
      en: 'Freezing Rain & Turbine Blade Icing ("Snökanonen")',
      sv: 'Underkylt Regn & Nedisade Vindkraftsblad!',
    },
    tagline: {
      en: 'Ice coats rotor blades (-42% wind output) & wet snow weighs down Cut-2 lines (-15% limit)!',
      sv: 'Is tynger ner rotorbladen (-42% vindkraft) och blötsnö stryper Snitt 2 med -15%!',
    },
    zonalDemandAddMW: { SE1: 90, SE2: 160, SE3: 320, SE4: 180 },
    windOverrideMult: 0.58,
    snitt2DerateMult: 0.85,
  },
  lucia_saffron_buns: {
    id: 'lucia_saffron_buns',
    emoji: '🕯️',
    category: 'christmas',
    title: {
      en: 'Dec 13, 07:00 — Lucia Dawn & 3 Million Saffron-Bun Ovens!',
      sv: '13 Dec kl. 07:00 — Luciamorgon & Lussebulls-ugnarna!',
    },
    tagline: {
      en: 'Pitch-black morning: every oven, glögg kettle & electric candle arch turns on at once (+1,400 MW).',
      sv: 'Becksvart morgon: 3 miljoner lussebullsugnar, glögggrytor och elljusstakar tänds samtidigt (+1 400 MW).',
    },
    zonalDemandAddMW: { SE1: 110, SE2: 170, SE3: 780, SE4: 340 },
  },
  kalle_anka_lull: {
    id: 'kalle_anka_lull',
    emoji: '📺',
    category: 'christmas',
    title: {
      en: 'Dec 24, 15:00 — Kalle Anka TV Hush (Calm Before the Ham!)',
      sv: 'Julafton kl. 15:00 — Kalle Anka-stiltjen (Lugnet före julbordet!)',
    },
    tagline: {
      en: 'Entire nation sits still on the sofa watching Ferdinand (-750 MW dip — brace for 16:00!).',
      sv: 'Hela Sverige sitter blickstilla i soffan till Ferdinand (-750 MW — men gör redo reserverna inför kl 16:00!).',
    },
    zonalDemandAddMW: { SE1: -60, SE2: -90, SE3: -420, SE4: -180 },
  },
  christmas_ham_surge: {
    id: 'christmas_ham_surge',
    emoji: '🍖',
    category: 'christmas',
    title: {
      en: 'Dec 24, 16:00 — POST-KALLE ANKA CHRISTMAS FEAST SURGE!',
      sv: 'Julafton kl. 16:00 — JULBORDSSMÄLLEN DIREKT EFTER KALLE ANKA!',
    },
    tagline: {
      en: 'Kalle Anka ends! 4 million ovens (Jansson & ham), saunas & coffee makers slam ON (+2,550 MW)!',
      sv: 'Kalle Anka är slut! 4 miljoner ugnar (Jansson & julskinka), bastur och kaffebryggare slås på exakt samtidigt (+2 550 MW)!',
    },
    zonalDemandAddMW: { SE1: 180, SE2: 290, SE3: 1460, SE4: 620 },
  },
  boxing_day_hurricane: {
    id: 'boxing_day_hurricane',
    emoji: '🌪️',
    category: 'extreme_weather',
    title: {
      en: 'Dec 26 — Boxing Day Hurricane ("Annandagsstormen")!',
      sv: '26 Dec — Annandagsstormen (Orkanvindar & Fallna Träd)!',
    },
    tagline: {
      en: 'Wind output surges +35% while rural tree-falls cut load (-850 MW) → Watch >50.40 Hz OVER-FREQUENCY!',
      sv: 'Vindkraften maxar (+35%) samtidigt som träd fäller lokalnät (-850 MW last) → SE UPP FÖR ÖVERFREKVENS (>50,40 Hz)!',
    },
    zonalDemandAddMW: { SE1: -80, SE2: -220, SE3: -350, SE4: -200 },
    windOverrideMult: 1.38,
  },
  new_year_hot_tubs: {
    id: 'new_year_hot_tubs',
    emoji: '🎆',
    category: 'christmas',
    title: {
      en: 'Dec 31 — New Year\'s Eve Lobster Gratins & Outdoor Hot Tubs!',
      sv: 'Nyårsafton — Hummergratänger, Terrassvärmare & Spabad!',
    },
    tagline: {
      en: '140,000 outdoor jacuzzis bubbling at 40°C in freezing weather right before midnight (+1,550 MW).',
      sv: '140 000 utomhus-spabad bubblar i 40°C mitt i smällkalla nyårsnatten (+1 550 MW).',
    },
    zonalDemandAddMW: { SE1: 100, SE2: 180, SE3: 890, SE4: 380 },
  },
  nikkaluokta_arctic_freeze: {
    id: 'nikkaluokta_arctic_freeze',
    emoji: '🥶',
    category: 'extreme_weather',
    title: {
      en: 'Arctic Record Freeze (-41.6°C in Nikkaluokta — Elpatron-Chock!)',
      sv: 'Arktisk Köldchock (-41,6°C i Nikkaluokta — Elpatronerna slår till!)',
    },
    tagline: {
      en: 'Heat pumps max out and resistive backup coils (elpatroner) click on across all four zones (+2,450 MW)!',
      sv: 'Luftvärmepumparna storknar och alla elpatroner i landet kopplar in samtidigt (+2 450 MW)!',
    },
    zonalDemandAddMW: { SE1: 280, SE2: 420, SE3: 1180, SE4: 570 },
  },
  soccer_halftime_kettle: {
    id: 'soccer_halftime_kettle',
    emoji: '⚽',
    category: 'culture_tv',
    title: {
      en: 'WORLD CUP QUALIFIER: Sweden–Denmark Halftime Kettle & Flush Pickup!',
      sv: 'VM-KVALRYSARE: Sverige–Danmark Halvtidspaus (Vattenkokar- & Spolchock)!',
    },
    tagline: {
      en: 'Halftime whistle! 2.5M simultaneous toilet flushes (water-works pumps!), kettles & microwaves (+2,050 MW)!',
      sv: 'Halvtidsvisslan går! 2,5 miljoner synkrona toalettspolningar (vattenverken maxar!), vattenkokare och mikrovågsugnar (+2 050 MW)!',
    },
    zonalDemandAddMW: { SE1: 110, SE2: 180, SE3: 1180, SE4: 580 },
  },
  sportlov_ev_migration: {
    id: 'sportlov_ev_migration',
    emoji: '🎿',
    category: 'sportlov',
    title: {
      en: 'Week 8–9 SPORTLOV — 280,000 Roof-Box EVs Migrate to Åre & Sälen!',
      sv: 'SPORTLOVET (v. 8–9) — Elbilskaravanen, Pjäxtorkar & Fjällbastur!',
    },
    tagline: {
      en: 'Stockholm empties northward! Massive fast-charging, mountain saunas & snow cannons surge in SE2 (+1,450 MW in SE2)!',
      sv: 'Stockholm flyttar till fjällen! Snabbladdare längs E45, 95 000 pjäxtorkar och fjällbastur pressar upp lasten i SE2 (+1 450 MW i SE2)!',
    },
    zonalDemandAddMW: { SE1: 240, SE2: 1450, SE3: -180, SE4: 120 },
  },
  melodifestivalen_final: {
    id: 'melodifestivalen_final',
    emoji: '🎤',
    category: 'culture_tv',
    title: {
      en: 'Saturday 20:00 — MELODIFESTIVALEN FINAL (Carola Wind-Machine Peak!)',
      sv: 'Lördag kl. 20:00 — MELODIFESTIVALENS FINAL (Carola-fläktar & Popcorn)!',
    },
    tagline: {
      en: 'Strawberry Arena lasers, key-change wind tunnels & 3.9M living-room popcorn bowls (+1,650 MW)!',
      sv: 'Pyroteknik, gigantiska Carola-fläktar i Solna och 3,9 miljoner skålar mikropopcorn (+1 650 MW)!',
    },
    zonalDemandAddMW: { SE1: 90, SE2: 150, SE3: 1020, SE4: 390 },
  },
  vasaloppet_blueberry: {
    id: 'vasaloppet_blueberry',
    emoji: '🏃',
    category: 'sportlov',
    title: {
      en: 'Sunday 07:30 — VASALOPPET Dawn (15,800 Waxing Irons & Blueberry Soup!)',
      sv: 'Söndag kl. 07:30 — VASALOPPSMORGON (Vallajärn & Blåbärssoppa)!',
    },
    tagline: {
      en: 'Sälen–Mora waxing irons (1,200 W each) + 3 million breakfast stoves boiling blueberry soup (+1,150 MW).',
      sv: '15 800 vallajärn i Dalarna och tre miljoner kastruller kokande blåbärssoppa framför TV:n (+1 150 MW).',
    },
    zonalDemandAddMW: { SE1: 90, SE2: 410, SE3: 480, SE4: 170 },
  },
  spring_solar_shock: {
    id: 'spring_solar_shock',
    emoji: '☀️',
    category: 'extreme_weather',
    title: {
      en: 'Crisp Spring-Winter Noon — Uncontrolled Villa Solar Dump!',
      sv: 'Vårvinter-Solchock kl. 12:15 — 250 000 Soltak Vräker Ut El!',
    },
    tagline: {
      en: 'Snow reflection + bright sun blasts +2,100 MW rooftop solar into SE3/SE4 — watch over-frequency & minus prices!',
      sv: 'Snöreflektion och klarblå himmel trycker in +2 100 MW villasol i SE3/SE4 — minuspriser och stigande frekvens!',
    },
    zonalDemandAddMW: { SE1: 0, SE2: 0, SE3: -150, SE4: -100 },
    solarBonusMW: { SE1: 60, SE2: 140, SE3: 1150, SE4: 750 },
  },
};

// Ordered Winter Campaign Schedule (Ticks 0 .. 205) so holidays & national events hit in authentic seasonal order!
export const CAMPAIGN_EVENT_TIMELINE: ScheduledNationalEvent[] = [
  { startTick: 10, durationTicks: 6, eventId: 'fredagsmys_tacos' },
  { startTick: 32, durationTicks: 7, eventId: 'soccer_halftime_kettle' },
  { startTick: 52, durationTicks: 8, eventId: 'freezing_rain_icing' },
  { startTick: 82, durationTicks: 6, eventId: 'lucia_saffron_buns' },
  { startTick: 92, durationTicks: 4, eventId: 'kalle_anka_lull' },
  { startTick: 96, durationTicks: 8, eventId: 'christmas_ham_surge' },
  { startTick: 106, durationTicks: 7, eventId: 'boxing_day_hurricane' },
  { startTick: 115, durationTicks: 5, eventId: 'new_year_hot_tubs' },
  { startTick: 134, durationTicks: 9, eventId: 'nikkaluokta_arctic_freeze' },
  { startTick: 156, durationTicks: 9, eventId: 'sportlov_ev_migration' },
  { startTick: 176, durationTicks: 7, eventId: 'melodifestivalen_final' },
  { startTick: 188, durationTicks: 6, eventId: 'vasaloppet_blueberry' },
  { startTick: 197, durationTicks: 6, eventId: 'spring_solar_shock' },
];

export const AMBIENT_FUNNY_HEADLINES: Array<{
  outlet: string;
  severity: 'info' | 'warn' | 'crisis' | 'good';
  text: { en: string; sv: string };
}> = [
  {
    outlet: 'ELLEVIO / E.ON / VATTENFALL',
    severity: 'info',
    text: {
      en: 'TARIFF CONFUSION: Ellevio scraps villa peak-load fee while neighbor grid company introduces a 4D integral formula based on lunar phases.',
      sv: 'FAKTUAKAOSET: Ellevio slopar effektavgiften för villor samtidigt som grannbolaget inför en 4D-integral baserad på månfasen.',
    },
  },
  {
    outlet: 'CHECKWATT-FORUMET',
    severity: 'info',
    text: {
      en: 'GARAGE BATTERY UPDATE: Nacka dad checks January FCR-D payout — earned 38.50 SEK ("Almost covers half a Biltema hotdog combo!").',
      sv: 'BATTERIDRÖMMEN SPRACK: Pappa i Nacka kollade månadens FCR-D-ersättning — 38,50 kr ("Räcker till sju Biltemakorvar!").',
    },
  },
  {
    outlet: 'MEME-ARKIVET',
    severity: 'info',
    text: {
      en: 'VIRAL THROWBACK: Photo of politician posing with a vacuum cleaner in a snowy meadow resurfaces as spot prices tick upward.',
      sv: 'VIRALA KLASSIKERN: Bilden med dammsugaren i snön sprids igen på X precis när kvällens elpristopp slår till.',
    },
  },
  {
    outlet: 'FÖRSÄKRINGSKASSAN',
    severity: 'info',
    text: {
      en: 'ELSTÖD TRIVIA: Household received 14 SEK electricity subsidy after 11 months of processing — Minister insists "It\'s hardly coffee money!"',
      sv: 'ELSTÖDS-REKORDET: Hushåll fick 14 kronor utbetalt efter elva månaders handläggning — "Det är inte direkt kaffepengar!"',
    },
  },
  {
    outlet: 'HELSINGBORGS DAGBLAD',
    severity: 'warn',
    text: {
      en: 'MATH CHECK: Currently cheaper for a Malmö family of four to fly to Luleå and use a hotel hairdryer than to run their tumble dryer at home.',
      sv: 'UTRÄKNINGEN: Just nu billigare för en barnfamilj i Malmö att flyga till Luleå och tvätta än att starta torktumlaren i källaren.',
    },
  },
  {
    outlet: 'DN EKONOMI',
    severity: 'info',
    text: {
      en: 'VAULT UPDATE: SVK\'s bottleneck pile approaches 97 billion SEK — economists ask if Sundbyberg is building a Scrooge McDuck diving board.',
      sv: 'MILJARDBERGET VÄXER: SVK:s flaskhalsintäkter närmar sig 97 miljarder — "Har generaldirektören byggt en Joakim von Anka-bassäng?"',
    },
  },
  {
    outlet: 'SYDVÄSTLÄNKEN-NYTT',
    severity: 'info',
    text: {
      en: 'HISTORIC MILESTONE: Sydvästlänken went 72 consecutive hours without needing a 571st cable joint excavated or a French software reboot!',
      sv: 'HISTORISKT REKORD: Sydvästlänken har nu gått i 72 timmar i sträck utan att en enda av de 570 kabelskarvarna brunnit upp!',
    },
  },
  {
    outlet: 'ENERGIMYNDIGHETEN TIPSAR',
    severity: 'info',
    text: {
      en: 'WINTER SAVINGS GUIDE: "Put on merino wool long-johns, shower in 85 seconds, and cuddle a neighbor if frequency drops below 49.90 Hz."',
      sv: 'SPARTIPSET: "Dra på dubbla ullunderställ, duscha på 85 sekunder och krama en granne om frekvensen går under 49,90 Hz."',
    },
  },
  {
    outlet: 'NORRBOTTENS-KURIREN',
    severity: 'good',
    text: {
      en: 'SE1 LIFESTYLE: Kiruna retiree leaves electric sauna, waffle iron, and heated driveway running 24/7 "out of solidarity with grid frequency".',
      sv: 'LIVET I SE1: Pensionär i Kiruna kör bastun, våffeljärnet och eluppvärmda uppfarten dygnet runt "för att hjälpa SVK med överfrekvensen".',
    },
  },
  {
    outlet: 'SOLCELLSKOLLEN',
    severity: 'warn',
    text: {
      en: '2027 RULE SHOCK: Solar owner wraps roof in black plastic tarp on sunny windy Sunday so he won\'t be billed for exporting clean energy.',
      sv: '2027-REGLERNA: Solcellsägare täckte villataket med svart presenning i solskenet för att slippa betala inmatningsavgift vid minuspris.',
    },
  },
  {
    outlet: 'VG NORGE',
    severity: 'info',
    text: {
      en: 'OSLO TABLOID FURY: Norwegian voters blame "Svenskepriser" and Cut-2 bottlenecks because Oslo spot price rose by 4 øre!',
      sv: 'NORSK TABLOIDILSKA: Norska väljare rasar mot "svenskepriser" efter att elpriset i Oslo steg med fyra norska öre!',
    },
  },
  {
    outlet: 'SVT AGENDA',
    severity: 'info',
    text: {
      en: 'PARTY LEADER DEBATE: 45 minutes spent arguing whether tonight\'s spot price is "Putin Prices" or "The Red-Green Mess" — 0 megawatts generated.',
      sv: 'PARTILEDARDEBATTEN: 45 minuters gräl om huruvida elpriset beror på "Putinpriser" eller "Rödgröna röran" — gav exakt 0,0 MW i nätet.',
    },
  },
];
