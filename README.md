# Margadarshan — Route Intelligence / COP

Nepal-focused **AI-assisted Common Operational Picture** prototype (Vite + React + Leaflet).

Roadmap: [`docs/COP_ROADMAP.md`](docs/COP_ROADMAP.md)  
- Phase 0–1: [`docs/PHASE_0_1_COMPLETION.md`](docs/PHASE_0_1_COMPLETION.md)  
- Phase 2: [`docs/PHASE_2_COMPLETION.md`](docs/PHASE_2_COMPLETION.md)  
- Phase 3: [`docs/PHASE_3_COMPLETION.md`](docs/PHASE_3_COMPLETION.md)  
- Phase 4: [`docs/PHASE_4_COMPLETION.md`](docs/PHASE_4_COMPLETION.md)

## Features (v0.5.0)

- Dashboard, Live Map, Incidents, fleet/hospital/resource views
- OSRM routing + hazard impact scoring
- National Resource Registry + COP role shells
- Phase 2 optimization engines (`/optimization`)
- Gemma decision support (BFF + local fallback): confirm-to-dispatch, `/audit`
- **Multi-agency COP:** demo identity switcher, scoped queues (`/provincial`), ingest stubs (`/ingest`), logistics (`/logistics`), EOC timeline (`/timeline`), offline field reports

## Run

```bash
npm install
npm run dev:all
```

- App: http://127.0.0.1:5173  
- Gemma BFF: http://127.0.0.1:8787  

Frontend-only (local synthesizer, no BFF): `npm run dev`

Optional remote Gemma: see [`.env.example`](.env.example) (`ollama` or `google`).

## Stack

React 18, Vite 5, Express BFF, Tailwind, Leaflet, Recharts, public OSRM.

## Mock data

Demo fixtures only — not operational NEOC data. See Phase completion notes.
