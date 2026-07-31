/**
 * Local National Resource Registry query API (Phase 1).
 * Pure functions over in-memory mock registry — no network.
 */
import { calculateDistanceKm } from '../engine/hazardEngine';

const AVG_ROAD_KMH = 30;
const AVG_HELI_KMH = 180;

function estimateEtaMins(distanceKm, assetClass) {
  const speed = assetClass === 'helicopter' ? AVG_HELI_KMH : AVG_ROAD_KMH;
  return Math.round((distanceKm / speed) * 60);
}

function agencyMap(agencies) {
  return Object.fromEntries((agencies || []).map((a) => [a.id, a]));
}

/**
 * Filter + rank registry assets.
 * @param {Object} opts
 * @param {Array} opts.assets
 * @param {Array} [opts.agencies]
 * @param {string} [opts.class] - asset class
 * @param {string} [opts.capability] - required capability
 * @param {string[]} [opts.capabilities] - all required
 * @param {[number, number]} [opts.near] - [lat, lng]
 * @param {number} [opts.maxDistanceKm]
 * @param {number} [opts.maxEtaMins]
 * @param {boolean} [opts.availableOnly=true]
 * @param {string} [opts.agencyId]
 * @param {string} [opts.agencyType]
 * @param {number} [opts.limit=20]
 */
export function queryAssets({
  assets = [],
  agencies = [],
  class: assetClass,
  capability,
  capabilities,
  near,
  maxDistanceKm,
  maxEtaMins,
  availableOnly = true,
  agencyId,
  agencyType,
  limit = 20,
} = {}) {
  const byAgency = agencyMap(agencies);
  const requiredCaps = [
    ...(capability ? [capability] : []),
    ...(capabilities || []),
  ];

  let results = assets.filter((asset) => {
    if (availableOnly && asset.status !== 'available') return false;
    if (assetClass && asset.class !== assetClass) return false;
    if (agencyId && asset.agencyId !== agencyId) return false;
    if (agencyType) {
      const ag = byAgency[asset.agencyId];
      if (!ag || ag.type !== agencyType) return false;
    }
    if (requiredCaps.length > 0) {
      const caps = asset.capabilities || [];
      if (!requiredCaps.every((c) => caps.includes(c))) return false;
    }
    return true;
  });

  results = results.map((asset) => {
    const distanceKm = near
      ? +calculateDistanceKm(near, asset.coordinates).toFixed(2)
      : null;
    const etaMins =
      distanceKm != null ? estimateEtaMins(distanceKm, asset.class) : null;
    const agency = byAgency[asset.agencyId] || null;
    return {
      ...asset,
      distanceKm,
      etaMins,
      agencyName: agency?.name || asset.agencyId,
      agencyType: agency?.type || null,
    };
  });

  if (maxDistanceKm != null) {
    results = results.filter(
      (a) => a.distanceKm == null || a.distanceKm <= maxDistanceKm
    );
  }
  if (maxEtaMins != null) {
    results = results.filter((a) => a.etaMins == null || a.etaMins <= maxEtaMins);
  }

  results.sort((a, b) => {
    if (a.etaMins == null && b.etaMins == null) return 0;
    if (a.etaMins == null) return 1;
    if (b.etaMins == null) return -1;
    return a.etaMins - b.etaMins;
  });

  return results.slice(0, limit);
}

/**
 * Convenience: nearest asset matching capability / class.
 * Example: nearest excavator for Class III landslide within 90 minutes.
 */
export function findNearestAsset(opts) {
  const hits = queryAssets({ ...opts, limit: 1 });
  return hits[0] || null;
}

export function queryPersonnel({
  personnel = [],
  agencies = [],
  skill,
  skills,
  availableOnly = true,
  near,
  maxDistanceKm,
  limit = 20,
} = {}) {
  const byAgency = agencyMap(agencies);
  const required = [...(skill ? [skill] : []), ...(skills || [])];

  let results = personnel.filter((p) => {
    if (availableOnly && p.availability !== 'available') return false;
    if (required.length && !required.every((s) => (p.skills || []).includes(s))) {
      return false;
    }
    return true;
  });

  results = results.map((p) => {
    const distanceKm =
      near && p.coordinates
        ? +calculateDistanceKm(near, p.coordinates).toFixed(2)
        : null;
    const agency = byAgency[p.agencyId];
    return {
      ...p,
      distanceKm,
      agencyName: agency?.name || p.agencyId,
    };
  });

  if (maxDistanceKm != null) {
    results = results.filter(
      (p) => p.distanceKm == null || p.distanceKm <= maxDistanceKm
    );
  }

  results.sort((a, b) => (a.distanceKm ?? 9999) - (b.distanceKm ?? 9999));
  return results.slice(0, limit);
}

export function queryRoads({ roadSegments = [], status, relatedIncidentId } = {}) {
  return roadSegments.filter((r) => {
    if (status && r.status !== status) return false;
    if (relatedIncidentId && r.relatedIncidentId !== relatedIncidentId) return false;
    return true;
  });
}

/**
 * Natural-language-ish demo parser for registry queries (Phase 1 stand-in).
 * Returns a structured query object — not an LLM.
 */
export function parseRegistryQuery(text = '') {
  const q = text.toLowerCase();
  const result = { availableOnly: true };

  if (q.includes('excavator')) result.class = 'excavator';
  else if (q.includes('bulldozer')) result.class = 'bulldozer';
  else if (q.includes('helicopter') || q.includes('heli')) result.class = 'helicopter';
  else if (q.includes('ambulance')) result.class = 'ambulance';
  else if (q.includes('boat')) result.class = 'boat';
  else if (q.includes('crane')) result.class = 'crane';
  else if (q.includes('truck')) result.class = 'truck';

  if (q.includes('class iii') || q.includes('class 3') || q.includes('landslide')) {
    result.capability = 'landslide_clear_class_iii';
  }
  if (q.includes('oxygen')) result.capability = 'oxygen';
  if (q.includes('swift') || q.includes('flood') || q.includes('water rescue')) {
    result.capability = 'swift_water';
  }
  if (q.includes('rope')) result.capability = 'rope_rescue';
  if (q.includes('icu')) result.capability = 'icu_transfer';

  const etaMatch = q.match(/within\s+(\d+)\s*(min|minute)/);
  if (etaMatch) result.maxEtaMins = Number(etaMatch[1]);

  const kmMatch = q.match(/within\s+(\d+)\s*km/);
  if (kmMatch) result.maxDistanceKm = Number(kmMatch[1]);

  return result;
}
