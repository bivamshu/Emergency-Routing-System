/**
 * Curated Nepal corridor road graph for Phase 2 optimization demos.
 * Nodes cover Rasuwa / Sindhupalchok / Kathmandu approach.
 * Edges reference ROAD_SEGMENTS ids so live road status can block them.
 */

export const GRAPH_NODES = [
  // Settlements / villages
  { id: 'N-MELAMCHI', name: 'Melamchi', kind: 'settlement', district: 'Sindhupalchok', coordinates: [27.8225, 85.6956] },
  { id: 'N-BARHABISES', name: 'Barhabise', kind: 'settlement', district: 'Sindhupalchok', coordinates: [27.8008, 85.8913] },
  { id: 'N-DHUNCHE', name: 'Dhunche', kind: 'settlement', district: 'Rasuwa', coordinates: [28.1097, 85.2988] },
  { id: 'N-TATOPANI', name: 'Tatopani', kind: 'settlement', district: 'Sindhupalchok', coordinates: [27.9637, 85.9645] },
  { id: 'N-HELAMBU', name: 'Helambu', kind: 'settlement', district: 'Sindhupalchok', coordinates: [28.0333, 85.5333] },

  // District / command
  { id: 'N-CHAUTARA', name: 'Chautara District HQ', kind: 'district_hq', district: 'Sindhupalchok', coordinates: [27.778, 85.71] },
  { id: 'N-RASUWA-HQ', name: 'Rasuwa District Access', kind: 'district_hq', district: 'Rasuwa', coordinates: [28.1, 85.3] },

  // Hospitals
  { id: 'N-HOSP-SINDHU', name: 'Sindhupalchok District Hospital', kind: 'hospital', district: 'Sindhupalchok', coordinates: [27.83, 85.76] },
  { id: 'N-HOSP-TRISHULI', name: 'Trishuli District Hospital', kind: 'hospital', district: 'Nuwakot', coordinates: [27.91, 85.15] },
  { id: 'N-HOSP-DHUNCHE', name: 'Dhunche Hospital', kind: 'hospital', district: 'Rasuwa', coordinates: [28.11, 85.3] },

  // Junctions / corridor anchors
  { id: 'N-ARANIKO-BLOCK', name: 'Araniko Block Point', kind: 'junction', district: 'Sindhupalchok', coordinates: [27.81, 85.72] },
  { id: 'N-DOLALGHAT', name: 'Dolalghat Feeder', kind: 'junction', district: 'Sindhupalchok', coordinates: [27.83, 85.78] },
  { id: 'N-MAILUNG', name: 'Mailung Flood Site', kind: 'junction', district: 'Rasuwa', coordinates: [28.0321, 85.2341] },
  { id: 'N-BETRAWATI', name: 'Betrawati Approach', kind: 'junction', district: 'Rasuwa', coordinates: [27.962, 85.182] },
  { id: 'N-KALIKA', name: 'Kalikasthan Ridge', kind: 'junction', district: 'Rasuwa', coordinates: [28.041, 85.275] },
  { id: 'N-SUNKOSHI', name: 'Sunkoshi Bridge', kind: 'junction', district: 'Sindhupalchok', coordinates: [27.76, 85.85] },
  { id: 'N-KTM', name: 'Kathmandu Hub', kind: 'hub', district: 'Kathmandu', coordinates: [27.7172, 85.324] },
];

/**
 * Undirected edges. `roadSegmentId` links to ROAD_SEGMENTS status.
 * `baseKm` is nominal corridor distance used by Dijkstra.
 */
