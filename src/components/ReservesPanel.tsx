import React from 'react';
import { Layers, RotateCcw, ShieldCheck } from 'lucide-react';
import { Language, ReserveState, ZoneId } from '../types';

interface ReservesPanelProps {
  reserves: ReserveState;
  nordicPicassoPool: boolean;
  culpritZone: ZoneId | null;
  selectedZone: ZoneId;
  onSelectZone: (z: ZoneId) => void;
  onToggleAfrr: () => void;
  onAdjustMfrr: (zone: ZoneId, deltaMW: number) => void;
  onResetMfrr: () => void;
  lang: Language;
}

export const ReservesPanel: React.FC<ReservesPanelProps> = ({
  reserves,
  nordicPicassoPool,
  culpritZone,
  selectedZone,
  onSelectZone,
  onToggleAfrr,
  onAdjustMfrr,
  onResetMfrr,
  lang,
}) => {
  // FCR-N utilization (-226 .. +226 MW)
  const fcrNPct = Math.min(100, Math.round((Math.abs(reserves.fcrNActiveMW) / reserves.fcrNMaxMW) * 100));
  const fcrDUpPct = Math.min(100, Math.round((reserves.fcrDUpActiveMW / reserves.fcrDUpMaxMW) * 100));
  const fcrDDownPct = Math.min(
    100,
    Math.round((Math.abs(reserves.fcrDDownActiveMW) / reserves.fcrDDownMaxMW) * 100)
  );

  const afrrMaxRelevant =
    reserves.afrrActiveMW >= 0 ? reserves.afrrUpMaxMW : reserves.afrrDownMaxMW;
  const afrrPct = Math.min(
    100,
    Math.round((Math.abs(reserves.afrrActiveMW) / Math.max(1, afrrMaxRelevant)) * 100)
  );

  const mfrrTotal = reserves.mfrrTotalActiveMW;

  return (
    <div className="scada-panel rounded-xl p-3.5 space-y-3">
      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" />
            {lang === 'sv'
              ? 'STÖDTJÄNSTER & BALANSRESERVER (SVK 2026)'
              : 'SVK 2026 RESERVES (FCR · aFRR · mFRR)'}
          </h3>
          <p className="text-[10px] text-slate-400">
            {lang === 'sv'
              ? 'Svensk fördelningsnyckel 37,75% av Norden · Officiella 2026-volymer'
              : 'Swedish 37.75% Nordic key · Official 2026 SVK MW volumes'}
          </p>
        </div>
        <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-cyan-300">
          {reserves.totalActiveMW >= 0 ? `+${reserves.totalActiveMW}` : reserves.totalActiveMW} MW
        </span>
      </div>

      {/* 1. FCR-N (±226 MW Normal Operation 49.90–50.10 Hz) */}
      <div className="space-y-1 text-xs">
        <div className="flex justify-between font-mono text-[11px]">
          <span className="text-slate-200 font-semibold">
            FCR-N <span className="text-slate-400 font-normal">(49,90–50,10 Hz · ±{reserves.fcrNMaxMW} MW)</span>
          </span>
          <span className={fcrNPct > 88 ? 'text-amber-300 font-bold' : 'text-emerald-300'}>
            {reserves.fcrNActiveMW >= 0 ? `+${reserves.fcrNActiveMW}` : reserves.fcrNActiveMW} MW ({fcrNPct}%)
          </span>
        </div>
        <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${fcrNPct > 88 ? 'bg-amber-400' : 'bg-emerald-400'}`}
            style={{ width: `${fcrNPct}%` }}
          />
        </div>
      </div>

      {/* 2. FCR-D Upp (+547 MW) & FCR-D Ned (-528 MW) */}
      <div className="grid grid-cols-2 gap-2 text-[11px]">
        <div className="bg-slate-900/80 border border-slate-800 rounded-lg p-2">
          <div className="flex justify-between font-mono">
            <span className="text-slate-300 font-semibold">FCR-D Upp</span>
            <span className={fcrDUpPct > 80 ? 'text-rose-400 font-bold' : 'text-amber-300'}>
              +{reserves.fcrDUpActiveMW}/{reserves.fcrDUpMaxMW}
            </span>
          </div>
          <div className="text-[9.5px] text-slate-500 mb-1">49,90 → 49,50 Hz</div>
          <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all ${fcrDUpPct > 80 ? 'bg-rose-500' : 'bg-amber-400'}`}
              style={{ width: `${fcrDUpPct}%` }}
            />
          </div>
        </div>

        <div className="bg-slate-900/80 border border-slate-800 rounded-lg p-2">
          <div className="flex justify-between font-mono">
            <span className="text-slate-300 font-semibold">FCR-D Ned</span>
            <span className={fcrDDownPct > 80 ? 'text-rose-400 font-bold' : 'text-cyan-300'}>
              {reserves.fcrDDownActiveMW}/-{reserves.fcrDDownMaxMW}
            </span>
          </div>
          <div className="text-[9.5px] text-slate-500 mb-1">50,10 → 50,50 Hz</div>
          <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all ${fcrDDownPct > 80 ? 'bg-rose-500' : 'bg-cyan-400'}`}
              style={{ width: `${fcrDDownPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* 3. aFRR (PICASSO Automatic Frequency Restoration Reserve: +97 / -124 MW or Nordic Pool +240 / -290 MW) */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-lg p-2 space-y-1">
        <div className="flex items-center justify-between text-[11px]">
          <div>
            <span className="font-mono font-semibold text-sky-200">aFRR</span>{' '}
            <span className="text-[10px] text-slate-400 font-mono">
              (+{reserves.afrrUpMaxMW} / -{reserves.afrrDownMaxMW} MW{' '}
              {nordicPicassoPool ? '· PICASSO Pool' : '· SE Bas'})
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-[11px] font-bold text-sky-300">
              {reserves.afrrActiveMW >= 0 ? `+${reserves.afrrActiveMW}` : reserves.afrrActiveMW} MW
            </span>
            <button
              type="button"
              onClick={onToggleAfrr}
              className={`px-1.5 py-0.5 rounded font-mono text-[10px] font-bold border cursor-pointer ${
                reserves.afrrEnabled
                  ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                  : 'bg-slate-800 border-slate-700 text-slate-400'
              }`}
            >
              {reserves.afrrEnabled ? 'AUTO' : 'OFF'}
            </button>
          </div>
        </div>
        <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
          <div className="h-full bg-sky-400 transition-all" style={{ width: `${afrrPct}%` }} />
        </div>
      </div>

      {/* 4. mFRR (Manual Frequency Restoration Reserve — MARI / EAM: +1,300 MW Up / -1,155 MW Down) */}
      <div className="bg-slate-950/90 border border-amber-500/40 rounded-lg p-2.5 space-y-2">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-xs font-bold text-amber-300 flex items-center gap-1">
              <Layers className="w-3.5 h-3.5" />
              mFRR {lang === 'sv' ? '(Manuellt Avrop · MARI)' : '(Manual Dispatch · MARI)'}
            </div>
            <div className="text-[10px] text-slate-400 font-mono">
              {lang === 'sv'
                ? `Kapacitet: +${reserves.mfrrUpMaxMW} MW Upp / -${reserves.mfrrDownMaxMW} MW Ned`
                : `Capacity: +${reserves.mfrrUpMaxMW} MW Up / -${reserves.mfrrDownMaxMW} MW Down`}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <span
              className={`font-mono text-xs font-bold ${
                mfrrTotal > 0 ? 'text-emerald-300' : mfrrTotal < 0 ? 'text-cyan-300' : 'text-slate-400'
              }`}
            >
              {mfrrTotal >= 0 ? `+${mfrrTotal}` : mfrrTotal} MW
            </span>
            {mfrrTotal !== 0 && (
              <button
                type="button"
                onClick={onResetMfrr}
                title={lang === 'sv' ? 'Nollställ alla mFRR-avrop' : 'Reset all mFRR activations'}
                className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>

        {/* Select Elområde to activate mFRR in (highlights Culprit Zone!) */}
        <div className="grid grid-cols-4 gap-1">
          {(['SE1', 'SE2', 'SE3', 'SE4'] as ZoneId[]).map((zId) => {
            const zVal = reserves.mfrrByZone[zId];
            const isSel = selectedZone === zId;
            const isCulprit = culpritZone === zId;
            return (
              <button
                key={zId}
                type="button"
                onClick={() => onSelectZone(zId)}
                className={`py-1 px-1 rounded border font-mono text-[10px] transition cursor-pointer ${
                  isSel
                    ? 'bg-amber-500/25 border-amber-400 text-white font-bold'
                    : isCulprit
                      ? 'bg-rose-950/60 border-rose-400 text-rose-200 animate-pulse'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                <div>{zId}</div>
                <div className={zVal !== 0 ? 'text-amber-300 font-bold' : 'text-slate-500'}>
                  {zVal >= 0 ? `+${zVal}` : zVal}
                </div>
              </button>
            );
          })}
        </div>

        {/* Quick Manual mFRR Activation Buttons for Selected Elområde */}
        <div className="grid grid-cols-4 gap-1 font-mono text-[10.5px]">
          <button
            type="button"
            disabled={mfrrTotal <= -reserves.mfrrDownMaxMW}
            onClick={() => onAdjustMfrr(selectedZone, -300)}
            className="py-1.5 rounded bg-cyan-950/70 border border-cyan-600/60 hover:border-cyan-400 disabled:opacity-35 text-cyan-200 font-bold cursor-pointer"
          >
            -300 MW
          </button>
          <button
            type="button"
            disabled={mfrrTotal <= -reserves.mfrrDownMaxMW}
            onClick={() => onAdjustMfrr(selectedZone, -150)}
            className="py-1.5 rounded bg-cyan-950/50 border border-cyan-700/50 hover:border-cyan-400 disabled:opacity-35 text-cyan-200 cursor-pointer"
          >
            -150 MW
          </button>
          <button
            type="button"
            disabled={mfrrTotal >= reserves.mfrrUpMaxMW}
            onClick={() => onAdjustMfrr(selectedZone, 150)}
            className="py-1.5 rounded bg-emerald-950/50 border border-emerald-700/50 hover:border-emerald-400 disabled:opacity-35 text-emerald-200 cursor-pointer"
          >
            +150 MW
          </button>
          <button
            type="button"
            disabled={mfrrTotal >= reserves.mfrrUpMaxMW}
            onClick={() => onAdjustMfrr(selectedZone, 350)}
            className="py-1.5 rounded bg-emerald-950/80 border border-emerald-500/70 hover:border-emerald-300 disabled:opacity-35 text-emerald-200 font-bold cursor-pointer"
          >
            +350 MW
          </button>
        </div>
      </div>
    </div>
  );
};
