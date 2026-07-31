// src/pages/cop/CapabilitySearch.jsx
import React, { useMemo, useState } from 'react';
import { Search, Crosshair } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useEmergency, useMapState } from '../../hooks/useEmergency';
import { queryAssets, parseRegistryQuery } from '../../api/registryService';
import { CAPABILITY_PRESETS } from '../../data/capabilityPresets';
import { ASSET_CLASSES, CAPABILITIES } from '../../domain/schema';

export default function CapabilitySearch() {
  const navigate = useNavigate();
  const {
    assets,
    agencies,
    selectedIncident,
    setSelectedIncident,
    allIncidents,
    dispatchAsset,
  } = useEmergency();
  const { flyToLocation } = useMapState();
  const [activePreset, setActivePreset] = useState(CAPABILITY_PRESETS[0].id);
  const [nl, setNl] = useState(CAPABILITY_PRESETS[0].query);
  const [assetClass, setAssetClass] = useState(CAPABILITY_PRESETS[0].class || '');
  const [capability, setCapability] = useState(CAPABILITY_PRESETS[0].capability || '');
  const [maxKm, setMaxKm] = useState(String(CAPABILITY_PRESETS[0].maxDistanceKm ?? ''));
  const [maxEta, setMaxEta] = useState(String(CAPABILITY_PRESETS[0].maxEtaMins ?? ''));
  const [availableOnly, setAvailableOnly] = useState(true);
  const [toast, setToast] = useState(null);

  const near = selectedIncident?.coordinates || [27.85, 85.65];

  const results = useMemo(() => {
    const parsed = parseRegistryQuery(nl);
    return queryAssets({
      assets,
      agencies,
      near,
      availableOnly,
      class: assetClass || parsed.class,
      capability: capability || parsed.capability,
      maxDistanceKm:
        maxKm !== '' ? Number(maxKm) : parsed.maxDistanceKm,
      maxEtaMins: maxEta !== '' ? Number(maxEta) : parsed.maxEtaMins,
      limit: 25,
    });
  }, [assets, agencies, near, nl, assetClass, capability, maxKm, maxEta, availableOnly]);

  const applyPreset = (preset) => {
    setActivePreset(preset.id);
    setNl(preset.query);
    setAssetClass(preset.class || '');
    setCapability(preset.capability || '');
    setMaxKm(preset.maxDistanceKm != null ? String(preset.maxDistanceKm) : '');
    setMaxEta(preset.maxEtaMins != null ? String(preset.maxEtaMins) : '');
    setAvailableOnly(preset.availableOnly !== false);
  };

  const pushToast = (m) => {
    setToast(m);
    setTimeout(() => setToast(null), 2500);
  };

  return (
    <div className="p-6 h-full overflow-y-auto bg-slate-950 text-slate-100 space-y-5">
      {toast && (
        <div className="fixed top-20 right-6 z-50 text-xs px-3 py-2 rounded-lg bg-slate-900 border border-cyan-500/40 text-cyan-300">
          {toast}
        </div>
      )}

      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <Search className="w-5 h-5 text-cyan-400" /> Capability Search
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            First-class resource intelligence — e.g. oxygen ambulances within 30 km travel
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <Crosshair className="w-3.5 h-3.5 text-slate-400" />
          <select
            value={selectedIncident?.id || ''}
            onChange={(e) => {
              const inc = allIncidents.find((i) => i.id === e.target.value);
              if (inc) {
                setSelectedIncident(inc);
                flyToLocation(inc.coordinates, 11);
              }
            }}
            className="bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5"
          >
            {allIncidents.map((i) => (
              <option key={i.id} value={i.id}>
                Near {i.id}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {CAPABILITY_PRESETS.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => applyPreset(p)}
            className={`text-[11px] px-3 py-1.5 rounded-xl border ${
              activePreset === p.id
                ? 'bg-cyan-600/30 border-cyan-500/50 text-cyan-100'
                : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-600'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
        <label className="md:col-span-2 space-y-1">
          <span className="text-slate-400">Natural language</span>
          <input
            value={nl}
            onChange={(e) => setNl(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2"
          />
        </label>
        <label className="space-y-1">
          <span className="text-slate-400">Class</span>
          <select
            value={assetClass}
            onChange={(e) => setAssetClass(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2"
          >
            <option value="">Any</option>
            {ASSET_CLASSES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1">
          <span className="text-slate-400">Capability</span>
          <select
            value={capability}
            onChange={(e) => setCapability(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2"
          >
            <option value="">Any</option>
            {CAPABILITIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
        <label className="space-y-1">
          <span className="text-slate-400">Max km</span>
          <input
            value={maxKm}
            onChange={(e) => setMaxKm(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 font-mono"
            placeholder="30"
          />
        </label>
        <label className="space-y-1">
          <span className="text-slate-400">Max ETA (min)</span>
          <input
            value={maxEta}
            onChange={(e) => setMaxEta(e.target.value)}
            className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-2 font-mono"
            placeholder="90"
          />
        </label>
        <label className="flex items-center gap-2 pt-5">
          <input
            type="checkbox"
            checked={availableOnly}
            onChange={(e) => setAvailableOnly(e.target.checked)}
          />
          Available only
        </label>
      </div>

      <p className="text-[11px] text-slate-500">
        {results.length} match{results.length === 1 ? '' : 'es'} near{' '}
        {selectedIncident?.id || 'default point'}
      </p>

      <div className="space-y-2">
        {results.length === 0 && (
          <p className="text-xs text-amber-300/90 bg-amber-950/20 border border-amber-800/40 rounded-xl p-3">
            Insufficient data — do not invent assets. Widen filters or update the agency portal.
          </p>
        )}
        {results.map((a) => (
          <div
            key={a.id}
            className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-xl bg-slate-900/50 border border-slate-800 text-xs"
          >
            <div>
              <p className="font-bold">{a.name}</p>
              <p className="text-[10px] font-mono text-slate-500">
                {a.id} · {a.class} · {a.agencyName} · {(a.capabilities || []).join(', ')}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-mono text-cyan-300">
                {a.distanceKm != null ? `${a.distanceKm} km` : '—'} ·{' '}
                {a.etaMins != null ? `${a.etaMins} min` : '—'}
              </span>
              <button
                type="button"
                disabled={!selectedIncident}
                onClick={() => {
                  dispatchAsset(a.id, selectedIncident.id);
                  pushToast(`Dispatched ${a.id} → ${selectedIncident.id}`);
                  navigate('/live-map');
                }}
                className="px-3 py-1.5 rounded-lg bg-blue-600 text-white font-bold disabled:opacity-40"
              >
                Dispatch
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
