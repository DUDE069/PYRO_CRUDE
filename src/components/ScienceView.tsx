/**
 * src/components/ScienceView.tsx
 * VIEW 2 — /science: Process, Distillation & Evidence (single-column technical sheet).
 * Locked constants only — no fabricated experimental data.
 */

import { useState } from "react";
import { useSimulation } from "../context/SimulationContext";
import {
  SUBSYSTEMS,
  ASTM_TESTS,
  DISTILLATION_CUTS,
  REFINEMENT_STAGES,
  FEEDSTOCK_DATA,
  FUEL_BENCHMARKS,
  CALORIFIC_VALUE_RANGE_MJ_PER_KG,
  OPERATING_ENVELOPE,
} from "../data/verifiedScienceData";
import { AlertTriangle } from "lucide-react";
import {
  BarChart,
  Bar,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LabelList,
} from "recharts";
import { cn } from "../lib/utils";

type MetricKey = "yield" | "calorific" | "density" | "viscosity";

const METRICS: Array<{
  key: MetricKey;
  label: string;
  unit: string;
  decimals: number;
  domainMax: number;
}> = [
  { key: "yield", label: "Liquid Yield", unit: "%", decimals: 1, domainMax: 100 },
  { key: "calorific", label: "Calorific Value", unit: "MJ/kg", decimals: 1, domainMax: 55 },
  { key: "density", label: "Density", unit: "g/mL", decimals: 2, domainMax: 1.0 },
  { key: "viscosity", label: "Viscosity", unit: "cSt", decimals: 2, domainMax: 3.0 },
];

const tooltipStyle = {
  background: "var(--tooltip-bg)",
  border: "1px solid var(--tooltip-border)",
  borderRadius: 8,
  fontSize: 11,
  color: "var(--tooltip-text)",
};

