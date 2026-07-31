// src/pages/Incidents.jsx
import React, { useState } from 'react';
import { MOCK_INCIDENTS } from '../data/mockIncidents';
import { ShieldAlert, MapPin, Building2, Radio, Navigation } from 'lucide-react';

export default function Incidents() {
  const [incidents, setIncidents] = useState(MOCK_INCIDENTS);
  const [selectedIncident, setSelectedIncident] = useState(null);

  const getSeverityBadge = (severity) => {
    switch (severity?.toLowerCase()) {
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

  const getStatusBadge = (status) => {
    switch (status?.toLowerCase()) {
      case 'en route':
        return 'bg-blue-600/20 text-blue-400 border-blue-500/40';
      case 'dispatched':
        return 'bg-amber-500/20 text-amber-400 border-amber-500/40';
      case 'pending':
        return 'bg-slate-700/40 text-slate-400 border-slate-600/40';
      default:
        return 'bg-slate-800 text-slate-300 border-slate-700';
    }
  };

  return (
    <div className="p-6 h-full flex flex-col gap-5 overflow-y-auto bg-slate-950">
      {/* Header */}
      <div className="flex items-center justify-between shrink-0">
        <div>
          <h1 className="text-xl font-bold text-slate-100 tracking-tight flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-red-500" /> Active Incidents
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Real-time hazard telemetry & bypass navigation routing
          </p>
        </div>
      </div>

      {/* Grid Layout (2 Columns) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-8">
        {incidents.map((inc) => (
          <div
            key={inc.id}
            className="bg-slate-900/50 border border-slate-800/90 rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-slate-700/80 transition-all shadow-lg"
          >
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
                <span className="text-xl font-bold font-mono text-red-500 tracking-tight">
                  {inc.etaMinutes ? `${inc.etaMinutes} min` : '--'}
                </span>
              </div>
            </div>

            {/* Title & Location */}
            <div>
              <h2 className="text-lg font-bold text-slate-100">{inc.type}</h2>
              <p className="text-xs text-slate-400 flex items-center gap-1 mt-1">
                <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                {inc.locationName}
              </p>
            </div>

            {/* Description / Summary */}
            <p className="text-xs text-slate-300 leading-relaxed bg-slate-950/60 p-3 rounded-xl border border-slate-800/80 line-clamp-2">
              {inc.description}
            </p>

            {/* Detour Track Badge */}
            {inc.detourRoute && (
              <div className="flex items-center gap-2 bg-blue-950/20 border border-blue-500/20 p-2.5 rounded-xl text-xs text-blue-300">
                <Navigation className="w-4 h-4 text-blue-400 shrink-0" />
                <span className="truncate">
                  <strong className="font-semibold">Bypass Track:</strong> {inc.detourRoute.routeName}
                </span>
              </div>
            )}

            {/* Nearby Emergency Services Summary */}
            <div className="grid grid-cols-2 gap-2 text-xs pt-1 border-t border-slate-800/60">
              <div className="flex items-center gap-2 text-slate-400">
                <Building2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span className="truncate">
                  {inc.nearbyHospitals?.length || 0} Medical Center(s)
                </span>
              </div>

              <div className="flex items-center gap-2 text-slate-400 justify-end">
                <Radio className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                <span className="truncate">
                  {inc.nearbyPoliceStations?.length || 0} Police Post(s)
                </span>
              </div>
            </div>

            {/* Bottom Actions */}
            <div className="grid grid-cols-3 gap-2 pt-2">
              <button 
                onClick={() => alert(`Dispatching reinforcement to ${inc.id}`)}
                className="bg-blue-600/80 hover:bg-blue-600 text-white text-xs font-semibold py-2 rounded-xl border border-blue-500/30 transition-colors"
              >
                Dispatch
              </button>
              <button 
                onClick={() => setSelectedIncident(inc)}
                className="bg-slate-800/80 hover:bg-slate-800 text-slate-200 text-xs font-semibold py-2 rounded-xl border border-slate-700/60 transition-colors"
              >
                Details
              </button>
              <button 
                onClick={() => alert(`Generating AI Route Optimization for ${inc.locationName}...`)}
                className="bg-purple-900/30 hover:bg-purple-900/50 text-purple-300 text-xs font-semibold py-2 rounded-xl border border-purple-500/30 transition-colors"
              >
                AI Rec.
              </button>
            </div>

          </div>
        ))}
      </div>

      {/* Details Modal */}
      {selectedIncident && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-lg p-6 space-y-4 max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <span className="text-xs font-mono text-blue-400 font-bold">{selectedIncident.id}</span>
                <h3 className="text-lg font-bold text-slate-100">{selectedIncident.type}</h3>
              </div>
              <button 
                onClick={() => setSelectedIncident(null)}
                className="text-slate-400 hover:text-slate-200 text-sm font-bold bg-slate-800 px-2.5 py-1 rounded-lg"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <span className="text-slate-500 font-semibold uppercase text-[10px]">Location</span>
                <p className="text-slate-200 font-medium">{selectedIncident.locationName}</p>
              </div>

              <div>
                <span className="text-slate-500 font-semibold uppercase text-[10px]">Coordinates</span>
                <p className="text-slate-200 font-mono">
                  {selectedIncident.coordinates?.join(', ')}
                </p>
              </div>

              <div>
                <span className="text-slate-500 font-semibold uppercase text-[10px]">Full Incident Report</span>
                <p className="text-slate-300 bg-slate-950 p-3 rounded-xl border border-slate-800 leading-relaxed mt-1">
                  {selectedIncident.description}
                </p>
              </div>

              {selectedIncident.nearbyHospitals && (
                <div>
                  <span className="text-slate-500 font-semibold uppercase text-[10px]">Nearby Hospitals</span>
                  <div className="space-y-1.5 mt-1">
                    {selectedIncident.nearbyHospitals.map((hosp) => (
                      <div key={hosp.id} className="bg-slate-950 p-2.5 rounded-xl border border-slate-800 flex justify-between items-center">
                        <span className="text-slate-200 font-medium">{hosp.name}</span>
                        <span className="text-emerald-400 font-mono text-[11px]">{hosp.distanceKm} km</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selectedIncident.nearbyPoliceStations && (
                <div>
                  <span className="text-slate-500 font-semibold uppercase text-[10px]">Nearby Police Posts</span>
                  <div className="space-y-1.5 mt-1">
                    {selectedIncident.nearbyPoliceStations.map((pol) => (
                      <div key={pol.id} className="bg-slate-950 p-2.5 rounded-xl border border-slate-800 flex justify-between items-center">
                        <div>
                          <p className="text-slate-200 font-medium">{pol.name}</p>
                          <p className="text-slate-500 text-[10px] font-mono">{pol.contact}</p>
                        </div>
                        <span className="text-blue-400 font-mono text-[11px]">{pol.distanceKm} km</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-slate-800">
              <button 
                onClick={() => setSelectedIncident(null)}
                className="w-full bg-slate-800 hover:bg-slate-700 text-slate-200 py-2 rounded-xl font-medium transition"
              >
                Close Details
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}