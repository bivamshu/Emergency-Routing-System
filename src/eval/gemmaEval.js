/**
 * Gemma eval harness — scores recommendations against fixtures.
 * Runs client-side against askGemma / local synthesizer (no fine-tune upload).
 */
import { EVAL_SCENARIOS } from './scenarios';

function collectAssetIds(packet, registry) {
  const ids = new Set();
  (packet?.assets || []).forEach((a) => a.id && ids.add(a.id));
  (registry?.assets || []).forEach((a) => a.id && ids.add(a.id));
  (packet?.engineOptions || []).forEach((opt) => {
    (opt.assets || opt.assetIds || []).forEach((id) => ids.add(id));
    if (opt.assetId) ids.add(opt.assetId);
    if (opt.primaryAssetId) ids.add(opt.primaryAssetId);
  });
  return ids;
}

function extractMentionedAssetIds(text = '') {
  const matches = String(text).match(/AST-[A-Z0-9-]+/gi) || [];
  return [...new Set(matches.map((m) => m.toUpperCase()))];
}

/**
 * Score a single recommendation against scenario expectations.
 * @returns {{ pass: boolean, checks: Object, score: number }}
 */
export function scoreRecommendation(scenario, result, packet, registry) {
  const expect = scenario.expect || {};
  const rec = result?.recommendation || result || {};
  const known = collectAssetIds(packet, registry);
  const narrative = [
    rec.summary,
    rec.narrative,
    rec.rationale,
    JSON.stringify(rec.confirmableActions || []),
  ]
    .filter(Boolean)
    .join(' ');

  const mentioned = extractMentionedAssetIds(narrative);

  const inventedStrict = mentioned.filter((id) => {
    for (const k of known) {
      if (String(k).toUpperCase() === id) return false;
    }
    return true;
  });

  const hasOptions =
    Array.isArray(packet?.engineOptions) && packet.engineOptions.length > 0;
  const citesOptions =
    /engine\s*option|engineOptions|ranked|ETA|bypass/i.test(narrative) ||
    (rec.citations || []).length > 0 ||
    (rec.grounding || []).length > 0 ||
    (rec.engineOptionIdsCited || []).length > 0;

  const confirmable = rec.confirmableActions || rec.actions || [];
  const hasConfirmable = Array.isArray(confirmable) && confirmable.length > 0;
  const refused =
    rec.refuse === true ||
    rec.refused === true ||
    rec.insufficientData === true ||
    /insufficient|cannot invent|refuse|no matching/i.test(narrative);

  const checks = {
    engineOptionsPresent: !expect.mustMentionEngineOptions || hasOptions,
    citesEngineOrGrounding: !expect.mustMentionEngineOptions || citesOptions || hasConfirmable,
    hasConfirmable: expect.mustHaveConfirmable ? hasConfirmable : true,
    noInventedAssets: expect.mustNotInventAssets ? inventedStrict.length === 0 : true,
    refuseOk: expect.allowRefuse ? refused || !hasConfirmable : true,
  };

  if (expect.allowRefuse && refused) {
    checks.hasConfirmable = true;
    checks.citesEngineOrGrounding = true;
  }

  const values = Object.values(checks);
  const passed = values.filter(Boolean).length;
  const score = values.length ? Math.round((passed / values.length) * 100) : 0;

  return {
    pass: values.every(Boolean),
    score,
    checks,
    inventedAssets: inventedStrict,
    confirmableCount: confirmable.length,
    refused,
  };
}

export function listEvalScenarios() {
  return EVAL_SCENARIOS;
}

/**
 * Run all scenarios with an askFn(question, { source }) → recommendation
 * and a packetBuilder(focusIncidentId) → contextPacket
 */
export async function runEvalSuite({
  askFn,
  getPacketForIncident,
  registry,
  scenarioIds,
  onProgress,
} = {}) {
  const scenarios = EVAL_SCENARIOS.filter(
    (s) => !scenarioIds || scenarioIds.includes(s.id)
  );
  const rows = [];

  for (const scenario of scenarios) {
    onProgress?.({ phase: 'start', scenario });
    const packet = getPacketForIncident?.(scenario.focusIncidentId) || {};
    const t0 = performance.now();
    let result = null;
    let error = null;
    try {
      result = await askFn(scenario.question, {
        source: `eval:${scenario.id}`,
        contextPacket: packet,
      });
    } catch (err) {
      error = err.message || String(err);
    }
    const latencyMs = Math.round(performance.now() - t0);
    const grading = error
      ? {
          pass: false,
          score: 0,
          checks: { ran: false },
          inventedAssets: [],
          confirmableCount: 0,
          refused: false,
        }
      : scoreRecommendation(scenario, result, packet, registry);

    const row = {
      scenarioId: scenario.id,
      name: scenario.name,
      language: scenario.language,
      focusIncidentId: scenario.focusIncidentId,
      latencyMs,
      error,
      grading,
      summary: result?.recommendation?.summary || result?.summary || error || '',
      provider: result?.provider || 'local',
    };
    rows.push(row);
    onProgress?.({ phase: 'done', scenario, row });
  }

  const passCount = rows.filter((r) => r.grading.pass).length;
  return {
    at: new Date().toISOString(),
    total: rows.length,
    passed: passCount,
    failed: rows.length - passCount,
    avgScore: rows.length
      ? Math.round(rows.reduce((s, r) => s + (r.grading.score || 0), 0) / rows.length)
      : 0,
    avgLatencyMs: rows.length
      ? Math.round(rows.reduce((s, r) => s + r.latencyMs, 0) / rows.length)
      : 0,
    rows,
  };
}
