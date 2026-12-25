import React from 'react';
import { CalendarClock, Radio, Sparkles, Tv } from 'lucide-react';
import { NATIONAL_EVENTS } from '../data/gameData';
import { Language, NationalEventId } from '../types';

interface NationalEventRadarProps {
  activeEvent: { id: NationalEventId; ticksLeft: number } | null;
  upcomingEvent: { id: NationalEventId; startsInTicks: number } | null;
  arneWeiseAiBuilt: boolean;
  onTriggerCustomEvent: (id: NationalEventId) => void;
  lang: Language;
}

const QUICK_SIM_EVENTS: Array<{ id: NationalEventId; label: { en: string; sv: string } }> = [
  { id: 'christmas_ham_surge', label: { en: '🍖 Julbord 16:00', sv: '🍖 Julbordet 16:00' } },
  { id: 'soccer_halftime_kettle', label: { en: '⚽ SE–DK Halftime', sv: '⚽ SE–DK Halvtid' } },
  { id: 'melodifestivalen_final', label: { en: '🎤 Mello Final', sv: '🎤 Mello-Finalen' } },
  { id: 'sportlov_ev_migration', label: { en: '🎿 Sportlov Åre/Sälen', sv: '🎿 Sportlovet' } },
  { id: 'freezing_rain_icing', label: { en: '🧊 Blade Icing', sv: '🧊 Underkylt Regn' } },
  { id: 'boxing_day_hurricane', label: { en: '🌪️ Boxing Day Gale', sv: '🌪️ Annandagsstorm' } },
];

