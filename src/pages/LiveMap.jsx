// src/pages/LiveMap.jsx
import React from 'react';
import {
  MapContainer,
  TileLayer,
  CircleMarker,
  Popup,
  Tooltip,
  ZoomControl,
  Circle,
} from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

import { useEmergency, useMapState } from '../hooks/useEmergency';
import { useSettings } from '../context/SettingsContext';
import IncidentMarker from '../components/map/IncidentMarker';
import RouteLayer from '../components/map/RouteLayer';
import MapFlyTo from '../components/map/MapFlyTo';
import AIRouteDetails from '../components/emergency/AIRouteDetails';
import { Eye, Users } from 'lucide-react';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

export default function LiveMap() {
  const { allIncidents, selectedIncident, vehicles, hospitals, villages } = useEmergency();
  const { activeLayerFilters, toggleLayer, mapCenter, zoomLevel } = useMapState();
  const { settings } = useSettings();

  const getRiskColor = (risk) => {
    switch (risk?.toLowerCase()) {
      case 'critical':
        return '#ef4444';
      case 'high':
        return '#f59e0b';
      case 'medium':
        return '#3b82f6';
      default:
        return '#10b981';
    }
  };

  const policeStations = allIncidents.flatMap((inc) => inc.nearbyPoliceStations || []);

  const tileUrl = settings.darkTerrainMode
    ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
    : 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png';

  return (
    <div className="relative w-full h-full bg-slate-950 font-sans overflow-hidden flex">
      <div className="flex-1 relative min-w-0">
        <MapContainer
          center={mapCenter || [27.85, 85.65]}
          zoom={zoomLevel || 10}
          zoomControl={false}
          className="w-full h-full z-0 bg-slate-950"
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
            url={tileUrl}
          />
          <ZoomControl position="bottomright" />
          <MapFlyTo />
          <RouteLayer />

          {activeLayerFilters.showHazardBuffer && selectedIncident?.impactRadiusKm && (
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

          {activeLayerFilters.showVillages &&
            villages?.map((village) => {
              const color = getRiskColor(village.baseRisk);
              return (
                <React.Fragment key={`village-${village.id}`}>
                  <CircleMarker
                    center={village.coordinates}
                    radius={11}
                    pathOptions={{
                      color,
                      fillColor: color,
                      fillOpacity: 0.2,
                      weight: 1.5,
                    }}
                  />
                  <CircleMarker
                    center={village.coordinates}
                    radius={5}
                    pathOptions={{
                      color: '#ffffff',
                      fillColor: color,
                      fillOpacity: 0.9,
                      weight: 1.5,
                    }}
                  >
                    <Tooltip permanent direction="top" offset={[0, -8]}>
                      <span className="font-bold text-[10px] text-slate-100 bg-slate-900/90 px-1.5 py-0.5 rounded border border-slate-700 shadow-md">
                        {village.name}
                      </span>
                    </Tooltip>
                    <Popup>
                      <div className="p-1 space-y-2 font-sans text-slate-900 min-w-[160px]">
                        <h3 className="font-bold text-sm">{village.name}</h3>
                        <p className="text-[10px] text-slate-600">{village.district} District</p>
                        <div className="flex items-center justify-between text-xs">
                          <span className="flex items-center gap-1">
                            <Users className="w-3 h-3" /> Pop:
                          </span>
                          <span className="font-mono font-bold">
                            {village.population?.toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </Popup>
                  </CircleMarker>
                </React.Fragment>
              );
            })}

          {activeLayerFilters.showIncidents &&
            allIncidents.map((inc) => <IncidentMarker key={inc.id} incident={inc} permanentTooltip />)}

          {activeLayerFilters.showPolice &&
            policeStations.map((pol) => (
              <CircleMarker
                key={`pol-${pol.id}`}
                center={pol.coordinates}
                radius={6}
                pathOptions={{
                  color: '#ffffff',
                  fillColor: '#06b6d4',
                  fillOpacity: 1,
                  weight: 2,
                }}
              >
                <Tooltip permanent direction="top" offset={[0, -8]}>
                  <span className="font-bold text-[10px] text-cyan-200 bg-cyan-950/90 px-1.5 py-0.5 rounded border border-cyan-800 shadow-md">
                    {pol.name}
                  </span>
                </Tooltip>
              </CircleMarker>
            ))}

          {activeLayerFilters.showVehicles &&
            vehicles?.map((v) => {
              const coords = v.coordinates || [v.lat, v.lng];
              if (!coords?.[0]) return null;

              return (
                <CircleMarker
                  key={`veh-${v.id}`}
                  center={coords}
                  radius={6}
                  pathOptions={{
                    color: '#ffffff',
                    fillColor: '#3b82f6',
                    fillOpacity: 1,
                    weight: 2,
                  }}
                >
                  <Tooltip
                    permanent={settings.showVehicleLabels}
                    direction="right"
                    offset={[8, 0]}
                  >
                    <span className="font-bold text-[10px] text-blue-200 bg-blue-950/90 px-1.5 py-0.5 rounded border border-blue-800 shadow-md">
                      {v.id} ({v.status})
                    </span>
                  </Tooltip>
                </CircleMarker>
              );
            })}

          {activeLayerFilters.showHospitals &&
            hospitals?.map((hosp) => {
              const coords = hosp.coordinates || [hosp.lat, hosp.lng];
              if (!coords?.[0]) return null;

              return (
                <CircleMarker
                  key={`hosp-${hosp.id}`}
                  center={coords}
                  radius={6}
                  pathOptions={{
                    color: '#ffffff',
                    fillColor: '#a855f7',
                    fillOpacity: 1,
                    weight: 2,
                  }}
                >
                  <Tooltip permanent direction="left" offset={[-8, 0]}>
                    <span className="font-bold text-[10px] text-purple-200 bg-purple-950/90 px-1.5 py-0.5 rounded border border-purple-800 shadow-md">
                      {hosp.name}
                    </span>
                  </Tooltip>
                </CircleMarker>
              );
            })}
        </MapContainer>

        <div className="absolute top-4 right-4 z-[1000] bg-slate-900/85 backdrop-blur-md border border-slate-800 p-4 rounded-2xl shadow-2xl space-y-3 w-64 text-xs">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <h2 className="font-bold text-slate-100 flex items-center gap-1.5 text-xs">
              <Eye className="w-4 h-4 text-blue-400" /> Map Display Layers
            </h2>
          </div>

          <div className="space-y-2 font-medium text-slate-300 text-[11px]">
            {[
              { key: 'showVillages', label: 'Villages & Risk', color: 'bg-amber-500' },
              { key: 'showIncidents', label: 'Incidents', color: 'bg-red-500' },
              { key: 'showPolice', label: 'Police Stations', color: 'bg-cyan-500' },
              { key: 'showVehicles', label: 'Fleet Vehicles', color: 'bg-blue-500' },
              { key: 'showHospitals', label: 'Hospitals', color: 'bg-purple-500' },
              { key: 'showHazardBuffer', label: 'Hazard Zone & Routes', color: 'bg-emerald-500' },
            ].map((layer) => (
              <label key={layer.key} className="flex items-center justify-between cursor-pointer">
                <span className="flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${layer.color}`} /> {layer.label}
                </span>
                <input
                  type="checkbox"
                  checked={!!activeLayerFilters[layer.key]}
                  onChange={() => toggleLayer(layer.key)}
                  className="rounded accent-blue-600 cursor-pointer"
                />
              </label>
            ))}
          </div>
        </div>
      </div>

      <div className="w-96 shrink-0 border-l border-slate-800 bg-slate-950 p-3 overflow-hidden hidden lg:block">
        <AIRouteDetails />
      </div>
    </div>
  );
}
