# Margadarshan — Phase 4 Completion

**Date:** 2026-07-31  
**App version:** 0.5.0  
**Related:** [`COP_ROADMAP.md`](./COP_ROADMAP.md) · [`PHASE_3_COMPLETION.md`](./PHASE_3_COMPLETION.md)

Phase 4 turns the COP into a **multi-agency tabletop** surface: identity by agency/role, stub live feeds, scoped queues, logistics, inter-EOC timeline, offline field reports, and role-aware Gemma briefs.

---

## Goal

> Approach NEOC usefulness beyond a single-operator demo.

Exit criteria: dual-agency tabletop (e.g. NEOC + Sindhupalchok CDO) using the COP for incidents, assets, logistics, and coordination notes instead of only WhatsApp/spreadsheets.

---

## Delivered checklist

| # | Requirement | Status |
|---|-------------|--------|
| 1 | AuthN/AuthZ by agency and role | Done — demo identity switcher (`AuthContext` + `demoUsers.js`) |
| 2 | Ingest adapters (hospital / GPS / roads) | Done — `/ingest` stubs (`ingestAdapters.js`) |
| 3 | Provincial / district scoped maps & queues | Done — `/provincial`, scoped Dashboard/Incidents/District |
| 4 | Shelter & warehouse logistics | Done — `/logistics` |
| 5 | Inter-EOC shared IDs + status timeline | Done — `/timeline` + `appendTimeline` on create/status/dispatch/ingest |
| 6 | Offline-friendly field reporting | Done — localStorage queue on `/volunteer-report` |
| Gemma | Role-aware EN/नेपाली briefs | Done — `roleAwareBriefPrompt` on Dashboard / AI / Provincial |

---

## Demo identities

| Identity | Role | Scope | Notable permissions |
|----------|------|-------|---------------------|
| Rajendra Bista | NEOC | National | All |
| Sita Sharma | CDO | Sindhupalchok | District queue, dispatch, Gemma, logistics, field |
| Hari Poudel | CDO | Rasuwa | Same as CDO Sindhu |
| Dr. Anita KC | HEOC | National health | Health, ingest, logistics, Gemma |
| Kamala Tamang | VOLUNTEER | Sindhupalchok local | Field report only |

Switch via the **header identity dropdown**. Sidebar nav and actions filter by `can(permission)`.

---

## New routes

| Path | Purpose |
|------|---------|
| `/provincial` | Scoped incident/asset queue + role-aware Gemma brief |
| `/logistics` | Shelter occupancy + warehouse stock |
| `/ingest` | Pull stub hospital CSV, fleet GPS, road JSON |
| `/timeline` | Inter-EOC event stream + coordination notes |

---

## How to exercise (tabletop)

1. `npm run dev:all`
2. Login as **NEOC** → open `/ingest` → pull all three feeds → check `/timeline`
3. Switch to **CDO Sindhupalchok** → `/provincial` or `/district` → only Sindhu-scoped incidents
4. Switch to **HEOC** → `/logistics` / `/health-board` → adjust beds via ingest, shelter occupancy
5. Switch to **VOLUNTEER** → DevTools → Network Offline → submit field report → Online → sync queue
6. Ask **Gemma brief** on Dashboard as CDO vs NEOC — prompts differ by role (and नेपाली if enabled in Settings)

---

## Files of note

- `src/data/demoUsers.js`, `src/context/AuthContext.jsx`
- `src/api/ingestAdapters.js`
- `src/pages/cop/{IngestConsole,LogisticsBoard,ProvincialBoard,EocTimeline}.jsx`
- Offline queue in `VolunteerReport.jsx` (`margadarshan-offline-reports`)

---

## Assumptions / limits

- Identities are **demo switches**, not real AuthN (no passwords/OIDC).
- Feeds are **stubs**, not live MoHA/HEOC/fleet APIs.
- Scope matching is location-string heuristics for the two drill districts.
- Phase 5 (national registry portals, fine-tuning, partner drills) remains future work.

---

## Version

Bump: **0.4.0 → 0.5.0**
