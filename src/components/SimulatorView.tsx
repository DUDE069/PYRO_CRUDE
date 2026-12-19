/**
 * src/components/SimulatorView.tsx
 * VIEW 1 — Simulator (/): Compact, judge-ready demonstration.
 * Metadata strip → control toolbar → 4 KPI tiles → schematic + live chart/drawer.
 */

import { useSimulation } from "../context/SimulationContext";
import {
  FEEDSTOCK_DATA,
  OPERATING_ENVELOPE,
  PROJECT_METADATA,
} from "../data/verifiedScienceData";
import { ProcessSchematic } from "./ProcessSchematic";
import { KPITiles } from "./KPITiles";
import { SwitchableChart } from "./SwitchableChart";
import { AdvancedDrawer } from "./AdvancedDrawer";
import { Play, Pause, RotateCcw, AlertTriangle } from "lucide-react";
import { cn } from "../lib/utils";

export function SimulatorView() {
  const { state, actions } = useSimulation();
  const feedstock = FEEDSTOCK_DATA[state.feedstockId];

  return (
    <div className="space-y-3">
      {/* PVC Safety Interlock Modal */}
      {state.showInterlockModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="pvc-interlock-title"
        >
          <div className="w-full max-w-md surface border-2 border-red-500 p-6 shadow-xl">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-full">
                <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <h2
                  id="pvc-interlock-title"
                  className="text-lg font-semibold text-red-700 dark:text-red-400"
                >
                  PVC Safety Interlock
                </h2>
                <p className="text-[0.7rem] text-zinc-500 dark:text-zinc-400">
                  Heating halted — HCl evolution detected
                </p>
              </div>
            </div>
            <p className="text-sm text-zinc-600 dark:text-zinc-300 mb-4 leading-relaxed">
              {state.pvcInterlockReason}
            </p>
            <div className="grid grid-cols-2 gap-2 mb-4 text-[0.7rem]">
              <div className="p-2 bg-zinc-50 dark:bg-zinc-800/60 rounded border border-zinc-200 dark:border-zinc-700">
                <div className="font-medium text-zinc-500 dark:text-zinc-400">
                  HCl Evolution
                </div>
                <div className="font-mono text-zinc-950 dark:text-zinc-50">
                  {OPERATING_ENVELOPE.pvcHclRangeC[0]}–{OPERATING_ENVELOPE.pvcHclRangeC[1]} °C
                </div>
              </div>
              <div className="p-2 bg-zinc-50 dark:bg-zinc-800/60 rounded border border-zinc-200 dark:border-zinc-700">
                <div className="font-medium text-zinc-500 dark:text-zinc-400">
                  Interlock Setpoint
                </div>
                <div className="font-mono text-zinc-950 dark:text-zinc-50">
                  {OPERATING_ENVELOPE.pvcInterlockTempC} °C
                </div>
              </div>
            </div>
            <button onClick={actions.dismissInterlock} className="btn btn-danger w-full">
              Acknowledge &amp; Reset
            </button>
          </div>
        </div>
      )}

      {/* Metadata strip */}
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5 px-1">
        <span className="text-xs font-semibold tracking-tight text-zinc-950 dark:text-zinc-50">
          {PROJECT_METADATA.title}
        </span>
        <span className="font-mono text-[0.65rem] text-zinc-500 dark:text-zinc-400">
          {PROJECT_METADATA.participant} · {PROJECT_METADATA.class} ·{" "}
          {PROJECT_METADATA.school} · RSBVP 2026–2027
        </span>
      </div>

      {/* Control Toolbar */}
      <div className="surface p-2.5 flex flex-wrap items-center gap-3">
        {/* Feedstock pills */}
        <div className="segmented flex-wrap" role="group" aria-label="Feedstock selection">
          {Object.values(FEEDSTOCK_DATA).map((f) => {
            const active = state.feedstockId === f.id;
            return (
              <button
                key={f.id}
                onClick={() => actions.setFeedstock(f.id)}
                aria-pressed={active}
                className={cn(
                  "segment inline-flex items-center gap-1",
                  active ? "segment-active" : "segment-inactive",
                  f.prohibited &&
                    "text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800"
                )}
                title={
                  f.prohibited
                    ? `PVC is prohibited — triggers interlock at ${OPERATING_ENVELOPE.pvcInterlockTempC} °C`
                    : f.name
                }
              >
                {f.prohibited && <AlertTriangle className="w-3 h-3" aria-hidden="true" />}
                {f.id}
              </button>
            );
          })}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <button
            onClick={state.isRunning ? actions.stop : actions.start}
            disabled={state.phase === "interlock"}
            className={cn(
              "btn",
              state.isRunning
                ? "bg-amber-600 text-white hover:bg-amber-700 dark:bg-amber-500 dark:text-zinc-950 dark:hover:bg-amber-400 focus:ring-amber-500"
                : "btn-primary"
            )}
          >
            {state.isRunning ? (
              <Pause className="w-4 h-4" aria-hidden="true" />
            ) : (
              <Play className="w-4 h-4" aria-hidden="true" />
            )}
            <span>{state.isRunning ? "Pause" : "Start"}</span>
          </button>
          <button
            onClick={actions.reset}
            className="btn btn-secondary"
            title="Reset simulation"
            aria-label="Reset simulation"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Target Temp */}
        <div className="flex items-center gap-2 basis-full sm:basis-auto sm:flex-1 sm:min-w-[200px]">
          <label
            htmlFor="target-temp"
            className="text-[0.65rem] uppercase tracking-wider text-zinc-500 dark:text-zinc-400 font-medium whitespace-nowrap"
          >
            Target Temp
          </label>
          <input
            id="target-temp"
            type="range"
            min={OPERATING_ENVELOPE.crackingOnsetC}
            max={OPERATING_ENVELOPE.tempMax}
            step={10}
            value={state.targetTempC}
            onChange={(e) => actions.setTargetTemp(Number(e.target.value))}
            className="flex-1 min-w-0 h-1.5 bg-zinc-200 dark:bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-amber-600 dark:accent-amber-500"
          />
          <span className="font-mono tabular-nums text-xs text-zinc-950 dark:text-zinc-50 w-14 text-right">
            {state.targetTempC} °C
          </span>
        </div>
      </div>

      {/* 4 KPI Tiles */}
      <KPITiles state={state} />

      {/* Main workspace: schematic (7/12) + live chart & advanced drawer (5/12) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-7 min-w-0 surface p-3 flex flex-col">
          <ProcessSchematic state={state} feedstock={feedstock} />
        </div>

        <div className="lg:col-span-5 min-w-0 flex flex-col gap-4">
          <SwitchableChart state={state} />
          <AdvancedDrawer state={state} />
        </div>
      </div>
    </div>
  );
}
