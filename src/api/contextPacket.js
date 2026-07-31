/**
 * Gemma-ready context packet builder (Phase 2).
 * Always attaches optimization engineOptions — narrative must not invent options.
 */
import { calculateAffectedVillages } from '../engine/hazardEngine';
import { queryAssets, queryRoads } from './registryService';
import {
  runOptimizationSuite,
  runLandslideScenario,
} from '../engine/optimizationOrchestrator';
import { DEFAULT_WEATHER } from '../data/roadGraph';

export const CONTEXT_PACKET_SCHEMA_VERSION = '2.0.0';

/**
 * Build a structured context packet for decision support.
 */
export function buildContextPacket({
  incidents = [],
  selectedIncident = null,
  assets = [],
  agencies = [],
  personnel = [],
  hospitals = [],
  villages = [],
  roadSegments = [],
  shelters = [],
  warehouses = [],
  missions = [],
  engineOptions = [],
  weather = DEFAULT_WEATHER,
} = {}) {
  const focus = selectedIncident || incidents[0] || null;
  const near = focus?.coordinates || null;

  const optimization = runOptimizationSuite({
    incidents,
    selectedIncident: focus,
    assets,
    agencies,
    villages,
    hospitals,
    roadSegments,
    weather,
  });

  const affected = focus
    ? calculateAffectedVillages(focus, villages).filter((v) => v.affected)
    : [];

  const blockedRoads = queryRoads({ roadSegments, status: 'blocked' });

  const availableCritical = queryAssets({
    assets,
    agencies,
    near,
    availableOnly: true,
    limit: 15,
  });

  const oxygenAmbulances =
    optimization.ranking?.medical?.length > 0
      ? optimization.ranking.medical
      : queryAssets({
          assets,
          agencies,
          class: 'ambulance',
          capability: 'oxygen',
          near,
          availableOnly: true,
          limit: 5,
        });

  const excavators =
    optimization.ranking?.clearance?.length > 0
      ? optimization.ranking.clearance
      : queryAssets({
          assets,
          agencies,
          capability: 'landslide_clear_class_iii',
          near,
          maxEtaMins: 90,
          availableOnly: true,
          limit: 5,
        });

  const mergedOptions =
    engineOptions.length > 0 ? engineOptions : optimization.engineOptions || [];

  const packet = {
    schemaVersion: CONTEXT_PACKET_SCHEMA_VERSION,
    generatedAt: new Date().toISOString(),
    focusIncident: focus
      ? {
          id: focus.id,
          type: focus.type,
          severity: focus.severity,
          status: focus.status,
          locationName: focus.locationName || focus.location,
          coordinates: focus.coordinates,
          impactRadiusKm: focus.impactRadiusKm,
          etaMinutes: focus.etaMinutes,
          description: focus.description,
          detourRouteName: focus.detourRoute?.routeName || null,
        }
      : null,
    incidents: incidents.map((i) => ({
      id: i.id,
      type: i.type,
      severity: i.severity,
      status: i.status,
      locationName: i.locationName || i.location,
      coordinates: i.coordinates,
      impactRadiusKm: i.impactRadiusKm,
    })),
    assets: availableCritical.map(summarizeAsset),
    personnel: personnel
      .filter((p) => p.availability === 'available')
      .slice(0, 12)
      .map((p) => ({
        id: p.id,
        name: p.name,
        agencyId: p.agencyId,
        skills: p.skills,
        availability: p.availability,
      })),
    hospitals: hospitals.map((h) => ({
      id: h.id,
      name: h.name,
      coordinates: h.coordinates,
      availBeds: h.availBeds,
      capacity: h.capacity,
      oxygen: h.oxygen,
      blood: h.blood,
      doctors: h.doctors,
    })),
    villages: affected.map((v) => ({
      id: v.id,
      name: v.name,
      district: v.district,
      population: v.population,
      risk: v.risk,
      distanceKm: v.distanceKm,
      affected: v.affected,
    })),
    roadSegments: roadSegments.map((r) => ({
      id: r.id,
      name: r.name,
      status: r.status,
      blockReason: r.blockReason || null,
      relatedIncidentId: r.relatedIncidentId || null,
    })),
    shelters: shelters.map((s) => ({
      id: s.id,
      name: s.name,
      capacity: s.capacity,
      occupied: s.occupied,
      status: s.status,
      freeBeds: Math.max(0, s.capacity - s.occupied),
    })),
    warehouses: warehouses.map((w) => ({
      id: w.id,
      name: w.name,
      agencyId: w.agencyId,
      stock: w.stock,
    })),
    missions: missions.map((m) => ({
      id: m.id,
      incidentId: m.incidentId,
      title: m.title,
      status: m.status,
      assetIds: m.assetIds,
      leadAgencyId: m.leadAgencyId,
    })),
    /** Phase 2: always present — Gemma narrative must cite these */
    engineOptions: mergedOptions,
    optimization: {
      scenarioId: optimization.scenarioId,
      weather: optimization.weather,
      graphSummary: optimization.graphSummary,
      isolation: optimization.isolation,
      assignment: {
        plans: optimization.assignment.plans,
        unfilled: optimization.assignment.unfilled,
      },
      bypass: {
        focusOptions: optimization.bypass.focus?.options || [],
        blockedSegments: optimization.bypass.focus?.blockedSegments || [],
      },
      ranking: {
        clearance: (optimization.ranking.clearance || []).slice(0, 3).map(summarizeRanked),
        medical: (optimization.ranking.medical || []).slice(0, 3).map(summarizeRanked),
        heli: (optimization.ranking.heli || []).slice(0, 3).map(summarizeRanked),
      },
    },
    queryHints: {
      oxygenAmbulanceCount: oxygenAmbulances.length,
      classIiiClearanceAssets: excavators.length,
      blockedRoadCount: blockedRoads.length,
      highRiskSettlementCount:
        optimization.isolation?.summary?.isolatedCount ??
        affected.filter((v) => ['Critical', 'High'].includes(v.risk)).length,
      nearestExcavator: excavators[0] ? summarizeAsset(excavators[0]) : null,
      nearestOxygenAmbulance: oxygenAmbulances[0]
        ? summarizeAsset(oxygenAmbulances[0])
        : null,
      populationIsolated:
        optimization.isolation?.summary?.populationIsolated ?? 0,
    },
  };

  return packet;
}

