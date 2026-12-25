import React, { useState } from 'react';
import {
  Atom,
  Banknote,
  Cable,
  Coffee,
  Cpu,
  Droplets,
  Flame,
  Gauge,
  Layers,
  Megaphone,
  RotateCcw,
  ShieldCheck,
  Shirt,
  Sliders,
  Wind,
  Wrench,
} from 'lucide-react';
import { GameState, Language, ReactorId, ZoneId } from '../types';

interface DispatchPanelProps {
  state: GameState;
  lang: Language;
  selectedZone: ZoneId;
  onSelectZone: (z: ZoneId) => void;
  onToggleAfrr: () => void;
  onAdjustMfrr: (zone: ZoneId, deltaMW: number) => void;
  onResetMfrr: () => void;
  onHydroNorth: (val: number) => void;
  onHydroSouth: (val: number) => void;
  onWindCurtail: (val: number) => void;
  onToggleReactor: (id: ReactorId) => void;
  onToggleKarlshamn: () => void;
  onToggleFlowBased: () => void;
  onToggleGermanThrottle: () => void;
  onToggleKvartspris: () => void;
  onPayElstod: () => void;
  onWoolCampaign: () => void;
  onPoliticalBlame: () => void;
  onCoffeeMoneyElstod: () => void;
}

