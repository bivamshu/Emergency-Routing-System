/**
 * NDRRMA-facing after-action / preparedness analytics (Phase 5).
 * Derives metrics from audit log + live COP state — demo-grade.
 */

export function computeAfterActionMetrics({
  auditEntries = [],
  incidents = [],
  assets = [],
  agencies = [],
  missions = [],
} = {}) {
  const recommendations = auditEntries.filter((e) => e.type === 'recommendation');
  const decisions = auditEntries.filter((e) => e.type === 'human_decision');

  const confirmed = decisions.filter(
    (d) => d.decision === 'confirmed' || d.outcome === 'dispatched'
  );
  const rejected = decisions.filter((d) => d.decision === 'rejected');

  const actionConversion =
    decisions.length > 0
      ? Math.round((confirmed.length / decisions.length) * 100)
      : recommendations.length > 0
        ? 0
        : null;

  // Groundedness proxy: recommendations that cite options / have confirmable / not refused blindly
  let grounded = 0;
  recommendations.forEach((r) => {
    const text = `${r.summary || ''} ${r.question || ''} ${JSON.stringify(r.confirmableActions || [])}`;
    const ok =
      (r.confidence != null && r.confidence >= 0.4) ||
      /engine|ETA|option|registry|AST-/i.test(text) ||
      (r.confirmableActions || []).length > 0;
    if (ok) grounded += 1;
  });
  const groundedness =
    recommendations.length > 0
      ? Math.round((grounded / recommendations.length) * 100)
      : null;

  const agencyTypesWithAssets = new Set();
  const byAgency = Object.fromEntries(agencies.map((a) => [a.id, a]));
  assets.forEach((a) => {
    const t = byAgency[a.agencyId]?.type;
    if (t) agencyTypesWithAssets.add(t);
  });

  const openIncidents = incidents.filter((i) =>
    ['Active', 'Dispatched', 'En Route'].includes(i.status)
  );

  const assetByStatus = assets.reduce((acc, a) => {
    acc[a.status] = (acc[a.status] || 0) + 1;
    return acc;
  }, {});

  const classCoverage = assets.reduce((acc, a) => {
    acc[a.class] = (acc[a.class] || 0) + 1;
    return acc;
  }, {});

  // Preparedness gaps (heuristic)
  const gaps = [];
  if (!(classCoverage.excavator > 0)) {
    gaps.push({
      severity: 'high',
      area: 'Heavy machinery',
      note: 'No excavator in registry — Class III landslide clear risk',
    });
  }
  const oxyAmbs = assets.filter(
    (a) => a.class === 'ambulance' && (a.capabilities || []).includes('oxygen')
  );
  if (oxyAmbs.filter((a) => a.status === 'available').length < 2) {
    gaps.push({
      severity: 'medium',
      area: 'Medevac oxygen',
      note: 'Fewer than 2 available oxygen ambulances',
    });
  }
  if (agencyTypesWithAssets.size < 4) {
    gaps.push({
      severity: 'medium',
      area: 'Cross-agency coverage',
      note: `Only ${agencyTypesWithAssets.size} agency types with assets — expand partner registry`,
    });
  }
  if (groundedness != null && groundedness < 70) {
    gaps.push({
      severity: 'high',
      area: 'Gemma groundedness',
      note: `Groundedness ${groundedness}% — tighten packet / refuse paths`,
    });
  }
  if (actionConversion != null && actionConversion < 40 && decisions.length >= 3) {
    gaps.push({
      severity: 'medium',
      area: 'Action conversion',
      note: `Only ${actionConversion}% of Gemma plans confirmed — review UX / trust`,
    });
  }

  const recent = [...auditEntries]
    .sort((a, b) => new Date(b.at) - new Date(a.at))
    .slice(0, 12)
    .map((e) => ({
      id: e.id,
      at: e.at,
      type: e.type,
      label:
        e.type === 'human_decision'
          ? `${e.decision || e.outcome} · ${e.assetId || '—'} → ${e.incidentId || '—'}`
          : (e.summary || e.question || '').slice(0, 120),
      source: e.source,
    }));

  return {
    generatedAt: new Date().toISOString(),
    kpis: {
      groundednessPct: groundedness,
      actionConversionPct: actionConversion,
      recommendationCount: recommendations.length,
      decisionCount: decisions.length,
      confirmedCount: confirmed.length,
      rejectedCount: rejected.length,
      openIncidents: openIncidents.length,
      agencyTypesCovered: agencyTypesWithAssets.size,
      missionCount: (missions || []).length,
      availableAssets: assetByStatus.available || 0,
      committedAssets: assetByStatus.committed || 0,
    },
    agencyTypes: [...agencyTypesWithAssets],
    classCoverage,
    assetByStatus,
    gaps,
    recentActivity: recent,
    preparednessScore: computePreparednessScore({
      groundedness,
      actionConversion,
      agencyTypes: agencyTypesWithAssets.size,
      gaps,
    }),
  };
}

function computePreparednessScore({ groundedness, actionConversion, agencyTypes, gaps }) {
  let score = 55;
  if (groundedness != null) score += Math.round((groundedness - 50) * 0.25);
  if (actionConversion != null) score += Math.round((actionConversion - 40) * 0.2);
  score += Math.min(15, agencyTypes * 3);
  score -= gaps.filter((g) => g.severity === 'high').length * 8;
  score -= gaps.filter((g) => g.severity === 'medium').length * 3;
  return Math.max(0, Math.min(100, score));
}
