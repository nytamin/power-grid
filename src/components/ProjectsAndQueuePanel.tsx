import React, { useState } from 'react';
import {
  BookOpen,
  Building2,
  CheckCircle2,
  Clock,
  HardHat,
  PauseOctagon,
  ShieldX,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react';
import { ConnectionApplicant, GridProject, Language } from '../types';

interface ProjectsAndQueuePanelProps {
  projects: GridProject[];
  applicants: ConnectionApplicant[];
  bottleneckMdr: number;
  moratoriumTicks: number;
  lang: Language;
  onStartProject: (id: string) => void;
  onAcceptApplicant: (id: string) => void;
  onRejectApplicant: (id: string) => void;
  onTriggerMoratorium: () => void;
}

export const ProjectsAndQueuePanel: React.FC<ProjectsAndQueuePanelProps> = ({
  projects,
  applicants,
  bottleneckMdr,
  moratoriumTicks,
  lang,
  onStartProject,
  onAcceptApplicant,
  onRejectApplicant,
  onTriggerMoratorium,
}) => {
  const [tab, setTab] = useState<'projects' | 'queue' | 'manual'>('projects');

  return (
    <div className="scada-panel rounded-xl p-3.5 flex flex-col h-full">
      {/* Tabs */}
      <div className="grid grid-cols-3 gap-1 bg-slate-950/90 p-1 rounded-lg border border-slate-800 mb-3">
        <button
          type="button"
          onClick={() => setTab('projects')}
          className={`py-1.5 px-2 rounded text-[11px] font-bold flex items-center justify-center gap-1 transition ${
            tab === 'projects'
              ? 'bg-sky-500/20 text-sky-200 border border-sky-500/50'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <HardHat className="w-3.5 h-3.5" />
          {lang === 'sv' ? 'Nätplan' : 'Grid Upgrades'}
        </button>

        <button
          type="button"
          onClick={() => setTab('queue')}
          className={`py-1.5 px-2 rounded text-[11px] font-bold flex items-center justify-center gap-1 transition relative ${
            tab === 'queue'
              ? 'bg-amber-500/20 text-amber-200 border border-amber-500/50'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Building2 className="w-3.5 h-3.5" />
          {lang === 'sv' ? 'Anslutningskö' : 'Queue'}
          {applicants.length > 0 && (
            <span className="ml-0.5 px-1.5 py-0.1 text-[10px] font-mono rounded-full bg-amber-500 text-slate-950 font-bold">
              {applicants.length}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setTab('manual')}
          className={`py-1.5 px-2 rounded text-[11px] font-bold flex items-center justify-center gap-1 transition ${
            tab === 'manual'
              ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-500/50'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          {lang === 'sv' ? 'Manual' : 'Guide'}
        </button>
      </div>

      {/* TAB 1: GRID INVESTMENTS */}
      {tab === 'projects' && (
        <div className="space-y-2.5 overflow-y-auto pr-1 max-h-[540px]">
          <div className="text-[11px] text-slate-400">
            {lang === 'sv'
              ? 'Investera dina flaskhalsmiljarder i stamnät, batterier och kraftverk:'
              : 'Spend your Bottleneck Billions on trunk lines, batteries, and new power:'}
          </div>

          {projects.map((p) => {
            const canAfford = bottleneckMdr >= p.costMdr;
            const pct = Math.round((p.progressTicks / Math.max(1, p.durationTicks)) * 100);

            return (
              <div
                key={p.id}
                className={`rounded-lg border p-2.5 text-xs space-y-1.5 ${
                  p.status === 'completed'
                    ? 'bg-emerald-950/20 border-emerald-700/50'
                    : p.status === 'vetoed'
                      ? 'bg-rose-950/30 border-rose-600/60'
                      : p.status === 'building'
                        ? 'bg-sky-950/30 border-sky-500/60'
                        : 'bg-slate-900/75 border-slate-800'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="font-bold text-slate-100">{p.title[lang]}</div>
                  <span className="font-mono text-[11px] font-bold text-amber-300 shrink-0">
                    {p.costMdr} Mdr
                  </span>
                </div>

                <p className="text-[11px] text-slate-300 leading-snug">{p.description[lang]}</p>
                <p className="text-[10px] italic text-amber-200/80 leading-snug">“{p.irony[lang]}”</p>

                {p.status === 'available' && (
                  <div className="pt-1 flex items-center justify-between">
                    <span className="text-[10px] font-mono text-slate-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {p.durationTicks} tick
                    </span>
                    <button
                      type="button"
                      disabled={!canAfford}
                      onClick={() => onStartProject(p.id)}
                      className="px-2.5 py-1 rounded bg-sky-500 hover:bg-sky-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-bold text-[11px] transition cursor-pointer disabled:cursor-not-allowed"
                    >
                      {lang === 'sv' ? 'Bygg projekt' : 'Commission'}
                    </button>
                  </div>
                )}

                {p.status === 'building' && (
                  <div className="pt-1">
                    <div className="flex justify-between text-[10px] font-mono text-sky-300 mb-1">
                      <span>{lang === 'sv' ? 'Tillståndsprocess & bygge...' : 'Permits & construction...'}</span>
                      <span>{pct}%</span>
                    </div>
                    <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                      <div className="h-full bg-sky-400 transition-all" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                )}

                {p.status === 'completed' && (
                  <div className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1 pt-0.5">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {lang === 'sv' ? 'I drift på stamnätet' : 'Commissioned & Online'}
                  </div>
                )}

                {p.status === 'vetoed' && (
                  <div className="text-[11px] text-rose-300 font-semibold flex items-center gap-1 pt-0.5">
                    <ShieldX className="w-4 h-4 text-rose-400 shrink-0" />
                    <span>{p.vetoReason?.[lang]}</span>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 2: CONNECTION QUEUE & DEC 2026 MORATORIUM */}
      {tab === 'queue' && (
        <div className="space-y-2.5 overflow-y-auto pr-1 max-h-[540px]">
          {/* 7-Month Anslutningsstopp Button */}
          <div className="bg-slate-900/90 border border-amber-500/40 rounded-lg p-2.5 flex items-center justify-between gap-2">
            <div>
              <div className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                <PauseOctagon className="w-4 h-4" />
                {lang === 'sv' ? 'Tillfälligt Anslutningsstopp (Dec 2026)' : '7-Month Connection Moratorium'}
              </div>
              <div className="text-[10px] text-slate-400">
                {moratoriumTicks > 0
                  ? lang === 'sv'
                    ? `Aktiv andningspaus (${moratoriumTicks} tick kvar) — inga tjatiga ansökningar!`
                    : `Moratorium active (${moratoriumTicks} ticks left) — queue frozen!`
                  : lang === 'sv'
                    ? 'Pausa alla nya effektmonster i 35 tick (+4% Folkets Tålamod)'
                    : 'Freeze connection queue for 35 ticks (+4% Public Approval)'}
              </div>
            </div>
            <button
              type="button"
              disabled={moratoriumTicks > 0}
              onClick={onTriggerMoratorium}
              className="px-2.5 py-1 rounded bg-amber-500/20 border border-amber-400 text-amber-200 hover:bg-amber-500/30 disabled:opacity-40 text-[11px] font-bold shrink-0"
            >
              {moratoriumTicks > 0 ? `${moratoriumTicks}t` : lang === 'sv' ? 'Pausa kö' : 'Freeze'}
            </button>
          </div>

          {applicants.length === 0 ? (
            <div className="text-center py-10 text-xs text-slate-400">
              {lang === 'sv'
                ? 'Inga väntande ansökningar i Sundbyberg just nu!'
                : 'No pending grid connection requests in Sundbyberg!'}
            </div>
          ) : (
            applicants.map((app) => (
              <div
                key={app.id}
                className="rounded-lg border border-slate-800 bg-slate-900/75 p-2.5 text-xs space-y-1.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-bold text-white">{app.name}</div>
                    <div className="text-[10px] text-sky-300 font-mono">
                      {app.sector[lang]} · {app.zone} · <strong>+{app.demandMW} MW</strong>
                    </div>
                  </div>
                  <span className="text-[10px] font-mono bg-emerald-950/80 border border-emerald-700/60 text-emerald-300 px-1.5 py-0.5 rounded">
                    +{app.feeMdr} Mdr
                  </span>
                </div>

                <p className="text-[11px] text-slate-300 leading-snug">{app.pitch[lang]}</p>
                <p className="text-[10px] italic text-slate-400 leading-snug">“{app.irony[lang]}”</p>

                <div className="pt-1 flex items-center gap-2">
                  <button
                    type="button"
                    disabled={moratoriumTicks > 0}
                    onClick={() => onAcceptApplicant(app.id)}
                    className="flex-1 py-1 px-2 rounded bg-emerald-600/25 border border-emerald-500/60 hover:bg-emerald-600/40 disabled:opacity-35 text-emerald-200 font-semibold text-[11px] flex items-center justify-center gap-1"
                  >
                    <ThumbsUp className="w-3 h-3" />
                    {lang === 'sv' ? `Anslut (+${app.demandMW} MW)` : `Approve (+${app.demandMW} MW)`}
                  </button>
                  <button
                    type="button"
                    onClick={() => onRejectApplicant(app.id)}
                    className="flex-1 py-1 px-2 rounded bg-rose-950/50 border border-rose-700/60 hover:border-rose-400 text-rose-200 font-semibold text-[11px] flex items-center justify-center gap-1"
                  >
                    <ThumbsDown className="w-3 h-3" />
                    {lang === 'sv' ? 'Avslå' : 'Reject'}
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* TAB 3: WITTY OPERATOR FIELD MANUAL */}
      {tab === 'manual' && (
        <div className="space-y-2.5 text-xs text-slate-300 overflow-y-auto pr-1 max-h-[540px] leading-relaxed">
          <div className="bg-slate-900/80 border border-slate-800 rounded-lg p-2.5">
            <h4 className="font-bold text-emerald-300 mb-1">
              1. {lang === 'sv' ? 'Heliga 50,00 Hz (Frekvensbalansen)' : 'The Sacred 50.00 Hz Rule'}
            </h4>
            <p className="text-[11px] text-slate-400">
              {lang === 'sv'
                ? 'Produktion måste matcha Förbrukning + Export i varje sekund. Sjunker frekvensen under 49,50 Hz (underskott) eller stiger över 50,50 Hz (överskott i storm) löser reläskydden ut och släcker Sverige!'
                : 'Total Generation must match Swedish Load + Subsea Exports every second. Stay below 49.50 Hz or above 50.50 Hz for 8 ticks and protection relays black out the nation!'}
            </p>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 rounded-lg p-2.5">
            <h4 className="font-bold text-amber-300 mb-1">
              2. {lang === 'sv' ? 'Flaskhalsmiljardernas Ironi' : 'The Bottleneck Billions Paradox'}
            </h4>
            <p className="text-[11px] text-slate-400">
              {lang === 'sv'
                ? 'När 1950-talsledningarna (Snitt 2 & Snitt 4) slår i taket blir elen snorbillig i Luleå (SE1) och svindyr i Malmö (SE4). Prisskillnaden fyller DIN flaskhalskassa med miljarder — men gör skåningarna rasande!'
                : 'When 1950s North–South lines saturate, SE1 gets dirt-cheap power while SE4 suffers continental price spikes. That price spread fills YOUR Bottleneck Vault with billions — while tanking Public Approval!'}
            </p>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 rounded-lg p-2.5">
            <h4 className="font-bold text-orange-300 mb-1">
              3. {lang === 'sv' ? 'Dunkelflaute & Karlshamnsverket' : 'Dunkelflaute & Karlshamn Heavy Oil'}
            </h4>
            <p className="text-[11px] text-slate-400">
              {lang === 'sv'
                ? 'När vinden dör i hela norra Europa rusar Tysklandspriset och suger ut SE4. Dra igång Karlshamnsverket (+660 MW tjockolja), stryp Tysklandskabeln ("tekniskt underhåll") eller betala ut hemligstämplat elstöd!'
                : 'When freezing windless Dunkelflaute hits Europe, Germany pulls max power from SE4. Fire up Karlshamnsverket (+660 MW oil), fake maintenance on the German cable (watch EU Fury!), or send classified Elstöd handouts.'}
            </p>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 rounded-lg p-2.5">
            <h4 className="font-bold text-fuchsia-300 mb-1">
              4. {lang === 'sv' ? 'Flödesbaserad Modell & Försvarsmakten' : 'Flow-Based & Navy Radar Vetoes'}
            </h4>
            <p className="text-[11px] text-slate-400">
              {lang === 'sv'
                ? 'Flödesbaserad kapacitetsberäkning kramar ur +15% mer ur ledningarna men orsakar ibland "icke-intuitiva flöden" baklänges! Och ska du bygga havsvind i Östersjön — glöm inte Marinens ubåtsradar.'
                : 'EU Flow-Based mode squeezes +15% extra MW out of old lines, at the risk of bizarre "non-intuitive" backflows. And before building Baltic offshore wind, beware the Swedish Navy\'s submarine radar veto!'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
