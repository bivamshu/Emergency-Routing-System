# Margadarshan — Phase 3 Completion

**Date:** 2026-07-31  
**App version:** 0.4.0  
**Related:** [`COP_ROADMAP.md`](./COP_ROADMAP.md) · [`PHASE_2_COMPLETION.md`](./PHASE_2_COMPLETION.md)

Phase 3 makes **Gemma the default analyst** across the COP: one recommend service, tool grounding, confirm-to-dispatch, and an audit trail.

---

## Goal

> Gemma is the default analyst across the COP.

Exit criteria: operator asks the three-village question; answer cites engine metrics and offers **confirmable** dispatch actions.

---

## Architecture

```
UI surfaces (Dashboard / Incidents / Live Map / AI Assistant)
        │
        ▼
 useGemma()  →  askGemma()  ──►  BFF /api/gemma/recommend  (optional)
        │                              │
        │                              ├─ tools over packet/registry
        │                              ├─ provider: local | ollama | google
        │                              └─ audit log
        ▼
 local fallback (packet synthesizer) if BFF down
        │
        ▼
 GemmaRecommendation (engine options + narrative + Confirm/Reject)
        │
        ▼
 dispatchAsset() + AuditContext / BFF decision log
```

---

## Delivered checklist

| # | Requirement | Status |
|---|-------------|--------|
| 1 | BFF builds packet context, calls Gemma, returns structured JSON | Done (`server/gemmaBff.js`) |
| 2 | Tool-calling / RAG-lite over registry + isolation + bypass + assignment | Done (`src/api/gemmaTools.js`) |
| 3 | Wire Incidents AI Rec., Live Map Analyze, AI Assistant, Dashboard brief | Done |
| 4 | Human confirm → dispatch / mission | Done (`confirmAction` → `dispatchAsset`) |
| 5 | Confidence, refusals, insufficient data | Done (`normalizeRecommendation`) |
| 6 | Audit log of Q&A + decisions | Done (`AuditContext` + `/audit` + BFF `/api/gemma/audit`) |

---

## How to run

### Default (local Gemma stand-in — no API key)

```bash
npm install
npm run dev:all
```

Uses `tsx` to run the BFF so it can import Vite-style `src/` modules.

- Vite: http://127.0.0.1:5173  
- BFF: http://127.0.0.1:8787 (`GEMMA_PROVIDER=local` by default)  
- Vite proxies `/api/gemma` → BFF  

If BFF is not running, the client **falls back** to the same local synthesizer in-browser.

### Ollama (real Gemma locally)

```bash
# terminal: ollama pull gemma2:9b
set GEMMA_PROVIDER=ollama
set GEMMA_MODEL=gemma2:9b
npm run dev:all
```

### Google AI Studio

```bash
set GEMMA_PROVIDER=google
set GEMMA_API_KEY=your_key
set GEMMA_MODEL=gemma-3-27b-it
npm run dev:all
```

See [`.env.example`](../.env.example).

---

## UI surfaces

| Surface | Action |
|---------|--------|
| `/ai-assistant` | Full Gemma chat; confirmable actions |
| `/` Dashboard | **Gemma brief** button (NEOC surge brief) |
| `/incidents` | **AI Rec.** opens Gemma panel + confirms |
| Live Map side panel | **Analyze with Gemma** |
| `/audit` | Recommendation + decision history |

Shared card: `src/components/emergency/GemmaRecommendation.jsx`  
Shared hook: `src/hooks/useGemma.js`

---

## Tools available to Gemma grounding

- `query_assets` — class / capability / ETA  
- `get_isolated_settlements`  
- `propose_bypass`  
- `rank_hospitals`  
- `draft_dispatch_plan`  

Tools run **before** narrative generation and are attached to the prompt/packet. Models must still cite `engineOptions` — empty options → **refusal**.

---

## Recommendation schema

```json
{
  "summary": "string",
  "priorities": ["string"],
  "actions": [{ "step": 1, "action": "", "assetId": "", "engineOptionId": "", "rationale": "", "citeMetrics": {} }],
  "engineOptionIdsCited": ["eng-clearance"],
  "insufficientData": [],
  "confidence": 0.86,
  "refused": false,
  "confirmableActions": [{ "type": "dispatch_asset", "assetId": "", "incidentId": "", "label": "" }]
}
```

---

## Verify exit criteria

1. `npm run dev:all`  
2. Select `INC-2841` (or use Demo Scripts).  
3. AI Assistant → ask: *“Three villages are isolated after a landslide…”*  
4. Confirm **Engine Options** panel appears, narrative cites metrics, **Confirm** dispatches an asset.  
5. Open `/audit` — see recommendation + `human_decision` rows.

---

## File map

```
server/gemmaBff.js
vite.config.js                 (proxy /api/gemma)
.env.example
src/api/gemmaClient.js
src/api/gemmaLocal.js
src/api/gemmaTools.js
src/hooks/useGemma.js
src/context/AuditContext.jsx
src/components/emergency/GemmaRecommendation.jsx
src/pages/cop/AuditLog.jsx
docs/PHASE_3_COMPLETION.md
```

---

## Not in Phase 3

- Production auth / multi-tenant keys (Phase 4)  
- Fine-tuning / eval harness (Phase 5)  
- Guaranteed remote model uptime (local fallback always available)

---

## One-line status

**Phase 3 complete:** a unified Gemma recommend path (BFF + local fallback), registry tools, confirm-to-dispatch, and audit logging are wired across Dashboard, Incidents, Live Map, and AI Assistant.
