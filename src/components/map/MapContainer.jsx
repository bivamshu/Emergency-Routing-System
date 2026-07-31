// src/components/map/MapContainer.jsx
import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, Polygon } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { incidentIcon, ambulanceIcon, hospitalIcon } from '../../utils/customIcons';
import { getRouteCoordinates } from '../../api/routingService';

const MapView = () => {
  // Center of Nepal / Project Region (Bagmati Province Focus)
  const centerNepal = [27.7500, 85.3800];

  // ---------------------------------------------------------------------------
  // Coordinates Setup
  // ---------------------------------------------------------------------------
  const hospitalCoords = [27.7172, 85.3240];  // Base / Hospital (Dhulikhel)
  const incidentCoords = [27.8500, 85.4500];  // Active Incident Site (Sindhupalchok)
  const detourWaypoint = [27.7900, 85.4200];  // Waypoint around landslide hazard

  // Dynamic state for live calculated rescue route
  const [rescuePath, setRescuePath] = useState([]);
  const [routeStats, setRouteStats] = useState({ distance: '0', duration: 0 });
  const [isLoadingRoute, setIsLoadingRoute] = useState(true);

  // 1. Blocked Route Segment (Red Line) - Simulating blocked pass due to landslide
  const blockedRouteCoords = [
    [27.8000, 85.4000],
    [27.8200, 85.4300],
    [27.8500, 85.4500]
  ];

  // 2. Detour / Way Around Hazard (Amber Line)
  const detourRouteCoords = [
    [27.8000, 85.4000],
    [27.7900, 85.4200],
    [27.8100, 85.4600],
    [27.8500, 85.4500]
  ];

  // 3. Hazard Zone Polygon (Landslide Overlay)
  const hazardZoneCoords = [
    [27.8150, 85.4200],
    [27.8300, 85.4400],
    [27.8100, 85.4500],
    [27.8000, 85.4300]
  ];

  // ---------------------------------------------------------------------------
  // Fetch Real-time OSRM Route
  // ---------------------------------------------------------------------------
  useEffect(() => {
    let isMounted = true;

    async function fetchLiveRoute() {
      try {
        setIsLoadingRoute(true);
        const routeData = await getRouteCoordinates(hospitalCoords, incidentCoords);
        if (isMounted) {
          setRescuePath(routeData.coordinates);
          setRouteStats({
            distance: routeData.distanceKm,
            duration: routeData.durationMin
          });
        }
      } catch (err) {
        console.warn('OSRM routing fetch failed, displaying fallback coordinates:', err);
        // Fallback static rescue path if network/OSRM is unreachable
        if (isMounted) {
          setRescuePath([
            hospitalCoords,
            [27.7500, 85.3800],
            incidentCoords
          ]);
        }
      } finally {
        if (isMounted) setIsLoadingRoute(false);
      }
    }

    fetchLiveRoute();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <div className="relative w-full h-full rounded-xl overflow-hidden border border-slate-800">
      
      {/* Loading Indicator for AI Route Calculation */}
      {isLoadingRoute && (
        <div className="absolute top-4 right-4 z-[1000] bg-slate-900/90 backdrop-blur-md border border-blue-500/40 text-blue-400 text-xs px-3 py-1.5 rounded-lg flex items-center gap-2 shadow-lg">
          <div className="w-2 h-2 rounded-full bg-blue-400 animate-ping" />
          <span>Calculating AI Rescue Route...</span>
        </div>
      )}

      <MapContainer
        center={centerNepal}
        zoom={10}
        scrollWheelZoom={true}
        className="w-full h-full bg-slate-950"
      >
        {/* CartoDB Dark Matter Basemap (Matches dark tactical dashboard UI) */}
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />

        {/* ------------------------------------------------------------------- */}
        {/* ROUTE POLYLINES */}
        {/* ------------------------------------------------------------------- */}

        {/* A. Blocked Route Line (Red, Dashed) */}
        <Polyline
          positions={blockedRouteCoords}
          pathOptions={{ color: '#ef4444', weight: 5, dashArray: '8, 8', opacity: 0.9 }}
        >
          <Popup>
            <div className="text-slate-900 font-bold text-xs">🚫 Blocked Road Segment</div>
            <div className="text-slate-700 text-[11px]">Reason: Active Landslide / Debris</div>
          </Popup>
        </Polyline>

        {/* B. Detour Route Around Hazard (Amber/Yellow) */}
        <Polyline
          positions={detourRouteCoords}
          pathOptions={{ color: '#f59e0b', weight: 4, opacity: 0.8 }}
        >
          <Popup>
            <div className="text-slate-900 font-bold text-xs">⚠️ Alternative Detour Route</div>
            <div className="text-slate-700 text-[11px]">Bypasses Landslide Zone</div>
          </Popup>
        </Polyline>

        {/* C. Active Rescue Path (Emerald Green) - Live fetched from OSRM */}
        {rescuePath.length > 0 && (
          <Polyline
            positions={rescuePath}
            pathOptions={{ color: '#10b981', weight: 6, opacity: 1 }}
          >
            <Popup>
              <div className="text-slate-900 font-bold text-xs">🚑 Recommended AI Rescue Route</div>
              <div className="text-slate-700 text-[11px]">
                Distance: {routeStats.distance} km | Est. Time: {routeStats.duration} min
              </div>
            </Popup>
          </Polyline>
        )}

        {/* D. Hazard Area Zone (Red Transparent Polygon) */}
        <Polygon
          positions={hazardZoneCoords}
          pathOptions={{ color: '#dc2626', fillColor: '#ef4444', fillOpacity: 0.3 }}
        >
          <Popup>
            <div className="text-red-700 font-bold text-xs">⚠️ Danger Zone: Landslide Hazard</div>
            <div className="text-slate-700 text-[11px]">Avoid ground vehicle movement</div>
          </Popup>
        </Polygon>

        {/* ------------------------------------------------------------------- */}
        {/* MARKERS */}
        {/* ------------------------------------------------------------------- */}

        {/* 1. Incident Location Marker */}
        <Marker position={incidentCoords} icon={incidentIcon}>
          <Popup>
            <div className="text-slate-900 font-bold text-xs">Landslide Emergency</div>
            <div className="text-slate-700 text-[11px]">Sindhupalchok • Severity: High</div>
          </Popup>
        </Marker>

        {/* 2. Dispatch / Ambulance Unit Marker */}
        <Marker position={[27.7500, 85.3800]} icon={ambulanceIcon}>
          <Popup>
            <div className="text-slate-900 font-bold text-xs">Ambulance Unit AMB-03</div>
            <div className="text-slate-700 text-[11px]">Status: En Route</div>
          </Popup>
        </Marker>

        {/* 3. Base Hospital Location Marker */}
        <Marker position={hospitalCoords} icon={hospitalIcon}>
          <Popup>
            <div className="text-slate-900 font-bold text-xs">Dhulikhel Hospital / Base</div>
            <div className="text-slate-700 text-[11px]">Emergency Ward Ready</div>
          </Popup>
        </Marker>

      </MapContainer>

      {/* Dynamic Layer Legend Overlay (Bottom Left) */}
      <div className="absolute bottom-4 left-4 z-[1000] bg-slate-900/90 backdrop-blur-md p-3 rounded-lg border border-slate-700/60 text-xs text-slate-200 shadow-xl space-y-2">
        <div className="font-semibold text-slate-400 uppercase text-[10px] tracking-wider mb-1">
          Route Map Legend
        </div>
        
        <div className="flex items-center gap-2">
          <span className="w-4 h-1 bg-red-500 rounded border border-dashed border-red-300"></span>
          <span>Blocked Route</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="w-4 h-1 bg-amber-500 rounded"></span>
          <span>Detour Way Around</span>
        </div>

        <div className="flex items-center gap-2">
          <span className="w-4 h-1 bg-emerald-500 rounded"></span>
          <span>Rescue Team Path ({routeStats.duration} min)</span>
        </div>
      </div>

    </div>
  );
};

export default MapView;