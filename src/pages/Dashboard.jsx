// src/pages/Dashboard.jsx
import React, { useMemo, useState } from 'react';
import MapView from '../components/map/MapContainer';
import { Navigation, Clock, Bot } from 'lucide-react';
import { useEmergency, useMapState } from '../hooks/useEmergency';
import { calculateAffectedVillages } from '../engine/hazardEngine';
import { useGemma } from '../hooks/useGemma';
import GemmaRecommendation from '../components/emergency/GemmaRecommendation';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';

export default function Dashboard() {
  const { allIncidents, selectedIncident, setSelectedIncident, vehicles, villages } =
    useEmergency();
  const { flyToLocation } = useMapState();
  const { ask, confirmAction, loading, error, lastResult } = useGemma();
  const { briefPrompt, filterIncidents, can } = useAuth();
  const { settings } = useSettings();
  const [showBrief, setShowBrief] = useState(false);

  const visibleIncidents = useMemo(
    () => filterIncidents(allIncidents),
    [filterIncidents, allIncidents]
  );

  const stats = useMemo(() => {
    const active = visibleIncidents.filter((i) =>
      ['Active', 'Dispatched', 'En Route'].includes(i.status)
    );
    const availableAmbulances = vehicles.filter(
      (v) => v.type === 'Ambulance' && v.status === 'Available'
    ).length;
    const rescueTeams = vehicles.filter(
      (v) => v.type === 'Rescue' || v.type === 'Helicopter'
    ).length;
    const blockedRoads = visibleIncidents.length;
    const affected = visibleIncidents.flatMap((inc) =>
      calculateAffectedVillages(inc, villages).filter(
        (v) => v.affected && ['Critical', 'High'].includes(v.risk)
      )
    );
    const uniqueVillages = new Set(affected.map((v) => v.id)).size;
    const avgEta =
      active.length > 0
        ? Math.round(
            active.reduce((sum, i) => sum + (i.etaMinutes || 0), 0) / active.length
          )
        : 0;

    return [
      {
        title: 'ACTIVE EMERGENCIES',
        count: String(active.length),
        change: `${visibleIncidents.filter((i) => i.severity === 'Critical').length} critical`,
        color: 'text-red-400',
      },
      {
        title: 'AVAILABLE AMBULANCES',
        count: String(availableAmbulances),
        change: `${vehicles.filter((v) => v.type === 'Ambulance').length} total`,
        color: 'text-blue-400',
      },
      {
        title: 'ACTIVE RESCUE TEAMS',
        count: String(rescueTeams),
        change: `${vehicles.filter((v) => v.status !== 'Available').length} deployed`,
        color: 'text-emerald-400',
      },
      {
        title: 'BLOCKED ROADS',
        count: String(blockedRoads),
        change: 'from active incidents',
        color: 'text-amber-400',
      },
      {
        title: 'VILLAGES ISOLATED',
        count: String(uniqueVillages),
        change: 'high / critical risk',
        color: 'text-rose-400',
      },
      {
        title: 'AVG RESPONSE TIME',
        count: avgEta ? `${avgEta} min` : '--',
        change: 'from ETAs',
        color: 'text-purple-400',
      },
    ];
  }, [visibleIncidents, vehicles, villages]);

  const runBrief = async () => {
    if (!can('ask_gemma')) return;
    setShowBrief(true);
    await ask(briefPrompt(settings.languageNepali), { source: 'dashboard-brief' });
  };

  return (
    <div className="p-4 flex flex-col gap-4 h-full overflow-hidden">
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3 shrink-0">
        {stats.map((card) => (
          <div
            key={card.title}
            className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-3 flex flex-col justify-between"
          >
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">
              {card.title}
            </span>
            <div className="flex items-baseline justify-between mt-2">
              <span className="text-2xl font-bold font-mono text-slate-100">{card.count}</span>
              <span className={`text-[10px] font-semibold ${card.color}`}>{card.change}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="flex-1 flex gap-4 overflow-hidden">
        <div className="flex-1 h-full rounded-xl overflow-hidden border border-slate-800 shadow-2xl relative">
          <MapView />
        </div>

        <div className="w-96 bg-slate-900/60 border border-slate-800 rounded-2xl p-4 flex flex-col gap-3 shrink-0 overflow-y-auto">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800 gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">
              Active Incidents
            </h3>
            <button
              type="button"
              onClick={runBrief}
              disabled={loading || !can('ask_gemma')}
              className="text-[10px] font-bold flex items-center gap-1 px-2 py-1 rounded-lg bg-purple-600/80 hover:bg-purple-500 text-white disabled:opacity-50"
            >
              <Bot className="w-3 h-3" /> Gemma brief
            </button>
          </div>

          {showBrief && (
            <GemmaRecommendation
              result={lastResult}
              loading={loading}
              error={error}
              onConfirm={(c) => confirmAction(c, { decision: 'confirmed' })}
              onReject={(c) => confirmAction(c, { decision: 'rejected' })}
            />
          )}

          <div className="space-y-3">
            {visibleIncidents.map((inc) => {
              const isSelected = selectedIncident?.id === inc.id;
              return (
                <button
                  key={inc.id}
                  type="button"
                  onClick={() => {
                    setSelectedIncident(inc);
                    flyToLocation(inc.coordinates, 12);
                  }}
                  className={`w-full text-left bg-slate-800/40 border rounded-xl p-3 space-y-2 transition ${
                    isSelected
                      ? 'border-cyan-500/60 ring-1 ring-cyan-500/40'
                      : 'border-slate-700/50 hover:border-slate-600'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono text-slate-400">{inc.id}</span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-bold border ${
                        inc.severity === 'Critical'
                          ? 'bg-red-500/20 text-red-400 border-red-500/30'
                          : 'bg-amber-500/20 text-amber-400 border-amber-500/30'
                      }`}
                    >
                      {inc.severity}
                    </span>
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-100">{inc.type}</h4>
                    <p className="text-[11px] text-slate-400">{inc.locationName}</p>
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-slate-800/60 text-[10px]">
                    <span className="text-blue-400 font-medium flex items-center gap-1">
                      <Navigation className="w-3 h-3" /> {inc.status}
                    </span>
                    <span className="text-slate-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {inc.etaMinutes} min
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
