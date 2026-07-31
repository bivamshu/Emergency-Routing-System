// src/App.jsx
import React, { useState } from 'react';
import MapView from './components/map/MapContainer';
import { 
  LayoutDashboard, Map, AlertTriangle, Truck, 
  Building2, Box, BarChart3, Bot, Settings, ShieldAlert, 
  Search, Plus, Send, Clock, Navigation 
} from 'lucide-react';

const statCards = [
  { title: 'ACTIVE EMERGENCIES', count: '14', change: '+3 today', color: 'text-red-400' },
  { title: 'AVAILABLE AMBULANCES', count: '3', change: '-2 from 6h', color: 'text-blue-400' },
  { title: 'ACTIVE RESCUE TEAMS', count: '6', change: '+1 deployed', color: 'text-emerald-400' },
  { title: 'BLOCKED ROADS', count: '8', change: '+2 today', color: 'text-amber-400' },
  { title: 'VILLAGES ISOLATED', count: '4', change: '+1 critical', color: 'text-rose-400' },
  { title: 'AVG RESPONSE TIME', count: '41 min', change: '-6m vs yesterday', color: 'text-purple-400' },
];

const sidebarItems = [
  { name: 'Dashboard', icon: LayoutDashboard, active: true },
  { name: 'Live Map', icon: Map },
  { name: 'Incidents', icon: AlertTriangle, badge: '5' },
  { name: 'Vehicles', icon: Truck },
  { name: 'Hospitals', icon: Building2 },
  { name: 'Resources', icon: Box },
  { name: 'Analytics', icon: BarChart3 },
  { name: 'AI Assistant', icon: Bot },
  { name: 'Settings', icon: Settings },
];

export default function App() {
  return (
    <div className="flex h-screen w-screen bg-slate-950 text-slate-100 font-sans overflow-hidden select-none">
      
      {/* 1. LEFT SIDEBAR */}
      <aside className="w-64 border-r border-slate-800/80 bg-slate-900/60 flex flex-col justify-between p-4 shrink-0">
        <div>
          <div className="flex items-center gap-3 mb-8 px-2">
            <div className="bg-blue-600 p-2 rounded-xl shadow-lg shadow-blue-500/20">
              <ShieldAlert className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="font-bold text-sm tracking-wide text-slate-100">Route Intelligence</h1>
              <p className="text-[10px] text-blue-400 font-mono tracking-wider">NEPAL • v2.4.1</p>
            </div>
          </div>

          <nav className="space-y-1">
            {sidebarItems.map((item) => (
              <button
                key={item.name}
                className={`flex items-center justify-between w-full px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  item.active 
                    ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30 shadow-sm' 
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                }`}
              >
                <div className="flex items-center gap-3">
                  <item.icon className="w-4 h-4" />
                  <span>{item.name}</span>
                </div>
                {item.badge && (
                  <span className="bg-red-500/20 text-red-400 text-xs px-2 py-0.5 rounded-full font-bold border border-red-500/30">
                    {item.badge}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>

        <div className="border-t border-slate-800/80 pt-4 flex items-center gap-3 px-2">
          <div className="w-9 h-9 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-xs text-blue-400">
            RB
          </div>
          <div className="overflow-hidden">
            <p className="text-xs font-semibold text-slate-200 truncate">Rajendra Bista</p>
            <p className="text-[10px] text-slate-400 truncate">Senior Dispatcher</p>
          </div>
        </div>
      </aside>

      {/* 2. MAIN CONTENT AREA */}
      <div className="flex-1 flex flex-col overflow-hidden">
        
        {/* HEADER */}
        <header className="h-14 border-b border-slate-800/80 flex items-center justify-between px-6 bg-slate-900/40 backdrop-blur-sm shrink-0">
          <div className="relative flex items-center w-80">
            <Search className="w-4 h-4 absolute left-3 text-slate-400" />
            <input 
              type="text" 
              placeholder="Search incidents, villages, vehicle..." 
              className="bg-slate-800/60 pl-9 pr-4 py-1.5 rounded-xl border border-slate-700/60 w-full text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
            />
          </div>

          <div className="flex items-center gap-3 text-xs">
            <span className="bg-amber-500/10 text-amber-400 px-3 py-1 rounded-full border border-amber-500/20 font-medium">
              🌧️ Heavy Rain <span className="text-slate-400 text-[10px] ml-1">32mm/hr</span>
            </span>
            <span className="bg-red-500/10 text-red-400 px-3 py-1 rounded-full border border-red-500/20 font-medium">
              🚨 DISASTER LEVEL: HIGH
            </span>
            
            <button className="bg-red-600/20 hover:bg-red-600/30 text-red-400 border border-red-500/30 px-3 py-1.5 rounded-lg font-medium flex items-center gap-1.5 transition-colors">
              <Plus className="w-3.5 h-3.5" /> Incident
            </button>
            <button className="bg-blue-600 hover:bg-blue-500 text-white px-3 py-1.5 rounded-lg font-medium flex items-center gap-1.5 transition-colors shadow-lg shadow-blue-600/20">
              <Send className="w-3.5 h-3.5" /> Dispatch
            </button>
          </div>
        </header>

        {/* DASHBOARD BODY */}
        <main className="flex-1 p-4 flex flex-col gap-4 overflow-hidden">
          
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

        </main>
      </div>

    </div>
  );
}