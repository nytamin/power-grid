import React from 'react';
import { Activity, AlertTriangle, ShieldAlert, Zap } from 'lucide-react';
import { Language } from '../types';

interface FrequencyGaugeProps {
  frequencyHz: number;
  freqHistory: number[];
  dangerTicks: number;
  totalGenMW: number;
  totalDemandMW: number;
  totalExportMW: number;
  inertiaScore: number;
  bessAutoMW: number;
  lang: Language;
}

export const FrequencyGauge: React.FC<FrequencyGaugeProps> = ({
  frequencyHz,
  freqHistory,
  dangerTicks,
  totalGenMW,
  totalDemandMW,
  totalExportMW,
  inertiaScore,
  bessAutoMW,
  lang,
}) => {
  const dev = Math.abs(frequencyHz - 50.0);
  const isCritical = frequencyHz < 49.5 || frequencyHz > 50.5;
  const isWarn = !isCritical && dev > 0.15;

  const statusColor = isCritical
    ? 'text-rose-400 border-rose-500/70 bg-rose-950/40'
    : isWarn
      ? 'text-amber-300 border-amber-500/60 bg-amber-950/30'
      : 'text-emerald-300 border-emerald-500/40 bg-emerald-950/20';

  // Position needle along 49.00 .. 51.00 Hz scale
  const clamped = Math.max(49.0, Math.min(51.0, frequencyHz));
  const needlePct = ((clamped - 49.0) / 2.0) * 100;

  const netImbalanceMW = totalGenMW - (totalDemandMW + totalExportMW);

  // Build SVG polyline points for oscilloscope sparkline
  const sparkPoints = freqHistory
    .map((f, idx) => {
      const x = (idx / Math.max(1, freqHistory.length - 1)) * 180;
      const y = 36 - ((Math.max(49.2, Math.min(50.8, f)) - 49.2) / 1.6) * 32;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <div className="scada-panel rounded-xl p-3.5 relative overflow-hidden">
      {isCritical && (
        <div className="absolute inset-x-0 top-0 h-1 bg-rose-500 animate-pulse" />
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        {/* Left: Digital Hz Readout */}
        <div className="flex items-center gap-3">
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
                {lang === 'sv' ? 'STAMNÄTSFREKVENS' : 'GRID FREQUENCY'}
              </div>
              <div className="font-mono text-2xl sm:text-3xl font-bold tracking-tight leading-none">
                {frequencyHz.toFixed(2).replace('.', lang === 'sv' ? ',' : '.')} <span className="text-sm font-normal opacity-80">Hz</span>
              </div>
            </div>
          </div>

          {/* Oscilloscope Sparkline */}
          <div className="hidden sm:block bg-slate-950/90 border border-slate-800 rounded-lg px-2.5 py-1.5">
            <div className="text-[9px] font-mono text-slate-500 uppercase mb-0.5">
              {lang === 'sv' ? 'Oscilloskop (50,00 Hz)' : 'Live Trace (50.00 Hz)'}
            </div>
            <svg width="180" height="38" className="overflow-visible">
              <line x1="0" y1="20" x2="180" y2="20" stroke="#334155" strokeDasharray="3 3" strokeWidth="1" />
              <line x1="0" y1="6" x2="180" y2="6" stroke="#7f1d1d" strokeDasharray="2 2" strokeWidth="0.8" />
              <line x1="0" y1="34" x2="180" y2="34" stroke="#7f1d1d" strokeDasharray="2 2" strokeWidth="0.8" />
              <polyline
                fill="none"
                stroke={isCritical ? '#fb7185' : isWarn ? '#fbbf24' : '#34d399'}
                strokeWidth="2"
                points={sparkPoints}
              />
            </svg>
          </div>
        </div>

        {/* Right: Power Balance & Svängmassa */}
        <div className="grid grid-cols-3 gap-2 text-right font-mono text-xs flex-1 min-w-[250px] max-w-md">
          <div className="bg-slate-900/80 border border-slate-800 rounded-lg px-2.5 py-1.5">
            <div className="text-[10px] text-slate-400 font-sans">
              {lang === 'sv' ? 'Produktion' : 'Generation'}
            </div>
            <div className="text-sky-300 font-bold text-sm">
              {totalGenMW.toLocaleString()} <span className="text-[10px] font-normal">MW</span>
            </div>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 rounded-lg px-2.5 py-1.5">
            <div className="text-[10px] text-slate-400 font-sans">
              {lang === 'sv' ? 'Last + Export' : 'Load + Export'}
            </div>
            <div className="text-amber-300 font-bold text-sm">
              {(totalDemandMW + totalExportMW).toLocaleString()} <span className="text-[10px] font-normal">MW</span>
            </div>
          </div>

          <div className="bg-slate-900/80 border border-slate-800 rounded-lg px-2.5 py-1.5">
            <div className="text-[10px] text-slate-400 font-sans flex items-center justify-end gap-1">
              <Zap className="w-3 h-3 text-cyan-400" />
              {lang === 'sv' ? 'Balans' : 'Net Balance'}
            </div>
            <div
              className={`font-bold text-sm ${
                Math.abs(netImbalanceMW) < 400
                  ? 'text-emerald-300'
                  : netImbalanceMW > 0
                    ? 'text-cyan-300'
                    : 'text-rose-400'
              }`}
            >
              {netImbalanceMW >= 0 ? `+${netImbalanceMW}` : netImbalanceMW} <span className="text-[10px] font-normal">MW</span>
            </div>
          </div>
        </div>
      </div>

      {/* Linear Analog Meter Bar: 49.00 Hz — 50.00 Hz — 51.00 Hz */}
      <div className="mt-3">
        <div className="flex justify-between text-[10px] font-mono text-slate-400 mb-1">
          <span className="text-rose-400">49.00 Hz ({lang === 'sv' ? 'Kollaps' : 'Blackout'})</span>
          <span className="text-amber-400">49.50</span>
          <span className="text-emerald-300 font-bold">50.00 Hz</span>
          <span className="text-amber-400">50.50</span>
          <span className="text-rose-400">51.00 Hz ({lang === 'sv' ? 'Turbinbrott' : 'Trip'})</span>
        </div>
        <div className="relative h-3.5 rounded-full bg-slate-900 border border-slate-700 overflow-hidden">
          {/* Danger low */}
          <div className="absolute inset-y-0 left-0 w-[25%] bg-rose-900/50 border-r border-rose-500/50" />
          {/* Warn low */}
          <div className="absolute inset-y-0 left-[25%] w-[17.5%] bg-amber-900/30" />
          {/* Green safe band 49.85 - 50.15 */}
          <div className="absolute inset-y-0 left-[42.5%] w-[15%] bg-emerald-500/25 border-x border-emerald-400/40" />
          {/* Warn high */}
          <div className="absolute inset-y-0 left-[57.5%] w-[17.5%] bg-amber-900/30" />
          {/* Danger high */}
          <div className="absolute inset-y-0 right-0 w-[25%] bg-rose-900/50 border-l border-rose-500/50" />

          {/* Center tick */}
          <div className="absolute inset-y-0 left-1/2 w-0.5 bg-emerald-300/70 -translate-x-1/2" />

          {/* Needle Indicator */}
          <div
            className="absolute top-0 bottom-0 w-2 rounded-sm bg-white shadow-[0_0_10px_#fff] transition-all duration-300 -translate-x-1/2"
            style={{ left: `${needlePct}%` }}
          />
        </div>

        <div className="mt-1.5 flex flex-wrap items-center justify-between text-[11px] text-slate-400 gap-2">
          <div className="flex items-center gap-3">
            <span>
              {lang === 'sv' ? 'Svängmassa ( Tröghet ):' : 'Grid Inertia (Svängmassa):'}{' '}
              <strong className="text-slate-200 font-mono">{Math.round(inertiaScore * 100)}%</strong>
            </span>
            {bessAutoMW > 0 && (
              <span className="text-cyan-300 font-mono text-[10px] bg-cyan-950/60 border border-cyan-700/50 px-1.5 py-0.5 rounded">
                BESS Auto: ±{bessAutoMW} MW
              </span>
            )}
          </div>

          {dangerTicks > 0 ? (
            <span className="text-rose-300 font-mono font-bold animate-pulse">
              {lang === 'sv'
                ? `⚠ RELÄSKYDD LÖSER UT OM ${8 - dangerTicks} TICK!`
                : `⚠ PROTECTION RELAY BLACKOUT IN ${8 - dangerTicks} TICKS!`}
            </span>
          ) : isWarn ? (
            <span className="text-amber-300 font-mono text-[10px]">
              {lang === 'sv'
                ? 'FCR-D stödtjänster aktiverade (-0,18 Mdr kr/tick)'
                : 'Buying costly FCR-D ancillary reserves (-0.18 Mdr SEK/tick)'}
            </span>
          ) : (
            <span className="text-emerald-400/90 text-[10px]">
              {lang === 'sv' ? '● Frekvensen stabil inom normalbandet' : '● Frequency stable within Nordic band'}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
