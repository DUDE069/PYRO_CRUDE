/**
 * src/components/ReportView.tsx
 * VIEW 3 — /report: Official Write-Up & Judge Viva Q&A (editorial reading layout).
 * All metadata and scientific statements come from locked constants.
 */

import { useState, useMemo, type ReactNode } from "react";
import {
  PROJECT_METADATA,
  FEEDSTOCK_DATA,
  OPERATING_ENVELOPE,
  CALORIFIC_VALUE_RANGE_MJ_PER_KG,
  ASTM_TESTS,
  REFINEMENT_STAGES,
  ENERGY_ARCHITECTURE,
} from "../data/verifiedScienceData";
import {
  ChevronDown,
  ChevronUp,
  Search,
  AlertTriangle,
  BookOpen,
  HelpCircle,
} from "lucide-react";
import { cn } from "../lib/utils";

type ReportTab = "writeup" | "viva";
type VivaCategory = "All" | "Energy" | "Safety" | "Fuel" | "Validation";

interface VivaItem {
  category: Exclude<VivaCategory, "All">;
  question: string;
  answer: string;
}

const VIVA_ITEMS: VivaItem[] = [
  {
    category: "Energy",
    question: "What is the primary energy architecture of the P2P reactor?",
    answer:
      "Solar PV panels charge a battery bank, which powers a ZVS (Zero-Voltage-Switching) resonant induction driver. The induction coil heats the double-wall reactor vessel electromagnetically. This is the PRIMARY energy path. A Nichrome resistance-heating element appears in the schematic for engineering comparison only — it is not the selected design.",
  },
  {
    category: "Safety",
    question: "Why is PVC prohibited? What happens at 250 °C?",
    answer:
      "PVC undergoes dechlorination at 250–350 °C, releasing corrosive HCl gas that attacks stainless steel, the condenser, vacuum pump and check valve, and contaminates the oil with chlorinated compounds. A hard interlock halts heating at 250 °C if PVC is detected. PVC is strictly excluded from feedstock.",
  },
  {
    category: "Fuel",
    question: "What is the calorific value range of the pyrolysis oil?",
    answer: `Literature range: ${CALORIFIC_VALUE_RANGE_MJ_PER_KG.min}–${CALORIFIC_VALUE_RANGE_MJ_PER_KG.max} MJ/kg. Gasoline is 45.8 MJ/kg and EN 590 diesel is 45.5 MJ/kg, so the oil is energetically comparable — but it is NOT vehicle-ready because of high unsaturated olefins (C=C) that form gum and varnish.`,
  },
  {
    category: "Fuel",
    question: "Explain the fractional distillation cuts.",
    answer:
      "Three cuts per ASTM D86/D2887: gasoline C5–C10 at 30–200 °C; diesel/jet C10–C22 at 180–360 °C; heavy wax C22+ above 360 °C. Heavy wax is recyclable for secondary cracking to raise liquid yield.",
  },
  {
    category: "Energy",
    question: "What happens above 550 °C? Why is over-cracking a concern?",
    answer:
      "Above 550 °C secondary cracking of primary vapours shifts the product from liquid (C5+) toward non-condensable gas (C1–C4 and hydrogen). Liquid yield falls and gas yield rises, so the optimal window for maximum liquid is 500–550 °C.",
  },
  {
    category: "Validation",
    question: "Have ASTM tests or engine trials been conducted?",
    answer:
      "No. All ASTM tests (octane/cetane, sulphur, flash point, viscosity, oxidation stability, cloud point/CFPP) and all engine trials are marked 'Not Yet Conducted — Future Work (Pending Lab Facilities)'. Raw oil requires distillation, NaOH de-acidification, stabilization and full ASTM compliance before any engine use.",
  },
  {
    category: "Safety",
    question: "What is the reactor pressure and how is oxygen excluded?",
    answer:
      "Cracking pressure is 105–135 kPa absolute (0.05–0.35 bar gauge). Before heating, a vacuum pump purges O₂ down to 15–20 kPa absolute, and a one-way check valve prevents air backflow. A slight positive pressure maintains the inert atmosphere.",
  },
  {
    category: "Fuel",
    question: "What are the liquid yields for HDPE, PP, LDPE and mixed plastics?",
    answer:
      "Literature baselines (PMC9823855): HDPE 82.2% (65.8–82.2%), PP 61.8% (61.8–75.0%), LDPE 58.0% (58.0–77.7%), mixed ~67.3% (58.0–82.2%). The simulation uses these as baseline yields at 500–550 °C and adjusts for over-cracking above 550 °C.",
  },
  {
    category: "Energy",
    question: "How does the ZVS induction heating work?",
    answer:
      "A ZVS resonant driver operates at 20–50 kHz and couples electromagnetically to the reactor vessel with no contact. Efficiency is above 90%, with precise temperature control by power/frequency modulation. It is powered by the solar PV and battery bank.",
  },
  {
    category: "Fuel",
    question: "What is the 4-stage upgrading roadmap?",
    answer:
      "Stage 1: fractional distillation into gasoline, diesel/jet and heavy-wax cuts. Stage 2: NaOH de-acidification to neutralize organic acids. Stage 3: antioxidant stabilization to suppress gum/varnish from C=C olefins. Stage 4: full ASTM compliance testing — all Future Work.",
  },
  {
    category: "Energy",
    question: "Why does the schematic show a Nichrome element if induction is used?",
    answer:
      "Engineering transparency. The reactor cross-section illustrates both options: ZVS induction heating (primary, selected design) and Nichrome resistance heating (comparison). The selected design is solar-driven ZVS induction.",
  },
  {
    category: "Safety",
    question: "What safety interlocks exist besides PVC?",
    answer:
      "PVC interlock at 250 °C (HCl) is primary. Additional: 600 °C maximum reactor temperature, 135 kPa absolute pressure relief, vacuum purge below 1% O₂ before heating, one-way check valve preventing air ingress, and induction-driver over-temperature protection.",
  },
  {
    category: "Validation",
    question: "Is the pyrolysis oil ready for vehicles?",
    answer:
      "No. Raw pyrolysis oil contains high unsaturated olefins (C=C, over 25% alpha-olefins from HDPE, iso-olefins from PP) that polymerize into gum and varnish, and its flash point is typically below 30 °C. It requires distillation, NaOH wash, stabilization and full ASTM compliance — all Future Work. This is a research demonstration, not a finished fuel product.",
  },
  {
    category: "Validation",
    question: "What literature backs the simulation constants?",
    answer:
      "PMC9823855 (pyrolysis yields and kinetics), PMC11541461 (PVC dechlorination and HCl), ASTM D86/D2887 (distillation cuts) and Kerone/EPA 2026 (induction pyrolysis guidance). All constants live in verifiedScienceData.ts, are locked, and every gauge is labelled as literature-backed physics simulation, not physical sensor data.",
  },
];

