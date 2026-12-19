/**
 * src/data/verifiedScienceData.ts
 * 
 * LOCKED GROUND-TRUTH SCIENTIFIC CONSTANTS — IMMUTABLE.
 * 
 * These values are sourced from peer-reviewed literature (PMC9823855, PMC11541461,
 * Kerone/EPA 2026, ASTM D86/D2887) and the RSBVP 2026–2027 project write-up.
 * 
 * STRICT SCIENTIFIC INTEGRITY RULES:
 * 1. NEVER fabricate experimental lab results. All ASTM tests and engine trials
 *    MUST be marked "Not Yet Conducted — Future Work (Pending Lab Facilities)".
 * 2. NEVER claim raw pyrolysis oil is ready for vehicles. It contains high
 *    unsaturated olefins (C=C) that form gum/varnish and requires fractional
 *    distillation, NaOH de-acidification, stabilization, and ASTM compliance testing.
 * 3. Label every simulated gauge with: "LITERATURE-BACKED PHYSICS SIMULATION
 *    (DIGITAL TWIN — NOT PHYSICAL SENSOR DATA)".
 * 
 * DO NOT CHANGE OR FABRICATE VALUES BELOW.
 */

// ============================================================================
// EVENT / PROJECT METADATA (LOCKED — VERBATIM FROM RSBVP WRITE-UP)
// ============================================================================

export const PROJECT_METADATA = {
  event: "Rajya Stariya Bal Vaigyanik Pradarshani (RSBVP) 2026–2027",
  organizer: "Kendriya Vidyalaya Sangathan, Guwahati Region",
  theme: "Science, Technology and Innovation for a Sustainable and Viksit Bharat",
  subTheme: "Green Energy and Environmental Conservation",
  title: "Plastic to Pyrolytic Fuel (P2P)",
  participant: "Meena Kumari",
  class: "Class 11th",
  school: "Kendriya Vidyalaya Goalpara",
  location: "Goalpara, Assam",
  pin: "783101",
  guideTeachers: ["Mr. Praveen Chakraborty", "Mr. Govind Ram Meena"],
} as const;

// ============================================================================
// SIMULATION DISCLAIMER (LOCKED — DISPLAYED ON EVERY SIMULATED GAUGE)
// ============================================================================

export const SIM_DISCLAIMER =
  "LITERATURE-BACKED PHYSICS SIMULATION (DIGITAL TWIN — NOT PHYSICAL SENSOR DATA)";

// ============================================================================
// CALORIFIC VALUE RANGE (LOCKED — WRITE-UP)
// ============================================================================

export const CALORIFIC_VALUE_RANGE_MJ_PER_KG = { min: 41.3, max: 46.8 };

// ============================================================================
// FEEDSTOCK LITERATURE BASELINES (LOCKED — PMC9823855, PMC11541461)
// Each feedstock maps to its fractional-distillation cut temperature window.
// ============================================================================

export type FeedstockId = "HDPE" | "LDPE" | "PP" | "MIXED" | "PVC";

export interface FeedstockData {
  id: FeedstockId;
  name: string;
  formula: string;
  // Literature liquid-yield baseline (%) and observed range (%)
  liquidYieldBaseline: number;
  liquidYieldRange: [number, number];
  density: number; // g/mL at reference temp
  viscosity: number; // cSt at reference temp
  viscosityTempC: number;
  calorificValue: number; // MJ/kg
  distillationWindow: [number, number]; // °C
  distillationLabel: string;
  prohibited: boolean;
  prohibitionReason?: string;
  interlockTempC?: number; // temp at which safety interlock halts heating
}

