import {
  ChapterDef,
  ConnectionApplicant,
  CorridorId,
  CorridorState,
  CrisisDilemma,
  GridProject,
  NeighborTSOId,
  NeighborTSOState,
  ReactorId,
  ReactorState,
  ReserveState,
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
      en: 'Gale-force winds! Wind turbines spin at 94% and Denmark dumps surplus wind across Öresund.',
      sv: 'Orkanbyar! Vindkraften vräker ut el till minuspris och Danmark trycker in vindöverskott över Öresund.',
    },
    tempC: { SE1: 2, SE2: 5, SE3: 9, SE4: 11 },
    windFactor: { SE1: 0.88, SE2: 0.94, SE3: 0.90, SE4: 0.95 },
    demandMultiplier: 0.96,
    euPriceOre: 18,
    continentalPullFactor: 0.15,
    nordicBalanceBiasMW: { NO: 350, FI: -200, DK: 550 },
  },
  polar_cold: {
    id: 'polar_cold',
    name: { en: 'Siberian Cold Front', sv: 'Sibirisk Köldknäpp' },
    description: {
      en: 'Heat pumps across Mälardalen, Finland, and Skåne scream for mercy. Demand jumps sharply.',
      sv: 'Värmepumparna i hela Norden jobbar på maxvarv. Förbrukningen och exporten österut rusar.',
    },
    tempC: { SE1: -19, SE2: -14, SE3: -9, SE4: -5 },
    windFactor: { SE1: 0.36, SE2: 0.34, SE3: 0.30, SE4: 0.32 },
    demandMultiplier: 1.18,
    euPriceOre: 310,
    continentalPullFactor: 0.78,
    nordicBalanceBiasMW: { NO: 150, FI: -850, DK: -250 },
  },
  christmas_peak: {
    id: 'christmas_peak',
    name: { en: 'Christmas Ham & Sauna Peak', sv: 'Julskinke- & Bastutoppen' },
    description: {
      en: '3.8 million ovens, saunas, and EV chargers turn on at 15:00 sharp during Donald Duck.',
      sv: '3,8 miljoner ugnar, bastuaggregat och elbilsladdare slås på exakt kl 15:00 till Kalle Anka.',
    },
    tempC: { SE1: -22, SE2: -15, SE3: -8, SE4: -4 },
    windFactor: { SE1: 0.28, SE2: 0.26, SE3: 0.24, SE4: 0.26 },
    demandMultiplier: 1.25,
    euPriceOre: 380,
    continentalPullFactor: 0.82,
    nordicBalanceBiasMW: { NO: 100, FI: -950, DK: -300 },
  },
  dunkelflaute: {
    id: 'dunkelflaute',
    name: { en: 'DUNKELFLAUTE (0.3 m/s & Pitch Dark)', sv: 'DUNKELFLAUTE (Vindstilla & Smällkallt)' },
    description: {
      en: 'Zero wind from Kiruna to Munich. Baltic, Polish & German HVDC cables pull 100% southward from SE4!',
      sv: '0,3 m/s vind från Kiruna till München. Tysklands-, Polens- & Litauenkablarna suger SE4 helt torrt!',
    },
    tempC: { SE1: -28, SE2: -21, SE3: -14, SE4: -10 },
    windFactor: { SE1: 0.08, SE2: 0.07, SE3: 0.06, SE4: 0.07 },
    demandMultiplier: 1.30,
    euPriceOre: 920,
    continentalPullFactor: 1.0,
    nordicBalanceBiasMW: { NO: 200, FI: -900, DK: -550 },
  },
  continental_crisis: {
    id: 'continental_crisis',
    name: { en: 'European Energy Crunch', sv: 'Kontinental Effektkris' },
    description: {
      en: 'Cold high-pressure ridge lingers while Brussels audits every megawatt on the Baltic interconnectors.',
      sv: 'Kallfronten biter sig fast samtidigt som Bryssel övervakar varje megawatt på utlandskablarna.',
    },
    tempC: { SE1: -23, SE2: -17, SE3: -11, SE4: -7 },
    windFactor: { SE1: 0.19, SE2: 0.18, SE3: 0.16, SE4: 0.17 },
    demandMultiplier: 1.24,
    euPriceOre: 740,
    continentalPullFactor: 0.95,
    nordicBalanceBiasMW: { NO: 180, FI: -750, DK: -400 },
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
];

