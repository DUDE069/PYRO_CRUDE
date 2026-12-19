/**
 * src/components/AdvancedDrawer.tsx
 * Collapsible drawer for advanced telemetry (Solar PV, Battery, Efficiency, Viscosity, Induction Power).
 */

import { useState } from "react";
import { useSimulation } from "../context/SimulationContext";
import { ChevronDown, ChevronUp, Sun } from "lucide-react";

export function AdvancedDrawer({
  state,
}: {
  state: ReturnType<typeof useSimulation>["state"];
}) {
  const [open, setOpen] = useState(false);

  const items = [
    { label: "PV Power", value: `${state.pvPowerKW.toFixed(1)} kW` },
    { label: "Battery SOC", value: `${state.batterySOC.toFixed(0)}%` },
    { label: "Thermal Efficiency", value: `${state.thermalEfficiency.toFixed(0)}%` },
    { label: "Viscosity (60 °C)", value: `${state.oilViscosity.toFixed(2)} cSt` },
  ];

  return (
    <div className="surface">
      <button
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        className="w-full flex items-center justify-between px-3 py-2.5 text-left"
      >
        <span className="flex items-center gap-2">
          <Sun className="w-3.5 h-3.5 text-zinc-400 dark:text-zinc-500" aria-hidden="true" />
          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-950 dark:text-zinc-50">
            Advanced Telemetry
          </span>
          <span className="hidden sm:inline text-[0.6rem] font-mono text-zinc-400 dark:text-zinc-500">
            Solar PV · Battery · Induction
          </span>
        </span>
        {open ? (
          <ChevronUp className="w-4 h-4 text-zinc-400 dark:text-zinc-500" aria-hidden="true" />
        ) : (
          <ChevronDown className="w-4 h-4 text-zinc-400 dark:text-zinc-500" aria-hidden="true" />
        )}
      </button>
      {open && (
        <div className="border-t border-zinc-100 dark:border-zinc-800/60 px-3 py-3">
          <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
            {items.map((item) => (
              <div key={item.label}>
                <dt className="text-[0.6rem] uppercase tracking-wider text-zinc-500 dark:text-zinc-400 font-medium">
                  {item.label}
                </dt>
                <dd className="mt-0.5 font-mono tabular-nums text-sm text-zinc-950 dark:text-zinc-50">
                  {item.value}
                </dd>
              </div>
            ))}
            <div>
              <dt className="text-[0.6rem] uppercase tracking-wider text-zinc-500 dark:text-zinc-400 font-medium">
                Induction Power
              </dt>
              <dd className="mt-0.5 font-mono tabular-nums text-sm text-zinc-950 dark:text-zinc-50">
                {state.inputPowerKW.toFixed(1)} kW
              </dd>
            </div>
            <div>
              <dt className="text-[0.6rem] uppercase tracking-wider text-zinc-500 dark:text-zinc-400 font-medium">
                Energy Output
              </dt>
              <dd className="mt-0.5 font-mono tabular-nums text-sm text-zinc-950 dark:text-zinc-50">
                {state.energyOutMJ.toFixed(1)} MJ
              </dd>
            </div>
          </dl>
          <p className="mt-3 pt-2 border-t border-zinc-100 dark:border-zinc-800/60 text-[0.6rem] text-zinc-400 dark:text-zinc-500">
            Primary energy path: Solar PV + Battery → ZVS induction driver → induction coil.
            Nichrome resistance heating shown for comparison only.
          </p>
        </div>
      )}
    </div>
  );
}
