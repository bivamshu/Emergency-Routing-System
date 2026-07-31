# Margadarshan — Route Intelligence / COP

Nepal-focused **AI-assisted Common Operational Picture** prototype (Vite + React + Leaflet).

Roadmap: [`docs/COP_ROADMAP.md`](docs/COP_ROADMAP.md)  
- Phase 0–1: [`docs/PHASE_0_1_COMPLETION.md`](docs/PHASE_0_1_COMPLETION.md)  
- Phase 2: [`docs/PHASE_2_COMPLETION.md`](docs/PHASE_2_COMPLETION.md)  
- Phase 3: [`docs/PHASE_3_COMPLETION.md`](docs/PHASE_3_COMPLETION.md)  
- Phase 4: [`docs/PHASE_4_COMPLETION.md`](docs/PHASE_4_COMPLETION.md)  
- Phase 5: [`docs/PHASE_5_COMPLETION.md`](docs/PHASE_5_COMPLETION.md)

## Features (v0.6.0)

- Full COP through Phase 4 (roles, Gemma, ingest, logistics, timeline, offline field)
- **Agency registry portal** (`/agency-portal`)
- **Capability search** product (`/capability-search`)
- **After-action / preparedness** analytics (`/after-action`)
- **Gemma eval harness** (`/eval`)
- **Partner drill + NEOC/HEOC pathways** (`/partner-drill`)

## Run

```bash
npm install
npm run dev:all
```

- App: http://127.0.0.1:5173  
- Gemma BFF: http://127.0.0.1:8787  

Frontend-only: `npm run dev`

Optional remote Gemma: see [`.env.example`](.env.example).

## Stack

React 18, Vite 5, Express BFF, Tailwind, Leaflet, Recharts, public OSRM.

## Mock data

Demo fixtures only — not operational NEOC data.
