import React from 'react';
import { Flame, PowerOff, Thermometer, Wind } from 'lucide-react';
import { WEATHER_PROFILES } from '../data/gameData';
import {
  CorridorId,
  CorridorState,
  Language,
  ReactorId,
  ReactorState,
  WeatherId,
  ZoneId,
  ZoneState,
} from '../types';

interface SwedenMapProps {
  zones: Record<ZoneId, ZoneState>;
  corridors: Record<CorridorId, CorridorState>;
  reactors: Record<ReactorId, ReactorState>;
  weatherId: WeatherId;
  karlshamnActive: boolean;
  selectedZone: ZoneId;
  onSelectZone: (z: ZoneId) => void;
  onToggleBrownout: (z: ZoneId) => void;
  lang: Language;
}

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

export const SwedenMap: React.FC<SwedenMapProps> = ({
  zones,
  corridors,
  reactors,
  weatherId,
  karlshamnActive,
  selectedZone,
  onSelectZone,
  onToggleBrownout,
  lang,
}) => {
  const weather = WEATHER_PROFILES[weatherId];
  const zList: ZoneId[] = ['SE1', 'SE2', 'SE3', 'SE4'];

  return (
    <div className="scada-panel rounded-xl p-3.5 flex flex-col h-full">
      {/* Map Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 mb-2 border-b border-slate-800">
        <div>
          <h2 className="text-xs font-bold uppercase tracking-wider text-sky-300 flex items-center gap-1.5">
            <span className="inline-block w-2 h-2 rounded-full bg-sky-400 animate-ping" />
            {lang === 'sv' ? 'STAMNÄTSKARTA · ELOMRÅDEN SE1–SE4' : 'NATIONAL GRID · BIDDING ZONES SE1–SE4'}
          </h2>
          <p className="text-[11px] text-slate-400">
            {weather.name[lang]} — <span className="text-slate-300">{weather.description[lang]}</span>
          </p>
        </div>

        <div className="flex items-center gap-2 text-[11px] font-mono bg-slate-900/90 border border-slate-700/80 px-2.5 py-1 rounded-lg">
          <span className="text-slate-400">{lang === 'sv' ? 'Tysklandspris:' : 'DE/EU Spot:'}</span>
          <span className={weather.euPriceOre > 350 ? 'text-rose-400 font-bold' : 'text-amber-300 font-bold'}>
            {weather.euPriceOre} {lang === 'sv' ? 'öre' : 'öre/kWh'}
          </span>
        </div>
      </div>

      {/* Main Split: Vector Map on Left, Live Zone Cards & Corridor Bars on Right */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center flex-1">
        {/* Stylized Control-Room SVG Map of Sweden */}
        <div className="md:col-span-6 relative flex justify-center items-center bg-slate-950/70 rounded-xl border border-slate-800/80 p-2 min-h-[430px]">
          <svg
            viewBox="0 0 280 540"
            className="w-full max-w-[265px] h-auto select-none drop-shadow-[0_0_18px_rgba(14,165,233,0.12)]"
          >
            {/* Subtle Baltic Sea / Latitude Grid Lines */}
            <line x1="10" y1="130" x2="270" y2="130" stroke="#1e293b" strokeDasharray="3 3" />
            <line x1="10" y1="260" x2="270" y2="260" stroke="#1e293b" strokeDasharray="3 3" />
            <line x1="10" y1="390" x2="270" y2="390" stroke="#1e293b" strokeDasharray="3 3" />

            {/* SE1 Polygon (Norrbotten / Lappland) */}
            {(() => {
              const st = getZoneFill(zones.SE1.spotPriceOre, zones.SE1.brownout);
              const isSel = selectedZone === 'SE1';
              return (
                <g onClick={() => onSelectZone('SE1')} className="cursor-pointer group">
                  <path
                    d="M148,18 L195,28 L224,78 L205,142 L116,154 L98,104 L118,46 Z"
                    fill={st.fill}
                    stroke={isSel ? '#ffffff' : st.stroke}
                    strokeWidth={isSel ? 3 : 1.8}
                  />
                  <text x="158" y="84" textAnchor="middle" className="fill-white font-mono text-xs font-bold">
                    SE1
                  </text>
                  <text x="158" y="101" textAnchor="middle" className="fill-sky-200 font-mono text-[11px] font-bold">
                    {zones.SE1.spotPriceOre} öre
                  </text>
                  <text x="158" y="116" textAnchor="middle" className="fill-slate-400 font-sans text-[9px]">
                    Luleå / Boden
                  </text>
                </g>
              );
            })()}

            {/* SE2 Polygon (Jämtland / Sundsvall / Västerbotten) */}
            {(() => {
              const st = getZoneFill(zones.SE2.spotPriceOre, zones.SE2.brownout);
              const isSel = selectedZone === 'SE2';
              return (
                <g onClick={() => onSelectZone('SE2')} className="cursor-pointer">
                  <path
                    d="M116,154 L205,142 L198,256 L92,268 L84,198 Z"
                    fill={st.fill}
                    stroke={isSel ? '#ffffff' : st.stroke}
                    strokeWidth={isSel ? 3 : 1.8}
                  />
                  <text x="145" y="198" textAnchor="middle" className="fill-white font-mono text-xs font-bold">
                    SE2
                  </text>
                  <text x="145" y="215" textAnchor="middle" className="fill-sky-200 font-mono text-[11px] font-bold">
                    {zones.SE2.spotPriceOre} öre
                  </text>
                  <text x="145" y="230" textAnchor="middle" className="fill-slate-400 font-sans text-[9px]">
                    Sundsvall / Indalsälven
                  </text>
                </g>
              );
            })()}

            {/* SE3 Polygon (Stockholm / Göteborg / Mälardalen) */}
            {(() => {
              const st = getZoneFill(zones.SE3.spotPriceOre, zones.SE3.brownout);
              const isSel = selectedZone === 'SE3';
              return (
                <g onClick={() => onSelectZone('SE3')} className="cursor-pointer">
                  <path
                    d="M92,268 L198,256 L208,332 L182,395 L74,388 L64,328 Z"
                    fill={st.fill}
                    stroke={isSel ? '#ffffff' : st.stroke}
                    strokeWidth={isSel ? 3 : 1.8}
                  />
                  <text x="136" y="318" textAnchor="middle" className="fill-white font-mono text-xs font-bold">
                    SE3
                  </text>
                  <text x="136" y="335" textAnchor="middle" className="fill-amber-200 font-mono text-[11px] font-bold">
                    {zones.SE3.spotPriceOre} öre
                  </text>
                  <text x="136" y="350" textAnchor="middle" className="fill-slate-300 font-sans text-[8.5px]">
                    Stockholm · Gbg
                  </text>

                  {/* 3 Nuclear Reactor Status Dots on Coasts! */}
                  {/* Forsmark (East coast up) */}
                  <circle
                    cx="192"
                    cy="292"
                    r="5"
                    fill={reactors.forsmark.online ? '#38bdf8' : '#f43f5e'}
                    stroke="#0f172a"
                    strokeWidth="1.5"
                  />
                  {/* Ringhals (West coast) */}
                  <circle
                    cx="78"
                    cy="374"
                    r="5"
                    fill={reactors.ringhals.online ? '#38bdf8' : '#f43f5e'}
                    stroke="#0f172a"
                    strokeWidth="1.5"
                  />
                  {/* Oskarshamn 3 (Southeast SE3 coast) */}
                  <circle
                    cx="176"
                    cy="380"
                    r="5"
                    fill={reactors.oskarshamn3.online ? '#38bdf8' : '#f43f5e'}
                    stroke="#0f172a"
                    strokeWidth="1.5"
                  />
                </g>
              );
            })()}

            {/* SE4 Polygon (Skåne / Blekinge / Småland) */}
            {(() => {
              const st = getZoneFill(zones.SE4.spotPriceOre, zones.SE4.brownout);
              const isSel = selectedZone === 'SE4';
              return (
                <g onClick={() => onSelectZone('SE4')} className="cursor-pointer">
                  <path
                    d="M74,388 L182,395 L168,452 L112,472 L84,456 Z"
                    fill={st.fill}
                    stroke={isSel ? '#ffffff' : st.stroke}
                    strokeWidth={isSel ? 3 : 1.8}
                  />
                  <text x="128" y="425" textAnchor="middle" className="fill-white font-mono text-xs font-bold">
                    SE4
                  </text>
                  <text x="128" y="442" textAnchor="middle" className="fill-rose-200 font-mono text-[11px] font-bold">
                    {zones.SE4.spotPriceOre} öre
                  </text>

                  {/* Karlshamnsverket Oil Plume Indicator */}
                  {karlshamnActive && (
                    <g transform="translate(154, 444)">
                      <circle cx="0" cy="0" r="7" fill="#f97316" className="animate-ping opacity-60" />
                      <circle cx="0" cy="0" r="5" fill="#ea580c" stroke="#fed7aa" strokeWidth="1.2" />
                      <text x="10" y="3" className="fill-orange-300 font-mono text-[8px] font-bold">
                        OLJA!
                      </text>
                    </g>
                  )}
                </g>
              );
            })()}

            {/* Continental Europe / Germany Box at Bottom */}
            <g>
              <rect
                x="62"
                y="500"
                width="136"
                height="30"
                rx="6"
                fill="#0f172a"
                stroke="#64748b"
                strokeDasharray="4 2"
              />
              <text x="130" y="514" textAnchor="middle" className="fill-slate-300 font-mono text-[9.5px] font-bold">
                TYSKLAND / KONTINENTEN
              </text>
              <text x="130" y="525" textAnchor="middle" className="fill-amber-300 font-mono text-[8.5px]">
                {weather.euPriceOre} öre/kWh ({corridors.BALTIC.flowMW} MW)
              </text>
            </g>

            {/* Animated Power Transmission Corridors ("Snitt") */}
            {/* SNITT 1: SE1 -> SE2 */}
            <line
              x1="154"
              y1="132"
              x2="150"
              y2="170"
              stroke={corridors.SNITT1.congested ? '#fb7185' : '#38bdf8'}
              strokeWidth="4"
              strokeDasharray="6 8"
              className={corridors.SNITT1.congested ? 'animate-flow-fast' : 'animate-flow'}
            />

            {/* SNITT 2: SE2 -> SE3 (The Famous 1952 Bottleneck!) */}
            <line
              x1="142"
              y1="242"
              x2="138"
              y2="288"
              stroke={corridors.SNITT2.congested ? '#fb7185' : '#38bdf8'}
              strokeWidth="5"
              strokeDasharray="6 8"
              className={corridors.SNITT2.congested ? 'animate-flow-fast' : 'animate-flow'}
            />

            {/* SNITT 4: SE3 -> SE4 */}
            <line
              x1="132"
              y1="368"
              x2="129"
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

            {/* BALTIC CABLE: SE4 -> EU */}
            <line
              x1="128"
              y1="466"
              x2="128"
              y2="500"
              stroke={corridors.BALTIC.currentLimitMW < 500 ? '#94a3b8' : '#f59e0b'}
              strokeWidth="4"
              strokeDasharray="5 7"
              className="animate-flow-fast"
            />
          </svg>

          {/* Floating Legend bottom-left */}
          <div className="absolute top-2.5 left-2.5 bg-slate-950/85 border border-slate-800 rounded-lg px-2 py-1.5 text-[10px] space-y-1">
            <div className="flex items-center gap-1.5 text-slate-300">
              <span className="w-2.5 h-2.5 rounded-full bg-sky-400 inline-block" />
              <span>{lang === 'sv' ? 'Kärnkraft i drift' : 'Reactor Online'}</span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-300">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block" />
              <span>{lang === 'sv' ? 'Snabbstopp / Flaskhals' : 'Outage / Bottleneck'}</span>
            </div>
          </div>
        </div>

        {/* Right Half: 4 Zonal Telemetry Cards + Bottleneck Snitt Readouts */}
        <div className="md:col-span-6 flex flex-col gap-2">
          {zList.map((zId) => {
            const z = zones[zId];
            const localGen = z.genHydroMW + z.genWindMW + z.genNuclearMW + z.genThermalMW;
            const st = getZoneFill(z.spotPriceOre, z.brownout);
            const isSelected = selectedZone === zId;

            return (
              <div
                key={zId}
                onClick={() => onSelectZone(zId)}
                className={`rounded-lg border p-2.5 transition cursor-pointer ${
                  isSelected
                    ? 'bg-slate-900/95 border-sky-400/80 shadow-[0_0_12px_rgba(56,189,248,0.15)]'
                    : 'bg-slate-900/60 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-sm text-white">{z.name[lang]}</span>
                      <span className="text-[10px] text-slate-400 flex items-center gap-0.5">
                        <Thermometer className="w-3 h-3 text-sky-400" />
                        {weather.tempC[zId]}°C
                      </span>
                      <span className="text-[10px] text-slate-400 flex items-center gap-0.5">
                        <Wind className="w-3 h-3 text-teal-400" />
                        {Math.round(weather.windFactor[zId] * 100)}%
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-400">{z.regionLabel[lang]}</div>
                  </div>

                  {/* Spot Price Pill */}
                  <div className={`px-2 py-1 rounded border font-mono text-xs font-bold ${st.badgeBg}`}>
                    {z.spotPriceOre} <span className="text-[10px] font-normal">öre/kWh</span>
                  </div>
                </div>

                {/* Zonal Gen vs Demand & Emergency MFK Brownout Button */}
                <div className="mt-2 flex items-center justify-between gap-2 text-[11px] font-mono">
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-slate-300">
                    <span>
                      {lang === 'sv' ? 'Prod:' : 'Gen:'}{' '}
                      <strong className="text-sky-300">{localGen}</strong> MW
                    </span>
                    <span>
                      {lang === 'sv' ? 'Last:' : 'Load:'}{' '}
                      <strong className="text-amber-300">{z.demandMW}</strong> MW
                    </span>
                    {zId === 'SE4' && karlshamnActive && (
                      <span className="text-orange-400 flex items-center gap-0.5 font-bold">
                        <Flame className="w-3 h-3" /> +660 MW Olja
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
                        ? 'Manuell Förbrukningsfrånkoppling (MFK): Släck 34% av elområdet i nödläge!'
                        : 'Manual Load Shedding (MFK): Cut 34% of zone power in emergencies!'
                    }
                    className={`px-2 py-0.5 rounded text-[10px] font-sans font-semibold border flex items-center gap-1 transition ${
                      z.brownout
                        ? 'bg-rose-600 text-white border-rose-300 animate-pulse'
                        : 'bg-slate-950 text-slate-400 border-slate-700 hover:border-rose-500/70 hover:text-rose-300'
                    }`}
                  >
                    <PowerOff className="w-3 h-3" />
                    {z.brownout
                      ? lang === 'sv'
                        ? 'SLÄCKT (MFK)'
                        : 'SHEDDING'
                      : lang === 'sv'
                        ? 'MFK-Brytare'
                        : 'Shed Load'}
                  </button>
                </div>
              </div>
            );
          })}

          {/* Trunk Corridor Congestion Summary ("Snitt 2" & "Snitt 4") */}
          <div className="bg-slate-950/80 border border-slate-800 rounded-lg p-2 space-y-1.5">
            <div className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold">
              {lang === 'sv' ? ' Flaskhalsar i Stamnätet (Överföring)' : 'Trunk Line Bottlenecks (Snitt)'}
            </div>
            {(['SNITT2', 'SNITT4', 'BALTIC'] as CorridorId[]).map((cId) => {
              const c = corridors[cId];
              const pct = Math.min(100, Math.round((Math.abs(c.flowMW) / Math.max(1, c.currentLimitMW)) * 100));
              return (
                <div key={cId} className="text-[11px]">
                  <div className="flex justify-between font-mono">
                    <span className="text-slate-300 truncate pr-2">
                      {c.name[lang]}
                      {c.nonIntuitiveGlitch && (
                        <span className="ml-1 text-fuchsia-400 font-bold">
                          [{lang === 'sv' ? 'ICKE-INTUITIVT!' : 'BACKFLOW GLITCH!'}]
                        </span>
                      )}
                    </span>
                    <span className={c.congested ? 'text-rose-400 font-bold' : 'text-sky-300'}>
                      {c.flowMW} / {c.currentLimitMW} MW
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
