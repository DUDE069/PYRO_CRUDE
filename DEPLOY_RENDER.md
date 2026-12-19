# DEPLOY_RENDER.md — P2P Digital Twin Deployment Guide

## Project Overview
**P2P — Plastic to Pyrolytic Fuel** — Virtual Demonstration & Digital Twin for RSBVP 2026–2027
- Participant: Meena Kumari (Class 11), KV Goalpara
- Guides: Mr. Praveen Chakraborty & Mr. Govind Ram Meena
- Stack: Vite + React 19 + TypeScript + Tailwind CSS + Recharts + Lucide React + Vite PWA

## Build Verification ✅
All checks pass:
```bash
npm run typecheck    # tsc --noEmit — zero errors
npm run build        # Vite production build — success
npm run preview      # Local preview — verified working
```

## Render.com Static Site Deployment

### 1. Repository Setup
```bash
# Initialize git (if not already)
git init
git add .
git commit -m "P2P Digital Twin — RSBVP 2026–2027 submission"

# Push to GitHub/GitLab
git remote add origin <your-repo-url>
git push -u origin main
```

### 2. Render.com Configuration

#### Option A: render.yaml (Infrastructure as Code)
`render.yaml` is already committed in the project root:
```yaml
services:
  - type: web
    name: p2p-digital-twin
    runtime: static
    buildCommand: npm ci && npm run build
    staticPublishPath: ./dist
    pullRequestPreviewsEnabled: yes
    headers:
      - path: /assets/*
        name: Cache-Control
        value: public, max-age=31536000, immutable
      - path: /sw.js
        name: Cache-Control
        value: no-cache, no-store, must-revalidate
      - path: /workbox-*.js
        name: Cache-Control
        value: no-cache, no-store, must-revalidate
      - path: /manifest.webmanifest
        name: Cache-Control
        value: no-cache, no-store, must-revalidate
      - path: /registerSW.js
        name: Cache-Control
        value: no-cache, no-store, must-revalidate
    routes:
      # SPA fallback — React Router handles /, /science, /report and legacy redirects
      - type: rewrite
        source: /*
        destination: /index.html
```

