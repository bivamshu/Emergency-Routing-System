// src/components/map/RouteLayer.jsx
import React, { useState, useEffect } from 'react';
import { Polyline, Tooltip, Popup } from 'react-leaflet';
import { useEmergency, useMapState } from '../../hooks/useEmergency';
import {
  calculateBypassRoute,
  getFacilityRoutes,
  getPointToPointRoute,
} from '../../api/routingService';
import { Loader2 } from 'lucide-react';
import { MAP_COLORS } from '../../utils/mapColors';

export default function RouteLayer() {
  const { selectedIncident, vehicles, hospitals, policePosts } = useEmergency();
  const { activeLayerFilters } = useMapState();

  const [isLoading, setIsLoading] = useState(false);
  const [routesState, setRoutesState] = useState({
    bypassRoute: null,
    hospitalRoutes: [],
    policeRoutes: [],
    dispatchRoutes: [],
  });

  useEffect(() => {
    const abortController = new AbortController();
    const { signal } = abortController;

    async function computeAllLayerRoutes() {
      if (!selectedIncident) {
        setRoutesState({
          bypassRoute: null,
          hospitalRoutes: [],
          policeRoutes: [],
          dispatchRoutes: [],
        });
        return;
      }

      setIsLoading(true);
      const incCoords = selectedIncident.coordinates || [selectedIncident.lat, selectedIncident.lng];
      const radiusKm = selectedIncident.impactRadiusKm || 5;

      try {
        // 1. Bypass: prefer configured detour endpoints, else nearest police/hospital destination
        let bypassData = null;
        const detour = selectedIncident.detourRoute;
        const destCoords =
          detour?.reconnectCoordinate ||
          selectedIncident.destinationCoordinates ||
          selectedIncident.nearbyPoliceStations?.[0]?.coordinates ||
          selectedIncident.nearbyHospitals?.[0]?.coordinates;

        const startCoords = detour?.startCoordinate || incCoords;

        if (destCoords) {
          bypassData = await calculateBypassRoute(
            startCoords,
            destCoords,
            incCoords,
            radiusKm,
            signal
          );
        }

        // 2. Medical routes — prefer incident nearby hospitals, else global list with coords
        const medicalFacilities =
          selectedIncident.nearbyHospitals?.length > 0
            ? selectedIncident.nearbyHospitals
            : (hospitals || []).filter((h) => h.coordinates?.[0]);

        let medicalRoutes = [];
        if (medicalFacilities.length > 0) {
          const allHospRoutes = await getFacilityRoutes(incCoords, medicalFacilities, signal);
          medicalRoutes = allHospRoutes
            .sort((a, b) => a.distanceKm - b.distanceKm)
            .slice(0, 3);
        }

        // 3. Police routes — incident list or nearby COP posts
        let securityRoutes = [];
        const policeFacilities =
          selectedIncident.nearbyPoliceStations?.length > 0
            ? selectedIncident.nearbyPoliceStations
            : (policePosts || []).slice(0, 8);
        if (policeFacilities.length > 0) {
          const allPol = await getFacilityRoutes(incCoords, policeFacilities, signal);
          securityRoutes = allPol.sort((a, b) => a.distanceKm - b.distanceKm).slice(0, 3);
        }

        // 4. Dispatched vehicle routes
        let activeDispatches = [];
        const dispatchedVehicles = vehicles?.filter(
          (v) =>
            v.assignedIncidentId === selectedIncident.id ||
            ['Dispatched', 'En Route'].includes(v.status)
        );

        if (dispatchedVehicles?.length > 0) {
          const dispatchPromises = dispatchedVehicles
            .filter((v) => !v.assignedIncidentId || v.assignedIncidentId === selectedIncident.id)
            .map(async (vehicle) => {
              const vCoords = vehicle.coordinates || [vehicle.lat, vehicle.lng];
              if (!vCoords?.[0]) return null;

              const rData = await getPointToPointRoute(vCoords, incCoords, signal);
              return {
                vehicleId: vehicle.id,
                vehicleName: vehicle.name || vehicle.id,
                coordinates: rData.coordinates,
                distanceKm: rData.distanceKm,
                durationMins: rData.durationMins,
              };
            });

          const resolvedDispatches = await Promise.all(dispatchPromises);
          activeDispatches = resolvedDispatches.filter(Boolean);
        }

        if (!signal.aborted) {
          setRoutesState({
            bypassRoute: bypassData || null,
            hospitalRoutes: medicalRoutes,
            policeRoutes: securityRoutes,
            dispatchRoutes: activeDispatches,
          });
        }
      } catch (error) {
        if (error.name !== 'AbortError') {
          console.error('Error computing dynamic layer routes:', error);
        }
      } finally {
        if (!signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    computeAllLayerRoutes();

    return () => {
      abortController.abort();
    };
  }, [selectedIncident, vehicles, hospitals, policePosts]);

  return (
    <>
      {isLoading && (
        <div className="absolute top-20 left-1/2 -translate-x-1/2 z-[1000] bg-slate-900/90 backdrop-blur-md border border-slate-700 px-3 py-1.5 rounded-full shadow-2xl flex items-center gap-2 text-xs text-cyan-400 font-mono">
          <Loader2 className="w-4 h-4 animate-spin" />
          Resolving OSRM GIS Road Vectors...
        </div>
      )}

      {routesState.bypassRoute?.coordinates?.length > 0 &&
        activeLayerFilters?.showHazardBuffer !== false && (
          <Polyline
            positions={routesState.bypassRoute.coordinates}
            pathOptions={{
              color: MAP_COLORS.bypass,
              weight: 5,
              dashArray: '8, 8',
              opacity: 0.9,
              className: 'animated-route-line',
            }}
          >
            <Tooltip sticky>
              <span className="font-bold text-xs bg-slate-900 text-cyan-300 px-2 py-1 rounded border border-cyan-700 shadow-md">
                Bypass Route ({routesState.bypassRoute.detourDistanceKm} km)
              </span>
            </Tooltip>
            <Popup>
              <div className="p-1 space-y-1 text-slate-900 text-xs">
                <h4 className="font-bold text-cyan-700">Road Blockage Detour</h4>
                <p>Original: {routesState.bypassRoute.originalDistanceKm} km</p>
                <p className="font-semibold text-emerald-700">
                  Bypass: {routesState.bypassRoute.detourDistanceKm} km
                </p>
              </div>
            </Popup>
          </Polyline>
        )}

      {activeLayerFilters?.showHospitals !== false &&
        routesState.hospitalRoutes.map((hRoute) => (
          <Polyline
            key={`hosp-route-${hRoute.facilityId}`}
            positions={hRoute.coordinates}
            pathOptions={{ color: MAP_COLORS.hospital, weight: 4, opacity: 0.8 }}
          >
            <Tooltip sticky>
              <span className="font-bold text-xs bg-slate-900 text-blue-300 px-2 py-1 rounded border border-blue-700 shadow-md">
                Hospital: {hRoute.facilityName} ({hRoute.distanceKm} km)
              </span>
            </Tooltip>
          </Polyline>
        ))}

      {activeLayerFilters?.showPolice !== false &&
        routesState.policeRoutes.map((pRoute) => (
          <Polyline
            key={`pol-route-${pRoute.facilityId}`}
            positions={pRoute.coordinates}
            pathOptions={{ color: MAP_COLORS.police, weight: 4, opacity: 0.8 }}
          >
            <Tooltip sticky>
              <span className="font-bold text-xs bg-slate-900 text-purple-300 px-2 py-1 rounded border border-purple-700 shadow-md">
                Security: {pRoute.facilityName}
              </span>
            </Tooltip>
          </Polyline>
        ))}

      {activeLayerFilters?.showVehicles !== false &&
        routesState.dispatchRoutes.map((dRoute) => (
          <Polyline
            key={`dispatch-route-${dRoute.vehicleId}`}
            positions={dRoute.coordinates}
            pathOptions={{
              color: MAP_COLORS.dispatch,
              weight: 5,
              dashArray: '6, 6',
              opacity: 0.95,
              className: 'animated-route-line',
            }}
          >
            <Tooltip sticky>
              <span className="font-bold text-xs bg-slate-900 text-amber-300 px-2 py-1 rounded border border-amber-600 shadow-md">
                Dispatch: {dRoute.vehicleName} ({dRoute.durationMins} mins)
              </span>
            </Tooltip>
          </Polyline>
        ))}
    </>
  );
}
