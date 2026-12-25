import React from 'react';
import {
  Atom,
  Banknote,
  Cable,
  Coffee,
  Cpu,
  Droplets,
  Flame,
  Gauge,
  Megaphone,
  Shirt,
  Wind,
  Wrench,
} from 'lucide-react';
import { GameState, Language, ReactorId } from '../types';

interface DispatchPanelProps {
  state: GameState;
  lang: Language;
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
  const northHydroMW = state.zones.SE1.genHydroMW + state.zones.SE2.genHydroMW;
  const southHydroMW = state.zones.SE3.genHydroMW + state.zones.SE4.genHydroMW;
  const totalWindMW =
    state.zones.SE1.genWindMW +
    state.zones.SE2.genWindMW +
    state.zones.SE3.genWindMW +
    state.zones.SE4.genWindMW;

  return (
    <div className="space-y-3">
      {/* 1. Generation Dispatch Sliders */}
      <div className="scada-panel rounded-xl p-3.5 space-y-3">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
            <Gauge className="w-4 h-4" />
            {lang === 'sv' ? 'PRODUKTIONSSTYRNING (MW)' : 'GENERATION DISPATCH (MW)'}
          </h3>
          <span className="text-[11px] font-mono text-sky-300 flex items-center gap-1">
            <Droplets className="w-3.5 h-3.5" />
            {lang === 'sv' ? 'Magasin:' : 'Reservoirs:'}{' '}
            <strong className={state.hydroReservoirPct < 20 ? 'text-rose-400 animate-pulse' : 'text-white'}>
              {state.hydroReservoirPct}%
            </strong>
          </span>
        </div>

        {/* Norrland Hydro SE1+SE2 */}
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-slate-200 font-medium">
              {lang === 'sv' ? 'Norrlands Vattenkraft (SE1–SE2)' : 'Northern Hydro Power (SE1–SE2)'}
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

        {/* Southern Hydro SE3+SE4 */}
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-slate-200 font-medium">
              {lang === 'sv' ? 'Sydsvensk Vattenkraft (SE3–SE4)' : 'Southern Hydro Power (SE3–SE4)'}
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

        {/* Wind Curtailment (for storm over-frequency!) */}
        <div>
          <div className="flex justify-between text-xs mb-1">
            <span className="text-slate-300 flex items-center gap-1">
              <Wind className="w-3.5 h-3.5 text-teal-400" />
              {lang === 'sv' ? 'Spilla Vindkraft (Bromsa överfrekvens)' : 'Wind Curtailment (Storm Brake)'}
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

        {/* Nuclear Baseload Breakers (SE3) */}
        <div className="pt-1 border-t border-slate-800/80">
          <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
            <Atom className="w-3.5 h-3.5 text-sky-400" />
            {lang === 'sv' ? 'Kärnkraft & Svängmassa (SE3)' : 'Nuclear Baseload & Inertia (SE3)'}
          </div>
          <div className="grid grid-cols-1 gap-1.5">
            {(Object.keys(state.reactors) as ReactorId[]).map((rId) => {
              const r = state.reactors[rId];
              const isFaulted = r.faultTicks > 0;
              return (
                <div
                  key={rId}
                  className="flex items-center justify-between bg-slate-900/85 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs"
                >
                  <div>
                    <div className="font-semibold text-slate-100">{r.name}</div>
                    {isFaulted ? (
                      <div className="text-[10px] text-rose-400 flex items-center gap-1">
                        <Wrench className="w-3 h-3" />
                        {r.faultReason?.[lang]} ({r.faultTicks} tick)
                      </div>
                    ) : (
                      <div className="text-[10px] text-slate-400 font-mono">
                        {r.online ? `${r.capacityMW} MW · Svängmassa OK` : lang === 'sv' ? 'Manuellt avstängd' : 'Manually offline'}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={isFaulted}
                    onClick={() => onToggleReactor(rId)}
                    className={`px-2.5 py-1 rounded font-mono text-[11px] font-bold border transition ${
                      isFaulted
                        ? 'bg-rose-950/60 text-rose-400 border-rose-700/60 cursor-not-allowed'
                        : r.online
                          ? 'bg-sky-500/20 text-sky-200 border-sky-400 hover:bg-sky-500/30'
                          : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
                    }`}
                  >
                    {isFaulted ? 'REPARERAS' : r.online ? 'I DRIFT' : 'AV'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* KARLSHAMNSVERKET — Big Red Guarded Oil Reserve Button */}
        <div className="pt-1 border-t border-slate-800/80">
          <button
            type="button"
            onClick={onToggleKarlshamn}
            className={`w-full rounded-xl p-2.5 border text-left transition flex items-center justify-between ${
              state.karlshamnActive
                ? 'bg-gradient-to-r from-orange-950 via-rose-950 to-orange-950 border-orange-400 shadow-[0_0_20px_rgba(249,115,22,0.28)]'
                : 'bg-slate-900/90 border-slate-700 hover:border-orange-500/70'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <div
                className={`p-2 rounded-lg ${
                  state.karlshamnActive ? 'bg-orange-500 text-slate-950 animate-pulse' : 'bg-slate-800 text-orange-400'
                }`}
              >
                <Flame className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs font-bold text-white flex items-center gap-1.5">
                  KARLSHAMNSVERKET (SE4)
                  <span className="text-[10px] font-mono px-1.5 py-0.2 bg-orange-500/20 text-orange-300 rounded">
                    +660 MW
                  </span>
                </div>
                <div className="text-[10px] text-slate-400">
                  {state.karlshamnActive
                    ? lang === 'sv'
                      ? `ELDAR TJOCKOLJA! (${(state.oilBurnedLiters / 1000).toFixed(0)}k L · -0,22 Mdr/tick)`
                      : `BURNING HEAVY OIL! (${(state.oilBurnedLiters / 1000).toFixed(0)}k L · -0.22 Mdr/tick)`
                    : lang === 'sv'
                      ? 'Sveriges stolta fossilreserv i Blekinge'
                      : 'Sweden\'s proud heavy-oil emergency reserve'}
                </div>
              </div>
            </div>

            <span
              className={`font-mono text-xs font-bold px-2.5 py-1 rounded ${
                state.karlshamnActive ? 'bg-orange-400 text-slate-950' : 'bg-slate-800 text-slate-300'
              }`}
            >
              {state.karlshamnActive ? (lang === 'sv' ? ' PÅ ' : ' ON ') : lang === 'sv' ? 'STARTA' : 'IGNITE'}
            </span>
          </button>
        </div>
      </div>

      {/* 2. Sundbyberg Dirty Tricks & Market Interventions */}
      <div className="scada-panel rounded-xl p-3.5 space-y-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-amber-300 border-b border-slate-800 pb-2">
          {lang === 'sv' ? 'SUNDBYBERGS KNEP & STYRMEKANISMER' : 'MARKET & POLICY INTERVENTIONS'}
        </h3>

        {/* Flow-Based Algorithm Toggle */}
        <button
          type="button"
          onClick={onToggleFlowBased}
          className={`w-full flex items-center justify-between p-2 rounded-lg border text-left text-xs transition ${
            state.flowBasedActive
              ? 'bg-fuchsia-950/30 border-fuchsia-500/60 text-fuchsia-100'
              : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center gap-2 pr-2">
            <Cpu className="w-4 h-4 text-fuchsia-400 shrink-0" />
            <div>
              <div className="font-semibold">
                {lang === 'sv' ? 'Flödesbaserad Algoritm (Flow-Based)' : 'EU Flow-Based Matrix Algorithm'}
              </div>
              <div className="text-[10px] text-slate-400">
                {lang === 'sv'
                  ? '+15% nätkapacitet, men kan ge "icke-intuitiva flöden"!'
                  : '+15% wire capacity, risks random "non-intuitive backflows"!'}
              </div>
            </div>
          </div>
          <span className="font-mono text-[11px] font-bold shrink-0">
            {state.flowBasedActive ? 'AKTIV' : 'NTC'}
          </span>
        </button>

        {/* Throttle German Export Cable ("Technical Maintenance") */}
        <button
          type="button"
          onClick={onToggleGermanThrottle}
          className={`w-full flex items-center justify-between p-2 rounded-lg border text-left text-xs transition ${
            state.germanCableThrottle
              ? 'bg-amber-950/50 border-amber-400 text-amber-100'
              : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-700'
          }`}
        >
          <div className="flex items-center gap-2 pr-2">
            <Cable className="w-4 h-4 text-amber-400 shrink-0" />
            <div>
              <div className="font-semibold">
                {lang === 'sv' ? '"Tekniskt Underhåll" på Tysklandskabeln' : '"Fake Maintenance" on German Cable'}
              </div>
              <div className="text-[10px] text-slate-400">
                {lang === 'sv'
                  ? 'Stryper export (1400→220 MW) & sänker SE4-pris. Retar upp EU!'
                  : 'Cuts export (1400→220 MW) & saves SE4 prices. Angers Brussels!'}
              </div>
            </div>
          </div>
          <span className="font-mono text-[11px] font-bold shrink-0">
            {state.germanCableThrottle ? 'STRYPT' : 'ÖPPEN'}
          </span>
        </button>

        {/* 15-Minute Kvartspris & Effektavgift Shock */}
        <button
          type="button"
          onClick={onToggleKvartspris}
          className={`w-full flex items-center justify-between p-2 rounded-lg border text-left text-xs transition ${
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
                  ? 'Skrämmer villaägare ur bastun (-14% last), sänker Tålamod'
                  : 'Scares households off saunas & EVs (-14% load), hurts Approval'}
              </div>
            </div>
          </div>
          <span className="font-mono text-[11px] font-bold shrink-0">
            {state.kvartsprisShockActive ? 'CHOCK' : 'NORMAL'}
          </span>
        </button>

        {/* Emergency Classified Elstöd Handout */}
        <button
          type="button"
          disabled={state.bottleneckMdr < 10}
          onClick={onPayElstod}
          className="w-full flex items-center justify-between p-2 rounded-lg border bg-emerald-950/30 border-emerald-600/50 hover:border-emerald-400 disabled:opacity-40 disabled:cursor-not-allowed text-left text-xs transition"
        >
          <div className="flex items-center gap-2 pr-2">
            <Banknote className="w-4 h-4 text-emerald-400 shrink-0" />
            <div>
              <div className="font-semibold text-emerald-200">
                {lang === 'sv' ? 'Betala ut Hemligstämplat Elstöd' : 'Send Classified "Elstöd" Cash Handout'}
              </div>
              <div className="text-[10px] text-slate-400">
                {lang === 'sv'
                  ? 'Kostar 10 Mdr flaskhalskronor → +16% Folkets Tålamod direkt!'
                  : 'Spend 10 Mdr bottleneck SEK → +16% Public Approval instantly!'}
              </div>
            </div>
          </div>
          <span className="font-mono text-[11px] font-bold text-emerald-300 shrink-0">-10 Mdr</span>
        </button>
      </div>

      {/* 3. Ministerns Pressrum & Svensk Politisk Kris-Spin */}
      <div className="scada-panel rounded-xl p-3.5 space-y-2">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-pink-300 flex items-center gap-1.5">
            <Megaphone className="w-3.5 h-3.5" />
            {lang === 'sv' ? 'MINISTERNS PRESSRUM & KRIS-SPIN' : 'POLITICAL SPIN & MEME DESK'}
          </h3>
          {state.spinCooldownTicks > 0 && (
            <span className="font-mono text-[10px] text-slate-400">
              {lang === 'sv' ? `Presspaus: ${state.spinCooldownTicks}t` : `Cooldown: ${state.spinCooldownTicks}t`}
            </span>
          )}
        </div>

        {/* Vacuum Cleaner in the Snow & Wool Long-Johns */}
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
                {lang === 'sv'
                  ? 'Ullunderställ & "Dammsug inte kl 17!"-kampanj'
                  : 'Wool Long-Johns & Snowy Vacuum Press Op'}
              </div>
              <div className="text-[10px] text-slate-400">
                {state.woolSavingsTicks > 0
                  ? lang === 'sv'
                    ? `Aktivt i ${state.woolSavingsTicks} tick (-7% hushållslast)`
                    : `Active for ${state.woolSavingsTicks} ticks (-7% residential load)`
                  : lang === 'sv'
                    ? '-7% hushållslast i 12 tick (50% risk för dammsugar-memes!)'
                    : '-7% household load for 12 ticks (50% chance of vacuum-meme roast!)'}
              </div>
            </div>
          </div>
          <span className="font-mono text-[10.5px] font-bold text-pink-300 shrink-0">-7% MW</span>
        </button>

        {/* Blame Putinpriser / Rödgröna Röran */}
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
                {lang === 'sv'
                  ? 'Skyll på "Putinpriser" / "Rödgröna Röran" i Agenda'
                  : 'TV Blame-Roulette ("Putin Prices" vs "Previous Gov")'}
              </div>
              <div className="text-[10px] text-slate-400">
                {lang === 'sv'
                  ? '0 MW producerad el, men avleder ilska (+5% Folkets Tålamod!)'
                  : 'Generates 0.0 MW of electricity, deflects blame (+5% Approval!)'}
              </div>
            </div>
          </div>
          <span className="font-mono text-[10.5px] font-bold text-emerald-300 shrink-0">+5%</span>
        </button>

        {/* 14.50 SEK Elstöd ("Inte direkt kaffepengar!") */}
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
                {lang === 'sv'
                  ? 'Betala ut 14,50 kr i Elstöd ("Inte direkt kaffepengar!")'
                  : 'Send 14.50 SEK Micro-Elstöd ("Hardly Coffee Money!")'}
              </div>
              <div className="text-[10px] text-slate-400">
                {lang === 'sv'
                  ? 'Försäkringskassan fram med luppen: -1,5 Mdr kr → +4% Tålamod'
                  : 'Försäkringskassan magnifying glass: -1.5 Mdr SEK → +4% Approval'}
              </div>
            </div>
          </div>
          <span className="font-mono text-[10.5px] font-bold text-amber-300 shrink-0">-1.5 Mdr</span>
        </button>
      </div>
    </div>
  );
};
