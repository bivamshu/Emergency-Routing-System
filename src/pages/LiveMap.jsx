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
import {
  MAP_COLORS,
  LIVE_MAP_LAYER_LEGEND,
  ROUTE_LEGEND,
} from '../utils/mapColors';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

export default function LiveMap() {
  const { allIncidents, selectedIncident, vehicles, hospitals, villages, policePosts } =
    useEmergency();
  const { activeLayerFilters, toggleLayer, mapCenter, zoomLevel } = useMapState();
  const { settings } = useSettings();

  const getRiskColor = (risk) => {
    switch (risk?.toLowerCase()) {
      case 'critical':
        return MAP_COLORS.villageCritical;
      case 'high':
        return MAP_COLORS.villageHigh;
      case 'medium':
        return MAP_COLORS.villageMedium;
      default:
        return MAP_COLORS.villageLow;
    }
  };

  const openIncidents = allIncidents.filter((i) => i.status !== 'Closed');
  const policeStations = [
    ...policePosts,
    ...openIncidents.flatMap((inc) => inc.nearbyPoliceStations || []),
  ].filter(
    (p, idx, arr) => arr.findIndex((x) => x.id === p.id) === idx
  );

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
                color: MAP_COLORS.hazard,
                fillColor: MAP_COLORS.hazard,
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
                        <p className="text-[10px]">Risk: {village.baseRisk}</p>
                      </div>
                    </Popup>
                  </CircleMarker>
                </React.Fragment>
              );
            })}

          {activeLayerFilters.showIncidents &&
            openIncidents.map((inc) => (
              <IncidentMarker key={inc.id} incident={inc} permanentTooltip />
            ))}

          {activeLayerFilters.showPolice &&
            policeStations.map((pol) => (
              <CircleMarker
                key={`pol-${pol.id}`}
                center={pol.coordinates}
                radius={6}
                pathOptions={{
                  color: '#ffffff',
                  fillColor: MAP_COLORS.policeMarker,
                  fillOpacity: 1,
                  weight: 2,
                }}
              >
                <Tooltip permanent direction="top" offset={[0, -8]}>
                  <span className="font-bold text-[10px] text-purple-200 bg-purple-950/90 px-1.5 py-0.5 rounded border border-purple-800 shadow-md">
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
                    fillColor: MAP_COLORS.vehicle,
                    fillOpacity: 1,
                    weight: 2,
                  }}
                >
                  <Tooltip
                    permanent={settings.showVehicleLabels}
                    direction="right"
                    offset={[8, 0]}
                  >
                    <span className="font-bold text-[10px] text-amber-200 bg-amber-950/90 px-1.5 py-0.5 rounded border border-amber-800 shadow-md">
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
                    fillColor: MAP_COLORS.hospitalMarker,
                    fillOpacity: 1,
                    weight: 2,
                  }}
                >
                  <Tooltip permanent direction="left" offset={[-8, 0]}>
                    <span className="font-bold text-[10px] text-blue-200 bg-blue-950/90 px-1.5 py-0.5 rounded border border-blue-800 shadow-md">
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
              <Eye className="w-4 h-4 text-blue-400" /> Layers & Path Colors
            </h2>
          </div>

          <div className="space-y-2 font-medium text-slate-300 text-[11px]">
            {LIVE_MAP_LAYER_LEGEND.map((layer) => (
              <label key={layer.key} className="flex items-center justify-between cursor-pointer">
                <span className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: layer.color }}
                  />{' '}
                  {layer.label}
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

          <div className="border-t border-slate-800 pt-2 space-y-1.5">
            <p className="text-[9px] uppercase tracking-wider text-slate-500">Route index</p>
            {ROUTE_LEGEND.map((r) => (
              <div key={r.label} className="flex items-center gap-2 text-[10px] text-slate-400">
                <span
                  className="h-0.5 w-6 rounded"
                  style={{
                    backgroundColor: r.color,
                    borderTop:
                      r.style === 'dashed' ? `2px dashed ${r.color}` : `2px solid ${r.color}`,
                    background: r.style === 'dashed' ? 'transparent' : r.color,
                  }}
                />
                <span
                  className="inline-block w-8 border-t-2"
                  style={{
                    borderColor: r.color,
                    borderStyle: r.style === 'dashed' ? 'dashed' : 'solid',
                  }}
                />
                {r.label}
              </div>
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
