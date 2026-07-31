// src/pages/Vehicles.jsx
import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { useEmergency } from '../hooks/useEmergency';
import { useAuth } from '../context/AuthContext';

export default function Vehicles() {
  const { vehicles, addVehicle } = useEmergency();
  const { user } = useAuth();
  const [selectedTab, setSelectedTab] = useState('All');
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    id: '',
    type: 'Ambulance',
    name: '',
    lat: '27.72',
    lng: '85.33',
    fuel: '80',
    staff: '2',
    capacity: '4',
    status: 'Available',
    health: 'Good',
  });

  const tabs = ['All', 'Ambulance', 'Helicopter', 'Motorcycle', 'Rescue'];

  const filteredVehicles = vehicles.filter((vehicle) => {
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

  const submitAdd = (e) => {
    e.preventDefault();
    addVehicle({
      id: form.id.trim() || undefined,
      type: form.type,
      name: form.name || form.type,
      coordinates: [Number(form.lat), Number(form.lng)],
      gpsLocation: `${form.lat}° N, ${form.lng}° E`,
      fuel: Number(form.fuel),
      staff: Number(form.staff),
      capacity: Number(form.capacity),
      status: form.status,
      health: form.health,
      actor: user?.name,
    });
    setShowAdd(false);
    setForm({
      id: '',
      type: 'Ambulance',
      name: '',
      lat: '27.72',
      lng: '85.33',
      fuel: '80',
      staff: '2',
      capacity: '4',
      status: 'Available',
      health: 'Good',
    });
  };

  return (
    <div className="p-6 h-full flex flex-col gap-4 overflow-y-auto bg-slate-950 font-sans">
      <div className="flex flex-wrap items-center justify-between gap-4 shrink-0">
        <h1 className="text-xl font-bold text-slate-100 tracking-tight">Vehicle Management</h1>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1.5 bg-slate-900/80 p-1 rounded-xl border border-slate-800 text-xs">
            {tabs.map((tab) => (
              <button
                key={tab}
                type="button"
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
          <button
            type="button"
            onClick={() => setShowAdd((v) => !v)}
            className="text-xs font-bold px-3 py-2 rounded-xl bg-blue-600 text-white flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" /> Add vehicle
          </button>
        </div>
      </div>

      {showAdd && (
        <form
          onSubmit={submitAdd}
          className="bg-slate-900/60 border border-slate-800 rounded-2xl p-4 grid grid-cols-2 md:grid-cols-4 gap-3 text-xs"
        >
          <input
            placeholder="ID (optional)"
            value={form.id}
            onChange={(e) => setForm({ ...form, id: e.target.value })}
            className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 font-mono"
          />
          <select
            value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}
            className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2"
          >
            {tabs.filter((t) => t !== 'All').map((t) => (
              <option key={t}>{t}</option>
            ))}
          </select>
          <input
            placeholder="Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2"
          />
          <select
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
            className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2"
          >
            {['Available', 'Dispatched', 'En Route', 'Maintenance'].map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <input
            placeholder="Lat"
            value={form.lat}
            onChange={(e) => setForm({ ...form, lat: e.target.value })}
            className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 font-mono"
            required
          />
          <input
            placeholder="Lng"
            value={form.lng}
            onChange={(e) => setForm({ ...form, lng: e.target.value })}
            className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 font-mono"
            required
          />
          <input
            placeholder="Fuel %"
            value={form.fuel}
            onChange={(e) => setForm({ ...form, fuel: e.target.value })}
            className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 font-mono"
          />
          <button type="submit" className="bg-emerald-600 text-white font-bold rounded-lg py-2">
            Save vehicle
          </button>
        </form>
      )}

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
                  <td className="py-4 px-5 font-mono font-bold text-slate-100">{v.id}</td>
                  <td className="py-4 px-5 text-slate-300">{v.type}</td>
                  <td className="py-4 px-5 font-mono text-[11px] text-slate-400">
                    {v.gpsLocation || v.coordinates?.join(', ')}
                  </td>
                  <td className="py-4 px-5">
                    <div className="flex items-center gap-2">
                      <div className="w-16 bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800">
                        <div
                          className={`h-full rounded-full transition-all ${getFuelBarColor(v.fuel)}`}
                          style={{ width: `${v.fuel}%` }}
                        />
                      </div>
                      <span className="font-mono text-[11px] text-slate-300 font-semibold">
                        {v.fuel}%
                      </span>
                    </div>
                  </td>
                  <td className="py-4 px-5 font-mono font-bold text-slate-200">{v.staff}</td>
                  <td className="py-4 px-5 font-mono font-bold text-slate-200">{v.capacity}</td>
                  <td className="py-4 px-5">
                    <span
                      className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border inline-block ${getStatusBadge(v.status)}`}
                    >
                      {v.status}
                    </span>
                  </td>
                  <td className="py-4 px-5 font-mono font-bold text-slate-300">
                    {v.eta === '--' ? (
                      <span className="text-slate-500">—</span>
                    ) : (
                      <span className="text-slate-100">{v.eta}</span>
                    )}
                  </td>
                  <td className="py-4 px-5">
                    <span
                      className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border inline-block ${getHealthBadge(v.health)}`}
                    >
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
