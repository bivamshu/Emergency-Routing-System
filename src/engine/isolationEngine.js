/**
 * Isolation detection — settlements with no open graph path to HQ / hospital.
 */
import { VILLAGE_TO_NODE } from '../data/roadGraph';
import { buildLiveGraph, dijkstraShortestPath, nearestNode } from './roadGraphEngine';
import { calculateAffectedVillages, calculateDistanceKm } from './hazardEngine';

/**
 * Assess isolation for all villages given current roadSegments + incidents.
 */
export function detectIsolatedSettlements({
  villages = [],
  roadSegments = [],
  incidents = [],
  hospitals = [],
} = {}) {
  const graph = buildLiveGraph(roadSegments);

  const results = villages.map((village) => {
    const nodeId = VILLAGE_TO_NODE[village.id] || nearestNode(village.coordinates, ['settlement'])?.id;
    const hq = nearestNode(village.coordinates, ['district_hq']);
    const hospitalNode = nearestNode(village.coordinates, ['hospital']);

    const toHq = nodeId && hq
      ? dijkstraShortestPath(graph, nodeId, hq.id)
      : { reachable: false, distanceKm: Infinity, path: [], edgeIds: [] };

    const toHospital = nodeId && hospitalNode
      ? dijkstraShortestPath(graph, nodeId, hospitalNode.id)
      : { reachable: false, distanceKm: Infinity, path: [], edgeIds: [] };

    const roadIsolated = !toHq.reachable && !toHospital.reachable;
    const partiallyIsolated =
      (!toHq.reachable || !toHospital.reachable) && !roadIsolated;

    // Hazard-radius overlay
    const hazardHits = incidents
      .map((inc) => {
        const assessed = calculateAffectedVillages(inc, [village])[0];
        return assessed?.affected
          ? { incidentId: inc.id, risk: assessed.risk, distanceKm: assessed.distanceKm }
          : null;
      })
      .filter(Boolean);

    const inHazard = hazardHits.length > 0;
    const isolated = roadIsolated || (inHazard && partiallyIsolated);

    // Nearest hospital crow-flies (fallback metric)
    let nearestHospitalKm = null;
    if (hospitals.length && village.coordinates) {
      nearestHospitalKm = Math.min(
        ...hospitals
          .filter((h) => h.coordinates)
          .map((h) => calculateDistanceKm(village.coordinates, h.coordinates))
      );
      nearestHospitalKm = +nearestHospitalKm.toFixed(2);
    }

    return {
      villageId: village.id,
      name: village.name,
      district: village.district,
      population: village.population,
      graphNodeId: nodeId,
      isolated,
      roadIsolated,
      partiallyIsolated,
      inHazardZone: inHazard,
      hazardHits,
      pathToHq: toHq,
      pathToHospital: toHospital,
      nearestHospitalKm,
      isolationReason: roadIsolated
        ? 'No open road path to district HQ or hospital'
        : partiallyIsolated
          ? !toHq.reachable
            ? 'No open path to district HQ'
            : 'No open path to hospital'
          : inHazard
            ? 'Inside active hazard radius (road still open)'
            : null,
    };
  });

  const isolated = results.filter((r) => r.isolated || r.roadIsolated);
  const highPriority = results.filter(
    (r) => r.isolated || r.roadIsolated || (r.inHazardZone && r.partiallyIsolated)
  );

  return {
    graph,
    settlements: results,
    isolatedSettlements: isolated,
    highPrioritySettlements: highPriority,
    summary: {
      total: results.length,
      isolatedCount: isolated.length,
      roadIsolatedCount: results.filter((r) => r.roadIsolated).length,
      populationIsolated: isolated.reduce((s, r) => s + (r.population || 0), 0),
    },
  };
}