#### Option B: Manual Dashboard Setup
1. Go to [Render Dashboard](https://dashboard.render.com)
2. Click **New +** → **Static Site**
3. Connect your Git repository
4. Configure:
   - **Name**: `p2p-digital-twin`
   - **Build Command**: `npm ci && npm run build`
   - **Publish Directory**: `dist`
5. Add Environment Variables (if needed):
   - `NODE_VERSION`: `20` (or latest LTS)
6. Click **Create Static Site**

### 3. SPA Routing (Client-Side Routes)
The app uses React Router with **3 views**:
- `/` — Simulator (Digital Twin): control toolbar, 4 KPI tiles, process schematic, live chart + advanced drawer
- `/science` — Science: Process & BOM, fractional distillation & fuel upgrading roadmap, ASTM compliance matrix, benchmark comparator
- `/report` — Report: Project Write-Up and Judge Viva Q&A (searchable accordion)

Legacy route redirects (client-side `<Navigate replace>`):
- `/scada` → `/`
- `/subsystems` → `/science`
- `/distillation` → `/science`
- `/evidence` → `/science`
- `/writeup` → `/report`
- `*` (unknown paths) → `/`

The `render.yaml` includes a rewrite rule `/* → /index.html` to handle SPA routing correctly.

### 4. PWA / Offline Support
The Vite PWA plugin generates:
- `sw.js` — Service Worker (Workbox)
- `workbox-*.js` — Workbox runtime
- `manifest.webmanifest` — PWA manifest (theme `#FAFAFA`, background `#FFFFFF`)
- Icons (in `public/`): `favicon.svg`, `pwa-192.png`, `pwa-512.png`

**Headers configured for PWA:**
- Service worker / workbox / manifest / registerSW: `no-cache` (always fresh)
- Hashed static assets (`/assets/*`): `immutable` with 1-year cache

### 5. Custom Domain (Optional)
In Render Dashboard → Settings → Custom Domains:
1. Add your domain (e.g., `p2p.kvgoalpara.edu.in`)
2. Configure DNS CNAME to `<your-site>.onrender.com`
3. Render provisions TLS automatically

### 6. Environment-Specific Notes

#### Local Development
```bash
npm run dev        # Vite dev server at http://localhost:5173
npm run preview    # Preview production build at http://localhost:4173
```

#### Build Output Structure
```
dist/
├── index.html
├── manifest.webmanifest
├── registerSW.js
├── sw.js
├── workbox-*.js
├── favicon.svg
├── pwa-192.png
├── pwa-512.png
└── assets/
    ├── index-*.css
    ├── index-*.js
    └── vendor-*.js
```

#### Key Features Verified
- ✅ **Offline-capable PWA** — Service worker precaches 11 entries (app shell, icons, manifest)
- ✅ **Responsive design** — Zero horizontal overflow at 1280×720 desktop and 390 px mobile
- ✅ **Theme** — Exhibition Light Mode default (`#FAFAFA` canvas), one-click matte Dark Mode (`#09090B`), persisted in `localStorage` (`p2p-theme`), applied pre-paint (no flash)
- ✅ **3 views with legacy redirects** — `/`, `/science`, `/report` (+ 5 legacy redirects)
- ✅ **Simulator fits above the fold** — core simulator + schematic visible within 1280×720
- ✅ **Single permanent status bar** — `DIGITAL TWIN SIMULATION (PMC LITERATURE DATA) • NOT PHYSICAL SENSORS • RAW OIL NOT ENGINE-READY • ASTM TESTS: FUTURE WORK`
- ✅ **PVC interlock modal** — Triggers at 250 °C with HCl 250–350 °C warning, heating halts, "Acknowledge & Reset"
- ✅ **Literature-backed constants** — Locked in `verifiedScienceData.ts` (untouched)

### 7. Smoke Test Checklist (Post-Deploy)
After deployment, verify:
- [x] Home simulator loads at `/`; core simulator and schematic footer stay clear of the status bar at 1280×720
- [x] Navigation works between all 3 views (`Simulator`, `Science`, `Report`)
- [x] Legacy URLs redirect: `/scada`→`/`, `/subsystems`→`/science`, `/distillation`→`/science`, `/evidence`→`/science`, `/writeup`→`/report`
- [x] Simulator: feedstock selector, Start/Pause/Reset, temperature ramp to 550 °C (non-PVC)
- [x] PVC interlock: select PVC, start → heating halts at 250 °C, modal shows HCl warning + Acknowledge & Reset
- [x] Chart modes: Temperature, Pressure, Gas & Cuts render with live data
- [x] Science: BOM, distillation cuts & upgrading roadmap, 6-row ASTM matrix (all FUTURE WORK), benchmark metric tabs switch chart
- [x] Report: Write-Up renders; Judge Viva Q&A shows 14 items; category filter, search, and accordion expansion work
- [x] Light/Dark toggle persists in localStorage across reload
- [x] Zero horizontal overflow at 390 px on all 3 views; no console errors or failed network requests
- [ ] PWA install prompt appears (on supported browsers)
- [ ] Offline mode: Disconnect network, refresh → app loads from cache

### 8. Performance Notes
- **Bundle size**: ~348 kB JS (gzipped ~107 kB) + ~439 kB vendor (gzipped ~119 kB)
- **CSS**: ~43 kB (gzipped ~6.6 kB)
- **PWA precache**: 11 entries, ~823 KiB total

### 9. Security Headers (Render Default + Custom)
Render automatically adds:
- `X-Frame-Options: SAMEORIGIN`
- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`

Custom headers in `render.yaml` add cache control for PWA assets.

### 10. Rollback Procedure
If issues arise:
1. Render Dashboard → Deploys → Click previous successful deploy → **Rollback**
2. Or revert git commit and push: `git revert HEAD && git push`

### 11. Monitoring
- Render provides built-in metrics: CPU, Memory, Bandwidth, Response time
- Check **Logs** tab for build/runtime errors
- Set up **Alerts** for deploy failures

## Contact & Support
- **Project**: Meena Kumari, KV Goalpara
- **Technical**: Check Render docs at https://render.com/docs/static-sites
- **Issues**: GitHub Issues on project repository

---
*Generated for RSBVP 2026–2027 "Plastic to Pyrolytic Fuel (P2P)" Digital Twin*