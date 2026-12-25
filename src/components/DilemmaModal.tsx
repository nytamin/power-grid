import React from 'react';
import { AlertOctagon, Award, Radio, RotateCcw, Infinity as InfinityIcon } from 'lucide-react';
import { CrisisDilemma, DilemmaChoice, GameOutcome, GameState, Language } from '../types';

interface DilemmaModalProps {
  dilemma: CrisisDilemma | null;
  outcome: GameOutcome;
  state: GameState;
  lang: Language;
  onChoose: (choice: DilemmaChoice) => void;
  onRestart: () => void;
  onContinueEndless: () => void;
}

export const DilemmaModal: React.FC<DilemmaModalProps> = ({
  dilemma,
  outcome,
  state,
  lang,
  onChoose,
  onRestart,
  onContinueEndless,
}) => {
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

  // 2. Game Over or Campaign Victory Modal
  if (outcome !== 'playing' && outcome !== 'endless') {
    const isWin = outcome === 'won_campaign';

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
        en: 'The snow is melting in Norrland, the reservoirs are refilling, Skåne can turn off its parquet-floor bonfires, and Sundbyberg still holds a glorious pile of bottleneck billions!',
        sv: 'Snön smälter i fjällen, vattenmagasinen fylls på, skåningarna slipper elda mer parkettgolv och på kontot i Sundbyberg glimrar fortfarande ett vackert berg av flaskhalsmiljarder!',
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
        en: 'Brussels saw right through your "technical maintenance" on the German export cable and confiscated your bottleneck account to build a transformer in Bavaria.',
        sv: 'Bryssel genomskådade ditt "tekniska underhåll" på Tysklandskabeln och beslagtog hela flaskhalskassan för att bygga ett ställverk i Bayern.',
      },
    };

    return (
      <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
        <div
          className={`max-w-lg w-full scada-panel rounded-2xl border-2 p-6 space-y-4 ${
            isWin ? 'border-emerald-400 shadow-[0_0_50px_rgba(16,185,129,0.25)]' : 'border-rose-500 shadow-[0_0_50px_rgba(244,63,94,0.25)]'
          }`}
        >
          <div className="flex items-center gap-3">
            {isWin ? (
              <Award className="w-10 h-10 text-emerald-400 shrink-0" />
            ) : (
              <AlertOctagon className="w-10 h-10 text-rose-400 shrink-0" />
            )}
            <h2 className="text-xl font-extrabold text-white">{titleMap[outcome][lang]}</h2>
          </div>

          <p className="text-sm text-slate-300 leading-relaxed">{descMap[outcome][lang]}</p>

          {/* Satirical Scorecard */}
          <div className="grid grid-cols-2 gap-2.5 bg-slate-900/90 border border-slate-800 rounded-xl p-3.5 font-mono text-xs">
            <div>
              <div className="text-[10px] text-slate-400 font-sans">
                {lang === 'sv' ? 'Flaskhalskassa kvar' : 'Bottleneck Vault'}
              </div>
              <div className="text-amber-300 font-bold text-base">{state.bottleneckMdr.toFixed(1)} Mdr kr</div>
            </div>
            <div>
              <div className="text-[10px] text-slate-400 font-sans">
                {lang === 'sv' ? 'Folkets Tålamod' : 'Public Approval'}
              </div>
              <div className="text-emerald-300 font-bold text-base">{state.publicApproval.toFixed(0)}%</div>
            </div>
            <div>
              <div className="text-[10px] text-slate-400 font-sans">
                {lang === 'sv' ? 'Eldad olja i Karlshamn' : 'Karlshamn Oil Burned'}
              </div>
              <div className="text-orange-300 font-bold text-base">
                {(state.oilBurnedLiters / 1000).toFixed(0)}k L
              </div>
            </div>
            <div>
              <div className="text-[10px] text-slate-400 font-sans">
                {lang === 'sv' ? 'Vattenmagasin kvar' : 'Hydro Reservoirs'}
              </div>
              <div className="text-sky-300 font-bold text-base">{state.hydroReservoirPct}%</div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2.5 pt-2">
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
