// src/pages/cop/VolunteerReport.jsx
import React, { useEffect, useState } from 'react';
import { Megaphone } from 'lucide-react';
import { useEmergency } from '../../hooks/useEmergency';

export default function VolunteerReport() {
  const { roadSegments, addFieldReport, fieldReports, setActiveRole, villages } =
    useEmergency();

  useEffect(() => {
    setActiveRole('VOLUNTEER');
  }, [setActiveRole]);

  const [form, setForm] = useState({
    reporterName: '',
    locationName: '',
    hazardType: 'Landslide',
    severity: 'High',
    description: '',
    roadSegmentId: '',
    roadStatus: 'blocked',
    createIncident: true,
    villageId: '',
  });
  const [toast, setToast] = useState(null);

  const submit = (e) => {
    e.preventDefault();
    const village = villages.find((v) => String(v.id) === String(form.villageId));
    const report = addFieldReport({
      ...form,
      coordinates: village?.coordinates || [27.85, 85.65],
      locationName: form.locationName || village?.name || 'Field location',
    });
    setToast(`Submitted ${report.id}`);
    setTimeout(() => setToast(null), 2500);
    setForm((f) => ({ ...f, description: '', reporterName: '' }));
  };

  return (
    <div className="p-6 h-full overflow-y-auto bg-slate-950 text-slate-100 space-y-5">
      {toast && (
        <div className="fixed top-20 right-6 z-50 bg-slate-900 border border-emerald-500/40 text-emerald-300 text-xs px-3 py-2 rounded-lg">
          {toast}
        </div>
      )}

      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <Megaphone className="w-5 h-5 text-rose-400" /> Field Volunteer Report
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Ward / community first-report form — updates road state and can open an incident
          </p>
        </div>
        <span className="text-[10px] font-mono bg-rose-500/10 text-rose-300 border border-rose-500/30 px-2 py-1 rounded-full">
          ROLE: VOLUNTEER
        </span>
      </div>

      <form
        onSubmit={submit}
        className="max-w-xl bg-slate-900/50 border border-slate-800 rounded-2xl p-5 space-y-3 text-xs"
      >
        <label className="block space-y-1">
          <span className="text-slate-400">Reporter name</span>
          <input
            required
            value={form.reporterName}
            onChange={(e) => setForm({ ...form, reporterName: e.target.value })}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2"
          />
        </label>
        <label className="block space-y-1">
          <span className="text-slate-400">Nearest village</span>
          <select
            value={form.villageId}
            onChange={(e) => setForm({ ...form, villageId: e.target.value })}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2"
          >
            <option value="">Select…</option>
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
            placeholder="e.g. Above Melamchi bridge"
          />
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label className="block space-y-1">
            <span className="text-slate-400">Hazard type</span>
            <select
              value={form.hazardType}
              onChange={(e) => setForm({ ...form, hazardType: e.target.value })}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2"
            >
              {['Landslide', 'Flash Flood', 'Road Block', 'Bridge Damage', 'Other'].map(
                (t) => (
                  <option key={t}>{t}</option>
                )
              )}
            </select>
          </label>
          <label className="block space-y-1">
            <span className="text-slate-400">Severity</span>
            <select
              value={form.severity}
              onChange={(e) => setForm({ ...form, severity: e.target.value })}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2"
            >
              {['Critical', 'High', 'Medium', 'Low'].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
        </div>
        <label className="block space-y-1">
          <span className="text-slate-400">Update road segment (optional)</span>
          <select
            value={form.roadSegmentId}
            onChange={(e) => setForm({ ...form, roadSegmentId: e.target.value })}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2"
          >
            <option value="">None</option>
            {roadSegments.map((r) => (
              <option key={r.id} value={r.id}>
                {r.name} ({r.status})
              </option>
            ))}
          </select>
        </label>
        {form.roadSegmentId && (
          <label className="block space-y-1">
            <span className="text-slate-400">New road status</span>
            <select
              value={form.roadStatus}
              onChange={(e) => setForm({ ...form, roadStatus: e.target.value })}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2"
            >
              {['open', 'restricted', 'blocked'].map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
        )}
        <label className="block space-y-1">
          <span className="text-slate-400">Description</span>
          <textarea
            required
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2"
          />
        </label>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={form.createIncident}
            onChange={(e) => setForm({ ...form, createIncident: e.target.checked })}
          />
          <span>Also create incident on COP</span>
        </label>
        <button
          type="submit"
          className="w-full bg-rose-600 hover:bg-rose-500 text-white font-bold py-2.5 rounded-xl"
        >
          Submit Field Report
        </button>
      </form>

      <div className="max-w-xl space-y-2">
        <h2 className="text-sm font-bold">Recent reports</h2>
        {fieldReports.length === 0 && (
          <p className="text-xs text-slate-500">No field reports yet.</p>
        )}
        {fieldReports.map((r) => (
          <div
            key={r.id}
            className="text-xs p-3 rounded-xl bg-slate-900/50 border border-slate-800"
          >
            <div className="flex justify-between font-mono text-[10px] text-slate-500">
              <span>{r.id}</span>
              <span>{new Date(r.createdAt).toLocaleTimeString()}</span>
            </div>
            <p className="font-semibold mt-1">
              {r.hazardType} · {r.locationName}
            </p>
            <p className="text-slate-400 mt-0.5">{r.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
