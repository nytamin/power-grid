import React, { useEffect, useState } from 'react';
import {
  AlertOctagon,
  Award,
  Infinity as InfinityIcon,
  MessageSquareQuote,
  Radio,
  RefreshCw,
  RotateCcw,
} from 'lucide-react';
import { Bilingual, CrisisDilemma, DilemmaChoice, GameOutcome, GameState, Language } from '../types';

interface DilemmaModalProps {
  dilemma: CrisisDilemma | null;
  outcome: GameOutcome;
  state: GameState;
  lang: Language;
  onChoose: (choice: DilemmaChoice) => void;
  onRestart: () => void;
  onContinueEndless: () => void;
}

interface PoliticianQuote {
  quote: Bilingual;
  speaker: Bilingual;
}

const POLITICIAN_EXCUSES: Record<Exclude<GameOutcome, 'playing' | 'endless'>, PoliticianQuote[]> = {
  lost_blackout_low: [
    {
      quote: {
        en: '“Claims from physicists that the power grid collapsed at 48.9 Hertz are both misleading and merely an opinion.”',
        sv: '”Påståendena från fysiker och myndigheter om att stamnätet har slocknat vid 48,9 Hertz — det är både missvisande och en åsikt.”',
      },
      speaker: {
        en: '— The Energy Minister on SVT Agenda (lit by two tealights)',
        sv: '— Energiministern i SVT Agenda (upplyst av två värmeljus)',
      },
    },
    {
      quote: {
        en: '“I hesitate to take a firm view, honestly, because I suspect electricity is just a passing fad. In the long run, people won’t want to spend all evening sitting around with the lights on.”',
        sv: '”Jag vågar inte ha någon alldeles bestämd uppfattning, men jag tror ärligt talat att elektricitet bara är en fluga. Folk kommer inte i längden vilja ägna så mycket tid åt att ha lamporna tända.”',
      },
      speaker: {
        en: '— Former Minister of Communications, Dusting Off a 1996 Classic',
        sv: '— Fd kommunikationsministern (uppdaterad 1996-klassiker)',
      },
    },
    {
      quote: {
        en: '“Every kilowatt-hour counts! For months we promised to flatten the curve — and tonight we flattened the curve all the way down to a crisp, horizontal 0.00 megawatts nationwide.”',
        sv: '”Varje kilowattimme räknas! Vi sa att vi skulle platta ut och plana ut kurvan — och inatt har vi plattat ut kurvan helt perfekt till 0,00 megawatt i hela konungariket.”',
      },
      speaker: {
        en: '— Joint Ministry Press Briefing, Rosenbad',
        sv: '— Gemensam pressträff på Rosenbad',
      },
    },
    {
      quote: {
        en: '“We have been naive about the fact that electricity actually has to be manufactured the exact same second someone puts bread in the toaster. I am appointing a parliamentary commission into Ohm’s Law — final report due Easter 2034.”',
        sv: '”Vi såg det inte komma, och vi har varit naiva inför att el måste tillverkas exakt samma sekund som brödet åker i brödrosten. Jag tillsätter nu en utredning av Ohms lag — slutbetänkande till påsk år 2034.”',
      },
      speaker: {
        en: '— The Prime Minister, holding a flashlight at Rosenbad',
        sv: '— Statsministern, i ficklampssken på Rosenbad',
      },
    },
    {
      quote: {
        en: '“Complaining that the fridge thawed and trains stopped running for three weeks — that’s just bickering (‘bara käbbel’)! I urge the Swedish people to open your hearts, and put your frozen peas out on the balcony.”',
        sv: '”Att gnälla över att frysen har tinat och pendeltågen står stilla — det är bara käbbel! Nu ber jag svenska folket att öppna era hjärtan, och ställa ut frysvarorna i snödrivan på balkongen.”',
      },
      speaker: {
        en: '— Bipartisan Crisis Appeal in Riksdagen',
        sv: '— Blocköverskridande vädjan i riksdagens talarstol',
      },
    },
    {
      quote: {
        en: '“We take this total darkness very, very seriously. Remember: our 1952 trunk grid is the most Swedish thing we have — it is almost as Swedish as spaghetti!”',
        sv: '”Vi tar det här mörkret på mycket stort allvar. Vi får aldrig glömma att vårt stamnät från 1952 är det svenskaste vi har — det är nästan lika svenskt som spagetti!”',
      },
      speaker: {
        en: '— Economic Spokesperson on P1 Studio Ett (via crank radio)',
        sv: '— Ekonomisk talesperson i Studio Ett (utsänt via vevradio)',
      },
    },
    {
      quote: {
        en: '“We need people who understand power capacity (‘effekt’), not just energy (‘el’)! Right now we have lots of theoretical future energy in a 2045 binder, we simply lacked 2,400 megawatts of Tuesday afternoon.”',
        sv: '”Vi behöver folk som förstår effekt och inte bara el! Vi har hur mycket fantastisk el som helst i en pärm för år 2045 — vi saknade bara lite effekt just den här tisdagen.”',
      },
      speaker: {
        en: '— The Climate & Environment Minister, standing next to an empty wall socket',
        sv: '— Klimat- och miljöministern, bredvid ett strömlöst vägguttag',
      },
    },
  ],

  lost_blackout_high: [
    {
      quote: {
        en: '“Frankly, I view exploding transformers as a massive sign of Swedish strength! We produced so terribly much premium green electricity that the wires burst with pride. Surely 51.4 Hertz is nearly three percent better than 50?”',
        sv: '”Jag ser ärligt talat det här som ett enormt styrkebesked! Vi producerade så fruktansvärt mycket svensk kvalitetsel att transformatorerna sprack av stolthet. Dessutom måste väl 51,4 Hertz vara nästan tre procent bättre än 50?”',
      },
      speaker: {
        en: '— Chair of the Industry Committee, in front of a smoking 400 kV substation',
        sv: '— Näringsutskottets ordförande, framför ett rykande 400 kV-ställverk',
      },
    },
    {
      quote: {
        en: '“According to my calculations, replacing these melted 400 kV transformers will cost roughly four hundred thousand euros... which corresponds to forty thousand billion Swedish kronor!”',
        sv: '”Enligt mina beräkningar kostar de här smälta transformatorerna ungefär fyra hundra tusen euro... vilket motsvarar ungefär fyrtio tusen miljarder svenska kronor!”',
      },
      speaker: {
        en: '— Member of Parliament, repeating Sweden’s most iconic math conversion',
        sv: '— Riksdagsledamot i talarstolen (klassisk valutaomräkning)',
      },
    },
    {
      quote: {
        en: '“There has to be some bloody order (‘någon jävla ordning’) in an alternating-current grid! The wind blew irresponsibly fast without a municipal permit, and we have summoned the low-pressure front for talks.”',
        sv: '”Någon jävla ordning får det ändå vara i ett växelströmsnät! Vinden blåste oansvarigt fort helt utan kommunalt tillstånd, och vi har kallat upp lågtrycket till departementet.”',
      },
      speaker: {
        en: '— Senior Party Strategist on Ekot',
        sv: '— Partisekreterare i Lördagsintervjun',
      },
    },
    {
      quote: {
        en: '“We wanted to double Sweden’s electricity production by 2045 — nobody told us you weren’t supposed to double it all between 14:15 and 14:17 on a windy Wednesday!”',
        sv: '”Vi sa att vi skulle fördubbla svensk elproduktion till år 2045 — ingen sa att man inte fick fördubbla hela rasket mellan kl 14:15 och 14:17 en blåsig onsdag!”',
      },
      speaker: {
        en: '— Ministry of Climate & Enterprise Press Release',
        sv: '— Pressmeddelande från Klimat- och näringslivsdepartementet',
      },
    },
  ],

  lost_fired_public: [
    {
      quote: {
        en: '“I understand a 48,000 SEK electricity bill for a two-room flat in Malmö may feel ‘a bit steep’, but if you quit coffee, sell the labrador, and move into a root cellar, our 14.50 SEK subsidy is hardly coffee money!”',
        sv: '”Jag förstår att en elräkning på 48 000 kronor för en tvåa i Malmö kan kännas ’lite saftig’, men slutar man med kaffe, säljer labradoren och flyttar ner i jordkällaren så är vårt elstöd på 14,50 kr inte direkt kaffepengar!”',
      },
      speaker: {
        en: '— The Energy Minister, five seconds before firing you on live TV',
        sv: '— Energiministern, fem sekunder innan du fick sparken i direktsändning',
      },
    },
    {
      quote: {
        en: '“Everyone screams for cheap baseload power, yet today I haven’t seen a single villa owner raise their hand, pull out their wallet, and build a nuclear reactor in their own carport! Anyway, we fired the operator in Sundbyberg.”',
        sv: '”Alla ropar efter billig baskraft, men idag har jag inte sett en enda villaägare räcka upp handen, plocka fram plånboken och bygga ett kärnkraftverk i sin egen carport! Men nu har vi i alla fall sparkat kontrollrumschefen.”',
      },
      speaker: {
        en: '— Former Energy & Digitalization Minister on Morning TV',
        sv: '— Fd energi- och digitaliseringsministern i morgonsoffan',
      },
    },
    {
      quote: {
        en: '“He who is in debt to his grid company is not free! That is why we kept 90 billion SEK safely locked inside Svenska kraftnät’s vault so households wouldn’t accidentally spend it on vacuuming.”',
        sv: '”Den som är satt i elnäts-skuld är icke fri! Därför låste vi för säkerhets skull in 90 miljarder på Svenska kraftnäts konto så att hushållen inte skulle slösa bort dem på att dammsuga i onödan.”',
      },
      speaker: {
        en: '— Elder Statesman from His Manor in Sörmland',
        sv: '— Fd statsminister från sin herrgård i Sörmland',
      },
    },
    {
      quote: {
        en: '“Southern electricity isn’t expensive — people in Skåne simply haven’t embraced the joy of wearing three layers of wool long-johns while eating lukewarm falukorv. Still, to show resolve, Sundbyberg has been sacked!”',
        sv: '”Sydsvensk el är inte alls dyr — skåningarna har bara inte upptäckt glädjen i att bära tre lager ullunderställ till ljummen falukorv. Men för att visa handlingskraft har vi nu avskedat Sundbyberg!”',
      },
      speaker: {
        en: '— The Finance Minister on SVT Aktuellt',
        sv: '— Finansministern i SVT Aktuellt',
      },
    },
  ],

  lost_fired_eu: [
    {
      quote: {
        en: '“What we told the European Commission was crystal clear: Do not get your mitts on (‘lägg inte rabarber på’) Swedish bottleneck billions! Unfortunately, Brussels brought a bigger rhubarb basket.”',
        sv: '”Det vi sa till EU-kommissionen var glasklart: Lägg inte rabarber på svenska flaskhalsintäkter! Tyvärr visade det sig att Bryssel hade med sig en betydligt större rabarberkorg.”',
      },
      speaker: {
        en: '— The Prime Minister, after ACER froze SVK’s bank account',
        sv: '— Statsministern i riksdagens frågestund efter EU:s tvångsförvaltning',
      },
    },
    {
      quote: {
        en: '“Sweden has not broken EU electricity rules! Our electrons merely paused at the border in Ystad for routine passport control. Swedes shouldn’t depend on rogue grids just to heat a sauna!”',
        sv: '”Sverige har inte alls brutit mot EU:s elmarknadsregler! Våra elektroner stannade bara i Ystad för en helt vanlig passkontroll. Bryssel saknar tyvärr all känsla för svensk lagom-export!”',
      },
      speaker: {
        en: '— Sweden’s EU Minister, escorted out by ACER inspectors',
        sv: '— Sveriges EU-minister, borteskorterad av ACER:s inspektörer',
      },
    },
    {
      quote: {
        en: '“Losing our 85 billion SEK bottleneck vault to fund a transformer in Bavaria is regrettable — roughly forty thousand billion in Monopoly money — though we negotiated fiercely and kept the Sundbyberg coffee machine.”',
        sv: '”Att Bryssel tog våra 85 flaskhalsmiljarder till ett ställverk i Bayern är beklagligt — men efter stentuffa nattförhandlingar fick vi behålla kaffemaskinen i Sundbyberg, och vi skickar nu en mycket skarp fotnot.”',
      },
      speaker: {
        en: '— Late-Night Press Briefing in Brussels',
        sv: '— Nattlig pressträff utanför ministerrådet i Bryssel',
      },
    },
  ],

  won_campaign: [
    {
      quote: {
        en: '“Thanks entirely to our bold PowerPoint slides, our snowy vacuum-cleaner photo shoot, and our promise of ten imaginary reactors by 2043, the grid held 50.00 Hz all winter! Honestly, I don’t even know what those people in Sundbyberg do.”',
        sv: '”Tack vare regeringens kraftfulla PowerPoint-bilder, vårt historiska dammsugar-initiativ och löftet om tio nya reaktorer till år 2043 höll sig nätet på 50,00 Hz hela vintern! Ärligt talat vet jag inte ens vad folk i Sundbyberg gör.”',
      },
      speaker: {
        en: '— The Energy Minister, cutting a blue-and-yellow ribbon in front of 14 TV cameras',
        sv: '— Energiministern, klippande ett blågult band framför 14 TV-kameror',
      },
    },
    {
      quote: {
        en: '“We guarded the Swedish bottleneck billions so Brussels couldn’t get their mitts (‘lägga rabarber’) on them, we flattened the curve, and Sweden remains almost as Swedish as spaghetti!”',
        sv: '”Vi såg till att Bryssel inte fick lägga rabarber på våra flaskhalsmiljarder, vi plattade ut kurvan och det svenska stamnätet står starkare än spagetti!”',
      },
      speaker: {
        en: '— Victory Press Conference at Rosenbad (Sundbyberg was not invited)',
        sv: '— Segerpresskonferens på Rosenbad (kontrollrummet var inte bjudet)',
      },
    },
    {
      quote: {
        en: '“The opposition claimed winter would cause chaos — pure bickering (‘bara käbbel’)! The green folkhem delivered 50.00 Hz every single day, exactly as our 1952 copper wires intended.”',
        sv: '”Oppositionen påstod att det skulle bli elkris i vinter — men det var bara käbbel! Det gröna folkhemmet levererade 50,00 Hz hela vägen in i kaklet.”',
      },
      speaker: {
        en: '— Opposition Leader, Simultaneously Claiming Credit in Riksdagen',
        sv: '— Oppositionsledaren, som samtidigt tar åt sig hela äran i riksdagen',
      },
    },
  ],
};

