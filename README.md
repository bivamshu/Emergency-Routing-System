# Margadarshan — Route Intelligence / COP

Nepal-focused **AI-assisted Common Operational Picture** prototype (Vite + React + Leaflet).

Roadmap: [`docs/COP_ROADMAP.md`](docs/COP_ROADMAP.md)  
Phase 0–1 completion: [`docs/PHASE_0_1_COMPLETION.md`](docs/PHASE_0_1_COMPLETION.md)  
Phase 2 completion: [`docs/PHASE_2_COMPLETION.md`](docs/PHASE_2_COMPLETION.md)

## Features (v0.3.0)

- Dashboard, Live Map, Incidents, fleet/hospital/resource views
- OSRM routing + hazard impact scoring
- **National Resource Registry** (multi-agency mock assets + capability search)
- Role shells: NEOC, District/CDO, Health Board, Field Volunteer report
- **Phase 2 optimization engines** — Dijkstra corridor graph, isolation, multi-criteria ranking, greedy multi-incident assignment, bypass options (`/optimization`)
- **Gemma-ready context packets v2** (local synthesizer until Gemma is connected)
- Demo Scripts walkthrough (NEOC + CDO)
- Settings in `localStorage`

## Run

```bash
npm install
npm run dev
```

## Stack

React 18, Vite 5, Tailwind CSS, Leaflet / react-leaflet, Recharts, public OSRM API.

## Mock data

All incidents, agencies, assets, roads, and capacities are **demo fixtures**. See assumptions in [`docs/PHASE_0_1_COMPLETION.md`](docs/PHASE_0_1_COMPLETION.md) §3. Do not treat coordinates or inventories as operational truth.
