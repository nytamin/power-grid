import {
  Bilingual,
  GameState,
  GridProject,
  NewsItem,
  ProjectStatus,
  UpgradeModifiers,
} from '../types';

export function createInitialUpgradeModifiers(): UpgradeModifiers {
  return {
    snitt1BonusMW: 0,
    snitt2BonusMW: 0,
    snitt4BonusMW: 0,
    windBonusByZone: { SE1: 0, SE2: 0, SE3: 0, SE4: 0 },
    nuclearBonusSE3MW: 0,
    nuclearBonusSE4MW: 0,
    thermalBonusSE3MW: 0,
    karlshamnBonusMW: 0,
    solarConstantSE4MW: 0,
    demandDeltaByZone: { SE1: 0, SE2: 0, SE3: 0, SE4: 0 },
    residentialMult: 1.0,
    afrrBonusMW: 0,
    bessBonusMW: 0,
    hydroDrainMult: 1.0,
    euContagionMult: 1.0,
    blockNonIntuitive: false,
    valveProtected: false,
    arneWeiseAi: false,
    deIcingProtected: false,
    radarProtected: false,
  };
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

export interface ProjectResolutionResult {
  status: ProjectStatus;
  outcomeNote: Bilingual;
  outlet: string;
  headline: Bilingual;
  severity: NewsItem['severity'];
  applyState: (s: GameState) => void;
}

export function resolveProjectOutcome(proj: GridProject, state: GameState): ProjectResolutionResult {
  const roll = Math.random() * 100;
  const hitRisk = proj.riskPct > 0 && roll < proj.riskPct;

  switch (proj.id) {
    // 1. IKEA Allen Keys on 1952 Pylons
    case 'ikea-allen-key-pylons':
      if (hitRisk) {
        return {
          status: 'failed',
          outlet: 'ARBETARBLADET',
          severity: 'crisis',
          outcomeNote: {
            en: 'BACKFIRED! Intern read the BILLY manual upside-down and disassembled two pylons (-160 MW on Cut 2)!',
            sv: 'BAKLÄXA! Praktikanten läste BILLY-manualen upp-och-ner och skruvade isär två stolpar (-160 MW i Snitt 2)!',
          },
          headline: {
            en: 'IKEA GRID FIASCO: Summer intern left with 14 extra wooden dowels as 400 kV tower collapses in Gästrikland!',
            sv: 'IKEA-FIASKO PÅ STAMNÄTET: Sommarjobbare fick 14 träplugg över — 400 kV-stolpe vek sig som en Billy-hylla!',
          },
          applyState: (s) => {
            s.upgradeMods.snitt2BonusMW -= 160;
          },
        };
      }
      return {
        status: 'completed',
        outlet: 'SVK UNDERHÅLL',
        severity: 'good',
        outcomeNote: {
          en: 'Tightened cleanly with 4 mm hex keys: +260 MW on Cut 2!',
          sv: 'Åtdraget med 4 mm insexnyckel: +260 MW extra i Snitt 2!',
        },
        headline: {
          en: 'HEX-KEY TRIUMPH: 1952 trunk towers tightened by interns — +260 MW transfer capacity unlocked!',
          sv: 'INSEX-SUCCÉ: 1952 års stamnätsstolpar efterdragna — +260 MW mer kapacitet söderut!',
        },
        applyState: (s) => {
          s.upgradeMods.snitt2BonusMW += 260;
        },
      };

    // 2. Cinnamon Buns to ACER
    case 'acer-kanelbulle-lobby':
      if (hitRisk) {
        return {
          status: 'failed',
          outlet: 'EUROPAPORTALEN',
          severity: 'crisis',
          outcomeNote: {
            en: 'DISASTER! Catering shipped swollen cans of surströmming instead — Brussels evacuated (+12% EU Fury)!',
            sv: 'KATASTROF! Budet råkade skicka jäst surströmming istället — EU-kvarteret utrymt (+12% EU-vrede)!',
          },
          headline: {
            en: 'BIOHAZARD IN BRUSSELS: SVK accidentally mails fermented herring to EU energy regulator (+12% EU Fury)!',
            sv: 'KEMISKT LARM I BRYSSEL: SVK råkade skicka surströmming till EU:s energimyndighet (+12% EU-vrede)!',
          },
          applyState: (s) => {
            s.euFury = clamp(s.euFury + 12, 0, 100);
          },
        };
      }
      return {
        status: 'completed',
        outlet: 'BRYSSEL-NYTT',
        severity: 'good',
        outcomeNote: {
          en: 'ACER auditors charmed by cardamom buns (-18% EU Fury).',
          sv: 'EU-revisorerna charmade av nygräddade bullar (-18% EU-vrede).',
        },
        headline: {
          en: 'FIKA DIPLOMACY WORKS: Sticky-fingered ACER inspectors drop two Swedish grid audits (-18% EU Fury).',
          sv: 'FIKADIPLOMATIN FUNGERADE: Kanelbullar från Sundbyberg blidkade EU-inspektörerna (-18% EU-vrede).',
        },
        applyState: (s) => {
          s.euFury = clamp(s.euFury - 18, 0, 100);
        },
      };

    // 3. Biltema Turbo on Karlshamnsverket
    case 'biltema-wd40-karlshamn':
      if (hitRisk) {
        return {
          status: 'twisted',
          outlet: 'DR NYHEDER',
          severity: 'warn',
          outcomeNote: {
            en: 'TWIST! Output boosted (+260 MW when active), but black soot coated Bornholm (-8% TSO Goodwill)!',
            sv: 'TWIST! Effekten höjd (+260 MW vid drift), men sotmolnet svärtade ner hela Bornholm (-8% TSO-Goodwill)!',
          },
          headline: {
            en: 'BORNHOLM TURNS BLACK: Biltema-turbocharged Karlshamnsverket hits 920 MW while Denmark coughs!',
            sv: 'BORNHOLM SVARTMÅLAT: Biltema-trimmat Karlshamnsverk ger 920 MW — danskarna rasar över sotet!',
          },
          applyState: (s) => {
            s.upgradeMods.karlshamnBonusMW += 260;
            s.tsoGoodwill = clamp(s.tsoGoodwill - 8, 0, 100);
          },
        };
      }
      return {
        status: 'completed',
        outlet: 'BLEKINGE LÄNS TIDNING',
        severity: 'good',
        outcomeNote: {
          en: 'Karlshamnsverket upgraded to 920 MW (+260 MW extra oil power when ignited)!',
          sv: 'Karlshamnsverket trimmat till 920 MW (+260 MW extra vid oljedrift)!',
        },
        headline: {
          en: 'DUCT-TAPE ENGINEERING: Karlshamnsverket now delivers 920 MW whenever Blekinge fires up the boilers!',
          sv: 'SILVERTEJP OCH TURBO: Karlshamnsverket levererar nu hela 920 MW vid skarpt läge!',
        },
        applyState: (s) => {
          s.upgradeMods.karlshamnBonusMW += 260;
        },
      };

    // 4. Kiruna Sauna Smart Thermostats
    case 'kiruna-sauna-thermostat-hack':
      if (hitRisk) {
        return {
          status: 'failed',
          outlet: 'NSD KIRUNA',
          severity: 'crisis',
          outcomeNote: {
            en: 'HACKED! Angry Kiruna miners flashed custom firmware cranking saunas to 128°C (+200 MW permanent load)!',
            sv: 'HACKAT! Rasande kirunabor installerade piratmjukvara och drog UPP basturna till 128°C (+200 MW extra last)!',
          },
          headline: {
            en: 'SAUNA REBELLION IN SE1: Hacked SVK thermostats lock 90,000 northern saunas at 128°C (+200 MW demand)!',
            sv: 'BASTU-UPPRORET I NORR: Kirunabor hackade SVK:s termostater — alla bastur låsta på 128°C (+200 MW last)!',
          },
          applyState: (s) => {
            s.upgradeMods.demandDeltaByZone.SE1 += 130;
            s.upgradeMods.demandDeltaByZone.SE2 += 70;
          },
        };
      }
      return {
        status: 'completed',
        outlet: 'ENERGIMYNDIGHETEN',
        severity: 'good',
        outcomeNote: {
          en: 'Saunas trimmed to 88°C: -260 MW permanent demand in SE1 & SE2.',
          sv: 'Basturna sänkta till lagoma 88°C: -260 MW lägre förbrukning i SE1 & SE2.',
        },
        headline: {
          en: 'LAGOM STEAM: Smart thermostats shave 260 MW off northern sauna peaks without anyone noticing.',
          sv: 'LAGOM ÅNGA: Smarta bastutermostater sparar 260 MW i Norrland!',
        },
        applyState: (s) => {
          s.upgradeMods.demandDeltaByZone.SE1 -= 140;
          s.upgradeMods.demandDeltaByZone.SE2 -= 120;
        },
      };

    // 5. Beaver Hydro Engineers
    case 'beaver-hydro-engineers':
      if (hitRisk) {
        return {
          status: 'twisted',
          outlet: 'SUNDSVALLS TIDNING',
          severity: 'warn',
          outcomeNote: {
            en: 'TWIST! Beavers went rogue and flooded the E4 highway (+4% Reservoirs, -6% Public Approval)!',
            sv: 'TWIST! Bävrarna strejkade och dämde över E4:an vid Timrå (+4% Magasin, men -6% Folkets Tålamod)!',
          },
          headline: {
            en: 'ROGUE BEAVERS DAM E4 HIGHWAY: Commuters canoe to work in Sundsvall (+4% Hydro, -6% Approval)!',
            sv: 'BÄVERKAOS PÅ E4:AN: SVK:s inhyrda bävrar byggde damm över motorvägen (+4% Magasin, -6% Tålamod)!',
          },
          applyState: (s) => {
            s.hydroReservoirPct = clamp(Number((s.hydroReservoirPct + 4).toFixed(1)), 0, 100);
            s.publicApproval = clamp(s.publicApproval - 6, 0, 100);
          },
        };
      }
      return {
        status: 'completed',
        outlet: 'VATTENFALL MAGASIN',
        severity: 'good',
        outcomeNote: {
          en: 'Hard-working beavers sealed mountain leaks: +10% Hydro Reservoirs!',
          sv: 'Flitiga bävrar tätade fjälldammarna: +10% i Vattenmagasinen!',
        },
        headline: {
          en: 'EMPLOYEE OF THE MONTH HAS A FLAT TAIL: 4,000 beavers boost Swedish hydro reservoirs by +10%!',
          sv: 'MÅNADENS MEDARBETARE GNAGER ASPBARK: 4 000 bävrar höjde vattenmagasinen med +10%!',
        },
        applyState: (s) => {
          s.hydroReservoirPct = clamp(Number((s.hydroReservoirPct + 10).toFixed(1)), 0, 100);
        },
      };

    // 6. SMHI Cloud Seeding
    case 'smhi-cloud-seeding':
      if (hitRisk) {
        return {
          status: 'twisted',
          outlet: 'YLE NYHETER',
          severity: 'warn',
          outcomeNote: {
            en: 'MISSED SWEDEN! Clouds drifted over Finland — 0% Swedish water, +14% Fingrid TSO Goodwill!',
            sv: 'MISSADE SVERIGE! Regnmolnet drev in över Finland — 0% svenskt vatten, men +14% TSO-Goodwill hos Fingrid!',
          },
          headline: {
            en: 'WRONG COUNTRY: SVK cloud-seeding misses Luleälven completely, refills Finnish reservoirs instead!',
            sv: 'REGNADE I FEL LAND: SVK:s molnsådd missade Luleälven — gav rekordfyllda magasin i Finland!',
          },
          applyState: (s) => {
            s.tsoGoodwill = clamp(s.tsoGoodwill + 14, 0, 100);
          },
        };
      }
      return {
        status: 'completed',
        outlet: 'SMHI HYDROLOGI',
        severity: 'good',
        outcomeNote: {
          en: 'Downpour over Luleälven & Indalsälven: +13% Hydro Reservoirs!',
          sv: 'Skyfall rakt över Luleälven: +13% i Vattenmagasinen!',
        },
        headline: {
          en: 'ARTIFICIAL AUTUMN FLOOD: Cloud-seeding tops up northern hydro reservoirs by +13%!',
          sv: 'KONSTGJORD HÖSTFLOD: Lyckad molnsådd fyllde på vattenmagasinen med +13%!',
        },
        applyState: (s) => {
          s.hydroReservoirPct = clamp(Number((s.hydroReservoirPct + 13).toFixed(1)), 0, 100);
        },
      };

    // 7. Vibe-Coded AI Trading Bot
    case 'vibe-coded-mfrr-bot':
      if (hitRisk) {
        return {
          status: 'failed',
          outlet: 'DI DIGITAL',
          severity: 'crisis',
          outcomeNote: {
            en: 'HALLUCINATION! Bot lost 4.0 Mdr SEK buying Estonian turnip futures instead of mFRR!',
            sv: 'HALLUCINATION! AI-boten brände 4,0 Mdr kr på estniska kålrotsterminer istället för mFRR!',
          },
          headline: {
            en: 'AI TRADING DISASTER: Vibe-coded SVK bot hallucinates ticker symbol — 40,000 tons of turnips arriving in Sundbyberg!',
            sv: 'AI-HAVERI I SUNDBYBERG: Vibe-kodad handelsbot köpte 40 000 ton estniska kålrötter för 4 miljarder!',
          },
          applyState: (s) => {
            s.bottleneckMdr = Math.max(0, Number((s.bottleneckMdr - 4.0).toFixed(2)));
          },
        };
      }
      return {
        status: 'completed',
        outlet: 'TECHSWEDEN',
        severity: 'good',
        outcomeNote: {
          en: 'Bot nailed intraday spreads: +140 MW auto-aFRR & +4.5 Mdr arbitrage profit!',
          sv: 'Boten prickade intradagsmarknaden: +140 MW aFRR & +4,5 Mdr i handelsvinst!',
        },
        headline: {
          en: 'ALGORITHMIC GENIUS: Intern\'s AI script earns 4.5 billion SEK outsmarting continental power traders!',
          sv: 'ALGORITM-SUCCÉ: Praktikantens AI-skript drog in 4,5 miljarder på intradagshandeln!',
        },
        applyState: (s) => {
          s.upgradeMods.afrrBonusMW += 140;
          s.bottleneckMdr = Number((s.bottleneckMdr + 4.5).toFixed(2));
        },
      };

    // 8. Falu-Red Cottage Pylons
    case 'falurod-cottage-pylons':
      if (hitRisk) {
        return {
          status: 'twisted',
          outlet: 'DALARNAS TIDNINGAR',
          severity: 'warn',
          outcomeNote: {
            en: 'TWIST! Tourists tried moving into a 400 kV tower thinking it was an Airbnb (+5% Approval only).',
            sv: 'TWIST! Tyska turister försökte checka in i en 400 kV-stolpe på Airbnb (bara +5% Tålamod).',
          },
          headline: {
            en: 'COZY HAZARD: German tourists hang flower boxes on 400 kV Falu-red power pylon in Mora.',
            sv: 'FÖR MYSIGT: Tyska turister hängde pelargoner i en 400 kV-stolpe utanför Mora!',
          },
          applyState: (s) => {
            s.publicApproval = clamp(s.publicApproval + 5, 0, 100);
          },
        };
      }
      return {
        status: 'completed',
        outlet: 'HEMSlöJDEN',
        severity: 'good',
        outcomeNote: {
          en: 'Citizens adore the cottage-core grid towers (+12% Public Approval)!',
          sv: 'Svenskarna älskar de faluröda kraftstolparna (+12% Folkets Tålamod)!',
        },
        headline: {
          en: 'FALU-RED SUCCESS: NIMBY complaints drop 90% after 400 kV towers get white cottage corners (+12% Approval).',
          sv: 'FALURÖD SUCCÉ: Ingen överklagar kraftledningar längre sedan stolparna fick vita knutar (+12% Tålamod)!',
        },
        applyState: (s) => {
          s.publicApproval = clamp(s.publicApproval + 12, 0, 100);
        },
      };

    // 9. Gotland Extension Cord
    case 'gotland-biltema-cord':
      if (hitRisk) {
        return {
          status: 'failed',
          outlet: 'HELAGOTLAND',
          severity: 'crisis',
          outcomeNote: {
            en: 'CHEWED THROUGH! Gotland sheep bit right through the cable in Visby — 0 MW gained!',
            sv: 'AVGNAGD! Gotländska utegångsfår bet rakt igenom skarvsladden utanför Visby — 0 MW!',
          },
          headline: {
            en: 'BAAA-D ENGINEERING: Flock of Gotland sheep destroys 96 km orange extension cord in 20 minutes!',
            sv: 'FÅR-FIASKOT: Gotländska tackor tuggade av SVK:s 96 km långa skarvsladd på tjugo minuter!',
          },
          applyState: () => {},
        };
      }
      return {
        status: 'completed',
        outlet: 'GOTLANDS ALLEHANDA',
        severity: 'good',
        outcomeNote: {
          en: 'Plugged into Västervik wall socket: +380 MW SE3 wind & +6% Approval!',
          sv: 'Inpluggad i ett jordat uttag i Västervik: +380 MW vind i SE3 & +6% Tålamod!',
        },
        headline: {
          en: 'GOTLAND PLUGGED IN: 96 km orange extension cord holds steady — +380 MW island wind online!',
          sv: 'GOTLAND INKOPPLAT: Biltema-skarvsladden över Östersjön levererar +380 MW vindkraft!',
        },
        applyState: (s) => {
          s.upgradeMods.windBonusByZone.SE3 += 380;
          s.publicApproval = clamp(s.publicApproval + 6, 0, 100);
        },
      };

    // 10. Skövde Falukorv Biogas
    case 'skovde-falukorv-biogas':
      if (hitRisk) {
        return {
          status: 'twisted',
          outlet: 'SKARABORGS ALLEHANDA',
          severity: 'warn',
          outcomeNote: {
            en: 'TWIST! Delivers +340 MW in SE3, but sausage smell across Skaraborg costs -4% Public Approval!',
            sv: 'TWIST! Levererar +340 MW i SE3, men hela Skaraborg luktar stekt falukorv (-4% Tålamod)!',
          },
          headline: {
            en: 'SAUSAGE SMOG IN SKÖVDE: Falukorv turbine delivers 340 MW while making every citizen crave macaroni.',
            sv: 'KORVDIMMA ÖVER SKÖVDE: Falukorvsturbinen ger 340 MW men hela länet luktar skolmatsal!',
          },
          applyState: (s) => {
            s.upgradeMods.thermalBonusSE3MW += 340;
            s.publicApproval = clamp(s.publicApproval - 4, 0, 100);
          },
        };
      }
      return {
        status: 'completed',
        outlet: 'SVT VÄST',
        severity: 'good',
        outcomeNote: {
          en: 'Crisp sausage power: +340 MW dispatchable biogas online in SE3!',
          sv: ' Krispig korvkraft: +340 MW planerbar biogaseffekt i drift i SE3!',
        },
        headline: {
          en: 'CIRCULAR FALUKORV POWER: Skövde biogas turbine injects +340 MW steady baseload into SE3!',
          sv: 'CIRKULÄR FALUKORVSKRAFT: Skövdeturbinen matar in +340 MW stadig effekt i SE3!',
        },
        applyState: (s) => {
          s.upgradeMods.thermalBonusSE3MW += 340;
        },
      };

    // 11. Bill Quantum Computer
    case 'elnat-faktura-kvantdator':
      if (hitRisk) {
        return {
          status: 'failed',
          outlet: 'NY TEKNIK',
          severity: 'warn',
          outcomeNote: {
            en: 'CRASHED! Quantum qubits divided by zero reading E.on\'s night-weekend peak multiplier (0% saved)!',
            sv: 'KRASCH! Kvantdatorn delade med noll på sidan 47 i E.ons effektavgiftstabell (ingen besparing)!',
          },
          headline: {
            en: 'BLUE SCREEN IN SUNDBYBERG: 5.5-billion-SEK quantum computer melts trying to parse Swedish network tariffs.',
            sv: 'KVANTDATORN GAV UPP: Smälte under försöket att förstå skillnaden på Ellevios och E.ons nätavgift!',
          },
          applyState: () => {},
        };
      }
      return {
        status: 'completed',
        outlet: ' KONSUMENTVERKET',
        severity: 'good',
        outcomeNote: {
          en: 'Tariffs decoded! -4% residential demand permanently & +10% Public Approval.',
          sv: 'Fakturorna översatta till begriplig svenska! -4% hushållslast & +10% Tålamod.',
        },
        headline: {
          en: 'MIRACLE BREAKTHROUGH: Quantum AI explains Swedish electricity bills — households trim 4% peak load!',
          sv: 'VETENSKAPLIGT GENOMBROTT: Nu begriper en människa sin elnätsfaktura — hushållslasten sjunker 4%!',
        },
        applyState: (s) => {
          s.upgradeMods.residentialMult *= 0.96;
          s.publicApproval = clamp(s.publicApproval + 10, 0, 100);
        },
      };

    // 12. Systembolaget Fridge Heat
    case 'systembolaget-fridge-heat':
      if (hitRisk) {
        return {
          status: 'twisted',
          outlet: 'AFTONBLADET FREDAG',
          severity: 'crisis',
          outcomeNote: {
            en: 'PLUMBING REVERSED! Saved -240 MW heating, but warmed Friday\'s beer to 24°C (-9% Public Approval)!',
            sv: 'FELKOPPLAT! Sparar -240 MW elvärme, men värmde fredagsölen på Systembolaget till 24°C (-9% Tålamod)!',
          },
          headline: {
            en: 'LUKEWARM LAGER RIOT: Heat-recovery pipes installed backwards at Systembolaget (-9% Public Approval)!',
            sv: 'LJUMMEN FREDAGSÖL: Felkopplad värmeåtervinning på Systembolaget värmde all öl till 24 grader!',
          },
          applyState: (s) => {
            s.upgradeMods.demandDeltaByZone.SE3 -= 160;
            s.upgradeMods.demandDeltaByZone.SE4 -= 80;
            s.publicApproval = clamp(s.publicApproval - 9, 0, 100);
          },
        };
      }
      return {
        status: 'completed',
        outlet: 'ENERGI & MILJÖ',
        severity: 'good',
        outcomeNote: {
          en: 'Cold beverages, warm homes: -320 MW demand in SE3 & -180 MW in SE4!',
          sv: 'Kalla drycker, varma hem: -320 MW i SE3 och -180 MW i SE4!',
        },
        headline: {
          en: 'CHEERS FOR EFFICIENCY: Systembolaget cooler waste-heat replaces 500 MW of southern electric heating!',
          sv: 'SKÅL FÖR FJÄRRVÄRMEN: Spillvärme från Systembolaget avlastar elnätet med 500 MW!',
        },
        applyState: (s) => {
          s.upgradeMods.demandDeltaByZone.SE3 -= 320;
          s.upgradeMods.demandDeltaByZone.SE4 -= 180;
        },
      };

    // 13. Arne Weise-AI
    case 'arne-weise-tv-ai':
      if (hitRisk) {
        return {
          status: 'twisted',
          outlet: 'SVT KULTUR',
          severity: 'info',
          outcomeNote: {
            en: 'TWIST! Cuts cultural TV spikes by 40%, AND hijacked SVT1 to broadcast 1987 candle-lighting (+4% Approval)!',
            sv: 'TWIST! Kapar TV-topparna med 40% OCH kapade SVT1 för att visa Arne Weise tända ljus (+4% Tålamod)!',
          },
          headline: {
            en: 'SENTIENT COZINESS: "Arne Weise-AI" pre-balances grid and loops classic Christmas Eve greetings on SVT.',
            sv: 'MYSIG AI-KUPP: "Arne Weise-AI" styr elnätet perfekt och sänder julljus från 1987 i alla kanaler!',
          },
          applyState: (s) => {
            s.upgradeMods.arneWeiseAi = true;
            s.publicApproval = clamp(s.publicApproval + 4, 0, 100);
          },
        };
      }
      return {
        status: 'completed',
        outlet: 'SVT TEKNIK',
        severity: 'good',
        outcomeNote: {
          en: 'TV-pickup predictor online: all cultural & holiday demand spikes reduced by 40%!',
          sv: 'TV-tablåprediktorn i drift: alla högtids- och TV-toppar kapas med 40%!',
        },
        headline: {
          en: 'ARNE WEISE-AI ONLINE: Sundbyberg now predicts every halftime kettle and Christmas oven to the second.',
          sv: 'ARNE WEISE-AI I DRIFT: Kontrollrummet förutser nu varje kaffepanna och julskinka på sekunden!',
        },
        applyState: (s) => {
          s.upgradeMods.arneWeiseAi = true;
        },
      };

    // 14. Vasaloppet Piezo Ski Tracks
    case 'vasaloppet-piezo-tracks':
      if (hitRisk) {
        return {
          status: 'failed',
          outlet: 'MORA TIDNING',
          severity: 'warn',
          outcomeNote: {
            en: 'TOO MUCH FRICTION! 15,000 skiers got stuck uphill in Evertsberg — only +50 MW generated (-4% Approval)!',
            sv: 'TVÄRSTOPP I SPÅRET! Generatorfriktionen limmade fast 15 000 åkare i Evertsberg (+50 MW, -4% Tålamod)!',
          },
          headline: {
            en: 'UPHILL GRIDLOCK: Piezoelectric ski tracks feel like skiing on Velcro — Vasaloppet leaders demand refund!',
            sv: 'SOM ATT ÅKA PÅ KARDBORREBAND: Piezo-spåren stoppade Vasaloppet i Risbergsbacken!',
          },
          applyState: (s) => {
            s.upgradeMods.windBonusByZone.SE2 += 50;
            s.publicApproval = clamp(s.publicApproval - 4, 0, 100);
          },
        };
      }
      return {
        status: 'completed',
        outlet: 'DALADEMOKRATEN',
        severity: 'good',
        outcomeNote: {
          en: 'Double-poling power! +360 MW kinetic generation in SE2 & +6% Approval!',
          sv: 'Stakningskraft! +360 MW rörelseenergi i SE2 & +6% Folkets Tålamod!',
        },
        headline: {
          en: 'SKI-POWERED GRID: Cross-country enthusiasts generate +360 MW gliding between Sälen and Mora!',
          sv: 'SKIDKRAFT I FÄDERS SPÅR: Motionärerna mellan Sälen och Mora levererar +360 MW till SE2!',
        },
        applyState: (s) => {
          s.upgradeMods.windBonusByZone.SE2 += 360;
          s.publicApproval = clamp(s.publicApproval + 6, 0, 100);
        },
      };

    // 15. Military Radar Co-Existence Package
    case 'radar-bribe-package':
      return {
        status: 'completed',
        outlet: 'FÖRSVARSMAKTEN',
        severity: 'good',
        outcomeNote: {
          en: 'Navy sea-floor sensors active: Offshore Wind protected from radar vetoes (and any vetoed park unlocked)!',
          sv: 'Marinens nya sensorer i drift: Havsvind skyddad mot veto (och eventuellt stoppad park släpps fram)!',
        },
        headline: {
          en: 'SUBMARINE RADAR UPGRADED: Armed Forces lift objections to Baltic Sea offshore wind power!',
          sv: 'UBÅTSRADARN UPPGRADERAD: Försvarsmakten släpper fram havsbaserad vindkraft i Östersjön!',
        },
        applyState: (s) => {
          s.upgradeMods.radarProtected = true;
          s.projects = s.projects.map((p) => {
            if (p.id === 'baltic-offshore-wind' && p.status === 'vetoed') {
              s.upgradeMods.windBonusByZone.SE4 += 1800;
              return {
                ...p,
                status: 'completed',
                outcomeNote: {
                  en: 'UN-VETOED by Navy Radar Package: +1,800 MW wind online in SE4!',
                  sv: 'VETO HÄVT via Radarpaketet: +1 800 MW havsvind i drift i SE4!',
                },
              };
            }
            return p;
          });
        },
      };

    // 16. Helicopter De-Icing
    case 'glykol-helikopter-avisning':
      return {
        status: hitRisk ? 'twisted' : 'completed',
        outlet: 'ÖSTERSUNDS-POSTEN',
        severity: 'good',
        outcomeNote: hitRisk
          ? {
              en: 'De-icing active (no more icing losses!), though 300 glossy glycol-coated moose are sliding down E14.',
              sv: 'Avisning aktiv (noll nedisningstapp!), men 300 glykolglänsande älgar halkar runt på E14.',
            }
          : {
              en: 'Turbine blades & Cut-2 lines immune to freezing-rain icing losses!',
              sv: 'Vindkraftsblad och Snitt 2 är nu helt immuna mot underkylt regn och blötsnö!',
            },
        headline: {
          en: 'ICE-FREE ROTORS: Helicopter hot-glycol squad keeps Swedish wind turbines spinning through sleet storms!',
          sv: 'ISFRIA ROTORBLAD: Glykolhelikoptrarna håller vindkraften och Snitt 2 i full drift i snöstormen!',
        },
        applyState: (s) => {
          s.upgradeMods.deIcingProtected = true;
        },
      };

    // 17. DLR Line-Cooling Drones
    case 'dlr-cooling-drones':
      if (hitRisk) {
        return {
          status: 'failed',
          outlet: 'SVT NATUR',
          severity: 'crisis',
          outcomeNote: {
            en: 'MIGRATED TO SPAIN! Drone swarm bonded with Whooper Swans and flew to Mallorca — 0 MW gained!',
            sv: 'FLÖG TILL SPANIEN! Drönarsvärmen präglades på sångsvanar och sträckte till Mallorca — 0 MW!',
          },
          headline: {
            en: 'GONE SOUTH: SVK\'s 7.5-billion-SEK cooling drones spotted sunbathing beside flamingos in Mallorca!',
            sv: 'DRÖNARNA DROG SÖDERUT: SVK:s dyra kyldrönare följde med sångsvanarna på charter till Mallorca!',
          },
          applyState: () => {},
        };
      }
      return {
        status: 'completed',
        outlet: 'INGENJÖREN',
        severity: 'good',
        outcomeNote: {
          en: 'Conductors air-cooled: +650 MW on Cut 1 & +750 MW on Cut 2!',
          sv: 'Luftledningarna nedkylda: +650 MW i Snitt 1 & +750 MW i Snitt 2!',
        },
        headline: {
          en: 'COOL WIRES: Drone fans boost North–South 1952 trunk capacity by +1,400 MW combined!',
          sv: 'KALLA KABLAR: Drönarfläktarna kramar ur +1 400 MW extra överföring genom Norrland!',
        },
        applyState: (s) => {
          s.upgradeMods.snitt1BonusMW += 650;
          s.upgradeMods.snitt2BonusMW += 750;
        },
      };

    // 18. Anti-Belgium Flow-Based Firewall
    case 'belgian-flowbased-firewall':
      if (hitRisk) {
        return {
          status: 'twisted',
          outlet: 'ACER COMPLIANCE',
          severity: 'warn',
          outcomeNote: {
            en: 'TWIST! Backflows blocked forever, but Brussels caught you spoofing the matrix (+12% EU Fury)!',
            sv: 'TWIST! Baklängesflöden stoppade, men Bryssel kom på ert algoritmfusk (+12% EU-vrede)!',
          },
          headline: {
            en: 'MATRIX TAMPERING: Sweden blocks non-intuitive Belgian power flows — ACER issues angry memo (+12% EU Fury).',
            sv: 'ALGORITMFUSK AVSLÖJAT: SVK blockerade belgiska baklängesflöden — Bryssel rasar (+12% EU-vrede)!',
          },
          applyState: (s) => {
            s.upgradeMods.blockNonIntuitive = true;
            s.nonIntuitiveTicks = 0;
            s.euFury = clamp(s.euFury + 12, 0, 100);
          },
        };
      }
      return {
        status: 'completed',
        outlet: 'NORDIC RCC',
        severity: 'good',
        outcomeNote: {
          en: 'Firewall active: +15% Flow-Based boost kept, 0% chance of non-intuitive backflows!',
          sv: 'Brandvägg aktiv: +15% nätkapacitet behålls, 0% risk för icke-intuitiva bakflöden!',
        },
        headline: {
          en: 'GOODBYE BELGIAN TRANSFORMER GHOSTS: Flow-Based backflow glitches permanently eliminated!',
          sv: 'SLUT PÅ BAKLÄNGESELEN: Inga fler icke-intuitiva flöden ut ur SE4!',
        },
        applyState: (s) => {
          s.upgradeMods.blockNonIntuitive = true;
          s.nonIntuitiveTicks = 0;
        },
      };

    // 19. Sydvästlänken 570 Cable Joints
    case 'sydvastlanken-570-skarvar':
      if (hitRisk) {
        return {
          status: 'twisted',
          outlet: 'ELINSTALLATÖREN',
          severity: 'warn',
          outcomeNote: {
            en: 'DELAY #23! French converter locked in baguette-mode — only +260 MW added on Cut 4 instead of +850 MW!',
            sv: 'FÖRSENING #23! Franska omriktardatorn gick i strejk — bara +260 MW i Snitt 4 istället för +850 MW!',
          },
          headline: {
            en: 'SACREBLEU ON SYDVÄSTLÄNKEN: Joint #570 sparked in French — link runs at one-third capacity (+260 MW).',
            sv: 'FÖRSENING NR 23 PÅ SYDVÄSTLÄNKEN: Franska mjukvaran krävde tre timmars lunch — ger bara +260 MW!',
          },
          applyState: (s) => {
            s.upgradeMods.snitt4BonusMW += 260;
          },
        };
      }
      return {
        status: 'completed',
        outlet: 'SYDSVENSKAN',
        severity: 'good',
        outcomeNote: {
          en: 'All 570 joints survived! +850 MW transfer capacity added to Cut 4 (SE3→SE4)!',
          sv: 'Alla 570 skarvar höll tätt! +850 MW extra kapacitet i Snitt 4 (SE3→SE4)!',
        },
        headline: {
          en: '23RD TIME\'S THE CHARM: Sydvästlänken finally runs at full power (+850 MW into SE4)!',
          sv: 'TREDJE GÅNGEN GILLT (GÅNGER SJU): Sydvästlänken levererar äntligen +850 MW ner till Skåne!',
        },
        applyState: (s) => {
          s.upgradeMods.snitt4BonusMW += 850;
        },
      };

    // 20. 1985 Nuclear Valves
    case 'oskarshamn-valve-upgrade':
      if (hitRisk) {
        return {
          status: 'twisted',
          outlet: 'BAROMETERN',
          severity: 'warn',
          outcomeNote: {
            en: 'TWIST! Bengt threw his back out tightening the last bolt — outages prevented, but only +180 MW bonus.',
            sv: 'TWIST! Bengt fick ryggskott på sista bulten — stoppar alla snabbstopp, men ger bara +180 MW effektökning.',
          },
          headline: {
            en: 'LUMBAGO IN VÄSTERÅS: Retiree Bengt secures reactor reliability, postpones final +270 MW polish for fika.',
            sv: 'RYGGSKOTT I TURBINHALLEN: Bengt, 79, säkrade reaktorerna mot snabbstopp (+180 MW)!',
          },
          applyState: (s) => {
            s.upgradeMods.valveProtected = true;
            s.upgradeMods.nuclearBonusSE3MW += 180;
          },
        };
      }
      return {
        status: 'completed',
        outlet: 'STRÅLSÄKERHETSMYNDIGHETEN',
        severity: 'good',
        outcomeNote: {
          en: 'All 1985 valves & jellyfish filters upgraded: +450 MW SE3 nuclear & zero random reactor trips!',
          sv: '1985 års ventiler & manetfilter bytta: +450 MW kärnkraft i SE3 & noll oplanerade stopp!',
        },
        headline: {
          en: 'BENGT DELIVERS: Precision-machined valves boost Swedish nuclear output by +450 MW with rock-solid uptime!',
          sv: 'BENGT LEVERERADE: Nysvarvade ventiler höjer kärnkraften med +450 MW utan fler vinterstopp!',
        },
        applyState: (s) => {
          s.upgradeMods.valveProtected = true;
          s.upgradeMods.nuclearBonusSE3MW += 450;
        },
      };

    // 21. E4 Underground HVDC
    case 'e4-underground-hvdc':
      if (hitRisk) {
        return {
          status: 'twisted',
          outlet: 'UNT UPPSALA',
          severity: 'warn',
          outcomeNote: {
            en: 'VIKING SPOON FOUND! Heritage detour around 19 roundabouts cuts gain to +380 MW Cut 2 & +220 MW Cut 4.',
            sv: 'VIKINGASKED UPPHITTAD! Riksantikvarie-omväg krympte vinsten till +380 MW Snitt 2 & +220 MW Snitt 4.',
          },
          headline: {
            en: '11TH-CENTURY SPOON HALTS EXCAVATOR: E4 underground power cable detoured at 30% capacity!',
            sv: 'TUSENÅRIG TRÄSKED STOPPADE GRÄVAREN: E4-kabeln fick dras genom 19 rondeller (tredjedels effekt)!',
          },
          applyState: (s) => {
            s.upgradeMods.snitt2BonusMW += 380;
            s.upgradeMods.snitt4BonusMW += 220;
          },
        };
      }
      return {
        status: 'completed',
        outlet: 'TRAFIKVERKET / SVK',
        severity: 'good',
        outcomeNote: {
          en: 'Clean median trench: +1,100 MW on Cut 2 & +650 MW on Cut 4!',
          sv: 'Nedgrävd under mitträcket: +1 100 MW i Snitt 2 & +650 MW i Snitt 4!',
        },
        headline: {
          en: 'INVISIBLE SUPER-CABLE: E4 median HVDC link adds +1,750 MW North–South transfer capacity!',
          sv: 'OSYNLIG SUPERKABEL: Likströmslänken under E4:an ökar Nord–Syd-kapaciteten med +1 750 MW!',
        },
        applyState: (s) => {
          s.upgradeMods.snitt2BonusMW += 1100;
          s.upgradeMods.snitt4BonusMW += 650;
        },
      };

    // 22. BESS 600 MW
    case 'bess-svangmassa':
      if (hitRisk) {
        return {
          status: 'twisted',
          outlet: 'SVT GRANSKNING',
          severity: 'warn',
          outcomeNote: {
            en: 'USED SCOOTER CELLS! Supplier packed recycled Voi scooter batteries — only ±300 MW BESS delivered!',
            sv: 'BEGAGNADE VOI-BATTERIER! Underleverantören fyllde containern med elsparkcyklar — ger bara ±300 MW!',
          },
          headline: {
            en: 'SCOOTER SURPRISE: SVK battery park chimes like 40,000 rental e-scooters — delivers ±300 MW instead of 600.',
            sv: 'ELSPARKCYKEL-BLUFFEN: Batteriparken piper som 40 000 Voi-scootrar — ger halva effekten (±300 MW)!',
          },
          applyState: (s) => {
            s.upgradeMods.bessBonusMW += 300;
          },
        };
      }
      return {
        status: 'completed',
        outlet: 'ENERGINYHETER',
        severity: 'good',
        outcomeNote: {
          en: '±600 MW ultra-fast FFR/BESS online! Frequency swings heavily damped.',
          sv: '±600 MW blixtsnabb BESS-reserv i drift! Frekvenssvängningar dämpas automatiskt.',
        },
        headline: {
          en: '600 MW BATTERY SHIELD ONLINE: Ultra-fast BESS park locks 50.00 Hz against sudden shocks!',
          sv: '600 MW BATTERISKÖLD I DRIFT: Blixtsnabba stödtjänstbatterier stöttar 50,00 Hz!',
        },
        applyState: (s) => {
          s.upgradeMods.bessBonusMW += 600;
        },
      };

    // 23. LKAB Pumped Hydro Mine
    case 'lkab-mine-pumped-hydro':
      return {
        status: hitRisk ? 'twisted' : 'completed',
        outlet: 'NORRLÄNDSKA SOCIALDEMOKRATEN',
        severity: hitRisk ? 'warn' : 'good',
        outcomeNote: hitRisk
          ? {
              en: 'Works great (+12% Hydro, -28% drain, +150 MW aFRR), but Kiruna Church rolled 500m further (-5% Approval)!',
              sv: 'Fungerar toppen (+12% Magasin, -28% dränering, +150 MW aFRR), men Kiruna kyrka fick flyttas igen (-5% Tålamod)!',
            }
          : {
              en: '+12% Reservoirs, 28% slower winter hydro drain, and +150 MW auto-aFRR!',
              sv: '+12% i Magasinen, 28% långsammare vintertömning och +150 MW extra aFRR!',
            },
        headline: {
          en: 'SUBTERRANEAN HYDRO GIANT: Kiruna iron-mine pumped storage cushions Sweden\'s entire winter water balance!',
          sv: 'UNDERJORDISK VATTENKRAFT: Pumpkraftverket 1 000 meter under Kiruna räddar vinterns magasin!',
        },
        applyState: (s) => {
          s.hydroReservoirPct = clamp(Number((s.hydroReservoirPct + 12).toFixed(1)), 0, 100);
          s.upgradeMods.hydroDrainMult *= 0.72;
          s.upgradeMods.afrrBonusMW += 150;
          if (hitRisk) {
            s.publicApproval = clamp(s.publicApproval - 5, 0, 100);
          }
        },
      };

    // 24. SMR Coastal Ribbon-Cutting
    case 'smr-press-conference':
      if (hitRisk) {
        return {
          status: 'twisted',
          outlet: 'DN GRANSKAR',
          severity: 'warn',
          outcomeNote: {
            en: 'CARDBOARD MOCKUP! Reporters found the SMR was painted plywood (+12% Approval, 0 MW electricity — ready 2039!).',
            sv: 'KULISS I WELLPAPP! Journalister avslöjade att SMR-reaktorn var byggd i plywood (+12% Tålamod, men 0 MW el före år 2039!).',
          },
          headline: {
            en: 'PLYWOOD REACTOR EXPOSED: Wind blows over coastal SMR "prototype" right after ribbon-cutting (+0 MW)!',
            sv: 'WELLPAPP-REAKTORN AVSLÖJAD: Vinden välte SMR-prototypen fem minuter efter ministerns spadtag (0 MW)!',
          },
          applyState: (s) => {
            s.publicApproval = clamp(s.publicApproval + 12, 0, 100);
          },
        };
      }
      return {
        status: 'completed',
        outlet: 'HALLANDS NYHETER',
        severity: 'good',
        outcomeNote: {
          en: 'Cute 350 MW SMR kettle online in SE4 & +18% Public Approval!',
          sv: 'Söt 350 MW SMR-reaktor i drift i SE4 & +18% Folkets Tålamod!',
        },
        headline: {
          en: 'POCKET NUCLEAR ONLINE: 350 MW coastal SMR synchronizes in SE4 (+18% Public Approval)!',
          sv: 'FICK-REAKTORN SNURRAR: 350 MW SMR levererar baskraft i SE4 (+18% Folkets Tålamod)!',
        },
        applyState: (s) => {
          s.upgradeMods.nuclearBonusSE4MW += 350;
          s.publicApproval = clamp(s.publicApproval + 18, 0, 100);
        },
      };

    // 25. Baltic Sea Offshore Wind
    case 'baltic-offshore-wind':
      if (!state.upgradeMods.radarProtected && hitRisk) {
        return {
          status: 'vetoed',
          outlet: 'FÖRSVARSMAKTEN / REGERINGEN',
          severity: 'crisis',
          outcomeNote: {
            en: 'VETOED BY NAVY RADAR! 0 MW online — build "Military Radar Co-Existence Package" to unlock!',
            sv: 'STOPPAD AV FÖRSVARSMAKTEN! 0 MW i drift — bygg "Försvarsmaktens Radar-Kompensation" för att häva vetot!',
          },
          headline: {
            en: 'PERMIT REJECTED ON OPENING DAY: Navy vetoes 1,800 MW Baltic wind park over submarine radar interference!',
            sv: 'AVSLAG PÅ INVIGNINGSDAGEN: Försvarsmakten stoppar 1 800 MW havsvind p.g.a. ubåtsradarn!',
          },
          applyState: () => {},
        };
      }
      return {
        status: 'completed',
        outlet: 'SYDSVENSKAN',
        severity: 'good',
        outcomeNote: {
          en: '+1,800 MW offshore wind capacity feeding straight into SE4!',
          sv: '+1 800 MW havsbaserad vindkraft matar rakt in i SE4!',
        },
        headline: {
          en: 'BALTIC GIANTS SPINNING: 1,800 MW offshore wind park powers southern Sweden!',
          sv: 'HAVSVINDEN LEVERERAR: 1 800 MW ny vindkraft utanför Skåne och Blekinge är i drift!',
        },
        applyState: (s) => {
          s.upgradeMods.windBonusByZone.SE4 += 1800;
        },
      };

    // 26. NordSyd-paketet
    case 'nordsyd-paketet':
      if (hitRisk) {
        return {
          status: 'twisted',
          outlet: 'SVT NYHETER',
          severity: 'warn',
          outcomeNote: {
            en: 'WOODPECKER DETOUR! Rare white-backed woodpecker nest trimmed upgrade to +1,100 MW Cut 2 & +600 MW Cut 4.',
            sv: 'HACKSPETTS-OMVÄG! Sällsynt vitryggig hackspett krympte utbyggnaden till +1 100 MW Snitt 2 & +600 MW Snitt 4.',
          },
          headline: {
            en: 'PROTECTED WOODPECKER REROUTES 400 kV LINE: NordSyd-paketet opens at 70% planned capacity.',
            sv: 'FRIDLYST HACKSPETT STYRDE OM STAMNÄTET: NordSyd-paketet invigs med +1 700 MW totalt!',
          },
          applyState: (s) => {
            s.upgradeMods.snitt2BonusMW += 1100;
            s.upgradeMods.snitt4BonusMW += 600;
          },
        };
      }
      return {
        status: 'completed',
        outlet: 'SVENSKA KRAFTNÄT',
        severity: 'good',
        outcomeNote: {
          en: '+1,600 MW on Cut 2 & +900 MW on Cut 4! (Watch your shrinking bottleneck fees!)',
          sv: '+1 600 MW i Snitt 2 & +900 MW i Snitt 4! (Se upp för lägre flaskhalsintäkter!)',
        },
        headline: {
          en: 'NORDSYD-PAKETET COMPLETE: +2,500 MW North–South capacity slashes southern price gaps!',
          sv: 'NORDSYD-PAKETET KLART: +2 500 MW ny överföring pressar ner elpriserna i söder!',
        },
        applyState: (s) => {
          s.upgradeMods.snitt2BonusMW += 1600;
          s.upgradeMods.snitt4BonusMW += 900;
        },
      };

    // 27. Kattegat Floating Energy Island
    case 'kattegat-floating-wind-island':
      if (hitRisk) {
        return {
          status: 'twisted',
          outlet: 'GP VÄSTSVERIGE',
          severity: 'warn',
          outcomeNote: {
            en: 'SEAL OCCUPATION! 14,000 protected harbor seals took over half the island (+550 MW SE3, +550 MW SE4).',
            sv: 'SÄL-OCKUPATION! 14 000 fridlysta knubbsälar tog över halva ön (+550 MW SE3, +550 MW SE4).',
          },
          headline: {
            en: 'SOVEREIGN SEAL REPUBLIC: 14,000 sunbathing seals block maintenance crew on Kattegat Energy Island!',
            sv: 'SÄLARNA TOG ÖVER ENERGI-ÖN: 14 000 knubbsälar vägrar flytta på sig i Kattegatt (halv effekt)!',
          },
          applyState: (s) => {
            s.upgradeMods.windBonusByZone.SE3 += 550;
            s.upgradeMods.windBonusByZone.SE4 += 550;
            s.tsoGoodwill = clamp(s.tsoGoodwill + 10, 0, 100);
          },
        };
      }
      return {
        status: 'completed',
        outlet: 'ENERGINET & SVK',
        severity: 'good',
        outcomeNote: {
          en: '+1,100 MW wind in SE3, +1,100 MW wind in SE4 & +18% TSO Goodwill!',
          sv: '+1 100 MW vind i SE3, +1 100 MW vind i SE4 & +18% TSO-Goodwill!',
        },
        headline: {
          en: 'NORDIC ENERGY ISLAND ONLINE: 2,200 MW Kattegat wind hub links Sweden and Denmark!',
          sv: 'ENERGI-ÖN I KATTEGATT INVIGD: 2 200 MW havsvind stärker både SE3, SE4 och Danmark!',
        },
        applyState: (s) => {
          s.upgradeMods.windBonusByZone.SE3 += 1100;
          s.upgradeMods.windBonusByZone.SE4 += 1100;
          s.tsoGoodwill = clamp(s.tsoGoodwill + 18, 0, 100);
        },
      };

    // 28. Baltic Phase-Shifter Ring
    case 'baltic-phase-shifter-ring':
      if (hitRisk) {
        return {
          status: 'twisted',
          outlet: 'KUSTBEVAKNINGEN',
          severity: 'warn',
          outcomeNote: {
            en: 'ANCHOR SNAG! Dragging anchor clipped one converter — cuts EU contagion 25% & +500 MW Cut 4.',
            sv: 'ANKARTRASSEL! Fartygsankare rev en delkabel — dämpar prissmittan 25% & ger +500 MW Snitt 4.',
          },
          headline: {
            en: 'RIBBON CUT, CABLE CLIPPED: Cargo ship anchor dents new Baltic Phase-Shifter Ring on day one!',
            sv: 'ANKARE PÅ INVIGNINGEN: Rostigt fartyg rev ena fasvridarkabeln — halverad effekt!',
          },
          applyState: (s) => {
            s.upgradeMods.euContagionMult *= 0.75;
            s.upgradeMods.snitt4BonusMW += 500;
            s.euFury = clamp(s.euFury - 12, 0, 100);
          },
        };
      }
      return {
        status: 'completed',
        outlet: 'DAGENS INDUSTRI',
        severity: 'good',
        outcomeNote: {
          en: 'German price contagion into SE4 cut by 45%, +1,000 MW Cut 4 & -25% EU Fury!',
          sv: 'Tysk prissmitta i SE4 kapad med 45%, +1 000 MW i Snitt 4 & -25% EU-vrede!',
        },
        headline: {
          en: 'PRICE-CONTAGION SHIELD ACTIVE: Smart HVDC phase-shifters insulate Skåne from continental Dunkelflaute spikes!',
          sv: 'SLUT PÅ TYSKLANDSSMITTAN: Nya fasvridare skyddar SE4 mot kontinentens prischocker!',
        },
        applyState: (s) => {
          s.upgradeMods.euContagionMult *= 0.55;
          s.upgradeMods.snitt4BonusMW += 1000;
          s.euFury = clamp(s.euFury - 25, 0, 100);
        },
      };

    // 29. Barsebäck 3 Disguised as Giant IKEA
    case 'barseback-3-ikea-disguise':
      if (hitRisk) {
        if (Math.random() < 0.45) {
          return {
            status: 'failed',
            outlet: 'SYDSVENSKAN',
            severity: 'crisis',
            outcomeNote: {
              en: 'TOO CONVINCING! 30,000 shoppers moved into the reactor hall demanding meatballs (+350 MW load in SE4, 0 MW nuclear)!',
              sv: 'FÖR LIKT IKEA! 30 000 kunder flyttade in i reaktorhallen och krävde köttbullar (+350 MW last i SE4, 0 MW kärnkraft)!',
            },
            headline: {
              en: 'DISGUISE BACKFIRES: Disguised Barsebäck 3 mistaken for real IKEA — SVK forced to fry meatballs instead of fission!',
              sv: 'FÖRKLÄDNADEN FÖR BRA: Tusentals familjer trängs i Barsebäck 3 på jakt efter värmeljus och köttbullar (+350 MW last)!',
            },
            applyState: (s) => {
              s.upgradeMods.demandDeltaByZone.SE4 += 350;
            },
          };
        }
        return {
          status: 'twisted',
          outlet: 'POLITIKEN KÖPENHAMN',
          severity: 'warn',
          outcomeNote: {
            en: 'SPOTTED BY COPENHAGEN! +2,200 MW SE4 nuclear works, but furious Danes tank TSO Goodwill (-25%) & +15% EU Fury!',
            sv: 'AVSLÖJAD FRÅN KÖPENHAMN! +2 200 MW kärnkraft i SE4, men rasande danskar sänker TSO-Goodwill (-25%) & +15% EU-vrede!',
          },
          headline: {
            en: '"THAT MEATBALL SHOP IS GLOWING!": Copenhagen spots steam from blue-yellow Barsebäck 3 (+2,200 MW in SE4, diplomatic storm)!',
            sv: '”VARUHUS-KUPPEN AVSLÖJAD!”: Danska statsministern såg kylvattenånga stiga ur ”IKEA Barsebäck” (+2 200 MW i SE4)!',
          },
          applyState: (s) => {
            s.upgradeMods.nuclearBonusSE4MW += 2200;
            s.tsoGoodwill = clamp(s.tsoGoodwill - 25, 0, 100);
            s.euFury = clamp(s.euFury + 15, 0, 100);
          },
        };
      }
      return {
        status: 'completed',
        outlet: 'KVÄLLSPOSTEN',
        severity: 'good',
        outcomeNote: {
          en: 'Copenhagen completely fooled! +2,200 MW nuclear baseload online in SE4 & +16% Approval!',
          sv: 'Köpenhamn märkte ingenting! +2 200 MW kärnkraft i SE4 & +16% Folkets Tålamod!',
        },
        headline: {
          en: 'STEALTH NUCLEAR MASTERPIECE: "IKEA Barsebäck" quietly injects +2,200 MW baseload into SE4 — Malmö prices plummet!',
          sv: 'GENIALISK KUPP: Blågula ”IKEA Barsebäck” levererar +2 200 MW baskraft rakt in i Skåne!',
        },
        applyState: (s) => {
          s.upgradeMods.nuclearBonusSE4MW += 2200;
          s.publicApproval = clamp(s.publicApproval + 16, 0, 100);
        },
      };

    // 30. Ringhals 5 & 6 Megaproject
    case 'ringhals-5-6-megaproject':
      if (hitRisk) {
        return {
          status: 'twisted',
          outlet: 'GP NYHETER',
          severity: 'warn',
          outcomeNote: {
            en: 'OLKILUOTO-3 SYNDROME! Concrete delay until 2038 — only the 550 MW auxiliary unit & espresso bar opened!',
            sv: 'OLKILUOTO-SYNDROMET! Betongen försenad till år 2038 — bara hjälpturbinen på +550 MW hann bli klar i år!',
          },
          headline: {
            en: '14-YEAR CONCRETE DELAY AT RINGHALS 5 & 6: Contractors open 550 MW espresso pavilion while lawyers bill billions.',
            sv: 'BETONGSTRUL PÅ RINGHALS 5 & 6: Bara hjälpturbinen (+550 MW) och besökscaféet klara före år 2038!',
          },
          applyState: (s) => {
            s.upgradeMods.nuclearBonusSE3MW += 550;
          },
        };
      }
      return {
        status: 'completed',
        outlet: 'SVT AKTUELLT',
        severity: 'good',
        outcomeNote: {
          en: '+2,800 MW nuclear baseload online in SE3 & +20% Public Approval!',
          sv: '+2 800 MW tung kärnkraft i drift i SE3 & +20% Folkets Tålamod!',
        },
        headline: {
          en: 'NUCLEAR RENAISSANCE ON WEST COAST: Ringhals 5 & 6 synchronize +2,800 MW onto the 400 kV grid!',
          sv: 'KÄRNKRAFTSFEST PÅ VÄSTKUSTEN: Ringhals 5 & 6 matar in +2 800 MW stabil baskraft i SE3!',
        },
        applyState: (s) => {
          s.upgradeMods.nuclearBonusSE3MW += 2800;
          s.publicApproval = clamp(s.publicApproval + 20, 0, 100);
        },
      };

    // 31. 800 kV Big Norrland Pipe (Guaranteed Bottleneck Paradox!)
    case 'stora-norrlandspipan-800kv':
      return {
        status: 'twisted',
        outlet: 'DN EKONOMI',
        severity: 'good',
        outcomeNote: {
          en: 'IRONY UNLOCKED! +10,400 MW across Cuts 1–4 & +25% Approval — SE1–SE4 prices equalized, killing your Bottleneck Income!',
          sv: 'ULTIMAT IRONI! +10 400 MW i Snitt 1–4 & +25% Tålamod — hela Sverige fick lågt elpris, så dina flaskhalsintäkter dog!',
        },
        headline: {
          en: 'SUFFERING FROM SUCCESS: 800 kV Norrland Pipe gives Malmö 22-öre electricity — SVK accountants weep as bottleneck fees vanish!',
          sv: 'OFFER FÖR SIN EGEN SUCCÉ: Stora Norrlandspipan gav Skåne norrlandspriser — SVK:s flaskhalsmiljarder tvärdog!',
        },
        applyState: (s) => {
          s.upgradeMods.snitt1BonusMW += 3200;
          s.upgradeMods.snitt2BonusMW += 4000;
          s.upgradeMods.snitt4BonusMW += 3200;
          s.publicApproval = clamp(s.publicApproval + 25, 0, 100);
        },
      };

    // 32. Esrange Orbital Solar Mirror
    case 'esrange-orbital-solar-beam':
      if (hitRisk) {
        return {
          status: 'twisted',
          outlet: 'YSTADS ALLEHANDA',
          severity: 'warn',
          outcomeNote: {
            en: 'POPCORN BEAM! 0.02° aiming drift popped every cornfield in Ystad — +950 MW delivered in SE4 & +10% happy popcorn-eating public!',
            sv: 'POPCORN-STRÅLEN! 0,02° felriktning poppade alla majsfält i Ystad — ger +950 MW i SE4 & +10% glada skåningar i popcornbergen!',
          },
          headline: {
            en: '4-KILOMETER POPCORN DRIFT IN YSTAD: Kiruna orbital solar beam slightly off-target (+950 MW in SE4, free snacks for Skåne)!',
            sv: 'FYRA KILOMETER POPCORN I YSTAD: Esrange-strålen missade mottagaren med 200 meter (+950 MW i SE4 och gratis snacks)!',
          },
          applyState: (s) => {
            s.upgradeMods.solarConstantSE4MW += 950;
            s.publicApproval = clamp(s.publicApproval + 10, 0, 100);
          },
        };
      }
      return {
        status: 'completed',
        outlet: 'RYMDSTYRELSEN',
        severity: 'good',
        outcomeNote: {
          en: 'Midnight sun from orbit! +2,400 MW 24/7 space-solar beaming directly into SE4!',
          sv: 'Midnattssol från rymden! +2 400 MW dygnet-runt-sol strålar rakt ner i SE4!',
        },
        headline: {
          en: 'DUNKELFLAUTE DEFEATED FROM SPACE: Esrange orbital mirror beams +2,400 MW continuous sunshine into Malmö at midnight!',
          sv: 'DUNKELFLAUTE BESEGRAD FRÅN RYMDEN: Esrange-spegeln ger Malmö +2 400 MW strålande solsken mitt i vinternatten!',
        },
        applyState: (s) => {
          s.upgradeMods.solarConstantSE4MW += 2400;
          s.publicApproval = clamp(s.publicApproval + 15, 0, 100);
        },
      };

    default:
      return {
        status: 'completed',
        outlet: 'NÄTUTVECKLING',
        severity: 'good',
        outcomeNote: {
          en: 'Commissioned and online.',
          sv: 'Färdigställt och i drift.',
        },
        headline: {
          en: `PROJECT COMMISSIONED: ${proj.title.en}`,
          sv: `PROJEKT I DRIFT: ${proj.title.sv}`,
        },
        applyState: () => {},
      };
  }
}
