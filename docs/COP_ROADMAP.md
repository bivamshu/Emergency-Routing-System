# Margadarshan — Common Operational Picture Roadmap

**Vision:** An AI-powered Common Operational Picture (COP) for Nepal’s disaster response system — not a replacement for MoHA, NEOC, NDRRMA, district CDOs, or local governments, but a shared real-time coordination layer that turns fragmented phone calls, radio, chat apps, and spreadsheets into one operational picture.

**Working title:** Route Intelligence / Margadarshan  
**Primary AI:** Gemma (operations analyst — synthesizes; does not replace dispatchers)  
**Core principle:** Route math and optimization engines compute; Gemma explains, prioritizes, and recommends.

---

## 1. Problem We Are Solving

Nepal’s disaster response is hierarchical and coordination-heavy:

```
Prime Minister
       │
National Council for DRRM
       │
NDRRMA + Ministry of Home Affairs
       │
National Emergency Operation Center (NEOC)
       │
Provincial Emergency Operation Centers
       │
District Emergency Operation Centers
       │
Chief District Officer (CDO)
       │
Local Governments (Municipalities / Rural Municipalities)
       │
Ward Offices
       │
Community Volunteers
```

Every organization has pieces of information. Almost no one has a **complete real-time operational picture**. During an earthquake or landslide, NEOC needs answers like:

- Which roads are open?
- Which bridges are damaged?
- Which ambulance is closest?
- Which hospital has ICU beds?
- Which helicopter is available?
- Which villages are isolated?
- Where are bulldozers?
- Which shelters are full?

Today those answers are consolidated manually across agencies. Margadarshan’s job is to present them as a single COP, with Gemma as the analyst that turns GIS + resources + priorities into coherent next steps.

---

## 2. Target Stakeholders (Who Uses What)

| Stakeholder | Role in response | Margadarshan surface |
|-------------|------------------|----------------------|
| MoHA | National coordination, emergency declaration | National Dashboard |
| NEOC | Situational awareness, SAR, resource tracking | Primary COP console (closest product fit today) |
| NDRRMA | Policy, preparedness, recovery, disaster data | Risk / preparedness views, after-action data |
| Provincial / District EOCs + CDO | Operational decisions with Police, APF, Army, hospitals, NGOs | District COP, dispatch boards |
| Local governments / wards | First reports, shelters, local rescue, relief | Field reporting + local resource views |
| Nepal Army / APF / Nepal Police | Heavy lift, SAR, traffic, perimeter | Agency resource registries + mission status |
| MoHP / HEOC / hospitals / health posts | Beds, ICU, oxygen, ambulances, triage | Health capacity feed |
| Nepal Red Cross + NGOs | Ambulances, blood, volunteers, relief | NGO resource registry |
| Community volunteers | First responders, local knowledge | Volunteer check-in, trail/road reports |

---

## 3. What Has Been Accomplished (Current Prototype)

The app is a **Vite + React + Leaflet** frontend with mock domain data and public OSRM routing. Context providers and dispatcher flows are wired; there is **no backend, auth, or live agency feeds** yet. Gemma is **not** integrated — replies are a local rule engine.

### 3.1 Product surfaces that exist

| Area | Status | What it does today |
|------|--------|--------------------|
| Dashboard | Working (mock) | KPIs from context, incident feed, embedded hazard/route map |
| Live Map | Working (mock) | Incidents, villages, hospitals, vehicles, police; hazard radius; OSRM routes; AI details side panel |
| Incidents | Working (mock) | List, details, dispatch vehicle, open recommendations, fly-to map |
| Vehicles | Working (mock) | Fleet table with status, fuel, staff |
| Hospitals | Working (mock) | Capacity-style cards (beds, oxygen, blood — simplified) |
| Resources | Working (mock) | Allocation cards linked to incident IDs |
| Analytics | Working (mock) | Charts from static series |
| AI Assistant | Partial | Rule-based Q&A from in-memory context (not Gemma) |
| Settings | Working | Preferences in `localStorage` (map theme, labels, auto-zoom, etc.) |

### 3.2 Technical building blocks that exist

