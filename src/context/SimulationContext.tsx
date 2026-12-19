/**
 * src/context/SimulationContext.tsx
 * Central simulation state management for the Digital Twin.
 * All values are LITERATURE-BACKED PHYSICS SIMULATION (DIGITAL TWIN — NOT PHYSICAL SENSOR DATA)
 */

import { createContext, useContext, useReducer, ReactNode, useEffect } from "react";
import { FEEDSTOCK_DATA, type FeedstockId, OPERATING_ENVELOPE } from "../data/verifiedScienceData";
import {
  computeReactorTemperature,
  computeReactorPressure,
  computeMassBalance,
  computeDistillationCuts,
  computeCalorificValue,
  computeEnergyBalance,
  determinePhase,
  checkPvcInterlock,
  computeSolarBatteryPower,
  simulateTemperatureHistory,
  simulatePressureHistory,
  computeGasComposition,
} from "../lib/simulationMath";

export interface SimulationState {
  // Feedstock selection
  feedstockId: FeedstockId;
  feedstockMassKg: number;

  // Time & temperature
  elapsedSeconds: number;
  targetTempC: number;
  currentTempC: number;
  heatingRateCPerSec: number;

  // Process phase
  phase: "idle" | "vacuum_purge" | "heating" | "cracking" | "cooling" | "interlock";

  // Reactor telemetry
  pressureKPa: number;
  pressureBarG: number;

  // Mass balance
  oilFraction: number;
  gasFraction: number;
  residueFraction: number;

  // Distillation cuts
  gasolineCut: number;
  dieselJetCut: number;
  heavyWaxCut: number;

  // Output properties
  calorificValueMJPerKg: number;
  oilDensity: number;
  oilViscosity: number;

  // Energy
  inputPowerKW: number;
  thermalEfficiency: number;
  energyOutMJ: number;

  // Solar + Battery
  pvPowerKW: number;
  batterySOC: number;
  canRunInduction: boolean;

  // Gas composition
  gasComposition: ReturnType<typeof computeGasComposition>;

  // PVC Interlock
  pvcInterlockTriggered: boolean;
  pvcInterlockReason: string;

  // History for charts
  tempHistory: Array<{ time: number; temp: number; phase: string }>;
  pressureHistory: Array<{ time: number; pressureKPa: number; pressureBarG: number }>;

  // Control flags
  isRunning: boolean;
  showInterlockModal: boolean;
}

type SimulationAction =
  | { type: "SET_FEEDSTOCK"; payload: FeedstockId }
  | { type: "SET_FEEDSTOCK_MASS"; payload: number }
  | { type: "SET_TARGET_TEMP"; payload: number }
  | { type: "SET_HEATING_RATE"; payload: number }
  | { type: "TICK"; payload: number } // delta time in seconds
  | { type: "START" }
  | { type: "STOP" }
  | { type: "RESET" }
  | { type: "SET_HOUR_OF_DAY"; payload: number }
  | { type: "SET_WEATHER"; payload: boolean }
  | { type: "DISMISS_INTERLOCK" };

const initialState: SimulationState = {
  feedstockId: "MIXED",
  feedstockMassKg: 5,
  elapsedSeconds: 0,
  targetTempC: 550,
  currentTempC: OPERATING_ENVELOPE.tempMin,
  heatingRateCPerSec: 2.5,
  phase: "idle",
  pressureKPa: OPERATING_ENVELOPE.ambientPressureKPa,
  pressureBarG: 0,
  oilFraction: 0,
  gasFraction: 0,
  residueFraction: 1,
  gasolineCut: 0,
  dieselJetCut: 0,
  heavyWaxCut: 0,
  calorificValueMJPerKg: 0,
  oilDensity: 0,
  oilViscosity: 0,
  inputPowerKW: 0,
  thermalEfficiency: 0,
  energyOutMJ: 0,
  pvPowerKW: 0,
  batterySOC: 80,
  canRunInduction: true,
  gasComposition: { methane: 0, ethylene: 0, propylene: 0, butylene: 0, c5Plus: 0, hydrogen: 0 },
  pvcInterlockTriggered: false,
  pvcInterlockReason: "",
  tempHistory: [],
  pressureHistory: [],
  isRunning: false,
  showInterlockModal: false,
};

function recompute(state: SimulationState): SimulationState {
  const feedstock = FEEDSTOCK_DATA[state.feedstockId];

  // Temperature
  const currentTempC = computeReactorTemperature(
    state.elapsedSeconds,
    state.targetTempC,
    state.heatingRateCPerSec
  );

  // PVC Interlock check (hard halt at 250 °C only for prohibited PVC)
  const interlock = checkPvcInterlock(state.feedstockId, currentTempC);

  // Phase — determinePhase reports "interlock" for any temp >= 250 °C,
  // so only keep that phase when the PVC interlock is actually triggered.
  const rawPhase = determinePhase(currentTempC, state.elapsedSeconds);
  let phase: SimulationState["phase"] = rawPhase;
  if (rawPhase === "interlock" && !interlock.triggered) {
    if (currentTempC < OPERATING_ENVELOPE.crackingOnsetC) {
      phase = "heating";
    } else if (currentTempC <= OPERATING_ENVELOPE.tempMax) {
      phase = "cracking";
    } else {
      phase = "cooling";
    }
  }

  // Pressure
  const pressureKPa = computeReactorPressure(currentTempC, phase);
  const pressureBarG = (pressureKPa - OPERATING_ENVELOPE.ambientPressureKPa) / 100;

  // Mass balance
  const massBalance = computeMassBalance(state.feedstockId, currentTempC);

  // Distillation cuts
  const cuts = computeDistillationCuts(state.feedstockId);

  // Calorific value
  const calorificValueMJPerKg = computeCalorificValue(state.feedstockId, cuts);

  // Oil properties (from feedstock baseline)
  const oilDensity = feedstock.density;
  const oilViscosity = feedstock.viscosity;

  // Energy balance
  const energy = computeEnergyBalance(currentTempC, state.feedstockMassKg, state.feedstockId);

  // Gas composition
  const gasComposition = computeGasComposition(currentTempC);

  return {
    ...state,
    currentTempC,
    phase,
    pressureKPa,
    pressureBarG,
    oilFraction: massBalance.oil,
    gasFraction: massBalance.gas,
    residueFraction: massBalance.residue,
    gasolineCut: cuts.gasoline,
    dieselJetCut: cuts.dieselJet,
    heavyWaxCut: cuts.heavyWax,
    calorificValueMJPerKg,
    oilDensity,
    oilViscosity,
    inputPowerKW: energy.inputPowerKW,
    thermalEfficiency: energy.efficiency,
    energyOutMJ: energy.energyOutMJ,
    gasComposition,
    pvcInterlockTriggered: interlock.triggered,
    pvcInterlockReason: interlock.reason || "",
    // Heating halts immediately when the PVC interlock trips.
    isRunning: interlock.triggered ? false : state.isRunning,
    showInterlockModal: interlock.triggered,
  };
}

