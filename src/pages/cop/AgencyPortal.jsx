// src/pages/cop/AgencyPortal.jsx
import React, { useMemo, useState } from 'react';
import { Building } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useEmergency } from '../../hooks/useEmergency';
import { ASSET_CLASSES, CAPABILITIES, ASSET_AVAILABILITY } from '../../domain/schema';

export default function AgencyPortal() {
  const { user, can } = useAuth();
  const { assets, agencies, upsertAsset, retireAsset, personnel, upsertPersonnel } =
    useEmergency();
  const [toast, setToast] = useState(null);

  const manageAll = can('manage_registry_national');
  const canManage = can('manage_registry') || manageAll;

  const myAgencyId = user?.agencyId;
  const agency = agencies.find((a) => a.id === myAgencyId);

  const myAssets = useMemo(() => {
    if (manageAll) return assets;
    return assets.filter((a) => a.agencyId === myAgencyId);
  }, [assets, myAgencyId, manageAll]);

  const myPeople = useMemo(() => {
    if (manageAll) return personnel;
    return personnel.filter((p) => p.agencyId === myAgencyId);
  }, [personnel, myAgencyId, manageAll]);

  const [form, setForm] = useState({
    id: '',
    name: '',
    class: 'ambulance',
    status: 'available',
    capabilities: ['oxygen'],
    lat: '27.72',
    lng: '85.32',
    fuelPct: '80',
  });

  if (!canManage) {
    return (
      <div className="p-6 text-xs text-amber-300">
        Agency self-service requires registry manage permission. Switch to Red Cross, HEOC,
        municipality, or NEOC identity.
      </div>
    );
  }

  const pushToast = (m) => {
    setToast(m);
    setTimeout(() => setToast(null), 2500);
  };

  const saveAsset = (e) => {
    e.preventDefault();
    const id =
      form.id.trim() ||
      `AST-${(form.class || 'X').slice(0, 3).toUpperCase()}-${Date.now().toString().slice(-4)}`;
    upsertAsset({
      id,
      name: form.name || `${agency?.name || 'Agency'} ${form.class}`,
      agencyId: myAgencyId,
      class: form.class,
      status: form.status,
      capabilities: form.capabilities,
      coordinates: [Number(form.lat), Number(form.lng)],
      fuelPct: Number(form.fuelPct) || 0,
    });
    pushToast(`Saved ${id}`);
    setForm((f) => ({ ...f, id: '', name: '' }));
  };

  const toggleCap = (cap) => {
    setForm((f) => ({
      ...f,
      capabilities: f.capabilities.includes(cap)
        ? f.capabilities.filter((c) => c !== cap)
        : [...f.capabilities, cap],
    }));
  };

  return (
    <div className="p-6 h-full overflow-y-auto bg-slate-950 text-slate-100 space-y-5">
      {toast && (
        <div className="fixed top-20 right-6 z-50 text-xs px-3 py-2 rounded-lg bg-slate-900 border border-emerald-500/40 text-emerald-300">
          {toast}
        </div>
      )}

      <div>
        <h1 className="text-xl font-bold flex items-center gap-2">
          <Building className="w-5 h-5 text-sky-400" /> Agency Registry Portal
        </h1>
        <p className="text-xs text-slate-400 mt-1">
          Self-service asset & personnel updates for{' '}
          <span className="text-sky-300">{agency?.name || myAgencyId}</span>
          {manageAll ? ' (NEOC national override)' : ''}
        </p>
      </div>

      <form
        onSubmit={saveAsset}
        className="max-w-2xl bg-slate-900/50 border border-slate-800 rounded-2xl p-4 space-y-3 text-xs"
      >
        <p className="text-[10px] uppercase tracking-wider text-slate-500 font-bold">
          Upsert asset
        </p>
        <div className="grid grid-cols-2 gap-3">
          <label className="space-y-1">
            <span className="text-slate-400">ID (blank = auto)</span>
            <input
              value={form.id}
              onChange={(e) => setForm({ ...form, id: e.target.value })}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-1.5 font-mono"
              placeholder="AST-AMB-99"
            />
          </label>
          <label className="space-y-1">
            <span className="text-slate-400">Name</span>
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-1.5"
            />
          </label>
          <label className="space-y-1">
            <span className="text-slate-400">Class</span>
            <select
              value={form.class}
              onChange={(e) => setForm({ ...form, class: e.target.value })}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-1.5"
            >
              {ASSET_CLASSES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1">
            <span className="text-slate-400">Status</span>
            <select
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-1.5"
            >
              {ASSET_AVAILABILITY.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </label>
          <label className="space-y-1">
            <span className="text-slate-400">Lat</span>
            <input
              value={form.lat}
              onChange={(e) => setForm({ ...form, lat: e.target.value })}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-1.5 font-mono"
            />
          </label>
          <label className="space-y-1">
            <span className="text-slate-400">Lng</span>
            <input
              value={form.lng}
              onChange={(e) => setForm({ ...form, lng: e.target.value })}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-2 py-1.5 font-mono"
            />
          </label>
        </div>
        <div>
          <p className="text-slate-400 mb-1">Capabilities</p>
          <div className="flex flex-wrap gap-1.5">
            {CAPABILITIES.map((cap) => (
              <button
                key={cap}
                type="button"
                onClick={() => toggleCap(cap)}
                className={`text-[10px] px-2 py-1 rounded-lg border ${
                  form.capabilities.includes(cap)
                    ? 'bg-sky-600/30 border-sky-500/50 text-sky-200'
                    : 'bg-slate-900 border-slate-700 text-slate-400'
                }`}
              >
                {cap}
              </button>
            ))}
          </div>
        </div>
        <button
          type="submit"
          className="w-full bg-sky-600 hover:bg-sky-500 text-white font-bold py-2 rounded-xl"
        >
          Save to National Registry
        </button>
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-2">
          <h2 className="text-sm font-bold">My assets ({myAssets.length})</h2>
          {myAssets.slice(0, 40).map((a) => (
            <div
              key={a.id}
              className="flex justify-between gap-2 text-xs p-2.5 rounded-xl bg-slate-900/50 border border-slate-800"
            >
              <div>
                <p className="font-semibold">{a.name}</p>
                <p className="text-[10px] font-mono text-slate-500">
                  {a.id} · {a.class} · {(a.capabilities || []).join(', ')}
                </p>
              </div>
              <div className="flex flex-col items-end gap-1">
                <span className="font-mono text-[10px] text-emerald-400">{a.status}</span>
                <button
                  type="button"
                  onClick={() => {
                    retireAsset(a.id);
                    pushToast(`Retired ${a.id}`);
                  }}
                  className="text-[10px] text-rose-400"
                >
                  Retire
                </button>
              </div>
            </div>
          ))}
        </div>
        <div className="space-y-2">
          <h2 className="text-sm font-bold">Personnel ({myPeople.length})</h2>
          <button
            type="button"
            onClick={() => {
              const id = `PER-${Date.now().toString().slice(-4)}`;
              upsertPersonnel({
                id,
                name: `${user?.name || 'Operator'} (drill)`,
                agencyId: myAgencyId,
                skills: ['first_aid'],
                availability: 'available',
                languages: ['ne', 'en'],
              });
              pushToast(`Added ${id}`);
            }}
            className="text-[10px] font-bold px-2 py-1 rounded-lg bg-slate-800 border border-slate-700"
          >
            + Quick personnel
          </button>
          {myPeople.slice(0, 20).map((p) => (
            <div
              key={p.id}
              className="text-xs p-2.5 rounded-xl bg-slate-900/50 border border-slate-800"
            >
              <p className="font-semibold">{p.name}</p>
              <p className="text-[10px] font-mono text-slate-500">
                {p.id} · {(p.skills || []).join(', ')} · {p.availability}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
