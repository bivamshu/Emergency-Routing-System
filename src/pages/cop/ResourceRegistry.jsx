// src/pages/cop/ResourceRegistry.jsx
import React, { useMemo, useState } from 'react';
import { Database, Search } from 'lucide-react';
import { useEmergency } from '../../hooks/useEmergency';
import { queryAssets, parseRegistryQuery } from '../../api/registryService';
import { ASSET_CLASSES, CAPABILITIES } from '../../domain/schema';

export default function ResourceRegistry() {
  const { assets, agencies, selectedIncident, dispatchAsset } =
    useEmergency();
  const [nlQuery, setNlQuery] = useState(
    'Find the nearest excavator capable of clearing a Class III landslide within 90 minutes'
  );
  const [assetClass, setAssetClass] = useState('');
  const [capability, setCapability] = useState('');
  const [maxEtaMins, setMaxEtaMins] = useState('90');
  const [availableOnly, setAvailableOnly] = useState(true);

  const agencyName = useMemo(() => {
    const map = Object.fromEntries(agencies.map((a) => [a.id, a.name]));
    return (id) => map[id] || id;
  }, [agencies]);

  const results = useMemo(() => {
    const near = selectedIncident?.coordinates;
    const parsed = parseRegistryQuery(nlQuery);
    return queryAssets({
      assets,
      agencies,
      near,
      availableOnly,
      class: assetClass || parsed.class,
      capability: capability || parsed.capability,
      maxEtaMins: maxEtaMins ? Number(maxEtaMins) : parsed.maxEtaMins,
      limit: 30,
    });
  }, [
    assets,
    agencies,
    selectedIncident,
    nlQuery,
    assetClass,
    capability,
    maxEtaMins,
    availableOnly,
  ]);

  return (
    <div className="p-6 h-full overflow-y-auto bg-slate-950 text-slate-100 space-y-5">
      <div>
        <h1 className="text-xl font-bold flex items-center gap-2">
          <Database className="w-5 h-5 text-cyan-400" /> National Resource Registry
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Cross-agency assets with capability search. Anchor ETA to selected incident
          {selectedIncident ? ` (${selectedIncident.id})` : ' (select an incident for distance/ETA)'}.
        </p>
      </div>

      <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-4 space-y-3">
        <label className="block space-y-1 text-xs">
          <span className="text-slate-400 flex items-center gap-1">
            <Search className="w-3.5 h-3.5" /> Natural-language query (parsed locally)
          </span>
          <input
            value={nlQuery}
            onChange={(e) => setNlQuery(e.target.value)}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2"
          />
        </label>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
          <label className="space-y-1">
            <span className="text-slate-400">Class</span>
            <select
              value={assetClass}
              onChange={(e) => setAssetClass(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-2"
            >
              <option value="">(from NL / any)</option>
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
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-2"
            >
              <option value="">(from NL / any)</option>
              {CAPABILITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1">
            <span className="text-slate-400">Max ETA (min)</span>
            <input
              value={maxEtaMins}
              onChange={(e) => setMaxEtaMins(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-2"
            />
          </label>
          <label className="flex items-center gap-2 mt-5">
            <input
              type="checkbox"
              checked={availableOnly}
              onChange={(e) => setAvailableOnly(e.target.checked)}
            />
            Available only
          </label>
        </div>
      </div>

      <div className="text-xs text-slate-400">
        {results.length} match{results.length === 1 ? '' : 'es'}
      </div>

      <div className="space-y-2">
        {results.length === 0 && (
          <div className="text-xs text-amber-300/90 bg-amber-950/30 border border-amber-800/40 rounded-xl p-4">
            No registry assets match. Gemma / decision support must report insufficient data —
            do not invent assets.
          </div>
        )}
        {results.map((asset) => (
          <div
            key={asset.id}
            className="bg-slate-900/50 border border-slate-800 rounded-xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-[10px] font-mono text-slate-500">
                <span>{asset.id}</span>
                <span>·</span>
                <span>{asset.class}</span>
                <span
                  className={
                    asset.status === 'available' ? 'text-emerald-400' : 'text-amber-400'
                  }
                >
                  {asset.status}
                </span>
              </div>
              <p className="text-sm font-bold mt-0.5">{asset.name}</p>
              <p className="text-[11px] text-slate-400">{agencyName(asset.agencyId)}</p>
              <p className="text-[10px] text-slate-500 mt-1">
                Caps: {(asset.capabilities || []).join(', ') || '—'}
              </p>
            </div>
            <div className="flex items-center gap-4 shrink-0">
              <div className="text-right text-xs font-mono">
                <p className="text-cyan-300">
                  {asset.distanceKm != null ? `${asset.distanceKm} km` : '—'}
                </p>
                <p className="text-slate-400">
                  {asset.etaMins != null ? `${asset.etaMins} min ETA` : '—'}
                </p>
              </div>
              <button
                type="button"
                disabled={!selectedIncident || asset.status !== 'available'}
                onClick={() => dispatchAsset(asset.id, selectedIncident.id)}
                className="text-[11px] font-bold px-3 py-2 rounded-lg bg-blue-600 disabled:opacity-40"
              >
                Dispatch
              </button>
            </div>
          </div>
        ))}
      </div>

      {!selectedIncident && (
        <p className="text-[11px] text-slate-500">
          Tip: select an incident on Dashboard / Incidents / Live Map to rank by ETA.
        </p>
      )}
    </div>
  );
}
