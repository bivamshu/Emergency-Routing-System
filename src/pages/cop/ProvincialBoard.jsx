// src/pages/cop/ProvincialBoard.jsx
import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Landmark } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useEmergency, useMapState } from '../../hooks/useEmergency';
import { useGemma } from '../../hooks/useGemma';
import GemmaRecommendation from '../../components/emergency/GemmaRecommendation';
import { useSettings } from '../../context/SettingsContext';

export default function ProvincialBoard() {
  const navigate = useNavigate();
  const { user, filterIncidents, filterAssets, briefPrompt, scopeProvince, scopeDistrict } =
    useAuth();
  const { settings } = useSettings();
  const {
    allIncidents,
    assets,
    agencies,
    roadSegments,
    setSelectedIncident,
    setActiveRole,
  } = useEmergency();
  const { flyToLocation } = useMapState();
  const { ask, confirmAction, loading, error, lastResult } = useGemma();

  React.useEffect(() => {
    setActiveRole(user?.role || 'CDO');
  }, [user, setActiveRole]);

  const scopedIncidents = useMemo(
    () => filterIncidents(allIncidents),
    [filterIncidents, allIncidents]
  );
  const scopedAssets = useMemo(
    () => filterAssets(assets, agencies),
    [filterAssets, assets, agencies]
  );

  const scopedRoads = useMemo(() => {
    if (!scopeDistrict) return roadSegments;
    return roadSegments.filter(
      (r) => !r.district || r.district === scopeDistrict
    );
  }, [roadSegments, scopeDistrict]);

  return (
    <div className="p-6 h-full overflow-y-auto bg-slate-950 text-slate-100 space-y-5">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <Landmark className="w-5 h-5 text-blue-400" /> Provincial / District Queue
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Scope: {scopeProvince}
            {scopeDistrict ? ` · ${scopeDistrict}` : ' · National'} — identity {user?.role}
          </p>
        </div>
        <button
          type="button"
          disabled={loading || !user}
          onClick={() =>
            ask(briefPrompt(settings.languageNepali), { source: 'provincial-brief' })
          }
          className="text-xs font-bold px-3 py-2 rounded-xl bg-purple-600 text-white disabled:opacity-50"
        >
          Role-aware Gemma brief
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3">
          <p className="text-2xl font-mono font-bold">{scopedIncidents.length}</p>
          <p className="text-[10px] text-slate-400 uppercase">Incidents in scope</p>
        </div>
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3">
          <p className="text-2xl font-mono font-bold text-emerald-400">
            {scopedAssets.filter((a) => a.status === 'available').length}
          </p>
          <p className="text-[10px] text-slate-400 uppercase">Assets available</p>
        </div>
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3">
          <p className="text-2xl font-mono font-bold text-red-400">
            {scopedRoads.filter((r) => r.status === 'blocked').length}
          </p>
          <p className="text-[10px] text-slate-400 uppercase">Blocked roads</p>
        </div>
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3">
          <p className="text-2xl font-mono font-bold">{scopedAssets.length}</p>
          <p className="text-[10px] text-slate-400 uppercase">Assets visible</p>
        </div>
      </div>

      {(lastResult || loading || error) && (
        <GemmaRecommendation
          result={lastResult}
          loading={loading}
          error={error}
          onConfirm={(c) => confirmAction(c, { decision: 'confirmed' })}
          onReject={(c) => confirmAction(c, { decision: 'rejected' })}
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-2">
          <h2 className="text-sm font-bold">Incident queue</h2>
          {scopedIncidents.length === 0 && (
            <p className="text-xs text-slate-500">No incidents in your district scope.</p>
          )}
          {scopedIncidents.map((inc) => (
            <button
              key={inc.id}
              type="button"
              onClick={() => {
                setSelectedIncident(inc);
                flyToLocation(inc.coordinates, 12);
                navigate('/live-map');
              }}
              className="w-full text-left p-3 rounded-xl bg-slate-900/50 border border-slate-800 hover:border-cyan-500/40"
            >
              <div className="flex justify-between text-[10px] font-mono text-slate-500">
                <span>{inc.id}</span>
                <span className="text-amber-400">{inc.severity}</span>
              </div>
              <p className="text-xs font-bold mt-1">{inc.type}</p>
              <p className="text-[11px] text-slate-400">{inc.locationName}</p>
            </button>
          ))}
        </div>
        <div className="space-y-2">
          <h2 className="text-sm font-bold">Scoped assets</h2>
          {scopedAssets.slice(0, 12).map((a) => (
            <div
              key={a.id}
              className="flex justify-between text-xs p-2.5 rounded-xl bg-slate-900/50 border border-slate-800"
            >
              <div>
                <p className="font-semibold">{a.name}</p>
                <p className="text-[10px] font-mono text-slate-500">
                  {a.id} · {a.class}
                </p>
              </div>
              <span
                className={`font-mono text-[10px] ${
                  a.status === 'available' ? 'text-emerald-400' : 'text-amber-400'
                }`}
              >
                {a.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
