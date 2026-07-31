/**
 * Simple multi-incident / multi-asset assignment (greedy VRP-style).
 * Assigns assets to 2–3 concurrent incidents without double-booking.
 */
import { rankAssets } from './rankingEngine';

const SEVERITY_ORDER = { Critical: 0, High: 1, Medium: 2, Low: 3 };

function needsForIncident(incident) {
  const type = (incident.type || '').toLowerCase();
  const needs = [];

  if (type.includes('landslide') || type.includes('block')) {
    needs.push({
      role: 'clearance',
      preferredClasses: ['excavator', 'bulldozer', 'loader'],
      requiredCapabilities: ['landslide_clear_class_iii'],
      maxEtaMins: 90,
    });
    needs.push({
      role: 'medical',
      preferredClasses: ['ambulance', 'helicopter'],
      requiredCapabilities: ['oxygen'],
      maxEtaMins: 60,
    });
  } else if (type.includes('flood')) {
    needs.push({
      role: 'water_rescue',
      preferredClasses: ['rescue_vehicle', 'boat', 'truck'],
      requiredCapabilities: ['swift_water'],
      maxEtaMins: 75,
    });
    needs.push({
      role: 'medical',
      preferredClasses: ['ambulance', 'helicopter'],
      requiredCapabilities: ['oxygen'],
      maxEtaMins: 60,
    });
  } else {
    needs.push({
      role: 'medical',
      preferredClasses: ['ambulance', 'helicopter'],
      requiredCapabilities: [],
      maxEtaMins: 60,
    });
    needs.push({
      role: 'security',
      preferredClasses: ['pickup', 'motorcycle', 'truck'],
      requiredCapabilities: ['4wd'],
      maxEtaMins: 45,
    });
  }

  return needs;
}

/**
 * Greedy assignment across concurrent incidents.
 */
export function assignAssetsToIncidents({
  incidents = [],
  assets = [],
  agencies = [],
  weather,
  maxIncidents = 3,
} = {}) {
  const sorted = [...incidents]
    .sort(
      (a, b) =>
        (SEVERITY_ORDER[a.severity] ?? 9) - (SEVERITY_ORDER[b.severity] ?? 9)
    )
    .slice(0, maxIncidents);

  const committed = new Set(
    assets.filter((a) => a.status !== 'available').map((a) => a.id)
  );
  const assignments = [];
  const unfilled = [];

  for (const incident of sorted) {
    const needs = needsForIncident(incident);
    const incidentAssignments = [];

    for (const need of needs) {
      const availablePool = assets.filter((a) => !committed.has(a.id));
      const ranked = rankAssets({
        assets: availablePool,
        agencies,
        near: incident.coordinates,
        requiredCapabilities: need.requiredCapabilities,
        preferredClasses: need.preferredClasses,
        availableOnly: true,
        weather,
        maxEtaMins: need.maxEtaMins,
        limit: 3,
      });

      // Fallback: drop capability requirement if none matched
      const pool =
        ranked.length > 0
          ? ranked
          : rankAssets({
              assets: availablePool,
              agencies,
              near: incident.coordinates,
              preferredClasses: need.preferredClasses,
              availableOnly: true,
              weather,
              maxEtaMins: need.maxEtaMins,
              limit: 3,
            });

      const pick = pool[0];
      if (!pick) {
        unfilled.push({
          incidentId: incident.id,
          role: need.role,
          reason: 'No available matching asset',
        });
        continue;
      }

      committed.add(pick.id);
      incidentAssignments.push({
        incidentId: incident.id,
        role: need.role,
        assetId: pick.id,
        assetName: pick.name,
        assetClass: pick.class,
        etaMins: pick.etaMins,
        distanceKm: pick.distanceKm,
        score: pick.score,
        capabilityMatch: pick.capabilityMatch,
        weatherPenalty: pick.weatherPenalty,
      });
    }

    assignments.push({
      incidentId: incident.id,
      type: incident.type,
      severity: incident.severity,
      locationName: incident.locationName,
      assignments: incidentAssignments,
    });
  }

  return {
    plans: assignments,
    unfilled,
    committedAssetIds: [...committed].filter((id) =>
      assets.some((a) => a.id === id && a.status === 'available')
    ),
  };
}
