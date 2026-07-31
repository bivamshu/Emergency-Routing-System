// src/hooks/useEmergency.js
import { useContext } from 'react';
import { EmergencyContext } from '../context/EmergencyContext';
import { MapContext } from '../context/MapContext';

/**
 * Hook to access Emergency operations context state.
 * @returns {Object} Emergency Context state and handler functions.
 */
export const useEmergency = () => {
  const context = useContext(EmergencyContext);
  if (!context) {
    throw new Error('useEmergency must be used within an EmergencyProvider');
  }
  return context;
};

/**
 * Hook to access Leaflet & GIS Map context state.
 * @returns {Object} Map Context state and map controller functions.
 */
export const useMapState = () => {
  const context = useContext(MapContext);
  if (!context) {
    throw new Error('useMapState must be used within a MapProvider');
  }
  return context;
};