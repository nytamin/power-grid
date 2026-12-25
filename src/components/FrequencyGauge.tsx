import React from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  ShieldAlert,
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
  onSelectZone,
  lang,
}) => {
  const dev = Math.abs(frequencyHz - 50.0);
  const isCritical = frequencyHz < 49.5 || frequencyHz > 50.5;
  const isWarn = !isCritical && dev > 0.1;

  const statusColor = isCritical
    ? 'text-rose-400 border-rose-500/70 bg-rose-950/40'
    : isWarn
      ? 'text-amber-300 border-amber-500/60 bg-amber-950/30'
      : 'text-emerald-300 border-emerald-500/40 bg-emerald-950/20';

  const clamped = Math.max(49.0, Math.min(51.0, frequencyHz));
  const needlePct = ((clamped - 49.0) / 2.0) * 100;

  // Breakdown of total Swedish production by fuel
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
      const x = (idx / Math.max(1, freqHistory.length - 1)) * 165;
      const y = 36 - ((Math.max(49.2, Math.min(50.8, f)) - 49.2) / 1.6) * 32;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <div className="scada-panel rounded-xl p-3.5 relative overflow-hidden space-y-3">
      {isCritical && (
        <div className="absolute inset-x-0 top-0 h-1 bg-rose-500 animate-pulse" />
      )}

      {/* TOP ROW: 50.00 Hz Readout + Prominent National Sum of Production & Consumption */}
      <div className="flex flex-wrap items-stretch justify-between gap-3">
        {/* Left: Digital Hz Readout + Oscilloscope */}
        <div className="flex items-center gap-2.5">
          <div className={`px-3 py-2 rounded-lg border ${statusColor} flex items-center gap-2.5`}>
            {isCritical ? (
              <ShieldAlert className="w-6 h-6 text-rose-400 animate-bounce" />
            ) : isWarn ? (
              <AlertTriangle className="w-5 h-5 text-amber-400" />
            ) : (
              <Activity className="w-5 h-5 text-emerald-400" />
            )}
            <div>
              <div className="text-[10px] uppercase tracking-widest text-slate-400 font-semibold">
                {lang === 'sv' ? 'SYSTEMFREKVENS' : 'GRID FREQUENCY'}
              </div>
              <div className="font-mono text-2xl sm:text-3xl font-bold tracking-tight leading-none">
                {frequencyHz.toFixed(2).replace('.', lang === 'sv' ? ',' : '.')}{' '}
                <span className="text-sm font-normal opacity-80">Hz</span>
              </div>
            </div>
          </div>

          <div className="hidden xl:block bg-slate-950/90 border border-slate-800 rounded-lg px-2.5 py-1.5">
            <div className="text-[9px] font-mono text-slate-500 uppercase mb-0.5">
              {lang === 'sv' ? 'Oscilloskop (49,9–50,1 Hz)' : 'Trace (49.9–50.1 Hz)'}
            </div>
            <svg width="165" height="38" className="overflow-visible">
              <line x1="0" y1="20" x2="165" y2="20" stroke="#334155" strokeDasharray="3 3" strokeWidth="1" />
              <line x1="0" y1="6" x2="165" y2="6" stroke="#7f1d1d" strokeDasharray="2 2" strokeWidth="0.8" />
              <line x1="0" y1="34" x2="165" y2="34" stroke="#7f1d1d" strokeDasharray="2 2" strokeWidth="0.8" />
              <polyline
                fill="none"
                stroke={isCritical ? '#fb7185' : isWarn ? '#fbbf24' : '#34d399'}
                strokeWidth="2"
                points={sparkPoints}
              />
            </svg>
          </div>
        </div>

        {/* Right: NATIONAL SUM OF PRODUCTION, CONSUMPTION, CROSS-BORDER & RESERVES */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 font-mono text-xs flex-1 min-w-[300px]">
          {/* 1. SUM PRODUCTION */}
          <div className="bg-slate-900/90 border border-sky-500/30 rounded-lg px-2.5 py-1.5">
            <div className="text-[10px] text-sky-300/90 font-sans font-semibold uppercase">
              {lang === 'sv' ? 'Σ Produktion (SE)' : 'Σ Production (SE)'}
            </div>
            <div className="text-sky-300 font-extrabold text-base">
              {totalGenMW.toLocaleString()} <span className="text-[10px] font-normal">MW</span>
            </div>
            <div className="text-[9.5px] text-slate-400 truncate" title={`Hydro ${sumHydro} | Wind ${sumWind} | Nuclear ${sumNuclear} | Solar ${sumSolar} | Oil ${sumThermal}`}>
              V:{(sumHydro / 1000).toFixed(1)}k · Vi:{(sumWind / 1000).toFixed(1)}k · K:{(sumNuclear / 1000).toFixed(1)}k{sumSolar > 0 ? ` · Sol:${sumSolar}` : ''}{sumThermal > 0 ? ` · O:${sumThermal}` : ''}
            </div>
          </div>

          {/* 2. SUM CONSUMPTION */}
          <div className="bg-slate-900/90 border border-amber-500/30 rounded-lg px-2.5 py-1.5">
            <div className="text-[10px] text-amber-300/90 font-sans font-semibold uppercase">
              {lang === 'sv' ? 'Σ Förbrukning (SE)' : 'Σ Consumption (SE)'}
            </div>
            <div className="text-amber-300 font-extrabold text-base">
              {totalDemandMW.toLocaleString()} <span className="text-[10px] font-normal">MW</span>
            </div>
            <div className="text-[9.5px] text-slate-400 truncate">
              SE1–SE4 {lang === 'sv' ? 'total last' : 'total load'}
            </div>
          </div>

          {/* 3. CROSS-BORDER TSO NET */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-lg px-2.5 py-1.5">
            <div className="text-[10px] text-slate-400 font-sans font-semibold uppercase">
              {lang === 'sv' ? 'Σ Utland (Grann-TSO)' : 'Σ Neighbor TSOs'}
            </div>
            <div
              className={`font-bold text-base ${
                netCrossBorderMW >= 0 ? 'text-emerald-300' : 'text-indigo-300'
              }`}
            >
              {netCrossBorderMW >= 0 ? `+${netCrossBorderMW.toLocaleString()}` : netCrossBorderMW.toLocaleString()}{' '}
              <span className="text-[10px] font-normal">MW</span>
            </div>
            <div className="text-[9.5px] text-slate-400">
              {netCrossBorderMW >= 0
                ? lang === 'sv'
                  ? 'Nettoimport till SE'
                  : 'Net Import to SE'
                : lang === 'sv'
                  ? 'Nettoexport från SE'
                  : 'Net Export from SE'}
            </div>
          </div>

          {/* 4. ACTIVE RESERVES (FCR + aFRR + mFRR) */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-lg px-2.5 py-1.5">
            <div className="text-[10px] text-slate-400 font-sans font-semibold uppercase">
              {lang === 'sv' ? 'Σ Stödtjänster' : 'Σ Active Reserves'}
            </div>
            <div
              className={`font-bold text-base ${
                reserves.totalActiveMW > 0
                  ? 'text-cyan-300'
                  : reserves.totalActiveMW < 0
                    ? 'text-fuchsia-300'
                    : 'text-slate-300'
              }`}
            >
              {reserves.totalActiveMW >= 0
                ? `+${reserves.totalActiveMW.toLocaleString()}`
                : reserves.totalActiveMW.toLocaleString()}{' '}
              <span className="text-[10px] font-normal">MW</span>
            </div>
            <div className="text-[9.5px] text-slate-400 truncate">
              FCR + aFRR + mFRR
            </div>
          </div>

          {/* 5. RESIDUAL SYSTEM BALANCE */}
          <div className="col-span-2 sm:col-span-1 bg-slate-900/90 border border-slate-800 rounded-lg px-2.5 py-1.5">
            <div className="text-[10px] text-slate-400 font-sans font-semibold uppercase">
              {lang === 'sv' ? 'Kvarvarande Obalans' : 'Net Grid Drift'}
            </div>
            <div
              className={`font-bold text-base ${
                Math.abs(netSystemImbalanceMW) < 160
                  ? 'text-emerald-300'
                  : netSystemImbalanceMW > 0
                    ? 'text-cyan-300'
                    : 'text-rose-400'
              }`}
            >
              {netSystemImbalanceMW >= 0
                ? `+${netSystemImbalanceMW.toLocaleString()}`
                : netSystemImbalanceMW.toLocaleString()}{' '}
              <span className="text-[10px] font-normal">MW</span>
            </div>
            <div className="text-[9.5px] text-slate-400">
              {lang === 'sv' ? `Svängmassa ${Math.round(inertiaScore * 100)}%` : `Inertia ${Math.round(inertiaScore * 100)}%`}
            </div>
          </div>
        </div>
      </div>

      {/* LINEAR ANALOG METER BAR: 49.00 Hz — 50.00 Hz — 51.00 Hz */}
      <div>
        <div className="flex justify-between text-[10px] font-mono text-slate-400 mb-1">
          <span className="text-rose-400">49.00 Hz ({lang === 'sv' ? 'Kollaps' : 'Blackout'})</span>
          <span className="text-amber-400">49.50 (FCR-D max)</span>
          <span className="text-sky-300">49.90</span>
          <span className="text-emerald-300 font-bold">50.00 Hz</span>
          <span className="text-sky-300">50.10</span>
          <span className="text-amber-400">50.50 (FCR-D max)</span>
          <span className="text-rose-400">51.00 Hz</span>
        </div>
        <div className="relative h-3.5 rounded-full bg-slate-900 border border-slate-700 overflow-hidden">
          <div className="absolute inset-y-0 left-0 w-[25%] bg-rose-900/50 border-r border-rose-500/50" />
          <div className="absolute inset-y-0 left-[25%] w-[20%] bg-amber-900/30 border-r border-amber-400/30" />
          {/* FCR-N Normal Band 49.90 - 50.10 Hz (45% to 55%) */}
          <div className="absolute inset-y-0 left-[45%] w-[10%] bg-emerald-500/30 border-x border-emerald-400/60" />
          <div className="absolute inset-y-0 left-[55%] w-[20%] bg-amber-900/30 border-l border-amber-400/30" />
          <div className="absolute inset-y-0 right-0 w-[25%] bg-rose-900/50 border-l border-rose-500/50" />
          <div className="absolute inset-y-0 left-1/2 w-0.5 bg-emerald-300/80 -translate-x-1/2" />
          <div
            className="absolute top-0 bottom-0 w-2 rounded-sm bg-white shadow-[0_0_10px_#fff] transition-all duration-300 -translate-x-1/2"
            style={{ left: `${needlePct}%` }}
          />
        </div>
      </div>

      {/* ELOMRÅDE CULPRIT DIAGNOSTIC BANNER + 4-ZONE ΔMW CONTRIBUTION PILLS */}
      <div
        className={`rounded-lg border px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs ${
          !culprit.active
            ? 'bg-emerald-950/20 border-emerald-700/40 text-emerald-200'
            : culprit.direction === 'down'
              ? 'bg-rose-950/40 border-rose-500/60 text-rose-100'
              : 'bg-cyan-950/40 border-cyan-400/60 text-cyan-100'
        }`}
      >
        <div className="flex items-center gap-2">
          {!culprit.active ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          ) : culprit.direction === 'down' ? (
            <ArrowDownRight className="w-5 h-5 text-rose-400 shrink-0 animate-pulse" />
          ) : (
            <ArrowUpRight className="w-5 h-5 text-cyan-300 shrink-0 animate-pulse" />
          )}
          <div>
            <span className="font-mono text-[10px] uppercase tracking-wider font-bold mr-2 opacity-85">
              {!culprit.active
                ? lang === 'sv'
                  ? 'BALANSSTATUS:'
                  : 'ZONE DIAGNOSTIC:'
                : culprit.direction === 'down'
                  ? lang === 'sv'
                    ? '⚠ ORSAKANDE ELOMRÅDE (DRAR NER Hz):'
                    : '⚠ CULPRIT ZONE (PULLING Hz DOWN):'
                  : lang === 'sv'
                    ? '⚠ ORSAKANDE ELOMRÅDE (TRYCKER UPP Hz):'
                    : '⚠ CULPRIT ZONE (PUSHING Hz UP):'}
            </span>
            <span className="font-medium">{culprit.explanation[lang]}</span>
          </div>
        </div>

        {/* Live 4-Elområde ΔMW Pills (clickable to jump to zone!) */}
        <div className="flex items-center gap-1.5 font-mono text-[10.5px]">
          {(['SE1', 'SE2', 'SE3', 'SE4'] as ZoneId[]).map((zId) => {
            const d = culprit.zoneDeltasMW[zId];
            const isCulprit = culprit.active && culprit.culpritZone === zId;
            return (
              <button
                key={zId}
                type="button"
                onClick={() => onSelectZone(zId)}
                className={`px-2 py-0.5 rounded border transition cursor-pointer ${
                  isCulprit
                    ? culprit.direction === 'down'
                      ? 'bg-rose-500 text-slate-950 border-rose-200 font-extrabold ring-2 ring-rose-400/60'
                      : 'bg-cyan-400 text-slate-950 border-cyan-100 font-extrabold ring-2 ring-cyan-300/60'
                    : 'bg-slate-950/80 text-slate-300 border-slate-700 hover:border-slate-500'
                }`}
                title={
                  lang === 'sv'
                    ? `${zId} avvikelse mot balansplan (${d >= 0 ? `+${d}` : d} MW)`
                    : `${zId} deviation vs balanced schedule (${d >= 0 ? `+${d}` : d} MW)`
                }
              >
                {zId}: {d >= 0 ? `+${d}` : d}
              </button>
            );
          })}
        </div>
      </div>

      {dangerTicks > 0 && (
        <div className="text-center text-xs text-rose-300 font-mono font-extrabold bg-rose-950/80 border border-rose-500 rounded-lg py-1 animate-pulse">
          {lang === 'sv'
            ? `🚨 SYSTEMSKYDDSLARM: STAMNÄTET SLÄCKS OM ${8 - dangerTicks} TICK! ROPA AV mFRR ELLER AKTIVERA NÖDEFFEKT!`
            : `🚨 RELAY PROTECTION TRIP IN ${8 - dangerTicks} TICKS! ACTIVATE mFRR OR HVDC EMERGENCY POWER!`}
        </div>
      )}
    </div>
  );
};
