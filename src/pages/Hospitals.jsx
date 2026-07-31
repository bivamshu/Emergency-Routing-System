// src/pages/Hospitals.jsx
import React from 'react';
import { UserCheck, Bed, Activity, Pill, Droplet, MapPin } from 'lucide-react';
import { useEmergency } from '../hooks/useEmergency';

export default function Hospitals() {
  const { hospitals } = useEmergency();
  const getCapacityColor = (capacity) => {
    if (capacity >= 85) return { text: 'text-red-500', bar: 'bg-red-500' };
    if (capacity >= 60) return { text: 'text-amber-500', bar: 'bg-amber-500' };
    return { text: 'text-emerald-500', bar: 'bg-emerald-500' };
  };

  return (
    <div className="p-6 h-full flex flex-col gap-5 overflow-y-auto bg-slate-950 font-sans">
      
      {/* Header */}
      <div className="flex items-center justify-between shrink-0">
        <h1 className="text-xl font-bold text-slate-100 tracking-tight">
          Hospitals & Health Posts
        </h1>
      </div>

      {/* Grid Layout (3 Columns) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pb-8">
        {hospitals.map((hosp) => {
          const color = getCapacityColor(hosp.capacity);

          return (
            <div
              key={hosp.id}
              className="bg-slate-900/50 border border-slate-800/90 rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-slate-700/80 transition-all shadow-lg"
            >
              {/* Header Info & Capacity Meter */}
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-bold text-slate-100">{hosp.name}</h2>
                    <p className="text-[11px] text-slate-500 font-mono mt-0.5">
                      {hosp.distanceText || '\u00A0'}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-[10px] text-slate-500 font-mono uppercase block">Capacity</span>
                    <span className={`text-base font-extrabold font-mono ${color.text}`}>
                      {hosp.capacity}%
                    </span>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden border border-slate-800/80">
                  <div
                    className={`h-full rounded-full transition-all ${color.bar}`}
                    style={{ width: `${hosp.capacity}%` }}
                  />
                </div>
              </div>

              {/* Resource Metrics Grid */}
              <div className="grid grid-cols-2 gap-y-3.5 gap-x-2 pt-2 border-t border-slate-800/60 text-xs">
                
                {/* Doctors */}
                <div className="space-y-0.5">
                  <span className="text-[10px] text-slate-500 font-medium flex items-center gap-1">
                    <UserCheck className="w-3 h-3 text-slate-400" /> Doctors
                  </span>
                  <p className="font-mono font-bold text-slate-200 pl-4">{hosp.doctors}</p>
                </div>

                {/* Available Beds */}
                <div className="space-y-0.5">
                  <span className="text-[10px] text-slate-500 font-medium flex items-center gap-1">
                    <Bed className="w-3 h-3 text-slate-400" /> Avail. Beds
                  </span>
                  <p className="font-mono font-bold text-slate-200 pl-4">{hosp.availBeds}</p>
                </div>

                {/* Oxygen */}
                <div className="space-y-0.5">
                  <span className="text-[10px] text-slate-500 font-medium flex items-center gap-1">
                    <Activity className="w-3 h-3 text-slate-400" /> Oxygen
                  </span>
                  <p className="font-mono font-bold text-slate-200 pl-4">{hosp.oxygen}</p>
                </div>

                {/* Medicine */}
                <div className="space-y-0.5">
                  <span className="text-[10px] text-slate-500 font-medium flex items-center gap-1">
                    <Pill className="w-3 h-3 text-slate-400" /> Medicine
                  </span>
                  <p className="font-mono font-bold text-slate-200 pl-4">{hosp.medicine}</p>
                </div>

                {/* Blood */}
                <div className="space-y-0.5">
                  <span className="text-[10px] text-slate-500 font-medium flex items-center gap-1">
                    <Droplet className="w-3 h-3 text-red-400" /> Blood
                  </span>
                  <p className="font-mono font-bold text-slate-200 pl-4">{hosp.blood}</p>
                </div>

                {/* Distance */}
                <div className="space-y-0.5">
                  <span className="text-[10px] text-slate-500 font-medium flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-slate-400" /> Distance
                  </span>
                  <p className="font-mono font-bold text-slate-200 pl-4">
                    {hosp.distanceKm || '—'}
                  </p>
                </div>

              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
}