// src/pages/Dashboard.jsx
import React from 'react';
import MapView from '../components/map/MapContainer';
import { Navigation, Clock } from 'lucide-react';

const statCards = [
  { title: 'ACTIVE EMERGENCIES', count: '14', change: '+3 today', color: 'text-red-400' },
  { title: 'AVAILABLE AMBULANCES', count: '3', change: '-2 from 6h', color: 'text-blue-400' },
  { title: 'ACTIVE RESCUE TEAMS', count: '6', change: '+1 deployed', color: 'text-emerald-400' },
  { title: 'BLOCKED ROADS', count: '8', change: '+2 today', color: 'text-amber-400' },
  { title: 'VILLAGES ISOLATED', count: '4', change: '+1 critical', color: 'text-rose-400' },
  { title: 'AVG RESPONSE TIME', count: '41 min', change: '-6m vs yesterday', color: 'text-purple-400' },
];

export default function Dashboard() {
  return (
    <div className="p-4 flex flex-col gap-4 h-full overflow-hidden">
      
      {/* STAT CARDS BAR */}
      <div className="grid grid-cols-6 gap-3 shrink-0">
        {statCards.map((card, idx) => (
          <div key={idx} className="bg-slate-900/60 border border-slate-800/80 rounded-xl p-3 flex flex-col justify-between">
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">{card.title}</span>
            <div className="flex items-baseline justify-between mt-2">
              <span className="text-2xl font-bold font-mono text-slate-100">{card.count}</span>
              <span className={`text-[10px] font-semibold ${card.color}`}>{card.change}</span>
            </div>
          </div>
        ))}
      </div>

      {/* BOTTOM MAP & INCIDENT FEED */}
      <div className="flex-1 flex gap-4 overflow-hidden">
        <div className="flex-1 h-full rounded-xl overflow-hidden border border-slate-800 shadow-2xl relative">
          <MapView />
        </div>

        {/* Active Incidents Panel */}
        <div className="w-80 bg-slate-900/60 border border-slate-800 rounded-2xl p-4 flex flex-col gap-3 shrink-0 overflow-y-auto">
          <div className="flex items-center justify-between pb-2 border-b border-slate-800">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">Active Incidents</h3>
            <span className="text-[10px] text-emerald-400 font-mono flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /> LIVE
            </span>
          </div>

          <div className="space-y-3">
            <div className="bg-slate-800/40 border border-slate-700/50 rounded-xl p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono text-slate-400">INC-2041</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-red-500/20 text-red-400 border border-red-500/30">
                  Critical
                </span>
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-100">Landslide</h4>
                <p className="text-[11px] text-slate-400">Sindhupalchok</p>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-slate-800/60 text-[10px]">
                <span className="text-blue-400 font-medium flex items-center gap-1">
                  <Navigation className="w-3 h-3" /> En Route
                </span>
                <span className="text-slate-400 flex items-center gap-1">
                  <Clock className="w-3 h-3" /> 18 min
                </span>
              </div>
            </div>

            <div className="bg-slate-800/40 border border-slate-700/50 rounded-xl p-3 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono text-slate-400">INC-2045</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30">
                  High
                </span>
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-100">Flash Flood</h4>
                <p className="text-[11px] text-slate-400">Rasuwa</p>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-slate-800/60 text-[10px]">
                <span className="text-amber-400 font-medium flex items-center gap-1">
                  <Navigation className="w-3 h-3" /> Dispatched
                </span>
                <span className="text-slate-400 flex items-center gap-1">
                  <Clock className="w-3 h-3" /> 24 min
                </span>
              </div>
            </div>
          </div>

        </div>
      </div>

    </div>
  );
}