/**
 * Phase 1 COP domain constants & schema documentation (JSDoc).
 * Frozen shapes used by the National Resource Registry and Gemma context packets.
 */

export const AGENCY_TYPES = [
  'NEPAL_ARMY',
  'APF',
  'NEPAL_POLICE',
  'RED_CROSS',
  'MUNICIPALITY',
  'HOSPITAL',
  'HEALTH_POST',
  'NGO',
  'VOLUNTEER_GROUP',
  'MOHA_NEOC',
  'PRIVATE',
];

export const ASSET_CLASSES = [
  'ambulance',
  'helicopter',
  'truck',
  'boat',
  'excavator',
  'bulldozer',
  'loader',
  'crane',
  'motorcycle',
  'pickup',
  'tractor',
  'bus',
  'rescue_vehicle',
  'warehouse_stock',
  'shelter',
];

export const CAPABILITIES = [
  'oxygen',
  'icu_transfer',
  'swift_water',
  'rope_rescue',
  'mountain_rescue',
  'landslide_clear_class_iii',
  'heavy_lift',
  'bridge_repair',
  'medical_team',
  'blood_bank',
  'landing_zone_capable',
  '4wd',
  'satellite_comms',
];

export const PERSONNEL_SKILLS = [
  'paramedic',
  'rope_rescue',
  'swift_water',
  'heavy_machinery',
  'helicopter_pilot',
  'structural_engineer',
  'traffic_control',
  'first_aid',
  'translator_nepali_english',
  'community_liaison',
];

export const ROAD_STATUSES = ['open', 'restricted', 'blocked'];

export const ASSET_AVAILABILITY = ['available', 'committed', 'maintenance', 'unavailable'];

/**
 * @typedef {Object} Agency
 * @property {string} id
 * @property {string} name
 * @property {string} type - one of AGENCY_TYPES
 * @property {string} [district]
 * @property {string} [level] - national | provincial | district | local
 * @property {string} [contact]
 */

/**
 * @typedef {Object} RegistryAsset
 * @property {string} id
 * @property {string} name
 * @property {string} agencyId
 * @property {string} class - one of ASSET_CLASSES
 * @property {string[]} capabilities
 * @property {[number, number]} coordinates
 * @property {string} status - available | committed | maintenance | unavailable
 * @property {number} [fuelPct]
 * @property {number} [payloadKg]
 * @property {number} [capacityPersons]
 * @property {string} [assignedMissionId]
 * @property {string} [assignedIncidentId]
 * @property {Object} [meta] - class-specific fields (oxygen tanks, boat count, etc.)
 */

/**
 * @typedef {Object} Personnel
 * @property {string} id
 * @property {string} name
 * @property {string} agencyId
 * @property {string[]} skills
 * @property {string[]} languages
 * @property {string} availability - available | on_mission | off_duty
 * @property {string} [currentMissionId]
 * @property {[number, number]} [coordinates]
 * @property {string[]} [equipment]
 * @property {string} [shift]
 */

/**
 * @typedef {Object} RoadSegment
 * @property {string} id
 * @property {string} name
 * @property {string} status - open | restricted | blocked
 * @property {string} [blockReason]
 * @property {string} [relatedIncidentId]
 * @property {[number, number]} [midpoint]
 * @property {string} [district]
 */

/**
 * @typedef {Object} Shelter
 * @property {string} id
 * @property {string} name
 * @property {string} agencyId
 * @property {[number, number]} coordinates
 * @property {number} capacity
 * @property {number} occupied
 * @property {string} status
 */

/**
 * @typedef {Object} Warehouse
 * @property {string} id
 * @property {string} name
 * @property {string} agencyId
 * @property {[number, number]} coordinates
 * @property {Record<string, number>} stock - item -> quantity
 */

/**
 * @typedef {Object} Mission
 * @property {string} id
 * @property {string} incidentId
 * @property {string} title
 * @property {string} status
 * @property {string[]} assetIds
 * @property {string[]} personnelIds
 * @property {string} [leadAgencyId]
 */

/**
 * @typedef {Object} GemmaContextPacket
 * @property {string} schemaVersion
 * @property {string} generatedAt
 * @property {Object} [focusIncident]
 * @property {Object[]} incidents
 * @property {Object[]} assets
 * @property {Object[]} personnel
 * @property {Object[]} hospitals
 * @property {Object[]} villages
 * @property {Object[]} roadSegments
 * @property {Object[]} shelters
 * @property {Object[]} warehouses
 * @property {Object[]} missions
 * @property {Object[]} engineOptions
 * @property {Object} queryHints
 */
