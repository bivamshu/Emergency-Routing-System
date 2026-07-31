/**
 * Bypass / corridor options per incident (structured for Gemma).
 * Combines curated detourRoute, live graph Dijkstra, and blocked segment metadata.
 */
import { buildLiveGraph, dijkstraShortestPath, nearestNode, pathToCoordinates } from './roadGraphEngine';
import { calculateHaversineDistance } from '../api/routingService';
import { GRAPH_EDGES } from '../data/roadGraph';

/**
 * Build ranked bypass options for a single incident.
 */
export function buildBypassOptions({
  incident,
  roadSegments = [],
  destinationKind = 'hospital',
} = {}) {
  if (!incident?.coordinates) {
    return { incidentId: null, options: [], blockedSegments: [] };
  }

  const graph = buildLiveGraph(roadSegments);
  const start = nearestNode(incident.coordinates, ['junction', 'settlement', 'district_hq']);
  const dest =
    nearestNode(incident.coordinates, [destinationKind]) ||
    nearestNode(incident.coordinates, ['hospital', 'district_hq']);

  const blockedSegments = (roadSegments || []).filter(
    (r) =>
      r.status === 'blocked' &&
      (!r.relatedIncidentId || r.relatedIncidentId === incident.id)
  );

  const options = [];

  // Option A: configured mock detour
  if (incident.detourRoute) {
    const d = incident.detourRoute;
    const startPt = d.startCoordinate || incident.coordinates;
    const endPt = d.reconnectCoordinate || dest?.coordinates;
    const directKm = endPt
      ? +calculateHaversineDistance(startPt, endPt).toFixed(2)
      : null;
    const viaKm = d.waypoints?.length
      ? +(
          calculateHaversineDistance(startPt, d.waypoints[0]) +
          calculateHaversineDistance(d.waypoints[0], endPt)
        ).toFixed(2)
      : directKm;

    options.push({
      id: `bypass-configured-${incident.id}`,
      type: 'configured_detour',
      rank: 1,
      title: d.routeName || 'Configured site avoidance detour',
      isDetour: true,
      originalDistanceKm: directKm,
      bypassDistanceKm: viaKm,
      estimatedDelayMins: viaKm && directKm ? Math.round(((viaKm - directKm) / 30) * 60) : incident.etaMinutes || 20,
      waypoints: d.waypoints || [],
      startCoordinate: startPt,
      endCoordinate: endPt,
      coordinates: [startPt, ...(d.waypoints || []), endPt].filter(Boolean),
      blockedSegmentIds: blockedSegments.map((b) => b.id),
      rationale: `Uses pre-planned corridor avoiding ${incident.locationName}.`,
      metrics: { originalDistanceKm: directKm, bypassDistanceKm: viaKm },
    });
  }

  // Option B: graph shortest path on live (open) edges
  if (start && dest) {
    const livePath = dijkstraShortestPath(graph, start.id, dest.id);
    if (livePath.reachable) {
      options.push({
        id: `bypass-graph-open-${incident.id}`,
        type: 'graph_open_path',
        rank: options.length + 1,
        title: `Open-graph path ${start.name} → ${dest.name}`,
        isDetour: true,
        originalDistanceKm: null,
        bypassDistanceKm: livePath.distanceKm,
        estimatedDelayMins: Math.round((livePath.distanceKm / 30) * 60),
        pathNodeIds: livePath.path,
        edgeIds: livePath.edgeIds,
        coordinates: pathToCoordinates(livePath.path, graph.nodeMap),
        blockedSegmentIds: [],
        rationale: 'Dijkstra over currently traversable corridor edges.',
        metrics: {
          bypassDistanceKm: livePath.distanceKm,
          hops: livePath.path.length - 1,
        },
      });
    }
  }

  // Option C: what-if — ignore blocks (ideal direct on full graph)
  if (start && dest) {
    const fullyOpen = buildLiveGraph(
      (roadSegments || []).map((r) => ({ ...r, status: 'open' }))
    );
    const ideal = dijkstraShortestPath(fullyOpen, start.id, dest.id);
    const live = dijkstraShortestPath(graph, start.id, dest.id);

    if (ideal.reachable) {
      options.push({
        id: `bypass-ideal-${incident.id}`,
        type: 'ideal_cleared_corridor',
        rank: options.length + 1,
        title: 'Ideal path if blockage cleared',
        isDetour: false,
        originalDistanceKm: ideal.distanceKm,
        bypassDistanceKm: live.reachable ? live.distanceKm : null,
        estimatedDelayMins:
          live.reachable && ideal.reachable
            ? Math.round(((live.distanceKm - ideal.distanceKm) / 30) * 60)
            : null,
        pathNodeIds: ideal.path,
        edgeIds: ideal.edgeIds,
        coordinates: pathToCoordinates(ideal.path, fullyOpen.nodeMap),
        blockedSegmentIds: blockedSegments.map((b) => b.id),
        rationale: live.reachable
          ? `Clearing blockage saves ~${Math.max(0, +(live.distanceKm - ideal.distanceKm).toFixed(1))} km vs live open path.`
          : 'No live open path — clearance restores connectivity.',
        metrics: {
          idealKm: ideal.distanceKm,
          liveKm: live.reachable ? live.distanceKm : null,
          clearedSavesKm:
            live.reachable
              ? +Math.max(0, live.distanceKm - ideal.distanceKm).toFixed(2)
              : null,
        },
      });
    }
  }

  // Option D: list edges that must be cleared (from blocked GRAPH_EDGES)
  const clearanceEdges = GRAPH_EDGES.filter((e) =>
    blockedSegments.some((b) => b.id === e.roadSegmentId)
  );
  if (clearanceEdges.length) {
    options.push({
      id: `bypass-clearance-${incident.id}`,
      type: 'clearance_required',
      rank: options.length + 1,
      title: 'Heavy equipment clearance targets',
      isDetour: false,
      edgeIds: clearanceEdges.map((e) => e.id),
      blockedSegmentIds: blockedSegments.map((b) => b.id),
      rationale: `Clear ${blockedSegments.map((b) => b.name).join('; ')} to restore primary corridor.`,
      metrics: {
        edgesToClear: clearanceEdges.length,
        blockedCount: blockedSegments.length,
      },
    });
  }

  return {
    incidentId: incident.id,
    options: options.map((o, i) => ({ ...o, rank: i + 1 })),
    blockedSegments: blockedSegments.map((b) => ({
      id: b.id,
      name: b.name,
      status: b.status,
      blockReason: b.blockReason,
    })),
  };
}

/**
 * Bypass options for all active incidents.
 */
export function buildAllBypassOptions({ incidents = [], roadSegments = [] } = {}) {
  return incidents.map((incident) =>
    buildBypassOptions({ incident, roadSegments })
  );
}
