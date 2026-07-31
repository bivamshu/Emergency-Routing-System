# Margadarshan — Phase 2 Completion

**Date:** 2026-07-31  
**App version:** 0.3.0  
**Related:** [`COP_ROADMAP.md`](./COP_ROADMAP.md) · [`PHASE_0_1_COMPLETION.md`](./PHASE_0_1_COMPLETION.md)

Phase 2 delivers **optimization engines** that produce ranked, metric-backed options. Gemma (Phase 3) must narrate these options — never invent routes or assets.

---

## Goal

> Numbers Gemma will trust.

---

## Delivered

### 1. Nepal-focused routing graph

| Piece | Location |
|-------|----------|
| Curated nodes/edges (Rasuwa / Sindhupalchok / KTM approach) | `src/data/roadGraph.js` |
| Live graph + **Dijkstra** (blocked edges removed; restricted ×1.75) | `src/engine/roadGraphEngine.js` |
| Edges linked to `ROAD_SEGMENTS` status | `roadSegmentId` on each edge |

Blocked incidents (e.g. `RD-ARANIKO-12`, `RD-PASANG-MAILUNG`) remove primary corridors; open feeders / ridge tracks remain traversable.

### 2. Isolation detection

`src/engine/isolationEngine.js`

- For each village → graph node mapping (`VILLAGE_TO_NODE`)
- Path to nearest **district HQ** and **hospital** via Dijkstra
- Flags: `roadIsolated`, `partiallyIsolated`, hazard-radius overlay
- Population-at-risk rollup in optimization summary

### 3. Multi-criteria ranking

`src/engine/rankingEngine.js`

Score (lower better):

`0.45·etaNorm + 0.20·fuelNorm + 0.25·(1−capMatch) + 0.10·weatherPenalty`

- ETA from Haversine + class speed (road 30 km/h, heli 180 km/h)
- Capability match against required caps
- Helicopter weather envelope (`DEFAULT_WEATHER` — demo rain / ceiling; `heloFlightOk: false`)

### 4. Multi-incident assignment (greedy VRP-style)

`src/engine/assignmentEngine.js`

- Sort incidents by severity (Critical → Low)
- Per incident, derive needs (clearance / medical / water_rescue / security)
- Greedy pick top-ranked available asset; no double-booking
- Reports `unfilled` roles when registry cannot satisfy

### 5. Bypass options per incident

`src/engine/bypassEngine.js`

Structured options:

1. Configured `detourRoute` from mock incident  
2. Open-graph Dijkstra path  
3. Ideal path if blocks cleared (savings metric)  
4. Clearance target list (blocked edges)

### 6. Orchestrator + context packet v2

| Piece | Location |
|-------|----------|
| Suite runner | `src/engine/optimizationOrchestrator.js` |
| Canned landslide helper | `runLandslideScenario()` |
| Context packet | `schemaVersion: **2.0.0**` in `src/api/contextPacket.js` |
| Packet fields | `engineOptions` (always), `optimization` (graph, isolation, ranking, assignment, bypass) |

**Rule enforced:** `synthesizeFromPacket` refuses to invent a plan if `engineOptions` is empty; narrative cites option IDs.

---

## UI surfaces

| Route / component | What it shows |
|-------------------|---------------|
| `/optimization` | Canned INC-2841 scenario + live focus: options, bypass, assignment, clearance ranks |
| `EngineOptionsPanel` | Shared ranked-options card |
| Live Map → `AIRouteDetails` | Engine options + graph isolation + Gemma narrative slot |
| `/ai-assistant` | **Engine options first**, then narrative slot on every answer |
| Demo Scripts (NEOC) | Extra step: Optimization board |

---

## Exit criteria

> For a canned landslide scenario, engines produce ranked plans; narrative may still be stubbed.

**How to verify**

```bash
npm run dev
```

1. Open **Optimization** (`/optimization`) or Demo Scripts → “Review Optimization Engines”.  
2. Confirm INC-2841 canned run shows:
   - Ranked `heavy_equipment` / medical / routing / isolation options  
   - Bypass list with km metrics  
   - Assignment lines with ETA + score  
3. Open **AI Assistant**, ask: *“Three villages are isolated — what should we do first?”*  
4. Confirm response shows **Engine Options (required)** panel, then narrative that cites those options (weather may defer heli).

---

## Key APIs

```js
import { runOptimizationSuite, runLandslideScenario } from './engine/optimizationOrchestrator';
import { buildContextPacket, synthesizeFromPacket } from './api/contextPacket';

const result = runOptimizationSuite({ incidents, selectedIncident, assets, agencies, villages, hospitals, roadSegments });
// result.engineOptions, result.isolation, result.ranking, result.assignment, result.bypass

const packet = buildContextPacket({ ...same, weather });
// packet.schemaVersion === '2.0.0'
// packet.engineOptions.length >= 1 (when focus + registry allow)
```

From React: `useEmergency().getOptimizationResult()` / `getContextPacket()`.

---

## Explicitly not Phase 2

- Live Gemma / BFF (Phase 3)
- Full national OSM graph or production VRP solver
- Auth, live GPS feeds (Phase 4)
- Guaranteeing every village is road-isolated under current mocks (eastern bypasses may keep Melamchi reachable — engines still rank clearance vs ideal path)

---

## File map

```
src/data/roadGraph.js
src/engine/roadGraphEngine.js
src/engine/isolationEngine.js
src/engine/rankingEngine.js
src/engine/assignmentEngine.js
src/engine/bypassEngine.js
src/engine/optimizationOrchestrator.js
src/api/contextPacket.js          (v2.0.0)
src/components/emergency/EngineOptionsPanel.jsx
src/pages/cop/OptimizationBoard.jsx
docs/PHASE_2_COMPLETION.md
```

---

## One-line status

**Phase 2 complete:** Dijkstra road graph, isolation, ranked assets, multi-incident assignment, and bypass options feed a v2 context packet; every recommendation UI shows engine options before the (still stubbed) Gemma narrative.