export function ReportView() {
  const [tab, setTab] = useState<ReportTab>("writeup");

  return (
    <div className="max-w-3xl mx-auto">
      {/* 2-pill toggle */}
      <div className="flex items-center justify-between gap-3 mb-8">
        <div className="segmented" role="tablist" aria-label="Report sections">
          <button
            role="tab"
            aria-selected={tab === "writeup"}
            onClick={() => setTab("writeup")}
            className={cn(
              "segment inline-flex items-center gap-1.5",
              tab === "writeup" ? "segment-active" : "segment-inactive"
            )}
          >
            <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
            Project Write-Up
          </button>
          <button
            role="tab"
            aria-selected={tab === "viva"}
            onClick={() => setTab("viva")}
            className={cn(
              "segment inline-flex items-center gap-1.5",
              tab === "viva" ? "segment-active" : "segment-inactive"
            )}
          >
            <HelpCircle className="w-3.5 h-3.5" aria-hidden="true" />
            Judge Viva Q&amp;A
          </button>
        </div>
        <span className="hidden sm:inline font-mono text-[0.65rem] text-zinc-400 dark:text-zinc-500">
          RSBVP 2026–2027
        </span>
      </div>

      {tab === "writeup" ? <WriteUpTab /> : <VivaTab />}
    </div>
  );
}

