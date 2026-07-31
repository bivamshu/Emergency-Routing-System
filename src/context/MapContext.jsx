// src/context/MapContext.jsx
import React, { createContext, useState, useCallback, useMemo } from 'react';

export const MapContext = createContext(null);

const DEFAULT_CENTER = [28.0000, 85.5000]; // Nepal default center
const DEFAULT_ZOOM = 10;

const DEFAULT_LAYER_FILTERS = {
  showIncidents: true,
  showVehicles: true,
  showHospitals: true,
  showPolice: true,
  showVillages: true,
  showHazardBuffer: true,
};

export const MapProvider = ({ children }) => {
  const [mapCenter, setMapCenter] = useState(DEFAULT_CENTER);
  const [zoomLevel, setZoomLevel] = useState(DEFAULT_ZOOM);
  const [activeLayerFilters, setActiveLayerFilters] = useState(DEFAULT_LAYER_FILTERS);

  // Smooth flyTo viewport transition updater
  const flyToLocation = useCallback((coordinates, zoom = 12) => {
    if (coordinates && Array.isArray(coordinates) && coordinates.length === 2) {
      setMapCenter(coordinates);
      setZoomLevel(zoom);
    }
  }, []);

  // Toggle specific map visibility layers
  const toggleLayer = useCallback((layerName) => {
    setActiveLayerFilters((prevFilters) => {
      if (Object.prototype.hasOwnProperty.call(prevFilters, layerName)) {
        return {
          ...prevFilters,
          [layerName]: !prevFilters[layerName],
        };
      }
      return prevFilters;
    });
  }, []);

  // Reset viewport back to default Nepal focus
  const resetMapView = useCallback(() => {
    setMapCenter(DEFAULT_CENTER);
    setZoomLevel(DEFAULT_ZOOM);
  }, []);

  const value = useMemo(
    () => ({
      mapCenter,
      zoomLevel,
      activeLayerFilters,
      flyToLocation,
      toggleLayer,
      resetMapView,
      setMapCenter,
      setZoomLevel,
      setActiveLayerFilters,
    }),
    [
      mapCenter,
      zoomLevel,
      activeLayerFilters,
      flyToLocation,
      toggleLayer,
      resetMapView,
    ]
  );

  return (
    <MapContext.Provider value={value}>
      {children}
    </MapContext.Provider>
  );
};