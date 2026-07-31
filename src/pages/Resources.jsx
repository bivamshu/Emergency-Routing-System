// src/pages/Resources.jsx
import React from 'react';
import { Target, Clock, MapPin, Package, Users, Fuel } from 'lucide-react';
import { useEmergency } from '../hooks/useEmergency';

export default function Resources() {
  const { resources } = useEmergency();
  const getPriorityBadge = (priority) => {
    switch (priority?.toLowerCase()) {
      case 'critical':
        return 'bg-red-500/20 text-red-400 border-red-500/40';
      case 'high':
        return 'bg-amber-500/20 text-amber-400 border-amber-500/40';
      case 'medium':
        return 'bg-amber-500/10 text-amber-300 border-amber-500/30';
      default:
        return 'bg-slate-800 text-slate-300 border-slate-700';
    }
  };

  const getFuelBarColor = (fuel) => {
    if (fuel > 70) return 'bg-emerald-500';
    if (fuel > 40) return 'bg-amber-500';
    return 'bg-red-500';
  };

  return (
    <div className="p-6 h-full flex flex-col gap-5 overflow-y-auto bg-slate-950 font-sans">
      
      {/* Header */}
      <div className="flex items-center justify-between shrink-0">
        <h1 className="text-xl font-bold text-slate-100 tracking-tight">
          Resource Allocation
        </h1>
      </div>

      {/* Grid Layout (3 Columns) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pb-8">
        {resources.map((res) => (
          <div
            key={res.id}
            className="bg-slate-900/50 border border-slate-800/90 rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-slate-700/80 transition-all shadow-lg"
          >
            {/* Header: ID, Name & Priority */}
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-mono text-slate-500 font-semibold block uppercase">
                  {res.id}
                </span>
                <h2 className="text-sm font-bold text-slate-100">{res.name}</h2>
              </div>
              <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${getPriorityBadge(res.priority)}`}>
                {res.priority}
              </span>
            </div>

            {/* Metrics List */}
            <div className="space-y-2.5 text-xs">
              
              {/* Mission */}
              <div className="flex items-center justify-between">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <Target className="w-3.5 h-3.5 text-red-400 shrink-0" /> Mission
                </span>
                <span className="font-mono font-bold text-slate-200">{res.mission}</span>
              </div>

              {/* ETA */}
              <div className="flex items-center justify-between">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" /> ETA
                </span>
                <span className="font-mono font-bold text-slate-100">{res.eta}</span>
              </div>

              {/* Destination */}
              <div className="flex items-center justify-between">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-blue-400 shrink-0" /> Destination
                </span>
                <span className="font-medium text-slate-200">{res.destination}</span>
              </div>

              {/* Supplies */}
              <div className="flex items-center justify-between">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <Package className="w-3.5 h-3.5 text-slate-400 shrink-0" /> Supplies
                </span>
                <span className="font-mono font-bold text-slate-200">{res.supplies}</span>
              </div>

              {/* Crew */}
              <div className="flex items-center justify-between">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-slate-400 shrink-0" /> Crew
                </span>
                <span className="font-mono font-bold text-slate-200">{res.crew}</span>
              </div>

              {/* Fuel Level */}
              <div className="flex items-center justify-between pt-1">
                <span className="text-slate-400 flex items-center gap-1.5">
                  <Fuel className="w-3.5 h-3.5 text-slate-400 shrink-0" /> Fuel
                </span>
                <div className="flex items-center gap-2">
                  <div className="w-16 bg-slate-950 h-1.5 rounded-full overflow-hidden border border-slate-800">
                    <div
                      className={`h-full rounded-full transition-all ${getFuelBarColor(res.fuel)}`}
                      style={{ width: `${res.fuel}%` }}
                    />
                  </div>
                  <span className="font-mono text-slate-200 font-bold">{res.fuel}%</span>
                </div>
              </div>

            </div>
          </div>
        ))}
      </div>

    </div>
  );
}