export const NationalEventRadar: React.FC<NationalEventRadarProps> = ({
  activeEvent,
  upcomingEvent,
  arneWeiseAiBuilt,
  onTriggerCustomEvent,
  lang,
}) => {
  const current = activeEvent ? NATIONAL_EVENTS[activeEvent.id] : null;
  const next = upcomingEvent ? NATIONAL_EVENTS[upcomingEvent.id] : null;

  const sumEventMW = current
    ? current.zonalDemandAddMW.SE1 +
      current.zonalDemandAddMW.SE2 +
      current.zonalDemandAddMW.SE3 +
      current.zonalDemandAddMW.SE4
    : 0;

  return (
    <div className="scada-panel rounded-xl p-3 space-y-2">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5 items-center">
        {/* LEFT (7 cols): CURRENT NATIONAL EVENT / WEATHER HAZARD */}
        <div
          className={`lg:col-span-7 rounded-lg border px-3 py-2 flex items-center justify-between gap-2 ${
            current
              ? current.category === 'christmas'
                ? 'bg-rose-950/45 border-rose-400/70 text-rose-100'
                : current.category === 'extreme_weather'
                  ? 'bg-cyan-950/45 border-cyan-400/70 text-cyan-100'
                  : 'bg-amber-950/45 border-amber-400/70 text-amber-100'
              : 'bg-slate-900/70 border-slate-800 text-slate-300'
          }`}
        >
          <div className="flex items-start gap-2.5">
            <div className="text-xl leading-none pt-0.5">{current ? current.emoji : '🇸🇪'}</div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-mono uppercase tracking-wider font-bold text-amber-300 flex items-center gap-1">
                  <Tv className="w-3 h-3" />
                  {lang === 'sv' ? 'RIKSKALENDER & VÄDERRADAR:' : 'NATIONAL EVENT & WEATHER RADAR:'}
                </span>
                {current && (
                  <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-slate-950/80 border border-slate-700 text-white font-bold">
                    {activeEvent?.ticksLeft} tick {lang === 'sv' ? 'kvar' : 'left'}
                  </span>
                )}
                {arneWeiseAiBuilt && (
                  <span className="text-[9.5px] font-mono px-1.5 py-0.2 rounded bg-emerald-950 border border-emerald-600/60 text-emerald-300">
                    Arne Weise-AI -40%
                  </span>
                )}
              </div>

              {current ? (
                <>
                  <div className="text-xs font-extrabold text-white mt-0.5">{current.title[lang]}</div>
                  <div className="text-[11px] opacity-90 leading-snug">{current.tagline[lang]}</div>
                </>
              ) : (
                <div className="text-xs text-slate-400 mt-0.5">
                  {lang === 'sv'
                    ? 'Vanlig svensk vardagslunk — inga akuta TV-toppar, julskinkor eller sportlovsköer just nu.'
                    : 'Calm Swedish weekday — no active TV-kettle pickups, Christmas hams, or Sportlov queues right now.'}
                </div>
              )}
            </div>
          </div>

          {current && (
            <div className="text-right font-mono shrink-0 hidden sm:block">
              <div className="text-[9.5px] uppercase text-slate-300">
                {lang === 'sv' ? 'Lastpåverkan' : 'Demand Shift'}
              </div>
              <div
                className={`text-sm font-extrabold ${
                  sumEventMW > 0 ? 'text-amber-300' : sumEventMW < 0 ? 'text-cyan-300' : 'text-slate-200'
                }`}
              >
                {sumEventMW >= 0 ? `+${sumEventMW}` : sumEventMW} MW
              </div>
            </div>
          )}
        </div>

        {/* RIGHT (5 cols): NEXT UPCOMING FORECAST ON SVT / SMHI */}
        <div className="lg:col-span-5 rounded-lg border border-slate-800 bg-slate-950/80 px-3 py-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CalendarClock className="w-4 h-4 text-sky-400 shrink-0" />
            <div>
              <div className="text-[10px] font-mono uppercase tracking-wider text-sky-300 font-bold">
                {lang === 'sv' ? 'NÄSTA PÅ TV-TABLÅN / SMHI-PROGNOS:' : 'UPCOMING ON SVT / SMHI FORECAST:'}
              </div>
              {next && upcomingEvent ? (
                <div className="text-xs text-slate-200 font-medium mt-0.5">
                  <span>{next.emoji} </span>
                  <strong>{next.title[lang]}</strong>
                </div>
              ) : (
                <div className="text-xs text-slate-400 mt-0.5">
                  {lang === 'sv' ? 'Våren närmar sig — inga fler vinterchocker!' : 'Spring thaw approaching!'}
                </div>
              )}
            </div>
          </div>

          {next && upcomingEvent && (
            <span className="font-mono text-xs font-bold px-2 py-1 rounded bg-sky-950 border border-sky-700/70 text-sky-200 shrink-0">
              {lang === 'sv' ? `Om ${upcomingEvent.startsInTicks}t` : `In ${upcomingEvent.startsInTicks}t`}
            </span>
          )}
        </div>
      </div>

      {/* QUICK SANDBOX / DRILL TRIGGER STRIP ("Kör beredskapsövning direkt!") */}
      <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1 border-t border-slate-800/80 text-[10.5px]">
        <span className="text-slate-400 flex items-center gap-1 font-medium">
          <Sparkles className="w-3 h-3 text-amber-400" />
          <Radio className="w-3 h-3 text-sky-400" />
          {lang === 'sv'
            ? 'Testa folkrörelse / extremväder direkt:'
            : 'Drill a national event / weather front now:'}
        </span>

        <div className="flex flex-wrap items-center gap-1">
          {QUICK_SIM_EVENTS.map((ev) => {
            const isRunning = activeEvent?.id === ev.id;
            return (
              <button
                key={ev.id}
                type="button"
                onClick={() => onTriggerCustomEvent(ev.id)}
                className={`px-2 py-0.5 rounded border font-mono text-[10px] transition cursor-pointer ${
                  isRunning
                    ? 'bg-amber-400 text-slate-950 border-amber-200 font-bold'
                    : 'bg-slate-900/90 text-slate-300 border-slate-700 hover:border-amber-400/70 hover:text-white'
                }`}
              >
                {ev.label[lang]}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