export const GRAPH_EDGES = [
  // Sindhupalchok landslide corridor
  { id: 'E-CHAU-ARAN', from: 'N-CHAUTARA', to: 'N-ARANIKO-BLOCK', baseKm: 6, roadSegmentId: 'RD-ARANIKO-12' },
  { id: 'E-ARAN-MEL', from: 'N-ARANIKO-BLOCK', to: 'N-MELAMCHI', baseKm: 8, roadSegmentId: 'RD-ARANIKO-12' },
  { id: 'E-ARAN-HOSP', from: 'N-ARANIKO-BLOCK', to: 'N-HOSP-SINDHU', baseKm: 5, roadSegmentId: 'RD-ARANIKO-12' },
  { id: 'E-CHAU-HOSP', from: 'N-CHAUTARA', to: 'N-HOSP-SINDHU', baseKm: 7, roadSegmentId: null },
  { id: 'E-CHAU-EAST', from: 'N-CHAUTARA', to: 'N-DOLALGHAT', baseKm: 12, roadSegmentId: 'RD-BP-EAST' },
  { id: 'E-EAST-MEL', from: 'N-DOLALGHAT', to: 'N-MELAMCHI', baseKm: 10, roadSegmentId: 'RD-BP-EAST' },
  { id: 'E-EAST-HOSP', from: 'N-DOLALGHAT', to: 'N-HOSP-SINDHU', baseKm: 9, roadSegmentId: 'RD-BP-EAST' },
  { id: 'E-MEL-HEL', from: 'N-MELAMCHI', to: 'N-HELAMBU', baseKm: 18, roadSegmentId: null },
  { id: 'E-MEL-SUNK', from: 'N-MELAMCHI', to: 'N-SUNKOSHI', baseKm: 14, roadSegmentId: 'RD-BRIDGE-SUNKOSHI' },
  { id: 'E-SUNK-BAR', from: 'N-SUNKOSHI', to: 'N-BARHABISES', baseKm: 11, roadSegmentId: 'RD-BRIDGE-SUNKOSHI' },
  { id: 'E-BAR-TATO', from: 'N-BARHABISES', to: 'N-TATOPANI', baseKm: 16, roadSegmentId: null },
  { id: 'E-HEL-CHAU', from: 'N-HELAMBU', to: 'N-CHAUTARA', baseKm: 22, roadSegmentId: null },

  // Rasuwa flood corridor
  { id: 'E-BET-MAIL', from: 'N-BETRAWATI', to: 'N-MAILUNG', baseKm: 14, roadSegmentId: 'RD-PASANG-MAILUNG' },
  { id: 'E-MAIL-DHU', from: 'N-MAILUNG', to: 'N-DHUNCHE', baseKm: 12, roadSegmentId: 'RD-PASANG-MAILUNG' },
  { id: 'E-BET-KALI', from: 'N-BETRAWATI', to: 'N-KALIKA', baseKm: 16, roadSegmentId: 'RD-RIDGE-BYPASS' },
  { id: 'E-KALI-DHU', from: 'N-KALIKA', to: 'N-DHUNCHE', baseKm: 10, roadSegmentId: 'RD-RIDGE-BYPASS' },
  { id: 'E-DHU-HOSP', from: 'N-DHUNCHE', to: 'N-HOSP-DHUNCHE', baseKm: 2, roadSegmentId: null },
  { id: 'E-DHU-HQ', from: 'N-DHUNCHE', to: 'N-RASUWA-HQ', baseKm: 3, roadSegmentId: null },
  { id: 'E-BET-TRISH', from: 'N-BETRAWATI', to: 'N-HOSP-TRISHULI', baseKm: 11, roadSegmentId: 'RD-TRISHULI-ACCESS' },
  { id: 'E-TRISH-KTM', from: 'N-HOSP-TRISHULI', to: 'N-KTM', baseKm: 55, roadSegmentId: 'RD-TRISHULI-ACCESS' },

  // Cross-links
  { id: 'E-CHAU-KTM', from: 'N-CHAUTARA', to: 'N-KTM', baseKm: 70, roadSegmentId: null },
  { id: 'E-HEL-KALI', from: 'N-HELAMBU', to: 'N-KALIKA', baseKm: 28, roadSegmentId: null },
];

/** Map village data ids → graph settlement nodes */
export const VILLAGE_TO_NODE = {
  1: 'N-MELAMCHI',
  2: 'N-BARHABISES',
  3: 'N-DHUNCHE',
  4: 'N-TATOPANI',
  5: 'N-HELAMBU',
};

/** Mock weather / flight envelope for heli ranking */
export const DEFAULT_WEATHER = {
  rainMmHr: 32,
  visibilityKm: 4,
  ceilingFt: 9000,
  windKts: 18,
  nightOpsAllowed: false,
  heloFlightOk: false, // heavy rain demo default — engines can still propose with penalty
};
