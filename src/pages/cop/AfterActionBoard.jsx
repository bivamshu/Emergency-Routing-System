// src/pages/cop/AfterActionBoard.jsx
import React, { useMemo } from 'react';
import { LineChart, BarChart3, AlertTriangle } from 'lucide-react';
import { useEmergency } from '../../hooks/useEmergency';
import { useAudit } from '../../context/AuditContext';
import { useAuth } from '../../context/AuthContext';
import { computeAfterActionMetrics } from '../../api/afterActionAnalytics';

export default function AfterActionBoard() {
  const { can } = useAuth();
  const { allIncidents, assets, agencies, missions } = useEmergency();
  const { entries } = useAudit();

  const metrics = useMemo(
    () =>
      computeAfterActionMetrics({
        auditEntries: entries,
        incidents: allIncidents,
        assets,
        agencies,
        missions,
      }),
    [entries, allIncidents, assets, agencies, missions]
  );

  if (!can('view_after_action') && !can('view_audit')) {
    return (
      <div className="p-6 text-xs text-amber-300">
        After-action analytics require NEOC / NDRRMA-facing permissions.
      </div>
    );
  }

  const { kpis } = metrics;

  return (
    <div className="p-6 h-full overflow-y-auto bg-slate-950 text-slate-100 space-y-5">
      <div>
        <h1 className="text-xl font-bold flex items-center gap-2">
          <LineChart className="w-5 h-5 text-violet-400" /> After-Action & Preparedness
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          NDRRMA-facing learning loop — groundedness, conversion, agency coverage (demo metrics)
        </p>
      </div>

      <div className="flex items-center gap-3">
        <div className="px-4 py-3 rounded-2xl bg-violet-950/40 border border-violet-700/40">
          <p className="text-[10px] uppercase text-violet-300/80">Preparedness score</p>
          <p className="text-3xl font-mono font-bold text-violet-200">
            {metrics.preparednessScore}
          </p>
        </div>
        <p className="text-[11px] text-slate-500 max-w-md">
          Composite of Gemma groundedness, human confirm rate, and cross-agency asset coverage.
          Generated {new Date(metrics.generatedAt).toLocaleString()}.
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
        {[
          { label: 'Groundedness', value: kpis.groundednessPct, suffix: '%' },
          { label: 'Action conversion', value: kpis.actionConversionPct, suffix: '%' },
          { label: 'Agency types', value: kpis.agencyTypesCovered, suffix: '' },
          { label: 'Gemma asks', value: kpis.recommendationCount, suffix: '' },
          { label: 'Confirms', value: kpis.confirmedCount, suffix: '' },
          { label: 'Rejects', value: kpis.rejectedCount, suffix: '' },
          { label: 'Open incidents', value: kpis.openIncidents, suffix: '' },
          { label: 'Available assets', value: kpis.availableAssets, suffix: '' },
        ].map((c) => (
          <div
            key={c.label}
            className="p-3 rounded-xl bg-slate-900/60 border border-slate-800"
          >
            <p className="text-[10px] uppercase text-slate-500">{c.label}</p>
            <p className="text-2xl font-mono font-bold mt-1">
              {c.value == null ? '—' : `${c.value}${c.suffix}`}
            </p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-2">
          <h2 className="text-sm font-bold flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400" /> Preparedness gaps
          </h2>
          {metrics.gaps.length === 0 && (
            <p className="text-xs text-emerald-400">No heuristic gaps flagged.</p>
          )}
          {metrics.gaps.map((g, i) => (
            <div
              key={`${g.area}-${i}`}
              className="text-xs p-3 rounded-xl border border-slate-800 bg-slate-900/50"
            >
              <div className="flex justify-between">
                <span className="font-bold">{g.area}</span>
                <span
                  className={
                    g.severity === 'high' ? 'text-red-400 font-mono' : 'text-amber-400 font-mono'
                  }
                >
                  {g.severity}
                </span>
              </div>
              <p className="text-slate-400 mt-1">{g.note}</p>
            </div>
          ))}
        </div>

        <div className="space-y-2">
          <h2 className="text-sm font-bold flex items-center gap-2">
            <BarChart3 className="w-4 h-4" /> Asset class coverage
          </h2>
          {Object.entries(metrics.classCoverage).map(([cls, n]) => (
            <div key={cls} className="flex items-center gap-2 text-xs">
              <span className="w-28 text-slate-400 truncate">{cls}</span>
              <div className="flex-1 h-2 rounded-full bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-violet-500"
                  style={{ width: `${Math.min(100, n * 12)}%` }}
                />
              </div>
              <span className="font-mono w-6 text-right">{n}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-2">
        <h2 className="text-sm font-bold">Recent COP / Gemma activity</h2>
        {metrics.recentActivity.length === 0 && (
          <p className="text-xs text-slate-500">
            No audit entries yet — run Gemma briefs or confirm a dispatch.
          </p>
        )}
        {metrics.recentActivity.map((r) => (
          <div
            key={r.id}
            className="text-xs p-2.5 rounded-xl bg-slate-900/40 border border-slate-800 flex justify-between gap-2"
          >
            <span>
              <span className="font-mono text-violet-300">{r.type}</span> — {r.label}
            </span>
            <span className="text-[10px] font-mono text-slate-500 shrink-0">
              {new Date(r.at).toLocaleTimeString()}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