/* ------------------------------- Write-Up ------------------------------- */

function WriteUpTab() {
  return (
    <article className="space-y-8">
      <header>
        <div className="text-[0.65rem] font-medium uppercase tracking-[0.18em] text-zinc-400 dark:text-zinc-500 mb-2">
          Official Report · {PROJECT_METADATA.event}
        </div>
        <h1 className="text-2xl sm:text-3xl font-semibold text-zinc-950 dark:text-zinc-50 tracking-tight text-balance">
          {PROJECT_METADATA.title}
        </h1>
        <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400">
          A literature-backed digital twin of a solar-powered plastic pyrolysis reactor.
        </p>
      </header>

      {/* Metadata key-value list */}
      <section className="surface p-6">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-4">
          Project Metadata
        </h2>
        <dl className="grid sm:grid-cols-2 gap-x-8 gap-y-3 text-sm">
          <Meta
            label="Participant"
            value={`${PROJECT_METADATA.participant}, ${PROJECT_METADATA.class}`}
          />
          <Meta
            label="School"
            value={`${PROJECT_METADATA.school}, ${PROJECT_METADATA.location} (PIN ${PROJECT_METADATA.pin})`}
          />
          <Meta
            label="Guide Teachers"
            value={PROJECT_METADATA.guideTeachers.join(" & ")}
          />
          <Meta label="Organizer" value={PROJECT_METADATA.organizer} />
          <Meta label="Theme" value={PROJECT_METADATA.theme} />
          <Meta label="Sub-Theme" value={PROJECT_METADATA.subTheme} />
        </dl>
      </section>

      <Prose title="Abstract">
        <p>
          The <strong>Plastic to Pyrolytic Fuel (P2P)</strong> project presents a virtual digital
          twin of a solar-powered plastic pyrolysis reactor that converts waste polyolefins into
          pyrolysis oil. A <strong>Solar PV + battery</strong> system powers{" "}
          <strong>ZVS electromagnetic induction heating</strong> as the primary energy
          architecture. A double-wall reactor operates at 500–600 °C under slight positive
          pressure with vacuum O₂ purge. PVC is strictly prohibited, with a safety interlock at
          250 °C because HCl evolves between 250–350 °C. Fractional distillation separates
          vapours into gasoline (C5–C10), diesel/jet (C10–C22) and heavy wax (C22+). All ASTM
          tests and engine trials are marked{" "}
          <em>Not Yet Conducted — Future Work (Pending Lab Facilities)</em>. The raw oil is not
          vehicle-ready: its high unsaturated olefin content requires NaOH de-acidification,
          stabilization and full ASTM compliance.
        </p>
      </Prose>

      <Prose title="Operating Envelope">
        <ul className="space-y-1.5 list-disc list-inside marker:text-zinc-300 dark:marker:text-zinc-600">
          <li>
            Temperature range {OPERATING_ENVELOPE.tempMin}–{OPERATING_ENVELOPE.tempMax} °C;
            melting begins {OPERATING_ENVELOPE.meltingBeginC} °C.
          </li>
          <li>
            Cracking onset {OPERATING_ENVELOPE.crackingOnsetC} °C, full cracking{" "}
            {OPERATING_ENVELOPE.crackingFullC} °C, optimal window{" "}
            {OPERATING_ENVELOPE.crackingWindow[0]}–{OPERATING_ENVELOPE.crackingWindow[1]} °C.
          </li>
          <li>
            Over-cracking threshold {OPERATING_ENVELOPE.overCrackingThresholdC} °C — gas
            fraction rises above this point.
          </li>
          <li>
            Cracking pressure {OPERATING_ENVELOPE.pressureMinKPa}–
            {OPERATING_ENVELOPE.pressureMaxKPa} kPa absolute; vacuum purge{" "}
            {OPERATING_ENVELOPE.vacuumPurgePressureKPa[0]}–
            {OPERATING_ENVELOPE.vacuumPurgePressureKPa[1]} kPa absolute.
          </li>
          <li>
            Calorific value range {CALORIFIC_VALUE_RANGE_MJ_PER_KG.min}–
            {CALORIFIC_VALUE_RANGE_MJ_PER_KG.max} MJ/kg.
          </li>
        </ul>
      </Prose>

      <Prose title="Feedstocks">
        <ul className="space-y-1.5 list-disc list-inside marker:text-zinc-300 dark:marker:text-zinc-600">
          {Object.values(FEEDSTOCK_DATA).map((f) => (
            <li key={f.id}>
              <strong>{f.name}</strong> ({f.formula}) —{" "}
              {f.prohibited ? (
                <span className="text-red-700 dark:text-red-400">
                  PROHIBITED. HCl evolution {OPERATING_ENVELOPE.pvcHclRangeC[0]}–
                  {OPERATING_ENVELOPE.pvcHclRangeC[1]} °C, interlock at{" "}
                  {OPERATING_ENVELOPE.pvcInterlockTempC} °C.
                </span>
              ) : (
                <>
                  liquid yield {f.liquidYieldBaseline}% ({f.liquidYieldRange[0]}–
                  {f.liquidYieldRange[1]}%), density {f.density} g/mL, viscosity {f.viscosity}{" "}
                  cSt ({f.viscosityTempC} °C), CV {f.calorificValue} MJ/kg.
                </>
              )}
            </li>
          ))}
        </ul>
      </Prose>

      <Prose title="Safety Interlocks">
        <ul className="space-y-1.5 list-disc list-inside marker:text-zinc-300 dark:marker:text-zinc-600">
          <li>
            <strong>PVC interlock</strong> — heating halts at{" "}
            {OPERATING_ENVELOPE.pvcInterlockTempC} °C (HCl evolution{" "}
            {OPERATING_ENVELOPE.pvcHclRangeC[0]}–{OPERATING_ENVELOPE.pvcHclRangeC[1]} °C).
          </li>
          <li>
            <strong>Oxygen exclusion</strong> — vacuum purge to{" "}
            {OPERATING_ENVELOPE.vacuumPurgePressureKPa[0]}–
            {OPERATING_ENVELOPE.vacuumPurgePressureKPa[1]} kPa absolute, one-way check valve
            prevents backflow.
          </li>
          <li>
            <strong>Pressure relief</strong> — cracking held at {OPERATING_ENVELOPE.pressureMinKPa}–
            {OPERATING_ENVELOPE.pressureMaxKPa} kPa absolute.
          </li>
          <li>
            <strong>Thermal limit</strong> — maximum reactor temperature{" "}
            {OPERATING_ENVELOPE.tempMax} °C.
          </li>
        </ul>
      </Prose>

      <Prose title="Energy Architecture">
        <p>{ENERGY_ARCHITECTURE.primary}</p>
        <p className="text-zinc-500 dark:text-zinc-400">{ENERGY_ARCHITECTURE.transparentNote}</p>
      </Prose>

      <Prose title="Limitations & Future Work">
        <p>
          This is a literature-backed physics simulation, not a physical sensor dataset. No
          laboratory experiments, ASTM compliance tests or engine trials have been conducted.
          The raw pyrolysis oil is not engine-ready. Required future work:
        </p>
        <ol className="space-y-1.5 list-decimal list-inside marker:text-zinc-400 dark:marker:text-zinc-500">
          {REFINEMENT_STAGES.map((s) => (
            <li key={s.stage}>
              <strong>{s.title}</strong> — {s.description}
            </li>
          ))}
        </ol>
        <div className="p-3 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 rounded-lg">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-600 dark:text-amber-400 mt-0.5 flex-shrink-0" />
            <p className="text-[0.75rem] text-amber-800 dark:text-amber-300 leading-relaxed">
              All {ASTM_TESTS.length} ASTM test groups (octane/cetane, sulphur, flash point,
              viscosity, oxidation stability, cloud point/CFPP) remain{" "}
              <strong>Not Yet Conducted — Future Work (Pending Lab Facilities)</strong>.
            </p>
          </div>
        </div>
      </Prose>

      <Prose title="References">
        <ul className="space-y-1 text-[0.78rem] font-mono text-zinc-500 dark:text-zinc-400">
          <li>PMC9823855 — Plastic pyrolysis yields &amp; kinetics</li>
          <li>PMC11541461 — PVC dechlorination &amp; HCl evolution</li>
          <li>ASTM D86 / D2887 — Distillation cuts</li>
          <li>ASTM D2699 / D2700 / D613 / D5453 / D93 / D445 / D525 / D2274 / D2500 / D6371</li>
          <li>Kerone / EPA 2026 — Induction pyrolysis guidance</li>
        </ul>
      </Prose>
    </article>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[0.65rem] uppercase tracking-wider text-zinc-500 dark:text-zinc-400 font-medium">
        {label}
      </dt>
      <dd className="mt-0.5 text-zinc-950 dark:text-zinc-50 leading-snug">{value}</dd>
    </div>
  );
}

