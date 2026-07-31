// src/components/emergency/IncidentFormModal.jsx
import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { DISASTER_TYPES } from '../../utils/mapColors';
import { useEmergency } from '../../hooks/useEmergency';
import { useAuth } from '../../context/AuthContext';
import { useSettings } from '../../context/SettingsContext';
import { notifyOperator } from '../../utils/notify';

const emptyForm = {
  type: 'Landslide',
  severity: 'High',
  locationName: '',
  lat: '27.85',
  lng: '85.65',
  affectedPopulation: '',
  impactRadiusKm: '8',
  description: '',
  status: 'Active',
};

/**
 * Create or update an incident — portaled to document.body so header
 * backdrop-filter does not clip / trap the modal.
 */
export default function IncidentFormModal({
  open,
  onClose,
  mode = 'create',
  incident = null,
}) {
  const { addIncident, updateIncident, villages } = useEmergency();
  const { user } = useAuth();
  const { settings } = useSettings();
  const [form, setForm] = useState(emptyForm);
  const [extraNote, setExtraNote] = useState('');
  const [error, setError] = useState(null);
  const [villageId, setVillageId] = useState('');

  useEffect(() => {
    if (!open) return;
    setError(null);
    if (mode === 'edit' && incident) {
      setForm({
        type: incident.type || 'Landslide',
        severity: incident.severity || 'High',
        locationName: incident.locationName || '',
        lat: String(incident.coordinates?.[0] ?? 27.85),
        lng: String(incident.coordinates?.[1] ?? 85.65),
        affectedPopulation:
          incident.affectedPopulation != null && incident.affectedPopulation !== ''
            ? String(incident.affectedPopulation)
            : '',
        impactRadiusKm: String(incident.impactRadiusKm ?? 8),
        description: incident.description || '',
        status: incident.status || 'Active',
      });
      setExtraNote('');
      setVillageId('');
    } else {
      setForm({ ...emptyForm });
      setExtraNote('');
      setVillageId('');
    }
  }, [open, mode, incident]);

  if (!open) return null;

  const applyVillage = (id) => {
    setVillageId(id);
    if (!id) return;
    const v = villages.find((x) => String(x.id) === String(id));
    if (!v) return;
    setForm((f) => ({
      ...f,
      locationName: `${v.name}, ${v.district}`,
      lat: String(v.coordinates[0]),
      lng: String(v.coordinates[1]),
    }));
  };

  const submit = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setError(null);

    const lat = Number(form.lat);
    const lng = Number(form.lng);
    if (!form.locationName.trim()) {
      setError('Enter a location name (or snap to a village).');
      return;
    }
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) {
      setError('Latitude and longitude must be valid numbers.');
      return;
    }
    if (lat < 26 || lat > 31 || lng < 80 || lng > 89) {
      setError('Coordinates look outside Nepal — check lat/lng.');
      return;
    }

    const payload = {
      type: form.type,
      severity: form.severity,
      locationName: form.locationName.trim(),
      location: form.locationName.trim(),
      coordinates: [lat, lng],
      affectedPopulation:
        form.affectedPopulation === '' ? 0 : Number(form.affectedPopulation) || 0,
      impactRadiusKm: Number(form.impactRadiusKm) || 5,
      description: form.description || '',
      status: form.status || 'Active',
      actor: user?.name || 'Dispatcher',
      agencyId: user?.agencyId,
    };

    try {
      if (mode === 'edit' && incident) {
        updateIncident(incident.id, payload, {
          actor: user?.name,
          note: extraNote.trim() || `Updated incident details (${form.type})`,
        });
        notifyOperator(settings, {
          title: 'Incident updated',
          body: `${incident.id} · ${payload.locationName}`,
          tone: 'info',
        });
      } else {
        const created = addIncident(payload);
        notifyOperator(settings, {
          title: 'Incident created',
          body: `${created.id} · ${created.type} · ${created.locationName}`,
          tone: 'critical',
        });
      }
      onClose?.(mode === 'create' ? { created: true } : { updated: true });
    } catch (err) {
      setError(err.message || 'Could not save incident');
    }
  };

  const modal = (
    <div
      className="fixed inset-0 z-[9999] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <form
        onSubmit={submit}
        onMouseDown={(e) => e.stopPropagation()}
        className="w-full max-w-lg bg-slate-900 border border-slate-700 rounded-2xl p-5 space-y-3 text-xs shadow-2xl max-h-[90vh] overflow-y-auto text-slate-100"
      >
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <h2 className="text-sm font-bold">
            {mode === 'edit' ? `Update ${incident?.id}` : 'New emergency incident'}
          </h2>
          <button
            type="button"
            onClick={() => onClose?.()}
            className="text-slate-400 hover:text-white p-1"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-[11px] text-slate-400">
          Trained dispatcher entry — choose location and disaster type; add people affected and
          notes as information arrives.
        </p>

        {error && (
          <div className="text-rose-300 bg-rose-950/40 border border-rose-800/50 rounded-lg px-3 py-2">
            {error}
          </div>
        )}

        <label className="block space-y-1">
          <span className="text-slate-400">Snap to village (optional)</span>
          <select
            value={villageId}
            onChange={(e) => applyVillage(e.target.value)}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2"
          >
            <option value="">Manual coordinates…</option>
            {(villages || []).map((v) => (
              <option key={v.id} value={v.id}>
                {v.name} ({v.district})
              </option>
            ))}
          </select>
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="block space-y-1">
            <span className="text-slate-400">Disaster type</span>
            <select
              required
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2"
            >
              {DISASTER_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </label>
          <label className="block space-y-1">
            <span className="text-slate-400">Severity</span>
            <select
              value={form.severity}
              onChange={(e) => setForm({ ...form, severity: e.target.value })}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2"
            >
              {['Critical', 'High', 'Medium', 'Low'].map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="block space-y-1">
          <span className="text-slate-400">Location name</span>
          <input
            required
            value={form.locationName}
            onChange={(e) => setForm({ ...form, locationName: e.target.value })}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2"
            placeholder="e.g. Above Melamchi bridge"
          />
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="block space-y-1">
            <span className="text-slate-400">Latitude</span>
            <input
              required
              inputMode="decimal"
              value={form.lat}
              onChange={(e) => setForm({ ...form, lat: e.target.value })}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 font-mono"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-slate-400">Longitude</span>
            <input
              required
              inputMode="decimal"
              value={form.lng}
              onChange={(e) => setForm({ ...form, lng: e.target.value })}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 font-mono"
            />
          </label>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <label className="block space-y-1">
            <span className="text-slate-400">People affected (estimate OK)</span>
            <input
              type="number"
              min="0"
              value={form.affectedPopulation}
              onChange={(e) => setForm({ ...form, affectedPopulation: e.target.value })}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 font-mono"
              placeholder="Unknown → leave blank"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-slate-400">Impact radius (km)</span>
            <input
              type="number"
              min="1"
              value={form.impactRadiusKm}
              onChange={(e) => setForm({ ...form, impactRadiusKm: e.target.value })}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 font-mono"
            />
          </label>
        </div>

        <label className="block space-y-1">
          <span className="text-slate-400">Situation notes</span>
          <textarea
            rows={3}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2"
            placeholder="What is known so far — roads, weather, access…"
          />
        </label>

        {mode === 'edit' && (
          <label className="block space-y-1">
            <span className="text-slate-400">Update log note (appended as info arrives)</span>
            <textarea
              rows={2}
              value={extraNote}
              onChange={(e) => setExtraNote(e.target.value)}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2"
              placeholder="e.g. Ward chair reports 12 families cut off…"
            />
          </label>
        )}

        <div className="flex gap-2 pt-2">
          <button
            type="button"
            onClick={() => onClose?.()}
            className="flex-1 py-2 rounded-xl border border-slate-700 text-slate-300"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="flex-1 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold"
          >
            {mode === 'edit' ? 'Save updates' : 'Create incident'}
          </button>
        </div>
      </form>
    </div>
  );

  return createPortal(modal, document.body);
}
