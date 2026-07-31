/**
 * Shared map / route colors — markers, polylines, and legends must use these.
 */
export const MAP_COLORS = {
  hazard: '#ef4444',
  incident: '#ef4444',
  bypass: '#06b6d4',
  hospital: '#3b82f6',
  hospitalMarker: '#3b82f6',
  police: '#8b5cf6',
  policeMarker: '#8b5cf6',
  dispatch: '#f59e0b',
  vehicle: '#f59e0b',
  villageCritical: '#ef4444',
  villageHigh: '#f59e0b',
  villageMedium: '#3b82f6',
  villageLow: '#10b981',
};

/** Layer panel + route legend entries for Live Map */
export const LIVE_MAP_LAYER_LEGEND = [
  { key: 'showVillages', label: 'Villages & Risk', color: MAP_COLORS.villageHigh, hex: true },
  { key: 'showIncidents', label: 'Incidents', color: MAP_COLORS.incident, hex: true },
  { key: 'showPolice', label: 'Police Posts', color: MAP_COLORS.police, hex: true },
  { key: 'showVehicles', label: 'Fleet / Dispatch Routes', color: MAP_COLORS.dispatch, hex: true },
  { key: 'showHospitals', label: 'Hospitals & Routes', color: MAP_COLORS.hospital, hex: true },
  { key: 'showHazardBuffer', label: 'Hazard Zone & Bypass', color: MAP_COLORS.bypass, hex: true },
];

export const ROUTE_LEGEND = [
  { label: 'Bypass / Detour', color: MAP_COLORS.bypass, style: 'dashed' },
  { label: 'Hospital Route', color: MAP_COLORS.hospital, style: 'solid' },
  { label: 'Police Route', color: MAP_COLORS.police, style: 'solid' },
  { label: 'Dispatch Route', color: MAP_COLORS.dispatch, style: 'dashed' },
  { label: 'Hazard Zone', color: MAP_COLORS.hazard, style: 'dashed' },
];

export const DISASTER_TYPES = [
  'Landslide',
  'Flash Flood',
  'Earthquake',
  'Fire',
  'Road Block',
  'Bridge Damage',
  'Avalanche',
  'Storm',
  'Multi-hazard',
  'Other',
];
