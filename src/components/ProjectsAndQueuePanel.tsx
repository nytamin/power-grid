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
    <section className="desk-panel p-3 flex flex-col h-full min-h-0 gap-2">
      {/* 3 Quiet Segmented Tabs: TSOs | Upgrades | Queue */}
      <div className="grid grid-cols-3 gap-1 bg-[#19191b] p-1 rounded-[10px] border border-white/[0.08] shrink-0">
        <button
          type="button"
          onClick={() => setTab('tso')}
          className={`h-8 px-2 rounded-[6px] text-xs font-medium flex items-center justify-center gap-1.5 transition-colors duration-150 ease-desk cursor-pointer ${
            tab === 'tso'
              ? 'bg-[#232325] text-[#ededed] border border-white/[0.14]'
              : 'text-[#85858b] hover:text-[#ededed]'
          }`}
        >
          <Globe2 className="w-4 h-4 stroke-[1.5] text-[#85858b] shrink-0" />
          <span className="truncate">{lang === 'sv' ? 'Grannar' : 'TSOs'}</span>
        </button>

        <button
          type="button"
          onClick={() => setTab('projects')}
          className={`h-8 px-2 rounded-[6px] text-xs font-medium flex items-center justify-center gap-1.5 transition-colors duration-150 ease-desk cursor-pointer ${
            tab === 'projects'
              ? 'bg-[#232325] text-[#ededed] border border-white/[0.14]'
              : 'text-[#85858b] hover:text-[#ededed]'
          }`}
        >
          <HardHat className="w-4 h-4 stroke-[1.5] text-[#85858b] shrink-0" />
          <span className="truncate">{lang === 'sv' ? 'Nätplan' : 'Upgrades'}</span>
          {buildingCount > 0 && (
            <span className="font-mono text-[11px] text-[#eab308]">{buildingCount}</span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setTab('queue')}
          className={`h-8 px-2 rounded-[6px] text-xs font-medium flex items-center justify-center gap-1.5 transition-colors duration-150 ease-desk cursor-pointer ${
            tab === 'queue'
              ? 'bg-[#232325] text-[#ededed] border border-white/[0.14]'
              : 'text-[#85858b] hover:text-[#ededed]'
          }`}
        >
          <Building2 className="w-4 h-4 stroke-[1.5] text-[#85858b] shrink-0" />
          <span className="truncate">{lang === 'sv' ? 'Kö' : 'Queue'}</span>
          {applicants.length > 0 && (
            <span className="font-mono text-[11px] text-[#eab308]">{applicants.length}</span>
          )}
        </button>
      </div>

      {/* UPGRADES FILTER & HIDE-FINISHED TOOLBAR */}
      {tab === 'projects' && (
        <div className="space-y-1 shrink-0">
          {/* Emoji-free Category Filter Bar */}
          <div className="grid grid-cols-5 gap-1 text-[11px]">
            {(
              [
                { id: 'all', en: 'All', sv: 'Alla' },
                { id: 'quick', en: 'Quick', sv: 'Snabb' },
                { id: 'grid', en: 'Grid', sv: 'Nät' },
                { id: 'power', en: 'Power', sv: 'Kraft' },
                { id: 'flex', en: 'Flex', sv: 'Flex' },
              ] as Array<{ id: UpgradeFilter; en: string; sv: string }>
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`h-7 rounded-[6px] border font-medium transition-colors duration-150 ease-desk cursor-pointer truncate ${
                  filter === f.id
                    ? 'bg-[#232325] border-white/[0.18] text-[#ededed]'
                    : 'bg-[#19191b] border-white/[0.06] text-[#85858b] hover:text-[#ededed]'
                }`}
              >
                {f[lang]}
              </button>
            ))}
          </div>

          {/* Hide Finished / Show Hidden Bar */}
          {(visibleFinishedCount > 0 || hiddenFinishedCount > 0) && (
            <div className="flex items-center justify-between gap-2 bg-[#19191b] border border-white/[0.08] rounded-[8px] px-2 py-1 text-[11px]">
              {visibleFinishedCount > 0 ? (
                <button
                  type="button"
                  onClick={onHideAllFinishedProjects}
                  className="text-[#a1a1a6] hover:text-[#ededed] flex items-center gap-2 font-medium transition-colors duration-150 ease-desk cursor-pointer"
                >
                  <EyeOff className="w-4 h-4 stroke-[1.5] text-[#85858b]" />
                  <span>
                    {lang === 'sv'
                      ? `Dölj klara (${visibleFinishedCount})`
                      : `Hide finished (${visibleFinishedCount})`}
                  </span>
                </button>
              ) : (
                <span className="text-[#85858b]">
                  {lang === 'sv' ? 'Klara projekt dolda' : 'Finished hidden'}
                </span>
              )}

              {hiddenFinishedCount > 0 && (
                <button
                  type="button"
                  onClick={onShowAllHiddenProjects}
                  className="text-[#a1a1a6] hover:text-[#ededed] flex items-center gap-2 font-mono transition-colors duration-150 ease-desk cursor-pointer"
                >
                  <Eye className="w-4 h-4 stroke-[1.5] text-[#85858b]" />
                  <span>
                    {lang === 'sv'
                      ? `Visa (${hiddenFinishedCount})`
                      : `Show (${hiddenFinishedCount})`}
                  </span>
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* SCROLLABLE BODY */}
      <div className="flex-1 min-h-0 overflow-y-auto desk-scroll pr-1 space-y-2">
        {/* TAB 1: NEIGHBORING TSO COOPERATION */}
        {tab === 'tso' && (
          <>
            <div className="grid grid-cols-1 gap-2">
              <button
                type="button"
                onClick={onTogglePicassoPool}
                className={`w-full text-left p-3 rounded-[10px] border text-xs transition-colors duration-150 ease-desk cursor-pointer ${
                  nordicPicassoPool
                    ? 'bg-[#232325] border-[#eab308]/50 text-[#ededed]'
                    : 'bg-[#19191b] border-white/[0.08] text-[#a1a1a6] hover:border-white/[0.18]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-[#ededed] flex items-center gap-2 truncate">
                    <Network className="w-4 h-4 stroke-[1.5] text-[#85858b] shrink-0" />
                    <span className="truncate">
                      {lang === 'sv' ? 'Nordisk PICASSO-pool' : 'Nordic PICASSO pool'}
                    </span>
                    <kbd className="desk-keycap hidden xl:inline-flex">P</kbd>
                  </span>
                  <span
                    className={`font-mono text-[11px] font-medium shrink-0 ${
                      nordicPicassoPool ? 'text-[#4ade80]' : 'text-[#85858b]'
                    }`}
                  >
                    {nordicPicassoPool
                      ? lang === 'sv'
                        ? 'Poolad'
                        : 'Pooled'
                      : lang === 'sv'
                        ? 'Enskild'
                        : 'Solo'}
                  </span>
                </div>
                <div className="text-[11px] text-[#85858b] mt-1">
                  {lang === 'sv'
                    ? 'Höjer auto-aFRR till +240/-290 MW och minskar EU-tryck'
                    : 'Expands auto-aFRR to +240/-290 MW and eases EU pressure'}
                </div>
              </button>

              <button
                type="button"
                disabled={!hvdcEpcActive && tsoGoodwill <= 12}
                onClick={onToggleHvdcEpc}
                className={`w-full text-left p-3 rounded-[10px] border text-xs transition-colors duration-150 ease-desk cursor-pointer disabled:opacity-40 ${
                  hvdcEpcActive
                    ? 'bg-[#232325] border-[#eab308]/60 text-[#ededed]'
                    : 'bg-[#19191b] border-white/[0.08] text-[#a1a1a6] hover:border-white/[0.18]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-medium text-[#ededed] flex items-center gap-2 truncate">
                    <Zap className="w-4 h-4 stroke-[1.5] text-[#85858b] shrink-0" />
                    <span className="truncate">
                      {lang === 'sv' ? 'HVDC nödeffekt (+1 200 MW)' : 'HVDC emergency (+1,200 MW)'}
                    </span>
                  </span>
                  <span
                    className={`font-mono text-[11px] font-medium shrink-0 ${
                      hvdcEpcActive ? 'text-[#eab308]' : 'text-[#85858b]'
                    }`}
                  >
                    {hvdcEpcActive
                      ? lang === 'sv'
                        ? 'Aktiv'
                        : 'Active'
                      : lang === 'sv'
                        ? 'Redo'
                        : 'Standby'}
                  </span>
                </div>
                <div className="text-[11px] text-[#85858b] mt-1">
                  {lang === 'sv'
                    ? 'Lagligt nödstöd på alla 5 HVDC-länkar, förbrukar TSO-stöd'
                    : 'Legal emergency support across 5 HVDC links, draws TSO trust'}
                </div>
              </button>
            </div>

            {neighborOrder.map((nId) => {
              const n = neighbors[nId];
              return (
                <div
                  key={nId}
                  title={n.statusNote[lang]}
                  className="desk-card p-2 text-xs space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="px-1.5 py-0.5 rounded-[4px] bg-[#141415] border border-white/[0.08] font-mono text-[11px] text-[#a1a1a6] shrink-0">
                        {n.countryCode}
                      </span>
                      <span className="font-medium text-[#ededed] truncate">{n.tsoName}</span>
                      <span className="text-[11px] font-mono text-[#85858b] shrink-0">
                        {n.primaryZone}
                      </span>
                    </div>
                    <span
                      className={`font-mono text-xs font-medium shrink-0 ${
                        n.netFlowMW >= 0 ? 'text-[#4ade80]' : 'text-[#eab308]'
                      }`}
                    >
                      {n.netFlowMW >= 0 ? `+${n.netFlowMW}` : n.netFlowMW} MW
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-1 font-mono text-[11px]">
                    <button
                      type="button"
                      onClick={() => onSetCountertrade(nId, -350)}
                      className={`h-6 rounded-[6px] border transition-colors duration-150 ease-desk cursor-pointer ${
                        n.countertradeMW < 0
                          ? 'bg-[#232325] border-white/[0.24] text-[#ededed] font-medium'
                          : 'bg-[#141415] border-white/[0.06] text-[#85858b] hover:text-[#ededed]'
                      }`}
                    >
                      -350
                    </button>
                    <button
                      type="button"
                      onClick={() => onSetCountertrade(nId, 0)}
                      className={`h-6 rounded-[6px] border transition-colors duration-150 ease-desk cursor-pointer ${
                        n.countertradeMW === 0
                          ? 'bg-[#232325] border-white/[0.16] text-[#ededed] font-medium'
                          : 'bg-[#141415] border-white/[0.06] text-[#85858b] hover:text-[#ededed]'
                      }`}
                    >
                      {lang === 'sv' ? 'Marknad' : 'Market'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onSetCountertrade(nId, 350)}
                      className={`h-6 rounded-[6px] border transition-colors duration-150 ease-desk cursor-pointer ${
                        n.countertradeMW > 0
                          ? 'bg-[#232325] border-[#4ade80]/50 text-[#ededed] font-medium'
                          : 'bg-[#141415] border-white/[0.06] text-[#85858b] hover:text-[#ededed]'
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

        {/* TAB 2: 32 MULTI-OUTCOME GRID UPGRADES */}
        {tab === 'projects' &&
          (displayedProjects.length === 0 ? (
            <div className="text-center py-8 text-xs text-[#85858b]">
              {lang === 'sv'
                ? 'Inga synliga projekt i denna kategori'
                : 'No visible upgrades in this category'}
            </div>
          ) : (
            displayedProjects.map((p) => {
              const canAfford = bottleneckMdr >= p.costMdr;
              const ratio = Math.min(1, p.progressTicks / Math.max(1, p.durationTicks));
              const pct = Math.round(ratio * 100);
              const isDone = isFinishedStatus(p.status);

              const cardStyle =
                p.status === 'completed'
                  ? 'bg-[#19191b] border-[#4ade80]/35'
                  : p.status === 'twisted'
                    ? 'bg-[#19191b] border-[#eab308]/45'
                    : p.status === 'failed' || p.status === 'vetoed'
                      ? 'bg-[#19191b] border-[#f87171]/45'
                      : p.status === 'building'
                        ? 'bg-[#232325] border-[#eab308]/50'
                        : 'bg-[#19191b] border-white/[0.08] hover:border-white/[0.18]';

              return (
                <div
                  key={p.id}
                  className={`rounded-[10px] border p-3 text-xs space-y-2 transition-colors duration-150 ease-desk ${cardStyle}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="font-medium text-[#ededed] leading-snug">{p.title[lang]}</div>
                    {isDone ? (
                      <button
                        type="button"
                        onClick={() => onHideProject(p.id)}
                        title={
                          lang === 'sv' ? 'Dölj detta klara projekt' : 'Hide finished upgrade'
                        }
                        className="h-6 px-2 rounded-[6px] bg-[#141415] border border-white/[0.08] hover:border-white/[0.2] text-[11px] font-mono text-[#a1a1a6] hover:text-[#ededed] flex items-center gap-1 shrink-0 transition-colors duration-150 ease-desk cursor-pointer"
                      >
                        <X className="w-4 h-4 stroke-[1.5]" />
                        <span>{lang === 'sv' ? 'Dölj' : 'Hide'}</span>
                      </button>
                    ) : (
                      <span className="font-mono text-xs font-medium text-[#eab308] shrink-0">
                        {p.costMdr} Mdr
                      </span>
                    )}
                  </div>

                  {!isDone && (
                    <>
                      <p className="text-[11px] text-[#a1a1a6] leading-relaxed">
                        {p.description[lang]}
                      </p>
                      <p className="text-[11px] text-[#85858b] leading-snug pl-2 border-l border-white/[0.12]">
                        {p.irony[lang]}
                      </p>
                    </>
                  )}

                  {p.status === 'available' && (
                    <div className="pt-0.5 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-3 text-[11px] font-mono text-[#85858b]">
                        <span className="flex items-center gap-1">
                          <Clock className="w-4 h-4 stroke-[1.5]" />
                          <span>{p.durationTicks}t</span>
                        </span>
                        {p.riskPct === 0 ? (
                          <span className="text-[#4ade80] flex items-center gap-1">
                            <ShieldCheck className="w-4 h-4 stroke-[1.5]" />
                            <span>{lang === 'sv' ? 'Säker' : 'Safe'}</span>
                          </span>
                        ) : (
                          <span
                            className={`flex items-center gap-1 ${
                              p.riskPct >= 40 ? 'text-[#f87171]' : 'text-[#eab308]'
                            }`}
                          >
                            <Dices className="w-4 h-4 stroke-[1.5]" />
                            <span>
                              {p.riskPct}% {lang === 'sv' ? 'risk' : 'risk'}
                            </span>
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        disabled={!canAfford}
                        onClick={() => onStartProject(p.id)}
                        className="h-7 px-3 rounded-[6px] bg-[#ededed] hover:bg-white active:scale-[0.98] disabled:bg-[#232325] disabled:text-[#85858b] text-[#0f0f10] font-medium text-xs transition-[transform,background-color] duration-150 ease-desk cursor-pointer disabled:cursor-not-allowed"
                      >
                        {lang === 'sv' ? 'Bygg' : 'Build'}
                      </button>
                    </div>
                  )}

                  {p.status === 'building' && (
                    <div className="space-y-1 pt-0.5">
                      <div className="flex justify-between text-[11px] font-mono text-[#a1a1a6]">
                        <span>
                          {lang === 'sv'
                            ? `Bygger (${p.progressTicks}/${p.durationTicks}t)`
                            : `Building (${p.progressTicks}/${p.durationTicks}t)`}
                        </span>
                        <span className="text-[#ededed]">{pct}%</span>
                      </div>
                      <div className="h-1.5 bg-[#141415] rounded-[3px] overflow-hidden">
                        <div
                          className="h-full w-full bg-[#eab308] origin-left transition-transform duration-200 ease-desk"
                          style={{ transform: `scaleX(${ratio})` }}
                        />
                      </div>
                    </div>
                  )}

                  {p.status === 'completed' && (
                    <div className="text-[11px] text-[#a1a1a6] leading-snug flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 stroke-[1.5] text-[#4ade80] shrink-0 mt-0.5" />
                      <span>
                        {p.outcomeNote
                          ? p.outcomeNote[lang]
                          : lang === 'sv'
                            ? 'I drift'
                            : 'Commissioned'}
                      </span>
                    </div>
                  )}

                  {p.status === 'twisted' && (
                    <div className="text-[11px] text-[#a1a1a6] leading-snug flex items-start gap-2">
                      <AlertTriangle className="w-4 h-4 stroke-[1.5] text-[#eab308] shrink-0 mt-0.5" />
                      <span>{p.outcomeNote?.[lang]}</span>
                    </div>
                  )}

                  {p.status === 'failed' && (
                    <div className="text-[11px] text-[#a1a1a6] leading-snug flex items-start gap-2">
                      <XCircle className="w-4 h-4 stroke-[1.5] text-[#f87171] shrink-0 mt-0.5" />
                      <span>{p.outcomeNote?.[lang]}</span>
                    </div>
                  )}

                  {p.status === 'vetoed' && (
                    <div className="text-[11px] text-[#a1a1a6] leading-snug flex items-start gap-2">
                      <ShieldX className="w-4 h-4 stroke-[1.5] text-[#f87171] shrink-0 mt-0.5" />
                      <span>{p.outcomeNote?.[lang]}</span>
                    </div>
                  )}
                </div>
              );
            })
          ))}

        {/* TAB 3: INDUSTRIAL & AI CONNECTION QUEUE */}
        {tab === 'queue' && (
          <>
            <div className="desk-card p-3 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="text-xs font-medium text-[#ededed] flex items-center gap-2">
                  <PauseOctagon className="w-4 h-4 stroke-[1.5] text-[#85858b] shrink-0" />
                  <span className="truncate">
                    {lang === 'sv' ? 'Anslutningsstopp' : 'Connection moratorium'}
                  </span>
                </div>
                <div className="text-[11px] text-[#85858b] mt-0.5">
                  {moratoriumTicks > 0
                    ? `${moratoriumTicks}t ${lang === 'sv' ? 'återstår' : 'remaining'}`
                    : lang === 'sv'
                      ? 'Frys kön i 35t (+4% tålamod)'
                      : 'Freeze queue 35t (+4% approval)'}
                </div>
              </div>
              <button
                type="button"
                disabled={moratoriumTicks > 0}
                onClick={onTriggerMoratorium}
                className="h-7 px-3 rounded-[6px] bg-[#232325] border border-white/[0.14] hover:border-white/[0.26] disabled:opacity-40 text-xs font-medium text-[#ededed] shrink-0 transition-colors duration-150 ease-desk cursor-pointer"
              >
                {moratoriumTicks > 0
                  ? `${moratoriumTicks}t`
                  : lang === 'sv'
                    ? 'Frys kö'
                    : 'Freeze'}
              </button>
            </div>

            {applicants.length === 0 ? (
              <div className="text-center py-8 text-xs text-[#85858b]">
                {lang === 'sv' ? 'Anslutningskön är tom' : 'Connection queue is empty'}
              </div>
            ) : (
              applicants.map((app) => (
                <div key={app.id} className="desk-card p-3 text-xs space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="font-medium text-[#ededed] truncate">{app.name}</div>
                      <div className="text-[11px] text-[#a1a1a6] font-mono mt-0.5">
                        {app.zone} · <span className="text-[#ededed]">+{app.demandMW} MW</span>
                      </div>
                    </div>
                    <span className="text-[11px] font-mono text-[#4ade80] shrink-0">
                      +{app.feeMdr} Mdr
                    </span>
                  </div>

                  <p className="text-[11px] text-[#a1a1a6] leading-relaxed">{app.pitch[lang]}</p>

                  <div className="pt-0.5 grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      disabled={moratoriumTicks > 0}
                      onClick={() => onAcceptApplicant(app.id)}
                      className="h-7 px-2 rounded-[6px] bg-[#ededed] hover:bg-white active:scale-[0.98] disabled:opacity-35 text-[#0f0f10] font-medium text-xs transition-[transform,background-color] duration-150 ease-desk cursor-pointer"
                    >
                      {lang === 'sv' ? 'Anslut' : 'Approve'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onRejectApplicant(app.id)}
                      className="h-7 px-2 rounded-[6px] bg-[#232325] border border-white/[0.12] hover:border-white/[0.24] active:scale-[0.98] text-[#a1a1a6] hover:text-[#ededed] font-medium text-xs transition-[transform,border-color,color] duration-150 ease-desk cursor-pointer"
                    >
                      {lang === 'sv' ? 'Avslå' : 'Reject'}
                    </button>
                  </div>
                </div>
              ))
            )}
          </>
        )}
      </div>
    </section>
  );
};
