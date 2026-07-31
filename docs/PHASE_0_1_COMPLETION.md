# Margadarshan — Phase 0 & Phase 1 Completion

**Date:** 2026-07-31  
**App version:** 0.2.0  
**Related roadmap:** [`COP_ROADMAP.md`](./COP_ROADMAP.md)

This document records what was completed for **Phase 0 (stabilize prototype)** and **Phase 1 (COP domain model)**, how to demo it, and what is explicitly still out of scope until Phase 2+.

---

## 1. Phase 0 — Stabilize the Prototype

### Goal

Reliable demo COP shell on mock data — stakeholder walkthrough without broken maps or contradictory IDs.

### Completed

| Item | Status | Notes |
|------|--------|--------|
| Emergency / Map / Settings providers | Done | Wired in `src/main.jsx` |
| Routing + map coordinates | Done | OSRM service + hospital/vehicle coords |
| Aligned incident IDs & derived KPIs | Done | `INC-2845` / `INC-2841` consistent across UI |
| Search / create incident / dispatch | Done | Header + Incidents flows |
| Rule-based assistant stand-in | Done (evolved in Phase 1) | Now packet-grounded synthesizer |
| Demo walkthrough UX | **Done** | Floating **Demo Scripts** (NEOC + CDO) |
| Mock data assumptions documented | **Done** | This file + README |

### Demo Scripts (Phase 0 UX)

Use the **Demo Scripts** control (bottom-left of main canvas):

**NEOC National Walkthrough**

1. `/neoc` — National KPIs, agency rollup, corridor status  
2. `/live-map` — Select `INC-2841`  
3. `/registry` — Excavator / Class III search  
4. `/ai-assistant` — Packet-grounded recommendation  
5. `/health-board` — Beds / oxygen / ambulances  

**District CDO Walkthrough**

1. `/district` — Sindhupalchok-focused board  
2. `/incidents` — Dispatch / AI Rec.  
3. `/volunteer-report` — Field road/incident report  
4. `/live-map` — Confirm picture  

### Exit criteria

Met for mock-data demos: maps render, IDs align, dispatch updates state, walkthrough navigates role surfaces.

---

## 2. Phase 1 — Domain Model for a Real COP

### Goal

Data shapes that match Nepal agencies (still mock-backed), role UI shells, local registry query API, and a **frozen Gemma context packet** schema.

### 2.1 National Resource Registry

**Schema / constants:** `src/domain/schema.js`  
**Mock data:** `src/data/registry/`

| Entity | File | Contents (mock scale) |
|--------|------|------------------------|
| Agencies | `agencies.js` | NEOC, Army, APF, Police, Red Cross, municipalities, hospitals, volunteers, UNICEF |
| Assets | `assets.js` | Ambulances, helis, excavators, bulldozer, crane, boats, trucks, police units, civilian tractor/pickup |
| Personnel | `personnel.js` | Skills (swift-water, heavy machinery, pilot, FCHV, etc.) |
| Roads | `roads.js` | Open / restricted / blocked corridors tied to incidents |
| Shelters | `roads.js` | Capacity / occupancy |
| Warehouses | `roads.js` | Tents, blankets, fuel, sat phones, etc. |
| Missions | `roads.js` | Active assignments linking assets ↔ incidents |

**Capabilities modeled include:** `oxygen`, `icu_transfer`, `swift_water`, `rope_rescue`, `landslide_clear_class_iii`, `heavy_lift`, `landing_zone_capable`, and others (see `CAPABILITIES` in schema).

**UI:** `/registry` — NL + structured capability search, ETA ranked from selected incident, dispatch into mission state.

**Query API:** `src/api/registryService.js`

```js
queryAssets({ class, capability, near, maxEtaMins, availableOnly, ... })
findNearestAsset({ ... })
queryPersonnel({ skill, near, ... })
queryRoads({ status, relatedIncidentId })
parseRegistryQuery(naturalLanguageString)
```

**Exit query (satisfied on mock data):**

> “Find the nearest excavator capable of clearing a Class III landslide within 90 minutes.”

Parsed → `class`/`capability`/`maxEtaMins` → ranked available assets with `landslide_clear_class_iii` (e.g. `AST-EXC-01`, `AST-EXC-02`, `AST-BLD-01`) relative to the selected incident.

### 2.2 Incident / mission / road-state models

- Incidents remain in `mockIncidents.js` (ops objects with detours / nearby facilities).  
- Road segments carry `status`, `blockReason`, `relatedIncidentId`.  
- Missions created on registry dispatch (`dispatchAsset`).  
- Field reports can flip road status and optionally `addIncident`.

### 2.3 Personnel model

`PERSONNEL` records: agency, skills, languages, availability, mission link, coordinates, equipment, shift.

Surfaced on District / CDO board.

### 2.4 Role view shells

