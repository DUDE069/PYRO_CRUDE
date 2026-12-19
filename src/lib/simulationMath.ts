/**
 * src/lib/simulationMath.ts
 *
 * SIMULATION MATH ENGINE — LITERATURE-BACKED PHYSICS SIMULATION
 * (DIGITAL TWIN — NOT PHYSICAL SENSOR DATA)
 *
 * All formulas derived from peer-reviewed literature baselines:
 * - PMC9823855, PMC11541461 (plastic pyrolysis yields)
 * - ASTM D86/D2887 (distillation cuts)
 * - Kerone/EPA 2026 guidelines
 *
 * These are SIMULATED values for demonstration only.
 * NEVER use for real process control or safety decisions.
 */

import {
  FEEDSTOCK_DATA,
  OPERATING_ENVELOPE,
  type FeedstockId,
} from "../data/verifiedScienceData";

/**
 * Compute reactor temperature curve over time.
 * Simulates heating from ambient to cracking window (500–600 °C).
 *
 * @param elapsedSeconds - Time since heating started
 * @param targetTempC - Target temperature (°C), default 550 °C
 * @param heatingRateCPerSec - Heating rate (°C/s), default ~2.5 °C/s
 * @returns Current reactor temperature (°C)
 */
export function computeReactorTemperature(
  elapsedSeconds: number,
  targetTempC: number = OPERATING_ENVELOPE.crackingWindow[1],
  heatingRateCPerSec: number = 2.5
): number {
  const ambientC = OPERATING_ENVELOPE.tempMin;
  const temp = ambientC + heatingRateCPerSec * elapsedSeconds;
  return Math.min(temp, targetTempC);
}

/**
 * Compute reactor pressure (kPa absolute) based on temperature and feedstock.
 * Vacuum purge phase: ~15–20 kPa abs (O₂ removal)
 * Heating/cracking phase: 105–135 kPa abs (0.05–0.35 bar gauge)
 *
 * @param tempC - Reactor temperature (°C)
 * @param phase - "vacuum_purge" | "heating" | "cracking" | "cooling"
 * @returns Pressure in kPa absolute
 */
export function computeReactorPressure(
  tempC: number,
  phase: "idle" | "vacuum_purge" | "heating" | "cracking" | "cooling" | "interlock"
): number {
  const { ambientPressureKPa, pressureMinKPa, pressureMaxKPa, vacuumPurgePressureKPa } =
    OPERATING_ENVELOPE;

  switch (phase) {
    case "idle":
    case "interlock":
      // Ambient pressure when idle or interlocked
      return ambientPressureKPa;
    case "vacuum_purge":
      // Vacuum pump evacuates to 15–20 kPa abs
      return vacuumPurgePressureKPa[0] + Math.random() * (vacuumPurgePressureKPa[1] - vacuumPurgePressureKPa[0]);
    case "heating":
      // Pressure rises slightly as temperature increases (ideal gas law approximation)
      const heatingRatio = Math.min((tempC - OPERATING_ENVELOPE.meltingBeginC) / (OPERATING_ENVELOPE.crackingOnsetC - OPERATING_ENVELOPE.meltingBeginC), 1);
      return ambientPressureKPa + heatingRatio * (pressureMinKPa - ambientPressureKPa);
    case "cracking":
      // Positive pressure from evolved gases: 105–135 kPa abs
      const crackingIntensity = Math.min((tempC - OPERATING_ENVELOPE.crackingOnsetC) / (OPERATING_ENVELOPE.crackingFullC - OPERATING_ENVELOPE.crackingOnsetC), 1);
      return pressureMinKPa + crackingIntensity * (pressureMaxKPa - pressureMinKPa) + (Math.random() - 0.5) * 2;
    case "cooling":
      // Pressure drops as gases condense
      const coolingRatio = Math.max((tempC - OPERATING_ENVELOPE.tempMin) / (OPERATING_ENVELOPE.crackingOnsetC - OPERATING_ENVELOPE.tempMin), 0);
      return ambientPressureKPa + coolingRatio * (pressureMinKPa - ambientPressureKPa);
    default:
      return ambientPressureKPa;
  }
}

/**
 * Compute mass balance for pyrolysis based on feedstock and temperature.
 * Returns mass fractions that sum to 100%: oil + gas + residue = 1.0
 *
 * Literature baselines (PMC9823855, PMC11541461):
 * - HDPE: ~82% liquid, ~12% gas, ~6% residue at 500–600 °C
 * - PP: ~62% liquid, ~25% gas, ~13% residue
 * - LDPE: ~58% liquid, ~30% gas, ~12% residue
 * - Mixed: ~67% liquid, ~22% gas, ~11% residue
 *
 * Over-cracking (>550 °C): gas fraction increases, liquid decreases
 *
 * @param feedstockId - Feedstock type
 * @param tempC - Reactor temperature (°C)
 * @returns { oil: number, gas: number, residue: number } mass fractions (0–1)
 */