function simulationReducer(state: SimulationState, action: SimulationAction): SimulationState {
  let newState = state;

  switch (action.type) {
    case "SET_FEEDSTOCK":
      newState = { ...state, feedstockId: action.payload, elapsedSeconds: 0 };
      break;
    case "SET_FEEDSTOCK_MASS":
      newState = { ...state, feedstockMassKg: action.payload };
      break;
    case "SET_TARGET_TEMP":
      newState = { ...state, targetTempC: action.payload };
      break;
    case "SET_HEATING_RATE":
      newState = { ...state, heatingRateCPerSec: action.payload };
      break;
    case "TICK":
      // Do not advance while paused or after the PVC interlock has halted heating.
      if (!state.isRunning || state.pvcInterlockTriggered) return state;
      newState = { ...state, elapsedSeconds: state.elapsedSeconds + action.payload };
      break;
    case "START":
      if (state.pvcInterlockTriggered) return state;
      newState = { ...state, isRunning: true };
      break;
    case "STOP":
      newState = { ...state, isRunning: false };
      break;
    case "RESET":
      newState = {
        ...initialState,
        feedstockId: state.feedstockId,
        feedstockMassKg: state.feedstockMassKg,
        targetTempC: state.targetTempC,
      };
      break;
    case "SET_HOUR_OF_DAY":
      newState = { ...state };
      break;
    case "SET_WEATHER":
      newState = { ...state };
      break;
    case "DISMISS_INTERLOCK":
      // "Acknowledge & Reset" — clears the interlock and resets the run.
      newState = {
        ...initialState,
        feedstockId: state.feedstockId,
        feedstockMassKg: state.feedstockMassKg,
        targetTempC: state.targetTempC,
      };
      break;
  }

  // Recompute derived state
  newState = recompute(newState);

  // Update history for charts (every 10 seconds)
  if (action.type === "TICK" && newState.elapsedSeconds % 10 === 0) {
    const tempHistory = simulateTemperatureHistory(newState.elapsedSeconds, newState.targetTempC);
    const pressureHistory = simulatePressureHistory(tempHistory);
    newState = { ...newState, tempHistory, pressureHistory };
  }

  // Update solar/battery
  const hour = new Date().getHours();
  const solar = computeSolarBatteryPower(hour, true);
  newState = { ...newState, pvPowerKW: solar.pvPowerKW, batterySOC: solar.batterySOC, canRunInduction: solar.canRunInduction };

  return newState;
}

interface SimulationContextType {
  state: SimulationState;
  dispatch: React.Dispatch<SimulationAction>;
  actions: {
    setFeedstock: (id: FeedstockId) => void;
    setFeedstockMass: (mass: number) => void;
    setTargetTemp: (temp: number) => void;
    setHeatingRate: (rate: number) => void;
    start: () => void;
    stop: () => void;
    reset: () => void;
    dismissInterlock: () => void;
  };
}

const SimulationContext = createContext<SimulationContextType | undefined>(undefined);

export function SimulationProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(simulationReducer, initialState);

  // Auto-tick when running
  useEffect(() => {
    if (!state.isRunning) return;
    const interval = setInterval(() => {
      dispatch({ type: "TICK", payload: 1 });
    }, 1000);
    return () => clearInterval(interval);
  }, [state.isRunning]);

  const actions = {
    setFeedstock: (id: FeedstockId) => dispatch({ type: "SET_FEEDSTOCK", payload: id }),
    setFeedstockMass: (mass: number) => dispatch({ type: "SET_FEEDSTOCK_MASS", payload: mass }),
    setTargetTemp: (temp: number) => dispatch({ type: "SET_TARGET_TEMP", payload: temp }),
    setHeatingRate: (rate: number) => dispatch({ type: "SET_HEATING_RATE", payload: rate }),
    start: () => dispatch({ type: "START" }),
    stop: () => dispatch({ type: "STOP" }),
    reset: () => dispatch({ type: "RESET" }),
    dismissInterlock: () => dispatch({ type: "DISMISS_INTERLOCK" }),
  };

  return (
    <SimulationContext.Provider value={{ state, dispatch, actions }}>
      {children}
    </SimulationContext.Provider>
  );
}

export function useSimulation() {
  const context = useContext(SimulationContext);
  if (!context) throw new Error("useSimulation must be used within SimulationProvider");
  return context;
}