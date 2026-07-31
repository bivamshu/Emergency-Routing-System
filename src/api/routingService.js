// src/api/routingService.js

/**
 * Decodes OSRM encoded polyline string (Precision 5) into an array of [lat, lng] coordinates
 * @param {string} str - Encoded polyline string
 * @param {number} precision - Polyline precision (default 5 for OSRM)
 * @returns {Array<[number, number]>} Array of [latitude, longitude] pairs
 */
const decodePolyline = (str, precision = 5) => {
    let index = 0;
    let lat = 0;
    let lng = 0;
    const coordinates = [];
    const factor = Math.pow(10, precision);
  
    while (index < str.length) {
      let byte;
      let shift = 0;
      let result = 0;
  
      // Decode Latitude
      do {
        byte = str.charCodeAt(index++) - 63;
        result |= (byte & 0x1f) << shift;
        shift += 5;
      } while (byte >= 0x20);
  
      const deltaLat = (result & 1) !== 0 ? ~(result >> 1) : result >> 1;
      lat += deltaLat;
  
      // Decode Longitude
      shift = 0;
      result = 0;
      do {
        byte = str.charCodeAt(index++) - 63;
        result |= (byte & 0x1f) << shift;
        shift += 5;
      } while (byte >= 0x20);
  
      const deltaLng = (result & 1) !== 0 ? ~(result >> 1) : result >> 1;
      lng += deltaLng;
  
      coordinates.push([lat / factor, lng / factor]);
    }
  
    return coordinates;
  };
  
  // Public OSRM Server Base URL (Replace with your self-hosted backend/AI service endpoint in production)
  const OSRM_BASE_URL = 'https://router.project-osrm.org/route/v1/driving';
  
  /**
   * Fetches an optimal driving route between origin and destination coordinates.
   * 
   * @param {[number, number]} origin - [lat, lng] of origin (e.g., Hospital or Ambulance base)
   * @param {[number, number]} destination - [lat, lng] of emergency site
   * @returns {Promise<{ coordinates: Array<[number, number]>, distanceKm: string, durationMin: number }>}
   */
  export const getRouteCoordinates = async (origin, destination) => {
    try {
      // OSRM expects coordinates in "longitude,latitude" format
      const start = `${origin[1]},${origin[0]}`;
      const end = `${destination[1]},${destination[0]}`;
      
      const response = await fetch(
        `${OSRM_BASE_URL}/${start};${end}?overview=full&geometries=polyline`
      );
  
      if (!response.ok) {
        throw new Error(`OSRM API error: ${response.statusText}`);
      }
  
      const data = await response.json();
  
      if (!data.routes || data.routes.length === 0) {
        throw new Error('No route found between specified points');
      }
  
      const primaryRoute = data.routes[0];
      const decodedCoords = decodePolyline(primaryRoute.geometry);
  
      return {
        coordinates: decodedCoords,
        distanceKm: (primaryRoute.distance / 1000).toFixed(1), // convert meters to km
        durationMin: Math.round(primaryRoute.duration / 60),  // convert seconds to min
      };
    } catch (error) {
      console.error('Error fetching route from OSRM:', error);
      throw error;
    }
  };
  
  /**
   * Fetches emergency routing layer data (Primary Rescue Path, Detour, and Hazard Segment)
   * Integrates with OSRM and applies fallback routing metadata for UI visualization.
   * 
   * @param {[number, number]} startCoords - Origin [lat, lng]
   * @param {[number, number]} targetCoords - Destination [lat, lng]
   * @param {Array<[number, number]>} [waypointDetour] - Optional waypoint to route around hazard
   */
  export const fetchEmergencyRouteLayers = async (startCoords, targetCoords, waypointDetour) => {
    try {
      // 1. Fetch Primary Route
      const rescueRoute = await getRouteCoordinates(startCoords, targetCoords);
  
      let detourRoute = null;
      if (waypointDetour) {
        // 2. Fetch Detour Route via waypoint if hazard is present
        const start = `${startCoords[1]},${startCoords[0]}`;
        const via = `${waypointDetour[1]},${waypointDetour[0]}`;
        const end = `${targetCoords[1]},${targetCoords[0]}`;
  
        const detourResponse = await fetch(
          `${OSRM_BASE_URL}/${start};${via};${end}?overview=full&geometries=polyline`
        );
        const detourData = await detourResponse.json();
  
        if (detourData.routes && detourData.routes.length > 0) {
          detourRoute = {
            coordinates: decodePolyline(detourData.routes[0].geometry),
            distanceKm: (detourData.routes[0].distance / 1000).toFixed(1),
            durationMin: Math.round(detourData.routes[0].duration / 60),
          };
        }
      }
  
      return {
        rescuePath: {
          type: 'RESCUE_PATH',
          color: '#10b981', // Emerald Green
          coordinates: rescueRoute.coordinates,
          etaMinutes: rescueRoute.durationMin,
          distanceKm: rescueRoute.distanceKm,
        },
        detourPath: detourRoute
          ? {
              type: 'DETOUR_PATH',
              color: '#f59e0b', // Amber/Yellow
              coordinates: detourRoute.coordinates,
              etaMinutes: detourRoute.durationMin,
              distanceKm: detourRoute.distanceKm,
            }
          : null,
      };
    } catch (error) {
      console.warn('Falling back to static route geometries due to API error.');
      return null;
    }
  };