export function computeMassBalance(
  feedstockId: FeedstockId,
  tempC: number
): { oil: number; gas: number; residue: number } {
  const feedstock = FEEDSTOCK_DATA[feedstockId];

  // PVC is prohibited - no pyrolysis
  if (feedstock.prohibited) {
    return { oil: 0, gas: 0, residue: 1 };
  }

  // Baseline liquid yield at optimal cracking temp (500–550 °C)
  const baselineLiquid = feedstock.liquidYieldBaseline / 100;
  const baselineGas = 1 - baselineLiquid - 0.06; // ~6% residue typical
  const baselineResidue = 0.06;

  // Temperature modifier
  let liquidFrac = baselineLiquid;
  let gasFrac = baselineGas;
  let residueFrac = baselineResidue;

  if (tempC < OPERATING_ENVELOPE.crackingOnsetC) {
    // Below cracking onset - minimal conversion
    liquidFrac = 0;
    gasFrac = 0;
    residueFrac = 1;
  } else if (tempC < OPERATING_ENVELOPE.crackingFullC) {
    // Ramping into cracking window - linear interpolation
    const ratio = (tempC - OPERATING_ENVELOPE.crackingOnsetC) / (OPERATING_ENVELOPE.crackingFullC - OPERATING_ENVELOPE.crackingOnsetC);
    liquidFrac = baselineLiquid * ratio;
    gasFrac = baselineGas * ratio;
    residueFrac = 1 - liquidFrac - gasFrac;
  } else if (tempC > OPERATING_ENVELOPE.overCrackingThresholdC) {
    // Over-cracking: secondary cracking of vapors → more gas, less liquid
    const overCrackFactor = Math.min((tempC - OPERATING_ENVELOPE.overCrackingThresholdC) / 50, 0.4); // max 40% shift
    liquidFrac = baselineLiquid * (1 - overCrackFactor);
    gasFrac = baselineGas + baselineLiquid * overCrackFactor;
    residueFrac = 1 - liquidFrac - gasFrac;
  }

  // Normalize to ensure sum = 1
  const total = liquidFrac + gasFrac + residueFrac;
  return {
    oil: liquidFrac / total,
    gas: gasFrac / total,
    residue: residueFrac / total,
  };
}

/**
 * Compute distillation cut distribution based on feedstock and temperature.
 * Returns volume fractions for each distillation cut.
 *
 * @param feedstockId - Feedstock type
 * @returns { gasoline: number, dieselJet: number, heavyWax: number }
 */
export function computeDistillationCuts(feedstockId: FeedstockId): {
  gasoline: number;
  dieselJet: number;
  heavyWax: number;
} {
  const feedstock = FEEDSTOCK_DATA[feedstockId];

  if (feedstock.prohibited) {
    return { gasoline: 0, dieselJet: 0, heavyWax: 0 };
  }

  // Literature-based cut distributions
  switch (feedstockId) {
    case "HDPE":
      // HDPE: predominantly gasoline range (C5–C10)
      return { gasoline: 0.72, dieselJet: 0.20, heavyWax: 0.08 };
    case "LDPE":
      // LDPE: broader, more diesel/jet
      return { gasoline: 0.55, dieselJet: 0.30, heavyWax: 0.15 };
    case "PP":
      // PP: more iso-alkanes, broader diesel range
      return { gasoline: 0.45, dieselJet: 0.35, heavyWax: 0.20 };
    case "MIXED":
      // Mixed polyolefins: balanced
      return { gasoline: 0.50, dieselJet: 0.30, heavyWax: 0.20 };
    default:
      return { gasoline: 0.5, dieselJet: 0.3, heavyWax: 0.2 };
  }
}

/**
 * Compute calorific value of pyrolysis oil based on feedstock and cuts.
 * Returns MJ/kg
 *
 * @param feedstockId - Feedstock type
 * @param cuts - Distillation cut fractions
 * @returns Calorific value in MJ/kg
 */