export const FEEDSTOCK_DATA: Record<FeedstockId, FeedstockData> = {
  HDPE: {
    id: "HDPE",
    name: "High-Density Polyethylene",
    formula: "(C₂H₄)ₙ",
    liquidYieldBaseline: 82.2,
    liquidYieldRange: [65.8, 82.2],
    density: 0.78,
    viscosity: 1.60,
    viscosityTempC: 60,
    calorificValue: 45.9,
    distillationWindow: [30, 200], // Gasoline cut C5–C10
    distillationLabel: "Gasoline cut (C5–C10): 30–200 °C",
    prohibited: false,
  },
  LDPE: {
    id: "LDPE",
    name: "Low-Density Polyethylene",
    formula: "(C₂H₄)ₙ",
    liquidYieldBaseline: 58.0,
    liquidYieldRange: [58.0, 77.7],
    density: 0.70,
    viscosity: 1.41,
    viscosityTempC: 60,
    calorificValue: 46.2,
    distillationWindow: [30, 200], // Gasoline cut C5–C10
    distillationLabel: "Gasoline cut (C5–C10): 30–200 °C",
    prohibited: false,
  },
  PP: {
    id: "PP",
    name: "Polypropylene",
    formula: "(C₃H₆)ₙ",
    liquidYieldBaseline: 61.8,
    liquidYieldRange: [61.8, 75.0],
    density: 0.75,
    viscosity: 1.58,
    viscosityTempC: 60,
    calorificValue: 46.2,
    distillationWindow: [30, 200], // Gasoline cut C5–C10
    distillationLabel: "Gasoline cut (C5–C10): 30–200 °C",
    prohibited: false,
  },
  MIXED: {
    id: "MIXED",
    name: "Mixed Plastic Waste (HDPE/LDPE/PP)",
    formula: "Mixed polyolefins",
    liquidYieldBaseline: 67.3, // literature-backed blended estimate
    liquidYieldRange: [58.0, 82.2],
    density: 0.74,
    viscosity: 1.53,
    viscosityTempC: 60,
    calorificValue: 46.1,
    distillationWindow: [30, 360], // spans gasoline + diesel/jet cuts
    distillationLabel: "Mixed cut (C5–C22): 30–360 °C",
    prohibited: false,
  },
  PVC: {
    id: "PVC",
    name: "Polyvinyl Chloride",
    formula: "(C₂H₃Cl)ₙ",
    liquidYieldBaseline: 0,
    liquidYieldRange: [0, 0],
    density: 0,
    viscosity: 0,
    viscosityTempC: 0,
    calorificValue: 0,
    distillationWindow: [0, 0],
    distillationLabel: "PROHIBITED — do not process",
    prohibited: true,
    prohibitionReason:
      "Dechlorination releases corrosive HCl gas at 250–350 °C. Triggers safety " +
      "interlock shutdown. PVC is strictly excluded from the reactor.",
    interlockTempC: 250,
  },
} as const;

// ============================================================================
// COMMERCIAL FUEL BENCHMARKS (LOCKED)
// ============================================================================

export interface FuelBenchmark {
  id: string;
  name: string;
  density: number; // g/mL
  viscosity: number; // cSt
  viscosityTempC: number;
  flashPoint?: string; // e.g. ">55 °C"
  calorificValue: number; // MJ/kg
  notes?: string;
}

export const FUEL_BENCHMARKS: FuelBenchmark[] = [
  {
    id: "gasoline",
    name: "Gasoline",
    density: 0.74,
    viscosity: 1.70,
    viscosityTempC: 40,
    calorificValue: 45.8,
  },
  {
    id: "diesel",
    name: "Road Diesel (EN 590)",
    density: 0.83,
    viscosity: 2.61,
    viscosityTempC: 40,
    flashPoint: ">55 °C",
    calorificValue: 45.5,
  },
  {
    id: "rawPyrolysisOil",
    name: "Raw Plastic Pyrolysis Oil (unrefined)",
    density: 0,
    viscosity: 0,
    viscosityTempC: 0,
    flashPoint: "<30 °C (unsafe for unrefined handling / engine use)",
    calorificValue: 0,
    notes:
      "High alpha-olefin (>25 wt% HDPE) / iso-olefin (PP) content. Contains " +
      "high unsaturated olefins (C=C) that form gum/varnish. Requires fractional " +
      "distillation, NaOH de-acidification, stabilization, and ASTM compliance " +
      "testing before any engine use.",
  },
] as const;

// ============================================================================
// OPERATING ENVELOPE (LOCKED)
// ============================================================================