| Route | Role | Purpose |
|-------|------|---------|
| `/neoc` | NEOC | National COP KPIs, incidents, agency rollup, corridors |
| `/district` | CDO | District filter, assign assets, personnel skills |
| `/health-board` | HEOC | Hospital capacity + ambulance registry slice |
| `/volunteer-report` | Volunteer | First report → incident / road update |
| `/registry` | Cross-cutting | National Resource Registry search |

Sidebar groups these under **COP Roles**. `activeRole` is stored on `EmergencyContext`.

### 2.5 Gemma-ready context packet (frozen for Phase 1)

**Builder:** `src/api/contextPacket.js`  
**Schema version:** `1.0.0` (`CONTEXT_PACKET_SCHEMA_VERSION`)

Packet always includes:

- `focusIncident`, `incidents`
- `assets` (ranked available), `personnel`, `hospitals`, `villages` (affected)
- `roadSegments`, `shelters`, `warehouses`, `missions`
- `engineOptions` (deterministic ranked options from registry + roads + isolation hints)
- `queryHints` (nearest excavator, oxygen ambulance, blocked counts, etc.)

Also provided:

- `buildGemmaPromptTemplate(packet, question)` — system/user/responseSchema for future Gemma calls  
- `synthesizeFromPacket(packet, question)` — **Phase 1 stand-in** that only uses packet fields (no invented assets)

**AI Assistant (`/ai-assistant`):**

- Builds a live packet per question  
- Shows optional packet JSON preview  
- Labels itself **Packet-grounded · Gemma pending**  
- Answers cite registry metrics; empty matches → `insufficientData`

### Context wiring

`EmergencyContext` now exposes: `agencies`, `assets`, `personnel`, `roadSegments`, `shelters`, `warehouses`, `missions`, `fieldReports`, `dispatchAsset`, `addFieldReport`, `getContextPacket`, `searchRegistry`, `findNearestAsset`, `activeRole`.

---

## 3. Mock Data Assumptions (Ops Notes)

Treat all of the following as **demo fiction** until live feeds exist:

1. **Geography** — Coordinates approximate Rasuwa / Sindhupalchok / Kathmandu corridors; not surveyed truth.  
2. **Two seed incidents** — `INC-2845` (flash flood, Rasuwa), `INC-2841` (landslide, Sindhupalchok).  
3. **ETA model** — Straight-line Haversine + assumed speeds (≈30 km/h road, ≈180 km/h heli). Not live traffic.  
4. **OSRM** — Public demo server; may rate-limit or simplify geometry.  
5. **Agency assets** — Inventories are illustrative for tabletop demos, not official NEOC/Army/APF data.  
6. **Hospitals page vs registry** — Legacy hospital cards and registry ambulances both exist; Phase 2+ should unify.  
7. **No auth** — Role labels are UI/demo only.  
8. **No Gemma network call** — Synthesis is local and packet-bound by design.  
9. **Settings** — Browser `localStorage` only.  
10. **Field reports** — Persist in React state for the session only (refresh clears).

---

## 4. How to Verify Phase 0 + 1

```bash
npm install
npm run dev
```

Checklist:

- [ ] Demo Scripts → NEOC path completes without blank maps  
- [ ] `/registry` with selected `INC-2841` returns Class III excavator/bulldozer within 90 min  
- [ ] Dispatch from registry sets asset `committed` and adds a mission  
- [ ] `/ai-assistant` “Show context packet” shows `schemaVersion: 1.0.0` and `engineOptions`  
- [ ] Volunteer report can block a road segment and open an incident  
- [ ] Sidebar badge / KPIs track incident count after create  

---

## 5. Explicitly Not Done (Phase 2+)

| Phase | Missing |
|-------|---------|
| 2 | Real graph isolation, A*/Dijkstra/VRP, weather/heli limits as engines |
| 3 | Live Gemma (BFF), tool-calling, confirm-to-dispatch audit log |
| 4 | AuthZ by agency, live GPS/hospital feeds, offline field sync |
| 5 | Agency self-service registry portals, eval harness |

**Gemma integration remains the highest-priority product milestone (Phase 3)** — Phase 1 only freezes the packet and proves grounded recommendations without hallucination paths.

---

## 6. Key File Map

```
src/domain/schema.js
src/data/registry/{agencies,assets,personnel,roads,index}.js
src/api/registryService.js
src/api/contextPacket.js
src/context/EmergencyContext.jsx
src/pages/cop/{NeocDashboard,DistrictBoard,HealthBoard,VolunteerReport,ResourceRegistry}.jsx
src/components/demo/DemoWalkthrough.jsx
src/pages/AIAssistant.jsx
docs/COP_ROADMAP.md
docs/PHASE_0_1_COMPLETION.md  ← this file
```

---

## 7. One-Line Status

**Phase 0 and Phase 1 are complete on mock data:** the prototype is demo-stable, the National Resource Registry + role shells exist, and every decision-support answer is forced through a versioned context packet ready for Gemma in Phase 3.