export function ScienceView() {
  const { state } = useSimulation();

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Block 1: Hardware & BOM */}
      <section className="surface p-6">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-5">
          Hardware &amp; Bill of Materials
        </h2>
        <div className="grid sm:grid-cols-2 gap-x-8 gap-y-5">
          {SUBSYSTEMS.map((sub) => (
            <div
              key={sub.id}
              className="border-l border-zinc-200 dark:border-zinc-800 pl-4"
            >
              <h3 className="text-sm font-semibold text-zinc-950 dark:text-zinc-50">
                {sub.title.replace(/^\d+\.\s*/, "")}
              </h3>
              <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {sub.description}
              </p>
              <p className="mt-1.5 text-[0.68rem] text-zinc-500 dark:text-zinc-400 leading-relaxed">
                {sub.materials.join(" · ")}
              </p>
            </div>
          ))}
        </div>
        <div className="mt-5 p-3 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900 rounded-lg">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-red-600 dark:text-red-400 mt-0.5 flex-shrink-0" />
            <div>
              <h3 className="text-xs font-semibold text-red-700 dark:text-red-400 mb-0.5">
                PVC Exclusion — Safety Critical
              </h3>
              <p className="text-[0.7rem] text-red-700/90 dark:text-red-300 leading-relaxed">
                PVC is strictly prohibited. Dechlorination releases corrosive HCl gas at{" "}
                {OPERATING_ENVELOPE.pvcHclRangeC[0]}–{OPERATING_ENVELOPE.pvcHclRangeC[1]} °C.
                Safety interlock halts heating at {OPERATING_ENVELOPE.pvcInterlockTempC} °C.
              </p>
            </div>
          </div>
        </div>
      </section>

      <div className="section-divider" />

      {/* Block 2: Distillation Cuts & Upgrading Roadmap */}
      <section className="surface p-6">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-5">
          Fractional Distillation &amp; Fuel Upgrading
        </h2>

        <div className="grid sm:grid-cols-3 gap-5">
          {Object.values(DISTILLATION_CUTS).map((cut) => (
            <div
              key={cut.id}
              className="border-t border-zinc-200 dark:border-zinc-800 pt-3"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-zinc-950 dark:text-zinc-50">
                  {cut.label}
                </span>
                <span className="font-mono text-[0.65rem] text-zinc-500 dark:text-zinc-400">
                  {cut.carbonRange}
                </span>
              </div>
              <div className="mt-1 font-mono text-[0.7rem] text-zinc-500 dark:text-zinc-400">
                {cut.tempWindow[0]}–{cut.tempWindow[1]} °C · ASTM D86 / D2887
              </div>
              <p className="mt-1.5 text-[0.7rem] text-zinc-600 dark:text-zinc-400 leading-relaxed">
                {cut.description}
              </p>
              {cut.recyclable && (
                <span className="mt-2 pill pill-zinc">Recyclable — secondary cracking</span>
              )}
            </div>
          ))}
        </div>

        <div className="mt-7 pt-5 border-t border-zinc-100 dark:border-zinc-800/60">
          <h3 className="text-[0.68rem] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-3">
            4-Stage Fuel Upgrading Roadmap — Future Work
          </h3>
          <ol className="grid sm:grid-cols-4 gap-4">
            {REFINEMENT_STAGES.map((stage) => (
              <li key={stage.stage}>
                <div className="font-mono text-[0.65rem] text-zinc-400 dark:text-zinc-500">
                  0{stage.stage}
                </div>
                <div className="mt-0.5 text-xs font-semibold text-zinc-950 dark:text-zinc-50">
                  {stage.title}
                </div>
                <p className="mt-1 text-[0.68rem] text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  {stage.description}
                </p>
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-6 pt-4 border-t border-zinc-100 dark:border-zinc-800/60">
          <div className="text-[0.68rem] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Current simulated cut split · {state.feedstockId} (share of liquid oil)
          </div>
          <div className="mt-3 grid grid-cols-3 gap-4">
            {[
              { label: "Gasoline (C5–C10)", value: state.gasolineCut },
              { label: "Diesel / Jet (C10–C22)", value: state.dieselJetCut },
              { label: "Heavy Wax (C22+)", value: state.heavyWaxCut },
            ].map((item) => (
              <div key={item.label}>
                <div className="text-[0.65rem] text-zinc-500 dark:text-zinc-400">
                  {item.label}
                </div>
                <div className="mt-0.5 font-mono tabular-nums text-base font-semibold text-zinc-950 dark:text-zinc-50">
                  {(item.value * 100).toFixed(0)}
                  <span className="text-[0.65rem] font-normal text-zinc-400 dark:text-zinc-500">
                    {" "}
                    %
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <div className="section-divider" />

      {/* Block 3: ASTM Compliance Table */}
      <section className="surface p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-1">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            ASTM Compliance — All Future Work
          </h2>
          <span className="pill pill-amber">Future Work</span>
        </div>
        <p className="text-[0.7rem] text-zinc-600 dark:text-zinc-400 mb-4">
          Not yet conducted — pending laboratory facilities. Raw pyrolysis oil is not
          vehicle-ready.
        </p>
        <div className="overflow-x-auto scrollbar-thin">
          <table className="min-table min-w-[560px]">
            <thead>
              <tr>
                <th>Test</th>
                <th>Standard</th>
                <th>Status</th>
                <th>Note</th>
              </tr>
            </thead>
            <tbody>
              {ASTM_TESTS.map((test) => (
                <tr key={test.id}>
                  <td className="font-medium text-zinc-950 dark:text-zinc-50 whitespace-nowrap">
                    {test.name}
                  </td>
                  <td className="font-mono text-[0.7rem] text-zinc-500 dark:text-zinc-400 whitespace-nowrap">
                    {test.standard}
                  </td>
                  <td>
                    <span className="pill pill-amber">Future Work</span>
                  </td>
                  <td className="text-[0.7rem] text-zinc-500 dark:text-zinc-400">
                    {test.note}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <div className="section-divider" />

      {/* Block 4: Literature Benchmark Comparison */}
      <section className="surface p-6">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-4">
          Literature Benchmark Comparison
        </h2>
        <BenchmarkChart state={state} />
      </section>
    </div>
  );
}

/* --------------------------- Benchmark Chart --------------------------- */

interface BenchmarkRow {
  name: string;
  value: number;
  display: string;
  highlight?: boolean;
}

function buildRows(
  metric: MetricKey,
  state: ReturnType<typeof useSimulation>["state"],
  meta: (typeof METRICS)[number]
): BenchmarkRow[] {
  const gasoline = FUEL_BENCHMARKS.find((f) => f.id === "gasoline")!;
  const diesel = FUEL_BENCHMARKS.find((f) => f.id === "diesel")!;

  const raw: Array<{ name: string; value: number; highlight?: boolean }> = [];

  switch (metric) {
    case "yield":
      raw.push(
        { name: "P2P simulated", value: state.oilFraction * 100, highlight: true },
        { name: "HDPE baseline", value: FEEDSTOCK_DATA.HDPE.liquidYieldBaseline },
        { name: "PP baseline", value: FEEDSTOCK_DATA.PP.liquidYieldBaseline },
        { name: "LDPE baseline", value: FEEDSTOCK_DATA.LDPE.liquidYieldBaseline },
        { name: "Mixed baseline", value: FEEDSTOCK_DATA.MIXED.liquidYieldBaseline }
      );
      break;
    case "calorific":
      raw.push(
        { name: "P2P simulated", value: state.calorificValueMJPerKg, highlight: true },
        { name: "Gasoline", value: gasoline.calorificValue },
        { name: "Diesel (EN 590)", value: diesel.calorificValue },
        { name: "Literature min", value: CALORIFIC_VALUE_RANGE_MJ_PER_KG.min },
        { name: "Literature max", value: CALORIFIC_VALUE_RANGE_MJ_PER_KG.max }
      );
      break;
    case "density":
      raw.push(
        { name: "P2P simulated", value: state.oilDensity, highlight: true },
        { name: "Gasoline", value: gasoline.density },
        { name: "Diesel (EN 590)", value: diesel.density },
        { name: "HDPE oil", value: FEEDSTOCK_DATA.HDPE.density },
        { name: "LDPE oil", value: FEEDSTOCK_DATA.LDPE.density }
      );
      break;
    case "viscosity":
      raw.push(
        { name: "P2P sim (60 °C)", value: state.oilViscosity, highlight: true },
        { name: "Gasoline (40 °C)", value: gasoline.viscosity },
        { name: "Diesel EN 590 (40 °C)", value: diesel.viscosity },
        { name: "HDPE oil (60 °C)", value: FEEDSTOCK_DATA.HDPE.viscosity },
        { name: "PP oil (60 °C)", value: FEEDSTOCK_DATA.PP.viscosity }
      );
      break;
  }

  return raw.map((row) => ({
    ...row,
    display: row.value.toFixed(meta.decimals),
  }));
}

function BenchmarkChart({
  state,
}: {
  state: ReturnType<typeof useSimulation>["state"];
}) {
  const [metric, setMetric] = useState<MetricKey>("yield");
  const meta = METRICS.find((m) => m.key === metric)!;
  const rows = buildRows(metric, state, meta);

  return (
    <div>
      <div className="segmented flex-wrap mb-3" role="tablist" aria-label="Benchmark metric">
        {METRICS.map((m) => (
          <button
            key={m.key}
            role="tab"
            aria-selected={metric === m.key}
            onClick={() => setMetric(m.key)}
            className={cn(
              "segment",
              metric === m.key ? "segment-active" : "segment-inactive"
            )}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="h-[230px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={rows}
            layout="vertical"
            margin={{ top: 4, right: 44, bottom: 4, left: 8 }}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              stroke="var(--chart-grid)"
              horizontal={false}
            />
            <XAxis
              type="number"
              domain={[0, meta.domainMax]}
              tick={{ fontSize: 9, fill: "var(--chart-muted)" }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              type="category"
              dataKey="name"
              width={112}
              tick={{ fontSize: 9, fill: "var(--chart-muted)" }}
              axisLine={false}
              tickLine={false}
            />
            <Tooltip
              cursor={{ fill: "var(--chart-soft)" }}
              contentStyle={tooltipStyle}
              labelStyle={{ color: "var(--tooltip-muted)" }}
              itemStyle={{ color: "var(--tooltip-text)" }}
            />
            <Bar dataKey="value" name={meta.unit} barSize={14} radius={[0, 3, 3, 0]} isAnimationActive={false}>
              {rows.map((row) => (
                <Cell
                  key={row.name}
                  fill={row.highlight ? "var(--chart-ink)" : "var(--chart-muted)"}
                />
              ))}
              <LabelList
                dataKey="display"
                position="right"
                fill="var(--chart-ink)"
                fontSize={10}
              />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <p className="mt-3 text-[0.65rem] text-zinc-500 dark:text-zinc-400 leading-relaxed">
        Unit: {meta.unit}. Dark bar = live P2P physics simulation; grey bars = locked literature
        baselines and commercial fuel benchmarks. Simulated oil values update with the simulator
        (viscosity at 60 °C; commercial viscosity benchmarks at 40 °C).
      </p>

      <div className="mt-4 pt-4 border-t border-zinc-100 dark:border-zinc-800/60">
        <h3 className="text-[0.68rem] font-semibold uppercase tracking-wider text-zinc-950 dark:text-zinc-50 mb-2">
          Key Literature Sources
        </h3>
        <ul className="text-[0.7rem] text-zinc-600 dark:text-zinc-400 space-y-1 list-disc list-inside">
          <li>PMC9823855 — Plastic pyrolysis yields &amp; kinetics</li>
          <li>PMC11541461 — PVC dechlorination &amp; HCl evolution</li>
          <li>ASTM D86 / D2887 — Distillation cut windows</li>
          <li>Kerone / EPA 2026 — ZVS induction pyrolysis guidelines</li>
        </ul>
      </div>
    </div>
  );
}
