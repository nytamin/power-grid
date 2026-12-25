import React, { useEffect, useState } from 'react';
import {
  AlertOctagon,
  Award,
  Check,
  Infinity as InfinityIcon,
  MessageSquareQuote,
  Radio,
  RefreshCw,
  RotateCcw,
  X,
} from 'lucide-react';
import { evaluateCampaignGoals } from '../engine/simulation';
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
        en: '— Former Minister of Communications, dusting off a 1996 classic',
        sv: '— Fd kommunikationsministern (uppdaterad 1996-klassiker)',
      },
    },
    {
      quote: {
        en: '“Every kilowatt-hour counts. For months we promised to flatten the curve — and tonight we flattened the curve all the way down to a crisp, horizontal 0.00 megawatts nationwide.”',
        sv: '”Varje kilowattimme räknas. Vi sa att vi skulle platta ut och plana ut kurvan — och inatt har vi plattat ut kurvan helt perfekt till 0,00 megawatt i hela konungariket.”',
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
        en: '“Complaining that the fridge thawed and commuter trains stopped for three weeks — that is pure bickering (‘bara käbbel’). I urge the Swedish people to open your hearts, and put your frozen peas out on the balcony.”',
        sv: '”Att gnälla över att frysen har tinat och pendeltågen står stilla — det är bara käbbel. Nu ber jag svenska folket att öppna era hjärtan, och ställa ut frysvarorna i snödrivan på balkongen.”',
      },
      speaker: {
        en: '— Bipartisan Crisis Appeal in Riksdagen',
        sv: '— Blocköverskridande vädjan i riksdagens talarstol',
      },
    },
    {
      quote: {
        en: '“We take this total darkness very, very seriously. Remember: our 1952 trunk grid is the most Swedish thing we have — it is almost as Swedish as spaghetti.”',
        sv: '”Vi tar det här mörkret på mycket stort allvar. Vi får aldrig glömma att vårt stamnät från 1952 är det svenskaste vi har — det är nästan lika svenskt som spagetti.”',
      },
      speaker: {
        en: '— Economic Spokesperson on P1 Studio Ett (via crank radio)',
        sv: '— Ekonomisk talesperson i Studio Ett (utsänt via vevradio)',
      },
    },
    {
      quote: {
        en: '“We need people who understand power capacity (‘effekt’), not just energy (‘el’). Right now we have plenty of theoretical energy in a 2045 binder, we simply lacked 2,400 megawatts of Tuesday afternoon.”',
        sv: '”Vi behöver folk som förstår effekt och inte bara el. Vi har hur mycket fantastisk el som helst i en pärm för år 2045 — vi saknade bara lite effekt just den här tisdagen.”',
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
        en: '“Frankly, I view exploding transformers as a massive sign of Swedish strength. We produced so terribly much premium green electricity that the wires burst with pride. Surely 51.4 Hertz is nearly three percent better than 50?”',
        sv: '”Jag ser ärligt talat det här som ett enormt styrkebesked. Vi producerade så fruktansvärt mycket svensk kvalitetsel att transformatorerna sprack av stolthet. Dessutom måste väl 51,4 Hertz vara nästan tre procent bättre än 50?”',
      },
      speaker: {
        en: '— Chair of the Industry Committee, in front of a smoking 400 kV substation',
        sv: '— Näringsutskottets ordförande, framför ett rykande 400 kV-ställverk',
      },
    },
    {
      quote: {
        en: '“According to my calculations, replacing these melted 400 kV transformers will cost roughly four hundred thousand euros... which corresponds to forty thousand billion Swedish kronor.”',
        sv: '”Enligt mina beräkningar kostar de här smälta transformatorerna ungefär fyra hundra tusen euro... vilket motsvarar ungefär fyrtio tusen miljarder svenska kronor.”',
      },
      speaker: {
        en: '— Member of Parliament, repeating Sweden’s most iconic currency conversion',
        sv: '— Riksdagsledamot i talarstolen (klassisk valutaomräkning)',
      },
    },
    {
      quote: {
        en: '“There has to be some bloody order (‘någon jävla ordning’) in an alternating-current grid. The wind blew irresponsibly fast without a municipal permit, and we have summoned the low-pressure front for talks.”',
        sv: '”Någon jävla ordning får det ändå vara i ett växelströmsnät. Vinden blåste oansvarigt fort helt utan kommunalt tillstånd, och vi har kallat upp lågtrycket till departementet.”',
      },
      speaker: {
        en: '— Senior Party Strategist on Ekot',
        sv: '— Partisekreterare i Lördagsintervjun',
      },
    },
    {
      quote: {
        en: '“We wanted to double Sweden’s electricity production by 2045 — nobody told us you weren’t supposed to double it all between 14:15 and 14:17 on a windy Wednesday.”',
        sv: '”Vi sa att vi skulle fördubbla svensk elproduktion till år 2045 — ingen sa att man inte fick fördubbla hela rasket mellan kl 14:15 och 14:17 en blåsig onsdag.”',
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
        en: '“I understand a 48,000 SEK electricity bill for a two-room flat in Malmö may feel ‘a bit steep’, but if you quit coffee, sell the labrador, and move into a root cellar, our 14.50 SEK subsidy is hardly coffee money.”',
        sv: '”Jag förstår att en elräkning på 48 000 kronor för en tvåa i Malmö kan kännas ’lite saftig’, men slutar man med kaffe, säljer labradoren och flyttar ner i jordkällaren så är vårt elstöd på 14,50 kr inte direkt kaffepengar.”',
      },
      speaker: {
        en: '— The Energy Minister, five seconds before dismissing you on live TV',
        sv: '— Energiministern, fem sekunder innan du fick sparken i direktsändning',
      },
    },
    {
      quote: {
        en: '“Everyone demands cheap baseload power, yet today I haven’t seen a single villa owner raise their hand, pull out their wallet, and build a nuclear reactor in their own carport. Anyway, we replaced the operator in Sundbyberg.”',
        sv: '”Alla ropar efter billig baskraft, men idag har jag inte sett en enda villaägare räcka upp handen, plocka fram plånboken och bygga ett kärnkraftverk i sin egen carport. Men nu har vi i alla fall bytt ut kontrollrumschefen.”',
      },
      speaker: {
        en: '— Former Energy & Digitalization Minister on Morning TV',
        sv: '— Fd energi- och digitaliseringsministern i morgonsoffan',
      },
    },
    {
      quote: {
        en: '“He who is in debt to his grid company is not free. That is why we kept 90 billion SEK safely locked inside Svenska kraftnät’s vault so households wouldn’t accidentally spend it on vacuuming.”',
        sv: '”Den som är satt i elnäts-skuld är icke fri. Därför låste vi för säkerhets skull in 90 miljarder på Svenska kraftnäts konto så att hushållen inte skulle slösa bort dem på att dammsuga i onödan.”',
      },
      speaker: {
        en: '— Elder Statesman from His Manor in Sörmland',
        sv: '— Fd statsminister från sin herrgård i Sörmland',
      },
    },
    {
      quote: {
        en: '“Southern electricity isn’t expensive — people in Skåne simply haven’t embraced the joy of wearing three layers of wool long-johns while eating lukewarm falukorv. Still, to show resolve, Sundbyberg has been sacked.”',
        sv: '”Sydsvensk el är inte alls dyr — skåningarna har bara inte upptäckt glädjen i att bära tre lager ullunderställ till ljummen falukorv. Men för att visa handlingskraft har vi nu avskedat Sundbyberg.”',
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
        en: '“What we told the European Commission was crystal clear: Do not get your mitts on (‘lägg inte rabarber på’) Swedish bottleneck billions. Unfortunately, Brussels brought a bigger rhubarb basket.”',
        sv: '”Det vi sa till EU-kommissionen var glasklart: Lägg inte rabarber på svenska flaskhalsintäkter. Tyvärr visade det sig att Bryssel hade med sig en betydligt större rabarberkorg.”',
      },
      speaker: {
        en: '— The Prime Minister, after ACER froze SVK’s bank account',
        sv: '— Statsministern i riksdagens frågestund efter EU:s tvångsförvaltning',
      },
    },
    {
      quote: {
        en: '“Sweden has not broken EU electricity rules. Our electrons merely paused at the border in Ystad for routine passport control. Swedes shouldn’t depend on continental markets just to heat a sauna.”',
        sv: '”Sverige har inte alls brutit mot EU:s elmarknadsregler. Våra elektroner stannade bara i Ystad för en helt vanlig passkontroll. Bryssel saknar tyvärr all känsla för svensk lagom-export.”',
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

  lost_bankrupt: [
    {
      quote: {
        en: '“Wait — Svenska kraftnät lost fifteen billion kronor trying to subsidize cheap electricity? According to my pocket calculator that is roughly forty thousand billion euros... or possibly twelve kronor.”',
        sv: '”Vänta nu — har Svenska kraftnät gjort slut på femton miljarder för att pressa ner elpriset? Enligt min miniräknare motsvarar det ungefär fyrtio tusen miljarder euro... eller eventuellt tolv kronor.”',
      },
      speaker: {
        en: '— Finance Committee Spokesperson, holding the Riksrevisionen audit upside down',
        sv: '— Finansutskottets talesperson, med Riksrevisionens rapport upp och ner',
      },
    },
    {
      quote: {
        en: '“Technically, Sweden did not go bankrupt. We simply transferred our entire national bottleneck treasury to Danish wind brokers and Blekinge bunker-oil suppliers as an act of Nordic generosity.”',
        sv: '”Tekniskt sett gick inte Svenska kraftnät i konkurs. Vi bara omfördelade hela vår flaskhalskassa till danska elhandlare och tjockoljeleverantörer i Blekinge som en gest av nordisk solidaritet.”',
      },
      speaker: {
        en: '— The Finance Minister at Rosenbad, cancelling the Sundbyberg fika budget',
        sv: '— Finansministern på Rosenbad, efter att ha dragit in kaffebudgeten i Sundbyberg',
      },
    },
    {
      quote: {
        en: '“The citizens got wonderfully cheap pasta water in Malmö all November! True, the Riksgälden credit card melted in January, but you cannot put a price tag on a lukewarm radiator.”',
        sv: '”Hushållen fick fantastiskt billigt makaronvatten i Malmö hela november. Visst smälte statens kreditkort hos Riksgälden i januari, men man kan faktiskt inte sätta ett pris på ljumma element.”',
      },
      speaker: {
        en: '— Outgoing Energy Minister, handing the keys to the National Debt Office',
        sv: '— Avgående energiminister, vid nyckelöverlämningen till Riksgälden',
      },
    },
    {
      quote: {
        en: '“Paying wind farms not to spin while burning 70,000 liters of oil per tick in Karlshamn sounded bold in our PowerPoint slide. In retrospect, a spreadsheet might have helped.”',
        sv: '”Att betala vindkraftverk för att stå stilla samtidigt som vi eldade 70 000 liter olja per tick i Karlshamn lät djärvt i vår PowerPoint. I efterhand hade kanske ett Excel-ark varit bra.”',
      },
      speaker: {
        en: '— State Secretary of Enterprise, departing for a consulting role',
        sv: '— Statssekreterare på näringsdepartementet, på väg till konsultbranschen',
      },
    },
  ],

  won_campaign: [
    {
      quote: {
        en: '“Thanks entirely to our PowerPoint slides, our snowy vacuum-cleaner photo shoot, and our promise of ten imaginary reactors by 2043, the grid held 50.00 Hz all winter. Honestly, I don’t even know what those people in Sundbyberg do.”',
        sv: '”Tack vare regeringens PowerPoint-bilder, vårt historiska dammsugar-initiativ och löftet om tio nya reaktorer till år 2043 höll sig nätet på 50,00 Hz hela vintern. Ärligt talat vet jag inte ens vad folk i Sundbyberg gör.”',
      },
      speaker: {
        en: '— The Energy Minister, cutting a ribbon in front of 14 TV cameras',
        sv: '— Energiministern, klippande ett blågult band framför 14 TV-kameror',
      },
    },
    {
      quote: {
        en: '“We guarded the Swedish bottleneck billions so Brussels couldn’t get their mitts (‘lägga rabarber’) on them, we flattened the curve, and Sweden remains almost as Swedish as spaghetti.”',
        sv: '”Vi såg till att Bryssel inte fick lägga rabarber på våra flaskhalsmiljarder, vi plattade ut kurvan och det svenska stamnätet står starkare än spagetti.”',
      },
      speaker: {
        en: '— Victory Press Conference at Rosenbad (Sundbyberg was not invited)',
        sv: '— Segerpresskonferens på Rosenbad (kontrollrummet var inte bjudet)',
      },
    },
    {
      quote: {
        en: '“The opposition claimed winter would cause chaos — pure bickering (‘bara käbbel’). The green folkhem delivered 50.00 Hz every single day, right as our 1952 copper wires intended.”',
        sv: '”Oppositionen påstod att det skulle bli elkris i vinter — men det var bara käbbel. Det gröna folkhemmet levererade 50,00 Hz hela vägen in i kaklet.”',
      },
      speaker: {
        en: '— Opposition Leader, simultaneously claiming credit in Riksdagen',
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

  // 1. Crisis Dilemma Telex Dispatch Modal
  if (dilemma && (outcome === 'playing' || outcome === 'endless')) {
    return (
      <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
        <div className="max-w-xl w-full desk-panel border-[#eab308]/50 p-6 space-y-4 animate-desk-enter">
          <div className="flex items-center gap-2 text-xs font-mono text-[#a1a1a6]">
            <span className="w-2 h-2 rounded-full bg-[#eab308] shrink-0" />
            <Radio className="w-4 h-4 stroke-[1.5] text-[#85858b] shrink-0" />
            <span>{dilemma.sender[lang]}</span>
          </div>

          <h2 className="text-lg font-semibold text-[#ededed] leading-snug">
            {dilemma.title[lang].replace(/!+/g, '')}
          </h2>

          <p className="text-sm text-[#a1a1a6] leading-relaxed desk-card p-4">
            {dilemma.body[lang]}
          </p>

          <div className="space-y-2 pt-1">
            {dilemma.choices.map((ch, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => onChoose(ch)}
                className="w-full text-left p-3 rounded-[10px] border border-white/[0.1] bg-[#19191b] hover:border-[#eab308]/60 hover:bg-[#232325] active:scale-[0.99] transition-[transform,background-color,border-color] duration-150 ease-desk flex items-start gap-3 cursor-pointer"
              >
                <kbd className="desk-keycap mt-0.5 shrink-0">{idx + 1}</kbd>
                <div className="min-w-0">
                  <div className="text-sm font-medium text-[#ededed]">
                    {ch.label[lang].replace(/!+/g, '')}
                  </div>
                  <div className="text-xs font-mono text-[#85858b] mt-1">
                    {ch.tooltip[lang].replace(/!+/g, '')}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // 2. Shift Outcome Modal (Campaign Victory or Grid Failure + 21 Swedish Politician Press Briefings)
  if (outcome !== 'playing' && outcome !== 'endless') {
    const isWin = outcome === 'won_campaign';
    const quotePool = POLITICIAN_EXCUSES[outcome];
    const activeQuote = quotePool[quoteIdx % quotePool.length];
    const evaluation = evaluateCampaignGoals(state);

    const titleMap: Record<
      Exclude<GameOutcome, 'playing' | 'endless'>,
      { en: string; sv: string }
    > = {
      won_campaign: {
        en: 'Spring thaw — you held the Swedish grid through winter',
        sv: 'Vårfloden är här — du höll Sveriges stamnät genom vintern',
      },
      lost_blackout_low: {
        en: '49.00 Hz system collapse — national blackout',
        sv: '49,00 Hz systemkollaps — hela stamnätet slocknade',
      },
      lost_blackout_high: {
        en: '51.00 Hz over-frequency — synchronous turbine trip',
        sv: '51,00 Hz överfrekvens — turbinerna snabbstoppade',
      },
      lost_fired_public: {
        en: 'Dismissed live on evening television by the Energy Minister',
        sv: 'Avskedad i direktsändning av energiministern',
      },
      lost_fired_eu: {
        en: 'Placed under EU ACER market administration',
        sv: 'Tvångsförvaltad av EU:s tillsynsmyndighet ACER',
      },
      lost_bankrupt: {
        en: 'Treasury insolvent — Riksrevisionen receivership',
        sv: 'Kassan tömd (-15 Mdr) — Riksrevisionen tar över driften',
      },
    };

    const descMap: Record<
      Exclude<GameOutcome, 'playing' | 'endless'>,
      { en: string; sv: string }
    > = {
      won_campaign: {
        en: 'Snowmelt is refilling northern reservoirs, Skåne can stop burning parquet flooring, and Sundbyberg kept the lights on from Kiruna to Ystad.',
        sv: 'Snösmältningen fyller magasinen i norr, skåningarna slipper elda mer parkettgolv och Sundbyberg höll Sverige upplyst från Kiruna till Ystad.',
      },
      lost_blackout_low: {
        en: 'Demand overwhelmed generation. Under-frequency relays disconnected Sweden from Kiruna to Ystad while tea candles were lit across Drottningholm.',
        sv: 'Förbrukningen översteg produktionen. Reläskydden kopplade bort landet från Kiruna till Ystad medan värmeljusen tändes på Drottningholm.',
      },
      lost_blackout_high: {
        en: 'Unchecked surplus generation drove the grid past 50.50 Hz until substation protection tripped across every regional busbar.',
        sv: 'Okontrollerad överproduktion tryckte nätet förbi 50,50 Hz tills ställverkens överfrekvensskydd löste ut över hela landet.',
      },
      lost_fired_public: {
        en: 'After one too many 900-öre pasta dinners, peak-tariff surcharges, and rolling feeder cuts, angry homeowners marched on Sundbyberg clutching their invoices.',
        sv: 'Efter ännu en kvartsprisnota och släckta villakvarter tågade villaägarna mot Sundbyberg med sina effektavgiftsfakturor i högsta hugg.',
      },
      lost_fired_eu: {
        en: 'Brussels saw right through your "technical maintenance" on the export cables and requisitioned the bottleneck account to finance a substation in Bavaria.',
        sv: 'Bryssel genomskådade ditt "tekniska underhåll" på utlandskablarna och tog över flaskhalskontot för att finansiera ett ställverk i Bayern.',
      },
      lost_bankrupt: {
        en: 'Overproduction dumping, emergency peakers, and balancing payouts pushed Svenska kraftnät past the -15 Mdr SEK Riksgälden credit ceiling.',
        sv: 'Överproduktion, nödolja och stödtjänstnotor tryckte Svenska kraftnät under Riksgäldens kreditgräns på -15 Mdr kr.',
      },
    };

    return (
      <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
        <div
          className={`max-w-xl w-full max-h-[92vh] overflow-y-auto desk-scroll desk-panel p-6 space-y-4 animate-desk-enter ${
            isWin ? 'border-[#4ade80]/45' : 'border-[#f87171]/45'
          }`}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`w-9 h-9 rounded-[8px] border flex items-center justify-center shrink-0 ${
                  isWin
                    ? 'bg-[#4ade80]/12 border-[#4ade80]/35 text-[#4ade80]'
                    : 'bg-[#f87171]/12 border-[#f87171]/35 text-[#f87171]'
                }`}
              >
                {isWin ? (
                  <Award className="w-4 h-4 stroke-[1.5]" />
                ) : (
                  <AlertOctagon className="w-4 h-4 stroke-[1.5]" />
                )}
              </div>
              <h2 className="text-lg font-semibold text-[#ededed] leading-snug">
                {titleMap[outcome][lang]}
              </h2>
            </div>

            {/* Operator Shift Grade */}
            <div className="shrink-0 px-3 py-1 rounded-[8px] bg-[#19191b] border border-white/[0.14] text-center">
              <div className="text-[11px] text-[#85858b] leading-none">
                {lang === 'sv' ? 'Betyg' : 'Grade'}
              </div>
              <div
                className={`font-mono text-lg font-semibold leading-tight ${
                  evaluation.grade === 'S' || evaluation.grade === 'A'
                    ? 'text-[#4ade80]'
                    : evaluation.grade === 'B' || evaluation.grade === 'C'
                      ? 'text-[#eab308]'
                      : 'text-[#f87171]'
                }`}
              >
                {evaluation.grade}
              </div>
            </div>
          </div>

          <p className="text-sm text-[#a1a1a6] leading-relaxed">{descMap[outcome][lang]}</p>

          {/* 4 Winter Mandate Goals Checklist */}
          <div className="desk-card p-3 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-[#ededed]">
                {lang === 'sv' ? 'Vintermandatets mål' : 'Winter shift mandate'}
              </span>
              <span className="font-mono text-[11px] text-[#a1a1a6]">
                {evaluation.metCount}/4 {lang === 'sv' ? 'uppfyllda' : 'achieved'}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {evaluation.goals.map((g) => (
                <div
                  key={g.id}
                  className="bg-[#141415] border border-white/[0.06] rounded-[8px] px-3 py-2 flex items-center justify-between gap-2 text-xs"
                >
                  <div className="flex items-center gap-2 min-w-0">
                    {g.met ? (
                      <Check className="w-4 h-4 stroke-[1.5] text-[#4ade80] shrink-0" />
                    ) : (
                      <X className="w-4 h-4 stroke-[1.5] text-[#85858b] shrink-0" />
                    )}
                    <div className="min-w-0">
                      <div className="text-[#ededed] font-medium truncate">{g.label[lang]}</div>
                      <div className="text-[11px] text-[#85858b] truncate">{g.target[lang]}</div>
                    </div>
                  </div>
                  <span
                    className={`font-mono text-[11px] font-medium shrink-0 ${
                      g.met ? 'text-[#4ade80]' : 'text-[#a1a1a6]'
                    }`}
                  >
                    {g.currentText}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Official Rosenbad / Political Press Briefing */}
          <div className="desk-card p-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-[#a1a1a6] flex items-center gap-2">
                <MessageSquareQuote className="w-4 h-4 stroke-[1.5] text-[#85858b]" />
                <span>
                  {isWin
                    ? lang === 'sv'
                      ? 'Presskonferens från Rosenbad'
                      : 'Official Rosenbad press briefing'
                    : lang === 'sv'
                      ? 'Politisk förklaring till allmänheten'
                      : 'Official political statement to the public'}
                </span>
              </span>

              {quotePool.length > 1 && (
                <button
                  type="button"
                  onClick={() => setQuoteIdx((i) => (i + 1) % quotePool.length)}
                  className="h-7 px-3 rounded-[6px] bg-[#232325] border border-white/[0.1] hover:border-white/[0.22] text-[11px] font-mono text-[#a1a1a6] hover:text-[#ededed] flex items-center gap-2 transition-colors duration-150 ease-desk cursor-pointer shrink-0"
                  title={lang === 'sv' ? 'Visa nästa uttalande' : 'Show next statement'}
                >
                  <RefreshCw className="w-4 h-4 stroke-[1.5]" />
                  <span>
                    {lang === 'sv'
                      ? `Nästa (${(quoteIdx % quotePool.length) + 1}/${quotePool.length})`
                      : `Next (${(quoteIdx % quotePool.length) + 1}/${quotePool.length})`}
                  </span>
                </button>
              )}
            </div>

            <blockquote className="text-[13px] text-[#ededed] leading-relaxed pl-3 border-l-2 border-[#eab308]/60">
              {activeQuote.quote[lang]}
            </blockquote>
            <div className="text-xs text-[#85858b] text-right">{activeQuote.speaker[lang]}</div>
          </div>

          {/* Shift Telemetry Scorecard */}
          <div className="desk-well px-2 py-3 grid grid-cols-4 divide-x divide-white/[0.08]">
            <div className="px-3">
              <div className="text-[11px] text-[#85858b]">
                {lang === 'sv' ? 'Slutkassa' : 'Vault'}
              </div>
              <div
                className={`font-mono text-sm font-medium mt-0.5 ${
                  state.bottleneckMdr < 0 ? 'text-[#f87171]' : 'text-[#eab308]'
                }`}
              >
                {state.bottleneckMdr.toFixed(1)} Mdr
              </div>
            </div>
            <div className="px-3">
              <div className="text-[11px] text-[#85858b]">
                {lang === 'sv' ? 'Överprod-nota' : 'Overprod cost'}
              </div>
              <div className="font-mono text-sm font-medium text-[#ededed] mt-0.5">
                {state.metrics.totalOverprodCostMdr.toFixed(1)} Mdr
              </div>
            </div>
            <div className="px-3">
              <div className="text-[11px] text-[#85858b]">
                {lang === 'sv' ? 'Snitt SE4' : 'Avg SE4'}
              </div>
              <div className="font-mono text-sm font-medium text-[#ededed] mt-0.5">
                {evaluation.avgSe4PriceOre} öre
              </div>
            </div>
            <div className="px-3">
              <div className="text-[11px] text-[#85858b]">
                {lang === 'sv' ? 'Folket' : 'Public'}
              </div>
              <div className="font-mono text-sm font-medium text-[#ededed] mt-0.5">
                {state.publicApproval.toFixed(0)}%
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            {isWin && (
              <button
                type="button"
                onClick={onContinueEndless}
                className="flex-1 h-10 px-4 rounded-[8px] bg-[#232325] border border-white/[0.14] hover:border-white/[0.26] text-[#ededed] font-medium text-xs flex items-center justify-center gap-2 transition-colors duration-150 ease-desk cursor-pointer"
              >
                <InfinityIcon className="w-4 h-4 stroke-[1.5]" />
                <span>{lang === 'sv' ? 'Fortsätt i evigt skift' : 'Continue endless shift'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onRestart}
              className="flex-1 h-10 px-4 rounded-[8px] bg-[#ededed] hover:bg-white text-[#0f0f10] font-medium text-xs flex items-center justify-center gap-2 transition-colors duration-150 ease-desk cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 stroke-[1.5]" />
              <span>{lang === 'sv' ? 'Starta nytt vinterskift' : 'Start new winter shift'}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
};
