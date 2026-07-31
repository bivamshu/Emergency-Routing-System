// src/hooks/useGemma.js
import { useCallback, useState } from 'react';
import { askGemma, fetchGemmaStatus } from '../api/gemmaClient';
import { useEmergency } from './useEmergency';
import { useAudit } from '../context/AuditContext';

/**
 * Shared Gemma ask + confirm-dispatch hook for all COP surfaces.
 */
export function useGemma() {
  const {
    getContextPacket,
    assets,
    agencies,
    vehicles,
    selectedIncident,
    dispatchAsset,
  } = useEmergency();
  const { logRecommendation, logDecision } = useAudit();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastResult, setLastResult] = useState(null);
  const [status, setStatus] = useState(null);

  const refreshStatus = useCallback(async () => {
    const s = await fetchGemmaStatus();
    setStatus(s);
    return s;
  }, []);

  const ask = useCallback(
    async (
      question,
      { source = 'ui', contextPacket: overridePacket, pagePath = '/', mode = 'chat' } = {}
    ) => {
      setLoading(true);
      setError(null);
      try {
        const contextPacket = overridePacket || getContextPacket();
        const result = await askGemma({
          question,
          contextPacket,
          registry: { assets, agencies },
          source,
          vehicles,
          pagePath,
          mode,
        });

        logRecommendation({
          source,
          provider: result.provider,
          via: result.via,
          question,
          focusIncidentId: contextPacket.focusIncident?.id || null,
          auditId: result.auditId || result.recommendation?.auditId,
          confidence: result.recommendation?.confidence,
          refused: result.recommendation?.refused,
          engineOptionIdsCited: result.recommendation?.engineOptionIdsCited,
          summary: result.recommendation?.summary,
          confirmableActions: result.recommendation?.confirmableActions,
        });

        setLastResult(result);
        return result;
      } catch (err) {
        setError(err.message || 'Gemma request failed');
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [getContextPacket, assets, agencies, vehicles, logRecommendation]
  );

  const confirmAction = useCallback(
    (confirmable, { decision = 'confirmed' } = {}) => {
      const incidentId = confirmable.incidentId || selectedIncident?.id || null;

      if (decision === 'confirmed' && confirmable.assetId && incidentId) {
        dispatchAsset(confirmable.assetId, incidentId);
      }

      logDecision({
        recommendationId: lastResult?.recommendation?.auditId || lastResult?.auditId,
        action: confirmable.label || confirmable.action,
        decision,
        assetId: confirmable.assetId,
        incidentId,
        engineOptionId: confirmable.engineOptionId,
        outcome: decision === 'confirmed' ? 'dispatched' : 'rejected',
      });

      return { ok: true, decision, incidentId };
    },
    [selectedIncident, dispatchAsset, logDecision, lastResult]
  );

  return {
    ask,
    confirmAction,
    loading,
    error,
    lastResult,
    status,
    refreshStatus,
  };
}