- **EmergencyContext / MapContext** — shared incidents, vehicles, hospitals, selection, dispatch, layer toggles, fly-to
- **OSRM routing service** — point-to-point roads, facility routes, hazard bypass geometry
- **Hazard engine** — distance/risk scoring of villages inside an impact radius
- **RouteLayer + AIRouteDetails** — map polylines + impact / recommendation panel
- **Header actions** — search, create incident, dispatch nearest available vehicle
- **Mock datasets** — incidents, vehicles (with coordinates), hospitals (with coordinates), villages, resources

### 3.3 Explicit gaps vs the COP vision

- No National Resource Registry (Army / APF / Police / Red Cross / municipalities as agencies)
- No multi-agency asset taxonomy (excavators, boats, landing zones, oxygen-capable ambulances, etc.)
- No road/bridge network state, shelters, warehouses, or human-resource skills registry
- No EOC hierarchy views (national → provincial → district → local)
- No live telemetry, reporting APIs, or role-based access
- **Gemma is not connected**; AI does not consume optimization outputs as structured context
- Optimization is OSRM + heuristics only (no A* / Dijkstra / VRP on a Nepal hazard graph yet)

---

## 4. How Gemma Becomes Integral (Priority Design)

Gemma must sit at the **center of the decision loop**, not as a chat sidebar bolted on later.

### 4.1 Role definition

| Gemma does | Gemma does not |
|------------|----------------|
| Synthesize GIS, weather, hospitals, vehicles, road state, priorities | Replace CDO / NEOC dispatcher authority |
| Turn optimizer outputs into plain-language plans | Invent distances or ETAs without engine data |
| Rank “what to do first” under constraints | Silently dispatch assets without human confirm |
| Explain tradeoffs (heli vs road clearing vs ambulance reroute) | Own legal / command responsibility |

**Pattern:** Engines compute → Gemma narrates and prioritizes → human confirms → system records the decision.

### 4.2 Make Gemma the product spine (concrete steps)

1. **Structured context packet (required for every Gemma call)**  
   Always send a machine-built JSON brief, not free-form UI text alone:
   - active incidents (severity, coords, impact radius, isolated villages)
   - candidate assets (filtered by skill, payload, oxygen, ETA window)
   - road/bridge/hazard graph summary + optimizer results (routes, ETAs, blocked edges)
   - hospital / shelter capacities
   - weather / flight limits when available
   - open missions and agency ownership

2. **Optimization-first, language-second**  
   Route choice, nearest excavator, VRP-style multi-stop plans come from explicit engines (OSRM now; later A*/Dijkstra/VRP on a Nepal road graph). Gemma receives **scored options** and chooses / explains among them.

3. **COP actions as Gemma tools**  
   Expose safe tool calls Gemma can propose (and UI can confirm):
   - `query_assets({ type, capability, maxEtaMins, near })`
   - `get_isolated_settlements(incidentId)`
   - `propose_bypass(incidentId)`
   - `rank_hospitals({ need: "ICU" | "oxygen" | "OR" })`
   - `draft_dispatch_plan(incidentIds)`  
   Execution stays human-gated until policy allows auto-recommend-only vs auto-dispatch.

4. **Every major screen feeds Gemma**  
   - Live Map selection → “Analyze this incident”  
   - Incident Dispatch / AI Rec. → Gemma plan with confirm buttons  
   - Resource Registry search → natural language → structured registry query  
   - National Dashboard → morning brief / surge brief  

5. **Audit trail**  
   Store: context packet hash, Gemma recommendation, human decision, dispatched assets, outcome. Essential for NEOC trust and after-action review.

6. **Grounding rules**  
   System prompt: never invent assets; if registry returns empty, say so; always cite engine metrics (km, mins, bed counts) in recommendations.

### 4.3 Example target interaction

> Operator: “Three villages are isolated after a landslide. We have two ambulances, one helicopter, and one bulldozer. What should we do first?”

> Engines: isolation scores, heli LZ feasibility, bulldozer ETA to Route 12, ambulance ETAs on open edges.

