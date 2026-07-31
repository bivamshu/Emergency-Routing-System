// src/pages/cop/EocTimeline.jsx
import React, { useMemo, useState } from 'react';
import { GitBranch } from 'lucide-react';
import { useEmergency } from '../../hooks/useEmergency';
import { useAuth } from '../../context/AuthContext';

export default function EocTimeline() {
  const { timeline, allIncidents, appendTimeline } = useEmergency();
  const { user, filterIncidents } = useAuth();
  const [filterId, setFilterId] = useState('ALL');
  const [note, setNote] = useState('');

  const scopedIncidents = useMemo(
    () => filterIncidents(allIncidents),
    [filterIncidents, allIncidents]
  );

  const events = useMemo(() => {
    return timeline.filter((e) => {
      if (filterId === 'ALL') {
        if (!user?.district) return true;
        return !e.incidentId || scopedIncidents.some((i) => i.id === e.incidentId);
      }
      return e.incidentId === filterId;
    });
  }, [timeline, filterId, user, scopedIncidents]);

  const postNote = () => {
    if (!note.trim()) return;
    appendTimeline({
      incidentId: filterId === 'ALL' ? scopedIncidents[0]?.id || null : filterId,
      type: 'eoc_note',
      actor: user?.name || 'EOC',
      agencyId: user?.agencyId,
      message: note.trim(),
    });
    setNote('');
  };

  return (
    <div className="p-6 h-full overflow-y-auto bg-slate-950 text-slate-100 space-y-5">
      <div>
        <h1 className="text-xl font-bold flex items-center gap-2">
          <GitBranch className="w-5 h-5 text-emerald-400" /> Inter-EOC Timeline
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Shared incident IDs and status history across NEOC / district / field
        </p>
      </div>

      <div className="flex flex-wrap gap-2 items-center">
        <select
          value={filterId}
          onChange={(e) => setFilterId(e.target.value)}
          className="bg-slate-900 border border-slate-700 text-xs rounded-lg px-3 py-2"
        >
          <option value="ALL">All in scope</option>
          {scopedIncidents.map((i) => (
            <option key={i.id} value={i.id}>
              {i.id}
            </option>
          ))}
        </select>
        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Post EOC coordination note…"
          className="flex-1 min-w-[200px] bg-slate-900 border border-slate-700 text-xs rounded-lg px-3 py-2"
        />
        <button
          type="button"
          onClick={postNote}
          className="text-xs font-bold px-3 py-2 rounded-lg bg-emerald-600 text-white"
        >
          Post
        </button>
      </div>

      <div className="space-y-2 relative before:absolute before:left-3 before:top-2 before:bottom-2 before:w-px before:bg-slate-800">
        {events.length === 0 && (
          <p className="text-xs text-slate-500 pl-8">No timeline events.</p>
        )}
        {events.map((e) => (
          <div key={e.id} className="pl-8 relative">
            <span className="absolute left-1.5 top-3 w-3 h-3 rounded-full bg-emerald-500 border-2 border-slate-950" />
            <div className="p-3 rounded-xl bg-slate-900/50 border border-slate-800 text-xs">
              <div className="flex justify-between gap-2 font-mono text-[10px] text-slate-500">
                <span>
                  {e.type} {e.incidentId ? `· ${e.incidentId}` : ''}
                </span>
                <span>{new Date(e.at).toLocaleString()}</span>
              </div>
              <p className="text-slate-200 mt-1">{e.message}</p>
              <p className="text-[10px] text-slate-500 mt-1">
                {e.actor}
                {e.agencyId ? ` · ${e.agencyId}` : ''}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
