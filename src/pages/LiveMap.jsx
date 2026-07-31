// src/pages/LiveMap.jsx
import React, { useState } from 'react';
import MapView from '../components/map/MapContainer';
import { ShieldAlert, Radio, Activity } from 'lucide-react';
import { MOCK_INCIDENTS } from '../data/mockIncidents';

const LiveMap = () => {
  const [activeFilter, setActiveFilter] = useState('all');
  const [showIncidentOverlay, setShowIncidentOverlay] = useState(true);

  return (
    <div className="relative w-full h-full bg-slate-950 flex flex-col p-4 gap-3">
      
      {/* Top Map Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/80 border border-slate-800 p-3 rounded-2xl backdrop-blur-md z-10 shadow-lg">
        
        {/* Left Status Indicator */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs px-3 py-1.5 rounded-xl font-medium">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            Live Nepal GIS Dispatch Stream
          </div>
          <span className="text-xs text-slate-400 border-l border-slate-800 pl-3 hidden sm:inline">
            Center Coordinate: <span className="font-mono text-slate-200">27.9000° N, 85.3000° E</span>
          </span>
        </div>

        {/* Layer Filters & Toggles */}
        <div className="flex items-center gap-2">
          <div className="flex bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
            <button
              onClick={() => setActiveFilter('all')}
              className={`px-3 py-1 rounded-lg font-medium transition ${
                activeFilter === 'all'
                  ? 'bg-slate-800 text-white shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              All Layers
            </button>
            <button
              onClick={() => setActiveFilter('incidents')}
              className={`px-3 py-1 rounded-lg font-medium transition flex items-center gap-1.5 ${
                activeFilter === 'incidents'
                  ? 'bg-red-500/20 text-red-400 border border-red-500/30 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <ShieldAlert className="w-3.5 h-3.5" /> Incidents
            </button>
            <button
              onClick={() => setActiveFilter('dispatch')}
              className={`px-3 py-1 rounded-lg font-medium transition flex items-center gap-1.5 ${
                activeFilter === 'dispatch'
                  ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Radio className="w-3.5 h-3.5" /> Responders
            </button>
          </div>

          <button
            onClick={() => setShowIncidentOverlay(!showIncidentOverlay)}
            className={`p-2 rounded-xl border transition ${
              showIncidentOverlay
                ? 'bg-cyan-950 border-cyan-500/50 text-cyan-400'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
            }`}
            title="Toggle Emergency Feed Panel"
          >
            <Activity className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Container - Interactive Nepal Leaflet Map */}
      <div className="relative flex-1 w-full h-[650px] min-h-[500px] rounded-2xl overflow-hidden border border-slate-800 shadow-2xl">
        <MapView />

        {/* Floating Incident Panel */}
        {showIncidentOverlay && (
          <div className="absolute top-4 left-4 z-[1000] w-72 bg-slate-900/95 border border-slate-800 rounded-2xl p-3 shadow-2xl backdrop-blur-md space-y-2 max-h-[85%] overflow-y-auto hidden md:block">
            <div className="flex items-center justify-between border-b border-slate-800 pb-2">
              <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                <ShieldAlert className="w-4 h-4 text-red-400" /> Active Dispatches
              </span>
              <span className="bg-red-500/20 text-red-400 text-[10px] px-2 py-0.5 rounded-full font-bold border border-red-500/30">
                {MOCK_INCIDENTS.length} Active
              </span>
            </div>

            <div className="space-y-2 pt-1">
              {MOCK_INCIDENTS.map((inc) => (
                <div
                  key={inc.id}
                  className="bg-slate-950/80 hover:bg-slate-800/60 border border-slate-800/80 hover:border-slate-700 p-2.5 rounded-xl transition cursor-pointer space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-slate-100">{inc.id}</span>
                    <span className="text-[10px] font-semibold text-amber-400 bg-amber-400/10 border border-amber-400/20 px-1.5 py-0.5 rounded">
                      {inc.severity}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-slate-200">{inc.type}</p>
                  <p className="text-[11px] text-slate-400 truncate">{inc.locationName}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

    </div>
  );
};

export default LiveMap;