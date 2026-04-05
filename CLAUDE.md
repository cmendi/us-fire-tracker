# CLAUDE.md — US Fire Tracker

## Project Overview
A real-time US wildfire tracking web app built with React and Leaflet. It displays active fire perimeters on an interactive map, shows a sortable sidebar of all active fires, and surfaces live news articles for any selected fire. Data auto-refreshes every 5 minutes from NASA and ESRI sources.

---

## Tech Stack

- **React 18** — functional components only, no class components
- **Vite** — dev server at `localhost:5173`
- **JavaScript (JSX)** — no TypeScript
- **CSS** — plain CSS (`index.css`), no Tailwind, no inline styles
- **npm** — package manager
- **Leaflet 1.9 + react-leaflet 4.2** — interactive map
- **PapaParse 5.4** — CSV parsing for NASA FIRMS hotspot data

---

## Commands
```bash
npm run dev        # start dev server at localhost:5173
npm run build      # production build
npm run preview    # preview production build
```

---

## Project Structure
```
src/
├── components/
│   ├── Map.jsx            # Leaflet map, fire perimeters, hotspot markers
│   ├── FireSidebar.jsx    # sortable fire list panel (left)
│   ├── FirePopup.jsx      # Leaflet popup content for a fire perimeter
│   └── FireNewsPanel.jsx  # sliding news panel (right), shown on fire click
├── hooks/
│   └── useFireData.js     # fetches + merges perimeter & incident data, hotspots
└── utils/
    ├── fireUtils.js       # parseFirmsRow — parses NASA FIRMS CSV rows
    ├── newsUtils.js       # fetchFireNews, buildNewsHtml, timeAgo helpers
    └── popupHtml.js       # builds the HTML string for Leaflet popups
```

---

## Data Sources & APIs

### 1. ESRI USA Wildfires — Fire Perimeters (no key required)
```
Base: https://services9.arcgis.com/RHVPKKiFTONKtxq3/arcgis/rest/services/USA_Wildfires_v1/FeatureServer

Layer 0 — Incidents (state, cause, containment, daily acres):
  /0/query?where=1%3D1&outFields=IrwinID,IncidentName,POOState,FireCause,PercentContained,DailyAcres&f=json&resultRecordCount=2000

Layer 1 — Perimeters (GeoJSON geometry + basic fields):
  /1/query?where=1%3D1&outFields=IncidentName,GISAcres,PolygonDateTime,CreateDate,DateCurrent,Label,ComplexName,IrwinID&f=geojson&resultRecordCount=2000
```
Both layers are merged on `IrwinID` (case-normalized, curly braces stripped).

### 2. NASA FIRMS Hotspots (requires free API key)
```
https://firms.modaps.eosdis.nasa.gov/api/area/csv/{VITE_FIRMS_MAP_KEY}/VIIRS_SNPP_NRT/USA/1
```
- Returns CSV of active hotspot detections for the last 24 hours
- Key stored in `.env` as `VITE_FIRMS_MAP_KEY`
- If key is missing or placeholder, hotspots are silently skipped

### 3. Google News RSS → rss2json (no key required)
```
https://api.rss2json.com/v1/api.json?rss_url={encoded Google News RSS URL}
```
- Used in `newsUtils.js` to fetch recent articles per fire (last 48 hours)
- Filters by fire-related keywords; returns up to 5 articles sorted newest-first
- No API key needed; free tier of rss2json

---

## Environment Variables
```
VITE_FIRMS_MAP_KEY=your_nasa_firms_key_here
```
- Get a free key at: https://firms.modaps.eosdis.nasa.gov/api/
- Without this key the app still works — hotspot dots are simply hidden

---

## Key Behaviors
- Fire data auto-refreshes every 5 minutes (`REFRESH_INTERVAL = 5 * 60 * 1000`)
- Clicking a fire in the sidebar flies the map to that fire's perimeter
- Clicking a fire perimeter on the map opens the news panel (right side)
- `IrwinID` normalization: Layer 1 returns `{3DE0062D-...}` (caps, braces); Layer 0 returns `3de0062d-...` (lowercase, no braces) — both are stripped and lowercased before matching

---

## Coding Conventions
- Functional components only — named exports preferred over default exports
- Custom hooks for all data fetching — keep components presentational
- PascalCase for component filenames (`FireSidebar.jsx`)
- camelCase for utility/hook filenames (`useFireData.js`, `fireUtils.js`)
- No inline styles — use CSS classes in `index.css`
- Keep components under 200 lines — split if larger
- Prefer `const` over `let`; never use `var`

---

## Rules
- **NEVER add npm dependencies without asking first**
- **NEVER commit secrets, API keys, or `.env` values**
- Do not commit directly to `main` — use feature branches
- Run the dev server and verify the feature works before marking done
- Do not add error handling, fallbacks, or validation beyond what is asked
- Do not refactor surrounding code that wasn't part of the task
- Do not add comments unless the logic is genuinely non-obvious

---

## Definition of Done
Before considering any task complete:
- [ ] Dev server runs without errors (`npm run dev`)
- [ ] The feature/fix is visible and working in the browser
- [ ] No console errors or warnings introduced
- [ ] Code follows conventions above
