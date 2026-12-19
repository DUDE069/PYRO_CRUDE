/**
 * src/components/ProcessSchematic.tsx
 * Crisp technical line-art process flow: Shredder → Double-Wall Reactor
 * (ZVS induction coil, vacuum purge + one-way check valve) → Condenser → Pyrolysis Oil collector.
 * All live values come from the simulation state.
 */

import { AlertTriangle, Gauge } from "lucide-react";
import { useSimulation } from "../context/SimulationContext";
import {
  OPERATING_ENVELOPE,
  type FeedstockData,
} from "../data/verifiedScienceData";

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

function accentFor(phase: Phase) {
  if (phase === "heating" || phase === "cracking") return "var(--accent-heat)";
  if (phase === "interlock") return "var(--accent-danger)";
  if (phase === "vacuum_purge") return "var(--accent-safe)";
  return "var(--line)";
}

export function ProcessSchematic({
  state,
  feedstock,
}: {
  state: ReturnType<typeof useSimulation>["state"];
  feedstock: FeedstockData;
}) {
  const temp = state.currentTempC;
  const pressureKPa = state.pressureKPa;
  const pressureBarG = state.pressureBarG;
  const accent = accentFor(state.phase);

  return (
    <div className="flex flex-col h-full">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
        <h3 className="text-xs font-semibold text-zinc-950 dark:text-zinc-50 uppercase tracking-wider">
          Reactor Process Schematic
        </h3>
        <div className="flex flex-wrap items-center gap-2">
          {feedstock.prohibited && (
            <span className="pill pill-red">
              <AlertTriangle className="w-3 h-3" aria-hidden="true" />
              PVC PROHIBITED · Interlock @ {OPERATING_ENVELOPE.pvcInterlockTempC} °C
            </span>
          )}
          <span className={phasePillClass(state.phase)}>{phaseLabel(state.phase)}</span>
        </div>
      </div>

      <div className="overflow-x-auto scrollbar-thin">
        <svg
          viewBox="0 0 720 340"
          role="img"
          aria-label={`Process schematic: shredder feeding double-wall reactor heated by ZVS induction at ${temp.toFixed(0)} °C, vapour routed to condenser and pyrolysis oil collector`}
          className="w-full h-auto min-w-[540px]"
          fontFamily="ui-monospace, Menlo, monospace"
        >
          <defs>
            <marker
              id="flow-arrow"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M0 1 L8 5 L0 9 Z" fill="var(--line)" />
            </marker>
          </defs>

          {/* ------------------------- Flow headers / pipes ------------------------- */}
          <g fill="none" stroke="var(--line)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            {/* Shredder → Reactor feed */}
            <path d="M114 167 H244" markerEnd="url(#flow-arrow)" />
            {/* Reactor top → Condenser overhead vapour line */}
            <path d="M320 74 V44 H592 V68" markerEnd="url(#flow-arrow)" />
            {/* Condenser → oil collector */}
            <path d="M632 176 V232" markerEnd="url(#flow-arrow)" />
            {/* Vacuum pump → reactor bottom (with one-way check valve) */}
            <path d="M166 292 H286 V246" markerEnd="url(#flow-arrow)" />
          </g>

          {/* ------------------------------- Shredder ------------------------------- */}
          <g fill="none" stroke="var(--line-strong)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M36 104 H124 L108 138 H52 Z" fill="var(--schematic-fill)" />
            <rect x="46" y="138" width="68" height="58" rx="6" fill="var(--schematic-fill)" />
            <circle cx="66" cy="167" r="12" />
            <circle cx="94" cy="167" r="12" />
            <circle cx="66" cy="167" r="2.5" fill="var(--line-strong)" stroke="none" />
            <circle cx="94" cy="167" r="2.5" fill="var(--line-strong)" stroke="none" />
            <path d="M66 155 V179 M54 167 H78 M94 155 V179 M82 167 H106" strokeWidth="1" stroke="var(--line)" />
          </g>

          {/* --------------------------------- Reactor --------------------------------- */}
          <g>
            {/* Induction coil windings (phase-coloured) */}
            <g fill="none" stroke={accent} strokeWidth="1.75" strokeLinecap="round">
              <path d="M240 96 q-14 14 0 28 q14 14 0 28 q-14 14 0 28 q14 14 0 28 q-14 14 0 28" />
              <path d="M400 96 q14 14 0 28 q-14 14 0 28 q14 14 0 28 q-14 14 0 28 q14 14 0 28" />
            </g>
            {/* Outer (double-wall) vessel + inner chamber */}
            <rect
              x="250"
              y="74"
              width="140"
              height="166"
              rx="12"
              fill="var(--schematic-fill)"
              stroke="var(--line-strong)"
              strokeWidth="1.75"
            />
            <rect
              x="266"
              y="90"
              width="108"
              height="134"
              rx="6"
              fill="none"
              stroke={accent}
              strokeOpacity="0.55"
              strokeWidth="1"
            />
            {/* Live readouts */}
            <text
              x="320"
              y="143"
              textAnchor="middle"
              fontSize="28"
              fontWeight="600"
              fill="var(--chart-ink)"
            >
              {temp.toFixed(0)}°C
            </text>
            <text
              x="320"
              y="162"
              textAnchor="middle"
              fontSize="9"
              letterSpacing="1.5"
              fill="var(--chart-muted)"
            >
              {phaseLabel(state.phase).toUpperCase()}
            </text>
            <text
              x="320"
              y="188"
              textAnchor="middle"
              fontSize="10"
              fill="var(--chart-muted)"
            >
              {pressureBarG.toFixed(2)} barG · {pressureKPa.toFixed(0)} kPa
            </text>
            <text
              x="320"
              y="208"
              textAnchor="middle"
              fontSize="9"
              letterSpacing="1.5"
              fill="var(--chart-muted)"
            >
              {feedstock.id}
            </text>
          </g>

          {/* -------------------------------- Condenser -------------------------------- */}
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            <rect
              x="520"
              y="72"
              width="140"
              height="104"
              rx="10"
              fill="var(--schematic-fill)"
              stroke="var(--line-strong)"
              strokeWidth="1.5"
            />
            {/* Radiator serpentine */}
            <path
              d="M536 92 H644 V110 H536 V128 H644 V146 H536 V158 H644"
              stroke="var(--line)"
              strokeWidth="1.5"
            />
          </g>

          {/* ------------------------------ Oil collector ------------------------------ */}
          <g fill="none" strokeLinecap="round" strokeLinejoin="round">
            <path
              d="M620 240 H644 M624 240 V252 L604 292 Q600 306 614 306 H650 Q664 306 660 292 L640 252 V240"
              fill="var(--schematic-fill)"
              stroke="var(--line-strong)"
              strokeWidth="1.5"
            />
            {/* Collected liquid level */}
            <path
              d="M607 288 Q604 304 616 304 H648 Q660 304 657 288 Z"
              fill={accent}
              fillOpacity="0.28"
              stroke="none"
            />
            <path
              d="M611 296 H653"
              stroke="var(--chart-ink)"
              strokeOpacity="0.35"
              strokeWidth="1"
            />
          </g>

          {/* ------------------------------ Vacuum pump ------------------------------ */}
          <g fill="none" stroke="var(--line)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="150" cy="292" r="16" fill="var(--schematic-fill)" />
            {/* Check valve (triangle + stop bar) */}
            <path d="M204 284 L214 292 L204 300 Z" fill="var(--line)" stroke="none" />
            <path d="M214 284 V300" stroke="var(--line-strong)" />
          </g>
          <text x="150" y="296" textAnchor="middle" fontSize="8" fill="var(--chart-muted)">
            VAC
          </text>

          {/* --------------------------------- Labels --------------------------------- */}
          <g textAnchor="middle" fill="var(--chart-muted)" fontSize="9">
            <text x="80" y="222" fontSize="10" fill="var(--chart-ink)">
              SHREDDER
            </text>
            <text x="80" y="237">
              size reduction
            </text>

            <text x="320" y="262" fontSize="10" fill="var(--chart-ink)">
              DOUBLE-WALL REACTOR
            </text>
            <text x="320" y="277">
              ZVS induction heating (primary)
            </text>

            <text x="520" y="198" textAnchor="start" fontSize="10" fill="var(--chart-ink)">
              CONDENSER
            </text>
            <text x="520" y="213" textAnchor="start">
              radiator + fan
            </text>

            <text x="632" y="324">PYROLYSIS OIL</text>
            <text x="148" y="324" textAnchor="middle">
              VACUUM PUMP + ONE-WAY CHECK VALVE
            </text>
          </g>
          <text x="448" y="36" textAnchor="middle" fontSize="9" letterSpacing="1.5" fill="var(--chart-muted)">
            VAPOUR
          </text>
          <text x="180" y="157" textAnchor="middle" fontSize="9" letterSpacing="1.5" fill="var(--chart-muted)">
            FEED
          </text>
        </svg>
      </div>

      {/* Footer strip */}
      <div className="mt-2 pt-2 border-t border-zinc-100 dark:border-zinc-800/60 flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <div className="flex items-center gap-1.5">
          <Gauge className="w-3 h-3 text-zinc-400 dark:text-zinc-500" aria-hidden="true" />
          <span className="text-[0.65rem] font-mono text-zinc-600 dark:text-zinc-400">
            {pressureKPa.toFixed(1)} kPa abs · {pressureBarG.toFixed(2)} bar gauge
          </span>
        </div>
        <span className="text-[0.6rem] text-zinc-400 dark:text-zinc-500 italic">
          Primary: Solar PV + Battery → ZVS induction · Nichrome = thermal comparison only
        </span>
      </div>
    </div>
  );
}
