// src/components/common/Sidebar.jsx
import React, { useEffect } from 'react';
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
  ShieldAlert,
  Shield,
  MapPinned,
  Activity,
  Megaphone,
  Database,
  Cpu,
  ScrollText,
  RadioTower,
  Package,
  Landmark,
  GitBranch,
  Building,
  Search,
  LineChart,
  FlaskConical,
  Handshake,
} from 'lucide-react';
import { useEmergency } from '../../hooks/useEmergency';
import { useAuth } from '../../context/AuthContext';

const navSections = [
  {
    title: 'Operations',
    items: [
      { name: 'Dashboard', path: '/', icon: LayoutDashboard },
      { name: 'Live Map', path: '/live-map', icon: Map },
      { name: 'Incidents', path: '/incidents', icon: AlertTriangle, showBadge: true },
      { name: 'Vehicles', path: '/vehicles', icon: Truck },
      { name: 'Hospitals', path: '/hospitals', icon: Building2 },
      { name: 'Resources', path: '/resources', icon: Box },
      { name: 'Analytics', path: '/analytics', icon: BarChart3 },
    ],
  },
  {
    title: 'COP Roles',
    items: [
      { name: 'NEOC National', path: '/neoc', icon: Shield, perm: 'view_national' },
      { name: 'District / CDO', path: '/district', icon: MapPinned, perm: 'view_district' },
      { name: 'Provincial Queue', path: '/provincial', icon: Landmark, perm: 'view_district' },
      { name: 'Health Board', path: '/health-board', icon: Activity, perm: 'view_health' },
      { name: 'Logistics', path: '/logistics', icon: Package, perm: 'view_logistics' },
      { name: 'Field Report', path: '/volunteer-report', icon: Megaphone, perm: 'field_report' },
      { name: 'Ingest Feeds', path: '/ingest', icon: RadioTower, perm: 'manage_ingest' },
      { name: 'EOC Timeline', path: '/timeline', icon: GitBranch },
      { name: 'Resource Registry', path: '/registry', icon: Database },
      { name: 'Capability Search', path: '/capability-search', icon: Search },
      { name: 'Agency Portal', path: '/agency-portal', icon: Building, perm: 'manage_registry' },
      { name: 'Optimization', path: '/optimization', icon: Cpu },
      { name: 'After-Action', path: '/after-action', icon: LineChart, perm: 'view_after_action' },
      { name: 'Gemma Eval', path: '/eval', icon: FlaskConical, perm: 'run_eval' },
      { name: 'Partner Drill', path: '/partner-drill', icon: Handshake, perm: 'run_drill' },
      { name: 'Audit Log', path: '/audit', icon: ScrollText, perm: 'view_audit' },
    ],
  },
  {
    title: 'Decision Support',
    items: [
      { name: 'AI Assistant', path: '/ai-assistant', icon: Bot, perm: 'ask_gemma' },
      { name: 'Settings', path: '/settings', icon: Settings },
    ],
  },
];

export default function Sidebar() {
  const { allIncidents, activeRole, setActiveRole } = useEmergency();
  const { user, can, filterIncidents } = useAuth();

  useEffect(() => {
    if (user?.role) setActiveRole(user.role);
  }, [user, setActiveRole]);

  const scoped = filterIncidents(allIncidents);
  const activeCount = scoped.filter((i) =>
    ['Active', 'Dispatched', 'En Route'].includes(i.status)
  ).length;

  const initials = (user?.name || 'U')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <aside className="w-64 border-r border-slate-800 bg-slate-900/60 flex flex-col justify-between p-4 shrink-0 h-full overflow-y-auto">
      <div>
        <div className="flex items-center gap-3 mb-6 px-2">
          <div className="bg-blue-600 p-2 rounded-xl shadow-lg shadow-blue-500/20">
            <ShieldAlert className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-sm tracking-wide text-slate-100">Margadarshan</h1>
            <p className="text-[10px] text-blue-400 font-mono tracking-wider">
              COP · NEPAL · v0.6.0
            </p>
          </div>
        </div>

        <div className="px-2 mb-4 space-y-1">
          <p className="text-[9px] uppercase tracking-wider text-slate-500">Active identity</p>
          <p className="text-[11px] font-mono text-cyan-300 bg-cyan-950/40 border border-cyan-800/40 rounded-lg px-2 py-1">
            {activeRole}
            {user?.district ? ` · ${user.district}` : ' · National'}
          </p>
        </div>

        {navSections.map((section) => (
          <div key={section.title} className="mb-4">
            <p className="px-3 text-[9px] uppercase tracking-wider text-slate-500 mb-1">
              {section.title}
            </p>
            <nav className="space-y-0.5">
              {section.items
                .filter((item) => !item.perm || can(item.perm))
                .map((item) => (
                  <NavLink
                    key={item.name}
                    to={item.path}
                    end={item.path === '/'}
                    className={({ isActive }) =>
                      `flex items-center justify-between w-full px-3 py-2 rounded-xl text-sm font-medium transition-all ${
                        isActive
                          ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30 shadow-sm'
                          : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200 border border-transparent'
                      }`
                    }
                  >
                    <div className="flex items-center gap-3">
                      <item.icon className="w-4 h-4 shrink-0" />
                      <span className="text-xs">{item.name}</span>
                    </div>
                    {item.showBadge && activeCount > 0 && (
                      <span className="bg-red-500/20 text-red-400 text-[10px] px-1.5 py-0.5 rounded-full font-bold border border-red-500/30">
                        {activeCount}
                      </span>
                    )}
                  </NavLink>
                ))}
            </nav>
          </div>
        ))}
      </div>

      <div className="border-t border-slate-800/80 pt-4 flex items-center gap-3 px-2">
        <div className="w-9 h-9 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-xs text-blue-400">
          {initials}
        </div>
        <div className="overflow-hidden">
          <p className="text-xs font-semibold text-slate-200 truncate">{user?.name}</p>
          <p className="text-[10px] text-slate-400 truncate">{user?.title}</p>
        </div>
      </div>
    </aside>
  );
}
