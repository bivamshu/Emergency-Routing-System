/**
 * Phase 2 optimization orchestrator.
 * Runs graph isolation, ranking, multi-incident assignment, and bypass options
 * into a single engineResult object for context packets & UI.
 */
import { DEFAULT_WEATHER } from '../data/roadGraph';
import { detectIsolatedSettlements } from './isolationEngine';
import { rankAssets } from './rankingEngine';
import { assignAssetsToIncidents } from './assignmentEngine';
import { buildAllBypassOptions, buildBypassOptions } from './bypassEngine';
import { buildLiveGraph } from './roadGraphEngine';

/**
 * Run full Phase 2 optimization suite (sync).
 */
export function runOptimizationSuite({
  incidents = [],
  selectedIncident = null,
  assets = [],
  agencies = [],
  villages = [],
  hospitals = [],
  roadSegments = [],
  weather = DEFAULT_WEATHER,
} = {}) {
  const focus = selectedIncident || incidents[0] || null;

  const isolation = detectIsolatedSettlements({
    villages,
    roadSegments,
    incidents,
    hospitals,
  });

  const graph = buildLiveGraph(roadSegments);
  const blockedEdges = graph.liveEdges.filter((e) => e.status === 'blocked');
  const restrictedEdges = graph.liveEdges.filter((e) => e.status === 'restricted');

  const bypassByIncident = buildAllBypassOptions({ incidents, roadSegments });
  const focusBypass = focus
    ? buildBypassOptions({ incident: focus, roadSegments })
    : { options: [], blockedSegments: [] };

  const assignment = assignAssetsToIncidents({
    incidents,
    assets,
    agencies,
    weather,
    maxIncidents: 3,
  });

  const rankedForFocus = focus
    ? {
        clearance: rankAssets({
          assets,
          agencies,
          near: focus.coordinates,
          requiredCapabilities: ['landslide_clear_class_iii'],
          preferredClasses: ['excavator', 'bulldozer'],
          weather,
          maxEtaMins: 90,
          limit: 5,
        }),
        medical: rankAssets({
          assets,
          agencies,
          near: focus.coordinates,
          requiredCapabilities: ['oxygen'],
          preferredClasses: ['ambulance', 'helicopter'],
          weather,
          maxEtaMins: 60,
          limit: 5,
        }),
        waterRescue: rankAssets({
          assets,
          agencies,
          near: focus.coordinates,
          requiredCapabilities: ['swift_water'],
          preferredClasses: ['rescue_vehicle', 'boat'],
          weather,
          maxEtaMins: 75,
          limit: 5,
        }),
        heli: rankAssets({
          assets,
          agencies,
          near: focus.coordinates,
          preferredClasses: ['helicopter'],
          weather,
          limit: 5,
        }),
      }
    : { clearance: [], medical: [], waterRescue: [], heli: [] };

  const engineOptions = buildEngineOptionsList({
    focus,
    focusBypass,
    rankedForFocus,
    isolation,
    assignment,
    weather,
  });

  return {
    generatedAt: new Date().toISOString(),
    weather,
    graphSummary: {
      nodeCount: graph.nodes.length,
      edgeCount: graph.liveEdges.length,
      blockedEdgeCount: blockedEdges.length,
      restrictedEdgeCount: restrictedEdges.length,
      blockedEdgeIds: blockedEdges.map((e) => e.id),
    },
    isolation: {
      summary: isolation.summary,
      highPrioritySettlements: isolation.highPrioritySettlements.map((s) => ({
        villageId: s.villageId,
        name: s.name,
        district: s.district,
        population: s.population,
        isolated: s.isolated,
        roadIsolated: s.roadIsolated,
        isolationReason: s.isolationReason,
        pathToHqKm: s.pathToHq.reachable ? s.pathToHq.distanceKm : null,
        pathToHospitalKm: s.pathToHospital.reachable
          ? s.pathToHospital.distanceKm
          : null,
      })),
    },
    ranking: rankedForFocus,
    assignment,
    bypass: {
      focus: focusBypass,
      all: bypassByIncident,
    },
    engineOptions,
    scenarioId: focus?.id === 'INC-2841' ? 'landslide-sindhu-canned' : 'live-composite',
  };
}

