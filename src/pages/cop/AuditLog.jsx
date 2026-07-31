// src/pages/cop/AuditLog.jsx
import React from 'react';
import { ScrollText, Trash2 } from 'lucide-react';
import { useAudit } from '../../context/AuditContext';

export default function AuditLog() {
  const { entries, clearAudit } = useAudit();

  return (
    <div className="p-6 h-full overflow-y-auto bg-slate-950 text-slate-100 space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <ScrollText className="w-5 h-5 text-slate-400" /> Gemma Audit Log
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Recommendations and human confirm/reject decisions (local + BFF sync)
          </p>
        </div>
        <button
          type="button"
          onClick={clearAudit}
          className="text-xs flex items-center gap-1 px-3 py-2 rounded-xl border border-slate-700 text-slate-300 hover:bg-slate-800"
        >
          <Trash2 className="w-3.5 h-3.5" /> Clear
        </button>
      </div>

      {entries.length === 0 && (
        <p className="text-xs text-slate-500">No audit entries yet. Ask Gemma from any surface.</p>
      )}

      <div className="space-y-2">
        {entries.map((e) => (
          <div
            key={e.id}
            className="p-3 rounded-xl bg-slate-900/50 border border-slate-800 text-xs space-y-1"
          >
            <div className="flex justify-between gap-2 font-mono text-[10px] text-slate-500">
              <span>
                {e.type} · {e.id}
              </span>
              <span>{new Date(e.at).toLocaleString()}</span>
            </div>
            {e.question && <p className="text-slate-200">{e.question}</p>}
            {e.summary && <p className="text-slate-300">{e.summary}</p>}
            {e.decision && (
              <p className="text-cyan-300">
                {e.decision}: {e.assetId} → {e.incidentId} ({e.outcome})
              </p>
            )}
            <div className="flex flex-wrap gap-2 text-[10px] font-mono text-slate-500">
              {e.source && <span>{e.source}</span>}
              {e.provider && <span>{e.provider}</span>}
              {e.confidence != null && <span>conf {(e.confidence * 100).toFixed(0)}%</span>}
              {e.focusIncidentId && <span>{e.focusIncidentId}</span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
