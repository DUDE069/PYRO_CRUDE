/**
 * src/components/IntegrityBar.tsx
 * Single permanent integrity status bar — replaces repeated per-gauge badges.
 */

export function IntegrityBar() {
  return (
    <footer className="integrity-bar" role="status" aria-live="polite">
      DIGITAL TWIN SIMULATION (PMC LITERATURE DATA) • NOT PHYSICAL SENSORS • RAW OIL
      NOT ENGINE-READY • ASTM TESTS: FUTURE WORK
    </footer>
  );
}
