// src/pages/Vehicles.jsx
import React, { useState } from 'react';
import { MOCK_VEHICLES } from '../data/mockVehicles';

export default function Vehicles() {
  const [selectedTab, setSelectedTab] = useState('All');

  const tabs = ['All', 'Ambulance', 'Helicopter', 'Motorcycle', 'Rescue'];

  // Filter Vehicles based on tab
  const filteredVehicles = MOCK_VEHICLES.filter((vehicle) => {
    if (selectedTab === 'All') return true;
    return vehicle.type.toLowerCase() === selectedTab.toLowerCase();
  });

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Available':
        return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
      case 'En Route':
        return 'bg-blue-600/20 text-blue-400 border-blue-500/30';
      case 'Dispatched':
        return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
      default:
        return 'bg-slate-800 text-slate-300 border-slate-700';
    }
  };

  const getHealthBadge = (health) => {
    switch (health) {
      case 'Excellent':
        return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
      case 'Good':
        return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
      case 'Fair':
        return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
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
    <div className="p-6 h-full flex flex-col gap-4 overflow-y-auto bg-slate-950 font-sans">
      
      {/* Top Header & Filter Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 shrink-0">
        <h1 className="text-xl font-bold text-slate-100 tracking-tight">
          Vehicle Management
        </h1>

        {/* Tab Filter Buttons */}
        <div className="flex items-center gap-1.5 bg-slate-900/80 p-1 rounded-xl border border-slate-800 text-xs">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setSelectedTab(tab)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                selectedTab === tab
                  ? 'bg-slate-800 text-white shadow-sm border border-slate-700'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Main Table Container */}
      <div className="bg-slate-900/40 border border-slate-800/90 rounded-2xl overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800/80 bg-slate-900/60 text-[10px] uppercase font-mono tracking-wider text-slate-400">
                <th className="py-3.5 px-5">Vehicle</th>
                <th className="py-3.5 px-5">Type</th>
                <th className="py-3.5 px-5">GPS Location</th>
                <th className="py-3.5 px-5 w-36">Fuel</th>
                <th className="py-3.5 px-5">Staff</th>
                <th className="py-3.5 px-5">Capacity</th>
                <th className="py-3.5 px-5">Status</th>
                <th className="py-3.5 px-5">ETA</th>
                <th className="py-3.5 px-5">Health</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50 text-xs font-medium">
              {filteredVehicles.map((v) => (
                <tr key={v.id} className="hover:bg-slate-800/30 transition-colors">
                  
                  {/* Vehicle Code */}
                  <td className="py-4 px-5 font-mono font-bold text-slate-100">
                    {v.id}
                  </td>

                  {/* Type */}
                  <td className="py-4 px-5 text-slate-300">
                    {v.type}
                  </td>

                  {/* GPS Coordinates */}
                  <td className="py-4 px-5 font-mono text-[11px] text-slate-400">
                    {v.gpsLocation}
                  </td>

                  {/* Fuel Meter */}
                  <td className="py-4 px-5">
                    <div className="flex items-center gap-2">
                      <div className="w-16 bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800">
                        <div
                          className={`h-full rounded-full transition-all ${getFuelBarColor(v.fuel)}`}
                          style={{ width: `${v.fuel}%` }}
                        />
                      </div>
                      <span className="font-mono text-[11px] text-slate-300 font-semibold">{v.fuel}%</span>
                    </div>
                  </td>

                  {/* Staff */}
                  <td className="py-4 px-5 font-mono font-bold text-slate-200">
                    {v.staff}
                  </td>

                  {/* Capacity */}
                  <td className="py-4 px-5 font-mono font-bold text-slate-200">
                    {v.capacity}
                  </td>

                  {/* Status Badge */}
                  <td className="py-4 px-5">
                    <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border inline-block ${getStatusBadge(v.status)}`}>
                      {v.status}
                    </span>
                  </td>

                  {/* ETA */}
                  <td className="py-4 px-5 font-mono font-bold text-slate-300">
                    {v.eta === '--' ? (
                      <span className="text-slate-500">—</span>
                    ) : (
                      <span className="text-slate-100">{v.eta}</span>
                    )}
                  </td>

                  {/* Health Badge */}
                  <td className="py-4 px-5">
                    <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border inline-block ${getHealthBadge(v.health)}`}>
                      {v.health}
                    </span>
                  </td>

                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}