> Gemma: “Village A has critical patients and heli access — deploy the helicopter first. Send the bulldozer to clear Route 12 to restore road access to Villages B and C. Send Ambulance 2 via the eastern bypass; the bridge on the primary corridor is blocked.”

That is the product: **resource intelligence + optimization + Gemma synthesis**.

---

## 5. Phased Work Plan

### Phase 0 — Stabilize the prototype *(complete)*

**Goal:** Reliable demo COP shell on mock data.

- [x] Wire Emergency / Map / Settings providers
- [x] Fix routing imports and map coordinates
- [x] Align incident IDs and derived KPIs
- [x] Wire search, create incident, dispatch
- [x] Rule-based assistant as a stand-in for Gemma
- [x] Harden UX for demo scripts (NEOC walkthrough, CDO walkthrough)
- [x] Document mock data assumptions in README / ops notes

**Exit criteria:** Stakeholder demo without broken maps or contradictory IDs.  
**Record:** [`PHASE_0_1_COMPLETION.md`](./PHASE_0_1_COMPLETION.md)

---

### Phase 1 — Domain model for a real COP *(complete on mocks)*

**Goal:** Data shapes that match Nepal agencies — still can stay mock-backed.

Deliverables:

1. **National Resource Registry schema** — [x]
   - Agency (Army, APF, Police, Red Cross, Municipality, Hospital, NGO, Volunteer group)
   - Asset classes: ambulance, heli, truck, boat, excavator, bulldozer, crane, civilian pickup/tractor, warehouse stock, shelter
   - Capabilities: oxygen, ICU transfer, swift-water, rope rescue, Class III landslide clear, payload, landing-zone needs
2. **Incident / mission / road-state models** — [x]
   - Road segments & bridges: open / restricted / blocked
   - Isolated settlements (via hazard engine), shelters, warehouses
3. **Personnel model** — [x]
   - Skills, agency, availability, current mission, languages, equipment
4. **Role views (UI shells)** — [x]
   - NEOC National COP (`/neoc`)
   - District / CDO board (`/district`)
   - Health capacity board (`/health-board`)
   - Field volunteer report form (`/volunteer-report`)
   - Resource Registry UI (`/registry`)

**Gemma in Phase 1:** Context packet schema frozen (`1.0.0`); assistant accepts registry + engine-shaped JSON; packet-grounded synthesizer + prompt template offline. Live Gemma = Phase 3.

**Exit criteria:** Can answer mock queries like “nearest excavator for Class III landslide within 90 minutes” via registry query API (local).  
**Record:** [`PHASE_0_1_COMPLETION.md`](./PHASE_0_1_COMPLETION.md)

---

### Phase 2 — Optimization engines (pre-Gemma truth) *(complete)*

**Goal:** Numbers Gemma will trust.

1. Nepal-focused routing graph (OSRM + curated blocked edges from incidents) — [x] curated Dijkstra graph + OSRM still used for map polylines
2. Isolation detection (settlements with no open path to district HQ / hospital) — [x]
3. Multi-criteria ranking: ETA, fuel, capability match, weather/heli limits — [x]
4. Simple VRP / multi-asset assignment for 2–3 concurrent incidents — [x] greedy
5. Bypass recommendation attached to each incident as structured options — [x]

**Gemma in Phase 2:** Every recommendation UI shows engine options *and* a Gemma narrative slot (stub). No answer without an attached options array. Context packet **v2.0.0**.

**Exit criteria:** For a canned landslide scenario (`INC-2841`), engines produce ranked plans; narrative may still be stubbed.  
**Record:** [`PHASE_2_COMPLETION.md`](./PHASE_2_COMPLETION.md)

---

### Phase 3 — Gemma integration (highest priority product milestone) *(complete)*

**Goal:** Gemma is the default analyst across the COP.

1. Backend (or secure BFF) that builds context packets, calls Gemma, returns structured recommendations — [x] `server/gemmaBff.js` (local | ollama | google)
2. Tool-calling or RAG over Resource Registry + incident store — [x] `gemmaTools.js`
3. Wire **Incidents → AI Rec.**, **Live Map → Analyze**, **AI Assistant**, **Dashboard brief** — [x]
4. Human confirm → `dispatch` / `assign mission` — [x]
5. Confidence, refusals, and “insufficient data” paths — [x]
6. Audit log of Q&A + decisions — [x] `/audit` + BFF audit

