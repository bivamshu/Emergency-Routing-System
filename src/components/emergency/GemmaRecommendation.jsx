// src/components/emergency/GemmaRecommendation.jsx
import React from 'react';
import { Bot, Check, X, Loader2, ShieldAlert, AlertTriangle } from 'lucide-react';
import EngineOptionsPanel from './EngineOptionsPanel';

/**
 * Shared Phase 3 recommendation card: engine options + Gemma narrative + confirm actions.
 */
export default function GemmaRecommendation({
  result,
  loading = false,
  error = null,
  onConfirm,
  onReject,
  showEngineOptions = true,
}) {
  if (loading) {
    return (
      <div className="flex items-center gap-2 text-xs text-cyan-300 font-mono p-3 bg-slate-900/60 border border-slate-800 rounded-xl">
        <Loader2 className="w-4 h-4 animate-spin" /> Building packet · tools · Gemma…
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-xs text-red-300 bg-red-950/40 border border-red-800/50 rounded-xl p-3 flex gap-2">
        <AlertTriangle className="w-4 h-4 shrink-0" /> {error}
      </div>
    );
  }

  if (!result) return null;

  const rec = result.recommendation || {};
  const providerLabel = `${result.provider || 'local'}${result.via ? ` · ${result.via}` : ''}`;

  return (
    <div className="space-y-3">
      {showEngineOptions && (
        <EngineOptionsPanel
          engineOptions={rec.engineOptionsAttached || []}
          optimization={result.contextOptimization || null}
          compact
          title="Engine Options (grounding)"
        />
      )}

      <div className="bg-slate-900/70 border border-purple-800/40 rounded-2xl p-4 space-y-3 text-xs">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-purple-300 font-bold">
            <Bot className="w-4 h-4" /> Gemma recommendation
          </div>
          <span className="text-[10px] font-mono text-slate-500">{providerLabel}</span>
        </div>

        {rec.refused && (
          <div className="flex gap-2 text-amber-200 bg-amber-950/40 border border-amber-800/40 rounded-lg p-2">
            <ShieldAlert className="w-4 h-4 shrink-0" />
            <span>Refused: {rec.refusalReason || 'insufficient grounded data'}</span>
          </div>
        )}

        {(rec.chatText || result.chatText) &&
        (rec.chatText || result.chatText) !== rec.summary ? (
          <div className="text-slate-200 leading-relaxed whitespace-pre-wrap">
            {String(rec.chatText || result.chatText)
              .split(/(\*\*[^*]+\*\*)/g)
              .map((part, i) =>
                part.startsWith('**') && part.endsWith('**') ? (
                  <strong key={i} className="font-semibold text-slate-50">
                    {part.slice(2, -2)}
                  </strong>
                ) : (
                  <span key={i}>{part}</span>
                )
              )}
          </div>
        ) : (
          <p className="text-slate-100 font-medium leading-relaxed whitespace-pre-wrap">
            {rec.chatText || result.chatText || rec.summary}
          </p>
        )}

        {rec.priorities?.length > 0 && (
          <div>
            <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold mb-1">
              Priorities
            </p>
            <ul className="space-y-1 text-slate-300">
              {rec.priorities.map((p, i) => (
                <li key={i}>– {p}</li>
              ))}
            </ul>
          </div>
        )}

        {rec.actions?.length > 0 && (
          <div>
            <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold mb-1">
              Proposed actions
            </p>
            <ol className="space-y-2">
              {rec.actions.map((a) => (
                <li
                  key={`${a.step}-${a.assetId || a.action}`}
                  className="p-2 rounded-lg bg-slate-950/70 border border-slate-800"
                >
                  <p className="font-semibold text-slate-100">
                    {a.step}. {a.action}
                  </p>
                  {a.rationale && (
                    <p className="text-[10px] text-slate-400 mt-0.5">{a.rationale}</p>
                  )}
                  {a.citeMetrics && (
                    <p className="text-[10px] font-mono text-cyan-400/80 mt-1">
                      {Object.entries(a.citeMetrics)
                        .filter(([, v]) => v != null && typeof v !== 'object')
                        .map(([k, v]) => `${k}=${v}`)
                        .join(' · ')}
                    </p>
                  )}
                </li>
              ))}
            </ol>
          </div>
        )}

        <div className="flex flex-wrap gap-3 text-[10px] font-mono text-slate-500">
          <span>confidence {(rec.confidence * 100).toFixed(0)}%</span>
          {rec.engineOptionIdsCited?.length > 0 && (
            <span>cited: {rec.engineOptionIdsCited.join(', ')}</span>
          )}
          {result.latencyMs != null && <span>{result.latencyMs} ms</span>}
        </div>

        {rec.insufficientData?.length > 0 && (
          <p className="text-[10px] text-amber-300/90">
            Insufficient: {rec.insufficientData.join('; ')}
          </p>
        )}
      </div>

      {rec.confirmableActions?.length > 0 && !rec.refused && (
        <div className="space-y-2">
          <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">
            Human confirm (required)
          </p>
          {rec.confirmableActions.map((c) => (
            <div
              key={c.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-900/80 border border-slate-700 text-xs"
            >
              <div className="min-w-0">
                <p className="font-semibold text-slate-100 truncate">{c.label}</p>
                <p className="text-[10px] font-mono text-slate-500">
                  {c.assetId} → {c.incidentId || 'select incident'}
                </p>
              </div>
              <div className="flex gap-2 shrink-0">
                <button
                  type="button"
                  disabled={!c.incidentId}
                  onClick={() => onConfirm?.(c)}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-bold"
                >
                  <Check className="w-3.5 h-3.5" /> Confirm
                </button>
                <button
                  type="button"
                  onClick={() => onReject?.(c)}
                  className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-800 border border-slate-600 text-slate-300 font-bold"
                >
                  <X className="w-3.5 h-3.5" /> Reject
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
