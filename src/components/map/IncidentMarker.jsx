// src/pages/Incidents.jsx
import React from 'react';
import { MOCK_INCIDENTS } from '../data/mockIncidents';

export default function Incidents() {
  const getSeverityBadge = (severity) => {
    switch (severity) {
      case 'Critical':
        return 'bg-red-500/20 text-red-400 border-red-500/40';
      case 'High':
        return 'bg-amber-500/20 text-amber-400 border-amber-500/40';
      case 'Medium':
        return 'bg-amber-500/10 text-amber-300 border-amber-500/30';
      default:
        return 'bg-slate-800 text-slate-300 border-slate-700';
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'En Route':
        return 'bg-blue-600/20 text-blue-400 border-blue-500/40';
      case 'Dispatched':
        return 'bg-amber-500/20 text-amber-400 border-amber-500/40';
      case 'Pending':
        return 'bg-slate-700/40 text-slate-400 border-slate-600/40';
      default:
        return 'bg-slate-800 text-slate-300 border-slate-700';
    }
  };

  return (
    <div className="p-6 h-full flex flex-col gap-5 overflow-y-auto bg-slate-950">
      {/* Section Title */}
      <div className="flex items-center justify-between shrink-0">
        <h1 className="text-xl font-bold text-slate-100 tracking-tight">Incidents</h1>
      </div>

      {/* Grid Layout (2 Columns) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-8">
        {MOCK_INCIDENTS.map((inc) => (
          <div
            key={inc.id}
            className="bg-slate-900/50 border border-slate-800/90 rounded-2xl p-5 flex flex-col justify-between gap-5 hover:border-slate-700/80 transition-all shadow-lg"
          >
            {/* Card Header & Content */}
            <div className="flex flex-col gap-4">
              
              {/* Top Row: Badges & ETA */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-slate-500 font-semibold">{inc.id}</span>
                  <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${getSeverityBadge(inc.severity)}`}>
                    {inc.severity}
                  </span>
                  <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${getStatusBadge(inc.status)}`}>
                    {inc.status}
                  </span>
                </div>

                <div className="text-right">
                  <span className="text-[10px] text-slate-500 uppercase font-mono font-bold block">ETA</span>
                  <span className="text-xl font-bold font-mono text-red-500 tracking-tight">{inc.eta}</span>
                </div>
              </div>

              {/* Title & Location */}
              <div>
                <h2 className="text-lg font-bold text-slate-100">{inc.title}</h2>
                <p className="text-xs text-slate-400 mt-0.5">{inc.location}</p>
              </div>

              {/* People Affected & Vehicle Info */}
              <div className="flex items-center justify-between pt-1">
                <div>
                  <span className="text-[10px] text-slate-500 font-medium block">People affected</span>
                  <span className="text-xs font-bold font-mono text-slate-200">{inc.peopleAffected}</span>
                </div>

                <div className="text-right">
                  <span className="text-[10px] text-slate-500 font-medium block">Assigned vehicle</span>
                  <span className="text-xs font-bold font-mono text-slate-200">{inc.assignedVehicle}</span>
                </div>
              </div>

            </div>

            {/* Bottom Actions */}
            <div className="grid grid-cols-3 gap-2 pt-2">
              <button className="bg-blue-600/80 hover:bg-blue-600 text-white text-xs font-semibold py-2 rounded-xl border border-blue-500/30 transition-colors">
                Dispatch
              </button>
              <button className="bg-slate-800/80 hover:bg-slate-800 text-slate-200 text-xs font-semibold py-2 rounded-xl border border-slate-700/60 transition-colors">
                Details
              </button>
              <button className="bg-purple-900/30 hover:bg-purple-900/50 text-purple-300 text-xs font-semibold py-2 rounded-xl border border-purple-500/30 transition-colors">
                AI Rec.
              </button>
            </div>

          </div>
        ))}
      </div>
    </div>
  );
}