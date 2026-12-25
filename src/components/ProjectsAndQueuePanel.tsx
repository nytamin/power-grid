import React, { useState } from 'react';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Clock,
  Dices,
  Eye,
  EyeOff,
  Globe2,
  HardHat,
  Network,
  PauseOctagon,
  ShieldCheck,
  ShieldX,
  ThumbsDown,
  ThumbsUp,
  X,
  XCircle,
  Zap,
} from 'lucide-react';
import {
  ConnectionApplicant,
  GridProject,
  Language,
  NeighborTSOId,
  NeighborTSOState,
} from '../types';

interface ProjectsAndQueuePanelProps {
  neighbors: Record<NeighborTSOId, NeighborTSOState>;
  nordicPicassoPool: boolean;
  hvdcEpcActive: boolean;
  tsoGoodwill: number;
  projects: GridProject[];
  applicants: ConnectionApplicant[];
  bottleneckMdr: number;
  moratoriumTicks: number;
  lang: Language;
  onTogglePicassoPool: () => void;
  onToggleHvdcEpc: () => void;
  onSetCountertrade: (id: NeighborTSOId, mw: number) => void;
  onStartProject: (id: string) => void;
  onHideProject: (id: string) => void;
  onHideAllFinishedProjects: () => void;
  onShowAllHiddenProjects: () => void;
  onAcceptApplicant: (id: string) => void;
  onRejectApplicant: (id: string) => void;
  onTriggerMoratorium: () => void;
}

type UpgradeFilter = 'all' | 'quick' | 'grid' | 'power' | 'flex';

function isFinishedStatus(st: GridProject['status']): boolean {
  return st === 'completed' || st === 'twisted' || st === 'failed' || st === 'vetoed';
}

