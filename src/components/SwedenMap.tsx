import React, { useState } from 'react';
import {
  AlertCircle,
  CalendarClock,
  ChevronDown,
  Flame,
  PowerOff,
  Thermometer,
  Tv,
  Wind,
} from 'lucide-react';
import { NATIONAL_EVENTS, WEATHER_PROFILES } from '../data/gameData';
import {
  CorridorId,
  CorridorState,
  FrequencyCulprit,
  Language,
  NationalEventId,
  NeighborTSOId,
  NeighborTSOState,
  ReactorId,
  ReactorState,
  WeatherId,
  ZoneId,
  ZoneState,
} from '../types';

interface SwedenMapProps {
  zones: Record<ZoneId, ZoneState>;
  corridors: Record<CorridorId, CorridorState>;
  neighbors: Record<NeighborTSOId, NeighborTSOState>;
  mfrrByZone: Record<ZoneId, number>;
  culprit: FrequencyCulprit;
  reactors: Record<ReactorId, ReactorState>;
  weatherId: WeatherId;
  activeEvent: { id: NationalEventId; ticksLeft: number } | null;
  upcomingEvent: { id: NationalEventId; startsInTicks: number } | null;
  arneWeiseAiBuilt: boolean;
  onTriggerCustomEvent: (id: NationalEventId) => void;
  karlshamnActive: boolean;
  selectedZone: ZoneId;
  onSelectZone: (z: ZoneId) => void;
  onToggleBrownout: (z: ZoneId) => void;
  lang: Language;
}

const QUICK_SIM_EVENTS: Array<{ id: NationalEventId; label: { en: string; sv: string } }> = [
  { id: 'christmas_ham_surge', label: { en: '🍖 Post-Kalle Julbord (+2,550 MW)', sv: '🍖 Julbordet kl 16:00 (+2 550 MW)' } },
  { id: 'soccer_halftime_kettle', label: { en: '⚽ SE–DK Halftime (+2,050 MW)', sv: '⚽ SE–DK Halvtid (+2 050 MW)' } },
  { id: 'melodifestivalen_final', label: { en: '🎤 Melodifestivalen Final', sv: '🎤 Melodifestivalens Final' } },
  { id: 'sportlov_ev_migration', label: { en: '🎿 Sportlov EV Migration (SE2)', sv: '🎿 Sportlovet (Åre/Sälen SE2)' } },
  { id: 'freezing_rain_icing', label: { en: '🧊 Freezing Rain & Blade Icing', sv: '🧊 Underkylt Regn & Nedisning' } },
  { id: 'boxing_day_hurricane', label: { en: '🌪️ Boxing Day Hurricane', sv: '🌪️ Annandagsstormen' } },
  { id: 'spring_solar_shock', label: { en: '☀️ Rooftop Solar Dump (+2,100 MW)', sv: '☀️ Vårvinter-Solchock (+2 100 MW)' } },
];

function getZoneFill(priceOre: number, brownout: boolean): { fill: string; stroke: string; badgeBg: string } {
  if (brownout) {
    return {
      fill: '#1e1b2e',
      stroke: '#f43f5e',
      badgeBg: 'bg-rose-950/90 border-rose-500 text-rose-200',
    };
  }
  if (priceOre <= 0) {
    return {
      fill: 'rgba(6, 182, 212, 0.28)',
      stroke: '#22d3ee',
      badgeBg: 'bg-cyan-950/90 border-cyan-400 text-cyan-200',
    };
  }
  if (priceOre < 85) {
    return {
      fill: 'rgba(16, 185, 129, 0.22)',
      stroke: '#34d399',
      badgeBg: 'bg-emerald-950/90 border-emerald-500/70 text-emerald-200',
    };
  }
  if (priceOre < 260) {
    return {
      fill: 'rgba(245, 158, 11, 0.25)',
      stroke: '#fbbf24',
      badgeBg: 'bg-amber-950/90 border-amber-400 text-amber-200',
    };
  }
  return {
    fill: 'rgba(225, 29, 72, 0.30)',
    stroke: '#fb7185',
    badgeBg: 'bg-rose-950/95 border-rose-400 text-rose-100',
  };
}

