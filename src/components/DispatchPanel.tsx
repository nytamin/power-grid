import React, { useState } from 'react';
import {
  Banknote,
  Cable,
  Coffee,
  Cpu,
  Factory,
  Flame,
  Gauge,
  Megaphone,
  RotateCcw,
  ShieldCheck,
  Shirt,
  Sliders,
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
  onSetProductionZone: (zone: ZoneId, val: number) => void;
  onSetConsumptionZone: (zone: ZoneId, val: number) => void;
  onResetConsumption: () => void;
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

const ZONE_ORDER: ZoneId[] = ['SE1', 'SE2', 'SE3', 'SE4'];

const PROD_LABELS: Record<ZoneId, { en: string; sv: string }> = {
  SE1: { en: 'SE1 · Luleå hydro', sv: 'SE1 · Luleälven' },
  SE2: { en: 'SE2 · Mid-north hydro', sv: 'SE2 · Indalsälven' },
  SE3: { en: 'SE3 · Central hydro & CHP', sv: 'SE3 · Vatten & kraftvärme' },
  SE4: { en: 'SE4 · South hydro & CHP', sv: 'SE4 · Vatten & kraftvärme' },
};

const CONS_LABELS: Record<ZoneId, { en: string; sv: string }> = {
  SE1: { en: 'SE1 · Mines & AI halls', sv: 'SE1 · Gruvor & AI-hallar' },
  SE2: { en: 'SE2 · Pulp & smelters', sv: 'SE2 · Massabruk & smältverk' },
  SE3: { en: 'SE3 · Heavy manufacturing', sv: 'SE3 · Verkstad & stålverk' },
  SE4: { en: 'SE4 · Chemical & ports', sv: 'SE4 · Kemi & hamnar' },
};

export const DispatchPanel: React.FC<DispatchPanelProps> = ({
  state,
  lang,
  selectedZone,
  onSelectZone,
  onToggleAfrr,
  onAdjustMfrr,
  onResetMfrr,
  onSetProductionZone,
  onSetConsumptionZone,
  onResetConsumption,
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
  const [leftTab, setLeftTab] = useState<'gen' | 'load' | 'reserves' | 'policy'>('gen');

  const { reserves } = state;
  const totalWindMW =
    state.zones.SE1.genWindMW +
    state.zones.SE2.genWindMW +
    state.zones.SE3.genWindMW +
    state.zones.SE4.genWindMW;

  const fcrNRatio = Math.min(1, Math.abs(reserves.fcrNActiveMW) / Math.max(1, reserves.fcrNMaxMW));
  const fcrDUpRatio = Math.min(1, reserves.fcrDUpActiveMW / Math.max(1, reserves.fcrDUpMaxMW));
  const fcrDDownRatio = Math.min(
    1,
    Math.abs(reserves.fcrDDownActiveMW) / Math.max(1, reserves.fcrDDownMaxMW)
  );
  const afrrMaxRelevant =
    reserves.afrrActiveMW >= 0 ? reserves.afrrUpMaxMW : reserves.afrrDownMaxMW;
  const afrrRatio = Math.min(1, Math.abs(reserves.afrrActiveMW) / Math.max(1, afrrMaxRelevant));
  const mfrrTotal = reserves.mfrrTotalActiveMW;
  const quickTargetZone = state.culprit.culpritZone ?? selectedZone;
  const fcrTotalMW =
    reserves.fcrNActiveMW + reserves.fcrDUpActiveMW + reserves.fcrDDownActiveMW;

  const anyConsumptionCut = ZONE_ORDER.some((z) => state.consumptionThrottleByZone[z] < 100);
  const excessIndustrialCutMW = Math.max(0, state.totalCurtailedMW - 250);
  const curtailCostPerTick = Number(((excessIndustrialCutMW / 1000) * 0.11).toFixed(2));

  return (
    <section className="desk-panel p-3 h-full min-h-0 flex flex-col gap-2">
      {/* 4 Quiet Segmented Tabs: Production | Consumption | Reserves | Policy */}
      <div className="grid grid-cols-4 gap-1 bg-[#19191b] p-1 rounded-[10px] border border-white/[0.08] shrink-0">
        <button
          type="button"
          onClick={() => setLeftTab('gen')}
          className={`h-8 px-2 rounded-[6px] text-xs font-medium flex items-center justify-center gap-1 transition-colors duration-150 ease-desk cursor-pointer ${
            leftTab === 'gen'
              ? 'bg-[#232325] text-[#ededed] border border-white/[0.14]'
              : 'text-[#85858b] hover:text-[#ededed]'
          }`}
        >
          <Gauge className="w-4 h-4 stroke-[1.5] text-[#85858b] shrink-0 hidden xl:block" />
          <span className="truncate">{lang === 'sv' ? 'Produktion' : 'Prod'}</span>
        </button>

        <button
          type="button"
          onClick={() => setLeftTab('load')}
          className={`h-8 px-2 rounded-[6px] text-xs font-medium flex items-center justify-center gap-1 transition-colors duration-150 ease-desk cursor-pointer ${
            leftTab === 'load'
              ? 'bg-[#232325] text-[#ededed] border border-white/[0.14]'
              : 'text-[#85858b] hover:text-[#ededed]'
          }`}
        >
          <Factory className="w-4 h-4 stroke-[1.5] text-[#85858b] shrink-0 hidden xl:block" />
          <span className="truncate">{lang === 'sv' ? 'Förbrukning' : 'Demand'}</span>
          {state.totalCurtailedMW > 0 && (
            <span className="font-mono text-[11px] text-[#eab308]">
              -{Math.round(state.totalCurtailedMW / 100) / 10}G
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setLeftTab('reserves')}
          className={`h-8 px-2 rounded-[6px] text-xs font-medium flex items-center justify-center gap-1 transition-colors duration-150 ease-desk cursor-pointer ${
            leftTab === 'reserves'
              ? 'bg-[#232325] text-[#ededed] border border-white/[0.14]'
              : 'text-[#85858b] hover:text-[#ededed]'
          }`}
        >
          <ShieldCheck className="w-4 h-4 stroke-[1.5] text-[#85858b] shrink-0 hidden xl:block" />
          <span className="truncate">{lang === 'sv' ? 'Reserver' : 'Reserves'}</span>
          {Math.abs(reserves.totalActiveMW) > 40 && (
            <span className="font-mono text-[11px] text-[#eab308] hidden sm:inline">
              {reserves.totalActiveMW > 0 ? `+${reserves.totalActiveMW}` : reserves.totalActiveMW}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setLeftTab('policy')}
          className={`h-8 px-2 rounded-[6px] text-xs font-medium flex items-center justify-center gap-1 transition-colors duration-150 ease-desk cursor-pointer ${
            leftTab === 'policy'
              ? 'bg-[#232325] text-[#ededed] border border-white/[0.14]'
              : 'text-[#85858b] hover:text-[#ededed]'
          }`}
        >
          <Sliders className="w-4 h-4 stroke-[1.5] text-[#85858b] shrink-0 hidden xl:block" />
          <span className="truncate">{lang === 'sv' ? 'Styrmedel' : 'Policy'}</span>
        </button>
      </div>

      {/* Persistent 1-Line Reserve Readout & Quick mFRR Triggers */}
      {leftTab !== 'reserves' && (
        <div className="desk-card px-3 py-2 flex items-center justify-between gap-2 text-xs shrink-0">
          <button
            type="button"
            onClick={() => setLeftTab('reserves')}
            className="font-mono text-[11px] text-left text-[#a1a1a6] hover:text-[#ededed] transition-colors duration-150 ease-desk truncate cursor-pointer"
            title={
              lang === 'sv'
                ? 'Visa fullständiga FCR-, aFRR- och mFRR-reglage'
                : 'Open full FCR, aFRR, and mFRR reserve controls'
            }
          >
            <span className="text-[#85858b]">FCR</span>{' '}
            <span className="text-[#ededed]">
              {fcrTotalMW >= 0 ? `+${fcrTotalMW}` : fcrTotalMW}
            </span>{' '}
            · <span className="text-[#85858b]">aFRR</span>{' '}
            <span className="text-[#ededed]">
              {reserves.afrrActiveMW >= 0 ? `+${reserves.afrrActiveMW}` : reserves.afrrActiveMW}
            </span>{' '}
            · <span className="text-[#85858b]">mFRR</span>{' '}
            <span className={mfrrTotal !== 0 ? 'text-[#eab308]' : 'text-[#ededed]'}>
              {mfrrTotal >= 0 ? `+${mfrrTotal}` : mfrrTotal}
            </span>
          </button>

          <div className="flex items-center gap-1 font-mono text-[11px] shrink-0">
            <button
              type="button"
              onClick={() => onAdjustMfrr(quickTargetZone, -200)}
              className="h-6 px-2 rounded-[6px] bg-[#232325] border border-white/[0.1] hover:border-white/[0.22] active:scale-[0.98] text-[#ededed] transition-[transform,border-color] duration-150 ease-desk cursor-pointer"
              title={`mFRR -200 MW (${quickTargetZone})`}
            >
              -200
            </button>
            <button
              type="button"
              onClick={() => onAdjustMfrr(quickTargetZone, 250)}
              className="h-6 px-2 rounded-[6px] bg-[#232325] border border-[#eab308]/40 hover:border-[#eab308] active:scale-[0.98] text-[#ededed] font-medium transition-[transform,border-color] duration-150 ease-desk cursor-pointer"
              title={`mFRR +250 MW (${quickTargetZone})`}
            >
              +250 {quickTargetZone}
            </button>
          </div>
        </div>
      )}

      {/* SCROLLABLE PANEL BODY */}
      <div className="flex-1 min-h-0 overflow-y-auto desk-scroll pr-1 space-y-2">
        {/* TAB 1: ZONAL PRODUCTION DISPATCH (SE1–SE4) */}
        {leftTab === 'gen' && (
          <>
            {/* 4 Zonal Production Sliders (SE1, SE2, SE3, SE4) + Wind Storm Brake */}
            <div className="desk-card p-3 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#ededed] flex items-center gap-2">
                  <span>
                    {lang === 'sv' ? 'Produktion per elområde' : 'Production by zone'}
                  </span>
                  <kbd className="desk-keycap hidden xl:inline-flex">↑↓</kbd>
                </span>
                <span className="font-mono text-[11px] text-[#a1a1a6]">
                  {lang === 'sv' ? 'Magasin' : 'Reservoir'}{' '}
                  <span className="text-[#ededed] font-medium">{state.hydroReservoirPct}%</span>
                </span>
              </div>

              {ZONE_ORDER.map((zId) => {
                const z = state.zones[zId];
                const throttle = state.productionThrottleByZone[zId];
                const controllableMW = z.genHydroMW + z.genThermalMW;
                const totalZoneGenMW =
                  z.genHydroMW + z.genWindMW + z.genNuclearMW + z.genThermalMW + z.genSolarMW;
                const isSelected = selectedZone === zId;

                return (
                  <div
                    key={zId}
                    onClick={() => onSelectZone(zId)}
                    className="space-y-1 cursor-pointer"
                    title={`Hydro ${z.genHydroMW} MW · Wind ${z.genWindMW} MW · Nuclear ${z.genNuclearMW} MW · CHP/Thermal ${z.genThermalMW} MW`}
                  >
                    <div className="flex items-center justify-between text-xs gap-2">
                      <span
                        className={`truncate flex items-center gap-1.5 ${
                          isSelected ? 'text-[#ededed] font-medium' : 'text-[#a1a1a6]'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                            isSelected ? 'bg-[#eab308]' : 'bg-white/[0.16]'
                          }`}
                        />
                        <span className="truncate">{PROD_LABELS[zId][lang]}</span>
                      </span>
                      <span className="font-mono text-[11px] text-[#ededed] shrink-0">
                        <span className="text-[#a1a1a6]">{throttle}%</span> ·{' '}
                        <span className="font-medium">{totalZoneGenMW.toLocaleString()} MW</span>{' '}
                        <span className="text-[#85858b]">
                          ({controllableMW} {lang === 'sv' ? 'styr' : 'ctrl'})
                        </span>
                      </span>
                    </div>
                    <input
                      type="range"
                      min={5}
                      max={100}
                      value={throttle}
                      onChange={(e) => onSetProductionZone(zId, Number(e.target.value))}
                      className="w-full desk-slider"
                    />
                  </div>
                );
              })}

              <div className="pt-2 border-t border-white/[0.08] space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#a1a1a6]">
                    {lang === 'sv' ? 'Nationell vindnedreglering' : 'National wind curtailment'}
                  </span>
                  <span className="font-mono text-[11px] text-[#ededed] font-medium">
                    -{state.windCurtailmentPct}% · {totalWindMW.toLocaleString()} MW
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={65}
                  value={state.windCurtailmentPct}
                  onChange={(e) => onWindCurtail(Number(e.target.value))}
                  className="w-full desk-slider"
                />
              </div>
            </div>

            {/* Nuclear Reactors (SE3) */}
            <div className="desk-card p-3 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#ededed]">
                  {lang === 'sv' ? 'Kärnkraft och svängmassa (SE3)' : 'Nuclear units & inertia (SE3)'}
                </span>
                <span className="font-mono text-[11px] text-[#85858b]">
                  {
                    (Object.keys(state.reactors) as ReactorId[]).filter(
                      (id) => state.reactors[id].online && state.reactors[id].faultTicks === 0
                    ).length
                  }
                  /3 {lang === 'sv' ? 'i drift' : 'online'}
                </span>
              </div>

              <div className="space-y-1">
                {(Object.keys(state.reactors) as ReactorId[]).map((rId) => {
                  const r = state.reactors[rId];
                  const isFaulted = r.faultTicks > 0;
                  const dotColor = isFaulted
                    ? 'bg-[#f87171]'
                    : r.online
                      ? 'bg-[#4ade80]'
                      : 'bg-[#85858b]';

                  return (
                    <div
                      key={rId}
                      className="h-11 flex items-center justify-between bg-[#141415] border border-white/[0.06] rounded-[8px] px-3 text-xs"
                    >
                      <div className="flex items-center gap-2 min-w-0 pr-2">
                        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotColor}`} />
                        <div className="min-w-0">
                          <div className="font-medium text-[#ededed] truncate">{r.name}</div>
                          {isFaulted ? (
                            <div className="text-[11px] text-[#f87171] flex items-center gap-2 truncate">
                              <Wrench className="w-4 h-4 stroke-[1.5] shrink-0" />
                              <span className="truncate">
                                {r.faultReason?.[lang]} ({r.faultTicks}t)
                              </span>
                            </div>
                          ) : (
                            <div className="text-[11px] text-[#85858b] font-mono">
                              {r.online
                                ? `${r.capacityMW} MW · ${
                                    lang === 'sv' ? 'Faskopplad' : 'Synchronized'
                                  }`
                                : lang === 'sv'
                                  ? 'Manuellt frånslagen'
                                  : 'Manually disconnected'}
                            </div>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        disabled={isFaulted}
                        onClick={() => onToggleReactor(rId)}
                        className={`h-7 px-3 rounded-[6px] font-mono text-[11px] font-medium border transition-[transform,background-color,border-color] duration-150 ease-desk shrink-0 cursor-pointer active:scale-[0.98] ${
                          isFaulted
                            ? 'bg-[#f87171]/10 text-[#f87171] border-[#f87171]/30 cursor-not-allowed'
                            : r.online
                              ? 'bg-[#232325] text-[#ededed] border-white/[0.16] hover:border-white/[0.28]'
                              : 'bg-[#19191b] text-[#85858b] border-white/[0.08] hover:text-[#ededed]'
                        }`}
                      >
                        {isFaulted
                          ? lang === 'sv'
                            ? 'Reparation'
                            : 'Repair'
                          : r.online
                            ? lang === 'sv'
                              ? 'I drift'
                              : 'Online'
                            : lang === 'sv'
                              ? 'Från'
                              : 'Off'}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Karlshamnsverket Heavy-Oil Reserve Switch */}
            <button
              type="button"
              onClick={onToggleKarlshamn}
              className={`w-full rounded-[10px] p-3 border text-left transition-[transform,background-color,border-color] duration-150 ease-desk active:scale-[0.99] flex items-center justify-between gap-3 cursor-pointer ${
                state.karlshamnActive
                  ? 'bg-[#232325] border-[#eab308]/60'
                  : 'bg-[#19191b] border-white/[0.08] hover:border-white/[0.18]'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-8 h-8 rounded-[8px] border flex items-center justify-center shrink-0 ${
                    state.karlshamnActive
                      ? 'bg-[#eab308]/15 border-[#eab308]/45 text-[#eab308]'
                      : 'bg-[#141415] border-white/[0.08] text-[#85858b]'
                  }`}
                >
                  <Flame className="w-4 h-4 stroke-[1.5]" />
                </div>

                <div className="min-w-0">
                  <div className="text-xs font-medium text-[#ededed] flex items-center gap-2">
                    <span className="truncate">Karlshamnsverket · SE4</span>
                    <span className="font-mono text-[11px] text-[#eab308] shrink-0">
                      +{660 + state.upgradeMods.karlshamnBonusMW} MW
                    </span>
                    <kbd className="desk-keycap hidden sm:inline-flex">K</kbd>
                  </div>
                  <div className="text-[11px] text-[#a1a1a6] truncate mt-0.5">
                    {state.karlshamnActive
                      ? lang === 'sv'
                        ? `Eldar tjockolja · ${(state.oilBurnedLiters / 1000).toFixed(0)}k L (-0,18 Mdr/t)`
                        : `Burning heavy oil · ${(state.oilBurnedLiters / 1000).toFixed(0)}k L (-0.18 Mdr/t)`
                      : lang === 'sv'
                        ? 'Sveriges oljeeldade effektreserv i Blekinge'
                        : 'Blekinge heavy-oil thermal peak reserve'}
                  </div>
                </div>
              </div>

              <span
                className={`h-7 px-3 rounded-[6px] font-mono text-[11px] font-medium flex items-center shrink-0 ${
                  state.karlshamnActive
                    ? 'bg-[#eab308] text-[#0f0f10]'
                    : 'bg-[#232325] text-[#a1a1a6] border border-white/[0.1]'
                }`}
              >
                {state.karlshamnActive
                  ? lang === 'sv'
                    ? 'Aktiv'
                    : 'Active'
                  : lang === 'sv'
                    ? 'Starta'
                    : 'Ignite'}
              </span>
            </button>
          </>
        )}

        {/* TAB 2: LARGE-CONSUMER DEMAND REDUCTION SLIDERS (SE1–SE4) */}
        {leftTab === 'load' && (
          <>
            <div className="desk-card p-3 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-medium text-[#ededed] flex items-center gap-2">
                    <span>
                      {lang === 'sv'
                        ? 'Storförbrukare per elområde'
                        : 'Large-consumer caps by zone'}
                    </span>
                    <kbd className="desk-keycap hidden xl:inline-flex">Shift ↑↓</kbd>
                  </div>
                  <div className="text-[11px] text-[#85858b] mt-0.5">
                    {lang === 'sv'
                      ? 'Beordra gruvor, massabruk och serverhallar att sänka uttaget'
                      : 'Order mines, pulp mills, and AI halls to curtail load'}
                  </div>
                </div>

                {anyConsumptionCut && (
                  <button
                    type="button"
                    onClick={onResetConsumption}
                    className="h-7 px-2 rounded-[6px] bg-[#232325] border border-white/[0.12] hover:border-white/[0.24] text-[11px] font-mono text-[#a1a1a6] hover:text-[#ededed] flex items-center gap-1.5 shrink-0 transition-colors duration-150 ease-desk cursor-pointer"
                    title={lang === 'sv' ? 'Återställ alla till 100%' : 'Restore all zones to 100%'}
                  >
                    <RotateCcw className="w-4 h-4 stroke-[1.5]" />
                    <span>100%</span>
                  </button>
                )}
              </div>

              {ZONE_ORDER.map((zId) => {
                const z = state.zones[zId];
                const allowedPct = state.consumptionThrottleByZone[zId];
                const isSelected = selectedZone === zId;
                const isCut = z.curtailedDemandMW > 0;

                return (
                  <div
                    key={zId}
                    onClick={() => onSelectZone(zId)}
                    className="space-y-1 cursor-pointer"
                  >
                    <div className="flex items-center justify-between text-xs gap-2">
                      <span
                        className={`truncate flex items-center gap-1.5 ${
                          isSelected ? 'text-[#ededed] font-medium' : 'text-[#a1a1a6]'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                            isCut
                              ? 'bg-[#eab308]'
                              : isSelected
                                ? 'bg-[#4ade80]'
                                : 'bg-white/[0.16]'
                          }`}
                        />
                        <span className="truncate">{CONS_LABELS[zId][lang]}</span>
                      </span>

                      <span className="font-mono text-[11px] shrink-0">
                        {isCut ? (
                          <span className="text-[#eab308] font-medium">
                            -{z.curtailedDemandMW} MW
                          </span>
                        ) : (
                          <span className="text-[#85858b]">{allowedPct}%</span>
                        )}{' '}
                        · <span className="text-[#ededed]">{z.demandMW.toLocaleString()} MW</span> ·{' '}
                        <span className="text-[#a1a1a6]">{z.spotPriceOre} öre</span>
                      </span>
                    </div>
                    <input
                      type="range"
                      min={20}
                      max={100}
                      value={allowedPct}
                      onChange={(e) => onSetConsumptionZone(zId, Number(e.target.value))}
                      className="w-full desk-slider"
                    />
                  </div>
                );
              })}
            </div>

            {/* Industrial Curtailment Economy & Union Feedback */}
            <div className="desk-well px-2 py-2.5 grid grid-cols-3 divide-x divide-white/[0.08] text-xs">
              <div className="px-2">
                <div className="text-[11px] text-[#85858b]">
                  {lang === 'sv' ? 'Bortkopplad industri' : 'Curtailed load'}
                </div>
                <div
                  className={`font-mono text-xs font-medium mt-0.5 ${
                    state.totalCurtailedMW > 0 ? 'text-[#eab308]' : 'text-[#ededed]'
                  }`}
                >
                  -{state.totalCurtailedMW.toLocaleString()} MW
                </div>
              </div>

              <div className="px-2">
                <div className="text-[11px] text-[#85858b]">
                  {lang === 'sv' ? 'Ersättning' : 'Compensation'}
                </div>
                <div className="font-mono text-xs font-medium text-[#ededed] mt-0.5">
                  {curtailCostPerTick > 0 ? `-${curtailCostPerTick}` : '0.00'} Mdr/t
                </div>
              </div>

              <div className="px-2">
                <div className="text-[11px] text-[#85858b]">
                  {lang === 'sv' ? 'Industritryck' : 'Industry strain'}
                </div>
                <div
                  className={`font-mono text-xs font-medium mt-0.5 ${
                    state.totalCurtailedMW > 1400
                      ? 'text-[#f87171]'
                      : state.totalCurtailedMW > 300
                        ? 'text-[#eab308]'
                        : 'text-[#4ade80]'
                  }`}
                >
                  {state.totalCurtailedMW > 1400
                    ? lang === 'sv'
                      ? 'Hög'
                      : 'High'
                    : state.totalCurtailedMW > 300
                      ? lang === 'sv'
                        ? 'Måttlig'
                        : 'Moderate'
                      : lang === 'sv'
                        ? 'Ingen'
                        : 'Nominal'}
                </div>
              </div>
            </div>

            {/* Household Demand Levers Conveniently Linked Here Too */}
            <div className="space-y-2">
              <div className="text-xs font-medium text-[#a1a1a6] px-1">
                {lang === 'sv' ? 'Hushållens förbrukning' : 'Household demand response'}
              </div>

              <button
                type="button"
                onClick={onToggleKvartspris}
                className={`w-full flex items-center justify-between p-3 rounded-[10px] border text-left text-xs transition-colors duration-150 ease-desk cursor-pointer ${
                  state.kvartsprisShockActive
                    ? 'bg-[#232325] border-[#eab308]/50 text-[#ededed]'
                    : 'bg-[#19191b] border-white/[0.08] text-[#a1a1a6] hover:border-white/[0.18] hover:text-[#ededed]'
                }`}
              >
                <div className="flex items-center gap-3 pr-2 min-w-0">
                  <Gauge className="w-4 h-4 stroke-[1.5] text-[#85858b] shrink-0" />
                  <div className="min-w-0">
                    <div className="font-medium text-[#ededed] truncate">
                      {lang === 'sv'
                        ? 'Höjd effektavgift & kvartspris'
                        : '15-minute peak tariff surge'}
                    </div>
                    <div className="text-[11px] text-[#85858b] truncate">
                      {lang === 'sv'
                        ? '-14% hushållslast i alla zoner, tär på tålamodet'
                        : '-14% household load nationwide, erodes approval'}
                    </div>
                  </div>
                </div>
                <span
                  className={`font-mono text-[11px] font-medium shrink-0 ${
                    state.kvartsprisShockActive ? 'text-[#eab308]' : 'text-[#85858b]'
                  }`}
                >
                  {state.kvartsprisShockActive
                    ? lang === 'sv'
                      ? 'Påslag'
                      : 'Surge'
                    : lang === 'sv'
                      ? 'Normal'
                      : 'Base'}
                </span>
              </button>

              <button
                type="button"
                disabled={state.spinCooldownTicks > 0 || state.woolSavingsTicks > 0}
                onClick={onWoolCampaign}
                className="w-full flex items-center justify-between p-3 rounded-[10px] border bg-[#19191b] border-white/[0.08] hover:border-white/[0.2] active:scale-[0.99] disabled:opacity-40 text-left text-xs transition-[transform,border-color] duration-150 ease-desk cursor-pointer"
              >
                <div className="flex items-center gap-3 pr-2 min-w-0">
                  <Shirt className="w-4 h-4 stroke-[1.5] text-[#85858b] shrink-0" />
                  <div className="min-w-0">
                    <div className="font-medium text-[#ededed] truncate">
                      {lang === 'sv'
                        ? 'Ullunderställ & nattdammsugning'
                        : 'Wool long-johns & night-vacuum appeal'}
                    </div>
                    <div className="text-[11px] text-[#85858b] truncate">
                      {state.woolSavingsTicks > 0
                        ? lang === 'sv'
                          ? `Aktiv i ${state.woolSavingsTicks}t (-7% hushåll)`
                          : `Active for ${state.woolSavingsTicks}t (-7% households)`
                        : lang === 'sv'
                          ? '-7% hushållslast i 12t'
                          : '-7% household load for 12t'}
                    </div>
                  </div>
                </div>
                <span className="font-mono text-[11px] font-medium text-[#ededed] shrink-0">
                  -7%
                </span>
              </button>
            </div>
          </>
        )}

        {/* TAB 3: OFFICIAL SVK 2026 RESERVES (FCR-N, FCR-D, aFRR, mFRR) */}
        {leftTab === 'reserves' && (
          <div className="space-y-2">
            <div className="desk-card p-3 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#ededed]">
                  {lang === 'sv'
                    ? 'Automatisk frekvenshållning (FCR & aFRR)'
                    : 'Automatic containment (FCR & aFRR)'}
                </span>
                <span className="font-mono text-[11px] text-[#85858b]">SVK 2026</span>
              </div>

              {/* FCR-N */}
              <div className="space-y-1">
                <div className="flex justify-between font-mono text-[11px]">
                  <span className="text-[#a1a1a6]">
                    FCR-N <span className="text-[#85858b]">(49.9–50.1 Hz · ±{reserves.fcrNMaxMW})</span>
                  </span>
                  <span
                    className={fcrNRatio > 0.88 ? 'text-[#eab308] font-medium' : 'text-[#ededed]'}
                  >
                    {reserves.fcrNActiveMW >= 0
                      ? `+${reserves.fcrNActiveMW}`
                      : reserves.fcrNActiveMW}{' '}
                    MW
                  </span>
                </div>
                <div className="h-1.5 bg-[#232325] rounded-[3px] overflow-hidden">
                  <div
                    className={`h-full w-full origin-left transition-transform duration-200 ease-desk ${
                      fcrNRatio > 0.88 ? 'bg-[#eab308]' : 'bg-[#4ade80]'
                    }`}
                    style={{ transform: `scaleX(${fcrNRatio})` }}
                  />
                </div>
              </div>

              {/* FCR-D Up & Down */}
              <div className="grid grid-cols-2 gap-2">
                <div className="bg-[#141415] border border-white/[0.06] rounded-[8px] p-2 space-y-1">
                  <div className="flex justify-between font-mono text-[11px]">
                    <span className="text-[#a1a1a6]">
                      {lang === 'sv' ? 'FCR-D upp' : 'FCR-D up'}
                    </span>
                    <span
                      className={
                        fcrDUpRatio > 0.8 ? 'text-[#f87171] font-medium' : 'text-[#ededed]'
                      }
                    >
                      +{reserves.fcrDUpActiveMW}/{reserves.fcrDUpMaxMW}
                    </span>
                  </div>
                  <div className="text-[11px] font-mono text-[#85858b]">49.9 → 49.5 Hz</div>
                  <div className="h-1.5 bg-[#232325] rounded-[3px] overflow-hidden">
                    <div
                      className={`h-full w-full origin-left transition-transform duration-200 ease-desk ${
                        fcrDUpRatio > 0.8 ? 'bg-[#f87171]' : 'bg-[#eab308]'
                      }`}
                      style={{ transform: `scaleX(${fcrDUpRatio})` }}
                    />
                  </div>
                </div>

                <div className="bg-[#141415] border border-white/[0.06] rounded-[8px] p-2 space-y-1">
                  <div className="flex justify-between font-mono text-[11px]">
                    <span className="text-[#a1a1a6]">
                      {lang === 'sv' ? 'FCR-D ned' : 'FCR-D down'}
                    </span>
                    <span
                      className={
                        fcrDDownRatio > 0.8 ? 'text-[#f87171] font-medium' : 'text-[#ededed]'
                      }
                    >
                      {reserves.fcrDDownActiveMW}/-{reserves.fcrDDownMaxMW}
                    </span>
                  </div>
                  <div className="text-[11px] font-mono text-[#85858b]">50.1 → 50.5 Hz</div>
                  <div className="h-1.5 bg-[#232325] rounded-[3px] overflow-hidden">
                    <div
                      className={`h-full w-full origin-left transition-transform duration-200 ease-desk ${
                        fcrDDownRatio > 0.8 ? 'bg-[#f87171]' : 'bg-[#38bdf8]'
                      }`}
                      style={{ transform: `scaleX(${fcrDDownRatio})` }}
                    />
                  </div>
                </div>
              </div>

              {/* aFRR */}
              <div className="bg-[#141415] border border-white/[0.06] rounded-[8px] p-2 space-y-1">
                <div className="flex items-center justify-between text-[11px] font-mono">
                  <span className="text-[#a1a1a6]">
                    aFRR{' '}
                    <span className="text-[#85858b]">
                      (+{reserves.afrrUpMaxMW}/-{reserves.afrrDownMaxMW} ·{' '}
                      {state.nordicPicassoPool ? 'PICASSO' : 'SE'})
                    </span>
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-[#ededed] font-medium">
                      {reserves.afrrActiveMW >= 0
                        ? `+${reserves.afrrActiveMW}`
                        : reserves.afrrActiveMW}{' '}
                      MW
                    </span>
                    <button
                      type="button"
                      onClick={onToggleAfrr}
                      className={`h-6 px-2 rounded-[4px] font-mono text-[11px] border transition-colors duration-150 ease-desk cursor-pointer ${
                        reserves.afrrEnabled
                          ? 'bg-[#232325] border-white/[0.18] text-[#ededed]'
                          : 'bg-[#19191b] border-white/[0.08] text-[#85858b]'
                      }`}
                    >
                      {reserves.afrrEnabled ? 'Auto' : 'Off'}
                    </button>
                  </div>
                </div>
                <div className="h-1.5 bg-[#232325] rounded-[3px] overflow-hidden">
                  <div
                    className="h-full w-full bg-[#a1a1a6] origin-left transition-transform duration-200 ease-desk"
                    style={{ transform: `scaleX(${afrrRatio})` }}
                  />
                </div>
              </div>
            </div>

            {/* Manual mFRR (MARI) */}
            <div className="desk-card p-3 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs font-medium text-[#ededed]">
                    {lang === 'sv' ? 'Manuellt mFRR-avrop (MARI)' : 'Manual mFRR dispatch (MARI)'}
                  </div>
                  <div className="text-[11px] text-[#85858b] font-mono mt-0.5">
                    +{reserves.mfrrUpMaxMW} / -{reserves.mfrrDownMaxMW} MW
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`font-mono text-xs font-medium ${
                      mfrrTotal !== 0 ? 'text-[#eab308]' : 'text-[#ededed]'
                    }`}
                  >
                    {mfrrTotal >= 0 ? `+${mfrrTotal}` : mfrrTotal} MW
                  </span>
                  {mfrrTotal !== 0 && (
                    <button
                      type="button"
                      onClick={onResetMfrr}
                      className="h-7 w-7 rounded-[6px] bg-[#232325] border border-white/[0.1] hover:border-white/[0.22] text-[#a1a1a6] hover:text-[#ededed] flex items-center justify-center transition-colors duration-150 ease-desk cursor-pointer"
                      title={lang === 'sv' ? 'Nollställ mFRR (0)' : 'Reset mFRR (0)'}
                    >
                      <RotateCcw className="w-4 h-4 stroke-[1.5]" />
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-4 gap-1">
                {ZONE_ORDER.map((zId) => {
                  const zVal = reserves.mfrrByZone[zId];
                  const isSel = selectedZone === zId;
                  const isCulprit = state.culprit.active && state.culprit.culpritZone === zId;
                  return (
                    <button
                      key={zId}
                      type="button"
                      onClick={() => onSelectZone(zId)}
                      className={`py-1 rounded-[6px] border font-mono text-[11px] transition-colors duration-150 ease-desk cursor-pointer ${
                        isSel
                          ? 'bg-[#232325] border-[#eab308]/70 text-[#ededed] font-medium'
                          : isCulprit
                            ? 'bg-[#f87171]/12 border-[#f87171]/45 text-[#ededed]'
                            : 'bg-[#141415] border-white/[0.06] text-[#a1a1a6] hover:text-[#ededed]'
                      }`}
                    >
                      <div>{zId}</div>
                      <div className={zVal !== 0 ? 'text-[#eab308]' : 'text-[#85858b]'}>
                        {zVal >= 0 ? `+${zVal}` : zVal}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="grid grid-cols-4 gap-1 font-mono text-xs">
                <button
                  type="button"
                  disabled={mfrrTotal <= -reserves.mfrrDownMaxMW}
                  onClick={() => onAdjustMfrr(selectedZone, -300)}
                  className="h-8 rounded-[6px] bg-[#232325] border border-white/[0.1] hover:border-white/[0.24] active:scale-[0.98] disabled:opacity-35 text-[#ededed] transition-[transform,border-color] duration-150 ease-desk cursor-pointer"
                >
                  -300
                </button>
                <button
                  type="button"
                  disabled={mfrrTotal <= -reserves.mfrrDownMaxMW}
                  onClick={() => onAdjustMfrr(selectedZone, -150)}
                  className="h-8 rounded-[6px] bg-[#141415] border border-white/[0.08] hover:border-white/[0.22] active:scale-[0.98] disabled:opacity-35 text-[#a1a1a6] hover:text-[#ededed] transition-[transform,border-color,color] duration-150 ease-desk cursor-pointer"
                >
                  -150
                </button>
                <button
                  type="button"
                  disabled={mfrrTotal >= reserves.mfrrUpMaxMW}
                  onClick={() => onAdjustMfrr(selectedZone, 150)}
                  className="h-8 rounded-[6px] bg-[#141415] border border-white/[0.08] hover:border-white/[0.22] active:scale-[0.98] disabled:opacity-35 text-[#a1a1a6] hover:text-[#ededed] transition-[transform,border-color,color] duration-150 ease-desk cursor-pointer"
                >
                  +150
                </button>
                <button
                  type="button"
                  disabled={mfrrTotal >= reserves.mfrrUpMaxMW}
                  onClick={() => onAdjustMfrr(selectedZone, 350)}
                  className="h-8 rounded-[6px] bg-[#232325] border border-[#eab308]/40 hover:border-[#eab308] active:scale-[0.98] disabled:opacity-35 text-[#ededed] font-medium transition-[transform,border-color] duration-150 ease-desk cursor-pointer"
                >
                  +350
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: MARKET INTERVENTIONS & POLITICAL SPIN */}
        {leftTab === 'policy' && (
          <div className="space-y-2">
            <div className="text-xs font-medium text-[#a1a1a6] px-1">
              {lang === 'sv' ? 'Marknads- och nätåtgärder' : 'Market & grid interventions'}
            </div>

            <button
              type="button"
              onClick={onToggleFlowBased}
              className={`w-full flex items-center justify-between p-3 rounded-[10px] border text-left text-xs transition-colors duration-150 ease-desk cursor-pointer ${
                state.flowBasedActive
                  ? 'bg-[#232325] border-[#eab308]/50 text-[#ededed]'
                  : 'bg-[#19191b] border-white/[0.08] text-[#a1a1a6] hover:border-white/[0.18] hover:text-[#ededed]'
              }`}
            >
              <div className="flex items-center gap-3 pr-2 min-w-0">
                <Cpu className="w-4 h-4 stroke-[1.5] text-[#85858b] shrink-0" />
                <div className="min-w-0">
                  <div className="font-medium text-[#ededed] truncate">
                    {lang === 'sv' ? 'Flödesbaserad kapacitetsmodell' : 'EU flow-based matrix'}
                  </div>
                  <div className="text-[11px] text-[#85858b] truncate">
                    {lang === 'sv'
                      ? '+15% överföring, risk för baklängesflöde'
                      : '+15% transfer limit, non-intuitive flow risk'}
                  </div>
                </div>
              </div>
              <span className="font-mono text-[11px] font-medium text-[#ededed] shrink-0">
                {state.flowBasedActive ? (lang === 'sv' ? 'Aktiv' : 'Active') : 'NTC'}
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleGermanThrottle}
              className={`w-full flex items-center justify-between p-3 rounded-[10px] border text-left text-xs transition-colors duration-150 ease-desk cursor-pointer ${
                state.germanCableThrottle
                  ? 'bg-[#232325] border-[#eab308]/50 text-[#ededed]'
                  : 'bg-[#19191b] border-white/[0.08] text-[#a1a1a6] hover:border-white/[0.18] hover:text-[#ededed]'
              }`}
            >
              <div className="flex items-center gap-3 pr-2 min-w-0">
                <Cable className="w-4 h-4 stroke-[1.5] text-[#85858b] shrink-0" />
                <div className="min-w-0">
                  <div className="font-medium text-[#ededed] truncate">
                    {lang === 'sv'
                      ? '"Tekniskt underhåll" på utlandskablar'
                      : '"Technical maintenance" on export cables'}
                  </div>
                  <div className="text-[11px] text-[#85858b] truncate">
                    {lang === 'sv'
                      ? 'Sänker sydexport -75%, ökar EU-trycket'
                      : 'Cuts southern exports -75%, raises EU fury'}
                  </div>
                </div>
              </div>
              <span
                className={`font-mono text-[11px] font-medium shrink-0 ${
                  state.germanCableThrottle ? 'text-[#eab308]' : 'text-[#85858b]'
                }`}
              >
                {state.germanCableThrottle
                  ? lang === 'sv'
                    ? 'Strypt'
                    : 'Capped'
                  : lang === 'sv'
                    ? 'Öppen'
                    : 'Open'}
              </span>
            </button>

            <button
              type="button"
              onClick={onToggleKvartspris}
              className={`w-full flex items-center justify-between p-3 rounded-[10px] border text-left text-xs transition-colors duration-150 ease-desk cursor-pointer ${
                state.kvartsprisShockActive
                  ? 'bg-[#232325] border-[#eab308]/50 text-[#ededed]'
                  : 'bg-[#19191b] border-white/[0.08] text-[#a1a1a6] hover:border-white/[0.18] hover:text-[#ededed]'
              }`}
            >
              <div className="flex items-center gap-3 pr-2 min-w-0">
                <Gauge className="w-4 h-4 stroke-[1.5] text-[#85858b] shrink-0" />
                <div className="min-w-0">
                  <div className="font-medium text-[#ededed] truncate">
                    {lang === 'sv'
                      ? 'Höjd effektavgift & kvartspris'
                      : '15-minute peak tariff surge'}
                  </div>
                  <div className="text-[11px] text-[#85858b] truncate">
                    {lang === 'sv'
                      ? '-14% hushållslast direkt, tär på tålamodet'
                      : '-14% household load, erodes public approval'}
                  </div>
                </div>
              </div>
              <span
                className={`font-mono text-[11px] font-medium shrink-0 ${
                  state.kvartsprisShockActive ? 'text-[#eab308]' : 'text-[#85858b]'
                }`}
              >
                {state.kvartsprisShockActive
                  ? lang === 'sv'
                    ? 'Påslag'
                    : 'Surge'
                  : lang === 'sv'
                    ? 'Normal'
                    : 'Base'}
              </span>
            </button>

            <button
              type="button"
              disabled={state.bottleneckMdr < 10 || state.elstodCooldownTicks > 0}
              onClick={onPayElstod}
              className="w-full flex items-center justify-between p-3 rounded-[10px] border bg-[#19191b] border-white/[0.08] hover:border-white/[0.2] active:scale-[0.99] disabled:opacity-40 text-left text-xs transition-[transform,border-color] duration-150 ease-desk cursor-pointer"
            >
              <div className="flex items-center gap-3 pr-2 min-w-0">
                <Banknote className="w-4 h-4 stroke-[1.5] text-[#85858b] shrink-0" />
                <div className="min-w-0">
                  <div className="font-medium text-[#ededed] truncate">
                    {lang === 'sv'
                      ? 'Hemligstämplat elstöd (+16% folket)'
                      : 'Classified Elstöd payout (+16% public)'}
                  </div>
                  <div className="text-[11px] text-[#85858b] truncate">
                    {state.elstodCooldownTicks > 0
                      ? lang === 'sv'
                        ? `Försäkringskassan handlägger (${state.elstodCooldownTicks}t)`
                        : `Försäkringskassan processing (${state.elstodCooldownTicks}t)`
                      : lang === 'sv'
                        ? 'Sekretessbelagt i 20 år'
                        : 'Classified for 20 years'}
                  </div>
                </div>
              </div>
              <span className="font-mono text-[11px] font-medium text-[#eab308] shrink-0">
                {state.elstodCooldownTicks > 0 ? `${state.elstodCooldownTicks}t` : '-10 Mdr'}
              </span>
            </button>

            {/* Political Spin Desk */}
            <div className="pt-2 border-t border-white/[0.08] flex items-center justify-between px-1">
              <span className="text-xs font-medium text-[#a1a1a6]">
                {lang === 'sv' ? 'Ministerns pressrum' : 'Political spin desk'}
              </span>
              {state.spinCooldownTicks > 0 && (
                <span className="font-mono text-[11px] text-[#85858b]">
                  {state.spinCooldownTicks}t
                </span>
              )}
            </div>

            <button
              type="button"
              disabled={state.spinCooldownTicks > 0 || state.woolSavingsTicks > 0}
              onClick={onWoolCampaign}
              className="w-full flex items-center justify-between p-3 rounded-[10px] border bg-[#19191b] border-white/[0.08] hover:border-white/[0.2] active:scale-[0.99] disabled:opacity-40 text-left text-xs transition-[transform,border-color] duration-150 ease-desk cursor-pointer"
            >
              <div className="flex items-center gap-3 pr-2 min-w-0">
                <Shirt className="w-4 h-4 stroke-[1.5] text-[#85858b] shrink-0" />
                <div className="min-w-0">
                  <div className="font-medium text-[#ededed] truncate">
                    {lang === 'sv'
                      ? 'Ullunderställ & dammsugarkampanj'
                      : 'Wool long-johns & snowy vacuum op'}
                  </div>
                  <div className="text-[11px] text-[#85858b] truncate">
                    {lang === 'sv'
                      ? '-7% hushållslast i 12t, viss memerisk'
                      : '-7% load for 12t, 45% meme-backfire risk'}
                  </div>
                </div>
              </div>
              <span className="font-mono text-[11px] font-medium text-[#ededed] shrink-0">-7%</span>
            </button>

            <button
              type="button"
              disabled={state.spinCooldownTicks > 0}
              onClick={onPoliticalBlame}
              className="w-full flex items-center justify-between p-3 rounded-[10px] border bg-[#19191b] border-white/[0.08] hover:border-white/[0.2] active:scale-[0.99] disabled:opacity-40 text-left text-xs transition-[transform,border-color] duration-150 ease-desk cursor-pointer"
            >
              <div className="flex items-center gap-3 pr-2 min-w-0">
                <Megaphone className="w-4 h-4 stroke-[1.5] text-[#85858b] shrink-0" />
                <div className="min-w-0">
                  <div className="font-medium text-[#ededed] truncate">
                    {lang === 'sv'
                      ? 'Skyll på Putinpriser & förra regeringen'
                      : 'Prime-time blame roulette (falukorv debate)'}
                  </div>
                  <div className="text-[11px] text-[#85858b] truncate">
                    {lang === 'sv'
                      ? '0 MW ny el, +5% tålamod hos folket'
                      : '0 MW added capacity, +5% public approval'}
                  </div>
                </div>
              </div>
              <span className="font-mono text-[11px] font-medium text-[#4ade80] shrink-0">+5%</span>
            </button>

            <button
              type="button"
              disabled={state.spinCooldownTicks > 0 || state.bottleneckMdr < 1.5}
              onClick={onCoffeeMoneyElstod}
              className="w-full flex items-center justify-between p-3 rounded-[10px] border bg-[#19191b] border-white/[0.08] hover:border-white/[0.2] active:scale-[0.99] disabled:opacity-40 text-left text-xs transition-[transform,border-color] duration-150 ease-desk cursor-pointer"
            >
              <div className="flex items-center gap-3 pr-2 min-w-0">
                <Coffee className="w-4 h-4 stroke-[1.5] text-[#85858b] shrink-0" />
                <div className="min-w-0">
                  <div className="font-medium text-[#ededed] truncate">
                    {lang === 'sv'
                      ? '14,50 kr elstöd ("inte kaffepengar")'
                      : '14.50 SEK micro-Elstöd ("hardly coffee money")'}
                  </div>
                  <div className="text-[11px] text-[#85858b] truncate">
                    {lang === 'sv' ? '-1,5 Mdr kr för +4% tålamod' : '-1.5 Mdr SEK for +4% approval'}
                  </div>
                </div>
              </div>
              <span className="font-mono text-[11px] font-medium text-[#eab308] shrink-0">
                -1.5 Mdr
              </span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
};
