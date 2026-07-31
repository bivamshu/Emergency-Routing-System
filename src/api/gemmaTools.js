/**
 * Shared Gemma tool definitions + executors over a context packet / registry snapshot.
 * Used by both the browser client (local mode) and the BFF.
 */

export const GEMMA_TOOLS = [
  {
    name: 'query_assets',
    description:
      'Find registry assets by class/capability near the focus incident. Returns ranked matches from the packet/registry only.',
    parameters: {
      class: 'string?',
      capability: 'string?',
      maxEtaMins: 'number?',
      availableOnly: 'boolean?',
    },
  },
  {
    name: 'get_isolated_settlements',
    description: 'List settlements flagged isolated by the optimization engine.',
    parameters: {},
  },
  {
    name: 'propose_bypass',
    description: 'Return structured bypass options for the focus incident.',
    parameters: {},
  },
  {
    name: 'rank_hospitals',
    description: 'Rank hospitals by bed/oxygen/blood needs from the packet.',
    parameters: { need: 'ICU|oxygen|OR|beds?' },
  },
  {
    name: 'draft_dispatch_plan',
    description: 'Return multi-incident assignment plan from the optimization engine.',
    parameters: {},
  },
];

/**
 * Execute tools against a context packet (and optional live registry snapshot).
 */
export function executeGemmaTool(toolName, args = {}, packet = {}, registry = {}) {
  const assets = registry.assets || packet.assets || [];
  const optimization = packet.optimization || {};

  switch (toolName) {
    case 'query_assets': {
      let hits = [...assets];
      if (args.availableOnly !== false) {
        hits = hits.filter((a) => a.status === 'available' || a.status == null);
      }
      if (args.class) hits = hits.filter((a) => a.class === args.class);
      if (args.capability) {
        hits = hits.filter((a) => (a.capabilities || []).includes(args.capability));
      }
      if (args.maxEtaMins != null) {
        hits = hits.filter((a) => a.etaMins == null || a.etaMins <= args.maxEtaMins);
      }
      hits.sort((a, b) => (a.etaMins ?? 999) - (b.etaMins ?? 999) || (a.score ?? 1) - (b.score ?? 1));
      return { tool: toolName, results: hits.slice(0, 8) };
    }
    case 'get_isolated_settlements': {
      return {
        tool: toolName,
        results: optimization.isolation?.highPrioritySettlements || [],
        summary: optimization.isolation?.summary || null,
      };
    }
    case 'propose_bypass': {
      return {
        tool: toolName,
        results: optimization.bypass?.focusOptions || [],
        blockedSegments: optimization.bypass?.blockedSegments || [],
      };
    }
    case 'rank_hospitals': {
      const need = (args.need || 'beds').toLowerCase();
      const hospitals = [...(packet.hospitals || [])];
      hospitals.sort((a, b) => {
        if (need === 'oxygen') {
          const rank = { Full: 0, Medium: 1, Low: 2 };
          return (rank[a.oxygen] ?? 9) - (rank[b.oxygen] ?? 9);
        }
        return (b.availBeds || 0) - (a.availBeds || 0);
      });
      return { tool: toolName, need, results: hospitals.slice(0, 5) };
    }
    case 'draft_dispatch_plan': {
      return {
        tool: toolName,
        results: optimization.assignment?.plans || [],
        unfilled: optimization.assignment?.unfilled || [],
      };
    }
    default:
      return { tool: toolName, error: `Unknown tool: ${toolName}` };
  }
}

/**
 * Auto-run a useful tool bundle for the question (RAG-lite grounding).
 */