function summarizeAsset(a) {
  return {
    id: a.id,
    name: a.name,
    class: a.class,
    agencyId: a.agencyId,
    agencyName: a.agencyName,
    capabilities: a.capabilities,
    status: a.status,
    coordinates: a.coordinates,
    distanceKm: a.distanceKm ?? null,
    etaMins: a.etaMins ?? null,
    fuelPct: a.fuelPct ?? null,
    score: a.score ?? null,
  };
}

function summarizeRanked(a) {
  return {
    id: a.id,
    name: a.name,
    class: a.class,
    rank: a.rank,
    score: a.score,
    etaMins: a.etaMins,
    distanceKm: a.distanceKm,
    capabilityMatch: a.capabilityMatch,
    weatherPenalty: a.weatherPenalty,
    fuelPct: a.fuelPct,
  };
}

export function buildGemmaPromptTemplate(packet, operatorQuestion) {
  return {
    system: [
      "You are an operations analyst for Margadarshan, Nepal's emergency Common Operational Picture.",
      'You advise NEOC / CDO dispatchers. You do not invent assets, roads, or capacities.',
      'ONLY recommend from contextPacket.engineOptions and contextPacket.optimization.',
      'Every answer must reference engineOptions (ranked). Do not produce a plan with an empty options array.',
      'Cite engine metrics (km, mins, scores, isolation, weather) in every recommendation.',
      'If engineOptions is empty or insufficientData applies, say so clearly.',
      'End with numbered proposed actions a human can confirm.',
    ].join(' '),
    user: {
      question: operatorQuestion,
      contextPacket: packet,
    },
    responseSchema: {
      summary: 'string',
      engineOptionIdsCited: ['string'],
      priorities: ['string'],
      actions: [
        {
          step: 'number',
          action: 'string',
          assetId: 'string|null',
          engineOptionId: 'string|null',
          rationale: 'string',
          citeMetrics: 'object',
        },
      ],
      insufficientData: ['string'],
      confidence: 'number 0-1',
    },
  };
}

