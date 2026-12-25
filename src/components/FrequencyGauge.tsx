import React from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  Coins,
  Droplets,
  Handshake,
  Scale,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { FrequencyCulprit, Language, ReserveState, ZoneId, ZoneState } from '../types';

interface FrequencyGaugeProps {
  frequencyHz: number;
  freqHistory: number[];
  dangerTicks: number;
  totalGenMW: number;
  totalDemandMW: number;
  netCrossBorderMW: number;
  reserves: ReserveState;
  netSystemImbalanceMW: number;
  inertiaScore: number;
  culprit: FrequencyCulprit;
  zones: Record<ZoneId, ZoneState>;
  bottleneckMdr: number;
  bottleneckRatePerTick: number;
  publicApproval: number;
  tsoGoodwill: number;
  euFury: number;
  hydroReservoirPct: number;
  onSelectZone: (z: ZoneId) => void;
  lang: Language;
}

export const FrequencyGauge: React.FC<FrequencyGaugeProps> = ({
  frequencyHz,
  freqHistory,
  dangerTicks,
  totalGenMW,
  totalDemandMW,
  netCrossBorderMW,
  reserves,
  netSystemImbalanceMW,
  inertiaScore,
  culprit,
  zones,
  bottleneckMdr,
  bottleneckRatePerTick,
  publicApproval,
  tsoGoodwill,
  euFury,
  hydroReservoirPct,
  onSelectZone,
  lang,
}) => {
  const dev = Math.abs(frequencyHz - 50.0);
  const isCritical = frequencyHz < 49.5 || frequencyHz > 50.5;
  const isWarn = !isCritical && dev > 0.1;

  const statusColor = isCritical
    ? 'text-rose-300 border-rose-500/80 bg-rose-950/60'
    : isWarn
      ? 'text-amber-300 border-amber-500/60 bg-amber-950/35'
      : 'text-emerald-300 border-emerald-500/40 bg-emerald-950/25';

  const clamped = Math.max(49.0, Math.min(51.0, frequencyHz));
  const needlePct = ((clamped - 49.0) / 2.0) * 100;

  const sumHydro =
    zones.SE1.genHydroMW + zones.SE2.genHydroMW + zones.SE3.genHydroMW + zones.SE4.genHydroMW;
  const sumWind =
    zones.SE1.genWindMW + zones.SE2.genWindMW + zones.SE3.genWindMW + zones.SE4.genWindMW;
  const sumNuclear = zones.SE3.genNuclearMW + zones.SE4.genNuclearMW;
  const sumThermal = zones.SE4.genThermalMW;
  const sumSolar =
    zones.SE1.genSolarMW + zones.SE2.genSolarMW + zones.SE3.genSolarMW + zones.SE4.genSolarMW;

  const sparkPoints = freqHistory
    .map((f, idx) => {
      const x = (idx / Math.max(1, freqHistory.length - 1)) * 96;
      const y = 26 - ((Math.max(49.2, Math.min(50.8, f)) - 49.2) / 1.6) * 22;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <div className="scada-panel rounded-xl px-3 py-2 relative overflow-hidden shrink-0">
      {isCritical && <div className="absolute inset-x-0 top-0 h-0.5 bg-rose-500 animate-pulse" />}

      {/* ROW 1: 50.00 Hz + National Power Balance Equation + 5 Compact Macro KPIs */}
      <div className="flex flex-wrap xl:flex-nowrap items-center justify-between gap-2">
        {/* A. Sacred 50.00 Hz Box + Mini Sparkline + Scale */}
        <div className="flex items-center gap-2 shrink-0">
          <div className={`px-2.5 py-1.5 rounded-lg border ${statusColor} flex items-center gap-2`}>
            {isCritical ? (
              <ShieldAlert className="w-5 h-5 text-rose-400 animate-bounce shrink-0" />
            ) : isWarn ? (
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            ) : (
              <Activity className="w-4 h-4 text-emerald-400 shrink-0" />
            )}
            <div>
              <div className="text-[9px] uppercase tracking-wider text-slate-400 font-semibold leading-none">
                {lang === 'sv' ? 'FREKVENS' : 'FREQUENCY'}
              </div>
              <div className="font-mono text-xl font-extrabold tracking-tight leading-tight">
                {frequencyHz.toFixed(2).replace('.', lang === 'sv' ? ',' : '.')}{' '}
                <span className="text-xs font-normal opacity-80">Hz</span>
              </div>
            </div>

            {/* Mini Sparkline */}
            <svg width="96" height="28" className="hidden sm:block overflow-visible ml-1">
              <line x1="0" y1="15" x2="96" y2="15" stroke="#334155" strokeDasharray="2 2" strokeWidth="1" />
              <polyline
                fill="none"
                stroke={isCritical ? '#fb7185' : isWarn ? '#fbbf24' : '#34d399'}
                strokeWidth="1.8"
                points={sparkPoints}
              />
            </svg>
          </div>

          {/* Compact Analog Needle Gauge */}
          <div className="hidden md:flex flex-col w-36 bg-slate-950/80 border border-slate-800 rounded-lg px-2 py-1">
            <div className="flex justify-between text-[8.5px] font-mono text-slate-400">
              <span className="text-rose-400">49.5</span>
              <span className="text-emerald-300 font-bold">50.0 Hz</span>
              <span className="text-rose-400">50.5</span>
            </div>
            <div className="relative h-2 rounded-full bg-slate-900 border border-slate-700 overflow-hidden my-0.5">
              <div className="absolute inset-y-0 left-0 w-[25%] bg-rose-900/60" />
              <div className="absolute inset-y-0 left-[25%] w-[20%] bg-amber-900/40" />
              <div className="absolute inset-y-0 left-[45%] w-[10%] bg-emerald-500/35 border-x border-emerald-400/70" />
              <div className="absolute inset-y-0 left-[55%] w-[20%] bg-amber-900/40" />
              <div className="absolute inset-y-0 right-0 w-[25%] bg-rose-900/60" />
              <div
                className="absolute top-0 bottom-0 w-1.5 rounded-sm bg-white shadow-[0_0_8px_#fff] transition-all duration-300 -translate-x-1/2"
                style={{ left: `${needlePct}%` }}
              />
            </div>
            <div className="text-[8.5px] font-mono text-slate-400 text-center">
              {lang === 'sv' ? `Svängmassa ${Math.round(inertiaScore * 100)}%` : `Inertia ${Math.round(inertiaScore * 100)}%`}
            </div>
          </div>
        </div>

        {/* B. National Power Equation: Production vs Consumption + Neighbor TSOs + Reserves */}
        <div className="grid grid-cols-5 gap-1.5 font-mono text-xs flex-1 min-w-[340px]">
          <div
            className="bg-slate-900/90 border border-sky-500/30 rounded-lg px-2 py-1"
            title={`Hydro ${sumHydro} MW | Wind ${sumWind} MW | Nuclear ${sumNuclear} MW | Solar ${sumSolar} MW | Oil ${sumThermal} MW`}
          >
            <div className="text-[8.5px] text-sky-300/90 font-sans font-semibold uppercase truncate">
              {lang === 'sv' ? 'Σ Produktion' : 'Σ Production'}
            </div>
            <div className="text-sky-300 font-extrabold text-sm leading-tight">
              {totalGenMW.toLocaleString()} <span className="text-[9px] font-normal">MW</span>
            </div>
          </div>

          <div className="bg-slate-900/90 border border-amber-500/30 rounded-lg px-2 py-1">
            <div className="text-[8.5px] text-amber-300/90 font-sans font-semibold uppercase truncate">
              {lang === 'sv' ? 'Σ Förbrukning' : 'Σ Demand (SE)'}
            </div>
            <div className="text-amber-300 font-extrabold text-sm leading-tight">
              {totalDemandMW.toLocaleString()} <span className="text-[9px] font-normal">MW</span>
            </div>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-lg px-2 py-1">
            <div className="text-[8.5px] text-slate-400 font-sans font-semibold uppercase truncate">
              {lang === 'sv' ? 'Σ Grann-TSO' : 'Σ TSO Net'}
            </div>
            <div
              className={`font-bold text-sm leading-tight ${
                netCrossBorderMW >= 0 ? 'text-emerald-300' : 'text-indigo-300'
              }`}
            >
              {netCrossBorderMW >= 0 ? `+${netCrossBorderMW}` : netCrossBorderMW}{' '}
              <span className="text-[9px] font-normal">MW</span>
            </div>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-lg px-2 py-1">
            <div className="text-[9px] text-slate-400 font-sans font-semibold uppercase truncate">
              {lang === 'sv' ? 'Σ Reserver' : 'Σ Reserves'}
            </div>
            <div
              className={`font-bold text-sm leading-tight ${
                reserves.totalActiveMW > 0
                  ? 'text-cyan-300'
                  : reserves.totalActiveMW < 0
                    ? 'text-fuchsia-300'
                    : 'text-slate-300'
              }`}
            >
              {reserves.totalActiveMW >= 0 ? `+${reserves.totalActiveMW}` : reserves.totalActiveMW}{' '}
              <span className="text-[9px] font-normal">MW</span>
            </div>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-lg px-2 py-1">
            <div className="text-[9px] text-slate-400 font-sans font-semibold uppercase truncate">
              {lang === 'sv' ? 'Obalans' : 'Net Drift'}
            </div>
            <div
              className={`font-bold text-sm leading-tight ${
                Math.abs(netSystemImbalanceMW) < 160
                  ? 'text-emerald-300'
                  : netSystemImbalanceMW > 0
                    ? 'text-cyan-300'
                    : 'text-rose-400'
              }`}
            >
              {netSystemImbalanceMW >= 0 ? `+${netSystemImbalanceMW}` : netSystemImbalanceMW}{' '}
              <span className="text-[9px] font-normal">MW</span>
            </div>
          </div>
        </div>

        {/* C. 5 Macro KPI Gauges Inline (Vault, Approval, TSO Trust, EU Fury, Hydro Reservoir) */}
        <div className="grid grid-cols-5 gap-1.5 shrink-0 min-w-[330px]">
          <div
            className="bg-slate-950/85 border border-slate-800 rounded-lg px-2 py-1"
            title={lang === 'sv' ? `Flaskhalsintäkter (+${bottleneckRatePerTick} Mdr/tick)` : `Bottleneck Vault (+${bottleneckRatePerTick} Mdr/tick)`}
          >
            <div className="text-[9px] text-slate-400 flex items-center gap-1">
              <Coins className="w-3 h-3 text-amber-400 shrink-0" />
              <span className="truncate">{lang === 'sv' ? 'Kassa' : 'Vault'}</span>
            </div>
            <div className="font-mono text-xs font-extrabold text-amber-300">
              {bottleneckMdr.toFixed(1)} <span className="text-[9px] font-normal">Mdr</span>
            </div>
          </div>

          <div
            className="bg-slate-950/85 border border-slate-800 rounded-lg px-2 py-1"
            title={lang === 'sv' ? 'Folkets Tålamod (0% = Sparkad!)' : 'Public Approval (0% = Fired!)'}
          >
            <div className="text-[9px] text-slate-400 flex items-center gap-1">
              <Users className="w-3 h-3 text-emerald-400 shrink-0" />
              <span className="truncate">{lang === 'sv' ? 'Folket' : 'Public'}</span>
            </div>
            <div
              className={`font-mono text-xs font-extrabold ${
                publicApproval < 25 ? 'text-rose-400 animate-pulse' : 'text-emerald-300'
              }`}
            >
              {publicApproval.toFixed(0)}%
            </div>
          </div>

          <div
            className="bg-slate-950/85 border border-slate-800 rounded-lg px-2 py-1"
            title={lang === 'sv' ? 'Förtroende hos grann-TSO:er' : 'Neighboring TSO Goodwill'}
          >
            <div className="text-[9px] text-slate-400 flex items-center gap-1">
              <Handshake className="w-3 h-3 text-indigo-400 shrink-0" />
              <span className="truncate">TSO</span>
            </div>
            <div className="font-mono text-xs font-extrabold text-indigo-300">
              {tsoGoodwill.toFixed(0)}%
            </div>
          </div>

          <div
            className="bg-slate-950/85 border border-slate-800 rounded-lg px-2 py-1"
            title={lang === 'sv' ? 'EU / ACER-Vrede (100% = Tvångsförvaltning!)' : 'EU / ACER Fury (100% = EU Takeover!)'}
          >
            <div className="text-[9px] text-slate-400 flex items-center gap-1">
              <Scale className="w-3 h-3 text-sky-400 shrink-0" />
              <span className="truncate">{lang === 'sv' ? 'EU-Vrede' : 'EU Fury'}</span>
            </div>
            <div
              className={`font-mono text-xs font-extrabold ${
                euFury > 75 ? 'text-rose-400 animate-pulse' : 'text-sky-300'
              }`}
            >
              {euFury.toFixed(0)}%
            </div>
          </div>

          <div
            className="bg-slate-950/85 border border-slate-800 rounded-lg px-2 py-1"
            title={lang === 'sv' ? 'Svenska vattenmagasin' : 'Swedish Hydro Reservoirs'}
          >
            <div className="text-[9px] text-slate-400 flex items-center gap-1">
              <Droplets className="w-3 h-3 text-cyan-400 shrink-0" />
              <span className="truncate">{lang === 'sv' ? 'Magasin' : 'Hydro'}</span>
            </div>
            <div
              className={`font-mono text-xs font-extrabold ${
                hydroReservoirPct < 18 ? 'text-rose-400 animate-pulse' : 'text-cyan-300'
              }`}
            >
              {hydroReservoirPct.toFixed(0)}%
            </div>
          </div>
        </div>
      </div>

      {/* ROW 2: Slim Culprit Elområde Diagnostic Strip + SE1..SE4 ΔMW Pills */}
      <div
        className={`mt-1.5 rounded-lg border px-2.5 py-1 flex items-center justify-between gap-2 text-[11px] ${
          dangerTicks > 0
            ? 'bg-rose-950/90 border-rose-400 text-rose-100 animate-pulse'
            : !culprit.active
              ? 'bg-slate-900/60 border-slate-800 text-slate-300'
              : culprit.direction === 'down'
                ? 'bg-rose-950/45 border-rose-500/60 text-rose-100'
                : 'bg-cyan-950/45 border-cyan-400/60 text-cyan-100'
        }`}
      >
        <div className="flex items-center gap-1.5 min-w-0 truncate">
          {!culprit.active ? (
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          ) : culprit.direction === 'down' ? (
            <ArrowDownRight className="w-4 h-4 text-rose-400 shrink-0" />
          ) : (
            <ArrowUpRight className="w-4 h-4 text-cyan-300 shrink-0" />
          )}
          <span className="truncate">
            {dangerTicks > 0 ? (
              <strong className="text-rose-200 font-mono mr-2">
                {lang === 'sv'
                  ? `🚨 SYSTEMKOLLAPS OM ${8 - dangerTicks} TICK!`
                  : `🚨 BLACKOUT RELAY TRIP IN ${8 - dangerTicks} TICKS!`}
              </strong>
            ) : null}
            {culprit.explanation[lang]}
          </span>
        </div>

        <div className="flex items-center gap-1 font-mono text-[10px] shrink-0">
          {(['SE1', 'SE2', 'SE3', 'SE4'] as ZoneId[]).map((zId) => {
            const d = culprit.zoneDeltasMW[zId];
            const isCulprit = culprit.active && culprit.culpritZone === zId;
            return (
              <button
                key={zId}
                type="button"
                onClick={() => onSelectZone(zId)}
                className={`px-1.5 py-0.5 rounded border transition cursor-pointer ${
                  isCulprit
                    ? culprit.direction === 'down'
                      ? 'bg-rose-500 text-slate-950 border-rose-200 font-extrabold'
                      : 'bg-cyan-400 text-slate-950 border-cyan-100 font-extrabold'
                    : 'bg-slate-950/80 text-slate-300 border-slate-700 hover:border-slate-500'
                }`}
              >
                {zId}:{d >= 0 ? `+${d}` : d}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