export const OPERATING_ENVELOPE = {
  // Reactor temperature bounds (°C)
  tempMin: 25,
  tempMax: 600,
  // Melting begins ~120–178 °C; cracking onset ~350–400 °C
  meltingBeginC: 120,
  meltingEndC: 178,
  crackingOnsetC: 350,
  crackingFullC: 400,
  // Recommended cracking window 500–600 °C
  crackingWindow: [500, 600] as [number, number],
  // Above 550 °C, non-condensable gas fraction increases
  overCrackingThresholdC: 550,
  // Pressure (kPa)
  ambientPressureKPa: 101.3,
  pressureMinKPa: 101.3,
  pressureMaxKPa: 135,
  pressureGaugeBarMin: 0.05,
  pressureGaugeBarMax: 0.35,
  // Vacuum O2 purge phase ~15–20 kPa abs
  vacuumPurgePressureKPa: [15, 20] as [number, number],
  // PVC interlock: HCl evolution 250–350 °C, heating halts at 250 °C
  pvcHclRangeC: [250, 350] as [number, number],
  pvcInterlockTempC: 250,
} as const;

// ============================================================================
// FRACTIONAL DISTILLATION CUTS (LOCKED — ASTM D86 / D2887)
// ============================================================================

export type DistillationCutId = "GASOLINE" | "DIESEL_JET" | "HEAVY_WAX";

export interface DistillationCut {
  id: DistillationCutId;
  label: string;
  carbonRange: string;
  tempWindow: [number, number]; // °C
  description: string;
  recyclable: boolean;
}

export const DISTILLATION_CUTS: Record<DistillationCutId, DistillationCut> = {
  GASOLINE: {
    id: "GASOLINE",
    label: "Gasoline Cut",
    carbonRange: "C5–C10",
    tempWindow: [30, 200],
    description: "Light hydrocarbons C5–C10, condensed 30–200 °C.",
    recyclable: false,
  },
  DIESEL_JET: {
    id: "DIESEL_JET",
    label: "Diesel / Jet Cut",
    carbonRange: "C10–C22",
    tempWindow: [180, 360],
    description: "Middle distillates C10–C22, condensed 180–360 °C.",
    recyclable: false,
  },
  HEAVY_WAX: {
    id: "HEAVY_WAX",
    label: "Heavy Waxes",
    carbonRange: "C22+",
    tempWindow: [360, 600],
    description: "Heavy waxes C22+, >360 °C; recyclable for secondary cracking.",
    recyclable: true,
  },
} as const;

// ============================================================================
// ASTM COMPLIANCE CATEGORIES (LOCKED — ALL FUTURE WORK)
// ============================================================================

export type AstmTestId =
  | "octane_cetane"
  | "sulphur"
  | "flash_point"
  | "viscosity"
  | "oxidation_stability"
  | "cloud_point_cfpp";

export interface AstmTest {
  id: AstmTestId;
  standard: string;
  name: string;
  status: "FUTURE_WORK";
  note: string;
}

export const ASTM_TESTS: AstmTest[] = [
  {
    id: "octane_cetane",
    standard: "ASTM D2699 / D2700 / D613",
    name: "Octane / Cetane Rating",
    status: "FUTURE_WORK",
    note: "Not Yet Conducted — Future Work (Pending Lab Facilities)",
  },
  {
    id: "sulphur",
    standard: "ASTM D5453",
    name: "Sulphur Content",
    status: "FUTURE_WORK",
    note: "Not Yet Conducted — Future Work (Pending Lab Facilities)",
  },
  {
    id: "flash_point",
    standard: "ASTM D93 / D56",
    name: "Flash Point",
    status: "FUTURE_WORK",
    note: "Not Yet Conducted — Future Work (Pending Lab Facilities)",
  },
  {
    id: "viscosity",
    standard: "ASTM D445",
    name: "Kinematic Viscosity",
    status: "FUTURE_WORK",
    note: "Not Yet Conducted — Future Work (Pending Lab Facilities)",
  },
  {
    id: "oxidation_stability",
    standard: "ASTM D525 / D2274",
    name: "Oxidation Stability (Gum Formation)",
    status: "FUTURE_WORK",
    note: "Not Yet Conducted — Future Work (Pending Lab Facilities)",
  },
  {
    id: "cloud_point_cfpp",
    standard: "ASTM D2500 / D6371",
    name: "Cloud Point / CFPP",
    status: "FUTURE_WORK",
    note: "Not Yet Conducted — Future Work (Pending Lab Facilities)",
  },
] as const;

// ============================================================================
// REFINEMENT STEPPER (4-STAGE FUEL UPGRADING ROADMAP)
// ============================================================================

export interface RefinementStage {
  stage: number;
  title: string;
  description: string;
  detail: string;
}

