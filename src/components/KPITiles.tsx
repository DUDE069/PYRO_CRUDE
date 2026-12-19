/**
 * src/components/KPITiles.tsx
 * 4 essential KPI tiles: Reactor Temp, Internal Pressure, Liquid Yield (+ mass balance), Calorific Value.
 */

import { Thermometer, Gauge, Droplets, Flame } from "lucide-react";
import { useSimulation } from "../context/SimulationContext";
import { CALORIFIC_VALUE_RANGE_MJ_PER_KG } from "../data/verifiedScienceData";
import { cn } from "../lib/utils";

type Phase = ReturnType<typeof useSimulation>["state"]["phase"];

function phasePillClass(phase: Phase) {
  if (phase === "heating" || phase === "cracking") return "pill pill-amber";
  if (phase === "interlock") return "pill pill-red";
  if (phase === "vacuum_purge") return "pill pill-emerald";
  return "pill pill-zinc";
}

function phaseLabel(phase: Phase) {
  return phase.replace("_", " ");
}

export function KPITiles({ state }: { state: ReturnType<typeof useSimulation>["state"] }) {
  const oilPct = state.oilFraction * 100;
  const gasPct = state.gasFraction * 100;
  const residuePct = state.residueFraction * 100;

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {/* Reactor Temp */}
      <div className="kpi-tile">
        <div className="flex items-center justify-between gap-2">
          <span className="kpi-label">Reactor Temp</span>
          <span className={cn(phasePillClass(state.phase))}>{phaseLabel(state.phase)}</span>
        </div>
        <div className="flex items-baseline gap-1">
          <span className="kpi-value">{state.currentTempC.toFixed(0)}</span>
          <span className="kpi-unit">°C</span>
        </div>
        <div className="flex items-center justify-between text-[0.6rem] text-zinc-400 dark:text-zinc-500 font-mono">
          <span>target {state.targetTempC} °C</span>
          <Thermometer className="w-3 h-3" aria-hidden="true" />
        </div>
      </div>

      {/* Internal Pressure */}
      <div className="kpi-tile">
        <div className="flex items-center justify-between gap-2">
          <span className="kpi-label">Internal Pressure</span>
          <Gauge className="w-3.5 h-3.5 text-zinc-400 dark:text-zinc-500" aria-hidden="true" />
        </div>
        <div className="flex items-baseline gap-1">
          <span className="kpi-value">{state.pressureKPa.toFixed(1)}</span>
          <span className="kpi-unit">kPa abs</span>
        </div>
        <div className="font-mono text-[0.6rem] text-zinc-400 dark:text-zinc-500">
          {state.pressureBarG.toFixed(2)} bar gauge
        </div>
      </div>

      {/* Liquid Yield + mass balance */}
      <div className="kpi-tile">
        <div className="flex items-center justify-between gap-2">
          <span className="kpi-label">Liquid Yield</span>
          <Droplets className="w-3.5 h-3.5 text-zinc-400 dark:text-zinc-500" aria-hidden="true" />
        </div>
        <div className="flex items-baseline gap-1">
          <span className="kpi-value">{oilPct.toFixed(1)}</span>
          <span className="kpi-unit">%</span>
        </div>
        <div>
          <div
            className="flex h-1.5 w-full overflow-hidden rounded-full bg-zinc-100 dark:bg-zinc-800"
            role="img"
            aria-label={`Mass balance: oil ${oilPct.toFixed(1)}%, gas ${gasPct.toFixed(1)}%, residue ${residuePct.toFixed(1)}%`}
          >
            <div
              className="h-full bg-zinc-900 dark:bg-zinc-100 transition-all duration-500"
              style={{ width: `${oilPct}%` }}
            />
            <div
              className="h-full bg-zinc-500 dark:bg-zinc-500 transition-all duration-500"
              style={{ width: `${gasPct}%` }}
            />
            <div
              className="h-full bg-zinc-300 dark:bg-zinc-700 transition-all duration-500"
              style={{ width: `${residuePct}%` }}
            />
          </div>
          <div className="mt-1 flex items-center justify-between text-[0.58rem] font-mono text-zinc-400 dark:text-zinc-500">
            <span>oil {oilPct.toFixed(0)}%</span>
            <span>gas {gasPct.toFixed(0)}%</span>
            <span>res {residuePct.toFixed(0)}%</span>
          </div>
        </div>
      </div>

      {/* Calorific Value */}
      <div className="kpi-tile">
        <div className="flex items-center justify-between gap-2">
          <span className="kpi-label">Calorific Value</span>
          <Flame className="w-3.5 h-3.5 text-zinc-400 dark:text-zinc-500" aria-hidden="true" />
        </div>
        <div className="flex items-baseline gap-1">
          <span className="kpi-value">{state.calorificValueMJPerKg.toFixed(1)}</span>
          <span className="kpi-unit">MJ/kg</span>
        </div>
        <div className="text-[0.6rem] text-zinc-400 dark:text-zinc-500 font-mono">
          lit. range {CALORIFIC_VALUE_RANGE_MJ_PER_KG.min}–{CALORIFIC_VALUE_RANGE_MJ_PER_KG.max}
        </div>
      </div>
    </div>
  );
}