function fmtFlow(mw: number): string {
  return mw >= 0 ? `+${mw}` : `${mw}`;
}

export const SwedenMap: React.FC<SwedenMapProps> = ({
  zones,
  corridors,
  neighbors,
  mfrrByZone,
  culprit,
  reactors,
  weatherId,
  activeEvent,
  upcomingEvent,
  arneWeiseAiBuilt,
  onTriggerCustomEvent,
  karlshamnActive,
  selectedZone,
  onSelectZone,
  onToggleBrownout,
  lang,
}) => {
  const [drillMenuOpen, setDrillMenuOpen] = useState(false);

  const weather = WEATHER_PROFILES[weatherId];
  const currentEv = activeEvent ? NATIONAL_EVENTS[activeEvent.id] : null;
  const nextEv = upcomingEvent ? NATIONAL_EVENTS[upcomingEvent.id] : null;
  const zList: ZoneId[] = ['SE1', 'SE2', 'SE3', 'SE4'];

  const southernHvdcNet =
    neighbors.DE_50HERTZ.netFlowMW + neighbors.PL_PSE.netFlowMW + neighbors.LT_LITGRID.netFlowMW;

  const culpritMapBadge = lang === 'sv' ? '⚠ ΔHz ORSAK' : '⚠ ΔHz CAUSE';

  return (
    <div className="scada-panel rounded-xl p-2.5 flex flex-col h-full min-h-0 gap-2">
      {/* Compact Integrated Top Bar: Weather + Active/Upcoming National Event + Drill Popover */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-800 shrink-0 relative">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="inline-block w-2 h-2 rounded-full bg-sky-400 animate-ping shrink-0" />
            <span className="text-[11px] font-bold uppercase tracking-wider text-sky-300 truncate">
              {weather.name[lang]}
            </span>
            <span className="text-[10.5px] font-mono px-1.5 py-0.2 rounded bg-slate-900 border border-slate-700 text-amber-300 shrink-0">
              DE/EU: {weather.euPriceOre} öre
            </span>
          </div>

          {/* Active or Upcoming National Event / TV-Schedule Line */}
          {currentEv ? (
            <div className="text-[11px] text-amber-200 font-semibold truncate mt-0.5 flex items-center gap-1.5">
              <Tv className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span className="truncate">
                {currentEv.emoji} {currentEv.title[lang]} ({activeEvent?.ticksLeft}t)
              </span>
              {arneWeiseAiBuilt && (
                <span className="text-[9.5px] font-mono px-1 rounded bg-emerald-950 text-emerald-300 shrink-0">
                  AI -40%
                </span>
              )}
            </div>
          ) : nextEv && upcomingEvent ? (
            <div className="text-[10.5px] text-slate-400 truncate mt-0.5 flex items-center gap-1">
              <CalendarClock className="w-3 h-3 text-sky-400 shrink-0" />
              <span className="truncate">
                {lang === 'sv' ? `Nästa (${upcomingEvent.startsInTicks}t):` : `Next (${upcomingEvent.startsInTicks}t):`}{' '}
                <strong className="text-slate-200">
                  {nextEv.emoji} {nextEv.title[lang]}
                </strong>
              </span>
            </div>
          ) : null}
        </div>

        {/* Compact Drill Event Dropdown Button */}
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => setDrillMenuOpen((o) => !o)}
            className="px-2 py-1 rounded-lg bg-slate-900 border border-slate-700 hover:border-amber-400 text-[10.5px] font-semibold text-amber-200 flex items-center gap-1 cursor-pointer"
          >
            <span>{lang === 'sv' ? '⚡ Testa Event' : '⚡ Drill Event'}</span>
            <ChevronDown className="w-3 h-3" />
          </button>

          {drillMenuOpen && (
            <div className="absolute right-0 mt-1 w-64 rounded-xl bg-slate-950 border border-slate-700 shadow-2xl p-1.5 z-40 space-y-1">
              {QUICK_SIM_EVENTS.map((ev) => (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => {
                    onTriggerCustomEvent(ev.id);
                    setDrillMenuOpen(false);
                  }}
                  className="w-full text-left px-2.5 py-1.5 rounded-lg text-[11px] text-slate-200 hover:bg-amber-500/20 hover:text-amber-200 transition cursor-pointer"
                >
                  {ev.label[lang]}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Main Split: Full-Height Responsive SVG Map on Left, Compact Zone Cards & Corridors on Right */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 flex-1 min-h-0">
        {/* SVG Map Box: Scales dynamically to fit 16:9 height with ZERO empty vertical void! */}
        <div className="md:col-span-6 h-full min-h-0 flex justify-center items-center bg-slate-950/75 rounded-xl border border-slate-800/80 p-2 overflow-hidden">
          <svg
            viewBox="0 0 320 555"
            className="h-full max-h-full w-auto max-w-full select-none drop-shadow-[0_0_16px_rgba(14,165,233,0.12)]"
          >
            <line x1="10" y1="130" x2="310" y2="130" stroke="#1e293b" strokeDasharray="3 3" />
            <line x1="10" y1="260" x2="310" y2="260" stroke="#1e293b" strokeDasharray="3 3" />
            <line x1="10" y1="390" x2="310" y2="390" stroke="#1e293b" strokeDasharray="3 3" />

            {/* NO Statnett */}
            <g>
              <line x1="60" y1="195" x2="104" y2="205" stroke="#38bdf8" strokeWidth="2.5" strokeDasharray="4 4" />
              <rect x="6" y="172" width="66" height="38" rx="5" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.2" />
              <text x="39" y="187" textAnchor="middle" className="fill-slate-200 font-mono text-[8.5px] font-bold">
                NO Statnett
              </text>
              <text
                x="39"
                y="201"
                textAnchor="middle"
                className={`font-mono text-[8.5px] font-bold ${
                  neighbors.NO_STATNETT.netFlowMW >= 0 ? 'fill-emerald-300' : 'fill-amber-300'
                }`}
              >
                {fmtFlow(neighbors.NO_STATNETT.netFlowMW)} MW
              </text>
            </g>

            {/* FI Fingrid */}
            <g>
              <line x1="218" y1="105" x2="255" y2="135" stroke="#38bdf8" strokeWidth="2" strokeDasharray="4 4" />
              <line x1="216" y1="305" x2="262" y2="275" stroke="#f59e0b" strokeWidth="2.5" strokeDasharray="4 4" />
              <rect x="242" y="218" width="72" height="42" rx="5" fill="#0f172a" stroke="#60a5fa" strokeWidth="1.2" />
              <text x="278" y="233" textAnchor="middle" className="fill-slate-200 font-mono text-[8.5px] font-bold">
                FI Fingrid
              </text>
              <text
                x="278"
                y="247"
                textAnchor="middle"
                className={`font-mono text-[8.5px] font-bold ${
                  neighbors.FI_FINGRID.netFlowMW >= 0 ? 'fill-emerald-300' : 'fill-amber-300'
                }`}
              >
                {fmtFlow(neighbors.FI_FINGRID.netFlowMW)} MW
              </text>
            </g>

            {/* DK Energinet */}
            <g>
              <line x1="58" y1="422" x2="94" y2="430" stroke="#38bdf8" strokeWidth="2.5" strokeDasharray="4 4" />
              <rect x="6" y="402" width="68" height="38" rx="5" fill="#0f172a" stroke="#38bdf8" strokeWidth="1.2" />
              <text x="40" y="417" textAnchor="middle" className="fill-slate-200 font-mono text-[8.5px] font-bold">
                DK Energinet
              </text>
              <text
                x="40"
                y="431"
                textAnchor="middle"
                className={`font-mono text-[8.5px] font-bold ${
                  neighbors.DK_ENERGINET.netFlowMW >= 0 ? 'fill-emerald-300' : 'fill-amber-300'
                }`}
              >
                {fmtFlow(neighbors.DK_ENERGINET.netFlowMW)} MW
              </text>
            </g>

            {/* SE1 */}
            {(() => {
              const st = getZoneFill(zones.SE1.spotPriceOre, zones.SE1.brownout);
              const isSel = selectedZone === 'SE1';
              const isCulprit = culprit.active && culprit.culpritZone === 'SE1';
              return (
                <g onClick={() => onSelectZone('SE1')} className="cursor-pointer">
                  <path
                    d="M164,18 L211,28 L240,78 L221,142 L132,154 L114,104 L134,46 Z"
                    fill={st.fill}
                    stroke={isCulprit ? '#f43f5e' : isSel ? '#ffffff' : st.stroke}
                    strokeWidth={isCulprit ? 3.5 : isSel ? 3 : 1.8}
                  />
                  <text x="174" y="82" textAnchor="middle" className="fill-white font-mono text-xs font-bold">
                    SE1
                  </text>
                  <text x="174" y="99" textAnchor="middle" className="fill-sky-200 font-mono text-[11px] font-bold">
                    {zones.SE1.spotPriceOre} öre
                  </text>
                  {isCulprit && (
                    <text x="174" y="116" textAnchor="middle" className="fill-rose-300 font-mono text-[8.5px] font-extrabold">
                      {culpritMapBadge}
                    </text>
                  )}
                </g>
              );
            })()}

            {/* SE2 */}
            {(() => {
              const st = getZoneFill(zones.SE2.spotPriceOre, zones.SE2.brownout);
              const isSel = selectedZone === 'SE2';
              const isCulprit = culprit.active && culprit.culpritZone === 'SE2';
              return (
                <g onClick={() => onSelectZone('SE2')} className="cursor-pointer">
                  <path
                    d="M132,154 L221,142 L214,256 L108,268 L100,198 Z"
                    fill={st.fill}
                    stroke={isCulprit ? '#f43f5e' : isSel ? '#ffffff' : st.stroke}
                    strokeWidth={isCulprit ? 3.5 : isSel ? 3 : 1.8}
                  />
                  <text x="161" y="198" textAnchor="middle" className="fill-white font-mono text-xs font-bold">
                    SE2
                  </text>
                  <text x="161" y="215" textAnchor="middle" className="fill-sky-200 font-mono text-[11px] font-bold">
                    {zones.SE2.spotPriceOre} öre
                  </text>
                  {isCulprit && (
                    <text x="161" y="231" textAnchor="middle" className="fill-rose-300 font-mono text-[8.5px] font-extrabold">
                      {culpritMapBadge}
                    </text>
                  )}
                </g>
              );
            })()}

            {/* SE3 */}
            {(() => {
              const st = getZoneFill(zones.SE3.spotPriceOre, zones.SE3.brownout);
              const isSel = selectedZone === 'SE3';
              const isCulprit = culprit.active && culprit.culpritZone === 'SE3';
              return (
                <g onClick={() => onSelectZone('SE3')} className="cursor-pointer">
                  <path
                    d="M108,268 L214,256 L224,332 L198,395 L90,388 L80,328 Z"
                    fill={st.fill}
                    stroke={isCulprit ? '#f43f5e' : isSel ? '#ffffff' : st.stroke}
                    strokeWidth={isCulprit ? 3.5 : isSel ? 3 : 1.8}
                  />
                  <text x="152" y="316" textAnchor="middle" className="fill-white font-mono text-xs font-bold">
                    SE3
                  </text>
                  <text x="152" y="333" textAnchor="middle" className="fill-amber-200 font-mono text-[11px] font-bold">
                    {zones.SE3.spotPriceOre} öre
                  </text>
                  {isCulprit && (
                    <text x="152" y="349" textAnchor="middle" className="fill-rose-300 font-mono text-[8.5px] font-extrabold">
                      {culpritMapBadge}
                    </text>
                  )}

                  <circle
                    cx="208"
                    cy="292"
                    r="5"
                    fill={reactors.forsmark.online ? '#38bdf8' : '#f43f5e'}
                    stroke="#0f172a"
                    strokeWidth="1.5"
                  />
                  <circle
                    cx="94"
                    cy="374"
                    r="5"
                    fill={reactors.ringhals.online ? '#38bdf8' : '#f43f5e'}
                    stroke="#0f172a"
                    strokeWidth="1.5"
                  />
                  <circle
                    cx="192"
                    cy="380"
                    r="5"
                    fill={reactors.oskarshamn3.online ? '#38bdf8' : '#f43f5e'}
                    stroke="#0f172a"
                    strokeWidth="1.5"
                  />
                </g>
              );
            })()}

            {/* SE4 */}
            {(() => {
              const st = getZoneFill(zones.SE4.spotPriceOre, zones.SE4.brownout);
              const isSel = selectedZone === 'SE4';
              const isCulprit = culprit.active && culprit.culpritZone === 'SE4';
              return (
                <g onClick={() => onSelectZone('SE4')} className="cursor-pointer">
                  <path
                    d="M90,388 L198,395 L184,452 L128,472 L100,456 Z"
                    fill={st.fill}
                    stroke={isCulprit ? '#f43f5e' : isSel ? '#ffffff' : st.stroke}
                    strokeWidth={isCulprit ? 3.5 : isSel ? 3 : 1.8}
                  />
                  <text x="144" y="424" textAnchor="middle" className="fill-white font-mono text-xs font-bold">
                    SE4
                  </text>
                  <text x="144" y="440" textAnchor="middle" className="fill-rose-200 font-mono text-[11px] font-bold">
                    {zones.SE4.spotPriceOre} öre
                  </text>
                  {isCulprit && (
                    <text x="144" y="454" textAnchor="middle" className="fill-rose-300 font-mono text-[8.5px] font-extrabold">
                      {culpritMapBadge}
                    </text>
                  )}

                  {karlshamnActive && (
                    <g transform="translate(174, 444)">
                      <circle cx="0" cy="0" r="7" fill="#f97316" className="animate-ping opacity-60" />
                      <circle cx="0" cy="0" r="5" fill="#ea580c" stroke="#fed7aa" strokeWidth="1.2" />
                    </g>
                  )}
                </g>
              );
            })()}

            {/* Southern HVDC Links */}
            <g>
              <rect x="40" y="505" width="224" height="38" rx="6" fill="#0f172a" stroke="#64748b" strokeDasharray="4 2" />
              <text x="152" y="520" textAnchor="middle" className="fill-slate-200 font-mono text-[8.5px] font-bold">
                DE 50Hertz · PL PSE · LT Litgrid (HVDC)
              </text>
              <text
                x="152"
                y="534"
                textAnchor="middle"
                className={`font-mono text-[8.5px] font-bold ${
                  southernHvdcNet >= 0 ? 'fill-emerald-300' : 'fill-amber-300'
                }`}
              >
                {fmtFlow(southernHvdcNet)} MW ({weather.euPriceOre} öre/kWh)
              </text>
            </g>

            {/* Animated Trunk Corridors */}
            <line
              x1="170"
              y1="132"
              x2="166"
              y2="170"
              stroke={corridors.SNITT1.congested ? '#fb7185' : '#38bdf8'}
              strokeWidth="4"
              strokeDasharray="6 8"
              className={corridors.SNITT1.congested ? 'animate-flow-fast' : 'animate-flow'}
            />
            <line
              x1="158"
              y1="242"
              x2="154"
              y2="288"
              stroke={corridors.SNITT2.congested ? '#fb7185' : '#38bdf8'}
              strokeWidth="5"
              strokeDasharray="6 8"
              className={corridors.SNITT2.congested ? 'animate-flow-fast' : 'animate-flow'}
            />
            <line
              x1="148"
              y1="368"
              x2="145"
              y2="406"
              stroke={
                corridors.SNITT4.nonIntuitiveGlitch
                  ? '#e879f9'
                  : corridors.SNITT4.congested
                    ? '#fb7185'
                    : '#38bdf8'
              }
              strokeWidth="4.5"
              strokeDasharray="6 8"
              className={
                corridors.SNITT4.nonIntuitiveGlitch
                  ? 'animate-flow-reverse'
                  : corridors.SNITT4.congested
                    ? 'animate-flow-fast'
                    : 'animate-flow'
              }
            />
            <line
              x1="144"
              y1="466"
              x2="144"
              y2="505"
              stroke={southernHvdcNet >= 0 ? '#34d399' : '#f59e0b'}
              strokeWidth="4"
              strokeDasharray="5 7"
              className={southernHvdcNet >= 0 ? 'animate-flow-reverse' : 'animate-flow-fast'}
            />
          </svg>
        </div>

        {/* Right Half: 4 Compact Zonal Cards + Non-Wrapping Trunk Bottleneck Bars */}
        <div className="md:col-span-6 h-full min-h-0 flex flex-col justify-between gap-1.5 overflow-y-auto pr-0.5">
          <div className="space-y-1.5">
            {zList.map((zId) => {
              const z = zones[zId];
              const localGen =
                z.genHydroMW + z.genWindMW + z.genNuclearMW + z.genThermalMW + z.genSolarMW;
              const st = getZoneFill(z.spotPriceOre, z.brownout);
              const isSelected = selectedZone === zId;
              const isCulprit = culprit.active && culprit.culpritZone === zId;
              const zMfrr = mfrrByZone[zId];

              return (
                <div
                  key={zId}
                  onClick={() => onSelectZone(zId)}
                  className={`rounded-lg border px-2.5 py-1.5 transition cursor-pointer ${
                    isCulprit
                      ? 'bg-rose-950/35 border-rose-400 shadow-[0_0_12px_rgba(244,63,94,0.2)]'
                      : isSelected
                        ? 'bg-slate-900/95 border-sky-400/80'
                        : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="font-mono font-bold text-xs text-white shrink-0">
                        {z.name[lang]}
                      </span>
                      {isCulprit && (
                        <span className="px-1 py-0.2 rounded bg-rose-500 text-slate-950 font-mono text-[9px] font-extrabold flex items-center gap-0.5 animate-pulse shrink-0">
                          <AlertCircle className="w-2.5 h-2.5" />
                          ΔHz
                        </span>
                      )}
                      <span className="text-[10px] text-slate-400 flex items-center gap-0.5 shrink-0">
                        <Thermometer className="w-3 h-3 text-sky-400" />
                        {weather.tempC[zId]}°
                      </span>
                      <span className="text-[10px] text-slate-400 flex items-center gap-0.5 shrink-0">
                        <Wind className="w-3 h-3 text-teal-400" />
                        {Math.round(weather.windFactor[zId] * 100)}%
                      </span>
                    </div>

                    <div className={`px-1.5 py-0.5 rounded border font-mono text-[11px] font-bold shrink-0 ${st.badgeBg}`}>
                      {z.spotPriceOre} öre
                    </div>
                  </div>

                  <div className="mt-1 flex items-center justify-between gap-1 text-[10px] font-mono">
                    <div className="flex flex-wrap items-center gap-x-2 text-slate-300">
                      <span>
                        {lang === 'sv' ? 'P:' : 'G:'}
                        <strong className="text-sky-300">{localGen}</strong>
                      </span>
                      <span>
                        {lang === 'sv' ? 'F:' : 'L:'}
                        <strong className="text-amber-300">{z.demandMW}</strong>
                      </span>
                      <span>
                        {lang === 'sv' ? 'U:' : 'X:'}
                        <strong className={z.externalNetMW >= 0 ? 'text-emerald-300' : 'text-indigo-300'}>
                          {fmtFlow(z.externalNetMW)}
                        </strong>
                      </span>
                      {zMfrr !== 0 && (
                        <span className="text-amber-200 font-bold">mFRR:{fmtFlow(zMfrr)}</span>
                      )}
                      {zId === 'SE4' && karlshamnActive && (
                        <span className="text-orange-400 flex items-center gap-0.5 font-bold">
                          <Flame className="w-2.5 h-2.5" /> +660
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleBrownout(zId);
                      }}
                      title={
                        lang === 'sv'
                          ? 'Manuell Förbrukningsfrånkoppling (-34% last)'
                          : 'Manual Load Shedding (-34% zone load)'
                      }
                      className={`px-1.5 py-0.5 rounded text-[9.5px] font-sans font-semibold border flex items-center gap-0.5 transition shrink-0 cursor-pointer ${
                        z.brownout
                          ? 'bg-rose-600 text-white border-rose-300 animate-pulse'
                          : 'bg-slate-950 text-slate-400 border-slate-700 hover:border-rose-500/70 hover:text-rose-300'
                      }`}
                    >
                      <PowerOff className="w-2.5 h-2.5" />
                      {z.brownout ? (lang === 'sv' ? 'SLÄCKT' : 'SHED') : 'MFK'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Domestic Trunk Corridors (Snitt 1, 2, 4) — single-line non-wrapping */}
          <div className="bg-slate-950/85 border border-slate-800 rounded-lg p-2 space-y-1 shrink-0">
            <div className="text-[9.5px] uppercase tracking-wider text-slate-400 font-semibold">
              {lang === 'sv' ? 'Stamnätets Flaskhalsar (Snitt)' : 'Trunk Line Bottlenecks (Snitt)'}
            </div>
            {(['SNITT1', 'SNITT2', 'SNITT4'] as CorridorId[]).map((cId) => {
              const c = corridors[cId];
              const pct = Math.min(
                100,
                Math.round((Math.abs(c.flowMW) / Math.max(1, c.currentLimitMW)) * 100)
              );
              const shortLabel =
                cId === 'SNITT1'
                  ? 'Snitt 1 (SE1→SE2)'
                  : cId === 'SNITT2'
                    ? 'Snitt 2 · 1952 (SE2→SE3)'
                    : 'Snitt 4 (SE3→SE4)';
              return (
                <div key={cId} className="text-[10px]">
                  <div className="flex items-center justify-between font-mono gap-1">
                    <span className="text-slate-300 truncate">
                      {shortLabel}
                      {c.nonIntuitiveGlitch && (
                        <span className="ml-1 text-fuchsia-400 font-bold">
                          [{lang === 'sv' ? 'BAKFLÖDE!' : 'BACKFLOW!'}]
                        </span>
                      )}
                    </span>
                    <span
                      className={`whitespace-nowrap shrink-0 ${
                        c.congested ? 'text-rose-400 font-bold' : 'text-sky-300'
                      }`}
                    >
                      {c.flowMW}/{c.currentLimitMW} MW
                    </span>
                  </div>
                  <div className="h-1.5 bg-slate-800 rounded-full overflow-hidden mt-0.5">
                    <div
                      className={`h-full transition-all duration-300 ${
                        c.nonIntuitiveGlitch
                          ? 'bg-fuchsia-500'
                          : c.congested
                            ? 'bg-rose-500'
                            : pct > 80
                              ? 'bg-amber-400'
                              : 'bg-sky-400'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
