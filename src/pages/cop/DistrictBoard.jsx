// src/pages/cop/DistrictBoard.jsx
import React, { useMemo, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPinned, Siren, Users } from 'lucide-react';
import { useEmergency, useMapState } from '../../hooks/useEmergency';
import { useAuth } from '../../context/AuthContext';

const DISTRICTS = ['All', 'Sindhupalchok', 'Rasuwa', 'Nuwakot', 'Kathmandu'];

export default function DistrictBoard() {
  const navigate = useNavigate();
  const { user, filterIncidents, filterAssets, scopeDistrict } = useAuth();
  const [district, setDistrict] = useState(scopeDistrict || 'Sindhupalchok');
  const {
    allIncidents,
    assets,
    agencies,
    personnel,
    roadSegments,
    missions,
    setSelectedIncident,
    setActiveRole,
    dispatchAsset,
  } = useEmergency();
  const { flyToLocation } = useMapState();

  useEffect(() => {
    setActiveRole(user?.role || 'CDO');
    if (user?.district) setDistrict(user.district);
  }, [setActiveRole, user]);

  const filteredIncidents = useMemo(() => {
    const scoped = filterIncidents(allIncidents);
    if (district === 'All') return scoped;
    return scoped.filter(
      (i) =>
        (i.locationName || '').toLowerCase().includes(district.toLowerCase()) ||
        (i.locationName || '')
          .toLowerCase()
          .includes(
            district === 'Sindhupalchok' ? 'sindhu' : district.toLowerCase().slice(0, 5)
          )
    );
  }, [allIncidents, district, filterIncidents]);

  const localAgencies = useMemo(() => {
    if (district === 'All') return agencies;
    return agencies.filter(
      (a) => !a.district || a.district === district || a.level === 'national'
    );
  }, [agencies, district]);

  const localAssets = useMemo(() => {
    const scoped = filterAssets(assets, agencies);
    const ids = new Set(localAgencies.map((a) => a.id));
    return scoped.filter((a) => ids.has(a.agencyId));
  }, [assets, agencies, localAgencies, filterAssets]);

  const localRoads = useMemo(() => {
    if (district === 'All') return roadSegments;
    return roadSegments.filter((r) => r.district === district);
  }, [roadSegments, district]);

  const localPeople = useMemo(() => {
    const ids = new Set(localAgencies.map((a) => a.id));
    return personnel.filter((p) => ids.has(p.agencyId));
  }, [personnel, localAgencies]);

  return (
    <div className="p-6 h-full overflow-y-auto bg-slate-950 text-slate-100 space-y-5">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <MapPinned className="w-5 h-5 text-amber-400" /> District / CDO Board
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Chief District Officer operational picture — Police, APF, Army, local government
          </p>
        </div>
        <div className="flex items-center gap-2">
          <select
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            className="bg-slate-900 border border-slate-700 text-xs rounded-lg px-3 py-2"
          >
            {DISTRICTS.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
          <span className="text-[10px] font-mono bg-amber-500/10 text-amber-300 border border-amber-500/30 px-2 py-1 rounded-full">
            ROLE: CDO
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3">
          <p className="text-2xl font-mono font-bold">{filteredIncidents.length}</p>
          <p className="text-[10px] text-slate-400 uppercase">District Incidents</p>
        </div>
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3">
          <p className="text-2xl font-mono font-bold text-emerald-400">
            {localAssets.filter((a) => a.status === 'available').length}
          </p>
          <p className="text-[10px] text-slate-400 uppercase">Local Assets Free</p>
        </div>
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3">
          <p className="text-2xl font-mono font-bold text-red-400">
            {localRoads.filter((r) => r.status === 'blocked').length}
          </p>
          <p className="text-[10px] text-slate-400 uppercase">Blocked Corridors</p>
        </div>
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3">
          <p className="text-2xl font-mono font-bold">
            {localPeople.filter((p) => p.availability === 'available').length}
          </p>
          <p className="text-[10px] text-slate-400 uppercase">Personnel Available</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-4 space-y-2">
          <h2 className="text-sm font-bold flex items-center gap-2">
            <Siren className="w-4 h-4 text-red-400" /> Incidents
          </h2>
          {filteredIncidents.length === 0 && (
            <p className="text-xs text-slate-500">No incidents match this district filter.</p>
          )}
          {filteredIncidents.map((inc) => (
            <div
              key={inc.id}
              className="p-3 rounded-xl border border-slate-800 bg-slate-950/50 space-y-2"
            >
              <div className="flex justify-between text-[10px] font-mono">
                <span className="text-slate-500">{inc.id}</span>
                <span className="text-amber-400">{inc.status}</span>
              </div>
              <p className="text-xs font-bold">{inc.type}</p>
              <p className="text-[11px] text-slate-400">{inc.locationName}</p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedIncident(inc);
                    flyToLocation(inc.coordinates, 12);
                    navigate('/live-map');
                  }}
                  className="text-[10px] font-semibold px-2.5 py-1.5 rounded-lg bg-slate-800 border border-slate-700"
                >
                  Map
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedIncident(inc);
                    navigate('/ai-assistant');
                  }}
                  className="text-[10px] font-semibold px-2.5 py-1.5 rounded-lg bg-purple-900/40 border border-purple-500/30 text-purple-200"
                >
                  Ask AI
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="space-y-4">
          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-4 space-y-2">
            <h2 className="text-sm font-bold">Assignable Assets</h2>
            {localAssets
              .filter((a) => a.status === 'available')
              .slice(0, 8)
              .map((asset) => (
                <div
                  key={asset.id}
                  className="flex items-center justify-between gap-2 text-xs p-2 rounded-lg bg-slate-950/50 border border-slate-800"
                >
                  <div className="min-w-0">
                    <p className="font-semibold truncate">{asset.name}</p>
                    <p className="text-[10px] text-slate-500 font-mono">
                      {asset.id} · {asset.class}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={!filteredIncidents[0]}
                    onClick={() => {
                      const inc = filteredIncidents[0];
                      if (!inc) return;
                      dispatchAsset(asset.id, inc.id);
                      setSelectedIncident(inc);
                    }}
                    className="shrink-0 text-[10px] font-bold px-2 py-1 rounded-md bg-blue-600 disabled:opacity-40"
                  >
                    Assign
                  </button>
                </div>
              ))}
          </div>

          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-4 space-y-2">
            <h2 className="text-sm font-bold flex items-center gap-2">
              <Users className="w-4 h-4" /> Personnel Skills
            </h2>
            {localPeople.slice(0, 6).map((p) => (
              <div
                key={p.id}
                className="text-xs p-2 rounded-lg bg-slate-950/50 border border-slate-800"
              >
                <div className="flex justify-between">
                  <span className="font-semibold">{p.name}</span>
                  <span className="text-[10px] text-slate-500">{p.availability}</span>
                </div>
                <p className="text-[10px] text-slate-400 mt-0.5">
                  {(p.skills || []).join(', ')}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="text-[10px] text-slate-500">
        Active missions in scope:{' '}
        {missions.filter((m) =>
          filteredIncidents.some((i) => i.id === m.incidentId)
        ).length || missions.length}
      </div>
    </div>
  );
}
