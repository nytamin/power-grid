import React from 'react';
import { AlertTriangle, ArrowDownRight, ArrowUpRight, Check } from 'lucide-react';
import {
  CashflowBreakdown,
  FrequencyCulprit,
  Language,
  ReserveState,
  ZoneId,
  ZoneState,
} from '../types';

interface FrequencyGaugeProps {
  frequencyHz: number;
  dangerTicks: number;
  totalGenMW: number;
  totalDemandMW: number;
  totalCurtailedMW: number;
  netCrossBorderMW: number;
  reserves: ReserveState;
  netSystemImbalanceMW: number;
  inertiaScore: number;
  culprit: FrequencyCulprit;
  zones: Record<ZoneId, ZoneState>;
  bottleneckMdr: number;
  cashflow: CashflowBreakdown;
  publicApproval: number;
  tsoGoodwill: number;
  euFury: number;
  hydroReservoirPct: number;
  selectedZone: ZoneId;
  onSelectZone: (z: ZoneId) => void;
  lang: Language;
}

const ZONE_KEYS: Record<ZoneId, string> = {
  SE1: 'Q',
  SE2: 'W',
  SE3: 'E',
  SE4: 'R',
};

export const FrequencyGauge: React.FC<FrequencyGaugeProps> = ({
  frequencyHz,
  dangerTicks,
  totalGenMW,
  totalDemandMW,
  totalCurtailedMW,
  netCrossBorderMW,
  reserves,
  netSystemImbalanceMW,
  inertiaScore,
  culprit,
  zones,
  bottleneckMdr,
  cashflow,
  publicApproval,
  tsoGoodwill,
  euFury,
  hydroReservoirPct,
  selectedZone,
  onSelectZone,
  lang,
}) => {
  const deltaHz = frequencyHz - 50.0;
  const dev = Math.abs(deltaHz);
  const isCritical = frequencyHz < 49.5 || frequencyHz > 50.5;
  const isWarn = !isCritical && dev > 0.1;

  const freqTextColor = isCritical
    ? 'text-[#f87171]'
    : isWarn
      ? 'text-[#eab308]'
      : 'text-[#ededed]';

  const statusDotColor = isCritical
    ? 'bg-[#f87171]'
    : isWarn
      ? 'bg-[#eab308]'
      : 'bg-[#4ade80]';

  // Map 49.0..51.0 Hz -> 0..176px (track width = 176px / w-44) for GPU-only translateX
  const clamped = Math.max(49.0, Math.min(51.0, frequencyHz));
  const needleRatio = (clamped - 49.0) / 2.0; // 0..1
  const trackWidthPx = 176;
  const needleOffsetPx = Math.round(needleRatio * trackWidthPx);

  const sumHydro =
    zones.SE1.genHydroMW + zones.SE2.genHydroMW + zones.SE3.genHydroMW + zones.SE4.genHydroMW;
  const sumWind =
    zones.SE1.genWindMW + zones.SE2.genWindMW + zones.SE3.genWindMW + zones.SE4.genWindMW;
  const sumNuclear = zones.SE3.genNuclearMW + zones.SE4.genNuclearMW;
  const sumThermal = zones.SE4.genThermalMW;
  const sumSolar =
    zones.SE1.genSolarMW + zones.SE2.genSolarMW + zones.SE3.genSolarMW + zones.SE4.genSolarMW;

  const signedDeltaHz = `${deltaHz >= 0 ? '+' : ''}${deltaHz.toFixed(2)} Hz`;

  return (
    <section className="desk-panel p-3 flex flex-col gap-2 shrink-0">
      {/* ROW 1: Asymmetric Instrument Deck — (1) 50.00 Hz Synchroscope Moment, (2) Balance Ledger, (3) Shift Meters */}
      <div className="flex flex-wrap xl:flex-nowrap items-stretch gap-3">
        {/* A. MOMENT #2: 50.00 Hz Synchronous Frequency Instrument */}
        <div
          className={`desk-well px-4 py-2 flex items-center justify-between gap-4 shrink-0 ${
            isCritical
              ? 'border-[#f87171]/50'
              : isWarn
                ? 'border-[#eab308]/40'
                : 'border-white/[0.08]'
          }`}
        >
          <div>
            <div className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${statusDotColor}`} />
              <span className="text-[11px] font-medium text-[#a1a1a6]">
                {lang === 'sv' ? 'Systemfrekvens' : 'Grid frequency'}
              </span>
            </div>
            <div className="mt-0.5 flex items-baseline gap-1.5">
              <span
                className={`font-mono text-2xl font-semibold tracking-tight tabular-nums leading-none ${freqTextColor}`}
              >
                {frequencyHz.toFixed(2).replace('.', lang === 'sv' ? ',' : '.')}
              </span>
              <span className="font-mono text-xs text-[#85858b]">Hz</span>
            </div>
            <div className="mt-1 font-mono text-[11px] text-[#85858b]">
              {signedDeltaHz} {lang === 'sv' ? 'mot 50,00' : 'vs 50.00'} ·{' '}
              {lang === 'sv'
                ? `Svängmassa ${Math.round(inertiaScore * 100)}%`
                : `Inertia ${Math.round(inertiaScore * 100)}%`}
            </div>
          </div>

          {/* Calibrated 49.5 – 50.0 – 50.5 Hz Linear Synchroscope */}
          <div className="hidden sm:flex flex-col justify-between w-44 shrink-0">
            <div className="flex justify-between font-mono text-[11px] text-[#85858b]">
              <span>49.5</span>
              <span className="text-[#ededed] font-medium">50.0</span>
              <span>50.5</span>
            </div>

            <div className="relative h-4 w-44 rounded-[4px] bg-[#141415] border border-white/[0.1] overflow-hidden my-1">
              {/* Relay trip danger outer bands (<49.5 and >50.5) */}
              <div className="absolute inset-y-0 left-0 w-[25%] bg-[#f87171]/18" />
              <div className="absolute inset-y-0 right-0 w-[25%] bg-[#f87171]/18" />
              {/* FCR-D disturbance bands (49.5..49.9 and 50.1..50.5) */}
              <div className="absolute inset-y-0 left-[25%] w-[20%] bg-[#eab308]/12 border-l border-[#f87171]/35" />
              <div className="absolute inset-y-0 left-[55%] w-[20%] bg-[#eab308]/12 border-r border-[#f87171]/35" />
              {/* FCR-N nominal containment band (49.9..50.1) */}
              <div className="absolute inset-y-0 left-[45%] w-[10%] bg-[#4ade80]/20 border-x border-[#4ade80]/45" />
              {/* Exact 50.00 Hz center tick */}
              <div className="absolute inset-y-0 left-1/2 w-px bg-white/30" />

              {/* Precision Needle — animated strictly via GPU translateX */}
              <div
                className="absolute top-0 bottom-0 left-0 w-0.5 bg-[#ededed] transition-transform duration-200 ease-desk will-change-transform"
                style={{ transform: `translateX(${Math.max(1, Math.min(174, needleOffsetPx))}px)` }}
              />
            </div>

            <div className="flex justify-between font-mono text-[11px] text-[#85858b]">
              <span>FCR-D</span>
              <span>±0.10</span>
              <span>FCR-D</span>
            </div>
          </div>
        </div>

        {/* B. Unified National Power Balance Ledger (replaces 5 separate rainbow boxes) */}
        <div className="desk-card px-1 py-2 flex-1 min-w-[340px] grid grid-cols-5 divide-x divide-white/[0.08]">
          <div
            className="px-3 flex flex-col justify-between"
            title={`Hydro ${sumHydro} MW · Wind ${sumWind} MW · Nuclear ${sumNuclear} MW · Solar ${sumSolar} MW · Thermal ${sumThermal} MW`}
          >
            <span className="text-[11px] text-[#85858b] truncate">
              {lang === 'sv' ? 'Produktion' : 'Generation'}
            </span>
            <div className="font-mono text-sm font-medium text-[#ededed] tabular-nums mt-0.5">
              {totalGenMW.toLocaleString()}{' '}
              <span className="text-[11px] font-normal text-[#85858b]">MW</span>
            </div>
            <span className="text-[11px] font-mono text-[#85858b] truncate">
              {lang === 'sv' ? `Vatten ${sumHydro}` : `Hydro ${sumHydro}`}
            </span>
          </div>

          <div className="px-3 flex flex-col justify-between">
            <span className="text-[11px] text-[#85858b] truncate">
              {lang === 'sv' ? 'Förbrukning' : 'Demand'}
            </span>
            <div className="font-mono text-sm font-medium text-[#ededed] tabular-nums mt-0.5">
              {totalDemandMW.toLocaleString()}{' '}
              <span className="text-[11px] font-normal text-[#85858b]">MW</span>
            </div>
            <span
              className={`text-[11px] font-mono truncate ${
                totalCurtailedMW > 0 ? 'text-[#eab308]' : 'text-[#85858b]'
              }`}
            >
              {totalCurtailedMW > 0
                ? lang === 'sv'
                  ? `Ind. -${totalCurtailedMW}`
                  : `Cut -${totalCurtailedMW}`
                : 'SE1–SE4'}
            </span>
          </div>

          <div className="px-3 flex flex-col justify-between">
            <span className="text-[11px] text-[#85858b] truncate">
              {lang === 'sv' ? 'Utlandsutbyte' : 'Cross-border'}
            </span>
            <div className="font-mono text-sm font-medium text-[#ededed] tabular-nums mt-0.5">
              {netCrossBorderMW >= 0 ? `+${netCrossBorderMW}` : netCrossBorderMW}{' '}
              <span className="text-[11px] font-normal text-[#85858b]">MW</span>
            </div>
            <span className="text-[11px] font-mono text-[#85858b] truncate">
              {netCrossBorderMW >= 0
                ? lang === 'sv'
                  ? 'Nettoimport'
                  : 'Net import'
                : lang === 'sv'
                  ? 'Nettoexport'
                  : 'Net export'}
            </span>
          </div>

          <div className="px-3 flex flex-col justify-between">
            <span className="text-[11px] text-[#85858b] truncate">
              {lang === 'sv' ? 'Reserver' : 'Reserves'}
            </span>
            <div className="font-mono text-sm font-medium text-[#ededed] tabular-nums mt-0.5">
              {reserves.totalActiveMW >= 0
                ? `+${reserves.totalActiveMW}`
                : reserves.totalActiveMW}{' '}
              <span className="text-[11px] font-normal text-[#85858b]">MW</span>
            </div>
            <span className="text-[11px] font-mono text-[#85858b] truncate">FCR · FRR</span>
          </div>

          <div className="px-3 flex flex-col justify-between">
            <span className="text-[11px] text-[#85858b] truncate">
              {lang === 'sv' ? 'Nettobalans' : 'Net balance'}
            </span>
            <div
              className={`font-mono text-sm font-medium tabular-nums mt-0.5 ${
                Math.abs(netSystemImbalanceMW) < 160
                  ? 'text-[#4ade80]'
                  : netSystemImbalanceMW < 0
                    ? 'text-[#f87171]'
                    : 'text-[#eab308]'
              }`}
            >
              {netSystemImbalanceMW >= 0
                ? `+${netSystemImbalanceMW}`
                : netSystemImbalanceMW}{' '}
              <span className="text-[11px] font-normal text-[#85858b]">MW</span>
            </div>
            <span className="text-[11px] font-mono text-[#85858b] truncate">
              {Math.abs(netSystemImbalanceMW) < 160
                ? lang === 'sv'
                  ? 'I balans'
                  : 'Balanced'
                : netSystemImbalanceMW < 0
                  ? lang === 'sv'
                    ? 'Underskott'
                    : 'Deficit'
                  : lang === 'sv'
                    ? 'Överskott'
                    : 'Surplus'}
            </span>
          </div>
        </div>

        {/* C. Shift Resource & Political Meters (clean numbers + 2px transform bars, no decorative icons) */}
        <div className="desk-card px-1 py-2 shrink-0 grid grid-cols-5 divide-x divide-white/[0.08] min-w-[360px]">
          {/* Treasury Vault & Live Net Cashflow */}
          <div
            className="px-2 flex flex-col justify-between"
            title={
              lang === 'sv'
                ? `Intäkter +${cashflow.totalRevenueMdr.toFixed(2)} (Nät +${cashflow.tariffRevenueMdr.toFixed(2)}, Flaskhals +${cashflow.bottleneckRevenueMdr.toFixed(2)}) | Kostnader -${cashflow.totalCostMdr.toFixed(2)} (Överprod -${cashflow.overprodCostMdr.toFixed(2)}, Drift -${cashflow.dispatchCostMdr.toFixed(2)}, Reserv -${cashflow.ancillaryCostMdr.toFixed(2)}, Industri -${cashflow.curtailmentCostMdr.toFixed(2)}) · Konkurs vid -15 Mdr`
                : `Revenue +${cashflow.totalRevenueMdr.toFixed(2)} (Tariff +${cashflow.tariffRevenueMdr.toFixed(2)}, Bottleneck +${cashflow.bottleneckRevenueMdr.toFixed(2)}) | Costs -${cashflow.totalCostMdr.toFixed(2)} (Overprod -${cashflow.overprodCostMdr.toFixed(2)}, Dispatch -${cashflow.dispatchCostMdr.toFixed(2)}, Reserves -${cashflow.ancillaryCostMdr.toFixed(2)}, Curtail -${cashflow.curtailmentCostMdr.toFixed(2)}) · Insolvency at -15 Mdr`
            }
          >
            <span className="text-[11px] text-[#85858b] truncate">
              {lang === 'sv' ? 'Kassa' : 'Vault'}
            </span>
            <span
              className={`font-mono text-sm font-medium tabular-nums ${
                bottleneckMdr < 0
                  ? 'text-[#f87171]'
                  : bottleneckMdr < 10
                    ? 'text-[#eab308]'
                    : 'text-[#ededed]'
              }`}
            >
              {bottleneckMdr.toFixed(1)} <span className="text-[11px] text-[#85858b]">Mdr</span>
            </span>
            <span
              className={`font-mono text-[11px] ${
                cashflow.netPerTickMdr < -0.15
                  ? 'text-[#f87171]'
                  : cashflow.netPerTickMdr < 0
                    ? 'text-[#eab308]'
                    : 'text-[#4ade80]'
              }`}
            >
              {cashflow.netPerTickMdr >= 0
                ? `+${cashflow.netPerTickMdr.toFixed(2)}`
                : cashflow.netPerTickMdr.toFixed(2)}
              /t
            </span>
          </div>

          {/* Public Approval */}
          <div
            className="px-2 flex flex-col justify-between"
            title={
              lang === 'sv'
                ? 'Folkets tålamod (0% = avskedad)'
                : 'Public approval (0% = dismissed)'
            }
          >
            <span className="text-[11px] text-[#85858b] truncate">
              {lang === 'sv' ? 'Folket' : 'Public'}
            </span>
            <span
              className={`font-mono text-sm font-medium tabular-nums ${
                publicApproval < 25 ? 'text-[#f87171]' : 'text-[#ededed]'
              }`}
            >
              {publicApproval.toFixed(0)}%
            </span>
            <div className="h-1 w-full rounded-[2px] bg-[#232325] overflow-hidden mt-1">
              <div
                className={`h-full w-full origin-left transition-transform duration-200 ease-desk ${
                  publicApproval < 25 ? 'bg-[#f87171]' : 'bg-[#a1a1a6]'
                }`}
                style={{ transform: `scaleX(${Math.max(0, Math.min(1, publicApproval / 100))})` }}
              />
            </div>
          </div>

          {/* Neighbor TSO Trust */}
          <div
            className="px-2 flex flex-col justify-between"
            title={lang === 'sv' ? 'Förtroende hos grann-TSO:er' : 'Neighboring TSO goodwill'}
          >
            <span className="text-[11px] text-[#85858b] truncate">
              {lang === 'sv' ? 'TSO-stöd' : 'TSO trust'}
            </span>
            <span className="font-mono text-sm font-medium text-[#ededed] tabular-nums">
              {tsoGoodwill.toFixed(0)}%
            </span>
            <div className="h-1 w-full rounded-[2px] bg-[#232325] overflow-hidden mt-1">
              <div
                className="h-full w-full bg-[#a1a1a6] origin-left transition-transform duration-200 ease-desk"
                style={{ transform: `scaleX(${Math.max(0, Math.min(1, tsoGoodwill / 100))})` }}
              />
            </div>
          </div>

          {/* EU / ACER Pressure */}
          <div
            className="px-2 flex flex-col justify-between"
            title={
              lang === 'sv'
                ? 'EU / ACER-tryck (100% = tvångsförvaltning)'
                : 'EU / ACER pressure (100% = EU intervention)'
            }
          >
            <span className="text-[11px] text-[#85858b] truncate">
              {lang === 'sv' ? 'EU-tryck' : 'EU fury'}
            </span>
            <span
              className={`font-mono text-sm font-medium tabular-nums ${
                euFury > 75 ? 'text-[#f87171]' : 'text-[#ededed]'
              }`}
            >
              {euFury.toFixed(0)}%
            </span>
            <div className="h-1 w-full rounded-[2px] bg-[#232325] overflow-hidden mt-1">
              <div
                className={`h-full w-full origin-left transition-transform duration-200 ease-desk ${
                  euFury > 75 ? 'bg-[#f87171]' : 'bg-[#a1a1a6]'
                }`}
                style={{ transform: `scaleX(${Math.max(0, Math.min(1, euFury / 100))})` }}
              />
            </div>
          </div>

          {/* Hydro Reservoirs */}
          <div
            className="px-2 flex flex-col justify-between"
            title={lang === 'sv' ? 'Svenska vattenmagasin' : 'National hydro reservoirs'}
          >
            <span className="text-[11px] text-[#85858b] truncate">
              {lang === 'sv' ? 'Magasin' : 'Hydro'}
            </span>
            <span
              className={`font-mono text-sm font-medium tabular-nums ${
                hydroReservoirPct < 22 ? 'text-[#eab308]' : 'text-[#ededed]'
              }`}
            >
              {hydroReservoirPct.toFixed(0)}%
            </span>
            <div className="h-1 w-full rounded-[2px] bg-[#232325] overflow-hidden mt-1">
              <div
                className={`h-full w-full origin-left transition-transform duration-200 ease-desk ${
                  hydroReservoirPct < 22 ? 'bg-[#eab308]' : 'bg-[#a1a1a6]'
                }`}
                style={{
                  transform: `scaleX(${Math.max(0, Math.min(1, hydroReservoirPct / 100))})`,
                }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* ROW 2: Zonal Frequency Diagnostic Strip + Interactive SE1..SE4 Selector Buttons */}
      <div
        className={`rounded-[8px] border px-3 py-1 flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 text-xs ${
          dangerTicks > 0
            ? 'bg-[#f87171]/12 border-[#f87171]/45 text-[#ededed]'
            : !culprit.active
              ? 'bg-[#19191b] border-white/[0.06] text-[#a1a1a6]'
              : 'bg-[#19191b] border-white/[0.12] text-[#ededed]'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0 truncate">
          {dangerTicks > 0 ? (
            <AlertTriangle className="w-4 h-4 stroke-[1.5] text-[#f87171] shrink-0" />
          ) : !culprit.active ? (
            <Check className="w-4 h-4 stroke-[1.5] text-[#4ade80] shrink-0" />
          ) : culprit.direction === 'down' ? (
            <ArrowDownRight className="w-4 h-4 stroke-[1.5] text-[#f87171] shrink-0" />
          ) : (
            <ArrowUpRight className="w-4 h-4 stroke-[1.5] text-[#38bdf8] shrink-0" />
          )}
          <span className="truncate">
            {dangerTicks > 0 && (
              <span className="font-mono font-medium text-[#f87171] mr-2">
                {lang === 'sv'
                  ? `Reläskydd löser ut om ${8 - dangerTicks} tick ·`
                  : `Relay trip in ${8 - dangerTicks} ticks ·`}
              </span>
            )}
            {culprit.explanation[lang]}
          </span>
        </div>

        {/* Interactive SE1..SE4 Balance Buttons with Desk Keycaps */}
        <div className="flex items-center gap-1 font-mono text-[11px] shrink-0">
          {(['SE1', 'SE2', 'SE3', 'SE4'] as ZoneId[]).map((zId) => {
            const d = culprit.zoneDeltasMW[zId];
            const isCulprit = culprit.active && culprit.culpritZone === zId;
            const isSelected = selectedZone === zId;
            return (
              <button
                key={zId}
                type="button"
                onClick={() => onSelectZone(zId)}
                title={`${zId} (${ZONE_KEYS[zId]})`}
                className={`h-6 px-2 rounded-[6px] border flex items-center gap-1.5 transition-colors duration-150 ease-desk cursor-pointer ${
                  isCulprit
                    ? culprit.direction === 'down'
                      ? 'bg-[#f87171]/18 border-[#f87171]/55 text-[#ededed] font-medium'
                      : 'bg-[#38bdf8]/18 border-[#38bdf8]/55 text-[#ededed] font-medium'
                    : isSelected
                      ? 'bg-[#232325] border-[#eab308]/60 text-[#ededed]'
                      : 'bg-[#141415] border-white/[0.08] text-[#a1a1a6] hover:text-[#ededed] hover:border-white/[0.18]'
                }`}
              >
                <span>{zId}</span>
                <span
                  className={
                    isCulprit
                      ? culprit.direction === 'down'
                        ? 'text-[#f87171]'
                        : 'text-[#38bdf8]'
                      : 'text-[#85858b]'
                  }
                >
                  {d >= 0 ? `+${d}` : d}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
