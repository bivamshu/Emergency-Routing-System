// src/components/emergency/EngineOptionsPanel.jsx
import React from 'react';
import { Cpu, Navigation, AlertTriangle, Clock, Route, Gauge } from 'lucide-react';

const TYPE_LABELS = {
  assignment: 'Asset assignment',
  ranking: 'Ranked response',
  bypass: 'Road bypass',
  isolation: 'Isolation relief',
  medevac: 'Medevac',
  multi: 'Multi-asset plan',
  clear: 'Road clear',
  other: 'Recommendation',
};

function humanType(type = '') {
  const key = String(type).toLowerCase();
  if (TYPE_LABELS[key]) return TYPE_LABELS[key];
  return type.replace(/_/g, ' ') || 'Option';
}

/**
 * Ranked engine options — plain-language cards for dispatchers.
 */
export default function EngineOptionsPanel({
  engineOptions = [],
  optimization = null,
  title = 'Recommended options (from routing engines)',
  compact = false,
}) {
  if (!engineOptions?.length) {
    return (
      <div className="rounded-xl border border-amber-800/50 bg-amber-950/30 p-3 text-xs text-amber-200">
        <div className="flex items-center gap-2 font-bold mb-1">
          <AlertTriangle className="w-3.5 h-3.5" /> No options yet
        </div>
        Engines have not produced a plan for this focus. Ask Gemma only after options appear, or
        update incident / road data.
      </div>
    );
  }

  return (
    <div
      className={`rounded-xl border border-cyan-900/40 bg-slate-950/80 ${
        compact ? 'p-2.5 space-y-2' : 'p-4 space-y-3'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-sm font-bold text-cyan-300 flex items-center gap-1.5">
            <Cpu className="w-4 h-4" /> {title}
          </h3>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Ranked by travel time, capability match, and road state. A human must confirm any
            dispatch.
          </p>
        </div>
        {optimization?.scenarioId && (
          <span className="text-[9px] font-mono text-slate-500 shrink-0">
            {optimization.scenarioId}
          </span>
        )}
      </div>

      {optimization?.isolation?.summary && !compact && (
        <p className="text-[11px] text-slate-400 bg-slate-900/60 border border-slate-800 rounded-lg px-2.5 py-1.5">
          Isolated settlements flagged:{' '}
          <span className="font-mono text-amber-300">
            {optimization.isolation.summary.isolatedCount ?? 0}
          </span>
          {optimization.graphSummary && (
            <>
              {' '}
              · Blocked roads:{' '}
              <span className="font-mono text-red-300">
                {optimization.graphSummary.blockedEdgeCount}
              </span>
            </>
          )}
        </p>
      )}

      <div className={`space-y-2.5 ${compact ? 'max-h-48' : 'max-h-80'} overflow-y-auto pr-0.5`}>
        {engineOptions.map((opt) => (
          <div
            key={opt.id}
            className="p-3 rounded-xl border border-slate-700/80 bg-slate-900/70 text-xs space-y-2"
          >
            <div className="flex items-start gap-3">
              <span className="shrink-0 w-8 h-8 rounded-lg bg-cyan-950 border border-cyan-700/50 text-cyan-300 font-mono font-bold flex items-center justify-center text-sm">
                {opt.rank ?? '—'}
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-bold text-slate-100 text-sm leading-snug">{opt.title}</p>
                <p className="text-[10px] uppercase tracking-wide text-slate-500 mt-0.5">
                  {humanType(opt.type)}
                </p>
              </div>
            </div>

            {opt.rationale && (
              <p className="text-[12px] text-slate-300 leading-relaxed pl-11">{opt.rationale}</p>
            )}

            <div className="flex flex-wrap gap-2 pl-11">
              {opt.metrics?.etaMins != null && (
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-950 border border-slate-700 text-[11px] text-slate-200">
                  <Clock className="w-3 h-3 text-cyan-400" /> ETA ~{opt.metrics.etaMins} min
                </span>
              )}
              {opt.metrics?.distanceKm != null && (
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-950 border border-slate-700 text-[11px] text-slate-200">
                  <Route className="w-3 h-3 text-emerald-400" /> {opt.metrics.distanceKm} km
                </span>
              )}
              {opt.metrics?.score != null && (
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-950 border border-slate-700 text-[11px] text-slate-200">
                  <Gauge className="w-3 h-3 text-amber-400" /> Fit score {opt.metrics.score}
                </span>
              )}
              {opt.assetId && (
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-cyan-950/50 border border-cyan-800/40 text-[11px] text-cyan-200 font-mono">
                  <Navigation className="w-3 h-3" /> {opt.assetId}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
