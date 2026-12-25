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
        en: '“We have been naive about the fact that electricity actually has to be manufactured the exact same second someone puts bread in the toaster. I am appointing a parliamentary commission to investigate the laws of physics — final report expected Easter 2034.”',
        sv: '”Vi har varit naiva inför att elektricitet faktiskt måste tillverkas exakt samma sekund som någon stoppar brödet i brödrosten. Jag tillsätter nu en parlamentarisk utredning av fysikens lagar — slutbetänkande väntas till påsk år 2034.”',
      },
      speaker: {
        en: '— The Prime Minister, holding a flashlight at Rosenbad',
        sv: '— Statsministern, på presskonferens i ficklampssken på Rosenbad',
      },
    },
    {
      quote: {
        en: '“Technically Sweden does not have a power outage at all — we are simply enjoying 100% fossil-free darkness-rest across all four bidding zones. And remember: nuclear power remains the heart, lungs, and spleen of the grid, even when everything is pitch black.”',
        sv: '”Tekniskt sett har Sverige inte alls strömavbrott — vi har bara 100 procent fossilfri mörkervila i samtliga fyra elområden. Och kom ihåg att kärnkraften är hjärtat, lungorna och mjälten i elsystemet, även när allt är helt kolsvart.”',
      },
      speaker: {
        en: '— The Energy Minister, holding a cordless vacuum cleaner and a lukewarm falukorv',
        sv: '— Energiministern, hållande en sladdlös dammsugare och en ljummen falukorv',
      },
    },
    {
      quote: {
        en: '“We simply did not see it coming. Who could possibly have predicted that Swedes would want both indoor heating AND the lights on in January? Honestly, it is the previous government’s fault that winter happened again this year.”',
        sv: '”Vi såg det inte komma. Vem i hela världen kunde ana att svenskarna skulle vilja ha både värme inomhus OCH tända lampor mitt i januari? Det är uppenbart förra regeringens fel att det blev vinter i år igen.”',
      },
      speaker: {
        en: '— Emergency Parliament Briefing (broadcast nationwide via hand-crank radio)',
        sv: '— Krispresskonferens i Riksdagen (utsänd via vevradio)',
      },
    },
  ],
  lost_blackout_high: [
    {
      quote: {
        en: '“Frankly, I view this blackout as a massive sign of Swedish strength! We produced so terribly much premium green electricity that the transformers burst with national pride. Besides, surely 51.4 Hertz is almost three percent better than 50?”',
        sv: '”Jag ser ärligt talat det här som ett enormt styrkebesked! Vi producerade så fruktansvärt mycket svensk kvalitetsel att transformatorerna sprack av stolthet. Dessutom måste väl 51,4 Hertz ändå vara nästan tre procent bättre än 50?”',
      },
      speaker: {
        en: '— Chair of the Industry Committee, standing in front of a smoking 400 kV substation',
        sv: '— Näringsutskottets ordförande, framför ett rykande 400 kV-ställverk',
      },
    },
    {
      quote: {
        en: '“The wind blew irresponsibly fast tonight, completely without municipal permit approval or respect for the Swedish Model. We are summoning the Atlantic low-pressure system to the ministry on Monday for a stern dialogue.”',
        sv: '”Vinden blåste helt enkelt oansvarigt fort ikväll, helt utan förankring i kommunfullmäktige eller hänsyn till den svenska modellen. Vi har kallat upp lågtrycket till departementet på måndag för ett allvarligt samtal.”',
      },
      speaker: {
        en: '— The Climate & Environment Minister on morning TV',
        sv: '— Klimat- och miljöministern i Morgonstudion',
      },
    },
  ],
  lost_fired_public: [
    {
      quote: {
        en: '“I understand a 48,000 SEK electricity bill for a two-room flat in Malmö may feel ‘a bit steep’, but if you quit drinking coffee, sell the golden retriever, and move into an unheated root cellar, our 14.50 SEK subsidy is hardly coffee money!”',
        sv: '”Jag har full förståelse för att en elräkning på 48 000 kronor för en tvåa i Malmö kan upplevas som ’lite saftig’, men om man slutar dricka kaffe, säljer labradoren och flyttar ner i jordkällaren så är vårt elstöd på 14,50 kr inte direkt kaffepengar!”',
      },
      speaker: {
        en: '— The Energy Minister, five seconds before firing you on live TV',
        sv: '— Energiministern, fem sekunder innan du fick sparken i direktsändning',
      },
    },
    {
      quote: {
        en: '“Electricity in southern Sweden isn’t actually expensive — households in Skåne just haven’t discovered the cozy mindfulness of wearing three layers of wool long-johns while eating cold falukorv. Still, to show leadership, we have fired the operator in Sundbyberg!”',
        sv: '”Elen i södra Sverige är egentligen inte dyr — skåningarna har bara inte upptäckt den mysiga gemenskapen i att bära tre lager ullunderställ till kall falukorv. Men för att visa handlingskraft sparkar vi nu operatören i Sundbyberg!”',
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
        en: '“Sweden has not violated EU market rules at all! Our electrons simply paused at the border in Ystad for routine passport control. Brussels completely lacks cultural sensitivity toward Swedish ‘lagom’ exports!”',
        sv: '”Sverige har inte alls brutit mot några EU-regler! Våra elektroner stannade bara till vid gränsen i Ystad för en helt vanlig passkontroll. Bryssel saknar tyvärr helt förståelse för svensk lagom-export!”',
      },
      speaker: {
        en: '— Sweden’s EU Minister, while escorted out by ACER market inspectors',
        sv: '— Sveriges EU-minister, under bortforsling av ACER:s marknadsinspektörer',
      },
    },
    {
      quote: {
        en: '“That Brussels confiscated our 85 billion SEK bottleneck account to build a transformer in Bavaria is regrettable, though we negotiated fiercely and got to keep the Sundbyberg coffee machine. We will respond with a very sternly worded footnote.”',
        sv: '”Att Bryssel beslagtog våra 85 miljarder i flaskhalskassan för att bygga ett ställverk i Bayern är beklagligt, men efter hårda förhandlingar fick vi behålla kaffemaskinen i Sundbyberg. Vi kommer att svara med en mycket skarpt formulerad fotnot.”',
      },
      speaker: {
        en: '— Press Briefing at Sweden’s Permanent Representation in Brussels',
        sv: '— Pressträff på Sveriges EU-representation i Bryssel',
      },
    },
  ],
  won_campaign: [
    {
      quote: {
        en: '“Thanks entirely to the Government’s bold PowerPoint slides, our snowy vacuum-cleaner campaign, and our promise of ten imaginary reactors by 2043, the grid stayed at 50.00 Hz all winter! Honestly, I’m not even sure what those people in Sundbyberg do all day.”',
        sv: '”Tack vare regeringens kraftfulla PowerPoint-bilder, vårt historiska dammsugar-initiativ och löftet om tio nya reaktorer till år 2043 höll sig nätet på 50,00 Hz hela vintern! Ärligt talat vet jag inte ens vad folk i Sundbyberg gör om dagarna.”',
      },
      speaker: {
        en: '— The Energy Minister, cutting a blue-and-yellow ribbon in front of 14 TV cameras',
        sv: '— Energiministern, klippande ett blågult band framför 14 TV-kameror',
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
                  → {ch.label[lang]}
                </div>
                <div className="text-xs font-mono text-slate-400 mt-0.5">{ch.tooltip[lang]}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // 2. Game Over or Campaign Victory Modal (with Official Swedish Politician Press Explanation!)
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
                  <span>{lang === 'sv' ? 'Ny bortförklaring' : 'Next Excuse'}</span>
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