export function runToolBundle(question, packet, registry = {}) {
  const q = (question || '').toLowerCase();
  const calls = [];

  if (q.includes('excavator') || q.includes('landslide') || q.includes('bulldozer') || q.includes('class iii')) {
    calls.push(
      executeGemmaTool(
        'query_assets',
        { capability: 'landslide_clear_class_iii', maxEtaMins: 90, availableOnly: true },
        packet,
        registry
      )
    );
    calls.push(executeGemmaTool('propose_bypass', {}, packet, registry));
  }
  if (q.includes('ambulance') || q.includes('oxygen') || q.includes('hospital')) {
    calls.push(
      executeGemmaTool(
        'query_assets',
        { class: 'ambulance', capability: 'oxygen', availableOnly: true },
        packet,
        registry
      )
    );
    calls.push(executeGemmaTool('rank_hospitals', { need: 'oxygen' }, packet, registry));
  }
  if (q.includes('isolat') || q.includes('village') || q.includes('three')) {
    calls.push(executeGemmaTool('get_isolated_settlements', {}, packet, registry));
    calls.push(executeGemmaTool('draft_dispatch_plan', {}, packet, registry));
  }
  if (q.includes('plan') || q.includes('assign') || q.includes('dispatch')) {
    calls.push(executeGemmaTool('draft_dispatch_plan', {}, packet, registry));
  }
  if (!calls.length) {
    calls.push(executeGemmaTool('draft_dispatch_plan', {}, packet, registry));
    calls.push(executeGemmaTool('get_isolated_settlements', {}, packet, registry));
  }

  return calls;
}

/**
 * Normalize any model/local output into the Phase 3 recommendation schema.
 */
export function normalizeRecommendation(raw, packet, { conversational = false } = {}) {
  const options = packet?.engineOptions || [];
  const base = {
    summary: raw?.summary || 'No summary provided.',
    chatText: raw?.chatText || raw?.summary || '',
    priorities: Array.isArray(raw?.priorities) ? raw.priorities : [],
    actions: Array.isArray(raw?.actions) ? raw.actions : [],
    engineOptionIdsCited: Array.isArray(raw?.engineOptionIdsCited)
      ? raw.engineOptionIdsCited
      : [],
    insufficientData: Array.isArray(raw?.insufficientData) ? raw.insufficientData : [],
    confidence: typeof raw?.confidence === 'number' ? raw.confidence : 0.5,
    groundedInPacket: true,
    engineOptionsAttached: options,
    refused: !!raw?.refused,
    refusalReason: raw?.refusalReason || null,
  };

  // Prefer explicit confirmableActions from conversational builder
  if (Array.isArray(raw?.confirmableActions) && raw.confirmableActions.length) {
    base.confirmableActions = raw.confirmableActions.map((a, i) => ({
      id: a.id || `confirm-${i}-${a.assetId}`,
      type: 'dispatch_asset',
      label: a.label || `Confirm: ${a.assetId}`,
      assetId: a.assetId,
      incidentId: a.incidentId || packet?.focusIncident?.id || null,
      engineOptionId: a.engineOptionId || null,
      citeMetrics: a.citeMetrics || {},
      status: 'pending',
    }));
  } else {
    base.confirmableActions = (base.actions || [])
      .filter((a) => a.assetId)
      .map((a) => ({
        id: `confirm-${a.step}-${a.assetId}`,
        type: 'dispatch_asset',
        label: `Confirm: ${a.action}`,
        assetId: a.assetId,
        incidentId: packet?.focusIncident?.id || null,
        engineOptionId: a.engineOptionId || null,
        citeMetrics: a.citeMetrics || {},
        status: 'pending',
      }));
  }

  // Conversational chat may answer without engine options; only hard-refuse structured mode
  if (!options.length && !base.refused && !conversational && !raw?.chatText) {
    base.refused = true;
    base.refusalReason = 'engineOptions empty — cannot ground recommendation';
    base.insufficientData = [...base.insufficientData, 'engineOptions empty'];
    base.confidence = Math.min(base.confidence, 0.25);
  } else if (!options.length && conversational) {
    base.insufficientData = [
      ...base.insufficientData,
      'engineOptions thin — answered from incidents/fleet/registry',
    ];
  }

  return base;
}
