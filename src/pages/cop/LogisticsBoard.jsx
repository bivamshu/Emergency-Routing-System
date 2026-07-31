// src/pages/cop/LogisticsBoard.jsx
import React from 'react';
import { Package, Home } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useEmergency } from '../../hooks/useEmergency';

export default function LogisticsBoard() {
  const { can } = useAuth();
  const { shelters, warehouses, updateShelterOccupancy, adjustWarehouseStock } =
    useEmergency();

  if (!can('view_logistics')) {
    return (
      <div className="p-6 text-xs text-amber-300">
        Logistics view requires HEOC / CDO / NEOC permissions.
      </div>
    );
  }

  return (
    <div className="p-6 h-full overflow-y-auto bg-slate-950 text-slate-100 space-y-5">
      <div>
        <h1 className="text-xl font-bold flex items-center gap-2">
          <Package className="w-5 h-5 text-amber-400" /> Shelters & Warehouses
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Relief logistics — occupancy and stock adjustments for tabletop drills
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-3">
          <h2 className="text-sm font-bold flex items-center gap-2">
            <Home className="w-4 h-4" /> Shelters
          </h2>
          {shelters.map((s) => {
            const free = Math.max(0, s.capacity - s.occupied);
            const pct = Math.round((s.occupied / s.capacity) * 100);
            return (
              <div
                key={s.id}
                className="p-4 rounded-2xl bg-slate-900/50 border border-slate-800 space-y-2"
              >
                <div className="flex justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold">{s.name}</p>
                    <p className="text-[10px] font-mono text-slate-500">{s.id}</p>
                  </div>
                  <span
                    className={`text-[10px] font-mono ${
                      s.status === 'full'
                        ? 'text-red-400'
                        : s.status === 'near_capacity'
                          ? 'text-amber-400'
                          : 'text-emerald-400'
                    }`}
                  >
                    {s.status}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-amber-500"
                    style={{ width: `${Math.min(100, pct)}%` }}
                  />
                </div>
                <p className="text-[11px] text-slate-400">
                  {s.occupied}/{s.capacity} occupied · {free} free
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => updateShelterOccupancy(s.id, s.occupied + 5)}
                    className="text-[10px] font-bold px-2 py-1 rounded-lg bg-slate-800 border border-slate-700"
                  >
                    +5 occupy
                  </button>
                  <button
                    type="button"
                    onClick={() => updateShelterOccupancy(s.id, s.occupied - 5)}
                    className="text-[10px] font-bold px-2 py-1 rounded-lg bg-slate-800 border border-slate-700"
                  >
                    −5
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="space-y-3">
          <h2 className="text-sm font-bold">Warehouses</h2>
          {warehouses.map((w) => (
            <div
              key={w.id}
              className="p-4 rounded-2xl bg-slate-900/50 border border-slate-800 space-y-2"
            >
              <p className="text-sm font-bold">{w.name}</p>
              <p className="text-[10px] font-mono text-slate-500">{w.id}</p>
              <div className="space-y-1.5">
                {Object.entries(w.stock || {}).map(([item, qty]) => (
                  <div
                    key={item}
                    className="flex items-center justify-between text-xs bg-slate-950/60 border border-slate-800 rounded-lg px-2 py-1.5"
                  >
                    <span className="text-slate-300">{item.replace(/_/g, ' ')}</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => adjustWarehouseStock(w.id, item, -1)}
                        className="w-6 h-6 rounded bg-slate-800 text-slate-300"
                      >
                        −
                      </button>
                      <span className="font-mono w-8 text-center">{qty}</span>
                      <button
                        type="button"
                        onClick={() => adjustWarehouseStock(w.id, item, 1)}
                        className="w-6 h-6 rounded bg-slate-800 text-slate-300"
                      >
                        +
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
