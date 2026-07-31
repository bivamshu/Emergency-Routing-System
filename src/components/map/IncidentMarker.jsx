// src/components/map/IncidentMarker.jsx
import React from 'react';
import { Marker, Popup, Tooltip } from 'react-leaflet';
import { incidentIcon } from '../../utils/customIcons';
import { useEmergency, useMapState } from '../../hooks/useEmergency';

/**
 * Renders a selectable incident marker on the map.
 */
export default function IncidentMarker({ incident, permanentTooltip = false }) {
  const { selectedIncident, setSelectedIncident } = useEmergency();
  const { flyToLocation } = useMapState();

  if (!incident?.coordinates?.[0]) return null;

  const isSelected = selectedIncident?.id === incident.id;

  return (
    <Marker
      position={incident.coordinates}
      icon={incidentIcon}
      eventHandlers={{
        click: () => {
          setSelectedIncident(incident);
          flyToLocation(incident.coordinates, 12);
        },
      }}
    >
      <Tooltip permanent={permanentTooltip || isSelected} direction="top" offset={[0, -10]}>
        <span className="font-bold text-xs">
          {incident.type}: {incident.id}
        </span>
      </Tooltip>
      <Popup>
        <div className="text-slate-900 p-1 min-w-[140px]">
          <p className="text-[10px] font-mono text-red-600 font-bold">{incident.id}</p>
          <h3 className="font-bold text-sm">{incident.type}</h3>
          <p className="text-xs text-slate-600">{incident.locationName}</p>
          <p className="text-[11px] mt-1">
            <strong>{incident.severity}</strong> · {incident.status}
          </p>
        </div>
      </Popup>
    </Marker>
  );
}
