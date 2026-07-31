// src/pages/cop/IngestConsole.jsx
import React, { useState } from 'react';
import { RadioTower, RefreshCw } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useEmergency } from '../../hooks/useEmergency';
import {
  fetchStubFeed,
  parseCsv,
  applyHospitalIngest,
  applyGpsIngest,
  applyRoadIngest,
} from '../../api/ingestAdapters';

export default function IngestConsole() {
  const { can } = useAuth();
  const {
    hospitals,
    setHospitals,
    assets,
    setAssets,
    roadSegments,
    setRoadSegments,
    recordIngest,
    ingestLog,
  } = useEmergency();
  const [busy, setBusy] = useState(null);
  const [message, setMessage] = useState(null);

  if (!can('manage_ingest')) {
    return (
      <div className="p-6 text-xs text-amber-300">
        Your role cannot manage ingest feeds. Switch to NEOC or HEOC identity.
      </div>
    );
  }

  const run = async (kind) => {
    setBusy(kind);
    setMessage(null);
    try {
      const feed = await fetchStubFeed(kind);
      if (kind === 'hospitals') {
        const rows = parseCsv(feed.payload);
        setHospitals(applyHospitalIngest(hospitals, rows));
        recordIngest('hospitals', `Updated ${rows.length} hospital rows from CSV stub`);
        setMessage(`Hospital capacity feed applied (${rows.length} rows).`);
      } else if (kind === 'gps') {
        setAssets(applyGpsIngest(assets, feed.payload));
        recordIngest('gps', `Updated ${feed.payload.length} asset GPS points`);
        setMessage(`Fleet GPS feed applied (${feed.payload.length} assets).`);
      } else if (kind === 'roads') {
        setRoadSegments(applyRoadIngest(roadSegments, feed.payload));
        recordIngest('roads', `Updated ${feed.payload.length} road segments`);
        setMessage(`Road report feed applied (${feed.payload.length} segments).`);
      }
    } catch (err) {
      setMessage(err.message);
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="p-6 h-full overflow-y-auto bg-slate-950 text-slate-100 space-y-5">
      <div>
        <h1 className="text-xl font-bold flex items-center gap-2">
          <RadioTower className="w-5 h-5 text-cyan-400" /> Ingest Adapters
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Stub CSV/JSON feeds for hospital capacity, fleet GPS, and road reports (tabletop)
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {[
          { kind: 'hospitals', label: 'Hospital capacity CSV', desc: 'Beds, oxygen, blood' },
          { kind: 'gps', label: 'Fleet GPS JSON', desc: 'Coords + fuel snapshots' },
          { kind: 'roads', label: 'Road reports JSON', desc: 'Open / blocked corridors' },
        ].map((f) => (
          <button
            key={f.kind}
            type="button"
            disabled={!!busy}
            onClick={() => run(f.kind)}
            className="text-left p-4 rounded-2xl bg-slate-900/60 border border-slate-800 hover:border-cyan-500/40 disabled:opacity-50"
          >
            <p className="text-sm font-bold flex items-center gap-2">
              <RefreshCw className={`w-4 h-4 ${busy === f.kind ? 'animate-spin' : ''}`} />
              {f.label}
            </p>
            <p className="text-[11px] text-slate-400 mt-1">{f.desc}</p>
          </button>
        ))}
      </div>

      {message && (
        <div className="text-xs text-emerald-300 bg-emerald-950/30 border border-emerald-800/40 rounded-xl px-3 py-2">
          {message}
        </div>
      )}

      <div className="space-y-2">
        <h2 className="text-sm font-bold">Recent ingest</h2>
        {ingestLog.length === 0 && (
          <p className="text-xs text-slate-500">No feeds pulled yet.</p>
        )}
        {ingestLog.map((row) => (
          <div
            key={row.id}
            className="text-xs p-2.5 rounded-xl bg-slate-900/50 border border-slate-800 flex justify-between gap-2"
          >
            <span>
              <span className="font-mono text-cyan-400">{row.kind}</span> — {row.detail}
            </span>
            <span className="text-[10px] font-mono text-slate-500 shrink-0">
              {new Date(row.at).toLocaleTimeString()}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
