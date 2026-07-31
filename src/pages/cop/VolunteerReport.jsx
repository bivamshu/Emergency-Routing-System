// src/pages/cop/VolunteerReport.jsx
import React, { useEffect, useState, useCallback } from 'react';
import { Megaphone, WifiOff, CloudUpload } from 'lucide-react';
import { useEmergency } from '../../hooks/useEmergency';
import { useAuth } from '../../context/AuthContext';

const QUEUE_KEY = 'margadarshan-offline-reports';

function loadQueue() {
  try {
    return JSON.parse(localStorage.getItem(QUEUE_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveQueue(items) {
  localStorage.setItem(QUEUE_KEY, JSON.stringify(items));
}

export default function VolunteerReport() {
  const { roadSegments, addFieldReport, fieldReports, setActiveRole, villages } =
    useEmergency();
  const { user, can } = useAuth();
  const [online, setOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [queue, setQueue] = useState(loadQueue);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    setActiveRole(user?.role || 'VOLUNTEER');
  }, [setActiveRole, user]);

  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener('online', on);
    window.addEventListener('offline', off);
    return () => {
      window.removeEventListener('online', on);
      window.removeEventListener('offline', off);
    };
  }, []);

  const [form, setForm] = useState({
    reporterName: user?.name || '',
    locationName: '',
    hazardType: 'Landslide',
    severity: 'High',
    description: '',
    roadSegmentId: '',
    roadStatus: 'blocked',
    createIncident: true,
    villageId: '',
  });

  useEffect(() => {
    if (user?.name) setForm((f) => ({ ...f, reporterName: user.name }));
  }, [user]);

  const pushToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2800);
  };

  const syncQueue = useCallback(() => {
    const pending = loadQueue();
    if (pending.length === 0) return 0;
    let n = 0;
    pending.forEach((item) => {
      addFieldReport({
        ...item,
        actor: item.reporterName || user?.name,
        agencyId: user?.agencyId,
      });
      n += 1;
    });
    saveQueue([]);
    setQueue([]);
    return n;
  }, [addFieldReport, user]);

  useEffect(() => {
    if (online && queue.length > 0) {
      const n = syncQueue();
      if (n > 0) pushToast(`Synced ${n} offline report(s)`);
    }
  }, [online]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!can('field_report')) {
    return (
      <div className="p-6 text-xs text-amber-300">
        Field reporting requires volunteer / CDO permissions. Switch identity in the header.
      </div>
    );
  }

  const submit = (e) => {
    e.preventDefault();
    const village = villages.find((v) => String(v.id) === String(form.villageId));
    const payload = {
      ...form,
      coordinates: village?.coordinates || [27.85, 85.65],
      locationName: form.locationName || village?.name || 'Field location',
      queuedAt: new Date().toISOString(),
      actor: form.reporterName || user?.name,
      agencyId: user?.agencyId,
    };

    if (!online) {
      const next = [...loadQueue(), payload];
      saveQueue(next);
      setQueue(next);
      pushToast('Saved offline — will sync when online');
      setForm((f) => ({ ...f, description: '', locationName: '' }));
      return;
    }

    const report = addFieldReport(payload);
    pushToast(`Submitted ${report.id}`);
    setForm((f) => ({ ...f, description: '', locationName: '' }));
  };

  return (
    <div className="p-6 h-full overflow-y-auto bg-slate-950 text-slate-100 space-y-5">
      {toast && (
        <div className="fixed top-20 right-6 z-50 bg-slate-900 border border-emerald-500/40 text-emerald-300 text-xs px-3 py-2 rounded-lg">
          {toast}
        </div>
      )}

      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-xl font-bold flex items-center gap-2">
            <Megaphone className="w-5 h-5 text-rose-400" /> Field Volunteer Report
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Ward / community first-report — offline queue when connectivity drops
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={`text-[10px] font-mono px-2 py-1 rounded-full border flex items-center gap-1 ${
              online
                ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/30'
                : 'bg-amber-500/10 text-amber-300 border-amber-500/30'
            }`}
          >
            {online ? <CloudUpload className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
            {online ? 'Online' : 'Offline'}
          </span>
          {queue.length > 0 && (
            <button
              type="button"
              onClick={() => {
                const n = syncQueue();
                pushToast(n ? `Synced ${n}` : 'Nothing to sync');
              }}
              className="text-[10px] font-bold px-2 py-1 rounded-lg bg-cyan-600 text-white"
            >
              Sync queue ({queue.length})
            </button>
          )}
        </div>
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
            {villages
              .filter(
                (v) =>
                  !user?.district ||
                  (v.district || '').toLowerCase().includes(
                    user.district.toLowerCase().slice(0, 5)
                  )
              )
              .map((v) => (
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
          {online ? 'Submit Field Report' : 'Queue Offline Report'}
        </button>
      </form>

      {queue.length > 0 && (
        <div className="max-w-xl space-y-2">
          <h2 className="text-sm font-bold text-amber-300">Offline queue</h2>
          {queue.map((r, idx) => (
            <div
              key={`${r.queuedAt}-${idx}`}
              className="text-xs p-3 rounded-xl bg-amber-950/20 border border-amber-800/40"
            >
              <p className="font-semibold">
                {r.hazardType} · {r.locationName}
              </p>
              <p className="text-slate-400 mt-0.5">{r.description}</p>
            </div>
          ))}
        </div>
      )}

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
