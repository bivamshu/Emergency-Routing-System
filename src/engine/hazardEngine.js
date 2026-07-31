// src/engine/hazardEngine.js

/**
 * Normalizes coordinates into an [lat, lng] array format.
 */
const normalizeCoords = (coords) => {
  if (!coords) return [0, 0];
  if (Array.isArray(coords)) return coords;
  if (typeof coords === 'object' && coords.lat !== undefined && coords.lng !== undefined) {
    return [coords.lat, coords.lng];
  }
  return [0, 0];
};

/**
 * Returns the distance between two GPS coordinates in kilometers.
 */
const haversineDistance = (coord1, coord2) => {
  const c1 = normalizeCoords(coord1);
  const c2 = normalizeCoords(coord2);

  const R = 6371; // Earth radius in km

  const lat1 = (c1[0] * Math.PI) / 180;
  const lon1 = (c1[1] * Math.PI) / 180;
  const lat2 = (c2[0] * Math.PI) / 180;
  const lon2 = (c2[1] * Math.PI) / 180;

  const dLat = lat2 - lat1;
  const dLon = lon2 - lon1;

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;

  return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
};

/**
 * Gets impact radius based on severity if impactRadiusKm is not explicitly set.
 */
const getDefaultImpactRadius = (severity) => {
  switch (severity?.toLowerCase()) {
    case 'critical':
      return 30; // 30 km radius
    case 'high':
      return 20; // 20 km radius
    case 'medium':
      return 10; // 10 km radius
    case 'low':
      return 5;  // 5 km radius
    default:
      return 15;
  }
};

/**
 * Calculates affected villages for an incident.
 */
export const calculateAffectedVillages = (incident, villages = []) => {
  if (!incident || !incident.coordinates || !Array.isArray(villages)) {
    return [];
  }

  // Use explicit radius if available, otherwise calculate fallback by severity
  const effectiveRadius = incident.impactRadiusKm ?? getDefaultImpactRadius(incident.severity);

  return villages.map((village) => {
    const distance = haversineDistance(incident.coordinates, village.coordinates);
    const distanceKm = Math.round(distance * 100) / 100; // Keep as number with 2 decimals

    let risk = "Safe";

    if (distance <= effectiveRadius * 0.3) {
      risk = "Critical";
    } else if (distance <= effectiveRadius * 0.6) {
      risk = "High";
    } else if (distance <= effectiveRadius) {
      risk = "Medium";
    }

    return {
      ...village,
      distanceKm, // Returned as Number
      risk,
      affected: distance <= effectiveRadius,
    };
  });
};