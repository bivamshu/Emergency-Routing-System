// src/pages/Hospitals.jsx
import React, { useMemo, useState } from 'react';
import { UserCheck, Bed, Activity, Pill, Droplet, MapPin } from 'lucide-react';
import { useEmergency } from '../hooks/useEmergency';
import { calculateDistanceKm } from '../engine/hazardEngine';

export default function Hospitals() {
  const { hospitals, allIncidents, selectedIncident, setSelectedIncident } = useEmergency();
  const [radiusKm, setRadiusKm] = useState(40);

  const openIncidents = useMemo(
    () => allIncidents.filter((i) => !['Closed', 'Resolved'].includes(i.status)),
    [allIncidents]
  );

  const enriched = useMemo(() => {
    return hospitals
      .map((hosp) => {
        const coords = hosp.coordinates || [hosp.lat, hosp.lng];
        if (!coords?.[0] || openIncidents.length === 0) {
          return {
            ...hosp,
            nearestIncident: null,
            distanceToNearestKm: null,
            inAnyDisasterArea: true,
          };
        }

        let nearest = null;
        let nearestDist = Infinity;
        openIncidents.forEach((inc) => {
          const d = calculateDistanceKm(coords, inc.coordinates);
          const area = Math.max(inc.impactRadiusKm || 5, radiusKm);
          if (d < nearestDist) {
            nearestDist = d;
            nearest = { ...inc, distanceKm: +d.toFixed(1), areaKm: area };
          }
        });

        const inArea = nearestDist <= (nearest?.areaKm || radiusKm);
        return {
          ...hosp,
          nearestIncident: nearest,
          distanceToNearestKm: +nearestDist.toFixed(1),
          inAnyDisasterArea: inArea,
        };
      })
      .filter((h) => h.inAnyDisasterArea || openIncidents.length === 0)
      .sort((a, b) => (a.distanceToNearestKm ?? 999) - (b.distanceToNearestKm ?? 999));
  }, [hospitals, openIncidents, radiusKm]);

  const byIncident = useMemo(() => {
    const groups = {};
    enriched.forEach((h) => {
      const key = h.nearestIncident?.id || 'unassigned';
      if (!groups[key]) {
        groups[key] = {
          incident: h.nearestIncident,
          facilities: [],
        };
      }
      groups[key].facilities.push(h);
    });
    return Object.values(groups);
  }, [enriched]);

  const getCapacityColor = (capacity) => {
    if (capacity >= 85) return { text: 'text-red-500', bar: 'bg-red-500' };
    if (capacity >= 60) return { text: 'text-amber-500', bar: 'bg-amber-500' };
    return { text: 'text-emerald-500', bar: 'bg-emerald-500' };
  };

  return (
    <div className="p-6 h-full flex flex-col gap-5 overflow-y-auto bg-slate-950 font-sans">
      <div className="flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div>
          <h1 className="text-xl font-bold text-slate-100 tracking-tight">
            Hospitals & Health Posts
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Facilities near open disasters — grouped by nearest incident site
          </p>
        </div>
        <label className="text-xs text-slate-400 flex items-center gap-2">
          Search radius
          <input
            type="number"
            min={5}
            max={120}
            value={radiusKm}
            onChange={(e) => setRadiusKm(Number(e.target.value) || 40)}
            className="w-16 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1 font-mono text-slate-200"
          />
          km
        </label>
      </div>

      {openIncidents.length === 0 && (
        <p className="text-xs text-amber-300">No open incidents — showing all facilities.</p>
      )}

      {byIncident.map((group) => (
        <div key={group.incident?.id || 'all'} className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-slate-200">
              {group.incident
                ? `Nearest to ${group.incident.id} · ${group.incident.type} · ${group.incident.locationName}`
                : 'All facilities'}
            </h2>
            {group.incident && (
              <button
                type="button"
                onClick={() => setSelectedIncident(group.incident)}
                className={`text-[10px] font-mono px-2 py-1 rounded-lg border ${
                  selectedIncident?.id === group.incident.id
                    ? 'border-cyan-500 text-cyan-300'
                    : 'border-slate-700 text-slate-400'
                }`}
              >
                Focus
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {group.facilities.map((hosp) => {
              const color = getCapacityColor(hosp.capacity);
              return (
                <div
                  key={hosp.id}
                  className="bg-slate-900/50 border border-slate-800/90 rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-slate-700/80 transition-all shadow-lg"
                >
                  <div className="space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[10px] uppercase font-mono text-slate-500">
                          {hosp.facilityType === 'health_post' ? 'Health post' : 'Hospital'}
                          {hosp.district ? ` · ${hosp.district}` : ''}
                        </p>
                        <h2 className="text-sm font-bold text-slate-100">{hosp.name}</h2>
                        <p className="text-[11px] text-cyan-400/90 font-mono mt-0.5">
                          {hosp.distanceToNearestKm != null
                            ? `${hosp.distanceToNearestKm} km from ${hosp.nearestIncident?.id || 'site'}`
                            : hosp.distanceText || '\u00A0'}
                        </p>
                      </div>
                      <div className="text-right">
                        <span className="text-[10px] text-slate-500 font-mono uppercase block">
                          Capacity
                        </span>
                        <span className={`text-base font-extrabold font-mono ${color.text}`}>
                          {hosp.capacity}%
                        </span>
                      </div>
                    </div>
                    <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden border border-slate-800/80">
                      <div
                        className={`h-full rounded-full transition-all ${color.bar}`}
                        style={{ width: `${hosp.capacity}%` }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-y-3.5 gap-x-2 pt-2 border-t border-slate-800/60 text-xs">
                    <div className="space-y-0.5">
                      <span className="text-[10px] text-slate-500 font-medium flex items-center gap-1">
                        <UserCheck className="w-3 h-3 text-slate-400" /> Doctors
                      </span>
                      <p className="font-mono font-bold text-slate-200 pl-4">{hosp.doctors}</p>
                    </div>
                    <div className="space-y-0.5">
                      <span className="text-[10px] text-slate-500 font-medium flex items-center gap-1">
                        <Bed className="w-3 h-3 text-slate-400" /> Avail. Beds
                      </span>
                      <p className="font-mono font-bold text-slate-200 pl-4">{hosp.availBeds}</p>
                    </div>
                    <div className="space-y-0.5">
                      <span className="text-[10px] text-slate-500 font-medium flex items-center gap-1">
                        <Activity className="w-3 h-3 text-slate-400" /> Oxygen
                      </span>
                      <p className="font-mono font-bold text-slate-200 pl-4">{hosp.oxygen}</p>
                    </div>
                    <div className="space-y-0.5">
                      <span className="text-[10px] text-slate-500 font-medium flex items-center gap-1">
                        <Pill className="w-3 h-3 text-slate-400" /> Medicine
                      </span>
                      <p className="font-mono font-bold text-slate-200 pl-4">{hosp.medicine}</p>
                    </div>
                    <div className="space-y-0.5">
                      <span className="text-[10px] text-slate-500 font-medium flex items-center gap-1">
                        <Droplet className="w-3 h-3 text-red-400" /> Blood
                      </span>
                      <p className="font-mono font-bold text-slate-200 pl-4">{hosp.blood}</p>
                    </div>
                    <div className="space-y-0.5">
                      <span className="text-[10px] text-slate-500 font-medium flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-slate-400" /> To site
                      </span>
                      <p className="font-mono font-bold text-slate-200 pl-4">
                        {hosp.distanceToNearestKm ?? hosp.distanceKm ?? '—'} km
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
