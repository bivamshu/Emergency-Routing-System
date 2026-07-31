// src/components/common/Header.jsx
import React from 'react';
import { Search, Plus, Send } from 'lucide-react';

export default function Header() {
  return (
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
        
        <div className="h-4 w-[1px] bg-slate-800 my-auto mx-1" />

        <button className="bg-red-600/20 hover:bg-red-600/30 text-red-400 border border-red-500/30 px-3 py-1.5 rounded-lg font-medium flex items-center gap-1.5 transition-colors">
          <Plus className="w-3.5 h-3.5" /> Incident
        </button>
        <button className="bg-blue-600 hover:bg-blue-500 text-white px-3 py-1.5 rounded-lg font-medium flex items-center gap-1.5 transition-colors shadow-lg shadow-blue-600/20">
          <Send className="w-3.5 h-3.5" /> Dispatch
        </button>
      </div>
    </header>
  );
}