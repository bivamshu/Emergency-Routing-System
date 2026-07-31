// src/pages/cop/HealthBoard.jsx
import React, { useEffect } from 'react';
import { Activity, Bed, Droplet, Wind } from 'lucide-react';
import { useEmergency } from '../../hooks/useEmergency';

export default function HealthBoard() {
  const { hospitals, assets, shelters, setActiveRole } = useEmergency();

  useEffect(() => {
    setActiveRole('HEOC');
  }, [setActiveRole]);

  const ambulances = assets.filter((a) => a.class === 'ambulance');

  return (
    <div className="p-6 h-full overflow-y-auto bg-slate-950 text-slate-100 space-y-5">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <Activity className="w-5 h-5 text-emerald-400" /> Health Capacity Board
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            HEOC-style view — beds, oxygen, blood, ambulance readiness (mock)
          </p>
        </div>
        <span className="text-[10px] font-mono bg-emerald-500/10 text-emerald-300 border border-emerald-500/30 px-2 py-1 rounded-full">
          ROLE: HEOC
        </span>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3">
          <Bed className="w-4 h-4 text-slate-500 mb-1" />
          <p className="text-2xl font-mono font-bold">
            {hospitals.reduce((s, h) => s + (h.availBeds || 0), 0)}
          </p>
          <p className="text-[10px] text-slate-400 uppercase">Available Beds</p>
        </div>
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3">
          <Wind className="w-4 h-4 text-slate-500 mb-1" />
          <p className="text-2xl font-mono font-bold">
            {hospitals.filter((h) => h.oxygen === 'Full' || h.oxygen === 'Medium').length}
          </p>
          <p className="text-[10px] text-slate-400 uppercase">Hospitals w/ Oxygen</p>
        </div>
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3">
          <Droplet className="w-4 h-4 text-slate-500 mb-1" />
          <p className="text-2xl font-mono font-bold">
            {ambulances.filter((a) => a.status === 'available').length}
          </p>
          <p className="text-[10px] text-slate-400 uppercase">Ambulances Free</p>
        </div>
        <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-3">
          <p className="text-2xl font-mono font-bold">
            {shelters.reduce((s, sh) => s + Math.max(0, sh.capacity - sh.occupied), 0)}
          </p>
          <p className="text-[10px] text-slate-400 uppercase">Shelter Capacity Free</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {hospitals.map((h) => (
          <div
            key={h.id}
            className="bg-slate-900/50 border border-slate-800 rounded-2xl p-4 space-y-3"
          >
            <div>
              <h2 className="text-sm font-bold">{h.name}</h2>
              <p className="text-[10px] text-slate-500 font-mono">{h.id}</p>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800">
                <p className="text-[10px] text-slate-500">Beds free</p>
                <p className="font-mono font-bold">{h.availBeds}</p>
              </div>
              <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800">
                <p className="text-[10px] text-slate-500">Occupancy</p>
                <p className="font-mono font-bold">{h.capacity}%</p>
              </div>
              <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800">
                <p className="text-[10px] text-slate-500">Oxygen</p>
                <p className="font-semibold">{h.oxygen}</p>
              </div>
              <div className="bg-slate-950/60 p-2 rounded-lg border border-slate-800">
                <p className="text-[10px] text-slate-500">Blood</p>
                <p className="font-semibold">{h.blood}</p>
              </div>
            </div>
            <p className="text-[11px] text-slate-400">Doctors on roster: {h.doctors}</p>
          </div>
        ))}
      </div>

      <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-4">
        <h2 className="text-sm font-bold mb-3">Ambulance Fleet (Registry)</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {ambulances.map((a) => (
            <div
              key={a.id}
              className="flex justify-between text-xs p-2.5 rounded-lg bg-slate-950/50 border border-slate-800"
            >
              <div>
                <p className="font-semibold">{a.name}</p>
                <p className="text-[10px] text-slate-500">
                  {(a.capabilities || []).join(', ') || 'no special caps'}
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