function Prose({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2 className="text-lg font-semibold text-zinc-950 dark:text-zinc-50 tracking-tight mb-2">
        {title}
      </h2>
      <div className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed space-y-2">
        {children}
      </div>
    </section>
  );
}

/* --------------------------------- Viva --------------------------------- */

const CATEGORIES: VivaCategory[] = ["All", "Energy", "Safety", "Fuel", "Validation"];

function VivaTab() {
  const [category, setCategory] = useState<VivaCategory>("All");
  const [query, setQuery] = useState("");
  const [openQuestion, setOpenQuestion] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return VIVA_ITEMS.filter((item) => {
      const matchCat = category === "All" || item.category === category;
      const matchQ =
        q.length === 0 ||
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [category, query]);

  return (
    <div className="space-y-5">
      {/* Search */}
      <div className="relative">
        <Search
          className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400"
          aria-hidden="true"
        />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search questions and answers…"
          aria-label="Search judge viva questions"
          className="w-full pl-10 pr-4 py-2.5 text-sm rounded-lg bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 text-zinc-950 dark:text-zinc-50 placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-zinc-300 dark:focus:ring-zinc-700"
        />
      </div>

      {/* Category filters */}
      <div className="flex flex-wrap items-center gap-2">
        {CATEGORIES.map((c) => (
          <button
            key={c}
            onClick={() => setCategory(c)}
            aria-pressed={category === c}
            className={cn(
              "filter-pill",
              category === c ? "filter-pill-active" : "filter-pill-inactive"
            )}
          >
            {c}
          </button>
        ))}
        <span className="ml-auto text-[0.65rem] font-mono text-zinc-400 dark:text-zinc-500">
          {filtered.length} / {VIVA_ITEMS.length}
        </span>
      </div>

      {/* Accordion */}
      <div className="surface px-2 divide-y divide-zinc-100 dark:divide-zinc-800/60">
        {filtered.length === 0 ? (
          <p className="py-10 text-center text-sm text-zinc-500 dark:text-zinc-400">
            No questions match your search.
          </p>
        ) : (
          filtered.map((item) => {
            const isOpen = openQuestion === item.question;
            return (
              <div key={item.question} className="accordion-item">
                <button
                  onClick={() => setOpenQuestion(isOpen ? null : item.question)}
                  className="accordion-header"
                  aria-expanded={isOpen}
                >
                  <span className="flex items-start gap-2.5">
                    <span className="mt-0.5 px-1.5 py-0.5 rounded text-[0.58rem] font-mono uppercase tracking-wider bg-zinc-100 dark:bg-zinc-800 text-zinc-500 dark:text-zinc-400 flex-shrink-0">
                      {item.category}
                    </span>
                    <span className="leading-snug">{item.question}</span>
                  </span>
                  {isOpen ? (
                    <ChevronUp
                      className="w-4 h-4 flex-shrink-0 text-zinc-400 mt-0.5"
                      aria-hidden="true"
                    />
                  ) : (
                    <ChevronDown
                      className="w-4 h-4 flex-shrink-0 text-zinc-400 mt-0.5"
                      aria-hidden="true"
                    />
                  )}
                </button>
                {isOpen && <div className="accordion-content pl-[4.25rem]">{item.answer}</div>}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