export function computeCalorificValue(
  feedstockId: FeedstockId,
  cuts: { gasoline: number; dieselJet: number; heavyWax: number }
): number {
  const feedstock = FEEDSTOCK_DATA[feedstockId];
  if (feedstock.prohibited) return 0;

  // Weighted average of cut calorific values
  // Gasoline ~45.8, Diesel/Jet ~45.5, Heavy wax ~42 (lower)
  const cv =
    cuts.gasoline * 45.8 +
    cuts.dieselJet * 45.5 +
    cuts.heavyWax * 42.0;

  return Math.round(cv * 10) / 10;
}

/**
 * Determine current process phase based on temperature and time.
 *
 * @param tempC - Reactor temperature (°C)
 * @param elapsedSeconds - Time since start (s)
 * @returns Phase identifier
 */
export function determinePhase(
  tempC: number,
  elapsedSeconds: number
): "idle" | "vacuum_purge" | "heating" | "cracking" | "cooling" | "interlock" {
  if (tempC >= OPERATING_ENVELOPE.pvcInterlockTempC) {
    return "interlock";
  }
  if (elapsedSeconds < 60) {
    return "vacuum_purge"; // First ~60s: vacuum purge
  }
  if (tempC < OPERATING_ENVELOPE.meltingBeginC) {
    return "heating";
  }
  if (tempC < OPERATING_ENVELOPE.crackingOnsetC) {
    return "heating";
  }
  if (tempC <= OPERATING_ENVELOPE.tempMax) {
    return "cracking";
  }
  return "cooling";
}

/**
 * Compute energy balance: electrical energy input vs chemical energy output.
 * Solar PV + Battery → ZVS Induction Heating → Reactor
 *
 * @param tempC - Reactor temperature (°C)
 * @param feedstockMassKg - Mass of feedstock (kg)
 * @param feedstockId - Feedstock type
 * @returns { inputPowerKW: number, efficiency: number, energyOutMJ: number }
 */
export function computeEnergyBalance(
  tempC: number,
  feedstockMassKg: number,
  feedstockId: FeedstockId
): { inputPowerKW: number; efficiency: number; energyOutMJ: number } {
  const feedstock = FEEDSTOCK_DATA[feedstockId];
  if (feedstock.prohibited) {
    return { inputPowerKW: 0, efficiency: 0, energyOutMJ: 0 };
  }

  // ZVS Induction heating power curve
  // Pre-heat: ~3–5 kW, Cracking: ~5–8 kW
  let inputPowerKW = 3;
  if (tempC > OPERATING_ENVELOPE.crackingOnsetC) {
    inputPowerKW = 5 + (tempC - OPERATING_ENVELOPE.crackingOnsetC) / 50; // up to ~8 kW
  }

  // Chemical energy in output oil
  const massBalance = computeMassBalance(feedstockId, tempC);
  const oilMassKg = feedstockMassKg * massBalance.oil;
  const cv = computeCalorificValue(feedstockId, computeDistillationCuts(feedstockId));
  const energyOutMJ = oilMassKg * cv;

  // Overall thermal efficiency (literature ~60–75% for induction pyrolysis)
  const energyInMJ = inputPowerKW * 3.6; // kW * 1h = MJ/h (per hour basis)
  const efficiency = energyInMJ > 0 ? (energyOutMJ / energyInMJ) * 100 : 0;

  return { inputPowerKW, efficiency: Math.min(efficiency, 85), energyOutMJ };
}

/**
 * Simulate temperature history for charting.
 * Returns array of { time: number, temp: number, phase: string }
 *
 * @param durationSeconds - Total simulation duration
 * @param targetTempC - Target cracking temperature
 * @returns Time-series data points
 */
export function simulateTemperatureHistory(
  durationSeconds: number = 1800,
  targetTempC: number = 550
): Array<{ time: number; temp: number; phase: string }> {
  const points: Array<{ time: number; temp: number; phase: string }> = [];
  const interval = 10; // 10-second intervals

  for (let t = 0; t <= durationSeconds; t += interval) {
    const temp = computeReactorTemperature(t, targetTempC);
    const phase = determinePhase(temp, t);
    points.push({ time: t, temp: Math.round(temp * 10) / 10, phase });
    if (phase === "interlock") break;
  }

  return points;
}

/**
 * Simulate pressure history for charting.
 *
 * @param tempHistory - Output from simulateTemperatureHistory
 * @returns Time-series pressure data points (kPa abs)
 */
export function simulatePressureHistory(
  tempHistory: Array<{ time: number; temp: number; phase: string }>
): Array<{ time: number; pressureKPa: number; pressureBarG: number }> {
  return tempHistory.map((p) => {
    const pressureKPa = computeReactorPressure(p.temp, p.phase as any);
    const pressureBarG = (pressureKPa - OPERATING_ENVELOPE.ambientPressureKPa) / 100;
    return {
      time: p.time,
      pressureKPa: Math.round(pressureKPa * 10) / 10,
      pressureBarG: Math.round(pressureBarG * 100) / 100,
    };
  });
}

