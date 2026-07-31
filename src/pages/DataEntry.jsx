// src/pages/DataEntry.jsx
import React, { useState } from 'react';
import { Database } from 'lucide-react';
import { useEmergency } from '../hooks/useEmergency';
import { useAuth } from '../context/AuthContext';
import { MOCK_INCIDENTS } from '../data/mockIncidents';
import { MOCK_VEHICLES } from '../data/mockVehicles';
import { MOCK_HOSPITALS } from '../data/mockHospitals';
import { VILLAGES } from '../data/villages';
import { POLICE_POSTS } from '../data/policePosts';
import { REGISTRY_ASSETS, ROAD_SEGMENTS } from '../data/registry';

/**
 * Authentic / live data intake — paste JSON or add rows manually.
 * Demo seed remains available as fallback only.
 */
export default function DataEntry() {
  const {
    replaceOperationalData,
    addVehicle,
    setHospitals,
    hospitals,
    setVillages,
    villages,
    setPolicePosts,
    policePosts,
    addIncident,
  } = useEmergency();
  const { user } = useAuth();
  const [jsonText, setJsonText] = useState('');
  const [message, setMessage] = useState(null);
  const [hospitalForm, setHospitalForm] = useState({
    name: '',
    facilityType: 'health_post',
    district: '',
    lat: '',
    lng: '',
    availBeds: '',
    oxygen: 'Medium',
  });

  const show = (m) => {
    setMessage(m);
    setTimeout(() => setMessage(null), 3500);
  };

  const importJson = () => {
    try {
      const data = JSON.parse(jsonText);
      replaceOperationalData({
        ...data,
        actor: user?.name,
        message: 'Imported authentic operational JSON',
      });
      show('Import applied. Review Live Map / Incidents / Hospitals.');
    } catch (err) {
      show(`Invalid JSON: ${err.message}`);
    }
  };

  const loadDemoSeed = () => {
    replaceOperationalData({
      incidents: MOCK_INCIDENTS,
      vehicles: MOCK_VEHICLES,
      hospitals: MOCK_HOSPITALS,
      villages: VILLAGES,
      policePosts: POLICE_POSTS,
      assets: REGISTRY_ASSETS,
      roadSegments: ROAD_SEGMENTS,
      actor: user?.name,
      message: 'Restored built-in demo seed (not live data)',
    });
    show('Demo seed restored.');
  };

  const addHospital = (e) => {
    e.preventDefault();
    const row = {
      id: `hosp-${Date.now().toString().slice(-4)}`,
      name: hospitalForm.name,
      facilityType: hospitalForm.facilityType,
      district: hospitalForm.district,
      coordinates: [Number(hospitalForm.lat), Number(hospitalForm.lng)],
      capacity: 50,
      doctors: 0,
      availBeds: Number(hospitalForm.availBeds) || 0,
      oxygen: hospitalForm.oxygen,
      medicine: '—',
      blood: '—',
    };
    setHospitals([row, ...hospitals]);
    setHospitalForm({
      name: '',
      facilityType: 'health_post',
      district: '',
      lat: '',
      lng: '',
      availBeds: '',
      oxygen: 'Medium',
    });
    show(`Added ${row.name}`);
  };

  return (
    <div className="p-6 h-full overflow-y-auto bg-slate-950 text-slate-100 space-y-5">
      <div>
        <h1 className="text-xl font-bold flex items-center gap-2">
          <Database className="w-5 h-5 text-sky-400" /> Authentic Data Entry
        </h1>
        <p className="text-xs text-slate-400 mt-1 max-w-2xl">
          Default screens ship with demo fixtures. Use this page to load real operational data —
          hospitals, villages, police posts, vehicles, incidents — via JSON import or manual forms.
          Civilian public reporting is not supported; dispatchers enter verified or best-known data.
        </p>
      </div>

      {message && (
        <div className="text-xs text-sky-200 bg-sky-950/30 border border-sky-800/40 rounded-xl px-3 py-2">
          {message}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-3 bg-slate-900/50 border border-slate-800 rounded-2xl p-4">
          <h2 className="text-sm font-bold">JSON import</h2>
          <p className="text-[11px] text-slate-500">
            Paste an object with any of: incidents, vehicles, hospitals, villages, policePosts,
            assets, roadSegments.
          </p>
          <textarea
            rows={12}
            value={jsonText}
            onChange={(e) => setJsonText(e.target.value)}
            className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-[11px] font-mono"
            placeholder='{"hospitals":[{"id":"hosp-200","name":"...","coordinates":[27.8,85.7],...}]}'
          />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={importJson}
              className="text-xs font-bold px-3 py-2 rounded-xl bg-sky-600 text-white"
            >
              Apply import
            </button>
            <button
              type="button"
              onClick={loadDemoSeed}
              className="text-xs font-bold px-3 py-2 rounded-xl bg-slate-800 border border-slate-700"
            >
              Restore demo seed
            </button>
          </div>
        </div>

        <div className="space-y-3">
          <form
            onSubmit={addHospital}
            className="bg-slate-900/50 border border-slate-800 rounded-2xl p-4 space-y-2 text-xs"
          >
            <h2 className="text-sm font-bold">Add hospital / health post</h2>
            <input
              required
              placeholder="Name"
              value={hospitalForm.name}
              onChange={(e) => setHospitalForm({ ...hospitalForm, name: e.target.value })}
              className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2"
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={hospitalForm.facilityType}
                onChange={(e) =>
                  setHospitalForm({ ...hospitalForm, facilityType: e.target.value })
                }
                className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2"
              >
                <option value="hospital">Hospital</option>
                <option value="health_post">Health post</option>
              </select>
              <input
                placeholder="District"
                value={hospitalForm.district}
                onChange={(e) => setHospitalForm({ ...hospitalForm, district: e.target.value })}
                className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2"
              />
              <input
                required
                placeholder="Lat"
                value={hospitalForm.lat}
                onChange={(e) => setHospitalForm({ ...hospitalForm, lat: e.target.value })}
                className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 font-mono"
              />
              <input
                required
                placeholder="Lng"
                value={hospitalForm.lng}
                onChange={(e) => setHospitalForm({ ...hospitalForm, lng: e.target.value })}
                className="bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 font-mono"
              />
            </div>
            <button type="submit" className="w-full py-2 rounded-xl bg-blue-600 text-white font-bold">
              Add facility
            </button>
          </form>

          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-4 text-xs space-y-2">
            <h2 className="text-sm font-bold">Quick actions</h2>
            <button
              type="button"
              onClick={() => {
                addVehicle({
                  type: 'Ambulance',
                  name: 'Manual Ambulance',
                  coordinates: [27.72, 85.33],
                  actor: user?.name,
                });
                show('Vehicle stub added — edit full details on Vehicles tab');
              }}
              className="w-full py-2 rounded-xl bg-slate-800 border border-slate-700 font-bold"
            >
              Add placeholder vehicle
            </button>
            <button
              type="button"
              onClick={() => {
                const id = villages.length + 1;
                setVillages([
                  {
                    id,
                    name: `Entered village ${id}`,
                    district: 'Sindhupalchok',
                    coordinates: [27.85, 85.7],
                    baseRisk: 'High',
                    population: 0,
                  },
                  ...villages,
                ]);
                show('Village stub added');
              }}
              className="w-full py-2 rounded-xl bg-slate-800 border border-slate-700 font-bold"
            >
              Add placeholder village
            </button>
            <button
              type="button"
              onClick={() => {
                setPolicePosts([
                  {
                    id: `pol-${Date.now().toString().slice(-4)}`,
                    name: 'Entered police post',
                    type: 'Nepal Police',
                    district: '—',
                    coordinates: [27.8, 85.7],
                  },
                  ...policePosts,
                ]);
                show('Police post stub added');
              }}
              className="w-full py-2 rounded-xl bg-slate-800 border border-slate-700 font-bold"
            >
              Add placeholder police post
            </button>
            <button
              type="button"
              onClick={() => {
                addIncident({
                  type: 'Other',
                  locationName: 'Manual entry pending details',
                  coordinates: [27.85, 85.65],
                  description: 'Created from Data Entry — fill details on Incidents.',
                  actor: user?.name,
                });
                show('Blank incident created');
              }}
              className="w-full py-2 rounded-xl bg-slate-800 border border-slate-700 font-bold"
            >
              Open blank incident
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