/**
 * Packet-grounded narrative (Gemma stand-in). Requires engineOptions.
 */
export function synthesizeFromPacket(packet, operatorQuestion = '') {
  const q = operatorQuestion.toLowerCase();
  const options = packet.engineOptions || [];
  const hints = packet.queryHints || {};
  const focus = packet.focusIncident;
  const opt = packet.optimization || {};

  if (!options.length) {
    return {
      summary: 'No engine options available — cannot recommend without optimization output.',
      priorities: [],
      actions: [],
      engineOptionIdsCited: [],
      insufficientData: ['engineOptions empty'],
      confidence: 0.2,
      groundedInPacket: true,
      engineOptionsAttached: [],
    };
  }

  const attach = { engineOptionsAttached: options, groundedInPacket: true };

  if (
    q.includes('three village') ||
    q.includes('isolated') ||
    (q.includes('village') && (q.includes('first') || q.includes('what should')))
  ) {
    const iso = opt.isolation?.highPrioritySettlements || [];
    const clear = options.find((o) => o.type === 'heavy_equipment');
    const med = options.find((o) => o.type === 'medical_transport');
    const heli = opt.ranking?.heli?.[0];
    const weatherBlocksHeli = opt.weather?.heloFlightOk === false;

    const actions = [];
    let step = 1;

    if (heli && !weatherBlocksHeli) {
      actions.push({
        step: step++,
        action: `Deploy helicopter ${heli.id} to highest-priority isolated settlement with LZ access`,
        assetId: heli.id,
        engineOptionId: options.find((o) => o.assetId === heli.id)?.id || null,
        rationale: 'Air access when road graph isolation blocks ground paths',
        citeMetrics: { etaMins: heli.etaMins, score: heli.score },
      });
    } else if (weatherBlocksHeli) {
      actions.push({
        step: step++,
        action: 'Defer helicopter — weather envelope degraded; prioritize road clearance',
        assetId: null,
        engineOptionId: options.find((o) => o.type === 'weather_constraint')?.id || null,
        rationale: options.find((o) => o.type === 'weather_constraint')?.rationale || 'Weather',
        citeMetrics: opt.weather || {},
      });
    }

    if (clear) {
      actions.push({
        step: step++,
        action: clear.title,
        assetId: clear.assetId,
        engineOptionId: clear.id,
        rationale: clear.rationale,
        citeMetrics: clear.metrics || {},
      });
    }

    if (med) {
      actions.push({
        step: step++,
        action: `${med.title} via open-graph bypass (avoid blocked edges)`,
        assetId: med.assetId,
        engineOptionId: med.id,
        rationale: med.rationale,
        citeMetrics: med.metrics || {},
      });
    }

    return {
      summary: `Isolation engine: ${iso.length} high-priority settlements (${hints.populationIsolated || 0} pop.). Ranked plan uses ${actions.length} engine options.`,
      priorities: [
        ...iso.slice(0, 3).map((s) => `${s.name}: ${s.isolationReason || 'priority'}`),
        ...options.slice(0, 2).map((o) => o.title),
      ],
      actions,
      engineOptionIdsCited: actions.map((a) => a.engineOptionId).filter(Boolean),
      insufficientData: actions.length ? [] : ['Could not bind isolation to assets'],
      confidence: 0.86,
      ...attach,
    };
  }

  if (q.includes('excavator') || q.includes('landslide') || q.includes('bulldozer') || q.includes('class iii')) {
    const clear = options.find((o) => o.type === 'heavy_equipment') || options[0];
    const nearest = hints.nearestExcavator;
    if (!clear && !nearest) {
      return {
        summary: 'No Class III clearance option in engineOptions.',
        priorities: ['Request Army engineering detachment'],
        actions: [],
        engineOptionIdsCited: [],
        insufficientData: ['No heavy_equipment engine option'],
        confidence: 0.9,
        ...attach,
      };
    }
    const assetId = clear?.assetId || nearest?.id;
    return {
      summary: clear?.rationale || `Deploy ${assetId} for corridor clearance.`,
      priorities: [
        'Clear blocked primary corridor',
        'Restore graph path to isolated settlements',
      ],
      actions: [
        {
          step: 1,
          action: clear?.title || `Dispatch ${assetId}`,
          assetId,
          engineOptionId: clear?.id || null,
          rationale: clear?.rationale || 'Ranked clearance asset',
          citeMetrics: clear?.metrics || {
            distanceKm: nearest?.distanceKm,
            etaMins: nearest?.etaMins,
            score: nearest?.score,
          },
        },
        ...(opt.bypass?.focusOptions?.[0]
          ? [
              {
                step: 2,
                action: `Until cleared, use bypass: ${opt.bypass.focusOptions[0].title}`,
                assetId: null,
                engineOptionId: options.find((o) => o.type === 'routing')?.id || null,
                rationale: opt.bypass.focusOptions[0].rationale,
                citeMetrics: opt.bypass.focusOptions[0].metrics || {},
              },
            ]
          : []),
      ],
      engineOptionIdsCited: [clear?.id].filter(Boolean),
      insufficientData: [],
      confidence: 0.9,
      ...attach,
    };
  }

  if (q.includes('ambulance') || q.includes('oxygen')) {
    const med = options.find((o) => o.type === 'medical_transport');
    const amb = hints.nearestOxygenAmbulance;
    if (!med && !amb) {
      return {
        summary: 'No oxygen medical option in engineOptions.',
        priorities: ['Evaluate heli if weather allows'],
        actions: [],
        engineOptionIdsCited: [],
        insufficientData: ['No medical_transport engine option'],
        confidence: 0.91,
        ...attach,
      };
    }
    return {
      summary: med?.title || `Stage ${amb.id}`,
      priorities: ['Oxygen-capable transport', 'Respect weather heli penalties'],
      actions: [
        {
          step: 1,
          action: med?.title || `Dispatch ${amb.id}`,
          assetId: med?.assetId || amb.id,
          engineOptionId: med?.id || null,
          rationale: med?.rationale || 'Ranked oxygen ambulance',
          citeMetrics: med?.metrics || {
            distanceKm: amb.distanceKm,
            etaMins: amb.etaMins,
            score: amb.score,
          },
        },
      ],
      engineOptionIdsCited: [med?.id].filter(Boolean),
      insufficientData: [],
      confidence: 0.88,
      ...attach,
    };
  }

  // Default: narrate top engine options (required pattern)
  return {
    summary: focus
      ? `Focus ${focus.id} (${focus.type}). Scenario ${opt.scenarioId || 'n/a'}. ${options.length} ranked engine options.`
      : `${options.length} ranked engine options (no focus incident).`,
    priorities: options.slice(0, 3).map((o) => o.title),
    actions: options.slice(0, 5).map((o, idx) => ({
      step: idx + 1,
      action: o.title,
      assetId: o.assetId || null,
      engineOptionId: o.id,
      rationale: o.rationale,
      citeMetrics: o.metrics || {},
    })),
    engineOptionIdsCited: options.slice(0, 5).map((o) => o.id),
    insufficientData: [],
    confidence: 0.85,
    ...attach,
  };
}

export { runLandslideScenario, runOptimizationSuite };