export const ProjectsAndQueuePanel: React.FC<ProjectsAndQueuePanelProps> = ({
  neighbors,
  nordicPicassoPool,
  hvdcEpcActive,
  tsoGoodwill,
  projects,
  applicants,
  bottleneckMdr,
  moratoriumTicks,
  lang,
  onTogglePicassoPool,
  onToggleHvdcEpc,
  onSetCountertrade,
  onStartProject,
  onHideProject,
  onHideAllFinishedProjects,
  onShowAllHiddenProjects,
  onAcceptApplicant,
  onRejectApplicant,
  onTriggerMoratorium,
}) => {
  const [tab, setTab] = useState<'tso' | 'projects' | 'queue'>('tso');
  const [filter, setFilter] = useState<UpgradeFilter>('all');

  const neighborOrder: NeighborTSOId[] = [
    'NO_STATNETT',
    'FI_FINGRID',
    'DK_ENERGINET',
    'DE_50HERTZ',
    'PL_PSE',
    'LT_LITGRID',
  ];

  const buildingCount = projects.filter((p) => p.status === 'building').length;
  const visibleFinishedCount = projects.filter(
    (p) => isFinishedStatus(p.status) && !p.hidden
  ).length;
  const hiddenFinishedCount = projects.filter(
    (p) => isFinishedStatus(p.status) && p.hidden
  ).length;

  // Filter & order projects: Building first -> Unhidden Finished -> Available sorted by cost
  const displayedProjects = projects
    .filter((p) => {
      if (p.hidden) return false;
      if (filter === 'all') return true;
      if (filter === 'quick') return p.category === 'quick';
      if (filter === 'grid') return p.category === 'grid';
      if (filter === 'power') return p.category === 'wind' || p.category === 'nuclear';
      if (filter === 'flex') return p.category === 'flex';
      return true;
    })
    .sort((a, b) => {
      const rank = (st: GridProject['status']) =>
        st === 'building' ? 0 : isFinishedStatus(st) ? 1 : 2;
      const rDiff = rank(a.status) - rank(b.status);
      if (rDiff !== 0) return rDiff;
      return a.costMdr - b.costMdr;
    });

  return (
    <div className="scada-panel rounded-xl p-2.5 flex flex-col h-full min-h-0 gap-2">
      {/* 3 Main Tabs: TSOs | Upgrades | Queue */}
      <div className="grid grid-cols-3 gap-1 bg-slate-950/90 p-1 rounded-lg border border-slate-800 shrink-0">
        <button
          type="button"
          onClick={() => setTab('tso')}
          className={`py-1.5 px-1.5 rounded text-[11px] font-bold flex items-center justify-center gap-1 transition cursor-pointer ${
            tab === 'tso'
              ? 'bg-indigo-500/25 text-indigo-200 border border-indigo-400/60'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Globe2 className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{lang === 'sv' ? 'Grannar' : 'TSOs'}</span>
        </button>

        <button
          type="button"
          onClick={() => setTab('projects')}
          className={`py-1.5 px-1.5 rounded text-[11px] font-bold flex items-center justify-center gap-1 transition cursor-pointer ${
            tab === 'projects'
              ? 'bg-sky-500/20 text-sky-200 border border-sky-500/50'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <HardHat className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{lang === 'sv' ? 'Nätplan' : 'Upgrades'}</span>
          {buildingCount > 0 && (
            <span className="px-1 text-[9.5px] font-mono rounded-full bg-sky-400 text-slate-950 font-bold">
              {buildingCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setTab('queue')}
          className={`py-1.5 px-1.5 rounded text-[11px] font-bold flex items-center justify-center gap-1 transition cursor-pointer ${
            tab === 'queue'
              ? 'bg-amber-500/20 text-amber-200 border border-amber-500/50'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Building2 className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{lang === 'sv' ? 'Kö' : 'Queue'}</span>
          {applicants.length > 0 && (
            <span className="px-1 text-[9.5px] font-mono rounded-full bg-amber-500 text-slate-950 font-bold">
              {applicants.length}
            </span>
          )}
        </button>
      </div>

      {/* UPGRADES FILTER & HIDE-FINISHED TOOLBAR */}
      {tab === 'projects' && (
        <div className="space-y-1.5 shrink-0">
          {/* Category Pills */}
          <div className="grid grid-cols-5 gap-1 font-mono text-[9.5px]">
            {(
              [
                { id: 'all', en: 'All', sv: 'Alla' },
                { id: 'quick', en: '⚡Cheap', sv: '⚡Snabb' },
                { id: 'grid', en: '🔌Grid', sv: '🔌Nät' },
                { id: 'power', en: '⚛Power', sv: '⚛Kraft' },
                { id: 'flex', en: '🔋Flex', sv: '🔋Flex' },
              ] as Array<{ id: UpgradeFilter; en: string; sv: string }>
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`py-1 rounded border transition cursor-pointer truncate ${
                  filter === f.id
                    ? 'bg-sky-500/25 border-sky-400 text-white font-bold'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {f[lang]}
              </button>
            ))}
          </div>

          {/* Hide Finished / Show Hidden Sweep Bar */}
          {(visibleFinishedCount > 0 || hiddenFinishedCount > 0) && (
            <div className="flex items-center justify-between gap-1.5 bg-slate-950/80 border border-slate-800 rounded-lg px-2 py-1 text-[10px]">
              {visibleFinishedCount > 0 ? (
                <button
                  type="button"
                  onClick={onHideAllFinishedProjects}
                  className="text-slate-300 hover:text-amber-300 flex items-center gap-1 font-semibold cursor-pointer"
                >
                  <EyeOff className="w-3 h-3 text-amber-400" />
                  <span>
                    {lang === 'sv'
                      ? `Dölj klara (${visibleFinishedCount})`
                      : `Hide finished (${visibleFinishedCount})`}
                  </span>
                </button>
              ) : (
                <span className="text-slate-500">
                  {lang === 'sv' ? 'Alla klara dolda' : 'Finished hidden'}
                </span>
              )}

              {hiddenFinishedCount > 0 && (
                <button
                  type="button"
                  onClick={onShowAllHiddenProjects}
                  className="text-sky-300 hover:text-sky-200 flex items-center gap-1 font-mono cursor-pointer"
                >
                  <Eye className="w-3 h-3" />
                  <span>
                    {lang === 'sv'
                      ? `Visa dolda (${hiddenFinishedCount})`
                      : `Show hidden (${hiddenFinishedCount})`}
                  </span>
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* SCROLLABLE BODY */}
      <div className="flex-1 min-h-0 overflow-y-auto pr-0.5 space-y-2">
        {/* TAB 1: NEIGHBORING TSO COOPERATION */}
        {tab === 'tso' && (
          <>
            <div className="grid grid-cols-1 gap-1.5">
              <button
                type="button"
                onClick={onTogglePicassoPool}
                className={`w-full text-left p-2 rounded-lg border text-xs transition cursor-pointer ${
                  nordicPicassoPool
                    ? 'bg-indigo-950/50 border-indigo-400 text-indigo-100'
                    : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-bold flex items-center gap-1 text-[11px] truncate">
                    <Network className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                    {lang === 'sv' ? 'Nordisk PICASSO-Pool' : 'Nordic PICASSO Pool'}
                  </span>
                  <span className="font-mono text-[10px] font-bold shrink-0">
                    {nordicPicassoPool
                      ? lang === 'sv'
                        ? 'POOLAD'
                        : 'POOLED'
                      : lang === 'sv'
                        ? 'ENSKILD'
                        : 'SOLO'}
                  </span>
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">
                  {lang === 'sv'
                    ? 'Höjer auto-aFRR till +240/-290 MW & sänker EU-vrede.'
                    : 'Expands auto-aFRR to +240/-290 MW & reduces EU Fury.'}
                </div>
              </button>

              <button
                type="button"
                disabled={!hvdcEpcActive && tsoGoodwill <= 12}
                onClick={onToggleHvdcEpc}
                className={`w-full text-left p-2 rounded-lg border text-xs transition cursor-pointer disabled:opacity-40 ${
                  hvdcEpcActive
                    ? 'bg-rose-950/60 border-rose-400 text-rose-100'
                    : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:border-rose-500/50'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="font-bold flex items-center gap-1 text-[11px] truncate">
                    <Zap className="w-3.5 h-3.5 text-rose-400 shrink-0" />
                    {lang === 'sv' ? 'HVDC Nödeffekt (+1 200 MW)' : 'HVDC Emergency (+1,200 MW)'}
                  </span>
                  <span className="font-mono text-[10px] font-bold shrink-0">
                    {hvdcEpcActive
                      ? lang === 'sv'
                        ? 'AKTIV'
                        : 'ACTIVE'
                      : lang === 'sv'
                        ? 'REDO'
                        : 'READY'}
                  </span>
                </div>
                <div className="text-[10px] text-slate-400 mt-0.5">
                  {lang === 'sv'
                    ? 'Laglig nödhjälp på alla 5 HVDC-kablar (drar TSO-Goodwill).'
                    : 'Legal emergency help on all 5 HVDC links (uses TSO Trust).'}
                </div>
              </button>
            </div>

            {neighborOrder.map((nId) => {
              const n = neighbors[nId];
              return (
                <div
                  key={nId}
                  title={n.statusNote[lang]}
                  className="rounded-lg border border-slate-800 bg-slate-900/75 p-2 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <div className="font-bold text-white text-[11px] flex items-center gap-1 truncate">
                      <span>{n.flag}</span>
                      <span className="truncate">{n.tsoName}</span>
                      <span className="text-[9.5px] font-mono text-slate-400">({n.primaryZone})</span>
                    </div>
                    <span
                      className={`font-mono text-[11px] font-bold shrink-0 ${
                        n.netFlowMW >= 0 ? 'text-emerald-300' : 'text-amber-300'
                      }`}
                    >
                      {n.netFlowMW >= 0 ? `+${n.netFlowMW}` : n.netFlowMW} MW
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-1 font-mono text-[9.5px]">
                    <button
                      type="button"
                      onClick={() => onSetCountertrade(nId, -350)}
                      className={`py-0.5 rounded border transition cursor-pointer ${
                        n.countertradeMW < 0
                          ? 'bg-cyan-500/25 border-cyan-400 text-cyan-100 font-bold'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      -350
                    </button>
                    <button
                      type="button"
                      onClick={() => onSetCountertrade(nId, 0)}
                      className={`py-0.5 rounded border transition cursor-pointer ${
                        n.countertradeMW === 0
                          ? 'bg-slate-800 border-slate-600 text-white font-bold'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {lang === 'sv' ? 'Marknad' : 'Market'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onSetCountertrade(nId, 350)}
                      className={`py-0.5 rounded border transition cursor-pointer ${
                        n.countertradeMW > 0
                          ? 'bg-emerald-500/25 border-emerald-400 text-emerald-100 font-bold'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      +350
                    </button>
                  </div>
                </div>
              );
            })}
          </>
        )}

        {/* TAB 2: 27+ CREATIVE GRID UPGRADES WITH RISK, TWISTS, FAILURES & HIDE BUTTON */}
        {tab === 'projects' &&
          (displayedProjects.length === 0 ? (
            <div className="text-center py-8 text-xs text-slate-400">
              {lang === 'sv'
                ? 'Inga synliga projekt i denna kategori!'
                : 'No visible upgrades in this category!'}
            </div>
          ) : (
            displayedProjects.map((p) => {
              const canAfford = bottleneckMdr >= p.costMdr;
              const pct = Math.round((p.progressTicks / Math.max(1, p.durationTicks)) * 100);
              const isDone = isFinishedStatus(p.status);

              const cardStyle =
                p.status === 'completed'
                  ? 'bg-emerald-950/25 border-emerald-600/50'
                  : p.status === 'twisted'
                    ? 'bg-amber-950/30 border-amber-500/60'
                    : p.status === 'failed' || p.status === 'vetoed'
                      ? 'bg-rose-950/35 border-rose-500/60'
                      : p.status === 'building'
                        ? 'bg-sky-950/35 border-sky-400/70'
                        : 'bg-slate-900/75 border-slate-800 hover:border-slate-700';

              return (
                <div key={p.id} className={`rounded-lg border p-2 text-xs space-y-1.5 ${cardStyle}`}>
                  {/* Title + Cost / Hide Button */}
                  <div className="flex items-start justify-between gap-1.5">
                    <div className="font-bold text-slate-100 text-[11.5px] leading-snug">
                      {p.title[lang]}
                    </div>
                    {isDone ? (
                      <button
                        type="button"
                        onClick={() => onHideProject(p.id)}
                        title={lang === 'sv' ? 'Dölj detta klara projekt' : 'Hide this finished upgrade'}
                        className="px-1.5 py-0.5 rounded bg-slate-900/90 border border-slate-700 hover:border-slate-400 text-[9.5px] font-mono text-slate-300 flex items-center gap-0.5 shrink-0 cursor-pointer"
                      >
                        <X className="w-2.5 h-2.5" />
                        <span>{lang === 'sv' ? 'Dölj' : 'Hide'}</span>
                      </button>
                    ) : (
                      <span className="font-mono text-[10.5px] font-bold text-amber-300 shrink-0">
                        {p.costMdr} Mdr
                      </span>
                    )}
                  </div>

                  {/* Description & Ironic Warning (when available or building) */}
                  {!isDone && (
                    <>
                      <p className="text-[10.5px] text-slate-300 leading-snug">
                        {p.description[lang]}
                      </p>
                      <p className="text-[9.5px] italic text-amber-200/75 leading-snug">
                        “{p.irony[lang]}”
                      </p>
                    </>
                  )}

                  {/* Available Footer: Duration + Risk Pill + Build Button */}
                  {p.status === 'available' && (
                    <div className="pt-0.5 flex items-center justify-between gap-1">
                      <div className="flex items-center gap-1.5 text-[9.5px] font-mono">
                        <span className="text-slate-400 flex items-center gap-0.5">
                          <Clock className="w-3 h-3" /> {p.durationTicks}t
                        </span>
                        {p.riskPct === 0 ? (
                          <span className="text-emerald-400 flex items-center gap-0.5">
                            <ShieldCheck className="w-3 h-3" />
                            {lang === 'sv' ? 'Säker' : 'Safe'}
                          </span>
                        ) : (
                          <span
                            className={`flex items-center gap-0.5 ${
                              p.riskPct >= 40 ? 'text-rose-300' : 'text-amber-300'
                            }`}
                          >
                            <Dices className="w-3 h-3" />
                            {p.riskPct}% {lang === 'sv' ? 'twist/risk' : 'risk'}
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => onStartProject(p.id)}
                        className="px-2.5 py-0.5 rounded bg-sky-500 hover:bg-sky-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-bold text-[10.5px] transition cursor-pointer disabled:cursor-not-allowed"
                      >
                        {lang === 'sv' ? 'Bygg' : 'Build'}
                      </button>
                    </div>
                  )}

                  {/* Building Progress Bar */}
                  {p.status === 'building' && (
                    <div className="pt-0.5">
                      <div className="flex justify-between text-[9.5px] font-mono text-sky-300 mb-0.5">
                        <span>
                          {lang === 'sv'
                            ? `Bygger (${p.progressTicks}/${p.durationTicks}t)...`
                            : `Building (${p.progressTicks}/${p.durationTicks}t)...`}
                        </span>
                        <span>{pct}%</span>
                      </div>
                      <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                        <div className="h-full bg-sky-400 transition-all" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  )}

                  {/* Finished Outcome Report (Success / Plot Twist / Backfire / Veto) */}
                  {p.status === 'completed' && (
                    <div className="text-[10.5px] text-emerald-300 leading-snug flex items-start gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{p.outcomeNote ? p.outcomeNote[lang] : lang === 'sv' ? 'I drift!' : 'Online!'}</span>
                    </div>
                  )}

                  {p.status === 'twisted' && (
                    <div className="text-[10.5px] text-amber-200 leading-snug flex items-start gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                      <span>{p.outcomeNote?.[lang]}</span>
                    </div>
                  )}

                  {p.status === 'failed' && (
                    <div className="text-[10.5px] text-rose-200 leading-snug flex items-start gap-1.5">
                      <XCircle className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                      <span>{p.outcomeNote?.[lang]}</span>
                    </div>
                  )}

                  {p.status === 'vetoed' && (
                    <div className="text-[10.5px] text-rose-200 leading-snug flex items-start gap-1.5">
                      <ShieldX className="w-3.5 h-3.5 text-rose-400 shrink-0 mt-0.5" />
                      <span>{p.outcomeNote?.[lang]}</span>
                    </div>
                  )}
                </div>
              );
            })
          ))}

        {/* TAB 3: CONNECTION QUEUE */}
        {tab === 'queue' && (
          <>
            <div className="bg-slate-900/90 border border-amber-500/40 rounded-lg p-2 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-[11px] font-bold text-amber-300 flex items-center gap-1">
                  <PauseOctagon className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">
                    {lang === 'sv' ? 'Anslutningsstopp (7 mån)' : 'Connection Moratorium'}
                  </span>
                </div>
                <div className="text-[9.5px] text-slate-400">
                  {moratoriumTicks > 0
                    ? `${moratoriumTicks}t ${lang === 'sv' ? 'kvar' : 'left'}`
                    : lang === 'sv'
                      ? 'Frys kön i 35t (+4% Folket)'
                      : 'Freeze queue 35t (+4% Public)'}
                </div>
              </div>
              <button
                type="button"
                disabled={moratoriumTicks > 0}
                onClick={onTriggerMoratorium}
                className="px-2 py-1 rounded bg-amber-500/20 border border-amber-400 text-amber-200 hover:bg-amber-500/30 disabled:opacity-40 text-[10.5px] font-bold shrink-0 cursor-pointer"
              >
                {moratoriumTicks > 0 ? `${moratoriumTicks}t` : lang === 'sv' ? 'Pausa' : 'Freeze'}
              </button>
            </div>

            {applicants.length === 0 ? (
              <div className="text-center py-8 text-xs text-slate-400">
                {lang === 'sv' ? 'Anslutningskön är tom!' : 'Connection queue is empty!'}
              </div>
            ) : (
              applicants.map((app) => (
                <div
                  key={app.id}
                  className="rounded-lg border border-slate-800 bg-slate-900/75 p-2 text-xs space-y-1"
                >
                  <div className="flex items-start justify-between gap-1.5">
                    <div className="min-w-0">
                      <div className="font-bold text-white text-[11.5px] truncate">{app.name}</div>
                      <div className="text-[9.5px] text-sky-300 font-mono">
                        {app.zone} · <strong>+{app.demandMW} MW</strong>
                      </div>
                    </div>
                    <span className="text-[9.5px] font-mono bg-emerald-950/80 border border-emerald-700/60 text-emerald-300 px-1.5 py-0.5 rounded shrink-0">
                      +{app.feeMdr} Mdr
                    </span>
                  </div>

                  <p className="text-[10.5px] text-slate-300 leading-snug">{app.pitch[lang]}</p>

                  <div className="pt-0.5 flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={moratoriumTicks > 0}
                      onClick={() => onAcceptApplicant(app.id)}
                      className="flex-1 py-1 px-1.5 rounded bg-emerald-600/25 border border-emerald-500/60 hover:bg-emerald-600/40 disabled:opacity-35 text-emerald-200 font-semibold text-[10.5px] flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <ThumbsUp className="w-3 h-3" />
                      {lang === 'sv' ? 'Anslut' : 'Approve'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onRejectApplicant(app.id)}
                      className="flex-1 py-1 px-1.5 rounded bg-rose-950/50 border border-rose-700/60 hover:border-rose-400 text-rose-200 font-semibold text-[10.5px] flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <ThumbsDown className="w-3 h-3" />
                      {lang === 'sv' ? 'Avslå' : 'Reject'}
                    </button>
                  </div>
                </div>
              ))
            )}
          </>
        )}
      </div>
    </div>
  );
};