export const INITIAL_PROJECTS: GridProject[] = [
  {
    id: 'nordsyd-paketet',
    title: {
      en: 'NordSyd-paketet (400 kV Trunk Upgrade)',
      sv: 'NordSyd-paketet (Förstärk 1952-stamnätet)',
    },
    category: 'grid',
    costMdr: 18,
    durationTicks: 18,
    progressTicks: 0,
    status: 'available',
    description: {
      en: '+1,600 MW transfer capacity on Cut 2 (SE2→SE3) and +900 MW on Cut 4 (SE3→SE4). Lowers southern prices!',
      sv: '+1 600 MW kapacitet i Snitt 2 (SE2→SE3) och +900 MW i Snitt 4 (SE3→SE4). Pressar ner elpriset i söder!',
    },
    irony: {
      en: 'WARNING: Fixing bottlenecks shrinks price gaps — meaning your Bottleneck Revenue cash cow drops!',
      sv: 'OBS: Mindre flaskhalsar = lägre prisskillnad = dina sköna flaskhalsmiljarder krymper!',
    },
  },
  {
    id: 'bess-svangmassa',
    title: {
      en: 'Prequalified FFR & FCR Battery Park (BESS 600 MW)',
      sv: 'Förkvalificerad Stödtjänst-Batteripark (BESS 600 MW)',
    },
    category: 'flex',
    costMdr: 12,
    durationTicks: 11,
    progressTicks: 0,
    status: 'available',
    description: {
      en: 'Adds ±600 MW ultra-fast FFR/BESS frequency containment alongside FCR-N and FCR-D!',
      sv: 'Ger ±600 MW blixtsnabb batterireserv (FFR/BESS) som stöttar FCR-N och FCR-D automatiskt!',
    },
    irony: {
      en: 'Battery aggregator bros on Östermalm immediately cancel their Porsche Taycan orders.',
      sv: 'Stödtjänst-entreprenörerna på Östermalm tvingas avbeställa årets Porsche Taycan.',
    },
  },
  {
    id: 'baltic-offshore-wind',
    title: {
      en: 'Baltic Sea Offshore Wind (1,800 MW in SE4)',
      sv: 'Havsbaserad Vindkraft i Östersjön (1 800 MW SE4)',
    },
    category: 'wind',
    costMdr: 16,
    durationTicks: 15,
    progressTicks: 0,
    status: 'available',
    description: {
      en: 'Massive offshore wind park off Skåne/Blekinge (+1,800 MW wind capacity in SE4).',
      sv: 'Gigantisk vindpark utanför Skåne/Blekinge (+1 800 MW vindkraft rakt in i SE4).',
    },
    irony: {
      en: '50% chance Försvarsmakten vetoes it on completion day because turbines block submarine radar!',
      sv: '50% risk att Försvarsmakten stämplar AVSLAG sista dagen p.g.a. störd ubåtsradar mot Kaliningrad!',
    },
  },
  {
    id: 'radar-bribe-package',
    title: {
      en: 'Military Radar Co-Existence Package',
      sv: 'Försvarsmaktens Radar-Kompensation',
    },
    category: 'wind',
    costMdr: 7,
    durationTicks: 8,
    progressTicks: 0,
    status: 'available',
    description: {
      en: 'Buys shiny new sea-floor sensors for the Navy so Offshore Wind cannot be vetoed (or unlocks vetoed parks!).',
      sv: 'Köper nya radarsensorer åt Marinen så att havsbaserad vindkraft garanterat släpps igenom!',
    },
    irony: {
      en: 'Classified under total defense secrecy until year 2094.',
      sv: 'Hemligstämplat enligt offentlighets- och sekretesslagen till år 2094.',
    },
  },
  {
    id: 'smr-press-conference',
    title: {
      en: 'SMR Coastal Ribbon-Cutting & Credit Guarantee',
      sv: 'SMR-Spadtag & Statlig Kreditgaranti',
    },
    category: 'nuclear',
    costMdr: 14,
    durationTicks: 10,
    progressTicks: 0,
    status: 'available',
    description: {
      en: '+18% Public Approval immediately when completed, plus a cute 300 MW prototype SMR in SE4!',
      sv: 'Ger +18% Folkets Tålamod via glättig presskonferens på Västkusten + 300 MW prototyp-SMR i SE4!',
    },
    irony: {
      en: 'Politicians promised 10 reactors by Tuesday; engineers deliver one 300 MW kettle and a PowerPoint.',
      sv: 'Politikerna lovade 10 reaktorer före lunch; ingenjörerna levererar en söt 300 MW-vattenkokare och en PowerPoint.',
    },
  },
  {
    id: 'oskarshamn-valve-upgrade',
    title: {
      en: 'Replace the 1985 Turbine Valves (All Reactors)',
      sv: 'Byt 1985 års Turbinventiler & Manetfilter',
    },
    category: 'nuclear',
    costMdr: 9,
    durationTicks: 10,
    progressTicks: 0,
    status: 'available',
    description: {
      en: 'Prevents random unplanned winter nuclear outages and boosts total nuclear output by +450 MW.',
      sv: 'Stoppar oplanerade vinterstopp i kärnkraften och höjer reaktorernas effekt med +450 MW.',
    },
    irony: {
      en: 'Spare bolt had to be machined by a retired 79-year-old legend named Bengt in Västerås.',
      sv: 'Reservbulten fick svarvas för hand av en 79-årig pensionerad hedersknyffel i Västerås som heter Bengt.',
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
};
