import React, { useState } from 'react';
import { CalendarClock, ChevronDown, Play, PowerOff, Tv } from 'lucide-react';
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

const QUICK_SIM_EVENTS: Array<{
  id: NationalEventId;
  label: { en: string; sv: string };
  tag: string;
}> = [
  {
    id: 'christmas_ham_surge',
    label: { en: 'Post-Kalle Christmas oven surge', sv: 'Julbordet kl 16:00 efter Kalle' },
    tag: '+2,550 MW',
  },
  {
    id: 'soccer_halftime_kettle',
    label: { en: 'Sweden–Denmark halftime pickup', sv: 'SE–DK fotbollshalvtid' },
    tag: '+2,050 MW',
  },
  {
    id: 'melodifestivalen_final',
    label: { en: 'Melodifestivalen final broadcast', sv: 'Melodifestivalens final' },
    tag: 'TV peak',
  },
  {
    id: 'sportlov_ev_migration',
    label: { en: 'Sportlov alpine EV migration', sv: 'Sportlovsladdning mot Åre/Sälen' },
    tag: 'SE2 surge',
  },
  {
    id: 'freezing_rain_icing',
    label: { en: 'Freezing rain & turbine icing', sv: 'Underkylt regn & nedisning' },
    tag: '-65% wind',
  },
  {
    id: 'boxing_day_hurricane',
    label: { en: 'Boxing Day gale surge', sv: 'Annandagsstorm över stamnätet' },
    tag: '>50.3 Hz',
  },
  {
    id: 'spring_solar_shock',
    label: { en: 'Spring rooftop solar surge', sv: 'Vårvinterns solcellschock' },
    tag: '+2,100 MW',
  },
];

const ZONE_KEYS: Record<ZoneId, string> = {
  SE1: 'Q',
  SE2: 'W',
  SE3: 'E',
  SE4: 'R',
};

