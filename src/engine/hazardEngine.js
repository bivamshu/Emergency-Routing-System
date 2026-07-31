/**
 * @file hazardEngine.js
 * @description Core Spatial Hazard Engine for calculating geodesic distances,
 * affected settlements, dynamic risk levels, and GIS bounding boxes for disaster response in Nepal.
 */

const EARTH_RADIUS_KM = 6371;

/**
 * Normalizes input coordinates into a standard [lat, lng] array.
 * Accepts arrays ([lat, lng]), objects ({ lat, lng }), or GeoJSON geometries.
 *
 * @param {Array|Object} coord - Input coordinate format.
 * @returns {[number, number]|null} Normalized [lat, lng] array or null if invalid.
 */
function normalizeCoordinates(coord) {
  if (!coord) return null;

  // Array format: [lat, lng]
  if (Array.isArray(coord) && coord.length >= 2) {
    const lat = Number(coord[0]);
    const lng = Number(coord[1]);
    if (!isNaN(lat) && !isNaN(lng)) return [lat, lng];
  }

  // Object format: { lat, lng } or { latitude, longitude }
  if (typeof coord === 'object') {
    const lat = Number(coord.lat ?? coord.latitude);
    const lng = Number(coord.lng ?? coord.longitude);
    if (!isNaN(lat) && !isNaN(lng)) return [lat, lng];
  }

  return null;
}

/**
 * Calculates the great-circle distance between two geographic points using the Haversine formula.
 *
 * @param {Array|Object} coord1 - [lat, lng] or { lat, lng } of the first point.
 * @param {Array|Object} coord2 - [lat, lng] or { lat, lng } of the second point.
 * @returns {number} Geodesic distance in kilometers.
 */
export function calculateDistanceKm(coord1, coord2) {
  const p1 = normalizeCoordinates(coord1);
  const p2 = normalizeCoordinates(coord2);

  if (!p1 || !p2) return 0;

  const [lat1, lon1] = p1;
  const [lat2, lon2] = p2;

  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;

  const radLat1 = (lat1 * Math.PI) / 180;
  const radLat2 = (lat2 * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.sin(dLon / 2) * Math.sin(dLon / 2) * Math.cos(radLat1) * Math.cos(radLat2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return EARTH_RADIUS_KM * c;
}

/**
 * Evaluates impact perimeter and assigns dynamic risk levels to villages near an incident.
 *
 * @param {Object} incident - Incident object containing coordinates, severity, and optional impactRadiusKm.
 * @param {Array<Object>} villagesList - Array of village objects containing coordinates/location data.
 * @returns {Array<Object>} Enriched array of village objects sorted by distance ascending.
 */
export function calculateAffectedVillages(incident, villagesList = []) {
  if (!incident || !Array.isArray(villagesList)) {
    return Array.isArray(villagesList) ? villagesList : [];
  }

  const incidentCoord = normalizeCoordinates(
    incident.coordinates || incident.location || incident.coord
  );

  if (!incidentCoord) {
    return villagesList.map((village) => ({
      ...village,
      distanceKm: 0,
      affected: false,
      riskLevel: 'Safe',
      risk: 'Safe',
    }));
  }

  const impactRadiusKm = Number(incident.impactRadiusKm || incident.radiusKm) || 10;
  const incidentSeverity = String(incident.severity || 'Medium').toLowerCase();

  const evaluatedVillages = villagesList.map((village) => {
    const villageCoord = normalizeCoordinates(
      village.coordinates || village.location || [village.lat, village.lng]
    );

    if (!villageCoord) {
      return {
        ...village,
        distanceKm: Infinity,
        affected: false,
        riskLevel: 'Safe',
        risk: 'Safe',
      };
    }

    const distanceKm = Number(calculateDistanceKm(incidentCoord, villageCoord).toFixed(2));
    const affected = distanceKm <= impactRadiusKm;
    const villageBaseRisk = String(village.riskLevel || village.risk || 'Low').toLowerCase();

    let calculatedRisk = 'Safe';

    if (distanceKm <= impactRadiusKm * 0.3 || (affected && incidentSeverity === 'critical')) {
      calculatedRisk = 'Critical';
    } else if (distanceKm <= impactRadiusKm * 0.6 || (affected && villageBaseRisk === 'high')) {
      calculatedRisk = 'High';
    } else if (affected) {
      calculatedRisk = 'Medium';
    }

    return {
      ...village,
      distanceKm,
      affected,
      riskLevel: calculatedRisk,
      risk: calculatedRisk, // Maintained for backwards compatibility
    };
  });

  return evaluatedVillages.sort((a, b) => a.distanceKm - b.distanceKm);
}

/**
 * Calculates a bounding box [minLat, minLng, maxLat, maxLng] around a center coordinate.
 * Useful for spatial indexing, Leaflet `fitBounds`, or OSRM bounding box constraints.
 *
 * @param {Array|Object} incidentCoord - Center point coordinates.
 * @param {number} radiusKm - Radius in kilometers around ground zero.
 * @returns {[number, number, number, number]|null} [minLat, minLng, maxLat, maxLng] or null if invalid.
 */
export function getHazardBoundingBox(incidentCoord, radiusKm = 10) {
  const coord = normalizeCoordinates(incidentCoord);
  if (!coord) return null;

  const [lat, lng] = coord;
  const safeRadius = Math.max(0.1, Number(radiusKm) || 10);

  // Angular distance in radians
  const radDist = safeRadius / EARTH_RADIUS_KM;
  const radLat = (lat * Math.PI) / 180;
  const radLng = (lng * Math.PI) / 180;

  const minLatRad = radLat - radDist;
  const maxLatRad = radLat + radDist;

  // Longitudinal difference accounting for latitude contraction
  const deltaLngRad = Math.asin(Math.sin(radDist) / Math.cos(radLat));
  const minLngRad = radLng - deltaLngRad;
  const maxLngRad = radLng + deltaLngRad;

  const minLat = +(minLatRad * (180 / Math.PI)).toFixed(6);
  const maxLat = +(maxLatRad * (180 / Math.PI)).toFixed(6);
  const minLng = +(minLngRad * (180 / Math.PI)).toFixed(6);
  const maxLng = +(maxLngRad * (180 / Math.PI)).toFixed(6);

  return [minLat, minLng, maxLat, maxLng];
}

/**
 * Evaluates an array of villages and returns the highest overall severity status string.
 *
 * @param {Array<Object>} affectedVillages - List of village objects enriched with risk/riskLevel.
 * @returns {string} Highest risk priority string ('Critical' | 'High' | 'Medium' | 'Safe').
 */
export function getHighestRiskLevel(affectedVillages = []) {
  if (!Array.isArray(affectedVillages) || affectedVillages.length === 0) {
    return 'Safe';
  }

  const priorityMap = {
    critical: 4,
    high: 3,
    medium: 2,
    safe: 1,
    low: 1,
  };

  let maxPriority = 1;
  let highestRiskStr = 'Safe';

  for (const village of affectedVillages) {
    const rawRisk = String(village.riskLevel || village.risk || 'Safe').toLowerCase();
    const currentPriority = priorityMap[rawRisk] || 1;

    if (currentPriority > maxPriority) {
      maxPriority = currentPriority;
      if (currentPriority === 4) highestRiskStr = 'Critical';
      else if (currentPriority === 3) highestRiskStr = 'High';
      else if (currentPriority === 2) highestRiskStr = 'Medium';
    }
  }

  return highestRiskStr;
}