function buildEngineOptionsList({
  focus,
  focusBypass,
  rankedForFocus,
  isolation,
  assignment,
  weather,
}) {
  const options = [];

  const topClear = rankedForFocus.clearance[0];
  if (topClear) {
    options.push({
      id: 'eng-clearance',
      type: 'heavy_equipment',
      rank: 1,
      title: `Deploy ${topClear.id} for Class III clearance`,
      assetId: topClear.id,
      etaMins: topClear.etaMins,
      distanceKm: topClear.distanceKm,
      score: topClear.score,
      rationale: `Multi-criteria rank #1 (score ${topClear.score}): ETA ${topClear.etaMins} min, fuel ${topClear.fuelPct}%, cap match ${topClear.capabilityMatch}.`,
      metrics: {
        etaMins: topClear.etaMins,
        distanceKm: topClear.distanceKm,
        score: topClear.score,
        fuelPct: topClear.fuelPct,
        weatherPenalty: topClear.weatherPenalty,
      },
    });
  }

  const topMed = rankedForFocus.medical[0];
  if (topMed) {
    options.push({
      id: 'eng-medical',
      type: 'medical_transport',
      rank: options.length + 1,
      title: `Stage ${topMed.id} (oxygen medical)`,
      assetId: topMed.id,
      etaMins: topMed.etaMins,
      distanceKm: topMed.distanceKm,
      score: topMed.score,
      rationale: `Best oxygen-capable transport under weather envelope (heli penalty applied when relevant).`,
      metrics: {
        etaMins: topMed.etaMins,
        distanceKm: topMed.distanceKm,
        score: topMed.score,
        weatherPenalty: topMed.weatherPenalty,
      },
    });
  }

  const bypass = focusBypass.options?.[0];
  if (bypass) {
    options.push({
      id: 'eng-bypass',
      type: 'routing',
      rank: options.length + 1,
      title: bypass.title,
      rationale: bypass.rationale,
      metrics: bypass.metrics,
      bypassOptionId: bypass.id,
    });
  }

  const isolated = isolation.highPrioritySettlements || [];
  if (isolated.length) {
    options.push({
      id: 'eng-isolation',
      type: 'triage',
      rank: options.length + 1,
      title: `Prioritize ${isolated.length} graph-isolated / high-priority settlements`,
      rationale: isolated
        .slice(0, 4)
        .map(
          (s) =>
            `${s.name}${s.roadIsolated ? ' [road-isolated]' : ''}${s.isolationReason ? `: ${s.isolationReason}` : ''}`
        )
        .join('; '),
      metrics: {
        settlementCount: isolated.length,
        populationAtRisk: isolation.summary.populationIsolated,
      },
    });
  }

  // Multi-incident assignment summary
  const plan = assignment.plans?.[0];
  if (plan?.assignments?.length) {
    options.push({
      id: 'eng-assignment',
      type: 'multi_asset_assignment',
      rank: options.length + 1,
      title: `Greedy assignment for ${plan.incidentId}`,
      rationale: plan.assignments
        .map((a) => `${a.role}: ${a.assetId} (${a.etaMins} min)`)
        .join('; '),
      metrics: {
        assignmentCount: plan.assignments.length,
        unfilled: assignment.unfilled?.length || 0,
      },
      assignments: plan.assignments,
    });
  }

  if (weather && weather.heloFlightOk === false) {
    options.push({
      id: 'eng-weather',
      type: 'weather_constraint',
      rank: options.length + 1,
      title: 'Helicopter flight envelope degraded',
      rationale: `Rain ${weather.rainMmHr} mm/hr, ceiling ${weather.ceilingFt} ft, visibility ${weather.visibilityKm} km — heli options scored with weather penalty.`,
      metrics: { ...weather },
    });
  }

  if (!focus) {
    options.push({
      id: 'eng-no-focus',
      type: 'system',
      rank: 1,
      title: 'Select an incident to rank local options',
      rationale: 'Optimization suite needs a focus incident for ETA anchoring.',
      metrics: {},
    });
  }

  return options.map((o, i) => ({ ...o, rank: i + 1 }));
}

/**
 * Canned landslide scenario runner (exit criteria helper).
 */
export function runLandslideScenario(ctx) {
  const landslide = (ctx.incidents || []).find((i) => i.id === 'INC-2841') || ctx.selectedIncident;
  return runOptimizationSuite({
    ...ctx,
    selectedIncident: landslide,
    incidents: ctx.incidents?.length ? ctx.incidents : landslide ? [landslide] : [],
  });
}
