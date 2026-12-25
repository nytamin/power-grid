import {
  ChapterDef,
  ConnectionApplicant,
  CorridorId,
  CorridorState,
  CrisisDilemma,
  GridProject,
  ReactorId,
  ReactorState,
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
    euPullMW: 750,
  },
  atlantic_storm: {
    id: 'atlantic_storm',
    name: { en: 'Storm "Babet II" (Wind Surplus!)', sv: 'Höststormen "Gudrun Jr" (Minuspriser!)' },
    description: {
      en: 'Gale-force winds! Wind turbines spin at 95%. Watch out for >50.50 Hz over-frequency and negative prices.',
      sv: 'Orkanbyar! Vindkraften vräker ut el till minuspris. Se upp för överfrekvens (>50,50 Hz)!',
    },
    tempC: { SE1: 2, SE2: 5, SE3: 9, SE4: 11 },
    windFactor: { SE1: 0.88, SE2: 0.94, SE3: 0.90, SE4: 0.95 },
    demandMultiplier: 0.96,
    euPriceOre: 22,
    euPullMW: 300,
  },
  polar_cold: {
    id: 'polar_cold',
    name: { en: 'Siberian Cold Front', sv: 'Sibirisk Köldknäpp' },
    description: {
      en: 'Heat pumps across Mälardalen and Skåne scream for mercy. Demand jumps sharply.',
      sv: 'Värmepumparna i hela landet jobbar på maxvarv. Förbrukningen rusar i höjden.',
    },
    tempC: { SE1: -19, SE2: -14, SE3: -9, SE4: -5 },
    windFactor: { SE1: 0.35, SE2: 0.32, SE3: 0.28, SE4: 0.30 },
    demandMultiplier: 1.22,
    euPriceOre: 320,
    euPullMW: 1150,
  },
  christmas_peak: {
    id: 'christmas_peak',
    name: { en: 'Christmas Ham & Sauna Peak', sv: 'Julskinke- & Bastutoppen' },
    description: {
      en: '3.8 million ovens, saunas, and EV chargers turn on at 15:00 sharp during Donald Duck.',
      sv: '3,8 miljoner ugnar, bastuaggregat och elbilsladdare slås på exakt kl 15:00 till Kalle Anka.',
    },
    tempC: { SE1: -22, SE2: -15, SE3: -8, SE4: -4 },
    windFactor: { SE1: 0.26, SE2: 0.25, SE3: 0.22, SE4: 0.24 },
    demandMultiplier: 1.30,
    euPriceOre: 390,
    euPullMW: 1200,
  },
  dunkelflaute: {
    id: 'dunkelflaute',
    name: { en: 'DUNKELFLAUTE (0.3 m/s & Pitch Dark)', sv: 'DUNKELFLAUTE (Vindstilla & Smällkallt)' },
    description: {
      en: 'Zero wind from Kiruna to Munich. Continental prices explode and suck SE4 dry via subsea cables.',
      sv: '0,3 m/s vind från Kiruna till München. Tysklandspriset exploderar och suger SE4 torrt.',
    },
    tempC: { SE1: -28, SE2: -21, SE3: -14, SE4: -10 },
    windFactor: { SE1: 0.07, SE2: 0.06, SE3: 0.05, SE4: 0.06 },
    demandMultiplier: 1.34,
    euPriceOre: 920,
    euPullMW: 1400,
  },
  continental_crisis: {
    id: 'continental_crisis',
    name: { en: 'European Energy Crunch', sv: 'Kontinental Effektkris' },
    description: {
      en: 'Cold high-pressure ridge lingers while Brussels audits every megawatt on the Baltic interconnectors.',
      sv: 'Kallfronten biter sig fast samtidigt som Bryssel övervakar varje megawatt på utlandskablarna.',
    },
    tempC: { SE1: -23, SE2: -17, SE3: -11, SE4: -7 },
    windFactor: { SE1: 0.18, SE2: 0.16, SE3: 0.14, SE4: 0.15 },
    demandMultiplier: 1.28,
    euPriceOre: 740,
    euPullMW: 1400,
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
      en: 'Welcome to Sundbyberg! Keep the grid near 50.00 Hz while testing the new EU Flow-Based capacity algorithm and surviving autumn wind surges.',
      sv: 'Välkommen till kontrollrummet i Sundbyberg! Håll 50,00 Hz medan den nya flödesbaserade algoritmen testas i höststormarna.',
    },
    startTick: 0,
    endTick: 48,
    defaultWeather: 'normal_autumn',
  },
  {
    index: 2,
    monthLabel: { en: 'NOV 2026', sv: 'NOV 2026' },
    title: {
      en: 'Chapter 2: AI Datacenters & Green Steel Fever',
      sv: 'Kapitel 2: Datacenter-feber & Anslutningsstoppet',
    },
    briefing: {
      en: 'Tech giants and green steel startups want 3,000 MW in Norrland by Tuesday. Meanwhile, the first cold snap hits.',
      sv: 'AI-jättar och grönt stål kräver 3 000 MW i Norrland före tisdag. Samtidigt rullar första vinterkylan in.',
    },
    startTick: 48,
    endTick: 96,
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
      en: 'December darkness! Households face 15-minute spot prices and peak power tariffs while every sauna and oven fires up at once.',
      sv: 'Decembermörker! Villaägarna möter kvartspriser och effektavgifter precis när julskinkan och bastun ska igång.',
    },
    startTick: 96,
    endTick: 144,
    defaultWeather: 'christmas_peak',
  },
  {
    index: 4,
    monthLabel: { en: 'JAN 2027', sv: 'JAN 2027' },
    title: {
      en: 'Chapter 4: DUNKELFLAUTE & Karlshamn Oil Smoke',
      sv: 'Kapitel 4: DUNKELFLAUTE & Tysklandsprissmittan',
    },
    briefing: {
      en: '-28°C in the north, 0.3 m/s wind across Europe, aging reactor valves creaking, and Germany pulling max power from Skåne!',
      sv: '-28°C i norr, 0,3 m/s vind i hela Europa, knakande kärnkraftsventiler och fullt sug i Tysklandskabeln!',
    },
    startTick: 144,
    endTick: 196,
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
      en: 'Survive the final winter crunch! Keep 50.00 Hz alive without running your hydro reservoirs dry, getting fired, or losing your bottleneck billions to Brussels.',
      sv: 'Överlev sportlovskylan! Håll 50,00 Hz utan att tömma vattenmagasinen, få sparken eller bli av med flaskhalsmiljarderna till Bryssel.',
    },
    startTick: 196,
    endTick: 245,
    defaultWeather: 'continental_crisis',
  },
];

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
      genHydroMW: 2496,
      genWindMW: 1404,
      genNuclearMW: 0,
      genThermalMW: 0,
      demandMW: 1950,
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
      genHydroMW: 3840,
      genWindMW: 3024,
      genNuclearMW: 0,
      genThermalMW: 0,
      demandMW: 2700,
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
      netTransferMW: 0,
      unmetDemandMW: 0,
      spotPriceOre: 52,
      brownout: false,
    },
    SE4: {
      id: 'SE4',
      code: 'SE4',
      name: { en: 'SE4 · Malmö', sv: 'SE4 · Malmö' },
      regionLabel: { en: 'South · RIP Barsebäck & EU Cables', sv: 'Sydsverige · RIP Barsebäck & Utlandskablar' },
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
      name: { en: 'Cut 2 · North–South Trunk (SE2 → SE3)', sv: 'Snitt 2 · Stamnätet 1952 (SE2 → SE3)' },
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
      name: { en: 'Cut 4 · Southern Bottleneck (SE3 → SE4)', sv: 'Snitt 4 · Sydvästlänken m.fl. (SE3 → SE4)' },
      vintageYear: 1974,
      baseLimitMW: 3700,
      currentLimitMW: 3700,
      flowMW: 3400,
      congested: false,
      nonIntuitiveGlitch: false,
    },
    BALTIC: {
      id: 'BALTIC',
      from: 'SE4',
      to: 'EU',
      name: { en: 'Baltic / Germany Subsea Cables (SE4 → EU)', sv: 'Tysklands- & Kontinentalkablarna (SE4 → EU)' },
      vintageYear: 1994,
      baseLimitMW: 1400,
      currentLimitMW: 1400,
      flowMW: 750,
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
      en: 'Consumes as much power as two medium Swedish cities. Will definitely leave enough power for the south... right?',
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
      sv: ' Uppbackad av nervösa pensionsmiljarder och tre konsulter i Stockholm.',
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
    id: 'mälardalen-ev-mega',
    name: 'Mälardalen Super-Mega- Laddpark',
    sector: { en: '4,000 Ultra-Fast EV Chargers', sv: '4 000 Supersnabbladdare längs E4' },
    zone: 'SE3',
    demandMW: 650,
    feeMdr: 3.8,
    approvalAccept: 5,
    approvalReject: -4,
    pitch: {
      en: ' guaranteed to hit maximum 650 MW load solely on sport-holiday Fridays at 16:45.',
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
    durationTicks: 24,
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
      en: 'Sundbyberg Mega-Battery Park (BESS 800 MW)',
      sv: 'Stödtjänst-Batteripark (BESS 800 MW)',
    },
    category: 'flex',
    costMdr: 12,
    durationTicks: 14,
    progressTicks: 0,
    status: 'available',
    description: {
      en: 'Automatically absorbs ±800 MW of grid imbalance to keep 50.00 Hz rock-steady and cut FCR costs.',
      sv: 'Balanserar automatiskt ±800 MW i realtid kring 50,00 Hz och sparar dyra FCR-stödtjänster.',
    },
    irony: {
      en: 'Battery aggregator bros immediately stop buying Ferraris once SVK owns its own batteries.',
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
    durationTicks: 20,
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
    durationTicks: 10,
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
    durationTicks: 12,
    progressTicks: 0,
    status: 'available',
    description: {
      en: '+18% Public Approval immediately when completed, plus a small 300 MW prototype SMR in SE4!',
      sv: 'Ger +18% Folkets Tålamod via glättig presskonferens på Västkusten + 300 MW prototyp-SMR i SE4!',
    },
    irony: {
      en: 'Politicians promised 10 reactors by Tuesday; engineers deliver one cute 300 MW kettle and a PowerPoint.',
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
    durationTicks: 12,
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
      en: 'Brussels noticed Svenska kraftnät sitting on a mountain of bottleneck billions and proposed an EU Grid Package taking 25% for continental cables. The Energy Minister is already on TikTok yelling "THEY ARE STEALING SWEDES\' MONEY!" What do you advise?',
      sv: 'Bryssel har sett ert berg av flaskhalsmiljarder och föreslår att 25% ska gå till europeiska elnät. Energiministern står redan i TV och dundrar att "EU FÖRSÖKER STJÄLA SVENSKARNAS PENGAR!". Vad gör kontrollrummet?',
    },
    choices: [
      {
        label: {
          en: 'Roar "Hands off Swedish billions!" & Refuse',
          sv: 'Ryta "Rör inte våra miljarder!" & Vägra',
        },
        tooltip: {
          en: 'Keep all cash, +12% Public Approval, +26% EU/ACER Fury',
          sv: 'Behåll hela kassan, +12% Folkets Tålamod, +26% EU-vrede',
        },
        effect: (s) => ({
          publicApproval: Math.min(100, s.publicApproval + 12),
          euFury: Math.min(100, s.euFury + 26),
          logHeadline: {
            outlet: 'SVT NYHETER',
            severity: 'warn',
            text: {
              en: 'SWEDEN SLAMS FIST IN BRUSSELS: Refuses to share bottleneck billions — ACER opens infringement probe!',
              sv: 'SVERIGE SLÅR NÄVEN I BORDET I BRYSSEL: Vägrar dela flaskhalsmiljarder — EU hotar med granskning!',
            },
          },
        }),
      },
      {
        label: {
          en: 'Pay 16 Mdr SEK "Solidarity Contribution" to Brussels',
          sv: 'Skicka 16 miljarder i "EU-solidaritet" till Bryssel',
        },
        tooltip: {
          en: '-16 Mdr SEK, -25% EU Fury, -15% Public Approval',
          sv: '-16 Mdr kr, -25% EU-vrede, -15% Folkets Tålamod',
        },
        effect: (s) => ({
          bottleneckMdr: Math.max(0, s.bottleneckMdr - 16),
          euFury: Math.max(0, s.euFury - 25),
          publicApproval: Math.max(0, s.publicApproval - 15),
          logHeadline: {
            outlet: 'AFTONBLADET CHOCK',
            severity: 'crisis',
            text: {
              en: 'OUTRAGE: SVK wires 16 billion SEK of Swedish power fees to Brussels while Skåne freezes!',
              sv: 'MILJARDRÅNET: SVK skickar 16 svenska elmiljarder till Bryssel mitt i vintern — rasande villaägare!',
            },
          },
        }),
      },
      {
        label: {
          en: 'Publish DN Debatt op-ed promising future southern rebates',
          sv: 'Skriv DN Debatt-artikel om att återföra pengar till SE4',
        },
        tooltip: {
          en: '-8 Mdr SEK immediate rebate, +10% Public Approval, +8% EU Fury',
          sv: '-8 Mdr kr direkt till sydsvenska kunder, +10% Tålamod, +8% EU-vrede',
        },
        effect: (s) => ({
          bottleneckMdr: Math.max(0, s.bottleneckMdr - 8),
          publicApproval: Math.min(100, s.publicApproval + 10),
          euFury: Math.min(100, s.euFury + 8),
          logHeadline: {
            outlet: 'DN DEBATT',
            severity: 'good',
            text: {
              en: 'SVK GENERAL DIRECTOR CHALLENGES EU RULES: Returns 8 billion SEK of bottleneck cash directly to households.',
              sv: 'SVK UTMANAR REGELVERKET PÅ DN DEBATT: Dela ut 8 flaskhalsmiljarder direkt till hårt prövade elanvändare!',
            },
          },
        }),
      },
    ],
  },

  oskarshamn_valve_january: {
    id: 'oskarshamn_valve_january',
    sender: {
      en: 'SCRAM ALARM · Oskarshamn 3 Control Room (1,450 MW)',
      sv: 'SNABBSTOPPSLARM · Oskarshamn 3 (1 450 MW)',
    },
    title: {
      en: 'Unplanned Valve Vibration in World\'s Largest BWR!',
      sv: 'Oplanerat ventilstillestånd i Oskarshamn 3 mitt i vintern!',
    },
    body: {
      en: 'Right as temperatures plunge, a feedwater valve from 1985 started rattling in Oskarshamn 3 (1,450 MW). Shutting down for 18 ticks guarantees safety, or you can fly in retired legend Bengt by helicopter for an expensive hot-fix.',
      sv: 'Exakt när vinterkylan biter till skramlar en matarvattenventil från 1985 i Oskarshamn 3 (1 450 MW). Ett oplanerat stopp slår bort 1 450 MW direkt i SE3!',
    },
    choices: [
      {
        label: {
          en: 'Standard Shutdown (Oskarshamn 3 offline for 18 ticks)',
          sv: 'Ta reaktorn ur drift för reparation (18 tick)',
        },
        tooltip: {
          en: 'Lose 1,450 MW in SE3! Prepare Hydro & Karlshamnsverket immediately!',
          sv: 'Tappar 1 450 MW direkt! Gör redo vattenkraften och Karlshamnsverket!',
        },
        effect: (s) => ({
          reactors: {
            ...s.reactors,
            oskarshamn3: {
              ...s.reactors.oskarshamn3,
              online: false,
              faultTicks: 18,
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
              en: 'WINTER SHOCK: Oskarshamn 3 shuts down unexpectedly — 1,450 MW vanishes from southern grid!',
              sv: 'VINTERCHOCKEN: Oplanerat snabbstopp i Oskarshamn 3 — 1 450 MW försvinner mitt i köldknäppen!',
            },
          },
        }),
      },
      {
        label: {
          en: 'Charter Helicopter for Retired Engineer Bengt (-6.5 Mdr SEK)',
          sv: 'Flyg in pensionerade ventil-Bengt med helikopter (-6,5 Mdr kr)',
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
              en: 'HERO IN OVERALLS: 79-year-old retiree flown by Black Hawk to fix Oskarshamn 3 valve in record time.',
              sv: 'HJÄLTEN I OVERALL: 79-årige Bengt flögs in med helikopter — räddar Oskarshamn 3 på rekordtid!',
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
      sv: ' Basindustrin larmar om att spekulativa AI-serverhallar dammsuger elnätet och pressar upp priserna för hushållen. Vill du införa det historiska 7-månaders anslutningsstoppet för storförbrukare?',
    },
    choices: [
      {
        label: {
          en: 'Enact 7-Month Connection Moratorium (Anslutningsstopp)',
          sv: 'Inför tillfälligt Anslutningsstopp (Andningspaus!)',
        },
        tooltip: {
          en: 'Freezes new megawatt hogs for 45 ticks, +8% Public Approval',
          sv: 'Pausar nya effektmonster i 45 tick, +8% Folkets Tålamod',
        },
        effect: (s) => ({
          moratoriumTicks: 45,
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

  ringhals_jellyfish: {
    id: 'ringhals_jellyfish',
    sender: {
      en: 'MARINE INTAKE ALARM · Ringhals Nuclear Plant',
      sv: 'KYLVATTENLARM · Ringhals Kärnkraftverk',
    },
    title: {
      en: '40 Tons of Moon Jellyfish Clogged the Cooling Intake!',
      sv: '40 ton öronmaneter i kylvattenintaget på Ringhals!',
    },
    body: {
      en: 'Sweden\'s proud nuclear baseload meets its ancient arch-nemesis: squishy cnidarians from the Kattegat! Ringhals output will drop unless divers clear the screens immediately.',
      sv: 'Sveriges stolta planerbara baskraft har mött sin uråldriga ärkefiende: slemmiga öronmaneter från Kattegatt! Hur hanterar vi silarna?',
    },
    choices: [
      {
        label: {
          en: 'Deploy Emergency Frogmen & Suction Barges (-3.5 Mdr SEK)',
          sv: 'Sätt in akutdykare och slamsugningspråm (-3,5 Mdr kr)',
        },
        tooltip: {
          en: 'Pay 3.5 Mdr SEK, keep Ringhals 2,200 MW 100% online!',
          sv: 'Kostar 3,5 Mdr kr, men Ringhals (2 200 MW) rullar vidare utan stopp!',
        },
        effect: (s) => ({
          bottleneckMdr: Math.max(0, s.bottleneckMdr - 3.5),
          logHeadline: {
            outlet: 'GP NYHETER',
            severity: 'info',
            text: {
              en: 'JELLYFISH CRISIS AVERTED: Divers vacuum 40 tons of goo off Ringhals cooling screens.',
              sv: 'MANETKRISEN AVVÄRJD: Dykare sög bort 40 ton slem ur Ringhals kylvattenintag!',
            },
          },
        }),
      },
      {
        label: {
          en: 'Trip Ringhals for Manual Cleaning (Offline 12 ticks)',
          sv: 'Snabbstoppa Ringhals och rensa manuellt (12 tick)',
        },
        tooltip: {
          en: 'Free, but Ringhals (2,200 MW) drops offline for 12 ticks!',
          sv: 'Gratis, men 2 200 MW kärnkraft försvinner i 12 tick!',
        },
        effect: (s) => ({
          reactors: {
            ...s.reactors,
            ringhals: {
              ...s.reactors.ringhals,
              online: false,
              faultTicks: 12,
              faultReason: {
                en: 'Moon jellyfish invasion',
                sv: 'Öronmanet-invasion i kylvattnet',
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
};
