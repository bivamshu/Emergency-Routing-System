// src/pages/CasualtyReport.jsx
import React, { useState } from 'react';
import { HeartPulse } from 'lucide-react';
import { useEmergency } from '../hooks/useEmergency';
import { useAuth } from '../context/AuthContext';

/**
 * Flexible casualty / missing-person report for trained dispatchers.
 * Counts are optional — narrative can carry whatever is known.
 */
export default function CasualtyReport() {
  const { allIncidents, addCasualtyReport, casualtyReports, villages } = useEmergency();
  const { user } = useAuth();
  const [toast, setToast] = useState(null);
  const [form, setForm] = useState({
    incidentId: allIncidents[0]?.id || '',
    locationName: '',
    villageId: '',
    injured: '',
    dead: '',
    missing: '',
    narrative: '',
    source: 'phone / radio',
    unverified: true,
  });

  const pushToast = (m) => {
    setToast(m);
    setTimeout(() => setToast(null), 2500);
  };

  const submit = (e) => {
    e.preventDefault();
    if (!form.narrative.trim() && form.injured === '' && form.dead === '' && form.missing === '') {
      pushToast('Enter counts and/or a narrative of what is known');
      return;
    }
    const village = villages.find((v) => String(v.id) === String(form.villageId));
    const report = addCasualtyReport({
      ...form,
      reporterName: user?.name || 'Dispatcher',
      locationName:
        form.locationName ||
        village?.name ||
        allIncidents.find((i) => i.id === form.incidentId)?.locationName ||
        '',
      coordinates: village?.coordinates || null,
    });
    pushToast(`Filed ${report.id}`);
    setForm((f) => ({ ...f, narrative: '', injured: '', dead: '', missing: '' }));
  };

  return (
    <div className="p-6 h-full overflow-y-auto bg-slate-950 text-slate-100 space-y-5">
      {toast && (
        <div className="fixed top-20 right-6 z-50 text-xs px-3 py-2 rounded-lg bg-slate-900 border border-rose-500/40 text-rose-200">
          {toast}
        </div>
      )}

      <div>
        <h1 className="text-xl font-bold flex items-center gap-2">
          <HeartPulse className="w-5 h-5 text-rose-400" /> Casualties & Missing Persons
        </h1>
        <p className="text-xs text-slate-400 mt-1 max-w-2xl">
          For trained dispatchers only. Enter whatever information you have — numbers may be blank
          or approximate. Use the narrative for names, last-seen locations, unverified ward reports,
          or anything else callers provide. Do not invent facts.
        </p>
      </div>

      <form
        onSubmit={submit}
        className="max-w-xl bg-slate-900/50 border border-slate-800 rounded-2xl p-5 space-y-3 text-xs"
      >
        <label className="block space-y-1">
          <span className="text-slate-400">Linked incident (optional)</span>
          <select
            value={form.incidentId}
            onChange={(e) => setForm({ ...form, incidentId: e.target.value })}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2"
          >
            <option value="">None / general</option>
            {allIncidents
              .filter((i) => i.status !== 'Closed')
              .map((i) => (
                <option key={i.id} value={i.id}>
                  {i.id} · {i.type} · {i.locationName}
                </option>
              ))}
          </select>
        </label>

        <label className="block space-y-1">
          <span className="text-slate-400">Nearest village (optional)</span>
          <select
            value={form.villageId}
            onChange={(e) => setForm({ ...form, villageId: e.target.value })}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2"
          >
            <option value="">—</option>
            {villages.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name} ({v.district})
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-1">
          <span className="text-slate-400">Location label</span>
          <input
            value={form.locationName}
            onChange={(e) => setForm({ ...form, locationName: e.target.value })}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2"
            placeholder="Free text"
          />
        </label>

        <div className="grid grid-cols-3 gap-3">
          {[
            ['injured', 'Injured'],
            ['dead', 'Dead'],
            ['missing', 'Missing'],
          ].map(([key, label]) => (
            <label key={key} className="block space-y-1">
              <span className="text-slate-400">{label} (optional)</span>
              <input
                type="number"
                min="0"
                value={form[key]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 font-mono"
                placeholder="—"
              />
            </label>
          ))}
        </div>

        <label className="block space-y-1">
          <span className="text-slate-400">What is known (required if no counts)</span>
          <textarea
            rows={5}
            value={form.narrative}
            onChange={(e) => setForm({ ...form, narrative: e.target.value })}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2"
            placeholder="Names, ages, last seen, caller identity, conflicting reports, medical needs…"
          />
        </label>

        <label className="block space-y-1">
          <span className="text-slate-400">Information source</span>
          <input
            value={form.source}
            onChange={(e) => setForm({ ...form, source: e.target.value })}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2"
          />
        </label>

        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={form.unverified}
            onChange={(e) => setForm({ ...form, unverified: e.target.checked })}
          />
          <span>Mark as unverified / pending confirmation</span>
        </label>

        <button
          type="submit"
          className="w-full bg-rose-600 hover:bg-rose-500 text-white font-bold py-2.5 rounded-xl"
        >
          Submit report
        </button>
      </form>

      <div className="max-w-xl space-y-2">
        <h2 className="text-sm font-bold">Recent reports</h2>
        {casualtyReports.length === 0 && (
          <p className="text-xs text-slate-500">No casualty reports yet.</p>
        )}
        {casualtyReports.map((r) => (
          <div
            key={r.id}
            className="text-xs p-3 rounded-xl bg-slate-900/50 border border-slate-800 space-y-1"
          >
            <div className="flex justify-between font-mono text-[10px] text-slate-500">
              <span>
                {r.id} {r.incidentId ? `· ${r.incidentId}` : ''}
              </span>
              <span>{new Date(r.createdAt).toLocaleTimeString()}</span>
            </div>
            <p className="text-slate-300">
              Injured {r.injured ?? '—'} · Dead {r.dead ?? '—'} · Missing {r.missing ?? '—'}
              {r.unverified ? ' · unverified' : ''}
            </p>
            <p className="text-slate-400 whitespace-pre-wrap">{r.narrative}</p>
            <p className="text-[10px] text-slate-500">
              {r.reporterName} · {r.source} · {r.locationName}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