export const DilemmaModal: React.FC<DilemmaModalProps> = ({
  dilemma,
  outcome,
  state,
  lang,
  onChoose,
  onRestart,
  onContinueEndless,
}) => {
  const [quoteIdx, setQuoteIdx] = useState(0);

  useEffect(() => {
    if (outcome !== 'playing' && outcome !== 'endless') {
      const pool = POLITICIAN_EXCUSES[outcome];
      setQuoteIdx(Math.floor(Math.random() * pool.length));
    }
  }, [outcome]);

  // 1. Crisis Dilemma Telex Popup
  if (dilemma && (outcome === 'playing' || outcome === 'endless')) {
    return (
      <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
        <div className="max-w-xl w-full scada-panel rounded-2xl border-2 border-amber-400/80 p-5 shadow-[0_0_50px_rgba(245,158,11,0.25)] space-y-4">
          <div className="flex items-center gap-2 text-amber-300 font-mono text-xs uppercase tracking-wider">
            <Radio className="w-4 h-4 animate-ping" />
            <span>{dilemma.sender[lang]}</span>
          </div>

          <h2 className="text-lg sm:text-xl font-extrabold text-white leading-snug">
            {dilemma.title[lang]}
          </h2>

          <p className="text-sm text-slate-300 leading-relaxed bg-slate-900/90 border border-slate-800 rounded-xl p-3.5">
            {dilemma.body[lang]}
          </p>

          <div className="space-y-2 pt-1">
            {dilemma.choices.map((ch, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => onChoose(ch)}
                className="w-full text-left p-3 rounded-xl border border-slate-700 bg-slate-900/90 hover:border-amber-400 hover:bg-slate-800/90 transition group cursor-pointer"
              >
                <div className="text-sm font-bold text-amber-200 group-hover:text-amber-100">
                  <span className="font-mono text-xs text-slate-400 mr-1.5">[{idx + 1}]</span>
                  {ch.label[lang]}
                </div>
                <div className="text-xs font-mono text-slate-400 mt-0.5">{ch.tooltip[lang]}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // 2. Game Over or Campaign Victory Modal (with 21+ Real-Inspired Swedish Politician Press Quotes!)
  if (outcome !== 'playing' && outcome !== 'endless') {
    const isWin = outcome === 'won_campaign';
    const quotePool = POLITICIAN_EXCUSES[outcome];
    const activeQuote = quotePool[quoteIdx % quotePool.length];

    const titleMap: Record<Exclude<GameOutcome, 'playing' | 'endless'>, { en: string; sv: string }> = {
      won_campaign: {
        en: 'SPRING THAW! YOU SURVIVED THE SWEDISH WINTER!',
        sv: 'VÅRFLODEN ÄR HÄR! DU RÄDDADE SVERIGES STAMNÄT!',
      },
      lost_blackout_low: {
        en: '49.00 Hz SYSTEM COLLAPSE — NATIONAL BLACKOUT!',
        sv: '49,00 Hz SYSTEMKOLLAPS — HELA SVERIGE SLOCKNADE!',
      },
      lost_blackout_high: {
        en: '51.00 Hz TURBINE TRIP — OVER-FREQUENCY CASCADE!',
        sv: '51,00 Hz ÖVERFREKVENS — TURBINERNA SNABBSTOPPADE!',
      },
      lost_fired_public: {
        en: 'FIRED ON LIVE TV BY THE ENERGY MINISTER!',
        sv: 'SPARKAD I DIREKTSÄNDNING AV ENERGIMINISTERN!',
      },
      lost_fired_eu: {
        en: 'ARRESTED BY EU ACER MARKET INSPECTORS!',
        sv: 'TVÅNGSFÖRVALTAD AV EU-KOMMISSIONEN I BRYSSEL!',
      },
    };

    const descMap: Record<Exclude<GameOutcome, 'playing' | 'endless'>, { en: string; sv: string }> = {
      won_campaign: {
        en: 'The snow is melting in Norrland, reservoirs are refilling, Skåne can stop burning parquet flooring, and Sundbyberg still sits on a glorious pile of bottleneck billions!',
        sv: 'Snön smälter i fjällen, vattenmagasinen fylls på, skåningarna slipper elda mer parkettgolv och i Sundbyberg glimrar fortfarande ett vackert berg av flaskhalsmiljarder!',
      },
      lost_blackout_low: {
        en: 'Demand crushed generation. Protection relays disconnected Sweden from Kiruna to Ystad. Even the King had to light tea candles at Drottningholm.',
        sv: 'Förbrukningen knäckte produktionen. Reläskydden kopplade bort hela landet från Kiruna till Ystad. Till och med kungen sitter med värmeljus på Drottningholm.',
      },
      lost_blackout_high: {
        en: 'Too much power on the wires! Transformer bushings popped like New Year fireworks while wind turbines spun into orbit.',
        sv: 'För mycket effekt i ledningarna! Transformatorerna small som nyårsraketer när vindkraften och vattenkraften tryckte nätet över 50,50 Hz.',
      },
      lost_fired_public: {
        en: 'After one too many 900-öre pasta dinners, peak-tariff shocks, and rolling brownouts, angry villa owners marched on Sundbyberg clutching their heat-pump invoices.',
        sv: 'Efter ännu en chocknota på kvartspris och släckta villakvarter tågade rasande villaägare mot Sundbyberg med sina effektavgiftsfakturor i högsta hugg.',
      },
      lost_fired_eu: {
        en: 'Brussels saw right through your "technical maintenance" on the export cables and confiscated your bottleneck account to build a transformer in Bavaria.',
        sv: 'Bryssel genomskådade ditt "tekniska underhåll" på utlandskablarna och beslagtog hela flaskhalskassan för att bygga ett ställverk i Bayern.',
      },
    };

    return (
      <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
        <div
          className={`max-w-xl w-full scada-panel rounded-2xl border-2 p-5 sm:p-6 space-y-3.5 ${
            isWin
              ? 'border-emerald-400 shadow-[0_0_50px_rgba(16,185,129,0.25)]'
              : 'border-rose-500 shadow-[0_0_50px_rgba(244,63,94,0.25)]'
          }`}
        >
          <div className="flex items-center gap-3">
            {isWin ? (
              <Award className="w-9 h-9 text-emerald-400 shrink-0" />
            ) : (
              <AlertOctagon className="w-9 h-9 text-rose-400 shrink-0" />
            )}
            <h2 className="text-lg sm:text-xl font-extrabold text-white">{titleMap[outcome][lang]}</h2>
          </div>

          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">{descMap[outcome][lang]}</p>

          {/* OFFICIAL SWEDISH POLITICIAN PRESS CONFERENCE EXCUSE */}
          <div className="rounded-xl border border-amber-400/50 bg-amber-950/25 p-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                <MessageSquareQuote className="w-3.5 h-3.5" />
                {isWin
                  ? lang === 'sv'
                    ? 'OFFICIELL PRESSKONFERENS FRÅN ROSENBAD (TAR ÅT SIG ÄRAN):'
                    : 'OFFICIAL ROSENBAD PRESS BRIEFING (TAKING ALL CREDIT):'
                  : lang === 'sv'
                    ? 'OFFICIELL POLITISK BORTFÖRKLARING TILL SVENSKA FOLKET:'
                    : 'OFFICIAL POLITICAL EXPLANATION TO THE SWEDISH PUBLIC:'}
              </span>

              {quotePool.length > 1 && (
                <button
                  type="button"
                  onClick={() => setQuoteIdx((i) => (i + 1) % quotePool.length)}
                  className="px-2 py-0.5 rounded bg-slate-900/90 border border-amber-500/40 hover:border-amber-300 text-[10px] font-mono text-amber-200 flex items-center gap-1 cursor-pointer shrink-0"
                  title={lang === 'sv' ? 'Nästa bortförklaring' : 'Next political excuse'}
                >
                  <RefreshCw className="w-2.5 h-2.5" />
                  <span>
                    {lang === 'sv'
                      ? `Ny bortförklaring (${(quoteIdx % quotePool.length) + 1}/${quotePool.length})`
                      : `Next Excuse (${(quoteIdx % quotePool.length) + 1}/${quotePool.length})`}
                  </span>
                </button>
              )}
            </div>

            <blockquote className="text-xs sm:text-[13px] italic text-amber-100 leading-relaxed">
              {activeQuote.quote[lang]}
            </blockquote>
            <div className="text-[11px] font-semibold text-amber-300/90 text-right">
              {activeQuote.speaker[lang]}
            </div>
          </div>

          {/* Satirical Scorecard */}
          <div className="grid grid-cols-4 gap-2 bg-slate-900/90 border border-slate-800 rounded-xl p-3 font-mono text-xs">
            <div>
              <div className="text-[10px] text-slate-400 font-sans">
                {lang === 'sv' ? 'Flaskhalskassa' : 'Vault'}
              </div>
              <div className="text-amber-300 font-bold text-sm">{state.bottleneckMdr.toFixed(1)} Mdr</div>
            </div>
            <div>
              <div className="text-[10px] text-slate-400 font-sans">
                {lang === 'sv' ? 'Folket' : 'Approval'}
              </div>
              <div className="text-emerald-300 font-bold text-sm">{state.publicApproval.toFixed(0)}%</div>
            </div>
            <div>
              <div className="text-[10px] text-slate-400 font-sans">
                {lang === 'sv' ? 'Karlshamn-olja' : 'Oil Burned'}
              </div>
              <div className="text-orange-300 font-bold text-sm">
                {(state.oilBurnedLiters / 1000).toFixed(0)}k L
              </div>
            </div>
            <div>
              <div className="text-[10px] text-slate-400 font-sans">
                {lang === 'sv' ? 'Magasin' : 'Hydro'}
              </div>
              <div className="text-sky-300 font-bold text-sm">{state.hydroReservoirPct}%</div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5 pt-1">
            {isWin && (
              <button
                type="button"
                onClick={onContinueEndless}
                className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
              >
                <InfinityIcon className="w-4 h-4" />
                {lang === 'sv' ? 'Fortsätt i Evigt Skift' : 'Continue in Endless Shift'}
              </button>
            )}
            <button
              type="button"
              onClick={onRestart}
              className="flex-1 py-2.5 px-4 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              {lang === 'sv' ? 'Starta Nytt Vinterskift' : 'Start New Winter Shift'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
};