export const REFINEMENT_STAGES: RefinementStage[] = [
  {
    stage: 1,
    title: "Fractional Distillation",
    description: "Separate pyrolysis vapors into gasoline, diesel/jet, and heavy-wax cuts.",
    detail: "C5–C10 (30–200 °C), C10–C22 (180–360 °C), C22+ heavy waxes (>360 °C, recycled for secondary cracking).",
  },
  {
    stage: 2,
    title: "NaOH De-acidification",
    description: "Neutralize acidic constituents in the distillate using sodium hydroxide wash.",
    detail: "Removes organic acids formed during cracking; prevents corrosion in fuel systems.",
  },
  {
    stage: 3,
    title: "Stabilization",
    description: "Chemically stabilize the upgraded fuel to inhibit gum/varnish formation from unsaturated olefins (C=C).",
    detail: "Antioxidant/stabilizer treatment to suppress polymerization during storage.",
  },
  {
    stage: 4,
    title: "ASTM Compliance Testing",
    description: "Verify all fuel properties against ASTM standards before any engine use.",
    detail: "Octane/cetane, sulphur, flash point, viscosity, oxidation stability, cloud point/CFPP — all Future Work.",
  },
] as const;

// ============================================================================
// ENERGY ARCHITECTURE (LOCKED — FROM ABSTRACT / MATERIALS / ENERGY BALANCE)
// ============================================================================

export const ENERGY_ARCHITECTURE = {
  primary:
    "Solar PV + Battery bank powering Electromagnetic Induction Heating " +
    "(ZVS resonant driver + induction coil) as the primary reactor energy source.",
  transparentNote:
    "Engineering transparency note: the reactor cross-section schematic also " +
    "illustrates a Nichrome resistance-heating element option for comparison. " +
    "The selected design uses solar-driven ZVS induction heating.",
  powerSource: "Solar Photovoltaic (PV) panels + Battery storage",
  heatingMethod: "Electromagnetic Induction Heating (ZVS circuit + induction coil)",
  auxiliaryNote: "Nichrome resistance-heating element shown for comparison only.",
} as const;

// ============================================================================
// HARDWARE SUBSYSTEMS / BOM (LOCKED — REQUIRED MATERIALS FROM WRITE-UP)
// ============================================================================

export interface Subsystem {
  id: string;
  title: string;
  description: string;
  materials: string[];
  role: string;
}

export const SUBSYSTEMS: Subsystem[] = [
  {
    id: "shredder",
    title: "1. Metal Shredder",
    description: "Cuts and shreds waste plastic feedstock into small, uniform pieces for consistent feeding.",
    materials: [
      "Metal shredder / cutter",
      "Feed hopper",
      "Collection bin",
    ],
    role: "Size reduction of plastic waste prior to reactor feeding.",
  },
  {
    id: "reactor",
    title: "2. Double-Wall Reactor + ZVS Induction + Vacuum Pump + One-Way Valve",
    description:
      "Pyrolysis reactor vessel where shredded plastic is thermally cracked in the absence of oxygen.",
    materials: [
      "Double-wall stainless-steel reactor vessel",
      "ZVS resonant induction driver",
      "Induction heating coil",
      "Solar PV panels + battery bank",
      "Vacuum pump",
      "One-way (check) valve",
      "Temperature sensor (thermocouple)",
      "Pressure gauge",
    ],
    role: "Thermal cracking of plastic at 500–600 °C under slight positive pressure; vacuum pump purges O₂ pre-heat; one-way valve prevents O₂ backflow.",
  },
  {
    id: "condenser",
    title: "3. Radiator-Cooled Condenser + Suction Valve",
    description:
      "Condenses cracked vapors back into liquid pyrolysis oil using a radiator and cooling fan.",
    materials: [
      "Radiator (heat exchanger)",
      "Cooling fan",
      "Condenser coils",
      "Suction valve",
      "Coolant loop (water)",
    ],
    role: "Cools and condenses pyrolysis vapors into liquid oil; coolant flow controlled by radiator fan.",
  },
  {
    id: "filtration",
    title: "4. Filter Paper & Mechanical Filtration Tank",
    description:
      "Filters condensed pyrolysis oil to remove char, dust, and solid impurities before storage.",
    materials: [
      "Filter paper",
      "Mechanical filtration tank",
      "Oil collection jar / storage tank",
    ],
    role: "Mechanical filtration of pyrolysis oil to remove particulates prior to upgrading.",
  },
] as const;