export const DispatchPanel: React.FC<DispatchPanelProps> = ({
  state,
  lang,
  selectedZone,
  onSelectZone,
  onToggleAfrr,
  onAdjustMfrr,
  onResetMfrr,
  onHydroNorth,
  onHydroSouth,
  onWindCurtail,
  onToggleReactor,
  onToggleKarlshamn,
  onToggleFlowBased,
  onToggleGermanThrottle,
  onToggleKvartspris,
  onPayElstod,
  onWoolCampaign,
  onPoliticalBlame,
  onCoffeeMoneyElstod,
}) => {
  const [leftTab, setLeftTab] = useState<'gen' | 'reserves' | 'policy'>('gen');

  const { reserves } = state;
  const northHydroMW = state.zones.SE1.genHydroMW + state.zones.SE2.genHydroMW;
  const southHydroMW = state.zones.SE3.genHydroMW + state.zones.SE4.genHydroMW;
  const totalWindMW =
    state.zones.SE1.genWindMW +
    state.zones.SE2.genWindMW +
    state.zones.SE3.genWindMW +
    state.zones.SE4.genWindMW;

  const fcrNPct = Math.min(
    100,
    Math.round((Math.abs(reserves.fcrNActiveMW) / reserves.fcrNMaxMW) * 100)
  );
  const fcrDUpPct = Math.min(
    100,
    Math.round((reserves.fcrDUpActiveMW / reserves.fcrDUpMaxMW) * 100)
  );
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
  const quickTargetZone = state.culprit.culpritZone ?? selectedZone;

  return (
    <div className="scada-panel rounded-xl p-2.5 h-full min-h-0 flex flex-col gap-2">
      {/* 3 Clean Operator Tabs: Generation | SVK Reserves | Policy & Spin */}
      <div className="grid grid-cols-3 gap-1 bg-slate-950/90 p-1 rounded-lg border border-slate-800 shrink-0">
        <button
          type="button"
          onClick={() => setLeftTab('gen')}
          className={`py-1.5 px-1.5 rounded text-[11px] font-bold flex items-center justify-center gap-1 transition cursor-pointer ${
            leftTab === 'gen'
              ? 'bg-sky-500/25 text-sky-200 border border-sky-400/60'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Gauge className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{lang === 'sv' ? 'Produktion' : 'Generation'}</span>
        </button>

        <button
          type="button"
          onClick={() => setLeftTab('reserves')}
          className={`py-1.5 px-1.5 rounded text-[11px] font-bold flex items-center justify-center gap-1 transition cursor-pointer ${
            leftTab === 'reserves'
              ? 'bg-emerald-500/25 text-emerald-200 border border-emerald-400/60'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{lang === 'sv' ? 'Reserver' : 'Reserves'}</span>
          {Math.abs(reserves.totalActiveMW) > 40 && (
            <span className="font-mono text-[9.5px] px-1 rounded bg-emerald-500/30 text-emerald-200">
              {reserves.totalActiveMW > 0 ? `+${reserves.totalActiveMW}` : reserves.totalActiveMW}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setLeftTab('policy')}
          className={`py-1.5 px-1.5 rounded text-[11px] font-bold flex items-center justify-center gap-1 transition cursor-pointer ${
            leftTab === 'policy'
              ? 'bg-amber-500/25 text-amber-200 border border-amber-400/60'
              : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Sliders className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">{lang === 'sv' ? 'Knep & PR' : 'Policy & PR'}</span>
        </button>
      </div>

      {/* Always-Accessible 1-Line Quick Reserve Summary & Instant mFRR Buttons (when not on Reserves tab) */}
      {leftTab !== 'reserves' && (
        <div className="bg-slate-950/80 border border-slate-800 rounded-lg px-2.5 py-1.5 flex items-center justify-between gap-2 text-[10.5px] shrink-0">
          <button
            type="button"
            onClick={() => setLeftTab('reserves')}
            className="font-mono text-left text-slate-300 hover:text-emerald-300 transition truncate cursor-pointer"
            title={lang === 'sv' ? 'Klicka för att öppna FCR/aFRR/mFRR-detaljer' : 'Click to open full FCR/aFRR/mFRR controls'}
          >
            <span className="text-emerald-400 font-bold">FCR:</span>{' '}
            {reserves.fcrNActiveMW + reserves.fcrDUpActiveMW + reserves.fcrDDownActiveMW} MW ·{' '}
            <span className="text-sky-300 font-bold">aFRR:</span> {reserves.afrrActiveMW} ·{' '}
            <span className="text-amber-300 font-bold">mFRR:</span> {mfrrTotal >= 0 ? `+${mfrrTotal}` : mfrrTotal}
          </button>
          <div className="flex items-center gap-1 font-mono shrink-0">
            <button
              type="button"
              onClick={() => onAdjustMfrr(quickTargetZone, -200)}
              className="px-1.5 py-0.5 rounded bg-cyan-950 border border-cyan-700/70 hover:border-cyan-400 text-cyan-200 text-[9.5px] cursor-pointer"
              title={`mFRR -200 MW (${quickTargetZone})`}
            >
              -200
            </button>
            <button
              type="button"
              onClick={() => onAdjustMfrr(quickTargetZone, 250)}
              className="px-1.5 py-0.5 rounded bg-emerald-950 border border-emerald-600/70 hover:border-emerald-400 text-emerald-200 text-[9.5px] font-bold cursor-pointer"
              title={`mFRR +250 MW (${quickTargetZone})`}
            >
              +250 {quickTargetZone}
            </button>
          </div>
        </div>
      )}

      {/* SCROLLABLE BODY INSIDE FIXED 16:9 HEIGHT */}
      <div className="flex-1 min-h-0 overflow-y-auto pr-0.5 space-y-2.5">
        {/* TAB 1: GENERATION DISPATCH */}
        {leftTab === 'gen' && (
          <>
            {/* Hydro & Wind Sliders */}
            <div className="bg-slate-900/70 border border-slate-800 rounded-lg p-2.5 space-y-2.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-bold uppercase tracking-wider text-sky-300">
                  {lang === 'sv' ? 'Vatten- & Vindstyrning' : 'Hydro & Wind Throttle'}
                </span>
                <span className="font-mono text-cyan-300 flex items-center gap-1">
                  <Droplets className="w-3 h-3" />
                  {lang === 'sv' ? 'Magasin:' : 'Reservoir:'} <strong>{state.hydroReservoirPct}%</strong>
                </span>
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-0.5">
                  <span className="text-slate-200">
                    {lang === 'sv' ? 'Norrlands Vattenkraft (SE1–SE2)' : 'Northern Hydro (SE1–SE2)'}
                  </span>
                  <span className="font-mono text-sky-300 font-bold">
                    {state.hydroThrottleNorth}% ({northHydroMW.toLocaleString()} MW)
                  </span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={100}
                  value={state.hydroThrottleNorth}
                  onChange={(e) => onHydroNorth(Number(e.target.value))}
                  className="w-full scada-slider"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-0.5">
                  <span className="text-slate-200">
                    {lang === 'sv' ? 'Sydsvensk Vattenkraft (SE3–SE4)' : 'Southern Hydro (SE3–SE4)'}
                  </span>
                  <span className="font-mono text-sky-300 font-bold">
                    {state.hydroThrottleSouth}% ({southHydroMW.toLocaleString()} MW)
                  </span>
                </div>
                <input
                  type="range"
                  min={5}
                  max={100}
                  value={state.hydroThrottleSouth}
                  onChange={(e) => onHydroSouth(Number(e.target.value))}
                  className="w-full scada-slider"
                />
              </div>

              <div>
                <div className="flex justify-between text-[11px] mb-0.5">
                  <span className="text-slate-300 flex items-center gap-1">
                    <Wind className="w-3 h-3 text-teal-400" />
                    {lang === 'sv' ? 'Spilla Vindkraft (Stormbroms)' : 'Wind Curtailment (Storm Brake)'}
                  </span>
                  <span className="font-mono text-teal-300">
                    -{state.windCurtailmentPct}% ({totalWindMW.toLocaleString()} MW)
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={65}
                  value={state.windCurtailmentPct}
                  onChange={(e) => onWindCurtail(Number(e.target.value))}
                  className="w-full scada-slider amber-thumb"
                />
              </div>
            </div>

            {/* Nuclear Reactors (SE3) */}
            <div className="bg-slate-900/70 border border-slate-800 rounded-lg p-2.5 space-y-1.5">
              <div className="text-[10.5px] font-bold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                <Atom className="w-3.5 h-3.5 text-sky-400" />
                {lang === 'sv' ? 'Kärnkraft & Svängmassa (SE3)' : 'Nuclear Baseload & Inertia (SE3)'}
              </div>
              {(Object.keys(state.reactors) as ReactorId[]).map((rId) => {
                const r = state.reactors[rId];
                const isFaulted = r.faultTicks > 0;
                return (
                  <div
                    key={rId}
                    className="flex items-center justify-between bg-slate-950/80 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs"
                  >
                    <div className="min-w-0 pr-2">
                      <div className="font-semibold text-slate-100 text-[11.5px]">{r.name}</div>
                      {isFaulted ? (
                        <div className="text-[10px] text-rose-400 flex items-center gap-1 truncate">
                          <Wrench className="w-3 h-3 shrink-0" />
                          {r.faultReason?.[lang]} ({r.faultTicks}t)
                        </div>
                      ) : (
                        <div className="text-[10px] text-slate-400 font-mono">
                          {r.online
                            ? `${r.capacityMW} MW · ${lang === 'sv' ? 'Svängmassa OK' : 'Inertia OK'}`
                            : lang === 'sv'
                              ? 'Manuellt avstängd'
                              : 'Manually offline'}
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      disabled={isFaulted}
                      onClick={() => onToggleReactor(rId)}
                      className={`px-2 py-0.5 rounded font-mono text-[10.5px] font-bold border transition shrink-0 cursor-pointer ${
                        isFaulted
                          ? 'bg-rose-950/60 text-rose-400 border-rose-700/60 cursor-not-allowed'
                          : r.online
                            ? 'bg-sky-500/20 text-sky-200 border-sky-400 hover:bg-sky-500/30'
                            : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
                      }`}
                    >
                      {isFaulted
                        ? lang === 'sv'
                          ? 'REPARERAS'
                          : 'REPAIR'
                        : r.online
                          ? lang === 'sv'
                            ? 'I DRIFT'
                            : 'ONLINE'
                          : lang === 'sv'
                            ? 'AV'
                            : 'OFF'}
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Karlshamnsverket Guarded Heavy Oil Button */}
            <button
              type="button"
              onClick={onToggleKarlshamn}
              className={`w-full rounded-xl p-2.5 border text-left transition flex items-center justify-between cursor-pointer ${
                state.karlshamnActive
                  ? 'bg-gradient-to-r from-orange-950 via-rose-950 to-orange-950 border-orange-400 shadow-[0_0_16px_rgba(249,115,22,0.28)]'
                  : 'bg-slate-900/90 border-slate-700 hover:border-orange-500/70'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0 pr-2">
                <div
                  className={`p-1.5 rounded-lg shrink-0 ${
                    state.karlshamnActive
                      ? 'bg-orange-500 text-slate-950 animate-pulse'
                      : 'bg-slate-800 text-orange-400'
                  }`}
                >
                  <Flame className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-white flex items-center gap-1.5">
                    <span className="truncate">KARLSHAMNSVERKET (SE4)</span>
                    <span className="text-[10px] font-mono px-1.5 bg-orange-500/20 text-orange-300 rounded shrink-0">
                      +{660 + state.upgradeMods.karlshamnBonusMW} MW
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-400 truncate">
                    {state.karlshamnActive
                      ? lang === 'sv'
                        ? `ELDAR OLJA! (${(state.oilBurnedLiters / 1000).toFixed(0)}k L · -0,18 Mdr/t)`
                        : `BURNING OIL! (${(state.oilBurnedLiters / 1000).toFixed(0)}k L · -0.18 Mdr/t)`
                      : lang === 'sv'
                        ? 'Sveriges stolta tjockoljereserv i Blekinge'
                        : "Sweden's proud heavy-oil emergency reserve"}
                  </div>
                </div>
              </div>

              <span
                className={`font-mono text-[11px] font-bold px-2 py-1 rounded shrink-0 ${
                  state.karlshamnActive ? 'bg-orange-400 text-slate-950' : 'bg-slate-800 text-slate-300'
                }`}
              >
                {state.karlshamnActive
                  ? lang === 'sv'
                    ? 'PÅ'
                    : 'ON'
                  : lang === 'sv'
                    ? 'STARTA'
                    : 'IGNITE'}
              </span>
            </button>
          </>
        )}

        {/* TAB 2: OFFICIAL SVK 2026 RESERVES (FCR-N, FCR-D, aFRR, mFRR) */}
        {leftTab === 'reserves' && (
          <div className="space-y-2.5">
            <div className="bg-slate-900/75 border border-slate-800 rounded-lg p-2.5 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10.5px] font-bold uppercase text-emerald-300">
                  {lang === 'sv'
                    ? '1. Automatisk Frekvenshållning (FCR)'
                    : '1. Auto Frequency Containment (FCR)'}
                </span>
                <span className="text-[9.5px] font-mono text-slate-400">SVK 2026 (37.75%)</span>
              </div>

              {/* FCR-N */}
              <div className="space-y-0.5">
                <div className="flex justify-between font-mono text-[10.5px]">
                  <span className="text-slate-200">
                    FCR-N <span className="text-slate-400">(49.9–50.1 Hz · ±{reserves.fcrNMaxMW} MW)</span>
                  </span>
                  <span className={fcrNPct > 88 ? 'text-amber-300 font-bold' : 'text-emerald-300'}>
                    {reserves.fcrNActiveMW >= 0 ? `+${reserves.fcrNActiveMW}` : reserves.fcrNActiveMW} MW
                  </span>
                </div>
                <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all ${fcrNPct > 88 ? 'bg-amber-400' : 'bg-emerald-400'}`}
                    style={{ width: `${fcrNPct}%` }}
                  />
                </div>
              </div>

              {/* FCR-D Up & Down */}
              <div className="grid grid-cols-2 gap-2 text-[10.5px]">
                <div className="bg-slate-950/80 border border-slate-800 rounded p-2">
                  <div className="flex justify-between font-mono">
                    <span className="text-slate-300 font-semibold">
                      {lang === 'sv' ? 'FCR-D Upp' : 'FCR-D Up'}
                    </span>
                    <span className={fcrDUpPct > 80 ? 'text-rose-400 font-bold' : 'text-amber-300'}>
                      +{reserves.fcrDUpActiveMW}/{reserves.fcrDUpMaxMW}
                    </span>
                  </div>
                  <div className="text-[9px] text-slate-500 mb-1">49.9 → 49.5 Hz</div>
                  <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${fcrDUpPct > 80 ? 'bg-rose-500' : 'bg-amber-400'}`}
                      style={{ width: `${fcrDUpPct}%` }}
                    />
                  </div>
                </div>

                <div className="bg-slate-950/80 border border-slate-800 rounded p-2">
                  <div className="flex justify-between font-mono">
                    <span className="text-slate-300 font-semibold">
                      {lang === 'sv' ? 'FCR-D Ned' : 'FCR-D Down'}
                    </span>
                    <span className={fcrDDownPct > 80 ? 'text-rose-400 font-bold' : 'text-cyan-300'}>
                      {reserves.fcrDDownActiveMW}/-{reserves.fcrDDownMaxMW}
                    </span>
                  </div>
                  <div className="text-[9px] text-slate-500 mb-1">50.1 → 50.5 Hz</div>
                  <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className={`h-full ${fcrDDownPct > 80 ? 'bg-rose-500' : 'bg-cyan-400'}`}
                      style={{ width: `${fcrDDownPct}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* aFRR */}
              <div className="bg-slate-950/80 border border-slate-800 rounded p-2 space-y-1">
                <div className="flex items-center justify-between text-[10.5px]">
                  <span className="font-mono text-sky-200 font-semibold">
                    aFRR{' '}
                    <span className="text-slate-400 font-normal">
                      (+{reserves.afrrUpMaxMW}/-{reserves.afrrDownMaxMW} MW ·{' '}
                      {state.nordicPicassoPool ? 'PICASSO' : lang === 'sv' ? 'SE Bas' : 'SE Base'})
                    </span>
                  </span>
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono font-bold text-sky-300">
                      {reserves.afrrActiveMW >= 0 ? `+${reserves.afrrActiveMW}` : reserves.afrrActiveMW} MW
                    </span>
                    <button
                      type="button"
                      onClick={onToggleAfrr}
                      className={`px-1.5 py-0.5 rounded font-mono text-[9.5px] font-bold border cursor-pointer ${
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
            </div>

            {/* Manual mFRR */}
            <div className="bg-slate-900/85 border border-amber-500/45 rounded-lg p-2.5 space-y-2">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold text-amber-300 flex items-center gap-1">
                    <Layers className="w-3.5 h-3.5" />
                    {lang === 'sv' ? '2. Manuellt mFRR-Avrop (MARI)' : '2. Manual mFRR Dispatch (MARI)'}
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono">
                    +{reserves.mfrrUpMaxMW} MW {lang === 'sv' ? 'Upp' : 'Up'} / -{reserves.mfrrDownMaxMW} MW{' '}
                    {lang === 'sv' ? 'Ned' : 'Down'}
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="font-mono text-xs font-bold text-amber-200">
                    {mfrrTotal >= 0 ? `+${mfrrTotal}` : mfrrTotal} MW
                  </span>
                  {mfrrTotal !== 0 && (
                    <button
                      type="button"
                      onClick={onResetMfrr}
                      className="p-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
                      title={lang === 'sv' ? 'Nollställ mFRR' : 'Reset mFRR'}
                    >
                      <RotateCcw className="w-3 h-3" />
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-4 gap-1">
                {(['SE1', 'SE2', 'SE3', 'SE4'] as ZoneId[]).map((zId) => {
                  const zVal = reserves.mfrrByZone[zId];
                  const isSel = selectedZone === zId;
                  const isCulprit = state.culprit.culpritZone === zId;
                  return (
                    <button
                      key={zId}
                      type="button"
                      onClick={() => onSelectZone(zId)}
                      className={`py-1 rounded border font-mono text-[10px] transition cursor-pointer ${
                        isSel
                          ? 'bg-amber-500/25 border-amber-400 text-white font-bold'
                          : isCulprit
                            ? 'bg-rose-950/60 border-rose-400 text-rose-200 animate-pulse'
                            : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-slate-200'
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

              <div className="grid grid-cols-4 gap-1 font-mono text-[10.5px]">
                <button
                  type="button"
                  disabled={mfrrTotal <= -reserves.mfrrDownMaxMW}
                  onClick={() => onAdjustMfrr(selectedZone, -300)}
                  className="py-1.5 rounded bg-cyan-950/70 border border-cyan-600/60 hover:border-cyan-400 disabled:opacity-35 text-cyan-200 font-bold cursor-pointer"
                >
                  -300
                </button>
                <button
                  type="button"
                  disabled={mfrrTotal <= -reserves.mfrrDownMaxMW}
                  onClick={() => onAdjustMfrr(selectedZone, -150)}
                  className="py-1.5 rounded bg-cyan-950/50 border border-cyan-700/50 hover:border-cyan-400 disabled:opacity-35 text-cyan-200 cursor-pointer"
                >
                  -150
                </button>
                <button
                  type="button"
                  disabled={mfrrTotal >= reserves.mfrrUpMaxMW}
                  onClick={() => onAdjustMfrr(selectedZone, 150)}
                  className="py-1.5 rounded bg-emerald-950/50 border border-emerald-700/50 hover:border-emerald-400 disabled:opacity-35 text-emerald-200 cursor-pointer"
                >
                  +150
                </button>
                <button
                  type="button"
                  disabled={mfrrTotal >= reserves.mfrrUpMaxMW}
                  onClick={() => onAdjustMfrr(selectedZone, 350)}
                  className="py-1.5 rounded bg-emerald-950/80 border border-emerald-500/70 hover:border-emerald-300 disabled:opacity-35 text-emerald-200 font-bold cursor-pointer"
                >
                  +350
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: MARKET INTERVENTIONS & POLITICAL SPIN */}
        {leftTab === 'policy' && (
          <div className="space-y-2">
            <div className="text-[10.5px] font-bold uppercase tracking-wider text-amber-300">
              {lang === 'sv' ? 'Marknads- & Nätknep' : 'Market & Grid Interventions'}
            </div>

            <button
              type="button"
              onClick={onToggleFlowBased}
              className={`w-full flex items-center justify-between p-2 rounded-lg border text-left text-xs transition cursor-pointer ${
                state.flowBasedActive
                  ? 'bg-fuchsia-950/30 border-fuchsia-500/60 text-fuchsia-100'
                  : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center gap-2 pr-2">
                <Cpu className="w-4 h-4 text-fuchsia-400 shrink-0" />
                <div>
                  <div className="font-semibold">
                    {lang === 'sv' ? 'Flödesbaserad Algoritm' : 'EU Flow-Based Matrix'}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    {lang === 'sv'
                      ? '+15% nätkapacitet, risk för baklängesflöde!'
                      : '+15% wire capacity, risks non-intuitive backflows!'}
                  </div>
                </div>
              </div>
              <span className="font-mono text-[10.5px] font-bold shrink-0">
                {state.flowBasedActive ? (lang === 'sv' ? 'AKTIV' : 'ON') : 'NTC'}
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleGermanThrottle}
              className={`w-full flex items-center justify-between p-2 rounded-lg border text-left text-xs transition cursor-pointer ${
                state.germanCableThrottle
                  ? 'bg-amber-950/50 border-amber-400 text-amber-100'
                  : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center gap-2 pr-2">
                <Cable className="w-4 h-4 text-amber-400 shrink-0" />
                <div>
                  <div className="font-semibold">
                    {lang === 'sv' ? '"Tekniskt Underhåll" Utlandskablar' : '"Fake Maintenance" on Export Cables'}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    {lang === 'sv'
                      ? 'Stryper sydexport -75% & räddar SE4-pris. Retar EU!'
                      : 'Cuts southern exports -75% & lowers SE4 price. Angers EU!'}
                  </div>
                </div>
              </div>
              <span className="font-mono text-[10.5px] font-bold shrink-0">
                {state.germanCableThrottle
                  ? lang === 'sv'
                    ? 'STRYPT'
                    : 'CAPPED'
                  : lang === 'sv'
                    ? 'ÖPPEN'
                    : 'OPEN'}
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleKvartspris}
              className={`w-full flex items-center justify-between p-2 rounded-lg border text-left text-xs transition cursor-pointer ${
                state.kvartsprisShockActive
                  ? 'bg-cyan-950/50 border-cyan-400 text-cyan-100'
                  : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-700'
              }`}
            >
              <div className="flex items-center gap-2 pr-2">
                <Gauge className="w-4 h-4 text-cyan-400 shrink-0" />
                <div>
                  <div className="font-semibold">
                    {lang === 'sv' ? 'Chockhöj Effektavgift & Kvartspris' : 'Punitive 15-Min Peak Tariff Surge'}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    {lang === 'sv'
                      ? '-14% hushållslast direkt, sänker Folkets Tålamod'
                      : '-14% household load immediately, hurts Public Approval'}
                  </div>
                </div>
              </div>
              <span className="font-mono text-[10.5px] font-bold shrink-0">
                {state.kvartsprisShockActive
                  ? lang === 'sv'
                    ? 'CHOCK'
                    : 'SURGE'
                  : 'NORM'}
              </span>
            </button>

            <button
              type="button"
              disabled={state.bottleneckMdr < 10 || state.elstodCooldownTicks > 0}
              onClick={onPayElstod}
              className="w-full flex items-center justify-between p-2 rounded-lg border bg-emerald-950/30 border-emerald-600/50 hover:border-emerald-400 disabled:opacity-40 text-left text-xs transition cursor-pointer"
            >
              <div className="flex items-center gap-2 pr-2">
                <Banknote className="w-4 h-4 text-emerald-400 shrink-0" />
                <div>
                  <div className="font-semibold text-emerald-200">
                    {lang === 'sv' ? 'Hemligstämplat Elstöd (+16% Folket)' : 'Classified Elstöd Handout (+16% Public)'}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    {state.elstodCooldownTicks > 0
                      ? lang === 'sv'
                        ? `Försäkringskassan handlägger (${state.elstodCooldownTicks}t kvar)`
                        : `Försäkringskassan processing (${state.elstodCooldownTicks}t left)`
                      : lang === 'sv'
                        ? 'Hemligt i 20 år hos Försäkringskassan'
                        : 'Classified for 20 years'}
                  </div>
                </div>
              </div>
              <span className="font-mono text-[10.5px] font-bold text-emerald-300 shrink-0">
                {state.elstodCooldownTicks > 0 ? `${state.elstodCooldownTicks}t` : '-10 Mdr'}
              </span>
            </button>

            {/* Political Spin Soundboard */}
            <div className="pt-1.5 border-t border-slate-800 flex items-center justify-between">
              <span className="text-[10.5px] font-bold uppercase tracking-wider text-pink-300 flex items-center gap-1">
                <Megaphone className="w-3 h-3" />
                {lang === 'sv' ? 'Ministerns Pressrum' : 'Political Spin Desk'}
              </span>
              {state.spinCooldownTicks > 0 && (
                <span className="font-mono text-[10px] text-slate-400">
                  {state.spinCooldownTicks}t
                </span>
              )}
            </div>

            <button
              type="button"
              disabled={state.spinCooldownTicks > 0 || state.woolSavingsTicks > 0}
              onClick={onWoolCampaign}
              className="w-full flex items-center justify-between p-2 rounded-lg border bg-slate-900/75 border-slate-800 hover:border-pink-400/70 disabled:opacity-40 text-left text-xs transition cursor-pointer"
            >
              <div className="flex items-center gap-2 pr-2">
                <Shirt className="w-4 h-4 text-pink-400 shrink-0" />
                <div>
                  <div className="font-semibold text-slate-100">
                    {lang === 'sv' ? 'Ullunderställ & Dammsugar-kampanj' : 'Wool Long-Johns & Snowy Vacuum Op'}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    {lang === 'sv' ? '-7% hushållslast i 12t (risk för memes!)' : '-7% load for 12t (meme risk!)'}
                  </div>
                </div>
              </div>
              <span className="font-mono text-[10.5px] font-bold text-pink-300 shrink-0">-7%</span>
            </button>

            <button
              type="button"
              disabled={state.spinCooldownTicks > 0}
              onClick={onPoliticalBlame}
              className="w-full flex items-center justify-between p-2 rounded-lg border bg-slate-900/75 border-slate-800 hover:border-pink-400/70 disabled:opacity-40 text-left text-xs transition cursor-pointer"
            >
              <div className="flex items-center gap-2 pr-2">
                <Megaphone className="w-4 h-4 text-amber-300 shrink-0" />
                <div>
                  <div className="font-semibold text-slate-100">
                    {lang === 'sv' ? 'Skyll på "Putinpriser" / "Rödgröna röran"' : 'TV Blame-Roulette (Falukorv Debate)'}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    {lang === 'sv' ? '0 MW ny el, +5% Folkets Tålamod' : '0 MW electricity, +5% Public Approval'}
                  </div>
                </div>
              </div>
              <span className="font-mono text-[10.5px] font-bold text-emerald-300 shrink-0">+5%</span>
            </button>

            <button
              type="button"
              disabled={state.spinCooldownTicks > 0 || state.bottleneckMdr < 1.5}
              onClick={onCoffeeMoneyElstod}
              className="w-full flex items-center justify-between p-2 rounded-lg border bg-slate-900/75 border-slate-800 hover:border-amber-400/70 disabled:opacity-40 text-left text-xs transition cursor-pointer"
            >
              <div className="flex items-center gap-2 pr-2">
                <Coffee className="w-4 h-4 text-amber-400 shrink-0" />
                <div>
                  <div className="font-semibold text-slate-100">
                    {lang === 'sv' ? '14,50 kr Elstöd ("Inte kaffepengar!")' : '14.50 SEK Elstöd ("Hardly Coffee Money!")'}
                  </div>
                  <div className="text-[10px] text-slate-400">
                    {lang === 'sv' ? '-1,5 Mdr kr → +4% Tålamod' : '-1.5 Mdr SEK → +4% Approval'}
                  </div>
                </div>
              </div>
              <span className="font-mono text-[10.5px] font-bold text-amber-300 shrink-0">-1.5 Mdr</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