function getZoneVisual(
  priceOre: number,
  brownout: boolean
): { fill: string; stroke: string; priceText: string } {
  if (brownout) {
    return {
      fill: 'url(#mfkHatch)',
      stroke: '#f87171',
      priceText: 'text-[#f87171]',
    };
  }
  if (priceOre <= 0) {
    return {
      fill: 'rgba(56, 189, 248, 0.20)',
      stroke: '#38bdf8',
      priceText: 'text-[#38bdf8]',
    };
  }
  if (priceOre < 85) {
    return {
      fill: 'rgba(74, 222, 128, 0.16)',
      stroke: '#4ade80',
      priceText: 'text-[#4ade80]',
    };
  }
  if (priceOre < 260) {
    return {
      fill: 'rgba(234, 179, 8, 0.20)',
      stroke: '#eab308',
      priceText: 'text-[#eab308]',
    };
  }
  return {
    fill: 'rgba(248, 113, 113, 0.24)',
    stroke: '#f87171',
    priceText: 'text-[#f87171]',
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

  const culpritMapBadge = lang === 'sv' ? 'ΔHz orsak' : 'ΔHz source';

  return (
    <section className="desk-panel p-3 flex flex-col h-full min-h-0 gap-2">
      {/* Integrated Weather, National Schedule & Scenario Drill Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/[0.08] shrink-0 relative">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span
              className={`inline-block w-1.5 h-1.5 rounded-full shrink-0 ${
                currentEv ? 'bg-[#eab308]' : 'bg-[#4ade80]'
              }`}
            />
            <span className="text-xs font-medium text-[#ededed] truncate">
              {weather.name[lang]}
            </span>
            <span className="font-mono text-[11px] px-2 py-0.5 rounded-[4px] bg-[#19191b] border border-white/[0.08] text-[#a1a1a6] shrink-0">
              DE/EU {weather.euPriceOre} öre
            </span>
          </div>

          {currentEv ? (
            <div className="text-xs text-[#eab308] truncate mt-1 flex items-center gap-2">
              <Tv className="w-4 h-4 stroke-[1.5] text-[#eab308] shrink-0" />
              <span className="truncate font-medium">
                {currentEv.title[lang]} ({activeEvent?.ticksLeft}t)
              </span>
              {arneWeiseAiBuilt && (
                <span className="font-mono text-[11px] px-1.5 rounded-[4px] bg-[#232325] text-[#4ade80] shrink-0">
                  AI -40%
                </span>
              )}
            </div>
          ) : nextEv && upcomingEvent ? (
            <div className="text-[11px] text-[#85858b] truncate mt-1 flex items-center gap-2">
              <CalendarClock className="w-4 h-4 stroke-[1.5] text-[#85858b] shrink-0" />
              <span className="truncate">
                {lang === 'sv'
                  ? `Kommande (${upcomingEvent.startsInTicks}t):`
                  : `Upcoming (${upcomingEvent.startsInTicks}t):`}{' '}
                <span className="text-[#a1a1a6] font-medium">{nextEv.title[lang]}</span>
              </span>
            </div>
          ) : null}
        </div>

        {/* Scenario Drill Dropdown */}
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => setDrillMenuOpen((o) => !o)}
            className="h-8 px-3 rounded-[8px] bg-[#19191b] border border-white/[0.08] hover:border-white/[0.2] text-xs font-medium text-[#a1a1a6] hover:text-[#ededed] flex items-center gap-2 transition-colors duration-150 ease-desk cursor-pointer"
          >
            <Play className="w-4 h-4 stroke-[1.5] text-[#85858b]" />
            <span>{lang === 'sv' ? 'Testa scenario' : 'Drill scenario'}</span>
            <ChevronDown className="w-4 h-4 stroke-[1.5] text-[#85858b]" />
          </button>

          {drillMenuOpen && (
            <div className="absolute right-0 mt-1 w-72 desk-panel border-white/[0.16] p-1 z-40 space-y-1 animate-desk-enter">
              {QUICK_SIM_EVENTS.map((ev) => (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => {
                    onTriggerCustomEvent(ev.id);
                    setDrillMenuOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded-[8px] text-xs text-[#ededed] hover:bg-[#232325] flex items-center justify-between gap-2 transition-colors duration-150 ease-desk cursor-pointer"
                >
                  <span className="truncate">{ev.label[lang]}</span>
                  <span className="font-mono text-[11px] text-[#85858b] shrink-0">{ev.tag}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Main Split: MOMENT #1 Interactive Sweden Transmission Schematic + Zonal Switch Cards */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 flex-1 min-h-0">
        {/* MOMENT #1: Luminous Technical Schematic of SE1–SE4 & 6 Neighboring TSOs */}
        <div className="md:col-span-6 h-full min-h-0 flex justify-center items-center desk-well p-2 overflow-hidden relative">
          <svg viewBox="0 0 320 555" className="h-full max-h-full w-auto max-w-full select-none">
            <defs>
              <pattern
                id="mfkHatch"
                width="8"
                height="8"
                patternTransform="rotate(45 0 0)"
                patternUnits="userSpaceOnUse"
              >
                <rect width="8" height="8" fill="#19191b" />
                <line x1="0" y1="0" x2="0" y2="8" stroke="#f87171" strokeWidth="2" opacity="0.45" />
              </pattern>
            </defs>

            {/* Technical Graticule Latitude Lines */}
            <g stroke="rgba(237,237,237,0.06)" strokeDasharray="2 4" strokeWidth="1">
              <line x1="12" y1="130" x2="308" y2="130" />
              <line x1="12" y1="260" x2="308" y2="260" />
              <line x1="12" y1="390" x2="308" y2="390" />
            </g>
            <g className="fill-[#85858b] font-mono text-[9px]" opacity="0.7">
              <text x="14" y="125">65°N</text>
              <text x="14" y="255">61°N</text>
              <text x="14" y="385">58°N</text>
            </g>

            {/* NO Statnett Interconnector */}
            <g>
              <line
                x1="72"
                y1="191"
                x2="106"
                y2="204"
                stroke={neighbors.NO_STATNETT.netFlowMW >= 0 ? '#4ade80' : '#eab308'}
                strokeWidth="2"
                strokeDasharray="4 4"
                className={
                  neighbors.NO_STATNETT.netFlowMW >= 0 ? 'animate-flow' : 'animate-flow-reverse'
                }
              />
              <rect
                x="6"
                y="170"
                width="68"
                height="40"
                rx="6"
                fill="#141415"
                stroke="rgba(237,237,237,0.16)"
                strokeWidth="1"
              />
              <text
                x="40"
                y="186"
                textAnchor="middle"
                className="fill-[#a1a1a6] font-mono text-[9px] font-medium"
              >
                NO Statnett
              </text>
              <text
                x="40"
                y="201"
                textAnchor="middle"
                className={`font-mono text-[9.5px] font-medium ${
                  neighbors.NO_STATNETT.netFlowMW >= 0 ? 'fill-[#4ade80]' : 'fill-[#eab308]'
                }`}
              >
                {fmtFlow(neighbors.NO_STATNETT.netFlowMW)} MW
              </text>
            </g>

            {/* FI Fingrid Interconnectors (Aurora Line + Fenno-Skan) */}
            <g>
              <line
                x1="218"
                y1="108"
                x2="256"
                y2="218"
                stroke={neighbors.FI_FINGRID.netFlowMW >= 0 ? '#4ade80' : '#eab308'}
                strokeWidth="1.8"
                strokeDasharray="4 4"
                className={
                  neighbors.FI_FINGRID.netFlowMW >= 0 ? 'animate-flow-reverse' : 'animate-flow'
                }
              />
              <line
                x1="216"
                y1="305"
                x2="256"
                y2="258"
                stroke={neighbors.FI_FINGRID.netFlowMW >= 0 ? '#4ade80' : '#eab308'}
                strokeWidth="2.2"
                strokeDasharray="4 4"
                className={
                  neighbors.FI_FINGRID.netFlowMW >= 0 ? 'animate-flow-reverse' : 'animate-flow'
                }
              />
              <rect
                x="242"
                y="218"
                width="72"
                height="40"
                rx="6"
                fill="#141415"
                stroke="rgba(237,237,237,0.16)"
                strokeWidth="1"
              />
              <text
                x="278"
                y="234"
                textAnchor="middle"
                className="fill-[#a1a1a6] font-mono text-[9px] font-medium"
              >
                FI Fingrid
              </text>
              <text
                x="278"
                y="249"
                textAnchor="middle"
                className={`font-mono text-[9.5px] font-medium ${
                  neighbors.FI_FINGRID.netFlowMW >= 0 ? 'fill-[#4ade80]' : 'fill-[#eab308]'
                }`}
              >
                {fmtFlow(neighbors.FI_FINGRID.netFlowMW)} MW
              </text>
            </g>

            {/* DK Energinet Interconnectors */}
            <g>
              <line
                x1="74"
                y1="422"
                x2="96"
                y2="430"
                stroke={neighbors.DK_ENERGINET.netFlowMW >= 0 ? '#4ade80' : '#eab308'}
                strokeWidth="2"
                strokeDasharray="4 4"
                className={
                  neighbors.DK_ENERGINET.netFlowMW >= 0 ? 'animate-flow' : 'animate-flow-reverse'
                }
              />
              <rect
                x="6"
                y="402"
                width="68"
                height="40"
                rx="6"
                fill="#141415"
                stroke="rgba(237,237,237,0.16)"
                strokeWidth="1"
              />
              <text
                x="40"
                y="418"
                textAnchor="middle"
                className="fill-[#a1a1a6] font-mono text-[9px] font-medium"
              >
                DK Energinet
              </text>
              <text
                x="40"
                y="433"
                textAnchor="middle"
                className={`font-mono text-[9.5px] font-medium ${
                  neighbors.DK_ENERGINET.netFlowMW >= 0 ? 'fill-[#4ade80]' : 'fill-[#eab308]'
                }`}
              >
                {fmtFlow(neighbors.DK_ENERGINET.netFlowMW)} MW
              </text>
            </g>

            {/* SE1 (Luleå / Norrbotten) */}
            {(() => {
              const st = getZoneVisual(zones.SE1.spotPriceOre, zones.SE1.brownout);
              const isSel = selectedZone === 'SE1';
              const isCulprit = culprit.active && culprit.culpritZone === 'SE1';
              return (
                <g onClick={() => onSelectZone('SE1')} className="cursor-pointer">
                  <path
                    d="M164,18 L211,28 L240,78 L221,142 L132,154 L114,104 L134,46 Z"
                    fill={st.fill}
                    stroke={isCulprit ? '#f87171' : isSel ? '#ededed' : st.stroke}
                    strokeWidth={isCulprit ? 2.8 : isSel ? 2.4 : 1.4}
                  />
                  <text
                    x="174"
                    y="82"
                    textAnchor="middle"
                    className="fill-[#ededed] font-mono text-xs font-semibold"
                  >
                    SE1
                  </text>
                  <text
                    x="174"
                    y="99"
                    textAnchor="middle"
                    className="fill-[#ededed] font-mono text-[11px] font-medium"
                  >
                    {zones.SE1.spotPriceOre} öre
                  </text>
                  {isCulprit && (
                    <text
                      x="174"
                      y="116"
                      textAnchor="middle"
                      className="fill-[#f87171] font-mono text-[9px] font-medium"
                    >
                      {culpritMapBadge}
                    </text>
                  )}
                </g>
              );
            })()}

            {/* SE2 (Sundsvall / Jämtland) */}
            {(() => {
              const st = getZoneVisual(zones.SE2.spotPriceOre, zones.SE2.brownout);
              const isSel = selectedZone === 'SE2';
              const isCulprit = culprit.active && culprit.culpritZone === 'SE2';
              return (
                <g onClick={() => onSelectZone('SE2')} className="cursor-pointer">
                  <path
                    d="M132,154 L221,142 L214,256 L108,268 L100,198 Z"
                    fill={st.fill}
                    stroke={isCulprit ? '#f87171' : isSel ? '#ededed' : st.stroke}
                    strokeWidth={isCulprit ? 2.8 : isSel ? 2.4 : 1.4}
                  />
                  <text
                    x="161"
                    y="198"
                    textAnchor="middle"
                    className="fill-[#ededed] font-mono text-xs font-semibold"
                  >
                    SE2
                  </text>
                  <text
                    x="161"
                    y="215"
                    textAnchor="middle"
                    className="fill-[#ededed] font-mono text-[11px] font-medium"
                  >
                    {zones.SE2.spotPriceOre} öre
                  </text>
                  {isCulprit && (
                    <text
                      x="161"
                      y="231"
                      textAnchor="middle"
                      className="fill-[#f87171] font-mono text-[9px] font-medium"
                    >
                      {culpritMapBadge}
                    </text>
                  )}
                </g>
              );
            })()}

            {/* SE3 (Stockholm / Göteborg / Nuclear Belt) */}
            {(() => {
              const st = getZoneVisual(zones.SE3.spotPriceOre, zones.SE3.brownout);
              const isSel = selectedZone === 'SE3';
              const isCulprit = culprit.active && culprit.culpritZone === 'SE3';
              return (
                <g onClick={() => onSelectZone('SE3')} className="cursor-pointer">
                  <path
                    d="M108,268 L214,256 L224,332 L198,395 L90,388 L80,328 Z"
                    fill={st.fill}
                    stroke={isCulprit ? '#f87171' : isSel ? '#ededed' : st.stroke}
                    strokeWidth={isCulprit ? 2.8 : isSel ? 2.4 : 1.4}
                  />
                  <text
                    x="152"
                    y="316"
                    textAnchor="middle"
                    className="fill-[#ededed] font-mono text-xs font-semibold"
                  >
                    SE3
                  </text>
                  <text
                    x="152"
                    y="333"
                    textAnchor="middle"
                    className="fill-[#ededed] font-mono text-[11px] font-medium"
                  >
                    {zones.SE3.spotPriceOre} öre
                  </text>
                  {isCulprit && (
                    <text
                      x="152"
                      y="349"
                      textAnchor="middle"
                      className="fill-[#f87171] font-mono text-[9px] font-medium"
                    >
                      {culpritMapBadge}
                    </text>
                  )}

                  {/* Reactor Substation Markers: Forsmark, Ringhals, Oskarshamn 3 */}
                  <g>
                    <title>Forsmark 1–3</title>
                    <circle
                      cx="208"
                      cy="292"
                      r="5"
                      fill={
                        reactors.forsmark.online && reactors.forsmark.faultTicks === 0
                          ? '#4ade80'
                          : '#f87171'
                      }
                      stroke="#0b0b0c"
                      strokeWidth="1.5"
                    />
                  </g>
                  <g>
                    <title>Ringhals 3–4</title>
                    <circle
                      cx="94"
                      cy="374"
                      r="5"
                      fill={
                        reactors.ringhals.online && reactors.ringhals.faultTicks === 0
                          ? '#4ade80'
                          : '#f87171'
                      }
                      stroke="#0b0b0c"
                      strokeWidth="1.5"
                    />
                  </g>
                  <g>
                    <title>Oskarshamn 3</title>
                    <circle
                      cx="192"
                      cy="380"
                      r="5"
                      fill={
                        reactors.oskarshamn3.online && reactors.oskarshamn3.faultTicks === 0
                          ? '#4ade80'
                          : '#f87171'
                      }
                      stroke="#0b0b0c"
                      strokeWidth="1.5"
                    />
                  </g>
                </g>
              );
            })()}

            {/* SE4 (Malmö / Skåne / Blekinge) */}
            {(() => {
              const st = getZoneVisual(zones.SE4.spotPriceOre, zones.SE4.brownout);
              const isSel = selectedZone === 'SE4';
              const isCulprit = culprit.active && culprit.culpritZone === 'SE4';
              return (
                <g onClick={() => onSelectZone('SE4')} className="cursor-pointer">
                  <path
                    d="M90,388 L198,395 L184,452 L128,472 L100,456 Z"
                    fill={st.fill}
                    stroke={isCulprit ? '#f87171' : isSel ? '#ededed' : st.stroke}
                    strokeWidth={isCulprit ? 2.8 : isSel ? 2.4 : 1.4}
                  />
                  <text
                    x="144"
                    y="424"
                    textAnchor="middle"
                    className="fill-[#ededed] font-mono text-xs font-semibold"
                  >
                    SE4
                  </text>
                  <text
                    x="144"
                    y="440"
                    textAnchor="middle"
                    className="fill-[#ededed] font-mono text-[11px] font-medium"
                  >
                    {zones.SE4.spotPriceOre} öre
                  </text>
                  {isCulprit && (
                    <text
                      x="144"
                      y="454"
                      textAnchor="middle"
                      className="fill-[#f87171] font-mono text-[9px] font-medium"
                    >
                      {culpritMapBadge}
                    </text>
                  )}

                  {karlshamnActive && (
                    <g transform="translate(174, 444)">
                      <title>Karlshamnsverket (+660 MW)</title>
                      <circle
                        cx="0"
                        cy="0"
                        r="5.5"
                        fill="#eab308"
                        stroke="#0b0b0c"
                        strokeWidth="1.5"
                      />
                    </g>
                  )}
                </g>
              );
            })()}

            {/* Southern HVDC Bus (DE 50Hertz · PL PSE · LT Litgrid) */}
            <g>
              <rect
                x="40"
                y="504"
                width="224"
                height="40"
                rx="6"
                fill="#141415"
                stroke="rgba(237,237,237,0.16)"
                strokeWidth="1"
              />
              <text
                x="152"
                y="520"
                textAnchor="middle"
                className="fill-[#a1a1a6] font-mono text-[9px] font-medium"
              >
                DE 50Hertz · PL PSE · LT Litgrid
              </text>
              <text
                x="152"
                y="535"
                textAnchor="middle"
                className={`font-mono text-[9.5px] font-medium ${
                  southernHvdcNet >= 0 ? 'fill-[#4ade80]' : 'fill-[#eab308]'
                }`}
              >
                {fmtFlow(southernHvdcNet)} MW · {weather.euPriceOre} öre
              </text>
            </g>

            {/* 400 kV Domestic Trunk Corridors (Snitt 1, 2, 4) + Baltic HVDC */}
            <line
              x1="170"
              y1="132"
              x2="166"
              y2="170"
              stroke={corridors.SNITT1.congested ? '#f87171' : '#ededed'}
              strokeOpacity={corridors.SNITT1.congested ? 0.95 : 0.65}
              strokeWidth="3.5"
              strokeDasharray="5 7"
              className={corridors.SNITT1.congested ? 'animate-flow-fast' : 'animate-flow'}
            />
            <line
              x1="158"
              y1="242"
              x2="154"
              y2="288"
              stroke={corridors.SNITT2.congested ? '#f87171' : '#ededed'}
              strokeOpacity={corridors.SNITT2.congested ? 0.95 : 0.65}
              strokeWidth="4"
              strokeDasharray="5 7"
              className={corridors.SNITT2.congested ? 'animate-flow-fast' : 'animate-flow'}
            />
            <line
              x1="148"
              y1="368"
              x2="145"
              y2="406"
              stroke={
                corridors.SNITT4.nonIntuitiveGlitch
                  ? '#eab308'
                  : corridors.SNITT4.congested
                    ? '#f87171'
                    : '#ededed'
              }
              strokeOpacity={
                corridors.SNITT4.congested || corridors.SNITT4.nonIntuitiveGlitch ? 0.95 : 0.65
              }
              strokeWidth="3.8"
              strokeDasharray="5 7"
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
              y2="504"
              stroke={southernHvdcNet >= 0 ? '#4ade80' : '#eab308'}
              strokeWidth="3.5"
              strokeDasharray="5 7"
              className={southernHvdcNet >= 0 ? 'animate-flow-reverse' : 'animate-flow-fast'}
            />
          </svg>
        </div>

        {/* Right Half: 4 Interactive Zonal Switch Cards + Trunk Corridor Load Bars */}
        <div className="md:col-span-6 h-full min-h-0 flex flex-col justify-between gap-2 overflow-y-auto desk-scroll pr-1">
          <div className="space-y-1">
            {zList.map((zId) => {
              const z = zones[zId];
              const localGen =
                z.genHydroMW + z.genWindMW + z.genNuclearMW + z.genThermalMW + z.genSolarMW;
              const st = getZoneVisual(z.spotPriceOre, z.brownout);
              const isSelected = selectedZone === zId;
              const isCulprit = culprit.active && culprit.culpritZone === zId;
              const zMfrr = mfrrByZone[zId];

              return (
                <div
                  key={zId}
                  onClick={() => onSelectZone(zId)}
                  className={`rounded-[10px] border p-2 transition-colors duration-150 ease-desk cursor-pointer ${
                    isCulprit
                      ? 'bg-[#232325] border-[#f87171]/60'
                      : isSelected
                        ? 'bg-[#232325] border-[#eab308]/60'
                        : 'bg-[#19191b] border-white/[0.08] hover:border-white/[0.18]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <kbd className="desk-keycap shrink-0">{ZONE_KEYS[zId]}</kbd>
                      <span className="font-medium text-xs text-[#ededed] truncate">
                        {z.name[lang]}
                      </span>
                      {isCulprit && (
                        <span className="px-1.5 py-0.5 rounded-[4px] bg-[#f87171]/20 text-[#f87171] font-mono text-[11px] font-medium shrink-0">
                          ΔHz
                        </span>
                      )}
                    </div>

                    <div
                      className={`font-mono text-xs font-medium shrink-0 ${st.priceText}`}
                    >
                      {z.spotPriceOre} öre
                    </div>
                  </div>

                  <div className="mt-1 flex items-center justify-between gap-2 text-[11px] font-mono">
                    <div className="flex flex-wrap items-center gap-x-2 text-[#a1a1a6]">
                      <span>
                        <span className="text-[#85858b]">{lang === 'sv' ? 'P ' : 'G '}</span>
                        <span className="text-[#ededed]">{localGen}</span>
                      </span>
                      <span>
                        <span className="text-[#85858b]">{lang === 'sv' ? 'F ' : 'L '}</span>
                        <span className="text-[#ededed]">{z.demandMW}</span>
                      </span>
                      <span>
                        <span className="text-[#85858b]">{lang === 'sv' ? 'U ' : 'X '}</span>
                        <span className="text-[#ededed]">{fmtFlow(z.externalNetMW)}</span>
                      </span>
                      <span className="text-[#85858b]">
                        {weather.tempC[zId]}° · {Math.round(weather.windFactor[zId] * 100)}%
                      </span>
                      {z.curtailedDemandMW > 0 && (
                        <span className="text-[#eab308]">
                          -{z.curtailedDemandMW} {lang === 'sv' ? 'ind' : 'cut'}
                        </span>
                      )}
                      {zMfrr !== 0 && (
                        <span className="text-[#eab308]">mFRR {fmtFlow(zMfrr)}</span>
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
                          ? 'Manuell förbrukningsfrånkoppling (-34% last)'
                          : 'Manual load shedding (-34% zone load)'
                      }
                      className={`h-6 px-2 rounded-[6px] text-[11px] font-mono border flex items-center gap-1 transition-[transform,background-color,border-color] duration-150 ease-desk active:scale-[0.97] shrink-0 cursor-pointer ${
                        z.brownout
                          ? 'bg-[#f87171] text-[#0f0f10] border-[#f87171] font-medium'
                          : 'bg-[#141415] text-[#85858b] border-white/[0.08] hover:border-[#f87171]/50 hover:text-[#ededed]'
                      }`}
                    >
                      <PowerOff className="w-4 h-4 stroke-[1.5]" />
                      <span>{z.brownout ? (lang === 'sv' ? 'Släckt' : 'Shed') : 'MFK'}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Domestic Trunk Corridors (Snitt 1, 2, 4) — GPU scaleX progress bars */}
          <div className="desk-card p-2 space-y-1 shrink-0">
            <div className="text-[11px] font-medium text-[#a1a1a6]">
              {lang === 'sv' ? 'Stamnätets snitt (överföring)' : 'Trunk corridors (Snitt)'}
            </div>
            {(['SNITT1', 'SNITT2', 'SNITT4'] as CorridorId[]).map((cId) => {
              const c = corridors[cId];
              const ratio = Math.min(1, Math.abs(c.flowMW) / Math.max(1, c.currentLimitMW));
              const shortLabel =
                cId === 'SNITT1'
                  ? 'Snitt 1 · SE1→SE2'
                  : cId === 'SNITT2'
                    ? 'Snitt 2 · 1952 (SE2→SE3)'
                    : 'Snitt 4 · SE3→SE4';
              return (
                <div key={cId} className="space-y-1">
                  <div className="flex items-center justify-between font-mono text-[11px] gap-2">
                    <span className="text-[#a1a1a6] truncate">
                      {shortLabel}
                      {c.nonIntuitiveGlitch && (
                        <span className="ml-1.5 text-[#eab308]">
                          [{lang === 'sv' ? 'Bakflöde' : 'Backflow'}]
                        </span>
                      )}
                    </span>
                    <span
                      className={`whitespace-nowrap shrink-0 ${
                        c.congested ? 'text-[#f87171] font-medium' : 'text-[#ededed]'
                      }`}
                    >
                      {c.flowMW}/{c.currentLimitMW} MW
                    </span>
                  </div>
                  <div className="h-1.5 bg-[#232325] rounded-[3px] overflow-hidden">
                    <div
                      className={`h-full w-full origin-left transition-transform duration-200 ease-desk ${
                        c.nonIntuitiveGlitch
                          ? 'bg-[#eab308]'
                          : c.congested
                            ? 'bg-[#f87171]'
                            : ratio > 0.8
                              ? 'bg-[#eab308]'
                              : 'bg-[#a1a1a6]'
                      }`}
                      style={{ transform: `scaleX(${ratio})` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
