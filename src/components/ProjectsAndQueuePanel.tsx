import React, { useState } from 'react';
import {
  ArrowLeftRight,
  BookOpen,
  Building2,
  CheckCircle2,
  Clock,
  Globe2,
  HardHat,
  Network,
  PauseOctagon,
  ShieldX,
  ThumbsDown,
  ThumbsUp,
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
  onAcceptApplicant: (id: string) => void;
  onRejectApplicant: (id: string) => void;
  onTriggerMoratorium: () => void;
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
  onAcceptApplicant,
  onRejectApplicant,
  onTriggerMoratorium,
}) => {
  const [tab, setTab] = useState<'tso' | 'projects' | 'queue' | 'manual'>('tso');
  const neighborOrder: NeighborTSOId[] = [
    'NO_STATNETT',
    'FI_FINGRID',
    'DK_ENERGINET',
    'DE_50HERTZ',
    'PL_PSE',
    'LT_LITGRID',
  ];

  return (
    <div className="scada-panel rounded-xl p-3.5 flex flex-col h-full">
      {/* 4 Tabs: Neighbor TSOs | Grid Upgrades | Queue | Guide */}
      <div className="grid grid-cols-4 gap-1 bg-slate-950/90 p-1 rounded-lg border border-slate-800 mb-3">
        <button
          type="button"
          onClick={() => setTab('tso')}
          className={`py-1.5 px-1 rounded text-[10.5px] font-bold flex items-center justify-center gap-1 transition cursor-pointer ${
            tab === 'tso'
              ? 'bg-indigo-500/25 text-indigo-200 border border-indigo-400/60'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Globe2 className="w-3.5 h-3.5" />
          {lang === 'sv' ? 'Grann-TSO' : 'TSO Coop'}
        </button>

        <button
          type="button"
          onClick={() => setTab('projects')}
          className={`py-1.5 px-1 rounded text-[10.5px] font-bold flex items-center justify-center gap-1 transition cursor-pointer ${
            tab === 'projects'
              ? 'bg-sky-500/20 text-sky-200 border border-sky-500/50'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <HardHat className="w-3.5 h-3.5" />
          {lang === 'sv' ? 'Nätplan' : 'Upgrades'}
        </button>

        <button
          type="button"
          onClick={() => setTab('queue')}
          className={`py-1.5 px-1 rounded text-[10.5px] font-bold flex items-center justify-center gap-1 transition relative cursor-pointer ${
            tab === 'queue'
              ? 'bg-amber-500/20 text-amber-200 border border-amber-500/50'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Building2 className="w-3.5 h-3.5" />
          {lang === 'sv' ? 'Kö' : 'Queue'}
          {applicants.length > 0 && (
            <span className="px-1 text-[9.5px] font-mono rounded-full bg-amber-500 text-slate-950 font-bold">
              {applicants.length}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setTab('manual')}
          className={`py-1.5 px-1 rounded text-[10.5px] font-bold flex items-center justify-center gap-1 transition cursor-pointer ${
            tab === 'manual'
              ? 'bg-emerald-500/20 text-emerald-200 border border-emerald-500/50'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <BookOpen className="w-3.5 h-3.5" />
          {lang === 'sv' ? 'Manual' : 'Guide'}
        </button>
      </div>

      {/* TAB 1: EXTERNAL COOPERATING TSOs (Statnett, Fingrid, Energinet, 50Hertz, PSE, Litgrid) */}
      {tab === 'tso' && (
        <div className="space-y-2.5 overflow-y-auto pr-1 max-h-[640px]">
          {/* TSO Goodwill / Solidarity Bar */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-2.5">
            <div className="flex justify-between text-[11px] font-semibold">
              <span className="text-indigo-300">
                {lang === 'sv' ? 'Grann-TSO Goodwill & Solidaritet' : 'Neighbor TSO Goodwill & Trust'}
              </span>
              <span className="font-mono text-white">{tsoGoodwill.toFixed(0)}%</span>
            </div>
            <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden mt-1.5">
              <div
                className={`h-full transition-all ${
                  tsoGoodwill < 25 ? 'bg-rose-500' : 'bg-indigo-400'
                }`}
                style={{ width: `${tsoGoodwill}%` }}
              />
            </div>
          </div>

          {/* 1. Joint Nordic NBM / PICASSO & MARI Reserve Pooling */}
          <button
            type="button"
            onClick={onTogglePicassoPool}
            className={`w-full text-left p-2.5 rounded-lg border text-xs transition cursor-pointer ${
              nordicPicassoPool
                ? 'bg-indigo-950/50 border-indigo-400 text-indigo-100'
                : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:border-slate-700'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-bold flex items-center gap-1.5">
                <Network className="w-3.5 h-3.5 text-indigo-400" />
                {lang === 'sv' ? 'Nordisk NBM / PICASSO-Samkörning' : 'Nordic NBM / PICASSO Reserve Pool'}
              </span>
              <span className="font-mono text-[10.5px] font-bold">
                {nordicPicassoPool ? 'POOLAD' : ' ENSKILD'}
              </span>
            </div>
            <div className="text-[10px] text-slate-400 mt-1">
              {lang === 'sv'
                ? 'Delar aFRR/imbalance netting med Statnett, Fingrid & Energinet (höjer aFRR till +240/-290 MW & blidkar EU!).'
                : 'Pools aFRR & imbalance netting across Nordic TSOs (boosts auto aFRR to +240/-290 MW & lowers EU Fury).'}
            </div>
          </button>

          {/* 2. Coordinated HVDC Nödeffekt (Emergency Power Control — EPC) */}
          <button
            type="button"
            disabled={!hvdcEpcActive && tsoGoodwill <= 12}
            onClick={onToggleHvdcEpc}
            className={`w-full text-left p-2.5 rounded-lg border text-xs transition cursor-pointer disabled:opacity-40 ${
              hvdcEpcActive
                ? 'bg-rose-950/60 border-rose-400 text-rose-100 shadow-[0_0_15px_rgba(244,63,94,0.2)]'
                : 'bg-slate-900/80 border-slate-800 text-slate-300 hover:border-rose-500/50'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="font-bold flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-rose-400" />
                {lang === 'sv' ? 'HVDC Nödeffekt (EPC · +1 200 MW)' : 'HVDC Emergency Power (EPC · +1,200 MW)'}
              </span>
              <span className="font-mono text-[10.5px] font-bold">
                {hvdcEpcActive ? 'AKTIV' : 'REDO'}
              </span>
            </div>
            <div className="text-[10px] text-slate-400 mt-1">
              {lang === 'sv'
                ? 'Lagligt TSO-nödbistånd på Fenno-Skan, Konti-Skan, SwePol, NordBalt & Baltic Cable! Räddar SE3/SE4 utan EU-böter, men tär på TSO-Goodwill.'
                : 'Legal TSO emergency support across all 5 HVDC cables (+1,200 MW into SE3/SE4) without ACER fines! Drains TSO Goodwill while active.'}
            </div>
          </button>

          {/* 3. Individual Neighbor TSO Cards & Mothandel (Countertrading) */}
          <div className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-400 pt-1 flex items-center gap-1">
            <ArrowLeftRight className="w-3.5 h-3.5 text-sky-400" />
            {lang === 'sv' ? 'Bilateral Mothandel per Grann-TSO' : 'Bilateral Countertrading (Mothandel)'}
          </div>

          {neighborOrder.map((nId) => {
            const n = neighbors[nId];
            return (
              <div
                key={nId}
                className="rounded-lg border border-slate-800 bg-slate-900/75 p-2.5 text-xs space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <div className="font-bold text-white flex items-center gap-1.5">
                    <span>{n.flag}</span>
                    <span>{n.tsoName}</span>
                    <span className="text-[10px] font-mono text-slate-400">({n.primaryZone})</span>
                  </div>
                  <span
                    className={`font-mono text-xs font-bold ${
                      n.netFlowMW >= 0 ? 'text-emerald-300' : 'text-amber-300'
                    }`}
                  >
                    {n.netFlowMW >= 0 ? `+${n.netFlowMW}` : n.netFlowMW} MW
                  </span>
                </div>

                <div className="text-[10px] text-sky-300/90 font-mono">{n.interconnectorName[lang]}</div>
                <p className="text-[10px] text-slate-400 leading-snug">{n.statusNote[lang]}</p>

                {/* Mothandel 3-way selector: Dump Surplus (-350) | Market (0) | Import Help (+350) */}
                <div className="grid grid-cols-3 gap-1 pt-0.5 font-mono text-[10px]">
                  <button
                    type="button"
                    onClick={() => onSetCountertrade(nId, -350)}
                    className={`py-1 rounded border transition cursor-pointer ${
                      n.countertradeMW < 0
                        ? 'bg-cyan-500/25 border-cyan-400 text-cyan-100 font-bold'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {lang === 'sv' ? 'Avlasta -350' : 'Export -350'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onSetCountertrade(nId, 0)}
                    className={`py-1 rounded border transition cursor-pointer ${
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
                    className={`py-1 rounded border transition cursor-pointer ${
                      n.countertradeMW > 0
                        ? 'bg-emerald-500/25 border-emerald-400 text-emerald-100 font-bold'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {lang === 'sv' ? 'Mothandel +350' : 'Support +350'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 2: GRID INVESTMENTS */}
      {tab === 'projects' && (
        <div className="space-y-2.5 overflow-y-auto pr-1 max-h-[640px]">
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

      {/* TAB 3: CONNECTION QUEUE */}
      {tab === 'queue' && (
        <div className="space-y-2.5 overflow-y-auto pr-1 max-h-[640px]">
          <div className="bg-slate-900/90 border border-amber-500/40 rounded-lg p-2.5 flex items-center justify-between gap-2">
            <div>
              <div className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                <PauseOctagon className="w-4 h-4" />
                {lang === 'sv' ? 'Anslutningsstopp (Dec 2026)' : '7-Month Connection Moratorium'}
              </div>
              <div className="text-[10px] text-slate-400">
                {moratoriumTicks > 0
                  ? lang === 'sv'
                    ? `Aktiv andningspaus (${moratoriumTicks} tick kvar)`
                    : `Moratorium active (${moratoriumTicks} ticks left)`
                  : lang === 'sv'
                    ? 'Pausa alla nya effektmonster i 35 tick (+4% Tålamod)'
                    : 'Freeze connection queue for 35 ticks (+4% Approval)'}
              </div>
            </div>
            <button
              type="button"
              disabled={moratoriumTicks > 0}
              onClick={onTriggerMoratorium}
              className="px-2.5 py-1 rounded bg-amber-500/20 border border-amber-400 text-amber-200 hover:bg-amber-500/30 disabled:opacity-40 text-[11px] font-bold shrink-0 cursor-pointer"
            >
              {moratoriumTicks > 0 ? `${moratoriumTicks}t` : lang === 'sv' ? 'Pausa' : 'Freeze'}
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
                    className="flex-1 py-1 px-2 rounded bg-emerald-600/25 border border-emerald-500/60 hover:bg-emerald-600/40 disabled:opacity-35 text-emerald-200 font-semibold text-[11px] flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <ThumbsUp className="w-3 h-3" />
                    {lang === 'sv' ? `Anslut (+${app.demandMW})` : `Approve (+${app.demandMW})`}
                  </button>
                  <button
                    type="button"
                    onClick={() => onRejectApplicant(app.id)}
                    className="flex-1 py-1 px-2 rounded bg-rose-950/50 border border-rose-700/60 hover:border-rose-400 text-rose-200 font-semibold text-[11px] flex items-center justify-center gap-1 cursor-pointer"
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

      {/* TAB 4: OPERATOR MANUAL */}
      {tab === 'manual' && (
        <div className="space-y-2.5 text-xs text-slate-300 overflow-y-auto pr-1 max-h-[640px] leading-relaxed">
          <div className="bg-slate-900/80 border border-slate-800 rounded-lg p-2.5">
            <h4 className="font-bold text-emerald-300 mb-1">
              1. {lang === 'sv' ? 'SVK 2026 Reserver: FCR → aFRR → mFRR' : 'SVK 2026 Reserve Cascade'}
            </h4>
            <p className="text-[11px] text-slate-400">
              {lang === 'sv'
                ? 'FCR-N (±226 MW) håller 49,90–50,10 Hz. Vid störning (t.ex. Oskarshamn 3) fångar FCR-D Upp (+547 MW) och FCR-D Ned (-528 MW) fallet. aFRR (+97/-124 MW) jobbar automatiskt, men DU måste ropa av manuell mFRR (+1 300/-1 155 MW) i det elområde som orsakar felet!'
                : 'FCR-N (±226 MW) guards 49.90–50.10 Hz. During major trips, FCR-D (+547/-528 MW) arrests the plunge while aFRR (+97/-124 MW) ramps in. YOU must manually dispatch mFRR (+1,300/-1,155 MW) in the culprit bidding zone to restore 50.00 Hz!'}
            </p>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 rounded-lg p-2.5">
            <h4 className="font-bold text-indigo-300 mb-1">
              2. {lang === 'sv' ? 'Samarbete med Grann-TSO:er' : 'Cooperating Neighboring TSOs'}
            </h4>
            <p className="text-[11px] text-slate-400">
              {lang === 'sv'
                ? 'Använd PICASSO-poolning med Statnett, Fingrid & Energinet för mer aFRR, beställ bilateral Mothandel (±350 MW) över gränserna, eller slå på HVDC Nödeffekt (+1 200 MW) i akut kris utan att få EU-böter!'
                : 'Join Nordic PICASSO pooling with Statnett, Fingrid & Energinet for larger aFRR, order bilateral Mothandel (±350 MW) across borders, or trigger legal HVDC Emergency Power (+1,200 MW) in acute crises!'}
            </p>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 rounded-lg p-2.5">
            <h4 className="font-bold text-amber-300 mb-1">
              3. {lang === 'sv' ? 'Flaskhalsmiljarder & Orsakande Elområde' : 'Culprit Zone & Bottleneck Billions'}
            </h4>
            <p className="text-[11px] text-slate-400">
              {lang === 'sv'
                ? 'Frekvensmätaren pekar direkt ut vilket elområde (SE1–SE4) som drar ner eller trycker upp Hz. Och kom ihåg: trånga 1950-talsledningar fyller din flaskhalskassa med miljarder — men gör skåningarna rasande!'
                : 'The Frequency Gauge diagnoses which bidding zone (SE1–SE4) is pulling Hz down or pushing it up. Meanwhile, North–South bottlenecks fill your SVK vault with billions — while angering southern households!'}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
