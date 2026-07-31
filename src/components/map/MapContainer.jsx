// src/components/map/MapContainer.jsx
import React, { useEffect, useState } from 'react';
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  Tooltip,
  CircleMarker,
  Circle,
} from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { calculateAffectedVillages } from '../../engine/hazardEngine';
import { Hospital, Shield, AlertTriangle, Eye, ArrowRightLeft } from 'lucide-react';

import { getPointToPointRoute } from '../../api/routingService';
import { useEmergency, useMapState } from '../../hooks/useEmergency';
import { useSettings } from '../../context/SettingsContext';
import IncidentMarker from './IncidentMarker';
import MapFlyTo from './MapFlyTo';
import RouteLayer from './RouteLayer';

const CENTER_NEPAL = [28.0, 85.5];

const customHospitalMarkerIcon = L.divIcon({
  className: 'custom-hospital-icon',
  html: `<div style="background-color: #3b82f6; width: 24px; height: 24px; border-radius: 6px; border: 2px solid white; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 11px; box-shadow: 0 0 8px rgba(59,130,246,0.6);">H</div>`,
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

const customPoliceMarkerIcon = L.divIcon({
  className: 'custom-police-icon',
  html: `<div style="background-color: #10b981; width: 24px; height: 24px; border-radius: 6px; border: 2px solid white; display: flex; align-items: center; justify-content: center; color: white; font-weight: bold; font-size: 10px; box-shadow: 0 0 8px rgba(16,185,129,0.6);">P</div>`,
  iconSize: [24, 24],
  iconAnchor: [12, 12],
});

const getVillageColor = (risk) => {
  switch (risk) {
    case 'Critical':
      return '#dc2626';
    case 'High':
      return '#ef4444';
    case 'Medium':
      return '#f59e0b';
    case 'Safe':
      return '#22c55e';
    default:
      return '#64748b';
  }
};

const MapView = () => {
  const { allIncidents, selectedIncident, villages } = useEmergency();
  const { flyToLocation } = useMapState();
  const { settings } = useSettings();

  const affectedVillages = calculateAffectedVillages(selectedIncident, villages);

  const [activeRouteType, setActiveRouteType] = useState('all');
  const [detourPath, setDetourPath] = useState([]);
  const [hospitalRoutes, setHospitalRoutes] = useState([]);
  const [policeRoutes, setPoliceRoutes] = useState([]);
  const [isLoadingRoutes, setIsLoadingRoutes] = useState(false);
  const [useContextRoutes, setUseContextRoutes] = useState(false);

  useEffect(() => {
    if (!selectedIncident) return;

    let isMounted = true;
    const abortController = new AbortController();

    async function fetchIncidentRoutes() {
      setIsLoadingRoutes(true);
      setUseContextRoutes(false);

      try {
        if (selectedIncident.detourRoute) {
          const detourData = selectedIncident.detourRoute;
          let startPt = detourData.startCoordinate;
          let bypassWay = detourData.waypoints?.[0];
          let endPt = detourData.reconnectCoordinate;

          if (!startPt) {
            startPt = [
              selectedIncident.coordinates[0] - 0.08,
              selectedIncident.coordinates[1] - 0.05,
            ];
          }
          if (!bypassWay) {
            bypassWay = [
              selectedIncident.coordinates[0] + 0.02,
              selectedIncident.coordinates[1] + 0.04,
            ];
          }
          if (!endPt) {
            endPt = [
              selectedIncident.coordinates[0] + 0.06,
              selectedIncident.coordinates[1] + 0.01,
            ];
          }

          const [leg1, leg2] = await Promise.all([
            getPointToPointRoute(startPt, bypassWay, abortController.signal),
            getPointToPointRoute(bypassWay, endPt, abortController.signal),
          ]);

          if (isMounted) {
            setDetourPath([...(leg1.coordinates || []), ...(leg2.coordinates || [])]);
          }
        } else {
          if (isMounted) setDetourPath([]);
        }

        if (selectedIncident.nearbyHospitals?.length > 0) {
          const hospResults = await Promise.all(
            selectedIncident.nearbyHospitals.map(async (h) => {
              const res = await getPointToPointRoute(
                selectedIncident.coordinates,
                h.coordinates,
                abortController.signal
              );
              return { name: h.name, coordinates: res.coordinates };
            })
          );
          if (isMounted) setHospitalRoutes(hospResults);
        } else if (isMounted) {
          setHospitalRoutes([]);
        }

        if (selectedIncident.nearbyPoliceStations?.length > 0) {
          const policeResults = await Promise.all(
            selectedIncident.nearbyPoliceStations.map(async (p) => {
              const res = await getPointToPointRoute(
                selectedIncident.coordinates,
                p.coordinates,
                abortController.signal
              );
              return { name: p.name, coordinates: res.coordinates };
            })
          );
          if (isMounted) setPoliceRoutes(policeResults);
        } else if (isMounted) {
          setPoliceRoutes([]);
        }
      } catch (err) {
        if (err.name !== 'AbortError') {
          console.error('Error fetching incident routes:', err);
          if (isMounted) setUseContextRoutes(true);
        }
      } finally {
        if (isMounted) setIsLoadingRoutes(false);
      }
    }

    fetchIncidentRoutes();

    return () => {
      isMounted = false;
      abortController.abort();
    };
  }, [selectedIncident]);

  const shouldRenderRoute = (type, targetId = null) => {
    if (activeRouteType === 'all') return true;
    if (activeRouteType === type) return true;
    if (targetId && activeRouteType === targetId) return true;
    return false;
  };

  const tileUrl = settings.darkTerrainMode
    ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
    : 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png';

  return (
    <div className="relative w-full h-full rounded-xl overflow-hidden border border-slate-800">
      {isLoadingRoutes && (
        <div className="absolute top-4 left-4 z-[1000] bg-slate-900/90 backdrop-blur-md border border-cyan-500/40 text-cyan-400 text-xs px-3 py-1.5 rounded-lg flex items-center gap-2 shadow-lg">
          <div className="w-2 h-2 rounded-full bg-cyan-400 animate-ping" />
          <span>Calculating Routes...</span>
        </div>
      )}

      <MapContainer
        center={selectedIncident?.coordinates || CENTER_NEPAL}
        zoom={10}
        scrollWheelZoom={true}
        className="w-full h-full bg-slate-950 z-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url={tileUrl}
        />
        <MapFlyTo />

        {useContextRoutes && <RouteLayer />}

        {selectedIncident?.impactRadiusKm && (
          <Circle
            center={selectedIncident.coordinates}
            radius={selectedIncident.impactRadiusKm * 1000}
            pathOptions={{
              color: '#ef4444',
              fillColor: '#ef4444',
              fillOpacity: 0.12,
              weight: 1.5,
              dashArray: '6, 6',
            }}
          />
        )}

        {!useContextRoutes && detourPath.length > 0 && shouldRenderRoute('detour') && (
          <Polyline
            positions={detourPath}
            pathOptions={{ color: '#06b6d4', weight: 5, opacity: 0.95, dashArray: '8, 8' }}
          >
            <Popup>
              <div className="text-slate-900 font-bold text-xs">
                Bypass Track
                <br />
                <span className="font-normal text-[10px] text-slate-600">
                  Avoids {selectedIncident.locationName}
                </span>
              </div>
            </Popup>
          </Polyline>
        )}

        {!useContextRoutes &&
          hospitalRoutes.map(
            (hRoute, idx) =>
              shouldRenderRoute('hospitals', `hospital-${idx}`) && (
                <Polyline
                  key={`hosp-route-${idx}`}
                  positions={hRoute.coordinates}
                  pathOptions={{ color: '#3b82f6', weight: 4, opacity: 0.8 }}
                >
                  <Popup>
                    <div className="text-slate-900 font-bold text-xs">
                      Route to {hRoute.name}
                    </div>
                  </Popup>
                </Polyline>
              )
          )}

        {!useContextRoutes &&
          policeRoutes.map(
            (pRoute, idx) =>
              shouldRenderRoute('police', `police-${idx}`) && (
                <Polyline
                  key={`police-route-${idx}`}
                  positions={pRoute.coordinates}
                  pathOptions={{ color: '#8b5cf6', weight: 4, opacity: 0.8 }}
                >
                  <Popup>
                    <div className="text-slate-900 font-bold text-xs">
                      Route to {pRoute.name}
                    </div>
                  </Popup>
                </Polyline>
              )
          )}

        {allIncidents.map((incident) => (
          <IncidentMarker key={incident.id} incident={incident} />
        ))}

        {affectedVillages
          .filter((village) => village.affected)
          .map((village) => (
            <CircleMarker
              key={village.id}
              center={village.coordinates}
              radius={8}
              pathOptions={{
                color: getVillageColor(village.risk),
                fillColor: getVillageColor(village.risk),
                fillOpacity: 0.85,
                weight: 2,
              }}
            >
              <Tooltip direction="top">
                <span className="font-semibold">
                  {village.name} ({village.risk})
                </span>
              </Tooltip>
              <Popup>
                <div className="text-slate-900 p-1">
                  <h3 className="font-bold text-sm mb-1">{village.name} Village</h3>
                  <p className="text-xs">
                    <strong>District:</strong> {village.district}
                  </p>
                  <p className="text-xs">
                    <strong>Population:</strong> {village.population.toLocaleString()}
                  </p>
                  <p className="text-xs">
                    <strong>Distance to Incident:</strong> {village.distanceKm} km
                  </p>
                  <p
                    className="text-xs font-bold mt-1"
                    style={{ color: getVillageColor(village.risk) }}
                  >
                    Calculated Risk: {village.risk}
                  </p>
                </div>
              </Popup>
            </CircleMarker>
          ))}

        {selectedIncident?.nearbyHospitals?.map((hosp, i) => (
          <Marker key={`hosp-${i}`} position={hosp.coordinates} icon={customHospitalMarkerIcon}>
            <Popup>
              <div className="text-xs p-1 text-slate-900">
                <p className="font-bold text-blue-600">{hosp.name}</p>
                <p>Distance: {hosp.distanceKm} km</p>
              </div>
            </Popup>
          </Marker>
        ))}

        {selectedIncident?.nearbyPoliceStations?.map((pol, i) => (
          <Marker key={`pol-${i}`} position={pol.coordinates} icon={customPoliceMarkerIcon}>
            <Popup>
              <div className="text-xs p-1 text-slate-900">
                <p className="font-bold text-purple-600">{pol.name}</p>
                <p>Contact: {pol.contact}</p>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {selectedIncident && (
        <div className="absolute top-4 right-4 z-[1000] w-80 bg-slate-900/95 border border-slate-700/80 rounded-2xl p-4 shadow-2xl backdrop-blur-md text-slate-100 space-y-3 max-h-[90%] overflow-y-auto">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-400" />
              <span className="font-bold text-xs font-mono">{selectedIncident.id}</span>
            </div>
            <span className="bg-red-500/20 text-red-400 text-[10px] px-2 py-0.5 rounded-full font-bold border border-red-500/30">
              {selectedIncident.severity}
            </span>
          </div>

          <div>
            <h3 className="text-sm font-bold text-slate-100">{selectedIncident.type}</h3>
            <p className="text-xs text-slate-400 mt-0.5">{selectedIncident.locationName}</p>
          </div>

          <div className="space-y-1">
            <div className="flex items-center gap-1 text-[11px] font-semibold text-slate-400">
              <Eye className="w-3 h-3 text-cyan-400" />
              <span>Visible Route Filter:</span>
            </div>
            <div className="grid grid-cols-4 gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800">
              {['all', 'detour', 'hospitals', 'police'].map((key) => (
                <button
                  key={key}
                  onClick={() => setActiveRouteType(key)}
                  className={`text-[10px] py-1 rounded font-semibold transition capitalize ${
                    activeRouteType === key
                      ? 'bg-slate-700 text-white shadow'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {key === 'all' ? 'All' : key === 'detour' ? 'Detour' : key === 'hospitals' ? 'Hospitals' : 'Police'}
                </button>
              ))}
            </div>
          </div>

          {selectedIncident.detourRoute && (
            <div
              onClick={() => setActiveRouteType('detour')}
              className={`cursor-pointer rounded-xl p-2.5 space-y-1 transition border ${
                activeRouteType === 'detour'
                  ? 'bg-cyan-950/80 border-cyan-400 ring-1 ring-cyan-400'
                  : 'bg-cyan-950/30 border-cyan-500/20 hover:border-cyan-500/50'
              }`}
            >
              <div className="flex items-center justify-between text-cyan-400 font-semibold text-xs">
                <span className="flex items-center gap-1.5">
                  <ArrowRightLeft className="w-3.5 h-3.5" /> Site Avoidance Detour
                </span>
              </div>
              <p className="text-xs font-medium text-slate-200">
                {selectedIncident.detourRoute.routeName}
              </p>
            </div>
          )}

          {selectedIncident.nearbyHospitals && (
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 text-slate-300 font-bold text-xs">
                <Hospital className="w-3.5 h-3.5 text-blue-400" /> Medical Facilities
              </div>
              <div className="space-y-1">
                {selectedIncident.nearbyHospitals.map((hosp, idx) => (
                  <div
                    key={idx}
                    onClick={() => {
                      setActiveRouteType(`hospital-${idx}`);
                      flyToLocation(hosp.coordinates, 13);
                    }}
                    className={`flex justify-between items-center text-[11px] p-2 rounded-lg cursor-pointer transition border ${
                      activeRouteType === `hospital-${idx}`
                        ? 'bg-blue-900/60 border-blue-400 ring-1 ring-blue-400'
                        : 'bg-slate-800/40 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <span className="text-slate-200 truncate pr-2">{hosp.name}</span>
                    <span className="text-blue-400 font-mono shrink-0">{hosp.distanceKm} km</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {selectedIncident.nearbyPoliceStations && (
            <div className="space-y-1.5">
              <div className="flex items-center gap-1.5 text-slate-300 font-bold text-xs">
                <Shield className="w-3.5 h-3.5 text-purple-400" /> Security Posts
              </div>
              <div className="space-y-1">
                {selectedIncident.nearbyPoliceStations.map((pol, idx) => (
                  <div
                    key={idx}
                    onClick={() => {
                      setActiveRouteType(`police-${idx}`);
                      flyToLocation(pol.coordinates, 13);
                    }}
                    className={`flex justify-between items-center text-[11px] p-2 rounded-lg cursor-pointer transition border ${
                      activeRouteType === `police-${idx}`
                        ? 'bg-purple-900/60 border-purple-400 ring-1 ring-purple-400'
                        : 'bg-slate-800/40 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <span className="text-slate-200 truncate pr-2">{pol.name}</span>
                    <span className="text-purple-400 font-mono shrink-0">{pol.distanceKm} km</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="absolute bottom-4 left-4 z-[1000] bg-slate-900/90 backdrop-blur-md p-3 rounded-lg border border-slate-700/60 text-xs text-slate-200 shadow-xl space-y-1.5">
        <div className="font-semibold text-slate-400 uppercase text-[10px] tracking-wider mb-1">
          Route Map Legend
        </div>
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full border" style={{ backgroundColor: '#ef444433', borderColor: '#ef4444' }} />
          <span>Hazard Impact Zone</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-4 h-1 rounded" style={{ backgroundColor: '#06b6d4' }} />
          <span>Bypass Detour</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-4 h-1 rounded" style={{ backgroundColor: '#3b82f6' }} />
          <span>Hospital Route</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-4 h-1 rounded" style={{ backgroundColor: '#8b5cf6' }} />
          <span>Police Route</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-4 h-1 rounded border-t-2 border-dashed" style={{ borderColor: '#f59e0b' }} />
          <span>Dispatch Route</span>
        </div>
      </div>
    </div>
  );
};

export default MapView;