/**
 * Compute gas composition shifts due to over-cracking.
 * Above 550 °C: increased C1–C4 (methane, ethylene, propylene, butylene)
 * Decreased C5+ condensable vapors.
 *
 * @param tempC - Reactor temperature (°C)
 * @returns Gas composition object
 */
export function computeGasComposition(tempC: number): {
  methane: number;
  ethylene: number;
  propylene: number;
  butylene: number;
  c5Plus: number;
  hydrogen: number;
} {
  if (tempC < OPERATING_ENVELOPE.crackingOnsetC) {
    return { methane: 0, ethylene: 0, propylene: 0, butylene: 0, c5Plus: 0, hydrogen: 0 };
  }

  // Base composition at 500–550 °C
  let methane = 15;
  let ethylene = 25;
  let propylene = 20;
  let butylene = 15;
  let c5Plus = 20;
  let hydrogen = 5;

  if (tempC > OPERATING_ENVELOPE.overCrackingThresholdC) {
    const overCrack = Math.min((tempC - OPERATING_ENVELOPE.overCrackingThresholdC) / 50, 1);
    // Secondary cracking shifts to lighter gases
    methane += 10 * overCrack;
    ethylene += 15 * overCrack;
    hydrogen += 10 * overCrack;
    c5Plus -= 20 * overCrack;
    propylene -= 10 * overCrack;
    butylene -= 5 * overCrack;
  }

  const total = methane + ethylene + propylene + butylene + c5Plus + hydrogen;
  return {
    methane: Math.round((methane / total) * 100),
    ethylene: Math.round((ethylene / total) * 100),
    propylene: Math.round((propylene / total) * 100),
    butylene: Math.round((butylene / total) * 100),
    c5Plus: Math.round((c5Plus / total) * 100),
    hydrogen: Math.round((hydrogen / total) * 100),
  };
}

/**
 * Check if PVC interlock should trigger.
 *
 * @param feedstockId - Current feedstock
 * @param tempC - Current temperature
 * @returns { triggered: boolean, reason?: string }
 */
export function checkPvcInterlock(
  feedstockId: FeedstockId,
  tempC: number
): { triggered: boolean; reason?: string } {
  const feedstock = FEEDSTOCK_DATA[feedstockId];
  if (feedstock.prohibited && feedstock.interlockTempC && tempC >= feedstock.interlockTempC) {
    return {
      triggered: true,
      reason: `PVC INTERLOCK TRIGGERED at ${tempC.toFixed(1)} °C — HCl evolution begins at ${OPERATING_ENVELOPE.pvcHclRangeC[0]}–${OPERATING_ENVELOPE.pvcHclRangeC[1]} °C. Corrosive HCl gas will damage reactor, condenser, and downstream equipment. HEATING HALTED.`,
    };
  }
  return { triggered: false };
}

/**
 * Compute solar PV + Battery power availability.
 * Simulates daily solar curve with battery buffer.
 *
 * @param hourOfDay - Hour (0–23)
 * @param weatherClear - true = clear sky, false = overcast
 * @returns { pvPowerKW: number, batterySOC: number, canRunInduction: boolean }
 */
export function computeSolarBatteryPower(
  hourOfDay: number,
  weatherClear: boolean = true
): { pvPowerKW: number; batterySOC: number; canRunInduction: boolean } {
  // Solar curve: peak at noon (12), zero at night
  const solarAngle = Math.sin(((hourOfDay - 6) / 12) * Math.PI);
  const maxPV = 8; // kW peak
  const pvPowerKW = weatherClear ? Math.max(0, maxPV * solarAngle) : Math.max(0, maxPV * solarAngle * 0.2);

  // Battery: 20 kWh capacity, charges from PV excess, discharges at night
  // Simplified SOC simulation
  let batterySOC = 80; // Start at 80%
  if (pvPowerKW > 5) batterySOC = Math.min(100, batterySOC + (pvPowerKW - 5) * 0.1);
  else if (pvPowerKW < 1 && hourOfDay > 18) batterySOC = Math.max(0, batterySOC - 2);

  const canRunInduction = pvPowerKW >= 3 || batterySOC > 20;

  return { pvPowerKW: Math.round(pvPowerKW * 10) / 10, batterySOC: Math.round(batterySOC), canRunInduction };
}