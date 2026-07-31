/**
 * Multi-criteria asset ranking for COP decision support.
 * Factors: ETA, fuel, capability match, weather / heli limits.
 */
import { calculateDistanceKm } from './hazardEngine';
import { DEFAULT_WEATHER } from '../data/roadGraph';

const AVG_ROAD_KMH = 30;
const AVG_HELI_KMH = 180;

export function estimateEtaMins(distanceKm, assetClass) {
  const speed = assetClass === 'helicopter' ? AVG_HELI_KMH : AVG_ROAD_KMH;
  return Math.round((distanceKm / Math.max(speed, 1)) * 60);
}

function capabilityMatchScore(asset, requiredCapabilities = []) {
  if (!requiredCapabilities.length) return 1;
  const caps = asset.capabilities || [];
  const hits = requiredCapabilities.filter((c) => caps.includes(c)).length;
  return hits / requiredCapabilities.length;
}

function weatherHeliPenalty(asset, weather = DEFAULT_WEATHER) {
  if (asset.class !== 'helicopter') return 0;

  let penalty = 0;
  const meta = asset.meta || {};
  const ceiling = meta.weatherLimitCeilingFt ?? 12000;

  if (weather.heloFlightOk === false) penalty += 0.45;
  if ((weather.ceilingFt || 0) < ceiling * 0.7) penalty += 0.15;
  if ((weather.visibilityKm || 10) < 3) penalty += 0.2;
  if ((weather.windKts || 0) > 25) penalty += 0.15;
  if (!weather.nightOpsAllowed && meta.nightOps === false) penalty += 0.05;
  if (weather.nightOpsAllowed === false && meta.nightOps !== true) penalty += 0.1;

  return Math.min(penalty, 0.95);
}

/**
 * Rank assets for a mission need near a point.
 *
 * score = lower is better
 *   0.45 * etaNorm + 0.2 * (1 - fuelPct/100) + 0.25 * (1 - capMatch) + 0.1 * weatherPenalty
 */
export function rankAssets({
  assets = [],
  agencies = [],
  near = null,
  requiredCapabilities = [],
  preferredClasses = [],
  availableOnly = true,
  weather = DEFAULT_WEATHER,
  maxEtaMins = null,
  limit = 10,
} = {}) {
  const agencyMap = Object.fromEntries((agencies || []).map((a) => [a.id, a]));

  let pool = [...assets];
  if (availableOnly) pool = pool.filter((a) => a.status === 'available');
  if (preferredClasses.length) {
    pool = pool.filter((a) => preferredClasses.includes(a.class));
  }

  const scored = pool
    .map((asset) => {
      const distanceKm = near
        ? +calculateDistanceKm(near, asset.coordinates).toFixed(2)
        : null;
      const etaMins =
        distanceKm != null ? estimateEtaMins(distanceKm, asset.class) : null;
      const capMatch = capabilityMatchScore(asset, requiredCapabilities);
      const fuelPct = asset.fuelPct ?? 70;
      const weatherPenalty = weatherHeliPenalty(asset, weather);

      if (maxEtaMins != null && etaMins != null && etaMins > maxEtaMins) {
        return null;
      }

      // Require at least one capability if list provided
      if (requiredCapabilities.length && capMatch === 0) return null;

      const etaNorm = etaMins != null ? Math.min(etaMins / 120, 1) : 0.5;
      const fuelNorm = 1 - Math.min(Math.max(fuelPct, 0), 100) / 100;
      const capNorm = 1 - capMatch;

      const score = +(
        0.45 * etaNorm +
        0.2 * fuelNorm +
        0.25 * capNorm +
        0.1 * weatherPenalty
      ).toFixed(4);

      const agency = agencyMap[asset.agencyId];

      return {
        ...asset,
        distanceKm,
        etaMins,
        capabilityMatch: +capMatch.toFixed(2),
        weatherPenalty: +weatherPenalty.toFixed(2),
        score,
        agencyName: agency?.name || asset.agencyId,
        rankFactors: {
          etaNorm: +etaNorm.toFixed(3),
          fuelNorm: +fuelNorm.toFixed(3),
          capNorm: +capNorm.toFixed(3),
          weatherPenalty: +weatherPenalty.toFixed(3),
        },
      };
    })
    .filter(Boolean)
    .sort((a, b) => a.score - b.score || (a.etaMins ?? 999) - (b.etaMins ?? 999));

  return scored.slice(0, limit).map((a, idx) => ({ ...a, rank: idx + 1 }));
}
