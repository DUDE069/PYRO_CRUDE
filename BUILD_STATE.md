# BUILD STATE — P2P (Plastic to Pyrolytic Fuel) Digital Twin

> Sisyphus / ultrawork multi-agent orchestration. This is a **living** file.
> Update at the end of every phase before spawning the next sub-agent.
> Never alter locked constants in `src/data/verifiedScienceData.ts`.

## Project Metadata (LOCKED — DO NOT CHANGE)
- Event: Rajya Stariya Bal Vaigyanik Pradarshani (RSBVP) 2026–2027, Kendriya Vidyalaya Sangathan, Guwahati Region
- Theme: Science, Technology and Innovation for a Sustainable and Viksit Bharat
- Sub-Theme: Green Energy and Environmental Conservation
- Project Title: Plastic to Pyrolytic Fuel (P2P)
- Participant: Meena Kumari (Class 11th)
- School: Kendriya Vidyalaya Goalpara, Goalpara, Assam (PIN: 783101)
- Guide Teachers: Mr. Praveen Chakraborty and Mr. Govind Ram Meena
- Stack: Vite + React 19 + TypeScript + Tailwind CSS + Recharts + Lucide React + Vite PWA

## Phases
- [x] PHASE 0 — Project scaffolding (package.json, Vite, Tailwind, TS, index.html)
- [x] PHASE 1 — Locked constants: `src/data/verifiedScienceData.ts` (PROMETHEUS — complete)
- [x] PHASE 2 — Core app shell, routing, SCADA theme (light/dark), tailwind
- [x] PHASE 3 — Header banner + Hero + Launch Digital Twin CTA
- [x] PHASE 4 — Interactive Digital Twin & SCADA Telemetry Simulator (+ SVG process diagram)
- [x] PHASE 5 — PVC interlock modal/alert
- [x] PHASE 6 — Subsystem & BOM Inspector
- [x] PHASE 7 — Fractional Distillation & Fuel Upgrading Roadmap + ASTM matrix (FUTURE WORK)
- [x] PHASE 8 — Peer-Reviewed Evidence & Benchmark Comparator (Recharts)
- [x] PHASE 9 — Write-Up Reader & Judge Viva Q&A flashcards
- [x] PHASE 10 — LOOP 1: Scientific Fidelity & Anti-Hallucination Audit
- [x] PHASE 11 — LOOP 2: Physics & Telemetry Consistency Loop
- [x] PHASE 12 — LOOP 3: Responsive UX, build (tsc --noEmit), smoke tests
- [x] PHASE 13 — DEPLOY_RENDER.md + `dist/` static build
- [x] PHASE 14 — Minimalist redesign: Design system & integrity bar (strip neon, reduce visual noise)
- [x] PHASE 15 — Collapse 6 routes → 3 views: Simulator (/), Science (/science), Report (/report)
- [x] PHASE 16 — VIEW 1: `/` Simulator (compact toolbar, 2-col layout, 4 KPI tiles, 1 chart, advanced drawer)
- [x] PHASE 17 — VIEW 2: `/science` Process, Distillation & Evidence (single-col document, merged content)
- [x] PHASE 18 — VIEW 3: `/report` Write-Up & Judge Q&A (editorial layout, searchable accordion)
- [x] PHASE 19 — Cleanup: delete Hero.tsx, unused imports, legacy routes redirect
- [x] PHASE 20 — Verification: tsc --noEmit 0 errors, npm run build success, mobile/laptop smoke test

