// src/components/common/Header.jsx
import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Plus, Send } from 'lucide-react';
import { useEmergency, useMapState } from '../../hooks/useEmergency';

export default function Header() {
  const navigate = useNavigate();
  const {
    allIncidents,
    villages,
    vehicles,
    selectedIncident,
    addIncident,
    dispatchVehicle,
    setSelectedIncident,
  } = useEmergency();
  const { flyToLocation } = useMapState();
  const [query, setQuery] = useState('');
  const [showResults, setShowResults] = useState(false);
  const [toast, setToast] = useState(null);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];

    const incidentHits = allIncidents
      .filter(
        (i) =>
          i.id.toLowerCase().includes(q) ||
          i.type?.toLowerCase().includes(q) ||
          i.locationName?.toLowerCase().includes(q)
      )
      .map((i) => ({
        type: 'Incident',
        id: i.id,
        label: `${i.id} · ${i.type}`,
        sub: i.locationName,
        coordinates: i.coordinates,
        onSelect: () => {
          setSelectedIncident(i);
          flyToLocation(i.coordinates, 12);
          navigate('/live-map');
        },
      }));

    const villageHits = villages
      .filter(
        (v) =>
          v.name.toLowerCase().includes(q) || v.district?.toLowerCase().includes(q)
      )
      .map((v) => ({
        type: 'Village',
        id: `v-${v.id}`,
        label: v.name,
        sub: v.district,
        coordinates: v.coordinates,
        onSelect: () => {
          flyToLocation(v.coordinates, 13);
          navigate('/live-map');
        },
      }));

    const vehicleHits = vehicles
      .filter(
        (v) =>
          v.id.toLowerCase().includes(q) ||
          v.type?.toLowerCase().includes(q) ||
          v.name?.toLowerCase().includes(q)
      )
      .map((v) => ({
        type: 'Vehicle',
        id: v.id,
        label: `${v.id} · ${v.type}`,
        sub: v.status,
        coordinates: v.coordinates,
        onSelect: () => {
          if (v.coordinates) flyToLocation(v.coordinates, 12);
          navigate('/vehicles');
        },
      }));

    return [...incidentHits, ...villageHits, ...vehicleHits].slice(0, 8);
  }, [query, allIncidents, villages, vehicles, setSelectedIncident, flyToLocation, navigate]);

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 2800);
  };

  const handleNewIncident = () => {
    const created = addIncident({
      type: 'Reported Hazard',
      severity: 'High',
      status: 'Active',
      locationName: 'Manual Report · Central Nepal',
      description: 'Dispatcher-reported incident awaiting field verification.',
      coordinates: [27.9, 85.5],
      impactRadiusKm: 8,
      etaMinutes: 30,
    });
    flyToLocation(created.coordinates, 11);
    showToast(`Created ${created.id}`);
    navigate('/incidents');
  };

  const handleDispatch = () => {
    if (!selectedIncident) {
      showToast('Select an incident first');
      navigate('/incidents');
      return;
    }

    const available = vehicles.find((v) => v.status === 'Available');
    if (!available) {
      showToast('No available vehicles');
      navigate('/vehicles');
      return;
    }

    dispatchVehicle(available.id, selectedIncident.id);
    showToast(`Dispatched ${available.id} → ${selectedIncident.id}`);
    navigate('/live-map');
  };

  return (
    <header className="h-14 border-b border-slate-800/80 flex items-center justify-between px-6 bg-slate-900/40 backdrop-blur-sm shrink-0 relative">
      <div className="relative flex items-center w-80">
        <Search className="w-4 h-4 absolute left-3 text-slate-400 z-10" />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setShowResults(true);
          }}
          onFocus={() => setShowResults(true)}
          onBlur={() => setTimeout(() => setShowResults(false), 150)}
          placeholder="Search incidents, villages, vehicle..."
          className="bg-slate-800/60 pl-9 pr-4 py-1.5 rounded-xl border border-slate-700/60 w-full text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
        />
        {showResults && results.length > 0 && (
          <div className="absolute top-full left-0 right-0 mt-1 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl z-50 overflow-hidden">
            {results.map((item) => (
              <button
                key={item.id}
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => {
                  item.onSelect();
                  setQuery('');
                  setShowResults(false);
                }}
                className="w-full text-left px-3 py-2 hover:bg-slate-800 border-b border-slate-800/60 last:border-0"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-slate-200 truncate">{item.label}</span>
                  <span className="text-[10px] font-mono text-slate-500">{item.type}</span>
                </div>
                <p className="text-[10px] text-slate-500 truncate">{item.sub}</p>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex items-center gap-3 text-xs">
        <span className="bg-amber-500/10 text-amber-400 px-3 py-1 rounded-full border border-amber-500/20 font-medium">
          Heavy Rain <span className="text-slate-400 text-[10px] ml-1">32mm/hr</span>
        </span>
        <span className="bg-red-500/10 text-red-400 px-3 py-1 rounded-full border border-red-500/20 font-medium">
          DISASTER LEVEL: HIGH
        </span>

        <div className="h-4 w-[1px] bg-slate-800 my-auto mx-1" />

        <button
          type="button"
          onClick={handleNewIncident}
          className="bg-red-600/20 hover:bg-red-600/30 text-red-400 border border-red-500/30 px-3 py-1.5 rounded-lg font-medium flex items-center gap-1.5 transition-colors"
        >
          <Plus className="w-3.5 h-3.5" /> Incident
        </button>
        <button
          type="button"
          onClick={handleDispatch}
          className="bg-blue-600 hover:bg-blue-500 text-white px-3 py-1.5 rounded-lg font-medium flex items-center gap-1.5 transition-colors shadow-lg shadow-blue-600/20"
        >
          <Send className="w-3.5 h-3.5" /> Dispatch
        </button>
      </div>

      {toast && (
        <div className="absolute right-6 top-full mt-2 z-[60] bg-slate-900 border border-cyan-500/40 text-cyan-300 text-xs px-3 py-2 rounded-lg shadow-xl">
          {toast}
        </div>
      )}
    </header>
  );
}
