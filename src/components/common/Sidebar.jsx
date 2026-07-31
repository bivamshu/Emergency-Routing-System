// src/components/common/Sidebar.jsx
import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Map, 
  AlertTriangle, 
  Truck, 
  Building2, 
  Box, 
  BarChart3, 
  Bot, 
  Settings, 
  ShieldAlert 
} from 'lucide-react';

const navItems = [
  { name: 'Dashboard', path: '/', icon: LayoutDashboard },
  { name: 'Live Map', path: '/live-map', icon: Map },
  { name: 'Incidents', path: '/incidents', icon: AlertTriangle, badge: '5' },
  { name: 'Vehicles', path: '/vehicles', icon: Truck },
  { name: 'Hospitals', path: '/hospitals', icon: Building2 },
  { name: 'Resources', path: '/resources', icon: Box },
  { name: 'Analytics', path: '/analytics', icon: BarChart3 },
  { name: 'AI Assistant', path: '/ai-assistant', icon: Bot },
  { name: 'Settings', path: '/settings', icon: Settings },
];

export default function Sidebar() {
  return (
    <aside className="w-64 border-r border-slate-800 bg-slate-900/60 flex flex-col justify-between p-4 shrink-0 h-full">
      <div>
        {/* Brand Header */}
        <div className="flex items-center gap-3 mb-8 px-2">
          <div className="bg-blue-600 p-2 rounded-xl shadow-lg shadow-blue-500/20">
            <ShieldAlert className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-sm tracking-wide text-slate-100">Route Intelligence</h1>
            <p className="text-[10px] text-blue-400 font-mono tracking-wider">NEPAL • v2.4.1</p>
          </div>
        </div>

        {/* Navigation List */}
        <nav className="space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center justify-between w-full px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive 
                    ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30 shadow-sm' 
                    : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
                }`
              }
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
            </NavLink>
          ))}
        </nav>
      </div>

      {/* User Info Footer */}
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
  );
}