## Locked Scientific Constants (source of truth)
Location: `src/data/verifiedScienceData.ts`
Values must never be changed or fabricated:
- Calorific Value Range: 41.3 – 46.8 MJ/kg
- HDPE: liquid 82.2% (65.8–82.2), density 0.78, viscosity 1.60 cSt (60°C), CV 45.9 MJ/kg
- PP: liquid 61.8% (61.8–75.0), density 0.75, viscosity 1.58 cSt (60°C), CV 46.2 MJ/kg
- LDPE: liquid 58.0% (58.0–77.7), density 0.70, viscosity 1.41 cSt (60°C), CV 46.2 MJ/kg
- PVC: PROHIBITED — HCl gas 250–350°C, safety interlock shutdown
- Gasoline: density 0.74, viscosity 1.70 cSt (40°C), CV 45.8 MJ/kg
- Road Diesel (EN 590): density 0.83, viscosity 2.61 cSt (40°C), FP >55°C, CV 45.5 MJ/kg
- Raw pyrolysis oil: FP typically <30°C, high unsaturated olefins
- Pyrolysis window: 500–600 °C; melting ~120–178 °C; cracking onset ~350–400 °C; >550 °C more gas
- Reactor pressure: 101.3 kPa ambient; cracking 105–135 kPa abs (0.05–0.35 bar gauge); vacuum purge ~15–20 kPa abs
- Distillation cuts: gasoline C5–C10 30–200 °C; diesel/jet C10–C22 180–360 °C; heavy waxes C22+ >360 °C

## Anti-Hallucination Rules (LOCKED)
- All ASTM tests & engine trials: "Not Yet Conducted — Future Work (Pending Lab Facilities)"
- Never claim raw pyrolysis oil is vehicle-ready; requires fractional distillation, NaOH de-acidification, stabilization, ASTM compliance
- Every simulated gauge shows the single slim permanent status bar: "DIGITAL TWIN SIMULATION (PMC LITERATURE DATA) • NOT PHYSICAL SENSORS • RAW OIL NOT ENGINE-READY • ASTM TESTS: FUTURE WORK"
- Show Solar PV + Battery + Electromagnetic Induction Heating (ZVS + induction coil) as primary energy
- Transparent engineering note: reactor cross-section also illustrates Nichrome resistance-heating option

## Remaining TODOs
- [x] Implement verifiedScienceData.ts constants
- [x] Implement SCADA simulator with physically plausible math (oil+gas+residue = 100%)
- [x] Implement PVC interlock at 250 °C
- [x] Implement all 8 required application modules
- [x] Run LOOP 1, LOOP 2, LOOP 3 audits
- [x] tsc --noEmit zero errors; npm run build success
- [x] Smoke tests: render, PVC interlock, temp ramp, ASTM Future Work

## Redesign Pass (PHASE 14–20) — Completed
- **3 views only**: `/` (Simulator), `/science` (Process · Distillation · Evidence), `/report` (Write-Up · Judge Viva Q&A).
- **Legacy redirects** (React Router `<Navigate replace>`): `/scada` → `/`, `/subsystems` → `/science`, `/distillation` → `/science`, `/evidence` → `/science`, `/writeup` → `/report`, plus `*` → `/`.
- **Theme**: Exhibition Light Mode is default (`#FAFAFA` canvas / `#FFFFFF` surfaces); one-click matte Dark Mode (`#09090B` canvas / `#111113` surfaces); persisted in `localStorage` key `p2p-theme` with pre-paint inline script in `index.html`.
- **Deleted obsolete components**: `Hero.tsx`, `ScadaSimulator.tsx`, `SubsystemInspector.tsx`, `DistillationAstm.tsx`, `EvidenceComparator.tsx`, `WriteUpViva.tsx`.
- **Physics-context fix**: `recompute()` in `SimulationContext` only keeps phase `interlock` when `checkPvcInterlock` actually triggers (non-PVC feedstocks heat/crack normally); PVC heating halts and sets `isRunning: false`; `DISMISS_INTERLOCK` performs a full reset.
- **PWA assets**: `public/favicon.svg`, `public/pwa-192.png`, `public/pwa-512.png`; manifest colors aligned to light default (`#FAFAFA` / `#FFFFFF`).
- **Deployment**: `render.yaml` in project root (static site, `npm ci && npm run build`, publish `./dist`, cache headers, SPA rewrite `/* → /index.html`).
- **Verification**: `npx tsc --noEmit` → 0 errors; `npm run build` → success with 11-entry PWA precache; headless-Chrome smoke suite → 43/43 checks passed (routes, redirects, theme persistence, chart modes, PVC interlock + reset, science tabs, viva search/filter/accordion, zero horizontal overflow at 1280×720 and 390 px, no console errors or failed requests).
- **Locked files untouched**: `src/data/verifiedScienceData.ts` and `src/lib/simulationMath.ts` were not modified.
