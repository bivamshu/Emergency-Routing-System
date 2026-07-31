// src/components/emergency/EngineOptionsPanel.jsx
import React from 'react';
import { Cpu, Navigation, AlertTriangle } from 'lucide-react';

/**
 * Phase 2: always show ranked engine options separately from Gemma narrative.
 */
export default function EngineOptionsPanel({
  engineOptions = [],
  optimization = null,
  title = 'Engine Options (ranked)',
  compact = false,
}) {
  if (!engineOptions?.length) {
    return (
      <div className="rounded-xl border border-amber-800/50 bg-amber-950/30 p-3 text-xs text-amber-200">
        <div className="flex items-center gap-2 font-bold mb-1">
          <AlertTriangle className="w-3.5 h-3.5" /> No engine options
        </div>
        Narrative must not invent a plan until optimization returns options.
      </div>
    );
  }

  return (
    <div
      className={`rounded-xl border border-cyan-900/50 bg-slate-950/80 ${
        compact ? 'p-2.5 space-y-1.5' : 'p-3.5 space-y-2'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-xs font-bold uppercase tracking-wider text-cyan-400 flex items-center gap-1.5">
          <Cpu className="w-3.5 h-3.5" /> {title}
        </h3>
        {optimization?.scenarioId && (
          <span className="text-[9px] font-mono text-slate-500">
            {optimization.scenarioId}
          </span>
        )}
      </div>

      {optimization?.graphSummary && !compact && (
        <p className="text-[10px] text-slate-500 font-mono">
          Graph: {optimization.graphSummary.blockedEdgeCount} blocked /{' '}
          {optimization.graphSummary.restrictedEdgeCount} restricted edges · iso{' '}
          {optimization.isolation?.summary?.isolatedCount ?? '—'} settlements
        </p>
      )}

      <div className={`space-y-1.5 ${compact ? 'max-h-40' : 'max-h-64'} overflow-y-auto`}>
        {engineOptions.map((opt) => (
          <div
            key={opt.id}
            className="p-2 rounded-lg border border-slate-800 bg-slate-900/60 text-xs"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-semibold text-slate-100 flex items-center gap-1.5">
                  <span className="text-[10px] font-mono text-cyan-500">#{opt.rank}</span>
                  <span className="truncate">{opt.title}</span>
                </p>
                <p className="text-[10px] text-slate-400 mt-0.5 leading-snug">{opt.rationale}</p>
              </div>
              <span className="text-[9px] font-mono text-slate-500 shrink-0 uppercase">
                {opt.type}
              </span>
            </div>
            {opt.metrics && (
              <div className="flex flex-wrap gap-2 mt-1.5 text-[10px] font-mono text-slate-400">
                {opt.metrics.etaMins != null && <span>ETA {opt.metrics.etaMins}m</span>}
                {opt.metrics.distanceKm != null && <span>{opt.metrics.distanceKm} km</span>}
                {opt.metrics.score != null && <span>score {opt.metrics.score}</span>}
                {opt.assetId && (
                  <span className="text-cyan-400/90 flex items-center gap-0.5">
                    <Navigation className="w-2.5 h-2.5" /> {opt.assetId}
                  </span>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
