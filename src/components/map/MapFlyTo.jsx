// src/components/map/MapFlyTo.jsx
import { useEffect } from 'react';
import { useMap } from 'react-leaflet';
import { useMapState } from '../../hooks/useEmergency';
import { useSettings } from '../../context/SettingsContext';

/**
 * Syncs Leaflet viewport with MapContext flyTo / center updates.
 */
export default function MapFlyTo() {
  const map = useMap();
  const { mapCenter, zoomLevel } = useMapState();
  const { settings } = useSettings();

  useEffect(() => {
    if (!mapCenter || !Array.isArray(mapCenter) || mapCenter.length !== 2) return;
    if (settings.autoZoom === false) {
      map.setView(mapCenter, map.getZoom(), { animate: true });
      return;
    }
    map.flyTo(mapCenter, zoomLevel || map.getZoom(), { duration: 0.8 });
  }, [map, mapCenter, zoomLevel, settings.autoZoom]);

  return null;
}
