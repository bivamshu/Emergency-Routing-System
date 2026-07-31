// src/data/registry/roads.js — corridor state for COP
export const ROAD_SEGMENTS = [
  {
    id: 'RD-ARANIKO-12',
    name: 'Araniko Highway — Sindhupalchok stretch',
    status: 'blocked',
    blockReason: 'Major debris flow / dual-lane blockage',
    relatedIncidentId: 'INC-2841',
    midpoint: [27.81, 85.72],
    district: 'Sindhupalchok',
  },
  {
    id: 'RD-BP-EAST',
    name: 'Eastern feeder — Dolalghat bypass corridor',
    status: 'open',
    midpoint: [27.83, 85.78],
    district: 'Sindhupalchok',
  },
  {
    id: 'RD-PASANG-MAILUNG',
    name: 'Pasang Lhamu Hwy — Mailung stretch',
    status: 'blocked',
    blockReason: 'Flash flood / bank overflow',
    relatedIncidentId: 'INC-2845',
    midpoint: [28.032, 85.234],
    district: 'Rasuwa',
  },
  {
    id: 'RD-RIDGE-BYPASS',
    name: 'Betrawati–Kalikasthan ridge track',
    status: 'restricted',
    blockReason: 'Narrow mountain track; 4WD only',
    relatedIncidentId: 'INC-2845',
    midpoint: [28.041, 85.275],
    district: 'Rasuwa',
  },
  {
    id: 'RD-BRIDGE-SUNKOSHI',
    name: 'Sunkoshi Bridge approach',
    status: 'restricted',
    blockReason: 'Load limit / inspection pending',
    midpoint: [27.76, 85.85],
    district: 'Sindhupalchok',
  },
  {
    id: 'RD-TRISHULI-ACCESS',
    name: 'Trishuli hospital access road',
    status: 'open',
    midpoint: [27.91, 85.16],
    district: 'Nuwakot',
  },
];

export const SHELTERS = [
  {
    id: 'SHL-001',
    name: 'Melamchi Community Shelter',
    agencyId: 'agy-sindhu-muni',
    coordinates: [27.8225, 85.6956],
    capacity: 200,
    occupied: 86,
    status: 'open',
  },
  {
    id: 'SHL-002',
    name: 'Dhunche Temporary Shelter',
    agencyId: 'agy-rasuwa-muni',
    coordinates: [28.1097, 85.2988],
    capacity: 120,
    occupied: 95,
    status: 'near_capacity',
  },
  {
    id: 'SHL-003',
    name: 'Chautara School Shelter',
    agencyId: 'agy-redcross',
    coordinates: [27.78, 85.71],
    capacity: 150,
    occupied: 40,
    status: 'open',
  },
];

export const WAREHOUSES = [
  {
    id: 'WH-001',
    name: 'Red Cross Kathmandu Warehouse',
    agencyId: 'agy-redcross',
    coordinates: [27.71, 85.32],
    stock: {
      tents: 80,
      blankets: 400,
      water_kits: 200,
      first_aid_kits: 150,
      generators: 6,
    },
  },
  {
    id: 'WH-002',
    name: 'NEOC Strategic Stock — Banepa',
    agencyId: 'agy-neoc',
    coordinates: [27.63, 85.52],
    stock: {
      tents: 40,
      blankets: 200,
      fuel_drums: 30,
      satellite_phones: 12,
      chainsaws: 8,
      batteries: 100,
    },
  },
  {
    id: 'WH-003',
    name: 'Municipality Relief Store — Melamchi',
    agencyId: 'agy-sindhu-muni',
    coordinates: [27.82, 85.69],
    stock: {
      food_parcels: 90,
      water_kits: 60,
      blankets: 100,
    },
  },
];

export const MISSIONS = [
  {
    id: 'MIS-2841-A',
    incidentId: 'INC-2841',
    title: 'Heli medevac — Sindhupalchok',
    status: 'active',
    assetIds: ['AST-HELI-01'],
    personnelIds: ['PER-002'],
    leadAgencyId: 'agy-army',
  },
  {
    id: 'MIS-2841-B',
    incidentId: 'INC-2841',
    title: 'Ground ambulance — Melamchi corridor',
    status: 'active',
    assetIds: ['AST-AMB-07'],
    personnelIds: ['PER-004'],
    leadAgencyId: 'agy-redcross',
  },
  {
    id: 'MIS-2845-A',
    incidentId: 'INC-2845',
    title: 'Flood SAR standby — Rasuwa',
    status: 'active',
    assetIds: ['AST-HELI-02', 'AST-AMB-03'],
    personnelIds: [],
    leadAgencyId: 'agy-army',
  },
];
