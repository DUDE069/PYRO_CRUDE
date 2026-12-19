/**
 * src/components/SwitchableChart.tsx
 * Single switchable Recharts chart: Temp | Pressure | Gas & Cuts.
 * All series are derived from live simulation state/history.
 */

import { useState, type ReactNode } from "react";
import {
  AreaChart,
  Area,
  LineChart,
  Line,
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { Thermometer, Gauge, Droplets } from "lucide-react";
import { useSimulation } from "../context/SimulationContext";
import { cn } from "../lib/utils";

type ChartMode = "temp" | "pressure" | "cuts";

const tooltipStyle = {
  background: "var(--tooltip-bg)",
  border: "1px solid var(--tooltip-border)",
  borderRadius: 8,
  fontSize: 11,
  color: "var(--tooltip-text)",
};

const axisTick = { fontSize: 9, fill: "var(--chart-muted)" };

export function SwitchableChart({
  state,
}: {
  state: ReturnType<typeof useSimulation>["state"];
}) {
  const [mode, setMode] = useState<ChartMode>("temp");

  const tempData = state.tempHistory.map((d) => ({ t: d.time, temp: d.temp }));
  const pressData = state.pressureHistory.map((d) => ({
    t: d.time,
    press: d.pressureBarG,
  }));

  const cutsData: Array<{ name: string; value: number; group: "mass" | "cut" }> = [
    { name: "Oil", value: +(state.oilFraction * 100).toFixed(1), group: "mass" },
    { name: "Gas", value: +(state.gasFraction * 100).toFixed(1), group: "mass" },
    { name: "Res", value: +(state.residueFraction * 100).toFixed(1), group: "mass" },
    { name: "Gasol.", value: +(state.gasolineCut * 100).toFixed(1), group: "cut" },
    { name: "Diesel", value: +(state.dieselJetCut * 100).toFixed(1), group: "cut" },
    { name: "Wax", value: +(state.heavyWaxCut * 100).toFixed(1), group: "cut" },
  ];

  const isEmpty =
    (mode === "temp" && tempData.length === 0) ||
    (mode === "pressure" && pressData.length === 0);

  const switchItems: Array<{
    key: ChartMode;
    label: string;
    icon: ReactNode;
  }> = [
    { key: "temp", label: "Temp", icon: <Thermometer className="w-3 h-3" aria-hidden="true" /> },
    { key: "pressure", label: "Pressure", icon: <Gauge className="w-3 h-3" aria-hidden="true" /> },
    { key: "cuts", label: "Gas & Cuts", icon: <Droplets className="w-3 h-3" aria-hidden="true" /> },
  ];

  return (
    <div className="surface p-3 flex flex-col">
      <div className="flex items-center justify-between gap-2 mb-2">
        <h3 className="text-xs font-semibold text-zinc-950 dark:text-zinc-50 uppercase tracking-wider">
          Live Chart
        </h3>
        <div className="chart-switcher" role="tablist" aria-label="Chart view">
          {switchItems.map((item) => (
            <button
              key={item.key}
              role="tab"
              aria-selected={mode === item.key}
              onClick={() => setMode(item.key)}
              className={cn(
                "chart-switch-btn",
                mode === item.key
                  ? "chart-switch-btn-active"
                  : "chart-switch-btn-inactive"
              )}
            >
              {item.icon}
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="relative h-[200px]">
        {isEmpty && (
          <div className="absolute inset-0 z-10 flex items-center justify-center pointer-events-none">
            <span className="text-[0.65rem] font-mono text-zinc-400 dark:text-zinc-500">
              Press Start — history logs every 10 s
            </span>
          </div>
        )}
        <ResponsiveContainer width="100%" height="100%">
          {mode === "temp" ? (
            <AreaChart data={tempData} margin={{ top: 6, right: 6, bottom: 0, left: -14 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
              <XAxis
                dataKey="t"
                tick={axisTick}
                axisLine={false}
                tickLine={false}
                minTickGap={24}
                tickFormatter={(v: number) => `${v}s`}
              />
              <YAxis
                domain={[0, 600]}
                ticks={[0, 200, 400, 600]}
                tick={axisTick}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={tooltipStyle}
                labelStyle={{ color: "var(--tooltip-muted)" }}
                itemStyle={{ color: "var(--tooltip-text)" }}
                cursor={{ stroke: "var(--chart-grid)" }}
                labelFormatter={(label) => `t = ${label} s`}
              />
              <Area
                type="monotone"
                dataKey="temp"
                name="Reactor temp"
                unit=" °C"
                stroke="var(--chart-ink)"
                strokeWidth={1.75}
                fill="var(--chart-soft)"
                dot={false}
                isAnimationActive={false}
              />
            </AreaChart>
          ) : mode === "pressure" ? (
            <LineChart data={pressData} margin={{ top: 6, right: 6, bottom: 0, left: -14 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
              <XAxis
                dataKey="t"
                tick={axisTick}
                axisLine={false}
                tickLine={false}
                minTickGap={24}
                tickFormatter={(v: number) => `${v}s`}
              />
              <YAxis
                domain={[0, 0.35]}
                ticks={[0, 0.1, 0.2, 0.3]}
                tick={axisTick}
                axisLine={false}
                tickLine={false}
                tickFormatter={(v: number) => v.toFixed(1)}
              />
              <Tooltip
                contentStyle={tooltipStyle}
                labelStyle={{ color: "var(--tooltip-muted)" }}
                itemStyle={{ color: "var(--tooltip-text)" }}
                cursor={{ stroke: "var(--chart-grid)" }}
                labelFormatter={(label) => `t = ${label} s`}
              />
              <Line
                type="monotone"
                dataKey="press"
                name="Gauge pressure"
                unit=" barG"
                stroke="var(--chart-ink)"
                strokeWidth={1.75}
                dot={false}
                isAnimationActive={false}
              />
            </LineChart>
          ) : (
            <BarChart data={cutsData} margin={{ top: 6, right: 6, bottom: 0, left: -14 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--chart-grid)" vertical={false} />
              <XAxis
                dataKey="name"
                tick={axisTick}
                axisLine={false}
                tickLine={false}
                interval={0}
              />
              <YAxis
                domain={[0, 100]}
                ticks={[0, 25, 50, 75, 100]}
                tick={axisTick}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={tooltipStyle}
                labelStyle={{ color: "var(--tooltip-muted)" }}
                itemStyle={{ color: "var(--tooltip-text)" }}
                cursor={{ fill: "var(--chart-soft)" }}
              />
              <Bar dataKey="value" name="Share" unit="%" barSize={18} radius={[2, 2, 0, 0]} isAnimationActive={false}>
                {cutsData.map((entry) => (
                  <Cell
                    key={entry.name}
                    fill={entry.group === "mass" ? "var(--chart-ink)" : "var(--chart-muted)"}
                  />
                ))}
              </Bar>
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>

      {mode === "cuts" ? (
        <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[0.6rem] text-zinc-500 dark:text-zinc-400">
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block w-2 h-2 rounded-sm bg-zinc-900 dark:bg-zinc-100" />
            Mass balance (oil / gas / residue)
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block w-2 h-2 rounded-sm bg-zinc-400 dark:bg-zinc-500" />
            Distillate cuts (gasoline / diesel / wax)
          </span>
        </div>
      ) : (
        <div className="mt-1 text-[0.6rem] text-zinc-400 dark:text-zinc-500 font-mono">
          {mode === "temp"
            ? "Reactor temperature (°C) vs elapsed time"
            : "Reactor gauge pressure (barG) vs elapsed time"}
        </div>
      )}
    </div>
  );
}
