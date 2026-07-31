// src/pages/cop/NeocDashboard.jsx
import React, { useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Shield,
  AlertTriangle,
  Truck,
  Building2,
  MapPin,
  Radio,
} from 'lucide-react';
import { useEmergency } from '../../hooks/useEmergency';

export default function NeocDashboard() {
  const navigate = useNavigate();
  const {
    allIncidents,
    assets,
    agencies,
    roadSegments,
    shelters,
    missions,
    setSelectedIncident,
    setActiveRole,
  } = useEmergency();

  useEffect(() => {
    setActiveRole('NEOC');
  }, [setActiveRole]);

  const stats = useMemo(() => {
    const available = assets.filter((a) => a.status === 'available').length;
    const blocked = roadSegments.filter((r) => r.status === 'blocked').length;
    const shelterFree = shelters.reduce(
      (sum, s) => sum + Math.max(0, s.capacity - s.occupied),
      0
    );
    const agencyTypes = new Set(agencies.map((a) => a.type)).size;
    return {
      incidents: allIncidents.length,
      critical: allIncidents.filter((i) => i.severity === 'Critical').length,
      availableAssets: available,
      totalAssets: assets.length,
      blockedRoads: blocked,
      activeMissions: missions.filter((m) => m.status === 'active').length,
      shelterFree,
      agencyTypes,
    };
  }, [allIncidents, assets, agencies, roadSegments, shelters, missions]);

  const agencyRollup = useMemo(() => {
    return agencies.map((ag) => {
      const agAssets = assets.filter((a) => a.agencyId === ag.id);
      return {
        ...ag,
        total: agAssets.length,
        available: agAssets.filter((a) => a.status === 'available').length,
      };
    });
  }, [agencies, assets]);

  return (
    <div className="p-6 h-full overflow-y-auto bg-slate-950 text-slate-100 space-y-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <Shield className="w-5 h-5 text-blue-400" /> NEOC National COP
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            MoHA / National Emergency Operation Center — common operational picture (mock feeds)
          </p>
        </div>
        <span className="text-[10px] font-mono bg-blue-500/10 text-blue-300 border border-blue-500/30 px-2 py-1 rounded-full">
          ROLE: NEOC
        </span>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-8 gap-3">
        {[
          { label: 'Open Incidents', value: stats.incidents, icon: AlertTriangle },
          { label: 'Critical', value: stats.critical, icon: AlertTriangle },
          { label: 'Assets Available', value: stats.availableAssets, icon: Truck },
          { label: 'Registry Total', value: stats.totalAssets, icon: Truck },
          { label: 'Blocked Roads', value: stats.blockedRoads, icon: MapPin },
          { label: 'Active Missions', value: stats.activeMissions, icon: Radio },
          { label: 'Shelter Free', value: stats.shelterFree, icon: Building2 },
          { label: 'Agency Types', value: stats.agencyTypes, icon: Shield },
        ].map((card) => (
          <div
            key={card.label}
            className="bg-slate-900/60 border border-slate-800 rounded-xl p-3"
          >
            <card.icon className="w-3.5 h-3.5 text-slate-500 mb-2" />
            <p className="text-xl font-mono font-bold">{card.value}</p>
            <p className="text-[10px] text-slate-400 uppercase tracking-wide">{card.label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-4 space-y-3">
          <h2 className="text-sm font-bold">National Incidents</h2>
          {allIncidents.map((inc) => (
            <button
              key={inc.id}
              type="button"
              onClick={() => {
                setSelectedIncident(inc);
                navigate('/live-map');
              }}
              className="w-full text-left p-3 rounded-xl bg-slate-950/60 border border-slate-800 hover:border-cyan-500/40"
            >
              <div className="flex justify-between text-[10px] font-mono text-slate-500">
                <span>{inc.id}</span>
                <span className="text-red-400">{inc.severity}</span>
              </div>
              <p className="text-xs font-bold mt-1">{inc.type}</p>
              <p className="text-[11px] text-slate-400">{inc.locationName}</p>
            </button>
          ))}
        </div>

        <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold">Agency Resource Rollup</h2>
            <button
              type="button"
              onClick={() => navigate('/registry')}
              className="text-[10px] text-cyan-400 font-semibold"
            >
              Open Registry →
            </button>
          </div>
          <div className="space-y-2 max-h-80 overflow-y-auto">
            {agencyRollup.map((ag) => (
              <div
                key={ag.id}
                className="flex items-center justify-between text-xs p-2.5 rounded-lg bg-slate-950/50 border border-slate-800"
              >
                <div className="min-w-0">
                  <p className="font-semibold truncate">{ag.name}</p>
                  <p className="text-[10px] text-slate-500 font-mono">{ag.type}</p>
                </div>
                <p className="font-mono text-emerald-400 shrink-0">
                  {ag.available}/{ag.total}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-4">
        <h2 className="text-sm font-bold mb-3">Corridor Status</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-2">
          {roadSegments.map((r) => (
            <div
              key={r.id}
              className="p-3 rounded-xl border border-slate-800 bg-slate-950/40 text-xs"
            >
              <div className="flex justify-between gap-2">
                <span className="font-semibold">{r.name}</span>
                <span
                  className={`font-mono text-[10px] ${
                    r.status === 'blocked'
                      ? 'text-red-400'
                      : r.status === 'restricted'
                        ? 'text-amber-400'
                        : 'text-emerald-400'
                  }`}
                >
                  {r.status}
                </span>
              </div>
              {r.blockReason && (
                <p className="text-[11px] text-slate-400 mt-1">{r.blockReason}</p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
