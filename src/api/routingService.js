// src/api/routingService.js

const OSRM_BASE_URL = 'https://router.project-osrm.org/route/v1/driving';

/**
 * Calculates straight-line distance in kilometers using the Haversine formula.
 */
export function calculateHaversineDistance(coord1, coord2) {
  if (!coord1 || !coord2) return 0;
  const [lat1, lon1] = coord1;
  const [lat2, lon2] = coord2;

  const R = 6371; // Radius of Earth in km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

/**
 * Calculates perpendicular distance from point to a line segment in kilometers.
 */
function getPerpendicularDistance(point, lineStart, lineEnd) {
  const [pLat, pLng] = point;
  const [sLat, sLng] = lineStart;
  const [eLat, eLng] = lineEnd;

  const l2 = (eLat - sLat) ** 2 + (eLng - sLng) ** 2;
  if (l2 === 0) return calculateHaversineDistance(point, lineStart);

  let t = ((pLat - sLat) * (eLat - sLat) + (pLng - sLng) * (eLng - sLng)) / l2;
  t = Math.max(0, Math.min(1, t));

  const projection = [sLat + t * (eLat - sLat), sLng + t * (eLng - sLng)];
  return calculateHaversineDistance(point, projection);
}

/**
 * 1. Point-to-Point Route Calculation
 * Converts Leaflet [lat, lng] to OSRM [lng, lat], fetches driving route, and formats back to Leaflet [lat, lng].
 */
export async function getPointToPointRoute(startCoord, endCoord, signal = null) {
  if (!startCoord || !endCoord) {
    return { coordinates: [], distanceKm: 0, durationMins: 0 };
  }

  // Format: OSRM expects longitude,latitude
  const osrmQuery = `${startCoord[1]},${startCoord[0]};${endCoord[1]},${endCoord[0]}`;
  const url = `${OSRM_BASE_URL}/${osrmQuery}?overview=full&geometries=geojson`;

  try {
    const response = await fetch(url, { signal });
    if (!response.ok) throw new Error(`OSRM API error: ${response.status}`);

    const data = await response.json();

    if (data.code === 'Ok' && data.routes && data.routes.length > 0) {
      const route = data.routes[0];
      // Convert OSRM GeoJSON [lng, lat] -> Leaflet [lat, lng]
      const coordinates = route.geometry.coordinates.map(([lng, lat]) => [lat, lng]);
      const distanceKm = +(route.distance / 1000).toFixed(2);
      const durationMins = Math.round(route.duration / 60);

      return { coordinates, distanceKm, durationMins };
    }
  } catch (error) {
    if (error.name !== 'AbortError') {
      console.warn('OSRM route fetch failed. Using fallback vector line:', error.message);
    }
  }

  // Fallback: Direct vector line
  const fallbackDistance = calculateHaversineDistance(startCoord, endCoord);
  return {
    coordinates: [startCoord, endCoord],
    distanceKm: +fallbackDistance.toFixed(2),
    durationMins: Math.round((fallbackDistance / 30) * 60), // Assume 30 km/h average mountain speed
  };
}

/** Alias used by map components for point-to-point road geometry. */
export const getRouteCoordinates = getPointToPointRoute;

/**
 * 2. Hazard Zone Bypass Route Calculation
 * Detects hazard intersection and projects an orthogonal waypoint around the hazard radius.
 */
export async function calculateBypassRoute(startCoord, destinationCoord, hazardCoord, impactRadiusKm = 5, signal = null) {
  if (!startCoord || !destinationCoord || !hazardCoord) {
    return { coordinates: [], isDetour: false, originalDistanceKm: 0, detourDistanceKm: 0 };
  }

  const directDistance = calculateHaversineDistance(startCoord, destinationCoord);
  const perpDistToHazard = getPerpendicularDistance(hazardCoord, startCoord, destinationCoord);

  // If path is clear of hazard perimeter, calculate direct route
  if (perpDistToHazard >= impactRadiusKm) {
    const directRoute = await getPointToPointRoute(startCoord, destinationCoord, signal);
    return {
      coordinates: directRoute.coordinates,
      isDetour: false,
      originalDistanceKm: directRoute.distanceKm,
      detourDistanceKm: directRoute.distanceKm,
    };
  }

  // Path is obstructed: Calculate tangent bypass waypoint (1.5x of hazard radius offset)
  const offsetDistanceKm = impactRadiusKm * 1.5;
  const degOffset = offsetDistanceKm / 111; // 1 degree ≈ 111 km

  const [hLat, hLng] = hazardCoord;
  const [sLat, sLng] = startCoord;
  const [dLat, dLng] = destinationCoord;

  const dx = dLng - sLng;
  const dy = dLat - sLat;

  // Orthogonal vector [-dy, dx]
  const bypassWaypoint = [hLat - dx * degOffset, hLng + dy * degOffset];

  // Fetch multi-point detour route (start -> bypassWaypoint -> destination)
  const osrmWaypoints = `${startCoord[1]},${startCoord[0]};${bypassWaypoint[1]},${bypassWaypoint[0]};${destinationCoord[1]},${destinationCoord[0]}`;
  const url = `${OSRM_BASE_URL}/${osrmWaypoints}?overview=full&geometries=geojson`;

  try {
    const response = await fetch(url, { signal });
    const data = await response.json();

    if (data.code === 'Ok' && data.routes && data.routes.length > 0) {
      const route = data.routes[0];
      const coordinates = route.geometry.coordinates.map(([lng, lat]) => [lat, lng]);
      const detourDistanceKm = +(route.distance / 1000).toFixed(2);

      return {
        coordinates,
        isDetour: true,
        originalDistanceKm: +directDistance.toFixed(2),
        detourDistanceKm,
      };
    }
  } catch (err) {
    if (err.name !== 'AbortError') {
      console.warn('Detour calculation fetch failed, using fallback path:', err.message);
    }
  }

  return {
    coordinates: [startCoord, bypassWaypoint, destinationCoord],
    isDetour: true,
    originalDistanceKm: +directDistance.toFixed(2),
    detourDistanceKm: +(directDistance * 1.4).toFixed(2),
  };
}

/**
 * 3. Concurrent Facility Route Resolver
 * Fetches driving routes from incident center to multiple facilities using Promise.all().
 */
export async function getFacilityRoutes(incidentCoord, facilitiesArray, signal = null) {
  if (!incidentCoord || !Array.isArray(facilitiesArray) || facilitiesArray.length === 0) {
    return [];
  }

  const routePromises = facilitiesArray.map(async (facility) => {
    const fCoords = facility.coordinates || [facility.lat, facility.lng];
    if (!fCoords || !fCoords[0]) return null;

    const routeData = await getPointToPointRoute(incidentCoord, fCoords, signal);

    return {
      facilityId: facility.id,
      facilityName: facility.name || facility.title || 'Emergency Facility',
      type: facility.type || 'Facility',
      coordinates: routeData.coordinates,
      distanceKm: routeData.distanceKm,
      durationMins: routeData.durationMins,
    };
  });

  const results = await Promise.all(routePromises);
  return results.filter(Boolean);
}