**Exit criteria:** Live demo: operator asks the three-village question; answer cites engine metrics and offers confirmable dispatch actions.  
**Record:** [`PHASE_3_COMPLETION.md`](./PHASE_3_COMPLETION.md)

---

### Phase 4 — Multi-agency COP & live feeds *(complete)*

**Goal:** Approach NEOC usefulness beyond a demo.

1. AuthN/AuthZ by agency and role (MoHA/NEOC vs district vs hospital vs volunteer) — [x]
2. Ingest adapters (even if CSV/API stubs first): hospital capacity, fleet GPS, road reports — [x]
3. Provincial / district scoped maps and queues — [x]
4. Shelter & warehouse logistics views — [x]
5. Inter-EOC shared incident IDs and status timeline — [x]
6. Offline-friendly field reporting for wards / volunteers — [x]

**Gemma in Phase 4:** Role-aware briefs (“District CDO summary” vs “NEOC national surge brief”); multilingual (EN / नेपाली) per settings. — [x]

**Exit criteria:** Dual-agency tabletop exercise using the COP instead of only WhatsApp/spreadsheets for the scenario.  
**Record:** [`PHASE_4_COMPLETION.md`](./PHASE_4_COMPLETION.md)

---

### Phase 5 — National Resource Registry at scale & continuous learning *(complete)*

**Goal:** Resource intelligence MoHA/NEOC can socialize.

1. Agency self-service registry portals — [x]
2. Capability search as first-class product (“oxygen ambulances within 30 km travel”) — [x]
3. After-action analytics feeding preparedness (NDRRMA-facing) — [x]
4. Gemma fine-tuning / eval harness on Nepali disaster scenarios and past tabletop logs — [x] eval harness + fixtures (not weight training)
5. Integration pathways with NEOC / HEOC processes (process alignment, not necessarily deep IT replace) — [x]

**Exit criteria:** Registry query + Gemma plan used in a scheduled drill with at least one external partner org.  
**Record:** [`PHASE_5_COMPLETION.md`](./PHASE_5_COMPLETION.md)

---

## 6. Suggested Near-Term Build Order (next 4–6 sprints)

| Sprint focus | Why |
|--------------|-----|
| 1. Resource Registry data model + mock Army/APF/Police/Red Cross/Hospital assets | Unlocks “resource intelligence” queries |
| 2. Capability search UI + API (`nearest`, `within ETA`, `has oxygen`) | Makes registry useful before live Gemma |
| 3. Context packet builder + scenario fixtures (landslide / flood / quake) | Required for Gemma quality |
| 4. Optimizer options object on every incident | Grounds Gemma |
| 5. Gemma BFF + structured output + confirm-to-dispatch | **Main value milestone** |
| 6. NEOC vs District role shells + audit trail | Stakeholder credibility |

---

## 7. Success Metrics

- **Time-to-picture:** minutes for a CDO/NEOC user to see open roads, isolated villages, and available critical assets for one incident
- **Recommendation groundedness:** % of Gemma claims backed by registry/engine fields
- **Action conversion:** % of Gemma plans that result in a confirmed dispatch/assignment
- **Cross-agency coverage:** number of agency types with ≥1 live or drill-fed asset class
- **Tabletop outcome:** reduction in manual consolidation steps vs baseline WhatsApp/spreadsheet workflow

---

## 8. Non-Goals (for now)

- Replacing MoHA / NEOC / NDRRMA command authority
- Fully autonomous dispatch without human confirmation
- Building a complete national GIS cadastre from scratch in Phase 1–2
- Training Gemma to invent assets or road state not present in the registry/engines

---

## 9. One-Line North Star

**Margadarshan is Nepal’s AI-assisted Common Operational Picture: a National Resource Registry and optimization layer whose answers are spoken by Gemma, confirmed by humans, and shared across the EOC hierarchy.**
