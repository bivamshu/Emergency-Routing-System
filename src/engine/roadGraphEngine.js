/**
 * Road graph engine — Dijkstra over curated Nepal corridor graph.
 * Blocked ROAD_SEGMENTS remove or heavily penalize linked edges.
 */
import { GRAPH_NODES, GRAPH_EDGES } from '../data/roadGraph';
import { calculateDistanceKm } from './hazardEngine';

const BLOCKED_PENALTY_KM = 1e6;
const RESTRICTED_MULTIPLIER = 1.75;

function statusForSegment(roadSegments, segmentId) {
  if (!segmentId) return 'open';
  const seg = (roadSegments || []).find((r) => r.id === segmentId);
  return seg?.status || 'open';
}

/**
 * Build adjacency list with live road status applied.
 */
export function buildLiveGraph(roadSegments = [], { nodes = GRAPH_NODES, edges = GRAPH_EDGES } = {}) {
  const nodeMap = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const adj = {};
  nodes.forEach((n) => {
    adj[n.id] = [];
  });

  const liveEdges = edges.map((e) => {
    const status = statusForSegment(roadSegments, e.roadSegmentId);
    let costKm = e.baseKm;
    let traversable = true;

    if (status === 'blocked') {
      traversable = false;
      costKm = BLOCKED_PENALTY_KM;
    } else if (status === 'restricted') {
      costKm = e.baseKm * RESTRICTED_MULTIPLIER;
    }

    return { ...e, status, costKm, traversable };
  });

  liveEdges.forEach((e) => {
    if (!adj[e.from] || !adj[e.to]) return;
    // Keep blocked edges out of adjacency for isolation (no path)
    if (!e.traversable) return;
    adj[e.from].push({ to: e.to, edgeId: e.id, costKm: e.costKm, status: e.status, roadSegmentId: e.roadSegmentId });
    adj[e.to].push({ to: e.from, edgeId: e.id, costKm: e.costKm, status: e.status, roadSegmentId: e.roadSegmentId });
  });

  return { nodeMap, adj, liveEdges, nodes };
}

/**
 * Dijkstra shortest path. Returns null path if unreachable.
 */
export function dijkstraShortestPath(graph, startId, endId) {
  if (!graph?.adj?.[startId] || !graph?.adj?.[endId]) {
    return { distanceKm: Infinity, path: [], edgeIds: [], reachable: false };
  }
  if (startId === endId) {
    return { distanceKm: 0, path: [startId], edgeIds: [], reachable: true };
  }

  const dist = {};
  const prev = {};
  const prevEdge = {};
  const visited = new Set();

  Object.keys(graph.adj).forEach((id) => {
    dist[id] = Infinity;
  });
  dist[startId] = 0;

  while (visited.size < Object.keys(graph.adj).length) {
    let u = null;
    let best = Infinity;
    for (const id of Object.keys(dist)) {
      if (!visited.has(id) && dist[id] < best) {
        best = dist[id];
        u = id;
      }
    }
    if (u == null || best === Infinity) break;
    if (u === endId) break;
    visited.add(u);

    for (const edge of graph.adj[u] || []) {
      const alt = dist[u] + edge.costKm;
      if (alt < dist[edge.to]) {
        dist[edge.to] = alt;
        prev[edge.to] = u;
        prevEdge[edge.to] = edge.edgeId;
      }
    }
  }

  if (dist[endId] === Infinity) {
    return { distanceKm: Infinity, path: [], edgeIds: [], reachable: false };
  }

  const path = [];
  const edgeIds = [];
  for (let at = endId; at != null; at = prev[at]) {
    path.push(at);
    if (prevEdge[at]) edgeIds.push(prevEdge[at]);
    if (at === startId) break;
  }
  path.reverse();
  edgeIds.reverse();

  return {
    distanceKm: +dist[endId].toFixed(2),
    path,
    edgeIds,
    reachable: true,
  };
}

/**
 * Nearest node of given kinds to a coordinate.
 */
export function nearestNode(coordinates, kinds = null, nodes = GRAPH_NODES) {
  if (!coordinates) return null;
  let best = null;
  let bestKm = Infinity;
  for (const n of nodes) {
    if (kinds && !kinds.includes(n.kind)) continue;
    const d = calculateDistanceKm(coordinates, n.coordinates);
    if (d < bestKm) {
      bestKm = d;
      best = n;
    }
  }
  return best ? { ...best, distanceKm: +bestKm.toFixed(2) } : null;
}

export function getNode(id, nodes = GRAPH_NODES) {
  return nodes.find((n) => n.id === id) || null;
}

/**
 * Path polyline coordinates for map rendering.
 */
export function pathToCoordinates(path, nodeMap) {
  return path
    .map((id) => nodeMap[id]?.coordinates)
    .filter((c) => c && c[0] != null);
}
