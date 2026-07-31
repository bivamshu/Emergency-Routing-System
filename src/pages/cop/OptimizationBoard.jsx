// src/pages/cop/OptimizationBoard.jsx
import React, { useMemo } from 'react';
import { Cpu, Play } from 'lucide-react';
import { useEmergency } from '../../hooks/useEmergency';
import { runLandslideScenario } from '../../engine/optimizationOrchestrator';
import EngineOptionsPanel from '../../components/emergency/EngineOptionsPanel';

/**
 * Phase 2 exit-criteria board: canned landslide scenario + live optimization.
 */
export default function OptimizationBoard() {
  const {
    allIncidents,
    selectedIncident,
    setSelectedIncident,
    assets,
    agencies,
    villages,
    hospitals,
    roadSegments,
    getOptimizationResult,
  } = useEmergency();

  const live = useMemo(() => getOptimizationResult(), [getOptimizationResult]);

  const landslide = useMemo(() => {
    return runLandslideScenario({
      incidents: allIncidents,
      selectedIncident: allIncidents.find((i) => i.id === 'INC-2841') || selectedIncident,
      assets,
      agencies,
      villages,
      hospitals,
      roadSegments,
    });
  }, [allIncidents, selectedIncident, assets, agencies, villages, hospitals, roadSegments]);

  return (
    <div className="p-6 h-full overflow-y-auto bg-slate-950 text-slate-100 space-y-5">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <Cpu className="w-5 h-5 text-cyan-400" /> Optimization Engines
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Phase 2 — graph isolation, multi-criteria ranking, assignment, bypass options
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            const inc = allIncidents.find((i) => i.id === 'INC-2841');
            if (inc) setSelectedIncident(inc);
          }}
          className="text-xs font-bold flex items-center gap-1.5 px-3 py-2 rounded-xl bg-cyan-600 text-slate-950"
        >
          <Play className="w-3.5 h-3.5" /> Focus INC-2841 landslide
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3">
          <p className="text-2xl font-mono font-bold text-red-400">
            {live.graphSummary.blockedEdgeCount}
          </p>
          <p className="text-[10px] text-slate-400 uppercase">Blocked graph edges</p>
        </div>
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3">
          <p className="text-2xl font-mono font-bold">
            {live.isolation.summary.isolatedCount}
          </p>
          <p className="text-[10px] text-slate-400 uppercase">Isolated settlements</p>
        </div>
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3">
          <p className="text-2xl font-mono font-bold text-cyan-400">
            {live.engineOptions.length}
          </p>
          <p className="text-[10px] text-slate-400 uppercase">Engine options</p>
        </div>
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3">
          <p className="text-2xl font-mono font-bold">
            {live.assignment.plans.reduce((s, p) => s + p.assignments.length, 0)}
          </p>
          <p className="text-[10px] text-slate-400 uppercase">Assigned roles</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-3">
          <h2 className="text-sm font-bold">Canned landslide scenario (INC-2841)</h2>
          <EngineOptionsPanel
            engineOptions={landslide.engineOptions}
            optimization={landslide}
          />
          <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-3 text-xs space-y-2">
            <p className="font-bold text-slate-300">Bypass options</p>
            {(landslide.bypass.focus?.options || []).map((o) => (
              <div key={o.id} className="p-2 rounded-lg bg-slate-950/60 border border-slate-800">
                <p className="font-semibold">
                  #{o.rank} {o.title}
                </p>
                <p className="text-[10px] text-slate-400 mt-0.5">{o.rationale}</p>
                <p className="text-[10px] font-mono text-cyan-400/80 mt-1">
                  {o.bypassDistanceKm != null && `${o.bypassDistanceKm} km bypass`}
                  {o.originalDistanceKm != null && ` · ${o.originalDistanceKm} km ideal`}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          <h2 className="text-sm font-bold">
            Live focus ({selectedIncident?.id || 'none'})
          </h2>
          <EngineOptionsPanel engineOptions={live.engineOptions} optimization={live} />

          <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-3 text-xs space-y-2">
            <p className="font-bold text-slate-300">Multi-incident assignment</p>
            {live.assignment.plans.map((plan) => (
              <div key={plan.incidentId} className="p-2 rounded-lg bg-slate-950/60 border border-slate-800">
                <p className="font-mono text-[10px] text-slate-500">
                  {plan.incidentId} · {plan.severity}
                </p>
                {plan.assignments.map((a) => (
                  <p key={`${a.role}-${a.assetId}`} className="text-[11px] mt-1">
                    <span className="text-cyan-400">{a.role}</span>: {a.assetId} (
                    {a.etaMins} min, score {a.score})
                  </p>
                ))}
              </div>
            ))}
            {live.assignment.unfilled?.length > 0 && (
              <p className="text-amber-300 text-[10px]">
                Unfilled: {live.assignment.unfilled.map((u) => `${u.incidentId}/${u.role}`).join(', ')}
              </p>
            )}
          </div>

          <div className="bg-slate-900/50 border border-slate-800 rounded-xl p-3 text-xs space-y-1">
            <p className="font-bold text-slate-300">Clearance ranking (top)</p>
            {(live.ranking.clearance || []).slice(0, 3).map((a) => (
              <div key={a.id} className="flex justify-between font-mono text-[10px]">
                <span>
                  #{a.rank} {a.id}
                </span>
                <span className="text-slate-400">
                  {a.etaMins}m · score {a.score}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
